import { ARCH, B, E, FUR, L, O, P, PET, Q, RR, STAR, T, along, at, bg, blades, bold, bricks, cloud, daisy, dot, each, ink, land, mush, pairInk, pen, planks, r, rnd, scallops, scene, ticks, tree, tulip, within } from '../kit.mjs'
// ---- helpers of this file: feathers, feet, eyes, leaves and bark
const mix = (a, t) => { if (!Array.isArray(a)) return a; if (a.length < 2) return a[0]; const f = Math.min(a.length - 1 - 1e-9, Math.max(0, t * (a.length - 1))), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i) }
const TF = (sh, x, y, a) => { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); return sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(x + v[i] * c - v[i + 1] * n, y + v[i] * n + v[i + 1] * c); return q }) }
// A feather with its root at x, y, pointing at a; tip 0 is round, 1 pointed; bend curves it to its right.
const FE = (x, y, a, l, w, tip = 0, bend = 0, root = .28) => { const q = (u, v) => [u * l, v * w + bend * l * u * u], z = (p, s) => p + (s - p) * tip; return TF([['M', ...q(0, -root)], ['C', ...q(.25, -.46), ...q(.52, -.54), ...q(.76, -.45)], ['C', ...q(z(.92, .87), z(-.39, -.37)), ...q(z(1, .95), z(-.26, -.12)), ...q(1, 0)], ['C', ...q(z(1, .95), z(.26, .12)), ...q(z(.92, .87), z(.39, .37)), ...q(.76, .45)], ['C', ...q(.52, .54), ...q(.25, .46), ...q(0, root)], ['Z']], x, y, a) }
const SHAFT = (x, y, a, l, bend = 0, from = .1, to = .82) => TF(O([0, .25, .5, .75, 1].map(k => from + (to - from) * k).map(u => [u * l, bend * l * u * u])), x, y, a)
// n feathers rooted along a way; length, width, direction and bend may change along it. rev: the first one lies on top.
const row = (cs, way, n, l, w, a, { rev = false, shaft = 0, tip = 0, bend = 0, from = 0, to = 1, root = .28 } = {}) => each(n, k => { const i = rev ? n - 1 - k : k, t = n > 1 ? i / (n - 1) : .5, [x, y] = along(way, from + (to - from) * t).p, L1 = mix(l, t), A = mix(a, t), b = mix(bend, t); r(cs[i % cs.length], FE(x, y, A, L1, mix(w, t), tip, b, root)); if (shaft) ink(SHAFT(x, y, A, L1, b, shaft), 4) })
// A black eye with a light in it.
const look = (x, y, q, u = -.32, v = -.34) => ink([...E(x, y, q), ...E(x + u * q, y + v * q, -q * .33, q * .33)], 1, true)
// Webbed foot seen from the front, standing at x, y.
const web = (x, y, k, f = 1, c = 'O', rot = 0) => at('web', x, y, [k * f, k], rot, () => { r(c, B('-16,-30! -40,-8 -92,14! -78,34 -56,26! -40,44 -14,34! 8,48 36,30! 44,34 58,18! 40,-6 16,-30!')); ink(O('-10,-22 -34,4 -56,22'), 4); ink(O('0,-20 -4,8 -13,30'), 4); ink(O('8,-20 24,4 36,26'), 4) })
// The foot of a walking bird, seen from the side, its toes to the right.
const claws = (x, y, k, f = 1, c = 'O') => at('claws', x, y, [k * f, k], 0, () => { r(c, B('-16,-30! -20,-8 -46,2 -84,12! -52,26 -24,20! -6,30 14,56 48,66! 44,42 34,20! 70,28 128,26! 92,4 44,-6 16,-30!')); ink(O('-20,2 -46,10 -70,13'), 4); ink(O('6,2 20,26 38,52'), 4); ink(O('22,0 60,12 104,20'), 4) })
const HALF = u => Math.sin(Math.PI * Math.min(1, u) ** .78) * .5 * (1 - .12 * u)
// A leaf with a bent midrib and side veins; with c2 its two halves are areas of their own.
const LF = (x, y, a, l, w, c = 'G', { c2 = 0, bend = 0, v = 4 } = {}) => {
  const q = (u, s) => [u * l, s * w + bend * l * u * u], us = [0, .1, .24, .4, .58, .76, .9, 1], side = s => us.map(u => q(u, s * HALF(u))), mid = us.map(u => q(u, 0))
  const cor = p => p.map((e, i) => { const z = [...e]; if (i === 0 || i === p.length - 1) z.corner = true; return z })
  const up = cor(side(-1)), lo = cor(side(1)), m = cor(mid), put = sh => TF(sh, x, y, a)
  if (c2) { r(c, put(B([...up, ...m.slice(1, -1).reverse()]))); r(c2, put(B([...lo, ...m.slice(1, -1).reverse()]))) } else { r(c, put(B([...up, ...lo.slice(1, -1).reverse()]))); ink(put(O(us.slice(0, -1).map(u => q(u, 0)))), 5) }
  each(v, i => { const u = .16 + i * .62 / Math.max(1, v), e = u + .13; for (const s of [-1, 1]) ink(put(O([q(u, 0), q((u + e) / 2 - .01, s * HALF(e) * .4), q(e, s * HALF(e) * .74)])), 4) })
}
// A split leaf of the jungle: lobes with cuts towards the midrib.
const MON = (x, y, a, l, w, c = 'G', n = 4) => {
  const side = s => { const p = []; each(n, i => { const u = i / n, h = z => s * w * .5 * Math.sin(Math.PI * Math.min(.97, .16 + z * .8) ** .9); p.push([(u + .02) * l * .94, h(u)], [(u + .13) * l * .96, h(u + .12) * 1.06], [(u + .23) * l * .98 + 8, h(u + .22) * .96]); if (i < n - 1) { const z = [(u + .15) * l, h(u + .2) * .42]; z.corner = true; p.push(z) } }); return p }
  const tip = [l, 0], root = [0, 0]; tip.corner = root.corner = true; const put = sh => TF(sh, x, y, a)
  r(c, put(B([root, [-l * .06, -w * .2], ...side(-1), tip, ...side(1).reverse(), [-l * .06, w * .2]]))); ink(put(O([[0, 0], [l * .5, 0], [l * .93, 0]])), 5)
  each(n, i => { for (const s of [-1, 1]) ink(put(O([[(i / n + .04) * l, 0], [(i / n + .1) * l, s * w * .12], [(i / n + .16) * l, s * w * .5 * Math.sin(Math.PI * (.16 + (i / n + .14) * .8) ** .9) * .74]])), 4) })
}
// Bark or grain: broken lines that run along the way.
const bark = (way, w, n, k = 4, len = .13) => each(n, i => { const u = ((i * .618) % 1) * (1 - len), o = ((i % 5) - 2) * .34 + rnd(-.08, .08), l = len * rnd(.6, 1); ink(O([0, .33, .66, 1].map(z => { const t = u + z * l, { p, t: d } = along(way, t), h = mix(w, t) * o + (z === .33 ? 4 : z === .66 ? -3 : 0); return [p[0] - d[1] * h, p[1] + d[0] * h] })), k) })
const limb = (c, way, w, n = 14, len = .13) => { r(c, T(way, w, 0, 1, false)); bark(way, w, n, 4, len) }
// A wide open bloom with five ruffled petals and a pillar of stamens.
const hibiscus = (x, y, q, a = 0, c = 'P', c2 = 'R', c3 = 'Y') => at('hibiscus', x, y, q / 100, a, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r(c, B('4,0! 26,-40 58,-62 80,-60 88,-42 102,-34 100,-14 108,4 98,20 94,42 76,46 62,58 30,38')); ink(O('30,-12 52,-24 72,-30'), 4 ); ink(O('32,2 56,2 80,-2'), 4); ink(O('30,14 50,22 68,24'), 4) })); r(c2, STAR(0, 0, 36, 5, .5, 0)); at('pillar', 0, 0, 1, 20, () => { r(c3, B('-8,-9 40,-14 78,-16 88,0 78,14 40,10 -8,9')); each(3, i => ink(L([[44 + i * 15, -12], [46 + i * 15, -25]]), 4)); each(3, i => ink(L([[44 + i * 15, 10], [46 + i * 15, 23]]), 4)) }) })
// A palm or fern frond: leaflets in pairs along a bent rib.
const frond = (way, n, l, w, cs = ['G'], turn = 52, rib = 7) => { each(n, i => { const t = (i + .6) / (n + .2), { p, t: d } = along(way, t), a = Math.atan2(d[1], d[0]) * 180 / Math.PI, q = mix(l, t); for (const s of [-1, 1]) r(cs[(i + (s > 0 ? 1 : 0)) % cs.length], FE(p[0], p[1], a + s * mix(turn, t), q, w, 1, s * -.12, .06)) }); const { p, t: d } = along(way, 1); r(cs[0], FE(p[0], p[1], Math.atan2(d[1], d[0]) * 180 / Math.PI, mix(l, 1), w, 1)); ink(O(way), rib) }
// Small open cups that hint at breast feathers.
const fluff = (t, k = 22, w = 4) => { for (const [x, y] of t.trim().split(/\s+/).map(q => q.split(',').map(Number))) ink(O([[x - k, y - k * .5], [x - k * .4, y + k * .35], [x + k * .45, y + k * .3], [x + k, y - k * .55]]), w) }
// An oak leaf with round lobes, an acorn on its stalk.
const oak = (x, y, a, l, c = 'G') => { const s = [[.1, .05], [.2, .2], [.27, .3], [.35, .13], [.44, .32], [.52, .4], [.6, .17], [.69, .32], [.77, .34], [.84, .14], [.93, .17]], p = [[0, 0], ...s.map(([u, h]) => [u * l, -h * l * .82]), [l * 1.02, 0], ...s.slice().reverse().map(([u, h]) => [u * l, h * l * .82])]; p[0].corner = true; r(c, TF(B(p), x, y, a)); ink(TF(O([[0, 0], [l * .5, l * .02], [l * .88, 0]]), x, y, a), 5); for (const [u, h] of [[.12, .28], [.36, .5], [.56, .74]]) for (const s of [-1, 1]) ink(TF(L([[u * l, 0], [h * l, s * l * .2]]), x, y, a), 4) }
const acorn = (x, y, k, a = 0) => at('acorn', x, y, k, a, () => { ink(O('0,-116 6,-90 0,-60'), 9); r('S', B('-50,-6! -52,50 -24,92 0,112! 24,92 52,50 50,-6!')); ink(O('-24,30 -22,56 -10,78'), 4); r('B', B('-64,4! -66,-34 -34,-62 0,-66 34,-62 66,-34 64,4! 30,16 -30,16')); for (const [u, v] of [[-36, -14], [0, -10], [36, -14], [-18, -36], [18, -36]]) ink(O([[u - 13, v - 7], [u, v + 5], [u + 13, v - 7]]), 4) })
const PP = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace('!', '').split(',').map(Number)) : t
// A quill from its root to its tip: widest in the middle, so that neighbors overlap and only the tips stand apart.
const QL = (x, y, u, v, w, tip = .4, bend = 0, root = .3) => { const l = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x) * 180 / Math.PI, q = (s, t) => [s * l, t * w + bend * l * 4 * s * (1 - s)]
  return TF([['M', ...q(0, -root)], ['C', ...q(.14, -.42), ...q(.34, -.5), ...q(.55, -.5)], ['C', ...q(.76, -.5), ...q(1 - .1 * tip, -.36 + .3 * tip), ...q(1, 0)], ['C', ...q(1 - .1 * tip, .36 - .3 * tip), ...q(.76, .5), ...q(.55, .5)], ['C', ...q(.34, .5), ...q(.14, .42), ...q(0, root)], ['Z']], x, y, a) }
const QS = (x, y, u, v, bend = 0, from = .4, to = .86) => { const l = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x) * 180 / Math.PI; return TF(O([0, .33, .66, 1].map(k => from + (to - from) * k).map(s => [s * l, bend * l * 4 * s * (1 - s)])), x, y, a) }
// Feathers side by side from one way (the roots) to another (the tips). bar: short bars across them.
const fan = (cs, roots, tips, n, w, { tip = .35, bend = 0, shaft = 0, rev = false, root = .3, bar = 0 } = {}) => each(n, k => { const i = rev ? n - 1 - k : k, t = n > 1 ? i / (n - 1) : .5, a = along(roots, t).p, b = along(tips, t).p, z = mix(bend, t), W = mix(w, t); r(cs[i % cs.length], QL(...a, ...b, W, mix(tip, t), z, root)); if (shaft) ink(QS(...a, ...b, z, shaft), 4); each(bar, j => { const s = .42 + .46 * j / Math.max(1, bar - 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); ink(TF(O([-1, 0, 1].map(v => [s * l + (v ? -7 : 5), v * W * .4 * Math.sqrt(Math.max(.1, 1 - Math.max(0, (s - .5) / .5) ** 2)) + z * l * 4 * s * (1 - s)])), ...a, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), 6) }) })
// One foot of a perching bird closed around a branch: three toes that spread from the leg, the middle one longest.
const perch = (x, y, k = 1, f = 1, c = 'O', rot = 0) => at('perch', x, y, [k * f, k], rot, () => { for (const [a, l, u] of [[30, 66, -20], [-26, 58, 20], [3, 88, 0]]) at('toe', u * 1.15, -10, 1, a, () => { ink(B(`-10,${l - 14}! -12,${l + 10} 6,${l + 32}! 10,${l + 10} 11,${l - 14}!`), 3, true); r(c, B(`-18,-30! -23,${l * .3} -20,${l - 14} 0,${l} 20,${l - 14} 23,${l * .3} 18,-30!`)); ink(O(`-15,${l * .42} 0,${l * .5} 15,${l * .42}`), 4) }) })
// A twig with leaves on short stalks, left and right in turn.
const spray = (way, n, l, w, cs = ['G'], { stem = 10, turn = 46, v = 3, end = true, from = .16 } = {}) => { const q = PP(way), last = q.at(-1), d = along(way, 1).t; if (end) LF(...last, Math.atan2(d[1], d[0]) * 180 / Math.PI, l * .9, w * .9, cs[0], { v }); each(n, i => { const t = from + (.9 - from) * i / Math.max(1, n - 1), { p, t: e } = along(way, t), a = Math.atan2(e[1], e[0]) * 180 / Math.PI + (i % 2 ? turn : -turn), s = [p[0] + Math.cos(a * Math.PI / 180) * 22, p[1] + Math.sin(a * Math.PI / 180) * 22]; ink(L([p, s]), 8); LF(...s, a, l * (1 - t * .18), w * (1 - t * .18), cs[(i + 1) % cs.length], { v, bend: i % 2 ? -.08 : .08 }) }); ink(O(way), stem) }
// Snow lying on a way (a branch, a rail): soft on top, dripping below.
const snow = (way, h = 26, n = 5, c = 'M') => { const N = 14, up = [], lo = []; each(N + 1, i => { const { p, t: d } = along(way, i / N), e = Math.sin(Math.PI * i / N) ** .5; up.push([p[0] + d[1] * h * e * (1 + .25 * Math.sin(i * 1.9)), p[1] - d[0] * h * e * (1 + .25 * Math.sin(i * 1.9))]) }); each(2 * n + 1, i => { const { p, t: d } = along(way, i / (2 * n)), e = i % 2 ? h * .62 : h * .12; lo.push([p[0] - d[1] * e, p[1] + d[0] * e]) }); up[0].corner = true; up.at(-1).corner = true; r(c, B([...up, ...lo.slice(1, -1).reverse()])) }
// A hibiscus: five wavy petals that overlap, a throat, and a slim curved column with its anthers.
const bloom = (x, y, q, a = 0, c = 'P', c2 = 'R', c3 = 'Y') => at('bloom', x, y, q / 100, a, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r(c, B('0,-8! 18,-34 44,-56 70,-58 84,-44 100,-40 100,-20 110,-4 100,14 100,32 82,40 68,52 44,42 20,22 0,8!')); if (i) { ink(O('26,-14 50,-26 74,-32'), 4); ink(O('28,-2 58,-6 86,-6'), 4); ink(O('26,10 48,18 70,24'), 4) } })); r(c2, STAR(0, 0, 44, 5, .56, 34)); r(c3, T('0,0 34,-14 66,-10 92,8', [13, 12, 12, 14])); for (const [u, v] of [[64, -32], [84, -26], [106, -8], [62, 14], [80, 26]]) dot(u, v, 5) })
// The small feathers of a shoulder: smooth above, n round lobes below; `low` runs from the end of `top` back to its start.
const cap = (c, top, low, n, d = 26) => { const a = PP(top).map(q => [...q]); a[0].corner = true; a.at(-1).corner = true; const p = [...a]; each(n, i => { const A = along(low, i / n).p, Z = along(low, (i + 1) / n).p, l = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1, nx = (A[1] - Z[1]) / l * -d, ny = (Z[0] - A[0]) / l * -d; for (const u of [.25, .5, .75]) p.push([A[0] + (Z[0] - A[0]) * u + nx * (u === .5 ? 1 : .8), A[1] + (Z[1] - A[1]) * u + ny * (u === .5 ? 1 : .8)]); if (i < n - 1) { const z = [...Z]; z.corner = true; p.push(z) } }); r(c, B(p)) }
// Soft open arcs of water around something that stands in it.
const rings = (x, y, w, n = 2, k = 5) => each(n, i => { const q = w * (1 + i * .42), h = q * .2; ink(O([[x - q, y - h * .2], [x - q * .8, y + h * .55], [x - q * .3, y + h]]), k); ink(O([[x + q * .02, y + h * 1.02], [x + q * .6, y + h * .8], [x + q * .96, y + h * .25], [x + q * .94, y - h * .25]]), k) })
const teasel = (x, y, h, a) => at('teasel', x, y, 1, a, () => { ink(O([[0, 20], [8, -h * .5], [0, -h]]), 9); r('O', FE(3, -h * .3, -35, 100, 40, 1, -.15)); r('B', FE(3, -h * .3, -145, 100, 40, 1, .15)); r('O', B(`-40,${-h}! -50,${-h - 60} -34,${-h - 124} 0,${-h - 150} 34,${-h - 124} 50,${-h - 60} 40,${-h}! 0,${-h + 16}`)); within(B(`-40,${-h}! -50,${-h - 60} -34,${-h - 124} 0,${-h - 150} 34,${-h - 124} 50,${-h - 60} 40,${-h}! 0,${-h + 16}`), () => each(7, i => { ink(L([[-60, -h - 120 + i * 34], [60, -h - 200 + i * 34]]), 4); ink(L([[-60, -h - 200 + i * 34], [60, -h - 120 + i * 34]]), 4) })); r('M', B(`-48,${-h - 92}! -44,${-h - 140} 0,${-h - 172} 44,${-h - 140} 48,${-h - 92}! 28,${-h - 104} 12,${-h - 84} -8,${-h - 104} -28,${-h - 82}`)); for (const s of [-1, 1]) { ink(O([[0, -h + 14], [s * 44, -h + 4], [s * 74, -h - 40], [s * 78, -h - 84]]), 6); ink(O([[0, -h + 14], [s * 30, -h + 26], [s * 62, -h + 20], [s * 88, -h - 10]]), 5) } })
// Fluffy chick seen from the side: one round outline for head and body, short beak, stubby wing, small feet.
const puff = (x, y, k, f, { peck = 0, c = 'Y', c2 = 'S' } = {}) => at('puff', x, y, [k * f, k], 0, () => {
  for (const u of [-26, 22]) { ink(O([[u, 70], [u + 4, 100]]), 9); ink(O([[u - 20, 112], [u + 4, 100], [u + 34, 110]]), 8); ink(O([[u + 4, 100], [u + 10, 118]]), 8) }
  bold(() => { r('O', TF(B('-14,-24! 26,-14 58,6! 24,20 -14,24!'), ...(peck ? [120, 18, 48] : [86, -84, 0]))); r(c, FUR(peck ? '110,-24! 88,-52 52,-58 20,-50 -30,-66 -80,-50 -112,-6 -96,46 -44,76 20,76 62,54 96,48 122,20!' : '92,-104! 72,-138 30,-146 -8,-122 -22,-80 -60,-62 -100,-30 -106,26 -64,70 0,80 54,62 84,20 80,-24 94,-62!', 30, 9, .7)) }, 3)
  r(c2, B(peck ? '30,-10! -20,-30 -66,-18! -50,18 -10,28 26,14' : '30,-14! -20,-34 -72,-24! -54,20 -10,36 26,18')); ink(O(peck ? '-40,4 -14,12 6,6' : '-44,2 -16,12 6,6'), 4); peck ? look(88, -14, 11, .3) : look(54, -92, 12, .3) })
// Ripples around a swimming bird: arcs that open to the sides.
const wake = (x, y, w, n = 2, k = 5) => each(n, i => { const q = w * (1 + i * .4), h = q * .17; ink(O([[x - q, y], [x - q * .78, y + h * .6], [x - q * .4, y + h * .95], [x - q * .1, y + h]]), k); ink(O([[x + q * .14, y + h], [x + q * .5, y + h * .84], [x + q * .84, y + h * .46], [x + q, y]]), k) })
// ---- slim feet and long legs
// Three slim toes over the front of a perch; draw them before the body, so that belly feathers cover their roots.
const toes = (x, y, k = 1, rot = 0, c = 'O') => at('toes', x, y, k, rot, () => { for (const [a, l, u] of [[30, 62, -17], [-30, 62, 17], [0, 78, 0]]) at('toe', u, -20, 1, a, () => { ink(B(`-8,${l - 10}! -8,${l + 12} 3,${l + 27}! 9,${l + 10} 9,${l - 10}!`), 2, true); r(c, B(`-13,-30! -16,${l * .4} -15,${l - 12} 0,${l + 2} 15,${l - 12} 16,${l * .4} 13,-30!`)); ink(O(`-13,${l * .5} 0,${l * .58} 13,${l * .5}`), 4) }) })
// A long leg from the belly to the ankle and on to the foot, round at the joint.
const stilt = (c, a, b, w = 22) => { const p = [...PP(a), ...PP(b).slice(1)], [x, y] = PP(b)[0], h = w * .5; r(c, T(p, [w * 1.05, w * .72, w * .74, w * .55, w * .6], 0, 1, true)); ink(O([[x - h, y - 9], [x, y - 2], [x + h, y - 9]]), 4); ink(O([[x - h, y + 9], [x, y + 16], [x + h, y + 9]]), 4) }
// Grass in front: blades of all heights that lean apart, back ones first.
const grass = (x, y, w, h, n, cs = ['G', 'M']) => at('grass', x, y, 1, 0, () => { for (const k of [0, 1]) each(n - k, i => { const t = n - k > 1 ? (i + k * .5) / (n - 1) - .5 : 0, l = h * (k ? .62 : 1) * (1 - Math.abs(t) * .5) * rnd(.82, 1.08); r(cs[(i + k) % cs.length], FE(t * w, 20, -90 + t * 62 + rnd(-6, 6), l, Math.min(58, 26 + l * .1), 1, t * .22, .2)) }) })
// Soft breast feathers in staggered rows, each row over the one below it; cut them with within().
const plumage = (cs, x, y, w, h, q) => { const n = Math.ceil(h / (q * .82)); for (let j = n; j >= 0; j--) for (let i = -1; i <= w / q + 1; i++) r(cs[(i + j + 40) % cs.length], FE(x + (i + (j % 2 ? .5 : 0)) * q, y + (j - 1) * q * .82, 90, q * 1.5, q * 1.16, .25)) }
// ---- legs, swan heads and teasels
// Points of a text turned, scaled and moved, to be used in an outline.
const setBirdsA = (t, x, y, k, f, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return t.trim().split(/\s+/).map(z => { const [u, v] = z.replace('!', '').split(',').map(Number); return `${(x + f * k * (u * c - v * s)).toFixed(1)},${(y + k * (u * s + v * c)).toFixed(1)}${z.endsWith('!') ? '!' : ''}` }).join(' ') }
// A swan's head that looks to the right: skull and throat for the body's outline, then mask, knob, a slim bill, eye.
const SKULLBirdsA = '70,42! 54,48 44,72', NAPEBirdsA = '-56,60 -62,20 -50,-24 -18,-52 24,-54 60,-36 86,-12!'
const swanfaceBirdsA = (x, y, k, f, a) => at('face', x, y, [k * f, k], a * f, () => { r('O', B('74,-22! 110,-10 160,10 208,24! 226,34 226,52 210,58! 160,56 110,50 70,42!')); ink(O('96,28 150,38 206,44'), 4); ink(L('132,14 146,19'), 6); ink(B('20,-14! 44,-34! 56,-54 82,-58 100,-42 102,-20! 92,-6 90,18 96,48! 70,42! 50,16'), 3, true); look(8, -12, 13, .3) })
// A toadstool with gills under its cap and a ring round its foot; h is its height.
const stoolB = (x, y, h, c, a = 0) => at('stool', x, y, h / 200, a, () => { r('S', B('-22,-120! -20,-60 -34,-14 -30,4! 30,4! 34,-14 20,-60 22,-120!')); r('S', B('-94,-112! -40,-130 40,-130 94,-112! 50,-90 -50,-90')); each(7, i => { const u = -66 + i * 22; ink(L([[u * .45, -122], [u, -96 - Math.abs(u) * .1]]), 4) }); r('S', B('-23,-84! 0,-78 23,-84! 34,-58! 12,-64 -10,-54 -32,-60!')); r(c, B('-100,-108! -88,-162 -40,-200 20,-204 78,-172 100,-108! 50,-126 -50,-126')); for (const [u, v, p, q] of [[-52, -146, 15, 13], [0, -172, 19, 15], [50, -150, 16, 15]]) r('Y', E(u, v, p, q)) })
// A clump of foliage hinted at by open scallops.
const leafyB = (t, k = 24, w = 4) => { for (const [x, y] of PP(t)) ink(O([[x - k * 1.5, y + k * .2], [x - k, y - k * .5], [x - k * .3, y], [x + k * .3, y - k * .7], [x + k, y - k * .1], [x + k * 1.6, y + k * .25]]), w) }
// Only the tips of three toes, curled over the front edge of a perch; the belly drawn after them covers their roots.
const tipsB = (x, y, k = 1, rot = 0, c = 'O') => at('tips', x, y, k, rot, () => { for (const [u, a, l] of [[-43, 8, -4], [43, -8, -4], [0, 0, 6]]) at('tip', u, l, 1, a, () => { ink(B('-10,30! -9,50 3,66! 10,50 11,30!'), 2, true); r(c, B('-20,-60! -23,6 -17,32 0,40 17,32 23,6 20,-60!')); ink(O('-20,8 0,15 20,8'), 4) }) })
// A round tree with clumps in its crown; h is its height.
const treeB = (x, y, h, c = 'G', f = 1) => at('tree', x, y, [h / 400 * f, h / 400], 0, () => { r('B', B('-34,6! -20,-60 -18,-180! 20,-180! 18,-60 36,6!')); r(c, B('-60,-132! -120,-124 -156,-160 -146,-204! -176,-240 -150,-296 -108,-300! -96,-360 -30,-392 20,-368! 70,-388 124,-350 118,-296! 168,-282 176,-220 142,-194! 150,-150 104,-122 62,-134! 20,-112 -30,-114')); leafyB('-70,-230 30,-300 70,-200 -30,-166', 20, 4) })
// A twig from one point to another, slightly bent, broken off at both ends, with a line of grain.
const twigB = (c, x, y, u, v, w = 30, bend = 0) => { const l = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x) * 180 / Math.PI, h = w / 2, f = s => bend * 4 * s * (1 - s), q = (s, t) => [s * l, t + f(s)], z = p => { p.corner = true; return p }
  r(c, TF(B([z(q(0, -h * .9)), q(.3, -h), q(.7, -h * .84), z([l - 16, -h * .5]), z([l + 14, h * .1]), z([l - 8, h * .62]), q(.7, h * .84), q(.3, h), z([4, h * .95]), z([-14, h * .2])]), x, y, a)); ink(TF(O([.14, .34, .56].map(s => q(s, 2))), x, y, a), 4) }
// Small cups in rows, cut to an outline: short feathers or down.
const cupsBirdsA = (cl, x0, y0, x1, y1, q, k = 4) => within(cl, () => { for (let y = y0, j = 0; y < y1; y += q * .8, j++) for (let x = x0 + (j % 2) * q / 2; x < x1; x += q) ink(O([[x - q * .3, y - q * .16], [x, y + q * .16], [x + q * .3, y - q * .16]]), k) })
// A flamingo's bent bill: thick at the face, a sharp kink, a dark tip (x runs from the middle of the page to the bird's front).
const billBirdsA = f => at('bill', 750, 0, [f, 1], 0, () => { r('S', B('-26,420! 2,444 14,478 12,512! -16,524 -44,516 -62,500! -80,474 -80,438! -53,427')); r('E', B('12,512! 10,552 -10,592 -44,620! -56,592 -62,552 -62,500! -44,516 -16,524')); ink(O('-76,456 -48,474 -28,504 -28,548 -42,606'), 4) })
// Holly: a leaf with spines, a sprig of them.
const hollyBirdsA = (x, y, a, l, w, c = 'G') => { const up = [[0, 0]]; for (const [u, h] of [[.14, .34], [.3, .2], [.42, .5], [.56, .26], [.68, .42], [.82, .14]]) up.push([u * l, h * w]); const cor = p => Object.assign(p, { corner: true }), p = [cor([0, 0]), ...up.slice(1).map(([u, v], i) => i % 2 ? [u, -v] : cor([u, -v])), cor([l, 0]), ...up.slice(1).reverse().map(([u, v], i) => i % 2 ? cor([u, v]) : [u, v])]; r(c, TF(B(p), x, y, a)); ink(TF(O([[0, 0], [l * .5, l * .02], [l * .86, 0]]), x, y, a), 5); for (const u of [.26, .5]) for (const s of [-1, 1]) ink(TF(L([[u * l, 0], [(u + .13) * l, s * w * .26]]), x, y, a), 4) }
// A crane's small head for the outline of the whole bird, looking to the right: forehead over crown to nape, and throat to bill.
const CROWNBirdsA = '38,-20! 16,-35 -18,-34 -42,-10 -48,24', THROATBirdsA = '2,40 20,32 38,22!'
const craneheadBirdsA = (x, y, k, f, a, bill = 210) => at('cranehead', x, y, [k * f, k], a, () => { r('O', B(`38,-21! ${bill * .5},-15 ${bill + 40},4! ${bill * .5},20 38,23!`)); ink(L([[44, 2], [bill * .86, 4]]), 4); look(12, -5, 9, .3) })
// A puffin's leg and webbed foot in one outline, its toes to the right.
const paddleBirdsA = (x, y, k = 1) => at('paddle', x, y, k, 0, () => { r('O', B('-17,-120! -15,-40 -34,-10 -72,14! -50,25 -26,20! -10,42 22,52! 36,40 44,30! 78,42 116,34! 86,4 42,-14 16,-40 18,-120!')); ink(O('-8,-28 -30,0 -54,14'), 4); ink(O('2,-26 6,10 18,38'), 4); ink(O('12,-28 48,8 94,26'), 4); ink(O('-15,-46 0,-40 16,-46'), 4) })
// ---- helpers of the second set (birdsB)
// A perching foot: a short shank out of the belly feathers, three slim toes that spread from it and curl over the branch.
const gripBirdsB = (x, y, k = 1, f = 1, rot = 0, c = 'B') => at('grip', x, y, [k * f, k], rot, () => {
  for (const [t, u, v, a] of [['0,-10 -30,-12 -52,4 -58,28', -58, 28, 12], ['0,-10 30,-12 52,4 60,26', 60, 26, -12], ['0,-10 2,14 3,40 1,62', 1, 62, 0]]) { ink(TF(B('-8,-6! -10,16 2,36! 9,16 8,-6!'), u, v, a), 2, true); r(c, T(t, [24, 24, 22, 17], 0, 1, true)); ink(TF(O('-9,-16 0,-10 9,-16'), u, v, a), 4) }
  r(c, B('-13,-124! -12,-40 -20,-14! -10,4 10,4 20,-14! 12,-40 13,-124!')); ink(O('-11,-40 0,-34 11,-40'), 4) })
// A slim fish along a way (its head at the start, or at the end with rev): one outline with a forked tail, an eye, a gill.
const eelBirdsB = (c, way, w, rev = false, tail = 26, gill = .17) => at('eel', 0, 0, 1, 0, () => { const N = 22, up = [], lo = [], q = t => along(way, rev ? 1 - t : t), k = rev ? -1 : 1, off = (t, h) => { const { p, t: d } = q(t); return [p[0] - d[1] * h * k, p[1] + d[0] * h * k] }, H = t => w / 2 * Math.min(1, .22 + 2.6 * Math.sqrt(t)) * (t < .55 ? 1 : 1 - .68 * ((t - .55) / .45) ** 1.3), cor = p => Object.assign(p, { corner: true })
  each(N, i => { const t = .87 * i / (N - 1); up.push(off(t, -H(t))); lo.unshift(off(t, H(t))) }); cor(up.at(-1)); cor(lo[0]); const nose = off(0, 0), m = off(.93, 0)
  r(c, B([nose, ...up.slice(1), cor(off(1, -tail)), cor(m), cor(off(1, tail)), ...lo.slice(0, -1)]))
  dot(...off(gill * .5, -w * .1), 4); ink(O([off(gill, -H(gill) * .96), off(gill + .035, 0), off(gill, H(gill) * .96)]), 4) })
// A fish along a bent way, its head at the start: n names the pattern (0 scales, 1 bars, 2 a side line with spots).
const troutBirdsB = (way, w, n, c, c2, c3 = 'S', up = 1) => at('trout', 0, 0, 1, 0, () => { const N = 20, cor = p => Object.assign(p, { corner: true }), q = (t, h) => { const { p, t: d } = along(way, t); return [p[0] - d[1] * h * up, p[1] + d[0] * h * up] }, H = t => w / 2 * (t < .4 ? Math.sin(Math.PI / 2 * Math.min(1, (t + .015) / .4) ** .62) : 1 - .74 * Math.sin(Math.PI / 2 * (t - .4) / .46) ** 1.6), at0 = (t, h) => q(t, h * H(t))
  r(c2, B([cor(at0(.28, -.9)), q(.36, -w * .7), cor(q(.5, -w * .84)), q(.52, -w * .6), cor(at0(.6, -.8))])); r(c2, B([cor(at0(.54, .8)), q(.6, w * .54), cor(q(.7, w * .7)), q(.7, w * .46), cor(at0(.74, .7))]))
  const a = [], b = []; each(N, i => { const t = .02 + .84 * i / (N - 1); a.push(at0(t, -1)); b.unshift(at0(t, 1)) }); cor(a.at(-1)); cor(b[0]); const o = B([q(0, 0), ...a, ...b]); r(c, o)
  within(o, () => { if (n === 0) for (let i = 0; i < 9; i++) for (let j = -2; j < 3; j++) { const t = .32 + i * .06, v = (j + (i % 2) * .5) * w * .24; ink(O([q(t - .02, v - w * .12), q(t + .025, v), q(t - .02, v + w * .12)]), 4) }
    if (n === 1) each(3, i => { const t = .33 + i * .16; r(c3, B([cor(q(t, -w)), q(t + .025, 0), cor(q(t, w)), cor(q(t + .085, w)), q(t + .11, 0), cor(q(t + .085, -w))])) })
    if (n === 2) { r(c3, B([cor(q(.1, w * .12)), q(.4, w * .14), q(.7, w * .06), cor(q(.95, 0)), cor(q(.95, w)), cor(q(.1, w))])); for (const [t, v] of [[.34, -.2], [.44, -.3], [.46, -.08], [.56, -.2], [.66, -.1]]) dot(...q(t, v * w), 5) }
    r(c3 === 'S' ? 'S' : c2, B([cor(q(-.1, -w)), cor(q(.2, -w)), q(.255, 0), cor(q(.2, w)), cor(q(-.1, w))])) }); ink(o)
  r(c2, B([cor(at0(.82, -1.06)), q(.92, -w * .3), cor(q(1.0, -w * .56)), q(.965, 0), cor(q(1.0, w * .5)), q(.92, w * .28), cor(at0(.82, 1.06)), q(.795, 0)])); ink(O([q(.87, -w * .1), q(.95, -w * .3)]), 4); ink(O([q(.87, w * .1), q(.95, w * .28)]), 4)
  r(c2, B([cor(q(.29, w * .06)), q(.36, w * .02), cor(q(.47, w * .2)), q(.42, w * .34), cor(q(.31, w * .2))])); const e = q(.115, -w * .1); look(e[0], e[1], Math.max(9, w * .09), .3); ink(O([q(.012, w * .06), q(.05, w * .13), q(.08, w * .12)]), 4) })
export default [
scene('toucan', 'Toucan in the Canopy', () => {
  bg('M'); pen(5, () => { r('Y', E(1120, 330, 235))
    MON(-60, 150, 14, 480, 400, 'G')
    spray('1540,90 1400,150 1290,130 1180,200', 3, 240, 118, ['G', 'M']); spray('1540,840 1450,740 1370,700 1300,590', 3, 240, 118, ['G', 'M']) 
    spray('-40,1040 80,980 170,890 270,840', 3, 230, 114, ['G', 'M']) })
  const B0 = '-40,1250 300,1190 760,1150 1120,1180 1540,1060'
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['E', 'U'], '960,1040 1080,1060', '910,1440 1130,1450', 4, [92, 84], { tip: .1, shaft: .55 })), 5)
  pen(6, () => { spray('500,1200 560,1290 540,1390', 2, 200, 104, ['G', 'M']); spray('1210,1190 1290,1280 1310,1380', 2, 190, 100, ['M', 'G'], { from: .5 }) })
  bold(() => limb('B', B0, [52, 60, 56, 50, 40], 18), 4)
  bold(() => { perch(806, 1134, 1.1, 1, 'O', 4); perch(946, 1142, 1.08, -1, 'O', 2) }, 2)
  bold(() => at('toucan', 0, 0, 1, 0, () => {
    r('E', B('730,330! 800,270 900,290 965,390 1010,520 1085,680 1120,860 1090,1040 1060,1110 1000,1090 940,1110 880,1070 810,1092 760,1030 705,930 690,790 710,650 740,560!'))
    r('S', B('735,330! 800,360 850,440 880,560 860,700 790,790 700,800! 690,740 700,640 735,550!'))
    r('R', B('700,800! 790,790 860,700 882,566! 906,660 890,770 820,860 702,876!'))
    r('O', B('722,350! 770,330 830,370 846,440 810,510 742,540!')); look(778, 428, 25)
    r('Y', B('735,330! 640,262 500,236 360,276 250,390 196,560! 262,496 360,462 520,452 640,456 742,462!'))
    r('O', B('742,462! 640,456 520,452 360,462 262,496! 330,548 460,582 600,580 742,546!'))
    r('E', B('735,330! 716,322 700,310! 690,400 692,470 700,553! 720,552 742,546! 748,440!'))
    r('R', B('690,304! 560,262 420,288 300,390 250,476! 300,430 420,350 560,330 688,360!'))
    r('E', B('250,390 210,470 196,560! 262,496 300,478! 310,420 290,376!'))
    each(7, i => ink(L([[350 + i * 46, 464 - i * 1.5], [360 + i * 46, 492 - i * 1.5]]), 4))
    fan(['U', 'E'], '920,900 1010,880 1090,860', '1060,1230 1110,1240 1140,1140', 3, 92, { tip: .4, shaft: .45, rev: true })
    fan(['E', 'U'], '890,760 990,760 1080,790', '940,1040 1030,1050 1110,1010', 3, 120, { tip: .2, shaft: .5 })
    fan(['U', 'E'], '890,660 980,650 1060,690', '880,900 980,920 1090,900', 3, 122, { tip: .1 }); fan(['E', 'U'], '900,600 960,600 1020,620', '868,760 960,790 1060,770', 3, 116, { tip: .1 })
    cap('U', '856,690 858,620 900,566 960,556 1026,590 1076,690', '1076,690 966,690 856,690', 3, 30); fluff('780,960 830,1010 760,900', 20)
  }), 5)
  bold(() => { bloom(230, 1190, 170, -30); bloom(1370, 1120, 145, 170, 'P', 'R', 'Y') }, 3)
}),
scene('flamingos', 'Flamingo Hearts', () => {
  bg('K'); pen(5, () => { r('S', E(750, 560, 480)); r('Y', E(750, 560, 385)); land('M', '-10,900 200,850 420,890 750,860 1100,895 1300,850 1510,900'); land('U', '-10,960 1510,950'); for (const [x, y, w] of [[110, 1090, 80], [1420, 1080, 70], [770, 1282, 60]]) ink(O([[x - w, y], [x - w * .4, y - 9], [x + w * .3, y + 7], [x + w, y - 3]]), 5) })
  // long bars of evening cloud, and the rest of the flock far out on the lagoon
  pen(5, () => { r('M', B('-20,190! 60,150 150,168 220,130 330,150 400,196! 300,214 160,206 -20,232!')); r('M', B('1520,130! 1420,96 1340,120 1240,104 1150,150 1090,186! 1220,204 1380,190 1520,206!')); r('M', B('-20,420! 60,396 130,410 210,446! 120,462 -20,470!'))
    // two of the flock, drawn whole: neck and body one line, two legs, far out in the shallows
    const far = (x, y, k, f) => at('far', x, y, [k * f, k], 0, () => {
      for (const t of ['-6,-96 -4,-48 -6,0', '16,-96 26,-52 14,-2']) ink(O(t), 7)
      r('P', B('-104,-112! -74,-156 -24,-178 24,-172 40,-182 34,-206 18,-236 20,-272 44,-296 74,-290 88,-268! 100,-246 98,-222! 82,-228 72,-246 66,-264! 50,-268 44,-252 54,-222 70,-190 66,-150 40,-112 0,-94 -50,-96!'))
      ink(O('-70,-128 -30,-150 14,-140'), 4); ink(O('-50,-112 -14,-122 20,-116'), 4); ink(B('88,-268! 102,-246 98,-220! 84,-226 78,-242!'), 2, true); for (const q of [1, 1.5]) ink(O([[-50 * q, 2], [0, 12 * q], [58 * q, 2]]), 4) })
    far(664, 1040, .74, 1); far(846, 1192, .86, -1) })
  const leg = (t, w) => r('P', T(t, w, 0, 1, true)), knee = (x, y) => { ink(O([[x - 14, y - 10], [x, y - 4], [x + 14, y - 10]]), 4); ink(O([[x - 14, y + 8], [x, y + 14], [x + 14, y + 8]]), 4) }
  bold(() => at('left', -30, 0, 1, 0, () => {
    fan(['R', 'P'], '300,890 340,930', '120,1010 180,1070', 3, 84, { tip: .5 })
    // the lifted leg: feathered thigh, down and back to the ankle, folded there, the foot hangs loose
    r('P', B('536,930! 536,1000 524,1056 510,1090! 498,1110 502,1130 520,1140! 560,1174 600,1210 626,1238! 640,1262 642,1300! 658,1286 668,1310! 682,1290 704,1296! 700,1256 684,1228 656,1212! 620,1180 580,1144 548,1112! 554,1094 548,1078! 570,1020 604,980 622,930!')); ink(O('508,1094 524,1100 546,1082'), 4); ink(O('520,1136 530,1120 548,1114'), 4); ink(O('646,1236 656,1258 666,1290'), 4); ink(O('630,1234 642,1228 652,1214'), 4)
    leg('454,960 458,1060 458,1140 456,1220 456,1310 456,1400', [38, 17, 18, 14, 14, 16]); knee(458, 1140);
    r('P', B('724,424! 720,350 670,300 590,290 520,340 490,430 500,540 550,640 590,720 570,790! 470,770 360,800 260,870 190,960! 300,1010 430,1020 560,990 650,920 680,830 670,730 620,620 570,530 556,440 580,376 630,360 664,390 672,440!'))
    at('wing', 4, 18, 1, 0, () => { fan(['E', 'R'], '420,880 370,870 330,880', '190,1060 140,1020 120,960', 3, 76, { tip: .7 }); fan(['R', 'P'], '520,850 440,820 370,830', '330,1050 250,1020 200,950', 4, 92, { tip: .3, shaft: .55, bend: -.05 }); fan(['O', 'R'], '560,830 490,790 420,800', '450,990 370,960 310,900', 3, 104, { tip: .1, bend: -.05 }); cap('P', '392,846 424,784 510,758 592,790 606,890', '606,890 510,890 392,846', 3, 26) })
    billBirdsA(1); look(664, 356, 14, .3)
  }), 5)
  bold(() => at('right', 34, 0, 1, 0, () => {
    fan(['R', 'P'], '1190,900 1160,940', '1370,1020 1310,1080', 3, 84, { tip: .5 })
    leg('1090,970 1096,1060 1100,1130 1096,1200 1090,1270 1084,1360', [40, 17, 18, 14, 14, 16]); knee(1100, 1130); leg('970,960 966,1070 968,1140 960,1220 954,1300 950,1400', [42, 17, 18, 14, 14, 16]); knee(968, 1140);
    r('P', B('776,424! 780,350 830,300 910,290 980,340 1010,430 1000,540 950,640 910,720 940,790! 1040,770 1150,810 1240,880 1300,970! 1200,1010 1070,1020 940,990 850,920 820,830 830,730 880,620 930,530 944,440 920,376 870,360 836,390 828,440!'))
    fan(['E', 'R', 'E'], '1090,880 1100,790 1120,700 1130,620', '1390,890 1410,770 1380,630 1300,510', 6, [96, 88], { tip: .5, shaft: .55, bend: -.08 }); fan(['O', 'R'], '1050,890 1070,790 1100,700 1120,620', '1280,890 1300,780 1280,670 1230,560', 5, [96, 86], { tip: .15, bend: -.06 }); fan(['P', 'O'], '1010,890 1040,800 1080,700 1110,620', '1180,900 1200,800 1190,690 1180,580', 4, [104, 92], { tip: .1, bend: -.05 })
    cap('P', '960,880 966,800 1010,720 1060,650 1110,590 1170,536', '1170,536 1130,660 1090,760 1050,890 960,880', 5, 20)
    billBirdsA(-1); look(836, 356, 14, -.3)
  }), 5)
  fluff('530,360 490,450 510,560 570,650 610,760 974,360 1014,450 994,560 934,650 894,760 934,900', 17)
  for (const [x, y] of [[427, 1408], [984, 1408], [1118, 1368]]) for (const q of [1, 1.75]) { const w = 36 * q, h = 10 * q; ink(O([[x - 16, y - h * .9], [x - w, y - h * .3], [x - w * .9, y + h * .6], [x, y + h + 3], [x + w * .9, y + h * .6], [x + w, y - h * .3], [x + 16, y - h * .9]]), 5) }
  pen(6, () => { for (const [x, a, h] of [[70, -2, 420], [190, 4, 250], [1450, 3, 460], [1370, -3, 290]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-20, 0, -98, h * .85, 50, 1, -.06)); r('G', FE(26, 0, -80, h * .66, 48, 1, .08)); ink(L([[0, 0], [0, -h]]), 8); r('B', RR(-22, -h - 20, 44, 130, 22)); ink(L([[0, -h - 20], [0, -h - 56]]), 6) }) })
  bold(() => at('lily', 776, 1420, .68, 0, () => { r('G', B('10,30! -120,-10 -190,40 -120,90 20,100 170,80 210,30 120,-10!')); ink(O('10,34 -70,40 -150,46'), 4); row(['P', 'S'], '-50,10 60,10', 5, [110, 160, 110], 78, [-165, -15], { tip: .7 }); row(['S', 'P'], '-26,30 36,30', 2, 110, 74, [-115, -65], { tip: .7, rev: true }) }), 2)
}),
scene('penguins', 'Penguin Parade', () => {
  bg('U'); pen(5, () => {
    // northern light: three curtains that hang from the same wind
    r('L', B('-20,200! 160,120 330,140 520,60 720,16 900,66 1100,20 1300,56 1520,-20! 1520,100! 1320,160 1120,120 920,170 730,120 540,170 350,250 170,230 -20,310!'))
    r('M', B('-20,310! 170,230 350,250 540,170 730,120 920,170 1120,120 1320,160 1520,100! 1520,200! 1330,250 1130,216 930,262 740,212 560,250 370,310 180,310 -20,390!'))
    for (const t of ['70,216 150,184 220,176', '600,96 690,66 760,64', '1000,92 1100,70 1180,78', '1380,96 1440,82', '110,290 180,270 250,276', '640,186 720,164 800,176', '1200,170 1280,192 1360,190', '420,262 480,240']) ink(O(t), 4)
    for (const [x, y, q] of [[90, 80, 34], [340, 60, 26], [1450, 300, 26], [1040, 330, 24], [600, 330, 20], [240, 420, 18]]) ink(STAR(x, y, q, 4, .3), 5)
    const berg = (out, c, sides, cracks) => { const o = P(out); r(c, o); within(o, () => { for (const [k, q] of sides) r(k, P(q)) }); ink(o); for (const q of cracks) ink(L(q), 4) }
    berg('-30,860 -30,430 50,340 120,390 180,470 230,640 330,860', 'M', [['K', '50,340 120,390 110,560 20,640 -30,560 -30,430'], ['S', '110,560 180,470 230,640 330,860 160,860 90,700']], ['90,700 60,860'])
    berg('600,760 660,560 720,520 770,400 830,340 900,430 1000,470 1060,620 1200,760', 'M', [['L', '770,400 830,340 850,500 790,600 720,520'], ['S', '830,340 900,430 1000,470 960,600 850,500'], ['L', '960,600 1000,470 1060,620 1200,760 1000,760']], ['790,600 760,740'])
    berg('1230,860 1290,600 1360,540 1420,400 1480,360 1540,420 1540,860', 'M', [['L', '1290,600 1360,540 1390,700 1310,780'], ['S', '1420,400 1480,360 1540,420 1540,700 1450,660']], ['1390,700 1420,840'])
    land('S', '-10,800 180,770 400,790 560,740 760,650 960,600 1150,660 1300,740 1510,760')
    land('K', '-10,960 260,900 520,930 800,860 1100,920 1510,880') })
  land('S', '-10,1130 300,1080 700,1120 1100,1070 1510,1120')
  // the rest of the parade comes down the slope in single file
  const small = (x, y, h, f = 1) => at('small', x, y, [h / 200 * f, h / 200], 0, () => { ink(B('-30,-14! -46,4 -30,6 40,6 56,2 40,-10!'), 3, true); r('E', B('30,-168! 24,-196 -6,-200 -20,-176 -28,-146 -48,-110 -54,-60 -44,-16 -26,0! 30,0! 50,-30 54,-80 42,-124 30,-150!')); r('S', B('20,-140! 2,-112 -2,-60 10,-6! 30,-4! 47,-32 50,-80 40,-122!')); ink(B('28,-178! 50,-172 66,-162! 46,-162 29,-162!'), 2, true); ink(O('-22,-126 -40,-86 -52,-40!'), 4); ink(O('-52,-40! -30,-60 -12,-104'), 4) })
  pen(4, () => { for (const q of [[888, 634, 112, -1], [818, 668, 126, -1], [738, 714, 142, -1]]) small(...q) })
  const foot = (x, y, a = 0, k = .86) => at('foot', x, y, k, a, () => { for (const [u, v] of [[128, 24], [160, 8]]) ink(B([[u - 14, v - 10], [u + 26, v + 6], [u - 14, v + 10]]), 2, true); r('O', B('-44,-80! -56,-16 -44,20! 20,32 84,42 136,38! 146,28 150,18 168,14! 146,-20 90,-44 44,-80!')); ink(O('-6,-14 50,8 128,28'), 4); ink(O('34,-34 92,-14 150,12'), 4) })
  // the leader, seen from the front, turns the head to wait for the others
  bold(() => at('lead', 1168, 1340, 1.06, 0, () => {
    for (const f of [-1, 1]) at('fin', 0, 0, [f, 1], 0, () => { const w = f < 0 ? B('80,-720! 140,-700 186,-610 222,-490 246,-340! 190,-370 146,-440 110,-560!') : B('80,-720! 146,-690 194,-580 226,-440 240,-290! 180,-330 140,-430 110,-560!'); r('E', w); ink(O(f < 0 ? '176,-560 200,-480 218,-410' : '182,-540 202,-440 214,-360'), 4) })
    web(-86, -14, 1.02, 1); web(86, -14, 1.02, -1)
    const b = B('-62,-872! -40,-916 14,-930 62,-902 80,-845 92,-770 130,-690 172,-580 204,-400 196,-220 154,-84 104,-14! 50,4 -50,4 -104,-14! -154,-84 -196,-220 -204,-400 -172,-580 -130,-690 -92,-760 -58,-822!')
    r('E', b); within(b, () => {
      r('O', B('24,-840! 26,-872 46,-880 62,-850 66,-800 104,-730! 60,-700 40,-776'))
      const front = B('-96,-752! -30,-724 40,-728 100,-752! 138,-640 160,-500 170,-350 160,-190 116,-50 90,30! -90,30! -116,-50 -160,-190 -170,-350 -160,-500 -138,-640'); r('S', front)
      within(front, () => r('Y', B('-200,-800! 200,-800! 200,-650! 120,-630 50,-590 0,-570 -50,-590 -120,-630 -200,-650!'))) }); ink(b)
    fluff('-70,-500 20,-520 96,-480 -110,-400 -20,-410 70,-390 -80,-300 20,-300 116,-280 -100,-190 -10,-200 84,-170 -40,-100 50,-80', 20)
    r('E', B('-62,-872! -120,-868 -180,-848 -222,-812! -170,-826 -110,-832 -58,-822!')); ink(O('-64,-842 -120,-846 -196,-826'), 4); look(-22, -870, 12, -.3)
  }), 5)
  // one of the old ones bows to the little one
  bold(() => at('bow', 318, 1310, 1.06, 0, () => {
    foot(70, -8, -4); r('E', B('-120,-150! -170,-70 -222,6! -150,8 -60,-20!')); foot(-44, 4)
    const b = B('220,-782! 224,-818 192,-860 130,-874 60,-842 -20,-772 -92,-680 -150,-540 -182,-380 -180,-220 -150,-110 -106,-30! -40,2 40,2 100,-22! 156,-96 196,-220 206,-380 188,-530 160,-630 150,-690 172,-734!')
    r('E', b); within(b, () => { cupsBirdsA(b, -240, -640, 80, 20, 54); r('O', B('134,-800! 116,-826 92,-812 80,-770 50,-700 20,-640! 80,-600 116,-700 130,-760')); const front = B('168,-730! 110,-716 62,-660 36,-560 30,-420 44,-260 70,-120 76,30! 300,30! 300,-730!'); r('S', front); within(front, () => r('Y', B('0,-800! 300,-800! 300,-560! 190,-560 120,-580 20,-640!'))); }); ink(b)
    fluff('100,-500 156,-440 90,-400 150,-340 100,-290 160,-240 110,-180 130,-100', 20)
    r('E', B('220,-782! 262,-742 294,-688 306,-612! 268,-660 226,-700 172,-734!')); ink(O('214,-738 252,-706 282,-662'), 4); look(170, -806, 12, .3)
    const w = B('-64,-664 0,-656 26,-600 4,-486 -66,-366 -160,-268 -226,-226! -192,-330 -140,-460 -104,-590'); r('E', w); for (const t of ['-50,-600 -90,-480 -140,-370', '-10,-600 -36,-500 -100,-380', '-150,-330 -190,-270']) ink(O(t), 4)
  }), 5)
  // the chick looks up to them
  bold(() => at('chick', 738, 1384, [-1.08, 1.08], 0, () => {
    foot(66, -10, -4, .72); foot(-52, 6, 0, .72)
    r('B', B('84,-350! 140,-336 196,-280 218,-214! 170,-214 110,-230 90,-250!'))
    const b = FUR('74,-524_! 50,-560 0,-566 -44,-540 -62,-490! -84,-420 -126,-330 -146,-210 -122,-80 -60,-14_! 60,-14! 118,-80 142,-200 126,-320 92,-400 74,-462!', 50, 19, .45); r('B', b)
    r('S', B('-60,-340! -20,-330 6,-290 -10,-220 -70,-170 -130,-150! -124,-220 -100,-290'))
    r('E', B('66,-540! 104,-552 150,-580! 132,-526 100,-498 66,-482!')); ink(O('76,-510 110,-526 138,-562'), 4); look(34, -512, 13, .3)
    for (const t of ['40,-420 60,-396', '0,-430 14,-404', '80,-350 96,-322', '30,-340 44,-312', '100,-250 108,-220', '50,-250 60,-220', '94,-150 90,-120', '30,-160 34,-130', '-20,-110 -20,-80', '50,-90 48,-62', '-70,-100 -74,-72', '-30,-440 -34,-412']) ink(L(t), 4)
  }), 5)
  for (const t of ['420,1400 500,1412 580,1400', '900,1430 980,1440 1060,1428', '60,1190 110,1200 150,1192']) ink(O(t), 5)
  // blocks of ice in front
  const ice = (x, y, k, f) => at('ice', x, y, [k * f, k], 0, () => { r('K', P('-150,40 -140,-60 -60,-130 50,-110 130,-40 160,40')); r('M', P('-140,-60 -60,-130 50,-110 -10,-40')); r('L', P('-10,-40 50,-110 130,-40 160,40 10,40')) })
  bold(() => { ice(90, 1480, 1, 1); ice(1420, 1490, .8, -1) }, 3)
}),
scene('swans', 'Swan Lake', () => {
  bg('L'); pen(5, () => { r('S', E(840, 420, 210)); land('U', '-10,600 180,510 400,580 640,510 900,590 1150,500 1510,600'); land('G', '-10,670 300,630 750,690 1200,640 1510,670'); land('K', '-10,740 1510,740'); for (const [x, y, w] of [[840, 790, 90], [830, 840, 60]]) ink(O([[x - w, y], [x - w * .3, y - 8], [x + w * .3, y + 6], [x + w, y]]), 5) })
  // a willow bough reaching over the water, its twigs hanging
  const strand = (x, y, l, s) => { const w = [[x, y], [x + s * .5, y + l * .5], [x + s, y + l]]; ink(O(w), 5); const n = Math.round(l / 46); each(n, i => { const { p } = along(w, (i + .5) / n), f = i % 2 ? 1 : -1; r((i + (l % 3)) % 3 ? 'G' : 'M', FE(p[0], p[1], 90 - f * (24 + rnd(-5, 7)), 128 + rnd(-14, 16), 31, 1, f * .12, .12)) }); r('G', FE(x + s, y + l - 4, 90 - s * .3, 118, 32, 1, 0, .12)) }
  pen(5, () => {
    strand(560, 70, 150, 8); strand(480, 80, 260, -8); strand(400, 90, 170, 8); strand(320, 110, 400, -10); strand(240, 140, 250, 10); strand(170, 170, 460, -6); strand(90, 220, 300, 8); strand(1060, 100, 130, -8); strand(1140, 110, 210, 10); strand(1220, 140, 370, -8); strand(1300, 190, 230, 8)
    // trunk and bough are one piece, the bough springs from it in a wide curve
    r('B', B('1530,-30! 1462,-30! 1442,30 1396,72 1310,78 1180,56 1000,42 800,38 600,44 400,70 230,118 110,180 34,268! 124,216 244,160 410,116 600,94 800,90 1000,102 1150,130 1270,176 1344,240 1378,330 1384,440 1370,580 1330,760! 1530,760!'))
    for (const q of ['1500,120 1440,170 1380,176 1290,130 1180,100', '1500,240 1450,260 1420,300 1424,380', '1080,78 960,66 850,64', '720,64 600,70 490,82', '380,100 280,134 200,170', '1470,420 1456,540 1474,660', '1410,500 1400,600 1376,690']) ink(O(q), 4) })
  // she waits farther out, wings folded
  bold(() => at('she', 44, 0, 1, 0, () => {
    r('S', B(`${setBirdsA(NAPEBirdsA.split(' ').reverse().join(' '), 1030, 462, .94, -1, 24)} 1062,600 1046,670 1066,730! 1160,720 1270,740 1370,800! 1360,870 1300,930 1200,950 1060,950 960,930 910,860 906,780 936,700 976,620 1006,570 ${setBirdsA(SKULLBirdsA.split(' ').reverse().join(' '), 1030, 462, .94, -1, 24)}`))
    fan(['S', 'M'], '1080,800 1140,770 1190,740', '1330,910 1400,850 1420,760', 4, 80, { tip: .5, shaft: .5 }); fan(['M', 'S'], '1040,810 1100,760 1150,730', '1230,910 1290,860 1300,780', 3, 98, { tip: .2 }); cap('S', '1130,890 1040,880 1010,810 1050,750 1130,730 1190,760', '1190,760 1190,830 1130,890', 3, 24)
    swanfaceBirdsA(1030, 462, .94, -1, 24); fluff('1050,560 1020,640 980,700 1010,740 950,800 960,870', 15)
  }), 5)
  // he swims past, his wings arched a little over his back
  bold(() => at('he', 0, 0, 1, 0, () => {
    fan(['M', 'S'], '230,1000 250,1050', '40,930 80,1040', 3, 84, { tip: .5, shaft: .5 })
    r('S', B(`${setBirdsA(NAPEBirdsA.split(' ').reverse().join(' '), 650, 398, 1.06, 1, 30)} 620,560 646,650 640,740 600,800 540,830! 420,820 300,860 200,940 150,1010! 170,1080 280,1140 460,1160 640,1140 750,1070 800,970 796,860 760,750 716,650 684,560 ${setBirdsA(SKULLBirdsA.split(' ').reverse().join(' '), 650, 398, 1.06, 1, 30)}`))
    fan(['S', 'M'], '440,900 410,950 400,1000', '80,820 90,920 150,1010', 4, 96, { tip: .5, shaft: .5, bend: .1 })
    fan(['M', 'S'], '560,850 500,910 470,990', '210,760 190,890 270,1070', 5, 112, { tip: .3, shaft: .55, bend: .1 })
    fan(['S', 'M'], '640,870 590,920 560,1000', '400,770 360,890 410,1060', 4, 116, { tip: .1, bend: .06 })
    r('S', B('456,796! 540,774 630,802 684,870 676,950 620,1016! 580,1024 546,996 556,956! 512,962 482,924 500,880! 460,876 440,836 456,796!'))
    swanfaceBirdsA(650, 398, 1.06, 1, 30); fluff('622,420 640,530 690,630 690,720 740,800 720,880 750,960 700,1030 610,1110 480,1110', 17)
  }), 5)
  pen(5, () => { r('K', B('-20,1130! 60,1110 200,1140 420,1160 600,1150 800,1120 960,1140 1200,1120 1510,1140! 1510,1520! -20,1520!')) })
  for (const [x, y, w] of [[1130, 990, 260], [1160, 1040, 180], [360, 1196, 280]]) ink(O([[x - w, y - 6], [x - w * .5, y + 10], [x, y - 2], [x + w * .5, y + 10], [x + w, y - 4]]), 5)
  // cygnets in their down: a slim neck that rises out of the breast, a small flat bill, tufts at tail and breast, no wing yet
  const cyg = (x, y, k, f, a) => at('cygnet', x, y, [k * f, k], 0, () => { const H = t => setBirdsA(t, 62, -230, 1.2, 1, a)
    bold(() => { r('E', B('-196,-96! -164,-62 -112,-50 -54,-64 -14,-106 4,-156 ' + H('-48,24 -56,-10 -40,-46! -30,-66! -14,-54! 0,-70! 12,-56 38,-46 52,-24! 54,14! 36,38') + ' 86,-150 104,-112 134,-76 152,-40! 142,-32 156,-2 170,14! 152,44 90,72 0,80 -90,70 -152,40 -186,18! -176,8 -182,-16 -210,-32! -194,-46!'))
      at('head', 62, -230, 1.2, a, () => { r('B', B('46,-34! 80,-25 116,-16! 128,2 116,20 82,27 48,22!')); ink(O('58,-2 84,4 106,2'), 4); ink(B('47,-28! 30,-18 20,-10! 30,2 49,14!'), 2, true); look(4, -20, 12, .3) }) }, 4)
    // the stub of a wing is only a soft edge in the down
    ink(O('40,-22! 10,-46 -46,-44 -108,-30!'), 5); ink(O('-108,-30! -102,-16 -118,-4! -90,-2 -84,14! -58,6 -38,22! -18,8 10,10!'), 5)
    for (const [u, v] of [[90, -76], [116, -32], [80, -10], [104, 22], [46, 24], [-6, 40], [-150, -14], [58, -120], [-50, -20], [-10, -14]]) ink(O([[u - 11, v - 7], [u - 2, v + 5], [u + 10, v - 6]]), 4)
    r('M', B('-204,62! -146,46 -96,54 -40,44 20,56 80,46 130,54 186,58! 166,86 90,108 -10,114 -120,102 -186,76')); ink(O('-226,60 -190,106 -110,132 -30,140'), 5); ink(O('30,140 120,126 182,98 212,54'), 5) })
  cyg(948, 1286, .92, 1, -8); cyg(1296, 1356, .86, -1, 12)
  const lily = (x, y, k) => at('lily', x, y, k, 0, () => { r('G', B('10,30! -120,-10 -190,40 -120,90 20,100 170,80 210,30 120,-10!')); ink(O('10,34 -70,40 -150,46'), 4); ink(O('10,34 90,50 160,46'), 4); row(['P', 'L'], '-50,10 60,10', 5, [110, 160, 110], 78, [-165, -15], { tip: .7 }); row(['L', 'P'], '-26,30 36,30', 2, 110, 74, [-115, -65], { tip: .7, rev: true }) })
  const pad = (x, y, w, a) => at('pad', x, y, [w / 100, w / 100 * .34], 0, () => { const p = []; each(13, i => { const u = (a + 22 + i * 316 / 12) * Math.PI / 180; p.push([Math.cos(u) * 100, Math.sin(u) * 100]) }); const c = [Math.cos(a * Math.PI / 180) * 20, Math.sin(a * Math.PI / 180) * 20]; for (const q of [p[0], p.at(-1), c]) q.corner = true; r('G', B([...p, c])); for (const i of [2, 4, 6, 8, 10]) ink(L([c, [p[i][0] * .72, p[i][1] * .72]]), 4) })
  pen(5, () => { pad(640, 1450, 124, 200) })
  bold(() => { lily(280, 1370, 1); at('bud', 622, 1424, 1, 0, () => { ink(O('0,20 6,-30 0,-70'), 12); for (const [q, l, w] of [[-126, 116, 58], [-54, 116, 58]]) r('L', FE(0, -66, q, l, w, .8, q < -90 ? .1 : -.1)); r('P', FE(0, -66, -108, 142, 66, .7)); r('P', FE(0, -66, -72, 142, 66, .7)); r('L', FE(0, -62, -90, 128, 72, .7)); r('G', B('-30,-92! -20,-66 0,-52 20,-66 30,-92! 14,-86 0,-98! -14,-86')) }) }, 2);
}),
scene('macaw', 'Scarlet Macaw', () => {
  bg('K'); pen(5, () => { r('S', E(560, 420, 390)); frond('-40,560 170,330 420,190 700,150', 8, [210, 260, 150], 62, ['G', 'M']); spray('1540,700 1440,600 1390,440 1390,260', 4, 230, 115, ['G', 'M']) })
  const way = '-40,1200 350,1140 750,1020 1100,1050 1540,900'
  pen(6, () => { spray('60,1170 130,1290 110,1390', 2, 200, 104, ['M', 'G']); spray('980,1060 1010,1190 960,1310', 3, 220, 112, ['M', 'G']) })
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['U', 'R', 'O'], '440,960 540,1010', '220,1410 520,1450', 4, [104, 90], { tip: .8, shaft: .5 })), 5)
  bold(() => limb('B', way, [50, 54, 60, 52, 44], 18), 4)
  bold(() => { perch(672, 1062, 1.15, 1, 'E', -10); perch(850, 1034, 1.1, -1, 'E', -2) }, 2)
  bold(() => at('macaw', 0, 0, 1, 0, () => {
    r('R', B('965,232! 905,180 815,170 735,215 694,300 676,390 630,480 560,610 500,740 456,880 440,1010! 520,1040 590,1010 660,1046 730,990 810,1010 866,950 915,850 938,730 934,620 962,520!'))
    r('S', B('965,232! 890,240 826,300 816,400 870,480 962,516!')); each(4, i => ink(O(`${850 + i * 4},${398 + i * 24} ${890 + i * 4},${410 + i * 24} ${936 + i * 3},${404 + i * 24}`), 4)); look(890, 320, 24, .3)
    r('E', B('966,440! 1030,440 1062,474 1052,520 1000,546 948,518!')); r('S', B('965,232! 1060,226 1140,290 1168,390 1142,490 1096,566! 1086,500 1052,456 966,452! 950,340!')); r('E', B('1152,310! 1172,390 1142,490 1096,566! 1086,500 1076,480! 1116,440 1130,380!')); ink(O('990,270 1050,266 1096,300'), 4); dot(986, 300, 7, 10)
    fan(['U', 'K'], '640,860 570,850 500,840', '430,1200 380,1190 330,1130', 3, 100, { tip: .6, shaft: .45, bend: .05 })
    fan(['U', 'K'], '760,800 660,800 540,760', '590,1090 500,1100 410,1040', 4, 108, { tip: .4, shaft: .5, bend: .05 })
    fan(['G', 'M'], '820,700 720,680 590,640', '700,970 590,980 480,910', 4, 118, { tip: .15 })
    fan(['Y'], '840,610 740,590 640,570', '780,860 670,850 550,790', 4, 116, { tip: .15 })
    fan(['R', 'O'], '830,540 750,520 670,520', '826,740 730,740 610,690', 4, 110, { tip: .15 })
    cap('R', '614,600 656,512 720,470 790,490 850,545 872,640', '872,640 750,632 614,600', 3, 32); fluff('760,400 720,330 790,440 770,250 890,620 880,730 860,830 800,930', 20)
  }), 5)
  bold(() => { at('air', 1190, 1010, 1, 0, () => { row(['G', 'M'], '-60,20 60,10', 7, [240, 300, 330, 300, 240], 74, [-168, -90, -10], { tip: 1, shaft: .2, bend: [-.2, 0, .2] }); row(['P', 'R'], '-30,20 30,20', 5, [150, 210, 150], 62, [-140, -40], { tip: 1, rev: true }); row(['Y'], '-10,30 10,30', 2, 90, 50, [-115, -65], { tip: 1 }) }) }, 3)
}),
scene('robin', 'Winter Robin', () => {
  bg('K'); pen(5, () => { r('Y', E(1130, 700, 112)); land('S', '-10,900 200,820 480,880 760,800 1050,880 1300,800 1510,870')
    each(3, i => at('snowfir', [1210, 1400, 1310][i], [1030, 1060, 1090][i], [.95, 1.25, .8][i], 0, () => { r('B', Q(-14, -40, 28, 50)); each(3, j => { const w = 120 - j * 28, y = -30 - j * 74; r('G', B(`0,${y - 110}! ${w * .5},${y - 46} ${w},${y}! 0,${y + 16} ${-w},${y}! ${-w * .5},${y - 46}`)); if (j) r('M', B(`0,${y - 112}! ${w * .42},${y - 56} ${w * .74},${y - 26}! ${w * .4},${y - 44} ${w * .2},${y - 14} 0,${y - 40} ${-w * .2},${y - 14} ${-w * .4},${y - 44} ${-w * .74},${y - 26}! ${-w * .42},${y - 56}`)) }) }))
    // the cottage, seen from its corner, under a thick roof of snow
    at('cot', 40, 1050, 1.08, 0, () => { ink(O('258,-400 248,-436 276,-466 258,-506 288,-540'), 5);  r('O', P('0,-150 80,-250 160,-150 160,30 0,30')); r('S', P('160,-150 370,-170 370,10 160,30')); r('M', B('80,-276! 130,-226 176,-156 186,-128! 170,-122 154,-140! 80,-238! 6,-140! -12,-120 -26,-132! -10,-170 30,-226')); r('B', Q(228, -376, 66, 130)); r('M', B('214,-368! 218,-398 258,-406 298,-396 306,-368! 270,-358 240,-374')); r('M', B('80,-276! 180,-296 300,-292! 350,-230 396,-160! 390,-138 350,-150 310,-132 260,-146 220,-126 186,-128! 160,-186 120,-240'));  r('B', ARCH(52, -100, 58, 130)); dot(96, -36, 4); r('Y', P('210,-104 330,-114 330,-52 210,-40')); ink(L('270,-108 270,-46'), 4); ink(L('210,-72 330,-83'), 4) })
    land('M', '-10,1080 200,1066 420,1090 800,1060 1100,1100 1510,1070') })
  bold(() => at('robin', 0, 0, 1, 0, () => fan(['B', 'S'], '920,810 960,850', '1230,1100 1180,1140', 2, 84, { tip: .2, shaft: .4 })), 5)
  bold(() => at('spade', 0, 0, 1, 0, () => { r('B', B('530,1040! 536,1130 600,1216 700,1264 720,1340! 800,1340! 820,1264 920,1216 984,1130 990,1040! 932,1040! 924,1104 872,1156 760,1186 648,1156 596,1104 588,1040!')); r('S', RR(506, 996, 508, 84, 42)); r('B', Q(728, 1320, 64, 200)); r('E', Q(716, 1310, 88, 50)); ink(L('744,1380 744,1500'), 4); ink(L('772,1400 772,1480'), 4); }), 4)
  bold(() => { perch(652, 1016, 1.08, -1, 'O', -2); perch(860, 1016, 1.08, -1, 'O', -2) }, 2)
  bold(() => at('robin', 0, 0, 1, 0, () => {
    r('B', B('478,452! 510,372 590,322 690,328 780,392 870,500 960,620 1010,760 980,880 900,960 850,1000 810,966 770,1010 720,976 660,1004 600,966 520,890 464,790 450,650 474,560 480,500!'))
    r('S', B('510,880 600,850 700,800 760,840 840,900 940,930! 890,966 850,1000 810,966 770,1010 720,976 660,1004 600,966'))
    r('E', B('492,414! 560,376 640,404 690,480 700,590 740,690 740,800 660,880 560,910 500,870! 464,790 450,650 474,560 480,500!'))
    r('O', B('482,440! 550,404 616,424 650,490 650,600 690,700 690,790 620,850 540,870 484,846! 456,760 450,650 474,560 480,500!'))
    look(586, 462, 26); ink(O('548,440 580,424 616,438'), 4)
    r('E', B('486,440! 440,450 396,486! 440,500 484,512! 494,476!')); ink(O('396,486 440,478 488,478'), 4)
    fluff('520,590 580,560 540,660 610,640 500,730 580,740 640,720 560,810 630,800', 21); fluff('640,920 720,890 800,930', 19)
    fan(['B', 'S'], '900,720 870,770 830,790', '1160,960 1080,985 1000,950', 3, 82, { tip: .4, shaft: .45 }); fan(['B', 'S'], '860,650 810,700 770,730', '1050,850 990,880 900,880', 3, 100, { tip: .2, shaft: .5 }); fan(['O', 'S'], '830,590 780,630 750,660', '980,740 900,790 810,810', 3, 104, { tip: .1 })
    cap('B', '746,716 720,620 746,550 804,520 872,562 926,660', '926,660 840,716 746,716', 3, 30)
  }), 5)
  bold(() => land('M', '-10,1330 200,1310 420,1370 640,1440 760,1420 900,1445 1120,1390 1320,1340 1510,1350'), 2); ink(O('480,1450 560,1475 640,1470'), 4); ink(O('900,1480 1000,1490 1090,1460'), 4)
  // holly pushing up through the snow, a drift lying against it
  bold(() => { const berry = (x, y, q) => { r('R', E(x, y, q)); ink(O([[x + q * .1, y + q * .5], [x + q * .36, y + q * .6], [x + q * .54, y + q * .36]]), 4) }
    ink(O('200,1500 190,1400 150,1290'), 10); ink(O('196,1430 250,1370 300,1340'), 9); ink(O('192,1420 120,1390 70,1390'), 9)
    hollyBirdsA(150, 1300, -100, 190, 150); hollyBirdsA(190, 1400, -150, 190, 140, 'M'); hollyBirdsA(270, 1360, -38, 180, 136); hollyBirdsA(180, 1370, -64, 180, 140, 'M'); hollyBirdsA(130, 1440, 168, 180, 130); berry(196, 1392, 30); berry(146, 1412, 28); berry(182, 1446, 30)
    ink(O('1360,1500 1370,1420 1400,1340'), 10); hollyBirdsA(1396, 1350, -78, 190, 146); hollyBirdsA(1370, 1410, -150, 190, 140, 'M'); hollyBirdsA(1400, 1400, -20, 190, 140, 'M'); berry(1366, 1392, 29); berry(1412, 1424, 30)
    r('M', B('-20,1530! -20,1470 60,1452 160,1476 260,1450 350,1480 420,1530!')); r('M', B('1210,1530! 1260,1470 1340,1450 1430,1466 1530,1440! 1530,1530!')) }, 2)
  at('rowan', 0, 0, 1, 0, () => { const BR = '1560,118 1420,166 1280,174 1110,146 930,70'
    // leaf sprays and the berry twig grow out of the branch, which is drawn over their roots
    const pinna = (u, a, k) => { const [x, y] = along(BR, u).p; at('pinna', x, y, k, a, () => { ink(O('0,0 60,6 120,4 190,-4'), 8); for (const u of [74, 132]) for (const s of [-1, 1]) r(s > 0 ? 'G' : 'O', FE(u, 4, s * 56, 88, 44, .9)); r('G', FE(186, -4, -4, 92, 46, .9)) }) }
    bold(() => pinna(.2, 72, 1), 1); bold(() => pinna(.8, 104, 1), 1); bold(() => pinna(.99, 172, .95), 1)
    bold(() => r('B', T('1300,160 1286,215 1236,290', [26, 17, 9], 0, 1, true)), 2)
    bold(() => { r('B', T(BR, [40, 36, 30, 20, 7], 0, 1, true)); snow('1540,90 1420,134 1290,148 1170,136', 34, 5) }, 2)
    // berries on small forked stalks, some hiding others
    ink(O('1232,286 1210,330 1160,352'), 6); ink(O('1232,286 1240,340 1222,400'), 6); ink(O('1232,286 1280,326 1316,360'), 6); ink(O('1240,340 1272,380 1276,430'), 5); ink(O('1210,330 1180,380 1172,424'), 5)
    for (const [x, y, q] of [[1150, 372, 34], [1326, 384, 36], [1214, 420, 40], [1166, 446, 36], [1290, 446, 40], [1236, 496, 38], [1346, 456, 33]]) { bold(() => r('R', E(x, y, q)), 1); ink(O([[x + q * .1, y + q * .5], [x + q * .3, y + q * .66], [x + q * .5, y + q * .46]]), 5) } })
  each(5, i => at('flake', [110, 330, 180, 440, 1440][i], [170, 100, 440, 300, 560][i], [1, .75, .85, .6, .8][i], i * 13, () => each(3, j => at('arm', 0, 0, 1, j * 60, () => { ink(L('0,-52 0,52'), 5); ink(L('-16,-46 0,-30 16,-46'), 4); ink(L('-16,46 0,30 16,46'), 4) }))))
}),
scene('heron', 'Heron at the Weir', () => {
  bg('S'); pen(5, () => { r('Y', E(230, 540, 120)); land('L', '-10,560 250,500 520,560 800,470 1100,540 1510,450')
    r('G', B('-20,700! -20,560 60,520 130,560 200,540 260,600 340,590 400,640 440,700!')); r('G', B('880,700! 900,610 990,570 1040,480 1140,470 1190,390 1300,380 1360,310 1470,330 1520,300! 1520,700!')); r('M', B('1100,700! 1110,620 1200,590 1250,520 1350,540 1400,470 1520,480! 1520,700!')); each(3, i => ink(O(`${1180 + i * 110},${660 - i * 30} ${1210 + i * 110},${640 - i * 30} ${1240 + i * 110},${660 - i * 30}`), 4)); land('K', '-10,690 1510,690'); for (const [x, y] of [[120, 730], [900, 735], [1200, 725]]) ink(O([[x - 80, y], [x - 20, y - 8], [x + 40, y + 6], [x + 100, y - 2]]), 5) })
  // the weir: two stone piers, a sill between them, the water going over it in one smooth sheet
  pen(6, () => { r('M', B('150,790! 750,774 1350,790! 1350,840! 750,824 150,840!'))
    each(8, i => { const u = j => 150 + 150 * j + (j % 8 ? [0, 14, -18, 10, -8, 16, -12, 6][j] : 0), y = j => 824 + Math.abs(j - 4) * 4, a = u(i), b = u(i + 1); r(i % 2 ? 'M' : 'K', B(`${a},${y(i)}! ${b},${y(i + 1)}! ${b + 6},930 ${b + 2},1090! ${a + 2},1090! ${a + 6},930`)); ink(O([[a + 76, 860 + (i * 37) % 40], [a + 82, 930], [a + 78, 980 + (i * 53) % 40]]), 4) })
    for (const s of [0, 1]) at('pier', s ? 1500 : 0, 0, [s ? -1 : 1, 1], 0, () => { r('E', B('-20,740! 200,734! 210,790! -20,794!')); for (const [x0, x1, y0, y1, c] of [[-20, 100, 792, 880, 'S'], [100, 200, 790, 880, 'L'], [-20, 40, 880, 970, 'L'], [40, 204, 880, 970, 'E'], [-20, 120, 970, 1100, 'E'], [120, 208, 970, 1100, 'S']]) r(c, B(`${x0},${y0}! ${x1},${y0 - 2}! ${x1 + (x1 < 150 ? 6 : 0)},${y1}! ${x0},${y1}!`)) }) })
  land('U', '-10,1100 1510,1100'); pen(5, () => { r('S', B('-20,1100! 20,1050 90,1044 130,1066! 180,1020 270,1024 310,1056! 370,1010 470,1016 510,1056! 580,1020 680,1024 720,1056! 790,1010 880,1016 930,1056! 990,1016 1090,1020 1130,1060! 1190,1020 1270,1024 1310,1060! 1360,1030 1450,1036 1520,1070! 1520,1140! 1400,1160 1280,1130! 1160,1166 1040,1136! 900,1170 780,1136! 640,1168 520,1136! 390,1168 260,1132! 130,1164 -20,1144!')); for (const [x, y, w] of [[230, 1240, 150], [1260, 1230, 150], [250, 1360, 100], [1220, 1340, 80]]) ink(O([[x - w, y], [x - w * .4, y - 12], [x + w * .3, y + 6], [x + w, y - 4]]), 5) })
  const S0 = B('440,1370! 456,1310 540,1276 700,1262 880,1262 1020,1284 1080,1330 1096,1380! 1000,1420 780,1436 560,1424')
  bold(() => r('E', S0), 4); within(S0, () => { r('S', P('420,1240 1120,1240 1080,1320 900,1340 680,1362 520,1336 430,1340')); r('L', P('430,1340 520,1336 600,1400 580,1460 400,1460')); r('L', P('900,1340 1080,1320 1140,1300 1140,1460 930,1460 850,1410')) }); ink(S0); ink(O('360,1420 460,1450 600,1458'), 5); ink(O('900,1462 1040,1450 1160,1420'), 5)
  const shank = t => bold(() => r('E', T(t, [20, 13, 13, 17, 12, 11, 12], 0, 1, true)), 3)
  bold(() => at('hind', 0, -80, 1, 0, () => fan(['E', 'U'], '900,890 930,930', '1110,1040 1040,1090', 2, 84, { tip: .3, shaft: .4 })), 5)
  shank('860,940 874,1000 880,1050 878,1090 872,1150 868,1220 866,1280'); bold(() => claws(866, 1290, .92, -1), 3); ink(O('864,1080 878,1088 892,1080'), 4)
  shank('690,950 698,1010 702,1066 698,1110 692,1170 690,1240 688,1316'); bold(() => claws(688, 1328, 1, -1), 3); ink(O('686,1098 700,1106 714,1098'), 4)
  bold(() => { r('S', B('800,870! 832,940 856,986! 894,986! 916,930 920,850!')); r('S', B('610,880! 646,940 676,1000! 718,1000! 750,930 760,880!')) }, 4)
  bold(() => at('heron', 0, -80, 1, 0, () => {
    r('S', B('446,232! 484,196 540,190 584,222 608,280 636,350 654,430 652,510 636,580 640,630 690,660 780,690 890,760 980,850 1050,960! 980,1010 880,1040 760,1046 650,1010 560,940 500,860 474,770 480,690 516,610 556,540 572,470 556,410 520,356 478,312!'))
    for (const q of ['500,650 494,740 512,830 548,900', '530,660 528,750 548,840 590,910', '562,680 562,760 584,836 624,890']) ink(O(q), 5); for (const q of ['512,860 548,900 540,846', '556,872 590,910 580,854', '592,852 624,890 614,836']) ink(L(q), 5)
    fan(['U', 'E'], '780,820 850,800 910,790', '1010,1050 1090,1030 1130,970', 3, 96, { tip: .5, shaft: .5 }); fan(['E', 'U'], '700,770 780,730 870,730', '850,990 960,980 1050,900', 4, 108, { tip: .25, shaft: .55 }); fan(['L', 'K'], '660,730 730,680 810,680', '710,890 830,890 930,810', 3, 124, { tip: .1 }); cap('U', '630,810 606,740 630,670 700,640 780,650 850,700', '850,700 750,740 630,810', 3, 30)
    ink(B('566,214! 650,220 730,274 800,360! 720,292 640,238 570,228!'), 2, true); ink(B('584,248! 650,276 704,340 740,424! 688,346 636,294 586,262!'), 2, true); r('U', B('446,232! 484,196 540,190 584,222 596,262! 540,238 500,236!'))
    r('O', B('440,236! 300,246 130,300! 290,306 476,312!')); ink(O('470,274 300,278 160,298'), 4); look(500, 266, 15)
    for (const t of ['546,352 560,376', '572,398 582,424', '590,450 592,480', '586,508 578,536', '560,564 546,588']) ink(L(t), 6); fluff('600,960 680,980 620,900', 18)
  }), 5)
  bold(() => { for (const [x, a, h] of [[80, -3, 560], [1440, 3, 600], [1340, -3, 440]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-24, 0, -100, h * .8, 54, 1, -.06)); r('M', FE(28, 0, -80, h * .62, 50, 1, .08)); ink(L([[0, 0], [0, -h]]), 9); r('B', RR(-25, -h - 20, 50, 150, 24)); ink(L([[0, -h - 20], [0, -h - 64]]), 6) }) }, 2)
}),
scene('kingfisher', 'Kingfisher Dive', () => {
  bg('S'); pen(5, () => { r('Y', E(270, 270, 160)); land('M', '-10,760 180,700 420,740 700,680 1000,730 1300,670 1510,700')
    r('G', B('-20,870! -20,740 40,690 120,714 180,676 260,704 300,770 380,764 440,810 460,870!')); r('G', B('960,870! 990,800 1060,776 1130,790 1200,730 1300,744 1370,790 1440,760 1520,780! 1520,870!')); ink(O('90,770 120,756 150,772'), 4); ink(O('230,800 262,786 292,802'), 4); ink(O('1210,800 1240,786 1270,802'), 4) })
  land('K', '-10,866 500,860 1000,868 1510,860')
  for (const [x, y, w] of [[130, 930, 90], [1000, 950, 120], [930, 1070, 110], [130, 1070, 80], [1160, 1030, 80]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
  bold(() => { for (const [x, a, h] of [[1424, 3, 560], [1330, -3, 400]]) at('reed', x, 1240, 1, a, () => { r('G', FE(-24, 0, -101, Math.min(440, h * .82), 56, 1, -.07)); r('M', FE(28, 0, -80, h * .5, 52, 1, .1)); ink(L([[0, 0], [0, -h]]), 9); r('B', RR(-27, -h - 20, 54, 160, 26)); ink(L([[0, -h - 20], [0, -h - 66]]), 6) }) }, 2)
  // it falls head first, seen from behind: wings swept back from both shoulders, the short tail spread, the head in profile
  bold(() => at('king', 812, 640, .86, 13, () => {
    fan(['K', 'U'], '-40,-320 40,-320', '-104,-556 104,-556', 4, 84, { tip: .1, shaft: .5 })
    const wing = () => {
      fan(['U', 'K'], '330,-150 270,-120 200,-110 130,-110', '500,-650 420,-600 310,-500 180,-400', 7, 92, { tip: .45, shaft: .5, bend: -.04 })
      fan(['K', 'M'], '312,-150 240,-100 110,-80', '430,-410 320,-370 170,-270', 5, 96, { tip: .15 })
      cap('U', '96,50 170,20 250,-30 320,-90 366,-160', '366,-160 330,-230 230,-210 120,-170', 5, -24); fluff('150,-20 200,-50 250,-84 300,-124 160,-84 210,-114 260,-146 310,-186 166,-140 220,-172', 15) }
    at('wing', 0, 0, 1, 0, wing); at('wing', 0, 0, [-1, 1], 0, wing)
    // back view of the body, the head turned to show its right cheek: the bill as long as the head
    const b = B('40,300! 84,280 122,226 130,150 116,84 126,20 134,-60 118,-160 84,-260 60,-350! 30,-380 0,-366 -30,-380 -60,-350! -84,-260 -118,-160 -134,-60 -126,20 -112,84 -118,150 -96,230 -40,300!')
    r('E', B('-42,284! -30,420 0,580! 30,420 42,284!')); ink(O('4,300 6,420 0,540'), 4)
    r('U', b); within(b, () => { const v = B('0,60! -34,20 -48,-60 -46,-180 -30,-300 0,-400! 30,-300 46,-180 48,-60 34,20'); r('K', v); cupsBirdsA(v, -60, -340, 60, 40, 44)
      r('S', B('-200,320! -30,320! -46,250 -66,190 -84,130 -110,96! -200,90!'))
      r('O', B('-30,320! 0,320! -8,270 -4,220 14,170 20,120 6,84! -30,72 -70,80 -104,100! -80,150 -62,200 -44,250!'))
      r('S', B('6,84! 34,66 44,40 30,14! -10,6 -60,20 -130,60! -104,100! -70,80 -30,72!'))
      r('K', B('60,320! 52,250 62,190 84,120 126,40! 200,60! 200,320!')); for (const y of [130, 166, 202, 238]) ink(O(`${150},${y - 16} 110,${y} 76,${y + 6}`), 4)
      fluff('-84,-120 -92,-50 -78,-200 84,-120 92,-50 78,-200 -80,10 84,10', 14) }); ink(b)
    r('S', E(28, 216, 30, 34)); look(28, 218, 22, .1)
  }), 5)
  // under the surface: weed, pebbles, and the fish in flight
  const D = B('-20,1206! 200,1186 480,1212 760,1190 1040,1216 1290,1188 1520,1206! 1520,1520! -20,1520!')
  pen(6, () => { r('U', D); within(D, () => { for (const [x, y, a, l, b, c] of [[50, 1500, -98, 230, .16, 'G'], [110, 1510, -74, 170, -.18, 'M'], [1450, 1500, -84, 250, -.16, 'G'], [1390, 1510, -106, 200, .18, 'M'], [560, 1510, -100, 170, .2, 'G'], [610, 1510, -78, 210, -.18, 'M']]) r(c, FE(x, y, a, l, 54, 1, b, .15)) })
    for (const [x, y, w, h, c] of [[60, 1512, 170, 60, 'E'], [560, 1518, 170, 56, 'S'], [690, 1520, 130, 44, 'E'], [1420, 1514, 200, 80, 'E'], [1260, 1520, 140, 50, 'S']]) r(c, B([[x - w / 2, y], [x - w * .42, y - h * .7], [x - w * .05, y - h], [x + w * .36, y - h * .78], [x + w / 2, y]])) })
  // three fish that scatter, each on its own way
  bold(() => troutBirdsB('1420,1330 1330,1330 1230,1350 1130,1400 1050,1430', 112, 2, 'Y', 'O', 'M', -1), 3)
  bold(() => troutBirdsB('960,1410 850,1390 720,1330 590,1310 460,1350', 150, 0, 'O', 'Y', 'S', -1), 4)
  bold(() => troutBirdsB('70,1280 140,1300 210,1360 280,1410 370,1420', 104, 1, 'M', 'Y', 'E'), 3)
  at('splash', 234, -16, 1, 0, () => {
  // the splash: a crown of water around the bill, drops, rings
  for (const [q, y] of [[230, 1156], [300, 1138]]) { ink(O([[440 - q, y - q * .08], [440 - q * .84, y + q * .05], [440 - q * .5, y + q * .12]]), 5); ink(O([[440 + q * .5, y + q * .12], [440 + q * .84, y + q * .05], [440 + q, y - q * .08]]), 5) }
  bold(() => { r('M', B('300,1160! 270,1090 200,1046! 290,1056 340,1100! 340,1030 296,960! 376,1010 404,1084! 424,1050 432,1020! 456,1050 466,1090! 510,1040 600,990! 560,1050 548,1104! 600,1070 680,1064! 610,1100 580,1160! 520,1184 440,1190 360,1184')); ink(O('330,1130 350,1150 376,1156'), 4); ink(O('440,1110 442,1136 440,1160'), 4); ink(O('550,1130 530,1150 504,1158'), 4)
    for (const [x, y, a, l] of [[180, 984, -120, 56], [264, 944, -108, 58], [116, 1070, -150, 52], [690, 960, -50, 64], [742, 1050, -28, 54], [366, 950, -96, 46]]) r('M', TF(B([Object.assign([l, 0], { corner: true }), [l * .3, l * .3], [-l * .1, l * .32], [-l * .34, 0], [-l * .1, -l * .32], [l * .3, -l * .3]]), x, y, a)) }, 2)
  })
}),
scene('cranes', 'Dancing Cranes', () => {
  bg('K'); pen(5, () => { r('O', E(770, 640, 250)); land('L', '-10,960 220,880 460,940 760,870 1080,930 1320,860 1510,900'); land('M', '-10,1090 300,1060 700,1090 1100,1050 1510,1080'); land('K', '-10,1190 500,1172 1000,1196 1510,1176') })
  const leg = (a, b) => { const p = [...PP(a), ...PP(b).slice(1)], [x, y] = PP(b)[0]; r('E', T(p, [24, 16, 17, 13, 14], 0, 1, true)); ink(O([[x - 11, y - 9], [x, y - 2], [x + 11, y - 9]]), 4); ink(O([[x - 11, y + 9], [x, y + 16], [x + 11, y + 9]]), 4) }
  // the feathered thigh: broad at the belly, as slim as the leg where it ends
  const thigh = (a, b, y0, x, y) => { r('S', B(`${a},${y0}! ${a + (x - a) * .34},${y0 + (y - y0) * .36} ${x - 24},${y0 + (y - y0) * .74} ${x - 15},${y - 8}! ${x},${y + 14} ${x + 15},${y - 8}! ${x + 28},${y0 + (y - y0) * .72} ${b + (x - b) * .3},${y0 + (y - y0) * .34} ${b},${y0}!`)); ink(O([[x - 8, y - 60], [x - 4, y - 34]]), 4); ink(O([[x + 14, y - 74], [x + 10, y - 44]]), 4) }
  // she calls: a slim neck straight up, her bill to the sky
  bold(() => at('caller', -30, 0, 1, 0, () => {
    leg('330,960 336,1080 330,1180', '330,1180 336,1290 340,1440'); leg('440,950 450,1070 460,1170', '460,1170 456,1280 462,1420', 22)
    thigh(262, 412, 900, 336, 1090); thigh(376, 540, 880, 450, 1080)
    fan(['E', 'U'], '190,860 260,930', '70,1070 180,1130', 3, 86, { tip: .6, shaft: .45, bend: .08 })
    const b = B(setBirdsA(CROWNBirdsA.replace(' -48,24', ''), 566, 320, 1.3, 1, -58) + ' 526,420 526,500 522,580 500,650 440,696 350,726 260,776 190,850 170,900! 250,950 340,974 440,960 530,906 576,826 588,740 578,660 568,580 570,500 576,420 ' + setBirdsA(THROATBirdsA, 566, 320, 1.3, 1, -58)); r('S', b)
    within(b, () => { r('R', P('400,180 700,180 700,440 400,440')); r('E', B('440,366! 560,396 700,366! 700,500! 552,600! 440,490!')); }); ink(b); craneheadBirdsA(566, 320, 1.3, 1, -58, 180)
    at('wing', 18, 86, .95, 0, () => { fan(['E', 'U'], '290,820 370,860', '110,1050 280,1100', 4, 92, { tip: .5, shaft: .5, bend: .06 }); fan(['M', 'S'], '320,770 430,810', '190,930 360,1010', 4, 104, { tip: .15 }); cap('S', '270,790 296,690 374,640 444,670 484,760', '484,760 376,820 270,790', 4, 28) }); fluff('520,760 540,830 500,880 530,690 440,930', 18)
  }), 5)
  // he bows his long neck and throws his wings up
  bold(() => at('dancer', 0, 0, 1, 0, () => {
    leg('1010,930 1000,1040 960,1140', '960,1140 990,1260 1010,1420'); leg('1140,930 1150,1050 1160,1160', '1160,1160 1152,1280 1156,1440', 22)
    thigh(948, 1090, 880, 1002, 1052); thigh(1070, 1236, 890, 1148, 1062)
    fan(['E', 'U'], '985,640 1030,560', '776,140 1010,54', 5, 92, { tip: .45, shaft: .5, bend: .04 }); fan(['S', 'M'], '985,680 1040,620', '878,330 1040,262', 4, 90, { tip: .15 })
    fan(['E', 'U'], '1230,850 1200,900', '1440,930 1370,1030', 3, 84, { tip: .6, shaft: .45, bend: .08 })
    const b = B(setBirdsA(CROWNBirdsA, 838, 430, 1.3, -1, 30) + ' 926,480 946,540 940,610 928,670 944,714 1000,732 1090,744 1190,780 1280,850! 1220,920 1100,956 990,946 910,896 868,820 862,740 874,670 892,610 900,550 884,500 ' + setBirdsA(THROATBirdsA, 838, 430, 1.3, -1, 30)); r('S', b)
    within(b, () => { r('R', P('700,320 960,320 960,520 780,600 700,600')); r('E', B('780,560! 860,500 900,470 930,420! 1040,420! 1040,620! 912,690! 780,640!')); }); ink(b); craneheadBirdsA(838, 430, 1.3, -1, -30, 166)
    at('near', 236, 70, .82, 0, () => {
      fan(['E', 'U'], '1080,440 1110,430 1150,440 1180,470', '970,50 1100,10 1240,40 1350,130', 5, 96, { tip: .45, shaft: .4, bend: .05 }); fan(['E', 'U'], '1130,520 1140,600 1130,700 1120,780', '1450,260 1470,440 1450,620 1370,760', 5, 104, { tip: .35, shaft: .5, bend: .04 })
      fan(['S', 'M'], '1060,470 1090,540 1090,640 1070,740', '1190,230 1310,390 1310,560 1240,710', 5, 104, { tip: .15 }); fan(['M', 'S'], '1040,500 1040,600 1030,700 1020,780', '1110,360 1190,480 1200,610 1140,740', 4, 100, { tip: .1 })
      cap('S', '866,900 842,820 850,700 902,560 970,446 1030,388 1080,374', '1080,374 1096,500 1084,640 1090,760 1076,860 980,930 868,900', 7, 24); fluff('1016,480 970,570 1040,590 926,680 1010,690 910,790 990,790 960,870', 20) })
    fluff('1200,800 1170,870 1100,910', 18)
  }), 5)
  for (const [x, y, w] of [[1010, 1420, 70], [1156, 1440, 70], [462, 1420, 60]]) wake(x, y + 10, w, 2)
  bold(() => { grass(110, 1530, 260, 330, 5); grass(330, 1530, 240, 210, 5, ['M', 'G']); grass(1400, 1530, 280, 360, 5, ['M', 'G']) }, 2)
  for (const [x, y, w] of [[700, 1280, 110], [780, 1400, 100], [1330, 1250, 70], [640, 1470, 80]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
}),
scene('pelican', 'Pelican Pier', () => {
  bg('K'); pen(5, () => { r('Y', E(300, 280, 140)); cloud(1230, 200, 1, 'S'); land('U', '-10,840 1510,840'); at('boat', 200, 820, 1, 0, () => { r('S', B('8,-60! 8,-330! 90,-200 130,-60!')); r('R', B('-10,-60! -10,-290! -80,-170 -100,-60!')); ink(L('0,-40 0,-340'), 7); r('O', B('-150,-40! 170,-40! 130,30 100,40! -90,40! -130,10')) }); land('G', '1000,842 1120,790 1300,770 1510,740', 842); at('light', 1400, 776, 1.45, 0, () => { r('S', P('-34,0 -22,-170 22,-170 34,0')); r('R', P('-30,-56 -26,-112 26,-112 30,-56')); r('Y', Q(-20, -206, 40, 36)); r('R', P('-32,-206 0,-244 32,-206')) })
    land('M', '-10,1010 130,985 270,1015 400,990 560,1015 760,990 1510,1010'); land('K', '-10,1190 120,1165 280,1195 430,1170 600,1195 1510,1190'); land('U', '-10,1370 140,1345 300,1375 460,1350 700,1375 960,1350 1200,1375 1510,1350') }); for (const t of ['150,1085 220,1070 290,1090 360,1074', '70,1270 140,1256 200,1274 270,1260', '820,1450 900,1436 980,1454 1050,1440', '180,1450 260,1436 330,1452', '330,910 400,898 470,914']) ink(O(t), 5)
  const post = (x, y, w) => { r('B', B(`${x - w},${y}! ${x + w},${y}! ${x + w - 4},1450! ${x + w * .5},1466 ${x - w * .5},1466 ${x - w + 4},1450!`)); ink(O(`${x - w * .3},${y + 60} ${x - w * .4},${y + 140} ${x - w * .2},${y + 220}`), 4); ink(O(`${x + w * .4},${y + 80} ${x + w * .3},${y + 150} ${x + w * .45},${y + 220}`), 4) }
  post(620, 1200, 48); post(1330, 1200, 48); rings(620, 1450, 80, 2); rings(1330, 1450, 80, 2)
  bold(() => { r('S', P('560,1130 1520,1090 1520,1190 470,1240')); r('B', P('470,1240 1520,1190 1520,1260 470,1310')) }, 4); each(4, i => ink(L([[[730, 900, 1080, 1270][i], [1124, 1116, 1108, 1100][i]], [[670, 860, 1070, 1290][i], [1230, 1221, 1211, 1200][i]]]), 6)); for (const [x, y] of [[640, 1160], [800, 1180], [980, 1140], [1180, 1170], [1400, 1130]]) ink(O(`${x - 50},${y} ${x},${y + 8} ${x + 50},${y - 4}`), 4); each(5, i => dot(540 + i * 220, 1272 - i * 10, 8))
  bold(() => at('pelican', 0, 0, 1, 0, () => {
    fan(['E', 'S'], '1200,930 1190,980', '1430,1010 1360,1070', 3, 80, { tip: .3, shaft: .4 })
    r('O', B('1050,1000! 1060,1060 1052,1120! 1100,1120! 1104,1060 1120,1000!')); web(1066, 1134, 1.1, 1, 'O'); r('O', B('900,1010! 906,1070 900,1136! 950,1136! 954,1070 976,1010!')); web(916, 1156, 1.15, 1, 'O')
    fan(['Y', 'S'], '860,180 910,200 930,240', '960,90 1030,130 1050,200', 3, 62, { tip: .9 })
    r('S', B('700,232! 760,160 860,150 930,210 950,310 910,410 880,480 900,560 960,590! 1080,590 1200,680 1290,820 1310,920! 1240,1000 1100,1040 960,1040 840,990 760,890 740,770 770,650 800,540 810,430 790,360 720,330!'))
    fan(['E', 'U'], '1080,840 1120,800 1170,770', '1340,1020 1420,980 1420,910', 3, 92, { tip: .5, shaft: .5 }); fan(['U', 'E'], '990,810 1070,750 1140,710', '1180,990 1290,960 1330,870', 4, 108, { tip: .25, shaft: .55 }); fan(['M', 'S'], '940,770 1010,700 1090,660', '1030,930 1140,900 1220,800', 3, 128, { tip: .1 }); cap('E', '910,830 890,740 930,650 1010,600 1100,640', '1100,640 1020,720 910,830', 3, 32)
    const P0 = B('740,350! 640,430 470,560 280,702! 330,800 460,850 600,810 720,690 800,530 806,430!'); r('O', P0); within(P0, () => { r('S', B('740,350! 640,430 470,560 280,702! 420,720 580,650 720,520 806,420!')); r('Y', B('300,690! 420,790 560,770 700,640 830,430! 806,420! 720,520 580,650 420,720')) }); ink(P0)
    r('Y', B('730,240! 690,232 640,250 500,400 330,560 250,650! 236,700 262,712! 300,690 470,560 640,430 740,350!')); ink(O('690,290 560,410 400,560'), 4)
    r('Y', B('728,250! 790,206 848,226 860,270 820,310 742,340!')); look(806, 262, 16); ink(O('780,232 806,226 832,236'), 5)
  }), 5); fluff('850,620 800,720 850,800 830,900 920,960 1020,990 900,480 880,350 900,420', 20)
}),
scene('puffins', 'Puffin Cliffs', () => {
  bg('M'); pen(5, () => { r('Y', E(760, 200, 110)); r('S', B('862,306! 836,270 860,236 910,214 970,226 1010,160 1100,150 1150,196 1230,176 1290,220 1360,246 1384,280 1366,306!')); r('S', B('-30,300! -30,190 40,170 90,210 150,216 200,240 240,280 220,306!'))
    // a stack in the sea with an arch through it, gulls about its head
    land('U', '-10,760 1510,752'); const st = B('850,840! 870,660 930,600 950,470 1030,400 1120,420! 1170,350 1280,370 1330,480 1400,560 1430,700 1450,840! 1240,840! 1236,720 1170,660 1100,690 1080,840!'); r('L', st); for (const q of ['950,470 980,560 960,650', '1120,420 1130,520 1090,600', '1280,370 1270,480 1310,580 1300,680', '930,700 980,730 1020,712', '1350,620 1380,660 1370,740', '1170,480 1210,500 1230,560']) ink(O(q), 4)
    land('K', '-10,850 180,832 360,856 560,836 800,858 1040,836 1280,858 1510,840'); at('foot', 0, 0, 1, 0, () => { r('E', B('1408,872! 1404,836 1428,812 1462,806! 1488,826 1500,872!')); r('E', B('1206,870! 1210,838 1236,820 1262,834! 1276,850 1280,872!')); r('S', B('1180,874! 1196,846 1226,846 1238,862! 1262,838 1300,836 1314,858! 1340,836 1380,836 1392,860! 1420,844 1450,848 1460,866! 1484,852 1520,854 1530,880! 1530,900! 1400,888 1300,900 1190,890!')) }); ink(O('690,420 720,398 740,420 764,396 796,414'), 7); ink(O('1370,420 1396,402 1412,420 1432,400 1460,416'), 7) })
  // the cliff below: broken faces, no two alike
  pen(6, () => { for (const q of ['E -30,1300 150,1300 120,1420 -30,1400', 'S -30,1400 120,1420 170,1530 -30,1530', 'L 150,1300 330,1300 380,1400 290,1440 120,1420', 'E 120,1420 290,1440 320,1530 170,1530', 'S 330,1300 560,1300 530,1390 380,1400', 'L 380,1400 530,1390 600,1460 570,1530 320,1530 290,1440', 'E 560,1300 800,1300 770,1430 600,1460 530,1390', 'S 600,1460 770,1430 860,1480 850,1530 570,1530', 'L 800,1300 1000,1300 1040,1390 930,1400 860,1480 770,1430', 'E 930,1400 1040,1390 1100,1450 1120,1530 850,1530 860,1480', 'S 1000,1300 1250,1300 1210,1420 1100,1450 1040,1390', 'L 1100,1450 1210,1420 1290,1480 1270,1530 1120,1530', 'E 1250,1300 1400,1300 1370,1400 1290,1480 1210,1420', 'S 1400,1300 1530,1300 1530,1420 1370,1400', 'L 1370,1400 1530,1420 1530,1530 1270,1530 1290,1480']) r(q[0], P(q.slice(2))) })
  for (const q of ['60,1450 80,1476 70,1500', '440,1440 470,1460 464,1490', '680,1380 700,1400 690,1420', '960,1450 980,1474 976,1496', '1420,1450 1440,1470 1436,1496']) ink(O(q), 5)
  // the turf: a broad calm top to stand on, its edge hanging a little over the rock
  bold(() => r('G', B('-30,1130! 200,1104 520,1120 800,1106 1160,1124 1530,1100! 1530,1330! 1440,1364 1340,1326! 1230,1372 1100,1330! 980,1368 860,1334! 730,1378 590,1332! 470,1370 350,1330! 220,1372 110,1328! 40,1350 -30,1336!')), 3)
  // head, neck and back in one line; face and breast are white areas inside it. (x, y) of the bill's root is the same in both birds.
  const bill = () => { r('L', B('96,-526! 128,-528 144,-520! 136,-476 144,-428! 120,-424 96,-428!')); r('Y', B('144,-520! 172,-508 184,-496! 176,-464 184,-434! 144,-428! 136,-476')); r('R', B('184,-496! 218,-470 238,-430! 212,-430 184,-434! 176,-464')); ink(O('142,-462 190,-456 230,-436'), 4) }
  const face = () => { r('S', B('97,-524! 50,-540 0,-524 -34,-482 -14,-436 40,-412 97,-430!')); ink(B('24,-478! 40,-500 54,-518! 72,-498 88,-474! 56,-470'), 4); look(56, -488, 11, .3); ink(O('24,-474 0,-456 -18,-438'), 4) }
  bold(() => at('upright', 368, 1244, 1.42, 0, () => {
    paddleBirdsA(70, -12, .92); paddleBirdsA(-34, 6, .92)
    at('trunk', 0, -76, 1, 0, () => { fan(['E', 'U'], '-110,-110 -80,-70', '-220,-14 -170,20', 2, 66, { tip: .4 })
      const b = B('97,-528! 58,-570 -4,-580 -68,-550 -102,-486 -116,-410 -146,-320 -166,-220 -158,-120 -120,-50 -60,-12 10,0 84,-14 142,-70 168,-160 164,-260 138,-340 112,-390 97,-428!'); r('E', b); within(b, () => r('S', B('260,-376! 124,-372 56,-340 14,-270 -6,-180 -10,-90 20,20! 260,20!'))); ink(b)
      fan(['E', 'L'], '-40,-200 -80,-200 -116,-190', '-50,-40 -116,-30 -180,-70', 3, 72, { tip: .5, shaft: .5 }); fan(['L', 'E'], '-30,-260 -80,-270 -124,-250', '-20,-120 -90,-104 -156,-130', 3, 76, { tip: .2 }); cap('E', '-134,-236 -130,-310 -88,-356 -36,-340 -10,-262', '-10,-262 -70,-216 -134,-236', 3, 20)
      fluff('60,-250 126,-230 40,-170 110,-150 30,-90 90,-70 134,-110', 15); face()
      // the catch: three small fish side by side, held by the head, their tails hanging out of the bill
      for (const [x, y, a, c] of [[202, -446, -16, 'U'], [164, -446, 0, 'K'], [124, -444, 15, 'U']]) at('catch', x, y, 1, a, () => { const f = B('-13,-10! -22,30 -18,70 -7,98! -30,134! 0,122 30,134! 7,98! 18,70 22,30 13,-10!'); bold(() => r(c, f, 5), 2); ink(O('-7,98 0,103 7,98'), 4); ink(L('0,24 0,74'), 4) })
      bill() })
  }), 5)
  // its mate leans forward to look at the catch
  bold(() => at('leaning', 1066, 1250, [-1.32, 1.32], 0, () => {
    paddleBirdsA(44, -12, .92); paddleBirdsA(-60, 6, .92); at('up', 0, -26, 1, 0, () => {
    fan(['E', 'U'], '-200,-160 -180,-120', '-292,-120 -262,-60', 2, 64, { tip: .4 })
    const b = B('157,-326! 120,-370 60,-384 0,-362 -40,-312 -100,-276 -180,-230 -240,-160 -262,-104! -200,-70 -110,-50 -10,-48 80,-64 144,-110 172,-170 170,-206 157,-230!'); r('E', b); within(b, () => r('S', B('260,-190! 160,-178 90,-160 40,-120 -40,-90 -140,-80 -240,-90! -200,0! 260,0!'))); ink(b)
    fan(['E', 'L'], '-90,-170 -80,-140 -60,-110', '-290,-150 -270,-104 -210,-70', 3, 60, { tip: .5, shaft: .5 }); fan(['L', 'E'], '-40,-200 -30,-160 -20,-120', '-190,-190 -190,-134 -140,-90', 3, 66, { tip: .2 }); cap('E', '30,-116 34,-180 0,-226 -50,-236 -100,-216', '-100,-216 -90,-150 30,-116', 3, 18)
    fluff('100,-120 60,-90 130,-150 10,-76', 14); at('head', 60, 200, 1, 0, () => { face(); bill() }) })
  }), 5)
  // thrift on the turf: a full clump with buds, a pair, one half out of the page
  const thrift = (x, y, hs, blades) => at('thrift', x, y, 1, 0, () => { for (const [u, h, q, t] of hs) { ink(O([[u * .2, 0], [u * .6, -h * .5], [u, -h]]), 6); at('flower', u, -h, q, t, () => { if (q < .86) { r('P', B('-34,0! -38,-34 0,-64 38,-34 34,0! 0,12')); ink(O('0,-6 -4,-28 0,-50'), 5); return } r('P', B('-40,4! -56,-14 -46,-32! -44,-54 -22,-56! 0,-76 22,-56! 44,-54 46,-32! 56,-14 40,4! 20,16 0,6 -20,16')); ink(L('-20,-14 -28,-34'), 4); ink(L('0,-18 0,-44'), 4); ink(L('20,-14 28,-34'), 4) }) } for (const [a, l] of blades) r('M', FE(0, 8, a, l, 34, 1, (a + 90) * .003, .2)) })
  bold(() => { thrift(762, 1330, [[-72, 122, .96, -16], [56, 128, .84, 14], [-6, 184, 1.1, 2]], [[-150, 110], [-112, 130], [-34, 120], [-66, 96]]); thrift(1400, 1336, [[-40, 110, .95, -10], [34, 160, .9, 8]], [[-140, 90], [-60, 110]]); thrift(60, 1340, [[20, 130, 1, 6], [92, 90, .84, 24]], [[-50, 100], [-20, 90], [-110, 110]]) }, 2)
}),
scene('rooster', 'Farmyard Rooster', () => {
  bg('K'); pen(5, () => { r('Y', E(180, 230, 120)); cloud(620, 140, .8, 'S'); land('G', '-10,900 300,860 700,900 1510,860'); r('R', P('860,910 860,470 1000,250 1200,130 1400,250 1540,470 1540,910')); within(P('860,910 860,470 1000,250 1200,130 1400,250 1540,470 1540,910'), () => each(12, i => ink(L([[890 + i * 56, 100], [890 + i * 56, 920]]), 4)))
    r('S', P('826,500 976,232 1200,96 1424,232 1560,470 1560,400 1444,200 1200,50 956,200 790,480')); r('S', Q(1120, 250, 160, 150)); r('B', Q(1142, 272, 116, 106)); ink(L('1200,272 1200,378'), 6); ink(L('1142,326 1258,326'), 6) 
    r('S', Q(-10, 760, 560, 40)); r('S', Q(-10, 860, 560, 40)); each(4, i => r('B', P([[30 + i * 140, 980], [30 + i * 140, 710], [62 + i * 140, 674], [94 + i * 140, 710], [94 + i * 140, 980]]))) })
  land('S', '-10,970 400,1000 900,960 1510,990')
  const thigh = t => r('O', FUR(t, 44, 16, .9))
  bold(() => at('rooster', 0, 0, 1, 0, () => {
    // sickle feathers, the longest above
    fan(['U', 'G', 'L', 'U', 'G', 'L'], '900,760 950,790 990,840 1000,900', '1130,420 1390,520 1450,740 1360,960', 6, [120, 128, 116], { tip: 1, shaft: .45, bend: [-.2, -.3, -.24], rev: true, root: .4 })
    fan(['G', 'U'], '900,740 960,800 980,880', '1130,640 1210,760 1190,930', 4, 100, { tip: .7, bend: [-.2, -.24, -.16], root: .4 })
    r('O', T('860,1100 872,1170 852,1240 856,1310', [28, 22, 21, 23], 0, 1, false)); claws(856, 1322, 1.35, -1); r('O', T('690,1110 700,1180 672,1260 672,1360', [30, 23, 22, 24], 0, 1, false)); claws(672, 1376, 1.45, -1); each(4, i => { ink(O(`${656 + i * -2},${1210 + i * 36} 674,${1220 + i * 36} ${692 - i},${1210 + i * 36}`), 4); ink(O(`${842},${1180 + i * 32} 858,${1190 + i * 32} ${874},${1180 + i * 32}`), 4) })
    thigh('760,960! 800,1050 830,1130_! 896,1130! 950,1040 980,900!')
    r('B', B('450,560! 420,680 430,820 500,960 600,1040 760,1060 900,1010 990,920 1030,820! 980,760 860,700 740,560!'))
    thigh('560,950! 600,1050 658,1140_! 730,1140! 800,1050 820,900!')
    fan(['U', 'G'], '830,850 880,830 930,800', '1040,1010 1100,970 1110,890', 3, 104, { tip: .5, shaft: .5 }); fan(['G', 'U'], '740,840 800,790 880,760', '900,1010 990,980 1030,880', 3, 124, { tip: .3, shaft: .5 }); fan(['R', 'O'], '670,820 740,760 820,720', '770,980 870,950 930,850', 3, 130, { tip: .15 })
    row(['O', 'Y'], '450,600 570,670 730,620', 5, [250, 290, 280], 130, [106, 84, 50], { tip: 1, shaft: .3 }); row(['Y', 'O'], '480,470 580,500 690,460', 4, [210, 230, 230], 124, [106, 84, 54], { tip: 1, shaft: .4 })
    r('R', B('430,300! 396,240 398,170 430,156 462,184 474,214! 468,130 500,86 540,96 556,150 556,196! 576,128 624,104 652,140 640,200 628,236! 672,204 716,210 724,250 690,300 660,320! 560,330'))
    r('O', B('440,310! 500,270 600,270 670,310 712,400 716,500 640,540 520,530 450,500!')); r('R', B('440,310! 520,300 590,330 600,410 550,460 460,470 420,420!')); r('Y', B('440,310! 380,300 310,350! 370,360 424,376!')); r('S', B('424,384! 380,390 346,420! 390,440 440,426!')); r('R', B('440,430! 400,480 400,560 440,590 480,560 490,500 500,456!')); r('S', E(530, 372, 34)); look(526, 370, 19)
  }), 5)
  puff(432, 1310, 1.08, 1); puff(180, 1320, 1.3, 1); puff(1210, 1330, 1.25, 1, { peck: 1 })
  each(9, i => ink(E(1370 + i * 12 - i % 3 * 26, 1462 + i % 3 * 16, 8, 5, i * 30), 4))
  bold(() => { for (const [x, h, f] of [[50, 170, 1], [1450, 330, -1]]) { r('G', FE(x, 1530, -90 - f * 16, h, 52, 1, f * .18)); r('G', FE(x + 38, 1530, -90 + f * 12, h * .8, 48, 1, f * .2)) } }, 2)
}),
scene('ducks', 'Duck Family Outing', () => {
  bg('K'); pen(5, () => { cloud(760, 130, .8, 'S'); land('L', '-10,330 300,250 640,310 1000,240 1510,320'); treeB(300, 502, 330, 'M'); treeB(90, 512, 430, 'G', -1); treeB(1230, 502, 300, 'M', -1); treeB(1400, 512, 440, 'G'); land('G', '-10,490 400,505 900,490 1510,505', 1510); for (const x of [120, 300, 520, 1060, 1220, 1380]) { ink(L([[x, 556], [x - 10, 506]]), 5); ink(L([[x + 16, 556], [x + 20, 494]]), 5); ink(L([[x + 32, 556], [x + 46, 514]]), 5) } }); land('U', '-10,560 400,575 900,560 1510,575')
  bold(() => at('duck', 60, 60, 1, 0, () => {
    fan(['S', 'E'], '1130,670 1150,720', '1390,560 1410,640 1360,730', 3, 92, { tip: .5, shaft: .5 })
    const M = B('500,404! 524,346 584,308 660,318 712,378 708,460 692,540 740,600 860,606 1000,596 1120,610 1236,640! 1250,740 1220,816 1156,872! 1040,896 900,904 740,898 610,874! 540,830 496,750 506,650 552,576 560,516 520,486!'); r('E', M); within(M, () => { row(['S', 'E'], '1130,860 660,850', 6, 130, 78, 14, { tip: .15 }); row(['E', 'S'], '1080,800 660,790', 5, 130, 78, 12, { tip: .15 }) }); ink(M)
    r('B', B('506,650! 552,576 562,556! 620,590 692,566! 740,640 730,760 700,840 676,896! 610,874! 540,830 496,750')); r('B', B('500,404! 524,346 584,308 660,318 712,378 708,460 696,520! 630,550 560,520! 560,516 520,486!')); r('S', B('560,516! 630,546 698,516! 692,566! 620,596 552,570!'))
    r('Y', B('500,400! 440,426 390,476 344,500! 356,530 420,532 520,490!')); r('S', B('512,452! 560,446 640,446 713,424! 712,480 698,516! 630,546 560,516! 534,500')); ink(O('628,398 660,396 690,404'), 6); ink(O('540,470 510,460 440,482 354,512'), 4); dot(450, 446, 7, 5, -30); look(596, 396, 18)
    fan(['E', 'B'], '1000,770 1010,720 1030,690', '1290,790 1330,730 1310,670', 3, 74, { tip: .5, shaft: .45 }); fan(['U', 'S'], '890,790 910,730 940,680', '1130,850 1200,780 1190,690', 4, 88, { tip: .3, shaft: .55 }); fan(['S', 'E'], '800,770 830,710 880,670', '960,840 1030,770 1040,680', 3, 112, { tip: .15 }); cap('E', '770,800 730,730 750,660 820,630 920,650', '920,650 890,740 770,800', 3, 28)
    fluff('640,700 580,730 650,780 560,800 690,770', 18)
  }), 5)
  // water that laps over the belly of a swimmer: a low wavy edge in front of it, and rings that run out
  const lap = (x, y, w, h, n) => { const p = [], e = z => Object.assign(z, { corner: true }); each(2 * n + 1, i => { const u = -1 + i / n; p.push([x + u * w, y + (i % 2 ? h * .22 : 0) - h * .1 * (1 - u * u) + h * .36 * u ** 6]) }); e(p[0]); e(p.at(-1)); r('K', B([...p, [x + w * .8, y + h * .62], [x + w * .36, y + h * .94], [x - w * .2, y + h], [x - w * .7, y + h * .74]])); ink(O([[x - w * 1.1, y + h * .3], [x - w * .96, y + h * .86], [x - w * .5, y + h * 1.26], [x - w * .1, y + h * 1.38]]), 5); ink(O([[x + w * .2, y + h * 1.36], [x + w * .66, y + h * 1.14], [x + w * 1.02, y + h * .72], [x + w * 1.1, y + h * .24]]), 5) }
  lap(1034, 910, 456, 92, 7)
  // a duckling: round head, small flat bill, soft down; the head turns by `a` about the neck
  const duckling = (x, y, k, f, a) => { at('duckling', x, y, [k * f, k], 0, () => {
    const H = t => setBirdsA(t, 62, -150, 1, 1, a)
    const o = B('-206,-108! -166,-68 -116,-58 -62,-72 ' + H('-72,40 -84,-6 -66,-58 -26,-88! -20,-114! 0,-94! 22,-112! 26,-90 62,-72 84,-36! 84,16! 64,46') + ' 142,-76 158,-50 172,-30! 162,-20 172,4 186,20! 172,52 90,84 0,90 -90,80 -156,46 -178,14 -204,-6! -190,-18 -194,-40 -214,-54! -198,-72!')
    bold(() => { r('Y', o); within(o, () => { const c = B(H('96,-34! 60,-36 20,-46 -20,-30 -50,10 -110,40! -140,-120! 100,-140!')); r('B', c); ink(c); const b = B('-230,-130! -150,-70 -90,-66 -40,-84 -10,-60! -40,-30 -100,-24 -160,-34 -230,-60!'); r('B', b); ink(b) }); ink(o)
      at('head', 62, -150, 1, a, () => { r('O', B('76,-44! 106,-38 138,-24 164,-24! 180,-8 166,12 126,22 76,20!')); ink(O('84,-8 120,0 164,-6'), 4); dot(110, -22, 5, 4); look(40, -14, 14, .3); ink(O('18,-6 -4,2 -24,16'), 5) }) }, 4)
    r('B', B('30,-34! -10,-54 -60,-50 -96,-26! -112,-16 -124,-20! -116,0 -98,4! -98,16 -108,24! -76,34 -58,26! -20,38 24,8!')); ink(O('-20,-16 -50,-12 -78,-14'), 4); ink(O('-16,4 -40,8 -62,6'), 4)
    for (const [u, v] of [[104, -50], [134, -10], [100, 10], [70, -26], [40, 34], [-20, 44]]) ink(O([[u - 13, v - 6], [u - 4, v + 5], [u + 5, v + 5], [u + 13, v - 6]]), 4) })
    lap(x - 8 * k * f, y + 48 * k, 216 * k, 62 * k, 4) }
  duckling(246, 884, 1, 1, -24)
  duckling(972, 1140, .98, 1, -20)
  duckling(448, 1266, 1.22, 1, 10)
  // pads, a lily and the dragonfly it is all about
  const pad = (x, y, w, a, c = 'G') => at('pad', x, y, [w / 100, w / 100 * .36], 0, () => { const p = []; each(13, i => { const u = (a + 20 + i * 320 / 12) * Math.PI / 180; p.push([Math.cos(u) * 100, Math.sin(u) * 100]) }); const q = [Math.cos(a * Math.PI / 180) * 16, Math.sin(a * Math.PI / 180) * 16]; for (const z of [p[0], p.at(-1), q]) z.corner = true; r(c, B([...p, q])); for (const i of [2, 4, 6, 8, 10]) ink(L([q, [p[i][0] * .74, p[i][1] * .74]]), 4) })
  bold(() => { pad(1320, 1342, 170, 200); pad(1060, 1430, 180, -40); pad(860, 1452, 90, 230) }, 2)
  bold(() => at('lily', 1306, 1336, 1, 0, () => { row(['P', 'S'], '-46,-10 46,-10', 5, [110, 150, 110], 74, [-168, -12], { tip: .7 }); row(['S', 'P'], '-24,4 28,4', 2, 104, 72, [-118, -62], { tip: .7, rev: true }) }), 3)
  at('dragonfly', 1344, 1040, .95, -24, () => { for (const [a, l] of [[-122, 126], [-56, 126], [122, 112], [56, 112]]) { r('M', FE(4, 0, a, l, 66, 0)); ink(SHAFT(4, 0, a, l, 0, .2, .84), 4) } r('R', B('-46,-18! 0,-26 40,-17 66,-14 132,-13! 146,0 132,13! 66,14 40,17 0,26 -46,18!')); for (const q of [70, 92, 114]) ink(L([[q, -12], [q, 12]]), 4); ink([...E(-62, -12, 17), ...E(-62, 12, 17)], 1, true) })
  pen(6, () => { for (const [x, a, h] of [[44, -2, 470], [128, 3, 280]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-24, 0, -100, h * .85, 52, 1, -.06)); r('M', FE(30, 0, -78, h * .7, 50, 1, .08)); ink(L([[0, 0], [0, -h]]), 8); r('B', RR(-23, -h - 20, 46, 136, 22)); ink(L([[0, -h - 20], [0, -h - 56]]), 6) }) })
  for (const [x, y, w] of [[80, 690, 70]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
}),
scene('eagle', 'Eagle over the Range', () => {
  bg('K'); pen(5, () => { r('Y', E(210, 560, 190)); for (const t of ['-20,250! 80,214 190,236 280,196 400,216 520,270! 400,292 220,280 -20,306!', '1520,250! 1430,206 1330,226 1260,190 1170,214 1120,256! 1230,280 1380,268 1520,300!', '-20,470! 90,440 200,452 330,430 420,470! 300,496 140,488 -20,520!']) r('S', B(t))
    const mount = (out, snowP, shade, c) => { r(c, P(out)); within(P(out), () => { r('E', P(shade)); r('S', B(snowP)) }); ink(P(out)) }
    // one range behind the other: a long pale ridge, then the great peak off to the right, a shoulder in front of it
    mount('-60,1100 -60,800 60,690 130,730 230,600 330,700 420,660 560,800 700,760 860,1100', '-80,560! 260,520! 338,706! 300,752 262,690 220,740 160,790 110,750 40,800 -80,850!', '230,600 260,700 220,800 300,900 280,1100 900,1100 860,900 560,800 420,660 380,740 330,700', 'L')
    mount('820,1100 960,880 1030,800 1110,600 1190,440 1240,390 1290,450 1340,560 1420,640 1560,860 1560,1100', '1000,330! 1420,330! 1440,640! 1390,720 1340,640 1300,740 1250,640 1200,760 1150,660 1100,740 1000,720!', '1240,390 1266,520 1230,640 1300,760 1260,900 1330,1100 1600,1100 1600,860', 'L')
    r('U', B('700,1100! 820,960 900,990 1000,900 1090,960 1180,920! 1300,1010 1400,970 1540,1040! 1540,1120!')); for (const q of ['1000,904 1010,950 990,990', '1090,962 1110,1000', '1400,974 1396,1010', '60,694 74,740 60,790', '130,732 150,790 140,850', '430,670 450,740 430,800', '1110,604 1090,680', '1030,804 1040,860 1020,900']) ink(O(q), 4)
    land('U', '-10,1010 130,950 260,1010 420,930 600,1000 900,960 1060,1010 1200,930 1360,1000 1510,940')
    // firs, no two alike: tall and thin, broad, young, one leaning
    const spruce = (x, y, h, w, n, a, c) => at('spruce', x, y, 1, a, () => { const p = [[0, -h]], q = []; each(n, i => { const t = (i + 1) / n, yy = -h + h * .92 * t; p.push([w * t ** .8 * .62, yy - h * .05 / n], Object.assign([w * t ** .8 * rnd(.88, 1.08), yy + rnd(0, 8)], { corner: true }), Object.assign([w * t ** .8 * .5, yy - 3], { corner: true })); q.unshift(Object.assign([-w * t ** .8 * .5, yy - 3], { corner: true }), Object.assign([-w * t ** .8 * rnd(.88, 1.08), yy + rnd(0, 8)], { corner: true }), [-w * t ** .8 * .62, yy - h * .05 / n]) }); p[0].corner = true; r(c, B([...p, ...q])); each(n - 2, i => { const t = (i + 2.2) / n; ink(O([[-w * .22 * t, -h + h * .92 * t - 14], [0, -h + h * .92 * t - 4], [w * .2 * t, -h + h * .92 * t - 16]]), 4) }) })
    for (const q of [[140, 1300, 250, 90, 3, 0, 'M'], [215, 1290, 330, 84, 5, 0, 'M'], [1130, 1310, 300, 92, 4, 1, 'M'], [40, 1310, 420, 110, 6, -1, 'G'], [350, 1290, 230, 78, 3, 2, 'G'], [1290, 1330, 430, 104, 6, 0, 'G'], [1455, 1340, 320, 96, 4, -2, 'M']]) spruce(...q) })
  pen(5, () => land('M', '-10,1290 200,1262 500,1280 1000,1270 1250,1296 1510,1284'))
  // the crag: a ledge to stand on, steps below it, cracks
  const C = B('-20,1530! -20,1330! 110,1310 250,1322! 300,1270 420,1254! 640,1240 860,1244 1080,1236! 1130,1290 1160,1340! 1290,1346 1400,1380! 1440,1420 1530,1440! 1530,1530!')
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['S', 'M'], '470,960 560,1010', '340,1300 520,1350', 4, [96, 92], { tip: .15, shaft: .5 })), 5)
  bold(() => r('B', C), 4); within(C, () => { r('S', B('260,1330! 330,1300 640,1290 900,1300 1150,1350! 1100,1360 900,1352 660,1366 440,1350!')); r('E', B('440,1350! 660,1366 900,1352 1100,1360! 1060,1430 1080,1540! 500,1540! 490,1430!')); r('B', B('440,1350! 700,1366! 716,1420 690,1470 700,1540! 500,1540! 490,1430!')); r('S', B('690,1470! 800,1456 900,1466! 912,1540! 700,1540!')); r('B', B('900,1352! 1100,1360! 1060,1430 1080,1540! 912,1540! 884,1420!')); r('E', B('250,1322! 440,1350 490,1430! 400,1450 270,1440!')); r('S', B('110,1384! 250,1370! 270,1440! 290,1540! 100,1540! 130,1450!')); r('E', B('1150,1396! 1260,1392 1250,1460! 1260,1540! 1090,1540! 1070,1440!')); r('S', B('-20,1330! 110,1310 250,1322! 270,1360 200,1376 60,1370 -20,1384!')); r('S', B('1160,1340! 1290,1346 1400,1380 1440,1420! 1360,1410 1250,1392 1140,1396!')) }); ink(C)
  for (const t of ['600,1364 590,1410 606,1450', '1010,1358 1000,1400', '1340,1410 1350,1450 1336,1490', '790,1362 800,1400', '350,1470 340,1500']) ink(O(t), 5)
  // a foot in three-quarter view, the toes to the right: hind toe, then the three that close over the edge, claws hooked down
  const talon = (x, y) => at('talon', x, y, 1, 0, () => {
    ink(B('-66,12! -92,18 -104,44! -80,38 -60,34!'), 3, true); r('Y', B('-22,-30! -56,-14 -76,8! -74,30 -56,36! -30,22 0,14!'))
    const toe = (t, c) => { ink(B(c), 3, true); r('Y', B(t)) }
    toe('0,-34! 40,-36 84,-18! 108,0 104,22 84,24! 60,10 20,0!', '92,-4! 122,2 132,42! 112,30 86,26!'); toe('-6,-26! 34,-20 66,10! 84,36 74,58 54,56! 34,36 0,16!', '64,34! 92,44 90,86! 74,70 48,58!'); toe('-26,-20! 8,-14 20,22! 28,52 12,72 -8,66! -20,40 -34,8!', '18,48! 34,70 18,106! 8,84 -14,70!')
    r('Y', B('-30,-92! -28,-46 -36,-14! -24,0 0,2 24,-10 38,-28! 30,-50 30,-92!')); for (const t of ['-28,-60 0,-52 29,-60', '-30,-34 0,-26 32,-34', '48,-30 46,-14 38,-2', '78,-20 76,-4 66,10', '26,-10 20,6 8,14', '56,4 50,22 36,34', '-2,8 -14,16 -30,18', '20,30 4,38 -16,38', '-40,-18 -44,0 -36,18']) ink(O(t), 4) })
  // a thigh that narrows to the ankle and ends in a few pointed feathers around the shank
  const thigh = (l, q, x, y) => r('B', FUR(`${l} ${x - 38},${y}_! ${x - 27},${y + 26}! ${x - 16},${y + 4}! ${x},${y + 36}! ${x + 14},${y + 4}! ${x + 28},${y + 26}! ${q}`.replace(/! (?=\d+,\d+!)/g, '_! '), 50, 18, .9)), tuft = q => { const [x, y] = q.split(',').map(Number); ink(O(`${x - 20},${y - 20}! ${x - 15},${y + 4} ${x},${y + 20}! ${x + 14},${y + 2} ${x + 18},${y - 22}!`), 4) }
  bold(() => at('eagle', 0, 0, 1, 0, () => {
    talon(850, 1226); thigh('740,820! 740,960 776,1070 812,1152', '888,1152 914,1080 930,980 900,830!', 850, 1152); for (const q of ['884,960', '918,1016', '856,1030', '894,1080', '848,1108']) tuft(q); at('foot', -30, 0, 1, 0, () => talon(630, 1236))
    const chest = B('680,300! 640,380 570,490 500,620 450,770 430,900 450,980! 560,1030 680,1020 800,960 890,850 940,710 950,560 920,440 890,360!'); r('B', chest); within(chest, () => plumage(['B', 'O', 'S'], 830, 470, 160, 560, 86)); ink(chest)
    thigh('500,900! 508,1000 548,1090 578,1162', '654,1162 726,1080 764,980 780,880!', 616, 1162); for (const q of ['690,960', '640,1010', '710,1030', '590,1060', '664,1074', '620,1118']) tuft(q)
    fan(['E', 'B'], '600,800 560,800 520,780', '420,1200 370,1150 350,1070', 3, 104, { tip: .5, shaft: .5 }); fan(['B', 'O'], '740,740 660,740 560,720', '570,1060 490,1050 420,970', 4, 112, { tip: .35, shaft: .5 }); fan(['O', 'S'], '790,640 700,630 590,610', '690,920 590,920 480,830', 4, 124, { tip: .2, shaft: .6 }); fan(['B', 'O'], '800,560 720,540 640,530', '770,770 670,770 560,700', 4, 112, { tip: .1 })
    cap('B', '580,640 610,540 680,470 760,460 820,520 840,620', '840,620 710,650 580,640', 4, 30)
    // white head and neck in one piece, shaggy below
    r('S', FUR('930,240_! 880,196 800,184 730,206! 672,290 640,390 600,470_! 660,500 740,520 830,520 910,480 950,420! 930,390 906,362!', 54, 32, .5))
    for (const t of ['730,300 716,336 690,366', '760,360 740,400 712,430', '820,380 800,420 780,450', '870,400 862,436 846,462', '770,240 744,262 730,286', '690,410 680,440 660,466']) ink(O(t), 5)
    r('O', B('900,352! 956,339 1010,337 1044,346! 1014,378 950,386 906,376!')); r('Y', B('922,242! 972,234 1024,244 1062,274 1084,324 1082,388! 1066,356 1042,342 1010,337 956,339 900,352! 890,322 896,280')); ink(O('950,238 964,284 952,338'), 5); ink(O('858,344 880,352 904,352'), 5); dot(988, 276, 8, 6); look(856, 286, 21, .3); ink(B('936,262! 890,236 836,236 784,268! 838,250 884,248 922,272!'), 2, true); ink(O('820,226 860,216 900,222'), 4)
  }), 5)
  // alpine grass in the cracks, a low tuft and a tall one
  bold(() => { grass(70, 1530, 260, 250, 6); grass(1400, 1530, 330, 300, 6, ['M', 'G']) }, 2)
}),
scene('woodpecker', 'Woodpecker at Work', () => {
  bg('M'); pen(5, () => { r('Y', E(420, 640, 215)); land('K', '-10,1010 200,950 520,1000 1000,940'); land('G', '-10,1150 260,1110 560,1160 1000,1120')
    for (const [x, w, f] of [[70, 44, 1230], [330, 32, 1200]]) { r('S', B(`${x - w},-20! ${x - w - 6},700 ${x - w - 10},${f - 90} ${x - w - 44},${f + 10}! ${x},${f + 24} ${x + w + 44},${f + 10}! ${x + w + 10},${f - 90} ${x + w + 6},700 ${x + w},-20!`)); each(7, i => { const y = 80 + i * 150 + x * .15, s = i % 2 ? 1 : -1; ink(B(`${x + s * (w + 2)},${y - 10}! ${x + s * w * .3},${y - 2} ${x - s * w * .2},${y + 4}! ${x + s * w * .4},${y + 14} ${x + s * (w + 3)},${y + 12}!`), 3, true) }) }
    land('Y', '-10,1236 60,1250 200,1222 340,1220 560,1262 1000,1240') })
  // the trunk, and near its edge the hole he works on
  const TR = B('952,-20! 948,200 940,420 930,640 926,860 914,1060 896,1240 866,1390 780,1530! 1560,1530! 1470,1400 1432,1200 1410,900 1420,500 1430,-20!')
  bold(() => r('B', TR), 5)
  within(TR, () => { for (const q of ['1010,-20 1004,60 1012,190', '1110,-20 1116,80 1104,170', '1230,0 1224,130 1240,260', '1340,40 1330,200 1344,380', '1240,520 1256,640 1240,760', '1100,600 1090,680 1100,760', '1330,520 1322,640 1336,800', '1160,800 1150,880 1162,950', '1010,1040 1000,1160 966,1290', '1100,1290 1086,1390 1050,1490', '1250,1320 1240,1410 1220,1500', '1390,1230 1400,1320 1430,1420', '1000,560 992,620 996,664', '960,1330 930,1420 880,1500']) ink(O(q), 5) }); ink(TR)
  at('hole', 60, 6, 1, 0, () => {
    r('S', B('1080,246! 1140,262 1184,330 1192,420 1170,510 1116,566! 1050,560 992,520 956,440 962,350 1010,276!')); const H = B('1076,300 1124,326 1144,400 1130,474 1084,514 1022,486 988,410 1012,334')
    bold(() => r('E', H), 2); within(H, () => { r('O', B('1000,280! 1160,280! 1160,540! 1060,540! 1104,470 1112,400 1096,336 1050,300!')) }); ink(H, 6)
    for (const q of ['1040,284 1030,300', '1120,280 1130,300', '1166,350 1152,362', '1174,440 1156,440', '1146,510 1132,498', '1060,544 1062,528', '1000,500 1012,486']) ink(L(q), 4)
  })
  // ivy climbs the far side of the trunk
  bold(() => { ink(O('1330,1530 1376,1380 1340,1220 1392,1070 1352,900 1384,760 1350,640'), 9); for (const [x, y, a, l, c] of [[1356, 1440, 20, 150, 'G'], [1364, 1330, 172, 140, 'M'], [1346, 1220, -20, 150, 'M'], [1386, 1090, -164, 130, 'G'], [1372, 980, 24, 130, 'G'], [1356, 880, -28, 140, 'M'], [1382, 770, -160, 130, 'M'], [1352, 650, -80, 140, 'G']]) { r(c, TF(B('0,0! 6,-24 0,-48 26,-54! 50,-50 64,-70 84,-66! 92,-40 120,-24 146,0! 120,24 92,40 84,66! 64,70 50,50 26,54! 0,48 6,24').map(([o, ...v]) => [o, ...v.map(q => q * l / 146)]), x, y, a)); ink(TF(L([[l * .1, 0], [l * .74, 0]]), x, y, a), 4) } }, 2)
  bold(() => { for (const [x, y, k, a] of [[1194, 1085, .8, -3], [1120, 1240, 1, 3]]) at('shelf', x, y, k, a, () => { const S = B('-150,-6! -128,-54 -60,-88 40,-94 122,-60 150,-6! 96,38 0,54 -96,38'); r('S', S); within(S, () => { r('O', B('-170,-120! -150,-34! -80,2 0,14 80,2 150,-34! 170,-120!')); r('B', B('-130,-120! -104,-66! -50,-42 0,-36 60,-44 110,-74! 130,-120!')) }); ink(S) }) }, 3)
  // a foot that holds the bark: two toes up, two down, all in one outline, each with its claw
  const grip = (x, y, k) => at('grip', x, y, k, 0, () => { const toe = ['0,0 6,-50 40,-104', '0,0 50,-36 108,-46', '0,0 50,20 104,44', '-4,0 6,44 34,96'], all = toe.flatMap(t => T(t, [21, 17, 13]))
    for (const t of toe) { const { p, t: d } = along(t, 1), a = Math.atan2(d[1], d[0]) * 180 / Math.PI; ink(TF(B('0,-11! 24,-12 44,8! 18,8 0,11!'), p[0] + d[0] * 6, p[1] + d[1] * 6, a), 2, true) }
    ink(all, 14); r('O', all, 0); for (const t of toe) for (const u of [.5, .74]) { const { p, t: d } = along(t, u); ink(L([[p[0] - d[1] * 9, p[1] + d[0] * 9], [p[0] + d[1] * 9, p[1] - d[0] * 9]]), 4) } })
  const shank = (x, y, u, v, w = 30) => { r('O', T([[x, y], [(x + u) / 2, (y + v) / 2 + 5], [u, v]], [w, w - 5, w], 0, 1, true)); for (const s of [.42, .66]) { const p = x + (u - x) * s, q = y + (v - y) * s + 3; ink(L([[p - 5, q - 12], [p + 3, q + 12]]), 4) } }
  bold(() => { shank(800, 712, 936, 660, 30); grip(940, 656, .8) }, 4)
  bold(() => { shank(840, 960, 958, 926, 32); grip(966, 922, .86) }, 4)
  // the stiff tail is pressed against the bark and carries him
  bold(() => fan(['E', 'S'], '700,1090 740,1070', '836,1424 916,1300', 4, 78, { tip: .75, shaft: .4, bend: .05 }), 5)
  bold(() => at('pecker', 34, 0, 1, 0, () => {
    r('E', B('790,366! 776,326 730,300 660,306 618,350 600,420 588,500 546,600 514,720 510,860 540,990 600,1090 664,1160! 720,1150! 752,1080! 764,1040 770,1010! 784,1008! 794,986! 810,988! 814,966! 832,964! 838,920 840,870 838,820 822,700 794,600 768,520 774,466 790,426!'))
    r('S', B('790,426! 774,466 768,520 794,600 822,700 838,820 840,870 838,920 832,964! 814,966! 810,988! 794,986! 784,1008! 770,1010! 764,1040 752,1080! 720,1150! 690,1100 680,900 650,700 670,560 700,470!'))
    r('S', B('790,408! 740,402 690,420 650,470 600,540! 580,580 560,604! 640,600 720,560 768,520! 772,470 790,426!')); r('R', B('786,440! 750,440 700,460 668,506! 710,512 750,496 771,484!'))
    r('R', B('790,366! 776,322 730,280 650,226 560,196 440,200! 500,226 528,254! 470,262 426,300! 494,302 544,326! 516,346 502,380! 570,372 606,404! 660,352 730,346!')); ink(O('836,868 800,846 762,866 740,910 744,970'), 5); fluff('796,896 780,944', 15); ink(O('730,318 660,270 580,244'), 5); ink(O('690,322 630,296 580,288'), 5)
    r('E', B('790,360! 880,374 1018,400! 1022,414! 890,428 790,434!')); ink(O('790,396 870,402 980,407'), 4); look(716, 388, 19, .3)
    fan(['E', 'U'], '600,900 660,920', '640,1200 752,1130', 3, 88, { tip: .6, bar: 3 }); fan(['U', 'E'], '540,820 660,830', '570,1090 716,1020', 4, 96, { tip: .35, bar: 3 }); fan(['E', 'U'], '540,710 660,720', '530,950 696,890', 4, 104, { tip: .2, bar: 2 })
    cap('E', '516,790 516,680 566,610 644,630 690,740', '690,740 610,785 516,790', 3, 32); fluff('740,600 716,680 780,700 730,770 790,800 730,880', 19)
  }), 5)
    for (const [x, y, a, k] of [[860, 250, -34, 1], [868, 110, 62, 1], [730, 110, 14, 1]]) at('chip', x, y, k, a, () => { r('S', P('-64,-8 -38,-34 44,-30 66,4 26,34 -48,26'), 6); ink(L('-30,2 30,-2'), 4) })
  bold(() => { stoolB(196, 1450, 340, 'R', -3); stoolB(510, 1500, 270, 'O', 6); grass(90, 1530, 200, 330, 4); grass(436, 1530, 110, 190, 3, ['M', 'G']); grass(720, 1535, 130, 130, 3) }, 2)
}),
scene('swallows', 'Swallow Nest', () => {
  // in the barn: a window on the fields, boards, beams
  planks('S', 'O', -60, -10, 1580, 1520, 9)
  pen(6, () => { r('B', Q(1110, 286, 330, 280)); r('E', Q(1086, 552, 378, 36)); const W = Q(1144, 318, 262, 214); r('K', W); within(W, () => { r('Y', E(1338, 450, 34)); r('L', B('1130,470! 1200,446 1290,474 1420,446! 1420,600! 1130,600!')); r('G', B('1130,506! 1240,488 1340,512 1420,490! 1420,600! 1130,600!')) }); ink(W); ink(L('1275,318 1275,532'), 14); ink(L('1144,410 1406,410'), 14) })
  // an old lantern on its hook
  bold(() => at('lamp', 190, 250, 1, 0, () => { ink(O('0,0 0,40 14,60 0,76 -14,62'), 9); ink(O('-78,190 -70,110 0,76 70,110 78,190'), 8); r('E', B('-34,126! -26,100 26,100 34,126!')); r('R', B('-74,182! -60,140 -34,126! 34,126! 60,140 74,182!')); r('Y', B('-62,182! -80,250 -58,330! 58,330! 80,250 62,182!')); r('O', B('0,216! 28,262 26,300 0,322 -26,300 -28,262')); r('R', B('-70,330! 70,330! 84,392! -84,392!')); ink(L('-76,360 76,360'), 4) }), 3)
  bold(() => { r('B', Q(-20, 120, 1540, 130)); for (const q of ['20,216 90,210 160,218', '250,206 330,214 420,206', '520,218 600,210 700,218', '800,204 880,212 980,206', '1080,216 1170,208 1270,218', '1360,208 1430,216 1500,208']) ink(O(q), 5); each(5, i => { r('E', Q(70 + i * 330, -20, 130, 180)); ink(L([[100 + i * 330, 20], [100 + i * 330, 120]]), 4) }) }, 4)
  bold(() => { r('B', Q(-20, 1190, 1540, 124)); for (const q of ['20,1230 90,1238 170,1230', '60,1278 130,1270 190,1280', '590,1240 680,1232 780,1242', '680,1280 790,1288 900,1278', '900,1230 990,1240 1090,1232', '1040,1282 1120,1274 1210,1284', '1230,1238 1330,1230 1440,1240', '1320,1282 1400,1274 1470,1282']) ink(O(q), 5) }, 4)
  // the young look out over the rim, begging
  const chick = (x, y, k, a) => bold(() => at('chick', x, y, k, a, () => {
    r('U', B('0,-104 -66,-94 -112,-44 -126,30 -128,110 -140,240! 140,240! 128,110 126,30 112,-44 66,-94'))
    r('S', B('-88,120! -60,96 -20,104 0,120! 20,104 60,96 88,120! 104,240! -104,240!'))
    r('Y', B('0,-172! 44,-128 84,-84 100,-36! 66,-4 30,30 0,44! -30,30 -66,-4 -100,-36! -84,-84 -44,-128')); r('R', B('0,-134! 30,-104 56,-70 66,-38! 42,-14 20,8 0,16! -20,8 -42,-14 -66,-38! -56,-70 -30,-104')); r('P', B('0,-70! 20,-46 26,-22 14,-4 0,4! -14,-4 -26,-22 -20,-46'))
    for (const s of [1, -1]) { look(s * 78, 44, 18, .3); ink(O(`${s * 118},4 ${s * 138},-14 ${s * 146},-34`), 6); ink(O(`${s * 112},-30 ${s * 126},-52 ${s * 128},-72`), 6) }
  }), 4)
  chick(1212, 756, .9, 7); chick(970, 762, .9, -6)
  // pellets of mud, laid row on row; straws stick out
  const N = B('580,884! 740,912 920,918 1120,912 1310,884! 1322,930! 1310,1000 1290,1060! 1276,1110 1232,1140! 1220,1176 1190,1206! 1130,1200 1090,1214! 1000,1200 940,1212! 860,1202 800,1214! 760,1196 710,1200! 690,1160 664,1136! 616,1110 610,1056! 580,1010 584,950!')
  for (const t of ['640,1060 570,1080 520,1070', '690,1130 610,1150 570,1180', '1270,1050 1330,1058 1370,1040', '1230,1120 1290,1140 1330,1138', '1290,960 1360,952 1410,964']) ink(O(t), 8)
  bold(() => r('B', N), 5)
  within(N, () => { const C = []; each(5, j => each(9, i => C.push([560 + i * 98 + (j % 2) * 50 + rnd(-16, 16), 930 + j * 66 + rnd(-10, 10), (i * 7 + j * 5) % 11, i + j * 2]))); C.sort((a, b) => a[2] - b[2])
    for (const [x, y, , k] of C) { const w = rnd(56, 72), h = rnd(38, 48), a = rnd(-14, 14); at('pellet', x, y, 1, a, () => { r('BOS'[k % 3], B([0, 1, 2, 3, 4, 5, 6].map(i => { const q = i * 360 / 7 + rnd(-12, 12), z = rnd(.86, 1.1); return [Math.cos(q * Math.PI / 180) * w * z, Math.sin(q * Math.PI / 180) * h * z] }))); if (k % 2) ink(O([[-w * .4, h * .3], [-w * .1, h * .5], [w * .25, h * .42]]), 4) }) }
  }); ink(N)
  for (const t of ['700,1010 760,1050 800,1044', '900,1090 960,1060 1040,1072', '1120,980 1170,1024 1240,1030']) ink(O(t), 7)
  bold(() => r('S', B('560,890! 566,850 620,848 650,870! 690,858 750,866 780,882! 830,872 890,876 920,892! 980,874 1040,876 1070,886! 1120,866 1170,866 1200,874! 1236,846 1300,842 1330,866! 1340,900 1310,924 1270,922! 1230,950 1170,952 1140,936! 1090,964 1030,964 990,950! 940,970 880,966 850,950! 800,964 740,960 710,938! 660,944 600,930')), 3)
  for (const t of ['870,906 920,916 980,908', '1030,920 1080,914 1120,922', '1160,900 1210,908 1250,898', '1200,928 1230,926 1250,918', '900,934 930,940 960,934']) ink(O(t), 4)
  // the parent on the rim: a round body, the long folded wing crossing the root of one deeply forked tail
  bold(() => at('parent', -27, 20, .95, 0, () => {
    const t = B('470,760! 400,900 330,1060 262,1230 196,1420! 296,1290 372,1160 424,1056! 420,1180 402,1310 366,1450! 460,1320 530,1160 580,1000 620,850!'); r('U', t); ink(O('386,1010 330,1140 268,1280'), 4); ink(O('520,1020 480,1160 428,1300'), 4)
  }), 5)
  bold(() => { gripBirdsB(612, 900, .96, 1, 2, 'E'); gripBirdsB(742, 870, .96, 1, 2, 'E') }, 2)
  bold(() => at('parent', -27, 20, .95, 0, () => {
    const b = B('842,384! 816,320 756,284 682,288 624,330 592,400 566,490 520,580 474,680 448,790 440,880! 480,912 540,900! 600,886 680,872 760,836 824,770 860,680 868,590 856,510 846,440!'); r('U', b)
    within(b, () => { r('S', B('900,560! 800,590 720,600 700,700 600,820 420,860! 420,1000! 900,1000!')); r('R', B('900,410! 780,400 734,430 724,490 770,524 900,520!')); r('E', B('900,520! 770,524 724,490 700,540 730,590 800,596 900,570!')); }); ink(b)
    r('O', B('834,366! 884,372 934,414! 892,436 848,452!')); ink(O('796,418 850,414 930,414'), 4); look(764, 368, 21, .3)
    fan(['E', 'U'], '560,640 640,740', '300,1140 440,1080', 4, 84, { tip: .85, shaft: .5, bend: .03, rev: true }); fan(['U', 'E'], '570,570 700,680', '416,900 610,850', 4, 92, { tip: .3, shaft: .55 })
    fan(['E', 'U'], '592,552 716,600', '478,790 676,756', 4, 88, { tip: .15 })
    cap('U', '546,630 556,560 600,500 650,484 704,518 724,590 716,640', '716,640 630,680 546,630', 4, 26); fluff('800,650 760,700 826,720 740,770 690,810 780,790', 17)
  }), 5)
}),
scene('cardinals', 'Cardinals and Holly', () => {
  bg('U'); pen(5, () => { r('Y', E(750, 540, 330)); land('L', '-10,900 250,830 500,890 800,820 1100,890 1510,810')
    each(3, i => at('snowfir', [90, 1330, 1450][i], [1050, 1010, 1060][i], [1.5, 1, 1.4][i], 0, () => each(3, j => { const w = 120 - j * 28, y = -30 - j * 74; r('G', B(`0,${y - 110}! ${w * .5},${y - 46} ${w},${y}! 0,${y + 16} ${-w},${y}! ${-w * .5},${y - 46}`)); if (j) r('M', B(`0,${y - 112}! ${w * .42},${y - 56} ${w * .74},${y - 26}! ${w * .4},${y - 44} ${w * .2},${y - 14} 0,${y - 40} ${-w * .2},${y - 14} ${-w * .4},${y - 44} ${-w * .74},${y - 26}! ${-w * .42},${y - 56}`)) })))
    land('S', '-10,1040 300,990 700,1050 1100,1000 1510,1050'); each(5, i => at('flake', [110, 640, 210, 830, 1110][i], [170, 60, 440, 330, 90][i], [1, .85, .7, .7, .8][i], i * 11, () => each(3, j => at('arm', 0, 0, 1, j * 60, () => { ink(L('0,-46 0,46'), 5); ink(L('-14,-42 0,-28 14,-42'), 4); ink(L('-14,42 0,28 14,42'), 4) })))) })
  const holly = (x, y, a, l, c = 'G') => at('holly', x, y, l / 100, a, () => { r(c, B('0,0! 12,-16 14,-34! 30,-22 42,-24 50,-40! 60,-24 72,-22 84,-32! 86,-16 92,-6 108,0! 92,6 86,16 84,32! 72,22 60,24 50,40! 42,24 30,22 14,34! 12,16')); ink(L('0,0 90,0'), 5); ink(L('30,0 42,-16'), 4); ink(L('30,0 42,16'), 4); ink(L('56,0 68,-14'), 4); ink(L('56,0 68,14'), 4) })
 pen(6, () => { ink(O('1540,40 1440,110 1330,130'), 13); holly(1330, 130, 176, 170, 'M'); holly(1340, 130, 60, 150) }); bold(() => { for (const [x, y] of [[1372, 116], [1322, 160]]) r('R', E(x, y, 32)) }, 1); dot(1378, 130, 5); dot(1328, 174, 5)
  bold(() => { ink(O('640,1150 612,1205 624,1270'), 11); ink(O('980,1120 1010,1180 1000,1230'), 12); limb('B', '-40,1190 360,1150 760,1110 1130,1070 1540,1080', [62, 64, 64, 60, 50], 18); snow('690,1050 790,1038 900,1024', 46, 4); }, 4)
  // both sit fluffed over the branch, only the tips of their toes in sight; the tails hang straight down behind it
  bold(() => { fan(['R', 'O'], '262,920 350,960', '150,1366 268,1400', 3, 78, { tip: .1, shaft: .55, root: .46 }); fan(['O', 'S'], '1216,890 1300,860', '1296,1376 1410,1338', 3, 76, { tip: .1, shaft: .55, root: .46, rev: true }) }, 5)
  bold(() => { gripBirdsB(404, 1136, .97, 1, -4); gripBirdsB(552, 1120, .97, 1, -5); gripBirdsB(1050, 1068, .97, 1, -4); gripBirdsB(1184, 1060, .97, 1, 0) }, 2)
  bold(() => at('he', 0, 10, 1, 0, () => {
    r('O', B('574,520! 620,512 654,488 676,462! 640,456 600,452 570,446!')); r('O', B('568,388! 612,394 662,420 700,460! 650,470 606,466 566,452!'))
    r('R', B('586,384! 572,322 520,250 430,184 318,128! 352,196 382,246 396,292! 356,330 344,392 338,440! 296,494 246,600 214,740 212,880 236,990! 290,1034 336,1026! 390,1062 450,1046! 510,1064 570,1026! 640,970 690,860 706,740 690,640 652,574 600,530!'))
    ink(O('530,310 470,244 404,198'), 5); ink(O('490,322 446,272 412,240'), 5)
    ink(B('582,384! 562,376 544,384 522,402! 536,418 540,436 536,462! 532,500 546,532 580,548 612,540 634,508! 604,502 578,482 566,452! 584,430 578,408 568,388!'), 4, true); look(504, 414, 21, .3)
    fan(['R', 'O'], '330,800 440,850', '226,1060 372,1040', 3, 92, { tip: .55, shaft: .45 }); fan(['O', 'R'], '330,720 500,780', '244,950 440,980', 3, 112, { tip: .3, shaft: .55 }); fan(['R', 'O'], '330,660 510,670', '290,840 480,860', 3, 112, { tip: .1 })
    cap('R', '284,720 300,620 360,560 440,552 510,600 540,700', '540,700 410,730 284,720', 3, 32); fluff('600,640 650,720 596,790 650,850 566,900 610,960 520,1000', 21)
  }), 5)
  // she sits a little lower and looks up at him
  bold(() => at('she', 0, -52, 1, 0, () => {
    r('S', B('964,662! 920,650 888,626 868,598! 904,594 940,592 970,588!')); r('S', B('972,530! 928,532 878,558 842,596! 890,608 934,606 974,594!'))
    r('O', B('954,526! 970,460 1026,392 1108,330 1216,280! 1186,344 1160,390 1144,434! 1182,474 1196,534 1204,580! 1240,624 1274,680 1302,740 1318,860 1300,960! 1250,1020 1206,1010! 1160,1048 1104,1032! 1040,1052 984,1010! 916,950 872,850 860,740 886,690 940,660!'))
    ink(O('1010,450 1066,390 1132,342'), 5); ink(O('1050,462 1090,416 1126,384'), 5)
    ink(B('956,526! 976,518 996,524 1018,542! 1004,558 1000,576 1004,602! 1008,640 994,672 960,688 928,680 908,648! 936,642 960,622 974,594! 956,570 962,548 972,530!'), 4, true); look(1036, 554, 20, -.3)
    fan(['O', 'S'], '1090,790 1200,740', '1180,1010 1306,1010', 3, 88, { tip: .55, shaft: .45 }); fan(['S', 'O'], '1040,740 1200,690', '1110,940 1284,900', 3, 108, { tip: .3, shaft: .55 }); fan(['O', 'R'], '1040,660 1190,640', '1070,830 1240,800', 3, 106, { tip: .1 })
    cap('O', '1010,700 1030,610 1090,560 1160,566 1220,620 1244,700', '1244,700 1130,726 1010,700', 3, 30); fluff('950,760 910,810 960,860 930,920 1000,950 1010,1010', 20)
  }), 5)
  bold(() => { holly(624, 1272, 166, 180); holly(624, 1272, 74, 190, 'M'); holly(1000, 1246, 146, 180, 'M'); holly(1000, 1246, 40, 170); holly(1000, 1246, 92, 190, 'M') }, 2)
  bold(() => { for (const [x, y] of [[590, 1268], [654, 1276], [620, 1318], [964, 1244], [1034, 1246], [1000, 1290]]) r('R', E(x, y, 36)) }, 1); for (const [x, y] of [[590, 1268], [654, 1276], [620, 1318], [964, 1244], [1034, 1246], [1000, 1290]]) dot(x + 6, y + 16, 5)
}),
scene('bluejay', 'Blue Jay and Oak', () => {
  bg('S'); pen(5, () => { r('Y', E(1130, 420, 300)); ink(O('1540,-30 1400,90 1250,130'), 12); ink(O('-30,130 80,170 170,260'), 11); oak(1250, 130, 150, 290, 'O'); oak(1400, 90, 78, 280, 'R'); oak(160, 250, 50, 280, 'O'); oak(70, 166, 100, 250, 'R') })
  bold(() => at('tail', 0, 0, 1, 0, () => { fan(['K', 'U', 'K'], '560,960 600,990 640,1010', '180,1310 280,1400 400,1430', 4, [104, 100], { tip: .15, bar: 5 }) }), 5)
  ink(O('1010,1120 1000,1170 970,1226'), 13); ink(O('1010,1120 1050,1170 1088,1222'), 12); ink(O('1260,1100 1290,1180 1340,1240'), 13); ink(O('80,1160 110,1200 100,1260'), 12); ink(O('800,1130 790,1160 800,1190'), 12)
  bold(() => limb('B', '-40,1150 380,1110 800,1090 1150,1130 1540,1010', [66, 70, 66, 62, 56], 20), 4)
  bold(() => { oak(800, 1180, 94, 290, 'G'); oak(1330, 1230, 50, 270, 'R'); oak(100, 1240, 92, 225, 'R'); acorn(956, 1344, 1.05, 6); acorn(1100, 1340, 1.05, -6) }, 2)
  bold(() => { perch(690, 1100, 1.2, 1, 'E', 4); perch(872, 1092, 1.15, -1, 'E', 0) }, 2)
  bold(() => at('jay', 0, 0, 1, 0, () => {
    r('U', B('1012,360! 990,296 930,240 850,200 740,170 610,160! 670,196 710,226 650,226! 712,262 744,296 700,300! 740,340 746,400 710,480 630,590 560,710 510,830 500,930! 560,960 700,900 820,700 860,500 900,400')); ink(O('910,250 830,216 750,200'), 5); ink(O('900,290 830,262 766,250'), 5); ink(O('850,310 810,302 776,300'), 5)
    r('S', B('1010,440! 1024,540 1010,660 960,790 900,880 880,980 830,1050 780,1026 740,1066 690,1036 630,1040 570,1000 540,930! 640,800 760,640 820,560'))
    r('S', B('1012,360! 950,320 880,326 830,376 820,450 850,530 920,570 1012,540!')); r('E', T('820,350 780,430 812,526 900,584 1014,556', [14, 24, 28, 26, 18], 0, 1, false)); ink(O('1004,384 966,376 940,380'), 8); look(912, 388, 24, .3)
    r('E', B('1008,350! 1080,356 1174,414! 1090,424 1010,420!')); r('E', B('1010,420! 1090,424 1140,432! 1080,462 1008,464!'))
    fan(['U', 'K'], '740,760 660,780 600,760', '500,1130 430,1120 380,1060', 3, 100, { tip: .5, bar: 4 })
    fan(['K', 'U'], '830,700 730,720 630,700', '640,1050 560,1060 470,980', 4, 104, { tip: .3, bar: 3 }); fan(['S', 'K'], '850,640 760,630 660,630', '770,920 670,920 560,850', 4, 108, { tip: .1, bar: 2 }); fan(['U', 'L'], '850,600 780,580 700,590', '830,790 740,790 630,750', 4, 100, { tip: .1 })
    cap('U', '646,676 700,592 770,560 830,572 876,620 880,704', '880,704 760,704 646,676', 3, 32); fluff('940,640 920,730 960,720 880,800 840,880 780,960', 22)
  }), 5)
}),
scene('ostrich', 'Ostrich Trio', () => {
  bg('K'); pen(5, () => { r('Y', E(1060, 330, 200)); land('L', '-10,760 260,700 520,740 900,690 1200,740 1510,690'); land('O', '-10,840 400,800 900,840 1510,800') })
  const neck = (way, w, n) => { r('P', T(way, w, 0, 1, false)); each(n, i => { const { p, t } = along(way, .16 + i * .68 / (n - 1)), h = mix(w, .16 + i * .68 / (n - 1)); ink(O([[p[0] - t[1] * h * -.55, p[1] - t[0] * h * .55], [p[0] + t[0] * 9, p[1] + t[1] * 9], [p[0] - t[1] * h * .55, p[1] + t[0] * h * .55]]), 4) }) }
  const plume = (cs, way, n, l, w, a) => row(cs, way, n, l, w, a, { tip: .15, shaft: .35, bend: [-.08, .08], root: .1 })
  const side = (f, open) => { each(3, i => r(i % 2 ? 'S' : 'E', FE(44 + i * 24, -92 + i * 14, -76 + i * 26, 88, 32, .8, .1, .4))); r('P', B('-60,-36! -30,-104 40,-124 110,-84 124,0 84,74 0,100 -40,92 -60,46!'))
    r('O', B('-60,-36! -150,-24 -230,8 -254,44! -160,56 -60,50!')); at('jaw', -50, 50, 1, open ? -16 : 0, () => r('O', B('0,0! -100,6 -190,-2! -150,32 -60,48 4,42!'))); dot(-150, 10, 9, 5, -14); r('S', E(4, -34, 45)); look(-2, -30, 26, -.3); ink(O('-46,-48 -24,-78 10,-86 46,-70'), 7); each(3, i => ink(O([[-44 + i * 13, -56 - i * 11], [-60 + i * 13, -66 - i * 12], [-68 + i * 15, -84 - i * 11]]), 5)) }
  // left: looks out over the plain
  bold(() => { plume(['E', 'B'], '80,1250 300,1130 480,1230', 6, 300, 130, [130, 60]); neck('300,560 350,720 270,900 290,1160', [44, 46, 54, 74], 6); plume(['B', 'E'], '190,1130 290,1080 390,1140', 4, 170, 104, [122, 58]); at('left', 300, 480, 1.05, 4, () => side(1, false)) }, 5)
  // right: bends down and calls
  bold(() => { plume(['B', 'E'], '1040,1240 1230,1130 1430,1240', 6, 300, 130, [125, 50]); neck('1140,660 1100,800 1220,950 1220,1170', [44, 46, 54, 74], 6); plume(['E', 'B'], '1130,1130 1235,1080 1340,1140', 4, 170, 104, [122, 58]); at('right', 1130, 590, [-1.02, 1.02], -6, () => side(1, true)) }, 5)
  bold(() => at('mid', 0, 0, 1, 0, () => {
    plume(['S', 'E'], '430,1350 750,1150 1070,1350', 8, 330, 150, [140, 40]); neck('750,420 770,640 730,860 750,1180', [58, 60, 66, 96], 8); plume(['E', 'S'], '600,1170 750,1110 900,1170', 5, 230, 116, [128, 52])
    at('front', 750, 330, 1.2, 0, () => { each(5, i => { const u = i - 2; r(i % 2 ? 'S' : 'E', FE(u * 16, -132, -90 + u * 24, 104 - Math.abs(u) * 12, 34, .8, u * .06, .4)) }); r('P', B('-90,-110 -40,-148 40,-148 90,-110 124,-50 112,30 70,80 -70,80 -112,30 -124,-50'))
      r('O', B('0,162! -70,158 -130,130 -152,86! 0,110 152,86! 130,130 70,158')); r('O', B('0,-44! 44,-24 90,16 144,44 158,82! 90,116 0,126 -90,116 -158,82! -144,44 -90,16 -44,-24')); pairInk(E(30, 26, 9, 6, 30), 2, true)
      for (const f of [-1, 1]) { r('S', E(f * 82, -52, 50)); look(f * 78, -46, 29); r('L', B(`${f * 34},-76! ${f * 52},-108 ${f * 96},-114 ${f * 134},-54! ${f * 88},-84`)); each(3, i => ink(O([[f * (112 + i * 9), -82 + i * 15], [f * (136 + i * 9), -90 + i * 17], [f * (152 + i * 8), -108 + i * 20]]), 6)) } })
  }), 5)
  bold(() => { for (const [x, h, f] of [[60, 260, 1], [170, 190, -1], [1330, 200, 1], [1450, 280, -1]]) { r('G', FE(x, 1530, -90 - f * 16, h, 54, 1, f * .18)); r('Y', FE(x + 34, 1530, -90 + f * 12, h * .8, 48, 1, f * .2)) } }, 2)
}),
scene('stork', 'Storks on the Chimney', () => {
  bg('K'); pen(5, () => { r('Y', E(1160, 400, 235)); land('M', '-10,1130 260,1060 560,1110 900,1050 1200,1100 1510,1030')
    land('Y', '-10,1290 300,1250 700,1270 1200,1240 1510,1280')
    treeB(66, 1330, 230, 'G'); treeB(1450, 1320, 230, 'G', -1) })
  // the roof rises to its ridge behind the chimney
  const RF = P('150,1352 1366,1352 1560,1540 -50,1540'); pen(6, () => { r('R', RF); within(RF, () => scallops('R', 'O', -90, 1400, 1700, 170, 122, .8)); ink(RF); each(11, i => r(i % 2 ? 'S' : 'O', B(`${134 + i * 114},1368! ${134 + i * 114},1336 ${148 + i * 114},1326! ${240 + i * 114},1326! ${254 + i * 114},1340 ${254 + i * 114},1368!`))) })
  // the chimney
  bold(() => { bricks('O', 'S', 400, 1230, 700, 300, 5, 4); r('E', RR(360, 1196, 780, 62, 14)) }, 4)
  const back = '200,1010 420,950 760,930 1100,950 1310,1010'
  bold(() => r('B', B('180,1010! 400,940 760,920 1120,940 1330,1010! 1200,1080 760,1100 320,1080')), 4)
  // a third one comes gliding in: both wings spring from the shoulder, the hand feathers spread, neck and legs stretched out
  bold(() => at('flier', 238, 350, .98, -7, () => {
    r('E', B('70,-20! 120,-60 168,-130 200,-206 206,-276! 184,-250 176,-226! 170,-256 158,-274! 146,-244 142,-206! 130,-232 116,-244! 108,-214 108,-176! 60,-120 20,-20!'))
    for (const t of ['-90,-8! -140,-4 -178,2! -204,-4 -218,2! -200,8 -178,8! -140,6 -90,4!', '-90,8! -130,14 -160,20! -186,16 -200,24! -180,30 -160,27! -130,24 -90,20!']) ink(B(t), 3, true)
    ink(B('190,-42! 226,-34 286,-10! 226,-18 188,-20!'), 3, true)
    r('S', B('-104,-18! -60,-34 0,-42 66,-40 116,-40 156,-54 184,-50 200,-34 186,-14 132,-8 92,14 30,30 -40,22 -108,8! -96,0!')); look(176, -36, 6, .3)
    r('E', B('84,-30! 112,-96 104,-170 74,-240 22,-296! 14,-272 24,-244! -8,-274 -34,-280! -34,-250 -14,-218! -50,-240 -78,-238! -70,-206 -44,-182! -76,-192 -104,-184! -88,-154 -58,-136! -86,-140 -108,-128! -84,-100 -54,-92! -74,-90 -90,-76! -64,-50 -30,-26! 30,-4!'))
    r('S', B('84,-30! 112,-96 104,-170 78,-226! 56,-206 60,-184! 30,-180 28,-152! 2,-146 6,-118! -20,-108 -10,-80! -34,-66 -30,-26! 30,-4!'))
    for (const t of ['66,-216 44,-250', '44,-186 4,-240', '18,-154 -30,-198', '-2,-116 -56,-152', '-22,-84 -60,-104']) ink(O(t), 4) }), 3)
  // flight feathers with black ends
  const dark = (cs, roots, tips, n, w, o, q = 46) => { const [a, b] = [roots, tips]; each(n, i => { const t = n > 1 ? i / (n - 1) : .5, p = along(a, t).p, z = along(b, t).p, bend = o.bend || 0, f = QL(...p, ...z, w, o.tip, bend), l = Math.hypot(z[0] - p[0], z[1] - p[1]); r(cs[i % cs.length], f); const u = 1 - q / l, c = [p[0] + (z[0] - p[0]) * u, p[1] + (z[1] - p[1]) * u], d = [(z[0] - p[0]) / l, (z[1] - p[1]) / l]
    within(f, () => ink(B([[c[0] - d[1] * w, c[1] + d[0] * w], [c[0] + d[0] * 14, c[1] + d[1] * 14], [c[0] + d[1] * w, c[1] - d[0] * w], [z[0] + d[1] * w + d[0] * 30, z[1] - d[0] * w + d[1] * 30], [z[0] - d[1] * w + d[0] * 30, z[1] + d[0] * w + d[1] * 30]].map(e => Object.assign(e, { corner: true }))), 1, true)); ink(QS(...p, ...z, bend, .5, u - .04), 4) }) }
  // he stands guard
  bold(() => at('he', -50, -76, 1, 0, () => {
    const leg = (a, b, e) => { r('R', T([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b, [(b[0] + e[0]) / 2 - 2, (b[1] + e[1]) / 2], e], [22, 15, 23, 14, 17], 0, 1, true)); ink(O([[b[0] - 18, b[1] - 12], [b[0], b[1] - 2], [b[0] + 18, b[1] - 12]]), 4); ink(O([[b[0] - 18, b[1] + 10], [b[0], b[1] + 20], [b[0] + 18, b[1] + 10]]), 4) }
    leg([486, 800], [452, 970], [484, 1170]); leg([606, 800], [600, 966], [634, 1170])
    r('S', B('424,760! 438,820 450,874! 468,862! 484,882! 512,826 536,770!')); r('S', B('546,770! 562,820 580,872! 600,860! 616,878! 650,816 672,740!'))
    fan(['E'], '360,640 400,690', '96,760 150,836', 2, 92, { tip: .3, shaft: .5 })
    const HB = B('772,190! 736,150 680,142 630,172 610,236 618,310 640,380 640,440 596,494 510,530 420,570 330,640 270,720! 340,780 440,822 550,826 650,792 726,722 764,630 766,530 744,440 722,366 720,306 742,270 776,250!'); r('S', HB); within(HB, () => { fan(['M', 'S'], '664,500 700,490 742,480', '676,730 724,720 766,650', 3, 66, { tip: .9, shaft: .3, root: .06 }); fan(['S', 'M'], '644,400 690,390 726,400', '640,620 700,630 752,580', 3, 66, { tip: .9, shaft: .3, root: .06 }) }); ink(HB)
    r('O', B('770,186! 860,206 980,250 1096,312! 960,292 860,272 776,252!')); ink(O('752,230 800,234 940,262 1080,306'), 4); ink(B('694,206 716,182 744,188 768,216! 742,226 712,228'), 4); look(724, 205, 13, .3)
    dark(['E'], '470,710 540,690', '206,800 306,846', 2, 108, { tip: .3, bend: .04 }); fan(['E'], '580,690 610,650', '390,850 500,840', 2, 96, { tip: .25, bend: .04 })
    fan(['S', 'M'], '520,590 610,640', '280,740 470,800', 4, 100, { tip: .15 }); cap('S', '440,610 500,560 590,560 650,610 670,700', '670,700 560,700 440,610', 4, 26); fluff('670,330 660,280', 16)
  }), 5)
  // she sits on the eggs, her bill on her breast
  bold(() => at('she', 10, 0, 1, 0, () => {
    dark(['E'], '1230,900 1210,960', '1440,850 1456,930', 2, 90, { tip: .3 })
    const SB = B('930,560! 954,514 1006,490 1064,508 1094,562 1092,630 1076,690 1090,744 1160,780 1260,830 1326,900 1350,1000! 1200,1100 940,1100! 860,1020 838,930 866,830 930,756 972,694 972,640 962,616!'); r('S', SB); within(SB, () => { fan(['M', 'S'], '930,790 990,790 1050,790', '860,960 930,1010 1010,1000', 4, 60, { tip: .9, shaft: .3, root: .06 }); fan(['S', 'M'], '970,690 1020,680 1070,700', '890,880 960,900 1040,900', 4, 62, { tip: .9, shaft: .3, root: .06 }) }); ink(SB)
    r('O', B('930,558! 870,650 810,760 776,860! 850,790 910,710 964,620!')); ink(O('968,586 930,630 860,740 786,844'), 4); ink(B('1012,560 996,536 968,538 944,566! 966,584 996,584'), 4); look(982, 560, 13, -.3)
    dark(['E'], '1190,890 1130,950', '1400,966 1330,1010', 2, 96, { tip: .3 }); fan(['S', 'M'], '1100,870 1040,960', '1310,920 1210,1100', 3, 122, { tip: .15 }); cap('S', '1000,1060 980,930 1010,850 1080,815 1160,850', '1160,850 1140,960 1000,1060', 4, 26); fluff('1020,620 1050,650', 16)
  }), 5)
  // a deep nest of sticks, laid round and round, their ends standing out
  const N = B('190,1040! 340,1050 760,1056 1170,1050 1320,1040! 1310,1100 1240,1170 1130,1222! 390,1222! 270,1170 200,1100')
  bold(() => { r('B', N); for (const t of [[290, 1130, 60, 1096], [1230, 1150, 1450, 1108], [330, 1200, 130, 1180], [1180, 1206, 1380, 1190]]) twigB('S', ...t, 38)
    let k = 0; for (const [x, y, u, v, b] of [[360, 1238, 760, 1204, 10], [1160, 1236, 700, 1216, -10], [230, 1160, 600, 1214, 12], [1290, 1150, 900, 1210, -12], [520, 1196, 960, 1150, 12], [160, 1096, 520, 1160, 12], [1340, 1100, 990, 1172, -14], [820, 1130, 1200, 1178, 10], [420, 1150, 800, 1096, 10], [1110, 1090, 700, 1146, 10], [1390, 1068, 1010, 1130, 12]]) twigB('BOSE'[k++ % 4], x, y, u, v, 46, b) }, 4)
  for (const t of ['140,1140 90,1146 50,1170', '1340,1140 1400,1146 1440,1166', '270,1210 220,1236 196,1266', '1250,1214 1310,1236 1330,1266', '540,1220 520,1262 530,1290', '960,1216 980,1256 1004,1276']) ink(O(t), 6)
  bold(() => { for (const t of [['S', 70, 1034, 460, 1078, 42, -12], ['B', 1430, 1030, 1060, 1076, 42, -12], ['O', 640, 1032, 250, 1094, 44, 12], ['O', 1240, 1092, 880, 1036, 44, 12], ['S', 540, 1076, 970, 1048, 44, 12], ['B', 330, 1108, 700, 1092, 42, 8]]) twigB(...t) }, 4)
}),
scene('quails', 'Quail Covey', () => {
  bg('K'); pen(5, () => { r('Y', E(826, 360, 200)); land('L', '-10,640 260,520 560,610 900,500 1200,590 1510,500'); 
    r('G', B('1290,850! 1290,700 1340,660 1390,670 1420,610 1490,600 1530,640! 1530,850!')); r('G', B('-20,850! -20,650 40,620 90,660 140,650 180,700 230,720 240,850!')); land('M', '-10,800 300,760 700,800 1100,740 1510,790') })
  land('S', '-10,1010 400,960 900,990 1510,940')
  pen(5, () => { for (const [x, y, w] of [[860, 1380, 130], [250, 1330, 100]]) { r('E', B(`${x - w / 2},${y}! ${x - w * .42},${y - w * .34} ${x - w * .05},${y - w * .5} ${x + w * .38},${y - w * .36} ${x + w / 2},${y}! ${x + w * .2},${y + w * .1} ${x - w * .25},${y + w * .09}`)); ink(O([[x - w * .2, y - w * .3], [x + w * .05, y - w * .36]]), 4) } for (const [x, y, w] of [[700, 1330, 90], [930, 1450, 60], [120, 1240, 90], [1420, 1220, 70]]) ink(O([[x - w, y], [x - w * .3, y - 9], [x + w * .4, y + 4], [x + w, y - 4]]), 4) })
  const plume = t => r('E', B(t))
  // the hen behind him, round as a ball, on the lookout to the other side
  bold(() => at('hen', 966, 822, [-.9, .9], 0, () => {
    fan(['B', 'L'], '250,180 210,260', '470,300 400,390', 3, 90, { tip: .4, shaft: .5 })
    plume('-226,-366! -214,-430 -240,-492 -296,-516 -344,-496 -356,-452 -336,-424 -304,-436 -280,-424 -262,-398 -256,-362!')
    const b = B('-330,-236! -334,-300 -296,-352 -236,-368 -172,-340 -138,-280 -126,-206 -70,-130 30,-70 150,0 240,90 284,190 270,300 190,390 60,440 -100,430 -230,370 -316,270 -350,150 -346,40 -312,-60 -292,-140 -306,-190 -324,-206!'); r('S', b)
    within(b, () => { const V = B('-400,130! -260,130 -100,160 100,210 400,230! 400,500! -400,500!'); within(V, () => plumage(['Y', 'S', 'O'], -360, 130, 700, 330, 100)); ink(V)
      r('B', B('-400,-262! -330,-272 -270,-288 -210,-286 -150,-236 -80,-190! -80,-460! -400,-460!')); r('Y', B('-400,-262! -330,-272 -270,-288 -210,-286 -150,-236 -80,-190! -130,-176 -180,-214 -220,-244 -280,-246 -340,-230!')); r('Y', B('-330,-196! -280,-196 -220,-180 -190,-130 -210,-80 -260,-60 -330,-70!')) }); ink(b)
    r('E', B('-328,-240! -360,-238 -394,-216 -412,-172! -370,-172 -322,-190!')); ink(O('-280,-206 -340,-206 -400,-182'), 4); look(-256, -224, 17, -.3)
    fluff('-270,-150 -240,-116 -290,-20 -230,10 -300,60 -180,-60 -240,80 -170,40', 18)
    fan(['B', 'L'], '80,60 40,150', '330,260 230,370', 4, 100, { tip: .3, shaft: .55 }); fan(['O', 'B'], '30,10 -60,120', '200,160 50,290', 4, 108, { tip: .12 }); cap('B', '-130,150 -150,60 -110,-20 -40,-50 40,-10', '40,-10 20,90 -130,150', 4, 26)
  }), 5)
  // the cock
  const body = B('330,452! 340,390 386,344 450,336 512,366 546,430 560,500 610,570 700,640 810,720 910,820 980,930! 940,1030 860,1130 740,1210 580,1230 430,1190 320,1090 262,960 256,820 296,700 342,620 352,570 336,520!')
  bold(() => at('cock', -70, 66, .95, 0, () => {
    plume('442,352! 452,276 426,198 364,156 292,162 240,206 226,266 250,306 296,304 334,276 366,256 394,268! 408,304 404,352!')
    r('L', body); within(body, () => { const V = B('200,900! 330,900 500,930 700,960 1000,980! 1000,1300! 200,1300!'); within(V, () => plumage(['S', 'O', 'Y'], 220, 900, 760, 330, 104)); ink(V)
      r('B', B('300,470! 340,460 400,450 460,440 540,470 600,440! 560,300! 300,300!')); r('S', B('330,440! 400,410 480,420 520,470 540,560 500,640 420,670 330,650! 320,600! 400,610 450,580 466,520 440,474 390,460 330,476!')); r('E', B('320,476! 390,460 440,474 466,520 450,580 400,610 320,606!')) }); ink(body)
    r('E', B('332,446! 300,448 266,468 246,510! 290,514 340,524!')); ink(O('380,506 330,488 254,502'), 4); look(410, 434, 18, -.3)
    fan(['B', 'L'], '760,800 720,860', '980,950 900,1064', 3, 92, { tip: .4, shaft: .5 }); fan(['L', 'O'], '680,760 580,860', '890,990 760,1110', 4, 108, { tip: .25, shaft: .55 }); fan(['O', 'B'], '620,700 500,820', '800,880 640,1000', 4, 112, { tip: .12 })
    cap('B', '490,880 450,780 480,690 550,650 640,690', '640,690 620,800 490,880', 4, 28); fluff('350,720 410,740 310,800 390,820 340,870 440,700', 20)
  }), 5)
  // a grassy rise in front hides their feet
  bold(() => { const g = [], y = x => 1196 + 14 * Math.sin(x / 170), z = (a, b) => Object.assign([a, b], { corner: true }); each(27, i => { const x = -30 + i * 60, h = [58, 40, 66, 46, 52][i % 5], l = [10, -8, 4, 14, -4][i % 5]; g.push(z(x, y(x)), [x + 18 + l * .4, y(x) - h * .5], z(x + 30 + l, y(x) - h), [x + 42 + l * .4, y(x) - h * .45]) }); g.push(z(1590, 1196), z(1590, 1540), z(-30, 1540)); r('G', B(g)) }, 3)
  bold(() => { for (const [x, y, k, n] of [[110, 1400, 1.2, 5], [1420, 1390, 1.24, 5], [350, 1396, .74, 3]]) at('tussock', x, y, k, 0, () => each(n, i => { const m = [2, 0, 4, 1, 3].filter(z => n > 3 || z % 2 === 0)[i] - 2; r(['M', 'G', 'Y'][i % 3], FE(m * 20, 14, -90 + m * 19, 240 - Math.abs(m) * 34, 50, 1, m * .05, .22)) })) }, 2)
  bold(() => land('M', '-10,1372 160,1352 400,1366 640,1344 900,1370 1180,1346 1510,1366'), 3)
  // the young run ahead: striped down, big heads, each busy with something else
  const chick = (x, y, k, f, pose) => bold(() => at('chick', x, y, [k * f, k], 0, () => {
    for (const [u, v] of [[-22, 0], [24, 0]]) { ink(O([[u, 56], [u + (v || 4), 96]]), 9); ink(O([[u - 18, 106], [u + 4, 95], [u + 32, 104]]), 8); ink(O([[u + 4, 95], [u + 8, 112]]), 8) }
    const up = pose === 0, h = up ? B('84,-106! 60,-146 16,-154 -20,-128 -34,-82 -70,-62 -106,-28 -108,24 -70,62 -10,76 46,58 78,18 78,-28 86,-70!') : B('116,-10! 104,-52 66,-74 24,-64 -10,-54 -60,-54 -100,-26 -112,20 -80,60 -20,76 44,62 88,50 114,24!')
    r('B', up ? B('8,-140! 6,-178 -18,-206 -56,-202 -66,-184! -44,-180 -30,-164 -26,-130!') : B('66,-60! 68,-100 46,-130 10,-130 0,-112! 20,-108 32,-90 32,-56!'))
    r('O', up ? B('80,-108! 104,-102 124,-84! 104,-74 84,-72!') : B('104,-26! 138,-8 156,28! 126,32 98,28!')); r('Y', h)
    within(h, () => { r('B', up ? B('64,-160! 40,-130 0,-120 -20,-80 -60,-40 -130,-10! -130,-34! -80,-76 -50,-100 -30,-170!') : B('90,-90! 60,-50 0,-34 -60,-24 -130,20! -140,-10! -90,-50 0,-80 50,-90!')) }); ink(h)
    r('S', up ? B('34,-20! 4,-36 -36,-34 -76,-10! -56,18 -14,30 20,16 36,-6') : B('30,-4! 0,-20 -40,-18 -78,8! -56,32 -14,42 18,28 32,10')); ink(O(up ? '-40,4 -14,12 6,4' : '-40,16 -14,24 4,16'), 4); up ? look(48, -98, 12, .3) : look(82, -14, 11, .3) }), 3)
  chick(1196, 1312, 1.06, 1, 0); chick(900, 1360, 1.16, 1, 1); chick(590, 1342, 1.14, -1, 0)
  for (const [x, y] of [[190, 1450], [380, 1470], [740, 1450], [1070, 1474], [1290, 1450]]) ink(O([[x - 22, y - 26], [x - 6, y], [x, y - 34], [x + 6, y], [x + 24, y - 24]]), 4)
}),
scene('birdhouses', 'Birdhouse Lane', () => {
  bg('K'); pen(5, () => { r('Y', E(230, 230, 120)); cloud(1330, 150, .9, 'S'); land('M', '-10,880 300,790 700,850 1100,780 1510,850'); r('G', B('-20,980! -20,640! 60,600 150,650 170,740 260,760 300,860 380,900 400,980!')); r('G', B('1120,980! 1150,880 1240,860 1260,740 1350,690 1430,560 1520,560! 1520,980!')); ink(O('60,700 100,680 140,706'), 4); ink(O('180,840 220,820 260,846'), 4); ink(O('1370,780 1420,760 1460,790'), 4); ink(O('1250,900 1290,884 1330,906'), 4) })
  land('G', '-10,980 400,950 900,970 1510,940')
  pen(5, () => { r('S', P('-20,1090 1520,1070 1520,1120 -20,1140')); r('S', P('-20,1270 1520,1250 1520,1300 -20,1320')); each(9, i => { const x = 20 + i * 180; r(i % 2 ? 'S' : 'M', B(`${x},1420! ${x},1040! ${x + 42},980! ${x + 84},1040! ${x + 84},1420!`)) }) })
  const post = (x, y, w, y2 = 1530) => { r('B', Q(x - w, y, 2 * w, y2 - y)); ink(L([[x - w * .3, y + 50], [x - w * .3, y + 190]]), 4); ink(L([[x + w * .4, y + 110], [x + w * .4, y + 260]]), 4) }
  // left: a round house with a cone roof
  bold(() => at('round', 0, 0, 1, 0, () => { post(270, 820, 24); r('U', B('130,560! 130,800! 270,834 410,800! 410,560!')); each(2, i => ink(O(`130,${640 + i * 80} 270,${674 + i * 80} 410,${640 + i * 80}`), 5)); r('E', E(270, 696, 46, 50)); r('R', B('90,560! 180,440 270,310! 360,440 450,560! 270,610')); ink(O('170,480 270,512 370,480'), 5); ink(O('220,392 270,408 320,392'), 5); r('Y', E(270, 300, 24)); r('B', RR(244, 760, 52, 26, 10)) }), 4)
  // right: a tall house with a hipped roof
  bold(() => at('slim', 40, 110, 1, 0, () => { post(1270, 850, 24); r('L', P('1160,500 1380,500 1360,850 1180,850')); ink(L('1236,506 1240,844'), 5); ink(L('1306,506 1300,844'), 5); r('E', E(1270, 640, 48, 54)); r('O', P('1110,510 1200,380 1340,380 1430,510')); ink(L('1160,440 1380,440'), 5); r('Y', P('1150,850 1390,850 1390,884 1150,884')) }), 4)
  // the great house in the middle, seen a little from its side
  bold(() => at('great', 0, 0, 1, 0, () => {
    r('B', Q(736, 1100, 84, 430)); r('B', P('640,1110 736,1110 736,1200')); r('B', P('820,1110 916,1110 820,1200'))
    r('O', P('560,560 760,330 960,560 960,1050 560,1050')); r('S', P('960,560 1070,520 1070,1000 960,1050')); for (const y of [650, 740, 830, 920]) { ink(L([[960, y], [1070, y - 38]]), 5) }
    within(P('560,560 760,330 960,560 960,1050 560,1050'), () => each(5, i => r('OY'[i % 2], Q(550, 560 + i * 100, 420, 100))))
    ink(P('560,560 760,330 960,560 960,1050 560,1050')); r('S', E(760, 730, 128)); r('E', E(760, 730, 104))
    r('R', P('760,240 870,200 1150,520 1040,570')); each(3, i => ink(L([[816 + i * 72, 306 + i * 80], [926 + i * 72, 266 + i * 80]]), 5)); r('R', P('760,240 480,570 530,610 760,340 990,610 1040,570'));
    r('P', B('760,480! 720,430 680,470 700,510 760,560! 820,510 840,470 800,430')); r('Y', P('520,1050 1000,1050 1110,1000 1110,1040 1000,1096 520,1096')); r('B', RR(738, 868, 46, 84, 18))
    // a young one looks out of the round entrance
    within(E(760, 730, 104), () => { r('U', B('640,860! 650,760 690,700 750,672 806,690 836,740 840,800 850,860!')); r('S', B('700,860! 716,800 760,776 806,790 830,800 850,860!')) }); ink(E(760, 730, 104)); r('Y', B('826,726! 876,738 916,764! 872,784 830,776!')); ink(O('830,752 866,756 900,762'), 4); look(790, 738, 15, .3); ink(O('770,712 790,702 812,712'), 4)
  }), 5)
  const bird = (x, y, k, f, a, c, c2, c3, up) => at('visitor', x, y, [k * f, k], a, () => bold(() => { row([c, c3], '90,30 100,56', 2, 150, 50, [24, 36], { tip: .2 }); ink(L('-16,86 -18,120'), 8); ink(L('22,84 22,120'), 8); r(c, B('-104,-70! -84,-116 -30,-126 14,-96 40,-50 100,0 130,46! 70,84 0,96 -60,76 -96,20 -86,-30!')); r(c2, B('-86,-34! -40,-30 0,20 10,60 0,96! -60,76 -96,20')); r(c3, B('10,-50! 60,-30 110,20 150,70! 90,66 30,40 4,0!')); ink(O('40,0 70,20 100,44'), 4); ink(O('30,18 56,36 80,48'), 4); r('Y', B(up ? '-96,-100! -140,-130 -166,-128! -130,-84 -104,-64!' : '-98,-92! -152,-66 -98,-56!')); look(-56, -80, 11, -.3) }, 4))
  bird(760, 134, .84, -1, 0, 'P', 'S', 'R', true); bird(640, 940, .88, 1, 0, 'U', 'S', 'L')
  // one sings on the tall house, its short tail cocked
  at('sings', 1320, 404, .92, 0, () => bold(() => { fan(['O', 'S'], '64,0 84,26', '112,-150 158,-116', 2, 66, { tip: .3, shaft: .5 }); ink(O('-14,60 -16,92'), 9); ink(O('26,60 26,92'), 9)
    r('Y', B('-96,-118! -80,-160 -36,-176 6,-156 24,-110 50,-60 100,-10! 90,40 40,72 -20,74 -70,46 -90,0 -84,-60 -92,-84!')); r('S', B('-90,-70! -50,-60 -20,-10 -10,40 20,76! -20,74 -70,46 -90,0'))
    r('O', B('0,-70! 40,-64 90,-20 128,30! 80,40 20,20 -6,-20')); ink(O('20,-34 56,-12 94,20'), 4); ink(O('14,-8 46,12 72,28'), 4)
    r('O', B('-88,-144! -140,-148 -194,-130! -140,-96 -84,-86!')); look(-50, -128, 12, -.3) }, 4))
  // garden in front
  const stem = (x, y, y2, w = 8) => ink(O([[x, 1530], [x + 8, (y + 1530) / 2], [x, y]]), w)
  bold(() => { stem(90, 1300); stem(330, 1330); stem(600, 1290); stem(980, 1320); stem(1190, 1260); stem(1420, 1430)
    each(10, i => { const [x, y, a, l] = [[92, 1480, -40, 120], [92, 1440, 215, 90], [334, 1470, -35, 130], [334, 1500, 210, 130], [604, 1450, -38, 110], [604, 1480, 214, 120], [984, 1470, -36, 120], [1194, 1420, 212, 110], [1194, 1460, -34, 120], [1424, 1480, 214, 120]][i]; r(i % 2 ? 'G' : 'M', FE(x, y, a, l, 52, .9)) })
    daisy(90, 1290, 96, 9, 'P', 'Y', 'P'); at('sunny', 336, 1300, 1, 0, () => { each(11, i => r(i % 2 ? 'Y' : 'O', PET(0, 0, i * 360 / 11, 44, 120, 58, .5))); r('B', E(0, 0, 50)); ink(E(0, 0, 28), 4) }); tulip(600, 1250, 86, 'L', 'P', -4); tulip(1190, 1220, 90, 'R', 'O', 5); daisy(982, 1310, 92, 7, 'P', 'Y', 'S'); at('lup', 1420, 1530, 1, 0, () => { each(4, i => { const y = -110 - i * 58, w = 62 - i * 9; for (const s of [-1, 1]) r((i + (s > 0 ? 1 : 0)) % 2 ? 'P' : 'L', B(`0,${y + 14}! ${s * w * .7},${y + 22} ${s * w * 1.2},${y - 14} ${s * w * .8},${y - 44} 0,${y - 34}!`)) }); r('P', B('0,-300! -26,-330 0,-372! 26,-330')) }) }, 2)
}),
scene('hummingtrumpet', 'Trumpet Vine Visitor', () => {
  bg('S'); pen(5, () => { r('Y', E(560, 640, 460)) })
  const stalk = (t, w = 13) => ink(O(t), w), leafy = (t, n, l, w, cs) => spray(t, n, l, w, cs, { stem: 10 })
  // leaves and flower stalks grow from behind the vine, so that they end at its edge
  pen(6, () => { leafy('1330,150 1230,100 1130,100 1040,70', 3, 190, 100, ['M', 'G']); at('low', 0, 18, 1, 0, () => { LF(930, 1384, 170, 170, 92, 'G', { v: 3 }); ink(L('1046,1376 1036,1352'), 8); LF(1036, 1352, -122, 160, 90, 'M', { v: 3, bend: .06 }); ink(L('1120,1392 1100,1404'), 8); LF(1100, 1404, 172, 170, 90, 'M', { v: 3, bend: -.06 }); ink(O('1300,1376 1180,1402 1050,1376 930,1384'), 10) })
    stalk('1366,722 1316,744 1262,760', 11); LF(1262, 760, 164, 210, 108, 'G', { v: 3 }); stalk('1350,810 1390,790 1406,776', 10); LF(1406, 776, -40, 190, 100, 'M', { v: 3 }); stalk('1290,1150 1330,1160 1350,1180', 10); LF(1350, 1180, 48, 200, 104, 'G', { v: 3 }) })
  stalk('1180,330 1240,320 1310,340'); stalk('1200,960 1240,940 1300,950'); stalk('1220,1252 1262,1206 1306,1150')
  // the one it drinks from, seen from the side: the bill goes in under the front lobe and is lost in the throat
  bold(() => at('one', 0, 0, 1, 0, () => {
    r('G', B('1160,296! 1200,300 1236,316! 1238,336! 1210,356 1168,364! 1150,330'))
    r('O', B('936,262! 1010,292 1090,298 1172,300! 1186,330 1174,362! 1100,372 1030,410 966,496!')); ink(O('1030,320 1090,326 1150,324'), 4); ink(O('1030,372 1090,350 1150,342'), 4)
    r('R', B('930,300! 900,268 880,222 900,190! 922,170 952,176 966,196! 996,204 1006,236 990,262! 984,290 966,312 944,330!')); ink(O('936,290 926,250 930,214'), 4); ink(O('950,286 958,256 960,230'), 4)
    r('R', B('930,470! 906,500 892,546 914,576! 940,598 968,588 980,566! 1010,556 1018,522 1000,498! 994,470 972,452 944,440!')); ink(O('938,482 934,520 940,552'), 4); ink(O('954,478 968,506 974,532'), 4)
    r('Y', E(926, 384, 34, 104, -4)) }), 3)
  ink(B('700,433! 780,418 860,402 958,380! 958,390! 862,414 782,434 706,455!'), 3, true)
  bold(() => at('one', 0, 0, 1, 0, () => {
    r('R', B('928,290! 966,276 1000,296 1006,326! 1034,346 1036,384 1016,406! 1020,440 996,470 964,474! 946,480 934,476 926,466! 944,440 950,414 948,386! 950,350 944,318 928,290!')); ink(O('960,350 986,342 1004,338'), 4); ink(O('964,382 992,382 1014,380'), 4); ink(O('960,416 984,424 1000,434'), 4) }), 3)
  // one that opens towards us, hanging a little
  bold(() => at('two', 0, 0, 1, 0, () => {
    r('O', B('916,1046! 1000,984 1090,936 1186,914! 1206,980! 1150,1010 1090,1076 1046,1190!')); ink(O('1030,1036 1090,990 1170,952'), 4); ink(O('1064,1080 1110,1020 1170,976'), 4); r('G', B('1182,914 1216,918 1250,938! 1254,962! 1226,984 1200,984 1204,950'))
    at('mouth', 962, 1132, [.66, 1.1], -38, () => { each(5, i => at('lobe', 0, 0, 1, i * 72 + 18, () => { r('R', B('10,-50! 54,-74 100,-66 122,-34 128,4 118,40 96,68 54,74 10,50!')); ink(O('66,-22 88,-28 106,-30'), 4); ink(O('66,18 88,24 106,26'), 4) })); r('Y', E(0, 0, 62)); r('O', E(10, 4, 34)) })
  }), 3)
  bold(() => at('bud', 1216, 1256, .74, -30, () => { r('O', B('-20,-26! -90,-42 -180,-54 -250,-36 -280,0 -250,36 -180,54 -90,42 -20,26!')); ink(O('-240,0 -160,-6 -70,0'), 4); r('G', B('-34,-30! 14,-26 56,-9! 56,9! 14,26 -34,30! -46,0')) }), 3)
  // the visitor: both wings grow from the shoulder, the tail is spread
  bold(() => at('hummer', 0, 0, 1, 0, () => {
    fan(['G', 'U', 'G'], '312,1040 350,1054', '88,1300 330,1404', 4, 86, { tip: .4, shaft: .5 })
    // far wing, raised behind the back
    fan(['L', 'U'], '470,650 500,610 520,560', '110,330 190,190 300,100 410,80', 5, 96, { tip: .3, shaft: .45, bend: .05 }); fan(['M', 'G'], '490,650 520,570', '260,410 340,310 440,270', 3, 96, { tip: .15 })
    const b = B('712,434! 690,380 630,350 566,362 528,410 510,480 480,580 430,700 380,830 322,950 276,1030 204,1112! 212,1144 240,1150 258,1128! 262,1166 292,1178 308,1144! 324,1172 350,1164 356,1118! 384,1066 420,1034 470,988 556,906 620,810 660,690 680,590 700,520!')
    r('G', b); within(b, () => { r('S', B('800,500! 690,560 610,600 590,700 520,830 430,950 360,1050 308,1144! 340,1240! 800,1200!')); r('R', B('800,440! 706,458 640,470 590,520! 600,580 650,610 800,600!')) }); ink(b)
    ink(O('660,434 690,446 712,452'), 5); look(630, 424, 19, .3)
    for (const [x, y] of [[640, 510], [676, 500], [630, 554], [664, 550]]) ink(O([[x - 16, y - 8], [x, y + 8], [x + 16, y - 8]]), 4)
    fluff('600,800 560,860 510,900 460,960 400,1010 330,1000 300,1060', 16); fluff('560,440 556,506', 15)
    // near wing: long quills, coverts, and small feathers over the shoulder
    fan(['L', 'U'], '470,620 470,670 490,720', '60,530 50,690 100,850 210,960', 6, 104, { tip: .3, shaft: .45, bend: -.04 }); fan(['G', 'M'], '540,600 550,660 580,710', '240,590 240,690 300,800 390,870', 4, 108, { tip: .15 })
    cap('G', '430,590 480,558 550,552 610,576 644,630 640,690 600,730', '600,730 520,740 450,690 430,590', 4, 30); for (const [x, y] of [[500, 612], [560, 612], [530, 662], [590, 662]]) ink(O([[x + 12, y - 18], [x - 8, y], [x + 12, y + 18]]), 4)
  }), 5)
  bold(() => { limb('B', '1560,40 1330,190 1290,480 1370,760 1280,1050 1350,1300 1290,1540', [30, 30, 32, 30, 32, 34, 36], 20, .08) }, 3)
}),
]
