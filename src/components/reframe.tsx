import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { highlightSegments } from '@/lib/offline';
import { canCheckReframe, reframeHint, type ReframeDraft, type ReframeExercise } from '@/lib/reframe';
import { builtTip, checkBuilt } from '@/lib/sentence';
import type { PatternLevel } from '@/lib/types';
import { LIMITS } from '@shared/api';

import { Confetti } from './fun';
import { LessonFrame } from './lesson-frame';
import { Button, Card, Icon, Row, Sheet, T } from './ui';

const LEVEL_LABEL: Record<PatternLevel, string> = { easy: 'Dễ', mid: 'Vừa', hard: 'Khó' };
const QUESTION_LEVEL = { 'aria-level': 3 };
const NO_XP = { id: 0, amount: 0 };
const INPUT_LABEL = 'Câu của bạn';

export function Reframe({
  exercise,
  draft,
  done,
  onBack,
  onSave,
  onChecked,
}: {
  exercise: ReframeExercise;
  draft: ReframeDraft;
  done: boolean;
  onBack: () => void;
  onSave: (draft: ReframeDraft) => void;
  onChecked: () => void;
}) {
  const theme = useTheme();
  const { height, width } = useWindowDimensions();
  const compact = height < 700;
  const [tip, setTip] = useState<string | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const { phrase, built, original, options } = exercise;
  const pattern = options.find(({ id }) => id === draft.patternId) ?? options[0];
  const hint = reframeHint(exercise, draft);
  const resultTextStyle = compact ? styles.compactResultText : styles.resultText;

  const check = () => {
    const result = checkBuilt(draft.text, pattern, phrase);
    if (result.ok) return onChecked();
    setTip(builtTip(result, pattern, phrase.phrase));
  };
  const save = (next: ReframeDraft) => {
    setTip(null);
    onSave(next);
  };

  const checkButton = <Button label="Kiểm tra" disabled={!canCheckReframe(draft)} onPress={check} />;
  const hintButton = <Button label="Xem gợi ý câu" variant="ghost" disabled={!hint} onPress={() => setHintOpen(true)} />;
  const footer = done ? <Button label="Xong" onPress={onBack} /> : compact ? (
    <Row>
      <View style={styles.fill}>{checkButton}</View>
      {hintButton}
    </Row>
  ) : <>{checkButton}{hintButton}</>;

  const originalCard = (
    <Card style={styles.card}>
      <Row style={styles.cardHeader}>
        <T kind="caption" color="textSecondary" style={[styles.fill, styles.caption]}>Câu bạn đã ráp</T>
        <View style={[styles.tag, { backgroundColor: theme.primarySoft }]}>
          <T kind="caption" color="primary" style={styles.cue}>{`Dễ · ${original.cue}`}</T>
        </View>
      </Row>
      <ScrollView style={done ? resultTextStyle : compact ? styles.compactSource : styles.source}>
        <Phrased sentence={built.sentence} phrase={phrase.phrase} />
      </ScrollView>
    </Card>
  );

  return (
    <LessonFrame xp={NO_XP} fixed header={false} footer={footer}>
      <View style={[styles.body, compact && styles.compactBody]}>
        <Row style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quay lại" onPress={onBack} style={styles.back}>
            <Icon name="chevron-left" color="textSecondary" />
          </Pressable>
          <T kind="heading" accessibilityRole="header">Đổi khung</T>
        </Row>

        {done ? (
          <>
            <Confetti width={width} />
            <T kind="title" accessibilityRole="header">Bạn đã nói cùng ý theo cách mới!</T>
            {originalCard}
            <View style={styles.arrow}><Icon name="arrow-down" color="primary" /></View>
            <Card style={styles.card}>
              <T kind="caption" color="success" style={styles.caption}>Câu theo khung mới</T>
              <ScrollView style={resultTextStyle}>
                <Phrased sentence={draft.text.trim()} phrase={phrase.phrase} />
              </ScrollView>
            </Card>
          </>
        ) : (
          <>
            {originalCard}
            <T kind="heading" accessibilityRole="header" {...QUESTION_LEVEL} style={compact && styles.compactQuestion}>
              Nói cùng ý bằng khung khác
            </T>
            <View accessibilityRole="radiogroup" accessibilityLabel="Khung khác" style={[styles.options, compact && styles.compactOptions]}>
              {options.map((option) => {
                const selected = option.id === pattern.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`${LEVEL_LABEL[option.level]}. ${option.formula}. ${option.vi}`}
                    onPress={() => save({ ...draft, patternId: option.id })}
                    style={[
                      styles.option,
                      compact && styles.compactOption,
                      { backgroundColor: selected ? theme.primarySoft : theme.card, borderColor: selected ? theme.primary : theme.border },
                    ]}>
                    <View style={[styles.tag, { backgroundColor: selected ? theme.card : theme.primarySoft }]}>
                      <T kind="bodyBold" color="primary" style={styles.optionText}>{LEVEL_LABEL[option.level]}</T>
                    </View>
                    <View style={styles.fill}>
                      <T kind="bodyBold" style={styles.optionText}>{option.formula}</T>
                      <T color="textSecondary" style={styles.optionText}>{option.vi}</T>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.field}>
              <T kind="caption" color="textSecondary" style={styles.caption}>{INPUT_LABEL}</T>
              <TextInput
                accessibilityLabel={INPUT_LABEL}
                multiline
                value={draft.text}
                onChangeText={(text) => save({ ...draft, text })}
                maxLength={LIMITS.answer}
                autoCapitalize="sentences"
                textAlignVertical="top"
                style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.primary }]}
              />
            </View>
            <ScrollView style={compact ? styles.compactTip : styles.tip}>
              <T style={styles.optionText} color={tip ? 'warning' : 'textSecondary'} accessibilityLiveRegion="polite">
                {tip ?? 'Kiểm tra cơ bản: đúng cụm và đúng khung'}
              </T>
            </ScrollView>
          </>
        )}
      </View>
      <Sheet open={hintOpen && hint !== null && !done} title="Khung câu gợi ý" onClose={() => setHintOpen(false)}>
        {hint ? (
          <>
            <T>{hint.example}</T>
            <T color="textSecondary">Dạng cụm trong khung{' · '}<T kind="bodyBold" color="primary">{hint.form}</T></T>
          </>
        ) : null}
        <Button label="Quay lại viết" onPress={() => setHintOpen(false)} />
      </Sheet>
    </LessonFrame>
  );
}

function Phrased({ sentence, phrase }: { sentence: string; phrase: string }) {
  const theme = useTheme();
  return (
    <T style={styles.sentence}>
      {highlightSegments(sentence, [phrase]).map(({ text, phrase: match }, index) =>
        match ? <T key={index} color="onSuccess" style={[styles.sentence, { backgroundColor: theme.successSoft }]}>{text}</T> : text,
      )}
    </T>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  compactBody: { gap: 4 },
  header: { gap: Spacing.one },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1, minWidth: 0 },
  card: { gap: Spacing.one, paddingHorizontal: Spacing.two + Spacing.one, paddingVertical: Spacing.two },
  cardHeader: { gap: Spacing.one, flexWrap: 'wrap' },
  caption: { fontSize: 16, lineHeight: 18, letterSpacing: 0.4 },
  tag: { borderRadius: Radius.pill, paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
  cue: { textTransform: 'none', letterSpacing: 0 },
  sentence: { fontSize: 17, lineHeight: 26 },
  source: { maxHeight: 52 },
  compactSource: { maxHeight: 52 },
  compactQuestion: { lineHeight: 24 },
  options: { gap: Spacing.two },
  compactOptions: { gap: Spacing.one },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 56,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: Spacing.two + Spacing.one,
    paddingVertical: Spacing.one,
  },
  compactOption: { minHeight: 52, paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
  optionText: { lineHeight: 20 },
  field: { gap: Spacing.half },
  input: {
    height: 104,
    minHeight: 104,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: Spacing.two + Spacing.one,
    fontFamily: Fonts.body,
    fontSize: 17,
    lineHeight: 26,
  },
  tip: { maxHeight: 60 },
  compactTip: { maxHeight: 40 },
  arrow: { alignItems: 'center' },
  resultText: { maxHeight: 130 },
  compactResultText: { maxHeight: 104 },
});
