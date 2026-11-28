// Geographic linework changes with projection, not with the selected stop.
export function linePath(line, view) {
  let path = '';
  let penDown = false;
  for (const coordinates of line) {
    const point = view.locate(coordinates);
    if (point.visible) path += `${penDown ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    penDown = point.visible;
  }
  return path;
}

function drawLeg({ shadow, line, arrow, points }, view) {
  const path = linePath(points, view);
  shadow.setAttribute('d', path);
  line.setAttribute('d', path);
  const mid = Math.floor(points.length / 2);
  const a = view.locate(points[Math.max(0, mid - 1)]);
  const b = view.locate(points[Math.min(points.length - 1, mid + 1)]);
  const showArrow = view.scale > .52 && a.visible && b.visible && Math.hypot(b.x - a.x, b.y - a.y) > 4;
  arrow.setAttribute('visibility', showArrow ? 'visible' : 'hidden');
  if (showArrow) {
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    arrow.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
  }
}

export function createMapLinework({ grid, rivers, legs, alternative, requestRivers }) {
  let lastGrid;
  let lastRivers;
  let lastRoute;
  let lastAlternative;

  return (view, projection, layers) => {
    const gridKey = layers.grid ? projection : '';
    if (lastGrid !== gridKey) {
      lastGrid = gridKey;
      const regional = view.scale >= .52;
      for (const entry of grid) {
        entry.node.setAttribute('d', layers.grid && entry.regional === regional ? linePath(entry.points, view) : '');
      }
    }

    const showRivers = view.scale > .48;
    if (showRivers && rivers.length === 0) requestRivers();
    const riverKey = showRivers ? `${projection}|${rivers.length}` : '';
    if (lastRivers !== riverKey) {
      lastRivers = riverKey;
      for (const { node, lines } of rivers) {
        node.setAttribute('d', showRivers ? lines.map(line => linePath(line, view)).join('') : '');
      }
    }

    if (layers.route && lastRoute !== projection) {
      lastRoute = projection;
      for (const leg of legs) if (leg) drawLeg(leg, view);
    }
    if (layers.altRoute && lastAlternative !== projection) {
      lastAlternative = projection;
      const path = linePath(alternative.points, view);
      alternative.shadow.setAttribute('d', path);
      alternative.line.setAttribute('d', path);
    }
  };
}
