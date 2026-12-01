import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RepeatSentence } from '@/components/repeat';
import { Chip, T } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { giotFor } from '@/data/giot';
import { useTheme } from '@/hooks/use-theme';
import type { RepeatResult } from '@/lib/diff';

const CHIP_HEIGHT = 48;
const sentences = [
  ...(giotFor('home-1')?.ideas.slice(0, 3).flatMap((idea) => {
    const first = idea.options[0];
    return first ? [{ label: idea.vi, sentence: first.en, phrases: [first.phrase] }] : [];
  }) ?? []),
  { label: 'Câu ngắn', sentence: 'My hometown has a peaceful atmosphere.', phrases: ['a peaceful atmosphere'] },
];

export default function RepeatLab() {
  const theme = useTheme();
  const [selected, setSelected] = useState(0);
  const [chipsWrap, setChipsWrap] = useState(false);
  const [lastResult, setLastResult] = useState<RepeatResult | null>(null);
  if (!__DEV__) return <Redirect href="/" />;

  const { sentence, phrases } = sentences[selected];
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" scrollEnabled={chipsWrap}>
        <T kind="heading">Nhắc câu</T>
        <View style={styles.chips} onLayout={({ nativeEvent }) => setChipsWrap(nativeEvent.layout.height > CHIP_HEIGHT)}>
          {sentences.map((item, index) => (
            <Chip key={item.sentence} label={item.label} active={index === selected} onPress={() => setSelected(index)} style={styles.chip} />
          ))}
        </View>
        <RepeatSentence
          key={sentence}
          sentence={sentence}
          phrases={phrases}
          onResult={setLastResult}
          onNext={() => setSelected((index) => (index + 1) % sentences.length)}
        />
        {lastResult ? (
          <T color="textSecondary">Lượt gần nhất: {lastResult.matched}/{lastResult.total} từ</T>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two },
  chip: { minHeight: CHIP_HEIGHT },
});
