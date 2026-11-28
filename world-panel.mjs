import { readAtlasLocation, writeAtlasLocation } from './atlas-location.mjs';
import { politicalRegions } from './historical-data.mjs';
import { stops } from './story.mjs';
import { renderWorldIndex } from './world-index.mjs?v=atlas-controls';
import { worldViews } from './world-sites.mjs';

export function connectWorldPanel({ onLayerReady, onFocus, onDismiss, onReturn, onStop }) {
  const picker = document.querySelector('#world-view');
  const search = document.querySelector('#world-search');
  const index = document.querySelector('#world-index');
  const panel = document.querySelector('#world-focus-card');
  const title = panel.querySelector('h2');
  const note = panel.querySelector('p');
  const source = panel.querySelector('a');
  const entriesById = new Map();
  const expedition = stops.map(({ id, name, region }, stopIndex) => ({
    id, name, region, stopIndex, group: 'expedition', kind: 'stop',
  }));
  let opener;

  function activate(entry, type, { updateHash = true, recenter = true, trigger } = {}) {
    opener = trigger;
    const outline = entry.kind === 'territory';
    const zoom = type === 'world' ? entry.scale : outline && entry.areaKm2 < 35000 ? 1.25 : .55;
    title.textContent = entry.name;
    note.textContent = entry.note ?? 'Explore the historical layer around 401 BCE.';
    source.hidden = !entry.source;
    if (entry.source) source.href = entry.source;
    panel.hidden = false;
    onFocus(entry, zoom, { recenter });
    if (updateHash) history.replaceState(null, '', writeAtlasLocation(type, entry.id));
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

  panel.querySelector('#world-return').addEventListener('click', onReturn);
  panel.querySelector('#close-world-detail').addEventListener('click', () => onDismiss(opener));
  const copyBtn = panel.querySelector('#world-copy-link');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard?.writeText(location.href);
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 1500);
    } catch {
      copyBtn.textContent = 'Copy link';
    }
  });

  import('./world-history.mjs').then(({ worldRegions, worldSiteRecords }) => {
    const expeditionPolities = politicalRegions.map(region => ({
      ...region,
      kind: 'territory',
      group: region.id === 'achaemenid-empire' ? 'west-asia' : 'europe',
    }));
    const entries = [...expeditionPolities, ...worldRegions, ...worldSiteRecords];
    for (const entry of entries) entriesById.set(entry.id, entry);
    renderWorldIndex(index, search, [...expedition, ...entries], (entry, trigger) => {
      if (entry.kind === 'stop') onStop(entry.stopIndex, trigger);
      else activate(entry, 'place', { trigger });
    });
    onLayerReady(worldRegions, worldSiteRecords);
    if (readAtlasLocation(location.hash)?.type === 'place') syncFromHash();
  }).catch(error => {
    index.textContent = 'World geography could not load. Reload to try again.';
    console.error('World geography could not load', error);
  });

  if (readAtlasLocation(location.hash)?.type === 'world') syncFromHash();
  return {
    syncFromHash,
    hide: () => { panel.hidden = true; },
    selectById(id, options) {
      const entry = entriesById.get(id);
      if (entry) activate(entry, 'place', options);
    },
  };
}
