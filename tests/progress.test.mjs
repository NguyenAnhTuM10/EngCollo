import assert from 'node:assert/strict';
import { test } from 'node:test';

import { completeLesson, completeTalk, newProgress, rateCard } from '../src/lib/progress.ts';
import { createLocalProgressRepository, PROGRESS_KEY } from '../src/repositories/progress.repository.ts';

const phrase = (p) => ({ phrase: p, meaning: `nghĩa ${p}`, example: `I ${p}.`, variations: [] });
const note = (lessonId, phrases, fixes = []) => ({ lessonId, collocations: phrases.map(phrase), fixes });

test('finishing a lesson saves the note, marks the day, adds cards and XP', () => {
  const p = newProgress('id');
  const out = completeLesson(p, note('l1', ['make friends'], [{ wrong: 'make a party', right: 'have a party', why: 'x' }]), '2026-11-15');
  assert.equal(out.completed.l1, '2026-11-15');
  assert.deepEqual(out.activeDays, ['2026-11-15']);
  assert.deepEqual(out.cards.map((c) => c.id), ['l1:phrase:make friends', 'l1:fix:make a party']);
  assert.ok(out.xp > p.xp);
});

test('redoing a lesson keeps the progress of cards already in the deck', () => {
  let p = { ...newProgress('id'), ...completeLesson(newProgress('id'), note('l1', ['make friends']), '2026-11-15') };
  p = { ...p, ...rateCard(p, 'l1:phrase:make friends', true, '2026-11-15') };
  const box = p.cards[0].box;
  p = { ...p, ...completeLesson(p, note('l1', ['make friends', 'catch up']), '2026-11-16') };
  assert.equal(p.cards.length, 2);
  assert.equal(p.cards[0].box, box);
  assert.deepEqual(p.activeDays, ['2026-11-15', '2026-11-16']);
});

test('a conversation lesson adds its phrases once', () => {
  const p = newProgress('id');
  const once = { ...p, ...completeTalk(p, 't1', [phrase('grab a coffee')], '2026-11-15') };
  const twice = { ...once, ...completeTalk(once, 't1', [phrase('grab a coffee')], '2026-11-15') };
  assert.equal(twice.cards.length, 1);
  assert.equal(twice.talkDone.t1, '2026-11-15');
});

function fakeStore(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

test('local repository reads the format older builds wrote, under the same key', async () => {
  const old = { state: { xp: 7 }, version: 0 };
  const repo = createLocalProgressRepository(fakeStore({ [PROGRESS_KEY]: JSON.stringify(old) }));
  assert.deepEqual(await repo.load(), old);
});

test('local repository saves, clears, and survives corrupt data', async () => {
  const store = fakeStore({ [PROGRESS_KEY]: '{not json' });
  const repo = createLocalProgressRepository(store);
  assert.equal(await repo.load(), null);
  await repo.save({ state: newProgress('id'), version: 1 });
  assert.equal((await repo.load()).state.userId, 'id');
  await repo.clear();
  assert.equal(await repo.load(), null);
});
