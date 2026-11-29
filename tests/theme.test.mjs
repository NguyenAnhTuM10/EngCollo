import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cssGradientLine, pillPerimeter, sweepOffset, sweepOpacity } from '../src/lib/gradient.ts';
import { DEFAULT_THEME, isThemeId, paletteOf, PALETTES, THEME_IDS } from '../src/constants/palettes.ts';

/** WCAG 2.x relative luminance and contrast ratio. */
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('contrast helper matches known values', () => {
  assert.equal(contrast('#000000', '#FFFFFF').toFixed(1), '21.0');
  assert.equal(contrast('#777777', '#FFFFFF').toFixed(2), '4.48');
});

test('four themes with the same keys', () => {
  assert.deepEqual([...THEME_IDS], ['suong-som', 'bien-sau', 'ho-bang', 'chang-vang']);
  const keys = Object.keys(PALETTES['suong-som']).sort();
  for (const id of THEME_IDS) assert.deepEqual(Object.keys(PALETTES[id]).sort(), keys, id);
});

test('only accent tokens differ between themes', () => {
  const same = ['background', 'backgroundElement', 'backgroundSelected', 'card', 'text', 'textSecondary', 'border',
    'success', 'successBright', 'onSuccess', 'successSoft', 'warning', 'warningBright', 'onWarning', 'warningSoft', 'shadow', 'scrim'];
  for (const id of THEME_IDS) for (const k of same) assert.equal(PALETTES[id][k], PALETTES['suong-som'][k], `${id}.${k}`);
});

// [text token, background token(s)]: every pair the app draws text or icons on.
const PAIRS = [
  ['text', ['background', 'card', 'backgroundElement', 'primarySoft', 'backgroundSelected']],
  ['textSecondary', ['background', 'card', 'backgroundElement', 'primarySoft']],
  ['primary', ['background', 'card', 'primarySoft', 'backgroundElement']],
  ['onPrimary', ['primary']],
  ['onAccent', ['accent', 'accentPressed']],
  ['success', ['background', 'card', 'successSoft']],
  ['onSuccess', ['successBright']],
  ['warning', ['background', 'card', 'warningSoft']],
  ['onWarning', ['warningBright']],
  ['questionText', ['questionBg', 'marker', 'background']],
  ['tagText', ['tagBg']],
  ['onGradient', ['gradientFrom', 'gradientMid', 'gradientTo']],
  // disabled button: secondary text on the selected-background face
  ['textSecondary', ['backgroundSelected']],
];

for (const id of THEME_IDS) {
  test(`${id}: every text pair has contrast of at least 4.5`, () => {
    const p = PALETTES[id];
    for (const [fg, bgs] of PAIRS) {
      for (const bgKey of bgs) {
        // 'transparent' means the page shows through (background or card).
        const bgs2 = p[bgKey] === 'transparent' ? [p.background, p.card] : [p[bgKey]];
        for (const bg of bgs2) {
          const c = contrast(p[fg], bg);
          assert.ok(c >= 4.5, `${id}: ${fg} on ${bgKey} is ${c.toFixed(2)}`);
        }
      }
    }
  });
}

test('theme ids are validated, unknown ids show the default', () => {
  assert.equal(DEFAULT_THEME, 'bien-sau');
  assert.ok(isThemeId('ho-bang'));
  assert.ok(!isThemeId('dark'));
  assert.equal(paletteOf('dark'), PALETTES['bien-sau']);
  assert.equal(paletteOf('chang-vang'), PALETTES['chang-vang']);
});

test('135 degree gradient on a 264x56 box runs corner to corner of the gradient line', () => {
  const g = cssGradientLine(135, 264, 56);
  // centre is the midpoint and the line is symmetric
  assert.ok(Math.abs((g.x1 + g.x2) / 2 - 132) < 1e-9);
  assert.ok(Math.abs((g.y1 + g.y2) / 2 - 28) < 1e-9);
  // length = (w + h) * sin45, direction down-right
  const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
  assert.ok(Math.abs(len - (264 + 56) * Math.SQRT1_2) < 1e-9);
  assert.ok(g.x2 > g.x1 && g.y2 > g.y1);
});

test('pill perimeter and sweep timing', () => {
  assert.ok(Math.abs(pillPerimeter(264, 56) - (2 * 208 + Math.PI * 56)) < 1e-9);
  assert.equal(sweepOpacity(0, 1), 0);
  assert.equal(sweepOpacity(1, 1), 0);
  assert.equal(sweepOpacity(0.5, 0.85), 0.85);
  assert.equal(sweepOffset(0, 40, 600), 40);
  assert.equal(sweepOffset(1, 40, 600), -560);
});
