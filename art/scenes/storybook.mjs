import { ARC, ARCH, B, E, F, L, O, P, PET, Q, RR, SEC, STAR, T, along, at, bg, birds, bold, dot, each, ink, land, leaf, pair, pairInk, pane, pen, pol, r, ripple, scene, ticks, turned, within } from '../kit.mjs'
// ---- helpers of this category
const nums = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace(/[!_]/g, '').split(',').map(Number)) : t
// Even steps along the soft curve through the points: at(0 to 1) gives [x, y, dx, dy].
function way(t, closed = false) {
  const p = nums(t), n = p.length, q = closed ? [p[n - 1], ...p, p[0], p[1]] : p, segs = closed ? n : n - 1, f = u => along(q, closed ? (1 + u * n) / (n + 2) : u).p
  const a = Array.from({ length: segs * 20 + 1 }, (_, i) => f(i / (segs * 20))), len = [0]
  for (let i = 1; i < a.length; i++) len.push(len[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]))
  const all = len.at(-1), at = u => { const v = u * all; let k = 1; while (k < len.length - 1 && len[k] < v) k++; const e = (v - len[k - 1]) / (len[k] - len[k - 1] || 1), [b, c] = [a[k - 1], a[k]], h = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1; return [b[0] + (c[0] - b[0]) * e, b[1] + (c[1] - b[1]) * e, (c[0] - b[0]) / h, (c[1] - b[1]) / h] }
  return { all, at, area: a.reduce((s, [x, y], i) => { const [u, v] = a[(i + 1) % a.length]; return s + (x * v - u * y) / 2 }, 0) }
}
// An outline of round lobes: clouds, tree crowns, bushes. With `base` the lobes run along an open line that the base closes.
const LOBES = (t, step = 100, h = .5, base = null) => {
  const w = way(t, !base), n = Math.max(3, Math.round(w.all / step)), side = base ? 1 : w.area < 0 ? -1 : 1, cut = [0]; each(n, i => cut.push(cut[i] + [1, .72, 1.2, .86, 1.08][i % 5])); const all = cut.at(-1)
  // At a joint two lobes lean apart no further than the outline turns there: so they meet in a clean notch, never in a loop.
  const p = cut.map(c => w.at(c / all)), way2 = i => Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]), out = [['M', ...p[0].slice(0, 2)]]
  const lean = i => { if (base && (i === 0 || i === n)) return 0; const d = (way2(i % n) - way2((i + n - 1) % n)) * side; return Math.max(-.9, Math.min(.12, Math.atan2(Math.sin(d), Math.cos(d)) / 2 - .06)) }
  each(n, i => { const a = p[i], b = p[i + 1], q = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / q, dy = (b[1] - a[1]) / q, k = q * h * 1.33, to = (z, l, e) => [z[0] + k * (Math.cos(l) * dy * side + e * Math.sin(l) * dx), z[1] + k * (-Math.cos(l) * dx * side + e * Math.sin(l) * dy)]; out.push(['C', ...to(a, lean(i), -1), ...to(b, lean(i + 1), 1), b[0], b[1]]) })
  if (base) for (const q of nums(base)) out.push(['L', ...q])
  return [...out, ['Z']]
}
// A tapering lock of hair, blade of grass, flame: widest at `peak`, pointed at the end. comb() draws lines that flow with it.
const wide = (u, peak, from) => u < peak ? from + (1 - from) * Math.sin(u / peak * Math.PI / 2) : Math.cos((u - peak) / (1 - peak) * Math.PI / 2) ** .85
const LOCK = (t, w, peak = .35, from = .35) => { const c = way(t), a = [], b = []; each(15, (i, u) => { const [x, y, dx, dy] = c.at(u), h = i === 14 ? 0 : w * wide(u, peak, from); a.push([x - dy * h, y + dx * h]); b.unshift([x + dy * h, y - dx * h]) }); b.shift(); a[0].corner = true; a.at(-1).corner = true; b.at(-1).corner = true; return B([...a, ...b]) }
const rib = (t, u = .8, k = 5) => { const c = way(t); ink(O(Array.from({ length: 8 }, (_, i) => c.at(.12 + (u - .12) * i / 7).slice(0, 2))), k) }
const comb = (t, w, list, u0 = .08, u1 = .8, k = 4, peak = .35, from = .35) => { const c = way(t); for (const f of list) ink(O(Array.from({ length: 9 }, (_, i) => { const u = u0 + (u1 - u0) * i / 8, [x, y, dx, dy] = c.at(u), h = w * f * wide(u, peak, from); return [x - dy * h, y + dx * h] })), k) }
// Locks of hair [points, half width, color], each with its own lines cut to it; the next one lies over them.
const hair = (list, w = 3, lines = [-.4, 0, .4], peak = .4, from = .5, k = 4) => bold(() => list.forEach(([t, q, c, l = lines], i) => { const s = LOCK(t, q, peak, from), thin = q < 45; r(c, s); within(s, () => comb(t, q, thin && l.length > 1 ? [i % 2 ? .3 : -.3] : l, thin ? .26 : .1, .8, k, peak, from)) }), w)
// A limb that grows out of a body of the same color: a fine crease where it joins, a heavy contour around the rest (`rim`, open).
const limb = (c, shape, rim, w = 14) => { r(c, shape, 4); ink(O(rim), w) }
// A limb or stem whose two ends stay open: a surface without a line, and its two sides in ink.
const openTube = (c, t, w, k = 13) => { r(c, T(t, w, 0, 1, false), 0); const p = way(t), at2 = (u, s) => { const f = Math.min(w.length - 1.0001, u * (w.length - 1)), j = Math.floor(f), h = w[j] + (w[j + 1] - w[j]) * (f - j), [x, y, dx, dy] = p.at(u); return [x - dy * h * s, y + dx * h * s] }; for (const s of [1, -1]) ink(O(Array.from({ length: 13 }, (_, i) => at2(i / 12, s))), k) }
// A relaxed hand seen from the back: the wrist at 0,0, the fingers down, the thumb to the right. Scale [-1, 1] for the other one.
const hand = (c, x, y, k = 1, a = 0, w = 2) => at('hand', x, y, k, a, () => bold(() => r(c, B('-20,-4! -28,28 -37,56 -44,84 -40,104 -28,104 -21,82! -21,112 -11,124 -1,114 0,86! 3,116 14,123 23,111 21,82! 28,102 39,102 41,88 35,60 31,42! 42,58 55,63 59,50 45,24 22,-4!')), w))
// A face, 190 wide, that visage() fits into.
const FACE = (x, y, k = 1, kx = k) => B([[-93, -50], [-82, -108], [0, -138], [82, -108], [93, -50], [86, 26], [50, 86], [0, 106], [-50, 86], [-86, 26]].map(([a, b]) => [x + a * kx, y + b * k]))
// Small marks of leaves in a tree or bush.
const leafy = (x, y, k = 1) => { for (const [a, b] of [[-26, 0], [18, -22], [24, 24]]) ink(O(`${x + (a - 16) * k},${y + (b - 6) * k} ${x + (a - 8) * k},${y + (b + 6) * k} ${x + a * k},${y + (b - 4) * k} ${x + (a + 8) * k},${y + (b + 6) * k} ${x + (a + 16) * k},${y + (b - 6) * k}`), 4) }
// A round-tipped petal, and a flower of them seen at any tilt.
const LEAFLET = (a, r0, r1, w) => B([[r0, -w * .2, 1], [r0 + (r1 - r0) * .55, -w * .5], [r1 * .94, -w * .34], [r1, 0], [r1 * .94, w * .34], [r0 + (r1 - r0) * .55, w * .5], [r0, w * .2, 1]].map(([x, y, c]) => { const v = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; if (c) v.corner = true; return v }))
const posy = (x, y, q, n = 7, c = 'P', heart = 'Y', c2 = c, tilt = 1, rot = 0, fold = true) => at('posy', x, y, [1, tilt], rot, () => { const w = 2 * q * .8 * Math.sin(Math.PI / n); each(n, i => { const a = (i + .3) * 2 * Math.PI / n; r(i % 2 ? c2 : c, LEAFLET(a, q * .26, q * (i % 3 === 1 ? .93 : 1), w)); if (fold) ink(L([[q * .42 * Math.cos(a), q * .42 * Math.sin(a)], [q * .66 * Math.cos(a), q * .66 * Math.sin(a)]]), 4) }); r(heart, E(0, 0, q * .3)) })
// The same as one area: a small or far flower.
const bud = (x, y, q, n = 5, c = 'P', tilt = 1, rot = 0) => at('bud', x, y, [1, tilt], rot, () => { r(c, LOBES(Array.from({ length: n }, (_, i) => pol(0, 0, q * .72, i * 360 / n)), q * 4.4 / n, .52)); ink(E(0, 0, q * .24), 5); each(n, i => ink(L([pol(0, 0, q * .36, i * 360 / n), pol(0, 0, q * .58, i * 360 / n)]), 4)) })
// A flower of two areas, its petals parted by lines that stay open.
const bloom = (c, x, y, q, n = 6, tilt = 1, rot = 0, heart = 'Y') => at('bloom', x, y, [1, tilt], rot, () => { r(c, LOBES(Array.from({ length: n }, (_, i) => pol(0, 0, q * .66, i * 360 / n)), q * 4 / n, .62)); each(n, i => ink(L([pol(0, 0, q * .56, (i + .5) * 360 / n), pol(0, 0, q * .74, (i + .5) * 360 / n)]), 4)); r(heart, E(0, 0, q * .28)); })
// A black eye with a light in it.
const spark = (x, y, q, qy = q * 1.2, dx = -.3) => ink([...E(x, y, q, qy), ...F(E(x + q * dx, y - qy * .36, q * .36), x + q * dx)], 1, true)
const curl = (x, y, q, a = 0, dir = 1, turns = 1.4, k = 5) => ink(O(Array.from({ length: 13 }, (_, i) => pol(x, y, q * (1 - i / 15), a + dir * i * 30 * turns))), k)
// A clump of grass as one area: n blades fanning out of the foot, lines between them.
const grass = (x, y, h, n = 5, c = 'G', s = .4) => at('grass', x, y, h / 100, 0, () => {
  const f = i => n > 1 ? i / (n - 1) * 2 - 1 : 0, w = 7 + n * 5, tip = i => [f(i) * (w + 100 * s) + (i % 2 ? 5 : -5), -100 * [.7, 1, .8, .94, .62, .88][(i * 2 + n) % 6] * (1 - .25 * Math.abs(f(i)))], gap = i => [((i + 1) / n * 2 - 1) * w * (1 + s * .6), -24 - (i % 3) * 6], out = [['M', -w, 4]], lines = []; let p = [-w, 4]
  each(n, i => { const t = tip(i), q = i === n - 1 ? [w, 4] : gap(i), m = f(i) * w; out.push(['C', p[0] + (m - p[0]) * .1, p[1] - 30, t[0] - (t[0] - m) * .5 - 5, t[1] * .62, ...t], ['C', t[0] - (t[0] - m) * .42 + 7, t[1] * .6, q[0] + (m - q[0]) * .15, q[1] - 24, ...q]); if (i < n - 1) lines.push(...O([q, [q[0] * .88, q[1] * .62]])); p = q })
  r(c, [...out, ['Z']]); if (h > 135) ink(lines, 4) })
// A heaped cloud with a flat foot; v changes its build.
const puff = (x, y, w, h, v = 0, c = 'S', step = w / 6.5) => r(c, LOBES([[[-.5, 0], [-.46, -.3], [-.24, -.62], [0, -1], [.22, -.8], [.42, -.38], [.5, 0]], [[-.5, 0], [-.36, -.42], [-.1, -.5], [.14, -.95], [.36, -.7], [.5, 0]], [[-.5, 0], [-.44, -.55], [-.2, -1], [.04, -.6], [.26, -.52], [.44, -.3], [.5, 0]]][v].map(([a, b]) => [x + a * w, y + b * h]), step, .5, []))
// Eyes, nose and mouth of a face that is 120 wide between the temples. shut: asleep; open: a laughing mouth.
const visage = (x, y, k = 1, a = 0, { shut = false, lash = true, open = false, dx = 0, q = 14, brow = -56 } = {}) => at('visage', x, y, k, a, () => {
  for (const s of [-1, 1]) { const u = s * 41 + dx * .6
    if (shut) { ink(O(`${u - 26},-4 ${u - 10},10 ${u + 10},10 ${u + 26},-4`), 7); if (lash) for (const t of [-14, 2, 18]) ink(L([[u + t, 9 - Math.abs(t) * .2], [u + t * 1.25, 20 - Math.abs(t) * .2]]), 4) }
    else { spark(u, 0, q, q * 1.36); ink(O(`${u - 25},-4 ${u - 8},-26 ${u + 10},-26 ${u + 26},-4`), 7); if (lash) ink(L([[u + s * 25, -5], [u + s * 37, -14]]), 5) }
    ink(O(`${u - 22 * s},${brow + 3} ${u},${brow - 7} ${u + 24 * s},${brow + 4}`), 6) }
  ink(O(`${dx - 4},24 ${dx + 7},35 ${dx - 5},42`), 5)
  if (open) { ink([...B(`${dx - 34},62! ${dx},72 ${dx + 34},62! ${dx + 22},88 ${dx},96 ${dx - 22},88`)], 6) } else { ink(O(`${dx - 32},64 ${dx - 10},78 ${dx + 12},78 ${dx + 32},63`), 6); ink(O(`${dx - 9},93 ${dx + 1},96 ${dx + 11},93`), 4) } })
// A closed hand seen from the back, the fingers across: it holds a thin thing that runs up and down.
const fist = (c, x, y, k = 1, a = 0) => at('fist', x, y, k, a, () => { bold(() => r(c, B('-44,-4! -40,-34 -8,-46 30,-42 46,-26 50,0 46,26 26,42 -10,44 -40,30')), 2); for (const v of [-20, 1, 21]) ink(O(`8,${v} 28,${v - 3} 46,${v + 1}`), 5) })
// A plait along the points: thick strands that cross from side to side, each lying on the one below.
const plait = (t, w, n, c, c2 = c) => { const p = way(t), l = p.all / n; each(n, z => { const i = n - 1 - z, [x, y, dx, dy] = p.at((i + .5) / n), s = i % 2 ? 1 : -1, g = typeof w === 'function' ? w(i / n) : w, q = [x - dy * g * .27 * s, y + dx * g * .27 * s], a = Math.atan2(dy, dx) - s * .8, u = l * 1.2, v = g * .74, at2 = (f, h) => [q[0] + Math.cos(a) * f * u - Math.sin(a) * h * v, q[1] + Math.sin(a) * f * u + Math.cos(a) * h * v]; r(i % 2 ? c2 : c, E(q[0], q[1], u, v, a * 57.3)); ink(O([at2(.1, s * .5), at2(.45, s * .4), at2(.78, s * .16)]), 4); ink(O([at2(.2, s * .02), at2(.5, 0), at2(.82, -s * .1)]), 4) }) }
// The back of an open hand, the fingers up, the thumb to the right; 330 high from the wrist to the tips.
const palm5 = (c, x, y, k, a) => at('hand', x, y, k, a, () => { bold(() => r(c, B('-46,124! -60,40 -64,-20 -88,-62 -112,-108 -110,-130 -94,-134 -80,-116 -52,-70! -62,-130 -64,-172 -52,-188 -36,-182 -30,-166 -18,-84! -16,-150 -10,-200 6,-212 20,-202 22,-180 18,-86! 38,-138 52,-176 70,-184 82,-172 78,-150 56,-90 52,-36! 80,-56 106,-90 124,-94 134,-80 124,-52 92,0 64,60 50,124!')), Math.min(2.5, 4 / Math.abs(Array.isArray(k) ? k[1] : k)))
  ink(O('-108,-114 -106,-126 -94,-130'), 3); ink(O('-60,-170 -50,-182 -38,-172'), 3); ink(O('-6,-194 6,-206 16,-194'), 3); ink(O('58,-172 70,-178 78,-166'), 3); ink(O('112,-82 122,-88 128,-76'), 3)
  ink(O('-70,-56 -60,-62 -52,-58'), 3); ink(O('-42,-76 -32,-82 -22,-76'), 3); ink(O('-8,-80 2,-85 12,-79'), 3); ink(O('28,-72 38,-76 46,-70'), 3); ink(O('56,-20 58,10 48,40'), 3.5) })
// Many small things of one color as one area.
const many = (c, list, w) => r(c, list.flat(), w)
const mini = (x, y, q, a = 0) => LOBES(Array.from({ length: 5 }, (_, i) => pol(x, y, q * .66, a + i * 72)), q * .82, .6)
const minis = (c, list, k = 5) => { many(c, list.map(([x, y, q, a = 0]) => mini(x, y, q, a)), 5); for (const [x, y, q] of list) dot(x, y, k) }
const wisps = (x, y, k = 1) => ink([...O(`${x - 26 * k},${y - 26 * k} ${x - 14 * k},${y - 16 * k} ${x - 8 * k},${y}`), ...O(`${x + 2 * k},${y - 46 * k} ${x - 2 * k},${y - 20 * k} ${x},${y}`), ...O(`${x + 30 * k},${y - 30 * k} ${x + 16 * k},${y - 18 * k} ${x + 8 * k},${y}`)], 5)
// Single stones or bricks in a wall, [x, y, w] each; too low to be areas of their own.
const chips = (list, h = 25, k = 4) => ink(list.flatMap(([x, y, w = 58]) => RR(x - w / 2, y - h / 2, w, h, 9)), k)
// Rows of open scallops: thatch, tiles, scales, feathers as texture; cut them with within().
const rows = (x, y, w, h, q, step = q * .8, skip = 0, k = 4) => each(Math.round(h / step), j => each(Math.round(w / q) + 1, i => { if (skip && (i * 7 + j * 5) % skip === 0) return; const u = x + i * q + (j % 2 ? q / 2 : 0), v = y + j * step; ink(O(`${u - q * .4},${v - q * .3} ${u - q * .26},${v + q * .06} ${u},${v + q * .2} ${u + q * .26},${v + q * .06} ${u + q * .4},${v - q * .3}`), k) }))
// Lays a flat shape on a surface f(u, v) -> [x, y]: a pattern on a waving carpet, patches on a quilt.
const warpB = (sh, f, n = 12) => { const out = []; let p = null, s0 = null; for (const [o, ...v] of sh) {
  if (o === 'M') { out.push(['M', ...f(...v)]); p = s0 = v } else if (o === 'Z') { const a = p; if (Math.hypot(a[0] - s0[0], a[1] - s0[1]) > 1e-6) for (let k = 1; k < n; k++) out.push(['L', ...f(a[0] + (s0[0] - a[0]) * k / n, a[1] + (s0[1] - a[1]) * k / n)]); out.push(['Z']) }
  else if (o === 'L') { for (let k = 1; k <= n; k++) out.push(['L', ...f(p[0] + (v[0] - p[0]) * k / n, p[1] + (v[1] - p[1]) * k / n)]); p = v }
  else { for (let k = 1; k <= n; k++) { const t = k / n, w = 1 - t, a = w * w * w, b = 3 * w * w * t, c = 3 * w * t * t, e = t * t * t; out.push(['L', ...f(a * p[0] + b * v[0] + c * v[2] + e * v[4], a * p[1] + b * v[1] + c * v[3] + e * v[5])]) } p = v.slice(4) } } return out }
// ---- storyA
// A foxglove: a stem with bells that hang to both sides, larger below.
const gloveSA = (x, y, k = 1, c = 'P', c2 = c, lean = 0, list = [[-470, .62, 1], [-400, .72, -1], [-300, .86, 1], [-215, .94, -1]]) => at('glove', x, y, k, lean, () => {
  ink(O('0,0 6,-300 0,-600'), 8); bold(() => { r('G', LOCK('0,-10 70,-90 176,-110', 34, .45, .3)); r('G', LOCK('0,-10 -70,-80 -170,-90', 34, .45, .3)); r('G', B('0,-660! 30,-600 26,-556 0,-520 -26,-556 -30,-600')) }, 2)
  for (const [v, q, f] of list) at('bell', 0, v, [f * q, q], -30 * f, () => { bold(() => r(f > 0 ? c : c2, B('-22,-4! -42,46 -52,104 -80,144! -72,172 -40,172 -28,154! -18,186 18,186 28,154! 40,172 72,172 80,144! 52,104 42,46 22,-6! 0,-18')), 2); for (const [a, b] of [[-20, 128], [12, 120], [-2, 92]]) dot(a, b, 6) }) })
// An open rose: a round crown of petals about a wound heart.
const roseSA = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('rose', x, y, q / 100, a, () => {
  bold(() => r(c, LOBES(Array.from({ length: 6 }, (_, i) => pol(0, 0, 76, i * 60 + 10)), 76, .42)), 3); each(6, i => ink(O([pol(0, 0, 80, i * 60 + 12), pol(0, 0, 70, i * 60 + 22), pol(0, 0, 60, i * 60 + 38)]), 4))
  r(c2, LOBES(Array.from({ length: 5 }, (_, i) => pol(0, 0, 44, i * 72)), 52, .4)); ink(O('-24,6 -20,-20 6,-26 26,-8 20,16 0,22 -8,6 4,-4'), 5) })
// A small four-pointed gleam.
const gleamSA = (x, y, q) => ink(B(`${x},${y - q}! ${x + q * .16},${y - q * .16} ${x + q * .7},${y}! ${x + q * .16},${y + q * .16} ${x},${y + q}! ${x - q * .16},${y + q * .16} ${x - q * .7},${y}! ${x - q * .16},${y - q * .16}`), 5)
// Scales along a tapering tail, as lines: every arch springs from the crowns of the two before it.
const scalesSA = (t, w, n, cols, k = 5) => { const p = way(t), l = p.all / n, W = u => { const f = Math.min(w.length - 1.0001, u * (w.length - 1)), j = Math.floor(f); return w[j] + (w[j + 1] - w[j]) * (f - j) }
  each(n, j => { const u = j / n, v = Math.min(1, (j + 1) / n), h = 2 / cols; each(cols + 1, i => { const m = (i - cols / 2 + (j % 2 ? .5 : 0)) * h, at2 = (q, f) => { const s = u + (v - u) * q, [x, y, dx, dy] = p.at(s), g = W(s) * f; return [x - dy * g, y + dx * g] }; ink(O([at2(0, m - h / 2), at2(.5, m - h * .43), at2(.85, m - h * .24), at2(1, m), at2(.85, m + h * .24), at2(.5, m + h * .43), at2(0, m + h / 2)]), k) }) }) }
// A fan shell, its hinge at 0,0, opening upwards.
const shellSA = (x, y, q, c = 'P', a = 0) => at('shell', x, y, q / 100, a, () => { const p = Array.from({ length: 6 }, (_, i) => pol(0, 0, 100, -158 + i * 27.2)), rays = q < 70 ? [-118, -90, -62] : [-136, -113, -90, -67, -44]; bold(() => r(c, [['M', -26, 26], ['L', -20, 2], ['L', ...p[0]], ...LOBES(p, 50, .42, []).slice(1, -1), ['L', 20, 2], ['L', 26, 26], ['C', 10, 34, -10, 34, -26, 26], ['Z']]), 3); ink(O('-20,2 0,8 20,2'), 5); for (const t of rays) ink(L([pol(0, 0, 30, t), pol(0, 0, 86, t)]), 5) })
// A sea star with round arms.
const seaStarSA = (x, y, q, c = 'O', a = 0) => at('seastar', x, y, q / 100, a, () => { bold(() => r(c, B(Array.from({ length: 5 }, (_, i) => [[34, -36, 1], [76, -15], [100, -9], [104, 6], [96, 14], [72, 17]].map(([d, t, k]) => { const v = pol(0, 0, d, i * 72 - 90 + t); if (k) v.corner = true; return v })).flat())), 3); each(5, i => { for (const d of [18, 44, 70]) { const [u, v] = pol(0, 0, d, i * 72 - 90); dot(u, v, 5) } }) })
// An ivy leaf of five points, hanging from 0,0, with its veins.
const ivySA = (x, y, q, c = 'G', a = 0) => at('ivy', x, y, q / 100, a, () => { bold(() => r(c, B('0,0! -30,-24 -66,-20! -58,14 -84,40! -50,54 -40,76! -20,80 0,124! 20,80 40,76! 50,54 84,40! 58,14 66,-20! 30,-24')), 2); ink(L('0,8 0,92'), 5); ink(L('0,40 -44,34'), 5); ink(L('0,40 44,34'), 5) })
// A small round songbird that looks to the left; its feet stand at 0,0.
const birdSA = (x, y, k = 1, c = 'U', c2 = 'O', f = 1) => at('songbird', x, y, [k * f, k], 0, () => { ink(L('-6,-14 -10,0'), 7); ink(L('18,-14 20,0'), 7); bold(() => { r(c, B('60,-60! 130,-50 170,-24! 130,-10 60,-20!')); r(c, B('-74,-110 -56,-154 -10,-160 26,-126 64,-80 70,-40 30,-12 -20,-10 -64,-36')); }, 3); ink(P('-68,-126 -106,-110 -69,-98'), 6); r(c2, B('-68,-84! -40,-88 -16,-66 -8,-14! -40,-16 -62,-36')); r(c, B('0,-86! 40,-84 84,-50 96,-26! 50,-24 14,-44'), 6); ink(O('36,-60 58,-48 74,-34'), 4); spark(-38, -118, 9, 11) })
// A ribbon of smoke cut lengthwise into bands: path, half widths, [color, from, to] of each band across it (-1 to 1).
const smokeSA = (t, w, cs, k = 5) => { const p = way(t), n = 46, W = u => { const f = Math.min(w.length - 1.0001, u * (w.length - 1)), j = Math.floor(f), e = f - j, g = e * e * (3 - 2 * e); return w[j] + (w[j + 1] - w[j]) * g }, side = f => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, [x, y, dx, dy] = p.at(u); return [x - dy * W(u) * f, y + dx * W(u) * f] }), strip = (a, b) => { const l = side(a), m = side(b).reverse(); l[0].corner = l.at(-1).corner = m[0].corner = m.at(-1).corner = true; return B([...l, ...m]) }
  bold(() => r(cs[0][0], strip(-1, 1)), 5); for (const [c, a, b] of cs) r(c, strip(a, b), k); ink(O(side(-1)), 7); ink(O(side(1)), 7); return p }
// A braid: three strands that cross in the middle, seen as a row of leaning lobes on either side. `w` half width at 0 to 1.
const braidSA = (t, w, n, c, c2 = c, k = 5) => { const p = way(t), l = 1 / n, body = B([...Array.from({ length: 25 }, (_, i) => { const u = i / 24, [x, y, dx, dy] = p.at(u), g = w(u) * .8; return [x - dy * g, y + dx * g] }), ...Array.from({ length: 25 }, (_, i) => { const u = 1 - i / 24, [x, y, dx, dy] = p.at(u), g = w(u) * .8; return [x + dy * g, y - dx * g] })])
  bold(() => { r(c, body, 4); each(n, i => { const s = i % 2 ? 1 : -1, u0 = i * l, at2 = (a, f) => { const u = Math.max(0, Math.min(1, u0 + a * l)), [x, y, dx, dy] = p.at(u), g = w(u) * f * s; return [x - dy * g, y + dx * g] }, c0 = (a, f) => Object.assign(at2(a, f), { corner: true })
    r(i % 2 ? c2 : c, B([c0(-.5, .5), at2(-.1, .92), at2(.6, 1.02), at2(1.2, .84), at2(1.75, .3), c0(2.05, -.34), at2(1.3, -.3), at2(.6, -.06), at2(0, .18)]), k); ink(O([at2(.3, .72), at2(.9, .5), at2(1.45, .08)]), 4) }) }, 4) }
// A quill feather from a to b, bent by `bow`, round at its end, with its shaft and a few barbs.
const quillSA = (c, a, b, w, bow = .1, k = 5) => { const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bow], p = way([a, m, b]), pr = [.5, .72, .88, .98, 1, .9, .58], us = [0, .2, .4, .6, .78, .9, .975], s = f => us.map((u, i) => { const [x, y, dx, dy] = p.at(u); return [x - dy * w * pr[i] * f, y + dx * w * pr[i] * f] }), l = s(1), q = s(-1).reverse(); l[0].corner = true; q.at(-1).corner = true
  r(c, B([...l, p.at(1).slice(0, 2), ...q]), k); ink(O(Array.from({ length: 7 }, (_, i) => p.at(.05 + i * .13).slice(0, 2))), 4); for (const [u, f] of [[.66, 1], [.74, -1], [.56, -1]]) { const [x, y, dx, dy] = p.at(u), h = w * .62; ink(L([[x, y], [x - dy * h * f + dx * h * .7, y + dx * h * f + dy * h * .7]]), 4) } }
// A coin with its edge: one area, the rim of its face and a ring in ink.
const coinC = (x, y, a, b, t = 0, h = 11) => at('coin', x, y, 1, t, () => { r('Y', [['M', -a, 0], ['C', -a, -b * 1.33, a, -b * 1.33, a, 0], ['L', a, h], ['C', a, h + b * 1.33, -a, h + b * 1.33, -a, h], ['Z']], 6); ink([['M', -a, 0], ['C', -a, b * 1.33, a, b * 1.33, a, 0]], 4); ink(E(0, 0, a * .6, b * .56), 4) })
// A bird's foot: three toes; draw it before the feathers that cover its top.
const footC = (c, x, y, k = 1, a = 0) => at('foot', x, y, k, a, () => { r(c, B('-20,-40! -24,-8 -40,8 -44,24 -34,32 -22,26 -15,12! -13,30 -8,42 0,46 8,42 13,30 15,12! 22,26 34,32 44,24 40,8 24,-8 20,-40!'), 5) })
const ripple2C = (x, y, w) => ink(O([[x - w, y], [x - w / 2, y - 9], [x, y], [x + w / 2, y - 9], [x + w, y]]), 4)
// A starfish: five soft arms.
const STARC = (x, y, q, h, t = -90) => Array.from({ length: 5 }, (_, i) => [pol(x, y, q * .94, t - 6 + i * 72), pol(x, y, q, t + i * 72), pol(x, y, q * .94, t + 6 + i * 72), pol(x, y, h * 1.5, t + 20 + i * 72), pol(x, y, h * 1.12, t + 36 + i * 72), pol(x, y, h * 1.5, t + 52 + i * 72)]).flat()
export default [
scene('dragon', 'The Gentle Dragon', () => {
  bg('K', 4)
  // far country: hills and a small castle on either side of the wings
  pen(4, () => { r('Y', E(134, 150, 84)); puff(1390, 190, 230, 80, 1, 'S'); land('M', '-10,960 160,900 380,960 700,1000 1100,960 1330,890 1510,950', 1200)
    r('S', Q(60, 850, 60, 120)); r('R', P([[46, 850], [90, 760], [134, 850]])); r('S', P([[120, 970], [120, 890], [140, 890], [140, 906], [160, 906], [160, 890], [180, 890], [180, 906], [200, 906], [200, 890], [220, 890], [220, 970]])); r('S', Q(214, 820, 64, 160)); r('R', P([[198, 820], [246, 716], [294, 820]]))
    for (const [x, y, q] of [[1390, 860, 84], [1240, 930, 50]]) { r('G', LOBES([[x, y - q * 1.3], [x + q, y - q * .3], [x + q * .8, y + q * .7], [x - q * .8, y + q * .7], [x - q, y - q * .3]], q * .8, .44)) } })
  leafy(1390, 850, 1); land('M', '1130,1010 1260,990 1510,1000', 1200, 4)
  ink(ARCH(236, 860, 20, 34), 4); ink(ARCH(80, 880, 20, 30), 4)
  // wings: an arm with a claw at its wrist, long fingers, the skin between them
  const wr = [450, 196], tips = ['700,452', '624,622', '506,756', '366,860'], mem = [['690,452', '640,500 618,556 624,622'], ['624,622', '570,634 520,684 506,756'], ['506,756', '446,756 390,796 366,860'], ['366,860', '300,810 230,830 150,900']]
  for (const f of [1, -1]) at('wing', 750, 0, [f, 1], 0, () => {
    bold(() => { r('O', B('450,190! 540,250 630,340 700,452! 640,496 616,556 624,622! 450,400')); r('Y', B('450,190! 560,380 624,622! 570,634 520,684 506,756! 460,480')); r('O', B('450,190! 510,480 506,756! 446,756 390,796 366,860! 390,520')); r('Y', B('450,190! 410,500 366,860! 300,810 220,830 130,920! 130,560!')) }, 5)
    for (const t of ['450,190! 560,380 624,622!', '450,190! 510,480 506,756!', '450,190! 410,500 366,860!']) ink(O(t), 11)
    bold(() => { r('G', B('120,740! 210,600 320,400 420,230 408,150 440,80! 474,130 490,180 560,236 640,330 704,456! 620,370 540,290 474,256! 400,390 320,540 230,740 130,860!')) }, 4)
    for (const t of ['560,430 588,520', '556,560 566,610', '470,520 474,640', '390,640 372,740', '330,640 290,740']) ink(O(t), 4) })
  // neck, shoulders and forearms in one
  const body = B('600,640! 590,800 545,890 450,940 366,1010 340,1090 350,1160! 1150,1160! 1160,1090 1134,1010 1050,940 955,890 910,800 900,640!')
  bold(() => r('G', body), 6)
  const belly = B('640,640! 640,800 624,920 630,1040 650,1160! 850,1160! 870,1040 876,920 860,800 860,640!'); r('S', belly); within(belly, () => { for (const y of [880, 950, 1020, 1090]) ink(O(`580,${y - 12} 660,${y + 14} 750,${y + 22} 840,${y + 14} 920,${y - 12}`), 6) }); ink(belly, 6)
  for (const f of [1, -1]) at('skin', 750, 0, [f, 1], 0, () => { for (const [x, y] of [[180, 980], [250, 960], [220, 1026], [300, 1020], [180, 930]]) ink(O(`${x - 20},${y - 8} ${x - 10},${y + 10} ${x + 10},${y + 10} ${x + 20},${y - 8}`), 4) })
  at('head', 750, 490, 1, 4, () => {
    bold(() => { r('Y', B('-40,-190! -46,-270 0,-340! 46,-270 40,-190!')); r('Y', B('-96,-170! -120,-240 -100,-300! -50,-250 -34,-180!')); r('Y', B('96,-170! 120,-240 100,-300! 50,-250 34,-180!')) }, 3)
    for (const f of [1, -1]) at('side', 0, 0, [f, 1], 0, () => {
      const horn = B('96,-170! 130,-280 200,-350 310,-380! 262,-310 232,-230 196,-110!'); bold(() => r('S', horn), 5); within(horn, () => { for (const t of ['90,-220 150,-220 220,-170', '110,-274 170,-262 240,-216', '150,-330 200,-304 262,-270']) ink(O(t), 5) })
      bold(() => r('O', B('186,-120! 270,-180 390,-200! 352,-140 376,-76! 316,-60 306,4! 250,-14 196,20!')), 5); ink(O('206,-80 270,-120 340,-160'), 5); ink(O('214,-50 270,-70 340,-84'), 5); ink(O('214,-20 250,-30 286,-22'), 5) })
    const face = B('0,-210 90,-206 168,-160 216,-84 222,10 204,90 222,170 220,256 164,318 80,342 0,348 -80,342 -164,318 -220,256 -222,170 -204,90 -222,10 -216,-84 -168,-160 -90,-206')
    bold(() => r('G', face), 6)
    // shields down the brow
    for (const [y, w, h] of [[-160, 40, 38], [-90, 46, 42], [-14, 40, 42], [58, 30, 36]]) r('M', B(`0,${y - h}! ${w * .7},${y - h * .4} ${w},${y} ${w * .6},${y + h * .6} 0,${y + h}! ${-w * .6},${y + h * .6} ${-w},${y} ${-w * .7},${y - h * .4}`), 5)
    for (const f of [1, -1]) at('side', 0, 0, [f, 1], 0, () => {
      ink(E(122, -32, 42, 50), 6); spark(118, -28, 30, 37, -.3 * f); ink(O('58,-46 82,-92 128,-108 174,-86 194,-34'), 12); ink(O('74,-116 120,-144 176,-126'), 7); ink(O('78,24 124,42 170,22'), 4)
      ink(B('56,176! 74,146 106,152 112,178! 92,172 72,176'), 6, true); ink(O('40,150 66,118 108,122 130,150'), 5); ink(O('196,208 170,250 100,276 0,282'), 9); ink(O('178,188 196,206 200,232'), 6); ink(P([[128, 272], [142, 304], [158, 262]]), 5); for (const [x, y] of [[170, 100], [150, 130], [186, 140]]) ink(O(`${x - 14},${y - 6} ${x},${y + 8} ${x + 14},${y - 6}`), 4) })
    ink(O('-40,316 0,324 40,316'), 4)
  })
  // the wall
  bold(() => r('S', Q(-20, 1130, 1540, 66)), 4); for (const x of [150, 330, 750, 1180, 1360]) ink(L([[x, 1130], [x, 1196]]), 5)
  r('E', Q(-10, 1190, 1520, 330)); each(4, j => { const y = 1196 + j * 84, off = [0, -120, -40, -90][j]; let x = -20 + off; each(8, i => { const w = [230, 190, 250, 210, 270][(i + j * 2) % 5]; r((i + j) % 3 === 0 ? 'S' : 'E', RR(x, y, w, 84, 14), 5); x += w }) })
  // ivy, a visitor
  ink(O('1520,1160 1430,1190 1370,1250 1330,1330 1250,1390 1130,1410 1040,1460'), 9); ink(O('1370,1250 1400,1340 1390,1440'), 7)
  for (const [x, y, q, t, c] of [[1446, 1190, 96, 24, 'G'], [1372, 1220, 84, 80, 'M'], [1396, 1330, 90, -24, 'G'], [1320, 1330, 88, 60, 'G'], [1390, 1430, 74, 6, 'M'], [1236, 1392, 90, 10, 'G'], [1170, 1400, 80, 150, 'M'], [1110, 1412, 82, 30, 'M'], [1036, 1450, 70, 80, 'G']]) ivySA(x, y, q, c, t)
  birdSA(196, 1128, .92, 'U', 'O', -1)
  // paws over the edge
  for (const f of [1, -1]) at('paw', 750, 0, [f, 1], 0, () => { for (const [x, y] of [[160, 1226], [240, 1230], [320, 1214]]) ink(B(`${x - 22},${y - 14}! ${x - 16},${y + 24} ${x},${y + 48}! ${x + 16},${y + 24} ${x + 22},${y - 14}!`), 6)
    const paw = B('136,1080 170,1036 230,1020 290,1034 338,1080 356,1150 344,1206 318,1222 296,1214 286,1190! 272,1226 240,1238 212,1226 206,1200! 190,1230 158,1236 132,1214 118,1150'); bold(() => r('G', paw), 5); ink(L('206,1200 208,1146'), 6); ink(L('286,1190 280,1138'), 6); for (const [x, y] of [[190, 1080], [250, 1070], [226, 1104]]) ink(O(`${x - 18},${y - 8} ${x},${y + 10} ${x + 18},${y - 8}`), 4) })
}),
scene('mushroomhouse', 'Mushroom House', () => {
  bg('K', 4)
  pen(4, () => { for (const [x, y, w, c] of [[90, 700, 190, 'M'], [1420, 660, 200, 'M'], [290, 830, 120, 'G']]) { r('B', B(`${x - 22},1080! ${x - 14},900 ${x - 24},${y + 40}! ${x + 24},${y + 40}! ${x + 14},900 ${x + 26},1080!`)); r(c, LOBES([[x, y - w * 1.1], [x + w * .8, y - w * .5], [x + w * .9, y + w * .4], [x + w * .2, y + w * .8], [x - w * .6, y + w * .7], [x - w * .9, y]], w * .62, .42)); leafy(x - w * .1, y - w * .1, w / 150) } })
  land('G', '-10,1040 300,1000 750,1030 1200,1000 1510,1050', 1510, 5)
  pen(4, () => { r('S', LOBES('1090,60 1130,10 1230,10 1330,50 1400,140 1360,210 1280,190 1230,120 1140,100', 74, .5)) })
  bold(() => { r('E', B('990,360! 1000,120! 1112,120! 1112,420!')); r('E', RR(980, 78, 152, 48, 10)) }, 4); chips([[1032, 150], [1086, 182, 36], [1074, 214]], 24)
  const stem = B('500,650! 486,800 450,960 420,1130 390,1250! 760,1276 1110,1250! 1080,1120 1050,960 1016,800 1000,650! 880,606 750,592 620,606!'), und = E(750, 640, 580, 116)
  bold(() => { r('Y', und); r('R', B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560')) }, 6)
  within(und, () => { each(16, i => { const a = i * 360 / 16 + 11, b = a + 360 / 16; r(i % 2 ? 'Y' : 'O', P([[750 + 250 * Math.cos(a * .01745), 610 + 40 * Math.sin(a * .01745)], [750 + 600 * Math.cos(a * .01745), 640 + 124 * Math.sin(a * .01745)], [750 + 600 * Math.cos(b * .01745), 640 + 124 * Math.sin(b * .01745)], [750 + 250 * Math.cos(b * .01745), 610 + 40 * Math.sin(b * .01745)]]), 5) }) })
  bold(() => r('S', stem), 5)
  r('R', B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'))
  within(B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'), () => { for (const [x, y, a, b, t] of [[300, 460, 56, 74, 32], [480, 300, 74, 52, -28], [470, 470, 44, 36, -8], [1150, 420, 64, 50, 38], [950, 220, 56, 32, 18], [690, 170, 50, 24, -6], [1010, 460, 34, 24, 6]]) r('S', E(x, y, a, b, t)) }); ink(B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'), 15)
  // dormer
  bold(() => { r('S', ARCH(690, 300, 170, 180)); r('O', B('640,350! 690,250 775,210 860,250 910,350! 870,336 775,270 680,336')) }, 3); pane(728, 356, 94, 100, 2, 1, 'Y'); r('B', RR(700, 452, 150, 30, 8))
  // door
  each(7, i => { const a = 180 + i * 180 / 7; r(i % 2 ? 'E' : 'L', SEC(750, 960, 108, 152, a, a + 180 / 7)) }); for (const s of [0, 1]) each(2, j => r(j ? 'E' : 'L', Q(s ? 858 : 598, 960 + j * 150, 44, 150)))
  const door = ARCH(642, 852, 216, 412, 1); r('B', [['M', 642, 1262], ['L', 642, 960], ['C', 642, 816, 858, 816, 858, 960], ['L', 858, 1262], ['Z']]); for (const x of [696, 750, 804]) ink(L([[x, x === 750 ? 856 : 872], [x, 1260]]), 5)
  ink(O('646,1000 690,996 720,984 736,1000 720,1016 690,1008 646,1012'), 5); r('Y', E(826, 1090, 15)); r('Y', E(750, 920, 28))
  // windows with boxes
  for (const [x, s] of [[542, 0], [958, 1]]) { r('B', E(x, 896, 54, 62)); r('Y', E(x, 896, 38, 46)); ink(L([[x, 850], [x, 950]]), 6); r('G', LOBES([[x - 52, 1006], [x - 30, 984], [x + 30, 984], [x + 52, 1006]], 36, .5, [[x + 52, 1020], [x - 52, 1020]])); minis('P', [[x, 974, 44]]); r('B', P([[x - 52, 1004], [x + 52, 1004], [x + 44, 1050], [x - 44, 1050]])) }
  ticks('470,800 460,900 440,1000', 3, 34, 0, 4); ink(O('560,760 552,800 556,830'), 4); ink(O('920,740 930,780 926,810'), 4); ink(O('480,1090 470,1150 474,1200'), 4); ink(O('560,1100 556,1170'), 4); ink(O('1010,1100 1024,1160 1020,1210'), 4); ink(O('950,1120 954,1190'), 4)
  r('E', B('570,1254! 930,1254! 960,1300! 540,1300!')); r('L', B('530,1300! 970,1300! 1000,1350! 500,1350!'))
  pen(5, () => { for (const [x, y, a, b, t] of [[690, 1396, 90, 26, 3], [850, 1420, 60, 24, -6], [640, 1462, 80, 28, -4], [800, 1482, 78, 28, 4]]) r('S', E(x, y, a, b, t)) })
  // toadstools, snail, plants in front
  const cap = (x, y, k, f, c) => at('cap', x, y, [k * f, k], 0, () => { bold(() => { r('S', B('-34,0! -26,-70 -34,-140! 34,-140! 28,-70 42,0!')); r(c, B('-120,-130! -112,-200 -50,-262 20,-258 90,-216 118,-130! 60,-108 0,-102 -60,-108')) }, 3); r('S', E(-40, -200, 26, 18, -30)); r('S', E(44, -190, 24, 19, 24)); ink(O('-30,-122 0,-118 30,-122'), 4); ink(O('-4,-90 -8,-50 -4,-20'), 4) })
  cap(1290, 1370, 1, 1, 'O'); cap(1140, 1440, .74, -1, 'R'); cap(1410, 1490, .86, -1, 'R')
  at('snail', 270, 1400, .98, 0, () => { ink(O('-168,-96 -190,-140 -204,-164'), 7); ink(O('-150,-98 -146,-140 -150,-170'), 7); dot(-206, -168, 10); dot(-150, -176, 10); bold(() => { r('Y', B('-200,54! -210,20 -196,-10! -206,-60 -186,-100 -150,-104 -122,-76 -118,-30 -96,4 -40,10! 90,10 160,26 230,56!')); r('O', E(24, -46, 116, 110)) }, 3); ink(O('138,-30 110,34 40,50 -30,24 -66,-40 -40,-106 20,-128 74,-96 84,-44 50,-2 4,-6 -20,-46 4,-80 38,-66 40,-40'), 6); ink(O('-198,-46 -188,-36 -174,-38'), 5); spark(-168, -72, 7); ink(O('-90,34 0,36 110,40'), 4) })
  bold(() => { grass(1010, 1530, 150, 4, 'M') }, 1); wisps(500, 1400, .9); wisps(1400, 1110, .8)
}),
scene('unicorn', 'Unicorn in the Glade', () => {
  bg('K', 4)
  // the glade: a low sun, soft hills, trunks and crowns that leave the head free
  pen(4, () => { r('Y', E(330, 520, 230)); land('M', '-10,960 200,900 480,930 800,860 1510,880'); land('G', '-10,1110 300,1070 700,1110 1510,1060')
    r('B', B('-20,-20! 120,-20! 112,300 124,620 150,900 210,1130! 60,1112 -20,1130!')); r('B', B('1300,-20! 1440,-20! 1428,300 1440,700 1500,1100! 1300,1100! 1320,700 1310,300'))
    for (const t of ['50,240 60,460 46,640', '96,520 104,760 130,960', '30,760 40,900 20,1040', '1380,300 1372,480 1390,640', '1400,740 1412,860']) ink(O(t), 4); ink(E(74, 720, 14, 28), 4)
    r('G', LOBES('-40,300 60,330 180,290 270,220 360,180 400,90 420,-20', 100, .5, '-40,-20')); r('G', LOBES('1010,-20 1040,80 1120,150 1220,190 1300,270 1420,290 1540,300', 104, .5, '1540,-20')) })
  leafy(110, 130, 1.3); leafy(270, 80, 1.2); leafy(1200, 70, 1.2); leafy(1390, 170, 1.3); leafy(40, 230, 1)
  at('uni', 34, 92, .97, 0, () => {
  const neck = B('870,440! 1010,450 1140,560 1230,720 1290,920 1340,1180 1420,1520! 540,1520! 590,1380 660,1220 740,1060 800,920 840,800 850,690!')
  bold(() => r('S', neck), 6)
  ink(O('880,800 868,900 820,1010 770,1100'), 5); ink(O('940,1000 900,1120 830,1240'), 5)
  at('head', 830, 420, 1, 35, () => {
    const horn = B('-116,116! -350,-150! -66,44! -80,86')
    bold(() => r('S', B('-30,60! -84,-40 -76,-140! 0,-90 20,10!')), 5)
    bold(() => r('Y', horn), 5); within(horn, () => each(6, i => { const u = .1 + i * .15, x = -92 - u * 256, y = 80 - u * 228, w = 52 * (1 - u) + 10; ink(O([[x - w * .8, y + w * .25], [x - w * .1, y + w * .28], [x + w * .9, y - w * .9]]), 5) }))
    bold(() => r('S', B('30,-6! -20,2 -76,50 -106,130 -110,230 -98,370 -90,480 -104,580 -112,640 -96,696 -52,722 -16,718 6,728 34,718 50,688 54,650 74,560 110,470 170,400 214,310 222,200 190,90 130,10!')), 6)
    // eye with its lids, nostril, mouth, cheek bone, jaw
    at('eye', 26, 2, 1, 0, () => { spark(-46, 214, 27, 34); ink(O('-94,226 -74,184 -36,166 0,186 18,226'), 11); ink(O('-78,244 -46,256 -8,242'), 5); for (const t of ['-8,180 12,166 20,148', '10,204 32,194 42,178']) ink(O(t), 6); ink(O('-78,150 -44,132 -6,142'), 5) })
    ink(B('-84,628! -66,604 -40,610 -36,632! -56,628 -70,640'), 5, true); ink(O('-100,598 -76,580 -40,584 -20,608'), 4); ink(O('-26,714 -4,694 14,664 20,634'), 6); ink(O('12,622 24,630 34,626'), 4)
    ink(O('184,330 150,380 96,400'), 5); ink(O('40,300 20,400 6,500'), 5); ink(O('-60,360 -54,440'), 4)
  })
  // mane: every lock springs from the crest and falls over the one below it
  hair([['1284,980 1380,1050 1440,1180 1400,1310 1450,1430', 50, 'L'], ['1256,860 1350,930 1396,1070 1330,1190 1350,1330', 54, 'P'], ['1200,730 1310,810 1340,950 1260,1070 1270,1230', 58, 'L'], ['1120,610 1240,690 1270,830 1190,960 1200,1110 1160,1180', 58, 'P'], ['1030,520 1160,590 1180,740 1090,870 1110,1010 1060,1100', 56, 'L'], ['940,470 1060,520 1090,650 1010,770 1020,890 970,980', 52, 'P']], 4, [-.45, -.05, .4], .42, .35)
  hair([['900,440 970,490 980,580 920,680 930,770 886,850', 44, 'L'], ['846,428 806,420 768,446 756,486 760,512', 30, 'L']], 4, [-.3, .3], .42, .1)
  hair([['856,420 842,470 822,530 830,610 800,680', 36, 'P']], 4, [-.3, .3], .42, .1)
  at('ear', 830, 420, 1, 35, () => { bold(() => r('S', B('6,40! -30,-50 10,-180! 90,-100 100,14! 56,44')), 5); r('P', B('30,20! 8,-46 20,-126! 64,-72 66,8!'), 5) })
  })
  // garland about the root of the neck
  bold(() => { for (const [x, y, a, c] of [[706, 1390, 130, 'G'], [856, 1400, 108, 'M'], [1010, 1410, 70, 'G'], [1160, 1390, 84, 'M'], [1300, 1310, 62, 'G'], [730, 1300, -72, 'M'], [856, 1350, -66, 'G'], [1006, 1360, -98, 'M'], [1160, 1330, -106, 'G'], [1300, 1240, -140, 'M'], [650, 1330, 128, 'M']]) leaf(x, y, a, 170, 84, c, true) }, 2)
  bold(() => { roseSA(660, 1290, 94, 'R', 'P', 10); posy(790, 1370, 96, 6, 'S', 'Y', 'S', 1, 20); roseSA(922, 1398, 100, 'R', 'P', 40); posy(1090, 1376, 96, 6, 'S', 'Y', 'S', 1, 5); roseSA(1244, 1318, 90, 'R', 'P', 70); posy(1376, 1216, 90, 6, 'S', 'Y', 'S', 1, 0) }, 2)
  // one foxglove: an upright stem, bells on short stalks that shrink to buds at the top, long leaves at the foot
  at('foxglove', 176, 1540, 1, 0, () => { const stalk = [[0, 0], [6, -200], [-2, -420], [6, -620], [2, -760]], S = way(stalk)
    const glove = (u, f, q, c) => { const [x, y] = S.at(u), a = f * (24 + 46 * q), e = [x + f * (12 + 42 * q), y + 4 + 6 * q]; ink(O([[x + f * 9, y - 7], [x + (e[0] - x) * .6, y - 12], e]), 7); at('glove', e[0], e[1], [f * q, q], -14 * f, () => { bold(() => { r(c, B('-20,-6! -34,30 -40,74 -54,112! -40,134 -18,128 0,142 20,130 44,132 54,108! 40,72 32,28 18,-8! 0,-16'), 5); r('G', B('-24,4! -26,-14 0,-26 24,-14 24,4! 12,14 0,4 -12,16'), 5) }, 2); for (const [m, n] of q > .6 ? [[-14, 100], [8, 88], [18, 108]] : []) dot(m, n, 6) }) }
    const budS = (u, f, l) => { const [x, y] = S.at(u); bold(() => r('G', PET(x, y, f ? 90 - f * 48 : -90, f ? 2 : -10, l, l * (f ? .58 : .52), .6), 5), 2) }
    bold(() => { r('G', LOCK('0,-6 60,-130 150,-190 214,-170', 40, .45, .35)); r('G', LOCK('0,-6 -50,-120 -110,-170 -168,-150', 36, .45, .35)) }, 2); rib('0,-6 60,-130 150,-190 214,-170'); rib('0,-6 -50,-120 -110,-170 -168,-150')
    openTube('G', stalk, [10, 9, 8, 6, 5], 8)
    for (const [u, f, q, c] of [[.4, -1, 1.02, 'L'], [.45, 1, .98, 'L'], [.565, -1, .84, 'L'], [.615, 1, .78, 'L'], [.72, -1, .64, 'L'], [.77, 1, .56, 'L']]) glove(u, f, q, c)
    for (const [u, f, l] of [[.835, -1, 72], [.885, 1, 66], [1, 0, 60]]) budS(u, f, l) })
  gleamSA(540, 150, 62); gleamSA(860, 170, 50); gleamSA(640, 60, 40)
  bold(() => { grass(30, 1520, 180, 4, 'M'); grass(280, 1520, 200, 5, 'M') }, 1)
}),
scene('fairydoor', 'Fairy Door', () => {
  bg('M', 4); pen(4, () => { r('Y', LOBES('-60,620 60,520 160,420 260,440 330,520', 110, .45, '330,900 -60,900')); r('Y', LOBES('1180,560 1260,440 1360,470 1450,400 1560,500', 110, .45, '1560,900 1180,900')); for (const x of [1390]) r('S', B(`${x - 24},980! ${x - 16},600 ${x - 20},-20! ${x + 20},-20! ${x + 16},600 ${x + 28},980!`)) })
  land('G', '-10,960 300,920 1200,920 1510,970', 1510, 5)
  const trunk = B('370,-20! 356,180 366,360 330,560 290,740 210,880 100,980 -20,1040! -20,1180! 90,1130 180,1070 250,1056! 236,1150 160,1240 30,1310! 190,1320 330,1256 460,1236! 1040,1236! 1160,1256 1290,1310 1390,1300! 1350,1250 1270,1160 1252,1060! 1330,1080 1420,1140 1520,1200! 1520,1050! 1400,980 1290,880 1210,740 1170,560 1140,360 1150,180 1140,-20!')
  bold(() => r('B', trunk), 6)
  for (const t of ['450,-20 436,180 452,360 424,540 400,700 350,860 270,990', '540,-20 530,120 548,260 536,380', '640,-20 650,90 636,180', '880,-20 870,70 884,150', '980,-20 992,160 976,320 1010,440', '1070,-20 1062,200 1078,400 1100,600 1140,760 1200,900', '400,880 350,1010 290,1080', '1130,960 1180,1060 1230,1100', '410,440 396,540 384,620', '1040,470 1056,560', '330,1130 260,1230 190,1290', '1190,1150 1260,1240 1340,1310', '100,1040 40,1070', '1400,1040 1460,1080', '470,560 460,640 440,700']) ink(O(t), 5)
  for (const [x, y, q] of [[470, 160, 1], [1030, 250, .8]]) { ink(E(x, y, 22 * q, 44 * q), 5); ink(E(x, y, 8, 20 * q), 4) }
  // round window
  bold(() => { r('S', E(760, 270, 118)); }, 3); r('Y', E(760, 270, 88)); ink(L('760,184 760,356'), 7); ink(L('674,270 846,270'), 7)
  r('B', RR(630, 386, 260, 34, 12)); r('G', LOBES('640,390 680,350 840,350 880,390', 60, .5, '880,396 640,396')); minis('P', [[676, 356, 38], [760, 346, 42, 30], [842, 356, 37, 10]])
  // stone frame and door
  const arch = (q, y1) => [['M', 750 - q, y1], ['L', 750 - q, 760], ['C', 750 - q, 760 - q * 1.34, 750 + q, 760 - q * 1.34, 750 + q, 760], ['L', 750 + q, y1], ['Z']]
  bold(() => r('E', arch(268, 1236)), 5)
  within(arch(268, 1236), () => { each(9, i => { const a = 180 + i * 20 + 0; r(i % 2 ? 'E' : 'S', SEC(750, 760, 120, 340, a, a + 20)) }); for (const s of [0, 1]) each(3, i => r((i + s) % 2 ? 'E' : 'S', Q(s ? 900 : 440, 760 + i * 160, 160, 160))) }); ink(arch(268, 1236), 6)
  const door = arch(204, 1236); r('R', door); within(door, () => { each(3, i => r(i % 2 ? 'O' : 'R', Q(546 + i * 136, 500, 136, 760))) }); ink(door, 7)
  for (const t of ['590,640 584,700 592,760', '700,900 694,990 700,1050', '804,1080 810,1140 802,1190', '906,860 900,930', '620,1020 614,1080']) ink(O(t), 4)
  r('S', E(750, 740, 66)); r('Y', E(750, 740, 46)); ink(L('750,696 750,784'), 6)
  for (const y of [880, 1120]) { r('E', B(`540,${y - 26}! 640,${y - 18} 700,${y - 34} 740,${y - 6}! 772,${y} 740,${y + 6}! 700,${y + 34} 640,${y + 18} 540,${y + 26}!`), 5); dot(580, y, 6); dot(650, y, 6) }
  r('Y', E(908, 990, 24)); ink(E(908, 1022, 22, 28), 6)
  // steps
  bold(() => { r('S', B('460,1236! 1040,1236! 1066,1296! 434,1296!')); r('E', B('420,1296! 1080,1296! 1116,1364! 384,1364!')); r('S', B('366,1364! 1134,1364! 1180,1446! 320,1446!')) }, 3)
  for (const t of ['640,1240 650,1292', '900,1256 896,1292', '520,1300 512,1340', '780,1320 784,1360', '980,1300 990,1342', '470,1368 458,1420', '700,1390 694,1442', '1010,1368 1024,1410']) ink(O(t), 4)
  // ivy
  const vines = ['470,1240 440,1100 474,960 440,820 480,700 520,580 610,500 720,470 820,480', '1036,1240 1060,1130 1030,1040 1056,940 1034,850'].map(t => way(t)), ivy0 = (x, y) => { let b = [1e9]; for (const v of vines) for (let u = 0; u <= 1; u += .01) { const p = v.at(u), d = Math.hypot(p[0] - x, p[1] - y); if (d < b[0]) b = [d, p] } ink(L([[x, y], b[1].slice(0, 2)]), 6) }, ivy = (x, y, a, q, c) => at('ivy', x, y, q / 60, a, () => { r(c, B('0,0! -34,-14 -52,-40! -24,-54 -30,-84! -8,-84 0,-112! 8,-84 30,-84! 24,-54 52,-40! 34,-14')); ink(O('0,-8 0,-74'), 4) })
  ink(O('470,1240 440,1100 474,960 440,820 480,700 520,580 610,500 720,470 820,480'), 8); ink(O('1036,1240 1060,1130 1030,1040 1056,940 1034,850'), 8)
  each(11, i => { if (i !== 4 && i !== 10) { const [x, y, a, q] = [[446, 1130, -70, 62], [462, 1010, 70, 58], [462, 910, -60, 56], [446, 800, 60, 58], [486, 690, -50, 60], [520, 580, 40, 56], [590, 512, -30, 62], [690, 476, 30, 58], [780, 474, -20, 54], [830, 484, 80, 58], [446, 1070, 60, 50]][i]; ivy0(x, y); ivy(x, y, a, q, i % 2 ? 'M' : 'G') } }); each(5, i => { const [x, y, a, q] = [[1050, 1150, 60, 60], [1036, 1050, -60, 54], [1052, 950, 60, 58], [1036, 856, -20, 60], [1040, 1210, -80, 50]][i]; ivy0(x, y); ivy(x, y, a, q, i % 2 ? 'G' : 'M') })
  // lanterns on brackets
  for (const [x, f] of [[400, 1], [1112, -1]]) at('lamp', x, 700, [f, 1], 0, () => { r('B', RR(58, -92, 32, 128, 10)); dot(74, -76, 4); dot(74, 20, 4); ink(O('60,-56 10,-70 -20,-50 -16,-20'), 9); ink(O('60,4 40,-20 20,-62'), 7); bold(() => { r('B', B('-66,28! -40,-14 -16,-24! 16,-24! 40,-14 66,28!')); r('Y', P('-54,28 54,28 42,136 -42,136')); r('B', RR(-54, 136, 108, 26, 8)) }, 2); ink(L('-18,30 -14,134'), 5); ink(L('18,30 14,134'), 5); ink(LOCK('0,126 -6,96 3,58', 13, .3, .4), 4) })
  // mushrooms and a visitor
  const cap = (x, y, k, f, c) => at('cap', x, y, [k * f, k], 0, () => { bold(() => { r('S', B('-28,0! -20,-70 -30,-150! 30,-150! 22,-70 36,0!')); r(c, B('-126,-126! -112,-190 -60,-250 10,-262 80,-232 118,-176 126,-126! 60,-112 0,-108 -60,-112')) }, 3); many('S', [E(-46, -190, 27, 19, -24), E(42, -200, 25, 18, 18), E(-88, -142, 15, 10), E(90, -146, 14, 10)]) })
  cap(200, 1430, 1, 1, 'R'); cap(90, 1480, .78, -1, 'R'); cap(1330, 1450, 1.04, -1, 'R')
  at('butterfly', 1330, 560, 1, 18, () => { bold(() => { pair('P', B('6,-6! 30,-80 90,-120 130,-90 110,-30 60,6')); pair('Y', B('6,4! 66,10 100,50 70,96 30,80')); r('B', B('0,-60 15,-46 13,30 0,74 -13,30 -15,-46')) }, 2); ink(L('-12,-24 12,-24'), 4); ink(L('-12,4 12,4'), 4); ink(L('-10,30 10,30'), 4); pairInk(O('4,-58 18,-90 44,-108'), 5); pairInk(E(88, -76, 15), 4); pairInk(O('24,-26 50,-50 66,-58'), 4); pairInk(O('30,22 52,36 62,54'), 4) })
  bold(() => { grass(1470, 1524, 134, 4, 'M') }, 1); wisps(330, 1440, .7)
}),
scene('mermaid', 'Mermaid on the Rocks', () => {
  bg('K', 4)
  // sky, the open sea, a rock arch far out
  pen(4, () => { r('Y', E(210, 250, 120)); puff(470, 190, 380, 110, 0, 'M'); r('S', B('-20,650! -20,430! 60,400 130,420 190,470 240,560 280,650! 176,650! 170,590 120,560 70,590 60,650!')); r('S', B('300,650! 310,600 340,570 372,600 390,650!')); r('U', Q(-10, 640, 1520, 900)); land('K', '-20,1010 90,980 200,1000 320,970 700,1000 1180,1000 1290,970 1400,1000 1520,976') })
  for (const t of ['20,470 60,460', '110,480 150,500 170,530']) ink(O(t), 4); for (const [x, y, w] of [[120, 730, 60], [60, 830, 50], [250, 700, 40], [1400, 720, 60], [1440, 850, 50], [1390, 920, 50], [60, 1080, 40], [1440, 1080, 40], [120, 1200, 40], [1430, 1230, 40]]) ripple(x, y, w, 4); for (const [x, y, k] of [[860, 100, 1], [960, 160, .8]]) ink([['M', x - 60 * k, y - 4 * k], ['C', x - 46 * k, y - 30 * k, x - 16 * k, y - 30 * k, x, y], ['C', x + 14 * k, y - 34 * k, x + 44 * k, y - 38 * k, x + 62 * k, y - 14 * k]], 6)
  // the tail rises out of the water behind her
  const tw = [140, 138, 126, 98, 62, 34], tt = '900,930 1110,910 1260,790 1300,620 1250,460 1160,350', tail = T(tt, tw, 0, 1, false)
  ink(tail, 18); r('M', tail); within(tail, () => {
    // rows of scales, each row lying on the next one towards the fluke
    const n = 12, wd = u => { const f = Math.min(tw.length - 1.0001, u * (tw.length - 1)), j = Math.floor(f); return tw[j] + (tw[j + 1] - tw[j]) * (f - j) }, spot = (u, f) => { const v = Math.max(0, Math.min(1, u)), { p, t: [a, b] } = along(tt, v), g = wd(v) * f; return [p[0] - b * g, p[1] + a * g] }
    for (let j = n; j >= 0; j--) each(5, i => { const m = (i - 2.5 + (j % 2 ? .5 : 0)) * .667, h = .667; if (m - h / 2 > .95 || m + h / 2 < -.95) return; const c = j % 2 ? 'G' : 'M', q = (u, f) => spot((j + u) / n, f); r(c, B([Object.assign(q(-.5, m - h / 2), { corner: true }), q(.3, m - h * .5), q(.78, m - h * .36), q(1.1, m), q(.78, m + h * .36), q(.3, m + h * .5), Object.assign(q(-.5, m + h / 2), { corner: true })]), 5) })
  }); ink(tail, 6)
  at('fluke', 1160, 356, 1, -22, () => { bold(() => { r('G', B('0,40! -44,4 -130,-30 -220,-110 -270,-220! -180,-236 -70,-200 0,-110! 70,-200 180,-236 270,-220! 220,-110 130,-30 44,4')) }, 6); pair('M', B('16,-26! 80,-66 168,-150 226,-196! 196,-116 120,-46 44,-8!'), 5); pairInk(O('10,-62 60,-128 130,-190'), 5); ink(O('0,28 0,-20 0,-70'), 5) })
  const rock = B('40,1520! 60,1380 120,1250 200,1130 310,1020 520,950 760,935 980,950 1150,1010 1270,1110 1350,1250 1420,1380 1450,1520!')
  bold(() => r('E', rock), 6)
  for (const t of ['1130,1080 1190,1160 1180,1240', '690,1060 716,1100 700,1140', '460,1060 440,1110 460,1150']) ink(O(t), 5)
  within(rock, () => { r('S', B('30,1396! 200,1372 420,1384 640,1366 860,1380 1040,1362! 1060,1420 1040,1540! 0,1540!')) }); ink(rock, 6)
  // hair behind the arms
  hair([['560,410 480,520 450,640 370,740 320,860 220,960', 52, 'P'], ['550,450 490,590 480,710 380,820 340,940 230,1020 214,1100', 58, 'L'], ['820,410 910,520 940,640 1010,730 1060,830 1150,890', 52, 'P'], ['830,450 900,580 910,700 1010,800 1050,910 1140,990 1130,1080', 58, 'L']], 5, [-.45, 0, .45], .45, .5)
  // chest and arms: the arm on the right lies below, the other across it
  r('L', B('520,560! 860,560! 880,840! 500,840!'))
  r('S', B('626,690! 628,770 580,800 480,820 460,940! 960,940! 930,820 800,800 752,770 754,690!')); ink(O('560,838 600,846 640,868'), 4); ink(O('820,838 790,846 760,862'), 4)
  each(7, i => { const u = (i - 3) / 3.7; ink(E(690 + u * 118, 850 - u * u * 62, 13), 5) })
  bold(() => r('S', B('900,780! 990,780 1060,850 1096,950 1060,1030 960,1034 860,1022 740,966! 820,930 910,900!')), 5)
  const arm = B('500,770! 390,790 320,860 290,950 330,1020 420,1036 600,1020 720,990 800,970 850,976 890,984 930,984 948,972 944,956! 976,962 1000,952 1000,934 986,924! 1014,924 1028,908 1018,890 998,886! 1014,876 1014,860 996,850 950,844 890,836 830,850 780,868 700,880 560,870 520,850!')
  bold(() => r('S', arm), 5); for (const t of ['944,956 910,956 876,950', '986,924 940,924 884,918', '998,886 950,888 890,884', '520,850 500,880 496,910']) ink(O(t), 5)
  each(5, i => ink(E(792 + i * 5, 874 + i * 22, 11), 5))
  hair([['610,380 500,480 520,620 450,730 480,850 420,960 450,1050', 48, 'P'], ['780,380 880,480 860,610 920,710 890,800', 44, 'P']], 5, [-.4, .1], .4, .6)
  at('head', 690, 590, 1, -4, () => {
    bold(() => r('S', B('0,-195 120,-160 152,-60 144,50 100,140 40,188 0,198 -40,188 -100,140 -144,50 -152,-60 -120,-160')), 4)
    visage(0, 22, 1.56, 0, { q: 18 }); for (const s of [1, -1]) for (const u of [0, 14, 28]) ink(L([[s * (92 + u) - 8, 92], [s * (92 + u) - 16, 108]]), 4)
    const half = B('6,-186! -56,-160 -108,-100 -134,-20 -138,50 -146,110 -186,170 -180,240 -216,320! -262,262 -256,180 -222,100 -214,0 -210,-100 -184,-176 -110,-256 0,-280!'), halfR = B('6,-186! 62,-160 112,-100 136,-20 140,50 148,110 184,160 180,206 214,246! 244,210 246,150 224,86 216,0 212,-100 186,-176 112,-256 0,-280!')
    bold(() => { r('L', half); r('L', halfR) }, 4); within(half, () => { for (const t of ['0,-256 -90,-220 -150,-140 -184,-30 -190,70 -214,150 -220,220', '2,-232 -76,-196 -132,-116 -160,-20 -162,70 -192,140']) ink(O(t), 4) }); within(halfR, () => { for (const t of ['4,-256 92,-220 152,-140 186,-30 192,70 214,150 214,210', '4,-232 80,-196 134,-116 162,-20 164,70 190,140']) ink(O(t), 4) })
    shellSA(-86, -196, 62, 'O', -34); shellSA(98, -196, 62, 'O', 34); shellSA(4, -214, 84, 'Y', 0)
  })
  // on the rock: a star, shells; foam round its foot
  shellSA(330, 1340, 120, 'P', -14); seaStarSA(1050, 1230, 124, 'O', 14)
  // a turret shell, barnacles, weed
  at('turret', 60, 86, 1, 0, () => { const horn = B('560,1250! 640,1200 720,1190 770,1220 776,1270 730,1300 640,1284!'); bold(() => r('Y', horn), 3); within(horn, () => { for (const t of ['606,1200 622,1240 616,1300', '654,1180 674,1230 664,1310', '706,1170 734,1230 716,1320']) ink(O(t), 5) }) })
  for (const [x, y, q] of [[860, 1130, 24], [916, 1112, 18], [900, 1164, 20], [250, 1180, 20], [292, 1150, 15]]) { ink(E(x, y, q, q * .8), 5); ink(E(x, y, q * .4, q * .3), 4) }
  bold(() => r('K', LOBES('-60,1440 80,1370 220,1420 380,1460 560,1430 760,1470 980,1430 1180,1460 1340,1390 1560,1420', 116, .4, '1560,1540 -60,1540')), 4); for (const [x, y] of [[150, 1450], [480, 1484], [860, 1490], [1160, 1494], [1400, 1450]]) ripple(x, y, 50, 4)
}),
scene('wizardtower', "The Wizard's Tower", () => {
  bg('U', 4); pen(4, () => { r('Y', E(180, 250, 150)); ink(E(130, 200, 25), 4); ink(E(228, 300, 20), 4); ink(E(140, 320, 14), 4); ink(E(240, 190, 13), 4)
    for (const [x, y, q, t] of [[1290, 190, 54, -80], [1190, 610, 34, -60], [430, 150, 38, -70], [84, 560, 34, -90]]) r('Y', STAR(x, y, q, 5, .48, t))
    land('L', '-10,1010 150,900 310,980 520,860 900,900 1110,850 1300,960 1510,850'); puff(1390, 700, 330, 90, 1, 'E'); puff(30, 770, 250, 84, 2, 'E') })
  each(8, i => dot([420, 560, 1100, 1210, 1440, 60, 1390, 1240][i], [330, 90, 90, 330, 330, 60, 60, 480][i], 5))
  const pineC = (x, y, h, c) => at('pine', x, y, h / 400, 0, () => { r('B', Q(-20, -30, 40, 44)); r(c, B('0,-400! 26,-340 78,-286! 60,-278 48,-280! 76,-210 128,-160! 100,-150 80,-152! 106,-84 166,-34! 90,-8 0,0 -90,-8 -166,-34! -106,-84 -80,-152! -100,-150 -128,-160! -76,-210 -48,-280! -60,-278 -78,-286! -26,-340')); ink(O('-52,-146 -10,-134 34,-142'), 4); ink(O('-20,-74 30,-62 74,-74'), 4); ink(O('-30,-268 0,-262 26,-268'), 4) })
  pen(5, () => { pineC(1490, 1200, 450, 'M'); pineC(1318, 1222, 290, 'G'); pineC(70, 1212, 370, 'G') })
  land('G', '-10,1210 300,1170 760,1150 1200,1180 1510,1230', 1510, 5)
  // the small turret on its corbel, half behind the tower
  bold(() => {
    r('B', B('950,1068! 1196,1068! 1170,1110 1090,1150 1020,1180 975,1210! 940,1210!'))
    r('E', P('950,940 1190,940 1190,1072 950,1072')); r('S', RR(930, 1056, 276, 32, 10)); r('L', B('900,962! 990,900 1050,830 1085,752! 1120,830 1176,900 1246,962! 1085,990'))
  }, 5)
  bold(() => r('S', ARCH(1046, 978, 104, 82)), 0); r('Y', ARCH(1072, 1002, 52, 56)); for (const [x, y] of [[1056, 856], [1112, 856], [1010, 906], [1066, 910], [1122, 908], [1176, 928]]) ink(O(`${x - 22},${y - 14} ${x - 12},${y + 4} ${x},${y + 10} ${x + 12},${y + 4} ${x + 22},${y - 14}`), 4); ink(O('985,1118 1050,1112 1110,1098'), 4)
  // the tower and the study under the hat
  const tower = B('645,840! 632,940 600,1090 545,1262! 770,1286 995,1262! 940,1090 908,940 895,840!'), study = B('596,480! 588,640 600,830! 940,830! 952,640 944,480!')
  bold(() => { r('E', tower); r('S', study) }, 6)
  chips([[674, 890, 40], [668, 924, 34], [866, 884, 38], [874, 952, 42], [890, 990, 36], [606, 1186, 42], [602, 1222, 50], [936, 1186, 42], [940, 1222, 50]], 25)
  chips([[632, 600, 44], [646, 634, 52], [904, 584, 48], [892, 618, 40], [912, 660, 46]], 24)
  // roof: a hat with a bent tip
  const hat = B('385,478! 480,430 575,335 645,215 715,115 805,54 915,44 1005,94! 935,114 895,154 903,234 955,334 1040,415 1165,465! 980,513 775,532 560,515')
  bold(() => r('L', hat), 6); within(hat, () => { r('R', B('250,380! 470,436! 600,462 775,472 960,456 1056,424! 1300,380! 1300,640! 250,640!')); r('P', B('560,306! 735,338 960,306! 940,226 820,248 610,214!')) }); ink(hat, 6)
  r('Y', STAR(780, 398, 50, 5, .5, -84)); many('Y', [STAR(604, 394, 30), STAR(930, 380, 30, 5, .5, -70), STAR(806, 150, 34, 5, .5, -100)]); for (const [x, y] of [[520, 480], [640, 496], [780, 502], [920, 490], [1050, 466]]) dot(x, y, 7)
  ink(O('880,74 848,96 838,118'), 4); ink(O('690,262 706,290'), 4); ink(O('860,260 856,290'), 4)
  // the door of the study leads out to the balcony
  bold(() => r('B', ARCH(684, 556, 172, 280)), 2); r('R', ARCH(716, 590, 108, 250)); ink(L('752,600 752,800'), 5); ink(L('788,600 788,800'), 5); ink(O('718,640 740,636 762,642'), 8); r('Y', E(806, 664, 13), 5)
  // balcony: an arched brace set on a stone corbel, the floor, a parapet of pierced boards
  bold(() => r('B', B('286,846! 376,846! 412,908 500,962 630,980! 626,1040! 470,1020 346,948')), 4); ink(O('352,880 420,950 560,1000'), 4)
  bold(() => r('S', RR(596, 966, 74, 86, 12)), 3)
  bold(() => {
    each(5, i => r(i % 2 ? 'R' : 'S', Q([240, 392, 545, 690, 835][i], 716, [152, 153, 145, 145, 145][i], 106)))
    for (const x of [240, 392, 545, 690, 835, 980]) r('B', Q(x - 17, 712, 34, 108)); r('B', RR(210, 684, 800, 36, 12)); r('B', RR(210, 816, 800, 38, 8))
  }, 4)
  for (const [i, x] of [316, 468, 617, 762, 907].entries()) i % 2 ? r('Y', B(`${x},${734}! ${x + 26},768 ${x},802! ${x - 26},768`), 5) : r('Y', STAR(x, 772, 38, 5, .5), 5)
  // telescope on a turned post that stands on the rail
  bold(() => r('B', B('352,686! 356,668 380,652 384,626! 400,626! 404,652 428,668 432,686!')), 4)
  at('scope', 402, 602, 1, 28, () => { bold(() => { r('O', P('-170,-42 10,-30 10,30 -170,42')); r('Y', P('10,-24 80,-19 80,19 10,24')); r('Y', RR(-204, -53, 42, 106, 8)); r('Y', RR(76, -27, 32, 54, 6)) }, 4); ink(L('-114,-38 -114,38'), 5); bold(() => r('B', RR(-34, -46, 46, 92, 8)), 3); dot(-11, 0, 8) })
  
  // round window, door, steps
  bold(() => r('S', E(770, 922, 58)), 2); r('Y', E(770, 922, 25), 5); each(8, i => ink(L([pol(770, 922, 28, 22 + i * 45), pol(770, 922, 56, 22 + i * 45)]), 4))
  bold(() => r('S', ARCH(640, 1000, 260, 266)), 3); r('B', ARCH(684, 1046, 172, 222)); each(5, i => ink(L([pol(770, 1108, 92, 200 + i * 35), pol(770, 1108, 118, 200 + i * 35)]), 5)); for (const y of [1150, 1210]) { ink(L([[644, y], [680, y]]), 5); ink(L([[860, y], [896, y]]), 5) }
  ink(L('741,1052 741,1264'), 5); ink(L('799,1052 799,1264'), 5); ink(O('686,1110 716,1106 738,1114'), 9); ink(O('686,1214 716,1210 738,1218'), 9); r('Y', E(828, 1176, 14), 5)
  bold(() => { r('S', B('600,1264! 940,1264! 966,1316! 574,1316!')); r('E', B('560,1316! 980,1316! 1014,1374! 526,1374!')) }, 3)
  r('S', B('560,1374! 980,1374! 1030,1440 1140,1520! 530,1520! 590,1440'), 5); for (const [x, y, a, b] of [[670, 1420, 52, 14], [850, 1412, 56, 13], [760, 1474, 64, 15], [960, 1474, 52, 14]]) ink(E(x, y, a, b), 4)
  // owl on a stump
  bold(() => { r('B', B('130,1520! 178,1450 172,1352! 462,1352! 456,1450 506,1520!')); r('S', E(317, 1352, 146, 40)) }, 4)
  at('owl', 317, 1346, .98, 0, () => {
    const breast = B('-64,-170! -84,-100 -70,-36 -34,0 34,0 70,-36 84,-100 64,-170!')
    bold(() => { footC('Y', -42, 12, .95); footC('Y', 42, 12, .95) }, 1.5)
    bold(() => r('S', breast), 4); within(breast, () => rows(-76, -104, 152, 90, 38, 30, 0, 4))
    for (const s of [1, -1]) at('wing', 0, 0, [s, 1], 0, () => { bold(() => r('B', B('58,-168! 100,-140 120,-84 112,-26 84,22! 64,-20 52,-70 50,-120')), 4); ink(O('60,-84 76,-70 90,-80 106,-66'), 5); ink(O('68,-44 82,-30 94,-40'), 5) })
    at('head', 0, -196, 1, -8, () => { bold(() => r('B', B('-108,-84! -60,-62 0,-68 60,-62 108,-84! 110,-20 92,36 40,62 -40,62 -92,36 -110,-20')), 4); r('S', E(-43, 0, 42)); r('S', E(43, 0, 42)); spark(-38, 2, 18, 20); spark(46, 2, 18, 20); r('O', B('0,2! 17,24 0,52! -17,24'), 5); ink(O('-16,-48 0,-34 16,-48'), 5); ink(O('-74,-52 -56,-46'), 5); ink(O('56,-46 74,-52'), 5) })
  })
  ink(O('226,1420 226,1470 204,1515'), 5); ink(O('400,1430 406,1490'), 5); ink(O('300,1440 304,1500'), 5)
  // star flowers of the herb bed
  bold(() => { for (const [t, w, c] of [['1300,1530 1200,1470 1130,1440 1090,1450', 34, 'M'], ['1300,1530 1400,1480 1460,1440 1520,1440', 34, 'M'], ['1300,1530 1240,1430 1180,1390 1130,1370', 34, 'G'], ['1300,1530 1360,1440 1420,1390 1480,1370', 36, 'G']]) r(c, LOCK(t, w, .5, .3)) }, 2)
  for (const t of ['1300,1530 1200,1470 1130,1440 1090,1450', '1300,1530 1400,1480 1460,1440 1520,1440', '1300,1530 1240,1430 1180,1390 1130,1370', '1300,1530 1360,1440 1420,1390 1480,1370']) rib(t, .75, 4)
  ink(O('1296,1520 1262,1430 1204,1350'), 9); ink(O('1302,1520 1310,1400 1330,1290'), 9); ink(O('1310,1520 1350,1440 1400,1400'), 9)
  bold(() => { bloom('R', 1184, 1330, 70, 6, .94, 10); bloom('R', 1334, 1246, 80, 7, .94); bloom('R', 1424, 1376, 68, 6, .9, 20) }, 1)
  wisps(1080, 1330, .8); wisps(80, 1330, .8); wisps(1450, 1290, .7)
}),
scene('witchcottage', "Herbalist's Cottage", () => {
  bg('K', 4); pen(4, () => { r('Y', E(190, 190, 124)); puff(560, 300, 330, 100, 1); land('L', '-10,900 200,760 420,860 700,760 1200,860 1510,740') })
  pen(5, () => { for (const [x, y, q, c] of [[1420, 600, 150, 'M'], [70, 640, 180, 'M']]) { r('B', B(`${x - 26},1040! ${x - 16},800 ${x - 30},${y + 60}! ${x + 30},${y + 60}! ${x + 18},800 ${x + 34},1040!`)); r(c, LOBES([[x, y - q * 1.2], [x + q, y - q * .4], [x + q * .9, y + q * .6], [x, y + q * .9], [x - q * .9, y + q * .6], [x - q, y - q * .4]], q * .7, .42)); leafy(x - q * .1, y - q * .1, 1.1) } })
  land('G', '-10,1040 400,980 1100,990 1510,1050', 1510, 5)
  at('house', 128, 84, .92, 0, () => {
  // smoke, chimney, walls, roof
  pen(4, () => r('S', LOBES('1090,190 1076,130 1060,70 1130,20 1240,10 1350,40 1370,110 1290,140 1190,130 1130,190', 80, .5)))
  bold(() => { r('E', B('1010,480! 1022,200! 1140,196! 1160,680!')); r('E', RR(1000, 160, 164, 48, 10)) }, 4); chips([[1060, 240], [1112, 268, 44], [1050, 300], [1110, 330, 52], [1070, 366]], 25)
  const wallS = B('470,760! 456,960 440,1150! 800,1164 1190,1150! 1176,960 1170,760!')
  bold(() => r('S', wallS), 6)
  const roof = B('300,830! 390,720 500,560 600,380 690,240 780,170! 860,230 960,330 1080,520 1200,680 1330,820! 1240,850 1180,810 1090,790! 1010,800 960,850 940,900! 860,890 780,890 700,900! 680,850 630,806 560,796! 480,810 410,856')
  const eaves = B('250,900! 390,720! 500,770 560,740 640,750 700,800 730,840! 820,830 910,840! 940,790 1000,750 1080,738 1150,760 1240,710! 1400,900! 900,1000!')
  bold(() => r('O', roof), 6); within(roof, () => { r('Y', eaves)
    // three courses of thatch, each hanging over the one below, and a cap on the ridge
    const course = (c, y, w, n) => r(c, B([[780 - w, -20, 1], ...Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / n - 1; return i % 2 ? [780 + u * w, y + 30 - u * u * 26] : [780 + u * w, y - u * u * 26, 1] }), [780 + w, -20, 1]].map(([a, b, k]) => { const v = [a, b]; if (k) v.corner = true; return v })), 6)
    course('Y', 590, 440, 9); course('O', 420, 330, 7); course('Y', 260, 220, 5) }); ink(roof, 6)
  for (const [y0, y1, n, k0] of [[190, 236, 3, .3], [300, 384, 6, .44], [464, 548, 8, .5], [640, 712, 10, .55]]) each(n, i => { const k = (i / (n - 1) - .5) * 2 * k0, a = y0 + (i % 2) * 16, b = y1 - (i % 3) * 14; ink(O([[780 + k * (a - 60), a], [780 + k * ((a + b) / 2 - 56), (a + b) / 2], [780 + k * (b - 56), b]]), 5) })
  for (const t of ['384,790 374,816', '444,776 436,800', '740,850 737,872', '800,846 800,868', '870,850 874,870', '1100,748 1104,766', '1190,762 1200,786', '1250,770 1266,796']) ink(O(t), 5)

  // round-headed attic window under the lifted thatch
  // door with a cat before it
  bold(() => r('B', ARCH(714, 900, 210, 262)), 3); r('R', ARCH(736, 924, 166, 238)); ink(L([[819, 1020], [819, 1160]]), 5); r('Y', E(819, 990, 30)); ink(E(866, 1064, 9), 6)
  const win = (x, y) => { bold(() => { r('B', RR(x - 80, y - 80, 160, 150, 14)); r('B', B([[x - 88, y + 88, 1], [x + 88, y + 88, 1], [x + 78, y + 140, 1], [x - 78, y + 140, 1]].map(([a, b]) => { const v = [a, b]; v.corner = true; return v }))) }, 3); r('Y', Q(x - 60, y - 60, 120, 112)); ink(L([[x, y - 60], [x, y + 30]]), 6); ink(L([[x - 60, y - 8], [x + 60, y - 8]]), 5); bold(() => r('G', LOBES([[x - 84, y + 94], [x - 72, y + 48], [x, y + 34], [x + 72, y + 48], [x + 84, y + 94]], 46, .5, [])), 2); for (const u of [-54, 0, 54]) { ink(mini(x + u, y + 66 - (u ? 0 : 6), 21, u), 4); dot(x + u, y + 66 - (u ? 0 : 6), 4) } }
  win(588, 950); win(1048, 950)
  ink(O('480,1110 530,1106 560,1114'), 4);
  r('E', B('690,1150! 950,1150! 990,1206! 650,1206!')) })
  r('S', B('726,1194! 1040,1194! 1030,1290 940,1400 900,1520! 500,1520! 560,1400 700,1300')); for (const [x, y, a, b] of [[840, 1240, 60, 14], [826, 1316, 50, 14], [800, 1404, 50, 14]]) ink(E(x, y, a, b), 4)
  // cauldron over the fire
  at('cauldron', 226, 1270, .96, 0, () => {
    bold(() => r('B', T('16,-476 4,-300 -10,110', [15, 17, 19])), 2)
    // three poles lashed together, the pot on a chain between them
    bold(() => { r('B', T('-52,-452 90,-80 200,206', [16, 19, 22])); r('B', T('52,-452 -90,-80 -200,206', [16, 19, 22])); r('S', B('-40,-404! 40,-404! 46,-352! -46,-352!')) }, 2); ink(L('-42,-386 42,-386'), 4); ink(L('-44,-368 44,-368'), 4)
    for (const y of [-326, -292, -258, -224]) ink(E(0, y, y === -292 || y === -224 ? 7 : 12, 20), 6); ink(O('-104,-86 -84,-160 0,-200 84,-160 104,-86'), 9)
    // three tongues of fire on crossed logs
    bold(() => r('R', B('-128,190! -150,130 -124,84 -128,40! -84,70 -66,104! -50,60 -10,40 0,-6! 36,40 56,70 62,106! 80,80 100,70 124,30! 126,84 152,130 128,190!')), 3); r('Y', B('-62,190! -76,150 -56,120! -30,140 -20,150! -8,120 0,84! 26,124 34,150! 44,140 58,122! 76,156 62,190!'))
    bold(() => { r('B', T('-150,214 0,186 152,212', [24, 26, 24])); r('S', E(-158, 215, 17, 24)); r('S', E(160, 213, 17, 24)) }, 2); ink(O('-90,196 -40,188 10,186'), 4); ink(O('40,196 80,198 110,206'), 4)
    at('pot', 0, -30, .78, 0, () => { bold(() => { r('E', B('-150,-90! -186,-34 -172,36 -108,86 0,102 108,86 172,36 186,-34 150,-90!')); r('L', E(0, -92, 172, 60)) }, 5); r('M', E(0, -90, 132, 34)); ink(O('-146,0 -134,36 -100,62'), 5); for (const x of [-134, 134]) ink(E(x, -84, 10, 12), 6)
      for (const [x, y, q] of [[-50, -92, 14], [-10, -80, 9], [40, -98, 16], [80, -86, 8]]) ink(E(x, y, q, q * .7), 4) })
  })
  // the herb bed at the wall, a basket of what was picked, and the cat that guards both
  bold(() => { r('G', LOBES('1268,1190 1272,1126 1326,1084 1392,1096 1450,1056 1530,1080 1580,1190', 66, .48, [])); r('B', B('1250,1184! 1520,1184! 1520,1290! 1264,1290!')) }, 3); ink(L('1262,1238 1500,1238'), 5); minis('L', [[1338, 1144, 40, 40], [1438, 1122, 44, 20]])
  at('basket', -640, 26, .93, 0, () => { bold(() => { ink(O('1284,1400 1300,1300 1370,1270 1440,1300 1456,1400'), 14); r('G', LOCK('1330,1430 1290,1390 1270,1330', 28, .5, .6)); r('G', LOCK('1410,1430 1450,1390 1476,1330', 28, .5, .6)); r('L', LOCK('1352,1430 1340,1370 1346,1310', 28, .5, .7)); r('L', LOCK('1390,1430 1396,1370 1410,1310', 28, .5, .7)); r('O', B('1256,1404! 1484,1404! 1466,1476 1424,1494! 1316,1494! 1274,1476')) }, 3); ink(O('1266,1432 1370,1446 1474,1432'), 5); for (const x of [1300, 1346, 1392, 1438]) ink(L([[x, 1444], [x, 1488]]), 4) })
  at('cat', 1086, 1470, .91, 0, () => {
    bold(() => { r('E', T('-90,-24 -160,-16 -190,-66 -168,-120 -184,-166', [20, 22, 21, 19, 14])); r('E', B('-56,-214! -82,-160 -104,-110 -126,-60 -122,-14 -96,2! 96,2! 122,-14 126,-60 104,-110 82,-160 56,-214!')) }, 5)
    for (const f of [0, 1]) { const m = q => f ? F(q) : q; ink(m(O('-60,-20 -56,-56 -76,-88 -100,-96')), 5); bold(() => r('E', m(B('-132,0! -138,-28 -106,-44 -72,-32 -62,0! -96,10'))), 3); r('E', m(B('-52,-150! -54,-80 -50,-34 -62,-14 -56,8 -34,14 -14,8 -8,-10 -12,-40 -8,-90 -10,-150!')), 0); ink(m(O('-52,-120 -54,-80 -50,-34 -62,-14 -56,8 -34,14 -14,8 -8,-10 -12,-40 -8,-104')), 10); ink(m(L('-42,-4 -40,12')), 4); ink(m(L('-26,-4 -27,12')), 4); ink(m(L('-100,-14 -98,4')), 4) }
    bold(() => r('S', B('-70,-226! -84,-190 -92,-162! -72,-168 -60,-154! -54,-134 -40,-118! -28,-130 -18,-134! -10,-112 0,-94! 10,-112 18,-134! 28,-130 40,-118! 54,-134 60,-154! 72,-168 92,-162! 84,-190 70,-226!')), 3); for (const t of ['-46,-176 -42,-156', '-14,-172 -11,-148', '16,-172 13,-150', '48,-176 44,-156']) ink(L(t), 4)
    at('head', 0, -250, .86, 3, () => { bold(() => r('E', B('0,-84 20,-83 38,-79! 52,-112 80,-142! 94,-104 94,-52! 112,-24 122,8 108,40 66,64 0,72 -66,64 -108,40 -122,8 -112,-24 -94,-52! -94,-104 -80,-142! -52,-112 -38,-79! -20,-83')), 5)
      ink(O('-76,-110 -80,-84 -78,-66'), 4); ink(O('76,-110 80,-84 78,-66'), 4); spark(-40, -14, 14, 17); spark(40, -14, 14, 17); ink(B('-12,12! 0,8 12,12! 0,26!'), 2, true); ink(O('-24,36 -10,42 0,28 10,42 24,36'), 5); for (const f of [-1, 1]) { ink(L([[f * 50, 22], [f * 86, 18]]), 4); ink(L([[f * 48, 34], [f * 80, 38]]), 4) } for (const x of [-18, 0, 18]) ink(L([[x, -70], [x * .8, -46]]), 5) }) })
  wisps(470, 1480, .8); wisps(480, 1250, .7)
}),
scene('genielamp', 'Lamp of Wonders', () => {
  bg('U', 4)
  // night over the desert: moon, dunes, a palace
  pen(4, () => { r('Y', B('190,60! 90,60 30,130 38,220 100,290 200,290! 130,250 104,180 130,100'))
    at('palace', 1322, 850, .8, 0, () => { r('P', Q(-124, -190, 250, 230)); r('L', B('-78,-190! -90,-230 -70,-270 -30,-290 0,-340! 30,-290 70,-270 90,-230 78,-190!')); for (const x of [-150, 150]) { r('S', Q(x - 34, -270, 68, 310)); r('L', B(`${x - 40},-270! ${x - 50},-306 ${x - 24},-336 ${x},-376! ${x + 24},-336 ${x + 50},-306 ${x + 40},-270!`)) } })
    r('S', B('-20,870! 160,800 380,820 700,870 1000,850 1240,840 1520,850! 1520,1540! -20,1540!')); r('O', B('-20,990! 300,940 700,980 1100,970 1520,930! 1520,1540! -20,1540!')) })
  at('windows', 1322, 850, .93, 0, () => { ink(ARCH(-28, -110, 56, 98), 5); for (const x of [-84, 52]) ink(ARCH(x, -126, 32, 54), 4); for (const x of [-143, 115]) ink(ARCH(x, -194, 28, 48), 4) })
  for (const [x, y, q] of [[330, 90, 30], [420, 330, 20], [60, 420, 22], [1390, 130, 34], [1440, 300, 20], [1330, 350, 24], [300, 250, 18]]) gleamSA(x, y, q * 1.5); for (const [x, y] of [[250, 390], [470, 60], [1280, 60], [1460, 420], [380, 200]]) dot(x, y, 6)
  at('carpet', 38, 0, [.95, 1], 0, () => {
  // carpet with its border, lozenges and fringes
  const rug = B('200,1200! 760,1214 1320,1200! 1410,1310 1480,1450! 760,1474 40,1450! 110,1310'), field = B('262,1236! 760,1248 1258,1236! 1320,1316 1366,1404! 760,1424 154,1404! 200,1316')
  each(9, i => { const u = i / 8; ink(O(`${190 - 150 * u},${1212 + 230 * u} ${160 - 150 * u},${1214 + 236 * u} ${130 - 150 * u},${1226 + 236 * u}`), 5); ink(O(`${1330 + 150 * u},${1212 + 230 * u} ${1360 + 150 * u},${1214 + 236 * u} ${1390 + 150 * u},${1226 + 236 * u}`), 5) })
  bold(() => r('R', rug), 4); r('M', field, 5)
  for (const f of [1, -1]) at('rug', 760, 0, [f, 1], 0, () => { r('Y', P([[420, 1258], [524, 1324], [440, 1396], [326, 1324]]), 5); r('R', P([[422, 1292], [474, 1325], [432, 1360], [376, 1325]]), 5); for (const [x, y] of [[300, 1270], [540, 1386], [480, 1262], [200, 1300]]) ink(P([[x, y - 12], [x + 18, y], [x, y + 12], [x - 18, y]]), 4); each(7, i => ink(L([[i * 99, 1424 - i * 2], [49.5 + i * 99, 1460 - i * 1.6], [99 + i * 99, 1422 - i * 2]]), 5)) })
  })
  // smoke: small curls first, then the great one with the stars it carries
  hair([['210,600 110,560 50,480 90,400 160,420 150,480', 30, 'L', [0]], ['660,170 520,110 430,160 440,250 510,250', 30, 'L', [0]]], 4, [0], .4, .8)
  const sp = smokeSA('196,826 142,690 262,556 530,522 850,540 1100,446 1174,282 1050,160 790,128 604,206 600,318 730,352 834,304 790,250', [13, 46, 88, 106, 108, 106, 100, 88, 70, 57, 44, 34, 24, 4], [['L', -1, 1], ['P', -1, -.62], ['P', .62, 1]])
  for (const [u, q, a] of [[.2, 48, 10], [.29, 54, -20], [.385, 56, 14], [.475, 52, -12], [.555, 47, 20], [.63, 42, -8], [.695, 36, 12]]) { const [x, y] = sp.at(u); if (q > 40) r('Y', STAR(x, y, q, 5, .5, -90 + a), 5); else ink(STAR(x, y, q * .8, 5, .5, -90 + a), 5) }
  for (const u of [.245, .34, .43, .515, .595]) { const [x, y, dx, dy] = sp.at(u); for (const f of [-34, 34]) dot(x - dy * f, y + dx * f, 6) }
  // the lamp
  at('lamp', 790, 50, 1, 0, () => {
    const body = B('-200,890! -310,906 -390,950 -412,1012 -370,1084 -270,1146 -170,1180 -100,1200! 100,1200! 170,1180 270,1146 370,1084 412,1012 390,950 310,906 200,890!')
    bold(() => {
      r('Y', T('330,966 450,880 550,856 606,914 580,1010 480,1060 350,1062', [24, 28, 30, 28, 28, 26, 24], 0, 1, false))
      r('O', B('-100,1190! -80,1226 -130,1262 -240,1300! -240,1330! -150,1362 0,1374 150,1362 240,1330! 240,1300! 130,1262 80,1226 100,1190! 0,1206'))
      r('Y', B('-300,920! -400,960 -470,940 -520,870 -554,782! -590,768 -620,772 -642,790! -630,890 -592,992 -520,1068 -420,1118 -320,1140 -220,1164! -200,1060'))
      r('Y', body)
      r('R', B('-190,910! -176,826 -110,766 0,744 110,766 176,826 190,910! 0,940'))
      r('O', B('-222,894! 0,926 222,894! 230,936! 0,972 -230,936!'))
      r('Y', B('0,636! 24,668 26,694 14,712! 44,718 52,750! 0,764 -52,750! -44,718 -14,712! -26,694 -24,668'))
    }, 6)
    // spout: lip, rings, a leaf where it leaves the body
    r('U', E(-598, 782, 44, 16, 5), 6); ink(O('-634,850 -590,862 -540,834'), 5); ink(O('-624,884 -578,894 -526,864'), 5); ink(O('-380,1112 -470,1060 -540,980 -566,930'), 4)


    // body: round gems above, fluted below
    within(body, () => { each(10, i => { const f = v => -410 + v * 82, a = f(i), b = f(i + 1), g = v => 1066 - (v / 410) ** 2 * 60, m = (a + b) / 2; r(i % 2 ? 'O' : 'Y', B(`${a},${g(a) + 14}! ${a + 12},${g(a) - 6} ${m},${g(m) - 20} ${b - 12},${g(b) - 6} ${b},${g(b) + 14}! ${b * .62},1140 ${b * .25},1210! ${a * .25},1210! ${a * .62},1140`), 5) }) })
    ink(O('-404,988 -300,1022 -150,1040 0,1046 150,1040 300,1022 404,988'), 5); for (const f of [0, 1]) { const o = O('-226,900 -310,906 -390,950 -412,1012 -370,1084 -270,1146 -170,1180 -104,1196'); ink(f ? F(o) : o, 7) }
    for (const [x, y] of [[-300, 970], [-156, 1000], [0, 1008], [156, 1000], [300, 970]]) ink(E(x, y, 24, 20), 5); for (const [x, y] of [[-230, 988], [-78, 1006], [78, 1006], [230, 988]]) ink(P([[x, y - 18], [x + 17, y], [x, y + 18], [x - 17, y]]), 5)
    for (const t of ['0,760 0,926', '-46,764 -84,830 -96,922', '46,764 84,830 96,922']) ink(O(t), 5); each(9, i => { const x = -184 + i * 46; dot(x, 948 - (x / 210) ** 2 * 32, 7) })
    ink(O('-236,1304 -120,1334 0,1342 120,1334 236,1304'), 5); for (const t of ['-40,1212 -60,1262 -110,1324', '0,1214 0,1340', '40,1212 60,1262 110,1324']) ink(O(t), 5); 
  })
}),
scene('treasurecove', 'Treasure Cove', () => {
  bg('K', 4); pen(4, () => { r('Y', E(735, 196, 96)); puff(1420, 230, 330, 86, 1, 'S'); land('U', '-10,560 750,554 1510,560') })
  // the ship, far out at sea
  at('ship', 1376, 576, .62, 0, () => { pen(4, () => { r('B', B('-150,-104! -96,-100 -90,-64! 60,-56 130,-84! 176,-108! 132,-20 80,6! -90,6! -134,-30')); r('S', B('-58,-318! 0,-308 58,-318! 50,-260 62,-216! 0,-206 -62,-216! -50,-260')); r('S', B('-94,-196! 0,-184 94,-196! 82,-142 98,-90! 0,-80 -98,-90! -82,-142')); r('R', B('4,-388! 70,-372 4,-348!')) }); ink(L('0,-390 0,-318'), 6); ink(L('0,-206 0,-190'), 6); ink(L('0,-80 0,-62'), 6); ink(O('-120,-34 0,-24 130,-46'), 4) })
  ripple2C(1180, 604, 40); ripple2C(1340, 640, 34); ripple2C(330, 604, 36); ripple2C(1470, 620, 24)
  land('Y', '-10,760 200,700 500,680 900,690 1200,664 1510,720', 1510, 5)
  // palm: its foot stands in the dune in front
  bold(() => {
    r('B', B('86,1010! 130,880 158,750 170,600 150,430 120,330! 186,320! 224,430 242,600 238,750 256,880 296,1010!'))
    const fr = (t, w, c) => { r(c, LOCK(t, w, .4, .3)); rib(t) }
    fr('150,330 60,260 -20,270 -80,340', 48, 'M'); fr('150,320 90,190 10,120 -70,120', 50, 'G'); fr('156,320 200,170 180,70 120,-20', 48, 'M'); fr('160,325 290,180 400,170 480,230', 52, 'G'); fr('160,330 300,290 390,340 430,440', 50, 'M'); fr('150,330 80,360 40,440 40,540', 44, 'G')
    r('O', E(140, 366, 36)); r('O', E(200, 372, 36))
  }, 4)
  for (const [x, y, w] of [[176, 446, 36], [184, 520, 38], [186, 596, 38], [184, 672, 40], [180, 748, 42], [178, 824, 46], [182, 892, 54]]) ink(O(`${x - w * .5},${y - 4} ${x},${y + 10} ${x + w * .7},${y - 2}`), 5)
  bold(() => land('S', '-10,950 90,922 190,912 300,940 420,1000 760,1040 1180,1010 1330,990 1510,1010', 1510, 5), 0)
  wisps(84, 940, 1.3); wisps(318, 962, 1.2); wisps(50, 962, .9)
  // the chest: lid, lining, treasure, box
  bold(() => {
    r('B', B('420,740! 410,560 450,440 540,390! 1080,390! 1170,440 1210,560 1200,740!'))
    r('R', B('470,740! 464,580 496,470 556,430! 1064,430! 1124,470 1156,580 1150,740!'))
  }, 6)
  for (const t of ['1060,470 1078,500 1086,536', '980,456 1000,490 1006,526', '620,456 604,480 596,500']) ink(O(t), 5); for (const [x, y] of [[560, 410], [700, 410], [870, 410], [960, 410], [474, 468], [442, 560], [440, 660], [1180, 660]]) dot(x, y, 7)
  // the treasure: coins heaped over each other, a crown on top, goblet, cut gems
  bold(() => r('Y', B('440,800! 450,740 510,690 580,650 660,600 740,570 840,570 930,600 1010,650 1090,690 1150,740 1180,800!')), 3)
  bold(() => {
    r('O', B('664,590! 640,440! 710,520 786,400! 862,520 932,440! 908,590! 786,612')); r('R', B('660,560! 786,586 912,560! 910,604! 786,632 662,604!'))
    at('goblet', 554, 690, 1, -7, () => { r('O', B('-13,-70! 13,-70! 14,-36 46,-10! 40,6 0,12 -40,6 -46,-10! -14,-36')); r('O', B('-60,-176! 60,-176! 58,-120 34,-80 0,-66 -34,-80 -58,-120')); r('R', E(0, -176, 60, 18)) })
  }, 4); dot(640, 428, 13); dot(786, 386, 15); dot(932, 428, 13); for (const x of [710, 786, 862]) ink(E(x, x === 786 ? 608 : 596, 12), 4); ink(B('786,480! 804,510 786,542! 768,510'), 5); ink(O('504,592 552,604 604,578'), 5)
  bold(() => { r('M', P('960,600 1004,556 1076,556 1116,600 1040,690')) }, 3); ink(L('984,600 1092,600'), 5); ink(O('1018,602! 1040,672! 1062,602!'), 5)
  for (const [x, y, a, b, t] of [[640, 660, 50, 31, -8], [750, 664, 50, 30, 4], [866, 660, 52, 32, 10], [606, 730, 52, 32, -6], [976, 700, 52, 31, 10], [1084, 716, 52, 32, 22], [832, 716, 52, 32, 6], [488, 752, 46, 30, -18], [906, 742, 52, 31, 4]]) coinC(x, y, a, b, t, 10)
  const box = B('400,790! 1220,790! 1190,1190! 430,1190!')
  bold(() => { r('B', box); r('O', B('376,770! 1244,770! 1240,836! 380,836!')) }, 6)
  within(box, () => { for (const [y, a, b] of [[950, 380, 1250], [1070, 380, 1250]]) ink(L([[a, y], [b, y]]), 6); r('O', P('520,836 616,836 624,1200 536,1200')); r('O', P('1004,836 1100,836 1084,1200 996,1200')) }); ink(box, 6); ink(L('380,836 1240,836'), 6)
  dot(574, 1140, 8); for (const y of [870, 960, 1060]) dot(1046, y, 8); for (const x of [420, 484, 930, 1046, 1130, 1204]) dot(x, 803, 7)
  bold(() => r('Y', B('734,800! 886,800! 890,900 860,960 810,980 760,960 730,900')), 3); ink([...E(810, 878, 17), ...P('800,886 820,886 828,930 792,930')], 3, true)
  for (const t of ['660,1010 720,1004 780,1012', '880,1022 930,1016 970,1024', '660,1130 740,1122 800,1132', '900,1136 960,1130', '452,900 490,896', '458,1012 508,1006', '1120,1016 1174,1008', '1122,900 1180,894', '470,1130 512,1124', '1110,1134 1160,1128', '910,900 970,892']) ink(O(t), 4)
  // a necklace of large beads, drawn out of the heap and over the rim
  { const w = way('526,742 530,810 552,876 612,916 672,876 694,810 698,742'); bold(() => { ink(L('612,906 612,944'), 6); each(14, i => { const [x, y] = w.at(i / 13); r(i % 2 ? 'P' : 'S', E(x, y, 20), 5) }) }, 1.5); bold(() => r('M', B('612,930! 646,966 644,1006 612,1026 580,1006 578,966')), 2); ink(O('596,972 594,990 604,1004'), 4) }
  // parrot on the lid
  at('parrot', 1088, 254, 1.05, 0, () => {
    bold(() => { r('U', B('60,110! 116,190 150,290 150,390! 122,366 108,346! 96,380 72,400! 70,300 40,200 6,130!')) }, 5); ink(O('70,170 104,250 110,336'), 5)
    bold(() => { footC('B', -48, 142, .9, 6); footC('B', 34, 152, .9, -4) }, 1.5)
    bold(() => r('R', B('-88,-116 -78,-168 -26,-194 34,-176 66,-122 86,-50 94,30 74,96 24,130 -34,120 -68,64 -78,-6 -84,-66')), 5)
    r('S', B('-86,-120! -60,-160 -14,-146 0,-106 -18,-66 -76,-62!')); spark(-44, -112, 14, 16); for (const t of ['-66,-80 -52,-76 -36,-80', '-56,-68 -46,-66 -34,-70']) ink(O(t), 4)
    bold(() => { r('B', B('-88,-66! -104,-46 -90,-26 -64,-30 -58,-60!')); r('O', B('-82,-142! -122,-146 -152,-112 -152,-52! -134,-74 -110,-80 -66,-62! -60,-100')) }, 3); ink(O('-112,-122 -104,-128 -96,-122'), 5)
    const wing = B('4,-76! 62,-84 108,-20 124,80 116,214! 78,190 34,120 4,40 -8,-20')
    bold(() => r('G', wing), 4); within(wing, () => { r('U', B('-40,96! -4,60 20,100! 40,66 66,98! 84,60 112,84! 124,50 160,60! 160,260! -40,260!')); r('Y', B('-40,30! -14,4 10,38! 28,4 52,34! 68,0 92,24! 108,-6 150,0! 160,60! 124,50 112,84! 84,60 66,98! 40,66 20,100! -4,60 -40,96!')); for (const t of ['44,104 60,150 84,180', '84,92 96,140 106,190', '20,-40 32,-26 46,-38', '58,-44 70,-30 86,-42']) ink(O(t), 5) }); ink(wing, 6)
    ink(O('-52,0 -38,12 -24,2'), 4); ink(O('-50,46 -36,58 -22,48'), 4); ink(O('-26,86 -10,98 4,90'), 4)
  })
  // spade, its blade deep in the front dune
  at('spade', 1372, 1050, 1, 9, () => { bold(() => { r('B', RR(-17, -330, 34, 400, 10)); r('B', RR(-62, -372, 124, 46, 16)); r('E', B('-74,60! 74,60! 80,190 40,260 0,300! -40,260 -80,190')) }, 3); ink(O('0,90 0,200'), 5) })
  // the map leans on the chest, one corner folded over
  bold(() => { r('S', B('240,1040! 372,1062 480,1040 602,1068! 584,1150 606,1262! 512,1346! 380,1372 232,1354! 256,1246 218,1146!')); r('O', B('606,1262! 566,1256 528,1250 500,1234! 508,1270 512,1310 512,1346!')) }, 4)
  r('G', B('300,1160 340,1110 410,1118 470,1094 536,1112 548,1162 530,1206 480,1232 440,1270 360,1300 304,1280 284,1220'), 5)
  { const w = way('330,1256 352,1214 400,1230 440,1220 462,1186'); each(6, i => { const [x, y] = w.at(i / 6), [u, v] = w.at((i + .5) / 6); ink(L([[x, y], [u, v]]), 7) }) } ink(L('474,1128 514,1168'), 11); ink(L('514,1128 474,1168'), 11); ink(O('322,1186! 350,1144! 378,1180!'), 5); ink(O('366,1160! 392,1134! 420,1176!'), 5); for (const t of ['270,1332 290,1322 310,1332', '400,1330 420,1320 440,1330', '262,1092 282,1082 302,1092']) ink(O(t), 4)
  // a stack of coins and those that rolled away
  bold(() => { for (const [x, y] of [[1100, 1262], [1108, 1230], [1096, 1198], [1104, 1166]]) coinC(x, y, 62, 27, 0, 30) }, 3)
  for (const [x, y, a, b, t] of [[760, 1238, 58, 28, -6], [900, 1232, 58, 28, 6], [830, 1282, 60, 30, 0], [970, 1300, 60, 30, -8], [720, 1322, 58, 29, 8], [880, 1352, 60, 30, 4]]) bold(() => coinC(x, y, a, b, t, 14), 2)
  // shell and starfish on the sand
  at('shell', 590, 1432, 1, -14, () => { bold(() => { r('P', B('-34,34! -40,58! 40,58! 34,34!')); r('P', B('0,46! -40,34 -74,8 -84,-30 -62,-66 -44,-62 -30,-84 -8,-76 8,-88 26,-76 44,-80 58,-58 76,-52 84,-20 70,14 38,36')) }, 3); for (const t of ['-14,28 -56,-34', '-6,22 -24,-50', '3,20 8,-54', '11,24 40,-44', '18,32 60,-20']) ink(L(t), 4) })
  bold(() => r('O', B(STARC(1050, 1408, 80, 32, -78))), 3); each(5, i => { for (const q of [24, 44, 62]) { const [x, y] = pol(1050, 1408, q, -78 + i * 72); dot(x, y, 4.5) } })
  r('Y', [['M', 1196, 1520], ...O('1196,1520 1230,1390 1320,1290 1420,1270 1520,1310').slice(1), ['L', 1520, 1520], ['Z']], 6); ink(O('1330,1390 1380,1372 1430,1380'), 4); ink(O('1290,1460 1340,1446'), 4)
  for (const [x, y] of [[60, 1080], [150, 1040], [110, 1210], [60, 1340], [160, 1420], [330, 1440], [440, 1420], [780, 1450], [900, 1440], [1250, 1080], [260, 1480]]) dot(x, y, 5)
}),
scene('knight', 'The Sleepy Knight', () => {
  bg('E', 5); chips([[60, 700, 70], [150, 750, 74], [330, 90, 80], [420, 140, 70], [350, 210, 60], [1100, 80, 80], [1010, 130, 70], [1130, 200, 60], [1450, 640, 60], [1330, 90, 70], [560, 70, 60]], 40)
  // the floor
  r('S', Q(-10, 1210, 1520, 300)); for (const y of [1300, 1400]) ink(L([[-10, y], [1510, y]]), 4); for (const [x, y] of [[1290, 1210], [1440, 1300], [1330, 1400], [180, 1400]]) ink(L([[x, y], [x, y + 95]]), 4)
  // window with the moon
  at('window', 8, -14, [.88, .9], 0, () => {
  bold(() => { r('S', ARCH(26, 140, 210, 420)); r('S', RR(8, 544, 246, 42, 10)) }, 3); const pan = ARCH(58, 176, 146, 368); r('U', pan); within(pan, () => { r('Y', [['M', 158, 256], ['C', 84, 246, 58, 324, 96, 372], ['C', 122, 400, 166, 390, 180, 356], ['C', 134, 366, 118, 300, 158, 256], ['Z']]); land('M', '40,480 100,450 160,480 220,440', 600) }); ink(pan, 6); ink(L('58,420 204,420'), 7); ink(L('131,420 131,544'), 7); ink(STAR(166, 310, 15), 4) })
  // his shield on the wall
  at('shield', 1376, 280, .68, 3, () => { const s = B('-130,-150! 0,-176 130,-150! 136,20 90,130 0,206! -90,130 -136,20'), s2 = B('-84,-106! 0,-124 84,-106! 88,14 58,94 0,142! -58,94 -88,14'); bold(() => r('Y', s), 5); r('R', s2); within(s2, () => { r('Y', P('-140,30 0,-60 140,30 140,110 0,20 -140,110')) }); ink(s2, 6) })
  // the bed: a carved headboard between two posts
  bold(() => r('B', B('330,900! 330,440! 400,430 460,360 540,346 610,342 664,250 750,236 836,250 890,342 960,346 1040,360 1100,430 1170,440! 1170,900!')), 5); ink(O('372,900 372,482! 430,462 482,410 556,392 636,384 694,296 750,284 806,296 864,384 944,392 1018,410 1070,462 1128,482! 1128,900'), 6)
  bold(() => { for (const x of [300, 1200]) { r('B', RR(x - 36, 450, 72, 980, 8)); r('Y', RR(x - 50, 414, 100, 44, 14)); r('Y', E(x, 366, 46)) } }, 5)
  // pillow
  bold(() => r('S', B('366,650! 460,616 600,606 750,602 900,606 1040,616 1134,650! 1112,740 1120,820 1136,930! 750,960 364,930! 380,820 388,740')), 5); for (const t of ['390,672 430,694 452,740', '1110,672 1070,694 1050,740']) ink(O(t), 5)
  // head in its helmet, a little to one side
  at('helm', 700, 706, 1.02, -8, () => {
    bold(() => { r('R', LOCK('-8,-236 -60,-340 -170,-366 -260,-300 -280,-196', 54, .45, .4)); r('Y', LOCK('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', 42, .45, .4)) }, 4); comb('-8,-236 -60,-340 -170,-366 -260,-300 -280,-196', 54, [-.3, .3], .1, .8, 5, .45, .4); within(LOCK('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', 42, .45, .4), () => rib('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', .8, 5))
    bold(() => r('E', B('-168,60! -172,-80 -130,-190 0,-250 130,-190 172,-80 168,60! 150,150 80,210 0,220 -80,210 -150,150')), 5)
    r('P', B('-116,-60! 116,-60! 122,40 90,130 0,170 -90,130 -122,40'))
    visage(0, 14, 1.06, 0, { shut: true, lash: false, brow: -40 }); r('B', B('0,70! 40,52 88,70 124,110! 70,120 30,110 0,94! -30,110 -70,120 -124,110! -88,70 -40,52')); ink(O('30,80 60,86 84,98'), 4); ink(O('-30,80 -60,86 -84,98'), 4)
    bold(() => r('Y', B('-182,-66! -190,-126 -140,-162 0,-190 140,-162 190,-126 182,-66! 100,-94 0,-102 -100,-94')), 3); for (const x of [-96, -48, 0, 48, 96]) ink(L([[x, -150 + Math.abs(x) * .08], [x, -122 + Math.abs(x) * .08]]), 8); dot(-156, -86, 9); dot(156, -86, 9); ink(O('0,-246 0,-200'), 5) })
  // his teddy bear under the same blanket
  at('toy', 1000, 786, 1.06, 10, () => { bold(() => { for (const f of [-1, 1]) r('B', E(f * 86, -92, 46)); r('B', B('0,-104 70,-84 102,-20 92,50 60,140 -60,140 -92,50 -102,-20 -70,-84')) }, 5); for (const f of [-1, 1]) { spark(f * 42, -30, 12, 14) }
    r('S', E(0, 22, 56, 44)); ink(B('-20,-6! 0,-12 20,-6! 14,10 0,18 -14,10'), 2, true); ink(O('0,16 0,32'), 5); ink(O('-24,34 -10,44 0,32 10,44 24,34'), 5); ink(O('0,-100 -3,-74 0,-50'), 4); for (const y of [-88, -74, -60]) ink(L([[-9, y], [7, y]]), 4) })
  // the mattress and the end of the bed
  bold(() => r('S', B('330,1200! 1170,1200! 1170,1400! 330,1400!')), 5)
  // the quilt: over his belly, then in two long ridges over his legs, up over the knees and up again over his toes
  const ridge = (u, w) => Math.exp(-(((u - .335) / w) ** 2)) + Math.exp(-(((u - .665) / w) ** 2)), q = (u, v) => { const w = 850 + 190 * v, t = u - .5, h = Math.cos(t * Math.PI), z = Math.max(0, Math.min(1, v)); return [750 + t * w, 890 + v * 430 - h * (34 + 50 * Math.sin(v * Math.PI * .8) * (1 - z * .6)) + (1 - h) * 34 - ridge(u, .1) * (44 * Math.exp(-(((v - .46) / .16) ** 2)) + 124 * Math.min(1, z / .93) ** 4)] }
  // his feet come out under its hem: thick socks, heels on the mattress, soles to us
  for (const f of [-1, 1]) at('foot', 750 + f * 172, 1272, [f * .94, 1.02], 5, () => { const sole = B('-46,92! -54,40 -70,-20 -74,-72 -56,-108 -14,-122 32,-112 60,-80 66,-32 52,30 48,92! 28,112 0,118 -28,112'); bold(() => r('R', sole), 5); within(sole, () => { r('Y', B('-90,-50! -30,-66 30,-62 90,-42! 90,-180! -90,-180!')); r('Y', B('-80,62! -30,46 30,46 80,62! 80,180! -80,180!')) }); ink(sole, 6); for (const y of [-26, -2, 22]) ink(O([[-30, y], [0, y + 7], [28, y]]), 5) })
  bold(() => r('B', RR(262, 1396, 976, 56, 10)), 5); ink(O('420,1424 560,1418 700,1426'), 4); ink(O('860,1422 980,1428 1080,1420'), 4)
  const quilt = warpB(RR(0, 0, 1, 1, .03), q, 40)
  bold(() => r('U', quilt), 6)
  within(quilt, () => { const cs = ['R', 'Y', 'M', 'L', 'S', 'U']; each(3, j => each(6, i => r(cs[(i * 5 + j * 2) % 6], warpB(Q(i / 6, .155 + j * .252, 1 / 6, .252), q, 12))))
    each(3, j => each(6, i => { const v = .155 + (j + .5) * .252, [x0, y0] = q((i + .5) / 6, v), [xa, ya] = q((i + .35) / 6, v), [x1, y1] = q((i + .65) / 6, v), k = i === 4 && j === 2 ? 3 : (i + j * 2) % 4, edge = i % 3 === 1; at('patch', x0 + (edge ? (i === 1 ? -8 : 8) : 0), y0 + (edge ? -5 : j ? 0 : 4), edge && k ? .76 : .9, Math.atan2(y1 - ya, x1 - xa) * 57.3, () => {
      if (k === 0) r(cs[(i * 5 + j * 2 + 1) % 6], STAR(0, 3, 38, 5, .5)); if (k === 1) for (const [x, y] of [[-34, -20], [34, -20], [0, 0], [-34, 22], [34, 22]]) ink(E(x, y, 9), 5)
      if (k === 2) r(cs[(i * 5 + j * 2 + 3) % 6], B('0,-16! 14,-32 34,-28 36,-4 0,34! -36,-4 -34,-28 -14,-32')); if (k === 3) for (const x of [-36, 0, 36]) ink(L([[x, -26], [x, 26]]), 5) }) }))
    r('O', warpB(Q(-.02, .91, 1.04, .2), q, 60)) }); ink(quilt, 6)
  // the sheet, turned over the edge and drawn up to his chin
  const sheet = [...warpB(L([[-.015, -.04], [1.015, -.04]]), q, 40), ...warpB(L([[1.015, .15], [-.015, .15]]), q, 40).map(([o, ...v]) => ['L', ...v]), ['Z']]; bold(() => r('S', sheet), 5); ink(warpB(L([[-.01, .11], [1.01, .11]]), q, 40), 4)
  each(15, i => { const [x, y] = q(.045 + i * .065, .04); if (i % 2) ink(E(x, y, 9), 5); else ink(P([[x, y - 17], [x + 15, y], [x, y + 17], [x - 15, y]]), 5) })
  // night table: candle and a book of tales
  bold(() => { r('B', Q(34, 900, 160, 470)); r('B', RR(14, 868, 200, 40, 8)) }, 5); ink(RR(58, 940, 112, 120, 8), 6); r('Y', E(114, 1000, 13)); ink(RR(58, 1090, 112, 230, 8), 6)
  bold(() => { r('R', Q(30, 822, 160, 46)); r('S', Q(80, 700, 64, 102)); r('Y', B('52,800! 172,800! 160,822! 64,822!')); r('O', B('112,584! 140,636 136,676 112,686 88,676 84,636')) }, 4); ink(L('112,660 112,700'), 6); ink(L('60,846 170,846'), 4); ink(O('80,720 92,752 104,724 122,744 144,720'), 5)
  // his sword leans on the wall
  at('sword', 1340, 1002, .98, -11, () => { bold(() => { r('B', Q(-30, -280, 60, 110)); r('S', P('-34,-160 34,-160 34,370 0,430 -34,370')); r('Y', RR(-90, -190, 180, 42, 18)); r('Y', E(0, -310, 42)) }, 5); ink(L('0,-140 0,360'), 5); for (const y of [-240, -214]) ink(L([[-30, y + 8], [30, y - 8]]), 5) })
}),
scene('rapunzel', 'Tower of the Long Braid', () => {
  bg('K', 4)
  pen(4, () => { r('O', E(190, 200, 110)); puff(1350, 300, 330, 110, 0, 'S'); puff(150, 520, 340, 100, 1, 'S'); land('M', '-10,1010 200,900 420,980 960,960 1240,860 1510,960'); land('G', '-10,1160 300,1090 1100,1120 1510,1080')
    for (const [x, y, q] of [[1350, 930, 130], [160, 1000, 100], [1180, 1020, 74]]) { r('B', B(`${x - 22},1270! ${x - 14},1150 ${x - 26},${y + 50}! ${x + 26},${y + 50}! ${x + 16},1150 ${x + 28},1270!`)); r('G', LOBES([[x, y - q * 1.3], [x + q, y - q * .4], [x + q * .9, y + q * .6], [x, y + q * .9], [x - q * .9, y + q * .6], [x - q, y - q * .4]], q * .72, .44)); leafy(x, y - q * .2, q / 100) } })
  birds(1080, 110, .8, 3)
  land('M', '-10,1280 300,1240 1100,1240 1510,1290', 1510, 5)
  // a plain square keep, seen a little from the right: battlements, two walls, corner stones
  ink(L('508,40 508,260'), 9); bold(() => r('R', B('512,46! 570,70 640,48 706,66! 670,92 700,124! 640,112 570,136 512,116!')), 3)
  const edge = (x0, x1) => y => x0 + (x1 - x0) * (y - 300) / 1070, eL = edge(458, 436), eC = edge(922, 944)
  bold(() => {
    r('E', P('922,300 1012,318 1036,1332 944,1370')); r('S', P('458,300 922,300 944,1370 436,1370'))
    r('E', P('938,150 968,156 968,232 994,237 994,162 1028,169 1028,352 938,334')); r('S', P([[440, 334], ...[0, 1, 2, 3].flatMap(i => [[440 + i * 136, i ? 226 : 150], [440 + i * 136, 150], [530 + i * 136, 150], [530 + i * 136, i < 3 ? 226 : 150]]), [938, 334]]))
  }, 6)
  ink(L('440,290 938,290 1028,308'), 5); each(4, i => ink(L([[440 + i * 136, 182], [530 + i * 136, 182]]), 5)); ink(L('994,192 1028,199'), 4); ink(L('938,182 968,188'), 4)
  each(18, i => { const y = 336 + i * 57, h = 57, w = i % 2 ? 46 : 80; for (const [e, f] of [[eL, 1], [eC, -1]]) ink(L([[e(y), y], [e(y) + w * f, y], [e(y + h) + w * f, y + h], [e(y + h), y + h]]), 4.5) })
  // a string course round the keep, stones in the walls
  bold(() => { r('E', P('440,862 934,862 936,902 438,902')); r('S', P('934,862 1022,866 1023,908 936,902')) }, 3)
  chips([[600, 350, 60], [660, 380, 50], [790, 360, 58], [590, 948, 58], [830, 950, 50], [590, 1290, 60], [650, 1322, 56], [580, 1200, 48], [650, 1234, 44]], 27)
  for (const [x, y] of [[960, 380], [986, 416], [958, 540], [986, 580], [956, 820], [954, 960], [986, 1000], [962, 1130], [990, 1170], [956, 1290], [990, 1330]]) ink(P([[x, y], [x + 34, y + 3], [x + 34, y + 28], [x, y + 25]]), 4)
  ink(B('974,660! 976,634 986,620 996,638 998,664! 998,750! 974,746!'), 6)
  r('U', ARCH(596, 1012, 56, 110, .95), 6); ink(ARCH(580, 992, 88, 132, .95), 5); ink(L('570,1126 678,1126'), 8)
  // the open window: arch stones, a curtain and a lantern in the dark, two shutters folded back against the wall
  const arch = ARCH(552, 436, 276, 306, .92), hole = ARCH(592, 478, 196, 264, .92)
  for (const f of [0, 1]) { const sh = q => f ? F(q, 690) : q, leafS = sh(B('462,742! 462,560! 470,500 500,462 548,446! 548,742!'))
    bold(() => r('O', leafS), 4); within(leafS, () => { for (const x of [491, 520]) ink(sh(L([[x, 430], [x, 760]])), 4.5); r('R', sh(Q(450, 556, 110, 32)), 5); r('R', sh(Q(450, 676, 110, 32)), 5) }); ink(leafS, 6); for (const y of [572, 692]) dot(f ? 846 : 534, y, 6) }
  bold(() => r('E', arch), 4); each(9, i => { const a = (180 + i * 22.5) * Math.PI / 180; ink(L([[690 + 96 * Math.cos(a), 576 + 96 * Math.sin(a) * .98], [690 + 144 * Math.cos(a), 576 + 144 * Math.sin(a) * .98]]), 5) }); for (const y of [630, 690]) { ink(L([[554, y], [592, y]]), 5); ink(L([[788, y], [826, y]]), 5) }
  r('U', hole)
  ink(ARCH(592, 478, 196, 254, .92).slice(0, -1), 7)
  bold(() => { for (const x of [530, 640, 846]) r('E', B(`${x - 32},786! ${x + 32},786! ${x + 30},826 ${x},862 ${x - 30},826`)) }, 4); bold(() => r('O', RR(484, 736, 412, 56, 12)), 4)
  // bow and brush of the braid; the braid comes out of the dark, over the sill and down the wall
  const w = u => 54 - u * 12
  bold(() => r('B', LOCK('1130,1396 1220,1360 1290,1400 1370,1380', 42, .4, .6)), 4); comb('1130,1396 1220,1360 1290,1400 1370,1380', 42, [-.3, .3], .3, .8, 4, .4, .6)
  const free = [['M', -10, 737], ...ARCH(592, 478, 196, 259, .92).slice(0, -1).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['L', 1510, 737], ['L', 1510, 1520], ['L', -10, 1520], ['Z']]
  within(free, () => braidSA('820,590 776,628 726,694 724,790 758,920 730,1060 752,1200 840,1320 980,1396 1140,1396', w, 18, 'B', 'O'))
  // a curtain inside, looped to the right; the braid comes out from behind it
  const curR = B('690,440! 810,440! 810,760! 744,760! 750,690 738,640 712,590 694,520')
  within(hole, () => { for (const c of [curR]) { r('Y', c); ink(c, 6) } for (const t of ['720,490 728,560 756,620', '752,500 758,570 772,640']) ink(O(t), 4.5) }); ink(ARCH(592, 478, 196, 254, .92).slice(0, -1), 7)
  // a pot of flowers on the sill
  bold(() => { r('G', LOBES('530,690 528,652 566,622 606,640 618,690', 40, .5, [])); r('R', B('534,684! 612,684! 602,738! 544,738!')) }, 2); minis('P', [[556, 654, 18], [592, 662, 17, 30]], 4)
  at('bow', 1136, 1394, 1, 8, () => { bold(() => { r('R', B('-6,-10! -40,-60 -30,-120 20,-124 46,-80 10,-14!')); r('R', B('-6,10! -48,26 -62,66 -24,84 22,62 12,12!')); r('R', E(2, 0, 24, 30)) }, 4); ink(O('4,-34 6,-64 0,-90'), 4); ink(O('-4,30 -14,46 -28,60'), 4) })
  bold(() => r('G', LOBES('80,1420 90,1290 150,1190 270,1150 380,1190 450,1290 520,1360 540,1440 470,1510 300,1520 150,1510', 100, .46)), 4)
  for (const [x, y, a, c] of [[356, 1290, -40, 'M'], [160, 1470, 150, 'M'], [470, 1350, -40, 'M'], [190, 1260, 200, 'M']]) leaf(x, y, a, 100, 58, c, true)
  roseSA(270, 1246, 84, 'P', 'R', 30); roseSA(204, 1400, 92, 'R', 'O', 10); roseSA(394, 1424, 98, 'R', 'O', 50)
  birdSA(1040, 1340, .78, 'U', 'O', -1)
  bold(() => { grass(30, 1520, 160, 4, 'G'); grass(1470, 1520, 170, 4, 'G') }, 1); bold(() => { bloom('U', 660, 1474, 72, 6, .92, 10, 'O'); bloom('U', 1330, 1480, 70, 6, .92, 0, 'O') }, 1); wisps(820, 1480, .9); wisps(1060, 1494, .9); wisps(1270, 1310, .8); wisps(780, 1420, .7)
}),
scene('beanstalk', 'Beanstalk to the Clouds', () => {
  bg('K', 4)
  pen(4, () => { r('Y', E(200, 190, 110)); land('M', '-10,1090 260,1000 560,1070 1000,990 1510,1080'); land('G', '-10,1250 400,1180 900,1230 1510,1170') })
  for (const t of ['80,1130 160,1100 260,1120', '1020,1090 1130,1060 1250,1080', '1240,1130 1340,1120 1430,1136']) ink(O(t), 4)
  // the castle, on its own island of cloud
  const tw = (x, y, w, h, rh, c, roof) => { r(c, Q(x - w / 2, y - h, w, h)); r(roof, B(`${x - w * .72},${y - h + 6}! ${x - w * .3},${y - h - rh * .4} ${x},${y - h - rh}! ${x + w * .3},${y - h - rh * .4} ${x + w * .72},${y - h + 6}!`)); ink(ARCH(x - w * .17, y - h + 34, w * .34, w * .56), 5) }
  at('castle', 70, 14, .97, 0, () => {
  pen(5, () => { tw(1150, 330, 92, 200, 110, 'E', 'R'); r('L', Q(980, 240, 360, 140)); r('S', P('970,250 970,196 1010,196 1010,220 1050,220 1050,196 1090,196 1090,220 1130,220 1130,196 1170,196 1170,220 1210,220 1210,196 1250,196 1250,220 1290,220 1290,196 1340,196 1340,250')); tw(960, 380, 96, 210, 120, 'E', 'R'); tw(1350, 380, 100, 250, 130, 'E', 'R'); r('B', ARCH(1100, 280, 100, 110)) }); ink(L('1150,284 1150,380'), 5); chips([[940, 330, 40], [1330, 306, 40]], 22)
  })
  pen(5, () => { puff(1200, 480, 680, 150, 0, 'S', 104); puff(130, 690, 330, 100, 1); puff(1390, 740, 300, 90, 2); puff(480, 110, 260, 80, 1) }); curl(1010, 420, 26, 200); curl(1330, 420, 26, 200); curl(1180, 400, 26, 180)
  // the cottage with its garden
  pen(5, () => { r('S', B('150,1120! 420,1120! 426,1320! 144,1320!')); r('O', B('90,1140! 170,1050 220,960! 370,960! 420,1050 486,1140! 380,1120 280,1130 190,1120')); r('R', ARCH(250, 1200, 76, 120)); r('Y', RR(172, 1184, 56, 60, 4)); r('Y', RR(350, 1184, 56, 60, 4)) }); ink(L('200,1186 200,1242'), 4); ink(L('378,1186 378,1242'), 4); dot(312, 1262, 5); for (const t of ['220,990 200,1040', '260,980 250,1040', '300,980 300,1050', '340,984 350,1040', '370,1000 400,1060', '160,1090 150,1110', '420,1090 440,1114']) ink(O(t), 5)
  for (const y of [1370, 1430]) each(y > 1400 ? 3 : 5, i => { const x = 60 + i * 78 + (y > 1400 ? 20 : 0); ink([...O(`${x - 20},${y - 14} ${x - 8},${y - 26} ${x},${y}`), ...O(`${x + 20},${y - 16} ${x + 8},${y - 26} ${x},${y}`), ...O(`${x},${y - 36} ${x},${y}`)], 5) }); ink(O('20,1378 210,1383 420,1377'), 5); ink(O('30,1440 150,1444 280,1440'), 5)
  // the stalk: a thick stem and a second one that winds round it
  const main = '800,1580 740,1420 800,1240 910,1060 900,880 800,720 740,560 790,400 880,240 860,80 790,-80', mw = [130, 118, 104, 96, 90, 84, 78, 72, 66, 58, 50], C = way(main), W = u => { const f = Math.max(0, Math.min(9.999, u * 10)), j = Math.floor(f); return mw[j] + (mw[j + 1] - mw[j]) * (f - j) }
  const th = u => u * Math.PI * 7 + .6, pos = u => { const [x, y, dx, dy] = C.at(Math.max(0, Math.min(1, u))), o = Math.cos(th(u)) * W(u) * 1.52; return [x - dy * o, y + dx * o] }, half = u => 40 - 16 * u
  const side = (u, s) => { const a = pos(u - .004), b = pos(u + .004), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = pos(u), h = half(u) * s; return [p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h] }, run = (a, b, s) => Array.from({ length: 25 }, (_, i) => side(a + (b - a) * i / 24, s)), strip = (a, b) => [...O(run(a, b, 1)), ['L', ...side(b, -1)], ...O(run(b, a, -1)).slice(1), ['Z']]
  // full to us: heart-shaped, the blade a little wavy; [x, y] is where the stalk joins, l its length, f mirrors it
  const vein = (l, list) => { for (const [u, a, b, c, d] of list) ink(O(`${l * u},${a} ${l * (u + .1)},${b} ${l * c},${d}`), 4) }
  const heart = (x, y, a, l, f = 1, c = 'M') => at('heart', x, y, [l / 300, f * l / 300], a, () => { bold(() => r(c, B('0,0! -34,-36 -30,-92 24,-124 100,-118 176,-76 240,-28 320,6! 236,40 170,86 96,122 26,118 -26,80 -30,30')), 6)
    ink(O('6,2 90,-8 180,-4 270,4'), 6); for (const t of ['20,-4 24,-44 56,-90', '80,-10 104,-50 140,-78', '140,-8 164,-30 196,-44', '24,8 34,50 66,88', '84,2 110,40 142,72', '146,2 172,24 200,42']) ink(O(t), 4) })
  // a leaf whose tip bends down to its point
  const bent = (x, y, a, l, f = 1) => at('bent', x, y, [l / 300, f * l / 300], a, () => { bold(() => r('G', B('0,0! -34,-34 -26,-86 26,-112 104,-106 190,-78 262,-24 312,70! 246,58 186,84 110,104 30,92 -20,46')), 6)
    ink(O('6,2 90,-8 180,0 246,24 290,54'), 6); for (const t of ['22,-4 30,-44 60,-80', '86,-10 108,-46 146,-70', '154,-6 180,-30 210,-42', '26,6 38,42 66,72', '90,0 108,34 136,62', '160,6 178,30 200,48']) ink(O(t), 4) })
  // a leaf seen from its edge, one half folded up behind the midrib
  const fold = (x, y, a, l, w) => at('fold', x, y, 1, a, () => { bold(() => { r('G', B(`0,0! ${l * .14},${-w * .3} ${l * .42},${-w * .5} ${l * .74},${-w * .36} ${l},${w * .12}! ${l * .7},${-w * .06} ${l * .35},${-w * .1}`)); r('M', B(`0,0! ${l * .35},${-w * .1} ${l * .7},${-w * .06} ${l},${w * .12}! ${l * .78},${w * .4} ${l * .46},${w * .56} ${l * .14},${w * .34}`)) }, 6); for (const u of [.18, .34, .5, .66]) ink(O(`${l * u},${-w * .07} ${l * (u + .05)},${w * .1} ${l * (u + .13)},${w * (.36 - u * .16)}`), 4); for (const u of [.3, .46, .62]) ink(O(`${l * u},${-w * .12} ${l * (u + .08)},${-w * .32}`), 4) })
  // a ripe pod, split open on its peas
  const pod = (x, y, k, a) => at('pod', x, y, k, a, () => { bold(() => { r('G', B('-22,-6! -64,70 -84,180 -70,300 -20,400 36,450! 60,380 78,290 76,170 50,70 22,-6!')); r('M', B('0,26! -34,100 -44,190 -32,300 6,390 34,430! 46,350 48,260 42,160 26,80')) }, 6); for (const [px, py, q] of [[0, 112, 25], [-2, 196, 34], [6, 290, 33], [20, 368, 23]]) r('Y', E(px, py, q, q * 1.3)); ink(O('-58,120 -66,190 -58,270'), 4); bold(() => r('G', B('0,14! -40,30 -64,10! -40,-10 -14,-26! 14,-26! 40,-10 64,10! 40,30')), 4) })
  const stem = (t, w) => openTube('M', t, w, 11)
  stem('900,980 1030,920 1120,946', [15, 13, 11]); stem('780,920 660,880 600,836', [15, 13, 11]); stem('740,600 620,590 560,500', [14, 12, 10]); stem('820,650 960,630 1020,676', [14, 12, 10]); stem('860,220 740,230 640,290', [14, 12, 10]); stem('880,1170 1040,1080 1220,1070 1290,1116', [16, 14, 12, 11])
  bent(1112, 946, 2, 300); fold(612, 838, 188, 330, 220); heart(648, 288, -164, 250)
  heart(566, 502, 176, 300, -1); heart(1016, 672, -8, 330); pod(1290, 1106, [1.2, .74], -6)
  // the earth it broke out of
  bold(() => r('B', B('214,1530! 270,1470 380,1424 560,1394 800,1384 1050,1390 1210,1412 1310,1460 1360,1530!')), 3)
  stem('830,430 900,404 956,424', [13, 11, 10]); heart(950, 424, 8, 176, 1)
  const rim = (u, s, more = 0) => { const [x, y, dx, dy] = C.at(u), w = (W(u) + more) * s; return [x - dy * w, y + dx * w] }, U0 = .125, edge = s => Array.from({ length: 41 }, (_, i) => rim(U0 + (1 - U0) * i / 40, s)), c = q => Object.assign([...q], { corner: true })
  // stem and roots are one body: the foot spreads into five roots that taper into the ground
  const right = edge(1), left = edge(-1).reverse(), foot = '668,1290 620,1356 536,1396 440,1412 356,1456! 450,1450 540,1436 612,1424 640,1436 600,1462 540,1492! 640,1484 710,1456 752,1444 780,1462 790,1530! 850,1530! 850,1462 878,1440 920,1450 970,1478 1050,1494! 1010,1456 990,1428 1010,1414 1080,1424 1190,1450! 1110,1402 1010,1372 936,1326 '
  const base = foot.trim().split(' ').map(q => { const p = q.replace('!', '').split(',').map(Number); if (q.endsWith('!')) p.corner = true; return p }), body = B([...right.slice(5, -1), c(right.at(-1)), c(left[0]), ...left.slice(1, -3), ...base])
  bold(() => r('G', body), 6)
  for (const t of ['720,1330 640,1390 540,1420', '760,1350 720,1410 660,1450', '820,1360 812,1410 818,1470', '880,1350 910,1400 970,1440', '930,1350 1000,1386 1070,1404']) ink(O(t), 5)
  each(13, i => { const u = .17 + i * .063, w = W(u), p = (v, s) => { const q = C.at(v); return [q[0] - q[3] * s * w, q[1] + q[2] * s * w] }; ink(O([p(u, -.3 + (i % 3) * .3), p(u + .02, -.24 + (i % 3) * .3), p(u + .045, -.3 + (i % 3) * .3)]), 5) })
  // the second stem: each piece comes out from behind the first on the right, crosses it and goes behind it on the left, closed along the edge
  const poly = [...right, ...left], inside = ([x, y]) => { let n = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [e, g] = poly[j]; if (b > y !== g > y && x < (e - a) * (y - b) / (g - b) + a) n = !n } return n }, turn = k => (k * Math.PI - .6) / (Math.PI * 7)
  const until = (u, step, s) => { while (u > .02 && u < .995 && !inside(side(u, s))) u += step; return u }, near = (q, s) => { let b = 0, d = 1e9; for (let i = 0; i <= 400; i++) { const p = rim(i / 400, s), e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < d) { d = e; b = i / 400 } } return b }
  const cap = (a, b, s) => { const p = near(a, s), q = near(b, s); return Array.from({ length: 7 }, (_, i) => rim(p + (q - p) * i / 6, s)) }
  for (const k of [2, 4, 6]) { const a = turn(k), b = Math.min(.99, turn(k + 1)), a1 = until(a, -.001, 1), a2 = until(a, -.001, -1), b1 = until(b, .001, 1), b2 = until(b, .001, -1), mid = Array.from({ length: 160 }, (_, i) => a2 - .02 + (b2 - a2 + .04) * i / 159).map(u => [...pos(u), half(u)]), go = (p, q, s) => Array.from({ length: 33 }, (_, i) => side(p + (q - p) * i / 32, s)).filter(([x, y]) => mid.every(([u, v, h]) => Math.hypot(x - u, y - v) > h * .975))
    // the inner side of each bend runs over into the edge of the stem in one line
    const last = b1 < .98, one = go(a1 + .003, last ? b - .012 : b1, 1), two = go(last ? b2 - .003 : b2, a + .012, -1), end = last ? cap(one.at(-1), two[0], -1).slice(2) : [], start = cap(two.at(-1), one[0], 1).slice(2), piece = [...O([...one, ...end]), ['L', ...two[0]], ...O([...two, ...start]).slice(1), ['Z']]
    bold(() => r('M', piece), 6); for (const [p, q] of [[.1, .3], [.42, .62], [.72, .9]]) ink(O([0, .5, 1].map(v => side(a + (b - a) * (p + (q - p) * v), .25))), 4) }
  // clods and cracks where the roots go in
  bold(() => { for (const t of ['300,1478 324,1440 372,1434 402,1462 380,1490 326,1494', '1150,1460 1172,1426 1220,1430 1246,1462 1216,1484 1168,1482']) r('S', B(t.replace(/ /g, '! ') + '!'), 5) }, 1)
  for (const t of ['262,1510 286,1486 276,1466', '450,1510 470,1488 456,1468', '1100,1490 1124,1476 1116,1456', '1290,1510 1276,1484 1290,1462', '700,1500 690,1482 706,1470', '900,1500 912,1484 902,1470']) ink(L(t), 5)
  bold(() => { grass(1370, 1530, 120, 5, 'M') }, 1); wisps(1440, 1400, .8)
}),
scene('skywhale', 'Cloud Whale', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1346, 170, 118)); puff(1390, 720, 300, 90, 2, 'S'); puff(50, 960, 260, 76, 1, 'S') }); birds(1262, 846, .84, 3)
  // village: every house its own, each clear of the next
  const tiles = (x, y, w, n) => { for (let i = 0; i < n; i++) ink(O([[x + i * w, y + (i % 2) * 12], [x + i * w + 10, y + 8 + (i % 2) * 12], [x + i * w + 20, y + (i % 2) * 12]]), 4) }
  pen(5, () => bold(() => {
    r('G', LOBES('1020,490 1026,400 1050,344 1100,350 1124,410 1120,520', 56, .46))
    r('G', B('792,440! 780,340 806,240 832,186! 858,240 884,340 872,440!'))
    r('S', Q(498, 316, 136, 140)); r('R', B('470,328! 508,258 566,196! 624,258 662,328!'))
    r('E', Q(664, 206, 104, 250)); r('R', B('644,218! 678,146 716,64! 754,146 788,218!'))
    r('E', Q(976, 236, 38, 80)); r('S', Q(896, 356, 126, 130)); r('R', B('872,368! 904,286! 1014,286! 1046,368!'))
  }, 3))
  ink(ARCH(520, 370, 40, 70), 5); ink(ARCH(582, 360, 34, 42), 5); ink(L('599,362 599,402'), 4); r('Y', E(716, 268, 31)); ink(L('716,268 716,250'), 5); ink(L('716,268 728,274'), 5); ink(ARCH(698, 330, 36, 48), 5); ink(L('716,334 716,378'), 4); ink(Q(912, 388, 38, 38), 5); ink(L('931,388 931,426'), 4); ink(ARCH(966, 388, 38, 84), 5); tiles(520, 294, 32, 3); tiles(546, 256, 26, 2); tiles(686, 180, 26, 3); tiles(904, 326, 34, 4); ink(L('716,64 716,44'), 6); dot(716, 38, 10); leafy(1072, 410, .9); ink(O('832,266 830,346 832,410'), 4); ink(O('831,306 812,292'), 4); ink(O('831,340 852,322'), 4)
  // blow: a column of water that breaks into curls, drops and foam; well in front of the first house
  at('spout', 5, 26, [.8, .95], 0, () => {
    bold(() => r('M', B('214,500! 224,380 196,300 140,270 92,286 78,330 104,360 138,344! 128,392 76,400 36,360 34,290 78,226 150,206 210,232 246,282! 262,200 246,130 206,90! 276,96 312,150 318,230 306,282! 350,216 420,196 486,226 516,290 504,350 460,384 414,370! 448,350 458,306 426,278 380,290 346,340 330,400 336,500!')), 3)
    ink(O('250,450 260,370 236,290 180,246 120,250 70,300'), 5); ink(O('274,440 284,330 288,220 262,130'), 5); ink(O('300,440 312,350 350,270 420,236 478,270 488,330'), 5) })
  for (const [x, y] of [[44, 440], [92, 160], [140, 104], [310, 110], [366, 168], [430, 210]]) ink(B(`${x},${y - 22}! ${x + 14},${y + 4} ${x},${y + 17} ${x - 14},${y + 4}`), 5)
  // the whale: one outline from the jaw over the back into the tail; the flukes spread at its end
  const body = B('96,650! 104,560 190,480 320,440 480,424 700,420 900,444 1060,490 1170,524 1256,512 1302,450 1318,372! 1360,388 1402,374! 1404,470 1366,560 1280,640 1170,716 1040,800 860,890 660,940 450,936 270,890 150,806 100,730')
  bold(() => { r('U', B('1318,392! 1250,376 1170,330 1122,232! 1210,222 1300,256 1356,322! 1390,252 1424,214 1460,196! 1470,280 1446,346 1402,392! 1360,404')); r('U', body) }, 7)
  ink(O('1310,350 1240,326 1180,276'), 5); ink(O('1326,322 1280,296 1240,282'), 5); ink(O('1400,350 1426,306 1440,254'), 5); ink(O('1380,322 1404,284'), 5)
  const low = B('70,690! 200,700 330,736 420,786! 520,830 640,850 760,840! 900,810 1060,736 1200,664 1300,612 1420,560! 1400,1000! 60,1000!')
  within(body, () => { r('S', low); r('M', LOBES('1210,440 1140,520 1060,550 960,524 850,506 730,490 600,486 480,490 390,510 310,480 270,400', 74, .42, '270,300 1210,300')) }); ink(body, 6)
  for (const t of ['150,746 250,756 360,796 470,850 580,884 690,890', '196,804 280,822 390,868 490,900 590,912', '830,872 930,832 1030,780']) ink(O(t), 5)
  ink(O('1330,520 1356,460 1362,420'), 5); ink(O('1230,590 1280,570 1316,540'), 5)
  // mouth and eye
  ink(O('98,690 220,700 330,736 420,786 446,770'), 7); r('S', E(442, 676, 42, 36)); spark(436, 678, 21, 23); ink(O('386,668 414,630 458,626 498,656'), 7); ink(O('494,706 512,690 514,668'), 5); ink(O('300,664 326,676 352,668'), 5)
  // flipper, rooted behind the jaw
  limb('U', B('556,802! 620,770 700,776 768,836! 830,894 890,970 930,1066! 830,1050 730,1010 640,940 580,870'), '556,802! 580,870 640,940 730,1010 830,1050 930,1066! 890,970 830,894 768,836')
  ink(O('640,850 700,930 800,1000'), 5); ink(O('700,840 760,900 836,980'), 5)
  // swirls of cloud painted on his side
  for (const [x, y, q, a, f] of [[270, 580, 46, 0, 1], [660, 620, 58, 30, 1], [860, 640, 52, 200, -1], [1030, 620, 42, 60, -1]]) curl(x, y, q, a, f, 1.5, 5)
  for (const [x, y, q] of [[180, 610, 28], [560, 580, 28], [575, 710, 30], [760, 720, 34], [765, 580, 26], [950, 700, 28], [945, 590, 24], [1130, 620, 28], [1180, 580, 0]]) if (q) r('M', E(x, y, q, q * .9), 5)
  // clouds he swims through, a little ship between them
  r('M', LOBES('-60,1130 60,1070 200,1060 330,1110 460,1170 620,1190 800,1180 960,1160 1120,1180 1290,1130 1420,1060 1560,1040', 138, .46, '1560,1520 -60,1520'), 5)
  at('boat', 1120, 1240, 1.14, -5, () => { bold(() => { r('B', B('-136,-50! -60,-34 40,-34 134,-64! 118,10 70,60! -80,60! -122,10')); r('S', B('20,-272! 84,-216 116,-140 112,-72! 64,-62 20,-62!')); r('R', B('-22,-246! -78,-176 -106,-116 -112,-66! -64,-58 -22,-58!')) }, 3); ink(L('-1,-306 -1,-40'), 10); r('R', B('6,-306! 66,-294 6,-268!'), 5); ink(O('-116,-10 0,4 116,-20'), 5); ink(O('30,-150 70,-142 106,-150'), 4); ink(O('-92,-124 -60,-118 -28,-122'), 4) })
  bold(() => { r('S', LOBES('-60,1330 60,1280 190,1250 330,1270 450,1330 600,1346 740,1300 880,1280 1020,1320 1160,1334 1300,1290 1430,1250 1560,1270', 146, .46, '1560,1520 -60,1520')) }, 4)
  r('M', LOBES('-60,1450 90,1410 240,1400 380,1450 480,1530', 124, .48, '480,1540 -60,1540'), 5); r('M', LOBES('780,1540 900,1450 1060,1420 1200,1440 1320,1490 1380,1540', 118, .48, []), 5)
  // the swell inside them
  for (const [x, y, q, a, f] of [[176, 1160, 36, 20, 1], [596, 1222, 32, 0, 1], [1400, 1150, 38, 40, -1], [800, 1380, 40, 10, 1], [620, 1424, 34, 160, -1], [150, 1450, 34, 0, 1], [1080, 1470, 38, 30, 1], [1400, 1356, 40, 150, -1], [330, 1336, 34, 200, -1], [1010, 1270, 0, 0, 1]]) if (q) curl(x, y, q, a, f, 1.4, 5)
}),
scene('cloudcastle', 'Castle in the Clouds', () => {
  bg('K', 4); pen(4, () => { each(4, i => r('ROYK'[i], SEC(760, 1120, 0, 900 - i * 74, 180, 360))); puff(1330, 200, 330, 90, 1); puff(160, 170, 380, 110, 2) }); birds(480, 110, .8, 3)
  // a round tower: x, foot, width, height, roof
  const tw = (x, y, w, h, rh, wall, roof, { win = .3, flag = 1, crown = true } = {}) => at('tower', x, y, 1, 0, () => { const t = -h, o = w * .62
    bold(() => { r(wall, [['M', -w / 2, 0], ['L', -w / 2, t], ['L', w / 2, t], ['L', w / 2, 0], ['Z']])
      if (crown) r('S', [['M', -o, t - 26], ['C', -o * .5, t - 8, o * .5, t - 8, o, t - 26], ['L', w / 2, t + 34], ['C', w * .25, t + 50, -w * .25, t + 50, -w / 2, t + 34], ['Z']])
      r(roof, [['M', -o * 1.14, t - 22], ['C', -o * .55, t - rh * .34, -o * .16, t - rh * .7, 0, t - rh], ['C', o * .16, t - rh * .7, o * .55, t - rh * .34, o * 1.14, t - 22], ['C', o * .55, t + 6, -o * .55, t + 6, -o * 1.14, t - 22], ['Z']]) }, 3)
    { const o2 = o * 1.14, roofs = [['M', -o2, t - 22], ['C', -o * .55, t - rh * .34, -o * .16, t - rh * .7, 0, t - rh], ['C', o * .16, t - rh * .7, o * .55, t - rh * .34, o2, t - 22], ['C', o * .55, t + 6, -o * .55, t + 6, -o2, t - 22], ['Z']]; within(roofs, () => rows(-o2, t - rh + 60, 2 * o2, rh - 80, 44, 38, 0, 4)); ink(roofs, 6) }
    ink(L([[0, t - rh], [0, t - rh - 56]]), 6); if (flag) r(roof === 'R' ? 'Y' : 'R', B(`4,${t - rh - 54}! ${36 * flag},${t - rh - 64} ${76 * flag},${t - rh - 40}! ${40 * flag},${t - rh - 32} 4,${t - rh - 14}!`))
    if (win) { const a = w * win; r('U', ARCH(-a / 2, t + 78, a, a * 1.7)); ink(L([[-a / 2 - 10, t + 82 + a * 1.7], [a / 2 + 10, t + 82 + a * 1.7]]), 7) } })
  tw(1010, 800, 120, 250, 190, 'L', 'P', { flag: 1 }); tw(500, 840, 130, 360, 210, 'L', 'P', { flag: -1 })
  tw(760, 760, 190, 390, 270, 'S', 'R', { win: .34 })
  // keep and gate
  bold(() => { r('L', Q(560, 760, 420, 420)) }, 5)
  tw(380, 1160, 170, 340, 240, 'S', 'R', { win: .3, flag: -1 }); tw(1140, 1160, 180, 420, 250, 'S', 'R', { win: .3 })
  bold(() => r('S', P('540,800 540,720 588,720 588,752 634,752 634,720 682,720 682,752 728,752 728,720 776,720 776,752 822,752 822,720 870,720 870,752 916,752 916,720 990,720 990,800')), 4)
  bold(() => { r('E', ARCH(640, 880, 250, 320, .95)) }, 3); r('B', ARCH(674, 916, 182, 290, .95)); each(3, i => ink(L([[719 + i * 46, 930], [719 + i * 46, 1190]]), 6)); each(3, i => ink(L([[680, 990 + i * 62], [850, 990 + i * 62]]), 6)); each(7, i => { const a = 194 + i * 25.4, [x, y] = pol(765, 1000, 97, a), [u, v] = pol(765, 1000, 118, a); ink(L([[x, y - 4], [u, v - 4]]), 5) })
  for (const x of [596, 934]) { r('R', B(`${x - 26},840! ${x + 26},840! ${x + 26},980! ${x},950! ${x - 26},980!`)); ink(STAR(x, 890, 15), 4) }
  chips([[330, 1010, 48], [350, 1046, 40], [430, 1080, 46], [330, 1110, 48], [1080, 980, 48], [1100, 1016, 40], [1200, 1060, 46], [1090, 1100, 50], [1190, 800, 40], [810, 600, 48], [800, 636, 40], [700, 660, 44], [596, 1040, 40], [590, 1100, 44], [940, 1030, 44], [930, 1110, 40]], 24)
  // wall walks between the towers
  for (const [x, w] of [[466, 92], [982, 68]]) { bold(() => r('S', P([[x, 960], [x, 900], [x + w * .28, 900], [x + w * .28, 924], [x + w * .68, 924], [x + w * .68, 900], [x + w, 900], [x + w, 960]])), 2); ink(ARCH(x + w / 2 - 15, 1010, 30, 62), 5) }
  // steps of cloud, heaps of cloud
  const steps = B('640,1190! 890,1190! 930,1270 1010,1360 1130,1440! 420,1440! 540,1360 610,1270'); bold(() => r('S', steps), 3); within(steps, () => { for (const y of [1230, 1276, 1330, 1390]) ink(O(`380,${y - 10} 765,${y + 12} 1160,${y - 10}`), 6) }); ink(steps, 6)
  const cl = (t, q, c, base = []) => r(c, LOBES(t, q, .5, base))
  bold(() => { cl('-60,1230 20,1120 120,1080 230,1130 300,1090 400,1130 470,1200 600,1240 560,1320 420,1390', 110, 'S', '420,1520 -60,1520'); cl('1560,1200 1480,1100 1380,1090 1290,1140 1200,1100 1100,1150 1030,1210 930,1240 980,1320 1120,1400'.split(' ').reverse().join(' '), 110, 'S', '1560,1520 1120,1520') }, 4)
  pen(5, () => { cl('-60,1380 60,1290 180,1290 290,1350 400,1390 460,1470', 104, 'M', '460,1520 -60,1520'); cl('1040,1470 1110,1390 1230,1340 1340,1280 1450,1290 1560,1370', 104, 'M', '1560,1520 1040,1520') })
  bold(() => cl('380,1520 440,1440 560,1420 660,1460 760,1410 880,1430 980,1420 1090,1470 1130,1520', 96, 'S'), 3)
  curl(150, 1180, 42, 200); curl(1370, 1170, 42, 340, -1); curl(330, 1210, 30, 180); curl(1190, 1200, 30, 0, -1); curl(110, 1380, 38, 200); curl(1330, 1390, 40, 340, -1); curl(560, 1480, 26, 200); curl(880, 1480, 28, 340, -1)
}),
scene('griffin', 'Griffin Crest', () => {
  bg('K', 4)
  // a garden behind: sun, clouds, hills, cypresses
  pen(4, () => { r('Y', E(190, 210, 110)); puff(390, 130, 330, 90, 1, 'M'); puff(130, 560, 300, 90, 0, 'M'); land('M', '-10,900 200,820 500,900 900,930 1250,860 1510,900'); land('G', '-10,1030 400,990 1000,1010 1510,980')
    for (const [x, y, h, w] of [[96, 1100, 420, 60], [212, 1110, 300, 46]]) { r('B', Q(x - 11, y - 50, 22, 60)); r('G', B(`${x},${y - h}! ${x + w * .7},${y - h * .62} ${x + w},${y - h * .3} ${x + w * .6},${y - 40} ${x},${y - 24} ${x - w * .6},${y - 40} ${x - w},${y - h * .3} ${x - w * .7},${y - h * .62}`)) } })
  for (const [x, y] of [[96, 1100]]) for (const [a, b] of [[-14, -280], [18, -220], [-20, -160], [14, -110]]) ink(O(`${x + a},${y + b} ${x + a - 6},${y + b + 24} ${x + a - 4},${y + b + 44}`), 4)
  // plinth with the shield and two laurel sprays
  bold(() => { r('S', Q(170, 1200, 1160, 330)); r('S', B('120,1130! 1380,1130! 1380,1166! 1330,1204! 170,1204! 120,1166!')) }, 5); ink(L('120,1166 1380,1166'), 5)
  ink(L('214,1500 214,1250 1286,1250 1286,1500'), 5)
  for (const f of [1, -1]) at('laurel', 750, 1370, [f, .94], 0, () => { ink(O('150,70 260,60 370,14 440,-50'), 7); for (const [x, y, a] of [[196, 66, -62], [296, 50, -84], [260, 62, 34], [366, 16, 16]]) leaf(x, y, a, 128, 74, 'G', true); leaf(428, -36, -44, 96, 62, 'G', true) })
  at('shield', 750, 1350, .76, 0, () => { bold(() => r('R', B('-150,-140! -76,-118 0,-144 76,-118 150,-140! 158,-40 136,50 76,120 0,158! -76,120 -136,50 -158,-40')), 5); r('Y', STAR(0, -4, 92, 5, .5), 6); ink(O('-128,-112 -70,-96 0,-118 70,-96 128,-112'), 5) })
  // the far wing: two quills that rise behind the neck
  bold(() => { quillSA('O', [800, 420], [838, 44], 50, .06); quillSA('R', [780, 420], [744, 90], 48, .02) }, 5)
  // tail: a long S, its tuft a flame of three locks
  bold(() => r('S', T('1080,1092 1200,1096 1276,1040 1268,960 1290,890', [30, 30, 26, 23, 19], 0, 1, false)), 5)
  bold(() => r('O', B('1266,906! 1222,850 1218,770 1256,690 1344,610! 1330,672 1340,706! 1372,672 1414,654 1464,650! 1424,690 1408,732! 1438,730 1474,746! 1424,782 1400,850 1356,900 1312,918!')), 5)
  for (const t of ['1278,884 1252,820 1262,750 1296,696', '1288,886 1280,820 1310,756 1350,722', '1296,890 1306,826 1350,760 1400,702', '1306,894 1330,846 1366,804 1404,768', '1316,900 1350,870 1384,834']) ink(O(t), 5)
  // an eagle's leg from the front, a little turned: scaled shank, three toes that grip the edge of the plinth, a claw on each
  const eagleLeg = (x, y, top) => at('leg', x, y, 1, 0, () => {
    const toes = [['-14,-60 -58,-44 -92,0', 20], ['14,-58 50,-44 76,-2', 19], ['-4,-50 -16,-20 -22,24', 22]]
    for (const [t] of toes) { const [u, v, dx, dy] = way(t).at(1), a = Math.atan2(dy + .9, dx * .8), p = (d, h) => [u + Math.cos(a) * d - Math.sin(a) * h, v + Math.sin(a) * d + Math.cos(a) * h]; ink(B([Object.assign(p(0, -14), { corner: true }), p(26, -10), Object.assign(p(50, 4), { corner: true }), p(22, 12), Object.assign(p(0, 13), { corner: true })]), 5, true) }
    const sides = f => O(`${f * 34},${-top} ${f * 29},-130 ${f * 33},-84`)
    bold(() => { for (const [t, w] of toes.slice(0, 2)) r('Y', T(t, [w, w * 1.02, w * .92]), 5) }, 4)
    r('Y', B(`-34,${-top}! 34,${-top}! 29,-130 33,-84 20,-36! -20,-36! -33,-84 -29,-130`), 0); ink(sides(1), 14); ink(sides(-1), 14); for (const f of [1, -1]) ink(O(`${f * 33},-86 ${f * 30},-60 ${f * 17},-34`), 6)
    r('Y', T(toes[2][0], [22, 23, 20]), 0); { const g = (u, f) => { const [a, b, dx, dy] = way(toes[2][0]).at(u); return [a - dy * 22 * f, b + dx * 22 * f] }; ink(O([g(.1, 1), g(.5, 1), g(.8, 1), g(1, .8), way(toes[2][0]).at(1).slice(0, 2).map((q, i) => q + i * 20), g(1, -.8), g(.8, -1), g(.5, -1), g(.1, -1)]), 11) }
    each(Math.round((top - 60) / 30), i => { const v = -72 - i * 30; ink(O([[-30, v - 6], [-6, v + 5], [30, v - 8]]), 4.5) })
    for (const [t, w] of toes) { const p = way(t); for (const u of [.5, .76]) { const [a, b, dx, dy] = p.at(u); ink(L([[a - dy * w * .8, b + dx * w * .8], [a + dy * w * .8, b - dx * w * .8]]), 4) } } })
  eagleLeg(320, 1128, 210)
  // wing: long quills in a fan, a second row on them
  const tips = [[962, 60], [1080, 56], [1190, 96], [1276, 170], [1330, 268], [1348, 376], [1330, 484], [1282, 584], [1208, 672], [1116, 736]], n = tips.length, b0 = [836, 300], b1 = [800, 620], base = u => [b0[0] + (b1[0] - b0[0]) * u, b0[1] + (b1[1] - b0[1]) * u]
  bold(() => { for (let i = n - 1; i >= 0; i--) quillSA(i % 2 ? 'O' : 'R', base(i / (n - 1)), tips[i], 56, .08) }, 5)
  bold(() => { for (let i = n - 1; i >= 0; i--) { const a = base(i / (n - 1)), b = tips[i], c = tips[Math.min(n - 1, i + 1)], t = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; if (i < n - 1) quillSA(i % 2 ? 'Y' : 'S', a, [a[0] + (t[0] - a[0]) * .56, a[1] + (t[1] - a[1]) * .56], 44, .08) } }, 3)
  // lion half: the back flows out from under the wing; a folded thigh, the hock at the ground, a long foot with its toes
  bold(() => r('S', B('740,520! 900,640 1030,740 1120,870 1150,1000 1146,1126! 700,1126! 540,880! 600,700')), 5); ink(O('610,930 630,980 660,1010'), 5)
  bold(() => r('S', B('1146,1126! 1156,1060 1100,1030 1000,1034! 900,1040 800,1042 730,1048 676,1062 652,1092 664,1126!')), 5)
  bold(() => r('S', B('1100,880 1050,800 960,760 860,772 780,830 736,920 730,1000 760,1050! 830,1066 920,1064 1010,1036 1084,970')), 5)
  for (const t of ['690,1064 680,1094 690,1124', '732,1056 722,1090 732,1124', '776,1054 766,1090 776,1124']) ink(O(t), 5); ink(O('1080,1068 1108,1082 1120,1108'), 5)
  for (const [x, y] of [[900, 850], [960, 830], [1010, 890], [940, 920], [870, 940], [810, 900], [1000, 960], [920, 990], [820, 990], [980, 730], [1060, 810], [900, 680]]) ink(O(`${x - 12},${y - 20} ${x},${y} ${x + 4},${y + 20}`), 4)
  // eagle half: the near leg, its feathered thigh, the breast in front of the far thigh
  eagleLeg(544, 1132, 214)
  const breast = B('430,420! 384,520 362,640 366,750 386,820 436,866 510,880 600,860 670,826 720,780! 760,740 760,600 720,440 640,300!')
  bold(() => { r('R', B('420,680! 340,740 288,830 276,920! 292,974! 316,950! 334,990! 356,956! 380,980! 392,930 440,880!')); r('R', B('440,820! 452,900 462,960! 484,984! 504,958! 528,1002! 556,960! 582,986! 604,940! 660,880 690,800!')); r('R', breast) }, 5); within(breast, () => rows(380, 610, 360, 280, 70, 60, 0, 5)); ink(breast, 6)
  for (const t of ['318,850 304,880 304,910', '356,870 348,900 350,924', '484,900 480,926 486,946', '530,906 526,940 532,964', '580,890 576,920 582,940']) ink(O(t), 5)
  // the arm of the wing with its small feathers
  const arm = B('660,760! 620,660 640,540 690,420 760,310 850,230! 896,280 900,350 880,440 876,540 850,640 790,720 720,770')
  bold(() => r('U', arm), 5); within(arm, () => rows(620, 330, 300, 460, 66, 58, 0, 5)); ink(arm, 6)
  at('head', 520, 290, 1, 0, () => {
    bold(() => { r('O', B('-10,-90! -8,-160 28,-226! 66,-180 74,-100!')) }, 5); ink(O('16,-120 20,-160 30,-190'), 5)
    bold(() => { r('O', B('36,-90! 60,-160 120,-220! 150,-150 140,-80 100,-30!')) }, 5); ink(O('70,-90 90,-140 114,-170'), 5)
    bold(() => { r('Y', B('-80,60! -130,60 -164,80 -176,110! -140,120 -100,116 -70,100!')); r('S', B('-90,-46! -60,-100 10,-126 90,-90 140,-10 176,90 210,190! 166,176! 176,262! 120,220! 104,304! 50,236! 14,316! -24,240! -70,284! -80,210! -126,216! -108,140 -86,80!')); r('Y', B('-84,-56! -140,-66 -200,-30 -226,40 -214,112! -186,76 -146,66! -120,80 -70,74! -40,40 -60,-20')) }, 5)
    spark(-18, -22, 17, 19); ink(O('-76,-44 -40,-58 30,-40'), 12); ink(O('-52,-6 -30,8 0,8'), 5); ink(E(-112, -14, 13, 8, -20), 4, true); ink(O('-200,-20 -170,-40 -130,-46'), 4)
    for (const t of ['40,10 56,60 50,100', '86,-30 110,20 118,70', '0,60 6,120 -6,160', '66,130 80,180 72,220', '126,110 140,150 142,190', '-50,110 -46,160 -60,200', '20,190 24,230 14,264']) ink(O(t), 5) })
}),
scene('phoenix', 'Phoenix Rising', () => {
  bg('P', 4); pen(4, () => { each(18, i => { if (i % 2) return; r('S', P([[750, 620], pol(750, 620, 1200, i * 20 - 6), pol(750, 620, 1200, i * 20 + 10)])) }); r('Y', E(750, 600, 420)) })
  // wings
  const fe = (t, w, c, k = .62) => { r(c, LOCK(t, w, k, .42)); ink(O(t), 4); const p = way(t); for (const u of [.5, .68]) for (const s of [-1, 1]) { const a = p.at(u), b = p.at(u + .1); ink(L([[a[0], a[1]], [b[0] - b[3] * s * w * .55, b[1] + b[2] * s * w * .55]]), 4) } }
  for (const f of [1, -1]) at('wing', 750, 0, [f, 1], 0, () => {
    bold(() => {
      fe('150,700 270,760 400,820 500,850', 44, 'O'); fe('170,680 320,720 480,740 600,730', 46, 'R'); fe('200,650 370,660 540,640 660,590', 48, 'O'); fe('220,610 390,590 560,530 690,440', 50, 'R'); fe('230,570 390,510 560,410 680,290', 52, 'O'); fe('230,530 370,430 520,300 610,160', 52, 'R'); fe('220,490 330,370 440,230 490,90', 50, 'O'); fe('200,460 270,340 340,210 360,80', 46, 'R')
      r('Y', B('40,560! 90,470 160,420 230,400! 290,400 290,440! 340,450 330,490! 370,510 350,540! 380,570 350,590! 370,630 330,640! 330,680 290,680! 270,720 230,700! 190,730 160,700! 110,720 60,680!'))
      r('O', B('30,570! 80,500 140,470 190,460! 230,470 230,500! 260,520 240,550! 260,580 230,600! 220,640 190,630! 160,660 130,640! 90,660 40,640!'))
    }, 4); for (const [x, y] of [[250, 460], [300, 510], [310, 570], [300, 620], [250, 650], [200, 670]]) ink(O([[x - 18, y - 12], [x + 6, y + 2], [x + 2, y + 24]]), 4); for (const [x, y] of [[130, 520], [180, 520], [190, 570], [140, 580], [90, 560], [100, 610]]) ink(O([[x - 16, y - 8], [x + 6, y], [x + 2, y + 20]]), 4) })
  // flames: every bank one outline of broad tongues, valleys [x, y] and between them tips [x, y, lean]
  const fire = (c, list, inner = true) => { const out = [['M', list[0][0], 1560], ['L', ...list[0]]]
    const tongue = (x0, y0, xt, yt, s, x1, y1) => { const w = x1 - x0, h = Math.max(y0, y1) - yt, far = [xt - s * w * .5, yt + h * .26], near = [xt - s * w * .26, yt + h * .42]; return [['C', x0 + w * .1, y0 - h * .36, ...(s > 0 ? far : near), xt, yt], ['C', ...(s > 0 ? near : far), x1 - w * .1, y1 - h * .36, x1, y1]] }
    const small = []; for (let i = 0; i + 2 < list.length; i += 2) { const [x0, y0] = list[i], [xt, yt, s] = list[i + 1], [x1, y1] = list[i + 2], m = (x0 + x1) / 2, b = Math.max(y0, y1), k = .58, q = (x, y) => [m + (x - m) * k, b + 6 + (y - b) * k]
      out.push(...tongue(x0, y0, xt, yt, s, x1, y1)); small.push(['M', ...q(x0, b)], ...tongue(...q(x0, b), ...q(xt, yt), s, ...q(x1, b))) }
    r(c, [...out, ['L', list.at(-1)[0], 1560], ['Z']]); if (inner) ink(small, 5) }
  bold(() => fire('R', [[-60, 1400], [120, 1050, 1], [200, 1400], [270, 1200, -1], [505, 1446], [590, 1250, 1], [750, 1440], [910, 1250, -1], [1030, 1440], [1230, 1200, 1], [1300, 1400], [1380, 1050, -1], [1560, 1400]], false), 4)
  // tail plumes: slender at the root, opening into a flame-shaped eye with a pointed tip; barbs run off the shaft
  const plume = (t, k, c = 'O') => { const w = 72 * k, sh = LOCK(t, w, .76, .2), p = way(t); r(c, sh); within(sh, () => { each(8, i => { const u = .1 + i * .068, [x, y, dx, dy] = p.at(u), h = w * wide(u + .06, .76, .2); for (const q of [-1, 1]) ink(O([[x - dy * 5 * q, y + dx * 5 * q], [x - dy * h * .5 * q + dx * 20, y + dx * h * .5 * q + dy * 20], [x - dy * h * q + dx * 50, y + dx * h * q + dy * 50]]), 4) }) }); ink(O(Array.from({ length: 9 }, (_, i) => p.at(.02 + i * .078).slice(0, 2))), 5)
    const [x, y, dx, dy] = p.at(.79), a = Math.atan2(dy, dx) * 57.3; at('eye', x - dx * 8, y - dy * 8, k, a, () => { r('Y', B('-82,0 -42,-50 16,-51 104,0! 16,51 -42,50')); r('R', B('-40,0 -16,-24 10,-23 50,0! 10,23 -16,24')) }) }
  bold(() => { for (const f of [0, 1]) { const m = t => nums(t).map(([x, y]) => [f ? 1500 - x : x, y]); plume(m('716,830 620,960 450,1020 270,970 110,800'), 1); plume(m('728,840 680,1010 560,1140 350,1220'), 1) } plume('750,840 754,1000 746,1140 750,1345', 1.1) }, 4)
  // crest, then head, neck and body as one
  const body = B('678,300! 664,250 690,208 750,194 812,220 840,280 834,350 822,410 842,480 878,560 886,650 880,740 862,830 820,900! 776,880 758,840 750,790! 742,840 724,880 680,900! 638,830 620,740 614,650 622,560 658,480 690,420 704,370 700,330!')
  bold(() => {
    r('Y', LOCK('790,260 850,190 860,110 830,50', 22, .5, .4)); r('Y', LOCK('780,240 800,160 780,90 730,50', 22, .5, .4)); r('Y', LOCK('800,280 890,250 930,180 920,110', 22, .5, .4)); r('R', body)
  }, 5)
  { const breast = B('750,560! 700,590 672,660 690,780 750,900! 810,780 828,660 800,590'); within(body, () => { for (let j = 0; j < 14; j++) { const y = 380 + j * 40 + j * j * .5, q = 26 + j * 2.3, h = 8 + j * 1.1; for (let i = -6; i <= 6; i++) { const x = 762 - Math.min(j, 6) * 2 + (i + (j % 2) / 2) * q; if (y > 690 || y > 560 && Math.abs(x - 750) > 100) continue; ink(O([[x - q * .38, y - h], [x - q * .22, y + h * .6], [x, y + h * 1.2], [x + q * .22, y + h * .6], [x + q * .38, y - h]]), 4) } } }) } ink(body, 6)
  // the thighs are part of the body; below them scaled shanks and three toes, relaxed in flight
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => r('Y', m(B('664,876! 668,930 644,970 610,1006! 640,1014 664,990! 662,1022 670,1056! 692,1024 692,990! 712,1010 742,1016! 722,974 704,930 706,876!'))), 4); for (const y of [908, 936]) ink(m(O([[672, y], [686, y + 7], [698, y]])), 4)
    ink(m(O('632,776 646,730 690,706 730,724 746,760')), 5); for (const [x, y] of [[668, 762], [706, 758], [650, 800], [688, 800], [724, 796], [670, 838], [704, 836]]) ink(m(O([[x - 13, y - 9], [x - 8, y + 8], [x, y + 13], [x + 8, y + 8], [x + 13, y - 9]])), 4) }
  bold(() => r('Y', B('682,236! 640,230 600,246 574,280 574,322! 594,304 620,300 646,304! 670,310 690,300! 700,270')), 3)
  r('S', E(726, 264, 22, 24)); spark(722, 264, 13, 14); ink(O('692,234 722,230 752,244'), 7); ink(O('586,294 622,280 654,282 684,276'), 5); ink(O('630,254 640,250 648,257'), 5); ink(O('748,310 756,336 752,356'), 4); ink(O('786,300 792,330 786,352'), 4)
  bold(() => fire('O', [[-60, 1520], [10, 1250, -1], [150, 1510], [290, 1310, 1], [370, 1520], [440, 1330, -1], [610, 1530], [700, 1390, 1], [820, 1530], [890, 1360, -1], [1040, 1520], [1190, 1300, 1], [1270, 1520], [1340, 1290, -1], [1500, 1510], [1580, 1260, 1], [1660, 1520]]), 4)
}),
scene('teapothouse', 'Teapot Cottage', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1290, 210, 110)); land('L', '-10,920 200,800 500,860 1000,840 1250,780 1510,860'); r('M', LOBES('-60,1000 0,860 90,810 180,860 226,960 232,1090', 90, .45, '232,1100 -60,1100')); r('M', LOBES('1318,1090 1322,980 1360,880 1440,830 1560,880', 90, .45, '1560,1100 1318,1100')) })
  land('G', '-10,1060 400,1010 1100,1010 1510,1060', 1510, 5)
  // fence behind the pot
  pen(5, () => { for (const [x0, n] of [[-20, 4], [1290, 3]]) { const sh = [Q(x0, 1090, n * 84, 26), Q(x0, 1160, n * 84, 26)]; many('S', sh); many('S', Array.from({ length: n + 1 }, (_, i) => { const x = x0 + 8 + i * 70; return B(`${x},1220! ${x},1060! ${x + (i ? 16 : 22)},1026! ${x + (i ? 32 : 44)},1060! ${x + (i ? 32 : 44)},1220!`) })) } })
  // handle, spout
  bold(() => {
    r('S', B('1020,560! 1120,470 1260,460 1350,540 1370,680 1320,820 1210,920 1080,960! 1070,890! 1170,850 1250,770 1284,670 1270,580 1220,536 1140,550 1060,630!'))
    r('S', B('480,1000! 360,960 290,860 270,740 250,620 200,500 140,400! 280,360! 330,440 360,540 420,620 500,660!'))
    r('O', B('124,404! 294,354! 302,392! 136,440!')); r('E', E(209, 380, 90, 26, -16))
  }, 6); ink(O('300,800 320,870 380,930'), 5); ink(O('1300,640 1300,740 1250,820'), 5)
  // steam: a soft plume that rises from the opening
  bold(() => r('S', B('176,384! 140,330 180,280 150,230 90,200 80,130 140,80 210,96 250,50 330,60 360,120 330,180 270,190 250,240 290,290 260,340 250,372!')), 2); ink(O('210,360 196,310 226,260 206,200 150,170 150,130 190,130'), 5); ink(O('240,200 270,150 310,140 310,110 286,106'), 5)
  // body
  const body = B('560,470! 460,540 390,680 390,850 440,1010 540,1130 600,1180! 960,1180! 1020,1130 1120,1010 1170,850 1170,680 1100,540 1000,470!')
  bold(() => { r('E', E(780, 1200, 480, 56)); r('S', body) }, 7); ink(O('330,1210 500,1240 780,1250 1060,1240 1230,1210'), 5)
  within(body, () => { r('U', B('340,560! 560,610 780,622 1000,610 1220,560! 1220,650! 1000,700 780,712 560,700 340,650!')); each(9, i => { const x = 440 + i * 85, y = 655 - Math.abs(i - 4) ** 2 * 2.4 + 4; ink(E(x, y, 22, 24), 5); dot(x, y, 6) }); for (const [x, y] of [[470, 1010], [560, 1050], [630, 1072], [930, 1072], [1000, 1050], [1090, 1010]]) { ink(E(x, y, 15, 13), 5); dot(x, y, 4) } }); ink(body, 6)
  // painted flowers
  const paint = (x, y, k, f) => at('paint', x, y, [k * f, k], 0, () => { ink(O('0,0 -30,60 -20,120 -50,170'), 6); leaf(-30, 80, 20, 76, 40, 'G'); leaf(-22, 130, 160, 76, 40, 'G'); bloom('P', 6, -14, 66, 6) })
  paint(560, 830, 1, 1); paint(1010, 830, 1, -1)
  // lid
  bold(() => { r('R', B('500,480! 540,360 640,270 780,240 920,270 1020,360 1060,480! 920,520 640,520')); r('O', E(780, 210, 54, 46)); r('Y', B('484,462! 640,508 920,508 1076,462! 1084,500! 920,552 640,552 476,500!')) }, 6)
  ink(O('600,420 640,340 710,300'), 5); ink(O('960,420 920,340 850,300'), 5); ink(O('740,190 760,180 780,180'), 4)
  bold(() => r('S', ARCH(720, 330, 120, 130)), 2); r('Y', ARCH(740, 350, 80, 104)); ink(L('780,356 780,452'), 5); ink(L('742,406 818,406'), 5); for (const x of [680, 836]) { r('G', RR(x, 356, 44, 100, 6)); dot(x + 22, 380, 5); dot(x + 22, 432, 5) } r('P', B('716,456! 844,456! 834,490! 726,490!'))
  // door and windows
  bold(() => r('Y', ARCH(676, 830, 208, 354)), 3); r('B', ARCH(702, 860, 156, 322)); ink(L('780,980 780,1160'), 5); r('Y', E(780, 936, 28)); dot(836, 1040, 10); ink(O('706,970 740,964 752,972'), 7); ink(O('706,1110 740,1104 752,1112'), 7)
  for (const x of [520, 1040]) { }
  bold(() => { r('E', B('650,1184! 910,1184! 940,1236! 620,1236!')) }, 2); r('S', B('630,1240! 930,1240! 990,1360 1140,1520! 560,1520! 640,1380')); for (const [x, y, a] of [[750, 1290, 54], [880, 1330, 54], [740, 1390, 60], [900, 1430, 70], [740, 1480, 60]]) ink(E(x, y, a, 14), 4)
  // cup and pots with flowers
  at('cup', 250, 1330, 1.1, 0, () => { bold(() => { r('S', B('100,-50! 160,-70 180,-10 140,40 80,50! 84,20! 120,10 142,-14 136,-36 104,-22!')); minis('R', [[-70, -120, 40], [66, -124, 42, 20]]); r('G', LOBES('-104,-70 -80,-130 0,-150 80,-130 104,-70', 60, .5, [])); r('O', B('-120,-80! -110,30 -70,90! 70,90! 110,30 120,-80!')) }, 4); minis('R', [[-64, -112, 38], [6, -134, 44, 30], [72, -108, 38, 10]]); ink(O('-112,-30 0,-14 112,-30'), 6); r('E', E(0, 96, 150, 20)) })
  at('pot', 1290, 1390, 1.1, 0, () => { ink(O('0,-90 -10,-150 0,-190'), 8); leaf(-4, -94, 205, 130, 70, 'G', true); leaf(2, -94, -25, 130, 70, 'G', true); bold(() => { r('B', B('-84,-60! -60,70! 60,70! 84,-60!')); r('B', RR(-100, -96, 200, 46, 12)) }, 4); bloom('P', 0, -226, 92, 7, .95) })
  wisps(470, 1400, .8); wisps(1110, 1330, .8); wisps(420, 1480, .7)
}),
scene('shoehouse', 'The Old Boot House', () => {
  bg('K', 4); pen(4, () => { puff(1130, 170, 380, 104, 0, 'S'); land('M', '-10,900 260,800 700,860 1200,800 1510,870') })
  // tree for the washing line
  bold(() => { r('B', B('1346,1200! 1376,1000 1376,760 1366,560! 1440,560! 1436,760 1448,1000 1490,1200!')); r('G', LOBES('1330,550 1296,460 1310,370 1376,310 1460,310 1560,360 1580,500 1520,580 1430,590 1360,600', 100, .45)) }, 3); ink(O('1404,780 1410,880 1400,980'), 4); leafy(1420, 430, 1.1)
  land('G', '-10,1150 400,1110 1100,1130 1510,1130', 1510, 5)
  // roof and chimney
  bold(() => { r('E', B('640,420! 650,110! 740,110! 750,420!')); r('E', RR(626, 74, 138, 46, 10)) }, 4); chips([[682, 152], [708, 186, 42], [684, 220, 46]], 24)
  // boot: a long low toe; down the instep the near facing, the tongue, the far facing, all three running into the toe cap
  const boot = B('174,450! 188,620 208,780 196,940 168,1090! 1404,1136! 1432,1050 1396,950 1300,888 1200,864 1110,860 1030,836 940,776 866,684 824,570 812,440!')
  const FF = '812,440 824,570 866,684 940,776 1030,836 1140,866', GG = '758,440 768,586 812,712 894,812 994,876 1120,906', NN = '650,440 660,590 704,740 796,862 930,936 1110,956', OO = '586,440 598,610 646,776 752,914 904,996 1110,1014'
  const between = (a, b) => { const p = nums(a).map(q => [...q]), q = nums(b).map(q => [...q]).reverse(); for (const v of [p[0], p.at(-1), q[0], q.at(-1)]) v.corner = true; return B([...p, ...q]) }
  bold(() => { r('E', B('146,1084! 1404,1126! 1460,1184 1434,1258! 900,1258! 862,1212 792,1206! 758,1258! 146,1258!')); r('B', boot) }, 7)
  const toe = B('1130,840! 1096,930 1090,1030 1112,1160! 1460,1160! 1460,820!')
  within(boot, () => { r('S', between(OO, NN)); r('O', between(NN, GG)); r('S', between(GG, FF)); r('O', toe) }); ink(boot, 6)
  for (const y of [0, 1, 2, 3, 4]) { const [x, v] = way('1146,896 1124,950 1118,1030 1132,1110').at(.06 + y * .22); dot(x, v, 7) } ink(E(1280, 1006, 14), 5); each(6, i => { const [x, y] = pol(1280, 1006, 36, i * 60); dot(x, y, 5) })
  ink(O('158,1146 500,1160 900,1176 1446,1196'), 5); each(21, i => { const x = 196 + i * 58; ink(L([[x, 1112 + i * 2], [x + 26, 1113 + i * 2]]), 5) })
  for (const t of ['558,520 570,620 620,790 736,940 896,1024 1070,1040', '230,900 306,980 330,1076']) { const p = way(t), n = Math.round(p.all / 34); each(n, i => { const [x, y, dx, dy] = p.at((i + .3) / n); ink(L([[x, y], [x + dx * 16, y + dy * 16]]), 5) }) }
  at('patch', 742, 1042, .88, -9, () => { r('S', RR(-58, -52, 116, 104, 10)); for (const x of [-34, 0, 34]) { ink(L([[x, -62], [x, -42]]), 5); ink(L([[x, 42], [x, 62]]), 5) } for (const y of [-26, 8]) { ink(L([[-68, y + 8], [-48, y + 8]]), 5); ink(L([[48, y + 8], [68, y + 8]]), 5) } })
  // eyelets, laces, bow
  const mid = (a, b, f) => { const p = nums(a), q = nums(b); return p.map(([x, y], i) => [x + (q[i][0] - x) * f, y + (q[i][1] - y) * f]) }
  const pe = way(mid(NN, OO, .42)), px = way(mid(GG, FF, .5)), ex = [.27, .4, .53, .66, .79, .92].map(u => px.at(u)), ey = ex.map(([x, y]) => Array.from({ length: 101 }, (_, i) => pe.at(i / 100)).reduce((a, b) => Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a))
  each(5, i => { ink(L([ey[i], ex[i + 1]].map(q => q.slice(0, 2))), 10); ink(L([ex[i], ey[i + 1]].map(q => q.slice(0, 2))), 10) }); ink(L([ey[0].slice(0, 2), ex[0].slice(0, 2)]), 10); for (const [x, y] of [...ey, ...ex]) { ink(E(x, y, 11), 7) }
  at('bow', -168, -2, 1, 0, () => { bold(() => { r('R', B('876,584! 852,612 838,640 836,672! 850,664 866,672! 868,644 880,620 896,596!'), 5); r('R', B('884,584! 904,612 922,636 934,668! 916,662 902,674! 892,646 876,622 868,598!'), 5)
    r('R', B('878,580! 840,530 780,512 752,540 764,586 820,604!')); r('R', B('884,580! 916,524 976,500 1010,522 1004,568 950,600!')); r('R', E(881, 584, 26, 23)) }, 2)
    ink(O('850,570 818,554 794,554'), 5); ink(O('914,566 946,546 972,540'), 5) })
  // roof on the boot top
  const roof = B('84,470! 220,380 340,250 470,130! 580,250 740,380 920,462! 700,500 500,510 290,500')
  bold(() => { r('S', RR(168, 430, 654, 76, 20)); r('R', roof) }, 6); within(roof, () => rows(130, 250, 780, 250, 84, 66, 0, 5)); ink(roof, 6)
  at('door', -80, 0, 1, 0, () => {
  bold(() => r('S', ARCH(500, 820, 210, 300)), 3); r('R', ARCH(536, 858, 138, 266)); ink(L('582,980 582,1118'), 5); ink(L('628,980 628,1118'), 5); r('Y', E(605, 920, 30)); ink(L('605,892 605,948'), 5); dot(654, 1020, 9) })
  // two windows, one with curtains and a flower box
  at('win', -108, 0, 1, 0, () => {
  bold(() => r('S', ARCH(346, 540, 200, 206)), 3); r('U', ARCH(380, 574, 132, 170))
  { const glass = ARCH(380, 574, 132, 170); within(glass, () => { for (const f of [0, 1]) { const m = q => f ? F(q, 446) : q; r('Y', m(B('370,560! 446,560! 442,620 420,668 370,692!'))); ink(m(O('420,584 412,630 390,664')), 4) } }); ink(glass, 6) } ink(L('446,650 446,744'), 5)
  bold(() => { r('G', LOBES('352,756 362,722 446,728 530,722 540,756', 44, .42, [])); r('O', B('344,752! 548,752! 532,800! 360,800!')) }, 2) })
  { const g = ARCH(480, 588, 106, 160); bold(() => r('Y', g), 6); ink(L('533,594 533,746'), 6); ink(L('482,672 584,672'), 6); bold(() => r('S', RR(470, 740, 126, 36, 8)), 3) }
  // washing line from a hook in the chimney to the tree
  bold(() => r('E', RR(738, 236, 34, 40, 6)), 1); ink(O('772,256 790,254 798,268 786,280'), 8)
  ink(O('792,276 930,392 1080,488 1240,572 1386,636'), 6); ink(O('1376,630 1408,646 1438,632'), 7); ink(O('1376,648 1408,664 1438,650'), 7)
  const peg = (x, y, a = 0) => at('peg', x, y, 1, a, () => ink(L('0,-15 0,17'), 10)), sock = (x, y, c, c2, k = 1, a = 0) => at('sock', x, y, k, a, () => { const s = B('-30,0! 30,0! 32,60 40,90 74,104 98,128 84,152 30,150 -20,140 -36,110 -30,60'); bold(() => r(c, s), 3); within(s, () => { r(c2, Q(-50, -10, 100, 40)) }); ink(s, 6); ink(O('-36,104 -14,108 -4,146'), 5); ink(O('62,98 54,122 64,154'), 5); peg(-18, 0); peg(18, 0) })
  sock(1070, 482, 'R', 'Y', .8, 6)
  at('shirt', 1252, 577, .94, 12, () => { bold(() => r('S', B('-46,0! -24,16 24,16 46,0! 96,34! 76,78! 50,62! 52,160! -52,160! -50,62! -76,78! -96,34!')), 3); ink(L('0,16 0,158'), 4); for (const y of [46, 86, 126]) dot(12, y, 5); ink(L('-50,62 -48,40'), 4); ink(L('50,62 48,40'), 4); peg(-46, 4); peg(46, 4) })
  // step and path
  bold(() => r('E', B('390,1120! 660,1126! 696,1196! 366,1196!')), 2)
  r('S', B('370,1200! 692,1200! 684,1300 630,1400 680,1520! 300,1520! 344,1390 390,1290'), 5); for (const [x, y, a, b] of [[490, 1244, 56, 13], [590, 1290, 50, 13], [480, 1340, 62, 15], [564, 1400, 54, 14], [460, 1450, 66, 16]]) ink(E(x, y, a, b), 4)
  // a boot too small for anyone but flowers
  at('small', 956, 1458, .8, 0, () => { bold(() => {
    ink(O('-30,-190 -40,-250 -60,-290'), 8); ink(O('0,-190 4,-270 0,-320'), 8); ink(O('30,-190 44,-240 66,-270'), 8)
    leaf(-34, -200, 190, 116, 60, 'G'); leaf(30, -196, -10, 116, 60, 'G')
    r('E', B('-70,-10! 130,-10! 134,26! 56,26! 44,14 14,14! 4,26! -70,26!')); r('R', B('-64,-190! 60,-190! 56,-110 80,-84 120,-70 138,-30 134,-8! -66,-8! -60,-100')); r('Y', RR(-78, -210, 154, 44, 14)) }, 4)
    ink(O('60,-100 30,-80 26,-40'), 5); for (const y of [-140, -110]) ink(O([[16, y], [40, y + 8], [60, y - 2]]), 6) })
  for (const f of [[896, 1214, 44], [1018, 1222, 42, 40], [956, 1184, 47, 20]]) minis('P', [f], 8)
  // letter box
  at('mail', -24, 206, 1, 0, () => { bold(() => { r('B', B('116,1500! 122,1230! 168,1230! 172,1500!')); r('U', B('50,1250! 50,1160 90,1110 150,1106! 230,1106! 262,1150 264,1250!')); r('U', B('50,1250! 50,1160 90,1110 140,1160 142,1250!')) }, 4); ink(RR(66, 1172, 56, 14, 6), 5); bold(() => r('R', P('200,1150 200,1084 258,1084 258,1122 224,1122 224,1150')), 1) })
  // flowers, grass
  ink(O('1206,1530 1214,1450 1200,1372'), 10); ink(O('1344,1540 1338,1470 1350,1400'), 10)
  bold(() => { r('G', LOCK('1212,1500 1250,1446 1290,1434', 24, .5, .3)); r('G', LOCK('1212,1510 1170,1470 1130,1462', 24, .5, .3)); r('G', LOCK('1340,1516 1390,1480 1434,1478', 24, .5, .3)); r('P', mini(1200, 1362, 70, 30)); r('Y', mini(1354, 1376, 70, 40)) }, 1); for (const [x, y, a] of [[1200, 1362, 30], [1354, 1376, 40]]) { ink(E(x, y, 15), 6); each(5, i => ink(L([pol(x, y, 26, a + i * 72), pol(x, y, 46, a + i * 72)]), 4)) }
  wisps(270, 1310, .8); wisps(1440, 1320, .8); wisps(780, 1330, .8); wisps(760, 1480, .9)
}),
scene('magiccarpet', 'Magic Carpet Ride', () => {
  bg('U', 4); pen(4, () => { r('Y', E(812, 290, 200)); for (const [x, y, q, t] of [[150, 190, 50, -80], [400, 110, 36, -70], [1390, 130, 46, -100], [1140, 110, 34, -96], [100, 480, 34, -80]]) r('Y', STAR(x, y, q, 5, .48, t)) }); ink(E(730, 220, 30), 4); ink(E(890, 330, 25), 4); ink(E(880, 180, 15), 4); ink(E(760, 380, 16), 4)
  for (const [x, y] of [[270, 260], [70, 330], [520, 230], [1060, 220], [560, 80], [1450, 330], [1270, 70], [1260, 230]]) dot(x, y, 6)
  pen(4, () => { puff(90, 700, 380, 110, 0); puff(1440, 700, 330, 110, 1) })
  pen(4, () => land('L', '-10,1230 200,1160 520,1210 800,1150 1100,1220 1330,1160 1510,1210'))
  const W2 = (x, y, w = 44, h = 58) => { ink(RR(x - w / 2, y, w, h, 4), 5); ink(L([[x, y], [x, y + h]]), 4) }
  const steep = (x, w, h, t, c, c2) => { r(c, P([[x - w / 2, 1530], [x - w / 2, h], [x, t + 20], [x + w / 2, h], [x + w / 2, 1530]])); r(c2, P([[x - w / 2 - 34, h + 26], [x, t - 26], [x + w / 2 + 34, h + 26], [x + w / 2 + 12, h + 52], [x, t + 30], [x - w / 2 - 12, h + 52]])) }
  const slope = (x, w, h, t, c, c2) => { r(c, Q(x - w / 2, h, w, 1530 - h)); r(c2, P([[x - w / 2 + 26, t], [x + w / 2 - 26, t], [x + w / 2 + 26, h], [x + w / 2 + 26, h + 24], [x - w / 2 - 26, h + 24], [x - w / 2 - 26, h]])); ink(L([[x - w / 2 - 26, h], [x + w / 2 + 26, h]]), 5); for (let k = 0; k < 5; k++) for (const v of [0, 1]) { const u = x - w / 2 + 30 + k * (w - 60) / 4 + v * 14; if (u < x + w / 2 - 10) ink(O([[u - 12, t + 34 + v * 44], [u, t + 44 + v * 44], [u + 12, t + 34 + v * 44]]), 4) } }
  at('town', 0, 50, 1, 0, () => pen(5, () => {
    slope(380, 260, 1330, 1210, 'S', 'R'); W2(320, 1375, 44, 52); W2(440, 1375, 44, 52)
    r('E', Q(1010, 1240, 120, 290)); r('R', B('984,1246! 1030,1180 1070,1090! 1110,1180 1156,1246!')); r('S', E(1070, 1306, 38)); ink(L('1070,1306 1070,1284'), 6); ink(L('1070,1306 1088,1314'), 6)
    steep(120, 210, 1300, 1150, 'O', 'G'); ink(E(120, 1270, 24), 5); W2(70, 1366); W2(168, 1366)
    r('P', B('560,1530! 560,1290! 700,1290! 700,1530!')); r('G', B('530,1300! 560,1220 610,1200 620,1130! 634,1130! 650,1200 700,1220 730,1300!')); W2(630, 1346, 50, 64)
    slope(855, 230, 1390, 1280, 'P', 'E'); r('S', ARCH(824, 1296, 62, 72))
    steep(1300, 230, 1330, 1170, 'S', 'R'); W2(1300, 1290, 44, 54); W2(1250, 1390, 44, 50); W2(1350, 1390, 44, 50) }))
  // the carpet: u runs along it, v from the far to the near edge; it rides on one long wave
  const Z = u => 62 * Math.sin((u * 1.15 + .04) * Math.PI * 2) + 130 * u * u, f = (u, v) => { const k = 1 + .12 * v; return [772 + (u - .5) * 1050 * k - (v - .5) * 130, 610 + v * 400 - Z(u) * k] }
  const box = (a, b, c, d) => warpB(P([[a, c], [b, c], [b, d], [a, d]]), f, 24)
  // tassels: a knot and a skirt of threads, streaming back at the tail, hanging down in front
  const tassel = (x, y, a, k) => at('tassel', x, y, k, a, () => { bold(() => r('Y', B('-13,-8! -22,14 -14,34! -30,70 -36,112! -18,102 0,118! 18,102 36,112! 30,70 14,34! 22,14 13,-8!')), 3); ink(O('-15,34 0,40 15,34'), 6); ink(L('-7,54 -13,88'), 4); ink(L('7,54 13,88'), 4) })
  each(5, i => { if (!i) return; const [x, y] = f(0, .04 + i * .23); tassel(x - 4, y + 8, 78 - i * 7, 1) }); each(5, i => { const [x, y] = f(1, .04 + i * .23); tassel(x + 4, y + 8, -44 + i * 8, 1) })
  // the near edge has a thickness
  const hem = [...warpB(L([[0, 1], [1, 1]]), f, 40), ...warpB(L([[1, 1], [0, 1]]), (u, v) => { const [x, y] = f(u, v); return [x, y + 40] }, 40).map(([o, ...v]) => ['L', ...v]), ['Z']]
  bold(() => { r('O', hem); r('R', box(0, 1, 0, 1)) }, 6)
  r('Y', box(.035, .965, .07, .93)); const inner = box(.12, .88, .23, .77); r('L', inner)
  // border: lozenges and rings that follow the weave
  const loz = (u, v) => { const [x, y] = f(u, v), [p, q] = f(u + .01, v); at('loz', x, y, 1, Math.atan2(q - y, p - x) * 57.3, () => { ink(P('-36,0 0,-23 36,0 0,23'), 5); ink(P('-15,0 0,-9 15,0 0,9'), 4) }) }
  for (const v of [.15, .85]) each(9, i => { const u = .1775 + i * .0806; if (i % 2 === 0) loz(u, v, .032, .055); else ink(warpB(E(u, v, .011, .03), f), 5) })
  for (const u of [.0775, .9225]) each(3, i => { const v = .25 + i * .25; if (i % 2) loz(u, v, .026, .09); else ink(warpB(E(u, v, .012, .034), f), 5) })
  // field: a medallion with pointed lobes, and quarter rosettes in the corners
  const med = (q, n, d) => B(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, h = q * (i % 2 ? d : 1), p = [.58 + Math.cos(a) * h * .5, .5 + Math.sin(a) * h]; if (!(i % 2)) p.corner = true; return p }))
  within(inner, () => { for (const [u, v] of [[.12, .23], [.88, .23], [.12, .77], [.88, .77]]) { r('O', warpB(E(u, v, .1, .19), f)); ink(warpB(E(u, v, .06, .11), f), 5) } })
  r('P', warpB(med(.26, 8, .84), f)); r('Y', warpB(med(.17, 8, .8), f)); r('R', warpB(E(.58, .5, .036, .075), f)); for (const u of [.36]) ink(warpB(P([[u - .026, .5], [u, .41], [u + .026, .5], [u, .59]]), f, 4), 5); ink(inner, 6)
  // a floor cushion with piping, a small one leaning on it, and the cat who has taken both
  const pil = B('-176,-150! -120,-128 -40,-146 40,-146 120,-128 176,-150! 160,-84 166,0 160,84 176,150! 120,130 40,146 -40,146 -120,130 -176,150! -160,84 -166,0 -160,-84')
  at('cushion', 424, 622, .94, -2, () => {
    at('back', 36, -150, .7, 14, () => { bold(() => { r('P', pil) }, 7); within(pil, () => { for (const x of [-96, -32, 32, 96]) ink(O([[x * 1.05, -160], [x * 1.25, 0], [x * 1.05, 160]]), 6) }) })
    bold(() => r('O', B('-222,-34! -160,-44 -110,-84 0,-96 110,-84 160,-44 222,-34! 206,6 222,56! 150,64 80,92 0,98 -80,92 -150,64 -222,56! -206,6')), 5); ink(O('-206,8 -130,36 0,50 130,36 206,8'), 6)
    for (const x of [-140, -84, -28, 28, 84, 140]) ink(O([[x, 54 - x * x * .0008], [x * 1.02, 68 - x * x * .0008]]), 5) })
  at('cat', 424, 566, 1.06, -2, () => {
    const back = B('-104,48! -118,10 -84,-46 0,-76 78,-62 122,-14 124,34 96,58! 0,70')
    bold(() => { r('E', back) }, 5); for (const t of ['6,-74 14,-52 10,-34', '40,-73 48,-50 44,-32', '74,-62 80,-42 76,-26']) ink(O(t), 5); ink(O('40,58 34,24 62,2 96,8'), 5)
    bold(() => r('E', T('112,40 60,62 0,66 -40,62', [15, 17, 16, 12])), 4)
    bold(() => r('E', B('-150,14 -146,-20 -156,-70! -122,-52 -84,-52 -52,-72! -56,-22 -54,14 -76,42 -104,48 -130,40')), 5)
    ink(O('-134,-4 -124,5 -114,-3'), 6); ink(O('-92,-3 -82,5 -72,-4'), 6); ink(B('-109,12! -97,12! -103,20!'), 2, true); ink(O('-116,26 -109,30 -103,22 -97,30 -90,26'), 4) })
  // the lantern
  const [lx, ly] = f(.835, .5); at('lantern', lx, ly, 1.18, 0, () => {
    bold(() => { r('O', B('-78,4! -78,-14! -56,-20 -48,-38! 48,-38! 56,-20 78,-14! 78,4! 0,18')); r('Y', P('-48,-38 -78,-84 -78,-150 -48,-196 48,-196 78,-150 78,-84 48,-38')); r('O', B('-66,-190! -62,-206! -50,-240 -16,-262 0,-296! 16,-262 50,-240 62,-206! 66,-190! 0,-178')) }, 5)
    r('S', P('-26,-38 -36,-84 -36,-150 -26,-192 26,-192 36,-150 36,-84 26,-38')); r('R', B('0,-164! 20,-124 24,-92 12,-66 -12,-66 -24,-92 -20,-124')); ink(L('0,-66 0,-48'), 6); ink(E(0, -316, 20), 9); ink(O('-44,-218 0,-208 44,-218'), 5); for (const f of [-1, 1]) ink(P([[f * 57, -140], [f * 66, -117], [f * 57, -94], [f * 48, -117]]), 5) })
}),
scene('crystalball', 'Crystal Ball', () => {
  bg('U', 4)
  // window between curtains
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; pen(5, () => { r('R', m(B('-20,-20! 330,-20! 320,200 250,420 130,560! 100,700 110,860 130,1010! -20,1010!'))); r('R', m(B('-20,-20! 190,-20! 190,220 130,420 40,540! 50,700 44,860 60,1010! -20,1010!'))) }); bold(() => r('Y', m(B('-20,540! 60,560 150,540! 156,590! 60,612 -20,590!'))), 1)
    for (const t of ['270,20 260,180 200,340', '120,30 110,220 60,380', '110,640 90,760 96,900', '20,640 16,800 20,940']) ink(m(O(t)), 5) }
  pen(5, () => { r('Y', B('-20,-20! 1520,-20! 1520,38! 1400,100 1290,100 1200,38! 1080,100 960,100 900,38! 800,100 700,100 600,38! 500,100 400,100 300,38! 200,100 100,100 -20,38!')) })
  for (const f of [0, 1]) for (const [x, y, q, a] of [[60, 210, 26, -80], [150, 180, 22, -100], [286, 220, 20, -75], [226, 160, 20, -90], [30, 400, 20, -85], [192, 440, 20, -95]]) ink(STAR(f ? 1500 - x : x, y, q, 5, .5, a), 4)
  for (const x of [300, 600, 900, 1200]) { dot(x, 52, 13); ink(B(`${x - 8},66! ${x + 8},66! ${x + 18},108! ${x},114 ${x - 18},108!`), 5) }
  for (const [x, y, q, t] of [[1140, 290, 40, -80], [356, 316, 34, -100]]) r('Y', STAR(x, y, q, 5, .48, t), 4); for (const [x, y] of [[470, 196], [1010, 176], [1190, 420], [410, 220], [306, 470], [320, 600], [1194, 600]]) dot(x, y, 6)
  // moons on the curtains between the stars
  for (const f of [0, 1]) at('moonlet', f ? 1390 : 110, 320, [f ? -.5 : .5, .5], 0, () => ink([['M', 26, -56], ['C', -60, -60, -60, 56, 26, 52], ['C', -14, 26, -14, -28, 26, -56], ['Z']], 5))
  // a round table: the cloth lies on it and falls in folds, a border of moons and stars on the fall
  const fall = B('-20,1256! 200,1318 480,1360 750,1370 1020,1360 1300,1318 1520,1256! 1520,1520! -20,1520!')
  bold(() => r('R', fall), 3)
  within(fall, () => { r('Y', B('-20,1420! 200,1460 480,1486 750,1492 1020,1486 1300,1460 1520,1420! 1520,1540! -20,1540!'), 5) })
  for (const [x, y, d] of [[130, 1312, -12], [330, 1346, 12], [545, 1372, -10], [955, 1372, 10], [1170, 1346, -12], [1370, 1312, 12]]) ink(O([[x, y], [x + d, y + 50], [x + d * .4, y + 116]]), 5)
  for (const [x, y, k] of [[230, 1390, 0], [436, 1420, 1], [645, 1430, 0], [858, 1430, 1], [1060, 1420, 0], [1272, 1390, 1], [60, 1344, 1], [1440, 1344, 0]]) if (k) at('m', x, y, .8, 12, () => r('Y', [['M', 24, -56], ['C', -62, -60, -62, 56, 24, 52], ['C', -14, 26, -14, -28, 24, -56], ['Z']], 5)); else r('Y', STAR(x, y, 38, 5, .52), 5)
  bold(() => r('L', B('-20,960! 300,936 750,930 1200,936 1520,960! 1520,1256! 1300,1318 1020,1360 750,1370 480,1360 200,1318 -20,1256!')), 3)
  for (const [x, y, q] of [[396, 1030, 24], [380, 1250, 26], [1104, 1262, 26], [1090, 1010, 24], [60, 1090, 24], [1462, 1180, 24], [70, 1220, 20]]) ink(STAR(x, y, q, 5, .5, x), 4)
  // stand: a turned cup on three lion's feet
  at('stand', 0, 6, [1, .9], 0, () => {
  bold(() => {
    for (const [x, y] of [[592, 1236], [908, 1236], [750, 1250]]) r('O', E(x, y, 48, 36))
    at('turned', 750, 0, 1, 0, () => { turned('Y', '120,1080! 150,1110 220,1130 250,1160! 256,1196! 200,1214 120,1222!'); turned('O', '170,860! 222,890 220,960 160,1010 110,1040! 120,1086!') })
  }, 5); ink(O('500,1164 620,1184 750,1188 880,1184 1000,1164'), 5); for (const x of [560, 620, 685, 750, 815, 880, 940]) ink(E(x, 1148 - Math.abs(x - 750) * .06, 13, 11), 5); ink(O('636,1044 750,1062 864,1044'), 5); for (const x of [620, 685, 750, 815, 880]) ink(O([[x - 26, 990], [x, 1024 - Math.abs(x - 750) * .04], [x + 26, 990]]), 5) })
  // three cards lie on the cloth, seen in the same perspective as the table
  const lay = (X, Z, a) => (u, v) => { const c = Math.cos(a), n = Math.sin(a), x = X + u * c - v * n, z = 1 + (Z + u * n + v * c) / 760; return [750 + x / z, 704 + 604 / z] }
  for (const [X, Z, a, sh] of [[-196, 104, .3, STAR(0, 0, 50, 5, .5, 90)], [196, 104, -.3, [['M', 30, 50], ['C', -56, 60, -56, -60, 30, -50], ['C', -12, -24, -12, 24, 30, 50], ['Z']]], [0, 96, 0, E(0, 0, 32)]]) { const f = lay(X, Z, a), m = q => warpB(q, f)
    at('card', 0, 0, 1, 0, () => { bold(() => r('S', m(RR(-78, -104, 156, 208, 16))), 3); r('Y', m(sh), 5); if (!X) each(8, i => ink(m(L([pol(0, 0, 44, i * 45), pol(0, 0, 58, i * 45)])), 6)); for (const [u, v] of [[-54, -84], [54, -84], [-54, 84], [54, 84]]) { const [x, y] = f(u, v); dot(x, y, 5, 4) } }) }
  // the ball and what it shows
  at('globe', 750, 520, .91, 0, () => at('in', -750, -560, 1, 0, () => {
  const ball = E(750, 560, 400)
  bold(() => r('K', ball), 8)
  r('Y', E(960, 344, 72), 5)
  within(ball, () => pen(5, () => {
    puff(1080, 400, 260, 64, 1, 'S');
    // mountains, each peak with its ridge
    r('U', B('300,640! 380,560 452,476! 520,540 600,640! 600,800! 300,800!')); r('U', B('880,640! 950,560 1040,486! 1110,560 1200,640! 1200,800! 880,800!')); ink(O('452,478 466,520 446,556 470,600'), 4); ink(O('1040,488 1024,530 1046,566 1026,606'), 4)
    r('M', B('300,700! 420,650 540,660 700,700 900,680 1020,650 1120,660 1200,690! 1200,1000! 300,1000!'))
    // the castle: a tall keep behind two round towers and a wall with its gate
    const roof = (x, y, w, h) => { r('R', B(`${x - w},${y}! ${x - w * .4},${y - h * .5} ${x},${y - h}! ${x + w * .4},${y - h * .5} ${x + w},${y}! ${x},${y + 14}`)); dot(x, y - h - 6, 8) }
    r('O', B('754,186! 800,194 836,190! 822,214 834,240! 796,244 754,238!')); ink(L('754,250 754,180'), 6); r('S', Q(706, 372, 96, 200)); roof(754, 376, 68, 128); r('S', P('682,556 682,520 702,520 702,540 722,540 722,520 742,520 742,540 766,540 766,520 786,520 786,540 806,540 806,520 826,520 826,700 682,700'))
    r('S', Q(604, 470, 84, 230)); roof(646, 474, 60, 112); r('S', Q(820, 490, 84, 210)); roof(862, 494, 60, 112)
    ink(ARCH(740, 412, 28, 50), 5); ink(ARCH(632, 510, 28, 48), 5); ink(ARCH(848, 530, 28, 48), 5); r('O', ARCH(722, 566, 64, 110), 5); ink(L('754,570 754,660'), 4)
    chips([[628, 594, 34], [664, 616, 34], [882, 606, 34], [842, 630, 34]], 20)
    // its crag, in ledges
    r('L', B('470,840! 486,790 520,764! 536,712 566,694! 590,656 640,640 720,648! 790,648! 870,640 926,664 940,704! 978,724 990,770! 1026,796 1040,850! 1040,900! 470,900!')); for (const t of ['566,696 590,716 584,752', '520,766 548,786 544,812', '620,670 636,694 630,724', '940,706 914,728 920,760', '990,772 962,792 966,816', '880,676 868,700 880,724']) ink(O(t), 4)
    r('M', B('300,850! 420,800 560,806 700,850 860,836 1000,800 1200,840! 1200,1000! 300,1000!'))
    // the way up to the gate
    r('S', B('722,650! 788,650! 812,690 790,722 736,744 730,770 790,800 852,840 868,980! 660,980! 700,900 664,836 636,790 656,740 716,712 734,684'))
    const firC = (x, y, h, c) => at('fir', x, y, [h * .0082, h / 100], 0, () => { r(c, B('0,-100! 9,-82 26,-66! 20,-65 14,-66! 22,-46 38,-32! 30,-31 22,-32! 32,-12 50,0! 26,7 0,9 -26,7 -50,0! -32,-12 -22,-32! -30,-31 -38,-32! -22,-46 -14,-66! -20,-65 -26,-66! -9,-82')) ; ink(O('-12,-62 0,-59 12,-62'), 4); ink(O('-20,-27 0,-23 20,-27'), 4) })
    firC(554, 780, 104, 'G'); firC(592, 914, 122, 'G'); firC(950, 780, 104, 'G'); firC(918, 914, 122, 'G')
  })); ink(ball, 8)
  ink(ARC(750, 560, 350, 208, 236), 9); ink(ARC(750, 560, 350, 242, 247), 9) }))
  // candles: a tall one in a turned stick, two of unequal height on a brass dish
  const wax = (x, y, w, h, c, drip) => { bold(() => r(c, B(`${x - w},${y}! ${x - w},${y - h}! ${x - w * .4},${y - h - 14} ${x + w * .4},${y - h - 14} ${x + w},${y - h}! ${x + w},${y}!`)), 4)
    ink(B(`${x - w},${y - h}! ${x - w * .4},${y - h - 14} ${x + w * .4},${y - h - 14} ${x + w},${y - h}! ${x + w},${y - h + drip}! ${x + w * .8},${y - h + drip + 16} ${x + w * .55},${y - h + drip}! ${x + w * .3},${y - h + 26} ${x},${y - h + 30}! ${x - w * .3},${y - h + drip * .7} ${x - w * .62},${y - h + 34}! ${x - w * .8},${y - h + 22} ${x - w},${y - h + 24}!`), 5)
    ink(L([[x, y - h - 10], [x, y - h - 34]]), 8); bold(() => r('O', B(`${x},${y - h - 150}! ${x + 26},${y - h - 96} ${x + 34},${y - h - 56} ${x},${y - h - 26} ${x - 34},${y - h - 56} ${x - 22},${y - h - 100}`)), 3); r('Y', B(`${x + 2},${y - h - 100}! ${x + 16},${y - h - 66} ${x},${y - h - 40} ${x - 16},${y - h - 66}`), 4) }
  wax(200, 960, 40, 230, 'S', 90)
  at('stick', 200, 0, 1, 0, () => { bold(() => { turned('O', '78,950! 84,972 60,996 30,1010! 24,1040 44,1064 24,1090! 36,1120 84,1140 104,1166! 104,1184!'); }, 4); ink(O('-76,962 0,978 76,962'), 5); ink(O('-28,1010 0,1016 28,1010'), 5); ink(O('-26,1090 0,1098 26,1090'), 5); ink(O('-102,1166 0,1190 102,1166'), 5) })
  wax(1330, 1120, 42, 290, 'S', 100); wax(1232, 1146, 40, 150, 'S', 64)
  bold(() => { r('O', B('1130,1120! 1150,1176 1220,1200 1340,1200 1410,1170 1430,1112! 1400,1140 1290,1156 1170,1146')) }, 4); ink(O('1180,1172 1280,1184 1384,1166'), 5)
}),
scene('potionshelf', 'Potion Shelf', () => {
  bg('S', 4); for (const x of [270, 780, 1150]) ink(L([[x, 0], [x, 1500]]), 4)

  // boards and brackets
  const board = y => { bold(() => r('B', Q(-20, y, 1540, 54)), 4); for (const [x, w] of [[60, 160], [380, 120], [760, 200], [1180, 150]]) ink(O([[x, y + 22], [x + w * .5, y + 30], [x + w, y + 20]]), 4); for (const f of [0]) { const x = f ? 1360 : 80; r('O', B(`${x},${y + 56}! ${x + 60},${y + 56}! ${x + 56},${y + 110} ${x + 30},${y + 140} ${x},${y + 150}!`)) } }
  // herbs under the top edge
  bold(() => { r('B', Q(-20, -20, 1540, 50)) }, 3)
  board(452); board(934); 
  bold(() => r('B', Q(-20, 1410, 1540, 110)), 4); for (const [x, w] of [[80, 260], [520, 200], [980, 320]]) ink(O([[x, 1460], [x + w * .5, 1470], [x + w, 1458]]), 4)
  const herb = (x, y, k, c, f) => at('herb', x, y, k, 0, () => { ink(L('0,-60 0,20'), 6); bold(() => { r(c, B('-14,10! 14,10! 30,60 70,120 66,190! 40,170 36,230! 10,200 0,250! -14,200 -40,226! -40,170 -70,180! -66,110 -30,60')) }, 2); r('R', RR(-24, 16, 48, 26, 8)); ink(O('-10,60 -30,110 -36,150'), 4); ink(O('2,60 2,130 -2,190'), 4); ink(O('12,60 30,110 34,150'), 4) })
  herb(300, 70, .8, 'G')
  // glass: body, liquid line, cork
  const stop = (x, y, w, h) => r('O', B(`${x - w * .5},${y}! ${x - w * .58},${y - h}! ${x + w * .58},${y - h}! ${x + w * .5},${y}!`))
  const bub = l => ink(l.flatMap(([x, y, q]) => E(x, y, q)), 4)
  // things at the back, half hidden
  bold(() => { r('L', B('360,452! 356,330 360,250 384,214! 384,150! 440,150! 440,214! 464,250 470,330 466,452!')); r('O', B('380,152! 376,112! 448,112! 444,152!')) }, 3); r('S', B('366,320! 462,320! 464,400! 362,400!'), 5); ink(O('380,350 412,344 446,350'), 4); ink(O('380,374 410,370 440,374'), 4)

  bold(() => { r('E', B('236,934! 230,790 250,740! 250,690! 300,690! 300,740! 320,790 316,934!')) }, 3)
  bold(() => { r('O', B('520,934! 516,740 540,690! 548,610! 604,610! 612,690! 640,740 636,934!')); r('B', B('546,612! 542,574! 610,574! 606,612!')) }, 3)
  bold(() => { r('G', B('1118,934! 1110,770 1130,720! 1134,640! 1186,640! 1190,720! 1212,770 1206,934!')); r('O', B('1132,642! 1128,604! 1192,604! 1188,642!')) }, 3)
  bold(() => { r('S', B('696,1408! 690,1200 716,1140! 720,1050! 780,1050! 784,1140! 812,1200 808,1408!')); r('B', B('716,1052! 712,1010! 788,1010! 784,1052!')) }, 3); r('R', B('700,1230! 804,1230! 806,1300! 698,1300!'), 5)
  // --- top shelf
  { const b = B('100,450! 60,410 50,340 90,280 140,250 140,170! 230,170! 230,250 280,280 320,340 310,410 270,450!'); bold(() => { stop(185, 172, 84, 50); r('K', b); r('S', RR(126, 160, 118, 26, 10)) }, 4); within(b, () => r('P', B('40,350! 120,336 200,356 330,340! 330,460! 40,460!'))); ink(b, 6); bub([[130, 390, 12], [180, 410, 9], [220, 380, 13], [260, 410, 8]]); ink(O('84,330 104,300 124,286'), 5) }
  { const b = B('546,452! 540,360 540,250 560,220! 730,220! 752,250 752,360 746,452!'); bold(() => { r('M', b); r('R', B('530,226! 540,170 640,160 750,170 760,226! 700,214 600,214')) }, 4); ink(O('540,214 640,204 752,214'), 7); r('S', RR(566, 290, 160, 100, 10)); ink(LOCK('610,360 640,340 690,316', 13, .5, .3), 4); ink(L('600,366 690,318'), 4); ink(O('556,410 640,424 736,410'), 4) }
  { const b = B('800,452! 850,360 880,270 886,140! 950,140! 956,270 988,360 1036,452!'); bold(() => { stop(918, 142, 60, 46); r('K', b) }, 4); within(b, () => r('Y', B('780,350! 860,340 960,356 1060,344! 1060,460! 780,460!'))); ink(b, 6); bub([[880, 410, 12], [930, 390, 9], [960, 420, 11]]); ink(L('884,200 916,200'), 4); ink(L('884,240 912,240'), 4) }
  // raven on two books
  bold(() => { r('R', Q(1140, 402, 290, 50)); r('U', Q(1160, 354, 250, 48)) }, 4); ink(L('1190,404 1190,450'), 5); ink(L('1380,404 1380,450'), 5); ink(L('1200,356 1200,400'), 5); ink(L('1370,356 1370,400'), 5)
  bold(() => { r('E', B('1300,250! 1390,290 1470,350! 1460,376! 1370,350 1280,330!')); r('E', B('1140,130 1170,84 1220,76 1262,104 1280,160 1330,220 1350,290 1310,344 1240,352 1180,320 1150,250 1156,190')); r('Y', B('1154,90! 1090,98 1030,150! 1090,166 1150,176!')) }, 4)
  r('U', B('1230,180! 1300,210 1350,280 1370,330! 1300,320 1240,270')); ink(O('1250,240 1290,260 1330,300'), 4); r('S', E(1184, 128, 22)); spark(1182, 128, 12, 13); ink(O('1052,150 1100,140 1140,144'), 4); ink(O('1170,220 1180,232 1194,226'), 4); ink(O('1180,262 1192,274 1206,266'), 4); for (const x of [1226, 1272]) { ink(L([[x, 340], [x, 358]]), 8); ink(O([[x - 22, 366], [x - 14, 356], [x, 354], [x + 14, 356], [x + 22, 366]]), 8) }
  // --- middle shelf
  { bold(() => { r('S', B('70,930! 60,830 76,770! 196,770! 212,830 200,930!')); ; r('O', PET(136, 762, -90, 0, 130, 74, .35)) }, 3); r('Y', PET(136, 750, -90, 0, 66, 40, .35)); r('S', B('60,790! 80,764 190,764 214,790! 210,850 190,850 180,810 150,806 140,870 116,868 110,812 76,814')); ink(L('136,768 136,740'), 5) }
  { const b = E(400, 800, 130); bold(() => { stop(400, 640, 60, 44); r('L', B('366,700! 366,630! 434,630! 434,700!')); r('L', b) }, 4); within(b, () => r('U', B('250,790! 340,770 440,800 550,780! 550,950! 250,950!'))); ink(b, 6); r('S', RR(350, 622, 100, 24, 10)); many('Y', [STAR(360, 850, 28), STAR(436, 860, 34, 5, .5, -70)], 4); ink(O('296,770 310,730 340,704'), 5); r('E', B('330,920! 470,920! 480,934! 320,934!')) }
  // potted plant that hangs over the board
  // skull-free: mortar and pestle
  { bold(() => { r('B', B('700,760! 780,610 800,590 824,604 816,630 750,780!')); r('E', B('580,760! 590,850 640,900! 620,932! 800,932! 780,900 830,850 840,760!')); r('L', E(710, 762, 134, 30)) }, 4); r('B', B('716,768! 760,690! 790,704! 760,780!')); r('G', LOBES('620,764 660,738 720,744', 34, .5, '720,776 640,780')); ink(O('606,810 710,834 814,810'), 5) }
  { const b = B('914,934! 908,850 906,740 930,710! 1090,710! 1116,740 1114,850 1108,934!'); bold(() => { r('K', b); r('O', RR(900, 664, 222, 50, 12)) }, 4); ink(O('930,680 1010,686 1092,680'), 4); at('frog', 1010, 860, .95, 0, () => { r('G', B('-60,60! -90,40 -80,-6 -50,-10 -60,-50 -50,-84 -20,-84 0,-66 20,-84 50,-84 60,-50 50,-10 80,-6 90,40 60,60!')); dot(-34, -60, 8); dot(34, -60, 8); ink(O('-36,-26 0,-12 36,-26'), 5); ink(O('-40,56 -30,20 -44,0'), 4); ink(O('40,56 30,20 44,0'), 4) }) }
  { const b = B('1210,930! 1190,900 1230,800 1250,700! 1330,700! 1350,800 1396,900 1376,930!'); bold(() => { r('R', B('1290,570! 1330,610 1330,650 1290,690! 1250,650 1250,610')); r('P', b); r('Y', RR(1236, 680, 108, 26, 8)) }, 4); r('S', B('1220,820! 1290,836 1364,820! 1380,880! 1290,896 1206,880!')); ink(O('1250,860 1290,866 1336,858'), 5); ink(O('1290,580 1290,680'), 4) }
  // --- bottom shelf
  bold(() => { r('R', Q(60, 1340, 330, 68)); r('G', Q(90, 1276, 280, 62)); r('Y', Q(70, 1222, 300, 54)) }, 4); for (const [a, b, y, z] of [[110, 340, 1342, 1406], [140, 320, 1278, 1336], [116, 326, 1224, 1274]]) { ink(L([[a, y], [a, z]]), 5); ink(L([[b, y], [b, z]]), 5) }
  // crystal on the books
  bold(() => { r('L', P('170,1220 150,1130 190,1070 230,1130 226,1220')); r('K', P('226,1220 236,1150 270,1110 300,1156 290,1220')) }, 3); ink(L('190,1076 194,1214'), 4); ink(L('152,1130 192,1144'), 4); ink(L('192,1144 228,1132'), 4)
  { const b = B('470,1408! 450,1390 470,1240 540,1170 540,1090! 620,1090! 620,1170 690,1240 710,1390 690,1408!'); bold(() => { stop(580, 1092, 74, 46); r('M', b) }, 4); within(b, () => r('G', B('440,1280! 520,1264 620,1290 720,1272! 720,1420! 440,1420!'))); ink(b, 6); r('S', B('524,1310! 580,1296 640,1310! 634,1376! 580,1386 530,1376!')); ink(B('580,1364! 548,1336 560,1318 580,1332! 600,1318 612,1336'), 4); r('S', RR(526, 1078, 108, 24, 8)) }
  { const b = B('780,1408! 770,1330 800,1290 880,1260 880,1190! 940,1190! 940,1260 1020,1290 1050,1330 1040,1408!'); bold(() => { r('U', E(910, 1150, 40, 44)); r('P', b); r('Y', RR(866, 1184, 88, 24, 8)) }, 4); ink(O('776,1340 910,1360 1046,1340'), 6); each(5, i => ink(P([[812 + i * 50, 1362], [826 + i * 50, 1378], [812 + i * 50, 1394], [798 + i * 50, 1378]]), 4)) }
  // ivy in a pot
  bold(() => { r('O', B('1140,1290! 1160,1408! 1330,1408! 1350,1290!')); r('O', RR(1120, 1244, 250, 52, 12)) }, 4); ink(O('1240,1250 1220,1160 1160,1110'), 7); ink(O('1246,1250 1260,1150 1240,1070'), 7); ink(O('1256,1250 1320,1170 1390,1160'), 7); ink(O('1270,1250 1380,1230 1430,1300 1420,1380'), 7)
  for (const [x, y, a, q] of [[1170, 1120, 200, 124], [1240, 1080, -100, 124], [1380, 1164, -30, 124], [1430, 1300, 90, 120], [1276, 1200, -52, 110]]) leaf(x, y, a, q, q * .56, x % 20 ? 'G' : 'M', true)
  // cobweb, spun into the corner between board and edge
  { const c = [1500, 508], as = [90, 112, 135, 158, 180]; for (const a of as) if (a > 90 && a < 180) ink(L([c, pol(c[0], c[1], 176, a)]), 4); for (const q of [58, 100, 142]) each(4, i => { const u = pol(c[0], c[1], q, as[i]), v = pol(c[0], c[1], q, as[i + 1]), w = pol(c[0], c[1], q * .84, (as[i] + as[i + 1]) / 2); ink(O([u, w, v]), 4) }) }
}),
scene('enchantedforest', 'Enchanted Forest', () => {
  bg('K', 4); pen(4, () => { r('Y', E(764, 480, 186)); for (const [x, w, c] of [[466, 22, 'L'], [660, 20, 'E'], [900, 22, 'E'], [1000, 28, 'L']]) r(c, B(`${x - w * 1.5},930! ${x - w},600 ${x - w * .8},-20! ${x + w * .8},-20! ${x + w},600 ${x + w * 1.6},930!`)); r('M', LOBES('380,900 480,830 600,850 700,820 830,850 960,820 1100,860 1160,920', 80, .5, '1160,1000 380,1000')) })
  land('G', '-10,1010 400,940 760,920 1150,950 1510,1010', 1510, 5)
  // path with a little gate at its end
  const path = B('730,926! 790,926! 860,980 800,1040 700,1090 740,1170 900,1260 1010,1380 1060,1520! 420,1520! 460,1380 560,1280 580,1200 540,1110 600,1040 720,980')
  r('S', path, 5); for (const [x, y, a, b] of [[764, 1246, 50, 13], [766, 1318, 60, 15], [710, 1398, 74, 19], [880, 1440, 70, 19], [540, 1440, 62, 18], [760, 1000, 34, 8]]) ink(E(x, y, a, b), 4)
  // canopy
  pen(5, () => { r('G', LOBES('-60,-60 1560,-60 1560,330 1420,300 1330,210 1210,280 1080,290 920,170 780,90 620,160 460,130 330,230 180,220 80,320 -60,330', 130, .45)) })
  // leaves at the ends of the branches
  bold(() => { r('G', LOBES('290,-60 1290,-60 1290,200 1210,290 1100,310 990,290 890,270 840,210 760,170 690,180 590,240 440,230 290,130', 96, .46)); r('M', LOBES('-60,-60 260,-60 250,60 160,120 60,110 -60,190', 100, .46)); r('M', LOBES('1560,-60 1300,-60 1300,50 1360,110 1450,90 1560,170', 100, .46)) }, 3); leafy(600, 90, 1.2); leafy(720, 30, 1.2); leafy(900, 60, 1.2); leafy(1184, 70, .8); leafy(1186, 170, .7); leafy(90, 30, 1.2); leafy(1430, 40, 1.2)
  // two old ones
  const left = B('-20,300! 60,290 150,160 180,-20! 330,-20! 334,150 420,220 540,232 660,206 790,146! 716,250 590,310 454,338 404,396 430,500 420,640 450,800 470,960 520,1040 586,1086 652,1108 700,1134 728,1166 726,1192 706,1194 682,1172 636,1158 570,1154 508,1148 486,1162 496,1200 548,1242 600,1278 626,1318 622,1346 602,1348 576,1322 520,1306 456,1288 410,1258 380,1250 360,1270 366,1314 398,1352 428,1392 422,1420 400,1420 366,1398 300,1398 210,1410 120,1420 -20,1424!')
  const right = B('1520,260! 1440,240 1380,150 1370,-20! 1230,-20! 1228,220 1150,292 1040,302 930,274 812,196! 876,306 1000,374 1104,392 1150,456 1112,560 1120,680 1080,860 1000,1050 932,1090 866,1112 816,1140 790,1176 794,1200 814,1200 838,1176 886,1164 950,1160 1012,1150 1034,1166 1022,1206 968,1250 912,1290 890,1330 896,1356 916,1356 940,1330 1000,1308 1066,1284 1110,1254 1138,1250 1154,1272 1144,1322 1110,1362 1084,1398 1090,1424 1112,1424 1146,1400 1210,1406 1290,1414 1400,1420 1520,1424!')
  bold(() => r('R', B('600,270! 640,270! 622,350 590,432! 562,424! 590,350'), 5), 3)
  bold(() => { r('B', left); r('B', right) }, 6)
  for (const t of ['40,380 60,520 40,660', '100,330 160,250 220,140', '260,30 270,130 330,220', '60,800 40,940 60,1080', '440,268 520,276', '620,262 680,240', '1480,380 1470,540 1484,680', '1420,300 1360,230 1310,120', '1190,860 1160,980 1110,1060', '1460,860 1470,980 1450,1080', '340,900 350,980 330,1060', '220,960 210,1030', '1200,960 1190,1050 1150,1110', '1380,900 1390,1000 1370,1090', '1320,960 1310,980', '1480,760 1470,800', '20,700 30,740', '250,330 230,370 180,390', '1270,330 1260,400 1230,440', '1340,360 1350,410 1390,440', '20,480 0,560']) ink(O(t), 5)
  for (const t of ['440,1000 500,1080 620,1130', '380,980 420,1120 500,1240', '290,1000 280,1130 310,1290', '170,1010 160,1130 130,1270', '60,1060 40,1130', '1060,1010 1000,1090 900,1140', '1110,1000 1090,1130 1020,1250', '1220,1060 1230,1160 1200,1300', '1370,1080 1380,1190 1400,1290', '1470,1060 1480,1130']) ink(O(t), 5)
  // the tips dip into the soil, which rises a little round them
  for (const t of ['560,1108 616,1124 664,1144', '430,1206 490,1254 552,1292', '956,1112 900,1126 852,1146', '1092,1222 1036,1268 966,1296', '384,1290 398,1330', '1132,1290 1118,1326', '690,1210 714,1220 742,1212 756,1194', '586,1366 612,1374 642,1364 656,1344', '764,1200 778,1218 806,1224 828,1212', '862,1358 878,1376 906,1382 932,1368', '390,1438 414,1444 440,1436', '1074,1440 1100,1446 1126,1438']) ink(O(t), 5)
  // face on the left: awake and kind
  at('faceL', 240, 620, 1, -4, () => {
    r('O', B('-150,-130! -110,-190 -50,-180 -14,-130! -60,-146 -110,-140')); r('O', B('150,-130! 120,-190 60,-184 24,-130! 70,-146 110,-140'))
    r('S', B('-152,-78! -114,-124 -66,-116 -36,-74! -74,-42 -122,-44')); r('S', B('154,-78! 118,-122 72,-116 42,-74! 78,-42 122,-44')); spark(-88, -80, 22, 27); spark(90, -80, 22, 27)
    bold(() => r('O', B('-20,-90! 0,-110 24,-90! 30,0 70,40 60,90 0,110 -56,88 -60,40 -26,0')), 1); ink(O('-34,66 -20,56 -10,70'), 5); ink(O('20,70 34,56 46,68'), 5)
    ink(O('-124,122 -84,156 -34,172 10,174 62,166 108,144 138,112'), 9); ink(O('-146,130 -130,126 -120,110'), 6)
    bold(() => r('O', B('-78,192! -40,202 6,206 50,200 88,182! 72,220 34,240 0,243 -36,238 -64,222')), 1); ink(O('-36,222 0,228 38,220'), 5)
    ink(O('-88,84 -130,104 -158,140 -156,182'), 5); ink(O('92,82 116,88 134,100'), 5); ink(O('-60,270 -10,282 50,270'), 5); ink(O('-170,-30 -150,10 -158,50'), 5); ink(O('160,-20 146,20 156,50'), 5) })
  // face on the right: asleep
  at('faceR', 1290, 660, 1, 5, () => {
    r('O', B('-140,-120! -100,-160 -50,-154 -20,-110! -70,-126')); r('O', B('140,-120! 104,-160 60,-154 26,-110! 74,-126'))
    ink(O('-130,-70 -104,-46 -64,-44 -34,-66'), 8); ink(O('34,-66 66,-44 108,-46 134,-72'), 8); for (const [x, y] of [[-110, -46], [-84, -40], [-58, -42], [60, -42], [86, -40], [112, -46]]) ink(L([[x, y], [x * 1.04, y + 16]]), 5)
    bold(() => r('O', B('-18,-80! 0,-96 20,-80! 26,-10 80,20 78,66 10,90 -60,66 -62,22 -24,-6')), 1); ink(O('-34,50 -20,40 -8,52'), 5); ink(O('22,52 36,40 50,50'), 5)
    const beard = B('-110,130! -134,200 -112,270 -140,350! -96,334 -74,300! -62,350 -78,404! -40,376 -24,330! -14,400 12,456! 40,396 34,336! 52,370 82,412! 88,350 76,306! 100,334 144,356! 116,280 138,200 110,130!')
    bold(() => r('G', beard), 3); for (const t of ['-74,300 -88,220 -60,140', '-24,330 -40,240 -16,140', '34,336 46,240 20,140', '76,306 92,220 64,140']) ink(O(t), 6); for (const t of ['-106,190 -98,250 -110,310', '-58,200 -58,270 -62,340', '0,190 6,280 8,390', '58,200 64,270 66,350', '112,190 104,250 114,310']) ink(O(t), 4)
    bold(() => { r('M', B('0,116! -40,84 -100,100 -150,170! -90,160 -40,166 0,140!')); r('M', B('0,116! 40,84 100,100 150,170! 90,160 40,166 0,140!')) }, 2) })
  // moss, a knot hole, ivy that climbs both trunks
  ink(E(60, 1010, 18, 34, -8), 5); ink(E(60, 1012, 7, 16, -8), 4)
  ink(O('440,1040 408,960 420,860 388,772 396,700'), 8); for (const [x, y, a, c] of [[412, 966, 172, 'M'], [418, 874, -30, 'G'], [390, 786, -24, 'M'], [396, 706, -58, 'G']]) leaf(x, y, a, 104, 62, c, true)
  // leaves at the ends of the two branches
  bold(() => { for (const [x, y, a, c] of [[764, 176, 70, 'M'], [818, 196, 176, 'G'], [834, 204, 108, 'M'], [838, 196, -112, 'G'], [798, 178, 28, 'G']]) leaf(x, y, a, 118, 72, c) }, 1); for (const [x, y, a] of [[764, 176, 70], [818, 196, 176], [834, 204, 108], [838, 196, -112], [798, 178, 28]]) ink(L([pol(x, y, 40, a), pol(x, y, 84, a)]), 4)
  // grass round the ends of the roots, open at the foot
  for (const [x, y, k] of [[690, 1112, .9], [566, 1398, 1.1], [846, 1108, .8], [962, 1392, 1.1], [604, 1216, .9], [912, 1216, .9]]) wisps(x, y, k)
  // lantern hung by an iron ring round the bough, the owl on the other
  bold(() => r('R', B('512,234! 534,222 560,224! 546,280 552,350 582,420! 556,432! 520,360 504,290'), 5), 3); ink(E(570, 436, 17, 20), 8)
  at('lamp', 570, 456, 1.05, 0, () => { bold(() => { r('R', B('-64,44! -40,8 -14,-8! 14,-8! 40,8 64,44!')); r('Y', B('-48,44! 48,44! 58,96 42,156! -42,156! -58,96')); r('R', RR(-52, 156, 104, 28, 8)) }, 3); ink(O('-16,46 -22,98 -14,154'), 5); ink(O('16,46 22,98 14,154'), 5) })
  at('owl', 1046, 206, 1.02, 0, () => {
    bold(() => { r('S', B('-78,-128! -42,-104 0,-108 42,-104 78,-128! 92,-50 90,30 58,84 0,100 -58,84 -90,30 -92,-50')) }, 4); rows(-28, 24, 56, 60, 28, 22)
    bold(() => { r('O', B('-88,-6! -112,40 -98,86 -70,106! -54,60 -62,20')); r('O', B('88,-6! 112,40 98,86 70,106! 54,60 62,20')) }, 2)
    r('Y', E(-40, -52, 42)); r('Y', E(40, -52, 42)); spark(-36, -50, 17, 19); spark(36, -50, 17, 19); r('O', B('0,-50! 17,-28 0,2! -17,-28'), 5); ink(O('-84,44 -80,66'), 4); ink(O('84,44 80,66'), 4)
    for (const x of [-34, 34]) bold(() => { r('O', B([[x - 30, 90], [x - 40, 112], [x - 34, 134], [x - 22, 134], [x - 14, 116], [x - 10, 138], [x, 146], [x + 10, 138], [x + 14, 116], [x + 22, 134], [x + 34, 134], [x + 40, 112], [x + 30, 90], [x, 84]])) }, 2) })
  // toadstools, no two alike: a tall one, one that leans, a flat old one turned up, two buttons still closed
  const spots = (sh, list) => within(sh, () => { for (const [x, y, a, b, t = 0] of list) r('S', E(x, y, a, b, t), 5) })
  at('tall', 226, 1490, 1.08, -4, () => { const c = B('-140,-160! -128,-240 -70,-310 4,-322 76,-300 126,-236 136,-160! 70,-138 0,-132 -74,-138'); bold(() => { r('S', B('-32,20! -22,-60 -34,-150! 34,-150! 24,-60 42,20!')); r('S', B('-40,-140! 0,-126 40,-140! 62,-104 40,-88 20,-98 0,-84 -20,-98 -40,-88 -62,-104')); r('R', c) }, 4); spots(c, [[-62, -232, 34, 27, -24], [38, -262, 32, 25, 14], [86, -186, 25, 22, 20], [-10, -178, 27, 19, 0], [-124, -170, 22, 24, 0]]); ink(c, 6); ink(O('-6,-70 -10,-30 -4,8'), 4) })
  at('lean', 398, 1500, .86, 13, () => { const c = B('-104,-110! -98,-172 -40,-226 26,-224 86,-178 100,-112! 40,-92 -40,-92'); bold(() => { r('S', B('-30,20! -14,-50 -26,-104! 28,-104! 26,-40 34,20!')); r('P', c) }, 4); spots(c, [[-42, -164, 27, 21, -20], [38, -176, 24, 19, 20]]); ink(c, 6) })
  at('flat', 1268, 1484, 1.06, 5, () => { bold(() => { r('S', B('-40,30! -26,-60 -40,-120! 42,-120! 28,-60 44,30!')); r('S', B('-160,-190! -110,-130 -40,-104 40,-104 110,-130 160,-190! 0,-240')); r('R', B('-172,-200! -140,-240 -60,-262 0,-258 70,-268 140,-244 172,-200! 90,-178 0,-170 -90,-178')) }, 4); for (const x of [-96, -62, -28, 28, 62, 96]) ink(L([[x, -170], [x * .62, -112 - Math.abs(x) * .1]]), 4); for (const [x, y, a, b] of [[-88, -222, 30, 14], [8, -222, 34, 15], [96, -224, 26, 13]]) r('S', E(x, y, a, b), 5); ink(O('0,-100 -6,-40 2,10'), 4) })
  bold(() => { r('S', B('1096,1520! 1100,1450 1084,1412! 1156,1412! 1142,1450 1150,1520!')); r('P', B('1066,1420! 1066,1350 1120,1316 1172,1350 1176,1420! 1120,1436')) }, 4); ink(O('1096,1376 1108,1356 1124,1350'), 5)
  bold(() => { r('S', B('1404,1530! 1408,1480 1396,1450! 1460,1450! 1448,1480 1456,1530!')); r('O', B('1374,1456! 1376,1386 1428,1346 1482,1386 1486,1456! 1428,1474')) }, 4); ink(O('1406,1410 1418,1390 1434,1386'), 5)
  wisps(60, 1490, 1.3); wisps(130, 1500, .9); 
  for (const [x, y] of [[724, 420], [712, 610], [846, 580], [800, 510], [764, 740], [820, 390]]) { dot(x, y, 6); ink(L([[x - 18, y], [x - 12, y]]), 4); ink(L([[x + 12, y], [x + 18, y]]), 4); ink(L([[x, y - 18], [x, y - 12]]), 4); ink(L([[x, y + 12], [x, y + 18]]), 4) }
}),
scene('frogprince', 'The Frog Prince', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1230, 250, 120)); puff(260, 200, 380, 100, 0); land('G', '-10,560 200,480 460,560 1000,560 1260,470 1510,550')
    r('E', P('1130,560 1130,450 1160,450 1160,470 1190,470 1190,450 1220,450 1220,470 1250,470 1250,450 1290,450 1290,560')); r('E', Q(1080, 410, 64, 150)); r('E', Q(1276, 390, 66, 170)); r('R', P('1064,412 1112,310 1160,412')); r('R', P('1260,392 1309,280 1358,392')) })
  ink(ARCH(1098, 440, 26, 44), 4); ink(ARCH(1296, 424, 26, 44), 4)
  land('U', '-10,640 1510,640', 1510, 5)
  // reeds and bulrushes
  const rush = (x, y, h, l) => { ink(O([[x, y], [x + l * .4, y - h * .5], [x + l, y - h]]), 9); bold(() => r('B', RR(x + l - 24, y - h - 130, 48, 140, 22)), 2); ink(L([[x + l, y - h - 130], [x + l, y - h - 166]]), 6) }
  rush(110, 900, 360, -20); rush(1420, 900, 300, 14)
  bold(() => { for (const [t, w, c] of [['60,960 40,760 -10,560', 26, 'G'], ['170,960 180,760 250,540', 28, 'G'], ['100,960 110,820 60,640', 24, 'M'], ['1460,960 1450,760 1500,560', 26, 'G'], ['1380,960 1370,800 1310,640', 28, 'G'], ['1420,960 1424,840 1400,700', 24, 'M']]) r(c, LOCK(t, w, .3, .3)) }, 2); for (const [x, y] of [[110, 962], [1420, 962]]) { ink(O([[x - 120, y + 6], [x - 40, y - 4], [x + 30, y + 8], [x + 110, y]]), 5); ink(O([[x - 70, y + 26], [x, y + 20], [x + 70, y + 28]]), 5) }
  for (const [x, y, w] of [[420, 720, 60], [1160, 740, 70], [320, 1420, 80], [1200, 1440, 80], [80, 1080, 60], [1430, 1060, 50], [760, 1470, 90]]) ink(O(`${x - w},${y} ${x - w * .4},${y - 10} ${x},${y} ${x + w * .5},${y + 9} ${x + w},${y}`), 5)
  // the pad
  const pad = B('760,960 420,980 180,1060 110,1160 180,1270 400,1350 700,1382 860,1378 940,1356! 890,1240! 1060,1346! 1220,1322 1340,1256 1400,1160 1330,1060 1100,980')
  bold(() => r('M', pad), 6); within(pad, () => { for (const [x, y] of [[90, 1140], [170, 1290], [420, 1380], [660, 1410], [1420, 1190], [1330, 1050], [160, 1040]]) ink(O([[750, 1180], [(750 + x) / 2, (1180 + y) / 2 + 12], [x, y]]), 6) }); ink(O('140,1210 220,1300 420,1376 700,1406 950,1392'), 5); ink(O('1100,1370 1240,1350 1370,1276 1420,1190'), 5)
  // hind legs
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => {
    r('G', m(B('600,1060! 480,1110 340,1080 270,970 290,850 380,790 480,820 560,920 610,1000')))
    r('G', m(B('580,1070! 480,1050 400,1070 300,1070! 210,1050 180,1080 200,1104 290,1120! 180,1140 160,1174 190,1192 310,1166! 260,1210 266,1240 300,1244 400,1180! 480,1160 560,1140 610,1110!'))) }, 5)
    ink(m(O('420,1090 350,1090 290,1086')), 5); ink(m(O('430,1116 360,1130 290,1150')), 5); ink(m(O('470,1130 410,1160 350,1196')), 5); for (const [x, y, q] of [[360, 890, 24], [420, 960, 17], [340, 980, 14]]) ink(m(E(x, y, q, q * .8)), 5) }
  // body
  bold(() => r('G', B('600,620! 530,760 520,900 550,1040 640,1100 750,1112 860,1100 950,1040 980,900 970,760 900,620!')), 5)
  const belly = B('640,660! 590,780 590,920 620,1030 750,1070 880,1030 910,920 910,780 860,660!'); r('Y', belly); ink(O('640,860 750,884 860,860'), 5); ink(O('650,950 750,974 850,950'), 5)
  // forelegs
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => r('G', m(B('560,700! 510,780 500,880 540,980 560,1060! 500,1090 460,1130 476,1160 506,1156 560,1110! 530,1160 530,1196 560,1204 584,1184 600,1120! 610,1180 640,1204 664,1186 654,1140 630,1090! 660,1110 700,1120 712,1096 690,1072 630,1040! 620,960 600,880 610,790 640,720!'))), 5); ink(m(O('520,820 540,850 536,880')), 4) }
  // cloak clasp and collar
  bold(() => { r('R', B('520,610! 600,690 750,720 900,690 980,610! 1020,680 960,760! 860,800 750,810 640,800 540,760! 480,680')) }, 4); r('O', E(750, 760, 40)); ink(E(750, 760, 20), 5); ink(O('570,690 600,740 604,780'), 4); ink(O('930,690 900,740 896,780'), 4)
  // head
  const head = B('750,400 640,404 560,350 500,300 430,330 420,410 450,460 420,540 450,620 560,690 750,716 940,690 1050,620 1080,540 1050,460 1080,410 1070,330 1000,300 940,350 860,404')
  bold(() => r('G', head), 6); r('Y', B('440,570! 560,640 750,664 940,640 1060,570! 1040,640 930,696 750,718 570,696 460,640')); ink(O('430,556 446,572 560,640 750,664 940,640 1054,572 1070,556'), 8)
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; r('S', m(E(510, 400, 66))); r('O', m(E(516, 402, 42))); spark(f ? 982 : 518, 402, 25, 29); ink(m(O('440,384 470,338 520,326 566,356')), 6); ink(m(O('690,530 700,520 712,530')), 7); r('P', m(E(500, 550, 34, 24))) }
  // crown
  bold(() => { r('R', B('640,330! 660,250 750,220 840,250 860,330!')); r('Y', B('620,410! 590,210! 670,300 690,280! 720,150! 750,130! 780,150! 810,280 830,300! 910,210! 880,410! 820,426 750,430 680,426')) }, 4); ink(O('618,370 750,392 882,370'), 5); dot(588, 200, 13); dot(750, 122, 15); dot(912, 200, 13); r('U', P('750,320 776,346 750,372 724,346')); many('R', [E(664, 346, 18), E(836, 346, 18)], 5)
  // golden ball, water lilies
  bold(() => r('O', E(1180, 1140, 84)), 4); ink(O('1100,1120 1180,1150 1262,1120'), 5); ink(O('1160,1060 1200,1140 1170,1222'), 5)
  const lily = (x, y, k, c) => at('lily', x, y, k, 0, () => { bold(() => { for (const [a, l, w] of [[-90, 150, 34], [-128, 144, 32], [-52, 144, 32], [-160, 140, 30], [-20, 140, 30]]) { const p = pol(0, 0, l, a), q = pol(0, 0, l * .5, a + (a < -90 ? -8 : a > -90 ? 8 : 0)); r(c, LOCK([[0, 0], q, p], w, .55, .4)) } r('S', LOCK('-10,10 -40,-40 -60,-96', 30, .55, .5)); r('S', LOCK('10,10 40,-40 60,-96', 30, .55, .5)); r(c, LOCK('0,16 0,-30 0,-80', 32, .5, .5)) }, 3) })
  pen(5, () => r('M', E(240, 1400, 190, 50))); lily(230, 1400, 1.1, 'P'); pen(5, () => r('M', E(1320, 1430, 170, 46))); lily(1320, 1430, .95, 'P')
  // dragonfly
  at('fly', 1010, 170, .95, -20, () => { bold(() => { r('S', LOCK('10,0 50,-70 110,-120', 30, .65, .3)); r('S', LOCK('-6,0 -10,-80 20,-150', 30, .65, .3)); r('S', LOCK('16,8 90,30 160,24', 26, .65, .3)); r('S', LOCK('6,12 40,70 96,104', 26, .65, .3)); r('U', T('-20,4 80,-14 190,-50', [20, 13, 9])); r('U', E(-34, 8, 25)) }, 2); dot(-44, 0, 6); dot(-30, -6, 6); for (const t of ['50,-20 54,2', '90,-26 96,-8', '130,-40 136,-22']) ink(L(t), 4) })
}),
scene('carousel', 'Carousel Horse', () => {
  bg('Y', 4)
  // panels of the drum
  pen(4, () => { for (const [x, c] of [[-60, 'K'], [330, 'M'], [900, 'K'], [1290, 'M']]) { r('L', Q(x, 200, 330, 1090)); r(c, ARCH(x + 40, 260, 250, 940, .8)) } for (const x of [275, 1232]) { r('S', Q(x, 200, 56, 1090)); ink(L([[x + 28, 240], [x + 28, 1250]]), 4) } })
  for (const [x, y] of [[90, 900], [130, 860], [1400, 520], [1440, 480], [980, 380], [1010, 350]]) ink(L([[x - 40, y + 60], [x + 30, y - 50]]), 4); for (const x of [105, 1455]) ink(B(`${x - 34},224! ${x},236 ${x + 34},224! ${x + 14},246 ${x},256! ${x - 14},246`), 4)
  // platform, clear below the hooves
  bold(() => { r('R', B('-20,1350! 400,1322 1100,1322 1520,1350! 1520,1420! 1100,1396 400,1396 -20,1420!')); r('B', B('-20,1420! 400,1396 1100,1396 1520,1420! 1520,1520! -20,1520!')) }, 4); each(9, i => ink(E(70 + i * 170, 1382 - 13 * Math.sin(i / 8 * Math.PI), 14), 5)); for (const [a, b] of [[120, 80], [400, 380], [700, 694], [1000, 1010], [1290, 1320]]) ink(L([[a, a > 300 && a < 1200 ? 1412 : 1426], [b, 1510]]), 5)
  // brass pole, from the works behind the valance down to the platform
  bold(() => r('O', Q(802, 120, 52, 1210)), 3); each(18, i => ink(L([[802, 316 + i * 56], [854, 286 + i * 56]]), 5)); bold(() => r('O', E(828, 1330, 66, 20)), 2)
  // canopy
  bold(() => { each(8, i => { const x = i * 190 - 10; r(i % 2 ? 'S' : 'R', B(`${x},90! ${x + 190},90! ${x + 190},200! ${x + 160},262 ${x + 95},286 ${x + 30},262 ${x},200!`)) }); r('O', Q(-20, 70, 1540, 56)); r('U', Q(-20, -20, 1540, 90)) }, 4); each(16, i => ink(E(50 + i * 94, 98, 11), 4)); each(8, i => { const x = i * 190 + 85; ink(B(`${x},158! ${x + 24},196 ${x},236! ${x - 24},196`), 5) }); each(6, i => ink(O([[60 + i * 260, 40], [110 + i * 260, 10], [160 + i * 260, 40]]), 5))
  at('horse', 60, 48, .96, 0, () => {
    // tail and far legs
    const tails = [['1150,590 1260,540 1360,600 1370,740 1430,860 1390,980', 42, 'S'], ['1150,600 1250,620 1286,740 1262,850 1290,930', 42, 'P'], ['1150,610 1200,700 1190,790 1220,880', 32, 'S']]
    hair(tails, 4, [-.35, .1, .5], .45, .5)
    bold(() => { r('S', B('560,800! 460,800 370,790 330,810 330,850 300,920 262,960! 306,1004! 360,950 392,890 460,900 580,920!')); r('U', B('262,950! 312,1004! 284,1046 246,1056 210,1026 200,992! 230,974'))
      r('S', B('1090,700! 1190,690 1264,770 1296,870 1320,930 1352,990 1360,1040 1384,1084! 1322,1114! 1304,1062 1284,1010 1240,970 1170,950 1100,900!')); r('U', B('1314,1114! 1380,1080! 1418,1104 1430,1138! 1396,1168 1350,1180! 1330,1150')) }, 4)
    const body = B('430,300! 540,310 640,390 720,500 800,550 920,560 1020,530 1110,545 1176,620 1190,740 1170,830 1190,900 1244,980! 1230,1040 1180,1100 1156,1150 1160,1196! 1092,1176! 1106,1120 1146,1050 1160,1000 1090,970 1010,940 956,876! 900,896 790,906 690,884! 650,940 570,984 490,980 508,1030 544,1080 584,1124! 526,1176! 476,1110 430,1040 396,964 410,920 470,884 540,846! 500,790 470,700 480,600 500,520 470,440 420,400!')
    bold(() => { r('S', body); r('U', B('516,1178! 590,1118! 638,1156 644,1192 604,1236 560,1246! 530,1216')); r('U', B('1086,1168! 1168,1196! 1174,1240 1156,1270! 1100,1264 1044,1236! 1064,1200')) }, 6)
    ink(O('1000,620 950,720 950,810 980,880'), 5); ink(O('420,970 450,982 480,978'), 4); ink(O('1180,1000 1200,1010 1226,1006'), 4); ink(O('520,870 580,880 640,860'), 4)
    // harness: breast band with roses, crupper
    r('R', B('478,610! 520,700 600,740 700,730! 706,776! 590,790 500,744 468,650!')); for (const [x, y] of [[526, 716], [580, 752], [640, 762]]) dot(x, y, 7); r('R', B('930,600! 1020,640 1110,640 1184,600! 1190,640! 1110,684 1010,684 930,650!')); for (const [x, y] of [[980, 648], [1040, 664], [1100, 662], [1150, 646]]) dot(x, y, 7)
    bold(() => r('P', B('660,600! 760,630 900,626 980,590! 1000,700 980,800! 940,840 880,810! 850,860 800,870 760,820! 720,850 680,830 664,790!')), 3); const sq = B('700,640! 780,660 890,656 950,632! 960,720 946,780! 890,770 840,810 790,780 700,780!'); r('G', sq); r('Y', STAR(826, 716, 48, 8, .55)); for (const [x, y] of [[726, 690], [728, 750], [926, 676], [922, 744]]) dot(x, y, 8)
    bold(() => { r('B', B('650,560! 690,500 730,530 780,560 880,560 930,520 960,460! 1010,480 1010,560 970,610! 900,640 760,640 680,620!')); r('O', B('690,610! 780,626 900,622 960,600! 950,650! 890,662 770,662 696,650!')) }, 3); ink(O('700,540 750,590 880,596 950,540'), 5)
    // mane, carved in curls
    const manes = [['440,296 560,320 640,380 700,360 730,300', 32, 'P'], ['520,310 640,380 720,440 800,430 830,370', 34, 'S'], ['520,330 650,440 770,500 850,490 880,440', 30, 'P'], ['430,300 530,360 570,440 640,460 680,430', 34, 'S'], ['430,310 490,390 510,480 570,540 630,520', 34, 'P'], ['420,330 450,420 460,500 500,580 550,590', 28, 'S']]
    ink(O('336,496 420,570 540,590 666,556'), 8); ink(E(672, 556, 14), 6)
    hair(manes, 3, [-.3, .3], .4, .15)
    at('head', 372, 336, 1.08, 2, () => {
      bold(() => { r('R', LOCK('40,-90 20,-180 70,-240 120,-230', 34, .5, .5)); r('O', LOCK('44,-80 70,-150 130,-180 180,-150', 30, .5, .5))
        r('S', B('80,-60! 50,-88 0,-84 -44,-56 -72,-10 -106,44 -140,90 -172,132 -182,166 -172,184! -150,180 -130,186! -138,206 -128,228 -106,220! -76,190 -44,166 -10,150 40,134 84,100 104,40 104,-20')); r('S', B('6,-70! 4,-140 34,-176! 64,-136 60,-60!')) }, 5)
      r('R', B('-94,20! -40,56 -18,140! -48,166! -70,90 -116,56!')); r('R', B('-60,-34! -44,-60! 20,-20 100,-16! 104,14! 20,14 -30,0!')); r('R', B('66,0! 96,0! 84,60 30,140! 0,146! 50,80')); r('Y', E(-32, 146, 22)); r('Y', E(76, 0, 24))
      spark(-20, 40, 13, 16); ink(O('-44,34 -24,16 2,30'), 7); ink(O('-44,36 -56,30'), 5); ink(O('-156,132 -142,124 -134,136'), 7); ink(O('22,-90 28,-124 38,-144'), 4) })
  })
}),
scene('floatingisle', 'Floating Island', () => {
  bg('K', 4); pen(4, () => { r('Y', E(190, 210, 110)); puff(1370, 560, 360, 110, 0); puff(110, 560, 320, 100, 1) }); birds(950, 130, .7, 2)
  // two islets drift beside the big one
  const islet = (x, y, k, f) => at('islet', x, y, [k * f, k], 0, () => { bold(() => { r('E', B('-120,-6! -96,60 -60,86! -44,150 -4,210! 26,150 50,130! 70,70 104,50 122,-6!')); r('G', B('-134,-10! -100,-42 -20,-56 60,-52 122,-30 138,-6! 116,24 88,6! 60,34 26,10! -6,40 -44,12! -74,32 -104,10!')) }, 4); ink(O('-60,86 -36,70 -20,90 -8,150'), 5); ink(O('50,130 40,90 60,60'), 5) })
  const pineB = () => { bold(() => { r('B', B('-19,-44! -17,-10 -26,18 -62,42! -34,44 -14,38! 0,52 14,38! 36,46 66,40! 26,18 17,-10 19,-44!')); r('M', B('0,-250! 26,-196 58,-164! 38,-162 62,-120 90,-94! 64,-92 84,-58 112,-34! 0,-22 -112,-34! -84,-58 -64,-92 -90,-94! -62,-120 -38,-162 -58,-164! -26,-196')) }, 3); for (const t of ['-28,-150 0,-142 28,-150', '-42,-82 0,-72 42,-82']) ink(O(t), 5) }
  islet(150, 1190, .95, 1); at('pine', 146, 1140, .92, 0, pineB)
  islet(1376, 1164, .76, -1); at('shrub', 1376, 1134, .72, 0, () => { bold(() => { r('B', B('-20,-66! -18,-20 -28,6 -70,30! -38,34 -14,26! 2,44 18,26! 42,34 72,26! 28,6 18,-20 20,-66!')); r('M', LOBES('-80,-80 -90,-150 -40,-206 40,-206 90,-150 80,-80 0,-50', 66, .46)) }, 3); leafy(0, -130) })
  // the rock: a cone of ledges, each step a little further in
  const rock = B('190,770! 214,860 262,900! 330,914 372,990! 440,1000 474,1090! 540,1104 566,1200! 624,1220 656,1320 740,1440! 800,1350 822,1260! 880,1230 900,1130! 976,1100 1000,1010! 1080,990 1120,910! 1210,890 1270,850 1310,770!')
  bold(() => r('E', rock), 6)
  within(rock, () => {
    // layers of stone, each a ledge of its own, the seams a little askew; blocks in the upper ones
    const seam = t => O(t)
    const beds = [['L', '150,880 300,896 460,880 620,936 800,926 960,950 1120,904 1350,900'], ['E', '250,1010 400,1030 560,990 720,1000 880,1030 1040,996 1250,976'], ['L', '350,1070 500,1088 640,1120 780,1106 900,1076 1100,1090'], ['E', '450,1220 600,1206 720,1176 820,1200 1000,1216'], ['L', '520,1306 660,1318 760,1300 940,1312']]
    r('S', B('150,700! 1350,700! 1350,1000! 150,1000!'))
    for (const [c, t] of beds) { const p = nums(t); r(c, B([...p.map((q, i) => i && i < p.length - 1 ? q : Object.assign([...q], { corner: true })), Object.assign([p.at(-1)[0], 1500], { corner: true }), Object.assign([p[0][0], 1500], { corner: true })]), 6) }
    for (const t of ['470,900 456,940 480,966', '740,922 760,960 744,1012', '1000,926 1020,960 1006,984', '620,1000 600,1036 622,1060', '900,994 880,1040 900,1092', '560,1100 590,1140 576,1170', '780,1112 760,1160 790,1208', '690,1200 676,1240 696,1270']) ink(O(t), 5)
    r('B', B('150,700! 1350,700! 1350,850! 1260,820 1190,880! 1090,840 1000,900! 900,850 800,910! 690,860 590,910! 480,850 390,890! 300,830 230,860! 190,830 150,840!')) }); ink(rock, 15)
  for (const t of ['520,950 580,944', '810,970 880,976', '1080,956 1130,936', '680,1050 750,1056', '940,1050 980,1040', '620,1160 660,1150', '820,1150 860,1140', '730,1250 780,1256']) ink(O(t), 4.5)
  // roots reach out of the turf
  bold(() => { for (const [t, w] of [['326,820 312,900 336,960 310,1040', 20], ['596,850 580,930 604,980 588,1050', 20], ['892,850 908,940 884,1010 900,1100', 20], ['1150,840 1136,900 1158,950 1140,1010', 19]]) r('B', LOCK(t, w, .15, .9)) }, 2)
  // the lawn
  const top = B('150,770! 200,690 360,640 560,620 940,620 1140,640 1300,690 1350,770! 1310,836 1262,790! 1210,870 1150,806! 1100,880 1030,820! 960,900 890,826! 820,912 740,832! 660,904 590,824! 520,890 450,814! 390,872 320,804! 270,856 220,796! 180,820')
  bold(() => r('G', top), 6)
  // the big tree
  bold(() => { r('B', B('250,740! 286,700 290,620 280,540! 350,540! 344,620 352,700 392,744! 340,734 320,750! 300,734')); r('M', LOBES('190,540 160,450 200,360 290,310 390,330 450,410 450,500 380,570 280,580', 96, .46)) }, 5); leafy(270, 420, 1.2); leafy(350, 490, 1.2)
  // the cottage
  bold(() => { r('E', Q(1112, 330, 66, 200)); r('S', B('940,560! 1210,560! 1204,740! 946,740!')); const roof = B('900,586! 950,520 990,440! 1160,440! 1200,520 1250,586!'); r('R', roof); within(roof, () => rows(900, 476, 360, 100, 52, 38)); ink(roof, 6); r('E', RR(1098, 312, 94, 36, 8)) }, 5)
  r('B', ARCH(1040, 622, 76, 118)); dot(1100, 696, 6); for (const x of [990, 1164]) { r('Y', RR(x - 29, 624, 58, 64, 5)); ink(L([[x - 14, 668], [x + 12, 640]]), 4); ink(L([[x - 38, 700], [x + 38, 700]]), 8) }
  pen(4, () => r('S', LOBES('1130,296 1106,250 1130,206 1200,200 1230,150 1320,140 1370,190 1330,240 1250,250 1200,284', 66, .5)))
  // the mill
  at('mill', 100, 44, 1, 0, () => {
    bold(() => { r('S', B('430,700! 460,520 480,360! 640,360! 660,520 690,700! 560,722')); r('R', B('460,370! 480,280 560,220 640,280 660,370! 560,390')); r('B', RR(440, 520, 240, 30, 8)) }, 5); r('B', B('520,706! 520,630 560,600 600,630 600,706! 560,712')); dot(586, 664, 6); r('Y', ARCH(530, 420, 60, 76)); ink(L('560,424 560,494'), 5); chips([[490, 590, 40], [640, 600, 44], [640, 656, 50], [484, 664, 44]], 24)
    at('sails', 560, 316, 1.08, 20, () => { bold(() => { for (const a of [0, 90, 180, 270]) at('sail', 0, 0, 1, a, () => { r('Y', P('4,-60 74,-66 82,-270 4,-262')); ink(L('0,0 0,-280'), 11) }) }, 3); for (const a of [0, 90, 180, 270]) at('lat', 0, 0, 1, a, () => { each(4, i => ink(L([[14, -96 - i * 44], [66, -98 - i * 45]]), 4)); ink(L('40,-84 42,-250'), 4) }); r('R', E(0, 0, 28)) }) })
  // the path from door to door
  r('S', B('622,756! 700,756! 760,790 880,786 980,770 1040,742! 1118,742! 1080,790 960,824 800,826 680,806'), 5); for (const [x, y, w] of [[720, 790, 24], [830, 806, 28], [950, 794, 26], [1040, 774, 22]]) ink(E(x, y, w, 8), 4)
  wisps(480, 740, .8); wisps(230, 754, .8); wisps(850, 730, .8); wisps(930, 850, .7); wisps(400, 800, .7)
  // clouds the island floats on
  bold(() => r('S', LOBES('470,1530 480,1440 580,1390 700,1420 800,1390 920,1360 1010,1430 1040,1530', 96, .5, [])), 3); pen(5, () => { r('S', LOBES('-60,1430 60,1350 200,1340 330,1410 440,1450 520,1520', 100, .5, '520,1540 -60,1540')); r('S', LOBES('1000,1530 1060,1440 1190,1380 1330,1400 1440,1350 1560,1390', 100, .5, '1560,1540 1000,1540')) }); for (const [x, y] of [[170, 1440], [700, 1490], [860, 1460], [1260, 1470]]) ink(ARC(x, y, 42, 200, 330), 5)
}),
scene('spellbook', 'The Living Spellbook', () => {
  bg('U', 4); pen(4, () => { r('Y', E(760, 480, 400)); puff(130, 560, 380, 110, 1); puff(1390, 470, 340, 100, 0) }); ink(E(590, 190, 26), 4); ink(E(1040, 270, 30), 4); ink(E(1098, 396, 17), 4); ink(E(446, 560, 24), 4); 
  for (const [x, y, q, t] of [[140, 150, 54, -80], [330, 70, 34, -100], [1400, 170, 50, -96], [1230, 70, 32, -80], [90, 330, 34, -84]]) r('Y', STAR(x, y, q, 5, .5, t), 4); for (const [x, y] of [[250, 220], [60, 60], [1290, 260], [1450, 320], [1130, 60], [230, 380]]) dot(x, y, 7)
  // table
  land('B', '-10,1160 1510,1160', 1510, 5); for (const t of ['-10,1330 60,1330', '1440,1330 1510,1330']) ink(L(t), 4); ink(O('20,1240 60,1246 100,1238'), 4); ink(O('60,1480 200,1486 330,1478'), 4); ink(O('1150,1484 1300,1478 1440,1486'), 4)
  // book: cover, page blocks
  bold(() => r('R', B('100,1120! 220,1080! 1280,1080! 1400,1120! 1450,1410! 810,1446 750,1474 690,1446 50,1410!')), 6)
  bold(() => { r('S', B('750,1130! 640,1070 440,1060 210,1100! 120,1350! 400,1320 620,1340 750,1410!')); r('S', B('750,1130! 860,1070 1060,1060 1290,1100! 1380,1350! 1100,1320 880,1340 750,1410!')) }, 4)
  ink(O('112,1368 400,1340 620,1360 750,1432'), 5); ink(O('1388,1368 1100,1340 880,1360 750,1432'), 5); ink(L('750,1130 750,1408'), 6)
  for (const t of ['172,1236 230,1226', '160,1284 270,1264 330,1262', '1328,1236 1270,1226', '1340,1284 1230,1264 1170,1262']) ink(O(t), 5)
  // the ship: masts, sails that belly forward, flags, then the hull with its castle and rail
  at('ship', 770, 940, 1.04, -4, () => {
    // rigging
    ink(L('330,-140 150,-620'), 5); ink(L('-250,-190 -110,-540'), 5)
    bold(() => { r('B', P('-124,-60 -118,-560 -96,-560 -88,-60')); r('B', P('116,-60 124,-690 148,-690 156,-60')); r('B', P('250,-128 440,-236 450,-216 270,-90')) }, 3)
    const sail = (c, x, y, w, h, b) => { const o = B(`${x - w / 2},${y}! ${x},${y + 14} ${x + w / 2},${y}! ${x + w / 2 + b * 1.1},${y + h * .5} ${x + w / 2 + 14},${y + h}! ${x + b * .4},${y + h - 26} ${x - w / 2 - 14},${y + h}! ${x - w / 2 + b * .8},${y + h * .5}`); r(c, o); return o }
    bold(() => { r('S', B('176,-560! 250,-420 350,-300 424,-236! 300,-230 196,-250! 214,-400')) }, 4)
    bold(() => { for (const [c, x, y, w, h, b] of [['S', -108, -530, 170, 150, 34], ['S', -106, -366, 230, 190, 44], ['S', 134, -650, 180, 160, 36], ['S', 134, -474, 250, 230, 50]]) sail(c, x, y, w, h, b) }, 4)
    r('R', STAR(176, -350, 52, 5, .5, -86)); for (const [x, y] of [[-150, -480], [-160, -300], [90, -600], [70, -420]]) ink(O([[x, y], [x + 20, y + 34], [x + 16, y + 70]]), 5)
    bold(() => { r('R', B('136,-694! 136,-760! 90,-776 40,-752 -10,-770! 0,-742 -14,-716! 40,-704 90,-722')); r('R', B('-107,-564! -107,-620! -150,-634 -190,-612 -230,-628! -222,-604 -232,-582! -190,-570 -150,-586')) }, 3)
    const hull = B('-330,-220! -200,-216! -186,-120! 0,-96 160,-104 320,-150! 300,-60 250,40 200,110! -230,110! -290,20 -320,-100')
    bold(() => r('B', hull), 6); within(hull, () => { r('O', B('-340,-120! -190,-90 0,-66 170,-72 340,-124! 340,-86 170,-32 0,-26 -190,-50 -340,-76!')); for (const t of ['-320,-10 -100,28 100,22 280,-10', '-300,50 -100,76 100,70 240,46']) ink(O(t), 5) }); ink(hull, 6)
    bold(() => r('Y', B('-344,-244! -190,-240! -190,-212! -344,-216!')), 3); ink(ARCH(-300, -190, 40, 54), 5); ink(ARCH(-246, -186, 40, 54), 5)
    for (const x of [-130, -40, 50, 140]) r('Y', E(x, 24 - Math.abs(x - 10) * .06, 25)) })
  // the sea wells up out of the pages and spills over them
  // one breaker: up its long back, over the crest, a hooked tip, and down the hollow face
  const wave = (c, x, y, w, h, f = 1) => { const m = t => nums(t).map(([a, b], i) => { const v = [x + f * a * w, y + b * h]; if ([0, 6, 11].includes(i)) v.corner = true; return v }), o = [...O(m('-.62,.6 -.42,.1 -.2,-.46 .06,-.86 .32,-.98 .54,-.8 .6,-.44 .48,-.58 .36,-.5 .32,-.24 .42,.1 .7,.6')), ['L', x + f * w * .7, y + 500], ['L', x - f * w * .62, y + 500], ['Z']]
    r(c, o, 9); ink(O(m('-.36,.4 -.2,-.06 .02,-.48 .3,-.72 .46,-.7')), 5); ink(O(m('-.14,.5 -.04,.1 .14,-.24')), 5) }
  // the water ends in tongues that run down the pages
  const sea = B('90,600! 1420,600! 1380,1000! 1340,1080 1270,1140 1200,1130 1140,1150 1100,1216 1040,1246 980,1220 940,1180 880,1190 830,1260 760,1306 690,1268 640,1200 580,1186 530,1230 470,1262 410,1226 370,1160 300,1140 230,1146 160,1080 130,1000!')
  bold(() => within(sea, () => { for (const [x, y, w, h] of [[330, 1010, 340, 190], [650, 1000, 330, 120], [1128, 1010, 350, 200], [900, 1010, 330, 130]]) wave('K', x, y, w, h); r('U', B('120,1086! 400,1040 750,1030 1100,1042 1230,1084! 1230,1500! 120,1500!'), 5) }), 4)
  bold(() => within(sea, () => { for (const [x, y, w, h] of [[256, 1100, 250, 110], [1130, 1106, 270, 120], [500, 1110, 340, 150], [840, 1110, 380, 170]]) wave('M', x, y, w, h)
    r('K', B('90,1080! 200,1110 320,1090 450,1120 600,1140 760,1150 900,1130 1060,1120 1200,1090 1400,1080! 1400,1500! 90,1500!'), 9) }), 4)
  for (const t of ['250,1116 300,1108 350,1118', '420,1160 480,1150 540,1164', '610,1168 660,1176 710,1172', '740,1200 780,1206 820,1198', '850,1160 910,1152 960,1158', '1010,1180 1060,1172 1110,1160', '1190,1112 1240,1104 1290,1106', '450,1206 480,1212 510,1204']) ink(O(t), 5)
  // a fish leaps from the page, stars and drops of ink fly up with it
  at('fish', 226, 738, 1.26, -38, () => { bold(() => { r('Y', B('-64,-4! -110,-54 -150,-60! -132,0 -146,58! -104,46')); r('Y', B('-30,-44! -10,-90 50,-84! 40,-60 46,-40!')); r('O', B('-76,0! -40,-46 20,-58 80,-36 112,4! 80,36 20,52 -40,40')); }, 4); ink(O('54,-44 40,-4 56,40'), 5); spark(80, -8, 9, 10); ink(O('108,8 96,14 88,12'), 5); for (const [x, y] of [[-20, -20], [10, -24], [-38, 2], [-8, 0], [22, -4]]) ink(O([[x + 6, y - 9], [x - 5, y], [x + 6, y + 9]]), 4); r('Y', B('40,8! 14,12 -14,28 -34,52! -20,56 -12,66! 4,66 14,74! 34,58 46,30!'), 5); ink(O('32,20 12,32 -8,56'), 4); ink(O('38,26 28,42 16,62'), 4) })
  
  for (const [x, y, q] of [[1330, 690, 66], [1430, 860, 48], [1440, 1010, 30]]) { const p = Array.from({ length: 8 }, (_, i) => { const v = pol(x, y, i % 2 ? q * .3 : q * (i % 4 ? .78 : 1.1), i * 45 - 90); if (i % 2 === 0) v.corner = true; return v }); if (q > 40) r('Y', B(p), 5); else ink(B(p), 5) }
  for (const [x, y] of [[1410, 760], [1440, 660]]) ink(E(x, y, 9), 5)
  // a ribbon between the pages
  bold(() => r('P', B('726,1436! 774,1436! 784,1540! 716,1540!')), 3)
})
]
