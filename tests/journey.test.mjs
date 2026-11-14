import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BOTTOM_SPACE, EDGE, layoutJourney, scrollTarget, smoothPath, stageHeight, TOP_SPACE } from '../src/lib/journey.ts';

const counts = [4, 4, 4, 4, 4, 4];

test('climbing: the first stage is at the bottom and every next stop is higher', () => {
  const map = layoutJourney(counts, 375, 'up');
  const flat = map.stops.flat();
  assert.equal(flat.length, 24);
  for (let i = 1; i < flat.length; i++) assert.ok(flat[i].y < flat[i - 1].y, `stop ${i} is not higher`);
  assert.ok(map.stages[0].top > map.stages[5].top, 'stage 1 sits below stage 6');
});

test('following the river: stops go down the page', () => {
  const map = layoutJourney([2, 2, 2], 375, 'down');
  const flat = map.stops.flat();
  for (let i = 1; i < flat.length; i++) assert.ok(flat[i].y > flat[i - 1].y);
  assert.equal(map.stages[0].top, TOP_SPACE);
});

test('stages are stacked without gaps and the page height adds up', () => {
  for (const dir of ['up', 'down']) {
    const map = layoutJourney(counts, 375, dir);
    const boxes = [...map.stages].sort((a, b) => a.top - b.top);
    for (let i = 1; i < boxes.length; i++) assert.equal(boxes[i].top, boxes[i - 1].top + boxes[i - 1].height);
    const sum = counts.reduce((s, n) => s + stageHeight(n), 0);
    assert.equal(map.height, TOP_SPACE + sum + BOTTOM_SPACE);
    for (const [i, stops] of map.stops.entries()) {
      for (const p of stops) assert.ok(p.y > map.stages[i].signY + 40 && p.y < map.stages[i].top + map.stages[i].height, `${dir}: stop outside its stage`);
    }
  }
});

test('the trail winds but never leaves the screen, on a small phone and a tablet', () => {
  for (const width of [320, 375, 430, 560]) {
    const flat = layoutJourney(counts, width, 'up').stops.flat();
    const xs = flat.map((p) => p.x);
    assert.ok(Math.min(...xs) >= EDGE && Math.max(...xs) <= width - EDGE, `width ${width}`);
    assert.ok(Math.max(...xs) - Math.min(...xs) > width * 0.3, `width ${width}: trail should wind`);
  }
});

test('the trail has a lead-in and lead-out and a smooth path through every point', () => {
  const map = layoutJourney([2, 2], 375, 'down');
  assert.equal(map.trail.length, 6);
  const d = smoothPath(map.trail);
  assert.ok(d.startsWith('M'));
  assert.equal((d.match(/C/g) ?? []).length, 5);
  assert.equal(smoothPath([]), '');
});

test('scrolling puts the stop a little above the middle, within the page', () => {
  assert.equal(scrollTarget(1000, 800, 3000), 640);
  assert.equal(scrollTarget(100, 800, 3000), 0);
  assert.equal(scrollTarget(2950, 800, 3000), 2200);
});
