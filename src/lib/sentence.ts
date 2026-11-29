/**
 * From phrase to spoken sentence (pure: no React Native). SPEAKING.md §2.7, screens C-04, C-05, R-03.
 * Which patterns fit a phrase, checking a sentence the learner built, how two ideas connect,
 * the support level while speaking, a phrase's level and the phrases a learner has learned.
 */
import { PATTERN_BY_ID, PATTERNS } from '../data/patterns.ts';
import { sentenceWords, shuffle } from './drill.ts';
import { joinSentences, phraseSpan, usesPhrase } from './offline.ts';
import type { BankPhrase, BuiltSentence, JoinedSentence, Pattern, PhraseRole, PhraseUse } from './types.ts';

type PhraseLike = Pick<BankPhrase, 'phrase' | 'kind' | 'ing'>;

/** A pattern fits a phrase when one of its slots takes the phrase as it is (or, for verbs, its -ing form). */
export function fits(pattern: Pattern, phrase: PhraseLike): boolean {
  return pattern.accepts.some(
    (slot) => slot === 'clause' || slot === phrase.kind || (slot === 'ing' && phrase.kind === 'verb' && Boolean(phrase.ing)),
  );
}

export function patternsFor(phrase: PhraseLike, all: readonly Pattern[] = PATTERNS): Pattern[] {
  return all.filter((p) => fits(p, phrase));
}

/** The form of the phrase to put in a pattern's blank: the -ing form where only V-ing fits a verb phrase. */
export function formFor(pattern: Pattern, phrase: PhraseLike): string {
  const direct = pattern.accepts.includes('clause') || pattern.accepts.includes(phrase.kind);
  return !direct && phrase.kind === 'verb' && phrase.ing ? phrase.ing : phrase.phrase;
}

export type BuiltCheck = { ok: boolean; missing: ('phrase' | 'pattern')[] };

/**
 * The basic check without AI (C-04): the phrase is there (as the learner may say it: "the" for "a",
 * "doing" for "do") and so is every fixed part of the pattern. Grammar is not checked.
 */
export function checkBuilt(sentence: string, pattern: Pattern, phrase: Pick<BankPhrase, 'phrase'>): BuiltCheck {
  const missing: BuiltCheck['missing'] = [];
  if (!usesPhrase(sentence, phrase.phrase)) missing.push('phrase');
  if (!pattern.fixed.every((part) => usesPhrase(sentence, part))) missing.push('pattern');
  return { ok: missing.length === 0, missing };
}

export type Relation = 'cause' | 'contrast' | 'add';

export const RELATION_LABEL: Record<Relation, string> = {
  cause: 'Vì… nên',
  contrast: 'Trái ngược',
  add: 'Thêm ý',
};

/** Two ideas' roles decide how they connect, so any pair of chosen phrases can be joined. */
export function relationOf(a: PhraseRole, b: PhraseRole): Relation {
  const pair = new Set([a, b]);
  if (pair.has('plus') && pair.has('minus')) return 'contrast';
  if (pair.has('cause') && pair.has('effect')) return 'cause';
  return 'add';
}

export type Connector = {
  word: string;
  /** Shown next to the choice, e.g. "Although + ý 1, ý 2." */
  formula: string;
  /** Cause pairs come as (cause, effect); "because" puts the effect first. */
  effectFirst?: boolean;
};

export const CONNECTORS: Record<Relation, Connector[]> = {
  contrast: [
    { word: 'although', formula: 'Although + ý 1, ý 2.' },
    { word: 'while', formula: 'While + ý 1, ý 2.' },
    { word: 'however', formula: 'Ý 1. However, ý 2.' },
  ],
  cause: [
    { word: 'so', formula: 'Nguyên nhân, so + kết quả.' },
    { word: 'because', formula: 'Kết quả + because + nguyên nhân.', effectFirst: true },
    { word: 'as a result', formula: 'Nguyên nhân. As a result, kết quả.' },
  ],
  add: [
    { word: 'and', formula: 'Ý 1, and ý 2.' },
    { word: 'also', formula: 'Ý 1. Also, ý 2.' },
  ],
};

const LEADING = new Set(['although', 'while', 'even though']);

const stripEnd = (s: string) => s.trim().replace(/[.!?]+$/, '');
/** "I" and acronyms keep their capital inside a sentence. */
function lowerFirst(sentence: string): string {
  const first = sentence.split(/\s+/)[0] ?? '';
  if (/^I($|')/.test(first) || /[A-Z].*[A-Z]/.test(first)) return sentence;
  return sentence.charAt(0).toLowerCase() + sentence.slice(1);
}
/** Opinion openers that read oddly after "Although" / "While": "Although I think big cities…". */
const OPINION_OPENER = /^(?:I think(?: that)?|I find that|I believe(?: that)?)\s+/i;
const withStop = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/**
 * Joins two ideas with a linking word, in the order given (C-05 without AI):
 * "Although a, b." / "While a, b." / "a. However, b." / "a, so b." / "a. Also, b."
 */
export function joinWith(a: string, b: string, word: string): string {
  const c = word.trim().toLowerCase();
  if (LEADING.has(c)) {
    const clause = stripEnd(a).replace(OPINION_OPENER, '');
    return `${c.charAt(0).toUpperCase()}${c.slice(1)} ${lowerFirst(clause)}, ${lowerFirst(withStop(b))}`;
  }
  if (c === 'also') return `${stripEnd(a)}. Also, ${lowerFirst(withStop(b))}`;
  return joinSentences(a, withStop(b), c);
}

/** Joins with a connector, putting the effect first where the connector needs it. `a`, `b` come from `pickPair`. */
export function joinConnector(a: string, b: string, connector: Connector): string {
  return connector.effectFirst ? joinWith(b, a, connector.word) : joinWith(a, b, connector.word);
}

export type PairItem = { phrase: string; role: PhraseRole };

/**
 * The two ideas C-05 connects, in reading order: a contrast (plus, then minus) first, else a cause
 * (cause, then effect), else the first two. Null with fewer than two phrases (C-05 is skipped).
 */
export function pickPair(items: readonly PairItem[]): { first: PairItem; second: PairItem; relation: Relation } | null {
  if (items.length < 2) return null;
  const find = (role: PhraseRole) => items.find((i) => i.role === role);
  const plus = find('plus');
  const minus = find('minus');
  if (plus && minus) return { first: plus, second: minus, relation: 'contrast' };
  const cause = find('cause');
  const effect = find('effect');
  if (cause && effect) return { first: cause, second: effect, relation: 'cause' };
  return { first: items[0], second: items[1], relation: relationOf(items[0].role, items[1].role) };
}

export type ConnectPair = {
  first: { phrase: string; sentence: string };
  second: { phrase: string; sentence: string };
  relation: Relation;
};

/**
 * What C-05 connects: the pair `pickPair` chooses among the chosen phrases that have content, each as
 * the sentence the learner built or, if not built, the phrase's hint. Null with fewer than two phrases.
 */
export function connectPair(
  chosen: readonly string[],
  uses: Readonly<Record<string, PhraseUse>>,
  built: Readonly<Record<string, BuiltSentence>>,
): ConnectPair | null {
  const pair = pickPair(chosen.filter((p) => uses[p]).map((phrase) => ({ phrase, role: uses[phrase].role })));
  if (!pair) return null;
  const side = (phrase: string) => ({ phrase, sentence: fullSentenceFor(phrase, uses, built) });
  return { first: side(pair.first.phrase), second: side(pair.second.phrase), relation: pair.relation };
}

export type SupportLevel = 'full' | 'keywords' | 'free';

export const SUPPORT_LABEL: Record<SupportLevel, string> = {
  full: 'Nhìn cả câu',
  keywords: 'Chỉ từ khoá',
  free: 'Tự nói',
};

/** R-03 default: "Chỉ từ khoá", so the learner speaks rather than reads; "Tự nói" once every phrase is at level 3+. */
export function supportDefault(levels: readonly number[]): SupportLevel {
  return levels.length > 0 && levels.every((l) => l >= 3) ? 'free' : 'keywords';
}

/**
 * One line per built sentence for "Chỉ từ khoá": the phrase and the head of its pattern, or the
 * linking word for the phrase that opens the joined sentence.
 */
export function supportKeywords(
  built: readonly { phrase: string; patternId: string }[],
  joined?: { first: string; connector: string },
): string[] {
  return built.map(({ phrase, patternId }) => {
    const cue = joined?.first === phrase ? joined.connector : (PATTERN_BY_ID[patternId]?.cue ?? '');
    return cue ? `${phrase} · ${cue}` : phrase;
  });
}

export function fullSentenceFor(phrase: string, uses: Record<string, PhraseUse>, built: Record<string, BuiltSentence>) {
  return built[phrase]?.sentence ?? uses[phrase]?.hint ?? '';
}

type SupportLine = { text: string; phrases: string[] };

export function supportLines({ level, chosen, uses, built, joined }: {
  level: SupportLevel;
  chosen: string[];
  uses: Record<string, PhraseUse>;
  built: Record<string, BuiltSentence>;
  joined?: JoinedSentence | null;
}): SupportLine[] {
  if (level === 'free') return [];
  if (level === 'keywords') {
    const items = chosen.filter(phrase => uses[phrase]).map(phrase => ({
      phrase,
      patternId: PATTERN_BY_ID[built[phrase]?.patternId] ? built[phrase].patternId : uses[phrase].patterns[0],
    }));
    const texts = supportKeywords(items, joined ? { first: joined.phrases[0], connector: joined.connector } : undefined);
    return texts.map((text, index) => ({ text, phrases: [items[index].phrase] }));
  }
  const pair = joined?.phrases.every(phrase => chosen.includes(phrase)) ? joined : null;
  const lines: SupportLine[] = pair ? [{ text: pair.sentence, phrases: pair.phrases }] : [];
  for (const phrase of chosen) {
    if (pair?.phrases.includes(phrase)) continue;
    const text = fullSentenceFor(phrase, uses, built);
    if (text) lines.push({ text, phrases: [phrase] });
  }
  return lines;
}

export const lineSaid = (line: SupportLine, transcript: string) => line.phrases.every(phrase => usesPhrase(transcript, phrase));

export const MAX_PHRASE_LEVEL = 5;

/** A phrase goes up one level when the learner built a sentence with it and said it in the turn; it never goes down. */
export function nextPhraseLevel(level: number, turn: { built: boolean; said: boolean }): number {
  return turn.built && turn.said ? Math.min(MAX_PHRASE_LEVEL, level + 1) : level;
}

/** C-04 skips a phrase the learner already uses without support. */
export const skipsBuild = (level: number) => level >= 4;

/** Phrases become "learned" only when the turn reached the result screen; no duplicates. */
export function addLearned(learned: readonly string[], turn: { reachedResult: boolean; built: readonly string[] }): string[] {
  if (!turn.reachedResult) return [...learned];
  return [...new Set([...learned, ...turn.built])];
}

/**
 * What C-01 lists for a question: only phrases with content for it, not yet learned first
 * (the question's focus phrases first among them), learned ones after with their tick.
 */
export function phraseListFor(
  unitPhrases: readonly string[],
  uses: Readonly<Record<string, PhraseUse>>,
  focus: readonly string[],
  learned: readonly string[],
): { phrase: string; learned: boolean }[] {
  const done = new Set(learned);
  const listed = unitPhrases.filter((p) => uses[p]);
  const rank = (p: string) => (focus.includes(p) ? focus.indexOf(p) : focus.length + listed.indexOf(p));
  const byRank = (a: string, b: string) => rank(a) - rank(b);
  const fresh = listed.filter((p) => !done.has(p)).sort(byRank);
  const old = listed.filter((p) => done.has(p)).sort(byRank);
  return [...fresh.map((phrase) => ({ phrase, learned: false })), ...old.map((phrase) => ({ phrase, learned: true }))];
}

/** "3/8 cụm" for a topic. */
export function topicProgress(unitPhrases: readonly string[], learned: readonly string[]): { done: number; total: number } {
  const done = new Set(learned);
  return { done: unitPhrases.filter((p) => done.has(p)).length, total: unitPhrases.length };
}

export type ChunksTurn = { chosen: readonly string[]; built: Readonly<Record<string, BuiltSentence>> };

export function chunksSummary({
  chosen, transcript, built, joined, support, unitPhrases, learned,
}: ChunksTurn & {
  transcript: string;
  joined?: JoinedSentence | null;
  support?: SupportLevel;
  unitPhrases: readonly string[];
  learned: readonly string[];
}) {
  const learnedNow = chosen.filter((phrase) => built[phrase]);
  const used = chosen.filter((phrase) => usesPhrase(transcript, phrase));
  const patterns = learnedNow.map((phrase) => PATTERN_BY_ID[built[phrase].patternId]?.formula).filter(Boolean);
  return {
    used,
    missing: chosen.filter((phrase) => !used.includes(phrase)),
    total: chosen.length,
    patterns: [...new Set(patterns)],
    connector: joined?.sentence.trim() && joined.phrases.every((phrase) => chosen.includes(phrase)) ? joined.connector : null,
    supportLabel: support ? SUPPORT_LABEL[support] : null,
    learnedNow,
    topic: topicProgress(unitPhrases, [...learned, ...learnedNow]),
  };
}

export type ChunksSummary = ReturnType<typeof chunksSummary>;
export type ChunksStep =
  | { kind: 'drill'; text: string; phrase: string }
  | { kind: 'support'; text: string; level: SupportLevel }
  | { kind: 'more'; text: string };

export const lowerSupport = (level: SupportLevel): SupportLevel => level === 'full' ? 'keywords' : 'free';

export function nextChunksStep(
  summary: ChunksSummary, support: SupportLevel | undefined, unitPhrases: readonly string[], learned: readonly string[],
): ChunksStep | null {
  const phrase = summary.missing[0];
  if (phrase) return { kind: 'drill', phrase, text: `Luyện sâu: ${phrase}` };
  if (support && support !== 'free') {
    const level = lowerSupport(support);
    return { kind: 'support', level, text: `Lần sau thử mức ${SUPPORT_LABEL[level]}` };
  }
  const { done, total } = topicProgress(unitPhrases, [...learned, ...summary.learnedNow]);
  return done < total ? { kind: 'more', text: `Học cụm khác · còn ${total - done} cụm` } : null;
}

/** The phrases that go through C-04, in the order chosen: those with content for the question, not yet at level 4+. */
export function buildQueue(
  chosen: readonly string[],
  uses: Readonly<Record<string, PhraseUse>>,
  levels: Readonly<Record<string, number>> = {},
): string[] {
  return chosen.filter((p) => uses[p] && !skipsBuild(levels[p] ?? 1));
}

/** At levels 1–2 a sentence is built from tiles, from level 3 it is typed (C-04). */
export const buildsWithTiles = (level: number) => level <= 2;

export type Tiles = { answer: string[]; tiles: string[] };

/**
 * Word tiles for building `sentence` at C-04: the phrase stays ONE tile (never cut), the other words
 * one tile each, final full stop dropped; `extra` (another whole phrase, never a misspelt one) joins
 * as a loose tile. Same seed, same order.
 */
export function buildTiles(sentence: string, phrase: string, extra: string | null, seed: string): Tiles {
  const span = phraseSpan(sentence, phrase);
  const answer = span
    ? [
        ...sentenceWords(sentence.slice(0, span.start)),
        sentence.slice(span.start, span.end),
        ...sentenceWords(sentence.slice(span.end)),
      ]
    : sentenceWords(sentence);
  const tiles = shuffle(extra && !answer.includes(extra) ? [...answer, extra] : answer, seed);
  return { answer, tiles };
}

/** A tile sentence back to text, with its full stop. */
export const tilesSentence = (placed: readonly string[]) => (placed.length > 0 ? `${placed.join(' ')}.` : '');

/** What C-04 says when a sentence is not there yet: the missing part, never "wrong". */
export function builtTip(check: BuiltCheck, pattern: Pattern, phrase: string): string {
  if (check.missing.includes('phrase') && check.missing.includes('pattern')) return `Câu cần cụm “${phrase}” và khung “${pattern.formula}”.`;
  if (check.missing.includes('phrase')) return `Khung đúng rồi. Thêm cụm “${phrase}” vào câu nhé.`;
  return `Có cụm rồi. Khung cần “${pattern.fixed.join(' … ')}” trong câu.`;
}
