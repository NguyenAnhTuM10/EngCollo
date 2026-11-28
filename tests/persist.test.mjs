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
  assert.deepEqual(migratePersisted(v0, 0, defaults), v0);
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
  assert.deepEqual(migratePersisted(undefined, 0, defaults), defaults);
  assert.deepEqual(migratePersisted('oops', 0, defaults), defaults);
});

test('fields from a newer build survive a rollback', () => {
  const out = migratePersisted({ xp: 5, userId: 'u1' }, STORE_VERSION + 1, defaults);
  assert.equal(out.userId, 'u1');
  assert.equal(out.xp, 5);
});
