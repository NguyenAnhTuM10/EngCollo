import { useState } from 'react';
import { View } from 'react-native';

import { SpeakButton } from '@/components/lesson';
import { Button, Card, Icon, Row, Screen, T, Tag } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { dayKey, isDue, MAX_BOX } from '@/lib/logic';
import { useStore } from '@/lib/store';

export default function ReviewScreen() {
  const cards = useStore((s) => s.cards);
  const rateCard = useStore((s) => s.rateCard);
  const [flipped, setFlipped] = useState(false);

  const today = dayKey();
  const due = cards.filter((c) => isDue(c.due, today));
  const card = due[0];

  const rate = (remembered: boolean) => {
    if (!card) return;
    rateCard(card.id, remembered);
    setFlipped(false);
  };

  if (!card) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.six }}>
          <Icon name={cards.length === 0 ? 'cards-outline' : 'check-decagram'} size="xl" color={cards.length === 0 ? 'textSecondary' : 'success'} />
          <T kind="heading">{cards.length === 0 ? 'Chưa có thẻ ôn nào' : 'Hôm nay ôn xong rồi'}</T>
          <T color="textSecondary" style={{ textAlign: 'center' }}>
            {cards.length === 0
              ? 'Học xong một bài, các cụm từ và lỗi của bạn sẽ xuất hiện ở đây.'
              : `Bạn có ${cards.length} thẻ. Thẻ tiếp theo sẽ quay lại đúng lúc bạn sắp quên.`}
          </T>
        </View>
      </Screen>
    );
  }

  const isPhrase = card.kind === 'phrase';
  const footer = flipped ? (
    <Row>
      <View style={{ flex: 1 }}>
        <Button label="Chưa nhớ" variant="secondary" onPress={() => rate(false)} />
      </View>
      <View style={{ flex: 1 }}>
        <Button label="Nhớ rồi" onPress={() => rate(true)} />
      </View>
    </Row>
  ) : (
    <Button label="Lật thẻ" onPress={() => setFlipped(true)} />
  );

  return (
    <Screen footer={footer}>
      <Row style={{ justifyContent: 'space-between', paddingTop: Spacing.two }}>
        <T kind="title">Ôn tập</T>
        <T color="textSecondary">Còn {due.length} thẻ</T>
      </Row>

      <Card style={{ minHeight: 260, justifyContent: 'center', gap: Spacing.three }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Tag label={isPhrase ? 'Cụm từ' : 'Lỗi của bạn'} tone={isPhrase ? 'primary' : 'warning'} />
          <T kind="small" color="textSecondary">
            Hộp {card.box}/{MAX_BOX}
          </T>
        </Row>
        <T kind="small" color="textSecondary">
          {isPhrase ? 'Nói cụm tiếng Anh có nghĩa là:' : 'Câu này chưa tự nhiên. Bạn sửa thế nào?'}
        </T>
        <T kind="heading">{card.front}</T>

        {flipped ? (
          <View style={{ gap: Spacing.two }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T kind="heading" color="success" style={{ flex: 1 }}>
                {card.back}
              </T>
              <SpeakButton text={card.back} />
            </Row>
            {card.extra.map((line) => (
              <T key={line} kind="small" color="textSecondary">
                • {line}
              </T>
            ))}
          </View>
        ) : (
          <T kind="small" color="textSecondary">
            Thử nói thành tiếng trước khi lật thẻ.
          </T>
        )}
      </Card>

      <T kind="small" color="textSecondary">
        Chưa nhớ cũng không sao: thẻ sẽ quay lại sớm hơn, không bị trừ gì cả.
      </T>
    </Screen>
  );
}
