import * as Speech from 'expo-speech';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { highlightSegments } from '@/lib/offline';
import {
  buildPhraseFill, canRetryPhraseFill, checkPhraseFill, fillPhraseGap, readyToCheckPhraseFill,
  retryPhraseFill, startPhraseFill, type PhraseFill, type PhraseFillRun, type PhraseSample, type PhraseSampleLine,
} from '@/lib/phrase-sample';
import type { Lesson } from '@/lib/types';

import { Confetti } from './fun';
import { speak } from './lesson';
import { LessonFrame } from './lesson-frame';
import { Button, Card, Icon, Row, T, Tag } from './ui';

const NO_XP = { id: 0, amount: 0 };
const TITLE = 'Bài mẫu từ cụm của bạn';
const SECTION: Record<PhraseSampleLine['section'], string> = { answer: 'Trả lời', reason: 'Lý do', example: 'Ví dụ' };
const SOURCE: Record<PhraseSampleLine['source'], string> = { built: 'câu bạn ráp', joined: 'câu bạn nối', bank: 'câu ví dụ của cụm' };

export function PhraseSampleScreen({
  lesson,
  sample,
  done,
  onBack,
  onCompleted,
}: {
  lesson: Pick<Lesson, 'id' | 'part' | 'question'>;
  sample: PhraseSample;
  done: boolean;
  onBack: () => void;
  onCompleted: () => void;
}) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const compact = height < 700;
  const [quiz] = useState(() => buildPhraseFill(sample, lesson.id));
  const [run, setRun] = useState<PhraseFillRun | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const grade = run?.grade;
  const hasMultipleReasons = sample.lines.filter(({ section }) => section === 'reason').length > 1;

  const start = () => {
    void Speech.stop();
    setRun(startPhraseFill(quiz));
  };
  const choose = (option: string) => {
    if (active === null) return;
    setRun((current) => current && fillPhraseGap(quiz, current, active, option));
    setActive(null);
  };
  const check = () => {
    setRun((current) => current && checkPhraseFill(quiz, current));
    setActive(null);
  };
  const retry = () => setRun((current) => current && retryPhraseFill(current));
  const listen = () => speak(sample.lines.map(({ text }) => /[.!?]$/.test(text) ? text : `${text}.`).join(' '));

  let footer: ReactNode;
  if (done) {
    footer = <Button label="Xong" onPress={onBack} />;
  } else if (!run) {
    footer = (
      <>
        <Button label="Điền cụm vào bài" onPress={start} disabled={quiz.gaps.length === 0} />
        <Button label="Nghe cả bài" variant="secondary" icon="volume-high" onPress={listen} />
      </>
    );
  } else if (!grade) {
    footer = <Button label="Kiểm tra" onPress={check} disabled={!readyToCheckPhraseFill(run)} />;
  } else if (canRetryPhraseFill(run)) {
    footer = (
      <>
        <Button label="Thử lại" onPress={retry} />
        <Button label="Xem kết quả" variant="ghost" onPress={onCompleted} />
      </>
    );
  } else {
    footer = <Button label="Xem kết quả" onPress={onCompleted} />;
  }

  return (
    <LessonFrame xp={NO_XP} fixed header={false} footer={footer}>
      <View style={[styles.body, compact && styles.compactBody]}>
        <Row style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onBack} style={styles.round}>
            <Icon name="chevron-left" color="textSecondary" />
          </Pressable>
          <T kind="heading" accessibilityRole="header" style={styles.fill}>{TITLE}</T>
        </Row>
        {done && grade ? (
          <>
            <Confetti width={width} />
            <T kind="title" accessibilityRole="header">Bạn đã học xong bài từ cụm của mình!</T>
            <Card tone="successSoft">
              <T kind="bodyBold" color="onSuccess">{`Đã điền đúng ${grade.correct}/${quiz.gaps.length} chỗ`}</T>
            </Card>
          </>
        ) : (
          <>
            <Tag label="Ghép từ câu của bạn" tone="success" />
            <T color="textSecondary" numberOfLines={1}>
              <T kind="bodyBold">{`Part ${lesson.part} · `}</T>{lesson.question}
            </T>
            <Card tone="primarySoft" style={styles.modelCard}>
              <ScrollView
                key={run ? `fill-${run.attempt}-${Boolean(grade)}` : 'model'}
                style={styles.scroll}
                contentContainerStyle={[styles.lines, compact && styles.compactLines]}
                keyboardShouldPersistTaps="handled">
                {sample.lines.map((line, index) => run ? (
                  <FillLine
                    key={index}
                    line={line}
                    index={index}
                    quiz={quiz}
                    run={run}
                    active={active}
                    onSelect={setActive}
                  />
                ) : (
                  <Row key={index} style={styles.sampleRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Nghe câu ${SECTION[line.section].toLowerCase()}${line.section === 'reason' && hasMultipleReasons ? ` ${index}` : ''}`}
                      onPress={() => speak(line.text)}
                      style={({ pressed }) => [styles.round, { backgroundColor: theme.card, opacity: pressed ? 0.8 : 1 }]}>
                      <Icon name="play" color="primary" />
                    </Pressable>
                    <View style={styles.lineBody}>
                      <T kind="caption" color="primary">{SECTION[line.section]}</T>
                      <T>
                        {highlightSegments(line.text, sample.phrases).map((segment, segmentIndex) =>
                          segment.phrase ? (
                            <T key={segmentIndex} color="onSuccess" style={{ backgroundColor: theme.successSoft }}>{segment.text}</T>
                          ) : segment.text,
                        )}
                      </T>
                      <View style={[styles.source, { backgroundColor: theme.card }]}>
                        <T kind="caption" color="textSecondary" style={styles.sourceText}>{SOURCE[line.source]}</T>
                      </View>
                    </View>
                  </Row>
                ))}
              </ScrollView>
            </Card>
            {run && !grade ? (
              <View style={styles.choices}>
                <T accessibilityLiveRegion="polite">
                  {active === null ? 'Chạm vào chỗ trống, rồi chọn cụm.' : `Chọn cụm cho ô ${active + 1}.`}
                </T>
                <Row style={styles.wrap}>
                  {quiz.options.map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityLabel={option}
                      accessibilityState={{ disabled: active === null }}
                      disabled={active === null}
                      onPress={() => choose(option)}
                      style={[styles.choice, { backgroundColor: theme.card, borderColor: active === null ? theme.border : theme.primary }]}>
                      <T kind="bodyBold" color={active === null ? 'textSecondary' : 'primary'}>{option}</T>
                    </Pressable>
                  ))}
                </Row>
              </View>
            ) : grade ? (
              <T accessibilityLiveRegion="polite" color="textSecondary">
                {grade.correct === quiz.gaps.length
                  ? 'Đúng hết rồi!'
                  : `Đúng ${grade.correct}/${quiz.gaps.length} chỗ. Xem cụm phù hợp ngay dưới câu.`}
              </T>
            ) : null}
          </>
        )}
      </View>
    </LessonFrame>
  );
}

function FillLine({
  line, index, quiz, run, active, onSelect,
}: {
  line: PhraseSampleLine;
  index: number;
  quiz: PhraseFill;
  run: PhraseFillRun;
  active: number | null;
  onSelect: (gap: number) => void;
}) {
  const theme = useTheme();
  const parts = quiz.lines[index];
  const grade = run.grade;
  return (
    <View style={styles.fillLine}>
      <T kind="caption" color="primary">{SECTION[line.section]}</T>
      <Row style={styles.sentenceParts}>
        {parts.map((part, partIndex) => {
          if ('text' in part) return <T key={partIndex} style={styles.fragment}>{part.text.trim()}</T>;
          const { gap } = part;
          const value = run.answers[gap];
          const match = grade?.matches[gap];
          const selected = active === gap;
          const label = match ? quiz.gaps[gap].surface : value ?? '____';
          return (
            <Pressable
              key={partIndex}
              accessibilityRole="button"
              accessibilityLabel={`Chỗ trống ${gap + 1}${value ? `, ${label}` : ''}${match ? ', đúng' : ''}`}
              accessibilityState={{ selected, disabled: grade !== null }}
              disabled={grade !== null}
              onPress={() => onSelect(gap)}
              style={[styles.gap, {
                backgroundColor: match ? theme.successSoft : theme.card,
                borderColor: match ? theme.success : selected ? theme.primary : theme.border,
              }]}>
              <T kind="bodyBold" color={match ? 'onSuccess' : 'primary'}>{label}</T>
            </Pressable>
          );
        })}
      </Row>
      {grade ? parts.map((part) => 'gap' in part && !grade.matches[part.gap] ? (
        <T key={part.gap} color="textSecondary">
          {`Cụm phù hợp cho ô ${part.gap + 1} là `}<T kind="bodyBold">{quiz.gaps[part.gap].surface}</T>
        </T>
      ) : null) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, minHeight: 0, gap: 10 },
  compactBody: { gap: Spacing.two },
  header: { gap: Spacing.one },
  fill: { flex: 1, minWidth: 0 },
  round: { width: 48, height: 48, borderRadius: Radius.pill, justifyContent: 'center', alignItems: 'center' },
  modelCard: { flex: 1, minHeight: 0, padding: Spacing.two + Spacing.one },
  scroll: { flex: 1, minHeight: 0 },
  lines: { gap: 14 },
  compactLines: { gap: Spacing.two },
  sampleRow: { alignItems: 'flex-start', gap: 10 },
  lineBody: { flex: 1, minWidth: 0, gap: Spacing.half },
  fillLine: { gap: Spacing.one },
  source: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  sourceText: { textTransform: 'none', letterSpacing: 0 },
  choices: { gap: Spacing.one },
  wrap: { flexWrap: 'wrap' },
  sentenceParts: { flexWrap: 'wrap', gap: Spacing.one },
  fragment: { flexShrink: 1, maxWidth: '100%' },
  choice: {
    minHeight: 48, borderWidth: 1.5, borderRadius: Radius.pill,
    justifyContent: 'center', paddingHorizontal: Spacing.two + Spacing.one,
  },
  gap: {
    minWidth: 48, minHeight: 48, borderWidth: 1.5, borderRadius: Radius.sm,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.two,
  },
});
