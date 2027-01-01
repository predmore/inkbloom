import { along, ARC, ARCH, at, B, bg, birds, bold, dot, E, each, eye, F, fir, glint, ink, L, land, leaf, O, P, pair, pairInk, pen, PET, pol, Q, r, RR, scene, SEC, short, STAR, star, T, within } from '../kit.mjs'
// ---- perspective: view() gives a camera, a function from space to the page. x runs along the vehicle, y down (the ground
// is 0, up is negative), z towards the viewer's side. The planes below put a flat drawing on a side, an end or a level.
const view = (yaw, pitch, dist, k, ox, oy) => { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; return (x, y, z) => { const X = x * Math.cos(a) + z * Math.sin(a), D = z * Math.cos(a) - x * Math.sin(a), q = k * dist / (dist - D * Math.cos(b) + y * Math.sin(b)); return [ox + X * q, oy + (y * Math.cos(b) + D * Math.sin(b)) * q] } }
// The same with upright lines kept upright, for tall things.
const view2 = (yaw, pitch, dist, k, ox, oy) => { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; return (x, y, z) => { const X = x * Math.cos(a) + z * Math.sin(a), D = z * Math.cos(a) - x * Math.sin(a), q = k * dist / (dist - D * Math.cos(b)); return [ox + X * q, oy + (y * Math.cos(b) + D * Math.sin(b)) * q] } }
const warp = (sh, f) => { let u = 0, v = 0; const out = []; for (const [o, ...q] of sh) { if (o === 'L' && Math.hypot(q[0] - u, q[1] - v) > 1) out.push([o, ...f(q[0], q[1])]); else { const n = [o]; for (let i = 0; i < q.length; i += 2) n.push(...f(q[i], q[i + 1])); out.push(n) } if (q.length) [u, v] = q.slice(-2) } return out }
const side = (p, z) => sh => warp(sh, (u, v) => p(u, v, z))
const end = (p, x, s = -1) => sh => warp(sh, (u, v) => p(x, v, s * u))
const level = (p, y) => sh => warp(sh, (u, v) => p(u, y, v))
const sample = sh => { const out = []; let c = [0, 0]; for (const [o, ...v] of sh) { if (o === 'Z') continue; if (o === 'C') for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([0, 1].map(i => u * u * u * c[i] + 3 * u * u * t * v[i] + 3 * u * t * t * v[i + 2] + t * t * t * v[i + 4])) } else out.push(v); c = v.slice(-2) } return out }
// The outline around several shapes, as a skin stretched over them: cylinders, tyres, rolls.
const hull = (...sh) => { const p = sh.flatMap(sample).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(q) } return h.slice(0, -1) }; return P([...half(p), ...half([...p].reverse())]) }
// An upright turned body: rings [y, radius] from the bottom up around (x, z).
const cyl = (p, x, z, y0, r0, y1, r1) => hull(level(p, y0)(E(x, z, r0)), level(p, y1)(E(x, z, r1)))
const quad = (p, ...q) => P(q.map(v => p(...v)))
// ---- people. small: a far one, with few lines. A face in three-quarter view looks to the right (dir -1: left); chin at 0,58, crown at 0,-62.
const face = (x, y, k, rot, dir, o = {}) => at('face', x, y, [k * dir, k], rot, () => {
  const { skin = 'S', hair = 'B', style = 'short', mouth = 1, eyes = 'dot', beard } = o
  if (o.small) { r(skin, B('-46,-30 -46,16 -26,50 10,58 40,40 50,8 46,-30 0,-60')); dot(2, 2, 6, 8); dot(30, 1, 6, 8); ink(O('0,28 16,36 32,27'), 5); r(o.hat || hair, B('-58,-6! -68,-52 -34,-92 26,-92 62,-54 60,-20! 10,-30!')); if (o.hat) ink(O('-54,-34 0,-52 56,-42'), 5); return }
  if (style === 'long') r(hair, B('-10,-70 -56,-50 -70,0 -66,50 -84,92! -30,96 0,60 30,-40'))
  if (style === 'bun') { r(hair, E(-52, -52, 30)); r(hair, B('-10,-70 -52,-46 -58,6 -40,36! 0,0 30,-50')) }
  if (style === 'tail') r(hair, B('-40,-40! -90,-46 -112,0 -96,60! -74,30 -60,0 -40,-8!'))
  r(skin, B('-42,-34 -44,8 -32,38 -8,56 16,59 36,46 46,20 46,-12 40,-44 0,-60'))
  if (beard) { r(beard, B('-46,-6! -40,18 -24,30 -8,24 14,19 34,23 47,10! 48,40 28,74 -8,76 -38,48')); ink(L('-22,40 -18,56'), 4); ink(L('4,50 6,64'), 4); ink(L('28,46 24,60'), 4) }
  r(skin, E(-42, 6, 13, 17, -10))
  if (eyes === 'dot') { dot(6, -4, 5, 7); dot(34, -5, 4.5, 7) } else if (eyes === 'shut') { ink(O('-4,-4 6,2 16,-4'), 5); ink(O('28,-5 35,0 42,-5'), 5) }
  ink(O('-6,-21 6,-26 17,-21'), 4); ink(O('28,-23 36,-26 43,-21'), 4); ink(O('24,-4 32,12 21,15'), 4)
  if (mouth === 1) ink(O(beard ? '8,30 20,36 32,29' : '2,29 16,39 34,28'), 5); if (mouth === 2) { ink(B('2,26! 18,30 36,25! 30,46 12,46'), 2, true) }
  if (style === 'short') r(hair, B('-50,-4! -58,-44 -30,-76 20,-76 50,-48! 24,-42 -4,-46 -24,-36! -30,-14 -38,-6!'))
  if (style === 'long' || style === 'bun' || style === 'tail') r(hair, B('-50,4! -60,-40 -30,-76 18,-76 50,-40 49,-14! 36,-34 14,-46! -4,-30 -28,-20 -36,-6!'))
  o.top?.()
})
// A closed hand around a bar: the fingers wrap over it, the thumb lies along.
const fist = (x, y, k, rot, c = 'S', dir = 1) => at('fist', x, y, [k * dir, k], rot, () => { r(c, B('-30,-20 -8,-28 16,-25 28,-10 27,14 12,26 -16,25 -32,12')); ink(O('4,-10 27,-6'), 4); ink(O('3,3 27,5'), 4); ink(O('0,14 20,17'), 4) })
// Lumpy steam or cloud along the points: puffs [x, y, radius], one outline, with curls inside.
const puffs = (c, list, w) => { r(c, B(list.map(([x, y]) => [x, y])), w) }
// A flower seen a little from the side: n petals around an oval heart; a small one, or n < 0, is one area with its petals drawn in.
const bloom = (x, y, q, n, c, c2, tilt = .8, turn = 0) => at('bloom', x, y, [1, tilt], turn, () => {
  const one = n < 0 || q * tilt * 3.6 / n <= 34; n = Math.abs(n)
  if (!one) each(n, i => r(c, PET(0, 0, i * 360 / n - 90, q * .16, q, q * 2.15 * Math.sin(Math.PI / n), .66)))
  else { r(c, PUFF(Array.from({ length: n }, (_, i) => pol(0, 0, q * .8, (i - .5) * 360 / n - 90)), .5)); each(n, i => ink(L([pol(0, 0, q * .3, (i + .5) * 360 / n - 90), pol(0, 0, q * Math.min(.58, .8 - 17 / q), (i + .5) * 360 / n - 90)]), 4)) }
  r(c2, E(0, 0, Math.max(q * .3, 19 / tilt ** .5)))
})
// A clump of grass as one area: n pointed blades out of one foot, with folds drawn in.
const grass = (x, y, h, n = 4, c = 'G', wide = .8, lean = 0) => at('grass', x, y, 1, 0, () => {
  const tip = i => { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [t * h * wide * 1.25 + lean * h, -h * (1 - .38 * Math.abs(t)) * [1, .78, .94, .7][i % 4]] }, foot = i => (i / n * 2 - 1) * h * wide * .62, p = [Object.assign([foot(0), 0], { corner: true })]
  each(n, i => { const [u, v] = tip(i), a = foot(i), b = foot(i + 1), m = -h * .2; if (i) p.push(Object.assign([a, m], { corner: true })); p.push([a + (u - a) * .3 - h * .03, v * .55], Object.assign([u, v], { corner: true }), [b + (u - b) * .3 + h * .03, v * .5]) }); p.push(Object.assign([foot(n), 0], { corner: true }))
  r(c, B(p)); each(n, i => { const [u, v] = tip(i), a = (foot(i) + foot(i + 1)) / 2; if (foot(1) - foot(0) > 54) ink(O([[a, -h * .06], [a + (u - a) * .3, v * .45], [a + (u - a) * .6, v * .7]]), 4) })
})
// Steam, clouds and bushes: from corner to corner a round bulge outwards (points clockwise), q = how round.
const PUFF = (t, q = .42, open = false) => { const p = typeof t === 'string' ? t.trim().split(/\s+/).map(v => v.split(',').map(Number)) : t, out = [['M', ...p[0]]]; p.forEach((a, i) => { if (open && i === p.length - 1) return; const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], h = q * (1 + .25 * (i % 3 === 1)) * 1.33; out.push(['C', a[0] + dy * h + dx * .2, a[1] - dx * h + dy * .2, b[0] + dy * h - dx * .2, b[1] - dx * h - dy * .2, ...b]) }); return [...out, ['Z']] }
// A cloud with a flat foot: x, y the middle of the foot, w wide; v: three kinds.
const cumulus = (x, y, w, v = 0, c = 'S') => r(c, PUFF([['-.5,0 -.46,-.13 -.3,-.24 -.08,-.33 .16,-.3 .36,-.19 .47,-.1 .5,0'], ['-.5,0 -.42,-.12 -.2,-.18 -.02,-.32 .24,-.34 .42,-.18 .5,0'], ['-.5,0 -.38,-.17 -.14,-.27 .1,-.22 .34,-.13 .5,0']][v][0].split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [x + a * w, y + b * w] }), .36, true))
// A shape pushed from depth z0 to z1, its face towards the viewer.
const ext = (p, c, sh, z0, z1, c2 = c) => { r(c, hull(side(p, z0)(sh), side(p, z1)(sh))); r(c2, side(p, z1)(sh)) }
// A wheel standing at (x, z) with radius q, w thick, its face towards the viewer: tyre, rim, hub, spokes or holes.
const wheel3 = (p, x, z, q, w, { rim = 'S', hub = 'Y', y = -q, inner = .62, spokes = 0, s = 1, tyre = 'E', sw = 7, ring = 0, turn = 0 } = {}) => {
  const n = side(p, z + s * w / 2), b = side(p, z - s * w / 2); r(tyre, hull(b(E(x, y, q)), n(E(x, y, q)))); ink(n(E(x, y, q)), 4)
  r(rim, n(E(x, y, q * inner))); if (ring) r(ring, n(E(x, y, q * inner * .74))); each(spokes, i => ink(n(L([pol(x, y, q * .16, turn + i * 360 / spokes), pol(x, y, q * inner, turn + i * 360 / spokes)])), sw)); if (hub) r(hub, n(E(x, y, q * .2)))
}
// Flowers of the meadow on their stems; v: 0 daisy, 1 bell on a spike, 2 poppy, 3 bud.
const wild = (x, y, h, v, c, c2 = 'Y', bend = 20, q = 50) => at('wild', x, y, 1, 0, () => {
  ink(O([[0, 0], [bend * .3, -h * .5], [bend, -h]]), 8); leaf(bend * .15, -h * .22, -28, q * 1.5, q * .56, 'G'); leaf(bend * .2, -h * .36, -152, q * 1.3, q * .5, 'G')
  if (v === 0) bloom(bend, -h, q, 8, c, c2, .8, bend * .5)
  if (v === 1) { each(4, i => { const g = q * (1 - i * .13), yy = -h * .5 - i * q * .72, xx = bend * (.5 + i * .15); for (const f of [-1, 1]) r((i + (f > 0)) % 2 ? c2 : c, PET(xx, yy, f > 0 ? 12 : 168, 0, g, g * .84, .6)) }); r(c, PET(bend, -h * .5 - q * 2.5, -86, 0, q * 1.1, q * .74)) }
  if (v === 2) at('poppy', bend, -h, q / 50, bend, () => { r(c2, B('-44,-10! -62,-46 -40,-70 -14,-62 4,-78 30,-66 56,-52 44,-10!')); r('Y', E(2, -34, 19, 15)); r(c, B('-4,20! -44,16 -66,-14 -58,-38 -34,-40 -12,-24 10,8!')); r(c, B('-6,20! 0,-14 26,-34 54,-34 66,-12 44,18!')); ink(O('-16,10 -28,-6 -40,-18'), 4); ink(O('22,8 32,-6 44,-14'), 4) })
  if (v === 3) { r(c, PET(bend, -h, -80, -10, q * 1.4, q * .9, .4)); r('G', B([[bend - q * .4, -h - q * .1], [bend - q * .3, -h - q * .6], [bend, -h - q * .3], [bend + q * .3, -h - q * .6], [bend + q * .4, -h - q * .1], [bend, -h + q * .3]])) }
})
// A palm frond along a drooping spine, notched below; and a palm with a ringed trunk.
const frond = (x, y, a, l, c, droop = .5, n = 5) => {
  const co = Math.cos(a * Math.PI / 180), f = co < 0 ? -1 : 1, [mx, my] = pol(x, y, l * .52, a), ex = x + co * l * .98, ey = y + Math.sin(a * Math.PI / 180) * l * .8 + l * droop * .5, sp = [[x, y], [mx, my - l * .1], [ex, ey]], up = [], low = []
  for (let i = 1; i < 6; i++) { const u = i / 6, { p: q, t } = along(sp, u), w = l * .1 * Math.sin(Math.PI * Math.min(1, u * .8 + .16)); up.push([q[0] + t[1] * w * f, q[1] - t[0] * w * f]) }
  for (let i = 1; i <= n; i++) { const u = i / (n + .6), w = l * .17 * Math.sin(Math.PI * Math.min(1, u * .75 + .2)), e = along(sp, Math.min(1, u + .05)), o = along(sp, u); low.push(Object.assign([e.p[0] - e.t[1] * w * f, e.p[1] + e.t[0] * w * f], { corner: true })); if (i < n) low.push(Object.assign([o.p[0] - o.t[1] * w * .45 * f, o.p[1] + o.t[0] * w * .45 * f], { corner: true })) }
  r(c, B([Object.assign([x, y], { corner: true }), ...up, Object.assign([ex, ey], { corner: true }), ...low.reverse()])); ink(O([sp[0], along(sp, .5).p, along(sp, .86).p]), 4)
}
const palm3 = (x, y, h, lean, q, w = 24) => at('palm', x, y, 1, 0, () => { const t = [[0, 0], [lean * .25, -h * .5], [lean, -h]]; r('B', T(t, [w * 1.25, w, w * .8], 0, 1, false)); each(Math.round(h / 60), i => { const u = (i + .6) / (h / 60 + .4), { p: v, t: d } = along(t, u), k = w * (1.1 - u * .35); ink(O([[v[0] - k, v[1] - 5], [v[0], v[1] + 6], [v[0] + k, v[1] - 5]]), 4) }); for (const [a, l, c] of [[-112, .8, 'M'], [-66, .8, 'M'], [172, .92, 'M'], [8, .92, 'M'], [-148, 1, 'G'], [-32, 1, 'G']]) frond(lean, -h, a, q * l, c, a === -112 || a === -66 ? .4 : .9); r('B', E(lean - 14, -h + 12, 19)); r('B', E(lean + 20, -h + 16, 19)) })
// Shoulders under a head at (x, y), k as large as the face, cut off straight below.
const bust = (x, y, k, c, deep = 130, wide = 1) => r(c, B([[-80 * wide, deep], [-72 * wide, 84], [-34, 60], [0, 54], [34, 60], [70 * wide, 84], [80 * wide, deep]].map(([u, v], i) => Object.assign([x + u * k, y + v * k], { corner: i === 0 || i === 6 }))))
// The upper side of a mudguard: a strip along the arc from angle a to b, from depth z0 to z1.
const strip = (p, c, x, y, q, a, b, z0, z1) => { const e = z => Array.from({ length: 13 }, (_, i) => { const [u, v] = pol(x, y, q, a + (b - a) * i / 12); return p(u, v, z) }); r(c, P([...e(z0), ...e(z1).reverse()])) }
// A hand at the wrist (0,0), fingers up; grip: closed around a bar that runs across; open: spread, waving; rest: laid down.
const hand = (x, y, k, rot, pose = 'rest', dir = 1, c = 'S') => at('hand', x, y, [k * dir, k], rot, () => {
  if (pose === 'grip') { r(c, B('-20,8! -30,-14 -30,-40 -16,-54 10,-56 28,-46 30,-22 18,8!')); for (const u of [-12, 2, 15]) ink(L([[u, -54], [u + 1, -38]]), 4) }
  if (pose === 'open') { r(c, B('-17,8! -20,-16 -44,-34 -48,-46 -36,-50 -18,-36! -26,-74 -18,-82 -8,-76 -3,-44! -2,-88 7,-93 14,-86 13,-44! 24,-80 33,-82 37,-72 28,-38! 42,-60 51,-58 51,-48 34,-14 17,8!')) }
  if (pose === 'rest') { r(c, B('-17,8! -21,-14 -38,-30 -40,-44 -28,-46 -17,-36! -18,-60 -4,-70 14,-68 24,-54 25,-20 18,8!')); for (const u of [-3, 11]) ink(L([[u, -40], [u + 1, -64]]), 4) }
})
// An arm in a sleeve from the shoulder over the elbow to the wrist, with its hand; the seam lies on the shoulder.
const arm = (c, t, w, pose, k = 1, turn = 0, dir = 1, skin = 'S') => {
  const q = typeof t === 'string' ? t.split(' ').map(v => v.split(',').map(Number)) : t, [e, h] = [q.at(-2), q.at(-1)], a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI
  if (pose) hand(h[0], h[1], k, a + 90 + turn, pose, dir, skin)
  r(c, T(q, w, 0, 1, false)); const { p: m, t: d } = along(q, .5), b = w[Math.floor(w.length / 2)]; ink(L([[m[0] - d[1] * b * .8 + d[0] * 6, m[1] + d[0] * b * .8 + d[1] * 6], [m[0] - d[1] * b * .1 - d[0] * 4, m[1] + d[0] * b * .1 - d[1] * 4]]), 4)
  const { p: n, t: g } = along(q, .9), z = w.at(-1) + 1; ink(L([[n[0] - g[1] * z, n[1] + g[0] * z], [n[0] + g[1] * z, n[1] - g[0] * z]]), 4)
}
// Foliage: overlapping round clusters [x, y, radius] from the back to the front, each with a few leaf strokes.
const crown = (cs, list) => each(list.length, i => {
  const [x, y, q, tufts = 3] = list[i], n = Math.max(6, Math.round(q / 13)); r(cs[i % cs.length], PUFF(Array.from({ length: n }, (_, k) => pol(x, y, q * .86 * (1 + .06 * (k % 3 - 1)), k * 360 / n + i * 17)), .36))
  for (const [a, s] of [[-140, .42], [-40, .4], [60, .36]].slice(3 - tufts)) { const [u, v] = pol(x, y, q * s, a + i * 23), h = Math.min(20, q * .22); ink(O([[u - h, v + h * .3], [u - h * .4, v - h * .5], [u + h * .2, v + h * .3]]), 4); ink(O([[u + h * .2, v + h * .3], [u + h * .8, v - h * .4], [u + h * 1.4, v + h * .4]]), 4) }
})
// A mosaic of fitted patches: f maps u, v from 0 to 1 to the page; cells share jittered corners and are drawn in a little.
const mosaic = (c, f, cols, rows, gap = .82, wild2 = .3) => { const g = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => f((i + (i && i < cols ? wild2 * Math.sin(i * 12.9 + j * 78.2) : 0) + (j % 2 && i && i < cols ? .25 : 0)) / cols, (j + (j && j < rows ? wild2 * Math.sin(i * 39.3 + j * 11.1) : 0)) / rows))); each(rows, j => each(cols, i => { const q = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], m = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4), s = q.map(v => [m[0] + (v[0] - m[0]) * gap, m[1] + (v[1] - m[1]) * gap]); r(c, B(s.flatMap((v, k) => { const n = s[(k + 1) % 4], o = s[(k + 3) % 4]; return [[v[0] + (o[0] - v[0]) * .2, v[1] + (o[1] - v[1]) * .2], [v[0] + (n[0] - v[0]) * .2, v[1] + (n[1] - v[1]) * .2]] }))) })) }
// Several shapes grown together: one area with one heavy contour around all of them and no line where they join.
const turned2 = sh => { const p = sample(sh), a = p.reduce((q, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return q + x * v - u * y }, 0); return a < 0 ? p.reverse() : p }
const mv = (sh, x, y, k = 1, rot = 0) => { const c = Math.cos(rot * Math.PI / 180) * k, n = Math.sin(rot * Math.PI / 180) * k; return sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(x + v[i] * c - v[i + 1] * n, y + v[i] * n + v[i + 1] * c); return q }) }
const fuse = (c, list, w = 7) => { const all = list.flatMap(q => P(turned2(q))); ink(all, 2 * w); r(c, all, 0); return all }
// A clothed upper body: trunk and arms in one line, the arms' edges drawn in from the armpit; arms: { t: shoulder elbow wrist, w: half widths,
// pose, k: size, turn and dir of the hand }.
const figure = (c, trunk, arms, w = 5.5, skin = 'S') => {
  const list = arms.map(a => ({ k: 1, turn: 0, dir: 1, w: [30, 26, 20], ...a, t: typeof a.t === 'string' ? a.t.split(' ').map(v => v.split(',').map(Number)) : a.t }))
  const face2 = a => { const [e, h] = [a.t.at(-2), a.t.at(-1)]; return Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI + 90 }
  for (const a of list) if (a.pose && a.under) hand(a.t.at(-1)[0], a.t.at(-1)[1], a.k, face2(a) + a.turn, a.pose, a.dir, skin)
  fuse(c, [trunk, ...list.map(a => T(a.t, a.w))], w)
  for (const a of list) {
    for (const side of [-1, 1]) { const q = []; for (let i = 0; i <= 10; i++) { const u = (side === (a.dir2 ?? 1) ? .16 : .36) + i * (side === (a.dir2 ?? 1) ? .084 : .064), { p, t } = along(a.t, u), f = u * (a.w.length - 1), n = Math.min(a.w.length - 2, Math.floor(f)), z = a.w[n] + (a.w[n + 1] - a.w[n]) * (f - n); q.push([p[0] - t[1] * z * side, p[1] + t[0] * z * side]) } ink(O(q), 5) }
    const { p: m, t: d } = along(a.t, .5), z = a.w[1]; ink(L([[m[0] - d[1] * z * .85, m[1] + d[0] * z * .85], [m[0] - d[1] * z * .1 - d[0] * 8, m[1] + d[0] * z * .1 - d[1] * 8]]), 4)
    if (a.pose && !a.under) hand(a.t.at(-1)[0], a.t.at(-1)[1], a.k, face2(a) + a.turn, a.pose, a.dir, skin)
  }
}
// Bricks showing where the plaster has come off: rows of [first, how many], half a brick out of step.
const patch = (x, y, rows, w = 84, h = 40, cs = 'OR') => rows.forEach(([a, n], j) => each(n, i => r(cs[(i + j) % cs.length], Q(x + (a + i) * w, y + j * h, w, h), 4)))
// A dog sitting sideways, facing right, feet on y 0; c coat, c2 markings; `up` lifts the head, `more` draws collar and patches in front.
const sitting = (c, c2, up, more) => {
  bold(() => {
    r(c2, B('-100,-10! -150,-4 -196,-24 -226,-66! -190,-62 -150,-52 -100,-60!'))
    fuse(c, [B('60,-170! 118,-170! 132,-80 132,-42 158,-26 164,0! 88,0! 80,-60!')], 9)
    fuse(c, [B('46,-310! 92,-252 110,-180 98,-120 60,-40! 40,-10 30,0! -96,0! -136,-40 -140,-110 -112,-190 -74,-250 -48,-310!'), B('0,-190! 82,-160! 82,-80 78,-40 106,-28 114,0! 28,0! 12,-60!')], 9)
    ink(O('-14,-136 -70,-124 -90,-70 -64,-24 -8,-18'), 6); r(c, B('-34,-28! 14,-38 44,-22 46,0! -40,0!'), 5); ink(L('16,-18 18,-2'), 4); ink(L('82,-16 84,-2'), 4); ink(O('86,-236 64,-200 70,-160'), 5)
    more?.()
    at('h', 14, -336, 1.04, -up, () => {
      fuse(c, [B('-62,-10 -52,-58 -10,-80 34,-68 54,-40! 74,-32 106,-28 120,-6! 122,24 100,46 62,54! 30,74 -20,70 -56,40')], 9)
      r('S', B('54,-40! 74,-32 106,-28 120,-6! 122,24 100,46 62,54! 40,30 40,-10!'), 5)
      dot(112, -14, 15, 12); ink(O('112,24 92,32 72,22'), 5); eye(30, -30, 8.5); ink(O('14,-46 30,-54 46,-46'), 5)
      r(c2, B('-24,-60! -58,-48 -84,4 -72,56 -40,66! -14,34 -4,-20!'))
    })
  }, 4)
}
// The same dog with its tail held up clear of the ground: a dog sitting sideways, facing right, feet on y 0; c coat, c2 markings; `up` lifts the head, `more` draws collar and patches in front.
const sittingyB = (c, c2, up, more) => {
  bold(() => {
    r(c2, B('-90,-14! -150,-14 -196,-54 -212,-120 -196,-178! -172,-150 -160,-104 -138,-78 -104,-76!'))
    fuse(c, [B('60,-170! 118,-170! 132,-80 132,-42 158,-26 164,0! 88,0! 80,-60!')], 9)
    fuse(c, [B('46,-310! 92,-252 110,-180 98,-120 60,-40! 40,-10 30,0! -96,0! -136,-40 -140,-110 -112,-190 -74,-250 -48,-310!'), B('0,-190! 82,-160! 82,-80 78,-40 106,-28 114,0! 28,0! 12,-60!')], 9)
    ink(O('-14,-136 -70,-124 -90,-70 -64,-24 -8,-18'), 6); r(c, B('-34,-28! 14,-38 44,-22 46,0! -40,0!'), 5); ink(L('16,-18 18,-2'), 4); ink(L('82,-16 84,-2'), 4); ink(O('86,-236 64,-200 70,-160'), 5)
    more?.()
    at('h', 14, -336, 1.04, -up, () => {
      fuse(c, [B('-62,-10 -52,-58 -10,-80 34,-68 54,-40! 74,-32 106,-28 120,-6! 122,24 100,46 62,54! 30,74 -20,70 -56,40')], 9)
      r('S', B('54,-40! 74,-32 106,-28 120,-6! 122,24 100,46 62,54! 40,30 40,-10!'), 5)
      dot(112, -14, 15, 12); ink(O('112,24 92,32 72,22'), 5); eye(30, -30, 8.5); ink(O('14,-46 30,-54 46,-46'), 5)
      r(c2, B('-24,-60! -58,-48 -84,4 -72,56 -40,66! -14,34 -4,-20!'))
    })
  }, 4)
}
// ---- side views (journeyA)
// A palm whose fronds hang over in clear layers: lower ones first, the upper ones over them.
const palmJA = (x, y, h, lean, q, w = 24, fr = [[-164, .86, 'M', 1.1], [-16, .86, 'M', 1.1], [-138, .98, 'G', .9], [-42, .98, 'G', .9]]) => at('palm', x, y, 1, 0, () => { const t = [[0, 0], [lean * .25, -h * .5], [lean, -h]], n = Math.round(h / 64); r('O', T(t, [w * 1.25, w, w * .8], 0, 1, false)); each(n, i => { const { p: v, t: d } = along(t, (i + .8) / (n + .8)), k = w * (1.1 - i / n * .35); ink(O([[v[0] - k * .8, v[1] - 5], [v[0], v[1] + 6], [v[0] + k * .8, v[1] - 5]]), 4) }); for (const [a, l, c, d] of fr) frond(lean, -h, a, q * l, c, d); r('R', E(lean - 17, -h + 14, 21)); r('R', E(lean + 22, -h + 18, 21)) })
// A field stone, round above, a little uneven, its foot curved into the ground.
const stoneJA = (c, x, y, w, h, line = 1) => { r(c, B([[x - w * .5, y - h * .12], [x - w * .42, y - h * .7], [x - w * .08, y - h], [x + w * .34, y - h * .8], [x + w * .5, y - h * .2], [x + w * .3, y + h * .06], [x - w * .3, y + h * .08]])); if (line) ink(O([[x + w * .08, y - h * .74], [x + w * .24, y - h * .6], [x + w * .3, y - h * .4]]), 4) }
// ---- journeysA: the skin over round things without corners, and a tyre built with it: tread in the outline, rim set back, spokes.
const sampleJsA = sh => { const out = []; let c = [0, 0]; for (const [o, ...v] of sh) { if (o === 'Z') continue; if (o === 'C') for (let k = 1; k <= 30; k++) { const t = k / 30, u = 1 - t; out.push([0, 1].map(i => u * u * u * c[i] + 3 * u * u * t * v[i] + 3 * u * t * t * v[i + 2] + t * t * t * v[i + 4])) } else out.push(v); c = v.slice(-2) } return out }
const hullJsA = (...sh) => { const p = sh.flatMap(sampleJsA).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(q) } return h.slice(0, -1) }; return P([...half(p), ...half([...p].reverse())]) }
const tyreJsA = (p, x, z, q, w, { inner = .6, spokes = 5, sw = 11, tread = 0, turn = 0 } = {}) => {
  const n = side(p, z + w / 2), b = side(p, z - w / 2), o = hullJsA(b(E(x, -q, q * .9)), side(p, z - w * .42)(E(x, -q, q * .96)), side(p, z - w * .28)(E(x, -q, q)), n(E(x, -q, q))); r('E', o)
  if (tread) within(o, () => each(tread, i => { const a = i * 360 / tread, [u, v] = pol(x, -q, q, a), [s, t] = pol(x, -q, q, a + 5); ink(L([p(s, t, z - w * .14), p(u, v, z - w / 2)]), 5) }))
  r('E', n(E(x, -q, q))); r('S', n(E(x, -q, q * inner))); each(spokes, i => ink(n(L([pol(x, -q, q * .16, turn + i * 360 / spokes), pol(x, -q, q * inner, turn + i * 360 / spokes)])), sw)); r('R', n(E(x, -q, q * .2)))
}
// ---- helpers of the pages as revised
// Keeps the count of the areas in a group where a part was given up: a crumb off the page.
const gone = (c, n = 1) => each(n, () => r(c, Q(-80, -80, 6, 6)))
// A round puff of steam or smoke: n bulges around an oval, with a curl inside.
const puffball = (c, x, y, w, h, n = 9, turn = 0, curl = 1) => { r(c, PUFF(Array.from({ length: n }, (_, i) => { const t = (turn + i * 360 / n) * Math.PI / 180; return [x + w * Math.cos(t), y + h * Math.sin(t)] }), .4)); if (curl) ink(O([[x - w * .1, y + h * .5], [x - w * .42, y + h * .18], [x - w * .3, y - h * .3], [x + w * .12, y - h * .32], [x + w * .2, y + h * .02], [x - w * .04, y + h * .1]]), 5) }
// A lupin at the foot x, y: leaves at the foot and a spike of florets around the stem, large below, small on top.
const lupin = (x, y, h, c, c2, q = 62, bend = 14) => at('wild', x, y, 1, 0, () => {
  ink(O([[0, -40], [bend * .3, -h * .5], [bend, -h + q]]), 8); leaf(0, -h * .16, -28, q * 1.6, q * .6, 'G'); leaf(0, -h * .2, -152, q * 1.5, q * .56, 'G')
  const [u, v] = [bend, -h + q * .5], m = q * .4
  r(c, E(u, v - m * .6, m * .62, m)); r(c2, E(u, v + m * .7, m * .82))
  for (const [k, y2, z, d] of [[2, 1.9, .84, .66], [2, 3.1, .92, .82], [3, 4.3, .92, 1.3]]) each(k, i => r((i + k + Math.round(y2)) % 2 ? c2 : c, E(u - bend * y2 * .1 + (i * 2 / (k - 1) - 1) * m * d, v + m * y2 + (k === 3 && i === 1 ? m * .3 : 0), m * z, m * z * 1.08)))
})
// A dense clump of broad leaves that covers the feet of flowers, x, y the middle of its foot.
const clump = (x, y, k = 1, f = 1, c = 'G') => at('clump', x, y, [k * f, k], 0, () => r(c, B([[-160, 10, 1], [-150, -50], [-180, -116, 1], [-112, -80], [-92, -40, 1], [-80, -80], [-90, -132, 1], [-30, -90], [-20, -40, 1], [4, -84], [36, -142, 1], [50, -84], [56, -40, 1], [90, -84], [152, -106, 1], [132, -50], [150, 10, 1]].map(([u, v, k]) => Object.assign([u, v], { corner: !!k })))))
// The stem and two long leaves of a reed; its head is drawn by the page.
const reed = (x, y, h, b, f = 1) => at('reed', x, y, 1, 0, () => {
  const blade = (u, v, w) => r('G', B([[-14 * f, 10, 1], [u * .5 - w * f, -v * .55], [u, -v, 1], [u * .5 + w * f, -v * .45], [20 * f, 10, 1]].map(([a, c, k]) => Object.assign([a, c], { corner: !!k }))))
  blade(-86 * f, h * .82, 12); r('G', T([[0, 10], [b * .3, -h * .5], [b, -h]], [15, 15, 14], 0, 1, false)); blade(78 * f, h * .62, 12)
})
// A poppy seen from the side, a closed cup on its stem; the foot at x, y, the middle of the cup h above it.
const cupPoppy = (x, y, h, k, turn, c, c2) => at('wild', x, y, 1, 0, () => {
  ink(O([[0, 0], [2, -h * .5], [6, -h + 34 * k]]), 8); leaf(2, -h * .22, -28, 81 * k, 31 * k, 'G'); leaf(2, -h * .31, -152, 74 * k, 28 * k, 'G')
  at('poppy', 8, -h, k, turn, () => { r(c2, B('-50,0! -66,-36 -42,-62 -14,-54 6,-68 32,-58 60,-44 50,0!')); r('Y', E(-2, -22, 20, 16)); r(c, B('2,36! -34,32 -62,6 -66,-24 -44,-38 -18,-24 4,8!')); r(c, B('-10,37! -8,8 14,-20 44,-38 66,-22 62,8 36,32 12,38!')); ink(O('-22,14 -36,0 -44,-14'), 4); ink(O('20,16 34,2 44,-14'), 4) })
})
// A low bush that sits on the ground, its foliage in rounds of different size; v: three kinds.
const shrub = (c, x, y, w, h, v = 0) => {
  r(c, PUFF(['-.5,0 -.48,-.42 -.24,-.8 .1,-.92 .4,-.58 .5,0', '-.5,0 -.4,-.52 -.06,-.62 .16,-.94 .46,-.5 .5,0', '-.5,0 -.38,-.7 0,-.88 .38,-.62 .5,0'][v].split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [x + a * w, y + b * h] }), .3, true))

  for (const [a, b] of v === 1 ? [[-.2, -.3], [.18, -.52]] : [[-.12, -.5], [.22, -.28]]) ink(O([[x + a * w - 13, y + b * h + 5], [x + a * w, y + b * h - 7], [x + a * w + 13, y + b * h + 5]]), 4)
}
// keeps the ids of areas that are no longer drawn, whatever draws them
const hide16 = draw => within(Q(-9000, -9000, 2, 2), draw)
// five broad spokes and a hub on the face of a wheel, each spoke an area
const spokes16 = (p, x, z, q, inner, turn = 0, w = 15) => { const n = side(p, z), m = q * inner; at('spokes', 0, 0, 1, 0, () => each(5, i => r('Y', n(mv(Q(0, -w, m * .98, 2 * w), x, -q, 1, turn + i * 72)), 6))); at('hub16', 0, 0, 1, 0, () => r('R', n(E(x, -q, m * .42)))) }
export default [
scene('steamtrain', 'Mountain Steam Train', () => {
  bg('K')
  pen(4, () => {
    r('L', P('-20,900 -20,520 60,420 170,560 240,520 420,900')); r('S', P('60,420 -20,520 -20,560 30,530 70,580 110,530 156,548'))
    r('L', P('720,900 980,480 1080,570 1230,250 1390,520 1520,430 1520,900')); within(P('720,900 980,480 1080,570 1230,250 1390,520 1520,430 1520,900'), () => { r('S', P('1230,220 1060,520 1150,480 1200,560 1260,470 1320,548 1390,520 1400,420')); r('S', P('980,440 880,650 950,600 990,650 1060,560')) })
    ink(L('1230,250 1262,400'), 4)
    land('M', '-10,850 260,780 560,850 900,790 1200,850 1510,770')
    each(3, i => fir([1165, 1300, 1450][i], [970, 990, 990][i], [270, 380, 330][i], i % 2 ? 'M' : 'G', 'G', 3))
  })
  land('G', '-10,960 400,900 900,944 1150,930 1510,918')
  const p = view(-37, 13, 2300, 1.12, 590, 1190), s = side(p, 150), f = end(p, 430), ring = (x, q, y = -350) => end(p, x)(E(0, y, q))
  land('S', [p(-1500, 28, -320), p(-600, 28, -320), p(200, 28, -320), p(1100, 28, -320)])
  at('bank', 0, 0, 1, 0, () => land('M', [p(-1500, 28, 300), p(-600, 28, 300), p(200, 28, 300), p(1100, 28, 300)]))
  each(13, i => { const x = -900 + i * 165; const z0 = i < 7 ? 266 : 250; r('B', quad(p, [x, 28, z0], [x + 62 + (i < 7 ? 34 : 0), 28, z0], [x + 62 + (i < 7 ? 34 : 0), 28, -215], [x, 28, -215]), 5) })
  for (const z of [-115, 115]) r('E', quad(p, [-1700, 0, z], [1300, 0, z], [1300, 28, z], [-1700, 28, z]), 5)
  bold(() => {
    // steam
    // one plume, growing and thinning out as it trails back
    r('S', PUFF('-60,-60 360,-60 420,70 340,180 235,215 130,300 -20,285 -60,200', .32)); ink(O('60,232 128,226 172,176'), 5); ink(O('246,146 312,126 336,66'), 5); ink(O('20,90 40,40 96,28'), 5)
    at('smoke', 0, 0, 1, 0, () => {
      r('L', PUFF('400,20 470,-50 640,-60 690,30 640,120 560,190 450,196 385,120', .34)); ink(O('462,136 530,132 574,84'), 5)
      r('S', PUFF('640,40 730,-24 812,40 830,130 770,204 672,196 606,130', .36)); ink(O('676,96 690,58 730,44'), 5)
      r('L', PUFF('770,140 850,116 912,170 906,240 842,280 762,250 736,190', .36)); ink(O('780,182 798,160 832,156'), 5)
      r('S', PUFF('850,228 910,214 950,258 950,322 900,344 842,300', .38))
      r('L', PUFF('892,330 930,292 990,300 1006,350 990,400 900,400', .36))
    })
    // the dark space under the tender
    at('shadow', 0, 0, 1, 0, () => r('B', quad(p, [-1300, -205, 80], [-430, -205, 80], [-430, -96, 98], [-1300, -96, 98])))
    // tender
    r('G', s(P('-1150,-420 -500,-420 -500,-150 -1150,-150'))); r('E', quad(p, [-1150, -420, 150], [-500, -420, 150], [-500, -420, -150], [-1150, -420, -150])); r('E', s(B('-1100,-420! -1020,-490 -900,-470 -800,-500 -660,-470 -540,-420!')))
    for (const x of [-590, -810]) { r('K', hullJsA(side(p, 110)(E(x, -72, 72)), side(p, 126)(E(x, -72, 72)))); r('R', side(p, 126)(E(x, -72, 44))) }
    r('R', s(Q(-1150, -160, 660, 40)))
  }, 4)
  bold(() => {
    // far front wheel, frame
    r('K', hullJsA(side(p, -90)(E(330, -60, 60)), side(p, -120)(E(330, -60, 60))))
    r('B', quad(p, [-440, -205, 80], [450, -205, 80], [450, -96, 98], [-440, -96, 98]))
    for (const [x, q] of [[-290, 108], [-50, 108]]) { r('K', hullJsA(side(p, 110)(E(x, -q, q)), side(p, 124)(E(x, -q, q)))); r('Y', side(p, 124)(E(x, -q, q * .7))); each(6, i => ink(side(p, 124)(L([pol(x, -q, 28, i * 60 + 20), pol(x, -q, q * .7, i * 60 + 20)])), 7)); r('R', side(p, 124)(E(x, -q, 30))) }
    for (const [x, q] of [[118, 50], [392, 56]]) { r('K', hullJsA(side(p, 110)(E(x, -q, q)), side(p, 124)(E(x, -q, q)))); r('Y', side(p, 124)(E(x, -q, q * .58))) }
    // cab
    r('R', s(P('-430,-590 -110,-590 -110,-190 -430,-190'))); r('R', end(p, -110)(P('-165,-590 165,-590 165,-190 -165,-190')))
    // the running board on both sides of the boiler
    at('deck', 0, 0, 1, 0, () => r('S', quad(p, [-110, -212, 175], [470, -212, 175], [470, -212, -175], [-110, -212, -175])))
    // boiler
    r('G', hullJsA(ring(-110, 128), ring(20, 128))); r('Y', hullJsA(ring(16, 132), ring(70, 132))); r('G', hullJsA(ring(70, 128), ring(204, 128))); r('Y', hullJsA(ring(200, 132), ring(254, 132))); r('E', hullJsA(ring(254, 134), ring(430, 134)))
    r('E', ring(430, 134)); r('L', ring(432, 100)); at('strap', 0, 0, 1, 0, () => within(ring(432, 100), () => { for (const v of [-404, -296]) r('Y', f(P([[130, v - 21], [-30, v - 11], [-62, v], [-30, v + 11], [130, v + 21]]))) })); ink(ring(432, 100), 6); r('Y', f(E(0, -350, 32))); for (const v of [-404, -296]) for (const u of [14, 58]) ink(f(E(u, v, 6)), 2, true); each(8, i => { const [u, v] = pol(0, -350, 117, i * 45 + 22), q = p(430, v, -u); dot(q[0], q[1], 5) });
    // rivets on the bands, and a short handrail on each ring
    for (const [x, q] of [[43, 132], [227, 132], [408, 134]]) each(7, i => { const [u, v] = pol(0, -350, q, 180 - 58 + i * 19), [s, t] = p(x, v, -u); dot(s, t, 5) })
    for (const [a, b] of [[-86, -14], [98, 172], [286, 372]]) { ink(L([p(a, -396, 126), p(b, -396, 126)]), 7); for (const x of [a + 8, b - 8]) { const [u, v] = p(x, -396, 128); dot(u, v, 8) } }
    // running board and cylinder
    // the rods lie high, close under the running board: one couples the two big wheels, one runs into the back of the cylinder
    at('rods', 0, 0, 1, 0, () => { r('E', side(p, 160)(P('-296,-170 -296,-142 -44,-142 -44,-170'))); at('guide', 0, 0, 1, 0, () => r('B', side(p, 171)(P('-40,-186 200,-186 200,-120 -40,-160')))); r('S', side(p, 172)(P('-52,-172 -52,-140 196,-102 196,-134'))); r('Y', hullJsA(end(p, 150)(E(-160, -118, 26)), end(p, 190)(E(-160, -118, 26)))); for (const x of [-290, -50]) r('Y', side(p, 174)(E(x, -156, 20))) })
    gone('B'); r('R', side(p, 175)(Q(-440, -212, 880, 34)))
    r('G', hullJsA(end(p, 186)(E(-160, -118, 52)), end(p, 326)(E(-160, -118, 52)))); r('Y', end(p, 326)(E(-160, -118, 52))); r('E', end(p, 328)(E(-160, -118, 20)))
    // rods of the earlier drawing: only their ids
    gone('E'); gone('S'); gone('Y', 2)
    // beam, buffers, cowcatcher
    r('L', end(p, 470)(Q(-178, -214, 356, 76))); for (const u of [-110, 110]) { r('E', hullJsA(end(p, 470)(E(u, -176, 24)), end(p, 520)(E(u, -176, 24)))); r('E', end(p, 520)(E(u, -176, 32))) }
    for (const g of [-1, 1]) each(5, i => { const a = t => p(476, -138, g * 170 * (1 - t)), b = t => p(500 + 190 * t, -24, g * 185 * (1 - t)), u = i / 5, v = (i + 1) / 5; r(i % 2 ? 'Y' : 'R', P([a(u), a(v), b(v), b(u)])) })
    // chimney, dome, bell
    r('E', cyl(p, 345, 0, -470, 40, -640, 56)); r('Y', cyl(p, 345, 0, -470, 62, -492, 50)); r('E', cyl(p, 345, 0, -640, 78, -672, 78)); r('B', level(p, -672)(E(345, 0, 56)))
    r('R', cyl(p, 150, 0, -470, 62, -530, 56)); r('Y', B([...[-56, -40, 0, 40, 56].map((x, i) => { const q = p(150, -536, 0); return [q[0] + x * 1.02, q[1] + [6, -40, -62, -40, 6][i]] })]))
    const [bx, by] = p(-20, -478, 0); r('Y', B(`${bx - 34},${by - 6}! ${bx - 22},${by - 30} ${bx - 18},${by - 62} ${bx},${by - 78} ${bx + 18},${by - 62} ${bx + 22},${by - 30} ${bx + 34},${by - 6}!`)); dot(bx, by + 3, 9)
    // lamp
    r('R', hullJsA(end(p, 398)(E(0, -512, 40)), end(p, 452)(E(0, -512, 40)))); r('S', end(p, 452)(E(0, -512, 30)))
    // cab windows, roof
    const win = s(RR(-330, -540, 160, 170, 24)); r('K', win); within(win, () => { const [hx, hy] = p(-236, -440, 150); r('G', B([[hx - 80, hy + 110], [hx - 60, hy + 50], [hx, hy + 38], [hx + 60, hy + 54], [hx + 80, hy + 120]])); face(hx + 6, hy + 6, .82, 0, 1, { hair: 'B', top: () => { r('R', B('-54,-28! -58,-70 -20,-92 36,-84 50,-44!')); r('E', B('-56,-32! 0,-50 50,-46! 76,-34 66,-22! 0,-32 -52,-14!')) } }) }); ink(win, 7)
    r('K', end(p, -108)(B('-138,-486! -138,-526 -122,-552 -98,-560 -74,-552 -58,-526 -58,-486!')))
    r('Y', s(Q(-400, -330, 250, 90)));
    r('B', hullJsA(...[-460, -70].map(x => end(p, x)(B('-190,-580! -150,-630 0,-660 150,-630 190,-580!'))))); r('E', end(p, -70)(B('-190,-580! -150,-630 0,-660 150,-630 190,-580! 0,-606')))
  }, 5)
  // foreground: lupins and grass
  // a lupin of pointed florets in tiers, two daisies and grass; they stand in the meadow, which runs on below and beside them
  const spire = (x, y, h, w) => at('spire', x, y, 1, 0, () => { r('G', T([[0, 0], [4, -h * .3], [0, -h * .5]], [16, 15, 15], 0, 1, false)); leaf(-4, -14, -162, w * .84, w * .36, 'G'); leaf(4, -14, -18, w * .84, w * .36, 'G')
    const c = (a, b) => Object.assign([a, b], { corner: true })
    // tier by tier from the foot up, each with three or four pointed florets that hang over the one below
    for (const [u, v, q, m, col] of [[.56, .2, .5, 4, 'L'], [.74, .38, .43, 3, 'Y'], [.9, .57, .34, 3, 'L']]) { const y0 = -h * u, low = -h * v, e = 2 * q * w / m, pts = [c(-q * w * .62, y0), [-q * w * 1.04, (y0 + low) / 2 - 8]]; for (let i = 0; i < m; i++) { pts.push(c(-q * w + e * (i + .5), low + 10 * (1 - Math.abs((i + .5) / m * 2 - 1)))); if (i < m - 1) pts.push(c(-q * w + e * (i + 1), low - 22)) } pts.push([q * w * 1.04, (y0 + low) / 2 - 8], c(q * w * .62, y0)); r(col, B(pts)); for (let i = 1; i < m; i++) ink(L([[-q * w + e * i, low - 22], [(-q * w + e * i) * .86, low - 36]]), 4) }
    r('Y', B([c(0, -h * 1.1), [w * .17, -h * .94], c(w * .2, -h * .78), c(0, -h * .72), c(-w * .2, -h * .78), [-w * .17, -h * .94]])) })
  const daisyJ = (x, y, h, q, c, c2, b) => at('daisyj', x, y, 1, 0, () => { ink(O([[0, 0], [b * .3, -h * .5], [b, -h]]), 9); leaf(3, -4, -24, 88, 46, 'G'); leaf(-3, -4, -156, 88, 46, 'G'); bloom(b, -h, q, 8, c, c2, .86, b) })
  hide16(() => { spire(132, 1478, 212, 150); daisyJ(340, 1478, 92, 58, 'R', 'Y', -8); daisyJ(548, 1482, 78, 58, 'Y', 'R', 10); grass(742, 1482, 100, 4, 'G', .9); at('tulipj', 900, 1484, 1, 0, () => { ink(L('0,0 2,-40'), 9); leaf(3, -4, -20, 88, 46, 'G'); leaf(-3, -4, -160, 88, 46, 'G'); r('R', B('-24,-76! -12,-62 2,-80! 16,-62 28,-76! 34,-44 2,-24 -30,-44')) }) })
  // one clump of meadow flowers in the corner: leaves, and out of them daisies and a tulip at different heights
  bold(() => at('posy', 0, 0, 1, 0, () => { r('G', B('20,1560! 60,1440 200,1400 340,1420 440,1440 510,1560!')); clump(70, 1540, 1.3); clump(400, 1560, 1.2, -1); clump(240, 1570, 1.3)
    at('tulip16', 470, 1420, 1, 12, () => { r('R', B('-46,-52! -22,-26 0,-66! 22,-26 46,-52! 50,0 30,36 0,44 -30,36 -50,0')); ink(O('-16,-22 -12,4 -16,24'), 4); ink(O('16,-22 12,4 16,24'), 4) })
    bloom(352, 1392, 58, 8, 'S', 'Y', .92, 10); bloom(112, 1352, 74, 8, 'R', 'Y', .9, -12); bloom(232, 1446, 70, 8, 'Y', 'R', .94, 6) }), 3)
  for (const [x, y] of [[760, 1446], [880, 1482]]) ink(O([[x - 22, y - 18], [x - 6, y], [x, y - 30], [x + 6, y], [x + 24, y - 16]].map(q => Object.assign(q, { corner: true }))), 5)
}),
scene('biplane', 'Barnstorming Biplane', () => {
  bg('K'); pen(4, () => {
    cumulus(200, 170, 290, 0); cumulus(1400, 620, 230, 1)
    land('M', '-10,1120 200,1060 480,1110 800,1086 1120,1110 1510,1050')
    r('G', P('-20,1160 1520,1150 1520,1530 -20,1530'))
    // rows of the field run to one point on the horizon
    each(6, i => r('Y', P([620 + (i - 2.5) * 166 - 41, 620 + (i - 2.5) * 166 + 41, 620 + (i - 2.5) * 520 + 130, 620 + (i - 2.5) * 520 - 130].map((x, k) => [x, k < 2 ? 1156 : 1530]))))
    r('B', P('196,1060 244,1060 254,1174 186,1174')); crown(['G'], [[166, 1036, 56], [276, 1040, 54], [220, 984, 66]])
    // the barn with its silo
    at('barn', 1150, 1290, 1.05, 0, () => {
      at('silo', 34, -14, 1, 0, () => { r('E', B('150,0! 150,-250! 160,-300 200,-318 240,-300 250,-250! 250,0!')); for (const y of [-240, -170, -100]) ink(O([[150, y], [200, y + 12], [250, y]]), 4) })
      at('barnside', 0, 0, 1, 0, () => { r('R', P('126,0 126,-160 226,-172 226,-14')); r('B', P('0,-290 84,-236 190,-250 104,-302')); r('B', P('84,-240 142,-150 250,-166 190,-250')) })
      r('R', P('-130,0 -130,-160 -84,-236 0,-286 84,-236 130,-160 130,0')); r('S', P('-154,-150 -98,-250 0,-310 98,-250 154,-150 124,-158 78,-230 0,-276 -78,-230 -124,-158'))
      r('S', Q(-60, -116, 120, 116)); ink(L('-60,-116 60,0'), 6); ink(L('60,-116 -60,0'), 6); r('Y', Q(-28, -212, 56, 56))
    })
  })
  // the plane comes towards us: two equal wings, one above the other, the body running back behind the engine to a thin tail
  at('plane', -76, 122, 1, -8, () => {
    const p = view(-54, 21, 2700, 1.12, 790, 690), cq = (l, ...k) => B(l.map((q, i) => Object.assign([...q], { corner: k.includes(i) })))
    const wing = (y, x0) => { const f = sh => warp(sh, (u, v) => p(x0 - v, y - 10 * Math.sin(Math.PI * v / 200), u)), top = RR(-500, 0, 1000, 200, 70), low = sh => warp(sh, (u, v) => p(x0 - v, y + 20, u)); r('R', hull(f(top), low(top))); r('Y', f(top)); within(f(top), () => { for (const [a, b] of [[-520, -330], [330, 520]]) r('R', P([p(x0 + 10, y, a), p(x0 + 10, y, b), p(x0 - 220, y, b), p(x0 - 220, y, a)])); for (const u of [-420, -240, -140, 140, 240, 420]) ink(L([p(x0, y, u), p(x0 - 200, y, u)]), 4) }); ink(f(top), 6) }
    const ring = (x, y, ry, rz) => warp(E(0, 0, rz, ry), (u, v) => p(x, y + v, -u))
    // the body: x, middle, half height, half width
    const S = [[170, -20, 104, 100], [60, -24, 102, 96], [-80, -30, 98, 88], [-220, -36, 88, 74], [-360, -42, 72, 56], [-500, -50, 52, 36], [-640, -58, 30, 18], [-700, -62, 14, 9]]
    const skin = l => { const rs = l.map(s => ring(...s)), pts = []; rs.forEach((s, i) => { if (i) pts.push(hull(rs[i - 1], s)) }); return pts }
    const strut = (a, b, k = 15) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[1] - a[1]) / n * k, v = (a[0] - b[0]) / n * k; r('S', P([[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]])) }
    bold(() => {
      // tailplane, wheels on their legs, lower wing
      r('Y', cq([p(-470, -40, -20), p(-530, -40, -90), p(-590, -40, -250), p(-740, -40, -262), p(-790, -40, -210), p(-790, -40, 210), p(-740, -40, 262), p(-590, -40, 250), p(-530, -40, 190), p(-470, -40, 20)], 0, 9)); ink(L([p(-690, -40, 256), p(-690, -40, 20)]), 5)
      at('gear', 0, 0, 1, 0, () => { strut(p(90, 250, -120), p(90, 250, 120)); for (const z of [-120, 120]) { strut(p(-30, 112, z * .75), p(80, 250, z)); strut(p(190, 60, z * .3), p(100, 250, z)) } })
      for (const z of [-130, 130]) wheel3(p, 90, z, 68, 44, { y: 250, hub: 0, inner: .62 })
      wing(84, 130)
    }, 4)
    fuse('R', skin(S), 7)
    // ribs of the body, and a stripe behind the cockpit
    for (const [x, y, a, b] of []) ink(O(Array.from({ length: 9 }, (_, i) => { const t = (-66 + i * 13) * Math.PI / 180; return p(x, y - a * Math.sin(-t), b * Math.cos(t)) })), 5)
    bold(() => { r('Y', cq([p(-420, -106, 0), p(-490, -176, 0), p(-560, -222, 0), p(-630, -220, 0), p(-668, -170, 0), p(-676, -72, 0), p(-610, -92, 0), p(-520, -98, 0)], 0, 5)); ink(L([p(-604, -218, 0), p(-612, -98, 0)]), 5) }, 4)
    // a painted band along the side, narrowing with the body
    { const on = (s, a) => p(s[0], s[1] + s[2] * Math.sin(a * Math.PI / 180), s[3] * Math.cos(a * Math.PI / 180)); r('S', cq([...S.slice(0, 7).map(s => on(s, -24)), ...S.slice(0, 7).map(s => on(s, 4)).reverse()], 0, 6, 7, 13)); at('belly', 0, 0, 1, 0, () => r('E', P([...S.slice(0, 7).map(s => on(s, 4)), ...S.slice(0, 7).map(s => on(s, 62)).reverse()]))) }
    // cockpit: the opening with its padded rim, the pilot in it, a small windscreen in front
    const [cx, cy] = p(-240, -118, 0), RX = 104, RY = 40, TU = 17, el = (kx, dy, a) => { const c = Math.cos(a), n = Math.sin(a), co = Math.cos(TU * Math.PI / 180), si = Math.sin(TU * Math.PI / 180); return [cx + RX * kx * c * co - RY * n * si, cy + dy + RX * kx * c * si + RY * n * co] }
    const arc = (kx, dy, a, b) => Array.from({ length: 17 }, (_, i) => el(kx, dy, (a + (b - a) * i / 16) * Math.PI / 180))
    bold(() => { r('B', P([...arc(1.12, 0, 180, 360), ...arc(1.12, 0, 0, 180)])); r('E', P([...arc(.9, 4, 180, 360), ...arc(.9, 4, 0, 180)])) }, 3)
    const x = cx - 2, y = cy - 98, edge = arc(.94, 0, 0, 180)
    within(P([...edge, [cx - 200, cy - 60], [cx - 200, cy - 400], [cx + 200, cy - 400], [cx + 200, cy]]), () => bold(() => r('U', cq([[x - 84, y + 190], [x - 72, y + 88], [x - 32, y + 58], [x, y + 52], [x + 34, y + 58], [x + 72, y + 92], [x + 84, y + 200]], 0, 6)), 3))
    bold(() => {
      r('P', cq([[x - 30, y + 62], [x - 100, y + 34], [x - 160, y + 60], [x - 226, y + 22], [x - 214, y + 78], [x - 160, y + 104], [x - 100, y + 84], [x - 30, y + 104]], 0, 3, 4, 7)); ink(O([[x - 60, y + 70], [x - 110, y + 62], [x - 160, y + 80]]), 4)
      face(x, y, .98, 0, 1, { style: 'none', eyes: 'none', mouth: 1, top: () => { r('B', B('-34,50! -60,10 -58,-48 -20,-80 26,-78 50,-46 52,-34! 10,-38 -24,-34! -30,0 -22,44!')); r('M', RR(-24, -38, 82, 38, 17)); ink(O('-57,-24 -40,-22 -24,-20'), 9) } })
      r('P', cq([[x - 48, y + 48], [x, y + 72], [x + 46, y + 52], [x + 50, y + 82], [x + 2, y + 104], [x - 52, y + 80]], 0, 2, 3, 5))
      r('B', P([...arc(1, -8, -4, 184), ...arc(1.1, 30, 184, -4)]))
    }, 4)
    bold(() => {
      // round engine cowling, propeller and spinner
      r('U', hull(ring(150, -20, 108, 108), ring(250, -20, 108, 108))); r('E', ring(252, -20, 104, 104)); r('S', ring(253, -20, 78, 78)); each(8, i => { if (i < 2) return; const [a, b] = pol(0, 0, 46, i * 45 + 22), [c, d] = pol(0, 0, 62, i * 45 + 22); ink(L([p(254, -20 + b, -a), p(254, -20 + d, -c)]), 7) })
      const f = sh => warp(sh, (u, v) => p(290, -20 + v, -u)); for (const t of [28, 208]) r('B', f(mv(B('0,-16! 60,-30 130,-32 180,-20 192,0 180,20 130,26 60,18 0,16!'), 0, 0, 1, t)))
      { const [u, v] = p(290, -20, 0); r('R', E(u, v, 38, 40)) }
    }, 4)
    // four long struts from wing to wing; two short ones stand on the shoulders of the body
    bold(() => { for (const z of [-432, 432]) for (const x of [-30, 110]) strut(p(x, 86, z), p(x, -433, z)) }, 3)
    bold(() => { for (const z of [-60, 60]) strut(p(80, -104, z), p(90, -433, z * 1.5)) }, 3)
    bold(() => wing(-446, 130), 4)
  })
  // sunflowers at the edge of the field
  bold(() => {
    const sunflower = (x, y, h, q, bend, turn, one) => { ink(O([[x, y], [x + bend * .4, y - h * .5], [x + bend, y - h]]), 11); leaf(x + bend * .2, y - h * .3, -158, q * 1.3, q * .7, 'G', true); one ? gone('G') : leaf(x + bend * .3, y - h * .42, -20, q * 1.3, q * .7, 'G', true); at('sun', x + bend, y - h, 1, turn, () => { each(11, i => r('Y', PET(0, 0, i * 360 / 11, q * .3, q * 1.06, q * .46, .5))); r('B', E(0, 0, q * .44)); each(5, i => ink(L([pol(0, 0, q * .3, i * 72), pol(0, 0, q * .4, i * 72)]), 4)) }) }
    at('foot', 0, 0, 1, 0, () => { r('M', B('-20,1540! -20,1330! 60,1320 170,1370 280,1430 390,1540!')); r('M', B('1520,1540! 1520,1320! 1430,1330 1330,1390 1240,1440 1140,1540!')) })
    sunflower(80, 1540, 250, 92, 10, 8); sunflower(255, 1540, 150, 86, 14, 30, 1); sunflower(1250, 1540, 172, 84, -10, 12, 1); sunflower(1440, 1540, 230, 90, -14, 0)
  }, 3)
}),
scene('bicycle', 'Bicycle with Flowers', () => {
  bg('S')
  pen(4, () => {
    // wall with a shuttered window, climbing rose
    patch(700, 690, [[0, 1], [-.5, 2], [0, 2]], 84, 40, 'Y'); patch(1330, 60, [[0, 3], [.5, 2], [0, 1]], 84, 40, 'Y'); patch(870, 130, [[0, 2], [.5, 2], [1, 1]], 84, 40, 'Y'); patch(1416, 690, [[.5, 2], [0, 2], [.5, 1]], 84, 40, 'Y')
    r('Y', Q(170, 40, 420, 560)); r('K', Q(210, 80, 340, 480)); ink(L('380,80 380,560'), 10); ink(L('210,330 550,330'), 10); r('M', B('210,84! 330,84! 326,180 290,270 210,306!')); r('M', B('550,84! 430,84! 434,180 470,270 550,306!')); ink(O('270,122 262,190 236,260'), 4); ink(O('490,122 498,190 524,260'), 4)
    at('rod', 0, 0, 1, 0, () => { r('R', RR(212, 66, 336, 32, 8)); r('R', E(210, 82, 21)); r('R', E(550, 82, 21)) })
    for (const x of [0, 590]) { r('M', Q(x, 40, 170, 560)); r('G', Q(x + 26, 70, 118, 498)); each(17, k => ink(L([[x + 42, 102 + k * 27], [x + 128, 102 + k * 27]]), 4)) }
    r('Y', Q(150, 596, 470, 34))
    // paving
    r('E', Q(-10, 1256, 1520, 270)); ink(L('-10,1370 1510,1370'), 4); each(6, i => { const u = (y, q) => 750 + (q - 2.7) * (330 + (y - 1370) * .5); ink(L([[u(1370, i), 1370], [u(1510, i), 1510]]), 4) })
  })
  const W = 1030, A = [420, W], C = [1100, W], q = 262, bb = [680, W + 16], seat = [585, 700], head = [985, 650]
  bold(() => {
    for (const [x, y] of [A, C]) { r('E', [...E(x, y, q), ...F(E(x, y, q - 42), x)]); gone('S') }
  }, 3)
  for (const [x, y] of [A, C]) each(16, i => ink(L([pol(x, y, 58, i * 22.5 + 6), pol(x, y, q - 62, i * 22.5 + 6)]), 4))
  bold(() => {
    // mudguards, carrier
    r('M', SEC(420, W, q - 6, q + 36, 190, 301)); r('M', SEC(1100, W, q - 6, q + 36, 208, 326))
    r('E', T([[420, W], [500, 890], [590, 764]], [16, 16, 16], 0, 1, false)); ink(L('330,722 336,744'), 9)
    r('E', RR(196, 690, 392, 34, 14)); r('R', B('214,688! 210,600 232,572 330,562 410,572 432,606 430,688!')); r('U', B('212,650! 320,638 430,650! 430,612! 320,600 212,612!')); ink(O('300,564 306,630 300,686'), 5)
    // the far crank and its pedal, up behind the frame
    at('farcrank', 0, 0, 1, 0, () => { r('R', T([[684, W + 16], [728, 908]], [16, 15])); r('O', RR(692, 888, 112, 36, 14)) })
    // frame
    const tube = (a, b, w) => r('U', T([a, b], [w, w], 0, 1, false))
    tube([1002, 690], [680, W + 10], 20); r('U', T([[990, 640], [860, 740], [740, 850], [630, 870]], [17, 17, 17, 17], 0, 1, false)); tube([580, 680], [684, W + 20], 19); r('E', T([[562, 620], [584, 700]], [15, 15], 0, 1, false))
    r('U', T('1000,690 1030,800 1062,930 1100,1030', [19, 18, 16, 15], 0, 1, false)); r('U', T('968,580 1004,704', [24, 24], 0, 1, false))
    r('R', E(420, W, 34)); r('R', E(1100, W, 30))
    // chain guard, crank, pedals
    r('M', B([[400, W - 34], [660, W - 70], [750, W - 10], [740, W + 70], [660, W + 86], [400, W + 26]])); r('Y', E(682, W + 14, 52)); each(5, i => { const [u, v] = pol(682, W + 14, 34, i * 72); dot(u, v, 8) })
    r('R', T([[684, W + 16], [640, W + 154]], [16, 15])); r('B', RR(584, W + 142, 112, 36, 14))
    // saddle
    r('B', B('452,622! 470,580 530,574 600,586 680,596 700,616! 640,634 590,640 540,662 480,656')); ink(O('478,600 540,598 640,612'), 4); 
    // handlebar with the far grip behind, and a round bell
    at('farbar', 0, 0, 1, 0, () => { r('E', T('980,600 994,512 962,412 864,352 800,368', [16, 16, 16, 16, 16], 0, 1, false)); r('O', T('826,360 760,380 708,418', [22, 22, 21])) })
    r('E', T('980,600 972,520 930,462 850,448 780,468', [16, 16, 16, 16, 16], 0, 1, false)); r('B', T('822,450 762,470 716,506', [22, 22, 21])); at('clamp', 984, 604, 1, 13, () => r('M', RR(-37, -20, 74, 40, 12))); r('R', E(906, 436, 37, 36)); ink(O('886,430 894,412 912,408'), 5); dot(906, 436, 6)
  }, 4)
  // rear crate with folded cloth, front basket with flowers
  bold(() => {
    ink(L('1030,610 1080,610'), 10); ink(L('1112,714 1112,732'), 9)
    leaf(1090, 470, -150, 190, 84, 'G', true); leaf(1250, 470, -28, 180, 80, 'G', true); leaf(1140, 420, -112, 200, 84, 'G', true); leaf(1210, 420, -62, 190, 80, 'G', true); 
    bloom(1290, 390, 88, 9, 'P', 'Y', .86, 20); bloom(1050, 384, 84, 9, 'Y', 'R', .86, -20)
    r('R', B('1100,300! 1130,340 1170,300! 1206,340 1240,300! 1236,390 1212,440 1170,450 1128,440 1104,390')); r('O', B('1100,300! 1096,380 1130,440 1170,450! 1140,390 1130,340')); r('O', B('1240,300! 1246,380 1212,440 1170,450! 1204,390 1206,340'))
    bloom(1230, 474, 76, 7, 'L', 'Y', .84, 8); bloom(1110, 482, 74, 7, 'O', 'Y', .84, -10)
    r('B', B('1040,520! 1300,520! 1270,700 1258,716! 1082,716! 1070,700')); 
  }, 4)
  const bk = B('1040,520! 1300,520! 1270,700 1258,716! 1082,716! 1070,700'); within(bk, () => { ink(L('1064,620 1276,620'), 5); each(6, i => { ink(L([[1078 + i * 37, 574], [1080 + i * 36, 614]]), 5); ink(L([[1096 + i * 32, 628], [1098 + i * 31, 676]]), 5) }) }); ink(bk, 6); r('Y', RR(1026, 508, 288, 38, 18))
  // the cat sits sideways and looks up at the flowers; the tail grows from the rump and curls up behind
  bold(() => at('cat', 228, 1462, 1.12, 0, () => {
    r('O', T('-60,-26 -124,-22 -160,-62 -152,-120 -122,-160 -132,-204 -168,-214', [27, 26, 25, 24, 23, 21, 17]))
    fuse('O', [B('40,-150! 84,-150! 92,-70 88,-34 112,-22 118,0! 56,0! 48,-60')], 6)
    fuse('O', [B('56,-290! 78,-236 88,-180 74,-120 40,-40! 30,-14 20,0! -80,0! -112,-40 -114,-100 -92,-170 -60,-230 -40,-290!'), B('10,-170! 62,-150! 60,-80 54,-36 82,-24 90,0! 20,0! 10,-60')], 6)
    r('S', B('16,-236! 70,-240! 77,-196 64,-160 48,-136! 28,-164 14,-204'))
    ink(O('-10,-128 -58,-116 -74,-66 -50,-22 -6,-18'), 6); r('O', B('-24,-26! 20,-34 44,-20 46,0! -30,0!'), 5); ink(L('20,-16 22,-2'), 4); ink(L('62,-14 64,-2'), 4)
    for (const t of ['-76,-186 -54,-178 -40,-164', '-94,-146 -72,-140 -56,-128', '-98,-104 -86,-100']) ink(O(t), 5)
    at('h', 14, -312, 1.04, -20, () => {
      r('O', B('10,-46! 34,-96 74,-136! 88,-84 62,-28!')); ink(O('46,-70 60,-94 72,-106'), 4)
      r('O', B('-56,30 -68,-10 -50,-48 0,-64 44,-54 64,-32 76,-10 80,8! 76,34 54,52 20,62 -26,56'))
      r('O', B('-62,-10! -78,-80 -66,-140! -22,-104 16,-58! -20,-46')); r('S', B('-48,-44! -58,-84 -54,-112! -26,-86 -6,-62! -28,-52'), 4)
      gone('S'); gone('S')
      ink(E(40, -15, 7, 15), 2, true); dot(72, -5, 9, 8); ink(O('74,4 70,20 52,24'), 5); for (const t of ['44,24 4,16', '44,36 8,40']) ink(L(t), 4)
    })
    r('R', B('-46,-272! 0,-250 54,-272! 66,-246! 6,-216 -60,-244!'))
  }), 4)
}),
scene('campertrip', 'Camper by the Lake', () => {
  bg('K'); pen(4, () => {
    r('Y', E(136, 138, 78)); cumulus(640, 210, 300, 1)
    at('peak', 0, 0, 1, 0, () => r('M', P('700,640 960,240 1240,576 1240,640')))
    r('E', P('990,640 1110,420 1240,200 1520,560 1520,660')); r('S', P('960,240 860,394 920,410 966,400 1010,350 1040,380 1064,365')); r('S', P('1240,200 1130,388 1196,340 1240,400 1290,330 1350,372 1364,358'));
    r('E', P('-20,640 90,470 230,600 330,540 480,650')); land('G', '-10,640 400,620 900,632 1510,610'); r('U', Q(-10, 680, 1520, 260)); for (const t of ['1410,740 1450,733 1490,742', '20,760 60,753 100,762']) ink(O(t), 4)
  })
  pen(5, () => { fir(1450, 712, 250, 'G', 'M', 3); fir(50, 910, 420, 'M', 'G', 3) })
  land('G', '-10,900 300,890 900,896 1510,880'); land('M', '-10,1210 500,1194 1000,1206 1510,1180')
  at('van', 0, -46, 1, 0, () => {
    const W = [390, 1080], y = 1070
    bold(() => {
      // raised roof: canvas between the body and the lid, hinged at the front
      const canvas = P('300,500 300,300 990,470 990,500'); r('S', canvas); within(canvas, () => {
        const x = [280, 400, 520, 640, 760, 1000]; each(5, i => r(i % 2 ? 'S' : 'O', B([[x[i], 260], [x[i + 1], 260], [x[i + 1] - 12, 400], [x[i + 1] + 8, 520], [x[i] + 8, 520], [x[i] - 12, 400]].map((q, k) => Object.assign(q, { corner: ![2, 5].includes(k) })))))
        short(P('300,330 930,484 300,484'), () => { for (const t of ['326,320 336,380 328,440', '366,330 356,380 362,420', '446,350 456,400 448,440', '486,372 476,410 480,436', '566,396 574,430 568,456', '606,410 598,440 602,460', '690,436 696,456 690,476']) ink(O(t), 4) }, 16)
      }); ink(canvas, 6)
      r('Y', T([[276, 284], [640, 378], [1004, 470]], [31, 31, 31]))
    }, 5)
    for (const x of W) within(Q(0, 900, 1500, 190), () => ink(E(x, 1090, 134), 4, true))
    bold(() => {
      for (const x of W) { r('E', E(x, y + 6, 114)); r('S', E(x, y + 6, 80)); r('Y', E(x, y + 6, 46)); at('hubcap', 0, 0, 1, 0, () => r('O', E(x, y + 6, 21), 5)) }
      const arch = x => [['L', x + 126, 1090], ...ARC(x, 1090, 126, 0, -180).slice(1)]
      const body = [...O('150,1090! 136,980 134,800 146,620 168,554 212,512 290,494 600,484 1000,488 1120,506 1200,560 1262,680 1300,780 1322,900 1322,1000 1310,1090!'), ...arch(1080), ...arch(390), ['Z']]
      r('O', body)
      within(body, () => { r('S', B('100,440! 1400,440! 1400,848! 1260,812 1100,782 920,772! 100,772!')); r('S', Q(60, 976, 1400, 140)) })
      ink(body, 6)
      // roof gutter, windows with curtains, doors
      ink(O('158,573 500,560 1000,562 1160,572 1216,586'), 6)
      for (const [x, w] of [[200, 210], [446, 210]]) { const g = RR(x, 604, w, 140, 26); r('K', g); within(g, () => { for (const f of [0, 1]) r('R', B([[x + (f ? w + 9 : -9), 590, 1], [x + (f ? w - 90 : 90), 590, 1], [x + (f ? w - 74 : 74), 660], [x + (f ? w - 30 : 30), 720], [x + (f ? w + 9 : -9), 734, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))) }); ink(g, 6) }
      { const g = RR(706, 604, 190, 140, 26); r('K', g); within(g, () => { r('R', B('690,590! 790,590! 782,660 740,712 690,730!')); r('R', B('912,590! 812,590! 820,660 862,712 912,730!')) }); ink(g, 6) }
      { const g = B('956,612! 1112,612! 1152,676 1172,744! 956,744!'); r('K', g); within(g, () => { r('B', B('968,760! 972,668 988,646 1024,646 1040,668 1046,760!')); at('steer', 0, 0, 1, 0, () => { r('S', T([[1096, 690], [1166, 776]], [15, 15])); r('E', E(1086, 686, 20, 47, 22)) }) }); ink(g, 6) } at('screen', 0, 0, 1, 0, () => r('K', B('1174,614! 1226,614! 1262,682 1284,746! 1216,746! 1200,676')));
      ink(L('682,562 682,1088'), 6); ink(L('922,562 922,1088'), 6); at('grip', 0, 0, 1, 0, () => { r('E', RR(832, 800, 74, 38, 17)); r('E', RR(938, 800, 74, 38, 17)) }); ink(O('1220,750 1240,860 1230,960 1216,1060'), 6)
      for (const x of W) r('O', [...ARC(x, 1090, 160, 180, 360), ...ARC(x, 1090, 126, 360, 180).map((v, i) => i ? v : ['L', ...v.slice(1)]), ['Z']])
      // lamp, bumpers, mirror
      r('Y', B('1282,846! 1322,850 1340,884 1336,924 1310,944! 1288,930 1276,890')); r('Y', RR(128, 860, 34, 90, 12)); r('E', RR(1222, 1032, 142, 70, 28)); r('E', RR(100, 1032, 148, 70, 28))
    }, 5)
    at('fl', 590, 872, .92, 0, () => { each(8, i => r('S', PET(0, 0, i * 45, 20, 84, 52, .62))); r('Y', E(0, 0, 28)) }); bloom(762, 904, 58, -6, 'Y', 'R', 1, 10)
  })
  // the shore with a pair of ducks; camp chair and fire on the grass
  bold(() => r('U', B('740,1530! 800,1450 900,1390 1060,1340 1220,1290 1380,1262 1530,1256! 1530,1530!')), 3)
  for (const t of ['1080,1484 1140,1472 1200,1484', '1400,1330 1440,1322 1490,1332', '1330,1500 1390,1490 1450,1502']) ink(O(t), 5)
  bold(() => { for (const [x, y, k, f, c] of [[1210, 1420, 1, -1, 'G'], [922, 1464, .8, -1, 'Y']]) at('duck', x, y, [k * f, k], 0, () => {
    r(c === 'G' ? 'E' : 'Y', B('-150,-70! -120,-52 -60,-66 0,-60! 30,-50 60,-80! 110,-64 124,-20 90,14 10,26 -70,20 -120,-20')); r(c === 'G' ? 'Y' : 'O', B('112,-136! 152,-130 180,-110! 152,-90 110,-88!'))
    r(c, B('46,-70! 60,-100 50,-140 84,-174 122,-150 124,-110 108,-90 110,-62! 80,-52')); dot(96, -136, 6.5); if (k > .9) at('collar', 0, 0, 1, 0, () => r('S', B('44,-90! 78,-80 112,-88! 116,-56! 80,-42 36,-58!')))
    r(c === 'G' ? 'B' : 'O', B('40,-44! 10,-50 -40,-46 -104,-40! -70,-4 -10,6 30,-10')); ink(O('10,-24 -20,-18 -50,-24'), 4) }) }, 4)
  // a folding chair with cloth for the back and the seat
  bold(() => at('dirchair', 172, 1470, 1.06, 0, () => {
    r('B', T('-108,-306 -100,-120', [16, 16], 0, 1, false)); r('B', T('108,-306 100,-120', [16, 16], 0, 1, false))
    r('O', B('-122,-312! 0,-300 122,-312! 116,-226! 0,-214 -116,-226!')); ink(O('-60,-284 -20,-278 20,-278'), 4)
    r('B', T('100,0 -104,-120', [16, 16], 0, 1, false)); r('B', T('-100,0 104,-120', [16, 16], 0, 1, false)); dot(0, -60, 8)
    r('O', B('-120,-142! 0,-130 120,-142! 116,-96! 0,-84 -116,-96!'))
    r('B', RR(-144, -210, 74, 34, 14)); r('B', RR(70, -210, 74, 34, 14))
  }), 4)
  bold(() => at('fire', 540, 1466, 1, 0, () => {
    r('O', B('-86,-30! -116,-100 -84,-170! -56,-136! -60,-200 -14,-250! 0,-200 40,-160! 56,-186! 108,-110 84,-30!')); r('Y', B('-44,-30! -56,-80 -20,-120 -10,-160! 24,-120 50,-80 40,-30!'))
    r('B', T('-112,-24 96,-60', [19, 19])); r('B', T('-96,-60 112,-24', [19, 19])); ink(E(108, -25, 8, 12), 5)
    for (const [x, w, h] of [[-136, 88, 60], [136, 90, 62], [-62, 84, 52], [70, 86, 50], [4, 88, 58]]) stoneJA('E', x, 14, w, h, 0)
  }), 4)
  bold(() => { grass(1440, 1530, 130, 4, 'G', .8); gone('G') }, 3)
}),
scene('classiccar', 'Sunday Drive', () => {
  bg('K'); pen(4, () => {
    r('Y', E(250, 250, 120)); cumulus(620, 230, 330, 0); cumulus(1040, 350, 250, 1)
    r('U', Q(-10, 600, 1520, 470)); r('G', B('900,602! 1010,540 1130,500 1270,480 1400,430 1520,420! 1520,602!')); ink(O('1380,446 1420,490 1430,540'), 4)
    // a lighthouse on the headland
    r('S', P('1386,440 1400,300 1444,300 1458,440')); r('R', P('1394,384 1450,384 1446,340 1398,340')); r('Y', Q(1402, 258, 40, 44)); r('R', P('1392,260 1422,222 1452,260'))
    // the village under the lighthouse
    at('village', 0, 0, 1, 0, () => { for (const [x, y, w, h, c, q] of [[1120, 570, 84, 62, 'S', 'R'], [1296, 538, 80, 60, 'S', 'R'], [1210, 560, 92, 78, 'Y', 'O']]) { r(c, Q(x - w / 2, y - h, w, h)); r(q, P([[x - w * .62, y - h], [x, y - h - w * .56], [x + w * .62, y - h]])); ink(Q(x - 9, y - 30, 18, 30), 2, true) } })
    // a sailing boat off the coast, gulls
    at('sail', 152, 742, 1, 0, () => { r('S', B('-6,-60! -6,-330! -60,-190 -104,-60!')); r('R', B('18,-60! 14,-290! 84,-200 100,-60!')); ink(L('4,-344 4,-40'), 7); r('O', B('-122,-44! 0,-34 132,-52! 104,0 84,16! -84,16! -110,-8')) })
    for (const [x, y, k] of [[334, 446, .9], [1200, 130, .7], [880, 170, .8]]) at('gull', x, y, k, -8, () => ink(O('-60,-6 -34,-30 0,0! 30,-34 64,-14'), 6 / k))
    for (const t of ['1390,690 1440,682 1490,692', '40,800 100,792 160,802']) ink(O(t), 4)
  })
  // the beach between the sea and the road
  pen(5, () => { r('S', B('-20,934! 60,926 140,936 300,920 760,930 1200,922 1360,934 1440,924 1520,932! 1520,1070! -20,1070!')); gone('S', 7) })
  r('M', Q(-10, 1050, 1520, 60)); r('S', Q(-10, 1100, 1520, 420)); pen(5, () => { for (const x of [330, 760, 1190]) r('Y', P([[x, 1330], [x + 230, 1330], [x + 214, 1366], [x - 24, 1366]])) })
  at('car', 0, 30, 1, 0, () => {
    const W = [392, 1112], y = 1086, q = 122
    // luggage on the roof rack
    at('rack', -78, -36, 1, 0, () => bold(() => {
      r('O', RR(490, 366, 264, 144, 22)); for (const x of [552, 692]) r('S', Q(x - 17, 366, 34, 144)); at('casegrip', 0, 0, 1, 0, () => r('Y', RR(566, 306, 112, 64, 20))); ink(RR(600, 342, 44, 14, 5), 3, true)
      r('G', RR(768, 420, 206, 90, 44)); r('S', E(930, 465, 43, 44)); ink(O('934,466 940,452 920,448 910,466 926,486 950,474'), 5); ink(L('830,422 830,508'), 12)
      for (const x of [530, 720, 900]) ink(L([[x, 540], [x, 626]]), 12); r('Y', RR(446, 504, 550, 38, 14))
    }, 4))
    // wheels in their dark arches
    for (const x of W) within(Q(0, 900, 1500, 218), () => ink(E(x, 1096, 142, 140), 4, true))
    bold(() => { for (const x of W) { r('E', E(x, y, q)); r('S', E(x, y, 88)); r('Y', E(x, y, 54)); at('hub', 0, 0, 1, 0, () => r('R', E(x, y, 24), 5)) } r('E', Q(548, 1106, 408, 30)) }, 4)
    bold(() => {
      const arch = x => [['L', x + 134, 1118], ...ARC(x, 1104, 134, 6, -186).slice(1)]
      const body = [...O('150,1118! 122,1070 112,1000 122,930 160,860 226,806! 310,706 410,616 520,564 650,546 780,556 880,606 950,686 992,768! 1110,752 1230,756 1340,782 1404,846 1424,950 1416,1050 1396,1118!'), ...arch(1112), ...arch(392), ['Z']]
      r('R', body)
      within(body, () => { r('S', B('60,940! 240,944 392,958 560,952 750,974! 880,964 1112,958 1300,946 1480,950! 1480,1010! 1260,1000 1060,1000 880,1008 742,1026! 560,1002 340,990 60,996!')) }); ink(body, 6)
      // glass in one frame, posts between
      const glass = B('300,776! 360,698 440,634 540,602 640,592 760,600 846,642 900,704 932,772!'); r('K', glass)
      within(glass, () => { r('B', B('410,790! 414,706 440,684 496,684 520,706 528,790!')); r('B', B('614,790! 618,700 644,678 700,678 722,700 730,790!')) })
      // steering wheel on its column, which goes down behind the sill
      within(glass, () => at('steer', 0, 0, 1, 0, () => { r('S', T([[772, 712], [868, 800]], [15, 15])); r('E', E(774, 706, 20, 54, -20)) }))
      ink(glass, 6); r('R', P('560,594 594,592 594,776 560,776')); r('R', P('820,622 846,636 872,776 840,776'))
      // belt line, door, handle
      ink(O('226,806 262,788 300,776'), 6); ink(L('932,772 992,768'), 6)
      ink(O('578,776 570,880 570,1010 582,1062 620,1080 760,1082 870,1080 906,1064 914,1030 900,920 872,776'), 5); r('Y', RR(602, 826, 96, 42, 18)); ink(O('1010,800 1130,784 1250,796'), 5); for (const x of [1040, 1080, 1120]) ink(O([[x, 852], [x - 8, 876], [x, 900]]), 5)
      for (const x of W) r('R', [...ARC(x, 1104, 166, 176, 364), ...ARC(x, 1104, 134, 364, 176).map((v, i) => i ? v : ['L', ...v.slice(1)]), ['Z']])
      // lamps, bumpers bent round the corners
      // the headlight from the side: a tapering housing on the fender, its glass a narrow oval at the front
      at('pod', 0, 0, 1, 0, () => r('E', B('1278,872! 1322,832 1376,814 1412,818! 1424,872 1412,926! 1376,930 1322,912')))
      r('Y', E(1414, 872, 25, 56)); gone('E'); r('O', B('116,900! 134,866 160,854! 180,890 172,944! 112,956!'))
      r('Y', B('1265,1040! 1400,1036 1446,1034 1470,1050 1470,1080 1446,1096 1400,1098 1278,1096! 1273,1068')); r('Y', B('239,1040! 120,1036 78,1034 54,1050 54,1080 78,1096 120,1098 226,1096! 231,1068'))
    }, 5)
  })
  land('M', '-10,1296 150,1306 330,1376 480,1452 600,1530', 1530)
  // a flowering plant: three stems and whole broad leaves that grow out of one foot
  at('plant', 0, 0, 1, 0, () => bold(() => {
    for (const t of ['178,1480 148,1400 92,1290', '196,1480 212,1420 232,1330', '214,1478 306,1446 392,1404']) r('G', T(t, [16, 16, 16], 0, 1, false))
    for (const [x, y, a, l, w] of [[184, 1478, 180, 168, 62], [208, 1480, 2, 172, 62], [184, 1476, -152, 150, 60], [206, 1474, -60, 104, 58], [196, 1484, -104, 92, 60]]) { leaf(x, y, a, l, w, 'G'); ink(L([pol(x, y, l * .24, a), pol(x, y, l * .7, a)]), 4) }
    bloom(84, 1278, 74, 8, 'P', 'Y', .84, -12); bloom(412, 1386, 58, 7, 'U', 'Y', .82, 14)
    at('poppy', 244, 1300, 1.2, 6, () => { r('R', B('-50,0! -66,-36 -42,-62 -14,-54 6,-68 32,-58 60,-44 50,0!')); r('Y', E(-2, -22, 20, 16)); r('O', B('2,36! -34,32 -62,6 -66,-24 -44,-38 -18,-24 4,8!')); r('O', B('-10,37! -8,8 14,-20 44,-38 66,-22 62,8 36,32 12,38!')); ink(O('-22,14 -36,0 -44,-14'), 4); ink(O('20,16 34,2 44,-14'), 4) })
  }, 3))
}),
scene('tallship', 'Under Full Sail', () => {
  bg('Y'); pen(4, () => { r('O', E(146, 384, 130)); cumulus(1326, 330, 470, 0, 'L'); at('cloud', 0, 0, 1, 0, () => cumulus(420, 216, 430, 1, 'L')); birds(880, 90, 1, 3); birds(1330, 460, .9, 2) })
  land('U', '-10,1010 400,1000 1000,1010 1510,1000', 1510, 4)
  at('ship', 706, 1130, 1.11, -3, () => {
    // rigging behind the sails
    // one stay from the after mast to the stern castle, two from the fore mast down to the bowsprit
    ink(L('-284,-556 -520,-262'), 5); ink(L('347,-700 652,-324'), 5)
    bold(() => {
      const sail = (x, y, w, h, c, k = 1) => { ink(L([[x - w - 24, y - 4], [x + w + 24, y + 4]]), 12); const e = 26 * k; r(c, B([[x - w, y], [x + w, y + 3], [x + w + e + 20, y + h * .5], [x + w + 12, y + h], [x, y + h - 30], [x - w - 12, y + h - 6], [x - w + e, y + h * .5]].map((q, i) => Object.assign(q, { corner: [0, 1, 3, 5].includes(i) })))); for (const t of k === 1.3 ? [.84] : [-.45, .1, .6]) ink(O([[x + w * t, y + 18], [x + w * t + e * .7, y + h * .3], [x + w * t + e, y + h * .55], [x + w * t + e * .5, y + h - 46]]), 4) }
      at('mast', 0, 0, 1, 0, () => { for (const [x, h] of [[-284, 650], [30, 850], [330, 742]]) r('B', P([[x - 17, -h], [x + 17, -h], [x + 20, -140], [x - 20, -140]])) })
      r('U', B('-267,-648! -238,-662 -206,-642 -168,-656! -176,-602 -208,-592 -238,-608 -267,-596!')); r('U', B('47,-848! 98,-868 146,-838 208,-858! 196,-798 146,-788 98,-810 47,-794!')); r('U', B('347,-740! 390,-758 428,-732 480,-748! 470,-694 428,-684 390,-702 347,-688!'))
      gone('S')
      // between the sails, and under the lowest down to the deck, one sees the masts
      sail(-274, -550, 80, 166, 'S'); sail(-274, -346, 86, 158, 'R', 1.1)
      sail(330, -648, 68, 146, 'S'); sail(330, -472, 74, 142, 'R'); sail(330, -302, 74, 112, 'S', 1)
      sail(30, -752, 94, 142, 'S'); sail(30, -580, 110, 158, 'R', 1.1); sail(30, -386, 110, 202, 'S', 1.3); at('sun', 52, -292, .74, 4, () => { r('O', STAR(0, 0, 98, 12, .7)); gone('O', 5); r('Y', E(0, 0, 38)) })
      // the jib on its stay from the masthead to the bowsprit, a broad band along its foot
      at('sprit', 0, 0, 1, 0, () => r('B', T('400,-186 540,-256 668,-322', [18, 17, 15])))
      const jib = B('468,-551! 556,-442! 646,-331! 566,-318 490,-282! 490,-410'); r('S', jib); within(jib, () => r('O', P('440,-386 660,-420 660,-240 440,-240'))); ink(jib, 6)
      // hull with stern castle and rail
      r('B', B('-520,-250! -350,-240! -340,-150! -100,-124 160,-128 330,-156 456,-210! 440,-110 396,0 320,84 200,132 -40,146 -290,136 -392,104 -440,60 -468,8!')); r('O', B('-346,-176! -100,-150 160,-154 330,-182 462,-238! 456,-206! 330,-152 160,-124 -100,-120 -342,-146!'))
      r('M', B('-494,-120! -340,-86 0,-66 300,-92 446,-156! 430,-90 414,-46! 300,-10 0,14 -340,-8 -479,-44!'))
      r('R', B('-468,8! -340,44 0,64 260,50 396,0! 330,84 200,140 -40,150 -290,140 -392,108 -440,62'))
      for (let x = -310; x < 440; x += 44) { const y = v => v + 12 * (1 - ((x - 20) / 330) ** 2) - (x > 280 ? (x - 280) * .16 : 0); ink(L([[x, y(-176)], [x, y(-148)]]), 5) }
      r('Y', RR(-536, -276, 200, 34, 14)); each(2, i => r('Y', RR(-484 + i * 66, -226, 48, 62, 14)))
      each(6, i => { const x = -322 + i * 116, m = -28 - 26 * (x / 330) ** 2; r('B', P([[x - 27, m - 21], [x + 27, m - 20], [x + 27, m + 22], [x - 27, m + 21]])) })
      // figurehead: the stem runs up under the bowsprit and ends in a great carved scroll
      fuse('O', [T('230,132 320,92 392,14 438,-80 464,-160 506,-196', [9, 16, 20, 23, 24, 22]), E(540, -194, 46)], 5)
      ink(O('500,-170 520,-222 562,-224 574,-184 546,-164 528,-184 542,-200'), 6); for (const t of ['448,-146 474,-132', '430,-96 458,-86', '406,-46 434,-34', '374,2 400,18']) ink(L(t), 5)
    }, 5)
    ink(O('-360,66 -200,86 20,94'), 4); ink(O('-60,112 100,112 210,98'), 4)
  })
  // the sea: rollers of different height, one breaking against the bow
  const wave = (x, y, w, h) => [Object.assign([x, y], { corner: true }), [x + w * .32, y - h * .46], [x + w * .6, y - h], [x + w * .84, y - h * .88], Object.assign([x + w * .95, y - h * .4], { corner: true }), [x + w * .78, y - h * .52], [x + w * .76, y - h * .2]]
  const sea = (c, list) => { const p = [Object.assign([-80, 1560], { corner: true })]; for (const v of list) p.push(...(v.length > 3 ? wave(...v) : [Object.assign([v[0], v[1]], { corner: true }), [v[0] + v[2] / 2, v[1] - 26]])); p.push(Object.assign([1600, list.at(-1)[1]], { corner: true }), Object.assign([1600, 1560], { corner: true })); r(c, B(p)); for (const [x, y, w, h] of list) { if (h) { ink(O([[x + w * .2, y - h * .1], [x + w * .44, y - h * .5], [x + w * .64, y - h * .7]]), 5); if (h > 90) ink(O([[x + w * .34, y - h * .06], [x + w * .52, y - h * .34], [x + w * .66, y - h * .46]]), 5) } ink(O([[x + w * .3, y + 30], [x + w * .55, y + 14], [x + w * .8, y + 32]]), 5) } }
  bold(() => {
    sea('K', [[-160, 1290, 290, 90], [130, 1300, 190], [320, 1300, 230, 60], [550, 1306, 240], [790, 1300, 220], [1010, 1310, 330, 170], [1340, 1290, 200], [1540, 1290, 200]])
    sea('U', [[-90, 1410, 380, 130], [290, 1430, 240], [530, 1420, 300, 80], [850, 1452, 380, 104], [1250, 1430, 190], [1440, 1420, 300, 100]])
  }, 3)
}),
scene('motorcycle', 'Open Road', () => {
  bg('Y'); pen(4, () => {
    r('O', E(330, 300, 170)); cumulus(790, 196, 420, 0)
    at('band', 0, 0, 1, 0, () => cumulus(120, 440, 420, 2))
    // far table mountains in the haze, then the near one with its layers
    at('haze', 0, 0, 1, 0, () => { r('L', B('404,690! 432,560 452,400! 540,384 700,392! 712,470 736,580 744,690!')); ink(O('443,470 560,462 711,466'), 4); ink(L('530,408 526,444'), 4); ink(L('640,408 644,442'), 4); ink(L('604,488 600,560'), 4); ink(L('668,520 674,590'), 4) })
    at('mesa', 190, 0, 1, 0, () => {
      const m = B('830,690! 858,470 878,270! 960,250 1160,262! 1186,392 1240,440! 1256,690!'); r('R', m)
      within(m, () => at('strata', 0, 0, 1, 0, () => { r('B', B('800,356! 930,344 1080,352 1300,344! 1300,398! 1080,404 930,396 800,408!')) })); ink(m, 4)
      for (const t of ['950,276 944,322', '1080,276 1086,322', '1070,440 1064,520', '1170,470 1178,560', '1130,560 1134,610']) ink(L(t), 4)
    })
    r('R', B('330,670! 360,600! 380,566! 500,556! 524,610! 560,660!')); ink(L('482,582 478,620'), 4); land('S', '-10,680 300,650 800,680 1510,640'); stoneJA('B', 590, 776, 128, 74); stoneJA('B', 1448, 812, 150, 92); stoneJA('B', 1366, 826, 78, 46, 0); stoneJA('B', 512, 786, 70, 40, 0); for (const [x, y, k] of [[940, 316, 1], [866, 396, .7]]) at('kite', x, y, k, -8, () => ink(O('-52,-6 -30,-26 0,0! 26,-30 56,-12'), 6 / k))
    at('cac', 146, 884, 1, 0, () => { r('G', B('-34,0! -34,-130 -100,-140 -116,-220 -90,-250 -62,-220 -50,-190 -34,-190! -34,-310 0,-350 34,-310 34,-150! 60,-150 66,-240 94,-262 118,-230 110,-130 34,-90! 34,0!')); for (const x of [-10, 12]) ink(L([[x, -290], [x, -60]]), 4) })
    at('foot', 0, 0, 1, 0, () => { stoneJA('B', 176, 918, 104, 62, 0); stoneJA('B', 92, 926, 126, 78) })
  })
  r('L', P('-20,1010 1520,900 1520,1330 -20,1440')); pen(5, () => { each(4, i => r('Y', P([[30 + i * 400, 1374 - i * 28], [230 + i * 400, 1360 - i * 28], [236 + i * 400, 1394 - i * 28], [34 + i * 400, 1409 - i * 28]]))) })
  at('moto', 766, 1120, 1.05, -4, () => {
    const W = [[-400, 0], [440, 0]]
    for (const [x, y] of W) { bold(() => { r('E', E(x, y, 208)); r('S', E(x, y, 138)) }, 5); each(12, i => ink(L([pol(x, y, 60, i * 30 + 9), pol(x, y, 118, i * 30 + 9)]), 4)) }
    bold(() => {
      // rear mudguard, rear light, far pipe
      r('R', B('-610,-40! -640,-120 -590,-220 -470,-262 -330,-240! -300,-200! -390,-216 -500,-190 -566,-110 -574,-20!'))
      r('O', B('-640,-130! -682,-132 -682,-88 -636,-80!'))
      // frame and rear fork
      r('E', T('-400,0 -250,-10 -110,30', [18, 18, 20])); 
      // the frame behind the engine, a side cover between bag and engine
      at('cover', 0, 0, 1, 0, () => { r('B', P('-140,-214 196,-214 196,-318 258,-340 310,-236 270,-196 208,-30 -140,-30')); r('Y', B('-330,-214! -100,-210! -96,-120 -120,-44! -200,-34 -290,-44!')); r('R', E(-206, -126, 62)) }); at('badge', 0, 0, 1, 0, () => r('Y', STAR(-206, -124, 48, 5, .52), 5))
      // engine: gearbox, crankcase, two cylinders in a V
      r('E', B('-190,-50! -200,60 -120,96 90,100 170,60 170,-20! 60,-60'))
      for (const [x, a, c] of [[-46, -17, 'K'], [66, 17, 'K']]) at('cyl', x, -30, 1, a, () => { r(c, B('-56,0! -56,-130! -62,-134 -52,-182 0,-200 52,-182 62,-134 56,-130! 56,0!')); each(5, i => ink(L([[-42, -20 - i * 27], [42, -20 - i * 27]]), 5)); })
      r('Y', E(10, 26, 56)); r('K', E(-128, 28, 40)); each(3, i => { const [u, v] = pol(-128, 28, 24, i * 120 - 30); dot(u, v, 5) }); each(6, i => { const [u, v] = pol(10, 26, 42, i * 60 + 10); dot(u, v, 5) }); ink(E(10, 26, 22), 5); each(3, i => ink(L([[92, 6 + i * 22], [136, 2 + i * 22]]), 6))
      // pipes
      r('K', T('150,-152 186,-126 194,-30 176,64 130,126 0,142 -200,142 -330,142', [17, 18, 18, 18, 19, 20, 26, 28], 0, 1, false)); at('flange', 154, -154, 1, 24, () => r('E', RR(-17, -30, 34, 60, 9))); r('K', B('-320,106! -560,100! -640,128 -640,160 -560,186! -320,178!')); ink(L('-560,140 -360,140'), 5)
      // footboard
      r('E', RR(110, 96, 110, 32, 12))
      // saddlebag, seat, tank
      r('B', B('-520,-200! -330,-214! -300,-60! -340,-34 -470,-30 -510,-60!')); r('O', B('-524,-206! -326,-220! -316,-140! -420,-116 -512,-128!')); r('B', Q(-444, -160, 36, 70)); dot(-426, -106, 6); ink(O('-486,-90 -420,-66 -340,-80'), 4)
      r('B', B('-500,-240! -470,-290 -390,-280 -330,-250 -240,-262 -130,-290 -60,-270! -70,-200! -200,-188 -340,-196 -470,-206!')); ink(O('-460,-250 -380,-244 -320,-222 -200,-230 -110,-250'), 5)
      r('R', B('-100,-196! -90,-280 0,-336 130,-340 220,-300 250,-230! 150,-190 20,-180!')); r('Y', B('-50,-236! 40,-300 170,-296 210,-256! 120,-262 40,-240!')); ink(E(70, -338, 34, 14), 6, true)
      // fork, front mudguard
      r('E', T('246,-330 330,-170 440,0', [22, 20, 18])); r('K', T('330,-170 380,-90 440,0', [29, 26, 23])); r('Y', E(440, 0, 32)); r('Y', E(-400, 0, 34))
      r('R', B('250,-110! 290,-200 400,-250 520,-236 610,-170 650,-90! 600,-100 540,-170 440,-196 350,-170 296,-90!'))
      // the far half of the handlebar, then lamp, handlebar, mirror
      at('far', 0, 0, 1, 0, () => { r('K', T('262,-320 300,-416 350,-448 420,-440', [16, 16, 16, 16], 0, 1, false)); r('B', T('398,-446 486,-420', [23, 23])); ink(L('362,-452 382,-512'), 8); r('O', E(390, -538, 46, 31, 10)); ink(L('368,-538 388,-550'), 4) })
      r('K', hull(E(306, -292, 30, 44, 8), E(372, -292, 26, 62, 6))); r('K', E(384, -292, 34, 66, 6)); r('Y', E(388, -292, 22, 50, 6)); ink(O('382,-326 376,-296 384,-262'), 4)
      r('K', T('260,-320 240,-420 170,-450 90,-430', [16, 16, 16, 16], 0, 1, false)); r('B', T('130,-444 40,-412', [23, 23])); ink(L('190,-444 170,-520'), 8); r('O', E(160, -548, 52, 34, -10)); ink(L('136,-552 160,-564'), 4)
    }, 5)
  })
  // rounded sandstone with its layers
  bold(() => {
    const a = B('500,1462! 512,1410 562,1376 640,1370 708,1388 748,1428 760,1462! 630,1474'), b = B('1010,1456! 1026,1390 1086,1342 1190,1328 1290,1344 1356,1394 1380,1456! 1190,1472')
    r('O', a); r('O', b)
    at('facet', 0, 0, 1, 0, () => { within(a, () => r('B', B('480,1418! 600,1428 700,1416 830,1426! 830,1560! 480,1560!'))); within(b, () => r('B', B('940,1398! 1080,1388 1220,1404 1480,1390! 1480,1560! 940,1560!'))); gone('R') })
    ink(a, 6); ink(b, 6); ink(O('1150,1358 1196,1350 1240,1356'), 5); ink(O('470,1478 560,1486 650,1482'), 5); ink(O('1120,1482 1260,1484 1400,1472'), 5)
    at('tussock', 0, 0, 1, 0, () => { grass(868, 1478, 104, 4, 'G', .8); grass(1452, 1500, 110, 3, 'G', .8) })
    grass(110, 1525, 126, 3, 'G', 1)
  }, 4)
}),
scene('scooter', 'Roman Scooter', () => {
  bg('O'); pen(4, () => {
    // door in a stone arch
    at('door', 914, 0, 1, 0, () => {
    r('S', ARCH(20, 120, 520, 1010)); r('G', ARCH(90, 200, 380, 930)); within(ARCH(90, 200, 380, 930), () => each(3, i => ink(L([[186 + i * 95, 180], [186 + i * 95, 1140]]), 5))); r('Y', E(420, 760, 24)); for (const [a, b] of [[-160, 1], [-132, 1], [-105, 1], [-75, 1], [-48, 1], [-20, 1]]) { const [x, y] = pol(280, 390, 206, a), [u, v] = pol(280, 390, 240, a); ink(L([[x, y], [u, v]]), 4) } for (const x of [22, 472]) each(4, i => x === 22 && i === 1 || ink(L([[x + 12, 520 + i * 160], [x + 54, 520 + i * 160]]), 4))
    })
    // window with shutters
    at('win', -700, -50, 1, 0, () => {
    r('S', Q(830, 90, 420, 460)); r('K', Q(870, 130, 340, 420)); ink(L('1040,130 1040,550'), 9); ink(L('870,300 1210,300'), 9); r('P', B('870,130! 1000,130! 980,220 870,280!')); r('P', B('1210,130! 1080,130! 1100,220 1210,280!'))
    for (const x of [700, 1250]) { r('G', Q(x, 100, 130, 440)); each(12, i => ink(L([[x + 26, 134 + i * 33], [x + 104, 134 + i * 33]]), 4)) }
    })
    // plaster fallen off the bricks
    patch(742, 200, [[0, 1], [-.5, 2], [0, 1]], 84, 40, 'RB'); patch(700, 612, [[0, 1], [-.5, 2], [0, 2]], 84, 40, 'RB'); patch(-42, 780, [[0, 2], [.5, 2], [0, 1]], 84, 40, 'RB'); patch(1330, 60, [[0, 2], [.5, 2], [1, 1]], 84, 40, 'RB')
  })
  // window box
  bold(() => at('box', -700, -56, 1, 0, () => { for (const [x, y, a] of [[806, 600, 160], [1276, 600, 20], [890, 500, -120], [1190, 500, -60]]) leaf(x, y, a, x === 806 ? 84 : 100, 64, 'G', true); at('mid', 0, 0, 1, 0, () => leaf(1043, 640, -90, 130, 110, 'G')); for (const [x, y, q, c] of [[850, 560, 74, 'R'], [1230, 556, 74, 'P'], [1040, 520, 80, 'S'], [945, 580, 70, 'Y'], [1140, 580, 70, 'Y']]) bloom(x, y - (c === 'S' ? 34 : 0), q, c === 'Y' ? -6 : c === 'P' ? 6 : c === 'S' ? -8 : 7, c, c === 'S' ? 'Y' : 'S', .92, x % 40); r('B', P('800,600 1280,600 1250,700 830,700')); r('G', B('900,600! 930,610 936,660 918,684! 892,664 884,640')); r('G', B('1130,600! 1170,612 1178,656 1160,682! 1132,664 1122,640')); ink(O('912,620 916,650'), 4); ink(O('1148,622 1154,650'), 4) }), 2)
  r('S', Q(-10, 1120, 1520, 400)); pen(4, () => { ink(L('-10,1230 1510,1230'), 4); ink(L('-10,1404 1510,1404'), 4); for (const [x, y, v, w] of [[60, 1120, 20, 1230], [420, 1120, 400, 1230], [1380, 1120, 1410, 1230], [230, 1230, 180, 1404], [1230, 1230, 1260, 1404], [820, 1404, 826, 1510], [1420, 1404, 1460, 1510]]) ink(L([[x, y], [v, w]]), 4) })
  at('vespa', 890, 1200, 1.2, 0, () => {
    bold(() => {
      at('stand', 0, 0, 1, 0, () => r('Y', B('-34,50! 0,50! -38,112 -40,134! -100,134! -98,114! -72,108!')))
      for (const x of [-250, 292]) { r('E', E(x, 30, 104)); r('S', E(x, 30, 56)); r('E', E(x, 30, 22)) }
      // spare wheel behind, carrier with a case
      r('E', T('-400,-250 -200,-262', [15, 15])); r('R', RR(-420, -384, 210, 124, 24)); r('Y', Q(-384, -384, 34, 124)); r('Y', Q(-280, -384, 34, 124)); at('grip', 0, 0, 1, 0, () => r('E', RR(-358, -426, 86, 44, 16))); ink(RR(-336, -406, 42, 18, 6), 3, true)
      // leg shield and floor
      r('M', B('190,-440! 244,-450! 276,-330 284,-210 270,-120! 200,-30 130,20 60,30! -140,34! -140,-14! 40,-16! 120,-50 172,-140 194,-280')); ink(O('214,-420 222,-280 204,-150 140,-50 70,-4'), 5)
      // body with the swelling side
      r('M', B('-92,34! -92,-50 -70,-150 -30,-236! -220,-250 -330,-226 -390,-120 -400,0! -368,22! -344,-24 -250,-54 -160,-24 -136,34!'))
      r('E', B('-326,-84! -318,-150 -260,-196 -160,-192 -102,-156! -118,-88! -180,-106 -240,-112 -290,-102!')); ink(O('-284,-152 -230,-168 -172,-160'), 5); ink(O('-278,-130 -230,-142 -178,-136'), 5)
      r('R', B('-356,-168! -404,-174 -432,-152 -432,-112 -404,-92 -356,-98!')); ink(L('-384,-152 -384,-114'), 4)
      // seat
      r('B', B('-340,-236! -350,-280 -280,-300 -180,-292 -120,-310 -30,-300 10,-270! -20,-232! -180,-240')); ink(O('-310,-262 -200,-262 -110,-272 -20,-264'), 4)
      // one bar through the headset, a grip at its end; headset with the lamp in front
      r('E', T('232,-500 160,-512 84,-504', [17, 17, 17], 0, 1, false)); r('B', T('100,-507 6,-486', [25, 25])); ink(O('196,-470 140,-466 96,-456 62,-440'), 9); dot(62, -440, 9); ink(L('226,-520 262,-616'), 8); r('K', E(276, -646, 48, 38, -10))
      r('M', B('186,-436! 176,-490 196,-532 250,-544 296,-524 300,-474 284,-436!')); r('Y', B('292,-534! 336,-524 338,-456 290,-442!')); ink(O('204,-470 230,-460 262,-464'), 5)
      // front mudguard
      r('M', B('176,30! 168,-60 214,-124 282,-140 356,-112 402,-50 410,34! 388,44! 374,-26 332,-66 284,-74 236,-58 206,-16 202,36!')); ink(O('216,-86 282,-112 344,-88'), 5)
      r('Y', B('206,-340! 240,-350! 246,-270 222,-240!')); r('E', B('-60,30! 110,30! 100,64! -50,64!'))
    }, 5)
  })
  // a lemon tree in its terracotta pot by the kerb
  bold(() => at('lemon', 160, 1470, .96, 0, () => {
    r('B', B('-26,-180! -20,-280 -26,-400! 26,-400! 20,-280 26,-180!'))
    crown(['G'], [[-70, -470, 84], [84, -480, 80], [6, -560, 92], [10, -420, 80]])
    for (const [x, y, a] of [[-96, -424, 20], [-6, -520, -10], [92, -436, 12], [30, -404, 24]]) { leaf(x, y - 24, -150, 44, 30, 'G'); r('Y', mv(B('0,-36! 24,-22 28,8 10,30 0,40! -10,30 -28,8 -24,-22'), x, y, 1, a)) }
    r('B', E(0, -186, 96, 20)); r('O', B('-104,-150! 104,-150! 84,-30 72,0! -72,0! -84,-30')); r('O', RR(-122, -196, 244, 58, 20))
    r('S', B('-98,-96! 0,-80 98,-96! 94,-60! 0,-44 -94,-60!'))
  }), 4)
}),
scene('tractor', 'Harvest Tractor', () => {
  bg('K'); pen(4, () => {
    r('Y', E(1020, 190, 90)); cumulus(330, 200, 340, 0); cumulus(1316, 150, 260, 2)
    land('Y', '-10,560 300,490 700,560 1100,500 1510,560')
    at('barn', 1292, 650, 1, 0, () => { r('E', RR(96, -330, 96, 380, 44)); for (const y of [-270, -200, -130]) ink(O([[96, y], [144, y + 12], [192, y]]), 4); r('R', P('-130,0 -130,-170 -80,-250 0,-300 80,-250 130,-170 130,0')); r('S', B('-150,-160! -92,-262! 0,-318! 92,-262! 150,-160! 122,-168! 74,-240! 0,-284! -74,-240! -122,-168!')); r('S', Q(-54, -120, 108, 120)); ink(L('-54,-120 54,0'), 6); ink(L('54,-120 -54,0'), 6); r('K', Q(-24, -210, 48, 50)) })
    r('B', P('1084,540 1120,540 1126,656 1078,656')); crown(['G'], [[1064, 500, 46], [1142, 504, 46], [1102, 450, 58]])
    land('M', '-10,660 700,630 1510,660')
  })
  // the field: stubble rows and bales
  const g = view(-14, 13, 2300, 1, 640, 1230)
  r('Y', P([g(-3600, 0, -1900), g(5600, 0, -1900), g(4600, 0, 900), g(-2600, 0, 900)]))
  each(5, i => { const x = -1640 + i * 820; r('O', quad(g, [x, 0, 900], [x + 400, 0, 900], [x + 400, 0, -1900], [x, 0, -1900])) })
  each(9, i => { const x = -1700 + i * 410; each(6, j => { const z = -1100 + j * 330 + (i % 2) * 120, [u, v] = g(x, 0, z); if (u < 980 || u > 1290) ink(L([[u, v], [u - 8, v - 24]]), 5) }) })
  // round bales on the stubble, each in its own shadow; the right one runs off the page
  for (const [x, y, k] of [[96, 800, .56], [1404, 1066, .9]]) at('bale', x, y, k, 0, () => {
    for (const [u, v] of [[-128, 118], [-70, 152], [40, 150], [150, 132]]) ink(L([[u, v], [u - 8, v - 26]]), 5)
    bold(() => { r('S', hull(E(0, 0, 96, 104), E(150, -26, 96, 104))); r('S', E(0, 0, 96, 104)) }, 3); ink(O('6,4 24,-14 40,16 0,50 -52,14 -34,-52 26,-70 70,-24 66,40'), 5); ink(O('70,-122 160,-128'), 4); ink(O('100,60 190,40'), 4); ink(O('110,14 160,4'), 4) })
  // the tractor from the side: every wheel a true circle with closed lugs round its edge
  at('trac', 716, 1345, 1.22, 0, () => {
    const tyre = (x, q, n, w, h, inner) => {
      r('E', E(x, -q, q)); each(n, i => { const a = i * 360 / n, u = w / q * 57.3; r('E', P([pol(x, -q, q - h, a + 5), pol(x, -q, q - h, a + 5 + u), pol(x, -q, q + 13, a + u * .8), pol(x, -q, q + 13, a)]), 5) })
      r('Y', E(x, -q, q * inner)); if (q > 150) r('S', E(x, -q, q * inner * .72)); r('R', E(x, -q, q > 150 ? q * .16 : 19))
    }
    bold(() => {
      // cab: seat and steering wheel stand between the posts
      r('B', B('-262,-430! -300,-560 -286,-588 -256,-590 -238,-566 -214,-476! -110,-476 -92,-456 -96,-430!')); ink(O('-272,-566 -246,-470 -220,-452'), 5)
      at('steer', 0, 0, 1, 0, () => { r('E', T([[34, -396], [-30, -556]], [13, 13])); r('B', E(-30, -556, 52, 16, -30)) })
      r('G', P('-352,-420 -318,-420 -330,-746 -364,-746')); r('G', P('62,-396 98,-396 56,-750 22,-750'))
      r('G', RR(-420, -824, 520, 74, 30)); ink(O('-376,-784 -160,-790 70,-782'), 5); r('Y', RR(88, -806, 44, 46, 12))
      // engine under the bonnet, tank, step
      r('E', P('-60,-280 470,-280 470,-196 440,-176 262,-176 226,-146 -60,-146'))
      // fuel tank with its cap and two straps
      r('R', RR(144, -254, 112, 86, 30)); gone('Y'); ink(L('178,-252 178,-170'), 6); ink(L('222,-252 222,-170'), 6)
      // bonnet with a rounded nose, stripe and vents; grille and lamp
      r('G', B('-20,-280! -20,-420! 60,-432 380,-420 450,-396 476,-340 474,-280!')); const stripe = P('-20,-330 476,-318 476,-270 -20,-270'); r('Y', stripe); each(5, i => ink(L([[150 + i * 34, -398], [150 + i * 34, -350]]), 7))
      r('E', RR(440, -326, 52, 104, 12)); each(3, i => ink(L([[454, -300 + i * 26], [478, -300 + i * 26]]), 5)); r('Y', E(452, -366, 30, 33))
      // exhaust
      r('E', Q(186, -500, 26, 72)); r('E', RR(170, -640, 58, 148, 24)); r('E', B('186,-636! 186,-690 170,-720! 192,-738! 212,-700 212,-636!')); ink(O('170,-604 199,-596 228,-604'), 5); ink(O('170,-530 199,-522 228,-530'), 5)
      // axle beam in front
      r('S', P('262,-248 428,-248 404,-176 372,-100 318,-100 286,-176')); for (const x of [292, 398]) dot(x, -228, 7)
      r('B', SEC(-214, -214, 0, 262, 196, 338))
      tyre(345, 100, 11, 30, 26, .5); tyre(-214, 214, 20, 36, 44, .54)
      each(6, i => dot(...pol(-214, -214, 60, i * 60 + 30), 8))
      // mudguard: a curved band over the tyre, its edge turned down in front
      const band = (a, b, q0, q1) => [...ARC(-214, -214, q1, a, b), ...ARC(-214, -214, q0, b, a).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']]
      r('G', band(196, 338, 250, 298)); ink(ARC(-214, -214, 282, 199, 335), 5); at('ladder', 0, 0, 1, 0, () => { r('S', P('34,-266 60,-266 60,-30 34,-30')); r('S', P('92,-266 118,-266 118,-30 92,-30')); r('B', RR(24, -230, 104, 30, 7)) }); r('B', RR(24, -144, 104, 30, 7)); r('B', RR(24, -58, 104, 30, 7))
    }, 4)
  })
  bold(() => { 
    // ripe wheat at the edge of the field
    const wheat = (x, y, h, lean) => at('wheat', x, y, 1, 0, () => { const t = [[0, 0], [lean * .3, -h * .5], [lean, -h * .8]]; ink(O(t), 8); r('G', B([[lean * .1, -h * .2], [lean * .1 + 40, -h * .5], [lean * .1 + 96, -h * .46], [lean * .1 + 50, -h * .36]].map((q, i) => Object.assign(q, { corner: i === 0 || i === 2 })))); at('ear', lean * .9, -h * .7, 1, lean * .16, () => { each(3, i => { for (const f of [-1, 1]) r('S', B([[0, 8, 1], [26 * f, 0], [46 * f, -30], [42 * f, -66, 1], [18 * f, -62], [0, -52, 1]].map(([u, v, k]) => Object.assign([u, v - i * 42], { corner: !!k })))) }); r('S', PET(0, -120, -90, 0, 76, 46, .45)) }) })
    wheat(22, 1530, 280, -8); wheat(230, 1530, 180, 14); wheat(124, 1540, 240, 6); wheat(1284, 1530, 156, -14); wheat(1384, 1540, 210, -4); wheat(1488, 1530, 176, 6); at('blades', 0, 0, 1, 0, () => { for (const [x, f] of [[128, 1], [1366, -1]]) r('G', B([[-160, 10, 1], [-150, -50], [-180, -116, 1], [-112, -80], [-92, -40, 1], [-80, -80], [-90, -132, 1], [-30, -90], [-20, -40, 1], [4, -84], [36, -142, 1], [50, -84], [56, -40, 1], [90, -84], [152, -106, 1], [132, -50], [150, 10, 1]].map(([u, v, k]) => Object.assign([x + u * f, 1530 + v], { corner: !!k })))) }) }, 3)
}),
scene('airship', 'Voyage of the Airship', () => {
  bg('K'); pen(4, () => { r('Y', E(430, 130, 84)); cumulus(1300, 150, 320, 0); cumulus(125, 960, 210, 1); cumulus(1330, 880, 270, 2) })
  at('town', 0, 90, 1, 0, () => { pen(5, () => {
    land('M', '-10,1130 260,1060 600,1120 1000,1050 1510,1130'); r('M', B('-20,1260! 300,1220 800,1250 1520,1200! 1520,1300! -20,1330!'))
    const win = (x, y, w, h, c = 'K') => { r(c, Q(x - 4, y, w + 8, h)) }
    const hs = (x, y, w, h, c, d, v, n = 2) => at('h', x, y, 1, 0, () => {
      r(c, Q(-w / 2, -h, w, h + 160)); if (v === 0) r(d, P([[-w * .6, -h + 6], [0, -h - w * .6], [w * .6, -h + 6]])); if (v === 1) { r('B', Q(w * .12, -h - w * .5, 34, w * .3)); r(d, P([[-w * .6, -h + 6], [-w * .34, -h - w * .4], [w * .34, -h - w * .4], [w * .6, -h + 6]])); each(3, i => ink(O([[-w * .3 + i * w * .2, -h - w * .2], [-w * .22 + i * w * .2, -h - w * .15], [-w * .14 + i * w * .2, -h - w * .2]]), 4)) }
      if (v === 2) r(d, P([[-w / 2, -h + 4], [-w / 2, -h - w * .24], [-w * .3, -h - w * .24], [-w * .3, -h - w * .48], [-w * .12, -h - w * .48], [-w * .12, -h - w * .7], [w * .12, -h - w * .7], [w * .12, -h - w * .48], [w * .3, -h - w * .48], [w * .3, -h - w * .24], [w / 2, -h - w * .24], [w / 2, -h + 4]]))
      each(n, i => win(-w * .36 + i * w * .72 / n + (w * .72 / n - 40) / 2, -h + 30, 40, 56)); if (h > 150) each(n, i => win(-w * .36 + i * w * .72 / n + (w * .72 / n - 40) / 2, -h + 116, 40, 56)) })
    hs(480, 1330, 150, 200, 'S', 'R', 1); hs(700, 1320, 130, 210, 'Y', 'O', 0); hs(960, 1330, 170, 160, 'S', 'R', 1)
    at('clock', 270, 1420, 1, 0, () => { r('S', Q(-66, -350, 132, 380)); r('U', P('-88,-346 0,-500 88,-346')); ink(L('0,-500 0,-540'), 8); r('Y', E(0, -272, 42)); ink(L('0,-300 0,-272 22,-262'), 6); r('U', ARCH(-28, -190, 56, 90)); ink(L('-60,-70 60,-70'), 5) })
    at('dome', 1200, 1420, 1, 0, () => { r('S', Q(-130, -200, 260, 230)); r('U', B('-110,-196! -118,-300 -56,-366 0,-382 56,-366 118,-300 110,-196!')); r('Y', RR(-18, -420, 36, 44, 10)); ink(L('0,-420 0,-462'), 8); ink(O('-66,-208 -60,-296 0,-374'), 5); ink(O('66,-208 60,-296 0,-374'), 5); each(3, i => r('Y', ARCH(-108 + i * 78, -150, 58, 110))) })
    hs(90, 1420, 170, 130, 'Y', 'R', 2); hs(600, 1430, 180, 160, 'S', 'R', 2, 2); hs(810, 1440, 160, 120, 'P', 'O', 1); hs(420, 1450, 150, 110, 'S', 'O', 0); hs(1010, 1450, 150, 150, 'Y', 'R', 0); hs(1420, 1430, 190, 190, 'S', 'O', 1)
  })
  bold(() => crown(['G', 'M'], [[30, 1400, 74], [130, 1420, 70], [350, 1420, 64], [710, 1430, 74], [800, 1410, 56], [1130, 1420, 74], [1290, 1430, 80], [1480, 1420, 64]]), 1) })
  at('ship', 775, 440, 1.06, -4, () => {
    const X = 580, Y = 222, env = E(0, 0, X, Y), low = x => Y * Math.sqrt(1 - (x / X) ** 2)
    bold(() => {
      // tail: matching curved fins above, below and on the near side, each with its rudder
      const fin = f => { const g = sh => mv(f > 0 ? sh : sh.map(([o, ...v]) => [o, ...v.map((u, k) => k % 2 ? -u : u)]), -500, 0); r('R', g(B('130,-160! 60,-190 0,-250 -60,-310 -120,-330! -156,-316 -160,-250 -146,-170 -120,-100! -60,-60 40,-60!'))); r('O', g(B('-76,-318! -120,-332 -156,-316 -162,-250 -146,-170 -120,-100! -84,-90! -98,-170 -98,-250!'))); ink(g(O('70,-170 0,-190 -60,-230')), 5); ink(g(O('20,-110 -30,-130 -72,-160')), 5) }
      fin(1); fin(-1)
      for (const x of [-230, -110, 10, 130, 250]) { ink(L([[x - 24, low(x - 24) - 6], [x, 292]]), 9); ink(L([[x + 24, low(x + 24) - 6], [x, 292]]), 9) }
      r('O', env); within(env, () => { const c = k => { const q = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; q.push([-X * 1.01 * Math.cos(a), k * Y * Math.sin(a) + 26 * k * Math.sin(a) ** 4]) } return q }, K = [-1.3, -.64, -.26, .26, .64, 1.3]; each(5, i => r('ORYRO'[i], P([...c(K[i]), ...c(K[i + 1]).reverse()]))); r('U', B('420,-260! 700,-260! 700,260! 420,260! 456,130 464,0 456,-130')); for (const x of [-300, -80, 140, 330]) ink(O([[x, -240], [x + 24, -120], [x + 32, 0], [x + 24, 120], [x, 240]]), 4) }); ink(env, 6); ink(O('520,-90 548,-40 556,20'), 5)
      each(3, i => r('U', STAR(-190 + i * 220, 0, 56)))
      r('R', B('-360,-6! -430,-34 -540,-50 -650,-54! -700,-40 -712,0 -700,40 -650,54! -540,50 -430,34 -360,6!')); r('O', B('-640,-54! -690,-46 -712,0 -690,46 -640,54! -626,0')); ink(L('-600,0 -440,0'), 5)
      // gondola close under the hull on a keel and struts
      r('B', B('-300,286! 310,286! 366,300 330,370 260,408! -230,408! -290,380')); r('Y', RR(-316, 272, 660, 34, 14)); each(5, i => r('K', RR(-226 + i * 92, 318, 66, 62, 20))); r('R', RR(236, 318, 62, 90, 14))
      // engines on outriggers
      for (const x of [-190, 170]) { ink(L([[x, 404], [x - 14, 440]]), 11); ink(L([[x + 50, 404], [x + 44, 440]]), 11); r('E', B([[x - 50, 462], [x - 20, 436], [x + 50, 436], [x + 86, 462], [x + 50, 488], [x - 20, 488]])); r('S', B([[x - 56, 456], [x - 82, 420], [x - 74, 384], [x - 56, 410], [x - 46, 456]].map((q, i) => Object.assign(q, { corner: i === 0 || i === 4 })))); r('S', B([[x - 56, 468], [x - 82, 504], [x - 74, 540], [x - 56, 514], [x - 46, 468]].map((q, i) => Object.assign(q, { corner: i === 0 || i === 4 })))); r('Y', E(x - 54, 462, 17)) }
    }, 5)
  })
}),
scene('doubledecker', 'Garden Bus', () => {
  bg('K'); pen(4, () => { cumulus(170, 200, 270, 2); cumulus(1420, 190, 260, 0)
    for (const [x, w, h, c, d] of [[-40, 250, 600, 'S', 'O'], [1210, 180, 520, 'P', 'E'], [1390, 200, 640, 'S', 'O']]) { r(c, Q(x, 1110 - h, w, h)); r(d, P([[x - 14, 1114 - h], [x + 26, 1034 - h], [x + w - 26, 1034 - h], [x + w + 14, 1114 - h]])); each(3, j => { for (const u of w === 180 ? [] : [.2, .62]) { const a = x + w * u, b = 1150 - h + j * 160; r('K', Q(a, b, 54, 96), 5); ink(L([[a + 27, b + 12], [a + 27, b + 84]]), 4) } }) }
    r('S', P('-20,1100 1520,1100 1520,1160 -20,1160')) })
  r('L', Q(-20, 1160, 1540, 370)); r('S', Q(-20, 1436, 1540, 120)); each(5, i => ink(L([[160 + i * 300, 1466], [140 + i * 304, 1510]]), 4)); at('kerb', 0, 0, 1, 0, () => r('P', Q(-20, 1432, 1540, 36), 5))
  const p = view2(-46, 5, 4200, 1.15, 748, 1382), X0 = -400, X1 = 330, Z = 165, s = side(p, Z), f = end(p, X1), T0 = -760, W = [-118, 188]
  const spot = (x, z, y = T0 - 40) => p(x, y, z), tyre = (x, z, w = 44) => { const n = side(p, z), b = side(p, z - w); r('E', hullJsA(b(E(x, -82, 82)), n(E(x, -82, 82)))); if (w > 20) ink(n(E(x, -82, 82)), 4) }
  bold(() => {
    // the garden on the roof: leaves, tulips behind, a row of large blossoms in front
    at('bank', 0, 0, 1, 0, () => r('G', B('304,480! 318,372! 440,292 492,232 548,290 640,276 690,206 744,276 850,286 912,216 976,292 1080,306 1138,250 1160,320 1156,440!')))
    for (const [x, y, a, l] of [[462, 372, -112, 178], [524, 368, -66, 176], [660, 356, -112, 186], [722, 350, -66, 186], [882, 360, -112, 186], [944, 362, -66, 180], [1130, 420, -48, 176]]) leaf(x, y, a, l, l * .4, 'G', true)
    for (const [x, y, c, a] of [[492, 196, 'R', -7], [690, 158, 'L', 0], [912, 176, 'R', 5], [1124, 226, 'L', 10]]) { at('tu', x, y, 1, a, () => { r(c, B('0,-78! -22,-40 0,50! 22,-40')); r(c, B('-58,-64! -26,-44 0,14 0,66! -46,58 -66,2')); r(c, B('58,-64! 26,-44 0,14 0,66! 46,58 66,2')) }) }
    for (const [x, y, q, n, c, d, t] of [[394, 384, 112, 8, 'P', 'Y', 6], [590, 356, 118, 8, 'S', 'O', 0], [788, 330, 118, 8, 'Y', 'O', 12], [1030, 338, 112, 8, 'P', 'Y', 8]]) bloom(x, y, q, n, c, d, .94, t)
    // the far front wheel, seen below the front
    tyre(W[1], -Z + 56); at('farrim', 0, 0, 1, 0, () => r('S', side(p, -Z + 56)(E(W[1], -82, 54))))
    // body: one box, near side and front
    r('R', hull(s(RR(X0, T0, X1 - X0, -T0 - 78, 34)), side(p, -Z)(RR(X0, T0, X1 - X0, -T0 - 78, 34)))); r('R', s(P([[X0, T0], [X1, T0], [X1, -78], [X0, -78]]))); r('R', f(P([[-Z, T0], [Z, T0], [Z, -78], [-Z, -78]])))
    // planter: planks round the roof
    for (const q of [s, f]) { const [a, b] = q === s ? [X0 - 14, X1 + 14] : [-Z - 10, Z + 10]; r('B', q(P([[a, T0 - 66], [b, T0 - 66], [b, T0 + 10], [a, T0 + 10]]))); for (let u = a + 70; u < b - 20; u += 78) ink(q(L([[u, T0 - 54], [u, T0 - 2]])), 5) }
    // windows, upper deck
    const inside = (x0, y0, w, h, kind, c, c2) => {
      const q = (u, v) => [x0 + u * w, y0 + v * h], pane = s(RR(x0, y0, w, h, 24)), [fx, fy] = p(...q(.5, .98), Z)
      r('K', pane); within(pane, () => {
        r(c, s([['M', x0 - 4, y0 - 4], ['L', x0 + w + 4, y0 - 4], ['L', x0 + w + 4, y0 + 30], ...[2, 1, 0].map(k => ['C', x0 + w * (k + .9) / 3, y0 + 52, x0 + w * (k + .1) / 3, y0 + 52, x0 + w * k / 3 - (k ? 0 : 4), y0 + 30]), ['Z']]))
        const pot = d => { r('O', P([[fx - 34, fy - 48], [fx + 34, fy - 48], [fx + 24, fy + 12], [fx - 24, fy + 12]])) }
        const bl = (x, y, q, n, k) => { r(k, PUFF(Array.from({ length: n }, (_, i) => pol(x, y, q * .8, i * 360 / n + x % 40)), .5)); dot(x, y, 8) }
        if (kind === 0) { ink(O([[fx, fy - 40], [fx - 2, fy - 70]]), 7); at('tu', fx, fy - 88, 1.12, 0, () => r('Y', B('-24,-28! -12,-14 0,-34! 12,-14 24,-28! 26,8 0,24 -26,8'))); pot() }
        if (kind === 1) { r('G', B([[fx - 14, fy - 40, 1], [fx - 44, fy - 58], [fx - 58, fy - 96, 1], [fx - 34, fy - 92], [fx - 20, fy - 78, 1], [fx - 22, fy - 106], [fx, fy - 134, 1], [fx + 22, fy - 106], [fx + 20, fy - 78, 1], [fx + 34, fy - 92], [fx + 58, fy - 96, 1], [fx + 44, fy - 58], [fx + 14, fy - 40, 1]].map(([a, b, k]) => Object.assign([fx + (a - fx) * .78, fy - 40 + (b - fy + 40) * .86], { corner: !!k })))); pot() }
        if (kind === 2) { for (const [u, v] of [[-20, -70], [20, -88]]) { ink(L([[fx, fy - 40], [fx + u, fy + v]]), 6); at('tu', fx + u, fy + v - 10, .8, u * .3, () => { r('R', B('-24,-28! -12,-14 0,-34! 12,-14 24,-28! 26,8 0,24 -26,8')) }) } pot() }
        if (kind === 3) { ink(O([[fx, fy - 40], [fx + 4, fy - 80]]), 6); bl(fx + 2, fy - 80, 33, 5, 'S'); pot() }
      }); ink(pane, 7)
    }
    each(4, i => inside(X0 + 18 + i * 172, -712, 152, 164, i, i % 2 ? 'Y' : 'P'))
    r('Y', s(Q(X0, -532, X1 - X0, 86))); r('Y', f(Q(-Z, -532, 2 * Z, 86))); at('belt', 0, 0, 1, 0, () => { for (const u of [-300, -170, -40, 90, 220]) { const [x, y] = p(u, -491, Z); r('R', PUFF(Array.from({ length: 5 }, (_, i) => pol(x, y, 20, i * 72 - 90)), .46), 4) } })
    // lower deck: door with two leaves, windows
    r('L', s(RR(X0 + 18, -430, 132, 332, 16))); for (const u of [30, 90]) r('K', s(RR(X0 + u, -412, 48, 220, 12))); ink(s(L([[X0 + 84, -420], [X0 + 84, -110]])), 5)
    each(3, i => inside([-210, -25, 160][i], -430, [166, 166, 132][i], 156, [3, 1, 0][i], i === 1 ? 'P' : 'Y'))
    // front: panes set in frames, a tall radiator between two round lamps
    const up = f(RR(-118, -698, 236, 148, 22)); r('K', up); ink(f(L('0,-698 0,-550')), 9); ink(f(L('-92,-600 -40,-670')), 5); ink(f(L('30,-600 82,-670')), 5)
    const ws = f(RR(-118, -424, 236, 142, 22)); r('K', ws); within(ws, () => { const [x, y] = p(X1, -359, 6); bust(x, y, .84, 'G', 190); face(x, y, .84, 0, 1, { style: 'none', top: () => { r('L', B('-54,-28! -58,-70 -20,-92 36,-84 50,-44!')); r('L', B('-56,-34! 0,-52 50,-48! 78,-34 66,-14! 0,-26 -52,-8!')) } }) }); ink(ws, 7)
    r('Y', f(B('-58,-72! -58,-206 -40,-236 0,-246 40,-236 58,-206 58,-72!'))); r('E', f(B('-38,-84! -38,-196 -26,-212 0,-218 26,-212 38,-196 38,-84!'))); for (const v of [-190, -162, -134]) ink(f(L([[-22, v], [22, v]])), 5)
    for (const u of [-109, 109]) { r('Y', f(E(u, -196, 34))); ink(f(L([[u - 12, -188], [u + 8, -208]])), 4) }
    r('S', hull(f(RR(-172, -118, 344, 44, 14)), end(p, X1 + 22)(RR(-172, -118, 344, 44, 14)))); ink(end(p, X1 + 22)(L('-172,-118 172,-118')), 4)
    ink(s(L('-244,-250 326,-250')), 6)
    // painted on the side: a large flower
    each(5, i => { const a = i * 72 - 90, q = (l, d) => pol(35, -188, l, a + d); r('Y', s(B([[14, -36, 1], [34, -36, 1], [51, -23], [54, 0], [51, 23], [34, 36, 1], [14, 36, 1]].map(([l, d, k]) => Object.assign(q(l, d), { corner: !!k }))))) }); r('O', s(E(35, -188, 19)))
    // the wheels stand in their arches, partly under the body
    for (const x of W) {
      const arch = Array.from({ length: 19 }, (_, i) => pol(x, -84, 116, 177 + i * 186 / 18)), base = [[x - 116, -78], ...arch, [x + 116, -78]], S2 = q => q.map(([u, v]) => p(u, v, Z)), a = S2(base), [l, r0] = [a[0], a.at(-1)]
      r('Y', P(a)); within(P([...a, [r0[0] + 90, r0[1] - 8], [r0[0] + 90, r0[1] + 120], [l[0] - 90, l[1] + 120], [l[0] - 90, l[1] + 4]]), () => { const xx = x - 6; tyre(xx, Z - 12, 14); const n = side(p, Z - 12); r('S', n(E(xx, -82, 57))); at('hub', 0, 0, 1, 0, () => r('R', n(E(xx, -82, 22)), 5)); each(6, i => dot(...p(...pol(xx, -82, 39, i * 60), Z - 12), 4)) }); ink(S2(base).map((q, i) => [i ? 'L' : 'M', ...q]), 7)
    }
  }, 4)
  // the stop on the near pavement: sign, bench with a bag and a pot
  bold(() => {
    ink(L('1298,800 1298,1450'), 9); r('Y', E(1298, 720, 98)); r('S', E(1298, 720, 61)); r('B', RR(1254, 690, 88, 56, 14)); ink(L('1262,716 1334,716'), 5); dot(1274, 752, 8); dot(1322, 752, 8); r('B', RR(1256, 1444, 84, 32, 10))
    r('O', B('60,1330! 230,1330! 212,1470! 78,1470!')); r('O', RR(44, 1290, 202, 50, 16)); r('S', B('66,1376! 145,1390 224,1376! 220,1412! 145,1426 70,1412!'))
  }, 3)
  bold(() => { for (const [a, l] of [[-150, 130], [-124, 180], [-98, 210], [-72, 200], [-46, 170], [-24, 130]]) leaf(145, 1292, a, l, 64, 'G', true) }, 3)
}),
scene('flowertruck', 'Flower Delivery Truck', () => {
  bg('M'); pen(4, () => {
    // the flower shop, its cornice with dentils
    r('S', Q(-10, 120, 1520, 960)); r('G', Q(60, 380, 640, 700)); r('K', Q(110, 560, 540, 400)); r('G', Q(1050, 380, 330, 700)); r('K', Q(1110, 440, 210, 380)); ink(L('1130,1030 1130,890 1300,890'), 5); r('Y', E(1350, 740, 24))
    r('E', Q(-10, 56, 1520, 64)); each(17, i => ink(L([[20 + i * 90, 72], [20 + i * 90, 104]]), 5)); r('Y', RR(60, 150, 1320, 160, 30)); at('sign', 720, 230, 1, 0, () => { ink(O('-600,-20 -450,24 -300,-10 -150,26 0,-10 150,26 300,-10 450,24 600,-20'), 7); for (const [x, y, c, n] of [[-520, 6, 'P', -6], [-300, -10, 'R', -7], [-90, 14, 'P', -5], [120, 16, 'R', -7], [320, -8, 'P', -6], [520, 6, 'R', -6]]) bloom(x, y, 52, n, c, 'S', .96, x / 9); })
    for (const [x0, x1] of [[20, 1430]]) { const n = Math.round((x1 - x0) / 140); each(n, i => { const w = (x1 - x0) / n, x = x0 + i * w; r(i % 2 ? 'S' : 'R', [['M', x, 370], ['L', x + w, 370], ['L', x + w, 500], ['C', x + w, 556, x, 556, x, 500], ['Z']]) }) }
    // in the window: a shelf with vases; at the door a step and a stand of buckets
    r('B', Q(110, 900, 540, 26)); for (const [x, c, d, n] of [[190, 'O', 'P', -6], [350, 'Y', 'R', -5]]) { for (const [a, b] of [[-38, 700], [40, 716], [0, 640]]) { ink(L([[x + a * .3, 830], [x + a, b + 20]]), 5); bloom(x + a, b, 44, n, d, 'Y', .92, a) } r(c, B([[x - 34, 820], [x + 34, 820], [x + 26, 850], [x + 46, 880], [x + 34, 900], [x - 34, 900], [x - 46, 880], [x - 26, 850]].map((q, i) => Object.assign(q, { corner: i < 2 || i === 4 || i === 5 })))) }
  })
  r('L', Q(-10, 1080, 1520, 90)); r('S', Q(-10, 1150, 1520, 34)); r('E', Q(-10, 1184, 1520, 220)); pen(4, () => { r('S', Q(-10, 1390, 1520, 140)); ink(L('-10,1430 1510,1430'), 5); for (const [x, v] of [[90, 60], [330, 310], [570, 560], [810, 812], [1050, 1066]]) ink(L([[x, 1430], [v, 1510]]), 4); for (const x of [200, 470, 760]) ink(L([[x, 1096], [x - 14, 1140]]), 4) })
  at('m', 1500, 0, [-1, 1], 0, () => {
    const p = view(-34, 13, 2200, 1.3, 815, 1220), s = side(p, 150), f = end(p, 420)
    bold(() => {
      wheel3(p, 310, -164, 88, 50, { hub: 0 }); ext(p, 'B', B('190,-70! 204,-180 300,-222 410,-196 444,-96!'), -190, -100)
      // cab back and bed
      r('B', quad(p, [-560, -150, 140], [-60, -150, 140], [-60, -150, -140], [-560, -150, -140])); r('B', quad(p, [-560, -300, -140], [-60, -300, -140], [-60, -150, -140], [-560, -150, -140]))
      // flowers in the bed
      const q = (x, y, z) => p(x, y, z)
      for (const [x, y, z, a, l] of [[-480, -360, -60, -140, 180], [-390, -440, -60, -112, 180], [-290, -470, -60, -90, 180], [-180, -460, -60, -64, 180], [-530, -310, 40, 172, 150]]) { gone('G') }
      at('foliage', 0, 0, 1, 0, () => r('G', PUFF([[-70, -290], [-600, -290], [-625, -370], [-590, -450], [-510, -510], [-420, -560], [-320, -585], [-210, -575], [-120, -520], [-70, -440]].map(([x, y]) => q(x, y, 0)), .3)))
      for (const [x, y, z, k, w, c, d] of [[-478, -452, -60, 96, -8, 'S', 'Y'], [-214, -540, -60, 100, -9, 'Y', 'O'], [-352, -530, -80, 104, -6, 'P', 'Y'], [-84, -470, -60, 88, -7, 'P', 'Y']]) { const [u, v] = q(x, y, z); bloom(u, v, k, w, c, d, .9, x % 50) }
      const tul = (x, y, z, k, c, d, a) => { const [u, v] = q(x, y, z); at('tul', u, v, k, a, () => { r(d, B('-50,-70! -20,-30 0,-80! 20,-30 50,-70! 60,0 0,60 -60,0')); r(c, B('-62,-66! -20,-34 4,10 0,72! -50,56 -74,0')); r(c, B('62,-66! 20,-34 -4,10 0,72! 50,56 74,0')) }) }
      tul(-556, -330, 60, 1.1, 'R', 'Y', -16); tul(-262, -400, 60, 1.2, 'R', 'Y', 4)
      for (const [x, y, z, k, w, c, d] of [[-410, -350, 70, 108, -5, 'L', 'Y'], [-128, -360, 70, 100, -8, 'S', 'O'], [], []]) { if (!x) { at('bloom', 0, 0, 1, 0, () => {}); continue } const [u, v] = q(x, y, z); bloom(u, v, k, w, c, d, .9, x % 40) }
      { const [u, v] = q(-330, -278, 90); gone('G', 2) }
      // boards of the bed
      r('O', s(Q(-560, -262, 502, 144))); ink(s(L('-540,-190 -80,-190')), 5); each(2, i => { ink(s(O([[-530, -226 + i * 72], [-440, -232 + i * 72], [-250, -222 + i * 72]])), 4); ink(s(O([[-190, -222 + i * 72], [-130, -230 + i * 72], [-86, -224 + i * 72]])), 4) }); r('Y', side(p, 154)(Q(-500, -274, 40, 170))); r('Y', side(p, 154)(Q(-240, -274, 40, 170)))
      // cab
      r('M', hull(s(B('-60,-110! -60,-440! -40,-476 130,-476 160,-440! 200,-290! 200,-110!')), side(p, -140)(B('-60,-110! -60,-440! -40,-476 130,-476 160,-440! 200,-290! 200,-110!'))))
      const ws = P([p(166, -440, 116), p(166, -440, -116), p(204, -300, -124), p(204, -300, 124)]); r('K', ws); ink(L([p(166, -440, 0), p(204, -300, 0)]), 7)
      r('M', s(B('-60,-110! -60,-440! -40,-476 130,-476 160,-440! 200,-290! 200,-110!')))
      const w = s(B('-24,-300! -24,-430! 124,-430! 140,-410 168,-300!')); r('K', w); const [hx, hy] = p(66, -352, 150)
      // the driver: long hair, neck and shoulders, one hand on the wheel
      within(w, () => { at('hairback', hx - 16, hy, 1, 0, () => r('B', B('-58,-58 -50,-92 -8,-110 34,-92 42,-58 50,2! 20,14 -36,14 -66,2!')))
        r('R', B([[-98, 130, 1], [-88, 28], [-46, 0], [-8, 8], [30, 0], [60, 20], [90, 30], [90, 52], [72, 130, 1]].map(([a, b, k]) => Object.assign([hx - 16 + a, hy + b], { corner: !!k }))))
        at('driver', hx - 16, hy, 1, 0, () => { ink(L('112,-12 102,100'), 13); r('S', B('-26,-30! 10,-30! 12,-6 28,2! -8,26 -44,2! -28,-6')); r('S', B('-47,-62 -45,-38 -32,-20 -8,-12 16,-20 29,-38 31,-62 -8,-92')); r('B', B('-52,-46! -58,-76 -40,-100 -8,-108 24,-100 42,-76 36,-46! 30,-64 12,-80! -12,-72 -38,-68!'))
          dot(-25, -50, 4, 6); dot(9, -50, 4, 6); ink(O('-20,-31 -8,-25 4,-31'), 5); r('S', B('80,24 98,8 122,14 124,42 102,56 80,48')); ink(L('104,26 118,26'), 4) }) }); ink(w, 7)
      ink(s(O('-34,-280 -34,-124')), 5); ink(s(O('176,-280 176,-190')), 5); at('handle', 0, 0, 1, 0, () => r('E', s(RR(-20, -256, 66, 30, 13)))); { const [u, v] = p(74, -196, 152); bloom(u, v, 52, 6, 'Y', 'O', .95, 0) }
      // the far headlamp stands on the far mudguard, half behind the grille
      at('farlamp', 0, 0, 1, 0, () => { r('Y', hull(end(p, 318)(E(284, -214, 30)), end(p, 366)(E(284, -214, 41)))); r('S', end(p, 366)(E(284, -214, 31))) })
      // bonnet, narrow and round, between the mudguards
      r('M', hull(end(p, 200)(B('-104,-130! -108,-260 -70,-312 0,-322 70,-312 108,-260 104,-130!')), end(p, 410)(B('-86,-110! -90,-240 -56,-284 0,-292 56,-284 90,-240 86,-110!'))))
      ink(L([p(204, -320, 0), p(410, -290, 0)]), 5); each(3, i => ink(side(p, 104)(L([[250 + i * 44, -238], [250 + i * 44, -190]])), 6))
      r('S', end(p, 412)(B('-96,-110! -100,-240 -64,-286 0,-294 64,-286 100,-240 96,-110!'))); each(3, i => ink(end(p, 414)(L([[-46 + i * 46, -236], [-46 + i * 46, -150]])), 7))
      // running board, mudguards, wheels, lamps
      r('E', hull(side(p, 120)(Q(-60, -104, 280, 34)), side(p, 190)(Q(-60, -104, 280, 34))))
      for (const x of [-350, 290]) { ext(p, 'B', B(`${x - 126},-70! ${x - 112},-180 ${x - 10},-222 ${x + 96},-190 ${x + 128},-90!`), 104, 184); r('E', side(p, 186)(B(`${x - 98},-60! ${x - 88},-150 ${x},-184 ${x + 88},-150 ${x + 98},-60!`))); wheel3(p, x, 160, 84, 50, { hub: 0, ring: 'Y' }) }
      gone('Y'); gone('S'); for (const z of [146]) { r('Y', hull(end(p, 318)(E(-z, -262, 26)), end(p, 366)(E(-z, -262, 37)))); r('S', end(p, 366)(E(-z, -262, 30))) }
      r('E', hull(end(p, 440)(RR(-186, -136, 372, 40, 16)), end(p, 422)(RR(-186, -136, 372, 40, 16))));
    }, 5)
  })
  // buckets on the pavement in front
  bold(() => { for (const [x, y, k, c, d] of [[1170, 1490, .95, 'Y', 'O'], [1350, 1500, 1.12, 'R', 'P']]) at('pail', x, y, k, 0, () => { at('bush', 0, 0, 1, 0, () => r('G', B('-66,-100! -64,-160 -30,-200 30,-200 64,-160 66,-100!'))); for (const [a, b, t] of [[-52, -190, -16], [52, -190, 16], [0, -226, 0]]) at('t', a, b, 1, t, () => { ink(L('0,30 0,130'), 9); r(c, B('-40,-46! -18,-24 0,-54! 18,-24 40,-46! 48,10 0,44 -48,10')); ink(O('-20,-16 -14,10 0,30'), 4) }); leaf(-50, -84, -134, 130, 64, 'G'); leaf(50, -84, -46, 130, 64, 'G'); r('M', B('-78,-104! 78,-104! 58,20! 0,32 -58,20!')); r(d, B('-72,-64! 0,-50 72,-64! 66,-26! 0,-12 -66,-26!')) }) }, 3)
}),
scene('helicopter', 'Mountain Rescue', () => {
  bg('K'); pen(4, () => {
    cumulus(1330, 600, 270, 1); cumulus(150, 440, 250, 2)
    // a fir on a trunk that is wide enough to color
    const fir16 = (x, y, h) => at('fir', x, y, 1, 0, () => { const k = h / 400; r('B', P('-18,-50 18,-50 21,26 -21,26')); each(3, i => { const a = (150 - i * 100 / 3) * k, v = (-50 - i * 250 / 3) * k, t = v - 140 * k, m = v - 45 * k; r('G', B(`0,${t}! ${a * .45},${m} ${a},${v}! 0,${v + 16 * k} ${-a},${v}! ${-a * .45},${m}`)) }) })
    // low far peaks, clear of the skids
    r('L', P('-20,960 -20,860 110,740 190,820 300,770 440,960')); at('peaks', 0, 0, 1, 0, () => { r('L', P('850,960 1010,800 1120,960')); r('L', P('1270,960 1420,760 1540,900 1540,960')) }); r('L', P('1020,960 1210,700 1400,960'))
    r('S', P('110,740 44,820 90,812 118,846 150,808 178,808')); r('S', P('1210,700 1138,798 1176,786 1212,826 1246,784 1276,790')); at('snow', 0, 0, 1, 0, () => { r('S', P('300,770 230,802 266,826 296,806 322,840 352,838')); r('S', P('1010,800 952,858 984,852 1010,876 1030,850 1052,860')); r('S', P('1420,760 1366,832 1398,820 1424,848 1448,818 1482,832')) })
    r('M', B('-20,930! 240,900 500,920 760,900 1040,926 1300,900 1520,920! 1520,1530! -20,1530!'))
    // the stream comes down the valley in bends, between banks of grass, over stones
    const st = B('700,914! 640,940 560,964 520,1000 560,1040 660,1080 720,1130 690,1190 560,1250 480,1320 470,1400 520,1530! 900,1530! 860,1430 880,1350 960,1280 1000,1200 960,1110 840,1050 730,1010 700,980 750,950 800,914!')
    r('S', B('680,914! 600,936 500,958 460,1004 500,1056 610,1096 660,1134 630,1172 500,1228 410,1310 400,1400 450,1530! 970,1530! 930,1430 950,1360 1030,1290 1070,1200 1020,1090 890,1026 780,996 770,980 810,954 850,914!')); r('U', st)
    within(st, () => { for (const t of ['540,1000 590,990 640,1004', '700,1080 760,1070 820,1084', '760,1150 830,1138 900,1156', '700,1214 780,1200 860,1220', '580,1290 660,1276 740,1296', '720,1362 780,1352 840,1364']) ink(O(t), 5) })
    for (const [x, y, w] of [[800, 1262, 96], [640, 1340, 80]]) { r('E', B([[x - w / 2, y], [x - w * .36, y - w * .42], [x, y - w * .54], [x + w * .36, y - w * .4], [x + w / 2, y], [x, y + w * .08]])); ink(O([[x - w * .7, y + 12], [x, y + 22], [x + w * .7, y + 12]]), 5) }
    for (const [x, y, h] of [[90, 1010, 190], [190, 1040, 250], [310, 1060, 210], [880, 990, 150], [960, 1010, 190], [1440, 1010, 220], [1350, 990, 170]]) fir16(x, y, h)
    for (const [x, y, w] of [[330, 1190, 130], [190, 1150, 90]]) { r('S', P([[x - w * .5, y], [x - w * .36, y - w * .42], [x + w * .06, y - w * .6], [x + w * .4, y - w * .34], [x + w * .5, y]])); ink(P([[x + w * .06, y - w * .6], [x - w * .06, y - w * .26], [x + w * .1, y]]).slice(0, 3), 4) }
  })
  for (const [x, y] of [[90, 1240], [240, 1270], [420, 1130], [1420, 1130]]) ink(O([[x - 30, y - 28], [x - 8, y], [x + 2, y - 46], [x + 10, y], [x + 32, y - 24]].map(q => Object.assign(q, { corner: true }))), 5)
  // the ledge in front
  bold(() => {
    r('E', B('-20,1530! -20,1330! 80,1290 210,1330 330,1310! 420,1350 520,1420 560,1530!')); r('E', B('620,1530! 690,1420 800,1352! 940,1330 1200,1320 1380,1336 1520,1310! 1520,1530!'))
  }, 3); for (const t of ['80,1292! 130,1380! 60,1460! 90,1530', '130,1380! 250,1400! 330,1312', '250,1400! 270,1530', '420,1350! 400,1440! 460,1530', '800,1352! 850,1430! 780,1530', '850,1430! 1000,1450! 1010,1334', '1000,1450! 1030,1530']) ink(O(t), 5)
  at('heli', 650, 440, [-1.04, 1.04], -3, () => {
    bold(() => {
      // skids, boom and fin, cabin
      // seen straight from the side the two skids are one: two struts carry it, and the winch rope comes from a hook under the belly and runs behind it
      hide16(() => { at('farskid', 0, 0, 1, 0, () => r('E', E(0, 0, 50))); r('E', E(0, 0, 50)) }); ink(L('-24,140 -24,322'), 9); ink(RR(-44, 138, 40, 26, 8), 4, true)
      at('struts', 0, 0, 1, 0, () => { r('S', P('-140,110 -100,110 -116,236 -156,236')); r('S', P('140,110 180,110 200,236 160,236')) }); r('E', T('-300,236 110,238 290,234 372,182', [20, 20, 20, 18]))
      r('E', B('-230,-126! -190,-216 -60,-232 70,-220 130,-150!')); ink(L('-150,-196 -60,-204'), 5); ink(L('-156,-172 -50,-182'), 5)
      r('R', B('-150,-130! -300,-116 -450,-108 -560,-106 -620,-150 -676,-250! -736,-262! -724,-160 -690,-70 -640,-40! -460,-14 -300,40 -190,100! '))
      r('Y', B('-624,-156! -676,-250! -736,-262! -730,-200 -716,-146!')); r('Y', B('-470,-74! -590,-62 -604,-44 -586,-30 -450,-34!')); ink(L('-330,-108 -350,14'), 5)
      for (const a of [62, 242]) r('E', mv(P('0,-12 100,-19 112,0 100,19 0,12'), -668, -100, 1.05, a)); r('Y', E(-668, -100, 22))
      r('R', B('-250,-120 -90,-160 110,-160 240,-90 330,20 336,76 270,128 80,146 -120,142 -230,80 -280,-20'))
      r('S', B('-262,40! -100,70 200,72 338,50! 330,90 270,128 80,146 -120,142 -230,80!'))
      // the pilot behind the cockpit glass
      const glass = B('96,-132! 184,-112 262,-46 304,28! 240,38 96,38!'); r('K', glass)
      within(glass, () => { bust(166, -36, .8, 'U', 140); at('m', 160, -40, .9, 2, () => { r('S', B('-42,-34 -44,14 -22,50 14,54 42,28 46,-30 0,-60')); r('B', B('-46,-2! -58,-44 -28,-76 24,-76 54,-44 52,-22! 16,-40 -22,-34!')); dot(8, -2, 5, 7); dot(32, -4, 5, 7); ink(O('4,28 18,35 32,26'), 5); ink(O('-44,-10 -54,-56 -10,-90 40,-84'), 10); r('Y', E(-42, 4, 21, 25)); ink(O('-38,28 -24,44 0,42'), 6) }) }); ink(glass, 7)
      // open side door: a bench with a red-cross box and a coil of rope on a hook
      const door = RR(-126, -124, 194, 230, 26); r('U', door)
      within(door, () => { r('B', Q(-140, 44, 230, 70)); r('S', RR(-84, -40, 110, 84, 10)); r('R', P('-42,-32 -16,-32 -16,-12 4,-12 4,14 -16,14 -16,34 -42,34 -42,14 -62,14 -62,-12 -42,-12')) }); ink(door, 8)
      r('S', P('-232,-62 -200,-62 -200,-32 -170,-32 -170,0 -200,0 -200,30 -232,30 -232,0 -262,0 -262,-32 -232,-32')); r('Y', E(296, 92, 21))
      r('E', RR(-140, -150, 222, 20, 8))
      // rotor
      r('E', P('-62,-228 -20,-228 -26,-282 -56,-282')); for (const [f, a] of [[-1, 2], [1, 4]]) at('blade', -41, -284, [f, 1], a, () => { r('Y', B('110,-13! 170,-19 380,-25 580,-29! 612,-24 622,-4 612,14 580,18! 380,18 170,14 110,12!')); ink(L('170,-4 520,-6'), 4); r('E', RR(34, -22, 92, 42, 10)); dot(60, -1, 6); dot(100, -1, 6) }); r('R', B('-92,-258! -86,-300 -62,-322 -20,-322 4,-300 10,-258!'))
    }, 4)
  })
  // on the hook: the rescue basket with blankets and a pack
  at('load', 688, 782, 1, 2, () => {
    ink(E(0, 14, 17), 9); for (const x of [-220, -80, 80, 220]) ink(L([[0, 32], [x, 214]]), 6)
    bold(() => {
      r('Y', RR(-190, 146, 190, 66, 30)); r('G', RR(-176, 92, 170, 62, 28)); at('rollend', 0, 0, 1, 0, () => { r('R', E(-24, 179, 30, 33)); r('S', E(-30, 123, 29, 31)) }); dot(-24, 179, 6); dot(-30, 123, 6)
      r('R', B('-8,214! -12,130 10,96 90,86 160,96 176,130 170,214!')); r('Y', B('24,160! 90,150 152,160! 152,208! 24,208!')); ink(O('74,90 80,64 120,64 126,90'), 8)
      r('O', B('-250,214! 250,214! 236,290 190,322! -190,322! -236,290!')); r('E', RR(-266, 196, 532, 36, 17)); for (const x of [-170, -85, 0, 85, 170]) ink(L([[x, 244], [x * .94, 306]]), 6)
    }, 4)
  })
  // the rescue dog waits on the ledge and looks up
  // it sits on the grass that covers the top of the ledge and hangs over the rock in tufts
  at('sward', 0, 0, 1, 0, () => bold(() => { const q = [[976, 1318, 1], [1090, 1308], [1240, 1304], [1400, 1318], [1530, 1298, 1], [1530, 1452, 1]]; each(9, i => { const x = 1500 - i * 56; q.push([x - 14, [1478, 1462, 1486, 1468, 1480, 1460, 1474, 1452, 1430][i], 1], [x - 40, [1440, 1434, 1446, 1438, 1444, 1432, 1436, 1418, 1390][i], 1]) }); r('G', B(q.map(([x, y, c]) => Object.assign([x, y], { corner: !!c })))) }, 2))
  hide16(() => at('moss', 0, 0, 1, 0, () => { bold(() => r('G', PUFF('1046,1424 1060,1376 1110,1352 1180,1340 1260,1336 1340,1342 1410,1356 1462,1384 1470,1426 1400,1442 1320,1434 1230,1442 1130,1436', .2)), 2); for (const [x, y] of [[1096, 1404], [1440, 1410]]) ink(L([[x - 12, y - 20], [x, y], [x + 4, y - 26]]), 4) }))
  at('dog', 1262, 1400, [-.88, .88], 0, () => sittingyB('S', 'B', 26, () => { r('B', B('-112,-190! -74,-250 -52,-300! 0,-280 10,-200 -40,-150 -120,-150!')); r('R', B('-72,-292! 0,-262 82,-280! 100,-240! 14,-218 -90,-250!')); r('B', RR(26, -234, 92, 60, 26)); ink(L('54,-230 54,-178'), 5); ink(L('90,-230 90,-178'), 5) }))
  bold(() => { for (const [x, y, k] of [[1062, 1420, 1], [1222, 1434, .82], [1402, 1424, 1.05]]) at('pawgrass', x, y, k, 0, () => r('M', B('-44,0! -52,-34 -66,-58! -34,-40 -22,-16! -18,-52 -2,-80! 12,-48 16,-16! 34,-42 60,-54! 48,-28 42,0! 0,6'))) }, 2)
}),
scene('fireengine', 'Vintage Fire Engine', () => {
  bg('S'); pen(4, () => {
    // brickwork showing in large pieces, growing from the corners and from behind the arch
    const W = 94, H = 47; patch(-8, -8, [[0, 3], [-.5, 3], [0, 2], [-.5, 2], [0, 1], [-.5, 2], [0, 1]], W, H); patch(1508 - 4 * W, -8, [[0, 4], [.5, 4], [1, 3], [.5, 1], [2.5, 2], [3, 1], [2.5, 2], [3, 1]].filter((q, i) => i !== 3), W, H); patch(760, 234, [[-1, 2], [-.5, 2], [0, 2], [.5, 2], [1, 2], [.5, 2], [1, 2]], W, H); patch(1508 - 3 * W, 1000 - 7 * H, [[1, 1], [.5, 2], [2, 1], [1.5, 2], [1, 2], [.5, 3], [0, 3]], W, H)
    // the joints run on into the plaster and fade out
    const run = (x, y, list) => { for (const [a, b, c, d] of list) ink(L([[x + a * W, y + b * H], [x + c * W, y + d * H]]), 4) }
    run(-8, -8, [[3, 1, 3.4, 1], [2.5, 2, 3.1, 2], [2.8, 2, 2.8, 2.6], [2, 3, 2.3, 3], [1.5, 4, 1.9, 4], [1, 7, 1.5, 7], [.5, 7, .5, 7.7]]); run(1508 - 4 * W, -8, [[-.5, 1, 0, 1], [-.3, 1, -.3, 1.7], [.4, 3, 1, 3], [1.9, 4, 2.4, 4], [3, 8, 3.6, 8]]); run(1508 - 3 * W, 1000 - 7 * H, [[.4, 3, 1, 3], [.6, 3, .6, 3.6], [-.5, 6, 0, 6], [-.4, 6, -.4, 7]])
    // a true round arch: wedge stones on quoined posts, a fanlight over two plank doors
    const cx = 470, cy = 566, R = 420, q = 348
    r('K', [['M', cx - q, cy], ...ARC(cx, cy, q, 180, 360), ['Z']].filter((v, i) => i !== 1)); r('Y', [['M', cx - 190, cy], ...ARC(cx, cy, 190, 180, 360).slice(1), ['Z']]); each(7, i => ink(L([pol(cx, cy, 190, 202.5 + i * 22.5), pol(cx, cy, q, 202.5 + i * 22.5)]), 6))
    r('G', Q(cx - q, cy, q, 440)); r('G', Q(cx, cy, q, 440)); for (const x of [-232, -116, 116, 232]) ink(L([[cx + x, cy + 50], [cx + x, 1000]]), 4); r('S', Q(cx - q, cy - 10, 2 * q, 52))
    each(15, i => r(i % 2 ? 'S' : 'E', SEC(cx, cy, q, R, 180 + i * 12, 192 + i * 12))); each(5, i => { for (const f of [0, 1]) r(i % 2 ? 'E' : 'S', Q(f ? cx + q : cx - R, cy + i * 87, R - q, 87)) })
    r('R', RR(292, 18, 356, 100, 20)); each(3, i => r('Y', STAR(364 + i * 106, 69, 35, 5, .52)))
    r('E', Q(1090, 270, 260, 330)); r('K', Q(1124, 304, 192, 264)); ink(L('1220,304 1220,568'), 8); ink(L('1124,436 1316,436'), 8); r('E', RR(1066, 596, 308, 34, 8))
  })
  r('E', Q(-10, 1000, 1520, 520)); r('S', P('-20,1000 1520,1000 1520,1050 -20,1050')); ink(L('-10,1180 1510,1180'), 4); ink(L('-10,1370 1510,1370'), 4); for (const [x, y, v, w] of [[300, 1050, 230, 1180], [1230, 1050, 1290, 1180], [120, 1180, 0, 1370], [1000, 1180, 1030, 1370], [560, 1370, 530, 1520], [1080, 1370, 1130, 1520], [180, 1370, 90, 1520]]) ink(L([[x, y], [v, w]]), 4)
  // the engine from the side
  at('eng', 690, 1262, 1.13, 0, () => {
    const wheel = x => { r('E', E(x, -150, 150)); r('S', E(x, -150, 118)); each(10, i => ink(L([pol(x, -150, 34, i * 36 + 18), pol(x, -150, 118, i * 36 + 18)]), 11)); r('Y', E(x, -150, 38)); dot(x, -150, 10) }
    bold(() => {
      at('deck', 0, 0, 1, 0, () => { r('B', Q(-540, -760, 600, 70)); r('M', Q(-516, -690, 426, 280)) })
      // ladder on two posts with hooks above the hose reel
      for (const x of [-496, -110]) { r('E', Q(x - 24, -690, 48, 280)); dot(x, -640, 7); dot(x, -460, 7) }
      r('Y', E(-303, -534, 136)); at('hose', 0, 0, 1, 0, () => r('S', E(-303, -534, 108))); r('R', E(-303, -534, 82)); each(6, i => ink(L([pol(-303, -534, 24, i * 60), pol(-303, -534, 82, i * 60)]), 8)); r('Y', E(-303, -534, 26))
      r('B', P('-360,-404 -324,-540 -282,-540 -246,-404')); r('Y', E(-303, -534, 26))
      for (const x of [-500, -416, -332, -248, -164, -80, 4]) ink(L([[x, -752], [x, -690]]), 13)
      r('S', RR(-560, -778, 640, 30, 10)); r('S', RR(-560, -704, 640, 30, 10))
      // body with a panelled side
      r('R', B('-546,-420! -70,-420! -70,-190! -546,-190!')); r('Y', Q(-560, -430, 504, 30)); r('R', RR(-190, -376, 96, 140, 14)); dot(-110, -306, 7)
      // seat, cowl, steering wheel, helmet on the seat
      r('B', B('-76,-330! -90,-500 -70,-520 -44,-514 -30,-490 -22,-360! 100,-360 130,-344 130,-310! -76,-310!')); r('R', Q(-76, -312, 206, 124))
      ink(L('150,-390 78,-484'), 14); at('steer', 0, 0, 1, 0, () => r('Y', T('24,-446 128,-526', [15, 15])))
      at('helm', 28, -378, .54, -3, () => { r('R', B('-104,22! -70,-6 -56,-60 0,-84 50,-64 60,-10 104,16! 40,34 -40,36')); ink(O('-66,-4 0,8 58,-8'), 6); r('Y', B('24,-60! 54,-52 66,-20 46,-2! 26,-14')) })
      // bonnet, louvres, strap; brass radiator with its cap
      r('R', B('128,-190! 128,-404! 150,-424 300,-420 446,-410! 446,-190!')); for (const x of [190, 226, 262, 298, 334]) ink(L([[x, -366], [x, -326]]), 7); ink(L('128,-388 446,-380'), 5); r('Y', Q(390, -414, 26, 226))
      r('Y', B('444,-180! 444,-430 456,-448 486,-448 500,-430 500,-180!')); r('E', RR(456, -478, 32, 32, 8)); ink(L('472,-424 472,-200'), 5)
      // bell in a brass bow bolted to the bonnet
      ink(O('186,-420 188,-520 222,-566 262,-576 302,-566 336,-520 338,-414'), 12); ink(L('262,-574 262,-546'), 10); dot(262, -436, 11); r('Y', B('204,-446! 224,-470 230,-520 262,-546 294,-520 300,-470 320,-446!')); ink(O('228,-474 262,-468 296,-474'), 5)
      // frame with bumper on its bracket, running board, wheels under round mudguards
      r('E', RR(-560, -196, 1110, 34, 10)); r('E', RR(540, -236, 34, 96, 12)); r('E', RR(-190, -110, 370, 30, 10)); for (const x of [-120, 110]) ink(L([[x, -164], [x, -108]]), 12)
      for (const x of [-350, 330]) { wheel(x); r('R', [...ARC(x, -150, 196, 188, 352), ...ARC(x, -150, 153, 352, 188).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']]) }
      // lamp on a bracket
      at('bracket', 0, 0, 1, 0, () => r('E', P('508,-196 548,-196 540,-290 516,-290'))); r('Y', B('512,-340! 566,-352! 566,-252! 512,-264! 500,-302')); r('S', E(570, -302, 18, 54))
    }, 4)
  })
  // the station dog sits clear of the engine
  at('dal', 1322, 1478, [-.74, .74], 0, () => sittingyB('S', 'B', 12, () => { r('R', B('-52,-306! 0,-276 60,-290! 72,-262! 10,-240 -66,-268!')); for (const [x, y, a, b] of [[-60, -210, 14, 17], [20, -196, 12, 10], [-100, -140, 13, 11], [-30, -160, 10, 13], [64, -130, 9, 13], [-60, -84, 14, 11], [-118, -70, 9, 13], [44, -90, 8, 11], [96, -96, 6, 10], [-46, -40, 9, 8]]) dot(x, y, a, b, 20) }))
}),
scene('gondolalake', 'Swan Boats at Dusk', () => {
  bg('L'); pen(4, () => {
    r('Y', E(168, 640, 128));
    land('G', '-10,640 160,560 330,620 470,650 640,580 900,530 1200,540 1510,650')
    for (const [x, y, q] of [[60, 420, 34], [1390, 500, 34]]) star(x, y, q)
    crown(['O'], [[30, 740, 74, 1], [120, 756, 60], [1400, 730, 80], [1490, 740, 70]])
  })
  r('K', Q(-10, 790, 1520, 740)); pen(4, () => { for (const [x, y, w, h] of [[190, 960, 120, 17], [160, 1016, 80, 16]]) r('Y', B([[x - w, y], [x, y - h], [x + w, y], [x, y + h]])) })
  // lanterns on a cord from tree to tree
  const cord = [[-20, 70], [200, 170], [480, 220], [760, 222], [1080, 190], [1330, 120], [1520, 30]]
  for (const [u, k, c] of [[.088, .8, 'R'], [.19, .78, 'O'], [.45, .8, 'P'], [.615, .8, 'R'], [.735, .86, 'O'], [.885, .92, 'P']]) at('lamp', ...along(cord, u).p, k, 0, () => { ink(L('0,0 0,40'), 8); at('hang', 0, 14, 1, 0, () => { bold(() => { r(c, B('-36,48! -78,82 -78,124 -36,158! 36,158! 78,124 78,82 36,48!')); r('Y', RR(-46, 20, 92, 40, 8)); r('Y', RR(-46, 146, 92, 40, 8)); ink(O('-19,74 -28,103 -19,132'), 4); ink(O('19,74 28,103 19,132'), 4) }, 1); for (const x of [-12, 0, 12]) ink(L([[x, 186], [x, 216]]), 4) }) })
  ink(O(cord), 8)
  // a second boat far out
  const small = () => { for (const x of [-46, 84]) ink(L([[x, -200], [x, -60]]), 12); r('P', B('-86,-186! -70,-236 20,-262 110,-236 126,-186!')); r('S', B('-150,0! -168,-50 -150,-86 -166,-140 -200,-160! -214,-196 -186,-224 -150,-214 -122,-170 -118,-110 -112,-72 -60,-66! 100,-66! 170,-110! 160,-40 120,0!')); r('R', B('-196,-224! -248,-204 -290,-164! -240,-152 -186,-146!')); dot(-170, -190, 6); r('O', B('-78,-50! 20,-58 130,-58! 94,-10 -20,-6 -66,-20')) }
  // the big boat: swan hull, bench, canopy on four posts
  at('far', 200, 912, .61, 0, () => bold(small, 3))
  at('swan', 118, 88, .925, 0, () => {
    bold(() => {
      for (const x of [668, 1128]) r('S', Q(x - 16, 560, 32, 380))
      // the bench runs from post to post, its back in three padded lobes, a cushion in the middle
      const lobe = (c, x) => { r(c, B([[0, 960], [0, 742], [22, 712], [72, 698], [122, 712], [144, 742], [144, 960]].map(([a, b], i) => Object.assign([x + a, b], { corner: i < 2 || i > 4 })))); if (c === 'R') for (const u of [48, 96]) ink(O([[x + u, 740], [x + (u < 72 ? 44 : 100), 780], [x + u, 826]]), 5) }
      at('bench', 0, 0, 1, 0, () => { lobe('R', 684); lobe('O', 826) }); lobe('R', 968); r('R', RR(810, 850, 220, 90, 34)); r('K', mv(RR(-50, -50, 100, 100, 22), 898, 800, 1, -18)); dot(898, 800, 6); for (const a of [35, 125, 215, 305]) ink(L([pol(898, 800, 16, a), pol(898, 800, 30, a)]), 4)
      // fringe and roof
      r('O', [['M', 600, 580], ['L', 1200, 580], ['L', 1200, 600], ...Array.from({ length: 8 }, (_, i) => ['C', 1200 - i * 75, 652, 1125 - i * 75, 652, 1125 - i * 75, 600]), ['Z']])
      const roof = B('580,586! 640,500 760,440 900,420 1040,440 1160,500 1220,586!'); r('S', roof); within(roof, () => { r('P', B('900,404! 852,456 818,520 806,600! 994,600! 982,520 948,456')); r('P', B('900,404! 806,446 722,512 680,600! 540,600! 540,380!')); r('P', B('900,404! 994,446 1078,512 1120,600! 1260,600! 1260,380!')) }); ink(roof, 6); r('Y', E(900, 404, 27))
    }, 5)
    bold(() => {
      // neck and body in one line: crown, nape, back of the neck, rim of the cockpit, tail, keel, breast, throat
      const body = B('300,300 356,262 424,280 462,350 456,440 420,530 396,620 410,710 470,800 560,850 640,866! 1180,866! 1270,840 1350,770 1420,680! 1424,760 1410,820! 1438,804 1462,794! 1446,880 1396,980 1300,1070 1200,1170! 400,1170! 310,1090 250,1000 236,880 268,760 316,640 346,530 356,430 330,390 290,384 262,360')
      r('S', body)
      // two plumes in the tail, small feathers on the breast
      at('plume', 0, 0, 1, 0, () => within(body, () => { r('P', B('1410,820! 1384,856 1346,880! 1316,850 1304,800! 1304,600! 1500,600! 1500,820!')); r('L', B('1410,820! 1384,856 1346,880! 1368,950 1366,1040! 1520,1040! 1520,740!')) })); ink(body, 6)
      r('Y', RR(616, 850, 580, 44, 20))
      // the wing carved on the side, three rows of feathers
      // the folded wing: a smooth shoulder in front, two rows of coverts, long quills to the raised tip
      at('wing', 0, 306, [1, .7], 0, () => {
      const wing = B('470,980 480,920 540,894 640,900 800,926 980,926 1140,896 1292,818! 1300,874 1244,930! 1256,976 1200,1026 1130,1044! 1138,1092 1070,1126 960,1132 800,1118 620,1080 510,1030'); r('L', wing)
      within(wing, () => {
        for (const t of ['1244,930 1100,976 860,1000', '1130,1044 1000,1060 860,1064']) ink(O(t), 6)
        const row = (list, w, h, c, c2) => list.forEach(([x, y, a], i) => r(i % 2 ? c2 : c, mv(B([[-30, -w * .5], [h * .6, -w * .52], [h, 0], [h * .6, w * .52], [-30, w * .5]].map((q, k) => Object.assign(q, { corner: k === 0 || k === 4 }))), x, y, 1, a)))
        row([[836, 1088, 2], [890, 1012, -5], [880, 952, -9]], 78, 190, 'O', 'P'); row([[690, 1062, 6], [735, 1000, 0], [730, 950, -2]], 78, 190, 'P', 'O')
        r('L', B('400,820! 700,820! 752,890 780,930! 740,950 762,990! 724,1004 700,1040 690,1120! 400,1120!'))
        for (const [x, y] of [[560, 950], [640, 950], [600, 996], [676, 1000], [630, 1044]]) ink(O([[x - 26, y - 8], [x, y + 14], [x + 26, y - 8]]), 5)
      }); ink(wing, 11)
      })
      ink(O('1356,832 1382,800 1398,764'), 4); ink(O('1396,930 1416,888 1430,846'), 4)
      for (const [x, y] of [[300, 880], [356, 880], [412, 880], [282, 926], [328, 926], [384, 926], [440, 926], [300, 972], [356, 972], [412, 972], [328, 1018], [384, 1018], [356, 1064], [412, 1064]]) ink(O([[x - 19, y - 8], [x, y + 12], [x + 19, y - 8]]), 5)
      // bill, knob, eye, a wreath of flowers round the neck
      r('O', B('296,306! 250,318 196,362 146,402! 190,420 244,412 298,390! 306,350')); r('U', B('252,330! 250,296 272,274 302,276 318,298! 318,326 306,352 300,386! 286,362 272,340')); ink(O('164,402 220,390 282,380'), 5); ink([...E(378, 328, 17, 20), ...F(E(372, 321, 6, 7), 372)], 1, true)
    }, 5)
    bold(() => { for (const [x, y, q, c] of [[272, 750, 60, 'P'], [440, 762, 60, 'P'], [356, 796, 66, 'R']]) bloom(x, y, q, -6, c, 'Y', .95, x) }, 3)
  })
  // water round the hull, lilies
  bold(() => r('U', B('-20,1166! 80,1144 170,1144 250,1166! 340,1140 450,1136 540,1162! 640,1136 760,1136 850,1162! 950,1136 1070,1136 1160,1162! 1260,1140 1360,1138 1430,1162! 1480,1148 1520,1146! 1520,1530! -20,1530!')), 2)
  for (const t of ['300,1206 420,1192 540,1208', '700,1200 840,1186 980,1202', '1120,1198 1220,1186 1320,1200', '420,1286 540,1272 660,1288', '860,1300 960,1288 1060,1302', '1240,1270 1340,1258 1440,1272', '880,1400 940,1392 1000,1402', '420,1470 480,1462 540,1472', '40,1226 100,1218 160,1228']) ink(O(t), 5)
  const lily = (x, y, k, c) => at('lily', x, y, k, 0, () => { for (const a of [-160, -20]) r(c, PET(0, 0, a, 0, 130, 60)); for (const a of [-130, -50]) r(c, PET(0, 0, a, 0, 140, 64)); r(c, PET(0, 6, -90, 0, 146, 76)) })
  const pad = (x, y, w, h) => { r('G', [['M', x, y], ['L', x + w, y - h * .3], ...E(x, y, w, h).slice(1, 4), ['C', x + w * .3, y - h, x + w * .6, y - h * .9, x + w * .82, y - h * .62], ['Z']]); for (const a of [20, 70, 130, 200, 260]) { const [u, v] = pol(0, 0, 1, a); ink(L([[x + u * w * .25, y + v * h * .25], [x + u * w * .7, y + v * h * .7]]), 4) } }
  bold(() => { pad(230, 1420, 190, 62); lily(210, 1400, 1.1, 'P'); pad(1290, 1440, 170, 54); pad(1090, 1476, 110, 36); pad(690, 1420, 120, 38); r('P', PET(690, 1420, -90, 0, 110, 66)); r('P', PET(690, 1424, -140, 0, 86, 46)); r('P', PET(690, 1424, -40, 0, 86, 46)); lily(1330, 1420, .95, 'S') }, 4)
}),
scene('caravan', 'Painted Wagon', () => {
  bg('K'); pen(4, () => {
    r('Y', E(210, 230, 96)); cumulus(500, 210, 300, 0); cumulus(1240, 250, 280, 1)
    land('M', '-10,780 200,690 480,760 800,640 1150,740 1510,650')
    land('G', '-10,900 500,870 1000,910 1510,880')
  })
  pen(5, () => { for (const [x, y, k, m] of [[1408, 932, .8, 1], [90, 960, .8, -1]]) at('tree', x, y, [k * m, k], 0, () => { r('B', B('-54,6! -26,-30 -18,-90 -24,-190! 30,-190! 22,-90 32,-28 60,6! 24,-2 4,12!')); crown(['G'], [[-70, -240, 80], [80, -230, 76], [-40, -350, 84], [60, -360, 80], [4, -270, 80]]) }) })
  r('M', B('-20,1150! 400,1136 900,1146 1520,1130! 1520,1530! -20,1530!'))
  at('path', 0, 0, 1, 0, () => pen(5, () => r('S', B('112,1234! 170,1234! 240,1310 400,1410 640,1530! 330,1530! 190,1420 116,1320'))))
  at('wag', 706, 1230, 1, 0, () => {
    const W = [[-250, 142], [250, 142]]
    bold(() => {
      // steps at the back: a sawn side board with three treads, standing on the ground
      r('B', P('-420,-256 -478,-256 -478,-178 -536,-178 -536,-100 -594,-100 -594,0 -540,0 -400,-190')); for (const [x, y] of [[-496, -272], [-554, -194], [-612, -116]]) r('Y', RR(x - 10, y - 4, 98, 34, 8))
      // undercarriage: axle blocks and leaf springs carry the floor, the shafts rest on their prop
      for (const [x, q] of W) { r('E', B([[x - 104, -262, 1], [x + 104, -262, 1], [x + 56, -224], [x, -206], [x - 56, -224]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))); ink(O([[x - 76, -250], [x, -226], [x + 76, -250]]), 4); r('B', Q(x - 26, -212, 52, 90)) }
      r('B', RR(-250, -170, 500, 40, 6)); r('E', RR(-84, -258, 168, 66, 12)); for (const x of [-44, 44]) ink(L([[x, -256], [x, -194]]), 6)
      at('farshaft', 0, 0, 1, 0, () => { r('Y', T('330,-216 480,-210 620,-222 752,-250', [16, 16, 16, 15])); r('E', P('668,-160 704,-160 748,0 708,0')) }); r('E', P('636,-160 672,-160 628,0 588,0')); at('brace', 0, 0, 1, 0, () => r('E', P('612,-76 724,-76 732,-42 604,-42'))); at('swingle', 0, 0, 1, 0, () => r('B', RR(446, -240, 36, 96, 10))); r('Y', T('330,-150 480,-144 620,-156 744,-182', [16, 16, 16, 15]))
      r('B', B('-440,-300! 440,-300! 440,-258! -440,-258!'))
      // body: flared side, boarded, with a carved rail at foot and top
      const w = P('-330,-300 -372,-600 372,-600 330,-300'); r('P', w)
      within(w, () => { r('R', P('-400,-610 400,-610 400,-566 -400,-566')); r('Y', P('-400,-366 400,-366 400,-290 -400,-290')) }); ink(w, 6)
      each(11, i => ink(O([[-300 + i * 56, -318], [-272 + i * 56, -350], [-244 + i * 56, -318]]), 5))
      for (const f of [-1, 1]) { r('S', B([[f * 124, -546, 1], [f * 338, -546, 1], [f * 320, -386, 1], [f * 124, -386, 1]].map(q => Object.assign(q.slice(0, 2), { corner: true })))); at('orn', f * 226, -466, .78, 0, () => { for (const a of [45, 135, 225, 315]) r('M', PET(0, 0, a, 26, 96, 48)); for (const a of [0, 90, 180, 270]) r('R', PET(0, 0, a, 20, a % 180 ? 80 : 104, 50)); r('Y', E(0, 0, 28)) }) }
      // window with shutters open and a flower box
      r('Y', Q(-92, -560, 184, 176)); r('K', Q(-64, -536, 128, 140)); ink(L('0,-536 0,-396'), 7); r('S', B('-64,-536! -8,-536! -16,-480 -64,-440!')); r('S', B('64,-536! 8,-536! 16,-480 64,-440!'))
      r('R', PUFF('-98,-366 -94,-402 -50,-420 0,-410 50,-420 94,-402 98,-366', .34, true)); for (const [x, y] of [[-62, -392], [-22, -396], [24, -390], [64, -394]]) dot(x, y, 7); r('B', B('-106,-370! 106,-370! 92,-318! -92,-318!'))
      // porch: turned posts and rails before and behind
      for (const x of [-404, 404]) r('O', B([[x - 18, -300, 1], [x - 16, -350], [x - 30, -386], [x - 16, -420], [x - 18, -600, 1], [x + 18, -600, 1], [x + 16, -420], [x + 30, -386], [x + 16, -350], [x + 18, -300, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] }))))
      // roof with a raised lantern, windows in it
      r('E', RR(338, -850, 46, 170, 8)); r('E', B('310,-840! 361,-896 412,-840!'))
      r('S', Q(-256, -810, 512, 120)); each(5, i => r('K', RR(-226 + i * 97, -780, 64, 62, 10))); r('R', B('-290,-790! -270,-828 -120,-850 0,-854 120,-850 270,-828 290,-790!'))
      r('R', B('-460,-606! -440,-660 -330,-704 0,-722 330,-704 440,-660 460,-606!')); ink(O('-390,-650 -200,-680 0,-686 200,-680 390,-650'), 5)
      r('Y', [['M', -474, -622], ['L', 474, -622], ['L', 474, -596], ...Array.from({ length: 12 }, (_, i) => ['C', 474 - i * 79, -548, 395 - i * 79, -548, 395 - i * 79, -596]), ['Z']])
      for (const [x, q] of W) { r('R', [...E(x, -q, q)]); r('E', E(x, -q, q * .78)); within(E(x, -q, q * .78), () => at('spoke', 0, 0, 1, 0, () => each(8, i => r('Y', T([pol(x, -q, q * .2, i * 45 + 22.5), pol(x, -q, q * .9, i * 45 + 22.5)], [13, 19], 0, 1, false))))); ink(E(x, -q, q * .78), 6); r('R', E(x, -q, q * .36)); r('Y', E(x, -q, q * .13)) }
    }, 5)
  })
  // a hen with her chicks in the yard
  bold(() => {
    at('hen', 1226, 1424, .92, 0, () => {
      at('leg', 0, 0, 1, 0, () => { for (const x of [-8, 52]) { ink(O([[x + 2, 10], [x + 7, 32], [x, 58]]), 11); ink(O([[x - 38, 66], [x - 20, 56], [x, 56], [x + 26, 66]]), 9); ink(L([[x, 56], [x - 10, 74]]), 9) } r('S', B('-42,-34! 26,-34! 18,8 6,34! -18,34! -34,4')); r('S', B('20,-34! 88,-34! 80,8 68,34! 44,34! 28,4')) })
      r('R', B('-110,-176! -134,-212 -118,-236 -94,-222! -92,-258 -58,-256 -58,-224! -32,-234 -18,-210 -40,-170!'))
      r('Y', B('-92,-190! -178,-150! -92,-114!')); r('R', B('-112,-140! -136,-106 -116,-78 -88,-100!'))
      r('S', B('-112,-160 -100,-190 -70,-194 -44,-170 -30,-120 20,-100 60,-120 96,-180! 120,-176 128,-150! 150,-140 150,-112! 160,-90 130,-40 80,-14 10,-10 -56,-30 -88,-76 -96,-124'))
      r('B', B('-30,-84! 20,-96 80,-80 118,-58! 70,-34 20,-34 -20,-52')); ink(O('30,-74 50,-62 80,-58'), 4); ink(O('10,-62 30,-48 56,-46'), 4); eye(-82, -162, 7); ink(O('112,-172 100,-140 96,-112'), 4)
    })
    for (const [x, y, f, k] of [[880, 1462, 1, 1.2], [716, 1440, -1, 1.05]]) at('chick', x, y, [k * f, k], 0, () => { ink(L('-6,-8 -8,18 -20,22'), 6); ink(L('14,-8 14,18 2,22'), 6); r('R', Q(-2000, -2000, 6, 6)); ink(P('44,-75 74,-63 46,-51'), 4, true); r('Y', B('-52,-46! -30,-44 -6,-54 0,-84 26,-94 50,-76 48,-46 40,-14 8,-2 -28,-12')); eye(30, -70, 5); ink(O('-22,-34 -6,-22 14,-28'), 4) })
    wild(110, 1535, 230, 0, 'P', 'Y', -14, 66); wild(262, 1535, 170, 0, 'Y', 'O', 16, 62); at('grass', 0, 0, 1, 0, () => gone('G')); wild(1452, 1535, 130, 0, 'P', 'Y', 8, 58); clump(180, 1530, .9); clump(1426, 1530, .7, -1)
  }, 3)
}),
scene('paddlesteamer', 'Riverboat Queen', () => {
  bg('K'); pen(4, () => {
    r('Y', E(1320, 270, 100)); land('M', '-10,820 160,740 400,790 760,730 1100,790 1340,720 1510,760')
    crown(['G'], [[60, 900, 80], [1400, 890, 80], [1490, 870, 90]]); land('G', '-10,960 400,940 900,950 1510,936')
  })
  r('U', Q(-10, 985, 1520, 545)); for (const t of ['10,1060 50,1052 90,1062', '1420,1090 1460,1082 1500,1092']) ink(O(t), 5)
  const X = 660, Y = 1012, c3 = q => Object.assign(q.slice(0, 2), { corner: !!q[2] })
  const trim = (x0, x1, y, n, c) => { const w = (x1 - x0) / n; r(c, [['M', x0, y], ['L', x1, y], ['L', x1, y + 16], ...Array.from({ length: n }, (_, i) => ['C', x1 - i * w, y + 46, x1 - (i + 1) * w, y + 46, x1 - (i + 1) * w, y + 16]), ['Z']]) }
  const rail = (x0, x1, y, h, n) => { r('E', Q(x0, y - h, x1 - x0, h)); const w = (x1 - x0) / n; each(n, i => { const a = x0 + i * w; if (i) ink(L([[a, y - h], [a, y]]), 6); const m = Math.min(46, w * .34); ink(L([[a + m, y - h + 22], [a + w - m, y - 20]]), 5); ink(L([[a + w - m, y - h + 22], [a + m, y - 20]]), 5) }) }
  bold(() => {
    // smoke from the crowned funnels
    at('smoke', 34, 0, 1, 0, () => { r('S', PUFF('990,186 930,198 860,170 790,204 700,184 610,218 520,184 420,208 330,172 340,120 430,88 540,94 640,62 760,84 870,58 980,80 1050,124 1040,178', .3)) 
      for (const t of ['500,124 540,100 570,124 552,150', '720,104 764,86 790,114 768,136', '900,96 940,82 960,106']) ink(O(t), 5) })
    for (const x of [896, 1034]) { r('E', Q(x - 34, 230, 68, 400)); r('Y', Q(x - 40, 420, 80, 42)); r('Y', B([[x - 36, 250, 1], [x - 40, 214], [x - 58, 168, 1], [x - 28, 184], [x, 152, 1], [x + 28, 184], [x + 58, 168, 1], [x + 40, 214], [x + 36, 250, 1]].map(c3))) }
    // flagstaffs
    ink(L('1380,1010 1380,450'), 10); r('R', B('1376,470! 1330,452 1280,486 1210,466! 1236,508 1210,550! 1280,570 1330,536 1376,554!')); r('Y', E(1380, 440, 21))
    // wheelhouse
    r('S', Q(550, 440, 220, 180)); for (const x of [572, 680]) r('K', RR(x, 480, 68, 84, 12)); r('R', B('516,446! 590,404 636,366! 684,366! 730,404 804,446!')); r('Y', E(660, 338, 28))
    // upper deck
    r('S', Q(332, 640, 828, 180)); for (const [i, x] of [360, 480, 600, 720, 840, 960, 1070].entries()) r(i % 3 === 1 ? 'R' : 'K', ARCH(x, 672, 74, 160))
    for (const x of [270, 1222]) r('Y', Q(x - 16, 630, 32, 190))
    rail(250, 1242, 826, 72, 10)
    r('R', Q(236, 600, 1018, 42)); trim(246, 1244, 640, 14, 'Y')
    // main deck
    r('S', Q(262, 870, 948, 180)); for (const [i, x] of [280, 380, 940, 1040, 1130].entries()) r(i % 2 ? 'R' : 'K', ARCH(x, 906, 74, 150))
    r('Y', Q(188, 860, 32, 190)); r('Y', Q(1250, 860, 32, 190))
    r('R', Q(150, 826, 1160, 42)); trim(160, 1300, 866, 16, 'Y')
    // hull
    const hu = B('110,1040! 700,1046 1200,1040 1330,1020 1450,970! 1440,1060 1390,1160 1310,1260! 180,1260! 130,1180 110,1100!'); r('R', hu); within(hu, () => r('S', B('60,1000! 1470,930! 1470,1036! 1360,1086 1200,1100 700,1104 60,1100!'))); ink(hu, 6)
    rail(120, 400, 1046, 68, 2); rail(920, 1290, 1046, 68, 3)
    // plank line, portholes and name board on the hull
    within(hu, () => { ink(O('60,1176 700,1184 1200,1180 1400,1150'), 5) }); for (const x of [236, 340]) { r('Y', E(x, 1140, 29)) }
    r('Y', RR(990, 1106, 300, 74, 20)); at('gem', 0, 0, 1, 0, () => { for (const x of [1045, 1140, 1235]) r('U', P([[x - 34, 1143], [x, 1119], [x + 34, 1143], [x, 1167]]), 5) })
    // the lower half of the wheel: arms from the hub to the rim, and on each a paddle that stands out beyond it
    r('E', [...ARC(X, Y, 246, 0, 180), ['Z']])
    gone('B'); each(6, i => at('board', X, Y, 1, i * 30, () => r('B', RR(172, -31, 72, 62, 8)))); each(5, i => at('arm', X, Y, 1, 30 + i * 30, () => r('S', Q(60, -16, 110, 32)))); at('rim', 0, 0, 1, 0, () => r('Y', SEC(X, Y, 158, 190, 0, 180))); r('R', [...ARC(X, Y, 88, 0, 180), ['Z']])
    // the paddle box: a sunburst over the axle
    r('Y', [...ARC(X, Y, 262, 180, 360), ['Z']]); each(9, i => r(i % 2 ? 'R' : 'O', SEC(X, Y, 92, 230, 182 + i * 19.6, 182 + (i + 1) * 19.6)))
    r('Y', [...ARC(X, Y, 92, 180, 360), ['Z']]); r('R', STAR(X, Y - 41, 35, 5, .5)); r('S', RR(X - 290, Y - 6, 580, 44, 14)); each(9, i => dot(X - 248 + i * 62, Y + 16, 6))
  }, 4)
  bold(() => {
    // foam where the blades leave the water
    for (const [x, f] of [[392, 1], [928, -1]]) at('foam', x, 1244, [f, 1], 0, () => { r('S', PUFF('-96,40 -92,-14 -50,-44 0,-40 30,-84 80,-76 104,-30 158,-26 176,40', .36)); ink(O('-54,-4 -40,-18 -24,-8'), 5); ink(O('40,-40 56,-52 72,-38'), 5) })
    r('K', B('-20,1236! 60,1216 170,1206 240,1236! 330,1212 440,1212 510,1242! 610,1230 720,1230 820,1250! 930,1226 1060,1220 1140,1250! 1250,1226 1350,1206 1420,1236! 1480,1222 1520,1216! 1520,1530! -20,1530!'))
    r('U', B('-20,1390! 120,1350 260,1356 370,1396! 520,1360 700,1368 820,1408! 940,1384 1080,1400 1180,1456 1236,1530! -20,1530!'))
    gone('S', 2)
  }, 2)
  for (const t of ['60,1300 150,1286 240,1306', '380,1334 460,1324 540,1344', '620,1312 720,1304 820,1330', '930,1320 1060,1306 1150,1326', '420,1440 540,1426 640,1450', '760,1480 880,1466 980,1490']) ink(O(t), 5)
  bold(() => { for (const [x, h, b] of [[1250, 150, -14], [1350, 190, 8], [1430, 140, 12]]) { reed(x, 1530, h, b, x > 1400 ? -1 : 1); ink(L([[x + b, 1530 - h - 70], [x + b * 1.2, 1530 - h - 106]]), 7); r('B', RR(x + b - 24, 1530 - h - 76, 48, 116, 24)) } grass(1396, 1535, 130, 3, 'G', .7); grass(110, 1535, 190, 4, 'G', .9); }, 3)
}),
scene('hangglider', 'Riding the Thermals', () => {
  bg('K'); pen(4, () => {
    r('Y', E(1330, 170, 100)); cumulus(250, 300, 400, 1); cumulus(1036, 190, 250, 0); for (const [x, y, k] of [[560, 128, 1], [608, 196, .7]]) at('kite', x, y, k, -8, () => ink(O('-52,-6 -30,-26 0,0! 26,-30 56,-12'), 6 / k))
    r('L', P('-20,800 0,550 40,606 150,470 234,571 350,572 440,560 560,540 700,520 860,468 1010,590 1060,620 1130,560 1240,640 1400,480 1510,600 1520,560 1520,900 -20,900'))
    r('S', P('150,470 80,556 120,542 150,582 186,544 225,560')); r('S', P('1400,480 1322,563 1366,554 1402,596 1440,556 1474,562'))
    // the valley below: hills one behind the other, a village on the left and a wood on the right
    r('M', B('-20,810! 200,776 460,806 760,790 1080,814 1300,780 1520,806! 1520,1300! -20,1300!'))
    // one field in strips of two crops that spread towards the viewer
    gone('Y'); gone('O'); at('strips', 0, 0, 1, 0, () => { const hill = B('-20,950! 160,880 420,850 850,846 1060,850 1300,870 1520,920! 1520,1200! -20,1200!'), xs = [-90, 40, 160, 275, 378, 470, 556, 690, 790, 900, 1000, 1105, 1215, 1330, 1450, 1580], foot = x => x + (x - 845) * .9
      within(hill, () => each(xs.length - 1, i => r(i % 2 ? 'O' : 'Y', P([[xs[i], 780], [xs[i + 1], 780], [foot(xs[i + 1]), 1240], [foot(xs[i]), 1240]])))); ink(hill, 4) })
  })
  // the valley floor with its river, trees, and flowers of the slope they started from
  land('M', '-10,1090 260,1062 740,1044 1200,1062 1510,1090')
  pen(5, () => { r('U', B('752,1046! 772,1090 716,1150 676,1224 770,1316 650,1430 560,1540! 1010,1540! 980,1430 1040,1316 862,1224 838,1150 842,1090 806,1046!')); for (const t of ['740,1180 780,1172 820,1182', '800,1300 870,1290 940,1302', '690,1450 760,1440 840,1452', '830,1396 900,1388 950,1398']) ink(O(t), 4)
    // a farm on the left bank; the bushes stand close together in three clumps: behind the barn, by the river and at the right edge
    at('barn', 424, 1176, 1, 0, () => { r('R', P('40,0 40,-64 176,-64 176,0')); r('L', P('0,-116 138,-116 184,-60 44,-60')); r('S', P('-44,0 -44,-62 0,-116 44,-62 44,0')); r('R', P('-20,0 -20,-52 20,-52 20,0')); r('S', Q(92, -44, 40, 30)) })
    shrub('G', 96, 1206, 290, 196, 0); shrub('G', 1440, 1200, 270, 190, 2); shrub('G', 1296, 1224, 176, 104, 1); shrub('G', 282, 1216, 190, 112, 2); shrub('G', 372, 1232, 104, 58, 1); shrub('G', 1196, 1236, 100, 56, 0); at('copse', 0, 0, 1, 0, () => { shrub('G', 1010, 1112, 140, 88, 2); shrub('G', 1102, 1120, 104, 62, 1); shrub('G', 922, 1128, 112, 68, 0) })
    for (const t of ['40,1228 110,1232 180,1230', '300,1250 360,1254 420,1250', '1180,1254 1260,1258 1330,1252', '950,1146 1030,1150 1100,1144', '480,1194 540,1198 590,1194']) ink(O(t), 4) })
  land('Y', '-10,1310 160,1290 340,1340 460,1420 540,1530'); land('Y', '1080,1530 1160,1430 1290,1360 1400,1330 1510,1330')
  bold(() => { for (const [x, y, h, v, c, c2, b, q] of [[70, 1540, 230, 0, 'S', 'O', 16, 58], [404, 1540, 128, 0, 'L', 'O', 14, 58], [1420, 1540, 196, 0, 'R', 'Y', -14, 66], [1246, 1540, 136, 0, 'S', 'O', 8, 56]]) wild(x, y, h, v, c, c2, b, q); cupPoppy(236, 1540, 188, 1.24, 5, 'R', 'O'); grass(140, 1540, 110, 3, 'G', .8); clump(160, 1532, .85)
    // at the right every leaf stands by itself, the near ones over the far ones
    at('blade', 0, 0, 1, 0, () => { for (const [x, a, l, w] of [[1200, -114, 108, 62], [1296, -88, 118, 66], [1352, -58, 88, 56], [1440, -62, 136, 72]]) r('G', PET(x, 1544, a, 0, l, w)) }) }, 1)
  // the glider in a gentle turn, seen from in front and a little below: the whole wing lies open above the pilot
  at('glider', 760, 396, 1, -10, () => {
    const lead = t => [640 * t, -200 + 350 * t ** 1.08], trail = t => [610 * t, 205 - 350 * t + 350 * t * t], at5 = (f, t, u) => { const [a, b] = lead(t), [c, d] = trail(t); return [f * (a + (c - a) * u), b + (d - b) * u] }
    const run = (f, a, b, u) => Array.from({ length: 9 }, (_, i) => at5(f, a + (b - a) * i / 8, u)), cell = (c, f, a, b, u, v) => r(c, P([...run(f, a, b, u), ...run(f, a, b, v).reverse()]))
    const rod = (p, q, k, c = 'E') => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]), a = (q[1] - p[1]) / n * k, b = (p[0] - q[0]) / n * k; r(c, P([[p[0] + a, p[1] + b], [q[0] + a, q[1] + b], [q[0] - a, q[1] - b], [p[0] - a, p[1] - b]])) }
    // the right wire goes down behind the boot to the foot of the frame
    for (const f of [-1, 1]) { const a = [f * 300, 520], b = at5(f, .7, .8), t = f > 0 ? .22 : 0; ink(L([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], b]), 6) }
    bold(() => { for (const f of [-1, 1]) { const U = [0, .2, .4, .6, .8, 1]; each(5, i => { cell('RYRYR'[i], f, U[i], U[i + 1], .25, .62); cell('YOYOY'[i], f, U[i], U[i + 1], .62, 1) }); each(3, i => cell('OSO'[i], f, [0, .4, .8][i], [.4, .8, 1][i], 0, .25)) } }, 6)
    bold(() => { ink(L('0,-150 0,20'), 10); r('U', B('0,-226! 34,-206 64,-168! 30,-150 0,-156 -30,-150 -64,-168! -34,-206')) }, 3)
    // the pilot lies flat in his harness, a sleeve from the shoulders to the feet; one line runs from the hub to the middle of his back
    at('sleeve', 0, 0, 1, 0, () => bold(() => {
      const bag = B('-150,350! -110,322 -50,310 0,308 70,318 160,344 250,372 330,396! 352,408 366,430 360,454 336,468! 312,474 280,478! 240,512! 262,522! -112,522! -122,470!'); r('U', bag)
      within(bag, () => { r('Y', B('66,290! 80,350 82,430 68,530! 114,530! 130,430 126,350 112,290!')); r('R', B('284,370! 298,410 286,500! 400,500! 400,370!')) }); ink(bag)
      ink(O('158,420 186,425 212,427'), 5) }, 5))
    ink(L('0,20 0,300'), 11); at('plate', 0, 0, 1, 0, () => bold(() => r('O', B('-30,312! -18,292! 18,292! 30,314! 0,322')), 2))
    bold(() => { rod([-10, 10], [-300, 520], 17, 'G'); rod([10, 10], [300, 520], 17, 'G'); r('Y', E(0, 2, 32)) }, 4)
    at('bar', 0, 0, 1, 0, () => bold(() => rod([-336, 520], [336, 520], 20, 'G'), 4))
    // the arms reach down from the shoulders to the bar
    at('arms', 0, 0, 1, 0, () => bold(() => {
      r('R', B('-196,350! -230,366 -258,404 -264,446 -248,508! -198,508! -208,452 -184,420 -150,400!'))
      r('R', B('-150,352! -100,346 -60,366 -30,408 -18,452 -34,508! -84,508! -74,456 -96,430 -150,424!')) }, 5))
    at('hands', 0, 0, 1, 0, () => { bold(() => { for (const x of [-224, -58]) r('S', B([[x - 38, 502], [x - 26, 486], [x, 482], [x + 28, 488], [x + 38, 504], [x + 38, 536], [x + 26, 552], [x - 18, 554], [x - 36, 540]])) }, 4); for (const x of [-224, -58]) for (const u of [-16, 1, 18]) ink(L([[x + u, 522], [x + u, 544]]), 4) })
    at('face', -166, 338, .84, 0, () => {
      bold(() => { r('S', B('-54,-20! -56,30 -30,64 0,74 30,64 56,30 54,-20!')); r('R', B('-66,8! -80,-40 -56,-88 0,-106 56,-88 80,-40 66,8! 56,-22 0,-34 -56,-22')) }, 4)
      ink(O('-40,-94 -30,-60 -28,-32'), 5); ink(O('40,-94 30,-60 28,-32'), 5); r('K', B('-60,-22! 0,-34 60,-22! 58,4 30,12 10,0 0,-6! -10,0 -30,12 -58,4')); ink(O('-18,44 0,52 18,44'), 6) })
  })
}),
scene('dogsled', 'Dog Sled Team', () => {
  bg('U'); pen(4, () => {
    // northern lights: two hanging curtains with their folds
    const veil = (c, c2, low, h, n) => { const up = low.map(([x, y], i) => [x + 30, y - h * (1 + .14 * Math.sin(i * 2.1))]), mid = low.map(([x, y]) => [x + 12, y - h * .42]); r(c2, [...O(low.map(q => q)), ['L', ...up.at(-1)], ...O([...up].reverse()).slice(1), ['Z']]); r(c, [...O(low), ['L', ...mid.at(-1)], ...O([...mid].reverse()).slice(1), ['Z']]); each(n, i => { const u = (i + .5 + .22 * Math.sin(i * 2.3)) / n, a = along(low, u).p, b = along(mid, u).p, f = [.72, .5, .8][i % 3]; ink(L([[a[0], a[1]], [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]]), 4); if (i % 4 === 1) { const e = along(up, u).p; ink(L([[b[0] + (e[0] - b[0]) * .12, b[1] + (e[1] - b[1]) * .12], [b[0] + (e[0] - b[0]) * .62, b[1] + (e[1] - b[1]) * .62]]), 4) } }) }
    veil('M', 'L', [[-40, 330], [130, 250], [330, 262], [520, 340], [720, 330], [900, 220], [1120, 170], [1330, 220], [1540, 180]], 230, 22)
    for (const [x, y, q] of [[330, 420, 30], [760, 440, 28], [1050, 300, 30], [1240, 400, 28], [60, 440, 26]]) star(x, y, q)
    land('L', '-10,700 160,640 420,690 700,650 1000,700 1510,640', 900)
  })
  land('M', '-10,790 300,770 700,790 1100,776 1510,790')
  // the cabin with snow on its roof
  pen(5, () => {
    for (const [x, y, h] of [[-300, 800, 300], [-300, 800, 420]]) fir(x, y, h, 'G', 'G', 3)
    at('a', 168, 80, .9, 0, () => {
    r('E', Q(1360, 470, 50, 120)); r('M', B('1350,476! 1350,452 1386,444 1420,452 1420,476!')); ink(O('1386,432 1366,404 1396,380 1376,350'), 5)
    r('O', P('1160,800 1160,640 1290,530 1420,640 1420,800')); at('gable', 0, 0, 1, 0, () => r('S', P('1160,652 1160,640 1290,530 1420,640 1420,652'))); for (const [x, u, y] of [[1180, 1400, 670], [1286, 1400, 774]]) ink(L([[x, y], [u, y]]), 4)
    r('B', Q(1186, 690, 74, 110)); dot(1246, 748, 5); r('S', Q(1300, 680, 84, 70)); ink(L('1342,680 1342,750'), 5); ink(L('1300,715 1384,715'), 5)
    r('M', B('1130,664! 1126,630 1250,528 1290,498! 1330,528 1454,630 1450,664! 1420,664 1400,650! 1290,560! 1180,650! 1160,664'))
    })
  })
  pen(4, () => land('M', '-10,960 260,926 620,922 1000,922 1510,970', 1530))
  bold(() => {
    // handle bow and the lantern on its end
    ink(O('84,612 78,560 118,508 158,560 152,612'), 8)
    at('farbar', 0, 0, 1, 0, () => r('B', T('400,890 330,720 284,520 196,474', [18, 18, 18, 18], 0, 1, true))); r('B', T('338,912 262,760 214,560 124,518', [18, 18, 18, 18], 0, 1, true)); r('R', T('112,530 200,466', [23, 23]))
    // load: crate, bed rolls, sack, snowshoes, duffel
    r('S', Q(300, 640, 270, 262)); for (const y of [692, 744, 796, 848]) ink(L([[300, y], [570, y]]), 5); r('B', Q(300, 640, 42, 262)); r('B', Q(528, 640, 42, 262)); for (const [x, y] of [[321, 666], [321, 876], [549, 666]]) dot(x, y, 6)
  }, 4)
  bold(() => {
    r('R', RR(270, 528, 330, 112, 54)); r('S', E(548, 584, 54, 55)); ink(O('552,588 562,570 536,562 522,588 546,616 580,598 582,560 548,542'), 5); for (const x of [340, 450]) ink(L([[x, 530], [x, 638]]), 9)
  }, 4)
  const shoe = (x, y, t, c) => at('shoe', x, y, 1, t, () => {
    const o = B('0,10! -14,-80 -78,-190 -92,-320 -50,-430 0,-456 50,-430 92,-320 78,-190 14,-80!'), i = B('0,-84! -54,-196 -66,-316 -36,-404 0,-424 36,-404 66,-316 54,-196!')
    bold(() => { r('O', o); r(c, i); short(i, () => { for (const y of [-398, -366, -334, -236, -204, -172, -140]) ink(L([[-90, y - 26], [0, y + 10], [90, y - 26]]), 5) }, 15); ink(i, 5); r('B', P('-80,-296 80,-296 74,-262 -74,-262')); }, 4)
  })
  shoe(1010, 890, 17, 'S'); shoe(930, 900, -5, 'S')
  bold(() => {
    r('G', B('566,902! 530,800 552,690 640,628! 628,600 640,572! 690,584 740,570! 748,600 738,628! 830,690 862,800 830,902!')); ink(O('640,628 690,640 738,628'), 9)
    ink(O('660,656 640,720 646,790'), 5); ink(O('716,656 748,730 744,800'), 5); ink(O('690,660 694,700 690,730'), 5); ink(O('590,860 620,876 660,872'), 5)
    r('L', RR(806, 742, 330, 160, 70)); r('S', Q(880, 742, 34, 160)); r('S', Q(1026, 742, 34, 160)); ink(O('1086,770 1110,820 1090,870'), 5)
  }, 4)
  bold(() => {
    // the far runner with its posts, behind the near one
    at('farrun', 0, 0, 1, 0, () => { for (const x of [350, 570, 790, 1010]) r('S', P([[x + 66, 930], [x + 102, 930], [x + 98, 1060], [x + 62, 1060]])); r('E', T('128,1064 430,1068 830,1068 1150,1064 1290,1018 1352,930 1320,848 1196,868', [19, 19, 19, 19, 24, 34, 30, 19], 0, 1, true)) })
    // uprights, deck, runner sweeping up into the bow
    for (const x of [350, 570, 790, 1010]) { r('B', P([[x - 20, 930], [x + 20, 930], [x + 14, 1096], [x - 26, 1096]])) }
    r('S', RR(240, 898, 960, 44, 14)); for (const x of [350, 570, 790, 1010]) dot(x, 920, 7)
    r('R', T('90,1104 400,1108 800,1108 1130,1104 1270,1056 1326,960 1296,874 1190,890', [19, 19, 19, 19, 19, 19, 19, 19], 0, 1, true))
  }, 5)
  // lantern on a hook under the grip
  at('lamp', 118, 0, 1, 0, () => bold(() => {
    r('R', B('-40,628! -30,594 0,586 30,594 40,628!')); r('S', B('-34,628! 34,628! 50,680 34,734! -34,734! -50,680')); r('O', B('0,656! 18,686 14,716 0,722 -14,716 -18,686')); r('R', RR(-48, 732, 96, 30, 8))
  }, 3))
  for (const t of ['420,1236 500,1226 580,1236', '1290,1400 1370,1388 1450,1400']) ink(O(t), 5)
  // a bowl for the team
  at('bowl', 250, 1400, 1, 0, () => bold(() => {
    r('S', B('-96,-66! -40,-112 40,-112 96,-66!')); for (const [x, y] of [[-50, -80], [-16, -94], [22, -84], [54, -78]]) dot(x, y, 6)
    r('O', B('-124,-70! 0,-58 124,-70! 98,18! 0,30 -98,18!')); ink(O('-86,-24 0,-12 86,-24'), 5)
  }, 4))
  ink(O('1320,1004 1420,1100 1410,1226 1290,1300 1112,1316'), 9); dot(1320, 1004, 10)
  // the lead dog asleep, rolled up with its nose under its tail
  at('dog', 850, 1450, [-.88, .88], 0, () => bold(() => {
    r('E', B('-290,-70 -276,-170 -200,-246 -70,-284 80,-280 200,-235 270,-150 278,-76 226,-20 100,8 -120,24 -250,-5'))
    ink(O('-70,-70 -56,-140 -110,-196 -200,-190'), 6); for (const t of ['-150,-232 -120,-222 -104,-236', '-90,-252 -60,-240 -42,-254', '226,-170 236,-140 256,-138', '236,-110 250,-84 270,-86']) ink(O(t), 5)
    // its harness, with the line that leads to the sled
    const back = B('-290,-70 -276,-170 -200,-246 -70,-284 80,-280 200,-235 270,-150 278,-76 226,-20 100,8 -120,24 -250,-5'); within(back, () => at('strap', 0, 0, 1, 0, () => { r('O', T('-30,-310 -80,-220 -92,-130 -70,-20', [20, 20, 20, 20], 0, 1, false)); r('O', T('-300,-150 -200,-176 -96,-170', [18, 18, 18], 0, 1, false)) })); ink(back, 6)
    at('hd', 92, -148, 1.1, 0, () => {
      for (const f of [-1, 1]) at('ear', 0, 0, [f, 1], 0, () => { r('E', B('4,-80! 30,-140 82,-164! 116,-112 108,-20!')); r('S', B('40,-84! 54,-122 80,-138! 96,-106 94,-50!'), 5) })
      r('E', B('-62,-84 0,-94 62,-84 104,-34 122,30! 98,36! 104,70! 60,92 0,100 -60,92 -104,70! -98,36! -122,30! -104,-34'))
      r('S', B('0,-6! -16,-52 -50,-62 -78,-30 -84,30 -50,84 0,96 50,84 84,30 78,-30 50,-62 16,-52'))
      for (const f of [-1, 1]) ink(O([[f * 24, -2], [f * 40, 9], [f * 58, -4]]), 8); ink(E(0, 46, 22, 15), 2, true); ink(O('-14,8 -18,24 -22,34'), 4); ink(O('14,8 18,24 22,34'), 4)
    })
    const tail = B('-286,-96! -230,-56 -120,-46 0,-62 110,-86 210,-100 286,-70! 262,-52! 268,-24! 220,4! 170,26 40,40 -110,40 -230,16 -290,-40'); r('E', tail)
    within(tail, () => r('S', B('330,-140! 176,-120! 150,-74! 176,-60! 144,-32! 168,-14! 130,60! 330,60!'))); ink(tail, 6)
    for (const t of ['-220,-18 -170,-2 -120,-4', '-120,18 -60,24 0,14', '-40,-22 20,-24 70,-38', '40,18 80,14 104,4', '196,-66 220,-66 240,-60']) ink(O(t), 5)
  }, 5))
}),
scene('foodtruck', 'Street Food Truck', () => {
  bg('K'); pen(4, () => {
    for (const [x, w, y, n] of [[-20, 230, 240, 2], [1190, 330, 320, 3]]) { r('E', Q(x, y, w, 1060 - y)); r('S', Q(x - 14, y - 34, w + 28, 40)); each(4, j => each(n, i => { const a = x + 36 + i * 96, b = y + 44 + j * 160; r((i * 2 + j) % 3 ? 'Y' : 'K', Q(a, b, 60, 92)); ink(L([[a + 30, b + 10], [a + 30, b + 82]]), 4) })) }
    ink(O('-10,36 380,112 760,130 1140,104 1510,18'), 6); each(8, i => { const [x, y0] = along('-10,36 380,112 760,130 1140,104 1510,18', .052 + i * .1245).p, y = y0 + 4; ink(L([[x, y], [x, y + 16]]), 9); if (i % 3 === 0) r('Y', B([[x - 14, y + 14], [x + 14, y + 14], [x + 30, y + 50], [x, y + 78], [x - 30, y + 50]].map((q, k) => Object.assign(q, { corner: k < 2 })))); if (i % 3 === 1) { r('O', E(x, y + 54, 42, 38)); ink(O([[x - 13, y + 38], [x - 17, y + 54], [x - 13, y + 70]]), 4); ink(O([[x + 13, y + 38], [x + 17, y + 54], [x + 13, y + 70]]), 4) } if (i % 3 === 2) r('R', STAR(x, y + 52, 42)) })
    r('B', P('1140,600 1194,600 1200,1060 1132,1060')); crown(['G'], [[1080, 580, 70], [1176, 592, 58], [1130, 510, 80]])
  })
  r('Y', P('-20,1050 1520,1050 1520,1110 -20,1110')); r('S', P('-20,1110 1520,1110 1520,1302 -20,1302')); r('M', P('-20,1302 1520,1302 1520,1530 -20,1530')); pen(4, () => { ink(L('-10,1400 1510,1400'), 4); for (const [x, y, v] of [[180, 1270, 130], [560, 1270, 530], [980, 1270, 1000], [1330, 1270, 1370], [360, 1390, 300], [800, 1390, 800], [1180, 1390, 1210]]) ink(L([[x, y === 1270 ? 1302 : 1400], [v, y === 1270 ? 1400 : 1510]]), 4) })
  const p = view(-31, 9, 2300, 1.17, 690, 1210), s = side(p, 150)
  bold(() => {
    // the hot dog lies on the roof, in line with its edge
    { at('hd', 508, 388, .98, -4.4, () => { r('O', B('-262,0! -274,-64 -244,-112 -160,-118 160,-118 244,-112 274,-64 262,0!')); r('R', RR(-304, -84, 608, 86, 42)); at('mustard', 0, 0, 1, 0, () => r('Y', T('-250,-36 -204,-54 -152,-28 -100,-54 -48,-28 4,-54 56,-28 108,-54 160,-28 214,-54 250,-40', [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15]), 5)); r('O', B('-250,-12! 0,-4 250,-12! 274,28 240,74 0,80 -240,74 -274,28')); for (const x of [-150, -60, 40, 130]) ink(L([[x, 30], [x + 12, 38]]), 6) }) }
    // the far front wheel shows under the bumper
    at('farwheel', 0, 0, 1, 0, () => { r('E', hull(E(1146, 1136, 72, 88), E(1172, 1130, 72, 88))); ink(E(1146, 1136, 72, 88), 4) })
    r('M', hull(s(RR(-430, -620, 660, 560, 40)), side(p, -150)(RR(-430, -620, 660, 560, 40)))); r('M', s(RR(-430, -620, 660, 560, 40)))
    r('M', hull(side(p, 140)(B('224,-60! 224,-470! 300,-460 372,-300! 430,-270 446,-200 440,-60!')), side(p, -140)(B('224,-60! 224,-470! 300,-460 372,-300! 430,-270 446,-200 440,-60!'))))
    r('K', P([p(312, -446, 118), p(312, -446, -118), p(378, -306, -124), p(378, -306, 124)])); ink(L([p(322, -424, 0), p(370, -322, 0)]), 6); r('M', side(p, 140)(B('224,-60! 224,-470! 300,-460 372,-300! 430,-270 446,-200 440,-60!'))); r('K', side(p, 140)(B('246,-440! 296,-430 346,-300! 246,-300!'))); ink(side(p, 140)(L('242,-280 242,-90')), 5); at('handle', 0, 0, 1, 0, () => r('E', side(p, 140)(RR(254, -266, 56, 30, 13))))
    r('S', end(p, 446)(RR(-37, -236, 74, 90, 18))); each(3, i => ink(end(p, 448)(L([[-22, -214 + i * 22], [22, -214 + i * 22]])), 5)); for (const u of [-94, 94]) r('Y', end(p, 448)(E(u, -190, 33, 36))); r('E', hull(end(p, 456)(RR(-160, -112, 320, 46, 16)), end(p, 440)(RR(-160, -112, 320, 46, 16))))
    r('G', s(B('-430,-150! -340,-176 -250,-140 -160,-176 -70,-140 20,-176 110,-140 230,-170! 230,-60! -430,-60!')))
    const h = s(Q(-370, -500, 420, 230)); r('E', h)
    const [hx, hy] = p(-206, -388, 110)
    within(h, () => { r('O', quad(p, [-620, -474, -60], [50, -474, -60], [50, -444, -60], [-620, -444, -60])); for (const x of [-330, 0]) { const [u, v] = p(x, -476, -60).map((q, i) => q + (x ? 0 : [22, 18][i])); r(x ? 'R' : 'Y', RR(u - 24, v - 46, 48, 50, 10)) } })
    fuse('K', [B([[hx - 78, hy + 170], [hx - 82, hy + 120], [hx - 54, hy + 82], [hx, hy + 66], [hx + 54, hy + 82], [hx + 80, hy + 120], [hx + 78, hy + 170]].map((q, i) => Object.assign(q, { corner: i === 0 || i === 6 })))], 5.5)
    r('R', P([[hx - 34, hy + 78], [hx + 34, hy + 78], [hx + 40, hy + 170], [hx - 40, hy + 170]])); at('sleeve', 0, 0, 1, 0, () => { r('K', B([[hx + 22, hy + 82], [hx + 52, hy + 72], [hx + 86, hy + 92], [hx + 104, hy + 98, 1], [hx + 120, hy + 60, 1], [hx + 162, hy + 68, 1], [hx + 154, hy + 110], [hx + 134, hy + 134], [hx + 104, hy + 138], [hx + 60, hy + 132], [hx + 32, hy + 122]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))); ink(L([[hx + 117, hy + 80], [hx + 154, hy + 88]]), 4) }); { const x = Math.round(hx + 142), y = Math.round(hy + 10); r('R', RR(x - 68, y - 52, 136, 50, 24)); r('O', B([[x - 56, y - 16, 1], [x, y - 10], [x + 56, y - 16, 1], [x + 58, y + 8], [x + 40, y + 24], [x - 40, y + 24], [x - 58, y + 8]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))); ink(O([[x - 38, y - 26], [x - 24, y - 35], [x - 8, y - 24], [x + 8, y - 35], [x + 24, y - 24], [x + 38, y - 33]]), 5)
      // his hand holds the bun from below: three fingers over its front, the thumb at the side
      at('grip', x - 2, y + 25, 1, 6, () => { r('S', B('-20,54! -24,30 -36,12 -36,-6 -24,-12 -16,0! -15,-14 0,-20 7,-8! 14,-19 29,-16 31,-2 29,24 20,54!')); ink(L('-15,2 -13,18'), 5); ink(L('7,-6 8,14'), 5) }) }
    face(hx, hy, 1.04, 0, 1, { hair: 'B', beard: 'B' })
    r('M', B([[hx - 52, hy - 40], [hx - 54, hy - 68], [hx - 80, hy - 84], [hx - 64, hy - 116], [hx - 12, hy - 126], [hx + 50, hy - 118], [hx + 74, hy - 88], [hx + 50, hy - 68], [hx + 50, hy - 44]].map((q, i) => Object.assign(q, { corner: i === 0 || i === 8 }))))
    r('Y', hull(quad(p, [-390, -276, 140], [70, -276, 140], [70, -276, 220], [-390, -276, 220]), quad(p, [-390, -244, 140], [70, -244, 140], [70, -244, 220], [-390, -244, 220]))); ink(L([p(-390, -276, 220), p(70, -276, 220), p(70, -276, 140)]), 5)
    { const n = 7, a = i => p(-390 + 460 * i / n, -600, 152), b = i => p(-390 + 460 * i / n, -556, 225); at('awnside', 0, 0, 1, 0, () => { const [u, v] = p(70, -520, 152); r('O', P([a(n), b(n), [b(n)[0], b(n)[1] + 24], [u, v]])) }); each(n, i => { const [q, e, f, g] = [a(i), a(i + 1), b(i + 1), b(i)]; r(i % 2 ? 'S' : 'R', [['M', ...q], ['L', ...e], ['L', ...f], ['C', f[0], f[1] + 44, g[0], g[1] + 44, ...g], ['Z']]) }) }
    r('B', s(Q(84, -470, 120, 210))); r('Y', s(RR(100, -454, 88, 40, 12))); each(3, i => ink(s(L([[102, -388 + i * 40], [[182, 164, 176][i], -388 + i * 40]])), 6))
    // both wheels stand in the body: an arch with a painted edge cuts off their tops
    for (const [x, z] of [[-270, 151], [320, 141]]) {
      const bow = (w, h) => Array.from({ length: 21 }, (_, i) => { const [u, v] = pol(0, 0, 1, 180 + i * 9); return p(x + u * w, -62 + v * h, z) }), hole = bow(80, 84), l = hole[0], e = hole.at(-1)
      at('arch', 0, 0, 1, 0, () => r('Y', P([...bow(112, 116), ...[...hole].reverse()])))
      r('E', P(hole)); within(P([...hole, [e[0] + 40, e[1]], [e[0] + 40, e[1] + 140], [l[0] - 60, l[1] + 140], [l[0] - 60, l[1] + 2]]), () => { wheel3(p, x, z - 28, 78, 40, { hub: 0 }); r('Y', side(p, z - 8)(E(x, -78, 23))) }); ink(hole.map((q, i) => [i ? 'L' : 'M', ...q]), 7); ink(L([[l[0] + 5, l[1] - 14], [l[0] + 6, l[1]]]), 9)
    }
  }, 4)
  // a table on the pavement with a hot dog and a drink, two stools; the menu on a board
  bold(() => {
    at('table', 134, 100, 1, 0, () => {
    const stool = (x, y) => { at('legs', 0, 0, 1, 0, () => { r('B', RR(x - 46, y + 96, 92, 34, 6)); r('B', P([[x - 52, y + 10], [x - 20, y + 10], [x - 38, y + 178], [x - 70, y + 178]])); r('B', P([[x + 52, y + 10], [x + 20, y + 10], [x + 38, y + 178], [x + 70, y + 178]])) }); r('R', RR(x - 72, y - 16, 144, 42, 18)) }
    stool(134, 1311); stool(782, 1311)
    r('E', RR(436, 1260, 34, 200, 6)); r('E', B('360,1490! 380,1456 453,1444 526,1456 546,1490!')); at('edge', 0, 0, 1, 0, () => r('B', hull(E(453, 1244, 214, 46), E(453, 1278, 214, 46)))); r('Y', E(453, 1244, 214, 46))
    // a hot dog in its paper boat
    r('O', RR(292, 1106, 216, 90, 34)); r('R', RR(272, 1140, 256, 50, 24)); ink(O('300,1166 326,1154 352,1174 378,1154 404,1174 430,1154 456,1174 496,1158'), 6); r('K', B('290,1184! 510,1184! 484,1246! 316,1246!')); ink(L('340,1185 350,1245'), 4); ink(L('400,1185 400,1245'), 4); ink(L('460,1185 450,1245'), 4)
    // a paper cup with lid and straw
    ink(L('590,1096 602,1054 630,1048'), 11); r('K', B('544,1112! 634,1112! 620,1244! 558,1244!')); r('M', RR(534, 1090, 110, 32, 12)); r('R', B('547,1140! 631,1140! 626,1184! 552,1184!'))
    })
    // the board
    r('B', P('1112,1262 1328,1262 1370,1490 1330,1490 1322,1454 1118,1454 1110,1490 1070,1490')); r('G', P('1136,1290 1304,1290 1322,1428 1118,1428')); ink(L('1160,1378 1280,1378'), 6); ink(L('1156,1404 1250,1404'), 6)
    at('mini', 1220, 1332, 1, 0, () => { r('O', RR(-58, -4, 116, 32, 15)); r('R', RR(-70, -24, 140, 32, 15)) })
  }, 4)
}),
scene('safarijeep', 'Safari Jeep', () => {
  bg('Y'); pen(4, () => {
    r('O', E(700, 205, 112)); birds(880, 110, .8, 2)
    land('L', '-10,700 200,640 420,660 700,590 1000,640 1250,600 1510,650'); land('S', '-10,760 400,740 900,752 1510,730')
    // an umbrella thorn tree, its trunk forking up into the flat crown
    pen(5, () => {
      r('B', B('1404,920! 1416,800 1410,680 1390,560! 1340,470 1240,360 1170,280! 1206,264! 1290,350 1372,430 1410,480! 1406,380 1380,270! 1420,264! 1440,360 1452,470! 1490,380 1540,300! 1540,400! 1500,480 1470,580! 1468,720 1476,820 1500,920!'))
      for (const t of ['1432,880 1440,780 1434,690', '1456,640 1452,560 1444,520', '1466,860 1462,800']) ink(O(t), 4)
      r('G', PUFF('1110,300 1086,254 1120,208 1180,190 1250,176 1330,186 1410,178 1540,190 1540,296 1470,310 1390,300 1310,312 1230,300 1160,312', .3)); r('M', PUFF('1170,196 1170,150 1230,116 1310,104 1390,110 1460,96 1540,104 1540,192 1460,206 1370,196 1290,208 1220,198', .3))
      for (const t of ['1150,256 1170,242 1190,256', '1250,262 1270,248 1290,262', '1360,250 1380,236 1400,250', '1450,270 1470,256 1490,270', '1240,160 1260,146 1280,160', '1370,166 1390,152 1410,166']) ink(O(t), 4)
    })
  })
  land('M', '-10,940 400,920 900,930 1510,910')
  // giraffe looks over the bonnet, its shoulder behind thorn bush and jeep
  bold(() => {
    const neck = B('60,1100! -10,900 0,780 60,680 110,560 160,420 196,300! 300,330! 290,440 280,560 300,680 350,800 380,1000 380,1100!')
    r('B', B('196,250! 150,320 110,440 60,580 -60,740! -60,860! 40,740 110,600 150,480 200,330!')); r('O', neck)
    within(neck, () => mosaic('B', (u, v) => [-40 + v * -60 + (1 - v) * 190 + u * (150 + v * 300), 330 + v * 700], 4, 8, .72))
    ink(neck, 6)
    r('O', B('196,216! 140,180 92,190! 110,236 160,254 200,250!')); ink(O('124,206 156,216 180,232'), 4)
    for (const [x, y, a] of [[218, 210, -14], [276, 198, 12]]) { r('B', B([[x - 15, y, 1], [x - 12 + a, y - 50], [x - 20 + a, y - 76], [x + a, y - 96], [x + 20 + a, y - 76], [x + 12 + a, y - 50], [x + 15, y, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))) }
    r('O', B('190,250! 200,204 250,180 300,190 350,224 410,262 452,290 460,322 436,346 390,350 330,344 290,356 230,350 194,310!'))
    r('S', B('410,262! 452,288 462,320 438,346 392,350! 384,320 392,286')); ink(O('404,328 430,328 452,318'), 5); dot(440, 296, 5, 7); eye(292, 238, 11); ink(O('268,232 290,216 316,226'), 7); ink(L('270,230 256,222'), 5); ink(L('282,219 274,206'), 5)
  }, 4)
  land('S', '-10,1200 500,1190 1000,1196 1510,1186'); pen(4, () => { ink(O('-10,1330 400,1316 900,1330 1510,1310'), 4) })
  at('jeep', 0, 20, 1, 0, () => {
    const W = [420, 1110], y = 1080
    bold(() => {
      // seats, wheel, posts of the roof
      for (const [x, k] of [[800, 1], [1080, 1]]) { r('R', B([[x + 40, 900, 1], [x + 50, 720], [x + 62, 650], [x + 98, 626], [x + 134, 654], [x + 130, 740], [x + 118, 900, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))); r('R', RR(x - 90, 818, 160, 90, 28)); ink(L([[x + 62, 730], [x + 118, 734]]), 5) }
      at('column', 0, 0, 1, 0, () => r('E', T([[742, 720], [652, 836]], [15, 15]))); r('B', E(742, 720, 58, 18, 38))
      for (const x of [956, 1300]) r('E', Q(x - 18, 470, 36, 380)); r('E', P('544,806 574,474 664,474 654,806')); at('screen', 0, 0, 1, 0, () => r('M', P('576,780 602,504 636,504 626,780')))
    }, 4)
    bold(() => {
      at('well', 0, 0, 1, 0, () => r('B', P('920,1070 950,950 1036,904 1184,904 1276,950 1300,1070')))
      for (const x of W) { r('E', E(x, y, 152)); r('S', E(x, y, 88)); each(16, i => { const [a, b] = pol(x, y, 152, i * 22.5), [c, e] = pol(x, y, 122, i * 22.5 + 5); ink(L([[a, b], [c, e]]), 6) }); r('Y', E(x, y, 34)); each(6, i => dot(...pol(x, y, 62, i * 60), 7)) }
      // tub and bonnet in one, square arches over the wheels
      const body = P('196,812 560,784 650,784 684,846 684,900 900,900 940,820 1360,820 1360,1066 1290,1066 1268,960 1180,914 1040,914 956,960 930,1066 590,1066 560,960 480,914 340,914 268,960 250,1040 196,1040')
      r('G', body)
      ink(L('196,866 560,846'), 5); ink(L('600,784 600,1066'), 5); ink(L('684,900 684,1066'), 5); ink(L('900,900 900,1066'), 5); r('Y', RR(830, 930, 50, 20, 8))
      // front mudguard, lamp, bumper, step
      { const inn = Array.from({ length: 15 }, (_, i) => pol(420, y, 138, -6 - i * 152 / 14)), out = sample(B('186,985! 180,930 214,886 280,872 470,872 556,900 604,980 616,1066!')).filter(q => !(q[0] === 186 && q[1] === 985)), first = [186, 985]; r('M', P([first, ...out.filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 2), ...inn])); }
      r('S', B('196,820! 168,822 158,850 168,882 196,884!')); r('E', RR(140, 990, 126, 50, 14)); r('B', RR(590, 1062, 350, 34, 10))
      r('E', RR(1362, 800, 66, 250, 30)); for (const v of [850, 900, 950, 1000]) ink(L([[1366, v], [1424, v]]), 5)
      // jerrycan and spade on the side
      at('canhandle', 0, 0, 1, 0, () => r('E', RR(1202, 732, 106, 50, 16))); ink(RR(1230, 750, 50, 14, 5), 3, true); r('R', RR(1180, 772, 150, 124, 18)); ink(L('1200,792 1310,876'), 6); ink(L('1310,792 1200,876'), 6)
      // canvas roof with rolled-up sides, luggage on top
      r('B', RR(950, 330, 240, 116, 30)); r('Y', Q(990, 330, 34, 116)); r('Y', Q(1116, 330, 34, 116))
      r('R', RR(660, 366, 260, 80, 38)); for (const x of [712, 868]) ink(L([[x, 368], [x, 444]]), 9)
      r('S', B('544,486! 556,444! 960,428 1364,444! 1378,486!')); r('M', RR(620, 484, 330, 48, 22)); r('M', RR(962, 484, 340, 48, 22)); for (const x of [700, 860, 1040, 1220]) r('B', Q(x, 478, 22, 62))
    }, 5)
  })
  // thorn bush in front of the giraffe, stones, grass, tracks
  pen(5, () => { for (const [x, v] of [[330, 1290], [850, 1286], [1010, 1290]]) ink(L([[x, v], [x + 70, v - 2]]), 5) })
  bold(() => { r('G', PUFF('-60,1540 -40,1380 -40,1200 -10,1070 60,1000 150,1016 232,1056 282,1130 296,1220 282,1310 240,1390 214,1460 214,1540', .34, true)); for (const t of ['20,1130 40,1114 60,1130', '80,1190 100,1174 120,1190', '10,1230 30,1214 50,1230']) ink(O(t), 5) }, 3)
  bold(() => { grass(310, 1530, 130, 4, 'M', .8); grass(1360, 1530, 210, 5, 'G', .8); r('E', B('1040,1512! 1054,1450 1096,1408 1156,1396 1216,1424 1262,1512!')); ink(L('1146,1420 1134,1450 1162,1476'), 5); at('tort', 640, 1440, .98, 0, () => {
    // far legs, tail, neck and head, near legs, then the shell over them
    for (const x of [60, -50]) r('Y', B([[x - 27, -50, 1], [x - 23, -8], [x - 30, 14], [x - 24, 32], [x + 8, 36], [x + 30, 26], [x + 24, -6], [x + 28, -50, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] }))))
    r('Y', Q(-2000, -2000, 6, 6)); ink(O('-150,-26 -184,-24 -208,-6'), 10)
    r('Y', B('120,-84! 156,-96 176,-130 214,-146 250,-132 264,-104 254,-82 222,-74 196,-72 170,-40 128,-22!')); dot(228, -116, 6); ink(O('262,-98 244,-94 230,-98'), 5); ink(O('166,-100 176,-86 176,-70'), 4); ink(O('146,-88 156,-72 156,-52'), 4)
    for (const [x, f] of [[108, 1], [-92, -1]]) { r('Y', B([[x - 40, -50, 1], [x - 34, -12], [x - 40 + f * 12, 20], [x - 42 + f * 16, 46, 1], [x + 28 + f * 16, 48, 1], [x + 34 + f * 14, 22], [x + 34, -8], [x + 44, -50, 1]].map(q => Object.assign(q.slice(0, 2), { corner: !!q[2] })))); for (const u of [-14, 6, 24]) ink(L([[x + u + f * 14, 34], [x + u + f * 14 + 2, 46]]), 5); for (const [u, v] of [[-14, -10], [12, -14], [-2, 10]]) ink(O([[x + u - 10, v], [x + u, v + 9], [x + u + 10, v]]), 4) }
    const sh = B('-164,-28! -158,-100 -100,-172 0,-198 100,-172 156,-100 162,-28! 80,-14 -80,-14'), rim = [...Array.from({ length: 13 }, (_, i) => { const u = -1.06 + i * 2.12 / 12; return [u * 160, -62 - 8 * (1 - u * u)] })]
    r('G', sh); within(sh, () => { r('M', P('-52,-160 52,-160 82,-112 46,-66 -46,-66 -82,-112')); for (const f of [-1, 1]) { ink(L([[f * 52, -160], [f * 66, -210]]), 6); ink(L([[f * 82, -112], [f * 122, -106]]), 6); ink(L([[f * 122, -106], [f * 146, -150]]), 6); ink(L([[f * 122, -106], [f * 108, -50]]), 6) } r('O', P([...rim, [176, 10], [-176, 10]])); for (const u of [-112, -66, -22, 22, 66, 112]) ink(L([[u, -80], [u * 1.02, 0]].map(([a, b], k) => k ? [a, b] : [a, -62 - 8 * (1 - (a / 160) ** 2)])), 6); ink(P('-26,-136 26,-136 40,-112 22,-88 -22,-88 -40,-112'), 4) }); ink(sh, 6)
  }) }, 4)
}),
scene('hotrod', 'Flame Hot Rod', () => {
  bg('S'); pen(4, () => {
    at('low', 0, 0, 1, 0, () => { r('U', SEC(750, 820, 0, 1300, 178, 192)); r('U', SEC(750, 820, 0, 1300, 348.1, 362)) })
    each(7, i => r(i % 2 ? 'L' : 'S', SEC(750, 820, 0, 1300, 192 + i * 22.3, 214.3 + i * 22.3)))
    r('Y', SEC(750, 820, 0, 330, 180, 360))
  })
    // one checkered floor: its rows narrow evenly up to the edge where the sun stands
  r('S', Q(-10, 820, 1520, 710)); { const z = i => 1 + i * 1.857 / 5, y = i => 443 + 1077 / z(i), X0 = (k, i) => 750 + (k + .5) * 400 / z(i), X = (k, i) => 750 + k * 540 / z(i), first = new Set(), tile = (k, j) => { first.add(k + ',' + j); r((k + j + 40) % 2 ? 'S' : 'B', P([[X(k, j + 1), y(j + 1)], [X(k + 1, j + 1), y(j + 1)], [X(k + 1, j), y(j)], [X(k, j), y(j)]])) }; pen(5, () => each(5, j => each(16, n => { const k = n - 8; if (X0(k + 1, j + 1) > 0 && X0(k, j + 1) < 1500) tile(k, j) })))
    pen(5, () => at('tiles', 0, 0, 1, 0, () => each(5, j => each(40, n => { const k = n - 20; if ((k < -8 || k > 7) && X0(k + 1, j + 1) > -5 && X0(k, j + 1) < 1505) tile(k, j) })))); pen(5, () => at('edge', 0, 0, 1, 0, () => each(5, j => each(40, n => { const k = n - 20; if (!first.has(k + ',' + j) && X(k + 1, j + 1) > 0 && X(k, j + 1) < 1500) tile(k, j) }))))
    // the lines of the floor once more in one stroke each, clean up to the edge
    each(5, i => ink(L([[-10, y(i + 1)], [1510, y(i + 1)]]), 5)); each(26, n => ink(L([[X(n - 12, 5), y(5)], [X(n - 12, 0), y(0)]]), 5)) }
  at('m', 1500, 0, [-1, 1], 0, () => {
    const p = view(-38, 17, 2000, 1.34, 715, 1235), s = side(p, 105)
    bold(() => {
      tyreJsA(p, -250, -130, 136, 110, { spokes: 0 }); tyreJsA(p, 366, -190, 96, 54, { spokes: 0, inner: .62 }); spokes16(p, 366, -163, 96, .62, 18)
      // chassis
      r('E', hull(quad(p, [-380, -130, 80], [320, -130, 80], [320, -130, -80], [-380, -130, -80]), quad(p, [-380, -114, 80], [320, -112, 80], [320, -112, -80], [-380, -114, -80])))
      // cab with chopped roof
      const cab = B('-400,-130! -410,-280 -390,-343! -330,-354! -290,-470 -240,-496 -60,-496! 10,-360! 90,-345! 100,-130!')
      r('R', hull(side(p, -105)(B('-400,-130! -410,-280 -390,-340! 100,-345! 100,-130!')), s(B('-400,-130! -410,-280 -390,-340! 100,-345! 100,-130!'))))
      r('R', hull(side(p, -88)(B('-330,-350! -290,-470 -240,-496 -60,-496! 10,-352!')), s(B('-330,-350! -290,-470 -240,-496 -60,-496! 10,-352!'))))
      r('K', P([p(-44, -472, 80), p(-44, -472, -76), p(6, -362, -88), p(6, -362, 90)])); r('R', s(cab))
      r('K', s(B('-140,-364! -140,-464! -72,-464! -20,-364!'))); r('K', s(B('-300,-364! -272,-440 -240,-464! -164,-464! -164,-364!')))
      // flames licking back from the engine
      const fl = B('102,-344! -20,-342 -96,-336 -150,-322! -70,-316 -56,-300 -84,-290 -190,-286 -270,-290 -350,-304! -310,-258 -230,-242 -120,-250 -84,-236 -104,-222 -170,-216 -240,-222! -200,-178 -110,-178 -50,-192 -20,-178 -40,-160 -110,-150! -50,-134 30,-138 102,-140!'), hot = B('102,-300! 50,-300 0,-284 -110,-270! -30,-256 10,-232 -60,-208! 10,-204 50,-190 102,-182!'); ink(s(O('-20,-344 -14,-240 -20,-134')), 5); ink(s(O('-190,-344 -200,-240 -190,-134')), 5); r('O', s(fl)); r('Y', s(hot))
      // engine block, heads, carburettors
      r('E', hull(quad(p, [104, -300, 86], [306, -300, 86], [306, -300, -86], [104, -300, -86]), quad(p, [104, -120, 80], [306, -120, 80], [306, -120, -80], [104, -120, -80]))); r('E', side(p, 88)(Q(86, -296, 240, 162)))
      // cylinder head with its bolts under a finned valve cover, exhaust ports, the pulley with its belt in front
      r('S', hull(side(p, 100)(Q(100, -296, 214, 34)), side(p, 60)(Q(100, -296, 214, 34)))); for (const x of [122, 164, 207, 250, 292]) dot(...p(x, -279, 102), 5)
      ink(P('1030,870 1056,870 1056,894 1030,894'), 2, true); const cover = side(p, 102)(RR(106, -356, 202, 58, 18)); r('K', hullJsA(cover, side(p, 44)(RR(106, -368, 202, 58, 18)))); r('K', cover); each(3, i => ink(side(p, 104)(L([[132, -340 + i * 13], [282, -340 + i * 13]])), 4))
      for (const x of [122, 206, 290]) { r('E', cyl(p, x, 0, -344, 34, -368, 38)); r('K', cyl(p, x, 0, -366, 36, -440, 40)); r('S', level(p, -440)(E(x, 0, 42))); ink(level(p, -440)(E(x, 0, 29)), 2, true) }
      // radiator shell and lamps; the dark under it
      ink(P('1225,1130 1120,1150 1120,1230 1170,1204'), 4, true)
      r('R', hull(end(p, 330)(RR(-84, -350, 168, 236, 46)), end(p, 366)(RR(-84, -350, 168, 236, 46)))); r('S', end(p, 368)(RR(-62, -322, 124, 186, 34))); each(5, i => ink(end(p, 370)(L([[-40 + i * 20, -300], [-40 + i * 20, -156]])), 6))
      // pipes out of the engine
      gone('E'); ink(hullJsA(...[104, 248].map(x => T([p(x, -230, 92), p(x - 8, -224, 128), p(x - 44, -172, 150), p(x - 120, -150, 150)], [13, 14, 15, 15]))), 4, true); for (const x of [104, 152, 200, 248]) r('S', T([p(x, -230, 92), p(x - 8, -224, 128), p(x - 44, -172, 150), p(x - 120, -150, 150)], [15, 17, 18, 18])); { const pipe = T([p(196, -150, 150), p(40, -150, 150), p(-104, -146, 150)], [24, 26, 28]); r('S', pipe) } 
      // dropped axle: one plain beam from hub to hub under the grille
      r('E', T([p(120, -128, 96), p(250, -112, 130), p(352, -96, 150)], [11, 11, 11]))
      // a stout arm runs from the foot of the engine to the near hub
      at('steer', 0, 0, 1, 0, () => { r('Y', T([p(272, -196, 96), p(318, -170, 140), p(366, -110, 205)], [19, 19, 19])); dot(...p(274, -195, 98), 6) })
      r('Y', T([p(366, -96, -165), p(380, -88, -80), p(382, -84, 0), p(380, -88, 110), p(366, -96, 200)], [17, 18, 18, 18, 18]))
      gone('Y'); at('farhub', 0, 0, 1, 0, () => r('R', side(p, -160)(E(366, -96, 27))))
      // lamps
      for (const z of [146, -132]) { ink(L([p(344, -262, z * .6), p(344, -262, z)]), 14); r('Y', hull(end(p, 320)(E(-z, -254, 34)), end(p, 366)(E(-z, -254, 42)))); r('S', end(p, 366)(E(-z, -254, 32))) }
      ink(E(1246, 996, 9, 7), 2, true); tyreJsA(p, 366, 222, 98, 58, { inner: .62, tread: 22, spokes: 0 }); spokes16(p, 366, 251, 98, .62, 18)
      tyreJsA(p, -262, 182, 142, 124, { tread: 26, spokes: 0 }); spokes16(p, -262, 244, 142, .6, 8, 18)
    }, 5)
  })
  for (const [x, y, q] of [[150, 200, 60], [1340, 210, 64], [1130, 90, 44]]) star(x, y, q, 'Y')
}),
scene('canoeriver', 'Paddling at Dawn', () => {
  bg('Y'); pen(4, () => {
    r('O', E(600, 410, 180)); cumulus(250, 200, 330, 2); cumulus(1300, 150, 270, 0); ink(O('470,470 520,462 570,470 620,462'), 4); ink(O('610,350 660,342 700,350'), 4)
    for (const [x, y, k] of [[640, 110, 1], [790, 170, .75]]) at('kite', x, y, k, -8, () => ink(O('-52,-6 -30,-26 0,0! 26,-30 56,-12'), 6 / k))
    // far mountains to both sides of the sun
    at('range', 0, 0, 1, 0, () => { for (const [t, caps] of [['-20,560 -20,400 70,300 150,380 250,290 370,410 520,560', ['70,300 14,362 46,354 72,376 96,352 124,356', '250,290 196,338 226,338 250,362 276,344 304,354']], ['820,560 960,390 1040,440 1190,240 1310,370 1400,300 1520,410 1520,560', ['1190,240 1108,350 1150,338 1186,368 1216,336 1276,334', '1400,300 1344,342 1374,342 1402,364 1428,340 1452,348']]]) { r('E', P(t)); for (const c of caps) r('S', P(c)) } })
    land('L', '-10,520 200,430 440,520 740,450 1040,540 1290,440 1510,510')
    for (const [x, h, c] of [[80, 400, 'G'], [240, 300, 'M'], [1180, 230, 'M'], [1310, 340, 'G'], [1450, 280, 'M']]) fir(x, 706, h, c, c, 3)
    r('G', B('-20,660! 300,640 560,666 700,684! 500,706 -20,716!')); r('G', B('1520,650! 1250,640 1000,664 860,684! 1050,704 1520,712!'))
  })
  // the river, the light of the sun on it, and the bank coming towards us
  r('K', B('-20,706! 500,706 700,684 860,684 1050,704 1520,708! 1520,1530! -20,1530!'))
  within(B('-20,706! 500,706 700,684 860,684 1050,704 1520,708! 1520,1530! -20,1530!'), () => r('O', B('440,660! 770,660! 730,700 690,722 740,740 680,760 704,780 610,806 540,790 556,768 490,750 520,728 460,704')))
  for (const t of ['50,770 140,758 230,770', '1010,760 1090,750 1170,760', '1290,800 1380,788 1470,800', '1380,960 1440,950 1490,960']) ink(O(t), 5)
  // the canoe: half the length L, half the width w and the height of the rim at t (-1 bow, near; 1 stern, far); s runs from the rim (0) to the keel (1)
  const p = view(33, 31, 2800, 1, 750, 1190), L0 = 660
  const at3 = (t, s, f, q = 1) => { const w = 172 * (1 - Math.abs(t) ** 2.6) * q, a = Math.abs(t); return p(t * (L0 - 190 * a ** 5 * (1 - Math.sqrt(1 - s * s))), -(212 + 112 * a ** 3.4) * (1 - s) - 14 * a ** 5 * s, f * w * Math.sqrt(Math.max(0, 1 - s ** 2.6))) }
  const n = 30, T0 = i => -1 + 2 * i / n, rim = (f, s = 0, a = 0, b = n) => Array.from({ length: b - a + 1 }, (_, i) => at3(T0(a + i), s, f))
  const near = rim(1), far = rim(-1), a0 = near[0]
  // where the hull meets the water, W above the keel
  const W = 84, dip = t => { const a = Math.abs(t), h = 212 + 112 * a ** 3.4; return (h - W) / (h - 14 * a ** 5) }, stem = t => Array.from({ length: 6 }, (_, i) => at3(t, dip(t) * i / 5, 1)), water = Array.from({ length: n + 1 }, (_, i) => at3(T0(i), dip(T0(i)), 1))
  // the hull below the rim: one sweep from stem to stem
  const low = O([near.at(-1), stem(1)[3], ...[.78, .5, .2, -.1, -.4, -.68, -.86].map(t => at3(t, dip(t), 1)), stem(-1)[3], near[0]])
  const outer = [...L(near), ['L', ...near.at(-1)], ...low.slice(1), ['Z']], open = P([...far, ...[...near].reverse()])
  const at4 = q => Object.assign(q, { corner: true }), plank = (t, dt, s, c) => { r(c, P([at3(t - dt, s, -1), at3(t + dt, s, -1), at3(t + dt, s, 1), at3(t - dt, s, 1)])); gone('Y') }
  const strip3 = (s0, s1) => P([...rim(1, s0), ...rim(1, s1).reverse()])
  bold(() => {
    r('B', open)
    within(open, () => {
      // floor, short ribs on the far wall, and two plain thwarts from rim to rim
      r('S', P([...rim(-1, .8, 3, 27), ...rim(1, .8, 3, 27).reverse()])); for (const t of [-.5, -.34, .14, .28, .42]) ink(L([2, 3, 4, 5].map(j => at3(t, j / 10, -1))), 8)
      plank(.6, .05, .05, 'O'); plank(-.62, .055, .05, 'O')
    })
  }, 5)
  bold(() => {
    // the load: a rolled blanket, the pack with its bedroll, a lantern
    const [kx, ky] = p(0, -30, 0), [lx, ly] = p(-222, -36, 10)
    at('pack', kx - 34, ky + 10, 1.1, -4, () => {
      r('G', B('-104,10! -116,-90 -100,-170 -60,-204 0,-210 60,-204 100,-170 116,-90 104,10!')); r('L', RR(-120, -272, 240, 78, 36)); ink(L('-52,-270 -52,-198'), 7); ink(L('52,-270 52,-198'), 7); ink(O('100,-262 82,-234 100,-206'), 5)
      r('M', B('-88,-186! 0,-200 88,-186! 92,-128 78,-100! 0,-90 -78,-100! -92,-128')); r('O', RR(-14, -116, 28, 44, 8)); r('M', RR(-62, -66, 124, 80, 16))
    })
    at('lamp', lx - 28, ly + 4, 1.3, 0, () => { ink(O('-26,-144 -40,-178 -26,-208 0,-218 26,-208 40,-178 26,-144'), 8); r('O', B('-26,-140! -18,-172 18,-172 26,-140!')); r('Y', B('-30,-138! -44,-96 -30,-50! 30,-50! 44,-96 30,-138!')); r('O', B('0,-122! 14,-92 0,-70 -14,-92')); r('E', P('-42,-52 42,-52 48,-10 -48,-10')) })
  }, 4)
  // the paddle stands in the canoe and leans on the pack, its blade up
  bold(() => at('paddle', 1000, 1030, 1, -46, () => { r('Y', Q(-17, -260, 34, 290)); r('Y', B('-17,-226! 17,-226! 44,-274 50,-340 36,-394 0,-410 -36,-394 -50,-340 -44,-274')); ink(L('0,-254 0,-350'), 5) }), 4)
  bold(() => {
    // near side: red hull, a painted band with diamonds, the rim and the end decks
    r('B', outer); within(outer, () => { r('O', outer); for (const t of [-.62, -.38, -.14, .1]) { const u = at3(t, .24, 1), v = at3(t, .5, 1), a = at3(t - .07, .37, 1), b = at3(t + .07, .37, 1); r('Y', P([u, b, v, a])) } at('rimband', 0, 0, 1, 0, () => r('S', P([...near.map(([x, y]) => [x, y - 12]), ...near.map(([x, y]) => [x, y + 32]).reverse()]))) }); ink(outer, 6)
    for (const f of [-1, 1]) { const c = f < 0 ? [0, 4] : [n - 4, n]; r('O', P([...rim(-1, 0, ...c), ...rim(1, 0, ...c).reverse()])) }
  }, 5)
  // rings of the water along the hull, then the pebble shore
  for (const [d, a, b] of [[24, 1, 26], [50, 3, 17], [50, 20, 25]]) ink(O(water.slice(a, b).filter((q, i) => i % 3 === 0).map(([x, y], i) => [x + d * .3, y + d + (i % 2 ? -7 : 7)])), 5)
  r('S', B('-20,1390! 160,1410 420,1404 700,1346 960,1240 1200,1150 1520,1090! 1520,1530! -20,1530!'), 7)
  hide16(() => {
    // the paddle of the earlier drawing: only its ids
    const lie = sh => warp(mv(sh, 0, 0, 1, 8), (u, v) => p(272 + u, -230, v))
    r('Y', lie(Q(-23, -262, 46, 420))); at('blade', 0, 0, 1, 0, () => { r('Y', lie(B('-23,150! 23,150! 54,206 62,290 44,352 0,368 -44,352 -62,290 -54,206'))); ink(lie(L('0,190 0,300')), 5) }); { const [gx, gy] = p(313, -230, -286); at('grip', gx, gy, 1, -52, () => r('O', RR(-40, -20, 80, 40, 18))) }
  })
  // pebbles, a mooring stake with the bow rope, grass and reeds
  bold(() => {
    ink(O([[a0[0] + 2, a0[1] + 12], [a0[0] - 46, 1180], [a0[0] - 62, 1270], [58, 1364]]), 9)
    r('B', B('24,1530! 30,1316! 66,1300 102,1316! 112,1530!')); r('S', E(66, 1318, 36, 19)); at('rope', 0, 0, 1, 0, () => r('S', B('24,1350! 66,1362 108,1350! 110,1390! 66,1402 22,1390!')))
    hide16(() => grass(290, 1535, 170, 4, 'G', .72))
    at('sedge', 284, 1540, 1, 0, () => { r('G', B('-92,0! -104,-50 -138,-96! -84,-84 -46,-44! -50,-96 -30,-148! 2,-102 10,-48! 32,-92 84,-120! 82,-58 70,0!')); ink(O('-66,-16 -78,-46 -98,-70'), 4); ink(O('-20,-20 -24,-66 -26,-106'), 4); ink(O('40,-16 46,-54 62,-88'), 4) })
    const ST = ['-.5,0 -.46,-.22 -.2,-.4 .2,-.36 .46,-.2 .5,.02 0,.1', '-.5,-.05 -.4,-.45 -.05,-.66 .3,-.5 .5,-.12 .3,.1 -.3,.1', '-.5,0 -.42,-.2 -.1,-.3 .25,-.52 .5,-.2 .46,.04 0,.1'].map(t => t.split(' ').map(q => q.split(',').map(Number)))
    for (const [x, y, w, c, v] of [[770, 1410, 100, 'E', 2], [560, 1450, 160, 'M', 0], [870, 1440, 110, 'M', 1], [1196, 1262, 110, 'E', 1], [1110, 1296, 104, 'M', 0], [664, 1482, 130, 'E', 1], [450, 1496, 120, 'E', 2], [930, 1488, 200, 'E', 0], [1052, 1500, 120, 'M', 2]]) r(c, B(ST[v].map(([a, b]) => [x + a * w, y + b * w])))
    for (const [x, h, b] of [[1356, 436, -14], [1440, 316, 16]]) { reed(x, 1530, h, b, x > 1400 ? -1 : 1); ink(L([[x + b, 1530 - h - 26], [x + b * 1.2, 1530 - h - 66]]), 7); r('B', RR(x + b - 22, 1530 - h - 30, 44, 124, 21)) } grass(1412, 1535, 210, 4, 'G', .5)
  }, 3)
}),
scene('rickshaw', 'Blossom Rickshaw', () => {
  bg('K'); pen(4, () => {
    r('Y', E(1040, 330, 110)); r('L', P('-20,960 -20,790 420,420 520,500 600,430 1230,960')); r('S', P('420,420 300,528 360,520 420,580 480,530 530,560 600,520 650,466 600,430 520,500'))
    at('pag', 1300, 900, 1, 0, () => { each(3, i => { const y = -i * 170, w = 150 - i * 26; r('S', Q(-w * .7, y - 110, w * 1.4, 110)); r('R', Q(-w * .22, y - 90, w * .44, 90)); r('U', B([[-w * 1.35, y - 96], [-w * .9, y - 130], [-w * .6, y - 176], [w * .6, y - 176], [w * .9, y - 130], [w * 1.35, y - 96], [0, y - 104]].map((q, k) => Object.assign(q, { corner: k !== 1 && k !== 4 && k !== 6 })))) }); ink(L('0,-516 0,-600'), 9); r('Y', E(0, -560, 20)) })
    land('G', '-10,860 400,820 900,870 1510,830')
    r('B', Q(-10, 900, 1520, 34)); each(8, i => r('B', Q(12 + i * 214, 870, 38, 150)))
    // a road of flagstones, its rows wider towards us
    r('S', Q(-20, 1010, 1540, 520)); const Y = [1010, 1072, 1156, 1268, 1412, 1530]; each(5, j => { ink(L([[-10, Y[j]], [1510, Y[j]]]), 4); const w = (Y[j + 1] - 700) * .62, f = (k, y) => 750 + (k + (j % 2) * .5) * w * (y - 200) / (Y[j + 1] - 200); for (let k = -6; k < 7; k++) ink(L([[f(k, Y[j]), Y[j]], [f(k, Y[j + 1]), Y[j + 1]]]), 4) })
  })
  // a blossom as one area: five notched petals, a heart, stamens
  const petals = q => [0, 1, 2, 3, 4].flatMap(i => { const a = i * 72 * Math.PI / 180, t = (x, y) => [x * q * Math.cos(a) - y * q * Math.sin(a), x * q * Math.sin(a) + y * q * Math.cos(a)], z = [...t(.42, -.578)]; return [...(i ? [] : [['M', ...t(-.42, -.578)]]), ['C', ...t(-.6, -.8), ...t(-.4, -1.12), ...t(0, -.86)], ['C', ...t(.4, -1.12), ...t(.6, -.8), ...z]] }).concat([['Z']])
  const flower = (x, y, q, t, c = 'P', flat = 1) => at('fl', x, y, [1, flat], t, () => { r(c, petals(q), 5); if (q < 40) dot(0, 0, 3.5); else ink(E(0, 0, Math.max(5, q * .12)), 5); if (q > 66) each(5, i => ink(L([pol(0, 0, q * .3, i * 72 - 54), pol(0, 0, q * .44, i * 72 - 54)]), 4)) })
  // the rickshaw exactly from the side: x to the front, the ground is 0
  at('go', 452, 1400, 1.04, 0, () => {
    const H = [66, -566], q = 180
    bold(() => {
      // the far shaft with its leg, a little behind the near one
      r('B', P('712,-280 748,-280 800,-4 764,-4')); at('bar', 0, 0, 1, 0, () => r('B', P('664,-104 776,-104 783,-68 670,-68'))); r('B', T('240,-286 460,-272 716,-290 912,-376', [17, 17, 17, 15], 0, 1, true)); r('R', T('852,-346 926,-382', [22, 22]))
    }, 4)
    bold(() => {
      // seat with its cushion, seen under the open front of the hood
      r('P', B('-30,-556! -30,-634! 120,-640 186,-636 218,-616 220,-584 202,-556!')); ink(O('150,-620 168,-604 172,-586'), 4)
      // body: one tub from the back over the seat rail and the footboard up into the curled dash
      const body = B('-226,-700! -196,-722 -166,-700! -156,-630 -140,-595! 40,-570! 160,-566 204,-540! 206,-440 224,-344 270,-320! 440,-320! 474,-332 486,-370 484,-450! 484,-500 540,-510 548,-460! 556,-340 516,-272 440,-256! -190,-256! -248,-330 -262,-540!'); r('U', body)
      within(body, () => {
        r('Y', P('-300,-300 620,-300 620,-256 -300,-256')); const panel = P('-196,-524 160,-524 172,-430 190,-330 -210,-330 -214,-430'); r('S', panel)
        within(panel, () => { ink(O('-140,-452 -60,-462 20,-456 124,-464'), 8); leaf(-66, -460, -28, 62, 34, 'G'); leaf(34, -458, -150, 1, 1, 'G'); flower(-142, -450, 46, 10); at('fl', 0, 0, 1, 0, () => {}); flower(118, -462, 42, 24) }); ink(panel, 6)
      })
      ink(body, 6)
    }, 4)
    bold(() => {
      // hood: five gores fan out from the hinge on the arm rest
      const A = [188, 210, 232, 254, 276, 298], R = 400, gore = (a, b, q0, q1, bulge) => { const [u, v] = pol(...H, q1, a), [s, t] = pol(...H, q1, b), [x, y] = pol(...H, q1 + bulge, (a + b) / 2), c = q0 ? pol(...H, q0, b) : H, d = q0 ? pol(...H, q0, a) : H; return [['M', u, v], ['C', u + (x - u) * .7, v + (y - v) * .7, s + (x - s) * .7, t + (y - t) * .7, s, t], ['L', ...c], ...(q0 ? [['C', c[0] + (x - s) * .7, c[1] + (y - t) * .7, d[0] + (x - u) * .7, d[1] + (y - v) * .7, ...d]] : []), ['Z']] }
      each(5, i => { r(i % 2 ? 'L' : 'R', gore(A[i], A[i + 1], 0, R, 44)); r('Y', gore(A[i], A[i + 1], R - 62, R, 44)) })
      for (const i of [0, 1, 2, 3, 4]) { const [x, y] = pol(...H, 286, (A[i] + A[i + 1]) / 2); flower(x, y, 35, i * 40, i % 2 ? 'S' : 'P') }
      each(4, i => ink(L([pol(...H, 50, A[i + 1]), pol(...H, R, A[i + 1])]), 11))
      for (const a of [188, 298]) r('B', T([pol(...H, 20, a), pol(...H, R / 2, a), pol(...H, R + 20, a)], [14, 14, 14]))
      r('Y', E(...H, 50)); r('R', E(...H, 22))
    }, 4)
    bold(() => {
      // a paper lantern on the front rib of the hood
      const [x0, y0] = pol(...H, 414, 298); at('lamp', x0, y0, 1, 0, () => { const x = 0, y = 0; ink(E(x, y + 10, 16), 7); ink(L([[x, y + 24], [x, y + 74]]), 7); r('R', B([[x - 30, y + 98], [x - 66, y + 134], [x - 66, y + 182], [x - 30, y + 222], [x + 30, y + 222], [x + 66, y + 182], [x + 66, y + 134], [x + 30, y + 98]].map((v, i) => Object.assign(v, { corner: [0, 3, 4, 7].includes(i) })))); for (const v of [133, 172]) ink(O([[x - 67, y + v], [x, y + v + 9], [x + 67, y + v]]), 5); r('Y', RR(x - 38, y + 66, 76, 38, 8)); r('Y', RR(x - 38, y + 216, 76, 38, 8)); for (const v of [-14, 0, 14]) ink(L([[x + v, y + 254], [x + v * 1.3, y + 306]]), 6) })
    }, 4)
    bold(() => {
      // near shaft with its grip, the cross bar between both shafts, the leg it rests on
      r('B', P('640,-240 676,-240 700,0 664,0')); r('B', T('190,-250 440,-238 690,-254 870,-326', [18, 18, 17, 16], 0, 1, true)); r('R', T('812,-300 884,-332', [23, 23]))
    }, 4)
    bold(() => {
      // one wheel under a round mudguard: spokes from the hub to the rim
      r('S', E(0, -q, q)); each(12, i => ink(L([pol(0, -q, 30, i * 30 + 15), pol(0, -q, q - 22, i * 30 + 15)]), 9)); r('B', [...E(0, -q, q), ...F(E(0, -q, q - 36), 0)]); r('Y', E(0, -q, 42)); dot(0, -q, 11)
      r('G', [...ARC(0, -q, q + 58, 186, 354), ...ARC(0, -q, q + 4, 354, 186).map((v, i) => i ? v : ['L', ...v.slice(1)]), ['Z']])
    }, 4)
  })
  // cherry branch over the road: open blossoms, some from the side, buds
  const petal5 = (x, y, q, t) => at('cherry', x, y, 1, t, () => { each(5, i => r('P', mv([['M', 0, -q * .1], ['C', -q * .3, -q * .3, -q * .62, -q * .62, -q * .36, -q * .92], ['C', -q * .24, -q * 1.06, -q * .06, -q, 0, -q * .84], ['C', q * .06, -q, q * .24, -q * 1.06, q * .36, -q * .92], ['C', q * .62, -q * .62, q * .3, -q * .3, 0, -q * .1], ['Z']], 0, 0, 1, i * 72))); r('Y', E(0, 0, Math.max(q * .22, 18))); each(5, i => ink(L([pol(0, 0, q * .26, i * 72 - 54), pol(0, 0, q * .46, i * 72 - 54)]), 4)) })
  const sideon = (x, y, q, t) => at('sideon', x, y, 1, t, () => {  r('S', PET(0, q * .4, -90, 0, q * 1.3, q * .8, .6)); r('P', PET(0, q * .4, -138, 0, q * 1.3, q * .74, .6)); r('P', PET(0, q * .4, -42, 0, q * 1.3, q * .74, .6)); r('G', B([[-q * .24, q * .3], [0, q * .16], [q * .24, q * .3], [0, q * .66]].map((v, i) => Object.assign(v, { corner: i === 3 })))) })
  const bud = (x, y, q, t) => at('bud', x, y, 1, t, () => {  r('P', PET(0, q * .5, -90, 0, q * 1.5, q, .5)); ink(O([[-q * .2, q * .2], [0, -q * .1], [q * .1, -q * .6]]), 4) })
  bold(() => {
    r('B', B('-20,40! 160,118 380,112 600,50 800,62 1040,-30! 1060,-14! 800,104 610,92 470,142 560,236 700,262! 690,280! 540,276 410,170 300,168 210,172 140,180 -20,140!'))
    ink(O('20,90 120,140 220,140'), 4); ink(O('300,134 400,138 470,116'), 4); ink(O('660,72 740,82 820,80'), 4); ink(O('470,180 520,226 590,250'), 4)
    petal5(80, 210, 88, 10); petal5(330, 96, 92, -8); petal5(600, 66, 84, 24); petal5(500, 262, 74, 0); petal5(840, 92, 72, 50)
    sideon(716, 282, 54, 110); 
  }, 3)
  // fallen blossoms and petals on the stones
  for (const [x, y, q, t] of [[884, 1436, 78, 10], [1396, 1396, 60, 30], [112, 1430, 72, 20], [80, 1180, 50, -20], [960, 1262, 50, 44]]) flower(x, y, q, t, 'P', .72)
  pen(5, () => { for (const [x, y, a] of [[830, 380, 30], [1140, 130, -40], [70, 640, 70], [1430, 1290, 60], [880, 220, 60]]) r('P', mv(B('0,-34! 24,-20 26,8 0,34! -26,8 -24,-20'), x, y, 1, a)) })
}),
scene('balloonregatta', 'Balloon Regatta', () => {
  bg('K'); pen(4, () => {
    cumulus(775, 170, 180, 1); cumulus(60, 752, 220, 0); cumulus(1110, 1034, 220, 2); for (const [x, y, k] of [[804, 330, .85], [796, 424, .6]]) at('kite', x, y, k, -8, () => ink(O('-52,-6 -30,-26 0,0! 26,-30 56,-12'), 6 / k))
    land('L', '-10,1160 220,1080 460,1150 760,1070 1050,1150 1300,1080 1510,1140'); land('G', '-10,1226 300,1190 700,1230 1100,1190 1510,1226')
    // a patchwork of fields between hedges, closed on every side; the river runs through it
    const field = (c, t, n, along2) => { const [a, b, e, f] = P(t).slice(0, 4).map(q => q.slice(1)), m = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; r(c, P([a, b, e, f])); each(n, i => { const u = (i + 1) / (n + 1), [p, q] = along2 ? [m(a, f, u), m(b, e, u)] : [m(a, b, u), m(f, e, u)]; ink(L([p, q]), 4) }) }
    field('Y', '-60,1266 316,1250 250,1330 -160,1350', 6); field('R', '316,1250 640,1254 640,1340 250,1330', 1, true); field('S', '640,1254 838,1250 800,1344 640,1340', 4)
    field('M', '-160,1350 250,1330 110,1530 -420,1530', 2, true); field('Y', '250,1330 640,1340 640,1530 110,1530', 7); field('O', '640,1340 800,1344 770,1530 640,1530', 2, true)
    field('O', '1130,1222 1520,1230 1700,1350 1170,1340', 6); field('G', '1170,1340 1700,1350 1900,1540 1190,1540', 0)
    r('U', B('1066,1212! 1000,1214 920,1236 896,1270 926,1318 872,1376 800,1440 790,1530! 1080,1530! 1080,1460 1130,1390 1090,1314 1000,1274 984,1250 1014,1230')); for (const t of ['930,1390 965,1379 1000,1390', '880,1470 920,1459 960,1470']) ink(O(t), 4)
    at('ch', 1270, 1480, 1.25, 0, () => { r('S', P('0,0 0,-70 120,-70 120,0')); r('R', P('-10,-64 20,-124 100,-124 130,-64')); r('S', Q(-54, -110, 54, 110)); r('R', P('-62,-106 -27,-190 8,-106')); r('B', ARCH(-42, -56, 30, 56)); for (const x of [15, 78]) at('pane', 0, 0, 1, 0, () => r('K', Q(x, -52, 28, 34), 4)) })
    for (const [x, y, q] of [[1400, 1300, 28], [1450, 1308, 36], [1490, 1480, 50], [700, 1256, 30], [650, 1254, 24]]) { r('B', Q(x - 7, y - 4, 14, q * .8)); r('G', PUFF(Array.from({ length: 7 }, (_, i) => pol(x, y - q * .7, q * .9, i * 51 + x % 30)), .34)) }
  })
  const env = [[0, -1], [.52, -.86], [.88, -.5], [1, -.04], [.86, .42], [.56, .84], [.27, 1.18]], shape = (R, k = 1) => env.map(([x, y]) => [x * k * R, y * R])
  // two passengers behind the rim of the basket at height y, one arm up each
  const crew = y => {
    for (const [f, c, h] of [[-1, 'U', 'R'], [1, 'R', 'Y']]) at('crew', f * 60, y - 24, [f, 1], 0, () => {
      // the raised arm with its hand, the body, the head turned outwards under a cap or a bob of hair
      r('S', mv(B('-20,12! -24,-14 -52,-34 -46,-54 -22,-36! -32,-68 -18,-86 -6,-70 -3,-50! 0,-88 13,-94 21,-76 17,-50! 34,-76 46,-72 45,-54 30,-20 22,12!'), 112, -116, .84, 12))
      r(c, B('-52,44! -52,-8 -34,-34 0,-40 34,-34 52,-8 52,44!'))
      r(c, T([[34, -10], [78, -26], [100, -62], [110, -114]], [23, 22, 20, 18], 0, 1, false))
      at('head', 0, -80, .8, 4, () => {
        r('S', B('-46,-30 -48,16 -28,48 8,58 42,40 52,8 48,-30 0,-60')); dot(2, -2, 5.5, 7.5); dot(32, -3, 5.5, 7.5); ink(O('4,22 20,34 36,20'), 5)
        if (f < 0) { r(h, B('-56,-10! -62,-52 -32,-88 22,-90 54,-58 58,-22! 0,-34')); ink(O('-52,-34 0,-56 54,-44'), 5) } else r('B', B('52,-18! 58,-54 26,-88 -28,-86 -64,-50 -70,0 -62,44! -34,50 -30,10! -28,-22 10,-30'))
      })
    })
  }
  // a balloon: R its half width, k the size of its basket; far ones have fewer lines
  const bal = (x, y, R, rot, k, paint) => at('bal', x, y, 1, rot, () => {
    const right = shape(R), left = right.slice(1).map(([a, b]) => [-a, b]).reverse(), e = B([Object.assign([...right.at(-1)], { corner: true }), Object.assign([...left[0]], { corner: true }), ...left.slice(1), ...right.slice(0, -1)]), by = R * 1.18, top = by + R * (R > 250 ? .87 : .66), big = R > 250
    bold(() => {
      for (const [a, b] of [[-.26, -92], [.26, 92], [-.12, -40], [.12, 40]]) ink(L([[R * a, by - 6], [b * k, top + 8]]), big ? 7 : 4)
      // the burner: two small cans on a bar between the ropes, the flame below the mouth
      if (big) { ink(L([[-90, by + 88], [90, by + 88]]), 9); r('E', RR(-31, by + 72, 62, 34, 8)); r('O', B([[-20, by + 72], [-25, by + 48], [0, by + 12], [25, by + 48], [20, by + 72]].map((q, i) => Object.assign(q, { corner: [0, 2, 4].includes(i) })))) }
      r('S', e); within(e, () => paint(R, (a, c) => { const g = q => shape(R, q); r(c, [...O(g(a[0])), ...O(g(a[1]).reverse()).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']]) })); ink(e, 6)
      r('E', B([[-R * .27, by - 4], [0, by - R * .035], [R * .27, by - 4], [R * .24, by + R * .11], [0, by + R * .08], [-R * .24, by + R * .11]].map((q, i) => Object.assign(q, { corner: i !== 1 && i !== 4 }))))
      if (big) crew(top)
      // the basket: woven strands over and under, a padded rim, sandbags on the near one
      const w = B([[-104 * k, top], [104 * k, top], [90 * k, top + 132 * k], [-90 * k, top + 132 * k]].map(q => Object.assign(q, { corner: true }))); r('B', w)
      const f = (u, v) => [u * k * (1 - .135 * v / 132), top + v * k]
      if (big) each(4, j => { const x = j % 2 ? [-104, -78, -39, 0, 39, 78, 104] : [-104, -62, -21, 21, 62, 104]; each(x.length - 1, i => r((i + j) % 2 ? 'O' : 'S', warp(RR(x[i], 24 + j * 27, x[i + 1] - x[i], 27, 7), f), 5)) }); else { ink(L([[-95 * k, top + 74 * k], [95 * k, top + 74 * k]]), 4); for (const u of [-48, 0, 48]) { ink(L([[u * k, top + 42 * k], [u * k, top + 58 * k]]), 4); ink(L([[(u + 24) * k, top + 90 * k], [(u + 24) * k, top + 112 * k]]), 4) } }
      if (big) for (const u of [-110, 110]) { ink(L([[u * k, top + 20], [u * k, top + 92]]), 8); r('Y', B([[u * k - 13, top + 86], [u * k + 13, top + 86], [u * k + 30, top + 138], [u * k, top + 158], [u * k - 30, top + 138]].map((q, i) => Object.assign(q, { corner: i < 2 })))) }
      r('Y', RR(-114 * k, top - 14 * k, 228 * k, Math.max(38 * k, 38), 16))
    }, R > 150 ? 5 : 3)
  })
  const scallop = (R, y0, y1, c, n = 7) => r(c, [['M', -R * 1.1, y0], ['L', R * 1.1, y0], ['L', R * 1.1, y1], ...Array.from({ length: n }, (_, i) => { const w = R * 2.2 / n, x = R * 1.1 - i * w; return ['C', x - w * .1, y1 + R * .2, x - w * .9, y1 + R * .2, x - w, y1] }), ['Z']])
  const sash = (R, c, a, b, d = .13) => r(c, B([[-R * 1.1, R * a], [0, R * (a + d)], [R * 1.1, R * a], [R * 1.1, R * b], [0, R * (b + d)], [-R * 1.1, R * b]].map((q, i) => Object.assign(q, { corner: i !== 1 && i !== 4 }))))
  // far: stripes wound round; middle: a sash of diamonds, partly behind the near one; stars; near: zigzag
  bal(1366, 752, 108, 0, .74, R => each(5, i => { const y = -R * 1.6 + i * R * .68; r(i % 2 ? 'O' : 'R', B([[-R * 1.2, y + R * .7], [0, y + R * .5], [R * 1.2, y], [R * 1.2, y + R * .34], [0, y + R * .84], [-R * 1.2, y + R * 1.04]].map((q, k) => Object.assign(q, { corner: k !== 1 && k !== 4 })))) }))
  bal(806, 716, 158, 0, .74, (R, gore) => { gore([-1.1, -.6], 'U'); gore([-.2, .2], 'U'); gore([.6, 1.1], 'U'); sash(R, 'Y', -.34, .22); for (const x of [-.56, 0, .56]) { const y = .07 - .12 * x * x; r('R', P([[x * R, (y - .2) * R], [(x + .19) * R, y * R], [x * R, (y + .2) * R], [(x - .19) * R, y * R]])) } })
  bal(1106, 300, 232, 0, .86, (R, gore) => { r('Y', Q(-R * 1.1, -R * 1.1, 2.2 * R, R * 2.6)); gore([-1.1, -.6], 'O'); gore([-.2, .2], 'O'); gore([.6, 1.1], 'O'); scallop(R, -R * 1.1, -R * .62, 'R', 6); sash(R, 'U', -.3, .3, .15); r('S', STAR(0, R * .15, R * .27)); for (const f of [-1, 1]) r('S', STAR(f * R * .62, R * .08, R * .23)) })
  bal(396, 372, 322, 1, 1.36, (R, gore) => {
    gore([-1.1, -.7], 'R'); gore([-.7, -.26], 'O'); gore([-.26, .26], 'Y'); gore([.26, .7], 'O'); gore([.7, 1.1], 'R'); scallop(R, -R * 1.1, -R * .7, 'U', 7)
    r('S', P(Array.from({ length: 13 }, (_, i) => [-R * 1.2 + i * R * .2, R * (.02 + .1 * (1 - ((i - 6) / 6) ** 2)) + (i % 2 ? -R * .13 : R * .13)]).concat(Array.from({ length: 13 }, (_, i) => [R * 1.2 - i * R * .2, R * (.32 + .1 * (1 - ((i - 6) / 6) ** 2)) + (i % 2 ? -R * .13 : R * .13)]))))
  })
})
]
