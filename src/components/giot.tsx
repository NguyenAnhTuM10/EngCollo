import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { RepeatResult } from '@/lib/diff';
import { ideaPage, sampleScore } from '@/lib/giot';
import { feel } from '@/lib/motion';
import type { GiotIdea, GiotLesson, GiotOption, GiotSample } from '@shared/content';

import { Mascot } from './fun';
import { RepeatSentence } from './repeat';
import { Button, Card, Icon, Row, T, type IconName } from './ui';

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

/** Y-01: Giọt asks what to tell; two large choices (SPEAKING.md §2.8). */
export function GiotStart({
  question,
  giot,
  onIdeas,
  onSamples,
}: {
  question: string;
  giot: GiotLesson;
  onIdeas: () => void;
  onSamples: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.pick}>
      <T kind="small" color="textSecondary" numberOfLines={2}>
        {question}
      </T>
      <Row style={styles.mascotRow}>
        <Mascot mood="idle" size={44} />
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <T kind="bodyBold">{giot.ask}</T>
        </View>
      </Row>
      <BigChoice icon="lightbulb-outline" title="Gợi ý cho mình" line="Chạm chọn ý, có ngay một câu để nói" onPress={onIdeas} />
      <BigChoice icon="headphones" title="Nghe một bài mẫu" line="Nghe một câu rồi nhắc lại ngay" onPress={onSamples} />
    </View>
  );
}

function BigChoice({ icon, title, line, onPress }: { icon: IconName; title: string; line: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${line}`}
      onPress={() => {
        feel('select');
        onPress();
      }}
      style={({ pressed }) => [
        styles.big,
        { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      <View style={[styles.bigIcon, { backgroundColor: theme.primarySoft }]}>
        <Icon name={icon} color="primary" />
      </View>
      <View style={styles.flex}>
        <T kind="heading">{title}</T>
        <T kind="small" color="textSecondary">
          {line}
        </T>
      </View>
      <Icon name="chevron-right" color="textSecondary" />
    </Pressable>
  );
}

/** Lists the sample answers of a question: Vietnamese title, sentence count and phrase tags. */
export function GiotSamples({ samples, onPick }: { samples: GiotSample[]; onPick: (sample: GiotSample) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.pick}>
      <T kind="bodyBold">Chọn một bài mẫu để nghe và nhắc lại</T>
      {samples.map((sample) => (
        <Pressable
          key={sample.id}
          accessibilityRole="button"
          accessibilityLabel={`${sample.title}, ${sample.sentences.length} câu`}
          onPress={() => {
            feel('select');
            onPick(sample);
          }}
          style={({ pressed }) => [
            styles.sampleCard,
            { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
          ]}>
          <Row style={styles.sampleHead}>
            <T kind="bodyBold" style={styles.flex}>
              {sample.title}
            </T>
            <T kind="small" color="textSecondary">{`${sample.sentences.length} câu`}</T>
          </Row>
          <Row style={styles.tags}>
            {/* English phrases stay in normal case (the kit's Tag upper-cases its label). */}
            {sample.phrases.map((phrase) => (
              <View key={phrase} style={[styles.phraseTag, { backgroundColor: theme.successSoft }]}>
                <T kind="small" color="success" style={styles.phraseTagText}>
                  {phrase}
                </T>
              </View>
            ))}
          </Row>
        </Pressable>
      ))}
    </View>
  );
}

/** One sentence of a sample run: "Câu i/n", listen and repeat, then "Câu tiếp" / "Xem kết quả". */
export function GiotSampleRun({
  sample,
  index,
  onResult,
  onNext,
}: {
  sample: GiotSample;
  index: number;
  onResult: (result: RepeatResult) => void;
  onNext: () => void;
}) {
  const last = index >= sample.sentences.length - 1;
  return (
    <View style={styles.repeat}>
      <T kind="small" color="textSecondary">
        {`Câu ${index + 1}/${sample.sentences.length} · ${sample.title}`}
      </T>
      <RepeatSentence
        key={`${sample.id}#${index}`}
        sentence={sample.sentences[index]}
        phrases={sample.phrases}
        autoPlay
        onResult={onResult}
        onNext={onNext}
        nextLabel={last ? 'Xem kết quả' : 'Câu tiếp'}
      />
    </View>
  );
}

/** End of a sample run: how many sentences were repeated in full, gently; Xong or try with own ideas. */
export function GiotSampleDone({
  count,
  results,
  onDone,
  onOwnIdeas,
}: {
  count: number;
  results: (RepeatResult | null | undefined)[];
  onDone: () => void;
  onOwnIdeas: () => void;
}) {
  const score = sampleScore(results, count);
  return (
    <View style={styles.pick}>
      <Row style={styles.mascotRow}>
        <Mascot mood="happy" size={56} />
        <T kind="heading" style={styles.flex}>
          {`Bạn nhắc trọn ${score.complete}/${score.total} câu`}
        </T>
      </Row>
      <Card>
        {score.gaps.map((gap, k) => {
          if (gap === null && results[k]?.complete) return null;
          return (
            <T key={k} color="textSecondary">
              {gap === null ? `Câu ${k + 1}: chưa nhắc` : gap ? `Câu ${k + 1}: còn thiếu ${gap}` : `Câu ${k + 1}: gần được rồi`}
            </T>
          );
        })}
        {score.complete === score.total ? <T color="textSecondary">Câu nào bạn cũng nhắc trọn, rất tốt.</T> : null}
      </Card>
      <Button label="Xong" onPress={onDone} />
      <Button label="Thử trả lời bằng ý của mình" variant="secondary" onPress={onOwnIdeas} />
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
  big: {
    minHeight: 72,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 4,
  },
  bigIcon: { width: 44, height: 44, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  sampleCard: {
    minHeight: 72,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
    gap: Spacing.two,
  },
  sampleHead: { alignItems: 'center', gap: Spacing.two },
  tags: { flexWrap: 'wrap', gap: Spacing.one },
  phraseTag: { borderRadius: Radius.pill, paddingHorizontal: Spacing.two, paddingVertical: 2 },
  phraseTagText: { fontWeight: '700' },
});
