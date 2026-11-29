// "Luyện cụm": one exercise per screen, one big button at the bottom.
// Pick an answer → "Kiểm tra" → a banner slides up (right, or the right answer and a promise that
// the item comes back at the end) → "Tiếp tục". No hearts, no penalties; every hard step can be skipped.

import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  buildDrill,
  checkOwnSentence,
  highlight,
  sameWords,
  withRetry,
  type DrillItem,
  type Exercise,
} from '@/lib/drill';
import { feel, Springs } from '@/lib/motion';

import { FeedbackBanner } from './fun';
import { AnswerInput, speak } from './lesson';
import { getDrillMotion, StepStage, useStepMotion } from './step-motion';
import { Button, Card, Chip, Icon, Row, T, Tag, usePressScale } from './ui';

type Verdict = { good: boolean; title: string; lines: string[] };

/**
 * Runs a practice set and hands the lesson screen what to show: `frame` wraps the body and the
 * footer with the lesson header (progress counts finished exercises).
 */
export function DrillRun({
  items,
  pool,
  scene,
  build = buildDrill,
  frame,
  onDone,
}: {
  items: DrillItem[];
  pool: DrillItem[];
  /** Which exercises: the full 8-type run (default) or `buildUnderstand` for C-02 on the chunks path. */
  build?: (items: DrillItem[], pool: DrillItem[]) => Exercise[];
  /** Conversation lessons: the last exercise answers what someone says, instead of a free sentence. */
  scene?: { vi: string; line: string };
  frame: (fraction: number, body: ReactNode, footer: ReactNode) => ReactNode;
  /** Called after the last exercise with the phrases the learner missed at least once. */
  onDone: (missed: string[]) => void;
}) {
  const [run, setRun] = useState(() => build(items, pool));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [text, setText] = useState('');
  const [writeWith, setWriteWith] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const motion = useStepMotion(getDrillMotion(), index);

  const ex = run[index];
  if (!ex) return frame(1, null, <Button label="Tiếp tục" onPress={() => onDone(missed)} />);

  // The current exercise leaves first; the next one then arrives (see step-motion.tsx).
  const next = () =>
    motion.leave(() => {
      if (index + 1 >= run.length) return onDone(missed);
      setIndex(index + 1);
      setPicked(null);
      setPlaced([]);
      setText('');
      setVerdict(null);
    });

  const judge = (good: boolean, right: string[], wrong: string[]) => {
    if (!good) {
      setRun(withRetry(run, index));
      if ('item' in ex && !missed.includes(ex.item.phrase)) setMissed([...missed, ex.item.phrase]);
    }
    setVerdict(
      good
        ? { good, title: ex.again ? 'Nhớ ra rồi!' : 'Chính xác!', lines: right }
        : { good, title: 'Chưa đúng, không sao', lines: [...wrong, 'Câu này sẽ quay lại ở cuối để bạn thử lần nữa.'] },
    );
  };

  const check = () => {
    switch (ex.kind) {
      case 'meaning':
      case 'listen':
        return judge(picked === ex.answer, [`${ex.item.phrase}: ${ex.item.meaning}`], [`Đáp án: ${ex.item.phrase} (${ex.item.meaning})`]);
      case 'chunk':
        // Always hear the right phrase in its sentence, whatever was picked.
        speak(ex.item.example);
        return judge(picked === ex.answer, [ex.item.example], [`Đáp án: ${ex.item.phrase}`, ex.item.example]);
      case 'gap':
        // Show and say the whole phrase, so the right pairing is what stays in memory.
        speak(ex.item.phrase);
        return judge(picked === ex.quiz.answerIndex, [`Cả cụm: ${ex.item.phrase}`, ex.quiz.explain], [`Cả cụm: ${ex.item.phrase}`, ex.quiz.explain]);
      case 'order': {
        const good = sameWords(
          placed.map((i) => ex.tiles[i]),
          ex.answer,
        );
        if (good) speak(ex.item.example);
        return judge(good, [ex.item.example], [`Câu đúng: ${ex.item.example}`]);
      }
      case 'write': {
        const chosen = ex.items[writeWith];
        const { used, longEnough } = checkOwnSentence(text, ex.items.map((i) => i.phrase));
        if (used && longEnough) {
          const item = ex.items.find((i) => i.phrase === used) ?? chosen;
          return setVerdict({ good: true, title: 'Câu của chính bạn!', lines: [`Bạn đã dùng “${used}”.`, `So với câu mẫu: ${item.example}`] });
        }
        return setVerdict({
          good: false,
          title: 'Gần được rồi',
          lines: [used ? 'Viết thành một câu đầy đủ (ít nhất 4 từ) nhé.' : `Câu chưa có cụm “${chosen.phrase}”. Thêm cụm vào câu nhé.`],
        });
      }
      default:
        return undefined;
    }
  };

  const ready =
    ex.kind === 'order' ? placed.length > 0 : ex.kind === 'write' ? text.trim().length > 0 : picked !== null;

  let body: ReactNode;
  switch (ex.kind) {
    case 'intro':
      body = <Intro item={ex.item} />;
      break;
    case 'meaning':
      body = (
        <>
          <Prompt label="Cụm nào có nghĩa là" again={ex.again} />
          <Card tone="primarySoft">
            <T kind="heading">{ex.item.meaning}</T>
          </Card>
          <Options options={ex.options} picked={picked} answer={verdict ? ex.answer : null} onPick={setPicked} locked={Boolean(verdict)} />
        </>
      );
      break;
    case 'listen':
      body = (
        <>
          <Prompt label="Nghe và chọn cụm bạn nghe được" again={ex.again} />
          <Listen text={ex.item.phrase} />
          <Options options={ex.options} picked={picked} answer={verdict ? ex.answer : null} onPick={setPicked} locked={Boolean(verdict)} />
        </>
      );
      break;
    case 'chunk':
      body = (
        <>
          <Prompt label="Chọn cụm hợp với chỗ trống" again={ex.again} />
          <Card>
            <GapSentence sentence={ex.sentence} filled={picked === null ? null : ex.options[picked]} />
          </Card>
          <Options options={ex.options} picked={picked} answer={verdict ? ex.answer : null} onPick={setPicked} locked={Boolean(verdict)} />
        </>
      );
      break;
    case 'gap':
      body = (
        <>
          <Prompt label="Điền từ còn thiếu trong cụm" again={ex.again} />
          <Card>
            <GapSentence sentence={ex.quiz.sentence} filled={picked === null ? null : ex.quiz.options[picked]} />
          </Card>
          <Options
            options={ex.quiz.options}
            picked={picked}
            answer={verdict ? ex.quiz.answerIndex : null}
            onPick={setPicked}
            locked={Boolean(verdict)}
          />
        </>
      );
      break;
    case 'order':
      body = (
        <>
          <Prompt label="Xếp thành câu đúng" again={ex.again} />
          <Row style={styles.wrap}>
            <Tag label={ex.item.phrase} />
            <T kind="small" color="textSecondary">
              {ex.item.meaning}
            </T>
          </Row>
          <Tiles
            tiles={ex.tiles}
            placed={placed}
            locked={Boolean(verdict)}
            onPlace={(i) => setPlaced([...placed, i])}
            onRemove={(i) => setPlaced(placed.filter((p) => p !== i))}
          />
        </>
      );
      break;
    case 'match':
      body = (
        <>
          <Prompt label="Ghép cụm với nghĩa của nó" />
          <Match pairs={ex.pairs} meanings={ex.meanings} onDone={() => setVerdict({ good: true, title: 'Ghép đúng hết!', lines: [] })} />
        </>
      );
      break;
    case 'write': {
      const chosen = ex.items[writeWith] ?? ex.items[0];
      body = (
        <>
          <Prompt label="Đến lượt bạn" />
          {scene ? <SceneCard scene={scene} /> : null}
          {/* Once checked, the footer holds a banner plus two buttons: the instruction makes room for them. */}
          {verdict ? null : <T kind={scene ? 'bodyBold' : 'heading'}>{scene ? 'Trả lời bằng một cụm vừa học' : 'Đặt một câu về chính bạn với cụm này'}</T>}
          {ex.items.length > 1 ? (
            <Row style={styles.wrap}>
              {ex.items.map((item, i) => (
                <Chip key={item.phrase} label={item.phrase} active={i === writeWith} onPress={() => setWriteWith(i)} />
              ))}
            </Row>
          ) : (
            <Tag label={chosen.phrase} />
          )}
          {verdict ? null : (
            <T kind="small" color="textSecondary">
              {chosen.meaning}. Nói hoặc gõ, câu ngắn cũng được.
            </T>
          )}
          <AnswerInput value={text} onChange={setText} placeholder={scene ? `… ${chosen.phrase} …` : `I… ${chosen.phrase}…`} lines={scene ? 2 : 3} />
        </>
      );
      break;
    }
  }

  let footer: ReactNode;
  if (ex.kind === 'intro') {
    footer = <Button label="Tiếp tục" onPress={next} />;
  } else if (verdict) {
    const retryWrite = ex.kind === 'write' && !verdict.good;
    footer = (
      <>
        <FeedbackBanner good={verdict.good} title={verdict.title} compact>
          {verdict.lines.map((line) => (
            <T key={line} kind="small" color={verdict.good ? 'success' : 'warning'}>
              {line}
            </T>
          ))}
        </FeedbackBanner>
        {retryWrite ? (
          <>
            <Button label="Sửa lại câu" onPress={() => setVerdict(null)} />
            <Button label="Bỏ qua" variant="ghost" onPress={next} />
          </>
        ) : (
          <Button label="Tiếp tục" variant={verdict.good ? 'success' : 'primary'} onPress={next} />
        )}
      </>
    );
  } else if (ex.kind === 'match') {
    footer = null;
  } else {
    footer = (
      <>
        <Button label="Kiểm tra" onPress={check} disabled={!ready} />
        {ex.kind === 'listen' ? <Button label="Không nghe được lúc này" variant="ghost" onPress={next} /> : null}
        {ex.kind === 'write' ? <Button label="Bỏ qua" variant="ghost" onPress={next} /> : null}
      </>
    );
  }

  return frame((index + (verdict ? 1 : 0)) / run.length, <StepStage motion={motion}>{body}</StepStage>, footer);
}

/** Someone speaks to the learner: the situation in Vietnamese, their line in English (read aloud once). */
function SceneCard({ scene }: { scene: { vi: string; line: string } }) {
  useEffect(() => {
    speak(scene.line);
  }, [scene.line]);
  return (
    <Card tone="primarySoft">
      <T kind="small" color="textSecondary">
        {scene.vi}
      </T>
      <Row style={styles.between}>
        <T kind="bodyBold" style={styles.flex}>
          “{scene.line}”
        </T>
        <Pressable accessibilityRole="button" accessibilityLabel={`Nghe: ${scene.line}`} onPress={() => speak(scene.line)} hitSlop={12}>
          <Icon name="volume-high" color="primary" />
        </Pressable>
      </Row>
    </Card>
  );
}

function Prompt({ label, again }: { label: string; again?: boolean }) {
  return (
    <Row style={styles.between}>
      <T kind="heading">{label}</T>
      {again ? <Tag label="Thử lại" tone="warning" /> : null}
    </Row>
  );
}

function Intro({ item }: { item: DrillItem }) {
  const theme = useTheme();
  return (
    <>
      <Tag label="Cụm mới" tone="success" />
      {item.fromYou ? (
        <T kind="small" color="textSecondary">
          Từ ý của bạn: “{item.fromYou}” → thử nói:
        </T>
      ) : null}
      <Card>
        <Row style={styles.between}>
          <T kind="title" color="primary" style={styles.flex}>
            {item.phrase}
          </T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Nghe: ${item.phrase}`}
            onPress={() => speak(item.phrase)}
            hitSlop={8}
            style={[styles.round, { backgroundColor: theme.primarySoft }]}>
            <Icon name="volume-high" color="primary" />
          </Pressable>
        </Row>
        <T>{item.meaning}</T>
      </Card>
      <Card tone="backgroundElement">
        <Row style={styles.between}>
          <T kind="caption" color="textSecondary">
            Ví dụ
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel={`Nghe câu ví dụ: ${item.example}`} onPress={() => speak(item.example)} hitSlop={12}>
            <Icon name="volume-high" size="sm" color="primary" />
          </Pressable>
        </Row>
        <T>
          {highlight(item.example, item.phrase).map((part, i) => (
            <T key={i} kind={part.strong ? 'bodyBold' : 'body'} color={part.strong ? 'primary' : 'text'}>
              {part.text}
            </T>
          ))}
        </T>
      </Card>
      <T kind="small" color="textSecondary">
        Nghe, đọc to một lần rồi bấm Tiếp tục. Ngay sau đây bạn sẽ thử nhớ lại cụm này.
      </T>
    </>
  );
}

/** Big play button; plays once when the exercise opens, and a slow version on demand. */
function Listen({ text }: { text: string }) {
  const theme = useTheme();
  useEffect(() => {
    speak(text);
  }, [text]);
  return (
    <Row style={styles.listen}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nghe lại"
        onPress={() => speak(text)}
        style={({ pressed }) => [styles.bigRound, { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 }]}>
        <Icon name="volume-high" size="xl" color="onAccent" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nghe chậm"
        onPress={() => speak(text, 0.5)}
        style={({ pressed }) => [styles.round, { backgroundColor: theme.primarySoft, opacity: pressed ? 0.85 : 1 }]}>
        <Icon name="tortoise" color="primary" />
      </Pressable>
    </Row>
  );
}

function GapSentence({ sentence, filled }: { sentence: string; filled: string | null }) {
  const theme = useTheme();
  const [before, after = ''] = sentence.split('____');
  return (
    <T kind="heading">
      {before}
      <T kind="heading" color={filled ? 'primary' : 'textSecondary'} style={[styles.blank, { borderBottomColor: theme.primary }]}>
        {filled ?? ' ______ '}
      </T>
      {after}
    </T>
  );
}

type OptionState = 'idle' | 'selected' | 'right' | 'wrong';

function Options({
  options,
  picked,
  answer,
  onPick,
  locked,
}: {
  options: string[];
  picked: number | null;
  /** Shown after checking: the right option turns green. */
  answer: number | null;
  onPick: (index: number) => void;
  locked: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.options}>
      {options.map((option, i) => {
        const state: OptionState =
          answer !== null && i === answer ? 'right' : answer !== null && i === picked ? 'wrong' : i === picked ? 'selected' : 'idle';
        return <Option key={option} label={option} state={state} disabled={locked} onPress={() => onPick(i)} />;
      })}
    </View>
  );
}

/** A choice that springs when pressed, pops when right and gives a small head-shake when wrong. */
function Option({ label, state, disabled, onPress }: { label: string; state: OptionState; disabled: boolean; onPress: () => void }) {
  const theme = useTheme();
  const press = usePressScale(!disabled);
  const x = useSharedValue(0);
  const pop = useSharedValue(1);

  useEffect(() => {
    if (state === 'wrong') {
      x.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 70 }), withTiming(-5, { duration: 60 }), withTiming(0, { duration: 60 })));
    } else if (state === 'right') {
      pop.set(withSequence(withTiming(1.05, { duration: 120 }), withSpring(1, Springs.pop)));
    }
  }, [pop, state, x]);

  const motion = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scale: pop.value }] }));
  const look = {
    idle: { bg: theme.card, border: theme.border, color: 'text' as const },
    selected: { bg: theme.primarySoft, border: theme.primary, color: 'primary' as const },
    right: { bg: theme.successSoft, border: theme.success, color: 'success' as const },
    wrong: { bg: theme.warningSoft, border: theme.warning, color: 'warning' as const },
  }[state];

  return (
    <Animated.View style={[motion, press.style]}>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: state !== 'idle', disabled }}
        disabled={disabled}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          feel('select');
          onPress();
        }}
        style={[styles.option, { backgroundColor: look.bg, borderColor: look.border }]}>
        <Row style={styles.between}>
          <T kind="bodyBold" color={look.color} style={styles.flex}>
            {label}
          </T>
          {state === 'right' ? <Icon name="check-circle" color="success" /> : null}
          {state === 'wrong' ? <Icon name="close-circle-outline" color="warning" /> : null}
        </Row>
      </Pressable>
    </Animated.View>
  );
}

/** Word tiles: tap to put a word in the answer line, tap it there to send it back. No dragging needed. */
export function Tiles({
  tiles,
  placed,
  locked,
  onPlace,
  onRemove,
}: {
  tiles: string[];
  placed: number[];
  locked: boolean;
  onPlace: (index: number) => void;
  onRemove: (index: number) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.tilesArea}>
      <View
        accessibilityLabel="Câu bạn đang xếp"
        style={[styles.answerLine, { borderBottomColor: theme.border, borderTopColor: theme.border }]}>
        {placed.map((i) => (
          <Tile key={i} label={tiles[i]} disabled={locked} onPress={() => onRemove(i)} hint="Bấm để bỏ từ này ra" />
        ))}
      </View>
      <View style={styles.bank}>
        {tiles.map((word, i) =>
          placed.includes(i) ? (
            <View key={i} style={[styles.tile, styles.tileGhost, { backgroundColor: theme.backgroundSelected, borderColor: 'transparent' }]}>
              <T kind="bodyBold" style={styles.invisible}>
                {word}
              </T>
            </View>
          ) : (
            <Tile key={i} label={word} disabled={locked} onPress={() => onPlace(i)} hint="Bấm để thêm vào câu" />
          ),
        )}
      </View>
    </View>
  );
}

function Tile({ label, disabled, onPress, hint }: { label: string; disabled: boolean; onPress: () => void; hint: string }) {
  const theme = useTheme();
  const press = usePressScale(!disabled);
  return (
    <Animated.View style={press.style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        disabled={disabled}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          feel('select');
          onPress();
        }}
        style={[styles.tile, { backgroundColor: theme.card, borderColor: theme.border, borderBottomColor: theme.backgroundSelected }]}>
        <T kind="bodyBold">{label}</T>
      </Pressable>
    </Animated.View>
  );
}

/** Two columns: tap a phrase and a meaning (either order). Right pairs turn green; wrong ones shake back. */
function Match({ pairs, meanings, onDone }: { pairs: { phrase: string; meaning: string }[]; meanings: string[]; onDone: () => void }) {
  const [left, setLeft] = useState<string | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [miss, setMiss] = useState(0);

  const tryPair = (phrase: string | null, meaning: string | null) => {
    if (!phrase || !meaning) return;
    const ok = pairs.some((p) => p.phrase === phrase && p.meaning === meaning);
    setLeft(null);
    setRight(null);
    if (ok) {
      feel('success');
      const now = [...done, phrase];
      setDone(now);
      if (now.length === pairs.length) onDone();
    } else {
      feel('warning');
      setMiss(miss + 1);
    }
  };

  const meaningDone = (m: string) => pairs.some((p) => p.meaning === m && done.includes(p.phrase));

  return (
    <View style={styles.matchGrid}>
      <View style={styles.matchCol}>
        {pairs.map((p) => (
          <MatchCell
            key={p.phrase}
            label={p.phrase}
            english
            state={done.includes(p.phrase) ? 'right' : left === p.phrase ? 'selected' : 'idle'}
            shake={miss}
            onPress={() => {
              if (right) tryPair(p.phrase, right);
              else setLeft(left === p.phrase ? null : p.phrase);
            }}
          />
        ))}
      </View>
      <View style={styles.matchCol}>
        {meanings.map((m) => (
          <MatchCell
            key={m}
            label={m}
            state={meaningDone(m) ? 'right' : right === m ? 'selected' : 'idle'}
            shake={miss}
            onPress={() => {
              if (left) tryPair(left, m);
              else setRight(right === m ? null : m);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function MatchCell({
  label,
  state,
  english,
  shake,
  onPress,
}: {
  label: string;
  state: 'idle' | 'selected' | 'right';
  english?: boolean;
  shake: number;
  onPress: () => void;
}) {
  const theme = useTheme();
  const press = usePressScale(state !== 'right');
  const x = useSharedValue(0);
  useEffect(() => {
    if (shake > 0) x.set(withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 70 }), withTiming(0, { duration: 60 })));
  }, [shake, x]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const look = {
    idle: { bg: theme.card, border: theme.border, color: 'text' as const },
    selected: { bg: theme.primarySoft, border: theme.primary, color: 'primary' as const },
    right: { bg: theme.successSoft, border: theme.successSoft, color: 'success' as const },
  }[state];
  return (
    <Animated.View style={[press.style, state === 'idle' ? motion : null]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: state === 'selected', disabled: state === 'right' }}
        disabled={state === 'right'}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          feel('select');
          onPress();
        }}
        style={[styles.cell, { backgroundColor: look.bg, borderColor: look.border, opacity: state === 'right' ? 0.75 : 1 }]}>
        <T kind={english ? 'bodyBold' : 'small'} color={look.color} style={styles.center}>
          {label}
        </T>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap' },
  center: { textAlign: 'center' },
  invisible: { opacity: 0 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  bigRound: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  listen: { justifyContent: 'center', alignItems: 'flex-end', gap: Spacing.three, paddingVertical: Spacing.two },
  blank: { borderBottomWidth: 2 },
  options: { gap: Spacing.two },
  option: { borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.three, minHeight: 56, justifyContent: 'center' },
  tilesArea: { gap: Spacing.four },
  answerLine: {
    minHeight: 112,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, justifyContent: 'center' },
  tile: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    justifyContent: 'center',
  },
  tileGhost: { borderBottomWidth: 1.5 },
  matchGrid: { flexDirection: 'row', gap: Spacing.two },
  matchCol: { flex: 1, gap: Spacing.two },
  cell: { minHeight: 64, borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.two, justifyContent: 'center' },
});
