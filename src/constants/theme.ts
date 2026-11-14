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
    scrim: 'rgba(14, 42, 71, 0.45)',
  },
} as const;

/** Light only (owner's choice, 14/11/2026): the app is sky, clouds, rivers and mountains, never a dark UI. */
export type ThemeColor = keyof typeof Colors.light;

/**
 * Scenery for the journey maps: sky, clouds, blue-grey mountains, snow, pine and meadow greens,
 * rivers and sea. Cool tones only (Mệnh Thủy): no earthy yellow or brown, even for roofs and trunks.
 * Decoration only; text never sits directly on these without a white card behind it.
 */
export const Nature = {
  skyHigh: '#CFE8FC',
  sky: '#E4F2FD',
  skyLow: '#F1F8FE',
  cloud: '#FFFFFF',
  cloudShade: '#E3EFFA',
  farMountain: '#C3D8EC',
  mountain: '#A9C4DD',
  rock: '#93AFC9',
  rockDark: '#7E9CB8',
  snow: '#FFFFFF',
  snowShade: '#DCE9F5',
  pine: '#5FB395',
  pineDark: '#46987C',
  trunk: '#5E7A8C',
  meadow: '#C7EBD5',
  meadowDeep: '#ABDDBF',
  field: '#BDE8C9',
  fieldLine: '#9CD7AE',
  water: '#8ECDF3',
  waterDeep: '#6CB8EA',
  waterLight: '#D3ECFC',
  sea: '#78C0EE',
  seaDeep: '#4FA6E0',
  foam: '#FFFFFF',
  wall: '#FFFFFF',
  roof: '#6E92B8',
  roofTeal: '#4E9C8F',
  trail: '#FFFFFF',
  trailEdge: '#D2E1EE',
} as const;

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
