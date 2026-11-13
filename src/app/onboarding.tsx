import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ChoiceChips, ChoiceRow } from '@/components/choice';
import { Button, Card, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { BANDS, formatBand, LEVELS, suggestTarget, type Band, type Level } from '@/lib/logic';
import { useStore } from '@/lib/store';

const GOALS = [3, 5, 7] as const;

export default function Onboarding() {
  const finish = useStore((s) => s.finishOnboarding);
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<Level>('l5');
  const [target, setTarget] = useState<Band>(suggestTarget('l5'));
  const [goal, setGoal] = useState<number>(3);

  const pickLevel = (next: Level) => {
    setLevel(next);
    setTarget(suggestTarget(next));
  };

  const done = () => {
    finish(level, target, goal);
    router.replace('/');
  };

  const footer =
    step < 2 ? (
      <Button label="Tiếp tục" onPress={() => setStep(step + 1)} />
    ) : (
      <Button label="Bắt đầu học" onPress={done} />
    );

  return (
    <Screen footer={footer}>
      <View style={{ gap: Spacing.one, paddingTop: Spacing.four }}>
        <T kind="caption" color="primary">
          Bước {step + 1}/3
        </T>
        {step === 0 ? (
          <>
            <T kind="title">Chào bạn 👋</T>
            <T color="textSecondary">
              Ở đây bạn tự trả lời trước, rồi mình giúp bạn nói tự nhiên hơn từng chút một. Bạn đang ở khoảng trình độ
              nào?
            </T>
          </>
        ) : step === 1 ? (
          <>
            <T kind="title">Bạn muốn hướng tới band nào?</T>
            <T color="textSecondary">
              Mỗi lần sửa bài, bạn sẽ thấy thêm một bản diễn đạt ở band này. Mình gợi ý cao hơn hiện tại một bậc để vừa
              sức.
            </T>
          </>
        ) : (
          <>
            <T kind="title">Mỗi tuần bạn muốn học mấy ngày?</T>
            <T color="textSecondary">Chọn mức thoải mái thôi. Nghỉ một ngày cũng không mất chuỗi.</T>
          </>
        )}
      </View>

      {step === 0 ? (
        <View accessibilityRole="radiogroup" style={{ gap: Spacing.two }}>
          {LEVELS.map((l) => (
            <ChoiceRow key={l.id} title={l.label} hint={l.hint} selected={l.id === level} onPress={() => pickLevel(l.id)} />
          ))}
          <T kind="small" color="textSecondary">
            Chưa chắc cũng không sao, bạn đổi lại được trong Hồ sơ.
          </T>
        </View>
      ) : step === 1 ? (
        <>
          <ChoiceChips options={BANDS} value={target} onChange={setTarget} format={formatBand} />
          <Card tone="backgroundElement">
            <T kind="small" color="textSecondary">
              Mỗi lần sửa bài, bạn sẽ thấy bản “bước tiếp theo” (cao hơn trình độ hiện tại khoảng 1 band) trước, còn bản
              band {formatBand(target)} để dành xem sau. Đây là cách diễn đạt hướng tới band đó, không phải điểm thi chính
              thức.
            </T>
          </Card>
          <Card tone="primarySoft">
            <T kind="small">
              Nói thật với bạn: từ B1 lên Speaking 6.5 thường cần vài trăm giờ học có hướng dẫn. Mỗi ngày 10–15 phút ở đây
              là phần luyện nói; nghe và đọc thêm bên ngoài sẽ giúp bạn đi nhanh hơn. Đi chậm mà đều là được.
            </T>
          </Card>
        </>
      ) : (
        <ChoiceChips options={GOALS} value={goal} onChange={setGoal} format={(g) => `${g} ngày`} />
      )}

      {step > 0 ? <Button label="Quay lại" variant="ghost" onPress={() => setStep(step - 1)} /> : null}
    </Screen>
  );
}
