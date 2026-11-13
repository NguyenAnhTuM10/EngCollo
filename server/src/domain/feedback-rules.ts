// Product rules the JSON schema cannot express. Pure functions: no I/O, easy to test.

import type { FeedbackRequest } from '../schemas/feedback-request.schema.ts';
import type { AnswerFeedback, Feedback } from '../schemas/feedback-output.schema.ts';

export const MAX_FIXES = 2;
export const MAX_COLLOCATIONS = 2;
export const MAX_VARIATIONS = 3;
export const QUIZ_OPTIONS = 3;

/**
 * - at most 2 fixes (small steps, never a wall of red)
 * - at most 2 collocations, 3 variations each, never one the learner already chose to practise
 * - a quiz with exactly 3 options and an answer index that points at one of them
 */
export function applyFeedbackRules(request: FeedbackRequest, output: Feedback): Feedback {
  const tidy = { ...output, fixes: output.fixes.slice(0, MAX_FIXES) };
  if (request.kind !== 'answer') return tidy;

  const answer = tidy as AnswerFeedback;
  const chosen = new Set((request.chosenPhrases ?? []).map((p) => p.toLowerCase()));
  const options = answer.quiz.options.slice(0, QUIZ_OPTIONS);
  return {
    ...answer,
    collocations: answer.collocations
      .filter((c) => !chosen.has(c.phrase.toLowerCase()))
      .slice(0, MAX_COLLOCATIONS)
      .map((c) => ({ ...c, variations: c.variations.slice(0, MAX_VARIATIONS) })),
    quiz: {
      ...answer.quiz,
      options,
      answerIndex: Math.min(Math.max(answer.quiz.answerIndex, 0), options.length - 1),
    },
  };
}
