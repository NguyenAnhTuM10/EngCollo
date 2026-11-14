import { Colors } from '@/constants/theme';

/** The app is light only (sky, clouds, water), whatever the phone's dark-mode setting. */
export function useTheme() {
  return Colors.light;
}
