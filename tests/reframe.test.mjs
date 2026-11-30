import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PATTERNS, PATTERN_BY_ID } from '../src/data/patterns.ts';
import { finishReframe, newProgress, questionSummary, saveReframe } from '../src/lib/progress.ts';
import {
  canCheckReframe, completedReframe, openReframeDraft, reframeFor, reframeHint,
} from '../src/lib/reframe.ts';
import { fits } from '../src/lib/sentence.ts';

const phrase = { phrase: 'job opportunities', kind: 'noun' };
const source = {
  patternId: 'op-think',
  sentence: 'I think big cities offer more job opportunities.',
};
const turn = (built = source, mode = 'chunks') => ({
  mode,
  builtPhrases: [{ phrase: phrase.phrase, built }],
});
const rewritten = 'I find job opportunities in big cities quite attractive.';

test('C-07 lists up to three different, compatible opinion frames in ascending level order', () => {
  const exercise = reframeFor(turn(), [phrase]);
  assert.deepEqual(exercise.options.map(({ id, level }) => [id, level]), [
    ['op-important-me', 'easy'], ['op-find', 'mid'], ['op-believe', 'hard'],
  ]);
  assert.ok(exercise.options.every((option) => option.fn === 'opinion' && fits(option, phrase)));
  const fourth = { ...PATTERN_BY_ID['op-find'], id: 'extra-opinion', level: 'easy' };
  assert.equal(reframeFor(turn(), [phrase], [...PATTERNS, fourth]).options.length, 3);
});

test('C-07 hides mid, failed, free and missing source work, or a source with no compatible alternative', () => {
  assert.equal(reframeFor(turn({ patternId: 'op-find', sentence: rewritten }), [phrase]), null);
  assert.equal(reframeFor(turn({ ...source, sentence: 'I live in the city.' }), [phrase]), null);
  assert.equal(reframeFor(turn(source, 'free'), [phrase]), null);
  assert.equal(reframeFor(null, [phrase]), null);
  assert.equal(reframeFor({ mode: 'chunks' }, [phrase]), null);
  assert.equal(reframeFor(turn(), [phrase], [PATTERN_BY_ID['op-think'], PATTERN_BY_ID['op-important-to']]), null);
  assert.deepEqual(reframeFor(turn(), [phrase], [PATTERN_BY_ID['op-think'], PATTERN_BY_ID['op-find']]).options.map((p) => p.id), ['op-find']);
});

test('C-07 starts empty on the first option, checks new work and unlocks the selected example after two words', () => {
  const exercise = reframeFor(turn(), [phrase]);
  const initial = openReframeDraft(exercise);
  assert.equal(initial.patternId, 'op-important-me');
  assert.equal(initial.text, '');
  assert.equal(canCheckReframe(initial), false);
  assert.equal(canCheckReframe({ ...initial, text: source.sentence.toLowerCase() }), false);
  assert.equal(reframeHint(exercise, { ...initial, text: 'Cities ...' }), null);
  const draft = { ...initial, patternId: 'op-find', text: rewritten };
  assert.deepEqual(reframeHint(exercise, draft), { example: PATTERN_BY_ID['op-find'].example, form: phrase.phrase });
  assert.equal(completedReframe(exercise, { ...draft, text: 'The city has job opportunities.' }), null);
  assert.equal(completedReframe(exercise, { ...draft, patternId: 'op-think' }), null);
  assert.deepEqual(completedReframe(exercise, draft), { patternId: 'op-find', sentence: rewritten });
});

test('C-07 shows the V-ing form for a verb phrase when the selected frame needs it', () => {
  const verb = { phrase: 'do well at school', kind: 'verb', ing: 'doing well at school' };
  const exercise = reframeFor({
    mode: 'chunks',
    builtPhrases: [{ phrase: verb.phrase, built: { patternId: 'hab-try', sentence: 'I try to do well at school.' } }],
  }, [verb]);
  const draft = { ...openReframeDraft(exercise), patternId: 'hab-enjoy', text: 'I really' };
  assert.deepEqual(reframeHint(exercise, draft), { example: PATTERN_BY_ID['hab-enjoy'].example, form: verb.ing });
});

test('C-07 retains selected frame and text on reload, then counts the saved completion once', () => {
  const exercise = reframeFor(turn(), [phrase]);
  const draft = { ...openReframeDraft(exercise), patternId: 'op-find', text: rewritten };
  const clean = newProgress('test');
  const initial = { ...clean, extras: { city: { retry: 2, drill: 1, expansion: { count: 4 } } } };
  const reloaded = JSON.parse(JSON.stringify({ ...initial, ...saveReframe(initial, 'city', draft) }));
  assert.deepEqual(openReframeDraft(exercise, reloaded.extras.city.reframe.draft), draft);
  assert.equal(questionSummary(reloaded, 'city').reframes, 0);
  assert.equal(finishReframe(reloaded, 'city', { ...draft, text: 'Old draft' }, exercise, '2026-11-30'), reloaded);
  const unfinished = { ...draft, text: 'I find it attractive.' };
  const withUnfinished = { ...reloaded, ...saveReframe(reloaded, 'city', unfinished) };
  assert.equal(finishReframe(withUnfinished, 'city', unfinished, exercise, '2026-11-30'), withUnfinished);
  const done = { ...reloaded, ...finishReframe(reloaded, 'city', draft, exercise, '2026-11-30') };
  assert.equal(questionSummary(done, 'city').reframes, 1);
  assert.equal(questionSummary(done, 'city').expansions, 4);
  assert.deepEqual(done.extras.city.reframe.last, { patternId: 'op-find', sentence: rewritten });
  assert.equal(done.extras.city.reframe.draft, undefined);
  assert.deepEqual(done.activeDays, ['2026-11-30']);
  assert.equal(finishReframe(done, 'city', draft, exercise, '2026-11-30'), done);

  const changedSource = reframeFor(turn({ ...source, sentence: 'I think rural areas need more job opportunities.' }), [phrase]);
  assert.equal(openReframeDraft(changedSource, draft).text, '');
});
