// HTTP middleware: one rate-limit bucket per client.

import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context, MiddlewareHandler } from 'hono';

import { RateLimitedError } from '../domain/errors.ts';
import type { RateLimiter } from '../infra/rate-limiter.ts';

/** The client's address. X-Forwarded-For is only trusted behind a proxy we control (it is easy to fake). */
export function clientKey(c: Context, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
  }
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown'; // not running on a Node socket (tests, other runtimes)
  }
}

export function rateLimit(limiter: RateLimiter, trustProxy: boolean): MiddlewareHandler {
  return async (c, next) => {
    if (!limiter.hit(clientKey(c, trustProxy))) throw new RateLimitedError();
    await next();
  };
}
