// Transport contract: what the app may send to POST /v1/feedback. Everything is length-limited.
// The types live in shared/api.ts (used by the app too); this file checks them at runtime.

import { z } from 'zod';

import {
  BANDS,
  LEVEL_IDS,
  LIMITS,
  type FeedbackKind,
  type FeedbackRequest as SharedFeedbackRequest,
  type Level,
  type Expect,
  type Same,
} from '../../../shared/api.ts';

const text = (max: number) => z.string().trim().min(1).max(max);

export const LevelSchema = z.enum(LEVEL_IDS);
export type { FeedbackKind, Level };

const common = {
  lessonId: z.string().max(LIMITS.lessonId),
  level: LevelSchema,
  targetBand: z.union(BANDS.map((b) => z.literal(b))),
  nextBand: z.number().min(3).max(9).optional(),
  topicPhrases: z.array(z.string().trim().min(1).max(LIMITS.phrase)).max(LIMITS.topicPhrases).optional(),
};

export const FeedbackRequestSchema = z.discriminatedUnion('kind', [
  z.object({
    ...common,
    kind: z.literal('answer'),
    question: text(LIMITS.question),
    answer: text(LIMITS.answer),
    part: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    bullets: z.array(text(LIMITS.bullet)).max(LIMITS.bullets).optional(),
    chosenPhrases: z.array(text(LIMITS.phrase)).max(LIMITS.chosenPhrases).optional(),
  }),
  z.object({
    ...common,
    kind: z.literal('combine'),
    a: text(LIMITS.sentence),
    b: text(LIMITS.sentence),
    connector: text(LIMITS.connector),
    attempt: text(LIMITS.combineAttempt),
  }),
  z.object({
    ...common,
    kind: z.literal('recall'),
    question: text(LIMITS.question),
    attempt: text(LIMITS.recallAttempt),
    phrases: z.array(text(LIMITS.phrase)).max(LIMITS.recallPhrases),
  }),
]);

export type FeedbackRequest = z.infer<typeof FeedbackRequestSchema>;

// Fails to compile if the schema and shared/api.ts drift apart.
export type _ContractCheck = Expect<Same<FeedbackRequest, SharedFeedbackRequest>>;
