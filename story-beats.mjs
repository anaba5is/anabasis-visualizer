// Shot settings are presentation choices. Tilt leans the view north, in degrees. Historical positions and citations
// still come from the stop and map records. A muster marks the reviews where
// Xenophon counts the army. Hold is the playback time at a stop in milliseconds,
// including the camera move, and is longer where there is a card or quote to read.
export const defaultHold = 5800;
const imperial = 'achaemenid-empire';
const thracian = 'odrysian-thrace';

export const storyBeats = {
  sardis: { context: ['Lydia'], polity: imperial, mood: 'warm', scale: 1.75, tilt: 22, east: 1.2, duration: 2400, hold: 7000 },
  tarsus: { context: ['Cilicia', 'Pyramus'], polity: imperial, mood: 'taurus', scale: 1.75, tilt: 32, east: -1.6, north: 0.8, duration: 2200 },
  thapsacus: { context: ['Euphrates', 'Syria'], polity: imperial, mood: 'warm', scale: 2.0, tilt: 20, east: -0.6, north: 0.5, duration: 1850 },
  cunaxa: { context: ['Babylonia', 'Euphrates'], muster: true, polity: imperial, mood: 'dust', scale: 1.5, tilt: 24, east: -0.6, north: 1.4, duration: 2350, hold: 7200 },
  'great-zab': { context: ['Tigris', 'Mesopotamia'], mood: 'zagros', scale: 1.7, tilt: 30, north: 0.2, east: 0.8, duration: 2400, hold: 8400 },
  mespila: { context: ['Tigris'], anchors: { Tigris: [43.21, 36.30] }, mood: 'dust', scale: 3.0, tilt: 40, north: 0.25, east: 0.2, duration: 1600 },
  'carduchian-mountains': { context: ['Tigris', 'Zagros Mountains'], mood: 'ridges', scale: 2.7, tilt: 52, north: 0.55, east: -0.1, duration: 1900 },
  'armenian-highlands': { context: ['Armenia'], mood: 'winter', scale: 2.15, tilt: 48, north: 0.5, east: 0.5, duration: 1950, hold: 8000 },
  'mount-theches': {
    context: [], mood: 'coast', scale: 1.9, tilt: 72, east: -1.5, nameBelow: true, duration: 2600, hold: 7600, north: 1.35,
    approach: { lon: 40.6, lat: 39.1, scale: 2.6, tilt: 40 },
  },
  trapezus: { context: ['Colchis'], mood: 'coast', scale: 3.3, tilt: 46, east: -0.1, duration: 2100, hold: 7000, north: 0.35 },
  cotyora: { context: ['Paphlagonia'], muster: true, mood: 'coast', scale: 2.3, tilt: 40, east: 0.7, north: 0.25, duration: 1750 },
  calpe: { context: ['Bithynia'], mood: 'coast', scale: 1.62, tilt: 34, east: 2.6, north: 0.2, duration: 2350 },
  byzantium: { context: ['Bosporus', 'Sea of Marmara'], anchors: { Bosporus: [29.04, 41.06] }, mood: 'coast', scale: 3.2, tilt: 36, east: 0.25, north: 0.05, duration: 1650, hold: 9700 },
  salmydessus: { context: ['Thrace'], polity: thracian, mood: 'ridges', scale: 2.2, tilt: 30, east: 0.5, north: -0.1, duration: 1700 },
  pergamum: { context: ['Hellespont', 'Sardis'], mood: 'warm', scale: 1.7, east: 0.6, tilt: 22, north: 0.5, duration: 2150, hold: 7200 },
};
