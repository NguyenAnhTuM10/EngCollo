// IELTS topics, questions and the built-in phrase bank: the data is `content/ielts.json`
// (checked by `validateContent` in shared/content.ts); this file only loads it and looks things up.
// The bank is not a fixed lesson: it is a pool. Each lesson picks the phrases that match
// what the learner actually said (see src/lib/offline.ts), and the AI may borrow from it too.
// The JSON already holds the final order: units in path order, lessons by part (Part 1 → 2 → 3).
// Only `import type` of app code here, so tests can load this file with plain Node.

import ielts from '../../content/ielts.json' with { type: 'json' };
import type { Lesson, Unit } from '../../shared/content.ts';

export const UNITS = ielts as unknown as Unit[];

const BY_ID = new Map<string, { lesson: Lesson; unit: Unit; index: number }>();
for (const unit of UNITS) {
  unit.lessons.forEach((lesson, index) => BY_ID.set(lesson.id, { lesson, unit, index }));
}

export function findLesson(id: string) {
  return BY_ID.get(id);
}

/** The first lesson on the path the learner has not done yet: a suggestion, never a lock. */
export function suggestedLesson(completed: Record<string, string>): { lesson: Lesson; unit: Unit } | null {
  for (const unit of UNITS) {
    const lesson = unit.lessons.find((l) => !(l.id in completed));
    if (lesson) return { lesson, unit };
  }
  return null;
}

export const TOTAL_LESSONS = BY_ID.size;
