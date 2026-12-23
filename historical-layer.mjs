import { politicalRegions, administrations } from './historical-data.mjs?v=scholarly';
import { createProjector } from './globe.mjs?v=story-mode';
import { boxesOverlap, markerBounds } from './label-geometry.mjs?v=scholarly';
import { areaLabelOffsets, pointLabelOffsets, routeLabelScale } from './map-labels.mjs?v=shared-views';

const NS = 'http://www.w3.org/2000/svg';

function element(name, className, text) {
  const node = document.createElementNS(NS, name);
  if (className) node.setAttribute('class', className);
  if (text) node.textContent = text;
  return node;
}

function sampleRing(ring) {
  const samples = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    const [lon, lat] = ring[i - 1];
    const [nextLon, nextLat] = ring[i];
    const distance = Math.hypot(nextLon - lon, nextLat - lat);
    const pieces = Math.max(1, Math.ceil(distance / 2));
    for (let p = 1; p <= pieces; p++) {
      samples.push([lon + (nextLon - lon) * p / pieces, lat + (nextLat - lat) * p / pieces]);
    }
  }
  return samples;
}

function round(value) {
  return value.toFixed(1);
}

function pathThrough(points) {
  return points.map((point, index) => `${index ? 'L' : 'M'}${round(point.x)} ${round(point.y)}`).join('');
}

function horizonIntersection(a, b, view) {
  let start = 0;
  let end = 1;
  let point;
  for (let step = 0; step < 12; step++) {
    const t = (start + end) / 2;
    point = view.locate(a.coords.map((value, i) => value + (b.coords[i] - value) * t));
    if (point.visible === a.point.visible) start = t;
    else end = t;
  }
  const scale = view.radius / Math.hypot(point.x - view.x, point.y - view.y);
  return { x: view.x + (point.x - view.x) * scale, y: view.y + (point.y - view.y) * scale };
}

function closeAroundGlobe(start, end, view) {
  const angle = point => Math.atan2(point.y - view.y, point.x - view.x);
  const delta = (angle(start) - angle(end) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  const sweep = delta >= 0 ? 1 : 0;
  const radius = round(view.radius);
  return `A${radius} ${radius} 0 0 ${sweep} ${round(start.x)} ${round(start.y)}Z`;
}

function ringPaths(ring, view) {
  const points = ring.slice(0, -1).map(coords => ({ coords, point: view.locate(coords) }));
  let left = Infinity;
  let right = -Infinity;
  for (const { point } of points) {
    if (!point.visible) continue;
    left = Math.min(left, point.x);
    right = Math.max(right, point.x);
  }
  const firstHidden = points.findIndex(({ point }) => !point.visible);
  if (firstHidden === -1) {
    const closed = pathThrough(points.map(({ point }) => point)) + 'Z';
    return { outline: closed, fill: closed, left, right };
  }
  let outline = '';
  let fill = '';
  let visibleRun = [];
  let previous = points[firstHidden];
  for (let step = 1; step <= points.length; step++) {
    const next = points[(firstHidden + step) % points.length];
    if (next.point.visible) {
      if (!previous.point.visible) visibleRun.push(horizonIntersection(previous, next, view));
      visibleRun.push(next.point);
    } else if (previous.point.visible) {
      const end = horizonIntersection(previous, next, view);
      visibleRun.push(end);
      const path = pathThrough(visibleRun);
      outline += path;
      fill += path + closeAroundGlobe(visibleRun[0], end, view);
      visibleRun = [];
    }
    previous = next;
  }
  return { outline, fill, left, right };
}

function onScreen(point, view) {
  return point.visible && point.x >= 0 && point.x <= view.width && point.y >= 0 && point.y <= view.height;
}

function limit(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getCoverage(coords, rings) {
  const locate = createProjector({ lon: coords[0], lat: coords[1], x: 0, y: 0, radius: 1 });
  let minimumDepth = 1;
  for (const ring of rings) {
    for (const point of ring) minimumDepth = Math.min(minimumDepth, locate(point).depth);
  }
  const angularRadius = Math.acos(limit(minimumDepth, -1, 1));
  return {
    horizon: angularRadius < Math.PI / 2 ? -Math.sin(angularRadius) : -1,
    chord: Math.sqrt(2 - 2 * minimumDepth),
  };
}

function possiblyVisible(shape, view) {
  const center = view.locate(shape.coords);
  if (center.depth < shape.coverage.horizon) return false;
  const reach = view.radius * shape.coverage.chord;
  return center.x + reach >= 0 && center.x - reach <= view.width
    && center.y + reach >= 0 && center.y - reach <= view.height;
}

export function addHistoricalLayer(map, { targets, onSelectWorldSite, onSelectAdministration } = {}) {
  const holder = element('g', 'historical-layer');
  const territories = element('g', 'political-territories');
  territories.setAttribute('aria-hidden', 'true');
  const territoryNames = element('g', 'political-names');
  const seats = element('g', 'administrative-seats');
  const worldSites = element('g', 'world-map-sites');
  const genericNames = new Map(Array.from(map.querySelectorAll('.map-label.land'), node => [node.textContent, node]));

  function makeShape(region) {
    const shape = element('g', 'polity-shape');
    shape.dataset.polity = region.id;
    const definition = element('defs');
    const boundary = element('path', 'polity-boundary-geometry');
    boundary.id = `${map.id || 'history'}-boundary-${region.id}`;
    boundary.setAttribute('vector-effect', 'non-scaling-stroke');
    definition.append(boundary);
    const casing = element('use', 'polity-casing');
    casing.setAttribute('href', `#${boundary.id}`);
    const outline = element('use', 'polity-outline');
    outline.setAttribute('href', `#${boundary.id}`);
    const fill = element('path', 'polity-fill');
    fill.append(element('title', '', `${region.name}: ${region.note ?? ''}`));
    shape.style.setProperty('--polity-color', region.color);
    shape.style.setProperty('--polity-fill', region.fillColor ?? region.color);
    shape.style.setProperty('--polity-fill-opacity', region.fillOpacity ?? .32);
    shape.style.setProperty('--polity-world-opacity', region.worldFillOpacity ?? .38);
    shape.append(definition, fill, casing, outline);
    territories.append(shape);

    const label = element('text', 'polity-name', region.shortLabel ?? region.name);
    label.setAttribute('visibility', 'hidden');
    label.dataset.polity = region.id;
    label.style.setProperty('--polity-fill', region.fillColor ?? region.color);
    territoryNames.append(label);
    targets.register(label, trigger => onSelectWorldSite(region.id, trigger), { name: region.name });
    const rings = region.rings.map(sampleRing);
    return {
      id: region.id, shape, boundary, fill, label, coords: region.coords, rings,
      coverage: getCoverage(region.coords, rings),
      major: region.overview ?? region.id === 'achaemenid-empire',
    };
  }

  function makeAnchor(administration) {
    const { id, kind, coords } = administration;
    const isWorldSite = ['polity', 'site', 'community'].includes(kind);
    const isAdministration = !isWorldSite;
    const group = element('g', `historical-point ${kind}`);
    if (isWorldSite) group.dataset.place = id;
    group.setAttribute('display', 'none');
    const activate = isWorldSite ? trigger => onSelectWorldSite(id, trigger)
      : trigger => onSelectAdministration(id, trigger);
    let symbol;
    if (isAdministration) group.dataset.administration = id;
    if (kind === 'province') {
      symbol = element('circle', 'administration-region');
      symbol.setAttribute('r', '3.5');
    }
    if (kind === 'seat') {
      symbol = element('rect', 'administration-point');
      symbol.setAttribute('x', '-2.5');
      symbol.setAttribute('y', '-2.5');
      symbol.setAttribute('width', '5');
      symbol.setAttribute('height', '5');
      symbol.setAttribute('transform', 'rotate(45)');
    }
    if (isWorldSite) {
      symbol = element(kind === 'polity' ? 'circle' : 'path', 'world-site-point');
      if (kind === 'polity') symbol.setAttribute('r', '3.6');
      else symbol.setAttribute('d', 'M0 -4.2L4.2 0L0 4.2L-4.2 0Z');
    }
    if (symbol) {
      group.append(element('title', '', administration.name), symbol);
      targets.register(symbol, activate, { name: administration.name, pin: true, keyNode: group });
    }
    const name = element('text', 'administration-name', administration.shortLabel ?? administration.name);
    name.setAttribute('visibility', 'hidden');
    group.append(name);
    targets.register(name, activate, { name: administration.name, keyboard: !symbol });
    if (symbol) name.setAttribute('aria-hidden', 'true');
    const parent = isWorldSite ? worldSites : seats;
    parent.append(group);
    return {
      id, stopId: administration.stopId, coords, group, isWorldSite, isAdministration, hasMarker: Boolean(symbol), label: name, shown: false,
      overview: administration.overview ?? kind === 'polity',
      minScale: administration.minScale ?? 0,
      replacesAdministration: administration.replacesAdministration,
      regional: administration.regional,
      duplicate: !isWorldSite || administration.regional ? genericNames.get(administration.name) : undefined,
    };
  }

  const shapes = politicalRegions.map(makeShape);
  const anchors = [];
  const administrativeAnchors = [];
  for (const entry of administrations) {
    const anchor = makeAnchor(entry);
    (anchor.isAdministration ? administrativeAnchors : anchors).push(anchor);
  }
  holder.append(territories, seats, worldSites, territoryNames);
  map.append(holder);
  let lastProjection;

  function drawHistoricalLayer(view, layers, visibleStopIds) {
    if (!view.locate) view = { ...view, locate: createProjector(view) };
    // A story beat shows at most one polity, without names or point layers.
    const beat = view.storyBeat;
    const bordersVisible = layers.borders && (!beat || Boolean(beat.polity));
    const namesVisible = !beat && bordersVisible && layers.places !== false;
    const regional = routeLabelScale(view);
    territories.style.display = bordersVisible ? '' : 'none';
    territoryNames.style.display = namesVisible ? '' : 'none';
    holder.classList.toggle('is-overview', view.scale < .35);
    holder.classList.toggle('is-regional', regional);

    const markers = [];
    const labels = [];
    if (bordersVisible) {
      const projection = [view.width, view.height, view.lon, view.lat, view.radius, view.x, view.y, beat?.polity ?? ''].join(',');
      const bounds = view.labelBounds;
      for (const shape of shapes) {
        const hidden = Boolean(beat) && shape.id !== beat.polity;
        shape.shape.style.display = hidden ? 'none' : '';
        if (hidden) continue;
        if (lastProjection !== projection) {
          shape.paths = possiblyVisible(shape, view) ? shape.rings.map(ring => ringPaths(ring, view)) : [];
          shape.fill.setAttribute('d', shape.paths.map(path => path.fill).join(''));
          shape.boundary.setAttribute('d', shape.paths.map(path => path.outline).join(''));
        }
        const { label } = shape;
        const point = view.locate(shape.coords);
        const focused = shape.id === view.focusId;
        const footprint = shape.paths.some(({ left, right }) =>
          Math.min(right, bounds.right) - Math.max(left, bounds.left) > label.textContent.length * 3.3,
        );
        if (namesVisible && point.visible && point.depth > .17 && (focused || (footprint && (shape.major || view.scale > .43)))) {
          labels.push({ node: label, point, offsets: areaLabelOffsets, priority: focused ? 145 : regional ? 64 : 105 });
        } else {
          label.setAttribute('visibility', 'hidden');
        }
      }
      lastProjection = projection;
    }

    const worldSitesVisible = !beat && layers.worldSites !== false;
    const contextVisible = !beat && layers.context !== false;
    worldSites.style.display = worldSitesVisible || contextVisible ? '' : 'none';
    drawAnchors(anchors, view, layers, visibleStopIds, {
      markers, labels, layerVisible: anchor => (anchor.regional ? contextVisible : worldSitesVisible)
        && !(anchor.replacesAdministration && layers.administration && view.scale > .52 && !view.worldFocused),
    });
    return { markers, labels };
  }

  function drawAnchors(entries, view, layers, visibleStopIds, {
    markers, labels, layerVisible, protectedBounds = [],
  }) {
    for (const anchor of entries) {
      const { id, stopId, group, label, isWorldSite, hasMarker, overview, duplicate } = anchor;
      const focused = id === view.focusId;
      const duplicateStop = stopId && visibleStopIds?.has(stopId);
      const point = layerVisible(anchor) && (focused || (!duplicateStop && view.scale >= anchor.minScale))
        ? view.locate(anchor.coords) : null;
      const symbol = point && hasMarker ? markerBounds(point, focused ? 10 : 6) : undefined;
      const blocked = symbol && !focused && protectedBounds.some(box => boxesOverlap(box, symbol));
      const shown = Boolean(point && onScreen(point, view) && !blocked && (layers.places !== false || hasMarker));
      if (shown !== anchor.shown) {
        group.setAttribute('display', shown ? 'inline' : 'none');
        anchor.shown = shown;
      }
      if (!shown) continue;

      group.setAttribute('transform', `translate(${round(point.x)} ${round(point.y)})`);
      group.classList.toggle('is-focused', focused);
      if (symbol) markers.push(symbol);
      const labelVisible = layers.places !== false && !duplicateStop && (focused || point.depth > .18)
        && (!isWorldSite || overview || view.scale > .39 || focused);
      if (labelVisible) {
        labels.push({
          node: label, point, origin: point, replaces: duplicate,
          offsets: hasMarker ? pointLabelOffsets : areaLabelOffsets,
          priority: focused ? 145 : anchor.regional ? 89 : isWorldSite ? (routeLabelScale(view) ? 53 : 75) : 93,
        });
      } else {
        label.setAttribute('visibility', 'hidden');
      }
    }
  }

  drawHistoricalLayer.drawAdministration = (view, layers, visibleStopIds, occupied, labels) => {
    const visible = !view.storyBeat && layers.administration && view.scale > .52 && !view.worldFocused;
    seats.style.display = visible ? '' : 'none';
    if (!visible) return;
    // Keep the fixed route labels clear when provincial symbols cluster around a stop.
    const markers = [];
    drawAnchors(administrativeAnchors, view, layers, visibleStopIds, {
      markers, labels, layerVisible: () => true, protectedBounds: occupied,
    });
    occupied.push(...markers);
  };

  drawHistoricalLayer.addWorld = (regions, sites) => {
    shapes.push(...regions.map(makeShape));
    anchors.push(...sites.map(makeAnchor));
    lastProjection = undefined;
  };
  return drawHistoricalLayer;
}
