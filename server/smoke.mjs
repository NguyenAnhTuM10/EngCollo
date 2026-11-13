// Offline checks for the backend pieces that do not need an API key: `node smoke.mjs`
import assert from 'node:assert/strict';

import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { SYSTEM, userTurn } from './prompt.mjs';
import { OUTPUT, tidy, TurnRequest } from './schemas.mjs';

const base = { lessonId: 'edu-1', level: 'l5', targetBand: 6.5 };

for (const kind of Object.keys(OUTPUT)) {
  const format = betaZodOutputFormat(OUTPUT[kind]);
  assert.equal(format.type, 'json_schema', `${kind}: output format builds`);
}

assert.ok(TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hello' }).success);
assert.ok(
  TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hello', topicPhrases: ['a solid foundation'] }).success,
);
assert.ok(
  !TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hello', topicPhrases: Array(13).fill('x') }).success,
);
assert.ok(JSON.stringify(betaZodOutputFormat(OUTPUT.answer).schema).includes('"fromYou"'), 'answer schema asks for fromYou');
assert.ok(!TurnRequest.safeParse({ ...base, targetBand: 9, kind: 'answer', question: 'Q?', answer: 'hello' }).success);
assert.ok(!TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: '   ' }).success);
assert.ok(!TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'x'.repeat(2501) }).success);

const fix = { wrong: 'a', right: 'b', why: 'c', category: 'tense' };
assert.equal(tidy('combine', { praise: '', natural: '', target: '', fixes: [fix, fix, fix] }).fixes.length, 2);
assert.ok(TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hi', chosenPhrases: ['a', 'b', 'c'] }).success);
assert.ok(!TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hi', chosenPhrases: ['a', 'b', 'c', 'd'] }).success);
const answerOut = {
  praise: '', natural: '', nextStep: '', target: '', fixes: [],
  collocations: [{ fromYou: 'x', phrase: 'Go hand in hand', meaning: '', example: '', variations: [] }],
  quiz: { sentence: '', options: ['a', 'b', 'c'], answerIndex: 0, explain: '' },
  builder: { a: '', b: '', connector: '', hint: '' },
};
assert.equal(tidy('answer', answerOut, { chosenPhrases: ['go hand in hand'] }).collocations.length, 0, 'chosen phrases are not repeated');

const turn = userTurn({ ...base, kind: 'answer', question: 'Q?', answer: 'hello' });
assert.ok(turn.includes('"targetBand": "6.5"') && !turn.includes('lessonId'));
assert.ok(turn.includes('"nextBand": "6.0"'), 'next band defaults to one above a B1 learner');
assert.ok(JSON.stringify(betaZodOutputFormat(OUTPUT.combine).schema).includes('"nextStep"'));
assert.ok(TurnRequest.safeParse({ ...base, kind: 'answer', question: 'Q?', answer: 'hi', part: 2, bullets: ['who', 'when'] }).success);
assert.ok(SYSTEM.length > 1000);

console.log('smoke checks passed');
