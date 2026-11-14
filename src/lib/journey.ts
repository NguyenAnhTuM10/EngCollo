// Layout of the journey maps: stages (topics) stacked on one long scenic page, stops (lessons)
// on a winding trail. "up" climbs a mountain (first stage at the bottom, the summit on top);
// "down" follows a river from its spring to the sea. Pure, so Node can test it.

export type Point = { x: number; y: number };
export type Direction = 'up' | 'down';

/** Space for the signboard at the top of each stage. */
export const SIGN_H = 104;
/** Vertical distance between two stops. */
export const STEP = 124;
/** Breathing room at the end of a stage. */
export const STAGE_PAD = 28;
/** Space above the first stage on screen (goal banner or spring) and below the last one. */
export const TOP_SPACE = 150;
export const BOTTOM_SPACE = 120;
/** Stops keep this far from the left and right edges (node radius plus a margin). */
export const EDGE = 48;

export type StageBox = { top: number; height: number; signY: number };

export type JourneyLayout = {
  width: number;
  height: number;
  /** Stage boxes, by walking order (stage 0 is where the journey starts). */
  stages: StageBox[];
  /** Stop centres, by walking order, per stage. */
  stops: Point[][];
  /** Every stop in walking order, with a short lead-in and lead-out, for drawing the trail. */
  trail: Point[];
};

export function stageHeight(stops: number): number {
  return SIGN_H + stops * STEP + STAGE_PAD;
}

/** Horizontal swing of the trail: wide on a phone, capped on a tablet so it stays a trail. */
function amplitude(width: number): number {
  return Math.max(0, Math.min(width * 0.26, 110, width / 2 - EDGE));
}

export function layoutJourney(stopsPerStage: number[], width: number, direction: Direction): JourneyLayout {
  const amp = amplitude(width);
  const xAt = (k: number) => width / 2 + amp * Math.sin(k * 0.95 + 0.6);

  // Stages in screen order (top to bottom).
  const order = stopsPerStage.map((_, i) => i);
  if (direction === 'up') order.reverse();

  const stages: StageBox[] = new Array(stopsPerStage.length);
  let y = TOP_SPACE;
  for (const i of order) {
    const height = stageHeight(stopsPerStage[i]);
    stages[i] = { top: y, height, signY: y + 12 };
    y += height;
  }
  const height = y + BOTTOM_SPACE;

  let k = 0;
  const stops = stopsPerStage.map((count, i) => {
    const box = stages[i];
    return Array.from({ length: count }, (_, j) => {
      // Walking up, the first stop of a stage is its lowest one.
      const row = direction === 'up' ? count - 1 - j : j;
      return { x: xAt(k++), y: box.top + SIGN_H + (row + 0.5) * STEP };
    });
  });

  const flat = stops.flat();
  const ahead = direction === 'up' ? -1 : 1;
  const trail =
    flat.length === 0
      ? []
      : [
          { x: width / 2, y: flat[0].y - ahead * STEP * 0.9 },
          ...flat,
          { x: width / 2, y: flat[flat.length - 1].y + ahead * STEP * 0.9 },
        ];
  return { width, height, stages, stops, trail };
}

const r = (n: number) => Math.round(n * 10) / 10;

/** A smooth SVG path through the points (Catmull-Rom turned into cubic Bézier curves). */
export function smoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M${r(points[0].x)} ${r(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p2.x)} ${r(p2.y)}`;
  }
  return d;
}

/** Where to scroll so the stop sits a little above the middle of the screen. */
export function scrollTarget(stopY: number, viewport: number, contentHeight: number): number {
  return Math.max(0, Math.min(stopY - viewport * 0.45, contentHeight - viewport));
}
