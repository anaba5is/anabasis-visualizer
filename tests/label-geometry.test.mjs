import assert from 'node:assert/strict';
import test from 'node:test';
import { firstAvailableLabel, labelBox, labelFits, labelOnGlobe } from '../label-geometry.mjs';
import { createMapLabels } from '../map-labels.mjs';

const bounds = { left: 8, right: 312, top: 60, bottom: 420 };
const metrics = { width: 80, above: 12, below: 4 };

test('SVG text anchors reserve the correct side of a marker', () => {
  assert.equal(labelBox(100, 100, metrics, 'start').left, 100);
  assert.equal(labelBox(100, 100, metrics).left, 60);
  assert.equal(labelBox(100, 100, metrics, 'end').left, 20);
});

test('labels cannot enter the area occupied by the mobile controls', () => {
  assert.equal(labelFits(labelBox(160, 417, metrics), bounds, []), false);
  assert.equal(labelFits(labelBox(160, 72, metrics), bounds, []), true);
});

test('placement tries the opposite side when the first label is out of bounds', () => {
  const label = firstAvailableLabel(
    { x: 295, y: 110 }, metrics, [[12, 0, 'start'], [-12, 0, 'end']], bounds, [],
  );
  assert.equal(label.anchor, 'end');
});

test('placement avoids a route pin and declines when all options collide', () => {
  const pin = { left: 145, right: 157, top: 104, bottom: 116 };
  const point = { x: 160, y: 110 };
  const candidates = [[0, 0, 'middle'], [14, 0, 'start']];
  assert.equal(firstAvailableLabel(point, metrics, candidates, bounds, [pin]).anchor, 'start');
  assert.equal(firstAvailableLabel(point, metrics, candidates.slice(0, 1), bounds, [pin]), undefined);
});

test('a label can try another anchor when its first box extends beyond the globe', () => {
  const point = { x: 301, y: 180 };
  const limb = { x: 237, y: 181, radius: 74 };
  const candidates = [[0, 0, 'middle'], [-6, 0, 'end']];
  assert.equal(firstAvailableLabel(point, metrics, candidates, bounds, [], label => labelOnGlobe(label, limb)).anchor, 'end');
});

test('context labels honor priority across layers and suppress a duplicate only after placement', t => {
  globalThis.getComputedStyle = () => ({ fontSize: '13px', strokeWidth: '3px' });
  t.after(() => { delete globalThis.getComputedStyle; });
  const makeNode = textContent => ({
    textContent,
    style: {},
    getComputedTextLength: () => 54,
    setAttribute(name, value) { this[name] = value; },
  });
  const sea = makeNode('Black Sea');
  const region = makeNode('Armenia');
  const administration = makeNode('Armenia');
  const landmark = makeNode('Centrites');
  const labels = createMapLabels([], [], [
    { node: sea, coords: [170, 190], kind: 'sea', priority: 100 },
    { node: region, coords: [238, 290], kind: 'land', priority: 83 },
  ], {});
  const view = {
    width: 390, scale: 1.2, labelBounds: { left: 0, top: 0, right: 390, bottom: 844 },
    locate: ([x, y]) => ({ x, y, depth: 1, visible: true }),
  };
  const candidates = [
    { node: landmark, point: view.locate([170, 190]), offsets: [[0, 0, 'middle']], priority: 55 },
    { node: administration, point: view.locate([235, 270]), offsets: [[0, 0, 'middle']], priority: 104, replaces: region },
  ];
  labels.drawContext(view, [], candidates, true);
  assert.equal(landmark.visibility, 'hidden');
  assert.equal(sea.visibility, 'visible');
  assert.equal(administration.visibility, 'visible');
  assert.equal(region.visibility, 'hidden');

  labels.drawContext(view, [{ left: 180, top: 257, right: 310, bottom: 276 }], candidates, true);
  assert.equal(administration.visibility, 'hidden');
  assert.equal(region.visibility, 'visible');
});
