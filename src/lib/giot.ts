/**
 * Pure helpers for "Học cùng Giọt" (SPEAKING.md §2.8): rotating tier-1 idea chips (Y-02),
 * resolving tier-2 options, building the keyword tray for speaking (R-01), and collecting phrases.
 */
import type { GiotIdea, GiotLesson, GiotOption } from '../../shared/content.ts';
import type { RepeatResult } from './diff.ts';

/** Most keywords shown in the speaking tray for a Giọt turn. */
export const MAX_TRAY_KEYWORDS = 8;

/**
 * Returns a rotating window of tier-1 idea chips for "Đổi gợi ý" (Y-02).
 * Page `k` starts at `(k * size) % n` and wraps around the list; when `n <= size`, every page
 * returns all ideas; negative pages are treated as 0.
 */
export function ideaPage(lesson: GiotLesson, page: number, size = 4): GiotIdea[] {
  const { ideas } = lesson;
  const n = ideas.length;
  const count = Math.floor(size);
  if (n === 0 || count <= 0) return [];
  if (n <= count) return ideas.slice();
  const k = Number.isFinite(page) && page > 0 ? Math.floor(page) : 0;
  const start = (k * count) % n;
  const out: GiotIdea[] = [];
  for (let i = 0; i < count; i++) out.push(ideas[(start + i) % n]);
  return out;
}

/** Finds a tier-2 option and its parent tier-1 idea within a Giọt lesson by option id. */
export function findOption(
  lesson: GiotLesson,
  optionId: string,
): { idea: GiotIdea; option: GiotOption } | undefined {
  for (const idea of lesson.ideas) {
    for (const option of idea.options) {
      if (option.id === optionId) return { idea, option };
    }
  }
  return undefined;
}

/**
 * Keywords of the chosen tier-2 options in chosen order, deduplicated case-insensitively
 * (keeping the first occurrence), capped at `MAX_TRAY_KEYWORDS` (8). Unknown option ids are ignored.
 */
export function keywordTray(lesson: GiotLesson, chosenIds: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of chosenIds) {
    const found = findOption(lesson, id);
    if (!found) continue;
    for (const kw of found.option.keywords) {
      const key = kw.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(kw);
      if (out.length >= MAX_TRAY_KEYWORDS) return out;
    }
  }
  return out;
}

/** Focus phrases of the chosen tier-2 options in chosen order, without duplicates. Unknown ids are ignored. */
export function phrasesOf(lesson: GiotLesson, chosenIds: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of chosenIds) {
    const found = findOption(lesson, id);
    if (!found) continue;
    const { phrase } = found.option;
    if (seen.has(phrase)) continue;
    seen.add(phrase);
    out.push(phrase);
  }
  return out;
}

/**
 * Summary of a sample run (Y-04): `results[k]` is the best attempt for sentence k (null/undefined when the
 * learner skipped it). `total` is the sample's sentence count; `gaps[k]` is the first missing part of an
 * incomplete attempt, '' when attempted but no gap text, null when not attempted.
 */
export function sampleScore(
  results: readonly (RepeatResult | null | undefined)[],
  count: number,
): { complete: number; total: number; gaps: (string | null)[] } {
  const gaps: (string | null)[] = [];
  let complete = 0;
  for (let k = 0; k < count; k++) {
    const r = results[k];
    if (!r) gaps.push(null);
    else if (r.complete) {
      complete += 1;
      gaps.push(null);
    } else gaps.push(r.gaps[0] ?? '');
  }
  return { complete, total: count, gaps };
}
