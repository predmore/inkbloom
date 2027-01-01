import { ARC, ARCH, B, E, F, L, O, P, PET, Q, RR, SEC, STAR, T, along, belt, bg, blades, bold, each, fir, glint, land, pen, pol, rnd, scene, star, short, wall } from '../kit.mjs'
import * as kit from '../kit.mjs'
// zoom(x, y, k, X, Y, draw) scales what it draws by k and moves its point x, y to X, Y, like at(), but the names of the areas stay.
let view = null
const seen = sh => view ? sh.map(([o, ...v]) => [o, ...v.map((n, i) => i % 2 ? view.Y + (n - view.y) * view.k : view.X + (n - view.x) * view.k)]) : sh
const zoom = (x, y, k, X, Y, draw) => { view = { x, y, k, X, Y }; try { draw() } finally { view = null } }
const r = (c, sh, w) => kit.r(c, seen(sh), w), ink = (sh, w, fill) => kit.ink(seen(sh), w, fill), within = (sh, draw) => kit.within(seen(sh), draw), dot = (x, y, a = 7, b = a, t = 0) => ink(E(x, y, a, b, t), 2, true)
const at = (name, x, y, s, a, draw) => { const v = view; if (!v) return kit.at(name, x, y, s, a, draw); view = null; try { kit.at(name, v.X + (x - v.x) * v.k, v.Y + (y - v.y) * v.k, s * v.k, a, draw) } finally { view = v } }
// ---- Drawing buildings in true perspective. A `map` takes a point of a wall, floor or drum to the page; on(map, draw) sets it,
// A(color, shape) adds an area, I(shape, w) a line, cut(shape, draw) cuts, all through the map in force. On a wall x runs along it
// and y is minus the height, so a wall is drawn upright and flat, like an elevation, and the map gives the perspective.
let map = null
const warp = sh => {
  if (!map) return sh
  let p, first; const out = []
  const straight = (a, b) => { if (!map.bend) return out.push(['L', ...map(...b)]); for (let k = 1; k <= 16; k++) out.push(['L', ...map(a[0] + (b[0] - a[0]) * k / 16, a[1] + (b[1] - a[1]) * k / 16)]) }
  for (const [o, ...v] of sh) {
    if (o === 'M') { p = first = v; out.push(['M', ...map(...v)]) } else if (o === 'L') { straight(p, v); p = v } else if (o === 'Z') { if (map.bend) straight(p, first); out.push(['Z']); p = first } else {
      const f = (t, i) => (1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * v[i] + 3 * (1 - t) * t * t * v[2 + i] + t ** 3 * v[4 + i], g = (t, i) => 3 * (1 - t) ** 2 * (v[i] - p[i]) + 6 * (1 - t) * t * (v[2 + i] - v[i]) + 3 * t * t * (v[4 + i] - v[2 + i])
      for (let k = 0; k < 3; k++) { const a = k / 3, b = a + 1 / 3; out.push(['C', ...map(f(a, 0) + g(a, 0) / 9, f(a, 1) + g(a, 1) / 9), ...map(f(b, 0) - g(b, 0) / 9, f(b, 1) - g(b, 1) / 9), ...map(f(b, 0), f(b, 1))]) }
      p = [v[4], v[5]]
    }
  }
  return out
}
const on = (f, draw) => { const was = map; map = f; try { draw() } finally { map = was } }
const A = (c, sh, w) => r(c, warp(sh), w), I = (sh, w = 4, fill = false) => ink(warp(sh), w, fill), cut = (sh, draw) => within(warp(sh), draw)
// camera(eye x, y, z, turn to the right, focal length, middle x, horizon y): (X, Y up, Z away) to the page; uprights stay upright.
const camera = (ex, ey, ez, turn, f, cx, cy) => { const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180); return (X, Y, Z) => { const x = X - ex, z = Z - ez, q = Math.max(1, x * s + z * c); return [cx + f * (x * c - z * s) / q, cy - f * (Y - ey) / q] } }
const plane = (c, o, u, v = [0, -1, 0]) => (a, b) => c(o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1], o[2] + a * u[2] + b * v[2])
const front = (c, z, x = 0) => plane(c, [x, 0, z], [1, 0, 0]), side = (c, x, z = 0) => plane(c, [x, 0, z], [0, 0, 1]), ground = (c, y = 0) => plane(c, [0, y, 0], [1, 0, 0], [0, 0, 1])
const S3 = (c, col, pts, w) => r(col, P(pts.map(q => c(...q))), w), L3 = (c, pts, w = 4) => ink(L(pts.map(q => c(...q))), w)
// A box: its right or left side, top and front, as far as the eye sees them.
const box = (c, x0, x1, y0, y1, z0, z1, cf, cs = cf, ct = cs, see = 'rt', w) => {
  if (see.includes('t')) S3(c, ct, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], w)
  if (see.includes('r')) S3(c, cs, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], w)
  if (see.includes('l')) S3(c, cs, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], w)
  S3(c, cf, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], w)
}
// A drum of radius q about x: (degrees from the front, y) to the page; k is how round its rings look at a height, from the horizon.
const drum = (x, q, hor, k) => Object.assign((a, y) => [x + q * Math.sin(a * Math.PI / 180), y + (y - hor) * k * Math.cos(a * Math.PI / 180)], { bend: true })
const J = (...s) => s.flat()
// ---- textures in ink, open so that they never fence in crumbs
const wallwork = (x, y, w, h, bw, bh, p = .4, k = 4) => { const s = []; each(Math.round(h / bh), j => { for (let u = x - (j % 2 ? bw / 2 : 0); u < x + w; u += bw) if (rnd() < p) { const a = Math.max(x, u), b = Math.min(x + w, u + bw), v = y + (j + 1) * bh; if (b - a < bw * .3) continue; s.push(L([[a + 3, v], [b, v], ...(rnd() < .6 && u + bw < x + w - 4 ? [[b, v - bh + 4]] : [])])) } }); if (s.length) I(J(...s), k) }
const scales = (x, y, w, h, q, p = 1, k = 4, deep = .55) => { const s = [], n = Math.floor(h / (q * .8)); each(n, j => { for (let u = x - (j % 2 ? q / 2 : 0); u < x + w; u += q) if (rnd() < p) { const v = y + j * q * .8 + 6; s.push([['M', u + q * .16, v], ['C', u + q * .2, v + q * deep, u + q * .8, v + q * deep, u + q * .84, v]]) } }); if (s.length) I(J(...s), k) }
// ---- foliage: an outline of n round lobes, and crowns made of it
const lobes = (x, y, rx, ry, n, d = .42, t = -90, rough = .06) => { const p = Array.from({ length: n }, (_, i) => { const a = (t + (i + rnd(-.16, .16) * (rough ? 1 : 0)) * 360 / n) * Math.PI / 180, q = 1 + rnd(-rough, rough); return [Math.cos(a) * q, Math.sin(a) * q] }), out = [['M', x + p[0][0] * rx, y + p[0][1] * ry]]; p.forEach((a, i) => { const b = p[(i + 1) % n], h = 1 + d; out.push(['C', x + a[0] * h * rx, y + a[1] * h * ry, x + b[0] * h * rx, y + b[1] * h * ry, x + b[0] * rx, y + b[1] * ry]) }); return [...out, ['Z']] }
// curls: chains of small bumps inside a crown, like the edge of the clusters in front; crown: a mass of leaves; bloom: a small flower.
const curls = (x, y, rx, ry, n, q = 24, k = 4) => I(J(...Array.from({ length: n }, (_, i) => { const a = i * 2.4 + .6, l = Math.sqrt((i + .5) / n) * .66, u = x + Math.cos(a) * rx * l, v = y + Math.sin(a) * ry * l, t = rnd(-30, 30), at = [[-1.25, .5], [-.62, -.28], [.3, -.36], [1.1, .3]].slice(i % 3 === 2 ? 1 : 0).map(([c, d]) => { const e = t * Math.PI / 180; return [u + q * (c * Math.cos(e) - d * Math.sin(e)), v + q * (c * Math.sin(e) + d * Math.cos(e))] }); return [['M', ...at[0]], ...at.slice(1).map((p, k) => { const o = at[k], nx = (p[1] - o[1]) * .75, ny = -(p[0] - o[0]) * .75; return ['C', o[0] + nx, o[1] + ny, p[0] + nx, p[1] + ny, ...p] })] })), k)
const crown = (c, x, y, rx, ry, n = 0, m = 5, q = 24) => { A(c, lobes(x, y, rx * .9, ry * .9, n || Math.round((rx + ry) / 28), .3, rnd(0, 40), .07)); if (m) curls(x, y, rx, ry, m, q) }
const bloom = (c, x, y, q, n = 5, t = rnd(0, 70), deep = .43) => { A(c, lobes(x, y, q * .56, q * .56, n, 1.15, t, 0)); I(J(...Array.from({ length: n }, (_, i) => L([pol(x, y, q * .56, t + i * 360 / n), pol(x, y, q * deep, t + i * 360 / n)]))), 4) }
// pigeons: v 0 stands, 1 pecks, 2 flies
const dove = (x, y, k, c = 'E', v = 0, f = 1) => at('dove', x, y, [k * f, k], 0, () => {
  if (v === 0) { ink(J(L('-6,-22 -8,0'), L('-20,0 4,0'), L('16,-22 16,0'), L('4,0 28,0')), 5); r(c, B('-40,-104! -34,-126 -10,-130 2,-110 6,-88 40,-66 96,-34! 44,-26 6,-16 -28,-30 -40,-62 -36,-88! -56,-94!')); ink(O('-4,-66 30,-46 66,-40'), 4); ink(O('-6,-60 4,-38 34,-32'), 4); dot(-20, -112, 5) }
  if (v === 1) { ink(J(L('0,-24 -2,0'), L('-14,0 10,0'), L('22,-24 22,0'), L('10,0 34,0')), 5); r(c, B('-66,-22! -64,-46 -44,-54 -20,-74 20,-84 60,-74 108,-78! 72,-50 40,-26 4,-20 -24,-30 -44,-26 -58,-2!')); ink(O('0,-60 34,-60 66,-64'), 4); dot(-50, -38, 5) }
  if (v === 2) { r(c, B('-70,0! -56,-18 -34,-16 -10,-14! -20,-60 10,-104! 34,-70 40,-20! 90,-6! 60,10 10,18 -40,14 -54,4!')); r(c, B('-4,-10! -60,-50 -80,-100! -20,-84 26,-14!')); dot(-50, -5, 4) }
  if (v === 3) { ink(J(L('-12,-18 -13,0'), L('-24,0 -4,0'), L('12,-18 13,0'), L('4,0 24,0')), 5); r(c, B('0,-132 20,-124 24,-104 40,-84 46,-50 28,-18 0,-12 -28,-18 -46,-50 -40,-84 -24,-104 -20,-124')); ink(J(O('-30,-82 -34,-50 -20,-26'), O('30,-82 34,-50 20,-26'), O('-20,-92 0,-82 20,-92')), 4); ink(P('-6,-112 6,-112 0,-98'), 3, true); dot(-11, -116, 4); dot(11, -116, 4) }
})
// The same shape left and right of the middle of the page.
const twin = (c, sh, w) => { r(c, sh, w); r(c, F(sh, 750), w) }, twinInk = (sh, w = 4, f) => { ink(sh, w, f); ink(F(sh, 750), w, f) }
// A pointed arch.
const LAN = (x, y, w, h) => [['M', x, y + h], ['L', x, y + w * .95], ['C', x, y + w * .5, x + w * .28, y + w * .16, x + w / 2, y], ['C', x + w * .72, y + w * .16, x + w, y + w * .5, x + w, y + w * .95], ['L', x + w, y + h], ['Z']]
const rose8 = (n, f) => Array.from({ length: n }, (_, i) => f(i))
// A bicycle in side view, wheels on y = 0, its handlebar to the right.
const bicycle = (x, y, k, f, c = 'R', basket) => at('bicycle', x, y, [k * f, k], 0, () => {
  for (const u of [-108, 108]) { r('M', E(u, -66, 63), 9); ink(E(u, -66, 63), 9); ink(J(...rose8(12, i => L([pol(u, -66, 14, i * 30), pol(u, -66, 46, i * 30)]))), 3); ink(E(u, -66, 7), 3, true) }
  ink(L('-108,-66 -10,-60 -42,-150 -108,-66'), 9); ink(L('-10,-60 72,-154 -36,-140'), 9); ink(O([[62, -192], [76, -140], [108, -66]]), 9); ink(L('-42,-150 -50,-178'), 8); ink(J(E(-10, -60, 17), L('-10,-60 8,-34'), L('-2,-32 20,-36')), 6)
  r('B', B('-88,-184! -84,-196 -40,-194 -14,-186! -40,-176 -60,-170')); ink(O([[88, -206], [62, -200], [58, -188], [34, -192]]), 9)
  ink(O([[-176, -78], [-160, -128], [-110, -142], [-62, -128]]), 6); ink(O([[44, -98], [74, -136], [120, -140], [160, -112]]), 6)
  if (basket) { r(basket, P('74,-198 150,-198 140,-146 84,-146')); ink(J(L('78,-180 146,-180'), L('100,-194 102,-150'), L('124,-194 122,-150')), 3) }
})
// A palm frond from (x, y), setting out at `a` degrees and bending by `bend` on its way, its edges cut into n leaflets; a palm of them.
const frond = (c, x, y, a, l, bend, w = l * .2, n = 6, k) => {
  const at = t => { let u = x, v = y; const m = 12; for (let i = 0; i < m; i++) { const q = (a + bend * (i + .5) / m * t) * Math.PI / 180; u += Math.cos(q) * l * t / m; v += Math.sin(q) * l * t / m } return [u, v, (a + bend * t) * Math.PI / 180] }
  const wide = t => w * Math.sin(Math.PI * Math.min(1, .12 + t * .88)) ** .7, up = [], dn = []
  for (let i = 0; i < n; i++) { const [p, q] = [at(i / n), at(Math.min(1, (i + 1.15) / n))], f = wide((i + .8) / n), g = wide(i / n) * .5
    for (const [e, s] of [[up, 1], [dn, -1]]) { e.push([p[0] - Math.sin(p[2]) * g * s, p[1] + Math.cos(p[2]) * g * s], [q[0] - Math.sin(q[2]) * f * s, q[1] + Math.cos(q[2]) * f * s]) } }
  const tip = at(1.06), out = [['M', x, y]], go = e => { for (let i = 0; i < e.length; i += 2) { const [p, q] = [e[i], e[i + 1]]; out.push(['L', ...p], ['C', p[0] + (q[0] - p[0]) * .3 + (q[1] - p[1]) * 0, p[1] + (q[1] - p[1]) * .3, q[0] - (q[0] - p[0]) * .3, q[1] - (q[1] - p[1]) * .3, ...q]) } }
  go(up); out.push(['L', tip[0], tip[1]]); const back = [...dn].reverse(); out.push(...back.map(p => ['L', ...p]), ['Z'])
  r(c, out, k); if (l > 235) ink(O(Array.from({ length: 6 }, (_, i) => at(.06 + i * .15).slice(0, 2))), 4)
}
const palmtree = (x, y, h, lean, q, list, k = 5) => { const top = [x + lean, y - h], way = [[x, y], [x + lean * .2, y - h * .45], top]; pen(k, () => r('B', T(way, [h * .042 + 6, h * .03 + 5, h * .026 + 5], 0, 1, false))); ink(J(...Array.from({ length: 9 }, (_, i) => { const { p, t } = along(way, (i + .7) / 10), v = h * .026; return O([[p[0] - v, p[1] - 4], [p[0], p[1] + 6], [p[0] + v * .5, p[1] + 2]]) })), 4)
  pen(k, () => { list.forEach(([a, l, bend], i) => frond(i % 3 === 1 ? 'M' : 'G', top[0], top[1], a, q * l, bend, q * .24, 6)) }); r('O', E(top[0] - 14, top[1] + 12, 17), 5); r('O', E(top[0] + 16, top[1] + 14, 17), 5) }
// Capitals of a sign painter in single strokes, on a cell 6 wide and 10 high.
const ABC = { A: ['0,10 3,0 6,10', '1.2,6.4 4.8,6.4'], B: ['0,0 0,10 4,10 5.6,8.8 5.6,6.4 4,5 0,5', '4,5 5,3.6 5,1.4 4,0 0,0'], C: ['6,1.4 4.4,0 1.8,0 0,2 0,8 1.8,10 4.4,10 6,8.6'], E: ['5.4,0 0,0 0,10 5.4,10', '0,5 4.4,5'], F: ['5.4,0 0,0 0,10', '0,5 4.4,5'], I: ['3,0 3,10'], K: ['0,0 0,10', '5.6,0 0,5.6', '1.8,4.2 5.8,10'], L: ['0,0 0,10 5.2,10'], N: ['0,10 0,0 6,10 6,0'], O: ['1.8,0 4.2,0 6,2 6,8 4.2,10 1.8,10 0,8 0,2 1.8,0'], P: ['0,10 0,0 4.2,0 5.8,1.4 5.8,4 4.2,5.4 0,5.4'], R: ['0,10 0,0 4.2,0 5.8,1.4 5.8,4 4.2,5.4 0,5.4', '3,5.4 6,10'], S: ['5.8,1.4 4.2,0 1.8,0 .2,1.4 .2,3.4 1.6,4.8 4.4,5.4 5.8,6.8 5.8,8.6 4.2,10 1.8,10 0,8.6'], T: ['0,0 6,0', '3,0 3,10'], U: ['0,0 0,8 1.8,10 4.2,10 6,8 6,0'] }
const sign = (t, x, y, h, k = 7, gap = 3) => { const q = h / 10, wide = [...t].reduce((a, l) => a + (l === 'I' ? 3 : 6) + gap, -gap) * q; let u = x - wide / 2; const s = []; for (const l of t) { const o = l === 'I' ? -1.5 : 0; for (const p of ABC[l] || []) s.push(L(p.split(' ').map(v => { const [a, b] = v.split(',').map(Number); return [u + (a + o) * q, y + b * q] }))); u += ((l === 'I' ? 3 : 6) + gap) * q } I(J(...s), k) }
// The same outline the other way round: put into a shape it leaves a hole there.
const hole = sh => { const p = []; let q; for (const [o, ...v] of sh) { if (o !== 'Z') { p.push({ o, v, from: q }); q = v.slice(-2) } } const out = [['M', ...q]]; for (const { o, v, from } of p.reverse()) if (o === 'L') out.push(['L', ...from]); else if (o === 'C') out.push(['C', v[2], v[3], v[0], v[1], ...from]); return [...out, ['Z']] }
// A length of squared timber from one point to another.
const beam = (x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0), a = -(y1 - y0) / l * w / 2, b = (x1 - x0) / l * w / 2; return P([[x0 + a, y0 + b], [x0 - a, y0 - b], [x1 - a, y1 - b], [x1 + a, y1 + b]]) }
// A patch of whole bricks on a bare wall: a list of [shift, number] for each course.
const patch = (x, y, rows, bw = 56, bh = 28, k = 4, c = '') => { const all = rows.flatMap(([o, n], j) => rose8(n, i => Q(x + (o + i) * bw, y + j * bh, bw, bh))); if (c) at('brick', 0, 0, 1, 0, () => all.forEach(q => A(c, q, k))); else I(J(...all), k) }
// An iron strap hinge that ends in two scrolls; f = 1 runs to the right.
const hinge = (x, y, l, f = 1, k = 6, q = 1) => ink(J(L([[x, y], [x + f * l, y]]), ...[-1, 1].map(s => O([[x + f * (l - 34 * q), y], [x + f * (l - 8 * q), y + s * 5 * q], [x + f * (l + 3 * q), y + s * 18 * q], [x + f * (l - 10 * q), y + s * 27 * q], [x + f * (l - 20 * q), y + s * 17 * q]]))), k)
// The point at t (0 left foot, .5 top, 1 right foot) of the bow of LAN(x, y, w, h).
const lanAt = (x, y, w, t) => { const right = t > .5, u = right ? 2 - 2 * t : 2 * t, b = (a, c, d, e) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * c + 3 * (1 - u) * u * u * d + u ** 3 * e, X = b(0, 0, .28, .5) * w; return [right ? x + w - X : x + X, y + b(.95, .5, .16, 0) * w] }
// ---- window flowers, each head and leaf turned its own way: a ball of florets, an open flower with its eye, one seen from the
// side, a round leaf with its veins, a hanging shoot.
const head = (c, x, y, q, t = 0) => { r(c, lobes(x, y, q * .88, q * .8, 9, .3, t, .05), 5); if (q > 43) ink(J(...rose8(4, i => { const [u, v] = i ? pol(x, y, q * .42, t + i * 120) : [x, y], s = q * .16; return J(L([[u - s, v], [u + s, v]]), L([[u, v - s], [u, v + s]])) })), 4) }
const open = (c, c2, x, y, q, n = 7, t = 0) => { r(c, lobes(x, y, q * .6, q * .56, n, 1.1, t, .04), 5); ink(J(...rose8(n, i => L([pol(x, y, q * .49, t + i * 360 / n), pol(x, y, q * .56, t + i * 360 / n)]))), 4); r(c2, E(x, y, q * .33), 5) }
const cup = (c, x, y, q, a = 0) => at('cup', x, y, q / 50, a, () => { r(c, B('0,34! -34,14 -42,-34! -20,-20 0,-44! 20,-20 42,-34! 34,14'), 5); ink(O('-8,20 -14,0 -10,-16'), 4); ink(O('8,20 14,0 10,-16'), 4) })
const pelar = (c, x, y, q, t) => { r(c, lobes(x, y, q * .86, q * .74, 7, .26, t, .05), 5); ink(J(...[-50, 0, 50].map(a => L([pol(x, y, q * .36, t + 180), pol(x, y, q * (a ? .26 : .34), t + a)]))), 4) }
const shoot = (pts, n, l, w = l * .9) => { ink(O(pts), 6); each(n, i => { const { p, t } = along(pts, (i + .5) / n), a = Math.atan2(t[1], t[0]) * 180 / Math.PI + (i % 2 ? 62 : -62), q = l * (1.08 - .3 * i / n); r(i % 3 ? 'G' : 'M', PET(p[0], p[1], a, 0, q, w * q / l, .45), 5); ink(L([pol(...p, q * .2, a), pol(...p, q * .62, a)]), 4) }) }
// A few bumps of leaves at each of the points, clear of everything around them.
const bumps = (list, q = 22, k = 4) => ink(J(...list.map(([x, y, f = 1]) => [['M', x - f * q * 1.3, y + q * .5], ['C', x - f * q * 1.4, y - q * .3, x - f * q * .7, y - q * .5, x - f * q * .5, y - q * .05], ['C', x - f * q * .5, y - q * .95, x + f * q * .6, y - q * .95, x + f * q * .55, y], ['C', x + f * q * .8, y - q * .4, x + f * q * 1.4, y - q * .2, x + f * q * 1.3, y + q * .6]])), k)
// A cloud with round heads of different sizes over a calm bottom, about 380 wide at k = 1.
const billow = (x, y, k, f = 1) => [['M', -186, 40], ['C', -240, 36, -236, -26, -176, -22], ['C', -172, -84, -92, -96, -66, -48], ['C', -44, -124, 76, -122, 88, -40], ['C', 130, -66, 182, -34, 168, 0], ['C', 214, 0, 214, 40, 178, 40], ['Z']].map(([o, ...v]) => [o, ...v.map((n, i) => i % 2 ? y + n * k : x + n * k * f)])
// Somebody seen from behind, k = 1 about 260 high, the head a little turned. v 0 a man who points up to the left, 1 a woman in a
// flared coat with her hair in a knot and a bag, 2 a child that gives its right hand to somebody.
const folk = (x, y, k, v, coat, hair, legs, shoes, bag) => at('folk', x, y, k, 0, () => {
  const arm = (pts, w = 14) => r(coat, T(pts, [w + 2, w, w - 1], 0, 1, true)), turned = (u, w, k, a, sh) => sh.map(([o, ...q]) => [o, ...q.map((n, i) => { const c = Math.cos(a), s = Math.sin(a), j = i - i % 2, [X, Y] = [q[j] * k[0], q[j + 1] * k[1]]; return i % 2 ? w + X * s + Y * c : u + X * c - Y * s })])
  // a hand that hangs, thumb towards the body (f = 1: at the right), and one that waves, thumb towards the head
  const hand = (u, w, f = 1, k = 1) => { const t = s => turned(u, w, [f * k, k], 0, s); r('S', t(B('-10,-18! -13,-8 -21,2 -20,13 -13,12! -11,6! -11,18 -5,26 5,26 12,18 14,4 12,-8 10,-18!')), 5); ink(J(t(L('-3,24 -3,12')), t(L('5,24 4,12'))), 4) }
  const wave = (u, w, k, a) => { const t = s => turned(u, w, [k, k], a, s); r('S', t(B('-12,6! -14,-8 -20,-22 -23,-36 -17,-40 -12,-37! -11,-50 -5,-54 0,-49! 5,-56 11,-53 11,-44! 11,-28! 20,-38 28,-36 26,-27 14,-10 12,6!')), 5); ink(J(t(L('-12,-37 -9,-22')), t(L('0,-49 1,-26'))), 4) }
  if (v === 0) { arm('-32,-172 -62,-186 -74,-226'); wave(-76, -232, .92, -.12); arm('34,-170 58,-140 56,-112'); hand(55, -92) }
  if (v === 1) { arm('-30,-170 -52,-142 -51,-124'); r('S', B('-61,-121! -41,-121! -35,-109 -36,-97 -42,-86 -51,-80 -61,-80 -67,-85! -61,-90 -56,-96! -59,-107'), 5); ink(J(L('-53,-82 -49,-90')), 4); arm('30,-170 56,-144 54,-124'); r('S', E(50, -90, 13, 14), 5) }
  if (v === 2) { arm('-24,-162 -46,-134 -50,-110', 13); hand(-51, -88, -1, 1.2); arm('24,-164 44,-151 62,-137', 13)
    at('small', 0, 0, 1, 0, () => r('S', B('66,-151! 78,-145 90,-135 95,-122 85,-108 73,-110 63,-115 52,-124!'), 5)) }
  if (v === 1) { r('S', B('-24,-90! -2,-90! -5,-44 -7,-10! -24,-10! -28,-44')); r('S', B('2,-90! 26,-90! 29,-46 25,-10! 8,-10! 5,-44')) } else r(legs, B('-34,-112! 34,-112! 33,-60 28,-10! 5,-10! 1,-80! -6,-10! -29,-10! -36,-60'))
  r(shoes, B('-32,-20! -4,-20! -1,6! -38,6!')); r(shoes, B('4,-20! 31,-20! 38,6! 1,6!'))
  if (v === 1) { r(coat, B('-15,-192! -34,-184 -40,-164 -30,-132 -52,-66! 0,-58 52,-66! 30,-132 40,-164 34,-184 15,-192!')); ink(J(O('-29,-130 0,-125 29,-130'), O('-12,-110 -16,-90 -20,-78'), O('12,-110 16,-90 20,-78')), 5) }
  else { r(coat, B(v ? '-14,-184! -28,-177 -32,-156 -28,-126 -34,-96! 0,-91 34,-96! 28,-126 32,-156 28,-177 14,-184!' : '-15,-192! -38,-184 -45,-164 -38,-126 -42,-84! 0,-78 42,-84! 38,-126 45,-164 38,-184 15,-192!')); ink(J(L([[0, -104], [0, -86]]), O('-24,-150 -20,-136 -22,-122'), O('24,-150 20,-136 22,-122')), 4) }
  const hy = v === 2 ? 8 : 0 // the head: nape and ears, over it the hair with its hairline
  r('S', B(`-17,${-180 + hy}! -15,${-204 + hy} -27,${-218 + hy} -26,${-244 + hy} 0,${-262 + hy} 26,${-244 + hy} 27,${-218 + hy} 15,${-204 + hy} 17,${-180 + hy}! 0,${-175 + hy}`))
  if (v === 1) r(hair, E(2, -276, 18, 16)); r(hair, B(`-25,${-222 + hy}! -31,${-250 + hy} -14,${-270 + hy} 8,${-271 + hy} 30,${-252 + hy} 25,${-222 + hy}! 12,${-212 + hy} 0,${-217 + hy}! -12,${-212 + hy}`)); if (v < 2) ink(J(O(`-10,${-256 + hy} -14,${-242 + hy} -12,${-230 + hy}`), O(`8,${-258 + hy} 12,${-244 + hy} 10,${-230 + hy}`)), 4)
  if (bag) { ink(O('-30,-182 6,-150 40,-112'), 6); r(bag, B('24,-116! 66,-112! 70,-68 62,-62! 26,-66! 20,-72')); at('grip', 0, 0, 1, 0, () => r('S', B('38,-124! 37,-110 40,-99 47,-96! 54,-94 57,-96! 64,-96 68,-104 68,-122!'), 5)); ink(J(L('47,-97 47,-102'), L('57,-96 57,-102')), 4) }
})
// A shrub: it stands on the ground at y with a broad foot, 2w wide and h high, its top edge n uneven humps.
const shrub = (c, x, y, w, h, n = 7, lean = 0) => { const p = rose8(n + 1, i => { const a = Math.PI * (1 + i / n), q = [1, .9, 1.04, .92, 1.02, .88, .98, .94][i % 8]; return [x + w * Math.cos(a) * (i && i < n ? q : 1) + lean * -Math.sin(a), y + h * Math.sin(a) * q] })
  r(c, [['M', ...p[0]], ...p.slice(1).map((b, i) => { const a = p[i], nx = (b[1] - a[1]) * .62, ny = -(b[0] - a[0]) * .62; return ['C', a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny, ...b] }), ['C', x + w * .6, y + 16, x - w * .6, y + 16, ...p[0]], ['Z']]) }
export default [
scene('victorian', 'Painted Lady', () => {
  bg('K'); pen(4, () => { r('M', lobes(170, 170, 170, 58, 9, .5)) })
  pen(5, () => { crown('G', 60, 930, 170, 290, 0, 9); crown('M', 1410, 760, 160, 190, 0, 7); crown('G', 1370, 1060, 190, 170, 0, 7) })
  land('M', '-10,1172 750,1160 1510,1172')
  bold(() => {
    // the wing behind with its chimney
    r('R', Q(282, 236, 84, 200)); ink(J(...rose8(5, i => L([[i % 2 ? 300 : 322, 270 + i * 24], [i % 2 ? 326 : 350, 270 + i * 24]]))), 4); r('S', Q(268, 210, 112, 34))
    r('L', Q(196, 540, 240, 640)); r('E', P('160,560 262,380 700,380 700,560')); cut(P('160,560 262,380 700,380 700,560'), () => scales(140, 392, 560, 180, 44))
    // the great gable
    r('L', P('372,540 640,130 908,540 908,1180 372,1180')); r('P', P('420,520 640,186 860,520'))
    cut(P('420,520 640,186 860,520'), () => scales(398, 344, 490, 200, 44))
    at('collar', 0, 0, 1, 0, () => within(P('420,520 640,186 860,520'), () => r('S', Q(420, 296, 440, 44)))); ink(P('420,520 640,186 860,520'), 6)
    r('Y', P('590,262 640,186 690,262')); ink(J(L('618,262 640,206'), L('640,262 640,206'), L('662,262 640,206')), 5)
    r('S', P('318,556 640,64 962,556 906,556 640,150 374,556')); each(2, s => each(7, i => { const t = (i + .5) / 7, x = s ? 640 + 294 * t : 640 - 294 * t; dot(x, 112 + 440 * t, 7) }))
    r('S', Q(560, 340, 160, 172)); r('Y', ARCH(576, 356, 58, 144)); r('Y', ARCH(646, 356, 58, 144)); r('S', Q(398, 512, 484, 40)); each(15, i => dot(424 + i * 31, 532, 5))
    r('Y', PET(640, 70, -90, 0, 66, 30))
  }, 4)
  ink(J(...Array.from({ length: 7 }, (_, i) => J(L([[380, 580 + i * 28], [380 + 34 + i * 41 % 36, 580 + i * 28]]), L([[900, 580 + i * 28], [900 - 30 - i * 29 % 46, 580 + i * 28]]))), ...Array.from({ length: 5 }, (_, i) => L([[204, 590 + i * 34], [226, 590 + i * 34]])), ...Array.from({ length: 5 }, (_, i) => L([[342, 600 + i * 34], [364, 600 + i * 34]]))), 4)
  // the bay window upstairs
  r('S', P('474,596 806,596 776,566 504,566')); r('S', P('474,596 806,596 806,770 740,790 540,790 474,770')); r('Y', P('488,618 526,626 526,764 488,752')); r('Y', P('792,618 754,626 754,764 792,752'))
  each(2, i => r('Y', Q(556 + i * 86, 626, 82, 148))); ink(J(L('556,690 638,690'), L('642,690 724,690'), []), 5)
  r('S', Q(238, 610, 94, 162)); r('Y', Q(254, 628, 62, 130)); ink(L('254,692 316,692'), 5)
  // the round tower
  bold(() => {
    r('P', [['M', 902, 470], ['L', 902, 1236], ['C', 990, 1238, 1190, 1246, 1238, 1236], ['L', 1238, 470], ['Z']])
    each(5, i => { const a = -90 + i * 36, f = q => [1070 + 208 * Math.sin(q * Math.PI / 180), 478 + 34 * Math.cos(q * Math.PI / 180) - 8], mid = [f(a), f(a + 18), f(a + 36)]; r(i % 2 ? 'R' : 'E', [['M', 1070, 74], ['C', ...[1070 + (mid[0][0] - 1070) * .22, 230], ...[1070 + (mid[0][0] - 1070) * .56, 350], ...mid[0]], ['C', mid[0][0] + (mid[1][0] - mid[0][0]) * .7, mid[0][1] + (mid[1][1] - mid[0][1]) * .9, mid[2][0] + (mid[1][0] - mid[2][0]) * .7, mid[2][1] + (mid[1][1] - mid[2][1]) * .9, ...mid[2]], ['C', ...[1070 + (mid[2][0] - 1070) * .56, 350], ...[1070 + (mid[2][0] - 1070) * .22, 230], 1070, 74], ['Z']]) })
    r('Y', E(1070, 58, 22)); ink(L('1070,36 1070,18'), 6)
  }, 4)
  within(P('1070,110 1130,270 1262,468 1070,500 878,468 1010,270'), () => scales(860, 280, 432, 220, 48))
  on(drum(1070, 168, 1150, .06), () => {
    A('S', Q(-90, 512, 180, 34)); I(J(...[-66, -44, -22, 0, 22, 44, 66].map(a => L([[a, 512], [a, 534]]))), 5)
    A('L', Q(-90, 822, 180, 92)); A('S', Q(-90, 792, 180, 32)); A('S', Q(-90, 912, 180, 32)); each(5, i => I(J(O([[-62 + i * 26, 842], [-52 + i * 26, 868], [-42 + i * 26, 842]]), L([[-52 + i * 26, 876], [-52 + i * 26, 896]])), 5))
    for (const [y, h] of [[584, 180], [968, 160]]) each(3, i => { if (y > 900 && !i) return; const a = [-62, -17, 34][i], w = [28, 34, 28][i]; A('S', Q(a, y - 14, w, h + 28)); A('Y', Q(a + 5, y + 2, w - 10, h - 4)); I(L([[a + 5, y + h * .48], [a + w - 5, y + h * .48]]), 5) })
  })
  on(drum(1070, 168, 1150, .06), () => { A('L', Q(-90, 1166, 180, 74)); I(J(...rose8(6, i => { const y = 966 + i * 34; return J(L([[21, y], [30, y]]), L([[66, y], [84, y]]), L([[-50, y], [-21, y]])) }), ...rose8(5, i => { const y = 596 + i * 40; return J(L([[-84, y], [-66, y]]), L([[-31, y], [-20, y]]), L([[21, y], [30, y]]), L([[66, y], [84, y]])) })), 4) })
  // the porch
  const bay = [[176, 356], [384, 520], [748, 884]]
  r('P', Q(172, 886, 738, 250)); r('S', ARCH(556, 906, 156, 240, .8)); r('R', ARCH(580, 930, 108, 210, .8)); r('Y', E(634, 1000, 32, 46)); ink(L('616,1064 602,1064 602,1112 666,1112 666,1064 636,1064'), 5); dot(674, 1064, 7)
  for (const x of [236, 416, 786]) { r('S', Q(x, 962, 80, 114)); r('Y', Q(x + 13, 974, 54, 88)); ink(J(L([[x + 26, 1006], [x + 40, 988]]), L([[x + 32, 1022], [x + 54, 994]])), 4) }
  bold(() => {
    r('E', P('136,872 226,776 880,776 938,872')); within(P('136,872 226,776 880,776 938,872'), () => scales(126, 786, 830, 110, 46)); r('S', Q(144, 866, 790, 36))
    r('E', Q(150, 1160, 780, 78)); r('S', Q(138, 1130, 800, 34))
  }, 3)
  each(9, i => { const x = [186, 246, 306, 366, 426, 0, 0, 834, 894][i]; if (x) at('lattice', 0, 0, 1, 0, () => r('L', P([[x - 28, 1200], [x, 1172], [x + 28, 1200], [x, 1228]]), 5)) })
  for (const [a, b] of [[176, 370], [376, 532], [738, 908]]) { r('S', J(Q(a, 1040, b - a, 30), ...Array.from({ length: Math.floor((b - a) / 32) }, (_, i) => Q(a + 14 + i * 32, 1070, 14, 60))), 5)
    r('S', [['M', a, 902], ['L', b, 902], ['L', b, 976], ['C', b - 14, 926, b - 50, 930, (a + b) / 2, 930], ['C', a + 50, 930, a + 14, 926, a, 976], ['Z']], 5) }
  r('S', J(...[162, 360, 522, 724, 898].map(x => B(`${x},902! ${x + 31},902! ${x + 31},934! ${x + 22},950 ${x + 31},1030 ${x + 31},1040! ${x + 31},1130! ${x},1130! ${x},1040! ${x},1030 ${x + 6},950 ${x},934!`)))); ink(J(...[162, 360, 522, 724, 898].map(x => J(L([[x, 936], [x + 31, 936]]), L([[x, 1036], [x + 31, 1036]])))), 4)
  bold(() => each(4, i => r(i % 2 ? 'S' : 'O', Q(540 - i * 18, 1130 + i * 34, 196 + i * 36, 34))), 3)
  r('S', B('484,1268! 790,1268! 850,1360 1010,1510! 330,1510! 440,1360')); ink(J(O('470,1334 540,1340 610,1342'), O('690,1342 760,1340 812,1334'), O('420,1420 480,1428 560,1432'), O('640,1436 760,1434 830,1428'), L('590,1346 578,1420'), L('742,1346 760,1424'), L('516,1436 494,1490'), L('706,1440 712,1496')), 4)
  // roses in front
  bold(() => { crown('G', 170, 1330, 200, 110, 0, 0); crown('G', 50, 1450, 200, 110, 0, 0); crown('G', 1100, 1322, 196, 110, 0, 0); crown('G', 1370, 1410, 230, 140, 0, 0) }, 3); bumps([[84, 1368], [1082, 1382, -1], [1360, 1470], [1460, 1312, -1], [1284, 1336]], 18)
  each(10, i => bloom(i % 3 ? 'R' : 'P', [82, 210, 296, 142, 1450, 26, 1008, 1124, 1262, 1378][i], [1290, 1276, 1326, 1430, 1452, 1450, 1338, 1284, 1424, 1356][i], [60, 58, 60, 58, 58, 60, 60, 64, 62, 60][i], 5, 20 + i * 31, .5))
  at('eye', 0, 0, 1, 0, () => each(10, i => r('Y', E([82, 210, 296, 142, 1450, 26, 1008, 1124, 1262, 1378][i], [1290, 1276, 1326, 1430, 1452, 1450, 1338, 1284, 1424, 1356][i], 17), 5)))
}),
scene('decotower', 'Art Deco Tower', () => {
  bg('K'); pen(4, () => each(16, i => r(['K', 'M'][i % 2], i && i < 14 ? SEC(750, 330, 0, 1500, 182 + (i - 1) * 13.54, 182 + i * 13.54) : Q(-900, 0, 9, 9)))) // (three are out of sight; they keep the count)
  pen(4, () => {
    // the neighbors: the near ones at the edges, the far ones pass behind the tower (some windows are out of sight; they keep the count)
    r('L', Q(190, 700, 300, 810)); r('L', Q(250, 632, 168, 68)); each(5, i => each(3, j => r('Y', i ? Q(j || i > 3 ? -900 : 228, 768 + i * 112, 34, 62) : Q(246 + j * 68, 740, 42, 104))))
    ink(J(L('334,632 334,560'), L('318,584 350,584')), 6)
    r('P', Q(-20, 560, 236, 960)); r('P', Q(20, 500, 150, 60)); r('L', P('46,410 144,410 138,480 52,480')); r('O', P('36,414 95,352 154,414')); ink(J(L('58,482 58,500'), L('132,482 132,500')), 7); ink(J(L('50,436 78,440'), L('110,440 142,436'), L('52,462 92,466')), 4)
    each(5, i => { r('S', Q(-20, 600 + i * 150, 236, 34)); each(3, j => r('U', RR(j > 1 || i > 3 ? -900 : 18 + j * 96, 650 + i * 150, 70, 82, 16))) })
    r('P', Q(1020, 740, 290, 770)); r('M', P('1020,740 1168,520 1316,740')); r('Y', E(1168, 656, 40)); ink(L('1168,520 1168,462'), 7); each(5, i => each(3, j => r('Y', i ? Q(-900, 800, 42, 80) : ARCH(1076 + j * 68, 778, 44, 92))))
    r('L', B('1284,1510! 1284,640! 1290,560 1360,520! 1520,520! 1520,1510!')); each(6, i => { r('U', Q(1284, 590 + i * 150, 240, 74)); ink(J(L([[1356, 590 + i * 150], [1356, 664 + i * 150]]), L([[1430, 590 + i * 150], [1430, 664 + i * 150]])), 6) })
  })
  bold(() => {
    // spire and crown
    r('Y', P('718,160 745,20 755,20 782,160')); r('S', P('700,196 708,152 792,152 800,196')); r('S', P('662,254 672,192 828,192 838,254'))
    r('E', [['M', 582, 440], ['L', 582, 402], ...SEC(750, 402, 0, 168, 180, 360).slice(1, 5), ['L', 918, 440], ['Z']]); each(7, i => r(i % 2 ? 'Y' : 'O', SEC(750, 402, 62, 146, 186 + i * 24, 210 + i * 24))); r('Y', SEC(750, 402, 0, 58, 180, 360))
    // the setbacks, from the top down
    r('S', P('572,400 928,400 928,520 572,520')); r('S', Q(530, 500, 440, 340)); r('S', Q(450, 800, 600, 420)); r('S', Q(356, 1160, 788, 300))
  }, 4)
  each(7, i => { const x = 600 + i * 50; ink(J(L([[x - 18, 498], [x, 470], [x + 18, 498]]), L([[x - 18, 478], [x, 450], [x + 18, 478]])), 5) }); r('E', Q(572, 400, 356, 30))
  // shoulders: fans
  each(2, s => { const m = q => s ? F(q, 750) : q; r('Y', m([['M', 530, 500], ['C', 530, 470, 546, 440, 572, 436], ['L', 572, 500], ['Z']])); r('O', m([['M', 456, 798], ['C', 462, 730, 490, 700, 528, 690], ['L', 528, 798], ['Z']])); ink(m(J(L('524,792 474,744'), L('524,792 500,712'), L('524,792 460,776'))), 4) })
  at('panel', 0, 0, 1, 0, () => each(2, s => r('Y', Q(s ? 921 : 505, 806, 74, 60))))
  // piers and windows
  const pier = (x, y0, y1, w) => r('E', [['M', x - w / 2, y1], ['L', x - w / 2, y0 + 12], ['L', x - w / 4, y0], ['L', x + w / 4, y0], ['L', x + w / 2, y0 + 12], ['L', x + w / 2, y1], ['Z']])
  each(3, j => each(3, i => { const x = 612 + j * 104, y = 560 + i * 94; r('U', Q(x, y, 68, 50)); if (i < 2) at('spandrel', 0, 0, 1, 0, () => r('O', Q(x - 3, y + 50, 74, 44), 5)); ink(J(L([[x + 34, y], [x + 34, y + 36]]), i < 2 ? L([[x + 14, y + 65], [x + 34, y + 57], [x + 54, y + 65]]) : []), 5) }))
  each(4, i => pier(594 + i * 104, 486, 842, 30))
  each(5, j => each(3, i => { const x = 512 + j * 104, y = 870 + i * 100; r('U', Q(x, y, 60, i < 2 ? 54 : 110)); if (i < 2) at('spandrel', 0, 0, 1, 0, () => r('O', Q(x - 5, y + 54, 70, 46), 5)); ink(J(L([[x + 30, y], [x + 30, y + (i < 2 ? 40 : 78)]]), i < 2 ? L([[x + 12, y + 70], [x + 30, y + 62], [x + 48, y + 70]]) : []), 5) }))
  each(6, i => pier(490 + i * 104, 772, 1180, 34))
  // the base: frieze, shop windows, eagles
  bold(() => r('S', Q(270, 1164, 960, 46)), 3)
  each(2, s => { const m = q => s ? F(q, 750) : q; r('E', m(Q(384, 1236, 170, 204))); r('Y', m(Q(400, 1254, 138, 170))); r('O', m(P('392,1254 546,1254 560,1300 378,1300'))); ink(m(J(L('430,1256 422,1298'), L('469,1256 469,1298'), L('508,1256 516,1298'))), 5); ink(m(L('469,1300 469,1424')), 5)
    // an eagle from the side, looking outwards: a short tail behind, two feathered legs on large talons, the long wing folded over the back
    at('tail', 0, 0, 1, 0, () => bold(() => { r('E', m(B('410,1060! 500,1080! 498,1130 488,1168! 424,1168! 412,1120'))) }, 3)); ink(m(L('448,1128 448,1152')), 4)
    at('claw', 0, 0, 1, 0, () => { for (const [x, y] of [[320, 1166], [391, 1168]]) { const q = (a, b, k) => Object.assign([x + a, y + b], { corner: !!k })
      for (const a of [-27, 0, 27]) ink(m(P([[x + a - 8, y + 4], [x + a + 8, y + 4], [x + a - 3, y + 26]])), 3, true)
      bold(() => r('Y', m(B([q(-14, -50, 1), q(14, -50, 1), q(15, -28), q(34, -14), q(38, 6), q(26, 12), q(14, 2, 1), q(8, 13), q(-8, 13), q(-14, 2, 1), q(-26, 12), q(-38, 6), q(-34, -14), q(-15, -28)]))), 2) } })
    const leg = (x, y) => r('E', m(B([[x - 30, y - 92, 1], [x - 40, y - 50], [x - 26, y - 12], [x - 16, y + 6, 1], [x - 2, y - 4], [x + 14, y + 6, 1], [x + 34, y - 20], [x + 50, y - 60], [x + 46, y - 96, 1]].map(([a, b, k]) => Object.assign([a, b], { corner: !!k })))))
    at('farleg', 0, 0, 1, 0, () => bold(() => leg(320, 1124), 2))
    bold(() => { r('E', m(B('348,900! 330,944 308,984 300,1030 316,1068 352,1092! 420,1100 462,1076! 478,1000 456,920!')))
      at('beak', 0, 0, 1, 0, () => r('O', m(B('350,886! 320,886 290,902 276,932 282,964! 294,944 316,938 346,944!')))) }, 3)
    at('nearleg', 0, 0, 1, 0, () => bold(() => leg(389, 1126), 2))
    // four flight feathers, each longer than the one before it, grow from under the rounded shoulder
    bold(() => { at('quill', 0, 0, 1, 0, () => [[[456, 980], [494, 1060], [518, 1146]], [[436, 990], [466, 1060], [486, 1126]], [[412, 996], [434, 1054], [446, 1106]], [[386, 996], [400, 1044], [404, 1084]]].forEach((w, k) => r(k % 2 ? 'Y' : 'M', m(T(w, [24, 23, 15])), 5)))
      at('shoulder', 0, 0, 1, 0, () => r('M', m(B('362,1010! 356,970 384,938 428,934 464,954 484,996! 470,1022 450,1006! 440,1036 418,1018! 406,1044 386,1024! 374,1034 362,1010!')))) }, 2)
    ink(m(J(O('392,968 402,980 414,970'), O('410,994 420,1006 432,996'))), 5); ink(m(J(O('318,1006 325,1016 335,1008'), O('326,1040 333,1050 343,1042'))), 5)
    // the hood ends in pointed hackles; a heavy brow over the eye
    at('hood', 0, 0, 1, 0, () => bold(() => r('Y', m(B('348,888! 360,882 396,880 432,890 454,916 466,948! 446,946! 436,974! 420,952! 404,980! 388,956! 368,980! 358,954! 340,962! 346,944! 350,916')), 6), 2))
    ink(m(B('356,902! 384,902 412,918! 384,911')), 4, true); ink(m(E(372, 924, 7)), 2, true); ink(m(O('306,914 316,910 326,914')), 4)
  })
  // the entrance
  bold(() => { r('E', P('580,1460 580,1230 610,1230 610,1200 640,1200 640,1176 860,1176 860,1200 890,1200 890,1230 920,1230 920,1460')) }, 3)
  r('S', ARCH(622, 1214, 256, 250, .9)); each(5, i => r(i % 2 ? 'O' : 'Y', SEC(750, 1330, 34, 104, 180 + i * 36, 216 + i * 36))); each(3, i => { r('R', Q(646 + i * 70, 1336, 66, 126)); ink(J(L([[664 + i * 70, 1356], [664 + i * 70, 1420]]), L([[694 + i * 70, 1356], [694 + i * 70, 1420]])), 5) }); r('Y', SEC(750, 1332, 0, 32, 180, 360))
  r('E', Q(-20, 1456, 1540, 70))
  // a car that drives into the page
  at('car', 146, 1462, [-1.04, 1.04], 0, () => { ink(Q(-110, -20, 206, 18), 4, true); bold(() => {
    // a long hood before the windscreen, two doors under their windows, and round fenders over the wheels
    r('O', B('-206,-30! -212,-90 -206,-128 -178,-142 -120,-148 -78,-150! -48,-206 -24,-216 60,-216 104,-202 134,-130! 178,-110 200,-70 200,-30!'))
    r('U', B('-54,-142! -32,-188 -20,-192 10,-192! 10,-142!')); r('U', B('34,-192! 56,-192 78,-184 100,-142! 34,-142!'))
    at('doors', 0, 0, 1, 0, () => { r('O', P('-66,-126 22,-126 22,-22 -66,-22')); r('O', P('22,-126 110,-126 110,-22 22,-22')) })
    r('M', B('-228,-16! -224,-72 -168,-104 -108,-88 -74,-34 -44,-20! 62,-20! 76,-76 132,-106 192,-88 220,-14!'))
    r('L', E(-150, -24, 50)); r('L', E(140, -24, 50)); r('Y', E(-208, -112, 20)) }, 3)
    at('hub', 0, 0, 1, 0, () => { r('Y', E(-150, -24, 19), 5); r('Y', E(140, -24, 19), 5) }); ink(L('-10,-102 8,-102'), 6); ink(L('36,-102 54,-102'), 6); ink(L('-172,-124 -104,-130'), 5) })
  // and a street lamp
  bold(() => { r('Y', E(1286, 1130, 40)); r('M', P('1262,1470 1268,1200 1256,1172 1316,1172 1304,1200 1310,1470')); r('M', Q(1250, 1446, 72, 40)) }, 3); ink(L('1286,1088 1286,1070'), 7)
}),
scene('gothic', 'Gothic Facade', () => {
  const base = 1392, shrub7 = [['M', -20, base + 20], ['L', -20, 930], ['C', 10, 880, 66, 884, 78, 926], ['C', 124, 910, 158, 946, 146, 992], ['C', 190, 1004, 200, 1060, 172, 1090], ['C', 214, 1120, 210, 1180, 178, 1202], ['C', 214, 1236, 210, 1300, 180, 1318], ['C', 200, 1346, 198, 1380, 186, base + 20], ['Z']]
  bg('K'); pen(4, () => r('M', billow(750, 186, 1))); ink(J(O('1290,250 1312,238 1330,254 1350,236 1374,246'), O('1370,310 1388,298 1402,311 1420,296 1440,306'), O('60,330 80,318 96,332 114,316 136,326')), 6)
  pen(5, () => { each(2, s => { const m = q => s ? F(q, 750) : q; r('G', m(shrub7)); bumps((s ? [[50, 1000], [30, 1090], [52, 1180], [34, 1290]] : [[50, 1000], [118, 1080], [44, 1150], [120, 1220], [54, 1290]]).map(([x, y]) => [s ? 1500 - x : x, y])) }) })
  // crockets: small leaves of stone on the outer side of an edge; `at` says how far down, `sides` on which sides
  const leaves = (x, y, w, h, at, sides = [-1, 1]) => ink(J(...at.map(t => J(...sides.map(f => { const n = Math.hypot(h, w / 2), [ux, uy] = [f * w / 2 / n, h / n], [nx, ny] = [f * uy, -f * ux], q = (u, d) => [x + f * w / 2 * t + ux * u + nx * d, y + h * t + uy * u + ny * d]
    return [['M', ...q(9, 2)], ['C', ...q(8, 16), ...q(0, 20), ...q(-13, 21)], ['C', ...q(-8, 14), ...q(-8, 8), ...q(-7, 2)], ['Z']] })))), 3, true)
  // the square before it, laid with slabs
  r('M', Q(-20, base, 1540, 140)); ink(J(L('10,1440 60,1440'), L('150,1482 330,1482'), L('520,1482 700,1482'), L('860,1482 1010,1482'), L('1180,1482 1350,1482'), L('1440,1440 1490,1440')), 4)
  bold(() => {
    each(2, s => { const x = s ? 1125 : 375; r('L', P([[x - 118, 392], [x - 46, 392], [x, 46]])); r('U', P([[x - 46, 392], [x + 46, 392], [x, 46]])); r('L', P([[x + 46, 392], [x + 118, 392], [x, 46]])); leaves(x, 46, 236, 346, [.18, .31, .44, .57, .7, .83]); ink(J(L([[x, 46], [x, 14]]), L([[x - 12, 28], [x + 12, 28]])), 7); r('S', P([[x - 48, 392], [x - 44, 330], [x, 262], [x + 44, 330], [x + 48, 392]])); ink(LAN(x - 9, 330, 18, 46), 3, true) })
    r('S', P('556,600 750,318 944,600')); leaves(750, 318, 388, 282, [.2, .36, .52, .68]); ink(J(L('750,318 750,276'), L('734,292 766,292')), 7)
    r('S', Q(540, 584, 420, base - 584)); twin('S', Q(218, 380, 314, base - 380))
    twin('E', P(`176,${base} 176,470 236,470 236,${base}`)); twin('E', P(`508,${base} 508,440 568,440 568,${base}`))
    each(4, i => { const x = [206, 538, 962, 1294][i], y = i % 3 ? 440 : 470; r('S', P([[x - 34, y], [x, y - 150], [x + 34, y]])); leaves(x, y - 150, 64, 150, [.32]); leaves(x, y - 150, 64, 150, [.66], [[-1], [1], [-1], [1]][i]); ink(L([[x, y - 150], [x, y - 172]]), 6) })
  }, 4)
  r('O', E(750, 508, 58)); at('trefoil', 0, 0, 1, 0, () => each(3, i => r('U', E(...pol(750, 510, 27, -90 + i * 120), 21), 5)))
  each(2, s => each(2, i => { const x = (s ? 990 : 256) + i * 128; r('L', LAN(x, 436, 110, 270)); r('U', LAN(x + 17, 462, 76, 244)); ink(J(...rose8(6, k => L([[x + 26, 552 + k * 26], [x + 55, 540 + k * 26], [x + 84, 552 + k * 26]]))), 4) }))
  twin('S', Q(236, 716, 272, 34)); twinInk(J(...rose8(8, i => E(256 + i * 33, 733, 6))), 2, true)
  // a row of narrow blind arches between the belfries and the gallery
  each(2, s => each(4, i => { const x = (s ? 1002 : 246) + i * 64; r(i % 2 ? 'Y' : 'L', LAN(x, 752, 58, 84)) }))
  twinInk(J(L('186,634 206,608 226,634'), L('518,634 538,608 558,634'), L('186,1150 206,1122 226,1150')), 5); ink(J(...rose8(4, i => { const x = [186, 518, 942, 1274][i], y = 710 + i % 2 * 40; return J(L([[x, y], [x + 22, y]]), L([[x + 18, y + 24], [x + 40, y + 24]]), L([[x, y + 48], [x + 22, y + 48]])) })), 5)
  bold(() => r('L', E(750, 716, 119)), 3)
  // the rose: twelve petals with round ends, a small round light between each two of them
  each(12, i => { const a = i * 30, p = (q, t) => pol(750, 716, q, a + t); r(['R', 'U'][i % 2], [['M', ...p(29, 0)], ['L', ...p(61, 0)], ['C', ...p(86, 2), ...p(86, 28), ...p(61, 30)], ['L', ...p(29, 30)], ['Z']], 5) }); r('Y', E(750, 716, 29))
  at('light', 0, 0, 1, 0, () => each(6, i => r('Y', E(...pol(750, 716, 99, i * 60 + 30), 15.6), 4)))
  // the gallery: a bishop, a king, a queen and an angel on each side, a niche for each
  bold(() => r('S', Q(166, 846, 1168, 184)), 3)
  const edge = (points, corners) => B(points.map((q, i) => Object.assign(q, { corner: corners.includes(i) })))
  // The statues of stone: a bishop with his staff, a king with a book, a queen who prays, an angel. Each has a face of its own.
  const saint = (x, v, f = 1) => { const b = 1022, p = (list, corners) => edge(list.map(([u, w]) => [x + u, b - w]), corners), wide = (list, corners) => p(list.map(([u, w]) => [u * [1.32, 1.6, 1.62, 1.32][v], w - 4]), corners); at('niche', 0, 0, 1, 0, () => r('U', LAN(x - 53, 862, 106, b - 862).map(([o, ...v]) => [o, ...v.map((n, i) => i % 2 ? n : x + (n - x) * 1.36)]), 5))
    if (v === 0) ink(J(L([[x - f * 54, b - 2], [x - f * 54, b - 104]]), O([[x - f * 54, b - 102], [x - f * 56, b - 116], [x - f * 46, b - 121], [x - f * 40, b - 111], [x - f * 47, b - 106]])), 7); if (v === 1) { ink(L([[x - f * 56, b - 2], [x - f * 56, b - 92]]), 7); ink(E(x - f * 56, b - 96, 8), 3, true) }
    if (v === 3) each(2, s => { const m = q => s ? F(q, x) : q; r('Y', m(p([[14, 62], [34, 78], [52, 82], [64, 66], [64, 42], [56, 8], [28, 26]], [0, 5])), 5) })
    if (v === 1) r('Y', E(x, b - 30, 20), 5) // (out of sight; it keeps the count)
    r(['L', 'O', 'L', 'S'][v], v === 2 ? wide([[-37, 4], [-32, 34], [-30, 60], [0, 78], [30, 60], [32, 34], [37, 4]], [0, 6]) : v === 3 ? wide([[-34, 4], [-24, 40], [-22, 62], [-10, 74], [10, 74], [22, 62], [24, 40], [34, 4]], [0, 7]) : p([[-45, 0], [-39, 30], [-69, 37], [-62, 57], [-42, 73], [0, 78], [32, 72], [45, 54], [38, 26], [45, 0]].map(([u, w]) => [f * u, w]), [0, 1, 2, 9]), 5) // (the wide sleeve on the side of the staff reaches to the hand)
    if (!v) ink(O([[x - f * 27, b - 62], [x - f * 33, b - 51], [x - f * 36, b - 41]]), 4)
    at('head', 0, 0, 1, 0, () => r('S', E(x, b - 88, 23.5, 28), 4)); ink(J(L([[x - 13.5, b - 95], [x - 12.5, b - 95]]), L([[x + 12.5, b - 95], [x + 13.5, b - 95]])), 6); ink(O([[x - 6, b - 69], [x, b - 67], [x + 6, b - 69]]), 3)
    const hat = (list, corners) => p(list.map(([u, w]) => [u * 1.26, w - 5]), corners)
    if (v === 0) at('mitre', 0, 0, 1, 0, () => r('Y', hat([[-19, 107], [-23, 128], [0, 152], [23, 128], [19, 107], [0, 111]], [0, 2, 4]), 5))
    if (v === 1) at('crown', 0, 0, 1, 0, () => r('Y', hat([[-21, 105], [-26, 138], [-13, 135], [0, 150], [13, 135], [26, 137], [21, 105], [0, 110]], [0, 1, 2, 3, 4, 5, 6]), 5))
    if (v > 1) at('hair', 0, 0, 1, 0, () => r(v === 2 ? 'Y' : 'O', hat(v === 2 ? [[-22, 88], [-25, 122], [0, 146], [25, 122], [22, 88], [14, 106], [0, 112], [-14, 106]] : [[-20, 96], [-28, 112], [-22, 138], [0, 152], [22, 138], [28, 112], [20, 96], [13, 107], [0, 113], [-13, 107]], v === 2 ? [0, 4] : [0, 6]), 5))
    // the sleeves meet before the breast
    if (v === 1) at('book', 0, 0, 1, 0, () => { r('U', Q(x - 16, b - 50, 32, 32), 5) })
    // the hands: one closes round the staff or the scepter, two are folded in prayer; the lines of the sleeves lead to them

    at('palm', 0, 0, 1, 0, () => { if (v < 2) r('S', E(x - f * 53, b - 22, 16.5, 16.5), 5); else if (v === 2) r('S', p([[0, 62], [17, 42], [14, 20], [-14, 20], [-17, 42]], [0]), 5) })
    if (v === 0) ink(J(L([[x + 4, b - 48], [x + 4, b - 18]]), L([[x - 6, b - 38], [x + 14, b - 38]])), 4)
    if (!v) ink(O([[x + f * 34, b - 50], [x + f * 38, b - 34], [x + f * 32, b - 14]]), 4)
  }
  // (the angel is out of sight; it keeps the count)
  each(2, s => each(4, i => saint(s ? [1246, 1088, 930, -900][i] : [254, 412, 570, -900][i], i, s ? -1 : 1)))
  // the portals: a gable, two arches one behind the other, and doors that fill the point of the inner one
  const portal = (x, w, top, bars = [-1, 1], long = .56) => { const y = top + w * .36, h = base - y
    bold(() => r('L', P([[x - w * .66, top + w], [x, top], [x + w * .66, top + w]])), 2); at('boss', 0, 0, 1, 0, () => r('Y', E(x, top + w * .2, w * .062), 5)); for (const f of [-1, 1]) ink(O([[x + f * w * .12, top + w * .3], [x + f * w * .07, top + w * .35], [x + f * w * .15, top + w * .39]]), 5)
    bold(() => r('E', LAN(x - w / 2, y, w, h)), 3); const two = w > 300, k = two ? .28 : .36, dx = x - w * k, dy = y + w * (.5 - k) * 1.09, dw = w * 2 * k; if (two) r('Y', LAN(x - w * .39, y + w * .12, w * .78, h - w * .12)); else r('Y', LAN(dx, dy, dw, base - dy))
    each(9, i => { const [u, v] = lanAt(x - w * (two ? .445 : .43), y + w * (two ? .06 : .075), w * (two ? .89 : .86), .06 + i * .11), t = Math.atan2(v - (y + w * .8), u - x) * 180 / Math.PI; ink(L([pol(u, v, -4, t), pol(u, v, 4, t)]), 5) })
    r('R', LAN(dx, dy, dw, base - dy)); ink(L([[x, dy], [x, base]]), 7); const H = base - dy
    for (const f of [-1, 1]) { if (bars.includes(f)) for (const t of [.52, .8]) { const v = dy + H * t, u = v > dy + dw * .95 ? dw / 2 : x - rose8(51, i => lanAt(dx, dy, dw, i / 100)).find(p => p[1] <= v)[0]; hinge(x + f * u, v, u * long, -f, 5, w / 360) } ink(E(x + f * 13, dy + H * .67, 5), 4, true) } }
  portal(372, 262, 1036, [-1, 1], .44); portal(1128, 262, 1036, [-1, 1], .44); portal(750, 380, 924, [-1, 1], .5)
  bold(() => each(2, i => r(i % 2 ? 'L' : 'S', Q(130 - i * 60, base + i * 34, 1240 + i * 120, 34))), 3)
  // in front of it a lamp and pigeons
  bold(() => at('lamp', 1412, 1484, 1, 0, () => { r('U', P('-19,-20 -16,-330 16,-330 19,-20')); r('U', P('-40,0 -28,-44 28,-44 40,0')); r('Y', P('-24,-334 -40,-424 40,-424 24,-334')); r('U', P('-52,-420 -20,-462 20,-462 52,-420')) }), 3); ink(L('1412,1022 1412,1004'), 7)
  dove(96, 1486, .95, 'E'); dove(290, 1490, .95, 'E', 1, -1); dove(1160, 1488, .95, 'E', 1)
}),
scene('brownstones', 'Brownstone Block', () => {
  // Seen straight from across the pavement: at the house fronts (z = 0) a unit is a unit of the page, the stoops come towards us.
  const c = camera(0, 165, -2100, 0, 2100, 750, 1130)
  bg('K'); pen(4, () => { r('S', billow(300, 118, .9)); r('S', billow(1210, 128, .8, -1)) })
  r('S', Q(-20, 1295, 1540, 150)); r('B', Q(-20, 1470, 1540, 60)); r('E', Q(-20, 1440, 1540, 32))
  // the slabs of the pavement run towards us
  ink(J(L('-10,1356 1510,1356'), ...[590, 800].map(x => L([[x, 1297], [x + (x - 750) * .06, 1356]])), ...[230, 590, 880, 1310].map(x => L([[x, 1356], [x + (x - 750) * .1, 1440]]))), 4)
  // a sash window with its hood and sill: 0 gable, 1 bow, 2 flat with a keystone
  const win = (x, y, w, h, kind) => { if (kind === 0) A('S', P([[x - 18, y], [x - 18, y - 22], [x + w / 2, y - 56], [x + w + 18, y - 22], [x + w + 18, y]])); if (kind === 1) A('S', [['M', x - 16, y + 4], ['C', x - 12, y - 64, x + w + 12, y - 64, x + w + 16, y + 4], ['Z']]); if (kind === 2) { A('S', Q(x - 16, y - 34, w + 32, 34)); A('Y', P([[x + w / 2 - 20, y - 42], [x + w / 2 + 20, y - 42], [x + w / 2 + 14, y + 4], [x + w / 2 - 14, y + 4]])) }
    A('U', Q(x, y, w, h))
    // a blind of cloth, let down in swags, some lower than others
    const up = [[1, 43, -970], [1, 216, -732], [2, 38, -936], [2, 364, -715]].some(q => q[0] === kind && Math.abs(q[1] - x) < 2 && Math.abs(q[2] - y) < 2) // above a flower box it is raised
    const d = y + h * (up ? .27 : [.42, .54, .46][Math.round(Math.abs(x + y)) % 3]), q = w / 3; at('blind', 0, 0, 1, 0, () => A(kind === 2 ? 'G' : 'Y', [['M', x, y], ['L', x + w, y], ['L', x + w, d], ...[2, 1, 0].map(i => ['C', x + q * (i + .9), d + 20, x + q * (i + .1), d + 20, x + q * i, d]), ['Z']])); if (!up) I(J(...[1, 2].map(i => L([[x + q * i, d - 2], [x + q * i, d - 24]]))), 4)
    if (!up) I(J(L([[x + w * .3, y + h - 14], [x + w * .5, y + h - 34]]), L([[x + w * .5, y + h - 14], [x + w * .74, y + h - 38]])), 4); A('S', Q(x - 14, y + h, w + 28, 28)) }
  const house = (x, W, H, wall, foot, cor, kind, doorColor) => on(front(c, 0, x), () => {
    A(wall, Q(0, -H, W, H)); A(foot, Q(0, -150, W, 150)); A('S', Q(0, -176, W, 34)); A('S', Q(0, -540, W, 34))
    // the cornice on its brackets
    A('S', Q(0, -H + 62, W, 30)); A(cor, Q(0, -H, W, 66)); I(J(...rose8(Math.round(W / 52), i => { const u = 26 + i * 52; return O([[u - 9, -H + 62], [u - 8, -H + 34], [u, -H + 22], [u + 8, -H + 34], [u + 9, -H + 62]]) })), 5)
    const f1 = -H + 160, ww = 88, hh = 124 + (H - 1090) / 2, f2 = f1 + hh + 94; for (const y of [f1, f2]) each(3, i => win(W * (1 + 2 * i) / 6 - ww / 2, y, ww, hh, kind))
    each(2, i => win(42 + i * 132, -426, 90, 182, kind))
    // between the windows a few joints of the bricks show
    for (const [i, y] of [[1, f1 + 50], [2, f1 + 78], [1, f2 + 74], [2, f2 + 36]]) { const u = W * i / 3; I(i === 1 ? J(L([[u - 24, y], [u + 4, y]]), L([[u - 6, y + 16], [u + 22, y + 16]])) : J(L([[u - 4, y], [u + 24, y]]), L([[u - 22, y + 16], [u + 6, y + 16]]), L([[u - 2, y + 32], [u + 22, y + 32]])), 4) }
    // the door between pilasters, a light above it
    const d = W - 105; A('S', Q(d - 82, -436, 34, 290)); A('S', Q(d + 48, -436, 34, 290)); A(kind === 1 ? 'Y' : cor, kind === 0 ? P([[d - 94, -434], [d, -492], [d + 94, -434]]) : kind === 1 ? [['M', d - 94, -434], ['C', d - 80, -496, d + 80, -496, d + 94, -434], ['Z']] : Q(d - 94, -470, 188, 38))
    A('Y', Q(d - 48, -434, 96, 62)); I(J(L([[d - 16, -430], [d - 16, -376]]), L([[d + 16, -430], [d + 16, -376]])), 5)
    A(doorColor, Q(d - 48, -372, 96, 222)); at('panel', 0, 0, 1, 0, () => { A('S', Q(d - 30, -356, 50, 88), 5); A('S', Q(d - 30, -234, 50, 66), 5) }); I(L([[d - 18, -250], [d + 8, -250]]), 6); I(E(d + 34, -252, 6), 3, true)
    return d
  })
  const stoop = (X, col, N = 5) => { const q = 84, R0 = 30, D = 44, z0 = -50, e = z0 - (N - 1) * D
    each(N, i => { const y = 150 - i * R0, z = z0 - i * D; S3(c, i % 2 ? 'S' : 'B', [[X - q, y, z], [X + q, y, z], [X + q, y - R0, z], [X - q, y - R0, z]], 5) })
    for (const s of X < 0 ? [-1, 1] : [1, -1]) { const a = X + s * q, b = X + s * (q + 34), z1 = e - 8
      bold(() => { const inn = s * X < 0 ? b : a, faceIn = Math.sign(-X) === s ? b : a
        S3(c, col, [[faceIn, 0, 0], [faceIn, 214, 0], [faceIn, 214, z0], [faceIn, 84, z1], [faceIn, 0, z1]])
        S3(c, 'S', [[a, 214, z0], [b, 214, z0], [b, 84, z1], [a, 84, z1]]); S3(c, col, [[a, 0, z1], [b, 0, z1], [b, 84, z1], [a, 84, z1]]) }, 2) } }
  house(-880, 500, 1090, 'O', 'O', 'G', 0, 'R'); house(-380, 520, 1130, 'R', 'O', 'E', 1, 'G'); house(630, 500, 1064, 'R', 'O', 'E', 0, 'G'); house(140, 490, 1096, 'O', 'O', 'G', 2, 'U')
  // flowers stand in boxes on some of the sills
  const boxOf = (x, y, w) => at('boxes', x, y, 1, 0, () => { r('G', B(`${-w + 4},2! ${-w - 8},-30 ${-w * .66},-50 ${-w * .32},-38 0,-52 ${w * .32},-38 ${w * .66},-50 ${w + 8},-30 ${w - 4},2!`)); ink(J(...[-.32, .32].map(u => O([[u * w * .8, -8], [u * w * 1.05, -18], [u * w * 1.3, -26]]))), 4); r('B', Q(-w, -2, 2 * w, 36)) })
  boxOf(972, 488, 58); boxOf(1298, 709, 58); boxOf(457, 470, 58); boxOf(630, 709, 58)
  on(front(c, 0), () => { for (const x of [-790, -216]) { A('U', Q(x, -118, 118, 70)); I(J(...[1, 2].map(k => L([[x + k * 39, -106], [x + k * 39, -60]]))), 6) }
    })
  stoop(-485, 'E'); stoop(35, 'E'); stoop(525, 'E')
  // round heads on the cheeks, flowers on the middle ones
  for (const X of [-485, 525]) for (const s of [-1, 1]) { const [x, y] = c(X + s * 101, 84, -226); bold(() => r('Y', E(x, y - 14, 24)), 2) }
  for (const s of [-1, 1]) { const [x, y] = c(35 + s * 101, 84, -214); bold(() => { crown('G', x, y - 84, 60, 50, 8, 2, 14); r('O', P([[x - 28, y - 48], [x + 28, y - 48], [x + 20, y + 4], [x - 20, y + 4]])) }, 2) }
  // a bicycle against the wall of the plinth
  { const x = 1108, y = 1412; at('bicycle', x, y, .95, 0, () => {
    for (const u of [-108, 108]) { r('K', E(u, -66, 62), 11); ink(E(u, -66, 52), 3); ink(J(...rose8(6, i => L([pol(u, -66, 12, i * 60 + 10), pol(u, -66, 36, i * 60 + 10)]))), 4); ink(E(u, -66, 9), 3, true) }
    ink(O([[-176, -74], [-164, -122], [-116, -146], [-66, -132], [-40, -104]]), 7); ink(O([[60, -198], [76, -150], [108, -66]]), 9); ink(L('-46,-150 -54,-190'), 9); at('tube', 0, 0, 1, 0, () => r('U', T('72,-164 50,-104 16,-66 -14,-60 -34,-92 -48,-160', [16, 16, 16], 0, 1, false))); at('chainguard', 0, 0, 1, 0, () => r('Y', T('-112,-66 -60,-64 -8,-62', [17, 19, 25], 0, 1), 6)); ink(E(-112, -66, 5), 3, true); ink(L('-6,-62 10,-24'), 8); ink(L('-6,-22 26,-22'), 9); r('Y', E(-3000, -62, 18), 6) // (out of sight; it keeps the count)
    at('saddle', 0, 0, 1, 0, () => r('R', B('-112,-200! -108,-222 -76,-226 -40,-218 -4,-208! -8,-192 -44,-186 -84,-180 -108,-184'), 6)); ink(O([[96, -214], [66, -206], [60, -194], [34, -198]]), 10)
    r('S', P('82,-212 170,-212 156,-136 96,-136'), 6); ink(L('94,-176 156,-176'), 5) }) }
  // the cat of the house sits in front of the steps
  at('tomcat', 768, 1424, 1, 0, () => { bold(() => { r('O', T('44,-14 84,-10 98,-44 84,-78', [15, 15, 15, 13], 0, 1)); r('O', B('-46,0! -56,-34 -42,-84 -22,-108! 22,-108! 42,-84 56,-34 46,0!')); r('O', B('-48,-112! -44,-152! -16,-134! 16,-134! 44,-152! 48,-112! 46,-94 24,-79 0,-75 -24,-79 -46,-94')) }, 3)
    ink(J(L('-18,-114 -18,-110'), L('18,-114 18,-110')), 8); ink(P('-6,-101 6,-101 0,-94'), 3, true); ink(O('-12,-88 -6,-85 0,-92 6,-85 12,-88'), 4); ink(J(L('-34,-100 -66,-106'), L('-34,-93 -64,-90'), L('34,-100 66,-106'), L('34,-93 64,-90')), 4); ink(J(O('-14,-4 -16,-28 -12,-48'), O('14,-4 16,-28 12,-48'), L('0,-4 0,-20')), 5) })
  // a fire hydrant, and a tree that reaches in from the left
  { const x = 474, y = 1408; bold(() => { at('nozzle', 0, 0, 1, 0, () => { for (const f of [-1, 1]) r('Y', RR(Math.min(x + f * 28, x + f * 78), y - 122, 50, 56, 8)) }); r('U', P([[x - 42, y - 34], [x - 34, y - 150], [x + 34, y - 150], [x + 42, y - 34]])); r('U', RR(x - 56, y - 36, 112, 36, 8)); r('Y', E(x, y - 94, 22)); r('U', B([[x - 48, y - 148], [x - 38, y - 186], [x, y - 206], [x + 38, y - 186], [x + 48, y - 148]].map((q, i) => Object.assign(q, { corner: i % 4 === 0 })))); r('Y', E(x, y - 218, 17)) }, 3) }
  bold(() => { r('B', B('-20,1452! 0,1300 -10,1000 -40,820! 60,820! 44,1000 48,1280 86,1452!')) }, 3); ink(J(O('14,1180 20,1080 12,960'), O('30,1400 24,1310 28,1240')), 4)
  bold(() => { crown('G', 116, 760, 140, 110, 0, 3); crown('G', -10, 660, 190, 160, 0, 4) }, 3)
  // the slabs of the pavement
}),
scene('nightskyline', 'City that Never Sleeps', () => {
  bg('U')
  pen(5, () => { r('L', E(1216, 250, 176)); r('Y', E(1216, 250, 134)); each(4, i => r('S', E([1166, 1258, 1196, 1272][i], [204, 230, 306, 312][i], [30, 38, 26, 18][i]))) })
  // stars in two loose swarms, large and small, and one that falls
  for (const [x, y, q, n] of [[132, 118, 72, 5], [262, 78, 36, 4], [240, 210, 40, 5], [62, 256, 38, 4], [548, 178, 62, 4], [610, 72, 36, 5], [446, 104, 36, 4], [890, 78, 40, 5], [944, 200, 46, 4], [1454, 486, 38, 5]]) star(x, y, q, 'Y', n, n === 4 ? .4 : .48)
  // the far blocks
  pen(4, () => r('L', P('-20,700 120,700 120,560 230,560 230,680 470,680 470,600 700,600 700,560 1010,560 1010,640 1080,640 1080,560 1200,560 1200,640 1284,640 1284,830 1520,830 1520,1200 -20,1200')))
  const lit = (cs, x, y, w, h, n, m, gx, gy) => each(m, j => each(n, i => r(cs[(i * 3 + j * 5) % 4 ? 0 : 1], Q(x + i * (w + gx), y + j * (h + gy), w, h))))
  const base = 1240
  pen(5, () => {
    // the block at the left edge, its floors in bands
    bold(() => r('P', P(`-20,${base} -20,640 150,740 150,${base}`)), 2); each(3, i => r(i % 2 ? 'O' : 'Y', Q(-20, 752 + i * 84, 120, 50)))
    // the hotel with its sign on the roof
    bold(() => { r('R', Q(1250, 800, 290, base - 800)); r('S', Q(1240, 780, 300, 40)) }, 2); lit('YO', 1330, 844, 48, 56, 2, 2, 32, 26)
    ink(J(L('1340,776 1340,700'), L('1444,776 1444,700')), 9); bold(() => r('P', RR(1296, 588, 192, 112, 18)), 2); sign('LUNA', 1392, 620, 48, 8, 3)
    // round-headed tower
    bold(() => r('K', [['M', 112, base], ['L', 112, 560], ['C', 112, 400, 392, 400, 392, 560], ['L', 392, base], ['Z']]), 2)
    each(3, i => { const x = 142 + i * 78, top = [530, 484, 530][i]; r('Y', [['M', x, 940], ['L', x, top + 24], ['C', x, top - 4, x + 60, top - 4, x + 60, top + 24], ['L', x + 60, 940], ['Z']]); ink(J(...rose8(4, j => L([[x, 612 + j * 82], [x + 60, 612 + j * 82]]))), 5) })
    // a plain office tower, half behind the great one, a window lit on each floor (what is out of sight keeps the count)
    bold(() => r('M', P(`820,${base} 820,548 900,548 900,494 1056,494 1056,${base}`)), 2); ink(L('980,490 980,430'), 6)
    each(5, j => { r('Y', Q(j > 2 ? -900 : 1004, 556 + j * 112, 36, 58)); r('M', Q(-900, 0, 50, 50)) })
    // the clock house
    bold(() => { r('O', Q(1092, 760, 176, base - 760)); r('P', P('1092,744 1180,520 1268,744')); r('S', Q(1076, 730, 208, 40)) }, 2)
    r('Y', E(1180, 862, 62)); ink(J(...rose8(12, i => L([pol(1180, 862, 46, i * 30), pol(1180, 862, 53, i * 30)]))), 5); ink(L('1180,824 1180,862 1206,880'), 7); r('B', E(1180, 676, 26))
  })
  // the great tower, seen past its right corner from the river: three setbacks, whose ledges run round both walls to the same two
  // vanishing points, and a pyramid with the spire on its point
  const TH = 36 * Math.PI / 180, c = camera(2600 * Math.sin(TH), 40, -2600 * Math.cos(TH), -36, 2600, 724, 1200)
  const blk = (q, y0, y1, cf, cs) => { for (const [col, p] of [[cs, [[q, y0, -q], [q, y0, q], [q, y1, q], [q, y1, -q]]], [cf, [[-q, y0, -q], [q, y0, -q], [q, y1, -q], [-q, y1, -q]]]]) S3(c, col, p, 6) }
  const walls = q => [front(c, -q, -q), side(c, q, -q)]
  const wins = (q, m, y, h, n, k) => walls(q).forEach((w, s) => { const N = s ? k : n, gap = s ? 40 : 28, W = (2 * (q - m) - (N - 1) * gap) / N; on(w, () => each(N, i => A((i + s) % 2 ? 'S' : 'Y', Q(m + i * (W + gap), -y - h, W, h), 5))) })
  bold(() => {
    { const a = 128, t = [0, 1108, 0]; S3(c, 'L', [[a, 866, -a], [a, 866, a], t]); S3(c, 'P', [[-a, 866, -a], [a, 866, -a], t]); const [x, y] = c(...t); r('Y', P([[x - 20, y + 34], [x, 16], [x + 20, y + 34]])) }
    // each ledge hides the foot of the wall above it and the head of the one below
    blk(98, 700, 830, 'O', 'R'); blk(136, 812, 870, 'S', 'P'); blk(114, 496, 664, 'O', 'R'); blk(134, 646, 706, 'S', 'P')
    blk(148, 296, 458, 'O', 'R'); blk(170, 440, 502, 'S', 'P'); blk(186, 0, 256, 'O', 'R'); blk(208, 238, 302, 'S', 'P')
  }, 4)
  wins(114, 34, 514, 84, 2, 2); wins(148, 34, 314, 80, 3, 2); wins(186, 34, 160, 56, 4, 3); wins(186, 34, 76, 58, 4, 3)
  walls(98).forEach(w => on(w, () => { A('Y', ARCH(48, -800, 100, 82, .9)); I(L('98,-786 98,-720'), 5) }))
  // pinnacles on the corners of the setbacks
  for (const [q, y] of [[208, 302], [170, 502]]) for (const [u, v] of [[-1, -1], [1, 1], [1, -1]]) { const [x, b] = c(u * (q - 14), y, v * (q - 14)); bold(() => r('Y', P([[x - 15, b + 4], [x - 15, b - 38], [x, b - 74], [x + 15, b - 38], [x + 15, b + 4]]), 5), 2) }
  // the river and the old stone bridge
  r('U', Q(-20, 1290, 1540, 230))
  const deck = x => 1112 + ((x - 750) / 750) ** 2 * 56, spans = [[-30, 190], [212, 270], [534, 432], [1018, 270], [1340, 190]]
  const road = (a, b, up) => rose8(13, i => { const x = a + (b - a) * i / 12; return [x, deck(x) + up] })
  const face = [['M', -20, 1400], ['L', -20, deck(-20)], ...O(road(-20, 1520, 0)).slice(1), ['L', 1520, 1400], ['Z']]; bold(() => r('S', face), 4)
  r('O', [...O(road(-20, 1520, 0)), ['L', 1520, deck(1520) + 40], ...O(road(1520, -20, 40)).slice(1), ['Z']])
  each(5, i => { const [x, w] = spans[i], m = x + w / 2, y = deck(m) + 78, k = Math.min(.9, 1.1 * (1400 - y) / w); r('E', ARCH(x - 1, y - 2, w + 2, 1410 - y, k)); r('U', ARCH(x + 32, y + 30, w - 64, 1380 - y, k)) })
  r('U', B('-20,1376! 240,1368 500,1378 760,1368 1010,1378 1260,1368 1520,1376! 1520,1520! -20,1520!'), 6)
  // the moon draws a path on the water
  each(3, i => glint('Y', [1206, 1222, 1204][i], [1396, 1432, 1470][i], [76, 108, 140][i], 16))
  each(3, i => glint(i % 2 ? 'O' : 'Y', [110, 330, 140][i], [1412, 1436, 1470][i], [64, 74, 80][i], 14))
  // the night ferry
  at('ferry', 742, 1446, .96, 0, () => {
    bold(() => { r('O', P('-20,-150 -28,-212 40,-212 44,-150')); r('S', RR(-158, -174, 270, 100, 14)); r('P', P('-226,-34 -226,-82 170,-82 212,-34')); r('R', B('-256,-44! 130,-44! 210,-56 296,-92! 270,-20 220,42! -236,42! -252,10')) }, 4)
    at('ferrywindow', 0, 0, 1, 0, () => { each(3, i => r('Y', RR(-138 + i * 82, -160, 64, 44, 10), 5)); each(5, i => r('Y', E(-190 + i * 84, 0, 19), 5)) })
    ink(J(O('228,-50 240,-54 258,-62'), L('-60,-58 -20,-58'), L('40,-58 80,-58')), 5)
  })
  ink(J(...rose8(4, i => { const [x, y, q] = [[330, 1484, 40], [300, 1400, 30], [1430, 1424, 34], [1440, 1482, 40]][i]; return O([[x - q, y], [x - q / 2, y - 9], [x, y], [x + q / 2, y - 9], [x + q, y]]) })), 5)
  // two lamps on the parapet, left and right of the great tower
  for (const X of [-900, 426, 1050, -900]) zoom(0, 0, 1.12, X, deck(X) + 4, () => { const x = 0; const y = 0; ink(L([[x, y - 8], [x, y - 92]]), 13); ink(J(L([[x - 13, y - 78], [x + 13, y - 78]]), L([[x, y - 146], [x, y - 156]])), 8); bold(() => { r('B', P([[x - 26, y + 10], [x - 18, y - 20], [x + 18, y - 20], [x + 26, y + 10]])); r('Y', B(`${x - 16},${y - 88}! ${x - 30},${y - 112} ${x - 24},${y - 140}! ${x + 24},${y - 140}! ${x + 30},${y - 112} ${x + 16},${y - 88}!`)) }, 2) })
}),
scene('spiralstairs', 'Spiral Staircase', () => at('spiral', 0, 0, 1, 0, () => {
  // Seen from the side: X right, Y up, Z away, the column is the axis. a = 0 is the side towards us, a = 90 the right. Every step is a
  // solid wedge, one rise high, that lies with its back edge on the one below; N of them make a turn, and the eye stands halfway up.
  const N = 10, STEPS = 14, HI = 62, R0 = 74, R1 = 400, RR1 = 388, FIRST = -72, EYE = 455, c = camera(0, EYE, -1500, 0, 1500, 690, 800), at3 = (q, a, y) => c(q * Math.sin(a * Math.PI / 180), y, -q * Math.cos(a * Math.PI / 180))
  const A0 = i => FIRST + i * 360 / N, WALL = 470, TOP = STEPS * HI, arc = (q, a, b, y, n = 14) => Array.from({ length: n + 1 }, (_, i) => at3(q, a + (b - a) * i / n, y))
  const wall = front(c, WALL), group = (name, draw) => at(name, 0, 0, 1, 0, draw)
  // the wall, the floor with its slabs, a tall window and the door upstairs
  pen(5, () => {
    group('wall', () => r('M', Q(-10, -10, 1520, 1520)))
    group('ground', () => { const z = [WALL, 60, -250, -800]; each(3, j => { for (let i = -4; i < 5; i++) { const x = i * 330 - [100, 265, 40][j]; S3(c, (i + j + 8) % 2 ? 'S' : 'K', [[x, 0, z[j]], [x + 330, 0, z[j]], [x + 330, 0, z[j + 1]], [x, 0, z[j + 1]]], 5) } }) })
    group('window', () => { r('S', ARCH(38, 150, 186, 486)); r('K', ARCH(66, 182, 130, 454)); ink(J(L('131,184 131,636'), L('66,330 196,330'), L('66,486 196,486')), 7); r('O', Q(16, 636, 230, 36)) })
    group('door', () => on(wall, () => { A('S', ARCH(628, -TOP - 420, 330, 440)); const d = ARCH(666, -TOP - 380, 254, 400); A('R', d); cut(d, () => A('Y', Q(600, -TOP - 400, 400, 112))); I(d, 6); I(L([[793, -TOP - 376], [793, -TOP - 292]]), 6); I(J(Q(706, -TOP - 244, 72, 300), Q(808, -TOP - 244, 72, 300)), 5) }))
  })
  // a mirror on the wall at the left, a landscape in its frame under the landing
  pen(5, () => { group('mirror', () => { r('Y', E(140, 874, 84, 112)); r('K', E(140, 874, 56, 84)); ink(J(L('112,880 142,836'), L('122,912 166,848')), 5) })
    group('picture', () => { r('O', Q(1172, 570, 288, 248)); r('S', Q(1210, 608, 212, 172)); const v = Q(1236, 634, 160, 120); r('K', v); within(v, () => { r('Y', E(1352, 672, 20)); r('L', P('1220,770 1290,660 1350,770')); r('G', B('1220,780! 1220,728! 1280,716 1340,736 1410,720! 1410,780!')) }); ink(v, 5) }) })
  // the landing begins where the last step ends
  const [XL, ZL] = [R1 * Math.sin(A0(STEPS) * Math.PI / 180), -R1 * Math.cos(A0(STEPS) * Math.PI / 180)]
  bold(() => group('landing', () => { S3(c, 'B', [[0, TOP - HI, 0], [XL, TOP - HI, ZL], [1200, TOP - HI, ZL], [1200, TOP - HI, WALL], [0, TOP - HI, WALL]]); S3(c, 'Y', [[XL, TOP - HI, ZL], [1200, TOP - HI, ZL], [1200, TOP, ZL], [XL, TOP, ZL]]) }), 2)
  const RAIL = 170, high = i => Math.min((i + .5) * HI, TOP - 6 + Math.max(0, 6 - 2 * (STEPS - i) ** 2)) + RAIL
  const see = (t, s) => { const u = t * Math.PI / 180, q = (R0 + R1) / 2; return -q * Math.sin(u) * s * Math.cos(u) + (q * Math.cos(u) - 1500) * s * Math.sin(u) > 0 } // does the eye see the face at t that looks along s?
  const step = i => { const a = A0(i), b = A0(i + 1), near = Math.cos((a + b) / 2 * Math.PI / 180) > .2, far = near || i < 5 ? 0 : 7, y0 = i * HI - far, y1 = y0 + HI + 2 * far
    // (the riser of the last step would only peep out behind the one before it; it is out of sight and keeps the count)
    const side = t => r('R', i === 13 ? Q(-900, 0, 9, 9) : P([at3(R0, t, y0), at3(R1, t, y0), at3(R1, t, y1), at3(R0, t, y1)])), flat = (y, col) => r(col, P([...arc(R1, a, b, y), ...arc(R0, b, a, y)]))
    group('step', () => { if (y1 < EYE && i < 5) flat(y1, 'Y'); else if (near) flat(y0, 'B'); if (i > 4 && see(b, 1)) side(b); if (see(a, -1)) side(a); if (near) r('O', P([...arc(R1, a, b, y0), ...arc(R1, b, a, y1)])) }) }
  // a baluster stands on every step, f of the way across it
  const bar = (i, f = .5, drop = 0, foot = 0) => { const t = A0(i + f), [x, lo] = at3(RR1 - 8, t, (i + 1) * HI), [, hi] = at3(RR1, t, high(i + f)); group('bar', () => r('S', Q(x - 18, hi + drop, 36, lo + foot - hi - drop), 6)) }
  const rail = (i0, i1, more = []) => { const n = Math.round((i1 - i0) * 6), p = []; for (let k = 0; k <= n; k++) { const i = i0 + (i1 - i0) * k / n; p.push(at3(RR1, A0(i), high(i))) } bold(() => group('rail', () => r('G', T([...p, ...more], [16, 16]))), 2) }
  // from the back to the front: the steps behind the column with their rail, the column, the two rows of steps before it
  for (const [i, f] of [[5, .4], [6, .2], [8, .5], [9, .5]]) bar(i, f); rail(4, 10)
  bold(() => { for (const i of [6, 7, 5, 8, 4, 9]) step(i) }, 2)
  // at the left we look at them from below: under each riser a strip of its underside, narrowing to the column
  group('under', () => { for (const i of [7, 8]) { const t = A0(i + 1), [u, v] = at3(R1, t, i * HI - 7), [p, q] = at3(R0, t, i * HI - 7); r('B', P([[u, v], [p, q], [p, q - 14], [u, v - 32]]), 5) } })
  bold(() => group('column', () => r('U', P([...arc(R0, -90, 90, 0), ...arc(R0, 90, -90, 1300)]))), 2)
  bold(() => { group('base', () => { const p = []; for (let i = 1; i < 4; i++) p.push(...arc(R1, A0(i), A0(i + 1), i * HI)); r('B', P([...p, ...arc(R1, A0(4), A0(1), 0)])) }); for (const i of [0, 3, 1, 2]) step(i) }, 3)
  // joints of the stones under the steps
  for (const [a, b, y] of [[22, 40, 62], [-26, -10, 28], [10, 30, 28], [40, 56, 122], [26, 33, 124]]) ink(O(arc(R1, a, b, y, 4)), 5)
  for (let i = 0; i < 4; i++) bar(i, [.85, .5, .5, .15][i]); bar(4, .5, 40, 12); rail(0, 4)
  const newel = (x, foot, t) => bold(() => group('newel', () => { r('U', Q(x - 21, t - 4, 42, foot - t + 4)); r('Y', E(x, t - 24, 31)) }), 3)
  newel(at3(RR1, A0(0) + 2, 0)[0], at3(RR1, A0(0) + 2, 0)[1], at3(RR1, A0(0), high(0))[1])
  for (const [i, f] of [[10, .85], [11, .5], [12, .5], [13, .3]]) bar(i, f)
  bold(() => { for (const i of [10, 13, 11, 12]) step(i) }, 3)
  // the rail of the landing starts at a second post, where that of the stair ends
  const [px, py] = c(XL + 14, TOP + 2, ZL), ry = 122
  group('bar', () => r('S', Q(1441, ry, 36, py - ry), 6))
  bold(() => group('landingrail', () => r('G', Q(px, ry - 16, 600, 32))), 2); rail(10, 13.2, [[px, ry - 10]]); newel(px, py, ry - 16)
  // a plant under the landing
  const leaf = (c, pts, w) => { const sh = T(pts, [5, w * .7, w, w * .82, w * .36, 4]); r(c, sh); short(sh, () => ink(O(pts), 5), 26) }
  at('plant', 1344, 1394, 1, 0, () => {
    bold(() => { leaf('G', '-6,-170 -40,-330 -60,-500', 46); leaf('Y', '6,-170 60,-320 96,-470', 44)
      leaf('G', '-10,-160 -90,-300 -190,-360', 42); leaf('G', '14,-160 100,-260 200,-280', 42); leaf('Y', '-8,-160 -100,-210 -190,-190', 36)
      leaf('G', '4,-160 10,-290 20,-400', 44) }, 2)
    bold(() => { r('O', B('-96,-150! -84,-60 -58,0! 58,0! 84,-60 96,-150!')); r('R', RR(-112, -186, 224, 48, 12)) }, 3) })
})),
scene('libraryhall', 'Great Reading Room', () => {
  const c = camera(0, 285, -520, 0, 900, 750, 860), D = 1500, W = 500, H = 640, bay = 300
  bg('S')
  // the barrel of the ceiling, bay by bay from the far end, with its ribs, and a coffer in every field
  const hoop = (z, q = W, a = 0, b = 180, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return c(q * Math.cos(t), H + q * Math.sin(t), z) }), join = (p, q) => [...O(p), ...O([...q].reverse()).map(([o, ...v]) => [o === 'M' ? 'L' : o, ...v]), ['Z']]
  for (let k = 4; k >= -1; k--) { const z = k * bay; each(3, i => r((i + k) % 2 ? 'M' : 'K', join(hoop(z, W, i * 60, i * 60 + 60, 10), hoop(z + bay, W, i * 60, i * 60 + 60, 10)))); if (k < 3) each(3, i => k === 1 && i === 1 ? 0 : r((i + k) % 2 ? 'K' : 'M', join(hoop(z + 92, W, i * 60 + 11, i * 60 + 49, 8), hoop(z + bay - 48, W, i * 60 + 11, i * 60 + 49, 8)), 5)); if (k < 1) r('Y', join(hoop(z), hoop(z + 44))) }
  // the end wall: a great window above, panels and a door below
  on(front(c, D), () => { A('O', ARCH(-W, -H - W * 1.0, W * 2, H + W, 1)); A('Y', ARCH(-300, -1000, 600, 700)); I(J(L('-100,-980 -100,-300'), L('100,-980 100,-300')), 5); A('B', Q(-W, -260, 1000, 260)); A('R', ARCH(-90, -230, 180, 230, .6)); each(2, i => A('S', Q(i ? 150 : -360, -210, 210, 130), 5)) })
  // the bookcases on both sides, books on every shelf, fewer lines the farther away
  for (const f of [1, -1]) {
    on(plane(c, [f * W, 0, 0], [0, 0, 1]), () => {
      A('B', Q(-240, -H, D + 240, H))
      for (let k = 4; k >= -1; k--) { const z = k * bay
        // the far bays are all alike: the case is one area, and so is the row of books on each of its two shelves
        if (k > 1) { if (k < 4) for (const [y0, y1] of [[-290, -40], [-H + 20, -360]]) each(2, j => { const h = (y1 - y0) / 3, v = y0 + (j + 1) * h - 2, a = z + (k > 2 ? 34 : 66), w = z + bay - 30 - a, s = (j + k + (y0 < -300 ? 1 : 0)) % 2; at('farbooks', 0, 0, 1, 0, () => A(['O', 'S', 'Y', 'G'][(j + 2 * (y0 < -300 ? 1 : 0) + k) % 4], P([[a, v], [a, v - h * (s ? .84 : .7)], [a + w * .36, v - h * (s ? .84 : .7)], [a + w * .36, v - h * (s ? .7 : .86)], [a + w * .7, v - h * (s ? .7 : .86)], [a + w * .7, v - h * .78], [a + w, v - h * .78], [a + w, v]]), 5)) }); if (k > 2) I(L([[z, -H], [z, 0]]), 5); if (k < 3) A('R', Q(z, -H, 48, H)); continue }
        for (const [y0, y1] of [[-290, -40], [-H + 20, -360]]) {
          A('B', Q(z + 62, y0, bay - 72, y1 - y0)); const h = (y1 - y0) / 3
          each(3, j => { if (j > 1) return; const v = y0 + (j + 1) * h - 4; let u = z + (k < 1 ? 70 : 74), n = 0
            if (k === 1) at('midbook', 0, 0, 1, 0, () => [[74, 92, .84], [166, 110, .7]].forEach(([o, q, t], i) => A(['O', 'S', 'G', 'Y', 'R'][(i * 2 + j + (y0 < -300 ? 3 : 0)) % 5], Q(z + o, v - h * t, q, h * t), 5)))
            while (k < 1 && u < z + bay - 34) { const q = k < 1 ? [40, 48, 36, 44, 38][(n + j) % 5] : [52, 60, 46][(n + j) % 3], t = [.82, .66, .74, .86, .6][(n * 2 + j) % 5] * h; if (u + q > z + bay - 8) break; if (k < 1) { A(['O', 'S', 'G', 'Y', 'R'][(n * 3 + j * 2 + (y0 < -300 ? 1 : 0)) % 5], Q(u, v - t, q, t), 5); I(L([[u + 9, v - t * .78], [u + q - 9, v - t * .78]]), 4) } else I(Q(u, v - t, q, t), 4); u += q; n++ } })
          I(J(...[1, 2].map(j => L([[z + 62, y0 + j * h], [z + bay - 10, y0 + j * h]]))), k < 1 ? 7 : 5)
        }
        A('R', Q(z, -H, 48, H)); if (k !== 1) I(J(L([[z + 24, -270], [z + 24, -40]]), L([[z + 24, -H + 40], [z + 24, -370]])), 4) }
      A('Y', Q(-240, -H - 20, D + 240, 44))
    })
    // the gallery between the two floors
    S3(c, 'S', [[f * W, 300, -240], [f * W, 300, D], [f * (W - 70), 300, D], [f * (W - 70), 300, -240]]); bold(() => S3(c, 'Y', [[f * (W - 70), 296, -240], [f * (W - 70), 296, D], [f * (W - 70), 392, D], [f * (W - 70), 392, -240]]), 1)
    // its railing: a hand rail over a plain parapet with short balusters
    on(side(c, f * (W - 70)), () => { at('handrail', 0, 0, 1, 0, () => bold(() => A('O', Q(-240, -404, D + 240, 30), 5), 1)); each(15, i => { const z = -136 + i * 46 + i * i * .9; I(L([[z, -358], [z, -314]]), 5) }) })
  }
  // the floor of stone slabs, and the carpet
  S3(c, 'S', [[-W, 0, -240], [W, 0, -240], [W, 0, D], [-W, 0, D]]); for (const f of [1, -1]) each(2, j => each(3, i => { if ((i + j) % 2) S3(c, 'O', [[f * (75 + i * 142), 0, -270 + j * 170], [f * (75 + i * 142 + 142), 0, -270 + j * 170], [f * (75 + i * 142 + 142), 0, -100 + j * 170], [f * (75 + i * 142), 0, -100 + j * 170]], 5) }))
  S3(c, 'R', [[-74, 0, -260], [74, 0, -260], [74, 0, D], [-74, 0, D]]); S3(c, 'Y', [[-46, 0, -260], [46, 0, -260], [46, 0, D], [-46, 0, D]]); each(4, i => { const z = [-205, -110, 10, 170][i], h = [42, 52, 66, 90][i]; S3(c, i % 2 ? 'O' : 'U', [[0, 0, z - h], [32, 0, z], [0, 0, z + h], [-32, 0, z]]) })
  // what stands on the tables
  const lamp = (x, y, z, k, v) => on(front(c, z, x), () => { bold(() => { I(L([[0, -y], [0, -y - 40 * k]]), 9); const foot = B(`${-27 * k},${-y}! ${-24 * k},${-y - 14 * k} ${-8 * k},${-y - 21 * k} ${8 * k},${-y - 21 * k} ${24 * k},${-y - 14 * k} ${27 * k},${-y}!`); A('Y', foot, 5); if (v) I(B(`${-20 * k},${-y}! ${-12 * k},${-y - 9 * k} ${12 * k},${-y - 9 * k} ${20 * k},${-y}!`), 4, true); if (v) A('G', P([[-44 * k, -y - 36 * k], [-24 * k, -y - 80 * k], [24 * k, -y - 80 * k], [44 * k, -y - 36 * k]])); else A('G', B(`${-44 * k},${-y - 36 * k}! ${-34 * k},${-y - 66 * k} ${-16 * k},${-y - 76 * k}! ${16 * k},${-y - 76 * k}! ${34 * k},${-y - 66 * k} ${44 * k},${-y - 36 * k}!`)) }, 1) })
  const pile = (x, y, z, list, h = 17) => on(front(c, z, x), () => list.reduce((v, [o, w, col]) => { A(col, Q(o - w / 2, v - h, w, h), 5); I(L([[o - w / 2 + 14, v - h + 5], [o - w / 2 + 14, v - 5]]), 4); return v - h }, -y))
  const globe = (x, y, z, k) => { const [u, v] = c(x, y, z), s = 900 / (z + 520) * k; bold(() => { ink(L([[u, v], [u, v - 14 * s]]), 9); ink(L([[u - 17 * s, v], [u + 17 * s, v]]), 9); r('U', E(u, v - 42 * s, 31 * s)) }, 1); at('land', u, v - 42 * s, s, 0, () => within(E(0, 0, 31), () => { r('G', B('-34,-26 -8,-32 4,-20 -4,-6 -14,2 -16,16 -30,10'), 5); r('G', B('10,-2 24,-10 36,0 30,20 14,30 4,16'), 5) })); ink(E(u, v - 42 * s, 31 * s), 6) }
  // a desk closed to the floor: its front in panels, two pilasters, the top
  const table = (x0, z, d, w = 290) => { const x1 = x0 + w, n = z < 100; bold(() => { S3(c, 'O', [[x0, 90, z], [x1, 90, z], [x1, 90, z + d], [x0, 90, z + d]]); on(front(c, z), () => { A('B', Q(x0 + 6, -74, w - 12, 74)); A('O', Q(x0 - 4, -92, w + 8, n ? 20 : 26)) }) }, 2) }
  // a chair, turned by a degrees from the desk it belongs to: four legs, a thick seat, and an open back, two posts and a top rail in
  // one piece with a slat between them
  const chair = (x, z, a) => { const C = Math.cos(a * Math.PI / 180), N = Math.sin(a * Math.PI / 180), g = (u, y, v) => c(x + (u * C + v * N), y, z + (v * C - u * N)), s = 900 / (z + 520), q = 39, d = 36
    const legs = [[-q + 8, d - 8], [q - 8, d - 8], [-q + 8, -d + 8], [q - 8, -d + 8]], cs = [[-q, -d], [q, -d], [q, d], [-q, d]], near = z < 100, low = cs.map(([u, v]) => g(u, 42, v)), top = cs.map(([u, v]) => g(u, 54, v))
    const back = pts => pts.map(([u, y, k]) => Object.assign(g(u, y, -d - (y - 54) * .12), { corner: !k }))
    bold(() => {
      for (const [u, v] of legs) r('B', beam(...g(u, 48, v), ...g(u * 1.06, 0, v * 1.06), 17 * s), 5)
      // the outline of the slab: its top and the edges below it, one area
      const all = [...top, ...low], hull = (() => { const p = [...all].sort((m, n) => m[0] - n[0] || m[1] - n[1]), half = l => { const h = []; for (const e of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (e[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (e[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(e) } return h.slice(0, -1) }; return [...half(p), ...half(p.reverse())] })()
      // a near chair shows the edge of its seat and the seat itself, which is wider at the front, as areas of their own
      if (near) { const w = q * 1.28, t = [g(-q, 56, -d), g(q, 56, -d), g(w, 56, d), g(-w, 56, d)], f = x < 0 ? 1 : -1; if (Math.abs(x) > 250) at('seatside', 0, 0, 1, 0, () => r('R', P([t[f > 0 ? 1 : 0], t[f > 0 ? 2 : 3], g(f * w, 36, d), g(f * q, 36, -d)]), 5)); at('seat', 0, 0, 1, 0, () => r('R', P(t), 5)); r('R', P([t[0], t[1], g(q, 36, -d), g(-q, 36, -d)]), 5) }
      else { r('R', P(hull), 5); within(P(hull), () => ink(P(top), 5)) }
      if (z < 100) { r('O', P(back([[-q + 6, 76], [q - 6, 76], [q - 6, 96], [-q + 6, 96]])), 5)
        r('B', B(back([[-q, 50], [-q - 4, 138], [-q * .5, 146, 1], [0, 149, 1], [q * .5, 146, 1], [q + 4, 138], [q, 50], [q - 17, 50], [q - 15, 112], [0, 118, 1], [-q + 15, 112], [-q + 17, 50]])), 5) }
      else r('O', B(back([[-q, 54], [-q - 4, 138], [0, 148, 1], [q + 4, 138], [q, 54]])), 5)
    }, 2) }
  for (const f of [1, -1]) { const X = x => f > 0 ? x : -x
    table(f > 0 ? 104 : -284, 230, 150, 180); lamp(X(222), 90, 300, 1.15, 1);
    chair(f * 9000, 190, 0); chair(f * 194, 190, 0)
    table(f > 0 ? 104 : -394, 0, 128); lamp(f > 0 ? 303 : -306, 90, 66, 1.15) }
  globe(130, 90, 40, .92); pile(-136, 90, 30, [[0, 58, 'R'], [4, 46, 'U']], 24)
  chair(-330, -36, 8); chair(-166, -40, -8); chair(170, -36, 10); chair(330, -40, -8)
  // the great ring of lamps on its chain
  { const x = 750, y = 274, cup = (u, v) => { bold(() => { r('B', P([[u - 13, v + 34], [u + 13, v + 34], [u + 13, v - 8], [u - 13, v - 8]])); r('Y', B(`${u - 26},${v}! ${u - 44},${v - 70}! ${u + 44},${v - 70}! ${u + 26},${v}! ${u},${v + 8}`)) }, 1) }
    // seen from below: the near side of the hoop is the upper one, and under it one sees its whole underside with a glass bowl
    ink(L([[x, -10], [x, 50]]), 8); ink(J(...[-172, 172].map(u => L([[x, 64], [x + u, y - 60]]))), 6); bold(() => { r('O', E(x, 62, 24)) }, 2)
    { const a = y + 46, arc = (h, k, back) => back ? ['C', x + 196, h + k, x - 196, h + k, x - 200, h] : ['C', x - 196, h + k, x + 196, h + k, x + 200, h]
      bold(() => { r('S', [['M', x - 200, a], arc(a, -64), arc(a, 64, true), ['Z']]); r('O', [['M', x - 200, a], ['L', x - 200, a - 44], arc(a - 44, -64), ['L', x + 200, a], arc(a, -64, true), ['Z']]) }, 2); at('bowl', 0, 0, 1, 0, () => r('Y', E(x, a + 4, 116, 25), 5)) }
    for (const [u, v] of [[-186, -18], [0, -58], [186, -18]]) cup(x + u, y + v) }
}),
scene('modernvilla', 'Modern Villa', () => {
  const c = camera(1500, 330, -1700, -38, 2200, 660, 790)
  bg('K'); pen(4, () => { r('Y', E(1010, 262, 128)); r('M', lobes(560, 96, 190, 50, 9, .5)) }); ink(J(O('700,196 722,182 742,200 764,180 790,192'), O('800,140 816,130 830,143 846,128 866,138'), O('774,250 790,240 804,253 820,238 838,248')), 6)
  // all but the palm and the beds in front is drawn a little larger, from the lower edge up
  zoom(700, 1500, 1.1, 700, 1500, () => {
  pen(5, () => { r('M', P('-10,700 180,560 330,640 520,500 700,640 900,560 1160,690 1330,600 1510,700 1510,900 -10,900')); crown('G', 330, 860, 160, 110, 0, 0); crown('G', 60, 900, 170, 110, 0, 0); crown('G', 1470, 850, 150, 120, 0, 3) })
  at('farpalm', 0, 0, 1, 0, () => palmtree(1262, 880, 598, -40, 132, [[-164, 1, -66], [-16, 1, 66], [-132, 1.05, -46], [-48, 1.05, 46], [-90, 1, 20], [168, .8, -70], [12, .8, 70]]))
  // lawn and terrace
  r('G', Q(-20, 860, 1540, 660)); S3(c, 'S', [[-330, 0, -330], [1180, 0, -330], [1180, 0, 700], [-330, 0, 700]])
  bold(() => {
    // the ground floor, set back, in glass
    S3(c, 'O', [[-200, 0, 120], [330, 0, 120], [330, 320, 120], [-200, 320, 120]]); S3(c, 'O', [[330, 0, 120], [330, 0, 560], [330, 320, 560], [330, 320, 120]])
  }, 2)
  on(front(c, 120), () => { each(3, i => A('U', Q(-20 + i * 112, -296, 104, 292))); I(L('98,-170 98,-120'), 7)
    // behind the glass: a plant in its pot and a standing lamp
    cut(Q(204, -296, 104, 292), () => { each(3, i => A(i < 2 ? 'M' : 'G', PET(256, -90, [-134, -46, -90][i], 6, [74, 74, 124][i], [40, 40, 38][i], .6), 5)); A('O', P([[226, -90], [286, -90], [276, -8], [236, -8]]), 5) }); I(Q(204, -296, 104, 292), 5)
    A('Y', P([[-2, -190], [14, -250], [50, -250], [66, -190]]), 5); I(L('32,-186 32,-14'), 7); I(L('8,-12 56,-12'), 8) }); on(side(c, 330), () => { each(2, i => A('U', Q(176 + i * 190, -256, 150, 250))); I(J(L([[196, -130], [196, -100]]), L([[386, -130], [386, -100]])), 5) })
  // the upper floor thrust out over the terrace
  bold(() => {
    S3(c, 'E', [[-210, 320, 0], [760, 320, 0], [760, 320, 560], [-210, 320, 560]])
    S3(c, 'S', [[760, 320, 0], [760, 320, 560], [760, 668, 560], [760, 668, 0]]); S3(c, 'S', [[-210, 320, 0], [760, 320, 0], [760, 668, 0], [-210, 668, 0]])
    S3(c, 'E', [[830, 640, -70], [830, 640, 620], [830, 682, 620], [830, 682, -70]]); S3(c, 'E', [[-150, 640, -70], [830, 640, -70], [830, 682, -70], [-150, 682, -70]])
  }, 4)
  on(front(c, 0), () => { A('U', Q(-20, -612, 700, 264)); each(4, i => A(i % 2 ? 'Y' : 'U', Q(-10 + i * 172, -604, 160, 248)))
    at('curtain', 0, 0, 1, 0, () => { A('M', [...O('70,-604 104,-480 74,-356'), ['L', -10, -356], ['L', -10, -604], ['Z']], 5); A('M', [...O('630,-604 588,-480 620,-356'), ['L', 666, -356], ['L', 666, -604], ['Z']], 5) })
    // upstairs a hanging lamp and a plant on the sill
    I(L('242,-600 242,-520'), 6); A('O', B('196,-478! 206,-516 242,-526 278,-516 288,-478!'), 5); each(5, i => A(i % 2 ? 'M' : 'G', PET(414, -400, [-160, -20, -128, -52, -90][i], 6, [62, 62, 84, 84, 104][i], 34, .6), 5)); A('R', P([[384, -404], [444, -404], [434, -358], [394, -358]]), 5) })
  on(side(c, 760), () => { A('U', Q(120, -600, 300, 230)); I(L('270,-600 270,-370'), 5) })
  for (const [x, z] of [[720, 500], [720, 30]]) { const [a, b] = c(z > 100 ? -9000 : x, 0, z), [, t] = c(x, 320, z); r('E', Q(z > 100 ? -900 : a - 14, t + 4, 28, b - t - 4)) }
  // the stone chimney wall
  bold(() => { S3(c, 'O', [[-60, 0, -30], [-60, 0, 90], [-60, 800, 90], [-60, 800, -30]]); S3(c, 'E', [[-230, 0, -30], [-60, 0, -30], [-60, 800, -30], [-230, 800, -30]]) }, 4)
  at('stone', 0, 0, 1, 0, () => on(front(c, -30), () => each(13, j => { const y = -800 + j * 800 / 13, m = j % 2 ? -174 : -116; A(j % 2 ? 'S' : 'E', Q(-230, y, m + 230, 800 / 13), 5); A(j % 2 ? 'E' : 'S', Q(m, y, -60 - m, 800 / 13), 5) })))
  // the paving of the terrace
  within(P([c(-330, 0, -330), c(1180, 0, -330), c(1180, 0, 700), c(336, 0, 700), c(336, 0, 110), c(-30, 0, 110), c(-60, 0, -30), c(-330, 0, -30)]), () => { for (const x of [-130, 100, 330, 560, 790, 1010]) L3(c, [[x, 0, x === 560 ? 20 : -330], [x, 0, x < 0 ? -30 : x < 400 ? 116 : 700]], 4); for (const z of [-190, 20, 270]) { L3(c, [[z > 200 ? 336 : z > 0 ? -60 : -330, 0, z], [z < 0 ? 330 : 1180, 0, z]], 4); if (z < 0) L3(c, [[790, 0, z], [1180, 0, z]], 4) } })
  // the pool
  const X0 = 210, X1 = 1000, Z0 = -370, Z1 = -770
  bold(() => S3(c, 'S', [[X0, 6, Z0], [X1, 6, Z0], [X1, 6, Z1], [X0, 6, Z1]]), 3); const pool = P([c(X0 + 46, 6, Z0 - 40), c(X1 - 46, 6, Z0 - 40), c(X1 - 46, 6, Z1 + 40), c(X0 + 46, 6, Z1 + 40)])
  within(pool, () => { S3(c, 'U', [[X0, 6, Z0], [X1, 6, Z0], [X1, 6, Z1], [X0, 6, Z1]]); S3(c, 'K', [[X0, -44, Z0 - 40], [X1, -44, Z0 - 40], [X1, -44, Z1], [X0, -44, Z1]]); each(5, i => { const [x, y] = c([330, 530, 740, 480, 700][i], -44, [-500, -490, -500, -620, -630][i]); ink(O([[x - 52, y - 6], [x - 26, y - 12], [x, y], [x + 26, y - 4], [x + 52, y + 6]]), 5) }) }); ink(pool, 6)
  // the coping of the pool in slabs
  { const s = (a, b) => L([c(...a), c(...b)]), xs = rose8(6, i => X0 + 46 + (X1 - X0 - 92) * i / 5), zs = [-410, -517, -623, -730]; ink(J(...xs.map(x => J(s([x, 6, Z0 - 12], [x, 6, Z0 - 28]), s([x, 6, Z1 + 13], [x, 6, Z1 + 27]))), ...zs.map(z => J(s([X0 + 14, 6, z], [X0 + 32, 6, z]), s([X1 - 14, 6, z], [X1 - 32, 6, z])))), 5) }
  // a parasol on a slim pole, and in its shade a lounger with a striped mat
  { const [x, y] = c(846, 0, -20), t = y - 270, u = [-138, -69, 0, 69, 138], e = [34, 52, 56, 52, 34]; bold(() => r('E', P([[x - 52, y + 12], [x - 34, y - 24], [x + 34, y - 24], [x + 52, y + 12]])), 2); ink(L([[x, y - 24], [x, t]]), 12); bold(() => { each(4, i => r(i % 2 ? 'Y' : 'R', [['M', x, t - 84], ['C', x + u[i] * .5, t - 80, x + u[i] * .9, t - 26, x + u[i], t + e[i]], ['C', x + u[i] + 24, t + 34, x + u[i + 1] - 24, t + 34, x + u[i + 1], t + e[i + 1]], ['C', x + u[i + 1] * .9, t - 26, x + u[i + 1] * .5, t - 80, x, t - 84], ['Z']])); r('Y', E(x, t - 94, 16)) }, 3) }
  on(front(c, -236, 486), () => {
    // four legs, the far ones a step behind, and a prop that holds up the back
    I(J(L('62,-34 62,-2'), L('250,-34 250,-2')), 11); at('leg', 0, 0, 1, 0, () => bold(() => { for (const [x, w] of [[4, 38], [266, 32]]) A('B', P([[x, -44], [x + w, -44], [x + w - 3, 16], [x + 3, 16]]), 5) }, 2)); I(L('272,-136 286,-54'), 10)
    bold(() => { A('B', P('-6,-58 194,-58 292,-164 308,-148 228,-58 306,-58 306,-28 -6,-28')); A('Y', B('-4,-58! -14,-70 -4,-86! 176,-86! 252,-170! 276,-146! 194,-58!')) }, 3)
    I(J(...[34, 74, 114, 154].map(x => L([[x, -86], [x, -58]])), L('200,-112 224,-90')), 5); bold(() => A('R', B('244,-164! 286,-214! 306,-214 312,-196! 268,-148! 250,-150')), 2)
  })
  })
  ink(J(...[[290, 1000], [230, 960], [560, 1470]].flatMap(([x, y]) => [-1, 0, 1].map(i => O([[x + i * 8, y], [x + i * 11, y - 15], [x + i * 22, y - (i ? 25 : 36)]])))), 5)
  // palms, and the beds in front
  palmtree(80, 1300, 960, 44, 250, [[-160, 1, -70], [-20, 1, 70], [-135, 1.05, -50], [-45, 1.05, 50], [-105, 1, -30], [-72, 1, 36], [170, .8, -70], [12, .8, 70]])
  bold(() => { crown('G', 40, 1330, 130, 80, 0, 0); crown('M', 190, 1360, 120, 72, 0, 0) }, 2); bumps([[52, 1296], [256, 1372], [196, 1322, -1]], 18)
  bold(() => { each(7, i => { const a = [-160, -20, -138, -42, -118, -62, -90][i]; frond(i % 2 ? 'M' : 'G', 1410, 1540, a, 212, a < -90 ? -34 : 34, 46, 5) }); r('E', B('1180,1520! 1190,1460 1250,1440 1310,1468 1330,1520!')) }, 2)
  bold(() => { each(6, i => { const a = [-158, -22, -130, -50, -106, -76][i]; r(i % 2 ? 'G' : 'M', PET(150, 1520, a, 0, 190, 62, .4)) }) }, 2); r('E', B('260,1520! 270,1462 340,1440 400,1470 414,1520!')); r('E', B('392,1520! 410,1484 460,1474 500,1520!'))
}),
scene('rooftops', 'Rooftops and Chimneys', () => {
  bg('U'); r('Y', E(420, 270, 190)); at('crater', 0, 0, 1, 0, () => each(5, i => r('S', E([340, 462, 500, 306, 410][i], [216, 306, 200, 330, 150][i], [28, 36, 24, 22, 20][i]), 5))); each(5, i => star([90, 740, 960, 1180, 1410][i], [120, 150, 300, 120, 290][i], [44, 42, 40, 50, 42][i])); pen(5, () => r('M', lobes(690, 396, 170, 46, 8, .5)))
  pen(4, () => { r('L', P('-10,560 70,560 70,500 120,440 170,500 170,560 330,560 330,520 520,520 520,600 700,600 700,540 760,480 820,540 820,600 1010,600 1010,560 1180,560 1180,420 1210,420 1240,270 1270,420 1300,420 1300,560 1510,540 1510,1250 -10,1250')); r('Y', ARCH(1222, 450, 38, 60)) })
  // the houses across the lane, each with its own roof, eaves and windows
  const tiles = (shape, x, y, w, h, q, c1, c2) => { within(shape, () => { const n = Math.round(h / (q * .8)); each(n, j => { const k = n - 1 - j, v = y + k * h / n, t = k ? h / n * .3 : 0; for (let i = -1; i <= w / q + 1; i++) { const u = x + i * q - (k % 2 ? q / 2 : 0); r((i + k) % 2 ? c1 : c2, [['M', u, v - t], ['L', u + q, v - t], ['L', u + q, v + h / n * .8], ['C', u + q - 4, v + h / n * 1.16, u + 4, v + h / n * 1.16, u, v + h / n * .8], ['Z']]) } }) }); ink(shape, 7) }
  const win = (x, y, w, h, sh) => { r('S', Q(x - 10, y - 26, w + 20, 26)); r('Y', Q(x, y, w, h)); ink(J(L([[x + w / 2, y], [x + w / 2, y + h - 12]]), L([[x + 14, y + h * .45], [x + w * .34, y + h * .45]]), L([[x + w * .66, y + h * .45], [x + w - 14, y + h * .45]])), 5); r('S', Q(x - 14, y + h, w + 28, 24)); if (sh) for (const u of [x - 44, x + w + 2]) { r('G', Q(u, y, 42, h)); ink(J(...rose8(3, i => L([[u + 14, y + (i + 1) * h / 4], [u + 28, y + (i + 1) * h / 4]]))), 4) } }
  const stack = (x, y, w, h) => { r('R', Q(x, y, w, h)); each(2, i => r('O', P([[x + w * (.08 + i * .48), y - 24], [x + w * (.12 + i * .48), y - 84], [x + w * (.4 + i * .48), y - 84], [x + w * (.44 + i * .48), y - 24]]))); r('S', Q(x - 12, y - 30, w + 24, 32)); { const s = []; each(Math.floor(h / 28), j => { const v = y + (j + 1) * 28, a = x + (j % 2 ? 16 : w * .5); s.push(L([[a, v], [a + w * .34, v]])) }); ink(J(...s), 4) } }
  pen(5, () => {
    stack(470, 560, 96, 150); r('S', Q(330, 760, 420, 460)); tiles(P('352,620 740,620 780,776 306,776'), 306, 620, 480, 156, 78, 'R', 'O'); r('S', Q(306, 770, 470, 26)); win(420, 860, 84, 130, true); win(-900, 1060, 84, 130, true)
    stack(1330, 560, 96, 160); r('S', Q(1180, 800, 360, 420)); tiles(P('1188,640 1520,640 1520,810 1124,810'), 1120, 640, 420, 170, 78, 'O', 'R'); r('S', Q(1106, 804, 420, 26)); win(1344, 890, 90, 130, true)
    r('M', P('580,1220 580,900 760,690 940,900 940,1220')); bold(() => r('S', P('540,916 760,656 980,916 926,916 760,724 594,916')), 2); r('Y', E(760, 840, 42)); ink(J(L('760,816 760,864'), L('736,840 784,840')), 5); win(638, 960, 80, 120); win(806, 960, 80, 120)
  })
  // courses of brick where the plaster has gone, and the boards of the gable
  { const course = (x, y, n, w = 46, h = 24) => J(...rose8(n, i => J(L([[x + i * w, y], [x + i * w, y + h * .5]])))), rows = (x, y, list) => ink(J(...list.map(([o, n], j) => J(L([[x + o * 46, y + j * 24], [x + (o + n) * 46, y + j * 24]]), course(x + (o + .5 + (j % 2) * .5) * 46, y + j * 24, n - (j % 2))))), 4)
    rows(392, 1006, [[.2, 2], [0, 3]]); rows(1200, 830, [[0, 2], [.3, 2.4], [0, 1.6]]); rows(1352, 1064, [[0, 3], [.4, 2.2]])
    ink(J(...[930, 978, 1026, 1074].map(y => J(L([[594, y], [622, y]]), L([[734, y], [790, y]])))), 4) }
  // the roof in front, its ridge, a chimney and the cat
  bold(() => r('R', P('-20,1520 -20,1130 1520,1130 1520,1520')), 3); each(3, j => each(8 + j % 2, i => { const w = 194, y = 1410 - (2 - j) * 112, x = -20 + (i - (j % 2 ? .5 : 0)) * w; r(['R', 'O', 'R', 'O'][(i * 3 + j) % 4], [...(j ? [['M', x, y - 5.5], ['C', x + w / 4 - 4, y - 5.5, x + w / 2 - 8, y - 21, x + w / 2, y - 52], ['C', x + w / 2 + 8, y - 21, x + w * .75 + 4, y - 5.5, x + w, y - 5.5]] : [['M', x, y - 30], ['L', x + w, y - 30]]), ...(j === 2 ? [['L', x + w, y + 120], ['L', x, y + 120]] : [['L', x + w, y + 60], ['C', x + w - 16, y + 122, x + 16, y + 122, x, y + 60]]), ['Z']]); ink(J(...rose8(1 + (i + j) % 3, k => { const u = x + 48 + k * 46 + rnd(-8, 8), v = y + 36 + rnd(-10, 14); return O([[u, v - 24], [u + 5, v], [u, v + 22 + (k % 2) * 12]]) })), 4) })); 
  bold(() => [-180, 0, 180, 360, 540, 720, 900, 1080, 1390].forEach((x, i) => { const w = x === 1080 ? 322 : 192; r(i % 2 ? 'O' : 'S', [['M', x, 1190], ['L', x, 1144], ['C', x + 30, 1112, x + w - 32, 1112, x + w, 1136], ['L', x + w, 1190], ['Z']]) }), 3)
  bold(() => { r('R', Q(130, 820, 230, 320)); r('S', Q(106, 780, 278, 46)); for (const x of [168, 268]) { r('O', P([[x - 6, 782], [x + 6, 680], [x + 56, 680], [x + 68, 782]])); r('S', RR(x - 4, 656, 70, 30, 10)) } }, 4); ink(J(...rose8(6, j => J(j < 5 ? L([[134, 878 + j * 52], [356, 878 + j * 52]]) : [], ...(j % 2 ? [182, 245, 308] : [207, 282]).map(x => L([[x, 826 + j * 52], [x, 878 + j * 52]]))))), 5); pen(5, () => { r('M', B('186,650! 166,600 196,560 182,510 212,462! 222,512 240,560 212,602 222,650!')); r('M', B('290,650! 276,614 302,584 294,540 326,506! 330,548 346,586 320,616 326,650!')) })
  at('cat', 1090, 1146, 1.02, 0, () => {
    const body = B('-60,-318 -92,-272 -98,-206 -116,-150 -152,-92 -158,-34 -136,18 -92,40 -52,48 -30,82 -20,132 0,186 28,228 40,262 30,290 4,300! 34,318 66,302 80,264 70,214 48,164 36,118 34,78 52,48 92,40 136,18 158,-34 152,-92 116,-150 98,-206 92,-272 60,-318')
    bold(() => { r('E', body); r('E', B('0,-292 -60,-302 -104,-342 -112,-392 -94,-434! -100,-520! -42,-470! 0,-476 42,-470! 100,-520! 94,-434! 112,-392 104,-342 60,-302')) }, 4)
    // the coat: stripes that taper from the flanks to the back, rings on the tail, haunches and white paws, each cut to the body
    within(body, () => {
      at('stripe', 0, 0, 1, 0, () => { for (const [y, l] of [[-262, 84], [-204, 92], [-146, 100]]) for (const f of [1, -1]) r('S', B([[f * 130, y - 34], [f * (l + 14), y - 26], [f * (l - 36), y - 2], [f * (l - 66), y + 24], [f * (l - 20), y + 22], [f * 130, y + 10]].map((p, i) => Object.assign(p, { corner: i === 0 || i === 3 || i === 5 })))) })
      at('haunch', 0, 0, 1, 0, () => { for (const f of [1, -1]) r('E', B([[f * 190, -130], [f * 118, -122], [f * 70, -84], [f * 52, -30], [f * 66, 20], [f * 100, 70], [f * 190, 70]].map((p, i) => Object.assign(p, { corner: i === 0 || i > 4 })))) })
      at('paw', 0, 0, 1, 0, () => { for (const f of [1, -1]) r('S', B([[f * 180, -34], [f * 130, -34], [f * 92, -14], [f * 88, 18], [f * 104, 60], [f * 180, 60]].map((p, i) => Object.assign(p, { corner: i === 0 || i > 3 })))) })
      at('ring', 0, 0, 1, 0, () => { r('S', B('-60,62! 2,86 80,60! 90,104! 10,130 -60,112!')); r('S', B('-30,164! 28,174 90,140! 100,186! 48,214 -20,212!')); r('S', B('20,250! 58,258 110,240! 110,330! -20,330! -20,262!')) })
    }); ink(J(O('-126,24 -122,10 -114,4'), O('126,24 122,10 114,4')), 5); ink(J(...[-40, 8].map(y => O([[-18, y - 5], [0, y + 5], [18, y - 5]]))), 6)
    ink(J(O('-84,-488 -78,-454 -62,-446'), O('84,-488 78,-454 62,-446')), 4); ink(J(O('-30,-464 -26,-424'), O('0,-468 0,-412'), O('30,-464 26,-424'), O('-104,-366 -84,-362'), O('104,-366 84,-362'), O('-98,-338 -78,-338'), O('98,-338 78,-338')), 6); ink(J(L('-108,-342 -160,-354'), L('-106,-330 -158,-328'), L('108,-342 160,-354'), L('106,-330 158,-328')), 4)
  })
}),
scene('bookshop', 'Corner Bookshop', () => {
  const c = camera(700, 190, -1010, -36, 2020, 800, 1010), q = 95, H = 720
  bg('K'); pen(4, () => { r('M', billow(1262, 170, .88)) }); pen(5, () => { shrub('G', 1420, 1110, 200, 410, 9); bumps([[1420, 790], [1382, 880], [1456, 930], [1400, 1010]]) })
  // the street, the pavement that follows both fronts, its curb and its slabs, and a crossing at the corner
  const flat = pts => P(pts.map(([x, z]) => c(x, 0, z)).map(([x, y]) => [Math.max(-600, Math.min(2100, x)), Math.min(1700, y)])), KERB = 230
  r('E', P([[-20, 1098], [1520, 1098], [1520, 1520], [-20, 1520]])); r('S', flat([[-900, 60], [-60, 60], [-60, 1500], [KERB, 1500], [KERB, -KERB], [-900, -KERB]]))
  at('curb', 0, 0, 1, 0, () => r('M', flat([[KERB, 1500], [KERB, -KERB], [-900, -KERB], [-900, -KERB - 36], [KERB + 36, -KERB - 36], [KERB + 36, 1500]])))
  at('crossing', 0, 0, 1, 0, () => { for (const x of [300, 380, 460]) r('S', flat([[x, -190], [x + 44, -190], [x + 44, 60], [x, 60]])) })
  { const joint = pts => ink(L(pts.map(p => c(p[0], 0, p[1]))), 5); for (const x of [-220, -90]) joint([[x, -KERB + 45], [x, -50]]); joint([[KERB - 42, -KERB + 42], [20, -20]]); for (const z of [90, 250]) joint([[50, z], [KERB - 45, z]]) } // joints that stop before the wall and the curb
  for (const [x, z] of [[170, -330], [260, -400]]) L3(c, [[x, 0, z], [x + 50, 0, z]], 5)
  const F0 = front(c, 0), S0 = side(c, 0), k = Math.SQRT1_2, D0 = plane(c, [-q, 0, 0], [k, 0, k]), dw = q / k
  const face = (m, u0, u1, back) => on(m, () => { A('R', Q(u0, -H, u1 - u0, H)) })
  bold(() => { face(F0, -900, -q); face(D0, 0, dw); face(S0, q, 760) }, 3)
  // the corner stones, long and short in turns
  at('quoin', 0, 0, 1, 0, () => { on(F0, () => each(6, i => A('E', Q(-q - (i % 2 ? 36 : 50), -H + 34 + i * 49, i % 2 ? 36 : 50, 49), 5))); on(S0, () => each(6, i => A('E', Q(q, -H + 34 + i * 49, i % 2 ? 54 : 74, 49), 5))) })
  // cornice and the band over the shop
  const belt = (y0, y1, out, col) => { S3(c, col, [[-900, y0, -out], [-q - out * .4, y0, -out], [-q - out * .4, y1, -out], [-900, y1, -out]]); S3(c, col, [[-q - out * .4, y0, -out], [out, y0, q + out * .4], [out, y1, q + out * .4], [-q - out * .4, y1, -out]]); S3(c, col, [[out, y0, q + out * .4], [out, y0, 760], [out, y1, 760], [out, y1, q + out * .4]]) }
  bold(() => belt(H - 34, H + 14, 22, 'S'), 2)
  // upstairs windows with shutters and boxes of flowers
  const win = (u, w, bx = true) => { A('S', Q(u - 12, -H + 74, w + 24, 26)); A('Y', Q(u, -H + 100, w, 180)); I(J(L([[u + w / 2, -H + 100], [u + w / 2, -H + 280]]), L([[u, -H + 164], [u + w, -H + 164]])), 4)
    for (const x of [u - w * .56 - 4, u + w + 4]) { A('G', Q(x, -H + 100, w * .56, 180)); I(J(...rose8(5, i => L([[x + 16, -H + 130 + i * 30], [x + w * .56 - 16, -H + 130 + i * 30]]))), 4) }
    if (bx) { A('O', Q(u - 10, -H + 270, w + 20, 62)) } }
  on(F0, () => { win(-760, 90); win(-520, 90); win(-300, 90) }); on(D0, () => { A('S', ARCH(14, -H + 72, dw - 28, 208)); A('Y', ARCH(30, -H + 92, dw - 60, 188)); A('S', Q(6, -H + 276, dw - 12, 28)); I(J(L([[dw / 2, -H + 96], [dw / 2, -H + 276]]), L([[30, -H + 150], [dw - 30, -H + 150]]), L([[30, -H + 212], [dw - 30, -H + 212]])), 4) }); on(S0, () => { for (const u of [190, 430]) { A('S', Q(u - 12, -H + 70, 164, 30)); A('Y', Q(u, -H + 100, 140, 180)); I(J(L([[u + 70, -H + 100], [u + 70, -H + 280]]), L([[u, -H + 164], [u + 140, -H + 164]])), 4); A('O', Q(u - 16, -H + 268, 172, 64)) } })
  // what grows in the boxes, no two alike
  { const at0 = (m, u, y) => m(u, y), [a, b] = at0(F0, -255, -H + 262), [e, f] = at0(F0, -475, -H + 262), [g, h] = at0(F0, -715, -H + 262), [i, j] = at0(S0, 260, -H + 258), [k, l] = at0(S0, 500, -H + 258)
    pen(5, () => { r('G', lobes(a, b + 2, 66, 30, 8, .35)); r('G', lobes(e, f + 2, 54, 27, 8, .35)); r('G', lobes(g, h + 2, 44, 24, 7, .35)); r('G', lobes(i, j + 2, 56, 34, 8, .35)); r('G', lobes(k, l, 44, 30, 7, .35)) })
    head('P', a - 36, b - 40, 40, 10); head('R', a + 36, b - 44, 40, 60); head('P', e - 4, f - 40, 43, 25); head('P', g - 24, h - 30, 32, 30); head('R', g + 26, h - 38, 34, 0); head('P', i - 26, j - 36, 38, 5); head('R', i + 26, j - 50, 40, 44); head('P', k, l - 40, 40, 40) }
  // the shop front: windows full of books
  const books = (u, y, w, h, s, big = 1) => { let x = u, i = s; while (x < u + w - 24) { const t = [48, 56, 42, 52, 60, 46][i % 6] * big, g = h * [.94, .8, 1, .7, .9, .84][i % 6]; if (x + t > u + w + 6) break; A(['O', 'U', 'Y', 'P', 'G', 'S'][(i * 5 + s) % 6], Q(x, y - g, t, g)); if (big !== 1 || g > 88) I(J(L([[x + 9, y - g * (big === 1 ? .7 : .8)], [x + t - 9, y - g * (big === 1 ? .7 : .8)]]), L([[x + 9, y - g * .2], [x + t - 9, y - g * .2]])), 4); x += t; i++ } }
  const shop = (u, w, big) => { A('G', Q(u - 26, -322, w + 52, 322)); A('M', Q(u, -300, w, 226)); books(u + 16, -80, w - 24, big ? 98 : 122, 1 + (w | 0) % 3, big || 1); A('S', Q(u - 26, -78, w + 52, 28)); const n = Math.round(w / 170); each(n, () => r('S', Q(-900, 0, 9, 9))); if (big) I(J(...rose8(Math.round(w / 74) - 1, i => L([[u + (i + 1) * w / Math.round(w / 74), -36], [u + (i + 1) * w / Math.round(w / 74), -14]]))), 5) } // (panels out of sight keep the count)
  on(F0, () => shop(-700, 520)); on(S0, () => shop(190, 440, 1.62))
  on(D0, () => { A('G', Q(0, -322, dw, 322)); A('B', Q(22, -256, dw - 44, 252)); A('Y', Q(38, -238, dw - 76, 146)); A('O', Q(38, -74, dw - 76, 52)); A('S', P([[dw / 2 - 26, -190], [dw / 2 + 26, -190], [dw / 2 + 26, -152], [dw / 2 - 26, -152]])); I(L([[dw / 2 - 20, -190], [dw / 2, -214], [dw / 2 + 20, -190]]), 4); I(E(dw - 30, -112, 5), 3, true) })
  bold(() => belt(322, 392, 14, 'S'), 2); on(plane(c, [0, 0, -14], [1, 0, 0]), () => sign('BOOKS', -440, -378, 42, 7, 5)); on(side(c, 14), () => sign('BOOKS', 410, -378, 42, 6, 9))
  // awnings, striped and scalloped
  // (`more` stripes are out of sight; they keep the count)
  const awn = (P0, a, b, n, more) => bold(() => { each(n, i => { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n, p = [P0(u, 318, 0), P0(v, 318, 0), P0(v, 246, 120), P0(v, 218, 120), P0((u + v) / 2, 196, 120), P0(u, 218, 120), P0(u, 246, 120)]; r(i % 2 ? 'S' : 'O', [['M', ...p[0]], ['L', ...p[1]], ['L', ...p[2]], ['L', ...p[3]], ['C', ...P0(v, 200, 120), ...P0(v, 198, 120), ...p[4]], ['C', ...P0(u, 198, 120), ...P0(u, 200, 120), ...p[5]], ['L', ...p[6]], ['Z']]); at('flap', 0, 0, 1, 0, () => r(i % 2 ? 'S' : 'O', [['M', ...p[6]], ['L', ...p[2]], ['L', ...p[3]], ['C', ...P0(v, 200, 120), ...P0(v, 198, 120), ...p[4]], ['C', ...P0(u, 198, 120), ...P0(u, 200, 120), ...p[5]], ['Z']], 5)) }); each(more, i => { r('O', Q(-900, 0, 9, 9)); at('flap', 0, 0, 1, 0, () => r('O', Q(-900, 0, 9, 9))) }) }, 2)
  awn((a, y, o) => c(a, y - 14, -o * .62), -870, -150, 7, 2); awn((a, y, o) => c(o * .62, y - 14, a), 150, 680, 3, 1)
  // a plain wooden table before the window, with two open boxes of old books on it; we see its long side and its right end
  at('table', 0, 0, 1, 0, () => { const T3 = (x, y, z) => c(x, y, z + 18)
    // a thing with its front at z0 and its right end at x1, as one outline; and its two faces
    const solid = (x0, x1, y0, y1, z0, z1) => P([[x0, y1, z0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]].map(p => T3(...p))), faces = (col, x0, x1, y0, y1, z0, z1) => { S3(T3, col, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]); S3(T3, col, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]) }
    at('tableleg', 0, 0, 1, 0, () => { for (const [x, z] of [[-478, -76], [-178, -76], [-478, -204], [-178, -204]]) bold(() => r('O', solid(x, x + 26, 0, 60, z, z + 18)), 2) })
    bold(() => faces('O', -490, -140, 52, 72, -214, -48), 3)
    const crate = (x0, x1, col, list) => { const w = (x1 - x0 - 12) / list.length
      at('oldbook', 0, 0, 1, 0, () => list.forEach(([b, h], i) => { const a = x0 + 6 + i * w, e = a + w; bold(() => r(b, solid(a, e, 82, h, -196, -76)), 1); L3(T3, [[a + 11, h - 9, -196], [e - 11, h - 9, -196]], 4) }))
      bold(() => faces(col, x0, x1, 72, 106, -206, -66), 3)
      at('card', 0, 0, 1, 0, () => { const m = (x0 + x1) / 2; S3(T3, 'S', [[m - 34, 79, -206], [m + 34, 79, -206], [m + 34, 100, -206], [m - 34, 100, -206]], 5) }) }
    crate(-482, -318, 'Y', [['U', 144], ['G', 137], ['P', 133]]); crate(-312, -148, 'P', [['U', 141], ['Y', 133], ['R', 139]])
  })
  // a board on the pavement, an open book painted on it
  at('board', 1312, 1352, .8, 0, () => {
    bold(() => { r('B', P('70,-330 104,-330 168,-6 130,-6')); r('O', P('-104,-346 104,-346 136,0 98,0 94,-34 -94,-34 -98,0 -136,0')) }, 4)
    r('G', P('-82,-318 82,-318 98,-66 -98,-66')); ink(J(O('-14,-346 -12,-366 12,-366 14,-346')), 8)
    r('S', B('0,-214! -26,-236 -58,-234 -74,-224! -78,-126! -54,-136 -24,-134 0,-114!')); r('S', B('0,-214! 26,-236 58,-234 74,-224! 78,-126! 54,-136 24,-134 0,-114!'))
    ink(J(O('-60,-212 -38,-214 -18,-202'), O('-61,-196 -40,-198 -18,-186'), O('60,-212 38,-214 18,-202'), O('61,-196 40,-198 18,-186')), 4); sign('OPEN', 0, -298, 34, 7, 4) })
}),
scene('patisserie', 'Patisserie Window', () => {
  bg('P'); r('M', Q(-20, -20, 1540, 200)); r('S', RR(300, 28, 900, 122, 40)); sign('PATISSERIE', 750, 56, 66, 9, 4); ink(J(L('70,90 180,90'), L('1320,90 1430,90')), 6); at('gem', 0, 0, 1, 0, () => { for (const x of [212, 1288]) r('Y', P([[x - 32, 90], [x, 62], [x + 32, 90], [x, 118]]), 6) })
  // the shop front
  r('M', Q(40, 330, 980, 1010)); r('S', Q(76, 400, 908, 740)); r('K', Q(106, 430, 848, 680)); r('M', Q(1060, 330, 400, 1010)); r('P', Q(1100, 404, 320, 930))
  each(3, i => r('P', RR(84 + i * 304, 1160, 284, 160, 18)))
  // door: glass, wreath, push plate
  r('K', RR(1160, 470, 200, 480, 26)); r('S', RR(1160, 1010, 200, 240, 18)); ink(L('1260,490 1260,560'), 5); r('Y', P('1186,560 1334,560 1334,640 1186,640')); sign('OPEN', 1260, 582, 34, 6, 3); r('Y', RR(1372, 880, 34, 120, 12)); at('knob', 0, 0, 1, 0, () => r('O', E(1389, 912, 21), 6)); ink(J(E(1389, 962, 4), L('1389,964 1389,976')), 6); ink(J(L('1186,740 1238,684'), L('1196,784 1266,708')), 4)
  // glass shelves on brackets
  for (const y of [648, 876]) r('M', Q(106, y, 848, 40)); r('B', Q(106, 1082, 848, 34))
  // top shelf: a layer cake on its stand, a tower of choux, a lattice pie
  at('cake', 258, 650, .88, 0, () => { bold(() => { r('S', P('-66,0 -28,-48 28,-48 66,0')); r('O', Q(-96, -150, 192, 84)); r('S', RR(-124, -76, 248, 34, 14)); r('P', [['M', -102, -180], ['C', -60, -198, 60, -198, 102, -180], ['L', 102, -130], ['C', 94, -102, 76, -102, 70, -124], ['C', 62, -94, 40, -94, 34, -122], ['C', 26, -102, 8, -102, 2, -122], ['C', -6, -90, -28, -90, -34, -122], ['C', -42, -102, -58, -102, -64, -124], ['C', -70, -104, -92, -104, -102, -130], ['Z']]) }, 3); each(3, i => r('R', E(-52 + i * 52, -197, 21))); ink(J(...rose8(3, i => O([[-52 + i * 52, -216], [-46 + i * 52, -227], [-36 + i * 52, -229]]))), 4) })
  const choux = [[446, 616], [512, 616], [578, 616], [479, 563], [545, 563], [512, 510]]; bold(() => { for (const [x, y] of choux) r('O', lobes(x, y, 32, 30, 8, .28), 5); r('R', E(512, 470, 19)) }, 2); ink(J(...choux.map(([x, y]) => O([[x - 20, y - 6], [x - 6, y - 17], [x + 12, y - 14]]))), 4)
  bold(() => { r('B', P('690,570 906,570 878,648 718,648')); r('O', lobes(798, 546, 122, 60, 17, .2, 0, 0)) }, 3); const fill = E(798, 532, 84, 34); r('R', fill); within(fill, () => at('strip', 0, 0, 1, 0, () => each(2, i => { const x = 765 + i * 66; r('Y', P([[x - 28, 590], [x + 2, 590], [x + 28, 490], [x - 2, 490]]), 5) }))); ink(fill, 6); ink(J(...rose8(3, i => L([[766 + i * 44, 622], [770 + i * 40, 640]]))), 4)
  // middle: two tarts filled to the rim, macarons and eclairs
  const tart = (x, y, v) => { bold(() => { if (v) for (const [a, b] of [[-62, -74], [62, -74], [-22, -88], [22, -88], [0, -112], [-42, -106], [42, -106]]) r('Y', E(x + a, y + b - 8, 23), 5); else for (const [a, b, t] of [[-66, -72, -16], [66, -72, 16], [-24, -84, -6], [24, -84, 6]]) at('berry', x + a, y + b - 12, 1, t, () => { r('R', B('-28,-30! 0,-42 28,-30! 22,6 0,30! -22,6'), 5); ink(J(L('-15,-16 -14,-10'), L('15,-16 14,-10')), 5) })
      r('S', [['M', x - 106, y - 44], ['C', x - 112, y - 92, x - 62, y - 94, x - 54, y - 74], ['C', x - 42, y - 96, x - 12, y - 96, x, y - 76], ['C', x + 12, y - 96, x + 42, y - 96, x + 54, y - 74], ['C', x + 62, y - 94, x + 112, y - 92, x + 106, y - 44], ['Z']]); r('O', P([[x - 114, y - 48], [x + 114, y - 48], [x + 88, y], [x - 88, y]])) }, 2); ink(J(...rose8(4, i => L([[x - 66 + i * 44, y - 38], [x - 57 + i * 38, y - 12]]))), 5) }
  tart(232, 878, 0); tart(470, 878, 1)
  bold(() => { for (const [x, y, k] of [[638, 844, 'M'], [722, 844, 'P'], [680, 780, 'Y'], [-900, 716, 'M']]) r(k, RR(x - 42, y - 32, 84, 64, 28), 5) }, 2); for (const [x, y] of [[638, 844], [722, 844], [680, 780]]) ink(O([[x - 27, y - 2], [x - 16, y + 4], [x - 5, y - 3], [x + 6, y + 4], [x + 17, y - 3], [x + 27, y]]), 7)
  bold(() => each(3, i => r(i === 1 ? 'P' : 'B', RR(776 + i * 8, 826 - i * 50, 166 - i * 16, 50, 24))), 2); ink(J(...rose8(3, i => O([[800 + i * 8, 853 - i * 50], [822 + i * 6, 843 - i * 50], [844 + i * 4, 857 - i * 50], [866, 843 - i * 50], [888 - i * 4, 857 - i * 50], [914 - i * 8, 847 - i * 50]]))), 5)
  // below: loaves in a basket, croissants, cupcakes
  bold(() => { each(4, i => at('baguette', 186 + i * 54, 1038, .8, -20 + i * 13, () => { r('O', B('-26,34! -30,-60 -18,-108 0,-118 18,-108 30,-60 26,34!')); ink(O('-14,-90 -2,-99 10,-96'), 5) })); r('B', P('120,1008 414,1008 390,1082 144,1082')) }, 3); ink(J(O('150,1036 190,1026 224,1038 258,1026 292,1038 326,1026 378,1036'), O('166,1062 196,1052 226,1064 256,1052 286,1064 316,1052 362,1060')), 5)
  // a croissant: one crescent, rolled of five layers that become narrower towards the tips
  const croissant = (x, y, t, k) => at('croissant', x, y, k, t, () => { const all = B('-124,46! -134,12 -110,-34 -62,-72 0,-88 62,-72 110,-34 134,12 124,46! 92,46 52,40 0,37 -52,40 -92,46'); ink(all, 11)
    within(all, () => { r('O', P('-24,60 -38,-120 38,-120 24,60')); at('roll', 0, 0, 1, 0, () => { for (const m of [q => q, F]) { r('O', m(P('66,90 104,-110 180,-110 180,90'))); r('O', m(P('24,60 38,-120 106,-120 70,70'))) } }) }); ink(all, 7)
    ink(J(O('-14,-70 -17,-38 -12,-6'), O('14,-70 17,-38 12,-6'), ...[q => q, F].flatMap(m => [m(O('62,-52 62,-26 54,4')), m(O('104,-20 106,0 98,20'))])), 5) })
  croissant(-900, 1012, 0, .72); croissant(538, 1034, 0, [.9, 1])
  for (const [x, k] of [[704, 'P'], [882, 'M'], [793, 'Y']]) { const q = list => list.map(([a, b]) => [x + a * .84, 1082 + (b - 1082) * .62]); bold(() => { r('O', P(q([[-54, 1006], [54, 1006], [40, 1082], [-40, 1082]]))); r(k, B(q([[-66, 1010], [-68, 978], [-42, 958], [-28, 922], [0, 896], [30, 924], [44, 958], [68, 978], [66, 1010], [0, 1024]]))) }, 2); ink(J(O(q([[-32, 984], [2, 988], [34, 976]])), L(q([[-20, 1038], [-17, 1064]])), L(q([[20, 1038], [17, 1064]]))), 4); r('R', E(x, 962, 18)) }
  // awning over all
  bold(() => each(10, i => { const u = -30 + i * 156, v = u + 156; r(i % 2 ? 'S' : 'R', [['M', 40 + i * 142, 172], ['L', 182 + i * 142, 172], ['L', v, 330], ['L', v, 356], ['C', v - 10, 400, u + 10, 400, u, 356], ['L', u, 330], ['Z']]) }), 3); each(10, i => ink(L([[-14 + i * 156, 334], [110 + i * 156, 334]]), 4))
  // ornaments in the panels
  at('ornament', 0, 0, 1, 0, () => { each(3, i => r('Y', P([[-84, 1238], [0, 1204], [84, 1238], [0, 1272]].map(([x, y]) => [x + (i < 2 ? -900 : 834), y + 2])), 5)); r('Y', P('1260,1054 1308,1130 1260,1206 1212,1130'), 5) })
  // the pavement in slabs, on it pots and a small table with its chair
  r('S', Q(-20, 1336, 1540, 190)); ink(J(L('-10,1412 1510,1412'), ...[-2, -1, 0, 1, 2].map(i => L([[750 + i * 330, 1336], [750 + i * 356, 1412]])), ...[-1.5, .5, 1.5].map(i => L([[750 + i * 356, 1412], [750 + i * 396, 1510]]))), 5)
  // in front of the window a chair, and before it a round table with a cup of coffee
  at('terrace', 0, 0, 1, 0, () => {
    const cx = 496, hoop = B('382,1312! 368,1196 392,1110 496,1078 600,1110 624,1196 610,1312!'), cane = B('416,1306! 402,1200 420,1140 496,1114 572,1140 590,1200 576,1306!')
    bold(() => { r('B', P('430,1330 462,1330 456,1436 428,1436')); r('B', P('530,1330 562,1330 564,1436 536,1436')) }, 2); ink(O('412,1408 496,1424 580,1408'), 9)
    bold(() => { r('R', hoop); r('S', cane) }, 3); ink(J(O('452,1150 444,1210 452,1262'), L('496,1140 496,1266'), O('540,1150 548,1210 540,1262')), 6)
    bold(() => { r('R', P('394,1330 428,1340 414,1476 382,1476')); r('R', P('598,1330 564,1340 578,1476 610,1476')); r('R', B([[cx - 128, 1312, 1], [cx - 128, 1338], [cx, 1372], [cx + 128, 1338], [cx + 128, 1312, 1]].map(([x, y, c]) => Object.assign([x, y], { corner: !!c })))); r('Y', E(cx, 1312, 128, 30)) }, 3)
    const tx = 246
    bold(() => { r('G', B('128,1494! 146,1462 196,1450 222,1410! 270,1410! 296,1450 346,1462 364,1494!')); r('G', P('226,1280 266,1280 266,1414 226,1414')); r('O', [['M', tx - 208, 1262], ['L', tx - 208, 1290], ['C', tx - 190, 1358, tx + 190, 1358, tx + 208, 1290], ['L', tx + 208, 1262], ['Z']]); r('M', E(tx, 1262, 208, 48)) }, 3)
    bold(() => { r('S', E(226, 1258, 100, 25)); r('R', T('266,1172 342,1160 350,1214 262,1230', [16, 16, 16], 0, 1, false)); r('R', B('166,1158! 286,1158! 284,1204 262,1240 226,1250 190,1240 168,1204')); r('B', E(226, 1158, 60, 16)) }, 2) })
  for (const [x, v] of [[1040, 0], [1476, 1]]) { bold(() => { crown('G', x, 1130, 104, 100, 0, 0); r('O', P([[x - 66, 1236], [x + 66, 1236], [x + 48, 1410], [x - 48, 1410]])); r('S', RR(x - 80, 1200, 160, 46, 12)) }, 3); each(v ? 2 : 3, i => bloom(i % 2 ? 'Y' : 'R', x + (v ? [-42, 6] : [-44, 30, 2])[i], (v ? [1094, 1160] : [1104, 1086, 1164])[i], 38)) }
}),
scene('clocktower', 'Old Town Clock Tower', () => {
  const c = camera(-740, 165, -800, 44, 1210, 750, 1190)
  bg('K'); pen(4, () => { r('S', lobes(180, 190, 160, 56, 9, .5)); r('S', lobes(1290, 330, 180, 60, 9, .5)) })
  r('S', Q(-20, 1190, 1540, 340))
  // the square: two courses of large slabs, their joints run to the point between the houses; every slab is an area
  at('slab', 0, 0, 1, 0, () => { const joint = (x, mid) => y => 750 + (x - 750) * (y - 1100) / (mid - 1100)
    for (const [y0, y1, xs, t] of [[1420, 1520, [-60, 96, 340, 590, 836, 1080, 1320, 1600], 1], [1362, 1420, [-60, 210, 470, 690, 890, 1085, 1275, 1436, 1600], 0]]) { const m = (y0 + y1) / 2; xs.slice(1).forEach((x, i) => { const a = joint(xs[i], m), b = joint(x, m); r((i + t) % 2 ? 'O' : 'Y', P([[a(y0), y0], [b(y0), y0], [b(y1), y1], [a(y1), y1]]), 5) }) } })
  // two rows of houses that meet behind the tower
  const row = (m, list) => { for (const [u, w, h, col, roof, v] of list) pen(5, () => on(m, () => {
    if (v === 0) A(roof, P([[u - 10, -h], [u + w / 2, -h - w * .62], [u + w + 10, -h]])); if (v === 1) A(roof, P([[u - 10, -h], [u + 34, -h - 120], [u + w - 34, -h - 120], [u + w + 10, -h]])); if (v === 2) A(col, P([[u, -h], [u, -h - 40], [u + w * .2, -h - 40], [u + w * .2, -h - 90], [u + w * .36, -h - 90], [u + w * .36, -h - 140], [u + w * .64, -h - 140], [u + w * .64, -h - 90], [u + w * .8, -h - 90], [u + w * .8, -h - 40], [u + w, -h - 40], [u + w, -h]]))
    A(col, Q(u, -h, w, h)); if (v !== 1) at('oculus', 0, 0, 1, 0, () => A('U', E(u + w / 2, -h - (v ? 60 : 58), 32), 5))
    for (const y of u > 0 ? [-h + 50, -h + 230] : [-h + 50]) if (y < -240) each(2, i => { const far = u > 0, q = w * (far ? .4 : .28); if (far && i) return; const x = u + w * (far ? .3 : i ? .58 : .14); A('U', Q(x, y, q, 120)); I(J(L([[x + q / 2, y], [x + q / 2, y + 70]]), L([[x - 8, y + 126], [x + q + 8, y + 126]])), 5) })
    A('B', ARCH(u + w * .36, -190, w * .28, 190)) })) }
  row(front(c, 640), [[330, 270, 560, 'P', 'R', 0], [60, 270, 480, 'O', 'R', 1], [-230, 290, 580, 'Y', 'R', 2], [-500, 270, 500, 'P', 'R', 0]])
  row(side(c, 640), [[330, 270, 540, 'Y', 'R', 1], [60, 270, 590, 'P', 'R', 0], [-220, 280, 480, 'O', 'R', 2], [-480, 260, 560, 'P', 'R', 0]])
  // the tower: a front to the right and one to the left
  const T0 = 120, faces = [[plane(c, [-T0, 0, 0], [1, 0, 0]), 1], [plane(c, [-T0, 0, 2 * T0], [0, 0, -1]), 0]], W = 2 * T0
  const tier = (y0, y1, out, col, ct = col) => { const a = -T0 - out, b = T0 + out, z0 = -out, z1 = W + out; S3(c, ct, [[a, y0, z1], [a, y0, z0], [a, y1, z0], [a, y1, z1]]); S3(c, col, [[a, y0, z0], [b, y0, z0], [b, y1, z0], [a, y1, z0]]) }
  // the roof: four corners of the eaves and one point; the slates run in courses parallel to the eaves, alike on both sides
  const q0 = 26, top = [0, 1268, T0], near = [-T0 - q0, 916, -q0], left = [-T0 - q0, 916, W + q0], right = [T0 + q0, 916, -q0]
  bold(() => {
    S3(c, 'U', [left, near, top]); S3(c, 'U', [near, right, top])
    at('slate', 0, 0, 1, 0, () => { for (const [A0, B0] of [[left, near], [right, near]]) on((u, v) => c(...[0, 1, 2].map(k => { const e = A0[k] + (B0[k] - A0[k]) * u; return e + (top[k] - e) * v })), () => each(2, i => { const [a, b] = [[0, .42], [.42, 1]][i]; A(i % 2 ? 'E' : 'U', P([[0, a], [1, a], [1, b], [0, b]])) })) })
    tier(0, 80, 18, 'E'); tier(78, 300, 0, 'S'); tier(300, 480, 0, 'S'); tier(480, 720, 0, 'S'); tier(700, 736, 18, 'E'); tier(736, 928, -4, 'S'); tier(286, 316, 14, 'E'); tier(468, 498, 14, 'E'); tier(882, 917, q0, 'E')
    { const [x, y] = c(...top); r('Y', E(x, y - 8, 19)) }
  }, 4)
  for (const [A0, B0, s] of [[left, near, 0], [right, near, 1]]) { const m = (u, v) => c(...[0, 1, 2].map(k => { const e = A0[k] + (B0[k] - A0[k]) * u; return e + (top[k] - e) * v }))
    on(m, () => I(J(...[.25, .5, .75].map(u => L([[u, .3], [u, .14]]))), 5)) }
  // open strokes for the joints of the stones
  const course = (a, b, y, n, h) => I(J(...rose8(n, j => { const u = j % 2 ? a + 6 : a + (b - a) * .45; return L([[u, y + (j + .5) * h], [u + (b - a) * .45, y + (j + .5) * h]]) })), 5)
  for (const [m, s] of faces) on(m, () => {
    at('doorway', 0, 0, 1, 0, () => A('O', ARCH(52, -262, 136, 262, .9)))
    A('B', ARCH(86, -226, 68, 226, .9)); I(J(L('120,-196 120,-24'), L('97,-64 109,-64'), L('97,-156 109,-156'), L('143,-64 131,-64'), L('143,-156 131,-156')), 5); I(J(E(110, -112, 4), E(130, -112, 4)), 3, true); course(0, 52, -276, 5, 38); course(188, 240, -276, 5, 38)
    A('O', ARCH(52, -466, 136, 150, .9)); A('U', ARCH(84, -430, 72, 114, .9)); I(L('92,-376 148,-376'), 5); course(0, 52, -462, 4, 38); course(188, 240, -462, 4, 38)
    A('O', E(120, -602, 92, 90)); A('Y', E(120, -602, 60, 60)); I(J(...rose8(12, i => L([pol(120, -602, 47, i * 30), pol(120, -602, 53, i * 30)]))), 5); I(L([[120, -602], pol(120, -602, 40, -30)]), 7); I(L([[120, -602], pol(120, -602, 28, 210)]), 9); I(E(120, -602, 7), 3, true)
    each(2, i => { A('U', ARCH(34 + i * 94, -872, 78, 122, .9)) })
  })
  // the fruit stall turns a broad front and one end to us: a counter, four posts, a striped awning with a hip
  { const w = 196, d = 124, H = 82, t = 24 * Math.PI / 180, [ax, az] = [.719 * Math.cos(t) - .695 * Math.sin(t), -.695 * Math.cos(t) - .719 * Math.sin(t)], [X, Z] = [-420, -20]
    const S = (a, y, b) => c(X + (a - w) * ax - b * az, y, Z + (a - w) * az + b * ax), face = (col, ps) => r(col, P(ps.map(p => S(...p)))), line = (ps, k) => ink(L(ps.map(p => S(...p))), k)
    const post = (a, b) => line([[a, H, b], [a, 210, b]], 11), ball = (col, a, y, b, q) => { const [u, v] = S(a, y, b); r(col, E(u, v, q), 5); ink(O([[u - 1, v - q * .8], [u + 4, v - q * .55], [u + 1, v - q * .3]]), 4) }
    bold(() => { face('S', [[0, H, 0], [w, H, 0], [w, H, d], [0, H, d]]); face('B', [[w, 0, 0], [w, 0, d], [w, H, d], [w, H, 0]]); face('B', [[0, 0, 0], [w, 0, 0], [w, H, 0], [0, H, 0]]) }, 3)
    post(6, d - 6)
    // a plain cloth hangs behind the fruit
    at('cloth', 0, 0, 1, 0, () => { face('E', [[0, H, 0], [0, 214, 0], [w, 214, 0], [w, H, 0]]); face('E', [[w, H, 0], [w, 214, 0], [w, 214, d], [w, H, d]]) })
    post(w - 6, d - 6)
    each(3, i => ball('O', 42 + i * 37, H + 44, 50, 27)); each(2, i => ball('O', w - 26, H + 18, 104 - i * 40, 25)); each(4, i => ball(i % 2 ? 'Y' : 'R', 28 + i * 38, H + 17, 24, 28))
    post(5, 4); post(w - 5, 4)
    line([[0, 58, 0], [w, 58, 0], [w, 58, d]], 6); for (const a of [52, 104, 156]) line([[a, 48, 0], [a, 8, 0]], 5); line([[w, 48, 64], [w, 8, 64]], 5)
    const o = 20, lo = 200, hi = 276, A1 = [-o, lo, -o], A2 = [w + o, lo, -o], A3 = [w + o, lo, d + o], B1 = [44, hi, d / 2], B2 = [w - 44, hi, d / 2], mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), dn = v => [v[0], v[1] - 24, v[2]]
    bold(() => { for (const [p, q, a, b, n] of [[A3, A2, B2, B2, 2], [A1, A2, B1, B2, 6]]) each(n, i => { const e = mix(p, q, i / n), f = mix(p, q, (i + 1) / n), m1 = S(...dn(e)), m2 = S(...dn(f)), g = mix(a, b, i / n), h = mix(a, b, (i + 1) / n)
      r(i % 2 ? 'S' : 'R', [...L([S(...g), S(...h), S(...f), m2]), ['C', m2[0] + (m1[0] - m2[0]) * .1, m2[1] + (m1[1] - m2[1]) * .1 + 22, m2[0] + (m1[0] - m2[0]) * .9, m2[1] + (m1[1] - m2[1]) * .9 + 22, ...m1], ['L', ...S(...e)], ['Z']], 5) }) }, 3)
  }
  bold(() => { r('Y', P('1396,1040 1476,1040 1462,1146 1410,1146')); r('U', P('1382,1042 1436,1000 1490,1042')); r('U', P('1419,1420 1423,1146 1449,1146 1453,1420')); r('U', RR(1392, 1400, 88, 44, 12)) }, 3); 
}),
scene('aqueduct', 'Roman Aqueduct', () => {
  const c = camera(-190, 150, -640, 30, 960, 640, 1070), D = 96, P1 = 290, P2 = 290, x0 = -290, x1 = 2900, R1 = 104, R2 = 98, S1 = -306, S2 = -600
  const plain = B('-20,1160! 300,1100 700,1130 1100,1080 1520,1110! 1520,1520! -20,1520!')
  bg('K'); pen(4, () => { r('Y', E(1300, 216, 104)); r('L', B('-20,1000! 120,860 330,930 520,800 720,900 900,820 1100,900 1330,790 1520,880! 1520,1130! -20,1130!')); r('M', B('-20,1080! 200,1000 460,1040 760,970 1080,1030 1520,960! 1520,1200! -20,1200!')); r('G', plain) })
  // the river comes from the hills, through the arches, and widens towards us; it starts at the foot of the hills
  { const river = B('706,1060! 690,1150 600,1250 400,1370 200,1530! 930,1530! 950,1450 925,1360 895,1280 880,1210 930,1150 1010,1060!'); within(plain, () => r('U', river)) }
  const ups = rose8(10, i => x0 + i * P1 + 41 + R1), low = ups.map((m, i) => i < 5 ? m : 3200 + i * P1) // (below there are five arches, then the bank; the others are out of sight)
  const tier = (y1, y0, feet, spring, h) => { const s = [['M', x0, y1], ['L', x1, y1], ['L', x1, y0]], k = h * .5523; for (const m of feet.filter(m => m < x1).reverse()) s.push(['L', m + h, y0], ['L', m + h, spring], ['C', m + h, spring - k, m + k, spring - h, m, spring - h], ['C', m - k, spring - h, m - h, spring - k, m - h, spring], ['L', m - h, y0]); return [...s, ['L', x0, y0], ['Z']] }
  const face = (z, col, c2, w) => { on(front(c, z ? 34 : 0), () => A(c2, tier(-790, -506, ups, S2, R2), w)); on(front(c, z), () => A(col, tier(z ? -480 : -506, 12, low, S1, R1), w)) }
  face(D, 'B', 'B', 5)
  // an inner side of its own for every upper arch
  at('soffit', 0, 0, 1, 0, () => on(front(c, 46), () => ups.slice(0, 8).reverse().forEach((m, i) => { const k = R2 * .5523, a = m - R2 - 46, b = m + R2 + (i < 2 ? 400 : 90); A('B', [['M', a, -506], ['L', a, -790], ['L', b, -790], ['L', b, -506], ['L', m + R2, -506], ['L', m + R2, S2], ['C', m + R2, S2 - k, m + k, S2 - R2, m, S2 - R2], ['C', m - k, S2 - R2, m - R2, S2 - k, m - R2, S2], ['L', m - R2, -506], ['Z']], 5) })))
  // the vault of the farther lower arches, from its front edge to its back edge down to the pier, so that no hill shows between them
  low.slice(2, 5).reverse().forEach(m => { const q = (z, f) => rose8(9, i => { const a = Math.PI * (f ? i : 8 - i) / 8; return c(m + R1 * Math.cos(a), 306 + R1 * Math.sin(a), z) }), a = O(q(0, 1)), b = O(q(D, 0)); at('vault', 0, 0, 1, 0, () => r('B', [...a, ['L', ...b[0].slice(1)], ...b.slice(1), ['Z']], 5)) })
  low.slice(0, 7).reverse().forEach(m => { for (const [q, y0, y1, d] of [[R1, 12, 306, m === low[4] ? 170 : D], [R2, 532, 600, 46]]) S3(c, 'B', [[m + q, y0, 0], [m + q, y0, d], [m + q, y1, d], [m + q, y1, 0]], 5) }); bold(() => face(0, 'S', 'S', 6), 2)
  const far = m => c(m, 300, 0)[0], vous = (m, sp, r0, r1, n, w) => { const f = a => [m + r0 * Math.cos(a), sp - r0 * Math.sin(a)], g = a => [m + r1 * Math.cos(a), sp - r1 * Math.sin(a)]; each(n, i => { const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), k = 4 / 3 * Math.tan((a - b) / 4), arc = (q, a, b) => { const t = 4 / 3 * Math.tan((b - a) / 4) * q, p = [m + q * Math.cos(a), sp - q * Math.sin(a)], e = [m + q * Math.cos(b), sp - q * Math.sin(b)]; return ['C', p[0] - t * Math.sin(a), p[1] - t * Math.cos(a), e[0] + t * Math.sin(b), e[1] + t * Math.cos(b), ...e] }
    A(i % 2 ? 'O' : 'S', [['M', ...f(a)], arc(r0, a, b), ['L', ...g(b)], arc(r1, b, a), ['Z']], w) }) }
  on(front(c, 0), () => {
    for (const [j, w] of [[0, 1], [1, 1], [2, 1], [3, 1]]) { const m = low[j] + 145, e = y => 145 - Math.sqrt(145 ** 2 - (y - 306) ** 2); I(J(L([[m - e(446) + 34, -446], [m + e(446) - 34, -446]]), L([[m + 4, -434], [m + 4, -410]]), ...(j < 3 ? [L([[m - 62, -484], [m - 62, -458]]), L([[m + 66, -484], [m + 66, -458]])] : [])), 5) }
    // the piers in courses of stone, the ring of wedge stones round every arch
    low.forEach((m, i) => { const a = m + R1, near = far(m) < 1100; if (i < 5) { rose8(5, j => { const y = -280 + j * 56; if (i > 1) A(j % 2 ? 'S' : 'Y', j < 4 ? Q(a, S1 + j * 72, 82, 72) : Q(9000, 0, 60, 60), 5); else if (near && j % 2) { A('S', Q(a, y, i < 2 ? 40 : 82, 56), 5); A('S', i < 2 ? Q(a + 40, y, 42, 56) : Q(a, y, 82, 56), 5) } else A(j % 2 ? 'S' : 'Y', Q(a, y, 82, 56), 5) }) } })
    // farther off the ring is one band with strokes for its stones, and the last arches are plain
    const arch = (m, sp, q, r0, band, n) => { const k = .5523; if (band) at('ring', 0, 0, 1, 0, () => A('Y', [['M', m - q, sp], ['C', m - q, sp - q * k, m - q * k, sp - q, m, sp - q], ['C', m + q * k, sp - q, m + q, sp - q * k, m + q, sp], ['L', m + r0, sp], ['C', m + r0, sp - r0 * k, m + r0 * k, sp - r0, m, sp - r0], ['C', m - r0 * k, sp - r0, m - r0, sp - r0 * k, m - r0, sp], ['Z']], 5))
      if (band) I(J(...rose8(n - 1, i => { const a = Math.PI * (i + 1) / n; return L([[m + (r0 + 12) * Math.cos(a), sp - (r0 + 12) * Math.sin(a)], [m + (r0 + 27) * Math.cos(a), sp - (r0 + 27) * Math.sin(a)]]) })), 4) }
    // imposts: a projecting stone on every pier, from which the rings of both its arches spring
    each(5, i => { const q = Q(low[i] + R1 - 9, S1, 100, 28); if (i < 2) A('E', q, 5); else if (i < 4) at('capital', 0, 0, 1, 0, () => A('E', Q(low[i] + R1 - 9, S1, 100, i < 3 ? 36 : 42), 5)); else I(L([[low[i] + R1, S1], [low[i] + R1 + 82, S1]]), 5) })
    low.forEach(m => { if (far(m) < 1000) vous(m, S1, R1, 145, 9, 5); else if (far(m) < 1500) arch(m, S1, 145, R1, far(m) < 1150, 9) })
    ups.forEach((m, i) => { const u = m + 145, e = y => 145 - Math.sqrt(140 ** 2 - (y - 600) ** 2)
      if (i < 5) I(J(L([[u - e(700) + 18, -700], [u + e(700) - 18, -700]]), L([[u, -752], [u, -716]])), 5)
      if (!i) A('S', Q(u - 40, S2 + 10, 80, 28), 5); if (i < 4) at('pier', 0, 0, 1, 0, () => A('S', Q(u - 47, S2, 94, 94), 5)); if (i < 3) vous(m, S2, R2, 140, i < 2 ? 9 : 7, 5); else if (i < 8) arch(m, S2, 140, R2, i < 4, 7) })
  })
  // bands and the channel on top, built of long stones
  box(c, x0, x1, 488, 532, -20, 0, 'O', 'O', 'S', '', 5); bold(() => S3(c, 'O', [[x0, 766, -20], [x1, 766, -20], [x1, 836, -20], [x0, 836, -20]]), 2)
  on(front(c, -20), () => I(J(...[-40, 80, 200, 320, 450, 590, 750, 920, 1110, 1310, 1560, 1860].map(x => L([[x, -836], [x, -766]]))), 5))
  // plinths
  for (const i of [4, 3, 2, 1, 0]) { const a = low[i] + R1 - 12, b = a + 106, side = [[a, -24, -18], [a, -24, D + 14], [a, 34, D + 14], [a, 34, -18]], f = [[a, -24, -18], [b, -24, -18], [b, 34, -18], [a, 34, -18]]; bold(() => { S3(c, 'E', side); S3(c, 'E', f) }, 1) }
  ink(J(...[[560, 1372, 34], [730, 1326, 26], [470, 1440, 40], [760, 1420, 36], [790, 1366, 28], [640, 1490, 40], [850, 1478, 42], [340, 1492, 30]].map(([x, y, q]) => O([[x - q, y], [x - q / 2, y - 9], [x, y], [x + q / 2, y - 9], [x + q, y]]))), 5)
  // two cypresses on the right bank: a trunk in the grass, the crown a flame whose edge is tufts that point upwards
  const cyp = (x, y, h, W, n, col, k = 1) => {
    r('B', B(`${x - h * .072},${y + 6}! ${x - h * .038 * k},${y - h * .05} ${x - h * .034 * k},${y - h * .2}! ${x + h * .034 * k},${y - h * .2}! ${x + h * .038 * k},${y - h * .05} ${x + h * .072},${y + 6}! ${x},${y + 12}`)); if (k === 1) ink(O([[x + 2, y - h * .1], [x - 1, y - h * .05], [x + 3, y - h * .025]]), 4)
    const V = [[0, .2], [.06, .7], [.2, 1], [.36, .98], [.55, .78], [.78, .42], [1, 0]], at = (t, s, k = 1) => { let j = 1; while (j < 6 && V[j][0] < t) j++; const [a, b] = [V[j - 1], V[j]], u = Math.min(1, (t - a[0]) / (b[0] - a[0])); return [x + s * k * W * (a[1] + (b[1] - a[1]) * u), y - h * (.13 + .87 * Math.min(1, t))] }
    const one = s => { const e = []; for (let i = 0; i < n; i++) { const a = at(i / n, s), b = at((i + .82) / n, s), g = [.75, .5, .9, .6][i % 4] * Math.min(1, (1 - i / n) * 2.4), q = i === n - 1 ? [x, y - h] : [b[0] + s * h * .03 * g, b[1] - h * .03 * g]; e.push([a, i === n - 1 ? [a[0] - s * W * .02, a[1] - h * .02] : [a[0] + s * h * .032, a[1] - h * .01], [q[0] + s * h * (i === n - 1 ? .012 : .006), q[1] + h * .035], q]) } return e }
    const l = one(-1), g = one(1), out = [['M', ...l[0][0]]]; for (const [a, b, d, q] of l) out.push(['L', ...a], ['C', ...b, ...d, ...q]); for (const [a, b, d, q] of g.reverse()) out.push(['L', ...q], ['C', ...d, ...b, ...a]); out.push(['Z'])
    r(col, out); ink(J(...[[.1, -.3], [.13, .4], [.24, .02], [.3, -.6], [.33, .55], [.45, -.15], [.52, .4], [.6, -.45], [.68, .1], [.82, -.12]].map(([t, u]) => { const [a, b] = at(t, 1, u), q = h * .055; return O([[a - q * .3, b + q * .1], [a - q * .12, b - q * .5], [a + q * .04, b - q], [a + q * .16, b - q * .45], [a + q * .34, b]].map((p, i) => i === 2 ? Object.assign(p, { corner: true }) : p)) })), 4) }
  bold(() => cyp(1302, 1344, 500, 64, 10, 'M', 1.5), 2); bold(() => cyp(1436, 1424, 600, 92, 12, 'G'), 3)
  const grass = (x, y, k) => ink(J(...[-1, 0, 1].map(i => O([[x + i * 9 * k, y], [x + i * 13 * k, y - 18 * k], [x + i * 26 * k, y - (i ? 30 : 42) * k]]))), 5)
  grass(1400, 1488, 1); grass(1130, 1300, .8); grass(140, 1300, .9)
  // stones and reeds at the water
  at('reeds', 0, 0, 1, 0, () => { bold(() => { r('E', B('864,1346 874,1304 908,1276 948,1284 972,1318 976,1348 938,1366 892,1362')); r('E', B('1036,1530! 1046,1494 1080,1482 1108,1498 1114,1532!')) }, 2)
    ink(J(O('1012,1470 1008,1400 1014,1330'), O('1040,1480 1050,1420 1072,1364')), 7); for (const [x, y, a] of [[1014, 1316, 0], [1078, 1350, 20]]) r('B', E(x, y, 15, 34, a), 6); for (const [a, l] of [[-126, 116], [-94, 104], [-52, 112]]) r('M', PET(1026, 1484, a, 0, l, 38, .5), 6) })
  // boulders and flowers on the left bank
  ink(O('910,1296 926,1316 920,1336'), 4)
  at('bank', 0, 0, 1, 0, () => { bold(() => { r('S', B('1238,1470 1234,1424 1266,1392 1316,1398 1338,1436 1342,1476 1290,1488')); r('E', B('1180,1486 1184,1450 1214,1434 1250,1446 1264,1484 1222,1498')) }, 2); ink(J(O('1276,1412 1300,1430 1304,1454'), O('1208,1454 1222,1464 1224,1478')), 4) })
  bold(() => { r('E', B('-20,1520! -20,1420! 40,1396 104,1420 128,1470 132,1520!')); r('O', B('96,1520! 104,1466 150,1444 204,1462 226,1520!')) }, 3); ink(J(O('30,1424 60,1440 70,1470'), O('150,1474 172,1486 176,1504')), 4)
}),
scene('courtyard', 'Arcaded Courtyard', () => {
  const c = camera(0, 185, -560, 0, 1000, 750, 830), W = 430, D = 900, H1 = 300, H2 = 520
  bg('K'); pen(5, () => { r('S', Q(560, 350, 130, 260)); r('U', ARCH(596, 392, 58, 110)); r('O', Q(544, 330, 162, 34)); r('R', [['M', 560, 330], ['C', 560, 240, 690, 240, 690, 330], ['Z']]); ink(J(L('625,262 625,206'), L('607,226 643,226')), 7) }); ink(J(O('840,250 862,236 880,252 900,234 924,246'), O('930,310 948,298 962,311 980,296 1000,308')), 6)
  // the roofs, then the walls of two floors
  pen(5, () => { r('R', P([c(-W - 40, H2 + 110, D + 120), c(W + 40, H2 + 110, D + 120), c(W, H2, D), c(-W, H2, D)])); for (const f of [1, -1]) S3(c, 'O', [[f * W, H2, -60], [f * W, H2, D], [f * (W + 40), H2 + 110, D + 120], [f * (W + 130), H2 + 110, -60]]) })
  { const [a, b] = c(-W, H2 + 96, D + 100), [e, f] = c(W, H2 + 10, D); within(P([c(-W - 40, H2 + 110, D + 120), c(W + 40, H2 + 110, D + 120), c(W, H2, D), c(-W, H2, D)]), () => { const n = 13, q = (e - a) / n; for (let j = 0; j < 2; j++) ink(J(...rose8(n + 1, i => { const u = a + (i - (j ? .5 : 0)) * q, v = b + 4 + j * (f - b) * .48; return [['M', u + q * .14, v + 4], ['C', u + q * .2, v + 24, u + q * .8, v + 24, u + q * .86, v + 4]] })), 4) }) }
  const facade = (m, u0, n, p, near) => on(m, () => {
    A('S', Q(u0, -H1, n * p, H1)); A('Y', Q(u0, -H2, n * p, H2 - H1))
    each(n, i => { const x = u0 + i * p, a = ARCH(x + 22, -H1 + 36, p - 44, H1 - 36, 1); A('E', a)
      if (near !== false) { A(i % 2 ? 'O' : 'R', Q(x + p * .36, -190, p * .28, 190)); I(L([[x + p / 2, -170], [x + p / 2, -20]]), 4) }
      A('U', ARCH(x + 40, -H2 + 40, p - 80, H2 - H1 - 76, 1)); I(J(L([[x + p / 2, -H2 + 60], [x + p / 2, -H1 - 50]])), 4) })
    A('O', Q(u0, -H1 - 14, n * p, 38)); A('O', Q(u0, -H2 - 4, n * p, 30))
    each(n + 1, i => { const x = u0 + i * p; if (near === false || !i || i === n) return; A('O', Q(x - 13, -H1 + 118, 26, H1 - 118)); I(J(L([[x - 24, -H1 + 116], [x + 24, -H1 + 116]]), L([[x - 22, -12], [x + 22, -12]])), 9) })
  })
  pen(5, () => { facade(front(c, D), -W, 4, W / 2)
    // the gateway in the middle: a calm ground for the jets
    on(front(c, D), () => { A('Y', Q(-215, -H2, 430, H2)) }); for (const f of [-1, 1]) facade(side(c, f * W), 0, 3, D / 3, false) })
  // the paved floor, drawn towards the back
  S3(c, 'S', [[-W, 0, -380], [W, 0, -380], [W, 0, D], [-W, 0, D]]); S3(c, 'E', [[-110, 0, -380], [110, 0, -380], [110, 0, D], [-110, 0, D]])
  on(ground(c), () => { const z = [-300, -190, -80, 40, 180, 350, 560, D], s = []; for (const f of [1, -1]) for (let j = 1; j < 7; j++) { s.push(L([[f * 110, z[j]], [f * W, z[j]]])); for (const x of j % 2 ? [225, 340] : [170, 285]) if (j < 6) s.push(L([[f * x, z[j]], [f * x, z[j + 1]]])) } for (const f of [1, -1]) s.push(L([[f * 285, z[0]], [f * 285, z[1]]]), L([[f * 180, z[0]], [f * 180, z[1]]])); for (let j = 1; j < 5; j++) s.push(L([[-110, z[j]], [110, z[j]]])); I(J(...s), 5) })
  on(ground(c), () => { for (const [z, q] of [[-250, 40], [-135, 44], [-20, 48]]) A('O', P([[0, z - q], [84, z], [0, z + q], [-84, z]])) })
  // the fountain
  on(front(c, 120), () => {
    // the great basin with its rounded side and lip, standing on a step
    bold(() => { A('E', RR(-150, 14, 300, 26, 8)); A('O', B('-176,-62! -168,-28 -120,6 -96,18! 96,18! 120,6 168,-28 176,-62!')); A('S', E(0, -70, 196, 38)); A('U', E(0, -72, 164, 25)) }, 3)
    I(J(...[-108, -54, 0, 54, 108].map(x => O([[x * 1.1, -28 + 8 * (1 - Math.abs(x) / 108)], [x * 1.04, -8 + 8 * (1 - Math.abs(x) / 108)], [x * .86, 12]]))), 4)
    // the turned stem, the bowl on it, and the finial
    bold(() => { A('S', B('-34,-62! -30,-78 -14,-86 -12,-98! -26,-116 -24,-138 -10,-146 -10,-150! 10,-150! 10,-146 24,-138 26,-116 12,-98! 14,-86 30,-78 34,-62! 0,-56')) ; A('O', B('-116,-196! -102,-164 -60,-146 -18,-140! 18,-140! 60,-146 102,-164 116,-196!')); A('S', E(0, -198, 122, 21)); A('U', E(0, -199, 98, 13)) }, 3)
    I(J(L('-13,-98 13,-98'), O('-46,-172 -40,-158 -26,-147'), O('46,-172 40,-158 26,-147'), L('0,-174 0,-148')), 4)
    const way = (f, t) => t.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [f * a, b] })
    at('jet', 0, 0, 1, 0, () => { for (const f of [-1, 1]) A('K', T(way(f, '6,-262 20,-292 44,-301 63,-274 72,-206'), [8, 10, 11], 0, 1, false), 5) })
    bold(() => { A('O', B('-18,-196! -12,-212 -8,-222! -24,-236 -24,-262 0,-286! 24,-262 24,-236 8,-222! 12,-212 18,-196!')) }, 2)
    // water: a band that arches from the finial into the bowl on each side, one that falls from the lip into the basin, and rings
    at('fall', 0, 0, 1, 0, () => { for (const f of [-1, 1]) A('K', T(way(f, '110,-192 124,-166 130,-126 131,-76'), [10, 11, 12], 0, 1, false), 5) })
    I(J(...[-1, 1].map(f => O([[f * 104, -74], [f * 116, -66], [f * 138, -65], [f * 150, -72]]))), 4)
  })
  // an orange tree on the right, a jar of geraniums on the left, where they leave the arcades open
  on(front(c, 60, 258), () => { bold(() => { A('B', B('-14,-100! -9,-150 -12,-206! -34,-250! -20,-256! 0,-222! 22,-258! 36,-250! 12,-204! 9,-150 14,-100!')); A('G', lobes(4, -290, 40, 36, 7, .3)); A('G', lobes(0, -292, 78, 66, 11, .3)); A('R', P('-58,-100 58,-100 46,0 -46,0')); A('O', RR(-66, -118, 132, 28, 8)) }, 3); I(O('-54,-62 0,-54 54,-62'), 5); for (const [x, y] of [[-20, -326], [52, -318], [-8, -284], [-36, -248], [38, -248], [68, -276]]) I(J(O([[x - 14, y + 4], [x - 8, y - 6], [x, y + 2]]), O([[x, y + 2], [x + 8, y - 7], [x + 15, y + 3]])), 4); for (const [x, y] of [[-48, -286], [22, -290], [14, -336], [2, -250]]) A('O', E(x, y, 14)) })
  on(front(c, 60, -262), () => { bold(() => { A('G', lobes(-6, -146, 74, 36, 9, .34)); A('O', B('-40,-122! -66,-90 -62,-44 -34,0! 34,0! 62,-44 66,-90 40,-122!')); A('R', RR(-48, -132, 96, 20, 8)) }, 3); I(J(O('-64,-78 0,-64 64,-78'), O('-60,-54 0,-40 60,-54')), 5); })
  { const g = (x, y) => c(-262 + x, -y, 60); head('R', ...g(-50, -158), 46, 10); head('Y', ...g(28, -176), 50, 40); open('R', 'Y', ...g(-14, -190), 58, 6, 15); head('R', ...g(60, -146), 40, 70) }
  // the arch we stand under, grown with a vine
  const arch = J(P([[-20, -20], [1520, -20], [1520, 1520], [-20, 1520]]), hole([['M', 120, 1530], ['L', 120, 640], ['C', 120, -80, 1380, -80, 1380, 640], ['L', 1380, 1530], ['Z']]))
  r('E', arch, 13); ink([['M', 62, 1500], ['L', 62, 640], ['C', 62, -160, 1438, -160, 1438, 640], ['L', 1438, 1500]], 5); for (const [y, h] of [[560, 44], [1400, 110]]) { bold(() => { r('S', Q(-20, y, 172, h)); r('S', Q(1348, y, 172, h)) }, 2) }
  { const bow = (x, y, t) => [x + (1500 - 2 * x) * (3 * (1 - t) * t * t + t ** 3), (1 - t) ** 3 * 640 + 3 * (1 - t) ** 2 * t * y + 3 * (1 - t) * t * t * y + t ** 3 * 640];     // the stones of the arch and of its two posts, all of one size
    at('archstone', 0, 0, 1, 0, () => { each(12, i => { const u = [0, .25, .5, .75, 1].map(q => (i + q) / 12); r('S', P([...u.map(t => bow(62, -160, t)), ...u.reverse().map(t => bow(120, -80, t))]), 5) }); each(6, i => { const y = 602 + i * 133; r('S', Q(62, y, 58, 133), 5); r('S', Q(1380, y, 58, 133), 5) }) })
    ink([['M', 120, 1530], ['L', 120, 640], ['C', 120, -80, 1380, -80, 1380, 640], ['L', 1380, 1530]], 13); }
  const block = (y, h) => bold(() => at('capital', 0, 0, 1, 0, () => { r('Y', Q(-20, y, 172, h)); r('Y', Q(1348, y, 172, h)) }), 2); block(560, 44)
  // the vine climbs along the outer edge of the stones, its trunk between them and the wall
  const vine = [[1454, 1404], [1452, 1200], [1454, 1000], [1450, 800], [1452, 640], ...[.92, .84, .76, .68, .6].map(t => [48 + 1404 * (3 * (1 - t) * t * t + t ** 3), (1 - t) ** 3 * 640 - 3 * (1 - t) * t * 178 + t ** 3 * 640])]; const stalks = []; const leaves = []
  // on the post and the arch a leaf hangs only where two stones meet, so that every stone stays whole; the others lie on the wall
  const bow = (x, y, t) => [x + (1500 - 2 * x) * (3 * (1 - t) * t * t + t ** 3), (1 - t) ** 3 * 640 + 3 * (1 - t) * t * y + t ** 3 * 640]
  const inner = [[1452, 1267], [1452, 1001], [1452, 735], bow(48, -178, 11 / 12), bow(48, -178, 9 / 12), bow(48, -178, 7 / 12)].map(([x, y]) => rose8(400, k => k / 400).reduce((m, k) => { const q = k => { const { p } = along(vine, k); return Math.hypot(p[0] - x, p[1] - y) }; return q(k) < q(m) ? k : m }, 0))
  each(16, i => { const { p, t } = along(vine, i < 6 ? inner[i] : [.5, .555, .61, .66, .71, .76, .82, .87, .93, .99][i - 6]), up = i > 5 && i < 15, f = up ? 1 : -1, a = Math.atan2(t[1], t[0]) * 180 / Math.PI + f * [98, 98, 98, 92, 92, 92, 62, 96, 58, 88, 50, 92, 60, 96, 54, 0][i], h = [92, 84, 90, 84, 88, 80, 100, 86, 104, 84, 98, 88, 100, 82, 84, 74][i], w = pol(p[0], p[1], 46, a - f * 12), g = (l, d) => pol(w[0], w[1], h * l, a + d); stalks.push(O([p, pol(p[0], p[1], 26, a - f * 14), w])); leaves.push(() => { r('G', B([w, g(.42, -62), g(.66, -44), g(.62, -20), g(1, 0), g(.62, 20), g(.66, 44), g(.42, 62)].map((q, k) => [0, 2, 3, 4, 5, 6].includes(k) ? Object.assign(q, { corner: true }) : q)), 5); ink(L([w, g(.62, 0)]), 4) }) })
  ink(J(...stalks), 7); bold(() => r('B', T(vine, [20, 18, 17, 16, 15, 14, 13, 11, 9, 2], 0, 1, true)), 1); ink(J(...[.08, .21, .33, .47].map(q => { const { p } = along(vine, q); return O([[p[0] - 5, p[1] + 30], [p[0] + 3, p[1]], [p[0] - 3, p[1] - 30]]) })), 4); for (const l of leaves) l(); block(1400, 110)
}),
scene('stavechurch', 'Wooden Stave Church', () => {
  bg('K'); pen(4, () => { r('M', lobes(1290, 120, 150, 50, 9, .5)); r('L', P('-20,860 140,560 230,650 330,480 520,760 1010,760 1180,470 1290,640 1400,540 1520,720 1520,1260 -20,1260')); r('M', P('140,560 230,650 200,720 150,690 100,740 48,734')); r('M', P('1180,470 1290,640 1230,690 1180,640 1120,700 1052,682')) })
  land('G', '-10,1196 500,1180 1000,1184 1510,1196'); pen(5, () => each(6, i => fir([40, 140, 1360, 1460, -10, 1510][i], [1270, 1250, 1250, 1280, 1310, 1310][i], [520, 400, 420, 540, 380, 380][i], i % 2 ? 'M' : 'G', i % 2 ? 'G' : 'M', 4)))
  // a dragon of carved wood that grows out of the end of a ridge beam, jaws open
  const dragon = (x, y, k, f) => at('dragon', x, y, [k * f, k], 0, () => { bold(() => r('G', B('-60,26! -70,-6! -16,-8 14,-34 18,-68 12,-104 24,-138! -2,-178! 32,-172 50,-160! 78,-170 104,-158 132,-168! 144,-190 158,-178 150,-154 130,-142! 100,-138 82,-126! 108,-118 136,-120! 122,-100 94,-92 72,-98! 66,-66 60,-26 30,12 -14,26!')), 3); ink(E(70, -146, 6), 2, true); ink(J(O('18,-90 34,-84 50,-90'), O('20,-60 36,-52 52,-56'), O('4,-26 22,-14 42,-18')), 5) })
  // a roof: a steep field of shingles between its eaves and its top
  const roof = (y0, a0, y1, a1, q, col, bow = 0) => { const sh = [['M', 750 - a0, y0], ['C', 750 - a0 + (a0 - a1) * .5, y0 - (y0 - y1) * .3, 750 - a1 - (a0 - a1) * .12, y1 + (y0 - y1) * .4, 750 - a1, y1], ['L', 750 + a1, y1], ['C', 750 + a1 + (a0 - a1) * .12, y1 + (y0 - y1) * .4, 750 + a0 - (a0 - a1) * .5, y0 - (y0 - y1) * .3, 750 + a0, y0], ['Z']]; r(col, sh); within(sh, () => scales(750 - Math.ceil(a0 / q) * q, y1 + 4, Math.ceil(a0 / q) * 2 * q, y0 - y1 + q, q, 1, 4, .5)); ink(sh, 6); r('B', Q(750 - a0 - 8, y0 - 4, 2 * a0 + 16, 26)) }
  const staves = (y0, y1, a, col, n) => { r(col, Q(750 - a, y0, 2 * a, y1 - y0)); ink(J(...rose8(n - 1, i => L([[750 - a + (i + 1) * 2 * a / n, y0 + 24], [750 - a + (i + 1) * 2 * a / n, y1]]))), 5) }
  bold(() => {
    // turret and spire
    r('R', [['M', 700, 300], ['C', 730, 250, 742, 180, 750, 96], ['C', 758, 180, 770, 250, 800, 300], ['Z']]); r('O', Q(704, 296, 92, 62)); staves(396, 500, 84, 'O', 1); r('R', B('622,406! 672,386 690,340! 810,340! 828,386 878,406!')); r('B', Q(616, 402, 268, 32))
    // the nave under its great roof
    staves(724, 830, 318, 'O', 13); roof(724, 366, 476, 262, 46, 'R'); dragon(1010, 484, 1.08, 1); dragon(490, 484, 1.08, -1)
    // the aisles
    staves(944, 1040, 420, 'O', 15); roof(944, 470, 812, 340, 46, 'B')
    // the open gallery
    r('O', Q(230, 1150, 1040, 160)); roof(1150, 566, 1020, 440, 46, 'R')
  }, 4)
  r('Y', ARCH(728, 430, 44, 58)); ink(J(L('750,96 750,30'), L('728,54 772,54')), 10); r('Y', E(750, 100, 15))
  twin('Y', E(414, 996, 22)); twin('Y', E(526, 996, 22)); ink(J(...[714, 750, 786].map(x => L([[x, 358], [x, 384]]))), 5)
  // arches of the gallery between turned posts
  each(2, s => each(4, i => { const x = 246 + i * 86, m = sh => s ? F(sh, 750) : sh; r('B', m(ARCH(x, 1182, 72, 84))); r('R', m(Q(x - 7, 1256, 86, 50))); ink(m(J(L([[x + 6, 1281], [x + 14, 1281]]), L([[x + 58, 1281], [x + 66, 1281]]))), 5) }))
  // a gable on the nave roof and the porch with its carved door
  const gable = (x, y, w, h, bw, wall) => { r('B', P([[x - w * .82, y + h], [x, y + bw * .6], [x + w * .82, y + h], [x + w * .82, y + h + wall], [x - w * .82, y + h + wall]])); bold(() => r('Y', P([[x - w, y + h], [x, y - 20], [x + w, y + h], [x + w - bw * .9, y + h + 6], [x, y + bw * 1.2], [x - w + bw * .9, y + h + 6]])), 3) }
  bold(() => gable(750, 556, 116, 158, 40, 12), 1); r('Y', ARCH(728, 646, 44, 74)); 
  bold(() => gable(750, 872, 214, 268, 56, 180), 3); dragon(806, 884, .66, 1); dragon(694, 884, .66, -1); bold(() => r('R', E(750, 868, 26)), 2); at('rose', 0, 0, 1, 0, () => r('Y', E(750, 1000, 22), 5))
  bold(() => r('O', ARCH(620, 1036, 260, 284)), 1); at('carving', 0, 0, 1, 0, () => r('Y', ARCH(658, 1076, 184, 244, .95))); r('R', ARCH(692, 1112, 116, 208)); ink(L('750,1118 750,1314'), 6)
  // the carving: a rope twist up both sides of the portal
  twinInk(J(...rose8(4, i => O([[632, 1290 - i * 42], [640, 1276 - i * 42], [646, 1262 - i * 42]])), O('652,1112 662,1102 668,1090'), O('698,1068 710,1066 720,1056')), 5); ink(J(E(738, 1226, 5), E(762, 1226, 5)), 4, true); for (const y of [1160, 1280]) { hinge(696, y, 40, 1, 5, .6); hinge(804, y, 40, -1, 5, .6) }
  bold(() => { r('E', Q(616, 1314, 268, 30)); r('E', Q(590, 1344, 320, 32)) }, 2)
  // the path, and a wall of field stones on both sides
  r('Y', B('606,1376! 894,1376! 960,1440 1080,1520! 420,1520! 540,1440')); ink(J(O('590,1430 640,1436 690,1434'), O('780,1424 830,1426 880,1420'), O('520,1484 590,1492 650,1490'), O('770,1484 850,1488 930,1480')), 4)
  bold(() => each(2, s => { const m = x => s ? 1500 - x : x; for (const [k, t] of s ? [['E', '-20,1386 64,1378 72,1442 -20,1446'], ['L', '64,1378 206,1392 214,1446 72,1442'], ['E', '206,1392 312,1400 336,1450 214,1446'], ['L', '-20,1446 128,1444 122,1520 -20,1520'], ['E', '128,1444 236,1447 246,1520 122,1520'], ['L', '236,1447 336,1450 372,1520 246,1520']] : [['L', '-20,1382 122,1390 116,1444 -20,1440'], ['E', '122,1390 228,1380 234,1448 116,1444'], ['L', '228,1380 326,1396 344,1452 234,1448'], ['E', '-20,1440 68,1442 76,1520 -20,1520'], ['L', '68,1442 214,1447 206,1520 76,1520'], ['E', '214,1447 344,1452 384,1520 206,1520']]) r(k, P(t.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return [m(x), y] }))) }), 2)
}),
scene('watertower', 'Prairie Water Tower', () => {
  bg('K'); pen(4, () => { r('S', lobes(160, 180, 176, 58, 9, .5)); r('S', lobes(1290, 210, 184, 56, 10, .5)) })
  pen(5, () => { r('G', B('-20,1090! 300,1050 760,1080 1140,1040 1520,1070! 1520,1520! -20,1520!')); r('S', B('-20,1170! 260,1130 700,1160 1100,1120 1520,1150! 1520,1520! -20,1520!')) })
  // the barn and its silo
  pen(5, () => {
    bold(() => { r('E', Q(340, 900, 66, 204)); r('L', [['M', 336, 900], ['C', 336, 850, 410, 850, 410, 900], ['Z']]) }, 2); ink(J(L('350,960 392,960'), L('356,1020 398,1020')), 4)
    bold(() => { r('S', P('206,936 326,956 326,1106 206,1112')); r('R', P('8,1112 8,936 36,850 107,794 178,850 206,936 206,1112')); r('E', P('178,850 210,944 338,962 306,878')); r('L', P('107,790 178,850 306,878 242,816')) }, 2)
    r('S', Q(58, 996, 98, 116)); ink(J(L('58,996 156,1112'), L('156,996 58,1112')), 5); r('K', ARCH(86, 884, 42, 56)); r('K', P('246,998 290,1000 290,1048 246,1050')); ink(J(...[34, 180].map(x => L([[x, 948], [x, 1104]])), ...[60, 154].map(x => L([[x, 892], [x, 980]])), ...[228, 308].map(x => L([[x, 956], [x, 1100]])), L('268,960 268,990'), L('268,1058 268,1100'), L('214,872 240,934'), L('258,882 284,940'), L('146,808 208,846'), L('192,818 254,860')), 4)
  })
  // the wind pump: tower, vane and wheel of blades
  bold(() => { r('E', Q(1150, 1140, 62, 34)); r('E', Q(1300, 1140, 62, 34)); at('mast', 0, 0, 1, 0, () => r('B', P('1240,700 1272,700 1330,1144 1182,1144'))) }, 2); { const p = (s, y) => [1256 + s * (16 + (y - 700) * .1306 - 17), y]; ink(J(...[[846, 906], [934, 1016], [1044, 1130]].flatMap(([y, z]) => [L([p(-1, y), p(1, z)]), L([p(1, y), p(-1, z)])])), 5) }
  bold(() => { r('R', P('1290,694 1392,640 1440,650 1420,700 1440,750 1392,756')); r('E', Q(1250, 680, 60, 34)) }, 2)
  bold(() => each(12, i => { const a = i * 30, b = a + 30; r(i % 2 ? 'S' : 'O', P([pol(1230, 696, 26, a), pol(1230, 696, 164, a), pol(1230, 696, 152, b), pol(1230, 696, 26, b)]), 5) }), 2); r('R', E(1230, 696, 30))
  // the water tower
  const X = 680
  const leg = (x0, y0, x1, y1, w) => r('B', P([[x0 - w / 2, y0], [x0 + w / 2, y0], [x1 + w / 2, y1], [x1 - w / 2, y1]]))

  bold(() => { for (const f of [-1, 1]) { r('E', P([[X + f * 96 - 15, 760], [X + f * 96 + 15, 760], [X + f * 124 + 15, 1236], [X + f * 124 - 15, 1236]])); r('E', P([[X + f * 124 - 38, 1272], [X + f * 124 - 28, 1232], [X + f * 124 + 28, 1232], [X + f * 124 + 38, 1272]])) } }, 2)
  bold(() => { leg(X - 190, 760, X - 270, 1330, 40); leg(X + 190, 760, X + 270, 1330, 40); for (const f of [-1, 1]) r('E', P([[X + f * 270 - 48, 1370], [X + f * 270 - 34, 1318], [X + f * 270 + 34, 1318], [X + f * 270 + 48, 1370]])) }, 3)
  for (const y of [940, 1120]) { const w = 190 + (y - 760) * 80 / 570 - 18; bold(() => r('B', Q(X - w, y, 2 * w, 34)), 2) }
  // the tank: staves, hoops and a pointed roof
  const T0 = drum(X, 236, 1150, .075), at0 = Object.assign((a, y) => T0(a, y), { bend: true })
  bold(() => on(at0, () => { A('O', Q(-90, 330, 180, 408)) }), 5)
  on(at0, () => { { const e = [-90, -58, -40, -25, -12, 0, 12, 25, 40, 58, 90]; each(10, i => A(i % 2 ? 'O' : 'S', Q(e[i], 330, e[i + 1] - e[i], 408), 5)) } })
  // the hoops lie round the staves and end at both sides
  bold(() => on(Object.assign((a, y) => drum(X, 236, 1150, .075)(a, y), { bend: true }), () => { for (const y of [404, 600]) A('E', Q(-90, y, 180, 36)) }), 1)
  // the roof: five courses of shingles, each lying over the one below
  bold(() => { const f = (t, u) => { return [X + 284 * t * u, 100 + t * (338 - 100 - 56 * (1 - u * u))] }; for (let k = 5; k > 0; k--) { const t = .1 + k * .18, n = k + 3, p = rose8(n + 1, i => f(t, -1 + 2 * i / n)); r(k % 2 ? 'R' : 'L', [['M', X, 90], ['L', ...p[0]], ...rose8(n, i => { const [a, b] = [p[i], p[i + 1]], h = 26; return ['C', a[0] + (b[0] - a[0]) * .06, a[1] + h, b[0] - (b[0] - a[0]) * .06, b[1] + h, ...b] }), ['Z']], 5) } r('Y', E(X, 84, 22)) }, 3); ink(L([[X, 60], [X, 34]]), 7)
  // the pipe that carries the water up, bolted together from four lengths
  at('pipe', 0, 0, 1, 0, () => { bold(() => { r('L', P([[X - 40, 720], [X + 40, 720], [X + 40, 1380], [X - 40, 1380]])); r('E', RR(X - 68, 1372, 136, 42, 8)) }, 3) })
  at('flange', 0, 0, 1, 0, () => bold(() => { for (const y of [846, 1030, 1220]) r('Y', RR(X - 58, y, 116, 40, 8)) }, 2)); ink(J(...[846, 1030, 1220].flatMap(y => [L([[X - 34, y + 20], [X - 33, y + 20]]), L([[X, y + 20], [X + 1, y + 20]]), L([[X + 33, y + 20], [X + 34, y + 20]])])), 9); ink(J(...[[910, 1010], [1092, 1200], [1284, 1350]].map(([a, b]) => L([[X + 18, a], [X + 18, b]]))), 5)
  // the walk round it, with its rail, and the ladder
  const ringw = Object.assign((a, y) => [X + 282 * Math.sin(a * Math.PI / 180), y + (y - 1150) * .075 * Math.cos(a * Math.PI / 180)], { bend: true })
  bold(() => on(ringw, () => { A('S', Q(-90, 734, 180, 40)); for (const f of [-1, 1]) A('B', f < 0 ? Q(-90, 650, 78, 84) : Q(12, 650, 78, 84)) }), 4); on(ringw, () => { for (const f of [-1, 1]) each(5, i => I(L([[f * (24 + i * 11), 662], [f * (24 + i * 11), 720]]), 5)) })
  // a rail fence, sunflowers and grass in front
  bold(() => { r('B', P('-20,1300 300,1320 300,1358 -20,1338')); at('lowrail', 0, 0, 1, 0, () => r('B', P('-20,1392 300,1406 300,1444 -20,1430'))); for (const x of [60, 276]) r('O', P([[x, 1500], [x, 1286], [x + 24, 1268], [x + 48, 1286], [x + 48, 1500]])) }, 3)
  const sunf = (x, y, q, h, t) => { if (q > 90) r('G', PET(x + 6, y + h * .55, 28, 0, q * 1.5, q * .7, .45)); bold(() => { r('Y', [['M', ...pol(x, y, q * .74, t)], ...rose8(12, i => { const a = t + i * 30; return [['C', ...pol(x, y, q * .96, a - 3), ...pol(x, y, q * 1.06, a + 5), ...pol(x, y, q * 1.24, a + 15)], ['C', ...pol(x, y, q * 1.06, a + 25), ...pol(x, y, q * .96, a + 33), ...pol(x, y, q * .74, a + 30)]] }).flat(), ['Z']]); r('B', E(x, y, q * .46)) }, 3); ink(J(...rose8(8, i => E(...pol(x, y, q * .32, i * 45), 2.5))), 3, true) }
  at('stem', 0, 0, 1, 0, () => bold(() => { r('G', B('1124,1390! 1156,1390! 1160,1460 1154,1530! 1118,1530! 1126,1460')); r('G', PET(1154, 1480, -24, 0, 104, 60, .45)); r('G', B('1246,1430! 1284,1430! 1286,1530! 1244,1530!')) }, 1))
  sunf(1136, 1310, 76, 220, 0); { r('G', B('1384,1300! 1408,1300! 1412,1420 1404,1530! 1372,1530! 1380,1420')); for (const [a, b, t, l] of [[1406, 1420, -28, 118], [1404, 1492, 6, 112]]) { r('G', PET(a, b, t, 0, l, 66, .45)); ink(L([pol(a, b, 10, t), pol(a, b, 44, t)]), 4) } } sunf(1400, 1292, 92, 0, 9); sunf(1264, 1376, 68, 160, 20)
  bold(() => { blades(990, 1520, 150, 4, 'G', 'G'); blades(480, 1520, 140, 3, 'G', 'G', 80); }, 2); for (const [x, y, k] of [[560, 1404, .8], [790, 1450, 1]]) ink(J(O([[x - 34 * k, y - 18 * k], [x - 22 * k, y - 26 * k], [x - 8 * k, y]]), O([[x - 14 * k, y - 46 * k], [x - 6 * k, y - 28 * k], [x, y]]), O([[x + 18 * k, y - 50 * k], [x + 12 * k, y - 26 * k], [x + 8 * k, y]]), O([[x + 44 * k, y - 20 * k], [x + 30 * k, y - 24 * k], [x + 16 * k, y]])), 5)
}),
scene('trainstation', 'Grand Central Hall', () => {
  // the hall: a barrel roof of radius 13 that springs 8 above the platform, closed by a fan window 26 away
  const cam = camera(0, 1.9, 0, 0, 900, 750, 930), mid = z => 930 - 900 * 6.1 / z, rad = (z, q = 13) => 900 * q / z
  const rib = (z, q, c) => { const y = mid(z), a = rad(z), b = rad(z, 13 - q); r(c, [...SEC(750, y, b, a, 180, 360)]); for (const s of [-1, 1]) r(c, P([[750 + s * a, y], [750 + s * b, y], [750 + s * b, cam(0, 0, z)[1]], [750 + s * a, cam(0, 0, z)[1]]])) }
  bg('S')
  const vault = (z0, z1, cs) => each(9, i => { const a = 180 + i * 20, b = a + 20, p = (z, t) => pol(750, mid(z), rad(z), t), way = (z, s, e) => rose8(6, k => p(z, s + (e - s) * k / 5)); r(cs[i % cs.length], P([...way(z0, a, b), ...way(z1, b, a)])) })
  pen(5, () => { vault(8, 14, ['K', 'M']); vault(14, 19, ['M', 'K']); vault(19, 26, ['K', 'M']) })
  for (const x of [-13, 13]) pen(5, () => on(side(cam, x), () => { A('S', Q(8, -8, 18, 8)); A('O', Q(8, -8, 18, .8)); for (const [z, w] of [[20.4, 4.2], [14.9, 3.2]]) { A('L', ARCH(z, -5.9, w, 5.9, .9)); A('Y', ARCH(z + .5, -5.2, w - 1, 4.2, .9)); I(J(L([[z + w / 2, -5], [z + w / 2, -1]]), L([[z + .5, -3.2], [z + w - .5, -3.2]])), 4) } }))
  // the fan window and the wall beneath it
  const cy = mid(26), R = 450
  r('S', [...SEC(750, cy, 0, R, 180, 360)]); r('S', Q(300, cy, 900, 996 - cy))
  each(8, i => { const a = 180 + i * 22.5; r(i % 2 ? 'Y' : 'O', SEC(750, cy, 288, 420, a + 2.6, a + 19.9)); r(i % 2 ? 'O' : 'Y', SEC(750, cy, 158, 262, a + 4.4, a + 18.1)) })
  r('O', Q(300, cy, 900, 40)); each(5, i => { const x = i > 2 ? -900 : 340 + i * 174; r('L', ARCH(x, cy + 76, 124, 996 - cy - 76, .9)); if (i > 1) ink(L([[x + 62, cy + 92], [x + 62, 996]]), 4) })
  rib(19, .9, 'O'); rib(14, .9, 'O')
  // both platforms and the track bed between them
  r('E', Q(-10, 996, 1520, 520)); r('Y', P([cam(-5.2, 0, 26), cam(-13, 0, 26), [-400, 1200], [-400, 1510], cam(-5.2, 0, 3)])); 
  r('Y', P([cam(-.35, 0, 26), cam(13, 0, 26), [1900, 1200], [1900, 1520], cam(-.35, 0, 2.9)])); S3(cam, 'O', [[-.35, 0, 26], [.15, 0, 26], [.15, 0, 2.9], [-.35, 0, 2.9]])
  within(P([cam(.15, 0, 26), cam(13, 0, 26), [1900, 1200], [1900, 1520], cam(.15, 0, 2.9)]), () => { for (const x of [2.4, 5.6]) L3(cam, [[x, 0, 26], [x, 0, 2.9]], 4); for (const z of [4.3, 7.4]) L3(cam, [[.15, 0, z], [13, 0, z]], 4) })
  // the clock, where the fan has its middle
  bold(() => { r('R', E(750, cy, 106)); r('Y', E(750, cy, 78)) }, 3)
  ink(J(...rose8(12, i => L([pol(750, cy, i % 3 ? 62 : 56, i * 30), pol(750, cy, 68, i * 30)]))), 6); ink(L([pol(750, cy, 36, -152), [750, cy], pol(750, cy, 52, -36)]), 8); ink(E(750, cy, 6), 3, true)
  // a lamp of the platform
  pen(5, () => { r('G', Q(1066, 640, 32, 500)); r('G', B('962,730! 962,700! 980,664 1082,654 1184,664 1202,700! 1202,730! 1166,730! 1156,706 1082,694 1008,706 998,730!')); r('G', B('1062,656! 1052,620 1082,560! 1112,620 1102,656!')); each(2, i => { const x = 980 + i * 204; r('Y', E(x, 790, 50)); r('G', B(`${x - 40},760! ${x - 26},728! ${x + 26},728! ${x + 40},760!`)) }); r('G', RR(1052, 846, 60, 36, 10)) })
  // steam
  bold(() => { crown('E', 96, 262, 170, 110, 9, 3, 28); crown('E', 214, 404, 146, 96, 8, 2, 26); crown('E', 330, 546, 82, 66, 7, 0) }, 3)
  // the rails towards us
  { const to = (x, z) => cam(-2.7 + x, -.9, z); for (const z of [9.2, 7.6, 6.4, 5.36, 4.6]) r('B', P([to(-1.8, z + .2), to(1.8, z + .2), to(1.8, z - .2), to(-1.8, z - .2)]), 5); for (const x of [-1.15, 1.15]) r('U', P([to(x - .15, 37.6), to(x + .15, 37.6), to(x + .15, 3.9), to(x - .15, 3.9)]), 5) }
  S3(cam, 'O', [[-5.2, 0, 26], [-5.8, 0, 26], [-5.8, 0, 4], [-5.2, 0, 4]])
  // the engine: its axis lies at X = -3.2, 1.77 high. From the back: cab, boiler (a cone between two circles), frame and wheels
  const ax = z => [750 - 2430 / z, 930 + 117 / z], rb = z => 972 / z, shell = (z, e, n = 25) => rose8(n, k => pol(...ax(z), rb(z), (e ? 67.8 - k * 140.4 / (n - 1) : -72.6 + k * 140.4 / (n - 1))))
  // the cab, the frame, two driving wheels on the right rail, the running board above them, then the boiler
  bold(() => {
    S3(cam, 'O', [[-1.2, 1, 10.8], [-1.2, 1, 17], [-1.2, 3.1, 17], [-1.2, 3.1, 10.8]]); S3(cam, 'G', [[-4.15, 1, 10.8], [-1.2, 1, 10.8], [-1.2, 3.1, 10.8], [-4.15, 3.1, 10.8]])
    { const [x0, y0] = cam(-4.3, 3, 10.6), [x1, y1] = cam(-1.05, 3, 10.6), [x2, y2] = cam(-1.05, 3, 17.4); r('R', [['M', x0, y0], ['C', x0 + 70, y0 - 58, x1 - 70, y0 - 58, x1, y1], ['L', x2, y2], ['L', x2, y2 + 14], ['L', x1, y1 + 20], ['L', x0, y0 + 20], ['Z']]) }
  }, 2)
  r('Y', P([cam(-2.05, 2.66, 10.8), cam(-1.42, 2.66, 10.8), cam(-1.42, 1.5, 10.8), cam(-2.05, 1.5, 10.8)]), 5)
  S3(cam, 'O', [[-1.7, 1, 5.9], [-1.7, 1, 10.8], [-1.7, -.5, 10.8], [-1.7, -.5, 5.9]], 5)
  bold(() => S3(cam, 'Y', [[-2.4, 1.2, 5.6], [-2.4, 1.2, 10.8], [-1.2, 1.2, 10.8], [-1.2, 1, 10.8], [-1.2, 1, 5.6], [-2.4, 1, 5.6]], 5), 2); L3(cam, [[-2.4, 1.2, 5.6], [-1.2, 1.2, 5.6], [-1.2, 1.2, 10.8]], 5)
  const wheel = (z, q) => { let sh; const [u] = cam(-1.45, -.05, z), [k, d] = z > 8 ? [2.5, 24] : [1.75, 20]; on(side(cam, -1.45), () => { sh = warp(E(z, .05, q)) }); return sh.map(([o, ...v]) => [o, ...v.map((n, i) => i % 2 ? n : u + d + (n - u) * k)]) }, wz = [7, 9.8]
  at('wheel', 0, 0, 1, 0, () => bold(() => { for (const z of [...wz].reverse()) r('R', wheel(z, .95), 5) }, 2)); at('disc', 0, 0, 1, 0, () => r('Y', wheel(wz[0], .5), 5)); at('fardisc', 0, 0, 1, 0, () => r('Y', wheel(wz[1], .5), 5))
  bold(() => { r('Y', B('398,850! 398,784 410,754 440,742 470,754 482,784 482,850!')); r('G', P([...shell(5.8), ...shell(10.4, true)])) }, 3)
  // the coupling rod from hub to hub
  { const [a, b] = wz.map((z, i) => { const [x, y] = cam(-1.45, -.05, z); return [x + [20, 24][i], y] }); ink(L([a, b]), 9); ink(J(E(...a, 8, 12), E(...b, 6, 10)), 3, true) }
  at('band', 0, 0, 1, 0, () => r('Y', P([...shell(6.8), ...shell(8.1, true)]), 5))
  at('engine', 331, 1380, 1, 0, () => {
    bold(() => {
      r('B', B('-52,-570! -46,-680 -66,-740! 66,-740! 46,-680 52,-570!')); r('Y', RR(-82, -776, 164, 40, 14))
      r('G', B('-120,-340! 120,-340! 176,-290 196,-190! -196,-190! -176,-290'))
      r('G', E(0, -430, 168)); r('E', E(0, -430, 132)); r('G', E(0, -430, 40)); r('Y', E(0, -430, 18))
      r('R', Q(-206, -194, 412, 62)); for (const s of [-1, 1]) { r('S', E(s * 146, -172, 55)); at('lens', s * 146, -172, 1, 0, () => r('Y', E(0, 0, 22), 5)) }
      each(7, i => r(i % 2 ? 'O' : 'Y', P([[-182 + i * 52, -132], [-130 + i * 52, -132], [-150 + i * 60, -50], [-210 + i * 60, -50]]))); r('B', RR(-224, -54, 448, 38, 10))
    }, 4)
    ink(J(...rose8(12, i => i === 5 || i === 6 ? [] : E(...pol(0, -430, 150, i * 30 + 15), 5))), 4)
    // two strap hinges, bent over the round of the door, each on its barrel
    for (const s of [-1, 1]) at('hinge', 54, -430, [1, s], 0, () => { r('Y', B('-128,46! -60,60 -6,58! 18,70 -6,84! -60,88 -128,76!'), 5); r('Y', RR(-150, 26, 36, 64, 9), 5); ink(J(E(-92, 64, 3), E(-30, 72, 3)), 4) })
    r('Y', RR(-60, -184, 120, 42, 8)); ink(J(L('-34,-172 -34,-154'), O('-14,-168 0,-174 8,-166 -14,-154 10,-154'), O('28,-172 40,-168 30,-163 42,-158 28,-153')), 5)
    bold(() => { r('B', P('-34,-600 34,-600 26,-572 -26,-572')); r('S', E(0, -618, 54)); at('lens', 0, -618, 1, 0, () => r('Y', E(0, 0, 22), 5)) }, 3)
  })
  // the porter's cart
  at('cart', 1102, 1440, 1, 0, () => {
    bold(() => {
      r('E', Q(-3000, 0, 9, 9)); r('Y', Q(-3000, 0, 9, 9)) // (out of sight; they keep the count)
      at('handle', 0, 0, 1, 0, () => { r('O', T('-224,-450 -220,-510 -173,-528 -126,-510 -122,-450', [16, 16, 16], 0, 1, false), 5); r('O', T('66,-400 72,-482 113,-498 154,-482 160,-400', [16, 16, 16], 0, 1, false), 5) })
      r('L', RR(-280, -356, 280, 204, 14)); r('R', RR(-280, -478, 214, 122, 18)); r('K', B('16,-296! 14,-154! 212,-154! 210,-296!')); r('Y', RR(2, -324, 222, 44, 10)); r('G', B('34,-324! 26,-390 58,-438! 168,-438! 200,-390 192,-324!'))
      r('M', Q(-300, -156, 560, 34))
      for (const x of [-180, 140]) { r('E', E(x, -70, 88)); r('Y', E(x, -70, 54)) }
    }, 4)
    for (const x of [-180, 140]) { ink(J(...rose8(6, i => L([pol(x, -70, 17, i * 60 + 22), pol(x, -70, 38, i * 60 + 22)]))), 6); r('O', E(x, -70, 17)) }
    bold(() => r('M', Q(-300, -160, 566, 40)), 4)
    // the bow it is pushed by: one bent rail that is bolted to the end of the platform, with a grip on top
    at('bow', 0, 0, 1, 0, () => bold(() => { r('E', T('240,-140 262,-250 284,-352 326,-404 372,-418', [17, 17, 17, 17], 0, 1, true)); r('R', T('316,-398 340,-412 376,-420', [23, 23], 0, 1, true)) }, 3)); ink(J(E(243, -146, 5), E(252, -190, 5)), 4)
    r('S', Q(-236, -356, 34, 202)); r('S', Q(-76, -356, 34, 202)); ink(L('-280,-292 0,-292'), 5); r('Y', RR(-160, -312, 42, 46, 8)); ink(E(-139, -286, 5), 2, true); ink(J(E(-219, -326, 6), E(-59, -326, 6), E(-219, -186, 6), E(-59, -186, 6)), 4)
    r('S', P('-280,-436 -238,-478 -260,-478 -276,-474 -280,-460')); r('S', P('-66,-436 -108,-478 -86,-478 -70,-474 -66,-460')); r('Y', E(-212, -412, 26)); r('K', P('-164,-440 -100,-428 -106,-386 -170,-398'))
    r('P', Q(96, -282, 34, 128)); r('P', B('113,-302! 80,-336 56,-316 72,-296!')); r('P', B('113,-302! 146,-336 170,-316 154,-296!'))
    ink(O('46,-396 112,-384 180,-396'), 5); r('Y', RR(94, -404, 38, 34, 8));
  })
}),
scene('ornatedoor', 'The Carved Door', () => {
  bg('S'); for (const [x, y, rows] of [[26, 34, [[0, 3], [.5, 3]]], [1106, 34, [[.5, 3], [0, 3]]], [-50, 640, [[0, 1], [.2, 1]]], [1452, 860, [[0, 1], [-.2, 1]]]]) patch(x, y, rows, 96, 46, 4, 'E')
  const ap = (x, w, top, bottom) => [['M', x, bottom], ['L', x, top + w / 2], ['C', x, top + w * .2239, x + w * .2239, top, x + w / 2, top], ['C', x + w * .7761, top, x + w, top + w * .2239, x + w, top + w / 2], ['L', x + w, bottom], ['Z']]
  const mid = 750, sp = 60 + 500          // the spring of the arches
  bold(() => { r('E', ap(250, 1000, 60, 1330)); }, 5); r('O', ap(288, 924, 98, 1330)); r('E', ap(396, 708, 206, 1330)); bold(() => r('B', ap(430, 640, 240, 1330)), 2)
  // one carved vine grows up each jamb and over the arch to the keystone, its leaves to the left and the right
  each(2, s => { const m = sh => s ? F(sh, 750) : sh, way = [...rose8(10, i => [342 + (i % 2 ? 5 : -5), 1322 - i * 82]), ...rose8(9, i => pol(750, 560, 408 + (i % 2 ? -5 : 5), 184 + i * 10.6))]; ink(m(O(way)), 9)
    each(23, i => { const { p, t } = along(way, (i + .5) / 24.6), f = i % 2 ? 1 : -1, a = Math.atan2(t[1], t[0]) * 180 / Math.PI + f * 27; r('G', m(PET(...pol(p[0], p[1], 2, a), a, 0, 58, 33, .5)), 5) }) })
  // the stone columns on both sides
  each(2, s => { const m = sh => s ? F(sh, 750) : sh; bold(() => { r('M', m(Q(118, 520, 110, 730))); r('E', m(P('84,430 262,430 228,520 118,520'))); r('O', m(Q(70, 392, 206, 44))); r('Y', m(P('118,1190 228,1190 262,1256 280,1256 280,1336 66,1336 66,1256 84,1256'))) }, 4)
    ink(m(J(...rose8(9, i => O([[134, 610 + i * 70], [160, 604 + i * 70], [188, 580 + i * 70], [212, 558 + i * 70]])))), 5); ink(m(J(O('112,452 104,482 130,500 146,478 130,466'), O('234,452 242,482 216,500 200,478 216,466'), O('66,1262 172,1262 280,1262'))), 5)
    // a vase of stone fruit upon each
    bold(() => { r('Y', m(B('126,300! 220,300! 214,344 194,362! 204,390! 142,390! 152,362! 132,344'))); r('G', m(B('173,150! 208,190 228,240 220,288 196,314 150,314 126,288 118,240 138,190'))) }, 3)
    // ... an artichoke, its scales in rows round the bud
    ink(m(J(O('156,212 162,192 173,176'), O('173,176 184,192 190,212'), ...[[234, [-1, 1]], [262, [-1.8, 0, 1.8]], [290, [-1, 1]]].flatMap(([y, l]) => l.map(k => O([[173 + k * 20 - 14, y - 6], [173 + k * 20, y - 24, ], [173 + k * 20 + 14, y - 6]]))), O('152,338 173,344 194,338'))), 5) })
  // the keystone: a lion
  bold(() => r('M', P('652,18 848,18 800,204 700,204')), 4)
  bold(() => r('R', B(rose8(32, i => { const [x, y] = pol(750, 140, i % 2 ? 82 : 108, i * 11.25); return Object.assign([x, y], { corner: true }) }))), 2)
  at('ear', 0, 0, 1, 0, () => twin('O', E(692, 83, 27), 5)); at('face', 0, 0, 1, 0, () => r('Y', B('750,78 792,92 806,134 788,176 750,206 712,176 694,134 708,92'), 6))
  twinInk(E(726, 134, 7, 9), 3, true); twinInk(O('706,118 722,108 738,118'), 6); ink(P('734,156 766,156 750,174'), 4, true); ink(J(L('750,174 750,182'), O('724,178 738,190 750,182 762,190 776,178')), 5)
  // the fanlight, with a carved shell of petals
  const inner = ap(462, 576, 272, 1330); within(inner, () => { r('O', Q(440, 240, 620, 330)); each(5, i => r(i % 2 ? 'R' : 'Y', PET(750, 566, 180 + (i + .5) * 36, 84, 272, 140, .66))) }); r('B', SEC(750, 566, 0, 84, 180, 360)); ink(J(...rose8(5, i => { const a = 180 + (i + .5) * 36; return L([pol(750, 566, 110, a), pol(750, 566, 220, a)]) }), ...rose8(5, i => L([pol(750, 566, 56, 198 + i * 36), pol(750, 566, 72, 198 + i * 36)]))), 5); ink(inner, 6)
  bold(() => r('S', Q(430, 556, 640, 52)), 2); at('stud', 0, 0, 1, 0, () => each(8, i => r('Y', E(477 + i * 78, 582, 15.5), 4)))
  // the two leaves of the door
  each(2, s => { const m = sh => s ? F(sh, 750) : sh
    r('R', m(Q(442, 608, 308, 720)))
    r('O', m([['M', 476, 940], ['L', 476, 700], ['C', 476, 610, 716, 610, 716, 700], ['L', 716, 940], ['Z']])); r('O', m(Q(476, 1056, 240, 240)))
    // upper panel: an upright spray, a rose between leaves that open to both sides
    ink(m(O('596,914 596,860 596,770')), 9); for (const f of [1, -1]) { for (const [y, a, l, w] of [[918, 24, 104, 42], [872, 36, 100, 42], [826, 50, 84, 38]]) r('G', m(B([[596, y], pol(596 + f * l * .3, y - l * .1, w * .5, f > 0 ? -a - 100 : a - 80), pol(596, y, l * .8, f > 0 ? -a - 12 : 180 + a + 12), pol(596, y, l, f > 0 ? -a + 4 : 180 + a - 4), pol(596, y, l * .7, f > 0 ? -a + 18 : 180 + a - 18)].map((q, k) => k % 3 ? q : Object.assign(q, { corner: true })))), 5)
      ink(m(O([[596 + f * 30, 760], [596 + f * 66, 754], [596 + f * 78, 730]])), 6); r('Y', m(PET(596 + f * 78, 736, f > 0 ? -84 : -96, 0, 46, 34, .5)), 5) }
    r('Y', m(lobes(596, 736, 46, 46, 8, .5, -90, 0))); r('O', m(E(596, 736, 21)))
    // lower panel: a rosette in a lozenge
    r('Y', m(P('596,1072 700,1176 596,1280 492,1176'))); r('R', m(lobes(596, 1176, 40, 40, 8, .62, -90, 0))); ink(m(E(596, 1176, 9)), 3, true); ink(m(J(L('486,1066 530,1066'), L('486,1066 486,1110'), L('706,1066 662,1066'), L('706,1066 706,1110'), L('486,1286 530,1286'), L('486,1286 486,1242'), L('706,1286 662,1286'), L('706,1286 706,1242'))), 5)
    // the knocker
    bold(() => r('Y', m(E(686, 1000, 30))), 2); ink(m(E(686, 1000, 26)), 8); ink(m(E(686, 970, 9)), 4, true)
    for (const y of [1000, 1306]) if (y < 1200) { hinge(s ? 1056 : 444, y, 196, s ? -1 : 1, 8, 1.15); ink(m(J(E(470, y, 7), E(530, y, 7))), 3, true) } })
  ink(L('750,608 750,1326'), 8)
  // the steps
  bold(() => { r('E', Q(180, 1330, 1140, 62)); r('S', Q(90, 1392, 1320, 62)); r('E', Q(-20, 1454, 1540, 70)) }, 3); ink(J(L('420,1350 420,1386'), L('980,1340 980,1376'), L('640,1404 640,1440'), L('1180,1402 1180,1436'), L('300,1470 300,1500')), 4)
}),
scene('balconies', 'Old Town Balconies', () => {
  bg('Y')
  // the eaves, and corner stones down the left edge
  each(13, i => { const x = -70 + i * 124; r(i % 2 ? 'O' : 'R', [['M', x, -20], ['L', x + 124, -20], ['L', x + 124, 46], ['C', x + 124, 96, x, 96, x, 46], ['Z']]) }); r('S', Q(-20, 96, 1540, 44))
  each(11, i => r(i % 2 ? 'S' : 'E', Q(-20, 140 + i * 126, i % 2 ? 126 : 82, 126)))
  // a tall window with a stone head, two leaves with panes, and curtains
  const tall = (x, y, w, h, n) => { r('S', ARCH(x - w / 2 - 42, y - h - 42, w + 84, h + 42, .8)); r('K', ARCH(x - w / 2, y - h, w, h, .8))
    within(ARCH(x - w / 2, y - h, w, h, .8), () => { r('L', B(`${x - w / 2 - 9},${y - h - 9}! ${x - 14},${y - h - 9}! ${x - w * .2},${y - h * .62} ${x - w * .4},${y - h * .4} ${x - w * .36},${y + 9}! ${x - w / 2 - 9},${y + 9}!`)); r('L', B(`${x + w / 2 + 9},${y - h - 9}! ${x + 14},${y - h - 9}! ${x + w * .2},${y - h * .62} ${x + w * .4},${y - h * .4} ${x + w * .36},${y + 9}! ${x + w / 2 + 9},${y + 9}!`)) }); ink(ARCH(x - w / 2, y - h, w, h, .8), 6)
    ink(L([[x, y - h + 4], [x, y]]), 9); if (n) ink(J(...rose8(n, i => L([[x - w / 2 * (i ? .36 : .28), y - h * (i + 1) / (n + 1)], [x + w / 2 * (i ? .36 : .28), y - h * (i + 1) / (n + 1)]]))), 5) }
  const shutter = (x, y, w, h, n, c = 'G') => { r(c, Q(x, y, w, h)); r(c, Q(x + 18, y + 20, w - 36, h - 40)); ink(J(...rose8(n, i => L([[x + 38, y + 20 + (h - 40) * (i + 1) / (n + 1)], [x + w - 38, y + 20 + (h - 40) * (i + 1) / (n + 1)]]))), 5) }
  const gerbera = (c, x, y, q, t) => { r(c, lobes(x, y, q * .66, q * .62, 9, .95, t, .03), 5); at('eye', 0, 0, 1, 0, () => r('Y', E(x, y, q * .34), 5)) }
  // a stone bracket that ends in a scroll
  const bracket = (x, y, k) => at('bracket', x, y, k, 0, () => { bold(() => r('S', B('-34,0! 34,0! 34,50 28,96 0,122 -28,96 -34,50!')), 2); ink(J(L('-18,24 18,24'), O('0,48 0,70 0,92')), 5) })
  for (const [x, y, rows] of [[-900, 200, [[.5, 2], [0, 3], [.5, 1]]], [-900, 690, [[.5, 2], [0, 2]]], [150, 880, [[.5, 2], [0, 2]]]]) patch(x, y, rows, 68, 36, 5, 'O')
  // a vine that climbs from the street behind the great balcony and up between the windows
  const ivy = (pts, n, q) => { each(n, i => { if (n > 9 && (i < 3 || i === 4 || i === 9)) return; if (n > 9 && i === 5) return r('G', E(-900, 990, 20)); const { p, t } = along(pts, (i + .45) / n), f = i % 2 ? 1 : -1, a = Math.atan2(t[1], t[0]) * 180 / Math.PI + f * rnd(48, 82), h = q * [1, .86, 1.08, .92][i % 4], w = pol(...p, 15, a), g = (u, v) => pol(...w, h * u, a + v); r(i % 3 ? 'G' : 'M', B([w, g(.44, -66), g(.66, -40), g(1, 0), g(.66, 40), g(.44, 66)].map((e, k) => k % 3 ? e : Object.assign(e, { corner: true }))), 5); ink(L([w, g(.6, 0)]), 4) }) }
  ivy([[-900, 1520], [-890, 1440], [-900, 1345]], 1, 84)
  at('shoot', 0, 0, 1, 0, () => r('G', T([[781, 740], [786, 660], [802, 540], [800, 400], [812, 300], [800, 252]], [14, 14, 14, 14, 13, 11]), 5)); ivy([[781, 1010], [781, 900], [781, 780], [786, 660], [802, 540], [800, 400], [812, 300], [800, 252]], 10, 74)
  at('shootleaf', 801, 258, 1, 30, () => { r('M', B('0,0! -30,-22 -28,-48 0,-84! 28,-48 30,-22'), 5); ink(L('0,-8 0,-46'), 4) })
  // ---- upstairs on the left: an iron balcony with a quilt over its rail
  zoom(440, 236, .88, 412, 192, () => {
  tall(440, 760, 216, 490, 0); shutter(178, 316, 124, 440, 7); shutter(578, 316, 124, 440, 7)
  for (const x of [250, 630]) bracket(x, 806, 1.25)
  bold(() => { r('E', Q(150, 590, 580, 176)); r('S', Q(126, 762, 628, 44)) }, 4)
  each(6, i => { const x = 198.3 + i * 96.7; r('E', Q(150 + i * 96.7, 590, 96.7, 176)); r(i % 2 ? 'L' : 'R', B([[x, 622], [x + 24, 678], [x, 734], [x - 24, 678]].map((p, k) => k % 2 ? p : Object.assign(p, { corner: true })))) })
  bold(() => r('G', RR(134, 560, 612, 36, 16)), 4)
  { const quilt = B('436,556! 636,556! 640,700 634,842! 580,854 510,844 438,856! 432,700'); bold(() => r('R', quilt), 3); within(quilt, () => each(4, j => each(2, i => { const x = 426 + i * 110, y = 552 + j * 78; r(['Y', 'R', 'K', 'O'][(i + j * 3) % 4], Q(x, y, 110, 78)); if ((i + j) % 2) ink(J(L([[x + 55, y + 26], [x + 55, y + 52]]), L([[x + 42, y + 39], [x + 68, y + 39]])), 5); else ink(J(L([[x + 43, y + 29], [x + 67, y + 49]]), L([[x + 67, y + 29], [x + 43, y + 49]])), 5) }))); ink(quilt, 6) }
  ink(O('326,560 342,520 362,486'), 9); pelar('G', 190, 570, 50, 160); pelar('M', 372, 572, 48, 10); pelar('G', 278, 566, 50, -96); gerbera('R', 372, 452, 66, 12); gerbera('O', -900, 408, 62, 30); head('R', -900, 488, 40, 80) })
  // ---- upstairs on the right: a small window with its box
  zoom(1085, 176, .8, 1288, 172, () => {
  tall(1096, 500, 172, 290, 0); shutter(864, 250, 112, 262, 4); shutter(1216, 250, 112, 262, 4)
  for (const x of [1006, 1186]) bold(() => { r('S', B(`${x - 38},644! ${x + 38},644! ${x + 38},662! ${x + 22},674 ${x + 18},696 ${x},712 ${x - 18},696 ${x - 22},674 ${x - 38},662!`)) }, 2)
  bold(() => { r('S', Q(932, 616, 328, 36)) }, 4)
  bold(() => { r('R', P('958,520 1234,520 1216,616 976,616')) }, 4); ink(L('978,590 1214,590'), 4)
  ink(J(L('1034,506 1022,450'), L('1100,506 1100,450'), L('1176,506 1186,456')), 7); pelar('G', 974, 510, 58, 190); pelar('M', 1058, 516, 50, 260); pelar('G', 1142, 516, 50, -70); pelar('M', 1222, 506, 50, -10); open('R', 'Y', 1004, 416, 66, 6, 0); r('O', lobes(1100, 432, 36, 34, 9, .9, 14, .03), 5); r('Y', E(1100, 432, 14)); cup('R', 1194, 432, 66, 16) })
  // ---- the great stone balcony on the right; its glass door goes down to the floor and is seen between the balusters
  zoom(1112, 1352, 1.42, 997, 1372, () => {
  for (const x of [880, 1330]) bracket(x, 1352, .58)
  bold(() => { r('Y', Q(796, 1106, 632, 200)); r('S', Q(774, 1302, 676, 50)) }, 4)
  { const x = 1112, w = 236, y = 772; r('S', ARCH(x - w / 2 - 34, y - 34, w + 68, 360, .8)); r('G', ARCH(x - w / 2, y, w, 200, .8)); r('K', [...SEC(x, y + 96, 0, 92, 180, 360)]); ink(J(...[225, 270, 315].map(a => L([pol(x, y + 96, 26, a), pol(x, y + 96, 92, a)])), ARC(x, y + 96, 26, 180, 360)), 5)
    r('S', Q(x - w / 2, y + 96, w, 24)); for (const s of [0, 1]) { const u = x - w / 2 + s * w / 2; r('G', Q(u, y + 120, w / 2, 410)); r('K', Q(u + 24, y + 146, w / 2 - 48, 138)) } dot(x - 12, y + 296, 6); dot(x + 12, y + 296, 6) }
  each(7, i => { const x = 862 + i * 83.4; r('S', B(`${x - 24},1126! ${x + 24},1126! ${x + 24},1146! ${x + 12},1162 ${x + 28},1220 ${x + 12},1274 ${x + 24},1286! ${x + 24},1302! ${x - 24},1302! ${x - 24},1286! ${x - 12},1274 ${x - 28},1220 ${x - 12},1162 ${x - 24},1146!`)); ink(J(L([[x - 24, 1146], [x + 24, 1146]]), L([[x - 24, 1286], [x + 24, 1286]])), 4) })
  ink(L('774,1304 1450,1304'), 6); bold(() => r('S', Q(778, 1084, 668, 44)), 4)
  // two flower boxes hang from the coping on iron straps: lavender in one, geraniums in the other
  each(3, i => at('lav', [838, 926, 874][i], 1070, 1, [-13, 0, -2][i], () => { if (i === 1) return; const h = [114, 104, 142][i]; ink(L([[0, 0], [0, -h + 90]]), 7); r('L', B([[0, -h - 26], [22, -h + 4], [30, -h + 44], [22, -h + 84], [0, -h + 98], [-22, -h + 84], [-30, -h + 44], [-22, -h + 4]].map((p, k) => k ? p : Object.assign(p, { corner: true }))), 5); ink(J(...[14, 42, 70].map(v => O([[-15, -h + v - 6], [0, -h + v + 6], [15, -h + v - 6]]))), 4) }))
  each(6, i => r(i % 2 ? 'M' : 'G', PET([818, 930, 846, 914, 872, 896][i], 1078, [-128, -76, -112, -80, -98, -88][i], 0, [84, 84, 92, 92, 84, 84][i], 30, .5), 5))
  // a small orange tree in the other, with geranium leaves at its foot
  at('trunk', 0, 0, 1, 0, () => r('B', P('1316,1074 1320,950 1342,950 1346,1074'), 5))
  pelar('G', 1248, 1046, 46, 190); pelar('M', 1410, 1046, 46, -10); pelar('M', 1300, 1044, 46, -110); pelar('G', 1356, 1046, 46, -70); r('G', lobes(1331, 914, 74, 64, 11, .34, 8, .05), 6); r('O', E(1292, 896, 18), 5)
  at('orange', 0, 0, 1, 0, () => { for (const [x, y] of [[1352, 876], [1332, 942], [1380, 928]]) r('O', E(x, y, 18), 5) }); ink(J(O('1312,862 1320,852 1330,862'), O('1282,938 1290,946 1300,940'), O('1326,908 1336,900 1344,910')), 4); head('R', -900, 990, 40, 80)
  for (const x of [882, 1330]) { bold(() => r('O', P([[x - 98, 1072], [x + 98, 1072], [x + 84, 1162], [x - 84, 1162]])), 4); at('strap', 0, 0, 1, 0, () => bold(() => { for (const u of [-52, 52]) r('E', B([[x + u - 12, 1168, 1], [x + u - 12, 1068], [x + u, 1058], [x + u + 12, 1068], [x + u + 12, 1168, 1]].map(([a, b, k]) => Object.assign([a, b], { corner: !!k })))) }, 2)); ink(J(...[-52, 52].flatMap(u => [E(x + u, 1092, 3), E(x + u, 1144, 3)])), 5) } })
  // a climbing rose: its stem comes out of the left box, follows the door post and lies down on the arch
  at('garland', 0, 0, 1, 0, () => { const bow = t => [781 * ((1 - t) ** 3 + 3 * (1 - t) ** 2 * t) + 1213 * (3 * (1 - t) * t * t + t ** 3), 673 * ((1 - t) ** 3 + t ** 3) + 441 * 3 * (1 - t) * t], W = [[781, 970], [781, 870], [781, 770], [781, 673], bow(.14), bow(.28), bow(.42), bow(.56), bow(.69)], place = t => { const { p, t: d } = along(W, t); return [p, Math.atan2(d[1], d[0]) * 180 / Math.PI] }
    at('stem', 0, 0, 1, 0, () => r('G', T([[781, 973], ...W.slice(1)], W.map((_, i) => i > 6 ? 12 : 14), 0, 1, false), 5))
    each(9, i => { const [p, a] = place([.05, .17, .3, .41, .52, .63, .74, .85, .97][i]), v = a + (i === 8 ? 12 : i % 2 ? 52 : -56), q = [70, 78, 82, 74, 82, 74, 80, 72, 78][i]; if (!i) return r('G', E(-900, 990, 20)); const u0 = pol(...p, i === 8 ? 4 : 13, v); r(i % 2 ? 'M' : 'G', B([u0, pol(...pol(...p, q * .4, v), 25, v - 90), pol(...pol(...p, q * .7, v), 21, v - 90), pol(...p, q, v), pol(...pol(...p, q * .7, v), 21, v + 90), pol(...pol(...p, q * .4, v), 25, v + 90)].map((e, k) => k % 3 ? e : Object.assign(e, { corner: true }))), 5); ink(L([pol(...p, 18, v), pol(...p, q * .46, v)]), 4) })
    // open roses with their hearts rolled up, and buds between them
    each(9, i => { const [p, a] = place([.11, .235, .36, .47, .58, .69, .8, .91, 0][i]), big = i % 2 === 0, c = ['R', 'O', 'R', 'P', 'R', 'O', 'R', 'P', 'R'][i]
      if (i === 8 || !i) return r(c, E(-900, 990, 20)); if (big) { r(c, lobes(...p, 35, 34, 6, .42, i * 23, .05), 5); ink(O([[2, 2], [-4, 3], [-5, -3], [1, -7], [8, -2], [7, 6], [1, 9]].map(([u, v]) => [p[0] + u, p[1] + v])), 4) } else { const v = a - 78, e = pol(...p, 22, v); ink(L([p, e]), 7); const g = (u, w) => pol(...pol(...e, u, v), w, v + 90); r(c, B([g(0, 0), g(14, 21), g(38, 20), g(62, 0), g(38, -20), g(14, -21)].map((e, k) => k % 3 ? e : Object.assign(e, { corner: true }))), 5); ink(P([g(-6, 0), g(2, 13), g(16, 19), g(8, 6), g(14, 0), g(8, -6), g(16, -19), g(2, -13)]), 3, true) } }) })
  // where the plaster has come off, bricks; and cracks in it
  patch(800, 1394, [[.5, 3], [0, 4], [.5, 4]], 78, 38, 5, 'O')
  ink(J(L('880,220 902,250 890,282 916,312'), L('902,250 930,244'), L('520,1420 540,1442 530,1470')), 4)
  // ---- the street door and the lamp beside it
  zoom(400, 1534, .8, 312, 1534, () => {
  r('S', ARCH(180, 994, 440, 540, .8));
  r('G', ARCH(222, 1036, 356, 500, .8)); r('K', [...SEC(400, 1200, 60, 146, 180, 360)]); ink(J(...[216, 252, 288, 324].map(a => L([pol(400, 1200, 60, a), pol(400, 1200, 146, a)]))), 5); r('O', SEC(400, 1200, 0, 60, 180, 360)); r('S', Q(222, 1198, 356, 44))
  at('leaf', 0, 0, 1, 0, () => { for (const x of [222, 400]) r('G', Q(x, 1242, 178, 300)) })
  for (const x of [250, 418]) { r('M', Q(x, 1292, 132, 100)); r('M', Q(x, 1424, 132, 120)) } ink(L('400,1242 400,1520'), 7); ink(J(E(424, 1408, 6), E(376, 1408, 6)), 5, true) })
  // the lantern hangs by a ring from the end of an iron swan neck on a plate in the wall
  zoom(628, 1000, 1, 352, 806, () => {
  bold(() => r('E', RR(628, 1000, 36, 78, 9)), 3); ink(O('660,1052 682,1040 682,1000 696,980 712,992 712,1022'), 10); ink(E(712, 1036, 12), 6)
  at('lamp', 712, 1108, .62, 0, () => { bold(() => { r('E', P('-22,-96 22,-96 66,-4 -66,-4')); r('S', P('-52,-4 52,-4 38,116 -38,116')); r('E', RR(-54, 108, 108, 52, 10)) }, 3); ink(L('0,20 0,88'), 5) }) })
}),
scene('tudorhouse', 'Half-timbered Inn', () => {
  bg('K'); pen(4, () => { r('S', lobes(84, 170, 170, 54, 9, .5)); r('S', lobes(1400, 190, 150, 48, 8, .5)) })
  pen(5, () => { land('M', '-20,1010 260,900 620,980 1000,900 1300,960 1520,890'); crown('G', 90, 990, 190, 270, 0, 7, 28); crown('G', 1410, 1000, 240, 270, 0, 6, 28) })
  r('M', Q(-20, 1190, 1540, 330))
  // chimney, behind the ridge
  bold(() => { r('O', Q(1010, 190, 130, 330)); r('S', Q(990, 170, 170, 40)); r('R', P('1024,170 1032,116 1072,116 1080,170')); r('R', P('1086,170 1092,130 1122,130 1128,170')) }, 4)
  for (let j = 0; j < 7; j++) ink(J(L([[1010, 246 + j * 36], [1140, 246 + j * 36]]), L([[j % 2 ? 1096 : 1054, 210 + j * 36], [j % 2 ? 1096 : 1054, 246 + j * 36]])), 4)
  // the long wing to the right: its wall, frame, door and window
  bold(() => { r('S', Q(640, 760, 620, 470)); r('E', Q(640, 1138, 620, 96)) }, 5)
  ink(J(L('640,1189 1260,1189'), ...[1010, 1130].map(x => L([[x, 1140], [x, 1189]])), ...[964, 1074, 1184].map(x => L([[x, 1189], [x, 1234]]))), 5)
  // a braced field: one timber from corner to corner, falling to the right or to the left (the other is out of sight)
  const X = (x, y, w, h, q = 30, f = 1) => within(Q(x, y, w, h), () => { const o = s => s === f ? 0 : -3000; r('B', beam(o(1) + x - 20, y - 20 * h / w, o(1) + x + w + 20, y + h + 20 * h / w, q)); r('B', beam(o(-1) + x + w + 20, y - 20 * h / w, o(-1) + x - 20, y + h + 20 * h / w, q)) })
  X(1130, 806, 94, 160, 32); within(Q(1130, 1000, 94, 122), () => r('B', beam(1240, 976, 1114, 1146, 30)))
  r('B', Q(1130, 966, 94, 34)); for (const [x, w] of [[660, 30], [892, 36], [1094, 36], [1224, 36]]) r('B', Q(x, 800, w, 322))
  r('B', Q(640, 1110, 620, 32))
  r('B', ARCH(690, 872, 200, 362, .7)); r('G', ARCH(716, 898, 148, 336, .7)); ink(J(...[765, 815].flatMap(x => [L([[x, 930], [x, 976]]), ...(x < 800 ? [L([[x, 1046], [x, 1126]])] : []), L([[x, 1192], [x, 1212]])])), 5); hinge(722, 1010, 96, 1, 8, .9); hinge(722, 1160, 96, 1, 8, .9); r('Y', E(828, 1086, 20)); r('S', Q(676, 1226, 228, 36))
  const lattice = (x, y, w, h, c = 'Y', c2 = 'K') => { const u = w / 2, v = h / 2, k = 2 - 15 / (u * v / (u + v + Math.hypot(u, v))); r(c, Q(x, y, w, h)); within(Q(x, y, w, h), () => r(c2, P([[x + u, y + v - k * v], [x + u + k * u, y + v], [x + u, y + v + k * v], [x + u - k * u, y + v]]))) }
  r('O', Q(934, 862, 154, 206)); lattice(952, 880, 118, 168, 'Y', 'K', 59)
  // its roof
  const roof = P('600,420 1210,420 1330,790 600,790')
  bold(() => r('R', roof), 5)
  within(roof, () => each(6, j => each(12, i => { const y = 762 - (5 - j) * 66, end = 1210 + (y - 455) * 120 / 370 - 44, u = 617 + i * 70 - (j % 2) * 35, x = u > end ? 3000 : u, w = u + 70 > end ? 170 : 70, q = w > 70 ? 0 : 34; r((i + j) % 3 ? 'R' : 'O', [['M', x, y - 70], ['L', x + w, y - 70], ['L', x + w, y + 26 - q], ['C', x + w, y + 26, x, y + 26, x, y - 8], ['Z']]) })))
  ink(roof, 6); bold(() => { r('B', Q(600, 780, 742, 32)); r('O', RR(596, 402, 632, 34, 14)) }, 3)
  // the gabled house in front: a stone foot, the upper floor on its joists, the gable over that
  bold(() => {
    r('S', Q(150, 860, 480, 380)); r('E', Q(150, 1150, 480, 94))
    r('S', Q(104, 560, 572, 270)); r('S', P('104,570 390,190 676,570'))
  }, 5)
  ink(J(L('150,1197 630,1197'), ...[230, 390, 520].map(x => L([[x, 1152], [x, 1197]])), ...[300, 456, 560].map(x => L([[x, 1197], [x, 1242]]))), 5)
  for (const [x, w] of [[154, 36], [590, 36]]) r('B', Q(x, 860, w, 290))
  each(7, i => r('B', Q(122 + i * 80, 862, 48, 42)))
  r('O', Q(228, 926, 324, 196)); each(3, i => lattice(246 + i * 98, 944, 92, 160, i % 2 ? 'K' : 'Y', i % 2 ? 'Y' : 'K', 46))
  bold(() => r('B', Q(88, 824, 604, 40)), 4); bold(() => r('B', Q(88, 552, 604, 36)), 3)
  for (const x of [104, 230, 516, 642]) r('B', Q(x, 588, 34, 236)); X(138, 588, 92, 236, 32, -1); X(550, 588, 92, 236, 32)
  r('O', Q(276, 602, 228, 222)); each(2, i => r(i ? 'Y' : 'K', Q(292 + i * 102, 618, 94, 190)))
  // the gable: post, collar and two curved braces
  within(P('104,570 390,190 676,570'), () => { r('B', beam(200, 580, 312, 430, 32)); r('B', beam(580, 580, 468, 430, 32)); r('B', Q(373, 180, 34, 380)); r('B', Q(180, 420, 420, 32)); })
  bold(() => { r('B', P('390,112 750,596 700,628 390,206 80,628 30,596')); r('Y', P('390,60 412,118 390,150 368,118')) }, 4)
  each(6, i => { const t = (i + .7) / 6.8; ink(J(E(390 + 332 * t, 160 + 448 * t, 9), E(390 - 332 * t, 160 + 448 * t, 9)), 4) })
  // the box under the upper window
  bold(() => r('O', P('252,836 528,836 510,908 270,908')), 3); ink(J(O('340,836 334,790 320,730'), O('404,836 406,800 399,772'), O('440,836 462,810 480,770')), 7)
  // a geranium leaf: five scalloped lobes round a notch, where the stalk comes in and the veins set out (a: the way to the tip)
  const gera = (c, x, y, q, a) => { const v = i => a - 145 + i * 58, foot = pol(x, y, q * .34, a + 180)
    r(c, [['M', ...foot], ['C', ...pol(x, y, q * .7, a + 190), ...pol(x, y, q * .9, a - 168), ...pol(x, y, q * .84, v(0))], ...rose8(5, i => ['C', ...pol(x, y, q * 1.22, v(i) + 8), ...pol(x, y, q * 1.22, v(i + 1) - 8), ...pol(x, y, q * .84, v(i + 1))]), ['C', ...pol(x, y, q * .9, a + 168), ...pol(x, y, q * .7, a + 170), ...foot], ['Z']], 5)
    ink(J(...[-62, 0, 62].map(d => L([foot, pol(x, y, q * (d ? .5 : .56), a + d)]))), 4) }
  gera('M', 288, 836, 52, -152); gera('M', 492, 838, 52, -28); gera('G', 390, 842, 60, -90); open('R', 'Y', 318, 706, 56, 6, 10); open('P', 'Y', 484, 742, 52, 7, 0)
  at('bud', 393, 782, 1.16, -2, () => { r('R', B('0,-58! 18,-38 18,-14 0,0 -18,-14 -18,-38')); ink(B('0,6! -16,-4 -20,-20! -8,-12 0,-24! 8,-12 20,-20! 16,-4'), 3, true) })
  // the sign on its iron arm, let into the corner post
  bold(() => { r('E', Q(1270, 846, 190, 38)); r('E', E(1462, 865, 27)); r('E', RR(1244, 824, 42, 84, 10)) }, 2)
  ink(J(L('1328,886 1328,924'), L('1424,886 1424,924')), 8); bold(() => r('Y', RR(1290, 920, 172, 178, 26)), 4); 
  at('mughandle', 0, 0, 1, 0, () => r('O', T('1370,1000 1412,994 1424,1020 1412,1048 1370,1044', [15, 15, 15], 0, 1, false)))
  r('O', P('1310,980 1382,980 1377,1072 1315,1072')); r('S', B('1302,984! 1296,960 1316,944 1336,954 1354,938 1376,950 1394,964 1390,984!'))
  // the lane, its stones, barrels and a bench
  r('Y', B('680,1262! 900,1262! 930,1340 1060,1520! 470,1520! 640,1350'))
  ink(J(O('706,1300 740,1286 780,1300'), O('810,1322 850,1310 884,1326'), O('640,1398 690,1380 740,1398'), O('800,1410 860,1396 920,1412'), O('560,1480 620,1462 680,1482'), O('770,1490 840,1472 910,1492')), 5)
  const barrel = (x, y, k) => at('barrel', x, y, k, 0, () => { const o = B('-74,0! -104,-116 -74,-232! 74,-232! 104,-116 74,0! 0,18'), mid = B('-28,-250! -38,-116 -28,30! 28,30! 38,-116 28,-250!'); bold(() => r('O', o), 4); within(o, () => { r('S', mid); r('B', B('-120,-250! 120,-250! 120,-186! 0,-160 -120,-186!')); r('B', B('-120,-62! 0,-36 120,-62! 120,40! -120,40!')) }); ink(o, 6); r('S', E(0, -232, 75, 22)) })
  barrel(150, 1330, .92); barrel(330, 1410, 1.06)
  bold(() => { for (const x of [990, 1220]) r('B', P([[x, 1290], [x + 36, 1290], [x + 44, 1392], [x - 8, 1392]])); r('O', Q(950, 1256, 350, 40)) }, 4); ink(L('990,1276 1200,1276'), 4)
}),
scene('domeinterior', 'Beneath the Dome', () => {
  // Looking straight up, from the very middle: what lies higher draws together.
  const F1 = 1060, at0 = (a, rho, z) => { const v = a * Math.PI / 180; return [750 + F1 * rho * Math.cos(v) / z, 750 + F1 * rho * Math.sin(v) / z] }
  const N = 12, Z0 = 1.62, Z1 = 2.2, dome = (a, h) => at0(a, Math.cos(h * Math.PI / 180), Z1 + Math.sin(h * Math.PI / 180)), drumw = (a, h) => at0(a, 1, Z0 + (Z1 - Z0) * h)
  const disc = (c, f, h, w) => r(c, B(Array.from({ length: 24 }, (_, i) => f(i * 15, h))), w)
  bg('L')
  // the corners: a round picture in each, held by leaves
  each(4, i => { const [x, y] = [[128, 128], [1372, 128], [1372, 1372], [128, 1372]][i], a = 45 + i * 90
    // two sprigs, tied where the picture is nearest to the dome, run out along the edges of the page
    const fx = i === 1 || i === 2, fy = i > 1, g = (s, u, v) => { const [p, q] = s ? [v, u] : [u, v]; return [fx ? 1500 - p : p, fy ? 1500 - q : q] }
    for (const s of [0, 1]) { ink(O([[222, 222], [272, 184], [312, 132], [362, 82], [424, 52]].map(([u, v]) => g(s, u, v))), 8)
      for (const [u, v, t, l] of [[286, 168, 16, 88], [306, 140, -112, 84], [350, 92, 20, 86], [410, 56, -4, 84]]) { const e = pol(u, v, l, t), [p, q] = [g(s, u, v), g(s, ...e)], w = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; r(l > 85 ? 'G' : 'M', PET(p[0], p[1], w, 0, l, l * .62, .45), 5); ink(L([p, pol(...p, l * .3, w)]), 4) } }
    // a shell of stone fills the corner, its hinge in the angle of the page (what it replaces is out of sight and keeps the count)
    zoom(0, 0, 1, -4000, 0, () => {
    bold(() => { r('Y', E(x, y, 112)); r('U', E(x, y, 82)) }, 3)
      if (i === 0) { r('O', STAR(x, y, 80, 11, .62)); ink(J(O([[x - 26, y - 8], [x - 18, y - 16], [x - 10, y - 8]]), O([[x + 10, y - 8], [x + 18, y - 16], [x + 26, y - 8]]), O([[x - 18, y + 14], [x, y + 24], [x + 18, y + 14]])), 5) }
      if (i === 1) { r('Y', [['M', x + 26, y - 58], ['C', x - 78, y - 70, x - 78, y + 70, x + 26, y + 58], ['C', x - 26, y + 30, x - 26, y - 30, x + 26, y - 58], ['Z']]); at('star', 0, 0, 1, 0, () => r('Y', STAR(x + 32, y, 32, 5, .56), 5)) }
      if (i === 2) r('Y', STAR(x, y, 74, 5, .46))
      if (i === 3) { r('O', lobes(x, y, 44, 44, 8, 1.05, 0, 0)); r('Y', E(x, y, 24)) }
    })
    at('shell', 0, 0, 1, 0, () => bold(() => { each(5, k => { const p = (q, t) => g(0, ...pol(0, 0, q, k * 18 + t)); r(k % 2 ? 'O' : 'Y', [['M', ...p(50, 0)], ['L', ...p(196, 0)], ['C', ...p(238, 2), ...p(238, 16), ...p(196, 18)], ['L', ...p(50, 18)], ['Z']]); ink(L([p(92, 9), p(178, 9)]), 5) }); r('R', B(rose8(7, k => g(0, ...pol(0, 0, 62, k * 15))).concat([g(0, -20, 62), g(0, -20, -20), g(0, 62, -20)]).map((q, k) => k < 7 ? q : Object.assign(q, { corner: true })))) }, 3))
    r('R', E(...g(0, 226, 226), 17), 6)
  })
  // the drum with its windows, seen from below
  bold(() => { disc('S', drumw, -.17); }, 4); disc('O', drumw, 0); ink(J(...Array.from({ length: 60 }, (_, i) => L([drumw(i * 6, -.13), drumw(i * 6, -.05)]))), 5)
  disc('S', drumw, .1)
  each(N, i => { const a = i * 30, m = (x, y) => drumw(a + x, y); on(m, () => { const w0 = [['M', -9.5, .2], ['L', -9.5, .66], ['C', -9.5, .82, -5, .9, 0, .9], ['C', 5, .9, 9.5, .82, 9.5, .66], ['L', 9.5, .2], ['Z']]; A('Y', w0); cut(w0, () => I(J(L('.07,.03 .06,1.1'), L('-12,.527 12,.533')), 6)); I(w0, 6)
    // a pilaster on the pier to its right, with foot, flutes and capital
    A('U', P('11.4,.1 18.6,.1 18.6,.24 17.4,.27 17.4,.76 18.8,.8 18.8,.9 11.2,.9 11.2,.8 12.6,.76 12.6,.27 11.4,.24')); I(L('15,.36 15,.68'), 5) }) })
  // the shell of the dome: ribs left standing between sunk panels, smaller and smaller
  bold(() => disc('O', drumw, 1), 2); disc('E', dome, 2); disc('S', dome, 6)
  const H = [[10, 31], [35, 52], [55, 61.5]]
  H.forEach(([h0, h1], j) => each(N, i => { const a = i * 30 + 15, q = 11.4, m = (x, y) => dome(a + x, h0 + (h1 - h0) * y); on(m, () => { A(['K', 'M', 'K'][j], [['M', -q, 0], ['C', -q / 3, 0, q / 3, 0, q, 0], ['L', q, 1], ['C', q / 3, 1, -q / 3, 1, -q, 1], ['Z']], 5); if (j < 2) { const e = j ? 4.9 : 6.6, lo = j ? .4 : .42, hi = j ? .8 : .84; if (!j) r('O', E(...m(0, .63), 15), 5); at('field', 0, 0, 1, 0, () => A(j ? 'L' : 'Y', [['M', -e, lo], ['C', -e / 3, lo, e / 3, lo, e, lo], ['L', e, hi], ['C', e / 3, hi, -e / 3, hi, -e, hi], ['Z']], 5)); I(J(...[-1, 1].flatMap(s => [[0, lo], [1, hi]].map(([u, v]) => L([.12, .8].map(t => [s * (q + (e - q) * t), u + (v - u) * t]))))), 4); } }) }))
  // the eye of the dome, open to the sky
  bold(() => disc('Y', dome, 64), 3); at('lantern', 0, 0, 1, 0, () => each(12, i => { const f = (h, t) => dome(i * 30 + t, h); r(i % 2 ? 'Y' : 'M', P([0, 6, 12, 18, 24, 30].map(t => f(64, t)).concat([30, 20, 10, 0].map(t => f(73, t)))), 5) })); disc('U', dome, 73); const [x, y] = dome(0, 71).map((q, i) => (q + dome(180, 71)[i]) / 2); r('Y', STAR(x, y, 74, 8, .5))
}),
scene('coveredbridge', 'Covered Bridge', () => {
  const c = camera(-520, 160, -620, 25, 1700, 664, 640), Z = 1250, X = 130, H = 235, TP = 350
  bg('K'); pen(4, () => { r('M', lobes(800, 110, 190, 54, 9, .5)); r('M', B('-20,560! 160,420 400,500 640,380 900,480 1200,360 1520,470! 1520,900! -20,900!')) })
  pen(5, () => { crown('O', 60, 520, 170, 170, 0, 5); crown('R', 300, 560, 150, 140, 0, 4); crown('Y', 510, 470, 140, 150, 0, 4); crown('G', 160, 690, 200, 120, 0, 4); crown('O', 1440, 520, 150, 220, 0, 5) })
  // banks and the stream that runs under the bridge
  r('G', B('-20,770! 200,740 420,770 700,760 1000,800 1520,760! 1520,1520! -20,1520!'))
  r('U', P('340,860 940,860 940,1600 100,1600 200,1300 340,1090')); r('G', P('340,840 640,840 640,1010 540,990 440,960 340,936'))
  r('B', B('-20,960! 361,960! 368,1088! 340,1150 276,1230 232,1340 214,1440 212,1540! -20,1540!')); r('G', B('-20,930! 150,950 285,950! 352,1050! 316,1130 246,1210 198,1320 178,1430 176,1540! -20,1540!'))
  // two abutments of squared stone that stand in the banks
  S3(c, 'E', [[-X - 20, -190, 1280], [-X - 20, -190, 770], [-X - 20, 0, 770], [-X - 20, 0, 1280]]); on(side(c, -X - 20), () => { for (const y of [76, 134]) I(L([[770, y], [1280, y]]), 5); I(J(L([[930, 0], [930, 76]]), L([[1110, 0], [1110, 76]]), L([[1020, 76], [1020, 134]]), L([[920, 134], [920, 190]]), L([[1110, 134], [1110, 190]])), 5) })
  bold(() => { S3(c, 'E', [[-X - 30, -210, 330], [-X - 30, -210, -40], [-X - 30, -18, -40], [-X - 30, -18, 330]]) }, 2); on(side(c, -X - 30), () => { for (let j = 0; j < 4; j++) { if (j) I(L([[-40, 30 + j * 45], [330, 30 + j * 45]]), 5); for (let i = 0; i < 4; i++) { const u = 40 + i * 84 + j % 2 * 42; if (u < 320) I(L([[u, j ? 30 + j * 45 : 16], [u, 75 + j * 45]]), 5) } } })
  // the house of the bridge: floor beam, open truss under the eaves, board walls, roof
  bold(() => {
    S3(c, 'B', [[-X - 12, -30, Z], [-X - 12, -30, -18], [-X - 12, 12, -18], [-X - 12, 12, Z]])
    S3(c, 'R', [[-X, 12, Z], [-X, 12, 0], [-X, H, 0], [-X, H, Z]])
  }, 3)
  on(side(c, -X), () => { const s = []; for (let z = 30, n = 0; z < Z - 40; z += 34 + z * .075, n++) { const q = n % 3; s.push(L([[z, -22 - q * 8], [z, -120 + q * 6]])) } I(J(...s), 4)
    for (const z of [70, 300, 530, 800]) { if (z > 700) { map = null; r('Y', Q(-900, 0, 50, 50)); map = side(c, -X) } else { A('Y', Q(z, -H + 34, 170, 66)); I(L([[z + 85, -H + 34], [z + 85, -H + 100]]), 7); I(L([[z - 8, -H + 106], [z + 178, -H + 106]]), 7) } } })
  // the front: a gable of boards round the opening
  bold(() => {
    r('B', P([c(-X, 0, 0), c(X, 0, 0), c(X, H, 0), c(0, TP - 10, 0), c(-X, H, 0)]))
  }, 3)
  on(front(c, 0), () => { A('R', J(P([[-X, 0], [-X, -H], [0, -TP + 10], [X, -H], [X, 0], [98, 0], [98, -140], [62, -192], [-62, -192], [-98, -140], [-98, 0]]))); const inside = P([[-98, 0], [-98, -140], [-62, -192], [62, -192], [98, -140], [98, 0]])
    const keep = map; cut(inside, () => { map = null; S3(c, 'O', [[-X + 6, 0, 0], [X - 6, 0, 0], [X - 6, 0, Z], [-X + 6, 0, Z]]); S3(c, 'B', [[X - 6, 0, 0], [X - 6, 0, Z], [X - 6, 210, Z], [X - 6, 210, 0]]); S3(c, 'E', [[-X, 210, 0], [X, 210, 0], [X, 210, Z], [-X, 210, Z]]); for (const z of [130, 300, 520, 800]) { L3(c, [[X - 6, 0, z], [X - 6, 210, z]], 7); L3(c, [[-X, 206, z], [X - 6, 206, z]], 6) } for (const z of [0, 130, 300, 520]) { const e = { 0: 130, 130: 300, 300: 520, 520: 800 }[z]; L3(c, [[X - 6, 6, z], [X - 6, 200, e]], 5) } S3(c, 'Y', [[-X + 6, 0, Z], [X - 6, 0, Z], [X - 6, 200, Z], [-X + 6, 200, Z]]); for (const z of [60, 180, 380]) L3(c, [[z > 100 ? -62 : -78, 0, z], [z > 300 ? 62 : 84, 0, z]], 4); map = keep })
    I(inside, 8); const s = []; for (const x of [-114, -74, -20, 20, 74, 114]) { const top = -H - (TP - 10 - H) * (1 - Math.abs(x) / X); if (Math.abs(x) > 99) s.push(L([[x, -18], [x, -90]]), L([[x, -140], [x, top + 26]])); else s.push(L([[x, top + 20], [x, Math.abs(x) < 50 ? -280 : -212]])) } I(J(...s), 4)
    A('Y', RR(-46, -262, 92, 40, 8)); I(J(L('-30,-246 -4,-246'), L('6,-246 30,-246'), L('-22,-234 22,-234')), 4) })
  bold(() => { S3(c, 'E', [[-X - 46, H - 26, Z], [-X - 46, H - 26, -46], [0, TP, -46], [0, TP, Z]]) }, 3)
  { const m = (u, v) => c(-X - 46 + (X + 46) * v, H - 26 + (TP - H + 26) * v, u); on(m, () => { const s = [], z = [-46]; while (z.at(-1) < Z - 150) z.push(z.at(-1) + 70 + (z.at(-1) + 46) * .2); for (let k = 0; k < 4; k++) { if (k) s.push(L([[-46, k / 4], [Z, k / 4]])); z.filter(q => q < 520).forEach((q, i) => { const u = k % 2 ? i + 1 < z.length ? (q + z[i + 1]) / 2 : 0 : i ? q : 0; if (u) s.push(L([[u, k / 4 + .07], [u, (k + 1) / 4 - .07]])) }) } I(J(...s), 4) }) }
  S3(c, 'B', [[0, TP - 38, -46], [X + 20, H - 26, -46], [X, H - 26, 0], [X, H, 0], [0, TP - 10, 0]], 5)
  bold(() => S3(c, 'S', [[-X - 46, H - 26, -46], [0, TP, -46], [X + 46, H - 26, -46], [X + 18, H - 26, -46], [0, TP - 40, -46], [-X - 18, H - 26, -46]]), 2)
  // the road comes up to it between rails and stones
  // the abutment rises behind the threshold to the height of the road, which leaves it level and is held by a grassy bank
  S3(c, 'S', [[-X - 30, 0, -40], [-X - 14, 0, -4], [-X, 0, 0], [X + 24, 0, 0], [X + 24, 0, -200], [-X - 30, 0, -400]]); for (const x of [-60, 44]) L3(c, [[x, 0, -40], [x, 0, -330]], 5)
  // a flat sill where the road meets the floor
  S3(c, 'B', [[-X, 0, -2], [X, 0, -2], [X + 4, 0, -38], [-X - 4, 0, -38]], 6)
  // the earth of the bank lies against the end of the wall and carries the edge of the road
  { const p = (x, y, z) => c(x, y, z), e = [p(-X - 30, 0, -40), p(-X - 30, 0, -140), p(-X - 30, 0, -250), p(-X - 30, 0, -390)], w = [p(-X - 30, -90, 10), p(-X - 30, -190, 90)]; bold(() => r('G', [...L([w[1], w[0], ...e, [1540, 1540], [690, 1540]]), ['Z']]), 2) }
  const post = (x, y, k) => r('B', P([[x - 20 * k, y + 74 * k], [x - 20 * k, y - 84 * k], [x, y - 100 * k], [x + 20 * k, y - 84 * k], [x + 20 * k, y + 74 * k]]))
  for (const [a, b, d] of [[[1388, 900, .8], [1456, 912, .94], [1540, 928, 1.1]]]) { for (const t of [-46, 14]) ink(L([a, b, d].map(([x, y, k]) => [x, y + t * k])), 13); bold(() => { post(...a); post(...b); post(...d) }, 2) }
  bold(() => { shrub('Y', 1012, 1372, 92, 112, 6, 10); shrub('M', 916, 1452, 116, 128, 7, -8); shrub('O', 1092, 1478, 128, 116, 7, 12) }, 2); bumps([[1010, 1310], [896, 1376], [946, 1416, -1], [1072, 1412], [1130, 1440, -1]], 20)
  for (const [x, y, k] of [[1200, 1262, .9], [1300, 1400, 1.2], [1440, 1330, 1], [1090, 1226, .8]]) ink(J(O([[x - 34 * k, y - 18 * k], [x - 22 * k, y - 26 * k], [x - 8 * k, y]]), O([[x - 14 * k, y - 46 * k], [x - 6 * k, y - 28 * k], [x, y]]), O([[x + 18 * k, y - 50 * k], [x + 12 * k, y - 26 * k], [x + 8 * k, y]]), O([[x + 44 * k, y - 20 * k], [x + 30 * k, y - 24 * k], [x + 16 * k, y]])), 5)
  bold(() => shrub('M', 1440, 1530, 140, 120, 7), 2); bumps([[1400, 1462], [1470, 1476, -1]], 20)
  // water, stones, a tree in front with leaves coming down
  ink(J(...rose8(10, i => { return O(['420,1000 412,1070 384,1140', '462,1010 462,1100 432,1190 386,1270', '506,1040 508,1130 482,1220', '-900,1190 -904,1262 -908,1310', '462,1260 412,1340 384,1430', '330,1380 308,1440 304,1500', '520,1310 480,1390 460,1480', '590,1350 548,1420 530,1500', '272,1400 262,1460 262,1500', '392,1440 382,1490 384,1510'][i]) })), 5)
  const rock1 = (x, y, w, c1) => { const p = q => q.map(([a, b]) => [x + a * w, y + b * w]); r(c1, B(p([[-.5, 0], [-.46, -.26], [-.3, -.48], [-.02, -.6], [.26, -.5], [.46, -.24], [.5, .02], [.2, .1], [-.26, .1]]).map(q => Object.assign(q, { corner: true })))); ink(J(L(p([[-.42, -.22], [-.12, -.3], [.02, -.54]])), L(p([[-.12, -.3], [.02, -.02], [-.02, .06]])), L(p([[.02, -.02], [.34, -.14]]))), 5) }
  bold(() => { rock1(318, 1176, 96, 'E'); rock1(246, 1290, 124, 'E'); rock1(670, 1420, 110, 'E'); rock1(740, 1486, 150, 'E'); rock1(612, 1500, 130, 'E') }, 2)
  bold(() => { r('B', B('-20,1520! -20,700! 60,300! 130,300! 70,760 60,1100 80,1380 150,1520!')); r('B', B('60,640! 150,560 250,430! 290,450! 190,590 74,730!')) }, 3); ink(J(O('10,900 16,1140 30,1400'), O('36,1160 46,1330 80,1470'), O('30,560 26,680 14,800')), 4)
  bold(() => { crown('Y', 330, 330, 180, 130, 0, 4); crown('R', 60, 300, 190, 150, 0, 4); crown('O', 210, 130, 230, 150, 0, 6) }, 3)
  const lf = (x, y, q, a, col) => at('leaf', x, y, q / 100, a, () => { r(col, P([[0, -100], [18, -66], [36, -76], [28, -26], [36, -22], [58, -46], [64, -32], [90, -36], [80, -10], [88, 0], [44, 34], [48, 48], [6, 42], [-6, 42], [-48, 48], [-44, 34], [-88, 0], [-80, -10], [-90, -36], [-64, -32], [-58, -46], [-36, -22], [-28, -26], [-36, -76], [-18, -66]])); ink(O('0,42 4,80 16,112'), 7) })
  // a twig of the next tree hangs into the sky in front
  bold(() => r('B', B('1520,20! 1430,46 1360,46 1284,66! 1362,72 1434,76 1520,62!')), 2)
  for (const [x, y, q, a, k] of [[1292, 66, 72, 186, 'R'], [1438, 68, 78, 172, 'O']]) { const t = a * Math.PI / 180, u = .16 * q, v = 1.12 * q; lf(x - (u * Math.cos(t) - v * Math.sin(t)), y - (u * Math.sin(t) + v * Math.cos(t)), q, a, k) }
  for (const [x, y, k] of [[176, 1200, .9], [140, 1330, .9]]) ink(J(O([[x - 34 * k, y - 18 * k], [x - 22 * k, y - 26 * k], [x - 8 * k, y]]), O([[x - 14 * k, y - 46 * k], [x - 6 * k, y - 28 * k], [x, y]]), O([[x + 18 * k, y - 50 * k], [x + 12 * k, y - 26 * k], [x + 8 * k, y]]), O([[x + 44 * k, y - 20 * k], [x + 30 * k, y - 24 * k], [x + 16 * k, y]])), 5)
}),
scene('conservatory', 'Palm House', () => {
  bg('K'); pen(4, () => { r('S', billow(236, 262, .92)); r('S', billow(1262, 206, .84, -1)) })
  pen(5, () => { crown('G', 40, 940, 130, 230, 0, 5); crown('G', 1460, 940, 130, 230, 0, 5) }); r('M', Q(-20, 1150, 1540, 370))
  const y0 = 1190, mid = 750
  // the outline of the glass: a high middle with a bowed roof and two wings
  const wing = s => { const m = x => s ? 1500 - x : x; return [['M', m(96), y0], ['L', m(96), 900], ['C', m(110), 760, m(230), 690, m(450), 680], ['L', m(450), y0], ['Z']] }
  const hall = [['M', 420, y0], ['L', 420, 760], ['L', 1080, 760], ['L', 1080, y0], ['Z']], roof = [['M', 420, 760], ['C', 424, 560, 560, 420, 660, 390], ['L', 840, 390], ['C', 940, 420, 1076, 560, 1080, 760], ['Z']]
  bold(() => { each(2, s => r('Y', wing(s))); r('Y', hall); r('Y', roof) }, 5)
  // the glass of the walls has a tone of its own, below that of the roofs
  at('wallglass', 0, 0, 1, 0, () => { each(2, s => r('K', s ? Q(1080, 902, 324, 288) : Q(96, 902, 324, 288))); r('K', Q(420, 762, 660, 428)) })
  // what grows in it
  const arc = (c, x, y, dx, dy, lift, w) => { const sh = [['M', x, y], ['C', x + dx * .22, y - lift, x + dx * .74, y + dy * .35 - lift, x + dx, y + dy], ['C', x + dx * .68, y + dy * .4 - lift + w * 1.1, x + dx * .3, y - lift + w * 1.25, x, y], ['Z']]; r(c, sh); ink([['M', x + dx * .12, y - lift * .28], ['C', x + dx * .3, y - lift + w * .62, x + dx * .7, y + dy * .38 - lift + w * .55, x + dx * .9, y + dy * .76]], 4) }
  // (three plants of an earlier version are out of sight and keep the count)
  const away = draw => zoom(0, 0, 1, -4000, 0, draw)
  away(() => {
  each(2, s => within(s ? Q(1080, 660, 326, 534) : Q(94, 660, 326, 534), () => within(wing(s), () => { const x = s ? 1238 : 262; const g = a => s ? 180 - a : a; for (const [a, l, w, k] of [[-122, 250, 60, 'G'], [-58, 250, 60, 'G'], [-122, 330, 104, 'G'], [-58, 330, 104, 'G'], [-90, 420, 104, 'Y']]) { r(k, PET(x, 1200, g(a), 0, l, w, .55)); if (l > 300) ink(J(L([pol(x, 1200, 140, g(a)), pol(x, 1200, l < 400 ? l * .84 : 250, g(a))]), l > 400 ? L([pol(x, 1200, 340, g(a)), pol(x, 1200, 385, g(a))]) : []), 4) } })))
  })
  // in the left wing an orange tree in its tub, in the right one cacti
  at('orangetree', 250, 1132, 1, 0, () => { r('B', B('-24,-30! -20,-80 -26,-120! 26,-120! 20,-80 24,-30!')); r('G', lobes(0, -146, 104, 46, 11, .3)); for (const [x, y] of [[-66, -140], [-22, -162], [22, -134], [66, -150]]) r('O', E(x, y, 16), 5); r('O', P('-56,-46 56,-46 44,4 -44,4')) })
  at('cactus', 1232, 1100, .82, 0, () => { r('G', T('-6,-70 -72,-74 -78,-104 -78,-136', [19, 19, 19], 0, 1, true)); r('G', T('6,-46 68,-52 78,-84 78,-112', [23, 23, 23], 0, 1, true)); r('G', B('-34,4! -36,-120 -30,-184 0,-202 30,-184 36,-120 34,4!')); ink(J(O('-12,-20 -14,-100 -10,-170'), O('12,-20 14,-100 10,-170'), L('-78,-100 -78,-132'), L('78,-84 78,-108')), 4); r('G', B('96,4! 80,-34 96,-68 128,-78 160,-68 176,-34 160,4!')); ink(J(O('102,-10 96,-34 104,-54'), O('154,-10 160,-34 152,-54')), 4); r('R', lobes(128, -92, 22, 20, 6, .5, 0, 0)) })
  // the ribs and the ring of the roof; the palm stands before them, so that every frond is whole
  ink(J(...[530, 970].map(x => { const t = (x - 750) / 330; return [['M', x, 760], ['C', x - t * 4, 560, 750 + t * 150, 440, 750 + t * 86, 390]] })), 7); ink(J([['M', 520, 504], ['C', 640, 484, 860, 484, 980, 504]]), 6)
  within(J(P('426,745 432,690 470,580 560,460 660,396 840,396 940,460 1030,580 1068,690 1074,745')), () => {
    r('B', P('728,790 734,700 766,700 772,790'))
    // a frond: a smooth bent blade, its edges barbed
    const plume = (k, a, l, bend, w) => { const at = t => { let u = 750, v = 706; for (let i = 0; i < 12; i++) { const q = (a + bend * (i + .5) / 12 * t) * Math.PI / 180; u += Math.cos(q) * l * t / 12; v += Math.sin(q) * l * t / 12 } return [u, v, (a + bend * t) * Math.PI / 180] }, wide = t => w / 2 * Math.sin(Math.PI * Math.min(1, .1 + t * .9)) ** .62, side = (t, s, f = 1) => { const [x, y, q] = at(t), h = wide(t) * f * s; return [x - Math.sin(q) * h, y + Math.cos(q) * h] }
      const ts = rose8(9, i => i / 9), tip = Object.assign(at(1.04).slice(0, 2), { corner: true }); r(k, B([Object.assign([750, 706], { corner: true }), ...ts.slice(1).map(t => side(t, 1)), tip, ...ts.slice(1).reverse().map(t => side(t, -1))]), 5)
      ink(J(...rose8(8, i => .2 + i * .095).flatMap(t => [-1, 1].map(s => L([side(t, s), side(t - .06, s, .5)])))), 4) }
    // they rise, arch over and hang down with their tips, two of an earlier version are out of sight
    for (const [a, l, b, k, w] of [[0, 190, 0, 'G', 52], [0, 190, 0, 'G', 52], [-132, 322, -98, 'M', 70], [-48, 322, 98, 'M', 70], [-107, 322, -92, 'G', 72], [-73, 322, 92, 'G', 72], [-98, 276, 34, 'M', 72]]) a ? plume(k, a, l, b, w) : away(() => r(k, Q(0, 0, 9, 9))); r('O', E(730, 690, 23)); r('O', E(772, 692, 23))
  })
  // behind the panes below: the trunk of the great palm, elephant ears in a pot on the left, a young palm on the right
  within(Q(424, 780, 652, 352), () => {
    r('B', P('728,770 772,770 776,1140 724,1140')); ink(J(O('728,800 750,812 772,800'), O('728,832 750,844 772,832'), O('728,864 750,876 772,864')), 4)
    const ear = (x, y, q, a, c, foot) => { if (y < 900) at('earstem', 0, 0, 1, 0, () => r('O', P('484,1062 576,1062 562,1136 498,1136'), 5)); at('ear', x, y, q / 100, a, () => { r(c, B('0,-10! -30,-46 -66,-30 -70,24 -36,84 0,130! 36,84 70,24 66,-30 30,-46'), 5); ink(J(L('0,-6 0,100'), L('0,30 -36,12'), L('0,30 36,12'), L('0,66 -28,50'), L('0,66 28,50')), 4) }) }
    // one thick stalk carries the big leaf; the two others hang before it from short stalks
    at('stalk', 0, 0, 1, 0, () => r('M', T([[529, 1070], [525, 980], [524, 850]], [19, 17, 16], 0, 1, false), 5))
    ear(524, 838, 76, -4, 'G', [536, 1140]); at('leafpair', 0, 0, 1, 0, () => { for (const [x, y, q, a, k] of [[480, 958, 52, 20, 'G'], [572, 944, 52, -18, 'G']]) at('one', x, y, q / 100, a, () => { r(k, B('0,-10! -30,-46 -66,-30 -70,24 -36,84 0,130! 36,84 70,24 66,-30 30,-46'), 5); ink(J(L('0,-6 0,96'), L('0,34 -34,14'), L('0,34 34,14')), 4) }) }); at('potrim', 0, 0, 1, 0, () => r('S', RR(474, 1042, 112, 36, 10), 5)); away(() => ear(586, 868, 62, 8, 'G', [574, 1140]))
    away(() => {
      ear(588, 1088, 66, -12, 'G', [548, 1140]); ear(480, 1048, 82, 18, 'G', [524, 1140])
      r('B', P('964,1140 970,960 996,960 1004,1140')); ink(J(...[1000, 1036, 1072, 1108].map(y => O([[970, y], [984, y + 8], [998, y]]))), 4)
      for (const [dx, dy, l, w, c] of [[-116, 90, 70, 60, 'G'], [116, 90, 70, 60, 'G'], [-112, -30, 90, 60, 'Y'], [112, -30, 90, 60, 'Y']]) arc(c, 983, 964, dx, dy, l, w); r('G', PET(983, 970, -90, 0, 168, 66, .55)); ink(L('983,930 983,830'), 4)
    })
    // on the right a young palm in its pot
    at('fern', 972, 1076, .94, 0, () => each(3, i => { const a = [-114, -66, -90][i], l = [210, 210, 280][i], w = 58; r(i === 2 ? 'M' : 'G', PET(0, 0, a, 0, l, w, .55)); ink(L([pol(0, 0, l * .4, a), pol(0, 0, l * .82, a)]), 4) }))
  })
  at('fernpot', 972, 1136, 1, 0, () => { r('O', P('-56,-78 56,-78 44,4 -44,4')); r('S', RR(-66, -100, 132, 38, 10), 5) }); at('tray', 0, 0, 1, 0, () => r('O', RR(1146, 1092, 240, 44, 6)))
  // the iron: posts, ribs and rings of the roof
  const bars = []; for (const x of [640, 860]) bars.push(L([[x, y0], [x, 760]])); ink(J(...bars), 7)
  each(2, s => { const m = x => s ? 1500 - x : x; ink(J([['M', m(200), 900], ['C', m(206), 800, m(270), 720, m(370), 690]], [['M', m(306), 900], ['C', m(312), 800, m(350), 730, m(430), 692]]), 7) })
  bold(() => { each(2, s => { const m = sh => s ? F(sh, 750) : sh; r('S', m(Q(80, 886, 340, 34))) }); r('S', Q(396, 742, 708, 40)) }, 2); ink(J(...rose8(21, i => L([[424 + i * 32.6, 746], [424 + i * 32.6, 760]]))), 5)
  away(() => at('trunk', 0, 0, 1, 0, () => r('B', P('730,716 772,716 778,1130 722,1130'))))
  // the lantern on the top
  bold(() => { r('S', RR(636, 356, 228, 40, 8)); r('Y', Q(668, 270, 164, 88)); r('R', [['M', 648, 270], ['C', 660, 190, 730, 180, 750, 120], ['C', 770, 180, 840, 190, 852, 270], ['Z']]); r('Y', E(750, 104, 19)) }, 4); ink(J(L('722,274 722,352'), L('778,274 778,352'), O('700,262 712,220 740,190'), O('800,262 788,220 760,190')), 5); ink(L('750,84 750,48'), 7)
  // the porch with its door
  bold(() => { r('S', P('622,956 750,880 878,956 878,1196 622,1196')); r('Y', SEC(750, 1010, 0, 92, 180, 360)); r('G', Q(658, 1010, 92, 186)); r('G', Q(750, 1010, 92, 186)) }, 3); r('K', RR(674, 1028, 60, 84, 8)); r('K', RR(766, 1028, 60, 84, 8)); ink(J(L('750,1006 750,922'), L('746,1006 688,948'), L('754,1006 812,948'), L('682,1144 724,1144'), L('776,1144 818,1144')), 5); dot(738, 1128, 5); dot(762, 1128, 5)
  // the stone foot, the steps and the path
  bold(() => { each(2, s => { const m = sh => s ? F(sh, 750) : sh; r('S', m(Q(76, 1130, 546, 74))) }); r('E', Q(600, 1196, 300, 32)); r('E', Q(576, 1228, 348, 32)) }, 3); each(2, s => { const a = s ? 1080 : 76; ink(J(L([[a, 1167], [a + 344, 1167]]), ...[70, 180, 290].map(u => L([[a + u, 1133], [a + u, 1165]])), ...[125, 235].map(u => L([[a + u, 1169], [a + u, 1200]])), L([[s ? 882 : 424, 1167], [s ? 1076 : 618, 1167]]), ...[70, 140].map(u => L([[(s ? 880 : 420) + u, 1133], [(s ? 880 : 420) + u, 1165]])), L([[s ? 985 : 515, 1169], [s ? 985 : 515, 1200]])), 4) })
  r('S', B('590,1262! 910,1262! 960,1380 1080,1520! 420,1520! 540,1380')); ink(J(O('600,1340 680,1348 740,1348'), O('800,1348 860,1346 900,1340'), O('560,1430 640,1440 720,1442'), O('800,1442 880,1440 950,1430'), L('690,1280 684,1336'), L('800,1280 806,1336'), L('620,1360 600,1420'), L('870,1360 890,1420')), 4)
  // on both sides a clipped hedge, a bed of flowers with an edge of stones before it, and an urn
  each(2, s => { const sh = q => s ? F(q, 750) : q
    bold(() => { r('G', sh(B('-20,1420! -20,1296! 24,1274 92,1286 160,1270 232,1284 296,1274 336,1304 348,1360 342,1420!'))) }, 2); bumps((s ? [[1210, 1324], [1330, 1316], [1452, 1326]] : [[60, 1322], [176, 1318], [290, 1330]]), 20)
    bold(() => { r('B', sh(P('-20,1412 340,1412 340,1530 -20,1530'))) }, 2)
    at('edge', 0, 0, 1, 0, () => each(2, i => r(i % 2 ? 'S' : 'E', sh(i ? B('302,1470 316,1446 348,1444 374,1458 376,1482 348,1496 314,1492') : B('308,1428 318,1404 346,1398 368,1412 366,1438 342,1448 316,1446')))))
    const plants = s ? [[1230, 1412, 0], [1312, 1364, 1], [1396, 1414, 0], [1474, 1364, 1]] : [[64, 1408], [156, 1370], [250, 1412]]
    at('stem', 0, 0, 1, 0, () => { for (const [x, y] of plants) r('G', T([[x + (y > 1400 ? 5 : 0), 1530], [x + (y > 1400 ? 5 : 3), (y + 1530) / 2], [x, y]], y > 1400 ? [18, 18, 18] : [15, 15, 15], 0, 1, false), 5) })
    at('blade', 0, 0, 1, 0, () => { for (const [x, y] of plants) for (const f of [-1, 1]) r('G', PET(x + f * (y > 1400 ? 24 : 6), 1524, -90 + f * (y > 1400 ? 48 : 38), 0, s ? 78 : 88, 38, .5), 5) })
    if (s) { plants.forEach(([x, y], i) => cup('RYRY'[i], x, y - 10, [56, 56, 57, 56][i], [-6, 4, -3, 6][i])) } else { open('R', 'Y', 64, 1408, 62, 6, 0); head('Y', 156, 1370, 54, 20); open('Y', 'R', 250, 1412, 56, 6, 12) }
    at('urn', s ? 1062 : 438, 318, .84, 0, () => bold(() => { each(5, i => { const a = [-160, -20, -130, -50, -90][i]; r(i % 2 ? 'G' : 'Y', PET(0, 1262, a, 0, [96, 96, 130, 130, 150][i], 46, .4)) }); r('O', B('-60,1256! 60,1256! 48,1310 22,1330! 30,1372! -30,1372! -22,1330! -48,1310')); r('O', RR(-72, 1232, 144, 44, 12)) }, 3)) })
}),
scene('loftfactory', 'Brickworks Lofts', () => {
  const c = camera(-430, 170, -1120, 24, 1800, 480, 1130), W = 960, D = 420, H = 730, B4 = 240, G0 = 250
  bg('K'); pen(4, () => { r('Y', E(1290, 150, 92)); r('M', billow(1300, 246, .82)) })
  pen(4, () => r('E', P('-20,820 90,820 90,740 330,740 330,1260 -20,1260')))
  S3(c, 'E', [[-420, 0, -60], [2200, 0, -60], [2200, 0, 900], [-420, 0, 900]]); { const pts = [c(-420, 0, -4), c(2200, 0, -4)]; r('S', P([[-20, pts[0][1] - 30], pts[0], pts[1], [1520, pts[1][1]], [1520, 1520], [-20, 1520]])) }
  // beyond the curb the street
  { const flat = q => P(q.map(([x, z]) => c(x, 0, z))); at('street', 0, 0, 1, 0, () => { r('E', flat([[-420, -170], [2200, -170], [2200, -640], [-420, -640]])); r('M', flat([[-420, -170], [2200, -170], [2200, -290], [-420, -290]])) }) }
  // the tall chimney behind
  bold(() => { const [, y] = c(170, 0, 520), x = 296; r('R', P([[x - 62, y], [x - 40, 100], [x + 40, 100], [x + 62, y]])); r('S', P([[x - 52, 104], [x - 58, 42], [x + 58, 42], [x + 52, 104]])); ink(J(...rose8(5, i => L([[x - 24 + i % 2 * 18, 130 + i * 26], [x + 6 + i % 2 * 18, 130 + i * 26]]))), 4) }, 3)
  // the water tank on its legs
  { const [x, y] = c(690, H + 116, 260); ink(J(L([[x - 50, y + 30], [x - 46, y - 64]]), L([[x + 50, y + 30], [x + 46, y - 64]]), L([[x, y + 30], [x, y - 64]]), L([[x - 48, y - 4], [x + 46, y - 60]]), L([[x + 48, y - 4], [x - 46, y - 60]])), 7); bold(() => { r('B', P([[x - 74, y - 64], [x - 70, y - 200], [x + 70, y - 200], [x + 74, y - 64]])); r('E', P([[x - 88, y - 196], [x, y - 262], [x + 88, y - 196]])) }, 3); ink(J(L([[x - 71, y - 160], [x + 71, y - 160]]), L([[x - 73, y - 100], [x + 73, y - 100]])), 5); ink(J(...[-36, 0, 36].map(q => L([[x + q, y - 150], [x + q, y - 112]]))), 4) }
  // saw-tooth roof: glass to the left, slates to the right; then the brick walls
  bold(() => {
    for (let i = 3; i >= 0; i--) { const x = i * B4; S3(c, 'E', [[x, H + 104, 0], [x + B4, H, 0], [x + B4, H, D], [x, H + 104, D]]); S3(c, 'M', [[x, H, D], [x, H, 0], [x, H + 104, 0], [x, H + 104, D]]); S3(c, 'R', [[x, H - 20, 0], [x + B4, H - 20, 0], [x + B4, H, 0], [x, H + 104, 0]]) }
    S3(c, 'R', [[0, 0, D], [0, 0, 0], [0, H, 0], [0, H, D]]); S3(c, 'R', [[0, 0, 0], [W, 0, 0], [W, H, 0], [0, H, 0]])
  }, 3)
  // bricks in whole courses along the foot of the walls, up to a ledge
  const course = (a, b, n, from = 0) => { const s = []; for (let j = from; j < n; j++) for (let u = a + 14 + j % 2 * 44; u + 36 < b - 6; u += 116) s.push(L([[u, -20 - j * 32], [u + 36, -20 - j * 32]])); I(J(...s), 4) }
  on(side(c, 0), () => { for (let z = 70; z < D; z += 70) I(L([[z, -H - 80], [z, -H - 30]]), 5) })
  on(front(c, 0), () => { each(4, i => { const x = i * B4; if (i < 2) A('Y', E(x + 44, -H - 43, 28)); if (i < 2) I(J(L([[x + 44, -H - 54], [x + 44, -H - 32]]), L([[x + 33, -H - 43], [x + 55, -H - 43]])), 5); I(J(...[104, 128, 152, 176].map(d => L([[x + d, -H - 92 + d * .433], [x + d, -H - 12]]))), 4) })
    A('S', Q(0, -H - 4, W, 34)); A('S', Q(0, -G0 - 28, W, 28))
    for (let i = 0; i < 4; i++) { const x = i * B4, u = Math.max(0, x - 18), w = i ? 36 : 26; A('O', Q(u, -H + 30, w, H - G0 - 58)); I(J(...rose8(8, k => { const y = -H + 68 + k * 46; return L([[u + w * .34, y], [u + w * .66, y]]) })), 4) }
    // a window under a flat arch of cut stones
    const win = (x, y, w, h, n, m) => { const bow = (t, e, v, q) => [(1 - t) ** 3 * (x - e) + 3 * (1 - t) ** 2 * t * (x - e + 8) + 3 * (1 - t) * t * t * (x + w + e - 8) + t ** 3 * (x + w + e), (1 - t) ** 3 * v + 3 * (1 - t) * t * q + t ** 3 * v]
      A('S', [['M', x - 14, y + 16], ['C', x - 6, y - 58, x + w + 6, y - 58, x + w + 14, y + 16], ['L', x + w + 14, y + 34], ['L', x - 14, y + 34], ['Z']]); I(J(...[.2, .4, .6, .8].map(t => { const [a, b] = [bow(t, 14, y + 16, y - 58), bow(t, 0, y + 14, y - 20)]; return L([.3, .66].map(q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q])) })), 4)
      const g = [['M', x, y + h], ['L', x, y + 14], ['C', x + 8, y - 20, x + w - 8, y - 20, x + w, y + 14], ['L', x + w, y + h], ['Z']]; A('Y', g); cut(g, () => each(n, i => each(m, j => A((i * 2 + j * 3) % 5 ? 'K' : 'Y', Q(x + i * w / n, y - 20 + j * (h + 20) / m, w / n, (h + 20) / m), 5)))); I(g, 6); A('S', Q(x - 14, y + h, w + 28, 26)) }
    for (const y of [-648, -444]) each(4, i => i ? win(i * B4 + 46, y, 148, 126, 3, 2) : win(58, y, 132, 126, 3, 2))
    course(756, W, 6)
    // the ground floor: a loading door, a shop window, the way in
    A('S', Q(48, -182, 252, 182)); each(2, i => { const x = 62 + i * 112; A('G', Q(x, -168, 112, 168)); I(J(L([[x + 22, -108], [x + 90, -16]]), L([[x + 90, -108], [x + 22, -16]])), 7) }) // (a cross brace on each leaf, clear of its edges)
    A('S', Q(366, -224, 200, 186)); each(4, i => each(2, k => A((i + k) % 3 ? 'K' : 'Y', Q(390 + i * 38, -200 + k * 72, 38, 72), 5))); A('S', Q(354, -46, 224, 26))
    A('S', Q(590, -214, 162, 214)); A('O', Q(629, -174, 84, 174)); A('K', Q(645, -160, 52, 62)); A('Y', Q(645, -58, 52, 42)); I(E(701, -80, 5), 4, true)
    A('S', RR(760, -196, 186, 68, 10)); sign('LOFTS', 853, -178, 34, 6, 4) })
  // the canopy over the loading door: a side, a front board with a hem, two rods to plates in the wall
  at('bracket', 0, 0, 1, 0, () => { for (const x of [-900, -900]) r('B', Q(x, 0, 60, 60), 5) })
  // the awning slopes from the ledge down to a hem with tabs, its striped cloth seen from above
  bold(() => { S3(c, 'E', [[14, 250, 0], [14, 180, -110], [14, 148, -110], [14, 196, 0]]); r('Y', P([c(14, 180, -110), c(276, 180, -110), c(276, 146, -110), c(14, 146, -110)])); at('awning', 0, 0, 1, 0, () => each(6, i => { const u = 14 + i * 262 / 6, v = u + 262 / 6; S3(c, i % 2 ? 'O' : 'Y', [[u, 250, 0], [v, 250, 0], [v, 180, -110], [u, 180, -110]]) })) }, 2)
  ink(J(...rose8(7, i => { const x = 14 + (i + 1) * 32.75; return L([c(x, 172, -110), c(x, 154, -110)]) })), 4)
  on(side(c, 0), () => { A('S', Q(0, -H - 4, D, 34)); A('S', Q(0, -G0 - 28, D, 28)); for (const y of [-662, -458]) { const z = 110; A('S', Q(z - 12, y - 22, 184, 36)); A('U', Q(z, y + 14, 160, 126)); I(J(L([[z + 80, y + 40], [z + 80, y + 114]]), L([[z + 40, y + 76], [z + 120, y + 76]])), 5); A('S', Q(z - 12, y + 140, 184, 26)) } course(0, D, 6, 3); I(J(...[-600, -570, -540, -400, -370, -340].flatMap((y, i) => [L([[22 + i % 2 * 22, y], [54 + i % 2 * 22, y]]), L([[322 + i % 2 * 26, y + 40], [364 + i % 2 * 26, y + 40]])])), 4) })
  // the pavement in slabs, laid before the things that stand on it
  for (const x of [-210, -60, 90, 400, 560, 720]) L3(c, [[x, 0, -44], [x, 0, -132]], 5)
  // a clipped bush in a tub beside the door
  bold(() => { r('G', lobes(1352, 1264, 56, 46, 10, .3, 0, .05)); r('O', P('1300,1296 1404,1296 1390,1376 1314,1376')); r('S', Q(1290, 1284, 124, 32)) }, 3); rnd(); rnd(); ink(J([['M', 1318, 1264], ['C', 1316, 1246, 1336, 1244, 1339, 1258], ['C', 1342, 1240, 1364, 1242, 1364, 1258]], [['M', 1366, 1244], ['C', 1368, 1232, 1386, 1234, 1386, 1250]]), 4)
  // shrubs against the side wall
  bold(() => { crown('M', 40, 1150, 110, 150, 0, 3); crown('G', 152, 1270, 92, 92, 0, 3); crown('G', 0, 1300, 90, 90, 0, 2) }, 3)
}),
]
