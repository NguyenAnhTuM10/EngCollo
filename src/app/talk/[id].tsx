// A conversation lesson (tab "Giao tiếp"): practise three everyday phrases until they stick, then
// answer a friend's line with one of them. No IELTS question, no AI needed.

import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import { DrillRun } from '@/components/drill';
import { Confetti, CountUp, Mascot } from '@/components/fun';
import { LessonFrame } from '@/components/lesson-frame';
import { Button, Card, Icon, Row, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { findTalkLesson, TALK_TOPICS } from '@/data/talk';
import { toDrillItem } from '@/lib/drill';
import { XP_LESSON_BONUS, XP_PER_STEP } from '@/lib/logic';
import { feel } from '@/lib/motion';
import { useStore } from '@/lib/store';
import type { Collocation, TalkPhrase } from '@/lib/types';

const asCollocation = ({ phrase, meaning, example, variations }: TalkPhrase): Collocation => ({ phrase, meaning, example, variations });

export default function TalkLessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = findTalkLesson(id);
  const addXp = useStore((s) => s.addXp);
  const completeTalk = useStore((s) => s.completeTalk);
  const [done, setDone] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);

  useEffect(() => () => void Speech.stop(), []);

  if (!found) {
    return (
      <Screen>
        <T kind="heading">Không tìm thấy bài này.</T>
        <Button label="Về hành trình" onPress={() => router.replace('/talk')} />
      </Screen>
    );
  }
  const { lesson, topic } = found;
  const phrases = lesson.phrases
    .map((name) => topic.phrases.find((p) => p.phrase === name))
    .filter((p): p is TalkPhrase => p !== undefined);
  // Wrong options come from the same topic first, then the rest of the river.
  const pool = [...topic.phrases, ...TALK_TOPICS.filter((t) => t !== topic).flatMap((t) => t.phrases)].map(toDrillItem);
  const xp = { id: 0, amount: 0 };

  if (!done) {
    return (
      <DrillRun
        items={phrases.map(toDrillItem)}
        pool={pool}
        scene={lesson.scene}
        frame={(fraction, body, footer) => (
          <LessonFrame progress={fraction} xp={xp} footer={footer}>
            {body}
          </LessonFrame>
        )}
        onDone={(missedNow) => {
          setMissed(missedNow);
          addXp(XP_PER_STEP * 2);
          completeTalk(lesson.id, phrases.map(asCollocation));
          feel('success');
          setDone(true);
        }}
      />
    );
  }

  return (
    <LessonFrame
      progress={1}
      xp={xp}
      header={false}
      footer={
        <>
          <Button label="Về dòng sông" onPress={() => router.dismissTo('/talk')} />
          <Button label="Ôn tập các cụm" variant="ghost" onPress={() => router.dismissTo('/review')} />
        </>
      }>
      <Confetti />
      <View style={styles.hero}>
        <Mascot mood="cheer" size={96} />
        <Animated.View entering={ZoomIn.springify().damping(12)}>
          <T kind="title" style={styles.center}>
            Xong chặng “{lesson.title}”!
          </T>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInUp.delay(150).springify().damping(16)} style={styles.stats}>
        <Card style={styles.stat}>
          <Icon name="star-four-points" color="primary" />
          <CountUp value={XP_PER_STEP * 2 + XP_LESSON_BONUS} />
          <T kind="small" color="textSecondary">
            XP
          </T>
        </Card>
        <Card style={styles.stat}>
          <Icon name="cards-outline" color="aqua" />
          <T kind="title" color="primary">
            {phrases.length}
          </T>
          <T kind="small" color="textSecondary">
            thẻ ôn mới
          </T>
        </Card>
      </Animated.View>
      <Animated.View entering={FadeInUp.delay(300).springify().damping(16)}>
        <Card>
          <T kind="caption" color="textSecondary">
            Cụm bạn vừa luyện
          </T>
          {phrases.map((p) => (
            <Row key={p.phrase} style={styles.line}>
              <Icon name={missed.includes(p.phrase) ? 'water-outline' : 'water'} size="sm" color={missed.includes(p.phrase) ? 'textSecondary' : 'aqua'} />
              <T style={styles.flex}>
                <T kind="bodyBold">{p.phrase}</T>
                {`: ${p.meaning}`}
              </T>
            </Row>
          ))}
        </Card>
      </Animated.View>
      <T kind="small" color="textSecondary">
        {missed.length > 0
          ? `Cụm cần ôn thêm: ${missed.join(', ')}. Tab Ôn tập sẽ nhắc lại đúng lúc bạn sắp quên.`
          : 'Cả ba cụm sẽ quay lại ở tab Ôn tập, đúng lúc bạn sắp quên.'}
      </T>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.three },
  stats: { flexDirection: 'row', gap: Spacing.three },
  stat: { flex: 1, alignItems: 'center', gap: Spacing.half },
  line: { alignItems: 'flex-start' },
  center: { textAlign: 'center' },
});
