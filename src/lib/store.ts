import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';

import type { ThemeId } from '@/constants/palettes';
import { CONTENT_VERSION, lessonRenamesSince, phraseRenamesSince } from '@/data/content';
import { progressRepository } from '@/repositories';

import { isUserId, newUserId } from './id';
import type { ExpansionDraft } from './expand-sentence';
import { dayKey, type Band, type Level } from './logic';
import { migratePersisted, STORE_VERSION, withDefaults } from './persist';
import * as progress from './progress';
import type { AiConsent, Progress } from './progress';
import type { ReframeDraft, ReframeExercise } from './reframe';
import type { BuiltSentence, Collocation, JoinedSentence, Note, RepeatLog, Turn } from './types';

export { CONSENT_VERSION, type AiConsent } from './progress';

/**
 * What screens use. Rules live in `progress.ts` (pure, tested); saving goes through
 * `progressRepository` (`repositories/`), so screens never know where data is kept.
 */
type State = Progress & { hydrated: boolean };

type Actions = {
  finishOnboarding: (level: Level, targetBand: Band, weeklyGoal: number) => void;
  setLevel: (level: Level) => void;
  setAiConsent: (status: AiConsent['status']) => void;
  setTargetBand: (band: Band) => void;
  setWeeklyGoal: (goal: number) => void;
  addXp: (amount: number) => void;
  /** A conversation lesson is done: its phrases become review cards. */
  completeTalk: (lessonId: string, phrases: Collocation[]) => void;
  /** A speaking turn is done (result screen shown): see `progress.recordTurn`. */
  recordTurn: (lesson: progress.TurnLesson, turn: Turn, chosen: Collocation[]) => void;
  savePhrase: (lessonId: string, phrase: Collocation) => void;
  finishDrill: (lessonId: string, pattern: Note['pattern']) => void;
  saveExpansion: (lessonId: string, draft: ExpansionDraft) => void;
  finishExpansion: (lessonId: string, draft: ExpansionDraft) => void;
  saveReframe: (lessonId: string, draft: ReframeDraft) => void;
  finishReframe: (lessonId: string, draft: ReframeDraft, exercise: ReframeExercise) => void;
  finishPhraseSample: (lessonId: string, runId: string) => void;
  finishFreeBuild: (lessonId: string, runId: string) => void;
  pickPhrases: (lessonId: string, phrases: string[]) => void;
  /** Idea notes before speaking (N-01), saved as typed. */
  saveIdeas: (lessonId: string, text: string) => void;
  setTheme: (theme: ThemeId) => void;
  /** A sentence built at C-04 with one phrase. */
  saveBuilt: (lessonId: string, phrase: string, built: BuiltSentence) => void;
  /** The sentence joined at C-05. */
  saveJoined: (lessonId: string, joined: JoinedSentence) => void;
  /** Pick a tier-2 Giọt option for a question (Y-02 → Y-03). */
  chooseGiotOption: (lessonId: string, optionId: string) => void;
  /** Clear chosen Giọt options for a question while keeping repeat logs. */
  clearGiotChoices: (lessonId: string) => void;
  /** Record one listen-and-repeat attempt from "Học cùng Giọt". */
  recordRepeat: (lessonId: string, log: RepeatLog) => void;
  rateCard: (id: string, remembered: boolean) => void;
  reset: () => void;
};

const savedDefaults = progress.newProgress(newUserId(), CONTENT_VERSION);

/** Data saved before ids existed (or a broken id) keeps its progress and gets a fresh id. */
function withUserId<T extends { userId: string }>(state: T): T {
  return isUserId(state.userId) ? state : { ...state, userId: newUserId() };
}

/** Progress saved against older content moves to renamed lesson ids and bank phrases (`data/content.ts`). */
function withContent<T extends Progress>(state: T): T {
  if (state.contentVersion >= CONTENT_VERSION) return state;
  const lessons = progress.renameLessons(state, lessonRenamesSince(state.contentVersion));
  return { ...progress.renamePhrases(lessons, phraseRenamesSince(state.contentVersion)), contentVersion: CONTENT_VERSION };
}

/** Every repair run on saved data, in order. */
const repair = <T extends Progress>(state: T): T => withContent(withUserId(state));

const storage: PersistStorage<Progress> = {
  getItem: () => progressRepository.load(),
  setItem: (_name, value) => progressRepository.save(value),
  removeItem: () => progressRepository.clear(),
};

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      ...savedDefaults,
      hydrated: false,
      finishOnboarding: (level, targetBand, weeklyGoal) => set({ onboarded: true, level, targetBand, weeklyGoal }),
      setLevel: (level) => set({ level }),
      setAiConsent: (status) => set({ aiConsent: progress.giveConsent(status) }),
      setTargetBand: (targetBand) => set({ targetBand }),
      setWeeklyGoal: (weeklyGoal) => set({ weeklyGoal }),
      addXp: (amount) => set((s) => ({ xp: s.xp + amount })),
      completeTalk: (lessonId, phrases) => set((s) => progress.completeTalk(s, lessonId, phrases, dayKey())),
      recordTurn: (lesson, turn, chosen) => set((s) => ({
        ...progress.recordTurn(s, lesson, turn, chosen, dayKey()),
        ...(turn.mode === 'chunks'
          ? progress.recordChunkTurn(s, lesson.lessonId, chosen.map((item) => item.phrase), turn.transcript)
          : {}),
      })),
      savePhrase: (lessonId, phrase) => set((s) => progress.savePhrase(s, lessonId, phrase, dayKey())),
      finishDrill: (lessonId, pattern) => set((s) => progress.finishDrill(s, lessonId, pattern, dayKey())),
      saveExpansion: (lessonId, draft) => set((s) => progress.saveExpansion(s, lessonId, draft)),
      finishExpansion: (lessonId, draft) => set((s) => progress.finishExpansion(s, lessonId, draft, dayKey())),
      saveReframe: (lessonId, draft) => set((s) => progress.saveReframe(s, lessonId, draft)),
      finishReframe: (lessonId, draft, exercise) => set((s) => progress.finishReframe(s, lessonId, draft, exercise, dayKey())),
      finishPhraseSample: (lessonId, runId) => set((s) => progress.finishPhraseSample(s, lessonId, runId, dayKey())),
      finishFreeBuild: (lessonId, runId) => set((s) => progress.finishFreeBuild(s, lessonId, runId, dayKey())),
      pickPhrases: (lessonId, phrases) => set((s) => progress.pickPhrases(s, lessonId, phrases)),
      saveIdeas: (lessonId, text) => set((s) => progress.saveIdeas(s, lessonId, text)),
      setTheme: (theme) => set({ theme }),
      saveBuilt: (lessonId, phrase, built) => set((s) => progress.saveBuilt(s, lessonId, phrase, built)),
      saveJoined: (lessonId, joined) => set((s) => progress.saveJoined(s, lessonId, joined)),
      chooseGiotOption: (lessonId, optionId) => set((s) => progress.chooseGiotOption(s, lessonId, optionId)),
      clearGiotChoices: (lessonId) => set((s) => progress.clearGiotChoices(s, lessonId)),
      recordRepeat: (lessonId, log) => set((s) => progress.recordRepeat(s, lessonId, log, dayKey())),
      rateCard: (id, remembered) => set((s) => progress.rateCard(s, id, remembered, dayKey())),
      // "Xoá dữ liệu" also forgets the id: the phone starts as a new, unlinked learner.
      reset: () => set({ ...progress.newProgress(newUserId(), CONTENT_VERSION), hydrated: true }),
    }),
    {
      name: 'progress',
      storage,
      // Without `migrate`, zustand throws saved data away when the version changes.
      version: STORE_VERSION,
      migrate: (saved, fromVersion) => repair(migratePersisted(saved, fromVersion, savedDefaults)),
      merge: (saved, current) => ({ ...current, ...repair(withDefaults(saved, savedDefaults)) }),
      // Actions are functions, which JSON (the repository's format) leaves out.
      partialize: ({ hydrated: _h, ...rest }): Progress => rest,
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);
