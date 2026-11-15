/**
 * Version and id rules for lesson content (pure: tested with node --test).
 *
 * Progress, notebook entries and review cards are stored by lesson id, so ids are forever:
 * - Never rename or delete a published id by editing lessons.ts / talk.ts alone. A learner's
 *   progress on it would silently disappear.
 * - To rename: change the id in the data, bump CONTENT_VERSION, and add the old → new pair to
 *   CONTENT_CHANGES[previous version]. Saved progress is moved over on the next launch.
 * - Every published id is listed in tests/content.test.mjs; the test fails when one vanishes.
 * - Fixing wording (questions, samples, hints) needs none of this.
 *
 * When lessons are later downloaded from the server, this version is what the app compares.
 */
import { UNITS } from './lessons.ts';
import { TALK_TOPICS } from './talk.ts';

export const CONTENT_VERSION = 1;

/** CONTENT_CHANGES[n]: lesson ids renamed when content went from version n to n + 1. */
export const CONTENT_CHANGES: Record<number, { renamed: Record<string, string> }> = {};

export const IELTS_LESSON_IDS: readonly string[] = UNITS.flatMap((u) => u.lessons.map((l) => l.id));
export const TALK_LESSON_IDS: readonly string[] = TALK_TOPICS.flatMap((t) => t.lessons.map((l) => l.id));

/**
 * Every rename since `fromVersion`, with chains folded (a → b then b → c gives a → c and b → c).
 * `changes` is a parameter so tests can try made-up histories.
 */
export function lessonRenamesSince(
  fromVersion: number,
  changes: Record<number, { renamed: Record<string, string> }> = CONTENT_CHANGES,
  toVersion: number = CONTENT_VERSION,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (let v = fromVersion; v < toVersion; v++) {
    const renamed = changes[v]?.renamed ?? {};
    for (const [from, to] of Object.entries(out)) if (renamed[to]) out[from] = renamed[to];
    for (const [from, to] of Object.entries(renamed)) out[from] = to;
  }
  return out;
}
