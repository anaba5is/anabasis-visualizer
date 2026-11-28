import { readAtlasLocation, writeAtlasLocation } from './atlas-location.mjs?v=people-atlas';
import { stops } from './story.mjs';
import { figures } from './expedition-figures.mjs?v=people-atlas';
import { regionalContext } from './regional-context.mjs?v=people-atlas';
import { worldViews } from './world-sites.mjs?v=people-atlas';
import { html, link } from './dom.mjs';

const regionalById = new Map(regionalContext.map(entry => [entry.id, entry]));
const stopById = new Map(stops.map((stop, index) => [stop.id, { ...stop, index }]));
const placeTypes = {
  territory: 'Political territory',
  polity: 'Political center',
  site: 'Archaeological site',
  community: 'Community or cultural region',
};

export function connectWorldPanel({ onLayerReady, onFocus, onDismiss, onStop, onPerson }) {
  const picker = document.querySelector('#world-view');
  const panel = document.querySelector('#world-focus-card');
  const title = panel.querySelector('h2');
  const category = panel.querySelector('.world-card-category');
  const note = panel.querySelector('.world-card-lede');
  const source = panel.querySelector('.world-card-source');
  const context = panel.querySelector('#world-context');
  const entriesById = new Map(regionalById);
  let opener;

  function actionGroup(label, links) {
    if (!links.length) return;
    const section = html('section', 'world-context-related');
    const items = html('ul', 'world-entry-actions');
    items.setAttribute('role', 'list');
    for (const [name, action] of links) {
      const item = html('li');
      const button = html('button', 'world-context-link');
      button.type = 'button';
      const arrow = html('span', '', '›');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(html('span', '', name), arrow);
      button.addEventListener('click', () => action(button));
      item.append(button);
      items.append(item);
    }
    section.append(html('h3', '', label), items);
    return section;
  }

  function renderContext(entry) {
    const detail = Boolean(entry.chronology?.length);
    panel.classList.toggle('has-chronology', detail);
    context.hidden = !detail;
    context.replaceChildren();
    if (!detail) return;
    const timeline = html('ol', 'world-context-timeline');
    timeline.setAttribute('aria-label', 'Chronology');
    timeline.setAttribute('role', 'list');
    for (const [index, item] of entry.chronology.entries()) {
      const phase = html('li', 'world-context-phase');
      if (index === 1) phase.classList.add('is-expedition');
      phase.append(html('h3', '', item.label), html('p', '', item.text), link(item.citation, item.source, 'world-context-citation'));
      timeline.append(phase);
    }
    context.append(timeline);
    if (entry.locationNote) {
      const location = html('dl', 'world-context-location');
      location.append(html('dt', '', 'On the map'), html('dd', '', entry.locationNote));
      context.append(location);
    }
    if (!source.hidden) context.append(source);
    const related = [
      actionGroup('People', (entry.relatedPeople ?? []).map(id => [figures[id].name, trigger => onPerson(id, trigger)])),
      actionGroup('Related places', (entry.relatedPlaces ?? []).map(id => [regionalById.get(id).name, trigger => {
        activate(entriesById.get(id), 'place', { trigger: opener ?? trigger });
      }])),
      actionGroup('Along the expedition', (entry.relatedStops ?? []).map(id => {
        const stop = stopById.get(id);
        return [stop.name, trigger => onStop(stop.index, trigger)];
      })),
    ];
    context.append(...related.filter(Boolean));
  }

  function activate(entry, type, { updateHash = true, recenter = true, trigger } = {}) {
    opener = trigger;
    const outline = entry.kind === 'territory';
    const zoom = type === 'world' ? entry.scale
      : entry.chronology ? (outline ? .8 : 1.21)
        : outline && entry.areaKm2 < 35000 ? 1.25 : .55;
    title.textContent = entry.name;
    note.textContent = entry.note ?? 'Explore the historical layer around 401 BCE.';
    category.textContent = type === 'world' ? 'Regional view' : placeTypes[entry.kind] ?? '';
    category.hidden = !category.textContent;
    note.after(source);
    source.hidden = !entry.source || Boolean(entry.chronology?.some(item => item.source === entry.source));
    if (entry.source) {
      source.href = entry.source;
      source.textContent = entry.sourceLabel ?? 'Source';
    }
    renderContext(entry);
    panel.hidden = false;
    onFocus(entry, zoom, { recenter, trigger });
    if (updateHash) history.replaceState(null, '', writeAtlasLocation(type, entry.id));
    panel.scrollTop = 0;
    if (trigger || recenter) title.focus({ preventScroll: true });
  }

  function syncFromHash() {
    const target = readAtlasLocation(location.hash);
    if (target?.type === 'world') {
      const view = worldViews.find(item => item.id === target.id);
      if (view) activate(view, 'world', { updateHash: false });
    }
    if (target?.type === 'place') {
      const entry = entriesById.get(target.id);
      if (entry) activate(entry, 'place', { updateHash: false });
    }
  }

  for (const view of worldViews) {
    const option = document.createElement('option');
    option.textContent = view.name;
    option.value = view.id;
    picker.append(option);
  }
  picker.addEventListener('change', () => {
    const view = worldViews.find(item => item.id === picker.value);
    if (!view) return;
    picker.value = '';
    activate(view, 'world', { trigger: picker });
  });

  panel.querySelector('#close-world-detail').addEventListener('click', () => onDismiss(opener));

  import('./world-history.mjs?v=people-atlas').then(({ worldRegions, worldCatalogueRecords, worldMapSites }) => {
    for (const entry of worldCatalogueRecords) entriesById.set(entry.id, entry);
    onLayerReady(worldRegions, worldMapSites);
    if (readAtlasLocation(location.hash)?.type === 'place') syncFromHash();
  }).catch(error => {
    console.error('World geography could not load', error);
  });

  if (readAtlasLocation(location.hash)?.type === 'world') syncFromHash();
  return {
    syncFromHash,
    hide: () => { panel.hidden = true; },
    opener: () => opener,
    selectById(id, options) {
      const entry = entriesById.get(id);
      if (entry) activate(entry, 'place', options);
      return Boolean(entry);
    },
    selectViewById(id, options) {
      const entry = worldViews.find(view => view.id === id);
      if (entry) activate(entry, 'world', options);
      return Boolean(entry);
    },
  };
}
