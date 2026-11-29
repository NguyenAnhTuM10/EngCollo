/**
 * Version and id rules for lesson content (pure: tested with node --test).
 *
 * Progress, notebook entries and review cards are stored by lesson id, so ids are forever:
 * - Never rename or delete a published id by editing content/*.json alone. A learner's
 *   progress on it would silently disappear.
 * - To rename: change the id in the data, bump `version` in content/meta.json, and add the old → new pair to
 *   `changes[previous version].lessons` there. Saved progress is moved over on the next launch.
 * - Every published id is listed in tests/content.test.mjs; the test fails when one vanishes.
 * - Fixing wording (questions, samples, hints) needs none of this.
 *
 * A bank phrase renamed (spelling fix) goes in `changes[n].phrases` the same way, so saved cards and
 * sentences follow it. The version number and the rename lists are data (content/meta.json); this file
 * only reads them. When lessons are later downloaded from the server, this version is what the app compares.
 */
import meta from '../../content/meta.json' with { type: 'json' };
import type { ContentMeta } from '../../shared/content.ts';
import { UNITS } from './lessons.ts';
import { TALK_TOPICS } from './talk.ts';

const CONTENT_META = meta as unknown as ContentMeta;

export const CONTENT_VERSION = CONTENT_META.version;

/** CONTENT_CHANGES[n]: lesson ids and bank phrases renamed when content went from version n to n + 1. */
export const CONTENT_CHANGES: ContentMeta['changes'] = CONTENT_META.changes;

export const IELTS_LESSON_IDS: readonly string[] = UNITS.flatMap((u) => u.lessons.map((l) => l.id));
export const TALK_LESSON_IDS: readonly string[] = TALK_TOPICS.flatMap((t) => t.lessons.map((l) => l.id));

/** Folds the renames of one kind since `fromVersion`: a → b then b → c gives a → c and b → c. */
function renamesSince(
  kind: 'lessons' | 'phrases',
  fromVersion: number,
  changes: ContentMeta['changes'],
  toVersion: number,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (let v = fromVersion; v < toVersion; v++) {
    const renamed = changes[v]?.[kind] ?? {};
    for (const [from, to] of Object.entries(out)) if (renamed[to]) out[from] = renamed[to];
    for (const [from, to] of Object.entries(renamed)) out[from] = to;
  }
  return out;
}

/**
 * Every lesson id rename since `fromVersion`, chains folded.
 * `changes` is a parameter so tests can try made-up histories.
 */
export function lessonRenamesSince(
  fromVersion: number,
  changes: ContentMeta['changes'] = CONTENT_CHANGES,
  toVersion: number = CONTENT_VERSION,
): Record<string, string> {
  return renamesSince('lessons', fromVersion, changes, toVersion);
}

/** Every bank phrase rename since `fromVersion`, chains folded like lesson ids. */
export function phraseRenamesSince(
  fromVersion: number,
  changes: ContentMeta['changes'] = CONTENT_CHANGES,
  toVersion: number = CONTENT_VERSION,
): Record<string, string> {
  return renamesSince('phrases', fromVersion, changes, toVersion);
}
