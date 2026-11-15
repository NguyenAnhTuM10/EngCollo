/**
 * The learner's progress and every change to it, as pure functions (no React Native, no storage).
 *
 * The store (`store.ts`) only calls these; the repository (`repositories/`) only saves the result.
 * Keeping the rules here means they are tested with node --test and the server can reuse them
 * when progress is synced.
 */
import { nextBox, nextDue, suggestTarget, XP_LESSON_BONUS, type Band, type Level } from './logic.ts';
import type { Collocation, Note, ReviewCard } from './types';

export const CONSENT_VERSION = 1;
export type AiConsent = { status: 'granted' | 'declined'; at: string; version: number };

/** Everything saved for one learner. Changing its shape needs a migration step (`persist.ts`). */
export type Progress = {
  /** Anonymous id of this install (`lib/id.ts`). Later attached to an account so progress follows. */
  userId: string;
  onboarded: boolean;
  level: Level;
  targetBand: Band;
  weeklyGoal: number;
  xp: number;
  activeDays: string[];
  completed: Record<string, string>;
  notes: Record<string, Note>;
  cards: ReviewCard[];
  /** Conversation lessons (tab "Giao tiếp") finished, by lesson id → day. */
  talkDone: Record<string, string>;
  /**
   * Explicit permission to send the learner's answers to the AI service (Apple guideline 5.1.2(i)).
   * null = not asked yet. Without "granted", lessons run offline and nothing leaves the phone.
   */
  aiConsent: AiConsent | null;
};

export function newProgress(userId: string): Progress {
  return {
    userId,
    onboarded: false,
    level: 'l5',
    targetBand: suggestTarget('l5'),
    weeklyGoal: 3,
    xp: 0,
    activeDays: [],
    completed: {},
    notes: {},
    cards: [],
    talkDone: {},
    aiConsent: null,
  };
}

function withDay(activeDays: string[], today: string): string[] {
  return activeDays.includes(today) ? activeDays : [...activeDays, today];
}

export function phraseCards(lessonId: string, collocations: Collocation[], today: string): ReviewCard[] {
  return collocations.map<ReviewCard>((c) => ({
    id: `${lessonId}:phrase:${c.phrase}`,
    lessonId,
    kind: 'phrase',
    front: c.meaning,
    back: c.phrase,
    extra: [...(c.fromYou ? [`Từ ý của bạn: “${c.fromYou}”`] : []), c.example, ...c.variations],
    box: 1,
    due: today,
  }));
}

export function cardsFromNote(note: Note, today: string): ReviewCard[] {
  const fixCards = note.fixes.map<ReviewCard>((f) => ({
    id: `${note.lessonId}:fix:${f.wrong}`,
    lessonId: note.lessonId,
    kind: 'fix',
    front: f.wrong,
    back: f.right,
    extra: [f.why],
    box: 1,
    due: today,
  }));
  return [...phraseCards(note.lessonId, note.collocations, today), ...fixCards];
}

/** New cards only: a card the learner already has keeps its box and due day. */
function addCards(cards: ReviewCard[], fresh: ReviewCard[]): ReviewCard[] {
  const known = new Set(cards.map((c) => c.id));
  return [...cards, ...fresh.filter((c) => !known.has(c.id))];
}

type Change<K extends keyof Progress> = Pick<Progress, K>;

export function completeLesson(
  p: Change<'notes' | 'completed' | 'activeDays' | 'cards' | 'xp'>,
  note: Note,
  today: string,
): Change<'notes' | 'completed' | 'activeDays' | 'cards' | 'xp'> {
  return {
    notes: { ...p.notes, [note.lessonId]: note },
    completed: { ...p.completed, [note.lessonId]: today },
    activeDays: withDay(p.activeDays, today),
    cards: addCards(p.cards, cardsFromNote(note, today)),
    xp: p.xp + XP_LESSON_BONUS,
  };
}

export function completeTalk(
  p: Change<'talkDone' | 'activeDays' | 'cards' | 'xp'>,
  lessonId: string,
  phrases: Collocation[],
  today: string,
): Change<'talkDone' | 'activeDays' | 'cards' | 'xp'> {
  return {
    talkDone: { ...p.talkDone, [lessonId]: today },
    activeDays: withDay(p.activeDays, today),
    cards: addCards(p.cards, phraseCards(lessonId, phrases, today)),
    xp: p.xp + XP_LESSON_BONUS,
  };
}

export function rateCard(
  p: Change<'cards' | 'activeDays'>,
  id: string,
  remembered: boolean,
  today: string,
): Change<'cards' | 'activeDays'> {
  return {
    cards: p.cards.map((c) => {
      if (c.id !== id) return c;
      const box = nextBox(c.box, remembered);
      return { ...c, box, due: nextDue(box, today) };
    }),
    activeDays: withDay(p.activeDays, today),
  };
}

export function giveConsent(status: AiConsent['status'], at: Date = new Date()): AiConsent {
  return { status, at: at.toISOString(), version: CONSENT_VERSION };
}
