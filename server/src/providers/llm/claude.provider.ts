// Adapter: implements LlmProvider with Anthropic's Claude (structured outputs via Zod).
// All Anthropic-specific details and error types stay in this file.

import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { AiRefusedError, AiUnavailableError, AppError, ConfigError } from '../../domain/errors.ts';
import type { LlmProvider, StructuredRequest, StructuredResult } from './llm-provider.ts';

type ClaudeOptions = {
  model: string;
  /** Injected in tests; by default the SDK reads ANTHROPIC_API_KEY (or an `ant auth login` profile). */
  client?: Anthropic;
};

export function createClaudeProvider({ model, client = new Anthropic() }: ClaudeOptions): LlmProvider {
  // Server-side fallback re-runs a declined request on another model. Haiku has no server-side fallback.
  const useFallback = !model.includes('haiku');

  return {
    model,
    async generateStructured<T>({ system, user, schema }: StructuredRequest<T>): Promise<StructuredResult<T>> {
      try {
        const response = await client.beta.messages.parse({
          model,
          max_tokens: 16000,
          system,
          cache_control: { type: 'ephemeral' },
          messages: [{ role: 'user', content: user }],
          output_config: { effort: 'low', format: betaZodOutputFormat(schema) },
          ...(useFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
        });

        if (response.stop_reason === 'refusal' || response.parsed_output == null) {
          throw new AiRefusedError();
        }

        return {
          data: response.parsed_output as T,
          servedBy: response.model,
          usage: {
            inputTokens: response.usage.input_tokens,
            outputTokens: response.usage.output_tokens,
            cachedInputTokens: response.usage.cache_read_input_tokens ?? 0,
          },
        };
      } catch (error) {
        throw toDomainError(error);
      }
    },
  };
}

function toDomainError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new ConfigError('The AI API key is missing or invalid.');
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AiUnavailableError('The AI service is busy. Try again shortly.');
  }
  if (error instanceof Anthropic.APIError || error instanceof Anthropic.APIConnectionError) {
    return new AiUnavailableError();
  }
  return new AiUnavailableError();
}
