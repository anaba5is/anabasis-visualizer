import assert from 'node:assert/strict';
import test from 'node:test';
import { profilePoints } from '../elevation-strip.mjs';
import { seaLegs } from '../map-data.mjs';
import { routeElevation } from '../route-elevation.mjs';
import { stops } from '../story.mjs';

test('every leg has a sampled profile and sea legs stay at sea level', () => {
  assert.deepEqual(Object.keys(routeElevation), stops.slice(1).map(stop => stop.id));
  for (const [id, heights] of Object.entries(routeElevation)) {
    assert.equal(heights.length, 25, id);
    assert.ok(heights.every(height => height >= 0 && height < 2700), id);
    if (seaLegs.has(id)) assert.ok(heights.every(height => height === 0), id);
  }
});

test('adjacent legs meet at the same height, and stops align with the itinerary', () => {
  for (let i = 2; i < stops.length; i++) {
    const [before, after] = [stops[i - 1].id, stops[i].id];
    if (seaLegs.has(before) || seaLegs.has(after)) continue;
    assert.equal(routeElevation[before].at(-1), routeElevation[after][0], `${before} to ${after}`);
  }
  const points = profilePoints(stops);
  assert.deepEqual(points[0], [0, routeElevation.tarsus[0]]);
  assert.equal(points.at(-1)[0], stops.length - 1);
  stops.slice(1).forEach((stop, i) => {
    assert.equal(points.find(([x]) => x === i + 1)[1], routeElevation[stop.id].at(-1), stop.id);
  });
  assert.ok(points.every(([x], i) => !i || x > points[i - 1][0]));
});
