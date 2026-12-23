import { firstAvailableLabel, labelOnGlobe } from './label-geometry.mjs?v=scholarly';

const centered = [[0, 0, 'middle'], [0, -13, 'middle'], [0, 13, 'middle']];
export const pointLabelOffsets = [[10, 4, 'start'], [-10, 4, 'end'], [0, -12, 'middle'], [0, 23, 'middle']];
export const areaLabelOffsets = [...centered, [-22, 0, 'middle'], [22, 0, 'middle'], [0, -28, 'middle'], [0, 28, 'middle']];
const stopOffsets = [[15, 4, 'start'], [-15, 4, 'end'], [0, -19, 'middle'], [0, 30, 'middle'], [0, -34, 'middle'], [0, 45, 'middle']];

export function routeLabelScale(view) {
  // The atlas's scale is calibrated to the available map, including side panels.
  return view.scale >= .65;
}

function contextLabelLimit(view) {
  const bounds = view.labelBounds;
  const mapArea = (bounds.right - bounds.left) * (bounds.bottom - bounds.top);
  const globeArea = Math.PI * view.radius ** 2;
  const usableArea = Math.min(mapArea, globeArea || mapArea);
  return Math.min(routeLabelScale(view) ? 22 : 14, Math.max(3, Math.round(usableArea / 16000)));
}

// Seas orient the reader at every beat. Other names need a place in the beat's budget.
function inStoryBudget(beat, { name, kind, minScale = 0 }) {
  return (kind === 'sea' && minScale <= .48) || beat.context.includes(name);
}

// Put the selected stop's name on the far side of the leg that leads to it.
function awayFromLeg(offsets, [legX, legY]) {
  const side = ([dx, dy, anchor]) => [dx + (anchor === 'start' ? 40 : anchor === 'end' ? -40 : 0), dy];
  const overlap = offset => { const [x, y] = side(offset); return (x * legX + y * legY) / Math.hypot(x, y); };
  return [...offsets].sort((a, b) => overlap(a) - overlap(b));
}

function physicalLabelPoints(view, coords, alternates) {
  return [coords, ...alternates].map(view.locate)
    .filter(point => point.visible && point.depth >= .19)
    .sort((a, b) => b.depth - a.depth);
}

export function createMapLabels(stops, stopNodes, places, stopLayouts) {
  const measurements = new Map();
  let viewport;

  function measure(node) {
    if (measurements.has(node)) return measurements.get(node);
    const style = getComputedStyle(node);
    const size = Number.parseFloat(style.fontSize) || 13;
    const margin = (Number.parseFloat(style.strokeWidth) || 3) / 2 + 1.5;
    const width = (node.getComputedTextLength() || node.textContent.length * size * .57) + margin * 2;
    const metrics = { width, above: size * .88 + margin, below: size * .24 + margin };
    measurements.set(node, metrics);
    return metrics;
  }

  function place(view, { node, point, offsets, origin, respectLimb = true }, occupied) {
    const label = firstAvailableLabel(point, measure(node), offsets, view.labelBounds, occupied,
      box => !respectLimb || labelOnGlobe(box, view));
    if (!label) return undefined;

    node.style.textAnchor = label.anchor;
    node.setAttribute('x', (label.x - (origin?.x ?? 0)).toFixed(1));
    node.setAttribute('y', (label.y - (origin?.y ?? 0)).toFixed(1));
    node.setAttribute('visibility', 'visible');
    occupied.push(label);
    return label;
  }

  function clearMetrics() {
    measurements.clear();
  }

  function drawStops(view, positions, selectedIndex, layers, obstacles) {
    const size = `${view.width}×${view.height}/${routeLabelScale(view)}`;
    if (size !== viewport) {
      viewport = size;
      clearMetrics();
    }

    const occupied = [...obstacles];
    const ranked = [];
    const beat = view.storyBeat;
    const canShowFeatured = !beat && view.width >= 690 && routeLabelScale(view);
    const canShowAdjacent = !beat && view.scale >= (view.width < 690 ? 1.28 : 1.14);
    let selectedBox;
    for (const [index, stop] of stops.entries()) {
      const node = stopNodes[index];
      const point = positions[index];
      const layout = stopLayouts[stop.id] ?? {};
      const isSelected = index === selectedIndex;
      const isPreviewed = node.classList.contains('preview') || stop.id === view.namedStop;
      const distance = Math.abs(index - selectedIndex);
      const isAdjacent = canShowAdjacent && distance <= (view.width < 690 ? 1 : 2);
      const isFeatured = canShowFeatured && layout.featured;
      const isBeatContext = beat?.context.includes(stop.name)
        || (view.ending && (stop.id === 'sardis' || stop.id === 'cunaxa'));
      const routeVisible = layers.route || (isSelected && view.readerOpen);
      if (!routeVisible || !layers.places || !point.visible || !(isSelected || isPreviewed || isFeatured || isAdjacent || isBeatContext)) {
        node.setAttribute('visibility', 'hidden');
        continue;
      }
      const priority = isSelected ? 0 : isPreviewed ? 1 : isAdjacent ? distance + 1 : distance + 4;
      ranked.push({ node, point, layout, isSelected, priority });
    }
    ranked.sort((a, b) => a.priority - b.priority);
    for (const { node, point, layout, isSelected } of ranked) {
      const preferred = [layout.dx ?? 0, layout.dy ?? -19, layout.anchor ?? 'middle'];
      const offsets = beat && isSelected && view.incomingLeg ? awayFromLeg(stopOffsets, view.incomingLeg) : [preferred, ...stopOffsets];
      let label = place(view, { node, point, offsets, respectLimb: !isSelected }, occupied);
      // The current stop is always named, even where a small map leaves no clear space.
      if (!label && isSelected) {
        const bounds = view.mapBounds ?? view.labelBounds;
        label = place({ ...view, labelBounds: bounds }, { node, point, offsets, respectLimb: false }, view.cryBox ? [view.cryBox] : []);
        if (label) occupied.push(label);
      }
      if (!label) node.setAttribute('visibility', 'hidden');
      if (isSelected) selectedBox = label;
    }
    return { occupied: occupied.slice(obstacles.length), selectedBox };
  }

  function drawContext(view, occupied, candidates, showPlaces) {
    if (!showPlaces) {
      for (const { node } of [...places, ...candidates]) node.setAttribute('visibility', 'hidden');
      return;
    }
    const beat = view.storyBeat;
    const narrow = !beat && view.width < 540;
    const eligible = [...candidates];
    for (const label of places) {
      const { node, alternates = [], kind, minScale = 0, maxScale = Infinity, offset = [0, 0] } = label;
      if (beat && (!inStoryBudget(beat, label) || (view.crying && label.name === 'Black Sea'))) {
        node.setAttribute('visibility', 'hidden');
        continue;
      }
      const coords = beat?.anchors?.[label.name] ?? label.coords;
      const requiredScale = minScale + (narrow && ['land', 'terrain', 'river'].includes(kind) ? .10 : 0);
      const locations = view.scale >= requiredScale && view.scale <= maxScale ? physicalLabelPoints(view, coords, alternates) : [];
      if (!locations.length) {
        node.setAttribute('visibility', 'hidden');
        continue;
      }
      const displayName = view.radius < 330 ? label.shortName ?? label.name : label.name;
      if (displayName && node.textContent !== displayName) {
        node.textContent = displayName;
        measurements.delete(node);
      }
      const [dx, dy] = offset;
      const offsets = areaLabelOffsets.map(([x, y, anchor]) => [x + dx, y + dy, anchor]);
      eligible.push({ ...label, point: locations[0], locations, offsets });
    }

    const claimed = new Set();
    const limit = contextLabelLimit(view);
    let shown = 0;
    eligible.sort((a, b) => b.priority - a.priority || b.point.depth - a.point.depth);
    for (const candidate of eligible) {
      const { node, replaces, locations = [candidate.point] } = candidate;
      if (shown < limit && !claimed.has(node) && locations.some(point => place(view, { ...candidate, point }, occupied))) {
        if (replaces) claimed.add(replaces);
        shown++;
      } else {
        node.setAttribute('visibility', 'hidden');
      }
    }
  }

  return { drawStops, drawContext, clearMetrics, forget: node => measurements.delete(node) };
}
