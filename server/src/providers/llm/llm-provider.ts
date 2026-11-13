// Port for "a language model that returns structured data". Services depend on this interface only,
// so the model vendor (or a fake in tests) can be swapped without touching business logic.

import type { ZodType } from 'zod';

export type LlmUsage = {
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens: number;
};

export type StructuredRequest<T> = {
  system: string;
  user: string;
  schema: ZodType<T>;
};

export type StructuredResult<T> = {
  data: T;
  usage: LlmUsage;
  /** The model that actually answered (may differ from the requested one after a fallback). */
  servedBy: string;
};

export interface LlmProvider {
  readonly model: string;
  /** Throws AiUnavailableError, AiRefusedError or ConfigError from domain/errors.ts. */
  generateStructured<T>(request: StructuredRequest<T>): Promise<StructuredResult<T>>;
}
