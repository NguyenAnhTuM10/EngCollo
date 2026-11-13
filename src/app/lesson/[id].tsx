import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import {
  AnswerInput,
  ChunkChecklist,
  ChunkPicker,
  CueCard,
  FixList,
  FrameCheck,
  Hint,
  MAX_CHOSEN,
  ModeChoice,
  PhraseCard,
  QuestionHelp,
  QuizCard,
  SpeakButton,
  Versions,
} from '@/components/lesson';
import { Confetti, CountUp, Mascot, XpBurst } from '@/components/fun';
import { Button, Card, Icon, ProgressBar, Row, Screen, T, Tag, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { findLesson } from '@/data/lessons';
import { requestTurn } from '@/services/feedback';
import { feel } from '@/lib/motion';
import { checkFrame, dayKey, formatBand, nextStepBand, XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { quizFrom, usesPhrase } from '@/lib/offline';
import { useStore } from '@/lib/store';
import type {
  AnswerFeedback,
  BankPhrase,
  Collocation,
  Correction,
  Fix,
  LessonMode,
  Note,
  RecallFeedback,
} from '@/lib/types';

// Freestyle: answer first, then learn phrases drawn from your own ideas.
const FREE_STEPS = ['mode', 'question', 'feedback', 'phrases', 'quiz', 'builder', 'builderFeedback', 'recall', 'recallFeedback', 'done'] as const;
// Chunks: choose phrases, get to know them, then answer in your own words using them.
const CHUNK_STEPS = ['mode', 'pick', 'learn', 'question', 'feedback', 'phrases', 'builder', 'builderFeedback', 'recall', 'recallFeedback', 'done'] as const;
type Step = (typeof FREE_STEPS)[number] | (typeof CHUNK_STEPS)[number];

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
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [quizDone, setQuizDone] = useState(false);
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

  /** Everything this lesson teaches: phrases the learner chose, then phrases drawn from their own ideas. */
  const allPhrases = (): Collocation[] => [
    ...chosenItems.map(asPicked),
    ...(feedback?.collocations ?? []).filter((c) => !chosen.includes(c.phrase)),
  ];

  const go = (next: Step, xp = XP_PER_STEP) => {
    setError(null);
    if (xp > 0) {
      addXp(xp);
      setEarned((e) => e + xp);
      setXpBurst((b) => ({ id: b.id + 1, amount: xp }));
    }
    setStep(next);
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
    go(next === 'chunks' ? 'pick' : 'question', 0);
  };

  const toggleChunk = (phrase: string) =>
    setChosen((prev) =>
      prev.includes(phrase) ? prev.filter((p) => p !== phrase) : prev.length < MAX_CHOSEN ? [...prev, phrase] : prev,
    );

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
      if (!feedback) return;
      const { a, b, connector } = feedback.builder;
      setCombineFb(await requestTurn({ ...common, kind: 'combine', a, b, connector, attempt: combined.trim() }));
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
      pattern: combineFb ? { connector: feedback.builder.connector, sentence: combineFb.natural } : null,
      fixes: uniqueFixes(feedback.fixes, combineFb?.fixes ?? [], recallFb?.fixes ?? []),
    };
    completeLesson(note);
    setEarned((e) => e + XP_LESSON_BONUS);
    feel('success');
    go('done', 0);
  };

  const questionHeader = (
    <>
      <Row>
        <Tag label={`${unit.title} · Part ${lesson.part}${lesson.part === 2 ? ' · Cue card' : ''}`} />
      </Row>
      <T kind="title">{lesson.question}</T>
      <Row style={styles.between}>
        <T color="textSecondary" style={styles.flex}>
          {lesson.questionVi}
        </T>
        <SpeakButton text={lesson.question} label="Nghe câu hỏi" />
      </Row>
    </>
  );

  let body: ReactNode;
  let footer: ReactNode;

  switch (step) {
    case 'mode':
      body = (
        <>
          {questionHeader}
          <T kind="heading" style={styles.gapTop}>
            Bạn muốn luyện câu này theo cách nào?
          </T>
          <ModeChoice onPick={pickMode} />
          <T kind="small" color="textSecondary">
            Cách nào cũng kết thúc bằng câu trả lời của chính bạn, và đều được sửa thành bản tự nhiên.
          </T>
        </>
      );
      footer = null;
      break;

    case 'pick':
      body = (
        <>
          <T kind="heading">Chọn 1–{MAX_CHOSEN} cụm bạn muốn luyện</T>
          <T color="textSecondary">
            Chọn cụm bạn thấy hữu ích hoặc muốn dùng được. Không cần chọn hết, ít mà nhớ chắc thì tốt hơn.
          </T>
          <ChunkPicker phrases={unit.phrases} focus={lesson.focus} chosen={chosen} onToggle={toggleChunk} />
        </>
      );
      footer = (
        <>
          <Button
            label={chosen.length > 0 ? `Học ${chosen.length} cụm này` : 'Chọn ít nhất 1 cụm'}
            onPress={() => go('learn', 0)}
            disabled={chosen.length === 0}
          />
          <Button label="Thôi, mình tự nói theo ý mình" variant="ghost" onPress={() => pickMode('free')} />
        </>
      );
      break;

    case 'learn':
      body = (
        <>
          <T kind="heading">Làm quen nhanh</T>
          <T color="textSecondary">Đọc, nghe và thử điền từ. Sai cũng không sao, chỉ để bạn nhớ cụm này trông như thế nào.</T>
          {chosenItems.map((item) => (
            <View key={item.phrase} style={styles.learnBlock}>
              <PhraseCard item={asPicked(item)} startOpen />
              <QuizCard quiz={quizFrom(item)} onAnswered={() => undefined} />
            </View>
          ))}
        </>
      );
      footer = <Button label="Mình sẵn sàng trả lời" onPress={() => go('question')} />;
      break;

    case 'question':
      body = (
        <>
          {questionHeader}
          {lesson.bullets ? <CueCard bullets={lesson.bullets} level={level} /> : null}
          {mode === 'chunks' ? <ChunkChecklist phrases={chosen} text={answer} /> : null}
          <AnswerInput value={answer} onChange={setAnswer} placeholder={lesson.starter} lines={lesson.part === 2 ? 8 : 4} />
          <QuestionHelp lesson={lesson} phrases={unit.phrases} band={targetBand} />
          {lesson.part === 2 ? null : (
            <T kind="small" color="textSecondary">
              Trả lời 2–3 câu bằng vốn tiếng Anh hiện tại là đủ, chưa cần từ khó.
            </T>
          )}
        </>
      );
      footer = (
        <>
          <Button label="Gửi để chữa bài" onPress={submitAnswer} disabled={!answer.trim()} loading={busy} />
          {mode === 'chunks' ? <Button label="Đổi cụm khác" variant="ghost" onPress={() => go('pick', 0)} /> : null}
        </>
      );
      break;

    case 'feedback':
      body = feedback ? (
        <>
          <Row style={styles.heroRow}>
            <Mascot mood="happy" size={56} />
            <T kind="heading" style={styles.flex}>
              Bài của bạn, tốt hơn một chút
            </T>
          </Row>
          <Versions yours={answer.trim()} correction={feedback} nextBand={nextBand} band={targetBand} report={{ lessonId: lesson.id, kind: 'answer' }} />
          <FrameCheck parts={checkFrame(answer, lesson.part, level)} />
          {mode === 'chunks' ? <ChosenUsage chosen={chosenItems} text={answer} /> : null}
        </>
      ) : null;
      footer =
        feedback && feedback.collocations.length > 0 ? (
          <Button label="Xem cụm từ từ ý của bạn" onPress={() => go('phrases')} />
        ) : (
          <Button label="Sang bước ghép câu" onPress={() => go('builder')} />
        );
      break;

    case 'phrases':
      body = feedback ? (
        <>
          <T kind="heading">
            {mode === 'chunks' ? 'Thêm cụm từ từ ý riêng của bạn' : `${feedback.collocations.length} cụm đáng giữ lại`}
          </T>
          <T color="textSecondary">
            {feedback.collocations.some((c) => c.fromYou)
              ? 'Mỗi cụm nâng cấp một ý bạn vừa nói. Vì là ý của bạn nên sẽ dễ nhớ hơn. Bấm để xem nghĩa và cách nói khác.'
              : 'Bài của bạn khá ngắn nên đây là cụm gợi ý thêm cho câu hỏi này. Bấm để xem cách dùng.'}
          </T>
          {feedback.collocations.map((c, i) => (
            <PhraseCard key={c.phrase} item={c} startOpen={i === 0} />
          ))}
        </>
      ) : null;
      footer =
        mode === 'chunks' ? (
          <Button label="Sang bước ghép câu" onPress={() => go('builder')} />
        ) : (
          <Button label="Thử nhớ nhanh" onPress={() => go('quiz')} />
        );
      break;

    case 'quiz':
      body = feedback ? (
        <>
          <T kind="heading">Chọn từ phù hợp</T>
          <QuizCard quiz={feedback.quiz} onAnswered={() => setQuizDone(true)} />
        </>
      ) : null;
      footer = (
        <>
          <Button label="Tiếp tục" onPress={() => go('builder')} disabled={!quizDone} />
          {quizDone ? null : <Button label="Bỏ qua" variant="ghost" onPress={() => go('builder', 0)} />}
        </>
      );
      break;

    case 'builder':
      body = feedback ? (
        <>
          <T kind="heading">Ghép hai câu thành một</T>
          <Card>
            <T>1. {feedback.builder.a}</T>
            <T>2. {feedback.builder.b}</T>
            <Row>
              <T color="textSecondary">Nối bằng</T>
              <Tag label={feedback.builder.connector} />
            </Row>
          </Card>
          <AnswerInput value={combined} onChange={setCombined} placeholder="Viết câu ghép của bạn…" lines={2} />
          <Hint label="Xem gợi ý cấu trúc" lines={[feedback.builder.hint]} />
        </>
      ) : null;
      footer = (
        <>
          <Button label="Kiểm tra câu của mình" onPress={submitCombine} disabled={!combined.trim()} loading={busy} />
          <Button label="Bỏ qua" variant="ghost" onPress={() => go('recall', 0)} />
        </>
      );
      break;

    case 'builderFeedback':
      body = combineFb ? (
        <>
          <T kind="heading">Câu ghép của bạn</T>
          <Versions yours={combined.trim()} correction={combineFb} nextBand={nextBand} band={targetBand} report={{ lessonId: lesson.id, kind: 'combine' }} />
        </>
      ) : null;
      footer = <Button label="Sang bước nói lại" onPress={() => go('recall')} />;
      break;

    case 'recall': {
      const phrases = allPhrases();
      body = (
        <>
          <Tag label={attempt > 1 ? `Nói lại · lần ${attempt}/3` : 'Nói lại, không nhìn bài'} tone="success" />
          <T kind="title">{lesson.question}</T>
          <T color="textSecondary">
            {attempt > 1
              ? 'Cùng câu hỏi, nói lại trôi hơn một chút và thử thêm một cụm. Không cần hoàn hảo.'
              : 'Trả lời lại cả câu hỏi theo cách của bạn. Không cần giống bài sửa, chỉ cần thử dùng lại vài cụm vừa học.'}
          </T>
          <ChunkChecklist phrases={phrases.map((c) => c.phrase)} text={recall} />
          <AnswerInput value={recall} onChange={setRecall} placeholder="I think…" lines={5} />
          <Hint label="Quên nghĩa? Xem lại" lines={phrases.map((c) => `${c.phrase}: ${c.meaning}`)} />
        </>
      );
      footer = (
        <>
          <Button label="Kiểm tra bài nói" onPress={submitRecall} disabled={!recall.trim()} loading={busy} />
          <Button label="Để lần sau, kết thúc bài" variant="ghost" onPress={finish} />
        </>
      );
      break;
    }

    case 'recallFeedback':
      body = recallFb ? (
        <>
          <T kind="heading">
            Bạn dùng lại được {recallFb.usedPhrases.length}/{allPhrases().length} cụm
          </T>
          <Versions yours={recall.trim()} correction={recallFb} nextBand={nextBand} band={targetBand} report={{ lessonId: lesson.id, kind: 'recall' }} />
          <FrameCheck parts={checkFrame(recall, lesson.part, level)} />
        </>
      ) : null;
      footer = (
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
        </>
      );
      break;

    case 'done':
      body = feedback ? (
        <>
          <Confetti />
          <View style={styles.done}>
            <Mascot mood="cheer" size={110} />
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
            {feedback.collocations.length > 0 ? (
              <SavedLine icon="pin" text={`${feedback.collocations.length} cụm rút ra từ ý của bạn`} />
            ) : null}
            {combineFb ? <SavedLine icon="link-variant" text={`1 mẫu câu ghép với “${feedback.builder.connector}”`} /> : null}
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
          <FixList fixes={uniqueFixes(feedback.fixes, combineFb?.fixes ?? [], recallFb?.fixes ?? [])} />
          <T kind="small" color="textSecondary">
            Các cụm và lỗi này sẽ quay lại ở tab Ôn tập, đúng lúc bạn sắp quên.
          </T>
        </>
      ) : null;
      footer = (
        <>
          <Button label="Về lộ trình" onPress={() => router.replace('/')} />
          <Button label="Xem sổ tay" variant="ghost" onPress={() => router.replace('/notes')} />
        </>
      );
      break;
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        footer={
          error || footer ? (
            <>
              {error ? (
                <T kind="small" color="warning" accessibilityLiveRegion="polite">
                  {error}
                </T>
              ) : null}
              {footer}
            </>
          ) : undefined
        }>
        {step === 'done' ? null : (
          <Row>
            <Pressable accessibilityRole="button" accessibilityLabel="Thoát bài học" onPress={() => router.back()} hitSlop={12}>
              <T kind="heading" color="textSecondary">
                ✕
              </T>
            </Pressable>
            <View style={styles.flex}>
              <ProgressBar value={Math.max(steps.indexOf(step), 0) / (steps.length - 1)} />
              <XpBurst id={xpBurst.id} amount={xpBurst.amount} />
            </View>
          </Row>
        )}
        {body}
      </Screen>
    </KeyboardAvoidingView>
  );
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
  gapTop: { paddingTop: Spacing.two },
  learnBlock: { gap: Spacing.two },
  done: { alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.four },
  heroRow: { alignItems: 'center', gap: Spacing.three },
  statRow: { flexDirection: 'row', gap: Spacing.three },
  statCard: { flex: 1, alignItems: 'center', gap: Spacing.half },
});
