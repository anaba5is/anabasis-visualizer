import { stops } from './story.mjs';
import { captions } from './captions.mjs';

import { scenes } from './scenes.mjs?v=storytelling-v6';
import { mapLabels, routeWaypoints, uncertainLegs, seaLegs, routeLandmarks, alternativeBook4Corridor } from './map-data.mjs?v=field-atlas-2';
import { createGlobe, createProjector, keepPointInFrame } from './globe.mjs?v=field-atlas-2';
import { makeTimeline } from './timeline.mjs?v=scholarly';
import { createPlayback } from './playback.mjs';
import { addHistoricalLayer } from './historical-layer.mjs?v=people-atlas';
import { historicalSources, politicalRegions } from './historical-data.mjs?v=people-atlas';
import { createAdministrationPanel } from './administration-panel.mjs?v=scholarly';
import { createMapLabels, pointLabelOffsets } from './map-labels.mjs?v=scholarly';
import { markerBounds } from './label-geometry.mjs?v=scholarly';
import { connectPopover } from './popover.mjs?v=atlas-controls';
import { readAtlasLocation, writeAtlasLocation } from './atlas-location.mjs?v=people-atlas';
import { connectWorldPanel } from './world-panel.mjs?v=atlas-folios';
import { regionalContext } from './regional-context.mjs?v=people-atlas';
import { html, link } from './dom.mjs';
import { createSceneReader } from './scene-reader.mjs?v=quiet-controls';
import { createPeoplePanel } from './people-panel.mjs?v=atlas-folios';
import { bookFor, placeAndBook, formatStopDate } from './journey-format.mjs';
import { fitMapViewport } from './map-viewport.mjs?v=field-atlas-2';
import { createMapLinework, linePath } from './map-linework.mjs?v=scholarly';
import { createMapTargets } from './map-targets.mjs?v=map-touch';
import { geographicNote, nearbyMapFeature, rangeAxes } from './map-features.mjs?v=map-touch';
import { cameraForAnchor, mapCoordinateAt } from './map-pinch.mjs?v=map-touch';
import { primaryQuotes } from './expedition-metrics.mjs?v=storytelling-v6';

const regionalPlaceIds = new Set(regionalContext.map(place => place.id));
const regionalSeats = new Set(['miletus-ionia', 'sardis-lydia', 'tarsus-cilicia']);

const phases = [
  { name: 'March inland', color: '#f1b66f', timelineColor: '#a4662a' },
  { name: 'Retreat', color: '#d4e3ec', timelineColor: '#657f91' },
  { name: 'Black Sea', color: '#92e4d6', timelineColor: '#2a796d' },
  { name: 'Aftermath', color: '#e6c6f2', timelineColor: '#755383' },
];
const phaseByName = new Map(phases.map(phase => [phase.name, phase]));
const indexById = new Map(stops.map((stop, index) => [stop.id, index]));
const labelLayouts = {
  sardis: { anchor: 'end', dx: -13, dy: 13, featured: true },
  tarsus: { dy: 22 },
  cunaxa: { dy: 22, featured: true },
  'great-zab': { dy: 20 },
  mespila: { dy: -15 },
  'carduchian-mountains': { dy: -14 },
  'mount-theches': { anchor: 'end', dx: -12, dy: 19 },
  trapezus: { anchor: 'start', dx: 14, dy: 3, featured: true },
  cotyora: { dy: -18 },
  calpe: { dy: -15 },
  byzantium: { dx: -8, dy: -19, featured: true },
  pergamum: { anchor: 'end', dx: -13, dy: -5 },
};
const find = selector => document.querySelector(selector);
const map = find('#expedition-map');
const mapFrame = find('.map-frame');
const mapTargets = createMapTargets(mapFrame);
const masthead = find('.masthead');
const atlasWindow = find('.atlas-window');
const intro = find('#journey-intro');
const seaMoment = find('#sea-moment');
const momentQuote = find('#moment-quote');
const momentCite = find('#moment-cite');
const bordersEra = find('#borders-era');
const mapModes = find('.map-mode');
const mapTools = find('.map-controls');
const worldCard = find('#world-focus-card');
const worldCloseButton = find('#close-world-detail');
const landmarkCard = find('#landmark-card');
const landmarkCardTitle = find('#landmark-card-title');
const landmarkCardNote = find('#landmark-card-note');
const landmarkCardLink = find('#landmark-card-link');
const landmarkCardClose = find('#landmark-card-close');
const phoneScene = find('#phone-scene');
const phoneBegin = find('#phone-begin');
const phoneThumb = find('#phone-thumb-image');
const phoneStage = find('.phone-stage');
const phonePlace = find('.phone-place');
const stationsToggle = find('#stations-toggle');
const storyContent = find('#story-content');
const announcement = find('#announcement');
const previousButton = find('#previous-stop');
const nextButton = find('#next-stop');
const playButton = find('#play-route');
const zoomIn = find('#zoom-in');
const zoomOut = find('#zoom-out');
const viewRoute = find('#view-route');
const viewGlobe = find('#view-globe');
const sources = find('#sources');
const sceneToggle = find('#scene-toggle');
const storyPanel = find('#story-panel');
const readerDialog = find('#image-viewer');
const timelinePanel = find('.timeline-panel');
const phaseControls = find('#phase-controls');
const mapKey = find('.map-key');
const layersToggle = find('#layers-toggle');
const sourcesToggle = find('#open-sources');
const closeSources = find('#close-sources');
const peopleToggle = find('#open-people');
const routeDebate = find('#route-debate');
const debateToggle = find('#open-route-debate');
const administrationCard = find('#administration-card');
const administrationToggle = find('#open-administration');
const fullscreen = find('#fullscreen-toggle');
const timelineBook = find('#timeline-book');
const playLabel = find('#play-label');
const playIcon = find('#play-icon');
const pauseIcon = find('#pause-icon');
const speedControl = find('#playback-speed');
const followControl = find('#follow-camera');
const layers = {
  route: true, terrain: true, borders: true, worldSites: true,
  administration: true, context: true, altRoute: false, places: true, grid: true,
};
const scaleBar = find('#map-scale');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const routeCenter = { lon: 35.5, lat: 37.8 };
const globeCenter = { lon: 26, lat: 29 };
const camera = { ...globeCenter, scale: .19 };
const markerNodes = [];
const labelNodes = [];
const routeNodes = [];
const gridNodes = [];
const riverNodes = [];
const landmarkNodes = [];
const altRoutePoints = along(alternativeBook4Corridor.points);
let altRouteLayer;
let altRouteShadow;
let altRoutePath;
let altRouteLabel;
let landmarkLayer;
let riverLayer;
let riverRequest;
const mapLabelNodes = [];
const labelRenderer = createMapLabels(stops, labelNodes, mapLabelNodes, labelLayouts);
const pointers = new Map();
const phaseButtons = [];
let selectedIndex = 0;
let mode = 'globe';
let awaitingIntro = true;
let animation;
let gliding = false;
let drawFrame;
let surface;
let gesture;
let lastMapRelease = -Infinity;
let mapNoteTrigger;
let drawHistoricalLayer;
let routeLayer;
let namesLayer;
let trail;
let tracer;
let viewAtLastDraw;
let beatProgress = 0;
let worldFocus;
let worldReturnHash = '';
let worldSceneReturn;
let worldPanel;
let worldFocusMarker;
let personFocus;
let personSession;
let frameBounds;
let lastSurfaceView;
let lastProjectedView;
let debateFocus;
let mapQuote;
let administrativeFocus;

function svg(tag, attrs = {}, content = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.textContent = content;
  return node;
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wrapLon = lon => ((lon + 540) % 360) - 180;

function along(points) {
  const result = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [lon, lat] = points[i - 1];
    const [nextLon, nextLat] = points[i];
    const count = Math.max(1, Math.ceil(Math.hypot(nextLon - lon, nextLat - lat)));
    for (let j = 1; j <= count; j++) {
      result.push([lon + (nextLon - lon) * j / count, lat + (nextLat - lat) * j / count]);
    }
  }
  return result;
}

function setupBase() {
  const base = svg('g', { 'aria-hidden': 'true' });
  const addGrid = (points, regional = false) => {
    const node = svg('path', { class: 'map-grid' });
    gridNodes.push({ node, points, regional });
    base.append(node);
  };
  for (let lon = -180; lon < 180; lon += 15) {
    addGrid(Array.from({ length: 37 }, (_, step) => [lon, -90 + step * 5]));
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    addGrid(Array.from({ length: 73 }, (_, step) => [-180 + step * 5, lat]));
  }
  for (let lon = 20; lon <= 55; lon += 5) {
    addGrid(Array.from({ length: 25 }, (_, step) => [lon, 24 + step]), true);
  }
  for (let lat = 25; lat <= 50; lat += 5) {
    addGrid(Array.from({ length: 39 }, (_, step) => [18 + step, lat]), true);
  }
  riverLayer = svg('g');
  base.append(riverLayer);
  const physicalNames = svg('g', { 'aria-label': 'Geographic features' });
  for (const label of mapLabels) {
    const { name, kind, minScale } = label;
    const minorWater = kind === 'sea' && minScale > 1.1;
    const node = svg('text', { class: `map-label ${kind}${minorWater ? ' strait' : ''}`, visibility: 'hidden' }, name);
    const note = geographicNote(name);
    if (note) mapTargets.register(node, trigger => showMapNote(note, trigger), { name });
    mapLabelNodes.push({ node, ...label });
    physicalNames.append(node);
  }
  map.append(base, physicalNames);
  return physicalNames;
}

function distances(points) {
  const offsets = [0];
  for (let i = 1; i < points.length; i++) {
    const [lon, lat] = points[i - 1];
    const [nextLon, nextLat] = points[i];
    const meridian = Math.cos((lat + nextLat) * Math.PI / 360);
    offsets.push(offsets[i - 1] + Math.hypot((nextLon - lon) * meridian, nextLat - lat));
  }
  return offsets;
}

function setupRoute() {
  const legs = svg('g', { 'aria-hidden': 'true' });
  for (let i = 1; i < stops.length; i++) {
    const stop = stops[i];
    const points = along([stops[i - 1].coords, ...(routeWaypoints[stop.id] ?? []), stop.coords]);
    const dash = uncertainLegs.has(stop.id) ? ' uncertain' : '';
    const sea = seaLegs.has(stop.id) ? ' sea-leg' : '';
    const shadow = svg('path', { class: `route-shadow${dash}${sea}` });
    const line = svg('path', { class: `route-path${dash}${sea}` });
    const arrow = svg('path', { class: 'route-arrow', d: 'M-4 -3.1 L3.2 0 L-4 3.1', visibility: 'hidden' });
    const phaseColor = phaseByName.get(stop.phase).color;
    line.style.setProperty('--phase', phaseColor);
    arrow.style.setProperty('--phase', phaseColor);
    legs.append(shadow, line, arrow);
    routeNodes[i] = { shadow, line, arrow, points, offsets: distances(points) };
  }
  trail = svg('path', { class: 'route-progress', visibility: 'hidden' });
  tracer = svg('circle', { class: 'route-tracer', r: 3.1, visibility: 'hidden' });
  legs.append(trail, tracer);
  routeLayer = legs;

  altRouteLayer = svg('g', { class: 'alt-route-layer' });
  altRouteShadow = svg('path', { class: 'alt-route-shadow' });
  altRoutePath = svg('path', { class: 'alt-route-path' });
  altRouteLabel = svg('text', { class: 'alt-route-label', visibility: 'hidden' }, alternativeBook4Corridor.name);
  altRouteLayer.append(altRouteShadow, altRoutePath, altRouteLabel);
  mapTargets.register(altRouteLabel, trigger => showMapNote({
    name: alternativeBook4Corridor.name,
    note: 'This eastern corridor illustrates the proposal that the first view of the Black Sea came from a spur near Polut Dağı. The plotted line is a schematic reconstruction.',
    source: alternativeBook4Corridor.source, citation: 'Brennan and Tuplin’s location study',
  }, trigger), { name: alternativeBook4Corridor.name });

  landmarkLayer = svg('g', { class: 'route-landmarks' });
  for (const landmark of routeLandmarks) {
    const group = svg('g', { class: 'route-landmark', visibility: 'hidden' });
    const dot = svg('circle', { class: 'landmark-dot', r: 2.5 });
    group.append(svg('title', {}, landmark.name), dot);
    const match = landmark.cite.match(/^([1-7])\.(\d+)/);
    const note = {
      ...landmark,
      source: match ? `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${match[1]}/Chapter_${match[2]}` : undefined,
      citation: match ? `Read Anabasis ${match[1]}.${match[2]}` : undefined,
    };
    const activate = trigger => {
      if (!regionalPlaceIds.has(landmark.id) || !worldPanel?.selectById(landmark.id, { recenter: false, trigger })) {
        showMapNote(note, trigger);
      }
    };
    const text = svg('text', { class: 'landmark-label', visibility: 'hidden', 'aria-hidden': 'true' }, landmark.name);
    mapTargets.register(dot, activate, { name: landmark.name, pin: true, keyNode: group });
    mapTargets.register(text, activate, { name: landmark.name, keyboard: false });
    landmarkLayer.append(group, text);
    landmarkNodes.push({ ...landmark, group, text });
  }
  map.append(legs, altRouteLayer, landmarkLayer);
}

function showMapNote(entry, trigger) {
  setPlaying(false);
  leavePerson();
  sceneReader.close(false);
  dismissRouteDebate(false);
  closeLayers();
  closePlaybackSettings();
  administrationPanel.dismiss(false);
  closeWorldDetails(true);
  if (!sources.hidden) dismissSources(false);
  if (!intro.hidden) dismissIntro();
  mapNoteTrigger = trigger;
  landmarkCardTitle.textContent = entry.name;
  landmarkCardNote.textContent = entry.note;
  landmarkCardLink.hidden = !entry.source;
  if (entry.source) {
    landmarkCardLink.href = entry.source;
    landmarkCardLink.textContent = entry.citation ?? 'Read source';
  }
  landmarkCard.hidden = false;
  lastProjectedView = undefined;
  queueDraw();
  if (trigger) landmarkCardTitle.focus({ preventScroll: true });
  announcement.textContent = entry.name;
}

function hideLandmarkCard(restoreFocus = false) {
  if (landmarkCard.hidden) return;
  landmarkCard.hidden = true;
  lastProjectedView = undefined;
  queueDraw();
  if (restoreFocus) restoreMapFocus(mapNoteTrigger);
  mapNoteTrigger = undefined;
}

function restoreMapFocus(trigger) {
  const visible = trigger?.getClientRects().length && getComputedStyle(trigger).visibility === 'visible';
  (visible ? trigger : mapFrame).focus({ preventScroll: true });
}

function drawTrail(view = viewAtLastDraw) {
  const leg = routeNodes[selectedIndex];
  if (!view || !layers.route || !leg || beatProgress <= 0) {
    trail.setAttribute('visibility', 'hidden');
    tracer.setAttribute('visibility', 'hidden');
    return;
  }
  const target = beatProgress * leg.offsets.at(-1);
  let end = leg.offsets.findIndex(offset => offset >= target);
  if (end < 1) end = leg.points.length - 1;
  const start = end - 1;
  const stepLength = leg.offsets[end] - leg.offsets[start];
  const local = stepLength ? (target - leg.offsets[start]) / stepLength : 0;
  const head = leg.points[start].map((value, index) => value + (leg.points[end][index] - value) * local);
  const position = view.locate(head);
  trail.classList.toggle('uncertain', uncertainLegs.has(stops[selectedIndex].id));
  trail.setAttribute('d', linePath([...leg.points.slice(0, end), head], view));
  trail.setAttribute('visibility', 'visible');
  tracer.setAttribute('visibility', position.visible ? 'visible' : 'hidden');
  tracer.setAttribute('cx', position.x);
  tracer.setAttribute('cy', position.y);
}

function setupMarkers() {
  const markers = svg('g', { 'aria-label': 'Stops in order of travel' });
  const labels = svg('g', { 'aria-hidden': 'true' });
  stops.forEach((stop, i) => {
    const approximate = stop.certainty !== 'Identified';
    const marker = svg('g', {
      class: approximate ? 'map-marker estimate' : 'map-marker',
      role: 'button',
      tabindex: 0,
      'aria-label': `Stop ${i + 1}, ${stop.name}, ${stop.certainty.toLowerCase()} location`,
      'aria-pressed': 'false',
    });
    marker.style.setProperty('--phase', phaseByName.get(stop.phase).color);
    const pinShape = stop.id === 'cunaxa'
      ? svg('path', { class: 'point battle-point', d: 'M0 -5.6 L5.6 0 L0 5.6 L-5.6 0 Z' })
      : stop.id === 'mount-theches'
        ? svg('path', { class: 'point summit-point', d: 'M0 -5.8 L5.4 4.2 L-5.4 4.2 Z' })
        : svg('circle', { class: 'point', r: 4.5 });
    marker.append(
      svg('title', {}, stop.name),
      svg('circle', { class: 'current-ring', r: 11 }),
      pinShape,
    );
    const setPreview = active => {
      labelNodes[i].classList.toggle('preview', active);
      labelRenderer.forget(labelNodes[i]);
      lastProjectedView = undefined;
      queueDraw();
    };
    const preview = () => setPreview(true);
    const unpreview = () => setPreview(false);
    marker.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') preview(); });
    marker.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') unpreview(); });
    marker.addEventListener('focus', preview);
    marker.addEventListener('blur', unpreview);
    const { anchor = 'middle', featured = false } = labelLayouts[stop.id] ?? {};
    const label = svg('text', { class: featured ? 'map-stop-label featured' : 'map-stop-label', 'text-anchor': anchor, visibility: 'hidden' }, stop.name);
    const activate = () => chooseStop(i);
    mapTargets.register(pinShape, activate, { name: marker.getAttribute('aria-label'), pin: true, keyNode: marker });
    mapTargets.register(label, activate, { name: stop.name, keyboard: false });
    markers.append(marker);
    labels.append(label);
    markerNodes.push(marker);
    labelNodes.push(label);
  });
  namesLayer = labels;
  map.append(markers, labels);
}

function setupPhases() {
  phases.forEach(phase => {
    const button = html('button', 'phase-button', phase.name);
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.style.setProperty('--phase', phase.color);
    const swatch = html('span', 'phase-swatch');
    swatch.setAttribute('aria-hidden', 'true');
    button.prepend(swatch);
    button.addEventListener('click', () => chooseStop(stops.findIndex(stop => stop.phase === phase.name)));
    phaseButtons.push(button);
    phaseControls.append(button);
  });
}

function sceneFigure(scene) {
  const figure = html('figure', 'scene');
  figure.dataset.surface = scene.surface ?? (scene.mount ? 'mount' : 'bleed');
  if (scene.mount) figure.style.setProperty('--scene-mount', scene.mount);
  const image = html('img', scene.contain ? 'contain' : '');
  image.loading = 'lazy';
  image.src = `./assets/previews/card-${scene.file}`;
  image.alt = scene.alt;
  image.decoding = 'async';
  figure.append(image, html('figcaption', '', scene.caption));
  return figure;
}

function openScene(trigger) {
  leavePerson();
  closeWorldDetails(true);
  administrationPanel.dismiss(false);
  dismissRouteDebate(false);
  hideLandmarkCard();
  closeLayers?.();
  closePlaybackSettings?.();
  if (!sources.hidden) dismissSources(false);
  sceneReader.open(trigger);
}

function renderStory(stop, i) {
  const book = bookFor(stop);
  const scene = scenes[stop.id];
  const title = html('h2', 'stop-name', stop.name);
  title.id = 'stop-title';
  const copy = html('div', 'story-copy');
  copy.append(
    html('p', 'stop-region', placeAndBook(stop) + ' · ' + formatStopDate(stop)),
    title,
  );
  const summary = html('p', 'stop-summary', captions[stop.id]);
  const expand = html('button', 'scene-action');
  expand.type = 'button';
  expand.setAttribute('aria-label', `Read scene for ${stop.name}`);
  expand.setAttribute('aria-haspopup', 'dialog');
  expand.append(html('span', 'scene-action-label', 'Read scene'));
  expand.addEventListener('click', () => openScene(expand));
  storyContent.replaceChildren(copy, sceneFigure(scene), summary, expand);

  phoneThumb.src = `./assets/previews/thumb-${scene.file}`;
  phoneStage.textContent = `Book ${book} · ${formatStopDate(stop)}`;
  phonePlace.textContent = stop.name;
  phoneScene.setAttribute('aria-label', `Read scene for ${stop.name}`);
  timelineBook.textContent = `Book ${book} · ${formatStopDate(stop)}`;
  previousButton.disabled = i === 0;
  nextButton.disabled = i === stops.length - 1;
}

function bookmark(i) {
  history.replaceState(null, '', writeAtlasLocation('stop', stops[i].id));
}

function frameStopCamera(i) {
  const points = routeNodes[i]?.points ?? [stops[i].coords];
  const [startLon, startLat] = points[0];
  const [endLon, endLat] = points.at(-1);
  const extent = Math.max(
    ...points.map(([lon, lat]) => Math.hypot((lon - endLon) * .8, lat - endLat)),
  );
  const scale = i === 0 ? 1.08 : clamp(1.38 - extent * .038, 1.06, 1.34);
  const target = {
    lon: i === 0 ? 31.2 : startLon + (endLon - startLon) * .64,
    lat: i === 0 ? 38.4 : startLat + (endLat - startLat) * .64,
    scale,
  };
  const frame = cameraFrame();
  const adjusted = keepPointInFrame(stops[i].coords, {
    ...frame, ...target, radius: frame.baseline * scale,
  });
  if (adjusted) Object.assign(target, adjusted);
  return target;
}

function chooseStop(i, { reveal = false } = {}) {
  if (!stops[i]) return;
  leavePerson();
  administrationPanel.dismiss(false);
  dismissRouteDebate(false);
  hideLandmarkCard();
  const fromOpening = awaitingIntro || !intro.hidden;
  if (!sources.hidden) dismissSources(false);
  setPlaying(false);
  if (fromOpening && i === 0) {
    setMode('route');
    selectStop(i, { move: false });
  } else if (followControl.checked || reveal) {
    closeWorldDetails();
    dismissIntro();
    awaitingIntro = false;
    mode = 'free';
    syncMode();
    selectStop(i, { move: false });
    goTo(frameStopCamera(i), { duration: 660 });
  } else {
    if (worldFocus || fromOpening || mode === 'globe') setMode('route');
    selectStop(i, { move: false });
  }
  playback.reset(beatDuration(i));
  syncPlayButton(false);
}

function selectStop(i, { updateHash = true, announce = true, move = true } = {}) {
  const stop = stops[i];
  if (!stop) return;
  selectedIndex = i;
  renderStory(stop, i);
  sceneReader.update(i);
  markerNodes.forEach((marker, index) => {
    const here = i === index;
    marker.classList.toggle('selected', here);
    marker.setAttribute('aria-pressed', String(here));
    if (labelNodes[index].classList.contains('selected') !== here) labelRenderer.forget(labelNodes[index]);
    labelNodes[index].classList.toggle('selected', here);
    routeNodes[index]?.line.classList.toggle('current', here);
    routeNodes[index]?.line.classList.toggle('traversed', index <= i);
  });
  phaseButtons.forEach((button, index) => {
    button.setAttribute('aria-pressed', String(phases[index].name === stop.phase));
  });
  timeline.select(i);
  if (move && mode !== 'route') {
    goTo({ lon: stop.coords[0], lat: stop.coords[1], scale: camera.scale });
  }
  queueDraw();
  if (updateHash) bookmark(i);
  if (announce) announcement.textContent = `Stop ${i + 1} of ${stops.length}. ${stop.name}. ${stop.title}`;
}

function beatDuration(i = selectedIndex) {
  const time = ['cunaxa', 'mount-theches', 'pergamum'].includes(stops[i].id) ? 7200 : 5800;
  return time / Number(speedControl.value);
}

function syncPlayButton(playing) {
  const finished = selectedIndex === stops.length - 1 && playback.getProgress() >= 1;
  const label = playing ? 'Pause' : finished ? 'Replay' : 'Play';
  playButton.setAttribute('aria-label', `${label} journey`);
  playIcon.toggleAttribute('hidden', playing);
  pauseIcon.toggleAttribute('hidden', !playing);
  playLabel.textContent = label;
}

function followLeg(i) {
  if (!followControl.checked) return;
  const points = routeNodes[i]?.points ?? [stops[i].coords];
  const [startLon, startLat] = points[0];
  const [endLon, endLat] = points.at(-1);
  const extent = Math.max(
    ...points.map(([lon, lat]) => Math.hypot((lon - endLon) * .8, lat - endLat)),
  );
  setMode('free');
  goTo({
    lon: startLon + (endLon - startLon) * .55,
    lat: startLat + (endLat - startLat) * .55,
    scale: clamp(1.5 - extent * .042, 1.04, 1.5),
  }, { duration: Math.min(1300, beatDuration(i) * .3) });
}

function setPlaying(playing) {
  if (!playing) {
    if (playback.isPlaying()) {
      playback.pause();
      stopCameraAnimation();
      queueDraw();
    }
    return;
  }
  leavePerson();
  sceneReader.close(false);
  hideLandmarkCard();
  if (!sources.hidden) dismissSources(false);
  if (!routeDebate.hidden || !administrationCard.hidden) {
    dismissRouteDebate(false);
    administrationPanel.dismiss(false);
    setMode('route');
  }
  if (worldFocus) {
    setMode('route');
    bookmark(selectedIndex);
  }
  dismissIntro();
  const progress = playback.getProgress();
  if (selectedIndex === stops.length - 1 && progress === 1) {
    selectStop(0, { move: false });
    playback.reset(beatDuration(0));
  }
  playback.play(beatDuration());
  followLeg(selectedIndex);
}

function layoutBox(element, origin) {
  if (element.hidden) return null;
  const box = element.getBoundingClientRect();
  if (box.width <= 2 || box.height <= 2) return null;
  return {
    width: box.width,
    left: box.left - origin.left,
    right: box.right - origin.left,
    top: box.top - origin.top,
    bottom: box.bottom - origin.top,
  };
}

function measureCameraFrame() {
  const width = mapFrame.clientWidth;
  const height = mapFrame.clientHeight;
  const origin = mapFrame.getBoundingClientRect();
  const box = element => layoutBox(element, origin);
  const readerFraming = sceneReader.isSideOpen() || sceneReader.isHalfSheetOpen();
  const scene = readerFraming ? readerDialog : storyPanel;
  const regionalFocus = worldCard.classList.contains('has-chronology') && !worldCard.hidden;
  const contextPanel = peoplePanel.isOpen() ? peoplePanel.panel : regionalFocus ? worldCard : scene;
  const headers = width < 690 && !regionalFocus ? [masthead, phaseControls, worldCard] : [masthead, phaseControls];
  const inspector = routeDebate.hidden ? administrationCard : routeDebate;
  const inspectorBounds = box(inspector);
  const compactInspector = Boolean(inspectorBounds && height <= 450);
  if (width < 690 && !compactInspector) headers.push(inspector);
  return fitMapViewport(width, height, {
    headers: headers.map(box),
    leadingPanel: width >= 690 || compactInspector ? inspectorBounds : undefined,
    bottomPanel: compactInspector ? box(timelinePanel) : undefined,
    panels: (compactInspector ? [contextPanel] : [contextPanel, timelinePanel]).map(box),
    tools: readerFraming && width < 690 ? [] : [mapKey, mapModes, mapTools].map(box),
    intro: box(intro),
  });
}

function cameraFrame() {
  return frameBounds ??= measureCameraFrame();
}

function getView() {
  const frame = cameraFrame();
  const readerOpen = sceneReader.isSideOpen() || sceneReader.isHalfSheetOpen();
  const view = {
    ...frame, ...camera, radius: frame.baseline * camera.scale,
    focusId: worldFocus?.id ?? administrativeFocus?.id, worldFocused: Boolean(worldFocus), readerOpen,
  };
  view.locate = createProjector(view);
  return view;
}

function globeScale() {
  return cameraFrame().world;
}

function loadRivers() {
  riverRequest ??= import('./assets/map-geometry.mjs').then(({ rivers }) => {
    for (const river of rivers) {
      const node = svg('path', { class: 'map-river' });
      riverNodes.push({ node, name: river.name, lines: river.lines });
      riverLayer.append(node);
    }
    lastProjectedView = undefined;
    queueDraw();
  }).catch(error => console.error('River data could not load', error));
}

function draw() {
  drawFrame = undefined;
  const view = getView();
  if (!view.width || !view.height) return;
  const storyMap = !worldFocus && mode === 'route' && view.scale >= .75;
  atlasWindow.classList.toggle('story-map', storyMap);
  view.storyMap = storyMap;
  const showQuoteContext = !personFocus && !worldFocus && !administrativeFocus && routeDebate.hidden && !sceneReader.isHalfSheetOpen() && mode !== 'globe' && view.scale >= .65;
  const activeQuote = showQuoteContext ? primaryQuotes[stops[selectedIndex].id] : null;
  const showQuote = Boolean(activeQuote?.mapCallout);
  const visibleQuote = showQuote ? activeQuote : null;
  if (visibleQuote !== mapQuote) {
    mapQuote = visibleQuote;
    seaMoment.hidden = !mapQuote;
    if (mapQuote) {
      seaMoment.classList.toggle('is-short', mapQuote.text.length <= 24);
      momentQuote.textContent = `“${mapQuote.text}”`;
      momentCite.replaceChildren('Xenophon, ', html('i', '', 'Anabasis'), ` ${mapQuote.cite}`);
    }
  }
  const projection = [view.width, view.height, view.x, view.y, view.lon, view.lat, view.radius, view.scale].join(',');
  const surfaceKey = `${projection}|${layers.terrain}|${window.devicePixelRatio}`;
  if (lastSurfaceView !== surfaceKey) {
    lastSurfaceView = surfaceKey;
    surface.draw({ ...view, terrain: layers.terrain });
  }
  viewAtLastDraw = view;
  const overlayKey = `${projection}|${selectedIndex}|${view.focusId ?? ''}|${personFocus?.id ?? ''}|${storyMap}|${view.readerOpen}|${Object.values(layers).join(',')}`;
  if (lastProjectedView === overlayKey) {
    drawTrail(view);
    return;
  }
  lastProjectedView = overlayKey;
  bordersEra.hidden = !layers.borders;
  drawMapLinework(view, projection, layers);
  const viewBox = `0 0 ${view.width} ${view.height}`;
  if (map.getAttribute('viewBox') !== viewBox) map.setAttribute('viewBox', viewBox);
  const positions = stops.map(stop => view.locate(stop.coords));
  routeLayer.style.display = layers.route ? '' : 'none';
  const showPin = i => i === selectedIndex ? layers.route || view.readerOpen : layers.route && view.scale > .39;
  namesLayer.style.display = layers.places && (layers.route || view.readerOpen) ? '' : 'none';
  const visibleStopIds = new Set();
  const obstacles = [];
  positions.forEach((point, index) => {
    if (!point.visible || !showPin(index)) return;
    visibleStopIds.add(stops[index].id);
    obstacles.push(markerBounds(point, index === selectedIndex ? 12 : 7));
  });
  const origin = mapFrame.getBoundingClientRect();
  for (const card of [seaMoment, worldCard, landmarkCard]) {
    const box = layoutBox(card, origin);
    if (box) obstacles.push(box);
  }

  const history = drawHistoricalLayer(view, layers, visibleStopIds);
  const contextLabels = history.labels;
  obstacles.push(...history.markers);
  const focusLocation = administrativeFocus ?? (worldFocus?.kind ? worldFocus : null);
  const focusedPlace = focusLocation ? view.locate(focusLocation.coords) : undefined;
  worldFocusMarker.classList.toggle('is-administration', Boolean(administrativeFocus));
  worldFocusMarker.setAttribute('visibility', focusedPlace?.visible ? 'visible' : 'hidden');
  if (focusedPlace?.visible) {
    worldFocusMarker.setAttribute('transform', `translate(${focusedPlace.x} ${focusedPlace.y})`);
    obstacles.push(markerBounds(focusedPlace, 10));
  }
  const personPoint = personFocus ? view.locate(personFocus.context.location.coords) : undefined;
  const personOnMap = personPoint?.visible && personPoint.x >= 20 && personPoint.x <= view.width - 20
    && personPoint.y >= 20 && personPoint.y <= view.height - 20;
  personMapMarker.setAttribute('visibility', personOnMap ? 'visible' : 'hidden');
  if (personOnMap) {
    personMapMarker.setAttribute('transform', `translate(${personPoint.x} ${personPoint.y})`);
    obstacles.push(markerBounds(personPoint, 22));
  }

  altRouteLayer.style.display = layers.altRoute ? '' : 'none';
  if (layers.altRoute) {
    const point = view.locate(alternativeBook4Corridor.labelCoords);
    if (point.visible) {
      contextLabels.push({
        node: altRouteLabel, point, priority: 139,
        offsets: [[-10, -10, 'end'], [10, -10, 'start'], [0, -20, 'middle'], [0, 22, 'middle']],
      });
    } else {
      altRouteLabel.setAttribute('visibility', 'hidden');
    }
  }

  const showLandmarks = layers.route && layers.places && view.scale > .88 && !worldFocus;
  landmarkLayer.style.display = showLandmarks ? '' : 'none';
  if (showLandmarks) {
    const detailScale = view.width < 690 ? 1.24 : .98;
    for (const item of landmarkNodes) {
      const legDistance = Math.abs(indexById.get(item.leg) - selectedIndex);
      const canShow = !(layers.administration && item.id === 'celaenae-park')
        && !(layers.context && regionalPlaceIds.has(item.id) && view.scale >= .61)
        && (legDistance < 2 || view.scale > detailScale);
      const point = canShow ? view.locate(item.coords) : null;
      const onMap = point?.visible && point.x > 8 && point.x < view.width - 8
        && point.y > 8 && point.y < view.height - 8;
      item.group.setAttribute('visibility', onMap ? 'visible' : 'hidden');
      if (!onMap) {
        item.text.setAttribute('visibility', 'hidden');
        continue;
      }
      item.group.setAttribute('transform', `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
      obstacles.push(markerBounds(point, 5));
      contextLabels.push({
        node: item.text, point, offsets: pointLabelOffsets,
        priority: legDistance === 0 ? 124 : legDistance === 1 ? 107 : 55,
      });
    }
  }
  const { occupied: stopLabels } = labelRenderer.drawStops(view, positions, selectedIndex, layers, obstacles);
  const contextObstacles = [...obstacles, ...stopLabels];
  drawHistoricalLayer.drawAdministration(view, layers, visibleStopIds, contextObstacles, contextLabels);
  labelRenderer.drawContext(view, contextObstacles, contextLabels, layers.places);
  stops.forEach((stop, i) => {
    const { x, y, visible } = positions[i];
    const inFrame = visible && x > 5 && x < view.width - 5 && y > 5 && y < view.height - 5;
    const showMarker = inFrame && showPin(i);
    const marker = markerNodes[i];
    marker.setAttribute('visibility', showMarker ? 'visible' : 'hidden');
    marker.setAttribute('tabindex', showMarker ? '0' : '-1');
    marker.setAttribute('transform', `translate(${x} ${y})`);
  });
  drawTrail(view);
  scaleBar.hidden = view.scale < .5;
  if (!scaleBar.hidden) {
    const kilometers = view.radius > 1750 ? 200 : 500;
    scaleBar.style.width = `${view.radius * kilometers / 6371}px`;
    scaleBar.textContent = `${kilometers} km`;
  }
  zoomOut.disabled = view.scale <= view.world + .005;
  zoomIn.disabled = view.scale >= 4.15;
}

function queueDraw() {
  if (drawFrame === undefined) drawFrame = requestAnimationFrame(draw);
}

function stopCameraAnimation() {
  cancelAnimationFrame(animation);
  animation = undefined;
  gliding = false;
}

function goTo(target, { duration = 720 } = {}) {
  stopCameraAnimation();
  if (reducedMotion.matches) {
    Object.assign(camera, target);
    queueDraw();
    return;
  }
  const start = performance.now();
  const origin = { ...camera };
  const deltaLon = wrapLon(target.lon - origin.lon);
  const deltaLat = target.lat - origin.lat;
  const logScale = Math.log(target.scale / origin.scale);
  const animate = now => {
    const progress = clamp((now - start) / duration, 0, 1);
    const t = progress * progress * (3 - 2 * progress);
    camera.lon = wrapLon(origin.lon + deltaLon * t);
    camera.lat = origin.lat + deltaLat * t;
    camera.scale = origin.scale * Math.exp(logScale * t);
    queueDraw();
    animation = progress < 1 ? requestAnimationFrame(animate) : undefined;
    if (progress === 1 && mode === 'globe') camera.scale = globeScale();
  };
  animation = requestAnimationFrame(animate);
}

function syncMode() {
  viewRoute.setAttribute('aria-pressed', String(mode === 'route'));
  viewGlobe.setAttribute('aria-pressed', String(mode === 'globe'));
}

function dismissIntro() {
  if (intro.hidden) return;
  intro.hidden = true;
  awaitingIntro = false;
  atlasWindow.classList.remove('journey-opening');
  frameBounds = undefined;
  queueDraw();
}

function closeWorldDetails(restoreBookmark = false) {
  if (!worldFocus) return;
  const bookmark = writeAtlasLocation(worldFocus.kind ? 'place' : 'world', worldFocus.id);
  worldFocus = undefined;
  if (restoreBookmark && location.hash === bookmark) {
    history.replaceState(history.state, '', location.pathname + location.search + worldReturnHash);
  }
  worldReturnHash = '';
  worldSceneReturn = undefined;
  syncWorldClose();
  worldPanel.hide();
  atlasWindow.classList.remove('world-focused');
  frameBounds = undefined;
  queueDraw();
}

function syncWorldClose() {
  const label = worldSceneReturn ? 'Back to scene' : 'Close map details';
  worldCloseButton.setAttribute('aria-label', label);
  worldCloseButton.title = label;
}

function setMode(nextMode) {
  if (nextMode !== 'free') closeWorldDetails();
  if (nextMode === 'route') dismissIntro();
  awaitingIntro = false;
  mode = nextMode;
  syncMode();
  if (mode === 'route') goTo({ ...routeCenter, scale: 1 });
  if (mode === 'globe') goTo({ ...globeCenter, scale: globeScale() });
}

function changeZoom(factor, { animate = true } = {}) {
  setPlaying(false);
  dismissIntro();
  const scale = clamp(camera.scale * factor, globeScale(), 4.2);
  setMode('free');
  if (animate) {
    goTo({ ...camera, scale });
  } else {
    stopCameraAnimation();
    camera.scale = scale;
    queueDraw();
  }
}

function glideGlobe(vLon, vLat) {
  if (reducedMotion.matches || Math.hypot(vLon, vLat) < .03) return;
  stopCameraAnimation();
  gliding = true;
  const step = () => {
    vLon *= .9;
    vLat *= .9;
    camera.lon = wrapLon(camera.lon + vLon);
    camera.lat = clamp(camera.lat + vLat, -83, 83);
    queueDraw();
    gliding = Math.hypot(vLon, vLat) > .02;
    animation = gliding ? requestAnimationFrame(step) : undefined;
  };
  animation = requestAnimationFrame(step);
}

function surfacePoint(x, y) {
  const rect = mapFrame.getBoundingClientRect();
  return { x: x - rect.left, y: y - rect.top };
}

function gestureCenter() {
  const [first, second] = pointers.values();
  return second ? {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
    gap: Math.hypot(first.x - second.x, first.y - second.y),
  } : { ...first, gap: 0 };
}

function resetGesture(canTap) {
  gesture = { center: gestureCenter(), canTap, moved: false };
}

function isMapSurface(node) {
  return node instanceof Element && mapFrame.contains(node) && !node.closest('.map-toolbar');
}

function startPointer(event) {
  if (!isMapSurface(event.target) || event.button !== 0) return;
  if (gliding) stopCameraAnimation();
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  resetGesture(pointers.size === 1);
  if (gesture.canTap) gesture.target = mapTargets.fromNode(event.target);
}

function tapSlop(pointerType) {
  return pointerType === 'touch' || pointerType === 'pen' ? 10 : 4;
}

function movePointer(event) {
  if (!gesture || !pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const center = gestureCenter();
  const { center: start } = gesture;
  const dx = center.x - start.x;
  const dy = center.y - start.y;
  if (!gesture.moved && Math.hypot(dx, dy) < tapSlop(event.pointerType) && Math.abs(center.gap - start.gap) < 3) return;

  if (!mapFrame.hasPointerCapture(event.pointerId)) mapFrame.setPointerCapture(event.pointerId);
  if (!gesture.moved) {
    gesture.moved = true;
    mapFrame.classList.add('dragging');
    setPlaying(false);
    stopCameraAnimation();
    gesture.view = getView();
    const point = surfacePoint(start.x, start.y);
    const anchor = start.gap || !intro.hidden ? mapCoordinateAt(point, gesture.view) : undefined;
    gesture.anchor = start.gap ? anchor : undefined;
    if (!intro.hidden) {
      dismissIntro();
      const frame = cameraFrame();
      camera.scale = clamp(gesture.view.radius / frame.baseline, frame.world, 4.2);
      if (anchor) {
        const view = { ...frame, ...camera, radius: frame.baseline * camera.scale };
        const adjusted = cameraForAnchor(anchor, point, view);
        if (adjusted) Object.assign(camera, adjusted);
      }
      gesture.view = getView();
    }
    setMode('free');
  }
  const { view } = gesture;

  if (pointers.size > 1) {
    if (start.gap === 0) {
      resetGesture(false);
      return;
    }
    camera.scale = clamp(view.scale * center.gap / start.gap, globeScale(), 4.2);
    if (gesture.anchor) {
      const anchored = cameraForAnchor(gesture.anchor, surfacePoint(center.x, center.y), {
        ...view, ...camera, radius: view.baseline * camera.scale,
      });
      if (anchored) Object.assign(camera, anchored);
    }
  } else {
    const degreesPerPixel = 57.296 / view.radius;
    const nextLon = wrapLon(view.lon - dx * degreesPerPixel / Math.max(.4, Math.cos(view.lat * Math.PI / 180)));
    const nextLat = clamp(view.lat + dy * degreesPerPixel, -83, 83);
    gesture.velocity = [wrapLon(nextLon - camera.lon), nextLat - camera.lat];
    gesture.lastMove = event.timeStamp;
    Object.assign(camera, { lon: nextLon, lat: nextLat });
  }
  queueDraw();
}

const terrainFeatures = Object.entries(rangeAxes).map(([name, line]) => ({ name, lines: [line] }));

function inspectMapTap(event, pressedTarget) {
  const { clientX: x, clientY: y } = event;
  if (!isMapSurface(document.elementFromPoint(x, y))) return;
  const coarse = event.pointerType !== 'mouse';
  const target = pressedTarget ?? mapTargets.fromPoint(x, y, coarse);
  if (target) {
    target.activate();
    return;
  }
  const view = viewAtLastDraw;
  if (view?.scale >= .68 && layers.places) {
    const name = nearbyMapFeature(surfacePoint(x, y), view, [...terrainFeatures, ...riverNodes], coarse ? 14 : 8);
    if (name) {
      showMapNote(geographicNote(name));
      return;
    }
  }
  hideLandmarkCard(false);
}

function endPointer(event) {
  if (!pointers.delete(event.pointerId)) return;
  const finished = gesture;
  if (pointers.size) {
    resetGesture(false);
    return;
  }
  gesture = undefined;
  lastMapRelease = event.timeStamp;
  mapFrame.classList.remove('dragging');
  if (event.type !== 'pointerup' || !finished) return;
  if (finished.canTap && !finished.moved
    && Math.hypot(event.clientX - finished.center.x, event.clientY - finished.center.y) < tapSlop(event.pointerType)) {
    inspectMapTap(event, finished.target);
    return;
  }
  if (finished.velocity && event.timeStamp - finished.lastMove < 85) {
    const [lon, lat] = finished.velocity;
    glideGlobe(clamp(lon, -4, 4), clamp(lat, -3, 3));
  }
}

function keyboardGlobe(event) {
  if (event.target !== mapFrame) return;
  const step = 2.25 / camera.scale;
  const movements = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
  const movement = movements[event.key];
  if (!movement) return;
  event.preventDefault();
  setPlaying(false);
  stopCameraAnimation();
  dismissIntro();
  setMode('free');
  camera.lon = wrapLon(camera.lon + movement[0]);
  camera.lat = clamp(camera.lat + movement[1], -83, 83);
  queueDraw();
}

function selectFromHash() {
  if (location.hash === '#sources') showSources();
  const target = readAtlasLocation(location.hash);
  if (target?.type !== 'stop') return false;
  const index = indexById.get(target.id);
  if (index === undefined) return false;
  administrationPanel.dismiss(false);
  dismissRouteDebate(false);
  setPlaying(false);
  if (worldFocus || !intro.hidden) setMode('route');
  selectStop(index, { updateHash: false });
  playback.reset(beatDuration(index));
  syncPlayButton(false);
  return true;
}

surface = createGlobe(find('#globe-canvas'));
const physicalNames = setupBase();
drawHistoricalLayer = addHistoricalLayer(map, {
  targets: mapTargets,
  onSelectWorldSite(id, trigger) {
    worldPanel?.selectById(id, { recenter: false, trigger });
  },
  onSelectAdministration(id, trigger) {
    if (regionalSeats.has(id) && worldPanel?.selectById(id, { recenter: false, trigger })) return;
    openAdministration(id, trigger);
  },
});
setupRoute();
const drawMapLinework = createMapLinework({
  grid: gridNodes,
  rivers: riverNodes,
  legs: routeNodes,
  alternative: { line: altRoutePath, shadow: altRouteShadow, points: altRoutePoints },
  requestRivers: loadRivers,
});
map.append(physicalNames);
setupMarkers();
worldFocusMarker = svg('g', { class: 'world-focus-marker', visibility: 'hidden', 'aria-hidden': 'true' });
worldFocusMarker.append(svg('circle', { r: 10 }), svg('circle', { r: 3.5 }));
map.append(worldFocusMarker);
const personClip = svg('clipPath', { id: 'person-map-clip' });
personClip.append(svg('circle', { r: 18 }));
const personMapMarker = svg('g', { class: 'person-map-marker', visibility: 'hidden' });
const personMapTitle = svg('title');
const personMapMount = svg('circle', { r: 18 });
const personMapImage = svg('image', {
  x: -18, y: -18, width: 36, height: 36, 'clip-path': 'url(#person-map-clip)',
  preserveAspectRatio: 'xMidYMid slice',
});
const personMapRing = svg('circle', { r: 19, class: 'person-map-ring' });
const personMapHit = svg('circle', { r: 20, fill: 'transparent', 'pointer-events': 'all' });
personMapMarker.append(personClip, personMapTitle, personMapMount, personMapImage, personMapRing, personMapHit);
mapTargets.register(personMapHit, () => peoplePanel.focus(), {
  name: 'Read the active profile', pin: true, keyNode: personMapMarker,
});
map.append(personMapMarker);
setupPhases();
const timeline = makeTimeline(find('#stop-timeline'), stops, phases, chooseStop);
const stations = find('.route-timeline__viewport');
stations.id = 'journey-stations';
const playback = createPlayback({
  onAdvance() {
    if (selectedIndex === stops.length - 1) return false;
    selectStop(selectedIndex + 1, { move: false, announce: false });
    playback.setDuration(beatDuration());
    followLeg(selectedIndex);
    return true;
  },
  onProgress(fraction) {
    beatProgress = fraction;
    timeline.setProgress(fraction);
    if (drawFrame === undefined) drawTrail();
  },
  onStateChange(playing) {
    syncPlayButton(playing);
    if (!playing) {
      const finished = selectedIndex === stops.length - 1 && playback.getProgress() === 1;
      announcement.textContent = (finished ? 'Journey complete at ' : 'Playback paused at ') + stops[selectedIndex].name;
    }
  },
});
const peoplePanel = createPeoplePanel({
  host: atlasWindow,
  selectedStop: () => selectedIndex,
  relatedPlace(id) {
    return {
      xenophon: 'athens', clearchus: 'sparta', proxenus: 'thebes', menon: 'thessaly',
      cheirisophus: 'sparta', thibron: 'sparta', anaxibius: 'sparta', cyrus: 'sardis-lydia',
      artaxerxes: 'achaemenid-empire', tissaphernes: 'sardis-lydia', pharnabazus: 'achaemenid-empire',
      epyaxa: 'tarsus-cilicia', seuthes: 'odrysian-thrace', ariaeus: 'achaemenid-empire',
      archelaus: 'macedon', lysander: 'sparta', parysatis: 'achaemenid-empire',
    }[id];
  },
  onShow({ id, person, context, trigger, updateHash }) {
    if (!personSession) {
      const resumePlace = updateHash && worldFocus ? {
        id: worldFocus.id, overview: !worldFocus.kind, scrollTop: worldCard.scrollTop,
        returnHash: worldReturnHash, opener: worldPanel.opener(), sceneReturn: worldSceneReturn,
      } : null;
      closeWorldDetails(!resumePlace);
      personSession = {
        camera: { ...camera }, mode, introOpen: !intro.hidden,
        hash: readAtlasLocation(location.hash)?.type === 'person' ? '' : location.hash, trigger, resumePlace,
        resumeScene: readerDialog.open ? {
          expanded: readerDialog.dataset.expanded === 'true', scrollTop: readerDialog.scrollTop,
        } : null,
      };
      administrationPanel.dismiss(false);
      dismissRouteDebate(false);
      hideLandmarkCard();
      sceneReader.close(false);
    }
    personFocus = { id, context };
    atlasWindow.classList.add('person-focused');
    personMapImage.setAttribute('href', './assets/' + person.image);
    personMapImage.setAttribute('preserveAspectRatio', person.contain ? 'xMidYMid meet' : 'xMidYMid slice');
    personMapMount.setAttribute('fill', person.mount ?? '#cbbda1');
    personMapTitle.textContent = `${person.name} · ${context.location.name}`;
    personMapMarker.setAttribute('aria-label', `Read ${person.name}’s profile. ${context.location.kind}: ${context.location.name}`);
    if (updateHash) history.replaceState(history.state, '', writeAtlasLocation('person', id));
    focusPersonLocation(context.location);
    return personSession.resumeScene ? 'Back to scene' : personSession.resumePlace ? 'Back to place' : 'Close profile';
  },
  onHide({ restoreView, restoreFocus }) {
    const session = personSession;
    const bookmark = writeAtlasLocation('person', personFocus.id);
    personFocus = undefined;
    personSession = undefined;
    atlasWindow.classList.remove('person-focused');
    if (location.hash === bookmark) {
      history.replaceState(history.state, '', location.pathname + location.search + session.hash);
    }
    resizeMap();
    if (restoreView) {
      stopCameraAnimation();
      intro.hidden = !session.introOpen;
      awaitingIntro = session.introOpen;
      atlasWindow.classList.toggle('journey-opening', session.introOpen);
      mode = session.mode;
      Object.assign(camera, session.camera);
      syncMode();
      resizeMap();
      if (session.resumeScene) {
        sceneReader.open(scenePreviewControl(), session.resumeScene);
        const sourceId = session.trigger?.dataset.person;
        const source = sourceId ? readerDialog.querySelector(`[data-person="${sourceId}"]`)
          : readerDialog.querySelector('.reader-cast-link');
        source?.focus();
        return;
      }
      if (session.resumePlace) {
        const { id, overview, returnHash, scrollTop, opener, sceneReturn } = session.resumePlace;
        const select = overview ? worldPanel.selectViewById : worldPanel.selectById;
        select(id, { recenter: false, updateHash: false, trigger: opener });
        worldReturnHash = returnHash;
        worldSceneReturn = sceneReturn;
        syncWorldClose();
        worldCard.scrollTop = scrollTop;
        const source = [...worldCard.querySelectorAll('button')].find(button => button.textContent === session.trigger?.textContent);
        (source ?? find('#world-focus-title')).focus({ preventScroll: true });
        return;
      }
    }
    if (restoreFocus) restoreMapFocus(session.trigger ?? peopleToggle);
  },
  onLocate: focusPersonLocation,
  onReadPlace(id, trigger) {
    worldPanel.selectById(id, { trigger });
  },
  onVisitStop(index) {
    chooseStop(index, { reveal: true });
    scenePreviewControl().focus({ preventScroll: true });
  },
});

function focusPersonLocation(place) {
  dismissIntro();
  setMode('free');
  resizeMap();
  goTo({ lon: place.coords[0], lat: place.coords[1], scale: clamp(camera.scale, .78, 1.12) });
  announcement.textContent = `${place.kind}: ${place.name}`;
}

function leavePerson() {
  if (personFocus) peoplePanel.dismiss({ restoreView: false, restoreFocus: false });
}

function openPeople(options) {
  setPlaying(false);
  closeLayers();
  closePlaybackSettings();
  if (!sources.hidden) dismissSources(false);
  return peoplePanel.open(options);
}
peopleToggle.addEventListener('click', event => openPeople({
  trigger: peopleToggle,
  focusSearch: event.pointerType !== 'touch',
}));

function scenePreviewControl() {
  const trigger = phoneScene.getClientRects().length ? phoneScene : find('.scene-action');
  return trigger?.getClientRects().length ? trigger : mapFrame;
}

const administrationPanel = createAdministrationPanel(administrationCard, {
  fallbackFocus: () => layersToggle,
  onFocus(entry) {
    administrativeFocus = entry;
    administrationToggle.setAttribute('aria-expanded', 'true');
    resizeMap();
    const [lon, lat] = entry.coords;
    const scale = clamp(camera.scale, .9, 1.5);
    goTo({ lon, lat, scale });
    announcement.textContent = 'Map centered on ' + entry.name;
  },
  onClose() {
    administrativeFocus = undefined;
    administrationToggle.setAttribute('aria-expanded', 'false');
    resizeMap();
  },
});
function openAdministration(id, trigger) {
  setPlaying(false);
  leavePerson();
  sceneReader.close(false);
  closeWorldDetails(true);
  dismissRouteDebate(false);
  hideLandmarkCard();
  closeLayers();
  closePlaybackSettings();
  if (!sources.hidden) dismissSources(false);
  dismissIntro();
  setMode('free');
  layers.administration = true;
  layerMenu.querySelector('[data-layer="administration"]').checked = true;
  administrationPanel.open(id, trigger);
}
administrationToggle.addEventListener('click', () => openAdministration('sardis-lydia', administrationToggle));

const sceneReader = createSceneReader(readerDialog, {
  index: () => selectedIndex,
  select: chooseStop,
  pause: () => setPlaying(false),
  openPeople,
  openRouteDebate: showRouteDebate,
  openPlace(id, trigger) {
    worldPanel.selectById(id, { trigger });
  },
  onLayout(sideOpen, halfSheet) {
    atlasWindow.classList.toggle('scene-reading', sideOpen);
    atlasWindow.classList.toggle('sheet-reading', Boolean(halfSheet));
    storyPanel.inert = sideOpen;
    frameBounds = undefined;
    if (followControl.checked && (sideOpen || halfSheet)) {
      const frame = cameraFrame();
      const adjusted = keepPointInFrame(stops[selectedIndex].coords, {
        ...frame, ...camera, radius: frame.baseline * camera.scale,
      });
      if (adjusted) Object.assign(camera, adjusted);
    }
    resizeMap();
  },
  fallbackFocus: scenePreviewControl,
});
const initialLocation = readAtlasLocation(location.hash);
if (initialLocation?.type === 'stop' && indexById.has(initialLocation.id)) {
  dismissIntro();
  awaitingIntro = false;
  mode = 'route';
  Object.assign(camera, routeCenter, { scale: 1 });
}
syncMode();
if (!selectFromHash()) selectStop(0, { updateHash: false, announce: false, move: false });
if (mode === 'globe') camera.scale = globeScale();

function refreshTypography() {
  labelRenderer.clearMetrics();
  lastProjectedView = undefined;
  resizeMap();
}

document.fonts.addEventListener('loadingdone', refreshTypography);

function resizeMap() {
  frameBounds = undefined;
  if (mode === 'globe' && !animation) camera.scale = globeScale();
  queueDraw();
}

const observer = new ResizeObserver(resizeMap);
for (const node of [mapFrame, masthead, phaseControls, timelinePanel, storyPanel, mapModes, mapTools, routeDebate, administrationCard, peoplePanel.panel]) observer.observe(node);
surface.ready.then(queueDraw);
queueDraw();

function setStationsExpanded(expanded) {
  if (!expanded) {
    closePlaybackSettings();
    if (stations.contains(document.activeElement)) stationsToggle.focus({ preventScroll: true });
  }
  timelinePanel.dataset.stationsExpanded = String(expanded);
  stationsToggle.setAttribute('aria-expanded', String(expanded));
  stationsToggle.setAttribute('aria-label', expanded ? 'Hide all stops' : 'Show all stops');
  stationsToggle.title = expanded ? 'Hide all stops' : 'Show all stops';
  if (expanded) timeline.reveal();
  resizeMap();
}
stationsToggle.addEventListener('click', () => setStationsExpanded(stationsToggle.getAttribute('aria-expanded') !== 'true'));
timelinePanel.addEventListener('keydown', event => {
  if (event.key === 'Escape' && timelinePanel.dataset.stationsExpanded === 'true') {
    event.preventDefault();
    setStationsExpanded(false);
    stationsToggle.focus({ preventScroll: true });
  }
});
phoneScene.addEventListener('click', () => openScene(phoneScene));
function beginJourney() {
  chooseStop(0);
  openScene(scenePreviewControl());
}
phoneBegin.addEventListener('click', beginJourney);
find('#begin-journey').addEventListener('click', beginJourney);
find('#explore-globe').addEventListener('click', () => {
  dismissIntro();
  showPreset('globe');
  mapFrame.focus({ preventScroll: true });
});
previousButton.addEventListener('click', () => chooseStop(selectedIndex - 1));
nextButton.addEventListener('click', () => chooseStop(selectedIndex + 1));
playButton.addEventListener('click', () => setPlaying(!playback.isPlaying()));
speedControl.addEventListener('change', () => playback.setDuration(beatDuration()));
followControl.addEventListener('change', () => {
  if (playback.isPlaying()) {
    if (followControl.checked) followLeg(selectedIndex);
    else stopCameraAnimation();
  }
});
zoomIn.addEventListener('click', () => changeZoom(1.36));
zoomOut.addEventListener('click', () => changeZoom(1 / 1.36));
function showPreset(preset) {
  leavePerson();
  administrationPanel.dismiss(false);
  dismissRouteDebate(false);
  hideLandmarkCard();
  closeLayers();
  const returningFromWorld = Boolean(worldFocus);
  setPlaying(false);
  dismissIntro();
  setMode(preset);
  if (returningFromWorld) bookmark(selectedIndex);
}
viewRoute.addEventListener('click', () => showPreset('route'));
viewGlobe.addEventListener('click', () => showPreset('globe'));
sceneToggle.addEventListener('click', () => {
  if (sceneReader.isSideOpen()) {
    sceneReader.close();
    return;
  }
  setStoryPreview(!storyPanel.hidden);
});
function setStoryPreview(hidden) {
  storyPanel.hidden = hidden;
  sceneToggle.setAttribute('aria-expanded', String(!hidden));
  atlasWindow.classList.toggle('scene-hidden', hidden);
  resizeMap();
}
function dismissStoryPreview() {
  setStoryPreview(true);
  sceneToggle.focus({ preventScroll: true });
}
find('#close-story-preview').addEventListener('click', dismissStoryPreview);
mapFrame.addEventListener('pointerdown', startPointer);
mapFrame.addEventListener('pointermove', movePointer);
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
mapFrame.addEventListener('lostpointercapture', event => { if (event.target === mapFrame) endPointer(event); });
mapFrame.addEventListener('click', event => {
  if ((event.detail === 0 && !event.pointerType) || !isMapSurface(event.target)) return;
  // Some browsers deliver a click without the preceding pointer events.
  // Ignore the synthetic click when the map already processed the gesture.
  if (event.timeStamp - lastMapRelease >= 500) inspectMapTap(event, mapTargets.fromNode(event.target));
});
mapFrame.addEventListener('keydown', keyboardGlobe);
mapFrame.addEventListener('wheel', event => {
  if (!isMapSurface(event.target) || event.deltaY === 0) return;
  event.preventDefault();
  const sensitivity = event.deltaMode ? .05 : event.ctrlKey ? .008 : .0025;
  const factor = Math.exp(clamp(-event.deltaY * sensitivity, -.45, .45));
  changeZoom(factor, { animate: false });
}, { passive: false });
function showSources() {
  leavePerson();
  sceneReader.close(false);
  closeWorldDetails(true);
  dismissRouteDebate(false);
  hideLandmarkCard();
  administrationPanel.dismiss(false);
  sources.hidden = false;
  sourcesToggle.setAttribute('aria-expanded', 'true');
  sources.scrollTop = 0;
}

function dismissSources(restoreFocus = true) {
  sources.hidden = true;
  sourcesToggle.setAttribute('aria-expanded', 'false');
  if (location.hash === '#sources') history.replaceState(null, '', location.pathname + location.search);
  if (restoreFocus) layersToggle.focus({ preventScroll: true });
}

sourcesToggle.addEventListener('click', () => {
  setPlaying(false);
  closeLayers();
  closePlaybackSettings();
  showSources();
  find('#sources-heading').focus({ preventScroll: true });
});
closeSources.addEventListener('click', () => dismissSources());

function showRouteDebate(trigger) {
  setPlaying(false);
  closeLayers();
  closePlaybackSettings();
  if (!sources.hidden) dismissSources(false);
  hideLandmarkCard();
  if (!sceneReader.isSideOpen() || !readerDialog.contains(trigger)) sceneReader.close(false);
  if (timelinePanel.dataset.stationsExpanded === 'true') setStationsExpanded(false);
  showPreset('route');
  mode = 'free';
  syncMode();
  layers.route = true;
  layerMenu.querySelector('[data-layer="route"]').checked = true;
  layers.altRoute = true;
  routeDebate.hidden = false;
  debateToggle.setAttribute('aria-expanded', 'true');
  resizeMap();

  const center = { lon: 40.63, lat: 40.09 };
  const frame = cameraFrame();
  const { left, right, top, bottom } = frame.labelBounds;
  const project = createProjector({ ...center, x: 0, y: 0, radius: 1 });
  const primary = stops[indexById.get('mount-theches')].coords;
  const points = [...alternativeBook4Corridor.points, primary].map(project);
  const spanX = Math.max(...points.map(point => Math.abs(point.x)));
  const spanY = Math.max(...points.map(point => Math.abs(point.y)));
  const scale = Math.min((right - left) * .38 / spanX, (bottom - top) * .37 / spanY) / frame.baseline;
  goTo({ ...center, scale: clamp(scale, globeScale(), 4.2) });
  debateFocus = trigger;
  find('#route-debate-title').focus({ preventScroll: true });
}

function dismissRouteDebate(restoreFocus = true) {
  if (routeDebate.hidden) return;
  layers.altRoute = false;
  routeDebate.hidden = true;
  debateToggle.setAttribute('aria-expanded', 'false');
  resizeMap();
  lastProjectedView = undefined;
  if (restoreFocus) {
    const trigger = debateFocus?.getClientRects().length ? debateFocus : layersToggle;
    trigger.focus({ preventScroll: true });
  }
  debateFocus = undefined;
}

debateToggle.addEventListener('click', () => showRouteDebate(debateToggle));
find('#close-route-debate').addEventListener('click', () => dismissRouteDebate());
landmarkCardClose.addEventListener('click', () => hideLandmarkCard(true));
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || peoplePanel.isDirectoryOpen()) return;
  const active = document.activeElement;
  if (event.key === 'Escape') {
    if (peoplePanel.isOpen()) peoplePanel.dismiss();
    else if (!sources.hidden) dismissSources();
    else if (!routeDebate.hidden) dismissRouteDebate();
    else if (!administrationCard.hidden) administrationPanel.dismiss();
    else if (!landmarkCard.hidden) hideLandmarkCard(true);
    else if (!worldCard.hidden) dismissWorld(worldPanel.opener());
    else if (readerDialog.open) sceneReader.close();
    else if (storyPanel.contains(active)) dismissStoryPreview();
    else return;
    event.preventDefault();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey
    || active?.matches('input, select, textarea') || active?.isContentEditable) return;
  const character = event.key.toLowerCase();
  if (character === 's' && readerDialog.open && readerDialog.contains(active)) {
    sceneReader.close();
    return;
  }
  const itineraryFocused = timelinePanel.contains(active);
  const timelineActive = itineraryFocused || phaseControls.contains(active);
  const globeFocused = active === mapFrame;
  const pageActive = active === document.body;
  if (!timelineActive && !globeFocused && !pageActive) return;
  if (character === '[' && itineraryFocused) {
    event.preventDefault();
    chooseStop(selectedIndex - 1);
  } else if (character === ']' && itineraryFocused) {
    event.preventDefault();
    chooseStop(selectedIndex + 1);
  } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    && (pageActive || timelineActive) && !stations.contains(active)) {
    event.preventDefault();
    chooseStop(selectedIndex + (event.key === 'ArrowRight' ? 1 : -1));
  } else if (event.key === ' ' && (pageActive || active === mapFrame || active === timelinePanel)) {
    event.preventDefault();
    setPlaying(!playback.isPlaying());
  } else if (globeFocused && character === 'r') {
    showPreset('route');
  } else if (globeFocused && character === 'g') {
    showPreset('globe');
  } else if (globeFocused && character === 's') {
    if (readerDialog.open) sceneReader.close();
    else if (!intro.hidden) beginJourney();
    else openScene(scenePreviewControl());
  }
});
if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      announcement.textContent = 'Fullscreen is unavailable in this browser.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
    resizeMap();
  });
}
const layerMenu = find('#layers-panel');
const polityLegend = find('#polity-legend');
for (const region of politicalRegions) {
  const entry = html('li', 'polity-legend-row');
  entry.dataset.polity = region.id;
  entry.style.setProperty('--polity-color', region.color);
  if (region.fillColor) entry.style.setProperty('--polity-fill', region.fillColor);
  const swatch = html('span', 'polity-legend-swatch');
  swatch.setAttribute('aria-hidden', 'true');
  entry.append(swatch, region.name);
  polityLegend.append(entry);
}
polityLegend.hidden = !layers.borders;
const closeLayers = connectPopover(layersToggle, layerMenu);
const playbackSettingsToggle = find('#playback-settings-toggle');
const closePlaybackSettings = connectPopover(playbackSettingsToggle, find('#playback-settings'));
layersToggle.addEventListener('click', () => closePlaybackSettings());
playbackSettingsToggle.addEventListener('click', () => closeLayers());
layerMenu.addEventListener('change', event => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const { layer } = event.target.dataset;
  layers[layer] = event.target.checked;
  if (layer === 'borders') polityLegend.hidden = !layers.borders;
  if (layer === 'route' && !layers.route) dismissRouteDebate(false);
  if (layer === 'administration' && !layers.administration) administrationPanel.dismiss(false);
  queueDraw();
});
function dismissWorld(trigger) {
  const scene = worldSceneReturn;
  closeWorldDetails(true);
  if (!scene) {
    restoreMapFocus(layerMenu.contains(trigger) ? layersToggle : trigger);
    return;
  }
  stopCameraAnimation();
  mode = scene.mode;
  Object.assign(camera, scene.camera);
  syncMode();
  sceneReader.open(scenePreviewControl(), scene);
  readerDialog.querySelector(`[data-place-history="${scene.placeId}"]`)?.focus();
}

worldPanel = connectWorldPanel({
  onLayerReady(regions, sites) {
    drawHistoricalLayer.addWorld(regions, sites);
    lastProjectedView = undefined;
    queueDraw();
  },
  onStop(index) {
    layers.route = true;
    layerMenu.querySelector('[data-layer="route"]').checked = true;
    chooseStop(index, { reveal: true });
    scenePreviewControl().focus({ preventScroll: true });
  },
  onFocus(entry, zoom, { recenter, trigger }) {
    leavePerson();
    administrationPanel.dismiss(false);
    dismissRouteDebate(false);
    if (trigger && readerDialog.open && readerDialog.contains(trigger)) {
      worldSceneReturn = {
        camera: { ...camera }, mode, scrollTop: readerDialog.scrollTop,
        expanded: readerDialog.dataset.expanded === 'true', placeId: trigger.dataset.placeHistory,
      };
    }
    sceneReader.close(false);
    setPlaying(false);
    dismissIntro();
    setMode('free');
    if (!worldFocus) worldReturnHash = readAtlasLocation(location.hash)?.type === 'stop' ? location.hash : '';
    worldFocus = entry;
    syncWorldClose();
    atlasWindow.classList.add('world-focused');
    frameBounds = undefined;
    if (entry.kind === 'territory') layers.borders = true;
    if (entry.chronology) layers.context = true;
    else if (entry.kind && entry.kind !== 'territory') layers.worldSites = true;
    if (entry.kind || entry.chronology) layers.places = true;
    for (const key of ['borders', 'worldSites', 'context', 'places']) {
      layerMenu.querySelector(`[data-layer="${key}"]`).checked = layers[key];
    }
    polityLegend.hidden = !layers.borders;
    closeLayers();
    hideLandmarkCard();
    if (!sources.hidden) dismissSources(false);
    if (recenter) goTo({ lon: entry.coords[0], lat: entry.coords[1], scale: Math.max(globeScale(), zoom ?? globeScale()) });
    else queueDraw();
    announcement.textContent = entry.name;
  },
  onDismiss: dismissWorld,
  onPerson(id, trigger) {
    openPeople({ personId: id, trigger });
  },
});

for (const source of historicalSources) {
  const citation = link(source.name, source.url);
  citation.title = source.note;
  find('#historical-links').append(citation);
}
window.addEventListener('hashchange', () => {
  if (selectPersonFromHash()) return;
  leavePerson();
  if (!selectFromHash()) worldPanel.syncFromHash();
});
function selectPersonFromHash() {
  const target = readAtlasLocation(location.hash);
  return target?.type === 'person' && openPeople({ personId: target.id, updateHash: false });
}
selectPersonFromHash();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPlaying(false);
});
