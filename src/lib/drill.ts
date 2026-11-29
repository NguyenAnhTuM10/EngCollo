// Collocation practice ("Luyện cụm"): a short run of one-screen exercises that takes a phrase
// from first sight to the learner's own sentence:
//   meet it → recognise it → tell it apart → notice its form → build a sentence → write your own.
// Receptive before productive, retrieval instead of re-reading, and a missed item comes back once
// at the end of the run (never as a penalty). Pure: imports only other pure files, with their
// `.ts` extension, so plain `node --test` can load it.

import type { Level } from './logic';
import { phraseCore, phraseSpan, quizFrom, usesPhrase } from './offline.ts';
import type { BankPhrase, Collocation, Quiz } from './types';

/**
 * A collocation to practise. `blank` exists for bank phrases (gap-fill); AI phrases may lack it.
 * `fromYou` is the learner's own wording this phrase upgrades (freestyle mode).
 */
export type DrillItem = { phrase: string; meaning: string; example: string; blank?: BankPhrase['blank']; fromYou?: string };

type Choice = { options: string[]; answer: number };

export type Exercise = { id: string; again?: boolean } & (
  | { kind: 'intro'; item: DrillItem }
  /** Vietnamese meaning → pick the phrase. */
  | ({ kind: 'meaning'; item: DrillItem } & Choice)
  /** Hear the phrase → pick it among whole phrases. */
  | ({ kind: 'listen'; item: DrillItem } & Choice)
  /** The example with the whole phrase missing → pick the phrase that fits (best-evidence format). */
  | ({ kind: 'chunk'; item: DrillItem; sentence: string } & Choice)
  /** Tap a phrase, then its meaning. */
  | { kind: 'match'; pairs: { phrase: string; meaning: string }[]; meanings: string[] }
  /** The example with one partner word missing. Comes late, after the whole phrase is familiar. */
  | { kind: 'gap'; item: DrillItem; quiz: Quiz }
  /** Rebuild the example sentence from word tiles (plus one or two loose wrong words). */
  | { kind: 'order'; item: DrillItem; answer: string[]; tiles: string[] }
  /** Write or say a sentence of your own with one of the phrases (the learner picks which). */
  | { kind: 'write'; items: DrillItem[] }
);

export const MAX_DRILL_ITEMS = 3;

// ---- Deterministic shuffling: the same phrase always gives the same order, so tests stay stable ----

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function random(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], seed: string): T[] {
  const next = random(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Shuffles, but never hands back the original order (that would give the answer away). */
function mix<T>(list: readonly T[], seed: string): T[] {
  const out = shuffle(list, seed);
  const same = out.every((x, i) => x === list[i]);
  return same && out.length > 1 ? [...out.slice(1), out[0]] : out;
}

function unique(list: string[]): string[] {
  return [...new Set(list)];
}

function choice(correct: string, distractors: string[], seed: string): Choice {
  const options = shuffle([correct, ...unique(distractors.filter((d) => d !== correct)).slice(0, 2)], seed);
  return { options, answer: options.indexOf(correct) };
}

// ---- Building blocks ----

/** The words of a sentence, as tiles: final punctuation dropped, inner commas kept on their word. */
export function sentenceWords(sentence: string): string[] {
  return sentence
    .trim()
    .replace(/[.!?]+$/, '')
    .split(/\s+/)
    .filter(Boolean);
}

export function sameWords(placed: readonly string[], answer: readonly string[]): boolean {
  return placed.join(' ').toLowerCase() === answer.join(' ').toLowerCase();
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Other phrases to use as wrong options: the ones practised together first, then the topic bank. */
function others(item: DrillItem, items: DrillItem[], pool: DrillItem[], seed: string): DrillItem[] {
  const rest = items.filter((p) => p.phrase !== item.phrase);
  const bank = shuffle(
    pool.filter((p) => p.phrase !== item.phrase && !rest.some((r) => r.phrase === p.phrase)),
    seed,
  );
  return [...rest, ...bank];
}

function meaningExercise(item: DrillItem, items: DrillItem[], pool: DrillItem[]): Exercise {
  const seed = `meaning:${item.phrase}`;
  return {
    id: seed,
    kind: 'meaning',
    item,
    ...choice(item.phrase, others(item, items, pool, seed).map((p) => p.phrase), seed),
  };
}

// Wrong options are always other whole phrases, never a misspelt version of the right one:
// learners who see a wrong pairing ("learn by mistakes") as an option can end up remembering it
// (Boers et al. 2014).
function listenExercise(item: DrillItem, items: DrillItem[], pool: DrillItem[]): Exercise {
  const seed = `listen:${item.phrase}`;
  return { id: seed, kind: 'listen', item, ...choice(item.phrase, others(item, items, pool, seed).map((p) => p.phrase), seed) };
}

/** The example sentence with the whole phrase blanked out, or null when it cannot be found there. */
export function chunkSentence(item: DrillItem): string | null {
  const span = phraseSpan(item.example, item.phrase);
  if (!span) return null;
  return `${item.example.slice(0, span.start)}____${item.example.slice(span.end)}`;
}

function chunkExercise(item: DrillItem, items: DrillItem[], pool: DrillItem[]): Exercise | null {
  const sentence = chunkSentence(item);
  if (!sentence) return null;
  const seed = `chunk:${item.phrase}`;
  return { id: seed, kind: 'chunk', item, sentence, ...choice(item.phrase, others(item, items, pool, seed).map((p) => p.phrase), seed) };
}

function matchExercise(items: DrillItem[], pool: DrillItem[]): Exercise {
  const want = Math.min(4, Math.max(3, items.length + 1));
  const chosen = [...items];
  for (const p of shuffle(pool, 'match')) {
    if (chosen.length >= want) break;
    if (!chosen.some((c) => c.phrase === p.phrase || c.meaning === p.meaning)) chosen.push(p);
  }
  const pairs = chosen.map(({ phrase, meaning }) => ({ phrase, meaning }));
  return { id: 'match', kind: 'match', pairs, meanings: mix(pairs.map((p) => p.meaning), 'match') };
}

function orderExercise(item: DrillItem): Exercise {
  const answer = sentenceWords(item.example);
  const lower = answer.map((w) => w.toLowerCase());
  const extra = (item.blank?.wrong ?? []).filter((w) => !lower.includes(w.toLowerCase()));
  // Long sentences get one wrong partner word, short ones two, so the tile bank stays one screen tall.
  const tiles = mix([...answer, ...extra.slice(0, answer.length > 8 ? 1 : 2)], `order:${item.phrase}`);
  return { id: `order:${item.phrase}`, kind: 'order', item, answer, tiles };
}

/**
 * One practice run for 1–3 phrases (7 exercises for one phrase, 13–14 for two or three), in the
 * order the research supports: receptive before productive, whole phrase before its parts.
 * 1. meet each phrase, then straight away pick it from its Vietnamese meaning;
 * 2. tell them apart (match pairs) and hear one;
 * 3. pick the whole phrase that fits its example sentence;
 * 4. only then the partner word on its own (one or two phrases; three would make the run too long);
 * 5. rebuild an example sentence from tiles;
 * 6. say or write a sentence of your own with the phrase you like best.
 * `pool` (the topic bank) only supplies wrong options and extra match pairs.
 */
export function buildDrill(input: DrillItem[], pool: DrillItem[] = []): Exercise[] {
  const items = input.slice(0, MAX_DRILL_ITEMS);
  if (items.length === 0) return [];
  const run: Exercise[] = [];

  for (const item of items) {
    run.push({ id: `intro:${item.phrase}`, kind: 'intro', item });
    run.push(meaningExercise(item, items, pool));
  }

  if (items.length >= 2) run.push(matchExercise(items, pool));
  run.push(listenExercise(items[items.length - 1], items, pool));

  for (const item of items) {
    const ex = chunkExercise(item, items, pool);
    if (ex) run.push(ex);
  }

  if (items.length <= 2) {
    for (const item of items) {
      if (item.blank && usesBlank(item)) run.push({ id: `gap:${item.phrase}`, kind: 'gap', item, quiz: quizFrom({ ...item, blank: item.blank }) });
    }
  }

  for (const item of items.slice(0, 2)) run.push(orderExercise(item));

  run.push({ id: 'write', kind: 'write', items });
  return run;
}

/** C-03 "Luyện sâu": keep the exercises that were left out of C-02. */
export function buildDeepDrill(input: DrillItem[], pool: DrillItem[] = []): Exercise[] {
  return buildDrill(input, pool).filter(({ kind }) =>
    kind === 'match' || kind === 'gap' || kind === 'order' || kind === 'write',
  );
}

/**
 * C-02 "Hiểu cụm" on the chunks path (SPEAKING.md §2.7): the four receptive exercises for each
 * chosen phrase, in order: meet it, pick it from its meaning, hear it, pick it for its sentence.
 * The productive ones (match, gap, order, write) are "Luyện sâu" after the turn.
 */
export function buildUnderstand(input: DrillItem[], pool: DrillItem[] = []): Exercise[] {
  const items = input.slice(0, MAX_DRILL_ITEMS);
  const run: Exercise[] = [];
  for (const item of items) {
    run.push({ id: `intro:${item.phrase}`, kind: 'intro', item });
    run.push(meaningExercise(item, items, pool));
    run.push(listenExercise(item, items, pool));
    const chunk = chunkExercise(item, items, pool);
    if (chunk) run.push(chunk);
  }
  return run;
}

/** The gap-fill needs the quiz word to appear in the example sentence. */
function usesBlank(item: DrillItem): boolean {
  if (!item.blank) return false;
  return new RegExp(`(^|[^A-Za-z-])${escape(item.blank.word)}(?=$|[^A-Za-z-])`, 'i').test(item.example);
}

/** Same exercise with its options or tiles in a new order, so a retry tests memory, not position. */
function reshuffled(ex: Exercise): Exercise {
  const seed = `${ex.id}:again`;
  switch (ex.kind) {
    case 'meaning':
    case 'listen':
    case 'chunk': {
      const options = mix(ex.options, seed);
      return { ...ex, again: true, options, answer: options.indexOf(ex.options[ex.answer]) };
    }
    case 'gap': {
      const right = ex.quiz.options[ex.quiz.answerIndex];
      const options = mix(ex.quiz.options, seed);
      return { ...ex, again: true, quiz: { ...ex.quiz, options, answerIndex: options.indexOf(right) } };
    }
    case 'order':
      return { ...ex, again: true, tiles: mix(ex.tiles, seed) };
    default:
      return { ...ex, again: true };
  }
}

/**
 * A missed exercise comes back once, at the end of the run. Meeting, matching and writing never
 * come back: they have no single right answer to retry.
 */
export function withRetry(run: readonly Exercise[], index: number): Exercise[] {
  const ex = run[index];
  if (!ex || ex.again || ex.kind === 'intro' || ex.kind === 'match' || ex.kind === 'write') return [...run];
  if (run.some((r) => r.id === ex.id && r.again)) return [...run];
  return [...run, reshuffled(ex)];
}

/** The learner's own sentence counts when it contains one of the phrases and is a real sentence. */
export function checkOwnSentence(text: string, phrases: string[]): { used: string | null; longEnough: boolean } {
  const used = phrases.find((p) => usesPhrase(text, p)) ?? null;
  const longEnough = text.trim().split(/\s+/).filter(Boolean).length >= 4;
  return { used, longEnough };
}

/** Bank phrases as practice items (keeps the quiz data for gap-fills). */
export function toDrillItem({ phrase, meaning, example, blank }: Pick<BankPhrase, 'phrase' | 'meaning' | 'example'> & { blank?: BankPhrase['blank'] }): DrillItem {
  return blank ? { phrase, meaning, example, blank } : { phrase, meaning, example };
}

/**
 * Lesson phrases (chosen, or drawn from the learner's answer by AI or offline) as practice items.
 * A phrase that is also in the topic bank borrows the bank's gap-fill data.
 */
export function drillItems(phrases: Collocation[], bank: BankPhrase[]): DrillItem[] {
  return phrases.slice(0, MAX_DRILL_ITEMS).map((c) => {
    const known = bank.find((p) => p.phrase.toLowerCase() === c.phrase.toLowerCase());
    const item = toDrillItem({ phrase: c.phrase, meaning: c.meaning, example: c.example, blank: known?.blank });
    return c.fromYou ? { ...item, fromYou: c.fromYou } : item;
  });
}

/** Splits a sentence so the words of the phrase can be shown in bold. */
export function highlight(sentence: string, phrase: string): { text: string; strong: boolean }[] {
  const words = new Set(phraseCore(phrase).flatMap((part) => part.split(/\s+/)));
  const stem = (w: string) => w.toLowerCase().replace(/[^a-z'-]/g, '');
  const matches = (w: string) => [...words].some((p) => stem(w) === p || (p.length >= 3 && stem(w).startsWith(p)));
  const out: { text: string; strong: boolean }[] = [];
  for (const token of sentence.split(/(\s+)/)) {
    const strong = token.trim() !== '' && matches(token);
    const last = out[out.length - 1];
    if (last && (last.strong === strong || token.trim() === '')) last.text += token;
    else out.push({ text: token, strong });
  }
  return out;
}

// ---- Combining two collocations into one longer sentence ----

/** Linking words offered for the combine step, growing with the learner's level (SPEC 1b). */
export const CONNECTOR_CHOICES: Record<Level, string[]> = {
  l4: ['and', 'but', 'because', 'so'],
  l5: ['and', 'because', 'although', 'while'],
  l6: ['because', 'while', 'whereas', 'as a result'],
  l7: ['whereas', 'even though', 'as a result', 'having said that'],
};

// ---- Nhớ nhanh (C-02): the phrase with one word missing, three whole-word options ----

/** One C-02 "Nhớ nhanh" card: the phrase with one word missing, and 3 whole-word options. */
export type RecallCard = {
  phrase: string;
  meaning: string;
  example: string;
  /** The phrase with the missing word replaced by "___", e.g. "make my parents ___". */
  prompt: string;
  /** The missing word, as written in the phrase. */
  answer: string;
  /** The answer plus up to 2 wrong words (each the missing word of another phrase), shuffled. */
  options: string[];
};

const RECALL_SKIP = new Set([
  'a', 'an', 'the', 'my', 'your', 'his', 'her', 'their', 'our', 'of', 'for', 'to', 'in', 'on', 'at', 'with',
  'something', 'someone', 'sb', 'sth',
]);

const wordPattern = (word: string) => new RegExp(`(^|[^A-Za-z-])(${escape(word)})(?=$|[^A-Za-z-])`, 'i');

/** The word to hide in a phrase: the gap-fill word when it sits in the phrase, else its last content word. */
export function recallWord(item: Pick<DrillItem, 'phrase' | 'blank'>): string {
  const blank = item.blank?.word;
  if (blank) {
    const hit = wordPattern(blank).exec(item.phrase);
    if (hit) return hit[2];
  }
  const words = item.phrase.split(/\s+/).filter(Boolean);
  const content = words.filter((w) => !RECALL_SKIP.has(w.toLowerCase()));
  return content.at(-1) ?? words.at(-1) ?? item.phrase;
}

/** One card per chosen phrase, in order. Wrong options are the missing words of other phrases, never altered. */
export function quickRecall(chosen: DrillItem[], bank: DrillItem[], seed: string): RecallCard[] {
  return chosen.map((item) => {
    const answer = recallWord(item);
    const wrong: string[] = [];
    const seen = new Set([answer.toLowerCase()]);
    for (const other of [...chosen, ...bank]) {
      if (wrong.length >= 2) break;
      if (other.phrase === item.phrase) continue;
      const w = recallWord(other);
      if (seen.has(w.toLowerCase())) continue;
      seen.add(w.toLowerCase());
      wrong.push(w);
    }
    const prompt = item.phrase.replace(wordPattern(answer), (_m, lead: string) => `${lead}___`);
    return {
      phrase: item.phrase,
      meaning: item.meaning,
      example: item.example,
      prompt,
      answer,
      options: shuffle([answer, ...wrong], `${seed}:recall:${item.phrase}`),
    };
  });
}
