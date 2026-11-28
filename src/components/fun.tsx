// Playful pieces inspired by gamified learning apps: an original water-drop mascot ("Giọt"),
// a one-shot confetti burst, a slide-up right/wrong banner, a floating "+XP" and a count-up.
// Everything stays still when the system asks for reduced motion.

import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  SlideInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Durations, feel, Springs } from '@/lib/motion';

import { Icon, Row, T } from './ui';

export type Mood = 'idle' | 'happy' | 'cheer' | 'think';

/** "Giọt", the water-drop mascot. Built from plain views, so it costs no image assets. */
export function Mascot({ mood = 'idle', size = 72 }: { mood?: Mood; size?: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  const tilt = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduced) return;
    if (mood === 'cheer') {
      y.value = withSequence(
        withSpring(-size * 0.28, Springs.pop),
        withSpring(0, Springs.pop),
        withSpring(-size * 0.18, Springs.pop),
        withSpring(0, Springs.gentle),
      );
      scale.value = withSequence(withTiming(0.9, { duration: 90 }), withSpring(1, Springs.pop));
    } else if (mood === 'happy') {
      y.value = withSequence(withSpring(-size * 0.16, Springs.pop), withSpring(0, Springs.gentle));
    } else if (mood === 'think') {
      tilt.value = withSequence(withTiming(-10, { duration: 160 }), withTiming(8, { duration: 220 }), withSpring(0, Springs.gentle));
    } else {
      // Gentle breathing, a few times only: idle motion should not loop forever.
      scale.value = withRepeat(withSequence(withTiming(1.04, { duration: 900 }), withTiming(1, { duration: 900 })), 4, false);
    }
  }, [mood, reduced, scale, size, tilt, y]);

  const motion = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${tilt.value}deg` }, { scale: scale.value }],
  }));

  const body = size * 0.78;
  const eye = Math.max(6, size * 0.11);
  return (
    <Animated.View
      style={[{ width: size, height: size * 1.12, alignItems: 'center', justifyContent: 'flex-end' }, motion]}
      accessible
      accessibilityLabel={mood === 'think' ? 'Giọt đang suy nghĩ' : mood === 'idle' ? 'Giọt' : 'Giọt đang vui'}>
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.06,
          width: body,
          height: body,
          backgroundColor: theme.accent,
          borderRadius: body / 2,
          borderTopLeftRadius: size * 0.06,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View style={[styles.shine, { width: size * 0.16, height: size * 0.24, left: size * 0.26, bottom: size * 0.5 }]} />
      <View style={{ position: 'absolute', bottom: size * 0.28, alignItems: 'center', gap: size * 0.05 }}>
        <View style={{ flexDirection: 'row', gap: size * 0.16 }}>
          {[0, 1].map((i) => (
            <View key={i} style={{ width: eye, height: eye * 1.25, borderRadius: eye, backgroundColor: theme.onAccent, alignItems: 'flex-end' }}>
              <View style={{ width: eye * 0.38, height: eye * 0.38, borderRadius: eye, backgroundColor: '#FFFFFF', margin: eye * 0.12 }} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.1 }}>
          <View style={[styles.cheek, { width: size * 0.12, height: size * 0.07 }]} />
          {mood === 'think' ? (
            <View style={{ width: size * 0.09, height: size * 0.09, borderRadius: size, backgroundColor: theme.onAccent }} />
          ) : (
            <View
              style={{
                width: size * 0.2,
                height: size * 0.1,
                backgroundColor: theme.onAccent,
                borderBottomLeftRadius: size * 0.1,
                borderBottomRightRadius: size * 0.1,
              }}
            />
          )}
          <View style={[styles.cheek, { width: size * 0.12, height: size * 0.07 }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const CONFETTI_COLORS = ['#7CC4F5', '#8EDDC4', '#B9C2F2', '#CDE7FB', '#F7B6C1', '#3E95D6'];

function ConfettiPiece({ index, width }: { index: number; width: number }) {
  // Deterministic spread so the burst looks the same every time and never needs Math.random in render.
  const angle = (index / 26) * Math.PI * 2;
  const dx = Math.cos(angle) * (width * 0.25 + (index % 5) * 14);
  const rise = 90 + (index % 4) * 30;
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay((index % 6) * 40, withTiming(1, { duration: Durations.celebrate, easing: Easing.out(Easing.quad) }));
  }, [index, t]);
  const style = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: p < 0.8 ? 1 : (1 - p) * 5,
      transform: [
        { translateX: dx * p },
        { translateY: -rise * Math.sin(Math.PI * p) + 260 * p * p },
        { rotate: `${(index % 2 ? 1 : -1) * 540 * p}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.piece,
        style,
        { backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length], borderRadius: index % 3 === 0 ? 6 : 2 },
      ]}
    />
  );
}

/** One burst of soft-coloured confetti from the top centre. Skipped entirely with reduced motion. */
export function Confetti({ width = 360 }: { width?: number }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={styles.confetti} aria-hidden>
      {Array.from({ length: 26 }, (_, i) => (
        <ConfettiPiece key={i} index={i} width={width} />
      ))}
    </View>
  );
}

/**
 * Slide-up result banner: mint and cheering when right, soft coral and thinking when not yet.
 * `compact` is for the bottom bar of an exercise, where it must not push the exercise off screen.
 */
export function FeedbackBanner({
  good,
  title,
  compact = false,
  children,
}: {
  good: boolean;
  title: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  const theme = useTheme();
  useEffect(() => {
    feel(good ? 'success' : 'warning');
  }, [good]);
  return (
    <Animated.View
      // Timed, not a spring: a spring overshoots on iPhone and the banner bobs (same fix as Sheet).
      entering={SlideInDown.duration(260).easing(Easing.out(Easing.cubic))}
      accessibilityLiveRegion="polite"
      style={[styles.banner, compact && styles.bannerCompact, { backgroundColor: good ? theme.successSoft : theme.warningSoft }]}>
      <Mascot mood={good ? 'cheer' : 'think'} size={compact ? 40 : 52} />
      <View style={styles.bannerText}>
        <Row style={{ gap: Spacing.one }}>
          <Icon name={good ? 'check-circle' : 'lightbulb-on-outline'} size="sm" color={good ? 'success' : 'warning'} />
          <T kind="heading" color={good ? 'success' : 'warning'}>
            {title}
          </T>
        </Row>
        {children}
      </View>
    </Animated.View>
  );
}

/** "+10 XP" that pops and floats away. Give it a new `id` each time XP is earned. */
export function XpBurst({ id, amount }: { id: number; amount: number }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  const opacity = useSharedValue(0);
  useEffect(() => {
    if (id === 0) return;
    opacity.value = withSequence(withTiming(1, { duration: 120 }), withDelay(reduced ? 600 : 500, withTiming(0, { duration: 300 })));
    y.value = reduced ? 0 : withSequence(withTiming(0, { duration: 0 }), withTiming(-26, { duration: 900, easing: Easing.out(Easing.quad) }));
  }, [id, opacity, reduced, y]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: y.value }] }));
  if (id === 0) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.xp, style]} aria-hidden>
      <T kind="bodyBold" color="success">
        +{amount} XP
      </T>
    </Animated.View>
  );
}

/** Counts up to `value` once (for the lesson-complete screen). */
export function CountUp({ value, kind = 'title' }: { value: number; kind?: 'title' | 'heading' }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / 800);
      setShown(Math.round(value * p));
      if (p === 1) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [reduced, value]);
  return (
    <T kind={kind} color="primary">
      {reduced ? value : shown}
    </T>
  );
}

/** Small bob for the "start here" bubble on the path: a few times, then it rests. */
export function Bob({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    y.value = withRepeat(withSequence(withTiming(-5, { duration: 500 }), withTiming(0, { duration: 500 })), 6, false);
  }, [reduced, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Soft ring that ripples out from the current path node, like a drop landing on water. */
export function Ripple({ size, color }: { size: number; color: string }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    p.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), 5, false);
  }, [p, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: 0.45 * (1 - p.value), transform: [{ scale: 1 + p.value * 0.45 }] }));
  if (reduced) return null;
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 3, borderColor: color }, style]}
    />
  );
}

export const FadeInSoft = FadeIn.duration(Durations.base);

const styles = StyleSheet.create({
  shine: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.55)', transform: [{ rotate: '25deg' }] },
  cheek: { borderRadius: 999, backgroundColor: 'rgba(247,182,193,0.75)' },
  confetti: { position: 'absolute', top: 40, left: 0, right: 0, alignItems: 'center', height: 1, zIndex: 10 },
  piece: { position: 'absolute', width: 9, height: 13 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Radius.lg,
    padding: Spacing.three,
  },
  bannerCompact: { paddingVertical: Spacing.two, gap: Spacing.two },
  bannerText: { flex: 1, gap: Spacing.half },
  xp: { position: 'absolute', right: 0, top: -4 },
});
