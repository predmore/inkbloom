import { B, E, F, FUR, L, NG, O, P, PET, Q, RR, STAR, T, along, at, bg, bold, bunting, cloud, dot, each, eye, fir, ink, land, pair, pen, pol, r, rnd, scene, short, tree, within } from '../kit.mjs'
// ---- the kitchen's own tools
// Points of an ellipse from angle a to b (90 is the side towards us).
// points from numbers; a third value makes the point a corner
const CP = (...p) => p.map(([x, y, c]) => c ? Object.assign([x, y], { corner: true }) : [x, y])
const ea = (x, y, rx, ry, a, b, n = Math.max(3, Math.ceil(Math.abs(b - a) / 15))) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)] })
const pt = g => typeof g === 'string' ? g.trim().split(/\s+/).map(q => { const p = q.replace('!', '').split(',').map(Number); if (q.endsWith('!')) p.corner = true; return p }) : g
// One outline of soft stretches that meet at corners.
const way = segs => { const out = []; for (const g of segs) pt(g).forEach((p, i, l) => { const q = [p[0], p[1]]; if (p.corner || i === 0 || i === l.length - 1) q.corner = true; const e = out.at(-1); if (!e || Math.hypot(e[0] - q[0], e[1] - q[1]) > .5) out.push(q) }); return out }
const shp = (...segs) => { const p = way(segs); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .5) p.pop(); return B(p) }
const arcs = (x, y, rx, ry, a, b) => O(ea(x, y, rx, ry, a, b))
// The wall of a round thing between two ellipses; and a round vessel from its right side 'radius,y ...' (k: how open its ellipses are).
const cyl = (x, y0, rx0, ry0, y1, rx1 = rx0, ry1 = ry0, a = 0, b = 180) => shp(ea(x, y0, rx0, ry0, b, a), ea(x, y1, rx1, ry1, a, b))
const vessel = (x, side, k = .2, back = false) => { const p = pt(side), l = p.map(q => { const v = [x - q[0], q[1]]; if (q.corner) v.corner = true; return v }).reverse(), R = p.map(q => { const v = [x + q[0], q[1]]; if (q.corner) v.corner = true; return v }), [a, b] = [p[0], p.at(-1)]; return shp(ea(x, a[1], a[0], a[0] * k, 180, back ? 360 : 0), R, ea(x, b[1], b[0], b[0] * k, 0, 180), l) }
// A lumpy round outline.
const lump = (x, y, rx, ry = rx, n = 12, amp = .05, rot = 0) => B(Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, q = 1 + (i % 2 ? -amp : amp) * rnd(.4, 1.3), c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180), u = rx * q * Math.cos(a), v = ry * q * Math.sin(a); return [x + u * c - v * s, y + u * s + v * c] }))
// ---- fruit and leaves (q: about half the width)
const berry = (x, y, q, a = 0, c = 'R', v = 0, name = 'berry') => at(name, x, y, q / 100, a, () => {
  r(c, B('0,-86 62,-92 98,-40 78,40 34,104 0,124 -34,104 -78,40 -98,-40 -62,-92'))
  for (const [u, w] of q < 56 ? [[-62, 0], [58, 4], [-26, 78], [30, 74]] : [[-62, -14], [-22, -8], [24, -12], [64, -10], [-42, 34], [2, 30], [44, 34], [-20, 74], [22, 76]]) ink(O(`${u},${w - 9} ${u + 2},${w + 9}`), 7)
  r('G', v ? B('0,-88! -40,-60 -84,-66! -58,-92 -66,-122! -30,-112 0,-140! 22,-112 60,-126! 54,-94 88,-72! 40,-60') : B('0,-34! -26,-52 -34,-66 -62,-46 -98,-52! -84,-78 -76,-94 -90,-124! -40,-124 0,-136 40,-124 90,-124! 76,-94 84,-78 98,-52! 62,-46 34,-66 26,-52'))
  ink(O('0,-128 4,-150 20,-168'), q < 56 ? 8 : 11)
})
const cherry = (x, y, q, stem = '4,-90 30,-170 90,-220', c = 'R') => at('cherry', x, y, q / 100, 0, () => { r(c, B('0,-76 48,-94 92,-56 100,12 68,76 0,102 -68,76 -100,12 -92,-56 -48,-94')); ink(O('-46,-70 0,-58 46,-70'), 5); ink(O('-66,-6 -60,-34 -42,-52'), 5); ink(O('0,-62 ' + stem), 9) })
const blue = (x, y, q, a = 0, c = 'U') => at('blue', x, y, q / 100, a, () => { r(c, E(0, 0, 100, 96)); q > 36 ? ink(STAR(0, -34, 32, 5, .5), 3, true) : ink(arcs(0, 0, 62, 60, 200, 290), 4) })
// A leaf with veins; toothed for mint and strawberry.
const foilEdge = (wide = .5, teeth = false) => {
  const h = 200 * wide / 2, top = [[0, 0], [30, -h * .62], [76, -h], [126, -h * .84], [168, -h * .4], [200, 0]], up = teeth ? top.slice(0, -1).flatMap((p, i) => { const q = top[i + 1], m = [(p[0] + q[0]) / 2 + 6, (p[1] + q[1]) / 2 - 9]; const e = [...p]; e.corner = true; return i ? [e, m] : [e] }) : top, dn = up.slice(1).map(p => { const e = [p[0], -p[1]]; if (p.corner) e.corner = true; return e }).reverse()
  const s0 = [0, 0], tip = [200, 0]; s0.corner = tip.corner = true
  return B([s0, ...up.slice(1).filter(p => p[0] < 199), tip, ...dn.filter(p => p[0] < 199)])
}
const foil = (x, y, l, a, c = 'G', wide = .5, teeth = false) => at('leaf', x, y, l / 200, a, () => {
  // a leaf is one area: the veins end inside it
  const edge = foilEdge(wide, teeth), h = 200 * wide / 2; r(c, edge)
  short(edge, () => { ink(O('6,0 90,-3 176,0'), 5); for (const u of l < 170 ? [] : l < 250 ? [60, 110] : [44, 82, 120]) { ink(O([[u, 0], [u + 20, -h * .34], [u + 30, -h * .62]]), 4); ink(O([[u, 0], [u + 20, h * .34], [u + 30, h * .62]]), 4) } }, l < 170 ? 15 : 18)
})
// A cut lemon, lime or orange: rind, pith, n segments.
const slice = (x, y, q, c = 'Y', c2 = c, n = 8, k = 1, rot = 0, seg = true) => at('slice', x, y, [q / 100, q / 100 * k], rot, () => { r(c, E(0, 0, 100)); if (!seg) ink(E(0, 0, 85), 5); each(n, i => { const a = i * 360 / n, m = 180 / n; seg ? r(c2, B([Object.assign(pol(0, 0, 13, a), { corner: true }), pol(0, 0, 56, a - m * .76), pol(0, 0, 78, a - m * .62), pol(0, 0, 83, a), pol(0, 0, 78, a + m * .62), pol(0, 0, 56, a + m * .76)])) : ink(L([pol(0, 0, 14, a), pol(0, 0, 70, a)]), 5) }) })
// The hanging edge of a round plate or cloth: n scallops, `h` deep, between angles b and a.
const lace = (c, x, y, rx, ry, h, n, drop = 30, a = 0, b = 180) => { const e = i => ea(x, y + h, rx, ry, a + (b - a) * i / n, a + (b - a) * i / n)[0]; r(c, shp(ea(x, y, rx, ry, b, a), ...Array.from({ length: n }, (_, i) => { const p = e(i), q = e(i + 1), d = drop * (.35 + .65 * Math.sin(Math.PI * (i + .5) / n)); return [p, [p[0] + (q[0] - p[0]) * .15, p[1] + (q[1] - p[1]) * .15 + d * .75], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + d], [p[0] + (q[0] - p[0]) * .85, p[1] + (q[1] - p[1]) * .85 + d * .75], q] }))) }
// Checked cloth seen flat on a table that runs away from us.
const cloth = (c, c2, y, n = 8, rows = 3, vx = 750, bottom = 1510, near = 2600, far = 1500) => { const f = j => y + (bottom - y) * (j / rows) ** 1.45, w = v => far + (near - far) * (v - y) / (bottom - y); each(rows, j => each(n, i => { const a = f(j), b = f(j + 1), e = (k, q) => vx + (k / n - .5) * w(q); r((i + j) % 2 ? c2 : c, P([[e(i, a), a], [e(i + 1, a), a], [e(i + 1, b), b], [e(i, b), b]])) })) }
// A blossom of n round petals.
const bloom = (x, y, q, n = 8, c = 'S', heart = 'Y', rot = 0) => at('bloom', x, y, q / 100, rot, () => { const w = Math.min(46, 100 * Math.sin(Math.PI / n) * 1.12); each(n, i => at('petal', 0, 0, 1, i * 360 / n - 90, () => { r(c, B([[14, 0], [46, -w * .72], [80, -w * .92], [102, -w * .4], [104, w * .3], [84, w * .88], [48, w * .74]].map((p, i) => i ? p : Object.assign(p, { corner: true })))); ink(L('46,0 74,0'), 4) })); r(heart, E(0, 0, 30)) })
// A knife, blade up, about 570 long.
const knife = (x, y, k, a, c = 'E', c2 = c) => at('knife', x, y, k, a, () => { bold(() => { r(c, B('-20,10! -22,-160 -14,-290! 16,-270 30,-160 24,10!')); r(c2, B('-18,10! -22,180 -18,260 0,274 18,260 22,180 20,10!')) }, 3); ink(O('12,-20 16,-140 6,-240'), 4) })
// The points of a shape's first ring; and `without(shape, draw)`: what it draws is left out inside `shape` (lies under it).
const fl = sh => { const out = []; for (const [o, ...v] of sh) { if (o === 'M' && out.length) break; if (o === 'M' || o === 'L') out.push(v); else if (o === 'C') { const [x, y] = out.at(-1); for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t; out.push([a * x + b * v[0] + c * v[2] + e * v[4], a * y + b * v[1] + c * v[3] + e * v[5]]) } } } return out }
const turn = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0)
const without = (sh, draw) => { let p = fl(sh); if (turn(p) > 0) p = p.reverse(); const k = p.reduce((m, q, i) => q[1] > p[m][1] ? i : m, 0), a = p[k], z = 4000; within(P([[a[0], z], [-z, z], [-z, -z], [z, -z], [z, z], [a[0] + .05, z], [a[0] + .05, a[1]], ...p.slice(k + 1), ...p.slice(0, k), a]), draw) }
// An edge of round bumps along the points, one about every `step` units and `h` high: curly leaves, foam, bushes. Open edges give points for shp().
const bumps = (t, step, h, vary = .3, shut = true) => {
  const p0 = pt(t), q = shut ? [...p0, p0[0]] : p0, m = q.length * 20, w = Array.from({ length: m + 1 }, (_, i) => along(q, i / m).p), len = [0]; for (let i = 1; i <= m; i++) len.push(len[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]))
  const n = Math.max(2, Math.round(len[m] / step)), g = Array.from({ length: n }, () => 1 + rnd(-vary, vary)), sum = g.reduce((a, b) => a + b, 0), f = u => { let k = 1; while (k < m && len[k] < u) k++; const e = (u - len[k - 1]) / (len[k] - len[k - 1] || 1); return [w[k - 1][0] + (w[k][0] - w[k - 1][0]) * e, w[k - 1][1] + (w[k][1] - w[k - 1][1]) * e] }, side = shut && turn(w) < 0 ? -1 : 1, out = []; let u = 0
  g.forEach(z => { const a = f(u), b = f(u += z / sum * len[m]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = h * (1 + rnd(-vary, vary)) * side, at = (s, k) => [a[0] + dx * s + dy / l * e * k, a[1] + dy * s - dx / l * e * k]; out.push(Object.assign([...a], { corner: true }), at(.06, .62), at(.3, .98), at(.7, .98), at(.94, .62)) })
  if (shut) return B(out); out.push(Object.assign([...w[m]], { corner: true })); return out
}
// Half of a rounded box seen from the side: like ea(), but fuller at the corners.
const sea = (x, y, rx, ry, a, b, k = .55, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [x + rx * Math.sign(c) * Math.abs(c) ** k, y + ry * Math.sign(s) * Math.abs(s) ** k] })
// A shape moved to x, y, scaled by k and turned by a, like at() does it.
const moved = (sh, x, y, k, a) => { const c = Math.cos(a * Math.PI / 180) * k, s = Math.sin(a * Math.PI / 180) * k; return sh.map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? y + s * v[i - 1] + c * q : x + c * q - s * v[i + 1])]) }
const cube = (x, y, q, a = 0, c = 'S', c2 = 'K') => at('cube', x, y, q / 100, a, () => { r(c, B('0,-92! 80,-52! 0,-10! -80,-52!')); r(c2, B('-80,-52! 0,-10! 0,86! -76,40!')); r(c, B('80,-52! 0,-10! 0,86! 76,40!')) })
// A camera over the table: x to the right, y up, z away from us, all in the units of the page; `tilt` is how far it looks down, `far` its distance.
const camB = (cx, cy, tilt = 30, far = 3600) => { const c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180); return (x, y, z) => { const k = far / (far + z * c - y * s); return [cx + x * k, cy - (y * c + z * s) * k] } }
const hullB = p => { p = p.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = l => { const o = []; for (const q of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (q[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (q[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(q) } return o.slice(0, -1) }; return [...half(p), ...half(p.reverse())] }
export default [
scene('cupcaketower', 'Cupcake Tower', () => {
  pen(4, () => { each(9, i => r(i % 2 ? 'M' : 'P', Q(-15 + i * 170, -10, 170, 1300))) })
  pen(4, () => { bunting(-20, 10, 1520, 10, 9, 200, 'YKLRS') })
  r('K', Q(-10, 1200, 1520, 320), 5); each(9, i => r(i % 2 ? 'P' : 'Y', shp(ea(-15 + i * 170 + 85, 1438, 85, 48, 180, 0)), 5)); ink(L('-10,1438 1510,1438'), 5)
  const cake = (x, y, k, v, c, c2, top) => at('cup', x, y, k, 0, () => {
    const paper = shp('-88,-122 -62,-8', ea(0, -8, 62, 15, 180, 0), '62,-8 88,-122', '88,-122 0,-100 -88,-122')
    bold(() => {
      r(c2, paper); each(5, i => { const u = -56 + i * 28; ink(L([[u * 1.1, -68], [u * .96, -20]]), 4) })
      if (v === 0) { r(c, B('-104,-116 -92,-148 0,-166 92,-158 106,-126 84,-98 0,-88 -84,-92')); r(c, B('-78,-160 -64,-188 0,-204 66,-196 78,-168 58,-144 0,-134 -60,-138')); r(c, B('-52,-200 -40,-226 -4,-240 18,-272! 40,-246 54,-212 40,-184 0,-176 -40,-182')); for (const [y0, w] of [[-124, 84], [-168, 58]]) each(3, i => ink(O([[-w * .7 + i * w * .62, y0 + 22], [-w * .34 + i * w * .62, y0 + 2], [-w * .2 + i * w * .62, y0 - 20]]), 4)); ink(O('-16,-186 10,-204 22,-232'), 4) }
      if (v === 1) { r(c, B('-98,-112! -108,-158 -72,-210 0,-232 72,-210 108,-158 98,-112! 80,-84 58,-104 34,-78 10,-104 -16,-82 -40,-106 -70,-82')); for (const [u, w, t] of [[-62, -146, 30], [-32, -190, -40], [18, -152, 70], [50, -192, 10], [76, -142, -50], [-22, -128, -10]]) ink(L([pol(u, w, 9, t), pol(u, w, 9, t + 180)]), 9) }
      if (v === 2) { const drop = (u, w, q) => { r(c, B([[u - 34 * q, w + 18 * q], [u - 30 * q, w - 16 * q], [u - 8 * q, w - 32 * q], Object.assign([u + 5 * q, w - 54 * q], { corner: true }), [u + 14 * q, w - 28 * q], [u + 32 * q, w - 12 * q], [u + 33 * q, w + 20 * q], [u, w + 32 * q]])); ink(O([[u + 12 * q, w + 14 * q], [u + 15 * q, w - 4 * q], [u + 6 * q, w - 26 * q]]), 4) }; r(c, B('-60,-120 -40,-190 40,-190 60,-120')); for (const [u, w, q] of [[-62, -178, 1.42], [56, -178, 1.42], [-72, -120, 1.14], [72, -120, 1.14], [0, -118, 1.14]]) drop(u, w, q); drop(0, -204, 1.25) }
      if (v === 3) { r(c, B('-98,-108! -110,-150 -72,-208 0,-230 72,-208 110,-150 98,-108! 60,-96 0,-90 -60,-96')); r('B', B('-90,-160 -58,-212 0,-230 58,-212 90,-160 92,-130 76,-122 64,-150 44,-154 34,-120 16,-112 2,-126 -4,-152 -26,-152 -34,-130 -52,-122 -62,-148 -78,-140')); ink(O('-54,-176 -36,-200 -8,-212'), 5) }
      if (v === 4) { [[-112, 104, 4], [-156, 80, 3], [-196, 56, 2]].forEach(([y0, w, n]) => { r(c, shp([[-w, y0], [-w * .82, y0 - 40], [0, y0 - 54], [w * .82, y0 - 40], [w, y0]], ...Array.from({ length: n }, (_, i) => ea(w - (i + .5) * 2 * w / n, y0, w / n, 24, 0, 180)))); each(n - 1, i => { const u = w - (i + 1) * 2 * w / n; ink(L([[u, y0], [u * .8, y0 - 24]]), 4) }) }) }
      const t = [-240, -236, -258, -228, -246][v]
      if (top === 'cherry') cherry(0, t - 18, 34, '0,-90 6,-116 26,-140')
      if (top === 'berry') berry(0, t - 26, 50, 8, 'R')
      if (top === 'star') r('Y', STAR(0, t - 56, 50, 5, .55))
      if (top === 'heart') r('R', B(`0,${t + 8}! -44,${t - 30} -36,${t - 62} -10,${t - 60} 0,${t - 44}! 10,${t - 60} 36,${t - 62} 44,${t - 30}`))
      if (top === 'blue') { blue(-25, t + 2, 27, 0, 'K'); blue(27, t + 2, 27, 20, 'K'); blue(0, t - 34, 28, -10, 'K') }
      if (top === 'mint') { foil(6, t + 12, 100, -148, 'G', .6); foil(-6, t + 12, 100, -32, 'G', .6) }
    }, 3)
  })
  // the rim of a plate runs round both ends in one curve
  const plate = (x, y, w, h, c, c2) => { bold(() => { r(c2, B([...ea(x, y, w, h, 188, 352), [x + w + 5, y + 16], ...ea(x, y + 32, w - 4, h, 10, 170), [x - w - 5, y + 16]])); r(c, E(x, y, w, h)) }, 4); ink(arcs(x, y, w - 34, h - 16, 8, 172), 4) }
  // a turned column from under one plate down to the middle of the next
  const post = (y0, y1) => { const h = y1 - y0, y = u => y0 + h * u; bold(() => { r('L', vessel(750, `46,${y(.86)} 60,${y(.92)} 100,${y(1)}`, .2)); r('M', vessel(750, `30,${y(.12)} 38,${y(.36)} 58,${y(.6)} 44,${y(.76)} 26,${y(.86)}`, .18)); r('S', RR(690, y(0) - 40, 120, 84, 14)); r('S', RR(696, y(.84), 108, 30, 14)) }, 3); ink(O([[728, y(.44)], [718, y(.6)], [728, y(.74)]]), 4) }
  // the whole tower stands on the table, before its hanging edge
  at('a', 40, 18, .947, 0, () => {
  bold(() => { r('S', vessel(750, '60,1290 80,1350 214,1408', .2)) }, 4)
  plate(750, 1262, 690, 112, 'S', 'L'); post(948, 1262)
  cake(408, 1206, .98, 3, 'S', 'G', ''); cake(1092, 1206, .9, 0, 'K', 'G', '')
  cake(238, 1272, 1.08, 1, 'L', 'K', 'heart'); cake(568, 1306, 1.08, 4, 'Y', 'R', 'cherry'); cake(932, 1306, 1.12, 2, 'P', 'L', ''); cake(1262, 1272, 1.08, 3, 'S', 'R', 'mint')
  plate(750, 838, 480, 82, 'S', 'L'); post(528, 838)
  cake(396, 816, 1, 2, 'B', 'L', ''); cake(1104, 816, 1, 4, 'Y', 'K', '')
  cake(572, 860, 1.06, 0, 'Y', 'R', ''); cake(928, 860, 1.06, 1, 'L', 'G', 'blue')
  plate(750, 446, 280, 52, 'S', 'L')
  cake(750, 446, 1.18, 0, 'S', 'R', 'star')
  })
}),
scene('layercake', 'Strawberry Layer Cake', () => {
  const X = 750, RX = 440, RY = 138, a0 = 50, a1 = 120
  pen(4, () => { bg('M'); each(5, j => each(6, i => r(j % 2 ? 'K' : 'M', P([[i * 300 + (j % 2) * 150 - 150, j * 200 - 200], [i * 300 + (j % 2) * 150, j * 200], [i * 300 + (j % 2) * 150 - 150, j * 200 + 200], [i * 300 + (j % 2) * 150 - 300, j * 200]])))); at('lastrow', 0, 0, 1, 0, () => each(6, i => r('K', P([[i * 300, 800], [i * 300 + 150, 1000], [i * 300, 1200], [i * 300 - 150, 1000]])))); each(5, j => each(6, i => { const x = i * 300 + (j % 2) * 150 - 150, y = j * 200; if ((x < 250 || x > 1250 || y < 100) && x > 40 && x < 1460 && y > 40) for (const t of [45, 135, 225, 315]) ink(PET(x, y, t, 8, 34, 14, .5), 2, true) })) })
  pen(5, () => cloth('S', 'P', 1120, 9, 3)); ink(L('-10,1120 1510,1120'), 6)
  bold(() => { r('K', vessel(X, '90,1080 74,1180 100,1270 270,1370', .22)); lace('K', X, 1040, 630, 170, 14, 17, 44); r('S', E(X, 1040, 630, 170)) }, 5)
  ink(arcs(X, 1040, 590, 150, -20, 200), 4)
  const band = (y0, y1) => [shp(ea(X, y0, RX, RY, 180, a1), ea(X, y1, RX, RY, a1, 180)), shp(ea(X, y0, RX, RY, a0, 0), ea(X, y1, RX, RY, 0, a0))]
  const pa = ea(0, 0, RX, RY, a0, a0)[0], pb = ea(0, 0, RX, RY, a1, a1)[0]
  const face = (p, y0, y1) => P([[X, y0], [X + p[0], y0 + p[1]], [X + p[0], y1 + p[1]], [X, y1]])
  bold(() => {
    for (const [c, y0, y1] of [['O', 596, 690], ['S', 690, 764], ['O', 764, 858], ['S', 858, 932], ['O', 932, 1030]]) { for (const s of band(y0, y1)) r(c, s); r(c === 'O' ? 'Y' : c, face(pa, y0, y1)); r(c === 'O' ? 'Y' : c, face(pb, y0, y1)) }
    for (const y of [727, 895]) {
      // a slice is lower than the cream and sits on the sponge, so that the cream runs on above it
      const cut = (x, yy, w, t = 0) => at('cut', x, yy + 9, [.72, .6], t, () => { r('R', B([Object.assign([0, 33], { corner: true }), [-w * .74, 10], [-w, -14], [-w * .62, -31], [0, -34], [w * .62, -31], [w, -14], [w * .74, 10]])) })
      within(band(y - 37, y + 37)[0], () => { for (const a of [152, 133]) { const [x, yy] = ea(X, y, RX, RY, a, a)[0]; cut(x, yy, 44 * Math.sin(a * Math.PI / 180), -90 + a) } })
      within(band(y - 37, y + 37)[1], () => { const [x, yy] = ea(X, y, RX, RY, 32, 32)[0]; cut(x, yy, 28, -14) })
      for (const t of [.27, .74]) { cut(X + pb[0] * t, y + pb[1] * t, 36, -14); cut(X + pa[0] * t, y + pa[1] * t, 42, 12) }
    }
    for (const y of [645, 811, 980]) { for (const [t, o] of [[.2, -14], [.45, 16], [.7, -10], [.88, 14]]) { dot(X + pa[0] * t, y + pa[1] * t + o, 6, 5); if (t !== .45) dot(X + pb[0] * t, y + pb[1] * t - o, 6, 5) } }
    r('P', shp(ea(X, 556, RX + 10, RY + 4, a1, a0 + 360), [[X + pa[0], 556 + pa[1]], [X, 556]], [[X, 556], [X + pb[0], 556 + pb[1]]]))
    const drip = (a, b, n) => { const e = i => ea(X, 556, RX + 10, RY + 4, a + (b - a) * i / n, a + (b - a) * i / n)[0]; return shp(ea(X, 556, RX + 10, RY + 4, b, a), [e(0), [e(0)[0], e(0)[1] + 44]], ...Array.from({ length: n }, (_, i) => { const p = e(i), q = e(i + 1), h = [74, 104, 66, 90][i % 4]; return [[p[0], p[1] + 44], [p[0] + (q[0] - p[0]) * .18, p[1] + h * .8], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + h], [p[0] + (q[0] - p[0]) * .82, q[1] + h * .8], [q[0], q[1] + 44]] })) }
    r('P', drip(180, a1, 2)); r('P', drip(a0, 0, 2)); r('P', face(pa, 556, 600)); r('P', face(pb, 556, 600))
    const puff = (x, y, q) => at('puff', x, y, q, 0, () => { r('S', B('-60,28 -74,2 -58,-22 -54,-48 -26,-66 -16,-92 6,-124! 22,-90 32,-66 56,-46 58,-20 74,2 60,28 0,46')); for (const t of ['-42,14 -44,-8 -30,-34', '-14,24 -20,-6 -8,-46 2,-72', '18,22 17,-6 17,-40 13,-62', '46,10 42,-10 34,-28']) ink(O(t), 5) })
    for (const a of [222, 318]) puff(...ea(X, 540, RX - 40, RY - 24, a, a)[0], 1.12)
    puff(...ea(X, 545, RX - 54, RY - 26, 172, 172)[0], 1.2); puff(...ea(X, 545, RX - 54, RY - 26, 8, 8)[0], 1.2); puff(...ea(X, 545, RX - 60, RY - 26, 143, 143)[0], 1.25); puff(...ea(X, 545, RX - 60, RY - 26, 33, 33)[0], 1.25)
  }, 5)
  bold(() => { berry(590, 470, 76, 42); berry(918, 474, 76, -44); berry(750, 318, 86, 6); berry(672, 446, 84, -14); berry(830, 450, 84, 18) }, 2)
  bold(() => { berry(314, 1376, 92, 66); berry(176, 1382, 80, -24, 'R') }, 2)
  at('server', 1160, 1390, 1, -14, () => { bold(() => { r('E', B('-250,14! -130,-52 40,-40! 60,0 40,40! -130,58')); r('B', B('40,-16! 90,-24 250,-34 290,0 250,34 90,24 40,16!')) }, 4); ink(L('-190,10 10,2'), 4); dot(110, 0, 8); dot(210, 0, 8) })
}),
scene('sundae', 'Banana Split Sundae', () => {
  pen(4, () => { each(4, j => each(5, i => r((i + j) % 2 ? 'M' : 'K', Q(i * 300 - 6, j * 250 - 10, i > 3 ? 330 : 300, 250)))) })
  r('P', Q(-10, 990, 1520, 530), 5)
  const nap = P('250,1130 1130,1096 1470,1440 110,1490'); bold(() => r('S', nap), 3); each(4, k => { const c = [[286, 1158], [1112, 1126], [1400, 1414], [178, 1460]], a = c[k], b = c[(k + 1) % 4], n = k % 2 ? 9 : 24; each(n, i => ink(L([[a[0] + (b[0] - a[0]) * (i + .25) / n, a[1] + (b[1] - a[1]) * (i + .25) / n], [a[0] + (b[0] - a[0]) * (i + .75) / n, a[1] + (b[1] - a[1]) * (i + .75) / n]]), 5)) })
  bold(() => { r('K', E(750, 850, 496, 60)) }, 4)
  const banana = (sx, x, y, a) => at('banana', x, y, [sx, 1], a, () => {
    bold(() => r('Y', T('40,40 -160,-50 -290,-220 -320,-440 -282,-560', [84, 88, 82, 60, 30])), 5)
    r('S', T('80,-6 -112,-104 -232,-250 -262,-440 -250,-520', [44, 50, 46, 34, 16])); ink(O('30,-30 -120,-112 -232,-256 -258,-420'), 4)
    for (const [u, w] of [[-70, -100], [-128, -90], [-168, -190], [-196, -160], [-232, -310], [-262, -330]]) dot(u, w, 5, 7, 40)
    ink(O('-150,14 -290,-110 -350,-270'), 4)
  })
  // a ball of ice cream: round, the sauce runs down over it, and below the scoop has left a ragged skirt
  const round = E(0, 0, 192, 188), ball = (x, y, q, c, draw, sauce) => at('scoop', x, y, q, 0, () => {
    bold(() => { r(c, shp(ea(0, 0, 192, 188, 148, 392), '163,100 90,130 0,138 -90,130 -163,100')); r(c, shp('-184,52 -140,96 -92,88 -44,112 6,98 58,112 104,90 146,96 184,52', bumps('184,52 206,104 140,138 70,154 -20,158 -100,150 -166,130 -206,100 -184,52', 70, 22, .35, false))) }, 5)
    if (sauce) within(round, () => { r(sauce[0], B(sauce[1])); ink(O(sauce[1]), 6) })
    draw()
  })
  bold(() => at('roll', 1000, 640, 1.06, 8, () => { r('O', RR(-38, -330, 76, 420, 20)); r('S', E(0, -326, 38, 17)); each(4, i => ink(O([[-38, -220 + i * 66], [0, -240 + i * 66], [38, -270 + i * 66]]), 5)) }), 4)
  bold(() => at('fan', 598, 480, 1, -18, () => { const wafer = shp('0,130 -112,-190', ea(0, -190, 112, 66, 180, 360), '112,-190 0,130'); r('Y', wafer); within(wafer, () => { for (const t of ['-56,-270 0,130', '0,-270 0,130', '56,-270 0,130', '-108,-164 -50,-186 0,-192 50,-186 108,-164']) ink(O(t), 5) }); ink(wafer, 6) }), 4)
  banana(1, 556, 906, 0); banana(-1, 944, 912, -7)
  ball(574, 836, 1, 'S', () => ink(O('-128,-74 -100,-114 -64,-140'), 5), ['R', '-240,-260 240,-260 240,-20! 170,-16 140,30 112,-8 84,-14 62,46 32,48 14,-6 -14,-10 -34,30 -66,28 -82,-20 -108,-20 -124,36 -152,34 -170,-14 -240,-20!'])
  bold(() => berry(488, 652, 74, -24), 4)
  ball(930, 840, 1, 'G', () => { for (const [u, w, t] of [[-10, -92, -20], [84, -124, 70], [126, -40, 14], [-70, -10, 50], [40, -24, 40]]) at('candy', u, w, 1, t, () => r('Y', RR(-22, -22, 44, 44, 9), 5)) })
  ball(752, 616, 1, 'P', () => { ink(O('-132,-60 -106,-102 -72,-128'), 5); for (const [u, w, t] of [[-54, -52, 20], [28, -74, -30], [112, -66, 104], [68, -22, 165], [-106, -12, -50]]) at('nut', u, w, 1, t, () => r('S', B('-30,4 -8,-20 34,-2! -4,22'), 5)) },
    ['B', '-240,-260 240,-260 240,-10! 180,0 160,44 132,44 114,-2 86,0 72,66 38,70 22,6 -8,4 -24,48 -56,48 -74,0 -104,4 -118,52 -148,48 -170,-4 -240,-10!'])
  at('cream', 752, 430, 1, 0, () => { bold(() => { r('S', bumps('-118,30 -96,-12 0,-26 96,-12 118,30 60,52 0,58 -60,52', 62, 16, .15)); r('S', bumps('-78,-24 -58,-60 0,-70 58,-60 78,-24 0,-4', 52, 14, .15)); r('S', B('-46,-66 -40,-104 -8,-118 14,-154! 38,-120 48,-86 34,-58 -20,-54')) }, 4); for (const t of ['-70,34 -56,4 -30,-14', '-6,40 4,8 26,-12', '54,34 62,6 74,-6', '-30,-26 -14,-48 6,-60']) ink(O(t), 4) })
  bold(() => cherry(752, 266, 52, '4,-90 20,-150 70,-190'), 4)
  bold(() => {
    r('K', vessel(750, '96,1206 66,1240 84,1290 204,1350', .2))
    r('K', shp(ea(750, 890, 478, 64, 180, 0), '1228,890 1190,1060 1060,1170 850,1222', '850,1222 650,1222', '650,1222 440,1170 310,1060 272,890'))
    r('P', shp([[248, 900], [236, 876], [244, 856], ...ea(750, 850, 494, 64, 168, 12), [1256, 856], [1264, 876], [1252, 900]], bumps(ea(750, 900, 502, 64, 0, 180), 124, 30, 0, false)))
  }, 5)
  { const e = bumps(ea(750, 900, 502, 64, 0, 180), 124, 30, 0, false).filter(p => p.corner).slice(1, -1); for (const [x, y] of e) ink(O([[x, y], [750 + (x - 750) * .93, y + 80], [750 + (x - 750) * .6, y + 176], [750 + (x - 750) * .24, 1226]]), 5) }
  ink(arcs(750, 1348, 160, 22, 110, 170), 4)
  bold(() => { cherry(262, 1350, 60, '10,-90 60,-150 120,-180'); cherry(398, 1376, 58, '-20,-100 -50,-180 -110,-231') }, 3)
  at('spoon', 1150, 1340, .82, 11, () => { bold(() => { r('E', T('-50,0 80,-8 250,-10', [11, 11, 20])); r('E', E(-120, 6, 96, 42)) }, 3); ink(arcs(-120, 6, 66, 24, 190, 280), 4) })
}),
scene('pizza', 'Pizza Night', () => {
  const X = 716, Y = 730, S0 = 14, D = 60
  pen(5, () => each(5, i => { r(i % 2 ? 'S' : 'E', Q(-10, i * 310 - 20, 1520, 310)) })); for (const [x, y] of [[90, 70], [1290, 1372]]) ink(O([[x, y], [x + 80, y - 10], [x + 170, y + 4]]), 4)
  bold(() => r('B', B([...ea(X, Y, 676, 676, -30, 296, 26).map((p, i, l) => i && i < l.length - 1 ? p : Object.assign(p, { corner: true })), Object.assign([1160, -30], { corner: true }), Object.assign([1410, -30], { corner: true })])), 4)
  ink(O('1100,140 1186,56 1230,-20'), 4); ink(O('1230,230 1290,110 1330,-20'), 4); for (const q of [644, 660]) ink(arcs(X, Y, q, q, 96, 166), 4)
  const edge = (q0, a, b, n, h) => Array.from({ length: n * 2 + 1 }, (_, i) => pol(0, 0, q0 + (i % 2 ? h : -h * .3) * rnd(.6, 1.2), a + (b - a) * i / (n * 2)))
  const topping = (kind, x, y, k, t) => at('tp', x, y, k, t, () => {
    if (kind === 'p') { r('R', lump(0, 0, 74, 72, 12, .02)); ink(arcs(0, 0, 58, 56, 190, 330), 4); for (const [u, w] of [[-24, 20], [22, 26], [14, -18], [-22, -20]]) dot(u, w, 8, 6, 30) }
    if (kind === 'm') { r('S', B('-66,8! -78,-36 -42,-72 0,-80 42,-72 78,-36 66,8! 40,16 22,0! 18,34 28,64 0,74 -28,64 -18,34 -22,0! -40,16')); ink(O('-52,-10 -28,-36 0,-42 28,-36 52,-10'), 4); ink(L('0,-6 0,50'), 4) }
    if (kind === 'h') { r('S', B('-70,10! -60,-46 -10,-70 44,-56 74,-6! 40,16 8,10! 14,44 -4,66 -30,56 -26,14! -48,20')); ink(O('-44,-10 -10,-38 40,-20'), 4) }
    if (kind === 'o') { r('L', [...E(0, 0, 70, 66), ...F(E(0, 0, 36, 33))]) }
    if (kind === 'b') { foil(-46, 22, 118, -42, 'G', .74); foil(-50, 20, 118, 26, 'G', .74) }
    if (kind === 'c') { foil(-20, 30, 100, -128, 'G', .76); foil(-34, 30, 134, -20, 'G', .7) }
    if (kind === 'd') { foil(-60, -8, 132, 14, 'G', .7); foil(4, 6, 104, 96, 'G', .76) }
    if (kind === 'g') { r('G', T('-62,22 -40,-24 8,-36 50,-16 66,30', [14, 18, 19, 18, 14])); ink(O('-34,-32 6,-43 36,-34'), 4) }
  })
  // a cut edge at the angle t, from the tip outwards: here and there the melted cheese runs over it (radius, half width, how far)
  const cutEdge = (t, side, runs) => { const on = (q, d) => { const [x, y] = pol(0, 0, q, t), [u, v] = pol(0, 0, d * side, t + 90); return [x + u, y + v] }, out = [[0, 0]]
    for (const [q, w, d] of runs.sort((a, b) => a[0] - b[0])) out.push(on(q - w, 0), on(q - w * .62, d * .36), on(q - w * .2, d * .84), on(q + w * .16, d), on(q + w * .46, d * .8), on(q + w * .7, d * .34), on(q + w, 0))
    return out.map((p, i) => i % 7 < 2 ? Object.assign(p, { corner: true }) : p) }
  const pie = (a, b, n, list, runs) => {
    const rim = edge(598, a, b, n, 16), from = cutEdge(a, -1, runs[0]), to = cutEdge(b, 1, runs[1]).reverse(), wedge = shp([...from, rim[0]], rim, [rim.at(-1), ...to])
    bold(() => r('O', wedge), 5)
    within(wedge, () => {
      const inn = edge(512, a, b, n, 16); r('Y', shp([...from, inn[0]], inn, [inn.at(-1), ...to]))
      for (const [kind, q, t, z = 0, k = 1] of list) topping(kind, ...pol(0, 0, q, t), k, z)
    })
    for (let t = a + 7; t < b - 4; t += 13.5) { const [x, y] = pol(0, 0, 554, t); ink(arcs(x, y, 24, 15, t + 30, t + 190), 4) }
  }
  at('pie', X, Y, 1, 0, () => {
    pie(S0 + D, S0 + 360, 23, [
      ['p', 424, 92, 0, 1.12], ['m', 396, 111, 200, 1.05], ['o', 226, 97, 20, .96],
      ['p', 330, 134, 0, 1.08], ['p', 432, 172, 30, .9], ['m', 412, 154, 80, .96], ['d', 176, 160, 150, .84],
      ['o', 292, 194, 0, 1.14], ['p', 384, 220, 60, 1.16], ['b', 424, 209, 290, .96], ['m', 416, 240, 355, .96], ['p', 196, 232, 0, .78],
      ['p', 424, 258, 0, 1], ['o', 412, 277, 0, 1.1], ['p', 300, 281, 90, .86], ['d', 424, 299, 290, .9],
      ['p', 262, 314, 20, .98], ['m', 388, 332, 20, .96], ['p', 426, 352, 0, 1.1], ['g', 250, 352, 200, .92], ['c', 408, 6, 190, .84]], [[[330, 92, 42], [464, 34, 18]], [[390, 84, 40], [240, 54, 24]]])
    each(4, i => ink(L([[0, 0], pol(0, 0, 604, S0 + D * (i + 2))]), 7))
    const [dx, dy] = pol(0, 0, 200, S0 + D / 2)
    at('slice', dx, dy, 1, 0, () => pie(S0, S0 + D, 4, [['o', 180, 44, 0, .9], ['p', 334, 28, 0, .92], ['p', 424, 52, 30, 1.14], ['m', 316, 52, 40, .95], ['b', 424, 24, 70, .84]], [[[150, 56, 22], [292, 70, 34]], [[440, 76, 36], [300, 50, 18]]]))
  })
  bold(() => { foil(150, 1330, 200, -64, 'G', .6); foil(150, 1340, 210, -8, 'G', .6) }, 3)
  bold(() => { for (const [x, y] of [[60, 1400], [190, 1430]]) { r('R', E(x, y, 86, 82)); } }, 4); for (const [x, y] of [[60, 1400], [190, 1430]]) { ink(arcs(x, y, 60, 58, 190, 260), 5); at('calyx', x + 6, y - 46, [1, .72], 8, () => { r('G', STAR(0, 0, 72, 5, .52), 5); ink(O('0,0 6,-26 18,-46'), 9) }) }
}),
scene('sushi', 'Sushi Board', () => {
  bg('K'); pen(4, () => { each(12, () => r('M', Q(-900, 0, 9, 9))) // (out of sight; they keep the count)
    // the waves: three rings each, the rows in turn blue and sand
    at('wave', 0, 0, 1, 0, () => each(5, j => each(5, i => { const x = (i + (j % 2 ? .5 : 0)) * 375, y = -88 + j * 112; if (x < 1690) for (const [q, c] of [[1, 'KS'], [.68, 'MP'], [.36, 'KS']]) r(c[j % 2], E(x, y, 187.5 * q, 170 * q)) }))) })
  r('S', Q(-10, 340, 1520, 1180), 5); at('plank', 0, 0, 1, 0, () => { r('Y', Q(-10, 600, 1520, 920), 5); r('S', Q(-10, 930, 1520, 590), 5); r('Y', Q(-10, 1292, 1520, 226), 5) })
  for (const t of ['30,410 80,402 140,408', '1380,520 1430,512 1476,518', '26,700 50,694 84,698', '1424,760 1452,754 1480,758', '20,1484 200,1476 420,1484', '560,1478 700,1486 900,1480', '560,1238 720,1232 880,1240']) ink(O(t), 4)
  bold(() => { r('O', P('190,1176 380,1176 364,1226 208,1226')); r('O', P('1120,1176 1310,1176 1292,1226 1136,1226')); r('O', P('50,1110 1450,1110 1444,1184 56,1184')); r('B', P('190,430 1310,430 1450,1110 50,1110')) }, 5)
  for (const t of ['700,466 780,458 860,464', '90,1066 300,1058 520,1070', '900,1076 1140,1066 1400,1074', '130,820 180,814 230,822', '760,1130 1000,1140 1240,1132', '120,1154 300,1146 480,1156']) ink(O(t), 4)
  const grains = l => { for (const [u, w, t] of l) ink(L([pol(u, w, 9, t), pol(u, w, 9, t + 180)]), 6) }
  // standing rolls, and one tipped over to show its face
  const maki = (x, y, k, v) => at('maki', x, y, k, 0, () => { bold(() => { r('G', shp(ea(0, 0, 118, 72, 180, 360), ea(0, 86, 116, 70, 0, 180))) }, 4); at('nori', 0, 0, 1, 0, () => r('G', E(0, 0, 118, 72))); r('S', E(0, 0, 86, 46))
    if (v) { r('O', B('-46,-6 -30,-26 6,-29 20,-12 8,8 -26,11')); r('M', B('28,-12 50,-7 52,13 30,20 12,11')) } else { r('R', B('-46,-5 -28,-24 28,-24 46,-5 36,18 0,25 -36,18')); ink(O('-26,0 0,-10 26,0'), 4) }
    grains([[-67, 2, 60], [67, -10, 110], [-48, 27, 140], [58, 24, 40], [0, 36, 0], [38, -32, 20], [-46, -29, 160]]) })
  maki(336, 556, 1.24, 0); maki(612, 552, 1.24, 1)
  at('tipped', 480, 716, 1.2, 0, () => { bold(() => { r('G', shp('-40,-102 70,-94', ea(70, 4, 50, 98, -90, 90), '70,102 -40,114', '-40,114 -40,-102')); r('G', E(-40, 6, 104, 108)) }, 4); r('S', E(-40, 6, 72, 76)); r('Y', B('-78,-14 -52,-40 -16,-34 -8,-8 -30,14 -66,12')); r('G', B('-26,18 4,8 16,30 0,54 -28,48')); grains([[-94, 26, 100], [-84, -36, 50], [-10, -52, 20], [18, 0, 90], [-62, 60, 30], [-42, -56, 170]]) })
  // salmon roe heaped in a nori boat: the front wall stands before the eggs
  at('gunkan', 1136, 586, 1.16, 0, () => {
    const wall = shp(ea(0, 0, 156, 54, 180, 0), ea(0, 104, 150, 54, 0, 180)), open = E(0, 0, 156, 54)
    bold(() => { without(shp(ea(0, 0, 156, 54, 180, 0), '156,0 156,400 -156,400 -156,0'), () => { r('S', open); for (const [u, w] of [[92, -34], [-58, -58], [-4, -74], [52, -64], [-28, -38], [34, -36], [-114, -4], [114, -4], [-68, 0], [-8, 4], [56, 2], [-34, 34], [26, 36], [-90, 30], [86, 30]]) { r('O', E(u, w, 36)); ink(arcs(u, w, 21, 21, 195, 265), 4) } })
    r('G', wall) }, 4); ink(O('-120,84 -60,104 10,108'), 4); ink(O('60,136 100,126 130,108'), 4)
  })
  // nigiri: a rice block with a slice draped over it
  const rice = () => { r('S', B('-172,4! -184,60 -176,104 -150,128 0,138 150,128 176,104 184,60 172,4!')); grains([[-140, 78, 30], [-112, 110, 170], [-66, 84, 80], [-20, 112, 10], [34, 84, 140], [78, 114, 20], [120, 82, 60], [150, 108, 120]]) }
  const nig = (x, y, k, a, v) => at('nig', x, y, k, a, () => {
    if (v === 'ebi') bold(() => { r('R', B('168,-14! 196,-70 256,-116 292,-104! 290,-60 246,-22!')); r('R', B('176,-10! 226,-22 276,-24 288,2! 262,30 200,26!')); ink(O('196,-34 230,-64 266,-88'), 4); ink(O('200,2 230,-1 262,-4'), 4) }, 4)
    bold(rice, 4)
    if (v === 'egg') { bold(() => { r('Y', P('-190,-8 -146,-74 156,-74 196,-8')); r('Y', P('-190,-8 196,-8 194,40 -188,40')); r('G', P('-46,-74 44,-74 52,-8 52,136 -52,136 -52,-8')) }, 4); ink(L('-52,-8 52,-8'), 5); ink(O('-20,30 -18,70 -22,108'), 4); return }
    const top = B('-214,52! -210,2 -166,-54 -80,-84 20,-88 120,-74 186,-34 212,14 210,54! 140,34 60,26 -20,24 -110,32')
    bold(() => r(v === 'ebi' ? 'P' : 'O', top), 4)
    within(top, () => { if (v === 'ebi') { each(5, i => ink(O([[-146 + i * 60, -100], [-120 + i * 60, -40], [-142 + i * 60, 50]]), 5)); ink(O('-214,18 -120,-26 0,-38 110,-24 214,26'), 5) } else { each(4, i => r('S', T(`${-120 + i * 94},-120 ${-96 + i * 94},-50 ${-134 + i * 94},0 ${-150 + i * 94},80`, [19, 20, 20, 18], 0, 1, false))); 0 } }); ink(top, 5)
  })
  // a soft mound of wasabi and a fan of pickled ginger
  at('ginger', 830, 764, 1, 0, () => {
    const s = (a, l) => at('slice', 0, 0, l / 200, a, () => { r('P', B('-20,10 -52,-50 -64,-120 -52,-172 -14,-200 34,-190 62,-150 58,-84 44,-30 16,14')); if (a > -60) ink(O('-6,-20 -24,-84 -18,-160'), 4); if (!a) ink(O('14,-60 26,-104 20,-150'), 4) })
    bold(() => { s(31, 156); s(-68, 166); s(-34, 190); s(0, 200) }, 3)
  })
  at('wasabi', 776, 752, 1.12, 0, () => {
    bold(() => r('M', B('-78,34 -72,-2 -44,-34 -22,-60 6,-70 32,-54 46,-28 74,0 80,36 50,54 0,60 -52,54')), 4)
    ink(O('-52,8 -26,24 14,24 50,6'), 5); ink(O('-30,-24 -8,-12 18,-14 36,-28'), 5)
  })
  nig(1156, 904, 1.09, -4, 'egg'); nig(350, 912, 1.09, -4, 'salmon'); nig(744, 944, 1.09, -4, 'ebi')
  // soy sauce and chopsticks on their rest
  at('a', 0, -10, 1, 0, () => { bold(() => { r('U', shp(ea(1210, 1336, 222, 60, 180, 360), [[1432, 1336], [1422, 1384], [1380, 1432], ...ea(1210, 1436, 136, 36, 30, 150), [1040, 1432], [998, 1384], [988, 1336]])) }, 4)
    each(5, i => { const a = 132 - i * 21, [x, y] = ea(1210, 1376, 184, 58, a, a)[0], k = .55 + .45 * Math.sin(a * Math.PI / 180); r('S', E(x, y, 18 * k, 16, (i - 2) * -8)) })
    r('U', E(1210, 1336, 222, 60)); r('B', E(1210, 1340, 188, 44)); ink(arcs(1210, 1342, 146, 28, 195, 260), 4); ink(arcs(1210, 1342, 146, 28, 20, 60), 4) })
  bold(() => { r('K', shp(sea(800, 1392, 76, 36, 180, 0, .6), '876,1392 870,1432', sea(800, 1432, 70, 34, 0, 180, .6), '730,1432 724,1392')); r('M', shp(sea(800, 1296, 70, 34, 180, 360, .6), '870,1296 876,1392', sea(800, 1392, 76, 36, 0, 180, .6), '724,1392 730,1296')) }, 4)
  bold(() => { r('R', P('46,1330 52,1372 926,1342 924,1324')); r('R', P('40,1408 48,1452 930,1406 928,1386')) }, 3); for (const t of ['120,1328 125,1369', '160,1326 165,1367', '116,1405 122,1448', '156,1403 162,1446']) ink(L(t), 5)
}),
scene('pancakes', 'Stack of Pancakes', () => {
  pen(4, () => { r('K', Q(-10, -10, 1520, 1060)); r('Y', E(960, 170, 92)); cloud(1094, 262, .7, 'S'); cloud(560, 170, .6, 'S', 2); land('M', '300,640 480,520 700,600 900,500 1210,610', 900); land('G', '300,760 520,690 800,750 1010,690 1210,740', 900)
    r('B', Q(470, 520, 34, 190)); r('G', bumps('400,560 380,440 430,350 520,330 600,390 610,500 560,570 480,590', 76, 24)); each(2, i => ink(O([[1000 + i * 90, 640 - i * 30], [1030 + i * 90, 624 - i * 30], [1060 + i * 90, 642 - i * 30]]), 4)) })
  pen(5, () => { r('S', Q(270, -10, 40, 900)); r('S', Q(1190, -10, 40, 900)); r('S', Q(730, -10, 40, 900)); r('S', Q(290, 350, 920, 36)); r('S', Q(-10, 860, 1520, 60)); r('Y', Q(-10, 920, 1520, 200)); at('side', 0, 0, 1, 0, () => { r('Y', Q(-10, -10, 280, 870)); r('Y', Q(1230, -10, 280, 870)) }) })
  const drape = s => at('drape', s > 0 ? -10 : 1510, -10, [s, 1], 0, () => { const o = B('-20,-10! 330,-10! 340,240 250,470 120,620! 150,760 170,1130! -20,1130!'); bold(() => r('R', o), 2); within(o, () => { r('S', B('60,-20! 140,-20! 130,300 90,620! 20,620! 60,300')); r('S', B('220,-20! 290,-20! 270,240 110,620! 90,620! 200,300')); r('S', B('50,650! 90,650! 110,1140! 50,1140!')) }); bold(() => r('U', B('-20,596! 124,600! 134,650! -20,660!')), 2) })
  drape(1); drape(-1)
  r('M', Q(-10, 1090, 1520, 430), 5)
  at('jug', 1194, 1130, 1.02, 0, () => { bold(() => {
    r('K', T('70,-262 130,-280 188,-272 226,-236 236,-186 218,-138 176,-104 110,-88', [22, 22, 23, 23, 23, 23, 22, 22]))
    at('jugfoot', 0, 0, 1, 0, () => r('K', shp('-82,-34 -88,8', ea(0, 8, 88, 22, 180, 0), '88,8 82,-34')))
    r('K', shp('-160,-352 -122,-300 -104,-240 -136,-150 -138,-90 -118,-52 -88,-34', ea(0, -34, 88, 22, 180, 0), '88,-34 118,-52 138,-90 136,-150 104,-240 108,-336', ea(0, -340, 108, 30, 0, -140), '-83,-359 -160,-352'))
  }, 4); ink(arcs(0, -340, 108, 30, 0, 170), 5); r('U', shp(ea(0, -196, 122, 30, 180, 0), '122,-196 139,-130 138,-90', ea(0, -90, 138, 34, 0, 180), '-138,-90 -139,-130 -122,-196')); for (const [x, y] of [[-2, -112], [88, -122]]) at('jugflower', x, y, 1, 0, () => { r('Y', bumps('0,-28 27,-9 16,23 -16,23 -27,-9', 34, 15, 0), 5); dot(0, 0, 7) }) })
  bold(() => { r('R', cyl(700, 1262, 676, 176, 1290, 650, 176)); r('S', E(700, 1262, 676, 176)) }, 5); ink(E(700, 1254, 560, 132), 4)
  each(17, i => { const a = 172 - i * 10.2, [x, y] = ea(700, 1260, 620, 156, a, a)[0]; dot(x, y, 11, 7) })
  // eight pancakes from the bottom up
  const dx = [6, -20, 16, -8, 22, -16, 10, -4], W = [440, 424, 436, 430, 420, 434, 424, 430]
  each(8, i => { const x = 700 + dx[i], y = 1200 - i * 72, w = W[i], h = 66, o = B([...ea(x, y, w, 104, 188, 352), [x + w + 8, y + h * .36], ...ea(x, y + h * .72, w - 2, 106, 12, 168), [x - w - 8, y + h * .36]]); bold(() => r('O', o), 3)
    within(o, () => r('Y', shp(ea(x, y + 15, w + 30, 106, 180, 0), ea(x, y + 48, w + 30, 106, 0, 180)))); ink(o, 6) })
  const T0 = 696
  bold(() => r('B', B('334,720 404,668 560,642 760,638 940,656 1044,694 1072,750 1056,812 1030,816 1014,762 984,766 968,820 958,900 944,960 914,960 900,900 890,824 850,806 812,816 796,866 772,886 748,864 736,814 640,816 600,816 586,870 574,1000 556,1050 526,1050 512,1000 500,860 478,796 446,786 430,824 408,846 386,824 376,768 342,744')), 2)
  ink(O('546,900 542,960 540,1010'), 5); ink(O('928,850 930,890 930,920'), 5); 
  bold(() => { r('S', P('566,664 716,612 856,658 860,716 700,770 562,720')); r('Y', P('566,664 716,612 856,658 702,704')) }, 3); r('S', P('702,704 856,658 860,716 700,770')); ink(L('702,704 700,770'), 6)
  bold(() => { berry(462, 640, 92, -32); foil(900, 676, 180, -136, 'G', .56, true); foil(910, 680, 180, -62, 'G', .56, true); blue(936, 744, 48, 10); blue(1012, 722, 46, -20); blue(958, 664, 48, 30) }, 2)
  bold(() => { foil(1396, 1380, 160, -58, 'G', .56, true); blue(1322, 1436, 48, 10); blue(1420, 1430, 48, -20); blue(1376, 1352, 46, 30) }, 2)
}),
scene('croissantcoffee', 'Croissants and Coffee', () => {
  // a cafe window on a street
  pen(4, () => { r('K', Q(-10, -10, 1520, 900)); r('S', E(1270, 180, 70))
    const h = (x, w, t, c, roof, n, pos) => { r(c, Q(x, t, w, 900 - t)); r(roof, P([[x - 14, t], [x + w * .16, t - 90], [x + w * .84, t - 90], [x + w + 14, t]])); each(2, j => each(n, i => { const a = pos ? pos[i] : x + (i + .5) * w / n - 24, b = t + 44 + j * 170; r('S', ARCH2(a, b, 48, 100)); })) }
    h(104, 246, 330, 'Y', 'E', 1); h(350, 260, 250, 'M', 'R', 2); h(610, 140, 370, 'Y', 'E', 2, [642, 726]); h(772, 118, 330, 'M', 'R', 1); h(1140, 250, 390, 'Y', 'E', 2) })
  function ARCH2(x, y, w, h) { return shp([[x, y + h], [x, y + 22]], ea(x + w / 2, y + 22, w / 2, 22, 180, 360), [[x + w, y + 22], [x + w, y + h]], [[x + w, y + h], [x, y + h]]) }
  pen(5, () => { r('B', Q(-10, -10, 120, 900)); r('B', Q(1390, -10, 120, 900)); r('B', Q(728, -10, 44, 900)); r('B', Q(-10, 640, 1520, 60)) })
  pen(5, () => each(8, i => r(i % 2 ? 'S' : 'R', shp([[i * 190 - 10, -10], [i * 190 + 180, -10]], [[i * 190 + 180, -10], [i * 190 + 180, 70]], ea(i * 190 + 85, 70, 95, 56, 0, 180), [[i * 190 - 10, 70], [i * 190 - 10, -10]]))))
  r('E', Q(-10, 700, 1520, 820), 5)
  // folded napkin with a knife
  { const c = shp('-20,1110 400,1080 1000,1090 1520,1060', '1520,1060 1520,1426', '1520,1426 1240,1470 900,1440 560,1476 240,1446 -20,1478', '-20,1478 -20,1110'); bold(() => r('M', c), 4); for (const t of ['60,1150 40,1240 70,1330 56,1420', '1390,1110 1366,1180 1384,1240', '900,1390 940,1300 1010,1240']) if (!t.startsWith('900')) ink(O(t), 4) }
  // cup and saucer
  const X = 1010, Y = 610
  bold(() => { r('M', cyl(X, 900, 400, 104, 926, 380, 104)); r('M', E(X, 900, 400, 104)) }, 5); r('P', E(X, 892, 290, 66))
  each(13, i => { const a = 170 - i * 13.3, [x, y] = ea(X, 902, 346, 86, a, a)[0]; dot(x, y, 11, 7) })
  bold(() => { r('K', T('1230,672 1340,640 1400,700 1350,790 1190,820', [20, 24, 26, 24, 20])) }, 5)
  const cup = shp(ea(X, Y, 268, 74, 180, 360), '1278,610 1272,700 1220,810 1130,884', ea(X, 884, 120, 26, 0, 180), '890,884 800,810 748,700 742,610')
  bold(() => r('K', cup), 6)
  within(cup, () => { const w = ea(X, 692, 272, 78, 0, 180), v = ea(X, 786, 250, 72, 180, 0); r('M', shp(w, [w.at(-1), v[0]], v, [v.at(-1), w[0]])) }); ink(cup, 6)
  each(5, i => { const a = 138 - i * 24, [x, y] = ea(X, 740, 250, 74, a, a)[0]; at('gem', x, y, 1, 0, () => r('R', P('0,-27 27,0 0,27 -27,0'), 5)) })
  r('S', E(X, Y, 268, 74)); r('B', E(X, Y + 4, 238, 60))
  r('S', B(`${X},${Y + 52}! ${X - 90},${Y + 34} ${X - 136},${Y + 4} ${X - 110},${Y - 24} ${X - 50},${Y - 32} ${X},${Y - 14}! ${X + 50},${Y - 32} ${X + 110},${Y - 24} ${X + 136},${Y + 4} ${X + 90},${Y + 34}`)); ink(B(`${X},${Y + 32}! ${X - 54},${Y + 18} ${X - 76},${Y + 2} ${X - 60},${Y - 12} ${X - 28},${Y - 14} ${X},${Y - 2}! ${X + 28},${Y - 14} ${X + 60},${Y - 12} ${X + 76},${Y + 2} ${X + 54},${Y + 18}`), 5)
  each(3, i => ink(O([[960, 506], [938, 452], [976, 396], [950, 340]].map(([x, y], n) => [x + i * 54, y + [0, -36, 4][i]])), 6))
  // jam
  at('jam', 300, 890, 1, 0, () => { bold(() => { r('K', shp(ea(0, -210, 142, 34, 180, 360), '142,-210 160,-170 160,-40', sea(0, -40, 160, 62, 0, 180), '-160,-40 -160,-170 -142,-210')); r('R', shp(ea(0, -150, 146, 32, 180, 0), '146,-150 146,-44', sea(0, -44, 146, 48, 0, 180), '-146,-44 -146,-150')) }, 5); r('R', E(0, -150, 146, 32)); ink(arcs(0, -210, 142, 34, 0, 180), 6); bold(() => r('E', T('20,-150 70,-270 130,-400', [12, 12, 26])), 3); const l = shp(ea(0, -104, 104, 10, 180, 0), '104,-104 104,-16', ea(0, -16, 104, 12, 0, 180), '-104,-16 -104,-104'); bold(() => r('S', l), 2); at('berry', 0, -44, .24, 0, () => { r('R', B('0,-86 62,-92 98,-40 78,40 34,104 0,124 -34,104 -78,40 -98,-40 -62,-92'), 5); ink(STAR(0, -84, 66, 5, .5), 3, true) }) })
  // plate with two croissants
  bold(() => { r('S', cyl(620, 1210, 560, 200, 1240, 530, 196)); r('S', E(620, 1210, 560, 200)) }, 5); ink(E(620, 1204, 440, 146), 4)
  const cr = (x, y, k, a) => at('croissant', x, y, k, a, () => {
    const spine = [[-300, 130], [-330, 30], [-236, -80], [-92, -132], [92, -132], [236, -80], [330, 30], [300, 130]], w = t => { const u = 1 - Math.abs(t * 2 - 1); return 18 + 112 * Math.sin(Math.min(1, u * 1.04) * Math.PI / 2) ** 1.15 }
    const edge = (t, s, g) => { const { p, t: d } = along(spine, Math.max(0, Math.min(1, t))); return [p[0] - d[1] * s * g, p[1] + d[0] * s * g] }
    const seg = (a, b, wa, wb, mirror) => { const tip = a < .12 ? .12 : .045, m = t => mirror ? 1 - t : t, S = mirror ? -1 : 1, pts = []
      for (const u of [1, .75, .5, .25, 0]) pts.push(edge(m(a + .012 + (b - a) * u), -S, (wa + (wb - wa) * u) * (1 + .05 * Math.sin(u * Math.PI))))
      for (const v of [-.6, 0, .6]) pts.push(edge(m(a - tip * (1 - v * v) - .012 * v), S, v * wa * (a < .12 ? .8 : 1)))
      for (const u of [0, .25, .5, .75, 1]) pts.push(edge(m(a - .012 + (b - a) * u), S, (wa + (wb - wa) * u) * (1 + .05 * Math.sin(u * Math.PI))))
      return pts }
    const cuts = [0, .1, .215, .335, .44]
    bold(() => {
      for (const i of [1, 2, 3]) for (const mir of [false, true]) { const a = cuts[i], b = cuts[i + 1] + .05, wa = w(a) + 9, wb = w(cuts[i + 1]) - 4; r(i % 2 ? 'Y' : 'O', B(seg(a, b, wa, wb, mir)))
        for (const f of [.36, .68]) { const u = a + (cuts[i + 1] - a) * f, m = t => mir ? 1 - t : t; ink(O([-.8, -.4, 0, .4].map(v => edge(m(u - .04 * (1 - v * v)), mir ? -1 : 1, v * w(u) * .98))), 4) } }
      const c0 = [-1, -.5, 0, .5, 1].map(v => edge(.425 - .04 * (1 - v * v), 1, v * (w(.43) + 9))), c1 = [1, .5, 0, -.5, -1].map(v => edge(.575 + .04 * (1 - v * v), 1, v * (w(.43) + 9)))
      r('O', B([...c0, edge(.5, 1, w(.5) + 14), ...c1, edge(.5, -1, w(.5) + 14)]))
    }, 5)
    for (const o of [-.045, 0, .045]) ink(O([-.84, -.4, 0, .4].map(v => edge(.5 + o * (1 + .5 * (1 - v * v)), 1, v * w(.5)))), 4)
  })
  cr(770, 1130, .86, 16); cr(490, 1210, 1, -10)
  at('sugar', 0, -70, 1, 0, () => { bold(() => { r('S', P('1200,1330 1330,1290 1440,1330 1440,1410 1310,1456 1200,1410')); r('S', P('1200,1330 1330,1290 1440,1330 1310,1374')) }, 3); ink(L('1310,1374 1310,1456'), 6); bold(() => { r('S', P('1110,1400 1214,1374 1296,1410 1296,1478 1190,1510 1110,1470')); r('S', P('1110,1400 1214,1374 1296,1410 1190,1440')) }, 3); ink(L('1190,1440 1190,1510'), 6) })
}),
scene('donutbox', 'Box of Donuts', () => {
  // a striped wall, and the boards of the table under the box
  pen(4, () => { [['M', -10], ['O', 430], ['S', 700], ['O', 1050]].forEach(([c, y]) => r(c, Q(-10, y, 1520, 1520 - y))); within(Q(-10, -10, 1520, 440), () => at('wall', 0, 0, 1, 0, () => each(7, i => r('K', Q(54 + i * 214, -20, 107, 460))))) })
  ink(L('-10,430 1510,430'), 7); for (const t of ['30,560 90,550 160,562', '1370,610 1420,602 1470,612', '24,850 60,842 100,852', '1420,930 1450,922 1480,930', '20,1330 40,1322 70,1332', '1424,1400 1450,1392 1480,1402', '300,1474 500,1466 760,1476']) ink(O(t), 4)
  // lid with its label
  const lid = P('214,70 1286,70 1240,500 260,500')
  bold(() => r('P', lid), 6); within(P('250,104 1250,104 1212,470 288,470'), () => each(7, i => r(i % 2 ? 'S' : 'P', P([[250 + i * 142.9, 104], [250 + (i + 1) * 142.9, 104], [288 + (i + 1) * 132, 470], [288 + i * 132, 470]]), 4))); ink(P('250,104 1250,104 1212,470 288,470'), 5)
  at('label', 750, 288, [1, .92], 0, () => { bold(() => r('Y', bumps('-300,0 -250,-110 0,-142 250,-110 300,0 250,110 0,142 -250,110', 74, 18, 0)), 3); ink(B('-272,0 -226,-92 0,-120 226,-92 272,0 226,92 0,120 -226,92'), 4)
    r('O', E(0, 2, 92, 86)); r('R', bumps(ea(0, 0, 70, 66, 0, 330), 42, 9, .1)); r('S', E(0, 2, 24, 22)); for (const t of [20, 80, 140, 200, 260, 320]) ink(L([pol(0, 0, 42, t), pol(0, 0, 54, t + 14)]), 6)
    for (const s of [-1, 1]) { ink(O([[s * 112, 40], [s * 160, 24], [s * 212, -20]]), 6); for (const [u, w, t] of [[134, 34, -80], [160, 22, 50], [184, 4, -100], [204, -12, 30]]) r('G', PET(s * u, w, s > 0 ? t : 180 - t, 0, 58, 34, .45)) } })
  // the open box: floor, paper, walls
  bold(() => { r('B', P('260,500 1240,500 1420,1270 80,1270')) }, 5)
  r('S', shp(bumps('290,520 750,512 1210,520', 116, 20, .2, false), bumps('1210,520 1290,880 1370,1270', 110, 16, .2, false), '1370,1270 130,1270', bumps('130,1270 210,880 290,520', 110, 16, .2, false)))
  for (const t of ['330,560 318,620 300,680', '1170,560 1184,630 1200,690', '560,540 566,570 560,600', '930,540 924,570 932,600']) ink(O(t), 4)
  const RX = 178, RY = 138, H = 40
  const don = (x, y, k, a, dough, ice, deco, hole = true) => at('donut', x, y, k, a, () => {
    bold(() => { r(dough, shp(ea(0, 0, RX, RY, 180, 360), [[RX, 0], [RX + 5, H * .5], [RX, H]], ea(0, H, RX, RY, 0, 180), [[-RX, H], [-RX - 5, H * .5], [-RX, 0]])) }, 4)
    const o = B(Array.from({ length: 22 }, (_, i) => { const t = i * 360 / 22, s = Math.sin(t * Math.PI / 180); if (s < .1) return ea(0, 0, RX, RY, t, t)[0]; return ea(0, 0, RX - 12 + (i % 2 ? 6 : -7), RY - 12 + (i % 2 ? 6 : -7), t, t)[0].map((q, n) => n ? q + (s > .2 ? (i % 2 ? 6 : -4) : 0) : q) }))
    if (ice) { r(ice, o); within(o, deco) ; ink(o, 6) } else deco()
    if (hole) { r('S', E(0, 2, 56, 42)); bore() }
  })
  // the inner wall of a hole, seen above the paper on its ground
  const bore = () => at('bore', 0, 0, 1, 0, () => r('O', shp(ea(0, 2, 56, 42, 180, 360), ea(0, 2, 56, 9, 0, -180))))
  const spr = list => { for (const [q, t] of list) { const [x, y] = ea(0, 0, q, q * .77, t, t)[0]; ink(L([pol(x, y, 11, t * 2.3), pol(x, y, 11, t * 2.3 + 180)]), 10) } }
  don(430, 793, 1, 0, 'O', 'P', () => spr([[80, 10], [130, 32], [88, 62], [136, 84], [96, 118], [138, 140], [90, 170], [134, 196], [84, 226], [134, 250], [92, 284], [136, 306], [84, 336], [140, 350]]))
  don(752, 780, 1, 0, 'O', 'B', () => { each(3, i => r('S', P([[-108 + i * 92, -150], [-62 + i * 92, -150], [-102 + i * 92, 160], [-148 + i * 92, 160]]))) })
  don(1074, 793, 1, 0, 'O', 'K', () => { for (const [x, y, q] of [[-112, -36, 26], [-52, -84, 24], [38, -86, 27], [112, -40, 24], [120, 30, 26], [58, 82, 25], [-24, 86, 26], [-106, 38, 27]]) at('star', x, y, 1, 0, () => r('Y', STAR(0, 0, q * 1.3, 5, .55, q * 20), 5)) })
  don(394, 1100, 1.1, 0, 'O', 'M', () => { for (const [q, t] of [[106, 14], [116, 58], [102, 98], [118, 140], [112, 184], [116, 226], [108, 268], [118, 312]]) { const [x, y] = ea(0, 0, q, q * .77, t, t)[0]; at('nut', x, y, 1, t * 1.7, () => r('B', B('-26,2 -8,-18 24,-6! 6,18'), 5)) } })
  // a cruller: twisted ropes round the hole
  at('cruller', 750, 1096, 1.1, 0, () => { bold(() => { r('Y', shp(ea(0, 0, RX, RY, 180, 360), [[RX, 0], [RX, H]], ea(0, H, RX, RY, 0, 180), [[-RX, H], [-RX, 0]])); each(10, i => { const t = -90 + i * 36, f = (q, u) => ea(0, 4 + q * 6, 48 + 138 * q, 36 + 108 * q, t + u, t + u)[0]; r(i % 2 ? 'Y' : 'O', B([Object.assign(f(0, 0), { corner: true }), f(.34, 12), f(.7, 12), f(1.02, 6), f(1.1, 24), f(1.02, 44), f(.7, 50), f(.34, 46), Object.assign(f(0, 36), { corner: true })])) }) }, 4); each(10, i => { const t = -90 + i * 36, f = (q, u) => ea(0, 4 + q * 6, 48 + 138 * q, 36 + 108 * q, t + u, t + u)[0]; ink(O([f(.24, 26), f(.6, 32), f(.9, 30)]), 4) }); r('S', E(0, 2, 56, 42)); bore() })
  don(1106, 1100, 1.1, 0, 'O', 'Y', () => { r('R', bumps('-70,6 -40,-38 30,-44 72,-6 40,36 -30,40', 60, 10, .2)); ink(O('-34,-8 -4,-24 30,-18'), 5); for (const [x, y] of [[-116, -30], [-100, 50], [-30, -92], [60, -86], [122, -10], [90, 66], [-10, 88]]) dot(x, y, 8, 6) }, false)
  // front wall
  bold(() => r('P', P('80,1270 1420,1270 1386,1440 114,1440')), 6); within(P('80,1270 1420,1270 1386,1440 114,1440'), () => each(7, i => r(i % 2 ? 'S' : 'Y', E(150 + i * 200, 1270, 100, 84)))); ink(L('80,1270 1420,1270'), 7);
}),
scene('cherrypie', 'Lattice Cherry Pie', () => {
  const X = 750, Y = 750
  pen(5, () => each(5, i => r(i % 2 ? 'P' : 'K', Q(i * 300 - 10, -10, 310, 1520))));
  bold(() => r('E', E(X, Y, 690)), 5); r('B', E(X, Y, 660))
  const pie = E(X, Y, 474), sp = 174, w = 70
  r('R', pie)
  bold(() => { r('O', shp(ea(X, Y, 612, 612, 0, 359.9, 40))); }, 4)
  // the inner rim of the crust: the strips end on it, and between the leaves only crust is seen
  at('rim', 0, 0, 1, 0, () => r('B', E(X, Y, 560))); r('P', pie)
  at('fruit', X, Y, 1, 45, () => { const list = []; each(7, j => each(7, i => { const x = (i - 3) * sp, y = (j - 3) * sp; if (Math.hypot(x, y) < 500) list.push([x, y, i + j]) }))
    // in each opening a round cherry lies half under one corner of the lattice, so the filling beside it is one piece
    list.forEach(([x, y, n], k) => { const far = Math.hypot(x, y) > 470, u = x + (far ? Math.sign(x) * -87 : k * 7 % 3 ? 23 : -23), v = y + (far ? Math.sign(y) * -87 : k * 5 % 4 < 2 ? 23 : -23); r('R', E(u, v, far ? 20 : 46)); const h = Math.atan2(y - v, x - u) * 180 / Math.PI; if (!far) ink(arcs(u, v, 27, 27, h - 34, h + 34), 5) }) })
  within(pie, () => at('strips', X, Y, 1, 45, () => {
    each(6, i => r('Y', Q((i - 2.5) * sp - w / 2, -560, w, 1120)))
    each(6, j => each(8, i => { if ((i + j) % 2) r('O', Q((i - 4.5) * sp + w / 2, (j - 2.5) * sp - w / 2, 2 * sp - w, w)) }))
    for (const [x, y] of [[-430, -86], [-86, -430], [258, -86], [86, 258], [-258, 258], [430, 86], [-86, 86], [86, -258], [-258, -258], [258, 258]]) { ink(L([[x - 16, y - 8], [x - 8, y - 2]]), 5); ink(L([[x + 10, y + 8], [x + 18, y + 14]]), 5); ink(L([[x + 12, y - 14], [x + 14, y - 14]]), 6) }
  }))
  bold(() => each(22, i => { const t = i * 360 / 22, [x, y] = pol(X, Y, 590, t), // only as much of midrib and veins as the next leaf leaves free
      one = () => at('leaf', x, y, 1.21, t + 104, () => { r(i % 2 ? 'O' : 'Y', foilEdge(.5)); ink(L('16,0 112,0'), 5); for (const u of [40, 72]) for (const s of [-1, 1]) ink(O([[u, 0], [u + 14, s * 15], [u + 20, s * 27]]), 4) })
    // each leaf lies on the one before it, and the last one slips under the first
    i < 21 ? one() : without(moved(foilEdge(.5), ...pol(X, Y, 590, 0), 1.21, 104), one) }), 4)
  bold(() => { foil(92, 1192, 170, 168, 'M', .56); foil(92, 1192, 172, -106, 'G'); cherry(108, 1396, 90, '-2,-130 -10,-180 -18,-227'); cherry(276, 1412, 88, '-30,-120 -110,-190 -209,-250') }, 3)
  bold(() => { foil(1380, 76, 230, -8, 'M'); foil(1378, 78, 220, 166, 'G'); cherry(1392, 160, 88, '-10,-90 -22,-130 -20,-240') }, 3)
  bold(() => { foil(164, 50, 230, 9, 'G'); foil(164, 40, 220, 170, 'M'); cherry(128, 150, 92, '10,-90 40,-130 50,-240') }, 3)
  bold(() => { at('tilt', 1254, 1340, 1, 60, () => cherry(0, 0, 92, '4,-80')); cherry(1366, 1268, 90, '6,-130 58,-222') }, 3); ink(L('1406,1072 1434,1060'), 14)
}),
scene('jamjars', 'Summer Preserves', () => {
  pen(4, () => { bg('K'); r('Y', E(560, 620, 150)); land('G', '-10,700 200,600 460,690 700,610 1000,690 1300,600 1510,660'); land('Y', '-10,860 260,790 640,850 980,780 1510,850') })
  pen(5, () => { r('B', T('1520,60 1290,150 1060,170 860,260', [30, 22, 16, 8])); without(T('1520,60 1290,150 1060,170 860,260', [30, 22, 16, 8]), () => r('B', T('1320,140 1262,100 1230,30', [18, 17, 16])))
    // the peaches hang on short stalks, and leaves grow where the stalks begin
    ink(O('1298,170 1300,206 1290,250'), 11); ink(O('1012,198 1012,244 1000,290'), 11)
    for (const [x, y, l, a] of [[1392, 124, 160, 72], [1350, 124, 130, -60], [1246, 90, 140, 170], [1130, 166, 150, -120], [1040, 180, 160, -80], [1006, 206, 160, 152], [870, 256, 150, 165], [880, 250, 140, -110], [1010, 206, 160, 26], [1294, 176, 150, 146]]) foil(x, y, l, a, 'G', .5)
    for (const [x, y] of [[1290, 306], [1000, 346]]) { r('O', B([[0, -62], [44, -72], [74, -30], [66, 26], [28, 66], [-28, 66], [-66, 26], [-74, -30], [-44, -72]].map(([u, w]) => [x + u, y + w]))); ink(O([[x, y - 60], [x - 14, y - 6], [x - 4, y + 44]]), 4) } })
  pen(6, () => { r('S', Q(-10, -10, 1520, 70)); r('S', Q(724, -10, 52, 1100)); r('S', Q(-10, -10, 60, 1100)); r('S', Q(1450, -10, 60, 1100)) })
  r('B', Q(-10, 1060, 1520, 70)); r('S', Q(-10, 1130, 1520, 390));
  // `lev`: how far the jam stands below the top; the glass goes on in one piece above it
  const jar = (x, y, w, h, c, fill, cap, cap2, pat, label, lev = 246) => at('jar', x, y, 1, 0, () => {
    const wallR = [[w * .41, -h + 76], [w * .5, -h + 134], [w * .52, -h + 200], [w * .52, -70]], flip = p => p.map(([a, b]) => [-a, b]).reverse()
    const o = shp(ea(0, -h + 40, w * .4, w * .064, 180, 360), [[w * .4, -h + 40], [w * .41, -h + 76]], wallR, sea(0, -70, w * .52, 76, 0, 180), flip(wallR), [[-w * .41, -h + 76], [-w * .4, -h + 40]])
    const inn = shp(ea(0, -h + lev, w * .45, w * .07, 180, 0), [[w * .45, -h + lev], [w * .45, -78]], sea(0, -78, w * .45, 52, 0, 180), [[-w * .45, -78], [-w * .45, -h + lev]])
    bold(() => { r('M', o); r(c, inn); within(inn, fill); ink(inn, 6); r(c, E(0, -h + lev, w * .45, w * .07)) }, 5)
    if (label) label()
    const skirt = shp([[-w * .43, -h + 50], [-w * .52, -h + 96], [-w * .6, -h + 124]], ...Array.from({ length: 6 }, (_, i) => { const u = i => (-.6 + i * .2) * w, d = [14, 30, 38, 38, 30, 14][i], e = i => -h + 124 + [0, 16, 24, 26, 24, 16, 0][i]; return [[u(i), e(i)], [(u(i) + u(i + 1)) / 2, (e(i) + e(i + 1)) / 2 + d], [u(i + 1), e(i + 1)]] }), [[w * .6, -h + 124], [w * .52, -h + 96], [w * .43, -h + 50]], ea(0, -h + 50, w * .43, w * .07, 0, 180))
    const dome = shp([[-w * .43, -h + 30], [-w * .45, -h - 20], [-w * .3, -h - 58], [0, -h - 70], [w * .3, -h - 58], [w * .45, -h - 20], [w * .43, -h + 30]], ea(0, -h + 30, w * .43, w * .07, 0, 180))
    bold(() => { r(cap, skirt); r(cap, dome) }, 5); within(skirt, () => pat(1)); within(dome, () => pat(0)); ink(skirt, 6); ink(dome, 6)
    bold(() => r(cap2, shp(ea(0, -h + 14, w * .44, w * .07, 180, 0), ea(0, -h + 56, w * .44, w * .07, 0, 180))), 1)
    at('bow', w * .06, -h + 70, w / 440, 0, () => bold(() => { r(cap2, B('0,0! -50,-46 -96,-40 -92,14 -50,22')); r(cap2, B('0,0! 50,-46 96,-40 92,14 50,22')); r(cap2, B('-8,6! -44,60 -58,104! -26,96 0,46! 20,80 34,112! 58,94 20,10!')); r(cap2, E(0, 4, 20, 22)) }, 2))
  })
  const tag = (y, w, h, draw) => () => { const t = shp(ea(0, y - h / 2, w / 2, 16, 180, 0), ea(0, y + h / 2, w / 2, 16, 0, 180)); bold(() => r('M', t), 2); at('tag', 0, y + 12, 1, 0, draw) }
  // the fruit is packed: rows that lie over each other, cut off by the glass and the label. `gap` from one to the next, the rows `step` apart
  const packed = (name, y, rows, n, gap, step, one) => { for (let j = 0; j < rows; j++) { const m = n[j]; for (const odd of [1, 0]) for (let i = 0; i < m; i++) if ((i + (j >> 1)) % 2 === odd) at(name, (i - (m - 1) / 2) * gap, y + j * step, 1, 0, () => one(i, j, odd, (i - (m - 1) / 2) * gap)) } }
  const apricot = (i, j, whole) => at('turned', 0, 0, 1, [14, -22, 32, -8, 20][(i * 2 + j) % 5], () => { if (whole) { r('O', B('0,-60 34,-66 63,-38 68,6 44,50 0,66 -44,50 -68,6 -63,-38 -34,-66')); ink(O('0,-58 -10,-40 -8,-20'), 5) } else { r('S', E(0, 0, 67, 65)); at('stone', 0, -8, 1, 0, () => r('B', E(0, 0, 21, 27), 5)); ink(arcs(0, 0, 50, 48, 200, 262), 4) } })
  jar(330, 1180, 430, 760, 'Y', () => packed('apricot', -416, 5, [4, 5, 4, 5, 4], 104, 88, apricot), 'R', 'Y', k => each(6, i => ink(k ? L([[(-125 + i * 50) * 1.02, -676], [(-125 + i * 50) * 1.24, -648]]) : O([[(-125 + i * 50) * .64, -816], [(-125 + i * 50) * .86, -786], [(-125 + i * 50) * .92, -752]]), 5)), tag(-275, 270, 150, () => { r('O', B('0,-44 30,-50 54,-28 56,6 36,38 0,52 -36,38 -56,6 -54,-28 -30,-50')); ink(O('0,-42 -16,-4 -4,34'), 4); ink(O('0,-44 4,-58 16,-68'), 7) }), 212)
  const inJar = (i, j, odd, x) => { if (j === 2) return; r('K', E(0, j === 1 && Math.abs(x) > 150 ? 40 : 0, 58, 57)); if ((j === 0 || j === 3) && Math.abs(x) < 180) ink(STAR([-10, 8, 0, 12, -6][(i + j) % 5], j ? 6 : -16, 19, 5, .5, [20, -10, 40, 5, 30][(i * 2 + j) % 5]), 3, true) }
  jar(1160, 1200, 440, 640, 'P', () => { each(6, () => r('K', E(-900, -900, 20))); packed('blueberry', -294, 4, [6, 5, 5, 6], 88, 78, inJar) }, 'Y', 'K', k => { for (const [x, y] of k ? [[-160, -504], [160, -504]] : [[-90, -650], [0, -676], [90, -650]]) r('S', E(x, y, 27)) }, tag(-172, 270, 132, () => { blue(-42, -10, 36, 0, 'K'); blue(42, -10, 36, 0, 'K') }), 206)
  // a whole strawberry floats on one side of the label and a halved one on the other, with jam all round
  const cutberry = (x, y, q, a) => at('cutberry', x, y, q / 100, a, () => { r('R', B('0,-86 62,-92 98,-40 78,40 34,104 0,124 -34,104 -78,40 -98,-40 -62,-92')); for (const [u, v, t] of [[-26, -52, -118], [26, -52, -62], [50, -14, -8], [38, 36, 38], [0, 70, 90], [-38, 36, 142], [-50, -14, 188]]) ink(L([[u, v], [u + 22 * Math.cos(t / 57.3), v + 22 * Math.sin(t / 57.3)]]), 5); ink(O('-20,-22 -24,4 0,40'), 5); ink(O('20,-22 24,4 14,24'), 5) })
  jar(735, 1370, 500, 520, 'P', () => { berry(-162, -134, 47, -12, 'R', 0, 'jamberry'); cutberry(162, -148, 48, 10) }, 'P', 'G', k => { for (const [x, y] of k ? [[-190, -410], [-110, -396], [170, -406], [100, -396]] : [[-130, -530], [-60, -570], [10, -540], [80, -570], [140, -530]]) for (const t of [0, 60, 120]) ink(L([pol(x, y, 15, t), pol(x, y, 15, t + 180)]), 5) }, tag(-176, 196, 182, () => berry(0, -2, 46, 0)))
  bold(() => { berry(160, 1340, 86, -64); berry(334, 1376, 78, 20) }, 2)
  bold(() => { foil(1150, 1330, 190, -18, 'G', .5); blue(1090, 1370, 50, 10); blue(1190, 1380, 52, -20); blue(1140, 1300, 46, 0) }, 2)
}),
scene('burger', 'Towering Burger', () => {
  const X = 610
  pen(4, () => { each(6, j => each(6, i => { const x = i * 300 - (j % 2 ? 150 : 0), y = 170 + j * 154; if (x < 1500) r((i * 2 + j) % 3 ? 'S' : 'P', j ? Q(x, y, 300, 154) : Q(x, 100, 300, 224)) })) })
  pen(5, () => { each(8, i => r(i % 2 ? 'S' : 'R', shp([[i * 190 - 10, -10], [i * 190 + 180, -10]], [[i * 190 + 180, -10], [i * 190 + 180, 130]], ea(i * 190 + 85, 130, 95, 62, 0, 180), [[i * 190 - 10, 130], [i * 190 - 10, -10]]))); r('M', Q(-10, 1094, 1520, 426)); })
  bold(() => { r('B', B([...ea(680, 1300, 640, 128, 180, 360, 14), ...ea(680, 1340, 632, 126, 6, 174, 14)])); r('O', E(680, 1300, 640, 128)) }, 5)
  bold(() => r('S', B('130,1290! 250,1230 420,1250 620,1200 860,1240 1000,1210 1110,1290! 1040,1350 900,1390! 700,1370 560,1404! 360,1374 220,1384!')), 0); ink(O('190,1300 230,1330 240,1370'), 4); ink(O('1040,1270 1000,1310 960,1370'), 4)
  // a round layer from its top y0 down to y1; the next one hides its upper side
  const layer = (c, y0, y1, w, k = 34) => r(c, B([...ea(X, y0, w, k, 186, 354), [X + w + 8, (y0 + y1) / 2], ...ea(X, y1, w - 2, k, 8, 172), [X - w - 8, (y0 + y1) / 2]]))
  const leafy = (y, w, h, step = 104, sag = 44, v = .42) => { const e = bumps([[X + w, y], [X + w * .6, y + sag * .75], [X, y + sag], [X - w * .6, y + sag * .75], [X - w, y]], step, h, v, false); r('G', shp(ea(X, y - 34, w - 6, 40, 180, 360), [[X + w - 6, y - 34], [X + w, y]], e, [[X - w, y], [X - w + 6, y - 34]])); e.forEach((p, i) => { if (p.corner && i && i < e.length - 1) ink(O([[p[0], p[1] - 2], [p[0] + (X - p[0]) * .04 - 5, p[1] - 22], [p[0] + (X - p[0]) * .06 + 3, p[1] - 44]]), 4) }) }
  const patty = (y, v) => { layer('B', y, y + 92, 392, 38); for (const [u, w] of v ? [[-350, 62], [-256, 78], [-190, 60], [-110, 90], [50, 82], [130, 66], [214, 92], [280, 66], [346, 72]] : [[-340, 70], [-286, 40], [-220, 84], [-130, 58], [-60, 96], [30, 70], [110, 98], [180, 62], [250, 86], [326, 50], [350, 78]]) ink(O([[X + u - 14, y + w], [X + u - 2, y + w - 10], [X + u + 14, y + w + 1]]), 5) }
  const cheese = (y, d) => r('Y', B((d === 'point' ? [[-398, 0, 1], [-398, 14, 1], [-330, 56, 1], [-250, 40], [-120, 54], [-30, 92, 1], [70, 50], [230, 44], [398, 22, 1], [398, 0, 1], [0, -36]] : [[-398, 0, 1], [-398, 20, 1], [-300, 36], [-210, 44 + d[0], 1], [-120, 48], [20, 52], [100, 50], [170, 48 + d[1], 1], [250, 42], [320, 32], [398, 18, 1], [398, 0, 1], [0, -36]]).map(([u, w, c]) => { const p = [X + u, y + w]; if (c) p.corner = true; return p })))
  bold(() => {
    r('O', B([[X - 388, 1196], [X - 400, 1236], [X - 370, 1284], [X - 270, 1318], [X, 1334], [X + 270, 1318], [X + 370, 1284], [X + 400, 1236], [X + 388, 1196], [X, 1170]]))
    leafy(1196, 428, 40)
    patty(1064); cheese(1056, [66, 50])
    layer('R', 984, 1032, 384, 34); for (const [u, w] of [[-236, 170], [240, 170], [0, 214]]) { r('R', shp(ea(X + u, 976, w, 30, 180, 360), [[X + u + w, 976], [X + u + w, 1014]], ea(X + u, 1014, w, 40, 0, 180), [[X + u - w, 1014], [X + u - w, 976]])); ink(arcs(X + u, 994, w - 10, 38, 24, 156), 4) }
  }, 5)
  at('up', 0, -50, 1, 0, () => {
  bold(() => {
    leafy(956, 436, 25, 66, 30, .5)
    patty(834, 1); cheese(826, 'point')
    layer('G', 776, 806, 370, 28); for (const u of [-270, 270, -92, 92]) { r('G', shp(ea(X + u, 772, 112, 22, 180, 360), [[X + u + 112, 772], [X + u + 112, 798]], bumps(ea(X + u, 798, 112, 26, 0, 180), 36, 8, .1, false), [[X + u - 112, 798], [X + u - 112, 772]])) }
    layer('L', 720, 752, 384, 30)
    r('O', B([[X - 396, 706], [X - 414, 640], [X - 392, 520], [X - 296, 396], [X - 140, 328], [X, 314], [X + 140, 328], [X + 296, 396], [X + 392, 520], [X + 414, 640], [X + 396, 706], [X + 210, 742], [X, 752], [X - 210, 742]]))
  }, 5)
  ink(arcs(X, 736, 370, 30, 20, 160), 4)
  ink(arcs(X, 646, 408, 62, 12, 168), 4); ink(O([[X - 330, 520], [X - 260, 436], [X - 180, 394]]), 5)
  for (const [u, w, t] of [[-250, 520, -40], [-140, 440, -20], [-20, 400, 10], [110, 396, -10], [230, 450, 30], [310, 560, 50], [-310, 600, -60], [-170, 560, 20], [-40, 510, -30], [90, 520, 40], [200, 590, 0], [-70, 630, 10], [90, 636, -20]]) at('seed', X + u, w, 1, t, () => r('S', PET(-30, 0, 0, 0, 62, 40, .35), 5))
  })
  at('soda', 1226, 1160, 1.04, 0, () => { bold(() => { r('Y', P('10,-560 80,-790 200,-800 204,-760 112,-750 52,-560')); r('M', cyl(0, -560, 128, 30, -520, 136, 32)); r('M', E(0, -560, 128, 30)); r('R', cyl(0, -512, 122, 30, 0, 92, 22)) }, 4); r('Y', cyl(0, -400, 116, 28, -240, 107, 26)); r('R', STAR(0, -292, 58, 5, .5)) })
  at('fries', 1296, 1452, 1.04, 4, () => {
    bold(() => {
      for (const [x, y, t, c] of [[-94, -300, -12, 'Y'], [-40, -350, -4, 'Y'], [30, -360, 5, 'Y'], [92, -310, 13, 'Y'], [-70, -260, -7, 'O'], [0, -290, 1, 'O'], [62, -270, 8, 'O']]) at('fry', x, y, 1, t, () => { r(c, P('-24,0 20,-8 24,220 -20,220')); ink(L('-24,0 -12,14 -10,150'), 4) })
      r('L', B('-150,-210! -80,-160 0,-146 80,-160 150,-210! 112,0! 60,14 -60,14 -112,0!'))
    }, 5)
    r('S', E(0, -68, 68, 58)); r('Y', B('0,-34! -34,-66 -30,-92 -8,-96 0,-80! 8,-96 30,-92 34,-66'))
  })
}),
scene('ramen', 'Bowl of Ramen', () => {
  // a wide bowl seen from a little above, on its mat; noodles lifted out of the broth
  const X = 750, Y = 760, K = .36
  // rad(h): the bowl's radius h below the rim; on(a, h) is the point on its wall at angle a (90 = towards us)
  const H = 462, rad = h => 590 * (1 - .59 * Math.max(0, h / H) ** 2.5), slope = h => 590 * .59 * 2.5 / H * (h / H) ** 1.5
  const on = (a, h) => { const q = rad(h), t = a * Math.PI / 180; return [X + q * Math.cos(t), Y + h + q * K * Math.sin(t)] }, sharp = p => p.map(q => Object.assign(q, { corner: true }))
  // wall, shop curtain and table
  pen(4, () => { r('S', Q(-10, -10, 1520, 400)); each(4, i => r(i % 2 ? 'S' : 'M', Q(-10, 390 + i * 165, 1520, 165))) })
  pen(5, () => { each(5, i => { const x = -10 + i * 304; r(i % 2 ? 'R' : 'U', B([[x + 2, 40], [x + 302, 40], [x + 296, 250], [x + 152, 262], [x + 8, 250]].map((p, j) => Object.assign(p, { corner: j !== 3 })))); r('S', E(x + 152, 152, 62)); ink(O(Array.from({ length: 18 }, (_, k) => pol(x + 152, 152, 42 - k * 2, k * 28))), 7) }); r('B', Q(-10, -10, 1520, 62)) })
  r('B', Q(-10, 1050, 1520, 470), 5); for (const t of ['50,1110 110,1104 176,1112', '1330,1100 1400,1094 1460,1102']) ink(O(t), 4)
  bold(() => r('M', P('176,1130 1324,1130 1464,1452 36,1452')), 4); ink(L('240,1130 122,1452'), 5); ink(L('1260,1130 1378,1452'), 5); each(4, i => { const y = 1190 + i * 58 + i * i * 3, q = (y - 1130) / 322; ink(L([[240 - 118 * q, y], [1260 + 118 * q, y]]), 4) })
  // bowl: foot, wall with a border and lotus petals, rim
  bold(() => {
    r('U', shp(ea(X, Y + 460, 232, 80, 180, 0), [[982, 1220], [976, 1312]], ea(X, 1312, 226, 74, 0, 180), [[524, 1312], [518, 1220]]))
    const edge = Array.from({ length: 24 }, (_, i) => { const h = H * i / 23, t = Math.asin(slope(h) * K) * 180 / Math.PI; return [on(t, h), on(180 - t, h), t] }), end = edge.at(-1)[2]
    const wall = shp(ea(X, Y, 590, 590 * K, 180, 360), edge.map(e => e[0]), Array.from({ length: 13 }, (_, i) => on(end + (180 - 2 * end) * i / 12, H)), edge.map(e => e[1]).reverse()); r('K', wall)
    within(wall, () => pen(5, () => {
      const petal = (a, w, top) => B([on(a - w * .7, 470), on(a - w * .95, 400), on(a - w, 330), on(a - w * .74, top + 62), Object.assign(on(a, top), { corner: true }), on(a + w * .74, top + 62), on(a + w, 330), on(a + w * .95, 400), on(a + w * .7, 470)].map((p, i) => i === 0 || i === 8 ? Object.assign(p, { corner: true }) : p))
      for (const i of [-3, -2, -1, 0, 1, 2]) { const a = 90 + (i + .5) * 27; r('U', petal(a, 12, 136)) }
      for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const a = 90 + i * 27; r('S', petal(a, 14, 150)); r('R', petal(a, 7.8, 218)) }
      r('R', shp(Array.from({ length: 25 }, (_, i) => on(180 - i * 7.5, -20)), Array.from({ length: 25 }, (_, i) => on(i * 7.5, 112))))
      each(11, i => { const a = 90 + (i - 5) * 15; r('Y', B(sharp([on(a, 34), on(a + 5, 64), on(a, 94), on(a - 5, 64)]))) })
    }))
    r('U', E(X, Y, 590, 590 * K))
  }, 7)
  const inner = E(X, Y + 2, 550, 190), soup = E(X, Y + 46, 524, 172); r('S', inner)
  // a hank of noodles: a broad ribbon parted lengthwise into strands
  const hank = (t, H, n, c) => { const p = pt(t); bold(() => r(c, T(p, p.map(() => H), 0, 1, false)), 3); each(n - 1, j => { const d = -H + 2 * H * (j + 1) / n; ink(O(Array.from({ length: 30 }, (_, k) => { const { p: q, t } = along(p, k / 29); return [q[0] - t[1] * d, q[1] + t[0] * d] })), 5) }) }
  // noodles lie in rings in the soup: ring(k) is a strand, 0 the outermost, from angle a to b
  const ring = (k, a, b) => shp(ea(X, Y + 46, 490 - k * 42, 114 - k * 38, a, b), ea(X, Y + 46, 448 - k * 42, 76 - k * 38, b, a))
  within(inner, () => { r('O', soup); r('Y', ring(1, 180, 360)) })
  ink(arcs(X, Y + 2, 550, 190, 0, 360), 6)
  // seaweed stands at the back
  bold(() => { r('G', B('272,384! 320,356 372,366 430,342 500,358! 516,560 552,820! 372,820! 336,600 296,500')); r('G', B('432,318! 486,296 540,312 596,298 664,328! 632,430 640,560 640,820! 470,820! 474,560 452,430')) }, 5)
  for (const [x, y] of [[346, 420], [392, 500], [386, 580], [500, 390], [586, 414], [530, 500], [600, 560], [520, 620], [486, 460], [600, 640], [560, 360]]) ink(O([[x - 17, y + 4], [x, y - 5], [x + 17, y + 3]]), 5)
  // greens at the right
  const green = (x, y, a, k) => at('green', x, y, k, a, () => bold(() => { r('M', B('-24,60! -16,-60 -8,-130! 8,-130! 16,-60 24,60!')); r('G', bumps('0,-60 -56,-74 -92,-124 -88,-196 -50,-250 0,-270 50,-250 88,-196 92,-124 56,-74', 58, 12, .25)); ink(O('0,-64 4,-140 0,-226'), 5); for (const [u, s] of [[-104, 1], [-108, -1], [-156, 1], [-160, -1]]) ink(O([[2, u], [s * 26, u - 18], [s * 48, u - 26]]), 4) }, 4))
  green(1110, 770, 0, 1.1); green(1176, 812, 28, 1.02)
  // the lifted noodles between the two sticks
  const stick = (x, y, x1, y1) => { const a = Math.atan2(y1 - y, x1 - x), n = [-Math.sin(a), Math.cos(a)]; bold(() => r('R', P([[x + n[0] * 11, y + n[1] * 11], [x - n[0] * 11, y - n[1] * 11], [x1 - n[0] * 21, y1 - n[1] * 21], [x1 + n[0] * 21, y1 + n[1] * 21]])), 4) }
  stick(736, 400, 1540, 110)
  bold(() => each(6, i => { const u = i - 2.5; r('Y', T([[890 + u * 36, 330 + Math.abs(u) * 9], [886 + u * 35, 440], [874 + u * 34, 560], [884 + u * 35, 680], [880 + u * 42, 860 - Math.abs(u) * 6]], [18, 17.5, 17, 17.5, 21])) }), 5)
  stick(730, 470, 1540, 232)
  // noodles in the broth lie round the foot of the lifted ones
  bold(() => { r('Y', ring(0, 24, 176)); r('Y', ring(1, 24, 176)); at('strand', 0, 0, 1, 0, () => r('Y', ring(2, 20, 176))) }, 2)
  ink(arcs(X, Y + 2, 550, 190, 0, 180), 6)
  // eggs, fish cake, spring onion
  bold(() => { for (const [x, y, a] of [[410, 744, -10], [630, 782, 6]]) at('egg', x, y, 1, a, () => { r('S', B('-140,6 -112,-62 -20,-90 84,-74 138,-6 104,62 0,86 -106,68')); r('O', E(8, -4, 70, 50)); ink(arcs(8, -4, 46, 31, 190, 270), 5); ink(arcs(0, 0, 118, 72, 110, 160), 4) }) }, 5)
  at('naruto', 1140, 800, [1.26, 1], 8, () => { bold(() => r('S', bumps(ea(0, 0, 96, 96, 0, 340, 18), 50, 15, .05)), 5); ink(O(Array.from({ length: 20 }, (_, i) => pol(0, 0, 62 - i * 2.7, 30 + i * 25))), 12) })
  for (const [x, y] of [[842, 846], [958, 852], [900, 900]]) { bold(() => r('G', E(x, y, 60, 46)), 3); at('ringhole', x, y, 1, 0, () => r('M', E(0, 0, 25, 18), 5)) }
  // a dish of soy sauce and a china spoon
  bold(() => { r('U', cyl(350, 1328, 140, 48, 1362, 90, 38)); r('S', E(350, 1328, 140, 48)) }, 5); r('B', E(350, 1332, 106, 32)); ink(O('290,1328 322,1317 362,1315'), 4)
  at('spoon', 1106, 1346, .9, -23, () => { bold(() => r('R', B('-150,4 -120,-48 -50,-62 20,-44 60,-22 180,-34 226,-26 230,0 180,8 60,24 10,50 -60,62 -128,48')), 5); at('spoonbowl', 0, 0, 1, 0, () => r('S', B('-118,6 -94,-28 -48,-34 -4,-22 12,2 -8,24 -52,34 -98,28'), 6)); ink(O('60,2 120,-10 196,-12'), 4) })
  // steam
  for (const t of ['172,532 152,498 190,458 170,414', '84,698 64,664 102,624 82,580', '1408,532 1388,498 1426,458 1406,414']) ink(O(t), 7)
}),
scene('tacos', 'Taco Fiesta', () => {
  pen(4, () => { bg('S'); each(5, j => r(['R', 'Y', 'M', 'O', 'P'][j], Q(-10, 1000 + j * 104, 1520, 110))) })
  pen(5, () => { ink(L('-20,65 280,91 289,99 591,109 599,114 901,114 909,109 1211,99 1220,91 1520,65'), 8); each(5, i => at('flag', 130 + i * 310, [78, 104, 114, 104, 78][i], 1.16, [5, 2, 0, -2, -5][i], () => {
    const f = shp([[-130, 0], [130, 0]], [[130, 0], [130, 200]], ...Array.from({ length: 4 }, (_, k) => ea(97 - k * 65, 200, 33, 34, 0, 180)), [[-130, 200], [-130, 0]]); r(['P', 'Y', 'M', 'O', 'K'][i], f)
    if (i % 2) { r('S', B(Array.from({ length: 16 }, (_, k) => pol(0, 106, k % 2 ? 40 : 66, k * 22.5)))); r('R', E(0, 106, 22)) } else { r('S', P('0,40 56,106 0,172 -56,106')); r('R', P('0,78 24,106 0,134 -24,106')) }
    ink(L('-100,30 -70,30'), 6); ink(L('70,30 100,30'), 6); if (i) ink(P('-104,92 -94,106 -104,120 -114,106'), 3, true); if (i < 4) ink(P('104,92 114,106 104,120 94,106'), 3, true)
  })) })
  bold(() => { r('U', cyl(750, 1086, 726, 278, 1122, 690, 278)); r('K', E(750, 1086, 726, 278)) }, 5); each(23, i => { const [x, y] = ea(750, 1086, 684, 252, 176 - i * 7.8, 176 - i * 7.8)[0]; if ((x < 960 || x > 1320) && ![0, 1, 2, 8, 9, 10, 19, 20, 21, 22].includes(i)) dot(x, y, 9, 7) })
  // a folded shell: half a round tortilla, its fold below, both ends rounded; the back half stands (dx, dy) behind, the filling between
  const taco = (x, y, k, a, { w = 300, h = 290, dx = 0, dy = -50, spots, list }) => at('taco', x, y, k, a, () => {
    const arc = (s, u, a0, a1, n = 12) => ea(dx * u, dy * u, w * s, h * s, a0, a1, n), shell = (X, Y) => B([...ea(X, Y, w, h * .86, 186, 354, 12), [X + w * .985, Y + 26], [X + w * .9, Y + 50], [X + w * .6, Y + 62], [X, Y + 68], [X - w * .6, Y + 62], [X - w * .9, Y + 50], [X - w * .985, Y + 26]])
    // behind to front: the far half of the tortilla; one big pale lettuce leaf; what is in the taco; one green leaf along the near edge
    bold(() => r('O', B(CP(...ea(dx, dy, w * 1.1, h * 1.3, 192, 348, 12), [w * 1.085, -44], [w * 1.03, 8], [w * .9, 46, 1], [-w * .9, 46, 1], [-w * 1.03, 8], [-w * 1.085, -44]))), 5)
    const ruffle = (q, W, H, a0, a1, step, bump) => { const g = (t) => ea(dx * q, dy * q, w * W, h * H, t, t)[0]; return shp([[0, 0], g(a0)], bumps(ea(dx * q, dy * q, w * W, h * H, a0, a1, 12), step, bump, .25, false), [g(a1), [0, 0]]) }
    r('M', ruffle(.9, .97, 1.1, 205, 335, 100, 24))
    list.forEach(([c, t, z = 0, s = c === 'm' ? 1.04 : c === 't' ? .99 : .95]) => { const [u, v] = arc(s, .4, t, t)[0]; at('fill', u, v, 1, z, () => {
      // a tomato cube shows its top and, as one area, its front with the edge in it
      if (c === 't') at('cube', 0, 0, .74, 0, () => { r('R', B('0,-92! 80,-52! 0,-10! -80,-52!')); r('R', B('-80,-52! 0,-10! 80,-52! 76,40! 0,86! -76,40!')); ink(L('0,-10 0,22'), 5) })
      if (c === 'm') { r('P', E(0, 0, 46, 42)); ink(arcs(0, 0, 28, 25, 170, 330), 4) }
      if (c === 'c') { r('S', T('-74,16 -26,-12 28,-10 76,18', [21, 22, 22, 21])) }
    }) })
    r('G', ruffle(.4, .93, .93, 206, 334, 74, 14))
    const f = shell(0, 0)
    bold(() => r('Y', f), 5)
    // toasted patches and a few small freckles; the fold catches the light
    for (const [u, v, q, t] of spots) { const X = u * w, Y = v * h; const c = Math.cos(t / 57.3), s = Math.sin(t / 57.3); r('S', B([[-1.1, .1], [-.75, -.55], [-.1, -.6], [.45, -.75], [1.05, -.35], [1.1, .25], [.6, .65], [0, .5], [-.6, .7]].map(([u, v]) => [X + q * (u * c - v * s), Y + q * (u * s + v * c)]))) }
    for (const [u, v] of [[-.72, -.1], [-.28, -.62], [.08, -.36], [.56, -.5], [.8, -.1], [-.1, .04], [.24, -.7]]) dot(u * w, v * h, 6, 5)
    if (y > 1000) ink(O([[-w * .9, -60], [-w * .78, -h * .42], [-w * .58, -h * .6]]), 4); if (y > 1000) ink(O([[-w * .74, 34], [-w * .3, 42], [w * .2, 44], [w * .66, 36]]), 4)
  })
  taco(770, 912, 1.13, 4, { spots: [[-.2, -.5, 34, -10], [.28, -.42, 40, 20]], list: [['m', 216], ['t', 240, -8], ['m', 284, 20], ['c', 262, 0], ['t', 311, 8, .97], ['c', 330, 60]] })
  each(2, () => at('cube', 0, 0, 1, 0, () => {})) // keeps the names of the cubes in the next taco
  taco(444, 1100, 1.15, -5, { spots: [[-.5, -.26, 40, -34], [-.06, -.5, 34, 6], [.46, -.3, 42, 26], [.1, -.14, 32, 0]], list: [['c', 219, -46], ['m', 236], ['t', 256, 0], ['c', 278, 6], ['m', 298, 20], ['t', 318, 14, .8]] })
  // the right one is smaller and opens the other way
  taco(1132, 1112, .9, 6, { dx: 8, dy: -58, spots: [[-.42, -.28, 40, -30], [.12, -.5, 38, 10], [.5, -.16, 34, 30]], list: [['t', 224, -20, .8], ['m', 242, -10], ['c', 262, 0], ['t', 291, 8], ['m', 317, 20], ['c', 341, 70]] })
  // tortilla chips: broad, a little bent, speckled; two lie on the plate, one is dipped into the salsa
  const chip = (x, y, k, a, c = 'O') => at('chip', x, y, k, a, () => { bold(() => r(c, B('-10,-104! 0,-116 14,-104! 62,-14 116,70! 114,86 98,88! 0,96 -98,92! -116,88 -114,72! -64,-10')), 4); for (const [u, v] of [[0, -62], [-28, -14], [26, -20], [-56, 40], [-6, 26], [50, 34]]) dot(u, v, 7, 6); ink(O('-78,68 0,74 78,66'), 4) })
  for (const [x, y, k, a] of [[586, 1254, .82, -34], [800, 1248, .8, 40], [694, 1274, .88, 6]]) at('flat', x, y, [1, .56], 0, () => chip(0, 0, k, a, x === 694 ? 'Y' : 'O'))
  at('salsa', 1196, 1308, .98, 0, () => { bold(() => { r('G', shp(ea(0, 0, 200, 56, 180, 360), '200,0 186,76 112,130 0,142 -112,130 -186,76 -200,0')) }, 5); at('salsarim', 0, 0, 1, 0, () => r('S', E(0, 0, 200, 56), 8)); r('R', E(0, 0, 162, 36)); for (const [u, w, t] of [[-142, -2, 20], [-108, 16, -30], [-92, -14, 20]]) ink(PET(u, w, t, 0, 24, 12, .5), 3, true); each(5, i => { const [x, y] = ea(0, 58, 156, 42, 142 - i * 26, 142 - i * 26)[0]; if (i % 2) dot(x, y, 8); else r('Y', P([[x, y - 27], [x + 26, y], [x, y + 27], [x - 26, y]])) }) })
  // the third chip stands in the salsa: below its surface it is not seen
  within(shp('900,900 1500,900 1500,1304', ea(1236, 1304, 110, 14, 0, 180), '1000,1304 900,900'), () => chip(1234, 1316, .74, 16))
  // half a slice of lime: rind, pith, segments meeting in the core
  at('lime', 186, 1306, .98, -20, () => { bold(() => { r('G', shp('-162,0 162,0', ea(0, 0, 162, 144, 0, 180))); r('S', shp('-126,0 126,0', ea(0, 0, 126, 110, 0, 180))) }, 4); each(4, i => { const a = 6 + i * 43, f = (q, t) => { const [x, y] = pol(0, 0, q * .8, t); return [x, 7 + y * .86] }; r('M', B([Object.assign(f(12, a + 19), { corner: true }), f(58, a + 4), f(98, a + 4), f(108, a + 19), f(98, a + 35), f(58, a + 35)])) }) })
  // a chili: broad shoulders under the cap, one long curve into a fine tip
  at('chili', 652, 1392, 1, 5, () => { bold(() => { r('R', B('-148,-30 -110,-50 -40,-46 50,-22 130,-20 200,-48 250,-100! 238,-30 190,30 110,58 10,56 -90,38 -146,14')); r('G', B('-118,-54! -150,-42 -190,-30 -238,-40! -250,-6! -200,4 -156,22 -122,30! -134,8 -112,-10 -134,-28')) }, 4); ink(O('-80,-20 0,-8 90,14 160,4'), 5) })
}),
scene('breadboard', "Baker's Board", () => {
  // everything on the table is built in space and seen by one camera: a loaf lying from the back left to the front right, cut open towards us
  const at3 = camB(700, 960, 31), D = Math.PI / 180, F = 52 * D, W = 226, H = 330
  const put3 = (u, c, y) => at3(-78 + u * Math.cos(F) + c * Math.sin(F), y, 40 - u * Math.sin(F) + c * Math.cos(F))
  // the loaf's section: a flat foot, round shoulders, a high dome; t = 0 at the far side, 90 on top, 180 at the near side
  const sect = t => { const c = Math.cos(t * D), s = Math.sin(t * D); return s >= 0 ? [W * Math.sign(c) * Math.abs(c) ** .92, H * (.36 + .64 * s ** .95)] : [W * Math.sign(c) * Math.abs(c) ** .5 * (1 - .1 * s * s), H * .36 * (1 - Math.abs(s) ** .55)] }
  const ring = Array.from({ length: 72 }, (_, i) => sect(i * 5))
  const disc = (cx, cz, q, y = 0, n = 90) => Array.from({ length: n }, (_, i) => at3(cx + q * Math.cos(i * 2 * Math.PI / n), y, cz + q * Math.sin(i * 2 * Math.PI / n)))
  // a round, flat thing with an upright edge
  const drum = (c, c2, cx, cz, q, y0, y1) => { r(c, P(hullB([...disc(cx, cz, q, y0), ...disc(cx, cz, q, y1)]))); r(c2, P(disc(cx, cz, q, y1))) }
  // wall with a shelf: flour tin, bowls, a crock of wooden spoons
  pen(4, () => { each(6, i => r(i % 2 ? 'Y' : 'S', Q(-60 + i * 284, -10, 284, 640))) })
  pen(5, () => {
    r('B', P('110,330 150,330 150,392 126,392')); r('B', P('730,330 770,330 754,392 730,392')); r('B', Q(40, 296, 800, 38))
    at('tin', 190, 296, 1, 0, () => { r('U', shp('-92,-176 -92,-10', ea(0, -10, 92, 10, 180, 0), '92,-10 92,-176')); r('S', Q(-92, -128, 184, 74)); r('U', RR(-102, -206, 204, 40, 12)); r('R', RR(-26, -232, 52, 28, 12)); ink(O('0,-68 0,-116'), 5); for (const s of [-1, 1]) for (const y of [-76, -94]) ink(O([[0, y], [s * 16, y - 8], [s * 22, y - 20]]), 5) })
    at('bowls', 440, 322, 1, 0, () => { r('R', shp('-126,-190 -118,-150 -100,-110', '100,-110 118,-150 126,-190')); r('M', shp('-116,-140 -108,-84 -84,-46 -50,-26', '50,-26 84,-46 108,-84 116,-140')); ink(O('-110,-104 0,-92 110,-104'), 5) })
    at('crock', 690, 296, 1, 0, () => { for (const [x, a, c] of [[-34, -29, 'O'], [38, 30, 'O'], [2, 1, 'B']]) at('spoon', x, -120, 1, a, () => r(c, B('-15,30! -15,-60 -18,-72 -34,-96 -30,-134 0,-150 30,-134 34,-96 18,-72 15,-60 15,30!'))); r('R', shp('-70,-120 -78,-60 -64,0', '64,0 78,-60 70,-120')); r('S', RR(-80, -146, 160, 42, 14)); ink(O('-76,-56 0,-46 76,-56'), 5) })
  })
  // the table's boards
  each(6, i => { const y = [612, 664, 746, 860, 1010, 1200, 1510]; r(i % 2 ? 'E' : 'M', Q(-10, y[i], 1520, y[i + 1] - y[i]), 5) }); ink(L('-10,612 1510,612'), 7)
  for (const t of ['1380,664 1392,746', '64,746 40,860', '1452,860 1470,1010', '70,1200 44,1510', '1330,1200 1360,1510']) ink(L(t), 5); for (const t of ['20,1290 90,1284 150,1292', '1390,1330 1430,1326 1480,1334', '1180,1440 1250,1434 1310,1442', '180,1440 260,1434 340,1444', '1290,702 1330,698 1360,704']) ink(O(t), 4)
  // a jug of wheat behind the board
  at('jug', 1236, 664, 1.1, 0, () => {
    const ear = (x, y, x1, y1, bend) => { const a = Math.atan2(y1 - y, x1 - x) * 180 / Math.PI + 90 + bend; ink(O([[x, y], [(x + x1) / 2 - bend * .3, (y + y1) / 2], [x1, y1]]), 8); at('ear', x1, y1, 1, a, () => bold(() => { for (const i of [0, 1, 2, 3]) for (const s of [-1, 1]) r(i % 2 ? 'O' : 'Y', PET(s * 6, 6 - i * 36, -90 + s * 34, 0, 62, 34, .5)); r('Y', PET(0, -134, -90, 0, 62, 34, .5)) }, 3)) }
    bold(() => { r('U', T('80,-196 150,-190 152,-96 84,-62', [15, 16, 16, 15])); r('U', shp(ea(0, -250, 86, 24, 180, 360), '86,-250 70,-196 104,-110 88,-20 66,8', ea(0, 8, 66, 14, 0, 180), '-66,8 -88,-20 -104,-110 -70,-196 -86,-250')) }, 5)
    ink(E(0, -250, 88, 26), 12); r('B', E(0, -250, 72, 16)); ear(-7, -236, -104, -340, -8); ear(8, -236, 80, -354, 5); ear(0, -235, 6, -368, 2); for (const [y, q, k] of [[-154, 90, 20], [-54, 97, 24]]) ink(arcs(0, y, q, k, 0, 180), 5); each(3, i => { const x = (i - 1) * 56, y = -84 - Math.abs(i - 1) * 8; r('Y', P([[x, y - 34], [x + 23, y], [x, y + 34], [x - 23, y]])) })
  })
  bold(() => drum('B', 'S', 30, -30, 690, -52, 0), 6)
  within(P(disc(30, -30, 660)), () => { for (const [z, a, b] of [[-600, 230, 420], [-500, 330, 520], [-330, 430, 620], [-150, 560, 690], [-420, -560, -430], [60, -640, -560]]) ink(O([at3(a, 0, z), at3((a + b) / 2, 0, z - 14), at3(b, 0, z)]), 4) })
  // butter on a small dish, one pat cut off
  bold(() => drum('U', 'K', 522, 196, 126, 0, 22), 4)
  { const f = -24 * D, q = (u, c, y) => at3(526 + u * Math.cos(f) + c * Math.sin(f), y, 196 - u * Math.sin(f) + c * Math.cos(f)), box = (c, u0, u1, v0, v1, y0, y1) => { const A = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; r(c, P(hullB(A.flatMap(([u, v]) => [q(u, v, y0), q(u, v, y1)])))); r(c, P([q(u0, v0, y0), q(u1, v0, y0), q(u1, v0, y1), q(u0, v0, y1)])); r(c, P(A.map(([u, v]) => q(u, v, y1)))) }
    bold(() => box('Y', -92, 84, -44, 48, 22, 108), 4) }
  const E0 = -610, size = u => u > E0 + 300 ? 1 : Math.sqrt(Math.max(0, 1 - ((E0 + 300 - u) / 315) ** 2)), skin = (u, t) => { const k = size(u), [c, y] = sect(t); return put3(u, c * k, y * (.3 + .7 * k)) }
  const body = []; for (let i = 0; i <= 40; i++) for (let t = 0; t < 360; t += 5) body.push(skin(E0 + i * -E0 / 40, t))
  const loaf = P(hullB(body))
  bold(() => r('O', loaf), 7)
  within(loaf, () => {
    // slashes in the crust, opened in the oven
    for (const u of [-352, -216, -80]) { const a = [], b = [], m = []; for (let i = 0; i <= 12; i++) { const q = i / 12, t = 74 + q * 92, v = u - 40 + q * 100, w = 46 * Math.sin(Math.PI * q) ** .8; a.push(skin(v - w, t)); b.unshift(skin(v + w, t)); if (i > 1 && i < 11) m.push(skin(v - 4, t)) } r('S', shp(a, b)); ink(O(m), 4) }
  })
  within(loaf, () => { for (const [u, t] of [[-400, 168], [-300, 172], [-180, 172], [-60, 176]]) { const [x, y] = skin(u, t); dot(x, y, 8, 5, 20) } })
  // slices lean back, each on the one before: foot at u, thickness th, k smaller for the crumb inside the crust
  const th = 58, lean = (u0, a, t, k = 1) => ring.map(([c, y]) => { const Y = H * .47 + (y - H * .47) * k; return put3(u0 + t * Math.cos(a) - Y * Math.sin(a), c * k, Y * Math.cos(a) + t * Math.sin(a)) })
  bold(() => r('O', P(lean(0, 0, 0))), 3); r('Y', P(lean(0, 0, 0, .88)))
  let c = [0, H], U3 = 0
  for (const a of [13, 28, 43]) { const A = a * D, u = c[0] + c[1] * Math.tan(A); bold(() => r('O', P(hullB([...lean(u, A, 0), ...lean(u, A, th)]))), 6); r('O', P(lean(u, A, th))); r('Y', P(lean(u, A, th, .87))); U3 = u; c = [u + th * Math.cos(A) - H * Math.sin(A), H * Math.cos(A) + th * Math.sin(A)] }
  // crumb holes in the front slice, crumbs, the bread knife
  for (const [q, t, w] of [[.5, 60, 15], [.62, 100, 12], [.5, 150, 14], [.2, 60, 16], [.55, 215, 13], [.5, 290, 15], [.3, 160, 11], [.66, 20, 12]]) { const A = 43 * D, [a, b] = sect(t), Y = H * .47 + (b - H * .47) * q, [x, y] = put3(U3 + th * Math.cos(A) - Y * Math.sin(A), a * q, Y * Math.cos(A) + th * Math.sin(A)); dot(x, y, w * .75, w * .5, 30) }
  const on = p => p.map(([u, v, k]) => { const G = 39 * D, z = at3(-452 + u * Math.cos(G) + v * Math.sin(G), 6, -196 - u * Math.sin(G) + v * Math.cos(G)); return k ? Object.assign(z, { corner: true }) : z })
  bold(() => {
    r('E', B(on([[0, 46, 1], [10, 6], [40, -26, 1], ...Array.from({ length: 24 }, (_, i) => [52 + i * 18, i % 2 ? -36 : -27]), [494, -30, 1], [494, 46, 1]])))
    r('B', B(on([[494, 48, 1], [640, 52], [742, 44], [764, 10], [742, -26], [640, -22], [494, -32, 1]])))
  }, 4)
  ink(O(on([[60, 14], [260, 18], [470, 16]])), 4); for (const u of [550, 690]) { const [x, y] = on([[u, 12]])[0]; dot(x, y, 8, 6) }
  for (const [x, z] of [[210, -450], [300, -480], [350, -400]]) { const [a, b] = at3(x, 0, z); dot(a, b, 9, 6, x) }
}),
scene('lemonade', 'Pink Lemonade', () => {
  // one big jar with a handle on a garden table; hedge, fence and sun behind it
  const X = 720
  pen(4, () => { bg('K'); at('sun', 170, 172, .8, 0, () => { each(12, i => r('O', PET(0, 0, i * 30, 122, 196, 44, .4))); r('Y', E(0, 0, 104)) }); cloud(1230, 190, .95, 'S') })
  pen(5, () => { r('G', shp([[-20, 1000], [-20, 560]], bumps('-20,560 160,470 380,500 600,450 860,470 1100,440 1330,490 1520,450', 128, 34, .25, false), [[1520, 450], [1520, 1000]]))
    for (const y of [650, 860]) r('S', Q(-10, y, 1520, 56)); each(9, i => { const x = -52 + i * 184; r('S', P([[x, 1000], [x, 596], [x + 62, 530], [x + 124, 596], [x + 124, 1000]])); for (const y of [678, 888]) dot(x + 62, y, 7) }) })
  r('B', Q(-10, 990, 1520, 530), 5); for (const y of [1080, 1196, 1340]) ink(L([[-10, y], [1510, y]]), 5); for (const t of ['1240,1140 1330,1132 1440,1142', '40,1420 130,1412 220,1424']) ink(O(t), 4)
  // a round plaited mat
  bold(() => { r('O', cyl(X, 1236, 540, 150, 1254, 536, 150)); r('S', E(X, 1236, 540, 150)) }, 4); ink(E(X, 1236, 478, 126), 4)
  // the glass: rim, threaded neck, shoulder, straight wall, rounded foot
  const S = '296,330 299,346 286,370 298,390 298,408 284,428 288,452 330,492 356,552 362,640 362,1080 354,1160 330,1212', jar = vessel(X, S, .2, true)
  bold(() => { r('M', T([[X + 340, 610], [X + 470, 596], [X + 566, 650], [X + 584, 780], [X + 548, 910], [X + 460, 980], [X + 340, 990]], [38, 37, 36, 36, 36, 37, 40])) }, 6)
  bold(() => r('M', jar), 7); r('M', E(X, 330, 296, 74))
  r('K', E(X, 322, 248, 38)); const lipO = ea(X, 330, 296, 74, 180, 0), lipI = ea(X, 322, 248, 38, 180, 0)
  // the drink, a finger from the glass
  const drink = shp(ea(X, 520, 306, 50, 180, 360), [[X + 306, 520], [X + 328, 570], [X + 332, 640], [X + 332, 1080], [X + 322, 1150], [X + 304, 1184]], ea(X, 1184, 304, 56, 0, 180), [[X - 304, 1184], [X - 322, 1150], [X - 332, 1080], [X - 332, 640], [X - 328, 570], [X - 306, 520]])
  r('P', drink); r('P', E(X, 520, 306, 50))
  r('P', Q(X, 900, 2, 2)) // too small to be an area: it only keeps the count of the ones after it
  for (const [a, b] of [[24, 58], [108, 140]]) ink(arcs(X, 384, 278, 66, a, b), 5)
  // striped straw, from the bottom of the glass out over the rim
  const A = [X + 126, 66], Z = [X - 10, 1126], a = Math.atan2(Z[1] - A[1], Z[0] - A[0]), n = [-Math.sin(a) * 27, Math.cos(a) * 27], sp = (t, s) => [A[0] + (Z[0] - A[0]) * t + n[0] * s, A[1] + (Z[1] - A[1]) * t + n[1] * s]
  // it stands in the jar: it comes out of the opening behind the front of the rim, and is seen through the glass below it
  const straw = P([sp(0, -1), sp(0, 1), sp(1, 1), sp(1, -1)]), stripes = () => { bold(() => r('S', straw), 4); within(straw, () => pen(5, () => { each(11, i => { const t = -.03 + i * .1; r('R', P([sp(t, -1.2), sp(t + .045, 1.2), sp(t + .095, 1.2), sp(t + .05, -1.2)])) }); each(22, i => { const t = -.03 + i * .05; ink(L([sp(t, -1.2), sp(t + .045, 1.2)]), 5) }) })) }
  at('strawtop', 0, 0, 1, 0, () => within(shp('200,-50 1300,-50 1300,322', ea(X, 322, 248, 38, 0, 180), '200,322 200,-50'), stripes))
  within(shp([[200, 330], [X - 296, 330]], ea(X, 330, 296, 74, 180, 0), '1016,330 1300,330 1300,1400 200,1400 200,330'), stripes)
  ink(O(lipI), 7); ink(O(lipO), 8)
  // ice floats at the top, slices of lemon hang in the drink
  bold(() => { cube(X - 200, 602, 88, -14, 'K', 'M'); cube(X + 190, 606, 92, 12, 'K', 'M'); cube(X - 90, 634, 90, 6, 'K', 'M') }, 3)
  bold(() => { slice(X - 170, 866, 138, 'Y', 'S', 9, 1, 10); slice(X + 188, 1010, 116, 'Y', 'S', 9, 1, -8) }, 4)
  for (const [x, y, q] of [[X + 116, 766, 20], [X + 236, 720, 18], [X - 230, 1084, 20], [X - 128, 1126, 18], [X - 272, 702, 18], [X + 276, 836, 18]]) at('bubble', x, y, 1, 0, () => r('K', E(0, 0, q), 5))
  ink(O([[X + 306, 600], [X + 312, 680], [X + 312, 760]]), 5)
  // a slice on the rim
  bold(() => slice(X - 262, 296, 136, 'Y', 'S', 8, 1, 12), 5)
  // lemons in front: two whole ones with a leaf, and a half
  const lemon = (x, y, k, t, n = 10) => at('lemon', x, y, k, t, () => { bold(() => r('Y', B('-196,4 -186,-24 -160,-34 -110,-92 -20,-122 80,-104 144,-46 172,-24 184,2 170,28 142,48 78,106 -20,122 -110,92 -160,40 -186,30')), 6); for (const [u, v] of [[-80, -40], [-20, -76], [50, -60], [-40, -10], [24, -20], [-70, 40], [0, 40], [90, -10], [60, 34], [10, 84]].slice(0, n)) dot(u, v, 5, 4); ink(O('-130,30 -104,66 -60,94'), 5) })
  bold(() => { foil(180, 1194, 190, -128, 'G', .5); foil(190, 1190, 190, -70, 'G', .5) }, 3)
  lemon(226, 1280, .98, -14, 7); lemon(452, 1352, .96, 10)
  at('half', 1130, 1332, 1, -8, () => { bold(() => { r('Y', B('0,-128! 90,-116 168,-60 200,-22 222,0 200,24 168,62 90,116 0,128!')); }, 6); bold(() => slice(0, 0, 130, 'Y', 'S', 9, 1, 0), 5); ink(O('110,84 150,56 172,30'), 5) })
}),
scene('macarons', 'Macaron Pyramid', () => {
  pen(4, () => { each(5, i => r(i % 2 ? 'K' : 'S', Q(i * 300 - 10, -10, 310, 1250)))
    // the panels have a color and a small pattern of their own
    at('field', 0, 0, 1, 0, () => each(5, i => { if (i !== 2) r(i % 2 ? 'S' : 'K', RR(i * 300 + 46, 96, 208, 948, 36), 5) }))
    for (const i of [0, 1, 3, 4]) each(i % 4 ? 5 : 7, k => { const x = i * 300 + 150 + (k % 2 ? 48 : -48) * (i < 2 ? 1 : -1), y = 176 + k * 124; for (const t of [0, 90, 180, 270]) ink(PET(x, y, t, 9, 32, 14, .5), 2, true); dot(x, y, 4) }) })
  pen(5, () => r('L', Q(-10, 1160, 1520, 360)))
  bold(() => { r('E', vessel(750, '70,1290 58,1330 96,1370 250,1424', .22)); r('E', cyl(750, 1240, 640, 118, 1266)); r('E', E(750, 1240, 640, 118)); r('S', bumps(ea(750, 1238, 548, 82, 0, 350, 35), 56, 11, 0)); r('S', E(750, 1214, 300, 14)) }, 5)
  // seen from the side: two flat domes with ruffled feet, a band of filling between
  const mac = (x, y, kx, k, a, c, f, deco) => at('mac', x, y, [kx * k, k], a, () => {
    bold(() => {
      r(f, B('-104,-30 104,-30 110,-4 104,26 0,36 -104,26 -110,-4'))
      r(c, shp([[112, 22], [122, 38], [104, 60], [56, 74], [0, 78], [-56, 74], [-104, 60], [-122, 38], [-112, 22]], bumps([[-112, 22], [-60, 32], [0, 36], [60, 32], [112, 22]], 25, 9, .15, false)))
      r(c, shp([[-112, -22], [-122, -38], [-108, -64], [-60, -84], [0, -88], [60, -84], [108, -64], [122, -38], [112, -22]], bumps([[112, -22], [60, -12], [0, -8], [-60, -12], [-112, -22]], 25, 9, .15, false)))
    }, 3)
    ink(O('-114,-36 -60,-26 0,-22 60,-26 114,-36'), 4); ink(O('-112,42 -56,52 0,55 56,52 112,42'), 4)
    if (deco === 1) for (const [u, w] of [[-66, -52], [-36, -70], [-6, -48], [24, -68], [54, -50], [78, -60]]) ink(L([[u - 5, w], [u + 5, w + 3]]), 7)
    if (deco === 2) ink(O('-76,-50 -50,-72 -24,-46 2,-74 28,-46 54,-72 78,-50'), 6)
    if (deco === 3) ink(O('-86,-54 -56,-70 -20,-76'), 5)
    if (deco === 4) ink(B('0,-36! -26,-52 -20,-68 -6,-68 0,-60! 6,-68 20,-68 26,-52'), 5)
  })
  const C = 'PGYLOKR', F = 'SRSPSRS'
  bold(() => r('E', P('420,1190 720,640 780,640 1080,1190')), 0)
  each(5, j => { const n = 5 - j; for (const i of [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2) || b - a)) { const t = n > 1 ? (i / (n - 1) - .5) * 2 : 0, q = i * 3 + j * 2; mac(750 + (i - (n - 1) / 2) * 212, 1172 - j * 143 + 28 * (1 - t * t) * (n / 5), .93, 1.15, t * 3 + ({ '0,4': 8, '1,0': -7, '2,2': 8, '3,0': -6 }[j + ',' + i] || 0), j === 4 ? 'L' : C[q % 7], F[q % 7], [1, 3, 2, 0, 3][(i + j * 2) % 5]) } })
  bold(() => { foil(700, 496, 150, 176, 'G', .5); foil(800, 486, 150, 12, 'G', .5); at('sugar', 748, 456, [1, .76], -9, () => bloom(0, 0, 112, 6, 'P', 'Y', 12)) }, 3)
  // one leans against the tower and shows its face
  at('facing', 628, 1184, .96, -6, () => { const disc = (x, y, p, q) => bumps(ea(x, y, p, q, 0, 345, 24), 25, 8, .15)
    bold(() => { r('Y', disc(64, -20, 90, 86)); r('S', E(36, -12, 90, 88)); r('O', disc(0, 0, 94, 92)) }, 3)
    ink(O('-62,20 -70,-16 -48,-52 -14,-68'), 5); for (const [u, v, t] of [[-26, -26, 30], [14, -38, 120], [44, -8, 70], [22, 30, 10], [-20, 34, 150], [-44, 6, 80], [6, 0, 50]]) ink(L([pol(u, v, 7, t), pol(u, v, 7, t + 180)]), 7) })
  // one lies tipped over: we look on its top
  at('mac', 178, 1352, .94, -14, () => {
    const disc = (x, y, p, q) => bumps(ea(x, y, p, q, 0, 345, 24), 25, 8, .15)
    bold(() => { r('Y', disc(22, 66, 110, 72)); r('P', E(13, 38, 106, 74)); r('Y', disc(0, -8, 112, 76)) }, 3)
    ink(E(0, -12, 94, 60), 4); ink(O('-50,-14 -28,-34 -8,-6 14,-34 34,-6 54,-30'), 6)
  })
  // and somebody has bitten into this one
  at('lean', 1398, 1392, [.92, 1.08], -12, () => at('mac', 0, 0, 1, 0, () => { bold(() => {
    r('R', B('-104,-30 60,-30! 50,-6 62,28! 0,36 -104,26 -110,-4'))
    r('G', shp('66,30! 54,48 66,60! 56,68 50,87!', '50,87 0,91 -56,86 -106,70 -124,42 -112,22', bumps([[-112, 22], [-60, 32], [0, 36], [66, 30]], 25, 9, .15, false)))
    r('G', shp('-112,-22 -122,-38 -108,-60 -60,-77 0,-81 74,-76!', '74,-76 58,-67 58,-54 74,-46!', '74,-46 58,-36 56,-20 66,-12!', bumps([[66, -12], [0, -8], [-60, -12], [-112, -22]], 25, 9, .15, false))) }, 3)
    ink(O('-114,-36 -60,-26 0,-22 40,-24'), 4); ink(O('-104,52 -56,62 0,66 36,64'), 4)
    for (const [u, w] of [[-66, -48], [-36, -62], [-6, -44], [24, -60]]) ink(L([[u - 5, w], [u + 5, w + 3]]), 7) }))
}),
scene('popcorn', 'Movie Night Popcorn', () => {
  pen(5, () => { bg('L'); r('S', Q(300, 40, 940, 750)); r('E', Q(334, 144, 872, 612)); ink(L('990,144 990,756'), 4); ink(L('334,410 1206,410'), 4); r('S', E(990, 410, 192)); at('disc', 0, 0, 1, 0, () => r('K', E(990, 410, 156))); r('Y', B('914,336! 940,290 990,274 1050,290 1072,340 1050,386 1022,402! 1066,424 1082,476 1050,528 990,546 930,528 904,484! 950,470! 966,498 994,504 1024,490 1034,464 1014,436 974,428! 974,390! 1010,384 1026,354 1012,326 986,316 962,328 952,350!')) })
  pen(5, () => { for (const s of [0, 1]) at('drape', s * 1500, 0, [s ? -1 : 1, 1], 0, () => each(4, i => r(i % 2 ? 'P' : 'R', B(`${i * 88 - 20},-10! ${i * 88 + 88},-10! ${i * 82 + 96},400 ${i * 60 + 70},760 ${i * 84 + 90},1200! ${i * 84 - 14},1200! ${i * 60 - 8},760 ${i * 82},400`)))); each(6, i => r(i % 2 ? 'Y' : 'K', shp([[i * 250, -10], [i * 250 + 250, -10]], ea(i * 250 + 125, 60, 125, 90, 0, 180)))) })
  r('B', Q(-10, 1150, 1520, 370))
  at('reel', 1200, 1070, 1, 0, () => { bold(() => { r('E', E(24, 0, 240)); r('K', E(0, 0, 240)) }, 5); each(5, i => r('E', E(...pol(0, 0, 146, i * 72 - 90), 60))); r('Y', E(0, 0, 40)); dot(0, 0, 9) })
  // popped kernels: butterflies, folded ones, round ones, each with a bit of hull
  const pop = (x, y, q, a = 0, c = 'Y', v = 0) => at('pop', x, y, q / 100, a, () => {
    const k = (...l) => l.map(([u, w, z]) => z ? Object.assign([u, w], { corner: true }) : [u, w]), w = 7
    // a piece is one area: its folds run round the lobes and end inside
    if (v === 0) { const o = bumps(ea(0, 0, 92, 74, 0, 330), 104, 44, .4); bold(() => { r(c, o); r('B', B('-26,66! 0,54 30,60 40,84 6,100 -28,90')) }, 3); short(o, () => { ink(O('-70,-30 -44,-52 -14,-44 -4,-14'), w); ink(O('18,-52 26,-20 60,-14 74,8'), w); ink(O('-54,22 -30,34 -4,26'), w) }) }
    if (v === 1) { const o = B(k([-80, -60, 1], [-78, -104], [-20, -122], [24, -98, 1], [70, -114], [116, -70], [100, -8, 1], [120, 44], [84, 96], [20, 98, 1], [-34, 114], [-96, 88], [-100, 24, 1], [-126, -20], [-108, -56])); bold(() => r(c, o), 3); short(o, () => { ink(O('22,-84 10,-48 -26,-36 -34,-4'), w); ink(O('70,6 34,2 10,22 14,56'), w); ink(O('-76,-2 -52,14 -48,44'), w) }) }
    if (v === 2) { const o = bumps(ea(0, 0, 88, 84, 0, 330), 62, 24, .3); bold(() => r(c, o), 3); short(o, () => { ink(O('-56,-20 -34,-50 0,-48 16,-20 -2,4'), w); ink(O('46,-38 60,-2 42,34'), w) }) }
  })
  const X = 600, heap = [[400, 640], [520, 610], [640, 596], [770, 620], [822, 640], [440, 520], [570, 490], [700, 500], [810, 540], [384, 590], [500, 400], [630, 380], [750, 420], [580, 290], [690, 300]]
  heap.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => pop(x, y, 72 + (i % 4) * 9, i * 47, 'OSYSOOSYYSYSOOS'[i], i % 3))
  pop(442, 690, 82, 30, 'Y', 1); pop(552, 712, 78, 80, 'O', 2); pop(676, 706, 88, 200, 'S', 1); pop(774, 690, 80, 110, 'Y', 1)
  const e = (y, w, h, a) => ea(X, y, w, h, a, a)[0], tub = (a, b) => shp(ea(X, 700, 318, 74, a, b), [e(700, 318, 74, b), e(1330, 226, 56, b)], ea(X, 1330, 226, 56, b, a), [e(1330, 226, 56, a), e(700, 318, 74, a)])
  // four narrow stripes on each side of a broad one, which holds the badge
  const cut = [-1, -.87, -.74, -.61, -.48, .48, .61, .74, .87, 1].map(v => Math.acos(v) * 180 / Math.PI)
  bold(() => { each(9, i => r(i % 2 ? 'S' : 'R', tub(cut[i], cut[i + 1]))) }, 6)
  // the rim: soft at both ends, its scallops get narrower and flatter towards the sides
  const hem = [0, 32, 56, 78, 102, 124, 148, 180]
  bold(() => r('K', shp(ea(X, 692, 322, 78, 180, 0), [[X + 322, 692], [X + 326, 708], [X + 318, 730]], ...Array.from({ length: 7 }, (_, i) => { const p = e(730, 318, 76, hem[i]), q = e(730, 318, 76, hem[i + 1]), d = Math.min(34, Math.abs(p[0] - q[0]) * .32); return [p, [(p[0] * .8 + q[0] * .2), (p[1] * .8 + q[1] * .2) + d * .72], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + d], [(p[0] * .2 + q[0] * .8), (p[1] * .2 + q[1] * .8) + d * .72], q] }), [[X - 318, 730], [X - 326, 708], [X - 322, 692]])), 4)
  bold(() => r('Y', B(Array.from({ length: 24 }, (_, i) => pol(X, 1070, i % 2 ? 112 : 101, i * 15)))), 3); r('K', E(X, 1070, 68)); r('Y', STAR(X, 1073, 54, 5, .5))
  at('specs', 1156, 1350, 1, -6, () => { bold(() => {
    // the open side pieces lead back from the hinges
    at('temple', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('P', B([[262, -56, 1], [240, -128], [216, -200], [200, -222], [172, -222], [166, -200], [186, -128], [212, -56, 1]].map(([u, v, k]) => k ? Object.assign([s * u, v], { corner: true }) : [s * u, v]))) }); r('P', P('-250,-70 250,-70 262,-20 236,72 70,80 26,6 -26,6 -70,80 -236,72 -262,-20')); }, 4); r('R', B('-218,-40! -44,-40! -84,48! -206,44!')); r('K', B('44,-40! 218,-40! 206,44! 84,48!')) })
  at('ticket', 216, 1362, 1, -14, () => { const t = P('-170,-66 170,-66 170,-22 148,0 170,22 170,66 -170,66 -170,22 -148,0 -170,-22'); at('t', 30, -56, 1, 16, () => bold(() => r('P', t), 4)); bold(() => r('Y', t), 4); ink(L('96,-60 96,60'), 4); at('tstar', -30, 0, 1, 0, () => r('R', STAR(0, 0, 44, 5, .5), 5)) })
  pop(830, 1392, 66, 10, 'Y', 0); pop(700, 1404, 56, 50, 'O', 2); pop(1396, 1388, 66, 0, 'Y', 1); pop(474, 1398, 62, 20, 'Y', 0)
  // two pieces spill over the ends of the rim
  pop(300, 676, 66, 200, 'S', 1); pop(902, 684, 62, 100, 'O', 1)
}),
scene('picnichamper', 'Picnic Hamper', () => {
  pen(4, () => { bg('K'); cloud(1120, 170, .9, 'S'); cloud(470, 250, .6, 'S', 2); land('M', '-10,560 300,470 700,540 1100,450 1510,540'); land('Y', '-10,680 400,620 900,680 1510,620'); each(2, i => tree2([1310, 1420][i], [590, 610][i], [90, 64][i])) })
  function tree2(x, y, q) { r('B', Q(x - 9, y - 20, 18, 60)); r('G', B([[-1, .3], [-1.1, -.2], [-.8, -.66], [-.44, -.7], [-.1, -1.06], [.42, -.9], [.6, -.6], [1, -.4], [1.06, .16], [.7, .52], [.1, .44], [-.5, .56]].map(([u, w]) => [x + u * q, y - q * .7 + w * q]))) }
  pen(5, () => { r('B', B('-20,930! -20,-20! 150,-20! 140,300 148,620 176,790 226,880 280,930!')); for (const t of ['40,60 50,300 36,560', '96,180 90,420 104,700', '20,640 30,760 14,850']) ink(O(t), 4); r('M', bumps('200,-60 560,-60 590,40 480,120 330,140 220,80', 84, 26)); r('G', bumps('-60,-60 260,-60 380,40 330,150 230,190 160,270 40,300 -60,250', 88, 28)); for (const [x, y, z] of [[70, 80, 0], [190, 40, 20], [270, 120, -10], [130, 180, 10], [30, 210, 0], [420, 60, 10]]) ink(O([[x - 40, y + 6], [x - 22, y - 18], [x, y - 4 + z / 5], [x + 22, y - 20], [x + 42, y + 2]]), 5); for (const [x, y, l, a] of [[296, 176, 112, 70], [180, 268, 112, 96]]) foil(x, y, l, a, 'G', .66) })
  // a low hedge runs behind the cloth
  const hedge = () => r('G', shp('-20,930 -20,862', bumps('-20,862 380,846 800,850 1200,842 1520,860', 92, 26, .5, false), '1520,860 1520,930 -20,930'))
  pen(5, () => {
    ink(O('116,760 130,830 160,880'), 4)
    const stem = (t, x, y, l) => { ink(O(t), 9); for (const [u, v, a] of l) r('M', PET(u, v, a, 0, 84, 42, .45)) }
    each(3, () => r('M', Q(-900, 0, 9, 9))) // (out of sight; they keep the count)
    hedge()
    // two flowers stand before the hedge, at the edge of the cloth
    at('flowers', 0, 0, 1, 0, () => { stem('1288,800 1294,846 1292,900', 1262, 730, [[1292, 888, -156]]); stem('1414,740 1410,810 1416,900', 1384, 650, [[1414, 884, -150], [1416, 888, -34]]) })
    at('open', 1414, 708, 1, 0, () => { r('S', bumps(ea(0, 0, 54, 52, 0, 320, 8), 42, 17, 0)); for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) ink(L([pol(0, 0, 32, i * 45 + 20), pol(0, 0, 44, i * 45 + 20)]), 4); r('Y', E(0, 0, 22)) })
    // one seen from the side
    at('bud', 1286, 796, .9, -8, () => { r('R', B('-34,4! -54,-50 -44,-100! -20,-76 0,-112! 20,-76 44,-100! 54,-50 34,4! 0,16')); ink(O('0,-84 -3,-56 0,-34'), 4); r('G', B('-42,-10! -20,-16 0,-34! 20,-16 42,-10! 30,24 0,38 -30,24')) })
    })
  for (const [x, y] of [[60, 884], [320, 876]]) ink(O([[x - 16, y - 12], [x - 6, y + 4], [x, y - 20], [x + 8, y + 4], [x + 20, y - 10]]), 4)
  at('under', 0, 0, 1, 0, () => r('S', Q(-10, 890, 1520, 630), 5)); pen(5, () => cloth('S', 'R', 890, 9, 4, 750, 1510, 2300, 1560)); ink(L('-10,890 1510,890'), 6)
  const X = 780, BW = y => 400 - (y - 840) * .16
  bold(() => { r('B', T('392,850 408,560 560,380 780,330 1000,380 1152,560 1168,850', [24, 24, 24, 24, 24, 24, 24])) }, 5)
  each(17, i => { const u = .07 + i * .0535, { p, t } = along([[392, 850], [408, 560], [560, 380], [780, 330], [1000, 380], [1152, 560], [1168, 850]], u); ink(L([[p[0] - t[1] * 20 - t[0] * 9, p[1] + t[0] * 20 - t[1] * 9], [p[0] + t[1] * 20 + t[0] * 9, p[1] - t[0] * 20 + t[1] * 9]]), 5) })
  bold(() => r('B', E(X, 850, 404, 92)), 5)
  at('bottle', 930, 860, 1, 9, () => { bold(() => { r('G', B('-72,0! -72,-250 -60,-310 -28,-360 -24,-440! 24,-440! 28,-360 60,-310 72,-250 72,0!')); r('R', RR(-30, -500, 60, 84, 14)) }, 4); r('S', shp('-72,-220 0,-206 72,-220', '72,-220 72,-70', '72,-70 0,-56 -72,-70', '-72,-70 -72,-220')); r('L', E(0, -140, 34, 36)); ink(O('-46,-250 -38,-296 -16,-336'), 5) })
  at('bread', 640, 860, 1, -13, () => { const o = B('-76,40! -80,-300 -56,-420 0,-470 56,-420 80,-300 76,40!'); bold(() => r('O', o), 4); each(4, i => r('Y', B([[-50, -330 + i * 92], [0, -384 + i * 92], [52, -400 + i * 92], [44, -360 + i * 92], [-6, -326 + i * 92]]))) })
  at('bread', 520, 880, .84, -30, () => { bold(() => r('O', B('-76,40! -80,-300 -56,-420 0,-470 56,-420 80,-300 76,40!')), 4); each(3, i => r('Y', B([[-50, -330 + i * 92], [0, -384 + i * 92], [52, -400 + i * 92], [44, -360 + i * 92], [-6, -326 + i * 92]]))) })
  at('moregrapes', 992, 800, 1, 0, () => bold(() => { for (const [x, y] of [[30, 20], [20, 40], [-20, 40]]) r('L', E(x, y, 36)) }, 3))
  at('grapes', 992, 800, 1, 0, () => { bold(() => { foil(-10, -80, 130, -50, 'G', .8, true); for (const [x, y] of [[-70, -50], [-14, -66], [44, -50], [88, -20], [-96, 0], [-44, -6], [14, -8], [62, 24], [-66, 46], [-10, 46], [34, 62]]) { r('L', E(x, y, 36)) } }, 3); for (const [x, y] of [[-14, -66], [44, -50], [-44, -6], [14, -8], [62, 24], [-10, 46]]) ink(arcs(x, y, 20, 20, 190, 270), 4) })
  const apple = (x, y, k, c) => at('apple', x, y, k, 0, () => { bold(() => r(c, B('0,-66! 40,-92 92,-70 104,0 76,72 34,96 0,84 -34,96 -76,72 -104,0 -92,-70 -40,-92')), 4); ink(O('0,-60 6,-96 24,-124'), 10); foil(10, -92, 130, -20, 'G', .66); ink(O('-70,-10 -66,-42 -44,-58'), 5) })
  apple(780, 800, .92, 'R'); apple(668, 836, .78, 'G')
  const body = shp(ea(X, 850, 404, 92, 180, 0), [[X + 404, 850], [X + 340, 1230]], ea(X, 1230, 340, 80, 0, 180), [[X - 340, 1230], [X - 404, 850]])
  bold(() => r('B', body), 6)
  within(body, () => { const f = (t, y) => { const a = t * Math.PI / 180, k = (y - 850) / 380, w = 404 - 64 * k; return [X + w * Math.sin(a), y + (92 - 12 * k) * Math.cos(a)] }
    each(6, j => each(8, i => { const a = -90 + i * 24 - (j % 2 ? 12 : 0); if (Math.min(90, a + 24) - Math.max(-90, a) >= 6) r('B', Q(-900, 0, 9, 9)) })) // (out of sight; they keep the count)
    // four rows of wide willow strands; each passes over one upright stake and ends behind the next
    const top = 888, h = 87, posts = j => j % 2 ? [-36, 0, 36] : [-54, -18, 18, 54], g = 5.5
    at('post', 0, 0, 1, 0, () => each(4, j => { for (const a of posts(j)) r('B', P([f(a - g, top + j * h), f(a + g, top + j * h), f(a + g, top + j * h + h), f(a - g, top + j * h + h)])) }))
    at('strand', 0, 0, 1, 0, () => each(4, j => { const y0 = top + j * h, y1 = y0 + h, e = [-92, ...posts(j).flatMap(a => [a - g, a + g]), 92]; for (let i = 0; i < e.length; i += 2) { const u = e[i], v = e[i + 1], n = [[u, 3], [u + (v - u) * .25, -5], [(u + v) / 2, -7], [v - (v - u) * .25, -5], [v, 3]]
      r(j % 2 ? 'O' : 'Y', shp(n.map(([k, d]) => f(k, y0 + d)), n.reverse().map(([k, d]) => f(k, y1 - d))))
      for (const [k, s] of [[u + 3.4, 1], [v - 3.4, -1]]) if (Math.abs(k) < 62) ink(O([f(k, y0 + 24), f(k + s, y0 + h / 2), f(k, y1 - 24)]), 4) } })) })
  ink(body, 6)
  bold(() => r('O', shp(ea(X, 836, 416, 96, 180, 0), [[X + 416, 836], [X + 414, 884]], ea(X, 884, 414, 96, 0, 180), [[X - 414, 884], [X - 416, 836]])), 5)
  // the binding: every turn is closed
  for (const q of [-368, -310, 310, 368]) { const g = q => { const a = Math.acos(Math.max(-1, Math.min(1, q / 416))) * 180 / Math.PI; return a }, [x, y] = ea(X, 836, 416, 96, g(q), g(q))[0], [u, v] = ea(X, 884, 414, 96, g(q + 14), g(q + 14))[0]; ink(O([[x, y], [(x + u) / 2 + 4, (y + v) / 2], [u, v]]), 5) }
  // a checked cloth lines the basket, folds over the rim and hangs down in a corner
  { const rim = ea(780, 838, 416, 96, 136, 44), top = [...rim].reverse()
    bold(() => r('S', shp([rim[0], [500, 858]], '500,858 560,836 620,858 690,838 760,866 830,844 900,866 970,838 1062,862', [[1062, 862], top[0]], top)), 4); for (const t of ['620,862 630,884 626,908', '760,870 768,894 762,920', '900,870 906,892 900,912']) ink(O(t), 4)
    const nap = shp(rim, [rim.at(-1), [1050, 960], [970, 1030], [900, 1108], [842, 1160], [800, 1236]], [[800, 1236], [746, 1168], [690, 1112], [610, 1034], [520, 966], rim[0]])
    bold(() => r('S', nap), 5)
    within(nap, () => { const c = 84, d1 = [-.68 * c, -.73 * c], d2 = [.62 * c, -.78 * c]; each(9, i => each(9, j => { if ((i + j) % 2) return; const p = (a, b) => [800 + a * d1[0] + b * d2[0], 1236 + a * d1[1] + b * d2[1]]; r('M', P([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)])) })) }); ink(nap, 6) }
  at('melon', 285, 1330, 1, -6, () => { bold(() => { r('G', shp('-252,-90 252,-90', ea(0, -90, 252, 240, 0, 180))); r('S', shp('-216,-90 216,-90', ea(0, -90, 216, 203, 0, 180))); r('R', shp('-178,-90 178,-90', ea(0, -90, 178, 166, 0, 180))) }, 4); for (const [x, y, t] of [[-110, -46, 20], [-40, -52, 0], [40, -46, -10], [110, -50, -20], [-70, 6, 14], [6, 10, 0], [76, 4, -14]]) ink(PET(x, y, 90 + t, -14, 14, 14, .6), 2, true) })
  at('snack', 1218, 1292, .98, 0, () => { bold(() => { r('E', E(0, 110, 254, 82)) }, 4); ink(arcs(0, 106, 206, 58, 10, 170), 4); bold(() => { r('S', B('-168,128! -172,92! 172,92! 168,128! 150,144! -150,144!')); r('R', B('-164,66! 164,66! 172,84 164,104! -164,104! -172,84')); r('G', B('-176,40! 176,40! 190,62 166,78 130,64 96,86 58,66 14,88 -30,66 -74,88 -112,66 -150,82 -190,62')); r('O', B('-172,48! -176,10! 0,-160! 176,10! 172,48!')) }, 4); r('S', P('-136,4 0,-126 136,4')); ink(L('-172,14 172,14'), 5); for (const [x, y] of [[-46, -26], [20, -60], [50, -20], [-10, -14]]) ink(L([[x - 5, y], [x + 5, y + 2]]), 6) })
}),
scene('cookiejar', 'Cookie Jar', () => {
  pen(4, () => { bg('M'); each(15, () => r('S', Q(-900, 0, 9, 9))) // (out of sight; they keep the count)
    // glazed tiles in two colors, a small flower on every other one
    at('tile', 0, 0, 1, 0, () => each(4, j => each(8, i => r((i + j) % 2 ? 'M' : 'Y', Q([-20, 187, 375, 562, 750, 937, 1125, 1312][i], 254 + j * 214, [207, 188, 187, 188, 187, 188, 187, 208][i], 214)))))
    for (const [x, y] of [[1218, 361], [1406, 575], [1031, 575], [93, 361]]) { for (const t of [45, 135, 225, 315]) ink(PET(x, y, t, 12, 46, 18, .5), 2, true); dot(x, y, 6) } r('B', Q(-10, 210, 1520, 44)) })
  pen(5, () => { at('tin', 1230, 210, 1, 0, () => { r('R', cyl(0, -134, 108, 10, -6, 108, 9)); r('S', shp(ea(0, -160, 120, 20, 180, 360), ea(0, -122, 120, 14, 0, 180))); ink(arcs(0, -160, 120, 20, 0, 180), 5); at('label', 0, -56, 1, 0, () => r('Y', E(0, 0, 58, 30))) }); at('mugg', 190, 210, 1, 0, () => { r('U', T('70,-120 140,-120 140,-40 66,-36', [18, 18, 18, 18])); r('U', shp(ea(0, -146, 90, 20, 180, 360), '90,-146 84,-30 66,-4', ea(0, -4, 66, 9, 0, 180), '-66,-4 -84,-30 -90,-146')); at('mugtop', 0, 0, 1, 0, () => r('K', E(0, -146, 90, 20))) }) })
  r('P', Q(-10, 1110, 1520, 410));
  bold(() => { r('K', vessel(1322, '148,742 128,1212', .16, true)) }, 5); r('S', vessel(1322, '145,812 130,1174', .15)); at('milktop', 0, 0, 1, 0, () => r('S', E(1322, 812, 145, 22))); ink(E(1322, 742, 148, 24), 6); dot(1470, 743, 7)
  const X = 560, inner = shp(ea(X, 530, 282, 12, 180, 0), '842,530 936,630 980,750 978,1000 974,1094', sea(X, 1094, 414, 192, 0, 180, .66), '146,1094 142,1000 140,750 184,630 278,530')
  bold(() => r('K', shp(ea(X, 430, 270, 40, 180, 0), '830,430 844,520', '844,520 958,592 1006,740 1004,1010 1000,1106', sea(X, 1106, 440, 200, 0, 180, .66), '120,1106 116,1010 114,740 162,592 276,520', '276,520 290,430')), 7)
  const cookie = (x, y, q, a, c = 'O', bite = false, sy = 1) => at('cookie', x, y, [q / 100, q / 100 * sy], a, () => { r(c, bite ? B([...ea(0, 0, 100, 98, -30, 240, 14).map((p, i, l) => i && i < l.length - 1 ? p : Object.assign(p, { corner: true })), [-48, -50], [-20, -34], Object.assign([4, -44], { corner: true }), [18, -14], [44, -8], Object.assign([60, -26], { corner: true }), [72, -28]]) : lump(0, 0, 100, 98, 14, .009)); for (const [u, w, z] of [[-50, -30, 24], [18, 34, 24], [44, -36, 24], [-42, 42, 23]]) if (!bite || w > 10) at('chip', u, w, 1, u, () => r('B', B([[-z, -z * .2], [-z * .2, -z * .9], [z * .9, -z * .4], [z * .7, z * .7], [-z * .5, z * .8]]), 5)) })
  // one seen from the side: thick, a little domed, lying on the bottom of the jar
  const flat = (x, y, a, c) => at('cookie', x, y, 1, a, () => { r(c, B('-108,2 -104,-24 -70,-40 0,-46 70,-40 104,-24 108,2 100,30 66,40 0,42 -66,40 -100,30')); for (const [u, w] of [[-66, -8], [-16, 12], [32, -16], [74, 10]]) at('chip', u, w, 1, u, () => r('B', B('-20,-4 -4,-17 18,-9 15,14 -10,16'), 5)) })
  within(inner, () => { for (const [i, [x, y, q, a, sy]] of [[330, 690, 104, 20, .8], [520, 670, 108, 80, .9], [716, 704, 106, -30, .82], [250, 800, 112, 0, 1], [430, 800, 116, 50, .9], [630, 796, 114, 120, 1], [810, 810, 110, 30, .92], [240, 960, 116, 70, .94], [420, 950, 118, 10, 1], [602, 944, 118, 200, .92], [796, 965, 114, 100, 1], [270, 1120, 116, 30, 1], [450, 1110, 118, 160, .94], [640, 1110, 116, 60, 1], [816, 1124, 110, 0, .96], [326, 1226, 0, 5], [552, 1236, 0, -2], [784, 1228, 0, -7]].entries()) { if (!q) { flat(x, y, a, 'SOY'[i - 15]); continue } cookie(x, y, q, a, 'SOYOYSOYSOYOYSOSOY'[i], false, Math.max(.95, sy)); for (const [u, v] of { 1: [[570, 652]], 4: [[352, 802]] }[i] ?? []) at('chipb', u, v, 1, u, () => r('B', B([[-22, -4], [-4, -20], [19, -9], [15, 15], [-11, 17]]), 5)) } }); ink(O('880,600 926,668 946,750'), 6); ink(O('952,800 954,850'), 6); ink(O('224,612 192,668 178,716'), 6)
  bold(() => { r('R', shp(ea(X, 380, 300, 46, 180, 360), ea(X, 440, 300, 46, 0, 180))); r('R', shp([[X - 278, 380], [X - 256, 280], [X - 130, 232], [X, 224], [X + 130, 232], [X + 256, 280], [X + 278, 380]], ea(X, 384, 278, 42, 0, 180))); }, 6); ink(O('350,330 380,280 440,258'), 5)
  { const lid = shp([[X - 278, 380], [X - 256, 280], [X - 130, 232], [X, 224], [X + 130, 232], [X + 256, 280], [X + 278, 380]], ea(X, 384, 278, 42, 0, 180)); within(lid, () => { r('S', shp(ea(X, 336, 290, 42, 180, 0), ea(X, 420, 290, 42, 0, 180))); for (const a of [30, 50, 70, 90, 110, 130, 150]) { const [x, y] = ea(X, 361, 280, 42, a, a)[0]; dot(x, y, 10, 9) } }); ink(lid, 6) }
  bold(() => r('Y', E(X, 190, 64, 50)), 6); ink(arcs(X, 190, 40, 30, 200, 260), 4)
  // a ribbon round the neck, with a tag
  bold(() => { r('P', shp(ea(X, 484, 290, 46, 180, 0), [[X + 290, 484], [X + 294, 510], [X + 290, 538]], ea(X, 538, 290, 46, 0, 180), [[X - 290, 538], [X - 294, 510], [X - 290, 484]])) }, 4)
  at('bow', 440, 566, 1.25, 6, () => bold(() => { r('P', B('0,0! -50,-46 -110,-44 -104,20 -56,26')); r('P', B('0,0! 50,-46 110,-44 104,20 56,26')); r('P', B('-12,6! -34,60 -46,150! 46,150! 34,60 12,6!')); r('Y', E(0, 4, 24, 26)) }, 3))
  at('tag', 446, 744, .98, 6, () => { bold(() => r('M', B('0,84! -84,10 -76,-50 -30,-60 0,-28! 30,-60 76,-50 84,10')), 4); at('heart', 0, 0, 1, 0, () => r('R', B('0,54! -54,4 -48,-32 -24,-36 0,-8! 24,-36 48,-32 54,4'))) })
  ink(O('1010,1344 1070,1352 1136,1346'), 4); ink(O('1170,1354 1240,1360 1310,1352'), 4)
  at('ginger', 1150, 1228, 1,  6, () => { const man = B('0,-360 70,-336 92,-270 62,-206! 130,-214 196,-226 226,-186 196,-144 120,-128 84,-112! 90,-40 112,30 124,76 108,104! 44,104! 28,60 0,0! -28,60 -44,104! -108,104! -124,76 -112,30 -90,-40 -84,-112! -120,-128 -196,-144 -226,-186 -196,-226 -130,-214 -62,-206! -92,-270 -70,-336'); bold(() => r('B', B('0,-360 70,-336 92,-270 62,-206! 130,-214 196,-226 226,-186 196,-144 120,-128 84,-112! 90,-40 112,30 124,76 108,104! 44,104! 28,60 0,0! -28,60 -44,104! -108,104! -124,76 -112,30 -90,-40 -84,-112! -120,-128 -196,-144 -226,-186 -196,-226 -130,-214 -62,-206! -92,-270 -70,-336')), 6); eye(-30, -290, 10); eye(30, -290, 10); ink(O('-34,-250 0,-228 34,-250'), 7); r('Y', E(0, -108, 21)); r('Y', E(0, -46, 21))
    // icing at the wrists, the ankles and on the brow, and a knitted scarf
    at('icing', 0, 0, 1, 0, () => within(man, () => { for (const s of [-1, 1]) { r('S', B([[142, -250], [150, -218], [136, -194], [150, -170], [138, -146], [144, -110], [184, -110], [178, -146], [190, -170], [176, -194], [190, -218], [182, -250]].map(([u, w]) => [s * u, w]))); r('S', B([[20, 46], [44, 40], [62, 52], [82, 38], [102, 50], [136, 38], [150, 120], [90, 126], [20, 120]].map(([u, w]) => [s * u, w]))) } r('S', B('-110,-300 -70,-306 -46,-322 -20,-312 0,-326 22,-312 46,-324 70,-306 110,-300 110,-400 -110,-400')) }))
    at('scarf', 0, 0, 1, 0, () => { bold(() => { r('R', B('30,-186! 78,-196 104,-120 112,-74! 62,-62! 52,-120')); r('R', B('-74,-222! 0,-200 74,-222! 88,-198 78,-172! 0,-150 -78,-172! -88,-198')) }, 3); for (const [u, k] of [[-46, -5], [0, 0], [46, 5]]) ink(O([[u, -188 + (u ? 0 : 2)], [u + k, -178], [u + k, -170]]), 5); ink(L('64,-126 72,-96'), 5); ink(L('88,-130 94,-102'), 5) }) })
  // a plate with its rim and its well, and two cookies lying flat on it, one bitten
  bold(() => r('U', E(420, 1410, 330, 54)), 4); at('well', 0, 0, 1, 0, () => r('K', E(420, 1409, 256, 36), 5))
  const lying = (x, y, c, c2, bite) => at('lying', x, y, 1, 0, () => {
    bold(() => { r(c2, cyl(0, 0, 100, 32, 34, 98, 32)); r(c, bite ? B([...ea(0, 0, 100, 32, -34, 236, 14).map((p, i, l) => i && i < l.length - 1 ? p : Object.assign(p, { corner: true })), [-44, -16], Object.assign([-20, -14], { corner: true }), [-8, 0], Object.assign([22, 0], { corner: true }), [40, 6], Object.assign([62, -6], { corner: true })]) : E(0, 0, 100, 32)) }, 3)
    for (const [u, v] of bite ? [[-58, -4], [-14, 16], [44, 17]] : [[-54, -4], [-6, -15], [48, -8], [-20, 13], [34, 15]]) ink(B([[-13, 0], [-4, -6], [11, -4], [13, 4], [-6, 6]].map(([a, b]) => [u + a, v + b])), 3, true)
    for (const u of [-52, 8, 60]) ink(E(u, 17 + 32 * (1 - (u / 100) ** 2) ** .5, 8, 6), 2, true)
  })
  lying(296, 1360, 'O', 'Y'); each(2, () => at('lying', 0, 0, 1, 0, () => {}))
  // the bitten one lies half on the other, half on the plate: its thickness, its face, the bite at the right with three teeth marks
  at('bitten', 446, 1342, 1.22, 11, () => { bold(() => { r('S', cyl(0, 0, 100, 34, 30, 98, 34))
      r('Y', B([...ea(0, 0, 100, 34, 22, 300, 16).map((p, i, l) => i && i < l.length - 1 ? p : Object.assign(p, { corner: true })), [40, -18], Object.assign([58, -14], { corner: true }), [50, -2], Object.assign([72, 0], { corner: true }), [68, 10]])) }, 3)
    for (const [u, v] of [[-62, -4], [-26, -18], [-20, 10], [20, 18], [14, -8]]) ink(B([[-13, 0], [-4, -6], [11, -4], [13, 4], [-6, 6]].map(([a, b]) => [u + a, v + b])), 3, true) })
}),
scene('spicemarket', 'Spice Market', () => {
  pen(4, () => { bg('K'); r('L', Q(100, 230, 1300, 700)); r('B', Q(100, 560, 1300, 30))
    for (const [x, w, h, c, lid] of [[540, 92, 150, 'Y', 1], [646, 84, 196, 'G', 0], [744, 90, 128, 'R', 1], [846, 86, 176, 'O', 0], [944, 88, 140, 'P', 1]]) { r(c, B([[x - w / 2, 560], [x - w / 2, 560 - h * .72], [x - w * .32, 560 - h], [x + w * .32, 560 - h], [x + w / 2, 560 - h * .72], [x + w / 2, 560]].map((p, k) => Object.assign(p, { corner: k !== 1 && k !== 4 })))); r('S', RR(x - w * .38, 560 - h - 34, w * .76, 36, 9)); if (lid) r('S', Q(x - w * .3, 560 - h * .52, w * .6, 44)); else for (const t of [.25, .42]) ink(O([[x - w * .4, 560 - h * t], [x, 560 - h * t + 8], [x + w * .4, 560 - h * t]]), 4) } })
  at('ground', 0, 0, 1, 0, () => r('L', Q(-10, 1226, 1520, 290), 5));
  pen(5, () => { r('B', Q(70, 200, 56, 1100)); r('B', Q(1374, 200, 56, 1100)); r('B', Q(40, 190, 1420, 102)) })
  pen(5, () => { each(9, i => { const a = i * 160 + 30, t = 130 + i * 138; r(i % 2 ? 'S' : 'R', shp([[t, -10], [t + 138, -10]], [[t + 138, -10], [a + 160, 200]], ea(a + 80, 200, 80, 62, 0, 180), [[a, 200], [t, -10]])) }) })
  const rope = (x, y, n, c) => { ink(L([[x, 292], [x, y]]), 8); bold(() => { each(n, i => { const s = i % 2 ? 1 : -1, yy = y + i * 31; r(c, B([[x, yy], [x + s * 34, yy + 4], [x + s * 62, yy + 36], Object.assign([x + s * 66, yy + 92], { corner: true }), [x + s * 34, yy + 72], [x + s * 6, yy + 34]]), 5) }) }, 1); r('G', E(x, y - 4, 22, 17)) }
  rope(226, 334, 5, 'R')
  // a loose bunch of chillies tied at the stems
  at('bunch', 1250, 340, .82, 0, () => { ink(L('0,-54 0,0'), 8); bold(() => { for (const [t, l] of [[58, 1], [-58, 1], [30, 1.1], [-30, 1.1], [0, 1.2]]) at('chi', 0, 0, l, t, () => r('R', B('-10,14! -28,44 -25,94 6,150! 30,96 28,44 10,14!'))); r('G', B('-26,-6 0,-20 26,-6 30,18 0,26 -30,18')) }, 3); ink(L('-20,6 20,6'), 4) })
  // garlic plaited on one string, bulbs left and right of it
  { const X = 392; ink(O([[X, 292], [X + 3, 380], [X, 470]]), 7);
    const bulb = (y, t, k = 1) => at('bulb', X, y, k, t, () => { bold(() => r('S', B('-7,0! -8,22 -38,44 -42,72 -22,94 0,98 22,94 42,72 38,44 8,22 7,0!'), 5), 1); ink(O('12,44 20,64 12,84'), 4) })
    bulb(322, 62, .8); bulb(336, -62, .8); bulb(374, 62, .8); bulb(404, -62, .8); bulb(456, 0, .9) }
  at('lamp', 1060, 392, .8, 0, () => { ink(L('0,-116 0,-70'), 8); bold(() => { r('Y', B('-26,-70! 26,-70! 60,-20! -60,-20!')); r('O', B('-60,-20! 60,-20! 76,50 44,120! -44,120! -76,50')); r('Y', B('-48,120! 48,120! 20,156 -20,156')) }, 3); ink(O('-20,-14 -28,50 -16,114'), 4); ink(O('20,-14 28,50 16,114'), 4) })
  bold(() => { r('B', Q(60, 850, 1380, 54)) }, 4); r('P', Q(80, 904, 1340, 420)); each(3, i => ink(L([[82, 990 + i * 90], [1418, 990 + i * 90]]), 4))
  const bowl = (x, w, c, c2, tex) => at('bowl', x, 850, w / 150, 0, () => { bold(() => { r(c, B('-136,-94! -72,-150 -30,-222 0,-244 30,-222 72,-150 136,-94! 0,-30')); r(c2, shp(ea(0, -96, 150, 30, 180, 0), '150,-96 124,-30 60,0', '60,0 -60,0', '-60,0 -124,-30 -150,-96')) }, 4); tex(); ink(O('-96,-34 -64,-22 -32,-32 0,-18 32,-32 64,-22 96,-34'), 5) })
  bowl(226, 118, 'Y', 'U', () => { for (const [u, w] of [[-30, -180], [10, -200], [40, -150], [-60, -130], [0, -130], [70, -118]]) dot(u, w, 5) })
  bowl(494, 108, 'G', 'P', () => { for (const [u, w, t] of [[-30, -170, 40], [16, -196, 100], [44, -140, 20], [-50, -120, 0], [6, -130, 60]]) ink(PET(u, w, t, 0, 24, 12, .5), 3, true) })
  bowl(1268, 122, 'R', 'M', () => { ink(O('-60,-120 -30,-180 0,-220'), 4); ink(O('-10,-110 20,-150 26,-196'), 4) })
  at('scale', 878, 850, .92, 0, () => { bold(() => { r('Y', vessel(0, '14,-300 14,-60 34,-40 90,-6', .16)); r('Y', E(0, -312, 24)); r('Y', B('-190,-262! -100,-282 0,-262 100,-282 190,-262! 100,-250 0,-228 -100,-250')) }, 3); for (const s of [-1, 1]) { ink(L([[s * 180, -262], [s * 180 - 62, -110]]), 5); ink(L([[s * 180, -262], [s * 180 + 62, -110]]), 5); bold(() => { r('O', B([[s * 180 - 48, -112], [s * 180, -150], [s * 180 + 48, -112]])); r('Y', shp([[s * 180 - 76, -110], [s * 180 + 76, -110]], ea(s * 180, -110, 76, 48, 0, 180))) }, 3) } })
  // open sacks, each of its own cut and cloth
  const sack = (x, y, kx, ky, a, inside, cloth, c = 'S', rim = 'S') => at('sack', x, y, [kx, ky], a, () => {
    r('B', E(0, -240, 198, 46)); inside()
    const body = B('-190,-226! -216,-130 -206,-34 -170,8 -80,26 80,26 170,8 206,-34 216,-130 190,-226! 0,-190')
    bold(() => { r(c, body); within(body, cloth); ink(body, 5); r(rim, shp(ea(0, -244, 200, 44, 180, 0), '200,-244 224,-222 208,-190', bumps(ea(0, -190, 208, 48, 0, 180), 92, 10, .3, false), '-208,-190 -224,-222 -200,-244')) }, 5)
    for (const t of ['-178,-208 -120,-186 -60,-174', '50,-172 126,-184 180,-206', '-196,-110 -200,-60 -182,-14', '196,-110 200,-60 182,-14']) ink(O(t), 4)
  })
  // cinnamon sticks
  sack(276, 1430, 1, 1.06, -2, () => bold(() => { for (const [u, t, l] of [[-120, -14, 190], [-70, -8, 240], [-10, 2, 220], [50, 6, 250], [112, 14, 190], [-94, -10, 130], [-34, 0, 150], [28, 4, 140], [84, 10, 130]]) at('stick', u, -220, 1, t, () => { r('O', shp(ea(0, -l, 28, 14, 180, 360), [[28, -l], [28, 20]], [[28, 20], [-28, 20]], [[-28, 20], [-28, -l]])); at('end', 0, -l, 1, 0, () => r('S', E(0, 0, 28, 17))); ink(O([[-10, -l + 40], [-8, -l * .5], [-10, 0]]), 4) }) }, 3), () => { each(4, i => r('U', B([[-170 + i * 100, -240], [-130 + i * 100, -240], [-126 + i * 96, -100], [-130 + i * 92, 40], [-170 + i * 92, 40], [-174 + i * 98, -100]]))) })
  // star anise
  sack(1228, 1436, 1.06, 1, 3, () => { bold(() => r('B', bumps('-188,-226 -146,-318 -66,-384 10,-402 88,-374 152,-310 188,-226 0,-190', 70, 14, .3)), 4); for (const [u, w, t, q] of [[-116, -262, 10, 40], [0, -334, 40, 42], [114, -264, 0, 40], [2, -238, 30, 42]]) { at('anise', u, w, 1, t, () => r('O', STAR(0, 0, q + 6, 8, .56), 5)) } }, () => { r('G', P('-260,-130 -195,-70 -130,-130 -65,-70 0,-130 65,-70 130,-130 195,-70 260,-130 260,-80 195,-20 130,-80 65,-20 0,-80 -65,-20 -130,-80 -195,-20 -260,-80')) })
  sack(744, 1512, 1.34, 1.2, 0, () => { bold(() => r('Y', B('-186,-226! -112,-306 -54,-380 0,-404 54,-380 112,-306 186,-226! 0,-150')), 4); for (const [u, w] of [[-120, -240], [-74, -226], [120, -244], [96, -270], [-66, -290], [36, -372]]) dot(u, w, 5) }, () => { r('R', P('0,-116 60,-64 0,-12 -60,-64')); r('O', P('0,-90 30,-64 0,-38 -30,-64')); for (const s of [-1, 1]) at('gem', s * 118, -72, 1, 0, () => r('U', P('0,-36 32,0 0,36 -32,0'), 5)) }, 'P', 'O')
  // a wooden scoop lies in the spice: a trough with an open front, heaped full, and a turned handle
  at('ladle', 790, 1096, 1.12, -27, () => {
    bold(() => { r('B', B('96,-24! 150,-20 226,-24 246,-2 226,20 150,16 96,20!'))
      r('B', B('-168,2! -128,66 -50,92 46,86 104,56 116,0 106,-38 84,-54! -60,-62')) }, 4)
    r('O', B('-142,4! -116,-42 -60,-78 0,-104 48,-88 82,-54! 92,-16 78,14! 10,32 -70,30'), 5)
    ink(O('-96,2 -60,-34 -16,-52'), 4); ink(O('-30,8 6,-18 40,-28'), 4); for (const [u, w] of [[-70, 8], [30, -62], [54, -2]]) dot(u, w, 5)
    ink(O('-84,62 -30,72 40,64'), 4); ink(O('140,-4 180,-6 214,-3'), 4) })
}),
scene('avotoast', 'Avocado Brunch', () => {
  // a table by the wall: toasts on a plate in front, whole fruit and juice behind them
  pen(4, () => { each(7, i => r(i % 2 ? 'S' : 'Y', Q(i * 220 - 20, -10, 220, 720))) })
  pen(5, () => { r('B', Q(330, 250, 700, 34)); r('B', P('390,284 440,284 412,340 390,340')); r('B', P('920,284 970,284 970,340 948,340'))
    at('pot', 500, 250, 1, 0, () => { bold(() => { for (const [t, l] of [[-128, 128], [-52, 128], [-90, 134]]) foil(0, -100, l, t, t === -90 ? 'M' : 'G', .52) }, 2); r('R', P('-72,-104 72,-104 54,0 -54,0')); r('R', RR(-84, -124, 168, 36, 10)) })
    at('jar', 690, 250, 1, 0, () => { r('M', RR(-62, -130, 124, 130, 20)); r('Y', RR(-54, -160, 108, 36, 10)); r('S', Q(-40, -92, 80, 56)) })
    at('jug', 860, 250, 1, 0, () => { r('U', T('56,-120 110,-120 110,-50 52,-40', [13, 14, 14, 13])); r('U', B('-62,-150! 62,-150! 50,-100 70,-40 50,0! -50,0! -70,-40 -50,-100')) }) })
  r('R', Q(-10, 700, 1520, 820), 5)
  // a mat under the plate, and a folded napkin with a fork beside it
  bold(() => r('M', P('150,800 1540,800 1700,1452 -46,1452')), 3); each(17, i => ink(L([[60 + i * 74, 1420], [104 + i * 74, 1420]]), 5))
  // on a little board behind the plate: a whole avocado on its side, and a half lying on its round back, cut face up
  bold(() => { r('B', P('56,826 836,826 836,860 56,860')); r('S', P('150,672 742,672 836,826 56,826')) }, 4); for (const t of ['590,802 660,796 740,806']) ink(O(t), 4)
  at('whole', 540, 672, 1, 0, () => { const skin = B('-196,34 -172,-8 -110,-40 -20,-86 80,-104 166,-72 204,0 190,66 130,102 20,108 -100,92 -172,72'); bold(() => r('G', skin), 5); bold(() => r('B', B('-182,12! -212,2 -226,28 -210,54 -186,54!')), 3)
    for (const [u, v] of [[-120, 6], [-60, -26], [-70, 30], [-10, -48], [0, 4], [50, -72], [60, -26], [70, 30], [118, -56], [120, -2], [160, -18], [130, 52], [166, 36], [20, 56], [80, 74], [-40, 68], [-110, 52]]) ink(arcs(u, v, 10, 8, 120 + u, 270 + u), 4) })
  at('half', 282, 702, 1, -5, () => {
    // pear-shaped face, foreshortened; the rounded skin shows below it
    const f = (k, dy = 0) => [[-164, 4], [-146, -46], [-92, -78], [-20, -78], [50, -56], [110, -44], [152, -26], [164, 2], [148, 28], [106, 44], [50, 56], [-20, 80], [-92, 82], [-146, 52]].map(([u, v]) => [(u + 10) * k - 10, v * k + dy])
    bold(() => { r('B', B('-165,0! -160,50 -122,94 -60,112 20,108 100,82 148,48 165,0! 60,-30 -60,-30')); r('G', B(f(1))) }, 5); r('M', B(f(.83))); bold(() => r('B', shp(ea(-64, 6, 58, 58, 180, 360), ea(-64, 6, 58, 38, 0, 180))), 3); ink(O('-100,-4 -88,-28 -66,-36'), 5) })
  // orange juice
  at('glass', 1240, 900, 1.12, 0, () => {
    bold(() => r('K', shp(ea(0, -400, 142, 32, 180, 360), '142,-400 134,-280 126,-160 119,-40 106,4 58,22 0,27 -58,22 -106,4 -119,-40 -126,-160 -134,-280 -142,-400')), 6)
    r('O', B('-118,-310! -112,-200 -106,-100 -101,-32 -90,-8 -50,4 0,8 50,4 90,-8 101,-32 106,-100 112,-200 118,-310! 60,-290 0,-284 -60,-290')); r('O', E(0, -310, 118, 26))
    cube(-34, -290, 74, -10, 'K', 'M'); cube(36, -226, 70, 14, 'K', 'M'); slice(-2, -92, 92, 'Y', 'S', 6, .8, 14, true); ink(arcs(0, -400, 142, 32, 0, 180), 6); bold(() => slice(-138, -404, 100, 'O', 'Y', 8, 1, 0, true), 4) })
  at('napkin', 1410, 1220, 1, 0, () => { const cloth = P('-110,-212 64,-222 240,330 -34,330'); bold(() => r('S', cloth), 4); ink(L('-86,-190 -10,330'), 4)
    at('fork', 10, 12, .88, -9, () => { bold(() => r('E', B('-54,-190! -52,-110 -34,-66 -12,-36 -13,80 -19,188 0,208 19,188 13,80 12,-36 34,-66 52,-110 54,-190! 51,-204 44,-210 37,-204 34,-190! 32,-128 23,-116 14,-128 11,-190! 7,-206 0,-211 -7,-206 -11,-190! -14,-128 -23,-116 -32,-128 -34,-190! -37,-204 -44,-210 -51,-204')), 3); ink(O('0,100 0,180'), 4) }) })
  at('serving', 672, 1172, .9, 0, () => at('plate', -750, -1130, 1, 0, () => {
  // the plate
  bold(() => { r('U', cyl(750, 1130, 660, 238, 1168, 600, 234)); r('K', E(750, 1130, 660, 238)) }, 6); for (const i of [0, 1, 2, 3, 8, 9, 10, 11, 12, 23]) { const a = i * 15 + 5, [x, y] = ea(750, 1128, 612, 213, a, a)[0]; dot(x, y, 12, 8) }
  // a slab of bread lying flat: its top face squashed by the view, its side H high
  const slab = (x, y, k, a, H, face, draw) => {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = fl(B(face)).map(([u, v]) => [x + k * (u * c - v * s), y + k * .56 * (u * s + v * c)]), n = q.length
    const lo = q.reduce((m, p, i) => p[0] < q[m][0] ? i : m, 0), hi = q.reduce((m, p, i) => p[0] > q[m][0] ? i : m, 0), walk = (i, j) => { const o = []; for (let z = i; ; z = (z + 1) % n) { o.push(q[z]); if (z === j) return o } }
    const A = walk(lo, hi), Z = walk(hi, lo), mean = p => p.reduce((m, v) => m + v[1], 0) / p.length, [up, dn] = mean(A) < mean(Z) ? [A, Z] : [Z.slice().reverse(), A.slice().reverse()]
    bold(() => { r('B', P([...up, ...dn.map(([u, v]) => [u, v + H])])); r('B', P(q)) }, 5)
    at('face', x, y, [k, k * .56], 0, () => at('turn', 0, 0, 1, a, draw))
  }
  const bread = '-220,210! -232,30 -244,-60 -292,-130 -262,-224 -130,-262 0,-254 130,-262 262,-224 292,-130 244,-60 232,30 220,210! 0,226', crumb = B('-190,180! -200,30 -212,-66 -252,-134 -228,-198 -116,-228 0,-222 116,-228 228,-198 252,-134 212,-66 200,30 190,180! 0,194')
  slab(548, 1010, 1.08, -14, 46, bread, () => { r('Y', crumb); // slices of avocado, fanned out from right to left: light flesh with round ends, a green edge on the outer side
    bold(() => each(4, j => { const i = 3 - j; at('avo', -158 + i * 82, -14, 1.04, -12 + i * 7, () => { r('G', B('-34,-150 -12,-174 28,-160 76,-98 94,0 76,98 28,160 -12,174 -34,150 -12,84 -2,0 -12,-84')); r('M', B('-34,-150 -16,-162 8,-142 46,-88 62,0 46,88 8,142 -16,162 -34,150 -12,84 -2,0 -12,-84'), 5) }) }), 3) })
  slab(944, 1102, 1.12, 10, 46, bread, () => { r('Y', crumb); for (const [u, w, q] of [[-206, -150, 9], [-176, -188, 7], [214, -160, 9], [172, 142, 9], [120, 170, 7]]) dot(u, w, q - 1) })
  // a big fried egg runs out over the spread, the yolk to one side
  at('egg', 942, 1082, 1, 0, () => {
    const white = B('-214,14 -206,-34 -150,-50 -118,-84 -50,-82 0,-102 70,-90 110,-96 176,-60 180,-18 214,12 184,52 118,50 74,84 10,74 -40,92 -100,70 -130,46 -186,48')
    bold(() => r('S', white), 4); bold(() => r('O', shp(ea(-50, -14, 92, 70, 180, 360), ea(-50, -14, 92, 48, 0, 180))), 3); ink(O('-112,-26 -100,-52 -70,-68'), 5); ink(O('70,44 116,24 164,24'), 4); ink(O('86,-62 120,-60 142,-42'), 4); for (const [u, v] of [[70, -20], [102, 2], [58, 18], [138, -14], [-10, 58], [-160, 14]]) dot(u, v, 5, 4) })
  // tomatoes on the plate, basil beside them
  bold(() => { foil(640, 1262, 160, 204, 'G', .56); foil(640, 1274, 160, 172, 'G', .56) }, 2)
  for (const [x, y] of [[712, 1222], [808, 1262], [692, 1278]]) { bold(() => r('R', E(x, y, 58, 55)), 4); ink(arcs(x, y, 38, 36, 190, 260), 5); for (const t of [20, 90, 160, 230, 310]) ink(L([[x + 6, y - 28], [x + 6 + 22 * Math.cos(t * Math.PI / 180), y - 28 + 13 * Math.sin(t * Math.PI / 180)]]), 7) }
  }))
}),
scene('fruitcooler', 'Tropical Coolers', () => {
  pen(4, () => { bg('K'); r('Y', E(1262, 262, 114)); r('M', B('-10,640! 60,560 200,520 330,570 420,640!')); r('U', Q(-10, 640, 1520, 330)); for (const [x, y, w] of [[470, 720, 80], [1010, 790, 70], [80, 740, 70], [180, 860, 60]]) wave(x, y, w); land('S', '-10,930 300,900 700,940 1100,890 1510,930') })
  function wave(x, y, w) { ink(O([[x - w, y], [x - w / 2, y - 14], [x, y], [x + w / 2, y - 14], [x + w, y]]), 5) }
  pen(5, () => at('boat', 1322, 690, 1.06, 0, () => {
    // hull, mast stepped in it, boom at its foot, the two sails made fast to both
    r('O', B('0,-206! 34,-140 84,-34! 0,-34!')); r('S', B('0,-190! -30,-120 -78,-20! -40,-26 0,-34!')); ink(L('0,-6 0,-222'), 11); ink(L('-2,-34 92,-34'), 9); r('R', B('-104,-14! 0,-6 104,-14! 84,20 62,36! -62,36! -88,18')) ; ink(O('-150,42 -110,34 -70,44 -30,34 10,44 50,34 90,44 140,36'), 5) }))
  // palm fronds: a rib with long leaflets on both sides
  const frond = (t, n, c, c2, l = 210) => { bold(() => each(n, i => { const u = .1 + .86 * i / (n - 1), { p, t: v } = along(pt(t), u), a = Math.atan2(v[1], v[0]) * 180 / Math.PI, q = l * (1 - .62 * u) * (u < .2 ? .9 : 1); for (const s of [-1, 1]) r(i % 2 ? c2 : c, PET(p[0], p[1], a + s * (62 - 26 * u), 0, q, 48 - 14 * u, .42)) }), 2); const e = along(pt(t), 1), a = Math.atan2(e.t[1], e.t[0]) * 180 / Math.PI; r(c, PET(...e.p, a, 0, 90, 36, .42)); ink(O(t), 10) }
  frond('-40,-30 130,14 310,34 470,20', 7, 'M', 'G', 170); within(Q(-9000, -9000, 2, 2), () => frond('-60,190 40,232 104,310 126,404', 7, 'G', 'M', 158))
  // a twig hangs in from the left edge, its leaves in clear pairs
  at('twig', 0, 0, 1, 0, () => { const t = '-30,206 56,252 108,326 124,410', q = pt(t); bold(() => { each(4, i => { const { p, t: v } = along(q, .22 + i * .23), a = Math.atan2(v[1], v[0]) * 180 / Math.PI; for (const s of [-1, 1]) r((i + (s > 0)) % 2 ? 'M' : 'G', PET(p[0], p[1], a + s * (s > 0 ? 68 : 54), 0, (122 - i * 12) * (s > 0 ? .74 : 1), s > 0 ? 42 : 46, .45)) }); r('G', PET(124, 406, 84, 0, 84, 42, .45)) }, 2); ink(O(t), 10) }); frond('1540,-20 1400,60 1230,100 1070,90', 7, 'G', 'M', 200)
  bold(() => r('Y', Q(-20, 1180, 1540, 360)), 5); r('O', Q(-10, 1400, 1520, 120)); ink(O('560,1460 760,1450 960,1466'), 4)
  const foot = (w, y) => { r('M', E(0, 0, w, w * .2)); r('M', vessel(0, `34,${y} 20,${y * .62} 26,${y * .34} ${w * .5},${-w * .07}`, .2)) }
  // the tall one stands behind
  at('tall', 780, 1290, 1, 0, () => {
    r('R', P('24,-700 28,-690 32,-700')) // the old straw, now hidden in the drink
    const o = '190,-820 176,-700 128,-560 150,-430 158,-330 120,-220 46,-150'
    bold(() => { foot(136, -160); r('M', vessel(0, o, .17, true)) }, 6); const inn = vessel(0, '168,-806 158,-740 146,-690 100,-560 122,-430 129,-330 94,-226 34,-178', .17)
    r('R', inn); within(inn, () => { r('O', B('-220,-800! 220,-800! 220,-420! 120,-396 40,-430 -50,-392 -130,-424 -220,-400!')); r('Y', B('-220,-800! 220,-800! 220,-590! 100,-566 0,-600 -100,-564 -220,-590!')) }); ink(inn, 5); r('Y', E(0, -806, 168, 24)); ink(E(0, -820, 190, 38), 6); dot(190, -819, 8)
    // the straw is seen whole: through the glass down to the top of the drink
    at('straw', 0, 0, 1, 0, () => bold(() => r('R', shp('0,-800 -52,-1072', '-52,-1072 -12,-1080', '-12,-1080 42,-800', ea(21, -800, 21, 7, 0, 180))), 3)); ink(arcs(21, -800, 48, 13, 110, 235), 4); ink(arcs(21, -800, 48, 13, -55, 70), 4)
    // a wedge of pineapple on the rim: scaly rind, fibres running to the core, the tuft of stiff leaves on top
    at('pine', -186, -842, 1.02, -19, () => {
      const blade = (x, a, l, w, bend, c) => at('blade', x, -118, 1, a, () => { r(c, B([Object.assign([-w * .6, 20], { corner: true }), [-w, -l * .3], [-w * .7 + bend * .3, -l * .66], Object.assign([bend, -l], { corner: true }), [w * .7 + bend * .3, -l * .62], [w, -l * .28], Object.assign([w * .6, 20], { corner: true })])); ink(O([[0, -l * .34], [bend * .2, -l * .56], [bend * .6, -l * .8]]), 4) })
      const outer = [[-136, -78], [-72, -118], [0, -132], [72, -118], [136, -78]], inner = [[112, -34], [60, -68], [0, -80], [-60, -68], [-112, -34]], rind = shp(outer, [outer.at(-1), inner[0]], inner, [inner.at(-1), outer[0]])
      bold(() => { blade(-46, -60, 160, 28, -26, 'G'); blade(40, 50, 146, 31, 16, 'G'); blade(-22, -28, 160, 26, -16, 'M'); blade(22, 28, 166, 26, 16, 'M'); blade(0, 0, 178, 30, 4, 'G'); r('Y', shp(inner.slice().reverse(), '112,-34 8,118', '8,118 -8,118', '-8,118 -112,-34')); r('O', rind) }, 4)
      within(rind, () => { for (const t of [.2, .4, .6, .8]) { const p = along(outer, t).p, q = along(inner.slice().reverse(), t).p; ink(L([[p[0] * 1.1 - q[0] * .1, p[1] * 1.1 - q[1] * .1], [q[0] * 1.1 - p[0] * .1, q[1] * 1.1 - p[1] * .1]]), 5) } }); ink(rind, 6)
      for (const t of ['-56,-30 -30,16', '0,-44 0,20', '56,-30 30,16', '-10,50 -4,80']) ink(L(t), 5)
    })
    at('umb', 194, -954, .92, 17, () => { ink(L('0,-30 0,158'), 9); bold(() => { each(5, i => { const f = q => [-170 + q * 68, 6 + 34 * Math.sin(q / 5 * Math.PI)]; r(i % 2 ? 'Y' : 'U', shp([[0, -110], f(i)], [f(i), [(f(i)[0] + f(i + 1)[0]) / 2, (f(i)[1] + f(i + 1)[1]) / 2 - 12], f(i + 1)], [f(i + 1), [0, -110]])) }) }, 4); dot(0, -118, 10) })
  })
  at('coco', 332, 1400, 1.06, 0, () => {
    // half a coconut: rough husk, thick white flesh, water
    bold(() => { r('B', FUR('-226,-332_! 0,-396 226,-332! 262,-230 246,-104 160,-14 0,18 -160,-14 -246,-104 -262,-230', 30, 8, .6)); r('B', bumps(ea(0, -330, 232, 70, 0, 340, 18), 58, 5, .5)); r('S', E(0, -332, 194, 46)) }, 5); r('M', E(0, -326, 136, 29))
    r('R', shp('58,-322 108,-620', '108,-620 150,-612', '150,-612 100,-318', ea(79, -320, 21, 8, 0, 180))); for (const t of ['58,-322 108,-620 150,-612 100,-318']) ink(L(t), 10); r('R', shp('58,-322 108,-620', '108,-620 150,-612', '150,-612 100,-318', ea(79, -320, 21, 8, 0, 180)), 5); ink(arcs(77, -320, 44, 13, 105, 215), 4)
    // husk hairs run from the rim down round the belly
    for (const [a, u, v] of [[-72, .1, .42], [-72, .5, .74], [-54, .02, .3], [-54, .4, .72], [-38, .14, .5], [-38, .6, .9], [-22, .04, .34], [-22, .44, .66], [-22, .74, .95], [-7, .16, .46], [-7, .56, .88], [8, .04, .3], [8, .4, .7], [8, .78, .96], [22, .14, .52], [22, .62, .9], [38, .03, .32], [38, .42, .76], [54, .12, .44], [54, .54, .8], [72, .06, .36], [72, .46, .7]]) { const f = t => { const h = Math.sin(a * Math.PI / 180); return [h * (226 + 40 * Math.sin(t * Math.PI * .8)) * Math.sqrt(Math.max(0, 1 - t * t * .86)), -330 + 70 * Math.cos(a * Math.PI / 180) + t * (278 + 66 * Math.cos(a * Math.PI / 180) - 70)] }; ink(O([f(u), f((u + v) / 2), f(v)]), 5) }
    at('hib', -150, -356, 1, -14, () => { bold(() => { each(5, i => r('P', B([[0, 0], ...[[34, -30], [104, -46], [128, 0], [104, 46], [34, 30]].map(([u, w]) => { const a = (i * 72 - 90) * Math.PI / 180, k = .84; return [k * (u * Math.cos(a) - w * Math.sin(a)), k * (u * Math.sin(a) + w * Math.cos(a))] })]))) }, 3); r('Y', E(0, 0, 24)); each(5, i => ink(L([pol(0, 0, 42, i * 72 - 90), pol(0, 0, 72, i * 72 - 90)]), 4)) })
  })
  at('round', 1184, 1424, .98, 0, () => {
    // the right side of a round bowl, widest at y -330: from the rim at angle a down to the stem at b
    const side = (rx, up, low, a, b) => [...ea(0, -330, rx, up, a, 0, 6), ...ea(0, -330, rx, low, 0, b, 12).slice(1)], flip = p => p.map(([u, v]) => [-u, v]).reverse()
    bold(() => { foot(150, -170); r('M', shp(ea(0, -480, 170, 34, 180, 360), side(228, 225, 172, -41.8, 80), flip(side(228, 225, 172, -41.8, 80)))) }, 6)
    const inn = shp(ea(0, -390, 200, 36, 180, 0), side(208, 208, 152, -16.8, 84), flip(side(208, 208, 152, -16.8, 84))); r('G', inn); r('G', E(0, -390, 200, 36)); ink(E(0, -390, 200, 36), 5); ink(E(0, -480, 170, 34), 6)
    cube(-92, -326, 80, -12); cube(46, -308, 80, 14); foil(-92, -222, 104, -4, 'M', .56, true); ink(O('190,-340 184,-280 150,-236'), 6)
    bold(() => slice(170, -486, 112, 'O', 'Y', 8, 1, 0, true), 5)
  })
}),
scene('vegcrate', 'Market Vegetable Crate', () => {
  // the crate is a box in space, U long, V deep, T high, turned a little and seen from above; w(u, v, y) is a point of it (v runs away from us)
  const at3 = camB(724, 1196, 28), D = Math.PI / 180, F = 27 * D, U = 960, V = 560, T3 = 330
  const w = (u, v, y) => { const a = u - U / 2, b = v - V / 2; return at3(a * Math.cos(F) + b * Math.sin(F), y, -a * Math.sin(F) + b * Math.cos(F)) }
  const quad = (c, ...q) => r(c, P(q))
  // sky, hills with a field in rows, trees; the counter
  pen(4, () => { bg('K'); r('Y', E(104, 424, 74)); land('M', '-20,520 240,430 560,500 900,420 1240,520 1520,450', 1000); land('Y', '-20,640 300,580 700,640 1100,570 1520,620', 1000); for (const t of ['40,770 90,690 160,618', '220,770 230,690 250,600', '1420,770 1400,690 1370,606']) ink(O(t), 4); })
  // a meadow runs down to the stall's counter of painted boards
  pen(5, () => { r('M', B('-20,800! 260,758 620,790 1000,752 1300,776 1520,748! 1520,1040! -20,1040!')); [['K', 1010], ['L', 1130], ['K', 1296]].forEach(([c, y]) => r(c, Q(-10, y, 1520, 1520 - y))) }); ink(L('-10,1010 1510,1010'), 7)
  for (const t of ['44,1070 80,1064 116,1070', '1360,1072 1410,1064 1470,1072', '30,1200 70,1194 110,1202', '640,1450 760,1462 900,1456', '1440,1440 1462,1436 1490,1440']) ink(O(t), 4); for (const t of ['60,900 66,872 80,850', '84,902 92,880 108,866', '1400,900 1404,872 1396,850', '1424,902 1430,880 1444,866']) ink(O(t), 4)
  // striped awning
  pen(5, () => { each(9, i => { const x = -30 + i * 174, x1 = x + 174, f = q => 750 + (q - 750) * .86; r(i % 2 ? 'S' : 'R', shp([[f(x), -10], [f(x1), -10], [x1, 170]], ea(x + 87, 170, 87, 62, 0, 180), [[x, 170], [f(x), -10]])) }) })
  // inner faces of the two far walls
  bold(() => { quad('B', w(0, V, 0), w(U, V, 0), w(U, V, T3), w(0, V, T3)); quad('B', w(0, 0, 0), w(0, V, 0), w(0, V, T3), w(0, 0, T3)) }, 3)
  ink(L([w(0, V, T3 * .66), w(U, V, T3 * .66)]), 6); ink(L([w(0, 0, T3 * .66), w(0, V, T3 * .66)]), 6)
  // ---- the vegetables, from the back
  const corn = (x, y, k, a) => at('corn', x, y, k, a, () => {
    const cob = B('-78,120 -86,-60 -62,-200 0,-268 62,-200 86,-60 78,120')
    bold(() => { r('G', B('-40,150! -150,60 -170,-90 -150,-190! -92,-120 -50,0 0,150!')); r('G', B('40,150! 150,60 176,-70 164,-170! 96,-110 50,0 0,150!')); r('Y', cob) }, 5)
    // the rows of kernels grow narrower with the cob; two make up its tip
    const wide = y => y < -200 ? 48 + (y + 268) * .28 : y < -60 ? 68 + (y + 200) * .15 : 89 - Math.max(0, y) * .06
    within(cob, () => pen(5, () => { each(9, j => each(4, i => { const y0 = j ? -206 + (j - 1) * 42 : -290, y1 = j ? y0 + 42 : -206, u = [-1.15, -.5, 0, .5, 1.15], t = j ? [u[i], u[i + 1]] : i === 1 ? [-1.2, 0] : i === 2 ? [0, 1.2] : [6, 7], sag = v => 9 * (1 - Math.min(1, v * v)), p = (v, y) => Object.assign([v * wide(y), y + sag(v)], { corner: true }); r((i + j) % 3 ? 'Y' : 'O', P([p(t[0], y0), p((t[0] + t[1]) / 2, y0), p(t[1], y0), p(t[1], y1), p((t[0] + t[1]) / 2, y1), p(t[0], y1)])) }))
      // the foot of the cob, half hidden in the husks, is one piece
      at('cobfoot', 0, 0, 1, 0, () => r('Y', B('-110,-38! -44,-38 0,-29 44,-38 110,-38! 110,160! -110,160!')))
      for (const t of ['-30,-12 -29,6', '4,-6 5,18', '38,-14 37,6']) ink(O(t), 5) })); ink(cob, 6)
    bold(() => { r('M', B('-60,190! -130,120 -132,20 -110,-84! -48,-10 0,56 10,190!')); r('M', B('60,190! 146,120 146,10 124,-84! 50,-30 -6,30 -44,96 -10,190!')) }, 5); ink(O('-94,-30 -70,60 -34,150'), 4);
  })
  const broccoli = (x, y, k, a) => at('broccoli', x, y, k, a, () => {
    bold(() => { r('S', B('-56,400! -50,230 -44,120 -70,60 -130,20! 130,20! 72,60 44,120 52,230 60,400!')) }, 5); ink(O('-20,200 -16,120 -40,70'), 4); ink(O('18,200 14,110 40,66'), 4)
    bold(() => { for (const [u, v, p, q, c] of [[-132, -20, 86, 72, 'G'], [136, -24, 84, 72, 'G'], [-76, -116, 90, 78, 'M'], [84, -120, 90, 78, 'M'], [4, -168, 86, 72, 'G'], [0, -28, 104, 82, 'M']]) { r(c, bumps(ea(u, v, p, q, 0, 330, 12), 58, 18, .2)); for (const [s, t] of [[-.4, -.3], [.3, -.42], [-.06, .2], [.46, .22], [-.52, .32]]) ink(arcs(u + p * s, v + q * t, 17, 13, 190, 350), 5) } }, 5)
  })
  const pumpkin = (x, y, k, a) => at('pumpkin', x, y, k, a, () => {
    bold(() => { for (const [u, p, q, c] of [[-168, 96, 150, 'O'], [168, 96, 150, 'O'], [-96, 104, 168, 'Y'], [96, 104, 168, 'Y'], [0, 92, 178, 'O']]) r(c, E(u, Math.abs(u) * .04, p, q)) }, 6)
    for (const t of ['-226,-40 -236,10 -222,56', '-150,-104 -174,-30 -168,50', '-44,-128 -56,-60 -56,20', '216,-60 232,-10 226,44', '146,-108 168,-40 166,30']) ink(O(t), 4)
    bold(() => r('G', B('-64,-142! -30,-172 -28,-214 -62,-262! -6,-280! 24,-226 34,-176 70,-140! 36,-152 22,-130 0,-150 -22,-128 -38,-152')), 3); ink(O('-4,-168 0,-214 -20,-252'), 4)
  })
  const pepper = (x, y, k, a, c) => at('pepper', x, y, k, a, () => {
    bold(() => r(c, B('0,-96 44,-122 104,-116 142,-64 140,10 116,90 84,146 48,158 10,142 -30,160 -78,146 -116,88 -142,8 -142,-66 -104,-116 -44,-122')), 6)
    ink(O('-44,-84 -66,0 -44,124'), 5); ink(O('48,-84 66,0 42,124'), 5); ink(O('-116,-50 -122,0 -110,44'), 5)
    bold(() => r('G', B('-56,-100! -30,-116 -16,-134 -12,-166 -28,-196! 16,-208! 24,-166 24,-132 40,-114 60,-98! 28,-84 0,-74 -28,-84')), 4)
  })
  const tomato = (x, y, k, a) => at('tomato', x, y, k, a, () => { bold(() => r('R', B('0,-92 60,-104 116,-66 132,4 104,74 44,106 -44,106 -106,74 -132,4 -116,-66 -60,-104')), 6); ink(O('-104,-10 -98,34 -74,64'), 5)
    bold(() => r('G', B('-12,-86! -44,-104 -86,-96! -54,-72 -62,-30! -24,-54 0,-14! 22,-54 64,-34! 54,-72 88,-92! 46,-104 14,-88! 16,-112 30,-134! 8,-142! -6,-116')), 3) })
  const aubergine = (x, y, k, a) => at('aubergine', x, y, k, a, () => { bold(() => r('L', B('0,-190 58,-168 84,-90 116,20 128,120 96,204 0,238 -96,204 -128,120 -116,20 -84,-90 -58,-168')), 6); ink(O('-84,20 -96,110 -70,176'), 5); ink(O('-60,-60 -70,-30 -74,-10'), 5)
    bold(() => r('G', B('-18,-190! -14,-230 -34,-268! 12,-282! 22,-232 22,-192! 70,-172 92,-120 96,-70! 56,-96 34,-48! 4,-92 -30,-40! -48,-94 -94,-66! -90,-124 -66,-172')), 4) })
  corn(446, 590, 1.12, -17); broccoli(1052, 548, 1.1, 6)
  pumpkin(736, 704, 1.06, -4)
  aubergine(1186, 872, .92, 40)
  pepper(392, 868, .98, -8, 'R'); pepper(642, 940, 1, 8, 'Y')
  tomato(1040, 1000, .82, 14); tomato(884, 1034, .98, -4)
  // the two near walls: three boards each, corner posts, nails, and the top edge that shows how thick the wood is
  const wood = 40, H3 = T3 / 3, c3 = ['S', 'O', 'S'], front = (c, u0, u1, y0, y1) => quad(c, w(u0, 0, y0), w(u1, 0, y0), w(u1, 0, y1), w(u0, 0, y1)), end = (c, v0, v1, y0, y1) => quad(c, w(U, v0, y0), w(U, v1, y0), w(U, v1, y1), w(U, v0, y1))
  bold(() => {
    each(3, j => { front(c3[j], 0, U, j * H3, (j + 1) * H3); end(c3[j], 0, V, j * H3, (j + 1) * H3) })
    front('B', 0, 76, 0, T3); front('B', U - 76, U, 0, T3); end('B', 0, 88, 0, T3); end('B', V - 88, V, 0, T3)
    r('Y', P([w(0, 0, T3), w(U, 0, T3), w(U, V, T3), w(U - wood, V, T3), w(U - wood, wood, T3), w(0, wood, T3)]))
  }, 6)
  each(3, j => { for (const u of [38, U - 38]) dot(...w(u, 0, (j + .5) * H3), 8); for (const v of [44, V - 44]) dot(...w(U, v, (j + .5) * H3), 7, 8) })
  for (const [u0, u1, y] of [[120, 300, 64], [150, 290, 290], [660, 850, 270], [700, 830, 160], [640, 800, 40], [110, 230, 172], [420, 560, 30]]) ink(O([w(u0, 0, y), w((u0 + u1) / 2, 0, y + 9), w(u1, 0, y - 3)]), 4)
  for (const [v0, v1, y] of [[130, 300, 60], [230, 420, 170], [140, 330, 280]]) ink(O([w(U, v0, y), w(U, (v0 + v1) / 2, y + 8), w(U, v1, y - 2)]), 4)
  // the grower's sign, painted with a radish-round tomato and two leaves
  { const g = p => p.map(([a, b]) => w(480 + a, 0, 172 + b)), ell = (x, y, p, q) => B(g(Array.from({ length: 16 }, (_, i) => [x + p * Math.cos(i * Math.PI / 8), y + q * Math.sin(i * Math.PI / 8)]))), box = (a, b) => P(g([[-a, -b + 20], [-a + 18, -b], [a - 18, -b], [a, -b + 20], [a, b - 20], [a - 18, b], [-a + 18, b], [-a, b - 20]]))
    bold(() => r('M', box(176, 84)), 4); ink(box(156, 66), 4); for (const s of [-1, 1]) { const q = g([[s * 26, 0], [s * 60, 34], [s * 124, 4], [s * 70, -28]]); q[0].corner = q[2].corner = true; r('G', B(q)); ink(L(g([[s * 40, 0], [s * 100, 3]])), 4) } r('R', ell(0, 0, 46, 48)) }
  // on the counter: an open pod of peas, a tomato, a floret of broccoli
  at('pod', 300, 1378, 1, 12, () => { bold(() => r('G', B('-230,-30! -150,-66 0,-78 150,-64 232,-24! 160,46 0,74 -150,48')), 6); r('M', B('-196,-22! -110,-42 0,-48 110,-42 196,-18! 120,24 0,38 -120,22')); bold(() => each(5, i => r('M', E(-128 + i * 64, -4 + [6, 0, 0, 1, 6][i], [32, 37, 39, 37, 32][i])), 2)); each(5, i => ink(arcs(-128 + i * 64, -2, 20, 20, 190, 260), 4)); bold(() => r('G', B('-222,-22! -250,-44 -284,-40! -290,-14! -258,-14 -226,-26!')), 3) })
  const onion = (x, y, k, a, c) => at('onion', x, y, k, a, () => { const skin = B('0,-178! 20,-150 34,-112 96,-84 134,-10 112,70 50,108 0,114 -50,108 -112,70 -134,-10 -96,-84 -36,-112 -22,-146'); bold(() => r(c, skin), 6); short(skin, () => { for (const t of ['-14,-110 -70,-56 -84,10 -44,92', '2,-110 -14,-40 -12,20 0,96', '18,-110 66,-56 78,10 44,92']) ink(O(t), 4) }, 24); for (const x of [-22, 0, 22]) ink(O([[x * .5, 118], [x, 130], [x * 1.3, 142]]), 5) })
  onion(1366, 1212, .76, 8, 'R'); onion(1264, 1346, .94, -10, 'O')
}),
scene('honeypot', 'Honey and Bees', () => {
  pen(5, () => { bg('S'); each(5, j => each(6, i => r((i + j * 2) % 3 ? ((i + j * 2) % 3 === 1 ? 'P' : 'M') : 'S', NG(i * 346 + (j % 2) * 173 - 54, j * 300 + 10, 200, 6)))) })
  r('B', Q(-10, 1160, 1520, 360)); for (const t of ['60,1300 160,1290 260,1304', '1240,1250 1360,1240 1460,1252']) ink(O(t), 4)
  at('pot', 700, 1370, 1.2, 0, () => {
    bold(() => { r('U', vessel(0, '236,-700 250,-660 222,-610! 330,-520 390,-380 380,-220 310,-70 230,0', .15, true)) }, 6)
    const pot = vessel(0, '236,-700 250,-660 222,-610! 330,-520 390,-380 380,-220 310,-70 230,0', .15, true), band = (y0, y1, w0, w1, k = .15) => shp(ea(0, y0, w0, w0 * k, 180, 0), [[w0, y0], [w1, y1]], ea(0, y1, w1, w1 * k, 0, 180), [[-w1, y1], [-w0, y0]])
    // everything on the belly is laid round it: a = angle from the middle, y = height; the pot's half width at y
    const wide = y => { const t = [[-620, 214], [-520, 330], [-400, 388], [-230, 382], [-80, 312], [0, 236]]; let k = 1; while (k < 5 && t[k][0] < y) k++; const [a, b] = [t[k - 1], t[k]]; return 14 + a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]) }, lay = (a, y) => [wide(y) * Math.sin(a), y + 56 * Math.cos(a)], ring = y => Array.from({ length: 25 }, (_, k) => lay((k / 12 - 1) * Math.PI / 2, y)), belt = (y0, y1) => shp(ring(y0), [ring(y0).at(-1), ring(y1).at(-1)], [...ring(y1)].reverse(), [ring(y1)[0], ring(y0)[0]])
    within(pot, () => {
      each(9, i => { const a = (i - 4) * .36; r(i % 2 ? 'K' : 'M', shp([-.18, -.17, -.11, 0, .11, .17, .18].map((u, k) => lay(Math.max(-1.57, Math.min(1.57, a + u)), -404 - [0, 40, 78, 92, 78, 40, 0][k])), [lay(Math.min(1.57, a + .18), -404), lay(a, -404), lay(Math.max(-1.57, a - .18), -404)])) })
      r('Y', belt(-404, -196)); within(belt(-376, -224), () => { const q = 54, da = q * Math.sqrt(3) / 385; each(3, j => each(13, i => { const a0 = (i - 6 + (j % 2 ? .5 : 0)) * da, y0 = -300 + (j - 1) * q * 1.5; r((i + j) % 3 ? ((i + j) % 3 === 1 ? 'O' : 'Y') : 'S', P(Array.from({ length: 6 }, (_, k) => { const t = (k * 60 - 90) * Math.PI / 180; return lay(Math.max(-1.57, Math.min(1.57, a0 + q * Math.cos(t) / 385)), y0 + q * Math.sin(t)) }))) })) })
      for (const y of [-404, -376, -224, -196]) ink(O(ring(y)), y === -404 || y === -196 ? 6 : 5)
      for (const i of [1, 2, 3, 4, 5]) { const a = (i - 3) * .4, p = lay(a, -66), q = lay(a, -152); at('drop', 0, 0, 1, 0, () => r('Y', B([Object.assign(q, { corner: true }), lay(a + .1, -111), Object.assign([...p], { corner: true }), lay(a - .1, -111)]), 5)) }
    }); ink(pot, 6)
    r('B', E(0, -700, 236, 38)); r('O', E(0, -690, 204, 28))

  })
  at('dip', 742, 560, 1, 34, () => { bold(() => { r('B', B('-17,-60! -14,-300 -20,-420 -26,-450 0,-474 26,-450 20,-420 14,-300 17,-60!')); [[60, -70], [88, -34], [98, 4], [88, 42]].forEach(([w, y], i) => r(i % 2 ? 'S' : 'O', RR(-w, y - 17, w * 2, 36, 17))) }, 4) })
  at('goo', 700, 1370, 1.2, 0, () => bold(() => r('Y', B('-240,-702! -160,-671 0,-659 160,-671 240,-702! 258,-640 246,-560 262,-470 236,-440 210,-470 204,-560 170,-600 130,-580 126,-500 104,-476 82,-500 76,-572 30,-596 -20,-580 -30,-470 -20,-360 -50,-326 -82,-360 -84,-470 -100,-576 -150,-596 -190,-570 -196,-520 -216,-500 -238,-520 -250,-580 -258,-640')), 4)); ink(O('650,740 646,860 648,930'), 5); ink(O('444,660 440,710 444,740'), 5); ink(O('980,700 984,760 988,800'), 5)
  // a piece of comb on a dish: cells on top, honey running down its front
  at('piece', 34, 0, 1, 0, () => {
  bold(() => { r('S', cyl(258, 1392, 250, 62, 1412, 230, 60)); r('S', E(258, 1392, 250, 62)) }, 4)
  { const top = P('80,1300 190,1206 470,1226 408,1330'), front = P('80,1300 408,1330 408,1400 88,1372'), side = P('408,1330 470,1226 470,1290 408,1400')
    bold(() => { r('O', front); r('Y', side); r('Y', top) }, 4); at('wax', 0, 0, 1, 0, () => { const on = (s, t) => { const a = [80 + 110 * t, 1300 - 94 * t], b = [408 + 62 * t, 1330 - 104 * t]; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s] }; each(2, j => each(4, i => r((i + j) % 3 ? 'O' : 'S', P(Array.from({ length: 6 }, (_, k) => { const a = (k * 60 - 90) * Math.PI / 180; return on(.15 + i * .2 + j * .1 + .115 * Math.cos(a), .29 + j * .4 + .26 * Math.sin(a)) })), 5))) }); ink(top, 6)
    bold(() => r('Y', B('150,1310! 250,1312 360,1322! 356,1370 340,1384 324,1366 316,1342 296,1344 288,1400 268,1424 248,1400 244,1346 222,1340 212,1366 194,1376 178,1360 170,1330')), 3); ink(O('268,1350 266,1376 268,1396'), 4) }
  })
  const bee = (x, y, k, a, f = 1) => at('bee', x, y, [k * f, k], a, () => {
    bold(() => { r('K', B('4,-50! -40,-130 -20,-200 40,-210 66,-150 40,-60!')); r('S', B('10,-46! 60,-130 130,-160 164,-120 130,-60 40,-34!')) }, 3); ink(O('10,-60 14,-110 28,-160'), 4); ink(O('40,-56 80,-90 124,-116'), 4)
    for (const [u, w] of [[-20, 56], [20, 62], [56, 54]]) ink(O([[u, w - 14], [u + 10, w + 14], [u + 2, w + 34]]), 7)
    const o = B('-70,0 -56,-46 0,-62 70,-50 128,-16 152,10! 120,36 60,58 0,60 -54,44')
    bold(() => r('Y', o), 4); within(o, () => { r('B', B('-20,-80! 26,-80! 40,0 24,80! -22,80! -8,0')); r('B', B('66,-80! 104,-80! 114,0 96,80! 60,80! 78,0')) }); ink(o, 5)
    bold(() => r('O', E(-84, -4, 54, 52)), 4); eye(-104, -12, 9); ink(O('-120,16 -106,28 -90,24'), 6); ink(O('-100,-50 -112,-90 -140,-104'), 7); ink(O('-76,-54 -76,-96 -98,-120'), 7); dot(-142, -104, 9); dot(-100, -122, 9)
  })
  bee(1290, 690, 1.1, -10); bee(640, 200, .96, 14, -1)
  // one seen from above
  at('bee', 210, 420, 1.12, 38, () => { bold(() => { for (const f of [-1, 1]) { r('K', B([[f * 16, -20], [f * 90, -104], [f * 160, -110], [f * 176, -60], [f * 120, -14]])); r('S', B([[f * 16, 0], [f * 100, 4], [f * 140, 44], [f * 110, 76], [f * 50, 40]])) } }, 3); for (const f of [-1, 1]) { ink(O([[f * 30, -30], [f * 90, -66], [f * 146, -80]]), 4); ink(O([[f * 30, 8], [f * 74, 26], [f * 112, 46]]), 4) }
    const o = B('0,-40 40,-26 58,30 48,96 20,140 0,164! -20,140 -48,96 -58,30 -40,-26'); bold(() => r('Y', o), 4); within(o, () => { r('B', B('-80,8! 0,20 80,8! 80,42! 0,54 -80,42!')); r('B', B('-80,72! 0,84 80,72! 80,104! 0,116 -80,104!')) }); ink(o, 5)
    bold(() => { r('B', E(0, -44, 40, 32)); r('O', E(0, -92, 44, 38)) }, 4); eye(-24, -104, 8); eye(24, -104, 8); for (const f of [-1, 1]) { ink(O([[f * 16, -124], [f * 26, -156], [f * 50, -170]]), 7); dot(f * 52, -171, 9) } })
  at('bloom', 1250, 1306, 1, 0, () => { bold(() => { foil(80, 60, 160, 28, 'G', .5); foil(80, -80, 160, -36, 'G', .5) }, 3); bold(() => bloom(0, 0, 144, 9, 'S', 'Y'), 3); for (const [u, w] of [[-14, -10], [14, -8], [0, 14]]) dot(u, w, 5) })
  bold(() => bloom(1056, 1382, 94, 7, 'P', 'Y'), 3)
}),
scene('bentobox', 'Bento Box', () => {
  pen(4, () => { bg('K'); each(4, i => r('S', P([[i * 460 - 330, 1520], [i * 460 - 160, 1520], [i * 460 + 400, -20], [i * 460 + 230, -20]]))) })
  bold(() => r('R', RR(80, 90, 1340, 1110, 130)), 7); r('B', RR(126, 136, 1248, 1018, 96))
  const cell = (c, x, y, w, h, draw) => { const o = RR(x, y, w, h, 56); r(c, o); within(o, draw); ink(o, 7) }
  // under the food of each compartment lies one lettuce leaf with a frilled edge; a pleat runs inwards from every notch
  const salad = (x, y, w, h, n, turn = 0) => at('salad', 0, 0, 1, 0, () => { const N = Array.from({ length: n }, (_, i) => { const u = (turn + i * 360 / n + [0, 5, -4, 3, -5][i % 5]) * Math.PI / 180, q = [1, .95, 1.03, .97][i % 4]; return [x + w * q * Math.cos(u), y + h * q * Math.sin(u), u] }), out = []
    for (const [i, [p, q, u]] of N.entries()) { const [p1, q1] = N[(i + 1) % n], at2 = (s, d) => [p + (p1 - p) * s + (q1 - q) * d, q + (q1 - q) * s - (p1 - p) * d]; out.push([p, q, 1], at2(.12, .2), at2(.5, .34), at2(.88, .2)) }
    bold(() => r('G', B(CP(...out))), 2); for (const [i, [p, q, u]] of N.entries()) { const l = i % 2 ? 24 : 34; ink(O([[p, q], [p - l * .5 * Math.cos(u + .14), q - l * .5 * Math.sin(u + .14)], [p - l * Math.cos(u), q - l * Math.sin(u)]]), 5) } })
  cell('M', 160, 170, 620, 590, () => {
    salad(468, 462, 262, 246, 19, 8)
    at('bear', 468, 456, 1.12, 0, () => {
      bold(() => { pair('S', E(-124, -122, 56)); r('S', bumps(ea(0, 0, 178, 160, 0, 340, 16), 58, 5, .3)) }, 4)
      pair('B', E(-124, -124, 30)); for (const [u, w, t] of [[-120, -50, 30], [-60, -116, 100], [0, -128, 10], [70, -112, 60], [128, -40, 130], [-148, 20, 80], [150, 62, 20], [-110, 96, 140], [-40, 134, 0], [50, 134, 30], [112, 90, 70], [-20, -70, 50], [36, -80, 160]]) ink(L([pol(u, w, 8, t), pol(u, w, 8, t + 180)]), 6)
      dot(-62, -24, 17, 19); dot(62, -24, 17, 19); r('B', B('0,2 26,8 30,24 0,44! -30,24 -26,8')); ink(O('-36,62 -18,74 0,58 18,74 36,62'), 8); ink(L('0,42 0,60'), 7); pair('P', E(-108, 36, 28, 22)); ink(O('-86,-60 -64,-70 -44,-62'), 6); ink(O('86,-60 64,-70 44,-62'), 6)
    })
    bold(() => r('Y', bumps(ea(230, 696, 40, 38, 0, 288, 4), 48, 16, 0)), 2); at('mid', 230, 696, 1, 0, () => r('R', E(0, 0, 17), 5)); // three beans on a pick
    { const p = u => [562 + 184 * u, 738 - 156 * u]; ink(L([p(0), p(1)]), 10); at('edamame', 0, 0, 1, 0, () => { for (const u of [.29, .54, .79]) { const [x, y] = p(u); bold(() => r('Y', E(x, y, 26, 36, -40)), 3); ink(O([[x - 12, y - 20], [x - 2, y - 16], [x + 8, y - 4]].map(([a, b]) => [a - 4, b + 4])), 4) } }); const [x, y] = p(1); at('knob', x, y, 1, 0, () => bold(() => r('R', E(0, 0, 18)), 2)) }
  })
  cell('M', 160, 800, 620, 330, () => {
    salad(470, 1180, 380, 150, 19, 4)
    bold(() => { berry(290, 984, 84, -16); berry(460, 984, 90, 10) }, 2); bold(() => { for (const [x, y, a] of [[622, 900, 10], [706, 950, 40], [606, 992, -20], [694, 1040, 20]]) blue(x, y, 49, a) }, 2)
  })
  cell('M', 820, 170, 520, 340, () => {
    salad(1080, 320, 204, 108, 17, 6)
    each(3, i => at('egg', 926 + i * 152, 368 + [6, -8, 8][i], 1, [-7, 3, 9][i], () => { bold(() => { r(i === 1 ? 'S' : 'Y', i === 1 ? B('0,-118 36,-96 66,-36 94,46 84,90 44,102 -44,102 -84,90 -94,46 -66,-36 -36,-96') : RR(-78, -104, 156, 208, 50)) }, 4); if (i !== 1) return at('filling', 0, 0, 1, 0, () => r('P', T('-44,70 -47,-34 -28,-66 8,-72 40,-50 45,24 24,58 -2,42 0,-14', [14, 14], 0, 1, true), 5)); at('core', 0, 0, 1, 0, () => r('P', E(0, -38, 25, 23), 5)); r('G', B('-38,32! 38,32! 40,101! 0,103 -40,101!')); for (const [u, w, t] of [[-34, -66, 110], [42, -34, 60], [-46, 4, 20], [48, 14, 130], [-66, 60, 80], [8, 8, 0]]) ink(L([pol(u, w, 7, t), pol(u, w, 7, t + 180)]), 6) }))
  })
  cell('M', 820, 550, 520, 580, () => {
    salad(1080, 1172, 330, 190, 19, 4)
    const broc = (x, y, k, a, n) => at('broc', x, y, k, a, () => { bold(() => { r('S', B('-32,0! -28,60 -40,180! 0,190 40,180! 28,60 32,0!')); r('G', bumps('-104,6 -112,-44 -70,-98 0,-118 70,-98 112,-44 104,6 40,24 -40,24', n, 24, .3)) }, 4); for (const [u, w] of [[-64, -36], [-10, -76], [52, -48], [-6, -20], [66, -6]]) ink(arcs(u, w, 26, 20, 200, 350), 5) })
    // a tomato in the middle, before the stalks and behind the two sausages; its star lies on its upper side
    const tomato = (x, y, q, t0) => { bold(() => r('R', E(x, y, q, q * .96)), 4); for (const t of [0, 72, 144, 216, 288]) ink(L([[x, y - q * .4], pol(x, y - q * .4, q * .32, t + t0)]), 7) }
    tomato(916, 728, 66, 20); tomato(1256, 740, 62, 40); broc(1099, 766, 1.08, 2, 74)
    // sausage octopuses, one standing, one leaning to look at it
    at('oct', 988, 938, .86, -4, () => { bold(() => r('P', B('0,-140 70,-122 92,-50 84,20 116,54 158,40! 156,84 110,98 62,76! 76,116 62,152! 30,142 28,104 0,72! -28,104 -30,142 -62,152! -76,116 -62,76! -110,98 -156,84 -158,40! -116,54 -84,20 -92,-50 -70,-122')), 4); eye(-30, -40, 12); eye(38, -40, 12); r('S', E(4, 4, 24, 19)); ink(E(4, 4, 9, 7), 5); ink(O('-60,-96 0,-108 60,-96'), 5) })
    at('oct', 1198, 940, .82, 14, () => { bold(() => r('P', B('0,-150 62,-132 84,-60 74,16 104,34 130,2! 152,42 118,78 68,70! 84,112 76,150! 42,144 34,104 6,72! -18,104 -18,144 -50,150! -66,112 -54,74! -92,92 -136,72 -134,30! -90,48 -70,14 -84,-60 -62,-132')), 4); ink(O('-50,-52 -34,-66 -18,-52'), 7); ink(O('14,-52 30,-66 46,-52'), 7); ink(O('-20,-18 0,-2 20,-18'), 7); ink(O('-52,-104 0,-118 52,-104'), 5) })
    bold(() => r('Y', bumps(ea(1086, 1062, 40, 38, 0, 288, 4), 48, 16, 0)), 2); at('mid', 1086, 1062, 1, 0, () => r('R', E(0, 0, 19), 5))
  })
  bold(() => r('M', moved(B('1150,1254! 1172,1234 1220,1236 1244,1254! 1252,1334 1244,1404! 1220,1420 1170,1420 1146,1404! 1138,1334'), -760, 30, 1, 0)), 3);
  // a dish of soy sauce at the corner, and the chopsticks: their tips lie on the edge of the box
  at('dish', 1310, 1372, 1, 0, () => { bold(() => r('P', E(0, 0, 116, 92)), 4); r('B', E(0, -4, 78, 56)); ink(O('-44,-8 -30,-28 -6,-36'), 5) })
  at('sticks', 770, 1278, 1, -12, () => { bold(() => { r('U', P('-600,-52 610,-30 610,-14 -600,-6')); r('U', P('-590,24 612,34 612,50 -590,70')) }, 3); for (const t of ['-500,-50 -500,-8', '-460,-49 -460,-9', '-490,26 -490,66', '-450,26 -450,65']) ink(L(t), 5) })
}),
scene('hotcocoa', 'Hot Cocoa Afternoon', () => {
  pen(4, () => { r('U', Q(-10, -10, 1520, 1120)); land('S', '-10,760 260,680 560,760 860,690 1200,760 1510,680'); each(4, i => fir([140, 330, 1098, 1330][i], [860, 900, 812, 850][i], [440, 330, 290, 470][i], i % 2 ? 'M' : 'G', i % 2 ? 'G' : 'M', 3)); land('S', '-10,890 400,850 900,900 1510,840'); each(9, i => ink(snow([230, 420, 90, 850, 1200, 1390, 1040, 400, 1250][i], [150, 330, 420, 130, 250, 160, 420, 90, 90][i], [30, 24, 22, 30, 26, 24, 20, 20, 20][i]), 5)) })
  function snow(x, y, q) { return [0, 60, 120].flatMap(t => L([pol(x, y, q, t), pol(x, y, q, t + 180)])) }
  pen(6, () => { r('B', Q(-10, -10, 1520, 60)); r('B', Q(-10, -10, 66, 1100)); r('B', Q(1444, -10, 66, 1100)); r('B', Q(726, -10, 48, 1100)); r('B', Q(-40, 1020, 1580, 70)) })
  r('O', Q(-10, 1090, 1520, 430))
  at('mug', 640, 1370, 1.24, 0, () => {
    bold(() => { r('R', T('240,-470 370,-500 430,-400 410,-250 330,-160 230,-140', [28, 30, 32, 32, 30, 28])) }, 6)
    const o = vessel(0, '290,-600 282,-300 268,-90 226,-10', .24, true)
    bold(() => r('R', o), 7)
    const ring = (c, y0, y1) => r(c, shp(ea(0, y0, 320, 62, 180, 0), ea(0, y1, 320, 62, 0, 180)))
    within(o, () => { ring('S', -470, -390); ring('G', -346, -180); ring('S', -140, -60)
      each(5, i => { const t = -64 + i * 32, x = 286 * Math.sin(t * Math.PI / 180), y = -263 + 62 * Math.cos(t * Math.PI / 180), k = Math.cos(t * Math.PI / 180) * .6 + .4; r(i % 2 ? 'Y' : 'S', P([[x, y - 58], [x + 58 * k, y], [x, y + 58], [x - 58 * k, y]])) })
      for (const y0 of [-430, -100]) ink(O(Array.from({ length: 25 }, (_, i) => { const t = -90 + i * 7.5; return [288 * Math.sin(t * Math.PI / 180), y0 + 62 * Math.cos(t * Math.PI / 180) + (i % 2 ? 14 : -14)] })), 5) }); ink(o, 6)
    r('B', E(0, -600, 260, 58)); ink(E(0, -600, 290, 69.6), 6)
  })
  at('cane', 776, 600, 1.15, 12, () => { const p = '0,-60 0,-180 0,-300 50,-390 130,-390 170,-310'; bold(() => r('S', T(p, [27, 27, 27, 27, 27, 27])), 4); within(T(p, [27, 27, 27, 27, 27, 27]), () => each(6, i => r('R', T(p, [27, 27, 27, 27, 27, 27], .1 + i * .155, .175 + i * .155, false)))); ink(T(p, [27, 27, 27, 27, 27, 27]), 5) })
  // cream, swirled up in three turns; the ridges climb with the swirl
  at('cream', 628, 566, 1.2, 0, () => {
    const tier = (o, list) => { bold(() => r('S', o), 4); within(o, () => { for (const t of list) ink(O(t), 5) }); ink(o, 5) }
    tier(B('-196,14 -206,-26 -176,-62 -100,-88 0,-98 100,-88 176,-62 206,-26 196,14 130,46 0,58 -130,46'), ['-176,34 -170,-10 -120,-60', '-116,56 -108,4 -56,-50', '-48,66 -40,12 10,-44', '24,66 32,12 76,-46', '92,70 100,10 146,-72', '152,60 162,0 206,-54'])
    tier(B('-138,-66 -146,-98 -112,-130 -40,-150 50,-150 120,-128 146,-96 138,-64 70,-36 0,-30 -70,-38'), ['-112,-46 -104,-84 -64,-124', '-52,-28 -44,-72 -4,-118', '14,-22 22,-68 58,-112', '76,-20 84,-66 122,-126'])
    tier(B('-80,-126 -86,-156 -56,-184 -10,-200 40,-252! 66,-204 88,-160 82,-126 40,-106 -34,-106'), ['-50,-106 -42,-142 -6,-176', '4,-96 14,-138 34,-196', '50,-104 60,-142 56,-190'])
  })
  // marshmallows afloat in front of it
  for (const [x, y, a] of [[418, 614, -8], [560, 630, 4], [846, 616, 8]]) at('mal', x, y, .86, a, () => { bold(() => { r('S', shp(ea(0, -34, 58, 22, 180, 0), [[58, -34], [60, 14]], ea(0, 14, 60, 20, 0, 180), [[-60, 14], [-58, -34]])); r('S', E(0, -34, 58, 22)) }, 3) })
  at('plate', 1190, 1360, 1, 0, () => { bold(() => { r('K', E(0, 40, 290, 90)) }, 4)
    const st = (x, y, k, a) => at('st', x, y, [k, k * .62], 0, () => { const star = (q, p) => B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? q : p, i * 36 - 90 + a))); bold(() => r('B', star(92, 144)), 4); r('S', star(50, 82)); each(5, i => dot(...pol(0, 0, 40, i * 72 - 90 + a), 7)) })
    st(-104, -8, .94, -8); st(100, 6, .94, 44) })
  at('sprig', 180, 1400, 1, 0, () => { bold(() => { foil(20, 10, 196, -156, 'G', .56, true); foil(10, 0, 230, -60, 'G', .5, true); foil(20, 20, 210, 10, 'M', .5, true) }, 3); bold(() => { r('R', E(0, 0, 36)); r('R', E(52, 30, 36)); r('R', E(-10, 60, 36)) }, 3); for (const [u, w] of [[0, 0], [52, 30], [-10, 60]]) ink(arcs(u, w, 20, 20, 190, 270), 4) })
}),
]
