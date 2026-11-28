/**
 * Live hints while the learner is recording (pure: no React Native). SPEAKING.md §3.
 * Three levels: 1 idea (Vietnamese question), 2 phrases (with meaning), 3 sentence frame.
 */
import { checkFrame, type Level } from './logic.ts';
import { usesPhrase } from './offline.ts';
import type { Lesson } from './types.ts';

export type HintLevel = 1 | 2 | 3;
export type HintPhrase = { phrase: string; meaning: string };
export type Hint =
  | { level: 1; kind: 'idea'; text: string; fromNotes: boolean }
  | { level: 2; kind: 'phrases'; phrases: HintPhrase[] }
  | { level: 3; kind: 'frame'; text: string }
  | { level: HintLevel; kind: 'empty' };

export type HintInput = {
  level: HintLevel;
  /** What the learner has said so far. */
  transcript: string;
  part: 1 | 2 | 3;
  learnerLevel: Level;
  guide: Lesson['guide'];
  /** The learner's own notes (N-01); '' if none. */
  ideasNote: string;
  /** Phrases in priority order: chosen (chunks) → lesson focus → rest of the topic bank. */
  candidates: HintPhrase[];
  /** How many level-1 hints were already shown in this turn (the note counts as one). */
  ideasShown: number;
};

export function nextHint(input: HintInput): Hint {
  const { level, transcript, part, learnerLevel, guide, ideasNote, candidates, ideasShown } = input;

  if (level === 1) {
    const note = ideasNote.trim();
    if (note) {
      if (ideasShown === 0) return { level: 1, kind: 'idea', text: `Ý bạn đã ghi: ${note}`, fromNotes: true };
      const idea = guide.ideas[ideasShown - 1];
      return idea ? { level: 1, kind: 'idea', text: idea, fromNotes: false } : { level: 1, kind: 'empty' };
    }
    const idea = guide.ideas[ideasShown];
    return idea ? { level: 1, kind: 'idea', text: idea, fromNotes: false } : { level: 1, kind: 'empty' };
  }

  if (level === 2) {
    const seen = new Set<string>();
    const phrases: HintPhrase[] = [];
    for (const c of candidates) {
      if (phrases.length === 2) break;
      if (seen.has(c.phrase) || usesPhrase(transcript, c.phrase)) continue;
      seen.add(c.phrase);
      phrases.push(c);
    }
    return phrases.length ? { level: 2, kind: 'phrases', phrases } : { level: 2, kind: 'empty' };
  }

  const missing = checkFrame(transcript, part, learnerLevel).find((p) => !p.done);
  if (!missing) return { level: 3, kind: 'empty' };
  switch (missing.key) {
    case 'point':
    case 'reason':
    case 'feeling':
      return { level: 3, kind: 'frame', text: guide.reason };
    case 'example':
    case 'details':
    case 'length':
      return { level: 3, kind: 'frame', text: guide.example };
    case 'contrast':
      return { level: 3, kind: 'frame', text: 'Having said that, ___.' };
    default:
      return { level: 3, kind: 'empty' };
  }
}

/** Phrases shown at level 2 that the learner only said after seeing them ("cụm vừa bí", E7). */
export function hintedPhrasesUsed(shown: { phrase: string; transcriptAtShow: string }[], finalTranscript: string): string[] {
  const out: string[] = [];
  for (const s of shown) {
    if (out.includes(s.phrase)) continue;
    if (!usesPhrase(s.transcriptAtShow, s.phrase) && usesPhrase(finalTranscript, s.phrase)) out.push(s.phrase);
  }
  return out;
}

/** The learner has been silent this long (no new words, no sound) before the Gợi ý button nudges (SPEAKING.md §3). */
export const NUDGE_AFTER_MS = 4000;

/**
 * Whether the Gợi ý button should do its one small bob: silent for `NUDGE_AFTER_MS` since the last
 * activity, and not nudged yet in this silent stretch. New activity resets `nudgedSinceActivity`.
 */
export function shouldNudge(lastActivityMs: number, nowMs: number, nudgedSinceActivity: boolean): boolean {
  return !nudgedSinceActivity && nowMs - lastActivityMs >= NUDGE_AFTER_MS;
}
