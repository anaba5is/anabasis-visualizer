import assert from 'node:assert/strict';
import test from 'node:test';
import { pickMapTarget } from '../map-targets.mjs';
import { mapCoordinateAt, cameraForAnchor } from '../map-pinch.mjs';
import { geographicNote, nearbyMapFeature, rangeAxes } from '../map-features.mjs';
import { mapLabels } from '../map-data.mjs';
import { project } from '../globe.mjs';

const target = (id, left, top, width, height, pin = false) =>
  ({ id, pin, rect: { left, top, width, height, right: left + width, bottom: top + height } });

test('an exact name wins over an expanded pin, while adjacent pins are resolved by distance', () => {
  const name = target('magadha', 42, 30, 48, 12);
  const pin = target('another-place', 52, 19, 8, 8, true);
  assert.equal(pickMapTarget({ x: 56, y: 32 }, [pin, name], true)?.id, 'magadha');
  assert.equal(pickMapTarget({ x: 56, y: 24 }, [name, pin], true)?.id, 'another-place');
  const first = target('first', 30, 30, 8, 8, true);
  const second = target('second', 50, 29, 8, 8, true);
  assert.equal(pickMapTarget({ x: 47, y: 38 }, [first, second], true)?.id, 'second');
});

test('touch gets forgiving targets without turning distant blank terrain into a selection', () => {
  const pin = target('pin', 40, 40, 8, 8, true);
  assert.equal(pickMapTarget({ x: 62, y: 45 }, [pin], true)?.id, 'pin');
  assert.equal(pickMapTarget({ x: 62, y: 45 }, [pin], false), undefined);
  assert.equal(pickMapTarget({ x: 75, y: 45 }, [pin], true), undefined);
});

test('off-center pinch keeps the geographic anchor under the shifted midpoint', () => {
  const view = { lon: 23, lat: 33, x: 208, y: 390, radius: 170 };
  const anchor = mapCoordinateAt({ x: 269, y: 415 }, view);
  const point = { x: 280, y: 429 };
  const moved = { ...view, radius: 280 };
  const center = cameraForAnchor(anchor, point, moved);
  assert(center);
  const projected = project(anchor, { ...moved, ...center });
  assert(projected.visible);
  assert(Math.hypot(projected.x - point.x, projected.y - point.y) < 1e-8);
  assert.equal(mapCoordinateAt({ x: 1, y: 1 }, view), undefined);
  assert.equal(cameraForAnchor(anchor, { x: 1, y: 1 }, view), undefined);
});

test('all named geographic features have sourced notes and a nearby line only wins within tolerance', () => {
  for (const name of [...mapLabels.map(label => label.name), ...Object.keys(rangeAxes)]) {
    const detail = geographicNote(name);
    assert(detail?.note, name);
    assert.equal(new URL(detail.source).protocol, 'https:', name);
  }
  const view = { locate: ([x, y]) => ({ x, y, visible: x >= 0 }) };
  const features = [
    { name: 'river', lines: [[[10, 10], [92, 10]]] },
    { name: 'range', lines: [[[10, 40], [92, 40]]] },
    { name: 'hidden reach', lines: [[[-20, 22], [-9, 22]]] },
  ];
  assert.equal(nearbyMapFeature({ x: 52, y: 12 }, view, features, 8), 'river');
  assert.equal(nearbyMapFeature({ x: 52, y: 28 }, view, features, 8), undefined);
  assert.equal(nearbyMapFeature({ x: 52, y: 37 }, view, features, 8), 'range');
});
