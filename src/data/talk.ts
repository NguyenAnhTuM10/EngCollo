// Everyday conversation collocations (tab "Giao tiếp"), not tied to IELTS: the data is
// `content/talk.json` (checked by `validateContent` in shared/content.ts); this file loads it.
// Six topics along a river journey, from the mountain spring to the sea; two lessons of three
// phrases each. Every example contains its phrase (tests check this), and every quiz word sits in
// its example. Wrong options are plausible slips for Vietnamese learners ("do a mistake",
// "lose the bus"), never another correct English phrase.
// Only `import type` of app code here, so tests can load this file with plain Node.

import talk from '../../content/talk.json' with { type: 'json' };
import type { TalkLesson, TalkTopic } from '../../shared/content.ts';

export const TALK_TOPICS = talk as unknown as TalkTopic[];

const BY_ID = new Map<string, { lesson: TalkLesson; topic: TalkTopic; index: number }>();
for (const topic of TALK_TOPICS) topic.lessons.forEach((lesson, index) => BY_ID.set(lesson.id, { lesson, topic, index }));

export function findTalkLesson(id: string) {
  return BY_ID.get(id);
}

/** The first conversation lesson not done yet: a suggestion, never a lock. */
export function suggestedTalkLesson(done: Record<string, string>): TalkLesson | null {
  for (const topic of TALK_TOPICS) {
    const lesson = topic.lessons.find((l) => !(l.id in done));
    if (lesson) return lesson;
  }
  return null;
}

export const TOTAL_TALK_LESSONS = BY_ID.size;
