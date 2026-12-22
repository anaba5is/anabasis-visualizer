export const wrapLongitude = lon => ((lon + 540) % 360) - 180;

// Invert the x coordinate of cubic-bezier(.65,0,.35,1).
function cameraEase(progress) {
  if (progress <= 0 || progress >= 1) return progress;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 15; i++) {
    const t = (low + high) / 2;
    const x = 1.95 * (1 - t) ** 2 * t + 1.05 * (1 - t) * t * t + t ** 3;
    if (x < progress) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  return t * t * (3 - 2 * t);
}

function interpolate(from, to, fraction) {
  const t = cameraEase(fraction);
  return {
    lon: wrapLongitude(from.lon + wrapLongitude(to.lon - from.lon) * t),
    lat: from.lat + (to.lat - from.lat) * t,
    scale: from.scale * (to.scale / from.scale) ** t,
    tilt: (from.tilt ?? 0) + ((to.tilt ?? 0) - (from.tilt ?? 0)) * t,
  };
}

// The map is a sphere, so an oblique view needs no terrain mesh. Aim the sphere
// south of the subject and lower its center until the subject is back in place.
// The view flattens as it zooms out to the globe.
export function tiltView(view) {
  const tilt = (view.tilt ?? 0) * Math.min(1, Math.max(0, (view.scale - .45) / .5));
  return {
    ...view, tilt, lat: view.lat - tilt, y: view.y + view.radius * Math.sin(tilt * Math.PI / 180),
  };
}

// A tall, narrow screen shows more sky for the same tilt and less land for the
// same scale, so phones lean less, stay closer to the stop, and move in.
export function beatCamera(stop, beat, { width = Infinity, height = 0 } = {}) {
  const portrait = width < 690 && height > width;
  const aside = portrait ? .55 : 1;
  return {
    lon: stop.coords[0] + (beat.east ?? 0) * aside,
    lat: stop.coords[1] + (beat.north ?? 0) * aside,
    scale: beat.scale * (portrait ? 1.12 : 1),
    tilt: Math.min(beat.tilt ?? 0, portrait ? 54 : 90),
  };
}

export function establishLeg(points, destination, minimumScale) {
  const [lon, lat] = points[0];
  const [endLon, endLat] = points.at(-1);
  const extent = Math.max(...points.map(([x, y]) => Math.hypot(wrapLongitude(x - endLon) * .8, y - endLat)));
  return {
    lon: wrapLongitude(lon + wrapLongitude(endLon - lon) * .5),
    lat: (lat + endLat) / 2,
    scale: Math.max(minimumScale, destination.scale * Math.max(.51, .86 - extent * .043)),
    tilt: (destination.tilt ?? 0) * .6,
  };
}

export function cameraAt(origin, target, progress, establish) {
  if (progress <= 0) return origin;
  if (progress >= 1) return target;
  if (!establish) return interpolate(origin, target, progress);
  if (progress < .24) return interpolate(origin, establish, progress / .24);
  if (progress < .9) return interpolate(establish, target, (progress - .24) / .66);
  return target;
}

export function screenCenterAt(from, to, progress) {
  const t = cameraEase(progress);
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}
