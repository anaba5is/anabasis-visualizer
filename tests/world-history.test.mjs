import assert from 'node:assert/strict';
import test from 'node:test';
import { worldPolitySource } from '../assets/world-polity-geometry.mjs';
import { worldCatalogueRecords, worldMapSites, worldRegions, worldSiteRecords } from '../world-history.mjs';
import { worldViews } from '../world-sites.mjs';
import { regionalContext } from '../regional-context.mjs';
import { figures } from '../expedition-figures.mjs';
import { stops } from '../story.mjs';

test('world outlines are reviewed dated records with usable rings', () => {
  const year = worldPolitySource.year;
  assert.equal(year, -401);
  assert(worldRegions.length >= 12);
  for (const region of worldRegions) {
    assert(region.fromYear <= year && region.toYear >= year, region.name);
    assert.equal(region.kind, 'territory');
    for (const ring of region.rings) {
      assert(ring.length >= 4, region.name);
      assert.deepEqual(ring[0], ring.at(-1), region.name);
    }
  }
});

test('disputed or late source outlines are excluded from the shaded layer', () => {
  const outlines = new Set(worldRegions.map(region => region.sourceName));
  for (const name of ['Roman Republic', 'Xu', 'Yuezhi', 'Magadha - Shaishunaga Dynasty', 'Zapotec Civilization']) {
    assert(!outlines.has(name), name);
  }

  const sites = new Set(worldSiteRecords.map(site => site.id));
  for (const id of ['rome', 'monte-alban', 'budj-bim', 'taxila-gandhara', 'anuradhapura']) assert(sites.has(id), id);
});

test('all mapped catalogue records link to sources and a browsable geographic region', () => {
  const groups = new Set(worldViews.map(view => view.id));
  const records = worldCatalogueRecords;
  assert.equal(new Set(records.map(record => record.id)).size, records.length);
  for (const entry of records) {
    const [longitude, latitude] = entry.coords;
    assert(groups.has(entry.group), entry.name);
    assert(Number.isFinite(longitude) && Math.abs(longitude) <= 180, entry.name);
    assert(Number.isFinite(latitude) && Math.abs(latitude) <= 90, entry.name);
    assert.equal(new URL(entry.source).protocol, 'https:', entry.name);
    assert(entry.note.length > 0, entry.name);
  }
  for (const group of groups) assert(records.some(entry => entry.group === group), group);
});

test('regional chapters preserve shapes, distinguish sites and connect to the expedition', () => {
  const byId = new Map(worldCatalogueRecords.map(place => [place.id, place]));
  const stopIds = new Set(stops.map(stop => stop.id));
  const mapIds = worldMapSites.map(site => site.id);
  const coveredStops = new Set(regionalContext.flatMap(place => place.relatedStops ?? []));
  assert.deepEqual(coveredStops, stopIds);
  const connectedPeople = new Set(regionalContext.flatMap(place => place.relatedPeople ?? []));
  for (const [id, person] of Object.entries(figures)) {
    if (person.contextOnly) assert(connectedPeople.has(id), id);
  }
  assert.equal(new Set(mapIds).size, mapIds.length);
  for (const place of regionalContext) {
    const entry = byId.get(place.id);
    assert.deepEqual(entry.chronology.map(note => note.label), [
      'Before the expedition', 'Around 401–399 BCE', 'What followed',
    ], place.name);
    for (const note of entry.chronology) {
      assert(note.text && note.citation, place.name);
      assert.equal(new URL(note.source).protocol, 'https:', place.name);
    }
    for (const id of place.relatedPeople ?? []) assert(figures[id], id);
    for (const id of place.relatedStops ?? []) assert(stopIds.has(id), id);
    for (const id of place.relatedPlaces ?? []) assert(byId.get(id)?.chronology, id);
    if (place.kind === 'territory') {
      assert(entry.rings.length > 0, place.name);
      assert(!mapIds.includes(place.id), place.name);
    } else assert(mapIds.includes(place.id), place.name);
  }
});
