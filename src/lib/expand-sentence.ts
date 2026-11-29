import type { BuiltSentence, Collocation, PhraseRole, Turn } from './types.ts';

export type ExpansionDraft = {
  base: string;
  reason: string | null;
  text: string;
};

const withoutStop = (text: string) => text.trim().replace(/[.!?]+$/, '');
const oneLine = (text: string) => text.replace(/\s+/g, ' ');
const comparable = (text: string) => oneLine(withoutStop(text)).replace(/[’‘]/g, "'").toLowerCase();
const wordCount = (text: string) => text.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi)?.length ?? 0;
const hasClause = (text: string) => wordCount(text) >= 2;
const reasonPrefix = (base: string) => `${withoutStop(base)} because `;
const althoughPrefix = /^although(?=\s|,|$)\s*/i;
const cleanOpposition = (text: string) => text.trim().replace(/[,.!?]+$/, '').trimEnd();

export function reasonAfterAlthough(reason: string): string {
  return /^I\b/.test(reason) ? reason : reason.charAt(0).toLowerCase() + reason.slice(1);
}

const REASON_FRAMES = {
  plus: ['… because it gives me more ___.', '… because I can ___.'],
  minus: ['… because it makes me feel ___.', '… because I don’t have enough ___.'],
  neutral: ['… because there are ___.', '… because most people ___.'],
} as const;
const CONTRAST_FRAMES = ['Although some people think ___, …', 'Although it can be ___, …'] as const;

/** Old turns predate the saved snapshot. Use a current C-04 sentence for a phrase from their notebook. */
export function expansionFor(
  turn: Pick<Turn, 'mode' | 'builtPhrases'> | null,
  picked: readonly string[],
  built: Readonly<Record<string, BuiltSentence>>,
  saved: readonly Pick<Collocation, 'phrase' | 'picked'>[],
): { phrase: string; base: string } | null {
  if (turn?.mode !== 'chunks') return null;
  const legacy = saved.filter((item) => item.picked).map((item) => item.phrase);
  const candidates = turn.builtPhrases ?? (picked.length ? picked.filter((phrase) => legacy.includes(phrase)) : legacy)
    .flatMap((phrase) => built[phrase] ? [{ phrase, built: built[phrase] }] : []);
  const item = candidates.find((item) => item.built.sentence.trim());
  return item ? { phrase: item.phrase, base: item.built.sentence.trim() } : null;
}

export function startExpansion(base: string): ExpansionDraft {
  return { base, reason: null, text: reasonPrefix(base) };
}

export function writeExpansion(draft: ExpansionDraft, text: string): ExpansionDraft {
  return { ...draft, text };
}

/** Older contrast inputs contained the whole sentence, including the supplied reason. */
export function restoreExpansion(draft: ExpansionDraft): ExpansionDraft {
  if (!draft.reason || !althoughPrefix.test(draft.text.trimStart())) return draft;
  const text = draft.text.trimStart().replace(althoughPrefix, '');
  const reason = comparable(draft.reason);
  const separator = [...text.matchAll(/,\s*/g)].find((match) =>
    comparable(text.slice(match.index + match[0].length)) === reason,
  );
  return writeExpansion(draft, cleanOpposition(text.slice(0, separator?.index ?? text.length)));
}

/** The starter text itself (even if edited for punctuation or case) is not an attempt. */
export function hasExpansionAttempt(draft: ExpansionDraft): boolean {
  if (draft.reason) return hasClause(cleanOpposition(draft.text));
  const text = comparable(draft.text);
  const starter = comparable(reasonPrefix(draft.base));
  if (text === starter || text === comparable(draft.base)) return false;
  return hasClause(text.startsWith(`${starter} `) ? text.slice(starter.length) : text);
}

export function expansionHint(draft: ExpansionDraft, role?: PhraseRole): readonly [string, string] | null {
  if (!hasExpansionAttempt(draft)) return null;
  if (draft.reason) return CONTRAST_FRAMES;
  return REASON_FRAMES[role === 'plus' || role === 'minus' ? role : 'neutral'];
}

/** Check the frame and that the learner added a clause. Full grammar is outside the offline check. */
export function advanceExpansion(draft: ExpansionDraft): ExpansionDraft | null {
  if (draft.reason) return null;
  const prefix = `${comparable(reasonPrefix(draft.base))} `;
  const text = comparable(draft.text);
  if (!text.startsWith(prefix) || !hasClause(text.slice(prefix.length))) return null;
  const clause = oneLine(withoutStop(draft.text)).slice(prefix.length);
  return { ...draft, reason: `${reasonPrefix(draft.base)}${clause}.`, text: '' };
}

export function completedExpansion(draft: ExpansionDraft): { base: string; reason: string; contrast: string } | null {
  const clause = cleanOpposition(draft.text);
  if (!draft.reason || !hasClause(clause) || althoughPrefix.test(clause)) return null;
  return { base: draft.base, reason: draft.reason, contrast: `Although ${clause}, ${reasonAfterAlthough(draft.reason)}` };
}

export function expansionResult(draft: ExpansionDraft) {
  const completed = completedExpansion(draft);
  if (!completed) return null;
  const tail = reasonAfterAlthough(completed.reason);
  const baseLength = oneLine(withoutStop(completed.base)).length;
  const sentence = oneLine(tail);
  return {
    opposition: completed.contrast.slice(0, -tail.length),
    base: sentence.slice(0, baseLength),
    reason: sentence.slice(baseLength),
    fromWords: wordCount(completed.base),
    toWords: wordCount(completed.contrast),
  };
}
