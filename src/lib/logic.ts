// Pure learning logic: bands, day streaks, weekly goal, spaced repetition.
// Imports only the dependency-free API contract, so it runs under plain `node --test`.

import type { Level as ApiLevel, Band, Expect, Same } from '../../shared/api.ts';

export { BANDS, type Band } from '../../shared/api.ts';

// Levels are described in CEFR and plain words: most learners know "A2/B1" from reading and listening
// tests better than their speaking band. `band` is the rough IELTS Speaking equivalent.
export const LEVELS = [
  { id: 'l4', cefr: 'A2', band: 4, label: 'A2 · khoảng IELTS 3.5–4.0', hint: 'Nói được câu ngắn về bản thân, hay phải dừng để tìm từ' },
  { id: 'l5', cefr: 'B1', band: 5, label: 'B1 · khoảng 4.5–5.0', hint: 'Kể được việc quen thuộc, câu còn đơn giản, hay dùng and/because' },
  { id: 'l6', cefr: 'B1+', band: 5.5, label: 'B1+ / B2 · khoảng 5.5–6.0', hint: 'Nói được khá dài nhưng hay lặp từ và mắc lỗi ngữ pháp' },
  { id: 'l7', cefr: 'B2+', band: 6.5, label: 'B2+ · khoảng 6.5 trở lên', hint: 'Muốn nói tự nhiên và chính xác hơn để lên 7+' },
] as const;
export type Level = (typeof LEVELS)[number]['id'];
// Fails to compile if the app's levels and the API's levels drift apart.
export type _LevelCheck = Expect<Same<Level, ApiLevel>>;

export function levelBand(level: Level): number {
  return LEVELS.find((l) => l.id === level)?.band ?? 5;
}

/** Long-term goal suggested at onboarding. The product aims at 6.5–7 for A2–B1 learners. */
export function suggestTarget(level: Level): Band {
  switch (level) {
    case 'l4':
    case 'l5':
      return 6.5;
    case 'l6':
      return 7;
    case 'l7':
      return 7.5;
  }
}

/**
 * The "next step" version: about one band above where the learner is now, never above their goal.
 * An A2 learner aiming at 6.5 sees a 5.0 version first; the 6.5 version stays one tap away.
 */
export function nextStepBand(level: Level, target: number): number {
  return Math.min(target, levelBand(level) + 1);
}

/** What a good answer looks like at each level (from the IELTS band descriptors, see SPEC 1b). */
// Part 2 length is counted in words: learners speak roughly 100 words a minute, so 2 minutes ≈ 170–200 words.
export const EXPECT: Record<Level, { part1: number; part2Words: number; part2Seconds: string; connectors: string[] }> = {
  l4: { part1: 2, part2Words: 40, part2Seconds: '30–45 giây', connectors: ['and', 'but', 'because', 'so', 'when'] },
  l5: { part1: 3, part2Words: 80, part2Seconds: 'khoảng 1 phút', connectors: ['although', 'while', 'if', 'which'] },
  l6: { part1: 3, part2Words: 120, part2Seconds: 'khoảng 1,5 phút', connectors: ['whereas', 'as a result', 'even though'] },
  l7: { part1: 4, part2Words: 170, part2Seconds: 'khoảng 2 phút', connectors: ['having said that', 'not only… but also', 'which means'] },
};

// ---- Answer frame (Part 1: point → reason → example; Part 3 adds a contrast; Part 2: length, details, feeling) ----

export type FramePart = { key: string; label: string; done: boolean; tip: string };

const RE = {
  reason: /\b(because|since|as|so|that's why|the reason|due to|thanks to|which means)\b/i,
  example: /\b(for example|for instance|such as|like when|when i|when we|once|last (week|month|year|time|summer)|yesterday|in my case|my (friend|mother|mom|father|dad|brother|sister|teacher|family))\b/i,
  contrast: /\b(but|however|although|though|on the other hand|while|whereas|having said that|that said|even so)\b/i,
  time: /\b(\d+|ago|last (week|month|year|summer|time)|years old|every (day|week|morning|evening|sunday)|at that time|in the (morning|evening))\b/i,
  feeling: /\b(felt|feel|feeling|enjoyed|loved|happy|proud|excited|memorable|because|amazing|unforgettable)\b/i,
};

export function sentenceCount(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().split(/\s+/).length >= 3).length;
}

/** Concrete details make a Part 2 talk vivid: a name (a capitalised word inside a sentence), a number or a time. */
export function hasConcreteDetail(text: string): boolean {
  if (RE.time.test(text)) return true;
  return text
    .split(/[.!?]+/)
    .some((sentence) =>
      sentence
        .trim()
        .split(/\s+/)
        .slice(1)
        .some((w) => /^[A-Z][a-z]/.test(w)),
    );
}

export function checkFrame(text: string, part: 1 | 2 | 3, level: Level): FramePart[] {
  const t = text.trim();
  if (part === 2) {
    const goal = EXPECT[level].part2Words;
    const count = t.split(/\s+/).filter(Boolean).length;
    return [
      {
        key: 'length',
        label: `Đủ độ dài (${Math.min(count, goal)}/${goal} từ)`,
        done: count >= goal,
        tip: 'Thêm một chi tiết nhỏ cho mỗi gợi ý trên thẻ: ai, cái gì, như thế nào.',
      },
      {
        key: 'details',
        label: 'Chi tiết cụ thể',
        done: hasConcreteDetail(t),
        tip: 'Thêm tên riêng, con số hoặc thời gian: "a café called…", "about two years ago", "every Sunday".',
      },
      { key: 'feeling', label: 'Cảm xúc, lý do', done: RE.feeling.test(t), tip: 'Kết bằng cảm xúc và lý do: "I felt really proud because…".' },
    ];
  }
  const parts: FramePart[] = [
    { key: 'point', label: 'Ý chính', done: t.split(/\s+/).length >= 4, tip: 'Mở đầu bằng câu trả lời thẳng: "Yes, I do." / "I think…".' },
    { key: 'reason', label: 'Lý do', done: RE.reason.test(t), tip: 'Thêm một lý do với "because…" hoặc "so…".' },
    { key: 'example', label: 'Ví dụ', done: RE.example.test(t), tip: 'Thêm một ví dụ của chính bạn: "For example, last week I…".' },
  ];
  if (part === 3 && (level === 'l6' || level === 'l7')) {
    parts.push({ key: 'contrast', label: 'Mặt khác', done: RE.contrast.test(t), tip: 'Thêm mặt còn lại: "Having said that, …" hoặc "However, …".' });
  }
  // A2 learners only need a point and a reason; the example is a bonus.
  return level === 'l4' && part === 1 ? parts.filter((p) => p.key !== 'example' || p.done) : parts;
}

export function formatBand(band: number): string {
  return band.toFixed(1);
}

// ---- Dates (day keys are local calendar days: YYYY-MM-DD) ----

export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toUtc(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

const DAY_MS = 86_400_000;

export function addDays(key: string, days: number): string {
  return new Date(toUtc(key) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** "hôm nay", "hôm qua", otherwise "dd/mm" (both arguments are day keys). */
export function dayLabel(date: string, today: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
  const gap = daysBetween(date, today);
  if (gap === 0) return 'hôm nay';
  if (gap === 1) return 'hôm qua';
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

// ---- Streak: one rest day never breaks the chain ----

const MAX_GAP = 2; // consecutive active days may be at most 2 calendar days apart

export function streak(activeDays: readonly string[], today: string): number {
  const days = [...new Set(activeDays)].filter((d) => d <= today).sort();
  if (days.length === 0) return 0;

  let last = days[days.length - 1];
  if (daysBetween(last, today) > MAX_GAP) return 0; // more than one full rest day before today

  let count = 1;
  for (let i = days.length - 2; i >= 0; i--) {
    if (daysBetween(days[i], last) > MAX_GAP) break;
    count++;
    last = days[i];
  }
  return count;
}

/** Monday of the week containing `today`. */
export function weekStart(today: string): string {
  const weekday = new Date(toUtc(today)).getUTCDay(); // 0 = Sunday
  return addDays(today, -((weekday + 6) % 7));
}

export function daysThisWeek(activeDays: readonly string[], today: string): number {
  const start = weekStart(today);
  return new Set(activeDays.filter((d) => d >= start && d <= today)).size;
}

// ---- Spaced repetition (Leitner boxes) ----

export const BOX_INTERVALS = [1, 2, 4, 7, 14] as const;
export const MAX_BOX = BOX_INTERVALS.length;

export function nextBox(box: number, remembered: boolean): number {
  return remembered ? Math.min(box + 1, MAX_BOX) : 1;
}

export function nextDue(box: number, today: string): string {
  return addDays(today, BOX_INTERVALS[Math.min(Math.max(box, 1), MAX_BOX) - 1]);
}

export function isDue(due: string, today: string): boolean {
  return due <= today;
}

// ---- XP ----

export const XP_PER_STEP = 10;
export const XP_LESSON_BONUS = 20;

// ---- Dictation ----

/** Join what was already in the answer box with newly recognised words. */
export function joinSpeech(base: string, spoken: string): string {
  const a = base.trimEnd();
  const b = spoken.trim();
  if (!b) return a;
  return a ? `${a} ${b}` : b;
}
