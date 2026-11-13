import { useState } from 'react';
import { View } from 'react-native';

import { ChoiceChips } from '@/components/choice';
import { Button, Card, Row, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { TOTAL_LESSONS } from '@/data/lessons';
import { aiConnected } from '@/services/feedback';
import { router } from 'expo-router';
import { BANDS, dayKey, formatBand, LEVELS, nextStepBand, streak } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { FIX_CATEGORIES, type FixCategory } from '@/lib/types';

const GOALS = [3, 5, 7] as const;

export default function ProfileScreen() {
  const { level, targetBand, weeklyGoal, xp, activeDays, completed, cards, notes, aiConsent, setLevel, setTargetBand, setWeeklyGoal, reset } =
    useStore();
  // "Favourite mistakes": the error types this learner repeats, so they can watch for them (CEFR B2 skill).
  const mistakeCounts = new Map<FixCategory, number>();
  for (const note of Object.values(notes)) {
    for (const fix of note.fixes) {
      if (fix.category && fix.category !== 'other') mistakeCounts.set(fix.category, (mistakeCounts.get(fix.category) ?? 0) + 1);
    }
  }
  const topMistakes = [...mistakeCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const [confirmReset, setConfirmReset] = useState(false);
  const levelLabel = LEVELS.find((l) => l.id === level)?.label ?? '';

  return (
    <Screen>
      <T kind="title" style={{ paddingTop: Spacing.two }}>
        Hồ sơ
      </T>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Stat value={String(Object.keys(completed).length)} label={`/${TOTAL_LESSONS} bài`} />
          <Stat value={String(activeDays.length)} label="ngày đã học" />
          <Stat value={String(streak(activeDays, dayKey()))} label="chuỗi ngày" />
          <Stat value={String(xp)} label="XP" />
        </Row>
        <T kind="small" color="textSecondary">
          Trình độ lúc bắt đầu: {levelLabel} · {cards.length} thẻ ôn
        </T>
      </Card>

      <Card>
        <T kind="bodyBold">Lỗi quen tay của bạn</T>
        {topMistakes.length > 0 ? (
          <>
            {topMistakes.map(([category, count]) => (
              <Row key={category} style={{ justifyContent: 'space-between' }}>
                <T>{FIX_CATEGORIES[category]}</T>
                <T kind="small" color="textSecondary">
                  {count} lần
                </T>
              </Row>
            ))}
            <T kind="small" color="textSecondary">
              Biết mình hay sai ở đâu là bước để tự sửa khi nói. Thẻ ôn tập sẽ nhắc lại các lỗi này.
            </T>
          </>
        ) : (
          <T kind="small" color="textSecondary">
            Khi đã kết nối AI, các lỗi bạn hay lặp lại (chia thì, đuôi -s, mạo từ…) sẽ được thống kê ở đây.
          </T>
        )}
      </Card>

      <Card>
        <T kind="bodyBold">Trình độ nói hiện tại</T>
        <T kind="small" color="textSecondary">
          Dùng để chọn bản “bước tiếp theo” (đang là khoảng {formatBand(nextStepBand(level, targetBand))}) và độ dài phù hợp.
        </T>
        <ChoiceChips
          options={LEVELS.map((l) => l.id)}
          value={level}
          onChange={setLevel}
          format={(id) => LEVELS.find((l) => l.id === id)?.cefr ?? id}
        />
      </Card>

      <Card>
        <T kind="bodyBold">Band mục tiêu</T>
        <T kind="small" color="textSecondary">
          Bản nâng cấp trong mỗi lần sửa bài sẽ hướng tới band này. Đổi lúc nào cũng được.
        </T>
        <ChoiceChips options={BANDS} value={targetBand} onChange={setTargetBand} format={formatBand} />
      </Card>

      <Card>
        <T kind="bodyBold">Mục tiêu mỗi tuần</T>
        <ChoiceChips options={GOALS} value={weeklyGoal as (typeof GOALS)[number]} onChange={setWeeklyGoal} format={(g) => `${g} ngày`} />
      </Card>

      <Card>
        <T kind="bodyBold">Quyền riêng tư và AI</T>
        <T kind="small" color="textSecondary">
          {aiConsent?.status === 'granted'
            ? 'Bạn cho phép gửi câu trả lời (dạng chữ) tới AI để chữa bài.'
            : 'Bạn chưa cho phép AI: phần sửa câu dùng bài mẫu, không gửi gì ra ngoài.'}
          {aiConnected ? '' : ' Bản build này chưa kết nối máy chủ AI.'} Tiến độ chỉ lưu trên máy này.
        </T>
        <Button label="Thay đổi lựa chọn AI" variant="secondary" icon="robot-happy-outline" onPress={() => router.push({ pathname: '/consent', params: { from: 'profile' } })} />
        <Button label="Chính sách quyền riêng tư" variant="ghost" icon="shield-account-outline" onPress={() => router.push('/privacy')} />
      </Card>

      {confirmReset ? (
        <Card tone="warningSoft">
          <T color="warning">Xoá toàn bộ tiến độ, sổ tay và thẻ ôn trên máy này? Không khôi phục được.</T>
          <Row>
            <View style={{ flex: 1 }}>
              <Button label="Giữ lại" variant="secondary" onPress={() => setConfirmReset(false)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Xoá hết"
                onPress={() => {
                  reset();
                  setConfirmReset(false);
                }}
              />
            </View>
          </Row>
        </Card>
      ) : (
        <Button label="Xoá dữ liệu và làm lại từ đầu" variant="ghost" onPress={() => setConfirmReset(true)} />
      )}
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T kind="heading">{value}</T>
      <T kind="small" color="textSecondary">
        {label}
      </T>
    </View>
  );
}
