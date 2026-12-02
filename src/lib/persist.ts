/**
 * Versioning for the learner data saved on the phone (pure: no React Native, tested with node --test).
 *
 * Rule: whenever the shape of the saved state changes (rename, split, new meaning of a field),
 * bump STORE_VERSION and add STEPS[old] that upgrades old data. Never edit an old step:
 * a phone may still hold data from any past version.
 *
 * A brand-new field with a default (e.g. `built`, 29/11/2026) needs no step: `withDefaults` fills it
 * from the defaults when older data has none, and that is tested in tests/persist.test.mjs.
 */

import { isThemeId, LEGACY_THEME } from '../constants/palettes.ts';

/** Version written next to the saved data. Builds before 1 saved without a version (zustand reads 0). */
export const STORE_VERSION = 5;

type Data = Record<string, unknown>;
type Step = (state: Data) => Data;

/** STEPS[n] turns data saved at version n into version n + 1. */
const STEPS: Record<number, Step> = {
  // 0 → 1: same shape, versioning only starts here. Gaps are filled by withDefaults.
  0: (s) => s,
  // 1 → 2: speaking turns. Every notebook entry becomes one turn (no transcript was kept before).
  1: (s) => {
    const notes = kind(s.notes) === 'object' ? (s.notes as Record<string, unknown>) : {};
    const turns: Record<string, unknown[]> = {};
    for (const [id, raw] of Object.entries(notes)) {
      if (kind(raw) !== 'object') continue;
      const n = raw as Record<string, unknown>;
      const target = typeof n.target === 'string' ? n.target : '';
      turns[id] = [
        {
          date: typeof n.date === 'string' ? n.date : '',
          mode: n.mode === 'chunks' ? 'chunks' : 'free',
          attempt: 1,
          transcript: '',
          source: n.source === 'ai' ? 'ai' : 'sample',
          natural: typeof n.natural === 'string' ? n.natural : '',
          nextStep: typeof n.nextStep === 'string' ? n.nextStep : target,
          target,
          fixes: Array.isArray(n.fixes) ? n.fixes : [],
          hintsUsed: 0,
        },
      ];
    }
    return {
      ...s,
      turns: kind(s.turns) === 'object' ? s.turns : turns,
      extras: kind(s.extras) === 'object' ? s.extras : {},
      picked: kind(s.picked) === 'object' ? s.picked : {},
    };
  },
  // 2 → 3: the learner's idea notes per question.
  2: (s) => ({ ...s, ideas: kind(s.ideas) === 'object' ? s.ideas : {} }),
  // 3 → 4: appearance themes. Anyone who already had data keeps the look they know; a new install gets the default.
  3: (s) => ({ ...s, theme: isThemeId(s.theme) ? s.theme : LEGACY_THEME }),
  // 4 → 5: the chunks path and Ráp câu are gone (Y6, SPEAKING.md §2.8): drop what only they kept.
  4: (s) => {
    const { built, joined, phraseLevels, learned, picked, ...rest } = s;
    void built; void joined; void phraseLevels; void learned; void picked;
    const REMOVED_EXTRAS = ['expansion', 'reframe', 'phraseSample', 'freeBuild'];
    const REMOVED_TURN = ['support', 'builtPhrases', 'chosenPhrases'];
    const out: Data = { ...rest };
    if (kind(s.extras) === 'object') {
      const extras: Record<string, unknown> = {};
      for (const [id, raw] of Object.entries(s.extras as Record<string, unknown>)) {
        if (kind(raw) !== 'object') {
          extras[id] = raw;
          continue;
        }
        const e = { ...(raw as Record<string, unknown>) };
        for (const k of REMOVED_EXTRAS) delete e[k];
        extras[id] = e;
      }
      out.extras = extras;
    }
    if (kind(s.turns) === 'object') {
      const turns: Record<string, unknown> = {};
      for (const [id, list] of Object.entries(s.turns as Record<string, unknown>)) {
        turns[id] = Array.isArray(list)
          ? list.map((t) => {
              if (kind(t) !== 'object') return t;
              const turn = { ...(t as Record<string, unknown>) };
              for (const k of REMOVED_TURN) delete turn[k];
              return turn;
            })
          : list;
      }
      out.turns = turns;
    }
    return out;
  },
};

function kind(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

/**
 * Keeps every saved field whose type matches the default, uses the default for missing or
 * broken fields, and keeps unknown fields (data from a newer build survives a rollback).
 * A default of null accepts null or an object (e.g. aiConsent).
 */
export function withDefaults<T extends Data>(saved: unknown, defaults: T): T {
  const src: Data = kind(saved) === 'object' ? (saved as Data) : {};
  const out: Data = { ...src };
  for (const key of Object.keys(defaults)) {
    const d = defaults[key];
    const v = src[key];
    const ok = d === null ? v === null || kind(v) === 'object' : kind(v) === kind(d);
    out[key] = ok ? v : d;
  }
  return out as T;
}

/** Upgrades data saved at `fromVersion` step by step, then repairs it against the defaults. */
export function migratePersisted<T extends Data>(saved: unknown, fromVersion: number, defaults: T): T {
  let state: Data = kind(saved) === 'object' ? (saved as Data) : {};
  for (let v = fromVersion; v < STORE_VERSION; v++) {
    const step = STEPS[v];
    if (step) state = step(state);
  }
  return withDefaults(state, defaults);
}
