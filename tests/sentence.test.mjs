import assert from 'node:assert/strict';
import { test } from 'node:test';

import { UNITS } from '../src/data/lessons.ts';
import { PATTERN_BY_ID, PATTERNS } from '../src/data/patterns.ts';
import { PHRASE_USES } from '../src/data/uses.ts';
import { usesPhrase } from '../src/lib/offline.ts';
import {
  addLearned,
  checkBuilt,
  chunksSummary,
  CONNECTORS,
  connectPair,
  fits,
  formFor,
  joinConnector,
  joinWith,
  nextPhraseLevel,
  nextChunksStep,
  patternsFor,
  phraseListFor,
  pickPair,
  relationOf,
  skipsBuild,
  supportDefault,
  supportKeywords,
  supportLines,
  fullSentenceFor,
  lineSaid,
  topicProgress,
} from '../src/lib/sentence.ts';

const P = PATTERN_BY_ID;
const r03 = {
  uses: PHRASE_USES['home-3'],
  chosen: ['job opportunities', 'the cost of living', 'a fast pace of life'],
  built: {
    'job opportunities': { patternId: 'op-think', sentence: 'I think big cities offer more job opportunities.' },
    'the cost of living': { patternId: 'cause-because-of', sentence: 'Because of the cost of living, many young people share a flat.' },
    'a fast pace of life': { patternId: 'hab-used', sentence: "I'm not used to a fast pace of life." },
  },
  joined: {
    phrases: ['job opportunities', 'the cost of living'], relation: 'contrast', connector: 'although',
    sentence: 'Although big cities offer more job opportunities, because of the cost of living, many young people share a flat.',
  },
};

test('R-03 keywords follow the chosen order, connector and built pattern cues', () => {
  const lines = supportLines({ ...r03, level: 'keywords' });
  assert.deepEqual(lines.map(l => l.text), ['job opportunities · although', 'the cost of living · Because of…,', "a fast pace of life · I'm not used to…"]);
  assert.deepEqual(lines.map(l => l.phrases), r03.chosen.map(p => [p]));
  assert.equal(lineSaid(lines[0], r03.built['job opportunities'].sentence), true);
});

test('R-03 full starts with the joined line, which needs both phrases, and free hides every line', () => {
  const lines = supportLines({ ...r03, level: 'full' });
  assert.deepEqual(lines, [
    { text: r03.joined.sentence, phrases: r03.joined.phrases },
    { text: "I'm not used to a fast pace of life.", phrases: ['a fast pace of life'] },
  ]);
  for (const phrase of r03.joined.phrases) assert.equal(lineSaid(lines[0], phrase), false);
  assert.equal(lineSaid(lines[0], r03.joined.sentence), true);
  assert.deepEqual(supportLines({ ...r03, level: 'free' }), []);
  assert.equal(fullSentenceFor(r03.chosen[0], r03.uses, r03.built), r03.built[r03.chosen[0]].sentence);
});

test('R-03 without preparation uses easiest cues and individual hints', () => {
  const input = { ...r03, built: {}, joined: null };
  const texts = level => supportLines({ ...input, level }).map(l => l.text);
  assert.deepEqual(texts('keywords'), input.chosen.map(p => p + ' · ' + P[input.uses[p].patterns[0]].cue));
  assert.deepEqual(texts('full'), input.chosen.map(p => input.uses[p].hint));
});

test('R-03 full ignores a saved pair when one phrase is no longer chosen', () => {
  const phrase = r03.chosen[0];
  assert.deepEqual(supportLines({ ...r03, chosen: [phrase], level: 'full' }), [{ phrases: [phrase], text: r03.built[phrase].sentence }]);
});
const ids = (list) => list.map((p) => p.id);
const allPhrases = UNITS.flatMap((u) => u.phrases);
const bank = (name) => allPhrases.find((p) => p.phrase === name);
const lessonOf = (id) => {
  for (const unit of UNITS) {
    const lesson = unit.lessons.find((l) => l.id === id);
    if (lesson) return { unit, lesson };
  }
  return null;
};
/** Test-only phrases from man-hinh.md E8–E10 (not in the bank). */
const doWell = { phrase: 'do well at school', kind: 'verb', ing: 'doing well at school' };
const fastPace = bank('a fast pace of life');

// ---- Pattern Bank (AC1) and phrase kinds (AC2, AC3) ----

test('the Pattern Bank has 20–25 patterns, each complete, with unique ids', () => {
  assert.ok(PATTERNS.length >= 20 && PATTERNS.length <= 25, `${PATTERNS.length} patterns`);
  assert.equal(new Set(ids(PATTERNS)).size, PATTERNS.length);
  for (const p of PATTERNS) {
    for (const key of ['id', 'formula', 'vi', 'cue', 'example']) assert.ok(p[key]?.trim(), `${p.id}.${key}`);
    assert.ok(['easy', 'mid', 'hard'].includes(p.level), p.id);
    assert.ok(p.accepts.length > 0 && p.accepts.every((s) => ['noun', 'verb', 'ing', 'clause'].includes(s)), p.id);
    assert.ok(p.fixed.length > 0, p.id);
  }
});

test('every communicative function has at least 2 patterns', () => {
  for (const fn of ['opinion', 'habit', 'cause', 'result', 'contrast', 'concession', 'experience']) {
    assert.ok(PATTERNS.filter((p) => p.fn === fn).length >= 2, fn);
  }
});

test("each pattern's own example contains its fixed words", () => {
  for (const p of PATTERNS) {
    for (const part of p.fixed) assert.ok(usesPhrase(p.example, part), `${p.id}: "${part}" in "${p.example}"`);
  }
});

test('every bank phrase has a kind, and every verb phrase its -ing form', () => {
  assert.equal(allPhrases.length, 44);
  for (const p of allPhrases) {
    assert.ok(['noun', 'verb'].includes(p.kind), p.phrase);
    if (p.kind === 'verb') assert.ok(p.ing?.includes('ing'), `${p.phrase} needs ing`);
    else assert.equal(p.ing, undefined, `${p.phrase} is a noun: no ing`);
  }
});

test('every bank phrase fits at least 2 patterns, one of them easy', () => {
  for (const p of allPhrases) {
    const fit = patternsFor(p);
    assert.ok(fit.length >= 2, p.phrase);
    assert.ok(fit.some((x) => x.level === 'easy'), `${p.phrase} has no easy pattern`);
  }
});

// ---- E8 · patterns that fit a phrase, and checking a built sentence ----

test('E8.1 a fast pace of life: I\'m not used to + N, I find + N, N makes it difficult to; not I try to + V', () => {
  const fit = ids(patternsFor(fastPace));
  for (const id of ['hab-used', 'op-find', 'res-difficult']) assert.ok(fit.includes(id), id);
  assert.ok(!fit.includes('hab-try'));
});

test('E8.2 do well at school: I\'m not used to + V-ing (doing well at school), I try to + V; not the noun patterns', () => {
  const fit = ids(patternsFor(doWell));
  assert.ok(fit.includes('hab-used') && fit.includes('hab-try'));
  assert.ok(!fit.includes('op-find') && !fit.includes('res-difficult'));
  assert.equal(formFor(P['hab-used'], doWell), 'doing well at school');
  assert.equal(formFor(P['hab-try'], doWell), 'do well at school');
  assert.equal(formFor(P['hab-used'], fastPace), 'a fast pace of life');
});

test('E8.3 "I\'m not used to the fast pace of life." passes (the for a)', () => {
  assert.deepEqual(checkBuilt("I'm not used to the fast pace of life.", P['hab-used'], fastPace), { ok: true, missing: [] });
});

test('E8.4 without the phrase: not yet, missing the phrase', () => {
  assert.deepEqual(checkBuilt("I'm not used to the city.", P['hab-used'], fastPace), { ok: false, missing: ['phrase'] });
});

test('E8.5 without the pattern: not yet, missing the pattern', () => {
  assert.deepEqual(checkBuilt('The fast pace of life is stressful.', P['hab-used'], fastPace), { ok: false, missing: ['pattern'] });
});

// ---- E9 · connecting two ideas ----

const idea1 = 'Cities offer better career opportunities.';
const idea2 = 'The fast pace of life can be exhausting.';

test('E9.1–3 although / while / however', () => {
  assert.equal(joinWith(idea1, idea2, 'although'), 'Although cities offer better career opportunities, the fast pace of life can be exhausting.');
  assert.equal(joinWith(idea1, idea2, 'while'), 'While cities offer better career opportunities, the fast pace of life can be exhausting.');
  assert.equal(joinWith(idea1, idea2, 'however'), 'Cities offer better career opportunities. However, the fast pace of life can be exhausting.');
});

test('E9.4 plus + minus is a contrast; every contrast connector shows its structure', () => {
  assert.equal(relationOf('plus', 'minus'), 'contrast');
  assert.equal(relationOf('minus', 'plus'), 'contrast');
  assert.deepEqual(CONNECTORS.contrast.map((c) => c.word), ['although', 'while', 'however']);
  for (const list of Object.values(CONNECTORS)) for (const c of list) assert.ok(c.formula.includes('ý') || c.formula.includes('quả'), c.word);
});

test('E9.5 cause + effect, plus + plus, fact + minus', () => {
  assert.equal(relationOf('cause', 'effect'), 'cause');
  assert.equal(relationOf('effect', 'cause'), 'cause');
  assert.equal(relationOf('plus', 'plus'), 'add');
  assert.equal(relationOf('fact', 'minus'), 'add');
});

test('cause pairs: "so" keeps cause first, "because" puts the effect first', () => {
  const [so, because] = CONNECTORS.cause;
  assert.equal(joinConnector('It rained.', 'We stayed home.', so), 'It rained, so we stayed home.');
  assert.equal(joinConnector('It rained.', 'We stayed home.', because), 'We stayed home because it rained.');
  assert.equal(joinWith('I cook at home.', 'I eat less fast food.', 'also'), 'I cook at home. Also, I eat less fast food.');
});

test('pickPair prefers a contrast, then a cause, else the first two', () => {
  const pair = pickPair([
    { phrase: 'a', role: 'fact' },
    { phrase: 'b', role: 'minus' },
    { phrase: 'c', role: 'plus' },
  ]);
  assert.deepEqual([pair.first.phrase, pair.second.phrase, pair.relation], ['c', 'b', 'contrast']);
  const cause = pickPair([
    { phrase: 'x', role: 'effect' },
    { phrase: 'y', role: 'cause' },
  ]);
  assert.deepEqual([cause.first.phrase, cause.second.phrase, cause.relation], ['y', 'x', 'cause']);
  assert.equal(pickPair([{ phrase: 'x', role: 'plus' }]), null);
});

// ---- E10 · support level and phrase level ----

test('E10.1 three new phrases: "Chỉ từ khoá", with the phrase and the head of its pattern or linking word', () => {
  assert.equal(supportDefault([1, 1, 1]), 'keywords');
  assert.deepEqual(
    supportKeywords(
      [
        { phrase: 'a fast pace of life', patternId: 'hab-used' },
        { phrase: 'better career opportunities', patternId: 'op-think' },
        { phrase: 'heavy traffic congestion', patternId: 'res-difficult' },
      ],
      { first: 'better career opportunities', connector: 'although' },
    ),
    [
      "a fast pace of life · I'm not used to…",
      'better career opportunities · although',
      'heavy traffic congestion · … makes it difficult to…',
    ],
  );
});

test('E10.2 every phrase at level 3+: "Tự nói"; a mix stays on "Chỉ từ khoá"', () => {
  assert.equal(supportDefault([3, 4, 5]), 'free');
  assert.equal(supportDefault([3, 1]), 'keywords');
});

test('E10.3 a phrase goes up only when built and said, never down; level 4+ skips C-04', () => {
  assert.equal(nextPhraseLevel(1, { built: true, said: true }), 2);
  assert.equal(nextPhraseLevel(1, { built: true, said: false }), 1);
  assert.equal(nextPhraseLevel(5, { built: true, said: true }), 5);
  assert.equal(skipsBuild(3), false);
  assert.equal(skipsBuild(4), true);
});

// ---- E11 · learned phrases ----

const edu = UNITS.find((u) => u.id === 'education');
const eduNames = edu.phrases.map((p) => p.phrase);
const firstThree = ['a solid foundation', 'go hand in hand', 'learn from mistakes'];

test('E11.1 a turn that reached the result: the 3 built phrases are learned, 3/8 for the topic', () => {
  const learned = addLearned([], { reachedResult: true, built: firstThree });
  assert.deepEqual(learned, firstThree);
  assert.deepEqual(topicProgress(eduNames, learned), { done: 3, total: 8 });
});

test('E11.2 another question of the topic: 5 not-yet-learned phrases first, the 3 learned after with a tick', () => {
  const edu2 = edu.lessons.find((l) => l.id === 'edu-2');
  const list = phraseListFor(eduNames, PHRASE_USES['edu-2'], edu2.focus, firstThree);
  assert.equal(list.length, 8);
  assert.deepEqual(
    list.slice(0, 5).map((x) => x.learned),
    [false, false, false, false, false],
  );
  assert.deepEqual(list.slice(5).map((x) => x.phrase).sort(), [...firstThree].sort());
  assert.ok(list.slice(5).every((x) => x.learned));
  // The question's focus phrases lead among the new ones.
  assert.equal(list[0].phrase, 'spark my interest in');
});

test('E11.3 leaving before the result learns nothing', () => {
  assert.deepEqual(addLearned([], { reachedResult: false, built: firstThree }), []);
});

test('E11.4 learning a learned phrase again does not count twice', () => {
  const again = addLearned(firstThree, { reachedResult: true, built: ['go hand in hand'] });
  assert.deepEqual(topicProgress(eduNames, again), { done: 3, total: 8 });
});

test('phrases without content for a question are not listed', () => {
  assert.deepEqual(phraseListFor(eduNames, {}, [], []), []);
});

// ---- Content matches every choice (SPEAKING §2.7) ----

const combos = (list, max) => {
  const out = [];
  const walk = (start, picked) => {
    if (picked.length > 0) out.push(picked);
    if (picked.length === max) return;
    for (let i = start; i < list.length; i++) walk(i + 1, [...picked, list[i]]);
  };
  walk(0, []);
  return out;
};

test('every one of the 24 questions has content for every phrase of its topic (C-01 hides none)', () => {
  const lessons = UNITS.flatMap((u) => u.lessons.map((l) => ({ unit: u, lesson: l })));
  assert.equal(lessons.length, 24);
  for (const { unit, lesson } of lessons) {
    assert.deepEqual(
      Object.keys(PHRASE_USES[lesson.id] ?? {}).sort(),
      unit.phrases.map((p) => p.phrase).sort(),
      lesson.id,
    );
  }
  assert.equal(Object.keys(PHRASE_USES).length, 24, 'no content for a lesson that does not exist');
});

for (const [lessonId, uses] of Object.entries(PHRASE_USES)) {
  test(`${lessonId}: every use is complete and its hint passes its easiest pattern`, () => {
    const found = lessonOf(lessonId);
    assert.ok(found, `${lessonId} is a lesson`);
    const { unit, lesson } = found;
    const names = unit.phrases.map((p) => p.phrase);
    for (const focus of lesson.focus) assert.ok(uses[focus], `${lessonId}: focus phrase "${focus}" has content`);
    for (const [name, use] of Object.entries(uses)) {
      const phrase = unit.phrases.find((p) => p.phrase === name);
      assert.ok(phrase && names.includes(name), `${lessonId}: "${name}" is a phrase of ${unit.id}`);
      assert.ok(use.vi.trim() && use.hint.trim(), `${lessonId}/${name}`);
      assert.ok(['plus', 'minus', 'cause', 'effect', 'fact'].includes(use.role), `${lessonId}/${name} role`);
      assert.ok(use.patterns.length >= 2 && use.patterns.length <= 3, `${lessonId}/${name}: 2–3 patterns`);
      assert.equal(new Set(use.patterns).size, use.patterns.length, `${lessonId}/${name}: no repeated pattern`);
      for (const pid of use.patterns) {
        assert.ok(P[pid], `${lessonId}/${name}: pattern ${pid} exists`);
        assert.ok(fits(P[pid], phrase), `${lessonId}/${name}: ${pid} fits a ${phrase.kind}`);
      }
      assert.equal(P[use.patterns[0]].level, 'easy', `${lessonId}/${name}: first pattern is easy`);
      assert.deepEqual(checkBuilt(use.hint, P[use.patterns[0]], phrase), { ok: true, missing: [] }, `${lessonId}/${name}: "${use.hint}"`);
    }
  });

  test(`${lessonId}: every combination of 1–3 listed phrases can be built and connected`, () => {
    const names = Object.keys(uses);
    let count = 0;
    for (const picked of combos(names, 3)) {
      count++;
      const items = picked.map((phrase) => ({ phrase, role: uses[phrase].role }));
      const pair = pickPair(items);
      if (picked.length === 1) {
        assert.equal(pair, null);
        continue;
      }
      assert.ok(pair, picked.join(' + '));
      assert.ok(CONNECTORS[pair.relation].length > 0);
      for (const connector of CONNECTORS[pair.relation]) {
        const joined = joinConnector(uses[pair.first.phrase].hint, uses[pair.second.phrase].hint, connector);
        assert.ok(usesPhrase(joined, pair.first.phrase) && usesPhrase(joined, pair.second.phrase), `${connector.word}: ${joined}`);
        assert.match(joined, /[.!?]$/);
      }
    }
    const n = names.length;
    assert.equal(count, n + (n * (n - 1)) / 2 + (n * (n - 1) * (n - 2)) / 6);
  });
}

// ---- P2: C-02 Hiểu cụm and C-04 Ráp câu ----

import { buildUnderstand, toDrillItem, withRetry } from '../src/lib/drill.ts';
import { buildQueue, buildsWithTiles, buildTiles, builtTip, tilesSentence } from '../src/lib/sentence.ts';

const home = UNITS.find((u) => u.id === 'hometown');
const homePool = home.phrases.map(toDrillItem);

test('P5a home-3 counts the turn and suggests drill, less support, more phrases, then nothing', () => {
  const chosen = ['job opportunities', 'the cost of living', 'a fast pace of life'];
  const unitPhrases = home.phrases.map((p) => p.phrase);
  const ids = ['op-think', 'cause-because-of', 'hab-used'];
  const built = Object.fromEntries(chosen.map((p, i) => [p, { patternId: ids[i], sentence: PHRASE_USES['home-3'][p].hint }]));
  const transcript = 'Big cities have more job opportunities, although the cost of living is high.';
  const joined = { phrases: chosen.slice(0, 2), connector: 'although', relation: 'contrast', sentence: transcript };
  const input = { chosen, built, transcript, joined, support: 'keywords', unitPhrases, learned: [] };
  const summary = chunksSummary(input);
  assert.deepEqual(summary.used, chosen.slice(0, 2));
  assert.equal(summary.total, 3);
  assert.deepEqual(summary.patterns, ids.map((id) => P[id].formula));
  assert.equal(summary.connector, 'although');
  assert.equal(summary.supportLabel, 'Chỉ từ khoá');
  assert.deepEqual(summary.learnedNow, chosen);
  assert.deepEqual(summary.topic, { done: 3, total: 7 });
  assert.deepEqual(nextChunksStep(summary, 'keywords', unitPhrases, []), { kind: 'drill', phrase: chosen[2], text: 'Luyện sâu: a fast pace of life' });
  const all = chunksSummary({ ...input, transcript: transcript + ' I enjoy the fast pace of life.' });
  assert.deepEqual(nextChunksStep(all, 'keywords', unitPhrases, []), { kind: 'support', level: 'free', text: 'Lần sau thử mức Tự nói' });
  assert.deepEqual(nextChunksStep(all, 'free', unitPhrases, []), { kind: 'more', text: 'Học cụm khác · còn 4 cụm' });
  assert.equal(nextChunksStep(all, 'free', unitPhrases, unitPhrases), null);
  const skipped = chunksSummary({ ...input, chosen: [chosen[1], chosen[2]], built: {}, support: undefined });
  assert.equal(skipped.connector, null);
  assert.equal(skipped.supportLabel, null);
  assert.deepEqual(skipped.learnedNow, []);
  assert.equal(nextChunksStep(skipped, undefined, unitPhrases, []).phrase, chosen[2]);
});
const three = ['job opportunities', 'the cost of living', 'a fast pace of life'].map((n) => homePool.find((p) => p.phrase === n));

test('C-02: three phrases give exactly 12 exercises, the 4 receptive kinds per phrase, in order', () => {
  const run = buildUnderstand(three, homePool);
  assert.equal(run.length, 12);
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(run.slice(i * 4, i * 4 + 4).map((e) => e.kind), ['intro', 'meaning', 'listen', 'chunk']);
    assert.ok(run.slice(i * 4, i * 4 + 4).every((e) => e.item.phrase === three[i].phrase));
  }
  assert.ok(!run.some((e) => ['match', 'gap', 'order', 'write'].includes(e.kind)));
});

test('C-02: every bank phrase has its chunk exercise, so three phrases are always 12', () => {
  for (const unit of UNITS) {
    const pool = unit.phrases.map(toDrillItem);
    for (const item of pool) assert.equal(buildUnderstand([item], pool).length, 4, item.phrase);
  }
});

test('C-02: a missed exercise comes back once at the end, not straight away', () => {
  const run = buildUnderstand(three, homePool);
  const again = withRetry(run, 1);
  assert.equal(again.length, 13);
  assert.equal(again[12].id, run[1].id);
  assert.ok(again[12].again);
  assert.equal(withRetry(again, 12).length, 13);
});

test('C-04: the queue keeps the chosen order and skips phrases at level 4+ or without content', () => {
  const uses = PHRASE_USES['home-3'];
  const chosen = ['job opportunities', 'the cost of living', 'a fast pace of life'];
  assert.deepEqual(buildQueue(chosen, uses), chosen);
  assert.deepEqual(buildQueue(chosen, uses, { 'the cost of living': 4 }), ['job opportunities', 'a fast pace of life']);
  assert.deepEqual(buildQueue(['not a phrase', 'job opportunities'], uses), ['job opportunities']);
  assert.ok(buildsWithTiles(1) && buildsWithTiles(2) && !buildsWithTiles(3));
});

test('C-04 tiles: the phrase stays one tile, the sentence comes back from the answer, one loose whole phrase', () => {
  const { answer, tiles } = buildTiles("I'm not used to the fast pace of life.", 'a fast pace of life', 'in big cities', 'seed');
  assert.deepEqual(answer, ["I'm", 'not', 'used', 'to', 'the fast pace of life']);
  assert.equal(tilesSentence(answer), "I'm not used to the fast pace of life.");
  assert.equal(tiles.length, 6);
  assert.ok(tiles.includes('the fast pace of life') && tiles.includes('in big cities'));
  assert.deepEqual(buildTiles("I'm not used to the fast pace of life.", 'a fast pace of life', 'in big cities', 'seed').tiles, tiles);
});

test('C-04 tiles work for every hint of every question (the phrase is found and kept whole)', () => {
  for (const [lessonId, uses] of Object.entries(PHRASE_USES)) {
    for (const [phrase, use] of Object.entries(uses)) {
      const { answer } = buildTiles(use.hint, phrase, null, 's');
      assert.ok(answer.some((t) => usesPhrase(t, phrase)), `${lessonId}/${phrase}: ${answer.join(' | ')}`);
      assert.deepEqual(checkBuilt(tilesSentence(answer), P[use.patterns[0]], { phrase }), { ok: true, missing: [] }, `${lessonId}/${phrase}`);
    }
  }
});

test('C-04 tip says what is missing, never "wrong" (E8.4, E8.5, man-hinh C-04c)', () => {
  const find = P['op-find'];
  assert.equal(builtTip(checkBuilt('The fast pace of life is quite tiring.', find, fastPace), find, 'a fast pace of life'), 'Có cụm rồi. Khung cần “I find” trong câu.');
  assert.equal(builtTip(checkBuilt('I find the city quite tiring.', find, fastPace), find, 'a fast pace of life'), 'Khung đúng rồi. Thêm cụm “a fast pace of life” vào câu nhé.');
  for (const tip of [builtTip({ ok: false, missing: ['phrase', 'pattern'] }, find, 'x')]) assert.ok(!/sai/i.test(tip));
});

test('joinWith drops "I think" and the like from the clause after although / while only', () => {
  const a = 'I think big cities offer more job opportunities.';
  const b = 'The cost of living there is very high.';
  assert.equal(joinWith(a, b, 'although'), 'Although big cities offer more job opportunities, the cost of living there is very high.');
  assert.equal(joinWith(a, b, 'while'), 'While big cities offer more job opportunities, the cost of living there is very high.');
  assert.equal(joinWith(a, b, 'however'), 'I think big cities offer more job opportunities. However, the cost of living there is very high.');
  assert.equal(joinWith('I believe that cities are fun.', b, 'although'), 'Although cities are fun, the cost of living there is very high.');
  assert.equal(joinWith('i find that cities are fun.', b, 'while'), 'While cities are fun, the cost of living there is very high.');
  assert.equal(joinWith('I thinking is hard.', b, 'although'), 'Although I thinking is hard, the cost of living there is very high.');
});

test('connectPair picks the pair and uses built sentences, else the hints', () => {
  const uses = PHRASE_USES['home-3'];
  const chosen = ['job opportunities', 'the cost of living', 'a fast pace of life'];
  const built = {
    'job opportunities': { patternId: 'op-think', sentence: 'I think big cities offer more job opportunities.' },
    'the cost of living': { patternId: 'cause-because-of', sentence: 'Because of the cost of living, many young people share a flat.' },
  };
  const pair = connectPair(chosen, uses, built);
  assert.equal(pair.relation, 'contrast');
  assert.equal(pair.first.phrase, 'job opportunities');
  assert.equal(pair.first.sentence, built['job opportunities'].sentence);
  assert.equal(pair.second.phrase, 'the cost of living');
  assert.equal(pair.second.sentence, built['the cost of living'].sentence);
  const bare = connectPair(chosen, uses, {});
  assert.equal(bare.first.sentence, uses['job opportunities'].hint);
  assert.equal(bare.second.sentence, uses['the cost of living'].hint);
  assert.equal(connectPair(['job opportunities'], uses, {}), null);
  assert.equal(connectPair(['job opportunities', 'not a phrase'], uses, {}), null);
});
