import { PATTERNS } from '../data/patterns.ts';
import { sameWords } from './drill.ts';
import { checkBuilt, fits, formFor, patternsFor } from './sentence.ts';
import type { BankPhrase, BuiltSentence, Pattern, PatternLevel, Turn } from './types.ts';

type Phrase = Pick<BankPhrase, 'phrase' | 'kind' | 'ing'>;
const LEVEL_ORDER: Record<PatternLevel, number> = { easy: 0, mid: 1, hard: 2 };

export type ReframeExercise = {
  phrase: Phrase;
  built: BuiltSentence;
  original: Pattern;
  options: [Pattern, ...Pattern[]];
};

export type ReframeDraft = {
  phrase: string;
  built: BuiltSentence;
  patternId: string;
  text: string;
};

/** Use the latest turn's saved C-04 work and take the first eligible phrase in pick order. */
export function reframeFor(
  turn: Pick<Turn, 'mode' | 'builtPhrases'> | null,
  bank: readonly Phrase[],
  patterns: readonly Pattern[] = PATTERNS,
): ReframeExercise | null {
  if (turn?.mode !== 'chunks') return null;
  for (const entry of turn.builtPhrases ?? []) {
    const phrase = bank.find((item) => item.phrase === entry.phrase);
    const original = patterns.find((pattern) => pattern.id === entry.built.patternId);
    if (!phrase || original?.level !== 'easy' || !fits(original, phrase) || !checkBuilt(entry.built.sentence, original, phrase).ok) continue;

    const [first, ...other] = patternsFor(phrase, patterns)
      .filter((pattern) => pattern.id !== original.id && pattern.fn === original.fn)
      .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level])
      .slice(0, 3);
    if (first) return { phrase, built: entry.built, original, options: [first, ...other] };
  }
  return null;
}

function draftPattern(exercise: ReframeExercise, draft: ReframeDraft): Pattern | undefined {
  if (
    exercise.phrase.phrase !== draft.phrase ||
    exercise.built.patternId !== draft.built.patternId ||
    exercise.built.sentence !== draft.built.sentence
  ) return undefined;
  return exercise.options.find(({ id }) => id === draft.patternId);
}

export function openReframeDraft(exercise: ReframeExercise, saved?: ReframeDraft): ReframeDraft {
  if (saved && draftPattern(exercise, saved)) return saved;
  return { phrase: exercise.phrase.phrase, built: exercise.built, patternId: exercise.options[0].id, text: '' };
}

const words = (text: string): string[] => text.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi) ?? [];

export function canCheckReframe(draft: ReframeDraft): boolean {
  const written = words(draft.text);
  return written.length > 0 && !sameWords(written, words(draft.built.sentence));
}

export function reframeHint(exercise: ReframeExercise, draft: ReframeDraft): { example: string; form: string } | null {
  if (words(draft.text).length < 2 || !canCheckReframe(draft)) return null;
  const pattern = draftPattern(exercise, draft);
  return pattern ? { example: pattern.example, form: formFor(pattern, exercise.phrase) } : null;
}

export function completedReframe(exercise: ReframeExercise, draft: ReframeDraft): BuiltSentence | null {
  const pattern = draftPattern(exercise, draft);
  if (!pattern || !canCheckReframe(draft) || !checkBuilt(draft.text, pattern, exercise.phrase).ok) return null;
  return { patternId: pattern.id, sentence: draft.text.trim() };
}
