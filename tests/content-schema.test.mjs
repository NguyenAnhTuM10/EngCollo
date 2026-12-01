import assert from 'node:assert/strict';
import { test } from 'node:test';

import meta from '../content/meta.json' with { type: 'json' };
import { validateContent } from '../shared/content.ts';
import { phraseRenamesSince } from '../src/data/content.ts';
import { GIOT } from '../src/data/giot.ts';
import { UNITS } from '../src/data/lessons.ts';
import { PATTERNS } from '../src/data/patterns.ts';
import { TALK_TOPICS } from '../src/data/talk.ts';
import { PHRASE_USES } from '../src/data/uses.ts';
import { newProgress, renamePhrases } from '../src/lib/progress.ts';

const bundle = () => structuredClone({ ielts: UNITS, talk: TALK_TOPICS, patterns: PATTERNS, uses: PHRASE_USES, giot: GIOT, meta });

test('the bundled content is valid', () => {
  assert.deepEqual(validateContent(bundle()), []);
});

/** Breaks one thing in a copy and returns the errors. */
const broken = (fn) => {
  const b = bundle();
  fn(b);
  return validateContent(b);
};
const mentions = (errors, ...parts) => errors.some((e) => parts.every((p) => e.includes(p)));

test('a bank phrase without kind is reported with its place', () => {
  const unit = UNITS[0];
  const phrase = unit.phrases[0].phrase;
  const errors = broken((b) => delete b.ielts[0].phrases[0].kind);
  assert.ok(mentions(errors, unit.id, phrase, 'kind'), errors.join('\n'));
});

test('a verb phrase without ing is reported', () => {
  const [unitId, verb] = UNITS.flatMap((u) => u.phrases.map((p) => [u.id, p])).find(([, p]) => p.kind === 'verb');
  const errors = broken((b) => {
    delete b.ielts.find((u) => u.id === unitId).phrases.find((x) => x.phrase === verb.phrase).ing;
  });
  assert.ok(mentions(errors, verb.phrase, 'ing'), errors.join('\n'));
});

test('a lesson with part 4 is reported', () => {
  const id = UNITS[0].lessons[0].id;
  const errors = broken((b) => (b.ielts[0].lessons[0].part = 4));
  assert.ok(mentions(errors, id, 'part'), errors.join('\n'));
});

test('a Part 2 lesson without bullets is reported', () => {
  const unit = UNITS[0];
  const idx = unit.lessons.findIndex((l) => l.part === 2);
  const errors = broken((b) => delete b.ielts[0].lessons[idx].bullets);
  assert.ok(mentions(errors, unit.lessons[idx].id, 'bullets'), errors.join('\n'));
});

test('a uses entry for a phrase that is not in the unit is reported', () => {
  const lessonId = Object.keys(PHRASE_USES)[0];
  const errors = broken((b) => (b.uses[lessonId]['not a real phrase'] = structuredClone(Object.values(b.uses[lessonId])[0])));
  assert.ok(mentions(errors, lessonId, 'not a real phrase'), errors.join('\n'));
});

test('a uses entry with an unknown pattern id is reported', () => {
  const lessonId = Object.keys(PHRASE_USES)[0];
  const phrase = Object.keys(PHRASE_USES[lessonId])[0];
  const errors = broken((b) => (b.uses[lessonId][phrase].patterns[0] = 'no-such-pattern'));
  assert.ok(mentions(errors, lessonId, phrase, 'no-such-pattern'), errors.join('\n'));
});

test('a duplicated lesson id is reported', () => {
  const first = UNITS[0].lessons[0].id;
  const errors = broken((b) => (b.ielts[1].lessons[0].id = first));
  assert.ok(mentions(errors, 'duplicate lesson id', first), errors.join('\n'));
});

test('a focus phrase that is not in the unit is reported', () => {
  const id = UNITS[0].lessons[0].id;
  const errors = broken((b) => b.ielts[0].lessons[0].focus.push('zzz missing'));
  assert.ok(mentions(errors, id, 'zzz missing'), errors.join('\n'));
});

test('a talk lesson phrase that is not in its topic is reported', () => {
  const topic = TALK_TOPICS[0];
  const errors = broken((b) => b.talk[0].lessons[0].phrases.push('zzz missing'));
  assert.ok(mentions(errors, topic.id, 'zzz missing'), errors.join('\n'));
});

test('a bad meta version and a pattern with a bad level are reported', () => {
  assert.ok(mentions(broken((b) => (b.meta.version = 0)), 'meta', 'version'));
  assert.ok(mentions(broken((b) => (b.patterns[0].level = 'huge')), PATTERNS[0].id, 'level'));
});

// ---- giot validation ----

test('a giot entry for an unknown lesson id is reported', () => {
  const errors = broken((b) => {
    b.giot['no-such-lesson'] = structuredClone(b.giot['home-1']);
  });
  assert.ok(mentions(errors, 'giot', 'no-such-lesson', 'no such IELTS lesson'), errors.join('\n'));
});

test('a giot option missing en is reported with lesson, idea, option and field', () => {
  const idea = GIOT['home-1'].ideas[0];
  const opt = idea.options[0];
  const errors = broken((b) => {
    delete b.giot['home-1'].ideas[0].options[0].en;
  });
  assert.ok(mentions(errors, 'home-1', idea.id, opt.id, 'en'), errors.join('\n'));
});

test('a giot idea with only 2 options is reported', () => {
  const idea = GIOT['home-1'].ideas[0];
  const errors = broken((b) => {
    b.giot['home-1'].ideas[0].options.pop();
  });
  assert.ok(mentions(errors, 'home-1', idea.id, 'options'), errors.join('\n'));
});

test('a duplicate giot option id is reported (against another option or an idea)', () => {
  const dupOptId = GIOT['home-1'].ideas[0].options[0].id;
  const errOpt = broken((b) => {
    b.giot['home-1'].ideas[0].options[1].id = dupOptId;
  });
  assert.ok(mentions(errOpt, 'home-1', dupOptId, 'duplicate id'), errOpt.join('\n'));

  const dupIdeaId = GIOT['home-1'].ideas[0].id;
  const errIdea = broken((b) => {
    b.giot['home-1'].ideas[0].options[0].id = dupIdeaId;
  });
  assert.ok(mentions(errIdea, 'home-1', dupIdeaId, 'duplicate id'), errIdea.join('\n'));
});

test('a giot option phrase outside focus is reported', () => {
  const idea = GIOT['home-1'].ideas[0];
  const opt = idea.options[0];
  const errors = broken((b) => {
    b.giot['home-1'].ideas[0].options[0].phrase = 'job opportunities';
  });
  assert.ok(mentions(errors, 'home-1', idea.id, opt.id, 'phrase', 'job opportunities'), errors.join('\n'));
});

test('a giot keyword not present in en is reported', () => {
  const idea = GIOT['home-1'].ideas[0];
  const opt = idea.options[0];
  const errors = broken((b) => {
    b.giot['home-1'].ideas[0].options[0].en = 'I like going for a walk in the morning.';
    b.giot['home-1'].ideas[0].options[0].keywords = ['walk', 'beach'];
  });
  assert.ok(mentions(errors, 'home-1', idea.id, opt.id, 'keywords', 'beach'), errors.join('\n'));
});

test('giot sample errors (sentence count, duplicate title, non-focus phrase) are reported', () => {
  const s0 = GIOT['home-1'].samples[0];
  const errCount = broken((b) => {
    b.giot['home-1'].samples[0].sentences.pop();
  });
  assert.ok(mentions(errCount, 'home-1', s0.id, 'sentences'), errCount.join('\n'));

  const s1 = GIOT['home-1'].samples[1];
  const errTitle = broken((b) => {
    b.giot['home-1'].samples[1].title = b.giot['home-1'].samples[0].title;
  });
  assert.ok(mentions(errTitle, 'home-1', s1.id, 'title'), errTitle.join('\n'));

  const errPhrase = broken((b) => {
    b.giot['home-1'].samples[0].phrases.push('job opportunities');
  });
  assert.ok(mentions(errPhrase, 'home-1', s0.id, 'phrases', 'job opportunities'), errPhrase.join('\n'));
});

// ---- renamePhrases ----

const OLD = 'a fast pace of life';
const NEW = 'the fast pace of life';
const card = (id, kind, back, box = 1) => ({ id, lessonId: 'home-3', kind, front: 'f', back, extra: [], box, due: '2026-11-30' });
const colloc = (phrase) => ({ phrase, meaning: 'm', example: 'e', variations: [] });
const withData = () => ({
  ...newProgress('id'),
  cards: [card(`home-3:phrase:${OLD}`, 'phrase', OLD, 2), card('home-3:phrase:other', 'phrase', 'other'), card('home-3:fix:a', 'fix', OLD)],
  notes: {
    'home-3': {
      lessonId: 'home-3', date: 'd', question: 'q', targetBand: 6, natural: 'n', target: 't', pattern: null, fixes: [],
      collocations: [colloc(OLD), colloc('other')],
    },
  },
  built: { 'home-3': { [OLD]: { patternId: 'p', sentence: 's' }, other: { patternId: 'p', sentence: 't' } } },
  joined: { 'home-3': { phrases: [OLD, 'other'], relation: 'add', connector: 'and', sentence: 'x' } },
  picked: { 'home-3': [OLD, 'other'] },
});

test('renamePhrases moves cards, notes, built, joined and picked, and leaves the rest', () => {
  const p = withData();
  const out = renamePhrases(p, { [OLD]: NEW });
  assert.deepEqual(out.cards.map((c) => c.id), [`home-3:phrase:${NEW}`, 'home-3:phrase:other', 'home-3:fix:a']);
  assert.equal(out.cards[0].back, NEW);
  assert.equal(out.cards[0].box, 2);
  assert.equal(out.cards[2].back, OLD, 'fix cards are not phrase cards');
  assert.deepEqual(out.notes['home-3'].collocations.map((c) => c.phrase), [NEW, 'other']);
  assert.deepEqual(Object.keys(out.built['home-3']), [NEW, 'other']);
  assert.deepEqual(out.built['home-3'][NEW], { patternId: 'p', sentence: 's' });
  assert.deepEqual(out.joined['home-3'].phrases, [NEW, 'other']);
  assert.deepEqual(out.picked['home-3'], [NEW, 'other']);
  assert.equal(out.xp, p.xp);
});

test('renamePhrases does not duplicate a card that already has the new id', () => {
  const p = withData();
  p.cards.push(card(`home-3:phrase:${NEW}`, 'phrase', NEW, 4));
  const out = renamePhrases(p, { [OLD]: NEW });
  assert.equal(out.cards.filter((c) => c.id === `home-3:phrase:${NEW}`).length, 1);
});

test('renamePhrases with no renames returns the same object', () => {
  const p = withData();
  assert.equal(renamePhrases(p, {}), p);
});

test('phraseRenamesSince folds chains like lessonRenamesSince', () => {
  const history = { 1: { phrases: { a: 'b' } }, 2: { phrases: { b: 'c', x: 'y' } } };
  assert.deepEqual(phraseRenamesSince(1, history, 3), { a: 'c', b: 'c', x: 'y' });
  assert.deepEqual(phraseRenamesSince(2, history, 3), { b: 'c', x: 'y' });
  assert.deepEqual(phraseRenamesSince(3, history, 3), {});
  assert.deepEqual(phraseRenamesSince(1), {});
});
