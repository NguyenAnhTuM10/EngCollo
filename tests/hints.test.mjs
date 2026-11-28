import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hintedPhrasesUsed, nextHint } from '../src/lib/hints.ts';

const guide = {
  ideas: ['Ngoài việc mua quà, bạn còn làm gì để bố mẹ vui?', 'Bạn hay làm gì cùng bố mẹ?'],
  reason: 'I try to ___ because I want to ___.',
  example: 'For example, the last time I…',
};
const candidates = [
  { phrase: 'do well at school', meaning: 'học tốt ở trường' },
  { phrase: 'make my parents proud', meaning: 'làm bố mẹ tự hào' },
];
const base = { part: 1, learnerLevel: 'l5', guide, ideasNote: '', candidates, ideasShown: 0 };
const said1 = 'I rarely buy gifts for my parents';
const said2 = 'I rarely buy gifts for my parents. I try to do well at school because I want to make them proud.';

test('E1-1: level 1 gives the first idea question', () => {
  const h = nextHint({ ...base, level: 1, transcript: said1 });
  assert.deepEqual(h, { level: 1, kind: 'idea', text: 'Ngoài việc mua quà, bạn còn làm gì để bố mẹ vui?', fromNotes: false });
});

test('E1-2: level 2 gives the two phrases with meanings', () => {
  const h = nextHint({ ...base, level: 2, transcript: said1 });
  assert.deepEqual(h, { level: 2, kind: 'phrases', phrases: candidates });
});

test('E1-3: level 3 gives the reason frame when no reason yet', () => {
  const h = nextHint({ ...base, level: 3, transcript: said1 });
  assert.deepEqual(h, { level: 3, kind: 'frame', text: 'I try to ___ because I want to ___.' });
});

test('E1-4: level 3 gives the example frame once point and reason are there', () => {
  const h = nextHint({ ...base, level: 3, transcript: said2 });
  assert.deepEqual(h, { level: 3, kind: 'frame', text: 'For example, the last time I…' });
});

test('level 1 starts with the learner note, then the ideas', () => {
  const a = nextHint({ ...base, level: 1, transcript: '', ideasNote: '  cho mẹ tiền  ' });
  assert.deepEqual(a, { level: 1, kind: 'idea', text: 'Ý bạn đã ghi: cho mẹ tiền', fromNotes: true });
  const b = nextHint({ ...base, level: 1, transcript: '', ideasNote: 'cho mẹ tiền', ideasShown: 1 });
  assert.equal(b.text, guide.ideas[0]);
  assert.equal(b.fromNotes, false);
  const c = nextHint({ ...base, level: 1, transcript: '', ideasNote: 'x', ideasShown: 2 });
  assert.equal(c.text, guide.ideas[1]);
});

test('level 1 is empty when every idea was shown', () => {
  assert.deepEqual(nextHint({ ...base, level: 1, transcript: '', ideasShown: 2 }), { level: 1, kind: 'empty' });
  assert.deepEqual(nextHint({ ...base, level: 1, transcript: '', ideasNote: 'x', ideasShown: 3 }), { level: 1, kind: 'empty' });
});

test('level 2 skips phrases already said, moves on to the next candidate, then empties', () => {
  const three = [...candidates, { phrase: 'get good grades', meaning: 'đạt điểm cao' }];
  const one = nextHint({ ...base, candidates: three, level: 2, transcript: 'I do well at school.' });
  assert.deepEqual(one.phrases.map((p) => p.phrase), ['make my parents proud', 'get good grades']);
  const both = nextHint({ ...base, candidates: three, level: 2, transcript: 'I do well at school and make my parents proud.' });
  assert.deepEqual(both.phrases.map((p) => p.phrase), ['get good grades']);
  assert.deepEqual(nextHint({ ...base, level: 2, transcript: 'I do well at school and make my parents proud.' }), { level: 2, kind: 'empty' });
});

test('level 2 has no duplicates', () => {
  const dup = [candidates[0], candidates[0], candidates[1]];
  const h = nextHint({ ...base, candidates: dup, level: 2, transcript: '' });
  assert.deepEqual(h.phrases.map((p) => p.phrase), ['do well at school', 'make my parents proud']);
});

test('level 3 is empty when the frame is complete', () => {
  const full = said2 + ' For example, last week I got a good grade.';
  assert.deepEqual(nextHint({ ...base, level: 3, transcript: full }), { level: 3, kind: 'empty' });
});

test('Part 2: no feeling word gives the feeling frame', () => {
  const long = ('I want to talk about a park near my house. It is in the centre of the city and it has many old trees and a lake. I go there about two years ago with my friends every Sunday and we walk around the lake and talk about school and many other things for a long time. ').repeat(2).trim();
  const h = nextHint({ ...base, part: 2, level: 3, transcript: long, guide: { ...guide, reason: 'I felt really ___ because ___.' } });
  assert.deepEqual(h, { level: 3, kind: 'frame', text: 'I felt really ___ because ___.' });
});

test('Part 2: short talk without details gives the example frame', () => {
  const h = nextHint({ ...base, part: 2, level: 3, transcript: 'I want to talk about a park.' });
  assert.equal(h.text, guide.example);
});

test('level 3 asks for the other side in Part 3 at l6', () => {
  const t = 'I think technology is good because it saves time. For example, last week I booked a ticket online.';
  const h = nextHint({ ...base, part: 3, learnerLevel: 'l6', level: 3, transcript: t });
  assert.deepEqual(h, { level: 3, kind: 'frame', text: 'Having said that, ___.' });
});

test('hintedPhrasesUsed: said after being shown counts; said before or never does not', () => {
  const shown = [
    { phrase: 'do well at school', transcriptAtShow: 'I rarely buy gifts.' },
    { phrase: 'make my parents proud', transcriptAtShow: 'I want to make my parents proud.' },
    { phrase: 'get good grades', transcriptAtShow: 'I rarely buy gifts.' },
    { phrase: 'do well at school', transcriptAtShow: 'I rarely buy gifts.' },
  ];
  const final = 'I rarely buy gifts. I try to do well at school. I want to make my parents proud.';
  assert.deepEqual(hintedPhrasesUsed(shown, final), ['do well at school']);
});

test('shouldNudge: no nudge before 4 s, nudge at 4 s, only once per silent stretch', async () => {
  const { shouldNudge, NUDGE_AFTER_MS } = await import('../src/lib/hints.ts');
  assert.equal(NUDGE_AFTER_MS, 4000);
  assert.equal(shouldNudge(1000, 4999, false), false);
  assert.equal(shouldNudge(1000, 5000, false), true);
  assert.equal(shouldNudge(1000, 9000, false), true);
  // Already nudged in this stretch: not again until new activity.
  assert.equal(shouldNudge(1000, 9000, true), false);
  // New activity resets the flag (the caller passes false) and the clock: no nudge right away, then again after 4 s.
  assert.equal(shouldNudge(9000, 10000, false), false);
  assert.equal(shouldNudge(9000, 13000, false), true);
});
