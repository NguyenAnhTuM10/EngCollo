import type * as Api from '../../shared/api.ts';

import type { Builder } from '../../shared/content.ts';
import type { Band, Level } from './logic';
import type { SupportLevel } from './sentence.ts';

// Content types live in shared/content.ts (the JSON files in content/ and the server use them too).
export type {
  BankPhrase,
  Builder,
  ContentMeta,
  Lesson,
  Pattern,
  PatternFunction,
  PatternLevel,
  PatternSlot,
  PhraseKind,
  PhraseRole,
  PhraseUse,
  TalkLesson,
  TalkPhrase,
  TalkTopic,
  Unit,
} from '../../shared/content.ts';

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

/** A sentence the learner built with one phrase on one pattern (C-04), kept per question and phrase. */
export type BuiltSentence = { patternId: string; sentence: string };

/** The two built sentences joined at C-05, kept per question: the relation the learner kept, the linking word, the text (edited). */
export type JoinedSentence = {
  phrases: [string, string];
  relation: 'cause' | 'contrast' | 'add';
  connector: string;
  sentence: string;
};

export type Quiz = {
  sentence: string; // contains "____" where the answer goes
  options: string[];
  answerIndex: number;
  explain: string;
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

/** One listen-and-repeat practice log from "Học cùng Giọt" (chip sentence or sample sentence, SPEAKING.md §2.8). */
export type RepeatLog = {
  date: string;
  kind: 'chip' | 'sample';
  /** Option id (chip) or sample id + sentence index (e.g. `sea-walk#1`). */
  ref: string;
  matched: number;
  total: number;
};

/** One speaking turn on a question, saved the moment the result screen (K-01) appears. */
export type Turn = {
  support?: SupportLevel;
  /** C-04 work from this completed turn, kept apart from drafts for future turns. */
  builtPhrases?: { phrase: string; built: BuiltSentence }[];
  /** All phrases chosen for this chunks turn, including any skipped at C-04. */
  chosenPhrases?: string[];
  /** Set when this speaking turn came from "Học cùng Giọt" (SPEAKING.md §2.8, keyword tray path). */
  via?: 'giot';
  /** Keywords shown in the speaking tray for a Giọt turn. */
  keywords?: string[];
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
  /** Phrases first said after opening the phrase hint, kept for freestyle Học thêm. */
  hintPhrases?: string[];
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
