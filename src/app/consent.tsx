// Explicit consent before any learner text is sent to a third-party AI (App Store guideline 5.1.2(i)).
// Shown once after onboarding and reachable again from Profile to change the choice.

import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Mascot } from '@/components/fun';
import { Button, Card, Icon, Row, Screen, T, Tag, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/lib/store';

function Line({ icon, children }: { icon: IconName; children: string }) {
  return (
    <Row style={styles.line}>
      <Icon name={icon} size="sm" color="primary" />
      <T kind="small" style={styles.flex}>
        {children}
      </T>
    </Row>
  );
}

export default function ConsentScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const consent = useStore((s) => s.aiConsent);
  const setAiConsent = useStore((s) => s.setAiConsent);

  const choose = (status: 'granted' | 'declined') => {
    setAiConsent(status);
    if (from === 'profile' && router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Đồng ý, dùng AI để chữa bài" icon="check" onPress={() => choose('granted')} />
          <Button label="Không, chỉ dùng bài mẫu" variant="secondary" onPress={() => choose('declined')} />
        </>
      }>
      <View style={styles.hero}>
        <Mascot mood="idle" size={80} />
        <T kind="title">Dữ liệu của bạn và AI</T>
        {consent ? (
          <Tag label={consent.status === 'granted' ? 'Bạn đang cho phép' : 'Bạn đang không cho phép'} tone="neutral" />
        ) : null}
      </View>

      <Card>
        <T kind="bodyBold">Khi bạn bấm “Gửi để chữa bài”, EngCollo gửi:</T>
        <Line icon="text">Câu trả lời tiếng Anh bạn vừa viết hoặc nói (dạng chữ) và câu hỏi đang luyện.</Line>
        <Line icon="chart-line">Trình độ và band mục tiêu bạn chọn, để bản sửa vừa sức.</Line>
        <T kind="bodyBold" style={styles.gapTop}>
          Gửi tới:
        </T>
        <Line icon="server">Máy chủ của EngCollo, chỉ để chuyển tiếp. Máy chủ không lưu câu trả lời của bạn.</Line>
        <Line icon="robot-happy-outline">
          Anthropic, công ty làm ra AI Claude, để tạo bản sửa. Theo chính sách của Anthropic, dữ liệu gửi qua API không
          được dùng để huấn luyện AI.
        </Line>
      </Card>

      <Card tone="backgroundElement">
        <T kind="bodyBold">Không gửi</T>
        <Line icon="account-off-outline">Tên, email, danh bạ, vị trí hay bất kỳ thông tin nhận dạng nào.</Line>
        <Line icon="microphone-off">
          Giọng nói: nếu bạn dùng nút micro, Apple (iPhone) hoặc Google (Android) chuyển giọng thành chữ; EngCollo chỉ
          nhận phần chữ.
        </Line>
      </Card>

      <T kind="small" color="textSecondary">
        Không đồng ý cũng không sao: mọi bài vẫn học được, phần sửa câu sẽ là bài mẫu có sẵn. Bạn đổi ý được bất cứ lúc
        nào trong Hồ sơ.
      </T>
      <Button label="Đọc chính sách quyền riêng tư" variant="ghost" icon="shield-account-outline" onPress={() => router.push('/privacy')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.four },
  line: { alignItems: 'flex-start' },
  flex: { flex: 1 },
  gapTop: { paddingTop: Spacing.two },
});
