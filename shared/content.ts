/**
 * Lesson content: the types, and one validator for the JSON files in `content/`.
 *
 * Content is plain data (`content/*.json`), bundled in the app today and servable by the server
 * later. Both sides check it with `validateContent`, so a broken file is caught before it ships.
 * Same rules as `shared/api.ts`: no imports at all, erasable TypeScript only.
 */

// ---- Types ----

/** What a phrase is in a sentence, so a sentence pattern only offers slots it fits (SPEAKING §2.7). */
export type PhraseKind = 'noun' | 'verb';

/** A topic phrase in the built-in bank, used for hints and when no AI is connected. */
export type BankPhrase = {
  phrase: string;
  meaning: string;
  example: string;
  variations: string[];
  kind: PhraseKind;
  /** Verb phrases: the whole phrase in its -ing form ("doing well at school"), for slots that take V-ing. */
  ing?: string;
  /** Lower-case words or phrases a learner might use for the same idea. */
  triggers: string[];
  /** Quiz: `word` is blanked out of `example`; `wrong` are the two distractors. */
  blank: { word: string; wrong: [string, string]; explain: string };
};

export type Builder = {
  a: string;
  b: string;
  connector: string;
  hint: string;
};

export type Lesson = {
  id: string;
  part: 1 | 2 | 3;
  /** Part 2 only: the "You should say" points of the cue card. */
  bullets?: string[];
  question: string;
  questionVi: string;
  /** Idea prompts in Vietnamese. */
  hints: string[];
  /** Live hints while recording (SPEAKING.md §3). */
  guide: {
    /** 3–4 open questions in Vietnamese that spark an idea (tray level 1, "Ý"). Each ends with "?". */
    ideas: string[];
    /** Frame for the reason (Part 1/3) or the feeling (Part 2), with "___" blanks. */
    reason: string;
    /** Frame that starts an example or a concrete detail, ending with "…". */
    example: string;
  };
  starter: string;
  /** Bank phrases (by `phrase`) that suit this question best. */
  focus: string[];
  /** Model answers: `simple` around band 5.5, `strong` around band 7.0. */
  sample: { simple: string; strong: string };
  /** Sentence-building exercise used when no AI is connected. */
  builder: Builder & { combined: string };
};

export type Unit = { id: string; title: string; emoji: string; phrases: BankPhrase[]; lessons: Lesson[] };

/** A phrase for everyday conversation (tab "Giao tiếp"): what a practice run needs, nothing IELTS-specific. */
export type TalkPhrase = Pick<BankPhrase, 'phrase' | 'meaning' | 'example' | 'variations' | 'blank'>;

/** Three phrases practised together, then used to answer a friend's line in a short scene. */
export type TalkLesson = {
  id: string;
  title: string;
  /** Phrases of the topic (by `phrase`), in the order they are met. */
  phrases: string[];
  /** The closing exercise: someone says `line` in situation `vi`; the learner answers with a phrase. */
  scene: { vi: string; line: string };
};

export type TalkTopic = { id: string; title: string; icon: string; place: string; phrases: TalkPhrase[]; lessons: TalkLesson[] };

/** What a pattern's blank takes: a noun phrase, a base verb phrase, a V-ing phrase, or any clause. */
export type PatternSlot = 'noun' | 'verb' | 'ing' | 'clause';
export type PatternFunction = 'opinion' | 'habit' | 'cause' | 'result' | 'contrast' | 'concession' | 'experience';
export type PatternLevel = 'easy' | 'mid' | 'hard';

/** A reusable sentence pattern from the Pattern Bank (`content/patterns.json`), shared by every topic. */
export type Pattern = {
  id: string;
  /** Shown to the learner, e.g. "I'm not used to + N". */
  formula: string;
  /** What it says, in Vietnamese. */
  vi: string;
  fn: PatternFunction;
  accepts: PatternSlot[];
  level: PatternLevel;
  /** Words a built sentence must contain, in any order, checked like a phrase (inflections allowed). */
  fixed: string[];
  /** Short head of the pattern for the "keywords" support level, e.g. "I'm not used to…". */
  cue: string;
  example: string;
};

/** The part an idea plays in an answer; two roles decide how two ideas connect (C-05). */
export type PhraseRole = 'plus' | 'minus' | 'cause' | 'effect' | 'fact';

/** How one bank phrase is used for one question (`content/uses.json`). */
export type PhraseUse = {
  /** The idea in Vietnamese that ties the phrase to this question (C-04). */
  vi: string;
  role: PhraseRole;
  /** Pattern ids offered at C-04, easiest first; the first one is always level "easy". */
  patterns: string[];
  /** One sentence on the first pattern, shown only on "Xem gợi ý câu". */
  hint: string;
};

/** One tier-2 chip option for "Học cùng Giọt" (Y-02 → Y-03, SPEAKING.md §2.8): two taps produce a ready sentence containing a focus phrase. */
export type GiotOption = {
  id: string;
  /** Short Vietnamese chip label (≤ 6 words). */
  vi: string;
  /** Spoken A2–B1 English sentence (1–2 sentences, ≤ 25 words) containing `phrase`. */
  en: string;
  /** One focus phrase of this lesson. */
  phrase: string;
  /** 2–4 keywords from `en` for the speaking tray when answering the full question. */
  keywords: string[];
};

/** One tier-1 idea chip for "Học cùng Giọt" (Y-02, SPEAKING.md §2.8), expanding into 3 tier-2 options. */
export type GiotIdea = {
  id: string;
  /** Concrete Vietnamese idea chip (≤ 5 words). */
  vi: string;
  /** Tier-2 follow-up question from Giọt in Vietnamese (≤ 12 words, ends with "?"). */
  ask: string;
  /** Simple fallback sentence for "Dùng ý này luôn" (≤ 14 words). */
  en: string;
  /** Exactly 3 tier-2 options refining this idea. */
  options: GiotOption[];
};

/** One short listen-and-repeat model answer for "Học cùng Giọt" (bài mẫu, SPEAKING.md §2.8). */
export type GiotSample = {
  id: string;
  /** Vietnamese title describing what the speaker talks about (≤ 8 words). */
  title: string;
  /** 3 sentences for Part 1/3, or 4–6 sentences for Part 2; each ≤ 20 words. */
  sentences: string[];
  /** Focus phrases appearing in this sample (at least 1). */
  phrases: string[];
};

/** "Học cùng Giọt" content for one IELTS question (`content/giot.json`; Y-01, Y-02, Y-03 and bài mẫu, SPEAKING.md §2.8). */
export type GiotLesson = {
  /** Opening question from Giọt at Y-01 in Vietnamese (≤ 14 words, ends with "?"). */
  ask: string;
  /** 4–6 tier-1 idea chips shown at Y-02. */
  ideas: GiotIdea[];
  /** 2–3 distinct short model answers for listen-and-repeat. */
  samples: GiotSample[];
};

/**
 * `content/meta.json`: the content version and what was renamed on the way.
 * `changes[n]` lists renames made when content went from version n to n + 1:
 * lesson ids (`lessons`) and bank phrases (`phrases`), each as old → new.
 */
export type ContentMeta = {
  version: number;
  changes: Record<string, { lessons?: Record<string, string>; phrases?: Record<string, string> }>;
};

export type ContentBundle = {
  ielts: Unit[];
  talk: TalkTopic[];
  patterns: Pattern[];
  uses: Record<string, Record<string, PhraseUse>>;
  giot: Record<string, GiotLesson>;
  meta: ContentMeta;
};

// ---- Validation ----

const KINDS = ['noun', 'verb'];
const SLOTS = ['noun', 'verb', 'ing', 'clause'];
const FUNCTIONS = ['opinion', 'habit', 'cause', 'result', 'contrast', 'concession', 'experience'];
const LEVELS = ['easy', 'mid', 'hard'];
const ROLES = ['plus', 'minus', 'cause', 'effect', 'fact'];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isStrList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const sentenceCount = (s: string) => s.trim().split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
const KEBAB_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Checks the whole content bundle. Returns human-readable errors; an empty list means valid.
 * It looks at the data as untyped on purpose: it runs on JSON that has not been trusted yet.
 */
export function validateContent(bundle: ContentBundle): string[] {
  const errors: string[] = [];
  const err = (msg: string) => errors.push(msg);
  const b = bundle as unknown as Record<string, unknown>;

  const checkBlank = (where: string, blank: unknown) => {
    if (!isObj(blank) || !isStr(blank.word) || !isStr(blank.explain) || !Array.isArray(blank.wrong) || blank.wrong.length !== 2 || !blank.wrong.every(isStr))
      err(`${where}: blank needs word, two wrong options and explain`);
  };

  // meta
  const meta = b.meta;
  if (!isObj(meta)) err('meta: must be an object');
  else {
    if (!Number.isInteger(meta.version) || (meta.version as number) < 1) err('meta: version must be a positive integer');
    if (!isObj(meta.changes)) err('meta: changes must be an object');
  }

  const lessonIds = new Set<string>();
  const unitPhrases = new Map<string, Set<string>>(); // IELTS lesson id → phrases of its unit
  const lessonFocus = new Map<string, Set<string>>(); // IELTS lesson id → focus phrases
  const lessonPart = new Map<string, number>(); // IELTS lesson id → part (1, 2 or 3)
  const addId = (where: string, id: string) => {
    if (lessonIds.has(id)) err(`${where}: duplicate lesson id '${id}'`);
    lessonIds.add(id);
  };

  // patterns
  const patternIds = new Set<string>();
  if (!Array.isArray(b.patterns)) err('patterns: must be a list');
  else {
    for (const [i, p] of (b.patterns as unknown[]).entries()) {
      const at = `patterns: item ${i}`;
      if (!isObj(p)) {
        err(`${at}: must be an object`);
        continue;
      }
      const where = isStr(p.id) ? `patterns: pattern '${p.id}'` : at;
      if (!isStr(p.id)) err(`${where}: id is required`);
      else {
        if (patternIds.has(p.id)) err(`${where}: duplicate pattern id`);
        patternIds.add(p.id);
      }
      for (const f of ['formula', 'vi', 'cue', 'example']) if (!isStr(p[f])) err(`${where}: ${f} is required`);
      if (!FUNCTIONS.includes(p.fn as string)) err(`${where}: fn must be one of ${FUNCTIONS.join(', ')}`);
      if (!LEVELS.includes(p.level as string)) err(`${where}: level must be one of ${LEVELS.join(', ')}`);
      if (!Array.isArray(p.accepts) || p.accepts.length === 0 || !p.accepts.every((s) => SLOTS.includes(s as string)))
        err(`${where}: accepts must be a non-empty list of ${SLOTS.join(', ')}`);
      if (!isStrList(p.fixed)) err(`${where}: fixed must be a list of strings`);
    }
  }

  // IELTS
  if (!Array.isArray(b.ielts)) err('ielts: must be a list');
  else {
    const unitIds = new Set<string>();
    for (const [i, u] of (b.ielts as unknown[]).entries()) {
      if (!isObj(u)) {
        err(`ielts: unit ${i} must be an object`);
        continue;
      }
      const uw = `ielts: unit ${isStr(u.id) ? u.id : i}`;
      if (!isStr(u.id)) err(`${uw}: id is required`);
      else {
        if (unitIds.has(u.id)) err(`${uw}: duplicate unit id`);
        unitIds.add(u.id);
      }
      for (const f of ['title', 'emoji']) if (!isStr(u[f])) err(`${uw}: ${f} is required`);

      const phrases = new Set<string>();
      if (!Array.isArray(u.phrases)) err(`${uw}: phrases must be a list`);
      else {
        for (const [j, ph] of (u.phrases as unknown[]).entries()) {
          if (!isObj(ph)) {
            err(`${uw}, phrase ${j}: must be an object`);
            continue;
          }
          const pw = `${uw}, phrase '${isStr(ph.phrase) ? ph.phrase : j}'`;
          if (!isStr(ph.phrase)) err(`${pw}: phrase text is required`);
          else {
            if (phrases.has(ph.phrase)) err(`${pw}: duplicate phrase`);
            phrases.add(ph.phrase);
          }
          if (!KINDS.includes(ph.kind as string)) err(`${pw}: kind must be noun or verb`);
          else if (ph.kind === 'verb' && !isStr(ph.ing)) err(`${pw}: verb phrases need ing`);
          for (const f of ['meaning', 'example']) if (!isStr(ph[f])) err(`${pw}: ${f} is required`);
          if (!isStrList(ph.variations)) err(`${pw}: variations must be a list of strings`);
          if (!isStrList(ph.triggers)) err(`${pw}: triggers must be a list of strings`);
          checkBlank(pw, ph.blank);
        }
      }

      if (!Array.isArray(u.lessons)) err(`${uw}: lessons must be a list`);
      else {
        for (const [j, l] of (u.lessons as unknown[]).entries()) {
          if (!isObj(l)) {
            err(`${uw}, lesson ${j}: must be an object`);
            continue;
          }
          const lw = `${uw}, lesson '${isStr(l.id) ? l.id : j}'`;
          if (!isStr(l.id)) err(`${lw}: id is required`);
          else {
            addId(lw, l.id);
            unitPhrases.set(l.id, phrases);
            if ([1, 2, 3].includes(l.part as number)) lessonPart.set(l.id, l.part as number);
            if (isStrList(l.focus)) lessonFocus.set(l.id, new Set(l.focus));
          }
          if (![1, 2, 3].includes(l.part as number)) err(`${lw}: part must be 1, 2 or 3`);
          if (l.part === 2 && !(isStrList(l.bullets) && l.bullets.length > 0)) err(`${lw}: Part 2 needs bullets`);
          for (const f of ['question', 'questionVi', 'starter']) if (!isStr(l[f])) err(`${lw}: ${f} is required`);
          if (!isStrList(l.hints)) err(`${lw}: hints must be a list of strings`);
          const g = l.guide;
          if (!isObj(g) || !isStrList(g.ideas) || !isStr(g.reason) || !isStr(g.example)) err(`${lw}: guide needs ideas, reason and example`);
          const s = l.sample;
          if (!isObj(s) || !isStr(s.simple) || !isStr(s.strong)) err(`${lw}: sample needs simple and strong`);
          const bl = l.builder;
          if (!isObj(bl) || !['a', 'b', 'connector', 'hint', 'combined'].every((f) => isStr(bl[f]))) err(`${lw}: builder needs a, b, connector, hint and combined`);
          if (!isStrList(l.focus)) err(`${lw}: focus must be a list of strings`);
          else for (const f of l.focus) if (!phrases.has(f)) err(`${lw}: focus phrase '${f}' is not in unit ${u.id}`);
        }
      }
    }
  }

  // Giao tiếp
  if (!Array.isArray(b.talk)) err('talk: must be a list');
  else {
    for (const [i, t] of (b.talk as unknown[]).entries()) {
      if (!isObj(t)) {
        err(`talk: topic ${i} must be an object`);
        continue;
      }
      const tw = `talk: topic ${isStr(t.id) ? t.id : i}`;
      if (!isStr(t.id)) err(`${tw}: id is required`);
      for (const f of ['title', 'icon', 'place']) if (!isStr(t[f])) err(`${tw}: ${f} is required`);
      const phrases = new Set<string>();
      if (!Array.isArray(t.phrases)) err(`${tw}: phrases must be a list`);
      else {
        for (const [j, ph] of (t.phrases as unknown[]).entries()) {
          if (!isObj(ph)) {
            err(`${tw}, phrase ${j}: must be an object`);
            continue;
          }
          const pw = `${tw}, phrase '${isStr(ph.phrase) ? ph.phrase : j}'`;
          if (!isStr(ph.phrase)) err(`${pw}: phrase text is required`);
          else phrases.add(ph.phrase);
          for (const f of ['meaning', 'example']) if (!isStr(ph[f])) err(`${pw}: ${f} is required`);
          if (!isStrList(ph.variations)) err(`${pw}: variations must be a list of strings`);
          checkBlank(pw, ph.blank);
        }
      }
      if (!Array.isArray(t.lessons)) err(`${tw}: lessons must be a list`);
      else {
        for (const [j, l] of (t.lessons as unknown[]).entries()) {
          if (!isObj(l)) {
            err(`${tw}, lesson ${j}: must be an object`);
            continue;
          }
          const lw = `${tw}, lesson '${isStr(l.id) ? l.id : j}'`;
          if (!isStr(l.id)) err(`${lw}: id is required`);
          else addId(lw, l.id);
          if (!isStr(l.title)) err(`${lw}: title is required`);
          const sc = l.scene;
          if (!isObj(sc) || !isStr(sc.vi) || !isStr(sc.line)) err(`${lw}: scene needs vi and line`);
          if (!isStrList(l.phrases)) err(`${lw}: phrases must be a list of strings`);
          else for (const f of l.phrases) if (!phrases.has(f)) err(`${lw}: phrase '${f}' is not in topic ${t.id}`);
        }
      }
    }
  }

  // uses
  if (!isObj(b.uses)) err('uses: must be an object keyed by lesson id');
  else {
    for (const [lessonId, byPhrase] of Object.entries(b.uses)) {
      const lw = `uses: lesson '${lessonId}'`;
      const phrases = unitPhrases.get(lessonId);
      if (!phrases) {
        err(`${lw}: no such IELTS lesson`);
        continue;
      }
      if (!isObj(byPhrase)) {
        err(`${lw}: must be an object keyed by phrase`);
        continue;
      }
      for (const [phrase, use] of Object.entries(byPhrase)) {
        const pw = `${lw}, phrase '${phrase}'`;
        if (!phrases.has(phrase)) err(`${pw}: phrase is not in this lesson's unit`);
        if (!isObj(use)) {
          err(`${pw}: must be an object`);
          continue;
        }
        if (!isStr(use.vi)) err(`${pw}: vi is required`);
        if (!isStr(use.hint)) err(`${pw}: hint is required`);
        if (!ROLES.includes(use.role as string)) err(`${pw}: role must be one of ${ROLES.join(', ')}`);
        const pats = use.patterns;
        if (!isStrList(pats) || pats.length < 2 || pats.length > 3) err(`${pw}: patterns must list 2 or 3 pattern ids`);
        else for (const id of pats) if (!patternIds.has(id)) err(`${pw}: unknown pattern id '${id}'`);
      }
    }
  }

  // giot
  if (!isObj(b.giot)) err('giot: must be an object keyed by lesson id');
  else {
    for (const [lessonId, lesson] of Object.entries(b.giot)) {
      const lw = `giot: lesson '${lessonId}'`;
      if (!unitPhrases.has(lessonId)) {
        err(`${lw}: no such IELTS lesson`);
        continue;
      }
      if (!isObj(lesson)) {
        err(`${lw}: must be an object`);
        continue;
      }
      const focus = lessonFocus.get(lessonId) ?? new Set<string>();
      const part = lessonPart.get(lessonId);

      if (!isStr(lesson.ask)) err(`${lw}: ask is required`);
      else {
        if (wordCount(lesson.ask) > 14) err(`${lw}: ask must be at most 14 words`);
        if (!lesson.ask.trim().endsWith('?')) err(`${lw}: ask must end with '?'`);
      }

      const usedIds = new Set<string>();
      if (!Array.isArray(lesson.ideas) || lesson.ideas.length < 4 || lesson.ideas.length > 6) {
        err(`${lw}: ideas must have 4 to 6 items`);
      } else {
        for (const [i, idea] of (lesson.ideas as unknown[]).entries()) {
          if (!isObj(idea)) {
            err(`${lw}, idea ${i}: must be an object`);
            continue;
          }
          const iw = `${lw}, idea '${isStr(idea.id) ? idea.id : i}'`;
          if (!isStr(idea.id)) err(`${iw}: id is required`);
          else {
            if (!KEBAB_ID.test(idea.id)) err(`${iw}: id must be kebab-case`);
            if (usedIds.has(idea.id)) err(`${iw}: duplicate id '${idea.id}'`);
            usedIds.add(idea.id);
          }
          if (!isStr(idea.vi)) err(`${iw}: vi is required`);
          else if (wordCount(idea.vi) > 5) err(`${iw}: vi must be at most 5 words`);
          if (!isStr(idea.ask)) err(`${iw}: ask is required`);
          else {
            if (wordCount(idea.ask) > 12) err(`${iw}: ask must be at most 12 words`);
            if (!idea.ask.trim().endsWith('?')) err(`${iw}: ask must end with '?'`);
          }
          if (!isStr(idea.en)) err(`${iw}: en is required`);
          else if (wordCount(idea.en) > 14) err(`${iw}: en must be at most 14 words`);

          if (!Array.isArray(idea.options) || idea.options.length !== 3) {
            err(`${iw}: options must have exactly 3 items`);
          } else {
            for (const [j, opt] of (idea.options as unknown[]).entries()) {
              if (!isObj(opt)) {
                err(`${iw}, option ${j}: must be an object`);
                continue;
              }
              const ow = `${iw}, option '${isStr(opt.id) ? opt.id : j}'`;
              if (!isStr(opt.id)) err(`${ow}: id is required`);
              else {
                if (!KEBAB_ID.test(opt.id)) err(`${ow}: id must be kebab-case`);
                if (usedIds.has(opt.id)) err(`${ow}: duplicate id '${opt.id}'`);
                usedIds.add(opt.id);
              }
              if (!isStr(opt.vi)) err(`${ow}: vi is required`);
              else if (wordCount(opt.vi) > 6) err(`${ow}: vi must be at most 6 words`);
              if (!isStr(opt.en)) err(`${ow}: en is required`);
              else {
                if (wordCount(opt.en) > 25) err(`${ow}: en must be at most 25 words`);
                const sc = sentenceCount(opt.en);
                if (sc < 1 || sc > 2) err(`${ow}: en must be 1 to 2 sentences`);
              }
              if (!isStr(opt.phrase)) err(`${ow}: phrase is required`);
              else if (!focus.has(opt.phrase)) err(`${ow}: phrase '${opt.phrase}' is not in focus`);
              if (!Array.isArray(opt.keywords) || opt.keywords.length < 2 || opt.keywords.length > 4 || !opt.keywords.every(isStr)) {
                err(`${ow}: keywords must list 2 to 4 non-empty strings`);
              } else if (isStr(opt.en)) {
                const lowerEn = opt.en.toLowerCase();
                for (const kw of opt.keywords) {
                  if (!lowerEn.includes(kw.toLowerCase())) err(`${ow}: keywords entry '${kw}' not found in en`);
                }
              }
            }
          }
        }
      }

      const sampleIds = new Set<string>();
      const sampleTitles = new Set<string>();
      if (!Array.isArray(lesson.samples) || lesson.samples.length < 2 || lesson.samples.length > 3) {
        err(`${lw}: samples must have 2 to 3 items`);
      } else {
        for (const [i, sample] of (lesson.samples as unknown[]).entries()) {
          if (!isObj(sample)) {
            err(`${lw}, sample ${i}: must be an object`);
            continue;
          }
          const sw = `${lw}, sample '${isStr(sample.id) ? sample.id : i}'`;
          if (!isStr(sample.id)) err(`${sw}: id is required`);
          else {
            if (!KEBAB_ID.test(sample.id)) err(`${sw}: id must be kebab-case`);
            if (sampleIds.has(sample.id)) err(`${sw}: duplicate id '${sample.id}'`);
            sampleIds.add(sample.id);
          }
          if (!isStr(sample.title)) err(`${sw}: title is required`);
          else {
            if (wordCount(sample.title) > 8) err(`${sw}: title must be at most 8 words`);
            if (sampleTitles.has(sample.title)) err(`${sw}: duplicate title '${sample.title}'`);
            sampleTitles.add(sample.title);
          }
          if (!Array.isArray(sample.sentences) || !sample.sentences.every(isStr)) {
            err(`${sw}: sentences must be a list of non-empty strings`);
          } else {
            const count = sample.sentences.length;
            if (part === 2) {
              if (count < 4 || count > 6) err(`${sw}: Part 2 sentences must have 4 to 6 items`);
            } else if (part === 1 || part === 3) {
              if (count !== 3) err(`${sw}: Part ${part} sentences must have exactly 3 items`);
            }
            for (const [k, s] of sample.sentences.entries()) {
              if (wordCount(s) > 20) err(`${sw}: sentences[${k}] must be at most 20 words`);
            }
          }
          if (!Array.isArray(sample.phrases) || sample.phrases.length < 1 || !sample.phrases.every(isStr)) {
            err(`${sw}: phrases must be a non-empty list of strings`);
          } else {
            for (const p of sample.phrases) {
              if (!focus.has(p)) err(`${sw}: phrases entry '${p}' is not in focus`);
            }
          }
        }
      }
    }
  }

  return errors;
}
