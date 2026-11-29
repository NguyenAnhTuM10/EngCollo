import assert from 'node:assert/strict';
import { test } from 'node:test';

import { migratePersisted, STORE_VERSION, withDefaults } from '../src/lib/persist.ts';
import { newProgress } from '../src/lib/progress.ts';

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

test('v1 notes become v2 turns; extras and picked start empty', () => {
  const note = (n) => ({ lessonId: n, mode: 'chunks', date: '2026-11-14', natural: 'nat', nextStep: 'ns', target: 'tg', source: 'ai', fixes: [{ wrong: 'a', right: 'b', why: 'c' }] });
  const old = { notes: { a: note('a'), b: { lessonId: 'b', date: '2026-11-15', natural: 'n2', target: 't2', fixes: [] } } };
  const out = migratePersisted(old, 1, { notes: {}, turns: {}, extras: {}, picked: {} });
  assert.equal(STORE_VERSION, 4);
  assert.deepEqual(Object.keys(out.turns), ['a', 'b']);
  assert.deepEqual(out.turns.a, [
    { date: '2026-11-14', mode: 'chunks', attempt: 1, transcript: '', source: 'ai', natural: 'nat', nextStep: 'ns', target: 'tg', fixes: old.notes.a.fixes, hintsUsed: 0 },
  ]);
  assert.deepEqual(out.turns.b[0], { date: '2026-11-15', mode: 'free', attempt: 1, transcript: '', source: 'sample', natural: 'n2', nextStep: 't2', target: 't2', fixes: [], hintsUsed: 0 });
  assert.deepEqual(out.extras, {});
  assert.deepEqual(out.picked, {});
});

test('broken v1 data migrates to v2 without throwing', () => {
  const d = { notes: {}, turns: {}, extras: {}, picked: {} };
  assert.deepEqual(migratePersisted({ notes: 'x' }, 1, d).turns, {});
  const out = migratePersisted({ notes: { a: { lessonId: 'a' }, b: null } }, 1, d);
  assert.deepEqual(Object.keys(out.turns), ['a']);
  assert.deepEqual(out.turns.a[0].fixes, []);
});

test('v2 data gets empty idea notes and keeps turns, extras and picked', () => {
  const v2 = { turns: { a: [{ attempt: 1 }] }, extras: { a: { retry: 1, drill: 0 } }, picked: { a: ['x'] } };
  const out = migratePersisted(v2, 2, { turns: {}, extras: {}, picked: {}, ideas: {} });
  assert.deepEqual(out.ideas, {});
  assert.deepEqual(out.turns, v2.turns);
  assert.deepEqual(out.extras, v2.extras);
  assert.deepEqual(out.picked, v2.picked);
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

test('data saved before built sentences existed (version 3) gets an empty `built`, nothing else changes', () => {
  const v3 = { turns: { a: [] }, extras: {}, picked: { a: ['x'] }, ideas: { a: 'idea' } };
  const out = migratePersisted(v3, 3, { turns: {}, extras: {}, picked: {}, ideas: {}, built: {} });
  assert.deepEqual(out.built, {});
  assert.deepEqual(out.picked, { a: ['x'] });
  assert.deepEqual(withDefaults({ built: 'broken' }, { built: {} }).built, {});
  assert.deepEqual(withDefaults({ built: { a: { x: { patternId: 'p', sentence: 's' } } } }, { built: {} }).built.a.x.sentence, 's');
});

test('data saved at version 3 without `joined` gets an empty `joined`', () => {
  const v3 = { built: { a: { x: { patternId: 'p', sentence: 's' } } } };
  const out = migratePersisted(v3, 3, { built: {}, joined: {} });
  assert.deepEqual(out.joined, {});
  assert.equal(out.built.a.x.sentence, 's');
  assert.deepEqual(withDefaults({ joined: 'broken' }, { joined: {} }).joined, {});
  const j = { phrases: ['a', 'b'], relation: 'add', connector: 'and', sentence: 's' };
  assert.deepEqual(withDefaults({ joined: { a: j } }, { joined: {} }).joined.a, j);
});

test('P5a fills missing phrase progress in previously saved data', () => {
  const out = withDefaults({ xp: 42 }, newProgress('id'));
  assert.deepEqual(out.learned, []);
  assert.deepEqual(out.phraseLevels, {});
  assert.equal(out.xp, 42);
});
