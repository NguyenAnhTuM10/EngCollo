import assert from 'node:assert/strict';
import { test } from 'node:test';

import { giotFor } from '../src/data/giot.ts';
import { findOption, ideaPage, keywordTray, phrasesOf, sampleScore } from '../src/lib/giot.ts';

function fakeIdea(id, options = []) {
  return {
    id,
    vi: `Ý ${id}`,
    ask: `Hỏi ${id}?`,
    en: `Simple ${id}.`,
    options,
  };
}

function fakeOption(id, phrase, keywords) {
  return {
    id,
    vi: `Chọn ${id}`,
    en: `Sentence with ${phrase}.`,
    phrase,
    keywords,
  };
}

const fiveIdeaLesson = {
  ask: 'Bạn muốn kể gì?',
  ideas: [
    fakeIdea('a', [
      fakeOption('a1', 'be famous for', ['Peaceful', 'morning', 'walk']),
      fakeOption('a2', 'a peaceful atmosphere', ['peaceful', 'River', 'breeze']),
      fakeOption('a3', 'local specialities', ['street food', 'night market']),
    ]),
    fakeIdea('b', [
      fakeOption('b1', 'be famous for', ['RIVER', 'bridge', 'lanterns', 'sunset']),
      fakeOption('b2', 'a peaceful atmosphere', ['garden', 'birds', 'quiet']),
      fakeOption('b3', 'local specialities', ['noodles', 'fresh']),
    ]),
    fakeIdea('c'),
    fakeIdea('d'),
    fakeIdea('e'),
  ],
  samples: [],
};

test('ideaPage rotates through 5 ideas with size 4 and treats negative pages as 0', () => {
  assert.deepEqual(ideaPage(fiveIdeaLesson, 0).map((i) => i.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(ideaPage(fiveIdeaLesson, 1).map((i) => i.id), ['e', 'a', 'b', 'c']);
  assert.deepEqual(ideaPage(fiveIdeaLesson, 2).map((i) => i.id), ['d', 'e', 'a', 'b']);
  assert.deepEqual(ideaPage(fiveIdeaLesson, -1).map((i) => i.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(ideaPage(fiveIdeaLesson, -5).map((i) => i.id), ['a', 'b', 'c', 'd']);
});

test('ideaPage returns the whole list on every page when n <= size', () => {
  const threeIdeas = { ...fiveIdeaLesson, ideas: fiveIdeaLesson.ideas.slice(0, 3) };
  for (const page of [-2, 0, 1, 2, 5]) {
    assert.deepEqual(ideaPage(threeIdeas, page, 4).map((i) => i.id), ['a', 'b', 'c']);
  }
  const fourIdeas = { ...fiveIdeaLesson, ideas: fiveIdeaLesson.ideas.slice(0, 4) };
  for (const page of [0, 1, 3]) {
    assert.deepEqual(ideaPage(fourIdeas, page, 4).map((i) => i.id), ['a', 'b', 'c', 'd']);
  }
});

test('ideaPage works with real home-1 data (5 ideas)', () => {
  const home1 = giotFor('home-1');
  assert.ok(home1, 'home-1 must exist in giot.json');
  assert.equal(home1.ideas.length, 5);
  assert.deepEqual(
    ideaPage(home1, 0).map((i) => i.id),
    ['quiet', 'near-sea', 'lots-of-food', 'green-countryside'],
  );
  assert.deepEqual(
    ideaPage(home1, 1).map((i) => i.id),
    ['busy-town', 'quiet', 'near-sea', 'lots-of-food'],
  );
  assert.deepEqual(
    ideaPage(home1, 2).map((i) => i.id),
    ['green-countryside', 'busy-town', 'quiet', 'near-sea'],
  );
  assert.deepEqual(
    ideaPage(home1, -1).map((i) => i.id),
    ['quiet', 'near-sea', 'lots-of-food', 'green-countryside'],
  );
});

test('findOption resolves parent idea and option, or undefined for unknown ids', () => {
  const found = findOption(fiveIdeaLesson, 'b1');
  assert.ok(found);
  assert.equal(found.idea.id, 'b');
  assert.equal(found.option.id, 'b1');
  assert.equal(findOption(fiveIdeaLesson, 'no-such-option'), undefined);

  const home1 = giotFor('home-1');
  const real = findOption(home1, 'morning-walk');
  assert.ok(real);
  assert.equal(real.idea.id, 'quiet');
  assert.equal(real.option.phrase, 'a peaceful atmosphere');
  assert.equal(findOption(home1, 'unknown'), undefined);
});

test('keywordTray keeps chosen order, deduplicates case-insensitively keeping first, caps at 8, ignores unknown ids', () => {
  // a1: ['Peaceful', 'morning', 'walk'] (3)
  // a2: ['peaceful' (dup), 'River', 'breeze'] (5)
  // b1: ['RIVER' (dup), 'bridge', 'lanterns', 'sunset'] (8)
  // b2: ignored because cap of 8 is reached
  assert.deepEqual(
    keywordTray(fiveIdeaLesson, ['a1', 'missing', 'a2', 'b1', 'b2']),
    ['Peaceful', 'morning', 'walk', 'River', 'breeze', 'bridge', 'lanterns', 'sunset'],
  );
  assert.deepEqual(keywordTray(fiveIdeaLesson, ['missing']), []);
  assert.deepEqual(keywordTray(fiveIdeaLesson, []), []);
});

test('phrasesOf keeps chosen order, deduplicates, and ignores unknown ids', () => {
  assert.deepEqual(
    phrasesOf(fiveIdeaLesson, ['a1', 'missing', 'b1', 'a2', 'a3', 'b2']),
    ['be famous for', 'a peaceful atmosphere', 'local specialities'],
  );
  assert.deepEqual(phrasesOf(fiveIdeaLesson, ['missing']), []);
});

test('keywordTray and phrasesOf work with real home-1 data', () => {
  const home1 = giotFor('home-1');
  const chosen = ['morning-walk', 'unknown', 'beach-breeze', 'fresh-seafood', 'old-history'];
  // morning-walk: ['peaceful atmosphere', 'walk', 'morning']
  // beach-breeze: ['on the coast', 'beach', 'peaceful atmosphere' (dup)]
  // fresh-seafood: ['near the sea', 'famous for', 'fresh seafood'] -> 8 keywords total
  // old-history: dropped at cap 8
  assert.deepEqual(keywordTray(home1, chosen), [
    'peaceful atmosphere',
    'walk',
    'morning',
    'on the coast',
    'beach',
    'near the sea',
    'famous for',
    'fresh seafood',
  ]);
  assert.deepEqual(phrasesOf(home1, chosen), [
    'a peaceful atmosphere',
    'be famous for',
  ]);
});

test('sampleScore: all complete, gaps, unattempted and larger count', () => {
  const ok = { words: [], total: 4, matched: 4, complete: true, gaps: [], extra: [] };
  const part = { words: [], total: 4, matched: 2, complete: false, gaps: ['atmosphere', 'x'], extra: [] };
  const noText = { words: [], total: 4, matched: 2, complete: false, gaps: [], extra: [] };
  assert.deepEqual(sampleScore([ok, ok, ok], 3), { complete: 3, total: 3, gaps: [null, null, null] });
  assert.deepEqual(sampleScore([ok, part, undefined], 3), { complete: 1, total: 3, gaps: [null, 'atmosphere', null] });
  assert.deepEqual(sampleScore([noText, null], 2), { complete: 0, total: 2, gaps: ['', null] });
  assert.deepEqual(sampleScore([ok], 5), { complete: 1, total: 5, gaps: [null, null, null, null, null] });
});
