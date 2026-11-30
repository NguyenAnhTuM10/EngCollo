import { shuffle } from './drill.ts';
import { phraseSpan, usesPhrase } from './offline.ts';
import type { BankPhrase, JoinedSentence, Turn } from './types.ts';

export type PhraseSampleLine = {
  section: 'answer' | 'reason' | 'example';
  source: 'built' | 'joined' | 'bank';
  text: string;
};

export type PhraseSample = { phrases: string[]; lines: PhraseSampleLine[] };

const comparable = (text: string) => text.toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
const wordsOf = (text: string) => text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
/** An example adds nothing when most of its words already appear in one of the learner's lines. */
const echoes = (example: string, lines: readonly string[]) => {
  const words = wordsOf(example);
  return lines.some((line) => {
    const seen = new Set(wordsOf(line));
    return words.filter((word) => seen.has(word)).length >= words.length * 0.7;
  });
};

/** Assemble an offline model from this turn's own C-04 work, C-05 and the topic bank. */
export function phraseSampleFor(
  turn: Pick<Turn, 'mode' | 'builtPhrases' | 'chosenPhrases'> | null,
  bank: readonly Pick<BankPhrase, 'phrase' | 'example'>[],
  joined?: JoinedSentence,
): PhraseSample | null {
  if (turn?.mode !== 'chunks') return null;
  const built = (turn.builtPhrases ?? []).filter((entry) => entry.built.sentence.trim());
  if (!built[0]) return null;
  const phrases = [...new Set([...(turn.chosenPhrases ?? []), ...built.map((entry) => entry.phrase)])];
  // C-05 is editable. If either phrase was removed, fall back to C-04 to keep both ideas visible.
  const join = joined?.phrases.every((phrase) => phrases.includes(phrase) && usesPhrase(joined.sentence, phrase))
    ? joined
    : undefined;
  const answer = (join?.sentence ?? built[0].built.sentence).trim();
  const reasons = (join ? built : built.slice(1)).filter(({ phrase }) => !usesPhrase(answer, phrase));
  const lines: PhraseSampleLine[] = [
    { section: 'answer', source: join ? 'joined' : 'built', text: answer },
    ...reasons.map(({ built }): PhraseSampleLine => ({ section: 'reason', source: 'built', text: built.sentence.trim() })),
  ];
  const own = new Set(lines.map(({ text }) => comparable(text)));
  const reasonPhrases = new Set(reasons.map(({ phrase }) => phrase));
  const exampleOrder = [...phrases.filter((phrase) => !reasonPhrases.has(phrase)), ...phrases.filter((phrase) => reasonPhrases.has(phrase))];
  const example = exampleOrder
    .map((phrase) => bank.find((entry) => entry.phrase === phrase)?.example.trim())
    .find((text) => text && !own.has(comparable(text)) && !echoes(text, lines.map((line) => line.text)));
  if (example) lines.push({ section: 'example', source: 'bank', text: example });
  return { phrases, lines };
}

export type PhraseFillPart = { text: string } | { gap: number };
type Gap = { phrase: string; surface: string };
export type PhraseFill = { lines: PhraseFillPart[][]; gaps: Gap[]; options: string[] };

export function buildPhraseFill(sample: PhraseSample, seed: string): PhraseFill {
  const gaps: Gap[] = [];
  const lines = sample.lines.map(({ text }) => {
    const spans: { phrase: string; start: number; end: number }[] = [];
    for (const phrase of sample.phrases) {
      let from = 0;
      while (from < text.length) {
        const span = phraseSpan(text.slice(from), phrase);
        if (!span || span.end === 0) break;
        spans.push({ phrase, start: from + span.start, end: from + span.end });
        from += span.end;
      }
    }
    spans.sort((a, b) => a.start - b.start || b.end - a.end);
    const parts: PhraseFillPart[] = [];
    let at = 0;
    for (const { phrase, start, end } of spans) {
      if (start < at) continue;
      if (start > at) parts.push({ text: text.slice(at, start) });
      parts.push({ gap: gaps.length });
      gaps.push({ phrase, surface: text.slice(start, end) });
      at = end;
    }
    if (at < text.length) parts.push({ text: text.slice(at) });
    return parts;
  });
  return { lines, gaps, options: shuffle(sample.phrases, seed) };
}

export type PhraseFillRun = {
  attempt: 1 | 2;
  answers: (string | null)[];
  grade: { correct: number; matches: boolean[] } | null;
};

export function startPhraseFill(quiz: PhraseFill): PhraseFillRun {
  return { attempt: 1, answers: quiz.gaps.map(() => null), grade: null };
}

export function fillPhraseGap(quiz: PhraseFill, run: PhraseFillRun, index: number, option: string): PhraseFillRun {
  if (run.grade || !quiz.gaps[index] || !quiz.options.includes(option)) return run;
  return { ...run, answers: run.answers.map((value, at) => at === index ? option : value) };
}

export function readyToCheckPhraseFill(run: PhraseFillRun): boolean {
  return run.answers.length > 0 && run.answers.every((answer) => answer !== null);
}

export function checkPhraseFill(quiz: PhraseFill, run: PhraseFillRun): PhraseFillRun {
  if (run.grade || !readyToCheckPhraseFill(run)) return run;
  const matches = quiz.gaps.map(({ phrase }, index) => run.answers[index] === phrase);
  return { ...run, grade: { correct: matches.filter(Boolean).length, matches } };
}

export function canRetryPhraseFill(run: PhraseFillRun): boolean {
  return run.attempt === 1 && run.grade !== null && run.grade.matches.includes(false);
}

export function retryPhraseFill(run: PhraseFillRun): PhraseFillRun {
  if (!run.grade || !canRetryPhraseFill(run)) return run;
  const { matches } = run.grade;
  return { attempt: 2, answers: run.answers.map((answer, index) => matches[index] ? answer : null), grade: null };
}
