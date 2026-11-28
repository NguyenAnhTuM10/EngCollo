import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addDays,
  daysThisWeek,
  isDue,
  joinSpeech,
  nextBox,
  nextDue,
  streak,
  suggestTarget,
  nextStepBand,
  checkFrame,
  hasConcreteDetail,
  dayLabel,
  weekStart,
} from '../src/lib/logic.ts';

test('A2 and B1 learners are pointed at 6.5, stronger learners higher', () => {
  assert.equal(suggestTarget('l4'), 6.5);
  assert.equal(suggestTarget('l5'), 6.5);
  assert.equal(suggestTarget('l6'), 7);
  assert.equal(suggestTarget('l7'), 7.5);
});

test('the next step is about one band above the learner, never above the goal', () => {
  assert.equal(nextStepBand('l4', 6.5), 5);
  assert.equal(nextStepBand('l5', 6.5), 6);
  assert.equal(nextStepBand('l6', 6), 6);
  assert.equal(nextStepBand('l7', 7), 7);
});

test('answer frame: point, reason, example; Part 3 adds a contrast from B1+', () => {
  const done = (parts) => parts.filter((p) => p.done).map((p) => p.key);
  assert.deepEqual(done(checkFrame('I like it.', 1, 'l5')), []);
  assert.deepEqual(done(checkFrame('Yes, I really like cooking because it relaxes me.', 1, 'l5')), ['point', 'reason']);
  assert.deepEqual(
    done(checkFrame('Yes, I really like cooking because it relaxes me. For example, last week I made pho.', 1, 'l5')),
    ['point', 'reason', 'example'],
  );
  assert.ok(checkFrame('I think so because it is cheap.', 3, 'l6').some((p) => p.key === 'contrast'));
  assert.ok(!checkFrame('I think so because it is cheap.', 3, 'l5').some((p) => p.key === 'contrast'));
});

test('A2 Part 1 only asks for a point and a reason', () => {
  assert.deepEqual(checkFrame('I like it because it is fun.', 1, 'l4').map((p) => p.key), ['point', 'reason']);
});

test('Part 2 frame checks length against the level goal', () => {
  const story =
    'It was last summer. I went to Da Nang with my family. The beach was beautiful. We swam in the sea and took a lot of photos together. We ate seafood every day. I felt really happy because we rarely travel together.';
  const a2 = checkFrame(story, 2, 'l4');
  const b2 = checkFrame(story, 2, 'l7');
  assert.equal(a2.find((p) => p.key === 'length').done, true);
  assert.equal(b2.find((p) => p.key === 'length').done, false);
  assert.ok(a2.every((p) => p.done));
});

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('streak is 0 with no activity', () => {
  assert.equal(streak([], '2026-11-13'), 0);
});

test('streak counts consecutive days ending today', () => {
  assert.equal(streak(['2026-11-11', '2026-11-12', '2026-11-13'], '2026-11-13'), 3);
});

test('streak survives when today has not been done yet', () => {
  assert.equal(streak(['2026-11-11', '2026-11-12'], '2026-11-13'), 2);
});

test('one rest day does not break the streak', () => {
  assert.equal(streak(['2026-11-09', '2026-11-11', '2026-11-13'], '2026-11-13'), 3);
  assert.equal(streak(['2026-11-10', '2026-11-11'], '2026-11-13'), 2);
});

test('two rest days in a row break the streak', () => {
  assert.equal(streak(['2026-11-08', '2026-11-09', '2026-11-12', '2026-11-13'], '2026-11-13'), 2);
  assert.equal(streak(['2026-11-09', '2026-11-10'], '2026-11-13'), 0);
});

test('streak ignores duplicate and future days', () => {
  assert.equal(streak(['2026-11-13', '2026-11-13', '2026-11-20'], '2026-11-13'), 1);
});

test('weekStart returns Monday', () => {
  assert.equal(weekStart('2026-11-13'), '2026-11-09'); // Friday
  assert.equal(weekStart('2026-11-09'), '2026-11-09'); // Monday
  assert.equal(weekStart('2026-11-15'), '2026-11-09'); // Sunday
});

test('daysThisWeek counts distinct days since Monday', () => {
  const days = ['2026-11-08', '2026-11-09', '2026-11-09', '2026-11-12', '2026-11-13'];
  assert.equal(daysThisWeek(days, '2026-11-13'), 3);
});

test('Leitner box moves up when remembered, back to 1 when not, and caps at 5', () => {
  assert.equal(nextBox(1, true), 2);
  assert.equal(nextBox(5, true), 5);
  assert.equal(nextBox(4, false), 1);
});

test('nextDue follows 1, 2, 4, 7, 14 day intervals', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((box) => nextDue(box, '2026-11-13')),
    ['2026-11-14', '2026-11-15', '2026-11-17', '2026-11-20', '2026-11-27'],
  );
});

test('isDue is true on and after the due day', () => {
  assert.equal(isDue('2026-11-13', '2026-11-13'), true);
  assert.equal(isDue('2026-11-12', '2026-11-13'), true);
  assert.equal(isDue('2026-11-14', '2026-11-13'), false);
});

test('joinSpeech appends recognised words to existing text', () => {
  assert.equal(joinSpeech('', ' I think so '), 'I think so');
  assert.equal(joinSpeech('I think so. ', 'Because it helps'), 'I think so. Because it helps');
  assert.equal(joinSpeech('Typed text', '   '), 'Typed text');
});

test('concrete details: names inside a sentence, numbers or times count; the sentence-initial word does not', () => {
  assert.ok(hasConcreteDetail('I go to a café near Hoan Kiem Lake.'));
  assert.ok(hasConcreteDetail('I started two years ago.'));
  assert.ok(hasConcreteDetail('I was 12 years old.'));
  assert.ok(!hasConcreteDetail('My favourite place is a small park. It is quiet.'));
});

test('dayLabel: today, yesterday, otherwise dd/mm', () => {
  assert.equal(dayLabel('2026-11-28', '2026-11-28'), 'hôm nay');
  assert.equal(dayLabel('2026-11-27', '2026-11-28'), 'hôm qua');
  assert.equal(dayLabel('2026-11-20', '2026-11-28'), '20/11');
  assert.equal(dayLabel('2026-11-30', '2026-12-01'), 'hôm qua');
  assert.equal(dayLabel('2025-12-31', '2026-01-01'), 'hôm qua');
  assert.equal(dayLabel('2025-03-05', '2026-11-28'), '05/03');
  assert.equal(dayLabel('', '2026-11-28'), '');
});
