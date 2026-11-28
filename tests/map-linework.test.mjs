import assert from 'node:assert/strict';
import test from 'node:test';
import { createMapLinework } from '../map-linework.mjs';

const coordinates = [[1, 2], [8, 9]];
const view = { scale: 1, locate: ([x, y]) => ({ x, y, visible: true }) };
const activeLayers = { grid: true, route: true, altRoute: true };

function capture() {
  const writes = [];
  return { writes, setAttribute: (...write) => writes.push(write) };
}

test('station changes do not rewrite linework at an unchanged projection', () => {
  const gridNode = capture();
  const line = capture();
  const arrow = capture();
  const alternative = { line: capture(), shadow: capture(), points: coordinates };
  const draw = createMapLinework({
    grid: [{ node: gridNode, points: coordinates, regional: true }],
    rivers: [],
    legs: [undefined, { line, arrow, shadow: capture(), points: coordinates }],
    alternative,
    requestRivers() {},
  });

  draw(view, 'same-camera', activeLayers);
  draw(view, 'same-camera', activeLayers);
  assert.equal(gridNode.writes.length, 1);
  assert.equal(line.writes.length, 1);
  assert.equal(arrow.writes.length, 2);
  assert.equal(alternative.line.writes.length, 1);
  draw(view, 'moved-while-hidden', { grid: false, route: false, altRoute: false });
  draw(view, 'moved-while-hidden', activeLayers);
  assert.equal(gridNode.writes.length, 3);
  assert.equal(line.writes.length, 2);
  assert.equal(alternative.line.writes.length, 2);
});

test('the river layer projects newly loaded geometry at the current camera', () => {
  const rivers = [];
  const river = capture();
  let requested = false;
  const draw = createMapLinework({
    grid: [], rivers, legs: [], requestRivers() { requested = true; },
  });
  const layers = { grid: false, route: true, altRoute: false };
  draw(view, 'unchanged', layers);
  assert.equal(requested, true);
  rivers.push({ node: river, lines: [coordinates] });
  draw(view, 'unchanged', layers);
  draw(view, 'unchanged', layers);
  assert.deepEqual(river.writes, [['d', 'M1.0 2.0L8.0 9.0']]);
  draw({ ...view, scale: .3 }, 'zoomed-out', layers);
  assert.deepEqual(river.writes.at(-1), ['d', '']);
});
