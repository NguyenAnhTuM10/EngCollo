import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import { DrillRun } from '@/components/drill';
import {
  AnswerInput,
  ChunkChecklist,
  ChunkPicker,
  CueBullets,
  CueCard,
  FixList,
  FrameCheck,
  HelpLink,
  MAX_CHOSEN,
  ModeChoice,
  PhraseCard,
  QuestionHelp,
  SpeakButton,
  Versions,
} from '@/components/lesson';
import { Confetti, CountUp, Mascot } from '@/components/fun';
import { LessonFrame } from '@/components/lesson-frame';
import { Button, Card, Chip, Icon, Row, Screen, T, Tag, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { findLesson } from '@/data/lessons';
import { requestTurn } from '@/services/feedback';
import { feel } from '@/lib/motion';
import { CONNECTOR_CHOICES, drillItems, toDrillItem } from '@/lib/drill';
import { checkFrame, dayKey, formatBand, nextStepBand, XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { connectorHint, usesPhrase } from '@/lib/offline';
import { useStore } from '@/lib/store';
import type { AnswerFeedback, BankPhrase, Collocation, Correction, Fix, LessonMode, Note, RecallFeedback } from '@/lib/types';

// One task per screen. Steps that do not apply (Part 2 preparation for Part 1/3, practice with no
// phrases, extra phrases in chunks mode) are skipped by `applies`.
// Freestyle: answer first, then practise the phrases drawn from your own ideas.
const FREE_STEPS = ['mode', 'cue', 'question', 'feedback', 'tips', 'drill', 'builder', 'builderFeedback', 'recall', 'recallFeedback', 'done'] as const;
// Chunks: choose phrases and practise them until they stick, then answer using them.
const CHUNK_STEPS = ['mode', 'pick', 'drill', 'cue', 'question', 'feedback', 'tips', 'phrases', 'builder', 'builderFeedback', 'recall', 'recallFeedback', 'done'] as const;
type Step = (typeof FREE_STEPS)[number] | (typeof CHUNK_STEPS)[number];

/** What the main button says when it leads to a step. */
const LEADS_TO: Partial<Record<Step, string>> = {
  drill: 'Luyện các cụm từ ý của bạn',
  phrases: 'Xem cụm từ ý riêng của bạn',
  builder: 'Sang bước ghép câu',
  recall: 'Sang bước nói lại',
};

function uniqueFixes(...lists: Fix[][]): Fix[] {
  const seen = new Set<string>();
  return lists.flat().filter((fix) => (seen.has(fix.wrong) ? false : (seen.add(fix.wrong), true)));
}

function asPicked({ phrase, meaning, example, variations }: BankPhrase): Collocation {
  return { phrase, meaning, example, variations, picked: true };
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = findLesson(id);
  const level = useStore((s) => s.level);
  const targetBand = useStore((s) => s.targetBand);
  const addXp = useStore((s) => s.addXp);
  const completeLesson = useStore((s) => s.completeLesson);

  const [mode, setMode] = useState<LessonMode>('free');
  const [step, setStep] = useState<Step>('mode');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [earned, setEarned] = useState(0);
  // Each XP gain bumps the id so the floating "+10 XP" plays again.
  const [xpBurst, setXpBurst] = useState({ id: 0, amount: 0 });

  const [chosen, setChosen] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const [connector, setConnector] = useState<string | null>(null);
  const [combined, setCombined] = useState('');
  const [combineFb, setCombineFb] = useState<Correction | null>(null);
  const [recall, setRecall] = useState('');
  const [recallFb, setRecallFb] = useState<RecallFeedback | null>(null);
  // "Say it again": repeating the same answer builds fluency (4/3/2 studies). Optional, at most 3 tries.
  const [attempt, setAttempt] = useState(1);

  useEffect(() => () => void Speech.stop(), []);

  if (!found) {
    return (
      <Screen>
        <T kind="heading">Không tìm thấy bài học này.</T>
        <Button label="Về trang chính" onPress={() => router.replace('/')} />
      </Screen>
    );
  }
  const { lesson, unit } = found;
  const nextBand = nextStepBand(level, targetBand);
  const common = { lessonId: lesson.id, level, targetBand, nextBand };
  const steps: readonly Step[] = mode === 'chunks' ? CHUNK_STEPS : FREE_STEPS;
  const chosenItems = chosen
    .map((name) => unit.phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p));
  const extraPhrases = (feedback?.collocations ?? []).filter((c) => !chosen.includes(c.phrase));

  /** Everything this lesson teaches: phrases the learner chose, then phrases drawn from their own ideas. */
  const allPhrases = (): Collocation[] => [...chosenItems.map(asPicked), ...extraPhrases];
  /** The phrases the practice run works on: the chosen ones, or (freestyle) the ones from the answer. */
  const practised: Collocation[] = mode === 'chunks' ? chosenItems.map(asPicked) : (feedback?.collocations ?? []);

  const applies = (s: Step): boolean => {
    if (s === 'cue') return lesson.part === 2;
    if (s === 'drill') return practised.length > 0;
    if (s === 'phrases') return extraPhrases.length > 0;
    return true;
  };
  const nextAfter = (s: Step): Step => {
    const rest = steps.slice(steps.indexOf(s) + 1);
    return rest.find(applies) ?? 'done';
  };

  const go = (next: Step, xp = XP_PER_STEP) => {
    setError(null);
    if (xp > 0) {
      addXp(xp);
      setEarned((e) => e + xp);
      setXpBurst((b) => ({ id: b.id + 1, amount: xp }));
    }
    setStep(next);
  };
  const advance = (xp = XP_PER_STEP) => go(nextAfter(step), xp);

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

  const toggleChunk = (phrase: string) =>
    setChosen((prev) =>
      prev.includes(phrase) ? prev.filter((p) => p !== phrase) : prev.length < MAX_CHOSEN ? [...prev, phrase] : prev,
    );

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

  const submitAnswer = () =>
    run(async () => {
      const fb = await requestTurn({
        ...common,
        kind: 'answer',
        question: lesson.question,
        answer: answer.trim(),
        part: lesson.part,
        ...(lesson.bullets ? { bullets: lesson.bullets } : {}),
        ...(mode === 'chunks' ? { chosenPhrases: chosen } : {}),
      });
      setFeedback(fb);
      go('feedback');
    });

  const submitCombine = () =>
    run(async () => {
      if (!builder) return;
      setCombineFb(await requestTurn({ ...common, kind: 'combine', a: builder.a, b: builder.b, connector: link, attempt: combined.trim() }));
      go('builderFeedback');
    });

  const submitRecall = () =>
    run(async () => {
      const phrases = allPhrases()
        .map((c) => c.phrase)
        .slice(0, 6);
      setRecallFb(await requestTurn({ ...common, kind: 'recall', question: lesson.question, attempt: recall.trim(), phrases }));
      go('recallFeedback');
    });

  const finish = () => {
    if (!feedback) return;
    const note: Note = {
      lessonId: lesson.id,
      mode,
      date: dayKey(),
      question: lesson.question,
      targetBand,
      nextBand,
      source: feedback.source,
      natural: recallFb?.natural ?? feedback.natural,
      nextStep: recallFb?.nextStep ?? feedback.nextStep,
      target: recallFb?.target ?? feedback.target,
      collocations: allPhrases(),
      pattern: combineFb ? { connector: link, sentence: combineFb.natural } : null,
      fixes: uniqueFixes(feedback.fixes, combineFb?.fixes ?? [], recallFb?.fixes ?? []),
    };
    completeLesson(note);
    setEarned((e) => e + XP_LESSON_BONUS);
    feel('success');
    go('done', 0);
  };

  const progressAt = (s: Step, fraction = 0) => (Math.max(steps.indexOf(s), 0) + fraction) / (steps.length - 1);
  const frame = (body: ReactNode, footer: ReactNode, progress = progressAt(step)) => (
    <LessonFrame progress={progress} xp={xpBurst} error={error} footer={footer} header={step !== 'done'}>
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
        </>,
        null,
      );

    case 'pick':
      return frame(
        <>
          <T kind="heading">Chọn 1–{MAX_CHOSEN} cụm bạn muốn luyện</T>
          <T kind="small" color="textSecondary">
            Ít mà nhớ chắc thì tốt hơn. Bạn sẽ luyện qua vài trò chơi ngắn trước khi trả lời.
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
          key={`${mode}:${practised.map((c) => c.phrase).join('|')}`}
          items={drillItems(practised, unit.phrases)}
          pool={unit.phrases.map(toDrillItem)}
          frame={(fraction, body, footer) => frame(body, footer, progressAt('drill', fraction))}
          onDone={(missedNow) => {
            setMissed(missedNow);
            advance(XP_PER_STEP * 2);
          }}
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
            lines={lesson.part === 2 ? 6 : mode === 'chunks' ? 3 : 4}
          />
          <QuestionHelp lesson={lesson} phrases={unit.phrases} band={targetBand} />
        </>,
        <>
          <Button label="Gửi để chữa bài" onPress={submitAnswer} disabled={!answer.trim()} loading={busy} />
          {mode === 'chunks' ? <Button label="Đổi cụm khác" variant="ghost" onPress={() => go('pick', 0)} /> : null}
        </>,
      );

    case 'feedback':
      return frame(
        feedback ? (
          <>
            <Row style={styles.heroRow}>
              <Mascot mood="happy" size={48} />
              <T kind="heading" style={styles.flex}>
                Bài của bạn, tốt hơn một chút
              </T>
            </Row>
            <Versions
              yours={answer.trim()}
              correction={feedback}
              nextBand={nextBand}
              band={targetBand}
              report={{ lessonId: lesson.id, kind: 'answer' }}
            />
          </>
        ) : null,
        <Button label="Xem điểm cần nhớ" onPress={() => advance(0)} />,
      );

    case 'tips':
      return frame(
        feedback ? (
          <>
            <T kind="heading">Điểm cần nhớ</T>
            <FrameCheck parts={checkFrame(answer, lesson.part, level)} />
            {feedback.fixes.length > 0 ? (
              <FixList fixes={feedback.fixes} />
            ) : (
              <T kind="small" color="textSecondary">
                {feedback.source === 'sample'
                  ? 'Khi bật AI, phần này sẽ chỉ ra tối đa 2 lỗi trong câu của bạn.'
                  : 'Không có lỗi lớn nào lần này. Giỏi lắm!'}
              </T>
            )}
            {mode === 'chunks' ? <ChosenUsage chosen={chosenItems} text={answer} /> : null}
          </>
        ) : null,
        <Button label={LEADS_TO[nextAfter('tips')] ?? 'Tiếp tục'} onPress={() => advance()} />,
      );

    case 'phrases':
      return frame(
        <>
          <T kind="heading">Thêm cụm từ ý riêng của bạn</T>
          <T kind="small" color="textSecondary">
            Mỗi cụm nâng cấp một ý bạn vừa nói, nên sẽ dễ nhớ hơn. Các cụm này cũng vào sổ tay và tab Ôn tập.
          </T>
          {extraPhrases.map((c, i) => (
            <PhraseCard key={c.phrase} item={c} startOpen={i === 0} />
          ))}
        </>,
        <Button label="Sang bước ghép câu" onPress={() => advance()} />,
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
          <Button label="Bỏ qua" variant="ghost" onPress={() => go('recall', 0)} />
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
        <Button label="Sang bước nói lại" onPress={() => go('recall')} />,
      );

    case 'recall': {
      const phrases = allPhrases();
      return frame(
        <>
          <Tag label={attempt > 1 ? `Nói lại · lần ${attempt}/3` : 'Nói lại, không nhìn bài'} tone="success" />
          <T kind="heading">{lesson.question}</T>
          <T kind="small" color="textSecondary">
            {attempt > 1 ? 'Nói trôi hơn một chút, thử thêm một cụm.' : 'Trả lời lại, dùng lại vài cụm vừa luyện.'}
          </T>
          <ChunkChecklist phrases={phrases.map((c) => c.phrase)} text={recall} />
          <AnswerInput value={recall} onChange={setRecall} placeholder="I think…" lines={3} />
          <HelpLink label="Quên nghĩa? Xem lại" title="Các cụm vừa luyện">
            {phrases.map((c) => (
              <T key={c.phrase}>
                <T kind="bodyBold">{c.phrase}</T>
                {`: ${c.meaning}`}
              </T>
            ))}
          </HelpLink>
        </>,
        <>
          <Button label="Kiểm tra bài nói" onPress={submitRecall} disabled={!recall.trim()} loading={busy} />
          <Button label="Để lần sau, kết thúc bài" variant="ghost" onPress={finish} />
        </>,
      );
    }

    case 'recallFeedback':
      return frame(
        recallFb ? (
          <>
            <T kind="heading">
              Bạn dùng lại được {recallFb.usedPhrases.length}/{allPhrases().length} cụm
            </T>
            <Versions
              yours={recall.trim()}
              correction={recallFb}
              nextBand={nextBand}
              band={targetBand}
              report={{ lessonId: lesson.id, kind: 'recall' }}
            />
          </>
        ) : null,
        <>
          <Button label="Hoàn thành bài" onPress={finish} />
          {attempt < 3 ? (
            <Button
              label={`Nói lại lần nữa (lần ${attempt + 1}/3)`}
              variant="ghost"
              onPress={() => {
                setRecall('');
                setAttempt(attempt + 1);
                go('recall', 0);
              }}
            />
          ) : null}
        </>,
      );

    case 'done': {
      const fixes = feedback ? uniqueFixes(feedback.fixes, combineFb?.fixes ?? [], recallFb?.fixes ?? []) : [];
      return frame(
        feedback ? (
          <>
            <Confetti />
            <View style={styles.done}>
              <Mascot mood="cheer" size={96} />
              <Animated.View entering={ZoomIn.springify().damping(12)}>
                <T kind="title">Xong một bài rồi!</T>
              </Animated.View>
            </View>
            <Animated.View entering={FadeInUp.delay(150).springify().damping(16)} style={styles.statRow}>
              <Card style={styles.statCard}>
                <Icon name="star-four-points" color="primary" />
                <CountUp value={earned} />
                <T kind="small" color="textSecondary">
                  XP bài này
                </T>
              </Card>
              <Card style={styles.statCard}>
                <Icon name="water" color="aqua" />
                <T kind="title" color="primary">
                  {allPhrases().length}
                </T>
                <T kind="small" color="textSecondary">
                  cụm vào sổ tay
                </T>
              </Card>
            </Animated.View>
            <Animated.View entering={FadeInUp.delay(300).springify().damping(16)}>
              <Card>
                <T kind="caption" color="textSecondary">
                  Bạn vừa lưu vào sổ tay
                </T>
                {chosenItems.length > 0 ? <SavedLine icon="puzzle" text={`${chosenItems.length} cụm bạn chọn để luyện`} /> : null}
                {(mode === 'chunks' ? extraPhrases : feedback.collocations).length > 0 ? (
                  <SavedLine icon="pin" text={`${(mode === 'chunks' ? extraPhrases : feedback.collocations).length} cụm rút ra từ ý của bạn`} />
                ) : null}
                {combineFb ? <SavedLine icon="link-variant" text={`1 mẫu câu ghép với “${link}”`} /> : null}
                {fixes.length > 0 ? <SavedLine icon="alert-circle-outline" text={`${fixes.length} điểm cần nhớ (lỗi của bạn)`} /> : null}
                <SavedLine
                  icon="account-voice"
                  text={
                    feedback.source === 'sample'
                      ? 'Bài mẫu để so sánh với câu của bạn'
                      : `Bài nói bản tự nhiên và bản band ${formatBand(targetBand)}`
                  }
                />
              </Card>
            </Animated.View>
            <T kind="small" color="textSecondary">
              {missed.length > 0
                ? `Cụm cần ôn thêm: ${missed.join(', ')}. Tab Ôn tập sẽ nhắc lại, đúng lúc bạn sắp quên.`
                : 'Các cụm và lỗi này sẽ quay lại ở tab Ôn tập, đúng lúc bạn sắp quên.'}
            </T>
          </>
        ) : null,
        <>
          <Button label="Về hành trình" onPress={() => router.dismissTo('/')} />
          <Button label="Xem sổ tay" variant="ghost" onPress={() => router.dismissTo('/notes')} />
        </>,
      );
    }
  }
}

function SavedLine({ icon, text }: { icon: IconName; text: string }) {
  return (
    <Row>
      <Icon name={icon} size="sm" color="primary" />
      <T style={styles.flex}>{text}</T>
    </Row>
  );
}

/** After the first answer in chunks mode: which chosen phrases made it in, with an example for the rest. */
function ChosenUsage({ chosen, text }: { chosen: BankPhrase[]; text: string }) {
  return (
    <Card>
      <T kind="caption" color="textSecondary">
        Cụm bạn chọn trong câu trả lời
      </T>
      {chosen.map((item) =>
        usesPhrase(text, item.phrase) ? (
          <T key={item.phrase} color="success">
            ✓ {item.phrase}
          </T>
        ) : (
          <View key={item.phrase} style={{ gap: Spacing.half }}>
            <T>○ {item.phrase}</T>
            <T kind="small" color="textSecondary">
              Chưa dùng. Ví dụ: “{item.example}” Thử lại ở bước nói lại nhé.
            </T>
          </View>
        ),
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between', alignItems: 'flex-start' },
  wrap: { flexWrap: 'wrap' },
  gapTop: { paddingTop: Spacing.two },
  done: { alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.three },
  heroRow: { alignItems: 'center', gap: Spacing.three },
  statRow: { flexDirection: 'row', gap: Spacing.three },
  statCard: { flex: 1, alignItems: 'center', gap: Spacing.half },
});
