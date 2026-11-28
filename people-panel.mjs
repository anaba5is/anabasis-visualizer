import { figures, figureProfiles, stopFigures } from './expedition-figures.mjs?v=field-atlas-2';
import { html, link } from './dom.mjs';
import { formatStopDate } from './journey-format.mjs';
import { stops } from './story.mjs';

const allIds = Object.keys(figures).sort((a, b) => figures[a].name.localeCompare(figures[b].name));

function button(text, className) {
  const control = html('button', className, text);
  control.type = 'button';
  return control;
}

function artworkImage(object, thumbnail = false) {
  const image = html('img');
  image.src = './assets/' + object.image;
  image.alt = thumbnail ? '' : object.alt;
  image.decoding = 'async';
  image.loading = thumbnail ? 'lazy' : 'eager';
  return image;
}

function createObjectGallery(person, profile) {
  const gallery = html('div', 'people-artwork');
  const figure = html('figure', 'people-plate');
  const controls = html('div', 'people-object-options');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Choose a gallery image');
  const objects = [person, ...profile.objects];

  const choices = objects.map((object, index) => {
    const choice = button('', 'people-object-option');
    choice.setAttribute('aria-label', object.imageKind);
    choice.title = object.imageKind;
    choice.append(artworkImage(object, true));
    choice.addEventListener('click', () => selectObject(index));
    controls.append(choice);
    return choice;
  });

  function selectObject(index) {
    const object = objects[index];
    choices.forEach((choice, position) => choice.setAttribute('aria-pressed', String(position === index)));
    const surface = html('div', 'people-plate-photo');
    if (object.mount) surface.style.setProperty('--object-mount', object.mount);
    surface.append(artworkImage(object));

    const caption = html('figcaption');
    caption.append(
      html('p', 'people-eyebrow', (index === 0 && profile.imageType) || (object.imageKind === 'Later illustration' ? 'Later illustration' : 'Contextual object')),
      html('p', 'people-object-name', object.imageKind + ' · ' + object.objectDate),
      html('p', 'people-object-note', object.imageNote),
    );
    const credit = html('p', 'people-object-credit');
    credit.append(link(object.credit, object.imageSource), ' · ', link(object.licenseName, object.licenseUrl));
    if (object.objectSource) credit.append(' · ', link('Collection record', object.objectSource));
    caption.append(credit);
    figure.replaceChildren(surface, caption);
  }

  gallery.append(figure, controls);
  selectObject(0);
  return gallery;
}

export function createPeoplePanel({ selectedStop, onVisitStop }) {
  const dialog = html('dialog', 'people-panel');
  dialog.id = 'people-panel';
  dialog.setAttribute('aria-labelledby', 'people-title');

  const heading = html('h2', '', 'People of the expedition');
  heading.id = 'people-title';
  const closeButton = button('Close', 'people-close');
  closeButton.addEventListener('click', () => dialog.close());
  const header = html('header', 'people-header');
  header.append(heading, closeButton);

  const scope = html('div', 'people-scope');
  scope.setAttribute('role', 'group');
  scope.setAttribute('aria-label', 'Filter people by stop');
  const allButton = button('All people', 'people-filter');
  const stopButton = button('At this stop', 'people-filter');
  scope.append(allButton, stopButton);
  const directory = html('ul', 'people-directory');
  directory.id = 'people-directory';
  directory.setAttribute('aria-label', 'People');
  allButton.setAttribute('aria-controls', directory.id);
  stopButton.setAttribute('aria-controls', directory.id);
  const browse = html('aside', 'people-browse');
  browse.append(scope, directory);

  const article = html('article', 'people-profile');
  article.id = 'people-profile';
  article.setAttribute('aria-labelledby', 'people-name');
  const frame = html('div', 'people-frame');
  frame.append(browse, article);
  dialog.append(header, frame);
  document.body.append(dialog);

  let opener;
  let activeId;
  let restoreFocus = true;

  function visitStop(index) {
    restoreFocus = false;
    dialog.close();
    onVisitStop(index);
  }

  function renderPerson(id, reveal = false) {
    activeId = id;
    const person = figures[id];
    const profile = figureProfiles[id];
    for (const choice of directory.querySelectorAll('button')) {
      if (choice.dataset.person === id) {
        choice.setAttribute('aria-current', 'true');
        if (reveal) choice.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } else {
        choice.removeAttribute('aria-current');
      }
    }

    const identity = html('div', 'people-identity');
    const name = html('h3', '', person.name);
    name.id = 'people-name';
    identity.append(name, html('p', 'people-role', person.role + ' · ' + person.origin));

    const copy = html('div', 'people-story');
    const reading = html('ul', 'people-reading');
    for (const source of profile.reading) {
      const entry = html('li');
      entry.append(link(source.description, source.url));
      reading.append(entry);
    }
    const route = html('nav', 'people-route');
    route.setAttribute('aria-label', person.name + ' along the route');
    for (const [index, stop] of stops.entries()) {
      if (!stopFigures[stop.id]?.includes(id)) continue;
      const jump = button('', 'people-route-stop');
      if (index === selectedStop()) jump.setAttribute('aria-current', 'location');
      jump.append(
        html('span', '', stop.name),
        html('span', 'people-route-date', formatStopDate(stop)),
      );
      jump.addEventListener('click', () => visitStop(index));
      route.append(jump);
    }
    copy.append(
      html('p', 'people-bio', person.bio),
      html('h4', '', profile.heading),
      html('p', '', profile.context),
      html('h4', '', 'Sources for this profile'),
      reading,
      html('h4', '', 'Follow on the map'),
      route,
    );

    const body = html('div', 'people-profile-grid');
    body.append(createObjectGallery(person, profile), copy);
    article.replaceChildren(identity, body);
    article.scrollTop = 0;
  }

  function showDirectory(inScene, personId) {
    const stop = stops[selectedStop()];
    const sceneIds = stopFigures[stop?.id] ?? [];
    const sceneScope = inScene && sceneIds.length > 0;
    const visibleIds = sceneScope ? sceneIds : allIds;
    stopButton.hidden = sceneIds.length === 0;
    stopButton.title = stop?.name ?? '';
    stopButton.setAttribute('aria-label', stop ? 'People at ' + stop.name : 'People at this stop');
    stopButton.setAttribute('aria-pressed', String(sceneScope));
    allButton.setAttribute('aria-pressed', String(!sceneScope));

    const items = visibleIds.map(id => {
      const person = figures[id];
      const item = html('li');
      const choice = button('', 'people-choice');
      choice.dataset.person = id;
      choice.setAttribute('aria-controls', article.id);
      const labels = html('span', 'people-choice-label');
      labels.append(
        html('span', 'people-choice-name', person.name),
        html('span', 'people-choice-origin', person.origin),
      );
      choice.append(artworkImage(person, true), labels);
      choice.addEventListener('click', () => {
        if (id !== activeId) renderPerson(id, true);
      });
      item.append(choice);
      return item;
    });
    directory.replaceChildren(...items);
    const next = visibleIds.includes(personId) ? personId : (sceneIds[0] ?? visibleIds[0]);
    renderPerson(next, dialog.open);
  }

  allButton.addEventListener('click', () => showDirectory(false, activeId));
  stopButton.addEventListener('click', () => showDirectory(true, activeId));
  dialog.addEventListener('close', () => {
    if (!dialog.open && restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  });

  return {
    open({ trigger = document.activeElement, personId, inScene = false } = {}) {
      opener = trigger;
      restoreFocus = true;
      showDirectory(inScene, personId ?? (inScene ? undefined : activeId));
      if (!dialog.open) dialog.showModal();
      directory.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      closeButton.focus();
    },
    isOpen: () => dialog.open,
  };
}
