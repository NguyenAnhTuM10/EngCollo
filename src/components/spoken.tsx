import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dayLabel } from '@/lib/logic';
import type { QuestionSummary } from '@/lib/progress';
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
  onRetry,
  onPractice,
  onSample,
  hasGiot = false,
}: {
  lessonId: string;
  /** All turns of this question, oldest first. */
  turns: Turn[];
  summary: QuestionSummary;
  today: string;
  retryGoal: string;
  onRetry: () => void;
  onPractice: () => void;
  onSample: () => void;
  /** The question has "Học cùng Giọt" content: show the three-kind history line. */
  hasGiot?: boolean;
}) {
  const theme = useTheme();
  const { latest, count, retries, drills, saved } = summary;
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
          <ExtraRow icon="puzzle" title="Luyện kỹ cụm" line={drills > 0 ? `Đã luyện ${drills} lần` : 'Chưa luyện'} onPress={onPractice} />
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

function ExtraRow({ icon, title, line, onPress }: { icon: IconName; title: string; line: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.icon, { backgroundColor: theme.primarySoft }]}>
        <Icon name={icon} color="primary" />
      </View>
      <View style={styles.flex}>
        <T kind="bodyBold">{title}</T>
        <T color="textSecondary" numberOfLines={2}>
          {line}
        </T>
      </View>
      <Icon name="chevron-right" color="textSecondary" />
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
  pressed: { opacity: 0.85 },
  icon: { width: 40, height: 40, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  pill: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, minHeight: 48, justifyContent: 'center' },
});
