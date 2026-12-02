/**
 * "Học thêm" suggestions after a speaking turn (pure: no React Native). SPEAKING.md §2.4.
 * Picks the goal for "Nói lại" and the phrases the learner got stuck on ("cụm vừa bí").
 */
import { checkFrame, type Level } from './logic.ts';
import { usesPhrase } from './offline.ts';

export type ExtrasInput = {
  part: 1 | 2 | 3;
  level: Level;
  transcript: string;
  /** Phrases the learner chose before speaking (chunks mode); [] in freestyle. */
  chosen: string[];
  /** Phrases in the correction/feedback worth learning (feedback.collocations[].phrase). */
  correctionPhrases: string[];
  /** Phrases the learner only got from the "Cụm từ" hint level while recording; [] until G3. */
  hintPhrases: string[];
};
export type Extras = { retryGoal: string; stuck: string[] };

export function suggestExtras(input: ExtrasInput): Extras {
  const { part, level, transcript, chosen, correctionPhrases, hintPhrases } = input;
  const stuck = [...new Set([...chosen.filter((p) => !usesPhrase(transcript, p)), ...hintPhrases])];

  const unsaid = correctionPhrases.find((p) => !usesPhrase(transcript, p));
  const phraseGoal = stuck[0] ?? unsaid;
  if (phraseGoal) return { retryGoal: `Thử dùng ${phraseGoal}`, stuck };

  const missing = checkFrame(transcript, part, level).find((f) => !f.done);
  if (missing) {
    if (missing.key === 'reason') return { retryGoal: 'Thêm lý do với because…', stuck };
    if (missing.key === 'example') return { retryGoal: 'Thêm ví dụ: For example, the last time I…', stuck };
    return { retryGoal: missing.tip, stuck };
  }
  return { retryGoal: 'Nói trôi hơn một chút và thêm một chi tiết của bạn.', stuck };
}

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/**
 * What got better between two turns on the same question, for the line on the result screen after
 * "Nói lại". Only gains are reported: the caller never shows a drop as a penalty.
 */
export function compareTurns(input: { part: 1 | 2 | 3; level: Level; before: string; now: string; phrases: string[] }): {
  gainedPhrases: string[];
  gainedParts: string[];
  wordDelta: number;
} {
  const { part, level, before, now, phrases } = input;
  const doneBefore = new Set(checkFrame(before, part, level).filter((p) => p.done).map((p) => p.key));
  return {
    gainedPhrases: [...new Set(phrases)].filter((p) => usesPhrase(now, p) && !usesPhrase(before, p)),
    gainedParts: checkFrame(now, part, level)
      .filter((p) => p.done && !doneBefore.has(p.key))
      .map((p) => (p.key === 'length' ? 'Đủ độ dài' : p.label)),
    wordDelta: wordCount(now) - wordCount(before),
  };
}
