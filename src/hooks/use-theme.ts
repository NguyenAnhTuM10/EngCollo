import { paletteOf } from '@/constants/palettes';
import { useStore } from '@/lib/store';

/** Colours of the appearance theme the learner picked (Profile → Giao diện). Always light, whatever the phone's dark-mode setting. */
export function useTheme() {
  return paletteOf(useStore((s) => s.theme));
}
