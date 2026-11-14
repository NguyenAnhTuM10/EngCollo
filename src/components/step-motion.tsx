// Transitions between one-screen steps (drill exercises): the old step leaves quickly, then the new
// one arrives on a spring. Exit is about half the entry (ui-ux-pro-max `exit-faster-than-enter`),
// only transform and opacity move, and nothing moves when the system asks for reduced motion.

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type StepMotionKind = 'slide' | 'rise' | 'ripple' | 'pop';

export const STEP_MOTIONS: Record<StepMotionKind, { name: string; note: string; spring: WithSpringConfig }> = {
  slide: {
    name: 'A · Trượt ngang',
    note: 'Bài cũ lướt sang trái, bài mới trượt vào từ phải. Cảm giác “đi tiếp”, quen thuộc, gọn.',
    spring: { damping: 18, stiffness: 190 },
  },
  rise: {
    name: 'B · Thẻ nổi lên',
    note: 'Bài mới nổi lên từ dưới như rút một thẻ học mới. Mềm, hợp phong cách Soft UI.',
    spring: { damping: 17, stiffness: 160 },
  },
  ripple: {
    name: 'C · Gợn nước',
    note: 'Một vòng sóng lan ra rồi bài mới hiện dần, như giọt nước rơi xuống mặt hồ. Hợp mệnh Thủy, chậm và êm nhất.',
    spring: { damping: 20, stiffness: 120 },
  },
  pop: {
    name: 'D · Nảy',
    note: 'Bài mới bật ra có độ nảy. Vui, nhiều năng lượng nhất, hợp trẻ và thích game.',
    spring: { damping: 11, stiffness: 230 },
  },
};

export const STEP_EXIT_MS = 140;

// The style used by the drill. The Motion Lab can switch it for the session, to try a style in a real lesson.
let drillMotion: StepMotionKind = 'ripple';
export const getDrillMotion = () => drillMotion;
export function setDrillMotion(kind: StepMotionKind) {
  drillMotion = kind;
}

/**
 * Plays the entry whenever `stepKey` changes. `leave(done)` plays the exit, then calls `done`
 * (which should change `stepKey`). Taps during the exit are ignored, so a step is never skipped twice.
 */
export function useStepMotion(kind: StepMotionKind, stepKey: string | number) {
  const reduced = useReducedMotion();
  const enter = useSharedValue(reduced ? 1 : 0);
  const exit = useSharedValue(0);
  const ring = useSharedValue(1);
  const leaving = useRef(false);

  useLayoutEffect(() => {
    leaving.current = false;
    if (reduced) {
      enter.set(1);
      exit.set(0);
      return;
    }
    // The old step is still hidden (exit = 1) while the new one mounts; both values change together
    // on the next frame, so the new step never flashes in at full size.
    enter.set(withSequence(withTiming(0, { duration: 0 }), withSpring(1, STEP_MOTIONS[kind].spring)));
    exit.set(0);
    if (kind === 'ripple') ring.set(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) })));
  }, [stepKey, kind, reduced, enter, exit, ring]);

  const style = useAnimatedStyle(() => {
    const e = enter.value;
    const x = exit.value;
    const opacity = Math.min(1, Math.max(0, e)) * (1 - x);
    switch (kind) {
      case 'slide':
        return { opacity, transform: [{ translateX: (1 - e) * 40 - x * 40 }] };
      case 'rise':
        return { opacity, transform: [{ translateY: (1 - e) * 36 - x * 10 }, { scale: 0.95 + 0.05 * e - 0.03 * x }] };
      case 'ripple':
        return { opacity, transform: [{ translateY: (1 - e) * 10 }, { scale: 0.98 + 0.02 * e }] };
      case 'pop':
        return { opacity, transform: [{ scale: 0.8 + 0.2 * e - 0.08 * x }] };
    }
  });

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value >= 1 ? 0 : 0.5 * (1 - ring.value),
    transform: [{ scale: 0.15 + ring.value * 2.6 }],
  }));

  const leave = (done: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    if (reduced) return done();
    exit.set(withTiming(1, { duration: STEP_EXIT_MS, easing: Easing.in(Easing.quad) }));
    setTimeout(done, STEP_EXIT_MS);
  };

  return { kind, style, ringStyle, leave };
}

/** Wraps one step's content; children keep the usual vertical spacing of a screen. */
export function StepStage({ motion, children }: { motion: ReturnType<typeof useStepMotion>; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.stage}>
      {motion.kind === 'ripple' ? (
        <Animated.View pointerEvents="none" aria-hidden style={[styles.ring, { borderColor: theme.aqua }, motion.ringStyle]} />
      ) : null}
      <Animated.View style={[styles.content, motion.style]}>{children}</Animated.View>
    </View>
  );
}

const RING = 160;

const styles = StyleSheet.create({
  stage: { flexGrow: 1 },
  content: { gap: Spacing.three },
  ring: {
    position: 'absolute',
    top: 60,
    left: '50%',
    marginLeft: -RING / 2,
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    borderWidth: 3,
  },
});
