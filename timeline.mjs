import { bookFor, formatStopDate } from './journey-format.mjs';
import { scrubState } from './route-geometry.mjs';
import { createElevationStrip } from './elevation-strip.mjs';

const bookTitles = {
  I: 'Cyrus’s revolt',
  II: 'Broken truce',
  III: 'Northward',
  IV: 'Mountain crossing',
  V: 'West by sea',
  VI: 'Reunion',
  VII: 'A new contract',
};

function keyboardPosition(event, index, count) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  switch (event.key) {
    case 'ArrowLeft': return Math.max(0, index - 1);
    case 'ArrowRight': return Math.min(count - 1, index + 1);
    case 'Home': return 0;
    case 'End': return count - 1;
  }
}

export function makeTimeline(container, stops, onSelect, onScrub = onSelect) {
  const [{ phase: firstPhase }] = stops;
  const viewport = document.createElement('div');
  viewport.className = 'route-timeline__viewport';
  const stage = document.createElement('div');
  stage.className = 'route-timeline__stage';
  stage.style.setProperty('--timeline-count', stops.length);
  container.style.setProperty('--timeline-count', stops.length);
  const bookBands = document.createElement('div');
  bookBands.className = 'route-timeline__books';
  bookBands.setAttribute('role', 'group');
  bookBands.setAttribute('aria-label', 'Jump by book');
  const actBands = document.createElement('div');
  actBands.className = 'route-timeline__acts';
  actBands.setAttribute('aria-hidden', 'true');
  const track = document.createElement('ol');
  track.className = 'route-timeline__track';
  track.setAttribute('aria-label', 'Journey stops');
  track.setAttribute('role', 'list');
  container.classList.add('route-timeline');

  const books = [];
  const acts = [];
  const entries = stops.map((stop, index) => {
    // Gold for the march inland and silver for the way back, as on the map.
    const color = stop.phase === firstPhase ? '#f3c988' : '#dff0f7';
    const book = bookFor(stop);
    const previousBook = books.at(-1);
    if (previousBook && previousBook.name === book) previousBook.count++;
    else books.push({ name: book, count: 1, color, firstStop: index });
    if (acts.at(-1)?.name === stop.phase) acts.at(-1).count++;
    else {
      const band = document.createElement('span');
      band.className = 'route-timeline__act';
      band.textContent = stop.phase;
      actBands.append(band);
      acts.push({ name: stop.phase, count: 1, band });
    }

    const entry = document.createElement('li');
    entry.className = 'route-timeline__entry';
    entry.style.setProperty('--timeline-phase', color);
    if (index && stops[index - 1].phase !== stop.phase) entry.classList.add('begins-phase');

    const button = document.createElement('button');
    button.className = 'route-timeline__stop';
    button.type = 'button';
    button.tabIndex = -1;
    button.title = `${stop.name} · ${formatStopDate(stop)}`;
    const description = `${index + 1} of ${stops.length}, ${stop.name}, ${stop.phase}`;
    button.setAttribute('aria-label', book ? `${description}, Book ${book}, ${formatStopDate(stop, { spoken: true })}` : description);
    button.addEventListener('click', () => onSelect(index));

    const dot = document.createElement('span');
    dot.className = 'route-timeline__dot';
    dot.setAttribute('aria-hidden', 'true');

    const name = document.createElement('span');
    name.className = 'route-timeline__name';
    name.textContent = stop.name;

    button.append(dot, name);
    entry.append(button);
    track.append(entry);
    return { entry, button, book };
  });

  const bands = books.map(book => {
    const band = document.createElement(book.name ? 'button' : 'span');
    band.className = 'route-timeline__book';
    band.style.gridColumn = `span ${book.count}`;
    band.style.setProperty('--timeline-phase', book.color);
    bookBands.append(band);

    if (book.name) {
      band.type = 'button';
      band.title = `Book ${book.name} · ${bookTitles[book.name]}`;
      band.setAttribute('aria-label', `Book ${book.name}, ${bookTitles[book.name]}. Go to ${stops[book.firstStop].name}`);

      const ordinal = document.createElement('span');
      ordinal.className = 'route-timeline__book-index';
      ordinal.textContent = `Book ${book.name}`;
      const title = document.createElement('span');
      title.className = 'route-timeline__book-title';
      title.textContent = bookTitles[book.name];

      band.append(ordinal, title);
      band.addEventListener('click', () => onSelect(book.firstStop));
    }

    return { name: book.name, band };
  });
  for (const { band, count } of acts) band.style.gridColumn = `span ${count}`;
  const bookButtons = bands.filter(({ name }) => name).map(({ band }) => band);
  bookBands.addEventListener('keydown', event => {
    const current = bookButtons.indexOf(event.target);
    if (current < 0) return;

    const next = keyboardPosition(event, current, bookButtons.length);
    if (next === undefined) return;

    event.preventDefault();
    if (next !== current) bookButtons[next].focus();
  });

  stage.append(actBands, bookBands, track);
  viewport.append(stage);

  const scrubber = document.createElement('label');
  scrubber.className = 'route-timeline__scrubber';
  const scrubLabel = document.createElement('span');
  scrubLabel.textContent = 'Select stop';
  const range = document.createElement('input');
  range.type = 'range';
  range.className = 'route-timeline__range';
  range.min = '1';
  range.max = String(Math.max(1, stops.length));
  range.step = '.01';
  range.disabled = stops.length < 2;
  scrubber.hidden = range.disabled;
  const rail = document.createElement('span');
  rail.className = 'route-timeline__rail';
  const elevation = createElevationStrip(stops, stops.findLastIndex(stop => stop.phase === firstPhase));
  rail.append(elevation.svg, range);
  scrubber.append(scrubLabel, rail);
  container.replaceChildren(viewport, scrubber);

  let selectedIndex = 0;
  let progress = 0;

  function setProgress(fraction) {
    const next = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
    if (next === progress) return;
    progress = next;
    range.value = String(selectedIndex === 0 ? 1 : selectedIndex + progress);
    elevation.setPosition(selectedIndex === 0 ? 0 : selectedIndex - 1 + progress);
    entries[selectedIndex]?.button.style.setProperty('--beat-progress', next);
  }

  range.addEventListener('input', () => {
    const { index, fraction } = scrubState(range.valueAsNumber - 1, entries.length - 1);
    // A caller that only selects whole stops returns false, and the thumb snaps.
    const snapped = onScrub(index, fraction) === false;
    range.value = String(snapped ? selectedIndex + 1 : index === 0 ? 1 : index + fraction);
  });
  // The pointer scrubs along a leg. Keys move by whole stops.
  range.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const last = entries.length - 1;
    const targets = {
      ArrowLeft: selectedIndex - 1, ArrowDown: selectedIndex - 1,
      ArrowRight: selectedIndex + 1, ArrowUp: selectedIndex + 1, Home: 0, End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    if (entries[target]) onSelect(target);
  });

  function revealStop(index) {
    if (viewport.scrollWidth <= viewport.clientWidth) return;
    const view = viewport.getBoundingClientRect();
    const stop = entries[index].button.getBoundingClientRect();
    if (stop.left < view.left || stop.right > view.right) {
      viewport.scrollLeft += stop.left - view.left - (viewport.clientWidth - stop.width) / 2;
    }
  }

  function select(index, { reveal = true } = {}) {
    const selected = entries[index];
    if (!selected) return;
    setProgress(0);
    selectedIndex = index;
    range.value = String(index + 1);
    elevation.setPosition(index);
    const description = `${index + 1} of ${stops.length}, ${stops[index].name}`;
    range.setAttribute('aria-valuetext', selected.book ? `${description}, Book ${selected.book}, ${formatStopDate(stops[index], { spoken: true })}` : description);

    const focused = document.activeElement;
    const tabStop = track.contains(focused) ? focused : selected.button;

    entries.forEach(({ entry, button }, position) => {
      const isCurrent = position === index;
      button.tabIndex = button === tabStop ? 0 : -1;
      entry.classList.toggle('is-complete', position < index);
      if (isCurrent) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    for (const { name, band } of acts) band.classList.toggle('is-current', name === stops[index].phase);
    bands.forEach(({ name, band }) => {
      if (name && name === selected.book) band.setAttribute('aria-current', 'true');
      else band.removeAttribute('aria-current');
    });

    if (reveal && tabStop === selected.button) revealStop(index);
  }

  track.addEventListener('focusout', event => {
    const selected = entries[selectedIndex].button;
    if (track.contains(event.relatedTarget) || event.target === selected) return;
    event.target.tabIndex = -1;
    selected.tabIndex = 0;
    revealStop(selectedIndex);
  });

  track.addEventListener('keydown', event => {
    const current = entries.findIndex(({ button }) => button === event.target);
    if (current < 0) return;

    const next = keyboardPosition(event, current, entries.length);
    if (next === undefined) return;

    event.preventDefault();
    if (next === current) return;
    entries[next].button.focus({ preventScroll: true });
    onSelect(next);
  });

  select(0, { reveal: false });
  return { select, setProgress, reveal: () => revealStop(selectedIndex) };
}
