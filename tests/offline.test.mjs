import assert from 'node:assert/strict';
import { test } from 'node:test';

import { UNITS, findLesson } from '../src/data/lessons.ts';
import { matchPhrases, offlineTurn, quizFrom, usesPhrase } from '../src/lib/offline.ts';

const edu = UNITS.find((u) => u.id === 'education');
const lesson = findLesson('edu-1').lesson;
const base = { lessonId: 'edu-1', level: 'l5', targetBand: 6.5, question: lesson.question };

test('every topic phrase has a quiz that blanks a word from its example', () => {
  for (const unit of UNITS) {
    for (const p of unit.phrases) {
      const quiz = quizFrom(p);
      assert.ok(quiz.sentence.includes('____'), `${unit.id}: "${p.phrase}" example lacks "${p.blank.word}"`);
      assert.equal(quiz.options.length, 3);
      assert.equal(quiz.options[quiz.answerIndex], p.blank.word);
      assert.ok(p.triggers.every((t) => t === t.toLowerCase()), `${p.phrase}: triggers must be lower case`);
    }
  }
});

test('every lesson has samples, a builder and focus phrases that exist in its topic', () => {
  for (const unit of UNITS) {
    for (const l of unit.lessons) {
      assert.ok(l.sample.simple && l.sample.strong && l.builder.combined, l.id);
      assert.ok(l.focus.length >= 2, l.id);
      for (const name of l.focus) assert.ok(unit.phrases.some((p) => p.phrase === name), `${l.id}: unknown focus "${name}"`);
    }
  }
});

test('different answers get different phrases, each tied to the learner’s own words', () => {
  const a = matchPhrases('I think we need basic knowledge first, then we learn when we make mistakes.', edu.phrases, lesson.focus);
  const b = matchPhrases('Practice is better because I can get experience and a better job later.', edu.phrases, lesson.focus);
  assert.deepEqual(a.map((m) => m.item.phrase), ['a solid foundation', 'learn from mistakes']);
  assert.deepEqual(a.map((m) => m.fromYou), ['basic knowledge', 'mistakes']);
  assert.deepEqual(b.map((m) => m.item.phrase), ['hands-on experience', 'job prospects']);
  assert.notDeepEqual(a.map((m) => m.item.phrase), b.map((m) => m.item.phrase));
});

test('a phrase the learner already used is not offered again', () => {
  const m = matchPhrases('Theory gives a solid foundation and I learn from mistakes.', edu.phrases, lesson.focus);
  assert.ok(!m.some((x) => x.item.phrase === 'a solid foundation'));
});

test('a very short answer still gets focus suggestions, marked as not from the learner', () => {
  const m = matchPhrases('Theory.', edu.phrases, lesson.focus);
  assert.equal(m.length, 2);
  assert.ok(m.every((x) => x.fromYou === undefined));
});

test('usesPhrase accepts small changes around fixed parts', () => {
  assert.ok(usesPhrase('they put it into practice', 'put something into practice'));
  assert.ok(usesPhrase('Teens are glued to their phones', "be glued to one's phone"));
  assert.ok(usesPhrase('it has a huge impact on health', 'have a huge impact on'));
  assert.ok(!usesPhrase('they practise a lot', 'put something into practice'));
  assert.ok(usesPhrase('Students learn from their mistakes.', 'learn from mistakes'));
  assert.ok(usesPhrase('Theory and practice goes hand in hand', 'go hand in hand'));
  assert.ok(!usesPhrase('I learn English from teachers who forgive mistakes', 'learn from mistakes'));
  assert.ok(usesPhrase('It gave me a really solid foundation.', 'a solid foundation'));
});

test('usesPhrase understands -ing, doubled consonants, y → ies and common irregular verbs', () => {
  assert.ok(usesPhrase("I'm not good at making small talk.", 'make small talk'));
  assert.ok(usesPhrase('I made a mistake in my email.', 'make a mistake'));
  assert.ok(usesPhrase('We got stuck in traffic.', 'get stuck in traffic'));
  assert.ok(usesPhrase('We are getting lost.', 'get lost'));
  assert.ok(usesPhrase('We went window shopping.', 'go window shopping'));
  assert.ok(usesPhrase('He rarely loses his temper.', "lose one's temper"));
  assert.ok(usesPhrase('She studies hard.', 'study hard'));
  assert.ok(usesPhrase('I caught up with my friends.', 'catch up with'));
  assert.ok(!usesPhrase('I make friends easily.', 'make a mistake'));
});

test('every topic phrase counts as used in its own example sentence', () => {
  for (const unit of UNITS) {
    for (const p of unit.phrases) assert.ok(usesPhrase(p.example, p.phrase), `${unit.id}: "${p.phrase}" not found in "${p.example}"`);
  }
});

test('offline answers are labelled as samples and follow the target band', () => {
  const high = offlineTurn({ ...base, kind: 'answer', answer: 'I need basic knowledge.' }, lesson, edu.phrases);
  const low = offlineTurn({ ...base, targetBand: 5.5, kind: 'answer', answer: 'I need basic knowledge.' }, lesson, edu.phrases);
  assert.equal(high.source, 'sample');
  assert.equal(high.target, lesson.sample.strong);
  assert.equal(low.target, lesson.sample.simple);
  assert.equal(high.collocations[0].fromYou, 'basic knowledge');
});

test('offline recall counts phrases the learner reused', () => {
  const r = offlineTurn(
    { ...base, kind: 'recall', attempt: 'Theory and practice go hand in hand.', phrases: ['go hand in hand', 'a solid foundation'] },
    lesson,
    edu.phrases,
  );
  assert.deepEqual(r.usedPhrases, ['go hand in hand']);
});

test('in chunks mode, chosen phrases are never suggested again and no filler is added', () => {
  const chosen = ['a solid foundation', 'go hand in hand'];
  const m = matchPhrases('We need basic knowledge and both are important.', edu.phrases, lesson.focus, 2, chosen);
  assert.ok(m.every((x) => !chosen.includes(x.item.phrase)));
  assert.deepEqual(matchPhrases('Theory.', edu.phrases, lesson.focus, 2, chosen), []);
});

test('chunks-mode praise names a chosen phrase the learner used', () => {
  const fb = offlineTurn(
    { ...base, kind: 'answer', answer: 'Theory and practice go hand in hand.', chosenPhrases: ['go hand in hand'] },
    lesson,
    edu.phrases,
  );
  assert.ok(fb.praise.includes('go hand in hand'));
});

test('the right quiz answer is not always in the same position', () => {
  const positions = new Set(UNITS.flatMap((u) => u.phrases).map((p) => quizFrom(p).answerIndex));
  assert.equal(positions.size, 3);
});

test('every topic follows Part 1 → Part 2 → Part 3 and has one cue card', () => {
  for (const unit of UNITS) {
    const parts = unit.lessons.map((l) => l.part);
    assert.deepEqual(parts, [...parts].sort((a, b) => a - b), unit.id);
    const cards = unit.lessons.filter((l) => l.part === 2);
    assert.equal(cards.length, 1, unit.id);
    assert.ok(cards[0].bullets.length >= 3, unit.id);
  }
  assert.equal(UNITS[0].id, 'hometown', 'concrete topics come first');
});

test('the simple Part 2 sample is long enough for an A2 learner', async () => {
  const { checkFrame } = await import('../src/lib/logic.ts');
  for (const unit of UNITS) {
    const card = unit.lessons.find((l) => l.part === 2);
    assert.ok(checkFrame(card.sample.simple, 2, 'l4').every((p) => p.done), card.id);
  }
});

// ---- highlightSegments (result screen K-01, example E6) ----
import { highlightSegments } from '../src/lib/offline.ts';

test('E6: the phrase is highlighted as the learner said it, the rest stays plain', () => {
  const text = 'I rarely buy gifts for my parents. I think doing well at school is the best gift for them.';
  const segs = highlightSegments(text, ['do well at school', 'make someone proud']);
  assert.deepEqual(segs.filter((s) => s.phrase), [{ text: 'doing well at school', phrase: 'do well at school' }]);
  assert.equal(segs.map((s) => s.text).join(''), text);
});

test('highlightSegments: no match gives one plain segment', () => {
  assert.deepEqual(highlightSegments('Hello there.', ['make friends']), [{ text: 'Hello there.' }]);
  assert.deepEqual(highlightSegments('', ['x']), []);
});

test('highlightSegments: two phrases in one text, in order', () => {
  const text = 'I try to do well at school because I want to make my parents proud.';
  const segs = highlightSegments(text, ['make someone proud', 'do well at school']);
  assert.deepEqual(segs.filter((s) => s.phrase).map((s) => s.phrase), ['do well at school', 'make someone proud']);
  assert.equal(segs.map((s) => s.text).join(''), text);
});
