import { worldViews } from './world-sites.mjs';

const kinds = {
  stop: 'Expedition stop',
  territory: 'Approximate territory',
  polity: 'Political center',
  site: 'Archaeological site',
  community: 'Community or cultural region',
};

function node(tag, text) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
}

function searchable(text) {
  return text.toLowerCase().normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[’'ʻʼ]/g, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
    .trim();
}

function placeRow(entry, onLocate) {
  const isStop = entry.kind === 'stop';
  const row = node('li');
  const heading = node('h3', entry.name);
  const kind = node('p', isStop && entry.region ? `${kinds.stop} · ${entry.region}` : kinds[entry.kind]);
  kind.className = 'world-entry-kind';
  const locate = node('button', isStop ? 'Go to stop' : 'Show on globe');
  locate.type = 'button';
  locate.setAttribute('aria-label', isStop ? `Go to ${entry.name} on the expedition` : `Show ${entry.name} on the globe`);
  locate.addEventListener('click', () => onLocate(entry, locate));
  const actions = node('div');
  actions.className = 'world-entry-actions';
  actions.append(locate);
  if (entry.source) {
    const citation = node('a', 'Source');
    citation.href = entry.source;
    citation.setAttribute('aria-label', `Source for ${entry.name}`);
    actions.append(citation);
  }
  row.append(heading, kind);
  if (entry.note) row.append(node('p', entry.note));
  row.append(actions);
  return row;
}

export function renderWorldIndex(container, search, entries, onLocate) {
  const sections = node('div');
  const places = [];
  for (const view of [{ id: 'expedition', name: 'Expedition stops' }, ...worldViews]) {
    const matches = entries.filter(entry => entry.group === view.id);
    if (view.id !== 'expedition') matches.sort((a, b) => a.name.localeCompare(b.name));
    if (!matches.length) continue;
    const details = node('details');
    details.append(node('summary', view.name));
    const list = node('ul');
    for (const entry of matches) {
      places.push({
        entry,
        name: searchable(entry.name),
        keywords: searchable(`${entry.name} ${entry.shortLabel ?? ''} ${entry.id} ${entry.region ?? ''} ${view.name}`),
      });
      list.append(placeRow(entry, onLocate));
    }
    details.append(list);
    sections.append(details);
  }

  const status = node('p');
  status.className = 'world-search-status';
  status.setAttribute('role', 'status');
  const results = node('ul');
  results.className = 'world-search-results';
  container.replaceChildren(status, sections, results);

  function update() {
    const query = searchable(search.value);
    sections.hidden = Boolean(query);
    results.hidden = !query;
    if (!query) {
      status.textContent = '';
      results.replaceChildren();
      return;
    }

    const words = query.split(' ');
    const matches = places.filter(({ keywords }) => words.every(word => keywords.includes(word)));
    const rank = ({ name }) => name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
    matches.sort((a, b) => rank(a) - rank(b) || a.entry.name.localeCompare(b.entry.name));
    status.textContent = matches.length
      ? `${matches.length} ${matches.length === 1 ? 'place' : 'places'} found.`
      : 'No places found. Try another name or region.';
    results.replaceChildren(...matches.map(({ entry }) => placeRow(entry, onLocate)));
  }

  search.addEventListener('input', update);
  update();
}
