import assert from 'node:assert/strict';
import test from 'node:test';
import { routeOffsets, routeTone, routeTrace, scrubState } from '../route-geometry.mjs';
import { stops } from '../story.mjs';

test('great-circle distances and the progressive trace use the plotted geometry', () => {
  const points = [[0, 0], [1, 0], [3, 0]];
  const offsets = routeOffsets(points);
  assert.equal(Math.round(offsets.at(-1)), 334);
  assert.deepEqual(routeTrace(points, offsets, 0), [[0, 0]]);
  assert.deepEqual(routeTrace(points, offsets, 1), points);
  const head = routeTrace(points, offsets, .5).at(-1);
  assert.ok(Math.abs(head[0] - 1.5) < 1e-9);
});

test('continuous scrub selects the incoming leg and keeps exact station positions', () => {
  assert.deepEqual(scrubState(0, 14), { index: 0, fraction: 1 });
  assert.deepEqual(scrubState(2.25, 14), { index: 3, fraction: .25 });
  assert.deepEqual(scrubState(3, 14), { index: 3, fraction: 1 });
  assert.deepEqual(scrubState(30, 14), { index: 14, fraction: 1 });
});

test('Cunaxa is the last gold leg before the silver retreat', () => {
  const pivot = stops.findIndex(stop => stop.id === 'cunaxa');
  assert.equal(routeTone(pivot, pivot), 'inland');
  assert.equal(routeTone(pivot + 1, pivot), 'retreat');
  assert.equal(routeTone(stops.length - 1, pivot), 'retreat');
});
