import assert from 'node:assert/strict';
import test from 'node:test';
import { politicalRegions } from '../historical-data.mjs';
import { mapLabels } from '../map-data.mjs';
import { stops } from '../story.mjs';
import { defaultHold, storyBeats } from '../story-beats.mjs';
import { startsAct, turningPoints } from '../story-moments.mjs';
import { primaryQuotes } from '../expedition-metrics.mjs';
import { createMapLabels } from '../map-labels.mjs';

test('every route stop has a bounded story context and an existing polity when used', () => {
  assert.deepEqual(Object.keys(storyBeats), stops.map(stop => stop.id));
  const polityIds = new Set(politicalRegions.map(region => region.id));
  for (const [id, beat] of Object.entries(storyBeats)) {
    assert.ok(beat.context.length <= 2, id);
    if (beat.polity) assert.ok(polityIds.has(beat.polity), id);
  }
  assert.equal(storyBeats.cunaxa.polity, 'achaemenid-empire');
  assert.equal(storyBeats['great-zab'].polity, undefined);
});

test('every context label names a place the map can draw', () => {
  const names = new Set([...mapLabels, ...stops].map(place => place.name));
  for (const [id, beat] of Object.entries(storyBeats)) {
    for (const name of beat.context) assert.ok(names.has(name), `${id}: ${name}`);
  }
});

test('the story label budget excludes unrelated land and river labels', t => {
  globalThis.getComputedStyle = () => ({ fontSize: '11px' });
  t.after(() => { delete globalThis.getComputedStyle; });
  const labels = [
    ['Cilicia', 'land'], ['Pyramus', 'river'], ['Mesopotamia', 'land'],
    ['Black Sea', 'sea'], ['Euphrates', 'river'],
  ].map(([name, kind], index) => ({
    name, kind, priority: 50, coords: [72 + 143 * index, 80],
    node: {
      style: {}, textContent: name,
      getComputedTextLength: () => 50,
      setAttribute(key, value) { this[key] = value; },
    },
  }));
  const renderer = createMapLabels([], [], labels, {});
  const view = {
    width: 800, scale: 1.5,
    labelBounds: { top: 0, bottom: 800, left: 0, right: 800 },
    locate: ([x, y]) => ({ x, y, depth: 1, visible: true }),
  };
  const shown = () => labels.filter(label => label.node.visibility === 'visible').map(label => label.name);
  renderer.drawContext({ ...view, storyBeat: storyBeats.tarsus }, [], [], true);
  assert.deepEqual(shown(), ['Cilicia', 'Pyramus', 'Black Sea']);
  renderer.drawContext(view, [], [], true);
  assert.equal(shown().length, labels.length);
});

test('playback leaves time to read each chapter card, set piece and quote after the camera lands', () => {
  stops.forEach((stop, index) => {
    const { duration, hold = defaultHold } = storyBeats[stop.id];
    const quote = !turningPoints[stop.id] && stop.id !== 'mount-theches' && primaryQuotes[stop.id]?.mapCallout;
    const reading = (startsAct(stops, index) ? 1500 : 0) + (turningPoints[stop.id] ? 4200 : 0)
      + (quote ? primaryQuotes[stop.id].text.length * 42 : 0) + (stop.id === 'mount-theches' ? 4400 : 0);
    assert.ok(hold - duration >= reading, `${stop.id}: ${hold - duration} ms for ${reading} ms of reading`);
  });
});
