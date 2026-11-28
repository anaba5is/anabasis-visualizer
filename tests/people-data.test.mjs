import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { figures, figureProfiles, stopFigures } from '../expedition-figures.mjs';
import { figureContext } from '../figure-context.mjs';
import { readAtlasLocation, writeAtlasLocation } from '../atlas-location.mjs';

test('every person has sourced artwork and context figures stay separate from scene casts', () => {
  assert.deepEqual(Object.keys(figureProfiles).sort(), Object.keys(figures).sort());
  const appeared = new Set(Object.values(stopFigures).flat());
  for (const [id, person] of Object.entries(figures)) {
    const profile = figureProfiles[id];
    assert.equal(appeared.has(id), !person.contextOnly, id);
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

test('all person bookmarks resolve to sourced profiles and qualified map associations', () => {
  assert.deepEqual(Object.keys(figureContext).sort(), Object.keys(figures).sort());
  for (const [id, context] of Object.entries(figureContext)) {
    const { location, sections } = context;
    const [lon, lat] = location.coords;
    assert.deepEqual(readAtlasLocation(writeAtlasLocation('person', id)), { type: 'person', id });
    assert(context.status && context.affiliation && context.imageType, id);
    assert(location.name && location.kind && location.note, id);
    assert(Number.isFinite(lon) && Math.abs(lon) <= 180, id);
    assert(Number.isFinite(lat) && Math.abs(lat) <= 90, id);
    assert.equal(sections.length, 3, id);
    assert(location.sources.length > 0, id);
    for (const section of sections) assert(section.heading && section.text && section.sources.length, id);
    for (const source of [...location.sources, ...sections.flatMap(section => section.sources)]) {
      assert(source.label, id);
      assert.equal(new URL(source.url).protocol, 'https:', id);
    }
  }
});
