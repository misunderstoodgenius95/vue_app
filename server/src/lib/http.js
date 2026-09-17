import { HttpError } from './errors.js';

const MAX_BODY_BYTES = 1024 * 512;

/** Result returned by a handler when it needs a status other than 200. */
export class Result {
  /**
   * @param {number} status
   * @param {unknown} body
   */
  constructor(status, body) {
    this.status = status;
    this.body = body;
  }
}

export const ok = (body) => new Result(200, body);
export const created = (body) => new Result(201, body);
export const noContent = () => new Result(204, null);

/**
 * Reads and parses a JSON request body. Empty bodies resolve to `{}` so that
 * handlers can rely on validation instead of null checks.
 * @param {import('node:http').IncomingMessage} req
 */
export const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new HttpError(413, 'Request body is too large', { code: 'payload_too_large' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', reject);

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? parsed : {});
      } catch {
        reject(new HttpError(400, 'Request body must be valid JSON', { code: 'invalid_json' }));
      }
    });
  });

/**
 * @param {import('node:http').ServerResponse} res
 * @param {number} status
 * @param {unknown} body
 */
export const sendJson = (res, status, body) => {
  if (res.writableEnded) return;
  if (status === 204 || body === null || body === undefined) {
    res.writeHead(status === 204 ? 204 : status, { 'Content-Length': '0' });
    res.end();
    return;
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
};

/**
 * Translates any thrown value into a predictable JSON error envelope.
 * @param {import('node:http').ServerResponse} res
 * @param {unknown} error
 */
export const sendError = (res, error) => {
  if (error instanceof HttpError) {
    sendJson(res, error.status, {
      error: { code: error.code, message: error.message, details: error.details },
    });
    return;
  }
  console.error('[api] unhandled error', error);
  sendJson(res, 500, {
    error: { code: 'internal_error', message: 'Something went wrong on our side' },
  });
};
