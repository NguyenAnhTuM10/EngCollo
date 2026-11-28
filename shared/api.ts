/**
 * The contract between the app and the API: one definition, used by both sides.
 *
 * Rules for everything in shared/:
 * - No imports from npm packages, React Native, or src/ or server/. Plain TypeScript only, so the
 *   app (Metro), the server (Node) and node --test can all load it without extra installs.
 * - Only erasable TypeScript (no enums, no namespaces), imports between shared files use `.ts`.
 * - The server's Zod schemas (server/src/schemas) must match these types exactly: the compiler
 *   checks it there. The app checks its own types against these in src/lib/types.ts.
 * - Changing a field in a way old apps cannot read means a new path (/v2), not an edit here.
 */

export const API_PATHS = {
  health: '/health',
  feedback: '/v1/feedback',
  reports: '/v1/reports',
} as const;

// ---- Shared vocabularies ----

export const LEVEL_IDS = ['l4', 'l5', 'l6', 'l7'] as const;
export type Level = (typeof LEVEL_IDS)[number];

export const BANDS = [5, 5.5, 6, 6.5, 7, 7.5, 8] as const;
export type Band = (typeof BANDS)[number];

/** Error types Vietnamese learners repeat most (docs/nghien-cuu-ielts-speaking.md §6). */
export const FIX_CATEGORY_IDS = [
  'tense',
  's_ending',
  'article',
  'word_form',
  'word_order',
  'preposition',
  'verb_pattern',
  'vietnamese_style',
  'other',
] as const;
export type FixCategory = (typeof FIX_CATEGORY_IDS)[number];

export const FEEDBACK_KINDS = ['answer', 'combine', 'recall'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const REPORT_REASONS = ['incorrect', 'inappropriate', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** Maximum lengths the API accepts (characters / items). The app can use them to cut input early. */
export const LIMITS = {
  lessonId: 40,
  question: 300,
  answer: 2500,
  bullet: 200,
  bullets: 5,
  phrase: 80,
  chosenPhrases: 3,
  topicPhrases: 12,
  sentence: 300,
  connector: 30,
  combineAttempt: 600,
  recallAttempt: 1500,
  recallPhrases: 6,
  aiText: 4000,
  reportNote: 500,
  appVersion: 20,
  /** Whole request body, in bytes. */
  body: 16 * 1024,
} as const;

// ---- POST /v1/feedback: request ----

type FeedbackCommon = {
  lessonId: string;
  level: Level;
  targetBand: Band;
  /** Band of the "next step" version: about one band above the learner's current level. */
  nextBand?: number;
  /** Optional suggestion list from the app's topic phrase bank. */
  topicPhrases?: string[];
};

export type AnswerRequest = FeedbackCommon & {
  kind: 'answer';
  question: string;
  answer: string;
  part?: 1 | 2 | 3;
  /** Part 2 cue card points. */
  bullets?: string[];
  /** Phrases the learner chose to practise ("chunks" mode). Absent in freestyle. */
  chosenPhrases?: string[];
};

export type CombineRequest = FeedbackCommon & {
  kind: 'combine';
  a: string;
  b: string;
  connector: string;
  attempt: string;
};

export type RecallRequest = FeedbackCommon & {
  kind: 'recall';
  question: string;
  attempt: string;
  phrases: string[];
};

export type FeedbackRequest = AnswerRequest | CombineRequest | RecallRequest;

// ---- POST /v1/feedback: response (200) ----

export type Fix = { wrong: string; right: string; why: string; category: FixCategory };

export type Correction = {
  praise: string;
  natural: string;
  nextStep: string;
  target: string;
  /** At most 2. */
  fixes: Fix[];
};

export type AnswerFeedback = Correction & {
  /** `fromYou` is "" when the phrase is an extra idea, not an upgrade of the learner's words. */
  collocations: { fromYou: string; phrase: string; meaning: string; example: string; variations: string[] }[];
  quiz: { sentence: string; options: string[]; answerIndex: number; explain: string };
  builder: { a: string; b: string; connector: string; hint: string };
};

export type RecallFeedback = Correction & { usedPhrases: string[] };

export type FeedbackResponse<K extends FeedbackKind = FeedbackKind> = K extends 'answer'
  ? AnswerFeedback
  : K extends 'recall'
    ? RecallFeedback
    : Correction;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isStrList = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);
const hasStrings = (o: Record<string, unknown>, keys: string[]) => keys.every((k) => isStr(o[k]));

function isFix(v: unknown): v is Fix {
  return isObj(v) && hasStrings(v, ['wrong', 'right', 'why']) && (FIX_CATEGORY_IDS as readonly unknown[]).includes(v.category);
}

/**
 * Whether `data` is a well-formed 200 response for `kind` (the app's guard: without Zod, so any
 * runtime can use it). The server already validates the model's output; this protects an app
 * from a server that is newer, older or broken.
 */
export function isFeedbackResponse<K extends FeedbackKind>(kind: K, data: unknown): data is FeedbackResponse<K> {
  if (!isObj(data) || !hasStrings(data, ['praise', 'natural', 'nextStep', 'target'])) return false;
  if (!Array.isArray(data.fixes) || !data.fixes.every(isFix)) return false;
  if (kind === 'recall') return isStrList(data.usedPhrases);
  if (kind !== 'answer') return true;
  const { collocations, quiz, builder } = data;
  return (
    Array.isArray(collocations) &&
    collocations.every(
      (c) => isObj(c) && hasStrings(c, ['fromYou', 'phrase', 'meaning', 'example']) && isStrList(c.variations),
    ) &&
    isObj(quiz) &&
    hasStrings(quiz, ['sentence', 'explain']) &&
    isStrList(quiz.options) &&
    Number.isInteger(quiz.answerIndex) &&
    isObj(builder) &&
    hasStrings(builder, ['a', 'b', 'connector', 'hint'])
  );
}

// ---- POST /v1/reports (202) ----

export type ReportRequest = {
  lessonId: string;
  kind: FeedbackKind;
  reason: ReportReason;
  /** The AI text being reported, so it can be reviewed. Never the learner's own answer. */
  aiText: string;
  note?: string;
  appVersion?: string;
};

// ---- Errors (4xx / 5xx) ----

export type ApiErrorBody = { error: string; message: string };

// ---- Compile-time helper ----

/** Writes `A & B` out as one object type (per union member), so equal shapes compare as equal. */
type Flat<T> = T extends object ? { [K in keyof T]: T[K] } : T;

/** True only when A and B have exactly the same shape. */
export type Same<A, B> =
  (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;

/** True when every A is also a B. */
export type Assignable<A, B> = [A] extends [B] ? true : false;

/** Compile error unless T is true: `export type _Checks = [Expect<Same<A, B>>]`. No runtime code. */
export type Expect<T extends true> = T;
