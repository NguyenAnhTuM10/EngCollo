import '@/global.css';

/**
 * Palette "Sương sớm" (morning mist): pale sky blue and mint on misty white, navy text.
 * Still Mệnh Thủy: water blues lead, white/silver (Kim) carry surfaces, mint (Mộc) marks progress.
 *
 * Style: "Soft UI Evolution" from the ui-ux-pro-max skill (soft depth, pill buttons, measured
 * contrast), with Duolingo-like playful motion layered on top (see src/lib/motion.ts).
 *
 * Token roles:
 * - accent / onAccent: light sky faces (buttons, path nodes) with navy text, 8:1
 * - primary / onPrimary: stronger sky for text, icons, selected chips; 5.2:1 on white
 * Every text pair below meets WCAG 4.5:1.
 */
export const Colors = {
  light: {
    text: '#0E2A47',
    textSecondary: '#4C6683',
    background: '#F3F9FE',
    backgroundElement: '#E7F2FC',
    backgroundSelected: '#D7E9F8',
    card: '#FFFFFF',
    border: '#DCEAF6',
    primary: '#1F6FB8',
    onPrimary: '#FFFFFF',
    primarySoft: '#E3F1FC',
    accent: '#7CC4F5',
    accentPressed: '#68B6EC',
    onAccent: '#0B2540',
    aqua: '#3E95D6',
    success: '#1E7A5C',
    successBright: '#8EDDC4',
    onSuccess: '#0B3B2E',
    successSoft: '#E3F7EF',
    warning: '#B42F45',
    warningBright: '#F7B6C1',
    onWarning: '#4A0F1B',
    warningSoft: '#FCE9EC',
    shadow: 'rgba(31, 111, 184, 0.14)',
  },
  dark: {
    text: '#EAF3FC',
    textSecondary: '#A6BDD6',
    background: '#0B1726',
    backgroundElement: '#13233A',
    backgroundSelected: '#1B3150',
    card: '#112036',
    border: '#22395A',
    primary: '#8CCBFA',
    onPrimary: '#0B2540',
    primarySoft: '#16304F',
    accent: '#5AA9E6',
    accentPressed: '#4A98D6',
    onAccent: '#06182B',
    aqua: '#7CC4F5',
    success: '#7FE0BF',
    successBright: '#3FB68E',
    onSuccess: '#04241A',
    successSoft: '#0F3329',
    warning: '#FF9AAA',
    warningBright: '#E0687F',
    onWarning: '#2A0710',
    warningSoft: '#3A1A22',
    shadow: 'rgba(0, 0, 0, 0.45)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

type UnitTone = { bg: string; fg: string; icon: string };
/** Soft pastel banner per topic, all from cool nature tones; dark text on light, light text on dark. */
export const UnitColors: Record<string, { name: string; light: UnitTone; dark: UnitTone }> = {
  hometown: { name: 'home-heart', light: { bg: '#CDE7FB', fg: '#0B2540', icon: '#1F6FB8' }, dark: { bg: '#163453', fg: '#EAF3FC', icon: '#8CCBFA' } },
  education: { name: 'school', light: { bg: '#CFEFF0', fg: '#0A3236', icon: '#1C7C83' }, dark: { bg: '#12393D', fg: '#E6F8F8', icon: '#7FD8DC' } },
  work: { name: 'briefcase', light: { bg: '#D9E2FB', fg: '#14214A', icon: '#3B55B5' }, dark: { bg: '#1E2A55', fg: '#E9EDFC', icon: '#A9B8F5' } },
  health: { name: 'heart-pulse', light: { bg: '#D5F2E4', fg: '#0B3B2E', icon: '#1E7A5C' }, dark: { bg: '#123A2D', fg: '#E3F7EF', icon: '#7FE0BF' } },
  technology: { name: 'cellphone', light: { bg: '#D3E9F7', fg: '#0C2C44', icon: '#2A6E9E' }, dark: { bg: '#15324A', fg: '#E7F2FB', icon: '#8EC6EE' } },
  environment: { name: 'leaf', light: { bg: '#DDEFE6', fg: '#163428', icon: '#3E7A5A' }, dark: { bg: '#1A3A2C', fg: '#E6F4EC', icon: '#9BD6B4' } },
};
export const DefaultUnitColor = UnitColors.hometown;

/** Baloo 2 for headings (round, playful), Nunito for reading; both include Vietnamese glyphs. */
export const Fonts = {
  heading: 'Baloo2_800ExtraBold',
  headingSemi: 'Baloo2_700Bold',
  body: 'Nunito_500Medium',
  bodyBold: 'Nunito_800ExtraBold',
  label: 'Nunito_900Black',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { sm: 12, md: 18, lg: 24, pill: 999 } as const;
export const IconSize = { sm: 18, md: 24, lg: 32, xl: 44 } as const;
export const MaxContentWidth = 560;

/** Soft UI depth: one blurred, tinted shadow instead of hard borders. */
export const softShadow = (color: string, lift: 'low' | 'high' = 'low') =>
  lift === 'low' ? `0px 4px 14px ${color}` : `0px 10px 28px ${color}`;
