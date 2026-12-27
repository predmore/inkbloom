// Drawing tools for the illustrations. A shape is a list of absolute commands; every tool returns one.
const rad = d => d * Math.PI / 180
export const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))]
export const poly = (...p) => [['M', ...p[0]], ...p.slice(1).map(q => ['L', ...q]), ['Z']]
export const line = (...p) => poly(...p).slice(0, -1)
export const rect = (x, y, w, h) => poly([x, y], [x + w, y], [x + w, y + h], [x, y + h])
export const join = (...s) => s.flat()
// A soft curve through the points (Catmull-Rom).
export function curve(p, closed = false) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]
  const out = [['M', ...p[0]]]
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    out.push(['C', b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c])
  }
  if (closed) out.push(['Z'])
  return out
}
export const blob = (...p) => curve(p, true)
export const soft = (...p) => curve(p)
// A soft top edge from the first to the last point, closed along the bottom at y.
export const ground = (y, ...p) => [...curve(p), ['L', p.at(-1)[0], y], ['L', p[0][0], y], ['Z']]
export function ellipse(cx, cy, rx, ry = rx, rot = 0) {
  const k = 0.5523, m = [['M', 1, 0], ['C', 1, k, k, 1, 0, 1], ['C', -k, 1, -1, k, -1, 0], ['C', -1, -k, -k, -1, 0, -1], ['C', k, -1, 1, -k, 1, 0], ['Z']]
  return move(m, { sx: rx, sy: ry, rot, x: cx, y: cy })
}
// Scale, then turn (degrees), then shift.
export function move(s, { x = 0, y = 0, rot = 0, sx = 1, sy = sx } = {}) {
  const c = Math.cos(rad(rot)), n = Math.sin(rad(rot))
  return s.map(([o, ...v]) => {
    const r = [o]
    for (let i = 0; i < v.length; i += 2) { const a = v[i] * sx, b = v[i + 1] * sy; r.push(x + a * c - b * n, y + a * n + b * c) }
    return r
  })
}
// A petal from radius r0 to r1 around a centre, w wide at its widest (at `belly` of its length), pointing at deg.
export function petal(cx, cy, deg, r0, r1, w, belly = 0.55) {
  const l = r1 - r0, m = r0 + l * belly, h = w / 2
  return move([['M', r0, 0], ['C', r0 + l * 0.12, -h * 0.75, m - l * 0.25, -h, m, -h], ['C', m + l * 0.25, -h, r1 - l * 0.16, -h * 0.2, r1, 0],
    ['C', r1 - l * 0.16, h * 0.2, m + l * 0.25, h, m, h], ['C', m - l * 0.25, h, r0 + l * 0.12, h * 0.75, r0, 0], ['Z']], { x: cx, y: cy, rot: deg })
}
// The arc of a circle as curves, from where the pen is (at angle a) to angle b.
export function arc(cx, cy, r, a, b) {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / 45)), st = (b - a) / n, k = 4 / 3 * Math.tan(rad(st) / 4) * r, out = []
  for (let i = 0; i < n; i++) {
    const p = a + i * st, q = p + st, [x, y] = polar(cx, cy, r, p), [u, v] = polar(cx, cy, r, q)
    out.push(['C', x - k * Math.sin(rad(p)), y + k * Math.cos(rad(p)), u + k * Math.sin(rad(q)), v - k * Math.cos(rad(q)), u, v])
  }
  return out
}
// A piece of a ring between two radii and two angles; r0 = 0 gives a wedge.
export const sector = (cx, cy, r0, r1, a, b) => [['M', ...polar(cx, cy, r1, a)], ...arc(cx, cy, r1, a, b), ['L', ...polar(cx, cy, r0, b)], ...(r0 ? arc(cx, cy, r0, b, a) : []), ['Z']]
export const star = (cx, cy, r, n = 5, inner = .5, turn = -90) => poly(...Array.from({ length: n * 2 }, (_, i) => polar(cx, cy, i % 2 ? r * inner : r, turn + i * 180 / n)))
export const flip = (sh, axis = 750) => move(sh, { x: axis * 2, sx: -1, sy: 1 })
// A point and direction on the soft curve through the points, t from 0 to 1.
export function along(p, t) {
  const n = p.length - 1, f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i, g = j => p[Math.max(0, Math.min(n, j))]
  const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
  const v = q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u ** 3)
  const w = q => .5 * ((c[q] - a[q]) + 2 * (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u + 3 * (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u * u)
  const l = Math.hypot(w(0), w(1)) || 1
  return { p: [v(0), v(1)], t: [w(0) / l, w(1) / l] }
}
// A limb, stem or trunk along a soft curve; `w` holds its half widths from start to end. from/to cut out a stretch.
export function tube(p, w, from = 0, to = 1, round = true) {
  const L = [], R = [], n = Math.max(4, Math.round(14 * (to - from)))
  const wide = t => { const f = Math.min(w.length - 1 - 1e-6, t * (w.length - 1)), i = Math.floor(f); return w[i] + (w[i + 1] - w[i]) * (f - i) }
  for (let k = 0; k <= n; k++) {
    const t = from + (to - from) * k / n, { p: q, t: d } = along(p, t), h = wide(t)
    L.push([q[0] - d[1] * h, q[1] + d[0] * h]); R.unshift([q[0] + d[1] * h, q[1] - d[0] * h])
  }
  const cap = (t, s) => { const { p: q, t: d } = along(p, t), h = wide(t); return [45, 90, 135].map(a => { const u = h * Math.sin(rad(a)) * s, v = h * Math.cos(rad(a)) * s; return [q[0] + d[0] * u - d[1] * v, q[1] + d[1] * u + d[0] * v] }) }
  if (round) return curve([...cap(from, -1), ...L, ...cap(to, 1), ...R], true)
  return [...curve(L), ['L', ...R[0]], ...curve(R).slice(1), ['Z']]
}
export const cloud = (x, y, k = 1, ky = k) => move(blob([-170, 40], [-195, -15], [-140, -60], [-80, -62], [-30, -120], [50, -112], [90, -62], [150, -62], [195, -10], [165, 42], [0, 50]), { x, y, sx: k, sy: ky })
// One drawing: region() adds an area to colour, ink() a black line (w) or black mark (fill); later is in front.
// `skip` names areas of a repeated pattern that would lie wholly behind something else.
export function drawing(id, title, key, skip = '') {
  let items = []; const all = items, out = new Set(skip.split(' '))
  return {
    id, title, key, items: all,
    region(name, colour, shape, w = 6) { if (!out.has(name)) items.push({ id: name, n: key.indexOf(colour) + 1, shape, w }) },
    ink(shape, w = 6, fill = false) { items.push({ shape, w, fill }) },
    // One heavy contour around everything drawn in it, w units outside the shapes.
    bold(draw, w = 6) {
      const was = items; items = []; try { draw() } finally { const own = items; items = was; for (const e of new Set(own.filter(i => i.id).map(i => i.w))) items.push({ shape: own.filter(i => i.id && i.w === e).flatMap(i => i.shape), w: e + 2 * w, fill: false }); items.push(...own) }
    }
  }
}
