/**
 * Minimal path router. Patterns support `:param` segments, e.g.
 * `/api/classes/:classId/bookings`.
 */
const compile = (pattern) =>
  pattern
    .split('/')
    .filter(Boolean)
    .map((segment) =>
      segment.startsWith(':')
        ? { type: 'param', name: segment.slice(1) }
        : { type: 'static', value: segment },
    );

const splitPath = (pathname) => pathname.split('/').filter(Boolean);

export class Router {
  constructor() {
    /** @type {Array<{ method: string, segments: ReturnType<typeof compile>, handlers: Function[] }>} */
    this.routes = [];
  }

  /**
   * @param {string} method
   * @param {string} pattern
   * @param {...Function} handlers Middlewares first, route handler last.
   */
  add(method, pattern, ...handlers) {
    this.routes.push({ method: method.toUpperCase(), segments: compile(pattern), handlers });
    return this;
  }

  get(pattern, ...handlers) {
    return this.add('GET', pattern, ...handlers);
  }

  post(pattern, ...handlers) {
    return this.add('POST', pattern, ...handlers);
  }

  patch(pattern, ...handlers) {
    return this.add('PATCH', pattern, ...handlers);
  }

  put(pattern, ...handlers) {
    return this.add('PUT', pattern, ...handlers);
  }

  delete(pattern, ...handlers) {
    return this.add('DELETE', pattern, ...handlers);
  }

  /**
   * @param {string} method
   * @param {string} pathname
   * @returns {{ handlers: Function[], params: Record<string, string> } | null}
   */
  match(method, pathname) {
    const parts = splitPath(pathname);
    let pathMatched = false;

    for (const route of this.routes) {
      if (route.segments.length !== parts.length) continue;

      const params = {};
      const matches = route.segments.every((segment, index) => {
        if (segment.type === 'static') return segment.value === parts[index];
        params[segment.name] = decodeURIComponent(parts[index]);
        return true;
      });

      if (!matches) continue;
      pathMatched = true;
      if (route.method === method.toUpperCase()) return { handlers: route.handlers, params };
    }

    return pathMatched ? { handlers: null, params: {}, methodMismatch: true } : null;
  }
}

export default Router;
