/**
 * The learner's progress and every change to it, as pure functions (no React Native, no storage).
 *
 * The store (`store.ts`) only calls these; the repository (`repositories/`) only saves the result.
 * Keeping the rules here means they are tested with node --test and the server can reuse them
 * when progress is synced.
 */
import { nextBox, nextDue, suggestTarget, XP_LESSON_BONUS, XP_PER_STEP, type Band, type Level } from './logic.ts';
import { DEFAULT_THEME, type ThemeId } from '../constants/palettes.ts';
import { completedExpansion, type ExpansionDraft } from './expand-sentence.ts';
import { usesPhrase } from './offline.ts';
import { completedReframe, type ReframeDraft, type ReframeExercise } from './reframe.ts';
import { addLearned, nextPhraseLevel } from './sentence.ts';
import type { BuiltSentence, Collocation, JoinedSentence, Note, RepeatLog, ReviewCard, Turn } from './types.ts';

export type { RepeatLog } from './types.ts';

/** Most speaking turns kept per lesson. */
export const MAX_TURNS = 20;
/** Most chosen Giọt options kept per lesson. */
export const MAX_GIOT_CHOSEN = 6;
/** Most repeat practice logs kept per lesson. */
export const MAX_REPEATS = 50;

export const CONSENT_VERSION = 1;
export type AiConsent = { status: 'granted' | 'declined'; at: string; version: number };

/** Everything saved for one learner. See `persist.ts` for defaults and migrations. */
export type Progress = {
  /** Anonymous id of this install (`lib/id.ts`). Later attached to an account so progress follows. */
  userId: string;
  /** Content version (`data/content.ts`) the lesson ids below belong to. */
  contentVersion: number;
  onboarded: boolean;
  level: Level;
  targetBand: Band;
  weeklyGoal: number;
  xp: number;
  activeDays: string[];
  completed: Record<string, string>;
  notes: Record<string, Note>;
  cards: ReviewCard[];
  /** Conversation lessons (tab "Giao tiếp") finished, by lesson id → day. */
  talkDone: Record<string, string>;
  /** Speaking turns by lesson id, oldest first (latest `MAX_TURNS` kept). */
  turns: Record<string, Turn[]>;
  /** How many times each "Học thêm" part was finished, by lesson id. */
  extras: Record<string, {
    retry: number;
    drill: number;
    expansion?: {
      count: number;
      draft?: ExpansionDraft;
      last?: NonNullable<ReturnType<typeof completedExpansion>>;
    };
    reframe?: { count: number; draft?: ReframeDraft; last?: BuiltSentence };
    phraseSample?: { count: number; lastRunId: string };
    freeBuild?: { count: number; lastRunId: string };
  }>;
  /** Phrases chosen in chunks mode before speaking, by lesson id. */
  picked: Record<string, string[]>;
  /** The learner's own idea notes written before speaking (N-01), by lesson id. Not the notebook (`notes`). */
  ideas: Record<string, string>;
  /** Appearance theme picked in Profile → Giao diện (`constants/palettes.ts`). */
  theme: ThemeId;
  /** Sentences built at C-04 (chunks path), by lesson id then phrase. Shown again when the lesson reopens and in the hint tray. */
  built: Record<string, Record<string, BuiltSentence>>;
  /** The sentence joined from two built ones at C-05, by lesson id. */
  joined: Record<string, JoinedSentence>;
  /** Level 1–5 by bank phrase, shared across questions. Missing means level 1. */
  phraseLevels: Record<string, number>;
  /** Bank phrases learned by building a sentence and completing a chunks turn. */
  learned: string[];
  /** "Học cùng Giọt" progress per question: chosen tier-2 option ids and listen-and-repeat logs. */
  giot: Record<string, { chosen: string[]; repeats: RepeatLog[] }>;
  /**
   * Explicit permission to send the learner's answers to the AI service (Apple guideline 5.1.2(i)).
   * null = not asked yet. Without "granted", lessons run offline and nothing leaves the phone.
   */
  aiConsent: AiConsent | null;
};

export function newProgress(userId: string, contentVersion = 1): Progress {
  return {
    userId,
    contentVersion,
    onboarded: false,
    level: 'l5',
    targetBand: suggestTarget('l5'),
    weeklyGoal: 3,
    xp: 0,
    activeDays: [],
    completed: {},
    notes: {},
    cards: [],
    talkDone: {},
    turns: {},
    extras: {},
    picked: {},
    ideas: {},
    theme: DEFAULT_THEME,
    built: {},
    joined: {},
    phraseLevels: {},
    learned: [],
    giot: {},
    aiConsent: null,
  };
}

function withDay(activeDays: string[], today: string): string[] {
  return activeDays.includes(today) ? activeDays : [...activeDays, today];
}

export function phraseCards(lessonId: string, collocations: Collocation[], today: string): ReviewCard[] {
  return collocations.map<ReviewCard>((c) => ({
    id: `${lessonId}:phrase:${c.phrase}`,
    lessonId,
    kind: 'phrase',
    front: c.meaning,
    back: c.phrase,
    extra: [...(c.fromYou ? [`Từ ý của bạn: “${c.fromYou}”`] : []), c.example, ...c.variations],
    box: 1,
    due: today,
  }));
}

/** New cards only: a card the learner already has keeps its box and due day. */
function addCards(cards: ReviewCard[], fresh: ReviewCard[]): ReviewCard[] {
  const known = new Set(cards.map((c) => c.id));
  return [...cards, ...fresh.filter((c) => !known.has(c.id))];
}

type Change<K extends keyof Progress> = Pick<Progress, K>;

export type TurnLesson = { lessonId: string; question: string; targetBand: Band; nextBand: number };

const fixCards = (lessonId: string, fixes: Note['fixes'], today: string): ReviewCard[] =>
  fixes.map<ReviewCard>((f) => ({
    id: `${lessonId}:fix:${f.wrong}`,
    lessonId,
    kind: 'fix',
    front: f.wrong,
    back: f.right,
    extra: [f.why],
    box: 1,
    due: today,
  }));

const uniqueBy = <T>(items: T[], key: (t: T) => string): T[] => {
  const seen = new Set<string>();
  return items.filter((i) => {
    const k = key(i);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

type TurnChange = Change<'turns' | 'notes' | 'completed' | 'activeDays' | 'cards' | 'xp' | 'extras'>;

/**
 * A speaking turn is finished (result screen K-01 shows): saves it, the notebook entry, review cards
 * for the fixes and the chosen phrases, XP and the active day. Phrases drawn from the answer are saved
 * one by one by the learner (`savePhrase`).
 */
export function recordTurn(p: TurnChange, lesson: TurnLesson, turn: Turn, chosen: Collocation[], today: string): TurnChange {
  const { lessonId } = lesson;
  const before = p.notes[lessonId];
  const note: Note = {
    lessonId,
    mode: turn.mode,
    date: turn.date,
    question: lesson.question,
    targetBand: lesson.targetBand,
    nextBand: lesson.nextBand,
    source: turn.source,
    natural: turn.natural,
    nextStep: turn.nextStep,
    target: turn.target,
    collocations: uniqueBy([...(before?.collocations ?? []), ...chosen], (c) => c.phrase),
    pattern: before?.pattern ?? null,
    fixes: uniqueBy([...turn.fixes, ...(before?.fixes ?? [])], (f) => f.wrong),
  };
  const retry = turn.attempt >= 2;
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  return {
    turns: { ...p.turns, [lessonId]: [...(p.turns[lessonId] ?? []), turn].slice(-MAX_TURNS) },
    notes: { ...p.notes, [lessonId]: note },
    completed: { ...p.completed, [lessonId]: p.completed[lessonId] ?? today },
    activeDays: withDay(p.activeDays, today),
    cards: addCards(p.cards, [...phraseCards(lessonId, chosen, today), ...fixCards(lessonId, turn.fixes, today)]),
    xp: p.xp + (retry ? XP_PER_STEP : XP_LESSON_BONUS),
    extras: retry ? { ...p.extras, [lessonId]: { ...counts, retry: counts.retry + 1 } } : p.extras,
  };
}

type ChunkChange = Change<'phraseLevels' | 'learned'>;

/** Applied alongside recordTurn when a chunks turn reaches K-01. */
export function recordChunkTurn(
  p: ChunkChange & Change<'built'>,
  lessonId: string,
  chosen: readonly string[],
  transcript: string,
): ChunkChange {
  const built = p.built[lessonId] ?? {};
  const phraseLevels = { ...p.phraseLevels };
  for (const phrase of new Set(chosen)) {
    phraseLevels[phrase] = nextPhraseLevel(phraseLevels[phrase] ?? 1, {
      built: Boolean(built[phrase]),
      said: usesPhrase(transcript, phrase),
    });
  }
  return {
    phraseLevels,
    learned: addLearned(p.learned, { reachedResult: true, built: chosen.filter((phrase) => built[phrase]) }),
  };
}

/** The learner saves one phrase from the result screen: notebook entry and review card, once. */
export function savePhrase(p: Change<'notes' | 'cards'>, lessonId: string, phrase: Collocation, today: string): Change<'notes' | 'cards'> {
  const note = p.notes[lessonId];
  return {
    notes: note
      ? { ...p.notes, [lessonId]: { ...note, collocations: uniqueBy([...note.collocations, phrase], (c) => c.phrase) } }
      : p.notes,
    cards: addCards(p.cards, phraseCards(lessonId, [phrase], today)),
  };
}

export function isPhraseSaved(p: Pick<Progress, 'cards'>, lessonId: string, phrase: string): boolean {
  const id = `${lessonId}:phrase:${phrase}`;
  return p.cards.some((c) => c.id === id);
}

/** A "Luyện kỹ cụm" run is finished; a sentence built there is kept as the note's pattern. */
export function finishDrill(
  p: Change<'extras' | 'activeDays' | 'notes'>,
  lessonId: string,
  pattern: Note['pattern'],
  today: string,
): Change<'extras' | 'activeDays' | 'notes'> {
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  const note = p.notes[lessonId];
  return {
    extras: { ...p.extras, [lessonId]: { ...counts, drill: counts.drill + 1 } },
    activeDays: withDay(p.activeDays, today),
    notes: pattern && note ? { ...p.notes, [lessonId]: { ...note, pattern } } : p.notes,
  };
}

/** Keep a C-06 exercise when leaving midway, including the learner's accepted reason. */
export function saveExpansion(p: Change<'extras'>, lessonId: string, draft: ExpansionDraft): Change<'extras'> {
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  const expansion = { count: 0, ...counts.expansion, draft };
  return { extras: { ...p.extras, [lessonId]: { ...counts, expansion } } };
}

/** Count each completed draft once, even if the last button is pressed twice. */
export function finishExpansion(
  p: Change<'extras' | 'activeDays'>,
  lessonId: string,
  draft: ExpansionDraft,
  today: string,
): Change<'extras' | 'activeDays'> {
  const counts = p.extras[lessonId];
  const saved = counts?.expansion?.draft;
  if (!saved || saved.base !== draft.base || saved.reason !== draft.reason || saved.text !== draft.text) return p;
  const last = completedExpansion(draft);
  if (!last) return p;
  return {
    extras: { ...p.extras, [lessonId]: { ...counts, expansion: { count: (counts.expansion?.count ?? 0) + 1, last } } },
    activeDays: withDay(p.activeDays, today),
  };
}

/** Keep the selected frame and the learner's text when leaving C-07 midway. */
export function saveReframe(p: Change<'extras'>, lessonId: string, draft: ReframeDraft): Change<'extras'> {
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  const reframe = { count: 0, ...counts.reframe, draft };
  return { extras: { ...p.extras, [lessonId]: { ...counts, reframe } } };
}

export function finishReframe(
  p: Change<'extras' | 'activeDays'>,
  lessonId: string,
  draft: ReframeDraft,
  exercise: ReframeExercise,
  today: string,
): Change<'extras' | 'activeDays'> {
  const counts = p.extras[lessonId];
  const saved = counts?.reframe?.draft;
  if (!saved || saved.text !== draft.text || saved.patternId !== draft.patternId) return p;
  const last = completedReframe(exercise, saved);
  if (!last) return p;
  return {
    extras: { ...p.extras, [lessonId]: { ...counts, reframe: { count: (counts.reframe?.count ?? 0) + 1, last } } },
    activeDays: withDay(p.activeDays, today),
  };
}

/** The fill is transient. Keep its count and ignore repeated finish events for the same run. */
export function finishPhraseSample(
  p: Change<'extras' | 'activeDays'>,
  lessonId: string,
  runId: string,
  today: string,
): Change<'extras' | 'activeDays'> {
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  if (counts.phraseSample?.lastRunId === runId) return p;
  const phraseSample = { count: (counts.phraseSample?.count ?? 0) + 1, lastRunId: runId };
  return {
    extras: { ...p.extras, [lessonId]: { ...counts, phraseSample } },
    activeDays: withDay(p.activeDays, today),
  };
}

/** Finishing C-04 from freestyle records only the extra and its active day. */
export function finishFreeBuild(
  p: Change<'extras' | 'activeDays'>,
  lessonId: string,
  runId: string,
  today: string,
): Change<'extras' | 'activeDays'> {
  const counts = p.extras[lessonId] ?? { retry: 0, drill: 0 };
  if (counts.freeBuild?.lastRunId === runId) return p;
  const freeBuild = { count: (counts.freeBuild?.count ?? 0) + 1, lastRunId: runId };
  return {
    extras: { ...p.extras, [lessonId]: { ...counts, freeBuild } },
    activeDays: withDay(p.activeDays, today),
  };
}

export function pickPhrases(p: Change<'picked'>, lessonId: string, phrases: string[]): Change<'picked'> {
  return { picked: { ...p.picked, [lessonId]: phrases } };
}

/** Idea notes for one question, kept as typed; empty (or spaces only) removes them. */
export function saveIdeas(p: Change<'ideas'>, lessonId: string, text: string): Change<'ideas'> {
  if (text.trim() === '') {
    const { [lessonId]: _gone, ...rest } = p.ideas;
    return { ideas: rest };
  }
  return { ideas: { ...p.ideas, [lessonId]: text } };
}

/** One sentence built at C-04 for a phrase of a question; building it again replaces it. */
export function saveBuilt(p: Change<'built'>, lessonId: string, phrase: string, built: BuiltSentence): Change<'built'> {
  return { built: { ...p.built, [lessonId]: { ...(p.built[lessonId] ?? {}), [phrase]: built } } };
}

/** The sentence joined at C-05 for a question; joining again replaces it. */
export function saveJoined(p: Change<'joined'>, lessonId: string, joined: JoinedSentence): Change<'joined'> {
  return { joined: { ...p.joined, [lessonId]: joined } };
}

/** Appends a tier-2 Giọt option id to `chosen` without duplicates (re-picking keeps its position), capped at 6. */
export function chooseGiotOption(p: Change<'giot'>, lessonId: string, optionId: string): Change<'giot'> {
  const entry = p.giot[lessonId] ?? { chosen: [], repeats: [] };
  if (entry.chosen.includes(optionId)) return { giot: p.giot };
  const chosen = [...entry.chosen, optionId].slice(-MAX_GIOT_CHOSEN);
  return { giot: { ...p.giot, [lessonId]: { chosen, repeats: entry.repeats } } };
}

/** Clears chosen Giọt options for a question while keeping its repeat logs. */
export function clearGiotChoices(p: Change<'giot'>, lessonId: string): Change<'giot'> {
  const entry = p.giot[lessonId];
  return { giot: { ...p.giot, [lessonId]: { chosen: [], repeats: entry?.repeats ?? [] } } };
}

/**
 * Records a listen-and-repeat attempt (chip or sample) for "Học cùng Giọt": keeps the latest 50
 * logs, marks `today` in `activeDays` (keeps the streak) and adds `XP_PER_STEP` XP without changing `completed`.
 */
export function recordRepeat(
  p: Change<'giot' | 'activeDays' | 'xp'>,
  lessonId: string,
  log: RepeatLog,
  today: string,
): Change<'giot' | 'activeDays' | 'xp'> {
  const entry = p.giot[lessonId] ?? { chosen: [], repeats: [] };
  const repeats = [...entry.repeats, log].slice(-MAX_REPEATS);
  return {
    giot: { ...p.giot, [lessonId]: { chosen: entry.chosen, repeats } },
    activeDays: withDay(p.activeDays, today),
    xp: p.xp + XP_PER_STEP,
  };
}

export type QuestionSummary = {
  /** Last turn in `turns[lessonId]`. */
  latest: Turn | null;
  count: number;
  retries: number;
  drills: number;
  expansions: number;
  reframes: number;
  phraseSamples: number;
  freeBuilds: number;
  saved: Collocation[];
  ideas: string;
  /**
   * Practice history breakdown for Q-02: Nhắc theo mẫu (sample sentences repeated) · Kể theo từ khoá
   * (Giọt turns) · Tự trả lời (other turns). Chip sentences repeated on the way to a Giọt turn are part
   * of that turn, not "Nhắc theo mẫu".
   */
  kinds: { repeat: number; keywords: number; free: number };
};

/** What the "câu đã nói" page (Q-02) shows. A question counts as spoken when `count > 0`. */
export function questionSummary(
  p: Pick<Progress, 'turns' | 'extras' | 'notes' | 'ideas'> & Partial<Pick<Progress, 'giot'>>,
  lessonId: string,
): QuestionSummary {
  const turns = p.turns[lessonId] ?? [];
  const counts = p.extras[lessonId];
  const repeats = p.giot?.[lessonId]?.repeats.filter((r) => r.kind === 'sample').length ?? 0;
  const keywords = turns.filter((t) => t.via === 'giot').length;
  return {
    latest: turns.length > 0 ? turns[turns.length - 1] : null,
    count: turns.length,
    retries: counts?.retry ?? 0,
    drills: counts?.drill ?? 0,
    expansions: counts?.expansion?.count ?? 0,
    reframes: counts?.reframe?.count ?? 0,
    phraseSamples: counts?.phraseSample?.count ?? 0,
    freeBuilds: counts?.freeBuild?.count ?? 0,
    saved: p.notes[lessonId]?.collocations ?? [],
    ideas: p.ideas[lessonId] ?? '',
    kinds: { repeat: repeats, keywords, free: turns.length - keywords },
  };
}

export function completeTalk(
  p: Change<'talkDone' | 'activeDays' | 'cards' | 'xp'>,
  lessonId: string,
  phrases: Collocation[],
  today: string,
): Change<'talkDone' | 'activeDays' | 'cards' | 'xp'> {
  return {
    talkDone: { ...p.talkDone, [lessonId]: today },
    activeDays: withDay(p.activeDays, today),
    cards: addCards(p.cards, phraseCards(lessonId, phrases, today)),
    xp: p.xp + XP_LESSON_BONUS,
  };
}

export function rateCard(
  p: Change<'cards' | 'activeDays'>,
  id: string,
  remembered: boolean,
  today: string,
): Change<'cards' | 'activeDays'> {
  return {
    cards: p.cards.map((c) => {
      if (c.id !== id) return c;
      const box = nextBox(c.box, remembered);
      return { ...c, box, due: nextDue(box, today) };
    }),
    activeDays: withDay(p.activeDays, today),
  };
}

const renameKeys = <V>(record: Record<string, V>, renames: Record<string, string>): Record<string, V> =>
  Object.fromEntries(Object.entries(record).map(([id, v]) => [renames[id] ?? id, v]));

/**
 * Moves saved progress to renamed lesson ids (`data/content.ts`): done marks, notebook entries and
 * review cards keep their history. A card that already exists under the new id is not duplicated.
 */
export function renameLessons<P extends Pick<Progress, 'completed' | 'talkDone' | 'notes' | 'cards' | 'turns' | 'extras' | 'picked' | 'ideas' | 'built' | 'joined' | 'giot'>>(
  p: P,
  renames: Record<string, string>,
): P {
  if (Object.keys(renames).length === 0) return p;
  const notes = Object.fromEntries(
    Object.entries(p.notes).map(([id, note]) => {
      const to = renames[id] ?? id;
      return [to, to === id ? note : { ...note, lessonId: to }];
    }),
  );
  const seen = new Set<string>();
  const cards: ReviewCard[] = [];
  for (const card of p.cards) {
    const to = renames[card.lessonId];
    const moved = to ? { ...card, lessonId: to, id: `${to}${card.id.slice(card.lessonId.length)}` } : card;
    if (seen.has(moved.id)) continue;
    seen.add(moved.id);
    cards.push(moved);
  }
  return {
    ...p,
    completed: renameKeys(p.completed, renames),
    talkDone: renameKeys(p.talkDone, renames),
    turns: renameKeys(p.turns, renames),
    extras: renameKeys(p.extras, renames),
    picked: renameKeys(p.picked, renames),
    ideas: renameKeys(p.ideas, renames),
    built: renameKeys(p.built, renames),
    joined: renameKeys(p.joined, renames),
    giot: renameKeys(p.giot, renames),
    notes,
    cards,
  };
}

/**
 * Moves saved progress to renamed bank phrases (`phraseRenamesSince` in `data/content.ts`), so a
 * spelling fix of a phrase loses nothing: review cards (id and back), notebook collocations, sentences
 * built at C-04, the joined sentence (C-05), picked phrases, levels and learned phrases. A card that
 * already exists under the new id is not duplicated. Lesson ids are handled by `renameLessons`.
 */
export function renamePhrases<P extends Pick<Progress, 'notes' | 'cards' | 'built' | 'joined' | 'picked' | 'phraseLevels' | 'learned'>>(
  p: P,
  renames: Record<string, string>,
): P {
  if (Object.keys(renames).length === 0) return p;
  const to = (phrase: string) => renames[phrase] ?? phrase;
  const phraseLevels: Progress['phraseLevels'] = {};
  for (const [phrase, level] of Object.entries(p.phraseLevels)) {
    const name = to(phrase);
    phraseLevels[name] = Math.max(phraseLevels[name] ?? 1, level);
  }
  const notes = Object.fromEntries(
    Object.entries(p.notes).map(([id, note]) => [
      id,
      { ...note, collocations: uniqueBy(note.collocations.map((c) => (c.phrase in renames ? { ...c, phrase: to(c.phrase) } : c)), (c) => c.phrase) },
    ]),
  );
  const seen = new Set<string>();
  const cards: ReviewCard[] = [];
  for (const card of p.cards) {
    const prefix = `${card.lessonId}:phrase:`;
    const old = card.kind === 'phrase' && card.id.startsWith(prefix) ? card.id.slice(prefix.length) : null;
    const moved = old !== null && old in renames ? { ...card, id: `${prefix}${renames[old]}`, back: card.back === old ? renames[old] : card.back } : card;
    if (seen.has(moved.id)) continue;
    seen.add(moved.id);
    cards.push(moved);
  }
  return {
    ...p,
    notes,
    cards,
    phraseLevels,
    learned: [...new Set(p.learned.map(to))],
    picked: Object.fromEntries(Object.entries(p.picked).map(([id, list]) => [id, [...new Set(list.map(to))]])),
    built: Object.fromEntries(Object.entries(p.built).map(([id, byPhrase]) => [id, Object.fromEntries(Object.entries(byPhrase).map(([phrase, s]) => [to(phrase), s]))])),
    joined: Object.fromEntries(Object.entries(p.joined).map(([id, j]) => [id, { ...j, phrases: [to(j.phrases[0]), to(j.phrases[1])] as [string, string] }])),
  };
}

export function giveConsent(status: AiConsent['status'], at: Date = new Date()): AiConsent {
  return { status, at: at.toISOString(), version: CONSENT_VERSION };
}
