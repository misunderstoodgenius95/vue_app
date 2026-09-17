/**
 * Error carrying an HTTP status so route handlers can fail loudly without
 * knowing anything about the transport layer.
 */
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {{ code?: string, details?: unknown }} [options]
   */
  constructor(status, message, options = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = options.code ?? 'error';
    this.details = options.details;
  }
}

export const badRequest = (message, details) =>
  new HttpError(400, message, { code: 'bad_request', details });

export const unauthorized = (message = 'Authentication required') =>
  new HttpError(401, message, { code: 'unauthorized' });

export const forbidden = (message = 'You are not allowed to do that') =>
  new HttpError(403, message, { code: 'forbidden' });

export const notFound = (message = 'Resource not found') =>
  new HttpError(404, message, { code: 'not_found' });

export const conflict = (message, details) =>
  new HttpError(409, message, { code: 'conflict', details });

export const unprocessable = (message, details) =>
  new HttpError(422, message, { code: 'validation_failed', details });
