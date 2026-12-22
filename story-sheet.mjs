export function sceneSwipe(dx, dy) {
  const x = Math.abs(dx);
  const y = Math.abs(dy);
  if (y >= 42 && y > x * 1.24) return dy < 0 ? 'open' : 'close';
  if (x >= 46 && x > y * 1.24) return dx < 0 ? 'next' : 'previous';
  return null;
}

export function connectSceneSwipe(element, onSwipe, canStart = () => true) {
  let origin;
  let lastSwipe = -Infinity;
  element.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType !== 'touch' || !canStart(event)) return;
    origin = { id: event.pointerId, x: event.clientX, y: event.clientY };
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener('pointercancel', event => {
    if (origin?.id === event.pointerId) origin = undefined;
  });
  element.addEventListener('pointerup', event => {
    if (origin?.id !== event.pointerId) return;
    const direction = sceneSwipe(event.clientX - origin.x, event.clientY - origin.y);
    origin = undefined;
    if (!direction || onSwipe(direction) === false) return;
    lastSwipe = performance.now();
  });
  return () => performance.now() - lastSwipe < 350;
}
