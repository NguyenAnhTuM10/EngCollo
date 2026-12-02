import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { GIOT, giotFor } from '../src/data/giot.ts';
import { UNITS } from '../src/data/lessons.ts';
import { usesPhrase } from '../src/lib/offline.ts';

const lessonsById = new Map(UNITS.flatMap((u) => u.lessons.map((l) => [l.id, l])));
const ALLOWED_CAPITALS = new Set(['I', "I'm", "I've", "I'd", 'AI']);

/** Returns any unexpected capitalised words in a chip sentence (outside sentence starts and I/I'm/I've/I'd/AI). */
function unexpectedCapitals(text) {
  const bad = [];
  for (const rawSentence of text.split(/[.!?]+/)) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;
    const tokens = sentence.split(/\s+/);
    for (const [idx, raw] of tokens.entries()) {
      const word = raw.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
      if (!word) continue;
      if (ALLOWED_CAPITALS.has(word) && word === 'AI') continue;
      if (idx === 0) {
        if (/[A-Z]/.test(word.slice(1))) bad.push(word);
      } else if (/[A-Z]/.test(word) && !ALLOWED_CAPITALS.has(word)) {
        bad.push(word);
      }
    }
  }
  return bad;
}

test('every giot.json key is an IELTS lesson, every IELTS lesson has Giọt content, and giotFor resolves them', () => {
  for (const id of Object.keys(GIOT)) assert.ok(lessonsById.has(id), `giot.json key '${id}' is not an IELTS lesson`);
  assert.equal(lessonsById.size, 24, 'expected 24 IELTS lessons');
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      assert.ok(GIOT[lesson.id], `giot.json is missing lesson '${lesson.id}' of unit '${unit.id}'`);
      assert.equal(giotFor(lesson.id), GIOT[lesson.id]);
    }
  }
  assert.equal(giotFor('no-such-lesson'), undefined);
});

test('usesPhrase matches brief standard examples (AC3 / section 6)', () => {
  assert.equal(usesPhrase('My hometown is famous for its fresh seafood.', 'be famous for'), true);
  assert.equal(usesPhrase('My hometown is well known for seafood.', 'be famous for'), false);
});

test('every option sentence contains its focus phrase and options within a lesson are distinct', () => {
  for (const [lessonId, data] of Object.entries(GIOT)) {
    const seenEn = new Set();
    for (const idea of data.ideas) {
      for (const opt of idea.options) {
        assert.ok(
          usesPhrase(opt.en, opt.phrase),
          `${lessonId}/${idea.id}/${opt.id}: phrase '${opt.phrase}' not found in "${opt.en}"`,
        );
        const key = opt.en.trim().toLowerCase();
        assert.ok(!seenEn.has(key), `${lessonId}/${idea.id}/${opt.id}: duplicate option sentence "${opt.en}"`);
        seenEn.add(key);
      }
    }
  }
});

test('every focus phrase of each lesson is used by at least 2 options', () => {
  for (const [lessonId, data] of Object.entries(GIOT)) {
    const lesson = lessonsById.get(lessonId);
    assert.ok(lesson, `missing IELTS lesson '${lessonId}'`);
    const counts = new Map(lesson.focus.map((p) => [p, 0]));
    for (const idea of data.ideas) {
      for (const opt of idea.options) {
        if (counts.has(opt.phrase)) counts.set(opt.phrase, counts.get(opt.phrase) + 1);
      }
    }
    for (const [phrase, count] of counts.entries()) {
      assert.ok(count >= 2, `${lessonId}: focus phrase '${phrase}' only appears in ${count} option(s), need >= 2`);
    }
  }
});

test('every sample contains all its declared phrases and combined samples cover all focus phrases', () => {
  for (const [lessonId, data] of Object.entries(GIOT)) {
    const lesson = lessonsById.get(lessonId);
    assert.ok(lesson, `missing IELTS lesson '${lessonId}'`);
    const covered = new Set();
    for (const sample of data.samples) {
      const fullText = sample.sentences.join(' ');
      for (const phrase of sample.phrases) {
        assert.ok(
          usesPhrase(fullText, phrase),
          `${lessonId}/sample '${sample.id}': phrase '${phrase}' not found in "${fullText}"`,
        );
        covered.add(phrase);
      }
    }
    for (const phrase of lesson.focus) {
      assert.ok(covered.has(phrase), `${lessonId}: focus phrase '${phrase}' missing across samples`);
    }
  }
});

test('chip sentences (ideas and options) have no capitals outside sentence starts and I/I\'m/I\'ve/I\'d', () => {
  for (const [lessonId, data] of Object.entries(GIOT)) {
    for (const idea of data.ideas) {
      const ideaBad = unexpectedCapitals(idea.en);
      assert.deepEqual(ideaBad, [], `${lessonId}/${idea.id} idea.en has unexpected capitals: "${idea.en}"`);
      for (const opt of idea.options) {
        const optBad = unexpectedCapitals(opt.en);
        assert.deepEqual(optBad, [], `${lessonId}/${idea.id}/${opt.id} option.en has unexpected capitals: "${opt.en}"`);
      }
    }
  }
});

test('content/giot.json has no emojis and uses straight apostrophes/quotes', () => {
  const raw = readFileSync(new URL('../content/giot.json', import.meta.url), 'utf8');
  assert.equal(/\p{Extended_Pictographic}/u.test(raw), false, 'content/giot.json must not contain emoji characters');
  assert.equal(/[‘’“”]/.test(raw), false, 'content/giot.json must use straight quotes only');
});
