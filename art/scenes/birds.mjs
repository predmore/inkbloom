import { ARC, ARCH, B, E, FUR, L, O, P, PET, Q, RR, STAR, T, along, at, bg, blades, bold, bricks, cloud, daisy, dot, each, ink, land, mush, pairInk, pen, planks, pol, r, rnd, scallops, scene, short, ticks, tree, tulip, within } from '../kit.mjs'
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
// Whether a line comes too close to the edge of the page.
const outside = sh => sh.some(([, ...v]) => v.slice(-2).some(z => z < 22 || z > 1478))
// A leaf with a bent midrib and side veins; with c2 its two halves are areas of their own.
const LF = (x, y, a, l, w, c = 'G', { c2 = 0, bend = 0, v = 4, mid: end = 1 } = {}) => {
  const q = (u, s) => [u * l, s * w + bend * l * u * u], us = [0, .1, .24, .4, .58, .76, .9, 1], side = s => us.map(u => q(u, s * HALF(u))), mid = us.map(u => q(u, 0))
  const cor = p => p.map((e, i) => { const z = [...e]; if (i === 0 || i === p.length - 1) z.corner = true; return z })
  const up = cor(side(-1)), lo = cor(side(1)), m = cor(mid), put = sh => TF(sh, x, y, a)
  if (c2) { r(c, put(B([...up, ...m.slice(1, -1).reverse()]))); r(c2, put(B([...lo, ...m.slice(1, -1).reverse()]))) } else { r(c, put(B([...up, ...lo.slice(1, -1).reverse()]))); const m1 = us.slice(0, -2).filter(u => u <= end).map(u => q(u, 0)), n1 = m1.findIndex((_, i) => i > 1 && outside(put(O(m1.slice(0, i + 1))))); ink(put(O(n1 < 0 ? m1 : m1.slice(0, Math.max(2, n1)))), 5) }
  v = Math.max(1, Math.min(v, Math.floor(l / 72))); each(v, i => { const u = .16 + i * .62 / v, e = u + .13; for (const s of [-1, 1]) { const k = put(O([q(u, 0), q((u + e) / 2 - .01, s * HALF(e) * .4), q(e, s * HALF(e) * .6)])); if (e <= end + .1 && !outside(k)) ink(k, 4) } })
}
// A split leaf of the jungle: lobes with cuts towards the midrib.
const MON = (x, y, a, l, w, c = 'G', n = 4) => {
  const side = s => { const p = []; each(n, i => { const u = i / n, h = z => s * w * .5 * Math.sin(Math.PI * Math.min(.97, .16 + z * .8) ** .9); p.push(Object.assign([(u + .04) * l * .94, h(u)], { corner: i > 0 }), [(u + .13) * l * .96, h(u + .12) * 1.06], Object.assign([(u + .23) * l * .98, h(u + .22) * .96], { corner: i < n - 1 })); if (i < n - 1) { const z = [(u + .2) * l, h(u + .2) * .5]; z.corner = true; p.push(z) } }); return p }
  const tip = [l, 0], root = [0, 0]; tip.corner = root.corner = true; const put = sh => TF(sh, x, y, a)
  r(c, put(B([root, [-l * .06, -w * .2], ...side(-1), tip, ...side(1).reverse(), [-l * .06, w * .2]]))); ink(put(O([[0, 0], [l * .5, 0], [l * .8, 0]])), 5)
  each(n - 1, i => { for (const s of [-1, 1]) ink(put(O([[(i / n + .04) * l, 0], [(i / n + .08) * l, s * w * .1], [(i / n + .11) * l, s * w * .5 * Math.sin(Math.PI * (.16 + (i / n + .12) * .8) ** .9) * .5]])), 4) })
}
// Bark or grain: broken lines that run along the way.
const bark = (way, w, n, k = 4, len = .13) => each(n, i => { const u = ((i * .618) % 1) * (1 - len), o = ((i % 5) - 2) * .34 + rnd(-.08, .08), l = len * rnd(.6, 1); ink(O([0, .33, .66, 1].map(z => { const t = u + z * l, { p, t: d } = along(way, t), h = mix(w, t) * o + (z === .33 ? 4 : z === .66 ? -3 : 0); return [p[0] - d[1] * h, p[1] + d[0] * h] })), k) })
const limb = (c, way, w, n = 14, len = .13) => { r(c, T(way, w, 0, 1, false)); bark(way, w, n, 4, len) }
// A wide open bloom with five ruffled petals and a pillar of stamens.
const hibiscus = (x, y, q, a = 0, c = 'P', c2 = 'R', c3 = 'Y') => at('hibiscus', x, y, q / 100, a, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r(c, B('4,0! 26,-40 58,-62 80,-60 88,-42 102,-34 100,-14 108,4 98,20 94,42 76,46 62,58 30,38')); ink(O('30,-12 52,-24 72,-30'), 4 ); ink(O('32,2 56,2 80,-2'), 4); ink(O('30,14 50,22 68,24'), 4) })); r(c2, STAR(0, 0, 36, 5, .5, 0)); at('pillar', 0, 0, 1, 20, () => { r(c3, B('-8,-9 40,-14 78,-16 88,0 78,14 40,10 -8,9')); each(3, i => ink(L([[44 + i * 15, -12], [46 + i * 15, -25]]), 4)); each(3, i => ink(L([[44 + i * 15, 10], [46 + i * 15, 23]]), 4)) }) })
// A palm or fern frond: leaflets in pairs along a bent rib.
const frond = (way, n, l, w, cs = ['G'], turn = 52, rib = 7) => { each(n, i => { const t = (i + .6) / (n + .2), { p, t: d } = along(way, t), a = Math.atan2(d[1], d[0]) * 180 / Math.PI, q = mix(l, t); for (const s of [-1, 1]) r(cs[(i + (s > 0 ? 1 : 0)) % cs.length], FE(p[0], p[1], a + s * mix(turn, t), q, w, 1, s * -.12, .06)) }); const { p, t: d } = along(way, 1); r(cs[0], FE(p[0], p[1], Math.atan2(d[1], d[0]) * 180 / Math.PI, mix(l, 1), w, 1, 0, .06)); ink(O(way), rib) }
// Small open cups that hint at breast feathers.
const fluff = (t, k = 22, w = 4) => { for (const [x, y] of t.trim().split(/\s+/).map(q => q.split(',').map(Number))) ink(O([[x - k, y - k * .5], [x - k * .4, y + k * .35], [x + k * .45, y + k * .3], [x + k, y - k * .55]]), w) }
// An oak leaf with round lobes, an acorn on its stalk.
const oak = (x, y, a, l, c = 'G') => { const s = [[.1, .05], [.2, .2], [.27, .3], [.35, .13], [.44, .32], [.52, .4], [.6, .17], [.69, .32], [.77, .34], [.84, .14], [.93, .17]], p = [[0, 0], ...s.map(([u, h]) => [u * l, -h * l * .82]), [l * 1.02, 0], ...s.slice().reverse().map(([u, h]) => [u * l, h * l * .82])]; p[0].corner = true; r(c, TF(B(p), x, y, a)); ink(TF(O([[l * .04, 0], [l * .5, l * .02], [l * .84, 0]]), x, y, a), 5); for (const [u, h] of [[.14, .25], [.36, .47], [.56, .69]]) for (const s of [-1, 1]) ink(TF(L([[u * l, 0], [h * l, s * l * .14]]), x, y, a), 4) }
const acorn = (x, y, k, a = 0, name = 'acorn') => at(name, x, y, k, a, () => { ink(O('0,-116 6,-90 0,-60'), 9); r('S', B('-50,-6! -52,50 -24,92 0,112! 24,92 52,50 50,-6!')); ink(O('-24,30 -22,56 -10,78'), 4); r('B', B('-64,4! -66,-34 -34,-62 0,-66 34,-62 66,-34 64,4! 30,16 -30,16')); for (const [u, v] of [[-36, -14], [0, -10], [36, -14], [-18, -36], [18, -36]]) ink(O([[u - 13, v - 7], [u, v + 5], [u + 13, v - 7]]), 4) })
const PP = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace('!', '').split(',').map(Number)) : t
// A quill from its root to its tip: widest in the middle, so that neighbors overlap and only the tips stand apart.
const QL = (x, y, u, v, w, tip = .4, bend = 0, root = .3) => { const l = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x) * 180 / Math.PI, q = (s, t) => [s * l, t * w + bend * l * 4 * s * (1 - s)]
  return TF([['M', ...q(0, -root)], ['C', ...q(.14, -.42), ...q(.34, -.5), ...q(.55, -.5)], ['C', ...q(.76, -.5), ...q(1 - .1 * tip, -.36 + .3 * tip), ...q(1, 0)], ['C', ...q(1 - .1 * tip, .36 - .3 * tip), ...q(.76, .5), ...q(.55, .5)], ['C', ...q(.34, .5), ...q(.14, .42), ...q(0, root)], ['Z']], x, y, a) }
const QS = (x, y, u, v, bend = 0, from = .4, to = .86) => { const l = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x) * 180 / Math.PI; return TF(O([0, .33, .66, 1].map(k => from + (to - from) * k).map(s => [s * l, bend * l * 4 * s * (1 - s)])), x, y, a) }
// Feathers side by side from one way (the roots) to another (the tips). bar: short bars across them.
const fan = (cs, roots, tips, n, w, { tip = .35, bend = 0, shaft = 0, rev = false, root = .3, bar = 0 } = {}) => each(n, k => { const i = rev ? n - 1 - k : k, t = n > 1 ? i / (n - 1) : .5, a = along(roots, t).p, b = along(tips, t).p, z = mix(bend, t), W = mix(w, t); r(cs[i % cs.length], QL(...a, ...b, W, mix(tip, t), z, root)); if (shaft) ink(QS(...a, ...b, z, shaft), 4); each(bar, j => { const s = .42 + .46 * j / Math.max(1, bar - 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]); ink(TF(O([-1, 0, 1].map(v => [s * l + (v ? -6 : 4), v * W * .24 * Math.sqrt(Math.max(.1, 1 - Math.max(0, (s - .5) / .5) ** 2)) + z * l * 4 * s * (1 - s)])), ...a, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), 5) }) })
// One foot of a perching bird closed around a branch: three toes that spread from the leg, the middle one longest.
const perch = (x, y, k = 1, f = 1, c = 'O', rot = 0) => at('perch', x, y, [k * f, k], rot, () => { for (const [a, l, u] of [[30, 66, -20], [-26, 58, 20], [3, 88, 0]]) at('toe', u * 1.15, -10, 1, a, () => { ink(B(`-10,${l - 14}! -12,${l + 10} 6,${l + 32}! 10,${l + 10} 11,${l - 14}!`), 3, true); r(c, B(`-18,-30! -23,${l * .3} -20,${l - 14} 0,${l} 20,${l - 14} 23,${l * .3} 18,-30!`)); ink(O(`-15,${l * .42} 0,${l * .5} 15,${l * .42}`), 4) }) })
// A twig with leaves on short stalks, left and right in turn.
const spray = (way, n, l, w, cs = ['G'], { stem = 10, turn = 46, v = 3, end = true, from = .16 } = {}) => { const q = PP(way), last = q.at(-1), d = along(way, 1).t; if (end) LF(...last, Math.atan2(d[1], d[0]) * 180 / Math.PI, l * .9, w * .9, cs[0], { v }); each(n, i => { const t = from + (.9 - from) * i / Math.max(1, n - 1), { p, t: e } = along(way, t), a = Math.atan2(e[1], e[0]) * 180 / Math.PI + (i % 2 ? turn : -turn), s = [p[0] + Math.cos(a * Math.PI / 180) * 22, p[1] + Math.sin(a * Math.PI / 180) * 22]; ink(L([p, s]), 8); LF(...s, a, l * (1 - t * .18), w * (1 - t * .18), cs[(i + 1) % cs.length], { v, bend: i % 2 ? -.08 : .08 }) }); ink(O(way), stem) }
// Snow lying on a way (a branch, a rail): soft on top, dripping below.
const snow = (way, h = 26, n = 5, c = 'M') => { const N = 14, up = [], lo = []; each(N + 1, i => { const { p, t: d } = along(way, i / N), e = Math.sin(Math.PI * i / N) ** .5; up.push([p[0] + d[1] * h * e * (1 + .25 * Math.sin(i * 1.9)), p[1] - d[0] * h * e * (1 + .25 * Math.sin(i * 1.9))]) }); each(2 * n + 1, i => { const { p, t: d } = along(way, i / (2 * n)), e = i % 2 ? h * .62 : h * .12; lo.push([p[0] - d[1] * e, p[1] + d[0] * e]) }); up[0].corner = true; up.at(-1).corner = true; r(c, B([...up, ...lo.slice(1, -1).reverse()])) }
// A hibiscus: five wavy petals that overlap, a throat, and a slim curved column with its anthers.
const bloom = (x, y, q, a = 0, c = 'P', c2 = 'R', c3 = 'Y') => at('bloom', x, y, q / 100, a, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r(c, B('0,-8! 18,-34 44,-56 70,-58 84,-44 100,-40 100,-20 110,-4 100,14 100,32 82,40 68,52 44,42 20,22 0,8!')); if (i) { ink(O('26,-14 50,-26 74,-32'), 4); ink(O('28,-2 58,-6 86,-6'), 4); ink(O('26,10 48,18 70,24'), 4) } })); r(c2, STAR(0, 0, 44, 5, .56, 34)); r(c3, T('0,0 34,-14 66,-10 92,8', [13, 12, 12, 14])); for (const [a, b, u, v] of [[56, -20, 58, -40], [74, -18, 84, -36], [92, -6, 112, -14], [58, 4, 54, 24], [78, 14, 78, 34]]) { ink(L([[a, b], [u, v]]), 4); dot(u, v, 5) } })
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
// ---- legs and teasels
// Points of a text turned, scaled and moved, to be used in an outline.
const setBirdsA = (t, x, y, k, f, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return t.trim().split(/\s+/).map(z => { const [u, v] = z.replace('!', '').split(',').map(Number); return `${(x + f * k * (u * c - v * s)).toFixed(1)},${(y + k * (u * s + v * c)).toFixed(1)}${z.endsWith('!') ? '!' : ''}` }).join(' ') }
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
const billBirdsA = f => at('bill', 750, 0, [f, 1], 0, () => { r('S', B('-26,420! -4,436 8,462 12,498! -14,512 -36,518 -58,516! -76,492 -84,464 -82,438! -53,427')); r('E', B('12,498! 14,532 4,566 -22,592 -56,602 -84,594 -90,574! -70,570 -58,548 -58,516! -36,518 -14,512')); ink(O('-66,464 -46,474 -28,488'), 4); ink(O('-14,538 -24,556 -44,570'), 4) })
// A small plump fish along a bent way, its head at the start: pointed snout, a fin on its back (at t = back), a forked tail, eye, gill and side line.
const spratBirdsE = (c, way, w, back = .24) => at('sprat', 0, 0, 1, 0, () => { const cor = p => Object.assign(p, { corner: true }), off = (t, h) => { const { p, t: d } = along(way, t); return [p[0] - d[1] * h, p[1] + d[0] * h] }, H = t => Math.max(w * .15, w / 2 * Math.sin(Math.PI * Math.min(1, (t + .008) / .93) ** .52)), ts = [.03, .07, .12, .18, .26, .36, .48, .6, .72, .8, .86]
  const up = ts.map(t => off(t, -H(t))), lo = ts.map(t => off(t, H(t))).reverse()
  r(c, B([cor(off(0, 0)), ...up, cor(off(1, -w * .62)), cor(off(.94, 0)), cor(off(1, w * .62)), ...lo]))
  dot(...off(.055, -w * .12), 5); ink(O([off(.12, -H(.12) * .8), off(.145, 0), off(.12, H(.12) * .8)]), 4); ink(O([off(.18, 0), off(.24, 1), off(.3, 0)]), 4); ink(O([off(.76, 0), off(.81, 0), off(.86, 0)]), 4) })
// Where a leg stands in the water: an oval ring that passes behind the leg and runs across its end; h is half the width of the leg.
const pondBirdsE = (c, x, y, w = 62, h = 15, arcs = true) => at('pond', x, y, 1, 0, () => { const q = 27, e = Math.asin(h / w) * 180 / Math.PI, p = a => [Math.sin(a * Math.PI / 180) * w, 4 - Math.cos(a * Math.PI / 180) * q]; const o = Array.from({ length: 19 }, (_, i) => p(e + (360 - 2 * e) * i / 18)); o[0].corner = o.at(-1).corner = true; const a = [-h, -2], b = [h, -2]; a.corner = b.corner = true; r(c, B([...o, a, [0, 4], b]), 5); if (!arcs) return; ink(O([[-w * 1.24, 14], [-w * .98, 33], [-w * .4, 46]]), 5); ink(O([[w * .4, 46], [w * .98, 33], [w * 1.24, 14]]), 5) })
// Holly: a leaf with spines, a sprig of them.
const hollyBirdsA = (x, y, a, l, w, c = 'G') => { const up = [[0, 0]]; for (const [u, h] of [[.14, .34], [.3, .2], [.42, .5], [.56, .26], [.68, .42], [.82, .14]]) up.push([u * l, h * w]); const cor = p => Object.assign(p, { corner: true }), p = [cor([0, 0]), ...up.slice(1).map(([u, v], i) => i % 2 ? [u, -v] : cor([u, -v])), cor([l, 0]), ...up.slice(1).reverse().map(([u, v], i) => i % 2 ? cor([u, v]) : [u, v])]; r(c, TF(B(p), x, y, a)); ink(TF(O([[0, 0], [l * .4, l * .02], [l * .74, 0]]), x, y, a), 5); for (const u of [.24, .48]) for (const s of [-1, 1]) ink(TF(L([[u * l, 0], [(u + .13) * l, s * w * .19]]), x, y, a), 4) }
// A crane's small head for the outline of the whole bird, looking to the right: forehead over crown to nape, and throat to bill.
const CROWNBirdsA = '38,-20! 16,-35 -18,-34 -42,-10 -48,24', THROATBirdsA = '2,40 20,32 38,22!'
const craneheadBirdsA = (x, y, k, f, a, bill = 210) => at('cranehead', x, y, [k * f, k], a, () => { r('O', B(`38,-21! ${bill * .5},-15 ${bill + 40},4! ${bill * .5},20 38,23!`)); ink(L([[44, 2], [bill * .86, 4]]), 4); look(12, -5, 9, .3) })
// A puffin's leg and webbed foot in one outline, its toes to the right.
const paddleBirdsA = (x, y, k = 1) => at('paddle', x, y, k, 0, () => { r('O', B('-17,-120! -15,-40 -34,-10 -72,14! -50,25 -26,20! -10,42 22,52! 36,40 44,30! 78,42 116,34! 86,4 42,-14 16,-40 18,-120!')); ink(O('-8,-28 -30,0 -54,14'), 4); ink(O('2,-26 6,10 18,38'), 4); ink(O('12,-28 48,8 94,26'), 4) })
// ---- helpers of the second set (birdsB)
// A perching foot: a short shank out of the belly feathers, three slim toes that spread from it and curl over the branch.
const gripBirdsB = (x, y, k = 1, f = 1, rot = 0, c = 'B') => at('grip', x, y, [k * f, k], rot, () => {
  for (const [t, u, v, a] of [['0,-10 -30,-12 -52,4 -58,28', -58, 28, 12], ['0,-10 30,-12 52,4 60,26', 60, 26, -12], ['0,-10 2,14 3,40 1,62', 1, 62, 0]]) { ink(TF(B('-8,-6! -10,16 2,36! 9,16 8,-6!'), u, v, a), 2, true); r(c, T(t, [24, 24, 22, 17], 0, 1, true)); ink(TF(O('-9,-16 0,-10 9,-16'), u, v, a), 4) }
  r(c, B('-13,-124! -12,-40 -20,-14! -10,4 10,4 20,-14! 12,-40 13,-124!')); ink(O('-11,-40 0,-34 11,-40'), 4) })
// A foot whose leg is hidden in the belly feathers: two toes that bend outwards and a longer one between, claws over the edge.
const graspBirdsB = (x, y, k = 1, rot = 0, c = 'O') => at('grip', x, y, k, rot, () => { for (const [t, u, v, a] of [['0,-34 -36,-24 -60,8 -64,48', -64, 48, 6], ['0,-34 36,-24 60,8 64,48', 64, 48, -6], ['0,-34 0,10 1,68', 1, 68, 0]]) { ink(TF(B('-9,10! -8,28 3,46! 9,28 9,10!'), u, v, a), 2, true); r(c, T(t, [26, 27, 27, 23], 0, 1, true)) } })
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
    if (n === 3) at('bars', 0, 0, 1, 0, () => each(3, i => { const t = .33 + i * .16; r(c2, B([cor(q(t, -w)), q(t + .025, 0), cor(q(t, w)), cor(q(t + .085, w)), q(t + .11, 0), cor(q(t + .085, -w))])) }))
    if (n === 1) each(3, i => { const t = .33 + i * .16; r(c3, B([cor(q(t, -w)), q(t + .025, 0), cor(q(t, w)), cor(q(t + .085, w)), q(t + .11, 0), cor(q(t + .085, -w))])) })
    if (n === 2) { r(c3, B([cor(q(.1, w * .12)), q(.4, w * .14), q(.7, w * .06), cor(q(.95, 0)), cor(q(.95, w)), cor(q(.1, w))])); for (const [t, v] of [[.34, -.2], [.44, -.3], [.46, -.08], [.56, -.2], [.66, -.1]]) dot(...q(t, v * w), 5) }
    r(c3 === 'S' ? 'S' : c2, B([cor(q(-.1, -w)), cor(q(.2, -w)), q(.255, 0), cor(q(.2, w)), cor(q(-.1, w))])) }); ink(o)
  r(c2, B([cor(at0(.82, -1.06)), q(.92, -w * .3), cor(q(1.0, -w * .56)), q(.965, 0), cor(q(1.0, w * .5)), q(.92, w * .28), cor(at0(.82, 1.06)), q(.795, 0)])); ink(O([q(.87, -w * .1), q(.95, -w * .3)]), 4); ink(O([q(.87, w * .1), q(.95, w * .28)]), 4)
  r(c2, B([cor(q(.29, w * .06)), q(.36, w * .02), cor(q(.47, w * .2)), q(.42, w * .34), cor(q(.31, w * .2))])); const e = q(.115, -w * .1); look(e[0], e[1], Math.max(9, w * .09), .3); ink(O([q(.012, w * .06), q(.05, w * .13), q(.08, w * .12)]), 4) })
// A far star: two crossing strokes that close nothing off.
const sparkle = (x, y, q) => { ink(L([[x - q, y], [x + q, y]]), 5); ink(L([[x, y - q * 1.25], [x, y + q * 1.25]]), 5) }
// ---- helpers of the third round
// The long toes of a wading bird, to the right; the round end of the leg is drawn over their middle.
const wadeBirdsC = (x, y, k = 1, f = 1, c = 'O') => at('wade', x, y, [k * f, k], 0, () => { r(c, B('-14,-24! -58,-14 -112,16! -66,31 -28,26! -8,50 26,76 66,88! 66,60 54,40 40,27! 90,38 148,34! 106,2 48,-16 16,-26!')); ink(O('-34,4 -54,9 -74,13'), 4); ink(O('26,34 38,50 50,66'), 4); ink(O('48,6 78,14 110,24'), 4) })
// A perching foot in one outline: a short shank that the belly covers, three toes that spread from it and curl over the branch.
const talonBirdsC = (x, y, k = 1, rot = 0, c = 'O') => at('talon', x, y, k, rot, () => {
  for (const [u, v, a] of [[-64, 48, 10], [0, 62, 0], [64, 48, -10]]) ink(TF(B('-9,-4! -9,16 3,36! 10,16 9,-4!'), u, v, a), 2, true)
  r(c, B('-24,-80! -25,-46 -42,-28 -70,-6 -87,34! -84,54 -62,59 -47,46! -44,34 -36,26 -22,23! -24,38 -21,54! -11,71 11,71 21,54! 24,38 22,23! 36,26 44,34 47,46! 62,59 84,54 87,34! 70,-6 42,-28 25,-46 24,-80!'))
  ink(O('-70,20 -58,18 -48,26'), 4); ink(O('-17,34 0,40 17,34'), 4); ink(O('70,20 58,18 48,26'), 4) })
// ==== round 11
// A swan that swims to the right, its waterline at y = 0. Its folded wing lies in rows: the shoulder, two rows of coverts, the long feathers to
// the tail. back = true turns its head to look over its back.
const swanBirdsK = (name, x, y, k, back = false) => bold(() => at(name, x, y, k, 0, () => {
  fan(['M'], '-250,-50 -250,-120', '-416,-106 -470,-192', 3, 72, { tip: .8, bend: [-.08, .02] })
  r('S', B(back
    ? '56,-262! 98,-304 124,-370 158,-446 166,-526 142,-582 102,-604 52,-604! 24,-636 26,-676 54,-706 110,-722 172,-704 220,-644 240,-550 232,-460 206,-384 200,-314 228,-240 258,-140 244,-24 190,50! -180,50! -262,8 -322,-40 -356,-104! -200,-230 -60,-280'
    : '60,-262! 84,-306 66,-384 42,-474 48,-572 90,-656 148,-706 208,-722 262,-706 290,-676 292,-636 264,-604! 216,-608 172,-604 136,-566 112,-496 122,-420 168,-338 226,-256 258,-150 246,-26 190,50! -180,50! -262,8 -322,-40 -356,-104! -200,-230 -60,-280'))
  at('longrow', 0, 0, 1, 0, () => fan(['L'], '-10,-76 -20,-130 -30,-190 -40,-250 -30,-290', '-424,-172 -396,-218 -350,-262 -290,-298 -220,-324', 5, [72, 78, 80, 80, 80], { tip: [.9, .9, .8, .7, .6], shaft: .62, bend: [-.1, -.05, 0, .04, .07] }))
  at('midrow', 0, 0, 1, 0, () => fan(['M'], '60,-76 50,-130 40,-184 30,-240 20,-286', '-128,-80 -168,-138 -178,-194 -160,-258 -118,-318', 5, 84, { tip: .2, shaft: .6, bend: [-.07, -.04, 0, .04, .07] }))
  at('smallrow', 0, 0, 1, 0, () => fan(['L'], '110,-82 100,-136 90,-184 80,-232 70,-276', '0,-68 -38,-126 -48,-182 -36,-246 -10,-310', 5, 80, { tip: .1, bend: [-.07, -.04, 0, .04, .07] }))
  at('shoulder', 0, 0, 1, 0, () => cap('M', '40,-304 96,-280 140,-210 142,-130 120,-46', '120,-46 64,-118 42,-206 40,-304', 4, 17))
  at('swanface', back ? 316 : 0, 0, [back ? -1 : 1, 1], 0, () => {
    // a slender bill that bends down a little to the nail at its tip; the black skin runs from its base to the eye
    r('O', B('288,-674! 318,-656 356,-624 388,-588! 386,-570 364,-566! 328,-578 294,-592 262,-602!')); ink(O('284,-616 324,-598 362,-584'), 4); ink(O('314,-642 322,-636 328,-629'), 6)
    ink(B('238,-656! 264,-666 292,-680! 292,-652 282,-626 264,-600! 256,-622 250,-642'), 3, true); look(228, -660, 11, .3)
  })
  fluff(back ? '200,-540 196,-450 166,-370 164,-284 204,-196 202,-100' : '90,-560 78,-470 98,-385 146,-300 198,-210 200,-106', 15)
}), 5)
// A water lily open on the water, and a leaf of it, w wide to each side, with its notch at angle a.
const lilyBirdsK = (x, y, k) => at('lotus', x, y, k, 0, () => { fan(['L', 'M'], '-46,0 46,0', '-158,-34 -112,-112 0,-164 112,-112 158,-34', 5, [92, 104, 92], { tip: .5, root: .46 }); fan(['S'], '-30,14 30,14', '-92,-62 0,-112 92,-62', 3, [76, 80, 76], { tip: .7 }); fan(['M'], '-20,20 20,20', '-122,22 122,22', 2, 56, { tip: .7 }); r('L', B('-64,10! -40,-34 0,-58! 40,-34 64,10! 40,34 0,42 -40,34')) })
const padBirdsK = (x, y, w, a) => at('leafpad', x, y, [w / 100, w / 100 * .36], 0, () => { const p = []; each(13, i => p.push(pol(0, 0, 100, a + 20 + i * 320 / 12))); const c = pol(0, 0, 16, a); for (const q of [p[0], p.at(-1), c]) q.corner = true; r('G', B([...p, c])); for (const i of [2, 4, 6, 8, 10]) ink(L([pol(0, 0, 18, a + 20 + i * 320 / 12), pol(0, 0, 70, a + 20 + i * 320 / 12)]), 4) })
// A bulrush: its stalk from foot to head, the brown club and the spike on it.
const rushBirdsK = (t, h = 150, w = 46) => at('bulrush', 0, 0, 1, 0, () => { const p = PP(t), [x, y] = p.at(-1), { t: d } = along(t, 1), a = Math.atan2(d[1], d[0]) * 180 / Math.PI + 90; ink(O(t), 10); at('club', x, y, 1, a, () => { ink(O(`0,0 0,${-h - 40}`), 8); r('O', RR(-w / 2, -h, w, h, w / 2)) }) })
// A quail that looks to the left, its feet at y = 0 under the middle of the body. The back runs on into the short tail; the wing lies in rows
// like the swan's; the scales of the belly lie in rows along the curve of the body. c: body, shoulder, covert row, long feathers, tail; cs: scales.
// A way from cusp to cusp, whose stretches bulge to the left of it by d: the round tips of a row of feathers.
const lobesBirdsN = (t, d) => { const w = PP(t), p = [Object.assign([...w[0]], { corner: true })]; for (let i = 1; i < w.length; i++) { const [a, b] = w[i - 1], [u, v] = w[i], l = Math.hypot(u - a, v - b); for (const [f, h] of [[.16, .62], [.5, 1], [.84, .62]]) p.push([a + (u - a) * f - (v - b) / l * d * h, b + (v - b) * f + (u - a) / l * d * h]); p.push(Object.assign([u, v], { corner: true })) } return p }
// A round cloud with a soft underside, about 300 wide.
const cloudBirdsN = (x, y, k, f = 1) => TF(B('-150,8 -148,-34 -108,-50 -84,-42! -78,-88 -26,-110 24,-88 36,-62! 66,-86 108,-72 114,-36! 150,-32 160,4 128,28 60,36 -40,38 -118,32'.split(' ').map(z => { const [u, v] = z.replace('!', '').split(',').map(Number); return Object.assign([u * k * f, v * k], { corner: z.endsWith('!') }) })), x, y, 0)
// A small fish with all its fins, nose at (x, y), swimming to the left before it is turned: 0 a trout with spots, 1 a perch with bars and a spiny fin, 2 a scaled minnow.
const fishBirdsN = (x, y, k, a, kind, c, c2, c3 = c2) => at('minnow', x, y, k, a, () => bold(() => {
  r(c2, B(['84,-40! 104,-84 136,-96! 148,-70 184,-34!', '78,-40! 86,-92! 108,-78! 122,-100! 140,-78! 156,-90! 166,-62! 190,-32!', '112,-44! 138,-84 164,-90! 168,-62 186,-32!'][kind])); r(c2, B('104,38! 118,82 150,90! 156,62 154,32!')); r(c2, B('188,26! 204,68 238,70! 236,40 234,12!'))
  r(c2, B('252,-16! 288,-34 342,-70! 320,0 344,70! 288,36 252,18!')); ink(O('276,-10 300,-24 318,-38'), 4); ink(O('276,12 300,24 320,40'), 4)
  const b = B('0,4! 18,-22 58,-44 120,-52 180,-42 232,-22 266,-16! 266,18! 230,24 180,40 120,50 60,42 20,26'); r(c, b)
  within(b, () => { if (kind === 1) for (const u of [130, 190]) r(c3, B(`${u},-70! ${u + 10},0 ${u},70! ${u + 34},70! ${u + 44},0 ${u + 34},-70!`)); r(c2, B('-20,-70! 52,-70! 70,-10 54,70! -20,70!')) }); ink(b)
  if (kind === 0) for (const [u, v] of [[92, -26], [116, -6], [126, -34], [150, -14], [168, -30], [194, -14]]) dot(u, v, 5)
  if (kind === 2) for (const [u, v] of [[92, -22], [118, -34], [118, -8], [146, -22], [172, -32], [174, -8], [202, -18]]) ink(O([[u + 5, v - 10], [u - 5, v], [u + 5, v + 10]]), 4)
  r(c2, B('78,10! 106,0 138,22! 112,40 88,36!')); look(32, -10, 9, -.3); ink(O('8,12 20,16 28,12'), 4) }, 3))
// Like fan(), with short bars only near the tips, on the side of each feather that the next one leaves free.
const barfanBirdsN = (cs, roots, tips, n, w, tip, at2, first = 0) => each(n, i => { const q = k => [along(roots, n > 1 ? k / (n - 1) : .5).p, along(tips, n > 1 ? k / (n - 1) : .5).p], [a, b] = q(i); r(cs[i % cs.length], QL(...a, ...b, w, tip, 0, .3))
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nb = i < n - 1 ? q(i + 1)[1] : 0, g = nb ? Math.sign((nb[0] - b[0]) * -uy + (nb[1] - b[1]) * ux) : 0
  if (i >= first) for (const t of at2) ink(O([-1, 0, 1].map(v => { const h = (v * .17 - g * .14) * w * (t > .84 ? .75 : 1), d = t * l + (v ? -7 : 4); return [a[0] + ux * d - uy * h, a[1] + uy * d + ux * h] })), 5) })
const quailBirdsK = (name, x, y, k, [c, c1, c2, c3, c4], cs, legs, head, turned = false) => bold(() => at(name, x, y, k, 0, () => {
  at('tail', 0, 0, 1, 0, () => { [[150, -210, 330, -96], [170, -250, 386, -122], [190, -300, 428, -160], [178, -318, 448, -212]].forEach(([a, b, u, v]) => { r(c4, QL(a, b, u, v, 72, .4, 0, .5)); ink(QS(a, b, u, v, 0, .62, .88), 4) }) })
  for (const [u, v] of legs) { at('shin', u, v, 1, 0, () => { r('O', T('0,-120 2,-66 0,-16', [18, 16, 16], 0, 1, false)); r('O', B('18,-26! 24,-6 48,2 76,0! 56,22 26,20! 16,34 6,44 -16,50! -16,32 -12,22! -44,32 -72,30 -96,18! -64,4 -36,-6 -18,-26!')) }); at('breech', u, v, 1, 0, () => r(c, B('-64,-190! -58,-140 -38,-104 -22,-80! -10,-92 0,-76! 12,-92 26,-82! 42,-108 58,-140 64,-190!'))) }
  const b = B('-312,-716! -296,-770 -240,-806 -170,-798 -122,-748 -104,-680 -72,-610 10,-548 110,-474 200,-390 262,-300! 222,-208 168,-130 90,-94 -40,-78 -170,-108 -262,-190 -312,-310 -318,-420 -290,-510 -268,-560 -280,-604 -304,-636!'.replace(/^.*$/, z => turned ? '-118,-716! -134,-770 -190,-806 -260,-798 -308,-748 -324,-680 -334,-600 -330,-510 -324,-420 -312,-310 -262,-190 -170,-108 -40,-78 90,-94 168,-130 222,-208 262,-300! 200,-390 110,-474 20,-536 -50,-570 -110,-600 -126,-636!' : z)); r(c, b)
  within(b, () => {
    // the breast hangs over one row of broad feathers, and these over the pale belly
    const hard = (u, v) => Object.assign([u, v], { corner: true }), V = B([...lobesBirdsN('-366,-486 -286,-412 -208,-346 -142,-262', 24), hard(40, -330), hard(300, -330), hard(300, -40), hard(-370, -40)])
    at('belly', 0, 0, 1, 0, () => within(V, () => { r(cs[1], Q(-380, -500, 700, 480)); for (const t of ['-246,-294 -140,-196', '-400,-356 -246,-294']) { const q = lobesBirdsN(t, 26), a = q[0], z = q.at(-1); r(cs[0], B([hard(a[0] + 60, a[1] - 150), ...q, hard(z[0] + 60, z[1] - 150)])) } })); ink(V)
    fluff('30,-122 104,-128', 16)
  })
  head(b, 0); ink(b); head(b, 1)
  // the near thigh lies on the belly and grows out of it
  const [hu, hv] = legs[0]; at('haunch', hu, hv, 1, 0, () => { r(c, B('-88,-214! -86,-166 -62,-124 -36,-98 -22,-76! -10,-92 0,-72! 12,-92 26,-78! 56,-112 86,-160 94,-214! 60,-250 0,-264 -58,-250!')); for (const q of ['-46,-196 -40,-168 -28,-144', '0,-214 2,-180 0,-150', '48,-196 42,-168 30,-144', '-16,-130 -12,-116 -8,-106']) ink(O(q), 4) })
  fluff('-250,-470 -190,-476 -266,-400 -204,-412', 17)
  at('longrow', 0, 0, 1, 0, () => fan([c3], '-10,-290 0,-350 10,-400 20,-430', '200,-144 262,-166 310,-214 332,-276', 4, [84, 92], { tip: .35, shaft: .72, bend: [-.07, .03] }))
  at('midrow', 0, 0, 1, 0, () => fan([c2], '-90,-280 -80,-350 -60,-420 -40,-476', '36,-212 90,-258 122,-322 124,-392', 4, [88, 92], { tip: .2, shaft: .6, bend: [-.07, .04] }))
  at('shoulder', 0, 0, 1, 0, () => r(c1, B([...PP('-132,-248 -166,-330 -160,-420 -110,-490 -24,-520').slice(0, -1).map((q, i) => i ? q : Object.assign(q, { corner: true })), ...lobesBirdsN('-24,-520 10,-440 -2,-360 -52,-292 -132,-248', -24)])))
}), 5)
const plumeBirdsK = (x, y, k, a = 0) => at('crest', x, y, k, a, () => r('E', B('18,22! 28,-54 2,-132 -60,-174 -132,-168 -184,-124 -198,-64 -174,-24 -128,-26 -90,-54 -58,-74 -30,-62! -16,-26 -20,22!')))
// A quail chick that stands at (x, y + 130): one outline for the round head and the ball of down, a striped back, a small crest.
const chicklegBirdsN = u => r('O', B(`${u - 23},50! ${u - 22},96! ${u - 46},126! ${u - 24},138 ${u - 6},132! ${u + 14},146 ${u + 30},134! ${u + 46},138 ${u + 58},124! ${u + 42},104 ${u + 22},92! ${u + 23},50!`))
const chickBirdsK = (x, y, k, f) => bold(() => at('youngster', x, y, [k * f, k], 0, () => {
  chicklegBirdsN(-74); chicklegBirdsN(44)
  r('B', TF(B('-20,20! -22,-20 -2,-54 36,-64 66,-40! 42,-24 24,-4 20,20!'), 62, -156, 0)); r('O', B('110,-134! 156,-118 196,-88! 154,-68 108,-62!'))
  const h = B('128,-92 116,-138 78,-160 34,-152 6,-122 0,-86 -16,-58! -50,-42 -92,-38 -140,-58! -130,-4 -102,44 -54,78 4,88 60,74 98,38 110,-4 104,-40! 124,-62'); r('Y', h)
  within(h, () => r('B', B('150,-116! 100,-122 62,-108 44,-76 20,-34 -20,-6 -62,2 -104,0 -150,-10! -200,-200! 150,-200!'))); ink(h)
  r('S', B('38,10! 0,-2 -44,6 -80,34! -46,58 -4,60 28,42')); ink(O('-44,32 -16,40 8,32'), 4); look(86, -100, 13, .3); fluff('78,20', 11) }), 3)
// The other chick: the same bird with its head down, its beak just above the ground.
const peckBirdsK = (x, y, k) => bold(() => at('pecking', x, y, k, 0, () => {
  chicklegBirdsN(-88); chicklegBirdsN(30)
  r('B', TF(B('-20,20! -22,-20 -2,-54 36,-64 66,-40! 42,-24 24,-4 20,20!'), 128, -50, 24));
  const h = B('-156,-84! -112,-82 -60,-100 0,-96 50,-72 84,-44! 112,-56 152,-48 182,-16 186,22 164,54 130,66 98,60! 76,84 30,94 -20,92 -74,76 -114,36 -136,-16'); r('Y', h)
  within(h, () => r('B', B('220,-20! 170,-20 130,-26 92,-10 50,-26 0,-50 -60,-54 -104,-36 -160,-34! -200,-200! 220,-200!'))); ink(h)
  r('O', B('140,44! 182,26! 212,62 210,116! 168,102 140,44!')); r('S', B('40,10! 2,-16 -44,-16 -84,8! -56,36 -12,44 24,34')); ink(O('-50,10 -22,20 4,14'), 4); look(138, 6, 13, .3); fluff('52,62', 11) }), 3)
// A tuft of grass with its foot at (x, y), n blades between -w and w, h high.
const tuftBirdsK = (name, x, y, w, h, n, cs) => at(name, x, y, 1, 0, () => { for (const z of [0, 1]) each(n, i => { if (i % 2 === z) return; const t = i / (n - 1) * 2 - 1; r(cs[i % cs.length], QL(t * w * .55, 20, t * w * 1.3, -h * (z ? 1 : .8) * (1 - .45 * t * t), Math.min(54, 30 + h * .09), 1, t * .06, .5)) }) })
// ==== round 15
// Like at(), but the picture turns by `a` degrees about its own point (cx, cy) and then moves by (dx, dy).
const swingBirdsM = (name, cx, cy, a, dx, dy, draw) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); at(name, cx + dx - c * cx + s * cy, cy + dy - s * cx - c * cy, 1, a, draw) }
// A way whose points hang down in n pointed feather tips, `d` long: the lower edge of a hood or a mantle that lies over the wing.
const tipsBirdsM = (way, n, d) => { const p = []; each(n, i => { for (const [f, h] of [[0, 0], [.3, .62], [.62, 1], [.84, .5]]) { const { p: [x, y], t: [a, b] } = along(way, (i + f) / n), l = Math.hypot(a, b) || 1; p.push(Object.assign([x - b / l * h * d, y + a / l * h * d], { corner: !f || h === 1 })) } }); p.push(Object.assign([...along(way, 1).p], { corner: true })); return p }
// The forked tail fin of a fish that swims along `way`, head at the start.
const tailfinBirdsM = (way, c) => { const { p, t: d } = along(way, 1); at('tailfin', 0, 0, 1, 0, () => { const a = Math.atan2(d[1], d[0]) * 180 / Math.PI; r(c, TF(B('-40,-15! 4,-26 62,-60! 44,0 62,60! 4,26 -40,15! -46,0'), ...p, a)); for (const k of [-1, 1]) ink(TF(O([[-8, k * 8], [18, k * 16], [38, k * 30]]), ...p, a), 4) }) }
const hardBirdsM = t => PP(t).map(q => Object.assign([...q], { corner: true }))
export default [
scene('toucan', 'Toucan in the Canopy', () => {
  bg('K'); pen(5, () => { r('Y', E(1120, 330, 235))
    MON(-60, 150, 14, 480, 400, 'G')
    spray('1540,90 1400,150 1290,130 1180,200', 3, 240, 118, ['G', 'M']); spray('1560,900 1450,760 1390,640 1350,480', 3, 215, 108, ['G', 'M'], { from: .36 }) 
    spray('-40,1040 80,980 170,890 270,840', 3, 230, 114, ['G', 'M']) })
  const B0 = '-40,1250 300,1190 760,1150 1120,1180 1540,1060'
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['E', 'U'], '960,1040 1080,1060', '910,1440 1130,1450', 4, [92, 84], { tip: .1, shaft: .55 })), 5)
  pen(6, () => { spray('500,1200 560,1290 540,1390', 2, 200, 104, ['G', 'M']); spray('1210,1190 1290,1280 1310,1380', 2, 190, 100, ['M', 'G'], { from: .5 }) })
  bold(() => { r('B', T(B0, [54, 64, 64, 58, 44], 0, 1, false)); for (const q of ['440,1168 500,1156 570,1154 630,1146', '430,1212 480,1212 540,1202', '590,1186 640,1186 690,1178', '610,1224 700,1216 780,1216', '850,1222 890,1222 930,1226']) ink(O(q), 4) }, 4)
  bold(() => { talonBirdsC(764, 1126, .8, -2); talonBirdsC(920, 1130, .8, 0) }, 2)
  bold(() => at('toucan', 0, 0, 1, 0, () => {
    const BODY = B('730,330! 800,270 900,290 965,390 1010,520 1085,680 1120,860 1090,1040 1060,1110 1000,1112 900,1120 800,1106 732,1056 698,940 690,790 710,650 740,560!'); r('E', BODY)
    within(BODY, () => { r('Y', B('735,330! 800,360 850,440 880,560 860,700 790,790 660,806! 640,740 660,640 735,550!'))
    r('R', B('660,806! 790,790 860,700 882,566! 906,660 890,770 820,860 660,884!')) }); ink(BODY)
    r('O', B('722,350! 770,330 830,370 846,440 810,510 742,540!')); look(792, 430, 23)
    r('Y', B('735,330! 640,262 500,236 360,276 250,390 196,560! 262,496 360,462 520,452 640,456 742,462!'))
    r('O', B('742,462! 640,456 520,452 360,462 262,496! 330,548 460,582 600,580 742,546!'))
    r('E', B('742,318! 722,316 698,300! 682,380 684,470 700,562! 722,560 742,550! 752,480 754,390!'))
    r('R', B('692,316! 560,262 420,288 300,390 250,476! 300,430 420,350 560,330 683,368!'))
    r('E', B('250,390 210,470 196,560! 262,496 300,478! 310,420 290,376!'))
    each(7, i => ink(L([[350 + i * 46, 464 - i * 1.5], [360 + i * 46, 492 - i * 1.5]]), 4))
    fan(['U', 'E'], '920,900 1010,880 1090,860', '1060,1196 1110,1190 1136,1130', 3, 92, { tip: .4, shaft: .45, rev: true })
    fan(['E', 'U'], '890,760 990,760 1080,790', '940,1040 1030,1050 1110,1010', 3, 120, { tip: .2, shaft: .5 })
    fan(['U', 'E'], '890,660 980,650 1060,690', '880,900 980,920 1090,900', 3, 122, { tip: .1 }); fan(['E', 'U'], '900,600 960,600 1020,620', '868,760 960,790 1060,770', 3, 116, { tip: .1 })
    cap('U', '818,716 818,640 862,572 940,546 1014,566 1070,626 1106,712', '1106,712 962,704 818,716', 3, 20); fluff('780,960 830,1010 760,900', 20)
  }), 5)
  bold(() => { bloom(230, 1190, 170, -30, 'R', 'Y', 'O') }, 3)
  // on the right a flower that is just opening, seen from the side, and a bud behind it
  bold(() => at('half', 1410, 1120, .92, -24, () => {
    r('G', FE(-4, 0, 24, 160, 74, 1, .1)); r('G', FE(4, 0, -178, 160, 74, 1, -.1))
    r('R', B('-20,-150! -74,-214 -66,-262 -30,-282 4,-268 40,-284 74,-256 70,-206 20,-150!')); ink(O('-24,-206 -30,-232 -28,-250'), 4); ink(O('34,-210 42,-232 42,-250'), 4)
    r('O', T('0,-150 4,-230 -6,-300 -34,-352', [15, 14, 14, 17])); for (const [a, b, u, v] of [[-10, -286, -44, -290], [-24, -318, -60, -332], [2, -302, 34, -318], [-14, -334, 14, -360]]) { ink(L([[a, b], [u, v]]), 5); dot(u, v, 9) }
    r('R', B('-6,-40! -50,-86 -104,-108 -160,-168! -186,-204 -166,-232 -140,-228 -128,-254 -96,-240 -70,-206 -40,-160 -4,-100!')); ink(O('-50,-116 -90,-150 -126,-196'), 4)
    r('R', B('6,-40! 46,-86 96,-104 146,-156! 176,-190 160,-220 134,-220 118,-246 88,-232 64,-200 40,-156 4,-100!')); ink(O('48,-114 84,-146 116,-188'), 4)
    r('R', B('0,-30! -44,-84 -70,-140 -62,-186! -44,-206 -22,-190 0,-204 24,-190 46,-204 62,-182! 66,-140 44,-84!')); ink(O('0,-84 -4,-120 0,-164'), 4); ink(O('-20,-100 -30,-130 -34,-160'), 4); ink(O('20,-100 28,-130 32,-160'), 4)
    r('G', B('-22,-6! -40,-40 -44,-84! -22,-66 0,-96! 22,-66 44,-84! 40,-40 22,-6! 0,4')) }), 3)
}),
scene('flamingos', 'Flamingo Hearts', () => {
  bg('K'); pen(5, () => { r('S', E(750, 560, 480)); r('Y', E(750, 560, 385)); land('M', '-10,900 200,850 420,890 750,860 1100,895 1300,850 1510,900'); land('U', '-10,960 1510,950'); for (const [x, y, w] of [[300, 1196, 56], [1262, 1190, 52]]) ink(O([[x - w, y], [x - w * .4, y - 9], [x + w * .3, y + 7], [x + w, y - 3]]), 5) })
  // long bars of evening cloud, and the rest of the flock far out on the lagoon
  pen(5, () => { r('M', B('-20,190! 60,150 150,168 220,130 360,150 470,206! 330,220 160,206 -20,232!')); r('M', B('1520,130! 1420,96 1340,120 1240,104 1120,146 1020,200! 1180,212 1380,190 1520,206!')); r('M', B('-20,420! 60,396 130,410 210,446! 120,462 -20,470!'))
    // two of the flock, drawn whole: neck and body one line, two legs, far out in the shallows
    const far = (x, y, k, f) => at('far', x, y, [k * f, k], 0, () => {
      for (const t of ['-6,-96 -4,-48 -6,0', '16,-96 26,-52 14,-2']) ink(O(t), 7)
      r('P', B('-104,-112! -74,-156 -24,-178 24,-172 40,-182 34,-206 18,-236 20,-272 44,-296 74,-290 88,-268! 100,-246 98,-222! 82,-228 72,-246 66,-264! 50,-268 44,-252 54,-222 70,-190 66,-150 40,-112 0,-94 -50,-96!'))
      ink(O('-70,-128 -30,-150 14,-140'), 4); ink(O('-50,-112 -14,-122 20,-116'), 4); ink(B('88,-268! 102,-246 98,-220! 84,-226 78,-242!'), 2, true); for (const q of [1, 1.5]) ink(O([[-50 * q, 2], [0, 12 * q], [58 * q, 2]]), 4) })
    far(728, 1040, .74, 1); far(872, 1262, .86, -1) })
  const leg = (t, w) => r('P', T(t, w, 0, 1, true)), knee = (x, y) => { ink(O([[x - 7, y - 9], [x, y - 5], [x + 7, y - 9]]), 4); ink(O([[x - 7, y + 9], [x, y + 13], [x + 7, y + 9]]), 4) }
  bold(() => at('left', -30, 0, 1, 0, () => {
    fan(['O', 'R'], '360,930 400,950', '170,1062 290,1040 268,1116', 3, 78, { tip: .4, shaft: .6 })
    // the lifted leg: feathered thigh, down and back to the ankle, folded there, the foot hangs loose
    r('P', B('536,930! 536,1000 524,1056 510,1090! 498,1110 502,1130 520,1140! 552,1168 582,1198 606,1226! 604,1258 588,1290 580,1322! 596,1310 610,1316 624,1352! 640,1316 658,1302 692,1312! 692,1276 676,1242 652,1216! 616,1184 578,1146 548,1112! 554,1094 548,1078! 570,1020 604,980 622,930!')); ink(O('518,1092 526,1095 536,1088'), 4); ink(O('526,1130 532,1122 540,1118'), 4); ink(O('616,1250 608,1272 599,1290'), 4); ink(O('628,1250 630,1280 628,1312'), 4); ink(O('642,1244 658,1266 670,1286'), 4); ink(O('612,1228 628,1232 644,1222'), 4)
    r('P', B('392,960! 414,1030 436,1084 442,1118 432,1140! 434,1162 440,1176! 446,1250 444,1330 440,1402! 472,1402! 476,1330 478,1250 474,1176! 484,1160 482,1136! 476,1106 486,1056 516,960!')); knee(458, 1150);
    r('P', B('724,424! 720,350 670,300 590,290 520,340 490,430 500,540 550,640 590,720 588,800! 500,850 400,890 320,930 280,980! 340,1010 430,1020 560,990 650,920 680,830 670,730 620,620 570,530 556,440 580,376 630,360 664,390 672,440!'))
    at('folded', 4, 4, 1, 0, () => { fan(['E', 'P'], '470,900 430,860 400,820', '236,1030 150,980 110,900', 3, 104, { tip: .45, shaft: .55 }); fan(['S', 'O'], '560,850 500,820 460,810', '408,1000 318,960 280,868', 3, 112, { tip: .12, bend: -.03 }); cap('R', '392,846 424,784 510,758 592,790 606,890', '606,890 510,890 392,846', 3, 26) })
    billBirdsA(1); look(664, 356, 14, .3)
  }), 5)
  bold(() => at('right', 34, 0, 1, 0, () => {
    // the far wing is up as well: its broad tips stand behind the near one
    at('farwing', 0, 0, 1, 0, () => fan(['P', 'O'], '1090,780 1130,720', '1072,520 1130,430 1222,396', 3, 104, { tip: .4, shaft: .62 }))
    at('rumpfeather', 0, 0, 1, 0, () => { r('O', QL(1220, 930, 1416, 1024, 84, .5)); ink(QS(1220, 930, 1416, 1024, 0, .68), 4) }); fan(['R', 'P'], '1230,930 1180,940', '1372,1082 1284,1112', 3, 84, { tip: .5, shaft: .6 })
    r('P', B('1036,960! 1058,1030 1078,1080 1084,1112 1074,1134! 1076,1156 1082,1170! 1086,1230 1080,1300 1070,1362! 1100,1362! 1110,1300 1116,1230 1114,1170! 1124,1154 1122,1130! 1116,1096 1128,1046 1156,960!')); knee(1099, 1144); r('P', B('906,960! 926,1030 948,1084 952,1122 942,1144! 944,1166 950,1180! 952,1250 942,1330 932,1402! 966,1402! 974,1330 984,1250 982,1180! 992,1164 990,1140! 986,1106 1000,1056 1040,960!')); knee(967, 1154);
    r('P', B('776,424! 780,350 830,300 910,290 980,340 1010,430 1000,540 950,640 910,720 940,790! 1040,780 1140,820 1216,868 1258,926 1246,980 1186,1012 1070,1020 940,990 850,920 820,830 830,730 880,620 930,530 944,440 920,376 870,360 836,390 828,440!'))
    at('coverts', 0, 0, 1, 0, () => fan(['O', 'P', 'S'], '1200,910 1160,960', '1322,950 1240,1062', 3, 78, { tip: .15, rev: true }))
    fan(['E', 'R', 'E'], '1090,880 1100,790 1120,700 1130,620', '1390,890 1410,770 1380,630 1300,510', 6, [96, 88], { tip: .5, shaft: .55, bend: -.08 }); fan(['P', 'O'], '1050,890 1070,790 1100,700 1120,620', '1280,890 1300,780 1280,670 1230,560', 5, [96, 86], { tip: .15, bend: -.06 }); fan(['S'], '1000,868 1040,800 1080,700 1110,620', '1180,900 1200,800 1190,690 1180,580', 4, [104, 92], { tip: .1, bend: -.05 })
    cap('R', '1036,912 984,892 960,840 972,770 1012,704 1060,646 1110,590 1170,536', '1170,536 1140,650 1106,770 1036,912', 4, 22)
    billBirdsA(-1); look(836, 356, 14, -.3)
  }), 5)
  fluff('530,360 490,450 510,560 570,650 610,760 974,360 1014,450 994,560 934,650 894,760 934,900', 17)
  for (const [x, y] of [[427, 1402], [984, 1402], [1118, 1362]]) pondBirdsE('M', x, y, 60, 18, x !== 984)
  pen(6, () => { for (const [x, a, h] of [[70, -2, 420], [190, 4, 250], [1450, 3, 460], [1370, -3, 290]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-20, 0, -98, h * .85, 50, 1, -.06)); r('G', FE(26, 0, -80, h * .66, 48, 1, .08)); ink(L([[0, 0], [0, -h]]), 8); r('B', RR(-22, -h - 20, 44, 130, 22)); ink(L([[0, -h - 20], [0, -h - 56]]), 6) }) })
  bold(() => at('lily', 770, 1414, .72, 0, () => { r('G', B('10,30! -120,-10 -190,40 -120,90 20,100 170,80 210,30 120,-10!')); ink(O('10,34 -70,40 -150,46'), 4); row(['P', 'S'], '-50,10 60,10', 5, [110, 160, 110], 78, [-165, -15], { tip: .7 }); row(['S', 'P'], '-26,30 36,30', 2, 110, 74, [-115, -65], { tip: .7, rev: true }); at('lilyfront', 5, 38, 1, 0, () => r('O', FE(0, 0, -90, 92, 62, .7))) }), 2)
}),
scene('penguins', 'Penguin Parade', () => {
  bg('U'); pen(5, () => {
    // northern light: three curtains that hang from the same wind
    r('L', B('-20,200! 160,120 330,140 520,60 720,16 900,66 1100,20 1300,56 1520,-20! 1520,100! 1320,160 1120,120 920,170 730,120 540,170 350,250 170,230 -20,310!'))
    r('M', B('-20,310! 170,230 350,250 540,170 730,120 920,170 1120,120 1320,160 1520,100! 1520,200! 1330,250 1130,216 930,262 740,212 560,250 370,310 180,310 -20,390!'))
    for (const t of ['70,216 150,184 220,176', '600,96 690,66 760,64', '1000,92 1100,70 1180,78', '1380,96 1440,82', '110,290 180,270 250,276', '640,186 720,164 800,176', '1200,170 1280,192 1360,190', '420,262 480,240']) ink(O(t), 4)
    for (const [x, y, q] of [[90, 80, 34], [340, 60, 26], [1450, 300, 26], [1040, 330, 24], [600, 330, 20], [240, 420, 18]]) sparkle(x, y, q * .62)
    const berg = (out, c, sides, cracks) => { const o = P(out); r(c, o); within(o, () => { for (const [k, q] of sides) r(k, P(q)) }); ink(o); for (const q of cracks) ink(L(q), 4) }
    berg('-30,860 -30,430 50,340 120,390 180,470 230,640 330,860', 'L', [['K', '50,340 120,390 110,560 20,640 -30,560 -30,430'], ['S', '110,560 180,470 230,640 330,860 160,860 90,700']], ['90,700 60,860'])
    berg('600,760 660,560 720,520 770,400 830,340 900,430 1000,470 1060,620 1200,760', 'K', [['L', '770,400 830,340 850,500 790,600 720,520'], ['S', '830,340 900,430 1000,470 960,600 850,500'], ['L', '960,600 1000,470 1060,620 1200,760 1000,760']], ['790,600 760,740'])
    berg('1230,860 1290,600 1360,540 1420,400 1480,360 1540,420 1540,860', 'K', [['L', '1290,600 1360,540 1390,700 1310,780'], ['S', '1420,400 1480,360 1540,420 1540,700 1450,660']], [])
    land('M', '-10,800 180,770 400,790 560,740 760,650 960,600 1150,660 1300,740 1510,760')
    land('K', '-10,960 260,900 520,930 800,860 1100,920 1510,880') })
  land('M', '-10,1130 300,1080 700,1120 1100,1070 1510,1120')
  // the rest of the parade comes down the slope in single file
  const small = (x, y, h, f = 1) => at('small', x, y, [h / 200 * f, h / 200], 0, () => { ink(B('-30,-14! -46,4 -30,6 40,6 56,2 40,-10!'), 3, true); r('E', B('30,-168! 24,-196 -6,-200 -20,-176 -28,-146 -48,-110 -54,-60 -44,-16 -26,0! 30,0! 50,-30 54,-80 42,-124 30,-150!')); r('S', B('20,-140! 2,-112 -2,-60 10,-6! 30,-4! 47,-32 50,-80 40,-122!')); ink(B('28,-178! 50,-172 66,-162! 46,-162 29,-162!'), 2, true); ink(O('-20,-126 -32,-90 -34,-54!'), 4); ink(O('-34,-54! -20,-70 -10,-104'), 4) })
  pen(4, () => { for (const q of [[888, 634, 112, -1], [818, 668, 126, -1], [738, 714, 142, -1]]) small(...q) })
  const foot = (x, y, a = 0, k = .86) => at('foot', x, y, k, a, () => { for (const [u, v] of [[128, 24], [160, 8]]) ink(B([[u - 14, v - 10], [u + 26, v + 6], [u - 14, v + 10]]), 2, true); r('O', B('-44,-80! -56,-16 -44,20! 20,32 84,42 136,38! 146,28 150,18 168,14! 146,-20 90,-44 44,-80!')); ink(O('-6,-14 50,8 128,28'), 4); ink(O('34,-34 92,-14 150,12'), 4) })
  // the leader, seen from the front, turns the head to wait for the others
  bold(() => at('lead', 1168, 1340, 1.06, 0, () => {
    for (const f of [-1, 1]) at('fin', 0, 0, [f, 1], 0, () => { const w = f < 0 ? B('80,-720! 140,-700 186,-610 222,-490 246,-340! 190,-370 146,-440 110,-560!') : B('80,-720! 146,-690 194,-580 226,-440 240,-290! 180,-330 140,-430 110,-560!'); r('U', w); ink(O(f < 0 ? '176,-560 200,-480 218,-410' : '182,-540 202,-440 214,-360'), 4) })
    for (const f of [1, -1]) at('web', f * -61, 4, [f, 1], 0, () => { for (const [u, v, a] of [[-66, 40, 24], [-12, 58, 4], [44, 44, -14]]) ink(TF(B('-10,-8! -8,12 2,26! 10,12 10,-8!'), u, v, a), 2, true); r('O', B('-34,-70! -46,-34 -76,-4 -88,24! -86,46 -66,52 -46,40! -36,62 -8,70 14,48! 30,60 54,56 62,36! 62,0 40,-70!')); ink(O('-52,6 -54,18 -50,30'), 4); ink(O('6,10 12,24 14,36'), 4) })
    const b = B('-62,-872! -40,-916 14,-930 62,-902 80,-845 92,-770 130,-690 172,-580 204,-400 196,-220 160,-92 96,-20 0,2 -96,-20 -160,-92 -196,-220 -204,-400 -172,-580 -130,-690 -92,-760 -58,-822!')
    r('E', b); within(b, () => {
      r('O', B('24,-840! 26,-872 46,-880 62,-850 66,-800 104,-730! 60,-700 40,-776'))
      const front = B('-96,-752! -30,-724 40,-728 100,-752! 138,-640 160,-500 170,-350 160,-190 116,-50 90,30! -90,30! -116,-50 -160,-190 -170,-350 -160,-500 -138,-640'); r('S', front)
      within(front, () => r('Y', B('-200,-800! 200,-800! 200,-650! 120,-630 50,-590 0,-570 -50,-590 -120,-630 -200,-650!'))) }); ink(b)
    fluff('-70,-500 20,-520 96,-480 -110,-400 -20,-410 70,-390 -80,-300 20,-300 116,-280 -100,-190 -10,-200 84,-170 -40,-100 50,-80', 20)
    r('O', B('-64,-868! -110,-868 -160,-856 -206,-834! -160,-830 -110,-826 -60,-824!')); ink(B('-64,-872! -110,-872 -164,-860 -212,-832! -160,-846 -110,-854 -64,-856!'), 3, true); look(-22, -870, 12, -.3)
  }), 5)
  // one of the old ones bows to the little one
  bold(() => at('bow', 318, 1310, 1.06, 0, () => {
    foot(70, -8, -4); r('U', QL(-90, -170, -250, -14, 50, .5)); at('tailfeather', 0, 0, 1, 0, () => { r('L', QL(-70, -140, -222, 24, 50, .5)); r('U', QL(-40, -110, -178, 22, 50, .5)) }); foot(-44, 4)
    const b = B('220,-782! 224,-818 192,-860 130,-874 60,-842 -20,-772 -92,-680 -150,-540 -182,-380 -180,-220 -150,-110 -106,-30! -40,2 40,2 100,-22! 156,-96 196,-220 206,-380 188,-530 160,-630 150,-690 172,-734!')
    r('E', b); within(b, () => {  r('O', B('134,-800! 116,-826 92,-812 80,-770 50,-700 20,-640! 80,-600 116,-700 130,-760')); const front = B('168,-730! 110,-716 62,-660 36,-560 30,-420 44,-260 70,-120 76,30! 300,30! 300,-730!'); r('S', front); within(front, () => r('Y', B('0,-800! 300,-800! 300,-560! 190,-560 120,-580 20,-640!'))); }); ink(b)
    fluff('-20,-330 24,-250 -34,-270 -80,-220 -20,-190 40,-170 -110,-150 -60,-120 10,-100 -90,-70 -30,-40 40,-40', 17); fluff('100,-500 156,-440 90,-400 150,-340 100,-290 160,-240 110,-180 130,-100', 20)
    r('O', B('222,-782! 260,-752 296,-706 318,-652! 276,-690 232,-722 184,-742!')); ink(B('222,-786! 264,-756 300,-708 322,-646! 286,-700 252,-736 212,-770!'), 3, true); look(170, -806, 12, .3)
    const w = B('-64,-664 0,-656 26,-600 4,-486 -66,-366 -160,-268 -226,-226! -192,-330 -140,-460 -104,-590'); r('U', w); for (const t of ['-50,-600 -90,-480 -140,-370', '-10,-600 -36,-500 -100,-380', '-150,-330 -190,-270']) ink(O(t), 4)
  }), 5)
  // the chick looks up to them
  bold(() => at('chick', 738, 1384, [-1.08, 1.08], 0, () => {
    foot(66, -10, -4, .72); foot(-52, 6, 0, .72)
    r('E', B('60,-420! 118,-412 172,-366 212,-300 226,-240 206,-214 160,-238 80,-310!')); ink(O('132,-374 166,-326 188,-280'), 4)
    const b = FUR('74,-490_! 90,-530 62,-576 6,-592 -48,-576 -76,-526 -72,-468! -100,-410 -134,-320 -148,-210 -124,-80 -64,-14_! 0,-2 62,-14! 120,-80 144,-200 134,-320 112,-404 88,-456_!', 46, 14, .45); r('B', b)
    r('E', B('-30,-424 14,-408 22,-350 -2,-270 -46,-206 -86,-160 -112,-172 -116,-230 -104,-300 -78,-380')); ink(O('-40,-360 -58,-290 -80,-228'), 4)
    at('mask', 0, 0, 1, 0, () => r('S', B('90,-530! 80,-556 60,-577! 16,-570 -12,-524 10,-482 48,-472 79,-484!')))
    r('E', B('76,-544! 108,-540 142,-526 166,-508! 134,-504 106,-503 77,-505!')); look(38, -524, 12, .3)
    for (const t of ['56,-420 72,-396', '80,-350 96,-322', '30,-340 44,-312', '100,-250 108,-220', '50,-250 60,-220', '94,-150 90,-120', '30,-160 34,-130', '-20,-110 -20,-80', '50,-90 48,-62', '-70,-100 -74,-72']) ink(L(t), 4)
  }), 5)
  for (const t of ['420,1400 500,1412 580,1400', '900,1430 980,1440 1060,1428']) ink(O(t), 5)
  // blocks of ice in front
  const ice = (x, y, k, f) => at('ice', x, y, [k * f, k], 0, () => { r('K', P('-150,40 -140,-60 -60,-130 50,-110 130,-40 160,40')); r('S', P('-140,-60 -60,-130 50,-110 -10,-40')); r('L', P('-10,-40 50,-110 130,-40 160,40 10,40')) })
  bold(() => { ice(90, 1480, 1, 1); ice(1420, 1490, .8, -1) }, 3)
}),
scene('swans', 'Swan Lake', () => {
  at('v2', 0, 0, 1, 0, () => {
    bg('L'); pen(5, () => { at('evensun', 0, 0, 1, 0, () => r('Y', E(1062, 400, 206))); at('sky', 0, 0, 1, 0, () => { for (const t of ['400,214! 388,172 430,140 486,150! 506,96 580,76 636,112! 684,84 748,100 766,146! 820,138 852,176 838,214!', '1262,150! 1254,112 1300,86 1352,104! 1384,64 1450,60 1540,90! 1540,150!']) r('M', B(t)) }); at('hill', 0, 0, 1, 0, () => { r('E', B('-20,720! -20,600! 180,510 400,580 640,500 900,612 1180,548 1520,620! 1520,720!')) }); at('shore', 0, 0, 1, 0, () => r('Y', B('-20,760! -20,668! 300,630 700,680 1200,630 1520,664! 1520,760!'))) })
    // the lake in bands of two blues; each bird lies between two of them
    const band = (c, t) => pen(5, () => at('band', 0, 0, 1, 0, () => r(c, B(`-20,1530! ${t} 1520,1530!`))))
    const glints = (...l) => { for (const [x, y, w] of l) ink(O([[x - w, y], [x - w * .4, y + 9], [x + w * .2, y], [x + w, y + 8]]), 5) }
    band('K', '-20,730! 1520,730!'); band('U', '-20,812! 200,800 480,820 760,806 1060,818 1320,802 1520,812!')
    swanBirdsK('far', 1226, 950, .8, true)
    band('K', '-20,940! 200,952 480,938 760,950 1060,942 1320,956 1520,944!'); band('U', '-20,1050! 200,1038 480,1054 760,1040 1060,1056 1320,1042 1520,1052!')
    wake(1190, 966, 200, 2); glints([1040, 1120, 90])
    // rushes behind the near swan: blades and clubs out of one tuft
    bold(() => at('rushes', 0, 0, 1, 0, () => {
      rushBirdsK('220,1000 190,700 120,400'); rushBirdsK('270,1000 290,620 312,300', 160, 48); rushBirdsK('310,1000 390,760 486,500', 140, 46)
      for (const [x, u, v, c, b] of [[330, 590, 610, 'M', -.07], [200, 26, 560, 'M', .07], [300, 404, 420, 'G', -.04], [230, 110, 610, 'G', .04], [264, 216, 380, 'M', .02]]) r(c, QL(x, 1010, u, v, 58, 1, b, .5))
    }), 2)
    swanBirdsK('near', 594, 1180, 1.18)
    band('K', '-20,1170! 200,1184 480,1170 760,1186 1060,1172 1320,1186 1520,1174!'); band('U', '-20,1310! 240,1298 520,1314 800,1300 1080,1316 1320,1302 1520,1312!')
    wake(560, 1202, 340, 2); glints([1110, 1246, 90])
    // the edge of the near bank: water lilies and a tuft of reed
    bold(() => { padBirdsK(120, 1400, 150, -40); padBirdsK(620, 1430, 170, 210); padBirdsK(960, 1390, 130, -30); lilyBirdsK(330, 1420, 1); lilyBirdsK(830, 1440, .8)
      at('sedge', 0, 0, 1, 0, () => { for (const [x, u, v, c, b] of [[1340, 1156, 1400, 'M', .08], [1360, 1196, 1216, 'G', .06], [1470, 1476, 1190, 'M', -.02], [1390, 1290, 1120, 'M', .04], [1430, 1386, 1010, 'G', .02]]) r(c, QL(x, 1540, u, v, 62, 1, b, .5)) }) }, 2)
  })
}),
scene('macaw', 'Scarlet Macaw', () => {
  bg('K'); pen(5, () => { r('Y', E(500, 420, 450)); frond('-40,560 170,330 400,205 636,172', 8, [210, 260, 150], 62, ['G', 'M']); spray('1540,700 1440,600 1390,440 1390,260', 4, 230, 115, ['G', 'M']) })
  const way = '-40,1200 350,1140 750,1020 1100,1050 1540,900'
  pen(6, () => { spray('60,1170 130,1290 110,1390', 2, 200, 104, ['M', 'G']); spray('980,1060 1010,1190 960,1310', 3, 220, 112, ['M', 'G']) })
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['U', 'R', 'Y'], '440,960 540,1010', '220,1410 520,1450', 4, [104, 90], { tip: .8, shaft: .5 })), 5)
  bold(() => limb('B', way, [50, 54, 60, 52, 44], 18), 4)
  bold(() => { tipsB(728, 1032, .78, -6, 'E'); tipsB(845, 1026, .78, -4, 'E') }, 2)
  bold(() => at('macaw', 0, 0, 1, 0, () => {
    r('R', B('965,232! 905,180 815,170 735,215 694,300 676,390 630,480 560,610 500,740 456,880 440,1010! 520,1040 590,998 650,1004 720,990 800,1002 876,958 915,850 938,730 934,620 962,520!'))
    r('M', B('965,232! 890,240 826,300 816,400 870,480 962,516!')); each(4, i => ink(O(`${850 + i * 4},${398 + i * 24} ${890 + i * 4},${410 + i * 24} ${936 + i * 3},${404 + i * 24}`), 4)); look(890, 320, 24, .3)
    r('E', B('966,440! 1030,440 1062,474 1052,520 1000,546 948,518!')); r('Y', B('965,232! 1060,226 1140,290 1168,390 1142,490 1096,566! 1086,500 1052,456 966,452! 950,340!')); r('E', B('1152,310! 1172,390 1142,490 1096,566! 1086,500 1076,480! 1116,440 1130,380!')); ink(O('990,270 1050,266 1096,300'), 4); dot(986, 300, 7, 10)
    fan(['U', 'K'], '640,860 570,850 500,840', '430,1200 380,1190 330,1130', 3, 100, { tip: .6, shaft: .45, bend: .05 })
    fan(['U', 'K'], '760,800 660,800 540,760', '590,1090 500,1100 410,1040', 4, 108, { tip: .4, shaft: .5, bend: .05 })
    fan(['G', 'M'], '820,700 720,680 590,640', '700,970 590,980 480,910', 4, 118, { tip: .15 })
    fan(['O'], '840,640 750,630 668,606', '780,860 670,850 550,790', 4, 116, { tip: .15 })
    fan(['Y'], '806,590 742,580 676,566', '826,740 730,740 610,690', 4, 110, { tip: .15 })
    cap('O', '614,600 656,512 720,470 790,490 850,545 872,640', '872,640 750,632 614,600', 3, 32); fluff('760,400 720,330 790,440 770,250 890,620 880,730 860,830 800,930', 20)
  }), 5)
  bold(() => { at('air', 1240, 1006, .9, 0, () => { row(['G', 'M'], '-60,20 60,10', 7, [240, 300, 330, 300, 240], 74, [-168, -90, -10], { tip: 1, shaft: .2, bend: [-.2, 0, .2] }); row(['P', 'R'], '-30,20 30,20', 5, [150, 210, 150], 62, [-140, -40], { tip: 1, rev: true }); row(['Y'], '-10,30 10,30', 2, 90, 50, [-115, -65], { tip: 1 }) }) }, 3)
}),
scene('robin', 'Winter Robin', () => {
  bg('K'); pen(5, () => { r('Y', E(1130, 700, 112)); land('E', '-10,900 200,820 480,880 760,800 1050,880 1300,800 1510,870')
    each(3, i => at('snowfir', [1210, 1400, 1310][i], [1030, 1060, 1090][i], [.95, 1.25, .8][i], 0, () => { r('B', Q(-14, -40, 28, 50)); each(3, j => { const w = 120 - j * 28, y = -30 - j * 74; r('G', B(`0,${y - 110}! ${w * .5},${y - 46} ${w},${y}! 0,${y + 16} ${-w},${y}! ${-w * .5},${y - 46}`)); if (j) r('M', B(`0,${y - 112}! ${w * .42},${y - 56} ${w * .74},${y - 26}! ${w * .4},${y - 44} ${w * .2},${y - 14} 0,${y - 40} ${-w * .2},${y - 14} ${-w * .4},${y - 44} ${-w * .74},${y - 26}! ${-w * .42},${y - 56}`)) }) }))
    // the cottage, seen from its corner, under a thick roof of snow
    at('cot', 40, 1050, 1.08, 0, () => { at('smoke', 258, -400, 1, 0, () => r('E', B('-22,0! -34,-46 -84,-62 -128,-96 -186,-110 -196,-156 -150,-184 -96,-172 -60,-136 6,-116 32,-66 24,0!'))); ink(O('252,-436 214,-478 160,-494'), 4); r('O', P('0,-150 80,-250 160,-150 160,30 0,30')); r('S', P('160,-150 370,-170 370,10 160,30')); r('M', B('80,-276! 130,-226 176,-156 186,-128! 170,-122 154,-140! 80,-238! 6,-140! -12,-120 -26,-132! -10,-170 30,-226')); r('B', Q(228, -376, 66, 130)); r('M', B('214,-368! 218,-398 258,-406 298,-396 306,-368! 270,-358 240,-374')); r('M', B('80,-276! 180,-296 300,-292! 350,-230 396,-160! 390,-138 350,-150 310,-132 260,-146 220,-126 186,-128! 160,-186 120,-240'));  r('B', ARCH(52, -100, 58, 130)); dot(96, -36, 4); r('Y', P('210,-104 330,-114 330,-52 210,-40')); ink(L('270,-108 270,-46'), 4); ink(L('210,-72 330,-83'), 4) })
    land('M', '-10,1080 200,1066 420,1090 800,1060 1100,1100 1510,1070') })
  bold(() => at('robin', 0, 0, 1, 0, () => fan(['B', 'S'], '920,810 960,850', '1230,1100 1180,1140', 2, 84, { tip: .2, shaft: .4 })), 5)
  bold(() => at('spade', 0, 0, 1, 0, () => { r('B', B('530,1040! 536,1130 600,1216 700,1264 720,1340! 800,1340! 820,1264 920,1216 984,1130 990,1040! 932,1040! 924,1104 872,1156 760,1186 648,1156 596,1104 588,1040!')); r('Y', RR(506, 990, 508, 92, 46)); r('B', Q(728, 1320, 64, 200)); r('E', Q(716, 1310, 88, 50)); ink(L('744,1380 744,1500'), 4); ink(L('772,1400 772,1480'), 4); }), 4)
  bold(() => { tipsB(664, 1032, .82); tipsB(846, 1032, .82) }, 2)
  bold(() => at('robin', 0, 0, 1, 0, () => {
    at('thigh', 0, 0, 1, 0, () => { r('B', B('596,930! 604,976 622,1006! 640,998 652,1012! 666,1000 680,1012! 696,1000 708,1004! 728,976 740,930!')); r('B', B('776,930! 786,976 802,1006! 820,998 834,1012! 848,1000 862,1012! 878,1000 892,1002! 916,970 930,920!')) })
    r('B', B('478,452! 510,372 590,322 690,328 780,392 870,500 960,620 1010,760 986,860 920,930 830,972 730,980 630,960 520,890 464,790 450,650 474,560 480,500!'))
    r('S', B('510,880 600,850 700,800 760,840 840,900 940,914! 830,972 730,980 630,960'))
    r('E', B('492,414! 560,376 640,404 690,480 700,590 740,690 740,800 660,880 560,910 500,870! 464,790 450,650 474,560 480,500!'))
    r('O', B('482,440! 550,404 616,424 650,490 650,600 690,700 690,790 620,850 540,870 484,846! 456,760 450,650 474,560 480,500!'))
    look(586, 462, 26); ink(O('548,440 580,424 616,438'), 4)
    r('E', B('486,440! 440,450 396,486! 440,500 484,512! 494,476!')); ink(O('396,486 440,478 488,478'), 4)
    fluff('520,590 580,560 540,660 610,640 500,730 580,740 640,720 560,810 630,800', 21); fluff('640,920 720,890 800,930', 19)
    fan(['B', 'S'], '900,720 870,770 830,790', '1160,960 1080,985 1000,950', 3, 82, { tip: .4, shaft: .45 }); fan(['B', 'S'], '860,650 810,700 770,730', '1050,850 990,880 900,880', 3, 100, { tip: .2, shaft: .5 }); fan(['O'], '830,590 780,630 750,660', '980,740 900,790 810,810', 3, 104, { tip: .1 })
    cap('S', '746,716 720,620 746,550 804,520 872,562 926,660', '926,660 840,716 746,716', 3, 30)
  }), 5)
  bold(() => land('M', '-10,1330 200,1310 420,1370 640,1440 760,1420 900,1445 1120,1390 1320,1340 1510,1350'), 2); ink(O('480,1450 560,1475 640,1470'), 4); ink(O('900,1480 1000,1490 1090,1460'), 4)
  // holly pushing up through the snow, a drift lying against it
  bold(() => { const berry = (x, y, q) => { r('R', E(x, y, q)); ink(O([[x + q * .1, y + q * .5], [x + q * .36, y + q * .6], [x + q * .54, y + q * .36]]), 4) }
    ink(O('200,1500 190,1400 150,1290'), 10); ink(O('196,1430 250,1370 300,1340'), 9); ink(O('192,1420 120,1390 70,1390'), 9)
    hollyBirdsA(150, 1300, -100, 190, 150); hollyBirdsA(190, 1400, -150, 190, 140); hollyBirdsA(270, 1360, -38, 180, 136); hollyBirdsA(180, 1370, -64, 180, 140); hollyBirdsA(130, 1440, 168, 180, 130); berry(196, 1392, 30); berry(146, 1412, 28); berry(182, 1446, 30)
    ink(O('1360,1500 1370,1420 1400,1340'), 10); hollyBirdsA(1396, 1350, -78, 190, 146); hollyBirdsA(1370, 1410, -150, 190, 140); hollyBirdsA(1400, 1400, -20, 190, 140); berry(1366, 1392, 29); berry(1412, 1424, 30)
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
  each(5, i => at('flake', [110, 330, 70, 440, 1440][i], [170, 100, 620, 300, 560][i], [1, .75, .85, .6, .8][i], i * 13, () => each(3, j => at('arm', 0, 0, 1, j * 60, () => { ink(L('0,-52 0,52'), 5); ink(L('-16,-46 0,-30 16,-46'), 4); ink(L('-16,46 0,30 16,46'), 4) }))))
}),
scene('heron', 'Heron at the Weir', () => {
  bg('K'); pen(5, () => { r('Y', E(230, 540, 120)); land('L', '-10,560 250,500 520,560 800,470 1100,540 1510,450')
    r('G', B('-20,700! -20,560 60,520 130,560 200,540 260,600 340,590 400,640 440,700!')); r('G', B('880,700! 900,610 990,570 1040,480 1140,470 1190,390 1300,380 1360,310 1470,330 1520,300! 1520,700!')); r('Y', B('1050,700! 1100,640 1200,590 1250,520 1350,540 1400,470 1520,480! 1520,700!')); each(3, i => ink(O(`${1180 + i * 110},${660 - i * 30} ${1210 + i * 110},${640 - i * 30} ${1240 + i * 110},${660 - i * 30}`), 4)); land('U', '-10,690 1510,690'); for (const [x, y] of [[320, 734], [1150, 726]]) ink(O([[x - 80, y], [x - 20, y - 8], [x + 40, y + 6], [x + 100, y - 2]]), 5) })
  // the weir: two stone piers, a sill between them, the water going over it in one smooth sheet
  pen(6, () => { r('M', B('150,790! 750,774 1350,790! 1350,840! 750,824 150,840!'))
    each(8, i => { const u = j => 150 + 150 * j + (j % 8 ? [0, 14, -18, 10, -8, 16, -12, 6][j] : 0), y = j => 824 + Math.abs(j - 4) * 4, a = u(i), b = u(i + 1); r(i % 2 ? 'U' : 'K', B(`${a},${y(i)}! ${b},${y(i + 1)}! ${b + 6},930 ${b + 2},1090! ${a + 2},1090! ${a + 6},930`)); ink(O([[a + 76, 860 + (i * 37) % 40], [a + 82, 930], [a + 78, 980 + (i * 53) % 40]]), 4) })
    for (const s of [0, 1]) at('pier', s ? 1500 : 0, 0, [s ? -1 : 1, 1], 0, () => { r('E', B('-20,740! 200,734! 210,790! -20,794!')); for (const [x0, x1, y0, y1, c] of [[-20, 100, 792, 880, 'S'], [100, 200, 790, 880, 'L'], [-20, 40, 880, 970, 'L'], [40, 204, 880, 970, 'E'], [-20, 120, 970, 1100, 'E'], [120, 208, 970, 1100, 'S']]) r(c, B(`${x0},${y0}! ${x1},${y0 - 2}! ${x1 + (x1 < 150 ? 6 : 0)},${y1}! ${x0},${y1}!`)) }) })
  land('U', '-10,1100 1510,1100'); pen(5, () => { r('M', B('-20,1080! 20,1056 80,1056 112,1078! 150,1042 230,1034 290,1066! 340,1052 390,1056 414,1080! 460,1040 550,1030 616,1064! 670,1048 730,1052 762,1078! 810,1040 900,1032 960,1066! 1010,1050 1060,1056 1086,1080! 1130,1040 1220,1034 1282,1066! 1330,1050 1380,1056 1404,1078! 1440,1052 1480,1046 1520,1054! 1520,1132! 1440,1160 1330,1148 1240,1166 1120,1146 1000,1168 860,1150 740,1168 620,1148 500,1166 380,1148 260,1168 140,1148 40,1162 -20,1150!')); for (const [x, y, w] of [[60, 1104, 40], [210, 1086, 56], [350, 1108, 40], [540, 1084, 56], [820, 1090, 50], [900, 1112, 40], [1050, 1108, 36], [1200, 1086, 56], [1360, 1108, 40]]) ink(O([[x - w, y + 8], [x - w * .4, y - 6], [x + w * .3, y - 5], [x + w, y + 9]]), 5)
    for (const [x, y, w] of [[230, 1240, 150], [1260, 1230, 150], [250, 1360, 100], [1220, 1340, 80]]) ink(O([[x - w, y], [x - w * .4, y - 12], [x + w * .3, y + 6], [x + w, y - 4]]), 5) })
  const S0 = B('404,1410! 418,1340 452,1312! 540,1290 604,1262! 700,1268 780,1246! 900,1244 976,1268! 1050,1290 1076,1330! 1124,1360 1136,1420! 1020,1452 860,1462 690,1466 520,1452!')
  bold(() => r('E', S0), 4); within(S0, () => { r('S', P('380,1220 1160,1220 1160,1352 1050,1384 946,1378 850,1414 700,1410 560,1424 470,1398 380,1404')); r('L', P('380,1404 470,1398 560,1424 610,1500 360,1500')); r('L', P('850,1414 946,1378 1050,1384 1160,1352 1180,1500 880,1500')) }); ink(S0); ink(O('320,1430 370,1462 480,1484'), 5); ink(O('1030,1486 1140,1470 1210,1440'), 5)
  // leg and foot are one outline: three long toes to the front, a short one to the back
  const shank = (t, k) => { const a = [], b = [], [x, y] = PP(t).at(-1), c = p => Object.assign(p, { corner: true }); each(15, i => { const u = i / 14 * .955, { p, t: d } = along(t, u), h = mix([18, 16, 15, 21, 16, 15, 15, 15], u); a.push([p[0] + d[1] * h, p[1] - d[0] * h]); b.unshift([p[0] - d[1] * h, p[1] + d[0] * h]) }); c(a[0]); c(b.at(-1))
    const foot = PP('24,-10 62,-4 106,14 66,18 22,16 8,46 -14,84 -32,62 -26,24 -58,46 -112,64 -86,28 -44,8 -98,12 -156,6 -96,-12 -30,-18').map(([u, v], i) => { const p = [x + u * k, y + v * k]; return [2, 4, 6, 8, 10, 12, 14].includes(i) ? c(p) : p })
    bold(() => r('O', B([...a, ...foot, ...b])), 3); for (const [u, v, m, n] of [[-36, 40, -70, 54], [-84, 2, -120, 4], [-10, 44, -14, 62]]) ink(L([[x + u * k, y + v * k], [x + m * k, y + n * k]]), 4) }
  // far leg, then near leg: feathered thigh, the joint bent backwards, one color down to the toes
  shank('834,900 844,960 856,1030 870,1090 866,1130 876,1180 894,1230 914,1286', .94)
  shank('700,900 712,960 724,1030 730,1100 716,1140 694,1196 668,1254 642,1316', .98)
  bold(() => at('heron', 70, -64, .86, 0, () => {
    const HB = B('446,232! 484,196 540,190 584,222 640,290 676,370 688,450 664,530 622,596 632,640 690,660 780,690 890,760 980,850 1050,960! 1000,1006 950,1030! 934,1070 918,1110 910,1150! 874,1150! 862,1110 846,1070 824,1046! 794,1046! 780,1086 764,1122 756,1160! 720,1158! 706,1116 676,1062 640,1012 596,970 556,930 494,860 456,780 452,690 484,610 540,540 580,480 584,424 556,366 478,312!'); r('S', HB)
    // the long plumes that hang from the lower neck over the breast
    at('plumes', 0, 0, 1, 0, () => within(HB, () => { r('M', B('420,690! 500,700 566,676 610,630! 616,720 640,820 684,940! 634,900 612,868! 606,920 614,990! 540,960 440,870 420,790!')) })); ink(HB); for (const q of ['504,736 508,790 524,836', '548,730 556,790 576,846', '588,710 596,770 616,826']) ink(O(q), 4)
    fan(['U', 'E'], '780,820 850,800 910,790', '1010,1050 1090,1030 1130,970', 3, 96, { tip: .5, shaft: .5 }); fan(['E', 'U'], '700,770 780,730 870,730', '850,990 960,980 1050,900', 4, 108, { tip: .25, shaft: .55 }); fan(['L', 'K'], '660,730 730,700 780,700', '710,890 830,890 930,810', 3, 124, { tip: .1 }); cap('U', '630,810 606,740 630,670 700,640 780,650 850,700', '850,700 750,740 630,810', 3, 30)
    ink(B('566,214! 650,220 730,274 800,360! 720,292 640,238 570,228!'), 2, true); ink(B('602,250! 656,280 704,340 740,424! 688,346 636,298 612,272!'), 2, true); r('U', B('446,232! 484,196 540,190 584,222 610,254 622,272! 560,240 500,236!'))
    r('O', B('440,236! 300,246 130,300! 290,306 476,312!')); ink(O('440,275 300,279 180,295'), 4); look(500, 266, 15)
    for (const t of ['572,330 590,354', '606,378 616,404', '622,430 620,460', '608,488 594,514', '574,540 554,564']) ink(L(t), 6); fluff('756,992', 18); for (const q of ['706,1050 722,1086 732,1122', '750,1044 750,1076 746,1106', '872,1046 882,1076 888,1106', '912,1044 908,1070 902,1094']) ink(O(q), 4)
  }), 5)
  bold(() => { for (const [x, a, h] of [[80, -3, 560], [1440, 3, 600], [1346, -3, 396]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-24, 0, -100, h * .8, 54, 1, -.06)); r('M', FE(28, 0, -80, h * .62, 50, 1, .08)); ink(L([[0, 0], [0, -h]]), 9); r('B', RR(-25, -h - 20, 50, 150, 24)); ink(L([[0, -h - 20], [0, -h - 64]]), 6) }) }, 2)
}),
scene('kingfisher', 'Kingfisher Dive', () => {
  bg('M'); pen(5, () => { r('Y', E(270, 270, 160)); land('E', '-10,760 180,700 420,740 700,680 1000,730 1300,670 1510,700')
    r('G', B('-20,870! -20,740 40,690 120,714 180,676 260,704 300,770 380,764 440,810 460,870!')); r('G', B('960,870! 990,800 1060,776 1130,790 1200,730 1300,744 1370,790 1440,760 1520,780! 1520,870!')); ink(O('90,770 120,756 150,772'), 4); ink(O('230,800 262,786 292,802'), 4); ink(O('1210,800 1240,786 1270,802'), 4) })
  land('K', '-10,866 500,860 1000,868 1510,860')
  for (const [x, y, w] of [[130, 930, 90], [1000, 950, 120], [930, 1070, 110], [130, 1070, 80], [1160, 1030, 80]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
  // it falls head first, seen from behind: wings swept back from both shoulders, the short tail spread, the head in profile
  bold(() => at('king', 812, 640, .86, 13, () => {
    fan(['K', 'U'], '-40,-320 40,-320', '-104,-556 104,-556', 4, 84, { tip: .1, shaft: .5 })
    const wing = () => {
      fan(['U', 'K'], '330,-150 270,-120 200,-110 130,-110', '452,-590 388,-560 296,-484 180,-396', 7, 92, { tip: .45, shaft: .5, bend: -.04 })
      fan(['K', 'M'], '312,-150 240,-100 110,-80', '430,-410 320,-370 170,-270', 5, 96, { tip: .15 })
      cap('U', '96,50 170,20 250,-30 320,-90 366,-160', '366,-160 330,-230 230,-210 120,-170', 5, -24); fluff('150,-20 200,-50 250,-84 300,-124 160,-84 210,-114 260,-146 310,-186 166,-140 220,-172', 15) }
    at('wing', 0, 0, 1, 0, wing); at('wing', 0, 0, [-1, 1], 0, wing)
    // back view of the body; the head, set off by the neck, is turned to show one side: crown, cheek with the eye, throat, and the bill growing out of it
    const b = B('44,344! 84,290 120,236 134,180 132,120 130,60 134,0 132,-70 116,-160 84,-260 60,-350! 30,-380 0,-366 -30,-380 -60,-350! -84,-260 -116,-160 -132,-70 -132,0 -126,60 -122,120 -112,186 -90,244 -62,296 -36,344!')
    r('E', B('-48,300! -30,440 6,614! 32,440 58,300!')); ink(O('0,356 6,450 8,540'), 4)
    r('K', b); within(b, () => { const v = B('0,10! -32,-24 -46,-90 -44,-200 -30,-310 0,-410! 30,-310 44,-200 46,-90 32,-24'); r('U', v)
      const H = B([...lobesBirdsN('-150,116 -92,72 -32,48 32,46 94,68 150,112', -24), ...hardBirdsM('220,360 -220,360')]); r('S', H)
      within(H, () => { r('O', B('10,360! 60,300! 60,130! 0,120 -50,136! -72,190 -62,262 -30,360!')); at('earpatch', 0, 0, 1, 0, () => r('M', B('-70,186! -56,138 0,118 70,136! 70,0! -96,0! -96,120!'))); r('U', B('-160,116! -96,96 -40,80 10,84 44,128 54,196 44,262 12,360! 220,360! 220,-20! -160,-20!')) }); ink(H) }); ink(b)
    for (const [x, y] of [[78, 120], [108, 158], [80, 192], [98, 232]]) ink(O([[x - 16, y - 6], [x, y + 6], [x + 16, y - 6]]), 4)
    fluff('0,-300 0,-250 0,-200 0,-150 0,-100 0,-50', 13); fluff('-84,-120 -92,-50 -78,-200 84,-120 92,-50 78,-200 -82,-4 84,-4', 14); look(0, 252, 19, .1); ink(O('-24,352 -30,330 -40,312'), 4)
  }), 5)
  // under the surface: weed, pebbles, and the fish in flight
  const D = B('-20,1206! 200,1186 480,1212 760,1190 1040,1216 1290,1188 1520,1206! 1520,1520! -20,1520!')
  pen(6, () => { r('U', D); within(D, () => { for (const [x, y, a, l, b, c] of [[36, 1500, -92, 150, .16, 'G'], [92, 1510, -80, 100, -.14, 'M'], [922, 1515, -100, 124, -.12, 'G'], [984, 1515, -80, 92, .14, 'M'], [206, 1515, -106, 126, .1, 'G'], [254, 1515, -76, 118, -.1, 'M']]) r(c, FE(x, y, a, l, 54, 1, b, .15)) })
    for (const [x, y, w, h, c] of [[60, 1512, 170, 60, 'E'], [236, 1520, 176, 74, 'S'], [960, 1520, 190, 56, 'E'], [1420, 1514, 200, 80, 'E'], [1260, 1520, 140, 50, 'S']]) r(c, B([[x - w / 2, y], [x - w * .42, y - h * .7], [x - w * .05, y - h], [x + w * .36, y - h * .78], [x + w / 2, y]])) })
  // the reeds stand on the ground and grow through the surface into the air
  bold(() => { for (const [x, a, h] of [[1424, 2, 820], [1318, -3, 660]]) at('reed', x, 1500, 1, a, () => { r('G', FE(-20, 0, h > 700 ? -95 : -98, h * .76, 62, 1, h > 700 ? .02 : -.05, .2)); r('M', FE(24, 0, -82, h * .56, 60, 1, .08, .2)); at('stalk', 0, 0, 1, 0, () => r('Y', T([[0, 10], [0, -h * .5], [0, -h]], [17, 17, 16], 0, 1, false))); r('B', RR(-27, -h - 20, 54, 160, 26)); ink(L([[0, -h - 20], [0, -h - 66]]), 6) }) }, 2)
  pen(6, () => at('bank', 0, 0, 1, 0, () => { r('E', B('1210,1540! 1216,1490 1262,1462 1320,1456 1376,1474 1396,1540!')); r('S', B('1366,1540! 1372,1486 1420,1456 1480,1460 1530,1480! 1530,1540!')) }))
  // three slim fish that flee from the point of the dive, to the right, down to the left and to the left
  fishBirdsN(104, 1334, .92, -5, 0, 'M', 'E'); fishBirdsN(506, 1420, .94, -18, 1, 'O', 'Y', 'S'); at('mirrored', 1204, 1356, [-1, 1], 0, () => fishBirdsN(0, 0, .94, -7, 2, 'Y', 'O'))
  at('splash', 234, -16, 1, 0, () => {
  // the splash: a crown of water around the bill, drops, rings
  for (const f of [-1, 1]) for (const t of ['156,1178 206,1164 232,1134', '214,1190 280,1166 312,1124']) ink(O(PP(t).map(([x, y]) => [440 + f * x, y])), 5)
  bold(() => { r('M', B('300,1160! 270,1090 200,1046! 290,1056 340,1100! 340,1030 296,960! 376,1010 404,1084! 424,1050 432,1020! 456,1050 466,1090! 510,1040 600,990! 560,1050 548,1104! 600,1070 680,1064! 610,1100 580,1160! 520,1184 440,1190 360,1184')); ink(O('330,1130 350,1150 376,1156'), 4); ink(O('440,1110 442,1136 440,1160'), 4); ink(O('550,1130 530,1150 504,1158'), 4)
    for (const [x, y, a, l] of [[180, 984, -120, 56], [264, 944, -108, 58], [116, 1070, -150, 52], [690, 960, -50, 64], [742, 1050, -28, 54], [366, 950, -96, 46]]) r('M', TF(B([Object.assign([l, 0], { corner: true }), [l * .3, l * .3], [-l * .1, l * .32], [-l * .34, 0], [-l * .1, -l * .32], [l * .3, -l * .3]]), x, y, a)) }, 2)
  })
}),
scene('cranes', 'Dancing Cranes', () => {
  bg('K'); pen(5, () => { r('O', E(770, 640, 250)); land('L', '-10,960 220,880 460,940 800,846 1080,920 1320,860 1510,900'); land('M', '-10,1050 200,1032 400,1022 700,1080 1100,1050 1510,1080'); land('K', '-10,1190 500,1172 1000,1196 1510,1176') })
  const leg = (a, b) => { const p = [...PP(a), ...PP(b).slice(1)], [x, y] = PP(b)[0]; r('E', T(p, [24, 16, 17, 13, 14], 0, 1, false)); ink(O([[x - 7, y - 9], [x, y - 4], [x + 7, y - 9]]), 4); ink(O([[x - 7, y + 9], [x, y + 14], [x + 7, y + 9]]), 4) }
  // the feathered thigh: broad at the belly, as slim as the leg where it ends
  const thigh = (a, b, y0, x, y) => { r('S', B(`${a},${y0}! ${a + (x - a) * .36},${y0 + (y - y0) * .4} ${x - 32},${y0 + (y - y0) * .74} ${x - 25},${y - 14}! ${x - 20},${y + 8}! ${x - 9},${y - 4}! ${x},${y + 16}! ${x + 9},${y - 4}! ${x + 20},${y + 8}! ${x + 25},${y - 14}! ${x + 36},${y0 + (y - y0) * .72} ${b + (x - b) * .32},${y0 + (y - y0) * .38} ${b},${y0}!`)); ink(O([[x - 10, y - 64], [x - 5, y - 36]]), 4); ink(O([[x + 14, y - 80], [x + 10, y - 50]]), 4) }
  // she calls: a slim neck straight up, her bill to the sky
  bold(() => at('caller', -14, 0, 1, 0, () => {
    leg('376,960 382,1080 370,1180', '370,1180 376,1290 384,1440'); leg('450,950 466,1070 480,1170', '480,1170 476,1280 484,1420', 22)
    thigh(300, 440, 900, 382, 1124); thigh(384, 540, 880, 466, 1080)
    fan(['E', 'U'], '236,872 290,930', '132,1050 262,1050', 3, 84, { tip: .6, shaft: .45, bend: .08 })
    const b = B(setBirdsA(CROWNBirdsA.replace(' -48,24', ''), 566, 320, 1.3, 1, -58) + ' 526,420 526,500 522,580 500,650 440,696 350,726 260,776 190,850 176,896 196,930 250,950 340,974 440,960 530,906 576,826 588,740 578,660 568,580 570,500 576,420 ' + setBirdsA(THROATBirdsA, 566, 320, 1.3, 1, -58)); r('S', b)
    within(b, () => { r('R', P('400,180 700,180 700,440 400,440')); r('E', B('440,366! 560,396 700,366! 700,500! 552,600! 440,490!')); }); ink(b); craneheadBirdsA(566, 320, 1.3, 1, -58, 180)
    at('wing', 18, 86, .95, 0, () => { fan(['E', 'U'], '270,790 350,810', '70,990 236,1006', 4, 88, { tip: .5, shaft: .5, bend: .06 }); fan(['S', 'M'], '310,750 430,780', '160,880 338,916', 4, 96, { tip: .15 }); at('coverts', 0, 0, 1, 0, () => { fan(['L', 'S'], '350,700 456,720', '228,796 420,850', 4, 82, { tip: .1 }); cap('L', '296,740 322,680 380,646 438,664 472,730', '472,730 390,760 296,740', 4, 20) }) }); fluff('520,760 540,830 500,880 530,690', 18)
  }), 5)
  // he bows his long neck and throws his wings up
  bold(() => at('dancer', 0, 0, 1, 0, () => {
    leg('1010,930 1000,1040 960,1140', '960,1140 990,1260 1010,1420'); leg('1140,930 1150,1050 1160,1160', '1160,1160 1152,1280 1156,1440', 22)
    thigh(948, 1090, 880, 1002, 1052); thigh(1070, 1236, 890, 1148, 1062)
    // the far wing: a few broad feathers that rise from behind the shoulder
    each(9, () => r('S', E(1100, 830, 20))) // lies hidden under the body, so that the ids after it do not move
    at('farwing', 0, 0, 1, 0, () => { fan(['E', 'U'], '1020,720 1100,700', '850,176 930,88 1040,64', 3, 132, { tip: .4, shaft: .56, bend: .03 }); fan(['M', 'S'], '1030,740 1110,720', '968,318 1070,262', 2, 128, { tip: .15 }) })
    fan(['E', 'U'], '1230,850 1200,900', '1440,930 1370,1030', 3, 84, { tip: .6, shaft: .45, bend: .08 })
    const b = B(setBirdsA(CROWNBirdsA, 838, 430, 1.3, -1, 30) + ' 926,480 944,530 950,576 962,616 1000,640 1080,690 1190,770 1280,850! 1220,920 1100,956 990,946 910,896 868,820 862,740 874,670 892,610 900,550 884,500 ' + setBirdsA(THROATBirdsA, 838, 430, 1.3, -1, 30)); r('S', b)
    within(b, () => { r('R', P('700,320 960,320 960,520 780,600 700,600')); r('E', B('780,560! 860,500 900,470 930,420! 1040,420! 1040,620! 912,690! 780,640!')); }); ink(b); craneheadBirdsA(838, 430, 1.3, -1, -30, 166)
    // the near wing: the arm rises from the shoulder to the elbow, forward to the wrist and up along the hand; the long primaries spread from the
    // hand, the shorter secondaries from the forearm
    at('liftwing', 0, 0, 1, 0, () => {
      fan(['U', 'E'], '1100,620 1080,540 1030,420', '1310,740 1420,620 1456,480', 4, 108, { tip: .2, shaft: .6 })
      fan(['U', 'E'], '1020,390 1040,300 1100,210', '1462,370 1430,220 1330,110 1180,46', 6, 100, { tip: .5, shaft: .6, bend: -.03 })
      fan(['S', 'M'], '1110,660 1080,540 1030,410', '1220,770 1300,640 1316,500', 4, 104, { tip: .1 }); fan(['M', 'S'], '1020,390 1040,300 1100,220', '1318,400 1290,280 1196,180', 4, 92, { tip: .15 })
      cap('L', '1140,850 1060,860 1006,790 1010,690 1030,610 1000,520 962,440 956,360 988,286 1040,220 1112,160', '1112,160 1096,280 1080,380 1120,500 1170,620 1180,740 1140,850', 8, 20)
      fluff('1060,250 1010,330 1040,390 1010,440 1070,500 1060,580 1120,620 1066,680 1120,720 1066,780 1120,800', 18) })
    fluff('1210,846 1160,890 1100,910', 18)
  }), 5)
  for (const [x, y, w] of [[1010, 1412, 52], [1156, 1432, 52], [368, 1432, 44], [470, 1406, 44]]) pondBirdsE('M', x, y, w, 15, x > 600)
  bold(() => { grass(70, 1540, 190, 300, 5); grass(140, 1550, 120, 150, 5, ['M', 'G']); grass(1436, 1540, 190, 320, 5, ['M', 'G']) }, 2)
  for (const [x, y, w] of [[700, 1280, 110], [780, 1400, 100], [640, 1470, 80]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
}),
scene('pelican', 'Pelican Pier', () => {
  bg('K'); pen(5, () => { r('O', E(430, 310, 190)); cloud(1420, 176, 1.12, 'M'); land('U', '-10,840 1510,840'); at('bankofcloud', 0, 0, 1, 0, () => r('M', B('-30,120! 30,96 90,110 140,150! 190,130 250,150 280,196! 330,196 350,226 340,252! -30,252!'))); at('boat', 130, 826, .74, 0, () => { r('S', B('8,-60! 8,-330! 90,-200 130,-60!')); r('R', B('-10,-60! -10,-290! -80,-170 -100,-60!')); ink(L('0,-40 0,-340'), 7); r('O', B('-150,-40! 170,-40! 130,30 100,40! -90,40! -130,10')) }); land('M', '1000,842 1120,790 1300,770 1510,740', 842); at('light', 1400, 776, 1.45, 0, () => { r('S', P('-34,0 -22,-170 22,-170 34,0')); r('R', P('-30,-56 -26,-112 26,-112 30,-56')); r('Y', Q(-20, -206, 40, 36)); r('R', P('-32,-206 0,-244 32,-206')) })
    land('M', '-10,1010 130,985 270,1015 400,990 560,1015 760,990 1510,1010'); land('K', '-10,1190 120,1165 280,1195 430,1170 600,1195 1510,1190'); land('U', '-10,1370 140,1345 300,1375 460,1350 700,1375 960,1350 1200,1375 1510,1350') }); for (const t of ['150,1085 220,1070 290,1090 360,1074', '70,1270 140,1256 200,1274 270,1260', '820,1450 900,1436 980,1454 1050,1440', '180,1450 260,1436 330,1452', '330,910 400,898 470,914']) ink(O(t), 5)
  for (const [x, y, k] of [[1130, 420, 1], [1240, 330, .8], [150, 420, .7]]) ink(O([[x - 60 * k, y + 14 * k], [x - 30 * k, y - 16 * k], [x, y + 10 * k], [x + 34 * k, y - 20 * k], [x + 66 * k, y + 4 * k]]), 7)
  const post = (x, y, w) => { r('B', B(`${x - w},${y}! ${x + w},${y}! ${x + w - 4},1450! ${x + w * .5},1466 ${x - w * .5},1466 ${x - w + 4},1450!`)); ink(O(`${x - w * .3},${y + 60} ${x - w * .4},${y + 140} ${x - w * .2},${y + 220}`), 4); ink(O(`${x + w * .4},${y + 80} ${x + w * .3},${y + 150} ${x + w * .45},${y + 220}`), 4) }
  post(620, 1200, 48); post(1330, 1200, 48); rings(620, 1450, 80, 2); rings(1330, 1450, 80, 2)
  bold(() => { r('S', P('560,1130 1520,1090 1520,1190 470,1240')); r('B', P('470,1240 1520,1190 1520,1260 470,1310')) }, 4); each(4, i => ink(L([[[730, 900, 1080, 1270][i], [1124, 1116, 1108, 1100][i]], [[670, 860, 1070, 1290][i], [1230, 1221, 1211, 1200][i]]]), 6)); for (const [x, y] of [[640, 1160], [800, 1180], [980, 1140], [1180, 1170], [1400, 1130]]) ink(O(`${x - 50},${y} ${x},${y + 8} ${x + 50},${y - 4}`), 4); each(5, i => dot(540 + i * 220, 1272 - i * 10, 8))
  bold(() => at('pelican', 0, 0, 1, 0, () => {
    fan(['E', 'S'], '1200,930 1190,980', '1430,1010 1344,1050', 3, 80, { tip: .3, shaft: .4 })
    r('O', B('1050,1000! 1060,1060 1052,1120! 1100,1120! 1104,1060 1120,1000!')); web(1066, 1134, 1.1, 1, 'O'); r('O', B('900,1010! 906,1070 900,1136! 950,1136! 954,1070 976,1010!')); web(916, 1156, 1.15, 1, 'O')
    each(3, () => r('S', E(860, 420, 9))) // hidden in the neck, so that the ids after them do not move
    // the shaggy crest is part of the nape: three tufts that taper out of it
    const PB = B('700,232! 760,160 850,146 912,182! 960,186 1020,214! 986,222 958,240! 1002,256 1040,296! 1000,292 964,300! 988,322 1004,362! 968,346 934,346! 916,400 882,480 900,560 960,590! 1080,590 1200,680 1290,820 1310,920! 1240,1000 1100,1040 960,1040 840,990 760,890 740,770 770,650 800,540 810,430 790,360 720,330!'); r('S', PB)
    const V = B([...tipsBirdsM('700,640 760,664 830,690 900,700 980,690 1060,660', 7, 30), ...hardBirdsM('1400,760 1400,1200 600,1200 600,640')])
    within(PB, () => { at('breastrow', 0, 0, 1, 0, () => within(V, () => plumage(['S', 'E'], 712, 690, 420, 360, 92))); ink(V) }); ink(PB)
    for (const t of ['900,214 936,216 966,220', '916,262 950,268 984,278', '906,310 934,318 958,332']) ink(O(t), 4)
    fan(['E', 'U'], '1080,840 1120,800 1170,770', '1340,1020 1420,980 1420,910', 3, 92, { tip: .5, shaft: .5 }); fan(['U', 'E'], '990,810 1070,750 1140,710', '1180,990 1290,960 1330,870', 4, 108, { tip: .25, shaft: .55 }); fan(['M'], '940,770 1010,700 1090,660', '1030,930 1140,900 1220,800', 3, 128, { tip: .1 }); cap('U', '910,830 890,740 930,650 1010,600 1100,640', '1100,640 1020,720 910,830', 3, 32)
    // one pouch that grows out of the throat, the narrow lower bill along its upper edge, the nail at the tip, then the upper bill over them
    const P0 = B('760,330! 640,420 470,550 290,690! 330,790 440,852 580,836 700,760 790,640 838,520 850,430 826,350!'); r('O', P0); within(P0, () => r('E', B('800,280! 640,420 470,550 270,690! 300,752! 360,712 520,604 690,474 800,392 870,370!'))); ink(P0)
    for (const q of ['792,470 772,560 712,650 630,716', '716,512 690,580 630,650 560,692', '620,588 580,640 520,676', '420,760 490,790 570,776']) ink(O(q), 4)
    r('R', B('340,590! 276,634 244,684 250,722! 272,734 294,722 308,690!'))
    r('Y', B('730,240! 690,232 640,250 500,400 330,560 268,630! 276,668 306,690! 470,560 640,430 746,350!')); ink(O('690,290 560,410 400,560'), 4)
    r('M', B('728,250! 790,206 848,226 860,270 826,324 746,350!')); look(806, 262, 16); ink(O('780,232 806,226 832,236'), 5)
  }), 5); fluff('892,362 880,416 866,548 876,606 832,640', 14)
}),
scene('puffins', 'Puffin Cliffs', () => {
  bg('M'); pen(5, () => { r('Y', E(760, 200, 110)); r('S', cloudBirdsN(1064, 236, 1.5)); r('S', cloudBirdsN(70, 250, 1.15, -1))
    // a stack in the sea with an arch through it, gulls about its head
    land('U', '-10,760 1510,752'); const st = B('886,840! 904,690 948,610 960,470 1030,400 1120,420! 1170,350 1280,370 1330,480 1400,560 1430,700 1450,840! 1240,840! 1236,720 1170,660 1100,690 1080,840!'); r('L', st); short(st, () => { for (const q of ['956,560 990,590 984,650', '1116,470 1130,520 1090,580', '1270,440 1266,500 1300,570 1296,650', '1170,500 1206,516 1222,570', '1340,560 1366,600 1360,660']) ink(O(q), 4) }, 34)
    land('K', '-10,850 180,832 360,856 560,836 800,858 1040,836 1280,858 1510,840'); at('foot', 0, 0, 1, 0, () => { r('E', B('1408,872! 1404,836 1428,812 1462,806! 1488,826 1500,872!')); r('E', B('1206,870! 1210,838 1236,820 1262,834! 1276,850 1280,872!')); r('S', B('1180,874! 1192,830 1224,820 1242,834! 1262,808 1300,806 1318,832! 1340,808 1380,808 1396,834! 1420,814 1450,818 1466,846! 1484,836 1520,838 1530,870! 1530,900! 1400,888 1300,900 1190,890!')) }); ink(O('420,150 450,128 470,150 494,126 526,144'), 7); ink(O('1370,420 1396,402 1412,420 1432,400 1460,416'), 7) })
  // the cliff below: broken faces, no two alike
  pen(6, () => { for (const q of ['E -30,1300 150,1300 120,1432 -30,1416', 'S -30,1416 120,1432 170,1530 -30,1530', 'L 150,1300 330,1300 380,1430 290,1440 120,1432', 'E 120,1432 290,1440 320,1530 170,1530', 'S 330,1300 560,1300 530,1424 380,1430', 'L 380,1430 530,1424 600,1460 570,1530 320,1530 290,1440', 'E 560,1300 800,1300 770,1430 600,1460 530,1424', 'S 600,1460 770,1430 860,1480 850,1530 570,1530', 'L 800,1300 1000,1300 1040,1422 930,1428 860,1480 770,1430', 'E 930,1428 1040,1422 1100,1450 1120,1530 850,1530 860,1480', 'S 1000,1300 1250,1300 1210,1420 1100,1450 1040,1422', 'L 1100,1450 1210,1420 1290,1480 1270,1530 1120,1530', 'E 1250,1300 1400,1300 1370,1428 1290,1480 1210,1420', 'S 1400,1300 1530,1300 1530,1420 1370,1428', 'L 1370,1428 1530,1420 1530,1530 1270,1530 1290,1480']) r(q[0], P(q.slice(2))) })
  for (const q of ['60,1450 80,1476 70,1500', '440,1440 470,1460 464,1490', '680,1380 700,1400 690,1420', '960,1450 980,1474 976,1496', '1420,1450 1440,1470 1436,1496']) ink(O(q), 5)
  // the turf: a broad calm top to stand on, its edge hanging a little over the rock
  bold(() => r('G', B('-30,1130! 200,1104 520,1120 800,1106 1160,1124 1530,1100! 1530,1354! 1440,1388 1340,1354! 1230,1396 1100,1358! 980,1394 860,1360! 730,1400 590,1358! 470,1394 350,1360! 220,1396 110,1354! 40,1376 -30,1362!')), 3)
  // head, neck and back in one line; face and breast are white areas inside it. (x, y) of the bill's root is the same in both birds.
  const bill = () => { r('L', B('96,-526! 128,-528 144,-520! 136,-476 144,-428! 120,-424 96,-428!')); r('Y', B('144,-520! 172,-508 184,-496! 176,-464 184,-434! 144,-428! 136,-476')); r('R', B('184,-496! 218,-470 238,-430! 212,-430 184,-434! 176,-464')); ink(O('156,-460 172,-458'), 4); ink(O('192,-456 206,-450 216,-444'), 4) }
  const face = () => { r('S', B('97,-524! 50,-540 0,-524 -34,-482 -14,-436 40,-412 97,-430!')); at('lid', 0, 0, 1, 0, () => r('O', E(48, -490, 36, 28, -4))); look(60, -491, 11, .3); ink(O('-6,-468 -14,-462 -20,-454'), 4) }
  // a short straight leg with its webbed foot; the belly covers the upper end
  const leg = (x, y, k) => at('paddle', x, y, k, 0, () => { r('O', B('-22,-120! -21,-30 -32,-8 -74,18! -50,29 -28,24! -8,46 24,55! 36,43 48,32! 80,42 118,32! 84,4 42,-10 22,-30! 22,-120!')); ink(O('-20,-26 0,-20 21,-27'), 4); ink(O('-16,-4 -30,8 -44,16'), 4); ink(O('2,-4 10,18 18,36'), 4); ink(O('22,-6 52,10 82,22'), 4) })
  bold(() => at('upright', 368, 1244, 1.42, 0, () => {
    leg(78, -6, .92); leg(-42, 12, .92)
    at('trunk', 0, -66, 1, 4, () => { fan(['E', 'U'], '-110,-110 -80,-70', '-220,-14 -170,20', 2, 66, { tip: .4 })
      const b = B('97,-528! 58,-570 -4,-580 -68,-550 -104,-490 -100,-430 -106,-380 -140,-310 -166,-220 -158,-120 -120,-50 -60,-12 10,0 90,-14 152,-66 186,-150 188,-240 164,-316 124,-364 98,-396 97,-428!'); r('E', b); at('crown', 0, 0, 1, 0, () => within(b, () => r('U', B('-200,-640! 200,-640! 200,-470! 0,-452! -50,-436 -140,-434!')))); within(b, () => r('S', B('260,-380! 130,-366 70,-340 36,-290 10,-220 -20,-140 -70,-70 -130,-30! -130,40! 260,40!'))); ink(b)
      // one folded wing along the side, from the shoulder to the tail, its feathers in rows inside it
      each(7, () => r('E', E(-70, -190, 9))) // hidden under the wing, so that the ids after them do not move
      const W = B('-120,-352! -76,-374 -14,-350 28,-290 46,-216 32,-134 -16,-62 -86,-4 -178,46! -192,-50 -196,-140 -186,-220 -156,-296')
      at('puffinwing', 0, 0, 1, 0, () => { r('U', W); within(W, () => { const o = { root: .5 }; fan(['E', 'L'], '-180,-180 10,-160', '-206,50 -10,-10', 4, 84, { ...o, tip: .5, shaft: .6 }); fan(['L', 'E'], '-190,-240 30,-210', '-204,-56 36,-80', 4, 92, { ...o, tip: .3 }); fan(['U', 'K'], '-176,-330 30,-280', '-196,-146 60,-150', 4, 92, { ...o, tip: .1 }); fan(['L', 'U'], '-150,-440 30,-400', '-180,-232 52,-220', 4, 92, { ...o, tip: .1 }) }); ink(W, 8) })
      fluff('124,-228 158,-192 128,-156 152,-120 120,-90 96,-54 62,-20', 14); face()
      // the catch lies across in the bill: the head of one fish hangs over the lower half on this side, the tail of another on the far side
      bold(() => { at('tailfish', 0, 0, 1, 0, () => { r('K', B('180,-410! 186,-368 200,-334! 176,-280! 214,-296 250,-288! 232,-338! 232,-370 226,-410!')); ink(O('212,-368 215,-346'), 4) })
        ink(P('97,-434 226,-438 214,-404 97,-420'), 2, true); at('jaw', 0, 0, 1, 0, () => { r('O', B('92,-428! 156,-418 226,-410! 210,-386 176,-366 136,-360 104,-370 88,-392!')); ink(O('110,-392 124,-389 134,-391'), 4) })
        at('caught', 0, 0, 1, 0, () => { r('U', B('147,-436! 143,-390 142,-330 150,-288 166,-262! 182,-284 191,-326 190,-390 187,-436!')); ink(O('144,-320 166,-308 188,-318'), 4); dot(160, -292, 5); ink(O('167,-400 165,-370 166,-344'), 4) }) }, 3)
      bill() })
  }), 5)
  // its mate leans forward to look at the catch
  bold(() => at('leaning', 1080, 1250, [-1.29, 1.29], 0, () => {
    leg(52, -6, .92); leg(-70, 12, .92); at('up', 0, -26, 1, 0, () => {
    fan(['U', 'E'], '-180,-170 -175,-140', '-306,-150 -293,-102', 2, 56, { tip: .35, shaft: .7 }); at('tail3', 0, 0, 1, 0, () => { r('U', QL(-170, -110, -280, -54, 56, .35)); ink(QS(-170, -110, -280, -54, 0, .7), 4) })
    const b = B('157,-326! 120,-370 60,-384 0,-362 -40,-312 -100,-276 -180,-230 -220,-164 -232,-114! -190,-74 -110,-50 -10,-48 80,-64 144,-110 172,-170 170,-206 157,-230!'); r('E', b); at('crown', 0, 0, 1, 0, () => within(b, () => r('U', B('-90,-520! 300,-520! 300,-280! 60,-250! 0,-256 -44,-282 -90,-340!')))); within(b, () => r('S', B('260,-190! 160,-178 90,-160 40,-120 -40,-90 -140,-80 -240,-90! -200,0! 260,0!'))); ink(b)
    // the folded wing: one smooth outline from the shoulder to the tail, its feathers in rows inside it
    const W = B('44,-150! 54,-200 20,-238 -40,-254 -106,-290! -196,-256 -248,-192 -316,-116! -220,-56 -120,-48 -40,-70 14,-104')
    at('matewing', 0, 0, 1, 0, () => within(b, () => { r('L', W); within(W, () => { const o = { root: .5 }; fan(['U', 'E'], '-150,-250 -80,-40', '-310,-170 -290,-112 -226,-44', 3, 104, { ...o, tip: .5, shaft: .6 }); fan(['L', 'E'], '-70,-310 0,-50', '-212,-250 -200,-140 -136,-30', 4, 112, { ...o, tip: .3 }); fan(['K', 'U'], '30,-320 80,-70', '-112,-290 -110,-170 -52,-42', 4, 104, { ...o, tip: .1 }); r('L', B([Object.assign([90, -300], { corner: true }), ...lobesBirdsN('-24,-290 -26,-206 -6,-142 32,-82', 20), Object.assign([90, -60], { corner: true })])) }); ink(W, 8) })); ink(b)
    fluff('100,-120 60,-90 130,-150 10,-76', 14); at('head', 60, 200, 1, 0, () => { face(); bill() }) })
  }), 5)
  // thrift on the turf: a full clump with buds, a pair, one half out of the page
  const thrift = (x, y, hs, blades) => at('thrift', x, y, 1, 0, () => { for (const [u, h, q, t] of hs) { ink(O([[u * .2, 0], [u * .6, -h * .5], [u, -h]]), 6); at('flower', u, -h, q, t, () => { if (q < .86) { r('P', B('-34,0! -38,-34 0,-64 38,-34 34,0! 0,12')); ink(O('0,-6 -4,-28 0,-50'), 5); return } r('P', B('-40,4! -56,-14 -46,-32! -44,-54 -22,-56! 0,-76 22,-56! 44,-54 46,-32! 56,-14 40,4! 20,16 0,6 -20,16')); ink(L('-20,-14 -28,-34'), 4); ink(L('0,-18 0,-44'), 4); ink(L('20,-14 28,-34'), 4) }) } for (const [a, l] of blades) r('M', FE(0, 8, a, l, 34, 1, (a + 90) * .003, .2)) })
  bold(() => { thrift(762, 1330, [[-98, 104, .96, -18], [90, 112, .84, 18], [-6, 214, 1.06, 2]], [[-150, 110], [-112, 130], [-38, 98], [-66, 96]]); thrift(1400, 1336, [[-72, 100, .95, -14], [34, 160, .9, 8]], [[-140, 90], [-60, 110]]); thrift(60, 1340, [[22, 164, 1, 4], [116, 82, .84, 26]], [[-50, 100], [-20, 90], [-110, 110]]) }, 2)
}),
scene('rooster', 'Farmyard Rooster', () => {
  bg('K'); pen(5, () => { r('Y', E(180, 230, 120)); cloud(812, 118, .64, 'S'); land('G', '-10,900 300,860 700,900 1510,860'); r('R', P('860,910 860,440 976,232 1200,96 1424,232 1540,440 1540,910')); within(P('860,910 860,440 976,232 1200,96 1424,232 1540,440 1540,910'), () => { at('board', 0, 0, 1, 0, () => each(6, i => r('B', Q(890 + i * 112, 60, 56, 880)))); each(12, i => ink(L([[890 + i * 56, 100], [890 + i * 56, 920]]), 4)) })
    r('S', P('826,500 976,232 1200,96 1424,232 1560,470 1560,400 1444,200 1200,50 956,200 790,480')); r('S', Q(1120, 250, 160, 150)); r('Y', Q(1142, 272, 116, 106)); ink(L('1200,272 1200,378'), 6); ink(L('1142,326 1258,326'), 6) 
    r('S', Q(-10, 760, 560, 40)); r('S', Q(-10, 860, 560, 40)); each(4, i => r('B', P([[30 + i * 140, 980], [30 + i * 140, 710], [62 + i * 140, 674], [94 + i * 140, 710], [94 + i * 140, 980]]))) })
  land('S', '-10,970 400,1000 900,960 1510,990')
  const thigh = t => r('O', FUR(t, 44, 16, .9))
  bold(() => at('rooster', 0, 0, 1, 0, () => {
    // sickle feathers, the longest above
    fan(['U', 'G', 'L', 'U', 'G', 'L'], '900,760 950,790 990,840 1000,900', '1130,420 1390,520 1450,740 1360,960', 6, [120, 128, 116], { tip: 1, shaft: .45, bend: [-.2, -.3, -.24], rev: true, root: .4 })
    fan(['G', 'U'], '900,740 960,800 980,880', '1130,640 1210,760 1190,930', 4, 100, { tip: .7, bend: [-.2, -.24, -.16], root: .4 })
    r('Y', T('860,1100 872,1170 852,1230 856,1284', [28, 22, 21, 23], 0, 1, false)); claws(856, 1296, 1.08, -1, 'Y'); r('Y', T('690,1110 700,1180 672,1260 672,1360', [30, 23, 22, 24], 0, 1, false)); claws(672, 1376, 1.32, -1, 'Y'); each(4, i => { ink(O(`${666 + (i ? 0 : 6)},${1210 + i * 36} ${674 + (i ? 0 : 6)},${1215 + i * 36} ${682 + (i ? 0 : 6)},${1210 + i * 36}`), 4); ink(O(`${850},${1180 + i * 32} 858,${1185 + i * 32} ${866},${1180 + i * 32}`), 4) })
    thigh('760,960! 800,1050 830,1130_! 896,1130! 950,1040 980,900!')
    r('B', B('450,560! 420,680 430,820 500,960 600,1036 740,1040 860,980 960,890 1020,810! 980,760 860,700 740,560!'))
    thigh('560,950! 600,1050 658,1140_! 730,1140! 800,1050 820,900!')
    fan(['U', 'G'], '830,850 880,830 930,800', '1040,1010 1100,970 1110,890', 3, 104, { tip: .5, shaft: .5 }); fan(['G', 'U'], '740,840 800,790 880,760', '900,1010 990,980 1030,880', 3, 124, { tip: .3, shaft: .5 }); fan(['R', 'Y'], '670,820 740,760 820,720', '770,980 870,950 930,850', 3, 130, { tip: .15 })
    fluff('500,830 580,870 520,910', 19); row(['O'], '450,600 570,650 730,610', 5, [180, 214, 250], 130, [106, 84, 50], { tip: 1, shaft: .3 }); row(['Y'], '480,470 580,500 690,460', 4, [190, 200, 210], 124, [106, 84, 54], { tip: 1, shaft: .4 })
    r('R', B('430,300! 396,240 398,170 430,156 462,184 474,214! 468,130 500,86 540,96 556,150 556,196! 576,128 624,104 652,140 640,200 628,236! 672,204 716,210 724,250 690,300 660,320! 560,330'))
    r('O', B('440,310! 500,270 600,270 670,310 712,400 716,500 640,540 520,530 450,500!')); r('R', B('440,310! 520,300 590,330 600,410 550,460 460,470 420,420!')); r('Y', B('440,310! 380,300 310,350! 370,360 424,376!')); r('S', B('424,384! 380,390 346,420! 390,440 440,426!')); r('R', B('440,430! 400,480 400,560 440,590 480,560 490,500 500,456!')); look(526, 370, 21)
  }), 5)
  puff(398, 1288, 1.08, 1); puff(214, 1326, 1.3, -1)
  // the third bends its round head down to the grain
  at('puff', 1168, 1334, 1.2, 0, () => {
    for (const u of [-40, 16]) { ink(O([[u, 70], [u + 4, 100]]), 9); ink(O([[u - 20, 112], [u + 4, 100], [u + 34, 110]]), 8); ink(O([[u + 4, 100], [u + 10, 118]]), 8) }
    bold(() => { r('O', B('166,42! 188,62 192,100! 166,92 142,74!')); r('Y', FUR('172,44! 180,4 160,-38 118,-52 80,-34 56,-6! 20,-52 -30,-66 -80,-60 -128,-34! -112,24 -60,70 10,78 60,58 84,34! 98,66 124,80 148,76!', 30, 9, .7)) }, 3)
    r('S', B('10,-12! -34,-32 -84,-22! -68,20 -26,34 8,16')); ink(O('-60,2 -34,12 -12,6'), 4); look(138, 8, 12, .3); ink(O('92,-8 84,14 90,36'), 4) })
  each(9, i => ink(E(1376 + i * 9 - i % 3 * 26, 1462 + i % 3 * 16, 8, 5, i * 30), 4))
  bold(() => { for (const [x, h, f] of [[50, 170, 1], [1478, 290, -1]]) { r('G', FE(x, 1530, -90 - f * 16, h, 52, 1, f * .18)); r('G', FE(x + 38, 1530, -90 + f * 12, h * .8, 48, 1, f * .2)) } }, 2)
}),
scene('ducks', 'Duck Family Outing', () => {
  bg('K'); pen(5, () => { cloud(1170, 146, 1, 'S'); land('L', '-10,330 300,250 640,310 1000,240 1510,320'); treeB(300, 502, 330, 'M'); treeB(90, 512, 430, 'G', -1); treeB(1230, 502, 300, 'M', -1); treeB(1400, 512, 440, 'G'); land('S', '-10,490 400,505 900,490 1510,505', 1510); for (const x of [120, 300, 520, 1060, 1220, 1380]) { ink(L([[x, 548], [x - 8, 522]]), 5); ink(L([[x + 16, 548], [x + 19, 516]]), 5); ink(L([[x + 32, 548], [x + 42, 524]]), 5) } }); land('U', '-10,560 400,575 900,560 1510,575')
  bold(() => at('duck', 60, 60, 1, 0, () => {
    fan(['S', 'E'], '1130,670 1150,720', '1390,560 1410,640 1360,730', 3, 92, { tip: .5, shaft: .5 })
    const M = B('500,404! 524,346 584,308 660,318 712,378 708,460 692,540 740,600 860,606 1000,596 1120,610 1236,640! 1250,740 1220,816 1156,872! 1040,898 900,908 760,902 640,880 550,830 500,750 506,650 552,576 560,516 520,486!'); r('E', M); each(11, () => r('E', E(850, 720, 9))) /* these lay under the wing; they stay hidden there, so that the ids after them do not move */
    within(M, () => r('B', B('470,620! 562,556! 620,590 692,566! 740,640 738,760 716,850 700,960! 470,960!'))); ink(M); r('G', B('500,404! 524,346 584,308 660,318 712,378 708,460 696,520! 630,550 560,520! 560,516 520,486!')); r('M', B('560,516! 630,546 698,516! 692,566! 620,596 552,570!'))
    r('Y', B('500,400! 440,426 390,476 344,500! 356,530 420,532 520,490!')); r('S', E(850, 720, 9)); ink(O('628,398 660,396 690,404'), 6); ink(O('496,466 440,482 372,506'), 4); dot(450, 446, 7, 5, -30); look(596, 396, 18)
    fan(['E', 'B'], '1000,770 1010,720 1030,690', '1290,790 1330,730 1310,670', 3, 74, { tip: .5, shaft: .45 }); fan(['U', 'S'], '890,790 910,730 940,680', '1130,850 1200,780 1190,690', 4, 88, { tip: .3, shaft: .55 }); fan(['B'], '800,770 830,710 880,670', '960,840 1030,770 1040,680', 3, 112, { tip: .15 }); cap('S', '770,800 730,730 750,660 820,630 920,650', '920,650 890,740 770,800', 3, 28)
    fluff('640,700 580,730 640,780 570,810', 18); fluff('760,866 840,880 920,886 1000,888', 18)
  }), 5)
  // open arcs of water beside and below a swimmer; the water around it stays one area
  const lap = (x, y, w, h) => { ink(O([[x - w * 1.08, y + h * .1], [x - w * .98, y + h * .62], [x - w * .6, y + h * 1.02], [x - w * .16, y + h * 1.18]]), 5); ink(O([[x + w * .12, y + h * 1.18], [x + w * .6, y + h * 1.0], [x + w * .98, y + h * .58], [x + w * 1.08, y + h * .06]]), 5) }
  lap(960, 900, 400, 96)
  // a duckling: a big round head on a short downy body, a short bill; the head turns by `a` about its middle
  const duckling = (x, y, k, f, a) => { at('duckling', x, y, [k * f, k], 0, () => {
    const H = t => setBirdsA(t, 62, -112, 1, 1, a)
    const o = B('-176,-64! -136,-30 -92,-22 -50,-38 ' + H('-86,46 -102,-4 -88,-54 -50,-90! -36,-112! -18,-102! 2,-124! 18,-101 60,-84 92,-46 98,0 84,38 62,62!') + ' 146,-20! 142,-6! 164,16! 158,30! 158,52 112,82 20,92 -60,86 -120,58 -146,20! -166,8! -156,-10! -182,-26! -168,-42!')
    const bill = () => at('head', 62, -112, 1, a, () => r('E', B('84,-44! 122,-36 160,-18 172,2! 150,16 120,20 84,28!')))
    bold(() => { bill(); r('Y', o); within(o, () => { const c = B(H('110,-60! 64,-62 14,-52 -36,-24 -66,18 -120,60! -150,-150! 110,-150!')); r('B', c); ink(c); const b = B('-230,-90! -150,-30 -90,-16 -44,-30 -14,-50! -2,-10! -60,8 -130,4 -230,0!'); r('B', b); ink(b) }); ink(o)
      at('face', 62, -112, 1, a, () => { ink(O('108,-2 134,4 158,3'), 4); dot(130, -18, 6, 4); look(38, -20, 16, .3); ink(O('14,-10 -12,2 -36,18'), 5) }) }, 4)
    r('B', B('44,0 26,-26 -14,-34 -62,-26 -104,-16! -112,6 -84,12! -84,32 -52,36! -44,50 -4,46 30,26')); ink(O('-84,12 -56,8 -28,10'), 5); ink(O('-52,36 -32,29 -10,28'), 5)
    for (const [u, v] of [[70, -18], [108, 8], [70, 30], [122, 46], [40, 62], [-20, 66]]) ink(O([[u - 13, v - 6], [u - 4, v + 5], [u + 5, v + 5], [u + 13, v - 6]]), 4) })
    lap(x, y + 46 * k, 186 * k, 60 * k) }
  duckling(286, 880, 1.04, -1, -8)
  // the second one dabbles: only its round rump shows above the ring of ripples, the small tail straight up and the feet kicking beside it
  for (const name of ['duckling', 'head']) at(name, 0, 0, 1, 0, () => {})
  at('diver', 916, 1300, 1.04, 0, () => {
    r('K', E(0, 52, 196, 46), 5)
    const foot = (x, y, a) => at('paddle', x, y, 1.14, a, () => { r('E', B('-16,90! -15,10 -22,-10 -56,-38! -40,-54 -26,-48! -18,-66 0,-80! 18,-66 26,-48! 40,-54 56,-38! 22,-10 15,10 16,90!')); ink(O('-7,-10 -20,-28 -32,-38'), 4); ink(O('0,-12 0,-36 0,-58'), 4); ink(O('7,-10 20,-28 32,-38'), 4) })
    bold(() => { foot(-116, -136, -34); foot(128, -112, 44)
      // a dome that is widest where the water cuts it, drawn up to the point of the tail
      const o = B('-142,44! -140,0 -122,-46 -92,-84 -58,-112 -40,-140! -44,-166 -32,-196! -20,-190! 6,-232! 20,-194! 38,-198! 42,-164 38,-138! 60,-112 94,-84 124,-46 140,0 142,44! 104,66 56,76 0,80 -56,76 -104,66'); r('Y', o); within(o, () => { const t = B('-120,-260! 120,-260! 120,-128! 64,-122 36,-92! 22,-114 2,-82! -18,-114 -34,-92! -62,-122 -120,-128!'); r('B', t); ink(t) }); ink(o) }, 4)
    ink(O('-14,-132 -16,-156 -12,-180'), 4); ink(O('14,-132 15,-156 12,-176'), 4)
    for (const [u, v] of [[-72, -50], [72, -50], [-26, -44], [28, -44], [-98, -4], [-50, 0], [0, -4], [50, 0], [98, -4], [-70, 40], [-22, 40], [26, 40], [74, 40]]) ink(O([[u - 13, v - 6], [u - 4, v + 5], [u + 5, v + 5], [u + 13, v - 6]]), 4)
  })
  duckling(424, 1278, 1.16, 1, 8)
  // pads, a lily and the dragonfly it is all about
  const pad = (x, y, w, a, c = 'G') => at('pad', x, y, [w / 100, w / 100 * .36], 0, () => { const p = []; each(13, i => { const u = (a + 20 + i * 320 / 12) * Math.PI / 180; p.push([Math.cos(u) * 100, Math.sin(u) * 100]) }); const q = [Math.cos(a * Math.PI / 180) * 16, Math.sin(a * Math.PI / 180) * 16]; for (const z of [p[0], p.at(-1), q]) z.corner = true; r(c, B([...p, q])); for (const i of [2, 4, 6, 8, 10]) ink(L([q, [p[i][0] * .74, p[i][1] * .74]]), 4) })
  bold(() => { pad(1320, 1342, 170, 200); pad(1080, 1452, 160, -40); pad(860, 1462, 96, 230) }, 2)
  bold(() => at('lily', 1306, 1336, 1, 0, () => { row(['P', 'S'], '-46,-10 46,-10', 5, [110, 150, 110], 74, [-168, -12], { tip: .7 }); row(['S', 'P'], '-24,4 28,4', 2, 104, 72, [-118, -62], { tip: .7, rev: true }) }), 3)
  at('dragonfly', 520, 180, .92, -24, () => { for (const [a, l] of [[-122, 126], [-56, 126], [122, 112], [56, 112]]) { r('M', FE(4, 0, a, l, 66, 0)) } r('B', B('-46,-18! 0,-26 40,-17 66,-14 132,-13! 146,0 132,13! 66,14 40,17 0,26 -46,18!')); for (const q of [70, 92, 114]) ink(L([[q, -6], [q, 6]]), 4); ink([...E(-62, -12, 17), ...E(-62, 12, 17)], 1, true) })
  pen(6, () => { for (const [x, a, h, b, m] of [[44, -2, 470, -88, .56], [122, 3, 214, -78, .7]]) at('reed', x, 1530, 1, a, () => { r('G', FE(-24, 0, -100, h * .85, 52, 1, -.06)); r('M', FE(30, 0, b, h * m, 50, 1, .08)); ink(L([[0, 0], [0, -h]]), 8); r('B', RR(-23, -h - 20, 46, 136, 22)); ink(L([[0, -h - 20], [0, -h - 56]]), 6) }) })
  for (const [x, y, w] of [[700, 1410, 66]]) ink(O([[x - w, y], [x - w * .4, y - 10], [x + w * .3, y + 7], [x + w, y - 3]]), 5)
}),
scene('eagle', 'Eagle over the Range', () => {
  bg('K'); pen(5, () => { r('Y', E(210, 560, 190)); for (const t of ['-20,250! 80,214 190,236 280,196 400,216 520,270! 400,292 220,280 -20,306!', '1520,250! 1430,206 1330,226 1260,190 1170,214 1120,256! 1230,280 1380,268 1520,300!', '-20,470! 90,440 200,452 330,430 420,470! 300,496 140,488 -20,520!']) r('S', B(t))
    const mount = (out, snowP, shade, c) => { r(c, P(out)); within(P(out), () => { r('E', P(shade)); r('S', B(snowP)) }); ink(P(out)) }
    // two peaks on the left and a great one on the right, each with one snow cap, a light side and a side in shadow
    at('peak', 0, 0, 1, 0, () => mount('180,1100 262,870 330,750 380,650 424,590 470,660 540,740 700,1000 760,1100', '200,500! 700,500! 560,760! 520,790 478,730 440,800 404,740 360,790 300,744!', '424,590 446,690 426,800 440,890 390,990 360,1100 800,1100 540,740', 'L'))
    mount('-140,1100 -60,820 20,700 70,620 112,560 156,640 200,700 270,840 390,1100', '-200,480! 420,480! 260,730! 206,770 168,712 120,800 86,730 40,780 -30,730!', '112,560 136,680 106,790 118,880 70,980 40,1100 420,1100 270,840', 'L')
    mount('820,1100 960,880 1030,800 1110,600 1190,440 1240,390 1290,450 1340,560 1420,640 1560,860 1560,1100', '1000,330! 1420,330! 1440,640! 1390,720 1340,640 1300,740 1250,640 1200,760 1150,660 1100,740 1000,720!', '1240,390 1246,560 1200,760 1214,850 1150,960 1110,1100 1600,1100 1600,860', 'L')
    r('G', B('700,1100! 820,890 920,902 1010,926 1100,900 1200,858 1300,900 1410,872 1540,890! 1540,1120!'));
    land('U', '-10,1010 130,950 260,1010 420,930 600,1000 900,960 1060,1010 1200,930 1360,1000 1510,940')
    // firs, no two alike: tall and thin, broad, young, one leaning
    const spruce = (x, y, h, w, n, a, c) => at('spruce', x, y, 1, a, () => { const p = [], q = [], cor = (u, v) => Object.assign([u, v], { corner: true }); each(n, i => { const t = (i + 1) / n, W = w * (.2 + .8 * t), y0 = -h + h * .92 * i / n, y1 = -h + h * .92 * t, z = i % 2 ? 5 : -4; if (!i) p.push(cor(0, -h)); p.push([W * .5, (y0 + y1) / 2 + 6], cor(W, y1 + z), [W * .66, y1 + 5], cor(W * .42, y1 - 7)); q.unshift(cor(-W * .42, y1 - 7), [-W * .66, y1 + 5], cor(-W, y1 - z), [-W * .5, (y0 + y1) / 2 + 6]) }); r(c, B([...p, ...q])); each(n - 1, i => { const t = (i + 1.6) / n, W = w * (.2 + .8 * t) * .2, v = -h + h * .92 * t; ink(O([[-W, v - 8], [0, v + 2], [W, v - 9]]), 4) }) })
    for (const q of [[1086, 1320, 200, 78, 3, 0, 'G'], [116, 1310, 360, 84, 5, 0, 'M'], [1376, 1330, 480, 96, 6, 0, 'M'], [20, 1340, 480, 124, 6, 0, 'G'], [250, 1330, 210, 92, 3, 0, 'G'], [1272, 1340, 380, 124, 5, 0, 'G'], [1478, 1360, 270, 96, 3, 0, 'G']]) spruce(...q) })
  pen(5, () => land('Y', '-10,1290 200,1262 500,1280 1000,1270 1250,1296 1510,1284'))
  // the crag: a ledge to stand on, steps below it, cracks
  const C = P('-20,1530 -20,1446 80,1424 190,1412 246,1330 290,1266 430,1250 640,1236 880,1244 1080,1234 1150,1296 1190,1352 1236,1430 1330,1442 1430,1470 1530,1478 1530,1530')
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['S'], '470,960 560,1010', '340,1300 520,1350', 4, [96, 92], { tip: .15, shaft: .5 })), 5)
  bold(() => r('B', C), 4); within(C, () => { for (const q of ['E 290,1200 1090,1200 1150,1322 1000,1376 820,1364 640,1392 470,1370 340,1386 250,1310', 'S 340,1386 470,1370 560,1382 610,1540 390,1540', 'B 560,1382 640,1392 820,1364 780,1450 800,1540 610,1540', 'S 820,1364 1000,1376 960,1462 780,1450', 'E 780,1450 960,1462 990,1540 800,1540', 'B 1000,1376 1150,1322 1190,1352 1130,1540 990,1540 960,1462', 'E 190,1400 250,1310 340,1386 290,1470 200,1500 160,1440', 'S -30,1400 160,1390 200,1500 160,1540 -30,1540', 'E 1190,1300 1250,1420 1300,1540 1130,1540 1170,1406', 'S 1236,1400 1540,1420 1540,1540 1290,1540']) r(q[0], P(q.slice(2))) }); ink(C)
  for (const [x, y] of [[60, 1330], [150, 1316], [90, 1386], [186, 1366], [1240, 1340], [1330, 1372], [1290, 1400], [1450, 1340]]) { ink(L([[x, y], [x - 8, y - 24]]), 5); ink(L([[x + 14, y], [x + 16, y - 30]]), 5); ink(L([[x + 28, y], [x + 38, y - 22]]), 5) }
  for (const t of ['456,1412 466,1444 454,1470', '700,1420 690,1450 706,1480', '1070,1390 1060,1426 1074,1456', '890,1396 896,1412 886,1430']) ink(O(t), 5)
  // a foot in three-quarter view, the toes to the right: hind toe, then the three that close over the edge, claws hooked down
  const talon = (x, y) => at('talon', x, y, 1, 0, () => {
    const toe = (t, w) => { const { p, t: d } = along(t, 1), a = Math.atan2(d[1], d[0]) * 180 / Math.PI; ink(TF(B('-6,-12! 18,-13 40,8! 14,8 -6,12!'), p[0] + d[0] * 8, p[1] + d[1] * 8, a), 3, true); r('Y', T(t, w)); const m = along(t, .62), n = [m.p[0] - m.t[1] * 6, m.p[1] + m.t[0] * 6], o = [m.p[0] + m.t[1] * 6, m.p[1] - m.t[0] * 6]; ink(L([n, o]), 4) }
    toe('-6,-14 -46,-8 -78,14', [17, 16, 14]); toe('8,-14 58,-4 98,26', [18, 17, 15]); toe('4,-10 34,22 50,60', [18, 18, 16]); toe('-6,-10 -18,28 -24,62', [18, 18, 16])
    r('Y', B('-30,-92! -28,-46 -36,-12! -22,8 0,12 22,8 38,-14! 30,-46 30,-92!')); ink(O('-10,-34 0,-30 10,-34'), 4) })
  // a thigh that narrows to the ankle and ends in a few pointed feathers around the shank
  const thigh = (l, q, x, y) => r('B', FUR(`${l} ${x - 38},${y}_! ${x - 27},${y + 26}! ${x - 16},${y + 4}! ${x},${y + 36}! ${x + 14},${y + 4}! ${x + 28},${y + 26}! ${q}`.replace(/! (?=\d+,\d+!)/g, '_! '), 50, 18, .9)), tuft = q => { const [x, y] = q.split(',').map(Number); ink(O(`${x - 20},${y - 20}! ${x - 15},${y + 4} ${x},${y + 20}! ${x + 14},${y + 2} ${x + 18},${y - 22}!`), 4) }
  bold(() => at('eagle', 0, 0, 1, 0, () => {
    talon(850, 1226); thigh('740,800! 740,960 776,1070 812,1152', '888,1152 922,1080 944,980 938,870 930,740!', 850, 1152); for (const q of ['884,960', '918,1016', '856,1030', '894,1080', '848,1108']) tuft(q); at('foot', -30, 0, 1, 0, () => talon(630, 1236))
    // feathers of the breast that hang over the joint of the far thigh
    at('joint', 0, 0, 1, 0, () => fan(['O', 'S', 'O'], '764,790 826,752 896,690', '768,984 858,952 938,874', 3, [92, 96, 96], { tip: .25, root: .5 }))
    const chest = B('680,300! 640,380 570,490 500,620 450,770 430,900 450,980! 560,1030 680,1000 780,896 880,820 940,710 950,560 920,440 890,360!'); r('S', chest); within(chest, () => plumage(['B', 'O', 'S'], 830, 470, 160, 560, 86)); ink(chest)
    thigh('500,900! 508,1000 548,1090 578,1162', '654,1162 726,1080 768,990 784,930 790,870 780,820!', 616, 1162); for (const q of ['690,960', '640,1010', '710,1030', '590,1060', '664,1074', '620,1118']) tuft(q)
    fan(['E', 'B'], '600,800 560,800 520,780', '420,1200 370,1150 350,1070', 3, 104, { tip: .5, shaft: .5 }); fan(['O', 'B'], '740,740 660,740 560,720', '570,1060 490,1050 420,970', 4, 112, { tip: .35, shaft: .5 }); fan(['S', 'E'], '790,640 700,630 590,610', '690,920 590,920 480,830', 4, 124, { tip: .2, shaft: .6 }); fan(['O'], '800,560 720,540 640,530', '770,770 670,770 560,700', 4, 112, { tip: .1 })
    r('B', E(700, 600, 9)) /* hidden under the coverts; the ids after it do not move */; at('coverts', 0, 0, 1, 0, () => fan(['B', 'S'], '822,460 730,470 640,500', '824,690 720,690 562,634', 5, 90, { tip: .1 }))
    // white head and neck in one piece, shaggy below
    r('S', FUR('930,240_! 880,196 800,184 730,206! 672,290 640,390 600,470_! 660,500 740,520 830,520 910,480 950,420! 930,390 906,362!', 54, 32, .5))
    for (const t of ['730,300 716,336 690,366', '760,360 740,400 712,430', '820,380 800,420 780,450', '870,400 862,436 846,462', '770,240 744,262 730,286', '690,410 680,440 660,466']) ink(O(t), 5)
    r('O', B('898,342! 948,335 990,334 1016,338! 994,366 948,374 904,366!')); r('Y', B('918,262! 962,254 1006,260 1038,282 1054,320 1050,372! 1038,350 1016,338 990,334 948,335 898,342! 890,318 898,284')); ink(O('940,257 952,294 944,334'), 5); ink(O('856,336 878,343 900,343'), 5); dot(968, 284, 7, 5); look(856, 286, 21, .3); ink(B('890,260! 866,238 830,236 784,268! 832,252 862,252!'), 2, true); ink(O('820,226 860,216 900,222'), 4)
  }), 5)
  // alpine grass in the cracks, a low tuft and a tall one
  bold(() => { grass(70, 1530, 260, 250, 6); grass(1400, 1530, 330, 300, 6, ['M', 'G']) }, 2)
}),
scene('woodpecker', 'Woodpecker at Work', () => {
  bg('M'); pen(5, () => { r('Y', E(420, 640, 215)); land('K', '-10,1010 200,950 520,1000 1000,940'); land('G', '-10,1150 260,1110 560,1160 1000,1120')
    for (const [x, w, f] of [[36, 44, 1230], [330, 32, 1200]]) { r('S', B(`${x - w},-20! ${x - w - 6},700 ${x - w - 10},${f - 90} ${x - w - 44},${f + 10}! ${x},${f + 24} ${x + w + 44},${f + 10}! ${x + w + 10},${f - 90} ${x + w + 6},700 ${x + w},-20!`)); each(7, i => { const y = 80 + i * 150 + x * .15, s = i % 2 ? 1 : -1; ink(B(`${x + s * (w + 2)},${y - 10}! ${x + s * w * .3},${y - 2} ${x - s * w * .2},${y + 4}! ${x + s * w * .4},${y + 14} ${x + s * (w + 3)},${y + 12}!`), 3, true) }) }
    land('Y', '-10,1236 60,1250 200,1222 340,1220 560,1262 1000,1240') })
  // the trunk, and near its edge the hole he works on
  const TR = B('1010,-20! 1024,150 1034,330 1034,470 1020,620 996,760 966,900 920,1050 894,1240 866,1390 780,1530! 1560,1530! 1560,-20!')
  bold(() => r('B', TR), 5)
  within(TR, () => { for (const q of ['1076,-20 1084,60 1094,170', '1150,-20 1156,90 1150,190', '1230,0 1224,130 1240,260', '1340,40 1330,200 1344,380', '1160,800 1150,880 1162,950', '980,1140 972,1210 950,1290', '1100,1310 1090,1380 1066,1450', '1190,1350 1184,1400 1170,1456']) ink(O(q), 5) }); ink(TR)
  // the hole he works on: a dark opening in the face of the trunk, all round it a rim of fresh pale wood in splinters
  at('pit', 1146, 412, 1, 0, () => { r('S', B('-34,-106! -8,-118 24,-114! 30,-104 52,-102! 72,-72 82,-38! 76,-24 88,-12! 88,28 74,62! 64,66 62,84! 44,106 12,118! 0,108 -18,114! -50,98 -68,66! -66,52 -80,42! -88,4 -82,-36! -70,-44 -70,-60! -56,-90'))
    r('E', B('0,-76 32,-60 48,-20 46,28 28,64 -2,78 -32,62 -46,24 -46,-24 -32,-60')); for (const q of ['6,-90 8,-102', '48,-68 57,-78', '62,10 74,12', '-4,92 -5,102', '-54,-46 -60,-50']) ink(L(q), 4) })
  // ivy climbs the far side of the trunk: old broad leaves below, young small ones above
  const ivy = (x, y, a, l, c) => { const q = l / 150, put = t => TF(t, x, y, a), side = f => `-30,${f * 50}! -2,${f * 46} 16,${f * 48}! 26,${f * 74} 54,${f * 92}! 60,${f * 62} 76,${f * 38}!`.split(' ')
    const P0 = ['0,0!', ...`-22,-22 ${side(-1).join(' ')}`.split(' '), '108,-24', '150,0!', '108,24', ...side(1).reverse(), '-22,22'].map(t => { const [u, v] = t.replace('!', '').split(',').map(Number); return Object.assign([u * q, v * q], { corner: t.endsWith('!') }) })
    r(c, put(B(P0))); for (const t of ['6,0 110,0', '8,-4 40,-62', '8,4 40,62']) ink(put(L(PP(t).map(([u, v]) => [u * q, v * q]))), 4) }
  bold(() => at('ivy', 0, 0, 1, 0, () => { r('S', T('1380,1540 1344,1400 1368,1260 1338,1110 1364,960 1340,820 1352,700', [17, 16, 16, 16, 15, 14, 13], 0, 1, false))
    for (const [u, v, x, y, a, l, c] of [[1366, 1476, 1394, 1470, 8, 140, 'G'], [1346, 1420, 1318, 1426, 164, 168, 'M'], [1352, 1350, 1382, 1344, -18, 150, 'M'], [1368, 1246, 1394, 1240, 14, 130, 'G'], [1342, 1140, 1372, 1136, -16, 146, 'M'], [1354, 1020, 1382, 1022, 20, 116, 'G'], [1360, 950, 1330, 944, 192, 132, 'M'], [1346, 850, 1374, 842, -26, 126, 'G'], [1344, 780, 1320, 772, 204, 92, 'G'], [1352, 700, 1354, 690, -84, 110, 'M']]) { ink(L([[u, v], [x, y]]), 9); ivy(x, y, a, l, c) } }), 2)
  // two brackets: fans that grow out of the bark along their upper edge, with zones of color and a shadow below
  bold(() => { for (const [x, y, k, a] of [[1228, 1092, .72, 5], [1172, 1236, .94, -4]]) at('shelf', x, y, k, a, () => { const F = q => { const z = t => t.split(' ').map(p => { const c = p.endsWith('!'), [u, v] = p.replace('!', '').split(',').map(Number); return Object.assign([u * q, -56 + (v + 56) * q], { corner: c }) }); return B(z('-88,-50! -40,-60 40,-60 88,-50! 138,-34 152,6 128,46 88,58 52,78 0,72 -52,82 -96,60 -134,44 -152,4 -136,-36')) }
    ink(TF(F(1), 5, 15, 0), 4, true); r('S', F(1)); within(F(1), () => { r('O', F(.72)); r('Y', F(.42)) }); ink(F(1)); for (const u of [-74, -28, 22, 70]) ink(L([[u, -62], [u * 1.08, -80]]), 5) }) }, 3)
  // a leg bent at the heel: the shank rises from the heel to the trunk, two toes reach up round its edge and one down, all in one outline with claws
  const grip = (x, y, k, heel) => at('grip', x, y, k, 0, () => { const toe = ['0,0 6,-50 34,-102', '2,0 44,-20 84,-52', '0,0 26,42 30,92'], all = [...toe.flatMap(t => T(t, [21, 17, 13])), ...T(heel + ' 0,0', [17, 16, 21])]
    for (const t of toe) { const { p, t: d } = along(t, 1), a = Math.atan2(d[1], d[0]) * 180 / Math.PI; ink(TF(B(d[1] < 0 ? '0,-11! 26,-8 42,20! 18,14 0,11!' : '0,-11! 18,-14 42,-20! 26,8 0,11!'), p[0] + d[0] * 6, p[1] + d[1] * 6, a), 2, true) }
    ink(all, 14); r('O', all, 0); for (const t of toe) for (const u of [.5, .74]) { const { p, t: d } = along(t, u); ink(L([[p[0] - d[1] * 9, p[1] + d[0] * 9], [p[0] + d[1] * 9, p[1] - d[0] * 9]]), 4) }; for (const u of [.4, .58, .76]) { const { p, t: d } = along(heel + ' 0,0', u); ink(L([[p[0] - d[1] * 9, p[1] + d[0] * 9], [p[0] + d[1] * 9, p[1] - d[0] * 9]]), 4) } })
  // the far leg, half behind the belly
  bold(() => { grip(1008, 1006, .84, '-170,110 -80,60') }, 4)
  // the stiff tail is pressed against the bark and carries him
  bold(() => at('tail', 0, 0, 1, 0, () => fan(['E', 'S'], '760,1080 836,1050', '900,1440 1014,1320', 4, 88, { tip: .75, shaft: .4, bend: .05 })), 5)
  bold(() => at('pecker', 112, 0, 1, 0, () => {
    r('E', B('790,366! 776,326 730,300 660,306 618,350 600,420 588,500 546,600 514,720 510,860 540,990 600,1090 650,1150! 720,1156! 790,1080 830,980 848,880 850,790 840,690 808,600 776,520 772,466 790,426!'))
    r('S', B('790,426! 772,466 776,520 808,600 840,690 850,790 848,880 830,980 790,1080 720,1156! 690,1100 680,900 650,700 670,560 700,470!'))
    // the wing lies along the back from under the mantle down
    at('peckerwing', 0, 0, 1, 0, () => { fan(['E', 'K'], '600,900 660,920', '640,1210 762,1150', 3, 88, { tip: .6, shaft: .5 }); fan(['K', 'E'], '540,820 660,830', '576,1100 736,1050', 4, 96, { tip: .35, shaft: .5 }); fan(['E', 'K'], '540,710 660,720', '530,950 696,890', 4, 104, { tip: .2, shaft: .6 }); fan(['E', 'K'], '560,660 670,680', '530,830 706,800', 4, 92, { tip: .15 }); fan(['K', 'E'], '580,580 680,600', '540,730 708,700', 4, 84, { tip: .1 }) })
    at('mantle', 0, 0, 1, 0, () => within(B('790,366! 776,326 730,300 660,306 618,350 600,420 588,500 546,600 514,720! 860,720! 860,366!'), () => r('E', B([...tipsBirdsM('530,610 570,636 620,640 660,620 720,570', 5, 26), ...hardBirdsM('716,512 800,420 800,300 500,280')]))))
    r('S', B('790,408! 740,402 690,420 650,470 600,540! 580,580 560,604! 640,600 720,560 768,520! 772,470 790,426!')); r('R', B('786,440! 750,440 700,460 668,506! 710,512 750,496 771,484!'))
    r('R', B('790,366! 776,322 730,280 650,226 560,196 440,200! 500,226 528,254! 470,262 426,300! 494,302 544,326! 516,346 502,380! 570,372 606,404! 660,352 730,346!'));  ink(O('730,318 660,270 580,244'), 5); ink(O('690,322 630,296 580,288'), 5)
    r('O', B('790,360! 880,374 1018,400! 1022,414! 890,428 790,434!')); ink(O('790,396 870,402 980,407'), 4); look(716, 388, 19, .3)
    fluff('768,606 790,650 766,934 804,966 774,1044', 16)
  }), 5)
  // the near leg, which comes out from under the feathers of the thigh
  bold(() => grip(1030, 742, .86, '-118,98 -56,56'), 4)
  at('over', 112, 0, 1, 0, () => {
    at('thigh', 0, 0, 1, 0, () => { r('Y', B('676,700! 730,674 796,694 834,750 848,816! 840,828 834,852! 814,848 796,862! 744,842 700,800!')); ink(O('748,736 786,752 808,784'), 4); ink(O('742,780 772,796 792,816'), 4) })
  })
  // chips of three shapes that fly from the hole over his head, each with a trace of its way
  for (const [x, y, a, t] of [[838, 194, 14, .96], [712, 118, 46, 1.02], [848, 62, -20, .92]]) at('chip', x, y, t, a, () => { r('S', B('-66,24! -48,-22 -6,-42 38,-38 74,-10! 48,-2 60,20! 20,12 -6,20 -28,38! -44,26')); ink(O('-46,-2 -34,-18 -18,-26'), 4); ink(O('8,-24 28,-24 44,-18'), 4) })
  for (const t of ['892,248 904,270', '914,236 924,256', '896,112 908,134']) ink(L(t), 5)
  bold(() => { stoolB(196, 1450, 340, 'R', -3); stoolB(510, 1500, 270, 'O', 6); grass(90, 1530, 200, 330, 4); grass(436, 1530, 110, 190, 3, ['M', 'G']); grass(720, 1535, 130, 130, 3) }, 2)
}),
scene('swallows', 'Swallow Nest', () => {
  // in the barn: a window on the fields, boards, beams
  each(9, i => { const J = [-60, -20, 330, 520, 680, 830, 1010, 1240, 1500, 1580]; r(i % 2 ? 'S' : 'M', Q(J[i], -10, J[i + 1] - J[i], 1530)) })
  pen(6, () => { r('B', Q(1110, 286, 330, 280)); r('E', Q(1086, 552, 378, 36)); const W = Q(1144, 318, 262, 214); r('K', W); within(W, () => { r('Y', E(1338, 450, 34)); r('M', B('1130,470! 1200,446 1290,474 1420,446! 1420,600! 1130,600!')); r('G', B('1130,506! 1240,488 1340,512 1420,490! 1420,600! 1130,600!')) }); ink(W); ink(L('1275,318 1275,532'), 14); ink(L('1144,410 1406,410'), 14) })
  // an old lantern on its hook
  bold(() => at('lamp', 203, 250, .82, 0, () => { ink(O('0,0 0,40 14,60 0,76 -14,62'), 9); ink(O('-62,152 -80,112 0,76 80,112 62,152'), 8); r('E', B('-40,132! -34,86 34,86 40,132!')); r('R', B('-74,182! -60,140 -34,126! 34,126! 60,140 74,182!')); r('Y', B('-62,182! -80,250 -58,330! 58,330! 80,250 62,182!')); r('O', B('0,216! 28,262 26,300 0,322 -26,300 -28,262')); r('R', B('-70,330! 70,330! 86,398! -86,398!')); ink(L('-40,362 40,362'), 4) }), 3)
  bold(() => { r('B', Q(-20, 120, 1540, 130)); for (const q of ['20,216 90,210 160,218', '250,206 330,214 420,206', '520,218 600,210 700,218', '800,204 880,212 980,206', '1080,216 1170,208 1270,218', '1360,208 1430,216 1500,208']) ink(O(q), 5); each(5, i => { r('E', Q(70 + i * 330, -20, 130, 180)); ink(L([[100 + i * 330, 20], [100 + i * 330, 120]]), 4) }) }, 4)
  bold(() => { r('B', Q(-20, 1190, 1540, 124)); for (const q of ['20,1230 90,1238 170,1230', '60,1278 130,1270 190,1280', '590,1240 680,1232 780,1242', '680,1280 790,1288 900,1278', '900,1230 990,1240 1090,1232', '1040,1282 1120,1274 1210,1284', '1230,1238 1330,1230 1440,1240', '1320,1282 1400,1274 1470,1282']) ink(O(q), 5) }, 4)
  // the young look out over the rim, begging
  // each in profile: a round head thrown back, the two halves of the beak wide apart, the eye behind the corner of the mouth
  const chick = (x, y, k, a) => bold(() => at('chick', x, y, k, 0, () => {
    r('U', B('-66,-10 -60,-56 -14,-84 40,-78 78,-38 82,16 90,70 96,132! -84,132! -84,90 -66,44'))
    r('S', B('-66,44! -30,58 2,90 8,132! -84,132! -84,90'))
    at('gape', 0, -6, 1, a, () => {
      r('R', B('-26,-2! -90,-50 -150,-74! -100,-20 -122,58! -74,34'))
      r('Y', B('-34,-70! -96,-98 -172,-84! -104,-50 -22,0!')); r('Y', B('-22,0! -78,38 -140,68! -94,90 -36,72!')); look(24, -22, 15, .3); ink(O('-118,-80 -102,-78 -88,-72'), 4) })
    for (const t of ['0,-88 6,-108 0,-124', '26,-86 40,-104 40,-120', '50,-74 68,-88 72,-104']) ink(O(t), 5)
    for (const t of ['36,70 48,80 62,76', '30,112 42,122 56,118']) ink(O(t), 4) }), 4)
  chick(1224, 782, .98, 30); chick(962, 778, .98, 46)
  // pellets of mud, laid row on row; straws stick out
  const N = B('536,884! 740,912 920,918 1120,912 1304,890! 1310,930 1304,978! 1310,1004 1296,1038! 1280,1046 1284,1064 1266,1094! 1226,1100 1228,1120 1210,1150! 1198,1156 1200,1176 1196,1190! 676,1190! 676,1172 650,1156! 630,1136 624,1096! 612,1080 610,1054 574,1038! 558,1014 560,986! 542,964 538,930!')
  bold(() => r('B', N), 5)
  // rows of mud pellets like scales, each row lying on the one below it, so that nothing is left between them
  within(N, () => { for (let j = 4; j >= 0; j--) each(8, i => { const x = 556 + i * 112 + (j === 4 ? 30 : j % 2 ? 56 : 0), y = 938 + j * 57; at('mud', x, y, 1, 0, () => { r((i + j) % 2 ? 'B' : 'O', B('-58,-40! 58,-40! 62,4 44,38 0,48 -44,38 -62,4')); if ((i * 3 + j) % 4 === 0) ink(O('-24,22 0,28 22,20'), 4) }) }) }); ink(N)
  for (const t of ['506,916 480,930 456,952', '1326,880 1366,866 1396,868', '1322,906 1362,914 1390,932']) ink(O(t), 8)
  bold(() => r('Y', B('496,910! 500,862 560,844 640,868! 690,858 750,866 780,882! 830,872 890,876 920,892! 980,874 1040,876 1070,886! 1120,866 1170,866 1200,874! 1236,846 1300,842 1330,866! 1340,900 1310,924 1270,922! 1230,950 1170,952 1140,936! 1090,964 1030,964 990,950! 940,970 880,966 850,950! 800,964 740,960 710,938! 660,962 570,962 516,944!')), 3)
  for (const t of ['870,906 920,916 980,908', '1030,920 1080,914 1120,922', '1160,900 1210,908 1250,898', '1200,928 1230,926 1250,918', '900,934 930,940 960,934']) ink(O(t), 4)
  // the parent on the rim, slim and leaning forward: a flat head, a tiny dark beak with a wide gape, the long wing crossing the forked tail
  bold(() => at('streamer', 0, 0, 1, 0, () => {
    r('U', B('440,770! 380,900 310,1060 240,1230 170,1430! 270,1300 350,1170 420,1030! 420,1160 400,1310 360,1466! 450,1330 510,1170 540,1020 560,860!')); ink(O('366,1010 310,1140 250,1280'), 4); ink(O('480,1040 460,1170 412,1310'), 4)
  }), 5)
  // slim feet: three thin toes each, closed over the front of the rim with their claws below it
  const grasp = (x, y, a) => at('grasp', x, y, 1, a, () => { const toe = ['0,0 -32,10 -46,46', '0,0 32,10 46,46', '0,0 1,26 1,58'], all = [...T('0,-60 0,-20 0,0', [13, 13, 17]), ...toe.flatMap(t => T(t, [15, 13, 11]))]
    for (const t of toe) { const { p } = along(t, 1); ink(B([[p[0] - 8, p[1] + 4], [p[0] - 7, p[1] + 16], [p[0] - Math.sign(p[0] - 1) * 5, p[1] + 30], [p[0] + 7, p[1] + 16], [p[0] + 8, p[1] + 4]].map((q, i) => Object.assign(q, { corner: i !== 1 && i !== 3 }))), 2, true) }
    ink(all, 12); r('E', all, 0); for (const t of toe) { const { p, t: d } = along(t, .7); ink(L([[p[0] - d[1] * 7, p[1] + d[0] * 7], [p[0] + d[1] * 7, p[1] - d[0] * 7]]), 4) } })
  grasp(630, 924, 4); grasp(742, 902, -4)
  bold(() => at('swallow', 0, 0, 1, 0, () => {
    r('E', B('836,372! 872,374 914,400! 880,420 834,430!'));
    const b = B('862,384! 838,342 792,318 732,318 672,346 626,402 590,480 540,580 484,680 430,790 410,880! 470,914 540,920! 610,922 690,896 760,838 816,760 846,670 852,580 838,500 846,446!'); r('S', b)
    at('back', 0, 0, 1, 0, () => within(b, () => r('U', P('880,384 800,410 760,440 720,500 700,560 600,760 480,960 300,960 300,200 900,200'))))
    at('bib', 0, 0, 1, 0, () => within(b, () => { r('R', B('900,360! 850,388 810,400 770,420 752,470 780,510 900,520!')); r('E', B('752,466! 726,500 712,552 760,586 820,580 900,548! 900,512! 790,510!')) })); ink(b)
    at('swallowwing', 0, 0, 1, 0, () => {
      fan(['E', 'U'], '500,700 600,800', '196,1236 400,1060', 4, 82, { tip: .9, shaft: .5, bend: .03, rev: true })
      fan(['U', 'E'], '520,640 660,720', '350,930 560,900', 4, 92, { tip: .4, shaft: .55 })
      fan(['M', 'U'], '582,590 690,640', '432,780 640,800', 4, 90, { tip: .15 }); fan(['U', 'M'], '636,510 716,560', '520,656 700,700', 4, 78, { tip: .1 }) })
    at('mantle', 0, 0, 1, 0, () => within(b, () => r('U', B([...tipsBirdsM('520,566 580,584 640,592 690,574 724,520 752,460', 6, 26), ...hardBirdsM('768,436 804,418 850,408 890,402 890,200 500,200')]))))
    at('beak', 0, 0, 1, 0, () => r('E', B('834,372! 876,374 924,404! 880,420 830,424! 818,398'))); ink(O('822,401 802,404 782,414'), 6); ink(O('840,400 864,402 886,401'), 4); look(790, 372, 19, .3); ink(O('700,372 670,402 650,440'), 4); ink(O('734,352 716,362 706,372'), 4)
    fluff('790,640 756,690 804,716 760,780 690,866', 17)
  }), 5)
}),
scene('cardinals', 'Cardinals and Holly', () => {
  bg('U'); pen(5, () => { r('Y', E(750, 540, 330)); land('L', '-10,900 250,830 500,890 800,820 1100,890 1510,810')
    each(3, i => at('snowfir', [40, 716, 1496][i], [1050, 976, 1060][i], [1.5, .72, 1.2][i], 0, () => each(3, j => { const w = 120 - j * 28, y = -30 - j * 74; r('G', B(`0,${y - 110}! ${w * .5},${y - 46} ${w},${y}! 0,${y + 16} ${-w},${y}! ${-w * .5},${y - 46}`)); if (j) r('M', B(`0,${y - 112}! ${w * .42},${y - 56} ${w * .74},${y - 26}! ${w * .4},${y - 44} ${w * .2},${y - 14} 0,${y - 40} ${-w * .2},${y - 14} ${-w * .4},${y - 44} ${-w * .74},${y - 26}! ${-w * .42},${y - 56}`)) })))
    land('S', '-10,1040 300,990 700,1050 1100,1000 1510,1050'); each(5, i => at('flake', [110, 640, 210, 830, 1110][i], [170, 60, 440, 330, 90][i], [1, .85, .7, .7, .8][i], i * 11, () => each(3, j => at('arm', 0, 0, 1, j * 60, () => { ink(L('0,-46 0,46'), 5); ink(L('-14,-42 0,-28 14,-42'), 4); ink(L('-14,42 0,28 14,42'), 4) })))) })
  // the valley below the branch: a frozen brook that winds to the front between banks of snow, firs beside it
  pen(5, () => { at('valley', 0, 0, 1, 0, () => { r('M', B('-10,1250! 200,1216 420,1210 640,1180 900,1196 1200,1170 1510,1200! 1510,1510! -10,1510!')); r('U', B('980,1100! 910,1190 790,1236 750,1290 830,1340 890,1392 840,1450 750,1510! 1040,1510! 1080,1430 1050,1360 950,1310 900,1270 960,1226 1060,1180 1090,1100!')); ink(O('860,1310 910,1330 950,1360'), 4); ink(O('920,1450 960,1440 1000,1410'), 4); r('B', B('1206,1380! 1204,1440 1196,1472! 1250,1472! 1240,1440 1238,1380!')); for (const q of ['300,1400 350,1384 400,1392', '380,1450 430,1438 480,1448', '1120,1230 1150,1222 1180,1228', '1340,1440 1390,1424 1440,1434']) ink(O(q), 4) })
    for (const [x, y, k] of [[1222, 1430, .96]]) at('valleyfir', x, y, k, 0, () => each(3, j => { const w = 120 - j * 28, y = -30 - j * 74; r('G', B(`0,${y - 110}! ${w * .5},${y - 46} ${w},${y}! 0,${y + 16} ${-w},${y}! ${-w * .5},${y - 46}`)); if (j) r('S', B(`0,${y - 112}! ${w * .42},${y - 56} ${w * .74},${y - 26}! ${w * .4},${y - 44} ${w * .2},${y - 14} 0,${y - 40} ${-w * .2},${y - 14} ${-w * .4},${y - 44} ${-w * .74},${y - 26}! ${-w * .42},${y - 56}`)) })) })
  const holly = (x, y, a, l, c = 'G') => at('holly', x, y, l / 100, a, () => { r(c, B('0,0! 12,-16 14,-34! 30,-22 42,-24 50,-40! 60,-24 72,-22 84,-32! 86,-16 92,-6 108,0! 92,6 86,16 84,32! 72,22 60,24 50,40! 42,24 30,22 14,34! 12,16')); ink(L('0,0 80,0'), 5); for (const s of [-1, 1]) { ink(L([[28, 0], [38, s * 11]]), 4); ink(L([[54, 0], [64, s * 10]]), 4) } })
 pen(6, () => { ink(O('1540,4 1480,58 1404,82'), 13); holly(1404, 84, 176, 160, 'M'); holly(1414, 84, 62, 150) }); bold(() => { for (const [x, y] of [[1446, 74], [1396, 116]]) r('R', E(x, y, 32)) }, 1); dot(1452, 88, 5); dot(1402, 130, 5)
  bold(() => { ink(O('640,1150 612,1205 624,1270'), 11); r('B', T('-40,1190 360,1150 760,1110 1130,1070 1540,1080', [62, 64, 64, 60, 50], 0, 1, false)); for (const q of ['34,1160 66,1154 96,1154', '24,1206 60,1206 92,1200', '660,1112 720,1102 790,1100', '690,1150 760,1146 850,1132', '830,1076 890,1074 950,1064', '900,1120 950,1112 990,1110', '640,1162 610,1168 590,1168', '1446,1062 1470,1060 1484,1062', '1440,1102 1460,1100 1480,1102']) ink(O(q), 4); r('M', B('668,1066! 696,1026 756,1004 830,1008 890,994 938,1026! 926,1056 894,1058 866,1044 838,1072 796,1092 764,1072 732,1066 706,1088 678,1090')); at('drift', 0, 0, 1, 0, () => { r('M', B('-20,1084! 40,1076 100,1090 128,1116! 116,1144 82,1142 56,1128 24,1160 -20,1162!')); r('M', B('1436,1030! 1466,998 1530,990! 1530,1062! 1502,1078 1476,1052 1450,1058')) }); }, 4)
  // both sit fluffed over the branch, only the tips of their toes in sight; the tails hang straight down behind it
  bold(() => { fan(['R', 'O'], '262,920 350,960', '150,1366 268,1400', 3, 78, { tip: .1, shaft: .55, root: .46 }); fan(['O', 'S'], '1300,880 1320,850', '1440,1330 1550,1240', 3, 82, { tip: .1, shaft: .55, root: .24, rev: true }) }, 5)
  bold(() => { talonBirdsC(428, 1106, .78, -4); talonBirdsC(580, 1080, .78, -5); talonBirdsC(1024, 1038, .78, -2); talonBirdsC(1160, 1042, .78, -2) }, 2)
  bold(() => at('he', 0, 10, 1, 0, () => {
    r('R', B('574,520! 620,512 654,488 676,462! 640,456 600,452 570,446!')); r('R', B('568,388! 612,394 662,420 700,460! 650,470 606,466 566,452!'))
    const HE = B('586,384! 572,322 520,250 430,184 318,128! 352,196 382,246 396,292! 356,330 344,392 338,440! 296,494 246,600 214,740 212,880 236,990! 290,1034 336,1026! 390,1086 460,1070! 520,1084 590,1046! 650,980 690,860 706,740 690,640 652,574 600,530!'); r('R', HE)
    // breast and belly, lighter than the crest and the back
    at('breast', 0, 0, 1, 0, () => within(HE, () => r('O', B('548,520! 506,590 470,700 450,860 420,980 400,1130! 800,1130! 800,480!')))); ink(HE)
    // the wing comes out from under the ruff of the neck: three rows of coverts, then the long feathers, all along the back
    at('hewing', 0, 0, 1, 0, () => { fan(['R', 'O'], '300,760 440,850', '226,1080 372,1050', 3, 92, { tip: .55, shaft: .45 }); fan(['O', 'R'], '276,690 470,740', '228,960 444,990', 4, 92, { tip: .4, shaft: .6 }); fan(['R', 'B'], '284,620 500,660', '228,830 486,868', 4, 92, { tip: .15 }); fan(['B', 'R'], '300,540 520,570', '240,722 524,756', 5, 82, { tip: .1 }) })
    at('hood', 0, 0, 1, 0, () => within(HE, () => r('R', B([...tipsBirdsM('236,560 300,612 380,640 460,628 530,590 580,520', 7, 32), ...hardBirdsM('720,540 720,0 180,0 180,480')]))))
    ink(O('530,310 470,244 404,198'), 5); ink(O('490,322 446,272 412,240'), 5)
    at('mask', 0, 0, 1, 0, () => r('B', B('584,380! 562,388 550,400! 556,416 540,432! 550,450 532,472! 546,490 534,516! 552,530 550,570! 580,564 604,535! 600,456 588,400!'))); look(500, 414, 21, .3); ink(O('568,420 562,434 564,446'), 4); ink(O('566,478 564,494 572,508'), 4)
    fluff('600,640 650,720 596,790 650,850 566,900 610,960 520,1000', 21)
  }), 5)
  // she leans towards him with her crest laid back
  bold(() => swingBirdsM('she', 1100, 1000, -15, 40, -48, () => {
    r('R', B('964,662! 920,650 888,626 868,598! 904,594 940,592 970,588!')); r('R', B('972,530! 928,532 878,558 842,596! 890,608 934,606 974,594!'))
    const SHE = B('954,526! 966,470 1004,424 1070,392 1160,384 1274,408! 1222,434 1184,464! 1196,500 1200,540 1204,580! 1240,624 1274,680 1302,740 1318,860 1300,960! 1262,1040 1216,1058! 1166,1088 1108,1074! 1040,1086 974,1036! 916,950 872,850 860,740 886,690 940,660!'); r('O', SHE)
    at('breast', 0, 0, 1, 0, () => within(SHE, () => r('S', B('960,640! 1000,650 1044,690 1070,800 1100,940 1150,1130! 780,1130! 780,600!')))); ink(SHE)
    at('shewing', 0, 0, 1, 0, () => { fan(['O', 'S'], '1110,850 1240,790', '1180,1066 1330,1066', 3, 88, { tip: .55, shaft: .45 }); fan(['B', 'O'], '1080,760 1262,700', '1100,990 1316,950', 4, 88, { tip: .4, shaft: .6 }); fan(['O', 'S'], '1048,690 1226,650', '1060,880 1290,836', 4, 88, { tip: .15 }); fan(['B', 'O'], '1030,620 1176,600', '1022,786 1244,736', 5, 72, { tip: .1 }) })
    at('hood', 0, 0, 1, 0, () => within(SHE, () => r('O', B([...tipsBirdsM('960,650 1010,690 1080,706 1150,686 1210,640 1262,590', 7, 30), ...hardBirdsM('1340,560 1340,200 860,200 860,650')]))))
    ink(O('1040,452 1110,426 1180,420'), 5); ink(O('1070,486 1120,462 1160,456'), 5)
    at('mask', 0, 0, 1, 0, () => r('B', B('954,514! 980,526 992,540! 986,558 1002,574! 992,592 1010,614! 996,632 1008,658! 990,670 990,696! 962,690 932,668! 944,600 952,546!'))); look(1042, 552, 20, -.3); ink(O('974,562 980,576 978,588'), 4); ink(O('976,620 978,636 970,650'), 4)
    fluff('950,760 910,810 960,860 930,920 990,960 1020,1010', 20)
  }), 5)
  bold(() => { holly(624, 1272, 166, 180); holly(624, 1272, 74, 190) }, 2)
  bold(() => { for (const [x, y] of [[590, 1268], [654, 1276], [620, 1318]]) r('R', E(x, y, 36)) }, 1); for (const [x, y] of [[590, 1268], [654, 1276], [620, 1318]]) dot(x + 6, y + 16, 5)
}),
scene('bluejay', 'Blue Jay and Oak', () => {
  bg('M'); pen(5, () => { r('Y', E(1130, 420, 300)); ink(O('1540,-30 1400,90 1250,130'), 12); ink(O('-30,130 80,170 170,260'), 11); oak(1250, 130, 170, 270, 'O'); oak(1400, 90, 78, 280, 'R'); oak(160, 250, 50, 280, 'O'); oak(70, 166, 100, 250, 'R') })
  // behind the back another twig of the oak, its leaves turned every way, one acorn hanging free
  at('twig', 0, 0, 1, 0, () => { ink(O('-30,540 80,580 190,650 290,730'), 12); ink(O('176,642 208,680 216,730'), 9); pen(5, () => { oak(56, 574, 82, 236, 'O'); oak(186, 648, -16, 250, 'R'); oak(290, 730, 56, 168, 'O') }); acorn(214, 836, .96, 2, 'twigacorn') })
  bold(() => at('tail', 0, 0, 1, 0, () => { fan(['K', 'U', 'K'], '560,960 600,990 640,1010', '180,1310 280,1400 400,1430', 4, [104, 100], { tip: .15, bar: 5 }) }), 5)
  ink(O('1040,1120 1036,1166 1027,1212'), 12); ink(O('1040,1120 1062,1170 1074,1232'), 12); ink(O('1260,1100 1290,1180 1340,1240'), 13); ink(O('80,1160 110,1200 100,1260'), 12); ink(O('774,1130 764,1160 770,1190'), 12)
  bold(() => { r('B', T('-40,1150 380,1110 800,1090 1150,1130 1540,1010', [66, 70, 66, 62, 56], 0, 1, false)); for (const q of ['30,1116 110,1106 200,1106', '60,1170 130,1164 190,1154', '250,1150 300,1146 350,1146', '920,1066 980,1078 1040,1092', '900,1120 970,1134 1040,1146', '1110,1112 1190,1110 1260,1088', '1190,1160 1270,1142 1350,1106', '1340,1048 1400,1026 1460,1002']) ink(O(q), 5) }, 4)
  bold(() => { oak(770, 1180, 94, 285, 'O'); oak(1330, 1230, 50, 270, 'R'); oak(100, 1240, 92, 225, 'R'); acorn(1006, 1330, 1.05, 10); acorn(1096, 1350, 1.05, -10) }, 2)
  bold(() => { talonBirdsC(648, 1070, .8, 2, 'E'); talonBirdsC(804, 1062, .8, -2, 'E') }, 2)
  bold(() => at('jay', 0, 0, 1, 0, () => {
    r('U', B('1012,360! 990,296 930,240 850,200 740,170 610,160! 670,196 710,226 650,226! 712,262 744,296 700,300! 740,340 746,400 710,480 630,590 560,710 510,830 500,930! 560,960 700,900 820,700 860,500 900,400'));     r('S', B('1010,440! 1024,560 1018,680 990,800 944,910 884,998 806,1052! 756,1036 696,1058! 636,1042 570,996 540,930! 640,800 760,640 820,560'))
    // the wing flows out of the back: small coverts under the mantle, then row upon row of longer, barred feathers
    at('jaywing', 0, 0, 1, 0, () => {
      barfanBirdsN(['U', 'K'], '740,760 660,780 600,760', '500,1130 430,1120 380,1060', 3, 112, .5, [.83])
      barfanBirdsN(['K', 'U'], '830,730 740,750 636,724', '640,1050 560,1060 456,970', 4, 110, .3, [.76, .88], 1); barfanBirdsN(['U', 'K'], '850,690 760,680 660,660', '780,920 670,920 536,844', 4, 112, .1, [.74, .88])
      fan(['K', 'E'], '860,620 790,610 690,580', '842,800 740,790 594,724', 5, 90, { tip: .1 }); fan(['U', 'K'], '862,560 800,540 742,512', '874,696 780,690 652,620', 5, 80, { tip: .1 }) })
    at('mantle', 0, 0, 1, 0, () => within(B('1012,360! 990,296 930,240 850,200 740,170 610,160! 670,196 710,226 650,226! 712,262 744,296 700,300! 740,340 746,400 710,480 630,590 560,710 510,830 500,930! 900,930! 1024,600!'), () => r('U', B([...tipsBirdsM('640,520 700,548 760,580 820,600 880,596', 5, 28), ...hardBirdsM('940,560 1040,360 1040,100 560,100 560,480')]))))
    ink(O('910,250 830,216 750,200'), 5); ink(O('900,290 830,262 766,250'), 5); ink(O('850,310 810,302 776,300'), 5)
    r('S', B('1012,360! 950,320 880,326 830,376 820,450 850,530 920,570 1022,540! 1018,480 1010,440!')); r('E', B('880,322! 806,346 772,440 796,548 880,616 1018,598! 1024,540! 920,570 850,530 820,450 830,376!')); ink(O('972,386 956,378 938,380'), 7); look(906, 388, 24, .3)
    r('E', B('1012,362! 1086,366 1176,418! 1090,424 972,412! 984,384!')); r('E', B('972,412! 1090,424 1142,434! 1084,458 1012,462! 984,444!'))
    fluff('956,650 924,716 962,760 906,810 924,876 826,980', 20)
  }), 5)
}),
scene('ostrich', 'Ostrich Trio', () => {
  bg('K'); pen(5, () => { r('Y', E(1050, 316, 196)); land('L', '-10,760 260,700 520,740 900,690 1200,740 1510,690'); land('O', '-10,840 400,800 900,840 1510,800') })
  // the plain between the necks: umbrella acacias and dry tufts
  pen(5, () => { for (const [x, y, k, f] of [[530, 896, 1.1, 1], [930, 856, .78, -1], [66, 880, .92, 1]]) at('acacia', x, y, [k * f, k], 0, () => { r('B', B('-28,0! -18,-40 -14,-96! -48,-140! -26,-152! 4,-116! 36,-154! 60,-140! 24,-92! 20,-40 30,0!')); r('G', B('-128,-128! -120,-166 -70,-176 -50,-206 0,-218 46,-204 66,-178 116,-168 128,-128! 60,-116 0,-124 -60,-114')); for (const t of ['-70,-150 -50,-160 -30,-148', '10,-180 30,-190 50,-178', '56,-146 74,-154 92,-144']) ink(O(t), 4) })
    for (const [x, y] of [[460, 950], [90, 960], [150, 1060], [1380, 930], [1440, 1050]]) for (const [u, v] of [[-14, -22], [0, -32], [14, -20]]) ink(L([[x + u * .3, y], [x + u, y + v]]), 5) })
  // a termite hill and high dry grass on the plain
  pen(5, () => { at('termites', 940, 1124, 1, 0, () => { r('S', B('-84,20! -70,-50 -58,-104! -40,-120 -34,-164! -16,-190 6,-178 14,-140! 34,-134 44,-96! 62,-40 80,20!')); ink(O('-30,-96 -38,-50 -34,-14'), 4); ink(O('2,-130 6,-86 0,-40'), 4); ink(O('34,-76 42,-40 40,-10'), 4) }) })
  tuftBirdsK('drygrass', 560, 1160, 84, 190, 5, ['S', 'Y']); tuftBirdsK('drygrassB', 1486, 1530, 60, 430, 5, ['Y', 'S'])
  // the skull, flat on top, whose outline runs on into the neck; the birds at the sides look to the left (f 1) or right (-1)
  const SKULL = '-72,-32! -46,-70 10,-98 70,-90 108,-54 120,4', JAW = '40,112 14,76 -30,58 -72,44!'
  const rings = (way, w, n) => each(n, i => { const u = .1 + i * .78 / (n - 1), { p, t } = along(way, u), h = mix(w, u) * .62; ink(O([[p[0] - t[1] * h * -.5, p[1] - t[0] * h * .5], [p[0] + t[0] * 9, p[1] + t[1] * 9], [p[0] - t[1] * h * .5, p[1] + t[0] * h * .5]]), 4) })
  const neck = (name, x, y, k, f, a, back, front) => at(name, 0, 0, 1, 0, () => r('P', B(`${setBirdsA(SKULL, x, y, k, f, a)} ${back} ${front} ${setBirdsA(JAW, x, y, k, f, a)}`)))
  const tuft = name => at(name, 0, 0, 1, 0, () => { for (const [u, v, a, l] of [[30, -82, -84, 74], [64, -78, -56, 78], [94, -54, -28, 72]]) r(u === 64 ? 'S' : 'E', FE(u, v, a, l, 34, .7, .08, .4)) })
  // long flat beak that grows out of the face, the gape reaching under the eye, a big eye with a lid and lashes
  const face = (name, open) => { at(name + 'jaw', -40, 34, 1, open, () => r('O', B('4,-10! -60,-4 -120,0 -166,8! -176,18 -160,24! -110,30 -60,26 -30,14!'))); at(name + 'face', 0, 0, 1, 0, () => {
    r('O', B('-72,-32! -130,-28 -190,-8 -222,20! -230,38 -214,44! -150,32 -100,30 -44,34! -58,2')); r('S', E(28, -14, 45)); r('L', B('-20,-28! -28,-44 -28,-56! -12,-68 10,-74! 36,-73 64,-58 84,-26! 46,-42 10,-40')) }); ink(O('-44,34 -34,37 -24,35'), 5); dot(-134, 2, 9, 5, -14); look(20, -6, 25, -.3); for (const t of ['-22,-31 -34,-25 -46,-27', '-28,-48 -40,-46 -49,-52']) ink(O(t), 6) }
  const body = (name, c, t) => at(name, 0, 0, 1, 0, () => r(c, FUR(t, 58, 16, .7)))
  // a wing folded against the body: broad soft plumes that spring from the shoulder, overlap and end in a frayed edge, the short ones on
  // the long ones; each is [tip x, tip y, width, bend]
  const plume = (c, x, y, u, v, w, bend, rib, side) => {
    const [a, b] = [u - x, v - y], l = Math.hypot(a, b), m = [x + a / 2 - b * bend, y + b / 2 + a * bend]
    const q = (t, h, k) => { const s = 1 - t, dx = 2 * s * (m[0] - x) + 2 * t * (u - m[0]), dy = 2 * s * (m[1] - y) + 2 * t * (v - m[1]), n = Math.hypot(dx, dy); return Object.assign([s * s * x + 2 * s * t * m[0] + t * t * u - dy / n * h * w / 2, s * s * y + 2 * s * t * m[1] + t * t * v + dx / n * h * w / 2], { corner: !!k }) }
    r(c, B([q(0, -.24, 1), q(.2, -.62), q(.45, -.94), q(.7, -1), q(.88, -.86), q(1 - 4 / l, -.6), q(1 - 20 / l, -.3, 1), q(1 + 2 / l, -.14), q(1 + 2 / l, .14), q(1 - 20 / l, .3, 1), q(1 - 4 / l, .6), q(.88, .86), q(.7, 1), q(.45, .94), q(.2, .62), q(0, .24, 1)]))
    ink(O(rib.map(t => q(t, side))), 5) }
  const wing = (name, x, y, long, top, c, c2) => at(name, 0, 0, 1, 0, () => { for (const [l, col, rib] of [[long, c, [.72, .79, .86]], [top, c2, [.46, .6, .74]]]) l.forEach(([u, v, w, b], i) => plume(col, x, y, u, v, w, b, rib, i < l.length - 1 ? Math.sign(b) * .42 : 0)) }) // the midrib lies on the part that shows
  // left: looks out over the plain
  bold(() => { at('lefttuft', 300, 480, 1.05, 4, () => tuft('ltuft')); neck('lneck', 300, 480, 1.05, 1, 4, '426,560 420,640 404,740 366,850 346,960 352,1080 376,1200!', '196,1200! 208,1060 232,940 270,850 316,750 340,670'); rings('384,600 366,740 312,870 282,980 284,1130', [66, 84, 92, 110, 140], 6)
    body('lbody', 'E', '200,1130! 280,1160 366,1126! 450,1140 540,1190 620,1280 660,1420 660,1560_! 120,1560! 116,1430 124,1300 150,1200'); wing('lwing', 292, 1186, [[96, 1326, 108, .16], [100, 1424, 110, .14], [172, 1474, 112, .1], [262, 1476, 116, .04]], [[152, 1290, 100, .14], [170, 1364, 104, .1], [252, 1382, 108, .04]], 'S', 'B')
    within(FUR('200,1130! 280,1160 366,1126! 450,1140 540,1190 620,1280 660,1420 660,1560_! 120,1560! 116,1430 124,1300 150,1200', 58, 16, .7), () => at('lruff', 0, 0, 1, 0, () => r('E', B([...tipsBirdsM('134,1264 212,1240 320,1236 440,1244 600,1260', 8, 30), ...hardBirdsM('700,1260 700,1000 60,1000')]))))
    at('lhead', 300, 480, 1.05, 4, () => face('l', 0)) }, 5)
  // right: bends down and calls
  bold(() => { at('righttuft', 1130, 590, [-1.02, 1.02], -6, () => tuft('rtuft')); neck('rneck', 1130, 590, 1.02, -1, 6, '1006,680 1016,760 1052,840 1110,920 1144,1010 1144,1100 1130,1200!', '1310,1200! 1296,1080 1262,980 1196,890 1126,820 1098,760'); rings('1050,720 1076,810 1160,900 1206,1000 1220,1130', [70, 80, 96, 116, 140], 6)
    body('rbody', 'E', '1300,1130! 1370,1200 1390,1300 1394,1430 1390,1560_! 850,1560! 850,1420 890,1280 970,1190 1060,1140 1142,1126! 1220,1160'); wing('rwing', 1208, 1192, [[1404, 1332, 108, -.16], [1400, 1428, 110, -.14], [1328, 1476, 112, -.1], [1238, 1478, 116, -.04]], [[1348, 1296, 100, -.14], [1330, 1370, 104, -.1], [1248, 1388, 108, -.04]], 'S', 'B')
    within(FUR('1300,1130! 1370,1200 1390,1300 1394,1430 1390,1560_! 850,1560! 850,1420 890,1280 970,1190 1060,1140 1142,1126! 1220,1160', 58, 16, .7), () => at('rruff', 0, 0, 1, 0, () => r('E', B([...tipsBirdsM('900,1260 1060,1244 1180,1236 1296,1238 1420,1282', 8, 30), ...hardBirdsM('1450,1000 800,1000 800,1260')]))))
    at('rhead', 1130, 590, [-1.02, 1.02], -6, () => face('r', -16)) }, 5)
  bold(() => at('mid', 0, 0, 1, 0, () => {
    const MB = B('640,1112! 750,1160 860,1112! 970,1136 1070,1196 1122,1290 1144,1420 1150,1560! 350,1560! 356,1420 378,1290 430,1196 530,1136'); at('mbreast', 0, 0, 1, 0, () => r('B', MB))
    wing('mwing', 500, 1226, [[296, 1352, 120, .16], [304, 1440, 124, .15], [388, 1478, 124, .1], [486, 1482, 124, .05]], [[366, 1318, 108, .14], [392, 1370, 116, .11], [486, 1392, 116, .05]], 'S', 'L')
    wing('nwing', 1000, 1226, [[1204, 1352, 120, -.16], [1196, 1440, 124, -.15], [1112, 1478, 124, -.1], [1014, 1482, 124, -.05]], [[1134, 1318, 108, -.14], [1108, 1370, 116, -.11], [1014, 1392, 116, -.05]], 'S', 'L')
    // the breast between the wings: loose pointed plumes that fan out from the foot of the neck, the short ones over the long ones
    at('breastplume', 0, 0, 1, 0, () => { const o = { tip: .8, root: .4, shaft: .55 }
      fan(['B', 'E'], '600,1260 750,1300 900,1260', '500,1560 620,1600 750,1612 880,1600 1000,1560', 5, 128, o)
      fan(['E', 'B'], '590,1220 750,1260 910,1220', '476,1470 610,1500 750,1508 890,1500 1024,1470', 6, 118, o)
      fan(['E', 'B'], '620,1150 750,1190 880,1150', '440,1330 590,1390 750,1408 910,1390 1060,1330', 7, 120, o)
      fan(['B', 'E'], '690,1084 750,1110 810,1084', '410,1224 560,1288 750,1312 940,1288 1090,1224', 7, 124, { ...o, shaft: .62 }) })
    const way = '750,420 770,640 730,860 750,1200', w = [58, 60, 66, 100]; at('mneck', 0, 0, 1, 0, () => r('P', B('692,400! 709,640 668,860 654,1040 636,1146! 684,1184 750,1198 816,1184 864,1146! 842,1040 796,860 830,640 808,400!'))); rings('752,540 770,650 730,860 748,1140', [116, 120, 130, 180], 8)
    // the head from the front: flat crown, the eyes out at the sides, a short flat beak that narrows to its tip
    at('front', 750, 330, 1.2, 0, () => { each(5, i => { const u = i - 2; r(i % 2 ? 'S' : 'E', FE(u * 15, -124, -90 + u * 24, 104 - Math.abs(u) * 12, 34, .8, u * .06, .4)) }); r('P', B('0,-138 -56,-128 -100,-94 -116,-44 -106,4 -90,46 -56,86 -30,118 0,128 30,118 56,86 90,46 106,4 116,-44 100,-94 56,-128'))
      r('O', B('-82,42! -68,86 -36,132 0,148 36,132 68,86 82,42! 30,90 0,100 -30,90')); r('O', B('0,-20! 34,-8 64,14 82,42! 60,74 30,102 0,110 -30,102 -60,74 -82,42! -64,14 -34,-8')); pairInk(E(19, 40, 9, 5, 60), 2, true); ink(O('0,4 0,18'), 4)
      for (const f of [-1, 1]) { const e = E(f * 92, -44, 46); r('S', e); look(f * 95, -32, 23); within(e, () => r('L', B([[f * 30, -44], [f * 70, -58], [f * 110, -56], [f * 160, -34], [f * 160, -120], [f * 30, -120]].map(q => Object.assign(q, { corner: Math.abs(q[0]) < 31 || Math.abs(q[0]) > 159 }))))); ink(e); for (const [a, l] of [[-64, 24], [-42, 28], [-20, 24]]) { const g = f > 0 ? a : 180 - a; ink(L([pol(f * 92, -44, 46, g), pol(f * 92, -44, 46 + l, g - f * 10)]), 6) } } })
  }), 5)
}),
scene('stork', 'Storks on the Chimney', () => {
  bg('K'); pen(5, () => { r('Y', E(1160, 400, 235)); land('M', '-10,1130 260,1060 560,1110 900,1050 1200,1100 1510,1030')
    land('Y', '-10,1290 300,1250 700,1270 1200,1240 1510,1280')
    treeB(44, 1412, 236, 'G'); treeB(1462, 1408, 236, 'G', -1) })
  // the roof rises to its ridge behind the chimney
  const RF = P('150,1352 1366,1352 1560,1540 -50,1540'); pen(6, () => { r('R', RF); within(RF, () => scallops('R', 'O', -90, 1362, 1700, 170, 122, .8)); ink(RF); each(11, i => r(i % 2 ? 'S' : 'O', B(`${134 + i * 114},1368! ${134 + i * 114},1336 ${148 + i * 114},1326! ${240 + i * 114},1326! ${254 + i * 114},1340 ${254 + i * 114},1368!`))) })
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
    r('S', B('84,-30! 112,-96 104,-170 78,-226! 56,-206 60,-184! 30,-180 28,-152! 2,-146 10,-118! -8,-108 4,-82! -12,-68 -14,-44 -30,-26! 30,-4!'))
    for (const t of ['66,-216 44,-250', '44,-186 4,-240', '18,-154 -30,-198', '-2,-116 -56,-152', '-22,-84 -60,-104']) ink(O(t), 4) }), 3)
  // flight feathers with black ends
  const dark = (cs, roots, tips, n, w, o, q = 46) => { const [a, b] = [roots, tips]; each(n, i => { const t = n > 1 ? i / (n - 1) : .5, p = along(a, t).p, z = along(b, t).p, bend = o.bend || 0, f = QL(...p, ...z, w, o.tip, bend), l = Math.hypot(z[0] - p[0], z[1] - p[1]); r(cs[i % cs.length], f); const u = 1 - q / l, c = [p[0] + (z[0] - p[0]) * u, p[1] + (z[1] - p[1]) * u], d = [(z[0] - p[0]) / l, (z[1] - p[1]) / l]
    within(f, () => ink(B([[c[0] - d[1] * w, c[1] + d[0] * w], [c[0] + d[0] * 14, c[1] + d[1] * 14], [c[0] + d[1] * w, c[1] - d[0] * w], [z[0] + d[1] * w + d[0] * 30, z[1] - d[0] * w + d[1] * 30], [z[0] - d[1] * w + d[0] * 30, z[1] + d[0] * w + d[1] * 30]].map(e => Object.assign(e, { corner: true }))), 1, true)); ink(QS(...p, ...z, bend, .5, u - .04), 4) }) }
  // he stands guard
  bold(() => at('he', -50, -76, 1, 0, () => {
    const leg = (a, b, e) => { r('R', T([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b, [(b[0] + e[0]) / 2 - 2, (b[1] + e[1]) / 2], e], [22, 15, 23, 14, 17], 0, 1, true)); ink(O([[b[0] - 8, b[1] - 10], [b[0], b[1] - 5], [b[0] + 8, b[1] - 10]]), 4); ink(O([[b[0] - 8, b[1] + 10], [b[0], b[1] + 15], [b[0] + 8, b[1] + 10]]), 4) }
    leg([486, 800], [452, 970], [484, 1170]); leg([606, 800], [600, 966], [634, 1170])
    r('S', B('424,760! 438,820 450,874! 468,862! 484,882! 512,826 536,770!')); r('S', B('546,770! 562,820 580,872! 600,860! 616,878! 650,816 672,740!'))
    fan(['E'], '360,640 400,690', '96,760 150,836', 2, 92, { tip: .3, shaft: .5 })
    const HB = B('772,190! 736,150 680,142 630,172 610,236 618,310 640,380 640,440 596,494 510,530 420,570 330,640 270,720! 340,780 440,822 550,826 650,792 726,722 764,630 766,530 744,440 722,366 720,306 742,270 776,250!'); r('S', HB); within(HB, () => { fan(['M', 'S'], '682,520 716,505 752,480', '684,712 728,694 770,604', 3, 62, { tip: .9, shaft: .3, root: .06 }); fan(['M', 'S'], '654,396 692,388 728,398', '662,572 708,584 752,546', 3, 62, { tip: .9, shaft: .3, root: .06 }) }); ink(HB)
    r('O', B('770,186! 860,206 980,250 1096,312! 960,292 860,272 776,252!')); ink(O('796,230 940,262 1060,300'), 4); look(724, 205, 16, .3)
    dark(['E'], '470,710 540,690', '206,800 306,846', 2, 108, { tip: .3, bend: .04 }); fan(['E'], '580,690 610,650', '390,850 500,840', 2, 96, { tip: .25, bend: .04 })
    fan(['M'], '520,590 610,640', '280,740 470,800', 4, 100, { tip: .15 }); at('coverts', 0, 0, 1, 0, () => { fan(['E'], '520,600 620,650', '376,690 552,772', 4, 88, { tip: .1 }); fan(['M', 'S'], '550,566 630,620', '440,640 606,712', 4, 72, { tip: .1 }); cap('E', '486,592 526,552 584,546 630,576 652,644', '652,644 574,628 486,592', 4, 18) }); fluff('670,330 660,280', 16)
  }), 5)
  // she sits on the eggs, her bill on her breast
  bold(() => at('she', 10, 0, 1, 0, () => {
    dark(['E'], '1230,900 1210,960', '1440,850 1456,930', 2, 90, { tip: .3 })
    const SB = B('930,560! 954,514 1006,490 1064,508 1094,562 1092,630 1076,690 1090,744 1160,780 1240,820 1290,880 1300,1000! 1200,1100 940,1100! 860,1020 838,930 866,830 930,756 972,694 972,640 962,616!'); r('S', SB); within(SB, () => { fan(['M', 'S'], '930,790 990,790 1050,790', '860,960 930,1010 1010,1000', 4, 60, { tip: .9, shaft: .3, root: .06 }); fan(['S', 'M'], '970,690 1020,680 1070,700', '890,880 960,900 1040,900', 4, 62, { tip: .9, shaft: .3, root: .06 }) }); ink(SB)
    r('O', B('930,558! 870,650 810,760 776,860! 850,790 910,710 964,620!')); ink(O('932,622 860,740 800,826'), 4); look(988, 560, 16, -.3)
    dark(['E'], '1190,890 1130,950', '1400,966 1330,1010', 2, 96, { tip: .3 }); fan(['M'], '1100,870 1040,960', '1310,920 1210,1100', 3, 122, { tip: .15 }); at('coverts', 0, 0, 1, 0, () => { fan(['E'], '1120,850 1020,960', '1246,890 1116,1060', 4, 88, { tip: .1 }); fan(['M', 'S'], '1080,830 1000,920', '1180,852 1046,1010', 4, 72, { tip: .1 }); cap('E', '990,960 984,900 1010,846 1060,816 1120,820', '1120,820 1080,900 990,960', 4, 18) }); fluff('1020,620 1050,650', 16)
  }), 5)
  // a deep nest of sticks, laid round and round, their ends standing out
  const N = B('130,1052! 340,1050 760,1056 1170,1050 1380,1052! 1366,1110 1300,1180 1170,1232! 350,1232! 220,1180 140,1110')
  bold(() => { r('B', N); ink(N, 4, true); for (const t of [[290, 1130, 60, 1096], [1230, 1150, 1450, 1108], [330, 1200, 130, 1180], [1180, 1206, 1380, 1190]]) twigB('S', ...t, 38)
    // three courses from the bottom up, each stick lying over the ends of its neighbors
    at('fill', 0, 0, 1, 0, () => { twigB('O', 820, 1096, 1240, 1092, 60, 4); twigB('O', 150, 1080, 520, 1098, 66, 4) })
    let k = 0; for (const [x, y, u, v, b] of [[280, 1206, 660, 1214, 8], [1230, 1202, 850, 1216, 8], [560, 1220, 950, 1206, 6], [180, 1164, 540, 1176, 8], [1330, 1154, 960, 1174, 8], [830, 1164, 450, 1174, -6], [700, 1172, 1080, 1162, 6], [140, 1118, 500, 1136, 8], [1390, 1104, 1010, 1130, 8], [430, 1132, 800, 1120, 6], [1100, 1126, 720, 1130, -6]]) twigB('BOSO'[k++ % 4], x, y, u, v, 62, b) }, 4)
  bold(() => { for (const t of [['S', 70, 1034, 460, 1078, 42, -12], ['B', 1430, 1030, 1060, 1076, 42, -12], ['O', 640, 1032, 250, 1094, 44, 12], ['O', 1240, 1092, 880, 1036, 44, 12], ['S', 540, 1076, 970, 1048, 44, 12], ['B', 330, 1108, 700, 1092, 42, 8]]) twigB(...t) }, 4)
}),
scene('quails', 'Quail Covey', () => {
  at('v2', 0, 0, 1, 0, () => {
    bg('K'); pen(5, () => { at('sky', 0, 0, 1, 0, () => { r('M', cloudBirdsN(640, 150, 1.25)); r('M', cloudBirdsN(1420, 128, .95, -1)) }); at('morning', 0, 0, 1, 0, () => r('Y', E(1116, 400, 190))); at('hills', 0, 0, 1, 0, () => land('L', '-10,640 260,520 560,610 900,500 1200,590 1510,500')); at('field', 0, 0, 1, 0, () => land('M', '-10,800 300,760 700,800 1100,740 1510,790')) })
    bold(() => at('rise', 0, 0, 1, 0, () => land('G', '-10,1046 240,1026 560,1046 900,1040 1240,1076 1510,1050')), 3)
    // the cock behind, the hen in front of him; both look the same way
    quailBirdsK('father', 484, 1164, 1.12, ['E', 'B', 'O', 'B', 'E'], ['O', 'S'], [[-122, 54], [78, 30]], (b, front) => {
      if (front) { at('bill', 0, 0, 1, 0, () => { r('O', B('-300,-712! -330,-710 -354,-690 -361,-660! -342,-664 -302,-654! -292,-684')); ink(O('-322,-696 -329,-692'), 5) }); look(-236, -712, 17, -.3); return }
      plumeBirdsK(-196, -786, .84)
      within(b, () => at('mask', 0, 0, 1, 0, () => { r('S', B('-360,-740! -290,-744 -220,-742 -160,-712 -128,-650 -140,-580 -190,-530 -260,-516! -360,-516!')); r('B', B('-360,-740! -290,-744 -220,-742 -160,-712 -120,-640! -40,-640! -40,-860! -360,-860!')); r('B', B('-360,-684! -280,-690 -222,-672 -190,-630 -200,-580 -240,-556! -360,-556!')) })) })
    quailBirdsK('mother', 1010, 1250, 1, ['S', 'O', 'E', 'O', 'E'], ['Y', 'O'], [[-122, 54], [78, 30]], (b, front) => {
      at('turnback', -430, 0, [-1, 1], 0, () => {
      if (front) { at('bill', 0, 0, 1, 0, () => { r('E', B('-300,-712! -330,-710 -354,-690 -361,-660! -342,-664 -302,-654! -292,-684')); ink(O('-322,-696 -329,-692'), 5) }); look(-236, -696, 17, -.3); return }
      plumeBirdsK(-196, -786, .6, 8)
      within(b, () => at('mask', 0, 0, 1, 0, () => r('B', B('-360,-730! -290,-742 -220,-740 -160,-706 -116,-650 -60,-620! -40,-640! -40,-860! -360,-860!')))) }) }, true)
    bold(() => at('meadow', 0, 0, 1, 0, () => land('M', '-10,1404 160,1394 400,1402 640,1392 900,1400 1180,1394 1510,1404')), 3)
    chickBirdsK(680, 1326, .75, 1); peckBirdsK(1270, 1310, .82)
    // the grass in front: one edge of blades, in which the chicks sit
    bold(() => at('verge', 0, 0, 1, 0, () => { const p = ['-20,1530!', '-20,1480!']; each(38, i => { const u = -20 + i * 41, h = [28, 50, 34, 56, 40][i % 5]; p.push(`${u + 12},${1478 - h * .5}`, `${u + (i % 2 ? 26 : 14)},${1484 - h}!`, `${u + 30},${1478 - h * .4}`, `${u + 41},${1482}!`) }); r('G', B(p.join(' ') + ' 1540,1530!')) }), 2)
    bold(() => { tuftBirdsK('tuftC', 84, 1510, 120, 330, 7, ['M', 'Y', 'G']); tuftBirdsK('tuftD', 1560, 1510, 62, 330, 5, ['M', 'Y', 'G']) }, 2)
  })
}),
scene('birdhouses', 'Birdhouse Lane', () => {
  bg('K'); pen(5, () => { r('Y', E(440, 196, 112)); cloud(1396, 143, 1.0, 'S'); land('M', '-10,880 300,790 700,850 1100,780 1510,850'); r('G', B('-20,980! -20,600! 90,604 220,670 330,790 420,980!')); r('G', B('1090,980! 1160,830 1270,700 1400,610 1520,580! 1520,980!')); })
  land('Y', '-10,980 400,950 900,970 1510,940')
  pen(5, () => { r('S', P('-20,1036 1520,1020 1520,1070 -20,1086')); r('S', P('-20,1270 1520,1250 1520,1300 -20,1320')); each(9, i => { const x = 20 + i * 180; r('M', B(`${x},1420! ${x},1040! ${x + 42},980! ${x + 84},1040! ${x + 84},1420!`)) }) })
  const post = (x, y, w, y2 = 1530) => { r('B', Q(x - w, y, 2 * w, y2 - y)); ink(L([[x - w * .3, y + 50], [x - w * .3, y + 190]]), 4); ink(L([[x + w * .4, y + 110], [x + w * .4, y + 260]]), 4) }
  // left: a round house with a cone roof
  bold(() => at('round', -36, 0, 1, 0, () => { post(270, 820, 24); r('U', B('130,560! 130,800! 270,834 410,800! 410,560!')); ink(O('130,726 270,760 410,726'), 5); r('E', E(270, 692, 46, 50)); r('R', B('90,560! 180,440 270,310! 360,440 450,560! 270,610')); ink(O('176,488 270,514 364,488'), 5); ink(O('240,398 270,407 300,398'), 5); r('E', E(270, 300, 26)); r('B', E(270, 797, 22)) }), 4)
  // right: a tall house with a hipped roof
  bold(() => at('slim', 40, 110, 1, 0, () => { post(1270, 850, 24); r('L', P('1160,500 1380,500 1360,850 1180,850')); ink(L('1163,560 1377,560'), 5); ink(L('1173,724 1367,724'), 5); r('E', E(1270, 640, 48, 54)); r('O', P('1110,510 1200,380 1340,380 1430,510')); ink(L('1160,440 1380,440'), 5); r('E', P('1150,850 1390,850 1390,884 1150,884')); at('peg', 1270, 776, 1, 0, () => { r('B', E(0, 8, 24)) }) }), 4)
  // the great house in the middle, seen a little from its side
  bold(() => at('great', 0, 0, 1, 0, () => {
    r('B', Q(736, 1100, 84, 430)); r('B', P('592,1090 648,1090 740,1162 740,1208')); r('B', P('908,1090 964,1090 816,1208 816,1162'))
    r('S', P('560,560 760,330 960,560 960,1050 560,1050')); r('S', P('960,560 1070,520 1070,1000 960,1050')); for (const y of [650, 740, 830, 920]) { ink(L([[960, y], [1070, y - 38]]), 5) }
    within(P('560,560 760,330 960,560 960,1050 560,1050'), () => each(5, i => r('OY'[i % 2], Q(550, 560 + i * 100, 420, 100))))
    ink(P('560,560 760,330 960,560 960,1050 560,1050')); r('S', E(760, 730, 128)); r('E', E(760, 730, 104))
    r('U', P('760,240 870,200 1150,520 1040,570')); each(3, i => ink(L([[816 + i * 72, 306 + i * 80], [926 + i * 72, 266 + i * 80]]), 5)); r('B', P('760,240 480,570 530,610 760,340 990,610 1040,570'));
    r('P', B('760,480! 720,430 680,470 700,510 760,560! 820,510 840,470 800,430')); r('E', P('520,1050 960,1050 1070,1000 1110,1000 1110,1040 1000,1096 520,1096')); r('B', E(764, 888, 25))
    // a young one looks out of the round entrance
    within(E(760, 730, 104), () => { r('U', B('640,860! 650,760 690,700 750,672 806,690 836,740 840,800 850,860!')); r('S', B('700,860! 716,800 760,776 806,790 830,800 850,860!')) }); ink(E(760, 730, 104)); r('Y', B('824,712! 864,722 902,752! 864,780 832,788!')); ink(O('838,752 858,752 878,752'), 4); look(790, 738, 15, .3); ink(O('770,712 790,702 812,712'), 4)
  }), 5)
  const stand = (u, y, v) => { ink(L([[u, y], [u, v - 4]]), 8); for (const [p, q] of [[-24, 4], [-4, 12], [16, 8]]) ink(L([[u, v - 6], [u + p, v + q]]), 7) }
  const bird = (x, y, k, f, a, c, c2, c3, up, feet) => at('visitor', x, y, [k * f, k], a, () => bold(() => { row([c, c3], '90,30 100,56', 2, 150, 60, [20, 40], { tip: .2 }); for (const [u, v] of feet) stand(u, 80, v); r(c, B('-104,-70! -84,-116 -30,-126 14,-96 40,-50 100,0 130,46! 70,84 0,96 -60,76 -96,20 -86,-30!')); r(c2, B('-86,-34! -40,-30 0,20 10,60 0,96! -60,76 -96,20')); r(c3, B('10,-50! 60,-30 110,20 150,70! 90,66 30,40 4,0!')); ink(O('40,0 70,20 100,44'), 4); ink(O('30,18 56,36 80,48'), 4); r('Y', B(up ? '-86,-120! -128,-130 -174,-122! -136,-88 -93,-58!' : '-90,-110! -126,-104 -160,-78! -126,-60 -95,-50!')); look(-56, -80, 11, -.3) }, 4))
  bird(818, 130, .76, -1, 0, 'P', 'S', 'R', true, [[-22, 112], [26, 128]]); bird(640, 940, .88, 1, 0, 'U', 'S', 'L', false, [[-18, 124], [24, 124]])
  // one sings on the tall house, its short tail cocked
  at('sings', 1320, 404, .92, 0, () => bold(() => { fan(['O', 'S'], '64,0 84,26', '112,-150 158,-116', 2, 66, { tip: .3, shaft: .5 }); stand(-16, 60, 92); stand(26, 60, 92)
    r('Y', B('-96,-118! -80,-160 -36,-176 6,-156 24,-110 50,-60 100,-10! 90,40 40,72 -20,74 -70,46 -90,0 -84,-60 -92,-84!')); r('S', B('-90,-70! -50,-60 -20,-10 -10,40 20,76! -20,74 -70,46 -90,0'))
    r('O', B('0,-70! 40,-64 90,-20 128,30! 80,40 20,20 -6,-20')); ink(O('20,-34 56,-12 94,20'), 4); ink(O('14,-8 46,12 72,28'), 4)
    r('O', B('-86,-148! -122,-152 -158,-136! -126,-106 -88,-92!')); look(-50, -128, 12, -.3) }, 4))
  // two clumps of large flowers in front, the middle of the fence is left free
  // a low hedge hides the foot of the fence and gives the flowers a calm ground
  const leafC = (x, y, a, l, c = 'M') => r('M', FE(x, y, a, l, 58, .9, a < -90 ? .1 : -.1))
  bold(() => at('hedge', 0, 0, 1, 0, () => r('G', B('-20,1160! 40,1128 110,1140 150,1158! 200,1124 280,1126 320,1154! 370,1128 450,1136 490,1168! 540,1138 600,1140 640,1170! 690,1142 770,1142 820,1172! 870,1142 930,1142 970,1168! 1010,1136 1050,1136 1080,1164! 1120,1130 1200,1126 1240,1154! 1290,1122 1370,1124 1400,1152! 1440,1126 1500,1124 1520,1140! 1520,1530! -20,1530!'))), 2)
  // clusters of leaves on the hedge, each of three that spread from one point
  at('cluster', 0, 0, 1, 0, () => { for (const [x, y, a, k] of [[414, 1268, -74, 1], [708, 1306, -92, 1.1], [992, 1302, -104, 1]]) for (const t of [-66, 66, 0]) { const z = a + t, l = (t ? 96 : 112) * k; r('M', FE(x, y, z, l, 62 * k, .9, 0, .16)); ink(SHAFT(x, y, z, l, 0, .36, .74), 4) } })
  // three blossoms in the middle, each on a stalk of its own that comes out of the ground and carries the leaves
  bold(() => { at('weestem', 0, 0, 1, 0, () => { for (const t of ['586,1300 606,1420 606,1550', '706,1400 706,1550', '828,1300 812,1420 812,1550']) r('M', T(t, [18, 18, 18], 0, 1, false)) })
    at('weeleaf', 0, 0, 1, 0, () => { for (const [x, y, a, l, b] of [[598, 1458, -158, 124, .12], [820, 1458, -22, 124, -.12]]) { r('M', FE(x, y, a, l, 60, .9, b, .2)); ink(SHAFT(x, y, a, l, b, .24, .74), 4) } })
    at('weebloom', 0, 0, 1, 0, () => { const open = (x, y, q, a, c, c2) => { const p = []; each(5, i => { for (const [d, k] of [[-22, .92], [0, 1.08], [22, .92]]) p.push(pol(x, y, q * k, a + i * 72 + d)); p.push(Object.assign([...pol(x, y, q * .56, a + i * 72 + 36)], { corner: true })) }); r(c, B(p)); r(c2, E(x, y, q * .34)); each(5, i => ink(L([pol(x, y, q * .52, a + i * 72), pol(x, y, q * .78, a + i * 72)]), 4)) }
      open(576, 1304, 92, 6, 'Y', 'B'); open(840, 1306, 86, 30, 'R', 'Y') })
    at('weebud', 706, 1404, 1.12, 0, () => { r('S', B('-30,36! -56,-2 -54,-38! -38,-32 -26,-50! -12,-38 0,-54! 14,-38 28,-50! 40,-32 56,-38! 58,-2 32,36! 0,54')); ink(O('-18,20 -24,-2 -24,-18'), 4); ink(O('20,18 26,-4 22,-20'), 4) }) }, 2)
  bold(() => { at('stems', 0, 0, 1, 0, () => { for (const t of ['152,1540 160,1470 150,1330', '318,1540 328,1500 322,1430', '1180,1540 1200,1470 1196,1320', '1396,1540 1390,1490 1368,1420']) r('M', T(t, [17, 17, 17], 0, 1, false)) }) }, 2)
  bold(() => at('bed', 0, 0, 1, 0, () => {
    leafC(152, 1500, -148, 140); leafC(156, 1510, -34, 130, 'G'); leafC(330, 1530, -32, 150); leafC(1190, 1510, -150, 150); leafC(1196, 1526, -34, 120, 'G'); leafC(1392, 1526, -30, 130) }), 3)
  // the names tulip, tulip2, daisy and daisy2 belonged to flowers of the earlier drawing: the count goes on after them
  for (const name of ['tulip', 'tulip', 'daisy', 'daisy']) at(name, 0, 0, 1, 0, () => {})
  bold(() => { at('sunflower', 158, 1296, 1.06, 0, () => { each(11, i => r(i % 2 ? 'Y' : 'R', PET(0, 0, i * 360 / 11, 48, 134, 70, .55))); r('B', E(0, 0, 54)); for (const [x, y] of [[0, 0], [-22, -14], [22, -14], [-14, 20], [18, 18]]) dot(x, y, 5) })
    tulip(326, 1388, 84, 'U', 'R', 8); daisy(1200, 1296, 128, 8, 'R', 'Y', 'S'); tulip(1366, 1366, 92, 'R', 'Y', 6) }, 3)
}),
scene('hummingtrumpet', 'Trumpet Vine Visitor', () => {
  bg('K'); pen(5, () => { r('Y', E(662, 640, 372)) })
  const stalk = (t, w = 13) => ink(O(t), w), leafy = (t, n, l, w, cs) => spray(t, n, l, w, cs, { stem: 10 })
  // leaves and flower stalks grow from behind the vine, so that they end at its edge
  pen(6, () => { leafy('1330,150 1230,100 1130,100 1040,70', 3, 190, 100, ['G', 'G']); at('low', 0, 18, 1, 0, () => { LF(930, 1384, 170, 170, 92, 'G', { v: 3 }); ink(L('1046,1376 1036,1352'), 8); LF(1036, 1352, -122, 160, 90, 'G', { v: 3, bend: .06, mid: .45 }); ink(L('1120,1392 1100,1404'), 8); LF(1100, 1404, 172, 170, 90, 'G', { v: 3, bend: -.06 }); ink(O('1300,1376 1180,1402 1050,1376 930,1384'), 10) })
    stalk('1366,722 1316,744 1262,760', 11); LF(1262, 760, 164, 210, 108, 'G', { v: 3 }); stalk('1350,810 1390,790 1406,776', 10); LF(1406, 776, -40, 190, 100, 'G', { v: 3 }); stalk('1290,1150 1330,1160 1350,1180', 10); LF(1350, 1180, 48, 200, 104, 'G', { v: 3 }) })
  stalk('1290,330 1320,312 1346,304', 10); at('rightleaf', 0, 0, 1, 0, () => LF(1346, 304, -28, 170, 92, 'G', { v: 3 })); at('stalk', 0, 0, 1, 0, () => { for (const t of ['1290,560 1318,500 1350,456 1392,440', '1330,220 1276,234 1242,272 1210,330', '1340,850 1288,860 1244,896 1204,952', '1220,1252 1252,1226 1282,1190 1316,1130']) r('G', T(t, [18, 16, 16, 17], 0, 1, false)) })
  // the one it drinks from: a bell with one rim of five lobes, turned to the bird; the bill enters between two lobes
  bold(() => at('horn', 0, 0, 1, 0, () => {
    r('G', B('1160,296! 1200,300 1236,316! 1238,336! 1210,356 1168,364! 1150,330'))
    r('O', B('930,270! 1010,292 1090,298 1172,300! 1186,330 1174,362! 1100,374 1030,420 950,500!')); ink(O('1040,322 1090,326 1150,324'), 4); ink(O('1040,374 1090,352 1150,342'), 4)
    at('rim', 926, 388, [.56, 1.02], -12, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r('R', B('10,-50! 54,-78 100,-70 122,-34 128,4 118,40 96,72 54,78 10,50!')); ink(O('74,-22 94,-28 108,-30'), 4); ink(O('74,18 94,24 108,26'), 4) })); r('S', E(0, 0, 64)) }) }), 3)
  ink(B('700,432! 780,414 850,398 936,382! 854,412 782,434 706,458!'), 3, true)
  // one that opens towards us, hanging a little
  bold(() => at('two', -24, 4, 1, 0, () => {
    r('O', B('916,1046! 1000,984 1090,936 1186,914! 1206,980! 1150,1010 1090,1076 1046,1190!')); ink(O('1030,1036 1090,990 1170,952'), 4); ink(O('1064,1080 1110,1020 1170,976'), 4); r('G', B('1176,904! 1220,908 1252,936! 1256,962! 1236,986 1200,994! 1172,952'))
    at('mouth', 962, 1132, [.66, 1.1], -38, () => { each(5, i => at('lobe', 0, 0, 1, i * 72 + 18, () => { r('R', B('10,-50! 54,-74 100,-66 122,-34 128,4 118,40 96,68 54,74 10,50!')); ink(O('66,-22 88,-28 106,-30'), 4); ink(O('66,18 88,24 106,26'), 4) })); r('Y', E(0, 0, 62)); r('O', E(10, 4, 34)) })
  }), 3)
  bold(() => at('bud', 1216, 1256, .74, -30, () => { r('O', B('-20,-26! -90,-42 -180,-54 -250,-36 -280,0 -250,36 -180,54 -90,42 -20,26!')); ink(O('-240,0 -160,-6 -70,0'), 4); r('G', B('-34,-30! 14,-26 56,-9! 56,9! 14,26 -34,30! -46,0')) }), 3)
  // a second bud on the far side of the vine
  bold(() => at('bud', 1392, 440, .74, -118, () => { r('O', B('-20,-26! -90,-42 -180,-54 -250,-36 -280,0 -250,36 -180,54 -90,42 -20,26!')); ink(O('-240,0 -160,-6 -70,0'), 4); r('G', B('-34,-30! 14,-26 56,-9! 56,9! 14,26 -34,30! -46,0')) }), 3)
  // the visitor: both wings grow from the shoulder, the tail is spread
  bold(() => at('hummer', 0, 0, 1, 0, () => {
    fan(['G', 'U', 'G'], '312,1040 350,1054', '88,1300 330,1404', 4, 86, { tip: .4, shaft: .5 })
    // far wing, raised behind the back
    fan(['L', 'U'], '470,650 500,610 520,560', '110,330 190,190 300,100 410,80', 5, 96, { tip: .3, shaft: .45, bend: .05 }); fan(['Y', 'G'], '490,650 520,570', '260,410 340,310 440,270', 3, 96, { tip: .15 })
    at('farshoulder', 0, 0, 1, 0, () => cap('L', '404,596 480,640 570,610 560,520 546,424', '546,424 468,436 412,506 404,596', 3, -22))
    const b = B('712,434! 690,380 630,350 566,362 528,410 510,480 480,580 430,700 380,830 322,950 276,1030 204,1112! 212,1144 240,1150 258,1128! 262,1166 292,1178 308,1144! 324,1172 350,1164 356,1118! 384,1066 420,1034 470,988 556,906 620,810 660,690 680,590 700,520!')
    r('G', b); within(b, () => { r('S', B('800,500! 690,560 610,600 590,700 520,830 446,936 440,984 432,1030! 470,1200! 800,1200!')); r('R', B('800,440! 706,458 640,470 590,520! 600,580 650,610 800,600!')) }); ink(b)
    ink(O('660,434 690,446 712,452'), 5); look(630, 424, 19, .3)
    for (const [x, y] of [[640, 510], [676, 500], [630, 554], [664, 550]]) ink(O([[x - 16, y - 8], [x, y + 8], [x + 16, y - 8]]), 4)
    fluff('614,744 578,820 530,888 474,956', 13); fluff('400,960 350,1010 330,1060 420,900', 16); fluff('560,440 556,506', 15)
    // near wing: long quills, coverts, and small feathers over the shoulder
    fan(['L', 'U'], '470,620 470,670 490,720', '60,530 50,690 100,850 210,960', 6, 104, { tip: .3, shaft: .45, bend: -.04 }); fan(['Y', 'G'], '540,600 550,660 580,710', '240,590 240,690 300,800 390,870', 4, 108, { tip: .15 })
    cap('U', '430,590 480,558 550,552 610,576 644,630 640,690 600,730', '600,730 520,740 450,690 430,590', 4, 30); for (const [x, y] of [[500, 612], [560, 612], [530, 662], [590, 662]]) ink(O([[x + 12, y - 18], [x - 8, y], [x + 12, y + 18]]), 4)
  }), 5)
  bold(() => { limb('B', '1560,40 1330,190 1290,480 1370,760 1280,1050 1350,1300 1290,1540', [30, 30, 32, 30, 32, 34, 36], 20, .08) }, 3)
}),
]
