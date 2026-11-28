function distanceToBox({ x, y }, rect) {
  return Math.hypot(Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom));
}

// Exact names and symbols take precedence. Forgiving targets compete by distance.
export function pickMapTarget(point, targets, coarse = false) {
  let best;
  for (const target of targets) {
    const { rect, pin } = target;
    const center = Math.hypot(point.x - (rect.left + rect.right) / 2, point.y - (rect.top + rect.bottom) / 2);
    const edge = distanceToBox(point, rect);
    const exact = pin ? center <= Math.max(rect.width, rect.height) / 2 : edge === 0;
    const reach = pin ? (coarse ? 22 : 10) : coarse ? 12 : 4;
    const distance = pin ? center : edge;
    if (!exact && distance > reach) continue;
    // A printed name beats a nearby symbol's expanded target.
    const rank = exact ? (pin ? 1 : 0) : 2;
    const proximity = exact || pin ? center : edge + 3;
    if (!best || rank < best.rank || (rank === best.rank && proximity < best.proximity)) {
      best = { target, rank, proximity };
    }
  }
  return best?.target;
}

export function createMapTargets(root) {
  const entries = new Map();
  const keys = new Map();

  function register(node, activate, { name, pin = false, keyboard = true, keyNode = node }) {
    entries.set(node, { node, pin, activate });
    node.setAttribute('data-map-hit', '');
    if (!keyboard) return;
    keys.set(keyNode, activate);
    keyNode.setAttribute('data-map-action', '');
    keyNode.setAttribute('role', 'button');
    keyNode.setAttribute('tabindex', '0');
    keyNode.setAttribute('aria-label', name);
  }

  function fromPoint(x, y, coarse) {
    const point = { x, y };
    const candidates = [];
    for (const entry of entries.values()) {
      const { node } = entry;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height || distanceToBox(point, rect) > 22) continue;
      if (getComputedStyle(node).visibility !== 'visible') continue;
      candidates.push({ ...entry, rect });
    }
    return pickMapTarget(point, candidates, coarse);
  }

  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'Enter' && event.key !== ' ')) return;
    const activate = keys.get(event.target);
    if (!activate) return;
    event.preventDefault();
    if (!event.repeat) activate(event.target);
  });

  // Assistive technology can dispatch a click without a preceding pointer gesture.
  root.addEventListener('click', event => {
    if (event.detail !== 0 || event.pointerType) return;
    const target = event.target.closest('[data-map-action]');
    keys.get(target)?.(target);
  });

  return { register, fromPoint, fromNode: node => entries.get(node) };
}
