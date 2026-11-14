import { StyleSheet, View } from 'react-native';

import { Radius, softShadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Mascot } from './fun';
import { Icon, ProgressBar, Row, T, type IconName } from './ui';

/** Fixed bar above a journey map: streak, XP and a goal, plus a one-line greeting and the week's progress. */
export function JourneyHeader({
  streakDays,
  xp,
  goal,
  message,
  week,
  notice = null,
}: {
  streakDays: number;
  xp: number;
  goal: { icon: IconName; value: string; label: string };
  message: string;
  week: { done: number; goal: number };
  notice?: string | null;
}) {
  const theme = useTheme();
  return (
    <View style={[styles.header, { backgroundColor: 'rgba(255,255,255,0.94)', borderColor: theme.border, boxShadow: softShadow(theme.shadow) }]}>
      <Row style={styles.stats}>
        <Stat icon="water" color="aqua" value={streakDays} label="ngày liên tiếp" />
        <Stat icon="star-four-points" color="primary" value={xp} label="XP" />
        <Stat icon={goal.icon} color="success" value={goal.value} label={goal.label} />
      </Row>
      <Row style={styles.greet}>
        <Mascot mood="idle" size={36} />
        <View style={styles.flex}>
          <T kind="small" style={styles.bold} numberOfLines={2}>
            {message}
          </T>
          <Row style={styles.week}>
            <View style={styles.flex}>
              <ProgressBar value={week.done / week.goal} tone="success" />
            </View>
            <T kind="small" color="textSecondary">
              {Math.min(week.done, week.goal)}/{week.goal} ngày tuần này
            </T>
          </Row>
        </View>
      </Row>
      {notice ? (
        <Row style={styles.notice}>
          <Icon name="information-outline" size="sm" color="warning" />
          <T kind="small" color="warning" style={styles.flex}>
            {notice}
          </T>
        </Row>
      ) : null}
    </View>
  );
}

function Stat({ icon, color, value, label }: { icon: IconName; color: 'aqua' | 'primary' | 'success'; value: number | string; label: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Icon name={icon} color={color} />
      <T kind="heading" color={color === 'aqua' ? 'text' : color}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  header: {
    marginHorizontal: Spacing.three,
    marginTop: Spacing.two,
    marginBottom: Spacing.two,
    padding: Spacing.two + 4,
    gap: Spacing.two,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  stats: { justifyContent: 'space-between' },
  stat: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, minHeight: 36 },
  greet: { alignItems: 'center', gap: Spacing.two },
  week: { gap: Spacing.two },
  notice: { alignItems: 'flex-start', gap: Spacing.one },
});
