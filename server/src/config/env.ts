// Configuration: read and validate environment variables once at start-up.
// Fails fast with a readable message instead of failing on the first request.

import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(8787),
  /** Which Claude model answers. A cost/quality decision for the project owner. */
  AI_MODEL: z.string().min(1).default('claude-opus-5-5'),
  /** Comma-separated origins allowed by CORS (only matters for the web build). "*" allows all. */
  ALLOWED_ORIGINS: z.string().default('*'),
  /** Requests per client per 10 minutes. */
  RATE_LIMIT_PER_10_MIN: z.coerce.number().int().positive().default(40),
  /** Set to "true" only behind a proxy you control, so X-Forwarded-For can be trusted. */
  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type Env = z.infer<typeof EnvSchema>;

/** The Anthropic SDK reads ANTHROPIC_API_KEY itself; it is not copied into this object on purpose. */
export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
