import { worldPolityGeometry, worldPolitySource } from './assets/world-polity-geometry.mjs';
import { asiaPolities, asiaSites } from './world-context-asia.mjs';
import { westPolities, westSites } from './world-context-west.mjs';
import { americanAndOceanianSites } from './world-sites.mjs';
import { politicalRegions } from './historical-data.mjs?v=people-atlas';
import { regionalContext } from './regional-context.mjs?v=people-atlas';

const selectedPolities = { ...westPolities, ...asiaPolities };
const fills = ['#aa615f', '#577f93', '#aa8545', '#6e905e', '#8c71a7', '#ac783c', '#548c81'];

// The source archive is broader than this public layer. Keep only records
// reviewed for this year, and keep the early Roman Republic as a point at Rome.
export const worldRegions = worldPolityGeometry.flatMap((geometry, i) => {
  const entry = selectedPolities[geometry.sourceName];
  if (!entry || geometry.sourceName === 'Roman Republic') return [];
  const fillColor = entry.color ?? fills[i % fills.length];
  return [{
    ...geometry,
    ...entry,
    id: 'territory-' + geometry.id,
    kind: 'territory',
    color: '#192e32',
    fillColor,
    fillOpacity: .38,
    worldFillOpacity: .45,
    overview: geometry.areaKm2 >= 50000,
    source: entry.source ?? worldPolitySource.release,
    geometrySource: worldPolitySource.release,
  }];
});

export const worldSiteRecords = [...westSites, ...asiaSites, ...americanAndOceanianSites];

const expeditionPolities = politicalRegions.map(region => ({
  ...region,
  kind: 'territory',
  group: region.id === 'achaemenid-empire' ? 'west-asia' : 'europe',
}));
const catalogue = new Map([...expeditionPolities, ...worldRegions, ...worldSiteRecords].map(entry => [entry.id, entry]));
for (const entry of regionalContext) catalogue.set(entry.id, { ...catalogue.get(entry.id), ...entry });
export const worldCatalogueRecords = [...catalogue.values()];

const regionalIds = new Set(regionalContext.map(entry => entry.id));
const overviewPlaces = new Set(['athens', 'sparta']);
const routePlaces = {
  'sardis-lydia': 'sardis', 'tarsus-cilicia': 'tarsus', 'byzantium-straits': 'byzantium',
  'thapsacus-euphrates': 'thapsacus', 'upper-tigris-assyria': 'mespila',
  'carduchian-country': 'carduchian-mountains', 'armenian-uplands': 'armenian-highlands',
};
const administrativeSites = new Set(['miletus-ionia', 'sardis-lydia', 'tarsus-cilicia']);
export const worldMapSites = [
  ...worldSiteRecords.filter(entry => !regionalIds.has(entry.id)),
  ...regionalContext.filter(entry => entry.kind !== 'territory').map(entry => ({
    ...entry,
    regional: true,
    overview: overviewPlaces.has(entry.id),
    stopId: routePlaces[entry.id],
    replacesAdministration: administrativeSites.has(entry.id),
    minScale: overviewPlaces.has(entry.id) ? .33 : entry.group === 'aegean' ? .88 : .61,
  })),
];
