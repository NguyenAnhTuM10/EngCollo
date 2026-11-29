import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { SentenceBuild } from '@/components/build';
import { ConnectIdeas } from '@/components/connect';
import { DrillRun } from '@/components/drill';
import {
  AnswerInput,
  ChunkChecklist,
  ChunkPicker,
  HelpLink,
  IdeasNotes,
  MAX_CHOSEN,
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
import { findLesson } from '@/data/lessons';
import { usesFor } from '@/data/uses';
import { requestTurn } from '@/services/feedback';
import { feel } from '@/lib/motion';
import { buildUnderstand, CONNECTOR_CHOICES, drillItems, toDrillItem } from '@/lib/drill';
import { compareTurns, suggestExtras } from '@/lib/extras';
import { hintedPhrasesUsed } from '@/lib/hints';
import { dayKey, nextStepBand, XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { connectorHint } from '@/lib/offline';
import { questionSummary } from '@/lib/progress';
import { buildQueue, chunksSummary, connectPair, lowerSupport, nextChunksStep, SUPPORT_LABEL } from '@/lib/sentence';
import { useStore } from '@/lib/store';
import type { AnswerFeedback, BankPhrase, Collocation, Correction, Lesson, LessonMode, Turn, Unit } from '@/lib/types';

// One task per screen (SPEAKING.md §2). A lesson is one speaking turn and is done at `result`.
// Steps that do not apply (idea notes when speaking now in Part 1/3) are skipped by `applies`.
// Freestyle: speak now, or write ideas first → result.
const FREE_STEPS = ['mode', 'ideas', 'question', 'result'] as const;
// Chunks (SPEAKING.md §2.7): choose phrases, understand them (C-02), build a sentence with each on a
// pattern (C-04), then answer using them.
const CHUNK_STEPS = ['mode', 'pick', 'understand', 'build', 'connect', 'ideas', 'question', 'result'] as const;
// "Học thêm": opened from the result only, always back to the result.
const EXTRA_STEPS = ['practice', 'builder', 'builderFeedback', 'retry'] as const;
// Q-02: a question that was already spoken. Outside the paths: ✕ only, no dots.
type Step = (typeof FREE_STEPS)[number] | (typeof CHUNK_STEPS)[number] | (typeof EXTRA_STEPS)[number] | 'spoken';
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
  support?: Turn['support'];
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
  const pickPhrases = useStore((s) => s.pickPhrases);
  const finishDrill = useStore((s) => s.finishDrill);

  const [mode, setMode] = useState<LessonMode>('free');
  const turns = useStore((s) => s.turns[lesson.id]);
  const extrasCount = useStore((s) => s.extras);
  const savedNotes = useStore((s) => s.notes);
  const summary = questionSummary({ turns: { [lesson.id]: turns ?? [] }, extras: extrasCount, notes: savedNotes, ideas: {} }, lesson.id);
  // A question already spoken opens on Q-02; the learner starts a new turn from there (Q-01).
  const [step, setStep] = useState<Step>(() => (questionSummary(useStore.getState(), lesson.id).count > 0 ? 'spoken' : 'mode'));
  // Where the open "Học thêm" part was started from: ‹ and "Thôi" return there.
  const [origin, setOrigin] = useState<'result' | 'spoken'>('result');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Each XP gain bumps the id so the floating "+10 XP" plays again.
  const [xpBurst, setXpBurst] = useState({ id: 0, amount: 0 });

  // Phrases chosen in chunks mode are saved as they are picked, so reopening the lesson keeps them.
  const [chosen, setChosen] = useState<string[]>(() =>
    (useStore.getState().picked[lesson.id] ?? []).filter((name) => unit.phrases.some((p) => p.phrase === name)),
  );
  const [sampleOpen, setSampleOpen] = useState(false);
  const [freePath, setFreePath] = useState<FreePath>('now');
  const ideas = useStore((s) => s.ideas[lesson.id] ?? '');
  const saveIdeas = useStore((s) => s.saveIdeas);
  const built = useStore((s) => s.built[lesson.id]);
  const joined = useStore((s) => s.joined[lesson.id]);
  const learned = useStore((s) => s.learned);
  const phraseLevels = useStore((s) => s.phraseLevels);
  const saveBuilt = useStore((s) => s.saveBuilt);
  const saveJoined = useStore((s) => s.saveJoined);
  const uses = usesFor(lesson.id);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [last, setLast] = useState<Shown | null>(null);
  const [connector, setConnector] = useState<string | null>(null);
  const [combined, setCombined] = useState('');
  const [combineFb, setCombineFb] = useState<Correction | null>(null);
  const [recall, setRecall] = useState('');
  // Turns spoken so far: 1 after the first answer, at most 3 with "Nói lại" (4/3/2 studies on repeating).
  const [attempt, setAttempt] = useState(0);

  useEffect(() => () => void Speech.stop(), []);

  const nextBand = nextStepBand(level, targetBand);
  const common = { lessonId: lesson.id, level, targetBand, nextBand };
  const steps: readonly Step[] = mode === 'chunks' ? CHUNK_STEPS : FREE_STEPS;
  const chosenItems = (mode === 'chunks' ? chosen : [])
    .map((name) => unit.phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p));
  /** Phrases from the latest answer: this session's feedback, or (opened from Q-02) the ones saved earlier. */
  const known: Collocation[] = feedback?.collocations ?? summary.saved;
  const extraPhrases = known.filter((c) => !chosen.includes(c.phrase));

  /** Everything this lesson teaches: phrases the learner chose, then phrases drawn from their own ideas. */
  const allPhrases = (): Collocation[] => [...chosenItems.map(asPicked), ...extraPhrases];
  /** The phrases a practice run works on: the chosen ones, or (freestyle) the ones from the answer. */
  const focusItems = lesson.focus
    .map((name) => unit.phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p))
    .map(asPicked);
  const practised: Collocation[] =
    origin === 'spoken' ? (summary.saved.length > 0 ? summary.saved : focusItems) : mode === 'chunks' ? chosenItems.map(asPicked) : known;

  const applies = (s: Step): boolean => {
    // N-01 is always there in Part 2 (cue card + preparation); otherwise only when the learner asked to write ideas first.
    if (s === 'ideas') return lesson.part === 2 || (mode === 'free' && freePath === 'notes');
    if (s === 'understand') return mode === 'chunks';
    if (s === 'build') return mode === 'chunks' && buildQueue(chosen, uses, phraseLevels).length > 0;
    if (s === 'connect') return mode === 'chunks' && connectPair(chosen, uses, built ?? {}) !== null;
    return true;
  };
  const nextAfter = (s: Step): Step => steps.slice(steps.indexOf(s) + 1).find(applies) ?? 'result';
  /** One dot per screen of the chosen path; Hiểu cụm and Ráp câu count as one each however many phrases. */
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
    setError(null);
    if (isExtra(step)) return setStep(origin === 'spoken' ? 'spoken' : 'result');
    const prev = dotSteps[dotSteps.indexOf(step) - 1];
    if (prev) setStep(prev);
  };
  // The recording screen can hold Back and ✕ (open hint tray, take in progress): it registers a guard here.
  const guard = useRef<RecordingGuard | null>(null);
  const back = () => {
    if (step === 'question' && guard.current?.('back', goBack)) return;
    goBack();
  };
  // Android Back, the browser Back and the iOS swipe do the same as ‹; on mode and result they leave.
  const disablePrevention = usePreventRemove(step !== 'mode' && step !== 'result' && step !== 'spoken', () => back());
  /** ✕ = save and exit. Nothing is lost: the turn was saved when the result appeared. */
  const exit = () => {
    const leave = () => {
      disablePrevention();
      router.back();
    };
    if (step === 'question' && guard.current?.('exit', leave)) return;
    leave();
  };

  /** Runs an AI turn, keeping the learner on the same screen with a friendly message if it fails. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      console.warn(e);
      setError('Có lỗi xảy ra. Bạn thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };

  const pickChunks = () => {
    setMode('chunks');
    go('pick', 0);
  };
  const pickFree = (path: FreePath) => {
    setMode('free');
    setFreePath(path);
    go(lesson.part === 2 || path === 'notes' ? 'ideas' : 'question', 0);
  };

  const toggleChunk = (phrase: string) => {
    const next = chosen.includes(phrase)
      ? chosen.filter((p) => p !== phrase)
      : chosen.length < MAX_CHOSEN
        ? [...chosen, phrase]
        : chosen;
    setChosen(next);
    pickPhrases(lesson.id, next);
  };

  // ---- Combine step: two practised phrases joined with a linking word the learner picks ----
  const pair = allPhrases().slice(0, 2);
  const fromPhrases = pair.length === 2;
  const builder = fromPhrases
    ? { a: pair[0].example, b: pair[1].example, connector: CONNECTOR_CHOICES[level][0], hint: '' }
    : feedback?.builder;
  const connectorChoices = builder
    ? [...new Set([...(fromPhrases ? [] : [builder.connector]), ...CONNECTOR_CHOICES[level]])].slice(0, 4)
    : [];
  const link = connector && connectorChoices.includes(connector) ? connector : (builder?.connector ?? 'and');

  /** The turn is saved the moment the result appears, before anything is tapped (SPEAKING.md §2.1). */
  const saveTurn = (n: number, transcript: string, correction: Correction, chosenNow: Collocation[], goal?: string, hints?: HintLog) => {
    const hintsUsed = hints?.hintsUsed ?? 0;
    const turn: Turn = {
      date: dayKey(),
      mode,
      attempt: n,
      transcript,
      source: correction.source,
      natural: correction.natural,
      nextStep: correction.nextStep,
      target: correction.target,
      fixes: correction.fixes,
      hintsUsed,
      ...(goal ? { goal } : {}),
      ...(mode === 'chunks' && hints?.support ? { support: hints.support } : {}),
    };
    recordTurn({ lessonId: lesson.id, question: lesson.question, targetBand, nextBand }, turn, chosenNow,
      mode === 'chunks' ? { chosen, built: built ?? {} } : undefined);
    setAttempt(n);
    const compare =
      n > 1 && last
        ? compareTurns({
            part: lesson.part,
            level,
            before: last.transcript,
            now: transcript,
            phrases: [...chosenItems.map((p) => p.phrase), ...known.map((c) => c.phrase)],
          })
        : null;
    setLast({
      support: turn.support,
      transcript,
      correction,
      attempt: n,
      xp: n === 1 ? XP_LESSON_BONUS : XP_PER_STEP,
      compare,
      hintsUsed,
      hintPhrases: hints ? hintedPhrasesUsed(hints.phrases, transcript) : [],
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
          chosen: chosenItems.map((p) => p.phrase),
          correctionPhrases: known.map((c) => c.phrase),
          hintPhrases: last.hintPhrases,
        })
      : null;

  const submitAnswer = (spoken?: string, hints?: HintLog) =>
    run(async () => {
      const text = (spoken ?? answer).trim();
      const fb = await requestTurn({
        ...common,
        kind: 'answer',
        question: lesson.question,
        answer: text,
        part: lesson.part,
        ...(lesson.bullets ? { bullets: lesson.bullets } : {}),
        ...(mode === 'chunks' ? { chosenPhrases: chosen } : {}),
      });
      setFeedback(fb);
      saveTurn(1, text, fb, chosenItems.map(asPicked), undefined, hints);
      go('result', 0);
    });

  const submitCombine = () =>
    run(async () => {
      if (!builder) return;
      setCombineFb(await requestTurn({ ...common, kind: 'combine', a: builder.a, b: builder.b, connector: link, attempt: combined.trim() }));
      go('builderFeedback');
    });

  const retrySupport = mode === 'chunks' ? lowerSupport(last?.support ?? 'keywords') : undefined;
  const retryGoal = retrySupport ? `nói với mức ${SUPPORT_LABEL[retrySupport]}` : extras?.retryGoal;

  const submitRetry = () =>
    run(async () => {
      const phrases = allPhrases()
        .map((c) => c.phrase)
        .slice(0, 6);
      const text = recall.trim();
      const fb = await requestTurn({ ...common, kind: 'recall', question: lesson.question, attempt: text, phrases });
      saveTurn(attempt + 1, text, fb, [], retryGoal, retrySupport ? { support: retrySupport, phrases: [], hintsUsed: 0 } : undefined);
      setOrigin('result');
      go('result', 0);
    });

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
          <PathChoice hasIdeas={ideas.trim() !== ''} pickedCount={chosen.length} onFree={pickFree} onChunks={pickChunks} />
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
      const pickedNames = (useStore.getState().picked[lesson.id] ?? []).filter((n) => unit.phrases.some((p) => p.phrase === n));
      const goal = latest
        ? suggestExtras({
            part: lesson.part,
            level,
            transcript: latest.transcript,
            chosen: pickedNames,
            correctionPhrases: summary.saved.map((c) => c.phrase),
            hintPhrases: [],
          }).retryGoal
        : '';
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
            today={dayKey()}
            retryGoal={goal}
            onSample={() => setSampleOpen(true)}
            onPractice={() => {
              setOrigin('spoken');
              go('practice', 0);
            }}
            onRetry={() => {
              if (!latest) return;
              // The retry is compared with the latest saved turn, so build the "last turn" from it.
              setMode(latest.mode);
              setLast({
                support: latest.support,
                transcript: latest.transcript,
                correction: {
                  source: latest.source,
                  praise: '',
                  natural: latest.natural,
                  nextStep: latest.nextStep,
                  target: latest.target,
                  fixes: latest.fixes,
                },
                attempt: 1,
                xp: 0,
                compare: null,
                hintsUsed: 0,
                hintPhrases: [],
              });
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

    case 'pick':
      return frame(
        <>
          <T kind="heading">Chọn 1–{MAX_CHOSEN} cụm bạn muốn luyện</T>
          <T kind="small" color="textSecondary">
            Ít mà nhớ chắc thì tốt hơn. Bạn sẽ làm quen nhanh với chúng trước khi trả lời.
          </T>
          <ChunkPicker phrases={unit.phrases} focus={lesson.focus} chosen={chosen} onToggle={toggleChunk} />
        </>,
        <>
          <Button
            label={chosen.length > 0 ? `Học ${chosen.length} cụm` : 'Chọn ít nhất 1 cụm'}
            onPress={() => go('understand', 0)}
            disabled={chosen.length === 0}
          />
          <Button label="Thôi, mình tự nói theo ý mình" variant="ghost" onPress={() => pickFree('now')} />
        </>,
      );

    case 'understand':
      return (
        <DrillRun
          key={`understand:${chosen.join('|')}`}
          items={chosenItems.map(toDrillItem)}
          pool={unit.phrases.map(toDrillItem)}
          build={buildUnderstand}
          frame={(fraction, body, footer) =>
            frame(
              body,
              <>
                {footer}
                <Button label="Bỏ qua, nói luôn" variant="ghost" onPress={() => go(lesson.part === 2 ? 'ideas' : 'question', 0)} />
              </>,
              fraction,
            )
          }
          onDone={() => go(nextAfter('understand'), XP_PER_STEP * 2)}
        />
      );

    case 'build':
      return (
        <SentenceBuild
          key={`build:${chosen.join('|')}`}
          levels={phraseLevels}
          phrases={buildQueue(chosen, uses, phraseLevels)
            .map((name) => unit.phrases.find((p) => p.phrase === name))
            .filter((p): p is BankPhrase => Boolean(p))}
          uses={uses}
          saved={built ?? {}}
          pool={unit.phrases.map((p) => p.phrase)}
          doneLabel={nextAfter('build') === 'connect' ? 'Nối ý' : 'Sang phần nói'}
          frame={(body, footer, fraction) => frame(body, footer, fraction)}
          onSave={(phrase, sentence) => saveBuilt(lesson.id, phrase, sentence)}
          onDone={() => go(nextAfter('build'), XP_PER_STEP * 2)}
        />
      );

    case 'connect': {
      const pair = connectPair(chosen, uses, built ?? {});
      if (!pair) return null;
      return (
        <ConnectIdeas
          key={`connect:${chosen.join('|')}`}
          pair={pair}
          frame={(body, footer, fraction) => frame(body, footer, fraction)}
          onSave={(joined) => saveJoined(lesson.id, joined)}
          onDone={() => go(nextAfter('connect'), XP_PER_STEP)}
        />
      );
    }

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
          chosen={chosenItems.map((p) => p.phrase)}
          chunks={mode === 'chunks'}
          phraseLevels={phraseLevels}
          uses={uses}
          built={built ?? {}}
          joined={joined}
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
      const unitPhrases = unit.phrases.map((p) => p.phrase);
      const chunks = mode === 'chunks' ? chunksSummary({
        chosen, built: built ?? {}, joined, transcript: last.transcript, support: last.support, unitPhrases, learned,
      }) : null;
      const next = chunks && nextChunksStep(chunks, last.support, unitPhrases, learned);
      const practice = () => {
        setOrigin('result');
        go('practice', 0);
      };
      const retry = () => {
        setRecall('');
        setOrigin('result');
        go('retry', 0);
      };
      return frame(
        <ResultBody
          chunks={chunks ? {
            summary: chunks, title: unit.title, next: next?.kind === 'support' && attempt >= 3 ? null : next,
            onNext: next?.kind === 'drill' ? practice : next?.kind === 'support' ? retry : () => router.dismissTo('/'),
          } : undefined}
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
          mode={mode}
          chosen={chosenItems.map((p) => p.phrase)}
          stuck={extras?.stuck ?? []}
          hintsUsed={last.hintsUsed}
          canPractice={practised.length > 0}
          onPractice={practice}
          reportKind={last.attempt > 1 ? 'recall' : 'answer'}
          compare={last.compare}
        />,
        <Row>
          <View style={chunks ? styles.flex : styles.footerMain}>
            <Button label="Xong" onPress={() => router.dismissTo('/')} />
          </View>
          {attempt < 3 ? (
            <View style={chunks ? styles.chunksRetry : styles.flex}>
              <Button
                label={chunks ? 'Nói lại, ít gợi ý hơn' : 'Nói lại'}
                variant="secondary"
                onPress={retry}
              />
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
            if (origin === 'spoken') {
              finishDrill(lesson.id, null);
              return go('spoken', XP_PER_STEP * 2);
            }
            if (builder) return go('builder', XP_PER_STEP * 2);
            finishDrill(lesson.id, null);
            go('result', XP_PER_STEP * 2);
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
            onPress={() => {
              finishDrill(lesson.id, null);
              go('result', 0);
            }}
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
          onPress={() => {
            finishDrill(lesson.id, combineFb ? { connector: link, sentence: combineFb.natural } : null);
            go('result', 0);
          }}
        />,
      );

    case 'retry': {
      const phrases = allPhrases();
      return frame(
        <>
          <Row style={styles.wrap}>
            <Tag label={`Nói lại · lần ${attempt + 1}/3`} tone="success" />
            {retryGoal ? <Tag label={`Mục tiêu: ${retryGoal}`} /> : null}
          </Row>
          <T kind="heading">{lesson.question}</T>
          {retrySupport !== 'free' && phrases.length > 0 ? <ChunkChecklist phrases={phrases.map((c) => c.phrase)} text={recall} /> : null}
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
  chunksRetry: { flex: 1.6 },
  between: { justifyContent: 'space-between', alignItems: 'flex-start' },
  wrap: { flexWrap: 'wrap' },
  gapTop: { paddingTop: Spacing.two },
});
