import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  dayKey,
  nextBox,
  nextDue,
  suggestTarget,
  XP_LESSON_BONUS,
  type Band,
  type Level,
} from './logic';
import { isUserId, newUserId } from './id';
import { migratePersisted, STORE_VERSION, withDefaults } from './persist';
import type { Collocation, Note, ReviewCard } from './types';

type State = {
  hydrated: boolean;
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

export const CONSENT_VERSION = 1;
export type AiConsent = { status: 'granted' | 'declined'; at: string; version: number };

type Actions = {
  finishOnboarding: (level: Level, targetBand: Band, weeklyGoal: number) => void;
  setLevel: (level: Level) => void;
  setAiConsent: (status: AiConsent['status']) => void;
  setTargetBand: (band: Band) => void;
  setWeeklyGoal: (goal: number) => void;
  addXp: (amount: number) => void;
  completeLesson: (note: Note) => void;
  /** A conversation lesson is done: its phrases become review cards. */
  completeTalk: (lessonId: string, phrases: Collocation[]) => void;
  rateCard: (id: string, remembered: boolean) => void;
  reset: () => void;
};

const initial: State = {
  hydrated: false,
  userId: newUserId(),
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

const { hydrated: _hydrated, ...savedDefaults } = initial;

/** Data saved before ids existed (or a broken id) keeps its progress and gets a fresh id. */
function withUserId<T extends { userId: string }>(state: T): T {
  return isUserId(state.userId) ? state : { ...state, userId: newUserId() };
}

function phraseCards(lessonId: string, collocations: Collocation[], today: string): ReviewCard[] {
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

function cardsFromNote(note: Note, today: string): ReviewCard[] {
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

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...initial,
      finishOnboarding: (level, targetBand, weeklyGoal) =>
        set({ onboarded: true, level, targetBand, weeklyGoal }),
      setLevel: (level) => set({ level }),
      setAiConsent: (status) => set({ aiConsent: { status, at: new Date().toISOString(), version: CONSENT_VERSION } }),
      setTargetBand: (targetBand) => set({ targetBand }),
      setWeeklyGoal: (weeklyGoal) => set({ weeklyGoal }),
      addXp: (amount) => set((s) => ({ xp: s.xp + amount })),
      completeLesson: (note) =>
        set((s) => {
          const today = dayKey();
          const known = new Set(s.cards.map((c) => c.id));
          const fresh = cardsFromNote(note, today).filter((c) => !known.has(c.id));
          return {
            notes: { ...s.notes, [note.lessonId]: note },
            completed: { ...s.completed, [note.lessonId]: today },
            activeDays: s.activeDays.includes(today) ? s.activeDays : [...s.activeDays, today],
            cards: [...s.cards, ...fresh],
            xp: s.xp + XP_LESSON_BONUS,
          };
        }),
      completeTalk: (lessonId, phrases) =>
        set((s) => {
          const today = dayKey();
          const known = new Set(s.cards.map((c) => c.id));
          const fresh = phraseCards(lessonId, phrases, today).filter((c) => !known.has(c.id));
          return {
            talkDone: { ...s.talkDone, [lessonId]: today },
            activeDays: s.activeDays.includes(today) ? s.activeDays : [...s.activeDays, today],
            cards: [...s.cards, ...fresh],
            xp: s.xp + XP_LESSON_BONUS,
          };
        }),
      rateCard: (id, remembered) =>
        set((s) => {
          const today = dayKey();
          return {
            cards: s.cards.map((c) => {
              if (c.id !== id) return c;
              const box = nextBox(c.box, remembered);
              return { ...c, box, due: nextDue(box, today) };
            }),
            activeDays: s.activeDays.includes(today) ? s.activeDays : [...s.activeDays, today],
          };
        }),
      // "Xoá dữ liệu" also forgets the id: the phone starts as a new, unlinked learner.
      reset: () => set({ ...initial, userId: newUserId(), hydrated: true }),
    }),
    {
      name: 'engcollo-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Without `migrate`, zustand throws saved data away when the version changes.
      version: STORE_VERSION,
      migrate: (saved, fromVersion) => withUserId(migratePersisted(saved, fromVersion, savedDefaults)),
      merge: (saved, current) => ({ ...current, ...withUserId(withDefaults(saved, savedDefaults)) }),
      partialize: ({ hydrated: _h, ...rest }) => rest,
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);
