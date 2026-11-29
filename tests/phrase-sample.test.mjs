import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findLesson } from '../src/data/lessons.ts';
import { usesFor } from '../src/data/uses.ts';
import {
  buildPhraseFill, checkPhraseFill, fillPhraseGap, phraseSampleFor, retryPhraseFill, startPhraseFill,
} from '../src/lib/phrase-sample.ts';
import { finishPhraseSample, newProgress, questionSummary } from '../src/lib/progress.ts';
import { checkBuilt } from '../src/lib/sentence.ts';
import { PATTERN_BY_ID } from '../src/data/patterns.ts';

const id = 'home-3';
const bank = findLesson(id).unit.phrases;
const job = 'job opportunities';
const cost = 'the cost of living';
const pace = 'a fast pace of life';
const sentences = [
  usesFor(id)[job].hint,
  usesFor(id)[cost].hint,
  'I find the fast pace of life quite tiring.',
];
const builtPhrases = [job, cost, pace].map((phrase, index) => ({
  phrase,
  built: { patternId: index === 2 ? 'op-find' : 'op-think', sentence: sentences[index] },
}));
const turn = { mode: 'chunks', builtPhrases };
const joined = {
  phrases: [job, cost], relation: 'contrast', connector: 'although',
  sentence: 'Although big cities offer more job opportunities, the cost of living there is very high.',
};
// The job example ("Big cities offer more job opportunities.") only echoes the learner's answer, so it is skipped.
const example = bank.find((item) => item.phrase === pace).example;

test('N-03 home-3: uses the learner’s joined answer, keeps the other built idea and picks a distinct example', () => {
  for (const { phrase, built } of builtPhrases) {
    assert.equal(checkBuilt(built.sentence, PATTERN_BY_ID[built.patternId], bank.find((p) => p.phrase === phrase)).ok, true);
  }
  assert.deepEqual(phraseSampleFor(turn, bank, joined), {
    phrases: [job, cost, pace],
    lines: [
      { section: 'answer', source: 'joined', text: joined.sentence },
      { section: 'reason', source: 'built', text: sentences[2] },
      { section: 'example', source: 'bank', text: example },
    ],
  });
});

test('N-03 home-3: without a valid join, all three built sentences appear in order', () => {
  const model = phraseSampleFor(turn, bank);
  assert.deepEqual(model.lines.map(({ section, source, text }) => [section, source, text]), [
    ['answer', 'built', sentences[0]], ['reason', 'built', sentences[1]],
    ['reason', 'built', sentences[2]], ['example', 'bank', example],
  ]);
  assert.deepEqual(phraseSampleFor(turn, bank, { ...joined, phrases: [job, 'unknown'] }), model);
  assert.deepEqual(phraseSampleFor(turn, bank, { ...joined, sentence: 'Big cities have job opportunities.' }), model);
});

test('N-03 supports one built phrase, skips duplicate examples, and stays hidden before a chunks turn', () => {
  const single = { mode: 'chunks', builtPhrases: builtPhrases.slice(0, 1) };
  assert.deepEqual(phraseSampleFor(single, bank, joined).lines.map(({ text }) => text), [sentences[0]]);
  const onePace = { mode: 'chunks', builtPhrases: [{ ...builtPhrases[2], built: { ...builtPhrases[2].built, sentence: bank.find((p) => p.phrase === pace).example } }] };
  assert.equal(phraseSampleFor(onePace, bank).lines.length, 1);
  assert.equal(phraseSampleFor(null, bank), null);
  assert.equal(phraseSampleFor({ mode: 'free', builtPhrases }, bank), null);
  assert.equal(phraseSampleFor({ mode: 'chunks', builtPhrases: [] }, bank), null);
});

test('N-03 uses picked phrases from the saved turn even if one was skipped at C-04', () => {
  const picked = { ...turn, chosenPhrases: [job, cost, pace], builtPhrases: [builtPhrases[0], builtPhrases[2]] };
  assert.equal(phraseSampleFor(picked, bank, joined).lines[0].text, joined.sentence);
});

test('N-03 gaps cover articles and repeated occurrences, and options are stable for a seed', () => {
  const model = phraseSampleFor(turn, bank, joined);
  const quiz = buildPhraseFill(model, id);
  assert.deepEqual(buildPhraseFill(model, id), quiz);
  assert.deepEqual(new Set(quiz.options), new Set([job, cost, pace]));
  const paceLine = quiz.lines[1];
  assert.equal(paceLine.map((part) => 'text' in part ? part.text : '____').join(''), 'I find ____ quite tiring.');
  assert.equal(quiz.gaps[paceLine.find((part) => 'gap' in part).gap].surface, 'the fast pace of life');
  const text = 'The fast pace of life feels different from a fast pace of life at work.';
  const repeats = buildPhraseFill({ phrases: [pace], lines: [{ section: 'answer', source: 'built', text }] }, id);
  assert.deepEqual(repeats.gaps.map(({ surface }) => surface), ['The fast pace of life', 'a fast pace of life']);
});

test('N-03 grades completed fills, preserves correct slots and permits only one retry', () => {
  const quiz = buildPhraseFill(phraseSampleFor(turn, bank, joined), id);
  const initial = startPhraseFill(quiz);
  assert.equal(checkPhraseFill(quiz, initial), initial);
  assert.equal(fillPhraseGap(quiz, initial, 0, 'unknown'), initial);
  const filled = quiz.gaps.reduce((run, gap, index) =>
    fillPhraseGap(quiz, run, index, index === 0 ? cost : gap.phrase), initial);
  const checked = checkPhraseFill(quiz, filled);
  assert.equal(checked.grade.correct, quiz.gaps.length - 1);
  assert.equal(checked.grade.matches[0], false);
  assert.equal(fillPhraseGap(quiz, checked, 0, job), checked);
  const second = retryPhraseFill(checked);
  assert.equal(second.attempt, 2);
  assert.equal(second.answers[0], null);
  assert.deepEqual(second.answers.slice(1), filled.answers.slice(1));
  const checkedAgain = checkPhraseFill(quiz, fillPhraseGap(quiz, second, 0, cost));
  assert.equal(retryPhraseFill(checkedAgain), checkedAgain);
  const allCorrect = checkPhraseFill(quiz, fillPhraseGap(quiz, second, 0, job));
  assert.equal(allCorrect.grade.correct, quiz.gaps.length);
  assert.equal(retryPhraseFill(allCorrect), allCorrect);
});

test('N-03 counts a completed fill once per run and preserves C-06/C-07 counts', () => {
  const clean = newProgress('learner');
  const p = { ...clean, extras: { [id]: { retry: 0, drill: 0, expansion: { count: 2 }, reframe: { count: 3 } } } };
  const done = { ...p, ...finishPhraseSample(p, id, 'first', '2026-11-30') };
  assert.equal(finishPhraseSample(done, id, 'first', '2026-11-30'), done);
  assert.equal(questionSummary(done, id).phraseSamples, 1);
  assert.equal(questionSummary(done, id).expansions, 2);
  assert.equal(questionSummary(done, id).reframes, 3);
  assert.deepEqual(done.activeDays, ['2026-11-30']);
  const again = { ...done, ...finishPhraseSample(done, id, 'second', '2026-11-30') };
  assert.equal(questionSummary(again, id).phraseSamples, 2);
});
