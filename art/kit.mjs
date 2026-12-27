// The illustration kit for the drawings: a small drawing language on top of shapes.mjs, and motifs.
// scene(id, title, draw) runs `draw` with an own list of areas. r(color, shape) adds an area, ink(shape, w) a line,
// dot(x, y, r) a black mark. at(name, x, y, scale, turn, draw) moves everything inside and names the areas in it.
// Later is in front. Points are written as text: B('0,0 40,-20! 90,10') is a closed soft outline, "!" makes a corner.
import * as s from './shapes.mjs'
const COLORS = { R: 'red', O: 'orange', Y: 'yellow', S: 'sand', B: 'brown', P: 'rose', G: 'green', M: 'mint', K: 'sky', U: 'blue', L: 'lilac', E: 'grey' }
// A key has at most nine colors; a tenth becomes its nearest neighbor among those in use.
const NEAR = { E: 'LUB', B: 'ORE', M: 'KGS', K: 'UM', S: 'YOM', P: 'LRO', L: 'UP', Y: 'SO', G: 'MU', R: 'OP', O: 'RYS', U: 'KL' }
let d = null, m = [1, 0, 0, 1, 0, 0], group = '', count = null, seed = 1, line = 6
export function scene(id, title, draw) {
  d = { id, title, key: [], items: [], modern: true }; m = [1, 0, 0, 1, 0, 0]; group = 'a'; count = new Map(); seed = 1; line = 6
  for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) % 2147483647
  try { draw() } catch (e) { e.message = id + ': ' + e.message; throw e }
  return d
}
export const rnd = (a = 0, b = 1) => { seed = seed * 48271 % 2147483647; return a + (b - a) * seed / 2147483647 }
export const each = (n, f) => { for (let i = 0; i < n; i++) f(i, n > 1 ? i / (n - 1) : 0) }
const put = sh => sh.map(([o, ...v]) => { const r = [o]; for (let i = 0; i < v.length; i += 2) r.push(m[0] * v[i] + m[2] * v[i + 1] + m[4], m[1] * v[i] + m[3] * v[i + 1] + m[5]); return r })
export function r(c, shape, w = line) {
  if (!COLORS[c]) throw Error('color ' + c)
  if (d.key.length > 8 && !d.key.includes(COLORS[c])) c = [...NEAR[c], ...'EBMKSPLYGROU'].find(q => d.key.includes(COLORS[q]))
  const color = COLORS[c]
  if (!d.key.includes(color)) d.key.push(color)
  const k = (count.get(group) || 0) + 1; count.set(group, k)
  d.items.push({ id: `${group}-${k}`, n: d.key.indexOf(color) + 1, shape: put(shape), w })
}
export const ink = (shape, w = 6, fill = false) => { d.items.push({ shape: put(shape), w, fill }) }
export const dot = (x, y, rx = 7, ry = rx, rot = 0) => ink(E(x, y, rx, ry, rot), 2, true)
export function at(name, x, y, k, rot, draw) {
  const [sx, sy] = Array.isArray(k) ? k : [k, k], c = Math.cos(rot * Math.PI / 180), n = Math.sin(rot * Math.PI / 180), old = m, was = group
  const [a, b, e, f] = [c * sx, n * sx, -n * sy, c * sy]
  m = [old[0] * a + old[2] * b, old[1] * a + old[3] * b, old[0] * e + old[2] * f, old[1] * e + old[3] * f, old[0] * x + old[2] * y + old[4], old[1] * x + old[3] * y + old[5]]
  const times = (count.get('/' + name) || 0) + 1; count.set('/' + name, times); group = times > 1 ? name + times : name
  try { draw() } finally { m = old; group = was }
}
// ---- line and cut
// pen(w, draw): the areas in it have lines of width w. Far things 4 to 5, near ones 7 to 8.
export function pen(w, draw) { const was = line; line = w; try { draw() } finally { line = was } }
// bold(draw, w): one heavy contour around everything in it, w units outside the shapes; the lines within stay as they are.
export function bold(draw, w = 7) {
  const from = d.items.length; draw(); const own = d.items.splice(from)
  for (const it of own) if (it.id) d.items.push({ shape: it.shape, w: it.w + 2 * w, fill: false, around: it.id })
  d.items.push(...own)
}
// within(shape, draw): what it draws is cut off at the outline of `shape` (which is not drawn itself): stripes on a
// tiger, tiles on a roof, a pattern on a vase, a view in a window. Then draw `ink(shape)` for a clean edge.
export function within(shape, draw) {
  const from = d.items.length, by = flat(put(shape)).map(q => q.pts); draw(); const own = d.items.splice(from)
  for (const it of own) {
    const parts = flat(it.shape), out = []
    for (const { pts, closed } of parts) for (const b of by) out.push(...(closed ? common(pts, b).filter(q => Math.abs(size(q)) > (it.id ? 260 : 12)).map(q => s.poly(...thin([...q, q[0]]).slice(0, -1))) : cutLine(pts, b).map(q => s.line(...thin(q)))))
    if (out.length) d.items.push({ ...it, shape: out.flat() })
  }
}
const size = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + (x * v - u * y) / 2 }, 0)
function thin(p) {
  if (p.length < 3) return p
  const [x, y] = p[0], e = p.at(-1), dx = e[0] - x, dy = e[1] - y, l = Math.hypot(dx, dy); let far = 0, k = 0
  for (let i = 1; i < p.length - 1; i++) { const q = l > .01 ? Math.abs((p[i][0] - x) * dy - (p[i][1] - y) * dx) / l : Math.hypot(p[i][0] - x, p[i][1] - y); if (q > far) { far = q; k = i } }
  return far > .35 ? [...thin(p.slice(0, k + 1)).slice(0, -1), ...thin(p.slice(k))] : [p[0], e]
}
function flat(shape) {
  const out = []; let p = null
  for (const [o, ...v] of shape) {
    if (o === 'M') out.push(p = { pts: [v], closed: false })
    else if (o === 'L') p.pts.push(v)
    else if (o === 'Z') p.closed = true
    else { const [x, y] = p.pts.at(-1); for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t; p.pts.push([a * x + b * v[0] + c * v[2] + e * v[4], a * y + b * v[1] + c * v[3] + e * v[5]]) } }
  }
  for (const q of out) { q.pts = q.pts.filter((a, i) => !i || Math.hypot(a[0] - q.pts[i - 1][0], a[1] - q.pts[i - 1][1]) > .05); if (q.closed && Math.hypot(q.pts[0][0] - q.pts.at(-1)[0], q.pts[0][1] - q.pts.at(-1)[1]) < .05) q.pts.pop() }
  return out.filter(q => q.pts.length > (q.closed ? 2 : 1))
}
const holds = (p, [x, y]) => { let w = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], q = (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]); if (a[1] <= y) { if (b[1] > y && q > 0) w++ } else if (b[1] <= y && q < 0) w-- } return w !== 0 }
const meet = (a, b, c, e) => { const x = b[0] - a[0], y = b[1] - a[1], u = e[0] - c[0], v = e[1] - c[1], n = x * v - y * u; if (Math.abs(n) < 1e-12) return null; const t = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / n, q = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / n; return t > 0 && t < 1 && q > 0 && q < 1 ? [t, q] : null }
// What two outlines have in common (Greiner and Hormann); a hair's shift keeps corners off each other's lines.
function common(p, b) {
  p = p.map(([x, y], i) => [x + .0137 + (i % 7) * .0011, y + .0171 + (i % 5) * .0013])
  const ring = q => q.map(v => ({ p: v })), A = ring(p), C = ring(b), ins = [A.map(() => []), C.map(() => [])]; let any = false
  for (let i = 0; i < p.length; i++) for (let j = 0; j < b.length; j++) {
    const h = meet(p[i], p[(i + 1) % p.length], b[j], b[(j + 1) % b.length]); if (!h) continue
    const at = [p[i][0] + h[0] * (p[(i + 1) % p.length][0] - p[i][0]), p[i][1] + h[0] * (p[(i + 1) % p.length][1] - p[i][1])], u = { p: at, t: h[0], x: true }, v = { p: at, t: h[1], x: true }
    u.twin = v; v.twin = u; ins[0][i].push(u); ins[1][j].push(v); any = true
  }
  if (!any) return holds(b, p[0]) ? [p] : holds(p, b[0]) ? [b] : []
  const lists = [A, C].map((l, k) => { const out = l.flatMap((n, i) => [n, ...ins[k][i].sort((a, c) => a.t - c.t)]); out.forEach((n, i) => { n.next = out[(i + 1) % out.length]; n.prev = out[(i + out.length - 1) % out.length] }); return out })
  lists.forEach((l, k) => { const o = k ? p : b; for (const n of l) if (n.x) n.entry = holds(o, [(n.p[0] + n.next.p[0]) / 2, (n.p[1] + n.next.p[1]) / 2]) })
  const out = []
  for (const n of lists[0]) if (n.x && !n.used) {
    const q = []; let c = n, guard = 0
    do { c.used = c.twin.used = true; const ahead = c.entry; do { c = ahead ? c.next : c.prev; q.push(c.p) } while (!c.x && ++guard < 20000); c.used = true; c = c.twin; c.used = true } while (c !== n && c !== n.twin && ++guard < 20000)
    if (q.length > 2) out.push(q)
  }
  return out
}
function cutLine(p, b) {
  const out = []; let run = null
  for (let i = 0; i + 1 < p.length; i++) {
    const t = [0, ...b.map((c, j) => meet(p[i], p[i + 1], c, b[(j + 1) % b.length])?.[0]).filter(q => q !== undefined).sort((a, c) => a - c), 1], at = q => [p[i][0] + q * (p[i + 1][0] - p[i][0]), p[i][1] + q * (p[i + 1][1] - p[i][1])]
    for (let k = 0; k + 1 < t.length; k++) { if (t[k + 1] - t[k] < 1e-9) continue; if (holds(b, at((t[k] + t[k + 1]) / 2))) { if (!run) out.push(run = [at(t[k])]); run.push(at(t[k + 1])) } else run = null }
  }
  return out.filter(q => q.length > 1)
}
// ---- outlines
const pts = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => { const [a, b] = q.replace('!', '').split(',').map(Number); if (!(a === a && b === b)) throw Error('point ' + q); const p = [a, b]; if (q.endsWith('!')) p.corner = true; return p }) : t
function smart(t, closed) {
  let p = pts(t); const first = p.findIndex(q => q.corner)
  if (closed && first < 0) return s.curve(p, true)
  if (closed) p = [...p.slice(first), ...p.slice(0, first), p[first]]
  const out = [['M', ...p[0]]]; let run = [p[0]]
  for (let i = 1; i < p.length; i++) { run.push(p[i]); if (p[i].corner || i === p.length - 1) { if (run.length === 2) out.push(['L', ...run[1]]); else out.push(...s.curve(run).slice(1)); run = [p[i]] } }
  if (closed) out.push(['Z'])
  return out
}
export const B = t => smart(t, true)
export const O = t => smart(t, false)
export const P = t => s.poly(...pts(t))
export const L = t => s.line(...pts(t))
export const E = (x, y, rx, ry = rx, rot = 0) => s.ellipse(x, y, rx, ry, rot)
export const Q = (x, y, w, h) => s.rect(x, y, w, h)
export const RR = (x, y, w, h, q = 20) => { const k = q * .45; return [['M', x + q, y], ['L', x + w - q, y], ['C', x + w - k, y, x + w, y + k, x + w, y + q], ['L', x + w, y + h - q], ['C', x + w, y + h - k, x + w - k, y + h, x + w - q, y + h], ['L', x + q, y + h], ['C', x + k, y + h, x, y + h - k, x, y + h - q], ['L', x, y + q], ['C', x, y + k, x + k, y, x + q, y], ['Z']] }
// A door or window with a round head.
export const ARCH = (x, y, w, h, k = 1) => [['M', x, y + h], ['L', x, y + w / 2 * k], ['C', x, y - w * .17 * k, x + w, y - w * .17 * k, x + w, y + w / 2 * k], ['L', x + w, y + h], ['Z']]
export const T = (t, w, from = 0, to = 1, round = true) => s.tube(pts(t), w, from, to, round)
export const PET = (x, y, a, r0, r1, w, b) => s.petal(x, y, a, r0, r1, w, b)
export const SEC = (x, y, r0, r1, a, b) => s.sector(x, y, r0, r1, a, b)
export const ARC = (x, y, q, a, b) => [['M', ...s.polar(x, y, q, a)], ...s.arc(x, y, q, a, b)]
export const STAR = (x, y, q, n = 5, i = .5, t = -90) => s.star(x, y, q, n, i, t)
export const NG = (x, y, q, n = 6, t = -90) => s.poly(...Array.from({ length: n }, (_, i) => s.polar(x, y, q, t + i * 360 / n)))
export const pol = s.polar
export const along = (t, u) => s.along(pts(t), u)
// The mirrored twin of a shape about x = axis.
export const F = (sh, axis = 0) => sh.map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? q : 2 * axis - q)])
export const pair = (c, sh, w) => { r(c, sh, w); r(c, F(sh), w) }
export const pairInk = (sh, w, f) => { ink(sh, w, f); ink(F(sh), w, f) }
// FUR(points, step, l, lean): a closed outline whose edge is pointed tufts, one every `step` units, `l` long, leaning along
// the way (lean 0 to 1.5): fur lies from the head to the tail, so order the points that way. A stretch between two "!" corners that
// start with "_" stays smooth: '0,0! 90,10 200,0_! 260,80 200,160!'  (from 200,0 on it is smooth up to the next corner).
export function FUR(t, step = 60, l = 34, lean = .8) {
  const raw = typeof t === 'string' ? t.trim().split(/\s+/) : t, soft = raw.map(q => typeof q === 'string' && q.includes('_')), p = pts(typeof t === 'string' ? t.replace(/_/g, '') : t)
  if (!p.some(q => q.corner)) p[0].corner = true
  const f = p.findIndex(q => q.corner), q = [...p.slice(f), ...p.slice(0, f), p[f]], calm = [...soft.slice(f), ...soft.slice(0, f)]; const side = size(flat([...s.curve(q), ['Z']])[0].pts) < 0 ? -1 : 1, out = [['M', ...q[0]]]; let run = [q[0]], from = 0
  for (let i = 1; i < q.length; i++) {
    run.push(q[i]); if (!q[i].corner && i < q.length - 1) continue
    if (calm[from]) out.push(...(run.length === 2 ? [['L', ...run[1]]] : s.curve(run).slice(1)))
    else {
      const way = flat(run.length === 2 ? s.line(...run) : s.curve(run))[0].pts, len = [0]; for (let k = 1; k < way.length; k++) len.push(len[k - 1] + Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]))
      const all = len.at(-1), n = Math.max(1, Math.round(all / step)), at = u => { let k = 1; while (k < len.length - 1 && len[k] < u) k++; const e = (u - len[k - 1]) / (len[k] - len[k - 1] || 1), [a, b] = [way[k - 1], way[k]], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, (b[0] - a[0]) / h, (b[1] - a[1]) / h] }
      for (let k = 0; k < n; k++) {
        const a = at(all * k / n), b = at(all * (k + 1) / n), h = l * [1, .72, .9, .64][k % 4], w = all / n, e = at(all * (k + .62) / n), g = h * side, tip = [e[0] + e[3] * g + e[2] * lean * h, e[1] - e[2] * g + e[3] * lean * h]
        out.push(['C', a[0] + a[2] * w * .35 + a[3] * g * .3, a[1] + a[3] * w * .35 - a[2] * g * .3, tip[0] - e[2] * h * .7 - e[3] * g * .12, tip[1] - e[3] * h * .7 + e[2] * g * .12, ...tip], ['C', tip[0] - e[2] * h * .35 - e[3] * g * .4, tip[1] - e[3] * h * .35 + e[2] * g * .4, b[0] - b[2] * w * .1 + b[3] * g * .12, b[1] - b[3] * w * .1 - b[2] * g * .12, b[0], b[1]])
      }
    }
    run = [q[i]]; from = i
  }
  return [...out, ['Z']]
}
// ---- textures: short lines, and fields of small shapes to be cut with within()
// n ticks along the points, `l` long, at `turn` degrees to the way (90 = to its right); fur, grass, bark, stitches.
export const TICKS = (t, n, l = 26, turn = 60) => s.join(...Array.from({ length: n }, (_, i) => { const { p, t: v } = along(t, (i + .5) / n), a = Math.atan2(v[1], v[0]) * 180 / Math.PI + turn, q = l * (i % 3 === 1 ? .7 : 1); return L([p, s.polar(p[0], p[1], q, a)]) }))
export const ticks = (t, n, l = 26, turn = 60, w = 4) => ink(TICKS(t, n, l, turn), w)
// Rows of overlapping scallops from the bottom up: scales, roof tiles, feathers. `long` stretches them downwards.
export const scallops = (c, c2, x, y, w, h, q, long = 1) => { const step = q * .9 * long, rows = Math.ceil(h / step) + 1; for (let j = rows; j >= 0; j--) for (let i = -1; i <= w / q + 1; i++) { const u = x + i * q + (j % 2 ? q / 2 : 0), v = y + j * step; r((i + j) & 1 ? c : c2, [['M', u, v - step], ['L', u + q, v - step], ['L', u + q, v], ['C', u + q, v + q * .62 * long, u, v + q * .62 * long, u, v], ['Z']]) } }
// Stripes across a box at `turn` degrees.
export const stripes = (cs, x, y, w, h, n, turn = 0) => at('stripes', x + w / 2, y + h / 2, 1, turn, () => { const q = Math.hypot(w, h), k = turn % 90 ? q : turn % 180 ? h : w, z = turn % 90 ? q : turn % 180 ? w : h; each(n, i => r(cs[i % cs.length], Q(-k / 2 + i * k / n, -z / 2, k / n, z))) })
// ---- settings
export const bg = (c, w) => r(c, Q(0, 0, 1500, 1500), w)
export const land = (c, t, y = 1510, w) => { const p = pts(t); r(c, [...s.curve(p), ['L', p.at(-1)[0], y], ['L', p[0][0], y], ['Z']], w) }
export const wall = (c, y0, y1) => r(c, Q(-10, y0, 1520, y1 - y0))
export const sun = (x, y, q, c = 'Y', rays = 0, c2 = 'O') => at('sun', x, y, 1, 0, () => { each(rays, i => r(c2, PET(0, 0, i * 360 / rays, q + 16, q * 1.75, q * .42, .4))); r(c, E(0, 0, q)) })
export const moon = (x, y, q, c = 'Y', rot = -20) => at('moon', x, y, q / 100, rot, () => r(c, [['M', 30, -95], ['C', -150, -120, -150, 120, 30, 95], ['C', -50, 50, -50, -50, 30, -95], ['Z']]))
export const star = (x, y, q, c = 'Y', n = 5, i = .48) => r(c, STAR(x, y, q, n, i))
export const cloud = (x, y, k = 1, c = 'M', v = 0) => at('cloud', x, y, k, 0, () => r(c, B(['-170,40 -195,-15 -140,-60 -80,-62 -30,-120 50,-112 90,-62 150,-62 195,-10 165,42 0,50', '-200,30! -190,-10 -130,-20 -90,-70 -20,-60 30,-90 100,-50 130,-15 200,30!', '-160,30 -170,-20 -110,-60 -50,-40 0,-90 70,-60 80,-20 150,-20 160,30 60,55 -60,50', '-230,20 -140,-20 -40,-12 60,-34 160,-14 240,16 120,36 -40,28'][v])))
export const birds = (x, y, k = 1, n = 3) => at('birds', x, y, k, 0, () => each(n, i => ink(O(`${i * 90 - 42},${(i % 2) * 50 - 12} ${i * 90 - 20},${(i % 2) * 50 - 24} ${i * 90},${(i % 2) * 50} ${i * 90 + 20},${(i % 2) * 50 - 24} ${i * 90 + 42},${(i % 2) * 50 - 12}`), 7)))
export const ripple = (x, y, w = 60, k = 6) => ink(O([[x - w, y], [x - w / 2, y - w * .2], [x, y], [x + w / 2, y - w * .2], [x + w, y]]), k)
export const glint = (c, x, y, w, h = 26) => r(c, s.curve([[x - w, y], [x - w * .5, y - h], [x + w * .3, y - h * 1.1], [x + w, y], [x + w * .4, y + h], [x - w * .4, y + h * 1.05]], true))
export const waves = (c, y, a = 20, step = 100, x0 = -40) => land(c, Array.from({ length: Math.ceil(1640 / step) + 1 }, (_, i) => [x0 + i * step, y + (i % 2 ? -a : a)]))
// ---- plants (x, y is the foot)
export const fir = (x, y, h, c = 'G', c2 = c, n = 3) => at('fir', x, y, h / 400, 0, () => { r('B', Q(-32, -70, 64, 70)); each(n, i => { const a = 150 - i * 100 / n, t = -50 - i * 250 / n; r(i % 2 ? c2 : c, B(`0,${t - 330 / n - 30}! ${a * .45},${t - 90 / n * 1.5} ${a},${t}! 0,${t + 16} ${-a},${t}! ${-a * .45},${t - 90 / n * 1.5}`)) }) })
export const tree = (x, y, h, c = 'G', v = 0, c2 = c) => at('tree', x, y, h / 400, 0, () => {
  r('B', B('-24,0! -16,-90 -22,-200! 22,-200! 16,-90 26,0!'))
  if (v === 0) r(c, B('-60,-130 -130,-160 -140,-230 -110,-290 -70,-360 0,-390 70,-360 120,-300 140,-230 120,-160 50,-130 0,-145'))
  if (v === 1) { r(c, E(-70, -200, 78)); r(c2, E(74, -210, 80)); r(c, E(0, -300, 92)) }
  if (v === 2) r(c, B('0,-400! 60,-300 78,-190 40,-110 -40,-110 -78,-190 -60,-300'))
  if (v === 3) { r(c, B('-150,-150 -120,-190 0,-200 120,-190 150,-150 0,-135')); r(c2, B('-110,-240 -80,-275 0,-285 90,-275 115,-240 0,-225')); r(c, B('-70,-325 0,-385 70,-325 0,-305')) }
  if (v === 4) { r(c, B('-150,-190 -110,-300 0,-370 110,-300 150,-190 90,-150 40,-180 0,-150 -40,-180 -90,-150')); r(c2, B('-70,-240 -20,-310 60,-280 40,-230 -20,-215')) }
})
export const palm = (x, y, h, lean = 40, c = 'G', c2 = 'M') => at('palm', x, y, h / 400, 0, () => { each(5, i => r(i % 2 ? 'S' : 'B', T(`0,0 ${lean * .3},-140 ${lean},-300`, [26, 21, 17], i / 5, (i + 1) / 5, false))); each(7, i => { const a = [-200, -168, -135, -90, -45, -12, 20][i]; r(i % 2 ? c2 : c, PET(lean, -304, a, 0, 175, 62, .5)) }); r('O', E(lean - 14, -292, 19)); r('O', E(lean + 20, -288, 19)) })
export const bush = (x, y, w, c = 'G', v = 0) => at('bush', x, y, w / 200, 0, () => r(c, B(['-100,0! -112,-50 -70,-90 -30,-84 0,-118 45,-96 80,-84 112,-44 100,0!', '-100,0! -96,-60 -40,-104 30,-104 92,-66 100,0!', '-100,0! -120,-34 -84,-58 -80,-96 -30,-92 0,-122 34,-94 78,-98 84,-60 120,-36 100,0!'][v])))
export const blades = (x, y, h, n = 5, c = 'G', c2 = c, spread = 70) => at('blades', x, y, 1, 0, () => each(n, i => { const a = -90 + (n > 1 ? (i / (n - 1) - .5) * spread : 0); r(i % 2 ? c2 : c, PET((i - (n - 1) / 2) * h * .13, 0, a, 0, h * (i % 2 ? .8 : 1), h * .24, .35)) }))
export const tuft = (x, y, k = 1) => ink(s.join(L([[x - 20 * k, y - 34 * k], [x, y]]), L([[x, y - 48 * k], [x, y]]), L([[x + 22 * k, y - 32 * k], [x, y]])), 6)
export const leaf = (x, y, a, l, w = l * .45, c = 'G', vein = false) => { r(c, PET(x, y, a, 0, l, w, .45)); if (vein) ink(L([s.polar(x, y, l * .12, a), s.polar(x, y, l * .74, a)]), 4) }
// A stem along the points with leaves on both sides.
export const sprig = (t, n, l, c = 'G', c2 = c, w = 8, both = true, turn = 48) => at('sprig', 0, 0, 1, 0, () => { ink(O(t), w); each(n, i => { const u = (i + .7) / (n + .4), { p, t: v } = along(t, u), a = Math.atan2(v[1], v[0]) * 180 / Math.PI, q = l * (1 - u * .35); if (both || i % 2) leaf(p[0], p[1], a - turn, q, q * .46, c); if (both || i % 2 === 0) leaf(p[0], p[1], a + turn, q, q * .46, c2) }); const e = pts(t).at(-1), { t: v } = along(t, 1); leaf(e[0], e[1], Math.atan2(v[1], v[0]) * 180 / Math.PI, l * .7, l * .32, c) })
// ---- blossoms (x, y is the middle)
export const daisy = (x, y, q, n = 8, c = 'P', heart = 'Y', c2 = c, wide = 1) => at('daisy', x, y, 1, 0, () => { each(n, i => r(i % 2 ? c2 : c, PET(0, 0, i * 360 / n - 90, q * .22, q, wide * q * 1.98 * Math.sin(Math.PI / n), .62))); r(heart, E(0, 0, q * .3)) })
export const tulip = (x, y, q, c = 'R', c2 = c, a = 0) => at('tulip', x, y, q / 100, a, () => { r(c2, B('0,-110! -40,-40 0,60! 40,-40')); r(c, B('-70,-90! -30,-60 0,20 0,90! -60,80 -86,10')); r(c, B('70,-90! 30,-60 0,20 0,90! 60,80 86,10')) })
export const rose = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('rose', x, y, q / 100, a, () => { each(5, i => r(i % 2 ? c : c2, E(...s.polar(0, 0, 54, i * 72), 50))); r(c, E(0, 0, 58)); r(c2, B('-44,-10 -10,-46 40,-22 38,20 0,44 -30,30')); r(c, B('-20,-4 4,-24 24,0 6,22 -14,14')) })
export const poppy = (x, y, q, c = 'R', c2 = c, h = 'E') => at('poppy', x, y, q / 100, 0, () => { r(c2, B('-60,-30 -70,-90 0,-104 70,-90 60,-30 0,10')); r(c, B('-100,-30 -60,-52 0,0 -10,70 -70,70 -104,20')); r(c, B('100,-30 60,-52 0,0 10,70 70,70 104,20')); r(h, E(0, 0, 27)) })
export const bell = (x, y, q, c = 'L', c2 = 'P', a = 0) => at('bell', x, y, q / 100, a, () => { r(c2, E(0, 52, 56, 22)); r(c, B('-14,-70 14,-70 44,-20 52,30 78,64! 40,54 20,72! 0,56 -20,72! -40,54 -78,64! -52,30 -44,-20')) })
export const lavender = (x, y, h, c = 'L', c2 = 'P', n = 5) => at('lavender', x, y, h / 400, 0, () => { ink(L('0,0 0,-380'), 7); each(n, i => { const t = -170 - i * 200 / n, w = 40 - i * 16 / n; r(i % 2 ? c2 : c, PET(0, t, -150, 0, w * 1.6, w)); r(i % 2 ? c2 : c, PET(0, t, -30, 0, w * 1.6, w)) }); r(c, PET(0, -360, -90, 0, 66, 36)) })
export const mush = (x, y, h, c = 'R', spots = 'S', stem = 'S') => at('mush', x, y, h / 200, 0, () => { r(stem, B('-26,0! -20,-60 -24,-110! 24,-110! 20,-60 30,0!')); r(c, B('-100,-98! -84,-160 -30,-198 30,-198 84,-160 100,-98! 0,-84')); each(3, i => r(spots, E([-48, 4, 54][i], [-128, -160, -128][i], [16, 19, 15][i]))) })
export const rock = (x, y, w, c = 'E', c2 = c) => at('rock', x, y, w / 200, 0, () => { r(c, P('-100,0 -84,-60 -20,-92 14,-40 6,0')); r(c2, P('-20,-92 54,-78 100,-30 104,0 6,0 14,-40')) })
export const stone = (x, y, w, h = w * .6, c = 'E') => r(c, s.curve([[x - w / 2, y], [x - w * .4, y - h * .7], [x - w * .05, y - h], [x + w * .36, y - h * .78], [x + w / 2, y - h * .1], [x + w * .2, y + h * .06], [x - w * .25, y + h * .08]], true))
// ---- buildings and things (x, y: the middle of the foot)
export const pane = (x, y, w, h, cols = 2, rows = 2, c = 'Y', c2 = c, frame = 0) => { if (frame) r(frame, Q(x - 16, y - 16, w + 32, h + 32)); each(cols, i => each(rows, j => r((i + j) % 2 ? c2 : c, Q(x + i * w / cols, y + j * h / rows, w / cols, h / rows)))) }
export const house = (x, y, w, h, { c = 'S', roof = 'R', door = 'B', win = 'Y', chimney = 0, pitch = .55, over = .1, n = 2 } = {}) => at('house', x, y, 1, 0, () => {
  if (chimney) r(chimney, Q(w * .2, -h - w * pitch * .85, w * .13, w * pitch * .7))
  r(c, Q(-w / 2, -h, w, h)); r(roof, s.poly([-w * (.5 + over), -h + w * .04], [0, -h - w * pitch], [w * (.5 + over), -h + w * .04]))
  if (door) r(door, ARCH(-w * .1, -h * .58, w * .2, h * .58)); if (n > 0) each(n, i => { const a = n === 1 ? w * .2 : (i ? w * .2 : -w * .4); pane(a, -h * .66, w * .19, h * .3, 2, 1, win) })
})
export const fence = (x, y, n, h = 120, c = 'S', step = 62, rail = c) => at('fence', x, y, 1, 0, () => { r(rail, Q(-20, -h * .72, n * step + 8, h * .16)); r(rail, Q(-20, -h * .34, n * step + 8, h * .16)); each(n, i => r(c, s.poly([i * step, 0], [i * step, -h * .85], [i * step + step * .3, -h], [i * step + step * .6, -h * .85], [i * step + step * .6, 0]))) })
export const planks = (c, c2, x, y, w, h, n, across = false) => each(n, i => r(i % 2 ? c2 : c, across ? Q(x, y + i * h / n, w, h / n) : Q(x + i * w / n, y, w / n, h)))
export const bricks = (c, c2, x, y, w, h, cols, rows) => { const a = w / cols, b = h / rows; each(rows, j => each(cols + (j % 2 ? 1 : 0), i => { const x0 = Math.max(x, x + (i - (j % 2 ? .5 : 0)) * a), x1 = Math.min(x + w, x + (i + 1 - (j % 2 ? .5 : 0)) * a); r((i + j * 2) % 3 ? c : c2, Q(x0, y + j * b, x1 - x0, b)) })) }
// A floor in perspective.
export const floor = (c, c2, y, n = 7, rows = 3, vx = 750, bottom = 1510) => each(rows, j => { const f = v => y + (bottom - y) * (v / rows) ** 1.5, a = f(j), b = f(j + 1), wide = q => 260 + (q - y) * .62; each(n, i => { const e = (k, q) => vx + (k - n / 2) * wide(q) * 7 / n; r((i + j) % 2 ? c : c2, s.poly([i ? e(i, a) : -10, a], [i === n - 1 ? 1510 : e(i + 1, a), a], [i === n - 1 ? 1510 : e(i + 1, b), b], [i ? e(i, b) : -10, b])) }) })
export const boards = (c, c2, y, n = 4, bottom = 1510) => each(n, i => { const h = (bottom - y) / n; r(i % 2 ? c2 : c, Q(-10, y + i * h, 1520, h)); ink(L([[(i * 430 + 250) % 1400, y + i * h], [(i * 430 + 250) % 1400, y + i * h + h]]), 5) })
export const checks = (c, c2, x, y, w, h, cols, rows) => each(rows, j => each(cols, i => r((i + j) % 2 ? c2 : c, Q(x + i * w / cols, y + j * h / rows, w / cols, h / rows))))
// A turned vessel: `t` is the right side of its outline from the rim to the foot.
export const turned = (c, t, w) => { const p = pts(t); const right = smart(p, false), left = p.map(q => { const v = [-q[0], q[1]]; if (q.corner) v.corner = true; return v }).reverse(); r(c, [...right, ['L', ...left[0]], ...smart(left, false).slice(1), ['Z']], w) }
export const belt = (c, x, y, w, h, sag = 14) => r(c, [['M', x - w, y], ['C', x - w * .5, y + sag, x + w * .5, y + sag, x + w, y], ['L', x + w, y + h], ['C', x + w * .5, y + h + sag, x - w * .5, y + h + sag, x - w, y + h], ['Z']])
export const pot = (x, y, w, c = 'O', c2 = c) => at('pot', x, y, w / 200, 0, () => { r(c, P('-82,-130 82,-130 60,0 -60,0')); r(c2, RR(-100, -176, 200, 52, 14)) })
export const cup = (x, y, w, c = 'R', c2 = 'Y', drink = 'B') => at('cup', x, y, w / 200, 0, () => { r(c, B('80,-150 150,-160 168,-100 130,-50 70,-40! 74,-64! 116,-76 132,-108 118,-130 82,-122!')); r(c, B('-100,-170! -92,-70 -64,0! 64,0! 92,-70 100,-170!')); belt(c2, 0, -104, 95, 34, 12); r(drink, E(0, -170, 100, 26)) })
export const steam = (x, y, k = 1) => at('steam', x, y, k, 0, () => each(3, i => ink(O(`${i * 50 - 50},0 ${i * 50 - 66},-34 ${i * 50 - 36},-70 ${i * 50 - 52},-108`), 7)))
export const candle = (x, y, h, c = 'S', w = 46) => at('candle', x, y, 1, 0, () => { r(c, Q(-w / 2, -h, w, h)); ink(L([[0, -h], [0, -h - 24]]), 6); r('O', PET(0, -h - 14, -90, 0, w * 2.3, w * 1.1, .35)); r('Y', PET(0, -h - 18, -90, 0, w * 1.2, w * .56, .35)) })
export const book = (x, y, w, h, c = 'R', c2 = 'Y') => at('book', x, y, 1, 0, () => { r(c, Q(-w / 2, -h, w, h)); r(c2, Q(-w / 2 + w * .16, -h, w * .12, h)) })
export const shelfRow = (x, y, list, h0 = 190) => at('books', x, y, 1, 0, () => { let q = 0; for (const [i, c] of [...list].entries()) { const w = 44 + (i * 37 % 4) * 9, h = h0 - (i * 53 % 5) * 13; if (c === '/') { r('Y', s.poly([q, 0], [q + 60, -h0 * .82], [q + 100, -h0 * .74], [q + 44, 0])); q += 104; continue } r(c, Q(q, -h, w, h)); if (i % 3 === 0) r('S', Q(q, -h * .78, w, 32)); q += w } })
export const curtain = (x, y, w, h, c = 'R', c2 = 'P', side = 1, n = 4) => at('curtain', x, y, [side, 1], 0, () => each(n, i => { const a = w * i / n, b = w * (i + 1) / n; r(i % 2 ? c2 : c, B(`${a},0! ${b},0! ${b * .92},${h * .3} ${b * .5},${h * .62}! ${b * .62},${h * .82} ${b * .8},${h}! ${a * .8},${h}! ${a * .62},${h * .82} ${a * .5},${h * .62}! ${a * .92},${h * .3}`)) }))
export const frame = (x, y, w, h, c = 'B', inner = 'K') => { r(c, Q(x, y, w, h)); r(inner, Q(x + 24, y + 24, w - 48, h - 48)) }
export const bunting = (x0, y0, x1, y1, n, sag, colors) => { const f = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)]; ink(s.curve(Array.from({ length: 9 }, (_, i) => f(i / 8))), 6); each(n, i => { const a = f((i + .12) / n), b = f((i + .88) / n); r(colors[i % colors.length], s.poly(a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.abs(x1 - x0) / n * .95])) }) }
export const lantern = (x, y, k = 1, c = 'R', c2 = 'Y') => at('lantern', x, y, k, 0, () => { ink(L('0,-120 0,-90'), 7); r(c2, Q(-30, -94, 60, 22)); each(3, i => r(i % 2 ? c2 : c, [['M', [-34, -20, 20][i], -72], ['C', [-120, -36, 36][i], -50, [-120, -36, 36][i], 50, [-34, -20, 20][i], 72], ['L', [-20, 20, 34][i], 72], ['C', [-36, 36, 120][i], 50, [-36, 36, 120][i], -50, [-20, 20, 34][i], -72], ['Z']])); r(c2, Q(-30, 72, 60, 22)); ink(L('0,94 0,136'), 7) })
// ---- creatures
export const eye = (x, y, q = 9) => { ink(E(x, y, q), 2, true) }
export const fish = (x, y, k = 1, rot = 0, c = 'O', c2 = 'Y', v = 0) => at('fish', x, y, k, rot, () => {
  if (v === 0) { r(c2, B('62,0! 90,-40 150,-76! 134,0 150,76! 90,40')); r(c2, B('-20,-50! 20,-96 60,-70! 50,-34!')); r(c, B('-110,4! -60,-50 10,-62 80,-6 80,8 10,62 -60,50')); r(c2, B('-34,-57! -18,-20 -18,20 -34,57! 0,61 24,56! 36,20 36,-20 24,-56! 0,-61')); eye(-72, -10) }
  if (v === 1) { r(c2, B('50,0! 90,-50 140,-84! 122,0 140,84! 90,50')); r(c, B('-90,0! -40,-90 10,-130! 40,-70 74,0 40,70 10,130! -40,90')); r(c2, B('-30,-80! -4,0 -30,80! 12,100 6,0 12,-100')); eye(-56, -14) }
  if (v === 2) { r(c2, B('80,0! 110,-40 176,-62! 156,0 176,62! 110,40')); r(c, B('-140,4! -80,-32 20,-38 100,-4 100,6 20,38 -80,34')); r(c2, B('-60,-4 10,-20 74,0 10,20')); eye(-102, -6) }
  if (v === 3) { r(c2, B('76,0! 110,-50 160,-70! 146,0 160,70! 110,50')); r(c2, B('-10,-70! 10,-110 50,-90 50,-50!')); r(c, E(0, 0, 96, 78)); each(3, i => r(c2, E(-10 + i * 30, [-30, 6, 36][i], 15))); eye(-58, -16) }
})
export const flutter = (x, y, k = 1, rot = 0, c = 'O', c2 = 'Y') => at('flutter', x, y, k, rot, () => { pair(c, B('8,0! 40,-80 100,-96 112,-50 70,0! ')); pair(c2, B('8,4! 70,4! 92,40 60,82 22,56')); pair(c2, E(72, -52, 18)); r('B', E(0, 4, 13, 50)); pairInk(O('3,-42 14,-74 30,-88'), 5) })
export const birdie = (x, y, k = 1, c = 'U', c2 = 'O', c3 = 'Y') => at('birdie', x, y, k, 0, () => { r(c, B('60,10! 150,-20! 160,20! 70,44!')); r(c, B('-84,-40 -60,-84 -10,-80 20,-40 70,0 60,50 0,70 -56,44 -74,0')); r(c2, B('-66,-10! -30,-6 -6,20 0,68! -50,48 -74,10')); r(c3, B('0,-24! 60,-10 90,26! 30,34 2,10')); r('Y', P('-84,-54 -124,-40 -80,-32')); eye(-52, -50); ink(L('-10,68 -14,98'), 6); ink(L('14,66 12,98'), 6) })
export const cat = (x, y, k = 1, c = 'O', c2 = 'S', v = 0) => at('cat', x, y, k, 0, () => {
  r(c, B(v ? '80,-10 150,-30 170,-110 140,-160 118,-140 136,-100 116,-54 70,-50' : '-70,-10 -150,-24 -180,-90 -150,-130 -130,-110 -146,-84 -120,-50 -70,-50'))
  r(c, B('-60,-190 -90,-90 -96,0! 96,0! 90,-90 60,-190 0,-215')); r(c2, B('-34,-170 0,-150 34,-170 44,-90 0,-50 -44,-90'))
  r(c, B('-84,-250 -92,-350! -40,-318 40,-318 92,-350! 84,-250 50,-190 0,-178 -50,-190')); pair(c2, P('74,-326 48,-308 78,-292'))
  eye(-34, -262); eye(34, -262); r('P', B('-14,-236! 14,-236! 0,-218!')); ink(O('-22,-204 -10,-200 0,-214 10,-200 22,-204'), 5); pairInk(L('46,-226 96,-234'), 4); pairInk(L('46,-216 94,-208'), 4)
  r(c, B('-60,0! -56,-34 -30,-40 -8,-28 -6,0!')); r(c, B('60,0! 56,-34 30,-40 8,-28 6,0!'))
})
