import assert from 'node:assert/strict';
import { test } from 'node:test';

import { UNITS } from '../src/data/lessons.ts';
import {
  buildDrill,
  buildDeepDrill,
  checkOwnSentence,
  CONNECTOR_CHOICES,
  drillItems,
  highlight,
  sameWords,
  sentenceWords,
  shuffle,
  toDrillItem,
  withRetry,
  chunkSentence,
  quickRecall,
  recallWord,
} from '../src/lib/drill.ts';
import { joinSentences } from '../src/lib/offline.ts';

const edu = UNITS.find((u) => u.id === 'education');
const pool = edu.phrases.map(toDrillItem);
const item = (name) => pool.find((p) => p.phrase === name);
const kinds = (run) => run.map((e) => e.kind);

test('C-03 Luyện sâu uses only productive kinds and a miss returns once at the end', () => {
  const run = buildDeepDrill([item('learn from mistakes'), item('a solid foundation')], pool);
  assert.deepEqual([...new Set(kinds(run))], ['match', 'gap', 'order', 'write']);
  const missed = run.findIndex((e) => e.kind === 'order');
  const retried = withRetry(run, missed);
  assert.equal(retried.length, run.length + 1);
  assert.equal(retried.at(-1).kind, 'order');
  assert.equal(retried.at(-1).again, true);
  assert.deepEqual(withRetry(retried, retried.length - 1), retried);
});

test('one phrase: meet → recognise → hear → whole phrase in context → partner word → build → write', () => {
  const run = buildDrill([item('learn from mistakes')], pool);
  assert.deepEqual(kinds(run), ['intro', 'meaning', 'listen', 'chunk', 'gap', 'order', 'write']);
});

test('three phrases: each is met and recognised before any production, write comes last', () => {
  const run = buildDrill([item('a solid foundation'), item('go hand in hand'), item('learn from mistakes')], pool);
  assert.deepEqual(kinds(run).slice(0, 8), ['intro', 'meaning', 'intro', 'meaning', 'intro', 'meaning', 'match', 'listen']);
  assert.equal(run.filter((e) => e.kind === 'chunk').length, 3, 'each phrase is picked whole in context');
  assert.equal(run.filter((e) => e.kind === 'gap').length, 0, 'no partner-word gaps in a three-phrase run');
  assert.equal(run.at(-1).kind, 'write');
  assert.equal(run.filter((e) => e.kind === 'order').length, 2, 'at most two sentence builds');
  assert.ok(run.length <= 14, `run is short enough for a phone session (${run.length})`);
  assert.equal(new Set(run.map((e) => e.id)).size, run.length, 'ids are unique');
});

test('at most three phrases are practised at once', () => {
  const run = buildDrill(pool.slice(0, 5), pool);
  assert.equal(run.filter((e) => e.kind === 'intro').length, 3);
});

test('choices hold the right phrase exactly once among three options', () => {
  for (const ex of buildDrill([item('job prospects'), item('hands-on experience')], pool)) {
    if (ex.kind !== 'meaning' && ex.kind !== 'listen' && ex.kind !== 'chunk') continue;
    assert.equal(ex.options.length, 3, ex.id);
    assert.equal(ex.options[ex.answer], ex.item.phrase, ex.id);
    assert.equal(new Set(ex.options).size, 3, ex.id);
  }
});

test('wrong options are other whole phrases, never a misspelt right one', () => {
  const run = buildDrill([item('learn from mistakes'), item('a solid foundation')], pool);
  const names = new Set(pool.map((p) => p.phrase));
  for (const ex of run) {
    if (ex.kind === 'meaning' || ex.kind === 'listen' || ex.kind === 'chunk') for (const o of ex.options) assert.ok(names.has(o), `${ex.id}: ${o}`);
  }
});

test('the whole phrase is blanked out of its example, articles and verb forms included', () => {
  assert.equal(chunkSentence(item('a solid foundation')), 'Theory gives students ____.');
  assert.equal(chunkSentence(item('learn from mistakes')), 'Students ____ when they practise.');
  assert.equal(chunkSentence(item('spark my interest in')), 'My teacher ____ history.');
  const tech = UNITS.find((u) => u.id === 'technology').phrases.map(toDrillItem);
  assert.equal(chunkSentence(tech.find((p) => p.phrase.includes('glued'))), 'Many teenagers ____ all day.');
  for (const unit of UNITS) for (const p of unit.phrases) assert.ok(chunkSentence(toDrillItem(p))?.includes('____'), `${unit.id}: ${p.phrase}`);
});

test('match pairs: at least three, meanings shuffled, every meaning belongs to one phrase', () => {
  const match = buildDrill([item('a solid foundation'), item('go hand in hand')], pool).find((e) => e.kind === 'match');
  assert.equal(match.pairs.length, 3);
  assert.notDeepEqual(match.meanings, match.pairs.map((p) => p.meaning));
  assert.deepEqual([...match.meanings].sort(), match.pairs.map((p) => p.meaning).sort());
});

test('sentence tiles hold every word of the example plus wrong partner words, never in order', () => {
  for (const p of pool) {
    const order = buildDrill([p, pool[0] === p ? pool[1] : pool[0]], pool).find((e) => e.kind === 'order' && e.item === p);
    assert.deepEqual(order.answer, sentenceWords(p.example));
    for (const w of order.answer) assert.ok(order.tiles.includes(w), `${p.phrase}: missing tile ${w}`);
    assert.ok(order.tiles.length > order.answer.length, `${p.phrase}: needs at least one distractor tile`);
    assert.ok(!sameWords(order.tiles.slice(0, order.answer.length), order.answer), `${p.phrase}: tiles already in order`);
  }
});

test('checking tiles ignores case only', () => {
  assert.ok(sameWords(['theory', 'gives'], ['Theory', 'gives']));
  assert.ok(!sameWords(['gives', 'Theory'], ['Theory', 'gives']));
});

test('a missed exercise comes back once, reshuffled; intro, match and write never do', () => {
  const run = buildDrill([item('learn from mistakes')], pool);
  const gapAt = run.findIndex((e) => e.kind === 'gap');
  const once = withRetry(run, gapAt);
  assert.equal(once.length, run.length + 1);
  const again = once.at(-1);
  assert.equal(again.again, true);
  assert.equal(again.quiz.options[again.quiz.answerIndex], 'from');
  assert.notDeepEqual(again.quiz.options, run[gapAt].quiz.options);
  assert.equal(withRetry(once, gapAt).length, once.length, 'not twice');
  assert.equal(withRetry(once, once.length - 1).length, once.length, 'a retry is not retried');
  assert.equal(withRetry(run, 0).length, run.length, 'intro');
  assert.equal(withRetry(run, run.length - 1).length, run.length, 'write');
});

test('own sentence counts when it uses a practised phrase and is a real sentence', () => {
  const phrases = ['a solid foundation', 'learn from mistakes'];
  assert.deepEqual(checkOwnSentence('My first job gave me a solid foundation.', phrases), { used: 'a solid foundation', longEnough: true });
  assert.deepEqual(checkOwnSentence('I learned a lot from my mistakes', phrases), { used: 'learn from mistakes', longEnough: true });
  assert.deepEqual(checkOwnSentence('a solid foundation', phrases), { used: 'a solid foundation', longEnough: false });
  assert.equal(checkOwnSentence('I like my school very much.', phrases).used, null);
});

test('joining two sentences keeps "I" and acronyms, and places each linking word correctly', () => {
  const a = 'Theory gives students a solid foundation.';
  assert.equal(joinSentences(a, 'Practice helps them learn.', 'and'), 'Theory gives students a solid foundation, and practice helps them learn.');
  assert.equal(joinSentences(a, 'I learn from my mistakes.', 'because'), 'Theory gives students a solid foundation because I learn from my mistakes.');
  assert.equal(joinSentences(a, 'AI tools help too.', 'while'), 'Theory gives students a solid foundation, while AI tools help too.');
  assert.equal(joinSentences(a, 'Students feel confident.', 'as a result'), 'Theory gives students a solid foundation. As a result, students feel confident.');
});

test('every level offers four linking words, and each can build a sentence', () => {
  for (const [level, list] of Object.entries(CONNECTOR_CHOICES)) {
    assert.equal(list.length, 4, level);
    for (const c of list) {
      const joined = joinSentences('A b.', 'C d.', c).toLowerCase();
      assert.ok(joined.startsWith('a b') && joined.includes(c) && joined.endsWith('c d.'), `${level} ${c}: ${joined}`);
    }
  }
});

test('every topic phrase can be practised offline', () => {
  for (const unit of UNITS) {
    for (const p of unit.phrases) {
      const run = buildDrill([toDrillItem(p)], unit.phrases.map(toDrillItem));
      assert.ok(run.some((e) => e.kind === 'gap'), `${unit.id}: "${p.phrase}" has no gap-fill`);
    }
  }
});

test('shuffle is deterministic per seed', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], 'x'), shuffle([1, 2, 3, 4, 5], 'x'));
});

test('lesson phrases borrow gap-fill data from the bank and keep the learner’s own words', () => {
  const items = drillItems(
    [
      { phrase: 'learn from mistakes', meaning: 'học từ sai lầm', example: 'Students learn from their mistakes.', variations: [], fromYou: 'mistakes' },
      { phrase: 'a steep learning curve', meaning: 'phải học nhiều trong thời gian ngắn', example: 'My first job had a steep learning curve.', variations: [] },
    ],
    edu.phrases,
  );
  assert.equal(items[0].blank.word, 'from');
  assert.equal(items[0].fromYou, 'mistakes');
  assert.equal(items[1].blank, undefined);
  const run = buildDrill(items, pool);
  assert.ok(run.some((e) => e.kind === 'gap' && e.item.phrase === 'learn from mistakes'));
  assert.ok(!run.some((e) => e.kind === 'gap' && e.item.phrase === 'a steep learning curve'));
});

test('the phrase is highlighted inside its example, even when inflected', () => {
  const parts = highlight('Students learn from their mistakes when they practise.', 'learn from mistakes');
  assert.deepEqual(parts.filter((p) => p.strong).map((p) => p.text.trim()), ['learn from', 'mistakes']);
  assert.equal(parts.map((p) => p.text).join(''), 'Students learn from their mistakes when they practise.');
  assert.deepEqual(highlight('My teacher sparked my interest in history.', 'spark my interest in').filter((p) => p.strong).map((p) => p.text.trim()), ['sparked', 'interest in']);
});

// ---- Nhớ nhanh (C-02) ----

const di = (phrase, word) => ({ phrase, meaning: 'm', example: 'e', ...(word ? { blank: { word, wrong: ['x', 'y'], explain: '' } } : {}) });
const wholeWord = (word, phrase) => new RegExp(`(^|[^A-Za-z-])${word}(?=$|[^A-Za-z-])`, 'i').test(phrase);

test('quickRecall: canonical card, wrong options are whole words from other phrases, stable per seed', () => {
  const chosen = [di('make my parents proud', 'proud'), di('do well at school', 'well'), di('make their day', 'day')];
  const cards = quickRecall(chosen, [], 's1');
  assert.equal(cards.length, 3);
  assert.equal(cards[0].prompt, 'make my parents ___');
  assert.equal(cards[0].answer, 'proud');
  assert.deepEqual([...cards[0].options].sort(), ['day', 'proud', 'well']);
  assert.deepEqual(quickRecall(chosen, [], 's1'), cards);
});

test('quickRecall: falls back to bank phrases for wrong words, never duplicates or the answer', () => {
  const bank = [di('make their day', 'day'), di('keep in Day', 'day'), di('go far', 'far')];
  const [card] = quickRecall([di('make my parents proud', 'proud')], bank, 's');
  assert.equal(card.options.length, 3);
  assert.deepEqual([...card.options].sort(), ['day', 'far', 'proud']);
  const [few] = quickRecall([di('make my parents proud', 'proud')], [], 's');
  assert.deepEqual(few.options, ['proud']);
});

test('recallWord: blank word inside the phrase wins, fallback skips function words', () => {
  assert.equal(recallWord(di('develop a deeper understanding')), 'understanding');
  assert.equal(recallWord(di('pursue my passion')), 'passion');
  assert.equal(recallWord(di('Make my parents Proud', 'proud')), 'Proud');
  assert.equal(recallWord(di('do well at school', 'well')), 'well');
  assert.equal(recallWord(di('do well at school', 'zzz')), 'school');
  assert.equal(recallWord(di('give something to someone')), 'give');
});

test('recallWord: the two real fallback phrases in the bank', () => {
  const all = UNITS.flatMap((u) => u.phrases);
  for (const [phrase, word] of [['develop a deeper understanding', 'understanding'], ['pursue my passion', 'passion']]) {
    const p = all.find((x) => x.phrase === phrase);
    assert.ok(p, phrase);
    assert.equal(recallWord(toDrillItem(p)), word);
  }
});

test('quickRecall over every real unit: blank ___, whole-word answer, 3 distinct options from other phrases', () => {
  for (const unit of UNITS) {
    const items = unit.phrases.map(toDrillItem);
    for (const it of items) {
      const [card] = quickRecall([it], items, 'seed');
      const ctx = `${unit.id}: ${it.phrase}`;
      assert.ok(card.prompt.includes('___'), ctx);
      assert.ok(wholeWord(card.answer, it.phrase), ctx);
      assert.equal(card.options.length, 3, ctx);
      assert.equal(new Set(card.options.map((o) => o.toLowerCase())).size, 3, ctx);
      const others = items.filter((x) => x !== it).map(recallWord);
      for (const o of card.options.filter((x) => x !== card.answer)) {
        assert.ok(others.includes(o), `${ctx}: ${o}`);
        assert.notEqual(o.toLowerCase(), card.answer.toLowerCase(), ctx);
      }
    }
  }
});

test('a phrase starting with "a" keeps "the" inside its gap ("enjoy ____", never "enjoy the ____")', () => {
  const home = UNITS.find((u) => u.id === 'hometown').phrases.map(toDrillItem);
  const fast = home.find((p) => p.phrase === 'a fast pace of life');
  assert.equal(fast.example, 'Many young people enjoy the fast pace of life in the city.');
  assert.equal(chunkSentence(fast), 'Many young people enjoy ____ in the city.');
});
