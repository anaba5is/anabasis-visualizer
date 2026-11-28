import assert from 'node:assert/strict';
import test from 'node:test';
import { campaignAdministration } from '../campaign-administration.mjs';
import { administrations } from '../historical-data.mjs';
import { stops } from '../story.mjs';

test('the campaign register and administrative map anchors share one source-backed catalogue', () => {
  const ids = campaignAdministration.map(entry => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(administrations.filter(entry => ids.includes(entry.id)), campaignAdministration);
  for (const { id, kind, name, coords: [lon, lat], office, citation, source, stopId } of campaignAdministration) {
    assert(name && office && citation, id);
    assert(['province', 'seat'].includes(kind), id);
    assert(lon >= 20 && lon <= 52 && lat >= 25 && lat <= 47, id);
    assert.equal(new URL(source).protocol, 'https:', id);
    if (stopId) assert(stops.some(stop => stop.id === stopId), id);
  }
});
