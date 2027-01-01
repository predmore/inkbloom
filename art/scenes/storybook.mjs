import { ARC, ARCH, B, E, F, L, O, P, PET, Q, RR, SEC, STAR, T, along, at, bg, birds, bold, dot, each, ink, land, leaf, pair, pairInk, pane, pen, pol, r, ripple, scene, short, ticks, turned, within } from '../kit.mjs'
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
const hair = (list, w = 3, lines = [-.4, 0, .4], peak = .4, from = .5, k = 4) => bold(() => list.forEach(([t, q, c, l = lines, end = .8], i) => { const s = LOCK(t, q, peak, from), thin = q < 45; r(c, s); within(s, () => comb(t, q, thin && l.length > 1 ? [i % 2 ? .3 : -.3] : l, thin ? .26 : .1, end, k, peak, from)) }), w)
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
// Single stones or bricks in a wall, [x, y, w] each, as two open strokes: the wall stays one area.
const chips = (list, h = 25, k = 4) => ink(list.flatMap(([x, y, w = 58]) => { const a = w / 2, b = h / 2; return [...O(`${x - a},${y + b * .3} ${x - a},${y - b * .3} ${x - a * .8},${y - b} ${x - a * .3},${y - b} ${x + a * .5},${y - b}`), ...O(`${x + a},${y - b * .2} ${x + a},${y + b * .3} ${x + a * .8},${y + b} ${x + a * .3},${y + b} ${x - a * .4},${y + b}`)] }), k)
// Rows of open scallops: thatch, tiles, scales, feathers as texture; cut them with within().
const rows = (x, y, w, h, q, step = q * .8, skip = 0, k = 4) => each(Math.round(h / step), j => each(Math.round(w / q) + 1, i => { if (skip && (i * 7 + j * 5) % skip === 0) return; const u = x + i * q + (j % 2 ? q / 2 : 0), v = y + j * step; ink(O(`${u - q * .4},${v - q * .3} ${u - q * .26},${v + q * .06} ${u},${v + q * .2} ${u + q * .26},${v + q * .06} ${u + q * .4},${v - q * .3}`), k) }))
// Lays a flat shape on a surface f(u, v) -> [x, y]: a pattern on a waving carpet, patches on a quilt.
const warpB = (sh, f, n = 12) => { const out = []; let p = null, s0 = null; for (const [o, ...v] of sh) {
  if (o === 'M') { out.push(['M', ...f(...v)]); p = s0 = v } else if (o === 'Z') { const a = p; if (Math.hypot(a[0] - s0[0], a[1] - s0[1]) > 1e-6) for (let k = 1; k < n; k++) out.push(['L', ...f(a[0] + (s0[0] - a[0]) * k / n, a[1] + (s0[1] - a[1]) * k / n)]); out.push(['Z']) }
  else if (o === 'L') { for (let k = 1; k <= n; k++) out.push(['L', ...f(p[0] + (v[0] - p[0]) * k / n, p[1] + (v[1] - p[1]) * k / n)]); p = v }
  else { for (let k = 1; k <= n; k++) { const t = k / n, w = 1 - t, a = w * w * w, b = 3 * w * w * t, c = 3 * w * t * t, e = t * t * t; out.push(['L', ...f(a * p[0] + b * v[0] + c * v[2] + e * v[4], a * p[1] + b * v[1] + c * v[3] + e * v[5])]) } p = v.slice(4) } } return out }
// Two folds in a cloud: arcs that lean on each other like the lobes of its edge. f mirrors them.
const billow = (x, y, w, f = 1, k = 5) => ink([...O([[x - w * f, y + w * .1], [x - w * .82 * f, y - w * .42], [x - w * .3 * f, y - w * .6], [x + w * .12 * f, y - w * .34], [x + w * .2 * f, y + w * .06]]), ...O([[x + w * .3 * f, y - w * .18], [x + w * .62 * f, y - w * .32], [x + w * .94 * f, y - w * .12], [x + w * f, y + w * .16]])], k)
// A line that swells from nothing at its start to w at its end.
const swell = (t, w) => { const p = way(t), side = s => Array.from({ length: 21 }, (_, i) => { const u = i / 20, [x, y, dx, dy] = p.at(u), h = w / 2 * Math.min(1, u * 2.4) * s; return [x - dy * h, y + dx * h] }); ink(L([...side(1), ...side(-1).reverse()]).concat([['Z']]), 1, true) }
// ---- storyA
// A foxglove: a stem with bells that hang to both sides, larger below.
const gloveSA = (x, y, k = 1, c = 'P', c2 = c, lean = 0, list = [[-470, .62, 1], [-400, .72, -1], [-300, .86, 1], [-215, .94, -1]]) => at('glove', x, y, k, lean, () => {
  ink(O('0,0 6,-300 0,-600'), 8); bold(() => { r('G', LOCK('0,-10 70,-90 176,-110', 34, .45, .3)); r('G', LOCK('0,-10 -70,-80 -170,-90', 34, .45, .3)); r('G', B('0,-660! 30,-600 26,-556 0,-520 -26,-556 -30,-600')) }, 2)
  for (const [v, q, f] of list) at('bell', 0, v, [f * q, q], -30 * f, () => { bold(() => r(f > 0 ? c : c2, B('-22,-4! -42,46 -52,104 -80,144! -72,172 -40,172 -28,154! -18,186 18,186 28,154! 40,172 72,172 80,144! 52,104 42,46 22,-6! 0,-18')), 2); for (const [a, b] of [[-20, 128], [12, 120], [-2, 92]]) dot(a, b, 6) }) })
// An open rose: a round crown of petals about a wound heart.
const roseSA = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('rose', x, y, q / 100, a, () => {
  bold(() => r(c, LOBES(Array.from({ length: 6 }, (_, i) => pol(0, 0, 76, i * 60 + 10)), 76, .42)), 3); each(6, i => ink(O([pol(0, 0, 83, i * 60 + 12), pol(0, 0, 77, i * 60 + 22), pol(0, 0, 72, i * 60 + 38)]), 4))
  r(c2, LOBES(Array.from({ length: 5 }, (_, i) => pol(0, 0, 41, i * 72)), 49, .4)); ink(O('-15,4 -13,-13 4,-17 17,-5 13,11 0,15 -5,4'), 5) })
// A small four-pointed gleam.
const gleamSA = (x, y, q) => ink(B(`${x},${y - q}! ${x + q * .16},${y - q * .16} ${x + q * .7},${y}! ${x + q * .16},${y + q * .16} ${x},${y + q}! ${x - q * .16},${y + q * .16} ${x - q * .7},${y}! ${x - q * .16},${y - q * .16}`), 5)
// Scales along a tapering tail, as lines: every arch springs from the crowns of the two before it.
const scalesSA = (t, w, n, cols, k = 5) => { const p = way(t), l = p.all / n, W = u => { const f = Math.min(w.length - 1.0001, u * (w.length - 1)), j = Math.floor(f); return w[j] + (w[j + 1] - w[j]) * (f - j) }
  each(n, j => { const u = j / n, v = Math.min(1, (j + 1) / n), h = 2 / cols; each(cols + 1, i => { const m = (i - cols / 2 + (j % 2 ? .5 : 0)) * h, at2 = (q, f) => { const s = u + (v - u) * q, [x, y, dx, dy] = p.at(s), g = W(s) * f; return [x - dy * g, y + dx * g] }; ink(O([at2(0, m - h / 2), at2(.5, m - h * .43), at2(.85, m - h * .24), at2(1, m), at2(.85, m + h * .24), at2(.5, m + h * .43), at2(0, m + h / 2)]), k) }) }) }
// A fan shell, its hinge at 0,0, opening upwards.
const shellSA = (x, y, q, c = 'P', a = 0) => at('shell', x, y, q / 100, a, () => { const p = Array.from({ length: 6 }, (_, i) => pol(0, 0, 100, -158 + i * 27.2)), rays = q < 70 ? [-118, -90, -62] : [-136, -113, -90, -67, -44]; bold(() => r(c, [['M', -26, 26], ['L', -20, 2], ['L', ...p[0]], ...LOBES(p, 50, .42, []).slice(1, -1), ['L', 20, 2], ['L', 26, 26], ['C', 10, 34, -10, 34, -26, 26], ['Z']]), 3); ink(O('-10,6 0,8 10,6'), 5); for (const t of rays) ink(L([pol(0, 0, 30, t), pol(0, 0, 86, t)]), 5) })
// A sea star with round arms.
const seaStarSA = (x, y, q, c = 'O', a = 0) => at('seastar', x, y, q / 100, a, () => { bold(() => r(c, B(Array.from({ length: 5 }, (_, i) => [[34, -36, 1], [76, -15], [100, -9], [104, 6], [96, 14], [72, 17]].map(([d, t, k]) => { const v = pol(0, 0, d, i * 72 - 90 + t); if (k) v.corner = true; return v })).flat())), 3); each(5, i => { for (const d of [18, 44, 70]) { const [u, v] = pol(0, 0, d, i * 72 - 90); dot(u, v, 5) } }) })
// An ivy leaf of five points, hanging from 0,0, with its veins.
const ivySA = (x, y, q, c = 'G', a = 0) => at('ivy', x, y, q / 100, a, () => { bold(() => r(c, B('0,0! -30,-24 -66,-20! -58,14 -84,40! -50,54 -40,76! -20,80 0,124! 20,80 40,76! 50,54 84,40! 58,14 66,-20! 30,-24')), 2); ink(L('0,24 0,82'), 5); ink(L('-4,46 -32,38'), 4); ink(L('4,46 32,38'), 4) })
// A small round songbird that looks to the left; its feet stand at 0,0.
const birdSA = (x, y, k = 1, c = 'U', c2 = 'O', f = 1) => at('songbird', x, y, [k * f, k], 0, () => { ink(L('-6,-14 -10,0'), 7); ink(L('18,-14 20,0'), 7); bold(() => { r(c, B('60,-60! 130,-50 170,-24! 130,-10 60,-20!')); r(c, B('-74,-110 -56,-154 -10,-160 26,-126 64,-80 70,-40 30,-12 -20,-10 -64,-36')); }, 3); ink(P('-68,-126 -106,-110 -69,-98'), 6, true); r(c2, B('-68,-84! -40,-88 -16,-66 -8,-14! -40,-16 -62,-36')); r(c, B('0,-86! 40,-84 84,-50 96,-26! 50,-24 14,-44'), 6); ink(O('36,-60 58,-48 74,-34'), 4); spark(-38, -118, 9, 11) })
// A ribbon of smoke cut lengthwise into bands: path, half widths, [color, from, to] of each band across it (-1 to 1).
const smokeSA = (t, w, cs, k = 5) => { const p = way(t), n = 46, W = u => { const f = Math.min(w.length - 1.0001, u * (w.length - 1)), j = Math.floor(f), e = f - j, g = e * e * (3 - 2 * e); return w[j] + (w[j + 1] - w[j]) * g }, side = f => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, [x, y, dx, dy] = p.at(u); return [x - dy * W(u) * f, y + dx * W(u) * f] }), strip = (a, b) => { const l = side(a), m = side(b).reverse(); l[0].corner = l.at(-1).corner = m[0].corner = m.at(-1).corner = true; return B([...l, ...m]) }
  bold(() => r(cs[0][0], strip(-1, 1)), 5); for (const [c, a, b] of cs) r(c, strip(a, b), k); ink(O(side(-1)), 7); ink(O(side(1)), 7); return p }
// A braid: three strands that cross in the middle, seen as a row of leaning lobes on either side. `w` half width at 0 to 1.
const braidSA = (t, w, n, c, c2 = c, k = 5) => { const p = way(t), l = 1 / n, body = B([...Array.from({ length: 25 }, (_, i) => { const u = i / 24, [x, y, dx, dy] = p.at(u), g = w(u) * (u < .11 ? .8 : .5); return [x - dy * g, y + dx * g] }), ...Array.from({ length: 25 }, (_, i) => { const u = 1 - i / 24, [x, y, dx, dy] = p.at(u), g = w(u) * (u < .11 ? .8 : .5); return [x + dy * g, y - dx * g] })])
  bold(() => { r(c, body, 4); each(n, i => { if (i < 3) return r(c, E(...p.at(.1).slice(0, 2), 2), 0); const s = i % 2 ? 1 : -1, u0 = i * l, at2 = (a, f) => { const u = Math.max(0, Math.min(1, u0 + a * l)), [x, y, dx, dy] = p.at(u), g = w(u) * f * s; return [x - dy * g, y + dx * g] }, c0 = (a, f) => Object.assign(at2(a, f), { corner: true })
    r(i % 2 ? c2 : c, B([c0(-.5, .5), at2(-.1, .92), at2(.6, 1.02), at2(1.2, .84), at2(1.75, .3), c0(2.05, -.34), at2(1.3, -.3), at2(.6, -.06), at2(0, .18)]), k); ink(O([at2(.3, .72), at2(.9, .5), at2(1.45, .08)]), 4) }) }, 4) }
// A quill feather from a to b, bent by `bow`, round at its end, with its shaft and a few barbs.
const quillSA = (c, a, b, w, bow = .1, k = 5) => { const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bow], p = way([a, m, b]), pr = [.5, .72, .88, .98, 1, .9, .58], us = [0, .2, .4, .6, .78, .9, .975], s = f => us.map((u, i) => { const [x, y, dx, dy] = p.at(u); return [x - dy * w * pr[i] * f, y + dx * w * pr[i] * f] }), l = s(1), q = s(-1).reverse(); l[0].corner = true; q.at(-1).corner = true
  r(c, B([...l, p.at(1).slice(0, 2), ...q]), k); ink(O(Array.from({ length: 7 }, (_, i) => p.at(.05 + i * .13).slice(0, 2))), 4); for (const [u, f] of [[.66, 1], [.74, -1], [.56, -1]]) { const [x, y, dx, dy] = p.at(u), h = w * .62; ink(L([[x, y], [x - dy * h * f + dx * h * .7, y + dx * h * f + dy * h * .7]]), 4) } }
// Plank lines of a door from y0 to y1 that break off before the hinges and knobs in `gaps`: the door stays one area.
const plankSA = (xs, y0, y1, gaps, w = 5) => xs.forEach((x, i) => { let a = y0; for (const [g0, g1, only] of [...gaps, [y1, y1]]) { if (only !== undefined && only !== i) continue; ink(L([[x, a], [x, g0]]), w); a = g1 } })
// A coin with its edge: one area, the rim of its face and a ring in ink.
const coinC = (x, y, a, b, t = 0, h = 11) => at('coin', x, y, 1, t, () => { r('Y', [['M', -a, 0], ['C', -a, -b * 1.33, a, -b * 1.33, a, 0], ['L', a, h], ['C', a, h + b * 1.33, -a, h + b * 1.33, -a, h], ['Z']], 6); ink([['M', -a, 0], ['C', -a, b * 1.33, a, b * 1.33, a, 0]], 4); for (const f of [0, 180]) ink(O(Array.from({ length: 8 }, (_, i) => { const t = (f + 20 + i * 18) * Math.PI / 180; return [Math.cos(t) * a * .6, Math.sin(t) * b * .56] })), 4) })
// A bird's foot: three toes; draw it before the feathers that cover its top.
const footC = (c, x, y, k = 1, a = 0) => at('foot', x, y, k, a, () => { r(c, B('-20,-40! -24,-8 -40,8 -44,24 -34,32 -22,26 -15,12! -13,30 -8,42 0,46 8,42 13,30 15,12! 22,26 34,32 44,24 40,8 24,-8 20,-40!'), 5) })
const ripple2C = (x, y, w) => ink(O([[x - w, y], [x - w / 2, y - 9], [x, y], [x + w / 2, y - 9], [x + w, y]]), 4)
// A starfish: five soft arms.
const STARC = (x, y, q, h, t = -90) => Array.from({ length: 5 }, (_, i) => [pol(x, y, q * .94, t - 6 + i * 72), pol(x, y, q, t + i * 72), pol(x, y, q * .94, t + 6 + i * 72), pol(x, y, h * 1.5, t + 20 + i * 72), pol(x, y, h * 1.12, t + 36 + i * 72), pol(x, y, h * 1.5, t + 52 + i * 72)]).flat()
export default [
scene('dragon', 'The Gentle Dragon', () => {
  bg('K', 4)
  // far country: hills and a small castle on either side of the wings
  pen(4, () => { r('Y', E(134, 150, 84)); puff(1430, 190, 230, 80, 1, 'S'); land('M', '-10,960 160,900 380,960 700,1000 1100,960 1330,890 1510,950', 1200)
    r('S', Q(60, 850, 60, 120)); r('R', P([[46, 850], [90, 760], [134, 850]])); r('S', P([[120, 970], [120, 890], [140, 890], [140, 906], [160, 906], [160, 890], [180, 890], [180, 906], [200, 906], [200, 890], [220, 890], [220, 970]])); r('S', Q(214, 820, 64, 160)); r('R', P([[198, 820], [246, 716], [294, 820]]))
    for (const [x, y, q] of [[1390, 860, 84], [1240, 930, 50]]) { r('G', LOBES([[x, y - q * 1.3], [x + q, y - q * .3], [x + q * .8, y + q * .7], [x - q * .8, y + q * .7], [x - q, y - q * .3]], q * .8, .44)) } })
  leafy(1390, 850, 1); land('M', '1040,1016 1260,990 1510,1000', 1200, 4)
  ink(ARCH(238, 862, 16, 34), 3, true); ink(ARCH(82, 882, 16, 30), 3, true)
  // wings: an arm with a claw at its wrist, long fingers, the skin between them
  const wr = [450, 196], tips = ['700,452', '624,622', '506,756', '366,860'], mem = [['690,452', '640,500 618,556 624,622'], ['624,622', '570,634 520,684 506,756'], ['506,756', '446,756 390,796 366,860'], ['366,860', '300,810 230,830 150,900']]
  for (const f of [1, -1]) at('wing', 750, 0, [f, 1], 0, () => {
    bold(() => { r('O', B('450,190! 540,250 630,340 700,452! 640,496 616,556 624,622! 450,400')); r('Y', B('450,190! 560,380 624,622! 570,634 520,684 506,756! 460,480')); r('O', B('450,190! 510,480 506,756! 446,756 390,796 366,860! 390,520')); r('Y', B('450,190! 410,500 366,860! 300,810 220,830 130,920! 130,760! 230,560 340,380!')) }, 5)
    for (const t of ['450,190! 560,380 624,622!', '450,190! 510,480 506,756!', '450,190! 410,500 366,860!']) ink(O(t), 11)
    bold(() => { r('G', B('100,600! 220,480 330,350 420,230 408,150 440,80! 474,130 490,180 560,236 640,330 704,456! 620,370 540,290 474,256! 410,390 330,540 230,710 130,820!')) }, 4)
    for (const t of ['560,430 588,520', '556,560 566,610', '470,520 474,640', '390,640 372,740', '330,640 290,740']) ink(O(t), 4) })
  // neck, shoulders and forearms in one
  const body = B('600,640! 590,800 545,890 450,934 384,980 382,1020 408,1064 424,1160! 1076,1160! 1092,1064 1118,1020 1116,980 1050,934 955,890 910,800 900,640!')
  bold(() => r('G', body), 6)
  const belly = B('640,640! 640,800 624,920 630,1040 650,1160! 850,1160! 870,1040 876,920 860,800 860,640!'); r('S', belly); within(belly, () => { for (const y of [880, 950, 1024]) ink(O(`580,${y - 12} 660,${y + 14} 750,${y + 22} 840,${y + 14} 920,${y - 12}`), 6) }); ink(belly, 6)
  for (const f of [1, -1]) at('skin', 750, 0, [f, 1], 0, () => { for (const [x, y] of [[170, 930], [252, 950], [262, 1016], [310, 1042]]) ink(O(`${x - 20},${y - 8} ${x - 10},${y + 10} ${x + 10},${y + 10} ${x + 20},${y - 8}`), 4) })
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
      at('iris', 0, 0, 1, 0, () => r('Y', E(120, -30, 48, 57), 7)); spark(114, -26, 21, 34, -.3 * f); ink(O('58,-46 82,-92 128,-108 174,-86 194,-34'), 12); ink(O('74,-116 120,-144 176,-126'), 7); ink(O('78,24 124,42 170,22'), 4)
      ink(B('56,176! 74,146 106,152 112,178! 92,172 72,176'), 6, true); ink(O('40,150 66,118 108,122 130,150'), 5); ink(O('196,208 170,250 100,276 0,282'), 9); ink(O('178,188 196,206 200,232'), 6); at('fang', 0, 0, 1, 0, () => r('S', B('94,281! 102,302 122,320! 142,300 150,266! 124,275'), 6)); for (const [x, y] of [[170, 100], [150, 130], [186, 140]]) ink(O(`${x - 14},${y - 6} ${x},${y + 8} ${x + 14},${y - 6}`), 4) })
    ink(O('-40,316 0,324 40,316'), 4)
  })
  // the wall
  bold(() => r('S', Q(-20, 1130, 1540, 66)), 4); for (const x of [150, 330, 750, 1180, 1360]) ink(L([[x, 1130], [x, 1196]]), 5)
  r('E', Q(-10, 1190, 1520, 330)); each(4, j => { const y = 1196 + j * 84, off = [-120, -30, -130, -220][j]; let x = -20 + off; each(8, i => { const w = [230, 190, 250, 210, 270][(i + j * 2) % 5]; r((i + j) % 3 === 0 ? 'S' : 'E', RR(x, y, w, 84, 7), 5); x += w }) })
  // ivy, a visitor
  at('ivymass', 0, 0, 1, 0, () => bold(() => r('G', LOBES([[1530, 1150], [1420, 1160], [1290, 1190], [1236, 1280], [1180, 1350], [1080, 1390], [1010, 1450], [1000, 1530], [1540, 1530]], 74, .42)), 3))
  for (const [x, y, q, t, c] of [[1436, 1172, 78, 8, 'M'], [1316, 1212, 74, 34, 'M'], [1450, 1312, 78, -14, 'M'], [1318, 1334, 76, 16, 'M'], [1420, 1446, 76, -4, 'M'], [1204, 1372, 72, 20, 'M'], [1266, 1462, 72, -10, 'M'], [1090, 1420, 74, 24, 'M']]) ivySA(x, y, q, c, t)
  birdSA(196, 1128, .92, 'U', 'O', -1)
  // paws over the edge
  for (const f of [1, -1]) at('paw', 750, 0, [f, 1], 0, () => { for (const [x, y] of [[160, 1226], [240, 1230], [320, 1214]]) at('claw', x, y, 1, 0, () => r('Y', B('-27,-20! -24,22 0,64! 24,22 27,-20!'), 7))
    const rim = '198,1100! 160,1118 128,1150 118,1186 132,1218 158,1236 190,1230 206,1200! 212,1226 240,1238 272,1226 286,1190! 296,1214 318,1222 344,1206 358,1172 350,1136 327,1104!', paw = B(rim + ' 300,1088 262,1082 226,1088'); limb('G', paw, rim, 16); swell(`166,956 182,1010 194,1060 198,1102`, 14); ink(L('206,1200 208,1156'), 6); ink(L('286,1190 280,1150'), 6) })
}),
scene('mushroomhouse', 'Mushroom House', () => {
  bg('K', 4)
  pen(4, () => { for (const [x, y, w, c] of [[90, 700, 190, 'M'], [1420, 660, 200, 'M'], [250, 850, 112, 'G']]) { r('B', B(`${x - 22},1080! ${x - 14},900 ${x - 24},${y + 40}! ${x + 24},${y + 40}! ${x + 14},900 ${x + 26},1080!`)); r(c, LOBES([[x, y - w * 1.1], [x + w * .8, y - w * .5], [x + w * .9, y + w * .4], [x + w * .2, y + w * .8], [x - w * .6, y + w * .7], [x - w * .9, y]], w * .62, .42)); leafy(x - w * .1, y - w * .1, w / 150) } })
  land('G', '-10,1040 300,1000 750,1030 1200,1000 1510,1050', 1510, 5)
  pen(4, () => { r('S', LOBES('1090,60 1130,10 1230,10 1330,50 1400,140 1360,210 1280,190 1230,120 1140,100', 74, .5)) })
  bold(() => { r('E', B('990,360! 1000,120! 1112,120! 1112,420!')); r('E', RR(980, 78, 152, 48, 10)) }, 4); chips([[1032, 150], [1086, 182, 36], [1074, 214]], 24)
  const stem = B('454,660! 426,800 396,960 360,1130 326,1250! 750,1276 1174,1250! 1140,1130 1104,960 1074,800 1046,660! 980,618 870,596 750,588 630,596 520,618!'), und = E(750, 636, 580, 130)
  bold(() => { r('Y', und); r('R', B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560')) }, 6)
  within(und, () => { each(16, i => { const a = i * 360 / 16 + 11, b = a + 360 / 16; r(i % 2 ? 'Y' : 'O', P([[750 + 200 * Math.cos(a * .01745), 640 + 30 * Math.sin(a * .01745)], [750 + 660 * Math.cos(a * .01745), 640 + 150 * Math.sin(a * .01745)], [750 + 660 * Math.cos(b * .01745), 640 + 150 * Math.sin(b * .01745)], [750 + 200 * Math.cos(b * .01745), 640 + 30 * Math.sin(b * .01745)]]), 5) }) })
  bold(() => r('S', stem), 5); at('collar', 0, 0, 1, 0, () => bold(() => r('Y', T('440,676 530,628 640,604 750,598 860,604 970,628 1060,676', [19, 21, 22, 22, 22, 21, 19]), 6), 2))
  r('R', B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'))
  within(B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'), () => { for (const [x, y, a, b, t] of [[300, 460, 56, 74, 32], [480, 300, 74, 52, -28], [470, 470, 44, 36, -8], [1150, 420, 64, 50, 38], [950, 220, 56, 32, 18], [690, 170, 50, 24, -6], [1010, 460, 34, 24, 6]]) r('S', E(x, y, a, b, t)) }); ink(B('160,640! 170,480 270,310 440,190 640,130 740,96 850,128 1050,200 1230,330 1330,490 1340,640! 1200,560 980,524 750,512 520,524 300,560'), 15)
  // dormer
  bold(() => { r('S', ARCH(690, 300, 170, 180)); r('O', B('640,350! 690,250 775,210 860,250 910,350! 866,346 775,322 684,346')) }, 3); pane(728, 356, 94, 100, 2, 1, 'Y'); r('B', RR(700, 452, 150, 30, 8))
  // door
  each(7, i => { const a = 180 + i * 180 / 7; r(i % 2 ? 'E' : 'L', SEC(750, 960, 108, 152, a, a + 180 / 7)) }); for (const s of [0, 1]) each(2, j => r(j ? 'E' : 'L', Q(s ? 858 : 598, 960 + j * 150, 44, 150)))
  const door = ARCH(642, 852, 216, 412, 1); r('B', [['M', 642, 1262], ['L', 642, 960], ['C', 642, 816, 858, 816, 858, 960], ['L', 858, 1262], ['Z']]); short(ARCH(642, 852, 216, 412, 1), () => { plankSA([696, 750, 804], 840, 1280, [[870, 968, 1], [968, 1052, 0], [980, 1040, 1], [1062, 1138, 2], [1154, 1238, 0], [1166, 1300, 1]]) })
  at('strap', 642, 0, 1, 0, () => { for (const y of [1010, 1196]) { r('E', B(`0,${y - 19}! 56,${y - 16} 74,${y - 25} 104,${y}! 74,${y + 25} 56,${y + 16} 0,${y + 19}!`), 6); dot(20, y, 4) } }); r('Y', E(828, 1100, 19)); r('Y', E(750, 920, 28))
  // windows with boxes
  for (const [x, s] of [[512, 0], [988, 1]]) { bold(() => r('B', ARCH(x - 66, 780, 132, 226)), 1); r('Y', ARCH(x - 33, 814, 66, 190)); ink(L([[x - 33, 882], [x + 33, 882]]), 6)
    const tulip = (u, v) => B(`${u - 22},${v - 24}! ${u - 9},${v - 13} ${u},${v - 29}! ${u + 9},${v - 13} ${u + 22},${v - 24}! ${u + 24},${v + 6} ${u},${v + 24} ${u - 24},${v + 6}`)
    r('G', LOBES([[x - 58, 1016], [x - 50, 970], [x, 950], [x + 50, 970], [x + 58, 1016]], 38, .5, [[x + 60, 1030], [x - 60, 1030]])); many('R', [tulip(x - 34, 982), tulip(x + 1, 996), tulip(x + 36, 980)].filter((_, i) => i !== 1)); bold(() => r('B', P([[x - 62, 1012], [x + 62, 1012], [x + 53, 1064], [x - 53, 1064]])), 1) }
  for (const f of [0, 1]) for (const t of ['470,1110 458,1160 462,1206', '540,1110 536,1170', '404,1130 392,1180 394,1216', '644,690 638,730 646,766']) ink(f ? F(O(t), 750) : O(t), 4)
  r('E', B('570,1254! 930,1254! 960,1300! 540,1300!')); r('L', B('530,1300! 970,1300! 1000,1350! 500,1350!'))
  at('path', 0, 0, 1, 0, () => r('S', B('576,1350! 570,1400 552,1450 512,1520! 1044,1520! 984,1450 948,1400 930,1350!'), 6))
  pen(5, () => { for (const [x, y, a, b, t] of [[684, 1388, 74, 20, 2], [840, 1400, 58, 20, -4], [650, 1452, 68, 24, -3], [820, 1462, 76, 26, 3]]) r('E', E(x, y, a, b, t)) })
  // toadstools, snail, plants in front
  const cap = (x, y, k, f, c) => at('cap', x, y, [k * f, k], 0, () => { bold(() => { r('S', B('-34,0! -26,-70 -34,-140! 34,-140! 28,-70 42,0!')); r(c, B('-120,-130! -112,-200 -50,-262 20,-258 90,-216 118,-130! 60,-108 0,-102 -60,-108')) }, 3); const hat = B('-120,-130! -112,-200 -50,-262 20,-258 90,-216 118,-130! 60,-108 0,-102 -60,-108'); within(hat, () => { r('S', E(-62, -176, 33, 25, -40)); r('S', E(26, -164, 30, 23, 6)); at('capspot', 0, 0, 1, 0, () => { r('S', E(12, -234, 36, 21, 8)); r('S', E(100, -184, 28, 36, -24)) }) }); ink(hat); ink(O('-4,-90 -8,-50 -4,-20'), 4) })
  cap(1290, 1370, 1, 1, 'O'); cap(1140, 1440, .74, -1, 'R'); cap(1410, 1490, .86, -1, 'R')
  at('snail', 270, 1400, .98, 0, () => { ink(O('-168,-96 -190,-140 -204,-164'), 7); ink(O('-150,-98 -146,-140 -150,-170'), 7); dot(-206, -168, 10); dot(-150, -176, 10); bold(() => { r('Y', B('-200,54! -210,20 -196,-10! -206,-60 -186,-100 -150,-104 -122,-76 -118,-30 -96,4 -40,10! 90,10 160,26 230,56!')); r('O', E(24, -76, 114, 102)) }, 3); at('spiral', 1, -34, .94, 0, () => ink(O('140,-44 100,30 36,46 -30,24 -66,-40 -40,-106 20,-128 74,-96 84,-44 50,-2 4,-6 -20,-46 4,-80 38,-66 40,-40'), 6)); ink(O('-198,-46 -188,-36 -174,-38'), 5); spark(-168, -72, 7) })
  bold(() => { grass(1040, 1530, 130, 4, 'M') }, 1); wisps(500, 1400, .9); wisps(1400, 1110, .8)
}),
scene('unicorn', 'Unicorn in the Glade', () => {
  bg('K', 4)
  // the glade: a low sun, soft hills, trunks and crowns that leave the head free
  pen(4, () => { r('Y', E(330, 520, 230)); land('Y', '-10,960 200,900 480,930 800,860 1510,880'); land('M', '-10,1110 300,1070 700,1110 1510,1060')
    r('B', B('-20,-20! 120,-20! 112,300 124,620 150,900 210,1130! 60,1112 -20,1130!')); r('B', B('1300,-20! 1440,-20! 1428,300 1440,700 1500,1100! 1300,1100! 1320,700 1310,300'))
    for (const t of ['50,240 60,460 46,640', '96,520 104,760 130,960', '30,760 40,900 20,1040', '1380,300 1372,480 1390,640', '1400,740 1412,860']) ink(O(t), 4); ink(O('84,704 70,694 60,716 66,742 80,738 82,718 74,712'), 4)
    r('G', LOBES('-40,300 60,330 180,290 270,220 360,180 400,90 420,-20', 100, .5, '-40,-20')); r('G', LOBES('1010,-20 1040,80 1120,150 1220,190 1300,270 1420,290 1540,300', 104, .5, '1540,-20')) })
  leafy(110, 130, 1.3); leafy(270, 80, 1.2); leafy(1200, 70, 1.2); leafy(1390, 170, 1.3); leafy(40, 230, 1)
  at('uni', 34, 92, .97, 0, () => {
  const neck = B('870,440! 1010,450 1140,560 1230,720 1290,920 1340,1180 1420,1520! 540,1520! 590,1380 660,1220 740,1060 800,920 840,800 850,690!')
  bold(() => r('S', neck), 6)
  ink(O('862,900 840,970 806,1044'), 5); ink(O('940,1000 900,1120 830,1240'), 5)
  at('head', 830, 420, 1, 35, () => {
    const horn = B('-90,124! -350,-150! -64,46! -70,86')
    bold(() => r('S', B('-30,60! -84,-40 -76,-140! 0,-90 20,10!')), 5)
    bold(() => r('Y', horn), 5); short(horn, () => each(5, i => { const u = .16 + i * .13, x = -92 - u * 256, y = 80 - u * 228, w = 60 * (1 - u) + 24; ink(O([[x - w * .5, y + w * .5], [x + w * .2, y + w * .1], [x + w * .9, y - w * .9]]), 5) }), 11)
    bold(() => r('S', B('30,-6! -20,2 -76,50 -106,130 -110,230 -98,370 -90,480 -104,580 -112,640 -96,696 -52,722 -16,718 6,728 34,718 50,688 54,650 74,560 110,470 170,400 214,310 222,200 190,90 130,10!')), 6)
    // eye with its lids, nostril, mouth, cheek bone, jaw
    at('eye', 26, 2, 1, 0, () => { at('iris', 0, 0, 1, 0, () => r('K', B('-94,228! -74,188 -38,168 0,186 20,228! -8,248 -46,256 -78,248'), 6)); spark(-44, 212, 21, 29); ink(O('-94,226 -74,184 -36,166 0,186 18,226'), 11); for (const t of ['-8,180 12,166 20,148', '10,204 32,194 42,178']) ink(O(t), 6); ink(O('-78,150 -44,132 -6,142'), 5) })
    ink(B('-84,628! -66,604 -40,610 -36,632! -56,628 -70,640'), 5, true); ink(O('-100,598 -76,580 -40,584 -20,608'), 4); ink(O('-26,714 -4,694 14,664 20,634'), 6); ink(O('12,622 24,630 34,626'), 4)
    ink(O('184,330 150,380 96,400'), 5); ink(O('40,300 20,400 6,500'), 5); ink(O('-60,360 -54,440'), 4)
  })
  // mane: every lock springs from the crest and falls over the one below it
  at('manebase', 0, 0, 1, 0, () => bold(() => r('P', B('880,436! 1000,446 1140,548 1270,690 1370,880 1440,1080 1462,1260 1452,1400! 1390,1300 1310,1190 1240,1080 1160,980 1080,860 1000,740 940,600')), 4))
  hair([['1284,980 1380,1050 1440,1180 1400,1310 1450,1430', 58, 'L', []], ['1256,860 1350,930 1396,1070 1330,1190 1350,1330', 64, 'P', []], ['1200,730 1310,810 1340,950 1260,1070 1270,1230', 72, 'L', []], ['1120,610 1240,690 1270,830 1190,960 1200,1110 1160,1180', 72, 'P'], ['1030,520 1160,590 1180,740 1090,870 1122,1010 1066,1100', 72, 'L'], ['940,470 1060,520 1090,650 1010,770 1020,890 970,980', 68, 'P']], 4, [-.45, -.05, .4], .42, .35)
  ink(O('1363,845 1380,895 1363,957 1333,996'), 4); ink(O('1338,918 1318,950 1277,1001'), 4)
  hair([['900,440 970,490 980,580 920,680 930,770 886,850', 52, 'L'], ['846,428 806,420 768,446 756,486 760,512', 30, 'L']], 4, [-.3, .3], .42, .1)
  hair([['856,420 842,470 822,530 830,610 800,680', 36, 'P']], 4, [-.3, .3], .42, .1)
  at('ear', 830, 420, 1, 35, () => { bold(() => r('S', B('6,40! -30,-50 10,-180! 90,-100 100,14! 56,44')), 5); r('P', B('30,20! 8,-46 20,-126! 64,-72 66,8!'), 5) })
  })
  // garland about the root of the neck, on a bed of green
  at('bed', 0, 0, 1, 0, () => bold(() => r('G', LOBES([[530, 1530], [530, 1430], [660, 1350], [800, 1400], [930, 1420], [1090, 1400], [1220, 1300], [1330, 1130], [1460, 1160], [1450, 1300], [1400, 1420], [1420, 1530]], 84, .4)), 2))
  bold(() => { for (const [x, y, a, c] of [[706, 1390, 130, 'G'], [856, 1400, 108, 'G'], [1010, 1410, 70, 'G'], [1160, 1390, 84, 'G'], [1300, 1310, 62, 'G'], [730, 1300, -72, 'G'], [856, 1350, -66, 'G'], [1006, 1360, -98, 'G'], [1172, 1332, -90, 'G'], [1300, 1240, -140, 'G'], [650, 1330, 128, 'G']]) leaf(x, y, a, 170, 84, 'M', true) }, 2)
  bold(() => { roseSA(660, 1290, 94, 'R', 'P', 10); posy(790, 1370, 96, 6, 'K', 'Y', 'K', 1, 20); roseSA(922, 1398, 100, 'R', 'P', 40); posy(1090, 1376, 96, 6, 'K', 'Y', 'K', 1, 5); roseSA(1244, 1318, 90, 'R', 'P', 70); posy(1376, 1216, 90, 6, 'K', 'Y', 'K', 1, 0) }, 2)
  // one foxglove: an upright stem, bells on short stalks that shrink to buds at the top, long leaves at the foot
  at('foxglove', 234, 1540, 1, 0, () => { const stalk = [[0, 0], [16, -200], [10, -420], [-10, -620], [-6, -760]], S = way(stalk)
    const glove = (u, f, q, c) => { const [x, y] = S.at(u); at('glove', x + f * (30 - u * 16), y, [f * q, q], -26 * f, () => { bold(() => r(c, B('-20,-6! -34,30 -40,74 -54,112! -40,134 -18,128 0,142 20,130 44,132 54,108! 40,72 32,28 18,-8! 0,-16'), 5), 2); for (const [m, n] of q > .6 ? [[-14, 100], [8, 88], [18, 108]] : []) dot(m, n, 6) }) }
    const budS = (u, f, l) => { const [x, y] = S.at(u); bold(() => r('G', f ? PET(x + f * 12, y, 90 - f * 48, 2, l, l * .58, .6) : B(`${x},${y - 70}! ${x + 18},${y - 40} ${x + 22},${y - 6} ${x},${y + 16} ${x - 22},${y - 6} ${x - 18},${y - 40}`), 5), 2) }
    bold(() => { r('G', LOCK('0,-6 60,-130 150,-190 214,-170', 40, .45, .35)); r('G', LOCK('0,-6 -50,-120 -110,-170 -168,-150', 36, .45, .35)) }, 2); rib('0,-6 60,-130 150,-190 214,-170'); rib('0,-6 -50,-120 -110,-170 -168,-150')
    r('G', T(stalk, [24, 21, 18, 15, 11], 0, 1, false), 6)
    for (const [u, f, q, c] of [[.412, -1, .98, 'L'], [.465, 1, .98, 'L'], [.57, -1, .84, 'L'], [.615, 1, .78, 'L'], [.72, -1, .64, 'L'], [.77, 1, .56, 'L']]) glove(u, f, q, c)
    for (const [u, f, l] of [[.835, -1, 72], [.885, 1, 66], [1, 0, 60]]) budS(u, f, l) })
  at('gleam', 0, 0, 1, 0, () => { for (const [x, y, q] of [[520, 170, 56], [880, 180, 50], [700, 76, 44]]) r('Y', STAR(x, y, q, 4, .42), 6) })
  bold(() => { grass(30, 1520, 180, 4, 'Y'); grass(310, 1520, 200, 5, 'Y') }, 1)
}),
scene('fairydoor', 'Fairy Door', () => {
  bg('M', 4); pen(4, () => { r('Y', LOBES('-60,620 60,520 160,420 260,440 330,520', 110, .45, '330,1000 -60,1000')); r('Y', LOBES('1180,560 1260,440 1360,470 1450,400 1560,500', 110, .45, '1560,1000 1180,1000')); for (const x of [1390]) r('S', B(`${x - 24},980! ${x - 16},600 ${x - 20},-20! ${x + 20},-20! ${x + 16},600 ${x + 28},980!`)) })
  land('G', '-10,960 300,920 1200,920 1510,970', 1510, 5)
  const trunk = B('370,-20! 356,180 366,360 330,560 290,740 210,880 100,980 -20,1040! -20,1200! 90,1236 210,1262 330,1258 460,1236! 1040,1236! 1170,1258 1290,1262 1410,1236 1520,1200! 1520,1050! 1400,980 1290,880 1210,740 1170,560 1140,360 1150,180 1140,-20!')
  bold(() => r('B', trunk), 6)
  short(trunk, () => { for (const t of ['446,50 436,180 450,310', '424,400 410,500 402,560', '540,40 530,120 544,220', '640,30 646,70 640,100', '880,30 874,70 884,110', '980,40 992,160 980,280', '1070,50 1062,200 1076,330', '1100,420 1108,500 1118,560', '330,900 280,970 210,1030', '1180,900 1230,970 1300,1030', '330,1010 280,1080 266,1150', '1180,1010 1230,1080 1244,1150', '340,1130 260,1220 190,1262', '1170,1130 1250,1220 1320,1262', '130,1050 60,1090', '1390,1050 1450,1090']) ink(O(t), 5) })
  for (const [x, y, q] of [[470, 160, 1], [1030, 250, .8]]) { ink(O(`${x + 6 * q},${y - 46 * q} ${x - 20 * q},${y - 20 * q} ${x - 18 * q},${y + 30 * q} ${x + 6 * q},${y + 42 * q} ${x + 22 * q},${y + 10 * q} ${x + 12 * q},${y - 18 * q} ${x - 2 * q},${y - 8 * q} ${x},${y + 14 * q}`), 5) }
  // round window
  bold(() => { r('S', E(760, 224, 118)); }, 3); r('Y', E(760, 224, 88)); ink(L('760,138 760,310'), 7); ink(L('674,224 846,224'), 7)
  r('B', RR(630, 338, 260, 58, 12)); r('G', LOBES('640,340 680,304 840,304 880,340', 60, .5, '880,350 640,350')); minis('P', [[760, 298, 38, 30]]); at('sideflowers', 0, 0, 1, 0, () => { minis('P', [[676, 308, 35]]); minis('P', [[844, 308, 35, 10]]) })
  // stone frame and door
  const arch = (q, y1) => [['M', 750 - q, y1], ['L', 750 - q, 760], ['C', 750 - q, 760 - q * 1.34, 750 + q, 760 - q * 1.34, 750 + q, 760], ['L', 750 + q, y1], ['Z']]
  bold(() => r('E', arch(268, 1236)), 5)
  within(arch(268, 1236), () => { each(9, i => { const a = 180 + i * 20 + 0; r(i % 2 ? 'E' : 'S', SEC(750, 760, 120, 340, a, a + 20)) }); for (const s of [0, 1]) each(3, i => r((i + s) % 2 ? 'E' : 'S', Q(s ? 900 : 440, 760 + i * 160, 160, 160))) }); ink(arch(268, 1236), 6)
  const door = arch(204, 1236); r('R', door); within(door, () => { each(3, i => r(i % 2 ? 'O' : 'R', Q(546 + i * 136, 500, 136, 760))) }); ink(door, 7)
  for (const t of ['590,640 584,700 592,760', '700,900 694,990 700,1050', '804,1080 810,1140 802,1190', '906,860 900,930', '620,1020 614,1080']) ink(O(t), 4)
  r('S', E(750, 740, 80)); r('Y', E(750, 740, 48)); ink(L('750,692 750,788'), 6)
  for (const y of [880, 1120]) { r('E', B(`540,${y - 26}! 640,${y - 18} 700,${y - 34} 740,${y - 6}! 772,${y} 740,${y + 6}! 700,${y + 34} 640,${y + 18} 540,${y + 26}!`), 5); dot(580, y, 6); dot(650, y, 6) }
  r('Y', E(908, 1000, 26)); ink(O('894,994 900,984 912,982'), 4)
  // steps
  bold(() => { r('S', B('460,1236! 1040,1236! 1066,1296! 434,1296!')); r('E', B('420,1296! 1080,1296! 1116,1364! 384,1364!')); r('S', B('366,1364! 1134,1364! 1180,1446! 320,1446!')) }, 3)
  for (const t of ['640,1238 650,1294', '880,1238 876,1294', '520,1298 512,1362', '760,1298 764,1362', '990,1298 1000,1362', '490,1366 474,1444', '720,1366 714,1444', '960,1366 974,1444']) ink(L(t), 5)
  // ivy
  const ivy = (x, y, a, q, c) => at('ivy', x, y, q / 60, a, () => { r(c, B('0,0! -34,-14 -52,-40! -24,-54 -30,-84! -8,-84 0,-112! 8,-84 30,-84! 24,-54 52,-40! 34,-14')); ink(O('0,-16 0,-66'), 4) })
  at('vine', 0, 0, 1, 0, () => bold(() => r('G', T('470,1244 460,1100 474,960 462,820 470,730 504,620 572,534 660,482 750,468 840,482 928,534 996,620 1030,730 1038,820 1026,960 1040,1100 1030,1244', [20, 18, 18, 18, 18, 18, 18, 18, 18, 18, 20], 0, 1, false)), 1))
  each(11, i => { if (i !== 4 && i !== 10) { const [x, y, a, q] = [[466, 1200, -70, 60], [462, 1110, 40, 46], [470, 1010, -66, 58], [464, 900, -74, 54], 0, [470, 770, 40, 48], [512, 598, -40, 60], [610, 508, -10, 54], [716, 470, 60, 50], [846, 474, 30, 56], 0][i]; ivy(x, y, a, q, 'M') } }); each(5, i => { const [x, y, a, q] = [[1034, 1180, 66, 60], [1034, 1060, -40, 46], [1030, 950, 68, 58], [1036, 800, -36, 48], [980, 590, 50, 58]][i]; ivy(x, y, a, q, 'M') })
  // lanterns on brackets
  for (const [x, f] of [[374, 1], [1126, -1]]) at('lamp', x, 700, [f, 1], 0, () => { at('bracket', 0, 0, 1, 0, () => r('E', T('70,-48 34,-92 -6,-88 -10,-30', [16, 16, 16, 16], 0, 1, false), 6)); r('E', RR(58, -92, 32, 128, 10)); dot(74, -76, 4); dot(74, 20, 4); bold(() => { r('E', B('-66,28! -40,-14 -16,-24! 16,-24! 40,-14 66,28!')); r('Y', P('-54,28 54,28 42,136 -42,136')); r('E', RR(-56, 136, 112, 36, 10)) }, 2); at('flame', 0, 0, 1, 0, () => r('O', B('4,42! 22,86 16,114 0,122 -16,114 -20,88 -8,68'), 5)) })
  // mushrooms and a visitor
  const cap = (x, y, k, f, c) => at('cap', x, y, [k * f, k], 0, () => { bold(() => { r('S', B('-28,0! -20,-70 -30,-150! 30,-150! 22,-70 36,0!')); r(c, B('-126,-126! -112,-190 -60,-250 10,-262 80,-232 118,-176 126,-126! 60,-112 0,-108 -60,-112')) }, 3); many('S', [E(-62, -176, 32, 23, -34), E(8, -228, 34, 19, 6)]); at('capspot', 0, 0, 1, 0, () => { r('S', E(32, -158, 23, 17, 6)); r('S', E(84, -186, 20, 24, -24)) }) })
  cap(200, 1430, 1, 1, 'R'); cap(90, 1480, .78, -1, 'R'); cap(1330, 1450, 1.04, -1, 'R')
  at('butterfly', 1330, 560, 1, 18, () => { bold(() => { pair('P', B('6,-6! 30,-80 90,-120 130,-90 110,-30 60,6')); pair('Y', B('6,4! 66,10 100,50 70,96 30,80')); r('B', B('0,-60 15,-46 13,30 0,74 -13,30 -15,-46')) }, 2); ink(L('-6,-22 6,-22'), 4); ink(L('-6,4 6,4'), 4); ink(L('-5,28 5,28'), 4); pairInk(O('4,-58 18,-90 44,-108'), 5); at('wingspot', 0, 0, 1, 0, () => pair('Y', E(90, -80, 21), 4)); pairInk(O('24,-26 50,-50 66,-58'), 4); pairInk(O('30,22 52,36 62,54'), 4) })
  bold(() => { grass(1470, 1524, 134, 4, 'M') }, 1); wisps(1216, 1440, .7)
}),
scene('mermaid', 'Mermaid on the Rocks', () => {
  bg('K', 4)
  // sky, the open sea, a rock arch far out
  pen(4, () => { r('Y', E(210, 250, 120)); puff(400, 170, 340, 110, 0, 'M'); r('S', B('-20,650! -20,430! 60,400 130,420 190,470 240,560 280,650! 176,650! 170,590 120,560 70,590 60,650!')); r('S', B('300,650! 310,600 340,570 372,600 390,650!')); r('U', Q(-10, 640, 1520, 900)); land('K', '-20,1010 90,980 200,1000 320,970 700,1000 1180,1044 1290,1016 1400,1010 1520,976') })
  for (const t of ['20,470 60,460', '110,480 150,500 170,530']) ink(O(t), 4); for (const [x, y, w] of [[120, 730, 60], [60, 830, 50], [250, 700, 40], [1464, 850, 34], [1462, 930, 26], [60, 1080, 40], [1440, 1080, 40], [64, 1200, 40], [1436, 1230, 40]]) ripple(x, y, w, 4); for (const [x, y, k] of [[860, 100, 1], [960, 160, .8]]) ink([['M', x - 60 * k, y - 4 * k], ['C', x - 46 * k, y - 30 * k, x - 16 * k, y - 30 * k, x, y], ['C', x + 14 * k, y - 34 * k, x + 44 * k, y - 38 * k, x + 62 * k, y - 14 * k]], 6)
  // she lies on the rock: behind the elbow the waist swells into the hip, and the tail rises from it, all in scales
  const tw = [84, 96, 134, 136, 104, 76, 52, 34], tt = '900,930 1020,900 1150,876 1280,806 1356,684 1352,540 1284,430 1196,350', tail = T(tt, tw, 0, 1, false)
  ink(tail, 18); r('M', tail); within(tail, () => {
    // rows of scales, each row lying on the next one towards the fluke
    const n = 12, wd = u => { const f = Math.min(tw.length - 1.0001, u * (tw.length - 1)), j = Math.floor(f); return tw[j] + (tw[j + 1] - tw[j]) * (f - j) }, spot = (u, f) => { const v = Math.max(0, Math.min(1, u)), { p, t: [a, b] } = along(tt, v), g = wd(v) * f; return [p[0] - b * g, p[1] + a * g] }
    for (let j = n; j >= 0; j--) each(j % 2 ? 2 : 3, i => { const h = j % 2 ? 1.12 : .75, m = (i - (j % 2 ? .5 : 1)) * h, c = j % 2 ? 'G' : 'M', q = (u, f) => spot((j + u) / n, f); r(c, B([Object.assign(q(-.8, m - h / 2), { corner: true }), q(.3, m - h * .5), q(.78, m - h * .36), q(1.1, m), q(.78, m + h * .36), q(.3, m + h * .5), Object.assign(q(-.8, m + h / 2), { corner: true })]), 5) })
  }); ink(tail, 6)
  at('tailroot', 0, 0, 1, 0, () => r('Y', T(tt, tw, .8, 1, false), 6))
  at('fluke', 1206, 392, .96, -13, () => { bold(() => { r('G', B('0,40! -44,4 -130,-30 -220,-110 -270,-220! -180,-236 -70,-200 0,-110! 70,-200 180,-236 270,-220! 220,-110 130,-30 44,4')) }, 6); pair('M', B('16,-26! 80,-66 168,-150 226,-196! 196,-116 120,-46 44,-8!'), 5); pairInk(O('16,-66 60,-128 130,-190'), 5); ink(L('0,42 0,-112'), 6) })
  const rock = B('40,1520! 60,1380 120,1260 190,1150 290,1060 500,990 760,946 1000,922 1160,956 1270,1060 1350,1220 1420,1370 1450,1520!')
  bold(() => r('E', rock), 6)
  for (const t of ['1256,1104 1288,1140 1292,1180', '232,1140 210,1172 214,1200', '860,1196 896,1222 888,1262']) ink(O(t), 5)
  within(rock, () => { r('S', Q(0, 1530, 1100, 20)) }); ink(rock, 6)
  // hair behind the arms
  hair([['560,380 480,540 430,680 400,800 330,930', 84, 'P', [.05], .52], ['560,480 520,640 480,740 430,810 400,870', 58, 'L'], ['820,370 900,520 930,640 970,740 1000,850', 80, 'P', [-.35]], ['850,600 880,660 905,730 935,806 974,890', 66, 'P', []]], 5, [-.45, 0, .45], .45, .5)
  // chest and arms: the arm on the right lies below, the other across it
  r('P', B('500,560! 880,560! 940,840! 470,840!'))
  const chest = B('634,650! 636,730 620,764 586,785 544,800! 440,1060! 960,1060! 836,800! 794,785 760,764 744,730 746,650!')
  ink(O('636,730 620,764 586,785 544,800'), 14); ink(O('744,730 760,764 794,785 836,800'), 14); r('S', chest); ink(O('594,812 630,806 660,818'), 5); ink(O('786,812 750,806 720,818'), 5)
  // a bodice; the string of pearls goes round the neck and disappears behind it on both sides
  at('bodice', 0, 0, 1, 0, () => within(chest, () => r('G', B('440,850! 560,862 640,872 690,892! 740,872 820,862 990,850! 990,1080! 440,1080!'))))
  ink(O('636,738 654,768 690,786 726,768 744,738'), 5); at('pearl', 0, 0, 1, 0, () => { for (const [x, y] of [[655, 768], [690, 784], [725, 768]]) r('Y', E(x, y, 17), 5) })
  // her left arm lies below: shoulder, elbow on the rock, the forearm along the rock to the fingers
  const low = '830,876 846,916 866,962 884,1008! 800,1030 700,1060! 670,1084 630,1092 592,1092 562,1100 554,1116 570,1128 606,1130! 560,1124 508,1122 470,1126 456,1141 470,1156 512,1160! 470,1160 442,1170 440,1186 462,1196 518,1193! 482,1197 464,1210 472,1226 500,1228 548,1216! 522,1222 514,1236 526,1248 556,1246 606,1232 660,1206 700,1184 760,1160 860,1142 950,1136 1006,1122 1030,1078 1018,1020 984,948 950,878 912,824 866,806 836,800'
  ink(O(low.slice(low.indexOf('884,'))), 15); r('S', B('836,800! 818,836 ' + low), 6)
  for (const t of ['606,1130 630,1132 648,1126', '512,1160 560,1160 592,1156', '518,1193 564,1190 600,1182', '548,1216 586,1208 612,1198', '884,1008 908,1016 934,1012']) ink(O(t), 5)
  // the other arm crosses it, its hand rests on the lower arm
  const top = '550,876 534,916 514,962 496,1004! 540,1008 620,1000 720,986! 720,1066! 620,1070 520,1080 430,1094 376,1090 352,1060 364,1018 396,950 430,878 468,824 514,806 544,800'
  ink(O(top.slice(top.indexOf('496,'))), 15); r('S', B('544,800! 562,836 ' + top), 6); ink(O('496,1004 472,1012 448,1008'), 5)
  at('upperhand', 716, 1024, .96, -5, () => {
    bold(() => r('S', B('-4,-40! 22,-50 50,-66 84,-80 116,-80 130,-68 122,-54 88,-44! 136,-46 188,-42 224,-34 234,-19 222,-5 184,-5! 222,-2 250,8 250,24 230,31 184,25! 216,34 232,46 224,62 200,64 156,54! 176,64 184,78 172,90 146,87 104,72 60,56 -4,42!')), 4)
    for (const t of ['88,-44 66,-38 50,-28', '184,-5 142,-12 112,-14', '184,25 140,16 108,10', '156,54 124,42 98,32']) ink(O(t), 5)
  })
  at('bracelet', 0, 0, 1, 0, () => r('Y', T('706,976 714,1026 710,1076', [18, 18, 18], 0, 1, false), 7))
  hair([['600,360 480,500 476,640 430,750 446,850 400,960', 50, 'P', [.5], .6], ['780,340 880,480 860,610 920,710 890,800', 44, 'P']], 5, [-.4, .1], .4, .6)
  at('head', 690, 516, 1, -4, () => {
    bold(() => r('S', B('0,-195 120,-160 152,-60 144,50 100,140 40,188 0,198 -40,188 -100,140 -144,50 -152,-60 -120,-160')), 4)
    // the face: a soft lid over a large iris, lashes, brows, a small nose, full lips
    for (const s of [1, -1]) at('eye', s * 65, 24, [s, 1], 0, () => {
      r('U', B('-31,-14! -14,-21 14,-21 31,-12! 34,8 24,31 0,39 -24,31 -34,8'), 5)
      ink(B('-44,4! -34,-16 -14,-29 14,-30 36,-18 46,-8 60,-16! 54,2 42,6! 32,-8 13,-17 -13,-17 -30,-7!'), 2, true)
      ink(O('30,-24 40,-30 46,-38'), 5); ink(O('18,-28 26,-36 30,-45'), 5)
      ink(O('-32,-34 -10,-45 12,-45'), 4)
      ink(B('-38,-70! -10,-88 20,-88 54,-66! 20,-78 -8,-77 -36,-62!'), 2, true)
    })
    for (const x of [-65, 65]) spark(x, 21, 13, 15)
    pairInk(O('17,74 23,82 19,90'), 5); ink(O('-9,91 0,96 9,91'), 5)
    at('lips', 0, 138, 1, 0, () => { r('P', B('-52,-14! -30,-16 -12,-23 0,-17 12,-23 30,-16 52,-14! 36,14 14,27 -14,27 -36,14'), 5); ink(O('-36,-7 -14,1 0,0 14,1 36,-7'), 5) })
    const half = B('0,-150! -50,-142 -102,-98 -134,-26 -140,50 -146,110 -186,170 -180,240 -216,320! -262,262 -256,180 -222,100 -214,0 -210,-100 -184,-176 -110,-256 0,-280!'), halfR = B('0,-150! 50,-142 102,-98 134,-26 140,50 148,110 184,160 182,236 214,296! 248,236 250,160 224,86 216,0 212,-100 186,-176 112,-256 0,-280!')
    bold(() => { r('L', half); r('L', halfR) }, 4); within(half, () => { for (const t of ['0,-256 -90,-220 -150,-140 -184,-30 -190,70 -214,150 -220,220', '2,-232 -76,-196 -132,-116 -160,-20 -162,70 -192,140']) ink(O(t), 4) }); within(halfR, () => { for (const t of ['4,-256 92,-220 152,-140 186,-30 192,70 214,150 216,230', '4,-232 80,-196 134,-116 162,-20 164,70 190,140']) ink(O(t), 4) })
    shellSA(-86, -196, 62, 'P', -34); shellSA(82, -206, 62, 'P', 32); shellSA(4, -214, 84, 'Y', 0)
  })
  // on the rock: a star, shells; foam round its foot
  shellSA(300, 1330, 118, 'P', -16); at('shellb', 0, 0, 1, 0, () => { const q = [440, 1410, 84]; at('smallshell', 0, 0, 1, 0, () => shellSA(...q, 'Y', 16)) })
  seaStarSA(1180, 1240, 108, 'P', 14)
  // a turret shell
  at('turret', 300, 88, 1, 0, () => { const horn = B('548,1256! 580,1222 616,1216! 634,1192 672,1194! 696,1170 740,1178! 790,1184 818,1224 812,1276 780,1312 728,1318! 700,1322 676,1306! 650,1312 624,1288! 590,1288 548,1256!'); bold(() => r('Y', horn), 3); for (const t of ['616,1216 632,1250 624,1288', '672,1194 694,1248 676,1306', '740,1178 764,1204 752,1226']) ink(O(t), 5); at('mouth', 0, 0, 1, 0, () => r('P', B('752,1226! 786,1226 800,1256 786,1290 752,1304 728,1318! 716,1290 724,1252'), 5)) })
  bold(() => r('M', B('-60,1440! 40,1434 110,1416 176,1394! 152,1424 168,1452 220,1462 320,1458 420,1440 506,1416! 480,1446 500,1470 560,1476 660,1462 760,1430 836,1404! 812,1440 834,1470 890,1474 990,1464 1080,1430 1150,1396! 1128,1436 1148,1464 1200,1466 1290,1448 1384,1410 1470,1364! 1448,1406 1470,1440 1560,1436! 1560,1540! -60,1540!')), 4)
  for (const t of ['30,1470 90,1458 126,1442', '340,1490 410,1474 456,1456', '690,1494 760,1474 794,1452', '1010,1494 1070,1472 1108,1448', '1310,1486 1386,1462 1426,1430']) ink(O(t), 5)
}),
scene('wizardtower', "The Wizard's Tower", () => {
  bg('U', 4); pen(4, () => { r('Y', E(172, 216, 132)); for (const [x, y, q] of [[126, 180, 24], [214, 268, 20], [128, 282, 13], [226, 164, 12]]) ink(ARC(x, y, q, -190, 60), 4)
    for (const [x, y, q, t] of [[1290, 190, 54, -80], [1190, 610, 34, -60], [430, 150, 38, -70], [84, 560, 34, -90]]) r('Y', STAR(x, y, q, 5, .48, t))
    land('L', '-10,1010 150,900 310,980 520,860 900,900 1110,850 1300,960 1510,850'); puff(1390, 700, 330, 90, 1, 'E'); puff(30, 770, 250, 84, 2, 'E') })
  const pineC = (x, y, h, c) => at('pine', x, y, h / 400, 0, () => { r('B', Q(-20, -30, 40, 44)); r(c, B('0,-400! 26,-340 78,-286! 60,-278 48,-280! 76,-210 128,-160! 100,-150 80,-152! 106,-84 166,-34! 90,-8 0,0 -90,-8 -166,-34! -106,-84 -80,-152! -100,-150 -128,-160! -76,-210 -48,-280! -60,-278 -78,-286! -26,-340')); ink(O('-52,-146 -10,-134 34,-142'), 4); ink(O('-20,-74 30,-62 74,-74'), 4); ink(O('-30,-268 0,-262 26,-268'), 4) })
  pen(5, () => { pineC(1530, 1240, 480, 'E'); pineC(1384, 1232, 320, 'G'); pineC(22, 1212, 330, 'G') })
  land('M', '-10,1210 300,1170 760,1150 1200,1180 1510,1230', 1510, 5)
  // the small turret on its corbel, half behind the tower
  bold(() => {
    r('B', B('910,1068! 1196,1068! 1170,1110 1090,1150 1020,1180 975,1210! 910,1210!'))
    r('E', P('890,940 1190,940 1190,1072 890,1072')); r('S', RR(890, 1056, 316, 32, 10)); r('R', B('850,978! 976,908 1048,832 1085,752! 1120,830 1176,900 1246,962! 1085,990'))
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
  r('Y', STAR(780, 398, 50, 5, .5, -84)); r('Y', STAR(806, 152, 36, 5, .5, -100)); at('hatstar', 0, 0, 1, 0, () => { r('Y', STAR(604, 394, 34, 5, .5)); r('Y', STAR(930, 380, 34, 5, .5, -70)) }); for (const [x, y] of [[520, 480], [640, 496], [780, 502], [920, 490], [1050, 466]]) dot(x, y, 7)
  ink(O('880,74 848,96 838,118'), 4); ink(O('690,262 706,290'), 4); ink(O('860,260 856,290'), 4)
  // the door of the study leads out to the balcony
  bold(() => r('B', ARCH(684, 556, 172, 280)), 2); r('R', ARCH(716, 590, 108, 250)); within(ARCH(716, 590, 108, 250), () => { }); short(ARCH(716, 590, 108, 250), () => { ink(L('752,560 752,800'), 5); ink(L('788,560 788,800'), 5) }); r('Y', E(806, 664, 13), 5); dot(804, 660, 7)
  // balcony: an arched brace set on a stone corbel, the floor, a parapet of pierced boards
  bold(() => r('B', B('286,846! 376,846! 412,896 500,934 630,946! 626,1006! 470,990 346,930')), 4); ink(O('352,880 420,930 560,968'), 4)
  bold(() => r('S', RR(586, 934, 68, 82, 12)), 3)
  bold(() => {
    each(5, i => r(i % 2 ? 'R' : 'S', Q([240, 392, 545, 690, 835][i], 716, [152, 153, 145, 145, 145][i], 106)))
    for (const x of [240, 392, 545, 690, 835, 980]) r('B', Q(x - 17, 712, 34, 108)); r('B', RR(210, 684, 800, 36, 12)); r('B', RR(210, 816, 800, 38, 8))
  }, 4)
  for (const [i, x] of [316, 468, 617, 762, 907].entries()) i % 2 ? r('Y', B(`${x},${734}! ${x + 26},768 ${x},802! ${x - 26},768`), 5) : r('Y', STAR(x, 772, 38, 5, .5), 5)
  // telescope on a stand of three legs; its feet are on the balcony floor, hidden by the parapet
  bold(() => r('B', B('302,540! 350,540! 404,681! 362,681! 326,606! 290,681! 248,681!')), 4)
  at('scope', 326, 546, 1, 28, () => { bold(() => { r('O', P('-170,-42 10,-30 10,30 -170,42')); r('Y', P('10,-24 80,-19 80,19 10,24')); r('Y', RR(-204, -53, 42, 106, 8)); r('Y', RR(76, -27, 32, 54, 6)) }, 4); ink(L('-114,-38 -114,38'), 5); bold(() => r('B', RR(-34, -46, 46, 92, 8)), 3); dot(-11, 0, 8) })
  
  // round window, door, steps
  bold(() => r('S', E(770, 922, 58)), 2); r('Y', E(770, 922, 25), 5); each(8, i => ink(L([pol(770, 922, 46, 22 + i * 45), pol(770, 922, 56, 22 + i * 45)]), 4))
  const arch = ARCH(640, 1000, 260, 266); bold(() => r('S', arch), 3); within(arch, () => { each(5, i => ink(L([[770, 1130], pol(770, 1130, i === 2 ? 128 : 220, 206 + i * 32)]), 5)); for (const y of [1144, 1204]) ink(L([[620, y], [920, y]]), 5) }); r('B', ARCH(684, 1046, 172, 222))
  short(ARCH(684, 1046, 172, 222), () => { plankSA([741, 799], 1000, 1264, [[1082, 1300, 0], [1136, 1208, 1]]) }); at('strap', 684, 0, 1, 0, () => { for (const y of [1120, 1216]) { r('Y', B(`0,${y - 17}! 44,${y - 14} 60,${y - 22} 88,${y}! 60,${y + 22} 44,${y + 14} 0,${y + 17}!`), 5); dot(16, y, 4) } }); r('Y', E(828, 1172, 17), 5)
  bold(() => { r('S', B('600,1264! 940,1264! 966,1316! 574,1316!')); r('E', B('560,1316! 980,1316! 1014,1374! 526,1374!')) }, 3)
  r('S', B('560,1374! 980,1374! 1030,1440 1140,1520! 530,1520! 590,1440'), 5); for (const [x, y, a, b] of [[670, 1418, 54, 19], [850, 1412, 58, 18], [752, 1472, 66, 21], [950, 1474, 58, 20]]) at('pathstone', x, y, 1, 0, () => r('E', E(0, 0, a, b), 4))
  // owl on a stump, toadstools and a stone beside it
  at('nook', 0, 0, 1, 0, () => { bold(() => { r('S', B('40,1470! 48,1420 42,1370! 86,1370! 82,1420 92,1470!')); r('R', B('-20,1380! -6,1320 40,1286 84,1290 124,1326 138,1380! 96,1392 60,1394 20,1392')) }, 3); r('S', E(36, 1340, 22, 17, -20)); r('S', E(88, 1342, 20, 16, 20)); bold(() => r('E', B('-30,1530! -20,1480 30,1456 90,1466 124,1500 130,1530!')), 2); ink(O('24,1482 50,1478 72,1488'), 4) })
  bold(() => { r('B', B('130,1520! 178,1450 172,1352! 462,1352! 456,1450 506,1520!')); r('S', E(317, 1354, 146, 46)) }, 4)
  at('owl', 317, 1316, .98, 0, () => {
    const breast = B('-64,-170! -84,-100 -70,-36 -34,0 34,0 70,-36 84,-100 64,-170!')
    bold(() => { footC('Y', -42, 11, .97); footC('Y', 42, 11, .97) }, 1.5)
    bold(() => r('S', breast), 4); within(breast, () => rows(-76, -104, 152, 90, 38, 30, 0, 4))
    for (const s of [1, -1]) at('wing', 0, 0, [s, 1], 0, () => { bold(() => r('B', B('58,-168! 100,-140 120,-84 112,-26 84,22! 64,-20 52,-70 50,-120')), 4); ink(O('60,-84 76,-70 90,-80 106,-66'), 5); ink(O('68,-44 82,-30 94,-40'), 5) })
    at('head', 0, -196, 1, -8, () => { bold(() => r('B', B('-108,-84! -60,-62 0,-68 60,-62 108,-84! 110,-20 92,36 40,62 -40,62 -92,36 -110,-20')), 4); r('S', E(-43, 0, 42)); r('S', E(43, 0, 42)); spark(-38, 2, 18, 20); spark(46, 2, 18, 20); r('O', B('0,2! 17,24 0,52! -17,24'), 5); ink(O('-16,-48 0,-34 16,-48'), 5); ink(O('-74,-52 -56,-46'), 5); ink(O('56,-46 74,-52'), 5) })
  })
  ink(O('226,1420 226,1470 204,1515'), 5); ink(O('400,1430 406,1490'), 5); ink(O('300,1440 304,1500'), 5)
  // star flowers of the herb bed
  bold(() => { for (const t of ['1240,1540 1200,1476 1130,1440 1086,1456', '1366,1540 1410,1476 1460,1440 1530,1436']) r('G', LOCK(t, 38, .5, .3)); r('G', T('1236,1540 1232,1440 1196,1350', [17, 16, 15])); r('G', T('1372,1540 1376,1460 1410,1390', [17, 16, 15])); at('stalk', 0, 0, 1, 0, () => r('G', T('1304,1540 1314,1400 1334,1280', [18, 17, 16]))) }, 2)
  for (const t of ['1240,1540 1200,1476 1130,1440 1086,1456', '1366,1540 1410,1476 1460,1440 1530,1436']) rib(t, .75, 4)
  bold(() => { bloom('R', 1184, 1330, 70, 6, .94, 10); bloom('R', 1334, 1246, 80, 7, .94); bloom('R', 1424, 1376, 68, 6, .9, 20) }, 1)
  wisps(1080, 1330, .8); wisps(1450, 1290, .7)
}),
scene('witchcottage', "Herbalist's Cottage", () => {
  bg('K', 4); pen(4, () => { r('Y', E(226, 190, 118)); r('S', LOBES('250,310 240,262 300,222 390,206 470,226 520,262 510,310 450,326 370,320 310,330', 70, .48)); ink(O('330,272 360,250 396,256'), 4); ink(O('420,286 450,266 478,278'), 4); land('L', '-10,900 200,760 420,860 700,760 1200,860 1510,740') })
  pen(5, () => { for (const [x, y, q, c] of [[1420, 600, 150, 'M'], [70, 606, 180, 'M']]) { r('B', B(`${x - 26},1040! ${x - 16},800 ${x - 30},${y + 60}! ${x + 30},${y + 60}! ${x + 18},800 ${x + 34},1040!`)); r(c, LOBES([[x, y - q * 1.2], [x + q, y - q * .4], [x + q * .9, y + q * .6], [x, y + q * .9], [x - q * .9, y + q * .6], [x - q, y - q * .4]], q * .7, .42))
      // the trunk forks inside the crown, and each limb carries a mass of leaves
      const s = x < 700 ? 1 : -1, X = u => x + s * u * q; at('limb', 0, 0, 1, 0, () => { r('B', B([[x - s * 32, 1040, 1], [x - s * 20, 820], [X(-.16), y + q * .7], [X(-.36), y + q * .3], [X(-.6), y + q * .02, 1], [X(-.44), y - q * .1, 1], [X(-.16), y + q * .22], [X(-.06), y + q * .3, 1], [X(-.02), y - q * .1], [X(.02), y - q * .5, 1], [X(.2), y - q * .5, 1], [X(.16), y], [X(.16), y + q * .24, 1], [X(.4), y + q * .1], [X(.56), y - q * .1, 1], [X(.7), y + q * .06, 1], [X(.48), y + q * .36], [X(.18), y + q * .7], [x + s * 20, 820], [x + s * 32, 1040, 1]].map(([a, b, k]) => Object.assign([a, b], k ? { corner: true } : {})))) })
      at('mass', 0, 0, 1, 0, () => { for (const [u, v, a, b] of [[.08, -.72, .52, .34], [.66, -.12, .38, .3], [-.6, -.08, .4, .32]]) { const m = [X(u), y + v * q]; r('G', LOBES(Array.from({ length: 8 }, (_, i) => [m[0] + a * q * Math.cos(i * Math.PI / 4), m[1] + b * q * Math.sin(i * Math.PI / 4)]), q * .36, .44)); if (m[0] > 40 && m[0] < 1460) leafy(m[0], m[1], .8) } }) } })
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
  const win = (x, y) => { bold(() => { r('B', RR(x - 80, y - 80, 160, 150, 14)); r('B', B([[x - 88, y + 88, 1], [x + 88, y + 88, 1], [x + 78, y + 140, 1], [x - 78, y + 140, 1]].map(([a, b]) => { const v = [a, b]; v.corner = true; return v }))) }, 3); r('Y', Q(x - 60, y - 60, 120, 112)); ink(L([[x, y - 60], [x, y + 30]]), 6); ink(L([[x - 60, y - 14], [x + 60, y - 14]]), 5); bold(() => r('G', LOBES([[x - 84, y + 94], [x - 72, y + 48], [x, y + 34], [x + 72, y + 48], [x + 84, y + 94]], 46, .5, [])), 2); at('winflower', x, y, 1, 0, () => { for (const u of [-56, 0, 56]) { const v = u ? 76 : 60; r('L', mini(u, v, 29, u), 4) } }) }
  win(588, 950); win(1048, 950)
  ink(O('480,1110 530,1106 560,1114'), 4);
  r('E', B('690,1150! 950,1150! 990,1206! 650,1206!')) })
  r('S', B('726,1194! 1040,1194! 1030,1290 940,1400 900,1520! 500,1520! 560,1400 700,1300')); for (const [x, y, a, b] of [[840, 1240, 60, 14], [826, 1316, 50, 14], [800, 1404, 50, 14]]) at('pathstone', x, y, 1, 0, () => r('E', E(0, 0, a, b + 5), 4))
  // cauldron over the fire
  at('kettle', 226, 1270, .96, 0, () => {
    // three poles, lashed where they cross, the third set back behind the fire; an iron with a hook hangs from the lashing and carries the kettle
    bold(() => { r('B', T('0,-390 116,-160 238,74', [18, 19, 20])); r('B', T('60,-462 0,-372 -204,208', [20, 19, 21])); r('B', T('-60,-462 0,-372 204,208', [20, 19, 21])); r('S', RR(-50, -410, 100, 76, 16)) }, 2)
    ink(O('-34,-386 0,-380 34,-386'), 5); ink(O('-34,-360 0,-354 34,-360'), 5)
    // three tongues of fire on crossed logs
    bold(() => r('R', B('-104,190! -126,140 -106,100 -112,56! -76,78 -56,110! -44,70 -10,50 0,10! 30,50 46,80 52,110! 72,82 88,74 110,46! 108,96 128,140 104,190!')), 3); r('Y', B('-62,190! -76,156 -56,126! -30,144 -20,152! -8,124 0,96! 26,128 34,152! 44,142 58,126! 76,156 62,190!'))
    bold(() => { r('B', T('-150,214 0,192 152,212', [24, 26, 24])); r('S', E(-158, 215, 17, 24)); r('S', E(160, 213, 17, 24)) }, 2); ink(O('-90,202 -40,194 10,192'), 4); ink(O('40,202 80,204 110,212'), 4)
    // a wire handle from lug to lug, lying in the open hook that hangs from the lashing
    at('iron', 0, 0, 1, 0, () => bold(() => r('E', B('-17,-340! 17,-340! 17,-274! 0,-256 -17,-274!')), 2)); dot(0, -286, 6); ink(O('0,-262 2,-244 17,-228 18,-208 2,-194 -14,-202 -17,-218'), 10)
    at('brew', 0, -30, .78, 0, () => { bold(() => { r('E', B('-150,-90! -186,-34 -172,36 -108,86 0,102 108,86 172,36 186,-34 150,-90!')); r('L', E(0, -92, 172, 60)) }, 5); r('M', E(0, -90, 132, 34)); ink(O('-146,0 -134,36 -100,62'), 5)
      for (const [x, y, q] of [[-54, -92, 7], [-6, -78, 5], [44, -98, 8], [80, -84, 5]]) dot(x, y, q, q * .7) })
    ink(O('-122,-94 -116,-148 -70,-190 0,-204 70,-190 116,-148 122,-94'), 11); for (const s of [-1, 1]) dot(s * 122, -92, 9)
  })
  // the herb bed at the wall, a basket of what was picked, and the cat that guards both
  bold(() => { r('G', LOBES('1268,1190 1272,1126 1326,1084 1392,1096 1450,1056 1530,1080 1580,1190', 66, .48, [])); r('B', B('1250,1184! 1520,1184! 1520,1290! 1264,1290!')) }, 3); ink(L('1262,1238 1500,1238'), 5); minis('L', [[1338, 1144, 40, 40], [1438, 1122, 44, 20]])
  at('trug', -640, 26, .93, 0, () => {
    bold(() => r('B', T('1272,1412 1262,1320 1300,1262 1370,1240 1440,1262 1478,1320 1468,1412', [16, 16, 16, 16, 16, 16, 16], 0, 1, false)), 2)
    const apple = (x, y, q, t) => at('apple', x, y, q / 40, t, () => { bold(() => r('O', B('0,-30 24,-42 42,-18 36,18 12,40 0,36 -12,40 -36,18 -42,-18 -24,-42')), 2); ink(O('-10,-28 0,-22 10,-28'), 4); ink(O('0,-24 2,-40 10,-50'), 6) })
    apple(1312, 1382, 40, -14); apple(1430, 1384, 38, 12); apple(1371, 1366, 42, 4)
    bold(() => { r('Y', B('1262,1424! 1478,1424! 1464,1478 1424,1496! 1316,1496! 1276,1478')); r('Y', RR(1246, 1396, 248, 36, 14)) }, 3); for (const x of [1300, 1346, 1394, 1440]) ink(L([[x, 1446], [x + (1370 - x) * .1, 1478]]), 5) })
  at('puss', 1086, 1470, .91, 0, () => {
    bold(() => { r('E', T('-96,-20 -168,-14 -196,-66 -172,-120 -188,-170', [22, 22, 21, 19, 15])); r('E', B('-56,-214! -84,-160 -108,-116 -138,-74 -148,-24 -134,4 -100,14 -66,8! -52,18 -26,18 0,6! 26,18 52,18 66,8! 100,14 134,4 148,-24 138,-74 108,-116 84,-160 56,-214!')) }, 5)
    for (const f of [0, 1]) { const m = q => f ? F(q) : q; ink(m(O('-54,-92 -50,-50 -58,-16 -66,6')), 8); ink(m(O('-66,-58 -92,-72 -118,-54 -126,-30')), 6); ink(m(L('-40,-2 -39,12')), 4); ink(m(L('-22,-2 -22,12')), 4); ink(m(L('-108,-8 -106,6')), 4); ink(m(L('-90,-8 -89,6')), 4) } ink(O('0,-68 0,4'), 8)
    bold(() => r('S', B('-70,-226! -84,-190 -92,-162! -72,-168 -60,-154! -54,-134 -40,-118! -28,-130 -18,-134! -10,-112 0,-94! 10,-112 18,-134! 28,-130 40,-118! 54,-134 60,-154! 72,-168 92,-162! 84,-190 70,-226!')), 3); for (const t of ['-46,-176 -42,-156', '-14,-172 -11,-148', '16,-172 13,-150', '48,-176 44,-156']) ink(L(t), 4)
    at('pusshead', 0, -250, .86, 3, () => { bold(() => r('E', B('0,-84 20,-83 38,-79! 52,-112 80,-142! 94,-104 94,-52! 112,-24 122,8 108,40 66,64 0,72 -66,64 -108,40 -122,8 -112,-24 -94,-52! -94,-104 -80,-142! -52,-112 -38,-79! -20,-83')), 5)
      ink(O('-76,-110 -80,-84 -78,-66'), 4); ink(O('76,-110 80,-84 78,-66'), 4); spark(-40, -14, 14, 17); spark(40, -14, 14, 17); ink(B('-12,12! 0,8 12,12! 0,26!'), 2, true); ink(O('-24,36 -10,42 0,28 10,42 24,36'), 5); for (const f of [-1, 1]) { ink(L([[f * 50, 22], [f * 86, 18]]), 4); ink(L([[f * 48, 34], [f * 80, 38]]), 4) } for (const x of [-18, 0, 18]) ink(L([[x, -70], [x * .8, -46]]), 5) }) })
  wisps(470, 1480, .8); wisps(480, 1250, .7)
}),
scene('genielamp', 'Lamp of Wonders', () => {
  bg('U', 4)
  // night over the desert: moon, dunes, a palace
  pen(4, () => { r('Y', B('190,60! 90,60 30,130 38,220 100,290 200,290! 130,250 104,180 130,100'))
    at('palace', 1322, 850, .8, 0, () => { r('P', Q(-124, -190, 250, 230)); r('L', B('-78,-190! -90,-230 -70,-270 -30,-290 0,-340! 30,-290 70,-270 90,-230 78,-190!')); for (const x of [-150, 150]) { r('S', Q(x - 34, -270, 68, 310)); r('L', B(`${x - 40},-270! ${x - 50},-306 ${x - 24},-336 ${x},-376! ${x + 24},-336 ${x + 50},-306 ${x + 40},-270!`)) } })
    r('S', B('-20,870! 160,800 380,820 700,870 1000,850 1240,840 1520,850! 1520,1540! -20,1540!')); r('O', B('-20,990! 300,940 700,980 1100,970 1520,930! 1520,1540! -20,1540!')) })
  at('palacewin', 1322, 850, .93, 0, () => pen(4, () => { r('O', ARCH(-30, -112, 60, 100)); for (const x of [-84, 50]) r('Y', ARCH(x, -130, 34, 60)); for (const x of [-146, 112]) r('Y', ARCH(x, -196, 34, 60)) }))
  at('gleam', 0, 0, 1, 0, () => { for (const [x, y, q] of [[330, 90, 46], [1390, 130, 50], [300, 262, 38], [1330, 330, 40]]) r('Y', STAR(x, y, q, 4, .42), 5) }); for (const [x, y] of [[410, 340], [60, 420], [1450, 260], [1450, 440], [470, 60], [1270, 50]]) dot(x, y, 6)
  at('carpet', 38, 0, [.95, 1], 0, () => {
  // carpet with its border, lozenges and fringes
  const rug = B('200,1200! 760,1214 1320,1200! 1410,1310 1480,1450! 760,1474 40,1450! 110,1310'), field = B('262,1236! 760,1248 1258,1236! 1320,1316 1366,1404! 760,1424 154,1404! 200,1316')
  each(9, i => { const u = i / 8; ink(O(`${190 - 150 * u},${1212 + 230 * u} ${160 - 150 * u},${1214 + 236 * u} ${130 - 150 * u},${1226 + 236 * u}`), 5); ink(O(`${1330 + 150 * u},${1212 + 230 * u} ${1360 + 150 * u},${1214 + 236 * u} ${1390 + 150 * u},${1226 + 236 * u}`), 5) })
  bold(() => r('R', rug), 4); r('M', field, 5)
  for (const f of [1, -1]) at('rug', 760, 0, [f, 1], 0, () => { r('Y', P([[420, 1258], [524, 1324], [440, 1396], [326, 1324]]), 5); r('R', P([[422, 1292], [474, 1325], [432, 1360], [376, 1325]]), 5); for (const [x, y] of [[300, 1270], [540, 1386], [480, 1262], [200, 1300]]) ink(P([[x, y - 11], [x + 17, y], [x, y + 11], [x - 17, y]]), 2, true); each(7, i => ink(L([[14 + i * 95, 1441 - i * 1.6], [38 + i * 95, 1453 - i * 1.6], [62 + i * 95, 1440 - i * 1.6]]), 4)) })
  })
  // smoke: small curls first, then the great one with the stars it carries
  hair([['210,600 110,560 50,480 90,400 160,420 150,480', 30, 'L', [0]], ['660,170 520,110 430,160 440,250 510,250', 30, 'L', [0]]], 4, [0], .4, .8)
  const sp = smokeSA('196,826 142,690 262,556 530,522 850,540 1100,446 1174,282 1050,160 790,128 604,206 600,318 730,352 834,304 790,250', [13, 46, 88, 106, 108, 106, 100, 88, 70, 57, 44, 34, 24, 4], [['L', -1, 1], ['P', -1, -.62], ['P', .62, 1]])
  for (const [u, q, a] of [[.2, 48, 10], [.29, 54, -20], [.385, 56, 14], [.475, 52, -12], [.555, 42, 20], [.63, 37, -8], [.695, 28, 12]]) { const [x, y] = sp.at(u); r('Y', STAR(x, y, q, 5, q < 30 ? .62 : q < 40 ? .56 : .5, -90 + a), 5) }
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
    r('E', E(-598, 782, 45, 19, 5), 6); ink(O('-634,850 -590,862 -540,834'), 5); ink(O('-624,884 -578,894 -526,864'), 5); ink(O('-380,1112 -470,1060 -540,980 -566,930'), 4)


    // body: round gems above, fluted below
    const seam = v => 1046 - (Math.min(410, Math.abs(v)) / 404) ** 2 * 58
    within(body, () => { each(10, i => { const f = v => -410 + v * 82, a = f(i), b = f(i + 1), m = (a + b) / 2, a2 = i === 0 ? 2.6 : 1, b2 = i === 9 ? 2.6 : 1; r(i % 2 ? 'O' : 'Y', B(`${i === 0 ? -430 : a},${seam(a)}! ${m},${seam(m)} ${i === 9 ? 430 : b},${seam(b)}! ${b * .62 * b2},1140 ${b * .25 * b2},1210! ${a * .25 * a2},1210! ${a * .62 * a2},1140`), 5); ink(O(`${a + 18},${seam(a) + 16} ${m},${seam(m) + 30} ${b - 18},${seam(b) + 16}`), 4) }) })
    for (const f of [0, 1]) { const o = O('-226,900 -310,906 -390,950 -412,1012 -370,1084 -270,1146 -170,1180 -104,1196'); ink(f ? F(o) : o, 7) }
    for (const [x, y] of [[-300, 970], [-156, 1000], [0, 1008], [156, 1000], [300, 970]]) at('gem', 0, 0, 1, 0, () => r('R', E(x, y, 27, 22), 5)); for (const [x, y] of [[-230, 988], [-78, 1006], [78, 1006], [230, 988]]) ink(P([[x, y - 14], [x + 13, y], [x, y + 14], [x - 13, y]]), 2, true)
    for (const t of ['0,790 0,896', '-54,792 -84,830 -94,890', '54,792 84,830 94,890']) ink(O(t), 5); each(9, i => { const x = -184 + i * 46; dot(x, 948 - (x / 210) ** 2 * 32, 7) })
    ink(O('-236,1304 -120,1334 0,1342 120,1334 236,1304'), 5); for (const t of ['-38,1232 -60,1262 -96,1300', '0,1232 0,1312', '38,1232 60,1262 96,1300']) ink(O(t), 5); 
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
  bold(() => r('O', B('440,800! 450,740 510,690 580,650 660,600 740,570 840,570 930,600 1010,650 1090,690 1150,740 1180,800!')), 3)
  bold(() => {
    r('Y', B('664,590! 640,440! 710,520 786,400! 862,520 932,440! 908,590! 786,612')); r('R', B('654,544! 786,572 918,544! 912,606! 786,636 660,606!'))
    at('goblet', 554, 690, 1, -7, () => { r('Y', B('-13,-70! 13,-70! 14,-36 46,-10! 40,6 0,12 -40,6 -46,-10! -14,-36')); r('Y', B('-60,-176! 60,-176! 58,-120 34,-80 0,-66 -34,-80 -58,-120')); r('R', E(0, -176, 60, 18)) })
  }, 4); dot(640, 428, 13); dot(786, 386, 15); dot(932, 428, 13); for (const x of [710, 786, 862]) at('gem', 0, 0, 1, 0, () => r('M', E(x, x === 786 ? 604 : 590, 20, 17), 4)); at('crowngem', 0, 0, 1, 0, () => r('G', B('786,472! 812,512 786,552! 760,512'), 5)); ink(O('504,592 552,604 604,578'), 5)
  bold(() => { r('M', P('932,596 982,546 1070,546 1120,596 1026,702')) }, 3); ink(L('932,596 1120,596'), 5); ink(L('1026,702 996,596 982,546'), 5); ink(L('1026,702 1056,596 1070,546'), 5)
  for (const [x, y, a, b, t] of [[604, 694, 48, 29, -8], [650, 736, 48, 29, 6], [566, 744, 48, 29, -6], [810, 670, 48, 29, 4], [870, 716, 48, 29, 8], [774, 728, 48, 29, -4], [976, 684, 48, 29, 10], [1096, 736, 48, 29, 16], [1010, 734, 48, 29, 4]]) coinC(x, y, a, b, t, 10)
  const box = B('400,790! 1220,790! 1190,1190! 430,1190!')
  bold(() => { r('B', box); r('U', B('376,770! 1244,770! 1240,836! 380,836!')) }, 6)
  within(box, () => { for (const [y, a, b] of [[950, 380, 1250], [1070, 380, 1250]]) ink(L([[a, y], [b, y]]), 6); r('U', P('520,836 616,836 624,1200 536,1200')); r('U', P('1004,836 1100,836 1084,1200 996,1200')) }); ink(L('403,836 430,1190 1190,1190 1217,836'), 6); ink(L('380,836 1240,836'), 6)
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
  bg('L', 5); chips([[330, 90, 80], [420, 140, 70], [350, 210, 60], [1100, 80, 80], [1010, 130, 70], [1130, 200, 60], [1450, 640, 60], [1330, 90, 70], [560, 70, 60]], 40)
  // the floor
  r('S', Q(-10, 1210, 1520, 300)); for (const y of [1300, 1400]) ink(L([[-10, y], [1510, y]]), 4); for (const [x, y] of [[1290, 1210], [1440, 1300], [1330, 1400], [180, 1400]]) ink(L([[x, y], [x, y + (y > 1390 ? 120 : y < 1290 ? 90 : 100)]]), 4)
  // window with the moon
  at('window', 8, -14, [.88, .9], 0, () => {
  bold(() => { r('S', ARCH(26, 140, 210, 420)); r('S', RR(8, 544, 246, 42, 10)) }, 3); const pan = ARCH(58, 176, 146, 368); r('U', pan); within(pan, () => { r('Y', [['M', 156, 250], ['C', 92, 242, 72, 308, 102, 348], ['C', 124, 372, 162, 364, 174, 334], ['C', 136, 342, 122, 288, 156, 250], ['Z']]); land('M', '40,500 100,474 160,502 220,464', 600) }); ink(pan, 6); ink(L('58,396 204,396'), 7); ink(L('131,396 131,544'), 7); ink(STAR(168, 292, 13), 2, true) })
  // his shield on the wall
  at('shield', 1376, 280, .68, 3, () => { const s = B('-130,-150! 0,-176 130,-150! 136,20 90,130 0,206! -90,130 -136,20'), s2 = B('-84,-106! 0,-124 84,-106! 88,14 58,94 0,142! -58,94 -88,14'); bold(() => r('Y', s), 5); r('R', s2); within(s2, () => { r('Y', P('-140,30 0,-60 140,30 140,110 0,20 -140,110')) }); ink(s2, 6) })
  // the bed: a carved headboard between two posts
  bold(() => r('B', B('330,900! 330,440! 400,430 460,360 540,346 610,342 664,250 750,236 836,250 890,342 960,346 1040,360 1100,430 1170,440! 1170,900!')), 5); at('panel', 0, 0, 1, 0, () => r('M', B('372,900! 372,482! 430,462 482,410 556,392 636,384 694,296 750,284 806,296 864,384 944,392 1018,410 1070,462 1128,482! 1128,900!')))
  bold(() => { for (const x of [300, 1200]) { r('B', RR(x - 36, 450, 72, 980, 8)); r('Y', RR(x - 50, 414, 100, 44, 14)); r('Y', E(x, 366, 46)) } }, 5)
  // pillow
  bold(() => r('S', B('366,650! 460,616 600,606 750,602 900,606 1040,616 1134,650! 1112,740 1120,820 1136,930! 750,960 364,930! 380,820 388,740')), 5); for (const t of ['390,672 430,694 452,740', '1110,672 1070,694 1050,740']) ink(O(t), 5)
  // head in its helmet, a little to one side
  at('helm', 700, 676, 1.02, -8, () => {
    bold(() => { r('R', LOCK('-8,-236 -56,-318 -160,-338 -234,-280 -254,-196', 66, .5, .4)); r('Y', LOCK('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', 42, .45, .4)) }, 4); comb('-8,-236 -56,-318 -160,-338 -234,-280 -254,-196', 66, [-.3, .3], .14, .8, 5, .5, .4); within(LOCK('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', 42, .45, .4), () => rib('6,-236 -10,-350 -80,-424 -170,-436 -236,-404', .8, 5))
    bold(() => r('E', B('-168,60! -172,-80 -130,-190 0,-250 130,-190 172,-80 168,60! 150,150 80,210 0,220 -80,210 -150,150')), 5)
    r('P', B('0,-110 70,-98 112,-50 120,20 104,80 62,126 0,142 -62,126 -104,80 -120,20 -112,-50 -70,-98'))
    visage(0, 14, 1.06, 0, { shut: true, lash: false, brow: -40 }); r('B', B('0,68! 26,54 50,64 78,62! 70,92 36,108 0,94! -36,108 -70,92 -78,62! -50,64 -26,54')); ink(O('22,78 40,86 58,82'), 4); ink(O('-22,78 -40,86 -58,82'), 4)
    bold(() => r('Y', B('-182,-66! -190,-126 -140,-162 0,-190 140,-162 190,-126 182,-66! 100,-94 0,-102 -100,-94')), 3); for (const x of [-96, -48, 0, 48, 96]) ink(L([[x, -150 + Math.abs(x) * .08], [x, -122 + Math.abs(x) * .08]]), 8); dot(-156, -86, 9); dot(156, -86, 9); ink(O('0,-234 0,-212'), 5) })
  // his teddy bear under the same blanket
  at('toy', 986, 786, 1.06, 10, () => { bold(() => { for (const f of [-1, 1]) r('Y', E(f * 86, -92, 46)); r('Y', B('0,-104 70,-84 102,-20 92,50 60,140 -60,140 -92,50 -102,-20 -70,-84')) }, 5); for (const f of [-1, 1]) { spark(f * 42, -30, 12, 14) }
    r('S', E(0, 22, 56, 44)); ink(B('-20,-6! 0,-12 20,-6! 14,10 0,18 -14,10'), 2, true); ink(O('0,16 0,32'), 5); ink(O('-24,34 -10,44 0,32 10,44 24,34'), 5); ink(O('0,-100 -3,-74 0,-50'), 4); for (const y of [-88, -74, -60]) ink(L([[-9, y], [7, y]]), 4) })
  // the mattress and the end of the bed
  bold(() => r('M', B('330,1120! 1170,1120! 1170,1400! 330,1400!')), 5); for (const t of ['548,1318 578,1296 600,1264', '952,1318 922,1296 900,1264']) ink(O(t), 4)
  // the quilt: over his belly, then in two long ridges over his legs, up over the knees and up again over his toes
  const ridge = (u, w) => Math.exp(-(((u - .425) / w) ** 2)) + Math.exp(-(((u - .575) / w) ** 2)), q = (u, v) => { const w = 850 + 190 * v, t = u - .5, h = Math.cos(t * Math.PI), z = Math.max(0, Math.min(1, v)); return [750 + t * w, 890 + v * 430 - h * (34 + 50 * Math.sin(v * Math.PI * .8) * (1 - z * .6)) + (1 - h) * 34 - ridge(u, .075) * (44 * Math.exp(-(((v - .46) / .16) ** 2)) + 124 * Math.min(1, z / .93) ** 4)] }
  bold(() => r('B', RR(262, 1340, 976, 116, 14)), 5); ink(O('320,1376 480,1370 640,1378'), 4); ink(O('860,1374 1020,1380 1170,1372'), 4); ink(O('420,1420 640,1414 860,1422'), 4)
  const quilt = warpB(RR(0, 0, 1, 1, .03), q, 40)
  bold(() => r('U', quilt), 6)
  within(quilt, () => { const cs = ['R', 'Y', 'M', 'L', 'S', 'U']; each(3, j => each(6, i => r(cs[(i * 5 + j * 2) % 6], warpB(Q(i / 6, .155 + j * .252, 1 / 6, .252), q, 12))))
    each(3, j => each(6, i => { const v = .155 + (j + .5) * .252, [x0, y0] = q((i + .5) / 6, v), [xa, ya] = q((i + .35) / 6, v), [x1, y1] = q((i + .65) / 6, v), k = i === 4 && j === 2 ? 3 : (i + j * 2) % 4, edge = i % 3 === 1; at('patch', x0 + (edge ? (i === 1 ? -8 : 8) : 0), y0 + (j === 2 && (i === 2 || i === 3) ? (i === 2 ? -26 : -8) : j ? (edge ? -5 : 0) : i === 3 ? -12 : 12), j === 2 && (i === 2 || i === 3) ? .6 : j ? (edge && k ? .76 : .9) : .7, Math.atan2(y1 - ya, x1 - xa) * 57.3, () => {
      if (k === 0) r(cs[(i * 5 + j * 2 + 1) % 6], STAR(0, 3, 38, 5, .5)); if (k === 1) for (const [x, y] of [[-34, -20], [34, -20], [0, 0], [-34, 22], [34, 22]]) dot(x, y, 7)
      if (k === 2) r(cs[(i * 5 + j * 2 + 3) % 6], B('0,-16! 14,-32 34,-28 36,-4 0,34! -36,-4 -34,-28 -14,-32')); if (k === 3) for (const x of [-36, 0, 36]) ink(L([[x, -17], [x, 17]]), 5) }) }))
    r('P', warpB(Q(-.02, .91, 1.04, .2), q, 60)) }); ink(quilt, 6)
  // his feet come out under its hem and over the end of the bed: thick socks, the soles to us, the big toes inwards
  for (const f of [-1, 1]) at('foot', 750 + f * 82, 1246, [f * .92, .92], f * 11, () => { const sole = B('-62,-66 -54,-108 -24,-130 16,-122 48,-96 64,-52 58,-6 46,36 48,78 34,110 2,122 -30,112 -44,80 -38,38 -46,-8'); bold(() => r('R', sole), 5); within(sole, () => { r('Y', B('-90,-58! -30,-74 30,-66 90,-40! 90,-180! -90,-180!')); r('Y', B('-80,74! -30,58 30,58 80,74! 80,180! -80,180!')) }); ink(sole, 6); for (const y of [-30, -4, 22]) ink(O([[-20, y], [6, y + 7], [30, y + 1]]), 5) })
  // the sheet, turned over the edge and drawn up to his chin
  const sheet = [...warpB(L([[-.015, -.04], [1.015, -.04]]), q, 40), ...warpB(L([[1.015, .175], [-.015, .175]]), q, 40).map(([o, ...v]) => ['L', ...v]), ['Z']]; bold(() => r('S', sheet), 5); ink(warpB(L([[-.01, .145], [1.01, .145]]), q, 40), 4)
  each(15, i => { const [x, y] = q(.045 + i * .065, .053); if (i % 2) dot(x, y - 2, 7); else at('hem', x, y - 2, 1, 0, () => r('R', P('0,-21 22,0 0,21 -22,0'), 5)) })
  // night table: candle and a book of tales
  bold(() => { r('B', Q(34, 900, 160, 470)); r('B', RR(14, 868, 200, 40, 8)) }, 5); ink(RR(58, 940, 112, 120, 8), 6); r('Y', E(114, 1000, 18)); ink(RR(58, 1090, 112, 230, 8), 6)
  bold(() => { r('R', Q(30, 822, 160, 46)); r('S', Q(80, 700, 64, 102)); r('Y', B('44,786! 180,786! 164,824! 60,824!')); r('O', B('112,584! 140,636 136,676 112,686 88,676 84,636')) }, 4); ink(L('112,660 112,700'), 6); ink(L('60,846 170,846'), 4); ink(O('80,720 92,752 104,724 122,744 144,720'), 5)
  // his sword leans on the wall
  at('sword', 1358, 1002, .98, -11, () => { bold(() => { r('B', Q(-30, -280, 60, 110)); r('E', P('-34,-160 34,-160 34,370 0,430 -34,370')); r('Y', RR(-90, -190, 180, 42, 18)); r('Y', E(0, -310, 42)) }, 5); ink(L('0,-140 0,360'), 5); for (const y of [-240, -214]) ink(L([[-15, y + 5], [15, y - 5]]), 5) })
}),
scene('rapunzel', 'Tower of the Long Braid', () => {
  bg('K', 4)
  pen(4, () => { r('Y', E(190, 200, 110)); puff(1350, 300, 330, 110, 0, 'S'); puff(150, 520, 340, 100, 1, 'S'); land('M', '-10,1010 200,900 420,980 960,960 1240,860 1510,960'); land('G', '-10,1160 300,1090 1100,1120 1510,1080')
    for (const [x, y, q] of [[1350, 930, 130], [160, 1000, 100], [1168, 1020, 74]]) { r('E', B(`${x - 22},1270! ${x - 14},1150 ${x - 26},${y + 50}! ${x + 26},${y + 50}! ${x + 16},1150 ${x + 28},1270!`)); r('G', LOBES([[x, y - q * 1.3], [x + q, y - q * .4], [x + q * .9, y + q * .6], [x, y + q * .9], [x - q * .9, y + q * .6], [x - q, y - q * .4]], q * .72, .44)); leafy(x, y - q * .2, q / 100) } })
  birds(1080, 110, .8, 3)
  land('M', '-10,1280 300,1240 1100,1240 1510,1290', 1510, 5)
  // a plain square keep, seen a little from the right: battlements, two walls, corner stones
  ink(L('508,40 508,260'), 9); bold(() => r('R', B('512,46! 570,70 640,48 706,66! 670,92 700,124! 640,112 570,136 512,116!')), 3)
  const edge = (x0, x1) => y => x0 + (x1 - x0) * (y - 300) / 1070, eL = edge(458, 436), eC = edge(922, 944)
  bold(() => {
    r('E', P('922,300 1012,318 1036,1332 944,1370')); r('S', P('458,300 922,300 944,1370 436,1370'))
    r('E', P('938,150 968,156 968,232 994,237 994,162 1028,169 1028,352 938,334')); r('S', P([[440, 334], ...[0, 1, 2, 3].flatMap(i => [[440 + i * 136, i ? 226 : 150], [440 + i * 136, 150], [530 + i * 136, 150], [530 + i * 136, i < 3 ? 226 : 150]]), [938, 334]]))
  }, 6)
  ink(L('440,290 938,290 1028,308'), 5); 
  each(18, i => { if (i > 0 && i < 10) return; const y = 336 + i * 57, h = 57, w = i % 2 ? 46 : 80; for (const [e, f] of [[eL, 1], [eC, -1]]) if (f < 0 || i < 15) ink(L([[e(y), y], [e(y) + w * f, y], [e(y + h) + w * f, y + h], [e(y + h), y + h]]), 4.5) })
  // a string course round the keep, stones in the walls
  bold(() => { r('E', P('440,862 934,862 936,902 438,902')); r('S', P('934,862 1022,866 1023,908 936,902')) }, 3)
  chips([[590, 362, 56], [796, 362, 56], [590, 948, 58], [830, 950, 50], [590, 1290, 60], [650, 1322, 56], [580, 1200, 48], [650, 1234, 44]], 27)
  chips([[966, 400, 40], [984, 440, 36], [964, 560, 40], [962, 830, 40], [968, 970, 42], [990, 1012, 36], [972, 1130, 40], [992, 1172, 38], [970, 1290, 40]], 25)
  at('slit', 0, 0, 1, 0, () => r('U', B('962,664! 966,632 982,610 998,634 1002,668! 1002,762! 962,756!'), 6))
  at('winframe', 0, 0, 1, 0, () => r('E', ARCH(548, 972, 120, 154, .95), 6)); r('U', ARCH(580, 1006, 56, 118, .95), 6); ink(L('538,1128 678,1128'), 10)
  // the open window; she leans on the sill, and her braid runs over it and down the wall
  const holeR = ARCH(552, 426, 276, 340, .94), braidW = u => 38 + Math.min(1, u * 6) * 8
  at('chamber', 0, 0, 1, 0, () => {
    const archR = ARCH(506, 376, 368, 390, .94); bold(() => r('E', archR), 4); within(archR, () => { each(8, i => { const a = 200 + i * 20; ink(L([pol(690, 566, 120, a), pol(690, 566, 240, a)]), 5) }); for (const y of [566, 632, 698]) ink(L([[490, y], [890, y]]), 5) })
    r('U', holeR) })
  within(holeR, () => at('maiden', 690, 594, 1, 0, () => {
    r('O', B('0,-126 48,-112 74,-84 80,-10 100,60 100,170! -100,170! -98,60 -84,-10 -74,-84 -48,-112'), 6)
    bold(() => r('M', B('-140,180! -136,124 -104,96 -44,80! -28,104 0,112 28,104 44,80! 104,96 136,124 140,180!')), 2)
    r('S', B('-24,50! -26,78 -44,82! -24,106 0,112 24,106 44,82! 26,78 24,50!'), 5) }))
  ink(holeR.slice(0, -1), 7)
  at('ledge', 0, 0, 1, 0, () => bold(() => r('R', RR(474, 760, 450, 58, 12)), 4))
  // a pot of flowers at the end of the sill
  at('sillpot', 510, 762, .95, 0, () => { bold(() => { r('G', LOBES('-40,-54 -100,-62 -108,-122 -62,-168 0,-178 54,-136 62,-84 44,-54', 52, .46, [])); r('U', B('-42,-58! 42,-58! 32,0! -32,0!')) }, 2); for (const [x, y, t] of [[-70, -98, 0], [-14, -144, 30], [2, -90, 50]]) r('R', mini(x, y, 27, t), 4) })
  at('sleeve', 0, 0, 1, 0, () => { bold(() => r('M', B('752,664! 806,672 852,700 890,742 910,776 896,800 862,802 818,782! 822,734! 780,740!')), 2); ink(O('842,738 862,750 876,768'), 5); ink(O('806,692 830,704 846,722'), 4) })
  at('sleeveleft', 0, 0, 1, 0, () => { bold(() => r('M', B('632,672! 594,682 562,708 540,744 532,778 546,800 572,798 600,772! 606,730! 634,726!')), 2); ink(O('590,744 574,756 562,772'), 5); ink(O('588,702 574,714 564,730'), 4) })
  at('tresses', 0, 0, 1, 0, () => {
    bold(() => r('O', LOCK('1130,1396 1220,1360 1290,1400 1370,1380', 38, .4, .6)), 4); comb('1130,1396 1220,1360 1290,1400 1370,1380', 38, [-.3, .3], .3, .8, 4, .4, .6)
    braidSA('752,640 762,700 746,780 738,840 752,920 734,1060 752,1200 840,1320 980,1396 1140,1396', braidW, 18, 'O', 'Y') })
  at('maidenface', 690, 594, 1, 0, () => {
    r('S', FACE(0, 0, .64), 6); r('O', B('0,-88! -30,-70 -52,-36 -62,14! -84,-30 -76,-92 -44,-130 0,-142 44,-130 76,-92 86,-30 84,40 70,92! 58,30 48,-30 26,-68'), 6); ink(O('-16,-112 -46,-92 -62,-56'), 4); ink(O('16,-116 46,-94 64,-50 68,0'), 4)
    for (const f of [-1, 1]) { spark(f * 24, 0, 8, 11, -.3); ink(O([[f * 38, -20], [f * 24, -27], [f * 11, -23]]), 4) } ink(O('-20,32 0,45 20,32'), 5); ink(O('-2,12 4,20 -3,23'), 4) })
  // one hand on the sill, the other on the braid
  for (const f of [1, -1]) at('palm', f > 0 ? 798 : 618, 752, [f, 1], 0, () => { bold(() => { r('M', B('30,-34! 34,24! -4,22 -8,-26!')); r('S', B('-6,-22! -40,-20 -64,-4 -66,18 -48,28 -4,20!')) }, 2); ink(O('-62,4 -48,6 -38,4'), 4); ink(O('-60,16 -48,17 -36,15'), 4) })
  at('ribbon', 1136, 1396, 1, 6, () => { bold(() => { for (const f of [-1, 1]) r('R', B([[f * 6, 12, 1], [f * 18, 60], [f * 48, 92, 1], [f * 60, 66, 1], [f * 90, 66, 1], [f * 58, 40], [f * 14, 4, 1]].map(([x, y, c]) => { const v = [x, y]; if (c) v.corner = true; return v }))); for (const f of [-1, 1]) r('R', B([[f * 8, -12, 1], [f * 50, -56], [f * 96, -58], [f * 112, -14], [f * 92, 32], [f * 48, 36], [f * 8, 12, 1]].map(([x, y, c]) => { const v = [x, y]; if (c) v.corner = true; return v }))); r('R', E(0, 0, 24, 28)) }, 3); for (const f of [-1, 1]) { ink(O([[f * 30, -10], [f * 54, -22], [f * 78, -22]]), 4); ink(O([[f * 30, 6], [f * 52, 10], [f * 72, 8]]), 4) } })
  at('front', 0, 0, 1, 0, () => {
  bold(() => r('G', LOBES('80,1420 90,1290 150,1190 270,1150 380,1190 450,1290 520,1360 540,1440 470,1510 300,1520 150,1510', 100, .46)), 4)
  for (const [x, y, a, c] of [[292, 1238, -92, 'M'], [148, 1398, 140, 'M'], [424, 1408, 36, 'M'], [474, 1356, -34, 'M']]) leaf(x, y, a, 100, 58, c, true)
  roseSA(178, 1272, 92, 'R', 'O', 30); roseSA(282, 1456, 92, 'R', 'O', 10); roseSA(402, 1300, 92, 'R', 'O', 50)
  for (const [x, t, f] of [[1311, 1322, -1], [1338, 1318, 1]]) { ink(L([[x, 1262], [x + f * 3, t]]), 8); for (const [a, b] of [[24, 4], [16, 13], [2, 15]]) ink(L([[x + f * 3, t - 2], [x + f * a, t + b]]), 6) }
  birdSA(1318, 1284, .92, 'U', 'O', 1)
  bold(() => { grass(30, 1520, 160, 4, 'G'); grass(1470, 1520, 170, 4, 'G') }, 1); bold(() => { bloom('U', 660, 1474, 72, 6, .92, 10, 'O'); bloom('U', 1330, 1480, 70, 6, .92, 0, 'O') }, 1); wisps(820, 1480, .9); wisps(940, 1480, .9); wisps(1420, 1400, .8); wisps(780, 1420, .7) })
}),
scene('beanstalk', 'Beanstalk to the Clouds', () => {
  bg('K', 4)
  pen(4, () => { r('Y', E(200, 190, 110)); land('L', '-10,1090 260,1000 560,1070 1000,990 1510,1080'); land('Y', '-10,1250 400,1180 900,1230 1510,1170') })
  for (const t of ['1020,1090 1130,1060 1250,1080', '1240,1130 1340,1120 1430,1136']) ink(O(t), 4)
  // the castle, on its own island of cloud
  const tw = (x, y, w, h, rh, c, roof) => { r(c, Q(x - w / 2, y - h, w, h)); r(roof, B(`${x - w * .72},${y - h + 6}! ${x - w * .3},${y - h - rh * .4} ${x},${y - h - rh}! ${x + w * .3},${y - h - rh * .4} ${x + w * .72},${y - h + 6}!`)); at('castlewin', 0, 0, 1, 0, () => r('Y', ARCH(x - w * .19, y - h + 30, w * .38, w * .62), 5)) }
  at('castle', 70, 14, .97, 0, () => {
  pen(5, () => { tw(1150, 330, 92, 200, 110, 'E', 'R'); r('L', Q(980, 240, 360, 140)); r('S', P('970,250 970,196 1010,196 1010,220 1050,220 1050,196 1090,196 1090,220 1130,220 1130,196 1170,196 1170,220 1210,220 1210,196 1250,196 1250,220 1290,220 1290,196 1340,196 1340,250')); tw(960, 380, 96, 210, 120, 'E', 'R'); tw(1350, 380, 100, 250, 130, 'E', 'R'); r('B', ARCH(1100, 280, 100, 110)) }); ink(L('1150,284 1150,380'), 5)
  })
  pen(5, () => { puff(1200, 480, 680, 150, 0, 'S', 104); puff(130, 690, 330, 100, 1); puff(1390, 740, 300, 90, 2); puff(390, 100, 220, 70, 1) }); curl(1010, 420, 26, 200); curl(1330, 420, 26, 200); curl(1180, 400, 26, 180)
  // the cottage with its garden
  pen(5, () => { r('S', B('150,1120! 420,1120! 426,1320! 144,1320!')); r('R', B('90,1140! 170,1050 220,960! 370,960! 420,1050 486,1140! 380,1120 280,1130 190,1120')); r('R', ARCH(250, 1200, 76, 120)); r('Y', RR(166, 1180, 68, 68, 4)); r('Y', RR(344, 1180, 68, 68, 4)) }); ink(L('200,1182 200,1246'), 4); ink(L('378,1182 378,1246'), 4); dot(312, 1262, 5); for (const t of ['220,990 200,1040', '260,980 250,1040', '300,980 300,1050', '340,984 350,1040', '370,1000 400,1060', '160,1090 150,1110', '420,1090 440,1114']) ink(O(t), 5)
  // a bed of cabbages
  at('cabbages', 0, 0, 1, 0, () => { r('B', B('-20,1420! 90,1412 310,1412! 360,1440 330,1500! 120,1520 -20,1520!'), 5)
    for (const [x, y, q] of [[38, 1420, 57], [164, 1414, 57], [288, 1420, 55]]) { r('M', LOBES(Array.from({ length: 6 }, (_, i) => pol(x, y, q * .84, i * 60 + 10)), q * .8, .42), 5); at('cabbageheart', x, y, q / 60, 0, () => { r('G', LOBES(Array.from({ length: 5 }, (_, i) => pol(0, -4, 27, i * 72 + 40)), 32, .3), 5); ink(O('-14,-6 -6,-16 8,-16'), 4) }) } })
  // the stalk: a thick stem and a second one that winds round it
  const TH0 = -.3, main = '800,1580 740,1420 800,1240 910,1060 900,880 800,720 740,560 790,400 880,240 860,80 790,-80', mw = [130, 118, 104, 96, 90, 84, 78, 72, 66, 58, 50], C = way(main), W = u => { const f = Math.max(0, Math.min(9.999, u * 10)), j = Math.floor(f); return mw[j] + (mw[j + 1] - mw[j]) * (f - j) }
  const th = u => u * Math.PI * 7 + TH0, pos = u => { const [x, y, dx, dy] = C.at(Math.max(0, Math.min(1, u))), o = Math.cos(th(u)) * W(u) * 1.52; return [x - dy * o, y + dx * o] }, half = u => 40 - 16 * u
  const side = (u, s) => { const a = pos(u - .004), b = pos(u + .004), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = pos(u), h = half(u) * s; return [p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h] }, run = (a, b, s) => Array.from({ length: 25 }, (_, i) => side(a + (b - a) * i / 24, s)), strip = (a, b) => [...O(run(a, b, 1)), ['L', ...side(b, -1)], ...O(run(b, a, -1)).slice(1), ['Z']]
  // full to us: heart-shaped, the blade a little wavy; [x, y] is where the stalk joins, l its length, f mirrors it
  const vein = (l, list) => { for (const [u, a, b, c, d] of list) ink(O(`${l * u},${a} ${l * (u + .1)},${b} ${l * c},${d}`), 4) }
  const heart = (x, y, a, l, f = 1, c = 'M') => at('heart', x, y, [l / 300, f * l / 300], a, () => { bold(() => r(c, B('0,0! -34,-36 -30,-92 24,-124 100,-118 176,-76 240,-28 320,6! 236,40 170,86 96,122 26,118 -26,80 -30,30')), 6)
    ink(O('26,0 90,-8 180,-4 250,3'), 6); for (const t of ['20,-4 24,-44 56,-90', '80,-10 104,-50 140,-78', '140,-8 164,-30 196,-44', '24,8 34,50 66,88', '84,2 110,40 142,72', '146,2 172,24 200,42']) ink(O(t), 4) })
  // a leaf whose tip bends down to its point
  const bent = (x, y, a, l, f = 1) => at('bent', x, y, [l / 300, f * l / 300], a, () => { bold(() => r('G', B('0,0! -34,-34 -26,-86 26,-112 104,-106 190,-78 262,-24 312,70! 246,58 186,84 110,104 30,92 -20,46')), 6)
    ink(O('26,0 90,-8 180,0 236,20 268,40'), 6); for (const t of ['22,-4 30,-44 60,-80', '86,-10 108,-46 146,-70', '154,-6 180,-30 210,-42', '26,6 38,42 66,72', '90,0 108,34 136,62', '160,6 178,30 200,48']) ink(O(t), 4) })
  // a ripe pod, split open on its peas
  const pod = (x, y, k, a) => at('pod', x, y, k, a, () => { bold(() => { r('G', B('-22,-6! -64,70 -84,180 -70,300 -20,400 36,450! 60,380 78,290 76,170 50,70 22,-6!')); r('M', B('0,26! -34,100 -44,190 -32,300 6,390 34,430! 46,350 48,260 42,160 26,80')) }, 6); for (const [px, py, q] of [[0, 112, 25], [-2, 196, 34], [6, 290, 33], [20, 368, 23]]) r('Y', E(px, py, q, q * 1.3)); ink(O('-58,120 -66,190 -58,270'), 4); bold(() => r('G', B('0,14! -40,30 -64,10! -40,-10 -14,-26! 14,-26! 40,-10 64,10! 40,30')), 4) })
  const stem = (t, w) => bold(() => r('G', T(t, w.map(v => v + 7), 0, 1, false)), 3)
  stem('900,980 1030,920 1120,946', [15, 13, 11]); stem('780,920 660,880 600,836', [15, 13, 11]); stem('740,600 620,590 560,500', [14, 12, 10]); stem('820,650 960,630 1020,676', [14, 12, 10]); stem('860,220 740,230 640,290', [14, 12, 10]); stem('880,1170 1040,1080 1220,1070 1290,1116', [16, 14, 12, 11])
  bent(1112, 946, 2, 300); at('whole', 0, 0, 1, 0, () => heart(612, 838, 186, 320, -1)); heart(648, 288, -164, 250)
  heart(566, 502, 176, 300, -1); heart(1016, 672, -8, 330); pod(1290, 1106, [1.16, .66], -6)
  // the earth it broke out of
  bold(() => r('B', B('214,1530! 270,1470 380,1424 560,1394 800,1384 1050,1390 1210,1412 1310,1460 1360,1530!')), 3)
  stem('820,70 760,72 700,66', [12, 11, 10]); heart(706, 66, 186, 160, 1)
  const rim = (u, s, more = 0) => { const [x, y, dx, dy] = C.at(u), w = (W(u) + more) * s; return [x - dy * w, y + dx * w] }, U0 = .125, edge = s => Array.from({ length: 41 }, (_, i) => rim(U0 + (1 - U0) * i / 40, s)), c = q => Object.assign([...q], { corner: true })
  // stem and roots are one body: the foot spreads into five roots that taper into the ground
  const right = edge(1), left = edge(-1).reverse(), foot = '668,1290 620,1356 536,1396 440,1412 356,1456! 450,1450 540,1436 612,1424 640,1436 600,1462 540,1492! 640,1484 710,1456 752,1444 780,1462 790,1530! 850,1530! 850,1462 878,1440 920,1450 970,1478 1050,1494! 1010,1456 990,1428 1010,1414 1080,1424 1190,1450! 1110,1402 1010,1372 936,1326 '
  const base = foot.trim().split(' ').map(q => { const p = q.replace('!', '').split(',').map(Number); if (q.endsWith('!')) p.corner = true; return p }), body = B([...right.slice(5, -1), c(right.at(-1)), c(left[0]), ...left.slice(1, -3), ...base])
  bold(() => r('G', body), 6)
  for (const t of ['720,1330 640,1390 540,1420', '760,1350 720,1410 660,1450', '820,1360 812,1410 818,1470', '880,1350 910,1400 970,1440', '930,1350 1000,1386 1070,1404']) ink(O(t), 5)
  each(13, i => { const u = .17 + i * .063, w = W(u), p = (v, s) => { const q = C.at(v); return [q[0] - q[3] * s * w, q[1] + q[2] * s * w] }; ink(O([p(u, -.3 + (i % 3) * .3), p(u + .02, -.24 + (i % 3) * .3), p(u + .045, -.3 + (i % 3) * .3)]), 5) })
  // the second stem: each piece comes out from behind the first on one side, crosses it, swings round and goes behind it on the other
  const turn = k => (k * Math.PI - TH0) / (Math.PI * 7), rounds = { 2: '830,878 900,896 1000,962 1060,1050 1088,1140 1096,1240 1102,1312 1124,1366 1162,1402 1236,1444! 1188,1456 1146,1466 1114,1490 1096,1530! 1066,1454 1034,1406 1016,1354 1020,1290 1022,1200 1008,1110 970,1046 900,992 821,962 762,948 712,916 688,864 704,814 749,794! 768,834 794,862', 4: '807,249! 752,250 696,284 669,350 681,440 712,514 760,558 814,592 842,626 860,660! 900,632 910,588 884,548 820,512 778,468 750,420 744,370 762,316', 6: '700,-40! 768,6 850,44 906,92 932,146 944,190 946,234! 990,200 1000,130 972,60 905,-20 860,-60!' }
  for (const k of [2, 4, 6]) { const a = turn(k), b = Math.min(.99, turn(k + 1)), piece = B(rounds[k])
    bold(() => r('M', piece), 6); if (k === 2) ink(O('1050,1130 1060,1190 1060,1250'), 4); for (const [p, q] of [[.1, .3], [.42, .62], [.72, .9]].slice(0, k === 2 ? 2 : 3)) ink(O([0, .5, 1].map(v => side(a + (b - a) * (p + (q - p) * v), .25))), 4) }
  // clods and cracks where the roots go in
  bold(() => { for (const t of ['300,1478 324,1440 372,1434 402,1462 380,1490 326,1494', '1210,1496 1232,1464 1276,1466 1302,1496 1274,1518 1228,1516']) r('S', B(t.replace(/ /g, '! ') + '!'), 5) }, 1)
  for (const t of ['262,1510 286,1486 276,1466', '450,1510 470,1488 456,1468', '700,1500 690,1482 706,1470', '900,1500 912,1484 902,1470']) ink(L(t), 5)
  bold(() => { grass(1370, 1530, 120, 5, 'M') }, 1); wisps(1440, 1400, .8)
}),
scene('skywhale', 'Cloud Whale', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1346, 170, 118)); puff(1390, 720, 300, 90, 2, 'M'); puff(50, 960, 260, 76, 1, 'S') }); birds(1262, 846, .84, 3)
  // village: every house its own, each clear of the next
  const tiles = (x, y, w, n) => { for (let i = 0; i < n; i++) ink(O([[x + i * w, y + (i % 2) * 12], [x + i * w + 10, y + 8 + (i % 2) * 12], [x + i * w + 20, y + (i % 2) * 12]]), 4) }
  pen(5, () => bold(() => {
    r('G', LOBES('1020,490 1026,400 1050,344 1100,350 1124,410 1120,520', 56, .46))
    r('G', B('792,440! 780,340 806,240 832,186! 858,240 884,340 872,440!'))
    r('S', Q(498, 316, 176, 140)); r('R', B('470,328! 508,258 566,196! 624,258 662,328!'))
    r('L', Q(664, 206, 104, 250)); r('R', B('644,218! 678,146 716,64! 754,146 788,218!'))
    r('L', Q(976, 236, 38, 80)); r('S', Q(886, 356, 146, 130)); r('R', B('860,368! 896,286! 1022,286! 1058,368!'))
  }, 3))
  at('openings', 0, 0, 1, 0, () => { r('B', ARCH(514, 366, 44, 80), 5); r('Y', ARCH(578, 350, 42, 54), 5); r('Y', ARCH(695, 322, 42, 60), 5); r('Y', Q(900, 384, 42, 44), 5); r('B', ARCH(980, 388, 40, 100), 5) }); r('Y', E(716, 268, 31)); ink(L('716,268 716,250'), 5); ink(L('716,268 728,274'), 5);  tiles(520, 294, 32, 3); tiles(546, 256, 26, 2); tiles(686, 180, 26, 3); tiles(904, 326, 34, 4); ink(L('716,64 716,44'), 6); dot(716, 38, 10); leafy(1072, 410, .9); ink(O('832,266 830,346 832,410'), 4); ink(O('831,306 812,292'), 4); ink(O('831,340 852,322'), 4)
  // blow: a column of water that breaks into curls, drops and foam; well in front of the first house
  at('spout', 5, 26, [.8, .95], 0, () => {
    bold(() => r('M', B('214,500! 224,380 196,300 140,270 92,286 78,330 104,360 138,344! 128,392 76,400 36,360 34,290 78,226 150,206 210,232 246,282! 262,200 246,130 206,90! 276,96 312,150 318,230 306,282! 350,216 420,196 486,226 516,290 504,350 460,384 414,370! 448,350 458,306 426,278 380,290 346,340 330,400 336,500!')), 3)
    ink(O('250,450 260,370 236,290 180,246 120,250 70,300'), 5); ink(O('274,440 284,330 288,220 262,130'), 5); ink(O('300,440 312,350 350,270 420,236 478,270 488,330'), 5) })
  at('drops', 0, 0, 1, 0, () => { for (const [x, y] of [[44, 474], [62, 130], [136, 66], [318, 84], [400, 150]]) r('M', B(`${x},${y - 34}! ${x + 20},${y + 4} ${x},${y + 24} ${x - 20},${y + 4}`), 5) })
  // the whale: one outline from the jaw over the back into the tail; the flukes spread at its end
  const body = B('96,650! 104,560 190,480 320,440 480,424 700,420 900,444 1060,490 1170,524 1256,512 1304,466 1322,418 1300,392 1250,376 1170,330 1122,232! 1210,222 1300,256 1356,322! 1390,252 1424,214 1460,196! 1470,280 1446,346 1410,390 1398,430 1400,490 1366,560 1280,640 1170,716 1040,800 860,890 660,940 450,936 270,890 150,806 100,730')
  bold(() => { r('U', E(1350, 470, 12)); r('U', body) }, 7)
  ink(O('1310,350 1240,326 1180,276'), 5); ink(O('1326,322 1280,296 1240,282'), 5); ink(O('1400,350 1426,306 1440,254'), 5); ink(O('1380,322 1404,284'), 5)
  const low = B('70,690! 200,700 330,736 420,786! 520,830 640,850 760,840! 900,810 1060,736 1200,664 1300,612 1420,560! 1400,1000! 60,1000!')
  within(body, () => { r('S', low); r('M', LOBES('1210,440 1140,520 1060,550 960,524 850,506 730,490 600,486 480,490 390,510 310,480 270,400', 74, .42, '270,300 900,380')) }); ink(body, 6)
  for (const t of ['150,746 250,756 360,796 470,850 580,884 690,890', '196,804 280,822 390,868 490,900 590,912', '830,872 930,832 1030,780']) ink(O(t), 5)
  ink(O('1330,520 1356,460 1362,420'), 5); ink(O('1230,590 1280,570 1316,540'), 5)
  // mouth and eye
  ink(O('98,690 220,700 330,736 388,764 432,772 462,752 472,724'), 7); r('S', E(442, 676, 42, 36)); spark(436, 678, 21, 23); ink(O('386,668 414,630 458,626 498,656'), 7); ink(O('494,706 512,690 514,668'), 5); ink(O('300,664 326,676 352,668'), 5)
  // flipper, rooted behind the jaw
  r('U', B('556,802! 620,762 710,772 768,836! 830,894 890,970 930,1066! 830,1050 730,1010 640,940 580,870'), 4); swell('556,802 580,870 640,940 730,1010 830,1050 932,1067', 15); swell('768,836 830,894 890,970 931,1068', 15)
  ink(O('640,850 700,930 800,1000'), 5); ink(O('700,840 760,900 836,980'), 5)
  // swirls of cloud painted on his side
  for (const [x, y, q, a, f] of [[270, 580, 46, 0, 1], [660, 620, 58, 30, 1], [860, 640, 52, 200, -1], [1030, 620, 42, 60, -1]]) curl(x, y, q, a, f, 1.5, 5)
  for (const [x, y, q] of [[180, 610, 28], [560, 580, 28], [575, 710, 30], [760, 720, 34], [765, 580, 26], [950, 700, 28], [945, 590, 24], [1130, 620, 28], [1180, 580, 0]]) if (q) r('M', E(x, y, q, q * .9), 5)
  // clouds he swims through, a little ship between them
  r('M', LOBES('-60,1130 60,1064 180,1050 290,1100 400,1240 560,1270 690,1200 820,1170 960,1160 1120,1180 1290,1130 1420,1060 1560,1040', 138, .46, '1560,1520 -60,1520'), 5)
  at('boat', 1120, 1240, 1.14, -5, () => { at('mast', 0, 0, 1, 0, () => bold(() => r('B', Q(-17, -322, 34, 304)), 2)); bold(() => { r('B', B('-136,-50! -60,-34 40,-34 134,-64! 118,10 70,60! -80,60! -122,10')); r('S', B('20,-272! 84,-216 116,-140 112,-72! 64,-62 20,-62!')); r('R', B('-22,-246! -78,-176 -106,-116 -112,-66! -64,-58 -22,-58!')) }, 3); r('R', B('18,-316! 88,-296 18,-264!'), 5); ink(O('-116,-10 0,4 116,-20'), 5); ink(O('30,-150 70,-142 106,-150'), 4); ink(O('-92,-124 -60,-118 -28,-122'), 4) })
  // her calf looks out of the cloud
  at('calf', 296, 1170, .95, 0, () => { const c = B('-170,220! -176,10 -140,-60 -60,-100 40,-96 130,-50 190,-10 230,-40 246,-74 236,-92 206,-104 176,-126 158,-166! 208,-174 246,-160 268,-128! 298,-164 334,-180 376,-174! 362,-130 332,-102 304,-86 298,-60 300,-30 282,60 220,220!')
    bold(() => { r('U', E(270, -40, 12)); r('U', c) }, 5); within(c, () => r('S', B('-200,14! -110,24 -30,60 40,70 160,40 240,14 300,-30! 300,240! -200,240!'))); ink(c, 6)
    r('S', E(-82, -18, 27, 23), 5); spark(-86, -17, 12, 14); ink(O('-116,-28 -98,-52 -70,-52 -50,-34'), 6); r('M', E(20, -48, 22, 19), 5); r('M', E(84, -8, 22, 19), 5); ink(O('256,-14 266,-34 270,-62'), 4) })
  bold(() => { r('L', LOBES('-60,1330 60,1318 190,1336 330,1348 450,1356 600,1346 740,1300 880,1280 1020,1320 1160,1334 1300,1290 1430,1250 1560,1270', 146, .46, '1560,1520 -60,1520')) }, 4)
  r('M', LOBES('-60,1480 90,1462 240,1456 380,1490 480,1540', 124, .48, '480,1550 -60,1540'), 5); r('M', LOBES('780,1540 900,1450 1060,1420 1200,1440 1320,1490 1380,1540', 118, .48, []), 5)
  // the swell inside them
  for (const [x, y, w, f] of [[650, 1396, 76, 1], [1410, 1366, 66, 1], [180, 1486, 56, 1], [1070, 1466, 62, -1], [1430, 1140, 54, -1], [60, 1140, 40, 1]]) billow(x, y, w, f)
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
  tw(1010, 980, 120, 430, 190, 'L', 'P', { flag: 1 }); tw(500, 980, 130, 500, 210, 'L', 'P', { flag: -1 })
  tw(760, 760, 190, 390, 270, 'S', 'R', { win: .34 })
  // low walls between the keep and the towers, then keep and gate
  at('lowwall', 0, 0, 1, 0, () => { bold(() => { r('P', Q(440, 930, 130, 290)); r('P', Q(966, 930, 100, 290)) }, 2); for (const x of [513, 1016]) r('U', ARCH(x - 17, 1010, 34, 68), 5) })
  bold(() => { r('L', Q(560, 760, 420, 420)) }, 5)
  tw(380, 1160, 170, 340, 240, 'S', 'R', { win: .3, flag: -1 }); tw(1140, 1160, 180, 420, 250, 'S', 'R', { win: .3 })
  bold(() => r('S', P('540,800 540,720 588,720 588,752 634,752 634,720 682,720 682,752 728,752 728,720 776,720 776,752 822,752 822,720 870,720 870,752 916,752 916,720 990,720 990,800')), 4)
  bold(() => { r('S', ARCH(640, 880, 250, 320, .95)) }, 3); within(ARCH(640, 880, 250, 320, .95), () => { each(6, i => ink(L([[765, 1010], pol(765, 1010, i === 2 || i === 3 ? 200 : 220, 190 + i * 32)]), 5)); for (const y of [1060, 1124]) ink(L([[620, y], [910, y]]), 5) }); r('O', ARCH(680, 922, 170, 284, .95)); within(ARCH(680, 922, 170, 284, .95), () => { each(3, i => ink(L([[722.5 + i * 42.5, i === 1 ? 924 : 900], [722.5 + i * 42.5, 1210]]), 6)); each(3, i => ink(L([[660, 1000 + i * 62], [870, 1000 + i * 62]]), 6)) }); 
  for (const x of [596, 934]) { r('R', B(`${x - 26},840! ${x + 26},840! ${x + 26},980! ${x},950! ${x - 26},980!`)); ink(STAR(x, 890, 15), 2, true) }
  chips([[330, 1010, 48], [350, 1046, 40], [430, 1080, 46], [330, 1110, 48], [1080, 980, 48], [1100, 1016, 40], [1200, 1060, 46], [1090, 1100, 50], [1190, 800, 40], [810, 600, 48], [800, 636, 40], [700, 660, 44], [602, 1050, 40], [598, 1110, 40], [932, 1040, 40], [930, 1106, 40]], 24)
  // wall walks between the towers
  for (const [x, w] of [[466, 92], [982, 68]]) { bold(() => r('S', P([[x, 960], [x, 900], [x + w * .28, 900], [x + w * .28, 924], [x + w * .68, 924], [x + w * .68, 900], [x + w, 900], [x + w, 960]])), 2) }
  // steps of cloud, heaps of cloud
  const steps = B('640,1190! 890,1190! 930,1270 1010,1360 1130,1440! 420,1440! 540,1360 610,1270'); bold(() => r('Y', steps), 3); within(steps, () => { for (const y of [1230, 1276, 1330, 1390]) ink(O(`380,${y - 10} 765,${y + 12} 1160,${y - 10}`), 6) }); ink(steps, 6)
  const cl = (t, q, c, base = []) => r(c, LOBES(t, q, .5, base))
  bold(() => { cl('-60,1230 20,1120 120,1080 230,1130 300,1090 400,1130 480,1160 610,1200 590,1310 420,1390', 110, 'M', '420,1520 -60,1520'); cl('1560,1200 1480,1100 1380,1090 1290,1140 1200,1100 1100,1150 1040,1160 906,1196 940,1310 1120,1400'.split(' ').reverse().join(' '), 110, 'M', '1560,1520 1120,1520') }, 4)
  pen(5, () => { cl('-60,1380 60,1290 180,1290 290,1350 400,1390 460,1470', 104, 'P', '460,1520 -60,1520'); cl('1040,1470 1110,1390 1230,1340 1340,1280 1450,1290 1560,1370', 104, 'P', '1560,1520 1040,1520') })
  bold(() => cl('380,1520 440,1440 560,1420 650,1436 760,1410 880,1430 980,1420 1090,1470 1130,1520', 96, 'S'), 3)
  for (const [x, y, w, f] of [[130, 1200, 70, 1], [1380, 1180, 72, -1], [380, 1230, 56, 1], [1160, 1230, 58, -1], [90, 1410, 66, -1], [1410, 1400, 68, 1], [560, 1474, 46, 1], [900, 1474, 46, -1]]) billow(x, y, w, f)
}),
scene('griffin', 'Griffin Crest', () => {
  at('v2', 0, 0, 1, 0, () => {
  bg('K', 4)
  // a garden behind: sun, clouds, hills, cypresses
  pen(4, () => { r('Y', E(156, 190, 104)); puff(390, 130, 330, 90, 1, 'M'); puff(130, 560, 300, 90, 0, 'M'); land('M', '-10,900 200,820 500,900 900,930 1250,860 1510,900'); land('G', '-10,1030 400,990 1000,1010 1510,980')
    for (const [x, y, h, w] of [[82, 1100, 420, 60], [194, 1084, 280, 46]]) { at('trunk', x, y, 1, 0, () => r('B', B('-17,-80! 17,-80! 15,-16 27,8! 0,14 -27,8! -15,-16'))); r('G', B(`${x},${y - h}! ${x + w * .7},${y - h * .62} ${x + w},${y - h * .3} ${x + w * .6},${y - 60} ${x},${y - 44} ${x - w * .6},${y - 60} ${x - w},${y - h * .3} ${x - w * .7},${y - h * .62}`)) } })
  for (const [x, y] of [[82, 1100]]) for (const [a, b] of [[-14, -280], [18, -220], [-20, -160], [14, -110]]) ink(O(`${x + a},${y + b} ${x + a - 6},${y + b + 24} ${x + a - 4},${y + b + 44}`), 4)
  // plinth with the shield and two laurel sprays
  bold(() => { r('M', Q(170, 1200, 1160, 330)); r('M', B('120,1130! 1380,1130! 1380,1190! 1330,1238! 170,1238! 120,1190!')) }, 5);
  ink(L('214,1510 214,1282 1286,1282 1286,1510'), 5)
  for (const f of [1, -1]) at('laurel2', 750, 1386, [f * .96, .82], 0, () => { ink(O('150,70 260,60 370,14 440,-50'), 7); for (const [x, y, a] of [[172, 68, -68], [296, 50, -84], [260, 62, 34], [366, 16, 16]]) leaf(x, y, a, 128, 74, 'G', true); leaf(424, -34, -46, 112, 84, 'G', true) })
  at('shield2', 750, 1372, .7, 0, () => { bold(() => r('R', B('-150,-140! -76,-118 0,-144 76,-118 150,-140! 158,-40 136,50 76,120 0,158! -76,120 -136,50 -158,-40')), 5); r('Y', STAR(0, -4, 92, 5, .5), 6); ink(O('-128,-112 -70,-96 0,-118 70,-96 128,-112'), 5) })
  // a long feather with a pointed tip: its shaft and a few short barbs
  const plume = (c, a, b, w, bow = -.1, u1 = .8) => { const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bow], p = way([a, m, b]), us = [0, .25, .5, .7, .85, .95], pr = [.7, .9, 1, .96, .74, .4], s = f => us.map((u, i) => { const [x, y, dx, dy] = p.at(u); return [x - dy * w * pr[i] * f, y + dx * w * pr[i] * f] }), l = s(1), q = s(-1).reverse(); l[0].corner = q.at(-1).corner = true; r(c, B([...l, p.at(1).slice(0, 2), ...q]), 6); ink(O([0, .3, .6, 1].map(u => p.at(u1 * (.25 + u * .75)).slice(0, 2))), 4) }
  const vane = (c, a, b, w, bow = -.1) => { const m = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bow], q = [a, m, b], p = way(q); r(c, LOCK(q, w, .66, .7), 6); ink(O([0, .2, .4, .6, .78].map(u => p.at(.1 + u * .9).slice(0, 2))), 5)
    for (const [u, f] of [[.6, 1], [.68, -1], [.76, 1]]) { const [x, y, dx, dy] = p.at(u), h = w * .3; ink(L([[x, y], [x - dy * h * f + dx * h, y + dx * h * f + dy * h]]), 4) } }
  // a raised wing: the arm climbs from the shoulder to the bent wrist; the long feathers sweep back from it under two rows of coverts
  const armW = B('614,620 624,500 660,380 720,276 800,196 890,158 970,160 1002,192 976,232 912,280 868,360 838,460 820,560 798,650 756,730 700,776 648,774 618,720')
  const tipsW = [[1330, 70], [1420, 138], [1462, 226], [1450, 320], [1404, 408], [1338, 484], [1262, 552], [1180, 612], [1100, 668]], inner = way('960,196 890,270 846,360 816,460 794,570 772,690')
  const root = u => inner.at(u).slice(0, 2), tip = u => { const f = Math.min(7.999, u * 8), j = Math.floor(f); return [0, 1].map(k => tipsW[j][k] + (tipsW[j + 1][k] - tipsW[j][k]) * (f - j)) }, toTip = (u, l) => { const p = root(u), q = tip(u), d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * l / d, p[1] + (q[1] - p[1]) * l / d] }
  // the tip of the far wing behind it
  at('farwing', 0, 0, 1, 0, () => bold(() => { plume('O', [820, 170], [1206, 58], 46, -.08); plume('R', [800, 170], [1070, 52], 48, -.1); plume('O', [770, 190], [926, 58], 48, -.12); r('U', B('640,470 632,330 668,210 736,128 806,104 846,136 836,220 780,330 720,470')) }, 4))
  // tail: a long S, its tuft a flame of three locks
  bold(() => r('S', T('1130,1094 1180,1094', [20, 20], 0, 1, false)), 5)
  bold(() => r('O', B('1266,906! 1222,850 1218,770 1256,690 1344,610! 1330,672 1340,706! 1372,672 1414,654 1464,650! 1424,690 1408,732! 1438,730 1474,746! 1424,782 1400,850 1356,900 1312,918!')), 5)
  for (const t of ['1278,884 1252,820 1262,750 1296,696', '1288,886 1280,820 1310,756 1350,722', '1296,890 1306,826 1350,760 1400,702', '1306,894 1330,846 1366,804 1404,768', '1316,900 1350,870 1384,834']) ink(O(t), 5)
  // an eagle's leg from the front: shank and toes in one, a claw on each toe that grips the edge of the plinth
  const eagleLeg = (x, y) => at('talon', x, y, 1, 0, () => { for (const [a, b, c] of [[96, 2, 30], [0, 34, 0], [-98, 2, -30]]) ink(B([[a - 13, b - 2, 1], [a + c * .3 - 12, b + 26], [a + c * .7, b + 56, 1], [a + c * .3 + 12, b + 26], [a + 13, b - 2, 1]].map(([u, v, k]) => Object.assign([u, v], k ? { corner: true } : {}))), 5, true)
    bold(() => r('Y', B('-36,-230! 36,-230! 30,-140 34,-78! 74,-62 104,-28 114,2 98,18 76,10 52,-14! 30,-20! 28,8 22,34 0,46 -22,34 -28,8 -30,-20! -52,-14 -78,10 -100,18 -116,2 -106,-28 -76,-62 -34,-78! -30,-140')), 5)
    for (const v of [-172, -144, -116, -88]) ink(O(`-15,${v - 3} 0,${v + 5} 15,${v - 3}`), 4); for (const [a, b, k] of [[0, -8, 0], [0, 14, 0], [70, -32, 1], [88, -12, 1], [-70, -32, -1], [-88, -12, -1]]) ink(L([[a - 9, b + 7 * k], [a + 9, b - 7 * k]]), 4) })
  eagleLeg(314, 1128)
  // lion half: back, bent knee and long foot in one outline; the haunch is a line that opens into the back
  // the tail grows out of the rump in one outline with it, lies on the plinth and rises to the tuft
  const lion = B('740,520! 900,640 1050,740 1144,850 1186,960 1212,1036 1250,1056 1284,1032 1290,984 1280,936 1270,906! 1290,914 1312,910! 1324,944 1340,990 1334,1064 1294,1112 1230,1126! 864,1126! 834,1106 844,1078 890,1064! 846,1030 822,974! 760,984 670,960 560,890! 600,700')
  bold(() => r('S', lion), 6); ink(O('966,772 886,806 836,876 822,974'), 8); ink(O('890,1064 970,1070 1050,1052 1106,1008'), 8); at('tailroot', 0, 0, 1, 0, () => within(lion, () => r('S', B('1196,990! 1232,1036 1244,1086 1226,1150! 1420,1150! 1420,880! 1244,880!'), 6))); ink(lion, 6); ink(O('1126,1062 1152,1082 1154,1106'), 5)
  for (const t of ['892,1086 882,1104 886,1122', '928,1084 918,1104 922,1122', '966,1084 956,1104 960,1122']) ink(O(t), 5)
  for (const [x, y] of [[960, 850], [1030, 830], [1064, 900], [990, 930], [920, 960], [890, 890], [1070, 980], [980, 1010], [900, 1020], [1104, 850], [1130, 940], [770, 880], [740, 930], [790, 820]]) ink(O(`${x - 12},${y - 20} ${x},${y} ${x + 4},${y + 20}`), 4)
  // the near wing: flight feathers, then the coverts over them
  bold(() => { tipsW.forEach((q, i) => plume(i % 2 ? 'O' : 'R', root(i / 8), q, 56, -.1, .86)) }, 5)
  bold(() => { for (let i = 0; i < 6; i++) { const u = .02 + i * .19; plume('Y', root(u), toTip(u, 250 - i * 8), 66, -.06, .82) } }, 3)
  at('covert', 0, 0, 1, 0, () => bold(() => { for (let i = 0; i < 6; i++) { const u = .06 + i * .175; plume('M', root(u), toTip(u, 128), 58, -.04, .7) } }, 2))
  // eagle half: the near leg, its feathered thigh, the breast in front of the far thigh
  eagleLeg(568, 1130)
  const breast = B('430,420! 384,520 362,640 366,750 386,820 436,866 510,880 600,860 670,826 720,780! 760,740 760,600 720,440 640,300!')
  bold(() => { r('B', B('420,680! 340,740 288,830 276,920! 292,974! 316,950! 334,990! 356,956! 380,980! 392,930 440,880!')); r('B', B('440,820! 452,900 462,960! 484,984! 504,958! 528,1002! 556,960! 582,986! 604,940! 660,880 690,800!')); r('B', breast) }, 5); within(breast, () => rows(380, 610, 360, 280, 70, 60, 0, 5)); ink(breast, 6)
  for (const t of ['318,850 304,880 304,910', '356,870 348,900 350,924', '484,900 480,926 486,946', '530,906 526,940 532,964', '580,890 576,920 582,940']) ink(O(t), 5)
  // long coverts spring from under the shoulder and lie back over the lion's side
  at('scapular', 0, 0, 1, 0, () => bold(() => { for (const [c, a, b, w] of [['M', [700, 720], [742, 890], 40], ['Y', [716, 714], [818, 862], 42], ['M', [730, 694], [880, 806], 42], ['Y', [744, 664], [914, 734], 40]]) plume(c, a, b, w, .06, .78) }, 3))
  // the arm of the wing with its small feathers
  bold(() => r('U', armW), 6); within(armW, () => rows(560, 210, 470, 560, 66, 58, 0, 5)); ink(armW, 6)
  at('eaglehead', 520, 290, 1, 0, () => {
    bold(() => { r('O', B('-10,-90! -8,-160 28,-226! 66,-180 74,-100!')) }, 5); ink(O('16,-120 20,-160 30,-190'), 5)
    bold(() => { r('O', B('36,-90! 60,-160 120,-220! 150,-150 140,-80 100,-30!')) }, 5); ink(O('70,-90 90,-140 114,-170'), 5)
    bold(() => { r('Y', B('-80,60! -130,60 -164,80 -176,110! -140,120 -100,116 -70,100!')); r('S', B('-90,-46! -60,-100 10,-126 90,-90 140,-10 176,90 210,190! 166,176! 176,262! 120,220! 104,304! 50,236! 14,316! -24,240! -70,284! -80,210! -126,216! -108,140 -86,80!')); r('Y', B('-84,-56! -140,-66 -200,-30 -226,40 -214,112! -186,76 -146,66! -120,80 -70,74! -40,40 -60,-20')) }, 5)
    r('O', E(-12, -18, 33, 28), 5); spark(-24, -18, 13, 17); ink(O('-76,-44 -40,-58 30,-40'), 12); ink(O('-52,-6 -30,8 0,8'), 5); ink(E(-112, -14, 13, 8, -20), 4, true); ink(O('-200,-20 -170,-40 -130,-46'), 4)
    for (const t of ['40,10 56,60 50,100', '86,-30 110,20 118,70', '0,60 6,120 -6,160', '66,130 80,180 72,220', '126,110 140,150 142,190', '-50,110 -46,160 -60,200', '20,190 24,230 14,264']) ink(O(t), 5) })
  })
}),
scene('phoenix', 'Phoenix Rising', () => {
  bg('P', 4); pen(4, () => { each(9, i => { const a = i < 6 ? i * 60 + 15 : 0; r('L', i < 6 ? P([[750, 620], pol(750, 620, 1300, a), pol(750, 620, 1300, a + 30)]) : E(-300, -300, 20)) }); r('S', E(750, 620, 464)) })
  // wings
  const fe = (t, w, c, k = .62) => { r(c, LOCK(t, w, k, .42)); ink(O(t), 4); const p = way(t); for (const u of [.5, .68]) for (const s of [-1, 1]) { const a = p.at(u), b = p.at(u + .1); ink(L([[a[0], a[1]], [b[0] - b[3] * s * w * .34, b[1] + b[2] * s * w * .34]]), 4) } }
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
  bold(() => fire('R', [[-60, 1530], [120, 1050, 1], [210, 1530], [270, 1200, -1], [480, 1530], [590, 1250, 1], [750, 1530], [910, 1250, -1], [1030, 1530], [1230, 1200, 1], [1290, 1530], [1380, 1050, -1], [1560, 1530]], false), 4)
  // tail plumes: slender at the root, opening into a flame-shaped eye with a pointed tip; barbs run off the shaft
  const plume = (t, k, c = 'O') => { const w = 72 * k, sh = LOCK(t, w, .76, .2), p = way(t); r(c, sh); within(sh, () => { each(8, i => { const u = .1 + i * .068, [x, y, dx, dy] = p.at(u), h = w * wide(u + .06, .76, .2); for (const q of [-1, 1]) if (h > 26) ink(O([[x - dy * h * .24 * q, y + dx * h * .24 * q], [x - dy * h * .46 * q + dx * 12, y + dx * h * .46 * q + dy * 12], [x - dy * h * .7 * q + dx * 32, y + dx * h * .7 * q + dy * 32]]), 4) }) }); ink(O(Array.from({ length: 9 }, (_, i) => p.at(.1 + i * .058).slice(0, 2))), 5)
    const [x, y, dx, dy] = p.at(.79), a = Math.atan2(dy, dx) * 57.3; at('eye', x - dx * 8, y - dy * 8, k, a, () => { r('Y', B('-82,0 -42,-50 16,-51 104,0! 16,51 -42,50')); r('R', B('-40,0 -16,-24 10,-23 50,0! 10,23 -16,24')) }) }
  bold(() => { for (const f of [0, 1]) { const m = t => nums(t).map(([x, y]) => [f ? 1500 - x : x, y]); plume(m('716,830 620,960 450,1020 270,970 110,800'), 1); plume(m('728,840 680,1010 560,1140 350,1220'), 1) } plume('750,840 754,1000 746,1140 750,1345', 1.1) }, 4)
  // crest, then head, neck and body as one
  // A full breast that narrows to the hips; the thighs are areas of their own, below.
  const body = B('678,300! 664,250 690,208 750,194 812,220 840,280 834,350 826,410 862,466 900,536 910,616 894,690 862,750 846,800 830,850! 750,870! 670,850! 654,800 638,750 606,690 590,616 600,536 638,466 690,420 704,370 700,330!')
  bold(() => {
    r('Y', LOCK('790,260 850,190 860,110 830,50', 22, .5, .4)); r('Y', LOCK('780,240 800,160 780,90 730,50', 22, .5, .4)); r('Y', LOCK('800,280 890,250 930,180 920,110', 22, .5, .4)); r('R', body)
  }, 5)
  { const breast = B('750,560! 700,590 672,660 690,780 750,900! 810,780 828,660 800,590'); within(body, () => { for (let j = 0; j < 14; j++) { const y = 380 + j * 40 + j * j * .5, q = 26 + j * 2.3, h = 8 + j * 1.1; for (let i = -6; i <= 6; i++) { const x = 762 - Math.min(j, 6) * 2 + (i + (j % 2) / 2) * q; if (y > 730) continue; ink(O([[x - q * .29, y - h], [x - q * .19, y + h * .6], [x, y + h * 1.2], [x + q * .19, y + h * .6], [x + q * .29, y - h]]), 4) } } }) } ink(body, 6)
  // the thighs are part of the body; below them scaled shanks and three toes, relaxed in flight
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; 
    bold(() => r('B', m(B('664,860! 668,930 662,972! 626,984 594,1014 578,1052! 600,1064! 620,1034 656,1014! 640,1050 638,1092! 662,1100! 672,1062 690,1020! 704,1036 712,1066! 732,1066! 732,1030 720,996 708,972! 704,930 708,860!'))), 4)
    // a claw on each toe, curved as if it gripped a branch
    for (const t of ['574,1054! 556,1072 554,1100! 576,1092 598,1070!', '636,1094! 634,1116 648,1136! 662,1122 664,1102!', '710,1068! 710,1088 724,1104! 734,1088 734,1068!']) ink(m(B(t)), 2, true)
    for (const y of [946, 966]) ink(m(O([[676, y], [685, y + 6], [694, y]])), 4); for (const t of ['596,1030 604,1038 614,1040', '646,1062 655,1067 664,1062', '710,1038 717,1040 723,1036']) ink(m(O(t)), 4)
    // the thigh: a feathered drumstick from the hip, its ragged edge hangs over the shank
    bold(() => at('thigh', 0, 0, 1, 0, () => r('Y', m(B('754,800! 742,750 702,716 660,722 628,760 616,820 622,876 640,926! 652,908 656,902! 664,936 676,954! 688,928 690,908! 704,930 716,938! 730,906 754,866!')))), 4)
    for (const [x, y] of [[676, 762], [712, 772], [650, 806], [688, 810], [660, 856], [700, 856]]) ink(m(O([[x - 13, y - 9], [x - 8, y + 8], [x, y + 13], [x + 8, y + 8], [x + 13, y - 9]])), 4) }
  bold(() => r('Y', B('682,236! 640,230 600,246 574,280 574,322! 594,304 620,300 646,304! 670,310 690,300! 700,270')), 3)
  r('S', E(742, 266, 31, 28)); spark(732, 266, 13, 15); ink(O('700,236 736,226 776,244'), 8); ink(O('586,294 622,280 654,282 684,276'), 5); ink(O('630,254 640,250 648,257'), 5); ink(O('748,310 756,336 752,356'), 4); ink(O('786,300 792,330 786,352'), 4)
  bold(() => fire('O', [[-60, 1520], [10, 1250, -1], [150, 1510], [290, 1310, 1], [370, 1520], [440, 1330, -1], [610, 1530], [700, 1390, 1], [820, 1530], [890, 1360, -1], [1040, 1520], [1190, 1300, 1], [1270, 1520], [1340, 1290, -1], [1500, 1510], [1580, 1260, 1], [1660, 1520]]), 4)
}),
scene('teapothouse', 'Teapot Cottage', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1290, 210, 110)); land('L', '-10,920 200,800 500,860 1000,880 1250,864 1510,860'); r('G', LOBES('-60,1000 0,860 90,810 180,860 226,960 232,1090', 90, .45, '232,1100 -60,1100')); r('G', LOBES('1318,1090 1322,980 1360,880 1440,830 1560,880', 90, .45, '1560,1100 1318,1100')) })
  land('M', '-10,1060 400,1010 1100,1010 1510,1060', 1510, 5)
  // fence behind the pot
  pen(5, () => { for (const [x0, n] of [[-76, 3], [1398, 3]]) { const ps = Array.from({ length: n + 1 }, (_, i) => { const x = x0 < 0 ? 146 - (n - i) * 106 : 1394 + i * 106; return B(`${x},1222! ${x},1062! ${x + 19},1026! ${x + 38},1062! ${x + 38},1222!`) })
    r('B', Q(x0 < 0 ? -20 : 930, 1130, x0 < 0 ? 640 : 610, 42)); r('S', ps[0]); at('picket', 0, 0, 1, 0, () => ps.slice(1).forEach(q => r('S', q))) }
    // the same fence runs on behind the pot
    at('picket2', 0, 0, 1, 0, () => { for (const x of [252, 358, 1182, 1288]) r('S', B(`${x},1222! ${x},1062! ${x + 19},1026! ${x + 38},1062! ${x + 38},1222!`)) }) })
  // handle, spout
  bold(() => {
    r('R', B('1020,560! 1120,470 1260,460 1350,540 1370,680 1320,820 1210,920 1080,960! 1070,890! 1170,850 1250,770 1284,670 1270,580 1220,536 1140,550 1060,630!'))
    r('R', B('480,1000! 360,960 290,860 270,740 250,620 200,500 140,400! 280,360! 330,440 360,540 420,620 500,660!'))
    r('Y', B('124,404! 294,354! 302,392! 136,440!')); r('E', E(209, 380, 90, 26, -16))
  }, 6)
  // glazed bands round the spout and the handle
  at('glaze', 0, 0, 1, 0, () => { const spout = B('480,1000! 360,960 290,860 270,740 250,620 200,500 140,400! 280,360! 330,440 360,540 420,620 500,660!'), grip = B('1020,560! 1120,470 1260,460 1350,540 1370,680 1320,820 1210,920 1080,960! 1070,890! 1170,850 1250,770 1284,670 1270,580 1220,536 1140,550 1060,630!')
    within(spout, () => { r('L', B('140,536! 250,520 380,446! 404,500! 270,576 160,594!')); r('L', B('200,700! 300,690 440,590! 470,640! 320,746 210,760!')) })
    r('Y', B('124,404! 294,354! 302,392! 136,440!')); r('E', E(209, 380, 90, 26, -16))
    within(grip, () => { r('L', B('1180,420! 1260,420! 1240,570! 1180,570!')); r('L', B('1250,600! 1400,580! 1400,646! 1250,660!')); r('L', B('1210,770! 1340,850! 1300,900! 1180,820!')) }) })
  ink(O('300,800 320,870 380,930'), 5)
  // steam: three curls that part from the opening and swell and roll up as they rise
  bold(() => { r('M', T('188,384 152,336 160,280 204,236 218,180 184,134 132,132 106,166 122,200', [13, 20, 25, 28, 28, 25, 20, 14, 5])); at('curl', 0, 0, 1, 0, () => { r('M', T('242,366 290,330 306,284 296,240 324,200 374,194 402,226 392,262', [13, 19, 22, 23, 23, 20, 14, 5])); r('M', T('256,110 284,72 334,66 360,98 350,132', [6, 17, 21, 15, 5])) }) }, 2)
  // body
  const body = B('560,470! 460,540 390,680 390,850 440,1010 540,1130 600,1180! 960,1180! 1020,1130 1120,1010 1170,850 1170,680 1100,540 1000,470!')
  bold(() => { r('E', E(780, 1200, 416, 66)); r('S', body) }, 7); ink(O('410,1212 490,1230 600,1238'), 5); ink(O('960,1238 1070,1230 1150,1212'), 5)
  within(body, () => { r('L', B('340,560! 560,610 780,622 1000,610 1220,560! 1220,650! 1000,700 780,712 560,700 340,650!')); at('bandgem', 0, 0, 1, 0, () => each(7, i => r('Y', E(465 + i * 105, 661 - (i - 3) ** 2 * 3.6, 23, 25), 5))) }); ink(body, 6)
  // painted flowers
  const paint = (x, y, k, f) => at('paint', x, y, [k * f, k], 0, () => { leaf(-20, 44, 108, 64, 42, 'G'); leaf(20, 44, 72, 64, 42, 'G'); bloom('P', 0, 0, 66, 6) })
  // round windows that make it a house
  for (const x of [522, 1038]) at('porthole', x, 832, 1, 0, () => { bold(() => r('R', E(0, 0, 90)), 2); r('Y', E(0, 0, 55)); ink(L('0,-55 0,55'), 6); ink(L('-55,0 55,0'), 6) })
  paint(582, 1003, .96, 1); paint(978, 1003, .96, -1)
  // lid
  bold(() => { r('R', B('500,480! 540,360 640,270 780,240 920,270 1020,360 1060,480! 920,520 640,520')); r('Y', E(780, 210, 54, 46)); r('Y', B('484,462! 640,508 920,508 1076,462! 1084,500! 920,552 640,552 476,500!')) }, 6)
  { const lid = B('500,480! 540,360 640,270 780,240 920,270 1020,360 1060,480! 920,520 640,520'); const keep = B('484,462! 640,508 920,508 1076,462! 1076,200! 484,200!'); within(keep, () => within(lid, () => rows(490, 300, 580, 210, 64, 52, 0, 5))); ink(lid, 6); r('Y', B('484,462! 640,508 920,508 1076,462! 1084,500! 920,552 640,552 476,500!')); r('Y', E(780, 210, 54, 46)) }
  ink(O('740,190 760,180 780,180'), 4)
  bold(() => r('S', ARCH(720, 330, 120, 130)), 2); r('Y', ARCH(740, 350, 80, 104)); ink(L('780,350 780,452'), 5); ink(L('742,406 818,406'), 5); for (const x of [680, 836]) { r('G', RR(x, 356, 44, 100, 6)); dot(x + 22, 380, 5); dot(x + 22, 432, 5) } at('boxflower', 0, 0, 1, 0, () => { for (const [x, y] of [[740, 434], [820, 434], [780, 426]]) r('K', mini(x, y, 28, 18), 4) }); r('P', B('708,456! 852,456! 840,498! 720,498!'))
  // door and windows
  bold(() => r('Y', ARCH(676, 830, 208, 354)), 3); r('B', ARCH(702, 860, 156, 322)); short(ARCH(702, 860, 156, 322), () => { plankSA([754, 806], 830, 1200, [[830, 1050, 0], [830, 976, 1], [1002, 1078, 1], [1086, 1300, 0]]) }); r('Y', E(780, 936, 28)); dot(836, 1040, 10); at('strap', 702, 0, 1, 0, () => { for (const y of [1010, 1126]) { r('E', B(`0,${y - 17}! 44,${y - 14} 60,${y - 22} 90,${y}! 60,${y + 22} 44,${y + 14} 0,${y + 17}!`), 5); dot(16, y, 4) } })
  for (const x of [520, 1040]) { }
  bold(() => { r('E', B('650,1184! 910,1184! 940,1236! 620,1236!')) }, 2); r('S', B('630,1240! 930,1240! 990,1360 1140,1520! 560,1520! 640,1380')); for (const [x, y, a] of [[750, 1290, 54], [880, 1330, 54], [740, 1390, 60], [900, 1430, 70], [740, 1480, 60]]) at('pathstone', x, y, 1, 0, () => r('E', E(0, 0, a, 19), 4))
  // cup and pots with flowers
  at('teacup', 218, 1346, .94, 0, () => {
    bold(() => { r('Y', E(0, 100, 176, 36)); r('L', B('100,-52! 170,-78 208,-16 166,56 66,80! 82,44! 134,24 166,-12 150,-42 104,-20!')); r('L', B('-124,-66! -116,14 -78,80 -54,104! 54,104! 78,80 116,14 124,-66!')) }, 4); ink(O('-140,104 -80,124 0,130 80,124 140,104'), 4)
    r('S', E(0, -66, 124, 34)); r('B', E(0, -62, 94, 22)); bold(() => { r('G', LOBES('-78,-62 -92,-104 -40,-142 40,-142 92,-104 78,-62', 50, .5, [])); for (const [x, y, q] of [[-62, -128, 42], [66, -126, 42], [2, -156, 46]]) r('R', mini(x, y, q, x)) }, 2); for (const [x, y] of [[-62, -128], [66, -126], [2, -156]]) dot(x, y, 6)
    ink(O('-100,-8 -88,36 -66,68'), 5) })
  at('pot', 1306, 1396, .92, 0, () => { bold(() => { leaf(-6, -98, 192, 134, 66, 'G', true); leaf(6, -98, -12, 134, 66, 'G', true); at('potstem', 0, 0, 1, 0, () => r('G', T('0,-80 -5,-140 0,-216', [19, 18, 18], 0, 1, false))) }, 1); bold(() => { r('B', B('-84,-60! -60,70! 60,70! 84,-60!')); r('B', RR(-100, -96, 200, 46, 12)) }, 4); bloom('R', 0, -272, 92, 7, .95) })
  wisps(470, 1400, .8); wisps(1110, 1330, .8)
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
  for (const y of [0, 1, 2, 3, 4]) { const [x, v] = way('1146,896 1124,950 1118,1030 1132,1110').at(.06 + y * .22); dot(x, v, 7) } dot(1280, 1006, 11); each(6, i => { const [x, y] = pol(1280, 1006, 36, i * 60); dot(x, y, 5) })
  ink(O('144,1146 500,1160 900,1176 1460,1197'), 5); each(21, i => { const x = 196 + i * 58; ink(L([[x, 1112 + i * 2], [x + 26, 1113 + i * 2]]), 5) })
  for (const t of ['558,520 570,620 620,790 736,940 896,1024 1070,1040', '230,900 306,980 330,1076']) { const p = way(t), n = Math.round(p.all / 34); each(n, i => { const [x, y, dx, dy] = p.at((i + .3) / n); ink(L([[x, y], [x + dx * 16, y + dy * 16]]), 5) }) }
  at('patch', 742, 1042, .88, -9, () => { r('S', RR(-58, -52, 116, 104, 10)); for (const x of [-34, 0, 34]) { ink(L([[x, -62], [x, -42]]), 5); ink(L([[x, 42], [x, 62]]), 5) } for (const y of [-26, 8]) { ink(L([[-68, y + 8], [-48, y + 8]]), 5); ink(L([[48, y + 8], [68, y + 8]]), 5) } })
  // eyelets, laces, bow
  const mid = (a, b, f) => { const p = nums(a), q = nums(b); return p.map(([x, y], i) => [x + (q[i][0] - x) * f, y + (q[i][1] - y) * f]) }
  const us = [.4, .58, .76, .93], ey = us.map(u => way(mid(NN, OO, .46)).at(u)), ex = us.map(u => way(mid(GG, FF, .5)).at(u))
  at('lace', 0, 0, 1, 0, () => each(4, i => { const [a, b] = [ey[i], ex[i]].map(q => q.slice(0, 2)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); at('lace', a[0], a[1], 1, Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, () => { r('R', RR(-20, -18, l + 40, 36, 17)); dot(0, 0, 7); dot(l, 0, 7) }) }))
  at('bow', -168, -2, 1, 0, () => { bold(() => { r('R', B('876,584! 842,604 824,638 824,672! 850,664 866,672! 868,644 880,620 896,596!'), 5); r('R', B('884,584! 904,612 922,636 934,668! 916,662 902,674! 892,646 876,622 868,598!'), 5)
    r('R', B('878,580! 840,530 780,512 752,540 764,586 820,604!')); r('R', B('884,580! 916,524 976,500 1010,522 1004,568 950,600!')); r('R', E(881, 584, 26, 23)) }, 2)
    ink(O('850,570 818,554 794,554'), 5); ink(O('914,566 946,546 972,540'), 5) })
  // roof on the boot top
  const roof = B('84,470! 220,380 340,250 470,130! 580,250 740,380 920,462! 700,500 500,510 290,500')
  bold(() => { r('S', RR(168, 430, 654, 76, 20)); r('R', roof) }, 6); within(roof, () => rows(130, 250, 780, 250, 84, 66, 0, 5)); ink(roof, 6)
  at('door', -80, 0, 1, 0, () => {
  bold(() => r('S', ARCH(500, 820, 210, 300)), 3); r('R', ARCH(536, 858, 138, 266)); ink(L('582,980 582,1118'), 5); ink(L('628,980 628,1118'), 5); r('Y', E(605, 922, 33)); dot(654, 1020, 9) })
  // two windows, one with curtains and a flower box
  at('win', -108, 0, 1, 0, () => {
  bold(() => r('S', ARCH(346, 540, 200, 206)), 3); r('U', ARCH(380, 574, 132, 170))
  { const glass = ARCH(380, 574, 132, 170); within(glass, () => { for (const f of [0, 1]) { const m = q => f ? F(q, 446) : q; r('Y', m(B('370,560! 446,560! 442,620 420,668 370,692!'))); ink(m(O('420,584 412,630 390,664')), 4) } }); ink(glass, 6) } ink(L('446,650 446,744'), 5)
  bold(() => { r('G', LOBES('352,756 362,722 446,728 530,722 540,756', 44, .42, [])); r('O', B('344,752! 548,752! 532,800! 360,800!')) }, 2) })
  { const g = ARCH(480, 588, 106, 160); bold(() => r('Y', g), 6); ink(L('533,594 533,746'), 6); ink(L('482,672 584,672'), 6); bold(() => r('S', RR(470, 740, 126, 36, 8)), 3) }
  // washing line from a hook in the chimney to the tree
  bold(() => r('E', RR(738, 236, 34, 40, 6)), 1); ink(O('772,256 790,254 798,268 786,280'), 8)
  ink(O('792,278 836,316 884,356 970,418 1036,461 1132,516 1240,572 1320,608 1374,630'), 6)
  const peg = (x, y, a = 0) => at('peg', x, y, 1, a, () => ink(L('0,-15 0,17'), 10)), sock = (x, y, c, c2, k = 1, a = 0) => at('sock', x, y, k, a, () => { const s = B('-30,0! 30,0! 32,60 40,90 74,104 98,128 84,152 30,150 -20,140 -36,110 -30,60'); bold(() => r(c, s), 3); within(s, () => { r(c2, Q(-50, -10, 100, 48)); at('sockpart', 0, 0, 1, 0, () => { r(c2, E(-34, 130, 36, 40), 5); r(c2, E(98, 128, 42, 44), 5) }) }); ink(s, 6); peg(-18, 0); peg(18, 0) })
  sock(1036, 464, 'R', 'Y', 1.04, 6)
  at('shirt', 1252, 577, .94, 12, () => { bold(() => r('S', B('-46,0! -24,16 24,16 46,0! 96,34! 76,78! 50,62! 52,160! -52,160! -50,62! -76,78! -96,34!')), 3); ink(L('0,34 0,140'), 4); for (const y of [46, 86, 126]) dot(14, y, 5); ink(L('-50,62 -48,40'), 4); ink(L('50,62 48,40'), 4); peg(-46, 4); peg(46, 4) })
  // step and path
  bold(() => r('E', B('390,1120! 660,1126! 696,1196! 366,1196!')), 2)
  r('S', B('370,1200! 692,1200! 684,1300 630,1400 680,1520! 300,1520! 344,1390 390,1290'), 5); for (const [x, y, a, b] of [[490, 1244, 56, 13], [590, 1290, 50, 13], [480, 1340, 62, 15], [564, 1400, 54, 14], [460, 1450, 66, 16]]) at('pathstone', x, y, 1, 0, () => r('E', E(0, 0, a, b + 5), 4))
  // a boot too small for anyone but flowers
  at('small', 956, 1458, .8, 0, () => { bold(() => {
    at('bouquet', 0, 0, 1, 0, () => r('M', LOBES('-64,-190 -96,-240 -84,-300 0,-330 84,-300 96,-240 64,-190', 52, .46, [])))
    leaf(-34, -200, 190, 116, 60, 'M'); leaf(30, -196, -10, 116, 60, 'M')
    r('E', B('-70,-10! 130,-10! 134,26! 56,26! 44,14 14,14! 4,26! -70,26!')); r('R', B('-64,-190! 60,-190! 56,-110 80,-84 120,-70 138,-30 134,-8! -66,-8! -60,-100')); r('Y', RR(-78, -210, 154, 44, 14)) }, 4)
    ink(O('60,-100 30,-80 26,-40'), 5); for (const y of [-140, -110]) ink(O([[16, y], [40, y + 8], [60, y - 2]]), 6) })
  for (const f of [[896, 1214, 44], [1018, 1222, 42, 40], [956, 1184, 47, 20]]) minis('P', [f], 8)
  // letter box
  at('mail', -24, 206, 1, 0, () => { bold(() => { r('B', B('116,1500! 122,1230! 168,1230! 172,1500!')); r('Y', B('50,1250! 50,1160 90,1110 150,1106! 230,1106! 262,1150 264,1250!')); r('S', B('50,1250! 50,1160 90,1110 140,1160 142,1250!')) }, 4); ink(L('70,1178 120,1178'), 9); bold(() => r('R', P('200,1150 200,1084 258,1084 258,1122 224,1122 224,1150')), 1) })
  // flowers, grass
  at('flowerstalk', 0, 0, 1, 0, () => bold(() => { r('M', T('1206,1540 1214,1450 1200,1372', [16, 16, 15])); r('M', T('1344,1540 1338,1470 1350,1400', [16, 16, 15])) }, 1))
  bold(() => { r('M', LOCK('1222,1514 1256,1456 1294,1440', 24, .5, .3)); r('M', LOCK('1196,1520 1160,1476 1120,1466', 24, .5, .3)); r('M', LOCK('1340,1516 1390,1480 1434,1478', 24, .5, .3)); r('P', mini(1200, 1362, 70, 30)); r('Y', mini(1354, 1376, 70, 40)) }, 1); for (const [x, y, a] of [[1200, 1362, 30], [1354, 1376, 40]]) { at('heart', x, y, 1, 0, () => r(a < 35 ? 'Y' : 'O', E(0, 0, 21), 5)); each(5, i => ink(L([pol(x, y, 32, a + i * 72), pol(x, y, 46, a + i * 72)]), 4)) }
  wisps(270, 1310, .8); wisps(1440, 1320, .8); wisps(780, 1330, .8); wisps(760, 1480, .9)
}),
scene('magiccarpet', 'Magic Carpet Ride', () => {
  bg('U', 4); pen(4, () => { r('Y', E(812, 290, 200)); for (const [x, y, q, t] of [[150, 190, 50, -80], [400, 110, 36, -70], [1390, 130, 46, -100], [1140, 110, 34, -96], [100, 480, 34, -80]]) r('Y', STAR(x, y, q, 5, .48, t)) }); for (const [x, y, q] of [[730, 220, 30], [890, 330, 25], [880, 180, 15], [760, 380, 16]]) ink(ARC(x, y, q, -190, 60), 4)
  for (const [x, y] of [[290, 60], [60, 330], [540, 230], [1060, 220], [560, 80], [1454, 330], [1270, 60]]) dot(x, y, 6)
  pen(4, () => { puff(330, 320, 290, 90, 0); puff(1290, 270, 280, 84, 1) })
  pen(4, () => land('L', '-10,1230 200,1160 520,1210 800,1150 1100,1220 1330,1160 1510,1210'))
  // the town far below, seen a little from above: three rows of roofs, the nearer ones over the farther. A house is its gable,
  // the long wall and the slope of the roof that runs back to the right (f = 1) or to the left (f = -1); y is where its eaves are
  const home = (x, y, w, f, c, c2, lit = true, marks = 4) => at('home', x, y, [f * w / 100, w / 100], 0, () => { const g = 58, dx = 92, dy = -34
    r(c, P([[50, 0], [50 + dx, dy], [50 + dx, 210], [50, 210]])); r(c, P([[-50, 0], [0, -g], [50, 0], [50, 210], [-50, 210]])); r(c2, P([[0, -g - 13], [dx, dy - g - 13], [64 + dx, dy + 14], [64, 14]]))
    ink(L([[-64, 14], [0, -g - 6], [64, 14]]), 9); for (const [p, q] of [[.32, .3], [.7, .3], [.3, .68], [.68, .68]].slice(0, marks)) { const a = p * dx + q * 64, b = -g - 13 + p * dy + q * 85; ink(O([[a - 8, b - 4], [a, b + 4], [a + 8, b - 4]]), 4) }
    if (lit) at('lit', 0, 0, 1, 0, () => r('Y', ARCH(-15, 4, 30, 44), 5)) })
  at('roofs', 0, 0, 1, 0, () => pen(5, () => {
    r('S', Q(290, 1156, 84, 240)); r('G', B('272,1164! 262,1114 304,1082 328,1040! 336,1040! 360,1082 402,1114 392,1164!')); r('Y', ARCH(315, 1182, 34, 44))
    r('E', Q(994, 1196, 92, 220)); r('R', B('976,1204! 1012,1152 1040,1080! 1068,1152 1104,1204!')); r('S', E(1040, 1246, 28)); ink(L('1040,1246 1040,1230'), 5); ink(L('1040,1246 1052,1252'), 5)
    home(70, 1262, 104, 1, 'S', 'R', false); home(520, 1250, 104, -1, 'O', 'R', false); home(760, 1262, 104, 1, 'P', 'G', false, 2); home(1180, 1256, 104, 1, 'S', 'G', false, 3); home(1440, 1262, 104, -1, 'P', 'R', false, 3)
    home(210, 1350, 128, 1, 'P', 'E', false); home(560, 1344, 128, 1, 'S', 'E', false, 3); home(980, 1348, 128, -1, 'P', 'R'); home(1230, 1346, 128, 1, 'P', 'E', false, 2)
    home(60, 1446, 156, 1, 'O', 'G'); home(420, 1452, 156, 1, 'S', 'R'); home(840, 1448, 156, -1, 'O', 'G'); home(1090, 1454, 156, 1, 'S', 'R', true, 2); home(1440, 1446, 156, -1, 'P', 'O') }))
  // the carpet: u runs along it, v from the far to the near edge; it rides on one long wave
  const Z = u => 62 * Math.sin((u * 1.15 + .04) * Math.PI * 2) + 130 * u * u, f = (u, v) => { const k = 1 + .12 * v; return [772 + (u - .5) * 1050 * k - (v - .5) * 130, 610 + v * 400 - Z(u) * k] }
  const box = (a, b, c, d) => warpB(P([[a, c], [b, c], [b, d], [a, d]]), f, 24)
  // tassels: a knot and a skirt of threads, streaming back at the tail, hanging down in front
  const tassel = (x, y, a, k) => at('tassel', x, y, k, a, () => { bold(() => r('Y', B('-13,-8! -22,14 -14,34! -30,70 -36,112! -18,102 0,118! 18,102 36,112! 30,70 14,34! 22,14 13,-8!')), 3); ink(L('-7,54 -13,88'), 4); ink(L('7,54 13,88'), 4) })
  each(5, i => { if (!i) return; const [x, y] = f(0, .04 + i * .23); tassel(x - 4, y + 8, 78 - i * 7, 1) }); each(5, i => { const [x, y] = f(1, .04 + i * .23); tassel(x + 4, y + 8, -44 + i * 8, 1) })
  // the near edge has a thickness
  const hem = [...warpB(L([[0, 1], [1, 1]]), f, 40), ...warpB(L([[1, 1], [0, 1]]), (u, v) => { const [x, y] = f(u, v); return [x, y + 40] }, 40).map(([o, ...v]) => ['L', ...v]), ['Z']]
  bold(() => { r('O', hem); r('R', box(0, 1, 0, 1)) }, 6)
  r('Y', box(.035, .965, .07, .93)); const inner = box(.12, .88, .25, .75); r('L', inner)
  // border: lozenges and rings that follow the weave
  const loz = (u, v, k = 1) => { const [x, y] = f(u, v), [p, q] = f(u + .01, v); at('loz', x, y, k, Math.atan2(q - y, p - x) * 57.3, () => { r('R', P('-30,0 0,-19.5 30,0 0,19.5'), 5) }) }
  for (const v of [.16, .84]) each(9, i => { const u = .1775 + i * .0806; if (i % 2 === 0) loz(u, v, i === 8 && v > .5 ? .5 : 1); else ink(warpB(E(u, v, .007, .02), f), 2, true); if (i === 8 && v > .5) ink(warpB(E(u, v, .007, .02), f), 2, true) })
  for (const u of [.0775, .9225]) each(3, i => { const v = .25 + i * .25; if (i % 2) loz(u, v); else ink(warpB(E(u, v, .007, .02), f), 2, true) })
  // field: a medallion with pointed lobes, and quarter rosettes in the corners
  const med = (q, n, d) => B(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, h = q * (i % 2 ? d : 1), p = [.58 + Math.cos(a) * h * .5, .5 + Math.sin(a) * h]; if (!(i % 2)) p.corner = true; return p }))
  within(inner, () => { for (const [u, v] of [[.12, .25], [.88, .25], [.12, .75], [.88, .75]]) { r('O', warpB(E(u, v, .12, .25), f)) } })
  r('P', warpB(med(.215, 8, .84), f)); r('Y', warpB(med(.145, 8, .8), f)); r('R', warpB(E(.58, .5, .036, .075), f)); ink(inner, 6)
  // two floor cushions, one on the other, and the cat who has taken both
  const pil = B('-222,-34! -160,-44 -110,-84 0,-96 110,-84 160,-44 222,-34! 206,6 222,56! 150,64 80,92 0,98 -80,92 -150,64 -222,56! -206,6')
  at('cushion', 424, 622, .94, -2, () => {
    at('back', 22, 66, 1.08, 4, () => { bold(() => { r('P', pil) }, 5); within(pil, () => { for (const x of [-126, -44, 44, 126]) ink(O([[x * .8, -110], [x, 0], [x * .92, 110]]), 6) }) })
    bold(() => r('O', B('-222,-34! -160,-44 -110,-84 0,-96 110,-84 160,-44 222,-34! 206,6 222,56! 150,64 80,92 0,98 -80,92 -150,64 -222,56! -206,6')), 5); ink(O('-206,8 -130,36 0,50 130,36 206,8'), 6)
    for (const x of [-140, -84, -28, 28, 84, 140]) ink(O([[x, 54 - x * x * .0008], [x * 1.02, 68 - x * x * .0008]]), 5) })
  at('cat', 424, 545, 1.06, -2, () => {
    const back = B('-104,48! -118,10 -84,-46 0,-76 78,-62 122,-14 124,34 96,58! 0,70')
    bold(() => { r('E', back) }, 5); for (const t of ['6,-74 14,-52 10,-34', '40,-73 48,-50 44,-32', '74,-62 80,-42 76,-26']) ink(O(t), 5); ink(O('40,58 34,24 62,2 96,8'), 5)
    bold(() => r('E', T('112,40 60,62 0,66 -40,62', [15, 17, 16, 12])), 4)
    // the head lies on the forepaws, its cheek in front of the shoulder
    at('catpaw', 0, 0, 1, 0, () => bold(() => r('E', T('-52,56 -110,62 -164,58', [16, 16, 15])), 4)); for (const x of [-160, -148]) ink(L([[x, 56], [x + 2, 68]]), 4)
    bold(() => r('E', B('-160,-8 -156,-40 -152,-86! -120,-64 -88,-62 -54,-82! -44,-46 -34,-12 -42,24 -70,46 -102,52 -134,44 -156,20')), 5)
    ink(O('-134,-4 -124,5 -114,-3'), 6); ink(O('-92,-3 -82,5 -72,-4'), 6); ink(B('-109,12! -97,12! -103,20!'), 2, true); ink(O('-116,26 -109,30 -103,22 -97,30 -90,26'), 4) })
  // the lantern
  const [lx, ly] = f(.835, .5); at('lantern', lx, ly, 1.18, 0, () => {
    bold(() => { r('O', B('-78,4! -78,-14! -56,-20 -48,-38! 48,-38! 56,-20 78,-14! 78,4! 0,18')); r('S', P('-48,-38 -78,-84 -78,-150 -48,-196 48,-196 78,-150 78,-84 48,-38')); r('O', B('-66,-190! -62,-206! -50,-240 -16,-262 0,-296! 16,-262 50,-240 62,-206! 66,-190! 0,-178')) }, 5)
    r('Y', P('-26,-38 -36,-84 -36,-150 -26,-192 26,-192 36,-150 36,-84 26,-38')); r('R', B('0,-164! 20,-124 24,-92 12,-66 -12,-66 -24,-92 -20,-124')); ink(L('0,-66 0,-48'), 6); ink(E(0, -316, 20), 9); ink(O('-44,-218 0,-208 44,-218'), 5); for (const f of [-1, 1]) ink(P([[f * 57, -136], [f * 64, -117], [f * 57, -98], [f * 50, -117]]), 2, true) })
}),
scene('crystalball', 'Crystal Ball', () => {
  bg('U', 4)
  // window between curtains
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; pen(5, () => { r('R', m(B('-20,-20! 356,-20! 336,200 250,420 130,560! 100,700 110,860 130,1010! -20,1010!'))); r('R', m(B('-20,-20! 190,-20! 190,220 130,420 40,540! 50,700 44,860 60,1010! -20,1010!'))) }); bold(() => r('Y', m(B('-20,540! 60,560 150,540! 156,590! 60,612 -20,590!'))), 1)
    for (const t of ['266,240 246,310 198,404', '120,30 110,220 60,380', '110,640 90,760 96,900', '20,640 16,800 20,940']) ink(m(O(t)), 5) }
  pen(5, () => { r('Y', B('-20,-20! 1520,-20! 1520,38! 1400,100 1290,100 1200,38! 1080,100 960,100 900,38! 800,100 700,100 600,38! 500,100 400,100 300,38! 200,100 100,100 -20,38!')) })
  for (const f of [0, 1]) for (const [x, y, q, a] of [[58, 190, 38, -80], [226, 190, 36, -100], [176, 390, 34, -95], [54, 450, 34, -75]]) at('curtainstar', f ? 1500 - x : x, y, 1, 0, () => r('Y', STAR(0, 0, q, 5, .5, a), 5))
  for (const x of [300, 600, 900, 1200]) { dot(x, 52, 13); at('tassel', x, 0, 1, 0, () => bold(() => r('Y', B('-11,62! 11,62! 20,100 27,134! 0,142 -27,134! -20,100')), 1)); ink(L([[x - 5, 104], [x - 7, 124]]), 4); ink(L([[x + 5, 104], [x + 7, 124]]), 4) }
  for (const [x, y, q, t] of [[1140, 290, 40, -80], [356, 316, 34, -100]]) r('Y', STAR(x, y, q, 5, .48, t), 4); for (const [x, y] of [[470, 196], [1010, 176], [1190, 420], [410, 220], [306, 470], [320, 600], [1194, 600]]) dot(x, y, 6)
  // a round table: the cloth lies on it and falls in folds, a border of moons and stars on the fall
  const fall = B('-20,1256! 200,1318 480,1360 750,1370 1020,1360 1300,1318 1520,1256! 1520,1520! -20,1520!')
  bold(() => r('R', fall), 3)
  within(fall, () => { r('Y', B('-20,1420! 200,1460 480,1486 750,1492 1020,1486 1300,1460 1520,1420! 1520,1540! -20,1540!'), 5) })
  for (const [x, y, d] of [[130, 1312, -12], [330, 1346, 12], [545, 1372, -10], [955, 1372, 10], [1170, 1346, -12], [1370, 1312, 12]]) ink(O([[x, y + 26], [x + d, y + 54], [x + d * .6, y + 84]]), 5)
  for (const [x, y, k] of [[230, 1390, 0], [436, 1420, 1], [645, 1430, 0], [858, 1430, 1], [1060, 1420, 0], [1272, 1390, 1], [60, 1344, 1], [1440, 1344, 0]]) if (k) at('m', x, y, .8, 12, () => r('Y', [['M', 24, -56], ['C', -62, -60, -62, 56, 24, 52], ['C', -14, 26, -14, -28, 24, -56], ['Z']], 5)); else r('Y', STAR(x, y, 38, 5, .52), 5)
  bold(() => r('L', B('-20,960! 300,936 750,930 1200,936 1520,960! 1520,1256! 1300,1318 1020,1360 750,1370 480,1360 200,1318 -20,1256!')), 3)
  for (const [x, y, q] of [[400, 1030, 36], [360, 1236, 36], [1124, 1264, 36], [1096, 1024, 36], [50, 1086, 34], [1452, 1206, 34]]) at('clothstar', x, y, 1, 0, () => r('Y', STAR(0, 0, q, 5, .5, x), 5))
  // stand: a turned cup on three lion's feet
  at('stand', 0, 6, [1, .9], 0, () => {
  bold(() => {
    for (const [x, y] of [[592, 1236], [908, 1236], [750, 1250]]) r('O', E(x, y, 48, 36))
    at('turned', 750, 0, 1, 0, () => { turned('Y', '120,1080! 150,1110 220,1130 250,1160! 256,1196! 200,1214 120,1222!'); turned('O', '170,860! 222,890 220,960 160,1010 110,1040! 120,1086!') })
  }, 5); ink(O('500,1164 620,1184 750,1188 880,1184 1000,1164'), 5); for (const x of [560, 620, 685, 750, 815, 880, 940]) dot(x, 1144 - Math.abs(x - 750) * .06, 9); ink(O('636,1044 750,1062 864,1044'), 5); for (const x of [620, 685, 750, 815, 880]) ink(O([[x - 26, 990], [x, 1024 - Math.abs(x - 750) * .04], [x + 26, 990]]), 5) })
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
    ink(ARCH(743, 414, 22, 44), 3, true); ink(ARCH(635, 512, 22, 42), 3, true); ink(ARCH(851, 532, 22, 42), 3, true); r('O', ARCH(722, 566, 64, 110), 5); ink(L('754,570 754,660'), 4)
    chips([[628, 594, 34], [664, 616, 34], [882, 606, 34], [842, 630, 34]], 20)
    // its crag, in ledges
    r('L', B('520,860! 524,800 548,766! 552,716 578,694! 596,656 640,640 720,648! 790,648! 864,640 910,660 924,700! 952,722 956,768! 980,800 984,860! 984,900! 520,900!')); for (const t of ['596,704 612,724 606,756', '568,774 588,790 584,808', '630,670 644,694 638,720', '906,712 890,734 896,764', '938,776 922,794 926,810', '870,676 858,700 870,722']) ink(O(t), 4)
    r('M', B('300,850! 420,800 560,806 700,850 860,836 1000,800 1200,840! 1200,1000! 300,1000!'))
    // the way up to the gate
    r('S', B('722,650! 788,650! 812,690 790,722 736,744 730,770 790,800 852,840 868,980! 660,980! 700,900 664,836 636,790 656,740 716,712 734,684'))
    const firC = (x, y, h, c) => at('fir', x, y, [h * .0082, h / 100], 0, () => { r(c, B('0,-100! 9,-82 26,-66! 20,-65 14,-66! 22,-46 38,-32! 30,-31 22,-32! 32,-12 50,0! 26,7 0,9 -26,7 -50,0! -32,-12 -22,-32! -30,-31 -38,-32! -22,-46 -14,-66! -20,-65 -26,-66! -9,-82')) ; ink(O('-7,-60 0,-58 7,-60'), 4); ink(O('-12,-27 0,-24 12,-27'), 4) })
    firC(474, 812, 108, 'G'); firC(574, 908, 124, 'G'); firC(1030, 812, 108, 'G'); firC(930, 908, 124, 'G')
  })); ink(ball, 8)
  ink(ARC(750, 560, 350, 208, 236), 9); ink(ARC(750, 560, 350, 242, 247), 9) }))
  // candles: a tall one in a turned stick, two of unequal height on a brass dish
  const wax = (x, y, w, h, c, drip) => { bold(() => r(c, B(`${x - w},${y}! ${x - w},${y - h}! ${x - w * .4},${y - h - 14} ${x + w * .4},${y - h - 14} ${x + w},${y - h}! ${x + w},${y}!`)), 4)
    ink(B(`${x - w},${y - h}! ${x - w * .4},${y - h - 14} ${x + w * .4},${y - h - 14} ${x + w},${y - h}! ${x + w},${y - h + drip}! ${x + w * .8},${y - h + drip + 16} ${x + w * .55},${y - h + drip}! ${x + w * .3},${y - h + 26} ${x},${y - h + 30}! ${x - w * .3},${y - h + drip * .7} ${x - w * .62},${y - h + 34}! ${x - w * .8},${y - h + 22} ${x - w},${y - h + 24}!`), 5)
    ink(L([[x, y - h - 10], [x, y - h - 34]]), 8); bold(() => r('O', B(`${x},${y - h - 150}! ${x + 26},${y - h - 96} ${x + 34},${y - h - 56} ${x},${y - h - 26} ${x - 34},${y - h - 56} ${x - 22},${y - h - 100}`)), 3); r('Y', B(`${x + 2},${y - h - 100}! ${x + 16},${y - h - 66} ${x},${y - h - 40} ${x - 16},${y - h - 66}`), 4) }
  wax(200, 960, 40, 230, 'S', 90)
  at('stick', 200, 0, 1, 0, () => { bold(() => { turned('O', '78,950! 84,972 60,996 30,1010! 24,1040 44,1064 24,1090! 36,1120 84,1140 104,1166! 104,1184!'); }, 4); ink(O('-76,962 0,978 76,962'), 5); ink(O('-28,1010 0,1016 28,1010'), 5); ink(O('-26,1090 0,1098 26,1090'), 5); ink(O('-102,1166 0,1190 102,1166'), 5) })
  wax(1342, 1168, 42, 338, 'S', 100); wax(1218, 1172, 40, 176, 'S', 64)
  bold(() => { r('O', B('1130,1120! 1150,1176 1220,1200 1340,1200 1410,1170 1430,1112! 1400,1140 1290,1156 1170,1146')) }, 4); ink(O('1180,1172 1280,1184 1384,1166'), 5)
}),
scene('potionshelf', 'Potion Shelf', () => {
  at('v2', 0, 0, 1, 0, () => {
  bg('M', 4)
  for (const t of ['620,660 616,720', '40,860 44,980', '1470,860 1466,960', '980,680 984,800', '1420,110 1424,220', '430,660 434,760', '900,640 896,700']) ink(O(t), 4)
  // the beam above, one shelf on brackets, the bench below with its drawers
  bold(() => r('B', Q(-20, -20, 1540, 64)), 4)
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => r('O', m(B('30,600! 190,600! 188,650 150,664 116,704 104,760 84,800 30,806!'))), 4); ink(m(O('64,776 72,700 112,644 150,632')), 5) }
  bold(() => r('B', Q(-20, 560, 1540, 56)), 4); for (const [x, w] of [[380, 150], [700, 220], [1120, 200]]) ink(O([[x, 584], [x + w * .5, 594], [x + w, 584]]), 4)
  bold(() => r('B', Q(-20, 1330, 1540, 58)), 4); for (const [x, w] of [[60, 240], [560, 220], [1060, 300]]) ink(O([[x, 1356], [x + w * .5, 1366], [x + w, 1356]]), 4)
  r('O', Q(-20, 1388, 1540, 140)); for (const x of [30, 520, 1010]) { r('S', RR(x, 1412, 460, 130, 10)); r('Y', E(x + 230, 1458, 24)) }
  // herbs hung up to dry: the stalks tied near their ends, lavender in spikes and yellow camomile
  const herb = (x, k, f, a) => at('herb', x, 36, k, a, () => { ink(L('0,0 0,24'), 7); bold(() => { r('G', B('-26,18! -10,26 0,16 10,26 26,18! 18,58 40,110 62,184! 0,210 -62,184! -40,110 -18,58')) }, 3); f(); bold(() => r('R', RR(-29, 42, 58, 34, 10)), 3) })
  const spike = (x, y, a) => at('spike', x, y, 1, a, () => { bold(() => r('L', LOBES(Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4; return [Math.sin(t) * 24, -Math.cos(t) * 58] }), 33, .4)), 2); for (const v of [-34, 32]) ink(O([[-10, v - 5], [0, v + 5], [10, v - 5]]), 4) })
  herb(764, .92, () => { for (const [x, y, a] of [[-46, 196, 14], [46, 196, -14], [0, 220, 0]]) spike(x, y, a) }, 3)
  herb(342, .85, () => at('camomile', 0, 0, 1, 0, () => { for (const [x, y, a] of [[-36, 176, 0], [36, 172, 30], [-2, 232, 50]]) { bold(() => r('Y', mini(x, y, 45, a), 5), 1); dot(x, y, 8) } }), -3)
  // the trailing plant at the left end
  bold(() => { r('G', LOBES('70,410 40,330 90,250 170,220 250,250 290,330 250,410', 76, .42, [])); for (const [x, y, a, q] of [[122, 338, -156, 84], [156, 312, -98, 84], [194, 322, -48, 78], [128, 396, -112, 80], [190, 396, -76, 80]]) { leaf(x, y, a, q, q * .66, 'G'); ink(L([pol(x, y, q * .16, a), pol(x, y, q * .46, a)]), 4) } }, 2)
  bold(() => { r('R', B('72,436! 92,560! 236,560! 256,436!')); r('R', RR(56, 396, 216, 50, 14)) }, 4); ink(O('110,470 118,530'), 5)
  // glass on the shelf: a slim bottle behind, a round one in front, a jar with a cloth cap
  bold(() => { r('L', B('420,560! 414,360 430,300 446,268! 446,176! 510,176! 510,268! 526,300 542,360 536,560!')); r('B', B('440,180! 434,124! 522,124! 516,180!')) }, 4); r('S', B('417,380! 539,380! 537,500! 417,500!'), 5); ink(O('440,420 476,414 500,420'), 4); ink(O('440,450 476,444 500,450'), 4)
  { const b = B('560,560! 494,520 476,440 508,360 568,322! 568,246! 648,246! 648,322! 708,360 740,440 722,520 656,560!'); bold(() => { r('O', B('572,250! 564,190! 652,190! 644,250!')); r('S', b); }, 4); within(b, () => r('R', B('440,430! 520,412 610,440 700,410 780,424! 780,600! 440,600!'))); ink(b, 6); for (const [x, y, q] of [[540, 486, 21], [610, 512, 23], [676, 474, 21]]) r('S', E(x, y, q), 5); ink(O('510,400 520,378 546,358'), 5); bold(() => r('Y', RR(556, 300, 104, 34, 12)), 2) }
  // the raven on two books
  bold(() => { r('R', RR(980, 510, 400, 50, 6)); r('Y', RR(1010, 462, 340, 48, 6)) }, 4); for (const [x, y, z] of [[1024, 512, 558], [1336, 512, 558], [1052, 464, 508], [1308, 464, 508]]) ink(L([[x, y], [x, z]]), 5)
  for (const x of [1172, 1268]) footC('O', x, 462, 1.04)
  bold(() => { r('E', B('1310,326! 1404,396 1472,466 1486,514! 1440,506 1404,518! 1350,466 1270,406!')); r('B', B('1080,134! 1010,124 950,150 916,200! 962,192 1010,204 1070,216!')); r('E', B('1056,190 1072,130 1126,96 1188,110 1224,160 1236,216 1296,266 1356,332 1376,396! 1320,422 1240,432 1164,418 1104,378 1070,316 1066,256')) }, 5)
  ink(O('940,184 1000,170 1062,174'), 6); ink(O('1012,150 1030,146 1044,150'), 5); r('Y', E(1122, 158, 31, 29)); spark(1112, 158, 12, 14); ink(O('1086,132 1116,114 1154,128'), 8)
  { const wing = B('1150,250! 1226,230 1310,288 1390,376 1424,436! 1360,428 1330,442! 1296,412 1262,418! 1236,384 1204,382! 1170,336 1150,296'); bold(() => r('L', wing), 4); for (const t of ['1220,282 1290,326 1350,396', '1200,306 1254,346 1296,390', '1190,332 1216,354 1234,370']) ink(O(t), 5) }
  for (const t of ['1086,246 1096,258 1108,252', '1100,282 1110,294 1122,288', '1084,310 1094,322 1106,316', '1112,336 1122,348 1134,342']) ink(O(t), 4)
  // a shoot comes out from under a leaf, bends over the rim and hangs down
  bold(() => r('G', T('236,395 240,350 286,328 332,366 350,440 352,520 350,610 372,730 346,850', [15, 16, 16, 16, 16, 16, 16, 15, 14], 0, 1, false)), 2); at('shootleaf', 0, 0, 1, 0, () => bold(() => leaf(318, 340, -36, 92, 60, 'G', true), 2))
  bold(() => { for (const [x, y, a] of [[356, 520, 30], [352, 610, 160], [360, 690, 168], [376, 752, 18], [348, 836, 74]]) leaf(x, y, a, 104, 66, 'G', true) }, 2)
  // on the bench, at the back: a tall bottle, three books with a candle
  bold(() => { r('R', B('1012,1330! 1006,960 1026,900 1036,868! 1036,760! 1104,760! 1104,868! 1116,900 1136,960 1130,1330!')); r('B', B('1030,764! 1024,704! 1116,704! 1110,764!')) }, 4); r('S', B('1009,980! 1133,980! 1132,1110! 1010,1110!'), 5); ink(O('1064,1030 1080,1020 1104,1034'), 4); ink(O('1064,1064 1084,1056 1104,1066'), 4)
  bold(() => { r('L', RR(30, 1262, 410, 68, 8)); r('Y', RR(62, 1196, 350, 66, 8)); r('R', RR(40, 1132, 370, 64, 8)) }, 4); for (const [x, y, z] of [[76, 1264, 1328], [104, 1198, 1260], [84, 1134, 1194], [130, 1264, 1328], [146, 1134, 1194]]) ink(L([[x, y], [x, z]]), 5)
  bold(() => { r('O', B('60,1084! 294,1084! 264,1132! 90,1132!')); r('S', B('124,1084! 124,900! 254,900! 254,1084!')); r('O', B('189,746! 226,806 222,848 189,870 156,848 152,806')) }, 4); r('Y', B('189,796! 207,822 204,842 189,852 174,842 171,822'), 5); ink(L('189,866 189,896'), 7); ink(O('124,926 144,980 160,936 178,930 196,1006 216,940 234,930 254,960'), 5)
  // the great flask: a cork ring, the brew in three layers, a label with moon and star
  { const b = B('664,700! 664,808! 556,850 482,950 476,1080 528,1200 630,1274 730,1290 830,1274 932,1200 984,1080 978,950 904,850 796,808! 796,700!')
    bold(() => { r('O', B('680,708! 672,648! 788,648! 780,708!')); r('S', b) }, 7)
    within(b, () => { r('G', B('440,960! 560,926 680,972 800,930 920,962 1020,934! 1020,1320! 440,1320!')); r('Y', B('440,1160! 560,1130 680,1176 800,1140 920,1168 1020,1140! 1020,1320! 440,1320!')) }); ink(b, 7)
    bold(() => r('O', RR(642, 690, 176, 40, 14)), 3)
    for (const [x, y, q] of [[560, 1010, 28], [610, 1070, 22], [900, 1020, 30], [856, 1090, 22], [576, 1190, 24], [884, 1196, 26]]) r('S', E(x, y, q), 5)
    bold(() => r('S', RR(630, 1000, 200, 136, 18)), 3); r('L', [['M', 718, 1020], ['C', 624, 1016, 624, 1122, 718, 1118], ['C', 684, 1092, 684, 1046, 718, 1020], ['Z']], 5); r('R', STAR(772, 1070, 36, 5, .5), 5)
    ink(O('530,908 550,884 584,864'), 9); ink(O('606,854 616,850 626,847'), 9) }
  bold(() => r('B', B('536,1250! 924,1250! 950,1330! 490,1330!')), 4); ink(O('610,1286 730,1296 860,1286'), 5)
  // the frog in its jar
  bold(() => { r('S', B('1172,1330! 1160,1240 1164,1050 1186,1014! 1390,1014! 1412,1050 1416,1240 1404,1330!')); r('O', RR(1168, 958, 240, 60, 14)) }, 5); ink(O('1196,984 1290,992 1380,984'), 4)
  at('jarfrog', 1290, 1232, 1, 0, () => { bold(() => r('G', B('-60,58! -92,38 -84,-4 -54,-10 -64,-46 -58,-84 -24,-88 0,-68 24,-88 58,-84 64,-46 54,-10 84,-4 92,38 60,58!')), 0); for (const f of [-1, 1]) { dot(f * 37, -60, 10) } ink(O('-36,-24 0,-8 36,-24'), 6); ink(O('-38,50 -30,20 -46,2'), 5); ink(O('38,50 30,20 46,2'), 5) })
  // in front: mortar and pestle, a squat bottle, crystals
  bold(() => { r('B', T('446,1190 420,1110 388,1020', [22, 22, 30])); r('E', B('286,1186! 294,1256 340,1302 326,1330! 524,1330! 510,1302 556,1256 564,1186!')); r('L', E(425, 1186, 140, 30)) }, 4); r('G', LOBES('322,1198 330,1160 380,1140 440,1136 496,1150 526,1198', 44, .5, []), 5); ink(O('320,1236 425,1262 530,1236'), 5)
  { const b = B('950,1330! 936,1270 968,1230 1022,1210 1026,1170! 1086,1170! 1090,1210 1146,1230 1176,1270 1162,1330!'); bold(() => { r('Y', B('1056,1096! 1086,1120 1088,1150 1072,1172 1040,1172 1024,1150 1026,1120')); r('L', b) }, 4); for (const x of [998, 1056, 1114]) r('Y', P([[x, 1250], [x + 23, 1282], [x, 1314], [x - 23, 1282]]), 5) }
  bold(() => { r('R', P('1462,1330 1470,1236 1506,1190 1540,1240 1540,1330')); r('L', P('1404,1330 1392,1240 1428,1168 1470,1238 1464,1330')) }, 4); ink(L('1429,1192 1434,1306'), 5)
  })
}),
scene('enchantedforest', 'Enchanted Forest', () => {
  bg('K', 4); pen(4, () => { r('Y', E(846, 480, 158)); for (const [x, w, c] of [[466, 22, 'L'], [706, 20, 'E'], [900, 22, 'E'], [1000, 28, 'L']]) r(c, B(`${x - w * 1.5},930! ${x - w},600 ${x - w * .8},-20! ${x + w * .8},-20! ${x + w},600 ${x + w * 1.6},930!`)); r('M', LOBES('380,900 480,830 600,850 700,820 830,850 960,820 1100,860 1160,920', 80, .5, '1160,1000 380,1000')) })
  land('G', '-10,1010 400,940 760,920 1150,950 1510,1010', 1510, 5)
  // path with a little gate at its end
  const path = B('730,926! 790,926! 860,980 800,1040 700,1090 740,1170 900,1260 1010,1380 1060,1520! 420,1520! 460,1380 560,1280 580,1200 540,1110 600,1040 720,980')
  r('S', path, 5); for (const [x, y, a, b] of [[770, 1246, 50, 19], [760, 1318, 60, 20], [700, 1398, 74, 21], [880, 1440, 70, 21], [540, 1440, 62, 20]]) at('pathstone', x, y, 1, 0, () => r('E', E(0, 0, a, b), 4))
  // canopy
  pen(5, () => { r('G', LOBES('-60,-60 1560,-60 1560,330 1420,300 1330,210 1210,280 1080,290 920,170 780,90 620,160 460,130 330,230 180,220 80,320 -60,330', 130, .45)) })
  // leaves at the ends of the branches
  bold(() => { r('G', LOBES('290,-60 1290,-60 1290,200 1210,290 1100,310 990,290 890,270 840,210 760,170 690,180 590,240 440,230 290,130', 96, .46)); r('M', LOBES('-60,-60 260,-60 250,120 176,220 90,300 -60,336', 100, .46)); r('M', LOBES('1560,-60 1300,-60 1300,120 1386,210 1450,290 1560,310', 100, .46)) }, 3); leafy(600, 90, 1.2); leafy(720, 30, 1.2); leafy(900, 60, 1.2); leafy(1184, 70, .8); leafy(1186, 170, .7); leafy(90, 60, 1.2); leafy(1440, 60, 1.2)
  // two old ones
  const left = B('-20,300! 60,290 150,160 180,-20! 330,-20! 334,150 420,220 540,232 660,206 790,146! 716,250 590,310 454,338 404,396 430,500 420,640 450,800 470,960 520,1040 586,1086 652,1108 700,1134 728,1166 726,1192 706,1194 682,1172 636,1158 570,1154 508,1148 486,1162 496,1200 548,1242 600,1278 626,1318 622,1346 602,1348 576,1322 520,1306 456,1288 410,1258 380,1250 360,1270 366,1314 398,1352 428,1392 422,1420 400,1420 366,1398 300,1398 210,1410 120,1420 -20,1424!')
  const right = B('1520,260! 1440,240 1380,150 1370,-20! 1230,-20! 1228,220 1150,292 1040,302 930,274 812,196! 876,306 1000,374 1104,392 1150,456 1112,560 1120,680 1080,860 1000,1050 932,1090 866,1112 816,1140 790,1176 794,1200 814,1200 838,1176 886,1164 950,1160 1012,1150 1034,1166 1022,1206 968,1250 912,1290 890,1330 896,1356 916,1356 940,1330 1000,1308 1066,1284 1110,1254 1138,1250 1154,1272 1144,1322 1110,1362 1084,1398 1090,1424 1112,1424 1146,1400 1210,1406 1290,1414 1400,1420 1520,1424!')
  bold(() => r('R', B('570,436! 588,400 616,386 632,402 626,432 600,446'), 5), 3)
  bold(() => { r('B', left); r('B', right) }, 6)
  for (const t of ['40,380 60,520 40,660', '100,330 160,250 220,140', '260,30 270,130 330,220', '60,800 42,880 40,930', '440,268 520,276', '620,262 680,240', '1480,380 1470,540 1484,680', '1420,300 1360,230 1310,120', '1190,860 1160,980 1110,1060', '1460,860 1470,980 1450,1080', '340,900 350,980 330,1060', '220,960 210,1030', '1200,960 1190,1050 1150,1110', '1380,900 1390,1000 1370,1090', '1320,960 1310,980', '1480,760 1470,800', '20,700 30,740', '250,330 230,370 180,390', '1270,330 1260,400 1230,440', '1340,360 1350,410 1390,440', '20,480 0,560']) ink(O(t), 5)
  for (const t of ['440,1000 500,1080 620,1130', '380,980 420,1120 500,1240', '290,1000 280,1130 310,1290', '170,1010 160,1130 130,1270', '70,1092 48,1150', '1060,1010 1000,1090 900,1140', '1110,1000 1090,1130 1020,1250', '1212,1080 1220,1120 1212,1160', '1470,1060 1480,1130']) ink(O(t), 5)
  // face on the left: awake and kind
  at('faceL', 240, 620, 1, -4, () => {
    r('O', B('-150,-130! -110,-190 -50,-180 -14,-130! -60,-146 -110,-140')); r('O', B('150,-130! 120,-190 60,-184 24,-130! 70,-146 110,-140'))
    r('S', B('-152,-78! -114,-124 -66,-116 -36,-74! -74,-42 -122,-44')); r('S', B('154,-78! 118,-122 72,-116 42,-74! 78,-42 122,-44')); spark(-88, -80, 22, 27); spark(90, -80, 22, 27)
    bold(() => r('O', B('-20,-90! 0,-110 24,-90! 30,0 70,40 60,90 0,110 -56,88 -60,40 -26,0')), 1); ink(O('-34,66 -20,56 -10,70'), 5); ink(O('20,70 34,56 46,68'), 5)
    ink(O('-124,122 -84,156 -34,172 10,174 62,166 108,144 138,112'), 9); ink(O('-146,130 -130,126 -120,110'), 6)
    bold(() => r('O', B('-90,154! -34,173 10,176 62,167 104,146! 86,196 42,216 2,220 -38,214 -70,194')), 1); ink(O('-32,198 2,204 38,196'), 5)
    ink(O('-88,84 -130,104 -158,140 -156,182'), 5); ink(O('92,82 116,88 134,100'), 5); ink(O('-60,270 -10,282 50,270'), 5); ink(O('-170,-30 -150,10 -158,50'), 5); ink(O('160,-20 146,20 156,50'), 5) })
  // face on the right: asleep
  at('faceR', 1290, 660, 1, 5, () => {
    r('O', B('-140,-120! -100,-160 -50,-154 -20,-110! -70,-126')); r('O', B('140,-120! 104,-160 60,-154 26,-110! 74,-126'))
    ink(O('-130,-70 -104,-46 -64,-44 -34,-66'), 8); ink(O('34,-66 66,-44 108,-46 134,-72'), 8); for (const [x, y] of [[-110, -46], [-84, -40], [-58, -42], [60, -42], [86, -40], [112, -46]]) ink(L([[x, y], [x * 1.04, y + 16]]), 5)
    bold(() => r('O', B('-18,-80! 0,-96 20,-80! 26,-10 80,20 78,66 10,90 -60,66 -62,22 -24,-6')), 1); ink(O('-34,50 -20,40 -8,52'), 5); ink(O('22,52 36,40 50,50'), 5)
    const beard = B('-112,130! -150,200 -132,270 -156,350! -104,334 -74,300! -62,350 -78,404! -40,376 -24,330! -14,400 12,456! 40,396 34,336! 52,370 82,412! 88,350 76,306! 100,334 144,356! 116,280 138,200 110,130!')
    bold(() => r('G', beard), 3); for (const t of ['-74,300 -88,220 -60,140', '-24,330 -40,240 -16,140', '34,336 46,240 20,140', '76,306 92,220 64,140']) ink(O(t), 6); for (const t of ['-114,196 -108,250 -120,306', '-58,200 -58,270 -62,340', '0,190 6,280 8,390', '58,200 64,270 66,350', '112,190 104,250 114,310']) ink(O(t), 4)
    bold(() => { r('M', B('0,116! -40,84 -100,100 -150,170! -90,160 -40,166 0,140!')); r('M', B('0,116! 40,84 100,100 150,170! 90,160 40,166 0,140!')) }, 2) })
  // moss, a knot hole, ivy that climbs both trunks
  at('knothole', 78, 1012, 1, -6, () => { r('E', E(0, 0, 44, 62), 6); ink(E(0, 4, 13, 27), 3, true) })
  for (const [x, y, a, c] of [[442, 954, -20, 'M'], [426, 812, -30, 'G'], [400, 616, -40, 'M'], [506, 1066, -30, 'G']]) leaf(x, y, a, 104, 62, c, true)
  // leaves at the ends of the two branches
  bold(() => { for (const [x, y, a, c] of [[764, 176, 70, 'M'], [818, 196, 176, 'G'], [834, 204, 108, 'M'], [838, 196, -112, 'G'], [798, 178, 28, 'G']]) leaf(x, y, a, 118, 72, c) }, 1); for (const [x, y, a] of [[764, 176, 70], [818, 196, 176], [834, 204, 108], [838, 196, -112], [798, 178, 28]]) ink(L([pol(x, y, 40, a), pol(x, y, 84, a)]), 4)
  // grass round the ends of the roots, open at the foot
  for (const [x, y, k] of [[690, 1112, .9], [566, 1398, 1.1], [846, 1108, .8], [962, 1392, 1.1], [604, 1216, .9], [912, 1216, .9]]) wisps(x, y, k)
  // lantern hung by an iron ring round the bough, the owl on the other
  ink(L('570,306 570,424'), 8); bold(() => r('R', B('570,436! 552,400 524,386 508,402 514,432 540,446'), 5), 3); ink(E(570, 438, 15, 17), 4, true)
  at('lamp', 570, 456, .92, 0, () => { bold(() => { r('R', B('-64,44! -40,8 -14,-8! 14,-8! 40,8 64,44!')); r('Y', B('-48,44! 48,44! 58,96 42,156! -42,156! -58,96')); r('R', RR(-54, 154, 108, 40, 8)) }, 3); ink(O('-16,46 -22,98 -14,154'), 5); ink(O('16,46 22,98 14,154'), 5) })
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
  bold(() => { r('S', B('1096,1520! 1100,1450 1084,1412! 1156,1412! 1142,1450 1150,1520!')); r('P', B('1054,1408! 1060,1350 1096,1312 1122,1308 1150,1314 1184,1352 1190,1408! 1152,1426 1092,1426')) }, 4); at('capdots', 0, 0, 1, 0, () => { r('S', E(1100, 1358, 21, 18, -30), 5); r('S', E(1148, 1378, 20, 17, 20), 5) })
  bold(() => { r('S', B('1404,1530! 1408,1480 1396,1450! 1460,1450! 1448,1480 1456,1530!')); r('O', B('1360,1446! 1364,1390 1396,1348 1424,1342 1450,1350 1478,1392 1480,1446! 1446,1464 1396,1464')) }, 4); at('capdots', 0, 0, 1, 0, () => { r('S', E(1400, 1398, 20, 18, -30), 5); r('S', E(1446, 1414, 19, 17, 20), 5) })
  wisps(60, 1490, 1.3); wisps(130, 1500, .9); 
  for (const [x, y] of [[780, 430], [800, 700], [850, 580], [808, 510], [598, 730], [848, 380]]) { dot(x, y, 6); ink(L([[x - 18, y], [x - 12, y]]), 4); ink(L([[x + 12, y], [x + 18, y]]), 4); ink(L([[x, y - 18], [x, y - 12]]), 4); ink(L([[x, y + 12], [x, y + 18]]), 4) }
}),
scene('frogprince', 'The Frog Prince', () => {
  bg('K', 4); pen(4, () => { r('Y', E(1230, 250, 120)); puff(260, 200, 380, 100, 0); land('G', '-10,560 200,480 460,560 1000,560 1260,470 1510,550')
    r('E', P('1180,560 1180,450 1222,450 1222,470 1250,470 1250,450 1290,450 1290,560')); r('E', Q(1140, 410, 64, 150)); r('E', Q(1276, 390, 66, 170)); r('R', P('1124,412 1172,310 1220,412')); r('R', P('1260,392 1309,280 1358,392')) })
  ink(ARCH(1162, 442, 20, 42), 3, true); ink(ARCH(1299, 426, 20, 42), 3, true)
  land('U', '-10,640 1510,640', 1510, 5)
  // reeds and bulrushes
  // all stand in the water: they end at the ripple that runs round their feet
  const foot = (x, y) => [[x - 130, y + 2], [x - 84, y - 7], [x - 40, y + 5], [x + 6, y - 6], [x + 50, y + 5], [x + 92, y - 5], [x + 132, y + 4]], reeds = (x, y, draw) => { within([...O(foot(x, y)), ['L', x + 260, y], ['L', x + 260, 300], ['L', x - 260, 300], ['L', x - 260, y], ['Z']], draw); ink(O(foot(x, y)), 6); ink(O([[x - 80, y + 26], [x, y + 18], [x + 80, y + 27]]), 5) }
  const rush = (x, y, h, l) => { at('reedstalk', 0, 0, 1, 0, () => bold(() => r('G', T([[x, y + 100], [x + l * .3, y - h * .4], [x + l, y - h]], [15, 15, 14], 0, 1, false)), 2)); bold(() => r('B', RR(x + l - 25, y - h - 130, 50, 140, 22)), 2); ink(L([[x + l, y - h - 130], [x + l, y - h - 166]]), 6) }
  reeds(112, 950, () => { rush(118, 900, 360, -10) }); reeds(1406, 950, () => { rush(1398, 900, 300, 22) })
  const rl = [['52,990 34,770 -14,560', 26, 'G'], ['190,990 200,770 262,540', 28, 'G'], ['84,990 72,860 34,690', 20, 'M'], ['1484,990 1474,770 1520,560', 26, 'G'], ['1330,990 1318,810 1262,640', 28, 'G'], ['1452,990 1458,880 1482,730', 20, 'M']]
  for (const [i, x] of [[0, 112], [3, 1406]]) reeds(x, 950, () => bold(() => { for (const [t, w, c] of rl.slice(i, i + 3)) r(c, LOCK(t, w, .4, .5)) }, 2))
  for (const [x, y, w] of [[420, 720, 60], [1160, 740, 70], [320, 1420, 80], [1200, 1440, 80], [80, 1080, 60], [1430, 1060, 50], [760, 1470, 90]]) ink(O(`${x - w},${y} ${x - w * .4},${y - 10} ${x},${y} ${x + w * .5},${y + 9} ${x + w},${y}`), 5)
  // the pad
  const pad = B('760,960 420,980 180,1060 110,1160 180,1270 400,1350 700,1382 860,1378 940,1356! 890,1240! 1060,1346! 1220,1322 1340,1256 1400,1160 1330,1060 1100,980')
  bold(() => r('M', pad), 6); short(pad, () => { for (const [a, l] of [[106, 200], [128, 300], [147, 440], [161, 560], [173, 520]]) ink(L([pol(884, 1236, 50, a), pol(884, 1236, l, a)]), 5); ink(L('1180,1330 1290,1230'), 5); ink(L('1250,1290 1350,1200'), 5) }, 26); ink(O('140,1210 220,1300 420,1376 700,1406 950,1392'), 5); ink(O('1100,1370 1240,1350 1370,1276 1420,1190'), 5)
  // hind legs
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => {
    r('G', m(B('600,1060! 480,1110 340,1080 270,970 290,850 380,790 480,820 560,920 610,1000')))
    r('G', m(B('580,1070! 480,1050 400,1070 300,1070! 210,1050 180,1080 200,1104 290,1120! 180,1140 160,1174 190,1192 310,1166! 260,1210 266,1240 300,1244 400,1180! 480,1160 560,1140 610,1110!'))) }, 5)
    ink(m(O('420,1090 350,1090 290,1086')), 5); ink(m(O('430,1116 360,1130 290,1150')), 5); ink(m(O('470,1130 410,1160 350,1196')), 5); at('spot', 0, 0, 1, 0, () => { for (const [x, y, q] of [[352, 872, 30], [426, 938, 24], [328, 968, 23]]) r('M', m(E(x, y, q, q * .9)), 5) }) }
  // body
  bold(() => r('G', B('600,620! 530,760 520,900 550,1040 640,1100 750,1112 860,1100 950,1040 980,900 970,760 900,620!')), 5)
  const belly = B('640,660! 590,780 590,920 620,1030 750,1070 880,1030 910,920 910,780 860,660!'); r('Y', belly); ink(O('640,860 750,884 860,860'), 5); ink(O('650,950 750,974 850,950'), 5)
  // forelegs
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; bold(() => r('G', m(B('560,700! 506,780 494,880 518,980 540,1062! 500,1090 460,1130 476,1160 506,1156 560,1110! 530,1160 530,1196 560,1204 584,1184 600,1120! 610,1180 640,1204 664,1186 654,1140 630,1090! 660,1110 700,1120 712,1096 690,1072 630,1040! 620,960 600,880 610,790 640,720!'))), 5); ink(m(O('520,820 540,850 536,880')), 4) }
  // cloak clasp and collar
  bold(() => { r('R', B('520,610! 600,690 750,720 900,690 980,610! 1020,680 960,760! 860,800 750,810 640,800 540,760! 480,680')) }, 4); r('Y', E(750, 765, 39)); dot(750, 765, 6); ink(O('560,706 584,734 592,754'), 4); ink(O('940,706 916,734 908,754'), 4)
  // head
  const head = B('750,400 640,404 560,350 500,300 430,330 420,410 450,460 420,540 450,620 560,690 750,716 940,690 1050,620 1080,540 1050,460 1080,410 1070,330 1000,300 940,350 860,404')
  bold(() => r('G', head), 6); r('Y', B('440,570! 560,640 750,664 940,640 1060,570! 1040,640 930,696 750,718 570,696 460,640')); ink(O('430,556 446,572 560,640 750,664 940,640 1054,572 1070,556'), 8)
  for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; r('S', m(E(510, 400, 66))); r('O', m(E(516, 402, 42))); spark(f ? 982 : 518, 402, 25, 29); ink(m(O('440,384 470,338 520,326 566,356')), 6); ink(m(O('690,530 700,520 712,530')), 7); r('P', m(E(500, 550, 34, 24))) }
  // crown
  bold(() => { r('R', B('640,330! 660,250 750,220 840,250 860,330!')); r('Y', B('620,410! 590,210! 670,300 690,280! 720,150! 750,130! 780,150! 810,280 830,300! 910,210! 880,410! 820,426 750,430 680,426')) }, 4); ink(O('618,370 750,392 882,370'), 5); dot(588, 200, 13); dot(750, 122, 15); dot(912, 200, 13); r('U', P('750,320 776,346 750,372 724,346')); many('R', [E(664, 346, 18), E(836, 346, 18)], 5)
  // golden ball, water lilies
  bold(() => r('Y', E(1098, 1276, 66)), 4); ink(ARC(1098, 1276, 44, 180, 262), 6); ink(ARC(1098, 1276, 44, 276, 288), 6)
  const lily = (x, y, k, c) => at('lily', x, y, k, 0, () => { bold(() => { for (const [a, l, w] of [[-90, 150, 34], [-128, 144, 32], [-52, 144, 32], [-160, 140, 30], [-20, 140, 30]]) { const p = pol(0, 0, l, a), q = pol(0, 0, l * .5, a + (a < -90 ? -8 : a > -90 ? 8 : 0)); r(c, LOCK([[0, 0], q, p], w, .55, .4)) } r('S', LOCK('-10,10 -40,-40 -60,-96', 30, .55, .5)); r('S', LOCK('10,10 40,-40 60,-96', 30, .55, .5)); r(c, LOCK('0,16 0,-30 0,-80', 32, .5, .5)) }, 3) })
  pen(5, () => r('M', E(240, 1400, 190, 50))); lily(230, 1400, 1.1, 'P'); pen(5, () => r('M', E(1320, 1430, 170, 46))); lily(1320, 1430, .95, 'P')
  // dragonfly
  at('fly', 1010, 170, .95, -20, () => { bold(() => { r('S', LOCK('10,0 50,-70 110,-120', 30, .65, .3)); r('S', LOCK('-6,0 -10,-80 20,-150', 30, .65, .3)); r('S', LOCK('16,8 90,30 160,24', 26, .65, .3)); r('S', LOCK('6,12 40,70 96,104', 26, .65, .3)); r('U', T('-20,4 80,-14 190,-50', [20, 13, 9])); r('U', E(-34, 8, 25)) }, 2); dot(-44, 0, 6); dot(-30, -6, 6); })
}),
scene('carousel', 'Carousel Horse', () => {
  const land0 = t => B(t.trim().replace(/^\S+/, '$&!').replace(/$/, '!') + ' 1520,1380! -20,1380!')
  bg('K', 4)
  // the fair ground behind: sun, a cloud, two long hills (the ten areas of the old drum are gone; the others keep their numbers)
  each(10, () => r('L', E(-300, -300, 20)))
  at('ground', 0, 0, 1, 0, () => pen(4, () => { r('Y', E(1250, 420, 92)); puff(80, 470, 230, 84, 0, 'S'); r('M', land0('-20,900 200,850 520,866 800,850 1100,860 1300,850 1520,900')); r('L', land0('-20,1130 300,1170 700,1110 1100,1180 1520,1120')) }))
  // platform, clear below the hooves
  bold(() => { r('R', B('-20,1350! 400,1322 1100,1322 1520,1350! 1520,1420! 1100,1396 400,1396 -20,1420!')); r('B', B('-20,1420! 400,1396 1100,1396 1520,1420! 1520,1520! -20,1520!')) }, 4); at('lampL', 0, 0, 1, 0, () => each(9, i => r('Y', E(70 + i * 170, 1384 - 25 * Math.sin(i / 8 * Math.PI), 20), 5))); within(B('-20,1420! 400,1396 1100,1396 1520,1420! 1520,1540! -20,1540!'), () => { for (const [a, b] of [[120, 80], [400, 380], [700, 694], [1000, 1010], [1290, 1320]]) ink(L([[a, 1380], [b, 1530]]), 5) })
  // brass pole, from the works behind the valance down to the platform
  bold(() => r('O', Q(802, 120, 52, 1210)), 3); each(18, i => ink(L([[802, 316 + i * 56], [854, 286 + i * 56]]), 5)); bold(() => r('O', E(828, 1318, 60, 19)), 2)
  // canopy
  bold(() => { each(8, i => { const x = i * 190 - 10; r(i % 2 ? 'S' : 'R', B(`${x},90! ${x + 190},90! ${x + 190},200! ${x + 160},262 ${x + 95},286 ${x + 30},262 ${x},200!`)) }); r('O', Q(-20, 70, 1540, 56)); r('U', Q(-20, -20, 1540, 90)) }, 4); at('lampU', 0, 0, 1, 0, () => each(13, i => r('Y', E(54 + i * 116, 98, 18), 4))); each(8, i => { const x = i * 190 + 85; at('gemC', 0, 0, 1, 0, () => r(i % 2 ? 'U' : 'Y', B(`${x},154! ${x + 27},196 ${x},240! ${x - 27},196`), 5)) }); each(6, i => ink(O([[60 + i * 260, 40], [110 + i * 260, 10], [160 + i * 260, 40]]), 5))
  at('horse', 60, 48, .96, 0, () => {
    // tail and far legs
    const tails = [['1150,590 1260,540 1364,596 1388,730 1438,840 1440,960', 42, 'B'], ['1150,600 1262,612 1304,740 1276,850 1296,930', 50, 'O', [.35], .62], ['1150,610 1226,690 1216,790 1240,880', 46, 'B', [0], .55]]
    hair(tails, 4, [-.35, .1, .5], .45, .5)
    bold(() => { r('S', B('560,800! 460,800 370,790 330,810 330,850 300,920 262,960! 306,1004! 360,950 392,890 460,900 580,920!')); r('U', B('262,950! 312,1004! 284,1046 246,1056 210,1026 200,992! 230,974'))
      r('S', B('1100,800! 1190,776 1260,806 1312,840 1376,884! 1384,950 1378,1020 1372,1070 1380,1124! 1312,1124! 1312,1064 1316,1012 1304,980 1262,956! 1100,960!')); r('U', B('1306,1116! 1386,1116! 1406,1160 1398,1196! 1342,1200 1280,1186! 1290,1148')) }, 4)
    const body = B('430,300! 540,310 630,390 690,500 790,556 920,566 1020,530 1110,545 1176,620 1192,740 1182,830 1204,900 1262,968! 1244,1034 1204,1104 1180,1150 1174,1200! 1106,1180! 1120,1130 1154,1064 1176,1010 1110,976 1020,940 956,876! 900,896 790,906 690,884! 650,940 570,984 490,980 508,1030 544,1080 584,1124! 526,1176! 476,1110 430,1040 396,964 410,920 470,884 540,846! 500,790 470,700 480,600 500,520 470,440 420,400!')
    bold(() => { r('S', body); r('U', B('516,1178! 590,1118! 638,1156 644,1192 604,1236 560,1246! 530,1216')); r('U', B('1100,1172! 1182,1200! 1188,1244 1170,1274! 1114,1268 1058,1240! 1078,1204')) }, 6)
    ink(O('420,970 450,982 480,978'), 4); ink(O('1194,994 1212,1010 1232,1010'), 4); ink(O('520,870 580,880 640,860'), 4)
    // harness: breast band with roses, crupper
    r('R', B('478,610! 520,700 600,740 700,730! 706,776! 590,790 500,744 468,650!')); for (const [x, y] of [[526, 716], [580, 752], [640, 762]]) dot(x, y, 7); r('R', B('930,600! 1020,640 1110,640 1184,600! 1190,640! 1110,684 1010,684 930,650!')); for (const [x, y] of [[980, 648], [1040, 664], [1100, 662], [1150, 646]]) dot(x, y, 7)
    bold(() => r('P', B('660,600! 760,630 900,626 980,590! 1000,700 980,800! 940,840 880,810! 850,860 800,870 760,820! 720,850 680,830 664,790!')), 3); const sq = B('700,640! 780,660 890,656 950,632! 960,720 946,780! 890,770 840,810 790,780 700,780!'); r('G', sq); r('Y', STAR(826, 716, 48, 8, .55)); for (const [x, y] of [[726, 690], [728, 750], [926, 676], [922, 744]]) dot(x, y, 8)
    bold(() => { r('B', B('650,560! 648,504 694,476 746,492 790,540 880,560 930,520 960,460! 1010,480 1010,560 970,610! 900,640 760,640 680,620!')); r('O', B('690,610! 780,626 900,622 960,600! 950,650! 890,662 770,662 696,650!')) }, 3); ink(O('700,528 714,556 742,576'), 5); ink(O('862,588 912,572 950,532'), 5)
    // mane, carved in curls
    const manes = [['440,296 540,306 610,350 660,340 690,290', 32, 'O', [0]], ['520,316 604,384 666,428 720,416 746,356', 37, 'B'], ['520,330 620,430 676,470 716,466 738,436', 28, 'O', []], ['430,300 530,346 600,410 676,452 738,456', 42, 'B'], ['430,310 500,376 560,444 624,492 688,510 738,502', 40, 'O', [0]], ['424,330 480,400 526,470 580,520 644,532', 36, 'B']]
    at('rein', 0, 0, 1, 0, () => bold(() => r('U', T('338,488 420,566 540,588 668,554', [15, 15, 15, 15])), 2)); dot(672, 554, 11)
    hair(manes, 3, [-.3, .3], .4, .15)
    at('head', 372, 336, 1.08, 2, () => {
      bold(() => { r('M', LOCK('40,-90 20,-180 70,-240 120,-230', 34, .5, .5)); r('O', LOCK('44,-80 70,-150 130,-180 180,-150', 30, .5, .5))
        at('farear', 0, 0, 1, 0, () => r('S', B('-46,-50! -56,-110 -40,-160! -8,-128 10,-60!')))
        r('S', B('84,-62! 80,-110 62,-154 34,-184! 8,-152 -4,-116 -10,-82! -44,-56 -72,-10 -106,44 -140,90 -172,132 -182,166 -172,184! -150,180 -130,186! -138,206 -128,228 -106,220! -76,190 -44,166 -10,150 40,134 84,100 104,40 104,-20')); }, 5); r('P', B('20,-72! 12,-118 34,-160! 60,-116 60,-70!'), 5)
      r('R', B('-94,20! -40,56 -18,140! -48,166! -70,90 -116,56!')); r('R', B('-60,-34! -44,-60! 20,-20 100,-16! 104,14! 20,14 -30,0!')); r('R', B('74,0! 116,-6! 112,48 92,104 44,142! 0,148! 60,84')); r('Y', E(-32, 146, 22)); r('Y', E(76, 0, 24))
      spark(-20, 40, 13, 16); ink(O('-44,34 -24,16 2,30'), 7); ink(O('-44,36 -56,30'), 5); ink(O('-156,132 -142,124 -134,136'), 7); ink(O('22,-90 28,-124 38,-144'), 4) })
  })
  // the pole goes down through the saddle
  at('polefoot', 0, 0, 1, 0, () => { bold(() => { r('O', E(828, 612, 50, 17)); r('O', P([[802, 540], [854, 510], [854, 610], [802, 610]])) }, 1) })
}),
scene('floatingisle', 'Floating Island', () => {
  const ring = (x, y, a, b, n = 8) => Array.from({ length: n }, (_, i) => [x + a * Math.cos(i * 2 * Math.PI / n), y + b * Math.sin(i * 2 * Math.PI / n)])
  bg('K', 4); pen(4, () => { r('Y', E(176, 156, 98)); puff(1470, 530, 260, 80, 0); puff(976, 250, 150, 54, 1) }); birds(950, 110, .7, 2)
  // two islets drift beside the big one
  const islet = (x, y, k, f) => at('islet', x, y, [k * f, k], 0, () => { bold(() => { r('E', B('-120,-6! -96,60 -60,86! -44,150 -4,210! 26,150 50,130! 70,70 104,50 122,-6!')); r('G', B('-134,-10! -100,-42 -20,-56 60,-52 122,-30 138,-6! 116,24 88,6! 60,34 26,10! -6,40 -44,12! -74,32 -104,10!')) }, 4); ink(O('-52,56 -36,74 -32,100'), 5); ink(O('56,60 44,80 42,104'), 5) })
  const pineB = () => { bold(() => { r('B', B('-19,-44! -17,-10 -26,18 -62,42! -34,44 -14,38! 0,52 14,38! 36,46 66,40! 26,18 17,-10 19,-44!')); r('M', B('0,-170! 50,-110 84,-66 124,-42! 104,-34 88,-36 74,-14! 48,-24 32,-26 14,-4! -8,-20 -26,-24 -44,-6! -62,-28 -76,-32 -92,-22! -104,-36 -112,-36 -124,-42! -84,-66 -50,-110')); at('boughs', 0, 0, 1, 0, () => { r('G', B('0,-232! 36,-180 64,-138 98,-114! 78,-106 66,-106 52,-86! 30,-98 14,-98 -4,-78! -24,-96 -38,-98 -56,-86! -68,-106 -80,-106 -98,-114! -64,-138 -36,-180')); r('M', B('0,-286! 24,-236 44,-204 70,-182! 52,-172 42,-174 30,-154! 12,-166 2,-166 -14,-150! -28,-168 -40,-172 -70,-182! -44,-204 -24,-236')) }) }, 3); for (const t of ['0,-262 2,-222 -4,-196', '-34,-146 -40,-128', '20,-152 26,-128', '-56,-72 -64,-54', '4,-62 4,-42', '54,-78 64,-58']) ink(O(t), 5) }
  islet(180, 1196, .95, 1); at('pine', 164, 1150, .78, 0, pineB)
  islet(1336, 1164, .76, -1); at('shrub', 1336, 1134, .72, 0, () => { bold(() => { r('B', B('-20,-66! -18,-20 -28,6 -70,30! -38,34 -14,26! 2,44 18,26! 42,34 72,26! 28,6 18,-20 20,-66!')); r('M', LOBES('-80,-80 -90,-150 -40,-206 40,-206 90,-150 80,-80 0,-50', 66, .46)) }, 3); minis('L', [[-38, -92, 48, 10], [38, -160, 48, 40]]); for (const t of ['-62,-170 -48,-182 -34,-172', '48,-78 62,-84 76,-74']) ink(O(t), 5) })
  // the rock: a cone of ledges, each step a little further in
  const rock = B('190,770! 214,860 262,900! 330,914 372,990! 440,1000 474,1090! 540,1104 566,1200! 624,1220 656,1320 740,1440! 800,1350 822,1260! 880,1230 900,1130! 976,1100 1000,1010! 1080,990 1120,910! 1210,890 1270,850 1310,770!')
  bold(() => r('E', rock), 6)
  within(rock, () => {
    // layers of stone, each a ledge of its own, the seams a little askew; blocks in the upper ones
    const seam = t => O(t)
    const beds = [['L', '150,930 300,950 460,972 620,1000 800,1000 960,996 1120,972 1350,930'], ['E', '250,1030 400,1052 560,1064 720,1074 880,1066 1040,1048 1250,1020'], ['L', '350,1112 500,1130 640,1146 780,1142 900,1122 1100,1108'], ['E', '450,1220 600,1226 720,1220 820,1222 1000,1216'], ['L', '520,1306 660,1318 760,1300 940,1312']]
    r('E', B('150,700! 1350,700! 1350,1000! 150,1000!'))
    for (const [c, t] of beds) { const p = nums(t); r(c, B([...p.map((q, i) => i && i < p.length - 1 ? q : Object.assign([...q], { corner: true })), Object.assign([p.at(-1)[0], 1500], { corner: true }), Object.assign([p[0][0], 1500], { corner: true })]), 6) }
    for (const [x, y] of [[480, 1012], [770, 1034], [1030, 1016], [660, 1108], [800, 1086], [620, 1180], [800, 1184], [724, 1266]]) ink(O(`${x - 44},${y - 6} ${x - 10},${y + 1} ${x + 34},${y - 1}`), 4)
    // and a pebble here and there
    for (const [x, y] of [[560, 1030], [920, 1014], [620, 1082], [840, 1114], [650, 1196]]) ink(E(x, y, 9, 6), 4)
    r('S', B('150,700! 1350,700! 1350,850! 1250,880 1100,922 900,948 700,950 500,930 330,888 150,836!')) }); ink(rock, 15)

  // roots reach out of the turf
  bold(() => { for (const [t, w] of [['326,820 312,900 336,960 310,1040', 20], ['596,850 580,930 604,980 588,1050', 20], ['892,850 908,940 884,1010 900,1100', 20], ['1150,840 1136,900 1158,950 1140,1010', 19]]) r('B', LOCK(t, w, .15, .9)) }, 2)
  // the lawn
  const top = B('150,770! 200,690 360,640 560,620 940,620 1140,640 1300,690 1350,770! 1310,836 1262,800! 1210,862 1150,826! 1100,886 1030,850! 960,892 890,858! 820,898 740,860! 660,894 590,850! 520,884 450,832! 392,876 346,836! 316,892 286,938! 252,884 216,908! 172,840')
  bold(() => r('G', top), 6)
  // the big tree
  bold(() => { r('B', B('206,740! 242,700 246,620 236,540! 300,540! 296,620 306,700 346,744! 296,734 276,750! 256,734')); r('M', LOBES(ring(262, 366, 86, 62), 64, .46)); at('crown', 0, 0, 1, 0, () => { r('G', LOBES(ring(172, 420, 62, 58), 56, .46)); r('G', LOBES(ring(350, 424, 62, 58), 56, .46)); r('M', LOBES(ring(182, 522, 56, 46), 52, .46)); r('M', LOBES(ring(346, 526, 56, 44), 52, .46)); r('Y', LOBES(ring(264, 478, 70, 60), 58, .46)) }) }, 5)
  // each mass of leaves has its own shaded underside
  for (const [x, y, k] of [[250, 336, 1], [132, 412, .8], [366, 408, .8], [150, 530, .7], [356, 536, .7], [252, 474, 1]]) for (const [u, v] of [[0, 18], [26, -2]]) ink(O([[x + k * (u - 17), y + k * v], [x + k * (u - 6), y + k * (v + 13)], [x + k * (u + 8), y + k * (v + 12)], [x + k * (u + 17), y + k * (v - 2)]]), 5)
  // the cottage
  bold(() => { r('E', Q(1112, 330, 66, 200)); r('S', B('940,560! 1210,560! 1204,740! 946,740!')); const roof = B('900,586! 950,520 990,440! 1160,440! 1200,520 1250,586!'); r('R', roof); within(roof, () => rows(900, 476, 360, 100, 52, 38)); ink(roof, 6); r('E', RR(1098, 312, 94, 36, 8)) }, 5)
  r('B', ARCH(1040, 622, 76, 118)); dot(1100, 696, 6); for (const x of [990, 1164]) { r('Y', RR(x - 29, 624, 58, 64, 5)); ink(L([[x - 14, 668], [x + 12, 640]]), 4); at('box', x, 0, [.88, 1], 0, () => bold(() => { r('G', LOBES('-36,706 -34,678 0,668 34,678 36,706', 28, .5, [])); r('B', P('-44,700 44,700 38,744 -38,744')) }, 2)) }
  // a dormer looks out of the roof
  at('dormer', 1075, 520, 1, 0, () => { bold(() => r('Y', ARCH(-28, -44, 56, 74)), 4) })
  chips([[1136, 372, 40], [1158, 412, 36]], 22); at('fan', 0, 0, 1, 0, () => r('Y', E(1078, 660, 17)))
  pen(4, () => r('S', LOBES('1130,296 1106,250 1130,206 1200,200 1230,150 1320,140 1370,190 1330,240 1250,250 1200,284', 66, .5)))
  // the mill
  at('mill', 100, 44, 1, 0, () => {
    bold(() => { r('S', B('430,700! 460,520 480,360! 640,360! 660,520 690,700! 560,722')); r('R', B('460,370! 480,280 560,220 640,280 660,370! 560,390')); r('B', RR(440, 520, 240, 30, 8)) }, 5); r('B', B('520,706! 520,630 560,600 600,630 600,706! 560,712')); dot(586, 664, 6); r('Y', ARCH(584, 436, 46, 66)); chips([[490, 590, 40], [640, 600, 44], [640, 656, 50], [484, 664, 44]], 24)
    // four arms run from the hub to the tip; each carries its lattice of cloth along one side
    at('vanes', 560, 312, 1.06, 45, () => { for (const a of [0, 90, 180, 270]) at('vane', 0, 0, 1, a, () => bold(() => { each(4, i => r('Y', P([[-82, -74 - i * 47], [-10, -74 - i * 47], [-10, -121 - i * 47], [-82, -121 - i * 47]]), 5)); r('B', P('-16,0 16,0 16,-276 -16,-276')) }, 3)); bold(() => r('S', E(0, 0, 36)), 3); dot(0, 0, 9) }) })
  // the path from door to door
  r('S', B('618,754! 704,754! 760,772 880,770 980,756 1040,740! 1118,740! 1078,782 960,812 800,816 676,798'), 5); for (const [x, y] of [[740, 788], [850, 796], [960, 784], [1050, 764]]) ink(O(`${x - 14},${y} ${x},${y + 5} ${x + 14},${y}`), 4)
  wisps(480, 740, .8); wisps(210, 800, .8); wisps(850, 730, .8); wisps(400, 800, .7)
  // clouds the island floats on
  bold(() => r('M', LOBES('470,1530 480,1440 580,1390 700,1420 800,1390 920,1360 1010,1430 1040,1530', 96, .5, [])), 3); pen(5, () => { r('S', LOBES('-60,1430 60,1350 200,1340 330,1410 440,1450 520,1520', 100, .5, '520,1540 -60,1540')); r('S', LOBES('1000,1530 1060,1440 1190,1380 1330,1400 1440,1350 1560,1390', 100, .5, '1560,1540 1000,1540')) }); for (const [x, y, q, a, f] of [[150, 1420, 38, 200, 1], [330, 1474, 26, 340, -1], [650, 1462, 30, 200, 1], [886, 1438, 34, 340, -1], [1190, 1460, 30, 200, 1], [1400, 1428, 36, 340, -1]]) curl(x, y, q, a, f, 1.3)
}),
scene('spellbook', 'The Living Spellbook', () => {
  bg('U', 4); pen(4, () => { r('Y', E(760, 480, 400)); puff(130, 560, 380, 110, 1); puff(1390, 470, 340, 100, 0) }); for (const [x, y, q] of [[590, 190, 26], [1040, 270, 30], [1098, 396, 17], [446, 560, 24]]) ink(ARC(x, y, q, -190, 60), 4)
  for (const [x, y, q, t] of [[140, 150, 54, -80], [330, 70, 34, -100], [1400, 170, 50, -96], [1230, 70, 32, -80], [90, 330, 34, -84]]) r('Y', STAR(x, y, q, 5, .5, t), 4); for (const [x, y] of [[250, 220], [60, 60], [1290, 260], [1450, 320], [1130, 60], [230, 380]]) dot(x, y, 7)
  // table
  land('B', '-10,1160 1510,1160', 1510, 5); for (const t of ['-10,1330 60,1330', '1440,1330 1510,1330']) ink(L(t), 4); ink(O('20,1240 60,1246 100,1238'), 4); ink(O('60,1480 200,1486 330,1478'), 4); ink(O('1150,1484 1300,1478 1440,1486'), 4)
  // book: cover, the edges of the pages, the open pages
  bold(() => r('R', B('100,1120! 220,1080! 1280,1080! 1400,1120! 1450,1410! 810,1446 750,1474 690,1446 50,1410!')), 6)
  at('edges', 0, 0, 1, 0, () => { for (const f of [0, 1]) { const m = q => f ? F(q, 750) : q; r('Y', m(B('124,1330! 400,1310 620,1330 750,1400! 750,1450! 620,1378 400,1358 108,1386!')), 6) } })
  bold(() => { r('S', B('750,1130! 640,1070 440,1060 210,1100! 120,1350! 400,1320 620,1340 750,1410!')); r('S', B('750,1130! 860,1070 1060,1060 1290,1100! 1380,1350! 1100,1320 880,1340 750,1410!')) }, 4)
  ink(L('750,1130 750,1408'), 6)
  for (const t of ['172,1236 230,1226', '160,1284 270,1264 330,1262', '1328,1236 1270,1226', '1340,1284 1230,1264 1170,1262']) ink(O(t), 5)
  // the ship: masts, sails that belly forward, flags, then the hull with its castle and rail
  at('ship', 770, 940, 1.04, -4, () => {
    bold(() => { r('B', P('-124,-60 -118,-560 -96,-560 -88,-60')); r('B', P('116,-60 124,-690 148,-690 156,-60')); r('B', P('250,-128 440,-236 450,-216 270,-90')) }, 3)
    const sail = (c, x, y, w, h, b) => { const o = B(`${x - w / 2},${y}! ${x},${y + 14} ${x + w / 2},${y}! ${x + w / 2 + b * 1.1},${y + h * .5} ${x + w / 2 + 14},${y + h}! ${x + b * .4},${y + h - 26} ${x - w / 2 - 14},${y + h}! ${x - w / 2 + b * .8},${y + h * .5}`); r(c, o); return o }
    r('S', Q(150, -430, 60, 50))
    bold(() => { for (const [c, x, y, w, h, b] of [['S', -108, -530, 170, 150, 34], ['S', -106, -366, 230, 190, 44], ['S', 134, -650, 180, 160, 36], ['S', 134, -474, 250, 230, 50]]) sail(c, x, y, w, h, b) }, 4)
    // the foresail, in front of the great sail, on the line to the bowsprit
    at('jib', 0, 0, 1, 0, () => bold(() => r('R', B('248,-486! 322,-392 380,-312 440,-240! 344,-214 250,-206! 290,-300 286,-400')), 4)); ink(O('322,-340 332,-290 326,-248'), 5)
    r('R', STAR(176, -350, 52, 5, .5, -86)); for (const [x, y] of [[-150, -480], [-160, -300], [90, -600], [70, -420]]) ink(O([[x, y], [x + 20, y + 34], [x + 16, y + 70]]), 5)
    bold(() => { r('R', B('136,-694! 136,-760! 90,-776 40,-752 -10,-770! 0,-742 -14,-716! 40,-704 90,-722')); r('R', B('-107,-564! -107,-620! -150,-634 -190,-612 -230,-628! -222,-604 -232,-582! -190,-570 -150,-586')) }, 3)
    const hull = B('-330,-220! -200,-216! -186,-120! 0,-96 160,-104 320,-150! 300,-60 250,40 200,110! -230,110! -290,20 -320,-100')
    bold(() => r('B', hull), 6); within(hull, () => { r('O', B('-340,-120! -190,-90 0,-66 170,-72 340,-124! 340,-86 170,-32 0,-26 -190,-50 -340,-76!')); for (const t of ['-320,-10 -100,28 100,22 280,-10', '-300,50 -100,76 100,70 240,46']) ink(O(t), 5) }); ink(hull, 6)
    bold(() => r('Y', B('-344,-244! -190,-240! -190,-212! -344,-216!')), 3); at('stern', 0, 0, 1, 0, () => { r('Y', ARCH(-306, -192, 42, 60), 5); r('Y', ARCH(-250, -188, 42, 60), 5) })
    for (const x of [-130, -40, 50, 140]) r('Y', E(x, 24 - Math.abs(x - 10) * .06, 25)) })
  // the sea wells up out of the pages and spills over them
  // one breaker: up its long back, over the crest, a hooked tip, and down the hollow face
  const wave = (c, x, y, w, h, f = 1) => { const m = t => nums(t).map(([a, b], i) => { const v = [x + f * a * w, y + b * h]; if ([0, 6, 11].includes(i)) v.corner = true; return v }), o = [...O(m('-.62,.6 -.42,.1 -.2,-.46 .06,-.86 .32,-.98 .54,-.8 .6,-.44 .48,-.58 .36,-.5 .32,-.24 .42,.1 .7,.6')), ['L', x + f * w * .7, y + 500], ['L', x - f * w * .62, y + 500], ['Z']]
    r(c, o, 9); ink(O(m('-.36,.4 -.2,-.06 .02,-.48 .3,-.72 .46,-.7')), 5); ink(O(m('-.14,.5 -.04,.1 .14,-.24')), 5) }
  // the water ends in tongues that run down the pages
  const sea = B('90,600! 1420,600! 1380,1000! 1340,1080 1270,1140 1200,1130 1140,1150 1100,1216 1040,1246 980,1220 940,1180 880,1190 830,1260 760,1306 690,1268 640,1200 580,1186 530,1230 470,1262 410,1226 370,1160 300,1140 230,1146 160,1080 130,1000!')
  bold(() => within(sea, () => at('deep', 0, 0, 1, 0, () => r('M', B('240,1040! 330,940 460,912 760,922 1040,908 1160,930 1240,1040! 1240,1500! 240,1500!'), 7))), 2)
  bold(() => within(sea, () => { for (const [x, y, w, h] of [[330, 1010, 340, 190], [650, 1000, 330, 120], [1128, 1010, 350, 200], [900, 1010, 330, 130]]) wave('K', x, y, w, h); r('K', B('120,1150! 400,1134 750,1128 1100,1134 1230,1150! 1230,1500! 120,1500!'), 5) }), 4)
  bold(() => within(sea, () => { for (const [x, y, w, h] of [[256, 1100, 250, 110], [1130, 1106, 270, 120], [500, 1110, 340, 150], [840, 1110, 380, 170]]) wave('M', x, y, w, h)
    r('K', B('90,1080! 200,1110 320,1090 450,1120 600,1140 760,1150 900,1130 1060,1120 1200,1090 1400,1080! 1400,1500! 90,1500!'), 9) }), 4)
  for (const t of ['250,1116 300,1108 350,1118', '420,1160 480,1150 540,1164', '610,1168 660,1176 710,1172', '740,1200 780,1206 820,1198', '850,1160 910,1152 960,1158', '1010,1180 1060,1172 1110,1160', '1190,1112 1240,1104 1290,1106', '450,1206 480,1212 510,1204']) ink(O(t), 5)
  at('splash', 0, 0, 1, 0, () => { for (const [x, y, a, q] of [[62, 960, -30, 1], [196, 900, 20, .9], [262, 846, 30, 1], [70, 1040, -10, .8]]) at('drop', x, y, q, a, () => r('K', B('0,-36! 21,2 0,24 -21,2'), 5)) })
  // a fish leaps from the page, stars and drops of ink fly up with it
  at('fish', 226, 738, 1.26, -38, () => { bold(() => { r('Y', B('-64,-4! -110,-54 -150,-60! -132,0 -146,58! -104,46')); r('Y', B('-30,-44! -10,-90 50,-84! 40,-60 46,-40!')); r('O', B('-76,0! -40,-46 20,-58 80,-36 112,4! 80,36 20,52 -40,40')); }, 4); ink(O('54,-44 40,-4 56,40'), 5); spark(80, -8, 9, 10); ink(O('108,8 96,14 88,12'), 5); for (const [x, y] of [[-20, -20], [10, -24], [-38, 2], [-8, 0], [22, -4]]) ink(O([[x + 6, y - 9], [x - 5, y], [x + 6, y + 9]]), 4); r('Y', B('40,8! 14,12 -14,28 -34,52! -20,56 -12,66! 4,66 14,74! 34,58 46,30!'), 5); ink(O('32,20 12,32 -8,56'), 4); ink(O('38,26 28,42 16,62'), 4) })
  
  for (const [x, y, q] of [[1330, 690, 66], [1430, 860, 48], [1440, 1010, 30]]) { const p = Array.from({ length: 8 }, (_, i) => { const v = pol(x, y, i % 2 ? q * .3 : q * (i % 4 ? .78 : 1.1), i * 45 - 90); if (i % 2 === 0) v.corner = true; return v }); if (q > 40) r('Y', B(p), 5); else at('gleam', 0, 0, 1, 0, () => r('Y', STAR(x, y, 42, 4, .42), 5)) }
  for (const [x, y] of [[1410, 760], [1440, 660]]) dot(x, y, 6)
  // a ribbon between the pages
  bold(() => r('P', B('726,1436! 774,1436! 784,1540! 716,1540!')), 3)
})
]
