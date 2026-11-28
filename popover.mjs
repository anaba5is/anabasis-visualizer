export function connectPopover(trigger, panel, focusTarget = 'input, select', { focusOnTouch = true } = {}) {
  function close(restoreFocus = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  trigger.addEventListener('click', event => {
    if (!panel.hidden) {
      close();
      return;
    }
    panel.hidden = false;
    panel.scrollTop = 0;
    trigger.setAttribute('aria-expanded', 'true');
    const byTouch = event.detail > 0 && (event.pointerType === 'touch'
      || (!event.pointerType && matchMedia('(pointer: coarse)').matches));
    const target = !focusOnTouch && byTouch ? panel : panel.querySelector(focusTarget);
    if (target === panel) panel.tabIndex = -1;
    target?.focus({ preventScroll: true });
  });

  function dismissOnEscape(event) {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  }
  panel.addEventListener('keydown', dismissOnEscape);
  trigger.addEventListener('keydown', dismissOnEscape);
  panel.addEventListener('focusout', event => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget) && !trigger.contains(event.relatedTarget)) close();
  });

  document.addEventListener('pointerdown', event => {
    if (!panel.contains(event.target) && !trigger.contains(event.target)) close();
  });

  return close;
}
