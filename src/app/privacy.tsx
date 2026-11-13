// In-app privacy summary, plus links to the full public policy and terms (required by both stores).

import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';
import { Linking } from 'react-native';

import { Button, Card, Screen, T } from '@/components/ui';
import { AppConfig } from '@/config/app';

function Section({ title, children }: { title: string; children: string }) {
  return (
    <Card>
      <T kind="bodyBold">{title}</T>
      <T kind="small">{children}</T>
    </Card>
  );
}

export default function PrivacyScreen() {
  return (
    <Screen
      footer={<Button label="Đóng" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <T kind="title">Quyền riêng tư</T>
      <Section title="Trên điện thoại của bạn">
        Tiến độ, sổ tay, thẻ ôn tập và cài đặt được lưu trên máy này. EngCollo không có tài khoản và không đồng bộ lên mạng.
        Bạn xoá toàn bộ được trong Hồ sơ → “Xoá dữ liệu”.
      </Section>
      <Section title="Khi dùng AI (chỉ khi bạn đồng ý)">
        Câu trả lời dạng chữ, câu hỏi, trình độ và band mục tiêu được gửi qua máy chủ EngCollo tới Anthropic (Claude) để tạo
        bản sửa. Máy chủ EngCollo không lưu nội dung này; nhật ký chỉ ghi số lượng và mã lỗi.
      </Section>
      <Section title="Giọng nói">
        Khi bạn bấm micro, hệ điều hành (Apple hoặc Google) chuyển giọng nói thành chữ. EngCollo không nhận và không lưu âm
        thanh.
      </Section>
      <Section title="Báo cáo câu trả lời AI">
        Khi bạn báo cáo một câu trả lời của AI, đoạn chữ đó và lý do bạn chọn được gửi về EngCollo để xem xét và cải thiện.
      </Section>
      <Section title="Không quảng cáo, không theo dõi">
        EngCollo không dùng quảng cáo, không theo dõi bạn giữa các app và không bán dữ liệu.
      </Section>

      {AppConfig.privacyPolicyUrl ? (
        <Button label="Chính sách đầy đủ" variant="ghost" icon="open-in-new" onPress={() => WebBrowser.openBrowserAsync(AppConfig.privacyPolicyUrl!)} />
      ) : null}
      {AppConfig.termsUrl ? (
        <Button label="Điều khoản sử dụng" variant="ghost" icon="open-in-new" onPress={() => WebBrowser.openBrowserAsync(AppConfig.termsUrl!)} />
      ) : null}
      {AppConfig.supportEmail ? (
        <Button
          label={`Liên hệ: ${AppConfig.supportEmail}`}
          variant="ghost"
          icon="email-outline"
          onPress={() => Linking.openURL(`mailto:${AppConfig.supportEmail}`)}
        />
      ) : null}
    </Screen>
  );
}
