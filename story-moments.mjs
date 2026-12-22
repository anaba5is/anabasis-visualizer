const chapterHold = 1500;
const seaHold = 4400;
const seaLead = 680;

export const turningPoints = {
  cunaxa: { title: 'Cyrus falls', line: 'The army he hired is stranded near Babylon.', passage: '1.8.12–29, 2.1.1–6' },
  'great-zab': { title: 'Xenophon becomes a general', line: 'The officers choose five replacements.', passage: '3.1.1–47' },
};

export function startsAct(stops, index) {
  return Boolean(stops[index] && (!index || stops[index - 1].phase !== stops[index].phase));
}

export function connectStoryMoments(root, reducedMotion, refresh, {
  schedule = setTimeout,
  cancel = clearTimeout,
  announce = () => {},
  interruptEnding = () => {},
  yieldEscape = () => false,
} = {}) {
  const act = root.querySelector('#chapter-moment');
  const turn = root.querySelector('#turning-moment');
  const sea = root.querySelector('#sea-moment');
  const ending = root.querySelector('#ending-moment');
  const skip = act.querySelector('button');
  let timers = [];
  let serial = 0;
  let restoreFocus;
  let endingReturn;
  let endingFocusAtStart;

  function later(callback, ms) {
    const token = serial;
    timers.push(schedule(() => {
      if (token === serial) callback();
    }, ms));
  }

  function finishChapter() {
    if (act.hidden) return;
    if (act.contains(document.activeElement)) restoreFocus?.focus({ preventScroll: true });
    act.hidden = true;
    if (act.dataset.nextTurn) showTurn(turningPoints[act.dataset.nextTurn]);
    delete act.dataset.nextTurn;
    refresh();
  }

  function reset() {
    serial++;
    timers.forEach(cancel);
    timers = [];
    if (!act.hidden && act.contains(document.activeElement)) restoreFocus?.focus({ preventScroll: true });
    act.hidden = turn.hidden = sea.hidden = true;
    delete act.dataset.nextTurn;
    root.classList.remove('sea-reveal');
    refresh();
  }

  function showTurn(moment, lead = '') {
    turn.querySelector('strong').textContent = moment.title;
    turn.querySelector('span').textContent = moment.line;
    turn.querySelector('cite').textContent = `Xenophon, Anabasis ${moment.passage}`;
    turn.hidden = false;
    announce(`${lead}${moment.title}. ${moment.line}`);
    later(() => { turn.hidden = true; refresh(); }, 4200);
    refresh();
  }

  function arrive(stop, chapter, focusTarget) {
    reset();
    restoreFocus = focusTarget;
    if (stop.id === 'mount-theches') {
      const revealCry = () => {
        sea.hidden = false;
        announce('Mount Theches. The sea! The sea!');
        refresh();
      };
      if (reducedMotion.matches) revealCry();
      else {
        root.classList.add('sea-reveal');
        later(revealCry, seaLead);
        later(() => { root.classList.remove('sea-reveal'); refresh(); }, seaHold);
      }
    }
    const moment = turningPoints[stop.id];
    const actAnnouncement = chapter ? `${stop.name}. ${stop.phase}. ${chapter.title}.` : '';
    if (chapter && !reducedMotion.matches) {
      announce(actAnnouncement);
      act.querySelector('p').textContent = stop.phase;
      act.querySelector('h2').textContent = chapter.title;
      if (moment) act.dataset.nextTurn = stop.id;
      act.hidden = false;
      later(finishChapter, chapterHold);
    } else if (moment) showTurn(moment, actAnnouncement ? actAnnouncement + ' ' : '');
    else if (actAnnouncement) announce(actAnnouncement);
    refresh();
  }

  function stageEnding(distance, focusTarget) {
    reset();
    endingReturn = focusTarget;
    endingFocusAtStart = document.activeElement;
    ending.querySelector('[data-distance]').textContent = distance;
    ending.hidden = false;
    ending.inert = true;
    root.classList.add('story-ending');
    refresh();
  }

  function revealEnding() {
    const active = document.activeElement;
    const transferFocus = endingReturn && (active === endingFocusAtStart || active === document.body);
    ending.inert = false;
    ending.classList.add('ready');
    announce('Journey complete. Explore the globe or return to the route.');
    if (transferFocus) {
      ending.querySelector('button').focus({ preventScroll: true });
    }
    refresh();
  }

  function hideEnding() {
    if (ending.hidden) return;
    const restore = ending.contains(document.activeElement);
    ending.hidden = true;
    ending.classList.remove('ready');
    root.classList.remove('story-ending');
    if (restore) endingReturn?.focus({ preventScroll: true });
    endingReturn = endingFocusAtStart = undefined;
    refresh();
  }

  skip.addEventListener('click', finishChapter);
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (event.target?.closest('.glass-popover') || (act.hidden && yieldEscape())) return;
    if (!act.hidden) finishChapter();
    else if (!turn.hidden || !sea.hidden || root.classList.contains('sea-reveal')) reset();
    else if (!ending.hidden) {
      hideEnding();
      interruptEnding();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  return { arrive, reset, stageEnding, revealEnding, hideEnding, isEnding: () => !ending.hidden };
}
