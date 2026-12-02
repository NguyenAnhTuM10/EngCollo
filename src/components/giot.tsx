import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { RepeatResult } from '@/lib/diff';
import { ideaPage } from '@/lib/giot';
import { feel } from '@/lib/motion';
import type { GiotIdea, GiotLesson, GiotOption } from '@shared/content';

import { Mascot } from './fun';
import { RepeatSentence } from './repeat';
import { Button, Icon, Row, T, type IconName } from './ui';

type GiotPickProps = {
  question: string;
  giot: GiotLesson;
  page: number;
  idea: GiotIdea | null;
  chosen: readonly string[];
  onPickIdea: (idea: GiotIdea) => void;
  onRotate: () => void;
  onPickOption: (option: GiotOption) => void;
  onUseIdea: (idea: GiotIdea) => void;
};

/**
 * Y-02: two-tier idea chip picker for "Học cùng Giọt" (SPEAKING.md §2.8).
 * Tier 1 shows 4 rotating idea chips + "Đổi gợi ý"; tier 2 shows 3 options + "Dùng ý này luôn".
 */
export function GiotPick({
  question,
  giot,
  page,
  idea,
  chosen,
  onPickIdea,
  onRotate,
  onPickOption,
  onUseIdea,
}: GiotPickProps) {
  const theme = useTheme();
  const ideas = ideaPage(giot, page);

  return (
    <View style={styles.pick}>
      <T kind="small" color="textSecondary" numberOfLines={2}>
        {question}
      </T>

      <Row style={styles.mascotRow}>
        <Mascot mood={idea ? 'happy' : 'idle'} size={44} />
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <T kind="bodyBold">{idea ? idea.ask : giot.ask}</T>
        </View>
      </Row>

      <View style={styles.chips}>
        {idea ? (
          <>
            {idea.options.map((option) => (
              <IdeaChip
                key={option.id}
                label={option.vi}
                checked={chosen.includes(option.id)}
                onPress={() => onPickOption(option)}
              />
            ))}
            <IdeaChip label="Dùng ý này luôn" icon="arrow-right" subtle onPress={() => onUseIdea(idea)} />
          </>
        ) : (
          <>
            {ideas.map((item) => (
              <IdeaChip
                key={item.id}
                label={item.vi}
                checked={item.options.some((option) => chosen.includes(option.id))}
                onPress={() => onPickIdea(item)}
              />
            ))}
            <IdeaChip label="Đổi gợi ý" icon="refresh" subtle onPress={onRotate} />
          </>
        )}
      </View>
    </View>
  );
}

type GiotRepeatProps = {
  sentence: string;
  phrases?: string[];
  chosenCount: number;
  onResult: (result: RepeatResult) => void;
  onAnswer: () => void;
  onMore: () => void;
};

/**
 * Y-03: listen-and-repeat card for one chosen Giọt sentence (SPEAKING.md §2.8).
 * Offers the primary path to answer the full question, or "Thêm ý" to add another idea chip.
 */
export function GiotRepeat({ sentence, phrases, chosenCount, onResult, onAnswer, onMore }: GiotRepeatProps) {
  return (
    <View style={styles.repeat}>
      <T kind="small" color="textSecondary">
        {chosenCount > 0 ? `Bạn đã có ${chosenCount} ý` : 'Chưa lưu ý nào vào khay từ khoá'}
      </T>
      <RepeatSentence
        sentence={sentence}
        phrases={phrases}
        autoPlay
        onResult={onResult}
        onNext={onAnswer}
        nextLabel="Trả lời cả câu hỏi"
      />
      <Button label="Thêm ý" variant="ghost" onPress={onMore} />
    </View>
  );
}

function IdeaChip({
  label,
  checked = false,
  subtle = false,
  icon,
  onPress,
}: {
  label: string;
  checked?: boolean;
  subtle?: boolean;
  icon?: IconName;
  onPress: () => void;
}) {
  const theme = useTheme();
  const bg = checked ? theme.successSoft : subtle ? theme.backgroundElement : theme.card;
  const border = checked ? theme.success : theme.border;
  const textColor = checked ? 'success' : subtle ? 'primary' : 'text';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={checked ? `${label}, đã chọn` : label}
      onPress={() => {
        feel('select');
        onPress();
      }}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: bg, borderColor: border, opacity: pressed ? 0.85 : 1 },
      ]}>
      <T kind="bodyBold" color={textColor} style={styles.flex}>
        {label}
      </T>
      {checked ? (
        <Icon name="check" size="sm" color="success" />
      ) : icon ? (
        <Icon name={icon} size="sm" color="primary" />
      ) : (
        <Icon name="chevron-right" size="sm" color="textSecondary" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pick: { gap: Spacing.two + 4 },
  mascotRow: { alignItems: 'center', gap: Spacing.two },
  bubble: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
  chips: { gap: Spacing.two },
  chip: {
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  repeat: { gap: Spacing.two },
});
