import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BANDS, FIX_CATEGORY_IDS, isFeedbackResponse, LEVEL_IDS } from '../shared/api.ts';
import { BANDS as APP_BANDS, LEVELS } from '../src/lib/logic.ts';
import { FIX_CATEGORIES } from '../src/lib/types.ts';

const correction = {
  praise: 'Tốt lắm',
  natural: 'I like it.',
  nextStep: 'I really like it.',
  target: 'I am really into it.',
  fixes: [{ wrong: 'I like very much', right: 'I like it very much', why: 'Thiếu tân ngữ', category: 'word_order' }],
};
const answer = {
  ...correction,
  collocations: [{ fromYou: '', phrase: 'be into', meaning: 'thích', example: 'I am into music.', variations: ['I love music.'] }],
  quiz: { sentence: 'I am ____ music.', options: ['into', 'in', 'on'], answerIndex: 0, explain: 'be into' },
  builder: { a: 'I like music.', b: 'It relaxes me.', connector: 'because', hint: 'A because B' },
};

test('well-formed responses pass for each kind', () => {
  assert.equal(isFeedbackResponse('answer', answer), true);
  assert.equal(isFeedbackResponse('combine', correction), true);
  assert.equal(isFeedbackResponse('recall', { ...correction, usedPhrases: ['be into'] }), true);
});

test('broken or foreign responses are rejected, so the app falls back to samples', () => {
  assert.equal(isFeedbackResponse('answer', correction), false); // no collocations / quiz / builder
  assert.equal(isFeedbackResponse('recall', correction), false); // no usedPhrases
  assert.equal(isFeedbackResponse('combine', { ...correction, fixes: [{ ...correction.fixes[0], category: 'spelling' }] }), false);
  assert.equal(isFeedbackResponse('combine', { ...correction, natural: 42 }), false);
  assert.equal(isFeedbackResponse('answer', { ...answer, quiz: { ...answer.quiz, answerIndex: '0' } }), false);
  for (const junk of [null, undefined, 'ok', [], { error: 'bad_request', message: 'x' }]) {
    assert.equal(isFeedbackResponse('combine', junk), false);
  }
});

test('the app uses the same levels, bands and error types as the API', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), [...LEVEL_IDS]);
  assert.equal(APP_BANDS, BANDS);
  assert.deepEqual(Object.keys(FIX_CATEGORIES).sort(), [...FIX_CATEGORY_IDS].sort());
});
