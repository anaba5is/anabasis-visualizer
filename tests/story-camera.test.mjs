import assert from 'node:assert/strict';
import test from 'node:test';
import { beatCamera, cameraAt, establishLeg, screenCenterAt } from '../story-camera.mjs';
import { storyBeats } from '../story-beats.mjs';
import { stops } from '../story.mjs';

test('a beat establishes wide and holds at the destination', () => {
  const origin = { lon: 28, lat: 38, scale: 1.3 };
  const target = { lon: 44, lat: 33, scale: 1.4 };
  const wide = establishLeg([[28, 38], [36, 34], [44, 33]], target, .16);
  assert.ok(wide.scale < origin.scale);
  assert.deepEqual(cameraAt(origin, target, 0, wide), origin);
  assert.deepEqual(cameraAt(origin, target, .24, wide), wide);
  assert.deepEqual(cameraAt(origin, target, .92, wide), target);
  assert.deepEqual(cameraAt(origin, target, 1, wide), target);
});

test('camera turns through the short longitude arc', () => {
  const origin = { lon: 174, lat: 35, scale: .2 };
  const target = { lon: -172, lat: 40, scale: 1.4 };
  const midpoint = cameraAt(origin, target, .5);
  assert.ok(Math.abs(midpoint.lon) > 178);
  assert.ok(midpoint.scale > .2 && midpoint.scale < 1.4);
});

test('Theches frames north of the candidate ridge and long legs get time', () => {
  const ridge = stops.find(stop => stop.id === 'mount-theches');
  assert.ok(beatCamera(ridge, storyBeats[ridge.id]).lat > ridge.coords[1]);
  assert.ok(storyBeats['great-zab'].duration > storyBeats.mespila.duration);
  assert.equal(storyBeats.sardis.duration, 2400);
});

test('opening dolly keeps the previous screen center at the handoff', () => {
  const origin = { x: 720, y: 479 };
  const target = { x: 511, y: 404 };
  assert.deepEqual(screenCenterAt(origin, target, 0), origin);
  assert.deepEqual(screenCenterAt(origin, target, 1), target);
  assert.ok(screenCenterAt(origin, target, .5).x < origin.x);
});
