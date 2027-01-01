import { ARC, ARCH, B, E, F, FUR, L, O, P, PET, Q, RR, SEC, STAR, T, along, at, belt, bg, bold, bricks, cloud, dot, each, glint, ink, land, pair, pairInk, pane, pen, planks, pol, r, rnd, scene, short, star, stone, ticks, tulip, within } from '../kit.mjs'
// ---- helpers of the seasons
const mir = p => [...p, ...p.slice(1).reverse().filter(q => q[0]).map(([x, y, ...c]) => [-x, y, ...c])]
const maple = (x, y, q, a, c) => at('maple', x, y, q / 100, a, () => { ink(O('0,30 4,62 -6,92'), 7); r(c, P(mir([[0, -100], [16, -64], [36, -74], [30, -32], [60, -58], [68, -40], [98, -36], [80, -12], [92, 6], [46, 22], [50, 40], [8, 32], [0, 34]]))); ink(L('0,32 0,-66'), 4); pairInk(L('0,30 66,-28'), 4); pairInk(L('0,31 60,8'), 4) })
const oak = (x, y, q, a, c) => at('oak', x, y, q / 100, a, () => { ink(O('0,80 4,100 -4,120'), 7); r(c, B(mir([[0, -104], [24, -90], [22, -68], [46, -62], [46, -38], [26, -28], [52, -14], [50, 12], [26, 20], [36, 42], [22, 56], [6, 88], [0, 90]]))); ink(L('0,88 0,-76'), 4); pairInk(L('0,-26 28,-48'), 4); pairInk(L('0,24 32,2'), 4) })
const elm = (x, y, l, a, c, w = l * .5) => at('elm', x, y, 1, a, () => { ink(L([[-l * .16, 0], [0, 0]]), 7); r(c, PET(0, 0, 0, 0, l, w, .42)); ink(L([[0, 0], [l * .8, 0]]), 4); if (l < 175) ticks([[l * .2, 0], [l * .75, 0]], 3, w * .2, 40, 4); else each(3, i => { const u = l * (.2 + i * .2), h = w * [.3, .32, .24][i]; ink(L([[u, 0], [u + h * .9, -h]]), 4); ink(L([[u, 0], [u + h * .9, h]]), 4) }) })
// the same leaf with its veins ending inside, so it is always one area
const elmS = (x, y, l, a, c, w = l * .5) => at('elm', x, y, 1, a, () => { const s = PET(0, 0, 0, 0, l, w, .42); ink(L([[-l * .16, 0], [0, 0]]), 7); r(c, s); short(s, () => { ink(L([[l * .1, 0], [l * .74, 0]]), 4); for (const u of [.3, .5]) for (const f of [-1, 1]) ink(L([[l * u, 0], [l * u + w * .24, f * w * .26]]), 4) }, 11) })
const acorn = (x, y, q, a, c = 'S', c2 = 'B') => at('acorn', x, y, q / 100, a, () => { r(c, B('-52,-10! -50,40 -24,82 0,104! 24,82 50,40 52,-10!')); ink(O('26,20 24,46 12,66'), 4); r(c2, B('-66,0! -60,-44 -20,-66 -8,-68! -10,-96! 12,-92! 8,-68! 22,-66 60,-44 66,0! 0,14')); ink(O('-44,-24 0,-12 44,-24'), 4) })
const flake = (x, y, q, w = 5) => at('flake', x, y, 1, x % 30, () => each(6, i => at('arm', 0, 0, 1, i * 60, () => { ink(L([[0, 0], [q, 0]]), w); ink(L([[q * .84, -q * .26], [q * .55, 0], [q * .84, q * .26]]), w) })))
const heart = (x, y, q, c, a = 0) => at('heart', x, y, q / 100, a, () => r(c, B('0,-46! 24,-88 70,-92 98,-56 88,-8 46,44 0,86! -46,44 -88,-8 -98,-56 -70,-92 -24,-88')))
const cottage = (x, y, k, c, c2, f = 1, door = 'B') => at('cottage', x, y, [k * f, k], 0, () => { r('B', P('70,-290 110,-290 110,-190 70,-190')); r('M', B('60,-300! 64,-322 90,-330 118,-322 122,-296!'))
  r(c2, P('0,-150 170,-160 170,0 0,10')); r(c, P('-150,-10 -150,-140 -75,-262 0,-150 0,10')); r(door, B('-106,-6! -106,-70 -78,-96 -50,-70 -50,2!')); { const u = f < 0 ? 2000 : 0; r('Y', Q(54 + u, -118, 64, 58)); if (!u) { ink(L('86,-118 86,-60'), 4); ink(L('54,-90 118,-90'), 4) } } r('Y', E(-76, -152, 17))
  r('M', B('-75,-296! 110,-300! 206,-150! 190,-126 160,-140 130,-118 96,-138 60,-116 24,-138 6,-118! -20,-150 -76,-236! -150,-116! -176,-110 -186,-132!')); ink(L('-75,-262 -72,-286'), 4) })
const bow = (x, y, k, c, c2 = c, a = 0, tails = true) => at('bow', x, y, k, a, () => {
  if (tails) { r(c, B('-16,4! -34,90 -92,190! -58,184! -36,214! 6,110 14,10!')); r(c, B('16,4! 40,84 88,176! 54,178! 38,212! 0,110 -10,10!')) }
  pair(c, B('0,-14! 50,-78 128,-104 168,-62 160,6 116,44 50,28 0,14!')); pair(c2, B('58,-8! 96,-44 140,-52 142,-10 118,18!')); pairInk(O('20,-10 40,-26 62,-38'), 4); pairInk(O('20,8 44,14 70,20'), 4)
  r(c2, B('-26,-22 0,-28 26,-22 30,2 24,26 0,30 -24,26 -30,2')) })
const pumpkin = (x, y, w, h, c = 'O', c2 = 'Y', stem = 'G', lean = 1) => at('pumpkin', x, y, [w / 200, h / 200], 0, () => {
  pair(c, E(66, -84, 36, 72, 6)); pair(c2, E(42, -90, 38, 84, 3)); r(c, E(0, -92, 34, 90))
  r(stem, B(`-16,-166! -14,-196 ${lean * 14 - 14},-226! ${lean * 14 + 16},-222! 14,-196 22,-164! 0,-156`)) })
const robin = (x, y, k = 1, c = 'B', c2 = 'R', c3 = 'S') => at('robin', x, y, k, 0, () => { ink(O('-14,-12 -12,4 -26,8'), 6); ink(O('14,-12 16,4 2,8'), 6)
  r(c, B('60,-62! 140,-34 186,-20! 176,2! 120,-6 60,-22!')); r(c, B('-86,-130 -70,-170 -30,-184 10,-164 34,-128 76,-88 96,-48! 60,-18 10,-4 -40,-12 -76,-46 -92,-92')); r(c3, B('-34,-14! 4,-40 60,-36 88,-44! 60,-18 10,-4')); r(c2, B('-85,-128! -60,-120 -46,-140 -22,-134 -12,-90 -20,-50 -36,-13! -76,-46 -92,-92'))
  r(c, B('4,-122! 50,-104 88,-66 122,-22! 70,-28 24,-46 2,-80')); ink(O('24,-70 58,-52 92,-38'), 4); ink(O('26,-92 56,-76 84,-56'), 4); r('Y', P('-84,-152 -124,-134 -86,-124')); dot(-50, -150, 8) })
// an eye: black with a spot of light
const spark = (x, y, a = 9, b = a * 1.4) => ink([...E(x, y, a, b), ...F(E(-x + a * .3, y - b * .36, a * .34, b * .28))], 2, true)
const egg = (x, y, q, a, c, draw) => at('egg', x, y, q / 100, a, () => { const s = B('0,-130 60,-100 96,-20 90,50 50,92 0,104 -50,92 -90,50 -96,-20 -60,-100'); bold(() => r(c, s), 4); let more; within(s, () => { more = draw() }); more?.() }) // what draw returns is drawn after the cut
// grass: one area whose edge is blades leaning this way and that
const turf = (c, x0, x1, y, h, step = 60, bottom = 1520, w) => { const p = [`${x0},${bottom}!`, `${x0},${y}!`], n = Math.round((x1 - x0) / step); each(n, i => { const x = x0 + i * step, l = [1, .62, .86, .5, .74][i % 5] * h, d = [-.16, .24, .1, -.24, .28][i % 5] * h; p.push(`${x + step * .16 + d * .22},${y - l * .5}`, `${x + step * .5 + d},${y - l}!`, `${x + step * .78 + d * .22},${y - l * .45}`, `${x + step},${y}!`) }); p.push(`${x1},${bottom}!`); r(c, B(p.join(' ')), w) }
// someone sitting, seen from the side, looks to the right; 0,0 the ground under the seat, which is 160 high
// stands for n areas that are no longer drawn, so that the count of the later ones stays
const gone = n => each(n, () => r('G', E(-900, -900, 20)))
const boot = (x, y, c, k = 1) => at('boot', x, y, k, 0, () => { r(c, B('-36,-84! 34,-84! 36,-46 66,-34 102,-22 108,0! -40,0!')); ink(L('-38,-14 104,-14'), 5) })
const apple = (x, y, q, c = 'R', a = 0) => at('apple', x, y, q / 100, a, () => { bold(() => r(c, B('0,-72! 40,-98 88,-76 100,-14 78,56 34,96 0,84 -34,96 -78,56 -100,-14 -88,-76 -40,-98')), 4); ink(O('0,-70 2,-100 18,-126'), 8); r('G', PET(8, -92, -20, 0, 74, 38, .5)); ink(O('-74,-20 -66,-50 -44,-66'), 5) })
// ---- joined outlines: several closed shapes become one area with one contour
const ring = sh => { const p = []; for (const [o, ...v] of sh) { if (o === 'Z') break; if (o === 'C') { const [x, y] = p.at(-1); for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; p.push([u ** 3 * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t ** 3 * v[4], u ** 3 * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t ** 3 * v[5]]) } } else p.push(v) }
  const q = p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > .05 }); return turnOf(q) < 0 ? q.reverse() : q }
const turnOf = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0)
const inside = (p, [x, y]) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w }
const unite = (p, b) => {
  p = p.map(([x, y], i) => [x + .0137 + i % 7 * .0011, y + .0171 + i % 5 * .0013]); const node = q => q.map(v => ({ p: v })), A = node(p), C = node(b), ins = [A.map(() => []), C.map(() => [])]; let any = false
  p.forEach((a, i) => b.forEach((c, j) => { const a2 = p[(i + 1) % p.length], c2 = b[(j + 1) % b.length], x = a2[0] - a[0], y = a2[1] - a[1], u = c2[0] - c[0], v = c2[1] - c[1], n = x * v - y * u; if (Math.abs(n) < 1e-12) return
    const t = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / n, q = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / n; if (!(t > 0 && t < 1 && q > 0 && q < 1)) return
    const at = [a[0] + t * x, a[1] + t * y], e = { p: at, t, x: true }, f = { p: at, t: q, x: true }; e.twin = f; f.twin = e; ins[0][i].push(e); ins[1][j].push(f); any = true }))
  if (!any) return inside(b, p[0]) ? [b] : inside(p, b[0]) ? [p] : [p, b]
  const lists = [A, C].map((l, k) => { const o = l.flatMap((n, i) => [n, ...ins[k][i].sort((a, c) => a.t - c.t)]); o.forEach((n, i) => { n.next = o[(i + 1) % o.length]; n.prev = o[(i + o.length - 1) % o.length] }); return o })
  lists.forEach((l, k) => { for (const n of l) if (n.x) n.ahead = !inside(k ? p : b, [(n.p[0] + n.next.p[0]) / 2, (n.p[1] + n.next.p[1]) / 2]) })
  const out = []
  for (const n of lists[0]) if (n.x && !n.used) { const q = []; let c = n, guard = 0; do { c.used = c.twin.used = true; const on = c.ahead; do { c = on ? c.next : c.prev; q.push(c.p) } while (!c.x && ++guard < 9000); c.used = true; c = c.twin; c.used = true } while (c !== n && c !== n.twin && ++guard < 9000); if (q.length > 2) out.push(q) }
  return out.sort((a, c) => Math.abs(turnOf(c)) - Math.abs(turnOf(a)))
}
const union = (...shapes) => { let [cur, ...rest] = shapes.map(ring); const more = []; for (const s of rest) { const [a, ...h] = unite(cur, s); cur = turnOf(a) < 0 ? [...a].reverse() : a; more.push(...h.filter(q => Math.abs(turnOf(q)) > 300).map(q => turnOf(q) > 0 ? [...q].reverse() : q)) } return [cur, ...more].flatMap(q => P(q)) }
const mitt = (x, y, k, a, c = 'R', f = 1) => at('mitt', x, y, [k, k * f], a, () => { r(c, B('-6,-22! 18,-26 28,-46 46,-54 56,-40 50,-20! 78,-22 98,-4 94,18 70,32 30,30 -6,24!')); r('S', B('-18,-28! 2,-28! 6,28! -18,28!')) })
// a branch of fir: a tapering body whose edge is needles that lie forward, its twig and some needles within
const pine = (t, w, c = 'G', step = 34, l = 30) => at('pine', 0, 0, 1, 0, () => { const len = (() => { let s = 0, o = along(t, 0).p; for (let i = 1; i <= 24; i++) { const q = along(t, i / 24).p; s += Math.hypot(q[0] - o[0], q[1] - o[1]); o = q } return s })(), n = Math.max(3, Math.round(len / step)), f = u => { const { p, t: v } = along(t, u), h = Math.hypot(...v) || 1; return [p, [v[0] / h, v[1] / h], w / 2 * (u < .12 ? .72 + u * 2.3 : 1 - .62 * ((u - .12) / .88) ** 1.5)] }, L1 = [], R1 = []
  const put = (o, s, u, more, on, corner) => { const [p, d, q] = f(u), z = [p[0] - d[1] * s * (q + more) + d[0] * on, p[1] + d[0] * s * (q + more) + d[1] * on]; if (corner) z.corner = true; o.push(z) }
  for (const [s, o] of [[1, L1], [-1, R1]]) for (let i = 0; i < n; i++) { const g = l * (1 - .35 * i / n) * (i % 3 === 1 ? .8 : 1); put(o, s, i / n, 0, 0, true); put(o, s, (i + .5) / n, g * .42, step * .12); put(o, s, Math.min(1, (i + .7) / n), g, step * .62, true); put(o, s, Math.min(1, (i + .86) / n), g * .34, step * .2) }
  const [e, d, q] = f(1), tip = [e[0] + d[0] * l * 1.6, e[1] + d[1] * l * 1.6]; tip.corner = true; const end = s => { const z = [e[0] - d[1] * s * q, e[1] + d[0] * s * q]; z.corner = true; return z }
  r(c, B([...L1, end(1), tip, end(-1), ...R1.reverse()])); ink(O(t), 6); each(n, i => { if (i % 2 || n < 5) for (const s of [1, -1]) { const [p, d, q] = f((i + .3) / n), z = q * .72; if (q > 16) ink(L([[p[0] + d[0] * 6 - d[1] * s * 6, p[1] + d[1] * 6 + d[0] * s * 6], [p[0] + d[0] * z * .9 - d[1] * s * z, p[1] + d[1] * z * .9 + d[0] * s * z]]), 4) } }) })
const welly = (x, y, c, k = 1, a = 0, f = 1) => at('welly', x, y, [k * f, k], a, () => { r(c, B('-38,-142! 0,-134 38,-142! 38,-60 62,-42 98,-28 108,-2 104,14! 36,16 28,12 -36,14! -42,-20 -36,-60')); ink(O('-40,-2 0,2 32,-2 106,0'), 5); ink(O('-36,-118 0,-110 36,-118'), 4) })
const drops = (c, list) => { for (const [x, y, a, k = 1] of list) at('drop', x, y, k, a, () => r(c, B('0,-46! 20,-8 25,14 0,33 -25,14 -20,-8'))) }
// ---- new helpers: things and places that carry a page
// the loops and the knot of a ribbon on a parcel
const pair2 = (x, y, k, c) => at('loops', x, y, k, 0, () => { pair(c, B('0,0! 24,-54 74,-66 86,-30 56,-4')); r(c, E(0, -6, 17, 15)) })
const C = (...p) => p.map(([x, y, c]) => c ? Object.assign([x, y], { corner: true }) : [x, y])
// the front half of an ellipse, from the left to the right (down) or from the right to the left
const half = (x, y, rx, ry, back = false) => { const k = .5523, s = back ? -1 : 1; return [['C', x - s * rx, y + k * ry, x - s * k * rx, y + ry, x, y + ry], ['C', x + s * k * rx, y + ry, x + s * rx, y + k * ry, x + s * rx, y]] }
// a band round a turned thing between the heights y0 (half width a) and y1 (half width b); f: how flat the circles are
const hoop = (x, y0, a, y1, b, f = .2) => [['M', x - a, y0], ...half(x, y0, a, a * f), ['L', x + b, y1], ...half(x, y1, b, b * f, true), ['Z']]
// the same with its top side showing: draw from the lowest up
const drum = (c, x, y0, a, y1, b, f = .2) => { r(c, [['M', x - a, y0], ...half(x, y0, a, -a * f), ['L', x + b, y1], ...half(x, y1, b, b * f, true), ['Z']]); ink([['M', x - a, y0], ...half(x, y0, a, a * f)], 6) }
// a hollow ring between two ellipses
const annulus = (x, y, a, b, c, e) => [...E(x, y, a, b), ...F(E(-x, y, c, e))]
// a conifer: tiers with drooping, uneven tips, `n` of them; snow lies on them when `snow` is a color
const conifer = (x, y, h, w, n, c = 'G', c2 = c, snow = 0) => at('conifer', x, y, 1, 0, () => {
  r('B', P([[-w * .05, -h * .12], [w * .05, -h * .12], [w * .065, 0], [-w * .065, 0]])); const band = h * .76 / n
  each(n, i => { const f = i / n, last = i === n - 1, yb = -h * (.08 + .76 * f), top = last ? -h : yb - h * 1.42 / n, a = w / 2 * (1 - .74 * f), k = Math.max(2, Math.min(4, Math.round(a / 44))), L1 = a * rnd(.92, 1.06), R1 = a * rnd(.92, 1.06), hh = yb - top, e = Math.min(a * .17, band * .3)
    const p = [[0, top, 1], [R1 * .2, top + hh * .4], [R1 * .52, top + hh * .74], [R1, yb, 1]], side = q => q > 0 ? q * R1 : q * L1, g = q => yb + e * (1 - (q / a) ** 2)
    for (let j = 1; j <= k; j++) { const u = side(1 - 2 * j / k), z = side(1 - 2 * (j - .5) / k); p.push([z, g(z) - e * rnd(.75, 1)]); if (j < k) p.push([u + rnd(-.04, .04) * a, g(u) + e * rnd(.1, .4), 1]) }
    p.push([-L1, yb, 1], [-L1 * .52, top + hh * .74], [-L1 * .2, top + hh * .4]); const s = B(C(...p)); r(i % 2 ? c2 : c, s)
    if (snow && band > 90) { const z = last ? top + hh * .5 : yb - band * .5, q = a * 1.1, v = band * .1; within(s, () => r(snow, B(C([0, top - 20, 1], [q, top, 1], [q, z, 1], [q * .5, z + v * 1.6], [q * .16, z - v], [-q * .2, z + v * 1.8], [-q * .56, z - v * .4], [-q, z + v, 1], [-q, top, 1])))) }
    else if (a > 40) for (const m of [-.3, .34]) ink(O([[m * a * .8, yb - band * .62], [m * a * 1.1, yb - band * .3]]), 4)
  }) })
// an old house seen from the front. kind: 0 gable, 1 hipped roof with a dormer, 2 stepped gable, 3 bell gable
const oldhouse = (x, y, w, h, { c = 'S', roof = 'R', win = 'Y', door = 'B', kind = 0, rows = 2, cols = 2, timber = 0, snow = 0, arch = 0, g = .62 } = {}) => at('oldhouse', x, y, 1, 0, () => {
  const a = w / 2, G1 = w * g, ty = -h
  if (kind === 1) { r(c, Q(-a, -h, w, h)); r(roof, P([[-a - w * .07, ty], [-a * .62, ty - G1], [a * .62, ty - G1], [a + w * .07, ty]])); if (w > 180) { r(c, P([[-w * .15, ty - 2], [-w * .15, ty - G1 * .42], [0, ty - G1 * .74], [w * .15, ty - G1 * .42], [w * .15, ty - 2]])); r(win, Q(-w * .075, ty - G1 * .4, w * .15, G1 * .3)); ink(L([[-w * .2, ty - G1 * .4], [0, ty - G1 * .86], [w * .2, ty - G1 * .4]]), 6) } else each(2, i => ink(L([[-a * (.5 + i * .2) + (i ? 0 : 20), ty - G1 * (.7 - i * .36)], [a * (.2 + i * .3), ty - G1 * (.7 - i * .36)]]), 4)) }
  if (kind === 0) { r(c, P([[-a, 0], [-a, ty], [0, ty - G1], [a, ty], [a, 0]])); if (timber) { ink(L([[-a, ty], [a, ty]]), 5); for (const s of [-1, 1]) ink(L([[s * a * .3, ty], [s * a * .56, ty - G1 * .4]]), 5) } r(win, ARCH(-w * .09, ty - G1 * .5, w * .18, G1 * .36)); const o = w * .09, k = w * .1; r(snow || roof, P([[-a - o, ty + o * g * 1.9], [0, ty - G1 - k], [a + o, ty + o * g * 1.9], [a + o - k * .2, ty + o * g * 1.9 + k * .9], [0, ty - G1 + k * .35], [-a - o + k * .2, ty + o * g * 1.9 + k * .9]])) }
  if (kind === 2) { const n = 3, p = [[-a, 0], [-a, ty]]; for (let i = 0; i < n; i++) p.push([-a + a * .78 * (i + .0) / n, ty - G1 * (i + 1) / n * .86], [-a + a * .78 * (i + 1) / n, ty - G1 * (i + 1) / n * .86]); p.push([-a * .22, ty - G1 * 1.06], [a * .22, ty - G1 * 1.06]); const q = p.slice(0, -2).map(([u, v]) => [-u, v]).reverse(); r(c, P([...p, ...q])); r(win, ARCH(-w * .09, ty - G1 * .6, w * .18, G1 * .4)); ink(L([[-a, ty + 4], [a, ty + 4]]), 5) }
  if (kind === 3) { r(c, B(C([-a, 0, 1], [-a, ty, 1], [-a * .8, ty - G1 * .12], [-a * .62, ty - G1 * .4], [-a * .42, ty - G1 * .72, 1], [-a * .42, ty - G1 * .84, 1], [0, ty - G1 * 1.08], [a * .42, ty - G1 * .84, 1], [a * .42, ty - G1 * .72, 1], [a * .62, ty - G1 * .4], [a * .8, ty - G1 * .12], [a, ty, 1], [a, 0, 1]))); r(win, E(0, ty - G1 * .56, w * .09)); ink(L([[-a, ty], [a, ty]]), 5) }
  const gh = door ? h * .34 : 0, H = (h - gh) / rows, ww = w * .58 / cols, gap = (w - ww * cols) / (cols + 1), wh = Math.min(H * .62, ww * 1.5)
  each(rows, j => each(cols, i => { const u = -a + gap + i * (ww + gap), v = ty + H * j + (H - wh) * .55; r(win, arch ? ARCH(u, v, ww, wh) : Q(u, v, ww, wh)); if (ww > 64) { ink(L([[u + ww / 2, v + (arch ? ww * .1 : 0)], [u + ww / 2, v + wh]]), 4); ink(L([[u, v + wh * .52], [u + ww, v + wh * .52]]), 4) } }))
  if (door) { ink(L([[-a, -gh], [a, -gh]]), 5); r(door, ARCH(-w * .13, -gh * .82, w * .26, gh * .82)); r(win, Q(-a + w * .1, -gh * .7, w * .18, gh * .38)); r(win, Q(a - w * .28, -gh * .7, w * .18, gh * .38)) } })
// a basket of willow: `a` half its width at the rim, `b` at the foot, h high; the weave goes over and under
const weave = (x, y, a, h, b, c = 'S', c2 = 'O', rows = 4, n = 7, fit = [], name = 'weave') => at(name, x, y, 1, 0, () => { const body = hoop(0, -h, a, 0, b, .14), w = t => b + (a - b) * t; bold(() => r(c, body), 5)
  within(body, () => each(rows, j => { const y0 = -h + 34 + j * (h - 34 + b * .1) / rows, d = (h - 34 + b * .1) / rows, q = w(1 - (y0 + h) / h) * 1.02, sag = u => q * .14 * Math.sqrt(Math.max(0, 1 - u * u)); each(n + 1, i => { const u = (k => Math.sin((-90 + k * 180 / n) * Math.PI / 180)), k = i - (j % 2) * .5, p = Math.max(-1, u(Math.max(0, k))), e = Math.min(1, u(Math.min(n, k + 1))); if (e - p < .04) return; const even = k => (.1 * u(k) + .9 * (2 * k / n - 1)) * (fit[j] || 1), a = k <= .5 ? -1.2 : even(k), z = k + 1 >= n - .5 ? 1.2 : even(k + 1), m = (Math.max(-1, a) + Math.min(1, z)) / 2, t = j ? y0 : y0 - 26; r((i + j) % 2 ? c2 : c, B(C([a * q, t + sag(a) + 3, 1], [m * q, t + sag(m) - 5], [z * q, t + sag(z) + 3, 1], [z * q, y0 + d + sag(z) - 3, 1], [m * q, y0 + d + sag(m) + 5], [a * q, y0 + d + sag(a) - 3, 1])), 5) }) })); ink(body, 8)
  bold(() => r(c2, hoop(0, -h - 14, a + 14, -h + 26, a + 12, .14)), 4); each(9, i => { const u = Math.sin((-72 + i * 18) * Math.PI / 180), yy = -h - 14 + (a + 14) * .14 * Math.sqrt(1 - u * u); ink(L([[u * (a + 10) - 3, yy + 13], [u * (a + 10) + 3, yy + 29]]), 4) }) })
// a splash: fingers of water that lean outwards from one round foot
const splash = (c, x, y, w, h, n) => at('splash', x, y, 1, 0, () => { const p = [[-w, 0, 1]], tip = [], g = 2 * w * .9 / n; each(n, i => { const m = -w * .9 + g * (i + .5), v = m / w, q = h * (i % 2 ? .62 : 1) * (1.05 - .4 * v * v) , t = m + v * q * .42, e = g * .19; tip.push([m, t, q]); p.push([m - g * .3 + v * q * .1, -q * .34], [t - e, -q + e * 1.3], [t - e * .6, -q + e * .1], [t, -q - e * .3], [t + e * .6, -q + e * .1], [t + e, -q + e * 1.3], [m + g * .3 + v * q * .1, -q * .34]); if (i < n - 1) p.push([m + g / 2, -h * .06]) }); p.push([w, 0, 1], [w * .74, w * .13], [w * .36, w * .185], [0, w * .2], [-w * .36, w * .185], [-w * .74, w * .13])
  bold(() => r(c, B(C(...p))), 5); for (const [m, t, q] of tip) ink(O([[m * .98, h * .1], [m + (t - m) * .4, -q * .34], [m + (t - m) * .72, -q * .62]]), 5) })
// an open cherry blossom; its petals are notched
const blossom = (x, y, q, a = 0, c = 'P', c2 = 'S') => at('blossom', x, y, q / 100, a, () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => r(c, B('0,-10! -34,-34 -50,-72 -34,-102 -12,-104! 0,-90! 12,-104! 34,-102 50,-72 34,-34')))); r(c2, E(0, 0, 25)); each(5, i => { ink(L([pol(0, 0, 34, i * 72 - 90), pol(0, 0, 56, i * 72 - 90)]), 4) }) })
// ---- helpers C
// a twig of fir: a slim body with long needles on both sides that lean forward; the twig itself shows at its foot
const firC = (t, w = 34, l = 40, c = 'G', step = 25, rib = .6) => at('fir', 0, 0, 1, 0, () => { let len = 0, o = along(t, 0).p; for (let i = 1; i <= 20; i++) { const q = along(t, i / 20).p; len += Math.hypot(q[0] - o[0], q[1] - o[1]); o = q }
  const n = Math.max(4, Math.round(len / step)), side = s => { const p = []; for (let i = 0; i < n; i++) { const g = (u, m, on) => { const { p: a, t: v } = along(t, Math.min(1, u)), h = Math.hypot(...v) || 1; return [a[0] + (v[0] * on - v[1] * s * m) / h, a[1] + (v[1] * on + v[0] * s * m) / h] }, u = i / n, b = w / 2 * (1 - .55 * u), q = l * [1, .82, .94, .76][(i + (s > 0 ? 1 : 0)) % 4] * (1 - .25 * u); p.push(g(u, b, 0), g(u + .55 / n, b + q * .72, q * .72)) } return p }
  const e = along(t, 1), h = Math.hypot(...e.t) || 1, d = [e.t[0] / h, e.t[1] / h], tip = m => [e.p[0] + d[0] * l * .9 - d[1] * m, e.p[1] + d[1] * l * .9 + d[0] * m]
  r(c, P([...side(1), [e.p[0] - d[1] * w * .2, e.p[1] + d[0] * w * .2], tip(0), [e.p[0] + d[1] * w * .2, e.p[1] - d[0] * w * .2], ...side(-1).reverse()])); if (rib) ink(O([0, .25, .5, .75, 1].map(u => along(t, u * rib).p)), 5) })
// a cone of fir; `n` rows of scales
const coneC = (x, y, k, a, c = 'B') => at('cone', x, y, k, a, () => { const s = B('0,-128 44,-100 78,-34 76,40 40,86 0,96 -40,86 -76,40 -78,-34 -44,-100'); bold(() => r(c, s), 4); short(s, () => { const g = 68; each(6, j => each(5, i => { const u = -2.5 * g + i * g + (j % 2) * g / 2, v = 74 - j * g * .66; ink(O(`${u + g * .17},${v - g * .1} ${u + g * .28},${v + g * .12} ${u + g / 2},${v + g * .22} ${u + g * .72},${v + g * .12} ${u + g * .83},${v - g * .1}`), 5) })) }, 9) })
// a window of an old house: 0 plain with a cross, 1 with a round head, 2 with shutters drawn beside it, 3 with a box of flowers
const winC = (c, x, y, w, h, kind = 0) => { r(c, kind === 1 ? ARCH(x, y, w, h) : Q(x, y, w, h)); if (h < 62) return; const v = kind === 1 ? .42 : .3; ink(L([[x, y + h * v], [x + w, y + h * v]]), 4); ink(L([[x + w / 2, y + (kind === 1 ? 4 : 0)], [x + w / 2, y + h * v]]), 4)
  if (kind === 2) at('shutter', 0, 0, 1, 0, () => { for (const u of [x - 32, x + w]) r('G', Q(u, y, 32, h)) })
  if (kind === 3) at('flowers', 0, 0, 1, 0, () => { const z = y + h, g = (w + 14) / 3; r('G', B(C([x - 7, z + 28, 1], ...[0, 1, 2].flatMap(i => [[x - 7 + i * g, z - 4, 1], [x - 7 + (i + .5) * g, z - 14]]), [x + w + 7, z - 4, 1], [x + w + 7, z + 28, 1]))) }) }
// rows of roof tiles as lines, to be cut with within()
const tilesC = (x, y, w, h, q = 30, d = 24) => { for (let j = 0; j * d < h; j++) ink(O(Array.from({ length: Math.ceil(w / q) * 2 + 3 }, (_, i) => [x - q + (j % 2) * q / 2 + i * q / 2, y + j * d + (i % 2 ? 9 : 0)])), 4) }
// a maple leaf in any view: f is how wide its right half is seen; below 0 that half is folded over and shows its back in c2
const mapleC = (x, y, q, a, c, c2 = c, f = 1, name = 'maple') => at(name, x, y, q / 100, a, () => { const h = [[0, -100], [16, -64], [36, -74], [30, -32], [60, -58], [68, -40], [98, -36], [80, -12], [92, 6], [46, 22], [50, 40], [8, 32], [0, 34]], w = q > 100 ? 5 : 4
  ink(O('0,30 5,58 -4,86'), 7); if (f > 0) r(c, P([...h.map(([u, v]) => [u * f, v]), ...h.slice(1).reverse().map(([u, v]) => [-u, v])])); else r(c, P(h.map(([u, v]) => [-u, v])))
  ink(L('0,32 0,-70'), w); for (const [u, v] of [[-66, -30], [-60, 8]]) ink(L([[0, 30], [u, v]]), w)
  if (f > 0) for (const [u, v] of [[66, -30], [60, 8]]) ink(L([[0, 30], [u * f, v]]), w); else { r(c2, B(C([0, -100, 1], [f * 24, -70, 1], [f * 52, -72, 1], [f * 62, -38, 1], [f * 96, -26, 1], [f * 84, 4, 1], [f * 54, 18, 1], [f * 36, 32, 1], [0, 34, 1]))); ink(L([[0, 26], [f * 52, -28]]), w) } })
// a row of n stitches along the points
const stitchC = (t, n, w = 5, part = .56) => { for (let i = 0; i < n; i++) ink(L([along(t, (i + .5 - part / 2) / n).p, along(t, (i + .5 + part / 2) / n).p]), w) }
// a feather with a round tip, from the root (x, y) along a; a short shaft near its tip
const plumesB = (x, y, a, l, w, c, k = 5) => at('plume', x, y, 1, a, () => { r(c, B(C([0, -w * .3, 1], [l * .4, -w * .5], [l * .8, -w * .46], [l, 0], [l * .8, w * .46], [l * .4, w * .5], [0, w * .3, 1])), k); ink(O([[l * .8, w * .05], [l * .93, 0]]), 4) })
// a piece of light on moving water: a ragged band; `v` turns it about
const shardsB = (c, x, y, w, h = 20, v = 1) => at('shard', x, y, [v, 1], 0, () => r(c, B(C([-w, 2, 1], [-w * .62, -h * .8], [-w * .2, -h * .5], [w * .24, -h], [w * .6, -h * .45], [w, -h * .3, 1], [w * .66, h * .55], [w * .2, h * .45], [-w * .22, h], [-w * .6, h * .5]))))
// a tree dressed for a feast: full tiers with rounded tips, chains of beads slung across, a ball under every second tip
const feasttreeB = (x, y, h, w, n) => at('feasttree', x, y, 1, 0, () => {
  r('B', Q(-w * .065, -h * .2, w * .13, h * .2)); const T0 = [], band = h * .74 / n
  each(n, i => { const f = i / n, a = w / 2 * (1 - .8 * f), yb = -h * .17 - band * i, top = i === n - 1 ? -h : yb - band * 1.55, k = [6, 5, 4, 3, 2][i + 5 - n], p = [[0, top, 1], [a * .3, top + (yb - top) * .5], [a * .66, top + (yb - top) * .78], [a, yb - 4], [a * .98, yb + 12]]; const u = j => a * (.92 - 1.84 * j / k)
    for (let j = 0; j < k; j++) { const m = (u(j) + u(j + 1)) / 2, sag = q => 26 * (1 - (q / a) ** 2) + 12; if (j) p.push([u(j), yb - 14 + sag(u(j)), 1]); p.push([m, yb + 16 + sag(m)]) }
    p.push([-a * .98, yb + 12], [-a, yb - 4], [-a * .66, top + (yb - top) * .78], [-a * .3, top + (yb - top) * .5]); const s = B(C(...p)); T0.push([a, yb, top, k]); bold(() => r(i % 2 ? 'M' : 'G', s), 2)
    const g = yb - band * .36; if (i < n - 1) within(s, () => { const b = t => [-a * 1.1 + 2.2 * a * t, g + 64 * (4 * t * (1 - t)) - 50 - (t - .5) * 30]; r('Y', T(Array.from({ length: 7 }, (_, q) => b(q / 6)), [15, 15])) }) })
  for (const [i, [a, yb, , k]] of T0.entries()) each(k - 1, j => { if ((j + i) % 2 && k > 3) return; const q = a * (.92 - 1.84 * (j + 1) / k), v = yb + 26 * (1 - (q / a) ** 2) + 20; r(['R', 'P', 'O'][(i + j) % 3], E(q, v, 23)); ink(O([[q - 11, v - 3], [q - 6, v - 12]]), 4) }) })
// a blade of grass or a leaf that comes from below the page: foot x, tip (tx, ty), half width w
const bladeB = (c, x, tx, ty, w = 26, y = 1560, k = 5) => { const h = y - ty, d = tx - x; r(c, B(C([x - w, y, 1], [x - w * .95 + d * .12, y - h * .4], [x - w * .55 + d * .45, y - h * .74], [tx, ty, 1], [x + w * .7 + d * .5, y - h * .66], [x + w + d * .16, y - h * .34], [x + w, y, 1])), k) }
// a bow on a kite's tail: two lobes and a knot; v 0 plain with folds, 1 striped, 2 spotted
const tailbowB = (x, y, k, a, c, c2, v = 0) => at('tailbow', x, y, k, a, () => { const lobe = f => { const s = B(C([6 * f, 0, 1], [44 * f, -42], [104 * f, -56, 1], [92 * f, -4], [110 * f, 48, 1], [50 * f, 38])); bold(() => r(c, s), 4); within(s, () => { if (v === 1) r(c2, P([[52 * f, -80], [82 * f, -80], [78 * f, 80], [48 * f, 80]])); if (v === 2) r(c2, E(70 * f, -2, 19)) }); ink(s, 6); if (!v) { ink(O([[28 * f, -8], [54 * f, -18], [78 * f, -22]]), 4); ink(O([[28 * f, 8], [52 * f, 14], [74 * f, 18]]), 4) } }; lobe(1); lobe(-1); bold(() => r(c2, B('-20,-22 0,-28 20,-22 24,0 20,22 0,28 -20,22 -24,0')), 3) })
// a toadstool seen from a little below: cap, gills under it, ring and foot
const toadB = (x, y, k, a = 0, c = 'R') => at('toad', x, y, k, a, () => { bold(() => { r('Y', B(C([-24, -120, 1], [-25, -70], [-32, -30], [-44, 2], [-32, 22], [0, 28], [32, 22], [44, 2], [32, -30], [25, -70], [24, -120, 1]))); r('O', E(0, -124, 96, 46)); r(c, B(C([-100, -124, 1], [-92, -186], [-48, -232], [0, -242], [48, -232], [92, -186], [100, -124, 1], [60, -138], [0, -143], [-60, -138]))) }, 4)
  for (const u of [-66, -42, 42, 66]) ink(L([[u, -124 + 46 * Math.sqrt(1 - (u / 96) ** 2) - 12], [u * .86, -127]]), 4); r('S', B(C([-24, -92, 1], [0, -86], [24, -92, 1], [36, -70], [46, -48, 1], [24, -40], [0, -44], [-24, -40], [-46, -48, 1], [-36, -70]))); for (const [u, v, q] of [[-52, -178, 18], [4, -204, 21], [56, -172, 17]]) r('S', E(u, v, q, q * .84), 5) })
// a swag of fir between two points: a full soft band, calm needles within, berries at its lowest
const swagB = (x0, y0, x1, y1, sag, w) => { const f = (t, d) => { const u = 4 * t * (1 - t); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * u + d * (.35 + .65 * u)] }, n = 7, p = [Object.assign(f(0, 0), { corner: true })]
  for (let i = 1; i < 8; i++) p.push(f(i / 8, 0)); p.push(Object.assign(f(1, 0), { corner: true })); for (let i = n; i > 0; i--) { p.push(Object.assign(f(i / n, w * .8), { corner: true }), f((i - .5) / n, w * 1.12)) } p.push(Object.assign(f(0, w * .8), { corner: true })); bold(() => r('G', B(p)), 3)
  each(n, i => { const a = f((i + .5) / n, w * .3); for (const s of [-1, 0, 1]) ink(L([a, [a[0] + s * 13, a[1] + w * (s ? .36 : .46)]]), 4) }) }
// a fir cone hanging or lying: scales in rows cut to its body; (0, 0) its stalk end
const coneB = (x, y, k, a) => at('fircone', x, y, k, a, () => { const s = B(C([0, -4, 1], [40, 10], [62, 60], [50, 126], [0, 176, 1], [-50, 126], [-62, 60], [-40, 10])); bold(() => r('B', s), 4); within(s, () => { for (let j = 3; j >= 0; j--) for (let i = -2; i <= 2; i++) { const z = j === 3 ? 50 : 0, h = j === 3 ? 66 : j ? 27 : 80, u = j === 3 || !j ? i * 900 : j === 1 ? (i === -1 || i === 0 ? i * 54 + 27 : 900) : i * 54, v = 6 + j * 44, a = j === 1 && i ? 70 : h, b = j === 1 && !i ? 70 : h; r((i + j) & 1 ? 'S' : 'O', B(C([u - a, v - 26, 1], [u + b, v - 26, 1], [u + b, v + 14 + z], [u, v + 46 + z, 1], [u - a, v + 14 + z]))) } }); ink(s, 7) })
// a cone that hangs from (0, 0): rows of scales that stand out at its edge, the upper ones over the lower
const coneR = (x, y, k, a) => at('conescale', x, y, k, a, () => { bold(() => { for (const [j, n, w] of [[4, 1, 50], [3, 2, 47], [2, 3, 46], [1, 2, 58], [0, 1, 74]]) each(n, i => { const u = (i - (n - 1) / 2) * w, v = j * 37, h = w / 2 + 2, t = u * .08; r(j % 2 ? 'S' : 'O', B(C([u - h * .8, v, 1], [u - h - 2, v + 28], [u - h * .62 + t, v + 50], [u + t, v + 60, 1], [u + h * .62 + t, v + 50], [u + h + 2, v + 28], [u + h * .8, v, 1]))); ink(O([[u - h * .3 + t, v + 40], [u + t, v + 46], [u + h * .3 + t, v + 40]]), 4) }); r('B', B('-24,8! -22,-10 0,-16 22,-10 24,8! 0,14')) }, 4) })
// a tuft of grass that comes from below the page
const tuftB = (x, h, k = 1, c = 'G', c2 = 'M', y = 1570) => { for (const [d, t, u, q] of [[-46, -150, .62, 0], [44, 150, .7, 1], [-22, -56, 1, 1], [24, 62, .88, 0], [2, 10, .56, 1]]) bladeB(q ? c2 : c, x + d * k, x + t * k, y - 70 - h * u, 32 * k, y, 6) }
// >>> sA: helpers of harvest, icefishing, puddle, fourseasons, snowman, sleighride, christmastree, umbrellarain
// points marked as corners at both ends, for outlines put together from runs
const endsA = l => [Object.assign([...l[0]], { corner: true }), ...l.slice(1, -1), Object.assign([...l.at(-1)], { corner: true })]
// an ear of wheat on its stalk: grains in pairs, the lower lie over the upper, the beards behind
const wheatA = (t, n, l, c = 'Y') => at('wheat', 0, 0, 1, 0, () => { const g = [], w = l * .5, dir = u => { const { p, t: v } = along(t, u); return [p, Math.atan2(v[1], v[0]) * 180 / Math.PI] }; ink(O(t), 9)
  { const [p, a] = dir(.965); g.push([p, a, l * 1.1, a]) } for (let i = n - 1; i >= 0; i--) { const [p, a] = dir(.56 + .4 * i / n); for (const f of [-30, 30]) g.push([p, a + f, l * (1 - .04 * i), a]) }
  for (const [p, b, m, a] of g) { const e = pol(p[0], p[1], m * .9, b); const z = b === a ? .45 : 1; ink(O([e, pol(e[0], e[1], m * .5 * z, a + (b - a) * .55), pol(e[0], e[1], m * 1.05 * z, a + (b - a) * .3)]), 4) }
  bold(() => { for (const [p, b, m] of g) r(c, PET(p[0], p[1], b, 0, m, w, .52)) }, 2) })
const appleA = (x, y, q, c = 'R', a = 0, lf = 1, c2 = 'G') => at('apple', x, y, q / 100, a, () => { r(c, B('0,-78 34,-96 78,-86 104,-34 98,30 68,80 30,95 0,92 -30,95 -68,80 -98,30 -104,-34 -78,-86 -34,-96')); ink(O('-40,-74 -18,-58 4,-54 26,-60 44,-76'), 5); ink(O('2,-56 4,-92 20,-122'), 10); if (lf) { r(c2, PET(10, -98, lf > 0 ? -14 : 194, 0, 82, 42, .5)); ink(lf > 0 ? O('16,-100 40,-106 62,-114') : O('4,-100 -22,-106 -44,-114'), 4) } ink(O('-76,-22 -72,-48 -56,-66'), 5) })
const pearA = (x, y, q, c = 'Y', a = 0, lf = 1) => at('pear', x, y, q / 100, a, () => { r(c, B('0,-150 30,-138 46,-96 60,-46 96,4 104,56 76,100 34,116 0,114 -34,116 -76,100 -104,56 -96,4 -60,-46 -46,-96 -30,-138')); ink(O('-2,-146 0,-176 16,-200'), 10); if (lf) { r('G', PET(8, -176, lf > 0 ? -4 : 184, 0, 84, 42, .5)); ink(L(lf > 0 ? '20,-177 62,-180' : '-4,-177 -46,-180'), 4) } ink(O('-78,60 -80,26 -62,-4'), 5); if (q > 110) for (const [u, v] of [[30, 60], [52, 40], [44, 80], [10, 84]]) dot(u, v, 4) })
// a ribbon of waterweed that sways as it rises
const weedA = (x, y, h, w, f = 1, c = 'G') => { const q = Math.min(1, h / 300) * f, t = [[x, y], [x + 22 * q, y - h * .25], [x - 16 * q, y - h * .5], [x + 20 * q, y - h * .76], [x - 8 * q, y - h]]; r(c, T(t, [w * .8, w, w, w * .75, 4])); for (const u of [.2, .42, .62]) { const { p } = along(t, u); ink(O([[p[0] - 5, p[1] + 16], [p[0] + 3, p[1]], [p[0] - 1, p[1] - 18]]), 4) } }
const dropA = (x, y, k, a, c = 'M') => at('drop', x, y, k, a, () => r(c, [['M', 0, -56], ['C', 6, -26, 28, -8, 28, 16], ['C', 28, 50, -28, 50, -28, 16], ['C', -28, -8, -6, -26, 0, -56], ['Z']]))
// a small bird on its feet at 0,0; it looks to the left (f = 1). on: its toes close round a twig
const birdA = (x, y, k, f, c, c2, c3, on) => at('bird', x, y, [k * f, k], 0, () => { bold(() => { r(c, B(C([64, -92, 1], [130, -66], [196, -52, 1], [190, -18, 1], [120, -26], [54, -36, 1]))); for (const u of [-22, 22]) ink(L([[u, -30], [u - 2, -4]]), 9)
    ink(B(C([-80, -186, 1], [-112, -172], [-136, -152, 1], [-108, -144], [-80, -140, 1])), 13); r(c, B(C([-92, -168], [-78, -206], [-42, -222], [-4, -206], [18, -168], [56, -130], [90, -88], [88, -52], [48, -26], [0, -18], [-46, -26], [-84, -58], [-98, -102], [-96, -138]))) }, 5)
  r(c2, B(C([-93, -148, 1], [-66, -140], [-46, -160], [-22, -150], [-14, -108], [-30, -64], [-62, -36, 1], [-86, -62], [-98, -102], [-97, -130]))); ink(L('-94,-160 -120,-155'), 4)
  bold(() => r(c3, B(C([-6, -132, 1], [40, -128], [84, -92], [132, -50, 1], [84, -48], [30, -54], [-4, -86]))), 1); ink(O('26,-100 60,-86 90,-66'), 4); ink(O('18,-78 48,-68 72,-62'), 4); spark(-58, -172, 10, 11)
  for (const u of [-24, 20]) if (on) for (const e of [-13, 0, 13]) ink(O([[u + e, -8], [u + e * 1.2, 6], [u + e * 1.1, 20]]), 7); else { ink(L([[u, -4], [u - 30, 6]]), 7); ink(L([[u, -4], [u - 8, 14]]), 7); ink(L([[u, -4], [u + 22, 8]]), 7) } })
// <<< sA
// a bough of fir seen from outside: broad and pointed, its edge broken into bunches of needles that lie forward, its twig on it
const firboughC = (t, w, c = 'G', n = 5) => { const at2 = (u, s, m, on = 0) => { const { p, t: v } = along(t, Math.min(1, u)), h = Math.hypot(...v) || 1; return [p[0] + (v[0] * on - v[1] * s * m) / h, p[1] + (v[1] * on + v[0] * s * m) / h] }, wide = u => w / 2 * (u < .42 ? .5 + u * 1.19 : 1 - .82 * ((u - .42) / .58) ** 1.6), side = s => { const o = []; for (let i = 0; i < n; i++) { const u = i / n * .95, v = (i + 1) / n * .95, k = [1, .7, .9][(i + (s > 0 ? 1 : 0)) % 3]; o.push([...at2(u, s, wide(u) * .84), 1], at2(u + .5 / n, s, wide(u + .5 / n) * (.98 + .1 * k)), [...at2(v, s, wide(v) * 1.02 + w * .1 * k, w * .17), 1]) } return o }
  const out = B(C(...side(1), [...at2(.95, 1, wide(.95) * .5), 1], [...at2(1, 1, 0, w * .26), 1], [...at2(.95, -1, wide(.95) * .5), 1], ...side(-1).reverse())); r(c, out)
  short(out, () => { for (const [u, s, m] of [[.36, 1, .5], [.48, -1, .52], [.6, 1, .1], [.72, -1, .34]]) for (const q of [0, 1]) ink(O([at2(u, s, wide(u) * m + q * w * .07, -q * w * .05), at2(u, s, wide(u) * m + q * w * .09 + 2, w * .09 - q * w * .03), at2(u, s, wide(u) * m + q * w * .13 + 6, w * (.2 - q * .07))]), 4) }, 8) }
// >>> sB: helpers of ornaments, fireworks, skiing, jackolanterns, skatingpond, advent
// a full sprig of fir: one area, long pointed needles on both sides that lean to its tip, the twig drawn through it
const sprigsB = (t, l = 78, c = 'G', step = 42, w = 5, foot = 0, ribs = [[0, .74]]) => at('sprig', 0, 0, 1, 0, () => { let len = 0, o = along(t, 0).p; for (let i = 1; i <= 24; i++) { const q = along(t, i / 24).p; len += Math.hypot(q[0] - o[0], q[1] - o[1]); o = q }
  const n = Math.max(3, Math.round(len / step)), dir = u => { const { p, t: v } = along(t, Math.min(1, u)), h = Math.hypot(...v) || 1; return [p, v[0] / h, v[1] / h] }, cor = p => Object.assign(p, { corner: true })
  const side = s => { const out = []; for (let i = 0; i < n; i++) { const u = i / n, [p, x, y] = dir(u), [p1, x1, y1] = dir(u + 1 / n), a = (54 - 24 * u ** 3) * Math.PI / 180 * s, q = l * [1, .84, .96, .8, .9][(i + (s > 0 ? 2 : 0)) % 5] * (i ? 1 : .8), dx = x * Math.cos(a) - y * Math.sin(a), dy = y * Math.cos(a) + x * Math.sin(a), b = 13, f = cor([p[0] - y * s * b, p[1] + x * s * b]), g = [p1[0] - y1 * s * b, p1[1] + x1 * s * b], tip = cor([(f[0] + g[0]) / 2 + dx * q, (f[1] + g[1]) / 2 + dy * q])
    const bow = (e, k) => [(e[0] * .5 + tip[0] * .5) - dy * s * k * -1, (e[1] * .5 + tip[1] * .5) + dx * s * k * -1]; if (!i) out.push(f); out.push(bow(f, -4), tip, bow(g, 4), cor(g)) } return out }
  const [e, x, y] = dir(1), tip = cor([e[0] + x * l * .95, e[1] + y * l * .95]), m = s => [e[0] + x * l * .5 - y * s * 15, e[1] + y * l * .5 + x * s * 15]
  if (foot) { const [p, a, b] = dir(0); ink(L([[p[0] - a * foot, p[1] - b * foot], p]), 11) }
  r(c, B([...side(1), m(1), tip, m(-1), ...side(-1).reverse()]), w); for (const [a, b] of ribs) ink(O([0, .25, .5, .75, 1].map(u => dir(a + (b - a) * u)[0])), 6) })
// a berry with its light
// a closed outline that swells between its points, which are its notches: the lower edge of a cloud, or a crown of leaves
const billows = (list, k = .34) => { const out = []; for (let i = 0; i < list.length - 1; i++) { const [x, y] = list[i], [u, v] = list[i + 1], h = list[i][2] ?? k, at2 = (s, d) => [x + (u - x) * s - (v - y) * d * h, y + (v - y) * s + (u - x) * d * h]; out.push([x, y, 1], at2(.13, .6), at2(.5, 1), at2(.87, .6)) } const z = list.at(-1); out.push([z[0], z[1], 1]); return B(C(...out)) }
const berrysB = list => bold(() => { for (const [x, y, q = 25] of list) { r('R', E(x, y, q)); ink(O([[x - q * .5, y - q * .1], [x - q * .2, y - q * .52]]), 4) } }, 3)
// a trail of fire along f(u), u from u0 to u1: widths k of w at even steps, a pointed root and a round or pointed head
const trailB = (c, f, u0, u1, w, k = [.24, .5, .74, .95, .8], point = false) => { const q = [], z = [], cor = p => Object.assign(p, { corner: true }), n = k.length - 1; k.forEach((v, i) => { const u = u0 + (u1 - u0) * i / n, p = f(u), e = f(u + .02), h = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, x = (e[1] - p[1]) / h * v * w, y = -(e[0] - p[0]) / h * v * w; q.push([p[0] + x, p[1] + y]); z.unshift([p[0] - x, p[1] - y]) }); const e = f(u1 + .05); if (point) cor(e); r(c, B([cor(q[0]), ...q.slice(1), e, ...z.slice(0, -1), cor(z.at(-1))])) }
// <<< sB
// helpers of snowman and kitehill
// a small bird on its feet at 0,0, looking to the left (f = 1). Beak, tail feathers, legs and toes are one outline with the body, so nothing is
// stuck on; fine lines part them. on: its toes close round a twig
const birdSA = (x, y, k, f, c, c2, c3, on) => at('bird', x, y, [k * f, k], 0, () => {
  const q = (a, l) => pol(74, -78, l, a), toes = on ? [-34, 32].flatMap(u => [T([[u + 3, -46], [u, -4]], [9, 9]), ...[-17, 17, 0].map(e => T([[u + e * .5, -8], [u + e, 5], [u + e * 1.1, 21]], [9, 10, 8]))])
    : [-34, 30].flatMap(u => [T([[u + 4, -40], [u, 0]], [9, 9]), T([[u, 0], [u + 14, 8], [u + 30, 9]], [8, 7, 5]), T([[u, 0], [u - 18, 6], [u - 40, 8]], [8, 8, 5]), T([[u, 2], [u - 8, 15], [u - 20, 25]], [8, 8, 5])])
  bold(() => r(c, union(B(C([-92, -168], [-78, -206], [-42, -222], [-4, -207], [24, -170], [62, -130], [106, -88], [116, -60], [98, -42], [52, -26], [0, -18], [-46, -26], [-84, -58], [-98, -102], [-96, -138])), B(C([-70, -194, 1], [-114, -178], [-152, -148, 1], [-112, -136], [-70, -135, 1])),
    ...[[33, 118], [23, 136], [13, 142]].map(([a, l]) => T([q(a, 0), q(a, l * .5), q(a, l)], [10, 15, 13])), ...toes)), 4)
  for (const a of [18, 28]) ink(L([q(a, 74), q(a, 134)]), 5); if (on) for (const u of [-34, 32]) for (const e of [-9, 9]) ink(L([[u + e, 6], [u + e, 20]]), 4)
  r(c2, B(C([-93, -142, 1], [-66, -140], [-46, -160], [-22, -150], [-14, -108], [-30, -64], [-62, -36, 1], [-86, -62], [-98, -102], [-97, -130]))); at('beak', 0, 0, 1, 0, () => r('O', B(C([-84, -192, 1], [-114, -178], [-152, -148, 1], [-112, -136], [-86, -135, 1], [-74, -163])))); 
  bold(() => r(c3, B(C([-10, -98], [4, -120], [32, -118], [78, -92], [126, -60, 1], [92, -54], [46, -50], [8, -66]))), 1); ink(O('46,-112 30,-100 42,-88 28,-74 38,-50'), 4); ink(O('58,-90 80,-78 102,-67'), 4); ink(O('56,-72 72,-66 88,-62'), 4); spark(-58, -174, 10, 11) })
// a tree on a March hill: a trunk that flares at its foot and forks, clumps of leaves on its branches; the wind leans it to the right
const treeSA = (x, y, k, [c, c2] = ['G', 'M'], turn = 0) => at('tree', x, y, k, 0, () => { const clump = (u, v, a, b, c, s) => { const n = Math.round((a + b) / 13.5), p = []; for (let i = 0; i < n; i++) { const t = i * 360 / n + s, m = t + 180 / n, q = i % 3 === 1 ? 1.26 : 1.18; p.push([u + a * Math.cos(t * Math.PI / 180), v + b * Math.sin(t * Math.PI / 180), 1], [u + a * q * Math.cos((m - 60 / n) * Math.PI / 180), v + b * q * Math.sin((m - 60 / n) * Math.PI / 180)], [u + a * q * Math.cos((m + 60 / n) * Math.PI / 180), v + b * q * Math.sin((m + 60 / n) * Math.PI / 180)]) } r(c, B(C(...p))); ink(O([[u - a * .56, v - b * .1], [u - a * .4, v - b * .4], [u - a * .14, v - b * .3]]), 4); ink(O([[u + a * .1, v + b * .1], [u + a * .3, v - b * .16], [u + a * .54, v + b * .06]]), 4) }
  clump(44, -300, 74, 56, c2, turn); bold(() => r('B', union(B(C([-52, 18, 1], [-30, -8], [-22, -56], [-14, -120, 1], [30, -120, 1], [24, -56], [32, -8], [58, 18, 1], [2, 26])), T([[8, -110], [22, -170], [34, -240]], [22, 17, 13]), T([[4, -100], [-34, -150], [-66, -190]], [17, 14, 10]), T([[14, -104], [70, -150], [108, -190]], [17, 14, 10]))), 1)
  ink(O('-10,4 -6,-40 2,-84'), 4); ink(O('14,-2 12,-32 16,-60'), 4); clump(-66, -224, 66, 50, c, 20 + turn); clump(132, -226, 70, 52, c, 40 + turn) })
// >>> sD: helpers of round 4
// leaves for wreaths and heaps. (x, y) is the foot of the blade, which points up at a = 0 and is about 2q long. Their veins end inside, so each
// leaf is one area
const LEAVES_D = {
  maple: [P(mir([[0, -196], [18, -146], [44, -158], [38, -110], [76, -138], [84, -112], [124, -108], [100, -76], [116, -52], [58, -34], [62, -10], [0, -18]])), [[[0, -22], [0, -150]], [[0, -26], [66, -84], 1], [[0, -26], [62, -42], 1]]],
  mapleHalf: [P(mir([[0, -150], [76, -146], [84, -112], [124, -108], [100, -76], [116, -52], [58, -34], [62, -10], [0, -18]])), [[[24, -50], [66, -84], 1]]], // its midrib would run behind what covers its tip
  oak: [B(mir([[0, -204], [30, -188], [28, -160], [62, -152], [62, -122], [34, -108], [72, -88], [70, -54], [36, -46], [46, -18], [26, 0], [0, 4]])), [[[0, -4], [0, -170]], [[0, -100], [34, -134], 1], [[0, -48], [40, -74], 1]]],
  beech: [B('0,-204! 40,-152 60,-96 46,-28 0,0! -46,-28 -60,-96 -40,-152'), [[[0, -6], [0, -164]], [[0, -108], [32, -138], 1], [[0, -74], [38, -106], 1], [[0, -40], [34, -68], 1]]]
}
const leafD = (name, kind, x, y, q, a, c, stem = 34) => at(name, x, y, q / 100, a, () => {
  const [shape, veins] = LEAVES_D[kind]
  if (stem) ink(O([[0, -10], [3, stem * .5], [-3, stem]]), 8)
  r(c, shape)
  short(shape, () => { for (const [from, to, two] of veins) (two ? pairInk : ink)(L([from, to]), 5) }, 13)
})
// one tier of a fir seen from the front: n boughs side by side that fan out from the trunk, the middle ones over the outer ones. Each bough is one
// area with a hem of needles; its needle strokes end inside. x the trunk, y0 the top, y1 the hem at the middle, a half the width
const tierD = (name, x, y0, y1, a, n, c, c2, teeth = 5) => at(name, x, 0, 1, 0, () => {
  const lift = u => y1 - a * .2 * (u / a) ** 2, w = 2 * a / n, h = y1 - y0
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => Math.abs(j - (n - 1) / 2) - Math.abs(i - (n - 1) / 2))
  for (const i of order) {
    const u0 = -a + i * w, u1 = u0 + w, m = (u0 + u1) / 2, lean = m / a, hem = []
    for (let k = 0; k < teeth; k++) {
      const t = (k + .5) / teeth, b = k / teeth, drop = q => w * .3 * Math.sin(Math.PI * q)
      hem.push([u0 + w * b, lift(u0 + w * b) + drop(b), 1], [u0 + w * t + lean * w * .1 + (t - .5) * w * .12, lift(u0 + w * t) + drop(t) + w * .2, 1])
    }
    if (!i) hem[0] = [-a * 1.09, lift(-a) + w * .06, 1]
    const side = (u, s) => [[u * .7 + s * 2, y0 + h * .62], [u * .34 + s * 2, y0 + h * .26]], outer = Math.abs(u0) > Math.abs(u1)
    const shape = B(C([0, y0, 1], ...side(outer ? u0 : u0 - w * .06, -1).reverse(), ...hem, i === n - 1 ? [a * 1.09, lift(a) + w * .06, 1] : [u1, lift(u1), 1], ...side(outer ? u1 + w * .06 : u1, 1)))
    r(i % 2 ? c2 : c, shape)
    short(shape, () => { for (const [t, v] of [[.3, .62], [.52, .5], [.7, .66], [.42, .82], [.62, .86]]) { const u = u0 + w * t; ink(L([[u * v, y0 + h * v], [u * (v + .11), y0 + h * (v + .11)]]), 5) } }, 12)
  }
})
// a swag of fir from (x0, y0) to (x1, y1): its upper edge hangs in a curve, below it n bunches of needles hang down. One area
const swagD = (x0, y0, x1, y1, sag, w, n = 8) => at('swagD', 0, 0, 1, 0, () => {
  const f = (t, d) => { const u = 4 * t * (1 - t); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * u + d * (.45 + .55 * u)] }
  const hem = []
  for (let i = n; i > 0; i--) { const t = (i - .5) / n; hem.push([...f(i / n, w * .62), 1], [...f(t + .012, w * (i % 2 ? 1.12 : .98)), 1]) }
  bold(() => r('G', B(C([...f(0, 0), 1], f(.17, 0), f(.33, 0), f(.5, 0), f(.67, 0), f(.83, 0), [...f(1, 0), 1], ...hem, [...f(0, w * .62), 1]))), 3)
  for (let i = 1; i < n; i++) ink(L([f(i / n, w * .22), f(i / n, w * .5)]), 5)
})
// <<< sD
// keeps the ids of areas that are no longer drawn, whatever draws them
const hide = draw => within(Q(-9000, -9000, 2, 2), draw)
export default [
scene('snowman', 'Snowman and Friends', () => {
  bg('K'); pen(5, () => { r('Y', E(1240, 270, 118)); conifer(112, 1010, 330, 270, 3, 'G', 'G'); conifer(1424, 990, 460, 290, 4, 'G', 'G') })
  land('M', '-10,1010 300,950 760,990 1200,940 1510,980')
  for (const [x, y, q] of [[90, 110, 38], [250, 210, 30], [430, 120, 34], [440, 330, 24], [1030, 130, 36], [1420, 90, 30], [1420, 460, 28], [70, 330, 26]]) if (q) flake(x, y, q)
  const low = B(C([400, 1210], [430, 1040], [560, 920], [745, 890], [930, 920], [1060, 1040], [1090, 1210], [1040, 1370], [900, 1460], [590, 1460], [450, 1370])), mid = B(C([510, 800], [545, 665], [640, 595], [750, 575], [870, 605], [965, 685], [990, 805], [945, 925], [855, 995], [745, 1010], [635, 990], [545, 915])), hd = B(C([590, 470], [620, 370], [700, 316], [800, 316], [880, 370], [910, 470], [880, 570], [800, 626], [745, 634], [680, 616], [612, 560]))
  // forked twigs for arms, with bark; the right one ends in a hand of three twigs
  const armL = union(T('630,790 520,740 410,670 290,630 150,612', [30, 27, 23, 18, 10]), T('500,730 462,650 474,570', [18, 14, 9]), T('330,640 270,700 210,724', [16, 12, 8])), armR = union(T('880,790 980,776 1060,734 1116,672', [30, 27, 25, 24]))
  bold(() => { r('B', armL); r('B', armR); r('S', low); r('S', mid); r('S', hd) }, 5)
  for (const t of ['490,724 462,708 430,690', '400,676 350,656 300,646', '1006,770 1036,756 1064,734']) ink(O(t), 5)
  // the hand has closed round a besom that stands in the snow
  at('besom', 1130, 960, 1, 3, () => { bold(() => { r('O', T('-10,-520 0,-200 4,200', [18, 18, 18])); r('Y', B(C([-24, 176, 1], [30, 176, 1], [46, 250], [72, 350], [84, 480, 1], [-88, 480, 1], [-70, 350], [-40, 250]))); r('R', B(C([-36, 166, 1], [2, 176], [42, 166, 1], [44, 230, 1], [2, 242], [-38, 230, 1]))) }, 4); for (const t of ['-18,262 -40,400', '4,262 4,400', '24,262 46,390']) ink(O(t), 5) })
  bold(() => { for (const t of ['1080,706 1110,680 1150,684 1178,712', '1084,680 1112,644 1156,640 1188,660', '1092,656 1114,612 1152,598 1184,606']) r('B', T(t, [15, 15, 14, 11])) }, 4)
  // hat with holly
  bold(() => { r('U', B(C([640, 340, 1], [650, 100, 1], [750, 74], [860, 96, 1], [876, 330, 1], [760, 356]))); r('R', B(C([636, 262, 1], [750, 288], [872, 252, 1], [878, 330, 1], [760, 356], [634, 342, 1]))); r('U', B(C([560, 392], [580, 346], [640, 332, 1], [760, 356], [878, 326, 1], [940, 336], [962, 378], [900, 412], [760, 430], [620, 420]))) }, 5)
  ink(O('684,130 678,180 674,236'), 5); for (const a of [-155, -35]) at('holly', 712, 306, 1.05, a, () => { bold(() => r('G', B('0,0! 20,-24 44,-26! 62,-40 84,-30! 104,-24 136,0! 104,24 84,30! 62,40 44,26! 20,24')), 2); ink(L('12,0 112,0'), 5) }); bold(() => { r('R', E(690, 312, 25)); r('R', E(736, 312, 25)); r('R', E(714, 278, 25)) }, 2)
  // the face; the carrot grows out of its middle and points a little to the right
  spark(686, 470, 18, 23); spark(812, 466, 18, 23);
  bold(() => r('O', B(C([744, 500], [766, 494], [812, 514], [862, 548, 1], [808, 554], [764, 552], [738, 532]))), 3); ink(O('778,502 784,514 780,526'), 5); ink(O('812,526 816,536 812,548'), 5)
  for (const [x, y] of [[660, 540], [686, 568], [720, 586], [756, 590], [792, 584]]) dot(x, y, 10)
  // the scarf: a roll round the neck, one end hanging
  bold(() => { const tail = B(C([800, 680, 1], [892, 664, 1], [930, 780], [912, 900], [956, 1090, 1], [826, 1124, 1], [808, 940], [832, 790])); r('R', tail); within(tail, () => { for (const y of [770, 890, 1010]) r('Y', B(C([760, y + 10, 1], [860, y - 2], [980, y - 26, 1], [980, y + 16, 1], [860, y + 42], [760, y + 54, 1]))) }); ink(tail, 7); r('R', B(C([596, 556, 1], [670, 612], [760, 630], [850, 606], [908, 550, 1], [956, 600], [946, 660, 1], [860, 712], [750, 726], [640, 704], [566, 648, 1], [560, 600]))) }, 4)
  ink(O('640,606 706,662 790,680'), 5); ink(O('700,634 780,652 850,628'), 5); each(5, i => ink(L([[842 + i * 24, 1126 - i * 6], [842 + i * 25, 1164 - i * 6]]), 8)); for (const [x, y] of [[868, 852], [868, 976], [886, 1084]]) at('diamond', x, y, 1, -8, () => r('Y', P('-34,0 0,-24 34,0 0,24'), 5))
  for (const [x, y] of [[712, 800], [716, 896], [722, 1090], [724, 1200]]) { bold(() => r('U', E(x, y, 24)), 1) }
  for (const [x, y, k] of [[560, 1080, 1], [600, 1290, 1.1], [940, 1240, 1], [820, 1330, .9], [520, 1200, .8], [650, 960, .8], [640, 830, .8]]) { ink(O([[x - 22 * k, y - 6 * k], [x, y + 8 * k], [x + 22 * k, y - 4 * k]]), 4); ink(O([[x + 14 * k, y + 22 * k], [x + 32 * k, y + 32 * k], [x + 50 * k, y + 22 * k]]), 4) }
  ink(O('464,1150 470,1230 510,1310'), 5); ink(O('570,770 566,840 596,900'), 5); ink(O('1030,1140 1034,1220 1000,1300'), 5)
  // a robin on the twig
  birdSA(296, 614, 1.14, -1, 'B', 'R', 'S', 1)
  land('M', '-10,1300 200,1290 420,1400 740,1440 1060,1400 1290,1300 1510,1310')
  // a hare looks over a drift, which hides the rest
  at('hare', 230, 1352, 1.12, 0, () => { bold(() => { r('B', B(C([-70, -200, 1], [-104, -300], [-100, -400], [-66, -450, 1], [-26, -380], [-14, -290], [-16, -210, 1]))); r('B', B(C([10, -210, 1], [20, -300], [60, -400], [118, -444, 1], [134, -350], [112, -260], [76, -190, 1]))); r('B', B(C([-128, 130, 1], [-134, 50], [-112, -22], [-62, -90], [62, -90], [112, -22], [134, 50], [128, 130, 1]))); at('chest', 0, 0, 1, 0, () => r('S', B(C([-56, 130, 1], [-62, 60], [-46, -10], [-30, -70, 1], [30, -70, 1], [46, -10], [62, 60], [56, 130, 1])), 5)); r('B', B(C([0, -226], [66, -212], [104, -160], [96, -100], [50, -60], [0, -50], [-50, -60], [-96, -100], [-104, -160], [-66, -212]))) }, 5)
    r('S', B(C([-60, -222, 1], [-82, -310], [-80, -380], [-64, -410, 1], [-42, -350], [-34, -290], [-34, -226, 1]))); r('S', B(C([30, -224, 1], [42, -300], [72, -374], [106, -406, 1], [112, -340], [92, -262], [64, -208, 1]))); spark(-42, -148, 14, 18); spark(42, -148, 14, 18); r('S', B(C([0, -120], [34, -116], [44, -92], [20, -70], [0, -66], [-20, -70], [-44, -92], [-34, -116]))); ink(B('-13,-116! 13,-116! 0,-102!'), 3, true); ink(L('0,-102 0,-90'), 5); ink(O('-20,-86 -10,-80 0,-90 10,-80 20,-86'), 5); pairInk(L('50,-98 116,-112'), 4); pairInk(L('50,-86 114,-84'), 4) })
  bold(() => r('M', B(C([-30, 1420], [60, 1384], [170, 1394], [280, 1380], [420, 1430], [560, 1530, 1], [-30, 1530, 1]))), 2)
  // its forepaws lie on the edge of the drift
  at('paws', 230, 1386, 1, 0, () => bold(() => { for (const f of [-1, 1]) { r('B', B(C([f * 104, -46], [f * 116, -8], [f * 98, 34], [f * 62, 38], [f * 34, 18], [f * 36, -20], [f * 62, -52]))); for (const u of [58, 80]) ink(O([[f * u, 8], [f * (u - 2), 28]]), 5) } }, 4))
  // snowballs, ready for the next friend
  bold(() => { r('S', E(1262, 1408, 66)); r('S', E(1392, 1416, 70)); r('S', E(1324, 1310, 62)) }, 3); for (const [x, y, q] of [[1262, 1408, 44], [1392, 1416, 48], [1324, 1310, 42]]) ink(ARC(x, y, q, 20, 80), 4)
  land('M', '1130,1530 1180,1470 1290,1452 1400,1468 1520,1448')
  ink(O('1010,1466 1070,1454 1130,1464'), 5)
}),
scene('gingerbread', 'Gingerbread House', () => {
  bg('U'); pen(5, () => { r('Y', E(1290, 190, 100)); land('M', '-10,930 200,840 480,900 800,820 1180,900 1510,820') }); for (const [x, y, q] of [[110, 160, 44], [330, 330, 32], [560, 120, 38], [830, 160, 32], [90, 470, 28], [1410, 420, 36]]) flake(x, y, q)
  // two firs of green icing with sugar pearls
  pen(5, () => { conifer(100, 1070, 480, 290, 4, 'G', 'G'); conifer(1410, 1040, 460, 280, 4, 'G', 'G') }); land('M', '-10,1040 300,1000 900,1020 1510,1000')
  const q4 = (a, b, c, e) => (u, v) => { const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return l(l(a, b, u), l(e, c, u), v) }, roof = q4([520, 350], [1110, 450], [1335, 836], [806, 836])
  bold(() => {
    r('R', P('900,250 1010,262 1010,470 900,450')); r('S', B('880,262! 884,214 950,200 1024,216 1030,272! 1012,300 990,280 962,310 934,280 906,300'))
    r('O', P('250,1150 250,780 520,380 760,770 760,1230')); r('B', P('760,1230 760,770 1290,786 1290,1150'))
    r('S', P([roof(0, 0), roof(1, 0), roof(1, 1), roof(0, 1)]))
    for (let j = 3; j >= 0; j--) { const u = j % 2 ? [0, .3, .5, .7, 1] : [0, .2, .4, .6, .8, 1]; each(u.length - 1, i => { const a = u[i], b = u[i + 1], v = (j + .1) / 4.3, w = (j + 1) / 4.3 + .02; const [x, y] = roof(a, w), [x2, y2] = roof(b, w); r((i + j) % 3 ? 'P' : 'R', [['M', ...roof(a, v)], ['L', ...roof(b, v)], ['L', x2, y2], ['C', x2 + 12, y2 + 46, x + 18, y + 46, x, y], ['Z']]) }) }
    // gumdrops along the ridge
    for (const [i, u] of [.075, .19, .305, .42, .535, .92].entries()) { const [x, y] = roof(u, 0); r(['G', 'Y', 'O', 'G', 'Y', 'O'][i], B(C([x - 31, y + 8, 1], [x - 26, y - 38], [x, y - 56], [x + 26, y - 32], [x + 31, y + 20, 1]))) }
    bold(() => { const c = B('732,1246! 732,770! 786,770! 786,1244! 760,1254'); r('S', c); within(c, () => each(5, i => r('R', P([[720, 860 + i * 86], [800, 816 + i * 86], [800, 860 + i * 86], [720, 904 + i * 86]])))) }, 4)
    r('S', B('800,812! 1330,812! 1356,836 1340,872 1312,852 1284,866 1262,910 1236,864 1196,856 1170,888 1144,858 1100,862 1070,924 1040,866 1000,860 970,890 940,862 896,868 870,920 836,868 800,868!'))
    // icing on both edges of the gable in scallops, wide enough to go round the candies
    const edge = (s, d, f = -1) => [520 + f * (.508 * s - .861 * d), 300 + .861 * s + .508 * d], hem = f => [[309, 68], [455, 68], [600, 62]].flatMap(([s, d], i) => [[...edge(s - 118, 92, f)], [...edge(s - 73, 104, f)], [...edge(s - 28, 92, f)], [...edge(s, d, f), 1]])
    r('S', B(C([520, 300, 1], [834, 832], [816, 876], [784, 874], ...hem(1).reverse(), [520, 494, 1], ...hem(-1), [256, 874], [224, 876], [206, 832])))
    each(7, i => { const [x, y] = [edge(528, 54), edge(382, 54), edge(236, 54), [520, 404], edge(236, 54, 1), edge(382, 54, 1), edge(528, 54, 1)][i]; r(['R', 'G', 'Y', 'R', 'G', 'Y', 'R'][i], E(x, y, i === 3 ? 52 : 26)); if (i === 3) at('mint', x, y, 1, 0, () => each(2, k => r('S', [['M', 0, 0], ['C', ...pol(0, 0, 18, k * 180 + 10), ...pol(0, 0, 36, k * 180 + 10), ...pol(0, 0, 52, k * 180 + 40)], ...ARC(0, 0, 52, k * 180 + 40, k * 180 + 130).slice(1), ['C', ...pol(0, 0, 36, k * 180 + 100), ...pol(0, 0, 18, k * 180 + 100), 0, 0], ['Z']], 5))) })
  }, 5)
  // piped icing on the gable: a swag behind the door's arch, a heart and pearls under the window
  r('S', B('250,848! 308,876 366,850! 404,880 442,850! 480,880 520,850! 560,880 598,850! 636,880 674,850! 708,874 734,850! 734,888 706,916 674,896 636,926 598,896 560,926 520,896 480,926 442,896 404,926 366,896 310,920 250,894!'))
  heart(520, 806, 34, 'P')
  bold(() => { r('S', B('396,1178! 396,960 420,890 480,866 546,896 576,968 576,1196!')); r('R', B('424,1184! 424,970 440,916 484,896 530,920 548,976 548,1190!')) }, 0); heart(486, 996, 44, 'P'); dot(530, 1090, 9)
  r('S', E(520, 672, 78, 86)); r('Y', E(520, 672, 47, 54)); ink(L('520,618 520,726'), 6); ink(L('473,672 567,672'), 6)
  each(2, i => { const x = [866, 1094][i], w = [112, 98][i], y = [972, 962][i], h = [112, 102][i]; r('S', P([[x - 33, y - 34], [x + w + 32, y - 33], [x + w + 32, y + h + 8], [x - 33, y + h + 20]])); r('Y', P([[x, y], [x + w, y], [x + w, y + h - 10], [x, y + h]])); ink(L([[x + w / 2, y], [x + w / 2, y + h - 5]]), 6); ink(L([[x, y + h * .48], [x + w, y + h * .46]]), 6); r('S', B(`${x - 34},${y + h + 6}! ${x + w + 30},${y + h - 6}! ${x + w + 34},${y + h + 22} ${x + w * .8},${y + h + 26} ${x + w * .6},${y + h + 46} ${x + w * .35},${y + h + 28} ${x + w * .1},${y + h + 50} ${x - 34},${y + h + 30}`)) })
  for (const [x, y, c] of [[312, 954, 'P'], [318, 1036, 'G'], [312, 1118, 'P'], [658, 970, 'G'], [664, 1056, 'P'], [658, 1142, 'G']]) { r(c, E(x, y, 25)); ink(O([[x - 10, y - 4], [x - 2, y - 13], [x + 8, y - 12]]), 4) }
  // the path of sugared stones between two edges of snow
  land('M', '-10,1190 200,1136 420,1170! 560,1190! 760,1214 1000,1178 1290,1134 1510,1180')
  const way = B('418,1170! 566,1190! 592,1256 540,1320 566,1390 720,1510! 340,1510! 310,1400 340,1320 410,1260'); r('Y', way); within(way, () => { for (const [x, y, a, b, c] of [[480, 1226, 46, 17, 'P'], [520, 1268, 44, 19, 'M'], [420, 1290, 46, 21, 'O'], [470, 1340, 56, 24, 'P'], [390, 1400, 52, 30, 'M'], [500, 1424, 52, 34, 'O'], [430, 1486, 60, 26, 'P'], [590, 1484, 50, 26, 'M']]) r(c, E(x, y, a, b)) })
  // a lollipop and gumdrops
  bold(() => { r('S', T('152,1400 158,1120', [15, 15])); r('P', E(160, 1070, 108)); each(3, i => r('S', [['M', 160, 1070], ['C', ...pol(160, 1070, 50, i * 120 - 30), ...pol(160, 1070, 90, i * 120 - 20), ...pol(160, 1070, 108, i * 120 + 20)], ['L', ...pol(160, 1070, 108, i * 120 + 45)], ['L', ...pol(160, 1070, 108, i * 120 + 70)], ['C', ...pol(160, 1070, 80, i * 120 + 40), ...pol(160, 1070, 50, i * 120 + 20), 160, 1070], ['Z']])) }, 4)
  bold(() => { r('G', B('40,1440! 60,1360 120,1330 190,1356 216,1440! 130,1456')); r('R', B('180,1470! 196,1410 240,1388 290,1410 310,1472! 240,1484')); r('O', B('1346,1470! 1360,1382 1406,1352 1450,1378 1466,1470! 1406,1486')) }, 4)
  for (const [x, y] of [[90, 1396], [130, 1370], [110, 1424], [160, 1410], [230, 1430], [264, 1450], [1390, 1400], [1426, 1396], [1404, 1432], [1440, 1440], [1376, 1450]]) dot(x, y, 4)
  // the gingerbread man: both halves alike, trimmed with icing
  at('man', 1056, 1316, .9, 0, () => { const half1 = [[0, -200], [54, -186], [78, -140], [66, -92], [40, -66, 1], [90, -62], [140, -74], [166, -44], [146, -8], [96, 4], [56, 8, 1], [60, 50], [90, 110], [82, 146], [44, 156], [16, 128], [0, 92, 1]], back = half1.slice(1, -1).reverse().map(([x, y, c]) => [-x, y, c]); bold(() => r('O', B(C(...half1, ...back))), 6)
    spark(-26, -134, 12, 16); spark(26, -134, 12, 16); ink(O('-34,-104 -14,-90 14,-90 34,-104'), 6); pairInk(O('116,-52 126,-44 114,-34 126,-24 116,-14'), 6); pairInk(O('30,140 44,128 54,138 68,122 80,128'), 6)
    pair('R', B(C([0, -56, 1], [32, -88], [66, -92, 1], [60, -56], [66, -20, 1], [32, -26]))); r('Y', E(0, -56, 20)); r('G', E(0, 6, 21)); r('G', E(0, 58, 21)) })
  // the candy cane: a stem and an even half circle; the stripes turn with it, each a piece of its own
  { const way = u => u < 226 ? [1268, 1462 - u, 0, -1] : u < 226 + 151 ? (q => [1316 - 48 * Math.cos(q), 1236 - 48 * Math.sin(q), Math.sin(q), -Math.cos(q)])((u - 226) / 48) : [1364, 1236 + u - 377, 0, 1], line = u => [-1, -.6, -.2, .2, .6, 1].map(m => { const [x, y, a, b] = way(Math.max(1, u + m * 15)); return [x - b * m * 23, y + a * m * 23] }), n = 10, g = 418 / n, band = i => { const p = i ? line(i * g) : [[1230, 1490], [1300, 1490]], q = i < n - 1 ? line((i + 1) * g) : line(480); return P([...p, ...q.reverse()]) }
    const cane = T(Array.from({ length: 23 }, (_, i) => way(i * 19).slice(0, 2)), Array(23).fill(22)); bold(() => r('S', cane), 4); within(cane, () => { for (let i = 1; i < n; i += 2) r('R', band(i)); at('canelight', 0, 0, 1, 0, () => { for (let i = 0; i < n; i += 2) r('S', band(i)) }) }); ink(cane, 6) }
  ink(O('930,1464 1056,1452 1180,1464'), 5); ink(O('800,1420 850,1412 900,1420'), 5)
}),
scene('autumnwreath', 'Autumn Wreath', () => {
  // the door: five boards, two iron bands, a ring to pull it. The grain is short and differs from board to board
  at('door', 0, 0, 1, 0, () => { pen(5, () => { for (const [c, x, w] of [['K', -10, 270], ['M', 260, 310], ['K', 570, 360], ['M', 930, 310], ['K', 1240, 280]]) r(c, Q(x, -10, w, 1520)) }) })
  for (const t of ['60,330 76,430 56,540 70,640', '130,380 142,460 128,540', '70,940 56,1040 72,1150', '330,60 342,150 326,230', '400,40 392,110 404,190', '1010,70 996,150 1012,240', '1120,40 1130,130 1116,210', '1400,560 1386,650 1402,760', '1450,600 1444,660 1454,720', '1390,300 1402,370 1388,430', '690,740 704,830 686,920', '800,700 790,780 802,850']) ink(O(t), 4)
  at('iron', 0, 0, 1, 0, () => bold(() => { for (const y of [170, 1330]) r('B', B(C([-20, y - 44, 1], [170, y - 38], [214, y - 62, 1], [286, y, 1], [214, y + 62, 1], [170, y + 38], [-20, y + 44, 1]))) }, 2))
  for (const y of [170, 1330]) for (const x of [50, 140, 222]) dot(x, y, 11)
  at('ringpull', 1400, 1190, 1, 0, () => { bold(() => { r('B', annulus(0, 74, 74, 80, 38, 44)); r('B', E(0, 0, 46)) }, 3); ink(E(0, 0, 14), 5) })
  // the ring: two withies of willow wound round each other, every turn at the same slant from edge to edge
  const X = 750, Y = 780, on = (a, q) => pol(X, Y, q, a), n = 24
  at('wrap', 0, 0, 1, 0, () => bold(() => each(n, i => { const w = 360 / n, k = Array.from({ length: 17 }, (_, j) => j / 16), side = a => k.map(f => on(a + 15 * (f - .5) + 1.6 * Math.sin(Math.PI * 2 * f), 340 + 122 * f)); const a = i * w, b = a + w; r(i % 2 ? 'B' : 'S', P([...side(a), ...k.map(f => on(a + 7.5 + f * w, 462 + 7 * Math.sin(Math.PI * f))), ...side(b).reverse(), ...k.map(f => on(b - 7.5 - f * w, 340 - 5 * Math.sin(Math.PI * f)))])) }), 4))
  at('hangband', 0, 0, 1, 0, () => bold(() => r('R', P('706,-20 794,-20 794,420 706,420')), 3)); ink(L('734,-10 734,250'), 4); ink(L('766,-10 766,250'), 4)
  // on both sides a spray: its leaves spread from one point, which the berries cover
  bold(() => { for (const [kind, x, y, k, a, c] of [
    ['beech', 372, 850, 134, 12, 'G'], ['oak', 380, 868, 122, 74, 'R'], ['maple', 384, 880, 126, -62, 'Y'], ['mapleHalf', 376, 890, 132, 184, 'O'], ['beech', 366, 1140, 128, -76, 'G'],
    ['beech', 1150, 850, 138, 4, 'Y'], ['oak', 1122, 876, 126, 58, 'O'], ['maple', 1136, 872, 122, -58, 'R'], ['mapleHalf', 1124, 890, 132, 176, 'Y'], ['beech', 1140, 1140, 128, 76, 'G'],
    ['maple', 478, 1196, 118, 190, 'R'], ['oak', 1010, 1210, 124, 146, 'R']
  ]) leafD('leaf', kind, x, y, k, a, c, 0) }, 4)
  bold(() => { for (const [x, y, list] of [[378, 872, [[-34, 18], [36, 20], [0, -40]]], [1122, 872, [[-36, -16], [36, -20], [2, 42]]]]) at('redberry', x, y, 1, 0, () => list.forEach(([u, v]) => { r('P', E(u, v, 40)); ink(O([[u - 20, v - 4], [u - 8, v - 21]]), 4) })) }, 4)
  bold(() => { pumpkin(452, 1246, 270, 220, 'S', 'Y', 'G', -1); pumpkin(1040, 1256, 270, 206, 'Y', 'S', 'G', 1); pumpkin(742, 1330, 400, 330, 'O', 'Y', 'G', 1) }, 4)
  bold(() => at('ribbon', 0, 0, 1, 0, () => bow(750, 392, 1.5, 'R', 'P', 0)), 4)
}),
scene('jackolanterns', "Jack-o'-lantern Porch", () => {
  pen(5, () => each(6, i => r(i % 2 ? 'L' : 'U', Q(-10, i * 162 - 10, 1520, 162))))
  // the door
  pen(6, () => { r('S', Q(470, 110, 480, 850)); r('S', B('440,80! 980,80! 1004,136! 416,136!')); r('R', Q(520, 176, 380, 784)); r('Y', [['M', 570, 460], ['L', 570, 330], ['C', 570, 196, 850, 196, 850, 330], ['L', 850, 460], ['Z']]); ink(L('710,230 710,460'), 6); ink(L('570,350 850,350'), 6); r('B', Q(576, 520, 112, 360)); r('B', Q(728, 520, 112, 360)); r('Y', E(870, 846, 16)) })
  // the porch and its steps
  pen(6, () => { r('E', P('-10,950 1510,950 1510,1080 -10,1080')); r('S', Q(-10, 1080, 1520, 430)); r('G', P('-10,1300 1510,1300 1510,1510 -10,1510'))
    r('B', Q(330, 1080, 800, 62)); r('E', P('330,1142 1130,1142 1180,1192 280,1192')); r('B', Q(280, 1192, 900, 60)); r('E', P('280,1252 1180,1252 1240,1318 220,1318')); r('B', Q(220, 1318, 1020, 100)); r('Y', P('220,1418 1240,1418 1300,1510 160,1510')) })
  // an autumn wreath on the door: a round ring of leaves, the tip of each over the foot of the next, a wide opening, a bow at its head
  at('wreath', 710, 640, 1, 0, () => { const lf = (R, a, t, l, w, c) => { const [x, y] = pol(0, 0, R, a); at('leaf', x, y, 1, a + 90 + t, () => { r(c, B(C([-l * .42, 0, 1], [-l * .2, -w * .42], [l * .12, -w * .46], [l * .58, 0, 1], [l * .12, w * .46], [-l * .2, w * .42]))); ink(L([[-l * .1, 0], [l * .42, 0]]), 4) }) }
    bold(() => { r('B', [...E(0, 0, 124), ...F(E(0, 0, 96))]); each(12, i => lf(116, 236 - i * 30, i % 2 ? -26 : 2, 118, 64, ['O', 'G', 'R', 'Y'][i % 4])) }, 3)
    bold(() => bow(0, -118, .6, 'Y', 'O', 0, false), 3) })
  // corn stalks tied to one side of the door; on the other a broom leans
  at('shock', 230, 1010, 1, 0, () => { bold(() => { for (const [a, h, c] of [[-92, 640, 'S'], [92, 670, 'Y'], [-46, 740, 'Y'], [46, 760, 'S'], [0, 820, 'Y']]) { const t = `${a * 1.3},0 ${a * .4},-330 ${a * 1.05},${-h * .8} ${a * 1.36},${-h}`; r(c, T(t, [31, 27, 27, 24, 4], 0, 1, false)); if (a >= 0) ink(O(`${a * 1.18 - 2},-30 ${a * .98 - 2},-110`), 4);  }
    for (const s of [B('-34,-470! -110,-566 -170,-560 -206,-440! -150,-500 -110,-486 -50,-400!'), B('34,-520! 96,-622 156,-616 188,-484! 134,-548 96,-536 40,-444!'), B('-60,-150! -118,-240 -180,-236 -206,-110! -152,-176 -118,-164 -76,-90!'), B('64,-200! 120,-296 176,-290 204,-164! 152,-226 120,-216 76,-140!')]) r('G', s)
    for (const [px, py, q] of [[34, -130, 24], [-36, -470, -26]]) at('cob', px, py, 1, q, () => { r('Y', B('0,-92 30,-66 34,0 24,60 -24,60 -34,0 -30,-66')); r('G', B('-40,-20! -14,20 0,80! -40,64')); r('G', B('40,-20! 14,20 0,80! 40,64')); for (const [u, v] of [[-9, -62], [9, -62], [-14, -38], [14, -38], [0, -48], [0, -20]]) dot(u, v, 4) })
    r('R', B('-60,-372! 0,-352 60,-372! 62,-308! 0,-288 -62,-308!')) }, 3) })
  // the broom stands on the boards, its handle laid across the door frame
  bold(() => { r('B', T('1196,800 1050,520 896,230', [17, 17, 16])); r('Y', B(C([1168, 778, 1], [1146, 850], [1108, 930], [1078, 1004, 1], [1112, 996], [1130, 1010, 1], [1166, 998], [1190, 1012, 1], [1226, 998], [1252, 1010, 1], [1290, 996], [1330, 1002, 1], [1290, 900], [1260, 810], [1240, 738, 1]))); r('R', B(C([1152, 760, 1], [1194, 748], [1228, 716, 1], [1256, 766, 1], [1220, 796], [1176, 812, 1]))) }, 4); for (const s of ['1184,830 1156,910 1130,970', '1204,824 1194,910 1186,972', '1226,814 1238,900 1244,972', '1244,800 1272,890 1298,966']) ink(O(s), 5)
  // the post of the porch, well inside the page, and the lantern on its bracket
  bold(() => { r('S', Q(1366, -20, 74, 930)); r('S', RR(1346, 890, 114, 76, 8)) }, 3)
  bold(() => { r('E', RR(1340, 60, 44, 150, 12)); r('E', T('1352,92 1290,84 1222,88', [17, 17, 16])) }, 3); ink(O('1346,186 1300,176 1268,146 1258,104'), 9)
  at('lamp', 1236, 0, 1, 0, () => { ink(E(0, 116, 14, 24), 7); bold(() => { ink(O('-52,236 -40,172 0,146 40,172 52,236'), 7); r('E', P('-84,262 -40,200 40,200 84,262')); r('Y', P('-62,262 62,262 52,430 -52,430')); r('E', RR(-80, 430, 160, 42, 10)) }, 4); r('O', PET(0, 420, -90, 0, 130, 62, .35)) })
  // a pumpkin whose ribs stop round its face
  const face = (x, y, w, h, lean, eyes) => at('jack', x, y, [w / 200, h / 200], 0, () => { at('sides', 0, 0, 1, 0, () => pair('O', E(68, -84, 36, 74))); const body = union(E(-38, -90, 38, 84), E(0, -92, 38, 90), E(38, -90, 38, 84)); r('G', B(`-16,-160! -14,-196 ${lean * 14 - 14},-230! ${lean * 14 + 18},-224! 14,-196 24,-160!`)); r('O', body)
    // the ribs start in the notches of the outline and stop before the face
    pairInk(O('19,-170 27,-160 31,-150'), 5); ink(O('0,-160 0,-124'), 5); eyes() })
  // a hole in the shell: the thickness of the rind shows along one side of it. The face keeps to the middle of the pumpkin
  const less = sh => sh.map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? -80 + (q + 80) * .88 : q * .8)]), hole = (sh, dx, dy) => { sh = less(sh); r('Y', sh); within(sh, () => ink(sh.map(([o, ...v]) => [o, ...v.map((q, i) => q + (i % 2 ? dy : dx))]), 5)); ink(sh, 6) }
  bold(() => face(1250, 1440, 410, 330, -1, () => { hole(B('-72,-136! -14,-108! -24,-84 -54,-88'), 0, -9); hole(B('72,-136! 14,-108! 24,-84 54,-88'), 0, -9); r('Y', less(P('-14,-64 0,-90 14,-64'))); hole(B('-72,-66! -36,-54 0,-52 36,-54 72,-66! 48,-28 0,-18 -48,-28'), 0, -10) }), 5)
  bold(() => face(620, 1062, 320, 236, 1, () => { hole(B('-64,-92! -58,-124 -40,-136 -22,-124 -16,-92! -40,-86'), -5, -9); hole(B('64,-92! 58,-124 40,-136 22,-124 16,-92! 40,-86'), 5, -9); r('Y', less(P('-14,-64 0,-90 14,-64'))); hole(B('-54,-62! -30,-54 -12,-52! -11,-40! 11,-40! 12,-52! 30,-54 54,-62! 40,-28 0,-16 -40,-28'), 0, -9) }), 4)
  bold(() => face(370, 1470, 570, 460, 1, () => { hole(P('-64,-86 -40,-136 -14,-84'), 0, -9); hole(P('64,-86 40,-136 14,-84'), 0, -9); r('Y', less(P('-14,-64 0,-90 14,-64'))); hole(B('-76,-68! -50,-50 -34,-52! -33,-38! -13,-37! -12,-49 12,-49! 13,-37! 33,-38! 34,-52! 50,-50 76,-68! 60,-29 0,-15 -60,-29'), 0, -9) }), 5)
  bold(() => { maple(826, 1400, 84, -30, 'R') }, 2)
  bold(() => pumpkin(886, 1062, 200, 150, 'S', 'Y', 'G', -1), 3)
}),
scene('eastereggs', 'Egg Hunt', () => {
  bg('K'); pen(5, () => { r('Y', E(200, 190, 92)); cloud(1230, 200, .95, 'S'); cloud(230, 520, .6, 'S'); each(2, i => r('M', B([['1130,700! 1100,600 1150,520 1230,500 1310,540 1340,620 1310,710!'], ['1290,740! 1280,640 1340,580 1420,590 1490,640 1520,690! 1520,770!']][i][0]))); land('G', '-10,760 260,680 620,740 1000,660 1510,750') });
  // a picket fence runs behind the garden
  pen(5, () => { r('S', Q(-10, 806, 1520, 42)); gone(1); each(17, i => { if (i > 11) return gone(1); const x = -84 + i * 137; r('S', P([[x, 970], [x, 776], [x + 36, 730], [x + 72, 776], [x + 72, 970]])) }) })
  land('M', '-10,950 380,910 1100,915 1510,950')
  at('hare', 750, 700, 1, 0, () => {
    bold(() => { r('B', B('-96,-210! -160,-360 -156,-540 -104,-620! -40,-540 -12,-380 -14,-240!')); r('B', B('14,-240! 28,-380 76,-480 156,-512 238,-488 292,-410 312,-310 302,-226! 252,-262 212,-312 186,-372! 158,-320 128,-262 112,-206!'))
      r('B', union(B('-74,30! -124,110 -172,230 -200,360 -196,480 -160,566! 160,566! 196,480 200,360 172,230 124,110 74,30!'), E(-226, 470, 116, 112), E(226, 470, 116, 112))) }, 6)
    at('belly', 0, 0, 1, 0, () => r('S', B('0,70 46,116 78,210 92,330 96,460 80,556 -80,556 -96,460 -92,330 -78,210 -46,116'))); pairInk(O('-248,392 -196,404 -158,444 -146,490'), 5)
    // on its lap the basket with eggs; the arms come down from the shoulders and hold it
    at('handle', 0, 92, [.84, .86], 0, () => bold(() => r('O', B('-152,330! -144,222 -80,146 0,134 80,146 144,222 152,330! 112,330! 104,238 56,182 0,172 -56,182 -104,238 -112,330!')), 3))
    egg(-50, 326, 46, -14, 'P', () => { each(2, i => r('Y', Q(-110, -60 + i * 80, 220, 40))) }); egg(50, 328, 46, 16, 'M', () => { r('Y', Q(-110, -50, 220, 60)) }); egg(0, 322, 54, 0, 'Y', () => { r('R', P('-110,-34 -66,-80 -22,-34 22,-80 66,-34 110,-80 110,-10 66,36 22,-10 -22,36 -66,-10 -110,36')) })
    weave(0, 600, 138, 230, 108, 'S', 'O', 3, 5, [1.15, 1, 1.05], 'willowbasket')
    at('hug', 0, 0, 1, 0, () => bold(() => pair('B', B('-56,30! -96,40 -150,112 -192,196 -220,282 -222,350 -196,396 -148,412 -100,408 -72,388 -72,362 -96,344 -126,336! -140,292 -132,226 -112,160 -84,104!')), 4)); 
    bold(() => {
      r('B', B('0,-262 92,-246 152,-184 178,-92 156,-8 86,50 0,68 -86,50 -156,-8 -178,-92 -152,-184 -92,-246')) }, 6)
    at('earflap', 0, 0, 1, 0, () => r('B', B('186,-372! 186,-426 168,-474 132,-506! 156,-512 238,-488 292,-410 312,-310 302,-226! 252,-262 212,-312')))
    r('P', B('-88,-262! -124,-380 -122,-500 -100,-556! -60,-480 -44,-380 -48,-262!')); gone(1); r('R', B('-46,-10! 0,-18 46,-10! 38,24 20,42 0,46 -20,42 -38,24')); pair('P', B('0,-60! -46,-72 -88,-48 -80,-14 -40,2 0,-12!')); r('R', B('-28,-78! 0,-88 28,-78! 14,-52 0,-44 -14,-52')); at('teeth', 0, 0, 1, 0, () => r('S', P('-22,-14 0,-18 22,-14 20,12 -20,12'), 5))
    spark(-78, -120, 22, 30); spark(78, -120, 22, 30); pairInk(O('52,-184 66,-195 82,-198 98,-193 110,-181'), 5); pairInk(L('116,-54 212,-78'), 4); pairInk(L('118,-30 214,-14'), 4); for (const [x, y] of [[-60, -44], [-42, -26], [-64, -24], [60, -44], [42, -26], [64, -24]]) dot(x, y, 4); ticks('-30,-236 0,-240 34,-236', 3, 34, 90, 4)
    r('P', B('42,-254! 52,-360 86,-430 134,-458! 154,-424 146,-372 120,-308 90,-246!')); ink(O('214,-444 250,-396 270,-320'), 5)
    bold(() => { pair('Y', B('0,102! 40,68 104,58 122,100 104,142 40,134 0,118!')); r('O', E(0, 103, 28, 29)) }, 4); pairInk(O('38,98 60,90 86,92'), 4)
    gone(1)
    // the feet, set down on both sides of the basket
    bold(() => pair('B', B('-172,652 -262,648 -312,594 -304,514 -246,460 -166,464 -118,540 -126,622')), 5); pair('P', E(-218, 598, 42, 34)); for (const [x, y] of [[-266, 546], [-222, 524], [-176, 536]]) pair('P', E(x, y, 16, 17))
    // the fingers
    pairInk(O('-80,366 -100,368 -116,366'), 5); pairInk(O('-82,388 -102,390 -118,386'), 5)
  })
  gone(20)
  // tulips on both sides
  for (const [x, y, q, a, c] of [[94, 812, 80, -4, 'R'], [1410, 910, 80, 6, 'Y']]) { r('G', T([[x, 1430], [x + a, y + 260], [x, y + 50]], [16, 15, 15])); if (x < 750) gone(1); else r('G', B(`${x},1400! ${x + 30},1250 ${x + 90},1130! ${x + 96},1260 ${x + 20},1410!`)); if (x > 750) gone(1); else r('G', B(`${x},1400! ${x - 40},1260 ${x - 80},1160! ${x - 86},1290 ${x - 14},1410!`)); bold(() => tulip(x, y, q, c, c === 'Y' ? 'O' : 'P', a), 3) }
  egg(286, 1218, 156, -14, 'Y', () => { r('P', Q(-120, -70, 240, 44)); r('R', P('-120,20 -80,-20 -40,20 0,-20 40,20 80,-20 120,20 120,60 80,20 40,60 0,20 -40,60 -80,20 -120,60')); return () => { for (const x of [-60, 0, 60]) r('M', E(x, -48, 15)) } })
  egg(1214, 1248, 152, 15, 'P', () => () => { each(5, i => r(i % 2 ? 'Y' : 'R', PET(0, -8, i * 72 - 90, 16, 78, 48, .5))); r('O', E(0, -8, 22)) })
  egg(436, 1424, 122, 24, 'O', () => { each(3, i => r(i % 2 ? 'Y' : 'S', Q(-120, -86 + i * 62, 240, 34))) })
  egg(1056, 1440, 134, -16, 'R', () => { r('Y', Q(-120, -76, 240, 26)); r('S', Q(-120, -50, 240, 78)); each(5, i => i < 3 ? r(i % 2 ? 'O' : 'P', P([[-54 + i * 54, -38], [-32 + i * 54, -11], [-54 + i * 54, 16], [-76 + i * 54, -11]])) : r('Y', E(i === 3 ? -20 : 20, -98, 12))); r('Y', Q(-120, 28, 240, 28)) })
  // one strip of turf before it all, and a few broad blades on both sides
  at('turf', 0, 0, 1, 0, () => { bold(() => turf('G', -40, 1540, 1420, 74, 79, 1560), 2) })
}),
scene('sleighride', 'Moonlit Sleigh Ride', () => {
  bg('U'); pen(5, () => { r('Y', E(800, 400, 320)); for (const [x, y, q] of [[110, 130, 34], [330, 90, 24], [70, 430, 26], [1390, 110, 30]]) star(x, y, q, 'Y', 4, .42); at('crater', 0, 0, 1, 0, () => { r('S', E(690, 230, 48, 40)); r('S', E(862, 158, 34, 28)); r('S', E(790, 330, 30, 25)) })
    for (const [x, y, k, f] of [[440, 400, .95, 1], [1150, 190, .82, -1]]) at('cloud', x, y, [k * f, k], 0, () => { r('L', B(C([-250, 10], [-214, -34, 1], [-176, -74], [-112, -66, 1], [-80, -122], [0, -132], [54, -82, 1], [110, -100], [156, -52, 1], [214, -56], [250, -10], [222, 34, 1], [180, 62], [118, 46, 1], [60, 82], [-30, 72], [-60, 44, 1], [-120, 70], [-190, 54, 1], [-236, 44]))); ink(O('-120,-20 -84,-44 -44,-26'), 4); ink(O('40,-10 80,-28 116,-8'), 4) })
    
    land('L', '-10,820 220,700 480,790 760,700 1020,790 1300,690 1510,770'); conifer(420, 960, 260, 190, 3, 'M', 'G'); conifer(560, 970, 200, 150, 3, 'G', 'M') })
  land('S', '-10,950 300,920 700,950 1100,900 1510,930')
  pen(5, () => { conifer(1420, 1130, 780, 430, 5, 'G', 'M') })
  land('S', '-10,1130 300,1090 700,1110 1200,1080 1510,1110')
  // the tracks it has drawn over the snow
  ink(O('1510,1230 1390,1290 1270,1330'), 6); ink(O('1510,1300 1390,1352 1262,1380'), 6)
  at('sleigh', 780, 1350, 1, 0, () => {
    const path = '490,-10 300,0 0,4 -300,0 -480,-24 -590,-96 -612,-190 -560,-240 -506,-216 -508,-166', wr = [20, 20, 20, 20, 20, 20, 19, 18, 17, 15]
    at('far', 60, -78, 1, 0, () => { bold(() => { r('B', T('480,-16 300,0 0,4 -300,0 -480,-6 -620,-20', [18, 20, 20, 20, 20, 18])); each(2, i => { const x = [-190, 118][i]; r('Y', B(C([x - 22, -190, 1], [x + 22, -190, 1], [x + 17, -90], [x + 38, -18, 1], [x + 38, 26, 1], [x - 38, 26, 1], [x - 38, -18, 1], [x - 17, -90]))) }) }, 3) })
    const hull = B(C([-600, -560, 1], [-570, -606], [-516, -600], [-496, -550], [-486, -470], [-440, -400], [-340, -372], [-200, -380], [-60, -384], [60, -400], [150, -450], [210, -560], [270, -690], [350, -770], [440, -790, 1], [500, -770], [520, -700], [500, -600], [462, -450], [400, -320], [310, -216], [200, -170], [0, -158], [-220, -164], [-390, -206], [-510, -300], [-576, -430]))
    bold(() => { // the seat that shows inside, the parcels before it
      r('G', B(C([150, -400, 1], [128, -560], [150, -700], [206, -800], [262, -846, 1], [330, -838, 1], [410, -790], [452, -700], [440, -560], [360, -400, 1]))); r('G', B(C([264, -842, 1], [226, -900], [204, -956, 1], [252, -938], [284, -974, 1], [316, -934], [366, -950, 1], [356, -890], [328, -836, 1]))); r('Y', B(C([250, -856], [296, -846], [342, -852], [346, -826], [296, -816], [248, -830]))); r('O', P('-330,-360 -330,-580 -120,-580 -120,-360')); r('Y', P('-248,-580 -202,-580 -202,-360 -248,-360')); pair2(-225, -580, 1.1, 'Y') }, 4)
    for (const t of ['262,-812 214,-756 186,-690', '292,-806 268,-740 262,-690', '326,-812 356,-770 370,-730', '270,-868 256,-900 246,-920', '300,-866 306,-896 316,-914']) ink(O(t), 5)
    // a teddy bear rides along
    at('teddy', 112, -684, 1, 4, () => { bold(() => { pair('B', E(68, -104, 40)); r('B', B(C([-70, 40], [-96, 80], [-98, 150], [-94, 290, 1], [98, 290, 1], [100, 150], [96, 80], [72, 40], [0, 26]))); at('tum', 0, 0, 1, 0, () => r('S', E(0, 130, 58, 64), 5)); r('B', E(0, -36, 92, 86)) }, 4); ink(O('-92,-104 -84,-122 -66,-124'), 5); ink(O('92,-104 84,-122 66,-124'), 5); r('S', E(0, -6, 44, 36), 5); ink(B('-14,-24! 14,-24! 0,-8!'), 3, true); ink(O('-18,6 -8,12 0,-6 8,12 18,6'), 5); spark(-38, -52, 10, 12); spark(38, -52, 10, 12) })
    bold(() => { r('B', T(path, wr)); for (const [a, b] of [[-310, -340], [-20, -20], [260, 290]]) r('Y', B(C([a - 34, -190, 1], [a + 34, -190, 1], [(a + b) / 2 + 17, -100], [b + 44, -18, 1], [b + 44, 27, 1], [b - 44, 27, 1], [b - 44, -18, 1], [(a + b) / 2 - 17, -100]))); r('R', hull) }, 5)
    within(hull, () => r('Y', B(C([-680, -610, 1], [-560, -450], [-450, -360], [-330, -338], [-160, -344], [70, -364], [180, -428], [244, -550], [302, -668], [394, -748], [600, -800, 1], [600, -716, 1], [420, -700], [356, -630], [298, -508], [226, -388], [90, -318], [-160, -298], [-340, -292], [-470, -316], [-600, -430], [-680, -530, 1])))); ink(hull, 8)
    // the roll at the top of the back
    bold(() => r('Y', E(470, -742, 56)), 4); ink(O('520,-740 500,-776 460,-776 440,-744 460,-716 486,-724 482,-748 466,-748'), 6)
    // a painted heart
    heart(-284, -240, 46, 'S', 4)
    ink(O('300,-298 346,-362 384,-446 408,-536 420,-604 412,-640 394,-634 396,-618'), 6); for (const [x, y, a] of [[306, -306, -138], [320, -322, 16], [352, -374, -146], [376, -424, 6], [396, -488, -154], [410, -546, -10]]) r('Y', PET(x, y, a, 4, 56, 40, .5), 4)

    // a patchwork quilt: over his knees, over the rim, down the side of the sleigh
    { const top = '-156,-430 -134,-480 -70,-506 10,-510 90,-516 170,-512 236,-484', hem = '-188,-214 -120,-190 -50,-208 24,-186 100,-206 176,-190 262,-222', g = (u, v) => { const a = along(top, u).p, b = along(hem, u).p; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v] }, V = [0, .27, .52, .76, 1], run = (f, n = 8) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
      const line = v => run(u => g(u, v), 24), all = [...O(line(0)), ...O(line(1).reverse()).map(([o, ...q]) => [o === 'M' ? 'L' : o, ...q]), ['Z']]
      bold(() => r('G', all), 4)
      each(4, j => each(5, i => r(['G', 'Y', 'S', 'P'][(i + j * 2 + (j > 1)) % 4], P([...run(t => g((i + t) / 5, V[j])), ...run(t => g((i + 1 - t) / 5, V[j + 1]))]), 5))); ink(all, 8); ink(O(line(.27)), 7)
      each(4, j => each(5, i => { if ((i + j) % 2 || !j) return; const [x, y] = g((i + .5) / 5, (V[j] + V[j + 1]) / 2); ink(L([[x - 9, y - 9], [x + 9, y + 9]]), 5); ink(L([[x - 9, y + 9], [x + 9, y - 9]]), 5) })) }
    // his arms come from the shoulders, both paws lie on the rug
    const arm = B(C([-72, -122], [-100, -128], [-124, -92], [-132, -34], [-112, 22], [-66, 40], [-28, 28], [-24, -2], [-52, -18], [-68, -42], [-64, -84]))
    at('arms', 118, -494, 1, 2, () => { bold(() => pair('B', arm), 4); pairInk(L('-46,14 -46,30'), 5); pairInk(L('-66,16 -68,32'), 5) })
    // the lamp on its bracket
    ink(O('-548,-600 -556,-690 -600,-744 -660,-744 -684,-700 -682,-672'), 13); ink(O('-556,-660 -590,-672 -606,-700 -588,-716 -576,-700'), 7); at('lamp', -682, -656, 1.1, 0, () => { bold(() => { r('E', P('-46,46 -20,10 20,10 46,46')); r('Y', P('-36,46 36,46 28,140 -28,140')); r('E', P('-44,140 44,140 44,170 -44,170')) }, 3); r('O', B('0,62! 16,96 16,118 0,130 -16,118 -16,96'), 4); ink(E(0, 0, 11), 5) })
    // the shaft goes on to the horse, out of the picture, with bells on its strap
    bold(() => r('B', T('-420,-262 -560,-286 -700,-330 -840,-392', [21, 21, 20, 20], 0, 1, false)), 4); bold(() => r('Y', RR(-486, -316, 104, 92, 22)), 3); dot(-460, -272, 9); dot(-408, -264, 9)
    for (const u of [.53, .73]) { const { p: [x, y] } = along('-420,-262 -560,-286 -700,-330 -840,-392', u); ink(L([[x, y + 20], [x, y + 40]]), 8); bold(() => r('Y', E(x, y + 68, 30)), 3); ink(L([[x - 26, y + 70], [x + 26, y + 70]]), 5); dot(x, y + 84, 6) }
  })
  land('S', '-10,1424 200,1396 420,1410 700,1434 1000,1424 1510,1400'); ink(O('120,1460 300,1446 480,1460'), 5); ink(O('800,1474 1000,1466 1180,1478'), 5)
}),
scene('ornaments', 'Heirloom Ornaments', () => {
  bg('U')
  // the cords hang from behind the boughs
  for (const [x, y, y0, k, top] of [[350, 890, 715, 1.45, 6], [1040, 846, 690, 1.15, 0], [168, 290, 88, .8, 0], [726, 420, 92, 1.12, 10], [1300, 350, 90, .86, -14]]) ink(L([[x, y0], [x, y + (top - 78) * k]]), 7)
  // one bough goes across the top; a few twigs with fine needles hang from it, clear of the cords and of all that hangs on them
  each(6, () => at('sprig', 0, 0, 1, 0, () => {}))
  bold(() => { for (const [t, c] of [['322,150 324,214 310,312', 'M'], ['1106,146 1114,214 1104,306', 'M']]) firC(t, 78, 56, c, 44, .9) }, 3)
  bold(() => sprigsB('-80,82 200,100 500,112 800,106 1100,100 1600,84', 84, 'G', 45, 5, 0, [[.06, .18], [.32, .44], [.5, .6], [.7, .8], [.88, .96]]), 3)
  // two lower twigs come in from the sides
  bold(() => { sprigsB('-60,870 90,830 240,762 350,694 460,620', 76, 'G', 42, 5, 0, [[.36, .86]]); sprigsB('1580,806 1450,790 1330,782 1180,744 1050,694 970,652', 76, 'G', 42, 5, 0, [[.4, .88]]) }, 3)
  // twigs from below carry the page to its lower edge
  at('low', 0, 0, 1, 0, () => bold(() => { sprigsB('-70,1512 90,1494 240,1500 390,1590', 74, 'G', 46, 5, 0, []); sprigsB('1580,1490 1400,1470 1250,1484 1070,1580', 74, 'G', 46, 5, 0, []) }, 3))
  const cap = y => { r('Y', B(`-38,${y + 20}! -38,${y - 34} 0,${y - 44} 38,${y - 34} 38,${y + 20}!`)); ink(E(0, y - 62, 18), 6) }
  const hang = (x, y, k, a, draw) => at('hung', x, y, k, a, draw)
  // the ribbed ball, below left
  hang(350, 890, 1.45, 3, () => { const s = E(0, 180, 180); bold(() => { cap(6); r('Y', s) }, 5); within(s, () => { at('rib', 0, 0, 1, 0, () => { r('R', E(0, 180, 108, 180), 5); r('Y', E(0, 180, 46, 180), 5) }); belt('G', 0, 126, 190, 100, 26); each(3, i => star([-104, 0, 104][i], [194, 204, 194][i], 38, 'S')) }) })
  // the lantern of glass, below right
  hang(1146, 940, 1.1, -2, () => {}); at('spindle', 1040, 846, 1.15, -2, () => { const s = B('-36,0! 36,0! 118,66 154,120! 104,196 42,300 0,404! -42,300 -104,196 -154,120! -118,66'); bold(() => { cap(0); r('M', s) }, 5); within(s, () => { each(3, i => r(i % 2 ? 'S' : 'M', P([[[-30, -12, 12][i], 0], [[-12, 12, 30][i], 0], [[-46, 46, 160][i], 90], [[-160, -46, 46][i], 90]]))); each(3, i => r(i % 2 ? 'Y' : 'M', P([[[-170, -50, 50][i], 150], [[-50, 50, 170][i], 150], [0, 430]]))); r('R', Q(-170, 84, 340, 72)); each(3, i => r('Y', P([[-76 + i * 76, 98], [-54 + i * 76, 120], [-76 + i * 76, 142], [-98 + i * 76, 120]]))) }); ink(s, 10) })
  // the drop, on the left
  hang(168, 290, .8, 2, () => { const s = B('0,0! 90,50 142,150 120,270 60,360 20,440 0,520! -20,440 -60,360 -120,270 -142,150 -90,50'); bold(() => { cap(0); r('R', s) }, 5); within(s, () => { belt('Y', 0, 96, 160, 26, 26); belt('S', 0, 122, 160, 104, 26); each(4, i => r(i % 2 ? 'R' : 'G', P([[-96 + i * 64, 148 + [0, 10, 10, 0][i]], [-70 + i * 64, 182 + [0, 10, 10, 0][i]], [-96 + i * 64, 216 + [0, 10, 10, 0][i]], [-122 + i * 64, 182 + [0, 10, 10, 0][i]]]))); belt('Y', 0, 226, 160, 26, 26); belt('P', 0, 330, 100, 40, 14) }); ink(O('-90,70 -60,44 -40,36'), 5) })
  // the great ball with the winter star, a silk tassel under it
  at('tassel', 726, 1074, 1, 0, () => { bold(() => { r('R', B('-50,70! -62,150 -82,310! -40,296 0,314 40,296 82,310! 62,150 50,70!')); r('Y', E(0, 14, 44, 40)); r('Y', RR(-56, 48, 112, 40, 12)) }, 4); for (const x of [-34, -12, 12, 34]) ink(O([[x * .8, 100], [x, 180], [x * 1.3, 280]]), 5) })
  hang(726, 420, 1.12, 0, () => { const s = E(0, 290, 290); bold(() => { cap(10); r('P', s) }, 6)
    within(s, () => { belt('Y', 0, 446, 300, 30, 34); const lie = x => 130 + 26 * (1 - (x / 256) ** 2), n = 7, g = 520 / n; each(n, i => { const x = -260 + i * g, a = lie(x), b = lie(x + g), m = (a + b) / 2; r(i % 2 ? 'S' : 'R', B(C([x, a - 6, 1], [x + g, b - 6, 1], [x + g * .96, b + 26], [x + g / 2, m + 58], [x + g * .04, a + 26]))) }); r('Y', B(C([-300, 92, 1], [-160, 110], [0, 122], [160, 110], [300, 92, 1], [300, 122, 1], [160, 144], [0, 156], [-160, 144], [-300, 122, 1]))) })
    r('R', E(0, 336, 116)); r('S', E(0, 336, 98)); each(8, i => r(i % 2 ? 'Y' : 'R', PET(0, 336, i * 45, 20, i % 2 ? 82 : 92, 42, .5))); r('Y', E(0, 336, 23))
    each(5, i => { const x = -100 + i * 50, y = 532 - (x / 280) ** 2 * 60; r('G', E(x, y, 16, 20, x * -.12)) }); ink(O('-250,270 -254,320 -240,372'), 6) })
  // the bell, on the right
  hang(1300, 350, .86, -3, () => { const s = B('-40,0! -90,40 -104,130 -118,200 -164,256 -158,286 -80,304 0,310 80,304 158,286 164,256 118,200 104,130 90,40 40,0! 0,-10'); bold(() => { cap(-14); r('R', E(8, 322, 36, 38)); r('G', s) }, 5)
    within(s, () => { belt('Y', 0, 214, 180, 110, 26); belt('R', 0, 40, 120, 30, 14); each(5, i => r('R', E(-108 + i * 54, 260 + [0, 10, 14, 10, 0][i], 19))) }); each(2, i => at('holly', 0, 134, [.9, 1.5], i ? 12 : 168, () => { r('M', B('0,0! 14,-18 28,-16! 38,-28 54,-15! 72,-13 102,0! 72,13 54,15! 38,28 28,16! 14,18')) })); each(3, i => r('R', E([-20, 20, 0][i], [122, 122, 154][i], 20))) ; ink(s, 9) })
  bold(() => bow(726, 270, .74, 'R', 'P', 0, false), 3)
  // cones and berries sit where the twigs fork
  berrysB([[390, 152, 27], [440, 154, 27], [414, 196, 27]]); berrysB([[1002, 150, 27], [952, 150, 27], [976, 192, 27]])
  ink(O('1386,786 1376,806 1368,826'), 10); coneR(1366, 838, 1.25, -3); berrysB([[52, 922, 27], [102, 918, 27], [78, 962, 27]])
}),
scene('christmastree', 'Trimming the Tree', () => {
  pen(4, () => { bg('S'); for (const x of [156, 400, 690, 952]) ink(L([[x, 0], [x, 1100]]), 4); r('B', Q(-10, 1150, 1520, 380)); ink(L('-10,1250 1510,1250'), 4); ink(L('-10,1380 1510,1380'), 4); r('E', Q(-10, 1096, 1520, 56))
    // the window with the winter night
    at('window', 0, -56, 1, 0, () => { r('B', Q(1030, 130, 400, 500)); r('U', Q(1072, 172, 316, 416)); r('Y', E(1310, 270, 42)); within(Q(1072, 172, 316, 416), () => { conifer(1142, 548, 150, 104, 3, 'G'); r('S', B('1060,620! 1060,520 1160,500 1250,530 1340,500 1400,540! 1400,620!')) }); r('B', Q(1212, 172, 36, 416)); r('B', Q(1072, 362, 316, 36)); r('B', RR(1000, 616, 460, 52, 10)) }) })
  r('R', E(570, 1360, 528, 124)); r('Y', E(570, 1350, 460, 90))
  // trunk and stand: a bowl on three bent legs
  const X = 560; bold(() => { for (const f of [0, 1]) { const leg = B('616,1318! 664,1324 706,1348 738,1398 740,1418 716,1424 700,1410 678,1376 652,1360 612,1360!'); r('E', f ? leg : F(leg, X)) } at('water', 0, 0, 1, 0, () => r('U', E(X, 1290, 100, 32))); r('O', P([[X - 40, 1080], [X + 40, 1080], [X + 42, 1308], [X - 42, 1308]])); r('E', hoop(X, 1290, 100, 1368, 72, .32)); r('E', B('540,1366! 538,1412 530,1434 560,1444 590,1434 582,1412 580,1366! 560,1356')) }, 4); for (const t of ['546,1256 543,1290', '574,1250 577,1294']) ink(O(t), 5); ink([['M', X - 100, 1290], ...half(X, 1290, 100, 32)], 6)
  // a bauble on its loop
  const ball = (x, y, q, c, v, hung = 1, name = 'ball') => at(name, x, y, 1, 0, () => { bold(() => r(c, E(0, 0, q)), 3); ink(Q(-10, -q - 14, 20, 12), 4, true); if (hung) ink(O([[0, -q - 14], [7, -q - 26], [0, -q - 36]]), 5)
    if (v === 1) { ink(O(`${-q * .66},-12 0,2 ${q * .66},-12`), 5); ink(O(`${-q * .6},12 0,25 ${q * .6},12`), 5) } if (v === 2) at('ballstar', 0, 0, 1, 0, () => r('Y', STAR(0, -q * .24, q * .66, 5, .56), 5)); if (v === 3) ink(O(`${-q * .62},-2 ${-q * .5},${-q * .4} ${-q * .2},${-q * .62}`), 6); if (v === 4) each(2, i => ink(O([[-q * .8, -q * .1 + i * q * .4], [-q * .4, q * .1 + i * q * .4], [0, -q * .1 + i * q * .4], [q * .4, q * .1 + i * q * .4], [q * .8, -q * .1 + i * q * .4]].map(([x, y]) => [x * (i ? .82 : 1), y])), 5)) })
  // five tiers of boughs from the lowest up, each over the foot of the one below it; the baubles hang in the notches between two boughs
  const tiers = [[1120, 440, 6, 330], [935, 376, 5, 300], [755, 326, 4, 280], [580, 246, 3, 262], [410, 164, 2, 252]]
  for (const [i, [y, a, n, h]] of tiers.entries()) bold(() => tierD('tier', X, y - h, y, a, n, i % 2 ? 'M' : 'G', i % 2 ? 'G' : 'M'), 4)
  const looks = [[3, 'R'], [1, 'Y'], [4, 'O'], [3, 'R'], [1, 'O'], [2, 'R'], [3, 'O'], [4, 'Y'], [3, 'O'], [3, 'R'], [1, 'O']]; let q = 0
  for (const [i, js] of [[1, 2, 4, 5], [1, 2, 3, 4], [1, 3], [1, 2]].entries()) for (const j of js) { const [y, a, n] = tiers[i], u = -a + 2 * a * j / n, [v, c] = looks[q++ % looks.length]; ball(X + u, y - a * .2 * (u / a) ** 2 + 46, [44, 42, 40, 38][i], c, v, 0, 'bauble') }
  at('treetop', 0, 0, 1, 0, () => { bold(() => r('Y', STAR(X, 138, 104, 5, .5)), 5); r('O', STAR(X, 140, 54, 5, .5), 5) })
  // two boxes for the baubles, the smaller on the larger, seen a little from the left and above: x to the right, y up, z away from us
  at('boxes', 0, 0, 1, 0, () => { const S = (x, y, z) => [1000 + x + z * .5, 1424 - y - z * .34], q = (...p) => P(p.map(v => S(...v)))
    const box = (a, b, y, h, z0, z1, c, side) => { r(side, q([b, y, z0], [b, y, z1], [b, y + h, z1], [b, y + h, z0])); r(c, q([a, y, z0], [b, y, z0], [b, y + h, z0], [a, y + h, z0])); const A = a - 16, D = b + 16, u = z0 - 20, v = z1 + 20, k = y + h - 6, t = k + 42
      r('Y', q([A, t, u], [D, t, u], [D, t, v], [A, t, v])); r('Y', q([A, k, u], [D, k, u], [D, t, u], [A, t, u])); r('Y', q([D, k, u], [D, k, v], [D, t, v], [D, t, u])) }
    bold(() => { box(0, 300, 0, 130, 0, 240, 'O', 'R'); box(34, 262, 166, 112, 62, 208, 'R', 'O') }, 4) })
  // an open box of baubles, presents under the tree
  at('box', 1216, 1034, .72, 0, () => { bold(() => { r('U', P('-176,-140 176,-140 206,-196 -146,-196')); ball(-92, -178, 56, 'R', 3, 0, 'boxball'); ball(100, -178, 56, 'R', 3, 0, 'boxball'); ball(4, -198, 72, 'O', 2, 0, 'boxball'); r('U', P('-180,-140 180,-140 160,10 -160,10')) }, 4); at('boxrim', 0, 0, 1, 0, () => bold(() => r('Y', P('-192,-148 192,-148 184,-92 -184,-92')), 3)); for (const x of [-100, 0, 100]) heart(x, -40, 38, 'R') })
  const gift = (x, y, w, h, c, c2, k = 1) => at('gift', x, y, 1, 0, () => { bold(() => { r(c, Q(-w / 2, -h, w, h)); r(c2, Q(-19, -h, 38, h)); r(c2, Q(-w / 2, -h * .62, w, 38)) }, 4); bold(() => pair2(0, -h, k, c2), 2) })
  gift(846, 1482, 160, 124, 'U', 'O', 1.1); gift(148, 1456, 230, 190, 'R', 'Y', 1.15)
}),
scene('stockings', 'Stockings by the Fire', () => {
  pen(5, () => { bg('M'); each(5, i => { ink(L([[90 + i * 330, 0], [90 + i * 330, 1290]]), 4) }); land('S', '-10,1290 1510,1290'); ink(L('-10,1400 1510,1400'), 4) })
  // the chimney breast: stones all round a low hearth
  pen(5, () => { r('E', Q(110, 540, 1280, 690)); const wl = [[110, 560, 170], [280, 560, 210], [490, 560, 180], [670, 560, 200], [870, 560, 190], [1060, 560, 170], [1230, 560, 160], [110, 676, 210], [320, 676, 190], [510, 676, 150], [840, 676, 160], [1000, 676, 190], [1190, 676, 200], [110, 792, 150], [260, 792, 180], [1070, 792, 160], [1230, 792, 160], [110, 908, 200], [310, 908, 130], [1070, 908, 190], [1260, 908, 130], [110, 1024, 160], [270, 1024, 170], [1070, 1024, 130], [1200, 1024, 190], [110, 1140, 210], [320, 1140, 120], [1070, 1140, 180], [1250, 1140, 140]]; for (const [i, [x, y, w]] of wl.entries()) r(i % 3 === 1 ? 'O' : 'B', RR(x, y, w, y > 1100 ? 84 : 116, 18)) })
  at('more', 0, 0, 1, 0, () => pen(5, () => { for (const [x, y, w, c] of [[660, 676, 180, 'B'], [440, 792, 120, 'O'], [950, 792, 120, 'O']]) r(c, RR(x, y, w, 116, 18)) }))
  const arch = (a, y, h) => [['M', 750 - a, 1220], ['L', 750 - a, y], ['C', 750 - a, y - h, 750 + a, y - h, 750 + a, y], ['L', 750 + a, 1220], ['Z']]
  bold(() => r('S', arch(310, 960, 220)), 2);
  pen(6, () => { each(9, i => { const t = (i + 1) / 10, g = (a, y, h) => { const b = [750 - a, y], c = [750 - a, y - h], d = [750 + a, y - h], e = [750 + a, y], w = 1 - t; return [w ** 3 * b[0] + 3 * w * w * t * c[0] + 3 * w * t * t * d[0] + t ** 3 * e[0], w ** 3 * b[1] + 3 * w * w * t * c[1] + 3 * w * t * t * d[1] + t ** 3 * e[1]] }; ink(L([g(310, 960, 220), g(256, 970, 180)]), 5) }); for (const s of [-1, 1]) for (const y of [1040, 1130]) ink(L([[750 + s * 256, y], [750 + s * 310, y]]), 5); r('L', arch(256, 970, 180)) })
  // the fire on its dogs
  at('fire', 0, 60, 1, 0, () => {
    bold(() => { r('R', B('570,1100! 548,1010 590,930 604,860! 650,900 670,930! 690,880 742,840 750,790! 806,850 832,870 842,930! 872,900 890,860! 930,930 950,1020 926,1100!')); r('O', B('630,1100! 622,1040 660,990 672,960! 706,980 716,990! 728,920 756,870! 794,930 798,990! 828,980 846,960! 880,1040 868,1100!')); r('Y', B('690,1100! 690,1050 732,1010 752,950! 786,1010 818,1050 812,1100!')) }, 4)
    ink(L('612,1150 908,1150'), 10); hide(() => each(2, () => r('Y', E(0, 0, 19))))
    bold(() => { r('B', RR(600, 1080, 320, 66, 30)); r('S', E(626, 1113, 32, 33)); r('B', RR(570, 1020, 290, 62, 28)); r('S', E(836, 1051, 31, 31)) }, 3); ink(ARC(626, 1113, 13, 20, 250), 4); ink(ARC(836, 1051, 13, 20, 250), 4); ink(O('690,1104 760,1100 850,1106'), 5); ink(O('710,1128 780,1130 870,1126'), 5); ink(O('620,1040 690,1036 770,1042'), 5) })
  pen(6, () => bold(() => r('E', Q(70, 1220, 1360, 78)), 2)); ink(O('240,1258 340,1252 420,1260'), 4); ink(O('880,1262 1000,1254 1080,1260'), 4)
  bold(() => { r('B', Q(90, 484, 1320, 66)); r('S', RR(50, 424, 1400, 62, 14)) }, 4)
  // the frieze carries a carved panel and four brass hooks; every stocking hangs from its loop
  bold(() => r('S', B('686,488! 814,488! 806,530 776,572 750,580 724,572 694,530')), 3); at('carve', 750, 519, .31, 0, () => r('R', B('0,-46! 24,-88 70,-92 98,-56 88,-8 46,44 0,86! -46,44 -88,-8 -98,-56 -70,-92 -24,-88')))
  const sock = (x, a, c, toe, draw) => { at('sock', x, 520, .8, a, () => { ink(O('-14,0 -30,44 -32,100'), 9); ink(O('14,0 22,44 14,100'), 9); at('leg', -52, 104, 1, 0, () => { const s = B('-62,30! -60,140 -58,230 -96,280 -160,318 -170,370 -130,398 -60,392 30,348 66,280 66,30!'); bold(() => r(c, s), 5); within(s, () => { draw(); r(toe, B('-200,270! -120,300 -96,410! -200,420!')); r(toe, B('80,220! 24,250 10,310 44,370! 90,360!')) }); ink(s, 8); stitchC('-106,312 -93,344 -88,374', 4); stitchC('52,250 30,274 21,308 32,342', 5); bold(() => r('S', B('-78,-10! 0,-22 82,-10! 86,56! 0,68 -82,56!')), 4); each(4, i => ink(O(`${-50 + i * 33},8 ${-46 + i * 33},26 ${-50 + i * 33},44`), 5)) }) }); bold(() => r('Y', E(x, 517, 24)), 3) }
  sock(322, 3, 'R', 'G', () => { for (const [x, y, q, a] of [[2, 122, 40, 0], [-6, 226, 40, 20], [-70, 330, 0, 0]]) if (q) r('Y', STAR(x, y, q, 5, .5, a - 90), 5) })
  sock(562, -2, 'G', 'R', () => each(3, i => r('Y', B(`-200,${100 + i * 76}! 0,${108 + i * 76} 200,${98 + i * 76}! 200,${134 + i * 76}! 0,${144 + i * 76} -200,${136 + i * 76}!`))))
  sock(1090, 2, 'M', 'R', () => { for (const y of [124, 232]) r('R', P([[2, y - 54], [46, y], [2, y + 54], [-42, y]])); for (const t of ['-58,96 -40,120', '62,96 44,120', '-58,204 -40,228', '62,204 44,228', '-20,262 -58,310', '-66,320 -100,362']) stitchC(t, 2, 5) })
  sock(1330, -3, 'R', 'G', () => { heart(4, 160, 50, 'S'); ink(O('-64,250 -30,238 4,250 34,238 66,250'), 5); ink(O('-64,96 -30,84 4,96 34,84 66,96'), 5) })
  // the shelf: sprigs of fir that come out from behind the clock, the clock, candles
  bold(() => { pine('690,408 600,404 500,414 408,446', 76, 'G', 40, 30); pine('810,408 900,404 1000,414 1092,446', 76, 'G', 40, 30) }, 3); bold(() => { for (const x of [548, 952]) { r('R', E(x - 23, 414, 24)); r('R', E(x + 23, 416, 24)); r('R', E(x, 380, 25)) } }, 2)
  bold(() => { r('B', B('610,424! 620,390 650,380! 650,250 700,190 750,176 800,190 850,250 850,380! 880,390 890,424!')); r('S', E(750, 290, 78)) }, 4); each(12, i => ink(L([pol(750, 290, i % 3 ? 64 : 56, i * 30), pol(750, 290, 70, i * 30)]), i % 3 ? 4 : 6)); ink(L('750,290 750,240'), 7); ink(L('750,290 786,306'), 7); dot(750, 290, 7)
  for (const [x, h, c] of [[170, 206, 'R'], [310, 146, 'Y'], [1190, 146, 'Y'], [1330, 206, 'R']]) { bold(() => { r(c, RR(x - 28, 402 - h, 56, h, 8)); r('Y', B(`${x - 56},388! ${x},396 ${x + 56},388! ${x + 34},424! ${x - 34},424!`)) }, 3); ink(L([[x, 402 - h], [x, 370 - h]]), 7); r('O', PET(x, 380 - h, -90, 0, 92, 50, .35)); ink(O(`${x - 12},${404 - h} ${x - 14},${430 - h} ${x - 4},${444 - h} ${x + 2},${418 - h}`), 4) }
  // a basket of logs, and cocoa with biscuits on a stool
  // split logs stand in the basket, the cut ends up
  at('logs', 250, 1470, 1, 0, () => { for (const [x, y, h, a, q] of [[-24, -150, 196, -5, 54], [58, -150, 150, 11, 50], [-94, -150, 120, -15, 50], [10, -150, 82, 2, 54]]) at('log', x, y, 1, a, () => { bold(() => { r('B', hoop(0, -h, q, 60, q, .6)); r('S', E(0, -h, q, q * .6)) }, 4); ink(L([[-q * .96, -h], [-q * .66, -h + 3]]), 5); ink(O([[q * .3, -h - q * .32], [q * .58, -h - q * .14], [q * .62, -h + q * .1]]), 4); for (const [u, v, l] of [[-.55, 40, 60], [.1, 52, 70], [.6, 36, 50]]) ink(O([[u * q, -h + v], [u * q + 4, -h + v + l * .5], [u * q - 2, -h + v + l]]), 5) }); weave(0, 0, 150, 170, 120, 'O', 'S', 3, 6) })
  at('stool', 1230, 1474, 1, 0, () => { bold(() => { r('B', Q(-120, -86, 240, 30)); r('B', P('-120,-150 -78,-150 -112,0 -154,0')); r('B', P('120,-150 78,-150 112,0 154,0')); r('O', RR(-170, -190, 340, 48, 16)) }, 4); bold(() => { r('S', B('-60,-190! 150,-190! 126,-208 -36,-208!')); for (const [x, y] of [[-2, -228], [92, -228]]) r('O', E(x, y, 46, 30)) }, 3); for (const [x, y] of [[-2, -228], [92, -228]]) { dot(x - 16, y - 4, 5); dot(x + 10, y + 6, 5); dot(x + 14, y - 8, 5) }
    at('handle', 0, 0, 1, 0, () => bold(() => r('R', T('-116,-284 -176,-286 -198,-248 -178,-208 -116,-206', [16, 16, 16, 16, 16])), 3)); bold(() => { r('R', B('-134,-300! -62,-300! -66,-206 -74,-192! -122,-192! -130,-206')) }, 3); ink(O('-112,-316 -120,-334 -106,-350 -114,-368'), 5); ink(O('-86,-316 -94,-334 -80,-350 -88,-368'), 5) })
  // the rug, with the cat asleep on it
  r('R', E(730, 1420, 338, 74)); at('rugfield', 0, 0, 1, 0, () => r('Y', E(730, 1424, 286, 46), 5))
  at('cat', 726, 1424, 1.12, 0, () => {
    bold(() => { r('O', B(C([-196, -44], [-184, -104], [-130, -156], [-40, -178], [60, -166], [130, -120], [160, -60], [150, -8], [40, 12], [-110, 10], [-180, -8]))) }, 5)
    ink(O('-60,-2 -34,-40 -46,-88 -92,-112 -142,-98'), 6); for (const t of ['-112,-160 -104,-142 -108,-126', '-74,-172 -64,-150 -68,-130', '-32,-176 -22,-154 -26,-134', '10,-174 18,-152 14,-134']) ink(O(t), 5)
    bold(() => { r('S', B(C([52, 6], [44, -14], [62, -30], [110, -34], [150, -26], [158, -6], [140, 8], [96, 12]))) }, 4)
    // the round head lies on a forepaw, a little turned
    bold(() => r('O', B(C([96, 4], [92, -26], [130, -36], [190, -32], [222, -14], [214, 6], [180, 12]))), 4); ink(L('196,-14 190,8'), 5); ink(L('212,-10 208,6'), 5)
    at('head', 104, -84, 1, 10, () => { bold(() => r('O', B(C([0, -62], [22, -58, 1], [40, -86], [66, -112, 1], [80, -72], [80, -24], [88, 14], [70, 44], [34, 60], [0, 62], [-34, 60], [-70, 44], [-88, 14], [-80, -24], [-80, -72], [-66, -112, 1], [-40, -86], [-22, -58, 1]))), 5); pairInk(O('42,-62 60,-88 66,-50'), 5)
      for (const x of [-15, 0, 15]) ink(L([[x, -50], [x * .8, -30]]), 5); pairInk(O('20,0 36,10 52,-2'), 6); ink(P('-10,15 10,15 0,27'), 3, true); ink(O('-20,34 -10,40 0,28 10,40 20,34'), 5); pairInk(L('50,24 108,16'), 4); pairInk(L('50,34 106,38'), 4) })
    // the tail comes round from the back to the nose
    bold(() => r('O', B(C([-194, -50, 1], [-176, -22], [-120, -10], [-40, -8], [30, -18], [66, -26], [84, -8], [64, 16], [10, 28], [-70, 32], [-150, 22], [-200, -8], [-204, -40]))), 5); for (const [x, y] of [[-126, -8], [-74, -6], [-22, -6], [24, -14]]) ink(O([[x, y], [x + 9, y + 14], [x + 5, y + 27]]), 5) })
}),
scene('snowglobe', 'Snow Globe Village', () => {
  bg('L'); pen(5, () => { r('B', Q(-10, 1150, 1520, 370)); at('stripes', 0, 0, 1, 0, () => each(6, i => r('M', Q(65 + i * 250, -10, 125, 1100))))
    // the window behind it, with curtains at both sides
    r('S', Q(-10, 1090, 1520, 62)) })
  const X = 750, Y = 560, R = 480, g = E(X, Y, R)
  const f = .13
  bold(() => { drum('Y', X, 1326, 530, 1384, 530, f); r('B', [['M', X - 380, 1090], ['C', X - 390, 1180, X - 484, 1220, X - 484, 1318], ...half(X, 1318, 484, 484 * f), ['C', X + 484, 1220, X + 390, 1180, X + 380, 1090], ...half(X, 1090, 380, 380 * f, true), ['Z']]); drum('R', X, 1040, 420, 1092, 420, f); drum('Y', X, 992, 310, 1040, 360, f) }, 5)
  bold(() => r('U', g), 6)
  within(g, () => { pen(5, () => { r('Y', E(980, 290, 74)); land('L', '200,740 330,600 470,560 640,640 800,560 960,540 1100,620 1300,740', 1100); conifer(346, 830, 430, 210, 4, 'G', 'G'); conifer(1158, 830, 470, 220, 4, 'G', 'G') }); r('M', B(C([230, 760], [380, 720], [560, 760], [760, 740], [960, 770], [1130, 726], [1300, 760, 1], [1300, 1100, 1], [200, 1100, 1])))
    // the church
    r('S', P('676,800 676,470 824,470 824,800')); r('R', B('750,230! 776,370 852,480! 648,480! 724,370')); ink(L('750,230 750,186'), 7); ink(L('734,202 766,202'), 7); r('Y', ARCH(718, 520, 64, 104)); r('B', ARCH(710, 684, 80, 118)); r('Y', E(750, 414, 22), 5)
    // two broad steps lead up to its door
    at('steps', 0, 0, 1, 0, () => { r('L', P('640,836 860,836 860,900 640,900')); r('L', P('664,800 836,800 836,838 664,838')) })
    at('left', 512, 880, .94, 0, () => cottage(0, 0, 1, 'O', 'O')); at('right', 998, 878, .94, 0, () => cottage(0, 0, 1, 'R', 'R', -1, 'G'))
    r('M', B(C([200, 880], [420, 850], [640, 880], [860, 866], [1060, 884], [1300, 860, 1], [1300, 1100, 1], [200, 1100, 1]))); r('Y', B(C([700, 872, 1], [800, 870, 1], [780, 900], [710, 926], [740, 970], [880, 1060, 1], [560, 1060, 1], [600, 990], [620, 930])))
    // the snowman stands on the snow beside the path
    at('snowman', 902, 958, .76, 0, () => { bold(() => { ink(O('-56,-84 -78,-102 -88,-128'), 7); ink(L('-80,-106 -98,-108'), 6); ink(O('56,-84 88,-104 104,-140'), 7); ink(L('94,-116 118,-122'), 6); r('S', E(0, -52, 68, 60)); r('S', E(0, -142, 54, 50)); r('B', B('-52,-182! -34,-186! -31,-246! 31,-246! 34,-186! 52,-182! 50,-166! -50,-166!')) }, 4); dot(-18, -148, 6, 7); dot(18, -148, 6, 7); ink(P('-4,-138 30,-129 -2,-127'), 3, true); ink(O('-16,-116 0,-110 14,-114'), 4); dot(0, -72, 7); dot(0, -40, 7) })
  })
  for (const [x, y, q] of [[470, 420, 28], [590, 230, 32], [870, 170, 26], [1050, 480, 28], [560, 340, 0], [920, 420, 26], [620, 130, 0], [360, 540, 0]]) if (q) flake(x, y, q, 5)
  ink(O('356,366 386,304 440,240'), 11); ink(O('462,216 482,200 498,190'), 11)
  // the turned foot: rings that are all parts of ellipses with one flatness
  bold(() => r('Y', hoop(X, 992, 310, 1040, 360, f)), 5)
  // ornament on it: a plate with a star and closed leaves
  at('plate', X, 1262, 1, 0, () => { for (const s of [-1, 1]) at('leaves', 0, 0, [s, 1], 0, () => { ink(O('150,2 200,-8 264,-32 330,-50'), 6); for (const [x, y, a, l] of [[180, -3, -52, 70], [196, -7, 36, 74], [254, -28, -66, 66], [272, -35, 24, 74], [326, -48, -20, 62]]) bold(() => r('G', PET(x, y, a, 0, l, l * .5, .5)), 0) }); bold(() => r('R', B(C([0, -72, 1], [70, -46], [124, 10, 1], [70, 60], [0, 78, 1], [-70, 60], [-124, 10, 1], [-70, -46]))), 3); r('Y', STAR(0, 8, 50, 5, .52)) })
  // a sprig, a bauble and a cone on the table
  bold(() => sprigsB('1520,1570 1470,1460 1420,1350 1390,1250', 74, 'G', 42, 5, 0, [[.3, .8]]), 3)
  bold(() => { r('Y', RR(78, 1276, 68, 56, 10)); r('R', E(112, 1392, 76)) }, 4); within(E(112, 1392, 76), () => { r('S', B('0,1374! 54,1396 104,1402 154,1396 220,1374! 220,1414! 154,1436 104,1442 54,1436 0,1414!')) }); ink(E(112, 1392, 76), 8); ink(O('66,1370 76,1350 96,1338'), 6); ink(E(112, 1256, 14, 17), 7)
}),
scene('skatingpond', 'Skates on a Hook', () => {
  pen(5, () => each(4, i => r(i % 2 ? 'M' : 'K', Q(-10, i * 385 - 40, 1520, 385)))); for (const [x, y, w, two] of [[40, 70, 150, 1], [1290, 80, 170, 0], [1270, 800, 180, 1], [50, 1440, 150, 0], [1330, 1220, 130, 1], [40, 1010, 90, 0]]) { ink(O([[x, y], [x + w * .5, y - 10], [x + w, y + 5]]), 4); if (two) ink(O([[x + w * .3, y + 32], [x + w * .6, y + 25], [x + w * .9, y + 34]]), 4) }
  // the board, its iron hook, branches of fir with a cone and berries
  bold(() => pen(5, () => { for (const f of [1, -1]) at('branch', 750, 0, [f, 1], 0, () => { at('sprig', 0, 0, 1, 0, () => gone(1)); at('sprig', 0, 0, 1, 0, () => {}); sprigsB('146,96 240,84 330,82 430,104', 80, 'G', 42) }) }), 3)
  coneC(552, 168, .66, 34); berrysB([[958, 156, 27], [1004, 166, 27], [976, 200, 27]])
  bold(() => { r('B', RR(600, 40, 300, 150, 44)); r('E', E(750, 112, 54)) }, 4); dot(638, 114, 9); dot(862, 114, 9)
  // a scarf laid over its peg: the short end behind, the long one in front, folds that run together at the peg
  bold(() => { r('B', RR(1240, 306, 130, 76, 24)); r('B', RR(134, 306, 130, 76, 24)) }, 3)
  const tail = (s, bands, fringe, folds) => { bold(() => r('G', s), 4); within(s, () => { for (const [x, y, a] of bands) at('band', x, y, 1, a, () => r('Y', Q(-120, -22, 240, 44))) }); ink(s, 7); for (const t of folds) ink(O(t), 5); for (const [x, y, u] of fringe) ink(L([[x, y], [x + u, y + 42]]), 8) }
  tail(B('176,344! 128,372 96,480 66,610 40,752! 134,776! 160,640 196,500 214,380!'), [[92, 650, 10], [74, 724, 10]], [[46, 758, -8], [74, 764, -7], [102, 770, -6], [128, 776, -5]], ['160,390 130,480 108,590'])
  tail(B('160,352! 176,322 200,314 226,322 246,356! 276,440 280,560 274,700 288,900! 168,908! 172,760 160,620 150,480'), [[222, 740, 1], [226, 826, -2]], [[178, 910, -4], [206, 908, -2], [234, 906, 1], [262, 904, 3], [284, 902, 4]], ['184,372 176,470 188,590 184,680', '206,384 212,500 206,620', '226,372 250,470 250,580'])
  bold(() => r('B', E(201, 356, 31)), 3); ink(O('186,350 194,338 208,336'), 5)
  ink(O('1220,526 1236,440 1284,336 1305,318 1328,336 1382,440 1402,546'), 8); bold(() => r('B', E(1305, 350, 30)), 3); ink(O('1290,346 1298,334 1310,332'), 5); for (const [x, y, a, f] of [[1214, 520, 96, 1], [1404, 540, 82, -1]]) bold(() => mitt(x, y, 1.35, a, 'R', f), 4)
  // the tongue lies along the front of the boot and rises out of it; four straight laces go from the eyelets over it and round the front
  const near = [[46, -232], [40, -136], [22, -46], [-22, 24]], far = [[-64, -232]], front = [[-94, -206], [-94, -112], [-98, -24], [-120, 34]]
  // the laces leave the top eyelets, the far one behind the tongue, and meet at the hook
  const skate = (x, y, k, a, c, c2, one, two) => at('skate', x, y, k, a, () => {
    const shaft = B('-84,-262! -86,-150 -88,-60 -102,4 -142,42 -206,76 -262,116 -292,170 -290,216 -270,248! -160,274 -40,254 60,254 194,262! 196,140 170,20 150,-90 160,-180 164,-306! 90,-292 22,-262! -30,-250'), g = -a * Math.PI / 180, home = p => { const u = (p[0] - x) / k, v = (p[1] - y) / k; return [u * Math.cos(g) - v * Math.sin(g), u * Math.sin(g) + v * Math.cos(g)] }
    bold(() => {   // sole and blade, the lining, then the boot
      r('E', B('-262,392! -312,372 -324,330! -304,322 -282,356! 230,356! 250,392!')); r('E', B('-190,300! -140,300! -150,360! -180,360!')); r('E', B('110,300! 170,300! 160,360! 120,360!'))
      r('B', B('-272,240! -160,270 -40,250 60,250 190,256! 190,310! 90,316! 60,290 -60,290 -150,306 -256,296 -288,270'))
      r('E', B('0,-250! 14,-318 90,-338 164,-306! 100,-240!'))
      r(c, shaft)
      at('cord', 0, 0, 1, 0, () => r('Y', T([far[0], ...one.map(home)], [far[0], ...one].map(() => 15))))
      r(c2, B('-150,92! -110,20 -92,-60 -88,-150 -90,-262 -98,-312 -92,-344 -62,-360 -16,-360 18,-346 28,-312 24,-262 14,-128 -12,-26 -56,40 -112,90!'))
      gone(1)
      r('O', B('22,-264! 90,-292 166,-308! 160,-226! 90,-214 18,-196!'))
    }, 5)
    stitchC('-72,-322 -34,-330 6,-322', 4)
    at('caps', 0, 0, 1, 0, () => within(shaft, () => { r('S', B('-320,166! -276,170 -212,180 -172,220 -168,300! -320,300!')); r('S', B('230,142! 196,138 130,130 90,180 66,300! 230,300!')) })); within(Q(-400, 110, 800, 300), () => ink(shaft, 6))
    stitchC('66,-250 110,-262 156,-270', 5); stitchC('74,-180 68,-108 54,-30 24,40 -30,104', 10); stitchC('180,122 116,114 74,170 54,236', 8); stitchC('-272,150 -200,160 -152,208 -150,258', 8); stitchC('-250,232 -190,244', 3); stitchC('-140,250 -40,234 40,234', 8); stitchC('146,-180 138,-90 156,20 176,110', 10)
    at('lacex', 0, 0, 1, 0, () => {}); at('lace', 0, 0, 1, 0, () => {})
    at('bar', 0, 0, 1, 0, () => each(4, i => r('Y', T([near[i], [(near[i][0] + front[i][0]) / 2, (near[i][1] + front[i][1]) / 2 + 5], front[i]], [18, 18, 17]))))
    at('lace', 0, 0, 1, 0, () => r('Y', T([near[0], ...two.map(home)], [near[0], ...two].map(() => 15))))
    // the far half of the shaft: the laces go under its edge
    at('farhalf', 0, 0, 1, 0, () => { const out = '-120,-272! -122,-150 -126,-62 -142,2 -182,48 -262,110!'; ink(O(out.replace('-120,-272!', '-120,-264!')), 16); r(c, B(out + ' -112,110! -104,88! -68,46 -60,-30 -58,-150 -56,-268!')); at('farcollar', 0, 0, 1, 0, () => r('O', P('-120,-272 -56,-268 -58,-212 -121,-214'))) })
    for (const [u, v] of near) dot(u, v, 10)
    at('star', 104, 34, 1, 0, () => flake(0, 0, 44, 7))
  })
  // the laces of both boots are knotted together; their loop hangs over the iron hook, half behind it, half in front
  skate(500, 936, 1, 7, 'R', 'S', [[520, 590], [640, 490], [776, 424]], [[610, 610], [690, 510], [784, 430]]); skate(1010, 1036, 1, -8, 'R', 'S', [[914, 680], [916, 580], [872, 486], [812, 442]], [[1016, 700], [1008, 600], [944, 498], [816, 434]])
  at('loop', 0, 0, 1, 0, () => bold(() => r('Y', T('784,440 772,350 792,294 824,268', [16, 16, 16, 14])), 3))
  bold(() => { r('E', T('750,112 748,180 750,236 772,284 812,300 852,282 872,238 874,196', [24, 24, 24, 24, 24, 24, 23, 22])); r('E', E(876, 176, 33)) }, 4)
  at('loopfront', 0, 0, 1, 0, () => bold(() => r('Y', T('820,440 850,360 842,290 810,246', [16, 16, 16, 16])), 3))
  bold(() => bow(798, 450, .74, 'Y', 'O'), 4)
}),
scene('umbrellarain', 'April Umbrellas', () => {
  bg('K'); pen(4, () => {
    // a rain cloud of two banks, the nearer one over the farther one, each with a billowing lower edge
    at('bank', 0, 0, 1, 0, () => pen(6, () => { r('S', billows([[1040, -30], [1110, 84], [1250, 142], [1410, 128], [1560, 60], [1560, -30]], .34)); r('M', billows([[716, -30], [752, 60], [884, 112], [1040, 118], [1160, 58], [1196, -30]], .36)) }))
    for (const t of ['800,40 836,64 880,60', '960,64 1004,84 1050,66', '1270,84 1316,106 1364,92']) ink(O(t), 5)
    land('M', '-10,700 300,640 700,690 1100,620 1510,680')
    // the garden wall and the paving
    bricks('B', 'P', -10, 800, 1700, 210, 9, 3); r('S', Q(-10, 762, 1520, 40)) }); land('S', '-10,1010 1510,1010')
  pen(4, () => { for (const y of [1100, 1292, 1406]) ink(L([[-10, y], [1510, y]]), 4); for (const [x, y, z] of [[180, 1010, 1100], [520, 1010, 1100], [1330, 1010, 1100], [40, 1100, 1292], [1420, 1100, 1292], [140, 1292, 1406], [880, 1292, 1406], [430, 1406, 1510], [940, 1406, 1510], [1460, 1406, 1510]]) ink(L([[x, y], [x + (x - 750) * .06, z]]), 4) })
  for (const [x, y] of [[486, 262], [610, 236], [716, 300], [836, 316], [956, 330], [1076, 300], [1200, 322], [1322, 304], [1440, 262], [560, 372], [672, 396], [912, 440], [1392, 372], [1470, 400], [1462, 540], [56, 440], [150, 452], [30, 580], [120, 584], [446, 400], [226, 470]]) ink(L([[x, y], [x - 16, y + 62]]), 6)
  // an open umbrella as a shallow bowl, seen into (or on) along its stick: `w` the way the stick points, h the depth
  const brolly = (x, y, R, m, w, h, cs, into) => { const g = w * Math.PI / 180, d = [Math.cos(g), Math.sin(g)], a = [-d[1], d[0]], K = [x - d[0] * h, y - d[1] * h], on = (q, u) => { const t = q * Math.PI / 180, c = R * u * Math.cos(t), s = m * u * Math.sin(t) - h * (1 - u * u); return [x + a[0] * c + d[0] * s, y + a[1] * c + d[1] * s] }, n = 8, turn = 22.5, st = [.2, .4, .6, .8, 1], go = s => [K[0] + d[0] * s, K[1] + d[1] * s]
    bold(() => each(n, i => { const p = turn + i * 45, q = p + 45, A = st.map(u => on(p, u)), Z = st.map(u => on(q, u)).reverse(), k = Object.assign([...K], { corner: true }); r(cs[i % 2], B([k, ...A.slice(0, -1), Object.assign([...A.at(-1)], { corner: true }), on(p + 12, .93), on(p + 22.5, .905), on(p + 33, .93), Object.assign([...Z[0]], { corner: true }), ...Z.slice(1)])) }), 6)
    each(n, i => { const p = turn + i * 45, e = on(p, 1), f = on(p, 1.045); ink(L([e, f]), 11); if (into ? i !== 1 : on(p + 22, .84)[1] < 740 && on(p + 22, .84)[0] > 900) ink(O([on(p + 9, .87), on(p + 22.5, .84), on(p + 36, .87)]), 4) })
    if (into) { const e = go(R * 1.32), at2 = (s, o) => { const z = go(s); return [z[0] + a[0] * o, z[1] + a[1] * o] }
      bold(() => { r('M', P([at2(0, -15), at2(0, 15), at2(R * 1.14, 16), at2(R * 1.14, -16)])); r('B', T([at2(R * 1.1, 0), at2(R * 1.34, 0), at2(R * 1.47, -22), at2(R * 1.5, -78), at2(R * 1.4, -116), at2(R * 1.29, -112)], [23, 23, 23, 23, 23, 22])); r('M', E(K[0], K[1], 30)) }, 4) }
    else bold(() => { r('S', P([go(8), go(-60)].flatMap((z, i) => [-1, 1].map(s => [z[0] + a[0] * (i ? 11 : 17) * (i ? -s : s), z[1] + a[1] * (i ? 11 : 17) * (i ? -s : s)])))) }, 3) }
  brolly(1112, 696, 330, 268, 58, 96, ['U', 'M'], 0)
  ink(O('346,1238 410,1244 520,1244 590,1237'), 8); ink(O('380,1264 460,1268 550,1264'), 6); ink(O('800,1272 880,1280 968,1268'), 8)
  brolly(540, 850, 440, 350, 50, 120, ['R', 'Y'], 1)
  // a puddle in the hollow of the paving: an umbrella shows in it upside down, drops make rings on both sides
  pen(5, () => { const pool = B(C([36, 1408], [90, 1364], [190, 1356], [290, 1332], [420, 1326], [550, 1336], [660, 1356], [726, 1404], [670, 1446], [560, 1470], [430, 1484], [290, 1478], [170, 1466], [80, 1448])); bold(() => r('U', pool), 2)
    for (const [x, y, a, l] of [[330, 1376, 14, 84], [446, 1428, -24, 78], [304, 1448, 6, 84]]) r('P', PET(x, y, a, 0, l, l * .5, .6)) })
  // rings where drops have fallen
  at('rings', 0, 0, 1, 0, () => pen(5, () => { r('K', E(170, 1410, 94, 36)); r('U', E(170, 1410, 47, 18)); r('K', E(612, 1402, 84, 34)); r('U', E(612, 1402, 42, 17)) }))
  // tulips have been put into a pair of boots
  const tul = (x, y, x0, y0, c, a, k = .78) => { r('G', T([[x0, y0], [(x + x0) / 2 + a, (y + y0) / 2], [x, y]], [16, 16, 16])); bold(() => at('tulip', x, y, k, a, () => { r(c, B(C([-28, -70, 1], [0, -122, 1], [28, -70, 1], [0, -30]))); r(c, B(C([-74, -96, 1], [-30, -70], [0, 0], [10, 78, 1], [-56, 66], [-84, 0]))); r(c, B(C([74, -96, 1], [34, -70], [-6, 0], [-14, 78, 1], [56, 66], [84, 0]))) }), 3) }
  at('bunch', -2, 14, 1, 0, () => { bold(() => { r('G', B(C([1072, 1210, 1], [1034, 1140], [1004, 1062, 1], [1076, 1090], [1104, 1140], [1108, 1210, 1])));  }, 3)
    tul(1088, 990, 1118, 1200, 'R', -6); tul(1218, 872, 1244, 1230, 'Y', 2, .86); tul(1360, 984, 1272, 1240, 'R', 4) })
  bold(() => r('G', B(C([1264, 1250, 1], [1284, 1160], [1348, 1104], [1462, 1064, 1], [1442, 1122], [1392, 1156], [1332, 1166], [1312, 1196], [1306, 1250, 1]))), 3); ink(O('1318,1146 1360,1122 1416,1096'), 4)
  for (const [x, y, a] of [[1090, 1410, -3], [1250, 1446, 0]]) at('boots', x, y, 1.78, a, () => { bold(() => { r('R', B('-38,-142! 0,-134 38,-142! 38,-60 62,-42 98,-28 108,-2 106,4! -40,4! -42,-20 -36,-60')); r('B', B('-44,0! 0,3 60,2 112,-2! 112,17! 40,20 -44,18!')) }, 3); r('Y', B('-41,-146! 0,-138 41,-146! 41,-121! 0,-113 -40,-121!')); ink(O('30,-56 22,-42 32,-28'), 3); ink(O('-20,-104 -22,-70 -18,-40'), 3) })
  // a cherry bough in the rain
  bold(() => r('B', union(T('-40,60 120,120 300,150 440,140 560,96', [30, 26, 21, 15, 8]), T('150,122 230,220 330,290', [16, 13, 7]), T('330,150 420,60 490,-40', [14, 13, 12]))), 4); for (const t of ['10,74 80,100 130,110', '220,132 280,144 340,146']) ink(O(t), 5)
  bold(() => { for (const [x, y, a] of [[240, 230, 150], [420, 146, 70], [500, 122, -50], [176, 156, -80]]) r('G', PET(x, y, a, 0, 116, 66, .5)) }, 2); for (const [x, y, a] of [[240, 230, 150], [420, 146, 70], [500, 122, -50], [176, 156, -80]]) ink(L([pol(x, y, 60, a), pol(x, y, 92, a)]), 4)
  bold(() => { blossom(116, 204, 78, 8); blossom(320, 116, 80, 20); blossom(350, 312, 74, -14); blossom(570, 110, 70, 30); blossom(36, 26, 66, 0) }, 3)
}),
scene('springnest', 'Spring Nest', () => {
  bg('K'); pen(5, () => { r('Y', E(236, 236, 104)); at('ray', 236, 236, 1, 0, () => each(8, i => r('O', PET(0, 0, i * 45 + 12, 122, i % 2 ? 182 : 200, 54, .4)))); at('cloud', 790, 176, 1.12, 0, () => { r('S', billows([[196, 44], [178, -36], [84, -80], [-46, -88], [-146, -40], [-170, 44]], .36)); ink(O('-104,-14 -66,-38 -26,-18'), 5); ink(O('28,-6 70,-30 108,-10'), 5) }); land('G', '-10,1130 300,1030 760,1110 1200,1020 1510,1090'); land('M', '-10,1350 400,1340 1000,1280 1510,1190') })
  // the bough: it comes in from the left, forks under the nest and goes on to twigs
  const tree1 = union(T('-60,1400 160,1370 420,1345 720,1338 970,1296 1176,1170 1330,1010 1408,860 1436,750 1430,664', [86, 80, 74, 70, 68, 56, 34, 20, 13, 6]), T('330,1360 230,1220 150,1040 100,900 50,800', [50, 42, 32, 22, 12]), T('1230,1160 1360,1110 1480,1060 1540,1050', [32, 26, 20, 18]), T('1372,930 1310,830 1288,740 1279,634', [24, 17, 12, 6]), T('860,1370 1040,1420 1180,1500 1230,1560', [44, 38, 34, 32]))
  bold(() => r('B', tree1), 5)
  short(tree1, () => { for (const t of ['20,1360 180,1330 330,1330', '60,1420 240,1400 420,1390', '460,1400 620,1412 760,1400', '1240,1170 1310,1080 1370,970', '1040,1428 1090,1455 1130,1490']) ink(O(t), 5) }); ink(E(620, 1366, 30, 17, 4), 5); ink(E(620, 1366, 10, 6, 4), 5)
  // the nest: its far rim and the hollow; the mother; the eggs that lie in the hollow; the near rim and the cup before them
  const rim = E(750, 900, 456, 150), hollow = E(750, 908, 440, 100)
  const cup = B(C([294, 900, 1], [290, 1000], [350, 1130], [500, 1230], [750, 1270], [990, 1230], [1140, 1130], [1206, 1000], [1206, 900, 1], [1190, 908, 1], [1140, 954], [1000, 990], [750, 1008], [500, 990], [360, 954], [310, 908, 1])), inside1 = B(C([294, 890, 1], [-100, 800, 1], [-100, 200, 1], [1300, 200, 1], [1206, 900, 1], [1190, 908, 1], [1140, 954], [1000, 990], [750, 1008], [500, 990], [360, 954], [310, 908, 1], [294, 900, 1]))
  bold(() => r('S', rim), 5); ink(O('760,770 900,772 1040,800'), 5); ink(O('900,786 1020,810 1110,846'), 5); r('E', hollow)
  // three eggs beside her breast, lower halves out of sight behind the rim; she covers a part of the first
  within(inside1, () => { for (const [x, y, q, a] of [[1062, 852, 70, 6], [1122, 890, 74, 24], [974, 902, 76, -10]]) egg(x, y, q, a, 'M', () => { for (const [u, v, w] of [[-30, -60, 9], [20, -80, 8], [44, -30, 10], [-10, -20, 8], [-56, -6, 9], [16, 14, 10]]) dot(u, v, w, w * .8) }) })
  within(inside1, () => at('mother', 0, 0, 1, 0, () => {
    // one outline: forehead, crown, short nape, round back, rump, tail of three feathers, belly in the nest, full breast, throat
    const body = B(C([934, 470, 1], [902, 420], [844, 392], [776, 400], [724, 446], [676, 504], [596, 552], [490, 590], [390, 622], [300, 634], [190, 612], [84, 574, 1], [52, 596], [62, 632, 1], [38, 654], [54, 690, 1], [44, 716], [74, 744, 1], [180, 748], [280, 770], [350, 830], [410, 930], [470, 1060, 1], [840, 1060, 1], [912, 950], [958, 850], [966, 740], [946, 650], [928, 594], [934, 548, 1]))
    bold(() => r('B', body), 6)
    within(body, () => {
      r('O', B(C([960, 552, 1], [880, 566], [832, 602], [820, 660], [842, 740], [836, 840], [790, 930], [700, 1080, 1], [1040, 1080, 1], [1040, 552, 1])))
      // the folded wing: it begins at the shoulder under the back's own line, and its long quills close toward the tail
      const wing = B(C([640, 440, 1], [716, 540], [790, 620], [826, 700], [824, 790], [778, 862], [700, 898], [590, 890], [470, 850], [350, 790], [222, 700, 1], [330, 690], [400, 640], [420, 500, 1]))
      r('B', wing)
      within(wing, () => { const q = [['B', '222,700 360,690 500,650 640,600 760,560', 0], ['S', '262,728 390,730 520,700 660,660', 1], ['B', '318,768 430,770 560,744 680,712', 2], ['S', '392,808 500,806 610,786 700,760', 3], ['B', '480,848 580,842 660,820 730,800', 4]]
        for (const [c, t] of q) { const p = t.split(' ').map(e => e.split(',').map(Number)); r(c, B([...endsA(p).map((e, i) => i ? e : Object.assign([e[0], e[1]], { corner: true })), [900, 1000], [400, 1000]].map((e, i, l) => i >= l.length - 2 ? Object.assign(e, { corner: true }) : e))) }
        // coverts: two rows of round feathers over the roots of the quills, and the soft shoulder
        const row = (l, c, w, a) => { for (const [i, [x, y]] of l.entries()) plumesB(x, y, a - i * 5, w[0], w[1], c[i % c.length]) }
        row([[600, 612], [610, 668], [622, 722], [640, 774], [668, 822]], ['S', 'B'], [150, 66], 166); row([[700, 588], [712, 642], [720, 696], [728, 750], [738, 802]], ['B', 'S'], [150, 66], 166)
        r('E', B(C([600, 440, 1], [612, 566], [640, 610, 1], [622, 640], [648, 668, 1], [632, 698], [660, 724, 1], [648, 754], [678, 778, 1], [670, 808], [702, 826, 1], [716, 860], [760, 900, 1], [900, 900, 1], [900, 440, 1]))) })
      ink(wing, 7); for (const [x, y] of [[700, 620], [742, 664], [702, 688], [768, 730], [726, 748], [762, 800]]) ink(O([[x + 12, y - 16], [x - 8, y], [x + 8, y + 16]]), 5)
      // the tail's three feathers
      ink(O('62,632 140,664 226,699'), 5); ink(O('54,690 140,712 244,717'), 5); ink(O('262,730 268,748 258,768'), 5) }); ink(body, 7)
    ticks('880,640 890,730 876,840', 5, 28, 150, 5); ticks('926,680 932,760 916,860', 5, 28, 150, 5)
    bold(() => r('Y', B(C([930, 456, 1], [976, 478], [1024, 504], [1064, 540, 1], [1014, 546], [968, 560], [932, 562, 1], [910, 544], [896, 520, 1], [918, 500], [928, 478]))), 3); ink(O('898,521 942,514 1000,524 1054,539'), 6); ink(O('958,492 966,496 972,503'), 6)
    spark(846, 484, 19, 22); ink(ARC(846, 484, 35, 150, 400), 5); ink(O('786,434 814,418 846,414'), 4); ink(O('760,500 772,520 792,532'), 4); ink(O('728,540 742,558 762,568'), 4) }))
  // a few loose ends behind, the cup, and round it courses of twigs that slant, cross and stand out at both sides
  { const f = x => 150 * (1 - ((x - 750) / 480) ** 2), twig = (c, x0, y0, x1, y1, w = 23) => { const p = u => { const x = x0 + (x1 - x0) * u; return [x, y0 + (y1 - y0) * u + f(x)] }, t = [0, .25, .5, .75, 1].map(p), u = Math.sign(x1 - x0); r(c, T(t, [w * .72, w, w, w * .9, w * .66])); ink(O([.14, .24, .34].map(p).map(([x, y]) => [x + u * 4, y - 3])), 4); ink(O([.6, .7, .78].map(p).map(([x, y]) => [x, y + 5])), 4) }
    at('loose', 0, 0, 1, 0, () => bold(() => { for (const [c, t] of [['S', '350,960 296,914 238,884'], ['O', '-900,-900 -860,-900 -820,-900'], ['S', '-900,-800 -860,-800 -820,-800'], ['O', '380,1110 320,1096 262,1112']]) r(c, T(t, [17, 17, 13])) }, 3))
    bold(() => r('S', cup), 5); gone(11)
    // courses of withies, the lower first; in each the middle one lies over the ends of the other two
    at('withy', 0, 0, 1, 0, () => bold(() => { for (const [j, [y, e, a, b]] of [[1112, 318, 580, 912], [1068, 402, 560, 930], [1022, 436, 640, 1000], [976, 466, 500, 860], [930, 476, 610, 960], [884, 482, 480, 880]].entries()) {
      const [c, c2] = j % 2 ? ['S', 'O'] : j ? ['B', 'Y'] : ['O', 'Y'], one = (c, x0, x1, w) => { const n = 6, p = Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y + f(x)] }); r(c, T(p, [w * .8, w, w, w * .8])); for (const [u, v, d] of [[.2, .42, -5], [.56, .8, 6]]) ink(O([u, (u + v) / 2, v].map(t => { const x = x0 + (x1 - x0) * t; return [x, y + f(x) + d] })), 4) }
      one(c, 750 - e, a + 50, 24); one(c, 750 + e, b - 50, 24); one(c2, a, b, 28) } }, 3)) }
  // blossom on every twig
  for (const [x, y, l, a, c] of [[1456, 838, 130, 16, 'G'], [1258, 764, 130, -156, 'M'], [1268, 1238, 140, 40, 'G'], [240, 1210, 140, 30, 'M'], [1080, 1300, 150, 130, 'G']]) bold(() => elmS(x, y, l, a, c, l * .5), 2)
  const bud = (x, y, q, a) => at('bud', x, y, q / 100, a, () => { bold(() => { r('P', B('0,-16! -46,-60 -32,-116 0,-134 32,-116 46,-60')); r('G', B('-34,-30! -20,2 0,10 20,2 34,-30! 14,-48 0,-34 -14,-48')) }, 2); ink(O('6,-120 -12,-86 0,-54'), 5) })
  bud(1430, 672, 84, -4); bud(1278, 640, 84, -10);
  // a butterfly comes to the blossoms, seen from the side
  at('butterfly', 1196, 400, 1.1, -10, () => { bold(() => { r('Y', B(C([10, 0, 1], [40, -70], [104, -128], [150, -120], [146, -60], [96, -6], [16, 10, 1]))); r('O', B(C([4, 0, 1], [-20, -80], [-4, -150], [44, -168], [70, -120], [56, -50], [16, 6, 1]))); r('O', B(C([14, 8, 1], [70, 0], [116, 22], [110, 66], [66, 72], [30, 44]))); r('B', T('-40,-34 6,8 44,66', [17, 18, 13])) }, 3); r('O', E(104, -84, 20)); r('Y', E(26, -124, 18)); ink(O('-52,-44 -70,-70 -98,-78'), 5); ink(O('-44,-52 -50,-82 -70,-104'), 5) })
  bold(() => { const view = (x, y, flat, turn, q, a) => at('view', x, y, [1, flat], turn, () => blossom(0, 0, q, a)); view(52, 880, .7, 70, 92, -10); blossom(186, 1066, 106, 16); view(1378, 944, .74, 24, 96, 30); blossom(1218, 1128, 122, -20); view(456, 1366, .78, -14, 86, 12) }, 3)
}),
scene('valentine', 'Love Letters', () => {
  bg('B'); r('B', Q(-10, 0, 1520, 1510)); at('planks', 0, 0, 1, 0, () => pen(6, () => { r('B', Q(-10, -10, 1520, 530)); r('O', Q(-10, 520, 1520, 660)); r('B', Q(-10, 1180, 1520, 340)) }))
  for (const t of ['60,70 220,58 400,74', '620,60 800,46 980,62', '1120,76 1260,66 1420,78', '1080,170 1200,160 1330,172', '1150,280 1290,268 1420,282', '1080,400 1180,392 1290,402', '50,330 100,322 170,332', '40,620 80,628 130,622', '40,820 90,812 140,822', '700,1110 820,1100 940,1112', '760,1240 850,1232 950,1240', '560,1470 680,1460 800,1472', '1390,1100 1430,1092 1470,1100', '1400,1230 1440,1222 1480,1230']) ink(O(t), 4); ink(O('60,196 110,160 170,166 196,194 160,222 100,224 72,208'), 4); dot(128, 193, 20, 9)
  // a doily under the old letters
  bold(() => r('S', B(Array.from({ length: 40 }, (_, i) => Object.assign(pol(336, 1172, i % 2 ? 304 : 280, i * 9), { corner: !(i % 2) })))), 2); ink(E(336, 1172, 246), 4); each(20, i => dot(...pol(336, 1172, 268, i * 18 + 9), 6))
  // the letter comes out of its envelope
  at('post', 640, 590, .94, -7, () => {
    bold(() => r('P', P('-470,-40 470,-40 0,-440')), 5); at('lining', 0, 0, 1, 0, () => r('K', P('-470,-40 470,-40 0,290'))); bold(() => { r('S', P('-370,-470 262,-470 370,-362 370,330 -370,330')); r('Y', B('262,-470! 282,-420 270,-358! 316,-374 370,-362!')) }, 5)
    // handwriting: calm waves, word by word
    const word = (x, y, n) => ink(O(Array.from({ length: n * 2 + 1 }, (_, i) => [x + i * 15, y + (i % 2 ? -9 : 7)])), 4)
    at('dear', -310, -372, 1.7, 0, () => { ink(O('12,-36 8,-18 10,-4'), 6); ink(O('-6,-42 22,-48 42,-28 34,-6 12,2'), 6); ink(O('50,-6 70,-14 70,-25 57,-23 55,-7 66,0 80,-7'), 6); ink(O(C([108, -20], [92, -22], [85, -8], [95, 0], [107, -10], [109, -21, 1], [108, -5], [117, 0])), 6); ink(O('125,2 125,-20'), 6); ink(O('125,-12 132,-20 142,-20'), 6) }); word(-300, -282, 6); word(-90, -282, 9); word(210, -282, 3); word(-300, -218, 9); word(0, -218, 7); word(-300, -154, 4)
    heart(20, -74, 66, 'R', 4); at('motif', 20, -74, 1, 0, () => { for (const f of [-1, 1]) { ink(O([[f * 78, 14], [f * 130, -14], [f * 196, -6]]), 5); for (const [x, y, a] of [[104, -2, -56], [118, -8, 48], [150, -13, -50], [164, -12, 44]]) r('G', PET(f * x, y, f > 0 ? a : 180 - a, 0, 60, 36, .5), 5); r('P', B(`${f * 232},-24! ${f * 232 + 8},-38 ${f * 232 + 24},-39 ${f * 232 + 33},-27 ${f * 232 + 30},-11 ${f * 232 + 16},7 ${f * 232},21! ${f * 232 - 16},7 ${f * 232 - 30},-11 ${f * 232 - 33},-27 ${f * 232 - 24},-39 ${f * 232 - 8},-38`)) } })
    bold(() => { r('P', P('-470,-40 -20,250 -470,470')); r('P', P('470,-40 20,250 470,470')); r('R', B('-470,470! -50,196 0,176 50,196 470,470!')) }, 5)
    // the paper of the envelope: a line along its edges, and sprigs with hearts
    for (const f of [-1, 1]) ink(P([[f * 444, 14], [f * 170, 206], [f * 444, 418]]), 4); ink(L('-400,446 400,446'), 4)
    for (const f of [-1, 1]) { at('spray', 0, 0, [f, 1], 0, () => { ink(O('390,300 366,240 390,180 374,130'), 5); for (const [x, y, a] of [[368, 236, 190], [374, 256, -20], [384, 190, 200], [388, 176, -40]]) r('G', PET(x, y, a, 0, 58, 34, .5), 5); heart(368, 118, 36, 'P', f * 8) }) }
    ink(O('112,410 170,378 240,392 336,420'), 5); ink(O('14,406 -24,392 -80,402 -136,430'), 5); for (const [x, y, a] of [[158, 382, -65], [180, 380, 62], [244, 392, -55], [262, 398, 40], [-20, 392, -120], [-50, 396, 130], [-84, 403, -135]]) r('G', PET(x, y, a, 0, 58, 38, .5), 5)
    heart(62, 382, 44, 'P') })
  bold(() => at('seal', 668, 794, .82, -6, () => r('R', B('0,-36! 36,-84 78,-88 100,-52 88,-6 46,46 0,88! -46,46 -88,-6 -100,-52 -78,-88 -36,-84'))), 4); ink(O('614,790 612,766 626,750'), 5)
  // older letters, tied with a ribbon
  at('bundle', 330, 1190, .82, 9, () => { bold(() => { at('under', 0, -40, 1, -21, () => r('Y', RR(-256, -150, 512, 300, 8))); r('K', RR(-270, -212, 540, 330, 8)) }, 5); ink(L('-270,-212 0,-20 270,-212'), 6); ink(L('-270,118 -60,-60'), 5); ink(L('270,118 60,-60'), 5)
    r('R', P('-36,-212 36,-212 36,118 -36,118')); r('R', P('-270,-60 270,-60 270,0 -270,0')); bold(() => { pair('R', B('0,-44! 60,-120 150,-140 190,-90 170,-20 110,10 40,0 0,-16!')); r('R', B('-10,-20! -70,60 -130,140! -84,136! -66,170! -10,70 16,-14!')); r('R', B('10,-20! 60,50 110,150! 64,144! 40,176! 0,80 -16,-14!')); r('P', B('-34,-60 0,-66 34,-60 38,-28 30,0 0,4 -30,0 -38,-28')) }, 4); at('loop', 0, 0, 1, 0, () => pair('P', B('54,-38! 100,-90 146,-94 146,-52 104,-24'))) })
  // the pen
  at('pen', 800, 1366, 1.06, -12, () => { bold(() => { r('U', B('-250,-32! -276,-26 -286,0 -276,26 -250,32! 60,37! 60,-37!')); r('U', B('90,-34! 196,-25! 196,25! 90,34!')); r('Y', RR(48, -43, 52, 86, 12)); r('Y', B('186,-26! 236,-36 336,0! 236,36 186,26!')) }, 5); ink(L('250,0 324,0'), 5); dot(246, 0, 8); ink(L('-196,-16 30,-19'), 5); ink(L('-216,-32 -216,32'), 5); ink(L('-236,-32 -236,32'), 5); ink(O('140,-28 146,0 140,28'), 5) })
  // a rose: the stem grows out of the middle of the calyx
  at('rose', 1296, 690, .89, 8, () => {
    bold(() => { r('G', T('0,130 26,330 20,560 -50,960', [16, 16, 16, 17])); r('G', B('34,300! 48,284 72,280! 62,302 38,330!')); r('G', B('8,560! -16,546 -28,520! 2,520 24,534!')); elmS(28, 420, 170, 28, 'G', 104); elmS(26, 380, 140, 150, 'G', 90); elmS(20, 630, 150, 32, 'G', 92) }, 3)
    bold(() => { for (const a of [22, 58, 122, 158]) r('G', PET(0, 116, a, 0, 128, 50, .4)) }, 4)
    // the petals lie round each other, from the outer ones to the bud
    bold(() => {
      r('P', B('-96,-120! -70,-190 -10,-214 60,-202 112,-160 118,-90! 60,-60 -60,-60'))
      r('R', B('-80,-130! -140,-150 -192,-104 -190,-24 -150,60 -90,116 0,140! 0,40')); r('R', B('84,-140! 146,-150 192,-96 186,-14 148,66 84,118 0,140! 0,40'))
      r('P', B('-104,-104! -112,-10 -86,70 -40,110 0,120 46,110 88,70 112,-10 104,-104! 60,-160 0,-176 -60,-160'))
      r('R', B('-104,-104! -90,-152 -40,-178 20,-176 74,-152 82,-104 50,-62 0,-50 -50,-58')); r('P', B('-70,-108! -48,-148 0,-160 46,-142 54,-104 28,-76 -10,-72 -46,-82'))
      r('R', B('-104,-104! -84,-58 -34,-40 30,-52 70,-78! 88,-20 70,60 30,110 0,140! -70,116 -112,50 -122,-30'))
      r('P', B('112,-116! 96,-62 44,-26 -10,-6! -30,50 -20,110 0,140! 70,118 118,50 130,-40'))
    }, 4)
    ink(O('-38,-100 -22,-130 8,-136 32,-114 20,-94 -6,-94 -12,-112 6,-116'), 5); ink(O('-166,-110 -168,-60 -150,0'), 5); ink(O('166,-104 166,-50 146,10'), 5); ink(O('-92,-30 -84,30 -56,74'), 5); ink(O('104,-50 98,16 72,70'), 5); ink(O('20,14 14,60 20,96'), 5) })
  // petals that have dropped, some over others
  const petal = (x, y, k, a, c, c2) => at('petal', x, y, k, a, () => { bold(() => r(c, B('0,74! -56,46 -84,-10 -68,-62 -22,-76 0,-62! 26,-78 70,-60 84,-8 56,46')), 2); if (c2) r(c2, B('-68,-62! -22,-76 0,-62! 26,-78 70,-60! 40,-34 0,-26 -40,-36')); ink(O('0,56 -4,20 2,-8'), 4); ink(O('-14,46 -34,20 -40,-8'), 4); ink(O('16,46 36,20 40,-6'), 4) })
  petal(1000, 1440, .6, -64, 'P'); petal(1070, 1434, .66, 24, 'R', 'P'); petal(1418, 1336, .74, 150, 'P'); petal(1356, 1402, .86, -20, 'R', 'P'); petal(1016, 1200, .62, 70, 'R')
}),
scene('fireworks', 'River Fireworks', () => {
  bg('U'); for (const [x, y, q] of [[70, 90, 38], [960, 66, 34], [1010, 560, 34], [1130, 656, 32]]) star(x, y, q, 'Y', 4, .48)
  // behind: a willow whose many trails rise from one centre and fall
  at('willow', 1262, 290, 1.08, 0, () => pen(5, () => {
    const trail = (a, R, G, c, to = .95) => { const q = a * Math.PI / 180; trailB(c, u => { const s = 1 - (1 - u) ** 2; return [Math.cos(q) * R * s, -Math.sin(q) * R * s + G * u * u] }, .1, Math.min(to, .95), 21, to < .9 ? [.24, .5, .76, .96, .84] : [.24, .55, .85, 1, 1, .8, .45], to >= .9) }
    for (const f of [0, 1]) for (const [i, [a, R, G, c, to]] of [[79, 270, 20, 'P', .62], [56, 320, 90, 'Y', .6], [35, 288, 190, 'P', 1], [14, 288, 250, 'Y'], [-14, 272, 220, 'P'], [-44, 226, 130, 'Y']].entries()) trail(f ? 180 - a : a, R * (f ? [.8, .96, .94, 1.04, .86, 1.06] : [1, .84, 1.02, 1, 1.06, .94])[i], G * (f ? [1, 1, 1.1, 1.32, 1.1, 1.5] : [1, 1, 1, 1.12, 1.44, 1.2])[i], c, to); trail(-74, 200, 100, 'P'); trail(-106, 190, 120, 'P')
    r('R', STAR(0, 0, 62, 10, .66)) }))
  // in front the great one: trails of fire fly out from its heart, thin at first, broad at the head, and sink a little;
  // before each head flies its spark, a star or a drop
  at('burst', 540, 372, 1, 0, () => { const fly = (a, R) => u => { const q = a * Math.PI / 180; return [Math.cos(q) * R * u, Math.sin(q) * R * u + 30 * u * u] }, n = 20, R = 350
    const tail = (a, u0, u1, c, w) => trailB(c, fly(a, R), u0, u1, w)
    bold(() => each(n, i => { const long = i % 2 === 0; tail(i * 360 / n - 90, long ? .2 : .38, long ? .76 : .64, long ? 'R' : 'O', long ? 26 : 21) }), 2)
    each(n, i => { const long = i % 2 === 0, [x, y] = fly(i * 360 / n - 90, R)(long ? 1 : .84); if (long) bold(() => star(x, y, 42, 'Y', 4, .44), 2); else r('P', E(x, y, 20)) })
    bold(() => r('Y', STAR(0, 2, 58, 10, .62)), 2) })
  // hills on the far bank and the bridge that hangs across the river
  pen(5, () => { land('G', '-10,1000 200,950 420,985 640,940 900,985 1180,930 1510,985', 1090) }); r('K', Q(-10, 1070, 1520, 460))
  pen(6, () => { const deck = 946, tow = [200, 1300]
    const cable = (x0, y0, x1, y1, s, n) => { const f = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * s * t * (1 - t)]; ink(O(Array.from({ length: 11 }, (_, i) => f(i / 10))), 8); each(n, i => { const [x, y] = f((i + 1) / (n + 1)); if (deck - y > 70) { ink(L([[x, y], [x, deck - 34]]), 5); dot(x, deck - 34, 9) } }) }
    for (const x of tow) bold(() => { r('M', P([[x - 46, 1110], [x - 34, 700], [x + 34, 700], [x + 46, 1110]])); r('R', P([[x - 46, 702], [x, 640], [x + 46, 702]])); r('U', ARCH(x - 18, 750, 36, 90)); r('M', B(C([x - 74, 1090, 1], [x + 74, 1090, 1], [x + 84, 1140, 1], [x, 1152], [x - 84, 1140, 1]))) }, 3)
    cable(-10, 880, 166, 712, 16, 2); cable(234, 712, 1266, 712, 128, 15); cable(1334, 712, 1510, 880, 16, 2); bold(() => r('R', Q(-10, deck, 1520, 38)), 2) })
  // what the water gives back of the light, broken into pieces
  pen(5, () => { for (const [x, y, w, c, v] of [[70, 1180, 60, 'M', 1], [130, 1240, 92, 'Y', -1], [90, 1306, 64, 'P', 1], [1400, 1196, 76, 'P', 1], [1360, 1256, 104, 'Y', -1], [1420, 1318, 70, 'P', 1], [1060, 1120, 66, 'Y', -1]]) shardsB(c, x, y, w, 20, v) })
  // the paddle steamer goes to the left: a raking bow, two decks with rails, chimneys forward, the great wheel at the stern
  at('steamer', 730, 1340, .9, 0, () => {
    const wheel = () => at('wheel', 470, -84, 1, 0, () => { bold(() => { each(12, i => { const a = i * 30 + 15, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), q = (u, v) => [c * u - s * v, s * u + c * v]; r('O', P([q(126, -27), q(178, -27), q(178, 27), q(126, 27)])) }); r('R', E(0, 0, 142)) }, 4)
      r('O', E(0, 0, 106)); each(8, i => r(i % 2 ? 'S' : 'Y', SEC(0, 0, 34, 106, i * 45, i * 45 + 45))); r('R', E(0, 0, 34)) })
    // chimneys with crowns, a bar between them
    ink(L('-262,-440 -160,-440'), 6); for (const x of [-262, -160]) bold(() => { r('O', P([[x - 23, -300], [x - 23, -508], [x + 23, -508], [x + 23, -300]])); r('R', P([[x - 34, -500], [x - 40, -544], [x - 17, -528], [x, -548], [x + 17, -528], [x + 40, -544], [x + 34, -500]])) }, 3)
    // the pilot house
    bold(() => { r('S', P('-70,-320 -70,-452 110,-452 110,-320')); r('R', B('-104,-446! -60,-486 20,-506 100,-486 144,-446!')) }, 4); r('Y', Q(-28, -432, 96, 58)); ink(L('20,-432 20,-374'), 5)
    // upper deck, lower deck
    bold(() => { r('S', P('-250,-204 -250,-300 236,-300 236,-190')); r('P', P('-314,-292 -292,-338 280,-338 302,-292')) }, 4); each(5, i => r('Y', ARCH(-222 + i * 93, -276, 50, 54)))
    bold(() => { r('S', P('-330,-60 -330,-176 280,-176 280,-60')); r('O', P('-404,-166 -404,-210 296,-210 296,-166')) }, 4); each(6, i => r(i === 2 ? 'R' : 'Y', ARCH(-300 + i * 96, i === 2 ? -152 : -150, 54, i === 2 ? 80 : 56)))
    // the foredeck rail and the jack staff with its lamp
    ink(L('-388,-170 -388,-92'), 8); ink(O('-566,-176 -480,-150 -388,-136'), 6); for (const [x, y, z] of [[-566, -178, -134], [-508, -156, -112], [-448, -146, -100]]) ink(L([[x, y], [x, z]]), 6)
    wheel()
    const hull = B(C([-590, -138, 1], [-500, -106], [-390, -86], [-200, -74], [330, -74, 1], [330, 44, 1], [-420, 44, 1], [-480, 20], [-540, -50]))
    bold(() => r('O', hull), 5); within(hull, () => r('S', B('-620,-104! -500,-72 -390,-54 -200,-42 400,-42! 400,-8! -200,-8 -390,-18 -500,-34 -620,-60!'))); ink(hull, 6)
    // the beam that carries and turns the wheel
    bold(() => { r('O', B('286,-110! 380,-112 470,-112! 470,-56! 380,-58 286,-62! 268,-86')); r('Y', E(470, -84, 40)) }, 3); dot(470, -84, 9); dot(296, -86, 6)
    // the flag at the stern
    r('M', B('336,70! 344,22 372,0 402,26! 424,-4 458,-2 474,24! 500,-14 536,-10 550,22! 578,-20 620,-8 634,24! 660,14 684,34 690,70!')); ink(L('256,-338 256,-476'), 11); dot(256, -482, 11); bold(() => r('P', B('260,-466! 292,-482 322,-456 362,-468! 354,-412! 322,-400 292,-424 260,-410!')), 3) })
  land('U', '-10,1376 60,1370 160,1364 330,1378 520,1366 760,1380 1000,1366 1200,1378 1510,1366', 1510, 6)
  pen(5, () => { for (const [x, y, w, c, v] of [[600, 1412, 150, 'R', 1], [530, 1462, 100, 'O', -1], [820, 1456, 74, 'Y', 1], [1130, 1412, 112, 'Y', -1], [1190, 1464, 72, 'P', 1]]) shardsB(c, x, y, w, 20, v) }); ink(O('40,1430 140,1418 240,1430 330,1424'), 5); ink(O('120,1476 200,1466 280,1476'), 5); ink(O('1330,1430 1410,1420 1490,1430'), 5)
}),
scene('lanternfestival', 'Floating Lanterns', () => {
  bg('U'); pen(5, () => { r('S', E(250, 330, 118)); ink(O('196,290 214,268 240,262'), 4); for (const [x, y, q] of [[90, 120, 38], [470, 110, 38], [100, 560, 38], [1420, 730, 38], [180, 660, 38]]) star(x, y, q, 'Y', 4, .48); cloud(178, 428, .76, 'L', 0) })
  // paper lanterns, seen from below: half width of the paper at a height, seams on a round body, rings that arch up
  const prof = [[-335, 0], [-318, 92], [-280, 156], [-215, 206], [-130, 234], [-40, 242], [70, 232], [180, 202], [300, 158]], wide = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const [a, b] = prof[i - 1], [c, e] = prof[i]; return b + (e - b) * (y - a) / (c - a) } return 158 }
  const body = B(C([-158, 300, 1], [-202, 180], [-232, 70], [-242, -40], [-234, -130], [-206, -215], [-156, -280], [-92, -318], [0, -335], [92, -318], [156, -280], [206, -215], [234, -130], [242, -40], [232, 70], [202, 180], [158, 300, 1]))
  const up = (y, f = .13) => { const w = wide(y); return Array.from({ length: 13 }, (_, i) => { const t = -90 + i * 15, a = t * Math.PI / 180; return [w * 1.07 * Math.sin(a), y - w * f * Math.cos(a)] }) }
  const lamp = (x, y, k, a, cs, deco) => at('lamp', x, y, k, a, () => { const big = k > .5, line = big ? 6 : 5; bold(() => r(cs[0], body), big ? 6 : 2)
    within(body, () => { const S1 = big ? [-90, -52, -18, 18, 52, 90] : [-90, -90, -26, 26, 90, 90]; each(5, i => { const [p, q] = [S1[i], S1[i + 1]].map(t => Math.sin(t * Math.PI / 180)), ys = [-290, -230, -150, -60, 40, 150, 310], g = t => ys.map(v => [wide(v) * t * 1.02, v - wide(v) * .13 * Math.sqrt(Math.max(0, 1 - t * t))]); r(cs[i % 2], [...O(g(p)), ['L', ...g(q).at(-1)], ...O(g(q).reverse()).slice(1), ['Z']], line) })
      r(cs[2], [...O(up(big ? -262 : -200)), ['L', 260, -400], ['L', -260, -400], ['Z']], line); if (deco) deco(line) })
    ink(body, line + 1)
    if (!big) { at('foot', 0, 0, 1, 0, () => { bold(() => r('B', E(0, 300, 164, 78)), 2) }); return }
    // the open foot: a wire cross with the burner on it, the flame stands inside and its tip goes up behind the rim
    const mouth = E(0, 303, 130, 52); r('B', E(0, 298, 170, 78), line + 3); r('Y', mouth, line); within(mouth, () => { for (const s of [-1, 1]) ink(L([[s * 140, 312], [s * 24, 322]]), 6); r('R', B('0,262! 17,284 22,300 12,312 -12,312 -22,300 -17,284'), 5); at('burner', 0, 0, 1, 0, () => r('E', P('-30,310 30,310 22,338 -22,338'), 5)) }); ink(mouth, line) })
  const girdle = (c, y0, y1) => l => r(c, [...O(up(y0)), ['L', ...up(y1).at(-1)], ...O(up(y1).reverse()).slice(1), ['Z']], l)
  lamp(640, 520, .22, -8, ['O', 'Y', 'R']); lamp(1390, 560, .26, 8, ['P', 'S', 'O'], girdle('R', -20, 60)); lamp(620, 210, .3, -6, ['R', 'O', 'Y'], girdle('Y', -20, 50)); lamp(420, 612, .46, -7, ['P', 'S', 'R'], l => { girdle('Y', -60, 80)(l); at('stars', 0, 0, 1, 0, () => each(3, i => r('R', STAR([-138, 0, 138][i], [4, -14, 4][i], 58, 5, .62), 5))) })
  lamp(1010, 456, 1.12, 5, ['O', 'Y', 'R'], l => { girdle('R', -170, -120)(l); girdle('S', -120, 70)(l); girdle('R', 70, 120)(l)
    for (const [x, y, q, s] of [[0, -42, 66, 1], [-144, -20, 62, .74], [144, -20, 62, .74]]) at('bloom', x, y, [s, 1], 0, () => { each(5, i => r(i % 2 ? 'P' : 'R', PET(0, 0, i * 72 - 90, q * .2, q, q * .86, .62), 5)); r('Y', E(0, 0, q * (s === 1 ? .3 : .36)), 5) })
    for (const x of [-72, 72]) { r('G', PET(x, -30, 90, 0, 62, 34, .5), 5); r('G', PET(x, -36, -90, 0, 62, 34, .5), 5) } })
  // the town: old houses on both banks, a bridge between them, a church behind
  pen(5, () => { land('L', '-10,1040 260,960 560,1010 800,960 1100,1000 1510,930', 1240)
    r('S', Q(642, 930, 74, 220)); r('E', P('628,934 679,790 730,934')); r('Y', ARCH(664, 962, 30, 54)); ink(L('679,790 679,758'), 6)
    oldhouse(560, 1150, 100, 110, { c: 'O', roof: 'E', kind: 1, rows: 1, door: 0 }); oldhouse(800, 1150, 110, 100, { c: 'P', roof: 'R', rows: 1, door: 0 }); oldhouse(900, 1150, 96, 130, { c: 'S', kind: 2, rows: 1, door: 0 }) })
  r('K', Q(-10, 1140, 1520, 380))
  at('bank', 0, 0, 1, 0, () => pen(5, () => r('G', B(C([490, 1136, 1], [620, 1141], [750, 1137], [880, 1141], [1010, 1136, 1], [1010, 1204, 1], [955, 1204, 1], [930, 1168, 1], [750, 1162], [570, 1168, 1], [545, 1204, 1], [490, 1204, 1])))))
  // the near houses, every one with its own roof, windows and door
  pen(5, () => {
    // a tiled roof: here and there the round end of a tile, so the roof stays one area
    const roofed = (c, t, q, d) => { const s = P(t), x = t.map(p => p[0]), y = t.map(p => p[1]), [a, b, e, f] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; r(c, s); short(s, () => { for (let j = 0; e + d * (j + .8) < f; j++) for (let u = a + (j % 2) * q * .8 + q * .3; u < b; u += q * 1.6) ink(O([[u, e + d * (j + .5)], [u + q * .3, e + d * (j + .5) + 12], [u + q * .6, e + d * (j + .5)]]), 4) }, 10) }
    const door = (x, y, w, h, c = 'B') => { r(c, ARCH(x - w / 2, y - h, w, h)); dot(x + w * .26, y - h * .42, 4) }
    // far left: timber framing under a steep gable
    at('house', 114, 1222, 1, 0, () => { r('O', P('-140,0 -140,-300 -8,-428 92,-300 92,0')); r('R', P('-150,-288 -8,-466 112,-300 80,-288 -8,-410 -110,-288'), 6); ink(L('-140,-290 92,-290'), 5); ink(L('-140,-150 92,-150'), 5); winC('Y', -36, -368, 56, 58, 1); for (const x of [-86, 16]) winC('Y', x, -262, 56, 82, 0); ink(L('-22,-290 -22,-150'), 5); ink(L('8,-290 8,-150'), 5); door(-8, 0, 62, 104); for (const x of [-92, 40]) winC('Y', x, -106, 42, 58, 0) })
    // a bell gable with arched windows
    at('house', 292, 1206, 1, 0, () => { r('P', B(C([-86, 0, 1], [-86, -256, 1], [-66, -268], [-52, -300], [-36, -334, 1], [-36, -352, 1], [0, -376], [36, -352, 1], [36, -334, 1], [52, -300], [66, -268], [86, -256, 1], [86, 0, 1]))); r('Y', E(0, -308, 20)); ink(L('-86,-252 86,-252'), 5); for (const x of [-62, 12]) winC('Y', x, -224, 50, 78, 1); ink(L('-86,-118 86,-118'), 5); r('B', Q(-66, -98, 74, 62)); r('R', B('-78,-118! 20,-118! 28,-90! 8,-82 -12,-90! -30,-82 -50,-90! -68,-82 -86,-90!')); door(48, 0, 46, 92, 'G') })
    // a low house with a tiled hip
    at('house', 450, 1190, 1, 0, () => { r('S', Q(-74, -200, 148, 200)); roofed('R', [[-84, -196], [-46, -296], [46, -296], [84, -196]], 40, 28); for (const x of [-52, 14]) winC('Y', x, -168, 40, 62, 3); ink(L('-74,-78 74,-78'), 5); door(0, 0, 44, 66, 'B') })
    at('house', 1062, 1190, 1, 0, () => { r('O', P('-76,0 -76,-196 0,-290 76,-196 76,0')); r('E', P('-94,-184 0,-306 94,-184 60,-184 0,-258 -60,-184'), 6); r('Y', E(0, -216, 19)); for (const x of [-54, 12]) winC('Y', x, -170, 42, 62, 0); ink(L('-76,-86 76,-86'), 5); door(-34, 0, 44, 70, 'G'); winC('Y', 14, -66, 42, 42, 0) })
    // the step gable
    at('house', 1220, 1206, 1, 0, () => { r('S', P('-84,0 -84,-250 -62,-250 -62,-284 -40,-284 -40,-318 -20,-318 -20,-350 20,-350 20,-318 40,-318 40,-284 62,-284 62,-250 84,-250 84,0')); r('Y', ARCH(-20, -304, 40, 54)); ink(L('-84,-238 84,-238'), 5); winC('Y', -24, -212, 48, 72, 2); ink(L('-84,-112 84,-112'), 5); door(-36, 0, 50, 88, 'B'); winC('Y', 14, -86, 46, 52, 3) })
    at('house', 1400, 1222, 1, 0, () => { r('P', Q(-96, -230, 220, 230)); roofed('R', [[-110, -226], [-62, -350], [120, -350], [120, -226]], 44, 30); r('P', P('-30,-226 -30,-296 10,-338 50,-296 50,-226')); r('Y', Q(-14, -284, 48, 50)); ink(L('-42,-288 10,-344 62,-288'), 7); for (const x of [-70, 30]) winC('Y', x, -198, 50, 72, 3); ink(L('-96,-94 110,-94'), 5); door(4, 0, 50, 80, 'G'); for (const x of [-80, 46]) winC('Y', x, -70, 40, 42, 0) })
  })
  bold(() => r('S', [['M', 520, 1200], ['C', 640, 1082, 860, 1082, 980, 1200], ['L', 980, 1240], ['L', 930, 1240], ['C', 900, 1160, 780, 1160, 770, 1240], ['L', 730, 1240], ['C', 720, 1160, 600, 1160, 570, 1240], ['L', 520, 1240], ['Z']]), 3); ink([['M', 556, 1206], ['C', 660, 1124, 840, 1124, 944, 1206]], 5)
  pen(6, () => { r('E', P('-10,1212 524,1185 540,1236 -10,1290')); r('E', P('1510,1212 976,1185 960,1236 1510,1290')) }); for (const [x, y] of [[60, 1244], [180, 1236], [320, 1226], [440, 1214], [1050, 1214], [1180, 1226], [1330, 1238], [1450, 1246]]) ink(L([[x, y - 12], [x, y + 20]]), 4)
  // light on the water: the light of every lantern lies broken below it
  const gleam = (c, x, y, w, v) => at('gleam', x, y, [v % 2 ? -1 : 1, 1], 0, () => { const e = [.9, .72, 1, .8, .66][v], g = [.5, .8, .62, .9, .7][v]
    pen(5, () => r(c, B(C([-w, 8, 1], [-w * .5, -8], [w * .1, 1], [w * e, -7, 1], [w * .56, 10], [w * g, 27, 1], [w * .1, 31], [-w * .36, 24], [-w * .78, 33, 1], [-w * .6, 18]))))
    if (v && v < 4) ink(O([[w * 1.1, 14], [w * 1.25, 8], [w * 1.42, 15]]), 5)
    ink(O([[-w * .5, 50], [-w * .2, 44], [w * .14, 51], [w * .52 * e, 45]]), 5); ink(O([[-w * .1, 68], [w * .1, 62], [w * .4, 68]]), 5) })
  const raft = (x, y, k, a, c, round = 0, laps = 3) => at('raft', x, y, k, a, () => { bold(() => { r('B', B('-120,0! 120,0! 96,40 60,50 -60,50 -96,40')); if (round) { r(c, B('-46,0! -88,-44 -90,-104 -46,-156! 46,-156! 90,-104 88,-44 46,0!')); r('Y', P('-54,-152 -46,-188 46,-188 54,-152')) } else { r(c, P('-74,2 -74,-140 74,-140 74,2')); r('S', P('-90,-138 -58,-184 58,-184 90,-138')) } }, 2); at('panel', 0, 0, 1, 0, () => r({ P: 'S', O: 'R', R: 'O', S: 'P' }[c], round ? B('-26,-154! -42,-104 -41,-48 -22,-1! 22,-1! 41,-48 42,-104 26,-154!') : Q(-36, -138, 72, 138), 5)); r('Y', B('0,-90! 18,-58 23,-38 13,-21 0,-17 -13,-21 -23,-38 -18,-58'), 5); if (laps & 1) ink(O('-186,34 -168,42 -152,34 -136,42'), 5); if (laps & 2) ink(O('186,34 168,42 152,34 136,42'), 5) })
  gleam('Y', 140, 1422, 78, 0); gleam('Y', 384, 1410, 112, 1); gleam('O', 790, 1426, 78, 2); gleam('Y', 1130, 1418, 118, 3); gleam('O', 1390, 1390, 72, 4)
  for (const [x, y, w] of [[250, 1330, 30], [580, 1330, 44], [960, 1300, 40], [1262, 1322, 26], [610, 1440, 30], [940, 1390, 26]]) ink(O([[x - w, y + 3], [x - w * .3, y - 5], [x + w * .3, y + 4], [x + w, y - 3]]), 5)
  raft(384, 1348, .96, -3, 'P', 1); raft(1130, 1356, 1.0, 3, 'O'); raft(790, 1380, .7, 2, 'R', 1); raft(140, 1370, .8, 3, 'R', 0, 2); raft(1390, 1346, .74, -3, 'S', 1, 1)
}),
scene('harvest', 'Horn of Plenty', () => {
  // the fields behind, and the table
  bg('K'); pen(4, () => { land('M', '-10,470 260,400 560,450 900,380 1200,450 1510,390'); land('G', '-10,640 300,560 700,620 1100,540 1510,610'); cloud(850, 120, .62, 'S') })
  pen(5, () => { r('B', Q(-10, 860, 1520, 660)) }); ink(L('-10,900 1510,900'), 4); for (const [a, b] of [[250, -120], [620, 480], [990, 1100], [1340, 1700]]) ink(L([[a, 900], [b, 1510]]), 4)
  // wheat stands behind the horn, its stalks go down out of sight behind the rim
  wheatA('620,560 540,340 506,230 520,124', 4, 74); wheatA('600,580 440,390 336,260 306,130', 5, 80); wheatA('560,640 370,490 236,388 134,300', 5, 80)
  // the horn: coils of straw rope that run round the body, seen from the mouth
  const t = '640,590 850,604 1050,590 1230,506 1322,360 1270,222 1140,204', w = [330, 300, 236, 160, 100, 62, 30], hw = u => along(w.map((z, i) => [i * 100, z]), u).p[1]
  const arc = u => { const { p, t: s } = along(t, u), q = hw(u), e = .84 - .5 * Math.min(1, u * 1.5); return Array.from({ length: 13 }, (_, i) => { const g = (-90 + i * 15) * Math.PI / 180, v = Math.sin(g), b = Math.cos(g) * q * e; return [p[0] - s[1] * q * v + s[0] * b, p[1] + s[0] * q * v + s[1] * b] }) }
  const side = (u, k) => { const { p, t: s } = along(t, u), q = hw(u) * 1.035 * k; return [p[0] - s[1] * q, p[1] + s[0] * q] }
  const us = [0, .1, .195, .285, .37, .45, .525, .6, .67, .74, .81, .875, .94]
  bold(() => { r('B', T(t, w, .93, 1)); for (let i = us.length - 2; i >= 0; i--) { const [a, b] = [us[i], us[i + 1]], m = (a + b) / 2; r(i % 2 ? 'O' : 'S', B([...endsA(arc(b)), side(m, 1), ...endsA(arc(a).reverse()), side(m, -1)])) } }, 6)
  each(us.length - 2, i => { const A = arc(us[i] + .012), Z = arc(us[i + 1] - .012), n = i < 5 ? 1 : i < 8 ? 2 : 3; for (let k = 3; k < 10; k += n) ink(L([[A[k][0] * .75 + Z[k][0] * .25, A[k][1] * .75 + Z[k][1] * .25], [A[k + 1][0] * .25 + Z[k + 1][0] * .75, A[k + 1][1] * .25 + Z[k + 1][1] * .75]]), 4) })
  // the mouth: a rope of straw round a deep hollow
  const X = 640, Y = 590, hollow = E(X - 8, Y, 226, 272), el = (rx, ry, g) => [X - 8 * (rx < 250 ? 1 : 0) + rx * Math.cos(g), Y + ry * Math.sin(g)], N = 26
  bold(() => r('S', E(X, Y, 305, 357)), 6)
  each(N, i => { const g = i * 2 * Math.PI / N, d = 2 * Math.PI / N, s = h => [el(228, 274, h), el(256, 304, h + .03), el(276, 326, h + .16), el(299, 351, h + .21)]; r(i % 2 ? 'Y' : 'S', B([...endsA(s(g)), el(311, 363, g + d * .5 + .21), ...endsA(s(g + d).reverse())])) })
  r('R', hollow, 8)
  within(hollow, () => { for (const [k, a, b] of [[.86, 206, 286], [.7, 214, 280]]) ink(O(Array.from({ length: 9 }, (_, i) => { const g = (a + (b - a) * i / 8) * Math.PI / 180; return [X + 6 + 226 * k * Math.cos(g), Y + 10 + 272 * k * Math.sin(g)] })), 4) })
  within(hollow, () => bold(() => { appleA(770, 470, 88, 'G', 14, 1, 'M'); pearA(516, 590, 100, 'Y', -16, 0); appleA(662, 566, 100, 'O', -8, 0); appleA(806, 640, 96, 'Y', 14, 0); appleA(610, 730, 92, 'G', -14, 0); appleA(730, 770, 92, 'O', 8, 0) }, 4)); ink(hollow, 8)
  // the heap: leaves under it, a corn cob in its husk, grapes, the big pumpkin, a gourd, apples and a pear
  bold(() => { maple(1010, 960, 130, 60, 'O'); maple(140, 1000, 116, -62, 'O') }, 2)
  // the gourd lies on its side, neck to the right
  const gourd = B(C([800, 1010], [850, 930], [950, 900], [1040, 930], [1120, 990], [1210, 980], [1280, 920], [1330, 890, 1], [1376, 940, 1], [1350, 1020], [1270, 1090], [1170, 1130], [1090, 1190], [980, 1230], [870, 1200], [808, 1120]))
  bold(() => { r('B', B('1326,900! 1360,862 1400,850! 1424,882! 1392,900 1370,936!')); r('Y', gourd) }, 5)
  within(gourd, () => { for (const t of ['790,1010 900,980 1040,1010 1150,1040 1280,980 1390,890', '790,1130 900,1100 1040,1110 1160,1090 1290,1020 1400,930']) r('G', T(t, [10, 26, 30, 18, 14, 8], 0, 1, false)) }); ink(gourd, 8)
  // grapes hang over the rim
  bold(() => { for (const [x, y, c] of [[560, 800, 'L'], [640, 776, 'L'], [720, 784, 'L'], [796, 812, 'L'], [600, 860, 'L'], [680, 850, 'L'], [760, 868, 'L'], [830, 890, 'L'], [646, 926, 'L'], [724, 936, 'L'], [800, 960, 'L'], [690, 1006, 'L'], [766, 1026, 'L'], [736, 1090, 'L']]) { r(c, E(x, y, 47)); ink(O([[x - 24, y - 6], [x - 18, y - 20], [x - 5, y - 28]]), 4) } }, 4)
  // the pumpkin, seen a little from above: its ribs meet at the stem
  at('pumpkin', 400, 1090, 1, -6, () => { bold(() => { for (const [a, b, c] of [[-1, 1, 'O'], [1, 1, 'O']]) { r('O', B(C([a * 20, -150, 1], [a * 120, -196], [a * 236, -160], [a * 290, -40], [a * 270, 90], [a * 180, 176], [a * 100, 190, 1]))); r('Y', B(C([a * 14, -150, 1], [a * 76, -190], [a * 160, -160], [a * 204, -40], [a * 190, 100], [a * 126, 190], [a * 40, 206, 1]))) } r('O', B(C([-12, -146, 1], [-60, -160], [-104, -50], [-104, 90], [-62, 200], [0, 214], [62, 200], [104, 90], [104, -50], [60, -160], [12, -146, 1]))) }, 5)
    bold(() => r('G', B(C([-60, -130, 1], [-30, -156], [-34, -220], [-76, -272, 1], [-24, -296, 1], [18, -230], [26, -160], [62, -134, 1], [22, -140], [0, -122], [-24, -140]))), 3); ink(O('-6,-150 -4,-210 -34,-266'), 5); ink(O('-244,20 -240,-40 -214,-92'), 5); ink(O('-62,40 -66,-30 -48,-90'), 5) })
  // the corn in front of it
  at('corn', 760, 1330, 1, 9, () => { const c = B(C([-160, -40], [-60, -72], [120, -66], [260, -38], [330, 0], [260, 38], [120, 66], [-60, 72], [-160, 44]))
    bold(() => { r('G', B(C([-330, -20, 1], [-220, -100], [-80, -124], [60, -176, 1], [40, -110], [-20, -40, 1]))); r('Y', c) }, 4)
    short(c, () => { each(9, i => each(4, j => { const u = -96 + i * 44 + (j % 2) * 22, z = (-48 + j * 32) * (u > 90 ? 1 - (u - 90) / 330 : 1); ink(O([[u - 9, z - 11], [u + 8, z], [u - 9, z + 11]]), 5) })) }, 8); ink(c, 8)
    bold(() => { r('S', B('-430,-34! -400,-22 -330,-26! -330,26! -400,24 -434,30!')); r('M', B(C([-340, 0, 1], [-250, 84], [-100, 118], [50, 104], [200, 122, 1], [110, 62], [-20, 40], [-120, 0, 1]))); r('G', B(C([-340, 26, 1], [-350, -20, 1], [-240, -76], [-110, -84], [90, -96, 1], [0, -40], [-90, 6], [-210, 36]))) }, 4); ink(O('-316,2 -200,-22 -40,-56'), 4); ink(O('-236,60 -100,78 60,78'), 4) })
  bold(() => { appleA(1140, 1300, 128, 'R', -8, 1); pearA(1330, 1270, 118, 'Y', 16, 0) }, 5)
  acorn(344, 1428, 64, -56); bold(() => maple(140, 1380, 112, 24, 'R'), 2)
}),
scene('campfire', 'Autumn Campfire', () => {
  bg('U'); pen(5, () => { r('Y', E(1210, 210, 112)); r('S', E(1168, 174, 24)); r('S', E(1246, 254, 30)); r('S', E(1254, 168, 17)); for (const [x, y, q] of [[520, 120, 36], [1000, 120, 34], [330, 232, 52], [488, 300, 34], [900, 400, 28], [600, 400, 26], [110, 110, 40], [1420, 110, 32]]) star(x, y, q, 'Y', 4, .48); land('E', '-10,780 260,690 560,760 860,660 1160,750 1510,670') })
  pen(5, () => { conifer(500, 940, 520, 290, 4, 'M', 'G'); conifer(1140, 930, 440, 250, 4, 'M', 'G'); conifer(1380, 950, 620, 350, 5, 'G', 'M') }); land('S', '-10,930 400,900 900,920 1510,900')
  // the tent: two pairs of crossed poles carry the ridge, the cloth hangs from it; the near pair stands before us
  at('tent', -14, 176, .84, 0, () => {
    bold(() => { r('B', P('-60,452 -20,440 36,520 -10,540')); r('R', B(C([310, 470, 1], [160, 512], [-40, 520, 1], [-40, 1050, 1], [130, 1096, 1]))); r('O', P('310,470 130,1096 520,1076')) }, 5)
    ink(O('196,506 130,740 40,1068'), 5); ink(O('84,520 40,680 -20,880'), 5)
    // the dark within, a bedroll in it; the two flaps, drawn aside and tied to the poles with a cord
    r('B', P('314,540 150,1094 494,1078')); bold(() => { r('G', RR(262, 990, 116, 92, 44)) }, 2); ink(O('322,1036 312,1026 300,1036 308,1056 330,1058 342,1036 326,1012 296,1014'), 5)
    bold(() => { r('S', B(C([314, 500, 1], [306, 640], [284, 760], [238, 852, 1], [236, 940], [240, 1092, 1], [96, 1100, 1], [160, 880]))); r('S', B(C([314, 500, 1], [324, 640], [356, 756], [420, 842, 1], [404, 930], [402, 1080, 1], [546, 1076, 1], [470, 860]))) }, 2)
    ink(O('290,640 264,740 222,820'), 5); ink(O('340,640 374,738 430,814'), 5); ink(O('196,900 192,980 176,1086'), 5); ink(O('218,900 220,980 214,1080'), 5); ink(O('436,890 444,970 460,1072'), 5); ink(O('416,890 418,970 426,1070'), 5)
    bold(() => { r('Y', P('180,832 250,842 248,884 176,876')); r('Y', P('398,840 460,826 464,868 402,880')) }, 2)
    bold(() => { r('B', T('100,1110 344,372', [21, 20])); r('B', T('548,1090 284,372', [21, 20])) }, 4); bold(() => r('S', B(C([266, 440, 1], [314, 432], [362, 440, 1], [368, 506, 1], [314, 516], [260, 506, 1]))), 3); ink(O('264,474 314,482 364,474'), 4) })
  // the log to sit on, under a tartan rug
  at('log', 1348, 1036, .8, 0, () => { const body = B('-200,-152! 0,-160 240,-150! 268,-110 270,-50 240,-4! 0,4 -200,0!'); bold(() => { r('B', body); r('S', E(-200, -76, 52, 76)) }, 5); ink(O('-196,-70 -188,-84 -204,-96 -222,-76 -212,-46 -186,-50 -174,-80 -188,-112'), 5); for (const t of ['-130,-112 -90,-118 -60,-112', '-130,-40 -90,-34 -60,-40']) ink(O(t), 5)
    const rug = B('-40,-172! 20,-182 160,-168! 172,-110 168,-48! 80,-34 -46,-44! -52,-110'); bold(() => r('G', rug), 4); at('stripes', 0, 0, 1, 0, () => within(rug, () => { for (const x of [-4, 86]) r('Y', B(C([x, -200, 1], [x + 46, -200, 1], [x + 52, -90], [x + 44, 50, 1], [x - 2, 50, 1], [x + 6, -90])), 5) })); ink(rug, 7); each(7, i => { const u = i / 6, y = -42 + 9 * Math.sin(u * Math.PI); ink(L([[-34 + i * 32, y], [-36 + i * 32, y + 24]]), 6) }) })
  // grass at the foot of the log
  at('sward', 0, 0, 1, 0, () => pen(5, () => { for (const [x, y, k] of [[1200, 1056, 1]]) at('tuft', x, y, k, 0, () => r('G', B('-52,8! -56,-20 -66,-44! -34,-22 -24,-8! -20,-40 -6,-72! 6,-38 10,-8! 26,-30 54,-50! 44,-18 46,8!'))) }))
  // smoke winds up from the fire, sparks fly beside it
  at('smoke', 0, 0, 1, 0, () => { pen(5, () => r('S', B('744,600! 720,500 692,420 646,350 652,270 706,222 690,150 738,92 812,74 866,104 850,140 802,142 772,176 796,236 764,292 724,330 766,398 764,500 772,600!'))); ink(O('728,430 716,386 690,344'), 4); ink(O('704,290 738,252 746,214'), 4); ink(O('740,150 766,122 796,114'), 4) })
  at('sparks', 0, 0, 1, 0, () => { for (const [x, y, q] of [[600, 420, 22], [842, 470, 24], [900, 356, 20], [610, 560, 20], [894, 580, 21]]) r('O', P([[x, y - q * 1.3], [x + q, y], [x, y + q * 1.3], [x - q, y]]), 5) })
  // the fire, tall and wide: three skins of flame that lick upwards, crossed logs at its foot, a ring of stones
  at('fire', 762, 1270, 1, 0, () => {
    at('flames', 0, 0, [1, 1.1], 0, () => bold(() => { r('R', B(C([-206, 10, 1], [-262, -100], [-246, -220], [-206, -330], [-226, -450, 1], [-160, -384], [-122, -280, 1], [-134, -400], [-90, -520], [-34, -600], [-30, -720, 1], [48, -620], [92, -500], [96, -350, 1], [140, -410], [156, -480], [140, -560, 1], [218, -460], [240, -350], [240, -226, 1], [272, -236], [300, -270, 1], [304, -190], [282, -90], [212, 10, 1])))
      r('O', B(C([-150, 10, 1], [-196, -90], [-176, -180], [-160, -280, 1], [-112, -220], [-84, -150, 1], [-84, -280], [-44, -370], [-22, -490, 1], [38, -390], [64, -290], [60, -190, 1], [108, -250], [122, -340, 1], [178, -230], [196, -110], [154, 10, 1])))
      r('Y', B(C([-84, 10, 1], [-112, -50], [-96, -90], [-84, -136, 1], [-50, -104], [-30, -64, 1], [-20, -150], [6, -226, 1], [40, -150], [50, -66, 1], [74, -86], [92, -126, 1], [116, -50], [88, 10, 1]))) }, 5))
    bold(() => { r('B', T('-272,20 -40,-24 214,-74', [38, 39, 36])); r('B', T('-214,-74 40,-24 278,24', [36, 39, 38])); r('S', E(278, 24, 32, 39, 12)); r('S', E(-276, 20, 32, 39, -12)) }, 4); ink(ARC(279, 24, 13, 40, 270), 5); ink(ARC(-277, 20, 13, 40, 270), 5); for (const t of ['70,-30 120,-20 180,-6', '110,6 160,16 210,24', '-210,-2 -160,-12 -120,-20', '-150,-74 -110,-64 -80,-56']) ink(O(t), 5)
    at('ring', 0, 26, 1, 0, () => { bold(() => { for (const [x, y, w, h] of [[-330, 92, 130, 88], [-216, 126, 150, 92], [-66, 144, 176, 84], [102, 142, 158, 94], [236, 118, 136, 80], [336, 84, 112, 78]]) stone(x, y, w, h, 'E') }, 4); for (const t of ['-362,50 -340,36 -314,40', '-250,78 -224,64 -196,70', '-108,98 -72,86 -40,92', '68,92 100,78 130,86', '206,76 232,66 258,72']) ink(O(t), 5) }) })
  // marshmallows brown beside the flames, on a stick laid in the fork of a twig
  bold(() => r('B', T('1466,1440 1290,1258 1128,1090', [17, 16, 13])), 3)
  bold(() => r('B', union(T('1290,1480 1286,1400 1284,1336', [17, 16, 16]), T('1284,1346 1262,1306 1246,1260', [15, 13, 11]), T('1284,1346 1314,1306 1322,1256', [15, 13, 11]))), 4)
  bold(() => { for (const [x, y] of [[1188, 1152], [1129, 1093]]) at('mallow', x, y, 1.06, 45, () => { r('S', RR(-34, -40, 62, 80, 20)); ink(O('-16,-20 -2,-24 10,-20'), 4) }) }, 4)
  // two toadstools, a large one and a small one, with grass at their feet
  bold(() => { for (const [x, tx1, ty1, c] of [[26, 14, 1210, 'G'], [262, 292, 1250, 'G']]) bladeB(c, x, tx1, ty1, 34) }, 2)
  toadB(344, 1470, .8, 7); toadB(150, 1448, 1.24, -5); at('footgrass', 0, 0, 1, 0, () => { turf('G', 72, 232, 1482, 44, 40, 1560, 6); turf('G', 294, 404, 1482, 34, 36, 1560, 6) }); bold(() => { for (const [x, tx1, ty1, c] of [[54, 34, 1400, 'M'], [256, 236, 1436, 'G'], [292, 286, 1450, 'M'], [424, 456, 1420, 'G']]) bladeB(c, x, tx1, ty1, 30) }, 2)
  bold(() => maple(1082, 1440, 78, 24, 'O'), 2)
  bold(() => { for (const [x, tx1, ty1, c] of [[1240, 1216, 1420, 'G'], [1330, 1350, 1410, 'G'], [1290, 1296, 1434, 'M']]) bladeB(c, x, tx1, ty1, 28) }, 2)
  for (const t of ['560,1476 660,1486 780,1480']) ink(O(t), 5)
}),
scene('leafpile', 'Raking Leaves', () => {
  bg('K'); pen(5, () => { r('Y', E(1346, 330, 96)); land('L', '-10,700 300,640 700,690 1100,620 1510,680'); land('G', '-10,770 400,720 800,742 1510,716') })
  // the fence, a gate post, the far garden
  pen(5, () => { r('S', Q(-10, 848, 1520, 44)); gone(1); each(13, i => { if (i > 8) return gone(1); const x = 366 + i * 132, h = i % 3 === 1 ? 6 : 0; r('S', B(C([x, 990, 1], [x, 800 - h, 1], [x + 37, 756 - h], [x + 74, 800 - h, 1], [x + 74, 990, 1]))) }) }); land('M', '-10,980 400,955 900,970 1510,945')
  // the old maple: one bough goes out over the garden and parts into ever finer twigs
  { const trunk = B(C([60, -20, 1], [110, 240], [112, 520], [80, 800], [20, 1010], [-30, 1140, 1], [450, 1140, 1], [350, 1000], [306, 780], [298, 620], [306, 520], [336, 440], [400, 370, 1], [340, 300, 1], [340, 210], [370, 100], [410, -20, 1], [290, -20, 1], [262, 120], [250, 270, 1], [220, 130], [200, -20, 1]))
    bold(() => r('B', union(trunk, T('236,470 340,376 500,304 660,276 820,226 960,196 1080,206', [80, 66, 45, 34, 25, 16, 7]), T('560,296 624,240 660,190 680,140', [26, 20, 15, 10]), T('860,216 930,140 1010,96', [16, 12, 7]), T('740,262 800,300 822,366', [22, 15, 8]))), 5) }
  { const lf = [[64, 0], [110, 240], [112, 520], [80, 800], [16, 1010]], rt = [[262, 130], [262, 300], [300, 560], [304, 780], [360, 1010]], g = (f, u) => { const a = along(lf, u).p, b = along(rt, u).p; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }
    for (const [f, u, v, z] of [[.14, .06, .34, 1], [.15, .42, .74, -1], [.12, .8, .97, 1], [.32, .1, .3, -1], [.3, .36, .44, 1], [.29, .62, .92, 1], [.52, .02, .26, 1], [.5, .3, .42, -1], [.5, .6, .8, 1], [.46, .84, .98, -1], [.7, .2, .5, 1], [.72, .56, .86, -1], [.86, .34, .62, -1], [.87, .7, .96, 1]]) { const n = 5; ink(O(Array.from({ length: n }, (_, i) => { const p = g(f, u + (v - u) * i / (n - 1)); return [p[0] + z * (i % 2 ? 6 : -3), p[1]] })), 5) }
    ink(E(212, 552, 30, 44), 6); ink(E(212, 552, 12, 20), 5); ink(O('170,480 158,552 172,630'), 5); ink(O('254,480 264,552 252,626'), 5)
    for (const t of ['352,420 420,366 500,334', '430,310 540,270 610,214', '600,300 690,280 770,252']) ink(O(t), 5) }
  turf('G', -30, 1530, 1096, 46, 62)
  // the path in front; the heap lies over its edge
  land('M', '-10,1452 140,1448 310,1450 480,1452 720,1458 1100,1454 1510,1480')
  // clusters of leaves at the end of every twig, one over the other
  bold(() => { for (const [x, y, q, a, c, f = 1] of [[1150, 160, 84, 60, 'O'], [1128, 262, 92, 118, 'R'], [1060, 210, 80, 96, 'Y', .8], [1046, 66, 88, 30, 'Y'], [752, 66, 84, 40, 'O'], [612, 70, 84, -40, 'R'], [684, 84, 96, 184, 'Y'], [868, 398, 84, 136, 'Y'], [780, 430, 88, 200, 'O'], [118, 90, 124, 168, 'O']]) mapleC(x, y, q, a, c, c, f) }, 3)
  bold(() => { oak(1392, 586, 84, 62, 'O'); mapleC(960, 640, 92, 214, 'R', 'R', .8); mapleC(1262, 712, 88, -30, 'Y', 'Y', .8) }, 2)
  // the rake leans against the maple, its foot behind the heap
  at('rake', 672, 1252, 1, -15, () => { bold(() => r('O', T('0,-50 0,-430', [18, 17])), 4)
    // five springy tines, their ends bent over to the outside
    const back = [0, 4, 1, 3, 2]; at('tines', 0, 0, 1, 0, () => bold(() => { for (const i of back) { const a = -90 + (i - 2) * 16.4, f = i === 2 ? 1 : Math.sign(i - 2), q = (R, d) => pol(0, -430, R, a + d); r('Y', T([[(i - 2) * 11, -470], q(170, 0), q(284, 0), q(312, f * 1.8), q(320, f * 5.6)], [8, 14, 15, 14, 11])) } }, 2))
    bold(() => { r('R', [...O(Array.from({ length: 9 }, (_, i) => pol(0, -430, 196, -90 + (i - 4) * 9.4))), ['L', ...pol(0, -430, 162, -90 + 37.6)], ...O(Array.from({ length: 9 }, (_, i) => pol(0, -430, 162, -90 + (4 - i) * 9.4))).slice(1), ['Z']]); r('R', B('-25,-400! -26,-450 -46,-506! 46,-506! 26,-450 25,-400!')) }, 3) })
  // the heap: a row of leaves that look over its top, the heap itself in one brown, and whole leaves lying on it
  at('heap', 0, 0, 1, 0, () => bold(() => r('B', B(C([560, 1424, 1], [580, 1380], [640, 1340], [715, 1326], [800, 1340], [860, 1380], [880, 1424, 1], [715, 1436]))), 4))
  const lie = (name, list) => bold(() => { for (const [kind, x, y, q, a, c] of list) leafD(name, kind, x, y, q, a, c, 0) }, 3)
  // leaves of every size at all angles, the upper ones behind, the lowest lying over the edge of the path
  lie('pileback', [['oak', 712, 1340, 116, 4, 'R'], ['beech', 628, 1348, 112, -40, 'Y'], ['maple', 812, 1352, 112, 46, 'R'], ['maple', 572, 1412, 104, -76, 'R'], ['beech', 866, 1412, 112, 72, 'O']])
  lie('heapleaf', [['beech', 690, 1392, 112, -20, 'O'], ['beech', 776, 1400, 104, 20, 'Y']])
  lie('pile', [['maple', 634, 1452, 112, -50, 'B'], ['maple', 806, 1456, 110, 56, 'B'], ['beech', 590, 1446, 84, -96, 'Y'], ['oak', 850, 1446, 82, 98, 'Y'], ['beech', 660, 1470, 84, 84, 'O'], ['maple', 716, 1470, 118, 6, 'R']])
  // single leaves that blew away from the heap
  lie('strayleaf', [['beech', 470, 1262, 86, -64, 'O'], ['oak', 930, 1196, 62, 62, 'Y']])
  // a basket that is filling up
  at('basket', 1280, 1450, 1, 0, () => { bold(() => r('B', T('-146,-240 -150,-350 -100,-440 0,-476 100,-440 150,-350 146,-240', [18, 18, 18, 18, 18, 18, 18])), 5)
    bold(() => { maple(-90, -270, 92, -40, 'Y'); maple(80, -280, 94, 30, 'R'); oak(0, -300, 92, -6, 'O') }, 3); weave(0, 0, 160, 250, 130, 'S', 'B') })
  // boots by the heap
  const bootC = (x, y, k) => at('boot', x, y, k, 0, () => { bold(() => { r('B', B('-46,2! -46,35! 8,35! 14,28! 34,28! 40,35! 114,35! 118,2!')); r('R', B('-40,-146! 0,-136 42,-146! 40,-62 62,-44 98,-32 114,-8 114,10! -46,10! -44,-20 -36,-60')); r('Y', B('-44,-150! 0,-140 46,-150! 46,-116! 0,-106 -44,-116!')) }, 4)
    r('Y', B('-38,-74! 2,-66 41,-74! 48,-44! 4,-36 -40,-44!'), 5); at('buckle', 0, 0, 1, 0, () => r('S', RR(-18, -78, 38, 38, 6), 5)); ink(O('-30,-24 -6,-14 18,-14'), 4); ink(O('66,-38 60,-20 64,-4'), 5) })
  bootC(196, 1376, 1.2); bootC(84, 1440, 1.3)
}),
scene('icefishing', 'Ice Fishing Hut', () => at('lake', 0, 0, 1, 0, () => {
  const marks = list => { for (const t of list) ink(O(t), 4) }
  bg('K'); pen(4, () => { r('Y', E(1190, 190, 92)); land('L', '-10,520 180,420 420,500 700,400 960,520 1260,410 1510,480') }); land('M', '-10,620 400,604 900,598 1510,614')
  // firs on the far shore, each in its own hollow
  at('fartrunk', 0, 0, 1, 0, () => pen(4, () => { for (const [x, y] of [[1030, 640], [1196, 662]]) r('B', P([[x - 17, y - 20], [x + 17, y - 20], [x + 20, y + 50], [x - 20, y + 50]])) }))
  at('lefttrunk', 0, 0, 1, 0, () => pen(4, () => r('B', P('8,680 48,680 52,778 4,778'))))
  pen(4, () => { conifer(1030, 650, 230, 146, 3, 'G', 'M', 'S'); conifer(1196, 676, 300, 176, 4, 'G', 'M', 'S'); conifer(1400, 720, 460, 250, 4, 'G', 'M', 'S'); conifer(28, 730, 430, 186, 4, 'G', 'M', 'S') })
  // ---- the hut on its runners: gable side with the door, long side with the window
  at('cabin', 470, 930, 1.14, 0, () => {
    bold(() => { r('L', RR(170, -600, 60, 210, 6)); r('L', RR(132, -616, 136, 36, 8)); r('B', T('-270,12 0,16 290,14 350,0 382,-28', [15, 16, 16, 15, 13]))
      r('O', P('-240,0 -240,-290 -90,-470 60,-290 60,0')); r('O', P('60,-290 340,-290 340,-4 60,0')) }, 5)
    each(6, i => ink(L([[-190 + i * 50, 0], [-190 + i * 50, [-346, -410, -460, -410, -350, -290][i]]]), 4)); each(2, j => ink(L([[60, -190 + j * 96], [340, -190 + j * 96]]), 4))
    bold(() => { for (const i of [0, 1, 2]) r('B', Q(-162 + i * 44, -240, 44, 240)) }, 3); dot(-44, -116, 8); r('Y', E(-92, -330, 40)); ink(O('-114,-328 -110,-344 -98,-352'), 4)
    bold(() => r('B', Q(112, -214, 178, 152)), 2); pane(140, -187, 122, 98, 2, 2, 'Y'); r('M', B('100,-68! 302,-68! 310,-44 270,-34 212,-46 150,-32 94,-44!'))
    bold(() => r('M', B(C([-90, -520, 1], [286, -520, 1], [398, -290, 1], [392, -254], [350, -262], [320, -236], [270, -262], [220, -240], [160, -264], [110, -238], [66, -266, 1], [-90, -440, 1], [-250, -250], [-292, -256], [-290, -300, 1], [-190, -410]))), 5); ink(O('-90,-520 -88,-486 -90,-440'), 5); ink(O('140,-440 200,-434 240,-420'), 4); ink(O('-20,-470 30,-466 60,-456'), 4) })
  // smoke from the chimney
  at('puff', 0, 0, 1, 0, () => { bold(() => r('M', B('674,228! 648,188 672,154 660,112 702,78 760,76 804,44 880,40 930,68 934,108 892,134 838,130 800,158 756,160 734,190 726,228!')), 3); ink(O('696,176 704,146 692,122'), 5); ink(O('744,112 772,96 800,98'), 5); ink(O('846,82 872,68 898,78'), 5) })
  for (const t of ['1010,716 1040,708 1072,714', '1160,734 1196,726 1236,733', '1360,740 1400,732 1446,739', '-10,792 28,784 78,792', '960,800 1010,790 1060,798', '1180,1000 1260,990 1340,998', '900,990 960,982 1010,990']) ink(O(t), 4)
  // the shore ends, the frozen lake begins: bare ice with a few cracks, and footprints that lead from the door to the stool
  at('ice', 0, 0, 1, 0, () => land('K', '-10,1050 180,1020 420,1046 760,1030 1100,1058 1510,1020'))
  for (const t of ['60,1130 120,1150 150,1200 210,1214', '1330,1120 1400,1136 1450,1180', '690,1452 770,1440 830,1462', '1350,1420 1420,1404 1470,1412']) ink(O(t), 4)
  for (const [x, y, a] of [[318, 984, 20], [352, 1012, 20], [330, 1062, 24], [372, 1090, 24], [360, 1138, 26], [404, 1160, 26]]) ink(E(x, y, 9, 15, a), 5, true)
  // ---- the sledge
  at('sledge', 1300, 908, 1, 0, () => { bold(() => { for (const x of [-104, 62]) r('B', Q(x, -66, 32, 50)); r('B', T('-156,-15 60,-15 124,-20 166,-46 176,-86 150,-108', [15, 15, 15, 15, 15, 14]))
      for (const i of [0, 1, 2, 3, 4]) r(i % 2 ? 'Y' : 'O', P([[-140 + i * 52, -94], [-88 + i * 52, -94], [-66 + i * 50, -136], [-116 + i * 50, -136]])); r('B', Q(-144, -94, 268, 30)) }, 3)
    ink(O('-160,12 -60,20 60,18 150,8'), 4) })
  // ---- the hole: a rim of heaped snow, the thickness of the ice, the dark water
  at('hole', 1100, 1312, 1, 0, () => { const q = Array.from({ length: 14 }, (_, i) => { const [x, y] = pol(0, 0, 1, -i * 360 / 13 + 6); return [x * (194 + 8 * (i % 3)), y * (84 + 4 * (i % 2))] }); q[13] = q[0]; bold(() => r('M', billows(q, .24)), 3)
    bold(() => r('U', E(0, 0, 146, 54)), 1); marks(['-112,2 -86,-26 -44,-38', '-96,24 -66,16 -36,24', '40,-10 66,-17 92,-10', '-62,12 -44,20 -22,12']) })
  // ---- the stool, and on it the one who fishes, bent a little over the rod
  hide(() => { at('prong', 0, 0, 1, 0, () => r('B', E(0, 0, 20))); at('rod', 0, 0, 1, 0, () => r('Y', E(0, 0, 20))); at('stick', 0, 0, 1, 0, () => r('B', E(0, 0, 20))) })
  at('stool', 636, 1326, 1.08, 0, () => { bold(() => { r('B', T('0,-130 4,-20', [15, 14])); r('B', T('-52,-126 -84,0', [16, 14])); r('B', T('52,-126 86,0', [16, 14])); r('O', hoop(0, -146, 104, -100, 100, .3)); r('Y', E(0, -146, 104, 32)) }, 4); marks(['-116,8 -84,14 -50,10', '56,10 90,14 124,8']) })
  at('angler', 640, 1326, 1.08, 0, () => {
    const leg = (dx, dy) => { r('G', B(C([-30 + dx, -232 + dy, 1], [90 + dx, -250 + dy], [158 + dx, -240 + dy], [186 + dx, -204 + dy], [184 + dx, -130 + dy], [180 + dx, -62 + dy, 1], [112 + dx, -62 + dy, 1], [112 + dx, -130 + dy], [104 + dx, -168 + dy], [60 + dx, -166 + dy], [-30 + dx, -160 + dy, 1]))); r('B', B(C([104 + dx, -78 + dy, 1], [188 + dx, -78 + dy, 1], [190 + dx, -44 + dy], [222 + dx, -30 + dy], [240 + dx, -6 + dy], [234 + dx, 10 + dy, 1], [106 + dx, 10 + dy, 1], [100 + dx, -30 + dy]))) }
    bold(() => { leg(38, -14); leg(0, 0)
      r('U', B(C([-44, -424, 1], [-92, -380], [-116, -300], [-114, -210], [-104, -148, 1], [-20, -136], [70, -160, 1], [92, -230], [88, -320], [56, -424, 1])))
      r('U', E(8, -494, 88, 88)); r('M', E(36, -490, 70, 76)); r('S', E(44, -488, 46, 52))
      r('Y', B(C([-52, -430, 1], [0, -408], [74, -424, 1], [84, -388, 1], [10, -366], [-62, -392, 1]))); r('Y', B(C([-34, -392, 1], [4, -384, 1], [-10, -330], [-28, -276, 1], [-68, -290, 1], [-46, -340]))) }, 4)
    dot(40, -500, 6, 8); dot(70, -498, 6, 8); ink(O('56,-490 66,-482 56,-476'), 4); ink(O('38,-464 54,-456 70,-464'), 5)
    // the rod runs through the mittens; the reel sits on its grip
    ink(T('60,-246 190,-300 300,-356 386,-404', [7, 6, 4.5, 3]), 2, true); ink(T('52,-242 130,-276', [11, 11]), 2, true)
    at('reel', 0, 0, 1, 0, () => bold(() => r('L', E(236, -286, 28)), 2)); ink(L('236,-256 246,-236'), 6); dot(248, -232, 7)
    bold(() => { at('mitten', 0, 0, 1, 0, () => r('O', B(C([128, -322, 1], [164, -336], [200, -322], [206, -288], [180, -262], [136, -262, 1])))); at('sleeve', 0, 0, 1, 0, () => r('U', B(C([-22, -388], [24, -392], [52, -350], [74, -312], [142, -330, 1], [150, -254, 1], [70, -232], [10, -252], [-26, -316])))) }, 4)
    marks(['-2,-360 -8,-320 16,-276', '66,-262 90,-270', '-84,-300 -88,-250 -82,-200', '40,-196 90,-206 130,-204', '126,-22 170,-18 214,-16']) })
  ink(L('1057,889 1057,1326'), 5); hide(() => at('cork', 0, 0, 1, 0, () => r('O', E(0, 0, 20))))
  // ---- the lantern stands at the edge of the hole; its handle is a hoop of wire
  at('lamp', 1262, 1446, 1.16, 0, () => { ink(O('-44,-146 -62,-196 -40,-250 0,-268 40,-250 62,-196 44,-146'), 6)
    bold(() => { r('L', RR(-20, -184, 40, 40, 8)); r('B', P('-34,-154 34,-154 56,-118 -56,-118')); r('Y', B('-44,-118! 44,-118! 56,-72 42,-28! -42,-28! -56,-72')); r('B', P('-56,-30 56,-30 64,0 -64,0')) }, 3); r('O', B('0,-104! 22,-70 20,-48 0,-36 -20,-48 -22,-70')); ink(O('-88,10 -30,16 40,16 94,10'), 4) })
  // ---- the pail, and the big fish in it: head and tail look out
  at('pail', 424, 1446, 1, 0, () => { at('inside', 0, 0, 1, 0, () => bold(() => r('B', E(0, -186, 124, 28)), 4))
    // the tail fin on its narrow root, the head with mouth, eye and gill cover
    at('tail', 0, 0, 1, 0, () => { bold(() => { r('O', B('14,-160! 34,-226 62,-276! 82,-270 100,-256! 104,-206 100,-160!')); r('Y', B('52,-270! 44,-320 14,-362! 62,-362 92,-338! 118,-336 160,-346! 152,-302 110,-252! 84,-268')) }, 4); marks(['72,-288 64,-318 50,-338', '92,-282 98,-304 116,-322']) })
    at('head', 0, 0, 1, 0, () => { const f = B('-106,-150! -120,-214 -116,-282 -92,-336 -66,-372! -52,-366 -48,-352! -30,-356 -20,-344! 2,-296 14,-240 12,-150!'); bold(() => r('O', f), 4)
      within(f, () => r('Y', B('-140,-262! -104,-228 -54,-214 0,-228 34,-262! 40,-400! -140,-400!'))); ink(f, 7); ink(O('-50,-354 -62,-336 -64,-316'), 5); spark(-34, -288, 13, 14); marks(['-88,-198 -72,-188 -56,-196', '-46,-196 -30,-186 -14,-194']) })
    bold(() => { r('L', hoop(0, -186, 124, 0, 92, .2)) }, 5); at('rolled', 0, 0, 1, 0, () => bold(() => r('B', hoop(0, -186, 128, -150, 122, .2)), 3))
    marks(['-82,-100 -44,-90 0,-88 44,-90 82,-100', '-70,-40 -38,-32 0,-30 38,-32 70,-40']); ink(O('-130,10 -60,26 60,26 130,10'), 4) })
})),
scene('wintervillage', 'Christmas Market', () => {
  bg('U'); pen(5, () => { for (const [x, y, q] of [[90, 90, 38], [420, 70, 38], [700, 120, 34], [1180, 110, 38], [1440, 130, 38]]) star(x, y, q, 'Y', 4, .48)
    // the church and the gables round the square, all with snow on the roofs
    r('M', Q(1250, 420, 140, 560)); r('R', P('1228,430 1320,150 1412,430')); r('Y', ARCH(1292, 480, 56, 100)); r('Y', E(1320, 640, 36)); ink(L('1320,640 1320,616'), 4); ink(L('1320,640 1336,646'), 4); ink(L('1320,150 1320,96'), 7); ink(L('1302,118 1338,118'), 7)
    r('P', P('1390,1000 1390,640 1520,640 1520,1000')); r('S', P('1390,660 1390,560 1450,470 1520,470 1520,660')) })
  land('M', '-10,1010 500,980 1000,1010 1510,990')
  // the tree of the town
  const TX = 984, tiers = [[1050, 184, 5, 230], [900, 160, 4, 220], [760, 124, 3, 205], [625, 88, 2, 190], [490, 54, 2, 190]]
  at('fir', 0, 0, 1, 0, () => bold(() => r('B', Q(TX - 25, 1000, 50, 180)), 2))
  for (const [i, [y, a, n, h]] of tiers.entries()) bold(() => tierD('firtier', TX, y - h, y, a, n, i % 2 ? 'M' : 'G', i % 2 ? 'G' : 'M', 4), 3)
  at('firball', 0, 0, 1, 0, () => { for (const [i, js] of [[1, 2, 3, 4], [1, 3], [1, 2], [1]].entries()) for (const j of js) { const [y, a, n] = tiers[i], u = -a + 2 * a * j / n, v = y - a * .2 * (u / a) ** 2 + 30, q = 27 - i; bold(() => r(['R', 'P', 'O'][(i + j) % 3], E(TX + u, v, q)), 2); ink(O([[TX + u - q * .5, v - q * .1], [TX + u - q * .2, v - q * .5]]), 4) } })
  bold(() => r('Y', STAR(TX, 262, 72)), 3)
  land('S', '700,1180 860,1178 930,1152 1000,1140 1070,1152 1150,1178 1300,1172 1510,1160', 1340, 5)
  // a smaller stall across the square, honey and candles: it stands on its own boards in the snow
  at('far', 1386, 1190, .92, 0, () => { bold(() => { r('B', Q(-186, -390, 46, 250)); r('B', Q(140, -390, 30, 390)); r('P', Q(-140, -340, 280, 180)) }, 3)
    for (const [x, h, c] of [[-92, 92, 'R'], [-34, 66, 'G']]) { r(c, Q(x - 22, -160 - h, 44, h)); ink(L([[x, -160 - h], [x, -170 - h]]), 5); r('Y', PET(x, -166 - h, -90, 0, 62, 36, .35)) } for (const x of [32, 98]) { r('O', B(C([x - 28, -160, 1], [x - 32, -210], [x - 24, -232, 1], [x + 24, -232, 1], [x + 32, -210], [x + 28, -160, 1]))); r('R', B(C([x - 32, -226, 1], [x - 24, -260], [x + 24, -260], [x + 32, -226, 1]))) }
    bold(() => { r('B', Q(-166, -124, 332, 124)); r('O', Q(-192, -160, 384, 38)); each(4, i => { const a = -200 + i * 100, b = a + 100; r(i % 2 ? 'Y' : 'G', [['M', a * .8, -480], ['L', b * .8, -480], ['L', b, -370], ['C', b, -326, a, -326, a, -370], ['Z']]) }); r('S', B(C([-176, -464, 1], [-190, -510], [-120, -536], [0, -526], [110, -540], [184, -510], [176, -464, 1], [120, -476], [60, -452], [-10, -474], [-90, -450], [-130, -474]))) }, 4); each(3, i => ink(L([[-83 + i * 83, -122], [-83 + i * 83, 0]]), 5)) })
  land('M', '-10,1270 860,1262 1040,1246 1160,1200 1260,1192 1380,1182 1510,1194', 1400, 5)
  // the great stall in front
  at('stall', 420, 1330, 1.06, 0, () => {
    bold(() => { r('P', Q(-330, -690, 660, 470)) }, 3)
    // on a string under the roof: hearts of gingerbread and stars
    ink(O('-286,-638 -150,-620 0,-614 150,-620 286,-638'), 5)
    for (const [x, k] of [[-245, 0], [-141, 1], [141, 1], [245, 0]]) { ink(L([[x, k ? -620 : -632], [x, k ? -598 : -584]]), 5); if (k) bold(() => r('Y', STAR(x, -554, 42, 5, .56)), 3); else { bold(() => heart(x, -556, 50, 'R'), 3); heart(x, -556, 3, 'R') } }
    // the shelf on the back wall: tins, a bear, jars of sweets
    const jar = (x, c) => { r('K', B(C([x - 34, -400, 1], [x - 36, -462], [x - 24, -474, 1], [x + 24, -474, 1], [x + 36, -462], [x + 34, -400, 1]))); r(c, B(C([x - 34, -400, 1], [x - 36, -436, 1], [x - 12, -444], [x + 12, -434], [x + 36, -440, 1], [x + 34, -400, 1]))); r('R', RR(x - 28, -492, 56, 24, 8)) }
    jar(-262, 'O'); jar(262, 'Y'); for (const [x, c, h] of [[-168, 'G', 70], [168, 'R', 70]]) { r(c, Q(x - 42, -400 - h, 84, h)); r('S', B(C([x - 46, -396 - h, 1], [x - 42, -418 - h], [x, -426 - h], [x + 42, -418 - h], [x + 46, -396 - h, 1]))); star(x, -400 - h / 2 + 2, 24, 'Y') }
    bold(() => { r('B', E(-44, -546, 22)); r('B', E(44, -546, 22)); r('B', B(C([-58, -396, 1], [-70, -430], [-40, -462], [40, -462], [70, -430], [58, -396, 1]))); r('B', E(0, -504, 58, 50)) }, 2); r('S', E(0, -488, 27, 20)); dot(-24, -516, 6); dot(24, -516, 6); dot(0, -496, 8, 5); ink(L('0,-490 0,-480'), 4); bold(() => { pair('R', B('0,-450! 26,-470 52,-468! 50,-440 52,-428! 26,-434')) }, 1)
    at('wallbelow', 0, 0, 1, 0, () => r('P', Q(-314, -400, 628, 200)))
    bold(() => r('O', Q(-314, -400, 628, 30)), 2)
    // on the counter: apples, mugs that steam, a gugelhupf
    bold(() => { for (const [x, y] of [[-284, -258], [-222, -258], [-253, -312]]) r('R', E(x, y, 36)) }, 3); for (const [x, y] of [[-284, -258], [-222, -258], [-253, -312]]) { ink(O([[x, y - 24], [x + 3, y - 38], [x + 12, y - 44]]), 6); ink(O([[x - 22, y - 4], [x - 18, y - 18], [x - 8, y - 24]]), 4) }
    for (const x of [-140, -10]) { bold(() => { r('S', T([[x + 28, -304], [x + 58, -303], [x + 71, -272], [x + 58, -241], [x + 28, -240]], [15, 15, 15, 15, 15])); r(x < -50 ? 'G' : 'R', B(C([x - 38, -318, 1], [x + 38, -318, 1], [x + 34, -234], [x + 26, -222, 1], [x - 26, -222, 1], [x - 34, -234]))) }, 3); heart(x, -270, 25, 'S') }
    bold(() => { r('B', B(C([110, -222, 1], [98, -276], [120, -316], [190, -330], [262, -316], [286, -276], [272, -222, 1]))); r('S', B(C([112, -284, 1], [124, -322], [190, -336], [258, -322], [272, -284, 1], [252, -268], [232, -294], [210, -260], [186, -290], [160, -264], [138, -290]))) }, 3); for (const x of [150, 190, 230]) ink(L([[x, -248], [x + (190 - x) * .08, -234]]), 5)
    bold(() => { r('B', Q(-356, -700, 42, 700)); r('B', Q(314, -700, 42, 700)); r('B', Q(-314, -178, 628, 178)); r('O', Q(-380, -226, 760, 50)) }, 5); each(5, i => ink(L([[-209 + i * 104, -174], [-209 + i * 104, -4]]), 5))
    // a garland of fir with bows along the counter
    swagD(-306, -158, -10, -158, 44, 62); swagD(10, -158, 306, -158, 44, 62); for (const x of [-157, 157]) bold(() => { for (const [u, v] of [[-20, -84], [20, -84], [0, -54]]) r('R', E(x + u, v, 19)) }, 2); at('bow', 0, 0, 1, 0, () => {}); bold(() => bow(0, -176, .62, 'R', 'Y'), 2); at('hook', 0, 0, 1, 0, () => bold(() => { for (const f of [-1, 1]) r('Y', E(f * 306, -156, 18)) }, 2))
    bold(() => { each(7, i => { const a = -420 + i * 120, b = a + 120; r(i % 2 ? 'Y' : 'R', [['M', a * .86, -850], ['L', b * .86, -850], ['L', b, -690], ['C', b, -634, a, -634, a, -690], ['Z']]) }); r('S', B(C([-374, -830, 1], [-390, -890], [-300, -916], [-180, -896], [-60, -926], [80, -904], [210, -924], [330, -900], [388, -884], [374, -830, 1], [310, -846], [250, -812], [170, -844], [90, -816], [10, -846], [-80, -810], [-170, -844], [-250, -814], [-320, -846]))) }, 5) })
  land('S', '-10,1330 300,1322 700,1336 1000,1300 1510,1320')
  // a sledge with parcels waits in the snow
  at('sled', 1130, 1452, 1, 0, () => { const runner = [[262, -4], [100, 0], [-120, 0], [-226, -12], [-282, -66], [-284, -136], [-246, -164]], far = runner.map(([x, y]) => [x + 46, y - 42])
    bold(() => r('B', T(far, [16, 18, 18, 18, 17, 16, 13])), 3)
    for (const x of [-150, 30, 190]) bold(() => r('O', P([[x - 19, -124], [x + 19, -124], [x + 19, -8], [x - 19, -8]])), 3)
    bold(() => { r('O', P([[-262, -138], [246, -138], [292, -182], [-216, -182]])); r('O', RR(-262, -140, 508, 36, 8)) }, 4)
    bold(() => r('B', T(runner, [14, 18, 18, 18, 17, 16, 13])), 4)
    const parcel = (x, w, h, c) => { bold(() => { r(c, Q(x - w / 2, -154 - h, w, h)); r('Y', Q(x - 19, -154 - h, 38, h)) }, 4); bold(() => pair2(x, -154 - h, 1.1, 'Y'), 2) }
    parcel(-104, 168, 92, 'R'); parcel(116, 180, 128, 'G') })
  ink(O('-10,1420 200,1408 420,1424'), 5); ink(O('260,1470 440,1458 640,1472'), 5)
}),
scene('skiing', 'First Tracks', () => {
  bg('K'); pen(5, () => { r('Y', E(210, 190, 92)); cloud(1210, 150, 1, 'S', 0); ink(O('1140,150 1172,128 1204,142'), 4); ink(O('1240,112 1272,96 1302,116'), 4)
    r('L', P('-10,640 150,450 260,580 460,320 560,440 800,130 980,340 1090,260 1290,470 1390,390 1510,540 1510,900 -10,900'))
    // snow on the summits, its lower edge runs down the gullies; ridges below
    r('S', P('800,130 980,340 1090,260 1236,413 1190,452 1150,410 1118,470 1066,400 1022,452 972,420 930,520 880,436 838,560 786,430 742,500 706,420 640,470 622,360')); r('S', P('460,320 560,440 592,402 560,500 516,470 486,540 440,450 396,480 372,434')); r('S', P('150,450 226,541 196,560 160,530 126,580 88,524')); r('S', P('1390,390 1470,490 1430,500 1396,470 1366,530 1326,434'))
    for (const t of ['800,130 822,220 796,300 816,360', '460,320 474,390 462,430', '1090,260 1100,320 1090,360', '838,600 860,660 846,720', '1118,510 1140,580']) ink(L(t), 4) })
  // the slope with the chalet, dug into the snow
  land('S', '-10,820 300,770 640,744 960,790 1240,860 1510,880'); pen(5, () => { conifer(66, 868, 300, 190, 4, 'G', 'M'); conifer(186, 850, 200, 140, 3, 'M', 'G'); conifer(1300, 920, 270, 170, 3, 'M', 'G'); conifer(1450, 960, 420, 250, 4, 'G', 'M') })
  at('chalet', 336, 912, .96, 0, () => { bold(() => { r('E', P('74,-372 142,-372 142,-200 74,-200')); r('E', P('-170,20 -170,-84 170,-84 170,20')); r('O', P('-160,-84 -160,-170 0,-262 160,-170 160,-84')); r('B', Q(-186, -96, 372, 40)); r('S', B(C([0, -330, 1], [130, -262], [236, -176, 1], [226, -140], [196, -144, 1], [100, -206], [0, -256, 1], [-100, -206], [-196, -144, 1], [-226, -140], [-236, -176, 1], [-130, -262]))); r('S', B('60,-366! 68,-396 108,-408 148,-396 156,-366!')) }, 3)
    each(3, i => { r('Y', Q(-112 + i * 80, -168, 60, 62)); ink(L([[-82 + i * 80, -168], [-82 + i * 80, -106]]), 4) }); each(11, i => ink(L([[-160 + i * 32, -84], [-160 + i * 32, -68]]), 5)); r('R', ARCH(-28, -52, 56, 72)); r('Y', Q(-130, -44, 62, 36)); r('Y', Q(68, -44, 62, 36)) })
  land('S', '-10,900 110,884 220,914 330,892 424,922 530,894 640,912 800,900 1000,960 1240,968 1510,1000')
  // one pair of tracks leads from the chalet's door down the slope; narrow far away, broad where it leaves the page
  { const way = [[340, 908, 16], [356, 940, 18], [430, 974, 20], [556, 996, 23], [664, 1036, 27], [690, 1096, 33], [640, 1160, 41], [586, 1250, 52], [592, 1350, 64], [622, 1540, 82]], edge = (f, i0 = 0) => way.map(([x, y, w], i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy); return [x - dy / h * w * f, y + dx / h * w * f] }), cor = l => [Object.assign(l[0], { corner: true }), ...l.slice(1, -1), Object.assign(l.at(-1), { corner: true })]
    for (const f of [-1, 1]) r('M', B([...cor(edge(f * .34)), ...cor(edge(f))  .reverse()]), 5) }
  // the band behind the skis
  at('band', 1070, 712, .97, -4, () => bold(() => r('B', B(C([-216, 14, 1], [-226, -30], [-196, -78], [-90, -122], [0, -134], [90, -122], [196, -78], [226, -30], [216, 14, 1], [150, -20], [80, -60], [0, -70], [-80, -60], [-150, -20]))), 4))
  // two skis stand in the snow, tips up, crossed by the poles
  const ski = (x, a, c, c2) => at('ski', x, 1330, 1, a, () => { const s = B(C([-46, 80, 1], [-40, -300], [-46, -700], [-52, -860], [-36, -950], [0, -990], [36, -950], [52, -860], [46, -700], [40, -300], [46, 80, 1])); bold(() => r(c, s), 6); within(s, () => { r(c2, P('-80,-820 80,-900 80,-800 -80,-720')); r('S', P('-80,-690 80,-770 80,-720 -80,-640')); r(c2, P('-80,-96 80,-176 80,-76 -80,4')); }); ink(s, 8)
    // the binding: a plate for the boot, the toe piece above it, the heel piece below with its lever
    bold(() => { r('E', Q(-36, -470, 72, 250)); r('L', B(C([-30, -526, 1], [30, -526, 1], [44, -492], [56, -436, 1], [28, -446], [0, -450], [-28, -446], [-56, -436, 1], [-44, -492])))
      r('L', B(C([-52, -318, 1], [-26, -306], [0, -302], [26, -306], [52, -318, 1], [46, -222, 1], [-46, -222, 1]))); r('O', B(C([-22, -270, 1], [22, -270, 1], [26, -204], [16, -174], [-16, -174], [-26, -204]))) }, 3)
    for (const y of [-412, -380, -348]) ink(L([[-18, y], [18, y]]), 5); ink(L('-12,-496 12,-496'), 6); ink(L('-10,-200 10,-200'), 5) })
  // a pole: the grip is shaped to the hand, an open loop of webbing hangs from its head
  const pole = (x, a, c, f = -1) => at('pole', x, 1360, 1, a, () => { bold(() => { const p = l => B(C(...l.map(([u, v, c]) => [f * u, v, c]))); r('B', [...p([[6, -846, 1], [66, -842], [112, -786], [122, -700], [98, -634], [48, -646], [14, -730], [2, -800, 1]]), ...p([[30, -798], [44, -732], [66, -676], [84, -672], [92, -704], [82, -764], [56, -806]])]) }, 1)
    bold(() => { r(c, P('-15,-84 -17,-690 17,-690 15,-84')); r('E', B(C([-23, -690, 1], [-25, -716], [-19, -738], [-26, -760], [-20, -782], [-27, -804], [-24, -826], [-34, -846], [-26, -872], [0, -882], [26, -872], [34, -846], [24, -820], [22, -760], [23, -690, 1]))) }, 3); ink(L('-20,-712 20,-712'), 5); ink(L('0,-80 0,-20'), 9); bold(() => r('E', E(0, -84, 54, 19)), 3) })
  pole(1350, 1, 'Y', 1); ski(1000, -7, 'R', 'Y'); ski(1160, 5, 'R', 'Y'); pole(868, -13, 'Y')
  // the goggles hang in front of the skis, their band runs round behind both
  at('goggles', 1070, 712, .97, -4, () => { bold(() => { for (const f of [-1, 1]) r('B', B(C([f * 120, -40, 1], [f * 160, -46], [f * 198, -48, 1], [f * 200, 14, 1], [f * 160, 26], [f * 120, 28, 1])));  r('U', B(C([-150, -60], [-90, -88], [0, -92], [90, -88], [150, -60], [160, 0], [130, 62], [70, 74], [24, 40], [0, 30], [-24, 40], [-70, 74], [-130, 62], [-160, 0]))) }, 5); r('O', B(C([-122, -44], [-60, -62], [0, -64], [60, -62], [122, -44], [128, 4], [102, 40], [66, 46], [30, 14], [0, 4], [-30, 14], [-66, 46], [-102, 40], [-128, 4]))); ink(O('-96,-26 -60,-38 -30,-40'), 6); ink(O('-90,0 -72,-10 -58,-12'), 6) })
  // the rucksack stands on the snow: a lid with two straps, buckled to the pocket
  at('pack', 258, 1446, .95, -3, () => { bold(() => { r('B', B(C([-70, -372, 1], [-62, -440], [0, -468], [62, -440], [70, -372, 1], [38, -372, 1], [34, -420], [0, -436], [-34, -420], [-38, -372, 1]))); r('G', B('-138,0! -168,-30 -172,-200 -150,-330 -90,-388 0,-398 90,-388 150,-330 172,-200 168,-30 138,0!')); for (const f of [-1, 1]) { r('G', B(C([f * 128, 2, 1], [f * 208, -8], [f * 222, -90], [f * 212, -150], [f * 166, -158, 1]))); r('B', B(C([f * 160, -140, 1], [f * 214, -132], [f * 228, -156], [f * 206, -182], [f * 164, -184, 1]))) } }, 6)
    bold(() => { r('S', B('-116,-36! -124,-80 -116,-160! 0,-150 116,-160! 124,-80 116,-36! 0,-28')); r('M', B(C([-158, -262, 1], [-140, -340], [-84, -386], [0, -394], [84, -386], [140, -340], [158, -262, 1], [120, -220], [0, -206], [-120, -220]))) }, 3)
    for (const f of [-1, 1]) { r('B', P([[f * 86, -258], [f * 46, -258], [f * 46, -78], [f * 86, -78]])); r('Y', RR(f * 66 - 31, -150, 62, 52, 8)); ink(L([[f * 56, -92], [f * 76, -92]]), 4) }
    r('Y', E(0, -308, 46), 5); ink(L('-30,-292 -8,-326 6,-306 16,-318 32,-292 -30,-292'), 5); stitchC('-134,-256 -110,-240 -96,-236', 2); stitchC('-34,-226 0,-222 34,-226', 3); stitchC('134,-256 110,-240 96,-236', 2) })
  bold(() => { r('S', B(C([744, 1420], [810, 1350], [920, 1316], [1040, 1340], [1180, 1312], [1340, 1330], [1460, 1400], [1540, 1530, 1], [700, 1530, 1]))) }, 4)
  ink(O('820,1420 940,1396 1060,1410'), 5); ink(O('1180,1400 1260,1392 1330,1410'), 5)
}),
scene('advent', 'Advent Wreath', () => {
  bg('Y'); pen(6, () => { r('S', Q(190, -20, 1120, 740)); for (const [x, y] of [[230, -20], [770, -20], [230, 340], [770, 340]]) r('U', Q(x, y, 500, y < 0 ? 320 : 360)); within(Q(230, 340, 1040, 360), () => { r('M', B('200,700! 200,600 360,560 560,600 730,570! 730,800! 200,800!')); r('M', B('770,580! 960,610 1140,560 1300,590! 1300,800! 770,800!')) }) }); pen(6, () => { r('S', Q(730, -20, 40, 730)); r('S', Q(230, 300, 1040, 40)); r('S', Q(150, 700, 1200, 42)) })
  for (const [x, y, q] of [[330, 100, 44], [600, 210, 36], [890, 110, 40], [1180, 200, 40], [330, 430, 38], [1180, 420, 38]]) flake(x, y, q, 5)
  pen(5, () => { conifer(424, 702, 190, 100, 3, 'G', 'G'); conifer(1078, 702, 210, 112, 3, 'G', 'G') }); pen(6, () => r('S', Q(150, 700, 1200, 42)))
  // curtains, drawn aside and tied
  for (const s of [1, -1]) at('curtain', s > 0 ? 0 : 1500, 0, [s, 1], 0, () => { bold(() => { r('P', B('-20,-20! 270,-20! 252,160 186,380 112,540! -20,540!')); r('P', B('-20,540! 104,540! 134,700 156,910! -20,910!')) }, 2); for (const t of ['196,0 180,160 118,370 62,520', '112,0 102,180 60,370 26,510', '40,0 34,160 12,340', '76,600 98,740 110,890', '34,610 46,750 52,890']) ink(O(t), 5); bold(() => r('R', B('-20,506! 60,520 122,508! 128,560! 60,574 -20,560!')), 2) })
  pen(5, () => r('B', Q(-10, 790, 1520, 730))); for (const s of ['-10,900 1510,900', '-10,1050 1510,1050', '-10,1236 1510,1236', '-10,1420 1510,1420']) ink(L(s), 4)
  // the wreath: a thick ring of fir. Bunches of needles follow each other round it on both sides from the back to the front, the tip of each over the
  // foot of the next; each bunch is one area over the whole breadth of the ring, with its twig and a few needles drawn in it
  const X = 750, Y = 1130, AX = 470, AY = 232, dirs = a => { const t = a * Math.PI / 180, x = -Math.sin(t) * AX, y = Math.cos(t) * AY, h = Math.hypot(x, y); return [X + Math.cos(t) * AX, Y + Math.sin(t) * AY, x / h, y / h] }
  // a point beside the middle line of the ring: at angle a (90 is the front), m units outwards, f units on in the direction s
  const spotD = (a, m, f, s) => { const [x, y, u, v] = dirs(a); return [x + v * m + u * f * s, y - u * m + v * f * s] }
  const angles = [-86, -48, -10, 26, 55, 82]
  for (const s of [1, -1]) at('spray', 0, 0, 1, 0, () => bold(() => { for (let i = 4; i >= 0; i--) {
    const g = a => s > 0 ? a : 180 - a, A = angles[i] - 5, D = angles[i + 1] + 3, wide = a => 68 + 26 * Math.sin(a * Math.PI / 180), n = 3
    const edge = (q, l) => { const o = []; for (let k = 0; k < n; k++) { const a0 = A + (D - A) * k / n, w = wide(a0) * [.66, .94, 1][k]; o.push(spotD(g(a0), q * w * .92, 0, s), spotD(g(a0 + (D - A) * .86 / n), q * (w + l), 14, s)) } return o }
    const w = wide(D), front = [[.8, 0], [.62, 50], [.36, 10], [.12, 62], [-.14, 10], [-.42, 52], [-.8, 0]].map(([m, f]) => spotD(g(D), m * w, f, s))
    r((i + (s > 0 ? 0 : 1)) % 2 ? 'M' : 'G', P([...edge(1, 30), ...front, ...edge(-1, i > 2 ? -8 : 20).reverse()]))
    // some needles where nothing covers them: angle and place across the ring
    for (const [a, q] of [[[-84, .3], [-81, -.4], [-51, .1], [-54, -.5]], [[-17, .6]], [[12, .5], [19, .1], [23, .6]], [[40, .62], [46, .2], [50, .6]], [[70, .5], [78, .15], [80, .6]]][i]) ink(L([spotD(g(a), wide(a) * q, -8, s), spotD(g(a), wide(a) * (q + .14 * Math.sign(q)), 24, s)]), 5) } }, 3))
  // four candles, each in a round dish that lies on the green; the wax has run over the rim
  const candleD = (x, y, h, v) => at('taper', x, y, 1, 0, () => { const w = 58, f = .3; bold(() => { r('Y', E(0, -12, 102, 34)) }, 4); bold(() => r('R', [['M', -w, -h], ...half(0, -h, w, -w * f), ['L', w, -16], ...half(0, -16, w, w * f, true), ['Z']]), 5)
    const band = (cc, y0, y1) => r(cc, [['M', -w, y0], ...half(0, y0, w, w * f), ['L', w, y1], ...half(0, y1, w, w * f, true), ['Z']]), m = -h * .42
    if (v === 0) { band('Y', m - 52, m + 52); r('R', STAR(0, m + 18, 36, 5, .52)) } if (v === 1) { band('Y', m - 62, m - 22); band('Y', m + 22, m + 62) } if (v === 2) { band('G', m - 50, m + 50); r('Y', P([[0, m - 16], [26, m + 18], [0, m + 52], [-26, m + 18]])) } if (v === 3) heart(0, m + 10, 42, 'Y')
    r('S', B(C([-w, -h, 1], [-w * .6, -h - 13], [0, -h - w * f], [w * .6, -h - 13], [w, -h, 1], [w, -h + 44], [w * .74, -h + 60], [w * .5, -h + 40], [w * .22, -h + 30], [0, -h + 62], [-w * .1, -h + 84], [-w * .34, -h + 84], [-w * .46, -h + 46], [-w * .7, -h + 34], [-w, -h + 40, 1]))); ink([['M', -w, -h], ...half(0, -h, w, w * f)], 5)
    ink(L([[0, -h + 2], [0, -h - 34]]), 8); bold(() => r('O', B(`0,${-h - 170}! 28,${-h - 116} 43,${-h - 74} 32,${-h - 34} 0,${-h - 20} -32,${-h - 34} -43,${-h - 74} -28,${-h - 116}`)), 3); r('Y', B(`0,${-h - 112}! 17,${-h - 76} 17,${-h - 46} 0,${-h - 34} -17,${-h - 46} -17,${-h - 76}`)) })
  candleD(560, 926, 340, 1); candleD(940, 926, 290, 2)
  candleD(374, 1238, 366, 3); candleD(1126, 1238, 372, 0)
  // a cone and berries on each side of the bow
  coneC(536, 1330, .9, -64, 'O'); coneC(964, 1330, .9, 64, 'O')
  at('redberry', 0, 0, 1, 0, () => berrysB([[738, 872, 28], [784, 890, 28], [748, 922, 28]]))
  at('sash', 0, 0, 1, 0, () => bold(() => bow(750, 1330, 1.02, 'P', 'R', 0, true), 5))
}),
scene('puddle', 'Puddle Jumping', () => {
  bg('K')
  // the street behind: a house, a tree, a fence
  pen(4, () => { oldhouse(1346, 900, 330, 440, { c: 'P', roof: 'R', rows: 2, cols: 2 }); land('G', '-10,900 400,884 900,892 1510,880'); r('B', B('56,1060! 82,980 84,800! 134,800! 138,980 166,1060!')); r('G', union(E(110, 780, 104, 60), E(20, 750, 84, 74), E(196, 730, 78, 78), E(60, 650, 84, 80), E(150, 612, 80, 78))); for (const [x, y] of [[20, 640], [120, 596], [186, 668], [80, 730], [168, 760], [16, 760]]) ink(O([[x - 26, y + 8], [x - 10, y - 10], [x + 6, y + 6], [x + 22, y - 6]]), 4); r('S', Q(-10, 930, 1520, 22)); r('S', Q(-10, 994, 1520, 22)); each(17, i => r('S', B(C([10 + i * 92, 1050, 1], [10 + i * 92, 904, 1], [36 + i * 92, 874], [62 + i * 92, 904, 1], [62 + i * 92, 1050, 1])))) })
  land('G', '-10,1046 400,1030 1000,1034 1510,1020')
  for (const [x, y] of [[90, 90], [240, 200], [60, 340], [1190, 70], [1330, 150], [1450, 70], [1240, 300], [380, 60]]) ink(L([[x, y], [x - 15, y + 58]]), 6)
  // the puddle, rings round the boots and round the boat
  bold(() => r('U', B(C([40, 1310], [110, 1230], [280, 1190], [460, 1150], [760, 1136], [1020, 1160], [1220, 1170], [1410, 1220], [1466, 1310], [1400, 1400], [1200, 1446], [960, 1474], [600, 1480], [330, 1450], [120, 1400]))), 4)
  ink(O('110,1300 150,1256 236,1230'), 5); ink(O('1010,1400 1120,1420 1260,1408 1380,1360'), 5); ink(O('1080,1372 1180,1388 1290,1370'), 5)
  // the crown of water, thrown up behind the boots: pointed tongues of every height, their tips curl outwards
  bold(() => r('M', B(C([182, 1320, 1], [150, 1236], [100, 1164], [20, 1150, 1], [76, 1084], [146, 1080], [196, 1112], [226, 1082], [212, 970], [154, 912], [68, 930, 1], [128, 846], [216, 844], [274, 920], [296, 1010], [322, 1006], [340, 926, 1], [372, 1000], [420, 1100], [520, 1112], [740, 1112], [830, 1090], [858, 984], [900, 884], [976, 822], [1070, 846, 1], [1012, 876], [976, 950], [978, 1036], [1010, 1056], [1046, 1000], [1110, 958], [1192, 984, 1], [1136, 1010], [1100, 1070], [1100, 1120], [1130, 1120], [1212, 1112, 1], [1146, 1164], [1104, 1240], [1070, 1320, 1], [900, 1352], [626, 1366], [350, 1352]))), 4)
  for (const t of ['120,890 176,884 222,926 246,984', '250,1220 262,1160 258,1100', '66,1122 116,1118 156,1146', '300,1120 312,1080 332,1060', '894,1010 914,930 958,874', '940,1180 932,1120 938,1070', '1060,1040 1088,1000 1130,984', '1030,1230 1046,1170 1064,1140']) ink(O(t), 5)
  // the coat hem, the legs, the boots
  bold(() => { r('U', P('430,860 594,860 574,1030 442,1030')); r('U', P('656,860 820,860 808,1030 676,1030')) }, 5); for (const t of ['480,990 520,1004 560,996', '680,996 720,1006 764,992']) ink(O(t), 4)
  const boot = (x, y, a, f) => at('boot', x, y, [f, 1], a, () => { bold(() => { r('R', B(C([-82, -232, 1], [0, -216], [84, -232, 1], [80, -150], [84, -108], [130, -84], [186, -58], [212, -14], [206, 20, 1], [-84, 20, 1], [-92, -30], [-80, -100]))); r('S', B(C([-94, 8, 1], [60, 16], [216, 6, 1], [214, 44, 1], [60, 54], [-94, 46, 1]))); r('S', B(C([-92, -250, 1], [0, -232], [94, -250, 1], [92, -202, 1], [0, -184], [-90, -202, 1]))) }, 5)
    ink(O('60,-110 40,-84 60,-56'), 5); ink(O('84,-104 58,-108 38,-116'), 5); ink(O('150,-56 176,-38 184,-14'), 5); r('Y', STAR(-6, -118, 42, 5, .52)) })
  boot(498, 1262, 5, -1); boot(752, 1262, -5, 1)
  // the coat below the umbrella
  bold(() => r('Y', B(C([450, 560, 1], [420, 720], [370, 886, 1], [440, 918], [520, 902], [600, 924], [680, 904], [760, 922], [830, 902], [884, 880, 1], [836, 720], [810, 560, 1]))), 5); ink(O('384,850 446,880 520,866 600,888 680,868 760,886 826,866 872,846'), 4); ink(L('626,600 626,886'), 6); for (const y of [812, 858]) r('R', E(664, y - (y < 850 ? 6 : 4), 18))
  for (const f of [1, -1]) at('pocket', 626, 36, [f, 1], 0, () => { r('Y', B(C([86, 730, 1], [176, 716, 1], [190, 800], [146, 826], [96, 816, 1]))); ink(O('88,758 134,758 180,742'), 5) })
  // both hands hold the umbrella's shaft just under its edge
  at('hold', 592, 0, 1, 0, () => { bold(() => r('B', T('-8,600 -2,720 6,842', [15, 15, 16])), 3)
    bold(() => { for (const f of [-1, 1]) { r('Y', B(C([f * 128, 640, 1], [f * 146, 730], [f * 130, 782], [f * 96, 796], [f * 58, 794, 1], [f * 54, 742, 1], [f * 82, 734], [f * 78, 640, 1]))); r('R', B(C([f * 78, 736, 1], [f * 38, 738, 1], [f * 40, 798, 1], [f * 80, 800, 1]))) } }, 3)
    bold(() => { r('S', B(C([40, 744, 1], [8, 736], [-22, 748], [-26, 770], [-18, 790], [12, 796], [42, 792, 1]))); r('S', B(C([-40, 716, 1], [-8, 708], [20, 716], [26, 738], [16, 756], [-10, 760], [-40, 764, 1]))) }, 3); for (const [x, y] of [[-14, 760], [-14, 776]]) ink(L([[x, y], [x + 20, y + 1]]), 4); for (const [x, y] of [[14, 726], [14, 742]]) ink(L([[x, y], [x - 20, y + 1]]), 4) })
  // its near side: a low rim round the soles, so that the boots are seen whole
  bold(() => r('M', B(C([140, 1262, 1], [220, 1292], [310, 1314], [404, 1298], [500, 1316], [626, 1298], [752, 1316], [848, 1298], [940, 1314], [1032, 1292], [1112, 1262, 1], [1064, 1330], [900, 1374], [626, 1392], [350, 1374], [190, 1330]))), 1)
  for (const t of ['250,1396 420,1424 620,1432', '700,1432 860,1420 980,1394']) ink(O(t), 5)
  // drops that broke off the tips and fly on
  for (const [x, y, a, k] of [[150, 748, -20, 1.1], [48, 1030, -66, .85], [270, 790, 4, .85], [1130, 766, 40, 1.15], [946, 756, 6, .9], [1236, 906, 58, 1], [1290, 1036, 70, .85]]) dropA(x, y, k, a + 180, 'M')
  // a paper boat rides the waves
  at('boat', 1262, 1330, 1.05, 7, () => { bold(() => { r('R', P('0,-190 -84,-50 84,-50')); r('S', P('-170,-84 -84,-50 0,-60 84,-50 170,-84 104,30 -104,30')) }, 5); ink(L('0,-190 0,-62'), 5); ink(L('-84,-50 0,30'), 5); ink(L('84,-50 0,30'), 5) })
  bold(() => r('U', B(C([1120, 1362, 1], [1160, 1346], [1200, 1362], [1246, 1346], [1292, 1364], [1336, 1350], [1390, 1370, 1], [1320, 1392], [1200, 1390]))), 0)
  // the umbrella, tilted against the rain, hides who is under it
  at('brolly', 640, 610, 1, -7, () => { const W = 540, H = 480, us = [-1, -.72, -.27, .27, .72, 1], hem = u => 92 * Math.sqrt(Math.max(0, 1 - u * u)), dome = [['M', -W, 0], ['C', -W, -H * .66, -W * .52, -H, 0, -H], ['C', W * .52, -H, W, -H * .66, W, 0]], cs = ['O', 'Y', 'O', 'Y', 'O']
    const rib = u => ['C', u * W * .56, -H, u * W, -H * .6, u * W, hem(u)], back = u => ['C', u * W, -H * .6, u * W * .56, -H, 0, -H]
    bold(() => { each(5, i => { const p = us[i], q = us[i + 1], d = 46 * (q - p) / .5; r(cs[i], [['M', 0, -H], rib(p), ['C', (p * .7 + q * .3) * W, hem(p * .7 + q * .3) - d, (p * .3 + q * .7) * W, hem(p * .3 + q * .7) - d, q * W, hem(q)], back(q), ['Z']]) }); r('B', B(C([-18, -H + 6, 1], [-12, -H - 40], [0, -H - 58], [12, -H - 40], [18, -H + 6, 1]))) }, 6)
    for (const u of us) { ink(L([[u * W, hem(u)], [u * W, hem(u) + 20]]), 10) }
    // dots that follow the panels
    for (const [u, v, a, b] of [[0, -.28, 34, 34], [-.12, -.62, 25, 23], [.13, -.62, 25, 23], [-.14, .02, 28, 28], [.14, .02, 28, 28], [-.5, -.1, 27, 33], [.5, -.1, 27, 33], [-.44, -.46, 23, 27], [.44, -.46, 23, 27], [-.84, -.1, 17, 31], [.84, -.1, 17, 31], [-.6, -.7, 21, 23], [.6, -.7, 21, 23]]) r('S', E(u * W, v * H, a, b, u * 24), 5) })
}),
scene('fourseasons', 'One Tree, Four Seasons', () => {
  at('mat', 0, 0, 1, 0, () => r('B', Q(0, 0, 1500, 1500)))
  // one tree, built once: a trunk with a broad foot, five limbs, and a lower one on the right that can carry a swing
  const trunk = B(C([236, 632, 1], [284, 602], [308, 530], [312, 430, 1], [384, 430, 1], [388, 530], [412, 602], [462, 632, 1], [404, 628], [350, 644], [292, 628]))
  const limbs = [['336,470 270,356 180,296 78,276', [27, 23, 17, 9]], ['366,470 440,402 540,374 646,380', [27, 23, 18, 10]], ['336,450 300,310 232,196 186,84', [26, 20, 14, 8]], ['348,450 352,290 344,170 356,56', [26, 19, 13, 8]], ['360,450 430,300 500,206 536,92', [26, 20, 14, 8]]]
  const twigs = [['190,300 122,226 98,150', [13, 11, 8]], ['276,268 210,232 160,178', [12, 10, 7]], ['346,220 398,150 420,76', [12, 10, 7]], ['350,250 296,176 284,96', [12, 10, 7]], ['440,290 540,262 622,196', [13, 11, 8]], ['500,212 566,166 606,112', [11, 9, 7]]]
  const limbB = ['366,470 430,394 520,322 622,282', [27, 23, 18, 10]] // in winter the low limb is held higher
  // the low limb goes out to the right in spring, is hidden by the full crown in summer, and rises in autumn and winter
  const tree = how => { const bare = how === 'winter', low = { spring: [limbs[1]], summer: [] }[how] ?? [limbB]; bold(() => r('B', union(trunk, ...[limbs[0], ...low, ...limbs.slice(2), ...(bare ? twigs : [])].map(([p, w]) => T(p, w)))), 3); for (const t of ['334,480 330,540 318,596', '362,470 364,540 376,600', '348,500 346,560 350,612']) ink(O(t), 4) }
  const lines = { spring: ['-10,520 160,486 380,520 700,470', '-10,590 200,568 460,590 700,562'], summer: ['-10,452 200,520 460,500 700,430', '-10,574 220,604 460,580 700,592'], autumn: ['-10,430 150,470 400,540 700,486', '-10,610 240,580 480,574 700,600'], winter: ['-10,520 130,440 290,512 500,446 700,520', '-10,590 200,568 460,590 700,562'] }
  const panel = (name, x, y, earth, hill, back, front) => at(name, x, y, 1, 0, () => { const f = Q(0, 0, 690, 690); r('K', f); within(f, () => { back(); pen(5, () => { land(hill, lines[name][0], 700); land(earth, lines[name][1], 700) }); tree(name); front() }); ink(f, 13) })
  // the crown: seven full clumps, the nearer over the farther; k = 0 soft and round, 1 ragged, as the leaves of autumn
  const clumps = [[348, 124, 112, 86, 9, 0], [214, 138, 112, 80, 9, 10], [478, 138, 112, 80, 9, 5], [132, 252, 86, 74, 8, 0], [562, 248, 86, 74, 8, 20], [268, 254, 104, 74, 9, 12], [436, 252, 108, 76, 9, 0]]
  const crown = (colors, k, list = clumps) => at('crown', 0, 0, 1, 0, () => bold(() => { for (const [i, [x, y, a, b, n, t]] of list.entries()) { const m = k ? n + 4 : n; r(colors[i], B(C(...Array.from({ length: m * 3 }, (_, j) => { const u = (j / 3 * 360 / m + t) * Math.PI / 180, q = (k ? [.92, 1, 1.15] : [.92, 1.08, 1.08])[j % 3]; return [x + a * q * Math.cos(u), y + b * q * Math.sin(u), k ? j % 3 !== 1 : j % 3 === 0] })))) } }, 3))
  const places = [[162, 124], [256, 120], [434, 122], [530, 124], [105, 252], [597, 250], [246, 256], [386, 262], [480, 246]]
  // three blades of grass that do not meet
  const blades3 = (x, y) => { ink(O([[x - 15, y - 1], [x - 18, y - 12], [x - 26, y - 20]]), 5); ink(O([[x, y], [x + 1, y - 14], [x - 2, y - 27]]), 5); ink(O([[x + 15, y - 1], [x + 17, y - 11], [x + 25, y - 18]]), 5) }

  // spring: every clump is in flower; a swing hangs from the low limb
  panel('spring', 40, 40, 'M', 'G', () => {}, () => {
    at('swing', 0, 0, 1, 0, () => { for (const [x, y] of [[458, 414], [542, 396]]) { ink(L([[x, y], [x, 560]]), 8); dot(x, y + 3, 11, 9) } bold(() => r('O', Q(432, 552, 136, 34)), 3) })
    crown('SPMSSMP', 0); at('bough', 0, 0, 1, 0, () => crown('P', 0, [[652, 356, 72, 56, 8, 10]]))
    // every blossom lies whole on its clump and has a dark heart
    at('blossomB', 0, 0, 1, 0, () => { for (const [i, [x, y, c]] of [...places.map(([x, y], i) => [x, y, 'SSPPPPPSS'[i]]), [634, 356, 'S']].entries()) { r(c, B(Array.from({ length: 20 }, (_, j) => { const p = pol(x, y, [27, 36, 40, 36][j % 4], j * 18 - 90 + i * 17); if (j % 4 === 0) p.corner = true; return p })), 5); dot(x, y, 6) } })
    for (const [i, [x, h, c]] of [[82, 160, 'R'], [198, 128, 'Y']].entries()) at('tulipA', x, 700, 1, 0, () => bold(() => { r('G', B(C([-19, 20, 1], [-18, -h * .5], [-19, -h, 1], [19, -h, 1], [19, -h * .5], [19, 20, 1]))); if (!i) r('G', B(C([-10, 20, 1], [-58, -44], [-62, -h * .8, 1], [-26, -h * .5], [-10, -20, 1]))); r('G', B(C([10, 20, 1], [58, -40], [i ? 68 : 60, -h * .76, 1], [24, -h * .5], [10, -20, 1]))); r(c, B(C([-46, -h - 80, 1], [-22, -h - 54], [0, -h - 92, 1], [22, -h - 54], [46, -h - 80, 1], [48, -h - 20], [0, -h + 10], [-48, -h - 20]))) }, 2)) })

  // summer: the crown is green, the first apples are picked
  panel('summer', 770, 40, 'G', 'M', () => at('sunny', 0, 0, 1, 0, () => r('Y', E(690, 0, 88))), () => {
    // the full crown: six round clumps
    hide(() => at('foliage', 0, 0, 1, 0, () => { const dome = billows(Array.from({ length: 14 }, (_, i) => [346 + 292 * Math.cos(i * Math.PI / 6.5), 238 - 180 * Math.sin(i * Math.PI / 6.5)]), .3); bold(() => r('G', dome), 3)
      within(dome, () => { for (const [i, [y, n, o]] of [[300, 6, 0], [175, 6, 58]].entries()) { const w = 760 / n, e = Array.from({ length: n + 1 }, (_, j) => [-60 + o - 20 * i + j * w, y - (i ? 26 : 70) * ((-60 + o + j * w - 346) / 300) ** 2]); r(i % 2 ? 'G' : 'M', billows([[-120, -40], [-120, e[0][1]], ...e.map(([x, v]) => [x, v]), [900, e.at(-1)[1]], [900, -40]].map((p, k, l) => k > 1 && k < l.length - 3 ? p : [...p, 0]), .26)) } }); ink(dome, 7) }))
    crown('GGMMGM', 0, [[212, 160, 142, 106, 10, 0], [488, 156, 142, 108, 10, 8], [350, 122, 132, 98, 9, 4], [134, 278, 104, 88, 8, 0], [350, 294, 160, 96, 11, 12], [564, 276, 104, 88, 8, 20]])
    for (const t of ['116,122 136,94 168,86', '300,74 326,56 358,58', '534,92 566,98 586,124', '70,300 86,326 114,332', '280,318 306,346 346,350', '404,336 432,320 446,292', '590,330 614,312 622,284']) ink(O(t), 4)
    const appleD = (x, y, q) => { bold(() => r('R', E(x, y, q)), 2); ink(O([[x, y - q + 4], [x + 3, y - q - 10], [x + 12, y - q - 17]]), 6); ink(O([[x - q * .5, y - q * .1], [x - q * .2, y - q * .5]]), 4) }
    at('redapple', 0, 0, 1, 0, () => { for (const [x, y] of [[172, 146], [350, 124], [522, 148], [232, 238], [462, 234], [130, 262], [350, 276]]) appleD(x, y, 21) })
    at('lastapple', 0, 0, 1, 0, () => appleD(570, 264, 21))
    at('picked', 0, 0, 1, 0, () => { for (const [x, y] of [[484, 476], [610, 476], [547, 464]]) appleD(x, y, 41); appleD(146, 622, 30); appleD(214, 632, 30) })
    at('trug', 547, 650, 1.16, 0, () => { const w = y => 68 + 18 * -y / 120; bold(() => { for (const [i, y] of [-116, -70, -32].entries()) r('SOS'[i], P([[-w(y), y], [w(y), y], [w([-70, -32, 8][i]), [-70, -32, 8][i]], [-w([-70, -32, 8][i]), [-70, -32, 8][i]]])) }, 3); bold(() => r('B', RR(-98, -140, 196, 34, 12)), 3) })
    at('butterflyA', 92, 500, .96, -14, () => { bold(() => { for (const f of [1, -1]) { r('Y', B(C([f * 7, -6, 1], [f * 20, -42], [f * 50, -56], [f * 68, -40], [f * 58, -10], [f * 30, 2]))); r('O', B(C([f * 7, 6, 1], [f * 30, 6], [f * 48, 16], [f * 46, 42], [f * 24, 44]))) } }, 1)
      ink(E(0, 4, 7, 25), 2, true); ink(E(0, -28, 9, 8), 2, true); ink(O('-4,-34 -10,-52 -22,-62'), 4); ink(O('4,-34 10,-52 22,-62'), 4); dot(-23, -63, 4); dot(23, -63, 4) })
    blades3(64, 646); blades3(404, 678) })

  // autumn: the leaves turn and come down, the pumpkins are ripe
  panel('autumn', 40, 770, 'G', 'M', () => {}, () => {
    // the crown again, its edges now pointed leaves; the clumps turn one after the other
    const points = (list, k) => B(C(...list.slice(0, -1).flatMap(([x, y, h = k], i) => { const [u, v] = list[i + 1], q = (s, d) => [x + (u - x) * s - (v - y) * d * h, y + (v - y) * s + (u - x) * d * h]; return h ? [[x, y, 1], q(.2, .62), [...q(.56, 1.15), 1], q(.86, .56)] : [[x, y, 1]] }), [...list.at(-1).slice(0, 2), 1]))
    hide(() => at('turned', 0, 0, 1, 0, () => { const dome = points(Array.from({ length: 18 }, (_, i) => [346 + 284 * Math.cos(i * Math.PI / 8.5), 232 - 168 * Math.sin(i * Math.PI / 8.5)]), .42); bold(() => r('R', dome), 3)
      within(dome, () => { for (const [i, [y, n, o]] of [[322, 6, 89], [232, 7, 100], [138, 6, 120]].entries()) { const w = 760 / n, e = Array.from({ length: n + 1 }, (_, j) => [-60 + o - 20 * i + j * w, y - (i ? 26 : 70) * ((-60 + o + j * w - 346) / 300) ** 2]); r('OYR'[i], points([[-120, -40, 0], [-120, e[0][1], 0], ...e.map(([x, v], k) => k < n ? [x, v] : [x, v, 0]), [900, e.at(-1)[1], 0], [900, -40, 0], [-120, -40]], .36)) } }); ink(dome, 7) }))
    at('leafcrown', 0, 0, 1, 0, () => bold(() => { for (const [c, x, y, a, b, n, t] of [['R', 214, 154, 134, 98, 12, 0], ['R', 484, 154, 134, 100, 12, 8], ['O', 350, 116, 124, 86, 11, 4], ['O', 136, 270, 104, 88, 10, 0], ['Y', 350, 284, 158, 104, 13, 12], ['O', 560, 270, 104, 88, 10, 20]])
      r(c, B(C(...Array.from({ length: n * 3 }, (_, j) => { const u = (((j / 3 | 0) + [0, .42, .8][j % 3]) * 360 / n + t) * Math.PI / 180, q = [.92, 1.06, 1.13][j % 3]; return [x + a * q * Math.cos(u), y + b * q * Math.sin(u), j % 3 !== 1] })))) }, 3))

    for (const [x, y, l] of [[190, 90, 40], [170, 150, 34], [340, 70, 38], [380, 110, 36], [520, 104, 40], [100, 250, 38], [144, 296, 34], [300, 262, 40], [392, 268, 40], [346, 310, 36], [546, 252, 38], [590, 294, 36]]) ink(O([[x + (346 - x) * .03, y], [x + 2, y + l * .5], [x, y + l]]), 4)
    const leaf1 = (x, y, a, c) => at('one', x, y, 1, a, () => { ink(L('0,36 0,-10'), 6); r(c, B(C([0, 10, 1], [30, -12], [36, -42], [0, -84, 1], [-36, -42], [-30, -12]))); ink(L('0,-6 0,-50'), 4) })
    at('fallen', 0, 0, 1, 0, () => bold(() => { for (const q of [[52, 410, 150, 'R'], [128, 484, 200, 'O'], [226, 500, 165, 'Y'], [614, 432, 206, 'R']]) leaf1(...q) }, 2))
    at('onleaf', 0, 0, 1, 0, () => { for (const [x, y, a, c] of [[54, 76, 24, 'Y'], [644, 72, -22, 'O']]) at('single', x, y, .82, a, () => { ink(L('0,32 0,-10'), 7); r(c, B(C([0, 10, 1], [30, -12], [36, -42], [0, -84, 1], [-36, -42], [-30, -12])), 7); ink(L('0,-6 0,-50'), 5) }) })
    at('squash', 508, 668, 1.18, 0, () => { bold(() => { r('G', B(C([-22, -122, 1], [-17, -158], [-34, -186, 1], [8, -198, 1], [21, -160], [24, -122, 1]))); const s = B(C([0, -128, 1], [44, -146], [92, -130], [118, -72], [96, -14], [48, 6], [0, 9], [-48, 6], [-96, -14], [-118, -72], [-92, -130], [-44, -146])); r('O', s); within(s, () => { r('Y', E(0, -66, 70, 98)); r('O', E(0, -66, 30, 98)) }); ink(s, 7) }, 4) })
    at('gourdlet', 610, 672, 1.06, 0, () => { ink(O('0,-78 1,-90 5,-100'), 10); bold(() => r('R', E(0, -40, 58, 42)), 3); at('rib', 0, 0, 1, 0, () => r('Y', E(0, -40, 25, 41))) })
    bold(() => { leafD('ground', 'maple', 184, 684, 70, -30, 'R', 0); leafD('ground', 'oak', 58, 680, 66, 14, 'O', 0) }, 2) })

  // winter: bare limbs with snow on them, a snowman, a small fir
  panel('winter', 770, 770, 'M', 'P', () => {}, () => {
    // the snow lies along the upper side of a limb and hangs over it in soft waves
    const snow = ([p, w], a, e, h, f) => { const up = [], lo = [], N = 8; for (let k = 0; k <= N; k++) { const u = a + (e - a) * k / N, { p: q, t: v } = along(p, u), z = Math.hypot(...v), W = Math.max(8, along(w.map((s, j) => [j * 100, s]), u).p[1]), nx = -v[1] / z * f, ny = v[0] / z * f, g = k % N ? Math.sin(Math.PI * k / N) ** .3 * (k % 2 ? 1.06 : .94) : 0, d = k % N ? W * (k % 2 ? .1 : .9) : W * .8; up.push([q[0] + nx * (W * .8 + h * g), q[1] + ny * (W * .8 + h * g)]); if (k && k < N) lo.push([q[0] + nx * d, q[1] + ny * d]) } bold(() => r('M', B([...up, ...lo.reverse()]), 5), 1) }
    at('limbsnow', 0, 0, 1, 0, () => { bold(() => r('M', B('200,298! 212,274 242,262 270,276 294,304 308,346! 296,368 280,352 264,330 246,332 230,314 214,314'), 5), 1); snow(limbB, .26, .94, 21, -1); snow(twigs[4], .24, 1, 27, -1) })
    for (const t of ['190,664 230,656 268,662', '440,668 400,660 360,668', '40,668 70,660 96,666']) ink(O(t), 4)
    at('youngfir', 116, 640, 1, 0, () => { bold(() => { r('B', Q(-17, -40, 34, 40)); for (const [i, [y, a, t]] of [[-34, 86, -140], [-98, 66, -192], [-150, 46, -244]].entries()) r(i % 2 ? 'M' : 'G', P([[0, t], [a, y], [a * .5, y - 8], [a * .3, y + 12], [0, y - 4], [-a * .3, y + 12], [-a * .5, y - 8], [-a, y]])) }, 2) })
    at('snowmanA', 556, 672, .84, 0, () => { at('twigarm', 0, 0, 1, 0, () => { for (const f of [-1, 1]) bold(() => r('B', union(T([[f * 56, -106], [f * 88, -150], [f * 108, -200]], [20, 19, 16]), T([[f * 90, -150], [f * 126, -160]], [14, 12]))), 2) })
      bold(() => { r('S', B('0,-160 66,-138 88,-76 66,-16 0,0 -66,-16 -88,-76 -66,-138')); r('S', E(0, -200, 58, 52)) }, 4); bold(() => { r('R', B(C([-54, -172, 1], [0, -152], [54, -172, 1], [62, -134, 1], [0, -108], [-62, -134, 1]))); r('R', B(C([18, -118, 1], [46, -122, 1], [60, -84], [74, -44, 1], [62, -50, 1], [54, -38, 1], [43, -47, 1], [32, -36, 1], [26, -80]))); at('scarfknot', 0, 0, 1, 0, () => r('R', E(32, -128, 21, 19))) }, 2)
      bold(() => { r('G', P('-42,-256 -46,-326 46,-326 42,-256')); r('G', RR(-76, -264, 152, 36, 15)) }, 3)
      r('O', P('14,-202 10,-154 -76,-178')); dot(-22, -214, 6); dot(28, -214, 6); dot(-14, -78, 7); dot(-14, -42, 7) })
    for (const [x, y, q] of [[66, 66, 26], [280, 40, 22], [446, 36, 22], [628, 60, 26], [48, 420, 24], [230, 440, 24]]) flake(x, y, q, 5) })
  // the knot in the middle of the frames
  bold(() => at('knot', 0, 0, 1, 0, () => { each(4, i => r(['P', 'G', 'O', 'S'][i], PET(750, 750, i * 90 - 135, 0, 76, 56, .55))); r('Y', E(750, 750, 28)) }), 3)
}),
scene('kitehill', 'Kite Hill in March', () => {
  bg('K')
  pen(5, () => { r('Y', E(1344, 170, 92)); at('cloud', 930, 200, .84, 0, () => { r('S', billows([[196, 44], [178, -36], [84, -80], [-46, -88], [-146, -40], [-170, 44]], .36)); ink(O('-104,-14 -66,-38 -26,-18'), 5); ink(O('28,-6 70,-30 108,-10'), 5) })
    land('L', '-10,960 240,890 520,980 800,930 1060,960 1300,900 1510,960'); land('M', '-10,1070 220,1010 520,1060 860,1030 1200,960 1510,1062') })
  // the windmill on its hill, sails full of wind
  pen(5, () => at('mill', 1290, 1074, .88, 0, () => {
    const tower = P('-82,0 -27,-250 27,-250 82,0'); bold(() => { r('S', tower); r('R', B(C([-34, -262, 1], [-32, -292], [0, -344, 1], [32, -292], [34, -262, 1]))) }, 1.5); within(tower, () => { r('O', Q(-90, -86, 180, 34)) }); ink(tower, 5); r('B', ARCH(-22, -64, 44, 64)); r('Y', ARCH(-17, -160, 34, 48))
    each(4, i => at('sail', 0, -248, 1, 45 + i * 90, () => { r(i % 2 ? 'Y' : 'O', P('4,-66 54,-66 54,-222 4,-222')); each(2, j => ink(L([[4, -118 - j * 52], [54, -118 - j * 52]]), 4)); ink(L('0,-34 0,-228'), 7) })); r('B', E(0, -248, 25)) }))

  land('G', '-10,1190 260,1150 620,1200 980,1150 1510,1110')
  // the way up to the mill
  pen(5, () => { r('S', B(C([1226, 1131, 1], [1262, 1128, 1], [1236, 1172], [1130, 1220], [1060, 1290], [1080, 1390], [1060, 1540, 1], [820, 1540, 1], [900, 1400], [940, 1290], [1060, 1202], [1190, 1160]))); treeSA(488, 1184, .82)
    // the other tree is a tall one with a single crown
    at('poplar', 926, 1216, 1, 0, () => { bold(() => r('B', B(C([-44, 0, 1], [-20, -40], [-16, -150, 1], [16, -150, 1], [20, -40], [48, 0, 1], [0, -8]))), 3); ink(O('-2,-100 -4,-70 -2,-34'), 4)
      const s = B(Array.from({ length: 39 }, (_, i) => { const u = (i / 3 * 360 / 13 - 90) * Math.PI / 180, q = i % 3 ? 1.06 : .93, z = [92 * q * Math.cos(u) * (1 + .22 * Math.sin(u)), -228 + 136 * q * Math.sin(u)]; if (i % 3 === 0) z.corner = true; return z })); bold(() => r('G', s), 3)
      for (const [x, y] of [[-10, -312], [-40, -250], [32, -264], [-4, -200], [-52, -164], [50, -180]]) ink(O([[x - 16, y + 6], [x - 6, y - 5], [x + 2, y + 5], [x + 14, y - 4]]), 4) }) }); for (const [x, y] of [[560, 1236], [1330, 1180], [790, 1290], [1190, 1270]]) ink(O([[x - 30, y + 4], [x, y - 4], [x + 34, y + 2]]), 4)
  // a child who flies the kite, seen from behind: one arm up, bent at the elbow, the line in the mitten; the other hangs a little out for balance; the end of the scarf lies down the back
  const kid = () => at('child', 206, 1228, 1.12, 0, () => {
    const coat = B(C([-28, -254, 1], [28, -254, 1], [64, -250], [92, -270], [102, -302], [100, -346, 1], [150, -346, 1], [155, -288], [142, -242], [108, -208], [64, -182, 1], [62, -150], [76, -92, 1], [0, -80], [-62, -90, 1], [-56, -150], [-60, -186, 1], [-86, -152], [-94, -106, 1], [-140, -112, 1], [-134, -154], [-106, -204], [-62, -242]))
    bold(() => {
      for (const f of [1, -1]) at('boot', 0, 0, [f, 1], 0, () => r('Y', B(C([10, -48, 1], [50, -48, 1], [52, -22], [62, -8], [58, 6], [12, 6], [8, -8]))))
      at('trousers', 0, 0, 1, 0, () => r('B', B(C([-54, -120, 1], [54, -120, 1], [52, -40, 1], [8, -40, 1], [0, -72, 1], [-8, -40, 1], [-52, -40, 1]))))
      at('fist', 0, 0, 1, 0, () => r('L', B(C([102, -338, 1], [94, -366], [98, -398], [124, -410], [150, -400], [158, -370], [148, -338, 1]))))
      at('mitten', 0, 0, 1, 0, () => r('L', B(C([-142, -118, 1], [-150, -84], [-142, -56], [-118, -46], [-98, -58], [-92, -84], [-92, -112, 1]))))
      at('coat', 0, 0, 1, 0, () => r('R', coat))
      at('hair', 0, 0, 1, 0, () => r('B', B(C([-54, -340, 1], [54, -340, 1], [58, -292], [44, -244, 1], [0, -230], [-44, -244, 1], [-58, -292]))))
      at('scarf', 0, 0, 1, 0, () => { r('O', B(C([-14, -230, 1], [30, -230, 1], [36, -186], [56, -126, 1], [10, -112, 1], [-6, -170]))); r('O', B(C([-48, -262, 1], [0, -246], [48, -262, 1], [54, -220, 1], [0, -200], [-54, -220, 1]))) })
      at('cap', 0, 0, 1, 0, () => { r('L', B(C([-62, -326, 1], [-58, -372], [0, -406], [58, -372], [62, -326, 1], [0, -308]))); r('Y', E(0, -412, 22)) })
    }, 4)
    // the thumb closes over the line
    ink(O('101,-366 122,-376 138,-368 134,-353'), 5)
    ink(O('-38,-341 0,-334 38,-341'), 5); for (const t of ['-24,-296 -26,-276 -20,-258', '0,-290 0,-270 1,-254', '24,-296 26,-276 20,-258']) ink(O(t), 4)
    at('stripe', 0, 0, 1, 0, () => r('Y', P('-1,-154 47,-166 56,-126 10,-112'), 7)); for (const [x, y] of [[14, -112], [27, -116], [40, -120], [53, -124]]) ink(L([[x, y], [x + 5, y + 17]]), 6)
    ink(O('112,-262 122,-254 136,-254'), 4); ink(O('-116,-152 -108,-144 -98,-142'), 4); ink(L('-20,-120 -20,-98'), 4) })
  const kx = 404, ky = 440, turn = -27, K = 1.36, on = (x, y) => { const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180); return [kx + K * (x * c - y * s), ky + K * (x * s + y * c)] }
  // the line runs from the middle of the kite, behind it, down to the reel in the child's hand
  ink(O([on(0, -70), [338, 620], [338, 730], [346, 800]]), 7); kid()
  // the great kite: a border of colored fields, four sails, a sun in the middle and a heart
  at('kite', kx, ky, K, turn, () => { const V = [[0, -310], [226, -70], [0, 330], [-226, -70]], d = t => V.map(([x, y]) => [x * t, -70 + (y + 70) * t]), mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], out = d(1), inn = d(.8)
    ink(P(out), 20)
    each(4, i => { const n = i === 1 || i === 2 ? 6 : 5; each(n, j => r((i + j) % 2 ? 'L' : 'Y', P([mix(out[i], out[(i + 1) % 4], j / n), mix(out[i], out[(i + 1) % 4], (j + 1) / n), mix(inn[i], inn[(i + 1) % 4], (j + 1) / n), mix(inn[i], inn[(i + 1) % 4], j / n)]))) })
    // four plain sails between the two spars, the disc with a flower on their crossing
    at('sails', 0, 0, 1, 0, () => each(4, i => r(i % 2 ? 'O' : 'R', P([inn[i], inn[(i + 1) % 4], [0, -70]]), 7)))
    at('disc', 0, 0, 1, 0, () => { bold(() => r('L', E(0, -70, 104)), 2); each(8, i => r(i % 2 ? 'O' : 'Y', PET(0, -70, i * 45 - 90, 14, 86, 56, .6), 5)); r('R', E(0, -70, 30)) }); ink(P(inn), 5) })
  // the long tail: it falls, swings to the front and flies away with the wind
  const [tx, ty] = on(0, 330), tail = [[tx, ty], [tx + 56, ty + 40], [tx + 140, ty + 32], [tx + 206, ty - 50], [tx + 236, ty - 180], [tx + 296, ty - 310], [tx + 410, ty - 370], [tx + 530, ty - 330], [tx + 640, ty - 256], [tx + 790, ty - 280]]
  // the bank before it all: daffodils and long grass that lean with the wind
  const daff = (x, y, k, a, v, foot = x) => { const g = k[0] < 0 ? -1 : 1; bold(() => r('M', T(v ? [[x - 50 * g, y - 6], [x - 84 * g, y - 8], [x - 104 * g, y + 22], [x - 102 * g, y + 90], [foot, 1580]] : [[x, y + 10], [(x + foot) / 2 - 6, y + 110], [foot, 1580]], v ? [16, 16, 16, 16, 16] : [16, 16, 17])), 2); at('daff', x, y, k, a, () => { bold(() => {
    if (v === 0) { each(6, i => r('Y', PET(0, 0, i * 60 + 8, 20, 108, 78, .6))); r('O', B(Array.from({ length: 16 }, (_, i) => pol(0, 0, i % 2 ? 38 : 47, i * 22.5)))) }
    // from the side: the petals stand up and down behind the trumpet, whose frilled mouth opens to the right
    if (v === 1) { at('back', 0, 0, 1, 0, () => r('Y', PET(-6, 0, 180, 0, 84, 60, .6))); for (const q of [-118, 118, -78, 78]) r('Y', PET(-4, 0, q, 0, 104, 62, .6)); r('O', B(C([-22, -20, 1], [24, -28], [72, -46, 1], [72, 46, 1], [24, 28], [-22, 20, 1]))); r('R', B(Array.from({ length: 16 }, (_, i) => { const p = pol(0, 0, i % 2 ? 48 : 60, i * 22.5); return [78 + p[0] * .42, p[1]] }))) } }, 3)
    if (!v) for (let i = 0; i < 6; i++) ink(L([pol(0, 0, 17, i * 60), pol(0, 0, 28, i * 60)]), 4) }) }
  bold(() => at('grass', 0, 0, 1, 0, () => { for (const [x, tx1, ty1, w] of [[30, 84, 1396, 38], [212, 180, 1420, 34], [392, 440, 1410, 36], [830, 872, 1410, 36], [930, 990, 1420, 36], [1240, 1268, 1396, 34], [1470, 1530, 1370, 38]]) bladeB('M', x, tx1, ty1, w) }), 2)
  // open flowers of different size and turn, two seen from the side that look away from each other, one still in bud
  daff(238, 1376, 1.16, -14, 0, 226); daff(508, 1426, [-.84, .84], -10, 1, 630); daff(762, 1322, [.86, .94], 18, 0, 736); daff(1332, 1318, [1.2, 1.1], -8, 0, 1336); daff(1130, 1420, .84, -6, 1, 1018)
  at('daffbud', 930, 1400, 1, 14, () => { bold(() => { r('M', T([[0, 30], [6, 110], [34, 220]], [16, 16, 17])); r('Y', B('0,-112! 34,-62 36,-10 0,20 -36,-10 -34,-62')); r('G', B('-38,-12! -14,-34 2,-10! 18,-34 40,-14! 30,30 0,52 -28,30')) }, 3); ink(O('4,-92 -8,-66 -6,-44'), 4) })
  ink(O(tail), 8)
  for (const [i, u] of [.165, .4, .57, .745, .92].entries()) { const { p, t: v } = along(tail, u), a = Math.atan2(v[1], v[0]) * 180 / Math.PI + 90 + [6, -8, 6, -6, 8, -4][i]; tailbowB(...p, [.8, .8, .8, .8, .84][i], a, ['R', 'L', 'G', 'O', 'R'][i], ['Y', 'R', 'S', 'Y', 'Y'][i], 0) }
}),
scene('summerfair', 'Summer Fairground', () => {
  bg('K'); pen(5, () => { r('Y', E(150, 420, 80)); cloud(1300, 150, .8, 'S', 0); ink(O('1244,150 1270,132 1296,144'), 4); land('M', '-10,1060 300,1010 800,1050 1510,1000'); })
  // the great wheel on its two legs, which stand free on the grass
  const X = 854, Y = 560, q = 404, step = i => i * 45 + 22.5
  land('G', '-10,1160 400,1120 900,1150 1510,1110')
  // the rear pair of legs, seen between the front ones; the spokes, on which both rings are fixed
  hide(() => at('rear', 0, 0, 1, 0, () => bold(() => { for (const f of [-1, 1]) r('U', P([[X + f * 2, Y + 40], [X + f * 30, Y + 40], [X + f * 92, 1180], [X + f * 28, 1180]])) }, 3)))
  at('spoke', 0, 0, 1, 0, () => each(8, i => at('one', X, Y, 1, step(i), () => r('S', Q(50, -17, q - 60, 34), 6))))
  pen(6, () => bold(() => { r('Y', annulus(X, Y, q + 18, q + 18, q - 24, q - 24)); r('O', annulus(X, Y, q * .56 + 17, q * .56 + 17, q * .56 - 17, q * .56 - 17)) }, 3))
  each(8, i => dot(...pol(X, Y, q - 3, i * 45), 11))
  bold(() => { for (const f of [-1, 1]) r('L', P([[X - f * 18, Y], [X + f * 44, Y], [X + f * 146, 1190], [X + f * 80, 1190]])) }, 4)
  bold(() => r('R', E(X, Y, 78)), 4); r('Y', STAR(X, Y, 60))
  // every cabin hangs by two rods from a pin on the rim; each is painted in its own way
  const car = (x, y, c, c2, v) => at('car', x, y, .86, 0, () => { bold(() => { r('S', Q(-54, 76, 108, 64)) ; const s = B(C([-72, 136, 1], [72, 136, 1], [62, 186], [32, 208], [0, 212], [-32, 208], [-62, 186])); r(c, s)
      r(c, v % 2 ? B(C([-84, 82, 1], [-50, 44], [0, 28], [50, 44], [84, 82, 1], [42, 92], [0, 96], [-42, 92])) : P('-84,88 -44,36 44,36 84,88')) }, 3); ink(L([[0, 94], [0, 136]]), 6)
    if (v === 0) at('mark', 0, 0, 1, 0, () => r('Y', STAR(0, 173, 33, 5, .6), 5)); if (v === 1) { ink(O('-48,158 0,164 48,158'), 5); ink(O('-34,184 0,188 34,184'), 5) } if (v === 2) at('mark', 0, 0, 1, 0, () => r('Y', B('0,157! 12,143 31,147 34,164 17,184 0,200! -17,184 -34,164 -31,147 -12,143'), 5)); if (v === 3) for (const u of [-26, 26]) ink(L([[u, 152], [u * .9, 194]]), 5)
    if (v === 4) for (const [u, w] of [[-34, 154], [0, 166], [34, 154]]) dot(u, w, 8); if (v === 5) ink(O('-46,164 -30,176 -15,160 0,176 15,160 30,176 46,164'), 5); if (v === 6) at('mark', 0, 0, 1, 0, () => r('Y', P('0,144 34,172 0,200 -34,172'), 5)); if (v === 7) at('mark', 0, 0, 1, 0, () => r('Y', E(0, 173, 25), 5))
    ink(L('0,0 -40,44'), 8); ink(L('0,0 40,44'), 8); bold(() => r('S', E(0, 0, 21)), 3) })
  each(8, i => car(...pol(X, Y, q - 3, step(i)), ['R', 'U', 'O', 'G'][i % 4], 'Y', i))
  // the big top on the left
  at('tent', 112, 1190, .9, 0, () => { bold(() => { each(6, i => { const a = -210 + i * 70, b = a + 70; r(i % 2 ? 'S' : 'R', P([[a, -240], [b, -240], [b, 0], [a, 0]])) })
      each(6, i => { const a = -252 + i * 84, b = a + 84; r(i % 2 ? 'S' : 'R', [['M', 0, -470], ['C', a * .3, -390, a * .7, -320, a, -280], ['L', a, -250], ['C', a + 6, -190, b - 6, -190, b, -250], ['L', b, -280], ['C', b * .7, -320, b * .3, -390, 0, -470], ['Z']]) }) }, 4)
    bold(() => r('Y', B('0,-470! 0,-600! 50,-576 110,-594! 90,-556 110,-520! 50,-512 8,-530!')), 3); bold(() => { r('U', B('0,-180! 50,-90 74,0! -74,0! -50,-90')) }, 3); r('Y', B('0,-180! 10,-90 -20,-30 -74,0! -50,-90')); r('Y', B('0,-180! -10,-90 20,-30 74,0! 50,-90')) })
  // a path winds from the front to the wheel and the tent
  turf('G', -20, 640, 1430, 50, 58); turf('G', 760, 1530, 1424, 50, 58)
  r('S', B(C([766, 1200, 1], [942, 1200, 1], [934, 1270], [860, 1336], [806, 1410], [836, 1530, 1], [560, 1530, 1], [586, 1436], [660, 1350], [740, 1280])))
  // a low platform with a step, where the riders get on
  bold(() => { r('B', P('704,1156 1004,1156 1004,1202 704,1202')); r('S', P('778,1156 930,1156 948,1220 760,1220')) }, 3); ink(L('769,1188 939,1188'), 5)
  // a sweets cart with a striped roof stands in front
  at('cart', 1296, 1440, .85, 0, () => {
    bold(() => { r('O', Q(-186, -440, 42, 270)); r('O', Q(144, -440, 42, 270)); r('S', Q(-158, -450, 316, 270)) }, 4)
    // popcorn, candy floss and toffee apples in the window
    at('pop', -98, -180, 1.12, 0, () => { bold(() => { r('Y', B(C([-46, -80, 1], [-60, -106], [-36, -128], [-10, -122], [10, -140], [40, -122], [58, -104], [46, -80, 1]))); r('R', P('-46,-80 46,-80 34,0 -34,0')) }, 3); ink(O('-24,-104 -8,-112 4,-102'), 5) })
    for (const [x, u, c] of [[104, -16, 'L'], [18, 8, 'P']]) { bold(() => r(c, union(B(Array.from({ length: 14 }, (_, i) => pol(x, u - 304, i % 2 ? 45 : 38, i * 180 / 7 + x))), P([[x - 21, u - 280], [x + 21, u - 280], [x + 8, -190], [x - 8, -190]]))), 3); ink(O([[x - 26, u - 306], [x - 20, u - 322], [x - 6, u - 330]]), 5); at('paper', 0, 0, 1, 0, () => bold(() => r('O', B(C([x - 27, u - 274, 1], [x, u - 264], [x + 27, u - 274, 1], [x + 10, -190, 1], [x - 10, -190, 1]))), 3)) }
    bold(() => { r('R', Q(-180, -180, 360, 130)); r('Y', Q(-198, -204, 396, 38)) }, 5); each(4, i => ink(L([[-108 + i * 72, -164], [-108 + i * 72, -52]]), 5)); bold(() => r('Y', RR(-86, -146, 172, 66, 16)), 2); each(3, i => r(['P', 'S', 'P'][i], STAR(-48 + i * 48, -112, 25, 5, .55), 4))
    bold(() => each(5, i => { const a = -205 + i * 82, b = a + 82; r(i % 2 ? 'S' : 'U', [['M', a * .8, -540], ['L', b * .8, -540], ['L', b, -430], ['C', b, -384, a, -384, a, -430], ['Z']]) }), 5)
    bold(() => { for (const x of [-120, 120]) { r('Y', E(x, -34, 78)) } }, 4); for (const x of [-120, 120]) { each(8, i => ink(L([pol(x, -34, 34, i * 45), pol(x, -34, 60, i * 45)]), 6)); r('R', E(x, -34, 22), 6) } })

  // a rail fence at the front; every balloon has its own string, tied round the top rail
  at('rail', 0, 0, 1, 0, () => { bold(() => { r('B', P('-20,1262 440,1273 440,1319 -20,1310')); r('B', P('-20,1376 440,1382 440,1426 -20,1422')); for (const x of [66, 436]) r('S', B(C([x - 32, 1530, 1], [x - 30, 1232, 1], [x, 1206], [x + 30, 1232, 1], [x + 32, 1530, 1]))) }, 4); for (const t of ['130,1398 200,1406 270,1400', '58,1270 62,1330 56,1390', '444,1262 438,1320 446,1376']) ink(O(t), 4) })
  { const list = [[302, 766, 'U', .92, -5, 144], [326, 884, 'Y', .8, 6, 354], [204, 962, 'R', .92, -9, 212], [434, 1036, 'G', .84, 4, 284]], foot = ([x, y, , k, a]) => { const s = a * Math.PI / 180, v = 116 * k; return [x - v * Math.sin(s), y + v * Math.cos(s)] }
    for (const e of list) { const f = foot(e); ink(O([f, [f[0] * .6 + 436 * .4 - 6, f[1] * .5 + 1250 * .5], [436, 1254]]), 5) }
    // the bow that ties them: two loops, two tails, a knot
    at('sash', 436, 1262, 1, 0, () => { bold(() => { r('R', B(C([-2, 8, 1], [-34, 48], [-58, 96, 1], [-30, 94], [-12, 114, 1], [2, 62], [10, 12, 1]))); r('R', B(C([2, 8, 1], [36, 46], [62, 90, 1], [36, 92], [20, 112, 1], [6, 62], [-6, 12, 1]))); pair('R', B('0,0! 26,-46 70,-56 90,-22 72,16 30,18!')); r('Y', RR(-22, -20, 44, 42, 14)) }, 3) })
    for (const [x, y, c, k, a] of list) bold(() => at('loon', x, y, k, a, () => { r(c, B(C([0, 98], [-54, 56], [-78, -10], [-52, -74], [0, -98], [52, -74], [78, -10], [54, 56]))); ink(P('-12,116 0,96 12,116'), 6); ink(O('-50,-16 -40,-48 -18,-66'), 6) }), 4) }
  bold(() => { for (const [x, tx, ty] of [[14, 4, 1430], [100, 122, 1424], [190, 172, 1456], [250, 268, 1440], [330, 340, 1462], [394, 380, 1436], [474, 498, 1430]]) bladeB(x % 4 ? 'M' : 'G', x, tx, ty, 26) }, 2)
  // daisies in the grass, bunting across the sky
  const bloom = (x, y, h, q, a, c) => at('bloom', x, y, 1, a, () => { ink(O([[0, 0], [6, -h * .5], [0, -h]]), 9); bold(() => { r('G', PET(3, -h * .12, -38, 0, h * .62, 34, .5), 5); r('G', PET(3, -h * .26, -146, 0, h * .56, 32, .5), 5); each(6, i => r(c, PET(0, -h, i * 60, q * .3, q * 1.5, q * 1.05, .6), 5)) }, 2); r('Y', E(0, -h, q * .52), 5) })
   bloom(1000, 1530, 140, 39, -3, 'P')
  { const f = t => [-20 + 660 * t, 250 - 262 * t + 190 * t * (1 - t)]; ink(O(Array.from({ length: 9 }, (_, i) => f(i / 8))), 7); bold(() => each(7, i => { const a = f((i + .1) / 7), b = f((i + .9) / 7), n = [(a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 + 92]; r(['R', 'Y', 'O', 'S'][i % 4], P([a, b, n])) }), 2) }
})
]
