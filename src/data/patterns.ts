// Pattern Bank (SPEAKING.md §2.7): reusable sentence patterns a learner joins with a phrase at C-04.
// Shared by every topic; which patterns a question offers for a phrase lives in `content/uses.json`.
// The data is `content/patterns.json`; this file loads it. Only `import type` of app code here.
import patterns from '../../content/patterns.json' with { type: 'json' };
import type { Pattern } from '../../shared/content.ts';

export const PATTERNS = patterns as unknown as Pattern[];

export const PATTERN_BY_ID: Record<string, Pattern> = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));
