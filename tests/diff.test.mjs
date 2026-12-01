import assert from 'node:assert/strict';
import { test } from 'node:test';

import { compareRepeat } from '../src/lib/diff.ts';

const hometown = 'My hometown has a peaceful atmosphere.';
const cases = [
  {
    id: 'E-D1',
    target: hometown,
    said: 'my hometown has a peaceful atmosphere',
    expected: { complete: true, matched: 6, gaps: [], extra: [] },
  },
  {
    id: 'E-D2',
    target: hometown,
    said: 'my hometown has peaceful',
    flags: [true, true, true, false, true, false],
    expected: { gaps: ['a', 'atmosphere'] },
  },
  {
    id: 'E-D3',
    target: "I'm from Da Nang.",
    said: 'I am from da nang',
    expected: { complete: true },
  },
  {
    id: 'E-D4',
    target: 'I like going for a walk in the morning.',
    said: 'in the morning I like going for a walk',
    expected: { matched: 6, gaps: ['in the morning'] },
  },
  {
    id: 'E-D5',
    target: hometown,
    said: 'uh my hometown um has a really peaceful atmosphere',
    expected: { complete: true, extra: ['uh', 'um', 'really'] },
  },
  {
    id: 'E-D6',
    target: 'It has a peaceful atmosphere.',
    said: '',
    expected: { matched: 0, gaps: ['It has a peaceful atmosphere'] },
  },
  {
    id: 'E-D7',
    target: 'People there are a close-knit community.',
    said: 'people there are a close knit community',
    expected: { complete: true },
    word: { index: 4, text: 'close-knit', ok: true },
  },
  {
    id: 'E-D8 numbers',
    target: 'I have two brothers.',
    said: 'I have 2 brothers',
    expected: { complete: true },
  },
  {
    id: 'E-D8 articles',
    target: 'a peaceful atmosphere',
    said: 'the peaceful atmosphere',
    expected: { complete: true },
  },
];

for (const { id, target, said, expected, flags, word } of cases) {
  test(id, () => {
    const result = compareRepeat(target, said);
    for (const [key, value] of Object.entries(expected)) {
      assert.deepEqual(result[key], value, key);
    }
    if (flags) assert.deepEqual(result.words.map(({ ok }) => ok), flags);
    if (word) assert.deepEqual(result.words[word.index], { text: word.text, ok: word.ok });
  });
}

test('target text and counts are consistent for every example and mixed whitespace', () => {
  for (const { target, said } of [...cases, { target: '  My\t Home,\n ', said: 'home' }]) {
    const { words, matched, total, complete } = compareRepeat(target, said);
    assert.equal(words.map(({ text }) => text).join(' '), target.trim().replace(/\s+/g, ' '));
    assert.equal(words.length, total);
    assert.equal(matched + words.filter(({ ok }) => !ok).length, total);
    assert.equal(complete, matched === total);
  }
});

test('expands curly contractions on both sides and equates cannot with can not', () => {
  const result = compareRepeat('“It’s true I can’t go and I will not.”', "It is true I cannot go and I won’t");
  assert.equal(result.complete, true);
  assert.deepEqual(result.extra, []);
});

test('requires all tokens of a contraction or hyphenated word to match', () => {
  const result = compareRepeat('I’m close-knit.', 'I knit');
  assert.deepEqual(result.words, [{ text: 'I’m', ok: false }, { text: 'close-knit.', ok: false }]);
  assert.equal(result.matched, 0);
  assert.deepEqual(result.extra, []);
});

test('gap text keeps apostrophes and hyphens inside words', () => {
  const r = compareRepeat("I'm from a close-knit town.", 'from a town');
  assert.deepEqual(r.gaps, ["I'm", 'close-knit']);
});

test('prefers the earliest target token across equally long alignments', () => {
  const result = compareRepeat('red blue red', 'blue red blue');
  assert.deepEqual(result.words.map(({ ok }) => ok), [true, true, false]);
  assert.deepEqual(result.gaps, ['red']);
  assert.deepEqual(result.extra, ['blue']);
});

test('returns unmatched spoken tokens in order after normalization', () => {
  const result = compareRepeat('go', '“AN” Twenty, I’m GO zero');
  assert.deepEqual(result.extra, ['an', '20', 'i', 'am', '0']);
});

test('treats punctuation-only target chunks as already matched', () => {
  const result = compareRepeat('  ...  ', 'um');
  assert.deepEqual(result, {
    words: [{ text: '...', ok: true }], total: 1, matched: 1, complete: true, gaps: [], extra: ['um'],
  });
  assert.deepEqual(compareRepeat('  ', ''), {
    words: [], total: 0, matched: 0, complete: true, gaps: [], extra: [],
  });
});
