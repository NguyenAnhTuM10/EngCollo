import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { DrillRun } from '@/components/drill';
import {
  AnswerInput,
  ChunkChecklist,
  ChunkPicker,
  CueBullets,
  CueCard,
  HelpLink,
  MAX_CHOSEN,
  ModeChoice,
  QuestionHelp,
  SpeakButton,
  Versions,
} from '@/components/lesson';
import { LessonFrame, type LessonNav } from '@/components/lesson-frame';
import { ResultBody } from '@/components/result';
import { Button, Card, Chip, Row, Screen, T, Tag } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { findLesson } from '@/data/lessons';
import { requestTurn } from '@/services/feedback';
import { feel } from '@/lib/motion';
import { CONNECTOR_CHOICES, drillItems, toDrillItem } from '@/lib/drill';
import { compareTurns, suggestExtras } from '@/lib/extras';
import { dayKey, nextStepBand, XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { connectorHint } from '@/lib/offline';
import { useStore } from '@/lib/store';
import type { AnswerFeedback, BankPhrase, Collocation, Correction, Lesson, LessonMode, Turn, Unit } from '@/lib/types';

// One task per screen (SPEAKING.md §2). A lesson is one speaking turn and is done at `result`.
// Steps that do not apply (the Part 2 cue card for Part 1/3) are skipped by `applies`.
// Freestyle: speak now → result.
const FREE_STEPS = ['mode', 'cue', 'question', 'result'] as const;
// Chunks: choose phrases and meet them first, then answer using them.
const CHUNK_STEPS = ['mode', 'pick', 'drill', 'cue', 'question', 'result'] as const;
// "Học thêm": opened from the result only, always back to the result.
const EXTRA_STEPS = ['practice', 'builder', 'builderFeedback', 'retry'] as const;
type Step = (typeof FREE_STEPS)[number] | (typeof CHUNK_STEPS)[number] | (typeof EXTRA_STEPS)[number];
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
type Shown = { transcript: string; correction: Correction; attempt: number; xp: number; compare: Compare | null };

function LessonRun({ lesson, unit }: { lesson: Lesson; unit: Unit }) {
  const level = useStore((s) => s.level);
  const targetBand = useStore((s) => s.targetBand);
  const addXp = useStore((s) => s.addXp);
  const recordTurn = useStore((s) => s.recordTurn);
  const pickPhrases = useStore((s) => s.pickPhrases);
  const finishDrill = useStore((s) => s.finishDrill);

  const [mode, setMode] = useState<LessonMode>('free');
  const [step, setStep] = useState<Step>('mode');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Each XP gain bumps the id so the floating "+10 XP" plays again.
  const [xpBurst, setXpBurst] = useState({ id: 0, amount: 0 });

  // Phrases chosen in chunks mode are saved as they are picked, so reopening the lesson keeps them.
  const [chosen, setChosen] = useState<string[]>(() =>
    (useStore.getState().picked[lesson.id] ?? []).filter((name) => unit.phrases.some((p) => p.phrase === name)),
  );
  const [notes, setNotes] = useState('');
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
  const extraPhrases = (feedback?.collocations ?? []).filter((c) => !chosen.includes(c.phrase));

  /** Everything this lesson teaches: phrases the learner chose, then phrases drawn from their own ideas. */
  const allPhrases = (): Collocation[] => [...chosenItems.map(asPicked), ...extraPhrases];
  /** The phrases a practice run works on: the chosen ones, or (freestyle) the ones from the answer. */
  const practised: Collocation[] = mode === 'chunks' ? chosenItems.map(asPicked) : (feedback?.collocations ?? []);

  const applies = (s: Step): boolean => {
    if (s === 'cue') return lesson.part === 2;
    if (s === 'drill') return practised.length > 0;
    return true;
  };
  const nextAfter = (s: Step): Step => steps.slice(steps.indexOf(s) + 1).find(applies) ?? 'result';
  /** One dot per screen of the chosen path; the quick pre-answer drill counts as one. */
  const dotSteps = steps.filter((s) => (s === 'drill' ? mode === 'chunks' : applies(s)));

  const go = (next: Step, xp = XP_PER_STEP) => {
    setError(null);
    if (xp > 0) {
      addXp(xp);
      setXpBurst((b) => ({ id: b.id + 1, amount: xp }));
    }
    setStep(next);
  };

  /** One step back: Học thêm → result; otherwise the previous step of the path, never inside the drill. */
  const back = () => {
    setError(null);
    if (isExtra(step)) return setStep('result');
    if (step === 'drill') return setStep('pick');
    const path = dotSteps.filter((s) => s !== 'drill');
    const prev = path[path.indexOf(step) - 1];
    if (prev) setStep(prev);
  };
  // Android Back, the browser Back and the iOS swipe do the same as ‹; on mode and result they leave.
  const disablePrevention = usePreventRemove(step !== 'mode' && step !== 'result', () => back());
  /** ✕ = save and exit. Nothing is lost: the turn was saved when the result appeared. */
  const exit = () => {
    disablePrevention();
    router.back();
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

  const pickMode = (next: LessonMode) => {
    setMode(next);
    go(next === 'chunks' ? 'pick' : lesson.part === 2 ? 'cue' : 'question', 0);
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
  const saveTurn = (n: number, transcript: string, correction: Correction, chosenNow: Collocation[], goal?: string) => {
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
      hintsUsed: 0,
      ...(goal ? { goal } : {}),
    };
    recordTurn({ lessonId: lesson.id, question: lesson.question, targetBand, nextBand }, turn, chosenNow);
    setAttempt(n);
    const compare =
      n > 1 && last
        ? compareTurns({
            part: lesson.part,
            level,
            before: last.transcript,
            now: transcript,
            phrases: [...chosenItems.map((p) => p.phrase), ...(feedback?.collocations ?? []).map((c) => c.phrase)],
          })
        : null;
    setLast({ transcript, correction, attempt: n, xp: n === 1 ? XP_LESSON_BONUS : XP_PER_STEP, compare });
    feel('success');
  };

  /** What to work on in the next "Nói lại" and which phrases were hard, from the latest turn. */
  const extras =
    last && feedback
      ? suggestExtras({
          part: lesson.part,
          level,
          transcript: last.transcript,
          chosen: chosenItems.map((p) => p.phrase),
          correctionPhrases: feedback.collocations.map((c) => c.phrase),
          hintPhrases: [],
        })
      : null;

  const submitAnswer = () =>
    run(async () => {
      const text = answer.trim();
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
      saveTurn(1, text, fb, chosenItems.map(asPicked));
      go('result', 0);
    });

  const submitCombine = () =>
    run(async () => {
      if (!builder) return;
      setCombineFb(await requestTurn({ ...common, kind: 'combine', a: builder.a, b: builder.b, connector: link, attempt: combined.trim() }));
      go('builderFeedback');
    });

  const submitRetry = () =>
    run(async () => {
      const phrases = allPhrases()
        .map((c) => c.phrase)
        .slice(0, 6);
      const text = recall.trim();
      const fb = await requestTurn({ ...common, kind: 'recall', question: lesson.question, attempt: text, phrases });
      saveTurn(attempt + 1, text, fb, [], extras?.retryGoal);
      go('result', 0);
    });

  const extraProgress: Partial<Record<Step, number>> = { builder: 0.8, builderFeedback: 0.9, retry: 0.3 };
  const navFor = (s: Step, fraction = 0): LessonNav => {
    if (isExtra(s)) return { buttons: 'back', progress: extraProgress[s] ?? fraction * 0.7 };
    if (s === 'mode') return { buttons: 'exit', dots: null };
    if (s === 'result') return { buttons: 'exit', dots: { total: dotSteps.length, at: dotSteps.length - 1 } };
    return { buttons: 'back-exit', dots: { total: dotSteps.length, at: Math.max(dotSteps.indexOf(s), 0) } };
  };
  const frame = (body: ReactNode, footer: ReactNode, fraction = 0) => (
    <LessonFrame nav={navFor(step, fraction)} onBack={back} onExit={exit} xp={xpBurst} error={error} footer={footer}>
      {body}
    </LessonFrame>
  );

  const questionHeader = (
    <>
      <Tag label={`${unit.title} · Part ${lesson.part}${lesson.part === 2 ? ' · Cue card' : ''}`} />
      <T kind="heading">{lesson.question}</T>
      <Row style={styles.between}>
        <T kind="small" color="textSecondary" style={styles.flex}>
          {lesson.questionVi}
        </T>
        <SpeakButton text={lesson.question} label="Nghe câu hỏi" />
      </Row>
    </>
  );

  switch (step) {
    case 'mode':
      return frame(
        <>
          {questionHeader}
          <T kind="heading" style={styles.gapTop}>
            Bạn muốn luyện câu này theo cách nào?
          </T>
          <ModeChoice onPick={pickMode} />
          <T kind="small" color="textSecondary">
            Cách nào cũng kết thúc bằng câu trả lời của chính bạn, và đều được sửa thành bản tự nhiên.
          </T>
          <T kind="small" color="textSecondary">
            Nói xong sẽ mở thêm: Luyện kỹ cụm · Nói lại · Bài mẫu
          </T>
        </>,
        null,
      );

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
            label={chosen.length > 0 ? `Luyện ${chosen.length} cụm này` : 'Chọn ít nhất 1 cụm'}
            onPress={() => go('drill', 0)}
            disabled={chosen.length === 0}
          />
          <Button label="Thôi, mình tự nói theo ý mình" variant="ghost" onPress={() => pickMode('free')} />
        </>,
      );

    case 'drill':
      return (
        <DrillRun
          key={`pre:${practised.map((c) => c.phrase).join('|')}`}
          items={drillItems(practised, unit.phrases)}
          pool={unit.phrases.map(toDrillItem)}
          frame={(_fraction, body, footer) => frame(body, footer)}
          onDone={() => go(nextAfter('drill'), XP_PER_STEP * 2)}
        />
      );

    case 'cue':
      return frame(
        <>
          {questionHeader}
          <CueCard bullets={lesson.bullets ?? []} level={level} notes={notes} onNotes={setNotes} />
        </>,
        <Button label="Bắt đầu trả lời" onPress={() => go('question', 0)} />,
      );

    case 'question':
      return frame(
        <>
          {questionHeader}
          {lesson.bullets ? <CueBullets bullets={lesson.bullets} notes={notes} /> : null}
          {mode === 'chunks' ? <ChunkChecklist phrases={chosen} text={answer} /> : null}
          <AnswerInput
            value={answer}
            onChange={setAnswer}
            placeholder={lesson.starter}
            lines={lesson.part === 2 ? 5 : mode === 'chunks' ? 3 : 4}
          />
          <QuestionHelp lesson={lesson} phrases={unit.phrases} />
        </>,
        <>
          <Button label="Gửi để chữa bài" onPress={submitAnswer} disabled={!answer.trim()} loading={busy} />
          {mode === 'chunks' ? <Button label="Đổi cụm khác" variant="ghost" onPress={() => go('pick', 0)} /> : null}
        </>,
      );

    case 'result': {
      if (!feedback || !last) return null;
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
          collocations={feedback.collocations}
          mode={mode}
          chosen={chosenItems.map((p) => p.phrase)}
          stuck={extras?.stuck ?? []}
          canPractice={practised.length > 0}
          onPractice={() => go('practice', 0)}
          reportKind={last.attempt > 1 ? 'recall' : 'answer'}
          compare={last.compare}
        />,
        <Row>
          <View style={styles.footerMain}>
            <Button label="Xong" onPress={() => router.dismissTo('/')} />
          </View>
          {attempt < 3 ? (
            <View style={styles.flex}>
              <Button
                label="Nói lại"
                variant="secondary"
                onPress={() => {
                  setRecall('');
                  go('retry', 0);
                }}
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
            {extras ? <Tag label={`Mục tiêu: ${extras.retryGoal}`} /> : null}
          </Row>
          <T kind="heading">{lesson.question}</T>
          <ChunkChecklist phrases={phrases.map((c) => c.phrase)} text={recall} />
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
          <Button label="Thôi, về kết quả" variant="ghost" onPress={() => go('result', 0)} />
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
