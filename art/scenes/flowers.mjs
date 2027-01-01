import { B, E, L, NG, O, P, PET, Q, RR, SEC, T, along, at, belt, bg, bold, cloud, dot, each, ink, land, pairInk, pen, pol, r, rnd, scene as collected, ticks, turned, within } from '../kit.mjs'
import { flatten, shortenLine } from '../clip.mjs'
// Lines of texture never cut an area: a line drawn with vein() ends before the outline of the area it lies on, before everything that is
// drawn over it later, and before the edge of the page; loose() is the same, but may cross the outline it starts from. The widths mark them.
const vein = (shape, w = 4) => ink(shape, w + .001), loose = (shape, w = 4) => ink(shape, w + .002)
const holds = (p, [x, y]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
const scene = (id, title, draw) => { const d = collected(id, title, draw), near = ([a, b, c, e], [A, B, C, F]) => a < C + 24 && A < c + 24 && b < F + 24 && B < e + 24
  const boxOf = ps => { const q = ps.flat(); return [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))] }
  const all = d.items.map(i => { const p = flatten(i.shape).map(o => o.points); return { p, box: boxOf(p) } }), page = [[-900, -900], [2400, -900], [2400, 2400], [-900, 2400]], sheet = [[0, 0], [1500, 0], [1500, 1500], [0, 1500]]
  d.items = d.items.flatMap((item, i) => { const mark = Math.round((item.w % 1) * 1000); if (item.id || item.around || item.fill || (mark !== 1 && mark !== 2)) return [item]
    const w = Math.floor(item.w), line = all[i].p[0], mid = line[line.length >> 1], over = [], walls = [page, sheet]
    all.forEach(({ p, box }, j) => { if (j > i && d.items[j].id && near(box, all[i].box)) { over.push(...p); walls.push(...p) } })
    if (mark === 1) for (let j = i - 1; j >= 0; j--) if (d.items[j].id && all[j].p.some(p => holds(p, mid))) { walls.push(...all[j].p); break }
    const long = s => flatten(s)[0].points.reduce((sum, [x, y], k, a) => k ? sum + Math.hypot(x - a[k - 1][0], y - a[k - 1][1]) : 0, 0) > (w > 4 ? 32 : 21)
    const pieces = shortenLine(item.shape, walls, 17).filter(long).filter(s => { const q = s[s.length >> 1].slice(1); return holds(sheet, q) && !over.some(p => holds(p, q)) })
    return pieces.length ? [{ ...item, w, shape: pieces.flat() }] : [] })
  return d }
// Keeps the number of an area that is no longer drawn, so that the ones after it keep theirs.
const gone = () => r('G', E(-300, -300, 2))
// Flowers. Every petal, leaf and blade is made by pt(): an outline along a bent spine whose at(u, v) maps "how far along, how far
// to the side" onto the page, so that veins, folds and rims follow the form.
const D = Math.PI / 180
// o: m where it is widest, b width of the foot, q fullness of the shoulders, tip 'o' round, 'v' pointed, 's' drawn out, bend degrees it
// turns on its way, ruf ruffle, f number of ruffles, notch depth of the cleft in the tip, saw teeth on a side, tooth how far they reach out and in, n points on half a side
function pt(x, y, a, l, w, o = {}) {
  const { m = .55, b = .14, q = 2, p = 1, tip = 'v', bend = 0, ruf = 0, f = 5, notch = 0, n = 7, saw = 0, tooth = [1.1, .95] } = o, N = 48, way = [[x, y, a - bend / 2]]
  for (let i = 0; i < N; i++) { const h = a + bend * ((i + .5) / N - .5), [X, Y] = way[i]; way.push([X + l / N * Math.cos(h * D), Y + l / N * Math.sin(h * D), a + bend * ((i + 1) / N - .5)]) }
  const wide = u => { if (u <= m) return b + (1 - b) * Math.sin(Math.PI / 2 * Math.max(0, u) / m) ** p; const t = Math.min(1, (u - m) / (1 - m)); return tip === 'o' ? Math.sqrt(Math.max(0, 1 - t ** q)) : tip === 's' ? (1 + Math.cos(Math.PI * t)) / 2 : 1 - t ** q }
  const at = (u, v) => { const g = Math.max(0, Math.min(1, u)) * N, i = Math.min(N - 1, Math.floor(g)), e = g - i, A = way[i], C = way[i + 1], h = (A[2] + (C[2] - A[2]) * e) * D, over = (u - Math.max(0, Math.min(1, u))) * l, s = v * w / 2 * wide(u); return [A[0] + (C[0] - A[0]) * e + over * Math.cos(h) - s * Math.sin(h), A[1] + (C[1] - A[1]) * e + over * Math.sin(h) + s * Math.cos(h)] }
  const us = [], side = [[], []]
  if (saw) { for (let i = 0; i <= saw; i++) { const u = .06 + .94 * i / saw; us.push(u - .3 / saw, u) } us.unshift(0) } else { for (let i = 0; i < n; i++) us.push(m * i / n); for (let i = 0; i <= n; i++) us.push(m + (1 - m) * (tip === 'o' ? Math.sin(Math.PI / 2 * i / n * (notch > 0 ? .68 : 1)) : i / n)) }
  if (tip === 'o' && notch) us[us.length - 1] = 1 - notch
  for (const k of [0, 1]) us.forEach((u, i) => { const c = at(u, (k ? 1 : -1) * (saw && i ? tooth[i % 2 ? 0 : 1] * (1 - u ** 3) + u ** 3 : 1)); if (saw && i % 2 && i < us.length - 2) c.corner = true; side[k].push(c) })
  if (ruf) { const all = [...side[0], ...side[1].slice(0, -1).reverse()], T = all.length, base = all.map(c => [...c]), g = [rnd(0, 6.28), rnd(0, 6.28)]
    all.forEach((c, i) => { const A = base[Math.max(0, i - 1)], C = base[Math.min(T - 1, i + 1)], h = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, u = i < us.length ? us[i] : us[T - 1 - i], z = ruf * w * Math.min(1, u * 1.7) * (Math.sin(g[0] + i / T * f * 6.283) * .62 + Math.sin(g[1] + i / T * f * 10.7) * .38); c[0] += (C[1] - A[1]) / h * z; c[1] -= (C[0] - A[0]) / h * z }) }
  const top = side[0].at(-1); if (tip !== 'o' || notch) top.corner = true
  side[1][side[1].length - 1] = top; side[0][0].corner = true; if (b > .02) side[1][0].corner = true
  return { at, us, side, tip: top, sh: B([...side[0], ...side[1].slice(b > .02 ? 0 : 1, -1).reverse()]) }
}
// Lines along a petal: at the places vs across it, from u0 to u1, every other one shorter.
const VEIN = (p, v, u0, u1, v1 = v) => O(Array.from({ length: 6 }, (_, i) => p.at(u0 + (u1 - u0) * i / 5, v + (v1 - v) * i / 5)))
const fan = (p, vs, u0, u1, w = 4) => vs.forEach((v, i) => vein(VEIN(p, v, u0 + Math.abs(v) * .06, u1 - (i % 2 ? .16 : 0) - v * v * .12), w))
// Half of a petal or leaf, on one side of its midrib.
const HALF = (p, k) => { const e = p.side[k].map(c => Object.assign([c[0], c[1]], { corner: c.corner })), mid = Array.from({ length: 5 }, (_, i) => p.at(.84 - i * .17, 0)); mid.push(Object.assign(p.at(0, 0), { corner: true })); return B([...e, ...mid]) }
const petal = (c, x, y, a, l, w, o, w1) => { const p = pt(x, y, a, l, w, o); r(c, p.sh, w1); return p }
// A leaf in one color, or in two along the midrib, with side veins.
function lf(x, y, a, l, w, o = {}) {
  const { c = 'G', c2 = 0, v = 5, vw = 4, rib = .9 } = o, p = pt(x, y, a, l, w, { m: .42, b: .06, tip: o.saw ? 'v' : 's', q: o.saw ? 1.5 : 2, ...o })
  if (c2) { r(c, HALF(p, 0)); r(c2, HALF(p, 1)) } else { r(c, p.sh); vein(VEIN(p, 0, 0, rib), Math.max(4, vw)) }
  each(v, i => { const u = .14 + .62 * i / v; for (const s of [-1, 1]) vein(O([p.at(u, c2 ? s * .12 : 0), p.at(u + .08, s * .36), p.at(u + .15, s * .74)]), vw) })
  return p
}
// A blade with parallel veins: tulip, iris, lily.
function blade(x, y, a, l, w, o = {}) { const { c = 'G', vs = [-.4, .1, .5], vw = 4 } = o, p = pt(x, y, a, l, w, { m: .45, b: .4, tip: 'v', q: 1.7, ...o }); r(c, p.sh); fan(p, vs, .04, .84, vw); return p }
const C1 = (x, y) => Object.assign([x, y], { corner: true })
const stm = (t, w0 = 11, w1 = w0, c = 'G') => r(c, T(t, [w0, w1], 0, 1, false))
// A cherry petal: an oval with a cleft tip.
const cherry = (a, l, w, x = 0, y = 0) => { const c = Math.cos(a * D), n = Math.sin(a * D); return B([[.1, 0, 1], [.36, -.62], [.68, -1], [.92, -.72], [1, -.36, 1], [.8, 0, 1], [1, .36, 1], [.92, .72], [.68, 1], [.36, .62]].map(([u, v, k]) => Object.assign([x + u * l * c - v * w / 2 * n, y + u * l * n + v * w / 2 * c], { corner: !!k }))) }
// The edge of a petal curled over: a crescent on the outline between the shares a and b of the way around it, d deep.
const CURL = (p, a, b, d) => { const all = [...p.side[0], ...p.side[1].slice(0, -1).reverse()].map(c => [c[0], c[1]]), n = all.length - 1, e = all.slice(Math.round(a * n), Math.round(b * n) + 1), to = p.at(.3, 0), back = e.map((c, i) => { const h = Math.hypot(to[0] - c[0], to[1] - c[1]), z = d * Math.sin(Math.PI * i / (e.length - 1)) ** .75; return [c[0] + (to[0] - c[0]) / h * z, c[1] + (to[1] - c[1]) / h * z] }); e[0].corner = true; e[e.length - 1].corner = true; return B([...e, ...back.slice(1, -1).reverse()]) }
// Everything in it is seen at a slant: q flattens it across the direction a.
const tilt = (name, x, y, k, a, q, draw) => at(name + 'x', x, y, [k * q, k], a, () => at(name, 0, 0, 1, -a, draw))
// Points written as text, to be joined with others.
// One outline around shapes that overlap: a branch and the stalks that grow out of it.
const mixA = (a, b, t) => a + (b - a) * t, trace = s => flatten(s)[0].points.map(p => [p[0], p[1]]).filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > .01)
const UNION = (...list) => list.map(sh => { let p = trace(sh).slice(0, -1); if (p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1] }, 0) < 0) p.reverse(); return p }).reduce((A, C, turn) => {
  C = C.map(([x, y], i) => [x + .013 + (i % 7) * .0021 + turn * .003, y + .017 + (i % 5) * .0017]); const parts = [], key = p => Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50)
  for (const [a, b] of [[A, C], [C, A]]) for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], x = q[0] - p[0], y = q[1] - p[1], cut = [0, 1]
    for (let j = 0; j < b.length; j++) { const c = b[j], e = b[(j + 1) % b.length], u = e[0] - c[0], v = e[1] - c[1], n = x * v - y * u; if (Math.abs(n) < 1e-9) continue; const t = ((c[0] - p[0]) * v - (c[1] - p[1]) * u) / n, w = ((c[0] - p[0]) * y - (c[1] - p[1]) * x) / n; if (t > 0 && t < 1 && w >= 0 && w < 1) cut.push(t) }
    cut.sort((m, n) => m - n); for (let k = 0; k + 1 < cut.length; k++) { const at = t => [p[0] + t * x, p[1] + t * y], m = at((cut[k] + cut[k + 1]) / 2); if (cut[k + 1] - cut[k] > 1e-9 && !holds(b, m)) parts.push([at(cut[k]), at(cut[k + 1])]) } }
  const from = new Map(); for (const e of parts) { const k = key(e[0]); from.has(k) ? from.get(k).push(e) : from.set(k, [e]) }
  let best = []; for (const e of parts) if (!e.used) { const o = []; let c = e; while (c && !c.used) { c.used = true; o.push(c[0]); c = (from.get(key(c[1])) || []).find(n => !n.used) } if (o.length > best.length) best = o } return best }).map((p, i) => [i ? 'L' : 'M', ...p]).concat([['Z']])
const pts2 = t => t.split(' ').map(q => { const p = q.replace('!', '').split(',').map(Number); if (q.endsWith('!')) p.corner = true; return p })
// A soft cloud: the outline around seven round heaps, the notches between them smoothed.
const puffA = (x, y, k, m = 1) => B(Array.from({ length: 60 }, (_, i) => { const [u, v] = pol(0, 0, 1, i * 6); let sum = 0; for (const [a, b, q] of [[-138, 6, 62], [-74, -44, 70], [34, -62, 84], [128, -10, 66], [0, 0, 62], [-80, 4, 64], [74, 2, 64]]) { const h = a * u + b * v, d = h * h - a * a - b * b + q * q; if (d > 0 && h + Math.sqrt(d) > 0) sum += (h + Math.sqrt(d)) ** 16 } const q = sum ** (1 / 16) * k; const z = v * q / k; return [x + u * q * m, y + k * (z > 40 ? 40 + (z - 40) * .62 : z)] }))
export default [
scene('rosestudy', 'Garden Rose', () => {
  bg('M'); pen(5, () => r('S', E(750, 750, 690)))
  const half = (x, y, a, l, w, bend) => lf(x, y, a, l, w, { bend, saw: 9, v: 5 })
  bold(() => { half(430, 800, 150, 400, 250, -30); at('leafstalk', 0, 0, 1, 0, () => stm('960,400 1050,300 1120,200', 16, 16)); half(1108, 210, -22, 310, 210, 30)
    stm('806,1330 690,1252 520,1240', 17, 15); half(556, 1240, 178, 430, 250, 30); stm('800,1250 900,1290 990,1330', 17, 15); half(960, 1316, 20, 420, 230, -30)
    stm('798,1240 950,1190 1110,1150 1190,1020', 18, 17); stm('860,1560 800,1380 790,1200 730,900', 24, 21) }, 3)
  // The bud: petals wound around each other, held by sepals that begin to bend away.
  bold(() => at('bud', 1206, 1000, 1.08, 15, () => {
    petal('G', -34, -34, -134, 210, 62, { bend: -50, m: .35, b: .6 }); petal('G', 34, -34, -46, 210, 62, { bend: 50, m: .35, b: .6 })
    r('P', B('-6,-330! 60,-290 104,-200 104,-90 60,-16 0,0 -60,-16 -104,-90 -104,-200 -60,-290')); r('R', B('-104,-196! -60,-250 10,-262 104,-206! 112,-110 60,-16 0,0 -60,-16 -106,-100')); r('P', B('104,-206! 30,-190 -30,-120 -52,-14! 0,0 60,-16 112,-110'))
    ink(O('-58,-280 -20,-296 26,-284 40,-262'), 5)
    petal('G', -26, -16, -104, 200, 66, { bend: -24, m: .35, b: .6 }); petal('G', 30, -16, -72, 170, 62, { bend: 30, m: .35, b: .6 }); r('G', B('-50,-24 0,-40 50,-24 44,26 0,44 -44,26')) }), 4)
  bold(() => at('rose', 690, 610, [1, .95], -8, () => {
    const pet = (a, l, w, curls = [], c = 'R', c2 = 'P') => { const p = petal(c, 0, 0, a, l, w, { m: .62, b: .3, tip: 'o', q: 2.6, notch: -.05, ruf: .012, f: 5, n: 11 }); for (const [u, v, d] of curls) r(c2, CURL(p, u, v, d)) }
    pet(-100, 490, 580, [[.5, .74, 84]]); pet(188, 488, 580, [[.3, .5, 88]]); pet(-28, 484, 560, [[.5, .72, 92]]); pet(44, 496, 570, [[.27, .5, 84]]); pet(118, 506, 600, [[.5, .76, 92]])
    pet(-64, 350, 430, [[.28, .5, 66]]); pet(152, 352, 430, [[.5, .74, 70]], 'P', 'R'); pet(10, 348, 420, [[.5, .72, 62]], 'P', 'R'); pet(224, 346, 420, [[.28, .5, 62]]); pet(82, 366, 440, [[.3, .5, 70]])
    pet(-120, 242, 320, [], 'P'); pet(-20, 238, 310, [[.5, .74, 50]]); pet(170, 242, 310, [], 'P'); pet(80, 256, 330, [[.28, .5, 52]])
    each(3, i => at('heart', [0, 6, -4][i], [0, 8, 2][i], [1, .93], i * 47, () => { const Q = 150 - i * 35, wob = g => Q * (1 + .055 * Math.sin((g * 2 + i * 50) * D) + .04 * Math.sin((g * 3 + 40 + i * 80) * D)), a = 40 + i * 130, e = [], f = []; each(13, k => { const t = k / 12, g = a + t * 230; e.push(pol(0, 0, wob(g), g)); f.push(pol(0, 0, wob(g) - 38 * Math.sin(Math.PI * t) ** .6, g)) }); e[0].corner = e[12].corner = true; r(i % 2 ? 'P' : 'R', B(Array.from({ length: 24 }, (_, k) => pol(0, 0, wob(a + k * 15), a + k * 15)))); r(i % 2 ? 'R' : 'P', B([...e, ...f.slice(1, -1).reverse()])) })); ink(O('44,14 30,-34 -14,-44 -44,-8 -28,34 10,38 22,8 0,-14 -18,4 -4,14'), 6) }), 6)
}),
scene('tuliptrio', 'Three Tulips', () => {
  bg('M'); pen(5, () => { r('S', E(740, 610, 800)); r('Y', E(770, 620, 398)); within(E(740, 610, 800), () => at('ray', 0, 0, 1, 0, () => each(9, i => r('K', SEC(770, 620, 398, 1300, i * 40 - 80, i * 40 - 60))))); ink(E(740, 610, 800), 5); land('L', '-10,1240 400,1200 900,1188 1250,1145 1510,1110') })
  bold(() => { blade(645, 1560, -95, 640, 190, { bend: 22, c: 'M' }); gone() }, 3)
  // the middle one stands open, turned a little: three petals behind whose inner sides we see, and three of the cup in front of them
  bold(() => { stm('770,1540 790,1200 770,690', 21, 19); const o = { b: .4, q: 1.8, n: 8 }
    r('O', B('560,640 484,500 470,350 500,226 566,164! 654,190 724,300 740,460 720,640')); r('O', B('980,640 1062,500 1080,356 1052,236 992,172! 900,196 826,300 806,460 830,640')); r('P', B('640,640 616,470 640,290 706,164 790,98! 876,158 938,290 952,470 920,640')); for (const t of ['536,250 520,330 524,410', '1018,258 1036,340 1030,420', '786,150 782,230']) ink(O(t), 4)
    // Over the front petal one sees the head of the pistil and the slim stamens around it.
    gone(); for (const [x, y, t, way] of [[668, 366, -16, '680,404 704,480 744,620'], [716, 270, -8, '722,310 740,420 764,620'], [844, 266, 8, '838,306 820,420 792,620'], [894, 360, 16, '882,398 858,480 812,620']]) { ink(O(way), 8); r('Y', E(x, y, 18, 42, t)) }
    r('G', B('760,660! 762,500 758,420! 738,426 722,410 728,388 752,384! 756,360 780,350 804,360 808,384! 832,388 838,410 822,426 802,420! 798,500 800,660!'))
    // The side petals: broad, pointed, their tips curling outwards.
    r('R', B('770,744! 900,740 1020,684 1098,584 1128,466 1116,360 1074,292! 984,330 908,412 856,520 820,660!')); for (const t of ['930,690 1030,600 1074,480 1070,390', '900,610 960,520 1016,420']) ink(O(t), 4)
    r('R', B('770,744! 640,740 524,682 446,584 414,466 424,362 464,296! 556,332 632,412 684,520 720,660!')); for (const t of ['612,690 514,604 468,484 470,394', '642,610 582,520 522,424']) ink(O(t), 4)
    at('frontpetal', 0, 0, 1, 0, () => { r('O', B('756,440! 824,486 886,566 902,640 874,704 824,738 770,750 708,738 648,702 616,636 630,560 690,486')); for (const t of ['756,520 764,706', '690,548 664,620 694,700', '820,548 850,620 824,700']) ink(O(t), 4) }) }, 6)
  // closed, its front petal whole
  bold(() => { stm('590,1540 490,1270 338,1030', 19, 16); at('closed', 338, 1036, .96, -12, () => {
    petal('R', -14, -10, -96, 430, 150, { m: .5, b: .5 }); petal('R', 30, -10, -80, 430, 160, { m: .5, b: .5 }); const a = petal('L', -2, 14, -112, 450, 240, { bend: 62, m: .45, b: .1 }), b = petal('L', 2, 14, -68, 440, 230, { bend: -62, m: .45, b: .1 }); fan(a, [-.6, -.2, .2], .2, .8); fan(b, [-.2, .2, .6], .2, .8)
    const c = petal('P', 0, 24, -90, 402, 250, { m: .45, b: .06, q: 1.7 }); gone(); fan(c, [-.55, -.2, .2, .55], .16, .8) }) }, 6)
  // nodding on a bent neck
  bold(() => { stm('880,1540 896,1180 980,860 1120,800 1192,930', 19, 17); at('nod', 1196, 906, .94, 172, () => { const o = { m: .5, b: .28, q: 1.8 }
    gone(); gone(); const a = petal('O', -2, 12, -114, 398, 220, { ...o, b: .1, bend: 60 }), b = petal('O', 2, 12, -66, 398, 220, { ...o, b: .1, bend: -60 }); fan(a, [-.6, -.25, .1], .18, .82); fan(b, [-.1, .25, .6], .18, .82)
    const c = petal('Y', 0, 22, -90, 376, 230, { ...o, m: .46, q: 1.7, b: .06 }); fan(c, [-.55, -.2, .2, .55], .15, .84) }) }, 6)
  // the leaves clasp the feet of the stems
  bold(() => at('behindleaf', 0, 0, 1, 0, () => blade(930, 1690, -36, 640, 180, { bend: 26, m: .5, q: 1.5, c: 'M', vs: [-.4, 0, .4] })), 4)
  bold(() => { blade(400, 1600, -106, 480, 220, { bend: -14, m: .46, q: 1.45, vs: [-.4, 0, .4] }); blade(930, 1660, -80, 400, 200, { bend: 16, m: .46, q: 1.45, vs: [-.4, 0, .4] }); blade(735, 1600, -92, 500, 240, { bend: 10, m: .46, q: 1.45, vs: [-.45, 0, .45] }) }, 4)
}),
scene('poppyfield', 'Poppy Field', () => {
  bg('K'); pen(4, () => { r('Y', E(1150, 262, 132)); r('S', puffA(640, 170, 1.08)); r('S', puffA(1430, 126, .74, -1)); land('L', '-10,430 260,330 520,400 800,300 1110,366 1510,300'); land('M', '-10,520 300,470 760,520 1200,440 1510,500')
    at('farm', 610, 520, .62, 0, () => { r('S', P('-110,0 -110,-110 80,-110 80,0')); r('S', P('80,0 80,-110 130,-190 180,-110 180,0')); r('O', P('-130,-104 -90,-210 130,-210 80,-104')); r('B', Q(-40, -70, 50, 70)); r('O', P('130,-214 60,-100 84,-90 130,-166 176,-90 200,-100')) })
    each(5, i => r('G', B([[400 + i * 34 + (i > 2 ? 250 : 0), 530], [386 + i * 34 + (i > 2 ? 250 : 0), 470], [400 + i * 34 + (i > 2 ? 250 : 0), 370 + i * 23 % 50], [424 + i * 34 + (i > 2 ? 250 : 0), 470], [410 + i * 34 + (i > 2 ? 250 : 0), 530]])))
    land('Y', '-10,570 400,540 900,570 1510,530'); land('G', '-10,640 400,612 900,640 1510,600'); land('M', '-10,790 500,740 1000,790 1510,730') })
  // The poppies of the field: far away clumps that run together, nearer ones bowls seen from above, cups from the side, full faces.
  const heart = B('-13,-1! -11,-12 0,-17 11,-12 13,-1! 0,-5')
  const bowl = '-46,-6 -40,-30 -18,-41 0,-34! 18,-42 40,-30 47,-4 32,22 10,32 0,27! -12,32 -34,20', cup = '0,33! -28,26 -45,2 -42,-20 -26,-30 -14,-21! 0,-38 16,-22! 30,-32 44,-18 45,4 28,25', open = '4,-42 28,-42 45,-18 42,2! 50,20 32,40 6,38! -14,48 -40,34 -45,8! -52,-14 -36,-38 -10,-36!'
  const small = (x, y, k, a, v, c = 'R') => at(k < 1 ? 'afar' : 'near', x, y, k, a, () => { r(c, B([bowl, cup, open][v]), k < 1 ? 4 : 6); if (k < 1) { ink(v ? O('-14,-21 -19,-8 -15,8') : O('-28,-4 -14,3 0,-2 14,4 28,-3'), 4); return }
    if (v === 0) { ink(O('-46,-6 -26,5 0,-2 24,6 47,-4'), 4); ink(heart, 2, true); ink(O('-22,10 -18,18 -10,24'), 4); ink(O('24,11 18,19 12,24'), 4) }
    if (v === 1) { ink(O('-14,-21 -21,-8 -19,6'), 4); ink(O('16,-22 23,-8 20,6'), 4); if (k > .8) ink(O('-6,29 -8,20 -4,10'), 4) }
    if (v === 2) { ink(O('42,2 28,-4 14,-2'), 4); ink(O('6,38 6,24 2,14'), 4); ink(O('-45,8 -30,2 -14,2'), 4); ink(O('-10,-36 -8,-24 -2,-14'), 4); dot(0, 0, 11) } })
  const stalk = (x, y, h, d = 6, w = 5) => ink(O([[x, y], [x + d, y + h * .55], [x + d * .3, y + h]]), w)
  const grass = (x, y, h) => { for (const [u, l, t] of [[-.62, .6, -.3], [-.3, 1, -.16], [.34, .85, .2], [.66, .5, .34]]) ink(O([[x + u * h, y], [x + (u + t * .3) * h, y - h * l * .55], [x + (u + t) * h, y - h * l]]), 4) }
  for (const [x, y, k, v] of [[160, 650, .66, 1], [72, 680, .84, 0], [336, 648, .66, 0], [232, 698, .9, 1], [590, 654, .7, 1], [512, 682, .84, 0]]) { ink(L([[x, y + 20 * k], [x + 3, y + 90 * k]]), 5); small(x, y, k, v ? -6 : 6, v) }
  stalk(62, 850, 150, 6, 7); small(62, 830, 1.05, -6, 0); grass(66, 1006, 62)
  stalk(1440, 910, 130, 8, 7); small(1438, 882, 1.05, -6, 2); grass(1440, 1064, 56)
  grass(1270, 1330, 62)
  grass(712, 900, 50)
  const crease = (p, n = 7, u0 = .42) => fan(p, Array.from({ length: n }, (_, i) => -.72 + 1.44 * i / (n - 1)), u0, .93)
  const o = { m: .62, b: .2, tip: 'o', q: 2.3, ruf: .03, f: 10, n: 12 }
  const face = (x, y, k, a, c, c2) => at('poppy', x, y, k, a, () => { for (const [t, l, w, C] of [[-86, 215, 350, c2], [178, 205, 300, c], [4, 210, 310, c], [92, 200, 330, c2]]) { const p = petal(C, 0, 0, t, l, w, o); crease(p) }
    r('L', B(Array.from({ length: 34 }, (_, i) => pol(0, 0, [122, 104, 116, 100, 126, 106][i % 6], i * 360 / 34))))
    each(26, i => { const h = i * 360 / 26 + 4, q = [86, 74][i % 2]; ink(L([pol(0, 0, 56, h), pol(0, 0, q, h)]), 3); dot(...pol(0, 0, q, h), 5.5) })
    r('G', B(Array.from({ length: 20 }, (_, i) => pol(0, 0, i % 2 ? 54 : 63, i * 18)))); each(10, i => ink(L([pol(0, 0, 14, i * 36), pol(0, 0, 50, i * 36)]), 4)); dot(0, 0, 6) })
  // Seen from the side: a bowl of two broad petals, the left one over the right, the two back ones standing behind the rim.
  const cupped = (x, y, k, a) => at('cup', x, y, k, a, () => {
    r('R', B('20,-150! 24,-292 58,-304 88,-292 120,-300 150,-276 178,-272 188,-236 170,-190 130,-120!')); ink(O('70,-240 72,-262 70,-280'), 4); ink(O('112,-238 118,-258 118,-276'), 4); ink(O('148,-232 154,-246 156,-256'), 4)
    r('R', B('-130,-120! -180,-190 -192,-240 -174,-274 -140,-280 -112,-304 -76,-300 -40,-320 -4,-306 30,-312 62,-284 70,-230 40,-150!')); each(5, i => ink(O([[-130 + i * 40, -244], [-134 + i * 40, -262], [-132 + i * 38, -280 + (i % 2) * 8]]), 4))
    r('O', B('0,4! 64,-4 130,-44 176,-112 194,-184 200,-214! 178,-232 150,-220 122,-238 92,-226 62,-244 30,-232! -10,-120')); for (const [u, l] of [[.36, .3], [.56, .22], [.76, .32], [.94, .24]]) ink(O([[188 * u, -206 - 6 * u], [178 * u, -206 + 190 * l], [150 * u, -206 + 330 * l]]), 4)
    r('O', B('0,4! -66,-4 -132,-42 -180,-108 -200,-182 -206,-216! -184,-236 -152,-222 -120,-242 -86,-226 -52,-244 -18,-228 14,-240 50,-222! 66,-150 50,-64 0,4!')); for (const [u, l] of [[-.92, .22], [-.7, .32], [-.46, .24], [-.2, .34], [.06, .24]]) ink(O([[196 * u, -200], [182 * u, -200 + 190 * l], [148 * u, -200 + 330 * l]]), 4)
    ink(O('-60,-24 -40,-60 -30,-92'), 4); ink(O('6,-22 10,-60 6,-100'), 4) })
  // Seen from above and a little aside: the back petals stand up around the seed head and its stamens, the one in front droops over.
  const bowlA = (x, y) => at('bowl', x, y, 1.24, 5, () => {
    const u = { m: .6, b: .34, tip: 'o', q: 2.3, ruf: .032, f: 9, n: 12 }
    crease(petal('O', 0, -10, -92, 236, 370, u), 6, .5); crease(petal('R', -20, 0, -166, 268, 250, { ...u, bend: 44 }), 5, .5); crease(petal('R', 20, 0, -14, 268, 250, { ...u, bend: -44 }), 5, .5)
    crease(petal('O', 6, 14, 96, 226, 326, { ...u, m: .5, b: .42, bend: -16 }), 7, .5)
    r('L', B(Array.from({ length: 24 }, (_, i) => pol(0, 0, 1, i * 15)).map(([a, b], i) => [a * (i % 2 ? 116 : 104), b * (i % 2 ? 74 : 65)])))
    each(18, i => { const [a, b] = pol(0, 0, 1, i * 20 + 6), z = i % 2 ? .84 : .72; if (b > -.9) { loose(L([[a * 58, b * 32 - 6], [a * 98 * z, b * 60 * z]]), 3); dot(a * 98 * z, b * 60 * z, 6) } })
    r('M', B('-50,-34! -44,10 -20,30 20,30 44,10 50,-34!')); r('G', B(Array.from({ length: 16 }, (_, i) => pol(0, 0, 1, i * 22.5)).map(([a, b], i) => [a * (i % 2 ? 62 : 70), -42 + b * (i % 2 ? 31 : 37)]))); each(8, i => { const [a, b] = pol(0, 0, 1, i * 45); ink(L([[a * 34, -42 + b * 17], [a * 50, -42 + b * 25]]), 3) }) })
  const bud = (x, y, k, a) => at('bud', x, y, k, a, () => { r('G', B('0,-84! 50,-50 54,20 0,84 -54,20 -50,-50')); r('R', B('6,-10! 26,20 20,60 0,82! -10,40')); ticks('-46,-40 -52,10 -34,58', 5, 20, 80, 3); ticks('46,-40 52,10 40,48', 5, 20, -100, 3) })
  // A ripe capsule: a round body, on it the flat crown with its rays.
  const pod = (x, y, k, a) => at('pod', x, y, k, a, () => { r('G', B('-14,84! -22,64 -60,30 -66,-16 -44,-54! 44,-54! 66,-16 60,30 22,64 14,84!')); ink(O('-20,-40 -30,4 -12,54'), 4); ink(O('20,-40 30,4 12,54'), 4); r('M', B(Array.from({ length: 20 }, (_, i) => pol(0, 0, 1, i * 18)).map(([u, v], i) => [u * (i % 2 ? 70 : 80), -64 + v * (i % 2 ? 29 : 34)]))); each(10, i => { const [u, v] = pol(0, 0, 1, i * 36); ink(L([[u * 44, -64 + v * 17], [u * 66, -64 + v * 26]]), 3) }) })
  const S = (t, n) => { stm(t, 18, 16); each(n, i => { for (const s of [-1, 1]) { const { p, t: v } = along(t, (i + .6) / (n + .4)); ink(L([[p[0] - v[1] * 17 * s, p[1] + v[0] * 17 * s], [p[0] - v[1] * 38 * s, p[1] + v[0] * 38 * s]]), 3) } }) }
  // Poppy leaves: deeply cut, on the stems near the ground.
  const cut = (x, y, a, l, w, c, bend) => { const p = petal(c, x, y, a, l, w, { m: .45, b: .3, tip: 'v', q: 1.5, bend, saw: 5, tooth: [1.12, .5] }); vein(VEIN(p, 0, .02, .94), 5); each(4, i => { const u = .06 + .94 * (i + .8) / 5; for (const s of [-1, 1]) vein(O([p.at(u - .1, 0), p.at(u - .05, s * .45), p.at(u, s * .8)]), 4) }) }
  bold(() => { cut(470, 1530, -158, 420, 230, 'G', 24); cut(1010, 1580, -44, 440, 230, 'G', -24); S('862,1560 856,1200 850,760 850,560', 8); S('1420,1560 1408,1300 1420,1110 1350,975 1256,1010', 7) }, 4)
  bold(() => { bud(1250, 1090, 1.3, 8); pod(846, 500, 1.4, -4) }, 4)
  bold(() => { S('1000,1560 1070,1200 1112,806', 7); bowlA(1098, 716) }, 6)
  bold(() => { S('480,1560 470,1400 450,1250', 3); face(430, 1050, 1.52, -8, 'R', 'O') }, 6)
  bold(() => { S('868,1570 866,1480 846,1370', 0); r('G', B('806,1392! 816,1366 846,1356 880,1362 890,1384! 880,1416 868,1426! 838,1428! 818,1414')); cupped(844, 1388, 1.1, -6) }, 6)
}),
scene('irises', 'Bearded Irises', () => {
  bg('K'); pen(5, () => { at('farhill', 0, 0, 1, 0, () => { land('P', '-10,1150 260,1080 560,1150 900,1100 1240,1160 1510,1090'); land('Y', '-10,1270 300,1210 760,1262 1180,1204 1510,1250') }); land('S', '-10,1380 420,1330 980,1372 1510,1326') })
  // a fan of leaves grows out of the ground behind the foot of each stem
  const sword = (x, a, l, w, c, bend, vs = [-.3, .3]) => at('sword', 0, 0, 1, 0, () => blade(x, 1540, a, l, w, { bend, c, vs, b: .6 }))
  bold(() => { blade(150, 1570, -94, 910, 150, { bend: 6, vs: [-.3, .3] }); blade(1390, 1580, -82, 700, 104, { bend: 26, c: 'M', vs: [.05] })
    sword(262, -80, 380, 92, 'M', 44, [.05]); sword(40, -96, 300, 104, 'M', -30); sword(520, -116, 690, 96, 'M', -26, [.05]); sword(1230, -70, 520, 116, 'G', 40); sword(1010, -104, 470, 92, 'G', -34, [.05]) }, 3)
  const iris = (x, y, k, a, c, c2, b1, front, back, arm, name = 'iris', crest = 'crest') => at(name, x, y, k, a, () => {
    petal(back, 0, -10, -90 + front, 430, 330, { m: .55, b: .3, tip: 'o', ruf: .035, f: 8, n: 10 })
    const lp = petal(c2, -30, 10, 154, 440, 270, { bend: -88, m: .62, b: .3, tip: 'o', q: 2.4, ruf: .035, f: 8, n: 11 }), rp = petal(c2, 30, 10, 26, 440, 270, { bend: 88, m: .62, b: .3, tip: 'o', q: 2.4, ruf: .035, f: 8, n: 11 })
    r('Y', B('-60,10 -30,-40 30,-40 60,10 40,60 -40,60')); fan(lp, [-.62, -.3, .3, .62], .42, .9); fan(rp, [-.62, -.3, .3, .62], .42, .9)
    const ls = petal(c, -16, -34, -100 + front, 420, 290, { bend: 64, m: .54, b: .16, tip: 'o', ruf: .035, f: 8, n: 10 }), rs = petal(c, 16, -34, -80 + front, 410, 290, { bend: -64, m: .54, b: .16, tip: 'o', ruf: .035, f: 8, n: 10 })
    fan(ls, [-.5, -.1, .35], .2, .8); fan(rs, [-.35, .1, .5], .2, .8)
    for (const [p, s] of [[lp, 1], [rp, -1]]) r(b1, pt(...p.at(.1, 0), s > 0 ? 186 : -6, 190, 62, { bend: s > 0 ? -36 : 36, m: .7, b: .2, tip: 'o', ruf: .06, f: 12, n: 10 }).sh)
    const m = petal(c2, 0, 10, 90 + front * .6, 460, 330, { m: .64, b: .3, tip: 'o', q: 2.4, ruf: .035, f: 8, n: 11 }); fan(m, [-.66, -.36, .36, .66], .3, .9); r(b1, pt(...m.at(.1, 0), 90 + front * .6, 230, 78, { m: .7, b: .2, tip: 'o', ruf: .06, f: 13, n: 11 }).sh)
    for (const s of [-1, 1]) fan(petal(arm, 0, -14, s > 0 ? 2 : 178, 168, 82, { bend: s * 44, m: .5, b: .5, tip: 's' }), [0], .25, .7)
    at(crest, 0, 0, 1, 0, () => fan(petal(arm, 0, -34, 90 + front * .4, 176, 104, { m: .5, b: .5, tip: 'o', q: 2, notch: .14 }), [0], .2, .7)) })
  bold(() => { stm('1120,1560 1092,1200 1122,730', 22, 19) }, 4)
  // The smaller flower turns to the right; all its petals and arms spring from one point on the stem.
  at('iris', 0, 0, 1, 0, () => {}); at('crest', 0, 0, 1, 0, () => {})
  bold(() => iris(1128, 572, .78, 8, 'P', 'L', 'O', 14, 'U', 'Y', 'smalliris', 'smallcrest'), 5)
  bold(() => { stm('846,1570 836,1380 800,1160', 19, 17); stm('620,1560 640,1200 540,760', 26, 20)
    at('bud', 792, 1170, .96, 8, () => { petal('U', 20, -60, -84, 260, 110, { m: .4, b: .5, bend: 20 }); const p = petal('P', -8, -50, -94, 300, 120, { m: .4, b: .5, bend: -16 }); fan(p, [0], .3, .8); petal('M', 24, 26, -74, 240, 96, { b: .5, bend: -26 }); petal('M', -12, 30, -102, 220, 106, { b: .5, bend: 30 }) }) }, 4)
  bold(() => iris(520, 520, 1.08, -5, 'L', 'U', 'O', -4, 'P', 'P'), 6)
  bold(() => { blade(540, 1580, -98, 400, 104, { bend: -50, vs: [.05] }); blade(1060, 1580, -86, 300, 128, { bend: 20, c: 'M', vs: [-.35, .3] }); blade(1160, 1580, -72, 420, 100, { bend: 56, vs: [.05] })
    sword(690, -84, 330, 120, 'G', 40); sword(618, -98, 240, 108, 'M', -12) }, 4)
}),
scene('stargazer', 'Stargazer Lilies', () => {
  bg('K')
  pen(4, () => { r('Y', E(262, 300, 150)); r('L', B('-20,1000! -20,800 60,740 150,760 220,700 330,720 400,780 480,740 580,770 640,830 760,800 900,830 1000,760 1100,740 1190,780 1280,730 1400,760 1520,840! 1520,1000!')); land('M', '-10,960 380,910 800,950 1200,900 1510,940'); land('Y', '-10,1290 420,1250 900,1300 1510,1240') })
  const leafy = (x, y, a, l, w, bend, c) => blade(x, y, a, l, w, { c, bend, m: .42, b: .16, q: 1.4, vs: [-.45, 0, .45] })
  bold(() => { leafy(1200, 1390, 172, 500, 150, 34, 'M'); leafy(1210, 1420, -14, 420, 160, 40, 'G'); leafy(1200, 1010, 12, 420, 150, 36, 'G') }, 3)
  pen(4, () => { r('S', puffA(640, 110, .62)); r('S', puffA(120, 418, .62)); r('S', puffA(1440, 96, .56, -1)) })
  // One stem, forking twice: to the open flower, to the bud, and on to the flower that is just opening.
  bold(() => { stm('1216,1150 1166,1020 1060,930 860,900', 16, 16); stm('1206,860 1240,760 1312,690 1358,610', 15, 14); stm('1240,1560 1220,1240 1212,900 1176,680 1112,520', 24, 17) }, 3)
  // Leaves of the plants next to it, in the corner.
  bold(() => { leafy(-40, 1500, -52, 330, 130, 30, 'M'); leafy(60, 1560, -30, 520, 150, 44, 'G') }, 3)
  bold(() => at('bud', 1350, 622, .92, 12, () => { r('M', B('-20,8! -46,-50 -66,-160 -48,-280 0,-366! 48,-280 66,-160 46,-50 20,8!')); r('P', B('-20,8! -46,-50 -66,-160 -48,-280 0,-366! -20,-260 -22,-150 -8,8!')); r('P', B('8,8! 26,-60 34,-150 26,-260 0,-366! 48,-280 66,-160 46,-50 20,8!')) }), 5)
  // Half open, from the side: the tips part, the tube is still closed.
  bold(() => at('half', 1112, 540, 1.06, -12, () => { r('P', B('-20,-120! -96,-260 -104,-330 -72,-402! -20,-340 20,-200!')); r('P', B('20,-120! 84,-260 74,-396! -10,-330 -20,-200!'))
    r('S', B('-16,6! -62,-50 -84,-150 -112,-250 -196,-338! -96,-338 -28,-270 0,-150 0,0!')); r('S', B('16,6! 62,-50 84,-150 112,-250 200,-330! 96,-336 28,-270 0,-150 0,0!')); r('P', B('0,12! -50,-20 -74,-130 -56,-250 0,-352! 56,-250 74,-130 50,-20'))
    ink(O('0,-20 -5,-150 0,-310'), 5); for (const s of [-1, 1]) { ink(O([[s * 26, -40], [s * 40, -140], [s * 28, -240]]), 4); ink(O([[s * 72, -270], [s * 104, -300], [s * 146, -318]]), 4) } }), 5)
  // The open flower, full face: three narrow petals below, three broad ones above them; a filament along the middle of each.
  at('lily', 580, 890, 1, 0, () => { const o = { m: .48, b: .2, q: 1.55, ruf: .022, f: 7, n: 11 }, all = []
    bold(() => { for (const [a, l, w, bend, broad] of [[-88, 580, 250, 8, 0], [148, 560, 250, 10, 0], [32, 560, 250, -10, 0], [-150, 570, 350, 10, 1], [-28, 556, 350, -10, 1], [91, 545, 350, 6, 1]]) { const p = petal(broad ? 'S' : 'P', 0, 0, a, l, w, { ...o, bend }); all.push([p, broad])
      const q = broad ? pt(0, 0, a, l * .86, w * .52, { m: .5, b: .2, q: 1.6, bend: bend * .86 }) : p; if (broad) r('P', q.sh)
      ink(VEIN(q, 0, .56, .92), 5); if (!broad) for (const v of [-.45, .45]) ink(VEIN(q, v, .62, .82), 4)
      for (const [u, v] of broad ? [[.27, .6], [.33, -.62], [.58, .5], [.6, -.6], [.66, .5], [.72, -.42]] : [[.52, .3], [.53, -.34], [.6, .62], [.61, -.62], [.7, .22], [.7, -.24]]) dot(...q.at(u, v), 8 - u * 3) } }, 6)
    all.forEach(([p], i) => { const l = i % 2 ? .43 : .4, way = [.05, .16, .28, l].map(u => p.at(u, 0)), [x, y] = way[3], t = Math.atan2(y - way[2][1], x - way[2][0]) / D + 90 + [10, -12, 8, -8, 12, -10][i]; at('filament', 0, 0, 1, 0, () => r('M', T(way, [15, 16, 15], 0, 1, false), 5)); r('O', E(x, y, 50, 19, t)); ink(E(x, y, 50, 19, t), 6) })
    // The pistil reaches out between the stamens, with a stigma of three lobes.
    bold(() => at('pistil', 0, 0, 1, 0, () => { r('G', T('14,-22 66,-90 120,-146 176,-190', [17, 16, 16], 0, 1, false), 5); r('L', B([0, 1, 2].flatMap(i => [pol(184, -198, 40, i * 120 - 40), pol(184, -198, 37, i * 120 - 10), pol(184, -198, 27, i * 120 + 20), pol(184, -198, 37, i * 120 + 50)]))); each(3, i => ink(L([[184, -198], pol(184, -198, 13, i * 120 + 20)]), 4)) }), 2)
    r('G', B([0, 1, 2].flatMap(i => [pol(0, 0, 54, i * 120 + 90), pol(0, 0, 49, i * 120 + 124), pol(0, 0, 38, i * 120 + 150), pol(0, 0, 49, i * 120 + 176)]))); each(3, i => ink(L([[0, 0], pol(0, 0, 18, i * 120 + 150)]), 4)) })
}),
scene('orchids', 'Orchid in a Pot', () => {
  bg('L')
  // A window, and hills beyond it.
  pen(5, () => { r('B', Q(110, 60, 1280, 1080)); const view = Q(160, 110, 1180, 980); within(view, () => { r('K', view); r('Y', E(396, 772, 120)); cloud(1130, 230, 1, 'S', 3); r('M', B('0,820! 200,740 420,800 640,700 860,790 1100,720 1400,800! 1400,1200! 0,1200!')); r('G', B('0,960! 260,900 600,950 900,880 1200,870 1400,840! 1400,1200! 0,1200!')) }); ink(view, 5); r('B', Q(728, 110, 44, 980)); r('B', Q(60, 1140, 1380, 60)); r('B', Q(-10, 1262, 1520, 260)); r('Y', B([[-20, 1262], [1520, 1262], [1520, 1455], ...Array.from({ length: 21 }, (_, i) => [1500 - i * 75, i % 2 ? 1455 : 1485]), [-20, 1455]].map((p, i) => Object.assign([p[0], p[1]], { corner: i < 3 || i > 23 || (i - 3) % 2 === 1 })))); r('S', B([[-20, 1420], [1520, 1420], [1520, 1455], ...Array.from({ length: 21 }, (_, i) => [1500 - i * 75, i % 2 ? 1455 : 1485]), [-20, 1455]].map((p, i) => Object.assign([p[0], p[1]], { corner: i < 3 || i > 23 || (i - 3) % 2 === 1 })))) });
  const bloom = (x, y, k, a) => at('orchid', x, y, k, a, () => {
    each(3, i => { const p = petal('P', 0, 0, [-90, 142, 38][i], 200, 118, { m: .55, b: .3, tip: 'o', q: 1.9, n: 6, bend: [0, -14, 14][i] }); fan(p, [-.35, 0, .35], .42, .88) })
    for (const s of [-1, 1]) { const p = petal('S', 0, 0, s > 0 ? -14 : 194, 232, 250, { m: .6, b: .12, tip: 'o', q: 2.4, ruf: .012, f: 6, n: 9, bend: s * -20 }); fan(p, [-.6, -.3, 0, .3, .6], .4, .88) }
    r('R', B('0,10 -40,-20 -76,4 -62,52 -20,60 20,60 62,52 76,4 40,-20')); r('R', B('-22,34! -44,86 -34,120! 0,164 34,120! 44,86 22,34!')); vein(O('0,70 0,130'), 5); at('column', 0, 0, 1, 0, () => { r('Y', B('0,-46 24,-32 28,-4 20,20 0,28 -20,20 -28,-4 -24,-32'))}) })
  // Turned to the left: the far petal and the far lobe of the lip are foreshortened.
  const side = (x, y, k, a) => at('halfturned', x, y, k, a, () => {
    for (const [t, l, w, b] of [[-84, 200, 112, 0], [126, 214, 112, -14], [58, 226, 116, 14]]) fan(petal('P', 0, 0, t, l, w, { m: .55, b: .3, tip: 'o', q: 1.9, n: 6, bend: b }), [-.35, 0, .35], .42, .88)
    fan(petal('S', 0, 0, 196, 156, 218, { m: .6, b: .14, tip: 'o', q: 2.4, n: 9, bend: 20 }), [-.55, -.15, .25, .6], .42, .86); fan(petal('S', 0, 0, -14, 244, 246, { m: .6, b: .12, tip: 'o', q: 2.4, ruf: .012, f: 6, n: 9, bend: -20 }), [-.6, -.3, 0, .3, .6], .4, .88)
    r('R', B('-8,10 -46,-22 -84,0 -76,50 -36,62 18,62 60,54 78,6 42,-20')); r('R', B('-34,36! -58,84 -50,116! -18,158 16,120! 30,86 14,36!')); vein(O('-14,72 -18,126'), 5); r('Y', B('-6,-46 18,-32 22,-4 14,20 -6,28 -26,20 -34,-4 -30,-32')) })
  const nod = (x, y, k, a, c) => at('bud', x, y, k, a, () => { r(c, B('0,-50! 46,-20 48,40 0,72 -48,40 -46,-20')); vein(O('0,-40 12,14 0,62'), 5) })
  // One arching spike carries everything; each flower and bud hangs from it on a stalk of its own.
  const spike = '990,1180 1064,960 1050,700 930,440 720,280 500,250 330,330 236,460'
  // Two books lie ready.
  at('books', 0, -6, 1, 0, () => {
  // Covers around a block of pages, the spine of the lower one at the left, of the upper one at the right.
  const lying = (c, x, y, w, h, side) => { const q = v => x + side * v, cover = [[24, 0, 1], [w, 0, 1], [w, 18, 1], [w - 14, 18, 1], [w - 14, h - 18, 1], [w, h - 18, 1], [w, h, 1], [24, h, 1], [4, h * .78], [0, h / 2], [4, h * .22]].map(([u, v, k]) => Object.assign([q(u), y + v], { corner: !!k }))
    r(c, B(cover)); at('pages', 0, 0, 1, 0, () => r('S', P([[q(46), y + 18], [q(w - 14), y + 18], [q(w - 14), y + h - 18], [q(46), y + h - 18]]))); for (const [v, a, b] of [[.41, 66, w - 60], [.59, 100, w - 34]]) ink(L([[q(a), y + h * v], [q(b), y + h * v]]), 4) }
  bold(() => { lying('R', 118, 1308, 420, 82, 1); lying('M', 496, 1226, 340, 82, -1) }, 4) })
  const peg = t => ink(O(t), 12)
  peg('1050,700 1110,690 1180,730'); peg('930,440 860,470 800,560'); peg('618,250 672,290 660,400'); peg('380,292 392,346 370,400');
  bold(() => stm(spike, 19, 13), 4)
  bold(() => { nod(236, 502, .96, 8, 'M'); nod(368, 446, 1.1, -6, 'P') }, 4)
  bold(() => side(570, 456, .78, -4), 5); bold(() => bloom(800, 627, .92, -8), 5); bold(() => bloom(1170, 790, 1.06, 8), 5)
  bold(() => { const o = { m: .5, b: .3, q: 1.7, tip: 'v', vs: [-.4, 0, .4], vw: 4 }; blade(930, 1190, -164, 330, 170, { ...o, bend: -44, c: 'M' }); blade(1020, 1195, -19, 460, 165, { ...o, bend: 44, c: 'M' }); blade(988, 1200, -130, 300, 150, { ...o, bend: -40 }); blade(1080, 1205, -4, 320, 150, { ...o, bend: 70 }) }, 5)
  bold(() => at('pot', 1000, 1160, .94, 0, () => { turned('K', '196,20! 216,100 184,180 128,236!'); each(3, i => { const x = -116 + i * 116, y = 124 + [6, 12, 6][i]; at('gem', 0, 0, 1, 0, () => r('Y', NG(x, y, 40, 4), 5)) }); ink(O('-209,62 0,80 209,62'), 5); ink(O('-186,180 0,196 186,180'), 5); r('K', RR(-222, -26, 444, 58, 24)) }), 6)
}),
scene('lotuspond', 'Lotus at Dawn', () => {
  bg('S'); pen(5, () => { each(9, i => r(i % 2 ? 'S' : 'O', SEC(750, 640, 0, 1400, 180 + i * 20, 200 + i * 20))); r('Y', SEC(750, 640, 0, 400, 180, 360)); r('K', Q(-10, 640, 1520, 870))
    r('L', B('-20,644! -20,560 120,520 260,560 420,600 520,644!')); r('L', B('1520,644! 1520,540 1380,510 1220,570 1090,600 1000,644!')) })
  each(9, i => { const x = [130, 1360, 330, 1190, 90, 1420, 420, 1050, 760][i], y = [720, 730, 780, 790, 900, 890, 690, 700, 1440][i], w = [100, 90, 70, 80, 60, 60, 60, 60, 110][i]; vein(O([[x - w, y], [x, y - 8], [x + w, y + 4]]), 5) })
  const pad = (x, y, q, a, c, k = .3) => at('pad', x, y, [1, k], 0, () => { r('M', SEC(0, 34 / k * .6, 0, q, a, a + 334)); r(c, SEC(0, 0, 0, q, a, a + 334)); each(8, i => vein(L([pol(0, 0, q * .2, a + 26 + i * 40), pol(0, 0, q * .82, a + 26 + i * 40)]), 4)) })
  bold(() => { pad(300, 1060, 330, 40, 'G'); pad(1240, 1040, 320, 110, 'G', .28); pad(780, 1190, 430, 283, 'G', .3) }, 3)
  bold(() => { stm('1310,1050 1296,800 1306,520', 17, 15); at('bud', 1308, 520, 1, 8, () => { petal('P', 26, 0, -78, 270, 130, { b: .4, bend: -24, m: .45 }); petal('P', -26, 0, -102, 270, 130, { b: .4, bend: 24, m: .45 }); const p = petal('R', 0, 10, -90, 290, 140, { b: .5, m: .42 }); fan(p, [-.3, .3], .15, .8) })
    stm('250,1080 270,900 220,690', 20, 19); at('pod', 218, 700, 1, -8, () => { r('G', B('-100,-60! -80,20 -20,70! 20,70! 80,20 100,-60!')); r('Y', E(0, -62, 102, 38)); each(5, i => dot([-60, -20, 26, 64, 4][i], [-62, -76, -72, -58, -48][i], 11, 7)) }) }, 4)
  bold(() => at('lotus', 750, 1130, 1, 0, () => {
    const o = { m: .52, b: .3, q: 1.9, n: 7 }, pet = (c, x, a, l, w, bend, y = 0, vs = [-.5, -.17, .17, .5]) => { const p = petal(c, x, y, a, l, w, { ...o, bend }); fan(p, vs, .3, .86); return p }
    pet('S', -60, -140, 560, 220, 30); pet('S', 60, -40, 560, 220, -30); pet('P', -40, -116, 650, 240, 20); pet('P', 40, -64, 650, 240, -20); vein(VEIN(pet('S', 0, -90, 690, 260, 0, 0, []), 0, .8, .94))
    // The heart: the seed pod with its flat top, single stamens in a ring around it.
    at('stamen', 0, 0, 1, 0, () => { for (const [x, y, t] of [[-76, -430, -30], [-44, -480, -15], [4, -498, 0], [52, -480, 15], [84, -430, 30]]) { ink(O([[6 + (x - 6) * .4, -330], [6 + (x - 6) * .8, y + 60], [x, y]]), 6); r('O', E(x, y, 16, 29, t)) } })
    r('G', B('-60,-374! -48,-300 -16,-220! 28,-220! 60,-300 72,-374!')); r('Y', E(6, -374, 66, 27)); for (const [x, y] of [[-30, -378], [6, -386], [42, -378], [6, -364]]) dot(x, y, 8, 5)
    pet('P', -90, -160, 600, 230, 44); pet('P', 90, -20, 600, 230, -44)
    pet('R', -70, -136, 470, 250, 56); pet('R', 70, -44, 470, 250, -56)
    pet('S', -8, 186, 450, 176, 34, 18, [-.2, .3]); pet('S', 8, -6, 450, 176, -34, 18, [-.3, .2])
    o.b = .06; pet('P', 0, -110, 420, 270, 34, 38); pet('P', 0, -68, 400, 250, -34, 38) }), 6)
  bold(() => { pad(300, 1440, 330, 250, 'G', .34); pad(1270, 1430, 350, 200, 'G', .34) }, 3)
}),
scene('peonies', 'Peony Vase', () => {
  bg('Y'); pen(4, () => { each(7, i => r('M', Q(60 + i * 215, -10, 90, 1060))); r('S', Q(-10, 1040, 1520, 60)) })
  pen(5, () => { r('O', Q(-10, 1190, 1520, 330)); r('K', B('-20,1230! 400,1212 1100,1212 1520,1230! 1520,1420! 1440,1470 1360,1420! 1270,1476 1180,1424! 1080,1480 980,1428! 870,1484 750,1430! 630,1484 520,1428! 420,1480 320,1424! 230,1476 140,1420! 60,1470 -20,1420!')); each(8, i => r('Y', E([60, 230, 420, 630, 870, 1080, 1270, 1440][i], 1424, 24, 20))) })
  const half = (x, y, a, l, w, bend, c = 'G') => lf(x, y, a, l, w, { c, bend, v: 4, m: .4 })
  bold(() => { half(560, 800, 168, 460, 170, 30); half(560, 860, 140, 380, 150, 30); half(940, 870, 40, 380, 150, -30); half(480, 440, -140, 330, 140, 20); half(980, 380, -30, 380, 150, 20); half(1010, 300, -74, 250, 120, 20)
    stm('700,900 420,560 310,270', 17, 16); stm('716,900 724,640 734,440', 19, 18); stm('820,900 1100,560 1222,340', 17, 16) }, 3)
  // The vase: a round belly, a band of blossoms, a foot.
  const body = B('-120,-460! -100,-420 -110,-390 -230,-290 -270,-170 -210,-60 -120,0! 120,0! 210,-60 270,-170 230,-290 110,-390 100,-420 120,-460!')
  bold(() => at('vase', 750, 1330, 1, 0, () => { r('Y', B('-130,-6! -140,30! 140,30! 130,-6!')); r('L', body); within(body, () => { belt('Y', 0, -392, 180, 46, 16); belt('Y', 0, -392, 180, 30, 10); belt('Y', 0, -84, 300, 120, 24)
    each(5, i => { const x = -212 + i * 106, y = -166 + [-8, 6, 12, 6, -8][i]; if (i % 2) { each(4, k => r('G', pt(x, y, 45 + k * 90, 58, 34, { b: .3 }).sh)) } else { each(6, k => r('P', E(...pol(x, y, 33, k * 60), 20))); r('Y', E(x, y, 18)) } }); each(9, gone) }); ink(body) }), 5)
  const o = { m: .64, b: .3, tip: 'o', q: 2.6, ruf: .045, f: 7, n: 9 }, open = (x, y, k, a, c, c2) => at('peony', x, y, [k, k * .92], a, () => {
    const ring = (n, l, w, t, y0) => each(n, i => { const g = t + i * 360 / n + (i % 2 ? 7 : -5), p = petal(i % 2 ? c2 : c, 0, y0, g, l * (i % 3 === 1 ? .94 : 1), w, o); fan(p, [-.45, 0, .45], .6, .88) })
    ring(7, 252, 250, -80, 0); ring(6, 188, 200, -56, -6); ring(5, 126, 142, -90, -10); each(3, i => petal(i % 2 ? c2 : c, 0, -12, -40 + i * 120, 72, 92, { ...o, ruf: .03, f: 5 })) ; r('Y', E(0, -12, 19)) })
  // The same flower from the side: rows of ruffled petals rise behind the wide guard petals.
  const cup = (x, y, k, a, c, c2) => at('cup', x, y, k, a, () => { r('G', E(0, 120, 84, 34)); each(2, i => petal('G', i ? 40 : -40, 96, i ? 20 : 160, 170, 70, { bend: i ? -60 : 60 }))
    each(2, i => { const p = petal(c, i ? 30 : -30, 80, i ? -8 : 188, 290, 210, { ...o, bend: i ? -30 : 30 }); fan(p, [-.4, 0, .4], .5, .88) })
    for (const [n, l, w, s, y0] of [[5, 330, 190, 30, 70], [4, 270, 180, 34, 76], [5, 205, 140, 28, 80], [3, 150, 130, 34, 86]]) each(n, i => { const t = i - (n - 1) / 2, p = petal((i + n) % 2 ? c2 : c, t * 26, y0, -90 + t * s, l * (1 - t * t * .03), w, { ...o, bend: t * -10 }); fan(p, [-.35, .1, .45], .66, .9) })
    const l = petal(c, -20, 100, -144, 270, 230, { ...o, bend: 60 }), g = petal(c, 20, 100, -36, 270, 230, { ...o, bend: -60 }), f = petal(c2, 0, 122, -88, 236, 290, { ...o, m: .6, b: .22 }); for (const p of [l, g, f]) fan(p, [-.5, -.17, .17, .5], .4, .85)
    at('calyx', 0, 0, 1, 0, () => { petal('G', -14, 134, -150, 118, 66, { b: .5, m: .4, bend: 40 }); petal('G', 14, 134, -30, 118, 66, { b: .5, m: .4, bend: -40 }); petal('G', 0, 138, -90, 96, 68, { b: .6, m: .35 }) }) })
  const ball = (x, y, k, a) => at('ball', x, y, k, a, () => { r('P', E(0, -70, 82, 86)); r('R', B('-20,-154! 40,-120 60,-60 30,6! -30,-40 -40,-110')); each(3, i => petal('G', -36 + i * 36, 18, -120 + i * 30, 110, 62, { b: .6, m: .3, bend: 20 - i * 20 })) })
  bold(() => { ball(300, 262, 1, -20); ball(1230, 340, 1.08, 20) }, 4)
  bold(() => cup(740, 350, .98, -6, 'P', 'S'), 5)
  bold(() => open(420, 640, 1.04, -10, 'R', 'P'), 5); bold(() => open(1076, 740, 1.1, 24, 'P', 'S'), 5); bold(() => open(738, 846, 1.02, 60, 'S', 'P'), 5)
  bold(() => { const p = petal('P', 250, 1330, -24, 190, 130, { ...o, ruf: .03, bend: 50 }); fan(p, [-.3, .2], .3, .85); const q = petal('R', 1050, 1318, 4, 180, 120, { ...o, ruf: .03, bend: -40 }); gone(); fan(q, [-.3, .2], .3, .85); const z = petal('P', 1306, 1300, 24, 130, 104, { ...o, ruf: .03, bend: 40 }); fan(z, [0], .3, .8) }, 3)
}),
scene('hibiscus', 'Hibiscus Splash', () => {
  bg('K')
  // Rain falls aslant behind the bloom.
  for (const [x, y, l] of [[108, 700, 100], [70, 800, 70], [1420, 420, 100], [1380, 540, 70], [560, 60, 80], [610, 40, 60], [1440, 1130, 90]]) ink(L([[x, y], [x - l * .3, y + l]]), 5)
  const L1 = (x, y, a, l, w, bend, c) => lf(x, y, a, l, w, { c, c2: c === 'G' ? 'M' : 'G', bend, saw: 8, v: 5 })
  const tips = []
  bold(() => { stm('1070,308 1020,236 936,176', 17, 16); stm('748,1342 802,1360 834,1404', 16, 16); stm('480,1140 300,1260 210,1330', 16, 15); stm('530,1220 740,1340 900,1310 1010,1262', 16, 15); stm('430,600 330,440 300,330', 17, 16); stm('980,420 1090,300 1130,230', 16, 15); stm('400,1560 520,1240 720,820', 28, 24)
    L1(944, 180, -160, 320, 186, 24, 'M'); L1(824, 1392, 38, 300, 180, -20, 'G'); tips.push(L1(330, 1236, 166, 262, 210, -30, 'M').tip); L1(985, 1262, 24, 420, 240, 26, 'G'); L1(1090, 290, -50, 420, 250, 30, 'G'); L1(420, 560, -164, 400, 240, 30, 'G'); tips.push(L1(1100, 900, 8, 318, 216, -26, 'M').tip) }, 5)
  // The bud: petals rolled round one another like an umbrella, held in a cup of five sepals, narrow bracts below it.
  bold(() => at('bud', 296, 330, 1.16, -14, () => { 
    r('R', B('-40,-20! -74,-90 -66,-168 -30,-226 16,-262! 50,-214 72,-150 70,-80 40,-20!')); r('P', B('-52,-30! -78,-96 -64,-176 -24,-226 16,-262! 26,-206 -4,-150 -30,-96 -30,-30!')); r('P', B('16,-262! 48,-222 62,-176 52,-124 18,-76 6,-20! -22,-20! -16,-90 22,-140 36,-196!')); vein(O('60,-140 56,-96 36,-50'), 4); vein(O('-52,-150 -56,-104 -46,-64'), 4)
    r('G', B('-40,34! -70,4 -76,-46 -66,-92! -48,-62 -38,-46! -26,-66 -6,-96! 14,-66 28,-46! 44,-62 64,-90! 76,-46 68,4 40,34! 0,46')); ink(O('-6,-78 -4,-30 0,20'), 4); ink(O('-60,-70 -52,-24 -26,16'), 4); ink(O('58,-70 50,-24 26,16'), 4) }), 5)
  bold(() => at('flower', 720, 730, 1.02, 0, () => {
    const o = { m: .66, b: .2, tip: 'o', q: 2.5, ruf: .026, f: 9, n: 12 }
    const eye = []
    each(5, i => { const a = [-150, -78, 66, 138, -6][i], l = [500, 510, 500, 490, 520][i], p = petal('R', 0, 0, a, l, 520, { ...o, bend: 24 }); eye.push([a, p])
      for (const v of [-.62, -.32, 0, .32, .62]) { if (i < 4 || v > -.2) vein(VEIN(p, v * .7, .36, .9 - v * v * .2, v), 5) } })
    // One dark throat, a star with a long point on every petal; the veins run out from under it.
    eye.sort((a, b) => a[0] - b[0]); r('P', B(eye.flatMap(([a, p]) => [Object.assign(pol(0, 0, 92, a - 36), { corner: true }), p.at(.3, -.17), Object.assign(p.at(.54, 0), { corner: true }), p.at(.3, .17)]))); eye.forEach(([, p]) => ink(VEIN(p, 0, .16, .42), 4))
    r('Y', T('0,0 110,-120 250,-190 376,-196', [30, 25, 20, 18]))
    each(10, i => { const u = .42 + i * .055, { p, t } = along('0,0 110,-120 250,-190 376,-196', u), s = i % 2 ? 1 : -1, e = [p[0] - t[1] * s * 54 + t[0] * 16, p[1] + t[0] * s * 54 + t[1] * 16]; ink(L([[p[0] - t[1] * s * 22, p[1] + t[0] * s * 22], e]), 5); dot(...e, 9) })
    each(4, i => { const e = pol(376, -196, 72, -82 + i * 50); ink(L([[384, -196], e]), 6); r('O', E(...e, 19)) }) }), 6)
  // Water: round beads of different size lie on petals and leaves; a hanging drop only where a leaf ends in a point.
  const bead = (x, y, q) => bold(() => at('bead', x, y, q / 40, 0, () => { r('S', E(0, 0, 41, 38)); ink(O('-24,-3 -20,-16 -7,-24'), 4); ink(O('-6,27 12,24 25,10'), 4) }), 1)
  const drop = (x, y, k, a = 0) => bold(() => at('drop', x, y, k, a, () => { r('S', B('0,0! 14,42 38,84 32,122 0,140 -32,122 -38,84 -14,42')); ink(O('-20,96 -14,116 0,124'), 4) }), 2)
  bead(480, 560, 46); bead(590, 368, 32); bead(960, 1006, 38); bead(612, 1046, 44); bead(520, 1128, 24); bead(1216, 170, 38); bead(1190, 1372, 32); bead(246, 1254, 24)
  for (const [x, y] of tips) drop(x, y + 4, .88)
}),
scene('daffodils', 'Daffodil Morning', () => {
  bg('P'); pen(4, () => { each(9, i => { const e = [180, 191, 198, 210, 230, 254, 290, 314, 338, 360]; r(i % 2 ? 'S' : 'P', SEC(1270, 800, 0, 1700, e[i], e[i + 1])) }); gone(); land('L', '-10,600 220,500 480,590 760,520 1000,610 1510,540'); land('P', '-10,720 400,660 900,720 1510,650'); land('M', '-10,860 500,800 1000,850 1510,800') })
  const bl = (x, a, l, w, bend, c) => blade(x, 1570, a, l, w, { c, bend, vs: [-.25, .3], b: .6 })
  bold(() => { bl(90, -86, 800, 96, 14, 'G'); bl(520, -96, 860, 96, -12, 'G'); bl(900, -84, 700, 96, 18, 'G'); bl(1306, -92, 430, 92, -10, 'G'); bl(1424, -88, 780, 96, 14, 'G') }, 3)
  const o = { m: .5, b: .22, q: 1.6, ruf: .012, f: 6, n: 8 }
  const face = (x, y, k, a, dx, dy, f, c, c2) => at('daffodil', x, y, k, a, () => {
    each(6, i => { const g = [30, 150, 270, 90, 210, 330][i], p = petal(c, 0, 0, g, 262, 176, { ...o, bend: i % 2 ? 12 : -10 }); fan(p, [-.3, .3], .42, .84); ink(VEIN(p, 0, .4, .94), 4) })
    const h = Math.hypot(dx, dy) || 1, t = Math.atan2(dy, dx), rim = (q, wave) => B(Array.from({ length: 36 }, (_, i) => { const g = i * 10 * D, z = q * (1 + wave * Math.sin(i * 1.75) + wave * .4 * Math.sin(i * .7)), u = z * f * Math.cos(g), v = z * Math.sin(g); return [dx + u * Math.cos(t) - v * Math.sin(t), dy + u * Math.sin(t) + v * Math.cos(t)] })), n = [-dy / h, dx / h]
    r(c2, B([[n[0] * 62, n[1] * 62], [dx + n[0] * 104, dy + n[1] * 104], [dx - n[0] * 104, dy - n[1] * 104], [-n[0] * 62, -n[1] * 62], [-dx / h * 40, -dy / h * 40]].map((p, i) => Object.assign(p, { corner: i === 1 || i === 2 }))))
    each(3, i => { const v = (i - 1) * 40; ink(L([[n[0] * v, n[1] * v], [dx * .5 + n[0] * v * 1.5, dy * .5 + n[1] * v * 1.5]]), 4) })
    r(c2, rim(126, .055)); r('R', rim(82, .03)); each(16, i => { const g = i * 22.5 * D, e = q => { const u = q * f * Math.cos(g), v = q * Math.sin(g); return [dx + u * Math.cos(t) - v * Math.sin(t), dy + u * Math.sin(t) + v * Math.cos(t)] }; ink(L([e(88), e(106)]), 4) })
    at('pistil', 0, 0, 1, 0, () => { const e = (q, g) => { const u = q * f * Math.cos(g), v = q * Math.sin(g); return [dx + u * Math.cos(t) - v * Math.sin(t), dy + u * Math.sin(t) + v * Math.cos(t)] }; each(6, i => { const g = (i * 60 + dx) * D; ink(L([e(24, g), e(52, g)]), 4); dot(...e(54, g), 11, 7, (g + t) / D + 90) }); r('Y', E(dx, dy, 21), 5) }) })
  const side = (x, y, k, a, c, c2) => at('side', x, y, k, a, () => { // looks to the left: petals behind, the tube, petals in front of its root
    r('G', B('60,-22! 120,-22 160,-34 196,0 160,34 120,22 60,22!')); const v = (p, w = [-.3, .3]) => { fan(p, w, .42, .84); vein(VEIN(p, 0, .4, .92), 4) }
    v(petal(c, 40, 0, -64, 260, 150, { ...o, bend: 18 })); v(petal(c, 40, 0, 64, 260, 150, { ...o, bend: -18 })); v(petal(c, 24, -6, -128, 220, 150, { ...o, bend: 30 }), []); v(petal(c, 24, 6, 128, 220, 150, { ...o, bend: -30 }), [])
    r(c2, B('46,-44! -40,-56 -120,-70 -180,-104 -232,-140! -232,140! -180,104 -120,70 -40,56 46,44!')); ink(O('0,-26 -90,-34 -176,-62'), 4); ink(O('0,2 -90,2 -176,2'), 4); ink(O('0,30 -90,38 -176,66'), 4)
    r(c2, B(Array.from({ length: 30 }, (_, i) => { const g = i * 12 * D, z = 1 + .07 * Math.sin(i * 2.1) + .03 * Math.sin(i * .9); return [-236 + 54 * z * Math.cos(g), 150 * z * Math.sin(g)] }))); r('R', E(-240, 0, 27, 96))
    v(petal(c, 60, 0, -98, 262, 160, { ...o, bend: 22 })); v(petal(c, 60, 0, 98, 262, 160, { ...o, bend: -22 })) })
  bold(() => { stm('1200,1560 1256,1100 1318,740 1362,500 1336,384 1262,362', 19, 17); stm('760,1560 740,1200 660,980', 19, 18); stm('330,1560 350,1000 380,560', 20, 17); stm('180,1560 170,1300 200,1180', 18, 17); stm('1080,1560 1100,1350 1120,1200', 18, 17) }, 3)
  // The papery sheath in which the bud was, on the bend of the stem.
  bold(() => { r('B', B('1378,476! 1420,420 1446,330 1440,236! 1396,290 1352,330 1326,366! 1352,410')); vein(O('1376,430 1400,360 1420,290'), 4) }, 4)
  bold(() => side(1080, 390, 1, -8, 'Y', 'O'), 5)
  bold(() => face(390, 440, 1.24, 6, 44, 34, .86, 'Y', 'O'), 5)
  bold(() => face(1130, 1130, 1.12, -14, -70, 26, .72, 'S', 'O'), 5)
  bold(() => face(660, 960, 1.05, 22, 6, 70, .74, 'Y', 'O'), 5)
  bold(() => { at('bud', 206, 1170, 1, -12, () => { r('B', B('-34,30! -60,-60 -20,-120! 30,-80 40,30!')); petal('Y', 0, 0, -96, 250, 104, { m: .5, b: .4, bend: -16 }); petal('Y', 14, 0, -82, 240, 80, { m: .5, b: .4, bend: 12 }); r('B', B('-36,36! -46,-20 -6,-70! 34,-20 34,36!')) }) }, 4)
  bold(() => { bl(330, -80, 330, 86, 20, 'G'); bl(860, -100, 300, 86, -20, 'G') }, 3)
}),
scene('lavenderbunch', 'Lavender Bundle', () => {
  const C = p => Object.assign(p, { corner: true }), X = 750, Y = 1110
  bg('S'); pen(4, () => { each(5, i => r(i % 2 ? 'Y' : 'S', Q(-10, i * 300, 1520, 300))); for (const [x, y] of [[40, 40], [1460, 40], [40, 560], [1460, 560], [40, 940], [1460, 1160], [40, 1460], [1460, 1460]]) dot(x, y, 7)
    // Two knots: rings of the wood, and the long lines of the grain that part before them and close behind.
    for (const [x, y, s] of [[170, 1056, 1], [1326, 1348, -1]]) { for (const q of [50, 32, 15]) { const ring = B(Array.from({ length: 9 }, (_, i) => { const [u, v] = pol(0, 0, 1, i * 40); return [x - q * .18 * s + u * q * (1.12 + .06 * (i % 3)), y + q * .08 + v * q * (.94 - .05 * (i % 2))] })); if (q === 50) at('knot', 0, 0, 1, 0, () => r('B', ring)); else if (q === 15) ink(E(x + 3, y + 2, 9, 7), 2, true) }
      for (const h of [-1, 1]) for (const [d, l] of [[70, 250], [100, 330]]) vein(O([[x - l, y + h * (d - 46)], [x - 130, y + h * (d - 34)], [x - 60, y + h * (d - 6)], [x, y + h * d], [x + 60, y + h * (d - 6)], [x + 130, y + h * (d - 34)], [x + l, y + h * (d - 48)]]), 4) } })
  // A whorl: a small cushion of tiny buds around the stem, one outline for all of them.
  const whorl = (c, w, h, as) => { const e = (a, q) => { const [u, v] = pol(0, 0, 1, a - 90); return [u * w * q, v * h * q + h * .1] }, st = (as.at(-1) - as[0]) / (as.length - 1), out = [C([-6, h * .62]), [-w * .55, h * .5]]
    as.forEach((a, i) => { out.push(e(a - st * .3, .94), e(a, 1.06), e(a + st * .3, .94)); if (i < as.length - 1) out.push(C(e(a + st / 2, .74))) }); out.push([w * .55, h * .5], C([6, h * .62])); r(c, B(out))
    as.slice(0, -1).forEach((a, i) => ink(L([e(a + st / 2, .74), e(a + st / 2, .5)]), 3)) }
  const stalk = (c, t, w) => at('stalk', 0, 0, 1, 0, () => r(c, T(t, w, 0, 1, false)))
  const GAP = [0, 46, 48, 42, 44, 45, 46, 46, 46, 46, 46, 46], W = [22, 34, 42, 48, 53, 56, 58, 58, 56, 52, 46, 40]
  const spike = (t, len, n, cs, f) => { bold(() => stalk('G', [t[0], t[1], t[2], along(t, .93).p], [18, 17, 17, 16]), 1); let d = 34; const list = Array.from({ length: n }, (_, i) => [i, 1 - (d += GAP[i]) / len])
    bold(() => pen(4, () => { for (const [i, u] of list) { const { p, t: v } = along(t, u), g = Math.atan2(v[1], v[0]) / D + 90; at('whorl', p[0], p[1], [i > 2 ? f : 1, 1], g, () => {
      if (!i) r(cs[0], B('0,-52! 25,-16 28,20 0,44 -28,20 -25,-16')); else whorl(cs[i % 2], W[i], 41, i < 3 ? [-58, 0, 58] : i % 2 ? [-84, -42, 0, 42, 84] : [-66, -22, 22, 66]) }) } }), 2) }
  const ray = (a, len, bend) => [[X + a * .5, Y + 30], pol(X, Y, len * .34, a * .92 - 90 - bend * .5), pol(X, Y, len * .7, a - 90 - bend * .6), pol(X, Y, len, a - 90)]
  // Below the ribbon the stems spread again, cut off at different lengths.
  bold(() => { for (const [s, l, c] of [[-3.3, 262, 'M'], [3.3, 246, 'G'], [-2.2, 316, 'G'], [2.2, 300, 'M'], [-1.1, 270, 'M'], [1.2, 338, 'G'], [0, 300, 'M']]) stalk(c, [[X + s * 12, Y], [X + s * 18, Y + l * .4], [X + s * 34, Y + l * .75], [X + s * 52, Y + l]], [15, 17, 18, 19]) }, 2)
  bold(() => { for (const [a, l, c, bend] of [[-63, 330, 'M', 20], [64, 340, 'M', -20], [-12, 100, 'M', -10], [14, 100, 'M', 10]]) { const p = petal(c, X + a * .4, Y - 40, a - 90, l, 60, { m: .5, b: .3, tip: 'v', q: 1.6, bend }); vein(VEIN(p, 0, .5, .94), 4) } }, 2)
  for (const [a, l, b, n, cs, open] of [[-53, 790, 10, 10, 'LP', 1], [50, 850, -8, 10, 'PU', .84], [-37, 900, 6, 10, 'UL', .9], [33, 985, -8, 10, 'LP', 1.16], [-19, 1040, 7, 12, 'PL', 1.14], [16, 1050, -2, 12, 'UL', .84], [2, 930, 6, 12, 'LP', 1], [-27, 540, 6, 6, 'PU', 1.1], [27, 590, -5, 6, 'UL', 1], [-8, 480, 3, 6, 'UL', .92], [9, 610, -3, 6, 'PL', 1.12]]) spike(ray(a, l, b), l, n, cs, open)
  // A big soft bow: broad tails, two full loops that sag a little, the knot over all.
  bold(() => { const tail = (s, k) => at('tail', X, Y + 20, [s * k, k], 0, () => { r('R', B('-20,0! 60,60 120,150 112,240 150,330! 206,316 250,350! 262,250 226,160 150,60 40,-10!')); ink(O('50,30 130,110 176,210 178,290'), 4); ink(O('60,52 108,110 134,170'), 4) }); tail(-1, .98); tail(1, .95)
    const loop = (s, k, a) => at('loop', X, Y, [s * k, k], a, () => { r('R', B('0,-22! 90,-110 220,-164 340,-140 392,-50 362,50 270,104 150,86 60,44 0,22!')); r('P', B('86,-14! 160,-76 250,-106 326,-76 336,-14 280,36 190,40 130,20')); ink(O('20,-22 90,-66 170,-104'), 4); ink(O('20,20 90,46 180,68'), 4); ink(O('120,-10 190,-34 260,-40'), 4); ink(O('130,4 200,6 262,-6'), 4); ink(O('350,-100 368,-50 350,10'), 4) })
    loop(-1, .9, -24); loop(1, .94, 25); r('R', B([[X - 50, Y - 46], [X, Y - 58], [X + 52, Y - 46], [X + 62, Y + 4], [X + 50, Y + 56], [X, Y + 64], [X - 52, Y + 54], [X - 60, Y]])); ink(O([[X - 22, Y - 40], [X - 12, Y], [X - 24, Y + 38]]), 4); ink(O([[X + 20, Y - 42], [X + 14, Y], [X + 26, Y + 36]]), 4) }, 5)
}),
scene('magnolia', 'Magnolia Branch', () => {
  bg('K'); pen(4, () => { r('Y', E(840, 330, 190)); at('cloud', 0, 0, 1, 0, () => r('S', puffA(190, 150, .8))); land('L', '-10,1150 300,1040 620,1080 980,1020 1240,1090 1510,985'); land('M', '-10,1370 420,1230 900,1290 1510,1220'); land('G', '-10,1420 500,1370 1000,1420 1510,1360') })
  // Leaves grow this way and that, each on its own stalk.
  bold(() => { for (const [x0, y0, x, y, a, l, w, b, c, c2] of [[602, 1096, 612, 1046, -80, 164, 96, 24, 'G', 'M'], [800, 1040, 830, 1110, 74, 250, 126, -30, 'M', 'G'], [1060, 880, 1080, 950, 64, 240, 120, 30, 'G', 'M'], [1330, 780, 1372, 850, 62, 230, 116, -26, 'M', 'G'], [180, 1300, 150, 1230, -112, 230, 116, -28, 'G', 'M']]) { ink(O([[x0, y0], [(x0 + x) / 2 + 6, (y0 + y) / 2], [x, y]]), 14); lf(x, y, a, l, w, { c, c2, bend: b, v: 4 }) } }, 3)
  bold(() => { each(5, gone)
    r('B', UNION(T('-60,1430 260,1250 560,1120 860,1010 1080,840 1260,790 1342,758 1386,708', [66, 58, 48, 42, 34, 27, 22, 18], 0, 1, false), T('1000,906 1140,760 1174,640 1152,560', [30, 24, 20, 17], 0, 1, false), T('590,1120 520,1010 480,890 450,640', [34, 30, 27, 26], 0, 1, false), T('748,1046 796,920 786,800', [26, 21, 17], 0, 1, false), T('250,1270 350,1345 470,1370 575,1330', [34, 26, 21, 17], 0, 1, false))) }, 5)
  ticks('-20,1390 260,1230 560,1100 860,990', 9, 60, 12, 4); ticks('0,1430 260,1270 560,1140 860,1030 1060,870', 9, 50, -8, 4); at('knot', 0, 0, 1, 0, () => { r('S', E(250, 1258, 42, 25, -28)) })
  const o = { m: .6, b: .26, tip: 'o', q: 2.1, notch: -.03, n: 8 }, cap = () => { r('B', B('-52,8! -40,-26 40,-26 52,8! 30,44 -30,44')); ticks('-34,0 0,6 34,0', 4, 24, 90, 3) }
  // goblet, seen from the side
  bold(() => at('goblet', 1126, 560, 1, 4, () => { const g = (c, x, a, l, w, bend, vs) => { const p = petal(c, x, 0, a, l, w, { ...o, bend }); fan(p, vs, .16, .82) }
    g('P', 0, -90, 430, 190, 0, []); g('S', -14, -112, 420, 180, 20, [-.3]); g('S', 14, -66, 420, 180, -20, [.3]); g('P', -16, -138, 360, 180, 60, [-.3, .2]); g('P', 16, -38, 370, 180, -50, [-.2, .3]); g('S', -6, -98, 370, 210, 16, [-.4, 0, .4]); g('P', 20, -72, 300, 190, -26, [-.3, .2]); cap() }), 5)
  // wide open, the cone in its heart
  bold(() => at('open', 440, 590, [1.08, .9], -8, () => { const g = (c, a, l, w, bend) => { const p = petal(c, 0, 0, a, l, w, { ...o, bend }); fan(p, [-.45, 0, .45], .34, .84) }
    g('P', -118, 390, 210, 14); g('P', -56, 390, 210, -14); g('P', 172, 380, 210, 20); g('P', 6, 330, 170, -20); g('P', 60, 330, 210, 10)
    g('S', -88, 370, 210, 0); g('S', 128, 310, 220, -16); g('S', -20, 350, 210, 16); g('S', -154, 350, 210, -14)
    each(14, i => { const a = i * 25.7; ink(L([pol(0, 0, 30, a), pol(0, 0, 84, a)]), 6); dot(...pol(0, 0, 86, a), 8, 6, a) }); r('G', B('0,-104! 40,-60 46,0 0,44 -46,0 -40,-60')); each(3, i => ink(O([[-38 + i * 4, -46 + i * 26], [0, -30 + i * 26], [38 - i * 4, -46 + i * 26]]), 4)) }), 6)
  bold(() => { at('half', 786, 806, .84, 4, () => { const g = (c, x, a, l, w, bend, vs) => { const p = petal(c, x, 0, a, l, w, { ...o, q: 1.9, notch: -.06, bend }); fan(p, vs, .16, .82) }; g('P', 2, -90, 420, 190, 0, []); g('L', -18, -112, 390, 160, 34, [-.3, .1]); g('L', 18, -68, 390, 160, -34, [-.1, .3]); at('halffront', 0, 0, 1, 0, () => g('P', 0, -90, 330, 190, 0, [-.35, 0, .35])); cap() })
    for (const [x, y, k, a] of [[1390, 704, .84, 28], [590, 1323, .94, 62]]) at('fuzzy', x, y, k, a, () => {
      // a plump bud: two furry scales have split, and the first petal swells out between them
      at('budpetal', 0, 0, 1, 0, () => { r('P', B('2,-186! 44,-140 58,-80 40,0 -40,0 -54,-80 -40,-140')); ink(O('4,-166 12,-140 10,-112'), 4) })
      at('budscale', 0, 0, 1, 0, () => { r('E', B('0,34! 4,-36 26,-76 54,-112! 78,-66 72,2 26,34!')); for (const t of ['30,-8 36,-30', '48,-22 54,-46', '44,-58 52,-78']) ink(L(t), 4) })
      r('E', B('-26,34! -76,2 -82,-74 -46,-136! -24,-96 8,-44 10,34!')); for (const t of ['-46,-14 -52,-38', '-20,-8 -28,-32', '-54,-60 -52,-84', '-30,-54 -36,-78', '0,-18 -8,-38']) ink(L(t), 4)
      gone() }) }, 5)
  // a lower twig reaches into the page from the right with a flower of its own
  bold(() => at('lowtwig', 0, 0, 1, 0, () => { r('B', T('1570,1440 1440,1452 1330,1430 1276,1356', [26, 23, 19, 17], 0, 1, false)) }), 4)
  bold(() => at('lowflower', 1268, 1340, .74, -8, () => { const g = (c, x, a, l, w, bend, vs) => { const p = petal(c, x, 0, a, l, w, { ...o, bend }); fan(p, vs, .16, .82) }
    g('P', -4, -96, 400, 190, 0, []); g('S', -14, -126, 380, 170, 50, [-.3, .2]); g('S', 14, -52, 380, 170, -40, [-.2, .3]); g('P', -6, -104, 340, 200, 20, [-.35, 0, .35]); g('S', 16, -74, 310, 180, -24, [-.3, .2]); cap() }), 5)
  bold(() => { for (const [x, y, a, c] of [[700, 1448, -6, 'P'], [960, 1436, 8, 'S']]) { const p = petal(c, x, y, a, 170, 78, { ...o, bend: 30 }); fan(p, [-.2, .3], .2, .8) } }, 3)
}),
scene('sakura', 'Cherry Blossom Moon', () => {
  bg('U'); pen(5, () => { r('L', E(590, 590, 470)); r('Y', E(590, 590, 402)) })
  pen(4, () => { const ridge = [...O('-10,1205 60,1160 150,1082! 250,1150 420,1196 640,1212 760,1232 1000,1240 1510,1240'), ['L', 1510, 1510], ['L', -10, 1510], ['Z']]; r('L', ridge); within(ridge, () => r('S', B('150,1040! 260,1100 262,1150! 210,1142 188,1164 158,1140 124,1160 70,1142! 60,1100'))); r('K', Q(-10, 1220, 1520, 300)); r('Y', B('470,1236! 720,1236! 700,1262 756,1284! 690,1300 730,1330! 640,1344 700,1376! 620,1392 660,1424! 560,1440 520,1420! 552,1392 480,1376! 540,1346 440,1328! 500,1300 420,1284! 492,1262')); r('Y', B('760,1330! 810,1318 880,1332! 820,1346')); r('Y', B('330,1344! 380,1332 420,1346! 380,1358')); r('Y', B('500,1462! 570,1450 640,1464! 570,1478')); for (const [x, y, w] of [[250, 1270, 80], [930, 1280, 100], [1180, 1330, 90], [860, 1410, 80]]) ink(O([[x - w, y], [x - w * .3, y - 8], [x + w * .3, y + 6], [x + w, y - 2]]), 4); land('G', '-10,1390 160,1370 300,1420 380,1510'); land('G', '1000,1510 1100,1440 1300,1400 1510,1420') })
  // Every twig forks out of a thicker branch and tapers; the branch is drawn over its root.
  bold(() => { r('B', T('1096,520 1180,440 1260,390 1340,270', [27, 23, 18, 13])); r('B', T('1290,900 1220,960 1160,1050 1140,1180', [32, 25, 18, 13])); r('B', T('1010,680 1080,500 1080,360 1130,210', [40, 30, 22, 14])); r('B', T('660,590 560,460 460,410 360,320 244,262', [32, 24, 20, 16, 13])); r('B', T('810,650 710,790 720,900 610,980 476,1034', [34, 25, 20, 16, 13]))
    r('B', B('1530,960! 1530,1250! 1420,1150 1330,1010 1230,930 1110,800 960,720 800,690 690,636 560,610 420,640 300,590 180,600! 190,570! 310,548 420,590 560,560 700,570 820,606 960,620 1090,680 1190,760 1290,850 1400,890!')) }, 5)
  ticks('1480,1080 1330,940 1180,810 1040,700 860,650', 11, 70, 10, 4); ticks('1500,1150 1380,1010 1240,890', 5, 60, -8, 4); ticks('760,610 600,580 420,610 300,565', 7, 46, 6, 4); at('knot', 0, 0, 1, 0, () => { r('S', E(1086, 742, 42, 23, 36)); dot(1086, 742, 10, 4, 36) })
  // Clusters spring from the ends of the twigs; between them the bare branch is seen.
  const twig = t => ink(O(t), 8), at2 = (n, x, y, k, a, draw) => bold(() => at(n, x, y, k, a, draw), 3)
  const heart = (n = 2) => { each(5, i => each(n, j => { const g = i * 72 + (j - (n - 1) / 2) * 26, e = pol(0, 0, j ? 56 : 46, g); ink(L([pol(0, 0, 22, g), e]), 2.5); dot(...e, 4) })); r('R', E(0, 0, 22)) }
  const bloom = (x, y, k, a, c = 'P', c2 = 'S', dir = 0, q = 1) => bold(() => tilt('bloom', x, y, k, dir, q, () => at('p', 0, 0, 1, a, () => { each(5, i => r(i % 2 ? c2 : c, cherry(i * 72, 122, 118))); heart() })), 3)
  const calyx = () => r('R', B('-28,-16! -10,-26 10,-26 28,-16! 14,20 0,38 -14,20'))
  // From the side: a cup of overlapping petals on a calyx with pointed sepals.
  const side = (x, y, k, a, c = 'P', c2 = 'S') => at2('side', x, y, k, a, () => { r(c2, cherry(-112, 138, 96)); r(c2, cherry(-68, 138, 96)); r(c, B('-6,-8! -48,-10 -92,-42 -104,-86! -92,-104 -72,-98! -64,-116 -38,-110 -12,-70')); r(c, B('6,-8! 48,-10 92,-42 104,-86! 92,-104 72,-98! 64,-116 38,-110 12,-70')); r(c2, B('0,-6! -34,-20 -50,-62 -34,-100 -12,-104 0,-90! 12,-104 34,-100 50,-62 34,-20')); ink(O('0,-24 0,-60'), 4); ink(O('-16,-28 -24,-60'), 4); ink(O('16,-28 24,-60'), 4)
    r('R', B('-34,-26! -16,-12 0,-30! 16,-12 34,-26! 26,8 12,26 10,44! -10,44! -12,26 -26,8')) })
  const half = (x, y, k, a, c = 'P', c2 = 'S') => at2('half', x, y, k, a, () => { r(c2, cherry(-90, 134, 110)); r(c, B('-14,-6! -66,-30 -78,-90 -44,-128 -4,-96 10,-40 8,-6!')); r(c, B('14,-6! 66,-30 78,-90 44,-128 4,-96 -10,-40 -8,-6!')); ink(O('-40,-104 -34,-70 -16,-40'), 4); ink(O('40,-104 34,-70 16,-40'), 4); calyx() })
  const bud = (x, y, k, a) => at2('bud', x, y, k, a, () => { r('P', B('0,-106! 40,-76 42,-34 0,-8 -42,-34 -40,-76')); ink(O('0,-96 12,-64 0,-34'), 4); calyx() })
  // Stalks spring in bunches from bud nodes on the wood.
  const node = (x, y, a) => bold(() => r('B', E(x, y, 27, 21, a)), 3)
  twig('190,590 150,540 140,500'); twig('194,604 212,622 220,650'); twig('186,604 150,622 112,652'); twig('240,262 204,262 176,245'); twig('540,440 560,350 508,282'); twig('1080,330 1016,334 988,280 976,204'); twig('1326,310 1376,350 1392,400'); twig('480,1034 450,1040 400,1056'); twig('716,776 768,792 768,872'); twig('866,612 850,560 850,510'); twig('870,612 950,560 990,520'); twig('1160,1056 1080,1060 996,1108'); twig('1166,1056 1220,1100 1240,1180'); twig('1330,866 1356,820 1362,784'); twig('1324,866 1280,820 1262,770')
  for (let i = 0; i < 5; i++) gone(); node(866, 616, -70); gone(); node(1326, 866, -40)
  bud(98, 660, .96, -140); half(228, 684, .98, 168); bloom(150, 466, 1, 10, 'P', 'S', 40, .8)
  side(140, 222, .9, -58); half(530, 258, .92, 58, 'S', 'P'); bloom(374, 340, 1.12, 40, 'S', 'P')
  side(944, 184, .92, -58); at2('bud', 0, 0, 1, 0, () => { gone(); gone() }); bloom(1128, 220, 1.12, 50, 'S', 'P', 120, .82)
  bud(1396, 404, .94, 160); side(1346, 262, 1.06, 26, 'S', 'P')
  half(376, 1066, .92, -112, 'S', 'P'); at2('bud', 0, 0, 1, 0, () => { gone(); gone() }); side(790, 850, .96, 58); bloom(610, 950, 1.18, 60, 'S', 'P')
  half(966, 1120, .92, -112, 'S', 'P'); side(1276, 1196, .94, 112); bloom(1122, 1246, 1, 38, 'P', 'S', 80, .76)
  side(846, 496, 1.06, -16); half(994, 516, .96, 38, 'S', 'P'); side(1362, 772, .98, 14, 'S', 'P'); bud(1258, 758, 1, -20)
  // The knots of the twigs lie over the flowers beside them.
  at('knob', 0, 0, 1, 0, () => { node(194, 598, 10); node(236, 260, 30); node(545, 450, 45); node(1082, 330, 0); node(1326, 306, -55); node(476, 1034, -20); node(708, 776, -80); node(1162, 1052, 100) })
  for (const [x, y, a] of [[206, 880, 30], [880, 1040, 200], [840, 1330, 60], [330, 1290, 160], [985, 1402, 10], [70, 980, 80]]) bold(() => { r('P', cherry(a, 88, 74, x, y)); ink(L([pol(x, y, 20, a), pol(x, y, 48, a)]), 4) }, 2)
}),
scene('wisteria', 'Wisteria Arch', () => {
  bg('Y')
  // Through the arch: hills, round bushes standing in the grass, the garden path running away.
  pen(4, () => { r('K', Q(-10, -10, 1520, 1100)); r('S', E(1010, 900, 110)); land('P', '-10,1040 260,950 520,1010 800,930 1100,1010 1510,930'); 
    at('fartree', 0, 0, 1, 0, () => { for (const [x, y, h, c] of [[408, 1150, 160, 'M'], [474, 1152, 206, 'G'], [540, 1152, 168, 'M']]) { r(c, B([C1(x, y - h), [x + 27, y - h * .62], [x + 31, y - h * .26], [x + 12, y], [x - 12, y], [x - 31, y - h * .26], [x - 27, y - h * .62]])); for (const [u, v] of [[-4, .68], [5, .48], [-7, .3]]) ink(O([[x + u - 8, y - h * v + 6], [x + u, y - h * v - 4], [x + u + 8, y - h * v + 6]]), 4) } for (const [x, y, k, c] of [[914, 1148, 1, 'G'], [1010, 1146, .8, 'M']]) { r(c, B([[x - 46 * k, y], [x - 66 * k, y - 44 * k], [x - 44 * k, y - 92 * k], [x, y - 112 * k], [x + 46 * k, y - 90 * k], [x + 64 * k, y - 42 * k], [x + 44 * k, y]])); ink(O([[x - 24 * k, y - 60 * k], [x - 8 * k, y - 74 * k], [x + 14 * k, y - 64 * k]]), 4) } })
    land('Y', '-10,1150 300,1120 700,1140 1100,1120 1510,1140')
    // furrows run through the fields
    for (const t of ['420,1180 500,1172 580,1174', '390,1226 450,1216 520,1218', '400,1290 440,1282 480,1282', '900,1180 980,1172 1060,1176', '960,1232 1020,1224 1090,1230', '1040,1300 1090,1292 1130,1298']) ink(O(t), 4)
    const path = B('700,1138! 800,1138! 850,1210 1000,1340 1260,1520! 340,1520! 540,1340 650,1210'); r('S', path); within(path, () => { const ys = [1138, 1188, 1248, 1326, 1420, 1530], edge = (y, f) => { const h = 46 + (y - 1138) * 1.12 + ((y - 1138) / 400) ** 2 * 60; return 754 + (f - .5) * 2 * h + (y - 1138) * .04 }, bow = (y, f) => y + (y - 1100) * .05 * (Math.sin(f * 9 + y) * .5 - 1.2 * (f - .5) ** 2)
      for (const y of ys.slice(1, -1)) ink(O(Array.from({ length: 9 }, (_, i) => { const f = -.1 + i * .15; return [edge(y, f), bow(y, f)] })), 4)
      ys.slice(0, -1).forEach((y, j) => { for (const f of [[], [.52], [.34, .68], [.5], [.34, .68]][j]) { const b = ys[j + 1]; ink(O([[edge(y, f), bow(y, f)], [edge((y + b) / 2, f + .012), (y + b) / 2], [edge(b, f - .01), bow(b, f)]]), 4) } }) }); ink(path, 4)
    // Bushes of broad leaves; a few flowers of five round petals each look out of them, turned this way and that.
    each(5, gone)
    const bloom5 = (x, y, q, a, flat, c) => { ink(E(x, y, 6), 6); at('bloom', x, y, [1, flat], 0, () => { for (const i of [3, 1, 4, 0, 2]) { const p = pt(0, 0, a + i * 72, q, q * .8, { m: .66, b: .3, tip: 'o', q: 2.2, n: 5 }); r(c, p.sh); ink(VEIN(p, 0, .46, .74), 4) } r('S', E(0, 0, q * .27, q * .27 / flat)) }) }
    const bush = (x, y, list) => at('leafbush', 0, 0, 1, 0, () => { for (const [a, l, w, c, k = 0] of list) { const p = petal(c, x + k, y, a, l, w, { m: .5, b: .2, tip: 'v', q: 1.7, bend: (a + 90) * .3 }); vein(VEIN(p, 0, .1, .9), 5); for (const u of [.42, .6]) for (const s of [-1, 1]) vein(O([p.at(u, s * .1), p.at(u + .13, s * .6)]), 4) } })
    const shut = (x, y, a, k, c) => at('rosebud', x, y, k, a, () => { r(c, B('0,-52! 30,-22 30,16 0,30 -30,16 -30,-22')); ink(O('0,-34 10,-14 4,6'), 4); r('G', B('0,46! -34,22 -36,-14! -14,8 0,-10! 14,8 36,-14! 34,22')) })
    ink(O('150,1500 270,1330 312,1216'), 9); ink(O('150,1500 60,1330 28,1196'), 9); shut(316, 1186, 14, 1, 'P'); shut(24, 1166, -10, .9, 'L')
    bush(140, 1560, [[-132, 330, 150, 'G'], [-48, 340, 150, 'G'], [-90, 380, 170, 'M', 50], [-158, 300, 130, 'M'], [-20, 320, 130, 'M'], [-112, 250, 140, 'G', -30], [-62, 250, 140, 'G', 40]])
    bloom5(106, 1290, 84, -100, 1, 'P'); bloom5(268, 1392, 84, -70, .92, 'L')
    // Behind the hosta the same bush, smaller.
    gone(); gone(); ink(O('1380,1370 1254,1310 1164,1226'), 9); shut(1146, 1196, -30, .9, 'P')
    bush(1400, 1370, [[-140, 240, 120, 'G'], [-44, 250, 120, 'G'], [-92, 270, 130, 'M']]); bloom5(1400, 1156, 82, -80, .94, 'P')
    for (const [a, l, w, c] of [[-90, 206, 128, 'G'], [-124, 232, 124, 'M'], [-56, 236, 124, 'M'], [-154, 196, 112, 'G'], [-24, 226, 116, 'G'], [-108, 150, 104, 'Y'], [-66, 144, 100, 'S']]) { const p = petal(c, 1398 + Math.cos(a * D) * 30, 1516, a, l, w, { m: .42, b: .12, tip: 'v', q: 1.6, bend: (a + 90) * .34 }); vein(VEIN(p, 0, .3, .9), 5); }
    gone() })
  // The wooden arch spans the page. (s, z): how far along it, how far to its side.
  const arch = '-60,700 160,400 440,220 750,160 1060,220 1340,400 1560,700', H = 58, C = p => Object.assign(p, { corner: true }), at2 = (u, z) => { const { p, t } = along(arch, u); return [p[0] + t[1] * z, p[1] - t[0] * z] }, run = (a, b, z, n = 12) => Array.from({ length: n + 1 }, (_, i) => at2(a + (b - a) * i / n, z)), band = (a, b) => B([...run(a, b, H), ...run(b, a, -H)].map((p, i) => i % 13 && i % 13 < 12 ? p : C(p)))
  // The vine winds around it: before the wood, over its edge, behind it and up again.
  const LEN = 1960, K = 4.5, A = 74, W = 20, wave = u => A * Math.sin(u * K * 2 * Math.PI), rim = (u, s) => { const e = .0005, dz = (wave(u + e) - wave(u - e)) / (2 * e * LEN), h = Math.hypot(1, dz); return [u - dz / h * W * s / LEN, wave(u) + W * s / h] }
  const V = 180, whole = B([...Array.from({ length: V + 1 }, (_, i) => rim(.002 + .996 * i / V, 1)), ...Array.from({ length: V + 1 }, (_, i) => rim(.998 - .996 * i / V, -1))].map(([u, z], i) => i % (V + 1) && i % (V + 1) < V ? at2(u, z) : C(at2(u, z))))
  // the piece of wood that hides the vine between two of its crossings in front
  const cover = j => { const cut = (m, s) => { const q = Array.from({ length: 61 }, (_, i) => rim((m - .25 + i / 120) / K, s)).filter(([, z]) => Math.abs(z) < H - 3); const a = q[0], b = q.at(-1); return [[a[0], -H], ...q.filter((_, i) => i % 4 === 2), [b[0], H]] }, l = cut(j, -1), g = cut(j + 1, 1), T1 = [[l.at(-1)[0], H], [g.at(-1)[0], H]], T2 = [[g[0][0], -H], [l[0][0], -H]]
    const way = ([a, b]) => Array.from({ length: 6 }, (_, i) => at2(Math.max(0, Math.min(1, a[0] + (b[0] - a[0]) * (i + 1) / 7)), a[1])); return B([...l.map((p, i) => i && i < l.length - 1 ? at2(...p) : C(at2(...p))), ...way(T1), ...g.reverse().map((p, i) => i && i < g.length - 1 ? at2(...p) : C(at2(...p))), ...way(T2)]) }
  // A flower of the wisteria. Open, from the front: the broad banner with its bright eye stands behind, wings and keel close to a beak before it.
  const openpea = (x, y, k, a, c, c2) => at('openpea', x, y, k, a, () => { r(c, B('0,30! -34,34 -70,14 -80,-26 -56,-62 -20,-70 0,-54! 20,-70 56,-62 80,-26 70,14 34,34')); ink(O('-58,-10 -52,-30 -40,-42'), 4); ink(O('58,-10 52,-30 40,-42'), 4)
    r(c2, B('0,-34! 26,-26 36,2 24,36 0,62! -24,36 -36,2 -26,-26')); ink(O('0,-12 2,12 0,38'), 4) })
  // From the side: the banner thrown back, the keel a beak that points outwards. s is the side it looks to.
  const sidepea = (x, y, k, s, a, c, c2) => at('sidepea', x, y, [k * s, k], a, () => { r(c, B('-40,34! -74,2 -66,-46 -24,-74 24,-66 50,-34 40,4! 10,30')); ink(O('-48,-4 -40,-34 -12,-50'), 4); r(c2, B('-34,20! -18,-10 16,-22 50,-2 68,48! 34,56 -8,48')); ink(O('-6,16 20,10 40,26'), 4) })
  const halfpea = (x, y, k, a, c) => at('halfpea', x, y, k, a, () => { r(c, B('0,-44! 30,-34 40,2 22,38 0,54! -22,38 -40,2 -30,-34')); ink(O('0,-24 12,4 2,34'), 4) })
  const tipbud = (x, y, k, a, c) => at('tipbud', x, y, k, a, () => { r(c, B('0,-38! 24,-20 26,12 0,46! -26,12 -24,-20')); ink(L('0,28 0,10'), 4) })
  // A cluster hangs from x, y: open flowers on top, looking to both sides and to us, then half open ones, closed buds at the tip. rows lists, from
  // the top down, [f]ront single, [p]air from the front, [t]hree with two in profile, [h]alf open pair, [b]uds; sway bends the tip to one side.
  const cluster = (x, y, rows, k, sway, [a, b, c2], up = 60) => { const n = rows.length, gap = { t: 104, p: 100, s: 70, f: 92, h: 70, b: 58, e: 60 }, list = []; let d = 60
    for (const [i, m] of [...rows].entries()) { const u = i / n, X = x + sway * u * u, Y = y + d * k, q = k * (1 - .2 * u), c = i % 2 ? b : a, e = i % 2 ? a : b; d += gap[m] * (1 - .16 * u)
      if (m === 't') list.push(() => { sidepea(X - 92 * q, Y - 2, q, -1, 6, e, c2); sidepea(X + 92 * q, Y + 6, q, 1, -6, e, c2); openpea(X, Y, q * 1.04, 0, c, c2) })
      if (m === 'p') list.push(() => { openpea(X - 62 * q, Y - 6, q * .96, 12, c, c2); openpea(X + 62 * q, Y + 8, q * .96, -12, e, c2) })
      if (m === 's') list.push(() => { sidepea(X - 52 * q, Y - 6, q, -1, 10, c, c2); sidepea(X + 54 * q, Y + 10, q, 1, -10, e, c2) })
      if (m === 'f') list.push(() => openpea(X, Y, q * .94, 0, c, c2))
      if (m === 'h') list.push(() => { halfpea(X - 36 * q, Y - 8, q, 14, c); halfpea(X + 36 * q, Y + 6, q, -14, e) })
      if (m === 'b') list.push(() => { tipbud(X - 26 * q, Y - 6, q, 16, c); tipbud(X + 26 * q, Y + 8, q, -16, e) })
      if (m === 'e') list.push(() => tipbud(X, Y, q, 0, c)) }
    ink(O([[x, y - up], [x + 3, y], [x, y + 70 * k]]), 10); bold(() => { for (const f of list.reverse()) f() }, 3) }
  cluster(930, 300, 'tphbe', 1.02, 20, 'LUP'); cluster(690, 262, 'tptpshhbbe', 1.18, -36, 'ULP'); cluster(300, 440, 'tpshbe', 1.14, 24, 'LUP'); cluster(1250, 470, 'tpsphbe', 1.0, -30, 'ULP')
  bold(() => r('B', band(0, 1)), 5);
  bold(() => r('Y', whole), 4); for (let j = 0; j < 4; j++) { bold(() => r('B', cover(j)), 4) }
  for (const u of [.075, .3, .52, .74, .94]) for (const [a, l, z] of [[0, .05, -30], [.018, .06, -2], [.004, .045, 28]]) if (u + a + l < 1) ink(O([at2(u + a, z), at2(u + a + l / 2, z + 5), at2(u + a + l, z)]), 4)
  // one cluster hangs near to us before the arch and is cut by the edge of the page
  cluster(12, 6, 'ptpsphbe', 1.14, 30, 'ULP')
  // Twigs grow out of the vine and end in the open sky, with a few leaves in pairs.
  const twig = (t, list, tip, c) => { bold(() => { const w = T(t, [17, 15, 13], 0, 1, false); at('twig', 0, 0, 1, 0, () => r('Y', w)) }, 3); bold(() => at('twigleaf', 0, 0, 1, 0, () => { const leaf = (x, y, a, l, c) => lf(x, y, a, l, l * .46, { c, v: 0, rib: .5, b: .2, tip: 'v', q: 1.4, m: .45 }); for (const [u, s, l, c] of list) { const { p: [x, y], t: [p, q] } = along(t, u), a = Math.atan2(q, p) / D; leaf(x - q * 12 * s, y + p * 12 * s, a + s * 62, l, c) } const { p: [x, y], t: [p, q] } = along(t, 1); leaf(x, y, Math.atan2(q, p) / D, tip, c) }), 3) }
  twig('336,196 300,112 228,84', [[.5, -1, 124, 'G'], [.5, 1, 140, 'M'], [.96, 1, 124, 'G'], [.96, -1, 104, 'M']], 118, 'G'); twig('1180,190 1250,120 1340,96', [[.44, -1, 140, 'M'], [.5, 1, 140, 'G'], [.96, -1, 126, 'G'], [.96, 1, 130, 'M']], 140, 'M')
  bold(() => at('vineleaf', 0, 0, 1, 0, () => { for (const [x, y, a, l, c] of [[318, 196, 8, 150, 'M'], [330, 204, 72, 130, 'G'], [1186, 190, 172, 150, 'G'], [1176, 200, 106, 130, 'M']]) lf(x, y, a, l, l * .5, { c, v: 0, rib: .5, b: .2, tip: 'v', q: 1.4, m: .45 }) }), 3)
}),
scene('fuchsias', 'Fuchsia Basket', () => {
  bg('K'); pen(4, () => { r('Y', E(750, 850, 650, 632)); r('B', Q(-10, -10, 1520, 110)); ink(O('40,36 300,26 520,44'), 4); ink(O('900,56 1150,44 1450,62'), 4) })
  const o = { m: .6, b: .3, tip: 'o', q: 2.4, ruf: .025, f: 6, n: 8 }, leafy = (x, y, a, l, c, bend = 0, v = 4) => lf(x, y, a, l, l * .54, { c, bend, v, m: .4 })
  const rope = t => at('rope', 0, 0, 1, 0, () => { r('B', T(t, [15, 15], 0, 1, false)); each(9, i => { const { p, t: v } = along(t, (i + .8) / 10); ink(L([[p[0] - v[0] * 7 - v[1] * 7, p[1] - v[1] * 7 + v[0] * 7], [p[0] + v[0] * 7 + v[1] * 7, p[1] + v[1] * 7 - v[0] * 7]]), 4) }) })
  // The leaves stand loosely in the bowl, no two alike.
  bold(() => { leafy(676, 600, -112, 176, 'M', -16, 2); leafy(832, 600, -66, 180, 'M', 16, 2); leafy(752, 600, -92, 206, 'G', 10) }, 4)
  const bowl = B('370,590! 384,690 470,810 600,872 750,884 900,872 1030,810 1116,690 1130,590! 1000,650 750,672 500,650')
  bold(() => { r('B', bowl); within(bowl, () => { for (let j = 0; j < 3; j++) { const y = 704 + j * 60; ink(O([[340, y - 60], [500, y - 4], [750, y + 16], [1000, y - 4], [1160, y - 60]]), 4); each(17, i => { const x = 390 + i * 45 + j % 2 * 22, h = y + 16 - ((x - 750) / 400) ** 2 * 66; if (Math.abs(x - 750) < 330 - j * 40) vein(L([[x, h - 46], [x, h - 14]]), 4) }) } }); ink(bowl)
    r('E', B([...Array.from({ length: 13 }, (_, i) => pol(0, 0, 1, 180 - i * 15)).map(([x, y]) => [750 + x * 398, 582 + y * 98]), ...Array.from({ length: 13 }, (_, i) => pol(0, 0, 1, i * 15)).map(([x, y]) => [750 + x * 362, 566 + y * 62])])); each(9, i => { const g = 166 - i * 19, a = [750 + 368 * Math.cos(g * D), 566 + 64 * Math.sin(g * D)], b = [750 + 396 * Math.cos((g - 3) * D), 584 + 94 * Math.sin((g - 3) * D)]; ink(L([a, b]), 4) }) }, 5)
  const fu = (x, y, k, a, c = 'R') => bold(() => at('fuchsia', x, y, k, a, () => {
    each(4, i => { const e = [[-46, 330], [-14, 356], [20, 346], [50, 322]][i]; ink(O([[(i - 1.5) * 14, 200], [e[0] * .9, 280], e]), 6); dot(...e, 9, 12) }); ink(O('4,200 6,320 2,400'), 7); r('R', E(2, 408, 20, 23))
    r('L', pt(-16, 80, 112, 190, 130, { ...o, bend: -16 }).sh); r('L', pt(16, 80, 68, 190, 130, { ...o, bend: 16 }).sh); const f = petal('K', 0, 80, 90, 184, 140, o); fan(f, [-.4, 0, .4], .4, .85)
    for (const s of [-1, 1]) { const p = petal(c, s * 16, 74, s > 0 ? 14 : 166, 230, 92, { m: .4, b: .5, q: 1.5, bend: -s * 74 }); ink(VEIN(p, 0, .1, .85), 4) }
    const g = petal(c, 0, 66, 96, 150, 84, { m: .4, b: .6, q: 1.6, bend: 20 }); ink(VEIN(g, 0, .3, .85), 4); r(c, B('-24,-10! -30,40 -40,84 0,100 40,84 30,40 24,-10! 0,-20')); r('G', E(0, -22, 26, 24)) }), 4)
  const bud = (x, y, k, a) => bold(() => at('bud', x, y, k, a, () => { r('R', B('-20,-6! -26,50 -42,100 -30,150 0,190! 30,150 42,100 26,50 20,-6!')); ink(O('-4,50 -8,110 0,168'), 4); r('G', E(0, -16, 24, 22)) }), 4)
  // Stems climb over the rim and hang down with the weight of the flowers.
  bold(() => { for (const t of ['600,600 480,622 350,672 280,694 262,730', '690,560 580,630 456,700 438,800', '900,600 1020,622 1150,672 1214,696 1230,738', '810,560 920,640 1000,730 1016,830', '740,560 706,680 724,800 728,860', '700,590 640,650 600,740 590,800']) stm(t, 16, 14) }, 3)
  // A screw hook sits in the beam; two cords run from its eye to those on the ends of the rim, the leaves lie over them.
  bold(() => { rope('738,300 366,580'); rope('766,300 1134,580'); at('eye', 0, 0, 1, 0, () => r('E', B('752,232 782,250 792,292 776,326 752,336 728,326 712,292 722,250'))) }, 2); dot(752, 296, 9, 13)
  bold(() => { r('E', B([[736, 112, 1], [769, 112, 1], [772, 136], ...[-50, -24, 6, 36, 66, 96, 126, 156, 180].map(a => pol(752, 198, 59, a)), pol(752, 198, 43, 198), ...[180, 150, 120, 90, 60, 30, 0, -30, -58].map(a => pol(752, 198, 26, a)), [740, 152]].map(([u, v, c]) => Object.assign([u, v], { corner: !!c })))); r('E', RR(690, 84, 120, 34, 12)) }, 3)
  const front = [[624, 592, -164, 170, 'M', -20, 2], [876, 592, -16, 170, 'M', 20, 2], [745, 566, 146, 236, 'G', -30], [756, 566, 34, 236, 'G', 30], [752, 552, 96, 220, 'M', 14]]
  bold(() => front.forEach(q => leafy(...q)), 4)
  bold(() => { for (const x of [362, 1138]) at('eyelet', 0, 0, 1, 0, () => { r('B', E(x, 588, 27, 31));}) }, 2)
  bud(590, 822, .84, 4); fu(262, 756, .8, 6); fu(1230, 766, .84, -6); fu(430, 826, 1.06, 5); fu(1016, 856, 1.1, -5); fu(728, 884, 1.24, 1, 'P')
}),
scene('hydrangea', 'Blue Hydrangeas', () => {
  bg('Y'); pen(4, () => { r('S', Q(-10, 260, 1520, 80)); r('S', Q(-10, 1060, 1520, 80)); each(5, i => r('S', B([[50 + i * 300, 1520], [50 + i * 300, 130], [150 + i * 300, 30], [250 + i * 300, 130], [250 + i * 300, 1520]].map(p => Object.assign(p, { corner: true }))))); each(5, i => { for (const y of [290, 1100]) dot(150 + i * 300, y, 7) }); r('B', B('-20,1300! 100,1230 220,1270 330,1200 470,1260 620,1210 780,1270 930,1210 1090,1260 1250,1200 1400,1260 1520,1220! 1520,1520! -20,1520!')) })
  const big = (x, y, a, l, w, c, bend) => lf(x, y, a, l, w, { c, bend, saw: 10, v: 6 })
  bold(() => { stm('650,1560 520,1300 446,1080 430,840', 24, 20); stm('870,1560 1000,1300 1066,1060 1106,780', 24, 20); at('stem', 0, 0, 1, 0, () => stm('760,1560 764,1300 752,1100', 27, 24))
    big(330, 700, 200, 380, 250, 'G', 24); big(400, 860, 140, 460, 280, 'M', 26); big(1180, 760, -20, 400, 250, 'G', -24); big(1150, 940, 34, 440, 270, 'M', -26); big(640, 430, -76, 330, 230, 'M', 20); big(900, 520, -50, 420, 230, 'G', 24); big(620, 1290, 156, 520, 290, 'G', 24); big(900, 1290, 17, 520, 290, 'M', -24) }, 4)
  // A head: whole florets of four round petals in front, and round the edge of the ball those that turn away. Every floret has one
  // color, another than the florets beside it, and a yellow eye.
  const four = B([0, 90, 180, 270].flatMap(a => [C1(...pol(0, 0, 72, a - 45)), pol(0, 0, 90, a - 37), pol(0, 0, 104, a - 16), pol(0, 0, 104, a + 16), pol(0, 0, 86, a + 37)]))
  const head = (X, Y, R, [a, b, c], turn, young) => bold(() => at('head', X, Y, 1, turn, () => pen(4, () => {
    if (young) at('greenbud', 0, 0, 1, 0, () => { for (const [n, d, q, t] of [[10, .57, 52, 0], [6, .27, 43, 12], [1, 0, 37, 0]]) each(n, i => { const [x, y] = pol(0, 0, d * R, t + i * 360 / n); r((i + n) % 2 ? 'M' : 'G', E(x, y, q)); const [u, v] = pol(0, 0, d * R + 12, t + i * 360 / n); ink(O([[u - 9, v - 4], [u, v - 11], [u + 9, v - 4]]), 4) }) })  // the middle of a young head is still in round green buds
    const floret = (g, d, color, t) => { const [x, y] = pol(0, 0, d * R, g), z = Math.sqrt(1 - .6 * d * d), q = R * .00335; at('blossom', x, y, [q * z, q], g, () => at('petals', 0, 0, 1, t, () => { r(color, four); for (const e of [0, 90, 180, 270]) { ink(L([pol(0, 0, 56, e), pol(0, 0, 80, e)]), 4) } r('Y', E(0, 0, 27)) })) }
    for (const i of [0, 1, 2, 3, 4, 5]) floret(i * 60, young ? .89 : .93, i % 2 ? a : b, 20 + i * 25); for (const i of [0, 1, 2, 3, 4, 5]) floret(i * 60 + 30, young ? .86 : .79, c, 45 + i * 31)
    if (young) return
    for (const i of [0, 1, 2, 3, 4, 5]) floret(i * 60, .53, i % 2 ? b : a, 45 + (i % 3) * 14); floret(0, 0, c, 12) })), 5)
  head(430, 560, 322, 'UKL', 12); head(1110, 560, 250, 'PLK', 34); head(790, 1074, 246, 'UKP', 20, true)
}),
scene('foxgloves', 'Foxglove Spires', () => {
  bg('K')
  pen(4, () => { r('Y', E(1310, 240, 120)); at('cloud', 0, 0, 1, 0, () => r('S', puffA(330, 250, .92)))
    // distant woods stand behind the ridge, each one mass of round crowns
    at('farwood', 0, 0, 1, 0, () => { for (const [list, arcs] of [[[[280, 800], [292, 690], [330, 640], [402, 640], [440, 596], [520, 592], [566, 634], [640, 628], [690, 668], [718, 800]], [[372, 700], [500, 660], [620, 696]]], [[[1080, 860], [1100, 742], [1172, 694], [1236, 650], [1304, 652], [1340, 600], [1416, 590], [1462, 556], [1540, 560], [1560, 860]], [[1274, 712], [1400, 660]]]]) {
      r('G', [['M', ...list[0]], ...list.slice(1).map(([u, v], i) => { const [x, y] = list[i], l = Math.hypot(u - x, v - y), a = (v - y) / l, b = -(u - x) / l, h = i && i < list.length - 2 ? l * .5 : 0; return ['C', x + a * h, y + b * h, u + a * h, v + b * h, u, v] }), ['Z']]); for (const [x, y] of arcs) ink([['M', x - 34, y + 6], ['C', x - 34, y - 20, x - 2, y - 20, x, y], ['C', x + 2, y - 22, x + 36, y - 18, x + 36, y + 8]], 4) } })
    land('L', '-10,820 260,700 520,780 800,660 1100,770 1510,650')
    // bushes at the edge of the meadow, and grass in the field in front
    at('farbush', 0, 0, 1, 0, () => { for (const [x, y, q] of [[570, 962, .66], [1380, 958, .66]]) r('G', B([C1(x - 110 * q, y), [x - 128 * q, y - 46 * q], [x - 82 * q, y - 92 * q], [x - 30 * q, y - 84 * q], [x + 14 * q, y - 128 * q], [x + 72 * q, y - 100 * q], [x + 84 * q, y - 62 * q], [x + 124 * q, y - 40 * q], C1(x + 108 * q, y)])) }); land('M', '-10,1000 400,930 900,990 1510,900')
    land('Y', '-10,1200 500,1160 1000,1240 1510,1150'); for (const [x, y] of [[60, 1250], [560, 1260], [1180, 1290], [1420, 1230], [90, 1080], [1440, 1040]]) ink([...O([[x - 24, y - 22], [x - 13, y - 9], [x - 8, y]]), ...O([[x, y - 36], [x + 1, y - 15], [x, y]]), ...O([[x + 25, y - 26], [x + 13, y - 13], [x + 8, y]])], 5) })
  // A bell hangs mouth down: a narrow root, a swelling body, the lower lip turned out, spots on the way in.
  const spots = list => { for (const [u, v, q] of list) dot(u, v, q, q * 1.2) }
  const bell = (x, y, k, a, c, lip, small, view = 0) => bold(() => at('cup', x, y, k, a, () => {
    if (view === 1) { // turned to us: one looks into the mouth
      r(c, B('-16,-4! -46,22 -72,62 -88,112 0,190 88,112 72,62 46,22 16,-4! 0,-14')); vein(O('-16,18 -34,46')); vein(O('16,18 34,46')); r(lip, B('0,62 52,68 90,98 104,140 88,184 46,192 30,218 0,226 -30,218 -46,192 -88,184 -104,140 -90,98 -52,68'))
      at('throat', 0, 0, 1, 0, () => r(c, B('0,84 44,92 62,124 48,158 0,170 -48,158 -62,124 -44,92'))); spots([[-22, 118, 6], [6, 106, 6], [28, 126, 6], [-6, 140, 7], [-80, 148, 6], [78, 150, 6], [-18, 196, 7], [18, 200, 6]])
    } else if (view === 2) { // from the side: the lower lip juts out
      r(c, B('-16,-4! -44,28 -56,84 -66,140 -88,178! 54,206! 58,150 52,84 40,28 16,-4! 0,-14')); vein(O('-12,30 -24,84 -28,140')); vein(O('14,34 22,90 22,150')); r(lip, B('-88,178! -50,158 8,164 58,196! 62,232 34,250 12,232 -14,252 -48,244 -56,222 -88,226 -108,202')); spots([[-58, 186, 6], [-30, 180, 6], [0, 188, 6], [28, 204, 6], [-40, 212, 7], [-6, 218, 7]])
    } else if (view === 3) { // about to open
      r(c, B('-16,-4! -44,28 -58,80 -54,128 -30,158! 0,140 30,158! 54,128 58,80 44,28 16,-4! 0,-14')); vein(O('-12,30 -22,70 -24,112')); vein(O('14,30 22,70 24,112')); r(lip, B('-36,146! 0,122 36,146! 34,184 0,200 -34,184'))
    } else { r(c, B('-16,-4! -42,26 -60,80 -72,140 -92,186! 92,186! 72,140 60,80 42,26 16,-4! 0,-14'))
    vein(O('-14,30 -30,80 -38,140')); vein(O('14,30 30,80 38,140')); r(lip, B('-92,186! -70,152 -34,136 0,132 34,136 70,152 92,186! 102,214 78,234 52,226 34,252 0,262 -34,252 -52,226 -78,234 -102,214'))
    if (k > .75 && !small) for (const [u, v, q] of [[-46, 172, 6], [-20, 158, 5], [8, 156, 6], [36, 164, 5], [54, 184, 6], [-30, 194, 7], [2, 186, 6], [28, 200, 7], [-8, 218, 7], [-56, 200, 5], [18, 230, 5]]) dot(u, v, q, q * 1.2); else for (const [u, v] of [[-30, 180], [0, 172], [30, 182], [-12, 208], [18, 212]]) dot(u, v, 7, 8) }
    at('sepal', 0, 0, 1, 0, () => r('G', small || k < .75 ? B('-48,24! -50,-14 -20,-40 20,-40 50,-14 48,24! 0,38') : B('-50,22! -46,-14 -20,-36 20,-36 46,-14 50,22! 32,16 22,4! 14,30 0,42! -14,30 -22,4! -32,16'))) }), 4)
  // The bells hang in turns to the left and to the right of the stem, each laid over the one beneath it.
  const spire = (x, rows, c, lip, small) => { for (const [y, k, a, view] of rows) { const s = Math.sign(a), X = x - s * (24 + 32 * k); ink(L([[x - s * 22, y - 4], [X, y - 14 * k]]), 9); bell(X, y, k, a, c, lip, small, view) } }
  // A younger spire stands behind on the left and leans away.
  at('second', -170, 510, .6, -3, () => { bold(() => { for (const [a, l, c, b] of [[-160, 430, 'M', 30], [-22, 400, 'M', -30]]) lf(742, 1610, a, l, 190, { c, bend: b, v: 5, m: .46, b: .1, tip: 'v', q: 1.5 }); gone() }, 4)
    bold(() => at('secondstem', 0, 0, 1, 0, () => stm('744,1700 740,1400 736,1000 732,700 724,250', 27, 16)), 4)
    spire(734, [[1010, 1.3, 40, 1], [930, 1.26, -30], [790, 1.14, 28], [716, 1.1, -40], [592, 1, 38], [524, .98, -34, 3], [424, .88, 36, 3]], 'S', 'P', true)
    bold(() => { each(4, i => { const y = 356 - i * 62, q = 1.24 - i * .1; for (const s of [-1, 1]) r((i + (s > 0)) % 2 ? 'M' : 'G', pt(727, y, 90 - s * 54, 82 * q, 56 * q, { tip: 'o', m: .6, b: .4 }).sh) }); r('G', PET(725, 172, -90, 0, 110, 70)) }, 3) })
  at('first', 240, 0, 1, 0, () => {
  gone()
  const leafy = (x, y, a, l, w, c, bend) => lf(x, y, a, l, w, { c, bend, v: 7, m: .46, b: .1, tip: 'v', q: 1.5 })
  bold(() => { leafy(726, 1500, -160, 640, 230, 'M', 34); leafy(740, 1490, -20, 650, 230, 'M', -34) }, 5)
  // the stem stands before its leaves, down to the edge of the page
  bold(() => at('mainstem', 0, 0, 1, 0, () => stm('728,1580 732,1200 736,700 720,60', 30, 14)), 5)
  spire(732, [[1000, 1.24, 33], [928, 1.2, -38, 1], [800, 1.1, 42, 1], [730, 1.06, -33, 2], [620, .95, 34, 2], [556, .9, -36], [464, .84, 40, 1], [408, .78, -34], [336, .7, 42, 3], [292, .66, -36, 3]], 'P', 'S')
  bold(() => { each(4, i => { const y = 262 - i * 46, q = 1 - i * .14; for (const s of [-1, 1]) r((i + (s > 0)) % 2 ? 'M' : 'G', pt(724, y, 90 - s * 52, 78 * q, 48 * q, { tip: 'o', m: .6, b: .4 }).sh) }); r('G', PET(721, 118, -90, 0, 92, 52)) }, 4) })
  // A small bee, on its way into one of the open bells.
  gone(); bold(() => at('smallbee', 592, 462, 1, 14, () => {
    r('S', B('-8,-26! -62,-60 -92,-104 -70,-134 -30,-118 4,-70 12,-28!')); r('S', B('2,-26! -10,-84 2,-140 40,-148 58,-112 44,-62 20,-24!')); ink(O('-16,-44 -40,-74 -58,-104'), 4); ink(O('14,-48 20,-84 30,-116'), 4)
    const body = B('14,-36! -30,-46 -82,-30 -124,8! -84,38 -30,46 14,34!'); r('Y', body); within(body, () => { for (const x of [-34, -76]) ink(B([C1(x - 8, -60), C1(x + 10, -60), [x + 18, 0], C1(x + 10, 60), C1(x - 8, 60), [x, 0]]), 3, true) }); ink(body, 6)
    r('O', B(Array.from({ length: 18 }, (_, i) => pol(20, -2, i % 2 ? 44 : 38, i * 20)))); r('B', B('52,-28! 78,-32 98,-10 96,16 74,32 50,26!')); ink(E(80, -6, 6, 9), 3, true)
    ink(O('78,-28 92,-58 116,-66'), 7); ink(O('90,-18 114,-38 138,-38'), 7); dot(116, -66, 7); dot(138, -38, 7); for (const t of ['-4,40 -12,62 -30,70', '20,40 20,64 6,78', '42,34 52,54 44,72']) ink(O(t), 7) }), 4)
}),
scene('paradise', 'Birds of Paradise', () => {
  bg('K'); pen(5, () => { r('Y', E(850, 440, 212)); r('U', Q(-10, 930, 1520, 600)); land('S', '-10,1190 400,1150 900,1210 1300,1216 1510,1190') }); for (const [x, y, w] of [[830, 1080, 60], [425, 1040, 48], [1120, 1086, 56]]) vein(O([[x - w, y + 4], [x, y - 7], [x + w, y + 3]]), 5)
  // Leaves like those of a banana: long blades that arch over, veins from the midrib to the edge, here and there torn along a vein.
  // tears: [how far along, which side]
  const arch = (x, y, a, l, w, bend, c, n, tears = []) => { const p = pt(x, y, a, l, w, { m: .5, b: .14, p: 1.3, q: 1.9, bend, n: 10 }), C = q => Object.assign([q[0], q[1]], { corner: true }), rise = .1
    const side = s => { const out = []; let next = tears.filter(t => t[1] === s).map(t => t[0]).sort((a, b) => a - b); for (let i = 0; i <= 20; i++) { const u = i / 21; if (next.length && u > next[0]) { const t = next.shift(); out.push(C(p.at(t, s)), C(p.at(t - rise * .55, s * .42)), C(p.at(t + .045, s * .97))); continue } if (!out.length || next.every(t => Math.abs(u - t) > .02)) if (!tears.some(t => t[1] === s && u > t[0] - .03 && u < t[0] + .075)) out.push(p.at(u, s)) } return out }
    const sh = B([C(p.at(0, -1)), ...side(-1).slice(1), C(p.tip), ...side(1).slice(1).reverse(), C(p.at(0, 1))]); r(c, sh); within(sh, () => { ink(VEIN(p, 0, 0, .9), 7); each(n, i => { for (const s of [-1, 1]) { const u = .16 + i * .72 / n + (s > 0 ? .02 : 0); ink(O([p.at(u, 0), p.at(u + rise * .5, s * .5), p.at(u + rise, s * 1.06)]), 4) } }) }); return p }
  bold(() => { arch(190, 1600, -100, 920, 250, -50, 'G', 7, [[.62, 1]]); arch(1440, 1610, -84, 640, 240, 50, 'M', 5); arch(536, 1610, -80, 800, 236, 38, 'M', 7, [[.5, 1], [.68, -1]]); arch(1184, 1610, -104, 560, 220, -52, 'G', 5) }, 4)
  const st = (x, y, k, a, path) => { bold(() => stm(path, 30, 23), 5); bold(() => at('strelitzia', x, y, k, a, () => {
    const sep = (c, a, l, w, bend, X = 40, Y = -36) => { const p = pt(X, Y, a, l, w, { m: .5, b: .3, q: 1.7, bend }); if (!Array.isArray(k)) { r(c, HALF(p, 0)); r(c === 'O' ? 'Y' : 'O', HALF(p, 1)) } else { r(c, p.sh); at('blade', 0, 0, 1, 0, () => r(c === 'O' ? 'Y' : 'O', HALF(p, 1))) } for (const v of [-.5, .5]) vein(VEIN(p, v, .3, .76), 4) }
    sep('O', -128, 380, 96, 20, 10, -30); sep('Y', -58, 470, 112, -10, 96, -40); sep('O', -106, 490, 118, 14, 40); sep('Y', -82, 520, 116, -4, 70)
    at('tongue', 100, -40, 1, -26, () => { r('U', B('0,-16! 120,-18 230,-24 300,-50 380,-44 520,0! 380,44 300,50 230,24 120,18 0,16!')); ink(L('60,0 480,0'), 4); ink(O('300,-28 380,-24 440,-10'), 4); ink(O('300,28 380,24 440,10'), 4) })
    r('G', B('-60,40! -50,-20 0,-60 90,-66 240,-48 420,-34 620,-46! 440,18 240,52 60,70 -10,96!')); r('R', B('-20,30! 100,10 300,0 620,-46! 440,18 240,52 60,70 -10,96! -60,40!')); r('O', B('-36,58! 60,44 220,30 400,8! 250,50 60,70 -10,96!')); ink(O('20,-30 160,-32 330,-26'), 4); ink(O('0,-2 90,-14 220,-18'), 4) }), 6) }
  // a second flower looks the other way, a third is still folded in its sheath
  st(1190, 960, [-.8, .8], 6, '1300,1580 1290,1380 1250,1180 1204,990')
  st(330, 650, 1.08, -6, '330,1580 350,1250 330,920 300,680')
  // Sheaths clasp the stems.
  const sheath = (x, y, w, h, m) => { const q = t => B(pts2(t).map(p => Object.assign([x + p[0] * w * m, y + p[1] * h], { corner: p.corner }))); r('G', q('.72,-.2! .98,.1 1.08,.5 1.2,1.1! -1.3,1.1! -1.16,.7 -1.04,.42! -.3,.2 .3,0')); ink(O(pts2('.5,.12 .42,.4 .5,.8').map(p => [x + p[0] * w * m, y + p[1] * h])), 4); ink(O(pts2('-.36,.42 -.3,.7 -.38,1.1').map(p => [x + p[0] * w * m, y + p[1] * h])), 4) }
  bold(() => { sheath(350, 1140, 42, 400, 1); sheath(1282, 1290, 38, 260, -1) }, 4)
  bold(() => at('young', 40, 4, 1, 0, () => { stm('690,1580 700,1450 676,1320', 23, 21); r('G', B('650,1346! 634,1286 664,1240 734,1210 850,1140 970,1050! 900,1180 810,1270 724,1332 688,1360!')); r('R', B('650,1346! 724,1290 840,1200 970,1050! 900,1180 810,1270 724,1332 688,1360!')); ink(O('672,1290 760,1226 870,1144'), 4) }), 5)
  bold(() => { gone(); arch(766, 1625, -46, 366, 180, 24, 'M', 6) }, 5)
}),
scene('passionflower', 'Passionflower', () => {
  bg('S'); pen(5, () => { r('Y', E(750, 750, 690)) })
  const lobes = (x, y, k, a, c, c2) => at('leaf', x, y, k, a, () => { const o = { m: .46, b: .3, q: 1.6 }; for (const [t, l, w, b, C] of [[-58, 330, 170, -24, c2], [58, 330, 170, 24, c2], [0, 460, 200, 0, c]]) { const p = petal(C, 0, 0, 90 + t, l, w, { ...o, bend: b, saw: 7, tooth: [1.05, .97] }); vein(VEIN(p, 0, .04, .9), 5); each(4, i => { for (const s of [-1, 1]) vein(O([p.at(.2 + i * .15, 0), p.at(.27 + i * .15, s * .4), p.at(.33 + i * .15, s * .74)]), 4) }) } })
  // A tendril springs from a leaf joint, swings out in an arch and winds up into a coil.
  const curl = (x, y, X, Y, q, way) => ink(O([[x, y], [x + (X - x) * .34, y + (Y - q - y) * .72], [x + (X - x) * .7, Y - q - 4], ...Array.from({ length: 21 }, (_, i) => pol(X, Y, q * (1 - i / 25), -90 + way * i * 38))]), 9)
  const low = '-40,1128 200,1270 600,1352 1000,1314 1290,1140 1400,880 1540,700', high = '-40,250 160,130 420,70 760,60 1090,90 1320,60 1540,-20'
  curl(...along(low, .17).p, 306, 1412, 54, 1); curl(...along(high, .87).p, 1414, 196, 48, 1)
  bold(() => { stm([along(low, .19).p, [250, 1215], [258, 1146]], 16, 15); stm([along(low, .68).p, [1210, 1120], [1220, 1110]], 16, 15); stm([along(high, .17).p, [130, 230], [138, 290]], 16, 15); stm([along(high, .77).p, [1270, 130], [1262, 190]], 16, 15); stm(low, 19, 18); stm(high, 18, 17) }, 3)
  bold(() => { lobes(256, 1156, .96, 162, 'G', 'M'); lobes(1222, 1120, .94, -72, 'M', 'G'); lobes(134, 286, .65, 0, 'M', 'G') }, 4)
  bold(() => at('pod', 1262, 300, 1, 6, () => { each(3, i => { const p = petal(['M', 'G', 'M'][i], [-34, 34, 0][i], -90, 90, [250, 250, 270][i], [140, 140, 96][i], { m: .5, b: .5, bend: [20, -20, 0][i] }); ink(VEIN(p, 0, .24, .84), 4) }); r('L', B('-60,-92! -34,-126 0,-134 34,-126 60,-92! 40,-52 0,-38 -40,-52')) }), 4)
  const cx = 740, cy = 730
  bold(() => at('flower', cx, cy, [1, .97], 0, () => {
    const o = { m: .52, b: .4, q: 1.9, ruf: .008, f: 5, n: 8 }
    each(5, i => { const p = petal('P', 0, 0, i * 72 - 54, 570, 250, { ...o, bend: i % 2 ? 10 : -8 }); fan(p, [-.4, 0, .4], .66, .92) }); each(5, i => { const p = petal('S', 0, 0, i * 72 - 90, 580, 270, { ...o, bend: i % 2 ? -10 : 10 }); fan(p, [-.4, 0, .4], .66, .92) })
    // The crown: a long outer row of fine wavy filaments, a short inner row over their roots.
    each(36, i => { const g = i * 10; r(i % 2 ? 'L' : 'U', pt(...pol(0, 0, 230, g), g, 214 + (i % 3) * 9, 78, { m: .66, b: .6, tip: 'o', q: 2.6, bend: 10, n: 5 }).sh) })
    each(24, i => { const g = i * 15 + 4; r(i % 2 ? 'P' : 'S', pt(...pol(0, 0, 160, g), g, 142, 74, { m: .66, b: .7, tip: 'o', q: 2.6, bend: 10, n: 5 }).sh) }) }), 6)
  at('heart', cx, cy, [1, .97], 0, () => { r('Y', E(0, 0, 178)); each(48, i => ink(L([pol(0, 0, 165, i * 7.5), pol(0, 0, 175, i * 7.5)]), 3))
    each(5, i => at('stamen', 0, 0, 1, i * 72, () => { ink(L('0,-30 0,-122'), 9); r('O', E(0, -134, 35, 21)); }))
    for (const g of [36, 180, 324]) at('style', 0, 0, 1, g, () => { ink(O('0,-30 0,-66'), 12); r('R', E(0, -82, 21)) }); bold(() => r('G', E(0, 0, 41)), 2); ink(O('-18,-8 0,-18 18,-8'), 4) })
}),
scene('thistles', 'Scottish Thistles', () => {
  bg('K'); pen(4, () => { r('Y', E(1240, 206, 112)); land('L', '-10,860 180,740 340,800 560,670 800,820 1000,700 1200,790 1370,690 1510,770'); land('Y', '-10,1090 380,1010 800,1070 1200,990 1510,1040'); land('S', '-10,1232 400,1212 620,1222 900,1212 1510,1160') })
  const C = p => Object.assign(p, { corner: true })
  const thorn = (x, y, a, l = 30, w = 16) => { const [u, v] = pol(x, y, -4, a); ink([['M', ...pol(u, v, w / 2, a + 90)], ['L', ...pol(u, v, l, a)], ['L', ...pol(u, v, w / 2, a - 90)], ['Z']], 2, true) }
  // A leaf cut deep towards the midrib: every lobe has a small tooth behind its point, both end in spines.
  const spiny = (x, y, a, l, w, c, bend, n = 4) => { const p = pt(x, y, a, l, w, { m: .38, b: .55, tip: 'v', q: 1.5, bend }), d = .78 / n, u0 = i => .08 + d * i
    const sd = s => Array.from({ length: n }, (_, i) => { const u = u0(i); return [p.at(u, s * .34), p.at(u + d * .14, s * .42), C(p.at(u + d * .3, s * .98)), p.at(u + d * .48, s * .86), C(p.at(u + d * .92, s * 1.5)), p.at(u + d * .9, s * .62)] }).flat()
    r(c, B([C(p.at(0, -.6)), ...sd(-1), p.at(.87, -.4), C(p.at(1.03, 0)), p.at(.87, .4), ...sd(1).reverse(), C(p.at(0, .6))])); vein(VEIN(p, 0, .05, .94), 6)
    each(n, i => { const u = u0(i); for (const s of [-1, 1]) { vein(O([p.at(u + d * .1, s * .1), p.at(u + d * .5, s * .55), p.at(u + d * .8, s * 1.1)]), 4); } }) }
  // The head is an egg turned about its axis: g goes around it, v from the stalk (0) to the mouth (1).
  const R = 205, H = 430, egg = (g, v) => { const a = v * 2.4 + .22; return [R * Math.sin(a) ** .8 * Math.sin(g * D), -H * v + 22 * Math.cos(g * D)] }
  const bulb = (rows, n) => { r('G', B([...Array.from({ length: 9 }, (_, i) => egg(-56, i / 8)), ...Array.from({ length: 9 }, (_, i) => egg(56, 1 - i / 8))]))
    for (let j = rows - 1; j >= 0; j--) { const v = -.03 + j * .84 / (rows - 1), st = 160 / n, list = Array.from({ length: n + 1 }, (_, i) => (i - n / 2 + (j % 2 ? .5 : 0)) * st).filter(g => Math.abs(g) < (j === rows - 1 ? 45 : j < rows - 3 ? 60 : j === rows - 2 && rows < 6 ? 46 : 72)).sort((a, b) => Math.abs(b) - Math.abs(a))
      for (const g of list) { const a = egg(g, v), b = egg(g, v + .16), t = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, wide = 2 * Math.max(R * .5, Math.abs(egg(90, v + .12)[0])) * Math.sin(st * D / 2) * (.46 + .54 * Math.cos(g * D)) * 1.4, p = pt(a[0], a[1], t, 940 / rows, wide, { m: .42, b: .5, tip: 'v', q: 1.2, bend: g * .24 }); r((Math.round(g / st * 2) + j * 3 + 40) % 4 < 2 ? 'G' : 'M', p.sh); ink(VEIN(p, 0, .62, .98), 4); if (Math.abs(g) === Math.max(...list.map(Math.abs)) && g && j > 1 && j < rows - (rows < 6 ? 2 : 1)) { const e = p.at(.97, 0), h = t + (g > 0 ? 34 : -34); thorn(e[0], e[1], h, 34, 17) } } } }
  // The brush: a dense tuft of thread-like florets. s goes across it from -1 to 1, q is the way along a floret from the mouth of the
  // bulb; the outer ones arch over. It is drawn in locks of a few florets each, long ones behind, short ones before them.
  const thread = (s, q, neck, lean, arch, len) => { let x = s * neck, y = -H + 60; const n = 14; for (let i = 0; i < n; i++) { const a = -90 + s * (lean + arch * ((i + .5) / n * q / len) ** 1.3); x += q / n * Math.cos(a * D); y += q / n * Math.sin(a * D) } return [x, y] }
  const tuft = (len, locks, each1, neck, lean, arch, cs, k, line = 1, deep = 58, wide = 1) => Array.from({ length: locks }, (_, i) => i).sort((p, q) => Math.abs(q - (locks - 1) / 2) - Math.abs(p - (locks - 1) / 2)).forEach(i => {
    const s0 = wide * (2 * i / locks - 1), ds = wide * 2 / locks / each1, at = (s, q) => thread(s, q, neck, lean, arch, len), top = j => len * (1 - .16 * (s0 + ds * j) ** 2) + [0, 26, -16, 14, -30, 20, -6][(i * each1 + Math.floor(j) * 3 + k) % 7], out = [C(at(s0, 0)), at(s0, len * .4), at(s0 - ds * .1, len * .72)]
    for (let j = 0; j < each1; j++) { const h = top(j + .5); out.push(at(s0 + ds * (j + .08), h - 38), C(at(s0 + ds * (j + .5), h)), at(s0 + ds * (j + .92), h - 38)); if (j < each1 - 1) out.push(C(at(s0 + ds * (j + 1), Math.min(h, top(j + 1.5)) - deep))) }
    out.push(at(s0 + ds * (each1 + .1), len * .72), at(s0 + ds * each1, len * .4), C(at(s0 + ds * each1, 0))); r(cs[(i + k) % cs.length], B(out))
    if (line) { const j = 1 + (i + k) % (each1 - 1), h = Math.min(top(j - .5), top(j + .5)) - deep; vein(O([0, .5, 1].map(v => at(s0 + ds * j, h * (1 - v) + len * .34 * v))), 4) } })
  const ridge = (t, w0, w1, sp, ln) => { bold(() => stm(t, w0, w1), 5); for (const [q, a, b] of ln) ink(O(Array.from({ length: 6 }, (_, i) => { const u = a + i * (b - a) / 5, { p, t: v } = along(t, u), z = (w0 + (w1 - w0) * u) * q; return [p[0] - v[1] * z, p[1] + v[0] * z] })), 4); for (const [u, s] of sp) { const { p, t: v } = along(t, u), q = (w0 + (w1 - w0) * u) + 4; thorn(p[0] - v[1] * q * s, p[1] + v[0] * q * s, Math.atan2(v[0] * s, -v[1] * s) / D - s * 24) } }
  bold(() => { spiny(640, 1392, 172, 580, 176, 'G', -22); spiny(650, 1404, -2, 740, 180, 'M', 20) }, 5)
  // A leaf sits in the joint of each side stem.
  const axil = (x, y, a, l, w, c, bend) => { const p = petal(c, x, y, a, l, w, { m: .42, b: .34, tip: 'v', q: 1.5, bend, saw: 4, tooth: [1.26, .74] }); vein(VEIN(p, 0, .1, .92), 5); each(3, i => { for (const s of [-1, 1]) vein(O([p.at(.2 + i * .2, 0), p.at(.3 + i * .2, s * .5)]), 4) }) }
  bold(() => { axil(650, 1236, -50, 280, 124, 'M', -20); axil(630, 1116, 146, 226, 116, 'M', 24) }, 4)
  ridge('640,1246 800,1238 980,1196 1106,1126 1150,1030', 26, 21, [[.3, -1], [.7, -1], [.86, 1]], [[.1, .3, .8]])
  ridge('630,1090 520,1096 390,1050 304,960 256,866', 23, 18, [[.42, 1], [.6, -1], [.84, 1]], [[-.1, .35, .8]])
  ridge('660,1580 652,1300 610,910', 38, 34, [[.74, 1]], [[-.25, .08, .5], [.2, .4, .92]])
  bold(() => at('open', 610, 930, 1, -3, () => { pen(5, () => { tuft(480, 6, 3, 112, 10, 50, 'PL', 0); tuft(345, 5, 3, 118, 11, 39, 'LP', 1); tuft(232, 3, 3, 126, 12, 28, 'LP', 0, 0) }) }), 3); bold(() => at('bulb', 610, 930, 1, -3, () => bulb(6, 6)), 5)
  bold(() => at('half', 1156, 1044, .76, 8, () => { tuft(450, 5, 3, 122, 11, 48, 'PL', 6, 0, 56); tuft(300, 4, 3, 126, 12, 35, 'LP', 1, 0, 60); bulb(5, 5) }), 5)
  bold(() => at('shut', 254, 884, .58, -24, () => { tuft(270, 2, 3, 92, 3, 16, 'PL', 3, 0, 70); bulb(4, 4) }), 5)
}),
scene('anemones', 'Anemone Gathering', () => {
  bg('Y')
  // far behind the flowers two soft hills
  pen(4, () => at('far', 0, 0, 1, 0, () => { r('S', B('-20,860! 120,770 400,660 700,650 940,690 1200,740 1380,730 1520,680! 1520,1520! -20,1520!')); r('M', B('-20,1170! 220,1130 450,1090 660,1070 860,1005 1100,975 1360,1010 1520,1060! 1520,1520! -20,1520!')) }))
  // Leaves cut fine, like parsley.
  const fern = (x, y, a, l, w, c = 'M', bend = 20, collar = 0) => { const big = l > 340, N = collar || (big ? 6 : 4), p = petal(c, x, y, a, l, big ? w : w * 1.25, { m: .5, b: .4, q: 1.5, bend, saw: N, tooth: collar ? [1.3, .56] : [1.15, big ? .5 : .62] }); vein(VEIN(p, 0, 0, .9), 5); if (big) each(5, i => { for (const s of [-1, 1]) vein(O([p.at(.06 + i * .155, 0), p.at(.12 + i * .155, s * .4), p.at(.17 + i * .155, s * .85)]), 4) }) }
  const o = { m: .6, b: .3, tip: 'o', q: 2.3, ruf: .012, f: 5, n: 8, notch: -.03 }
  // A collar of cut leaves stands out behind each flower; dir and q turn the flower away from us.
  const face = (x, y, k, a, n, c, c2, dir = 0, q = 1, collar = []) => { bold(() => { for (const [g, l] of collar) if (l) fern(x, y, g, l, l * .42, 'M', g % 2 ? 24 : -24, 8); else gone() }, 3); bold(() => tilt('anemone', x, y, k, dir, q, () => at('turned', 0, 0, 1, a, () => {
    each(n, i => { const p = petal(c2, 0, 0, (i + .5) * 360 / n, 300, 196, o); if (q === 1) fan(p, [-.4, 0, .4], .66, .92) }); each(n, i => { const p = petal(c, 0, 0, i * 360 / n, 288, 210, o); fan(p, [-.5, -.17, .17, .5], .56, .9) })
    r('S', B(Array.from({ length: n * 4 }, (_, i) => pol(0, 0, [150, 128, 140, 128][i % 4], i * 90 / n)))); const m = k > 1 ? 26 : k > .8 ? 18 : 12, h = k > .8 ? 58 : 68; each(m, i => { const q = i % 2 ? 106 : 88, g = i * 360 / m; ink(L([pol(0, 0, h, g), pol(0, 0, q, g)]), 3); dot(...pol(0, 0, q, g), 8, 6, g) }); r('L', E(0, 0, h)); each(7, i => dot(...(i ? pol(0, 0, 34, i * 60) : [0, 0]), 7)) })), 5) }
  const side = (x, y, k, a, c, c2) => bold(() => at('side', x, y, k, a, () => { for (const [g, l] of [[190, 0], [-10, 0], [150, 200], [30, 200]]) if (l) fern(0, 30, g, l, 100, 'G', g > 90 && g < 180 || g < 0 ? -30 : 30); else gone(); for (const [t, l] of [[-126, 230], [-54, 230], [-90, 250]]) { const p = petal(c2, 0, 0, t, l, 170, o); fan(p, [-.2, .2], .7, .92) }
    fan(petal(c, -8, 6, -112, 250, 170, { ...o, bend: 40 }), [-.4, 0, .4], .3, .85); fan(petal(c, 8, 6, -66, 250, 170, { ...o, bend: -40 }), [-.4, 0, .4], .3, .85); fan(petal(c2, 0, 10, -88, 210, 170, o), [-.4, 0, .4], .3, .85)
}), 4)
  const stalk = (t, w = 17) => bold(() => stm(t, w + 2, w), 3)
  // The leaves spring from the stems, behind them.
  bold(() => { at('stemleaf', 0, 0, 1, 0, () => { const grow = (x, y, a, l, w, bend) => { const p = petal('G', x, y, a, l, w * 1.25, { m: .55, b: .1, q: 1.5, bend, saw: 5, tooth: [1.15, .66] }); vein(VEIN(p, 0, .1, .9), 5) }
    grow(830, 536, -6, 200, 96, 24); grow(690, 1300, 204, 250, 104, 26); grow(494, 1380, 164, 250, 104, -24); grow(934, 1262, -112, 236, 92, -20); grow(1010, 1470, -122, 210, 92, 14) }) }, 3)
  stalk('700,1560 690,1300 560,800'); stalk('820,1560 930,1270 1080,1070 1150,860'); stalk('760,1560 800,1000 840,330'); stalk('640,1560 540,1420 390,1290 240,1130'); stalk('880,1560 1100,1400 1230,1330'); stalk('600,1000 380,560 270,330'); stalk('1150,860 1262,700 1264,470')
  each(5, gone)
  side(236, 330, .94, -24, 'L', 'P'); side(1262, 420, .9, 22, 'R', 'O'); face(830, 260, .74, 10, 6, 'U', 'L', 90, .7, [[20, 0], [160, 0], [52, 0], [138, 0]])
  face(230, 1130, .66, 30, 6, 'O', 'R', 0, 1, [[196, 0], [82, 0], [16, 0], [118, 0]]); face(1154, 850, .88, 14, 6, 'P', 'L', 150, .72, [[-64, 0], [10, 0], [76, 0], [120, 0], [-30, 0]]); face(1240, 1290, .7, 0, 6, 'U', 'L', 60, .78, [[-20, 0], [174, 0], [128, 0], [28, 0]])
  face(560, 790, 1.2, -8, 7, 'R', 'P', 0, 1, [[196, 0], [226, 0], [-106, 0], [-66, 0], [52, 0], [96, 0]])
}),
scene('dahlias', 'Dinnerplate Dahlia', () => {
  bg('Y')
  bold(() => each(7, i => { const a = [-152, -98, -38, 14, 62, 118, 172][i]; lf(...pol(750, 760, 330, a), a, 560, 350, { c: i % 2 ? 'M' : 'G', bend: i % 2 ? 24 : -24, saw: 9, v: 6, vw: 5, q: 1.3, tooth: [1.06, .97] }) }), 4)
  // Rings of cupped petals, each rolled in along both edges; the rings rise towards the heart.
  bold(() => at('bloom', 750, 770, [1, .97], 0, () => { [[13, 650, 230, 'R', 'O', 0], [13, 535, 200, 'O', 'Y', -6], [11, 415, 180, 'R', 'P', -14], [9, 300, 154, 'O', 'Y', -22], [7, 196, 124, 'R', 'P', -30]].forEach(([n, R, w, c, c2, y], j) => each(n, i => { const a = (i + j * .5) * 360 / n - 90, p = petal(i % 2 ? c2 : c, 0, y, a, R * (1 + .025 * Math.sin(i * 2.4 + j)), w * 1.06, { m: .7, b: .26, q: 1.7, bend: 6 * Math.sin(i * 1.7 + j), n: 8 })
      const u0 = [.66, .6, .54, .46, .42][j]; for (const s of [-1, 1]) ink(O([p.at(u0, s * .5), p.at(u0 + (1 - u0) * .45, s * .56), p.at(u0 + (1 - u0) * .74, s * .5)]), 4); ink(VEIN(p, 0, u0 + .02, u0 + (1 - u0) * .6), 4) }))
    each(5, i => r(i % 2 ? 'O' : 'Y', pt(0, -36, i * 72 - 54, 104, 92, { m: .55, b: .5, q: 2 }).sh)); r('R', B('0,-88! 40,-50 34,-10 0,8 -34,-10 -40,-50')); ink(O('-22,-14 -14,-44 0,-66'), 4) }), 6)
}),
scene('cactusbloom', 'Desert Blooms', () => {
  bg('Y'); pen(4, () => { r('O', E(640, 330, 172)); r('S', puffA(1150, 168, .98)); r('S', puffA(200, 176, .84, -1))
    const mesaP = B('-20,830! -20,470! 40,450! 80,370! 300,370! 340,470! 420,520! 470,620! 640,650! 760,560! 930,560! 970,640! 1520,660! 1520,830!'), mesaL = B('-20,830! -20,650! 90,640! 130,590! 270,590! 320,680! 480,720! 900,720! 960,620! 1010,600! 1040,500! 1250,500! 1290,600! 1400,640! 1440,720! 1520,740! 1520,830!')
    r('P', mesaP); within(mesaP, () => { ink(O('-10,520 120,506 250,518 400,512'), 4); ink(O('56,440 150,430 250,440 326,434'), 4); ink(O('-10,588 160,574 300,586 462,578'), 4); ink(O('680,646 780,652 960,644'), 4); ink(O('126,604 200,610 276,604'), 4); ink(O('1036,606 1150,598 1290,610'), 4); ink(O('-10,772 200,760 420,772 640,764'), 4); ink(O('1020,740 1200,726 1440,738'), 4); ink(L('130,390 126,424'), 4); ink(L('220,390 224,424'), 4); ink(O('770,610 850,602 940,612'), 4) })
    r('L', mesaL); within(mesaL, () => { ink(O('-10,700 120,690 290,704'), 4); ink(O('950,680 1080,664 1270,680 1420,672'), 4); for (const [x, y] of [[1100, 530], [1190, 530], [170, 620]]) ink(O([[x, y], [x - 6, y + 40], [x + 4, y + 76]]), 4) }) })
  pen(5, () => {
    land('O', '-10,800 400,760 800,810 1510,770'); land('S', '-10,1010 400,960 900,1010 1510,950') })
  // A flower from the side: a cup of three rows of petals, the hindmost upright, the outer ones leaning out, a green calyx below.
  const flower = (x, y, k, a, c = 'R', c2 = 'P') => at('flower', x, y, k, a, () => { const one = (C, a, l, w, bend = 0) => { const p = petal(C, a * .3, 0, -90 + a, l, w, { m: .6, b: .3, q: 1.8, bend }); if (Math.abs(a) !== 20) ink(VEIN(p, 0, .5, .84), 4) }
    one(c2, -20, 196, 88); one(c2, 20, 196, 88); one(c, 0, 204, 92); one(c2, -66, 176, 84, -26); one(c2, 66, 176, 84, 26); one(c, -40, 176, 92, -12); one(c, 40, 176, 92, 12); one(c2, 0, 136, 104); r('G', B('-46,-34! -20,-26 0,-44! 20,-26 46,-34! 38,8 0,24 -38,8')) })
  const spines = (x, y, a, q = 24) => { dot(x, y, 5); for (const t of [-100, -50, 0, 50, 100]) ink(L([pol(x, y, 6, a + t), pol(x, y, q - Math.abs(t) * .06, a + t)]), 3.5) }
  const pbud = (x, y, k, a) => at('pbud', x, y, k, a, () => { r('R', B('-40,8! -54,-50 -38,-112 0,-160! 38,-112 54,-50 40,8!')); ink(O('-14,-40 -20,-90 0,-150'), 4); ink(O('18,-30 24,-76 12,-116'), 4); r('G', B('-44,14! -58,-20 -44,-58! -22,-36 0,-62! 22,-36 44,-58! 58,-20 44,14! 0,26')) })
  // Prickly pear: pads grow from the rims of pads.
  const pad = (c, x, y, a, l, w) => { const p = petal(c, x, y, a, l, w, { m: .6, b: .3, tip: 'o', q: 2.3, n: 8 }); for (const [u, v] of [[.24, 0], [.42, -.5], [.44, .46], [.6, 0], [.76, -.56], [.78, .5], [.9, 0]]) spines(...p.at(u, v), a, 22); return p }
  at('pear', 4, 126, .9, 0, () => {
  bold(() => { pad('M', 1150, 680, -98, 310, 230); pad('G', 1230, 790, -48, 320, 230); pad('G', 1060, 890, -146, 300, 220); pad('G', 1110, 960, -86, 360, 270); pad('M', 1180, 1260, -96, 420, 330); const g = Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * D, u = Math.cos(a), q = 96 * (1 + u * .16) * Math.sin(a), h = -40 * D; return [1346 + 142 * u * Math.cos(h) - q * Math.sin(h), 1084 + 142 * u * Math.sin(h) + q * Math.cos(h)] }); r('G', B(g))
    for (const [u, v] of [[-74, 0], [-24, -46], [-20, 42], [30, -4], [78, -48], [80, 40]]) { const h = -40 * D; spines(1346 + u * Math.cos(h) - v * Math.sin(h), 1084 + u * Math.sin(h) + v * Math.cos(h), -40, 22) } }, 5)
  // One wide open, one still a bud with a small one beside it, one half open.
  bold(() => { tilt('open', 1106, 376, 1, -98, .7, () => { each(8, i => { const p = petal(i % 2 ? 'P' : 'R', 0, 0, i * 45 + 14, 176, 116, { m: .62, b: .4, q: 1.7 }); if (i) ink(VEIN(p, 0, .58, .86), 4) }); r('O', E(0, 0, 66)); r('Y', E(0, 0, 36)); each(12, i => ink(L([pol(0, 0, 46, i * 30), pol(0, 0, 57, i * 30)]), 4)) })
    pbud(1392, 520, .82, 10); pbud(1452, 588, 1.02, 40); flower(1424, 1006, .98, 40) }, 4) })
  // Barrel cactus: ribs from the crown to the ground, spines along every ridge, a ring of blossoms.
  bold(() => { const X = 480, top = 720, bottom = 1290, R = 360, rib = (t, u) => [X + R * Math.sin(t) * Math.sin(.42 + u * 2.35) ** .75, top + 40 + (bottom - top - 40) * u + 46 * Math.cos(t) * (u - .15)]
    for (let i = 0; i < 8; i++) { const a = -1.57 + i * .3927, b = a + .3927, side = [0, .14, .28, .42, .56, .7, .85, 1]; r(i % 2 ? 'G' : 'M', B([...side.map((u, k) => Object.assign(rib(a, u), { corner: !k || k === 7 })), ...side.map((u, k) => Object.assign(rib(b, u), { corner: !k || k === 7 })).reverse()])) }
    for (let i = 1; i < 8; i++) each(5, k => { const [x, y] = rib(-1.57 + i * .3927, .2 + k * .165); spines(x, y, -90, 27) }) }, 6)
  // On the crown: one flower wide open, one half open from the side, two buds.
  bold(() => { flower(648, 812, 1.04, 30, 'R', 'O'); pbud(224, 846, 1, -46); pbud(318, 800, 1.34, -20); tilt('wide', 470, 756, 1, 90, .74, () => { each(10, i => { const p = petal(i % 2 ? 'O' : 'R', 0, 0, i * 36 + 18, 178, 104, { m: .62, b: .4, q: 1.7 }); ink(VEIN(p, 0, .62, .88), 4) }); each(8, i => petal('P', 0, 0, i * 45, 112, 82, { m: .6, b: .4, q: 1.7 })); r('Y', E(0, 0, 40)); each(6, i => dot(...pol(0, 0, 22, i * 60), 4)) }) }, 4)
  // The ground closes over the foot of the cactus; pebbles lie in front of it.
  pen(5, () => land('S', '-10,1300 100,1284 180,1262 260,1250 340,1264 430,1244 520,1260 610,1244 700,1258 790,1250 900,1276 1010,1262 1150,1284 1300,1262 1510,1290')); for (const [x, y, u, v] of [[330, 1290, 34, 22], [394, 1306, 26, 18], [560, 1296, 40, 26], [640, 1310, 25, 18]]) bold(() => r('B', E(x, y, u, v)), 1); ink(O('130,1316 200,1324 280,1322'), 4); ink(O('450,1326 520,1332 600,1330'), 4)
  // Rocks with two faces, sunk into the sand.
  bold(() => { const st = (x, y, w, h, m = 1) => at('rock', x, y, [w * m, h], 0, () => { r('B', B('-.5,.06! -.46,-.4! -.2,-.86! .02,-1! .12,-.5! -.02,.12! -.24,.04')); r('O', B('.02,-1! .3,-.8! .42,-.34! .52,.04! .3,.14 -.02,.12! .12,-.5!')) }); st(880, 1310, 230, 150); st(86, 1330, 210, 170, -1); st(730, 1372, 150, 90, -1); st(1330, 1290, 190, 100); st(1060, 1300, 130, 74, -1) }, 3)
  // An agave: outer blades first, the upright ones over them, the heart covered by the smallest.
  at('agave', 238, 262, .8, 0, () => bold(() => { for (const [t, l, w, c] of [[-172, 220, 84, 'G'], [-8, 220, 84, 'M'], [-150, 240, 88, 'M'], [-30, 240, 88, 'G'], [-122, 240, 88, 'G'], [-58, 240, 88, 'M'], [-90, 210, 92, 'G'], [-112, 130, 74, 'M'], [-66, 130, 74, 'M']]) { const p = petal(c, 1190 + Math.cos(t * D) * 34, 1486, t, l, w, { m: .42, b: .56, q: 1.5, bend: (t + 90) * -.14 }); if (l > 140) ink(VEIN(p, 0, .55, .88), 4) } }, 4))
  // Its foot is in the sand, behind a stone.
  pen(5, () => land('S', '1000,1500 1060,1462 1130,1452 1210,1460 1290,1450 1400,1456 1500,1468 1530,1500')); bold(() => { r('B', B('1318,1486! 1330,1436 1374,1412 1414,1420! 1398,1452 1402,1492!')); r('O', B('1414,1420! 1458,1430 1482,1482! 1402,1492! 1398,1452')) }, 3)
  // Ripples of the wind, and strata in the rock of the mesas.
  for (const [x, y, w] of [[250, 1408, 170], [470, 1440, 200], [120, 1452, 150], [800, 1448, 210], [330, 1476, 180], [640, 1482, 150], [960, 1404, 110]]) ink(O([[x - w / 2, y], [x - w / 4, y - 9], [x, y], [x + w / 4, y - 9], [x + w / 2, y]]), 4)
}),
scene('proteas', 'King Protea', () => {
  bg('K'); pen(5, () => { r('S', E(1150, 300, 150)); r('L', B('-20,760! 120,700 278,650! 350,570! 1100,570! 1190,640 1370,740 1520,770! 1520,1010! -20,1010!')); land('Y', '-10,960 420,880 1000,950 1510,870') })
  const leafy = (x, y, a, l, w, c, bend) => lf(x, y, a, l, w, { c, bend, v: 5, m: .6, b: .12, tip: 'o', vw: 4 })
  bold(() => { at('twigleaf', 0, 0, 1, 0, () => leafy(985, 1446, 14, 350, 140, 'M', 24)); stm('752,1500 880,1470 1080,1430 1200,1376', 24, 20); gone(); leafy(740, 1540, 206, 420, 190, 'M', 30); leafy(745, 1310, 198, 520, 200, 'G', 30); leafy(755, 1282, -13, 450, 190, 'G', -30); stm('760,1560 740,1300 750,1000', 34, 30) }, 4)
  bold(() => at('protea', 750, 1060, 1, 0, () => {
    // Slim pointed bracts, row before row, form a cup; the dome of fine florets swells out of it.
    const br = (c, x, a, l, w, bend, y = 0) => { const p = petal(c, x, y, a, l, w, { m: .58, b: .5, tip: 'v', q: 1.7, n: 7, bend }); ink(VEIN(p, 0, .5, .92), 4) }, row = (n, step, l, w, lift, cs, x, y) => Array.from({ length: n }, (_, i) => i - (n - 1) / 2).sort((p, q) => Math.abs(q) - Math.abs(p)).forEach(t => br(cs[Math.round(t + n) % cs.length], t * x, -90 + t * step, l - t * t * lift, w, -t * 3, y))
    row(13, 13.5, 840, 128, 5, 'PR', 12, -20); row(12, 14, 730, 122, 5, 'RS', 14, -10)
    gone(); each(7, gone)
    // The cone: slim pointed florets that lean towards the middle, row before row, the hindmost forming the tuft on top.
    at('cone', 0, 0, 1, 0, () => { for (const [n, x0, y0, x1, y1, drop, w, cs] of [[9, 232, -260, 150, -742, 120, 92, 'OY'], [8, 262, -240, 200, -628, 96, 96, 'YO'], [9, 286, -220, 240, -520, 76, 92, 'OY']]) Array.from({ length: n }, (_, i) => i / (n - 1) * 2 - 1).sort((p, q) => Math.abs(q) - Math.abs(p)).forEach(t => { const X = t * x1 - t * x0, Y = y1 + t * t * drop - y0, i = Math.round((t + 1) / 2 * (n - 1)); const p = petal(cs[i % 2], t * x0, y0, Math.atan2(Y, X) / D, Math.hypot(X, Y), w, { m: .56, b: .5, tip: 'v', q: 1.5, n: 7, bend: t * -44 }); vein(VEIN(p, 0, .62, .93), 4) }) })
    row(11, 15, 470, 120, -5, 'PR', 16, 0); row(10, 16.5, 370, 114, -3, 'SP', 18, 8); row(9, 18, 270, 108, -2, 'RP', 20, 18); row(6, 24, 180, 104, 0, 'SR', 24, 30); r('G', B('-84,2! -40,16 0,8 40,16 84,2! 56,52 0,66 -56,52')) }), 6)
  bold(() => at('bud', 1222, 1356, 1, 26, () => { for (const [a, l, w, c] of [[-122, 210, 90, 'P'], [-58, 210, 90, 'P'], [-104, 270, 100, 'R'], [-76, 270, 100, 'R'], [-90, 290, 100, 'S'], [-124, 150, 80, 'R'], [-56, 150, 80, 'R'], [-106, 180, 90, 'S'], [-74, 180, 90, 'P'], [-90, 120, 84, 'R']]) { const p = petal(c, (a + 90) * .5, 0, a, l, w, { m: .5, b: .5, q: 1.8, bend: (a + 90) * -1.1 }); if (l !== 210) vein(VEIN(p, 0, .5, .88), 4) }
    at('budcup', 0, 0, 1, 0, () => r('G', B('-62,-8! -28,4 0,-4 28,4 62,-8! 44,34 0,48 -44,34'))) }), 5)
}),
scene('meadowwreath', 'Meadow Wreath', () => {
  bg('M'); const C = 750, R = 480, on = (a, q = R) => pol(C, C, q, a)
  // The hoop of withies that carries everything.
  bold(() => { r('B', SEC(C, C, R - 34, R + 34, 0, 180)); r('B', SEC(C, C, R - 34, R + 34, 180, 360)) }, 3);
  // Leaves point outwards and inwards all round, so that the ring is closed.
  const leafy = (a, q, turn, l, w, bend) => lf(...on(a, q), a + turn, l, w, { bend, v: 0, rib: .74, m: .45 })
  bold(() => { const bare = new Set([3, 12, 13, 17, 20, 23]); for (const [n, [a, q, t, l, w, b]] of [[-73, 520, -30, 230, 116, 24], [-73, 520, 34, 220, 112, -24], [-34, 520, 26, 230, 112, -24], [-34, 520, -34, 210, 104, 24], [-4, 500, 30, 230, 112, -24], [33, 500, -36, 240, 112, 24], [33, 500, 44, 220, 108, -24], [66, 500, 28, 250, 116, -24], [66, 490, -34, 250, 112, 24], [80, 500, 4, 232, 108, 20], [103, 500, -8, 226, 108, -20], [116, 500, 24, 250, 116, -24], [116, 490, -40, 240, 110, 24], [147, 500, -36, 230, 112, 24], [147, 500, 34, 240, 112, -24], [181, 500, 38, 230, 112, -24], [181, 500, -40, 230, 112, 24], [214, 500, -30, 230, 112, 24], [214, 500, 30, 230, 112, -24], [246, 520, -34, 210, 108, 24], [181, 420, 204, 170, 100, 24], [181, 420, 154, 170, 100, -24], [214, 420, 180, 170, 100, 20], [-2, 420, 152, 170, 100, -24], [-2, 420, 208, 170, 100, 24], [33, 420, 180, 170, 100, 20], [147, 420, 180, 170, 100, 20], [-35, 420, 170, 170, 100, 20], [66, 420, 160, 160, 96, 20], [112, 420, 200, 160, 96, 20]].entries()) if (!bare.has(n)) leafy(a, q, t, l, w, b) }, 3)
  const wheat = (a, q, turn, k) => bold(() => at('wheat', ...on(a, q), k, a + turn, () => { ink(L('-20,0 200,0'), 9); for (let i = 2; i >= 0; i--) for (const s of [-1, 1]) r((i + (s > 0)) % 2 ? 'Y' : 'O', pt(i * 66, s * 4, s * 30, 104, 58, { m: .5, b: .3, q: 2 }).sh); r('Y', PET(190, 0, 0, 0, 104, 58)) }), 2)
  wheat(-35, 560, -22, .8); at('wheat', 0, 0, 1, 0, () => each(7, gone)); wheat(214, 540, -32, .8)
  // Berries sit apart on short side stalks of one twig.
  const berries = (a, q, turn, k) => { at('twig', ...on(a, q), k, a + turn, () => { ink(O('-60,0 20,-6 74,0'), 9); ink(O('74,0 120,-26 150,-78'), 7); ink(O('74,0 130,8 196,0'), 7); ink(O('74,0 116,32 150,78'), 7) }); bold(() => at('berries', ...on(a, q), k, a + turn, () => { for (const [x, y] of [[150, -78], [150, 78], [196, 0]]) { r('R', E(x, y, 35)); dot(x + 12, y - 10, 5) } }), 3) }
  berries(-2, 540, -30, .9); berries(147, 540, -26, .95)
  const daisy = (a, q, k, turn, sq = 1, c = 'Y', h = 'O', n = 11) => bold(() => at('daisy', ...on(a, q), [k, k * sq], turn, () => { each(n, i => { const p = petal(c, 0, 0, i * 360 / n, 140, 76, { m: .66, b: .5, tip: 'o', q: 2.3, n: 5 }); vein(VEIN(p, 0, .5, .84), 3) }); r(h, E(0, 0, 46)); each(8, i => dot(...pol(0, 0, 30, i * 45), 4)) }), 4)
  // Cornflower: fringed trumpets stand around a clear heart.
  const corn = (a, q, k, turn) => bold(() => at('corn', ...on(a, q), k, turn, () => { r('L', E(0, 0, 116)); each(8, i => { const g = i * 45, e = (z, t) => Object.assign(pol(0, 0, z, g + t), { corner: true }); r('U', B([e(40, -18), pol(0, 0, 84, g - 9), e(136, -21), e(124, -12), e(152, -7), e(130, 0), e(152, 7), e(124, 12), e(136, 21), pol(0, 0, 84, g + 9), e(40, 18)])) }); r('Y', E(0, 0, 52)); each(7, i => dot(...(i ? pol(0, 0, 31, i * 60) : [0, 0]), 4)) }), 2)
  const cup = (a, q, k, turn) => bold(() => at('cup', ...on(a, q), k, turn, () => { each(5, i => { const p = petal(i % 2 ? 'Y' : 'O', 0, 0, i * 72, 96, 92, { m: .62, b: .3, tip: 'o', q: 2.4, n: 6 }); vein(VEIN(p, 0, .55, .85), 3) }); r('G', E(0, 0, 24)); each(8, i => dot(...pol(0, 0, 33, i * 45), 4)) }), 4)
  const poppy = (a, q, k, turn) => bold(() => at('poppy', ...on(a, q), k, turn, () => { for (const [t, l, w, c] of [[-88, 176, 290, 'O'], [176, 168, 250, 'R'], [4, 170, 256, 'R'], [92, 166, 280, 'O']]) { const p = petal(c, 0, 0, t, l, w, { m: .62, b: .2, tip: 'o', q: 2.3, ruf: .03, f: 9, n: 11 }); fan(p, [-.6, -.3, 0, .3, .6], .5, .92) } each(16, i => { ink(L([pol(0, 0, 38, i * 22.5), pol(0, 0, i % 2 ? 72 : 60, i * 22.5)]), 3); dot(...pol(0, 0, i % 2 ? 72 : 60, i * 22.5), 5) }); r('G', E(0, 0, 40)); each(2, i => ink(L([pol(0, 0, 30, i * 90), pol(0, 0, -30, i * 90)]), 4)) }), 5)
  // From the side: a fan of rays over a green cup.
  const half = (a, q, k, turn, c = 'S', c2 = c) => bold(() => at('half', ...on(a, q), k, a + 90 + turn, () => { for (const t of [-3, 3, -2, 2, -1, 1, 0]) { const p = petal(t % 2 ? c2 : c, t * 8, -6, -90 + t * 25, 150 - Math.abs(t) * 6, 70, { m: .66, b: .5, tip: 'o', q: 2.3, n: 5 }); vein(VEIN(p, 0, .45, .84), 3) } r('G', B('-46,-10! -30,-30 0,-38 30,-30 46,-10! 34,26 0,44 -34,26')); ink(O('-20,-20 -16,6 -6,28'), 4); ink(O('20,-20 16,6 6,28'), 4) }), 4)
  const pbud = (a, q, k, turn) => bold(() => at('pbud', ...on(a, q), k, a + 90 + turn, () => { stm('0,150 -6,90 0,40', 15, 15); r('G', B('0,-70! 42,-44 48,12 0,56 -48,12 -42,-44')); r('R', B('4,-60! 26,-20 20,20 -2,46! -14,0')) }), 4)
  pbud(113, 590, 1.05, 14); pbud(65.5, 590, 1.05, -12)
  corn(14, 476, 1.2, 8); corn(230, 504, 1, 2); cup(-18.5, 486, 1.24, 10); half(128, 446, 1.12, 4, 'O', 'Y'); half(197.5, 438, 1.1, -12, 'P', 'R')
  daisy(-52, 482, 1.26, 10); daisy(48, 470, 1.06, 30, .84, 'P', 'Y'); daisy(163, 476, 1.16, -28, .86, 'L', 'Y')
  poppy(-94, 480, 1.1, -8)
  // the second poppy is seen plainly from the side, its cup open to the middle of the wreath
  bold(() => { gone(); at('sideways', 750, 1340, 1.06, -4, () => { const o = { m: .68, b: .2, tip: 'o', q: 2.3, ruf: .03, f: 9, n: 11 }; fan(petal('O', 0, 0, -90, 246, 300, o), [-.6, -.3, 0, .3, .6], .78, .94); fan(petal('R', -4, 0, -128, 236, 210, { ...o, bend: 54 }), [-.5, -.15, .2, .55], .42, .92); fan(petal('R', 4, 0, -52, 236, 210, { ...o, bend: -54 }), [-.55, -.2, .15, .5], .42, .92); fan(petal('O', 0, 6, -90, 190, 230, { ...o, m: .74 }), [-.55, -.2, .2, .55], .4, .9); r('G', B('-34,-6! 0,-26 34,-6! 24,24 0,32 -24,24')) }) }, 5)
  bold(() => at('butterfly', 758, 816, .69, 10, () => { pairInk(O('10,-116 22,-180 62,-228'), 6); pairInk(E(65, -232, 6), 6, true)
    const hind = B('14,0! 130,6 214,60 210,140 150,176 140,232! 104,190 40,110 14,60!'), fore = B('14,-50! 70,-170 200,-250 292,-240! 296,-150 230,-40 130,16 14,10!'), wing = (sh, draw) => { for (const s of [1, -1]) at('wing', 0, 0, [s, 1], 0, () => { r('U', sh); within(sh, draw); ink(sh) }) }
    wing(hind, () => { r('Y', B('24,14! 90,24 130,66 110,110 60,100 24,50!')); r('O', E(166, 70, 27)); r('O', E(150, 134, 25)) }); wing(fore, () => { r('O', B('30,-50! 80,-140 150,-170 150,-90 100,-30 30,-10!')); r('Y', B('172,-176! 216,-206 256,-196 226,-150 180,-120!')); r('Y', B('166,-92! 210,-128 248,-130 214,-66 150,-32!')); ink(O('60,-44 100,-90 136,-150'), 4) })
    // Abdomen, thorax and head, each a part of its own.
    r('B', B('0,0 20,10 24,50 16,110 0,146 -16,110 -24,50 -20,10')); at('thorax', 0, 0, 1, 0, () => { r('Y', E(0, -18, 30, 50)); for (const s of [-1, 1]) dot(s * 27, -100, 9); r('B', E(0, -92, 30, 29)) }) }), 5)
}),
]
