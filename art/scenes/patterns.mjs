import { ARC, ARCH, B, E, F, L, NG, O, P, Q, RR, SEC, STAR, along, at, bg, bold, dot, each, ink, land, pair, pairInk, pen, pol, r, scene, short, within } from '../kit.mjs'
const C = 750
const ring = (n, f, from = 0) => each(n, i => f(i, from + i * 360 / n))
const grid = (nx, ny, f) => each(ny, j => each(nx, i => f(i, j)))
const span = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0))
const spin = (n, a, f) => each(n, i => at('s', C, C, 1, a + i * 360 / n, () => f(i)))
// A closed outline from its right side, top to bottom, and the mirrored left one.
const SY = t => { const p = typeof t === 'string' ? t.trim().split(/\s+/).map(q => { const v = q.replace('!', '').split(',').map(Number); v.corner = q.endsWith('!'); return v }) : t
  return B([...p, ...p.filter(q => q[0]).map(q => { const v = [-q[0], q[1]]; v.corner = q.corner; return v }).reverse()]) }
// Moves a shape: scale, turn, shift.
const TF = (sh, x, y, k = 1, a = 0) => { const [kx, ky] = Array.isArray(k) ? k : [k, k], c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); return sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) { const u = v[i] * kx, w = v[i + 1] * ky; q.push(x + u * c - w * n, y + u * n + w * c) } return q }) }
// A way: points at even distances along a soft curve, to lay ribbons, beads, petals and stitches on.
function way(t, dense = false) {
  const p = typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.split(',').map(Number)) : t, raw = dense ? p : span((p.length - 1) * 20 + 1, (i, u) => along(p, u).p), len = [0]
  for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
  const all = len.at(-1), on = u => { const d = Math.max(0, Math.min(1, u)) * all; let k = 1; while (k < len.length - 1 && len[k] < d) k++; const e = (d - len[k - 1]) / (len[k] - len[k - 1] || 1); return [raw[k - 1][0] + (raw[k][0] - raw[k - 1][0]) * e, raw[k - 1][1] + (raw[k][1] - raw[k - 1][1]) * e] }
  const e = Math.min(.01, 6 / all), at = u => { const [x, y] = on(u), a = on(u - e), b = on(u + e), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, y, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI } }
  return { all, at, off: (u, h) => { const q = at(u); return [q.x - q.ty * h, q.y + q.tx * h] } }
}
const num = (f, u) => typeof f === 'function' ? f(u) : f
// The ribbon beside a way between the distances a and b (numbers, or functions of 0..1), from u0 to u1.
const RIB = (w, a, b, u0 = 0, u1 = 1, n = Math.max(3, Math.ceil(w.all * Math.abs(u1 - u0) / 32))) => { const side = (h, k) => span(n + 1, (i, t) => { const u = k ? u1 + (u0 - u1) * t : u0 + (u1 - u0) * t; return w.off(u, num(h, u)) }); return [...O(side(a, 0)), ...O(side(b, 1)).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']] }
const OFF = (w, h, u0 = 0, u1 = 1, n = Math.max(3, Math.ceil(w.all * Math.abs(u1 - u0) / 32))) => O(span(n + 1, (i, t) => { const u = u0 + (u1 - u0) * t; return w.off(u, num(h, u)) }))
// Stitches along a way.
const stitch = (w, gap = 34, len = 18, h = 0, k = 4) => { const n = Math.max(1, Math.round(w.all / gap)); ink(span(n, i => L([w.off((i + .5) / n - len / 2 / w.all, h), w.off((i + .5) / n + len / 2 / w.all, h)])).flat(), k) }
const sew = (t, gap, len, k) => { const p = typeof t === 'string' ? t.split(' ').map(q => q.split(',').map(Number)) : t; each(p.length - 1, i => stitch(way([p[i], p[i + 1]], true), gap, len, 0, k)) }
const coil = (x, y, q0, q1, a0, a1, n = Math.ceil(Math.abs(a1 - a0) / 15)) => span(n + 1, (i, t) => pol(x, y, q0 + (q1 - q0) * t, a0 + (a1 - a0) * t))
const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// A polygon with every side moved inwards by h.
function inset(p, h) {
  const area = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0), g = area > 0 ? h : -h
  const side = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * g, (b[0] - a[0]) / l * g]; return [[a[0] + n[0], a[1] + n[1]], [b[0] - a[0], b[1] - a[1]]] })
  return p.map((_, i) => { const [a, u] = side[(i + p.length - 1) % p.length], [b, v] = side[i], n = u[0] * v[1] - u[1] * v[0]; if (Math.abs(n) < 1e-6) return b; const t = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / n; return [a[0] + u[0] * t, a[1] + u[1] * t] })
}
// A smooth round-ended petal and a leaf with a soft point, from the foot at 0,0 upwards.
const RP = (l, w) => SY([[0, 0, 1], [w * .3, -l * .3], [w * .5, -l * .66], [w * .3, -l * .94], [0, -l]].map((q, i) => { const v = [q[0], q[1]]; v.corner = !i; return v }).reverse())
const LF = (l, w) => [['M', 0, 0], ['C', w * .42, -l * .12, w * .62, -l * .5, 0, -l], ['C', -w * .62, -l * .5, -w * .42, -l * .12, 0, 0], ['Z']]
// n equal petals round x, y, each cut to its own share of the circle, so that all of them are the same.
const shareAt = (x, y, n, f, a = 0, R = 1200) => each(n, i => at('s', x, y, 1, a + i * 360 / n, () => within(P([[0, 0], pol(0, 0, R, -90 - 180 / n), pol(0, 0, R, -90 + 180 / n)]), () => f(i))))
const share = (n, f, a = 0) => shareAt(C, C, n, f, a)
// Points for B and O, with a third number for a corner.
const K = q => q.map(([x, y, c]) => { const v = [x, y]; v.corner = !!c; return v })
// A picture on a grid of stitches ('#'), s units each: one outline round all of them.
function knit(rows, x, y, s) {
  const has = (i, j) => rows[j]?.[i] === '#', next = new Map(), add = (a, b, c, e) => { const k = a + ',' + b; next.has(k) ? next.get(k).push([c, e]) : next.set(k, [[c, e]]) }, out = []
  rows.forEach((row, j) => [...row].forEach((_, i) => { if (!has(i, j)) return; if (!has(i, j - 1)) add(i, j, i + 1, j); if (!has(i + 1, j)) add(i + 1, j, i + 1, j + 1); if (!has(i, j + 1)) add(i + 1, j + 1, i, j + 1); if (!has(i - 1, j)) add(i, j + 1, i, j) }))
  while (next.size) { const start = next.keys().next().value; let k = start; const loop = []; do { const l = next.get(k), n = l.pop(); if (!l.length) next.delete(k); loop.push(k.split(',').map(Number)); k = n.join() } while (k !== start); out.push(...P(loop.filter((p, i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length]; return !(a[0] === p[0] && p[0] === b[0] || a[1] === p[1] && p[1] === b[1]) }).map(([a, b]) => [x + a * s, y + b * s]))) }
  return out
}
// The lines where f(x, y) = v, as closed rings of points (marching squares, `s` the size of a square): even insets, contour lines.
function iso(f, v, x0, y0, x1, y1, s = 10) {
  const nx = Math.ceil((x1 - x0) / s), ny = Math.ceil((y1 - y0) / s), g = [], next = new Map(), out = []
  for (let j = 0; j <= ny; j++) { g.push([]); for (let i = 0; i <= nx; i++) { const q = i && j && i < nx && j < ny ? f(x0 + i * s, y0 + j * s) - v : -1e-3; g[j].push(q || 1e-9) } }
  const cut = (i, j, k, l) => { const a = g[j][i], b = g[l][k], t = a / (a - b); return [x0 + (i + (k - i) * t) * s, y0 + (j + (l - j) * t) * s] }
  const edge = { t: (i, j) => [`h${i},${j}`, () => cut(i, j, i + 1, j)], b: (i, j) => [`h${i},${j + 1}`, () => cut(i, j + 1, i + 1, j + 1)], l: (i, j) => [`v${i},${j}`, () => cut(i, j, i, j + 1)], r: (i, j) => [`v${i + 1},${j}`, () => cut(i + 1, j, i + 1, j + 1)] }
  const way = ['', 'lt', 'tr', 'lr', 'rb', 'lt rb', 'tb', 'lb', 'bl', 'bt', 'tr bl', 'br', 'rl', 'rt', 'tl', '']
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (g[j][i] > 0) + 2 * (g[j][i + 1] > 0) + 4 * (g[j + 1][i + 1] > 0) + 8 * (g[j + 1][i] > 0); for (const w of way[c].split(' ')) if (w) { const [a, p] = edge[w[0]](i, j), [b] = edge[w[1]](i, j); next.set(a, [b, p()]) } }
  while (next.size) { let k = next.keys().next().value; const loop = []; while (next.has(k)) { const [n, p] = next.get(k); next.delete(k); loop.push(p); k = n } if (loop.length > 4) out.push(loop) }
  return out.sort((a, b) => b.length - a.length)
}
// How deep a point lies in a row of circles [x, y, radius]: iso(deep(c), h, ...) is their common outline, h further in.
const deep = c => (x, y) => { let m = -1e9; for (const [a, b, q] of c) m = Math.max(m, q - Math.hypot(x - a, y - b)); return m }
// far(points)(x, y): how far a point is from a line of points; depth(ring)(x, y): the same for a closed outline, below 0 outside of it.
const far = l => (x, y) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], u = l[i][0] - a, v = l[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a - t * u, y - b - t * v)) } return m }
const depth = l => { const d = far([...l, l[0]]); return (x, y) => { let hit = false; l.forEach((a, i) => { const b = l[(i + 1) % l.length]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit }); return hit ? d(x, y) : -d(x, y) } }
const smooth = (t, n = 90) => { const v = way(t); return span(n, (_, u) => { const q = v.at(u); return [q.x, q.y] }) }
// Outlines computed as a field: rounded bars and polygons that melt into each other, k the softness of the joint.
const meltsA = (k, ...v) => { const m = Math.max(...v); return m + k * Math.log(v.reduce((s, q) => s + Math.exp((q - m) / k), 0)) }
const barsA = (p, r0, r1 = r0) => { const w = way(p), q = span(40, (_, t) => { const a = w.at(t); return [a.x, a.y, r0 + (r1 - r0) * t] }); return (x, y) => { let m = -1e9; for (const [a, b, c] of q) m = Math.max(m, c - Math.hypot(x - a, y - b)); return m } }
// A closed ring of points as a soft outline: evened out, then a point every `gap` units.
const evensA = (l, g = 6, n = 5) => { const c = way([...l, l[0]], true), k = Math.round(c.all / g); let q = span(k, j => { const a = c.at(j / k); return [a.x, a.y] }); each(n, () => { q = q.map((a, i) => { const b = q[(i + k - 1) % k], e = q[(i + 1) % k]; return [(b[0] + 2 * a[0] + e[0]) / 4, (b[1] + 2 * a[1] + e[1]) / 4] }) }); return q }
const softsA = (l, gap = 24, n = 5) => { const q = evensA(l, 6, n), k = Math.max(1, Math.round(gap / 6)); return B(q.filter((_, i) => i % k === 0)) }
// A petal with a round head and a leaf with two points, from the foot at 0,0 upwards.
const land1 = t => [...O(t), ['L', 1520, 1520], ['L', -20, 1520], ['Z']]
const petsA = (l, w) => [['M', 0, 0], ['C', w * .16, -l * .3, w * .5, -l * .42, w * .5, -l * .7], ['C', w * .5, -l * .91, w * .28, -l, 0, -l], ['C', -w * .28, -l, -w * .5, -l * .91, -w * .5, -l * .7], ['C', -w * .5, -l * .42, -w * .16, -l * .3, 0, 0], ['Z']]
const lefsA = (l, w) => [['M', 0, 0], ['C', w * .7, -l * .24, w * .6, -l * .64, 0, -l], ['C', -w * .6, -l * .64, -w * .7, -l * .24, 0, 0], ['Z']]
export default [
scene('featherwheel', 'Feather Mandala', () => {
  // One vane of a feather: its edge is split along the barbs. The other vane is its mirror.
  const wide = (t, w) => w * Math.sin(Math.PI * Math.min(1, .06 + t * .94) ** 1.25) ** .72
  // A cut is [place, depth, gap]: the barbs part there in a soft wedge between two rounded lobes.
  const vane = (l, w, cuts) => { const p = [], put = (x, y, k) => { const v = [x, -y]; v.corner = k; p.push(v) }; put(0, l * .02, true); let t = .06; for (const [c, d, g] of [...cuts, [1]]) { for (; t < c - .035; t += .05) put(wide(t, w), l * t); if (c < 1) { put(wide(c, w) * .97, l * (c - .012)); put(wide(c, w) * (1 - d * .45), l * (c - .022)); put(wide(c, w) * (1 - d), l * (c - .06), true); put(wide(c + g, w) * (1 - d * .55), l * (c + g * .1)); put(wide(c + g, w) * (1 - d * .2), l * (c + g * .55)); put(wide(c + g, w) * .985, l * (c + g * 1.1)); t = c + g * 1.1 + .06 } } put(0, l, true); return B(p) }
  const barbs = (l, w, a, b, n, cuts) => span(n, (i, t) => { const u = a + (b - a) * t, e = wide(u + .1, w), c = cuts.find(([c]) => Math.abs(u + .1 - c) < .035); return c ? [] : O([[e * .16, -l * (u + .01)], [e * .45, -l * (u + .04)], [e * .8, -l * (u + .1)]]) }).flat()
  const plume = (c, c2, l, w, cuts, a, b, n) => { bold(() => pair(c, vane(l, w, cuts)), 3); short(vane(l, w, cuts), () => ink(barbs(l, w, a, b, n, cuts), 4), 12); short(F(vane(l, w, cuts)), () => ink(F(barbs(l, w, a, b, n, cuts)), 4), 12) }
  bg('S')
  spin(8, 22.5, () => { plume('M', 'G', 724, 112, [], .44, .68, 5); ink(L('0,-300 0,-560'), 8); r('L', TF(LF(130, 84), 0, -558)); dot(0, -606, 9) })
  spin(8, 0, () => at('f', 0, -230, 1, 0, () => { plume('G', 'M', 500, 116, [[.23, .46, .1], [.46, .52, .1]], .12, .42, 5); ink(L('0,-6 0,-250'), 9)
    r('O', TF(LF(250, 178), 0, -232)); r('U', TF(LF(184, 126), 0, -250)); r('K', E(0, -326, 30, 36)) }))
  bold(() => r('U', E(C, C, 262)), 5); spin(8, 0, () => { r('Y', SY('0,-250! 78,-226 74,-150! 0,-100!')); ink(O('-44,-214 0,-228 44,-214'), 4) })
  share(8, () => { r('R', TF(LF(214, 176), 0, 0)); ink(L('0,-150 0,-184'), 5); ink([L('0,-84 0,-128'), L('-18,-88 -24,-118'), L('18,-88 24,-118')].flat(), 4) }, 22.5); r('Y', E(C, C, 62)); dot(C, C, 12); ring(8, (_, a) => ink(L([pol(C, C, 28, a), pol(C, C, 44, a)]), 5))
  spin(4, 45, () => { r('R', E(0, -1060, 268)); r('O', E(0, -1060, 214)); ink(span(11, i => { const a = 45 + i * 9; return L([pol(0, -1060, 226, a), pol(0, -1060, 254, a)]) }).flat(), 5); each(3, i => r('YPY'[i], TF(LF([190, 200, 190][i], 92), 0, -1060, 1, 180 + (i - 1) * 30))); r('U', E(0, -1060, 58)) })
}),
scene('starquilt', 'Lone Star Quilt', () => {
  const q = 92, s = q * 4, z = s * 1.848 * Math.cos(Math.PI / 8), u = C - z, w = C + z, n = z - s * Math.SQRT1_2, F1 = 46
  // Border: four strips with a running chain, a small star in each corner.
  r('U', Q(-10, -10, 1520, 1520)); each(4, k => at('b', C, C, 1, k * 90, () => { r('U', P([[-C, -C], [C, -C], [z + F1, -z - F1], [-z - F1, -z - F1]])); at('wave', 0, 0, 1, 0, () => r('M', [...O(span(97, i => [(i - 48) * 14.2, -713 + 15 * Math.sin(i * Math.PI / 8 + Math.PI / 2)])), ['L', 700, -z - F1], ['L', -700, -z - F1], ['Z']])) }))
  r('R', Q(u + 20, u + 20, 2 * z - 40, 2 * z - 40)); r('S', Q(u - 20, u - 20, 2 * z + 40, 2 * z + 40))
  each(4, k => at('corner', C, C, 1, k * 90, () => {
    r('R', Q(-C, -C, C - z - F1, C - z - F1)); { const m = -(C + z + F1) / 2; ring(8, (_, a) => ink(L([pol(m, m, 9, a), pol(m, m, a % 90 ? 16 : 23, a)]), 5)) }
    // A quilted wreath in each square, half a flower in each triangle.
    const m = -z + n / 2 + 4; sew([[-z + 24, -z + 24], [-z + n - 22, -z + 24], [-z + n - 22, -z + n - 22], [-z + 24, -z + n - 22], [-z + 24, -z + 24]], 25, 13, 4)
    // Two kinds of block take turns: a wreath of leaves, and a round flower.
    ring(8, (i, a) => r(k % 2 ? 'PR'[i % 2] : 'MG'[i % 2], TF(k % 2 ? petsA(122, 84) : LF(124, 88), ...pol(m, m, 20, a), 1, a + 90)), 22.5); r(k % 2 ? 'Y' : 'P', E(m, m, 50)); dot(m, m, 9); ring(8, (_, a) => ink(k % 2 ? ARC(...pol(m, m, 104, a), 15, a - 65, a + 65) : L([pol(m, m, 72, a), pol(m, m, 108, a)]), 4), 22.5)
    { const e = inset([[-s * .707, -z], [s * .707, -z], [0, -s]], 24); sew([e[0], e[2], e[1]], 25, 13, 4) }
    within(P([[-s * .7, -z], [s * .7, -z], [0, -s]]), () => { each(3, i => r('PRP'[i], TF(LF(i % 2 ? 205 : 158, i % 2 ? 122 : 100), 0, -z, 1, 180 + (i - 1) * 74))); each(2, i => r('Y', TF(LF(150, 96), 0, -z, 1, 180 + (i - .5) * 72))); r('G', SEC(0, -z, 0, 52, 0, 180)); ink(L([[0, -z + 78], [0, -z + 150]]), 5); each(2, i => ink(L([pol(0, -z, 72, 54 + i * 72), pol(0, -z, 108, 54 + i * 72)]), 4)) })
  }))
  bold(() => ring(8, (_, a) => { const e = pol(0, 0, q, a - 22.5), f = pol(0, 0, q, a + 22.5), p = (i, j) => [C + e[0] * i + f[0] * j, C + e[1] * i + f[1] * j]; grid(4, 4, (i, j) => r('YORPLUK'[i + j], P([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]))) }, 22.5), 5)
  ring(8, (_, a) => { const e = pol(0, 0, q, a - 22.5), f = pol(0, 0, q, a + 22.5); grid(4, 4, (i, j) => { const x = C + e[0] * (i + .5) + f[0] * (j + .5), y = C + e[1] * (i + .5) + f[1] * (j + .5); if (i + j === 1 || i + j === 5) dot(x, y, 9); if (i + j === 3) at('p', x, y, 1, a, () => ink(L('-30,0 30,0'), 4)) }) }, 22.5)
  // The inner band lies over the ends of the star, so that its points are sharp.
  at('band', C, C, 1, 0, () => bold(() => r('Y', [...P([[-z - F1, -z - F1], [z + F1, -z - F1], [z + F1, z + F1], [-z - F1, z + F1]]), ...P([[-z, -z], [-z, z], [z, z], [z, -z]])]), 2))
}),
scene('zellige', 'Moroccan Zellige', () => {
  // Octagons and squares fill the field; in each octagon a rosette of eight petals, its strapwork running on from tile to tile.
  const A = 300, box = Q(C - 600, C - 600, 1200, 1200), g = 10, V = A / Math.cos(Math.PI / 8)
  const tile = (c, p, h = g) => r(c, P(inset(p, h)))
  const rosette = (x, y, c, c2, c3) => at('o', x, y, 1, 0, () => {
    ring(8, (i, a) => { const p = (R, t) => pol(0, 0, R, a + t)
      tile(c2, [p(A, 0), p(V, 22.5), p(A, 45), p(222, 31), p(148, 22.5), p(222, 14)])
      tile(c, [p(A, 0), p(222, 14), p(148, 22.5), p(92, 0), p(148, -22.5), p(222, -14)]) })
    tile(c3, ring16(148, 92, 22.5)); if (x === C && y === C) r('S', STAR(0, 0, 66, 8, .62, 0)) })
  const ring16 = (R, q, t) => span(16, i => pol(0, 0, i % 2 ? q : R, t + i * 22.5))
  bg('S'); within(box, () => { each(3, i => each(3, j => rosette(150 + i * 600, 150 + j * 600, (i + j) % 2 ? 'G' : 'U', i % 2 && j % 2 ? 'Y' : (i + j) % 2 ? 'M' : 'O', (i + j) % 2 ? 'Y' : 'R')))
    grid(2, 2, (i, j) => at('d', 450 + i * 600, 450 + j * 600, 1, 45, () => { const h = V * Math.sin(Math.PI / 8); ring(4, (k, a) => { const p = (R, t) => pol(0, 0, R, a + t); tile('O', [p(h, 0), p(h * 1.414, 45), p(h, 90), p(h * .62, 45)]) }); tile('R', span(8, i => pol(0, 0, i % 2 ? h * .62 : h, i * 45))); r('Y', NG(0, 0, 40, 4, 45)) })) })
  ring(8, (_, a) => { ink(L([pol(C, C, 132, a), pol(C, C, 256, a)]), 5); for (const s of [1, -1]) ink(O([pol(C, C, 150, a), pol(C, C, 178, a + s * 6), pol(C, C, 208, a + s * 9)]), 5) })
  ink(box, 12)
  // The border: a chain of squares set on their points, ending in a star at each corner.
  each(4, k => at('b', C, C, 1, k * 90, () => { const w = 200, a = -606, z = -740, m = (a + z) / 2; r('S', Q(-606, z, 1212, a - z)); each(6, i => { const x = -600 + i * w; r('Y', P([[x, z], [x + w, z], [x + w / 2, m]])); r('Y', P([[x, a], [x + w, a], [x + w / 2, m]])) })
    within(Q(-606, z, 1212, a - z), () => each(7, i => { const x = -600 + i * w; r(i % 2 ? 'G' : 'U', P([[x, z], [x + w / 2, m], [x, a], [x - w / 2, m]])); if (i && i < 6) at('jewel', x, m, 1, 0, () => r(i % 2 ? 'Y' : 'O', P('-54,0 0,-36 54,0 0,36'))) }))
    r('R', Q(z, z, a - z, a - z)); r('Y', STAR(m, m, 58, 8, .72, 0)) }))
  ink(Q(C - 744, C - 744, 1488, 1488), 8)
}),
scene('hexgarden', 'Hexagon Garden Quilt', () => {
  const w = 88, q = w / Math.sqrt(3), at0 = (i, j) => [C + w * (i + j / 2), C + q * 1.5 * j], far = (i, j) => Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j)), six = [[5, 0], [0, 5], [-5, 5], [-5, 0], [0, -5], [5, -5]], cs = 'RLRLRL'
  const cells = grid2(7), kind = ([i, j]) => { if (far(i, j) < 3) return ['c' + far(i, j), 0]; const k = six.findIndex(([a, b]) => far(i - a, j - b) < 2); if (k >= 0) return [far(i - six[k][0], j - six[k][1]) ? 'petal' : 'heart', k]; return [far(i, j) === 3 || far(i, j) === 7 ? 'path' : 'leaf', 0] }
  function grid2(R) { const o = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (far(i, j) <= R) o.push([i, j]); return o }
  const patch = (c, [i, j]) => r(c, NG(...at0(i, j), q)), of = (k, n) => cells.filter(p => { const v = kind(p); return v[0] === k && (n === undefined || v[1] === n) })
  bg('G'); r('K', RR(36, 36, 1428, 1428, 70)); stitch(way([...span(9, (_, t) => [120 + t * 1260, 64]), ...span(9, (_, t) => pol(1376, 124, 60, -90 + t * 90)), ...span(9, (_, t) => [1436, 124 + t * 1252]), ...span(9, (_, t) => pol(1376, 1376, 60, t * 90)), ...span(9, (_, t) => [1376 - t * 1252, 1436]), ...span(9, (_, t) => pol(124, 1376, 60, 90 + t * 90)), ...span(9, (_, t) => [64, 1376 - t * 1252]), ...span(9, (_, t) => pol(124, 124, 60, 180 + t * 90))], true), 34, 18)
  // A spray fills each corner: a large flower, three broad leaves towards the quilt, and a vine to either side.
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) at('sprig', C + x * C, C + y * C, [x, y], 0, () => { ink(O('-190,-190 -262,-134 -346,-118'), 10); ink(O('-190,-190 -140,-280 -124,-390 -120,-520'), 10)
    const leaf = (c, x, y, a, l, w) => { r(c, TF(LF(l, w), x, y, 1, a)); ink(L([pol(x, y, l * .3, a - 90), pol(x, y, l * .72, a - 90)]), 5) }
    leaf('G', -190, -190, -74, 190, 118); leaf('G', -190, -190, -22, 190, 118)
    leaf('M', -132, -345, -44, 132, 92); leaf('G', -340, -118, -90, 104, 76); leaf('P', -120, -520, 4, 112, 72)
    at('spray', 0, 0, 1, 0, () => leaf('G', -122, -432, -42, 104, 80))
    at('flower', -190, -190, 1, 0, () => { ring(5, (_, a) => { r('P', TF(petsA(112, 128), 0, 0, 1, a)); ink([-9, 9].map(d => L([pol(0, 0, 60, a - 90 + d), pol(0, 0, 80, a - 90 + d)])).flat(), 4) }, 135); r('Y', E(0, 0, 42)); dot(0, 0, 8) }) })
  bold(() => { for (const p of of('path')) patch('S', p) }, 6); for (const p of of('leaf')) patch('M', p)
  bold(() => { for (const p of of('c2')) patch('U', p); for (const p of of('c1')) patch('P', p); patch('Y', [0, 0]) }, 5)
  each(6, k => bold(() => { for (const p of of('petal', k)) patch(cs[k], p); for (const p of of('heart', k)) patch('Y', p) }, 5))
  // Prints: every kind of patch has its own cloth.
  for (const p of cells) { const [x, y] = at0(...p), [k, n] = kind(p)
    if (k === 'c2') ring(3, (_, a) => dot(...pol(x, y, 17, a), 6), 30)
    if (k === 'c1' || k === 'petal' && n % 3 === 0) { const [a, b] = k === 'c1' ? [C, C] : at0(...six[n]); const t = Math.atan2(y - b, x - a) * 180 / Math.PI; ink([-28, 0, 28].map(d => L([pol(x, y, 20, t + 180), pol(x, y, 27, t + d)])).flat(), 4) }
    if (k === 'petal' && n % 3 === 1) ring(6, (_, a) => dot(...pol(x, y, 18, a), 5))
    if (k === 'petal' && n % 3 === 2) ink([-13, 0, 13].map(d => L([[x + d, y - 22 + Math.abs(d) * .5], [x + d, y + 22 - Math.abs(d) * .5]])).flat(), 4)
    if (k === 'heart' || k === 'c0') { dot(x, y, 9); ring(6, (_, a) => ink(L([pol(x, y, 19, a), pol(x, y, 29, a)]), 5), 30) }
    // The paths are quilted along their seams; every leaf patch has the same small flower.
    if (k === 'path') ring(6, (_, a) => ink(L([pol(x, y, 32, a - 17), pol(x, y, 32, a + 17)]), 4))
    if (k === 'leaf') ring(6, (_, a) => ink(ARC(...pol(x, y, 23, a), 9, a - 62, a + 62), 4)) }
}),
scene('paisley', 'Paisley Shawl', () => {
  // A paisley is a row of circles on a way that curls in more and more, each a little smaller; every layer keeps an even distance from the edge.
  const W = 200, q0 = [0, 0], w = way([[0, 0], ...span(90, i => { const t = (i + .5) / 90, a = (-90 + 262 * t ** 2) * Math.PI / 180; q0[0] += Math.cos(a) * 770 / 90; q0[1] += Math.sin(a) * 770 / 90; return [...q0] })], true), wide = u => 7 + (W - 7) * (1 - u) ** 1.2, row = (a = 0) => span(130, (_, t) => { const u = a + (1 - a) * t, q = w.at(u); return [q.x, q.y, wide(u)] })
  const loop = (h, a = 0) => { const l = iso(deep(row(a)), h, -230, -480, 420, 230, 4)[0]; return way([...l, l[0]], true) }, even = (v, gap) => { const n = Math.round(v.all / gap); return span(n, i => { const q = v.at(i / n); return [q.x, q.y] }) }, layer = (h, a) => B(even(loop(h, a), 15))
  const bud = (c, c2, x, y, k, a) => at('bud', x, y, k, a, () => { r(c2, TF(LF(104, 70), 0, 0, 1, -44)); r(c2, TF(LF(104, 70), 0, 0, 1, 44)); r(c, SY('0,-118! 34,-74 38,-28 0,8!')) })
  // A twig; every leaf is [place, side, length].
  const twig = (t, list) => { const v = way(t); ink(OFF(v, 0), 8); list.forEach(([u, s, l], i) => { const q = v.at(u); r(i % 2 ? 'G' : 'M', TF(LF(l, l * .74), q.x, q.y, 1, q.a + 90 + s * 56)) }) }
  bg('R'); for (const f of [1, -1]) at('side', C, 0, [f, 1], 0, () => {
    twig('0,1078 60,1040 160,1026 290,1040 420,1040 540,1004 632,930', [[.4, -1, 104], [.53, -1, 108], [.68, -1, 108], [.8, 1, 96]]); bud('O', 'P', 632, 934, .84, 38); ink(O('176,1026 164,980 150,906'), 9); bud('O', 'P', 150, 912, .82, 0)
    at('more', 0, 0, 1, 0, () => { r('M', TF(LF(92, 70), 164, 984, 1, 56)) })
    // A spray that grows out of the upper corner, and runs along the edge.
    ink(O('770,-20 710,80 628,176'), 9); twig('672,126 590,46 470,50 340,60 262,92', [[.36, -1, 92], [.56, -1, 100], [.76, -1, 104]]); bud('O', 'P', 268, 88, .94, -116)
    each(3, i => r(i % 2 ? 'M' : 'G', TF(LF(142, 84), 622, 186, 1, [-170, 152, -100][i]))); ring(6, (_, a) => r('P', TF(RP(98, 84), 622, 186, 1, a))); r('Y', E(622, 186, 36)); dot(622, 186, 9)
    at('p', -430, 676, 1, 0, () => {
      // Scallops from the tip all the way round to the tip: large below, small at the ends, each as wide as its share of the way.
      const edge = loop(0), tip = w.off(1, 0), t0 = span(400, i => i / 400).reduce((a, u) => { const q = edge.at(u), d = Math.hypot(q.x - tip[0], q.y - tip[1] - 13); return d < a[1] ? [u, d] : a }, [0, 1e9])[0]
      const a = 128, b = edge.all - 420, size = d => 22 + 2 * d / edge.all + 24 * Math.sin(Math.PI * Math.max(0, Math.min(1, d / edge.all))) ** .8, list = []; let d = a; while (list.length < 21) { const q = size(d + size(d)); list.push([d, q]); d += 2 * q } const k = (b - a) / (d - a)
      list.forEach(([e, q], i) => { const p = edge.at((t0 + (a + (e - a + q) * k) / edge.all) % 1), z = q * k, s = 1; r(i % 2 ? 'O' : 'Y', E(p.x + s * p.ty * -z * .42, p.y - s * p.tx * -z * .42, z * 1.02)); list[i].push(p, z) })
      // Beads that carry the row on to the tip.
      each(4, i => { const p = edge.at((t0 + (104 - i * 26) / edge.all) % 1); dot(p.x - p.ty * 19, p.y + p.tx * 19, 8.5 - i * 1.4) })
      bold(() => r('S', layer(0)), 4); r('U', layer(34)); even(loop(56), 40).forEach((p, i, l) => l.every((q, k) => k === i || Math.hypot(p[0] - q[0], p[1] - q[1]) > 36) && dot(...p, 6)); r('Y', layer(78))
      // In the field a rose, and over it a long leaf that bends with the neck.
      const leaf = layer(100, .27); r('G', leaf); const rib = way(span(20, (_, t) => { const q = w.at(.25 + .27 * t); return [q.x, q.y] })); short(leaf, () => { ink(OFF(rib, 0, 0, .66), 6); each(2, i => { const q = rib.at(.1 + i * .2); for (const s of [-1, 1]) ink(L([pol(q.x, q.y, 7, q.a + s * 48), pol(q.x, q.y, 40 - i * 8, q.a + s * 48)]), 5) }) }, 12)
      shareAt(0, 0, 8, i => r(i % 2 ? 'P' : 'R', TF(RP(102, 86), 0, 0)), 0, 300); r('O', E(0, 0, 36)); dot(0, 0, 9); ring(8, (_, t) => ink(L([pol(0, 0, 52, t - 90), pol(0, 0, 72, t - 90)]), 5)) })
  })
  // The flower that both of them lean over.
  ink(L('750,1080 750,700'), 9); at('mid', C, 0, 1, 0, () => { each(3, i => pair(i % 2 ? 'M' : 'G', TF(LF(112 - i * 8, 76), 0, 1000 - i * 84, 1, 52))); pair('P', TF(LF(160, 100), 0, 732, 1, 62)); pair('O', TF(LF(190, 108), 0, 732, 1, 30)); r('Y', TF(LF(206, 120), 0, 732)); r('G', SY('0,692! 40,732 26,766 0,778'))
    ink(L('0,-10 0,90'), 9); pair('G', TF(LF(118, 80), 0, 70, 1, 98)); pair('O', TF(LF(150, 92), 0, 84, 1, 140)); r('P', TF(LF(176, 104), 0, 80, 1, 180)); ink(L('0,122 0,196'), 5) })
  // The end of the shawl: a band of small paisleys between two cords, and the fringe.
  r('U', Q(-10, 1096, 1520, 250)); each(5, i => { const x = 150 + i * 300; at('small', i % 2 ? x + 14 : x - 14, i % 2 ? 1194 : 1262, 1, i % 2 * 180, () => { const c = row().slice(0, 114).map(([x, y, q]) => [x * .25, y * .25, 7 + (q - 13) * .235]), l = h => { const p = iso(deep(c), h, -80, -130, 120, 80, 4)[0]; return B(even(way([...p, p[0]], true), 9)) }; bold(() => r(i % 2 ? 'P' : 'Y', l(0)), 3); r(i % 2 ? 'G' : 'R', l(27)); dot(0, 0, 7) }); if (i < 4) { r('S', NG(x + 150, 1228, 54, 4)); dot(x + 150, 1228, 8); at('gem', x + 150, 1228, 1, 0, () => { for (const a of [0, 180]) r('M', TF(LF(50, 78), 0, a ? 46 : -46, 1, a)) }) } })
  for (const y of [1082, 1330]) { r('S', Q(-10, y, 1520, 44)); each(30, i => ink(L([[i * 50 + 16, y + 31], [i * 50 + 34, y + 13]]), 5)) }
  at('hem', 0, 0, 1, 0, () => r('L', Q(-10, 1374, 1520, 140))); ink(L('-10,1374 1510,1374'), 6)
  each(15, i => { const x = i * 100; r(i % 2 ? 'O' : 'Y', B(K([[x + 50, 1374, 1], [x + 76, 1400], [x + 76, 1418], [x + 90, 1484, 1], [x + 10, 1484, 1], [x + 24, 1418], [x + 24, 1400]]))); ink(span(3, k => L([[x + 34 + k * 16, 1456], [x + 31 + k * 19, 1484]])).flat(), 4); at('knot', x + 50, 0, 1, 0, () => r(i % 2 ? 'G' : 'R', B('0,1374! 36,1394 26,1420! -26,1420! -36,1394'))) })
}),
scene('scallopfans', 'Art Deco Fans', () => {
  // Everything is drawn round one pivot, in shares of 20 degrees: a great fan of nine blades, and behind it rows of scales that grow
  // outwards by the same measure, each scale over the gap between two of the row before.
  const px = C, py = 1110, st = 20, cap = Math.tan(Math.PI / 18), over = (a, R, k, foot) => { const h = st / 2 * k, tip = R - (1 - k) * R * cap * .35; return P([pol(px, py, foot, a - h), ...span(25, (_, t) => { const v = Math.PI * (1 - t); return pol(px, py, tip + R * cap * k * Math.sin(v), a + h * Math.cos(v)) }), pol(px, py, foot, a + h)]) }
  bg('U'); const R = [500, 600, 800, 1400]
  for (let j = 3; j > 0; j--) { const cs = [['U', 'K', 'S'], ['O', 'Y', 'R'], ['U', 'S', 'K']][j - 1]; each(j % 2 ? 10 : 9, i => { const a = 180 + i * st + (j % 2 ? 0 : st / 2), foot = R[j - 1] * .97; r(j === 3 && i % 2 ? 'L' : cs[0], over(a, R[j], 1, foot)); r(cs[1], over(a, R[j], .7, foot)); r(cs[2], over(a, R[j], .36, foot)); a % 180 && j < 3 && dot(...pol(px, py, R[j] * 1.14, a), R[j] * .0115) }) }
  // The great fan: nine blades with round tips, a jewel in each tip, a long leaf or a ladder of arrows below it.
  bold(() => each(9, i => r(i % 2 ? 'S' : 'Y', over(190 + i * st, R[0], 1, 0))), 6)
  each(9, i => { const a = 190 + i * st, p = q => pol(px, py, q, a); r('U', E(...p(512), 42)); dot(...p(512), 13)
    if (i % 2) { r('R', TF(LF(236, 78), ...p(222), 1, a + 90)); ink(L([p(262), p(400)]), 5) } else for (const [q, u, v, o] of [[256, 26, 46, 20], [328, 36, 46, 24], [404, 48, 48, 26]]) { const put = () => r('O', P([p(q + v), pol(...p(q + v - o), u, a + 90), pol(...p(q - o - 6), u, a + 90), p(q - 6), pol(...p(q - o - 6), u, a - 90), pol(...p(q + v - o), u, a - 90)])); q === 404 ? at('arrow', 0, 0, 1, 0, put) : put() } })
  // Its heart: a rising sun in two rings.
  bold(() => r('R', SEC(px, py, 0, 196, 180, 360)), 2); each(9, i => r(i % 2 ? 'Y' : 'O', SEC(px, py, 0, 164, 180 + i * st, 200 + i * st))); r('U', SEC(px, py, 0, 74, 180, 360)); each(3, i => ink(L([pol(px, py, 26, 225 + i * 45), pol(px, py, 50, 225 + i * 45)]), 6))
  // It stands on a frieze: a beaded bar, a row of five small fans, and a bar of steps at the foot of the page.
  r('L', Q(-20, 1170, 1540, 270)); each(5, i => { const x = 150 + i * 300, y = 1412; if (i < 4) { r('U', TF(SY('0,-206! 43,-116 40,-40 28,0!'), x + 150, y)); ink(L([[x + 150, y - 92], [x + 150, y - 160]]), 5) }
    // The fans are as high as the frieze; two kinds take turns: round blades, and pointed ones.
    const tall = sh => TF(sh, x, y, [1, 1.52]), odd = i % 2; bold(() => each(5, k => r(odd ? 'KS'[k % 2] : 'YO'[k % 2], tall((() => { const a = 198 + k * 36, h = 18; return P([[0, 0], ...(odd ? [pol(0, 0, 88, a - h), pol(0, 0, 130, a), pol(0, 0, 88, a + h)] : span(17, (_, t) => { const v = Math.PI * (1 - t); return pol(0, 0, 98 + 30 * Math.sin(v), a + h * Math.cos(v)) }))]) })()))), 3); r(odd ? 'O' : 'R', tall(SEC(0, 0, 0, 58, 180, 360))); at('core', 0, 0, 1, 0, () => r(odd ? 'R' : 'Y', tall(SEC(0, 0, 0, 30, 180, 360)))); each(5, k => ink(tall(L([pol(0, 0, 76, 198 + k * 36), pol(0, 0, 102, 198 + k * 36)])), 5)) })
  bold(() => r('S', Q(-20, py, 1540, 66)), 3); each(20, i => dot(37.5 + i * 75, py + 33, 11))
  bold(() => r('U', Q(-20, 1412, 1540, 110)), 3); each(12, i => { r(i % 2 ? 'O' : 'Y', TF(NG(0, 0, 32, 4), 62.5 + i * 125, 1457, [1.25, 1])); if (i) dot(i * 125, 1457, 8) })
}),
scene('seigaiha', 'Blue Sea Waves', () => {
  const R = 187.5
  // Two koi circle round each other, each with a bend and patches of its own. u runs from the snout to the root of the tail.
  const W = 102, cap = (a, v, b) => Math.max(a, Math.min(b, v)), half = u => W * (u < .3 ? Math.sin(Math.PI / 2 * cap(0, u / .3, 1) ** .55) : 1 - .75 * Math.sin(Math.PI / 2 * cap(0, (u - .3) / .64, 1)) ** 2)
  const bends = [way([...span(12, (_, t) => pol(C, C, 412, 199 + t * 92)), [1010, 424], [1108, 494], [1214, 536]]), way('1206,884 1156,968 1066,1042 950,1082 824,1084 700,1052 588,1012 482,1002 384,1034 302,1096')]
  const LONG = '-44,-10! -40,54 -8,124 50,176 112,196 158,176 172,128 154,80 116,40 56,-10!', SHORT = '-40,-10! -14,60 40,130 112,178 158,178 170,140 140,80 96,36 44,-10!', TAIL = '-30,-25! 0,-25 40,-36 110,-82 196,-124 242,-122 236,-70 204,0! 236,70 242,122 196,124 110,82 40,36 0,25 -30,25!'
  // Where the fins, the tail and the barbels of a fish are: [outline, x, y, scale, angle].
  const parts = w => [...[1, -1].flatMap(s => [[LONG, .25, 1], [SHORT, .6, .72]].map(([t, u, k]) => [t, ...w.off(u, s * half(u) * .72), [k, s * k], w.at(u).a])), [TAIL, w.at(1).x, w.at(1).y, [1, 1], w.at(1).a]]
  const barbel = (w, s) => { const p = w.off(.014, s * 38), q = w.at(0).a + 180; const b = w === bends[1] ? s > 0 ? 18 : 24 : 0; return [p, pol(...p, 34, q - s * (8 - b)), pol(...p, 66, q - s * (26 - b)), pol(...p, 90, q - s * (50 - b))] }
  // The pattern of the waves keeps clear of the fish, so that no dot or dash is cut by them.
  const edge = bends.flatMap(w => [...span(80, (_, t) => [1, -1].map(s => w.off(t, s * half(t)))).flat(), ...[1, -1].flatMap(s => smooth(barbel(w, s), 14)), ...parts(w).flatMap(([t, x, y, [kx, ky], a]) => { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); return smooth(t.replaceAll('!', ''), 60).map(([u, v]) => [x + u * kx * c - v * ky * n, y + u * kx * n + v * ky * c]) })])
  const clear = (...l) => l.every(([x, y]) => edge.every(([a, b]) => Math.hypot(x - a, y - b) > 25))
  bg('K'); each(18, j => each(5, i => { const x = (i * 2 + (j % 2)) * R, y = 40 + j * R / 2; r(j % 2 ? 'U' : 'K', E(x, y, R)); r(j % 2 ? 'M' : 'L', E(x, y, R * .74))
    if (j % 3 === 2) each(7, k => { const p = pol(x, y, R * .6, 270 + (k - 3) * 15); if (clear(p)) dot(...p, 6) }); if (j % 3 === 1) each(4, k => { const a = 225 + k * 25; if (clear(...[0, 7.5, 15].map(b => pol(x, y, R * .58, a + b)))) ink(ARC(x, y, R * .58, a, a + 15), 5) }); if (j % 3 === 0) each(9, k => { const l = [pol(x, y, R * .82, 270 + (k - 4) * 14), pol(x, y, R * .92, 270 + (k - 4) * 14)]; if (clear(...l)) ink(L(l), 4) }) }))
  bends.forEach((w, i) => at('carp', 0, 0, 1, 0, () => at('carpbody', 0, 0, 1, 0, () => {
    const us = span(40, (_, t) => t ** 1.5), end = s => { const v = w.off(1, s * half(1)); v.corner = true; return v }, t = w.at(1)
    // The end of the body bulges into the tail, whose edges go on from its flanks.
    const body = B([...us.slice(0, -1).map(u => w.off(u, -half(u))), end(-1), ...[[.6, 13], [0, 20], [-.6, 13]].map(([h, d]) => [t.x + t.ty * h * half(1) + t.tx * d, t.y - t.tx * h * half(1) + t.ty * d]), end(1), ...us.slice(1, -1).map(u => w.off(u, half(u))).reverse()])
    const spot = (c, u, h, q) => { const p = w.at(u); r(c, B(q.map(([x, y]) => { const a = p.a * Math.PI / 180, s = w.off(u, h); return [s[0] + x * Math.cos(a) - y * Math.sin(a), s[1] + x * Math.sin(a) + y * Math.cos(a)] }))) }
    for (const s of [1, -1]) ink(O(barbel(w, s)), 10)
    bold(() => {
      // Fans of fins: they grow out of the flank, sweep back and end in a round edge.
      parts(w).forEach(([o, x, y, k, a], j) => at(j < 4 ? 'carpfin' : 'carptail', x, y, k, a, () => { const f = B(o); r('Y', f); short(f, () => ink((j > 3 ? [O('52,-24 130,-64 214,-106'), O('62,-9 140,-30 212,-58'), O('62,9 140,30 212,58'), O('52,24 130,64 214,106')] : o === LONG ? [L('-20,46 40,150'), L('0,40 84,166'), L('18,34 122,150'), L('36,28 134,108')] : [L('2,48 96,154'), L('20,40 130,154'), L('38,34 134,114')]).flat(), 4 / Math.abs(k[0])), 16) }))
      r(i ? 'O' : 'S', body) }, 5)
    within(body, () => {
      if (i) { spot('S', .37, 58, [[-72, 40], [-66, -34], [-10, -58], [60, -44], [92, 0], [70, 60], [0, 80]]); spot('R', .66, -10, [[-104, 10], [-84, -60], [0, -86], [60, -70], [84, 0], [60, 70], [-20, 30]]) } else { spot('R', .42, -52, [[-90, 20], [-60, -70], [40, -90], [120, -60], [100, 20], [40, 46], [-30, 74]]); spot('O', .68, 14, [[-70, 0], [-46, -80], [50, -80], [96, 0], [60, 80], [-40, 70]]) }
      const q = w.at(0).a + 180, g = [[.19, -W - 20], [.225, -56], [.24, 0], [.225, 56], [.19, W + 20]].map(([u, h]) => w.off(u, h)), f = [-1, 1].map(s => pol(...w.off(0, -s * 160), 60, q)); r(i ? 'S' : 'O', [...O(g), ['L', ...f[0]], ['L', ...f[1]], ['Z']])
      spot('R', i ? .165 : .15, 0, i ? [[-46, 0], [-22, -30], [10, -56], [38, -40], [32, 0], [38, 40], [10, 56], [-22, 30]] : [[-34, -26], [0, -40], [34, -26], [42, 4], [22, 36], [-16, 34], [-40, 12]]) })
    // Scales in full rows, each set between two of the row before; none under the fin of the back.
    const top = u => 28 * Math.max(0, Math.sin(Math.PI * cap(0, (u - .33) / .36, 1))) ** .6
    each(24, k => { const u = .275 + k * .0275, h = half(u); for (let m = -4; m <= 4; m++) { const e = (m + (k % 2 ? .5 : 0)) * 30; if (Math.abs(e) > h - 14 || u > .3 && u < .72 && Math.abs(e) < top(u) + 14) continue; const p = w.off(u, e), a = w.at(u).a; ink(ARC(...p, 12, a - 62, a + 62), 4) } })
    r('Y', RIB(w, u => -top(u), top, .33, .69)); each(5, k => { const u = .39 + k * .05; ink(L([w.off(u, -12), w.off(u + .02, 10)]), 4) }); ink(body, 7)
    // The eyes sit at the sides of the head, the nostrils near the snout.
    for (const s of [1, -1]) { dot(...w.off(.095, s * 46), 14, 10, w.at(.095).a + s * 20); dot(...w.off(.034, s * 17), 5) } })))
}),
scene('tangramtiles', 'Tangram Animals', () => {
  // Four animals, each from the seven pieces of one square: two large, one middle and two small triangles, a square and a parallelogram.
  const sign = p => Math.sign(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0)), q = Math.SQRT2, set = 'ROYGUPO', animal = (x, y, k, pieces, more) => at('animal', x, y, k, 0, () => { bold(() => pieces.forEach((p, i) => r(more.colors?.[i] || set[i], P(p))), 7); pieces.forEach((p, i) => { if (more.plain?.includes(i)) return
    // Every piece is cut from its own cloth: dots, stripes, checks, crosses, waves, stitches.
    const e = inset(p, .24), reach = (p, k, v) => { const h = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return a[k] > v !== b[k] > v ? [a[1 - k] + (b[1 - k] - a[1 - k]) * (v - a[k]) / (b[k] - a[k])] : [] }); return h.length ? [Math.min(...h), Math.max(...h)] : [0, 0] }, near = ([x, y]) => Math.min(...p.map((a, k) => { const b = p[(k + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l * sign(p) })), c = p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length], [0, 0]), spots = (d, h) => grid(17, 17, (u, v) => { const a = [c[0] + (u - 8 + (v % 2 ? .5 : 0)) * d, c[1] + (v - 8) * d]; if (near(a) > h) f(a) }); let f
    if (i === 0) { f = a => dot(...a, .075); spots(.38, .22) } if (i === 1) each(17, k => { const v = c[0] + (k - 8) * .48, [lo, hi] = reach(e, 0, v); if (hi - lo > .36) ink(L([[v, lo], [v, hi]]), 5) })
    if (i === 2) { f = ([x, y]) => ink([L([[x - .1, y], [x + .1, y]]), L([[x, y - .1], [x, y + .1]])].flat(), 5); spots(.4, .24) } if (i === 3 || i === 4) sew([...e, e[0]], .26, .15, 4)
    if (i === 5) each(9, k => { const v = c[1] + (k - 4) * .46, [lo, hi] = reach(e, 1, v), n = Math.floor((hi - lo - .12) / .4); if (n > 0) ink(O(span(n * 2 + 1, m => [(lo + hi) / 2 + (m - n) * .2, v + (m % 2 ? .07 : -.07)])), 5) }); if (i === 6) each(17, k => { const v = c[1] + (k - 8) * .48, [lo, hi] = reach(e, 1, v); if (hi - lo > .36) ink(L([[lo, v], [hi, v]]), 5) }) }); more.draw() })
  const T0 = 56, S = 750, tile = (i, j, c, band, sq, rim, f, g) => at('tile', i * S, j * S, 1, 0, () => { r(band, Q(0, 0, S, S)); each(4, k => at('rim', S / 2, S / 2, 1, k * 90, () => { r(sq, Q(-S / 2, -S / 2, T0, T0)); rim(-S / 2 + T0, -S / 2, (S - 2 * T0) / 10) })); within(Q(T0, T0, S - 2 * T0, S - 2 * T0), () => { r(c, Q(T0 - 5, T0 - 5, S, S)); f() }); ink(Q(T0, T0, S - 2 * T0, S - 2 * T0), 9); if (g) g() })
  tile(0, 0, 'S', 'R', 'Y', (x, y, w) => each(10, i => ink(P([[x + i * w + 16, y + 40], [x + (i + .5) * w, y + 14], [x + (i + 1) * w - 16, y + 40]]), 2, true)), () => {
    // The cat sits on a rug by the window.
    r('K', Q(474, 92, 184, 206)); ink(L('566,92 566,298'), 7); ink(L('474,184 658,184'), 7); r('Y', Q(452, 296, 228, 36)); r('O', P('606,296 594,232 538,232 526,296'.split(' ').map(q => q.split(',').map(Number)))); each(3, i => r('G', TF(LF([88, 108, 88][i], 50), 566, 234, 1, (i - 1) * 42)))
    r('M', Q(0, 566, 750, 200)); r('P', E(340, 622, 260, 54)); at('rug', 0, 0, 1, 0, () => r('Y', E(340, 622, 218, 29))); r('U', E(602, 596, 54)); short(E(602, 596, 54), () => ink([O('546,574 596,584 654,624'), O('566,552 624,574 660,596'), O('550,614 596,624 630,656')].flat(), 5), 13) })
  tile(1, 0, 'K', 'P', 'O', (x, y, w) => each(10, i => { ink(ARC(x + (i + .5) * w, y + 42, 24, 180, 360), 5); dot(x + (i + .5) * w, y + 36, 6) }), () => {
    // The swan on the lake.
    r('M', B('0,440! 130,380 260,420 420,360 600,410 750,370! 750,560! 0,560!')); each(4, i => { const w = way(span(9, k => [20 + k * 90, 500 + i * 60 + (k % 2 ? -11 : 11)])); r('UKUK'[i], [...OFF(w, 0), ['L', 750, 760], ['L', 0, 760], ['Z']]) })
    r('S', [['M', 300, 170], ['C', 270, 170, 268, 122, 306, 122], ['C', 304, 84, 362, 74, 374, 102], ['C', 396, 74, 444, 86, 440, 122], ['C', 484, 118, 486, 170, 456, 170], ['Z']]); // Two cattails that rise wide apart from a clump of broad leaves, and a lily pad.
    each(2, i => { const x = [108, 182][i], y = [410, 446][i], a = [-5, 5][i]; ink(O([pol(x, y, 86, a + 90), [[112, 174][i], 580], [[122, 156][i], 660]]), 7); ink(L([[x, y], pol(x, y, 26, a - 90)]), 6); r('O', TF(RR(-18, 0, 36, 90, 17), x, y, 1, a)) })
    r('G', [['M', 544, 640], ['L', 578, 611], ['C', 652, 612, 662, 668, 548, 670], ['C', 424, 668, 436, 612, 522, 609], ['Z']])
    at('reed', 0, 0, 1, 0, () => { each(3, i => r('GMG'[i], TF(LF([176, 158, 164][i], [78, 70, 78][i]), 137 + [-30, 0, 22][i], 700, 1, [-17, 2, 23][i]))) }) }, () => { r('Y', E(588, 170, 46)); ring(12, (_, a) => ink(L([pol(588, 170, 58, a), pol(588, 170, 76, a)]), 6)) })
  tile(0, 1, 'M', 'G', 'Y', (x, y, w) => ink(O(span(41, i => [x + i * w / 4, y + 28 + 13 * Math.sin(i * Math.PI / 4)])), 6), () => {
    // The fish over the sea floor.
    r('S', B('0,630! 160,604 380,626 560,604 750,630! 750,750! 0,750!')); each(5, i => r(i % 2 ? 'P' : 'G', TF(LF([110, 146, 104, 112, 96][i], 56), [124, 140, 156, 590, 608][i], 658, 1, [-26, 0, 26, -14, 20][i]))); r('O', TF(B(span(10, i => pol(0, 0, i % 2 ? 26 : 50, i * 36 - 90))), 372, 642, .8, 14)); each(3, i => dot([266, 292, 476][i], [676, 660, 668][i], [7, 5, 6][i])) }, () => at('bubble', 0, 0, 1, 0, () => each(3, i => { const x = [122, 168, 122][i], y = [226, 162, 104][i], q = [32, 26, 21][i]; r('K', E(x, y, q)) })))
  tile(1, 1, 'L', 'O', 'U', (x, y, w) => each(10, i => { ink(NG(x + (i + .5) * w, y + 28, i % 2 ? 7 : 15, 4), 2, true) }), () => {
    // The rabbit in the clover by moonlight.
    r('Y', TF([['M', 30, -95], ['C', -150, -120, -150, 120, 30, 95], ['C', -50, 50, -50, -50, 30, -95], ['Z']], 206, 214, .84, -20)); each(4, i => r('Y', STAR([380, 128, 330, 600][i], [150, 392, 318, 150][i], [36, 30, 30, 34][i]))); r('G', B('0,552! 200,530 460,548 750,520! 750,750! 0,750!'))
    // Clover, turned this way and that, and grass between.
    for (const [x, y, k, a] of [[118, 618, .78, -8], [222, 644, .72, 6], [628, 628, .8, -4]]) { ink(O([[x + a, 690], [x + a * .4, y + 34], [x, y]]), 7); each(3, i => r('M', TF(SY('0,-4! 27,-30 31,-56 14,-68 0,-55!'), x, y, k, i * 120 + a))) }
    for (const [x, y, k] of [[300, 676, 1], [346, 668, .74], [430, 680, .8], [474, 672, 1], [520, 680, .74]]) ink([O([[x - 20 * k, y - 36 * k], [x - 12 * k, y - 16 * k], [x - 6 * k, y]]), L([[x, y - 52 * k], [x, y]]), O([[x + 20 * k, y - 32 * k], [x + 12 * k, y - 14 * k], [x + 6 * k, y]])].flat(), 6) })
  const face = (x, y) => { dot(x - .34, y, .1); dot(x + .34, y, .1); ink(P([[x - .12, y + .24], [x + .12, y + .24], [x, y + .38]]), 4) }
  animal(330, 260, 84, [[[-q, q], [-q, 3 * q], [q, 3 * q]], [[-q, q], [q, q], [q, 3 * q]], [[0, 0], [q, q], [-q, q]], [[-2, 0], [-2, -2], [-1, -1]], [[0, 0], [0, -2], [-1, -1]], [[0, 0], [-1, 1], [-2, 0], [-1, -1]], [[q, 3 * q], [q, 3 * q - 2], [q + 1, 3 * q - 3], [q + 1, 3 * q - 1]]], { colors: 'ROYGUPG', plain: [5], draw: () => { face(-1, -.12); for (const s of [1, -1]) ink([L([[-1 + s * .3, .2], [-1 + s * .62, .15]]), L([[-1 + s * .28, .32], [-1 + s * .52, .36]])].flat(), 4) } })
  animal(750 + 216, 592, 66, [[[0, -2], [4, -2], [2, 0]], [[4, 0], [4, -4], [6, -2]], [[2, 0], [4, -2], [4, 0]], [[0, -2], [2, -2], [1, -3]], [[0, -4], [-1, -5], [-2, -4]], [[0, -4], [1, -5], [0, -6], [-1, -5]], [[0, -2], [1, -3], [1, -5], [0, -4]]], { plain: [3, 4, 5], draw: () => dot(-.1, -5.05, .13) })
  animal(296, 750 + 370, 88, [[[-2, 0], [2, 0], [0, -2]], [[-2, 0], [2, 0], [0, 2]], [[0, -2], [2, -2], [2, 0]], [[0, -2], [2, -2], [1, -3]], [[1, 1], [2, 0], [2, 2]], [[2, 0], [3, -1], [4, 0], [3, 1]], [[2, -2], [3, -3], [3, -1], [2, 0]]], { plain: [0, 1], draw: () => { dot(-.9, -.5, .15); ink(E(-.9, -.5, .28), 5); ink(O([[-1.62, .12], [-1.36, .26], [-1.02, .22]]), 5); each(3, i => each(3 - i, k => ink(ARC(.1 + i * .42, .3 + k * .42 + i * .1, .16, -80, 80), 5))); each(2, i => ink(L([[.2 + i * .5, -1.5 + i * .3], [.5 + i * .5, -.3]]), 5)) } })
  animal(750 + 214, 750 + 560, 64, [[[0, 0], [4, 0], [2, -2]], [[4, 0], [2, -2], [4, -4]], [[4, -4], [4, -2], [6, -4]], [[4, -4], [6, -4], [5, -5]], [[4, 0], [4, -q], [4 + q, 0]], [[0, 0], [1, -1], [0, -2], [-1, -1]], [[4, -4], [5, -5], [5, -7], [4, -6]]], { colors: 'ROYGPPO', plain: [3, 4], draw: () => { dot(4.95, -4.42, .14) } })
  ink(L('750,0 750,1500'), 14); ink(L('0,750 1500,750'), 14)
}),
scene('truchet', 'Winding Truchet Paths', () => {
  // Tiles with two arcs (a, b) or a crossing (x). The bands are followed from tile to tile and drawn whole; at a crossing the
  // lower one ends beside the upper one. The rule for "over" makes every band go over and under in turn.
  const N = 6, q = 250, hw = 44, quarter = ['bax', 'axb', 'xbx'], kind = (i, j) => { const k = quarter[Math.min(j, N - 1 - j)][Math.min(i, N - 1 - i)]; return k === 'x' || (i < N / 2) === (j < N / 2) ? k : k === 'a' ? 'b' : 'a' }
  const go = { a: { N: 'W', W: 'N', S: 'E', E: 'S' }, b: { N: 'E', E: 'N', S: 'W', W: 'S' }, x: { N: 'S', S: 'N', E: 'W', W: 'E' } }, step = { N: [0, -1, 'S'], S: [0, 1, 'N'], E: [1, 0, 'W'], W: [-1, 0, 'E'] }, side = { N: [.5, 0], S: [.5, 1], E: [1, .5], W: [0, .5] }, done = new Set(), runs = []
  const trace = (i, j, from) => { let run = [], first = [i, j, from] + '', closed = false; const parts = []
    for (;;) { const key = [i, j, from] + ''; if (i < 0 || j < 0 || i >= N || j >= N) break; if (done.has(key)) { closed = key === first; break } const k = kind(i, j), to = go[k][from]; done.add(key); done.add([i, j, to] + '')
      const A = side[from], Z = side[to], pt = ([u, v]) => [(i + u) * q, (j + v) * q]
      if (k === 'x') { const under = ((i + j) % 2 === 0) !== (from === 'N' || from === 'S'); if (under) { const e = hw / q, lo = mid(pt(A), pt(Z), .5 - e), hi = mid(pt(A), pt(Z), .5 + e); run.push(pt(A), lo); parts.push(run); run = [hi, pt(Z)] } else run.push(pt(A), pt([.5, .5]), pt(Z)) }
      else { const c = [A[0] === .5 ? Z[0] : A[0], A[1] === .5 ? Z[1] : A[1]], a0 = Math.atan2(A[1] - c[1], A[0] - c[0]), a1 = Math.atan2(Z[1] - c[1], Z[0] - c[0]); let d = a1 - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; for (let s = 0; s <= 16; s++) run.push(pt([c[0] + .5 * Math.cos(a0 + d * s / 16), c[1] + .5 * Math.sin(a0 + d * s / 16)])) }
      const [di, dj, f] = step[to]; i += di; j += dj; from = f }
    parts.push(run); if (closed && parts.length > 1) { parts[0] = [...parts.pop(), ...parts[0]] } runs.push({ parts, closed: closed && parts.length === 1 }) }
  each(N, i => { trace(i, 0, 'N'); trace(i, N - 1, 'S'); trace(0, i, 'W'); trace(N - 1, i, 'E') }); each(N, j => each(N, i => 'NESW'.split('').forEach(f => { if (!done.has([i, j, f] + '')) trace(i, j, f) })))
  bg('S')
  // Ropes that cross have different colors. The four loops have two seams, the others one.
  const cs = 'URRURLURRUURLGUO'
  // Between the ropes: a large flower in the middle, daisies round it, then buttons and small leaves.
  each(N + 1, j => each(N + 1, i => { const x = i * q, y = j * q, d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); if (d === 1 && (i + j) % 2) at('daisy', x, y, 1, 0, () => ring(6, (_, a) => r('P', TF(RP(64, 56), 0, 0, 1, a)))); if ((i + j) % 2) { r(d === 1 ? 'Y' : 'M', E(x, y, d === 1 ? 26 : 42)); if (d === 2) dot(x, y, 9) } else if (!d) { ring(4, (_, a) => r('Y', TF(LF(88, 76), x, y, 1, a + 45))); at('heart', x, y, 1, 0, () => { ring(4, (_, a) => r('R', TF(LF(68, 62), 0, 0, 1, a))); r('M', E(0, 0, 25)) }) } else { ring(4, (_, a) => r('Y', TF(LF(66, 52), x, y, 1, a + 45))) } }))
  runs.filter(u => u.parts[0].length > 1).forEach(({ parts, closed }, n) => parts.forEach(p => { const clean = p.filter((a, i) => !i || Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > .5); if (clean.length < 2) return; const w = way(clean, true)
    const c = cs[n]
    if (closed) { const o = span(48, i => w.off(i / 48, hw)), e = span(48, i => w.off(i / 48, -hw)).reverse(); r(c, [...B(o), ...B(e)], 8) } else r(c, RIB(w, -hw, hw), 8)
    if (n < 12) stitch(w, 34, 18, 0, 6); else for (const s of [18, -18]) stitch(w, 34, 18, s, 5) }))
}),
scene('azulejo', 'Azulejo Panel', () => {
  // Five tiles by five: a border of sixteen, and nine in the middle that together carry one great ornament.
  bg('S'); const q = 300; grid(5, 5, (i, j) => { if (i < 4 && (j === 0 || j === 4)) ink(L([[q * (i + 1), q * j], [q * (i + 1), q * j + q]]), 6); if (j < 4 && (i === 0 || i === 4)) ink(L([[q * i, q * (j + 1)], [q * i + q, q * (j + 1)]]), 6) })
  each(4, k => at('side', C, C, 1, k * 90, () => {
    // Edge tiles: a half rosette that stands on the inner line. Corner tiles: a flower.
    each(3, i => at('edge', (i - 1) * q, -454, .87, 0, () => { r('U', SEC(0, 0, 0, 140, 180, 360)); within(SEC(0, 0, 0, 200, 180, 360), () => { each(3, j => within(SEC(0, 0, 0, 300, 180 + j * 60, 240 + j * 60), () => r('K', TF(LF(114, 150), 0, 0, 1, (j - 1) * 60)))); r('O', E(0, 0, 44)) }); each(3, j => ink(L([pol(0, 0, 62, 210 + j * 60), pol(0, 0, 86, 210 + j * 60)]), 5)); ink(ARC(0, 0, 160, 222, 318), 5); at('sprout', 0, 0, 1, 0, () => { r('O', TF(LF(104, 76), 0, -186)) }); for (const s of [1, -1]) { r('K', TF(LF(104, 72), s * 44, -184, 1, s * 60)); dot(s * 128, -128, 8) } }))
    at('corner', -600, -600, 1, 0, () => { share(4, () => 0); each(4, j => r('K', TF(LF(136, 92), 0, 0, 1, j * 90 + 45))); each(4, j => { r('U', TF(LF(124, 96), 0, 0, 1, j * 90)); ink(L([pol(0, 0, 52, j * 90 - 90), pol(0, 0, 92, j * 90 - 90)]), 5) }); r('O', E(0, 0, 36)); dot(0, 0, 9) })
  }))
  // The frame stands on the joints of the tiles, with mitred corners.
  bold(() => each(4, k => r('Y', TF(P([[-450, -450], [450, -450], [414, -414], [-414, -414]]), C, C, 1, k * 90))), 0)
  at('middle', C, C, .9, 0, () => {
  // Scrolls out of the middle: one arm drawn once, mirrored, and turned four times.
  each(4, k => at('arm', 0, 0, .92, k * 90 + 45, () => { for (const f of [1, -1]) at('half', 0, 0, [f, 1], 0, () => {
      const s = way([[4, -230], [22, -300], [70, -392], [160, -436], ...coil(196, -330, 104, 40, -80, 300, 16)]); r('U', RIB(s, u => -22 + 10 * u, u => 22 - 10 * u)); r('O', E(196, -330, 27)); r('K', TF(LF(112, 78), 96, -424, 1, 20)) })
    r('U', TF(LF(226, 132), 0, -390)); r('S', TF(LF(136, 70), 0, -412)) }))
  each(4, k => at('axis', 0, 0, 1, k * 90, () => { r('K', TF(LF(170, 116), 0, -272)); ink(L('0,-310 0,-390'), 5) }))
  bold(() => r('Y', E(0, 0, 248)), 3); r('U', E(0, 0, 214)); shareAt(0, 0, 8, () => { r('K', TF(LF(206, 176), 0, 0)); ink(L('0,-150 0,-184'), 5) }, 22.5); shareAt(0, 0, 8, i => { r(i % 2 ? 'Y' : 'O', TF(LF(200, 140), 0, 0)); ink([L('0,-84 0,-150'), L('-16,-90 -20,-126'), L('16,-90 20,-126')].flat(), 4) }); r('S', E(0, 0, 50)); dot(0, 0, 10); ring(24, (_, a) => dot(...pol(0, 0, 231, a), 7)) })
}),
scene('snowlace', 'Lace Snowflake', () => {
  // Everything is drawn once and turned six times by sixty degrees; all branches leave their arm at sixty degrees too.
  const c6 = Math.cos(Math.PI / 6), rot = (p, a) => pol(0, 0, Math.hypot(...p), a + Math.atan2(p[1], p[0]) * 180 / Math.PI)
  bg('U')
  // A small flake as one outline: the edge of half an arm, mirrored and turned.
  const flake = q => { const half = [[.17, -.295], [.14, -.44], [.23, -.53], [.28, -.76], [.14, -.7], [.14, -.86], [0, -1.04]]; return P(span(6, i => [...half.map(([x, y]) => [-x, y]), ...half.slice(0, -1).reverse()].map(p => rot(p.map(v => v * q), i * 60))).flat()) }
  each(4, k => { const [x, y] = [[138, 138], [1362, 138], [1362, 1362], [138, 1362]][k]; r('S', TF(flake(118), x, y)); at('bud', x, y, 1, 0, () => r('Y', NG(0, 0, 22))) })
  // The doily: a hexagon with four whole scallops on every side.
  const R = 452, hex = q => NG(C, C, q), side = f => spin(6, 0, () => { const a = [0, -R], b = [R * c6, -R / 2]; each(4, i => f(mid(a, b, (i + .5) / 4), i)) }), e = R / 8
  bold(() => { side(p => r('S', E(...p, e * .99))); r('S', hex(R)) }, 4); side(p => r('K', E(...p, e * .99))); side(p => dot(p[0] + 24 * .5, p[1] - 24 * c6, 9)); r('S', hex(R)); r('L', hex(R))
  // In its rim a row of beads, in the middle a net whose threads run along the arms.
  spin(6, 0, () => { const q = R - 82, a = [0, -q], b = [q * c6, -q / 2]; each(5, i => r(i % 2 ? 'M' : 'Y', E(...mid(a, b, (i + 1) / 6), 24))) })
  const N = R - 124; r('K', hex(N)); each(6, k => at('net', C, C, 1, k * 60, () => { const u = [0, -N / 3], v = [N / 3 * c6, -N / 6], g = (i, j) => [u[0] * i + v[0] * j, u[1] * i + v[1] * j]; each(3, i => each(3 - i, j => i + j && (i + j < 2 ? r('K', P([g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)])) : r('M', P([g(i, j), g(i + 1, j), g(i, j + 1)]))))) })); ink(hex(N), 7)
  // Between the arms hang six round windows, each with a flower of ice.
  spin(6, 30, () => { bold(() => r('M', E(0, -606, 104)), 4); r('L', E(0, -606, 68)); r('S', STAR(0, -606, 50, 6, .56)); each(12, i => dot(...pol(0, -606, 86, i * 30 + 15), 6)) })
  // An arm: one outline of a bar, its point, and two pairs of branches.
  const w = 23, twig = (y, l) => { const d = [c6, -.5], n = [.5, c6]; return [[w, y + w * 1.1], [d[0] * (l - 24) + n[0] * w, y + d[1] * (l - 24) + n[1] * w], [d[0] * (l + 14), y + d[1] * (l + 14)], [d[0] * (l - 24) - n[0] * w, y + d[1] * (l - 24) - n[1] * w], [w, y - w * 1.55]] }
  const right = [[w, 0], ...twig(-498, 196), ...twig(-588, 112), [w, -626], [54, -650], [0, -732]], arm = P([...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])])
  bold(() => spin(6, 0, () => r('S', arm)), 4); spin(6, 0, () => { r('S', arm); at('tip', 0, 0, 1, 0, () => r('Y', P('0,-704 28,-655 0,-616 -28,-655'))); for (const y of [-498, -588]) { const l = y === -498 ? 168 : 84; ink([L([[0, y], [l * c6, y - l / 2]]), L([[0, y], [-l * c6, y - l / 2]])].flat(), 5) } ink(L('0,-582 0,-176'), 5) })
  // The heart: six long petals over the arms, six short ones between them, and a star.
  bold(() => { spin(6, 30, () => r('L', TF(LF(170, 104), 0, 0))); spin(6, 0, () => r('M', TF(LF(214, 108), 0, 0))) }, 3); spin(6, 0, () => ink([L('0,-100 0,-170'), L('-16,-96 -20,-134'), L('16,-96 20,-134')].flat(), 5)); r('Y', NG(C, C, 70)); r('S', STAR(C, C, 50, 6, .58))
}),
scene('kaleidoscope', 'Kaleidoscope', () => {
  // One wedge of thirty degrees and its mirror image, twelve in all. `on` puts a shape on the axis between two wedges, `both` beside it.
  const p = (R, a) => pol(0, 0, R, a - 90), on = (c, sh, a = 0) => spin(6, a, () => r(c, sh)), both = (c, sh, a = 0) => spin(6, a, () => pair(c, sh)), G = (c, ...q) => both(c, P(q.map(([R, a]) => p(R, a))))
  bg('K'); each(4, k => at('bed', C, C, 1, k * 90, () => { r('Y', E(-750, -750, 268)); r('R', E(-750, -750, 212)); each(2, i => r('G', TF(LF(200, 80), ...(i ? [-670, -476] : [-476, -670]), 1, i ? 194 : 76)))
    each(2, i => ink(L(i ? '-684,-424 -704,-346' : '-424,-684 -346,-704'), 5)); at('fan', -750, -750, 1, 0, () => { each(3, i => { const a = 19 + i * 26; r('SOS'[i], TF(LF(196, 86), 0, 0, 1, a + 90)); ink(L([pol(0, 0, 104, a), pol(0, 0, 150, a)]), 5) }); r('U', E(0, 0, 66)) }); ring(4, (i) => i < 3 && ink(L([pol(-750, -750, 232, 19 + i * 26), pol(-750, -750, 250, 19 + i * 26)]), 6)) }))
  bold(() => r('U', E(C, C, 726)), 6)
  // The rim: gems in arches.
  ring(36, (i, a) => r('YR'[i % 2], SEC(C, C, 682, 724, a - 5, a + 5))); r('P', E(C, C, 682)); within(E(C, C, 682), () => { G('L', [760, 0], [760, 15], [760, 30], [560, 30], [470, 15], [560, 0]); on('S', TF(SY('0,-770! 106,-750 122,-610 0,-470!'), 0, 0)); on('S', SY('0,-770! 106,-750 122,-610 0,-470!'), 30) })
  on('R', P([p(664, 0), p(630, 5.6), p(566, 5), p(530, 0), p(566, -5), p(630, -5.6)])); on('Y', TF(LF(146, 100), 0, -520), 30); both('G', TF(LF(136, 74), ...p(530, 15), 1, 15))
  // Twelve petals and the kites between them.
  bold(() => share(12, i => r(i % 2 ? 'O' : 'G', TF(LF(498, 420), 0, 0)), 0), 5)
  on('P', TF(LF(170, 96), 0, -310)); on('K', TF(LF(170, 96), 0, -310), 30)

  bold(() => r('S', STAR(C, C, 300, 12, .74)), 3); share(12, i => r(i % 2 ? 'U' : 'K', P([[0, 0], p(222, -15), p(284, 0), p(222, 15)])))
  bold(() => r('Y', E(C, C, 168)), 3); share(6, () => r('R', TF(LF(164, 170), 0, 0))); share(6, () => r('P', TF(LF(96, 90), 0, 0)), 30); r('Y', NG(C, C, 40)); 
}),
scene('folkbirds', 'Folk Art Birds', () => {
  bg('S')
  // The tree: a stem out of a heart, with two boughs on each side.
  for (const f of [1, -1]) at('side', C, 0, [f, 1], 0, () => {
    const low = way('0,1130 -110,1100 -250,1096 -390,1070 -500,1034 -596,992'), high = way('0,900 -90,850 -210,820 -320,824 -400,850 -446,898')
    r('G', RIB(low, u => -21 + 6 * u, u => 21 - 6 * u)); r('G', RIB(high, u => -26 + 18 * u ** 9, u => 26 - 18 * u ** 9)); r('M', TF(LF(92, 66), -442, 888, 1, 190))
    each(5, i => { const q = low.at([.16, .3, .44, .58, .7][i]), s = [1, 1, 1, 1, -1][i]; r(i % 2 ? 'G' : 'M', TF(LF(110, 78), q.x - q.ty * s * 10, q.y + q.tx * s * 10, 1, q.a + 90 + s * 50)); ink(L([pol(q.x - q.ty * s * 10, q.y + q.tx * s * 10, 26, q.a + s * 50), pol(q.x - q.ty * s * 10, q.y + q.tx * s * 10, 76, q.a + s * 50)]), 4) })
    { const q = high.at(.3); r('M', TF(LF(96, 70), q.x, q.y + 20, 1, 164)) }
    // A round flower at the end of the lower bough.
    bold(() => shareAt(-606, 976, 8, () => r('R', TF(RP(106, 90), 0, 0)), 0, 300), 3); ring(8, (_, a) => ink(L([pol(-606, 976, 64, a - 90), pol(-606, 976, 88, a - 90)]), 5)); r('Y', E(-606, 976, 45)); dot(-606, 976, 13)
    // The bird. Tufts of its belly cover the thighs; the toes hold the bough from above, so that the bough stays whole.
    for (const x of [-389, -294]) { const y = high.at(x < -340 ? .83 : .61).y - 24; r('Y', TF(B('-14,-60! 14,-60! 13,-20 34,-12 46,8 40,24 26,20 16,8 10,26 0,30 -10,26 -16,8 -26,20 -40,24 -46,8 -34,-12 -13,-20'), x, y), 5); at('thigh', x, y, 1, 0, () => { r('O', B('-30,-110! 30,-110! 34,-68 22,-34 0,-24! -22,-34 -34,-68')) }) }
    at('bird', -360, 599, .94, 0, () => { bold(() => {
        each(4, i => at('tail', -112, 20, 1, -54 - i * 22.5, () => { const l = 262 - Math.abs(i - 1.5) * 18; r(['U', 'O', 'U', 'O'][i], SY(K([[0, -l], [28, -l * .97], [43, -l * .78], [33, -l * .4], [22, 0, 1]]))); r('Y', E(0, -l * .8, 25)); ink([L([[0, -104], [0, -l * .62]]), L([[-13, -132], [0, -116]]), L([[13, -132], [0, -116]])].flat(), 5) }))
        r('Y', B('172,-176! 252,-138! 172,-118!')); each(3, i => r('YOY'[i], TF(LF(92, 56), 106 + i * 14, -196 + i * 3, 1, -34 + i * 32)))
        r('R', B('52,-150 74,-206 124,-226 168,-200 182,-150 168,-100 176,-20 148,76 60,130 -30,124 -104,74 -152,30! -106,-10 -50,-34 18,-70')) }, 5)
      const body = B('52,-150 74,-206 124,-226 168,-200 182,-150 168,-100 176,-20 148,76 60,130 -30,124 -104,74 -152,30! -106,-10 -50,-34 18,-70')
      within(body, () => r('Y', B('20,-96! 90,-70 200,-108! 200,-60! 90,-26 0,-56!'))); ink(body, 8)
      r('U', B('58,-6! 24,-36 -40,-24 -84,14 -122,28! -88,68 -20,80 40,50')); each(3, i => ink(O([[-10 - i * 34, -26 + i * 10], [-26 - i * 36, 20 + i * 4], [-14 - i * 36, 66 - i * 4]]), 5)); ring(5, (_, a) => ink(L([pol(26, 14, 9, a), pol(26, 14, 20, a)]), 5))
      dot(122, -160, 14); ink(ARC(122, -160, 28, 190, 350), 5); each(3, i => each(i ? 3 - i : 2, k => ink(ARC(100 - i * 40 + k * 30 - i * 8, 30 + i * 14 + k * 34 + i * 16, 13, 10, 170), 5)));  })

    // Blossom hangs in from the upper corner.
    ink(O('-770,40 -700,120 -620,200 -540,292'), 12); ink(O('-712,106 -620,84 -500,94 -372,74'), 10); each(4, i => r(i % 2 ? 'G' : 'M', TF(LF([100, 82, 92, 100][i], 66), ...[[-668, 152], [-606, 86], [-462, 92], [-378, 74]][i], 1, [-164, 166, 164, 82][i])))
    shareAt(-540, 290, 5, () => { r('O', TF(RP(92, 92), 0, 0)); ink(L('0,-44 0,-66'), 5) }, 20, 300); r('Y', E(-540, 290, 28))
    // Flowers that stand on the hill.
    for (const [x, h, a, c] of [[-622, 160, -4, 'O'], [-412, 128, 4, 'U']]) at('flower', x, 1400, 1, a, () => { ink([['M', 0, 0], ['L', 0, -h]], 8); r('G', TF(LF(130, 80), 0, -6, 1, -46)); r('M', TF(LF(130, 80), 0, -6, 1, 46)); pair(c, TF(LF(104, 72), 0, -h + 16, 1, 40)); r('Y', TF(LF(126, 84), 0, -h + 16)) })
  })
  r('G', RIB(way('750,1240 750,860 750,400'), u => -21 + 4 * u, u => 21 - 4 * u))
  // The great tulip.
  at('tulip', C, 292, .9, 0, () => { pair('G', TF(LF(170, 84), 0, 130, 1, 62)); bold(() => { pair('O', B('0,130! 90,90 140,-10 128,-190! 60,-120 20,-40')); r('R', SY('0,-230! 60,-130 72,-10 0,130!')) }, 4); r('Y', SY('0,-130! 28,-70 30,0 0,60!')); r('G', SY('0,196! 34,170 74,150 96,96! 50,104 24,86 0,120!')); each(3, i => dot((i - 1) * 74, -224 - (i % 2) * 44, 9)) })
  // The heart it grows from, on a hill with a garland of leaves and flowers.
  const heart = k => TF(SY('0,-96! 60,-160 150,-150 176,-70 130,30 0,150!'), C, 1270, k); bold(() => r('R', heart(1)), 5); r('Y', heart(.72)); r('U', heart(.4))
  at('hill', 0, 0, 1, 0, () => {
    r('G', land1('-20,1404 160,1372 340,1384 560,1376 750,1392 940,1376 1160,1384 1340,1372 1520,1404'))
    each(5, i => r('MM'[i % 2], TF(LF(104, 66), 40 + i * 300, 1470, 1, 62))); at('garland', 0, 0, 1, 0, () => each(5, i => r('M', TF(LF(104, 66), 260 + i * 300, 1470, 1, -62)))); each(5, i => { const x = 150 + i * 300, y = 1446; r('YO'[i % 2], E(x, y, 38)); dot(x, y, 8) })
  })
  each(4, i => ink(O(`${282 + i * 300},1472 ${300 + i * 300},1478 ${318 + i * 300},1472`), 8))
}),
scene('hennahand', 'Henna Hand', () => {
  bg('U')
  // Behind the hand a flower as wide as the page: every petal holds a smaller petal, a leaf and three dots.
  const wedge = P([[470, -101.25], [1200, -101.25], [1200, -78.75], [470, -78.75]].map(([q, a]) => pol(0, 0, q, a)))
  each(16, i => at('s', C, C, 1, i * 22.5, () => within(wedge, () => { if (i === 8) return; r(i % 2 ? 'K' : 'M', TF(petsA(728, 292), 0, 0)); r(i % 2 ? 'M' : 'K', TF(petsA(694, 212), 0, 0)); if ([2, 4, 5, 6, 10, 11, 12, 13].includes(i)) { r('Y', TF(lefsA(134, 74), 0, -536)); ink(L('0,-566 0,-622'), 5) } })))
  bold(() => r('L', E(C, C, 504)), 3)
  each(4, k => at('corner', C, C, 1, k * 90, () => { bold(() => r('L', E(-C, -C, 226)), 3); r('M', E(-C, -C, 178)); each(3, i => r('P', TF(lefsA(158, 78), -C, -C, 1, 135 + (i - 1) * 30))); each(6, i => dot(...pol(-C, -C, 202, 7.5 + i * 15), 8)) }))
  // The back of a right-hand glove of a hand: four fingers that swell at the joints and part a little, and low on the right the short thick
  // thumb on its ball. Each digit: the way from its root to the middle of its tip, and half its width at root, middle and tip.
  const digits = { middle: [[[14, 800], [22, 500], [26, 128]], 72, 66, 57], index: [[[150, 800], [186, 540], [232, 226]], 72, 65, 56], ring: [[[-120, 800], [-146, 520], [-176, 206]], 70, 64, 55], little: [[[-222, 850], [-292, 640], [-356, 420]], 66, 58, 50], thumb: [[[150, 1080], [300, 968], [404, 842], [470, 716], [520, 596]], 108, 74, 62] }
  const digit = ([p, a, b, c], thumb) => { const w = way(p), bump = (u, m, s) => Math.exp(-(((u - m) / s) ** 2)), wide = u => (u < .5 ? a + (b - a) * u * 2 : b + (c - b) * (u - .5) * 2) + (thumb ? 7 * bump(u, .66, .09) - 3 * bump(u, .83, .07) : 5 * bump(u, .47, .07) + 3.5 * bump(u, .76, .05)); return { w, wide, tip: w.at(1), field: (() => { const q = span(70, (_, t) => { const v = w.at(t); return [v.x, v.y, wide(t)] }); return (x, y) => { let m = -1e9; for (const [i, j, k] of q) m = Math.max(m, k - Math.hypot(x - i, y - j)); return m } })() } }
  const D = Object.fromEntries(Object.entries(digits).map(([k, v]) => [k, digit(v, k === 'thumb')])), palm = depth([[-150, 700], [0, 690], [170, 712], [214, 800], [236, 920], [240, 1060], [228, 1180], [222, 1330], [246, 1560], [-246, 1560], [-222, 1330], [-226, 1190], [-262, 1050], [-280, 920], [-272, 800]])
  const HX = -34, field = (x, y) => meltsA(26, meltsA(9, D.middle.field(x, y), D.index.field(x, y), D.ring.field(x, y), D.little.field(x, y), palm(x, y)), D.thumb.field(x, y)), hand = softsA(iso(field, 0, -720, 30, 720, 1600, 8)[0], 15)
  ring(44, (_, a) => { const [x, y] = pol(0, C, 474, a); if (field(x - HX, y) < -40) dot(x + C, y, 8) })
  at('hand', C + HX, 0, 1, 0, () => { bold(() => r('S', hand), 4)
    within(hand, () => {
      // Dipped tips with a round edge, and a beaded band below.
      const cap = (name, group, k) => { const { w, wide, tip } = D[name], q = wide(1); at(group, tip.x, tip.y, 1, tip.a + 90, () => { const e = d => [[-94, d], [-47, d + 11], [0, d + 15], [47, d + 11], [94, d]], band = (c, a, b) => r(c, [...O(e(a)), ...O(e(b).reverse()).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']])
        band('R', -200, 44); band('O', 44, 96); for (const i of [-1, 0, 1]) dot(i * q * .37, 85 - Math.abs(i) * 2, 6) }); at('nail', tip.x + tip.tx * (q - 4), tip.y + tip.ty * (q - 4), k, tip.a + 90, () => r('P', SY('0,14! 24,24 31,52 26,80 0,88!'))) }
      cap('middle', 'mid', .88); cap('index', 'side', .86); cap('thumb', 'thumb', .96); cap('ring', 'side', .86); cap('little', 'thumb', .78)
      // Cuffs at the wrist.
      r('R', Q(-330, 1206, 660, 46)); each(5, i => r(i % 2 ? 'P' : 'O', P([[(i - 2) * 84, 1266], [(i - 2) * 84 + 42, 1320], [(i - 2) * 84, 1374], [(i - 2) * 84 - 42, 1320]]))); r('R', Q(-330, 1388, 660, 46)); each(7, i => r(i % 2 ? 'O' : 'P', SEC((i - 3) * 84, 1504, 0, 42, 180, 360))) })
    // The middle finger wears a twig of leaves, its neighbours a string of diamonds, drawn along each finger.
    { const { w } = D.middle, q0 = w.at(.725); r('R', TF(lefsA(60, 46), q0.x, q0.y, 1, q0.a + 90)); ink(OFF(w, 0, .4, .725), 6); each(3, i => { const q = w.at(.61 - i * .105); for (const s of [1, -1]) r(i % 2 ? 'O' : 'R', TF(lefsA(64, 42), q.x, q.y, 1, q.a + 90 + s * 50)) }) }
    for (const n of ['index', 'ring']) { const { w } = D[n]; each(3, i => { const q = w.at(.72 - i * .145); r(i % 2 ? 'O' : 'R', TF(P('0,-40 33,0 0,40 -33,0'), q.x, q.y, 1, q.a + 90)); if (i < 2) for (const s of [1, -1]) dot(...w.off(.6475 - i * .145, s * 32), 7) }) }
    // A vine climbs up the thumb and another one from the edge of the hand up the little finger.
    for (const [n, u0, u1, l] of [['thumb', .2, .72, 58], ['little', .0, .625, 50]]) { const { w } = D[n], v = way(span(20, (_, t) => w.off(u0 + (u1 - u0) * t, 0))); ink(OFF(v, 0), 7); each(8, i => { const q = v.at(.02 + i * .122), s = i % 2 ? 1 : -1; r(i % 2 ? 'O' : 'R', TF(lefsA(l, l * .8), q.x, q.y, 1, q.a + 90 + s * 52)) }); const e = v.at(1); r('R', TF(lefsA(l, l * .8), e.x, e.y, 1, e.a + 90)) }
    at('drops', 0, 0, 1, 0, () => each(5, i => r(i % 2 ? 'O' : 'R', TF(lefsA(i % 2 ? 56 : 62, 52), (i - 2) * 82, 1188 - Math.abs(i - 2) * 3, 1, (i - 2) * 9))))
    each(5, i => dot((i - 2) * 80, 1229, 8)); each(5, i => dot((i - 2) * 80, 1411, 8)); each(5, i => dot((i - 2) * 84, 1320, 9))
    // The great flower in the palm.
    for (const [x, y] of [[-67, 732], [88, 732]]) r('O', TF(lefsA(58, 54), x, y))
    at('palm', -8, 922, .86, 0, () => { bold(() => ring(16, (i, a) => within(P([[0, 0], pol(0, 0, 400, a - 101.25), pol(0, 0, 400, a - 78.75)]), () => r(i % 2 ? 'O' : 'R', TF(petsA(222, 98), 0, 0, 1, a)))), 0); r('S', E(0, 0, 170)); ring(24, (_, a) => dot(...pol(0, 0, 153, a), 5)); shareAt(0, 0, 8, () => { r('P', TF(LF(140, 150), 0, 0)) }, 22.5, 300); shareAt(0, 0, 8, () => { r('R', TF(LF(136, 104), 0, 0)); ink(L('0,-90 0,-112'), 5) }, 0, 300); r('Y', E(0, 0, 44)); dot(0, 0, 12) })
    ink(hand, 9) })
}),
scene('patchheart', 'Patchwork Heart', () => {
  const line = K([[750, 1350, 1], [610, 1215], [420, 1070], [230, 895], [128, 690], [126, 490], [214, 316], [380, 236], [560, 260], [690, 350], [750, 460, 1]]), heart = B([...line, ...line.slice(1, -1).reverse().map(([x, y]) => [1500 - x, y])]), edge = way(line)
  bg('M'); for (const a of [0, 90, 180, 270]) at('hem', C, C, 1, a, () => stitch(way('-716,-728 716,-728', true), 42, 22))
  // Lace round the heart, then the heart from squares, each of its own cloth.
  const n = 15, spots = span(n, i => edge.at(.045 + i * .865 / (n - 1))); bold(() => { r('S', E(C, 1376, 78)); r('S', E(C, 424, 64)); spots.forEach(q => { r('S', E(q.x, q.y, 78)); r('S', E(1500 - q.x, q.y, 78)) }) }, 3); dot(C, 1424, 9); spots.forEach(q => [q.x + q.ty * 48, 1500 - q.x - q.ty * 48].forEach(x => dot(x, q.y - q.tx * 48, 9)))
  // Is a point well inside the heart? Prints with one motif go only where the whole motif fits.
  const all = span(60, (_, u) => edge.at(u)).flatMap(p => [[p.x, p.y], [1500 - p.x, p.y]]), room = (x, y, h) => { const near = Math.min(...all.map(p => Math.hypot(p[0] - x, p[1] - y))); let hit = false; const o = span(60, (_, u) => { const p = edge.at(u); return [p.x, p.y] }), ringed = [...o, ...o.map(([a, b]) => [1500 - a, b]).reverse()]; ringed.forEach((a, i) => { const b = ringed[(i + 1) % ringed.length]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit }); return hit && near > h }
  // The patches lie in four rows; every seam meets the edge of the heart steeply, so no patch ends in a scrap.
  bold(() => r('R', heart), 6)
  within(heart, () => { const all4 = [], put = (c, x0, y0, x1, y1, f) => { all4.push([C + x0, y0, C + x1, y1]); r(c, Q(C + x0, y0, x1 - x0, y1 - y0)); f && f(C + (x0 + x1) / 2, (y0 + y1) / 2, C + x0, y0, x1 - x0, y1 - y0) }
    const strips = (cs, up) => (_, __, x, y, w, h) => each(cs.length, k => r(cs[k], up ? Q(x + k * w / cs.length, y, w / cs.length, h) : Q(x, y + k * h / cs.length, w, h / cs.length))), check = (cs, a, b) => (_, __, x, y, w, h) => grid(a, b, (u, v) => { r(cs[(u + v) % 2], Q(x + u * w / a, y + v * h / b, w / a, h / b)); if ((u + v) % 2) kiss(x + (u + .5) * w / a, y + (v + .5) * h / b) })
    const print = (a, b, f) => (_, __, x, y, w, h) => grid(a, b, (u, v) => { const p = [x + 42 + u * (w - 84) / (a - 1), y + 42 + v * (h - 84) / (b - 1)]; if (room(...p, 32)) f(...p) }), cross = (x, y) => ink([L([[x - 13, y], [x + 13, y]]), L([[x, y - 13], [x, y + 13]])].flat(), 5), kiss = (x, y) => ink([L([[x - 11, y - 11], [x + 11, y + 11]]), L([[x + 11, y - 11], [x - 11, y + 11]])].flat(), 5), spot = (x, y) => dot(x, y, 9)
    const big = SY('0,-58! 40,-112 106,-104 124,-44 86,26 0,112!')
    put('U', -640, 190, -430, 460, print(4, 5, spot)); put('Y', -430, 190, -190, 460, strips('YOY', true)); put('P', -190, 190, 0, 460, print(4, 6, kiss)); put('G', 0, 190, 190, 460, print(4, 6, spot)); put('K', 190, 190, 430, 460, strips('KSK', true)); put('O', 430, 190, 640, 460, print(4, 5, cross))
    put('S', -640, 460, -400, 740, check('RS', 2, 3)); put('G', -400, 460, -130, 740, (x, y) => { shareAt(x, y, 8, i => r(i % 2 ? 'S' : 'Y', TF(RP(112, 92), 0, 0)), 0, 300); r('R', E(x, y, 40)); dot(x, y, 9) })
    put('P', -130, 460, 130, 740, (x, y) => { const s = P(span(8, i => pol(x, y, i % 2 ? 48 : 112, i * 45 - 90))); r('Y', TF(NG(0, 0, 70, 4), x, y, 1, 45)); r('U', s); ink([L([[x, y - 78], [x, y + 78]]), L([[x - 78, y], [x + 78, y]])].flat(), 5) })
    put('U', 130, 460, 400, 740, (x, y) => { r('S', TF(big, x, y, .94)); r('R', TF(big, x, y - 2, .54)) }); put('S', 400, 460, 640, 740, check('KS', 2, 3))
    put('O', -640, 740, -270, 1000, (...q) => { strips('OYO')(...q); each(4, i => dot(C - 480 + i * 56, 870, 9)) }); put('S', -270, 740, 0, 1000, (x, y) => { ink(L([[x, y + 98], [x, y]]), 8); for (const s of [-1, 1]) r('G', TF(LF(92, 56), x, y + 92, 1, s * 52)); at('tulip', x, y - 24, .92, 0, () => { pair('R', B('0,56! 52,34 70,-20 60,-70! 24,-34 8,0')); r('Y', SY('0,-84! 32,-30 26,24 0,56!')) }) })
    put('K', 0, 740, 270, 1000, (x, y) => { shareAt(x, y, 5, () => r('P', TF(RP(108, 122), 0, 0)), 0, 300); r('Y', E(x, y, 42)); ring(5, (_, a) => ink(L([pol(x, y, 58, a - 90), pol(x, y, 82, a - 90)]), 5)); dot(x, y, 9) }); put('M', 270, 740, 640, 1000, (...q) => { strips('GMG')(...q); ink(O(span(9, i => [C + 298 + i * 25, 870 + (i % 2 ? -14 : 14)])), 6) })
    put('P', -440, 1000, -130, 1360, print(6, 7, spot)); put('U', 130, 1000, 440, 1360, print(6, 7, cross)); put('Y', -130, 1000, 130, 1360, (x) => { r('S', TF(big, x, 1128, .82)); r('R', TF(big, x, 1126, .44)) })
    // One row of stitches inside every patch.
    for (const [x, y, u, v] of all4) { ink(Q(x, y, u - x, v - y), 7); const [a, b, c, d] = [x + 13, u - 13, y + 13, v - 13]; sew([[a, c], [b, c], [b, d], [a, d], [a, c]], 28, 15, 3) } })
  ink(heart, 9)
  // What it was sewn with: a spool with its thread and needle, and buttons.
  at('needle', 444, 1378, 1, -62, () => { r('K', B(K([[-18, -118], [0, -146], [18, -118], [19, -40], [12, 80], [0, 158, 1], [-12, 80], [-19, -40]])), 6); ink(E(0, -108, 5, 20), 3, true) }); ink(O('256,1186 340,1172 392,1216 384,1282 349,1328'), 7); at('spool', 178, 1280, 1.18, -8, () => { bold(() => { r('B', RR(-104, -150, 208, 46, 20)); r('B', RR(-104, 104, 208, 46, 20)); r('R', Q(-80, -104, 160, 208)) }, 3); short(Q(-80, -104, 160, 208), () => each(6, i => ink(O([[-80, -72 + i * 30], [0, -58 + i * 30], [80, -80 + i * 30]]), 4)), 12) })
  const button = (x, y, k, c, two) => at('button', x, y, k, 0, () => { bold(() => r(c, E(0, 0, 92)), 3); each(4, i => ink(ARC(0, 0, 66, i * 90 + 14, i * 90 + 76), 4)); if (two) { dot(-20, 0, 11); dot(20, 0, 11) } else for (const u of [-1, 1]) for (const v of [-1, 1]) dot(u * 18, v * 18, 9) }); button(1304, 1270, 1.45, 'O'); button(1106, 1396, .86, 'U', true); button(134, 130, .9, 'P'); button(1372, 128, .92, 'G'); button(1400, 258, .62, 'Y', true)
}),
scene('nestingdolls', 'Nesting Dolls', () => {
  // The wallpaper: open sprigs. The table has a striped cloth.
  bg('K'); each(7, i => each(6, j => { const x = (i + (j % 2 ? .5 : 0)) * 250 , y = 90 + j * 190; ink([-1, 0, 1].map(k => L([pol(x, y - 6, 12, k * 46 - 90), pol(x, y - 6, k ? 34 : 42, k * 46 - 90)])).flat(), 6); ink(L([[x, y + 4], [x, y + 34]]), 5) }))
  r('Y', Q(-10, 1210, 1520, 310)); at('cloth', 0, 0, 1, 0, () => each(7, i => { const x = q => 750 + ((i - 3) * 2 + q) * 150; r('S', P([[x(-.5), 1230], [x(.5), 1230], [750 + (x(.5) - 750) * 1.35, 1520], [750 + (x(-.5) - 750) * 1.35, 1520]])) })); r('O', Q(-10, 1210, 1520, 34))
  const shape = SY(K([[0, -1000], [80, -988], [146, -920], [170, -820], [164, -740], [178, -660], [236, -560], [268, -420], [262, -250], [216, -90], [180, 0, 1], [96, 20], [0, 26]]))
  const face = v => { r('S', E(0, -800, 116, 126)); within(E(0, -800, 116, 126), () => { pair('BOBE'[v], B(['0,-950! 150,-950! 150,-750! 108,-780 64,-850 0,-884!', '0,-950! 150,-950! 150,-740! 112,-764 100,-820 60,-862 0,-866!', '0,-950! 150,-950! 150,-730! 116,-752 104,-800! 84,-850 40,-862 0,-854!'][v])) }); ink(E(0, -800, 116, 126), 6)
    for (const s of [1, -1]) { if (v === 1) { ink(O([[s * 28, -800], [s * 46, -788], [s * 64, -800]]), 6); ink([[30, -14], [46, -10], [62, -14]].map(([x, h], i) => L([[s * (x + i * 1.5 - 1), -793 + (i === 1 ? 6 : 0)], [s * (x + i * 5 - 4), -793 - h]])).flat(), 4) } else { dot(s * 44 + (v === 2 ? -6 : 0), -796, 11, 14); if (v === 2) ink(ARC(s * 44 - 4, -794, 20, 200, 340), 5) } ink(O([[s * 24, -826], [s * 44, -836], [s * 66, -824]]), 5); r('P', E(s * 70, -750, 22)) } ink(O('-6,-766 0,-760 6,-766'), 5); ink(O(['-26,-730 0,-712 26,-730', '-18,-728 0,-718 18,-728', '-20,-724 -4,-716 22,-732'][v]), 7) }
  // The clothes: a scarf round the face, a shawl with a scalloped hem, an apron, a painted foot.
  const doll = (x, y, k, v, cs, more) => at('doll', x, y, k, 0, () => { const [c, c2, c3, c4] = cs; bold(() => r(c, shape), 5 / k)
    within(shape, () => { r(c2, Q(-300, -480, 600, 540)); r(c3, SY('0,-600! 120,-560 190,-470 200,-300 160,-130 0,-92!')); r(c4, B('-300,-66! 0,-40 300,-66! 300,60! -300,60!')); r(c, SY('0,-690! 300,-690! 300,-430! 250,-392 200,-436! 150,-388 100,-430! 50,-388 0,-430!')); each(9, i => dot((i - 4) * 50, -14 - Math.abs(i - 4) * 3, 9)) })
    ink(shape, 7); if (v) { r(c4, E(0, -953, 25)); if (v === 1) each(6, i => { const [x, y] = pol(0, -800, 142, 270 + (i < 3 ? i - 4.2 : i - .8) * 19); ring(5, (_, t) => ink(L([pol(x, y, 6, t), pol(x, y, 15, t)]), 5)) }); else each(8, i => dot(...pol(0, -800, 142, 270 + (i < 4 ? i - 5 : i - 2) * 16), 7)) } else { r(c4, E(0, -800, 146, 156)); each(11, i => { const a = (270 + (i - 5) * 23) * Math.PI / 180; dot(131 * Math.cos(a), -800 + 141 * Math.sin(a), 5) }) } face(v)
    for (const s of [1, -1]) each(3, i => { const [a, b] = [[126, -560], [190, -520], [152, -480]][i]; ring(5, (_, t) => ink(L([pol(s * a, b, 7, t), pol(s * a, b, 18, t)]), 5)) })
    pair(c4, B('10,-642! 60,-690 128,-676 116,-610 60,-606!')); pair(c4, B('0,-630! 50,-590 74,-520! 20,-530 -4,-600!')); r(c4, E(0, -640, 32)); more() })
  doll(C - 10, 1310, 1.2, 0, 'RUYG', () => { each(4, i => r('G', TF(LF(150, 84), 0, -266, 1, [-52, 52, -128, 128][i]))); r('P', TF(LF(96, 66), 0, -330, 1, 0)); ring(5, (_, a) => r('R', TF(RP(98, 108), 0, -250, 1, a))); shareAt(0, -250, 5, () => r('P', TF(RP(62, 70), 0, 0)), 36, 200); r('Y', E(0, -250, 24)) })
  doll(290, 1360, .86, 1, 'UPSO', () => { ink(L('0,-120 0,-290'), 8); pair('G', TF(LF(130, 76), 0, -126, 1, 44)); pair('R', TF(LF(130, 92), 0, -262, 1, 38)); r('Y', TF(LF(150, 96), 0, -258)) })
  doll(1214, 1375, .74, 2, 'GYSR', () => { ring(8, (_, a) => r('P', TF(RP(108, 78), 0, -260, 1, a))); r('Y', E(0, -260, 40)) })
  // The smallest one stands in front, simpler, with parts that are large enough.
  at('little', 988, 1456, .58, 0, () => { bold(() => r('P', shape), 9)
    within(shape, () => { r('U', Q(-300, -480, 600, 540)); r('Y', SY('0,-600! 120,-560 190,-470 200,-300 160,-130 0,-92!')); r('O', B('-300,-74! 0,-48 300,-74! 300,60! -300,60!')); r('P', SY('0,-690! 300,-690! 300,-430! 230,-384 150,-430! 76,-380 0,-430!')); each(7, i => dot((i - 3) * 56, -20 - Math.abs(i - 3) * 3, 9)) })
    ink(shape, 9); r('S', E(0, -800, 122, 130)); within(E(0, -800, 122, 130), () => { r('B', B('-150,-950! 150,-950! 150,-790! 96,-806 70,-856 0,-868 -70,-856 -96,-806 -150,-790!')) }); ink(E(0, -800, 122, 130), 9)
    for (const s of [1, -1]) { dot(s * 40, -796, 13, 17); r('R', E(s * 72, -742, 29)) } ink(O('-22,-722 0,-708 22,-722'), 8)
    each(5, i => dot(...pol(0, -800, 158, 270 + (i - 2) * 24), 9)); pair('O', B('10,-634! 60,-690 136,-672 124,-590 60,-586!')); r('Y', E(0, -636, 38))
    r('R', TF(SY('0,-50! 30,-84 84,-78 96,-34 66,18 0,80!'), 0, -246, .98)) })
}),
scene('nordicknit', 'Nordic Sweater', () => {
  // The boards of the table it lies on: the grain runs from end to end, round a knot here and there.
  // Every board is a row of planks. The strokes of the grain are short and end inside their plank, so that it stays whole.
  each(6, i => r('OBOBEB'[i], Q(i * 250, -10, 251, 1520))); const knots = [[0, 1340], [5, 1310], [1, 1350], [4, 1392], [5, 250]]
  each(6, i => { const cuts = [-10, ...[[250, 640, 1190], [130, 1160], [], [], [150, 1120], [440, 700, 1180]][i], 1510]; each(cuts.length - 1, k => { const [y0, y1] = [cuts[k], cuts[k + 1]], x = i * 250; if (k) at('plank', 0, 0, 1, 0, () => r([' BOE', ' EB', '', '', ' OE', ' EBO'][i][k], Q(x, y0, 251, y1 - y0)))
    each(4, m => { const u = x + 50 + m * 50, a = y0 + 34 + (m * 37 + i * 23) % 60, b = y1 - 34 - (m * 53 + i * 31) % 70, bow = y => knots.reduce((o, [c, v]) => o + (c === i ? Math.sign(m - 1.5) * 16 * Math.exp(-(((y - v) / 80) ** 2)) : 0), 0), line = (p, q) => q - p > 50 && ink(O(span(7, (_, t) => { const y = p + (q - p) * t; return [u + bow(y) + 4 * Math.sin(y / 90 + m + i), y] })), 5)
      const near = m === 1 || m === 2 ? knots.find(([c, v]) => c === i && v > y0 && v < y1) : null; if (near) { line(a, near[1] - 74); line(near[1] + 74, b) } else if (b - a > 420) { line(a, (a + b) / 2 - 30); line((a + b) / 2 + 30, b) } else line(a, b) }) }) })
  for (const [i, y] of knots) at('knot', i * 250 + 125, y, 1, 0, () => { r('S', E(0, 0, 32, 46)); ink(ARC(0, 0, 15, 200, 430), 4) })
  // The arm hangs a little outwards; J gives a point across and along it. Cuffs and hem are gathered.
  const J = ([x, y, c]) => [420 + x * .961 + y * .2756, 640 - x * .2756 + y * .961, c], sleeve = [[114, 250], [108, 372], [90, 408, 1], [104, 446], [102, 492], [84, 514], [9, 520], [-66, 514], [-84, 492], [-86, 446], [-72, 408, 1], [-88, 372], [-90, 250]].map(J)
  const hem = [[324, 900], [320, 1200], [300, 1244, 1], [318, 1286], [314, 1330], [286, 1352], [140, 1360], [0, 1362]], half = K([[0, 150, 1], [80, 140], [140, 104, 1], [236, 148], [340, 212], [436, 340], [510, 540], ...sleeve, [318, 610, 1], ...hem]), body = SY(half), torso = SY(K([[0, 560, 1], [318, 560, 1], [318, 610, 1], ...hem]))
  // The eight-pointed star of the north, one outline with a cross of stitches in it.
  const star = (x, y, q, a, c) => at('star', x, y, 1, a, () => { r(c, P([0, 90, 180, 270].flatMap(b => [[0, -1.75 * q], [q, -2.75 * q], [q, -q], [2.75 * q, -q]].map(([u, v]) => { const g = b * Math.PI / 180; return [u * Math.cos(g) - v * Math.sin(g), u * Math.sin(g) + v * Math.cos(g)] })))); ring(4, (_, b) => ink(L([pol(0, 0, q * 1.1, b), pol(0, 0, q * 1.42, b)]), 5)); dot(0, 0, 7) })
  const round = (a, h) => [(230 + h) * Math.cos(a * Math.PI / 180), 60 + (254 + h) * Math.sin(a * Math.PI / 180)]
  at('sweater', C, 30, 1, 0, () => { bold(() => { r('L', SY('0,64! 90,66 142,98! 130,190 0,232!')); r('R', body) }, 6)
    within(body, () => {
      // The yoke: rings round the neck, with stars between them.
      r('U', E(0, 60, 452, 476)); r('S', E(0, 60, 414, 438)); r('Y', E(0, 60, 222, 246)); r('Y', E(0, 60, 184, 208))
      each(10, i => { const a = 36 + i * 12, n = 1.5; ink(L([round(a - n, 195), round(a, 211), round(a + n, 195)]), 5) }); each(11, i => dot(...round(30 + i * 12, -28), 7)) })
    each(5, i => star(...round(90 + (i - 2) * 28, 85), 24.4, (i - 2) * 28, 'R')); at('snow', 0, 0, 1, 0, () => each(4, i => { r('U', NG(...round(90 + (i - 1.5) * 28, 34), 25, 4)); r('U', NG(...round(90 + (i - 1.5) * 28, 140), 25, 4)) }))
    // Plain knit is shown as rows of small stitches, over the chest and down the arms.
    const vee = (x, y, a) => at('v', x, y, 1, a, () => ink(L('-13,-8 0,10 13,-8'), 5)); each(3, j => each(11, i => { const x = (i - 5 + (j % 2 ? .5 : 0)) * 54, y = 552 + j * 34; if (Math.abs(x) < 292 && Math.hypot(x / 476, (y - 60) / 500) > 1) vee(x, y, 0) }))
    for (const f of [1, -1]) at('sleeve3', f * 420, 640, [f, 1], 0, () => at('arm', 0, 0, 1, -16, () => each(6, j => each(4, i => { const y = -44 - j * 38, x = (i - 1.5 + (j % 2 ? .5 : 0)) * 46 - 4 - j * 5, X = 420 + x * .961 + y * .2756, Y = 640 - x * .2756 + y * .961; if (Math.hypot(X / 480, (Y - 60) / 506) > 1.02 && X > 372 && x < 88 + j * -9) vee(x, y, 0) }))))
    within(torso, () => { r('S', Q(-340, 650, 680, 36)); r('U', Q(-340, 686, 680, 236)); r('S', Q(-340, 922, 680, 36)); r('S', Q(-340, 1010, 680, 160)); each(5, i => r(i % 2 ? 'R' : 'U', TF(NG(0, 0, 52, 4), (i - 2) * 118, 1090))); r('U', Q(-340, 1244, 680, 130)) })
    each(6, i => { dot((i - 2.5) * 118, 1046, 8); dot((i - 2.5) * 118, 1134, 8) }); each(5, i => ink(L([[(i - 2) * 118 - 14, 1090], [(i - 2) * 118 + 14, 1090]]), 5)); each(11, i => { const x = (i - 5) * 56; ink(L([[x - 14, 974], [x, 994], [x + 14, 974]]), 5); ink(L([[x - 14, 1184], [x, 1204], [x + 14, 1184]]), 5); dot(x, 668, 6); dot(x, 940, 6) })
    // The sleeves have their own bands, square to the arm.
    for (const f of [1, -1]) { const arm = B(K([...[[436, 340], [510, 540]], ...sleeve, [318, 610, 1], [338, 470, 1]].map(([x, y, c]) => [f * x, y, c]))); within(arm, () => at('sleeve', f * 420, 640, [f, 1], 0, () => at('arm', 0, 0, 1, -16, () => { r('S', Q(-130, 0, 300, 36)); r('U', Q(-130, 36, 300, 160)); r('S', Q(-130, 196, 300, 36)); r('S', Q(-130, 340, 300, 68)); r('U', Q(-130, 408, 300, 130)); each(2, i => r(i % 2 ? 'S' : 'Y', NG(-35 + i * 94, 286, 41, 4))); each(4, i => ink(L([[-66 + i * 46, 364], [-52 + i * 46, 384], [-38 + i * 46, 364]]), 5)) })))
      at('ribs', f * 420, 640, [f, 1], 0, () => at('arm', 0, 0, 1, -16, () => { each(7, i => ink(L([[-60 + i * 23, 428], [-63 + i * 24, 492]]), 5)) }))
      at('sleeve2', f * 420, 640, [f, 1], 0, () => at('arm', 0, 0, 1, -16, () => r('S', knit(['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'], 8 - 49, 116 - 49, 14)))) }
    ink(body, 8); for (const f of [1, -1]) ink(O([[f * 318, 610], [f * 340, 540], [f * 346, 460], [f * 338, 376]]), 7)
    const deer = ['#..#...........', '#.##.#.........', '#####..........', '..###..........', '.####..........', '######.........', '######........#', '..############.', '..############.', '..############.', '...##########..', '...##.....###..', '...##......##..', '...##......##..'], tree = ['....#....', '...###...', '..#####..', '...###...', '..#####..', '.#######.', '..#####..', '.#######.', '#########', '...###...', '...###...']
    for (const f of [1, -1]) at('deer', f * 60, 704, [f, 1], 0, () => { r('S', knit(deer, 0, 0, 14.6)); dot(48, 82, 6) }); r('S', knit(tree, -45, 752, 10))
    each(19, i => ink(L([[(i - 9) * 31, 1266], [(i - 9) * 31.6, 1334]]), 5));
    // The neck: the back of the collar is seen inside, the front one lies over it.
    const front = way('-148,100 -128,164 -76,212 0,230 76,212 128,164 148,100'), back = SY('0,64! 90,66 142,98! 122,160 74,202 0,216!'); r('L', back); within(back, () => { r('U', SY('0,50! 100,50 170,90! 136,122 80,106 0,104!')); each(7, i => ink(L([[(i - 3) * 31, 76 + Math.abs(i - 3) * 2], [(i - 3) * 30, 90 + Math.abs(i - 3) * 2]]), 5)) }); ink(back, 7)
    bold(() => r('U', RIB(front, -24, 24)), 4); each(11, i => { const u = (i + 1) / 12; ink(L([front.off(u, -9), front.off(u, 9)]), 5) })
  })
}),
scene('kimonofans', 'Fans and Clouds', () => {
  bg('L')
  // A cloud as on a kimono: round lobes on a level foot, the same outline once more evenly drawn in, and a curl in every lobe.
  const cloud = (x, y, k, f, c, c2, list, curls, wideAt = 235, foot = 40) => at('cloud', x, y, [k * f, k], 0, () => { const g = deep(list), out = evensA(iso((u, v) => meltsA(5, g(u, v), Math.min(v + 90, foot - v, wideAt - Math.abs(u))), 0, -700, -480, 700, 100, 8)[0], 6, 4), ring = h => iso(depth(out), h, -700, -480, 700, 100, 8).filter(l => l.length > 24).map(l => softsA(l, 24, 3)).flat()
    bold(() => r(c, softsA(out, 24, 2)), 3); if (k > .7) { r(c2, ring(30 / k)); const mid = ring(60 / k); at('inside', 0, 0, 1, 0, () => r('M', mid)); short(mid, () => { for (const [u, v, w, s] of curls) if (w > 45) ink(O(coil(u, v + 18, w * .64, 7, s > 0 ? 170 : 10, s > 0 ? 610 : -430)), 5) }, 16) } else for (const [u, v, w, s] of curls) ink(O(coil(u, v, w, 7, s > 0 ? 170 : 10, s > 0 ? 650 : -470)), 5) })
  const wide = [[[-300, -40, 80], [-196, -110, 104], [-30, -184, 138], [140, -116, 112], [270, -50, 90]], [[-196, -100, 50, 1], [-30, -170, 74, 1], [140, -104, 54, -1]], 268]
  const tall = [[[-262, -56, 96], [-110, -170, 128], [70, -128, 112], [230, -52, 92]], [[-250, -56, 44, 1], [-110, -158, 66, 1], [80, -114, 54, -1]]]
  const small = [[[-226, -26, 74], [-110, -124, 108], [66, -96, 104], [208, -34, 82], [-120, 4, 70], [20, 14, 72], [138, 4, 62]], [[-226, -24, 34, 1], [-110, -120, 56, 1], [76, -88, 50, -1]], 150, 54]
  // A folding fan: sticks from the pivot, a paper leaf in even folds, a border at both edges, and the picture on it.
  const A = 208, Z = 332, fan = (x, y, q, turn, n, cs, P0, art) => at('fan', x, y, q / 500, turn, () => { const st = (Z - A) / n, k = q / 500, leaf = SEC(0, 0, P0, 500, A, Z), lo = P0 + 26 / k, hi = 500 - 36 / k
    bold(() => { r('B', SEC(0, 0, 0, P0 + 6, A, Z)); r('Y', E(0, 0, 52 / k)) }, 4 / k); bold(() => r(cs[0], leaf), 5 / k)
    each(n / 2, i => r(i % 2 ? 'S' : 'B', SEC(0, 0, 0, P0 + 2, A + i * st * 2, A + (i + 1) * st * 2), 5))
    r(cs[1], leaf); each(n, i => r(cs[i % 2 ? 2 : 0], SEC(0, 0, lo, hi, A + i * st, A + (i + 1) * st), 5)); within(SEC(0, 0, lo, hi, A, Z), () => art({ st, lo, hi, k, n }))
    for (const h of [lo, hi]) ink(ARC(0, 0, h, A, Z), 6); each(n - 1, i => ink([L([pol(0, 0, hi, A + (i + 1) * st), pol(0, 0, 500, A + (i + 1) * st)])].flat(), 5)); ink(leaf, 9); r('Y', E(0, 0, 52 / k), 7); dot(0, 0, 14 / k) })
  bold(() => r('R', E(766, 168, 134)), 3); cloud(780, 276, .62, 1, 'S', 'K', ...small); cloud(168, 254, .98, 1, 'S', 'K', ...wide); cloud(1344, 246, .94, 1, 'S', 'K', ...tall); cloud(196, 1482, 1, -1, 'S', 'K', ...tall); cloud(1300, 1486, 1, 1, 'S', 'K', ...wide)
  // Blossoms and single petals drift over the ground.
  at('drift', 0, 0, 1, 0, () => {
    for (const [x, y, s, a] of [[552, 92, 58, 10], [986, 74, 52, -20], [752, 394, 56, 18], [76, 800, 54, 30], [1424, 806, 54, -8], [74, 1124, 56, 16], [1428, 1088, 58, 40]]) { r('P', B(K(span(20, i => [...pol(x, y, s * [.7, .95, 1, .95][i % 4], a + 72 * ((i >> 2) + [0, .24, .5, .76][i % 4])), i % 4 ? 0 : 1])))); r('Y', E(x, y, s * .31)) }
    for (const [x, y, a] of [[622, 1446, 24], [882, 1390, -30]]) r('P', TF(petsA(66, 60), x, y, 1, a)) })
  // Behind, on the left, waves: rows of rounds like scales, the rows nearer to the pivot in front of those farther out.
  fan(410, 716, 386, -14, 10, ['K', 'R', 'K'], 206, ({ lo, hi }) => { const d = (Z - A) / 5, rows = 4, w = (hi - lo) / rows, dome = (h, a, s, q) => span(17, (_, t) => pol(0, 0, h + q * Math.sin(Math.PI * t) ** .8, a - s + 2 * s * t)); for (let j = rows - 1; j >= 0; j--) each(6, i => { const a = A + (i + (j % 2 ? 0 : .5)) * d, h = lo + (j + (j < 3 ? .62 : 1)) * w; if (a > Z + d / 2 + 1) return
    r('UKM'[(i - Math.ceil(j / 2) + 2 * j + 3) % 3], P([...dome(h, a, d / 2, w * .8), pol(0, 0, lo - 20, a + d / 2), pol(0, 0, lo - 20, a - d / 2)])); if (j < 3) ink(O(dome(h + 2, a, d / 2 - 4.4 - (3 - j) * .6, w * .42).slice(1, -1)), 5) }) })
  // On the right checks, every other one with a flower of four petals.
  fan(1090, 716, 386, 14, 10, ['Y', 'R', 'Y'], 206, ({ st, lo, hi }) => { const rows = 2, n = 6, w = (Z - A) / n, h = j => lo + (hi - lo) * j / rows; r('Y', SEC(0, 0, lo, hi, A, Z)); each(rows, j => each(n, i => { const a = A + (i + .5) * w, q = (h(j) + h(j + 1)) / 2, [x, y] = pol(0, 0, q, a); r((i + j) % 2 ? 'S' : 'P', SEC(0, 0, h(j), h(j + 1), A + i * w, A + (i + 1) * w)); if ((i + j) % 2 && j) at('bloom', x, y, 1, a + 45, () => { r('R', B(span(32, m => pol(0, 0, 41 + 7 * Math.cos(m * Math.PI / 4), m * 11.25)))) }); else if ((i + j) % 2) ring(4, (_, t) => dot(...pol(x, y, 17, t + a), 11, 7, t + a)); else ink(TF(NG(0, 0, 15, 4), x, y, 1, a), 2, true) })) })
  // In front the large one: a branch of plum blossom across its folds.
  fan(C, 1376, 800, 0, 12, ['K', 'R', 'M'], 226, ({ k }) => at('plum', 0, 0, 1 / k, 0, () => {
    const p = (q, a) => pol(0, 0, q, a), limb = (l, a, b) => { const w = way(l); r('B', RIB(w, u => -a + (a - b) * u, u => a - (a - b) * u)) }
    // Forks leave the branch between the blossoms; their buds sit close to the wood.
    const twig = (l, bs) => { const w = way(l.map(q => p(...q))); at('fork', 0, 0, 1, 0, () => bold(() => r('B', RIB(w, u => -19 + 3 * u, u => 19 - 3 * u)), 2)); for (const [u, s] of bs) { const [x, y] = w.off(u, s * 34); bold(() => r('R', E(x, y, 28)), 2); ink(ARC(x, y, 13, 190, 300), 5) } }
    // One blossom that is only half open, seen from the side.
    const half = l => { const w = way(l.map(q => p(...q))), e = w.at(1); at('fork', 0, 0, 1, 0, () => bold(() => r('B', RIB(w, u => -19 + 3 * u, u => 19 - 3 * u)), 2)); at('half', e.x, e.y, 1, e.a + 90, () => { bold(() => { r('P', TF(petsA(76, 58), 0, 0, 1, -46)); r('P', TF(petsA(76, 58), 0, 0, 1, 46)); r('R', TF(petsA(88, 72), 0, 0)) }, 2); r('G', SY('0,-34! 14,-22 26,-26! 20,2 0,12!')) }) }
    twig([[556, 243], [620, 241], [690, 245]], [[1, 0]]); half([[560, 272], [600, 270], [640, 272]]); twig([[556, 304], [620, 302.5], [690, 306]], [[1, 0]])
    twig([[540, 232], [486, 234], [440, 240]], [[.62, 1], [1, 0]]); twig([[566, 280], [500, 281], [444, 278]], [[1, 0]]); twig([[570, 300], [500, 303], [440, 300]], [[1, 0]]); twig([[596, 319], [650, 320], [694, 317]], [[1, 0]])
    bold(() => limb([p(460, 198), p(512, 209), p(560, 220), p(546, 238), p(588, 254), p(556, 270), p(586, 288), p(562, 304), p(604, 322), p(596, 336), p(590, 340)], 27, 14), 2)
    const plum = (q, a, s, t, c) => { const [x, y] = p(q, a); bold(() => shareAt(x, y, 5, () => r(c, TF(petsA(s, s * 1.12), 0, 0)), t, 300), 2); ring(5, (_, u) => { ink(L([pol(x, y, s * .3, u + t - 90), pol(x, y, s * .54, u + t - 90)]), 5); dot(...pol(x, y, s * .58, u + t - 90), 6) }); r('Y', E(x, y, s * .24)) }
    plum(636, 229, 92, 0, 'P'); plum(512, 260, 96, 20, 'R'); plum(640, 290, 92, -14, 'P'); plum(520, 317, 84, 10, 'R') }))
}),
scene('nouveauborder', 'Art Nouveau Lilies', () => {
  // The frame is an oval of two stems. They rise from the root, close at the top, and on the way each sends out two whiplash
  // shoots that curl up in the corners. Everything is drawn once and mirrored.
  bg('G'); const cx = C, cy = 716, X = 500, Y = 606, oval = q => E(cx, cy, X + q, Y + q), on = a => [cx + X * Math.cos(a * Math.PI / 180), cy + Y * Math.sin(a * Math.PI / 180)], both = f => { for (const s of [1, -1]) at('half', C, 0, [s, 1], 0, f) }
  at('margin', 0, 0, 1, 0, () => r('O', [...Q(-10, -10, 1520, 1520), ...F(RR(40, 40, 1420, 1420, 34), C)], 8))
  // From p (heading a) in one sweep into a coil round x, y, which begins at the angle b.
  const bez = (p, u, v, q) => span(24, (_, t) => { const k = 1 - t; return [0, 1].map(i => k ** 3 * p[i] + 3 * k * k * t * u[i] + 3 * k * t * t * v[i] + t ** 3 * q[i]) })
  const whip = (p, a, la, x, y, r0, r1, b, turns, lb) => { const q = pol(x, y, r0, b), go = b - 90 - 4; return [...bez(p, pol(...p, la, a), pol(...q, -lb, go), q), ...coil(x, y, r0, r1, b, b - turns, 70).slice(1)] }
  both(() => {
    const up = way(whip([on(24)[0] - C, on(24)[1]], -78, 300, 536, 236, 128, 46, 0, 500, 260), true), low = way(whip([40, 1326], 28, 240, 528, 1262, 134, 54, 90, 480, 200), true)
    // Leaves that spring from the shoots and lie along their sweep.
    const blade = (x, y, a, l, w, c, bend = 0) => at('blade', x, y, 1, a, () => { const s = B(K([[0, 0, 1], [w * .42 + bend * .2, -l * .28], [w * .46 + bend * .6, -l * .6], [bend, -l, 1], [-w * .4 + bend * .6, -l * .62], [-w * .4 + bend * .2, -l * .26]])); r(c, s); ink(O([[0, -l * .1], [bend * .22, -l * .4], [bend * .72, -l * .8]]), 5) })
    const grow = (w, u, s, turn, l, wd, bend) => { const q = w.at(u); blade(q.x, q.y, q.a + 90 + s * turn, l, wd, 'M', bend) }
    grow(up, .24, -1, 16, 160, 78, -8); grow(up, .65, 1, 32, 164, 82, 12); grow(low, .2, -1, 40, 146, 76, 12)
    // A bud hangs in the middle of each side.
    ink(O([[on(10)[0] - C, on(10)[1]], [536, 812], [578, 826], [598, 872]]), 11)
    at('bud', 598, 872, .86, 176, () => { bold(() => r('P', B(K([[0, 10, 1], [46, -40], [60, -120], [38, -200], [0, -250, 1], [-38, -200], [-60, -120], [-46, -40]]))), 3); pairInk(O('8,-60 32,-120 22,-190 0,-240'), 5); r('M', SY('0,-80! 26,-50 44,-14! 18,20 0,22!')) })
    bold(() => { for (const w of [up, low]) r('Y', RIB(w, u => -20 + 9 * u, u => 20 - 9 * u, 0, 1, 110)); for (const w of [up, low]) { const e = w.at(1); r('O', E(e.x, e.y, 27)) } }, 3)
  })
  bold(() => r('Y', oval(20)), 4); r('P', oval(-20)); r('K', oval(-66)); within(oval(-66), () => { r('S', oval(-60)); each(10, i => r(Math.min(i, 9 - i) % 2 ? 'K' : 'S', SEC(cx, 500, 0, 900, 168.75 + i * 20.25, 189 + i * 20.25), 5)) })
  { const w = way(span(73, (_, t) => [cx + (X - 43) * Math.cos(2 * Math.PI * t), cy + (Y - 43) * Math.sin(2 * Math.PI * t)]), true); each(52, i => { const q = w.at((i + .5) / 52); if (Math.hypot(Math.abs(q.x - C) - 254, q.y - 1183) > 20) dot(q.x, q.y, 8) }) }
  ink(oval(-20), 8); ink(oval(-66), 6)
  // The plant: sword leaves, two lilies seen from the side, and the open one in front of the halo.
  both(() => { const sword = (l, w, c) => { const v = way(l); r(c, RIB(v, u => -w * Math.sin(Math.PI * Math.min(1, .16 + u * .84)) ** .8, u => w * Math.sin(Math.PI * Math.min(1, .16 + u * .84)) ** .8, 0, 1, 30)); ink(OFF(v, 0, .08, .86), 5) }
    bold(() => { sword([[24, 1270], [130, 1210], [250, 1130], [338, 1010]], 34, 'M'); sword([[14, 1270], [70, 1150], [98, 1030], [96, 930]], 32, 'G') }, 2)
    r('G', RIB(way('10,1276 90,1220 166,1150 196,1070'), -17, 17))
    // A lily from the side: a trumpet of three petals that curl back, with the stamens reaching out of it.
    at('side', 184, 1086, .72, 14, () => { const lobe = B('-4,18! -30,-60 -52,-136 -100,-176 -160,-172 -212,-122! -206,-196 -152,-252 -84,-250 -38,-200! -30,-120 -10,-30')
      for (const [x, y] of [[-46, -330], [0, -352], [46, -330]]) { ink(O([[x * .2, -180], [x * .6, -270], [x, y]]), 7); dot(x, y, 9, 18, 90 - x * .4) }
      bold(() => { r('P', SY('0,24! 34,-70 52,-160 40,-226 0,-274!')); r('L', lobe); at('lobe', 0, 0, 1, 0, () => r('L', F(lobe))) }, 4); ink(L('0,-60 0,-210'), 5); pairInk(O('30,-96 56,-172 104,-214 156,-216'), 5); r('G', SY('0,-70! 30,-40 40,0 20,30 0,36!')) }) })
  r('G', RIB(way('750,1290 732,1180 722,1070 734,950 772,840 778,720'), -17, 17))
  at('open', C, 500, .86, 0, () => { const broad = [['M', 0, 0], ['C', 60, -40, 128, -130, 112, -230], ['C', 100, -300, 40, -330, 0, -366], ['C', -40, -330, -100, -300, -112, -230], ['C', -128, -130, -60, -40, 0, 0], ['Z']], slim = [['M', 0, 0], ['C', 50, -60, 92, -150, 76, -240], ['C', 64, -300, 24, -330, 0, -352], ['C', -24, -330, -64, -300, -76, -240], ['C', -92, -150, -50, -60, 0, 0], ['Z']]
    bold(() => { ring(3, (_, t) => r('P', TF(slim, 0, 0, 1, t + 60))); ring(3, (_, t) => r('L', TF(broad, 0, 0, 1, t))) }, 4)
    ring(3, (_, t) => { at('rib', 0, 0, 1, t + 60, () => ink(L('0,-190 0,-296'), 5)); at('rib', 0, 0, 1, t, () => { ink(O('0,-90 0,-300'), 5); pairInk(O('24,-160 44,-220 34,-282'), 5) }) })
    ring(6, (_, t) => { const a = pol(0, 0, 150, t - 60); ink(O([[0, 0], pol(0, 0, 78, t - 67), a]), 7); dot(...a, 19, 9, t + 30) }); r('Y', E(0, 0, 32)) })
  // The root holds everything together.
  at('root', C, 1326, 1, 0, () => { bold(() => { for (const [a, l, w] of [[96, 250, 86], [66, 200, 92], [34, 170, 92]]) pair(a === 66 ? 'G' : 'M', TF(lefsA(l, w), 0, 0, 1, a)); r('O', TF(lefsA(160, 100), 0, 0)) }, 3); for (const [a, l] of [[96, 250], [66, 200], [34, 170], [0, 160]]) for (const f of a ? [1, -1] : [1]) ink(L([pol(0, 0, l * (a === 34 ? .66 : .46), f * a - 90), pol(0, 0, l * .82, f * a - 90)]), 5); bold(() => r('O', E(0, 4, 27)), 2) })
}),
scene('mosaicfish', 'Roman Mosaic Fish', () => {
  bg('S')
  // The border: a plait of two strands. A strand that passes below ends at the edge of the other one.
  const N = 8, L0 = 1212 / N, hw = 22, A = 30, cy = -672, box = Q(C - 594, C - 594, 1188, 1188)
  each(4, k => at('plait', C, C, 1, k * 90, () => { r('R', Q(-606, -738, 1212, 132)); const line = s => span((N + 2) * 14 + 1, (_, t) => { const x = -606 - L0 + t * (N + 2) * L0; return [x, cy + s * A * Math.sin((x + 606) * Math.PI / L0)] }), both = { 1: line(1), '-1': line(-1) }, ways = { 1: way(both[1], true), '-1': way(both[-1], true) }
    each(N, i => dot(-606 + (i + .5) * L0, cy, 44, 16))
    within(Q(-606, -738, 1212, 132), () => each(N + 1, i => { const s = i % 2 ? 1 : -1, w = ways[s], o = both[-s], find = (h, x, d) => { let v = (x + 606 + L0) / ((N + 2) * L0); for (let g = 0; g < 300; g++) { const p = w.off(Math.max(0, Math.min(1, v)), h); let near = 1e9; for (const q of o) near = Math.min(near, Math.hypot(q[0] - p[0], q[1] - p[1])); if (near > hw + 1 || v < 0 || v > 1) break; v += d * .0006 } return Math.max(0, Math.min(1, v)) }
      const a = -606 + (i - 1) * L0, b = -606 + (i + 1) * L0, side = h => { const v0 = i ? find(h, a, 1) : .02, v1 = i === N ? .98 : find(h, b, -1); return span(15, (_, t) => w.off(v0 + (v1 - v0) * t, h)) }
      const p = side(-hw), q = side(hw).reverse(); r('OYU'[i % 3], [...O(p), ...O(q).map((c, n) => n ? c : ['L', ...c.slice(1)]), ['Z']]) })); r('U', Q(-738, -738, 132, 132)); r('Y', NG(-672, -672, 42, 4)) }))
  // The fish: one smooth body, a sail of a fin on the back, two swept fins below, a forked tail.
  const yc = 768, X0 = 306, X1 = 960, clamp = v => Math.max(0, Math.min(1, v)), half = u => u < .4 ? 196 * Math.sin(Math.PI / 2 * clamp(u / .4)) ** .74 : 196 - 144 * Math.sin(Math.PI / 2 * clamp((u - .4) / .6)) ** 1.6, X = u => X0 + (X1 - X0) * u, F1 = q => q.map(([x, y, c]) => [x, yc + y, c])
  const top = span(34, (_, t) => [X(t ** 1.3), -half(t ** 1.3)]), body = B(K(F1([...top.map(([x, y], i) => [x, y, i === 33]), ...top.map(([x, y], i) => [x, -y, i === 33]).reverse().slice(0, -1)])))
  const back = F1([[430, -150, 1], [476, -230], [566, -292], [668, -290], [768, -234], [848, -154], [902, -58, 1]]), pelvic = F1([[500, 170, 1], [540, 236], [612, 292], [690, 316, 1], [676, 246], [640, 160, 1]]), anal = F1([[740, 120, 1], [772, 186], [826, 226], [900, 236, 1], [884, 176], [880, 60, 1]])
  const tail = F1([[944, -50, 1], [1000, -62], [1070, -128], [1184, -206, 1], [1178, -110], [1126, 0, 1], [1178, 110], [1184, 206, 1], [1070, 128], [1000, 62], [944, 50, 1]])
  const ringOf = q => { const w = way(q.map(p => [p[0], p[1]])); return span(60, (_, t) => { const a = w.at(t); return [a.x, a.y] }) }, parts = [depth([...top.map(([x, y]) => [x, yc + y]), ...top.map(([x, y]) => [x, yc - y]).reverse()]), depth(ringOf(back)), depth(ringOf(pelvic)), depth(ringOf(anal)), depth([...ringOf(tail.slice(0, 4)), ...ringOf(tail.slice(3, 6)), ...ringOf(tail.slice(5, 8)), ...ringOf(tail.slice(7))])]
  const fish = (x, y) => Math.max(...parts.map(f => f(x, y)))
  // The sea: a halo of small stones along the outline, then three rounds that turn step by step from the shape of the fish into the frame.
  const x0 = C - 594, halo = evensA(iso(fish, -32, x0, x0, x0 + 1188, x0 + 1188, 9)[0], 9, 24), hd = depth(halo), M = 99, gs = 1188 / M, F0 = Array.from({ length: M + 1 }, (_, j) => Array.from({ length: M + 1 }, (_, i) => i && j && i < M && j < M ? hd(x0 + i * gs, x0 + j * gs) >= 0 ? 0 : -1 : 1))
  // Between the halo (0) and the frame (1) the height of a stretched skin: its level lines are the rounds, its slopes the joints.
  { const free = []; F0.forEach((row, j) => row.forEach((v, i) => { if (v < 0) { free.push([i, j]); row[i] = .5 } })); each(420, () => { for (const [i, j] of free) F0[j][i] += 1.88 * ((F0[j][i - 1] + F0[j][i + 1] + F0[j - 1][i] + F0[j + 1][i]) / 4 - F0[j][i]) }) }
  const T = (x, y) => { const u = Math.max(0, Math.min(M - 1e-6, (x - x0) / gs)), v = Math.max(0, Math.min(M - 1e-6, (y - x0) / gs)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (F0[j][i] * (1 - a) + F0[j][i + 1] * a) * (1 - b) + (F0[j + 1][i] * (1 - a) + F0[j + 1][i + 1] * a) * b }
  const level = v => evensA(iso((x, y) => v - T(x, y), 0, x0 - 9, x0 - 9, x0 + 1197, x0 + 1197, 9)[0], 9, 8)
  const rounds = [halo, ...[1 / 3, 2 / 3].map(level), null]
  // A joint runs from one round to the next, always straight across.
  const climb = (f, [x, y], goal, s = 1) => { const l = [[x, y]]; let was = f(x, y); each(120, () => { if (s * (was - goal) >= 0) return; const e = 3, gx = f(x + e, y) - f(x - e, y), gy = f(x, y + e) - f(x, y - e), g = Math.hypot(gx, gy) || 1; const nx = x + s * gx / g * 4, ny = y + s * gy / g * 4, now = f(nx, ny), k = s * (now - goal) >= 0 ? (goal - was) / (now - was || 1) : 1; x += (nx - x) * k; y += (ny - y) * k; was = now; l.push([x, y]) }); return l }
  bold(() => r('K', box), 4)
  each(3, j => { const l = rounds[j], c = level((j + .5) / 3), w = way([...c, c[0]], true), n = Math.round(w.all / [92, 106, 120][j]), out = rounds[j + 1], q = span(n, i => { const p = w.off((i + (j % 2) * .5) / n, 0); return [...climb(T, p, j / 3 + .004, -1).reverse(), ...climb(T, p, (j + 1) / 3 - .004).slice(1)] }); if (!out) for (const l of q) { const [x, y] = l.at(-1), x1 = x0 + 1188, sx = x < C ? x0 : x1, sy = y < C ? x0 : x1, dx = Math.abs(x - sx), dy = Math.abs(y - sy); if (Math.max(dx, dy) < 78) { const keep = l.findIndex(p => Math.hypot(p[0] - sx, p[1] - sy) < 170); l.splice(Math.max(2, keep), 200, [sx, sy]) } else l.push(dx < dy ? [sx, y] : [x, sy]) }
    // Every stone: along the inner line, up its joint, back along the outer line.
    const near = (l, p) => { let b = 0, d = 1e9; l.forEach((a, i) => { const e = Math.hypot(a[0] - p[0], a[1] - p[1]); if (e < d) { d = e; b = i } }); return b }, piece = (l, p, q) => { const a = near(l, p), b = near(l, q), m = l.length, f = (b - a + m) % m, back = f > m / 2, c = back ? m - f : f; return span(Math.max(c - 1, 0), i => l[(a + (back ? -1 : 1) * (i + 1) + m) % m]) }
    each(n, i => { const a = q[i], b = q[(i + 1) % n], mid2 = out ? piece(out, a.at(-1), b.at(-1)) : (([x, y], [u, v]) => x !== u && y !== v ? [[Math.abs(x - C) > Math.abs(u - C) ? x : u, Math.abs(y - C) > Math.abs(v - C) ? y : v]] : [])(a.at(-1), b.at(-1))
      r('KUKMKU'[(i + j * 2) % (n % 6 === 1 ? 5 : 6)], P([...piece(l, b[0], a[0]), ...a, ...mid2, ...[...b].reverse()]), 5) }) })
  // The halo: one light band.
  r('S', softsA(halo, 24, 2), 6);
  ink(box, 9)
  // A fin: spread from its root, cut into long stones.
  const fin = (q, x, y, a0, a1, n, c, c2, wd = 5) => { const sh = B(K(q)); bold(() => r(c, sh), wd); within(sh, () => each(n, i => r(i % 2 ? c2 : c, SEC(x, y, 0, 900, a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n), 5))); ink(sh, 8) }
  fin(back, 640, yc + 40, 206, 322, 7, 'O', 'R'); fin(pelvic, 480, yc + 60, 36, 74, 3, 'O', 'R'); fin(anal, 690, yc + 20, 30, 66, 3, 'O', 'R'); fin(tail, 850, yc, -46, 46, 6, 'O', 'R')
  bold(() => r('Y', body), 8)
  // The body: rows of stones from the gills to the tail, their joints set off from row to row, all of them bent with its round side.
  const pt = (u, g) => [X(clamp(u + .045 * (1 - g * g))), yc + half(clamp(u)) * g * 1.06], U0 = .315, m = [0, .25, .5, .75, 1], tile = (c, a, b, g, h) => r(c, P([...m.map(t => pt(a + (b - a) * t, g)), ...m.map(t => pt(b, g + (h - g) * t)), ...m.map(t => pt(b + (a - b) * t, h)), ...m.map(t => pt(a, h + (g - h) * t))]))
  within(body, () => { each(4, j => { const cut = [0, ...span(6, i => (i + (j % 2 ? .62 : 1)) / 6).filter(v => v < .92), 1].map((v, i) => j === 2 ? [0, .3, .36, .42, .66, .83, 1][i] : v).map(v => U0 + (.79 - U0) * v); each(cut.length - 1, i => tile(j === 0 || j === 3 ? 'UG'[i % 2] : 'OYR'[(i + j) % 3], cut[i], cut[i + 1], j / 2 - 1, j / 2 - .5)) })
    each(2, i => each(2, j => tile((i + j) % 2 ? 'O' : 'U', [.79, .895][i], [.895, 1.08][i], j - 1, j)))
    // The gill cover, a round of stones before it, and the face.
    const head = (u, c) => r(c, P([...span(13, (_, t) => pt(u, t * 2 - 1)), [100, 1200], [100, 300]])); head(U0, 'R'); head(.24, 'Y'); at('jaw', 0, 0, 1, 0, () => r('O', [...O([[260, yc + 24], [X0 + 14, yc + 28], [X0 + 48, yc + 44], [X0 + 96, yc + 40], pt(.24, .3)]), ['L', ...pt(.24, .62)], ['L', ...pt(.24, 1)], ['L', 100, 1200], ['L', 260, 1200], ['Z']])); each(6, i => i && ink(L([pt(.245, i / 3 - 1), pt(U0 - .005, i / 3 - 1)]), 5)) })
  ink(body, 10); at('eye', 408, yc - 50, 1, 0, () => { r('S', E(0, 0, 45)); dot(-4, 0, 15) })
  each(3, i => ink(ARC(400 + i * 28, yc + 78 + i * 8, 13, 20, 160), 5))
  // The breast fin, a fan rooted behind the gills. Its upper edge covers the middle joint, and the stones below it are laid so that no crumb is left.
  const fan = B(K(F1([[530, 2, 1], [580, -12], [644, -15], [692, 6], [707, 52], [690, 98], [652, 118], [606, 100], [564, 50]]))); bold(() => r('R', fan), 4); within(fan, () => each(4, i => r(i % 2 ? 'O' : 'R', SEC(530, yc + 2, 0, 300, [-24, 8, 22, 36][i], [8, 22, 36, 74][i]), 5))); ink(fan, 8)
}),
scene('sugarskull', 'Marigold Sugar Skull', () => {
  bg('L'); each(12, i => r(i % 2 ? 'L' : 'U', SEC(C, 760, 0, 1200, i * 30 - 15, i * 30 + 15)))
  // A marigold: frilled petals in three rounds.
  const frill = (l, w) => B(K([[0, 0, 1], [w * .4, -l * .5], [w * .56, -l * .88], [w * .3, -l * 1.02], [0, -l * .92, 1], [-w * .3, -l * 1.02], [-w * .56, -l * .88], [-w * .4, -l * .5]]))
  const gold = (x, y, q, a, n, big) => { bold(() => ring(n, (i, t) => r(i % 2 ? 'O' : 'Y', TF(frill(q, q * 6.4 / n), x, y, 1, t + a))), 4); if (big) ring(n - 3, (i, t) => r(i % 2 ? 'Y' : 'O', TF(frill(q * .68, q * 4.6 / (n - 3)), x, y, 1, t + a + 12))); if (big === 2 || big === 0) { r('R', E(x, y, q * .36)); ring(5, (_, t) => ink(L([pol(x, y, q * .1, t + a), pol(x, y, q * .26, t + a)]), 5)) } else shareAt(x, y, 5, () => r('R', TF(RP(q * .4, q * .5), 0, 0)), a, 400) }
  const leafs = (x, y, l, as) => as.forEach((a, i) => { r('G', TF(LF(l, l * .52), x, y, 1, a)); ink(L([pol(x, y, l * .5, a - 90), pol(x, y, l * .86, a - 90)]), 5) })
  for (const f of [1, -1]) at('low', C, 0, [f, 1], 0, () => { leafs(540, 1262, 270, [-30, 14]); leafs(400, 1330, 225, [-42]); leafs(400, 1330, 232, [-84]) })
  const skull = SY('0,150! 170,162 312,236 390,364 398,480 380,580 364,668 380,752 382,820 348,888 296,946 262,1020 236,1096 168,1160 80,1192 0,1198!').map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? q : q + C)]);
  // In the calm of the rays: a heart between two drops on either side, and three drops below the chin.
  at('charm', 0, 0, 1, 0, () => { const heart = SY('0,-50! 30,-84 84,-78 96,-34 66,18 0,80!'); for (const x of [136, 1364]) { r('R', TF(heart, x, 758, .72)); for (const a of [0, 180]) r('P', TF(lefsA(66, 56), x, 758 + (a ? 72 : -70), 1, a)) } each(3, i => r('PRP'[i], TF(lefsA([80, 108, 80][i], 62), C + (i - 1) * 74, 1330 + (i % 2) * 34, 1, 180))) })
  bold(() => r('S', skull), 8)
  // Eyes in flowers, a nose, two rows of teeth.
  at('face', C, 0, 1, 0, () => { for (const f of [1, -1]) at('eye', f * 176, 656, [f * .96, .96], 0, () => { ring(10, (i, a) => r(i % 2 ? 'R' : 'P', TF(RP(142, 86), 0, 0, 1, a))); r('U', E(0, 0, 92)); shareAt(0, 0, 6, () => r('M', TF(LF(82, 80), 0, 0)), 0, 300); dot(0, 0, 11) })
    pair('U', B('6,772! 36,790 58,850 40,880 10,860!')); ink(O('-40,740 0,716 40,740'), 5)
    // One mouth line; the teeth stand on it above and below, broad in front and narrow at the sides.
    const line = x => 1022 - 44 * (x / 196) ** 2, tall = x => 80 - 24 * (x / 196) ** 2, edge = [0, 54, 106, 154, 196]
    for (const f of [1, -1]) for (const s of [1, -1]) each(4, i => { const a = edge[i], b = edge[i + 1], h = s > 0 ? 1 : .86; r('M', B(K([[f * a, line(a), 1], [f * a, line(a) - s * h * (tall(a) - 12)], [f * (a + b) / 2, line((a + b) / 2) - s * h * (tall((a + b) / 2) + 4)], [f * b, line(b) - s * h * (tall(b) - 12)], [f * b, line(b), 1]]))) }); ink(O([...[-196, -98, 0, 98, 196].map(x => [x, line(x)])]), 9); for (const f of [1, -1]) ink(O([[f * 196, 978], [f * 220, 966], [f * 236, 944]]), 8)
    // Brow, cheeks and chin.
    const heart = SY('0,-50! 30,-84 84,-78 96,-34 66,18 0,80!'); r('R', TF(heart, 0, 474, .78)); r('R', TF(heart, 0, 1146, .36))
    for (const f of [1, -1]) at('swirl', 0, 0, [f, 1], 0, () => { each(3, i => { const a = -108 + i * 33, p = pol(176, 656, 158, a); r(i % 2 ? 'G' : 'P', TF(lefsA(66, 48), ...p, 1, a + 90)); dot(...pol(176, 656, 172, a + 16.5), 8) })
      // Petals like lashes over each eye; on the cheekbone a flower with two leaves; leaves beside the heart on the chin.
      for (const [a, l] of [[-100, 128], [-140, 98]]) { r('G', TF(lefsA(l, 62), 286, 838, 1, a)) }
      shareAt(286, 838, 5, () => r('P', TF(RP(62, 70), 0, 0)), 0, 200); r('Y', E(286, 838, 19)); r('G', TF(lefsA(118, 48), 38, 1146, 1, 74)); r('P', TF(lefsA(72, 46), 204, 1094, 1, 24)); dot(182, 1102, 6) }) })
  // The crown.
  for (const f of [1, -1]) at('crown', C, 0, [f, 1], 0, () => { leafs(370, 318, 240, [66]); leafs(246, 208, 236, [44]); gold(366, 304, 130, 10, 9, 0); gold(216, 200, 150, 0, 9, 0); gold(478, 1300, 164, 8, 11, 2) })
  gold(C, 204, 174, 0, 12, true)
}),
scene('totem', 'Forest Totem', () => {
  bg('K'); r('Y', E(C, 430, 520)); 
  const pine = (x, y, h, c, c2) => at('pine', x, y, h / 1000, 0, () => { r('B', P('-40,0 40,0 32,-190 -32,-190')); each(3, i => { const w = 300 - i * 70, y0 = -120 - i * 268, y1 = y0 - 350; r(i % 2 ? c2 : c, SY(K([[0, y1, 1], [w * .4, y0 - 130], [w, y0, 1], [w * .5, y0 + 40], [0, y0 + 52]]))); each(2, k => { const y = y0 - 24 - k * 76, q = w * [.56, .27][k]; ink([-1, 1].map(f => O([[f * q * .16, y + 4], [f * q * .55, y - 8], [f * q, y - 34]])).flat(), 5) }) }) })
  pen(5, () => { pine(112, 1396, 880, 'G', 'G'); pine(1398, 1396, 700, 'G', 'G'); pine(316, 1440, 620, 'M', 'M'); pine(1196, 1440, 800, 'M', 'M') }); land('S', '-20,1370 300,1350 750,1330 1200,1350 1520,1370')
  const socket = (x, y, q, c, white = 'S') => { r(white, B([[x - q * 1.5, y + q * .3], [x - q * .6, y - q * .8], [x + q * .6, y - q * .8], [x + q * 1.5, y + q * .3], [x, y + q * .9]])); r(c, E(x, y - 2, q * .56)); ink(E(x, y - 2, q * .32), 2, true) }
  each(9, i => { const x = 60 + i * 172, y = 1440 + (i % 2) * 30; if (Math.abs(x - C) < 390) return; ink([L([[x - 18, y - 26], [x - 4, y]]), L([[x, y - 38], [x, y]]), L([[x + 18, y - 26], [x + 4, y]])].flat(), 5) })
  // Bottom to top: a frog, a bear, an eagle with open wings.
  at('frog', C, 1046, [1, .85], 0, () => { bold(() => {
      // Hind legs: hip, a knee that stands up beside the body, the shin down to a foot with three toes.
      for (const f of [1, -1]) { r('G', B(K([[120, 420, 1], [140, 320], [196, 236], [262, 208], [312, 250], [318, 330], [300, 420, 1]].map(([x, y, c]) => [f * x, y, c])))); r('G', B(K([[176, 440, 1], [186, 408], [222, 398], [246, 414], [270, 396], [304, 398], [322, 416], [350, 404], [380, 414], [386, 440, 1]].map(([x, y, c]) => [f * x, y, c])))) }
      r('Y', SY('0,-10! 200,-10! 214,120 208,220 186,320 170,440! 0,440!')) }, 5)
    for (const f of [1, -1]) { ink(O([[f * 176, 392], [f * 206, 316], [f * 256, 268]]), 6); ink(O([[f * 286, 290], [f * 284, 340], [f * 270, 386]]), 6); r('G', E(f * 98, 72, 74, 72)); socket(f * 98, 76, 40, 'U') }
    // The belly in carved bands; the forelegs come from the shoulders, bend and lay their hands on it.
    r('O', SY('0,240! 80,244 104,300 104,440! 0,440!')); r('S', SY('0,296! 104,296! 104,346! 0,346!')); r('R', SY('0,390! 104,390! 104,440! 0,440!'))
    r('R', SY('0,170! 100,164 172,136! 164,206 88,250 0,256!')); at('lip', 0, 0, 1, 0, () => r('O', SY('0,170! 100,164 172,136! 146,182 86,212 0,218!'))); ink(O('-172,136 -146,182 -86,212 0,218 86,212 146,182 172,136'), 7)
    for (const f of [1, -1]) r('G', B(K([[212, 226, 1], [220, 296], [202, 362], [150, 384], [92, 384], [56, 404], [26, 392], [40, 368], [14, 356], [38, 336], [30, 310], [64, 312], [98, 328], [136, 316], [148, 284], [146, 240, 1]].map(([x, y, c]) => [f * x, y, c])))) })
  at('bear', C, 480, 1, 0, () => { const flip = f => q => q.map(([x, y, c]) => [f * x, y, c])
    bold(() => { r('B', SY('0,-6! 190,-6! 224,120 226,330 214,566! 0,566!')) }, 6)
    // The belly, a carved field with a row of tufts.
    r('O', SY('0,384! 96,392 150,440 158,510 132,566! 0,566!'))
    // Shoulders start below the jaw; the arms bend at the elbow beside the pole and lay broad paws on the belly.
    for (const f of [1, -1]) { const go = flip(f)
      bold(() => r('B', B(K(go([[224, 342, 1], [266, 360], [300, 416], [304, 490], [266, 546], [190, 560, 1], [186, 442, 1], [212, 420], [221, 388]])))), 4)
      ink(O(K(go([[270, 408], [278, 452], [256, 498]]))), 5)
      // Three claws, open and curved, and the paw over their roots.
      bold(() => { each(3, i => { const [x, y, a] = [[82, 452, 24], [68, 494, 2], [80, 534, -20]][i]; r('Y', TF(B('10,-20! -24,-19 -54,4! -26,17 10,20!'), f * x, y, [f, 1], f * a)) }); r('S', B(K(go([[196, 440, 1], [140, 426], [92, 434], [72, 466], [64, 494], [72, 526], [96, 554], [144, 562], [196, 552, 1], [206, 496]])))) }, 2)
      each(2, i => ink(O(K(go([[[82, 474], [104, 476], [122, 472]], [[82, 514], [104, 514], [122, 516]]][i]))), 5)) }
    for (const f of [1, -1]) { r('U', B([[f * 24, 104], [f * 90, 44], [f * 190, 74], [f * 180, 98], [f * 96, 82], [f * 34, 128]])); socket(f * 108, 142, 48, 'K') }
    r('O', SY('0,150! 60,160 100,220 112,282 0,300!')); r('R', SY('0,176! 40,176 52,200 26,232 0,240!')); ink(L('0,240 0,276'), 6); r('R', SY('0,286! 100,274 184,246! 182,336 118,368 0,373!')); r('S', SY('0,286! 100,274 148,258! 138,322 0,334!')); { const teeth = SY('0,286! 100,274 148,258! 138,322 0,334!'); within(teeth, () => each(5, i => ink(L([[(i - 2) * 44 + .6, 262], [(i - 2) * 44 + .6, 350]]), 5))); ink(teeth, 6) } })
  at('eagle', C, 0, 1, 0, () => {
    // The wings open from the shoulders, behind the head: long feathers, short ones over their roots, and the carved arm on top. Each row is
    // laid like tiles from one curve to the next.
    const w0 = way('176,416 300,326 440,254 570,222 676,232'), w1 = way('206,492 320,414 450,346 580,308 692,300'), w2 = way('254,634 350,606 470,556 606,480 716,376')
    const row = (f, a, b, n, long, cs, f2) => each(n, i => { const p = a.off(i / n, 0), q = a.off((i + 1) / n, 0), u = b.off(i / n, 0), v = b.off((i + 1) / n, 0), m = mid(u, v), c = mid(p, q), d = [m[0] - c[0], m[1] - c[1]], l = Math.hypot(...d), g = ([x, y, k]) => [f * x, y, k], z = ([x, y]) => [f * x, y], e = [m[0] + d[0] / l * long, m[1] + d[1] / l * long]; r(cs[i % 2], B(K([[...p, 1], [...u, 1], [u[0] + (e[0] - m[0]) * .72, u[1] + (e[1] - m[1]) * .72].map((t, k) => t + (m[k] - u[k]) * .3), e, [v[0] + (e[0] - m[0]) * .72, v[1] + (e[1] - m[1]) * .72].map((t, k) => t + (m[k] - v[k]) * .3), [...v, 1], [...q, 1]].map(g)))); if (f2) { ink(L([mid(c, m, .5), mid(c, m, .92)].map(z)), 5); const h = .78; ink(O([mid(p, u, h), mid(c, m, h + .07), mid(q, v, h)].map(z)), 5) } })
    for (const f of [1, -1]) { bold(() => { row(f, w1, w2, 7, 26, 'US', true); row(f, w0, w1, 6, 18, 'YO'); r('R', B(K([[130, 330, 1], [270, 214], [420, 146], [570, 122], [690, 170], [676, 232, 1], [570, 222], [440, 254], [300, 326], [150, 430, 1]].map(([x, y, c]) => [f * x, y, c])))) }, 5)
      each(3, i => { const [x, y] = [[312, 258], [442, 198], [572, 172]][i]; r('KYK'[i], E(f * x, y, 42, 32, f * [-30, -20, -4][i])); ink(ARC(f * x, y, 15, 200, 340), 5) }) }
    bold(() => r('U', SY('0,300! 110,304 190,356 212,420 206,480! 0,480!')), 6); each(2, j => each(3 + j, i => r((i + j) % 2 ? 'S' : 'Y', TF(RP(66, 80), (i - 1 - j / 2) * 84, 474 - j * 46))))
    bold(() => r('S', SY('0,36! 118,44 190,118 198,232 170,330 92,368 0,372!')), 6)
    for (const f of [1, -1]) { r('U', B([[f * 22, 140], [f * 90, 84], [f * 168, 112], [f * 164, 138], [f * 96, 124], [f * 30, 166]])); socket(f * 104, 190, 48, 'O', 'Y'); ink(O([[f * 74, 262], [f * 104, 282], [f * 140, 270]]), 5); ink(O([[f * 76, 298], [f * 98, 312], [f * 124, 304]]), 5) }
    bold(() => r('O', SY('0,150! 44,190 66,260 48,330 0,392!')), 2); ink(O('-60,272 0,288 60,272'), 6); for (const f of [1, -1]) dot(f * 22, 232, 6, 10, f * 20) })
}),
scene('ikatdiamonds', 'Ikat Diamonds', () => {
  // The dyed threads run up and down: every slanting edge ends in small teeth, the same on all four sides.
  const teeth = (w, h, n, t) => { const q = []; each(n, i => { const u = i / n, v = (i + 1) / n; q.push([w * u, -h * (1 - u) - (i ? t : 0)], [w * (u + v) / 2, -h * (1 - (u + v) / 2) + t * (i < n - 1 ? .7 : 0)]) }); return [...q, [w, 0], ...q.slice(1).reverse().map(([x, y]) => [x, -y]), [0, h]] }
  const dia = (w, h, n, t) => { const p = teeth(w, h, n, t); return P([...p, ...p.slice(1, -1).reverse().map(([x, y]) => [-x, y])]) }
  bg('S'); const field = Q(110, 110, 1280, 1280)
  within(field, () => { r('R', Q(100, 100, 1300, 1300))
    // Half diamonds lean in from both sides in broad bands, with small whole ones in the gaps.
    for (const x of [110, 1390]) for (const y of [378, 1122]) at('edge', x, y, 1, 0, () => { r('U', dia(372, 252, 8, 14)); r('K', dia(282, 190, 6, 13)); r('S', dia(180, 120, 4, 12)); r('O', dia(88, 58, 2, 10)) })
    for (const x of [110, 1390]) at('edge2', x, C, 1, 0, () => { r('O', dia(116, 84, 3, 10)); r('Y', dia(56, 40, 1, 0)) })
    const little = (x, y, w, h) => at('little', x, y, 1, 0, () => { r('O', dia(w, h, 4, 9)); at('gem', 0, 0, 1, 0, () => r('Y', NG(0, 0, 26, 4))) }); for (const x of [1, -1]) for (const y of [1, -1]) { little(C + x * 208, C + y * 311, 96, 64); { const u = C + x * 344, v = C + y * 568; r('Y', TF(dia(96, 42, 4, 7), u, v)); dot(u, v, 8); for (const f of [1, -1]) ink(NG(u + f * 40, v, 8, 4), 2, true) } at('more', C + x * 420, C + y * 157, 1, 0, () => { r('U', dia(96, 64, 4, 9)); dot(0, 0, 8) }) }
    // Two smaller ones, above and below.
    for (const s of [1, -1]) at('small', C, C + s * 480, [1, s], 0, () => { bold(() => r('Y', dia(320, 120, 6, 11)), 3); r('U', dia(236, 88, 5, 10)); r('S', dia(146, 54, 3, 8)); at('jewel', 0, 0, 1, 0, () => r('R', NG(0, 0, 27, 4))); for (const f of [1, -1]) dot(f * 66, 0, 9) })
    // The great one: three broad hems round a clear field, and in it a star of steps with small diamonds about it.
    at('great', C, C, 1, 0, () => { bold(() => r('Y', dia(486, 332, 9, 17)), 6); r('R', dia(406, 276, 8, 16)); r('S', dia(316, 214, 6, 15)); r('U', dia(188, 128, 4, 14)); r('Y', dia(108, 74, 2, 12)); r('R', NG(0, 0, 36, 4))
      for (const f of [1, -1]) { r('O', NG(f * 242, 0, 31, 4)); dot(0, f * 164, 11) } }) })
  // The border is woven: a running zigzag between two cords, and a block in each corner.
  each(4, k => at('zig', C, C, 1, k * 90, () => { const w = 160; r('S', Q(-640, -750, 1280, 110)); r('U', Q(-640, -672, 1280, 32)); each(8, i => { const x = -640 + i * w; r(Math.min(i, 7 - i) % 2 ? 'R' : 'O', P([[x, -672], [x + w / 2, -734], [x + w, -672]])); if (i) dot(x, -718, 9) }); r('U', Q(-750, -750, 110, 110)); r('Y', NG(-695, -695, 42, 4)) }))
  ink(field, 10)
}),
scene('islamicstar', 'Twelvefold Star', () => {
  // Three squares, each turned by thirty degrees, woven through each other: over and under in turn all the way round.
  bg('U'); const d = 496, hw = 17, X = (j, a, m, b) => { const [c, s, e, f] = [j, m].flatMap(k => pol(0, 0, 1, k * 30)), n = c * f - s * e; return [C + ((d + a) * f - (d + b) * s) / n, C + ((d + b) * c - (d + a) * e) / n] }
  // Straps run on from the hollows of the star to the edge of the page; a quarter of a rosette sits in each corner.
  ring(12, (_, a) => r('L', P([[a - 1, 1], [a - 1, -1]].map(([, s]) => { const p = pol(C, C, 560, a), q = pol(0, 0, hw * s, a + 90); return [p[0] + q[0], p[1] + q[1]] }).concat([-1, 1].map(s => { const p = pol(C, C, 1120, a), q = pol(0, 0, hw * s, a + 90); return [p[0] + q[0], p[1] + q[1]] })))))
  each(4, k => at('corner', C, C, 1, k * 90, () => { bold(() => r('S', E(-C, -C, 214)), 3); each(3, i => r(i % 2 ? 'O' : 'R', TF(LF(178, 112), -C, -C, 1, 105 + i * 30))); each(3, i => ink(L([pol(-C, -C, 92, 15 + i * 30), pol(-C, -C, 142, 15 + i * 30)]), 5)); r('Y', E(-C, -C, 62)); each(4, i => dot(...pol(-C, -C, 188, i * 30 || 4, 0), 8)) }))
  // The twelve points, a tile in a tile; then the strips between two points.
  bold(() => each(12, j => r('S', P([X(j, 0, j + 3, 0), X(j + 3, 0, j + 1, 0), X(j + 1, 0, j + 2, 0), X(j, 0, j + 2, 0)]))), 0)
  each(12, j => { const t = [X(j, 0, j + 3, 0), X(j + 3, 0, j + 1, 0), X(j + 1, 0, j + 2, 0), X(j, 0, j + 2, 0)]; r(j % 2 ? 'Y' : 'O', P(t)); r(j % 2 ? 'O' : 'Y', P(inset(t, hw + 26))) })
  r('R', P(span(24, i => i % 2 ? X(i >> 1, 0, (i >> 1) + 1, 0) : X((i >> 1) - 1, 0, (i >> 1) + 1, 0))))
  r('S', NG(C, C, d / Math.cos(Math.PI / 12), 12, 15))
  each(12, j => { const c = 'GSK'[j % 3]
    r(c, P([X(j, hw, j - 1, -hw), X(j, hw, j + 2, -hw), X(j, -hw, j + 2, -hw), X(j, -hw, j - 1, -hw)]), 7)
    r(c, P([X(j, hw, j + 2, hw), X(j, hw, j + 3, hw), X(j + 3, hw, j + 2, hw), X(j + 3, -hw, j + 2, hw), X(j, -hw, j + 3, -hw), X(j, -hw, j + 2, hw)]), 7) })
  // Inside, the straps draw together: twelve shields, twelve petals, and the star that they leave free.
  const A = d - hw, V = A / Math.cos(Math.PI / 12), r2 = 372, wd = 9.4, r3 = 262, r1 = 176, p = (a, R, t) => pol(C, C, R, a + t), h = 12
  ring(12, (i, a) => { const s = [p(a, A, 0), p(a, V, 15), p(a, A, 30), p(a, r2, 30 - wd), p(a, r3, 15), p(a, r2, wd)], q = [p(a, A, 0), p(a, r2, wd), p(a, r3, 15), p(a, r1, 0), p(a, r3, -15), p(a, r2, -wd)]; r(i % 2 ? 'K' : 'G', P(inset(s, h))); r('U', P(inset(q, h))); r('Y', P(inset(q, h + 25))) })
  const star = span(24, i => i % 2 ? pol(C, C, r3, i * 15) : pol(C, C, r1, i * 15)); bold(() => r('R', P(inset(star, h))), 3)
  r('S', E(C, C, 146)); share(12, i => r(i % 2 ? 'O' : 'Y', TF(LF(134, 74), 0, 0)), 15); r('R', E(C, C, 62)); at('spark', C, C, 1, 0, () => r('K', STAR(0, 0, 38, 6, .56)))
}),
scene('bubbles', 'Soap Bubbles', () => {
  bg('K')
  // A film of soap: broad bands that flow across the sphere, and in the clear cap at the upper left the window of the room, bent.
  const wave = (q, k, w, f) => span(25, (_, t) => { const x = q * (-1.15 + 2.3 * t); return [x, q * (k + w * 1.5 * Math.sin((t + f) * Math.PI * 1.7)) + q * .16 * (1 - (x / q) ** 2)] }), film = (q, cs, from, step, turn = -45) => at('film', 0, 0, 1, turn, () => [...cs].forEach((c, i) => { const p = wave(q, from + i * step, .085, i * .16); r(c, [...O(p), ['L', q * 1.3, q * 1.3], ['L', -q * 1.3, q * 1.3], ['Z']]) }))
  const window4 = (q, c, turn = 0, R = [.5, .655, .685, .86]) => { const g = 1.6; for (const [a0, a1] of [[-160, -135 - g], [-135 + g, -110]]) for (const [r0, r1] of [R.slice(0, 2), R.slice(2)]) r(c, SEC(0, 0, r0 * q, r1 * q, a0 + turn, a1 + turn)) }
  const bubble = (x, y, q, c, f) => at('bubble', x, y, 1, 0, () => { bold(() => r(c, E(0, 0, q)), q > 150 ? 6 : 3); if (f) { f(q); ink(E(0, 0, q), 7) } })
  // Smaller ones are clear in the middle, so that the sky shows through. The colors of the film lie as crescents along the rim, away from
  // the light; each ends in a clean point at the clear round, one after the other. There the window shines, and at the far side a small light answers it.
  const lens = (q, u, l, c) => r(c, E(-q * (u - l) / 2 * Math.SQRT1_2, -q * (u - l) / 2 * Math.SQRT1_2, q * (u + l) / 2)), shine = (q, k) => { const z = -q * k, w = q * (1 - k * Math.SQRT2); for (const [a, b] of [[192, 220], [230, 258]]) ink(ARC(z, z, w * .74, a, b), q > 80 ? 8 : 6) }
  // [how far a round reaches towards the light, how far away from it], as shares of the radius
  const lenses = { 2: [[1, .548]], 3: [[.86, .7], [1, .4]], 4: [[.9, .78], [.76, .56], [1, .33]] }
  const film2 = (x, y, q, cs) => bubble(x, y, q, cs[0], () => { const l = lenses[cs.length], k = (1 - l.at(-1)[1]) / 2 * Math.SQRT1_2
    l.forEach(([u, v], i) => lens(q, u, v, cs[i + 1])); if (q > 150) { const z = -q * k, w = q * (1 - k * Math.SQRT2); for (const [a, b] of [[186, 222], [228, 264]]) r('S', SEC(z, z, w * .5, w * .8, a, b)) } else shine(q, k); ink(ARC(0, 0, q * .85, 26, 62), 5) })
  // Others carry their colors as bands that flow across the whole sphere.
  const swirl = (x, y, q, cs, turn, from = -.38, step = .44) => bubble(x, y, q, cs[0], () => { at('swirl', 0, 0, 1, turn, () => [...cs.slice(1)].forEach((c, i) => { const p = wave(q, from + i * step, .1, i * .3); within(E(0, 0, q), () => r(c, [...O(p), ['L', q * 1.3, q * 1.3], ['L', -q * 1.3, q * 1.3], ['Z']])) })); ink(ARC(0, 0, q * .8, 198, 226), q > 80 ? 8 : 6); ink(ARC(0, 0, q * .8, 236, 250), q > 80 ? 8 : 6) })
  const tiny = (x, y, q, c) => bubble(x, y, q, c, () => { ink(ARC(0, 0, q * .58, 195, 255), 6); if (q > 34) ink(ARC(0, 0, q * .62, 30, 60), 4) })
  // The largest one mirrors the whole garden out to its own edge, where two thin bands of color run along the rim. The scene is drawn flat and then bent with
  // the sphere: what stands in the middle is large, and towards the rim everything leans over and crowds together.
  const bow = (x, y) => { const k = Math.sqrt(1 + (x * x + y * y) / 176400); return [x / k, y / k] }
  const bend = sh => { let a = [0, 0], first = a; const out = [], to = (n, f) => each(n, i => out.push(['L', ...bow(...f((i + 1) / n))])); for (const [o, ...v] of sh) { const p = a; if (o === 'M') { a = first = v; out.push(['M', ...bow(...v)]) } else if (o === 'L') { to(8, t => mid(p, v, t)); a = v } else if (o === 'C') { const [x1, y1, x2, y2, x3, y3] = v; to(10, t => { const s = 1 - t, m = (q, b, c, d) => s * s * s * q + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; return [m(p[0], x1, x2, x3), m(p[1], y1, y2, y3)] }); a = [x3, y3] } else { to(8, t => mid(p, first, t)); out.push(['Z']); a = first } } return out }
  const leaves = (x, y, a, b, n = 8) => B(span(n * 3, i => { const z = i % 3 ? 1.1 : .93, [u, v] = pol(0, 0, z, i * 120 / n - 90); return Object.assign([x + a * u, y + b * v], { corner: !(i % 3) }) }))
  bubble(934, 548, 384, 'M', q => { r('Y', E(-q * .035, -q * .035, q * .95)); const view = E(0, 0, q * .68); at('garden', -q * .075, -q * .075, 1.286, 0, () => { r('K', view); within(view, () => {
      const R = (c, sh, w) => r(c, bend(sh), w), I = (sh, w = 5) => ink(bend(sh), w)
      R('Y', E(104, -262, 27)); ring(10, (_, a) => I(L([pol(104, -262, 38, a), pol(104, -262, 52, a)])))
      R('L', B('-500,90! -400,0 -270,-66 -150,-30 -20,-6 80,-20 200,-66 320,-40 500,90! 500,400! -500,400!')); R('G', B('-500,160! -330,82 -180,46 0,36 180,46 330,82 500,160! 500,700! -500,700!'))
      // the cottage: chimney, wall, a broad roof of tiles with a round window in it, door and windows
      bold(() => { R('O', Q(4, -214, 44, 70)); R('S', Q(-162, -72, 232, 142)); const roof = P('-196,-62 -148,-158 54,-158 102,-62'); R('R', roof); short(bend(roof), () => each(3, j => each(8, i => { const x = -190 + i * 42 + j % 2 * 21, y = -130 + j * 28; I(O([[x - 17, y - 9], [x, y + 7], [x + 17, y - 9]]), 4) })), 9) }, 3)
      R('Y', E(-47, -112, 24))
      R('O', ARCH(-74, -32, 56, 102)); dot(...bow(-32, 26), 5); for (const x of [-148, 4]) { R('Y', Q(x, -40, 52, 54)); I(L([[x + 26, -40], [x + 26, 14]])); I(L([[x, -13], [x + 52, -13]])) }
      // the old tree beside it carries three masses of leaves
      bold(() => { R('O', B('152,70! 170,32 170,-60! 214,-60! 212,32 232,70! 192,62')); R('M', leaves(142, -96, 46, 42, 7)); R('M', leaves(242, -94, 46, 42, 7)); R('G', leaves(192, -152, 62, 48, 8)) }, 2)
      for (const [x, y] of [[168, -160], [208, -150], [134, -90], [252, -88]]) I(O([[x - 12, y + 5], [x, y - 7], [x + 12, y + 5]]))
      // path, and a fence with a gap for it
      R('S', B('-76,70! -16,70! -12,120 20,200 64,290 140,420! -80,420! -46,300 -68,200 -84,120'))
      const foot = x => 159 + (x / 330) ** 2 * 50; for (const l of [[-330, -128], [-14, 330]]) I(O(span(9, (_, t) => { const x = l[0] + (l[1] - l[0]) * t; return [x, foot(x) - 34] })), 12)
      for (const [x, w] of [[-146, 36], [-198, 38], [-254, 42], [-312, 42], [6, 36], [58, 36], [112, 38], [168, 40], [228, 42]]) { const y = foot(x), h = w / 2; R('Y', P([[x - h, y], [x - h, y - 58], [x, y - 82], [x + h, y - 58], [x + h, y]])) }
      // the flowers nearest to us grow in from the rim
      for (const [x, list] of [[-176, [[-166, 200, 38, 'R'], [-104, 250, 36, 'P']]], [176, [[104, 250, 36, 'P'], [166, 200, 38, 'R']]]]) { bold(() => R('M', leaves(x, 312, 130, 100, 11)), 2); for (const [u, v, k, c] of list) { R(c, leaves(u, v, k, k, 5)); dot(...bow(u, v), 7) } }
    }); ink(view, 6) }); window4(q, 'S', 4, [.772, .85, .874, .95]) })
  film2(1190, 1010, 196, 'OLPM')
  // The stream: it rises from the ring of the wand in one long bend, every bubble larger than the one before, each floating free of the next.
  each(7, i => { const [x, y, q, c, turn] = [[428, 618, 25, 'P'], [352, 568, 36, 'Y'], [450, 494, 50, 'M'], [298, 420, 78, 'LK'], [82, 306, 112, 'YPS', -18], [232, 74, 126, 'PLM'], [420, 196, 142, 'MYOS', -32]][i]
    if (i < 3) tiny(x, y, q, c); else if (turn) swirl(x, y, q, c, turn, c.length > 3 ? -.5 : -.3, c.length > 3 ? .4 : .5); else film2(x, y, q, c) })
  // Beyond the great one the stream goes on round it, down the right side and below, and gets small again.
  film2(1322, 166, 112, 'LS'); tiny(1396, 72, 42, 'Y'); swirl(1456, 374, 100, 'SPL', -28, -.3, .5); tiny(1446, 540, 40, 'O'); film2(1414, 794, 84, 'YK'); tiny(1448, 646, 36, 'P'); swirl(896, 1164, 104, 'YML', -20, -.3, .5); tiny(1046, 1262, 46, 'P'); tiny(742, 1098, 34, 'O'); film2(110, 812, 82, 'RY'); tiny(214, 924, 40, 'L')
  // The table, with the open jar and the wand that made them.
  const cloth = (i, y) => [C + (i - 4) * 187.5 * (1 + (y - 1336) / 900), y]; each(2, j => each(8, i => r((i + j) % 2 ? 'S' : 'R', P([cloth(i, 1336 + j * 78), cloth(i + 1, 1336 + j * 78), cloth(i + 1, 1414 + j * 100), cloth(i, 1414 + j * 100)]))))
  ink(L('0,1336 1500,1336'), 9)
  at('jar', 296, 1450, 1, 0, () => {
    // Looking down a little into the neck: the rim with its dark mouth, and the wand that stands in it.
    bold(() => { r('P', B('-104,-300! -114,-280 -184,-236 -196,-150 -190,-26 -150,8 0,24 150,8 190,-26 196,-150 184,-236 114,-280 104,-300!')); r('O', [['M', -122, -356], ['L', -122, -312], ['C', -122, -291, -67, -274, 0, -274], ['C', 67, -274, 122, -291, 122, -312], ['L', 122, -356], ['Z']]); r('Y', E(0, -356, 122, 46)) }, 4); r('M', E(0, -356, 90, 29)); each(5, i => { const x = (i - 2) * 42, y = -312 + 38 * Math.sqrt(1 - (x / 122) ** 2); ink(L([[x, y - 22], [x, y - 10]]), 5) })
    // The stick goes down into the soap: a ring on the surface shows where.
    ink(ARC(4, -352, 30, 20, 160).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? -352 + (q + 352) * .42 : 4 + (q - 4) * 1.5)]), 5)
    within([['M', -300, -900], ['L', 500, -900], ['L', 500, -356], ['L', 40, -356], ['C', 30, -340, -24, -340, -34, -356], ['L', -300, -356], ['Z']], () => at('wand', 96, -650, 1, 14, () => { bold(() => { r('R', Q(-20, 100, 40, 260)); r('R', E(0, 0, 122)) }, 4); each(24, i => ink(L([pol(0, 0, 99, i * 15), pol(0, 0, 113, i * 15)]), 5)); r('S', E(0, 0, 85)); within(E(0, 0, 85), () => film(85, 'LY', -.1, .45)); ink(E(0, 0, 85), 6) }))
    r('S', RR(-148, -204, 296, 156, 30)); at('mark', 0, 0, 1, 0, () => each(3, i => { r('YLO'[i], E([-86, -4, 80][i], [-120, -132, -116][i], [30, 44, 28][i])); ink(ARC([-86, -4, 80][i], [-120, -132, -116][i], [16, 28, 14][i], 190, 270), 5) })) })
  // Its lid lies beside it.
  at('lid', 764, 1390, 1, 0, () => { bold(() => r('O', [['M', -124, -34], ['L', -124, 24], ['C', -124, 45, -67, 62, 0, 62], ['C', 67, 62, 124, 45, 124, 24], ['L', 124, -34], ['Z']]), 4); bold(() => r('Y', E(0, -34, 124, 38)), 2); ink(ARC(0, 0, 1, 200, 340).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? -34 + q * 23 : q * 86)]), 5); each(5, i => { const x = (i - 2) * 44, y = 24 + 38 * Math.sqrt(1 - (x / 124) ** 2); ink(L([[x, y - 34], [x, y - 14]]), 5) }) })
}),
scene('doodlehills', 'Doodle Hills', () => {
  bg('K')
  at('sun', 1186, 200, .7, 0, () => { ring(12, (i, a) => r(i % 2 ? 'O' : 'Y', TF(i % 2 ? LF(236, 84) : LF(264, 84), 0, 0, 1, a))); bold(() => r('Y', E(0, 0, 128)), 3); ink(O(coil(0, 0, 100, 10, -90, 900, 60)), 6) })
  const puff = (x, y, k, f) => at('cloud', x, y, [k * f, k], 0, () => { r('S', B('-196,54 -244,34 -258,-8 -222,-46 -166,-40 -140,-92 -76,-126 -4,-116 44,-72 98,-94 152,-74 172,-30 218,-28 250,6 238,42 196,54 90,50 0,54 -100,50')); ink(O(coil(-60, -40, 50, 8, 180, 620, 20)), 5); ink(O(coil(110, -26, 36, 8, -20, -420, 18)), 5) }); puff(330, 210, 1.1, 1); puff(744, 122, .7, -1)
  // A hill: its outline, the pattern cut to it, the outline once more.
  const hill = (c, t, f) => { const sh = B(t); bold(() => r(c, sh), 3); within(sh, f); ink(sh, 8) }
  // n: the name of its group; ch: where the chimney stands
  const house = (n, x, y, k, c, c2, d = 0, ch = 26) => at('house' + n, x, y, k, 0, () => { bold(() => { r('O', Q(ch, -164, 26, 70)); r(c, Q(-62, -96, 124, 96)); r(c2, P('-84,-90 0,-172 84,-90')) }, 3); r('O', ARCH(-18 + d, -58, 36, 58), 5); at('pane' + n, 0, 0, 1, 0, () => { for (const f of [-1, 1]) r('K', Q(f * 40 - 13 - d / 2, -66, 26, 30), 5) }); dot(0, -122, 9) })
  // Trees stand on their hills with spreading roots; the trunk forks and its boughs run up into the crown.
  const trunk = h => B(`-36,14! -17,-14 -13,${-h * .5} -15,${-h}! 15,${-h}! 13,${-h * .5} 17,-14 36,14! 12,6 0,12 -12,6`), bough = (...l) => ink(l.map(q => O(q)).flat(), 7)
  const lobes = (n, R0, q, y, f = 0) => softsA(iso(deep([[0, y, R0], ...span(n, i => [...pol(0, y, R0, i * 360 / n + f), q])]), 0, -200, y - 200, 200, y + 200, 6)[0], 9, 0)
  const curl = (x, y, k) => at('tree', x, y, k, 0, () => { bold(() => { r('B', trunk(124)); r('G', lobes(9, 62, 34, -200, -90)) }, 3); bough([[-6, -122], [-10, -142], [-30, -160]], [[6, -122], [10, -142], [30, -160]]); ink(O(coil(0, -212, 42, 6, 90, 700, 24)), 5) })
  const fir2 = (x, y, k) => at('tree', x, y, k, 0, () => bold(() => { r('B', trunk(100)); each(3, i => { const w = 96 - i * 20, v = -84 - i * 62; r('G', SY(K([[0, v - 110, 1], [w * .42, v - 40], [w, v, 1], [w * .5, v + 12], [0, v + 16]]))) }) }, 3))
  const leafy = (x, y, k) => at('tree', x, y, k, 0, () => { bold(() => { r('B', trunk(104)); r('G', SY('0,-290! 44,-232 70,-160 58,-104 0,-84')) }, 3); bough([[0, -100], [0, -170], [0, -246]], [[0, -128], [-20, -144], [-38, -168]], [[0, -128], [20, -144], [38, -168]], [[0, -172], [-16, -188], [-28, -208]], [[0, -172], [16, -188], [28, -208]]) })
  const three = (x, y, k) => at('tree', x, y, k, 0, () => { bold(() => { r('B', B('-36,14! -17,-14 -14,-62 -30,-94 -78,-138! -58,-160! -14,-122 -13,-216! 13,-216! 14,-122 58,-160! 78,-138! 30,-94 14,-62 17,-14 36,14! 12,6 0,12 -12,6')); r('G', lobes(7, 42, 24, -250)); at('l', -76, 0, 1, 0, () => r('G', lobes(7, 36, 20, -172))); at('l', 76, 0, 1, 0, () => r('G', lobes(7, 36, 20, -172))) }, 3); ink(ARC(0, -256, 28, 190, 320), 5); ink(ARC(-80, -176, 24, 190, 320), 5); ink(ARC(80, -176, 24, 220, 350), 5) })
  hill('L', '100,1300! 160,960 380,640 560,550 720,520 900,540 1080,620 1300,1000 1340,1300! 100,1300!', () => { each(9, i => r(i % 2 ? 'L' : 'P', SEC(720, 1300, 0, 900, 205 + i * 14.5, 219.5 + i * 14.5))); each(9, i => { const a = 212.2 + i * 14.5; each(4, j => i < 6 && i !== 4 && !(i === 3 && j < 3) && dot(...pol(720, 1300, 720 - j * 60, a), 10 - j)) }) })
  // The path comes over the green hill, climbs this one and ends at the doors.
  within(B('100,1300! 160,960 380,640 560,550 720,520 900,540 1080,620 1300,1000 1340,1300! 100,1300!'), () => { const main = way('684,880 712,800 720,710 708,630 716,540'), side = way('716,722 668,718 610,710 552,684 531,626'); r('S', RIB(side, u => -18 - 8 * u, u => 18 + 8 * u, 0, 1, 24)); r('S', RIB(main, u => -30 - 4 * u, u => 30 + 4 * u, 0, 1, 30)) })
  // the small house stands lower on the hill, in front of the big one
  house('2', 716, 556, 1.9, 'Y', 'L'); house('', 526, 640, 1.2, 'S', 'R', 4, -52); leafy(1000, 592, .92)
  hill('Y', '-20,650! 100,600 260,600 440,700 560,860 640,1300! -20,1300!', () => { each(4, i => { r(i % 2 ? 'O' : 'S', E(180, 1130, 480 - i * 92, 480 - i * 92)) }); ring(60, (i, a) => a > 190 && a < 300 && ink(O([pol(180, 1130, 494, a), pol(180, 1130, 524, a + 1.5)]), 5)); each(20, i => dot(...pol(180, 1130, 342, 187 + i * 7), 9)); each(18, i => ink(ARC(...pol(180, 1130, 412, 190 + i * 10), 22, 100 + i * 10, 280 + i * 10), 5)) })
  curl(131, 612, 1.06); fir2(302, 628, .9)
  // The red hill wears rows of large scales, each row over the one below it.
  const ox = 1350, oy = 1500, row = (R, da, h) => span(161, (_, t) => { const a = 196 + 148 * t; return pol(ox, oy, R - h * Math.abs(Math.sin((a - 270) / da * Math.PI)) ** .7, a) })
  const red = '900,1300! 970,860 1110,700 1270,640 1420,640 1520,690! 1520,1300!', rim = depth([...smooth('900,1300 970,860 1110,700 1270,640 1420,640 1560,690'), [1700, 700], [1700, 1300]]); hill('R', red, () => at('scale', 0, 0, 1, 0, () => [[500, 13.6], [622, 11], [742, 9.2]].forEach(([R, da], j) => { r('ORO'[j], P([...row(R, da, 50), ...span(8, (_, t) => pol(ox, oy, 1400, 344 - 148 * t))]))
    each(17, i => { const a = 270 + (i - 7.5) * da, p = pol(ox, oy, R - 4, a); if (rim(...p) < 84 || (p[0] < 1125 && p[1] > 1020)) return; ink(O(span(9, (_, t) => { const b = a + (t - .5) * da * .62; return pol(ox, oy, R + 30 - 44 * Math.sin(Math.PI * (.19 + .62 * t)) ** .8, b) })), 5); dot(...pol(ox, oy, R + 24, a), 7) }) })))
  leafy(1138, 694, .93); three(1344, 648, .96)
  hill('G', '220,1520! 310,1180 450,960 630,850 830,870 1010,1000 1130,1220 1180,1520!', () => {
    // Bands that follow the hill, each with its own pattern, and a cobbled path across them.
    const mx = 716, my = 1850, R = [1040, 910, 760, 620, 480]; each(4, i => r(i % 2 ? 'Y' : 'G', E(mx, my, R[i])))
    each(40, i => { const a = 238 + i * 1.62; if ((a > 259.6 && a < 267) || (a > 276.4 && a < 280)) ink([L([pol(mx, my, 936, a), pol(mx, my, 972, a - .5)]), L([pol(mx, my, 936, a), pol(mx, my, 972, a + .7)])].flat(), 4) })
    each(2, i => { const a = [254, 282][i], [x, y] = pol(mx, my, 836, a); for (const [k, h] of [[-5.4, 9], [5.4, 9], [-7.6, 6], [7.6, 6]]) if (i || Math.abs(k) < 7) dot(...pol(mx, my, 836, a + k), h); shareAt(x, y, 5, () => r('P', TF(RP(54, 60), 0, 0)), i * 20, 200); r('O', E(x, y, 20)) })
    each(5, i => { const a = [228, 249.6, 277, 285, 293][i], p = pol(mx, my, 690, a); at('lotus', ...p, 1, a + 90, () => { r('P', B('0,-46! 14,-22 44,-36! 40,8 0,24 -40,8 -44,-36! -14,-22')); ink(L('0,-22 0,2'), 5) }) }); each(24, i => { const [x, y] = pol(mx, my, 550, 236 + i * 3); if (x > 470 && x < 960 && Math.abs(x - 722) > 124) dot(x, y, 9) })
    // The path comes from behind the crest, a little aside and wider than it is on the far hill; every stone in it is large.
    const path = way('756,826 752,900 706,984 640,1080 640,1200 720,1310 742,1420 690,1560'), wide = u => 42 + 78 * u ** 1.2; r('S', RIB(path, u => -wide(u), wide, 0, 1, 60)); at('stone', 0, 0, 1, 0, () => each(8, i => { const u = .16 + .8 * (i / 7) ** .95, w = wide(u), two = i > 3; each(two ? 2 : 1, k => { const p = path.off(u + (two ? k * .035 : 0), two ? (k - .5) * w * .9 : (i % 2 - .5) * w * .5); r('O', E(...p, w * (two ? .34 : .44), w * (two ? .25 : .33), path.at(u).a + 90 + (i * 37 + k * 50) % 30 - 15)) }) })) })
  hill('L', '-20,1130! 120,1060 260,1100 380,1230 440,1520! -20,1520!', () => each(7, i => { const v = way([[-40, 1190 + i * 62], [60, 1150 + i * 62], [170, 1200 + i * 62], [290, 1160 + i * 62], [460, 1230 + i * 62]]); i % 2 ? stitch(v, 34, 16, 0, 7) : r(i % 4 ? 'P' : 'K', RIB(v, -20, 20)) }))
  hill('P', '960,1520! 1030,1320 1160,1190 1330,1140 1520,1170! 1520,1520!', () => { const v = way('960,1306 1060,1262 1190,1222 1330,1202 1560,1222'); at('band', 0, 0, 1, 0, () => r('L', [...OFF(v, u => 8 * Math.sin(u * Math.PI * 15), 0, 1, 90), ['L', 1560, 1000], ['L', 960, 1000], ['Z']])); each(3, i => { const x = 1122 + i * 143, y = [1430, 1340, 1406][i]; ink([['M', x, 1520], ['L', x, y]], 8); r('G', TF(LF(108, 74), x, y + 104, 1, -36)); r('G', TF(LF(108, 74), x, y + 104, 1, 36)); r(i % 2 ? 'O' : 'R', TF(SY('0,-70! 20,-40 52,-84! 60,0 34,44 0,50!'), x, y)) }) })
}),
scene('contours', 'Contour Map', () => {
  // The border: a scale in two colors all the way round.
  bg('B'); each(4, k => at('rim', C, C, 1, k * 90, () => { each(9, i => r(i % 2 ? 'S' : 'R', Q(-630 + i * 140, -700, 140, 70))); r('Y', Q(-700, -700, 70, 70)); ink(STAR(-665, -665, 22, 4, .4), 2, true) }))
  const map = Q(120, 120, 1260, 1260); bold(() => r('G', map), 4)
  // Height is a rule for every point of the map: one great mountain in the west, a low hill in the east, level ground round the river and the
  // lake. The contour lines are read off it at equal steps, so they are nested and evenly spaced everywhere.
  const flow = [[1010, 40], [1004, 160], [974, 290], [972, 410], [930, 530], [872, 640], [858, 760], [806, 880], [730, 980], [680, 1100]], bed = barsA(flow, 26, 46), k = 26
  const water = (x, y) => meltsA(34, bed(x, y), deep([[650, 1196, 96], [752, 1206, 92], [552, 1222, 82], [650, 1236, 92]])(x, y))
  const least = (...v) => { const m = Math.min(...v); return m - k * Math.log(v.reduce((s, q) => s + Math.exp((m - q) / k), 0)) }
  const cone = (x, y, cx, cy, a, long, top) => { const u = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a), v = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a), w = Math.atan2(v, u); return top - Math.hypot(u / long, v) * (1 + .07 * Math.sin(3 * w + 1) + .05 * Math.cos(2 * w) + .025 * Math.sin(5 * w)) }
  const A = (x, y) => least(cone(x, y, 496, 508, .75, 1.12, 380), -46 - bed(x, y), x - 138, y - 138), H = (x, y) => least(cone(x, y, 1180, 566, 1.3, 1.14, 190), -40 - bed(x, y), 1362 - x, y - 356), step = 47
  const lines = (f, hue) => each(hue.length, i => { for (const l of iso(f, i * step, 120, 120, 1380, 1380, 12)) { if (l.length < 14) continue; const sh = softsA(l, 26, 4); if (i % 4) r(hue[i], sh, 6); else bold(() => r(hue[i], sh), 2) } })
  lines(A, 'MYSORBPS'); lines(H, 'MYSO')
  // The road comes over the bridge, runs through the village and leaves the map in the east; one arm leads down to the fields, another round the single house to them.
  const roads = [[[[920, 722], [966, 756], [1002, 800], [1016, 880], [1018, 960]], 18], [[[1000, 960], [1140, 960], [1280, 960], [1420, 960]], 20], [[[1018, 960], [960, 962], [920, 978], [908, 1020], [914, 1120]], 18], [[[1234, 960], [1236, 1020], [1224, 1070], [1194, 1100], [1150, 1108], [1060, 1108]], 18]].map(([p, q]) => barsA(smooth(p, 60), q)), road = (x, y) => meltsA(6, ...roads.map(f => f(x, y)))
  pen(5, () => at('lane', 0, 0, 1, 0, () => within(map, () => { const l = iso(road, 0, 840, 680, 1440, 1180, 6).map(q => softsA(q, 14, 4)); r('S', l.flat()) })))
  // Fields bend round the lake in three strips, each ploughed or planted along its own curve.
  const fx = 650, fy = 1206, strip = [[230, 300, -23, 2], [230, 300, 2, 27], [300, 372, -23, 1], [300, 372, 1, 25], [372, 446, -23, 0], [372, 446, 0, 22]], field = i => r('YOSMOY'[i], SEC(fx, fy, ...strip[i]))
  bold(() => { each(4, field); at('field', 0, 0, 1, 0, () => { field(4); field(5) }) }, 2)
  strip.forEach(([q0, q1, a0, a1], i) => { const q = (q0 + q1) / 2; if (i % 3 === 1) each(4, n => each(i === 1 ? 1 : 2, m => dot(...pol(fx, fy, i === 1 ? q : q - 14 + m * 28, a0 + (a1 - a0) * (n + .75) / 4.5), 6))); else if (i % 3 === 0) for (const h of [-12, 12]) ink(ARC(fx, fy, q + h, a0 + 5, a1 - 5), 5); else each(4, n => { const a = a0 + (a1 - a0) * (n + 1) / 5; ink(L([pol(fx, fy, q - 20, a), pol(fx, fy, q + 20, a)]), 5) }) })
  // River and lake are one water with one shore; an island, a sailing boat and ripples.
  within(map, () => { bold(() => r('U', softsA(iso(water, 0, 100, 60, 1400, 1400, 9)[0], 20, 5)), 2) })
  each(7, i => { const w = way(flow, false), u = .14 + i * .115; if (Math.abs(u - .6) < .07) return; ink(O(span(9, (_, t) => w.off(u - .022 + .044 * t, 4 * Math.sin(t * Math.PI * 4)))), 5) })
  r('S', B('530,1236 566,1210 616,1214 640,1238 606,1260 556,1260')); for (const [x, y, w] of [[590, 1156, 26], [612, 1290, 26]]) ink(O([[x - w, y], [x - w / 2, y - 7], [x, y], [x + w / 2, y - 7], [x + w, y]]), 5)
  at('boat', 744, 1232, 1.45, 0, () => { bold(() => { r('R', B('-46,-4! 0,2 46,-4! 32,28 -32,28')); r('Y', P([[-4, -10], [-4, -84], [42, -10]])) }, 2); ink(L('-4,-84 -4,0'), 6) })
  // A footpath leads from the summit over a bridge to the village and on to the other top.
  const path = way([[506, 540], [640, 640], [752, 676], [866, 700], [980, 776], [1040, 782], [1100, 728], [1150, 598]]), off = (x, y) => -bed(x, y)
  { const n = Math.round(path.all / 36); each(n, i => { const a = path.off((i + .2) / n, 0), b = path.off((i + .8) / n, 0); if (off(...a) > 12 && off(...b) > 12 && road(...a) < -5 && road(...b) < -5) ink(L([a, b]), 8) }) }
  { let best = [1e9]; each(300, i => { const q = path.at(i / 299), d = off(q.x, q.y); if (d < best[0]) best = [d, q.x, q.y, q.a] }); at('bridge', best[1], best[2], 1, best[3], () => { bold(() => r('B', RR(-70, -30, 140, 60, 8)), 3); each(4, i => ink(L([[-42 + i * 28, -14], [-42 + i * 28, 14]]), 5)) }) }
  for (const [x, y, q] of [[477, 510, 30], [1166, 556, 34]]) { ink(P([[x - q * .8, y + q * .5], [x, y - q * .8], [x + q * .8, y + q * .5]]), 4, true) }
  // The village on the plain: church and houses stand along the road in one row, one more across the way.
  const cot = (x, y, q, c, c2) => at('cot', x, y, q, 0, () => { bold(() => { r(c, Q(-36, -48, 72, 48)); r(c2, P('-48,-44 0,-92 48,-44')) }, 2); at('door', 0, 0, 1, 0, () => r('B', ARCH(-31, -38, 28, 38), 5)) })
  at('church', 1120, 942, 1.06, 0, () => { bold(() => { r('S', Q(10, -66, 88, 66)); r('R', P('4,-62 26,-108 82,-108 104,-62')); r('S', Q(-40, -108, 50, 108)); r('U', P('-48,-104 -15,-160 18,-104')) }, 2); at('door', 0, 0, 1, 0, () => r('B', ARCH(-29, -44, 28, 44), 5)); dot(-15, -78, 8) })
  cot(941, 942, 1.07, 'Y', 'R'); cot(1296, 942, 1.08, 'Y', 'O'); cot(1138, 1090, 1.05, 'P', 'O')
  // One great wood in the south-west and a small one in the north-east. Firs, round trees on their trunks and slim poplars stand in rows,
  // the front ones larger and laid over the feet of those behind.
  const fir = (x, y, q) => { r('M', TF(SY('0,-152! 38,-94 27,-96! 53,-48 41,-50! 66,0! 24,9 0,11'), x, y, q)); for (const [a, b, c, d] of [[-10, -98, 3, -90], [8, -58, 24, -48], [-34, -24, -14, -14]]) ink(L([[x + a * q, y + b * q], [x + c * q, y + d * q]]), 5) }
  const round = (x, y, q) => { r('B', TF(P('-22,-52 22,-52 24,6 -24,6'), x, y, q)); r('Y', B(span(7, i => pol(x, y - 98 * q, (i % 2 ? 54 : 61) * q, i * 360 / 7 - 90)))); ink(O([[x - 22 * q, y - 98 * q], [x - 4 * q, y - 116 * q], [x + 18 * q, y - 104 * q]]), 5) }
  const poplar = (x, y, q) => { r('O', TF(SY('0,-172! 30,-112 36,-46 16,6 0,9'), x, y, q)); for (const [u, v] of [[-5, -104], [8, -70], [-9, -40]]) ink(O([[x + (u - 9) * q, y + (v + 7) * q], [x + u * q, y + (v - 5) * q], [x + (u + 9) * q, y + (v + 7) * q]]), 5) }
  const grove = list => at('grove', 0, 0, 1, 0, () => list.forEach(([t, ...v]) => t(...v)))
  grove([[fir, 192, 1048, .8], [poplar, 346, 1076, .7], [round, 270, 1078, .82], [fir, 412, 1092, .76], [round, 428, 1190, .88], [poplar, 196, 1160, .9], [fir, 306, 1184, 1], [round, 204, 1268, .98], [poplar, 384, 1270, .84], [fir, 290, 1280, 1], [fir, 204, 1356, .96], [round, 340, 1362, 1], [fir, 436, 1358, .8]]); grove([[round, 604, 1040, .8], [fir, 522, 1058, .8]])
  grove([[fir, 1116, 262, .78], [round, 1206, 272, .8], [poplar, 1304, 274, .72], [round, 1146, 344, .8], [fir, 1256, 348, .9]])
  // The compass on level ground.
  at('compass', 1244, 1246, .94, 0, () => { bold(() => r('S', E(0, 0, 118)), 4); ring(16, (_, a) => a % 90 && ink(L([pol(0, 0, 96, a), pol(0, 0, 107, a)]), 5)); ring(4, (_, a) => { r('R', P([[0, 0], pol(0, 0, 60, a - 135), pol(0, 0, 104, a - 90)])); r('Y', P([[0, 0], pol(0, 0, 60, a - 45), pol(0, 0, 104, a - 90)])) }) })
  ink(map, 10)
}),
scene('pinwheelquilt', 'Pinwheels and Geese', () => {
  // One great pinwheel; round it the geese fly in a frame; then a row of small pinwheels and plain squares.
  const S = 600, g = 150, b = 225, E0 = 675, h = S / 2
  bg('U'); each(4, k => at('bind', C, C, 1, k * 90, () => stitch(way('-700,-712 700,-712', true), 34, 18)))
  r('S', Q(C - E0, C - E0, 2 * E0, 2 * E0))
  // The small pinwheels are cut from three pairs of cloth: dots, stripes and crosses.
  const wheel = (x, y, h, c, c2, print) => at('wheel', x, y, 1, 0, () => each(4, k => at('w', 0, 0, 1, k * 90, () => { r(c, P([[0, 0], [0, -h], [h, -h]])); r(c2, P([[0, 0], [h, -h], [h, 0]])); if (print === 1) each(3, i => ink(L([[h * .16, -h * (.84 - i * .17)], [h * (.68 - i * .17), -h * (.84 - i * .17)]]), 5)); else each(3, i => { const [u, v] = [[.22, -.8], [.52, -.8], [.22, -.5]][i].map(v => v * h); print ? ink([L([[u - 8, v], [u + 8, v]]), L([[u, v - 8], [u, v + 8]])].flat(), 5) : dot(u, v, 6) }) })))
  each(4, k => at('side', C, C, 1, k * 90, () => {
    each(5, i => { const x = -E0 + (i + .5) * b, y = -E0 + b / 2; if (i % 3 !== 1) return wheel(x, y, b / 2, 'R?GO'[i], 'S?YP'[i], [0, 0, 1, 2][i]); at('plain', x, y, 1, 0, () => { r('K', Q(-b / 2, -b / 2, b, b)); r('P', NG(0, 0, 92, 4)); at('inner', 0, 0, 1, 0, () => r('Y', NG(0, 0, 50, 4))); dot(0, 0, 7); each(4, j => { const p = [[-96, -96], [-24, -96], [-96, -24], [-96, -96]].map(q => TF([['M', ...q]], 0, 0, 1, j * 90)[0].slice(1)); sew(p, 22, 12, 4) }) }) })
    // Five geese on each side, wing to wing, and a star where the flight turns.
    r('Y', Q(-h - g, -h - g, g, g)); at('spark', -h - g / 2, -h - g / 2, 1, 0, () => { r('R', STAR(0, 0, 58, 8, .56)); dot(0, 0, 8) }); each(5, i => { const w = S / 5, x = -h + i * w, y = -h - g; r('S', Q(x, y, w, g)); r(i % 2 ? 'G' : 'U', P([[x, y], [x + w, y + g / 2], [x, y + g]])); ink(L([[x + 20, y + g / 2 - 34], [x + 66, y + g / 2], [x + 20, y + g / 2 + 34]]), 5) }) }))
  // The great pinwheel: each blade has a printed heart in a broad hem; behind it a second, smaller wheel, and echo quilting.
  each(4, k => at('blade', C, C, 1, k * 90, () => { const back = [[0, 0], [h, -h], [h, 0]], small = [[0, 0], [h / 2, -h / 2], [h, 0]], rest = [[h / 2, -h / 2], [h, -h], [h, 0]]; r('S', P(back)); r('Y', P(small)); r('S', P(rest)); for (const d of [20, 40]) { const e = inset(rest, d); sew([...e, e[0]], 24, 13, 4) } { const e = inset(small, 24); sew([...e, e[0]], 24, 13, 4) } }))
  bold(() => each(4, k => at('blade', C, C, 1, k * 90, () => r('R', P([[0, 0], [0, -h], [h, -h]])))), 4)
  each(4, k => at('print', C, C, 1, k * 90, () => { const t = inset([[0, 0], [0, -h], [h, -h]], 28); r('O', P(t)); for (const [x, y] of [[66, -234], [142, -234], [66, -158]]) r('Y', STAR(x, y, 28, 8, .72, 0)) }))
  bold(() => r('Y', E(C, C, 46)), 4); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(C + x * 13, C + y * 13, 6)
  for (const q of [h, h + g, E0]) ink(Q(C - q, C - q, 2 * q, 2 * q), 9)
}),
scene('mazepath', 'Garden Labyrinth', () => {
  bg('M')
  // A planted border runs round the whole garden, from one corner bed to the next: a low hedge with flowers and leaves by turns.
  const gx = C, none = () => r('G', E(-300, -300, 2)), wb = 68, rose8 = (x, y) => { ink(softsA(iso(deep([[x, y, 20], ...ring8(x, y)]), 0, x - 50, y - 50, x + 50, y + 50, 4)[0], 8, 0), 5); dot(x, y, 7) }, ring8 = (x, y) => span(8, i => [...pol(x, y, 17, i * 45), 9.5])
  for (const f of [1, -1]) { each(2, i => each(3, none)) }
  bold(() => r('G', [...Q(0, 0, 1500, 1500), ...P([[wb, wb], [wb, 1500 - wb], [1500 - wb, 1500 - wb], [1500 - wb, wb]])]), 3)
  each(4, k => at('border', C, C, 1, k * 90, () => { const y = -C + wb / 2; if (k !== 2) { at('bloom', 0, y, 1, 0, () => r('P', B(span(20, i => pol(0, 0, i % 4 === 0 ? 17 : i % 4 === 2 ? 22 : 21, i * 18))))) }
    // Between the flowers loose leaves, open strokes that never reach the edges.
    for (const x of [-390, -300, -210, -110, 110, 210, 300, 390]) if (k !== 2 || Math.abs(x) > 200) for (const s of [1, -1]) ink(O([[x - 16, y + s * 3], [x, y + s * 11], [x + 16, y + s * 9]]), 5) }))
  // Beds of flowers in the corners.
  each(4, k => at('bed', C, C, 1, k * 90, () => { bold(() => r('G', E(-C, -C, 290)), 3); r('S', E(-C, -C, 242)); each(9, i => dot(...pol(-C, -C, 266, 5 + i * 10), 8)); const x = -C + 100, y = -C + 100;  shareAt(x, y, 6, () => { r(k % 2 ? 'P' : 'R', TF(RP(76, 86), 0, 0)); ink(L('0,-46 0,-66'), 5) }, 0, 300); r('Y', E(x, y, 26)) }))
  // Clipped beds follow the round of the labyrinth between two strips of lawn, cut by narrow ways; where the garden is wide they hold the large flowers.
  { const mx = C, my = 671, q0 = 571, gap = 30, side = (x, y) => Math.min(x - 68, y - 68, 1432 - y, Math.hypot(x - mx, y - my) - q0, Math.hypot(x, y) - 296, Math.hypot(x, y - 1500) - 296, Math.hypot(x - 560, y - 1342) - 78) - gap
    const cuts = [[-112, -128.5, 'P'], [-128.5, -150, 'G', 1], [-150, -170, 'Y'], [-170, -190, 'P'], [-190, -208, 'Y'], [-208, -228, 'G', 1], [-228, -252, 'G', 1]]
    for (const f of [1, -1]) at('hedge', f > 0 ? 0 : 1500, 0, [f, 1], 0, () => cuts.forEach(([a, b, c, plain]) => { const inside = (x, y) => { const q = Math.hypot(x - mx, y - my), t = Math.atan2(y - my, x - mx) * 180 / Math.PI, u = t > 0 ? t - 360 : t; return Math.min(side(x, y), q * Math.min(a - u, u - b) * Math.PI / 180 - 13) }
      for (const l of iso(inside, 0, 40, 40, 740, 1460, 6)) if (l.length > 16) bold(() => r(c, softsA(l, 18, 4)), 2); if (!plain) each(40, j => each(22, k => { const x = 62 + k * 34 + j % 2 * 17, y = 82 + j * 30; if (inside(x, y) > 14) dot(x, y, 5) })) })) }
  // Large flowers in the beds.
  at('lawn', 0, 0, 1, 0, () => { for (const [x, y] of [[262, 247], [1238, 247], [214, 1124], [1286, 1124]]) { r('S', B(span(28, i => pol(x, y, 38 + 6 * Math.cos(i * Math.PI / 2), i * 360 / 28)))); dot(x, y, 6) } })
  // The hedge is one round green field. The path is a single way through it: four rounds as wide as the hedge beside them, never a fork, always to the middle.
  const g = 110, R = span(5, i => 617 - i * g), a0 = (q, x) => Math.acos(x / q), hw = 27
  const arc = (q, x0, x1) => { const full = x0 < 0 ? [a0(q, x0), a0(q, x1) + 2 * Math.PI] : [a0(q, x0), a0(q, x1) - 2 * Math.PI], n = Math.round(q / 4); return span(n, (_, t) => { const a = full[0] + (full[1] - full[0]) * t; return [q * Math.cos(a), q * Math.sin(a)] }) }
  const down = (x, q0, q1) => span(8, (_, t) => [x, q0 + (q1 - q0) * t]), s = 55, sx = 110, eL = .34, eR = .6, Y = (q, x) => Math.sqrt(q * q - x * x)
  const legs = [[[0, 1070], [0, 980], [0, 890], [0, 800], [0, 740], [0, 690], [0, 640], [0, 590], ...down(0, 540, R[2])], arc(R[2], -1, R[2] * eR), arc(R[1], R[1] * eR, -R[1] * eL), arc(R[0], -R[0] * eL, sx), down(sx, Y(R[0], sx), Y(R[3], sx)), arc(R[3], sx, -s), down(-s, Y(R[3], s), 110)]
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cut = (l, d) => { let k = 1, sum = 0; while (k < l.length - 1 && (sum += len(l[k], l[k - 1])) < d) k++; return l.slice(k) }, u = i => (i === 1 || i === 2 || i === 7 || i === 8), line = []
  legs.forEach((q, i) => { let own = q; if (i && !u(i - 1)) own = cut(own, 34); if (i < legs.length - 1 && !u(i)) own = cut([...own].reverse(), 34).reverse(); line.push(...own); if (i === legs.length - 1) return
    const a = own.at(-1); if (u(i)) { const z = own.at(-2), b = legs[i + 1][0], m = mid(a, b), t = [(a[0] - z[0]) / len(a, z), (a[1] - z[1]) / len(a, z)]; each(9, k => { const v = (k + 1) * Math.PI / 10; line.push([m[0] + (a[0] - m[0]) * Math.cos(v) + t[0] * g / 2 * Math.sin(v), m[1] + (a[1] - m[1]) * Math.cos(v) + t[1] * g / 2 * Math.sin(v)]) }) }
    else { const corner = q.at(-1), n = legs[i + 1], b = (u(i) ? n : cut(n, 34))[0]; each(7, k => { const v = (k + 1) / 8; line.push(mid(mid(a, corner, v), mid(corner, b, v), v)) }) } })
  const path = way(line, true), wide = v => { const d = v * path.all; return d < 340 ? hw + 5 + (340 - d) * .24 : hw + Math.max(0, 5 - (d - 340) * .1) }
  const off = far(line), cy = 671, k0 = .81; bold(() => r('G', E(C, cy, 700 * k0)), 6); at('maze', C, cy, k0, 0, () => {
    const balls = span(5, i => 672 - i * g).flatMap((q, i) => [180, 270, 0].map(a => [...pol(0, 0, i ? q : 667, a), i ? 35 : 32]))
    // The hedges are calm: a few open strokes in the middle of each row.
    each(5, i => { const q = R[i] + g / 2, n = Math.round(q / 42); each(n, k => { const a = 110 + (k + .5) * 320 / n, p = (d, h = 0) => pol(0, 0, q + h, a + d * 57.3 / q); if (balls.every(([x, y]) => Math.hypot(x - p(0)[0], y - p(0)[1]) > 56) && off(...p(0)) > g / 2 - 7 && off(...p(30)) > g / 2 - 9 && off(...p(-30)) > g / 2 - 9) ink(O([p(-15, -6), p(0, 6), p(15, -6)]), 5) }) })
    r('S', RIB(path, v => -wide(v), wide, 0, 1, Math.round(path.all / 14)), 5)
    // To the left, the right and the far side a round flowering bush stands in every hedge, so that each ring is parted at the same three places.
    at('ball', 0, 0, 1, 0, () => balls.forEach(([x, y, q], i) => { r('RPY'[(i / 3 | 0) % 3], B(span(32, k => pol(x, y, q * (1 + .07 * Math.cos(k * Math.PI / 2)), k * 11.25))), 6) }))
    // The fountain in the middle.
    at('middle', 0, 0, .95, 0, () => { bold(() => r('S', E(0, 0, 216)), 4); shareAt(0, 0, 8, () => { r('P', TF(RP(184, 144), 0, 0)); ink(O('-18,-150 0,-160 18,-150'), 5) }, 22.5, 300); r('K', E(0, 0, 124)); ring(8, (_, a) => ink(O([pol(0, 0, 66, a), pol(0, 0, 92, a + 6), pol(0, 0, 108, a + 22)]), 5)); r('U', E(0, 0, 54)); r('S', E(0, 0, 26)) }) })
  // The way is paved where it leads up to the hedge; three beams lie across it at the only entrance. Like all of the garden they are seen from above.
  each(2, i => { const y = [1412, 1462][i], w = 42 + i * 12; ink(L([[gx - w, y], [gx + w, y]]), 5) })
  bold(() => at('pergola', 0, 0, 1, 0, () => { for (const y of [1262, 1338]) { r('O', RR(gx - 96, y, 192, 32, 6)); for (const f of [-1, 1]) dot(gx + f * 78, y + 16, 5) } }), 3)
  // On either side of the way a ball of box in a round tub, and two flowers, seen from above.
  for (const f of [1, -1]) at('tub', gx + f * 190, 1342, 1, 0, () => { bold(() => r('O', E(0, 0, 72)), 3); r('G', B(span(18, i => pol(0, 0, i % 2 ? 43 : 37, i * 20)))); ink([[-15, -14], [15, 15]].map(([x, y]) => O([[x - 10, y + 5], [x, y - 5], [x + 10, y + 5]])).flat(), 5) })
  for (const f of [1, -1]) for (const [x, y, c, c2] of [[356, 1340, 'P', 'Y'], [428, 1250, 'R', 'Y']]) at('star', gx + f * x, y, .97, 0, () => { r(c, B(span(30, i => pol(0, 0, [34, 47, 52, 52, 47][i % 5], i * 12 + 6)))); ring(6, (_, a) => ink(L([pol(0, 0, 30, a + 6), pol(0, 0, 38, a + 30 - 24)]), 4)); r(c2, E(0, 0, 18)) })
}),
]
