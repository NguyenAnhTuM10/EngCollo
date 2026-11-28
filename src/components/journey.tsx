// Journey map: one long scenic page (sky, clouds, mountains, rivers, sea) with the lessons as stops
// on a winding trail. Climb a mountain ("up") or follow a river to the sea ("down").
// Motion with meaning only (ui-ux-pro-max §7): clouds drift slower than the page as you scroll
// (parallax), the current stop ripples, and Giọt hops to the next stop after a lesson.
// Nothing loops forever, and everything stands still with "reduce motion".

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

import { MaxContentWidth, Nature, Radius, softShadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { layoutJourney, scrollTarget, smoothPath, STEP, type Direction, type JourneyLayout, type Point, type StageBox } from '@/lib/journey';
import { feel, Springs } from '@/lib/motion';

import { Bob, Mascot, Ripple } from './fun';
import { Button, Icon, Sheet, T, usePressScale, type IconName } from './ui';

export type SceneKind = 'summit' | 'cliffs' | 'lake' | 'forest' | 'meadow' | 'village' | 'spring' | 'stream' | 'bridge' | 'fields' | 'sea';

export type JourneyStop = {
  id: string;
  icon: IconName;
  /** Short label under the stop ("Part 2", "Bắt chuyện"). */
  label: string;
  /** Read by screen readers. */
  a11y: string;
  done: boolean;
  current: boolean;
  /** Shown in the sheet when the stop is tapped. */
  details: ReactNode;
  title: string;
  onStart: () => void;
  /** Button text when the stop is done; default "Luyện lại". */
  reopenLabel?: string;
};

export type Terrain = 'mountain' | 'river';

export type JourneyStage = { id: string; title: string; place: string; icon: IconName; scene: SceneKind; stops: JourneyStop[] };

const NODE = 66;
const MASCOT = 46;

/** Top colour of each scene; the sky gradient blends them from stage to stage. */
// Low stages are green valley ground, high ones blue-grey rock and open sky, so climbing feels like climbing.
const SCENE_TOP: Record<SceneKind, string> = {
  summit: Nature.skyHigh,
  cliffs: '#D6E6F3',
  lake: '#D2ECEA',
  forest: '#CBE9D7',
  meadow: '#D3F0DC',
  village: '#D9F1E2',
  spring: '#D3E9FB',
  stream: '#CDEBD9',
  bridge: '#D4EEE6',
  fields: '#D2F0D9',
  sea: '#CDE8F9',
};

export function Journey({
  stages,
  direction,
  terrain,
  header,
  goal,
}: {
  stages: JourneyStage[];
  /** "up": the first stop is at the bottom and the page scrolls up; "down": the other way. */
  direction: Direction;
  /** A mountain trail or a river. */
  terrain: Terrain;
  /** Fixed above the map (stats, greeting). */
  header: ReactNode;
  /** The banner at the end of the journey: the summit (up) or the open sea (down). */
  goal: { icon: IconName; title: string; caption: string };
}) {
  const theme = useTheme();
  const { width: screen } = useWindowDimensions();
  const [width, setWidth] = useState(Math.min(screen, MaxContentWidth));
  const [viewport, setViewport] = useState(0);
  const [contentH, setContentH] = useState(0);
  const [open, setOpen] = useState<JourneyStop | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const scrolledTo = useRef<string | null>(null);
  const scrollY = useSharedValue(0);

  const map = layoutJourney(
    stages.map((s) => s.stops.length),
    width,
    direction,
  );
  const flat = stages.flatMap((s, i) => s.stops.map((stop, j) => ({ stop, at: map.stops[i][j] })));
  const current = flat.find((f) => f.stop.current) ?? flat.find((f) => !f.stop.done) ?? flat[flat.length - 1];
  const topScene = (direction === 'up' ? stages[stages.length - 1] : stages[0])?.scene ?? 'summit';

  // Bring the current stop into view: at once on first show, smoothly after a lesson moved it.
  // Wait until the content is measured, or a native ScrollView may ignore the jump and stay at the top.
  useEffect(() => {
    if (!current || viewport === 0 || contentH < map.height) return;
    const first = scrolledTo.current === null;
    if (scrolledTo.current === current.stop.id) return;
    scrolledTo.current = current.stop.id;
    scroll.current?.scrollTo({ y: scrollTarget(current.at.y, viewport, map.height), animated: !first });
  }, [current, viewport, contentH, map.height]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: SCENE_TOP[topScene] }]}>
      <View style={styles.header}>{header}</View>
      <ScrollView
        ref={scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => scrollY.set(e.nativeEvent.contentOffset.y)}
        onLayout={(e) => setViewport(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContentH(h)}
        contentContainerStyle={styles.scroll}>
        <View
          style={{ width: '100%', maxWidth: MaxContentWidth, height: map.height }}
          onLayout={(e) => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0 && w !== width) setWidth(w);
          }}>
          <Scenery map={map} stages={stages} direction={direction} river={terrain === 'river'} />
          {clouds(map, stages).map((c, i) => (
            <Cloud key={i} cloud={c} scrollY={scrollY} viewport={viewport} />
          ))}

          <View style={[styles.goal, direction === 'up' ? { top: 64 } : { top: map.height - 104 }]}>
            <View style={[styles.goalCard, { backgroundColor: theme.card, borderColor: theme.border, boxShadow: softShadow(theme.shadow) }]}>
              <View style={[styles.goalIcon, { backgroundColor: theme.primarySoft }]}>
                <Icon name={goal.icon} color="primary" />
              </View>
              <View style={styles.flex}>
                <T kind="bodyBold">{goal.title}</T>
                <T kind="small" color="textSecondary">
                  {goal.caption}
                </T>
              </View>
            </View>
          </View>

          {stages.map((stage, i) => (
            <Sign key={stage.id} stage={stage} index={i} box={map.stages[i]} />
          ))}

          {stages.map((stage, i) =>
            stage.stops.map((stop, j) => (
              <StopNode key={stop.id} stop={stop} at={map.stops[i][j]} onPress={() => setOpen(stop)} />
            )),
          )}

          {current ? <Guide at={current.at} width={width} /> : null}
        </View>
      </ScrollView>

      <Sheet open={open !== null} title={open?.title ?? ''} onClose={() => setOpen(null)}>
        {open ? (
          <>
            {open.details}
            <Button
              label={open.done ? (open.reopenLabel ?? 'Luyện lại') : 'Bắt đầu'}
              icon={open.done ? 'restart' : 'play'}
              variant={open.done ? 'secondary' : 'primary'}
              onPress={() => {
                const start = open.onStart;
                setOpen(null);
                start();
              }}
            />
          </>
        ) : null}
      </Sheet>
    </SafeAreaView>
  );
}

// ---- Stops, signs and the guide ----

function StopNode({ stop, at, onPress }: { stop: JourneyStop; at: Point; onPress: () => void }) {
  const theme = useTheme();
  const press = usePressScale();
  const face = stop.done ? theme.successBright : stop.current ? theme.accent : theme.card;
  const iconColor = stop.done ? 'onSuccess' : stop.current ? 'onAccent' : 'primary';
  const status = stop.done ? ', đã hoàn thành' : stop.current ? ', bài gợi ý tiếp theo' : '';
  return (
    <View style={[styles.stop, { left: at.x - NODE / 2, top: at.y - NODE / 2 }]}>
      {stop.current ? <Ripple size={NODE} color={theme.accent} /> : null}
      <Animated.View style={press.style}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${stop.a11y}${status}`}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          onPress={() => {
            feel('select');
            onPress();
          }}
          hitSlop={6}
          style={[
            styles.node,
            {
              backgroundColor: face,
              borderColor: stop.done || stop.current ? face : theme.border,
              boxShadow: softShadow(theme.shadow, stop.current ? 'high' : 'low'),
            },
          ]}>
          <Icon name={stop.done ? 'check-bold' : stop.icon} size="lg" color={iconColor} />
        </Pressable>
      </Animated.View>
      <View style={[styles.label, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <T kind="small" color={stop.current ? 'primary' : 'textSecondary'} style={styles.labelText} numberOfLines={1}>
          {stop.label}
        </T>
      </View>
    </View>
  );
}

function Sign({ stage, index, box }: { stage: JourneyStage; index: number; box: StageBox }) {
  const theme = useTheme();
  const done = stage.stops.filter((s) => s.done).length;
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={`Chặng ${index + 1}, ${stage.place}: ${stage.title}, ${done} trên ${stage.stops.length} bài`}
      style={[styles.sign, { top: box.signY, backgroundColor: 'rgba(255,255,255,0.92)', borderColor: theme.border, boxShadow: softShadow(theme.shadow) }]}>
      <View style={[styles.signIcon, { backgroundColor: theme.primarySoft }]}>
        <Icon name={stage.icon} color="primary" />
      </View>
      <View style={styles.flex}>
        <T kind="caption" color="textSecondary">
          Chặng {index + 1} · {stage.place}
        </T>
        <T kind="heading" numberOfLines={1}>
          {stage.title}
        </T>
      </View>
      <View style={styles.signCount}>
        <T kind="bodyBold" color={done === stage.stops.length ? 'success' : 'primary'}>
          {done}/{stage.stops.length}
        </T>
        {done === stage.stops.length ? <Icon name="flag-variant" size="sm" color="success" /> : null}
      </View>
    </View>
  );
}

/** Giọt waits beside the current stop and hops along the trail when it moves on. */
function Guide({ at, width }: { at: Point; width: number }) {
  const reduced = useReducedMotion();
  const side = at.x > width / 2 ? -1 : 1;
  const tx = at.x + side * (NODE / 2 + MASCOT / 2 + 6) - MASCOT / 2;
  const ty = at.y - MASCOT * 0.9;
  const x = useSharedValue(tx);
  const y = useSharedValue(ty);
  const placed = useRef(false);

  useEffect(() => {
    if (!placed.current || reduced) {
      placed.current = true;
      x.set(tx);
      y.set(ty);
      return;
    }
    feel('success');
    x.set(withSpring(tx, Springs.gentle));
    y.set(withSequence(withTiming(Math.min(y.get(), ty) - STEP * 0.35, { duration: 280 }), withSpring(ty, Springs.pop)));
  }, [reduced, tx, ty, x, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.guide, style]}>
      <Bob>
        <Mascot mood="idle" size={MASCOT} />
      </Bob>
    </Animated.View>
  );
}

// ---- Clouds with parallax ----

type CloudSpec = { x: number; y: number; s: number; depth: number };

function clouds(map: JourneyLayout, stages: JourneyStage[]): CloudSpec[] {
  const out: CloudSpec[] = [];
  const airy: SceneKind[] = ['summit', 'cliffs', 'spring', 'lake', 'sea', 'bridge'];
  stages.forEach((stage, i) => {
    const box = map.stages[i];
    const n = airy.includes(stage.scene) ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const left = (i + k) % 2 === 0;
      out.push({
        x: left ? map.width * 0.12 : map.width * 0.86,
        y: box.top + box.height * (0.35 + 0.35 * k),
        s: 0.7 + ((i * 7 + k * 3) % 5) * 0.12,
        depth: 0.12 + ((i + k) % 3) * 0.05,
      });
    }
  });
  return out;
}

function Cloud({ cloud, scrollY, viewport }: { cloud: CloudSpec; scrollY: SharedValue<number>; viewport: number }) {
  const reduced = useReducedMotion();
  const depth = reduced ? 0 : cloud.depth;
  // Zero shift when the cloud is in the middle of the screen; it lags a little as the page moves.
  const style = useAnimatedStyle(() => {
    const shift = (scrollY.value - (cloud.y - viewport / 2)) * depth;
    return { transform: [{ translateY: Math.max(-70, Math.min(70, shift)) }] };
  });
  const w = 96 * cloud.s;
  const h = 44 * cloud.s;
  return (
    <Animated.View pointerEvents="none" aria-hidden style={[styles.cloud, { left: cloud.x - w / 2, top: cloud.y - h / 2, width: w, height: h }, style]}>
      <Svg width={w} height={h} viewBox="0 0 96 44">
        <Ellipse cx={48} cy={32} rx={44} ry={11} fill={Nature.cloudShade} />
        <Ellipse cx={30} cy={26} rx={20} ry={14} fill={Nature.cloud} />
        <Ellipse cx={52} cy={20} rx={24} ry={18} fill={Nature.cloud} />
        <Ellipse cx={74} cy={27} rx={17} ry={12} fill={Nature.cloud} />
      </Svg>
    </Animated.View>
  );
}

// ---- Scenery (one SVG behind everything) ----

function Scenery({ map, stages, direction, river }: { map: JourneyLayout; stages: JourneyStage[]; direction: Direction; river: boolean }) {
  const W = map.width;
  const H = map.height;
  const id = `sky-${direction}-${river ? 'river' : 'trail'}`;
  const screenOrder = stages.map((s, i) => ({ s, box: map.stages[i], i })).sort((a, b) => a.box.top - b.box.top);
  const trail = smoothPath(map.trail);
  // A river walked "up" starts at a spring pool at the bottom and meets the sea on the horizon.
  const up = direction === 'up';
  const bottomColor = river ? (up ? SCENE_TOP.forest : Nature.seaDeep) : '#D2EEDF';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Svg width={W} height={H}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {[
            <Stop key="start" offset="0" stopColor={SCENE_TOP[screenOrder[0]?.s.scene ?? 'summit']} />,
            ...screenOrder.map(({ s, box }) => (
              <Stop key={s.id} offset={String((box.top + box.height * 0.5) / H)} stopColor={SCENE_TOP[s.scene]} />
            )),
            <Stop key="end" offset="1" stopColor={bottomColor} />,
          ]}
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />

      {screenOrder.map(({ s, box, i }) => (
        <G key={s.id}>{scene(s.scene, box, W, map.stops[i], H, up)}</G>
      ))}

      {river ? (
        <>
          <Path d={trail} stroke={Nature.waterDeep} strokeWidth={40} strokeLinecap="round" fill="none" />
          <Path d={trail} stroke={Nature.water} strokeWidth={30} strokeLinecap="round" fill="none" />
          <Path d={trail} stroke={Nature.waterLight} strokeWidth={4} strokeDasharray="22 30" strokeLinecap="round" fill="none" />
          {/* The river ends at the shore: the open sea covers it, leaving only a faint current. */}
          {up
            ? screenOrder
                .filter(({ s }) => s.scene === 'sea')
                .map(({ s, box }) => <SeaUpFront key={`sea-${s.id}`} box={box} W={W} />)
            : null}
        </>
      ) : (
        <>
          <Path d={trail} stroke={Nature.trailEdge} strokeWidth={22} strokeLinecap="round" fill="none" />
          <Path d={trail} stroke={Nature.trail} strokeWidth={15} strokeLinecap="round" fill="none" />
          <Path d={trail} stroke={Nature.trailEdge} strokeWidth={3} strokeDasharray="1 14" strokeLinecap="round" fill="none" />
        </>
      )}
    </Svg>
    </View>
  );
}

/** Walking a river up, the sea fills the top of the page from the horizon down to a curved shore. */
const SEA_HORIZON = 44;
function seaUpShape(box: StageBox, W: number): string {
  const shore = box.top + box.height - 20;
  return `M0 ${shore} Q ${W * 0.25} ${shore + 26} ${W * 0.5} ${shore} T ${W} ${shore} V ${SEA_HORIZON} H 0 Z`;
}

/** The sea drawn over the river's end (a faint current still shows), with its foam, waves, boats and birds. */
function SeaUpFront({ box, W }: { box: StageBox; W: number }) {
  const shore = box.top + box.height - 20;
  const mid = box.top + box.height / 2;
  return (
    <G>
      <Path d={seaUpShape(box, W)} fill={Nature.sea} opacity={0.82} />
      <Rect x={0} y={SEA_HORIZON} width={W} height={3} fill={Nature.foam} opacity={0.6} />
      <Path d={`M0 ${shore} Q ${W * 0.25} ${shore + 26} ${W * 0.5} ${shore} T ${W} ${shore}`} stroke={Nature.foam} strokeWidth={4} fill="none" opacity={0.8} />
      {Array.from({ length: 6 }, (_, k) => (
        <Path
          key={k}
          d={`M${(k % 2) * W * 0.7 + 14} ${shore - 40 - k * 46} q 14 -8 28 0 t 28 0`}
          stroke={Nature.foam}
          strokeWidth={2.5}
          fill="none"
          opacity={0.8}
        />
      ))}
      <Boat x={W * 0.84} y={mid + 40} />
      <Boat x={W * 0.16} y={box.top + 30} />
      <Path d={`M${W * 0.62} ${SEA_HORIZON - 22} l 8 6 l 8 -6 M${W * 0.7} ${SEA_HORIZON - 34} l 6 5 l 6 -5`} stroke={Nature.trunk} strokeWidth={2} fill="none" />
    </G>
  );
}

/** Small deterministic jitter so repeated shapes do not look stamped. */
const jit = (seed: number, span: number) => (((seed * 9301 + 49297) % 233280) / 233280 - 0.5) * span;

function scene(kind: SceneKind, box: StageBox, W: number, stops: Point[], H: number, up: boolean): ReactNode {
  const top = box.top;
  const bottom = box.top + box.height;
  const mid = top + box.height / 2;
  const edges = (n: number, from = top + 70, to = bottom - 20) =>
    Array.from({ length: n }, (_, k) => {
      const left = k % 2 === 0;
      const y = from + ((to - from) * (k + 0.5)) / n + jit(k + top, 24);
      const x = left ? W * 0.08 + jit(k * 3 + top, W * 0.08) : W * 0.92 + jit(k * 5 + top, W * 0.08);
      return { x, y, k };
    });

  switch (kind) {
    case 'summit': {
      const apex = top - 132;
      return (
        <>
          <Polygon points={`0,${top + 130} ${W * 0.15},${top - 40} ${W * 0.3},${top + 50} ${W * 0.5},${apex + 40} ${W * 0.7},${top + 30} ${W * 0.86},${top - 30} ${W},${top + 120} ${W},${bottom} 0,${bottom}`} fill={Nature.farMountain} />
          <Polygon points={`${W * 0.5},${apex} ${W * 0.12},${top + 210} ${W * 0.88},${top + 210}`} fill={Nature.mountain} />
          <Polygon points={`${W * 0.5},${apex} ${W * 0.5},${top + 210} ${W * 0.88},${top + 210}`} fill={Nature.rock} opacity={0.35} />
          <Polygon points={`${W * 0.5},${apex} ${W * 0.38},${apex + 78} ${W * 0.44},${apex + 66} ${W * 0.5},${apex + 84} ${W * 0.56},${apex + 64} ${W * 0.62},${apex + 78}`} fill={Nature.snow} />
          <Polygon points={`${W * 0.15},${top - 40} ${W * 0.1},${top + 10} ${W * 0.15},${top} ${W * 0.2},${top + 12}`} fill={Nature.snow} />
          <Polygon points={`${W * 0.86},${top - 30} ${W * 0.81},${top + 16} ${W * 0.86},${top + 8} ${W * 0.91},${top + 18}`} fill={Nature.snow} />
          <Rect x={W * 0.5 - 1.5} y={apex - 30} width={3} height={32} fill={Nature.trunk} />
          <Polygon points={`${W * 0.5 + 1.5},${apex - 30} ${W * 0.5 + 24},${apex - 22} ${W * 0.5 + 1.5},${apex - 14}`} fill={Nature.seaDeep} />
          {edges(2, top + 240).map(({ x, y, k }) => (
            <Pine key={k} x={x} y={y} s={0.9} />
          ))}
        </>
      );
    }
    case 'cliffs':
      return (
        <>
          <Polygon points={`0,${top} ${W * 0.16},${top + 60} ${W * 0.1},${top + 140} ${W * 0.2},${mid} ${W * 0.12},${bottom - 60} ${W * 0.18},${bottom} 0,${bottom}`} fill={Nature.rock} />
          <Polygon points={`0,${top + 40} ${W * 0.09},${top + 120} ${W * 0.05},${mid + 30} 0,${mid + 80}`} fill={Nature.rockDark} />
          <Polygon points={`${W},${top + 20} ${W * 0.85},${top + 90} ${W * 0.9},${mid - 10} ${W * 0.8},${mid + 70} ${W * 0.88},${bottom} ${W},${bottom}`} fill={Nature.rock} />
          <Polygon points={`${W},${mid} ${W * 0.93},${mid + 50} ${W},${bottom - 30}`} fill={Nature.rockDark} />
          <Pine x={W * 0.2} y={bottom - 30} s={0.8} />
          <Pine x={W * 0.84} y={top + 80} s={0.7} />
        </>
      );
    case 'lake':
      return (
        <>
          <Ellipse cx={W * 0.04} cy={mid + 22} rx={W * 0.26} ry={86} fill={Nature.meadowDeep} />
          <Ellipse cx={W * 0.04} cy={mid + 20} rx={W * 0.2} ry={70} fill={Nature.water} />
          <Ellipse cx={W * 0.04} cy={mid + 14} rx={W * 0.14} ry={44} fill={Nature.waterLight} opacity={0.6} />
          <Polygon points={`${W * 0.84},${top + 30} ${W},${top + 6} ${W},${bottom - 40} ${W * 0.86},${bottom - 56}`} fill={Nature.rock} opacity={0.8} />
          <Rect x={W * 0.9} y={top + 40} width={W * 0.07} height={box.height - 110} rx={6} fill={Nature.water} />
          <Rect x={W * 0.92} y={top + 40} width={3} height={box.height - 110} fill={Nature.foam} opacity={0.8} />
          <Ellipse cx={W * 0.935} cy={bottom - 66} rx={W * 0.09} ry={14} fill={Nature.waterLight} />
          <Polygon points={`${W * 0.84},${top} ${W},${top - 20} ${W},${top + 60}`} fill={Nature.rock} />
          {edges(2, mid + 90).map(({ x, y, k }) => (
            <Pine key={k} x={x} y={y} s={0.85} />
          ))}
        </>
      );
    case 'forest':
    case 'stream':
      return (
        <>
          <Ellipse cx={0} cy={mid} rx={W * 0.24} ry={box.height * 0.46} fill={Nature.meadowDeep} opacity={0.7} />
          <Ellipse cx={W} cy={mid + 30} rx={W * 0.24} ry={box.height * 0.44} fill={Nature.meadowDeep} opacity={0.7} />
          {edges(kind === 'forest' ? 8 : 5).map(({ x, y, k }) => (
            <Pine key={k} x={x} y={y} s={0.85 + (k % 3) * 0.15} />
          ))}
          {kind === 'stream'
            ? [0.3, 0.7].map((f, k) => <Ellipse key={k} cx={k ? W * 0.82 : W * 0.18} cy={top + box.height * f} rx={14} ry={8} fill={Nature.rock} />)
            : null}
        </>
      );
    case 'meadow':
    case 'fields':
      return (
        <>
          <Ellipse cx={0} cy={mid} rx={W * 0.24} ry={90} fill={Nature.meadow} />
          <Ellipse cx={W} cy={mid + 60} rx={W * 0.26} ry={100} fill={Nature.meadowDeep} />
          {kind === 'fields'
            ? Array.from({ length: 6 }, (_, k) => (
                <Path
                  key={k}
                  d={`M0 ${top + 60 + k * 26} q ${W * 0.06} -8 ${W * 0.12} 0 t ${W * 0.12} 0`}
                  stroke={Nature.fieldLine}
                  strokeWidth={3}
                  fill="none"
                />
              ))
            : edges(6).map(({ x, y, k }) => <Circle key={k} cx={x} cy={y} r={3} fill={k % 2 ? '#F7B6C1' : Nature.cloud} />)}
          {kind === 'fields' ? <Pine x={W * 0.9} y={top + 90} s={0.8} /> : null}
        </>
      );
    case 'village':
      return (
        <>
          <Ellipse cx={0} cy={mid - 20} rx={W * 0.26} ry={box.height * 0.42} fill={Nature.meadow} />
          <Ellipse cx={W} cy={mid + 40} rx={W * 0.26} ry={box.height * 0.42} fill={Nature.meadowDeep} opacity={0.8} />
          {edges(4).map(({ x, y, k }) => (
            <House key={k} x={x} y={y} s={1} roof={k % 2 ? Nature.roofTeal : Nature.roof} />
          ))}
          <Pine x={W * 0.2} y={top + 70} s={0.75} />
          <Pine x={W * 0.8} y={bottom - 40} s={0.75} />
          {bottom + 10 >= H - 130 ? (
            <Path d={`M0 ${H - 60} Q ${W * 0.25} ${H - 80} ${W * 0.5} ${H - 60} T ${W} ${H - 60} V ${H} H 0 Z`} fill={Nature.water} />
          ) : null}
        </>
      );
    case 'spring': {
      if (up) {
        // The river is born in a rocky pool at the bottom of the page and runs up the screen.
        const px = W / 2;
        const py = (stops[0]?.y ?? bottom) + STEP * 0.9;
        return (
          <>
            <Polygon points={`0,${H} 0,${top + 150} ${W * 0.14},${top + 90} ${W * 0.26},${top + 190} ${W * 0.34},${py - 30} ${W * 0.3},${H}`} fill={Nature.rock} opacity={0.85} />
            <Polygon points={`0,${top + 150} ${W * 0.14},${top + 90} ${W * 0.1},${top + 150}`} fill={Nature.snow} />
            <Polygon points={`${W},${H} ${W},${top + 120} ${W * 0.86},${top + 60} ${W * 0.74},${top + 170} ${W * 0.66},${py - 30} ${W * 0.7},${H}`} fill={Nature.rock} opacity={0.85} />
            <Polygon points={`${W},${top + 120} ${W * 0.86},${top + 60} ${W * 0.9},${top + 120}`} fill={Nature.snow} />
            <Polygon points={`0,${py + 10} ${W * 0.12},${bottom + 20} ${W * 0.22},${py + 30} ${W * 0.3},${H} 0,${H}`} fill={Nature.rockDark} opacity={0.7} />
            <Polygon points={`${W},${py + 6} ${W * 0.88},${bottom + 24} ${W * 0.76},${py + 34} ${W * 0.7},${H} ${W},${H}`} fill={Nature.rockDark} opacity={0.7} />
            <Ellipse cx={px} cy={py + 6} rx={W * 0.2} ry={26} fill={Nature.waterDeep} />
            <Ellipse cx={px} cy={py + 4} rx={W * 0.17} ry={20} fill={Nature.water} />
            <Ellipse cx={px - 10} cy={py} rx={W * 0.08} ry={7} fill={Nature.waterLight} opacity={0.8} />
            {[-1, 1].map((s) => (
              <Ellipse key={s} cx={px + s * W * 0.19} cy={py + 10} rx={14} ry={9} fill={Nature.rock} />
            ))}
            {edges(4, top + 200, bottom - 10).map(({ x, y, k }) => (
              <Pine key={k} x={x} y={y} s={0.85} />
            ))}
          </>
        );
      }
      return (
        <>
          <Polygon points={`0,${top + 40} ${W * 0.22},${top - 90} ${W * 0.42},${top + 20} ${W * 0.6},${top - 110} ${W * 0.8},${top + 10} ${W},${top - 60} ${W},${top + 120} 0,${top + 120}`} fill={Nature.farMountain} opacity={0.8} />
          <Polygon points={`${W * 0.6},${top - 110} ${W * 0.55},${top - 64} ${W * 0.6},${top - 72} ${W * 0.65},${top - 62}`} fill={Nature.snow} />
          {edges(4, top + 150).map(({ x, y, k }) => (
            <Pine key={k} x={x} y={y} s={0.85} />
          ))}
        </>
      );
    }
    case 'bridge': {
      const a = stops[0];
      const b = stops[1] ?? stops[0];
      const cx = a && b ? (a.x + b.x) / 2 : W / 2;
      const cy = a && b ? (a.y + b.y) / 2 : mid;
      return (
        <>
          <Path d={`M${cx - 56} ${cy + 8} Q ${cx} ${cy - 30} ${cx + 56} ${cy + 8}`} stroke={Nature.roof} strokeWidth={8} fill="none" strokeLinecap="round" />
          <Path d={`M${cx - 56} ${cy + 8} Q ${cx} ${cy - 30} ${cx + 56} ${cy + 8}`} stroke={Nature.wall} strokeWidth={3} fill="none" strokeDasharray="4 6" />
          <Boat x={W * 0.86} y={top + 120} />
          <House x={W * 0.1} y={top + 110} s={0.9} roof={Nature.roofTeal} />
          <Pine x={W * 0.1} y={bottom - 40} s={0.8} />
        </>
      );
    }
    case 'sea': {
      if (up) {
        // Walking up, the sea is the far horizon at the top of the page. Only its water is drawn here;
        // waves and boats go on top of the river with `SeaUpFront`, so the river ends at the shore.
        return <Path d={seaUpShape(box, W)} fill={Nature.sea} />;
      }
      return (
        <>
          <Path d={`M0 ${mid} Q ${W * 0.25} ${mid - 24} ${W * 0.5} ${mid} T ${W} ${mid} V ${H} H 0 Z`} fill={Nature.sea} />
          {Array.from({ length: 5 }, (_, k) => (
            <Path
              key={k}
              d={`M${(k % 2) * W * 0.18 + 10} ${mid + 30 + k * 34} q 14 -8 28 0 t 28 0`}
              stroke={Nature.foam}
              strokeWidth={2.5}
              fill="none"
              opacity={0.8}
            />
          ))}
          <Boat x={W * 0.82} y={mid + 70} />
          <Path d={`M${W * 0.2} ${top + 60} l 8 6 l 8 -6 M${W * 0.28} ${top + 44} l 6 5 l 6 -5`} stroke={Nature.trunk} strokeWidth={2} fill="none" />
        </>
      );
    }
  }
}

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + 10 * s} rx={15 * s} ry={4 * s} fill={Nature.pineDark} opacity={0.18} />
      <Rect x={x - 2.5 * s} y={y} width={5 * s} height={10 * s} fill={Nature.trunk} />
      <Polygon points={`${x},${y - 34 * s} ${x - 13 * s},${y - 10 * s} ${x + 13 * s},${y - 10 * s}`} fill={Nature.pineDark} />
      <Polygon points={`${x},${y - 24 * s} ${x - 16 * s},${y + 2 * s} ${x + 16 * s},${y + 2 * s}`} fill={Nature.pine} />
    </G>
  );
}

function House({ x, y, s, roof }: { x: number; y: number; s: number; roof: string }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + 5 * s} rx={19 * s} ry={4 * s} fill={Nature.pineDark} opacity={0.18} />
      <Rect x={x - 12 * s} y={y - 12 * s} width={24 * s} height={16 * s} fill={Nature.wall} stroke={Nature.trailEdge} strokeWidth={1} />
      <Polygon points={`${x - 15 * s},${y - 11 * s} ${x},${y - 25 * s} ${x + 15 * s},${y - 11 * s}`} fill={roof} />
      <Rect x={x - 3 * s} y={y - 5 * s} width={6 * s} height={9 * s} fill={roof} />
    </G>
  );
}

function Boat({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Path d={`M${x - 16} ${y} L ${x + 16} ${y} L ${x + 10} ${y + 8} L ${x - 10} ${y + 8} Z`} fill={Nature.roof} />
      <Polygon points={`${x},${y - 26} ${x},${y - 2} ${x + 14},${y - 4}`} fill={Nature.wall} />
      <Rect x={x - 1} y={y - 26} width={2} height={26} fill={Nature.trunk} />
    </G>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { zIndex: 2 },
  scroll: { alignItems: 'center' },
  stop: { position: 'absolute', width: NODE, alignItems: 'center' },
  node: { width: NODE, height: NODE, borderRadius: NODE / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  label: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    maxWidth: 120,
    minWidth: 52,
  },
  labelText: { textAlign: 'center', fontSize: 12, lineHeight: 18 },
  sign: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  signIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  signCount: { alignItems: 'center', minWidth: 40 },
  goal: { position: 'absolute', left: Spacing.five, right: Spacing.five, alignItems: 'center' },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  goalIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  guide: { position: 'absolute', left: 0, top: 0 },
  cloud: { position: 'absolute' },
});
