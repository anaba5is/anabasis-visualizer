import { figures, figureProfiles, stopFigures } from './expedition-figures.mjs?v=people-atlas';
import { figureContext } from './figure-context.mjs?v=people-atlas';
import { html, link } from './dom.mjs';
import { formatStopDate } from './journey-format.mjs';
import { stops } from './story.mjs';

const allIds = Object.keys(figures).sort((a, b) => figures[a].name.localeCompare(figures[b].name));
const contextIds = allIds.filter(id => figures[id].contextOnly);

function button(text, className) {
  const control = html('button', className, text);
  control.type = 'button';
  return control;
}

function artworkImage(object, decorative = false) {
  const image = html('img');
  image.src = './assets/' + object.image;
  image.alt = decorative ? '' : object.alt;
  image.decoding = 'async';
  image.loading = decorative ? 'lazy' : 'eager';
  if (object.crop) image.style.objectPosition = object.crop;
  return image;
}

function createEvidence(person, profile) {
  const details = html('details', 'person-evidence');
  details.append(html('summary', '', 'Images & object credits'));
  details.addEventListener('toggle', () => {
    if (!details.open || details.childElementCount > 1) return;
    const gallery = html('div', 'people-artwork');
    const plate = html('figure', 'people-plate');
    const controls = html('div', 'people-object-options');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Choose an evidence image');
    const objects = [person, ...profile.objects];
    const choices = objects.map((object, index) => {
      const choice = button('', 'people-object-option');
      choice.setAttribute('aria-label', object.imageKind);
      choice.title = object.imageKind;
      choice.append(artworkImage(object, true));
      choice.addEventListener('click', () => showObject(index));
      controls.append(choice);
      return choice;
    });

    function showObject(index) {
      const object = objects[index];
      choices.forEach((choice, position) => choice.setAttribute('aria-pressed', String(position === index)));
      const mount = html('div', 'people-plate-photo');
      if (object.mount) mount.style.setProperty('--object-mount', object.mount);
      mount.append(artworkImage(object));
      const caption = html('figcaption');
      caption.append(
        html('p', 'people-object-name', object.imageKind + ' · ' + object.objectDate),
        html('p', 'people-object-note', object.imageNote),
      );
      const credit = html('p', 'people-object-credit');
      credit.append(link(object.credit, object.imageSource), ' · ', link(object.licenseName, object.licenseUrl));
      if (object.objectSource) credit.append(' · ', link('Collection record', object.objectSource));
      caption.append(credit);
      plate.replaceChildren(mount, caption);
    }

    gallery.append(controls, plate);
    details.append(gallery);
    showObject(0);
  });
  return details;
}

function searchable(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');
}

function citationsFor(sources) {
  const citations = html('p', 'person-citations');
  sources.forEach((source, index) => {
    if (index) citations.append(' · ');
    citations.append(link(source.label, source.url));
  });
  return citations;
}

export function createPeoplePanel({
  host, selectedStop, onShow, onHide, onLocate, onVisitStop, onReadPlace, relatedPlace,
}) {
  const directoryPanel = html('dialog', 'people-directory-panel');
  directoryPanel.id = 'people-directory-panel';
  directoryPanel.setAttribute('aria-labelledby', 'people-directory-title');
  const heading = html('h2', '', 'People');
  heading.id = 'people-directory-title';
  const directoryClose = button('×', 'people-close');
  directoryClose.setAttribute('aria-label', 'Close people directory');
  const header = html('header', 'people-header');
  header.append(heading, directoryClose);

  const searchLabel = html('label', 'people-search');
  const search = html('input');
  search.type = 'search';
  search.autocomplete = 'off';
  search.placeholder = 'Name, place or role';
  searchLabel.append(html('span', 'sr-only', 'Find a person'), search);
  const scope = html('div', 'people-scope');
  scope.setAttribute('role', 'group');
  scope.setAttribute('aria-label', 'Filter people');
  const allButton = button('All', 'people-filter');
  allButton.setAttribute('aria-label', 'All people');
  const stopButton = button('At this stop', 'people-filter');
  const contextButton = button('Wider context', 'people-filter');
  scope.append(allButton, stopButton, contextButton);
  const directory = html('ul', 'people-directory');
  directory.id = 'people-directory';
  directory.setAttribute('aria-label', 'People');
  search.setAttribute('aria-controls', directory.id);
  allButton.setAttribute('aria-controls', directory.id);
  stopButton.setAttribute('aria-controls', directory.id);
  contextButton.setAttribute('aria-controls', directory.id);
  const noResults = html('p', 'people-empty', 'No people match. Try another name, place or role.');
  noResults.setAttribute('role', 'status');
  noResults.hidden = true;
  directoryPanel.append(header, searchLabel, scope, directory, noResults);
  document.body.append(directoryPanel);

  const panel = html('aside', 'person-profile');
  panel.id = 'person-profile';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'person-name');
  const close = button('×', 'person-close');
  const article = html('div', 'person-scroll');
  panel.append(close, article);
  host.append(panel);

  let activeId;
  let directorySelection;
  let directoryOptions;
  let filter = 'all';
  let choosingProfile = false;
  let pressedBackdrop = false;

  function updateDirectory() {
    const stop = stops[selectedStop()];
    const sceneIds = stopFigures[stop?.id] ?? [];
    stopButton.hidden = sceneIds.length === 0;
    stopButton.setAttribute('aria-label', 'People at ' + stop.name);
    allButton.setAttribute('aria-pressed', String(filter === 'all'));
    stopButton.setAttribute('aria-pressed', String(filter === 'stop'));
    contextButton.setAttribute('aria-pressed', String(filter === 'context'));
    const words = searchable(search.value).trim().split(/\s+/);
    const ids = { all: allIds, stop: sceneIds, context: contextIds }[filter].filter(id => {
      const person = figures[id];
      const info = figureContext[id];
      const terms = searchable([person.name, person.origin, person.role, info.status, info.affiliation, info.location.name].join(' '));
      return words.every(word => terms.includes(word));
    });

    directory.replaceChildren(...ids.map(id => {
      const person = figures[id];
      const item = html('li');
      const choice = button('', 'people-choice');
      choice.dataset.person = id;
      choice.setAttribute('aria-controls', panel.id);
      if (id === activeId) choice.setAttribute('aria-current', 'true');
      const labels = html('span', 'people-choice-label');
      labels.append(html('span', 'people-choice-name', person.name), html('span', 'people-choice-origin', figureContext[id].status));
      choice.append(artworkImage(person, true), labels);
      choice.addEventListener('click', () => showPerson(id, directoryOptions));
      item.append(choice);
      return item;
    }));
    noResults.hidden = ids.length !== 0;
  }

  function openDirectory(options = {}) {
    directoryOptions = { trigger: document.activeElement, ...options };
    if (options.inScene || !activeId || directorySelection !== activeId) {
      filter = options.inScene && stopFigures[stops[selectedStop()].id]?.length ? 'stop' : 'all';
      search.value = '';
    }
    choosingProfile = false;
    pressedBackdrop = false;
    updateDirectory();
    if (!directoryPanel.open) directoryPanel.showModal();
    directory.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
    (options.focusSearch === false ? directoryClose : search).focus({ preventScroll: true });
  }

  function showPerson(id, { trigger, updateHash = true } = {}) {
    const person = figures[id];
    const context = figureContext[id];
    if (!person || !context) return false;
    directorySelection = directoryPanel.open ? id : undefined;
    if (directoryPanel.open) {
      choosingProfile = true;
      directoryPanel.close();
    }
    activeId = id;
    const identity = html('header', 'person-profile-identity');
    const portrait = html('figure', 'person-portrait');
    if (person.mount) portrait.style.setProperty('--person-mount', person.mount);
    portrait.classList.toggle('person-portrait-contain', Boolean(person.contain));
    const caption = html('figcaption');
    caption.append(
      html('span', 'person-portrait-kind', context.imageType),
      html('span', 'person-portrait-date', person.objectDate),
    );
    portrait.append(artworkImage(person), caption);
    const name = html('h2', '', person.name);
    name.id = 'person-name';
    name.tabIndex = -1;
    const titles = html('div', 'person-heading');
    titles.append(
      name,
      html('p', 'person-status', context.status),
      html('p', 'person-affiliation', context.affiliation),
    );
    identity.append(portrait, titles);

    const location = context.location;
    const locationSection = html('section', 'person-location');
    const locate = button('Center on map', 'person-locate');
    locate.addEventListener('click', () => onLocate(location));
    const placeId = relatedPlace(id);
    const geoActions = html('div', 'person-location-actions');
    geoActions.append(locate);
    if (placeId) {
      const region = button('Read place history', 'person-related-place');
      region.addEventListener('click', () => onReadPlace(placeId, region));
      geoActions.append(region);
    }
    locationSection.append(
      html('p', 'people-eyebrow', location.kind),
      html('h3', '', location.name),
      html('p', '', location.note),
      citationsFor(location.sources),
      geoActions,
    );

    const bio = html('div', 'person-sections');
    for (const item of context.sections) {
      const section = html('section', 'person-section');
      section.append(html('h3', '', item.heading), html('p', '', item.text), citationsFor(item.sources));
      bio.append(section);
    }

    const appearances = html('section', 'person-appearances');
    const route = html('nav', 'people-route');
    route.setAttribute('aria-label', person.name + ' along the expedition route');
    for (const [index, stop] of stops.entries()) {
      if (!stopFigures[stop.id]?.includes(id)) continue;
      const jump = button('', 'people-route-stop');
      if (index === selectedStop()) jump.setAttribute('aria-current', 'location');
      jump.append(html('span', '', stop.name), html('span', 'people-route-date', formatStopDate(stop)));
      jump.addEventListener('click', () => onVisitStop(index));
      route.append(jump);
    }
    appearances.append(html('h3', '', 'In the expedition'), route);

    const profile = figureProfiles[id];
    const more = html('details', 'person-evidence');
    const reading = html('ul', 'people-reading');
    for (const source of profile.reading) {
      const item = html('li');
      item.append(link(source.description, source.url));
      reading.append(item);
    }
    more.append(html('summary', '', 'Further reading'), html('h3', '', profile.heading), html('p', '', profile.context), reading);
    const body = html('div', 'person-body');
    body.append(locationSection, bio);
    if (route.childElementCount) body.append(appearances);
    body.append(createEvidence(person, profile), more);
    article.replaceChildren(identity, body);
    article.scrollTop = 0;
    panel.hidden = false;
    const closeLabel = onShow({ id, person, context, trigger, updateHash });
    close.setAttribute('aria-label', closeLabel);
    close.title = closeLabel;
    name.focus({ preventScroll: true });
    return true;
  }

  function dismiss({ restoreView = true, restoreFocus = true } = {}) {
    if (panel.hidden) return;
    activeId = undefined;
    panel.hidden = true;
    onHide({ restoreView, restoreFocus });
  }

  search.addEventListener('input', updateDirectory);
  for (const [name, control] of Object.entries({ all: allButton, stop: stopButton, context: contextButton })) {
    control.addEventListener('click', () => {
      filter = name;
      updateDirectory();
    });
  }
  close.addEventListener('click', () => dismiss());
  directoryClose.addEventListener('click', () => directoryPanel.close());
  function isDirectoryBackdrop(event) {
    if (event.target !== directoryPanel) return false;
    const rect = directoryPanel.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right
      || event.clientY < rect.top || event.clientY > rect.bottom;
  }
  directoryPanel.addEventListener('pointerdown', event => {
    pressedBackdrop = isDirectoryBackdrop(event);
  });
  directoryPanel.addEventListener('click', event => {
    if (pressedBackdrop && isDirectoryBackdrop(event)) directoryPanel.close();
    pressedBackdrop = false;
  });
  directoryPanel.addEventListener('close', () => {
    if (!choosingProfile && directoryOptions?.trigger?.isConnected) directoryOptions.trigger.focus({ preventScroll: true });
  });

  return {
    panel,
    open(options = {}) {
      if (options.personId) return showPerson(options.personId, options);
      openDirectory(options);
      return true;
    },
    dismiss,
    focus() { article.querySelector('h2')?.focus({ preventScroll: true }); },
    isOpen: () => !panel.hidden,
    isDirectoryOpen: () => directoryPanel.open,
  };
}
