import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  advanceExpansion, completedExpansion, expansionFor, expansionHint, expansionResult,
  hasExpansionAttempt, restoreExpansion, startExpansion, writeExpansion,
} from '../src/lib/expand-sentence.ts';
import { finishExpansion, newProgress, questionSummary, saveExpansion } from '../src/lib/progress.ts';

const phrase = 'a fast pace of life';
const base = "I find the fast pace of life quite tiring.";
const built = { patternId: 'find-quite', sentence: base };
const reason = `${base.slice(0, -1)} because I rarely have time to rest.`;
const opposition = 'my neighbours enjoy the energy';
const contrast = `Although ${opposition}, ${reason}`;

test('C-06 takes its starting sentence from the finished chunks turn and supports old saved turns', () => {
  const update = { patternId: built.patternId, sentence: 'I have since changed my draft.' };
  const saved = { [phrase]: update };
  const picked = [{ phrase, picked: true }];
  assert.deepEqual(expansionFor({ mode: 'chunks', builtPhrases: [{ phrase, built }] }, [phrase], saved, picked), { phrase, base });
  assert.deepEqual(expansionFor({ mode: 'chunks' }, [phrase], saved, picked), { phrase, base: update.sentence });
  assert.equal(expansionFor({ mode: 'chunks', builtPhrases: [] }, [phrase], saved, picked), null);
  assert.equal(expansionFor({ mode: 'chunks' }, [phrase], saved, [{ phrase }]), null);
  assert.equal(expansionFor({ mode: 'free' }, [phrase], saved, picked), null);
  assert.equal(expansionFor(null, [phrase], saved, picked), null);
});

test('C-06 progressively builds on the learner’s clauses and gates each hint', () => {
  const start = startExpansion(base);
  assert.equal(hasExpansionAttempt(start), false);
  assert.equal(expansionHint(start), null);
  assert.equal(advanceExpansion(start), null);
  assert.equal(expansionHint(writeExpansion(start, base)), null);

  const tried = writeExpansion(start, 'Because it matters to me.');
  assert.equal(hasExpansionAttempt(tried), true);
  assert.ok(expansionHint(tried));
  assert.equal(advanceExpansion(tried), null);
  assert.equal(advanceExpansion(writeExpansion(start, `${base.slice(0, -1)} because I`)), null);

  const next = advanceExpansion(writeExpansion(start, reason));
  assert.equal(next.reason, reason);
  assert.equal(next.text, '');
  assert.equal(expansionHint(next), null);
  assert.equal(hasExpansionAttempt(writeExpansion(next, 'rent')), false);
  assert.equal(completedExpansion(writeExpansion(next, 'rent')), null);
  const triedContrast = writeExpansion(next, opposition);
  assert.deepEqual(expansionHint(triedContrast), ['Although some people think ___, …', 'Although it can be ___, …']);
  assert.equal(advanceExpansion(triedContrast), null);
});

test('C-06 Lý do: hai khung gợi ý theo từng vai trò, có mặc định khi thiếu vai trò', () => {
  const draft = writeExpansion(startExpansion(base), reason);
  const neutral = ['… because there are ___.', '… because most people ___.'];
  const cases = [
    ['plus', ['… because it gives me more ___.', '… because I can ___.']],
    ['minus', ['… because it makes me feel ___.', '… because I don’t have enough ___.']],
    ['cause', neutral],
    ['effect', neutral],
    ['fact', neutral],
    [undefined, neutral],
  ];
  for (const [role, expected] of cases) {
    assert.deepEqual(expansionHint(draft, role), expected, role);
    assert.equal(expansionHint(startExpansion(base), role), null, role);
  }
});

test('C-06 Đối lập: viết một vế, giữ I và chia câu kết quả thành ba phần', () => {
  const cityBase = 'I think big cities offer more job opportunities.';
  const cityReason = 'I think big cities offer more job opportunities because there are many big companies there.';
  const draft = writeExpansion(advanceExpansion(writeExpansion(startExpansion(cityBase), cityReason)), 'rent is expensive');
  assert.equal(completedExpansion(draft).contrast, 'Although rent is expensive, I think big cities offer more job opportunities because there are many big companies there.');
  const result = expansionResult(draft);
  assert.deepEqual(result, {
    opposition: 'Although rent is expensive, ',
    base: 'I think big cities offer more job opportunities',
    reason: ' because there are many big companies there.',
    fromWords: 8,
    toWords: 19,
  });

  const other = { base: 'Public transport is cheaper.', reason: 'Public transport is cheaper because fares are low.', text: 'buses are crowded' };
  assert.equal(completedExpansion(other).contrast, 'Although buses are crowded, public transport is cheaper because fares are low.');
  assert.equal(expansionResult(other).base, 'public transport is cheaper');
});

test('C-06 nạp được bản nháp cũ có Although và tách đúng câu lý do đi kèm', () => {
  const draft = advanceExpansion(writeExpansion(startExpansion(base), reason));
  assert.equal(restoreExpansion(writeExpansion(draft, 'Although ')).text, '');
  assert.equal(restoreExpansion(writeExpansion(draft, 'although rent is expensive')).text, 'rent is expensive');
  assert.equal(restoreExpansion(writeExpansion(draft, contrast)).text, opposition);
  assert.equal(restoreExpansion(writeExpansion(draft, 'Although, ' + reason)).text, '');
  assert.equal(restoreExpansion(writeExpansion(draft, 'although the city is lively,')).text, 'the city is lively');
  assert.equal(restoreExpansion(draft), draft);
});

test('C-06 preserves unfinished work and counts one completion without changing the speaking turn', () => {
  const start = startExpansion(base);
  const draft = writeExpansion(advanceExpansion(writeExpansion(start, reason)), opposition);
  const initial = newProgress('id');
  const saved = { ...initial, ...saveExpansion(initial, 'l1', draft) };
  const reloaded = JSON.parse(JSON.stringify(saved));
  assert.deepEqual(reloaded.extras.l1.expansion.draft, draft);
  assert.equal(questionSummary(reloaded, 'l1').expansions, 0);
  assert.equal(finishExpansion(reloaded, 'l1', start, '2026-11-29'), reloaded);

  const done = { ...reloaded, ...finishExpansion(reloaded, 'l1', draft, '2026-11-29') };
  assert.equal(questionSummary(done, 'l1').expansions, 1);
  assert.deepEqual(done.extras.l1.expansion.last, { base, reason, contrast });
  assert.equal(done.extras.l1.expansion.draft, undefined);
  assert.deepEqual(done.activeDays, ['2026-11-29']);
  assert.deepEqual(done.turns, initial.turns);
  assert.equal(finishExpansion(done, 'l1', draft, '2026-11-29'), done);
});
