// Transport contract: what the app may send to POST /v1/feedback. Everything is length-limited.

import { z } from 'zod';

const text = (max: number) => z.string().trim().min(1).max(max);

export const LevelSchema = z.enum(['l4', 'l5', 'l6', 'l7']);
export type Level = z.infer<typeof LevelSchema>;

const common = {
  lessonId: z.string().max(40),
  level: LevelSchema,
  targetBand: z.union([5, 5.5, 6, 6.5, 7, 7.5, 8].map((b) => z.literal(b))),
  /** Band of the "next step" version: about one band above the learner's current level. */
  nextBand: z.number().min(3).max(9).optional(),
  /** Optional suggestion list from the app's topic phrase bank. */
  topicPhrases: z.array(z.string().trim().min(1).max(80)).max(12).optional(),
};

export const FeedbackRequestSchema = z.discriminatedUnion('kind', [
  z.object({
    ...common,
    kind: z.literal('answer'),
    question: text(300),
    answer: text(2500),
    part: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    bullets: z.array(text(200)).max(5).optional(),
    chosenPhrases: z.array(text(80)).max(3).optional(),
  }),
  z.object({
    ...common,
    kind: z.literal('combine'),
    a: text(300),
    b: text(300),
    connector: text(30),
    attempt: text(600),
  }),
  z.object({
    ...common,
    kind: z.literal('recall'),
    question: text(300),
    attempt: text(1500),
    phrases: z.array(text(80)).max(6),
  }),
]);

export type FeedbackRequest = z.infer<typeof FeedbackRequestSchema>;
export type FeedbackKind = FeedbackRequest['kind'];
