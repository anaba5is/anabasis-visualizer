import { journeyChapters, stops } from './story.mjs';
import { scenes } from './scenes.mjs';
import { html, link } from './dom.mjs';
import { expeditionContext, sceneContext } from './scene-context.mjs';
import { stopCircumstances } from './expedition-context.mjs';
import { placeAndBook, formatStopDate } from './journey-format.mjs';
import { primaryQuotes, stopMetrics } from './expedition-metrics.mjs';
import { figures, stopFigures } from './expedition-figures.mjs?v=people-atlas';
import { regionalContext } from './regional-context.mjs?v=people-atlas';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_ELEVATION = 2300;
const scenePlaceFocus = {
  sardis: 'sardis-lydia', tarsus: 'tarsus-cilicia', thapsacus: 'thapsacus-euphrates',
  cunaxa: 'achaemenid-empire', 'great-zab': 'achaemenid-empire', mespila: 'upper-tigris-assyria',
  'carduchian-mountains': 'carduchian-country', 'armenian-highlands': 'armenian-uplands',
  'mount-theches': 'colchis', trapezus: 'sinope', cotyora: 'paphlagonia', calpe: 'heraclea',
  byzantium: 'byzantium-straits', salmydessus: 'thracian-coast', pergamum: 'ionia',
};

function scenePlaceLinks(stopId, openPlace) {
  const places = regionalContext.filter(place => place.relatedStops?.includes(stopId));
  if (!openPlace || !places.length) return null;
  const primary = places.find(place => place.id === scenePlaceFocus[stopId]);
  const ordered = [primary, ...places.filter(place => place !== primary)].filter(Boolean);
  const nav = html('nav', 'reader-place-context');
  nav.setAttribute('aria-label', 'Related places');
  nav.append(html('h3', '', 'Related places'));
  const actions = html('div', 'reader-place-links');
  for (const place of ordered.slice(0, 3)) {
    const control = html('button', '', place.name);
    control.type = 'button';
    control.dataset.placeHistory = place.id;
    control.addEventListener('click', () => openPlace(place.id, control));
    actions.append(control);
  }
  nav.append(actions);
  return nav;
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
  if (text) node.textContent = text;
  return node;
}

function noteSummary(label, preview) {
  const summary = html('summary', 'reader-note-summary');
  const caret = html('span', 'reader-note-caret');
  caret.setAttribute('aria-hidden', 'true');
  summary.append(caret, html('span', '', label));
  if (preview) summary.append(html('span', 'reader-note-preview', preview));
  return summary;
}

function passageNotes(stop, scene) {
  const notes = html('details', 'stop-notes');
  const citation = html('p', 'text-citation', `Xenophon, Anabasis ${stop.book}`);
  const chapters = new Set([...stop.book.matchAll(/\b([1-7])\.(\d+)\.\d+/g)]
    .map(([, book, chapter]) => `${book}.${chapter}`));
  const links = html('div', 'passage-links');
  for (const reference of chapters) {
    const [book, chapter] = reference.split('.');
    const url = stop.source.replace(/Book_\d+\/Chapter_\d+$/, `Book_${book}/Chapter_${chapter}`);
    links.append(link(`Read ${reference}`, url));
  }
  const credit = html('p', 'image-credit', 'Image ');
  credit.append(link(scene.credit, scene.source));
  if (scene.licenseUrl) credit.append(' · ', link(scene.licenseName, scene.licenseUrl));
  if (scene.objectSource) credit.append(' · ', link('Museum catalogue', scene.objectSource));
  if (stop.locationSource) links.append(link('Location study', stop.locationSource));
  if (stop.dateSource) links.append(link('Seasonal dating', stop.dateSource));
  notes.append(
    noteSummary('Passages & image credit', `${stop.certainty} location`),
    citation,
    links,
    credit,
  );
  return notes;
}

function contextNote({ title, text, source, sourceLabel }) {
  const note = html('section', 'reader-context');
  note.append(html('h3', '', title), html('p', '', text), link(sourceLabel, source));
  return note;
}

function circumstancesNote({ title, text, source, sourceLabel }, open) {
  const note = html('details', 'reader-circumstances');
  note.open = open;
  const summary = html('summary', 'circumstances-summary');
  const heading = html('span', 'circumstances-heading');
  heading.append(
    html('span', 'circumstances-label', 'Conditions on the ground'),
    html('span', 'circumstances-title', title),
  );
  const caret = html('span', 'circumstances-caret');
  caret.setAttribute('aria-hidden', 'true');
  summary.append(heading, caret);
  const body = html('div', 'circumstances-copy');
  body.append(html('p', '', text), link(sourceLabel, source));
  note.append(summary, body);
  return note;
}

function buildElevationCard(activeIndex, select) {
  const stop = stops[activeIndex];
  const metrics = stopMetrics[stop.id];
  if (!metrics) return null;

  const card = html('div', 'reader-telemetry');
  const pills = html('div', 'telemetry-pills');
  pills.append(
    html('span', 'telemetry-pill', metrics.terrain),
    html('span', 'telemetry-pill', metrics.plottedKm ? `~${metrics.plottedKm.toLocaleString('en-US')} km plotted` : 'Start of march'),
  );
  if (metrics.muster) {
    pills.append(html('span', 'telemetry-pill telemetry-muster', `${metrics.muster} (${metrics.musterCite})`));
  }

  const width = 280;
  const top = 7;
  const bottom = 39;
  const left = 10;
  const right = width - 10;
  const coords = stops.map((item, idx) => {
    const elev = stopMetrics[item.id]?.elevationM ?? 0;
    const x = left + (right - left) * (idx / (stops.length - 1));
    const y = bottom - (bottom - top) * (elev / MAX_ELEVATION);
    return { x, y, item, idx, elev };
  });

  const chart = svgEl('svg', {
    class: 'elevation-chart',
    viewBox: `0 0 ${width} 46`,
    role: 'img',
    'aria-label': `Expedition elevation profile. Current stop: ${stop.name}, ${metrics.terrain}.`,
  });
  const lineD = coords.map((pt, idx) => `${idx ? 'L' : 'M'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join('');
  const areaD = `${lineD}L${right} ${bottom}L${left} ${bottom}Z`;
  const activeX = coords[activeIndex].x.toFixed(1);

  chart.append(
    svgEl('line', { class: 'elev-sea-line', x1: left, y1: bottom, x2: right, y2: bottom }),
    svgEl('path', { class: 'elev-area', d: areaD }),
    svgEl('path', { class: 'elev-line', d: lineD }),
    svgEl('line', { class: 'elev-cursor', x1: activeX, y1: top - 2, x2: activeX, y2: bottom }),
  );

  for (const pt of coords) {
    const current = pt.idx === activeIndex;
    const dot = svgEl('circle', {
      class: current ? 'elev-dot is-current' : 'elev-dot',
      cx: pt.x.toFixed(1),
      cy: pt.y.toFixed(1),
      r: current ? '3.6' : '2.1',
    });
    dot.append(svgEl('title', {}, `${pt.item.name}: ${stopMetrics[pt.item.id]?.terrain ?? ''}`));
    dot.addEventListener('click', () => select(pt.idx));
    chart.append(dot);
  }

  const labels = html('div', 'elev-axis');
  labels.setAttribute('aria-hidden', 'true');
  labels.append(
    html('span', '', 'Sardis'),
    html('span', '', 'Peak ~2,200 m (Theches)'),
    html('span', '', 'Pergamum'),
  );

  card.append(pills, chart, labels);
  return card;
}

function buildFiguresSection(stopId, openPeople) {
  const cast = stopFigures[stopId];
  if (!cast?.length || !openPeople) return null;

  const section = html('section', 'reader-figures');
  const header = html('div', 'reader-cast-header');
  const browse = html('button', 'reader-cast-link', 'Browse people');
  browse.type = 'button';
  browse.setAttribute('aria-haspopup', 'dialog');
  browse.addEventListener('click', event => openPeople({
    trigger: browse,
    inScene: true,
    focusSearch: event.pointerType !== 'touch',
  }));
  header.append(html('h3', 'figures-heading', 'In this scene'), browse);

  const strip = html('div', 'figure-strip');
  for (const id of cast) {
    const person = figures[id];
    if (!person) continue;
    const button = html('button', 'figure-card');
    button.type = 'button';
    button.dataset.person = id;
    button.setAttribute('aria-controls', 'person-profile');
    const frame = html('span', 'figure-thumb');
    frame.dataset.surface = person.surface ?? (person.mount ? 'mount' : 'bleed');
    if (person.mount) frame.style.setProperty('--portrait-mount', person.mount);
    const thumb = html('img', person.contain ? 'is-contain' : '');
    thumb.src = `./assets/${person.image}`;
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.decoding = 'async';
    if (person.crop) thumb.style.objectPosition = person.crop;
    frame.append(thumb);

    const caption = html('span', 'figure-card-meta');
    caption.append(html('span', 'figure-card-name', person.shortName ?? person.name),
      html('span', 'figure-card-origin', person.origin));
    button.append(frame, caption);
    button.addEventListener('click', () => openPeople({ trigger: button, personId: id, inScene: true }));
    strip.append(button);
  }
  section.append(header, strip);
  return section;
}

export function createSceneReader(dialog, {
  index, select, pause, fallbackFocus, onLayout, openPeople, openRouteDebate, openPlace,
}) {
  const readerFigure = dialog.querySelector('figure');
  const readerImage = dialog.querySelector('img');
  const readerCaption = dialog.querySelector('figcaption');
  const readerRegion = dialog.querySelector('#scene-viewer-region');
  const readerTitle = dialog.querySelector('h2');
  const readerLead = dialog.querySelector('#scene-viewer-lead');
  const readerCopy = dialog.querySelector('#scene-viewer-copy');
  const readerPrevious = dialog.querySelector('#reader-previous');
  const readerNext = dialog.querySelector('#reader-next');
  const readerExpand = dialog.querySelector('#reader-expand');
  const [expandIcon, collapseIcon] = readerExpand.querySelectorAll('svg');
  const desktop = matchMedia('(min-width: 52.01rem) and (min-height: 30.01rem), (min-width: 70.01rem)');
  let opener;
  let restoreOnClose = true;
  let renderedIndex;
  let pressedBackdrop = false;
  readerTitle.tabIndex = -1;

  function syncExpandButton() {
    const isSheet = dialog.dataset.presentation === 'sheet';
    readerExpand.hidden = !isSheet;
    const expanded = dialog.dataset.expanded === 'true';
    const label = expanded ? 'Collapse scene' : 'Expand scene';
    readerExpand.setAttribute('aria-label', label);
    readerExpand.title = label;
    expandIcon.toggleAttribute('hidden', expanded);
    collapseIcon.toggleAttribute('hidden', !expanded);
  }

  function notifyLayout() {
    const sideOpen = dialog.open && dialog.dataset.presentation === 'side';
    const halfSheet = dialog.open && dialog.dataset.presentation === 'sheet' && dialog.dataset.expanded !== 'true';
    onLayout(sideOpen, halfSheet);
  }

  function render(i, force = false) {
    if (i === renderedIndex && !force) return;
    renderedIndex = i;
    const stop = stops[i];
    const scene = scenes[stop.id];
    readerRegion.textContent = placeAndBook(stop) + ' · ' + formatStopDate(stop);
    readerTitle.textContent = stop.name;
    readerFigure.dataset.surface = scene.surface ?? (scene.mount ? 'mount' : 'bleed');
    if (scene.mount) readerFigure.style.setProperty('--scene-mount', scene.mount);
    else readerFigure.style.removeProperty('--scene-mount');
    readerImage.src = `./assets/${scene.file}`;
    readerImage.alt = scene.alt;
    const objectMetadata = [scene.imageKind, scene.objectDate].filter(Boolean);
    const caption = html('span', '', scene.caption);
    if (objectMetadata.length) {
      readerCaption.replaceChildren(html('span', 'image-kind', objectMetadata.join(' · ')), caption);
    } else {
      readerCaption.replaceChildren(caption);
    }
    const chapter = journeyChapters[stop.phase];
    const startsChapter = chapter && stops[i - 1]?.phase !== stop.phase;
    const opening = stop.id === 'sardis' ? expeditionContext : startsChapter ? {
      title: chapter.title,
      text: chapter.synopsis,
      source: chapter.source,
      sourceLabel: `Read Xenophon ${chapter.book}`,
    } : null;
    const context = sceneContext[stop.id];
    const hasBackstory = opening || context || stop.whyItMatters;
    const lead = hasBackstory && stop.detail.match(/^(.+?[.!?]) (.+)$/);
    const circumstancesOpen = readerLead.querySelector('.reader-circumstances')?.open ?? false;
    readerLead.replaceChildren(html('h3', '', stop.title), html('p', '', stop.summary));
    const circumstances = stopCircumstances[stop.id];
    if (circumstances) readerLead.append(circumstancesNote(circumstances, circumstancesOpen));
    const places = scenePlaceLinks(stop.id, openPlace);
    if (places) readerLead.append(places);

    if (lead) readerLead.append(html('p', 'reader-detail-intro', lead[1]));

    const quote = stop.id === 'mount-theches' ? null : primaryQuotes[stop.id];
    if (quote) {
      const block = html('blockquote', 'reader-quote');
      const cite = html('cite', '', 'Xenophon, ');
      cite.append(html('i', '', 'Anabasis'), ` ${quote.cite}`);
      block.append(html('p', '', `“${quote.text}”`), cite);
      readerLead.append(block);
    }

    if (openRouteDebate && (stop.id === 'mount-theches' || stop.id === 'armenian-highlands')) {
      const compare = html('button', 'alt-route-toggle', 'Compare routes on the map');
      compare.type = 'button';
      compare.addEventListener('click', () => openRouteDebate(compare));
      readerLead.append(compare);
    }

    const telemetry = buildElevationCard(i, nextIdx => {
      select(nextIdx);
      readerTitle.focus({ preventScroll: true });
    });
    if (telemetry) readerLead.append(telemetry);

    const cast = buildFiguresSection(stop.id, openPeople);
    if (cast) readerLead.append(cast);

    const backstory = html('details', 'reader-backstory');
    backstory.append(noteSummary(hasBackstory ? 'Backstory' : 'More about this stop', (context ?? opening)?.title));
    const content = html('div', 'reader-backstory-copy');
    if (opening) content.append(contextNote(opening));
    content.append(html('p', '', lead ? lead[2] : stop.detail));
    if (stop.whyItMatters) content.append(html('p', 'reader-takeaway', stop.whyItMatters));
    if (context) content.append(contextNote(context));
    backstory.append(content);
    readerCopy.replaceChildren(backstory, passageNotes(stop, scene));
    readerPrevious.disabled = i === 0;
    readerNext.disabled = i === stops.length - 1;
    dialog.scrollTop = 0;
  }

  function isSideOpen() {
    return dialog.open && dialog.dataset.presentation === 'side';
  }

  function isHalfSheetOpen() {
    return dialog.open && dialog.dataset.presentation === 'sheet' && dialog.dataset.expanded !== 'true';
  }

  function show() {
    dialog.dataset.presentation = desktop.matches ? 'side' : 'sheet';
    if (!desktop.matches && !dialog.dataset.expanded) dialog.dataset.expanded = 'false';
    syncExpandButton();
    if (desktop.matches) dialog.show();
    else dialog.showModal();
    notifyLayout();
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    restoreOnClose = restoreFocus;
    dialog.close();
  }

  function step(delta, control) {
    const next = index() + delta;
    if (!stops[next]) return;
    select(next);
    const target = control?.disabled ? (delta > 0 ? readerPrevious : readerNext) : (control ?? readerTitle);
    target.focus({ preventScroll: true });
  }

  readerExpand.addEventListener('click', () => {
    dialog.dataset.expanded = dialog.dataset.expanded === 'true' ? 'false' : 'true';
    syncExpandButton();
    notifyLayout();
  });
  readerPrevious.addEventListener('click', () => step(-1, readerPrevious));
  readerNext.addEventListener('click', () => step(1, readerNext));
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    notifyLayout();
    if (restoreOnClose) {
      const target = opener?.isConnected && opener.getClientRects().length ? opener : fallbackFocus();
      target.focus({ preventScroll: true });
    }
    restoreOnClose = true;
  });
  function onBackdrop(event) {
    if (isSideOpen() || event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right
      || event.clientY < box.top || event.clientY > box.bottom;
  }
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = onBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && onBackdrop(event)) close();
    pressedBackdrop = false;
  });
  dialog.addEventListener('keydown', event => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && isSideOpen()) {
      event.preventDefault();
      close();
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('input, select, textarea, [contenteditable]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const control = event.target === readerPrevious || event.target === readerNext ? event.target : undefined;
      step(event.key === 'ArrowRight' ? 1 : -1, control);
    }
  });
  desktop.addEventListener('change', () => {
    if (!dialog.open) return;
    dialog.close();
    show();
  });

  return {
    open(trigger, { expanded = false, scrollTop = 0 } = {}) {
      pause();
      opener = trigger;
      restoreOnClose = true;
      if (!desktop.matches) dialog.dataset.expanded = String(expanded);
      render(index(), true);
      if (!dialog.open) show();
      else {
        syncExpandButton();
        notifyLayout();
      }
      dialog.scrollTop = scrollTop;
      readerTitle.focus({ preventScroll: true });
    },
    update(i) {
      if (dialog.open) render(i);
    },
    refresh() {
      if (dialog.open) render(index(), true);
    },
    isSideOpen,
    isHalfSheetOpen,
    close,
  };
}
