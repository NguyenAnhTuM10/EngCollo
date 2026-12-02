import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { DrillRun } from '@/components/drill';
import { GiotPick, GiotRepeat, GiotSampleDone, GiotSampleRun, GiotSamples, GiotStart } from '@/components/giot';
import {
  AnswerInput,
  ChunkChecklist,
  HelpLink,
  IdeasNotes,
  PathChoice,
  QuestionHelp,
  SpeakButton,
  Versions,
  type FreePath,
} from '@/components/lesson';
import { LessonFrame, type LessonNav } from '@/components/lesson-frame';
import { RecordingScreen, type HintLog, type RecordingGuard } from '@/components/recording';
import { ResultBody, SampleSheet } from '@/components/result';
import { SpokenBody } from '@/components/spoken';
import { Button, Card, Chip, QuestionCard, Row, Screen, T, Tag } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { giotFor } from '@/data/giot';
import { findLesson } from '@/data/lessons';
import { requestTurn } from '@/services/feedback';
import { feel } from '@/lib/motion';
import { CONNECTOR_CHOICES, drillItems, toDrillItem } from '@/lib/drill';
import { compareTurns, suggestExtras } from '@/lib/extras';
import type { RepeatResult } from '@/lib/diff';
import { keywordTray } from '@/lib/giot';
import { hintedPhrasesUsed } from '@/lib/hints';
import { dayKey, nextStepBand, XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { connectorHint } from '@/lib/offline';
import { questionSummary } from '@/lib/progress';
import { useStore } from '@/lib/store';
import type { AnswerFeedback, BankPhrase, Collocation, Correction, Lesson, LessonMode, Turn, Unit } from '@/lib/types';
import type { GiotIdea, GiotOption, GiotSample } from '@shared/content';

// One task per screen (SPEAKING.md §2). A lesson is one speaking turn and is done at `result`.
// Steps that do not apply (idea notes when speaking now in Part 1/3) are skipped by `applies`.
// Freestyle: speak now, or write ideas first → result.
const FREE_STEPS = ['mode', 'ideas', 'question', 'result'] as const;
// "Học cùng Giọt" (SPEAKING.md §2.8): pick an idea chip (Y-02), listen and repeat a sentence (Y-03),
// then answer using the keyword tray (R-01) → result.
const GIOT_STEPS = ['mode', 'giot-start', 'giot-pick', 'giot-repeat', 'ideas', 'question', 'result'] as const;
// Giọt with a sample answer: Y-01 → list → one sentence at a time → summary. Ends on the summary, not a result.
const SAMPLE_STEPS = ['mode', 'giot-start', 'giot-samples', 'giot-sample', 'giot-sample-done'] as const;
// "Học thêm": opened from the result only, always back to the result.
const EXTRA_STEPS = ['practice', 'builder', 'builderFeedback', 'retry'] as const;
// Q-02: a question that was already spoken. Outside the paths: ✕ only, no dots.
type Step = (typeof FREE_STEPS)[number] | (typeof GIOT_STEPS)[number] | (typeof SAMPLE_STEPS)[number] | (typeof EXTRA_STEPS)[number] | 'spoken';
type ScreenMode = Extract<LessonMode, 'free'> | 'giot';
type GiotRepeatTarget = { sentence: string; phrases: string[]; ref: string };
const EMPTY_STRINGS: readonly string[] = [];
const isExtra = (s: Step) => (EXTRA_STEPS as readonly string[]).includes(s);

function asPicked({ phrase, meaning, example, variations }: BankPhrase): Collocation {
  return { phrase, meaning, example, variations, picked: true };
}


export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = findLesson(id);
  if (!found) {
    return (
      <Screen>
        <T kind="heading">Không tìm thấy bài học này.</T>
        <Button label="Về trang chính" onPress={() => router.replace('/')} />
      </Screen>
    );
  }
  return <LessonRun lesson={found.lesson} unit={found.unit} />;
}

type Compare = ReturnType<typeof compareTurns>;
type Shown = {
  transcript: string;
  correction: Correction;
  attempt: number;
  xp: number;
  compare: Compare | null;
  /** Hints the learner opened while recording this turn, and the ones they only said after seeing them. */
  hintsUsed: number;
  hintPhrases: string[];
};

function LessonRun({ lesson, unit }: { lesson: Lesson; unit: Unit }) {
  const level = useStore((s) => s.level);
  const targetBand = useStore((s) => s.targetBand);
  const addXp = useStore((s) => s.addXp);
  const recordTurn = useStore((s) => s.recordTurn);
  const finishDrill = useStore((s) => s.finishDrill);
  const giot = giotFor(lesson.id);
  const giotChosen = useStore((s) => s.giot[lesson.id]?.chosen ?? EMPTY_STRINGS);
  const chooseGiotOption = useStore((s) => s.chooseGiotOption);
  const clearGiotChoices = useStore((s) => s.clearGiotChoices);
  const recordRepeat = useStore((s) => s.recordRepeat);

  const [mode, setMode] = useState<ScreenMode>('free');
  const [giotPage, setGiotPage] = useState(0);
  const [giotIdea, setGiotIdea] = useState<GiotIdea | null>(null);
  const [giotTarget, setGiotTarget] = useState<GiotRepeatTarget | null>(null);
  const [sampleRun, setSampleRun] = useState(false);
  const [giotSample, setGiotSample] = useState<GiotSample | null>(null);
  const [sampleIndex, setSampleIndex] = useState(0);
  // Best attempt per sentence of the open sample (most words matched; a complete one wins).
  const [sampleBest, setSampleBest] = useState<Record<number, RepeatResult>>({});
  const giotProgress = useStore((s) => s.giot);
  const turns = useStore((s) => s.turns[lesson.id]);
  const extrasCount = useStore((s) => s.extras);
  const savedNotes = useStore((s) => s.notes);
  const summary = questionSummary({ turns: { [lesson.id]: turns ?? [] }, extras: extrasCount, notes: savedNotes, ideas: {}, giot: giotProgress }, lesson.id);
  // A question already spoken opens on Q-02; the learner starts a new turn from there (Q-01).
  const [step, setStep] = useState<Step>(() => (questionSummary(useStore.getState(), lesson.id).count > 0 ? 'spoken' : 'mode'));
  // Where the open "Học thêm" part was started from: ‹ and "Thôi" return there.
  const [origin, setOrigin] = useState<'result' | 'spoken'>('result');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Each XP gain bumps the id so the floating "+10 XP" plays again.
  const [xpBurst, setXpBurst] = useState({ id: 0, amount: 0 });

  const [sampleOpen, setSampleOpen] = useState(false);
  const [freePath, setFreePath] = useState<FreePath>('now');
  const ideas = useStore((s) => s.ideas[lesson.id] ?? '');
  const saveIdeas = useStore((s) => s.saveIdeas);
  const requestId = useRef(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [last, setLast] = useState<Shown | null>(null);
  const [connector, setConnector] = useState<string | null>(null);
  const [combined, setCombined] = useState('');
  const [combineFb, setCombineFb] = useState<Correction | null>(null);
  const [recall, setRecall] = useState('');
  // Turns spoken so far: 1 after the first answer, at most 3 with "Nói lại" (4/3/2 studies on repeating).
  const [attempt, setAttempt] = useState(0);

  useEffect(() => () => {
    requestId.current += 1;
    void Speech.stop();
  }, []);

  const nextBand = nextStepBand(level, targetBand);
  const common = { lessonId: lesson.id, level, targetBand, nextBand };
  const steps: readonly Step[] = mode === 'giot' ? (sampleRun ? SAMPLE_STEPS : GIOT_STEPS) : FREE_STEPS;
  const giotKeywords = mode === 'giot' && giot ? keywordTray(giot, giotChosen) : [];
  /** Phrases from the latest answer: this session's feedback, or (opened from Q-02) the ones saved earlier. */
  const known: Collocation[] = feedback?.collocations ?? summary.saved;

  /** The phrases a practice run works on: the chosen ones, or (freestyle) the ones from the answer. */
  const focusItems = lesson.focus
    .map((name) => unit.phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p))
    .map(asPicked);
  const savedPractice = summary.saved.length > 0 ? summary.saved : focusItems;
  const practised = origin === 'spoken' ? savedPractice : known;

  const applies = (s: Step): boolean => {
    // N-01 is always there in Part 2 (cue card + preparation); otherwise only when the learner asked to write ideas first.
    if (s === 'ideas') return lesson.part === 2 || (mode === 'free' && freePath === 'notes');
    return true;
  };
  const nextAfter = (s: Step): Step => steps.slice(steps.indexOf(s) + 1).find(applies) ?? 'result';
  /** One dot per screen of the chosen path. */
  const dotSteps = steps.filter(applies);

  const go = (next: Step, xp = XP_PER_STEP) => {
    setError(null);
    if (xp > 0) {
      addXp(xp);
      setXpBurst((b) => ({ id: b.id + 1, amount: xp }));
    }
    setStep(next);
  };

  /** One step back: Học thêm → result; otherwise the previous step of the path, never inside the drill. */
  const goBack = () => {
    requestId.current += 1;
    setBusy(false);
    setError(null);
    if (step === 'giot-repeat' || step === 'giot-sample') {
      void Speech.stop();
    }
    if (step === 'giot-samples') setSampleRun(false);
    if (step === 'giot-pick' && giotIdea) {
      setGiotIdea(null);
      return;
    }
    if (isExtra(step)) return setStep(origin === 'spoken' ? 'spoken' : 'result');
    const prev = dotSteps[dotSteps.indexOf(step) - 1];
    if (prev) setStep(prev);
  };
  // The recording screen can hold Back and ✕ (open hint tray, take in progress): it registers a guard here.
  const guard = useRef<RecordingGuard | null>(null);
  const back = () => {
    if ((step === 'question' || step === 'retry') && guard.current?.('back', goBack)) return;
    goBack();
  };
  // Android Back, the browser Back and the iOS swipe do the same as ‹; on mode and result they leave.
  const disablePrevention = usePreventRemove(step !== 'mode' && step !== 'result' && step !== 'spoken', () => back());
  /** ✕ = save and exit. Nothing is lost: the turn was saved when the result appeared. */
  const exit = () => {
    const leave = () => {
      requestId.current += 1;
      disablePrevention();
      router.back();
    };
    if ((step === 'question' || step === 'retry') && guard.current?.('exit', leave)) return;
    leave();
  };

  /** Runs an AI turn, keeping the learner on the same screen with a friendly message if it fails. */
  const run = async (work: (isCurrent: () => boolean) => Promise<void>) => {
    const id = ++requestId.current;
    const isCurrent = () => requestId.current === id;
    setBusy(true);
    setError(null);
    try {
      await work(isCurrent);
    } catch (e) {
      if (!isCurrent()) return;
      console.warn(e);
      setError('Có lỗi xảy ra. Bạn thử lại nhé.');
    } finally {
      if (isCurrent()) setBusy(false);
    }
  };

  const pickFree = (path: FreePath) => {
    setMode('free');
    setFreePath(path);
    go(lesson.part === 2 || path === 'notes' ? 'ideas' : 'question', 0);
  };
  const pickGiot = () => {
    setMode('giot');
    setGiotPage(0);
    setGiotIdea(null);
    setSampleRun(false);
    go('giot-start', 0);
  };
  const startGiotIdeas = () => {
    setSampleRun(false);
    go('giot-pick', 0);
  };
  const startGiotSamples = () => {
    setSampleRun(true);
    go('giot-samples', 0);
  };
  const pickGiotSample = (sample: GiotSample) => {
    setGiotSample(sample);
    setSampleIndex(0);
    setSampleBest({});
    go('giot-sample', 0);
  };
  const recordSampleResult = (sample: GiotSample, index: number, result: RepeatResult) => {
    recordRepeat(lesson.id, { date: dayKey(), kind: 'sample', ref: `${sample.id}#${index}`, matched: result.matched, total: result.total });
    setSampleBest((best) => {
      const old = best[index];
      if (old && !(result.complete && !old.complete) && result.matched <= old.matched) return best;
      return { ...best, [index]: result };
    });
  };
  const nextSampleSentence = (sample: GiotSample) => {
    void Speech.stop();
    if (sampleIndex >= sample.sentences.length - 1) return go('giot-sample-done', 0);
    setSampleIndex(sampleIndex + 1);
  };
  const pickGiotOption = (option: GiotOption) => {
    chooseGiotOption(lesson.id, option.id);
    setGiotTarget({ sentence: option.en, phrases: [option.phrase], ref: option.id });
    go('giot-repeat', 0);
  };
  const useGiotIdea = (idea: GiotIdea) => {
    setGiotTarget({ sentence: idea.en, phrases: [], ref: idea.id });
    go('giot-repeat', 0);
  };
  const addMoreGiotIdea = () => {
    void Speech.stop();
    setGiotIdea(null);
    setGiotPage((p) => p + 1);
    go('giot-pick', 0);
  };

  // ---- Combine step: two practised phrases joined with a linking word the learner picks ----
  const pair = known.slice(0, 2);
  const fromPhrases = pair.length === 2;
  const builder = fromPhrases
    ? { a: pair[0].example, b: pair[1].example, connector: CONNECTOR_CHOICES[level][0], hint: '' }
    : feedback?.builder;
  const connectorChoices = builder
    ? [...new Set([...(fromPhrases ? [] : [builder.connector]), ...CONNECTOR_CHOICES[level]])].slice(0, 4)
    : [];
  const link = connector && connectorChoices.includes(connector) ? connector : (builder?.connector ?? 'and');

  /** The turn is saved the moment the result appears, before anything is tapped (SPEAKING.md §2.1). */
  const saveTurn = (n: number, transcript: string, correction: Correction, goal?: string, hints?: HintLog) => {
    const hintsUsed = hints?.hintsUsed ?? 0;
    const hintPhrases = hints ? hintedPhrasesUsed(hints.phrases, transcript) : [];
    const saved = useStore.getState();
    const giotTurn = mode === 'giot' && n === 1;
    const keywordsNow = giotTurn && giot ? keywordTray(giot, saved.giot[lesson.id]?.chosen ?? []) : undefined;
    const turn: Turn = {
      date: dayKey(),
      mode: 'free',
      attempt: n,
      transcript,
      source: correction.source,
      natural: correction.natural,
      nextStep: correction.nextStep,
      target: correction.target,
      fixes: correction.fixes,
      hintsUsed,
      ...(hintPhrases.length > 0 ? { hintPhrases } : {}),
      ...(giotTurn ? { via: 'giot' as const, keywords: keywordsNow ?? [] } : {}),
      ...(goal ? { goal } : {}),
    };
    recordTurn({ lessonId: lesson.id, question: lesson.question, targetBand, nextBand }, turn, []);
    if (giotTurn) clearGiotChoices(lesson.id);
    setAttempt(n);
    const compare =
      n > 1 && last
        ? compareTurns({
            part: lesson.part,
            level,
            before: last.transcript,
            now: transcript,
            phrases: known.map((c) => c.phrase),
          })
        : null;
    setLast({
      transcript,
      correction,
      attempt: n,
      xp: n === 1 ? XP_LESSON_BONUS : XP_PER_STEP,
      compare,
      hintsUsed,
      hintPhrases,
    });
    feel('success');
  };

  /** What to work on in the next "Nói lại" and which phrases were hard, from the latest turn. */
  const extras =
    last
      ? suggestExtras({
          part: lesson.part,
          level,
          transcript: last.transcript,
          chosen: [],
          correctionPhrases: known.map((c) => c.phrase),
          hintPhrases: last.hintPhrases,
        })
      : null;

  const submitAnswer = (spoken?: string, hints?: HintLog) =>
    run(async (isCurrent) => {
      const text = (spoken ?? answer).trim();
      const fb = await requestTurn({
        ...common,
        kind: 'answer',
        question: lesson.question,
        answer: text,
        part: lesson.part,
        ...(lesson.bullets ? { bullets: lesson.bullets } : {}),
      });
      if (!isCurrent()) return;
      setFeedback(fb);
      saveTurn(1, text, fb, undefined, hints);
      go('result', 0);
    });

  const submitCombine = () =>
    run(async (isCurrent) => {
      if (!builder) return;
      const fb = await requestTurn({ ...common, kind: 'combine', a: builder.a, b: builder.b, connector: link, attempt: combined.trim() });
      if (!isCurrent()) return;
      setCombineFb(fb);
      go('builderFeedback');
    });

  const submitRetry = (spoken?: string, hints?: HintLog) =>
    run(async (isCurrent) => {
      const phrases = known.map((c) => c.phrase).slice(0, 6);
      const text = (spoken ?? recall).trim();
      const fb = await requestTurn({ ...common, kind: 'recall', question: lesson.question, attempt: text, phrases });
      if (!isCurrent()) return;
      saveTurn(attempt + 1, text, fb, extras?.retryGoal, hints);
      setOrigin('result');
      go('result', 0);
    });

  const startRetry = () => {
    setRecall('');
    setOrigin('result');
    go('retry', 0);
  };

  const startPractice = (from: 'result' | 'spoken') => {
    setOrigin(from);
    go('practice', 0);
  };

  const finishPractice = (pattern: { connector: string; sentence: string } | null, xp: number) => {
    finishDrill(lesson.id, pattern);
    go(origin, xp);
  };

  const extraProgress: Partial<Record<Step, number>> = { builder: 0.8, builderFeedback: 0.9, retry: 0.3 };
  const navFor = (s: Step, fraction = 0): LessonNav => {
    if (isExtra(s)) return { buttons: 'back', progress: extraProgress[s] ?? fraction * 0.7 };
    if (s === 'mode' || s === 'spoken') return { buttons: 'exit', dots: null };
    if (s === 'result') return { buttons: 'exit', dots: { total: dotSteps.length, at: dotSteps.length - 1 } };
    return { buttons: 'back-exit', dots: { total: dotSteps.length, at: Math.max(dotSteps.indexOf(s), 0) } };
  };
  const frame = (body: ReactNode, footer: ReactNode, fraction = 0) => (
    <LessonFrame nav={navFor(step, fraction)} onBack={back} onExit={exit} xp={xpBurst} error={error} footer={footer}>
      {body}
    </LessonFrame>
  );

  switch (step) {
    case 'mode':
      return frame(
        <>
          <QuestionCard>
            <Tag label={`${unit.title} · Part ${lesson.part}${lesson.part === 2 ? ' · Cue card' : ''}`} />
            <T kind="heading" color="questionText">
              {lesson.question}
            </T>
            <T kind="small" color="textSecondary">
              {lesson.questionVi}
            </T>
          </QuestionCard>
          <Row style={styles.wrap}>
            <SpeakButton text={lesson.question} label="Nghe câu hỏi" />
            <QuestionHelp lesson={lesson} phrases={unit.phrases} label="Gợi ý ý" />
          </Row>
          <T kind="bodyBold" style={styles.gapTop}>
            Bạn muốn luyện câu này theo cách nào?
          </T>
          <PathChoice
            hasIdeas={ideas.trim() !== ''}
            onFree={pickFree}
            onGiot={giot ? pickGiot : undefined}
          />
          <T kind="small" color="textSecondary">
            Cách nào cũng kết thúc bằng câu trả lời của chính bạn.
          </T>
          <T kind="small" color="textSecondary">
            Nói xong sẽ mở thêm: Luyện kỹ cụm · Nói lại · Bài mẫu
          </T>
        </>,
        null,
      );

    case 'spoken': {
      const latest = summary.latest;
      const goal = latest
        ? suggestExtras({
            part: lesson.part,
            level,
            transcript: latest.transcript,
            chosen: [],
            correctionPhrases: summary.saved.map((c) => c.phrase),
            hintPhrases: [],
          }).retryGoal
        : '';
      const showLatest = (turn: Turn) => {
        setLast({
          transcript: turn.transcript,
          correction: {
            source: turn.source,
            praise: '',
            natural: turn.natural,
            nextStep: turn.nextStep,
            target: turn.target,
            fixes: turn.fixes,
          },
          attempt: turn.attempt,
          xp: 0,
          compare: null,
          hintsUsed: turn.hintsUsed,
          hintPhrases: [],
        });
      };
      return frame(
        <>
          <Tag label={`${unit.title} · Part ${lesson.part}${lesson.part === 2 ? ' · Cue card' : ''}`} />
          <Row style={styles.between}>
            <T kind="bodyBold" style={styles.flex}>
              {lesson.question}
            </T>
            <SpeakButton text={lesson.question} label="Nghe" />
          </Row>
          <SpokenBody
            lessonId={lesson.id}
            turns={turns ?? []}
            summary={summary}
            hasGiot={Boolean(giot)}
            today={dayKey()}
            retryGoal={goal}
            onSample={() => setSampleOpen(true)}
            onPractice={() => startPractice('spoken')}
            onRetry={() => {
              if (!latest) return;
              showLatest(latest);
              setAttempt(1);
              setRecall('');
              setOrigin('spoken');
              go('retry', 0);
            }}
          />
          <SampleSheet open={sampleOpen} lesson={lesson} targetBand={targetBand} onClose={() => setSampleOpen(false)} />
        </>,
        <Button
          label="Nói lượt mới"
          onPress={() => {
            setOrigin('result');
            go('mode', 0);
          }}
        />,
      );
    }

    case 'giot-start':
      if (!giot) return null;
      return frame(
        <GiotStart question={lesson.question} giot={giot} onIdeas={startGiotIdeas} onSamples={startGiotSamples} />,
        null,
      );

    case 'giot-samples':
      if (!giot) return null;
      return frame(<GiotSamples samples={giot.samples} onPick={pickGiotSample} />, null);

    case 'giot-sample':
      if (!giotSample) return null;
      return frame(
        <GiotSampleRun
          sample={giotSample}
          index={sampleIndex}
          onResult={(result) => recordSampleResult(giotSample, sampleIndex, result)}
          onNext={() => nextSampleSentence(giotSample)}
        />,
        null,
      );

    case 'giot-sample-done':
      if (!giotSample) return null;
      return frame(
        <GiotSampleDone
          count={giotSample.sentences.length}
          results={giotSample.sentences.map((_, k) => sampleBest[k])}
          onDone={exit}
          onOwnIdeas={() => {
            setSampleRun(false);
            go('giot-start', 0);
          }}
        />,
        null,
      );

    case 'giot-pick':
      if (!giot) return null;
      return frame(
        <GiotPick
          question={lesson.question}
          giot={giot}
          page={giotPage}
          idea={giotIdea}
          chosen={giotChosen}
          onPickIdea={setGiotIdea}
          onRotate={() => setGiotPage((p) => p + 1)}
          onPickOption={pickGiotOption}
          onUseIdea={useGiotIdea}
        />,
        null,
      );

    case 'giot-repeat':
      if (!giotTarget) return null;
      return frame(
        <GiotRepeat
          sentence={giotTarget.sentence}
          phrases={giotTarget.phrases}
          chosenCount={giotChosen.length}
          onResult={({ matched, total }) =>
            recordRepeat(lesson.id, { date: dayKey(), kind: 'chip', ref: giotTarget.ref, matched, total })
          }
          onAnswer={() => go(nextAfter('giot-repeat'), 0)}
          onMore={addMoreGiotIdea}
        />,
        null,
      );

    case 'ideas':
      return frame(
        <>
          <Row style={styles.between}>
            <T kind="bodyBold" numberOfLines={1} style={styles.flex}>
              {lesson.question}
            </T>
            <SpeakButton text={lesson.question} label="Nghe" />
          </Row>
          <IdeasNotes
            part={lesson.part}
            bullets={lesson.bullets ?? []}
            level={level}
            initial={ideas}
            onSave={(text) => saveIdeas(lesson.id, text)}
          />
        </>,
        <Button label="Bắt đầu nói" onPress={() => go('question', 0)} />,
      );

    case 'question':
      return (
        <RecordingScreen
          frame={{ nav: navFor(step), onBack: back, onExit: exit, xp: xpBurst, error }}
          lesson={lesson}
          unit={unit}
          level={level}
          keywords={mode === 'giot' ? giotKeywords : undefined}
          value={answer}
          onChange={setAnswer}
          ideasNote={ideas}
          busy={busy}
          onSubmit={submitAnswer}
          onGuard={(g) => {
            guard.current = g;
          }}
        />
      );

    case 'result': {
      if (!last) return null;
      return frame(
        <ResultBody
          lessonId={lesson.id}
          lesson={lesson}
          level={level}
          targetBand={targetBand}
          nextBand={nextBand}
          attempt={last.attempt}
          xp={last.xp}
          transcript={last.transcript}
          correction={last.correction}
          collocations={known}
          stuck={extras?.stuck ?? []}
          hintsUsed={last.hintsUsed}
          canPractice={practised.length > 0}
          onPractice={() => startPractice('result')}
          reportKind={last.attempt > 1 ? 'recall' : 'answer'}
          compare={last.compare}
        />,
        <Row>
          <View style={styles.footerMain}>
            <Button label="Xong" onPress={() => router.dismissTo('/')} />
          </View>
          {attempt < 3 ? (
            <View style={styles.flex}>
              <Button label="Nói lại" variant="secondary" onPress={startRetry} />
            </View>
          ) : null}
        </Row>,
      );
    }

    case 'practice':
      return (
        <DrillRun
          key={`practice:${practised.map((c) => c.phrase).join('|')}`}
          items={drillItems(practised, unit.phrases)}
          pool={unit.phrases.map(toDrillItem)}
          frame={(fraction, body, footer) => frame(body, footer, fraction)}
          onDone={() => {
            if (builder && origin === 'result') return go('builder', XP_PER_STEP * 2);
            finishPractice(null, XP_PER_STEP * 2);
          }}
        />
      );

    case 'builder':
      return frame(
        builder ? (
          <>
            <T kind="heading">{fromPhrases ? 'Ghép hai cụm vào một câu' : 'Ghép hai câu thành một'}</T>
            <Card>
              <T>1. {builder.a}</T>
              <T>2. {builder.b}</T>
            </Card>
            <Row style={styles.wrap}>
              <T kind="small" color="textSecondary">
                Nối bằng
              </T>
              {connectorChoices.map((c) => (
                <Chip key={c} label={c} active={c === link} onPress={() => setConnector(c)} />
              ))}
            </Row>
            <AnswerInput value={combined} onChange={setCombined} placeholder="Viết hoặc nói câu ghép của bạn…" lines={2} />
            <HelpLink label="Xem cách đặt từ nối" title={`Cách dùng “${link}”`}>
              <T>{!fromPhrases && link === builder.connector && builder.hint ? builder.hint : connectorHint(link)}</T>
              <T kind="small" color="textSecondary">
                Giữ nguyên hai cụm, chỉ cần nối hai ý cho tự nhiên.
              </T>
            </HelpLink>
          </>
        ) : null,
        <>
          <Button label="Kiểm tra câu của mình" onPress={submitCombine} disabled={!combined.trim()} loading={busy} />
          <Button
            label="Bỏ qua"
            variant="ghost"
            onPress={() => finishPractice(null, 0)}
          />
        </>,
      );

    case 'builderFeedback':
      return frame(
        combineFb ? (
          <>
            <T kind="heading">Câu ghép của bạn</T>
            <Versions
              yours={combined.trim()}
              correction={combineFb}
              nextBand={nextBand}
              band={targetBand}
              report={{ lessonId: lesson.id, kind: 'combine' }}
              showFixes
            />
          </>
        ) : null,
        <Button
          label="Về kết quả"
          onPress={() => finishPractice(combineFb ? { connector: link, sentence: combineFb.natural } : null, 0)}
        />,
      );

    case 'retry': {
      const phrases = known;
      return frame(
        <>
          <Row style={styles.wrap}>
            <Tag label={`Nói lại · lần ${attempt + 1}/3`} tone="success" />
            {extras ? <Tag label={`Mục tiêu: ${extras.retryGoal}`} /> : null}
          </Row>
          <T kind="heading">{lesson.question}</T>
          {phrases.length > 0 ? <ChunkChecklist phrases={phrases.map((c) => c.phrase)} text={recall} /> : null}
          <AnswerInput value={recall} onChange={setRecall} placeholder="I think…" lines={3} />
          <HelpLink label="Quên nghĩa? Xem lại" title="Các cụm từ">
            {phrases.map((c) => (
              <T key={c.phrase}>
                <T kind="bodyBold">{c.phrase}</T>
                {`: ${c.meaning}`}
              </T>
            ))}
          </HelpLink>
        </>,
        <>
          <Button label="Kiểm tra bài nói" onPress={submitRetry} disabled={!recall.trim()} loading={busy} />
          <Button label={origin === 'spoken' ? 'Thôi, về trang câu' : 'Thôi, về kết quả'} variant="ghost" onPress={() => go(origin, 0)} />
        </>,
      );
    }
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footerMain: { flex: 2 },
  between: { justifyContent: 'space-between', alignItems: 'flex-start' },
  wrap: { flexWrap: 'wrap' },
  gapTop: { paddingTop: Spacing.two },
});
