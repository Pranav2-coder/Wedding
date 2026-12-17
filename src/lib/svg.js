/**
 * Tiny SVG geometry helpers used to draw organic shapes (wax blobs, ribbons).
 */

/** Builds a smooth closed Catmull-Rom spline through points → cubic Bézier path. */
export function smoothClosedPath(points) {
  const n = points.length;
  if (n < 3) return '';
  const fmt = (value) => Number(value.toFixed(2));
  let d = `M ${fmt(points[0][0])} ${fmt(points[0][1])}`;

  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(p2[0])} ${fmt(p2[1])}`;
  }

  return `${d} Z`;
}

/** Points on a wobbly circle — used for molten wax edges. */
export function wobblePoints({ cx, cy, radius, wobble = [], step = 0, rotate = 0 }) {
  const count = wobble.length;
  return wobble.map((delta, index) => {
    const angle = ((index / count) * 360 + step + rotate) * (Math.PI / 180);
    const r = radius + delta;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  });
}

/** Quadratic Bézier point & tangent angle (degrees, 0° = pointing up). */
export function quadraticFrame(p0, p1, p2, t) {
  const mt = 1 - t;
  const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
  const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
  const dx = 2 * mt * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * mt * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
}

/** Safe unique id for SVG gradient/filter references. */
export function sanitizeId(id) {
  return `x${String(id).replace(/[^a-zA-Z0-9]/g, '')}`;
}
