import assert from 'node:assert/strict';
import test from 'node:test';
import { connectStoryMoments, startsAct } from '../story-moments.mjs';
import { journeyChapters, stops } from '../story.mjs';

function setup(reduced) {
  function node() {
    const children = new Map();
    const events = {};
    const classes = new Set();
    return {
      hidden: true, inert: false, dataset: {}, events, classes,
      classList: { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) },
      addEventListener: (event, listener) => { events[event] = listener; },
      querySelector(selector) {
        if (!children.has(selector)) children.set(selector, node());
        return children.get(selector);
      },
      contains(target) {
        return this === target || [...children.values()].some(child => child.contains(target));
      },
      focus() { globalThis.document.activeElement = this; },
    };
  }
  const root = node();
  const scheduled = [];
  const announced = [];
  let interrupted = false;
  const moments = connectStoryMoments(root, { matches: reduced }, () => {}, {
    schedule(callback, ms) { scheduled.push({ callback, ms }); return scheduled.length; },
    cancel() {},
    announce: message => announced.push(message),
    interruptEnding() { interrupted = true; },
  });
  function escape(target) {
    const event = {
      key: 'Escape',
      target,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.stopped = true; },
    };
    root.events.keydown(event);
    return event;
  }
  return { root, moments, scheduled, announced, escape, interrupted: () => interrupted, get: selector => root.querySelector(selector) };
}

test('only the first stop of each of the four acts starts an act', () => {
  assert.deepEqual(stops.filter((_, i) => startsAct(stops, i)).map(stop => stop.id),
    ['sardis', 'great-zab', 'trapezus', 'byzantium']);
});

test('skipping a chapter reveals its turn and old timers cannot erase a new moment', t => {
  globalThis.document = { activeElement: null };
  t.after(() => { delete globalThis.document; });
  const { root, moments, scheduled, get } = setup(false);
  const greatZab = stops.find(stop => stop.id === 'great-zab');
  moments.arrive(greatZab, journeyChapters.Retreat);
  assert.equal(get('#chapter-moment').hidden, false);
  assert.equal(scheduled[0].ms, 1500);
  get('#chapter-moment').querySelector('button').events.click();
  assert.equal(get('#chapter-moment').hidden, true);
  assert.equal(get('#turning-moment').querySelector('strong').textContent, 'Xenophon becomes a general');

  moments.arrive(stops.find(stop => stop.id === 'mount-theches'));
  const openPopover = { closest: selector => selector === '.glass-popover' };
  assert.equal(escape(openPopover).stopped, undefined);
  assert.equal(get('#sea-moment').hidden, true);
  assert.ok(root.classes.has('sea-reveal'));
  scheduled.at(-2).callback();
  assert.equal(get('#sea-moment').hidden, false);
  scheduled[0].callback();
  assert.equal(get('#sea-moment').hidden, false);
  assert.ok(root.classes.has('sea-reveal'));
});

test('reduced motion leaves Thalatta readable without playing the sweep', t => {
  globalThis.document = { activeElement: null };
  t.after(() => { delete globalThis.document; });
  const { root, moments, get } = setup(true);
  moments.arrive(stops.find(stop => stop.id === 'mount-theches'), journeyChapters.Retreat);
  assert.equal(get('#chapter-moment').hidden, true);
  assert.equal(get('#sea-moment').hidden, false);
  assert.equal(root.classes.has('sea-reveal'), false);
  moments.stageEnding('3,000 km');
  assert.equal(get('#ending-moment').inert, true);
  moments.hideEnding();
  assert.equal(moments.isEnding(), false);
});

test('Escape dismisses narrative beats before underlying shortcuts and the live region gets the text', t => {
  globalThis.document = { activeElement: null };
  t.after(() => { delete globalThis.document; });
  const { moments, get, escape, announced } = setup(false);
  moments.arrive(stops.find(stop => stop.id === 'great-zab'), journeyChapters.Retreat);
  assert.equal(announced[0], 'Great Zab. Retreat. The army finds its own way.');
  assert.equal(escape().stopped, true);
  assert.equal(get('#chapter-moment').hidden, true);
  assert.match(announced[1], /^Xenophon becomes a general/);
  assert.equal(escape().stopped, true);
  assert.equal(get('#turning-moment').hidden, true);
  moments.arrive(stops.find(stop => stop.id === 'mount-theches'));
  assert.equal(escape().defaultPrevented, true);
  assert.equal(get('#sea-moment').hidden, true);
});

test('reduced motion announces the act and turning point together', t => {
  globalThis.document = { activeElement: null };
  t.after(() => { delete globalThis.document; });
  const { moments, announced } = setup(true);
  moments.arrive(stops.find(stop => stop.id === 'great-zab'), journeyChapters.Retreat);
  assert.deepEqual(announced, [
    'Great Zab. Retreat. The army finds its own way. Xenophon becomes a general. The officers choose five replacements.',
  ]);
});

test('the ending gives focus back on Escape and preserves focus moved during the pullback', t => {
  globalThis.document = { activeElement: null };
  t.after(() => { delete globalThis.document; });
  const { moments, get, escape, interrupted } = setup(false);
  const play = get('#play');
  const sources = get('#sources');
  const explore = get('#ending-moment').querySelector('button');
  play.focus();
  moments.stageEnding('3,000 km', play);
  moments.revealEnding();
  assert.equal(document.activeElement, explore);
  escape();
  assert.equal(document.activeElement, play);
  assert.equal(interrupted(), true);
  moments.stageEnding('3,000 km', play);
  sources.focus();
  moments.revealEnding();
  assert.equal(document.activeElement, sources);
});
