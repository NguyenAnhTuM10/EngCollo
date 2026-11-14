// Dev-only page to compare step transitions side by side: /motion-lab
// Each frame runs the same three mock exercises; the owner picks one style for the drill.

import { Redirect, router } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StepStage, STEP_MOTIONS, setDrillMotion, useStepMotion, type StepMotionKind } from '@/components/step-motion';
import { Button, Card, Chip, Icon, ProgressBar, Row, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const MOCKS = [
  { prompt: 'Cụm nào có nghĩa là', big: 'một nền tảng vững chắc', options: ['go hand in hand', 'a solid foundation', 'job prospects'] },
  { prompt: 'Chọn cụm hợp với chỗ trống', big: 'Students ____ when they practise.', options: ['learn from mistakes', 'spark my interest in', 'hands-on experience'] },
  { prompt: 'Điền từ còn thiếu trong cụm', big: 'Theory gives students a ____ foundation.', options: ['solid', 'hard', 'thick'] },
];

const KINDS = Object.keys(STEP_MOTIONS) as StepMotionKind[];

export default function MotionLab() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [auto, setAuto] = useState(true);
  if (!__DEV__) return <Redirect href="/" />;
  const columns = width >= 760 ? 4 : width >= 520 ? 2 : 1;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <Row style={styles.head}>
            <View style={styles.flex}>
              <T kind="heading">Chọn kiểu chuyển cảnh giữa các bài tập</T>
              <T kind="small" color="textSecondary">
                Bấm “Tiếp tục” trong từng khung để thử, hoặc để tự chạy. “Thử trong bài học” mở một bài thật với kiểu đó.
              </T>
            </View>
            <Chip label="Tự chạy" active={auto} onPress={() => setAuto(true)} />
            <Chip label="Bấm tay" active={!auto} onPress={() => setAuto(false)} />
          </Row>
          <View style={styles.grid}>
            {KINDS.map((kind) => (
              <View key={kind} style={{ width: columns === 1 ? '100%' : `${100 / columns - 2}%` }}>
                <Demo kind={kind} auto={auto} />
              </View>
            ))}
          </View>
          <T kind="small" color="textSecondary">
            Khi máy bật “Giảm chuyển động”, cả bốn kiểu đều đứng yên: bài mới hiện ngay.
          </T>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Demo({ kind, auto }: { kind: StepMotionKind; auto: boolean }) {
  const theme = useTheme();
  const [i, setI] = useState(0);
  const motion = useStepMotion(kind, i);
  const next = () => motion.leave(() => setI((n) => (n + 1) % MOCKS.length));
  const tick = useEffectEvent(next);

  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [auto, i]);

  const mock = MOCKS[i];
  return (
    <View style={{ gap: Spacing.two }}>
      <T kind="bodyBold">{STEP_MOTIONS[kind].name}</T>
      <T kind="small" color="textSecondary" style={styles.note}>
        {STEP_MOTIONS[kind].note}
      </T>
      <View style={[styles.phone, { backgroundColor: theme.background, borderColor: theme.border }]}>
        <Row>
          <Icon name="close" size="sm" color="textSecondary" />
          <View style={styles.flex}>
            <ProgressBar value={(i + 1) / MOCKS.length} />
          </View>
        </Row>
        <View style={styles.body}>
          <StepStage motion={motion}>
            <T kind="small" style={styles.bold}>
              {mock.prompt}
            </T>
            <Card tone="primarySoft">
              <T kind="small" style={styles.bold}>
                {mock.big}
              </T>
            </Card>
            {mock.options.map((o) => (
              <View key={o} style={[styles.option, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <T kind="small" style={styles.bold}>
                  {o}
                </T>
              </View>
            ))}
          </StepStage>
        </View>
        <Button label="Tiếp tục" onPress={next} />
      </View>
      <Button
        label="Thử trong bài học"
        variant="ghost"
        icon="play-circle-outline"
        onPress={() => {
          setDrillMotion(kind);
          router.push('/lesson/edu-2');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { alignItems: 'center' },
  page: { width: '100%', maxWidth: 1240, padding: Spacing.three, gap: Spacing.three },
  head: { flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: Spacing.four, justifyContent: 'space-between' },
  note: { minHeight: 80 },
  phone: { height: 420, borderWidth: 1.5, borderRadius: Radius.lg, padding: Spacing.two + 4, gap: Spacing.two, overflow: 'hidden' },
  body: { flex: 1 },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  option: { borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.two + 4, minHeight: 38, justifyContent: 'center' },
});
