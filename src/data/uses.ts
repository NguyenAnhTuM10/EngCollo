// How each bank phrase is used for each question (SPEAKING.md §2.7): the idea in Vietnamese,
// its role in the answer, the patterns C-04 offers (easiest first) and one hint sentence.
// The data is `content/uses.json`, keyed by lesson id (forever ids, see content.ts), then by phrase;
// `validateContent` checks it. This file loads it. Only `import type` of app code here.
import uses from '../../content/uses.json' with { type: 'json' };
import type { PhraseUse } from '../../shared/content.ts';

export const PHRASE_USES = uses as unknown as Record<string, Record<string, PhraseUse>>;

export const usesFor = (lessonId: string): Record<string, PhraseUse> => PHRASE_USES[lessonId] ?? {};
