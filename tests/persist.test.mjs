import assert from 'node:assert/strict';
import { test } from 'node:test';

import { migratePersisted, STORE_VERSION, withDefaults } from '../src/lib/persist.ts';

const defaults = {
  onboarded: false,
  level: 'l5',
  xp: 0,
  activeDays: [],
  completed: {},
  cards: [],
  aiConsent: null,
};

// Fields added by the 1 → 2 step; the older tests below do not care about them.
const withoutV2 = ({ turns: _t, extras: _e, picked: _p, ideas: _i, theme: _th, ...rest }) => rest;

test('data saved before versioning (v0) keeps all progress', () => {
  const v0 = {
    onboarded: true,
    level: 'l6',
    xp: 120,
    activeDays: ['2026-11-14'],
    completed: { 'hometown-p1': '2026-11-14' },
    cards: [{ id: 'a', box: 2 }],
    aiConsent: { status: 'granted', at: '2026-11-14T00:00:00Z', version: 1 },
  };
  assert.deepEqual(withoutV2(migratePersisted(v0, 0, defaults)), v0);
});

test('fields added in a later build get their defaults', () => {
  const out = migratePersisted({ onboarded: true, xp: 40 }, 0, defaults);
  assert.equal(out.xp, 40);
  assert.equal(out.onboarded, true);
  assert.deepEqual(out.cards, []);
  assert.equal(out.aiConsent, null);
});

test('broken fields fall back to defaults instead of crashing the app', () => {
  const out = withDefaults({ xp: 'lots', cards: {}, activeDays: null, aiConsent: 'yes' }, defaults);
  assert.equal(out.xp, 0);
  assert.deepEqual(out.cards, []);
  assert.deepEqual(out.activeDays, []);
  assert.equal(out.aiConsent, null);
});

test('nothing saved, or garbage, gives a fresh state', () => {
  assert.deepEqual(withoutV2(migratePersisted(undefined, 0, defaults)), defaults);
  assert.deepEqual(withoutV2(migratePersisted('oops', 0, defaults)), defaults);
});

test('fields from a newer build survive a rollback', () => {
  const out = migratePersisted({ xp: 5, userId: 'u1' }, STORE_VERSION + 1, defaults);
  assert.equal(out.userId, 'u1');
  assert.equal(out.xp, 5);
});

test('v1 notes become v2 turns; extras start empty', () => {
  const note = (n) => ({ lessonId: n, mode: 'chunks', date: '2026-11-14', natural: 'nat', nextStep: 'ns', target: 'tg', source: 'ai', fixes: [{ wrong: 'a', right: 'b', why: 'c' }] });
  const old = { notes: { a: note('a'), b: { lessonId: 'b', date: '2026-11-15', natural: 'n2', target: 't2', fixes: [] } } };
  const out = migratePersisted(old, 1, { notes: {}, turns: {}, extras: {} });
  assert.equal(STORE_VERSION, 5);
  assert.deepEqual(Object.keys(out.turns), ['a', 'b']);
  assert.deepEqual(out.turns.a, [
    { date: '2026-11-14', mode: 'chunks', attempt: 1, transcript: '', source: 'ai', natural: 'nat', nextStep: 'ns', target: 'tg', fixes: old.notes.a.fixes, hintsUsed: 0 },
  ]);
  assert.deepEqual(out.turns.b[0], { date: '2026-11-15', mode: 'free', attempt: 1, transcript: '', source: 'sample', natural: 'n2', nextStep: 't2', target: 't2', fixes: [], hintsUsed: 0 });
  assert.deepEqual(out.extras, {});
  assert.equal('picked' in out, false);
});

test('broken v1 data migrates to v2 without throwing', () => {
  const d = { notes: {}, turns: {}, extras: {} };
  assert.deepEqual(migratePersisted({ notes: 'x' }, 1, d).turns, {});
  const out = migratePersisted({ notes: { a: { lessonId: 'a' }, b: null } }, 1, d);
  assert.deepEqual(Object.keys(out.turns), ['a']);
  assert.deepEqual(out.turns.a[0].fixes, []);
});

test('v2 data gets empty idea notes and keeps turns and extras', () => {
  const v2 = { turns: { a: [{ attempt: 1 }] }, extras: { a: { retry: 1, drill: 0 } } };
  const out = migratePersisted(v2, 2, { turns: {}, extras: {}, ideas: {} });
  assert.deepEqual(out.ideas, {});
  assert.deepEqual(out.turns, v2.turns);
  assert.deepEqual(out.extras, v2.extras);
});

test('idea notes saved as a string are replaced by an empty record', () => {
  const out = migratePersisted({ ideas: 'oops' }, 2, { ideas: {} });
  assert.deepEqual(out.ideas, {});
  assert.deepEqual(migratePersisted({ ideas: { a: 'x' } }, 2, { ideas: {} }).ideas, { a: 'x' });
});

test('v3 data keeps the look it had: Sương sớm; a valid theme is kept, a broken one repaired', () => {
  const d = { theme: 'bien-sau' };
  assert.equal(migratePersisted({ xp: 5 }, 3, d).theme, 'suong-som');
  assert.equal(migratePersisted({ theme: 'ho-bang' }, 3, d).theme, 'ho-bang');
  assert.equal(migratePersisted({ theme: 'dark' }, 3, d).theme, 'suong-som');
  assert.equal(migratePersisted({ xp: 5 }, 0, d).theme, 'suong-som');
  // already at the current version: untouched; no saved data at all: the default from newProgress
  assert.equal(withDefaults({ xp: 1 }, d).theme, 'bien-sau');
});

test('v4 data loses the chunks-path fields and keeps everything else', () => {
  const v4 = {
    built: { a: { x: { patternId: 'p', sentence: 's' } } },
    joined: { a: { phrases: ['a', 'b'], relation: 'add', connector: 'and', sentence: 's' } },
    phraseLevels: { x: 2 },
    learned: ['x'],
    picked: { a: ['x'] },
    extras: {
      'home-1': {
        retry: 1,
        drill: 2,
        expansion: { count: 1 },
        reframe: { count: 1 },
        phraseSample: { count: 1, lastRunId: 'r' },
        freeBuild: { count: 1, lastRunId: 'r' },
      },
    },
    turns: {
      'home-1': [
        {
          date: '2026-11-30',
          mode: 'chunks',
          transcript: 'I like it',
          natural: 'I like it a lot',
          support: 'keywords',
          builtPhrases: [{ phrase: 'x', built: { patternId: 'p', sentence: 's' } }],
          chosenPhrases: ['x'],
        },
      ],
    },
    cards: [{ id: 'c', box: 2 }],
    notes: { a: { lessonId: 'a' } },
    giot: { a: { chosen: ['o1'], repeats: [] } },
    xp: 90,
  };
  const out = migratePersisted(structuredClone(v4), 4, { cards: [], notes: {}, giot: {}, xp: 0, turns: {}, extras: {} });
  for (const k of ['built', 'joined', 'phraseLevels', 'learned', 'picked']) assert.equal(k in out, false, k);
  assert.deepEqual(out.extras['home-1'], { retry: 1, drill: 2 });
  assert.deepEqual(out.turns['home-1'], [
    { date: '2026-11-30', mode: 'chunks', transcript: 'I like it', natural: 'I like it a lot' },
  ]);
  assert.deepEqual(out.cards, v4.cards);
  assert.deepEqual(out.notes, v4.notes);
  assert.deepEqual(out.giot, v4.giot);
  assert.equal(out.xp, 90);
});
