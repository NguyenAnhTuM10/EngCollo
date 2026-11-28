import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { highlight, quickRecall, type DrillItem } from '@/lib/drill';
import { feel } from '@/lib/motion';

import { speak } from './lesson';
import { Button, Icon, T, Tag } from './ui';

/**
 * C-02 "Nhớ nhanh": one card per chosen phrase, the phrase with one word missing and three whole
 * words to pick from. One pick only: a wrong pick shows the answer at once, never a retry.
 */
export function QuickRecall({
  chosen,
  bank,
  seed,
  frame,
  onDone,
}: {
  chosen: DrillItem[];
  bank: DrillItem[];
  seed: string;
  frame: (body: ReactNode, footer: ReactNode) => ReactNode;
  onDone: () => void;
}) {
  const theme = useTheme();
  const cards = useMemo(() => quickRecall(chosen, bank, seed), [chosen, bank, seed]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const card = cards[index];
  if (!card) return null;

  const last = index === cards.length - 1;
  const right = picked !== null && picked === card.answer;
  const [before, after] = card.prompt.split('___');

  const pick = (option: string) => {
    if (picked !== null) return;
    setPicked(option);
    feel(option === card.answer ? 'success' : 'warning');
  };
  const next = () => {
    if (last) return onDone();
    setIndex(index + 1);
    setPicked(null);
  };

  const body = (
    <>
      <Tag label={`Nhớ nhanh · cụm ${index + 1}/${cards.length}`} />
      <T kind="heading">{card.meaning}</T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Nghe: ${card.phrase}`}
        onPress={() => speak(card.phrase)}
        style={[styles.listen, { backgroundColor: theme.backgroundElement }]}>
        <Icon name="volume-high" size="md" color="primary" />
        <T kind="small" color="primary" style={styles.bold}>
          Nghe cụm
        </T>
      </Pressable>
      <View style={[styles.promptBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <T kind="title" style={styles.prompt}>
          {before}
          <T kind="title" color={picked === null ? 'textSecondary' : right ? 'success' : 'warning'}>
            {picked === null ? '_____' : card.answer}
          </T>
          {after}
        </T>
      </View>
      <T kind="caption" color="textSecondary">
        Chọn từ còn thiếu
      </T>
      <View style={styles.options}>
        {card.options.map((option) => {
          const isAnswer = option === card.answer;
          const isPick = option === picked;
          const done = picked !== null;
          const tone = done && isAnswer ? 'success' : done && isPick ? 'warning' : null;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityLabel={option}
              accessibilityState={{ disabled: done, selected: isPick }}
              disabled={done}
              onPress={() => pick(option)}
              style={[
                styles.option,
                {
                  backgroundColor: tone === 'success' ? theme.successSoft : tone === 'warning' ? theme.warningSoft : theme.card,
                  borderColor: tone === 'success' ? theme.success : tone === 'warning' ? theme.warning : theme.border,
                  opacity: done && !tone ? 0.55 : 1,
                },
              ]}>
              <T kind="bodyBold" color={tone ?? 'text'}>
                {option}
              </T>
              {tone ? <Icon name={tone === 'success' ? 'check-circle' : 'close-circle'} size="md" color={tone} /> : null}
            </Pressable>
          );
        })}
      </View>
      {picked !== null ? (
        <View style={[styles.reveal, { backgroundColor: right ? theme.successSoft : theme.warningSoft }]}>
          <T kind="bodyBold" color={right ? 'success' : 'warning'}>
            {right ? 'Đúng rồi' : `Đáp án: ${card.phrase}`}
          </T>
          <T kind="small">
            {highlight(card.example, card.phrase).map((part, i) => (
              <T key={i} kind="small" style={part.strong ? styles.bold : undefined}>
                {part.text}
              </T>
            ))}
          </T>
        </View>
      ) : null}
    </>
  );

  const footer = (
    <>
      <Button label={last ? 'Bắt đầu nói' : 'Cụm tiếp theo'} onPress={next} disabled={picked === null} />
      <Button label="Dùng cụm này để nói ngay" variant="ghost" onPress={onDone} />
    </>
  );
  return frame(body, footer);
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  listen: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, alignSelf: 'flex-start', minHeight: 48, paddingHorizontal: Spacing.three, borderRadius: Radius.pill },
  promptBox: { borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.three, alignItems: 'center' },
  prompt: { textAlign: 'center' },
  options: { gap: Spacing.two },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52, borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.three },
  reveal: { borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
});
