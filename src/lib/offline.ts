// Lesson feedback without AI: picks bank phrases from what the learner actually wrote and
// offers model answers to compare with. Pure functions with type-only imports, so Node can test them.

import type {
  AnswerFeedback,
  BankPhrase,
  Collocation,
  Correction,
  Lesson,
  Quiz,
  RecallFeedback,
  TurnRequest,
} from './types';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Lower-cases and straightens quotes. Keeps length, so indexes still point into the original text. */
function normalise(text: string): string {
  return text.toLowerCase().replace(/[’‘]/g, "'");
}

/** Finds `term` as a whole word or phrase; returns the learner's own spelling of it, or null. */
function findTerm(text: string, term: string): string | null {
  const re = new RegExp(`(^|[^a-z0-9'-])(${escape(term)})(?=$|[^a-z0-9'-])`);
  const m = re.exec(normalise(text));
  if (!m) return null;
  const start = m.index + m[1].length;
  return text.slice(start, start + m[2].length);
}

/**
 * The parts of a phrase a learner must say for it to count as "used", in order.
 * "put something into practice" → ["put", "into practice"]; "be glued to one's phone" → ["glued to", "phone"].
 */
export function phraseCore(phrase: string): string[] {
  return normalise(phrase)
    .replace(/^(a|an|the|be|have) /, '')
    .split(/\b(?:something|someone|one's|my)\b/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const FIXED_WORDS = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'by', 'for', 'from', 'with', 'into', 'and', 'or']);

/** Past forms of common collocation verbs that the regular rules below cannot build. */
const IRREGULAR: Record<string, string[]> = {
  make: ['made'],
  take: ['took', 'taken'],
  get: ['got', 'gotten'],
  give: ['gave', 'given'],
  go: ['went', 'gone'],
  do: ['did', 'done', 'does'],
  have: ['has', 'had'],
  keep: ['kept'],
  catch: ['caught'],
  feel: ['felt'],
  spend: ['spent'],
  buy: ['bought'],
  pay: ['paid'],
  lose: ['lost'],
  meet: ['met'],
  break: ['broke', 'broken'],
  find: ['found'],
  come: ['came'],
  run: ['ran'],
  tell: ['told'],
  say: ['said'],
  hold: ['held'],
  grow: ['grew', 'grown'],
};

/**
 * A word of a phrase as the learner may say it: "learn" also matches "learns", "learned",
 * "learning"; "make" matches "making" and "made"; "get" matches "getting" and "got".
 */
function wordPattern(word: string): string {
  if (!/^[a-z]{2,}$/.test(word) || FIXED_WORDS.has(word)) return escape(word);
  const extra = IRREGULAR[word] ?? [];
  let regular: string;
  if (word.endsWith('e') && word.length > 2) {
    regular = `${word.slice(0, -1)}(?:e|es|ed|ing)`; // make → making
  } else if (/[^aeiou]y$/.test(word)) {
    regular = `${word.slice(0, -1)}(?:y|ies|ied|ying)`; // study → studies
  } else if (/(?:^|[^aeiou])[aeiou][bdgmnprt]$/.test(word)) {
    const last = word.slice(-1);
    regular = `${word}(?:s|ed|ing|${last}ed|${last}ing)?`; // get → getting, stop → stopped
  } else {
    regular = `${word}(?:s|es|ed|d|ing)?`;
  }
  return extra.length > 0 ? `(?:${regular}|${extra.join('|')})` : regular;
}

/** Words that phraseCore drops from the start of a phrase, with the forms a learner may say instead. */
const LEADING_FORMS: Record<string, string[]> = {
  // "the fast pace of life" is how learners (and example sentences) often say "a fast pace of life".
  a: ['a', 'an', 'the'],
  an: ['a', 'an', 'the'],
  the: ['the'],
  be: ['be', 'am', 'is', 'are', 'was', 'were', 'been', 'being'],
  have: ['have', 'has', 'had', 'having'],
};

/**
 * Where the phrase sits in the text, from its first to its last fixed part, or null.
 * Each fixed part must appear in order; inside a part, up to two small words may slip in
 * ("learn from their mistakes", "a really solid foundation").
 */
export function phraseSpan(text: string, phrase: string): { start: number; end: number } | null {
  const lower = normalise(text);
  let from = 0;
  let start = -1;
  for (const part of phraseCore(phrase)) {
    const body = part.split(/\s+/).map(wordPattern).join("(?:\\s+[a-z']+){0,2}?\\s+");
    const re = new RegExp(`(^|[^a-z0-9'-])${body}(?=$|[^a-z0-9'-])`, 'g');
    re.lastIndex = from;
    const m = re.exec(lower);
    if (!m) return null;
    if (start < 0) start = m.index + m[1].length;
    from = m.index + m[0].length;
  }
  // Take back a leading "a" / "is" / "has" that phraseCore left out, so the span covers the whole phrase.
  const lead = LEADING_FORMS[normalise(phrase).split(' ')[0]];
  const before = /([a-z']+)\s+$/.exec(lower.slice(0, start));
  if (lead && before && lead.includes(before[1])) start = before.index;
  return { start, end: from };
}

export function usesPhrase(text: string, phrase: string): boolean {
  return phraseSpan(text, phrase) !== null;
}

/**
 * Splits `text` into plain and highlighted pieces: each phrase found in the text (as the learner may
 * say it: "doing well at school" for "do well at school") becomes a piece with `phrase` set.
 * The pieces joined give back `text`. Overlapping matches keep the earlier one.
 */
export function highlightSegments(text: string, phrases: string[]): { text: string; phrase?: string }[] {
  const spans = phrases
    .map((phrase) => ({ phrase, span: phraseSpan(text, phrase) }))
    .flatMap((m) => (m.span ? [{ phrase: m.phrase, ...m.span }] : []))
    .sort((a, b) => a.start - b.start);
  const out: { text: string; phrase?: string }[] = [];
  let at = 0;
  for (const s of spans) {
    if (s.start < at) continue;
    if (s.start > at) out.push({ text: text.slice(at, s.start) });
    out.push({ text: text.slice(s.start, s.end), phrase: s.phrase });
    at = s.end;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

type Match = { item: BankPhrase; fromYou?: string };

/**
 * Picks up to `max` phrases for this answer:
 * 1. phrases for ideas the learner expressed in their own words (focus phrases of the lesson first),
 * 2. then, only if needed, focus phrases as extra suggestions.
 * Phrases the learner already used correctly are skipped: there is nothing to upgrade.
 */
export function matchPhrases(
  answer: string,
  bank: BankPhrase[],
  focus: string[] = [],
  max = 2,
  /** Phrases already being practised (chosen by the learner): never offered again. */
  exclude: string[] = [],
): Match[] {
  const rank = (p: BankPhrase) => (focus.includes(p.phrase) ? 0 : 1);
  const candidates = bank
    .filter((p) => !exclude.includes(p.phrase) && !usesPhrase(answer, p.phrase))
    .sort((a, b) => rank(a) - rank(b));

  const matched: Match[] = [];
  const seenWords = new Set<string>();
  for (const item of candidates) {
    for (const trigger of item.triggers) {
      const found = findTerm(answer, trigger);
      // One learner word should not be "upgraded" twice.
      if (found && !seenWords.has(found.toLowerCase())) {
        matched.push({ item, fromYou: found });
        seenWords.add(found.toLowerCase());
        break;
      }
    }
    if (matched.length === max) return matched;
  }

  // Learners who chose phrases already have their list; extra suggestions would only add load.
  if (exclude.length > 0) return matched;
  for (const item of candidates) {
    if (matched.length === max) break;
    if (focus.includes(item.phrase) && !matched.some((m) => m.item === item)) matched.push({ item });
  }
  return matched;
}

export function quizFrom(item: Pick<BankPhrase, 'phrase' | 'example' | 'blank'>): Quiz {
  const { word, wrong, explain } = item.blank;
  const re = new RegExp(`(^|[^A-Za-z-])${escape(word)}(?=$|[^A-Za-z-])`, 'i');
  const sentence = item.example.replace(re, (_m, before: string) => `${before}____`);
  // Deterministic but varied position of the right answer (a small hash of the phrase).
  const shift = [...item.phrase].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7) % 3;
  const base = [word, ...wrong];
  const options = base.map((_, i) => base[(i + shift) % 3]);
  return { sentence, options, answerIndex: options.indexOf(word), explain };
}

function toCollocation({ item, fromYou }: Match): Collocation {
  const { phrase, meaning, example, variations } = item;
  return fromYou ? { phrase, meaning, example, variations, fromYou } : { phrase, meaning, example, variations };
}

const sentences = (text: string) => text.split(/[.!?]+/).filter((s) => s.trim().split(/\s+/).length >= 2).length;
const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Model answers by band: `simple` is about 5.5, `strong` about 7.0. */
function samples(lesson: Lesson, nextBand: number, targetBand: number): Pick<Correction, 'natural' | 'nextStep' | 'target'> {
  const { simple, strong } = lesson.sample;
  return {
    natural: simple,
    nextStep: nextBand >= 6.5 ? strong : simple,
    target: targetBand >= 6 ? strong : simple,
  };
}

function answerPraise(answer: string, first: Match | undefined, chosen: string[]): string {
  if (chosen.length > 0) {
    const used = chosen.filter((p) => usesPhrase(answer, p));
    const opening =
      used.length > 0
        ? `Bạn đã tự đưa được “${used[0]}” vào ý của mình${used.length > 1 ? `, cùng ${used.length - 1} cụm nữa` : ''}.`
        : 'Bạn đã tự trả lời bằng ý của mình. Cụm đã chọn chưa xuất hiện, không sao: thử lại ở bước nói lại nhé.';
    return opening;
  }
  const count = sentences(answer);
  const opening = first?.fromYou
    ? `Bạn đã tự nêu được ý về “${first.fromYou}”. Phần cụm từ tiếp theo giúp bạn nói ý đó tự nhiên hơn.`
    : `Bạn đã tự trả lời được ${count > 1 ? `${count} câu` : 'rồi'}, đó là bước quan trọng nhất.`;
  return wordCount(answer) < 12 ? `${opening} Lần nói lại, thử thêm một lý do hoặc ví dụ nhé.` : opening;
}

export function offlineTurn(req: TurnRequest, lesson: Lesson, bank: BankPhrase[]): AnswerFeedback | Correction | RecallFeedback {
  switch (req.kind) {
    case 'answer': {
      const chosen = req.chosenPhrases ?? [];
      const matches = matchPhrases(req.answer, bank, lesson.focus, 2, chosen);
      const quizItem =
        matches[0]?.item ?? bank.find((p) => p.phrase === (chosen[0] ?? lesson.focus[0])) ?? bank[0];
      const { combined: _combined, ...builder } = lesson.builder;
      return {
        source: 'sample',
        praise: answerPraise(req.answer, matches[0], chosen),
        ...samples(lesson, req.nextBand, req.targetBand),
        fixes: [],
        collocations: matches.map(toCollocation),
        quiz: quizFrom(quizItem),
        builder,
      };
    }
    case 'combine': {
      const usedConnector = findTerm(req.attempt, req.connector) !== null;
      const { a, b, connector, combined } = lesson.builder;
      // The lesson's own model when the learner combines its sentences; otherwise a joined model.
      const model = req.a === a && req.b === b && req.connector === connector ? combined : joinSentences(req.a, req.b, req.connector);
      return {
        source: 'sample',
        praise: usedConnector
          ? `Bạn đã dùng “${req.connector}” để nối hai ý. So với câu mẫu bên dưới xem vị trí dấu phẩy và chủ ngữ nhé.`
          : `Bạn đã thử nối hai ý. Lần sau thử dùng đúng từ “${req.connector}” xem sao nhé.`,
        natural: model,
        nextStep: model,
        target: model,
        fixes: [],
      };
    }
    case 'recall': {
      const usedPhrases = req.phrases.filter((p) => usesPhrase(req.attempt, p));
      return {
        source: 'sample',
        praise:
          usedPhrases.length > 0
            ? `Bạn đã tự dùng lại được “${usedPhrases[0]}” mà không cần nhìn bài.`
            : 'Bạn đã tự nói lại được cả câu trả lời mà không nhìn bài. Lần sau thử chèn một cụm vừa học nhé.',
        ...samples(lesson, req.nextBand, req.targetBand),
        fixes: [],
        usedPhrases,
      };
    }
  }
}

// ---- Joining two sentences with a linking word (model answer for the combine step) ----

const TIGHT = new Set(['because', 'although', 'even though', 'when', 'if', 'since']);
const NEW_SENTENCE = new Set(['as a result', 'having said that', 'however', 'on the other hand']);

/** "I" and acronyms keep their capital when a sentence moves to second place. */
function lowerFirst(sentence: string): string {
  const first = sentence.split(/\s+/)[0] ?? '';
  if (/^I($|')/.test(first) || /[A-Z].*[A-Z]/.test(first)) return sentence;
  return sentence.charAt(0).toLowerCase() + sentence.slice(1);
}

/** Where the linking word goes, in plain Vietnamese, for the combine step's hint. */
export function connectorHint(connector: string): string {
  const c = connector.trim().toLowerCase();
  if (NEW_SENTENCE.has(c)) return `Câu 1. ${c.charAt(0).toUpperCase()}${c.slice(1)}, câu 2.`;
  if (TIGHT.has(c)) return `Mệnh đề 1 + ${c} + mệnh đề 2 (không cần dấu phẩy).`;
  return `Mệnh đề 1, ${c} + mệnh đề 2.`;
}

/**
 * A model answer for joining two sentences with a linking word, used when no AI is connected:
 * "a, and b." / "a because b." / "a. As a result, b."
 */
export function joinSentences(a: string, b: string, connector: string): string {
  const first = a.trim().replace(/[.!?]+$/, '');
  const second = b.trim();
  const c = connector.trim().toLowerCase();
  if (NEW_SENTENCE.has(c)) return `${first}. ${c.charAt(0).toUpperCase()}${c.slice(1)}, ${lowerFirst(second)}`;
  return `${first}${TIGHT.has(c) ? ' ' : ', '}${c} ${lowerFirst(second)}`;
}
