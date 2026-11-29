import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, IconSize, MaxContentWidth, Radius, softShadow, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PrimarySurface } from '@/components/primary-surface';
import { feel, PRESS_SCALE, Springs } from '@/lib/motion';

type TextKind = 'title' | 'heading' | 'body' | 'bodyBold' | 'small' | 'caption';

export function T({
  kind = 'body',
  color = 'text',
  style,
  ...rest
}: TextProps & { kind?: TextKind; color?: ThemeColor }) {
  const theme = useTheme();
  return <Text style={[{ color: theme[color] }, text[kind], style]} {...rest} />;
}

// Custom fonts carry their own weight: no fontWeight here (Android would fall back to the system font).
// Line heights are generous so stacked Vietnamese diacritics (Ấ, Ể, Ỗ) are never clipped.
const text = StyleSheet.create({
  title: { fontFamily: Fonts.heading, fontSize: 28, lineHeight: 38 },
  heading: { fontFamily: Fonts.headingSemi, fontSize: 20, lineHeight: 30 },
  body: { fontFamily: Fonts.body, fontSize: 16, lineHeight: 24 },
  bodyBold: { fontFamily: Fonts.bodyBold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: Fonts.label, fontSize: 12, lineHeight: 18, letterSpacing: 0.8, textTransform: 'uppercase' },
});

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/**
 * One icon family everywhere (no emoji as icons). Without `label` the icon is decorative and hidden
 * from screen readers; with `label` it is announced.
 */
export function Icon({
  name,
  size = 'md',
  color = 'text',
  label,
}: {
  name: IconName;
  size?: keyof typeof IconSize;
  color?: ThemeColor | (string & {});
  label?: string;
}) {
  const theme = useTheme();
  const tint = color in theme ? theme[color as ThemeColor] : color;
  return (
    <MaterialCommunityIcons
      name={name}
      size={IconSize[size]}
      color={tint}
      accessible={Boolean(label)}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      aria-hidden={!label}
    />
  );
}

export function Screen({
  children,
  scroll = true,
  footer,
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
}) {
  const theme = useTheme();
  const body = <View style={[styles.content, !scroll && styles.bodyFill]}>{children}</View>;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {footer ? (
        <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

/**
 * Bottom sheet for optional help (ideas, model answers, meanings): it slides over the screen
 * instead of pushing the task down. Tap the dimmed area, the close button or Back to dismiss.
 */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng" style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View
          // Timed ease-out, not a spring: a spring overshoots on iPhone, so the sheet bobbed and showed a gap under it.
          entering={SlideInDown.duration(260).easing(Easing.out(Easing.cubic))}
          accessibilityViewIsModal
          style={[styles.sheet, { backgroundColor: theme.background, paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
          <View style={[styles.grabber, { backgroundColor: theme.backgroundSelected }]} />
          <Row style={styles.sheetHead}>
            <T kind="heading" style={styles.flex}>
              {title}
            </T>
            <Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} hitSlop={12} style={styles.close}>
              <Icon name="close" color="textSecondary" />
            </Pressable>
          </Row>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetBody}>
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

type CardTone = 'card' | 'primarySoft' | 'successSoft' | 'warningSoft' | 'backgroundElement';

/** Soft card: rounded, hairline border, one tinted shadow for depth (white cards only). */
export function Card({ children, tone = 'card', style }: { children: ReactNode; tone?: CardTone; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  const raised = tone === 'card';
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme[tone],
          borderColor: raised ? theme.border : 'transparent',
          boxShadow: raised ? softShadow(theme.shadow) : undefined,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

/** The question on Q-01: tinted with the theme's question colour (plain page in Sương sớm). Text inside reads `questionText`. */
export function QuestionCard({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const tinted = theme.questionBg !== 'transparent';
  return (
    <View style={[styles.questionCard, tinted && styles.questionTinted, { backgroundColor: theme.questionBg }]}>{children}</View>
  );
}

/** Scale-on-press for any pressable: springs down while held, bounces back on release. */
export function usePressScale(enabled = true) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return {
    style,
    // .set() instead of assigning .value: works with the React Compiler.
    onPressIn: () => {
      if (enabled) scale.set(withSpring(PRESS_SCALE, Springs.press));
    },
    onPressOut: () => {
      scale.set(withSpring(1, Springs.pop));
    },
  };
}

type ButtonVariant = 'primary' | 'success' | 'secondary' | 'ghost';

/** Pill button with soft shadow; shrinks on press with a little bounce and a light haptic tap. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
}) {
  const theme = useTheme();
  const inactive = disabled || loading;
  const press = usePressScale(!inactive);
  const look = {
    primary: { bg: 'transparent', border: 'transparent', color: 'onGradient' as ThemeColor, shadow: true },
    success: { bg: theme.successBright, border: theme.successBright, color: 'onSuccess' as ThemeColor, shadow: true },
    secondary: { bg: theme.card, border: theme.border, color: 'primary' as ThemeColor, shadow: true },
    ghost: { bg: 'transparent', border: 'transparent', color: 'primary' as ThemeColor, shadow: false },
  }[variant];

  return (
    <Animated.View style={press.style}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive, busy: loading }}
        disabled={inactive}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          feel('tap');
          onPress();
        }}
        style={[
          variant === 'ghost' ? styles.ghost : styles.button,
          {
            backgroundColor: inactive && variant !== 'ghost' ? theme.backgroundSelected : look.bg,
            borderColor: inactive && variant !== 'ghost' ? theme.border : look.border,
            boxShadow: look.shadow && !inactive ? softShadow(theme.shadow) : undefined,
            // Disabled keeps full opacity: faded text would fall under 4.5:1.
            overflow: variant === 'primary' ? 'hidden' : undefined,
          },
        ]}>
        {variant === 'primary' && !inactive ? <PrimarySurface sweep /> : null}
        {loading ? (
          <ActivityIndicator color={theme[look.color]} />
        ) : (
          <Row style={styles.center}>
            {icon ? <Icon name={icon} size="sm" color={inactive ? 'textSecondary' : look.color} /> : null}
            <T kind="bodyBold" color={inactive ? 'textSecondary' : look.color}>
              {label}
            </T>
          </Row>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** A pill the learner can pick (one of several), e.g. a phrase or a linking word. */
export function Chip({ label, active, onPress, style }: { label: string; active: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={active}
      accessibilityState={{ selected: active, checked: active }}
      onPress={() => {
        feel('select');
        onPress();
      }}
      style={[styles.chip, style, { backgroundColor: active ? theme.primarySoft : theme.card, borderColor: active ? theme.primary : theme.border }]}>
      <T kind="bodyBold" color={active ? 'primary' : 'text'}>
        {label}
      </T>
    </Pressable>
  );
}

export function Tag({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'success' | 'warning' | 'neutral' }) {
  const theme = useTheme();
  const bg = tone === 'neutral' ? theme.backgroundElement : tone === 'primary' ? theme.tagBg : theme[`${tone}Soft`];
  const fg: ThemeColor = tone === 'neutral' ? 'textSecondary' : tone === 'primary' ? 'tagText' : tone;
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <T kind="caption" color={fg}>
        {label}
      </T>
    </View>
  );
}

/** Rounded progress bar whose fill springs to its new value, with a soft highlight on top. */
export function ProgressBar({ value, tone = 'primary' }: { value: number; tone?: 'primary' | 'success' }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const width = useSharedValue(pct);
  useEffect(() => {
    width.value = withSpring(pct, Springs.progress);
  }, [pct, width]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${width.value}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
      <Animated.View style={[styles.fill, fillStyle, { backgroundColor: tone === 'success' ? theme.successBright : theme.accent }]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center' },
  bodyFill: { flex: 1, minHeight: 0 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
    alignSelf: 'center',
  },
  footer: { borderTopWidth: 1, alignItems: 'center' },
  footerInner: { width: '100%', maxWidth: MaxContentWidth, padding: Spacing.three, gap: Spacing.two },
  questionCard: { gap: Spacing.two },
  questionTinted: { borderRadius: Radius.lg, padding: Spacing.three },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.three, gap: Spacing.two },
  button: {
    minHeight: 52,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghost: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.three, borderRadius: Radius.pill },
  center: { justifyContent: 'center' },
  tag: { alignSelf: 'flex-start', paddingHorizontal: Spacing.two + 2, paddingVertical: Spacing.half, borderRadius: Radius.pill },
  track: { height: 14, borderRadius: Radius.pill, overflow: 'hidden', flexGrow: 1 },
  fill: { height: '100%', borderRadius: Radius.pill, paddingHorizontal: 6, paddingTop: 3, minWidth: 14 },
  shine: { height: 3, borderRadius: Radius.pill, backgroundColor: 'rgba(255,255,255,0.45)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  chip: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, minHeight: 44, justifyContent: 'center' },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    maxHeight: '82%',
    alignSelf: 'center',
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  grabber: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: Spacing.two },
  sheetHead: { paddingBottom: Spacing.two },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  sheetBody: { gap: Spacing.three, paddingBottom: Spacing.two },
});
