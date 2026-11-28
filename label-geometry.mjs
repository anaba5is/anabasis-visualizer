export function labelBox(x, y, { width, above, below }, anchor = 'middle') {
  const offset = anchor === 'start' ? 0 : anchor === 'end' ? width : width / 2;
  return { x, y, anchor, left: x - offset, right: x - offset + width, top: y - above, bottom: y + below };
}

export function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function labelFits(label, bounds, occupied) {
  if (!label || label.left < bounds.left || label.right > bounds.right
    || label.top < bounds.top || label.bottom > bounds.bottom) return false;

  return !occupied.some(other => boxesOverlap(label, other));
}

export function firstAvailableLabel(point, metrics, candidates, bounds, occupied, withinMap = () => true) {
  for (const [dx, dy, anchor] of candidates) {
    const label = labelBox(point.x + dx, point.y + dy, metrics, anchor);
    if (labelFits(label, bounds, occupied) && withinMap(label)) return label;
  }
  return undefined;
}

export function markerBounds(point, radius) {
  return {
    left: point.x - radius, right: point.x + radius,
    top: point.y - radius, bottom: point.y + radius,
  };
}

export function labelOnGlobe(label, view) {
  if (!view.radius) return true;
  const dx = Math.max(Math.abs(label.left - view.x), Math.abs(label.right - view.x));
  const dy = Math.max(Math.abs(label.top - view.y), Math.abs(label.bottom - view.y));
  return dx ** 2 + dy ** 2 <= view.radius ** 2;
}
