// "Học cùng Giọt" content per IELTS question (SPEAKING.md §2.8): Giọt's opening question (Y-01),
// two-level idea chips with ready sentences (Y-02, Y-03), and short listen-and-repeat samples.
// The data is `content/giot.json`, keyed by lesson id (forever ids, see content.ts);
// `validateContent` checks it. This file loads it. Only `import type` of app code here.
import giot from '../../content/giot.json' with { type: 'json' };
import type { GiotLesson } from '../../shared/content.ts';

export const GIOT = giot as unknown as Record<string, GiotLesson>;

export const giotFor = (lessonId: string): GiotLesson | undefined => GIOT[lessonId];
