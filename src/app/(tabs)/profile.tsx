import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChoiceChips } from '@/components/choice';
import { Button, Card, Icon, Row, Screen, Sheet, T, type IconName } from '@/components/ui';
import { Fonts, PALETTES, Radius, Spacing, THEME_IDS, THEME_LABELS } from '@/constants/theme';
import { TOTAL_LESSONS } from '@/data/lessons';
import { useTheme } from '@/hooks/use-theme';
import { aiConnected } from '@/services/feedback';
import { BANDS, dayKey, formatBand, LEVELS, nextStepBand, streak } from '@/lib/logic';
import type { ThemeId } from '@/constants/palettes';
import { useStore } from '@/lib/store';
import { FIX_CATEGORIES, type FixCategory } from '@/lib/types';

const GOALS = [3, 5, 7] as const;

type Panel = 'level' | 'band' | 'goal' | 'theme' | 'ai' | 'reset';

/** Stats and "favourite mistakes" up top; every setting is one row that opens its own sheet. */
export default function ProfileScreen() {
  const { level, targetBand, weeklyGoal, xp, activeDays, completed, cards, notes, aiConsent, theme: themeId, setTheme, setLevel, setTargetBand, setWeeklyGoal, reset } =
    useStore();
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = () => setPanel(null);

  // "Favourite mistakes": the error types this learner repeats, so they can watch for them (CEFR B2 skill).
  const mistakeCounts = new Map<FixCategory, number>();
  for (const note of Object.values(notes)) {
    for (const fix of note.fixes) {
      if (fix.category && fix.category !== 'other') mistakeCounts.set(fix.category, (mistakeCounts.get(fix.category) ?? 0) + 1);
    }
  }
  const topMistakes = [...mistakeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const levelInfo = LEVELS.find((l) => l.id === level);

  return (
    <Screen>
      <T kind="title" style={{ paddingTop: Spacing.two }}>
        Hồ sơ
      </T>

      <Card>
        <Row style={styles.between}>
          <Stat value={String(Object.keys(completed).length)} label={`/${TOTAL_LESSONS} bài`} />
          <Stat value={String(activeDays.length)} label="ngày đã học" />
          <Stat value={String(streak(activeDays, dayKey()))} label="chuỗi ngày" />
          <Stat value={String(xp)} label="XP" />
        </Row>
        <T kind="small" color="textSecondary">
          {cards.length} thẻ ôn · tiến độ chỉ lưu trên máy này
        </T>
      </Card>

      <Card>
        <T kind="bodyBold">Lỗi quen tay của bạn</T>
        {topMistakes.length > 0 ? (
          topMistakes.map(([category, count]) => (
            <Row key={category} style={styles.between}>
              <T>{FIX_CATEGORIES[category]}</T>
              <T kind="small" color="textSecondary">
                {count} lần
              </T>
            </Row>
          ))
        ) : (
          <T kind="small" color="textSecondary">
            Khi đã kết nối AI, các lỗi bạn hay lặp lại (chia thì, đuôi -s, mạo từ…) sẽ hiện ở đây để bạn tự để ý.
          </T>
        )}
      </Card>

      <Card style={styles.list}>
        <SettingRow icon="signal-cellular-2" label="Trình độ nói" value={levelInfo?.cefr ?? ''} onPress={() => setPanel('level')} />
        <SettingRow icon="flag-checkered" label="Band mục tiêu" value={formatBand(targetBand)} onPress={() => setPanel('band')} />
        <SettingRow icon="calendar-check" label="Mục tiêu mỗi tuần" value={`${weeklyGoal} ngày`} onPress={() => setPanel('goal')} />
        <SettingRow icon="palette-outline" label="Giao diện" value={THEME_LABELS[themeId]} onPress={() => setPanel('theme')} />
        <SettingRow
          icon="robot-happy-outline"
          label="AI và quyền riêng tư"
          value={aiConsent?.status === 'granted' ? 'Đã cho phép' : 'Chưa cho phép'}
          onPress={() => setPanel('ai')}
        />
        <SettingRow icon="delete-outline" label="Xoá dữ liệu, học lại từ đầu" danger onPress={() => setPanel('reset')} last />
      </Card>

      <Sheet open={panel === 'level'} title="Trình độ nói hiện tại" onClose={close}>
        <T kind="small" color="textSecondary">
          Dùng để chọn bản “bước tiếp theo” (đang là khoảng {formatBand(nextStepBand(level, targetBand))}) và độ dài câu trả lời phù hợp.
        </T>
        <ChoiceChips options={LEVELS.map((l) => l.id)} value={level} onChange={setLevel} format={(id) => LEVELS.find((l) => l.id === id)?.cefr ?? id} />
        <T kind="small">{levelInfo?.label}</T>
        <T kind="small" color="textSecondary">
          {levelInfo?.hint}
        </T>
      </Sheet>

      <Sheet open={panel === 'band'} title="Band mục tiêu" onClose={close}>
        <T kind="small" color="textSecondary">
          Bản nâng cấp trong mỗi lần sửa bài sẽ hướng tới band này. Đổi lúc nào cũng được.
        </T>
        <ChoiceChips options={BANDS} value={targetBand} onChange={setTargetBand} format={formatBand} />
      </Sheet>

      <Sheet open={panel === 'goal'} title="Mục tiêu mỗi tuần" onClose={close}>
        <T kind="small" color="textSecondary">
          Số ngày bạn muốn học mỗi tuần. Nghỉ một ngày không mất chuỗi.
        </T>
        <ChoiceChips options={GOALS} value={weeklyGoal as (typeof GOALS)[number]} onChange={setWeeklyGoal} format={(g) => `${g} ngày`} />
      </Sheet>

      <Sheet open={panel === 'theme'} title="Giao diện" onClose={close}>
        <T kind="small" color="textSecondary">
          Chỉ đổi màu nhấn (nút, thẻ câu hỏi, thẻ nhãn). Nền và bản đồ giữ nguyên. Đổi lúc nào cũng được.
        </T>
        {THEME_IDS.map((id) => (
          <ThemeCard key={id} id={id} selected={id === themeId} onPress={() => setTheme(id)} />
        ))}
      </Sheet>

      <Sheet open={panel === 'ai'} title="AI và quyền riêng tư" onClose={close}>
        <T>
          {aiConsent?.status === 'granted'
            ? 'Bạn cho phép gửi câu trả lời (dạng chữ) tới AI để chữa bài.'
            : 'Bạn chưa cho phép AI: phần sửa câu dùng bài mẫu, không gửi gì ra ngoài.'}
          {aiConnected ? '' : ' Bản build này chưa kết nối máy chủ AI.'}
        </T>
        <Button
          label="Thay đổi lựa chọn AI"
          variant="secondary"
          icon="robot-happy-outline"
          onPress={() => {
            close();
            router.push({ pathname: '/consent', params: { from: 'profile' } });
          }}
        />
        <Button
          label="Chính sách quyền riêng tư"
          variant="ghost"
          icon="shield-account-outline"
          onPress={() => {
            close();
            router.push('/privacy');
          }}
        />
      </Sheet>

      <Sheet open={panel === 'reset'} title="Xoá dữ liệu?" onClose={close}>
        <T color="warning">Xoá toàn bộ tiến độ, sổ tay và thẻ ôn trên máy này? Không khôi phục được.</T>
        <Row>
          <View style={styles.flex}>
            <Button label="Giữ lại" variant="secondary" onPress={close} />
          </View>
          <View style={styles.flex}>
            <Button
              label="Xoá hết"
              onPress={() => {
                reset();
                close();
              }}
            />
          </View>
        </Row>
      </Sheet>
    </Screen>
  );
}

function SettingRow({
  icon,
  label,
  value,
  danger = false,
  last = false,
  onPress,
}: {
  icon: IconName;
  label: string;
  value?: string;
  danger?: boolean;
  last?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.border, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Icon name={icon} size="sm" color={danger ? 'warning' : 'primary'} />
      <T color={danger ? 'warning' : 'text'} style={styles.flex}>
        {label}
      </T>
      {value ? (
        <T kind="small" color="textSecondary">
          {value}
        </T>
      ) : null}
      <Icon name="chevron-right" size="sm" color="textSecondary" />
    </Pressable>
  );
}

/** One theme as it will look: tinted question card, a button, its name; ✓ on the one in use. */
function ThemeCard({ id, selected, onPress }: { id: ThemeId; selected: boolean; onPress: () => void }) {
  const current = useTheme();
  const p = PALETTES[id];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={THEME_LABELS[id]}
      onPress={onPress}
      style={[styles.themeCard, { backgroundColor: current.card, borderColor: selected ? p.primary : current.border, borderWidth: selected ? 2 : 1 }]}>
      <View style={[styles.themeQuestion, { backgroundColor: p.questionBg === 'transparent' ? current.backgroundElement : p.questionBg }]}>
        <Text style={[styles.themeQuestionText, { color: p.questionText }]}>
          Do you work or{' '}
          <Text style={p.marker === 'transparent' ? undefined : { backgroundColor: p.marker }}>study</Text>?
        </Text>
      </View>
      <View style={styles.themeFoot}>
        <View style={[styles.themeButton, { backgroundColor: p.accent }]}>
          <Text style={[styles.themeButtonText, { color: p.onAccent }]}>Tiếp tục</Text>
        </View>
        <T kind="bodyBold" style={styles.flex}>
          {THEME_LABELS[id]}
        </T>
        {selected ? <Icon name="check-circle" color="primary" label="Đang dùng" /> : null}
      </View>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <T kind="heading">{value}</T>
      <T kind="small" color="textSecondary">
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { justifyContent: 'space-between' },
  stat: { flex: 1, alignItems: 'center' },
  list: { paddingVertical: Spacing.one, gap: 0 },
  themeCard: { borderRadius: Radius.md, padding: Spacing.two + 2, gap: Spacing.two, minHeight: 48 },
  themeQuestion: { borderRadius: Radius.sm, padding: Spacing.three },
  themeQuestionText: { fontFamily: Fonts.headingSemi, fontSize: 18, lineHeight: 28 },
  themeFoot: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  themeButton: { minHeight: 48, paddingHorizontal: Spacing.four, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  themeButtonText: { fontFamily: Fonts.bodyBold, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 52 },
});
