import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { XpBurst } from './fun';
import { Icon, ProgressBar, Row, Screen, T } from './ui';

/**
 * What the header shows (SPEAKING.md §2.5):
 * - `exit`: ✕ on the left (mode, result);
 * - `back-exit`: ‹ on the left, ✕ on the right (the screens of a speaking turn);
 * - `back`: ‹ only (the "Học thêm" parts, back to the result).
 */
export type LessonNav = {
  buttons: 'exit' | 'back-exit' | 'back';
  /** One dot per screen of the chosen path; `at` is the current one (0-based). Null shows none. */
  dots?: { total: number; at: number } | null;
  /** A bar instead of dots (Học thêm parts). */
  progress?: number;
};

/** Header (back / exit, progress dots, "+XP") and the fixed bottom bar shared by every lesson screen. */
export function LessonFrame({
  nav: navProp,
  progress = 0,
  onBack = () => router.back(),
  onExit = () => router.back(),
  xp,
  error = null,
  footer,
  header = true,
  fixed = false,
  children,
}: {
  /** Omitted (conversation lessons): ✕ and a progress bar of `progress`. */
  nav?: LessonNav;
  progress?: number;
  onBack?: () => void;
  onExit?: () => void;
  xp: { id: number; amount: number };
  error?: string | null;
  footer: ReactNode;
  header?: boolean;
  /** The body fills the screen and does not scroll (the recording screen manages its own scrolling). */
  fixed?: boolean;
  children: ReactNode;
}) {
  const nav: LessonNav = navProp ?? { buttons: 'exit', progress };
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        scroll={!fixed}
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
          <Row style={styles.head}>
            {nav.buttons === 'exit' ? (
              <HeaderButton icon="close" label="Lưu và thoát bài học" onPress={onExit} />
            ) : (
              <HeaderButton icon="chevron-left" label="Quay lại một bước" onPress={onBack} />
            )}
            <View style={styles.flex}>
              {nav.progress !== undefined ? <ProgressBar value={nav.progress} /> : nav.dots ? <Dots {...nav.dots} /> : null}
              <XpBurst id={xp.id} amount={xp.amount} />
            </View>
            {nav.buttons === 'back-exit' ? <HeaderButton icon="close" label="Lưu và thoát bài học" onPress={onExit} /> : null}
          </Row>
        ) : null}
        {children}
      </Screen>
    </KeyboardAvoidingView>
  );
}

function HeaderButton({ icon, label, onPress }: { icon: 'close' | 'chevron-left'; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={styles.button}>
      <Icon name={icon} color="textSecondary" />
    </Pressable>
  );
}

/** One small circle per screen of the path; the current one is a longer pill. No penalty, only orientation. */
function Dots({ total, at }: { total: number; at: number }) {
  const theme = useTheme();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Bước ${at + 1}/${total}`} style={styles.dots}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            { backgroundColor: i <= at ? theme.primary : theme.backgroundSelected },
            i === at && styles.dotNow,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: Spacing.one },
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.two },
  dot: { width: 10, height: 10, borderRadius: Radius.pill },
  dotNow: { width: 26 },
});
