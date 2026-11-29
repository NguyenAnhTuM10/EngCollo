import assert from 'node:assert/strict';
import { test } from 'node:test';

import { UNITS } from '../src/data/lessons.ts';
import { chunkTurnSummary } from '../src/lib/chunks-result.ts';
import { migratePersisted, STORE_VERSION } from '../src/lib/persist.ts';
import { newProgress, recordChunkTurn, recordTurn, renamePhrases, saveBuilt } from '../src/lib/progress.ts';
import { buildQueue, lowerSupport, supportForPhrases, topicProgress } from '../src/lib/sentence.ts';

const chosen = ['a fast pace of life', 'better career opportunities', 'heavy traffic congestion'];
const transcript = "Although cities offer better career opportunities, I'm not used to the fast pace of life.";
const built = {
  [chosen[0]]: { patternId: 'hab-used', sentence: "I'm not used to a fast pace of life." },
  [chosen[1]]: { patternId: 'op-think', sentence: 'I think cities offer better career opportunities.' },
  [chosen[2]]: { patternId: 'res-difficult', sentence: 'Heavy traffic congestion makes it difficult to get to work.' },
};
const joined = { phrases: [chosen[1], chosen[0]], relation: 'contrast', connector: 'although', sentence: transcript };
const citySummary = {
  chosen, transcript, support: 'keywords', built, joined,
  unitPhrases: chosen, learned: chosen, learnedBefore: [], builtThisTurn: chosen, canRetry: true,
};

test('E10: saved phrase levels rise only when built and said, drive R-03 and skip C-04 at 4–5', () => {
  const fresh = newProgress('id');
  const p = { ...fresh, built: { city: built } };
  const first = recordChunkTurn(p, 'city', chosen, transcript);
  assert.deepEqual(first.phraseLevels, { [chosen[0]]: 2, [chosen[1]]: 2, [chosen[2]]: 1 });
  assert.equal(supportForPhrases(chosen, fresh.phraseLevels), 'keywords');
  assert.equal(supportForPhrases(chosen, first.phraseLevels), 'keywords');

  const old = { [chosen[0]]: 3, [chosen[1]]: 5, [chosen[2]]: 3 };
  const next = recordChunkTurn({ ...p, phraseLevels: old }, 'city', chosen, transcript);
  assert.deepEqual(next.phraseLevels, { [chosen[0]]: 4, [chosen[1]]: 5, [chosen[2]]: 3 });
  assert.equal(supportForPhrases(chosen, next.phraseLevels), 'free');
  const uses = Object.fromEntries(chosen.map((phrase) => [phrase, {}]));
  assert.deepEqual(buildQueue(chosen, uses, next.phraseLevels), [chosen[2]]);
});

test('E11: only reaching K-01 with built phrases learns them across questions, without duplicates', () => {
  const edu = UNITS.find((unit) => unit.id === 'education');
  const bank = edu.phrases.map((phrase) => phrase.phrase);
  const first = ['a solid foundation', 'go hand in hand', 'learn from mistakes'];
  let p = newProgress('id');
  for (const phrase of first) {
    p = { ...p, ...saveBuilt(p, 'edu-1', phrase, { patternId: 'op-think', sentence: `I think about ${phrase}.` }) };
  }
  assert.deepEqual(p.learned, []);
  assert.deepEqual(p.phraseLevels, {});
  const next = recordChunkTurn(p, 'edu-1', first, 'I always learn from mistakes.');
  assert.deepEqual(next.learned, first);
  assert.deepEqual(topicProgress(bank, next.learned), { done: 3, total: 8 });
  const again = recordChunkTurn({ ...p, ...next, built: { 'edu-2': p.built['edu-1'] } }, 'edu-2', ['go hand in hand'], '');
  assert.deepEqual(again.learned, first);
  assert.deepEqual(topicProgress(bank, again.learned), { done: 3, total: 8 });
  assert.deepEqual(recordChunkTurn({ ...p, ...next }, 'edu-2', [first[0]], first[0]).phraseLevels, next.phraseLevels);
});

test('recordTurn for freestyle preserves both phrase progress fields', () => {
  const p = { ...newProgress('id'), phraseLevels: { [chosen[0]]: 3 }, learned: [chosen[0]] };
  const turn = { mode: 'free', date: '2026-11-29', attempt: 1, transcript, fixes: [] };
  const next = { ...p, ...recordTurn(p, { lessonId: 'city', question: 'q', targetBand: 6.5, nextBand: 6 }, turn, [], turn.date) };
  assert.equal(next.phraseLevels, p.phraseLevels);
  assert.equal(next.learned, p.learned);
});

test('v4 loads phrase defaults and renaming a phrase keeps the higher level and one learned entry', () => {
  assert.equal(STORE_VERSION, 4);
  const defaults = newProgress('id');
  const { phraseLevels: _levels, learned: _learned, ...oldV4 } = defaults;
  const loaded = migratePersisted({ ...oldV4, xp: 12 }, 4, defaults);
  assert.deepEqual(loaded.phraseLevels, {});
  assert.deepEqual(loaded.learned, []);
  assert.equal(loaded.xp, 12);

  const renamed = renamePhrases({
    ...loaded, phraseLevels: { old: 5, current: 2, other: 3 }, learned: ['old', 'current', 'other'],
  }, { old: 'current' });
  assert.deepEqual(renamed.phraseLevels, { current: 5, other: 3 });
  assert.deepEqual(renamed.learned, ['current', 'other']);
});

test('E10.4: K-01 summarises 2/3 phrases, their patterns, although and keyword support', () => {
  const summary = chunkTurnSummary(citySummary);
  assert.equal(summary.phraseLine, '2/3 cụm');
  assert.deepEqual(summary.patterns, ["I'm not used to…", 'I think…']);
  assert.equal(summary.connectorLine, '1 ý nối: although');
  assert.equal(summary.supportLine, 'Mức hỗ trợ: Chỉ từ khoá');
  assert.equal(summary.next.kind, 'practice');
  assert.equal(summary.next.label, 'Luyện sâu: heavy traffic congestion');
  assert.ok(summary.next.reason);
  assert.equal(chunkTurnSummary({ ...citySummary, transcript: 'Althoughout.' }).connectorLine, 'Chưa có ý nối');
});

test('E11: K-01 acknowledges phrases newly learned or rebuilt and shows topic progress', () => {
  const learned = ['a solid foundation', 'go hand in hand', 'learn from mistakes'];
  const edu = UNITS.find((unit) => unit.id === 'education');
  const summary = chunkTurnSummary({
    ...citySummary, chosen: learned, unitPhrases: edu.phrases.map((phrase) => phrase.phrase),
    learned, learnedBefore: [learned[1]], builtThisTurn: [learned[1]], built: {},
  });
  assert.deepEqual(summary.acknowledged, learned);
  assert.deepEqual(summary.topic, { done: 3, total: 8 });
});

test('K-01 suggests less support before more phrases and respects the retry limit', () => {
  const complete = {
    ...citySummary, transcript: `${transcript} There is heavy traffic congestion.`,
    unitPhrases: [...chosen, 'the cost of living'],
  };
  const retry = chunkTurnSummary(complete).next;
  assert.equal(retry.kind, 'retry');
  assert.equal(retry.support, 'free');
  assert.equal(retry.label, 'Lần sau thử mức Tự nói');
  assert.equal(chunkTurnSummary({ ...complete, support: 'free' }).next.label, 'Học cụm khác · còn 1 cụm');
  assert.equal(chunkTurnSummary({ ...complete, canRetry: false }).next.kind, 'pick');
  assert.equal(chunkTurnSummary({ ...complete, unitPhrases: chosen, support: 'free' }).next, null);
});

test('K-03 opens one support step lower and keeps Tự nói at the lowest step', () => {
  assert.equal(lowerSupport('full'), 'keywords');
  assert.equal(lowerSupport('keywords'), 'free');
  assert.equal(lowerSupport('free'), 'free');
});
