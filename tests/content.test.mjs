import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  CONTENT_CHANGES,
  CONTENT_VERSION,
  IELTS_LESSON_IDS,
  lessonRenamesSince,
  TALK_LESSON_IDS,
} from '../src/data/content.ts';
import { completeTalk, recordTurn, newProgress, renameLessons } from '../src/lib/progress.ts';

/**
 * Every lesson id ever shipped. Learners' progress is stored under these, so:
 * - a NEW lesson: add its id here;
 * - a RENAMED lesson: keep the old id here and add the rename to CONTENT_CHANGES (src/data/content.ts);
 * - never delete a line.
 */
const PUBLISHED = [
  // IELTS (content version 1)
  'home-1', 'home-2', 'home-p2', 'home-3',
  'edu-1', 'edu-2', 'edu-p2', 'edu-3',
  'work-1', 'work-2', 'work-p2', 'work-3',
  'health-1', 'health-2', 'health-p2', 'health-3',
  'tech-1', 'tech-2', 'tech-p2', 'tech-3',
  'env-1', 'env-2', 'env-p2', 'env-3',
  // Giao tiếp (content version 1)
  'talk-1', 'talk-2', 'food-1', 'food-2', 'shop-1', 'shop-2',
  'move-1', 'move-2', 'day-1', 'day-2', 'feel-1', 'feel-2',
];

const CURRENT = [...IELTS_LESSON_IDS, ...TALK_LESSON_IDS];

test('lesson ids are unique across IELTS and Giao tiếp, and safe to use as keys', () => {
  assert.equal(new Set(CURRENT).size, CURRENT.length);
  for (const id of CURRENT) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, id);
});

test('no published lesson id disappears without a rename (progress would be lost)', () => {
  const renames = lessonRenamesSince(1);
  const current = new Set(CURRENT);
  for (const id of PUBLISHED) {
    const now = renames[id] ?? id;
    assert.ok(current.has(now), `"${id}" is gone: rename it in CONTENT_CHANGES or restore it`);
  }
});

test('every current lesson id is registered as published', () => {
  const published = new Set(PUBLISHED);
  for (const id of CURRENT) assert.ok(published.has(id), `add "${id}" to PUBLISHED in tests/content.test.mjs`);
});

test('content history has one entry per version step', () => {
  for (const v of Object.keys(CONTENT_CHANGES).map(Number)) assert.ok(v >= 1 && v < CONTENT_VERSION, `CONTENT_CHANGES[${v}]`);
});

test('renames chain across versions', () => {
  const history = { 1: { renamed: { 'edu-1': 'edu-practice' } }, 2: { renamed: { 'edu-practice': 'edu-learn', 'env-1': 'env-a' } } };
  assert.deepEqual(lessonRenamesSince(1, history, 3), { 'edu-1': 'edu-learn', 'edu-practice': 'edu-learn', 'env-1': 'env-a' });
  assert.deepEqual(lessonRenamesSince(2, history, 3), { 'edu-practice': 'edu-learn', 'env-1': 'env-a' });
  assert.deepEqual(lessonRenamesSince(3, history, 3), {});
});

const phrase = (p) => ({ phrase: p, meaning: 'm', example: 'e', variations: [] });

test('renaming a lesson keeps its done mark, notebook entry and review cards', () => {
  let p = newProgress('id');
  const turn = { date: '2026-11-15', mode: 'free', attempt: 1, transcript: 't', source: 'ai', natural: 'n', nextStep: 'n', target: 'n', fixes: [], hintsUsed: 0 };
  p = { ...p, ...recordTurn(p, { lessonId: 'edu-1', question: 'q', targetBand: 6.5, nextBand: 6 }, turn, [phrase('learn by doing')], '2026-11-15') };
  p = { ...p, ...completeTalk(p, 'food-1', [phrase('grab a bite')], '2026-11-15') };
  const out = renameLessons(p, { 'edu-1': 'edu-learn', 'food-1': 'food-a' });
  assert.deepEqual(Object.keys(out.completed), ['edu-learn']);
  assert.deepEqual(Object.keys(out.talkDone), ['food-a']);
  assert.equal(out.notes['edu-learn'].lessonId, 'edu-learn');
  assert.deepEqual(out.cards.map((c) => c.id).sort(), ['edu-learn:phrase:learn by doing', 'food-a:phrase:grab a bite']);
  assert.equal(out.xp, p.xp);
});

test('a card already under the new id is not duplicated; "edu-1" never touches "edu-10"', () => {
  const card = (lessonId, box) => ({ id: `${lessonId}:phrase:x`, lessonId, kind: 'phrase', front: 'f', back: 'x', extra: [], box, due: '2026-11-15' });
  const p = { ...newProgress('id'), cards: [card('edu-new', 3), card('edu-1', 1), card('edu-10', 2)] };
  const out = renameLessons(p, { 'edu-1': 'edu-new' });
  assert.deepEqual(out.cards.map((c) => [c.id, c.box]), [['edu-new:phrase:x', 3], ['edu-10:phrase:x', 2]]);
});

test('no renames leaves progress untouched', () => {
  const p = newProgress('id');
  assert.equal(renameLessons(p, {}), p);
});

test('renaming a lesson also moves turns, extras, picked and ideas', () => {
  const p = { ...newProgress('id'), turns: { 'edu-1': [{ attempt: 1 }] }, extras: { 'edu-1': { retry: 1, drill: 2 } }, picked: { 'edu-1': ['a'] }, ideas: { 'edu-1': 'my idea', 'edu-2': 'other' } };
  const out = renameLessons(p, { 'edu-1': 'edu-learn' });
  assert.deepEqual(Object.keys(out.turns), ['edu-learn']);
  assert.deepEqual(out.extras['edu-learn'], { retry: 1, drill: 2 });
  assert.deepEqual(out.picked, { 'edu-learn': ['a'] });
  assert.deepEqual(out.ideas, { 'edu-learn': 'my idea', 'edu-2': 'other' });
});

test('every IELTS lesson has a complete hint guide (G3)', async () => {
  const { UNITS } = await import('../src/data/lessons.ts');
  const lessons = UNITS.flatMap((u) => u.lessons);
  assert.equal(lessons.length, 24);
  for (const l of lessons) {
    const g = l.guide;
    assert.ok(g, `${l.id} has no guide`);
    assert.ok(g.ideas.length >= 3 && g.ideas.length <= 4, `${l.id}: 3-4 ideas`);
    for (const idea of g.ideas) {
      assert.ok(idea.trim().length > 0 && idea.length <= 120, `${l.id}: idea length`);
      assert.ok(idea.endsWith('?'), `${l.id}: idea must end with "?": ${idea}`);
    }
    assert.ok(g.reason.includes('___'), `${l.id}: reason needs a blank`);
    assert.ok(g.example.trim().endsWith('…'), `${l.id}: example must end with "…"`);
  }
});

test('renaming a lesson also moves built and joined sentences', () => {
  const joined = { phrases: ['a', 'b'], relation: 'add', connector: 'and', sentence: 'A, and b.' };
  const p = { ...newProgress('id'), built: { 'edu-1': { a: { patternId: 'p', sentence: 's' } } }, joined: { 'edu-1': joined } };
  const out = renameLessons(p, { 'edu-1': 'edu-learn' });
  assert.deepEqual(Object.keys(out.built), ['edu-learn']);
  assert.deepEqual(out.joined, { 'edu-learn': joined });
});
