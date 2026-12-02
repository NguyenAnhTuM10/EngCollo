import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayLabel } from '@/lib/logic';
import type { QuestionSummary } from '@/lib/progress';
import type { otherPhrasesFor } from '@/lib/sentence';
import type { Collocation, Turn } from '@/lib/types';

import { PhraseSheet } from './result';
import { Card, Icon, Row, Sheet, T, type IconName } from './ui';

/**
 * Q-02: a question that was already spoken. The latest turn, "Học thêm" parts with their own progress,
 * the phrases saved from this question. Old turns are always kept (SPEAKING.md §2.6).
 */
export function SpokenBody({
  lessonId,
  turns,
  summary,
  today,
  retryGoal,
  otherPhrases,
  onLearnOtherPhrases,
  onRetry,
  onPractice,
  onSample,
  onExpand,
  onReframe,
  onPhraseSample,
  onFreeBuild,
  hasGiot = false,
}: {
  lessonId: string;
  /** All turns of this question, oldest first. */
  turns: Turn[];
  summary: QuestionSummary;
  today: string;
  retryGoal: string;
  otherPhrases: ReturnType<typeof otherPhrasesFor>;
  onLearnOtherPhrases: () => void;
  onRetry: () => void;
  onPractice: () => void;
  onSample: () => void;
  onExpand?: () => void;
  onReframe?: () => void;
  onPhraseSample?: () => void;
  onFreeBuild?: () => void;
  /** The question has "Học cùng Giọt" content: show the three-kind history line. */
  hasGiot?: boolean;
}) {
  const theme = useTheme();
  const { latest, count, retries, drills, expansions, reframes, phraseSamples, freeBuilds, saved } = summary;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [phrase, setPhrase] = useState<Collocation | null>(null);
  const history = [...turns].reverse();

  return (
    <View style={styles.stack}>
      <Card>
        <T kind="caption" color="textSecondary">
          {`Lượt gần nhất${latest?.date ? ` · ${dayLabel(latest.date, today)}` : ''}`}
        </T>
        <T numberOfLines={2}>{latest?.natural ?? ''}</T>
        {hasGiot || summary.kinds.repeat > 0 || summary.kinds.keywords > 0 ? (
          <T kind="small" color="textSecondary">
            {`Nhắc theo mẫu ${summary.kinds.repeat} · Kể theo từ khoá ${summary.kinds.keywords} · Tự trả lời ${summary.kinds.free}`}
          </T>
        ) : null}
        <Pressable accessibilityRole="button" onPress={() => setHistoryOpen(true)} style={styles.link}>
          <T kind="small" color="primary" style={styles.bold}>
            {`Đã nói ${count} lần · Xem lịch sử ›`}
          </T>
        </Pressable>
      </Card>

      {otherPhrases?.kind === 'pick' ? (
        <ExtraRow
          icon="view-grid-plus-outline"
          title={otherPhrases.label}
          line={otherPhrases.preview}
          onPress={onLearnOtherPhrases}
          highlighted
        />
      ) : otherPhrases?.kind === 'complete' ? (
        <Row style={styles.complete}>
          <Icon name="check-circle-outline" color="success" />
          <T kind="bodyBold" color="success">{otherPhrases.label}</T>
        </Row>
      ) : null}

      <View style={styles.tight}>
        <T kind="caption" color="textSecondary">
          Học thêm
        </T>
        <Card style={styles.extras}>
          <ExtraRow
            icon="microphone-outline"
            title="Nói lại"
            line={`${retries > 0 ? `Đã nói lại ${retries} lần` : 'Chưa nói lại'} · ${retryGoal}`}
            onPress={onRetry}
          />
          <ExtraRow icon="puzzle" title={latest?.mode === 'chunks' ? 'Luyện sâu cụm' : 'Luyện kỹ cụm'} line={drills > 0 ? `Đã luyện ${drills} lần` : 'Chưa luyện'} onPress={onPractice} />
          {onFreeBuild ? (
            <ExtraRow
              icon="puzzle-outline"
              title="Ráp câu với cụm từ bản sửa"
              line={freeBuilds > 0 ? `Đã ráp ${freeBuilds} lần` : 'Ráp câu theo khung'}
              onPress={onFreeBuild}
            />
          ) : null}
          {onExpand ? (
            <ExtraRow icon="arrow-expand-horizontal" title="Mở rộng câu" line={expansions > 0 ? `Đã mở rộng ${expansions} lần` : 'Thêm lý do rồi thêm ý đối lập'} onPress={onExpand} />
          ) : null}
          {onReframe ? (
            <ExtraRow icon="swap-horizontal" title="Đổi khung" line={reframes > 0 ? `Đã đổi khung ${reframes} lần` : 'Nói cùng ý bằng khung khác'} onPress={onReframe} />
          ) : null}
          {onPhraseSample ? (
            <ExtraRow
              icon="text-box-outline"
              title="Bài mẫu từ cụm của bạn"
              line={phraseSamples > 0 ? `Đã học ${phraseSamples} lần` : 'Nghe bài và điền cụm'}
              onPress={onPhraseSample}
            />
          ) : null}
          <ExtraRow icon="book-open-variant" title="Bài mẫu chủ đề" line="Bài mẫu dễ và nâng cao" onPress={onSample} />
        </Card>
      </View>

      {saved.length > 0 ? (
        <View style={styles.tight}>
          <T kind="caption" color="textSecondary">
            Cụm đã lưu
          </T>
          <Row style={styles.wrap}>
            {saved.map((c) => (
              <Pressable
                key={c.phrase}
                accessibilityRole="button"
                accessibilityLabel={`Xem cụm ${c.phrase}`}
                onPress={() => setPhrase(c)}
                style={[styles.pill, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <T kind="small" color="primary" style={styles.bold}>
                  {c.phrase}
                </T>
              </Pressable>
            ))}
          </Row>
        </View>
      ) : null}

      <Sheet open={historyOpen} title="Lịch sử" onClose={() => setHistoryOpen(false)}>
        {history.map((t, i) => (
          <Card key={i}>
            <T kind="caption" color="textSecondary">
              {[dayLabel(t.date, today), t.attempt > 1 ? `lần ${t.attempt}` : ''].filter(Boolean).join(' · ')}
            </T>
            <T>{t.transcript.trim() ? t.transcript : 'Lượt cũ, chưa lưu câu bạn nói'}</T>
            <T kind="small" color="textSecondary" numberOfLines={1}>
              {t.natural}
            </T>
          </Card>
        ))}
      </Sheet>
      <PhraseSheet lessonId={lessonId} phrase={phrase} onClose={() => setPhrase(null)} />
    </View>
  );
}

function ExtraRow({ icon, title, line, onPress, highlighted = false }: { icon: IconName; title: string; line: string; onPress: () => void; highlighted?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        highlighted && [styles.highlighted, { backgroundColor: theme.successSoft, borderColor: theme.successBright }],
        pressed && styles.pressed,
      ]}>
      <View style={[styles.icon, { backgroundColor: highlighted ? theme.card : theme.primarySoft }]}>
        <Icon name={icon} color={highlighted ? 'success' : 'primary'} />
      </View>
      <View style={styles.flex}>
        <T kind="bodyBold">{title}</T>
        <T color={highlighted ? 'success' : 'textSecondary'} numberOfLines={highlighted ? 1 : 2}>
          {line}
        </T>
      </View>
      <Icon name="chevron-right" color={highlighted ? 'success' : 'textSecondary'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.two + Spacing.half },
  tight: { gap: Spacing.two },
  flex: { flex: 1 },
  wrap: { flexWrap: 'wrap' },
  bold: { fontWeight: '700' },
  link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  extras: { gap: 0, paddingHorizontal: Spacing.two, paddingVertical: Spacing.half },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 56,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.one,
  },
  highlighted: {
    minHeight: 64,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.two,
  },
  pressed: { opacity: 0.85 },
  icon: { width: 40, height: 40, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  complete: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one },
  pill: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, minHeight: 48, justifyContent: 'center' },
});
