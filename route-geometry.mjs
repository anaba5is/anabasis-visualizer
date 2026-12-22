const toRadians = Math.PI / 180;
const earthRadiusKm = 6371;

export function routeOffsets(points) {
  const offsets = [0];
  for (let i = 1; i < points.length; i++) {
    const [lon, lat] = points[i - 1].map(value => value * toRadians);
    const [nextLon, nextLat] = points[i].map(value => value * toRadians);
    const halfChord = Math.sin((nextLat - lat) / 2) ** 2
      + Math.cos(lat) * Math.cos(nextLat) * Math.sin((nextLon - lon) / 2) ** 2;
    const distance = 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(halfChord)));
    offsets.push(offsets[i - 1] + distance);
  }
  return offsets;
}

export function routeTrace(points, offsets, fraction) {
  if (fraction >= 1) return points;
  if (fraction <= 0 || points.length < 2) return points.slice(0, 1);
  const target = fraction * offsets.at(-1);
  const end = offsets.findIndex((offset, index) => index > 0 && offset >= target);
  const from = points[end - 1];
  const span = offsets[end] - offsets[end - 1];
  const t = span ? (target - offsets[end - 1]) / span : 0;
  return [...points.slice(0, end), from.map((value, axis) => value + (points[end][axis] - value) * t)];
}

export function scrubState(offset, lastIndex) {
  const cursor = Math.max(0, Math.min(offset, lastIndex));
  const index = Math.ceil(cursor);
  return { index, fraction: index === 0 ? 1 : cursor - index + 1 };
}

export function routeTone(index, lastInlandStop) {
  return index <= lastInlandStop ? 'inland' : 'retreat';
}
