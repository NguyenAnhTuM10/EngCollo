import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { ChunkTurnSummary } from '@/lib/chunks-result';

import { Button, Card, Row, T } from './ui';

export function ChunksUsed({ summary }: { summary: ChunkTurnSummary }) {
  return (
    <Card style={styles.summary}>
      <Row style={styles.usageHeading}>
        <T kind="bodyBold">Bạn đã dùng</T>
        <T kind="bodyBold" color="primary">{summary.phraseLine}</T>
      </Row>
      <T>{summary.connectorLine}</T>
      <T numberOfLines={1}>Khung: {summary.patterns.length ? summary.patterns.join(' · ') : 'Chưa có'}</T>
      <T color="textSecondary">{summary.supportLine}</T>
    </Card>
  );
}

export function ChunksLearned({ summary, topicTitle, compact = false }: {
  summary: ChunkTurnSummary;
  topicTitle: string;
  compact?: boolean;
}) {
  return (
    <>
      {summary.acknowledged.length > 0 ? (
        <T color="success" numberOfLines={compact ? 2 : undefined}>
          <T kind="bodyBold" color="success">Bạn đã học xong {summary.acknowledged.length} cụm: </T>
          {summary.acknowledged.join(', ')}
        </T>
      ) : null}
      <T kind="bodyBold" color="success">{topicTitle}: {summary.topic.done}/{summary.topic.total} cụm</T>
    </>
  );
}

type Next = NonNullable<ChunkTurnSummary['next']>;

export function ChunksNext({ next, onNext }: { next: Next; onNext: (next: Next) => void }) {
  return (
    <Card tone="primarySoft">
      <T kind="bodyBold" color="primary">Tiếp theo</T>
      <T kind="heading">{next.label}</T>
      <T>{next.reason}</T>
      <Button label="Học tiếp" variant="secondary" onPress={() => onNext(next)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { paddingVertical: Spacing.two, gap: 0 },
  usageHeading: { justifyContent: 'space-between', flexWrap: 'wrap' },
});
