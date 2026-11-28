const radians = Math.PI / 180;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const wrapLon = value => ((value + 540) % 360) - 180;

function mapVector(point, view) {
  const x = (point.x - view.x) / view.radius;
  const y = (view.y - point.y) / view.radius;
  const depthSquared = 1 - x ** 2 - y ** 2;
  if (depthSquared <= 0) return undefined;
  return { x, y, z: Math.sqrt(depthSquared) };
}

export function mapCoordinateAt(point, view) {
  const vector = mapVector(point, view);
  if (!vector) return undefined;
  const { x, y, z } = vector;
  const lat = view.lat * radians;
  return [
    wrapLon(view.lon + Math.atan2(x, z * Math.cos(lat) - y * Math.sin(lat)) / radians),
    Math.asin(clamp(z * Math.sin(lat) + y * Math.cos(lat), -1, 1)) / radians,
  ];
}

export function cameraForAnchor([lon, lat], point, view) {
  const vector = mapVector(point, view);
  if (!vector) return undefined;
  const { x, y, z } = vector;
  const ratio = Math.sin(lat * radians) / Math.hypot(y, z);
  if (Math.abs(ratio) > 1) return undefined;
  // Two solutions are possible near a pole. Stay with the nearer camera orientation.
  const direction = Math.atan2(y, z);
  const angle = Math.asin(ratio);
  const candidates = [angle - direction, Math.PI - angle - direction, -Math.PI - angle - direction]
    .map(value => value / radians)
    .filter(value => Math.abs(value) <= 83);
  if (!candidates.length) return undefined;
  const centerLat = candidates.reduce((best, value) => Math.abs(value - view.lat) < Math.abs(best - view.lat) ? value : best);
  const angleLat = centerLat * radians;
  return { lon: wrapLon(lon - Math.atan2(x, z * Math.cos(angleLat) - y * Math.sin(angleLat)) / radians), lat: centerLat };
}
