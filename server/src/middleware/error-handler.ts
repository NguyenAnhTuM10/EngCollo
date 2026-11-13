// The one place where errors become HTTP responses. Clients get a stable `error` code;
// internal details stay in the logs.

import type { ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';

import { AppError } from '../domain/errors.ts';
import type { Logger } from '../lib/logger.ts';

export function errorHandler(logger: Logger): ErrorHandler {
  return (error, c) => {
    const requestId = c.get('requestId');
    if (error instanceof AppError) {
      const level = error.status >= 500 ? 'error' : 'warn';
      logger[level]('request.failed', { requestId, code: error.code, status: error.status, path: c.req.path });
      return c.json({ error: error.code, message: error.message }, error.status as 400);
    }
    if (error instanceof HTTPException) {
      return c.json({ error: 'http_error', message: error.message }, error.status);
    }
    logger.error('request.crashed', { requestId, path: c.req.path, name: error.name, message: error.message });
    return c.json({ error: 'server_error', message: 'Something went wrong.' }, 500);
  };
}
