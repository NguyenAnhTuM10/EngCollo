import assert from 'node:assert/strict';
import { test } from 'node:test';

import { suggestExtras } from '../src/lib/extras.ts';

const base = { part: 1, level: 'l5', transcript: '', chosen: [], correctionPhrases: [], hintPhrases: [] };

test('E7-1: a correction phrase the learner did not say becomes the goal', () => {
  const out = suggestExtras({
    ...base,
    transcript: 'I rarely buy gift for my parent. I think study good is the best gift for them.',
    correctionPhrases: ['do well at school', 'make someone proud'],
  });
  assert.deepEqual(out, { retryGoal: 'Thử dùng do well at school', stuck: [] });
});

test('E7-2: a chosen phrase not said is stuck and the goal', () => {
  const out = suggestExtras({
    ...base,
    transcript: 'I rarely buy gifts for my parents. I try to do well at school.',
    chosen: ['do well at school', 'make my parents proud'],
  });
  assert.deepEqual(out.stuck, ['make my parents proud']);
  assert.equal(out.retryGoal, 'Thử dùng make my parents proud');
});

test('E7-3: no reason yet asks for a reason', () => {
  const out = suggestExtras({ ...base, transcript: 'I rarely buy gifts for my parents.' });
  assert.equal(out.retryGoal, 'Thêm lý do với because…');
});

test('E7-4: reason but no example asks for an example', () => {
  const out = suggestExtras({ ...base, transcript: 'I rarely buy gifts for my parents because I want to make them proud.' });
  assert.equal(out.retryGoal, 'Thêm ví dụ: For example, the last time I…');
});

test('hint phrases come after unsaid chosen phrases, without duplicates', () => {
  const out = suggestExtras({
    ...base,
    transcript: 'I try to do well at school.',
    chosen: ['do well at school', 'make my parents proud'],
    hintPhrases: ['make my parents proud', 'cheer them up'],
  });
  assert.deepEqual(out.stuck, ['make my parents proud', 'cheer them up']);
});

test('a complete answer gets the fallback goal', () => {
  const out = suggestExtras({
    ...base,
    transcript: 'Yes I do, because it is fun. For example, last week I played with my friends at the park.',
  });
  assert.equal(out.retryGoal, 'Nói trôi hơn một chút và thêm một chi tiết của bạn.');
});

// ---- compareTurns (K-01 after "Nói lại") ----
import { compareTurns } from '../src/lib/extras.ts';
import { usesPhrase } from '../src/lib/offline.ts';

test('compareTurns: a reason and a phrase gained, longer text', () => {
  const out = compareTurns({
    part: 1,
    level: 'l5',
    before: 'I rarely buy gifts for my parents.',
    now: 'I rarely buy gifts for my parents because I want to make them proud.',
    phrases: ['make someone proud'],
  });
  assert.equal(usesPhrase('because I want to make them proud.', 'make someone proud'), true);
  assert.deepEqual(out, { gainedPhrases: ['make someone proud'], gainedParts: ['Lý do'], wordDelta: 7 });
});

test('compareTurns: nothing gained', () => {
  const t = 'I rarely buy gifts for my parents because I want to make them proud.';
  assert.deepEqual(compareTurns({ part: 1, level: 'l5', before: t, now: t, phrases: ['make someone proud'] }), {
    gainedPhrases: [],
    gainedParts: [],
    wordDelta: 0,
  });
});

test('compareTurns: a shorter turn gives a negative wordDelta and no gains', () => {
  const out = compareTurns({
    part: 1,
    level: 'l5',
    before: 'I rarely buy gifts for my parents because I want to make them proud.',
    now: 'I rarely buy gifts for my parents because I want to make them proud, yes',
    phrases: [],
  });
  assert.equal(out.wordDelta, 1);
  const shorter = compareTurns({ part: 1, level: 'l5', before: 'I like it very much indeed.', now: 'I like it.', phrases: [] });
  assert.equal(shorter.wordDelta, -3);
  assert.deepEqual(shorter.gainedParts, []);
});
