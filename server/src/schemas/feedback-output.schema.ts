// Provider contract: the structured output the model must return for each kind of feedback.
// The field descriptions are sent to the model as part of the JSON schema, so they double as instructions.

import { z } from 'zod';

import {
  FIX_CATEGORY_IDS,
  type AnswerFeedback as SharedAnswerFeedback,
  type Correction as SharedCorrection,
  type FeedbackKind,
  type RecallFeedback as SharedRecallFeedback,
  type Expect,
  type Same,
} from '../../../shared/api.ts';

export const FixSchema = z.object({
  wrong: z.string().describe("The learner's exact words that need fixing, quoted from their text"),
  right: z.string().describe('The corrected English'),
  why: z.string().describe('One short sentence in Vietnamese explaining the fix'),
  category: z
    .enum(FIX_CATEGORY_IDS)
    .describe("Error type, used to track the learner's recurring mistakes"),
});

const correction = {
  praise: z.string().describe('One warm, specific sentence in Vietnamese about what the learner did well'),
  natural: z.string().describe("The learner's own ideas in correct, natural English, changed as little as possible"),
  nextStep: z.string().describe('The same ideas at nextBand: one reachable step above the learner'),
  target: z.string().describe('The same ideas expressed at the target band'),
  fixes: z.array(FixSchema).describe('At most 2 fixes: the ones that matter most. Empty if nothing needs fixing'),
};

export const CorrectionSchema = z.object(correction);

export const AnswerFeedbackSchema = z.object({
  ...correction,
  collocations: z
    .array(
      z.object({
        fromYou: z
          .string()
          .describe(
            "The learner's own words (quoted exactly from their answer) that this phrase upgrades. Empty string only if it is an extra idea",
          ),
        phrase: z.string().describe('A reusable collocation taken from the target version'),
        meaning: z.string().describe('Its meaning in Vietnamese'),
        example: z.string().describe('A short example sentence on this topic'),
        variations: z.array(z.string()).describe('2 or 3 other natural ways to say the same idea, as full sentences'),
      }),
    )
    .describe("Up to 2 collocations from the learner's own ideas (never one of the chosen phrases)"),
  quiz: z.object({
    sentence: z.string().describe('A sentence with exactly one blank written as ____'),
    options: z.array(z.string()).describe('Exactly 3 short options, one correct'),
    answerIndex: z.number().int().describe('Index (0-2) of the correct option'),
    explain: z.string().describe('One short sentence in Vietnamese explaining the answer'),
  }),
  builder: z.object({
    a: z.string().describe("A simple sentence built from the learner's first idea"),
    b: z.string().describe("A simple sentence built from the learner's second idea"),
    connector: z.string().describe('One connector to join them: while, because, although, so, which, so that'),
    hint: z.string().describe('The sentence pattern as a short hint, in Vietnamese'),
  }),
});

export const RecallFeedbackSchema = z.object({
  ...correction,
  usedPhrases: z
    .array(z.string())
    .describe('Which of the given phrases the learner actually used (allowing small form changes)'),
});

export type Correction = z.infer<typeof CorrectionSchema>;
export type AnswerFeedback = z.infer<typeof AnswerFeedbackSchema>;
export type RecallFeedback = z.infer<typeof RecallFeedbackSchema>;
export type Feedback = Correction | AnswerFeedback | RecallFeedback;

// Fails to compile if the schemas and shared/api.ts drift apart.
export type _ContractChecks = [
  Expect<Same<Correction, SharedCorrection>>,
  Expect<Same<AnswerFeedback, SharedAnswerFeedback>>,
  Expect<Same<RecallFeedback, SharedRecallFeedback>>,
];

export const OUTPUT_SCHEMA_BY_KIND = {
  answer: AnswerFeedbackSchema,
  combine: CorrectionSchema,
  recall: RecallFeedbackSchema,
} satisfies Record<FeedbackKind, z.ZodType>;
