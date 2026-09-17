import { HttpError } from './lib/errors.js';
import { Result, readJsonBody, sendError, sendJson } from './lib/http.js';
import { createRouter } from './routes/index.js';

const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH']);

/**
 * Builds the request handler. Kept separate from `index.js` so tests can mount
 * the app on an ephemeral port without touching the real datastore.
 *
 * @param {{ services: ReturnType<import('./services/index.js').createServices>, corsOrigins?: string[] }} options
 */
export const createApp = ({ services, corsOrigins = [] }) => {
  const router = createRouter(services);
  const allowAll = corsOrigins.includes('*');

  const applyCors = (req, res) => {
    const origin = req.headers.origin;
    if (!origin) return;
    if (allowAll || corsOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', allowAll ? '*' : origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
  };

  return async (req, res) => {
    const startedAt = Date.now();
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    try {
      const match = router.match(req.method ?? 'GET', url.pathname);
      if (!match) throw new HttpError(404, `No route for ${req.method} ${url.pathname}`, { code: 'not_found' });
      if (match.methodMismatch) {
        throw new HttpError(405, `${req.method} is not allowed on ${url.pathname}`, {
          code: 'method_not_allowed',
        });
      }

      const ctx = {
        req,
        res,
        params: match.params,
        query: Object.fromEntries(url.searchParams.entries()),
        body: METHODS_WITH_BODY.has(req.method ?? '') ? await readJsonBody(req) : {},
        user: null,
      };

      let outcome;
      for (const handler of match.handlers) {
        outcome = await handler(ctx);
        // Middlewares return undefined to hand over to the next handler.
        if (outcome !== undefined) break;
      }

      if (res.writableEnded) return;
      if (outcome instanceof Result) sendJson(res, outcome.status, outcome.body);
      else sendJson(res, 200, outcome ?? null);
    } catch (error) {
      sendError(res, error);
    } finally {
      if (process.env.NODE_ENV !== 'test') {
        console.log(
          `${req.method} ${url.pathname} -> ${res.statusCode} (${Date.now() - startedAt}ms)`,
        );
      }
    }
  };
};

export default createApp;
