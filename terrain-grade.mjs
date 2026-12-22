// Tints stay within 12 percent. Relief scales contrast in the shaded ETOPO land colors.
const neutral = {
  land: [1, 1, 1], sea: [1, 1, 1], sky: [1, 1, 1], relief: 1,
};

const moodOverrides = {
  warm: { land: [1.07, 1.025, .96], sky: [1.05, 1.025, .95] },
  taurus: { land: [1.045, 1.02, .96], sky: [1.05, 1, .96], relief: 1.28 },
  dust: { land: [1.08, 1.045, .96], sky: [1.1, 1.035, .94], relief: .94 },
  zagros: { land: [1.04, 1.015, .96], sky: [1.05, 1.02, .97], relief: 1.24 },
  ridges: { land: [.94, .98, 1.055], sky: [.95, 1, 1.065], relief: 1.27 },
  winter: { land: [.9, .96, 1.1], sky: [.93, 1.015, 1.1], relief: 1.31 },
  coast: { land: [.98, 1, 1.035], sea: [.95, 1.11, 1.09], sky: [.94, 1.06, 1.07] },
};
const grades = new Map(Object.entries(moodOverrides).map(([mood, grade]) => [mood, Object.freeze({ ...neutral, ...grade })]));

export function gradeForMood(mood) {
  return grades.get(mood) ?? neutral;
}
