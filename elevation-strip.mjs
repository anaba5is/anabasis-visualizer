import { routeElevation } from './route-elevation.mjs';

const NS = 'http://www.w3.org/2000/svg';
const peak = 2700;

// One unit of width per leg, so the profile shares its horizontal scale with the itinerary.
export function profilePoints(stops, elevations = routeElevation) {
  return stops.slice(1).flatMap((stop, leg) => {
    const heights = elevations[stop.id];
    return heights.slice(leg ? 1 : 0).map((height, step) => [leg + (step + (leg ? 1 : 0)) / (heights.length - 1), height]);
  });
}

export function createElevationStrip(stops, pivot) {
  const last = stops.length - 1;
  const outline = profilePoints(stops).map(([x, height]) => `${x.toFixed(3)} ${(100 - height / peak * 100).toFixed(1)}`).join('L');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'elevation-strip');
  svg.setAttribute('viewBox', `0 0 ${last} 100`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  for (const name of ['ahead', 'walked']) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', `elevation-strip__${name}`);
    path.setAttribute('d', `M0 100L${outline}L${last} 100Z`);
    svg.append(path);
  }
  // The gold march becomes the silver retreat at the pivot, as on the map.
  const gradient = document.createElementNS(NS, 'linearGradient');
  gradient.id = 'elevation-tone';
  for (const [offset, tone] of [[0, 'inland'], [pivot / last, 'inland'], [pivot / last, 'retreat'], [1, 'retreat']]) {
    const stop = document.createElementNS(NS, 'stop');
    stop.setAttribute('offset', offset);
    stop.setAttribute('class', `elevation-tone-${tone}`);
    gradient.append(stop);
  }
  svg.prepend(gradient);
  return {
    svg,
    setPosition(position) {
      svg.style.setProperty('--walked', Math.min(1, Math.max(0, position / last)));
    },
  };
}
