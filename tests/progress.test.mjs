import assert from 'node:assert/strict';
import { test } from 'node:test';

import { completeTalk, newProgress, rateCard } from '../src/lib/progress.ts';
import { createLocalProgressRepository, PROGRESS_KEY } from '../src/repositories/progress.repository.ts';

const phrase = (p) => ({ phrase: p, meaning: `nghĩa ${p}`, example: `I ${p}.`, variations: [] });

test('a conversation lesson adds its phrases once', () => {
  const p = newProgress('id');
  const once = { ...p, ...completeTalk(p, 't1', [phrase('grab a coffee')], '2026-11-15') };
  const twice = { ...once, ...completeTalk(once, 't1', [phrase('grab a coffee')], '2026-11-15') };
  assert.equal(twice.cards.length, 1);
  assert.equal(twice.talkDone.t1, '2026-11-15');
});

function fakeStore(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

test('local repository reads the format older builds wrote, under the same key', async () => {
  const old = { state: { xp: 7 }, version: 0 };
  const repo = createLocalProgressRepository(fakeStore({ [PROGRESS_KEY]: JSON.stringify(old) }));
  assert.deepEqual(await repo.load(), old);
});

test('local repository saves, clears, and survives corrupt data', async () => {
  const store = fakeStore({ [PROGRESS_KEY]: '{not json' });
  const repo = createLocalProgressRepository(store);
  assert.equal(await repo.load(), null);
  await repo.save({ state: newProgress('id'), version: 1 });
  assert.equal((await repo.load()).state.userId, 'id');
  await repo.clear();
  assert.equal(await repo.load(), null);
});

// ---- speaking turns ----
import { finishDrill, isPhraseSaved, pickPhrases, questionSummary, recordTurn, saveIdeas, savePhrase } from '../src/lib/progress.ts';
import { XP_LESSON_BONUS, XP_PER_STEP } from '../src/lib/logic.ts';

const lesson = { lessonId: 'l1', question: 'Q?', targetBand: 6.5, nextBand: 6 };
const turn = (attempt, extra = {}) => ({
  date: '2026-11-15',
  mode: 'free',
  attempt,
  transcript: 'I said it',
  source: 'ai',
  natural: 'nat',
  nextStep: 'next',
  target: 'tg',
  fixes: [{ wrong: 'study good', right: 'do well at school', why: 'x' }],
  hintsUsed: 0,
  ...extra,
});
const apply = (p, change) => ({ ...p, ...change });

test('P5a records built chosen phrases once, advances only built and said, and ignores freestyle', () => {
  const chosen = ['job opportunities', 'the cost of living', 'a fast pace of life'];
  const built = Object.fromEntries(chosen.slice(0, 2).map((p) => [p, { patternId: 'op-think', sentence: 'I think ' + p }]));
  const data = { chosen, built };
  const spoken = turn(1, { mode: 'chunks', transcript: 'More job opportunities and a fast pace of life.' });
  const save = (p, t) => apply(p, recordTurn(p, lesson, t, [], t.date, data));
  const once = save(newProgress('id'), spoken);
  assert.deepEqual(once.learned, chosen.slice(0, 2));
  assert.deepEqual(once.phraseLevels, { [chosen[0]]: 2, [chosen[1]]: 1, [chosen[2]]: 1 });
  const twice = save(once, { ...spoken, transcript: 'I like cities.' });
  assert.deepEqual(twice.learned, once.learned);
  assert.deepEqual(twice.phraseLevels, once.phraseLevels);
  const free = save(twice, { ...spoken, mode: 'free' });
  assert.deepEqual(free.learned, once.learned);
  assert.deepEqual(free.phraseLevels, once.phraseLevels);
});

test('recordTurn saves the selected support on chunks turns and leaves freestyle turns without support', () => {
  const p = newProgress('id');
  const chunks = recordTurn(p, lesson, turn(1, { mode: 'chunks', support: 'free' }), [], '2026-11-15');
  const free = recordTurn(apply(p, chunks), lesson, turn(1), [], '2026-11-15');
  assert.equal(free.turns.l1[0].support, 'free');
  assert.equal(Object.hasOwn(free.turns.l1[1], 'support'), false);
});

test('first turn: XP, done day, fix and chosen cards, no card for answer phrases', () => {
  const p = newProgress('id');
  const out = apply(p, recordTurn(p, lesson, turn(1), [phrase('make friends')], '2026-11-15'));
  assert.equal(out.xp, XP_LESSON_BONUS);
  assert.equal(out.completed.l1, '2026-11-15');
  assert.deepEqual(out.activeDays, ['2026-11-15']);
  assert.deepEqual(out.cards.map((c) => c.id), ['l1:phrase:make friends', 'l1:fix:study good']);
  assert.equal(out.turns.l1.length, 1);
  assert.deepEqual(out.notes.l1.collocations.map((c) => c.phrase), ['make friends']);
  assert.equal(out.notes.l1.pattern, null);
  assert.deepEqual(out.extras, {});
});

test('second turn keeps the first day, adds step XP, counts the retry, keeps card boxes', () => {
  let p = newProgress('id');
  p = apply(p, recordTurn(p, lesson, turn(1), [phrase('make friends')], '2026-11-15'));
  p = apply(p, rateCard(p, 'l1:phrase:make friends', true, '2026-11-15'));
  const box = p.cards[0].box;
  const xp = p.xp;
  p = apply(p, recordTurn(p, lesson, turn(2, { goal: 'g' }), [phrase('make friends')], '2026-11-16'));
  assert.equal(p.completed.l1, '2026-11-15');
  assert.equal(p.xp, xp + XP_PER_STEP);
  assert.equal(p.extras.l1.retry, 1);
  assert.equal(p.cards.length, 2);
  assert.equal(p.cards[0].box, box);
  assert.equal(p.notes.l1.collocations.length, 1);
  assert.equal(p.notes.l1.fixes.length, 1);
});

test('only the latest 20 turns are kept', () => {
  let p = newProgress('id');
  for (let i = 0; i < 25; i++) p = apply(p, recordTurn(p, lesson, turn(1, { transcript: `t${i}` }), [], '2026-11-15'));
  assert.equal(p.turns.l1.length, 20);
  assert.equal(p.turns.l1[0].transcript, 't5');
  assert.equal(p.turns.l1[19].transcript, 't24');
});

test('savePhrase twice gives one card and one note entry; isPhraseSaved follows', () => {
  let p = newProgress('id');
  p = apply(p, recordTurn(p, lesson, turn(1, { fixes: [] }), [], '2026-11-15'));
  assert.equal(isPhraseSaved(p, 'l1', 'do well at school'), false);
  p = apply(p, savePhrase(p, 'l1', phrase('do well at school'), '2026-11-15'));
  p = apply(p, savePhrase(p, 'l1', phrase('do well at school'), '2026-11-15'));
  assert.equal(isPhraseSaved(p, 'l1', 'do well at school'), true);
  assert.equal(p.cards.length, 1);
  assert.equal(p.notes.l1.collocations.length, 1);
});

test('finishDrill counts runs, marks the day and keeps a built pattern', () => {
  let p = newProgress('id');
  p = apply(p, recordTurn(p, lesson, turn(1), [], '2026-11-15'));
  p = apply(p, finishDrill(p, 'l1', null, '2026-11-16'));
  assert.equal(p.extras.l1.drill, 1);
  assert.equal(p.notes.l1.pattern, null);
  assert.deepEqual(p.activeDays, ['2026-11-15', '2026-11-16']);
  const pattern = { connector: 'because', sentence: 'A because B.' };
  p = apply(p, finishDrill(p, 'l1', pattern, '2026-11-16'));
  assert.equal(p.extras.l1.drill, 2);
  assert.deepEqual(p.notes.l1.pattern, pattern);
});

test('pickPhrases saves the chosen phrases per lesson', () => {
  const p = newProgress('id');
  assert.deepEqual(pickPhrases(p, 'l1', ['a', 'b']).picked, { l1: ['a', 'b'] });
});

test('idea notes: save, read back, whitespace-only removes, other lessons untouched', () => {
  let p = newProgress('id');
  p = apply(p, saveIdeas(p, 'l1', ' I help at home '));
  p = apply(p, saveIdeas(p, 'l2', 'other'));
  assert.equal(p.ideas.l1, ' I help at home ');
  p = apply(p, saveIdeas(p, 'l1', '   '));
  assert.deepEqual(p.ideas, { l2: 'other' });
});

test('questionSummary of an unknown lesson is empty', () => {
  assert.deepEqual(questionSummary(newProgress('id'), 'nope'), {
    latest: null, count: 0, retries: 0, drills: 0, saved: [], ideas: '',
  });
});

test('questionSummary after turns, a drill, a saved phrase and ideas', () => {
  let p = newProgress('id');
  p = apply(p, recordTurn(p, lesson, turn(1), [], '2026-11-15'));
  p = apply(p, recordTurn(p, lesson, turn(2, { goal: 'g' }), [], '2026-11-16'));
  p = apply(p, finishDrill(p, 'l1', null, '2026-11-16'));
  p = apply(p, savePhrase(p, 'l1', phrase('make friends'), '2026-11-16'));
  p = apply(p, saveIdeas(p, 'l1', 'friends, school'));
  const s = questionSummary(p, 'l1');
  assert.equal(s.latest.attempt, 2);
  assert.equal(s.count, 2);
  assert.equal(s.retries, 1);
  assert.equal(s.drills, 1);
  assert.deepEqual(s.saved.map((c) => c.phrase), ['make friends']);
  assert.equal(s.ideas, 'friends, school');
});

test('a new install starts on the default theme (Biển sâu)', () => {
  assert.equal(newProgress('id').theme, 'bien-sau');
});

test('saveBuilt keeps one sentence per phrase of a question; building again replaces it', async () => {
  const { saveBuilt } = await import('../src/lib/progress.ts');
  let p = { built: {} };
  p = saveBuilt(p, 'home-3', 'job opportunities', { patternId: 'op-think', sentence: 'I think big cities offer more job opportunities.' });
  p = saveBuilt(p, 'home-3', 'a fast pace of life', { patternId: 'hab-used', sentence: "I'm not used to a fast pace of life." });
  p = saveBuilt(p, 'home-3', 'a fast pace of life', { patternId: 'op-find', sentence: 'I find the fast pace of life quite tiring.' });
  assert.deepEqual(Object.keys(p.built['home-3']), ['job opportunities', 'a fast pace of life']);
  assert.equal(p.built['home-3']['a fast pace of life'].patternId, 'op-find');
});

test('saveJoined keeps one joined sentence per question; saving again replaces it', async () => {
  const { saveJoined } = await import('../src/lib/progress.ts');
  let p = { joined: {} };
  const j = (connector, sentence) => ({ phrases: ['job opportunities', 'the cost of living'], relation: 'contrast', connector, sentence });
  p = { ...p, ...saveJoined(p, 'home-3', j('although', 'Although a, b.')) };
  p = { ...p, ...saveJoined(p, 'edu-1', j('while', 'While a, b.')) };
  p = { ...p, ...saveJoined(p, 'home-3', j('however', 'a. However, b.')) };
  assert.deepEqual(Object.keys(p.joined), ['home-3', 'edu-1']);
  assert.equal(p.joined['home-3'].connector, 'however');
});
