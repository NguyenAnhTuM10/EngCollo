/**
 * Where the learner's progress is kept. Screens never see this: they use the store, the store
 * saves through a ProgressRepository, and `repositories/index.ts` picks the implementation.
 *
 * Today: `createLocalProgressRepository` (on the phone). Later, a synced version can keep the
 * local copy for offline use and push/pull the server copy, without touching any screen.
 */
import type { Progress } from '../lib/progress';

/** Saved progress plus the version it was written with (see `lib/persist.ts`). */
export type SavedProgress = { state: Progress; version?: number };

export interface ProgressRepository {
  /** null when nothing is saved yet or the saved data cannot be read. */
  load(): Promise<SavedProgress | null>;
  save(saved: SavedProgress): Promise<void>;
  clear(): Promise<void>;
}

/** The part of AsyncStorage (or localStorage, or a test fake) the local repository needs. */
export type KeyValueStore = {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem(key: string): Promise<void> | void;
};

/** Key used since the first build. Never rename it: old installs would lose their progress. */
export const PROGRESS_KEY = 'engcollo-v1';

export function createLocalProgressRepository(store: KeyValueStore, key = PROGRESS_KEY): ProgressRepository {
  return {
    async load() {
      const raw = await store.getItem(key);
      if (raw == null) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && 'state' in parsed) return parsed as SavedProgress;
      } catch {
        // Corrupt data: start fresh rather than crash on launch.
      }
      return null;
    },
    async save(saved) {
      await store.setItem(key, JSON.stringify(saved));
    },
    async clear() {
      await store.removeItem(key);
    },
  };
}
