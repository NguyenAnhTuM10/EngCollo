import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { XpBurst } from './fun';
import { Icon, ProgressBar, Row, Screen, T } from './ui';

/** Header (exit, progress, "+XP") and the fixed bottom bar shared by every lesson screen. */
export function LessonFrame({
  progress,
  xp,
  error = null,
  footer,
  header = true,
  children,
}: {
  progress: number;
  xp: { id: number; amount: number };
  error?: string | null;
  footer: ReactNode;
  header?: boolean;
  children: ReactNode;
}) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        footer={
          error || footer ? (
            <>
              {error ? (
                <T kind="small" color="warning" accessibilityLiveRegion="polite">
                  {error}
                </T>
              ) : null}
              {footer}
            </>
          ) : undefined
        }>
        {header ? (
          <Row>
            <Pressable accessibilityRole="button" accessibilityLabel="Thoát bài học" onPress={() => router.back()} hitSlop={8} style={styles.exit}>
              <Icon name="close" color="textSecondary" />
            </Pressable>
            <View style={styles.flex}>
              <ProgressBar value={progress} />
              <XpBurst id={xp.id} amount={xp.amount} />
            </View>
          </Row>
        ) : null}
        {children}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  exit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -Spacing.two },
});
