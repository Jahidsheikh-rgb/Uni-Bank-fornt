// Pure helpers for the reader's annotation layer (no React, no DOM → unit-testable).
//
// Marks are stored in PAGE space: u,v ∈ [0,1] across the page as it looks at rotation 0,
// so they stay put when you zoom or rotate. `rot` is the user's rotation (0/90/180/270, clockwise).

/** page space → screen pixels of a (w × h) canvas drawn at rotation `rot`. */
export function toScreen(u, v, rot, w, h) {
  switch (rot) {
    case 90: return [(1 - v) * w, u * h]
    case 180: return [(1 - u) * w, (1 - v) * h]
    case 270: return [v * w, (1 - u) * h]
    default: return [u * w, v * h]
  }
}

/** screen pixels → page space (inverse of toScreen). */
export function fromScreen(x, y, rot, w, h) {
  switch (rot) {
    case 90: return [y / h, 1 - x / w]
    case 180: return [1 - x / w, 1 - y / h]
    case 270: return [1 - y / h, x / w]
    default: return [x / w, y / h]
  }
}

/** Width of the page's top edge in pixels at rotation 0 — the unit stroke widths are relative to. */
export const refWidth = (rot, w, h) => (rot % 180 === 0 ? w : h)

const round4 = (n) => Math.round(n * 10000) / 10000

/** Drop points that are (almost) on top of each other so saved strokes stay small. */
export function simplify(points, minDist = 0.0015) {
  if (points.length <= 2) return points.map(([u, v]) => [round4(u), round4(v)])
  const out = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const [pu, pv] = out.at(-1)
    if (Math.hypot(points[i][0] - pu, points[i][1] - pv) >= minDist) out.push(points[i])
  }
  out.push(points.at(-1))
  return out.map(([u, v]) => [round4(u), round4(v)])
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const len2 = dx * dx + dy * dy
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/**
 * Does the eraser at (u,v) touch this mark? `aspect` = page height / width, so distances are
 * measured in the same units on both axes (otherwise the hit area would be an ellipse).
 */
export function hits(item, u, v, radius, aspect = 1.414) {
  if (item.t === 'text') {
    const w = Math.max(0.04, (item.text?.length ?? 1) * item.s * 0.55)
    return u >= item.u - radius && u <= item.u + w + radius && Math.abs((v - item.v) * aspect) <= item.s * aspect + radius
  }
  const pts = item.pts
  if (!pts?.length) return false
  const reach = radius + item.w / 2
  if (pts.length === 1) return Math.hypot(u - pts[0][0], (v - pts[0][1]) * aspect) <= reach
  for (let i = 1; i < pts.length; i++) {
    if (distToSegment(u, v * aspect, pts[i - 1][0], pts[i - 1][1] * aspect, pts[i][0], pts[i][1] * aspect) <= reach) return true
  }
  return false
}

// ── Persistence (device-local; the PDF itself is never modified) ─────────────
const key = (k) => `vb:ann:${k}`
const MAX_BYTES = 800_000

export function loadAnnotations(k) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key(k)) || 'null')
    return parsed && typeof parsed === 'object' && parsed.pages && typeof parsed.pages === 'object' ? parsed : { pages: {} }
  } catch {
    return { pages: {} }
  }
}

/** Returns false when the data is too big or storage is unavailable. */
export function saveAnnotations(k, data) {
  try {
    const s = JSON.stringify(data)
    if (s.length > MAX_BYTES) return false
    if (Object.values(data.pages).every((a) => !a.length)) localStorage.removeItem(key(k))
    else localStorage.setItem(key(k), s)
    return true
  } catch {
    return false
  }
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export const TOOL_STYLE = {
  pen: { w: 0.0032, alpha: 1 },
  hl: { w: 0.019, alpha: 0.38 },
}
