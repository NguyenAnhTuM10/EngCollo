import { z } from 'zod';

// ---- What the app sends ----

const text = (max) => z.string().trim().min(1).max(max);
const common = {
  lessonId: z.string().max(40),
  level: z.enum(['l4', 'l5', 'l6', 'l7']),
  targetBand: z.union([5, 5.5, 6, 6.5, 7, 7.5, 8].map((b) => z.literal(b))),
  // Band of the "next step" version: about one band above the learner's current level.
  nextBand: z.number().min(3).max(9).optional(),
  // Optional suggestion list from the app's topic phrase bank.
  topicPhrases: z.array(z.string().trim().min(1).max(80)).max(12).optional(),
};

export const TurnRequest = z.discriminatedUnion('kind', [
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

// ---- What the model must return (structured output) ----

const Fix = z.object({
  wrong: z.string().describe("The learner's exact words that need fixing, quoted from their text"),
  right: z.string().describe('The corrected English'),
  why: z.string().describe('One short sentence in Vietnamese explaining the fix'),
  category: z
    .enum(['tense', 's_ending', 'article', 'word_form', 'word_order', 'preposition', 'verb_pattern', 'vietnamese_style', 'other'])
    .describe("Error type, used to track the learner's recurring mistakes"),
});

const correction = {
  praise: z.string().describe('One warm, specific sentence in Vietnamese about what the learner did well'),
  natural: z.string().describe("The learner's own ideas in correct, natural English, changed as little as possible"),
  nextStep: z.string().describe('The same ideas at nextBand: one reachable step above the learner'),
  target: z.string().describe('The same ideas expressed at the target band'),
  fixes: z.array(Fix).describe('At most 2 fixes: the ones that matter most. Empty if nothing needs fixing'),
};

export const Correction = z.object(correction);

export const AnswerFeedback = z.object({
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

export const RecallFeedback = z.object({
  ...correction,
  usedPhrases: z
    .array(z.string())
    .describe('Which of the given phrases the learner actually used (allowing small form changes)'),
});

export const OUTPUT = { answer: AnswerFeedback, combine: Correction, recall: RecallFeedback };

/** Enforce the product rules the schema cannot express. */
export function tidy(kind, out, req = {}) {
  const result = { ...out, fixes: out.fixes.slice(0, 2) };
  if (kind === 'answer') {
    const chosen = new Set((req.chosenPhrases ?? []).map((p) => p.toLowerCase()));
    result.collocations = out.collocations
      .filter((c) => !chosen.has(c.phrase.toLowerCase()))
      .slice(0, 2)
      .map((c) => ({ ...c, variations: c.variations.slice(0, 3) }));
    const options = out.quiz.options.slice(0, 3);
    const answerIndex = Math.min(Math.max(out.quiz.answerIndex, 0), options.length - 1);
    result.quiz = { ...out.quiz, options, answerIndex };
  }
  return result;
}
