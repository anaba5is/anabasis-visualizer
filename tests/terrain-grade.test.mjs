import assert from 'node:assert/strict';
import test from 'node:test';
import { gradeForMood } from '../terrain-grade.mjs';
import { storyBeats } from '../story-beats.mjs';

test('terrain grades remain restrained and exploration retains neutral rendering', () => {
  assert.deepEqual(gradeForMood().land, [1, 1, 1]);
  assert.deepEqual(gradeForMood().sea, [1, 1, 1]);
  assert.equal(gradeForMood().relief, 1);
  assert.equal(gradeForMood('winter'), gradeForMood('winter'));
  for (const { mood } of Object.values(storyBeats)) {
    const { land, sea, sky } = gradeForMood(mood);
    assert.ok([...land, ...sea, ...sky].every(channel => channel >= .88 && channel <= 1.12));
  }
});

test('the mountain beats increase relief and the coast brightens the sea', () => {
  for (const id of ['tarsus', 'great-zab', 'armenian-highlands']) {
    const grade = gradeForMood(storyBeats[id].mood);
    assert.ok(grade.relief > 1.2);
  }
  assert.ok(gradeForMood(storyBeats['mount-theches'].mood).sea[1] > 1);
});
