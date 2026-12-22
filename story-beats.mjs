// Shot settings are presentation choices. Tilt leans the view north, in degrees. Historical positions and citations
// still come from the stop and map records. A muster marks the reviews where
// Xenophon counts the army. Hold is the playback time at a stop in milliseconds,
// including the camera move, and is longer where there is a card or quote to read.
export const defaultHold = 5800;
const imperial = 'achaemenid-empire';
const thracian = 'odrysian-thrace';

export const storyBeats = {
  sardis: { context: ['Lydia'], polity: imperial, mood: 'warm', scale: 1.51, tilt: 18, duration: 2400, hold: 7000 },
  tarsus: { context: ['Cilicia', 'Pyramus'], polity: imperial, mood: 'taurus', scale: 1.6, tilt: 32, duration: 2200 },
  thapsacus: { context: ['Euphrates', 'Syria'], polity: imperial, mood: 'warm', scale: 1.6, tilt: 20, duration: 1850 },
  cunaxa: { context: ['Babylonia', 'Euphrates'], muster: true, polity: imperial, mood: 'dust', scale: 1.33, tilt: 24, duration: 2350, hold: 7200 },
  'great-zab': { context: ['Tigris', 'Mesopotamia'], mood: 'zagros', scale: 1.45, tilt: 30, duration: 2400, hold: 8400 },
  mespila: { context: ['Tigris'], anchors: { Tigris: [43.21, 36.30] }, mood: 'dust', scale: 2.7, tilt: 34, duration: 1600 },
  'carduchian-mountains': { context: ['Tigris', 'Zagros Mountains'], mood: 'ridges', scale: 1.83, tilt: 44, duration: 1900 },
  'armenian-highlands': { context: ['Armenia'], mood: 'winter', scale: 1.45, tilt: 40, duration: 1950, hold: 8000 },
  'mount-theches': {
    context: [], mood: 'coast', scale: 1.62, tilt: 70, duration: 2600, hold: 7600, north: 1.7,
    approach: { lon: 40.6, lat: 39.1, scale: 2.6, tilt: 40 },
  },
  trapezus: { context: ['Colchis'], mood: 'coast', scale: 2.72, tilt: 38, duration: 2100, hold: 7000, north: .08 },
  cotyora: { context: ['Paphlagonia'], muster: true, mood: 'coast', scale: 1.62, tilt: 32, duration: 1750 },
  calpe: { context: ['Bithynia'], mood: 'coast', scale: 1.38, tilt: 26, duration: 2350 },
  byzantium: { context: ['Bosporus', 'Sea of Marmara'], anchors: { Bosporus: [29.04, 41.06] }, mood: 'coast', scale: 2.5, tilt: 28, duration: 1650, hold: 9400 },
  salmydessus: { context: ['Thrace'], polity: thracian, mood: 'ridges', scale: 1.44, tilt: 24, duration: 1700 },
  pergamum: { context: ['Hellespont', 'Sardis'], mood: 'warm', scale: 1.32, east: .35, tilt: 18, duration: 2150, hold: 7200 },
};
