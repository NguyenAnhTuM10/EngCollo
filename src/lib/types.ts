import type * as Api from '../../shared/api.ts';

import type { Band, Level } from './logic';

export type FixCategory = Api.FixCategory;

/** Labels for the API's error types (see docs/nghien-cuu-ielts-speaking.md §6). */
export const FIX_CATEGORIES = {
  tense: 'Chia thì',
  s_ending: 'Đuôi -s / -es',
  article: 'Mạo từ a / an / the',
  word_form: 'Dạng từ',
  word_order: 'Trật tự từ, câu hỏi',
  preposition: 'Giới từ',
  verb_pattern: 'Cấu trúc động từ',
  vietnamese_style: 'Diễn đạt kiểu tiếng Việt',
  other: 'Khác',
} as const satisfies Record<FixCategory, string>;

export type Fix = { wrong: string; right: string; why: string; category?: FixCategory };

export type Collocation = {
  phrase: string;
  meaning: string;
  example: string;
  variations: string[];
  /** The learner's own words this phrase upgrades. Missing when it is an extra suggestion. */
  fromYou?: string;
  /** The learner picked this phrase from the topic list before answering. */
  picked?: boolean;
};

/** What a phrase is in a sentence, so a sentence pattern only offers slots it fits (SPEAKING §2.7). */
export type PhraseKind = 'noun' | 'verb';

/** A topic phrase in the built-in bank, used for hints and when no AI is connected. */
export type BankPhrase = Omit<Collocation, 'fromYou' | 'picked'> & {
  kind: PhraseKind;
  /** Verb phrases: the whole phrase in its -ing form ("doing well at school"), for slots that take V-ing. */
  ing?: string;
  /** Lower-case words or phrases a learner might use for the same idea. */
  triggers: string[];
  /** Quiz: `word` is blanked out of `example`; `wrong` are the two distractors. */
  blank: { word: string; wrong: [string, string]; explain: string };
};

/** What a pattern's blank takes: a noun phrase, a base verb phrase, a V-ing phrase, or any clause. */
export type PatternSlot = 'noun' | 'verb' | 'ing' | 'clause';
export type PatternFunction = 'opinion' | 'habit' | 'cause' | 'result' | 'contrast' | 'concession' | 'experience';
export type PatternLevel = 'easy' | 'mid' | 'hard';

/** A reusable sentence pattern from the Pattern Bank (`src/data/patterns.ts`), shared by every topic. */
export type Pattern = {
  id: string;
  /** Shown to the learner, e.g. "I'm not used to + N". */
  formula: string;
  /** What it says, in Vietnamese. */
  vi: string;
  fn: PatternFunction;
  accepts: PatternSlot[];
  level: PatternLevel;
  /** Words a built sentence must contain, in any order, checked like a phrase (inflections allowed). */
  fixed: string[];
  /** Short head of the pattern for the "keywords" support level, e.g. "I'm not used to…". */
  cue: string;
  example: string;
};

/** The part an idea plays in an answer; two roles decide how two ideas connect (C-05). */
export type PhraseRole = 'plus' | 'minus' | 'cause' | 'effect' | 'fact';

/** How one bank phrase is used for one question (`src/data/uses.ts`). */
export type PhraseUse = {
  /** The idea in Vietnamese that ties the phrase to this question (C-04). */
  vi: string;
  role: PhraseRole;
  /** Pattern ids offered at C-04, easiest first; the first one is always level "easy". */
  patterns: string[];
  /** One sentence on the first pattern, shown only on "Xem gợi ý câu". */
  hint: string;
};

/** A sentence the learner built with one phrase on one pattern (C-04), kept per question and phrase. */
export type BuiltSentence = { patternId: string; sentence: string };

/** The two built sentences joined at C-05, kept per question: the relation the learner kept, the linking word, the text (edited). */
export type JoinedSentence = {
  phrases: [string, string];
  relation: 'cause' | 'contrast' | 'add';
  connector: string;
  sentence: string;
};

/** A phrase for everyday conversation (tab "Giao tiếp"): what a practice run needs, nothing IELTS-specific. */
export type TalkPhrase = Pick<BankPhrase, 'phrase' | 'meaning' | 'example' | 'variations' | 'blank'>;

/** Three phrases practised together, then used to answer a friend's line in a short scene. */
export type TalkLesson = {
  id: string;
  title: string;
  /** Phrases of the topic (by `phrase`), in the order they are met. */
  phrases: string[];
  /** The closing exercise: someone says `line` in situation `vi`; the learner answers with a phrase. */
  scene: { vi: string; line: string };
};

export type TalkTopic = { id: string; title: string; icon: string; place: string; phrases: TalkPhrase[]; lessons: TalkLesson[] };

export type Quiz = {
  sentence: string; // contains "____" where the answer goes
  options: string[];
  answerIndex: number;
  explain: string;
};

export type Builder = {
  a: string;
  b: string;
  connector: string;
  hint: string;
};

/**
 * The versions shown after every attempt, plus at most two fixes.
 * source "ai": natural/target are corrections of the learner's own text.
 * source "sample": no AI was reachable, so natural/target are model answers to compare with.
 */
export type Correction = {
  source: 'ai' | 'sample';
  praise: string;
  natural: string;
  /** About one band above the learner's current level (see nextStepBand). */
  nextStep: string;
  target: string;
  fixes: Fix[];
};

export type AnswerFeedback = Correction & {
  collocations: Collocation[];
  quiz: Quiz;
  builder: Builder;
};

export type RecallFeedback = Correction & { usedPhrases: string[] };

type Common = { lessonId: string; level: Level; targetBand: Band; nextBand: number };

export type TurnRequest =
  | (Common & {
      kind: 'answer';
      question: string;
      answer: string;
      part: 1 | 2 | 3;
      /** Part 2 cue card points. */
      bullets?: string[];
      /** Phrases the learner chose to practise ("chunks" mode). Absent in freestyle. */
      chosenPhrases?: string[];
    })
  | (Common & { kind: 'combine'; a: string; b: string; connector: string; attempt: string })
  | (Common & { kind: 'recall'; question: string; attempt: string; phrases: string[] });

export type TurnResponse<K extends TurnRequest['kind']> = K extends 'answer'
  ? AnswerFeedback
  : K extends 'recall'
    ? RecallFeedback
    : Correction;

export type Lesson = {
  id: string;
  part: 1 | 2 | 3;
  /** Part 2 only: the "You should say" points of the cue card. */
  bullets?: string[];
  question: string;
  questionVi: string;
  /** Idea prompts in Vietnamese. */
  hints: string[];
  /** Live hints while recording (SPEAKING.md §3). */
  guide: {
    /** 3–4 open questions in Vietnamese that spark an idea (tray level 1, "Ý"). Each ends with "?". */
    ideas: string[];
    /** Frame for the reason (Part 1/3) or the feeling (Part 2), with "___" blanks. */
    reason: string;
    /** Frame that starts an example or a concrete detail, ending with "…". */
    example: string;
  };
  starter: string;
  /** Bank phrases (by `phrase`) that suit this question best. */
  focus: string[];
  /** Model answers: `simple` around band 5.5, `strong` around band 7.0. */
  sample: { simple: string; strong: string };
  /** Sentence-building exercise used when no AI is connected. */
  builder: Builder & { combined: string };
};

export type Unit = { id: string; title: string; emoji: string; phrases: BankPhrase[]; lessons: Lesson[] };

/** How the learner practised a lesson: free answer, or answer built around chosen phrases. */
export type LessonMode = 'free' | 'chunks';

export type Note = {
  lessonId: string;
  mode?: LessonMode;
  date: string;
  question: string;
  targetBand: Band;
  nextBand?: number;
  source?: Correction['source'];
  natural: string;
  nextStep?: string;
  target: string;
  collocations: Collocation[];
  pattern: { connector: string; sentence: string } | null;
  fixes: Fix[];
};

/** One speaking turn on a question, saved the moment the result screen (K-01) appears. */
export type Turn = {
  date: string; // dayKey()
  mode: LessonMode;
  /** 1 = a new turn; 2–3 = "Nói lại" (say it again with a goal). */
  attempt: number;
  /** What the learner said or typed. */
  transcript: string;
  source: Correction['source'];
  natural: string;
  nextStep: string;
  target: string;
  fixes: Fix[];
  /** Always 0 until live hints exist (plan item G3). */
  hintsUsed: number;
  /** The goal shown for a "Nói lại" turn. */
  goal?: string;
};

export type ReviewCard = {
  id: string;
  lessonId: string;
  kind: 'phrase' | 'fix';
  front: string;
  back: string;
  extra: string[];
  box: number;
  due: string;
};

// ---- Checks against the API contract (shared/api.ts): fail to compile when they drift apart ----

export type _ContractChecks = [
  // Every request the app builds is one the API accepts.
  Api.Expect<Api.Assignable<TurnRequest, Api.FeedbackRequest>>,
  // Every API response fits what the app shows (the app adds `source` itself).
  Api.Expect<Api.Assignable<Api.AnswerFeedback, Omit<AnswerFeedback, 'source'>>>,
  Api.Expect<Api.Assignable<Api.RecallFeedback, Omit<RecallFeedback, 'source'>>>,
  Api.Expect<Api.Assignable<Api.Correction, Omit<Correction, 'source'>>>,
];
