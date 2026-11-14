import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findTalkLesson, suggestedTalkLesson, TALK_TOPICS, TOTAL_TALK_LESSONS } from '../src/data/talk.ts';
import { buildDrill, checkOwnSentence, chunkSentence, toDrillItem } from '../src/lib/drill.ts';
import { quizFrom, usesPhrase } from '../src/lib/offline.ts';

const allPhrases = TALK_TOPICS.flatMap((t) => t.phrases);

test('every conversation phrase is used in its example and can be practised whole and in parts', () => {
  for (const p of allPhrases) {
    assert.ok(usesPhrase(p.example, p.phrase), `"${p.phrase}" not found in "${p.example}"`);
    assert.ok(chunkSentence(toDrillItem(p))?.includes('____'), `${p.phrase}: no whole-phrase gap`);
    const quiz = quizFrom(p);
    assert.ok(quiz.sentence.includes('____'), `${p.phrase}: quiz word "${p.blank.word}" missing from example`);
    assert.equal(quiz.options[quiz.answerIndex], p.blank.word);
    assert.equal(new Set(quiz.options).size, 3, p.phrase);
    assert.ok(p.meaning && p.variations.length >= 2, p.phrase);
  }
  assert.equal(new Set(allPhrases.map((p) => p.phrase)).size, allPhrases.length, 'phrases are unique');
});

test('six topics, twelve lessons of three phrases; each topic phrase is taught exactly once', () => {
  assert.equal(TALK_TOPICS.length, 6);
  assert.equal(TOTAL_TALK_LESSONS, 12);
  for (const topic of TALK_TOPICS) {
    const taught = topic.lessons.flatMap((l) => l.phrases);
    assert.deepEqual([...taught].sort(), topic.phrases.map((p) => p.phrase).sort(), topic.id);
    for (const lesson of topic.lessons) {
      assert.equal(lesson.phrases.length, 3, lesson.id);
      assert.ok(lesson.title && lesson.scene.vi && lesson.scene.line, lesson.id);
      assert.equal(findTalkLesson(lesson.id).topic, topic);
    }
  }
});

test('a lesson runs as one practice set ending with the learner’s own reply', () => {
  for (const topic of TALK_TOPICS) {
    for (const lesson of topic.lessons) {
      const items = lesson.phrases.map((name) => toDrillItem(topic.phrases.find((p) => p.phrase === name)));
      const run = buildDrill(items, topic.phrases.map(toDrillItem));
      assert.ok(run.length >= 10 && run.length <= 14, `${lesson.id}: ${run.length}`);
      assert.equal(run.at(-1).kind, 'write');
    }
  }
});

test('natural replies to each scene count as using a phrase', () => {
  const replies = {
    'talk-1': 'Yes, maybe we can have a chat over there.',
    'talk-2': "Oh no! Let's keep in touch, okay?",
    'food-1': "Let's grab a bite near the office.",
    'food-2': "No thanks, let's ask for the bill.",
    'shop-1': "I'll probably go window shopping.",
    'shop-2': 'Yes, can I try this dress on?',
    'move-1': 'Sorry, I got stuck in traffic.',
    'move-2': "Not really, it's ten minutes on foot.",
    'day-1': "You should take a break for a while.",
    'day-2': 'Yes, I have a day off tomorrow.',
    'feel-1': 'I think it makes sense.',
    'feel-2': "Take it easy, you'll be great.",
  };
  for (const [id, reply] of Object.entries(replies)) {
    const lesson = findTalkLesson(id).lesson;
    const result = checkOwnSentence(reply, lesson.phrases);
    assert.ok(result.used && result.longEnough, `${id}: "${reply}"`);
  }
});

test('the next suggested conversation lesson skips the ones already done', () => {
  assert.equal(suggestedTalkLesson({}).id, 'talk-1');
  assert.equal(suggestedTalkLesson({ 'talk-1': '2026-11-14' }).id, 'talk-2');
});
