import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { figures, figureProfiles, stopFigures } from '../expedition-figures.mjs';

test('every person has a sourced profile reachable from a stop and a credited local gallery', () => {
  assert.deepEqual(Object.keys(figureProfiles).sort(), Object.keys(figures).sort());
  const appeared = new Set(Object.values(stopFigures).flat());
  for (const [id, person] of Object.entries(figures)) {
    const profile = figureProfiles[id];
    assert(appeared.has(id), id);
    assert(profile.heading && profile.context && profile.reading.length, id);
    for (const source of profile.reading) {
      assert(source.description, id);
      assert.equal(new URL(source.url).protocol, 'https:', id);
    }

    const objects = [person, ...profile.objects];
    const distinctImages = new Set(objects.map(object => object.image));
    assert(objects.length >= 2, id);
    assert.equal(distinctImages.size, objects.length, id);
    for (const object of objects) {
      assert(object.alt && object.imageKind && object.objectDate && object.imageNote && object.credit && object.licenseName, id);
      assert(existsSync(new URL('../assets/' + object.image, import.meta.url)), id);
      assert.equal(new URL(object.imageSource).protocol, 'https:', id);
      assert.equal(new URL(object.licenseUrl).protocol, 'https:', id);
    }
  }
});
