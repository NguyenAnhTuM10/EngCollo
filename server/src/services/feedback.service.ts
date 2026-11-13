// Use case: turn a learner's attempt into corrected versions, phrases and exercises.
// Knows the product (prompt, schemas, rules); does not know HTTP or which AI vendor is used.

import { applyFeedbackRules } from '../domain/feedback-rules.ts';
import type { Logger } from '../lib/logger.ts';
import { buildUserTurn, SYSTEM_PROMPT } from '../prompts/feedback.prompt.ts';
import type { LlmProvider } from '../providers/llm/llm-provider.ts';
import type { FeedbackRequest } from '../schemas/feedback-request.schema.ts';
import { OUTPUT_SCHEMA_BY_KIND, type Feedback } from '../schemas/feedback-output.schema.ts';

export interface FeedbackService {
  give(request: FeedbackRequest): Promise<Feedback>;
}

export function createFeedbackService(deps: { llm: LlmProvider; logger: Logger }): FeedbackService {
  return {
    async give(request) {
      const schema = OUTPUT_SCHEMA_BY_KIND[request.kind];
      const result = await deps.llm.generateStructured<Feedback>({
        system: SYSTEM_PROMPT,
        user: buildUserTurn(request),
        schema,
      });

      // Counts only: learners' text never goes to the logs.
      deps.logger.info('feedback.generated', {
        kind: request.kind,
        lessonId: request.lessonId,
        model: result.servedBy,
        inputTokens: result.usage.inputTokens,
        cachedInputTokens: result.usage.cachedInputTokens,
        outputTokens: result.usage.outputTokens,
      });

      return applyFeedbackRules(request, result.data);
    },
  };
}
