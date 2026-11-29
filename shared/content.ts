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

  return errors;
}
