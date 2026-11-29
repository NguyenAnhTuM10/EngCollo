import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findLesson } from '../src/data/lessons.ts';
import { usesFor } from '../src/data/uses.ts';
import { freeBuildPhrases } from '../src/lib/extras.ts';
import { offlineTurn } from '../src/lib/offline.ts';
import { finishFreeBuild, newProgress, questionSummary, saveBuilt } from '../src/lib/progress.ts';

const id = 'home-3';
const { unit } = findLesson(id);
const uses = usesFor(id);
const job = 'job opportunities';
const cost = 'the cost of living';
const pace = 'a fast pace of life';
const peace = 'a peaceful atmosphere';
const turn = {
  mode: 'free',
  transcript: 'Cities have jobs, but the cost of living is high.',
  natural: 'Big cities offer more job opportunities, but the cost of living is high.',
};
const selected = (candidate = turn, override = {}) => freeBuildPhrases({
  turn: candidate, bank: unit.phrases, uses, levels: {}, part: 3, level: 'l5', ...override,
}).map(({ phrase }) => phrase);

test('Ráp câu Tự nói lấy cụm ngân hàng theo thứ tự bản sửa và ưu tiên cụm vừa bí', () => {
  assert.deepEqual(selected(), [job, cost]);
  assert.deepEqual(selected({ ...turn, natural: 'The cost of living is high, but cities offer more job opportunities.' }), [cost, job]);
  assert.deepEqual(selected({ ...turn, hintPhrases: [cost] }), [cost, job]);
  assert.deepEqual(selected({ ...turn, hintPhrases: [pace] }), [job, cost]);
  assert.deepEqual(selected({ ...turn, natural: 'There are more jobs in the city.' }), []);
});

test('Ráp câu Tự nói bỏ cụm thiếu nội dung, khung không khớp hoặc mức từ 4 trở lên', () => {
  const { [job]: _withoutJob, ...useWithoutJob } = uses;
  assert.deepEqual(selected(turn, { uses: useWithoutJob }), [cost]);
  assert.deepEqual(selected(turn, { uses: { ...uses, [job]: { ...uses[job], patterns: ['op-important-to'] } } }), [cost]);
  assert.deepEqual(selected(turn, { levels: { [job]: 4, [cost]: 3 } }), [cost]);
  assert.deepEqual(selected(turn, { levels: { [job]: 5, [cost]: 4 } }), []);
});

test('Chỉ mở Ráp câu Tự nói cho lượt free, tối đa ba cụm sau khi ưu tiên', () => {
  assert.deepEqual(selected(null), []);
  assert.deepEqual(selected({ ...turn, mode: 'chunks' }), []);
  const natural = 'I like a peaceful atmosphere. Cities offer job opportunities, but I dislike the fast pace of life and the cost of living.';
  assert.deepEqual(selected({ ...turn, natural }), [peace, job, pace]);
  assert.deepEqual(selected({ ...turn, natural, hintPhrases: [cost] }), [cost, peace, job]);
});

test('edu-1 mở Ráp câu từ bản tự nhiên offline của lượt Tự nói', () => {
  const { lesson, unit: topic } = findLesson('edu-1');
  const transcript = 'Students learn better through practice because they can see what they did wrong.';
  const feedback = offlineTurn({
    kind: 'answer', lessonId: lesson.id, answer: transcript, question: lesson.question,
    part: lesson.part, level: 'l5', nextBand: 6, targetBand: 6,
  }, lesson, topic.phrases);
  const phrases = selected({ mode: 'free', transcript, natural: feedback.natural }, {
    bank: topic.phrases, uses: usesFor(lesson.id), part: lesson.part,
  });
  assert.equal(feedback.source, 'sample');
  assert.deepEqual(phrases, ['learn from mistakes']);
});

test('Hoàn thành Ráp câu giữ câu đã lưu, đếm một lần khi Xong và ghi ngày học', () => {
  const clean = newProgress('learner');
  const original = { ...clean, xp: 10, phraseLevels: { [job]: 2 }, learned: [pace] };
  const sentence = { patternId: 'op-think', sentence: turn.natural };
  const saved = { ...original, ...saveBuilt(original, id, job, sentence) };
  assert.equal(questionSummary(saved, id).freeBuilds, 0);
  const done = { ...saved, ...finishFreeBuild(saved, id, 'run-1', '2026-11-30') };
  assert.equal(questionSummary(done, id).freeBuilds, 1);
  assert.deepEqual(done.activeDays, ['2026-11-30']);
  assert.deepEqual(done.built[id][job], sentence);
  assert.equal(done.turns, original.turns);
  assert.equal(done.xp, original.xp);
  assert.equal(done.phraseLevels, original.phraseLevels);
  assert.equal(done.learned, original.learned);
  assert.equal(finishFreeBuild(done, id, 'run-1', '2026-11-30'), done);
  const again = { ...done, ...finishFreeBuild(done, id, 'run-2', '2026-11-30') };
  assert.equal(questionSummary(again, id).freeBuilds, 2);
});
