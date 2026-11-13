import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Bob, Mascot, Ripple } from '@/components/fun';
import { Button, Card, Icon, ProgressBar, Row, Screen, T, Tag, usePressScale, type IconName } from '@/components/ui';
import { DefaultUnitColor, Radius, softShadow, Spacing, UnitColors } from '@/constants/theme';
import { suggestedLesson, UNITS } from '@/data/lessons';
import { useTheme } from '@/hooks/use-theme';
import { aiConnected } from '@/services/feedback';
import { dayKey, daysThisWeek, formatBand, streak, type Level } from '@/lib/logic';
import { feel } from '@/lib/motion';
import { useStore } from '@/lib/store';
import type { Lesson, Unit } from '@/lib/types';

// Horizontal offsets of the path nodes: a gentle zig-zag, like stepping stones across water.
const ZIGZAG = [0, 44, 64, 44, 0, -44, -64, -44];
const NODE = 70;

const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });

function partLabel(part: Lesson['part']) {
  return part === 2 ? 'Part 2 · Cue card' : `Part ${part}`;
}

function partIcon(part: Lesson['part']): IconName {
  return part === 1 ? 'chat-processing' : part === 2 ? 'card-text' : 'forum';
}

function greeting(done: number) {
  if (done === 0) return 'Chào bạn! Hôm nay mình luyện một câu thôi nhé.';
  if (done < 4) return `Bạn đã xong ${done} bài rồi. Đi tiếp một bước nhỏ nào!`;
  return `${done} bài rồi đấy! Giọt tự hào về bạn lắm.`;
}

export default function LearnScreen() {
  const { activeDays, weeklyGoal, xp, completed, targetBand, level } = useStore();
  const today = dayKey();
  const days = daysThisWeek(activeDays, today);
  const chain = streak(activeDays, today);
  const next = suggestedLesson(completed);
  const [selected, setSelected] = useState<string | null>(next?.lesson.id ?? null);

  return (
    <Screen>
      <Row style={styles.topBar}>
        <Stat icon="water" color="aqua" value={chain} label="ngày liên tiếp" />
        <Stat icon="star-four-points" color="primary" value={xp} label="XP" />
        <Stat icon="target" color="success" value={formatBand(targetBand)} label="band mục tiêu" />
      </Row>

      <Card>
        <Row style={styles.alignCenter}>
          <Mascot mood="idle" size={64} />
          <View style={styles.flex}>
            <T kind="bodyBold">{greeting(Object.keys(completed).length)}</T>
            <T kind="small" color="textSecondary">
              Tuần này {Math.min(days, weeklyGoal)}/{weeklyGoal} ngày · nghỉ một ngày không mất chuỗi
            </T>
          </View>
        </Row>
        <ProgressBar value={days / weeklyGoal} tone="success" />
      </Card>

      {aiConnected ? null : (
        <Card tone="warningSoft">
          <Row style={styles.alignStart}>
            <Icon name="information" color="warning" size="sm" />
            <T kind="small" color="warning" style={styles.flex}>
              Chưa kết nối AI: mọi bài vẫn học được. Cụm từ chọn theo ý trong câu bạn viết; phần sửa câu là bài mẫu.
            </T>
          </Row>
        </Card>
      )}

      {UNITS.map((unit, unitIndex) => (
        <UnitPath
          key={unit.id}
          unit={unit}
          index={unitIndex}
          completed={completed}
          nextId={next?.lesson.id}
          selected={selected}
          onSelect={(id) => {
            feel('select');
            setSelected(selected === id ? null : id);
          }}
          level={level}
        />
      ))}
    </Screen>
  );
}

function Stat({ icon, color, value, label }: { icon: IconName; color: 'aqua' | 'primary' | 'success'; value: number | string; label: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Icon name={icon} color={color} />
      <T kind="heading" color={color === 'aqua' ? 'text' : color}>
        {value}
      </T>
    </View>
  );
}

function UnitPath(props: {
  unit: Unit;
  index: number;
  completed: Record<string, string>;
  nextId: string | undefined;
  selected: string | null;
  onSelect: (id: string) => void;
  level: Level;
}) {
  const { unit, index, completed } = props;
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = UnitColors[unit.id] ?? DefaultUnitColor;
  const tone = colors[scheme];
  const done = unit.lessons.filter((l) => l.id in completed).length;

  return (
    <View style={styles.unit}>
      <View style={[styles.banner, { backgroundColor: tone.bg }]}>
        <View style={styles.flex}>
          <T kind="caption" style={{ color: tone.fg }}>
            Chủ đề {index + 1} · {done}/{unit.lessons.length} bài
          </T>
          <T kind="title" style={{ color: tone.fg }}>
            {unit.title}
          </T>
        </View>
        <View style={[styles.bannerIcon, { backgroundColor: scheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)' }]}>
          <Icon name={colors.name as IconName} size="lg" color={tone.icon} />
        </View>
      </View>

      <View style={styles.path}>
        {unit.lessons.map((lesson, i) => (
          <PathNode
            key={lesson.id}
            lesson={lesson}
            offset={ZIGZAG[i % ZIGZAG.length]}
            tone={tone}
            done={lesson.id in completed}
            current={lesson.id === props.nextId}
            open={props.selected === lesson.id}
            onPress={() => props.onSelect(lesson.id)}
            stretch={lesson.part === 3 && props.level === 'l4'}
          />
        ))}
      </View>
    </View>
  );
}

function PathNode(props: {
  lesson: Lesson;
  offset: number;
  tone: { bg: string; fg: string; icon: string };
  done: boolean;
  current: boolean;
  open: boolean;
  onPress: () => void;
  stretch: boolean;
}) {
  const theme = useTheme();
  const press = usePressScale();
  const { lesson, done, current } = props;
  // Done: mint. Current suggestion: sky. Others: open (nothing is locked) but quieter.
  const face = done ? theme.successBright : current ? theme.accent : theme.card;
  const iconColor = done ? theme.onSuccess : current ? theme.onAccent : props.tone.icon;
  const status = done ? ', đã hoàn thành' : current ? ', bài gợi ý tiếp theo' : '';

  return (
    <View style={styles.nodeWrap}>
      <View style={{ transform: [{ translateX: props.offset }], alignItems: 'center' }}>
        {current && !props.open ? (
          <Bob>
            <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border, boxShadow: softShadow(theme.shadow) }]}>
              <T kind="caption" color="primary">
                Bắt đầu
              </T>
            </View>
          </Bob>
        ) : null}
        <View style={styles.nodeArea}>
          {current ? <Ripple size={NODE} color={theme.accent} /> : null}
          <Animated.View style={press.style}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${partLabel(lesson.part)}: ${lesson.question}${status}`}
              accessibilityState={{ expanded: props.open }}
              onPressIn={press.onPressIn}
              onPressOut={press.onPressOut}
              onPress={props.onPress}
              hitSlop={6}
              style={[
                styles.node,
                {
                  backgroundColor: face,
                  borderColor: done || current ? face : theme.border,
                  boxShadow: softShadow(theme.shadow, current ? 'high' : 'low'),
                },
              ]}>
              <Icon name={done ? 'check-bold' : partIcon(lesson.part)} size="lg" color={iconColor} />
            </Pressable>
          </Animated.View>
        </View>
      </View>

      {props.open ? (
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.callout}>
          <Card>
            <Row style={styles.wrap}>
              <Tag label={partLabel(lesson.part)} tone={lesson.part === 2 ? 'success' : 'primary'} />
              {props.stretch ? <Tag label="Thử thách" tone="warning" /> : null}
              {done ? <Tag label="Đã học" tone="success" /> : null}
            </Row>
            <T kind="bodyBold">{lesson.question}</T>
            <T kind="small" color="textSecondary">
              {lesson.questionVi}
            </T>
            <Button
              label={done ? 'Luyện lại' : 'Bắt đầu'}
              icon={done ? 'restart' : 'play'}
              variant={done ? 'secondary' : 'primary'}
              onPress={() => openLesson(lesson.id)}
            />
          </Card>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { justifyContent: 'space-between', paddingTop: Spacing.two },
  stat: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, minHeight: 44 },
  alignCenter: { alignItems: 'center', gap: Spacing.three },
  alignStart: { alignItems: 'flex-start' },
  flex: { flex: 1 },
  wrap: { flexWrap: 'wrap' },
  unit: { gap: Spacing.three, paddingTop: Spacing.two },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three + 4,
    paddingVertical: Spacing.three,
  },
  bannerIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  path: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.two },
  nodeWrap: { width: '100%', alignItems: 'center', gap: Spacing.two },
  bubble: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    marginBottom: Spacing.two,
  },
  nodeArea: { width: NODE, height: NODE, alignItems: 'center', justifyContent: 'center' },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callout: { width: '100%' },
});
