// Small helpers shared by controllers: read the JSON body and validate it against a schema.

import type { Context } from 'hono';
import type { ZodType } from 'zod';

import { ValidationError } from '../domain/errors.ts';

export async function parseBody<T>(c: Context, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    throw new ValidationError('The request body must be JSON.');
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new ValidationError(first ? `${first.path.join('.') || 'body'}: ${first.message}` : undefined);
  }
  return result.data;
}
