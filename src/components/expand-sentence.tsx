import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  advanceExpansion, expansionHint, expansionResult, hasExpansionAttempt, reasonAfterAlthough, writeExpansion, type ExpansionDraft,
} from '@/lib/expand-sentence';
import { highlightSegments } from '@/lib/offline';
import type { PhraseRole } from '@/lib/types';
import { LIMITS } from '@shared/api';

import { Confetti } from './fun';
import { LessonFrame } from './lesson-frame';
import { Button, Card, Icon, Row, Sheet, T } from './ui';

const STEPS = ['Câu đơn', 'Thêm lý do', 'Thêm đối lập'] as const;
const QUESTION_LEVEL = { 'aria-level': 3 };
const NO_XP = { id: 0, amount: 0 };
const INPUT_LABEL = 'Câu dài hơn của bạn';
const SMALL_HEIGHT = 700;

export function ExpandSentence({
  draft,
  phrase,
  role,
  done,
  onBack,
  onSave,
  onChecked,
}: {
  draft: ExpansionDraft;
  phrase: string;
  role?: PhraseRole;
  done: boolean;
  onBack: () => void;
  onSave: (draft: ExpansionDraft) => void;
  onChecked: () => void;
}) {
  const theme = useTheme();
  const { height, width } = useWindowDimensions();
  const compact = height < SMALL_HEIGHT;
  const [hintOpen, setHintOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const result = done ? expansionResult(draft) : null;
  const contrast = draft.reason !== null;
  const active = contrast ? 2 : 1;
  const hint = expansionHint(draft, role);
  const retry = contrast
    ? 'Chỉ viết vế đối lập từ hai từ trở lên, sau Although.'
    : 'Giữ câu đã ráp rồi thêm because và một vế nêu lý do.';

  const check = () => {
    if (contrast) {
      if (expansionResult(draft)) return onChecked();
    } else {
      const next = advanceExpansion(draft);
      if (next) {
        setChecked(false);
        return onSave(next);
      }
    }
    setChecked(true);
  };

  const input = (
    <TextInput
      accessibilityLabel={contrast ? 'Vế đối lập sau Although' : INPUT_LABEL}
      multiline
      value={draft.text}
      onChangeText={(text) => {
        setChecked(false);
        onSave(writeExpansion(draft, text));
      }}
      maxLength={LIMITS.answer}
      autoCapitalize={contrast ? 'none' : 'sentences'}
      textAlignVertical="top"
      style={[
        styles.input,
        contrast && styles.oppositionInput,
        { color: theme.text, backgroundColor: theme.card, borderColor: theme.primary },
      ]}
    />
  );

  return (
    <LessonFrame
      xp={NO_XP}
      fixed
      header={false}
      footer={result ? <Button label="Xong" onPress={onBack} /> : (
        <>
          <Button label="Kiểm tra" disabled={!hasExpansionAttempt(draft)} onPress={check} />
          <Button label="Xem gợi ý" variant="ghost" disabled={hint === null} onPress={() => setHintOpen(true)} />
        </>
      )}>
      <View style={[styles.body, compact && styles.compactBody]}>
        <Row style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={onBack}
            style={styles.back}>
            <Icon name="chevron-left" color="textSecondary" />
          </Pressable>
          <T kind="heading" accessibilityRole="header">Mở rộng câu</T>
        </Row>

        {result ? (
          <View style={styles.result}>
            <Confetti width={width} />
            <T kind="title" accessibilityRole="header">Câu của bạn dài hơn rồi!</T>
            <Card>
              <ScrollView style={compact ? styles.compactResult : styles.resultText}>
                <T style={styles.sentence}>
                  <T style={[styles.sentence, { backgroundColor: theme.primarySoft }]} color="primary">{result.opposition}</T>
                  <T style={[styles.sentence, { backgroundColor: theme.backgroundElement }]}>{result.base}</T>
                  <T style={[styles.sentence, { backgroundColor: theme.successSoft }]} color="onSuccess">{result.reason}</T>
                </T>
              </ScrollView>
            </Card>
            <T kind="bodyBold" color="success">{`${result.fromWords} từ → ${result.toWords} từ`}</T>
          </View>
        ) : (
          <>
            <View
              style={styles.steps}
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel={`Bậc ${active + 1} trên 3: ${STEPS[active]}`}
              accessibilityValue={{ min: 1, max: 3, now: active + 1 }}>
              {STEPS.map((label, index) => (
                <View key={label} style={styles.step}>
                  <View style={[styles.rail, {
                    backgroundColor: index === active ? theme.primary : index < active ? theme.primarySoft : theme.border,
                  }]} />
                  <T
                    kind={index === active ? 'bodyBold' : 'body'}
                    color={index === active ? 'primary' : 'textSecondary'}
                    style={styles.stepLabel}>
                    {label}
                  </T>
                </View>
              ))}
            </View>
            <Card style={[styles.card, compact && styles.compactCard]}>
              <T kind="caption" style={styles.caption} color="textSecondary">Câu bạn đã ráp</T>
              <ScrollView style={compact && contrast ? styles.compactSource : styles.source}>
                <T style={styles.sentence}>
                  {highlightSegments(draft.base, [phrase]).map(({ text, phrase: match }, index) =>
                    match ? (
                      <T key={index} color="onSuccess" style={[styles.sentence, { backgroundColor: theme.successSoft }]}>{text}</T>
                    ) : text,
                  )}
                </T>
              </ScrollView>
            </Card>
            <T kind="heading" accessibilityRole="header" {...QUESTION_LEVEL} style={compact && styles.compactQuestion}>
              {contrast ? 'Có ai nghĩ khác, hay có mặt trái nào không?' : 'Vì sao bạn thấy vậy? Nối thêm lý do'}
            </T>
            <View style={[styles.formula, { backgroundColor: theme.primarySoft }]}>
              <T kind="bodyBold" color="primary" style={styles.tightText}>
                {contrast ? 'Although + ý đối lập, …' : '… because + mệnh đề'}
              </T>
              <T color="textSecondary" style={styles.tightText}>{contrast ? 'Mặc dù …, …' : '… vì …'}</T>
            </View>
            <View style={styles.field}>
              <T kind="caption" style={styles.caption} color="textSecondary">{INPUT_LABEL}</T>
              {draft.reason !== null ? (
                <>
                  <Row style={styles.opposition}>
                    <T kind="bodyBold" style={styles.connector}>Although</T>
                    {input}
                    <T kind="bodyBold" style={styles.connector}>,</T>
                  </Row>
                  <ScrollView style={compact ? styles.compactFixedReason : styles.fixedReason}>
                    <T style={compact ? styles.tightText : styles.sentence}>{reasonAfterAlthough(draft.reason)}</T>
                  </ScrollView>
                </>
              ) : input}
            </View>
            <T style={styles.tightText} color={checked ? 'warning' : 'textSecondary'} accessibilityLiveRegion="polite">
              {checked ? retry : 'Bạn tự nối trước. Bí thì chạm Xem gợi ý.'}
            </T>
            {!contrast && !compact ? (
              <View style={[styles.next, { borderColor: theme.border, backgroundColor: theme.background }]}>
                <T color="textSecondary">
                  <T kind="bodyBold">Bậc sau:</T> thêm đối lập với <T kind="bodyBold" color="primary">Although…, …</T>
                </T>
              </View>
            ) : null}
          </>
        )}
      </View>
      <Sheet open={hintOpen && hint !== null && !done} title="Khung câu gợi ý" onClose={() => setHintOpen(false)}>
        {hint?.map((line) => <T key={line}>{line}</T>)}
        <Button label="Quay lại viết" onPress={() => setHintOpen(false)} />
      </Sheet>
    </LessonFrame>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  compactBody: { gap: 3 },
  header: { gap: Spacing.one },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  steps: { flexDirection: 'row', gap: 6 },
  step: { flex: 1, gap: Spacing.half },
  rail: { height: 8, borderRadius: Radius.pill },
  stepLabel: { lineHeight: 19 },
  card: { gap: Spacing.one, paddingHorizontal: Spacing.two + Spacing.one, paddingVertical: Spacing.two },
  compactCard: { gap: Spacing.half, paddingVertical: Spacing.one },
  caption: { fontSize: 16, lineHeight: 18, letterSpacing: 0.4 },
  sentence: { fontSize: 17, lineHeight: 26 },
  source: { maxHeight: 52 },
  compactSource: { maxHeight: 26 },
  compactQuestion: { lineHeight: 22 },
  formula: { borderRadius: 16, paddingHorizontal: Spacing.two + Spacing.one, paddingVertical: Spacing.one },
  tightText: { fontSize: 16, lineHeight: 20 },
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
  opposition: { alignItems: 'flex-start', gap: Spacing.one },
  oppositionInput: { flex: 1, minWidth: 0 },
  connector: { paddingTop: Spacing.two + Spacing.one, lineHeight: 26, fontSize: 17 },
  fixedReason: { maxHeight: 78 },
  compactFixedReason: { maxHeight: 40 },
  next: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 20, padding: Spacing.two + Spacing.one },
  result: { gap: Spacing.three },
  resultText: { maxHeight: 400 },
  compactResult: { maxHeight: 256 },
});
