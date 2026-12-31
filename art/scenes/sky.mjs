import { ARC, ARCH, B, E, F, FUR, L, NG, O, P, PET, Q, RR, SEC, T, TICKS, along, at, bg, bold, dot, each, eye, ink, land, moon, pair, pairInk, pane, pen, pol, r, scallops, scene, short, star, ticks, wall, within } from '../kit.mjs'
// ---- helpers of this file: outlines, worlds, clouds, stars, faces
const stars = (list, c = 'Y', q = 38) => list.forEach(([x, y, k = 1], i) => star(x, y, q * k, c, i % 3 ? 5 : 4, i % 3 ? .48 : .36))
const read = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => { const p = q.replace(/[!_]/, '').split(',').map(Number); if (q.endsWith('!')) p.str = true; if (q.endsWith('_')) p.low = true; return p }) : t
const cor = p => Object.assign(p, { corner: true })
// A polygon with corners rounded by q.
const RND = (t, q) => { const p = read(t), n = p.length, out = []; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(q, la * .46, lc * .46), s = [b[0] + (a[0] - b[0]) * k / la, b[1] + (a[1] - b[1]) * k / la], e = [b[0] + (c[0] - b[0]) * k / lc, b[1] + (c[1] - b[1]) * k / lc]; out.push([i ? 'L' : 'M', ...s], ['C', s[0] + (b[0] - s[0]) * .6, s[1] + (b[1] - s[1]) * .6, e[0] + (b[0] - e[0]) * .6, e[1] + (b[1] - e[1]) * .6, ...e]) } return [...out, ['Z']] }
// A soft five-pointed star, turned by a.
const STARS = (x, y, q, a = 0, n = 5, k = .52) => RND(Array.from({ length: n * 2 }, (_, i) => pol(x, y, i % 2 ? q * k : q, a - 90 + i * 180 / n)), q * .16)
const chub = (x, y, q, c = 'Y', a = 0) => r(c, STARS(x, y, q, a))
// A twinkle with four hollow sides.
const TWINK = (x, y, q, k = .16, a = 0, w = 1) => { const o = [['M', ...pol(x, y, q, a - 90)]]; each(4, i => { const e = pol(x, y, i % 2 ? q : q * w, a + i * 90), m = pol(x, y, q * k, a - 45 + i * 90), s = o.at(-1).slice(-2); o.push(['C', s[0] + (m[0] - s[0]) * .8, s[1] + (m[1] - s[1]) * .8, e[0] + (m[0] - e[0]) * .8, e[1] + (m[1] - e[1]) * .8, ...e]) }); return [...o, ['Z']] }
const twink = (x, y, q, c = 'S', a = 0) => r(c, TWINK(x, y, q, .16, a))
// Billows: every stretch between two points swells outwards (points clockwise); "!" makes the stretch after it straight, "_" nearly so.
const PUFF = (t, h = .42, closed = true) => { const p = read(t), out = [['M', p[0][0], p[0][1]]]; for (let i = 0; i < (closed ? p.length : p.length - 1); i++) { const a = p[i], b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], f = 4 / 3 * h * (a.low ? .3 : 1), g = Math.max(0, .5 - h) * .55; out.push(a.str ? ['L', b[0], b[1]] : ['C', a[0] + x * g + y * f, a[1] + y * g - x * f, b[0] - x * g + y * f, b[1] - y * g - x * f, b[0], b[1]]) } return closed ? [...out, ['Z']] : out }
const curl = (t, h = .42, w = 5) => ink(PUFF(t, h, false), w)
// The part of an ellipse from angle a to b.
const EL = (rx, ry, a, b, x = 0, y = 0) => ARC(0, 0, 1, a, b).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? q * ry + y : q * rx + x)])
const HOOP = (rx, ry, k) => [...EL(rx, ry, 0, 360), ['Z'], ...EL(rx * k, ry * k, 360, 0), ['Z']]
// A world of radius q: bands [color, height -1..1, ...] bend with the ball; rings [[color, outer, inner], ...] go round it.
const world = (x, y, q, { base = 'O', bands = [], a = -18, sag = 30, rings = [], flat = .24, wave = 0, more = null, edge = 6, w = 6 } = {}) => at('world', x, y, q / 100, a, () => {
  const skin = () => { r(base, E(0, 0, 101)); bands.forEach(([c, t], i) => { const h = t * 100, s = sag * (1 - Math.abs(t) * .4); r(c, wave ? [...curveOf(Array.from({ length: 9 }, (_, k) => { const u = -1 + k / 4; return [u * 112, h + s * (1 - u * u) + (k % 2 ? wave : -wave) * (i % 2 ? 1 : -.7)] })), ['L', 120, 130], ['L', -120, 130], ['Z']] : [['M', -112, h], ['C', -60, h + s * 1.33, 60, h + s * 1.33, 112, h], ['L', 120, 130], ['L', -120, 130], ['Z']]) }); if (more) more() }
  pen(w, () => {
    ink(E(0, 0, 100), w + 2 * edge); within(E(0, 0, 100), skin); ink(E(0, 0, 100), w)
    if (rings.length) {
      const k = rings.at(-1)[2], u = Math.sqrt(Math.max(0, (1 - (k * flat) ** 2 / 1e0 / 1) / (1 - flat * flat))) // where the inner edge crosses the ball
      bold(() => rings.forEach(([c, o, i]) => r(c, HOOP(o * 100, o * 100 * flat, i / o))), edge)
      const cx = Math.min(.9999, u), al = Math.acos(cx) * 180 / Math.PI, be = Math.acos(Math.min(1, cx / k)) * 180 / Math.PI
      const cap = [...EL(100, 100, 180 - al, 360 + al), ...EL(k * 100, k * 100 * flat, be, 180 - be).map(c => c[0] === 'M' ? ['L', ...c.slice(1)] : c), ['Z']]
      within(cap, skin); ink(cap, w); ink(EL(100, 100, 182.5 - al, 357.5 + al), w + edge)
    }
  })
})
const curveOf = p => O(p)
// A flame that licks outwards from (x, y) at angle a.
const FLAME = (x, y, a, r0, r1, w, swing = 30, turns = 1.6) => { const L = [], R = [], c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180), N = 9; for (let i = 0; i < N; i++) { const t = i / N, q = r0 + (r1 - r0) * t, o = swing * Math.sin(t * Math.PI * turns) * (.5 + t * .6), h = w / 2 * (1 - t) ** .75 * (1 + .25 * Math.sin(t * Math.PI)); L.push([x + c * q - n * (o - h), y + n * q + c * (o - h)]); R.unshift([x + c * q - n * (o + h), y + n * q + c * (o + h)]) } const o = swing * Math.sin(Math.PI * turns) * 1.1; cor(L[0]); cor(R.at(-1)); return B([...L, cor([x + c * r1 - n * o, y + n * r1 + c * o]), ...R]) }
// An eye that looks: w wide, iris at (lx, ly), upper lid of color `lid`.
const gaze = (x, y, w, { iris = 'U', lid = 'S', lx = 0, ly = 0, f = 1, white = 'S', line = 9, q = 25, p = 11, up = 0 } = {}) => at('gaze', x, y, [f * w / 100, w / 100], 0, () => {
  r(lid, B(`-54,4! -34,${-34 - up} 4,${-46 - up} 40,${-28 - up} 56,6! 30,-20 0,-28 -30,-18`)); const eye = B('-54,4! -30,-18 0,-28 30,-20 56,6! 30,24 0,28 -30,22'); r(white, eye); within(eye, () => { r(iris, E(lx, ly, q)); ink(E(lx, ly, p), 2, true) }); ink(eye, 5); ink(O('-54,4! -30,-18 0,-28 30,-20 56,6!'), line)
})
// Craters: a rim, with the shadow inside on one side.
const pits = (c, list, w = 5) => list.forEach(([x, y, q, k = .85]) => { r(c, E(x, y, q, q * k), w); if (q > 34) ink(EL(q * .68, q * .68 * k, 150, 280, x, y), 4) })
// Continents of a globe seen from space, on a ball of radius 100.
const lands = c => { r(c, B('-70,-78 -20,-96 10,-70 -10,-52 -2,-38 -22,-30 -34,-14 -52,-20 -84,-34')); r(c, B('-32,14 -6,8 18,26 10,48 -6,74 -20,80 -28,52 -44,34')); r(c, B('44,-84 80,-60 110,-10 104,40 80,30 62,2 40,-10 52,-34 34,-54')) }
// A pine whose tiers hang ragged; (x, y) is its foot.
const pine = (x, y, h, c = 'G', c2 = 'M', n = 4) => at('pine', x, y, h / 400, 0, () => { r('B', B('-20,-70! 20,-70! 26,0! -26,0!')); each(n, i => { const u = 1 - i / n, a = 40 + 108 * u, b = -40 - i * 270 / n, t = b - 290 / n - 46; r(i % 2 ? c2 : c, B(`0,${t}! ${a * .34},${(t + b) / 2 + 10} ${a},${b}! ${a * .78},${b + 2} ${a * .56},${b + 20}! ${a * .34},${b + 8} ${a * .1},${b + 28}! ${-a * .2},${b + 10} ${-a * .5},${b + 22}! ${-a * .74},${b + 4} ${-a},${b}! ${-a * .34},${(t + b) / 2 + 10}`)) }) })
// Grass: three bent blades.
const grass = (x, y, k = 1, w = 5) => { ink(O([[x - 9 * k, y], [x - 13 * k, y - 20 * k], [x - 27 * k, y - 36 * k]]), w); ink(O([[x, y], [x + 1 * k, y - 28 * k], [x + 5 * k, y - 52 * k]]), w); ink(O([[x + 9 * k, y], [x + 14 * k, y - 18 * k], [x + 30 * k, y - 32 * k]]), w) }
// The profile of a child's head that looks to the right, radius 100.
const FACE = '10,-95 62,-82 86,-48 84,-20 108,6 104,20 88,26 92,38 85,46 89,57 76,80 44,96 6,94 -30,60 -50,0 -40,-60'
// A head seen from the front that looks up; radius about 100. The hair is drawn by the page.
const upFace = (c, { cheeks = 'P', look = 0 } = {}) => { pair(c, E(-98, 6, 20, 27)); r(c, B('-94,-30 -60,-96 0,-108 60,-96 94,-30 90,40 54,88 0,104 -54,88 -90,40')); for (const f of [1, -1]) { ink(E(f * 38, -8, 19, 24), 5); dot(f * 38 + look, -16, 10, 12); ink(O([[f * 18, -50], [f * 38, -58], [f * 60, -48]]), 5) } ink(O('-9,24 0,31 9,24'), 5); ink(O('-30,50 0,68 30,50'), 6); if (cheeks) pair(cheeks, E(-62, 40, 16, 13)) }
// Hands, wrist at 0,0, fingers up. WAVE: spread fingers; FLAT: fingers together, thumb to the left.
const WAVE = '-36,0! -40,-36 -80,-62 -92,-92 -72,-104 -40,-76 -46,-136 -34,-154 -16,-146 -12,-96 -10,-160 4,-174 20,-160 18,-96 28,-146 44,-154 54,-138 44,-80 58,-108 74,-108 76,-88 50,-36 38,0!'
const FLAT = '-34,0! -40,-30 -66,-52 -72,-78 -58,-86 -36,-68 -34,-120 -22,-148 0,-156 22,-148 36,-116 38,-50 34,0!'
// A fist closed round a pole that stands upright through 0,0; the fingers come from the left (f 1) or right (-1).
const fist = (c, f = 1) => { r(c, F(B('-52,-40 -30,-62 20,-64 46,-52 50,-32 46,-16! 52,-2 48,16! 50,30 44,46 30,60 -20,62 -50,40 -58,0'), 0).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? q : -f * q)])); for (const y of [-32, 0, 30]) ink(O([[f * 48, y], [f * 20, y + 2], [f * -6, y - 2]]), 5); ink(O([[f * -40, -30], [f * -14, -44], [f * -4, -26], [f * -20, -4]]), 5) }
// Rows of tiles cut to a roof.
const tiled = (sh, c, c2, x, y, w, h, q) => { within(sh, () => scallops(c, c2, x, y, w, h, q)); ink(sh, 6) }
// An open line of fur tufts along the points.
const FURLINE = (t, step = 50, l = 22, lean = .9) => { const p = t.trim().split(/\s+/); p[0] += '!'; p[p.length - 1] += '_!'; return FUR(p.join(' '), step, l, lean).slice(0, -2) }
// A storm seen from space: a cloud that winds round an eye.
const storm = (x, y, q, c = 'S', turn = 0, flat = .7) => at('storm', x, y, [q / 100, q / 100 * flat], turn, () => { r(c, PUFF([[100, 0], [88, 40], [50, 84], [-10, 100], [-70, 78], [-100, 20], [-96, -40], [-50, -86], [10, -100], [70, -76]], .2)); ink(curveOf(Array.from({ length: 13 }, (_, i) => pol(0, 0, 12 + i * 5.2, i * 48))), 5); ink(curveOf(Array.from({ length: 5 }, (_, i) => pol(0, 0, 84 - i * 3, 120 + i * 22))), 5) })
// A ring with flames that lean, for the surface of a sun.
const FIRE = (x, y, r0, r1, n, off = 0) => B(Array.from({ length: n * 2 }, (_, i) => pol(x, y, i % 2 ? r1 : r0, (i + (i % 2) * .5) * 180 / n + off)))
// A cuff round a limb at 0,0 that hangs down: w half wide, h high.
const CUFF = (w, h, sag = 12) => B(`${-w},${-h / 2}! 0,${-h / 2 + sag} ${w},${-h / 2}! ${w + 4},0 ${w},${h / 2}! 0,${h / 2 + sag} ${-w},${h / 2}! ${-w - 4},0`)
// Rounded tiles that fill a roof with the corners a b c d (top left, top right, bottom right, bottom left): no gaps at the ends.
// A house seen from the corner; x,y = the foot of its near corner. The gable, w wide, looks to the left, the long side, d deep, to the right (f -1: the other way round).
const shingles = ([a, b, c, d], cols, rows, k, k2) => { const m = (u, v) => [0, 1].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), hang = .17 / rows
  within(P([a, b, c, d]), () => { for (let j = rows - 1; j >= 0; j--) { const cut = j % 2 ? [0, ...Array.from({ length: cols - 2 }, (_, i) => i + 1.5), cols] : Array.from({ length: cols + 1 }, (_, i) => i), v0 = j / rows, v1 = (j + .84) / rows; for (let i = 0; i + 1 < cut.length; i++) { const u0 = cut[i] / cols, u1 = cut[i + 1] / cols, q = (u1 - u0) * .12; r((i + j) % 2 ? k : k2, [['M', ...m(u0, v0)], ['L', ...m(u1, v0)], ['L', ...m(u1, v1)], ['C', ...m(u1 - q, v1 + 2 * hang), ...m(u0 + q, v1 + 2 * hang), ...m(u0, v1)], ['Z']]) } } }); ink(P([a, b, c, d]), 6) }
const cottage = (x, y, w, h, d, f, { wall = 'S', side = 'P', roof = 'R', roof2 = 'O', cols = 6, rows = 3, door = 'B', up = 1, chim = 0, win = 1 } = {}) => at('cottage', x, y, [f, 1], 0, () => {
  const g = w * .16, e = d * .2, t = w * .56, G = P([[-w, -g], [0, 0], [0, -h], [-w / 2, -h - t - g / 2], [-w, -h - g]]), S = P([[0, 0], [d, -e], [d, -h - e], [0, -h]]), R = P([[14, -h + 24], [d + 26, -h - e + 24], [d - w / 2 + 26, -h - t - g / 2 - e], [-w / 2 - 6, -h - t - g / 2 - 8]])
  if (chim) bold(() => { r('B', P([[d * .5, -h - t * .7], [d * .5 + 52, -h - t * .7 - 10], [d * .5 + 52, -h - t - e - 96], [d * .5, -h - t - e - 86]])) }, 5)
  bold(() => { r(wall, G); r(side, S); r(roof, R) }, 5)
  at('tiles', 0, 0, 1, 0, () => shingles([[-w / 2 - 6, -h - t - g / 2 - 8], [d - w / 2 + 26, -h - t - g / 2 - e], [d + 26, -h - e + 24], [14, -h + 24]], cols, rows, roof, roof2)); ink(L([[-w - 16, -h - g + 20], [-w / 2 - 6, -h - t - g / 2 - 8]]), 13)
  r(door, P([[-w * .66, -g * .66], [-w * .36, -g * .36], [-w * .36, -h * .72 - g * .36], [-w * .51, -h * .84 - g * .5], [-w * .66, -h * .72 - g * .66]])); dot(-w * .42, -h * .36 - g * .4, 5)
  if (up) { r('Y', E(-w / 2, -h - g * .5 - t * .3, w * .1, w * .11)) }
  const pane = (a, b, c0 = -h * .68, c1 = -h * .22) => { const s0 = -e * a / d, s1 = -e * b / d; bold(() => r('Y', P([[a, c0 + s0], [b, c0 + s1], [b, c1 + s1], [a, c1 + s0]])), 2); ink(L([[(a + b) / 2, c0 + (s0 + s1) / 2], [(a + b) / 2, c1 + (s0 + s1) / 2]]), 5) }
  if (d > 190) { pane(d * .14, d * .42); pane(d * .58, d * .86) } else if (win) pane(d * .22, d * .72)
})
// A small flower of the meadow: one five-lobed blossom, stem and leaf; x,y = the foot.
const bloom = (x, y, k = 1, c = 'R', a = 0) => at('flower', x, y, k, a, () => { ink(O('0,0 -5,-34 0,-66'), 7); r('G', PET(-3, -16, -148, 0, 62, 32, .5)); bold(() => r(c, PUFF(Array.from({ length: 6 }, (_, i) => pol(0, -92, 34, i * 60 + 10)), .5)), 1); ink(E(0, -92, 13), 5) })
// A cushion with drawn-in corners.
const CUSH = (w, h) => B(`${-w},${-h}! 0,${-h * .82} ${w},${-h}! ${w * .88},0 ${w},${h}! 0,${h * .82} ${-w},${h}! ${-w * .88},0`)
// A small camera: turns a point of a solid thing (x right, y up, z to the viewer) into one of the page.
const camSA = (ox, oy, k, yaw, pitch, D) => { const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; return (x, y, z) => { const u = x * Math.cos(a) + z * Math.sin(a), w = -x * Math.sin(a) + z * Math.cos(a), v = y * Math.cos(b) - w * Math.sin(b), q = y * Math.sin(b) + w * Math.cos(b), f = D / (D - q); return [ox + k * f * u, oy - k * f * v] } }
// Is the face seen from in front (its corners run clockwise on the page)?
const frontSA = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) > 0
// A rough stone with a lit top, its foot at x, y.
const stoneSA = (x, y, w, c = 'L') => at('rock', x, y, w / 100, 0, () => { bold(() => r(c, B('-52,2! -46,-30 -20,-52! 14,-56 40,-36! 54,2! 0,8')), 3); ink(O('-34,-26 -8,-32! 14,-24 38,-32'), 4); ink(L('-8,-32 -14,-8'), 4) })
// One outline around strokes and shapes that run into each other. parts: [points, width or [widths]] a stroke along a soft line ('!' = corner), a closed outline (shape), or a ball [x, y, radius]. k rounds the inner corners.
const UNIyB = (parts, k = 0, gap = 26, step = 3) => {
  const lines = sh => { const out = []; for (const [o, ...v] of sh) { if (o === 'M') out.push([v]); else if (o === 'L') out.at(-1).push(v); else if (o === 'Z') out.at(-1).push(out.at(-1)[0]); else { const [x, y] = out.at(-1).at(-1); for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; out.at(-1).push([u * u * u * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t * t * t * v[4], u * u * u * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t * t * t * v[5]]) } } } return out }
  const seg = parts.map(p => { if (typeof p[0] === 'number') return { ball: p, q: [[p[0] - p[2], p[1] - p[2]], [p[0] + p[2], p[1] + p[2]]], w: null }; if (Array.isArray(p[0]) && p[0][0] === 'M') return { q: lines(p)[0], w: null }; const q = lines(p[0][0][0] === 'M' ? p[0] : O(p[0]))[0], w = [].concat(p[1]), len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, w: len.map(l => { const u = l / (len.at(-1) || 1) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(u)); return w.length < 2 ? w[0] / 2 : (w[i] + (w[i + 1] - w[i]) * (u - i)) / 2 }) } })
  const f = (x, y) => { let best = -1e9; for (const { q, w, ball } of seg) { let d = ball ? ball[2] - Math.hypot(x - ball[0], y - ball[1]) : -1e9, wind = 0; if (!ball) for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [c, e] = q[i], u = c - a, v = e - b, l = u * u + v * v || 1, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / l)), h = Math.hypot(x - a - t * u, y - b - t * v); d = Math.max(d, (w ? w[i - 1] + (w[i] - w[i - 1]) * t : 0) - h); if (!w && (b > y) !== (e > y) && x < a + (y - b) * u / v) wind ^= 1 } if (!w && wind) d = -d; best = k && best > -1e8 && Math.abs(best - d) < k ? Math.max(best, d) + (k - Math.abs(best - d)) ** 2 / (4 * k) : Math.max(best, d) } return best }
  const all = seg.flatMap(s => s.q.map((p, i) => [p, s.w ? s.w[i] : 0])), x0 = Math.min(...all.map(([p, w]) => p[0] - w)) - 9, y0 = Math.min(...all.map(([p, w]) => p[1] - w)) - 9, nx = Math.ceil((Math.max(...all.map(([p, w]) => p[0] + w)) + 9 - x0) / step), ny = Math.ceil((Math.max(...all.map(([p, w]) => p[1] + w)) + 9 - y0) / step)
  const val = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => f(x0 + i * step, y0 + j * step) || 1e-6)), next = new Map(), at = new Map()
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => val[b][a]), on = [], off = []; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; if ((v[e] > 0) === (v[g] > 0)) continue; const [p, q] = [c[e], c[g]], t = v[e] / (v[e] - v[g]), key = [p, q].sort((m, n) => m[0] - n[0] || m[1] - n[1]).join('|'); at.set(key, [x0 + step * (p[0] + t * (q[0] - p[0])), y0 + step * (p[1] + t * (q[1] - p[1]))]); (v[e] > 0 ? off : on).push(key) } on.forEach((a, m) => next.set(off[m], a)) }
  const soft = q => { const n = q.length, near = (i, s) => { let l = 0, k = i; for (let g = 0; g < n && l < 3 * step; g++) { const p = q[(k + n) % n], o = q[(k + s + n) % n]; l += Math.hypot(o[0] - p[0], o[1] - p[1]); k += s } return q[(k % n + n) % n] }, turn = q.map((p, i) => { const a = near(i, -1), b = near(i, 1); return Math.abs(Math.atan2((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]), (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1]))) }), sharp = q.map((_, i) => i).filter(i => turn[i] > .8 && [-4, -3, -2, -1, 1, 2, 3, 4].every(k => turn[(i + k + n) % n] < turn[i] || (turn[(i + k + n) % n] === turn[i] && k > 0)))
    const stops = sharp.length ? sharp : [0], out = []; stops.forEach((s, m) => { const e = m + 1 < stops.length ? stops[m + 1] : stops[0] + n, len = [0]; for (let i = s; i < e; i++) len.push(len.at(-1) + Math.hypot(q[(i + 1) % n][0] - q[i % n][0], q[(i + 1) % n][1] - q[i % n][1])); const parts = Math.max(1, Math.round(len.at(-1) / gap)); for (let k = 0; k < parts; k++) { const l = len.at(-1) * k / parts, i = Math.max(1, len.findIndex(v => v >= l)), u = (l - len[i - 1]) / (len[i] - len[i - 1] || 1), a = q[(s + i - 1) % n], b = q[(s + i) % n], p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (!k && sharp.length) p.corner = true; out.push(p) } }); return B(out) }
  const out = []; while (next.size) { let a = next.keys().next().value; const q = []; while (next.has(a)) { q.push(at.get(a)); const b = next.get(a); next.delete(a); a = b } if (q.length > 8) out.push(...soft(q)) } return out
}
// An open spiral from radius q0 out to q1, starting at angle a; the turns run on for `span` degrees.
const SPIR = (x, y, q0, q1, a, span) => { const n = Math.ceil(Math.abs(span) / 40); return O(Array.from({ length: n + 1 }, (_, i) => pol(x, y, q0 + (q1 - q0) * i / n, a + span * i / n))) }
export default [
scene('sunface', 'Old Sun', () => {
  bg('U')
  for (const [x, y, a] of [[0, 0, 0], [1500, 0, 90], [1500, 1500, 180], [0, 1500, 270]]) at('corner', x, y, 1, a, () => { pen(5, () => { r('K', PUFF('-40,-40! 330,-40 312,70 226,130 180,220 90,252 30,330 -40,330!', .4)); r('S', PUFF('-40,-40! 200,-40 176,60 110,118 40,180 -40,196!', .4)) }) })
  bold(() => {
    each(8, i => { const a = i * 45 + 22.5; r('O', FLAME(750, 750, a, 380, 690, 190, i % 2 ? 44 : -44, 1.7)) })
    each(8, i => { const a = i * 45; for (const f of [-1, 1]) r(f > 0 ? 'R' : 'P', B([cor(pol(750, 750, 370, a)), cor(pol(750, 750, 370, a + f * 13)), pol(750, 750, 470, a + f * 8.5), pol(750, 750, 590, a + f * 3.2), cor(pol(750, 750, 700, a))])) })
    r('O', E(750, 750, 400)); r('Y', E(750, 750, 346))
  }, 5)
  each(24, i => { const [x, y] = pol(750, 750, 373, i * 15 + 7.5); dot(x, y, 9) })
  at('face', 750, 740, 1.12, 0, () => {
    ink(O('-104,-246 0,-266 104,-246'), 5); ink(O('-60,-216 0,-226 60,-216'), 5)
    r('O', B('-120,130! -138,190 -118,222 -92,250! -84,238 -66,246 -50,278! -38,260 -20,268 0,298! 20,268 38,260 50,278! 66,246 84,238 92,250! 118,222 138,190 120,130! 0,150')); pairInk(O('92,196 98,212 90,228'), 4); pairInk(O('52,222 56,238 48,254'), 4); ink(O('0,238 -5,254 2,274'), 4)
    pair('P', E(-194, 26, 42, 40)); pairInk(SPIR(-194, 26, 4, 25, 0, 520), 5)
    at('lips', 0, 0, 1, 0, () => r('R', B('-70,172! -40,130 0,124 40,130 70,172! 36,176 14,170 0,178 -14,170 -36,176'))); r('R', B('-70,172! -36,176 -14,170 0,178 14,170 36,176 70,172! 44,208 0,222 -44,208'))
    at('brow', 0, 0, 1, 0, () => { pair('S', B('18,-126! 10,-164 42,-192 100,-204 164,-196 214,-168 250,-114! 208,-138 156,-150 104,-148 60,-134')); pairInk(O('58,-160 104,-174 148,-168'), 4); pairInk(O('126,-186 170,-176 206,-152'), 4) })
    r('S', B('0,96! 42,82 88,102 126,136 164,150 200,142 220,122 222,96! 246,124 240,162 204,186 152,190 96,176 44,152 0,140! -44,152 -96,176 -152,190 -204,186 -240,162 -246,124 -222,96! -220,122 -200,142 -164,150 -126,136 -88,102 -42,82'))
    ink(L('0,100 0,138'), 5); pairInk(O('30,112 80,134 130,164 180,170 214,154'), 4)
    r('O', B('-46,-160! -26,-116 -22,-60 -28,0 -64,40 -52,84 -22,80 0,98 22,80 52,84 64,40 28,0 22,-60 26,-116 46,-160! 24,-176 0,-182 -24,-176')); pairInk(O('-44,68 -34,54 -18,64'), 5); ink(O('9,-96 11,-46 8,-4'), 4)
    for (const f of [-1, 1]) gaze(f * 132, -70, 150, { f, iris: 'K', lid: 'O', lx: -2, ly: -1, q: 29, p: 10, up: 8 })
    pairInk(O('-80,-16 -122,-4 -160,-14'), 5); pairInk(L('-232,-66 -262,-78'), 4); pairInk(L('-232,-50 -266,-48'), 4)
  })
}),
scene('moonface', 'Dreaming Moon', () => {
  bg('U'); pen(4, () => stars([[110, 640], [250, 170], [1420, 940, .8], [940, 90, .8], [110, 330, .7]], 'S', 40))
  at('twinkles', 0, 0, 1, 0, () => pen(4, () => { star(960, 820, 40, 'Y'); star(1120, 660, 36, 'S') }))
  pen(5, () => [[1160, 270, 80, 8], [1400, 520, 76, -8], [1285, 800, 72, 12]].forEach(([x, y, q, a], i) => { ink(L([[x, -10], [x, y - q]]), 5); chub(x, y, q, 'OSO'[i], 0); ink(O([[x - q * .3, y + 2], [x - q * .18, y + 10], [x - q * .06, y + 2]]), 5); ink(O([[x + q * .06, y + 2], [x + q * .18, y + 10], [x + q * .3, y + 2]]), 5) }))
  pen(5, () => r('L', PUFF('-20,1210 120,1090 300,1080 420,1150 700,1230 960,1180 1080,1080 1260,1070 1380,1150 1520,1180! 1520,1520! -20,1520!', .4)))
  at('moon', 600, 740, 1.12, -6, () => {
    bold(() => r('Y', [...ARC(0, 0, 440, -75, -300), ...O([cor(pol(0, 0, 440, 60)), [120, 300], [66, 236], [84, 190], [88, 156], [60, 126], [78, 106], [80, 88], cor([56, 74]), [84, 60], [88, 42], [70, 22], cor([74, 8]), [122, 0], [138, -30], [112, -70], [84, -120], [78, -170], [96, -262], cor(pol(0, 0, 440, -75))]).slice(1), ['Z']]), 6)
    r('R', B('56,74! 84,60 88,42 72,30! 50,42 26,52 6,70! 30,74')); r('R', B('56,74! 80,88 78,106 62,116! 42,106 20,92 6,70! 30,74')); ink(O('-4,58 6,70 0,82'), 5)
    r('P', E(-96, 44, 60, 56)); ink(SPIR(-96, 44, 5, 36, 20, 560), 5); ink(O('84,0 66,-6 64,-26 78,-36'), 5)
    r('O', B('-104,-76! -72,-124 -20,-132 26,-96! -20,-62 -66,-58')); ink(O('-104,-76! -66,-56 -20,-60 26,-96!'), 12); each(4, i => ink(L([[-86 + i * 32, -64 + [4, 8, 7, -2][i]], [-98 + i * 36, -34 + [2, 10, 8, -6][i]]]), 6))
    r('S', B('-126,-146! -80,-196 -10,-204 40,-172! -14,-180 -74,-172')); ink(O('6,150 24,166 44,160'), 5)
    pits('S', [[-250, 40, 46], [-190, 190, 62], [-316, 160, 30], [-60, 290, 44], [40, 380, 24]])
    ticks([[-404, -90], [-424, 30], [-396, 160], [-320, 280]], 9, 30, -90, 4)
    bold(() => {
      const cap = B('-430,-190! -400,-380 -270,-520 -60,-590 180,-560 340,-440 420,-250 430,-120! 380,-190 310,-290 236,-352 176,-376 126,-352 112,-290 96,-210!')
      r('L', cap); within(cap, () => { r('K', B('-330,-160! -330,-400 -200,-640! -70,-640! -170,-420 -160,-160!')); r('K', B('-20,-160! -30,-400 60,-640! 210,-620! 100,-430 90,-160!')); r('K', B('190,-330! 260,-420 400,-500! 480,-360! 360,-320 280,-250!')) }); ink(cap)
      r('S', PUFF('-452,-190 -420,-282 -330,-284 -240,-300 -150,-306 -60,-304 30,-296 112,-276 122,-184 40,-196 -50,-202 -140,-206 -230,-198 -330,-186', .3)); r('S', PUFF([0, 1, 2, 3, 4, 5, 6, 7].map(i => pol(436, -66, 56, i * 45)), .4))
    }, 5)
    ink(O('176,-404 208,-446 220,-500'), 4); ink(O('276,-364 312,-392 330,-430'), 4)
  })
  bold(() => { r('K', PUFF('800,1540 850,1400 940,1290 1090,1230 1250,1230 1390,1290 1530,1370! 1530,1540!', .4)); r('M', PUFF('-30,1540! -30,1330 60,1250 200,1210 350,1250 440,1340 520,1420 560,1540!', .4)); r('P', PUFF('330,1540 400,1400 500,1310 640,1270 790,1290 900,1380 940,1540!', .4)) }, 3)
  curl('50,1430 100,1360 190,1345 250,1400', .4); curl('1000,1420 1070,1350 1180,1340 1260,1400', .4); curl('640,1420 710,1370 790,1410', .4)
}),
scene('solarsystem', 'The Solar System', () => {
  bg('U'); const X = 110, Y = 1400, on = (R, a) => pol(X, Y, R, a); pen(4, () => { for (const R of [505, 610, 740, 880, 1060, 1260, 1430, 1612]) ink(ARC(X, Y, R, -130, 30), 5) })
  bold(() => { each(9, i => r('R', FLAME(X, Y, -113 + i * 22.5, 250, 408, 150, 20, 1.5))); each(9, i => r('O', FLAME(X, Y, -124 + i * 22.5, 250, 458, 168, 26, 1.5))) }, 3)
  bold(() => r('O', E(X, Y, 318)), 5); r('Y', FIRE(X, Y, 254, 288, 15)); r('R', FIRE(X, Y, 200, 228, 12, 9)); r('Y', FIRE(X, Y, 152, 172, 10, 4)); r('S', E(X, Y, 84)); ink(EL(56, 56, 190, 300, X, Y), 5)
  const [mx, my] = on(505, -24); at('mercury', mx, my, 1, 0, () => { bold(() => r('E', E(0, 0, 62)), 4); at('crater', 0, 0, 1, 0, () => { r('S', E(-20, -22, 22, 20)); r('S', E(28, 2, 19, 18)); r('S', E(-12, 32, 19, 18)) }) })
  world(...on(610, -72), 72, { base: 'S', bands: [['Y', -.35], ['S', .3]], a: 14, sag: 26, wave: 5, edge: 4 })
  const [ex, ey] = on(740, -41); world(ex, ey, 92, { base: 'K', a: 12, edge: 4, more: () => { r('G', B('-68,-44 -46,-70 -12,-80 18,-66 14,-46 -6,-40 -10,-20 -30,-10 -48,-24')); r('G', B('-26,8 2,4 24,24 12,48 -2,82 -18,62 -26,34')); r('G', B('54,-78! 34,-46 48,-28 38,-4 58,14 64,44 86,60! 130,0')) } }); r('S', E(ex + 132, ey - 70, 26))
  world(...on(880, -4), 72, { base: 'R', a: -10, edge: 4, more: () => { r('S', B('-74,-70! -40,-52 0,-62 40,-50 76,-70! 30,-120 -40,-120')); r('O', B('-90,6! -40,-14 10,8 60,-6! 40,30 -10,40 -60,34')) } })
  world(...on(1060, -64), 208, { base: 'S', bands: [['O', -.62], ['S', -.34], ['O', -.08], ['R', .22], ['S', .44], ['O', .74]], a: -14, sag: 24, wave: 3, edge: 5, more: () => { r('R', E(30, 33, 27, 14)) } })
  world(...on(1260, -30), 116, { base: 'Y', bands: [['S', -.4], ['O', 0], ['Y', .4]], rings: [['S', 2.15, 1.74], ['O', 1.74, 1.32]], flat: .28, a: -20, edge: 4 })
  world(...on(1430, -55.5), 86, { base: 'M', bands: [['S', -.42], ['M', .04], ['S', .42]], a: 62, sag: 22, edge: 4, rings: [['Y', 1.95, 1.4]], flat: .3 })
  world(...on(1612, -44), 104, { base: 'K', bands: [['M', -.5], ['K', -.12], ['M', .5]], a: -24, sag: 26, wave: 4, edge: 4, more: () => { r('S', B('-60,14! -30,-6 20,0 34,18! 0,38 -40,34')); 0 } })
  at('comet', 184, 660, 1, 0, () => {
    bold(() => r('K', B('-72,0! -84,-150 -102,-290 -116,-400 -134,-520! -92,-470 -60,-390! -48,-480 -62,-592! -2,-520 26,-410! 48,-470 50,-546! 100,-450 114,-320 98,-160 72,0!')), 4)
    r('S', B('-46,-40! -58,-170 -78,-310 -108,-430! -50,-340 -18,-190 -10,-40!')); r('S', B('10,-40! 18,-190 8,-330 -18,-486! 42,-380 64,-220 50,-40!')); ink(O('80,-150 88,-270 78,-380'), 5); ink(L('-60,-390 -57,-350'), 6); ink(L('26,-410 29,-400'), 6)
    bold(() => r('Y', E(0, 0, 76)), 4); r('O', E(4, 4, 44)); ink(EL(25, 25, 100, 290, 4, 4), 5)
  })
  at('belt', 0, 0, 1, 0, () => pen(5, () => [[952, -24, 38, 0], [985, -18, 48, 2], [955, -12.6, 34, 1], [1010, -8.4, 36, 0], [1005, 3.4, 40, 1]].forEach(([R, a, q, v]) => { const [x, y] = on(R, a); at('rock', x, y, q / 100, v * 70 + 10, () => { r('E', B(['-100,10 -76,-62 -10,-94 60,-70 100,-6 70,66 10,86 -60,74', '-96,-20 -50,-86 30,-84 96,-40 88,30 30,84 -40,70 -92,40', '-104,0 -60,-60 0,-66 50,-90 104,-30 80,50 10,60 -50,86'][v])); ink(O('-50,-20 -30,-44 6,-46'), 4) }) })))
  pen(4, () => stars([[420, 90, .9], [1262, 1250, .9], [1410, 1110, 1.1], [1392, 1400, 1.2]], 'Y', 38))
}),
scene('astronaut', 'Spacewalk', () => {
  bg('U'); pen(4, () => stars([[110, 130], [330, 260, .8], [140, 480], [560, 90, .7], [90, 780, .8], [1420, 660, .8], [1085, 1240], [110, 1120, .8]], 'Y', 40))
  pen(5, () => { const earth = E(700, 3000, 1680); ink(earth, 16); r('K', earth); within(earth, () => { r('G', B('-60,1250! 190,1250! 230,1390 330,1420 400,1460 410,1560! -60,1560!')); r('G', B('1020,1250! 1000,1370 1060,1410 1160,1415 1200,1470 1230,1560! 1560,1560! 1560,1250!')); at('clouds', 600, 1420, [1.2, .56], -5, () => { r('S', PUFF([[100, 0], [88, 40], [50, 84], [-10, 100], [-70, 78], [-100, 20], [-96, -40], [-50, -86], [10, -100], [70, -76]], .24)); ink(SPIR(0, 0, 12, 76, 0, 620), 5) }) }); ink(earth, 6) })
  at('craft', 1300, 170, 1, 24, () => {
    bold(() => { r('E', P('-120,250 -10,250 30,350 -160,350')); r('L', RND('-210,-420 330,-420 330,250 -210,250', 50)) }, 5); ink(L('-134,316 6,316'), 5)
    within(RND('-210,-420 330,-420 330,250 -210,250', 50), () => { r('O', Q(-220, 176, 560, 90)); r('Y', Q(-220, -430, 92, 420)); r('S', Q(-220, -10, 92, 186)); r('Y', Q(-128, 84, 170, 92)); r('S', Q(42, 84, 170, 92)) }); ink(RND('-210,-420 330,-420 330,250 -210,250', 50), 6)
    for (const [x, y] of [[-190, 14], [-150, 14], [-190, 152], [-150, 152], [-106, 108], [20, 108], [-106, 154], [20, 154]]) dot(x, y, 5)
    r('R', RND('-100,-150 120,-150 120,64 -100,64', 46)); r('E', RND('-66,-116 86,-116 86,30 -66,30', 30)); r('Y', E(10, -44, 54))
  })
  bold(() => r('O', T('1318,134 1190,270 1290,420 1210,540 1060,470 940,590', [18, 18], 0, 1, false)), 1); at('plug', 1318, 134, 1, 0, () => r('S', E(0, 0, 32)))
  at('astro', 640, 620, 1.1, 9, () => {
    bold(() => {
      r('E', RND('-196,-150 196,-150 206,150 -206,150', 40))
      const boot = (x, y, f, a) => at('boot', x, y, [f, 1], a * f, () => { r('O', B('-60,-10! 60,-10! 64,40 72,84! -70,84! -118,82 -124,52 -92,30 -66,14')); r('E', B('74,82! -72,82 -124,78! -128,112! 76,114!')); r('E', CUFF(70, 34)) })
      at('farleg', 0, 0, 1, 0, () => r('S', B('-20,140! 138,140! 152,210 158,282 186,330 206,388 248,428 310,474! 226,560! 150,494 92,446 58,392 34,336 -20,290!')))
      r('S', B('-134,140! 14,140! 26,200 16,286! -40,304 -82,340 -100,392 -94,540! -216,540! -230,440 -242,382 -232,326 -196,276 -156,210'))
      boot(-158, 514, 1, -26); boot(262, 506, 1, -52)
      r('S', B('-120,-120! 0,-96 120,-120! 152,-40 140,120 136,178! 0,202 -136,178! -140,120 -152,-40'))
      r('S', B('-150,-110! -230,-90 -274,-74 -290,-150 -284,-224! -390,-216! -404,-90 -376,16 -300,52 -200,34 -140,-6!')); at('glove', -338, -226, 1.08, -6, () => { r('O', B(WAVE)); r('E', RND('-58,-14 58,-14 58,28 -58,28', 12)) })
      r('S', B('150,-110! 240,-84 316,-10 346,90 338,176! 236,170! 236,90 200,30 140,-6!')); at('glove', 288, 182, 1.05, 184, () => { r('O', B('-44,0! -56,-40 -50,-84 -20,-104 20,-102 50,-84 54,-40 40,0!')); for (const x of [-24, 4, 30]) ink(O([[x, -98], [x + 2, -72], [x - 2, -50]]), 5); r('E', RND('-60,-14 60,-14 60,28 -60,28', 12)) })
      pair('R', E(-148, -62, 56, 62, 14))
      r('E', B('-120,-120! 0,-150 120,-120! 128,-94 110,-74! 0,-50 -110,-74! -128,-94')); pair('E', E(-150, -236, 28, 44)); r('S', E(0, -244, 152, 146))
    }, 5)
    pairInk(EL(34, 38, 60, 290, -148, -62), 4)
    r('O', B('-122,-240 -108,-318 0,-346 108,-318 122,-240 96,-168 0,-144 -96,-168')); const v = B('-102,-240 -90,-304 0,-326 90,-304 102,-240 80,-182 0,-162 -80,-182')
    r('L', v); within(v, () => { r('K', E(-70, -110, 130, 90)); r('S', B('30,-310 78,-292 92,-250 74,-240 62,-270 24,-292')) }); ink(v)
    r('K', RND('-84,-10 84,-10 84,96 -84,96', 16)); r('R', E(-46, 26, 21)); r('Y', E(4, 26, 19)); r('G', E(52, 26, 19)); ink(L('-54,70 54,70'), 7); r('O', B('-138,134! 0,158 138,134! 136,178! 0,202 -136,178!'))
    ink(O('-300,-150 -330,-138 -366,-142'), 5); ink(O('-374,-98 -346,-90 -318,-94'), 5); ink(O('-262,40 -244,0 -236,-30'), 5); ink(O('322,46 296,52 264,48'), 5); ink(O('254,108 280,113 306,108'), 5)
    ink(O('-206,450 -174,462 -138,454'), 5); ink(O('180,492 208,470 222,442'), 5); ink(O('-116,226 -84,246 -40,250'), 5); ink(O('122,228 92,246 56,250'), 5); r('E', E(-168, 366, 44, 48, 10)); r('E', E(126, 382, 44, 48, -24)); ink(EL(26, 29, 150, 300, -168, 366), 4); ink(EL(26, 29, 150, 300, 126, 382), 4)
  })
  // the satellite that is to be mended
  at('sat', 1236, 1020, 1.1, -24, () => {
    ink(L('-92,0 92,0'), 12); bold(() => { r('U', Q(-226, -62, 146, 124)); r('U', Q(80, -62, 146, 124)) }, 4)
    for (const x of [-226, 80]) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) r((a + b) % 2 ? 'L' : 'K', Q(x + a * 73, -62 + b * 62, 73, 62)) }
    bold(() => { r('S', B('-76,-188! 76,-188! 58,-130 0,-106 -58,-130')); r('O', RND('-54,-82 54,-82 54,82 -54,82', 12)) }, 4)
    r('Y', Q(-54, -30, 108, 60)); dot(-34, -58, 5); dot(34, -58, 5); r('R', E(0, 0, 18)); bold(() => r('E', P('-24,82 24,82 38,122 -38,122')), 4); ink(P('-15,-108 15,-108 15,-82 -15,-82'), 2, true); ink(L('0,-188 0,-222'), 8); dot(0, -228, 11)
  })
}),
scene('observatory', 'Hilltop Observatory', () => {
  bg('U'); const way = [[-60, 700], [160, 500], [380, 390], [620, 270], [830, 120], [980, -100]]
  pen(4, () => { const e = k => way.map(([x, y], i) => [x - 150 * k + (i % 2 ? 18 : -18) * k, y - 170 * k + (i % 2 ? -22 : 22) * k]), band = (c, a, b) => r(c, [...O(e(a)), ['L', ...e(b).at(-1)], ...O(e(b).reverse()).slice(1), ['Z']]); band('L', 1.25, .7); band('K', .7, .1); band('L', .1, -.35)
    ;[[440, 110, .7], [230, 380, .72], [500, 226, .72], [90, 100, .9], [1200, 130, 1], [1410, 220, .9], [1390, 640, 1], [1060, 90, .7], [110, 800, .8]].forEach(([x, y, k], i) => i % 3 ? star(x, y, 40 * k, 'Y') : twink(x, y, 58 * k, 'Y')); [[60, 340], [330, 180], [350, 300], [570, 170], [110, 440], [1300, 330], [1290, 480], [1180, 270], [250, 60]].forEach(([x, y]) => dot(x, y, 6)); moon(1390, 420, 74, 'Y', 24) })
  pen(4, () => { land('L', '-10,1010 160,900 320,960 520,860 900,900 1150,870 1300,930 1510,850'); each(4, i => pine([60, 180, 1320, 1450][i], [1110, 1120, 1120, 1100][i], [280, 210, 240, 320][i], 'M', 'G', 3)) })
  land('G', '-10,1220 200,1130 450,1080 760,1060 1070,1080 1300,1130 1510,1210')
  // the building from in front: the round wall, the ring, the dome with its slit towards us
  const X = 750, Y = 830, Q0 = 350, up = .14, low = (q, y) => EL(q, q * up, 180, 0, X, y), foot = (q, y0, y1) => [...EL(q, q * up, 180, 0, X, y0), ['L', X + q, y1], ...EL(q, q * up, 0, 180, X, y1).slice(1), ['Z']]
  const wallS = foot(326, Y, Y + 244), dome = [...ARC(X, Y, Q0, 180, 360), ...EL(Q0, Q0 * up, 0, 180, X, Y).slice(1), ['Z']]
  bold(() => { r('S', wallS); r('S', dome) }, 7)
  within(wallS, () => each(4, j => { const cut = [[-90, -55, -28, 0, 28, 55, 90, 90], [-90, -39, 0, 0, 0, 39, 90, 90], [-90, -62, -39, 0, 39, 62, 90, 90], [-90, -54, -30, 0, 30, 54, 90, 90]][j]; each(7, i => { const u = cut[i], w = cut[i + 1], f = (e, v) => [X + 326 * Math.sin(e * Math.PI / 180), Y + 28 + v * 56 + 326 * up * Math.cos(e * Math.PI / 180)]; r((i * 2 + j) % 4 ? 'S' : 'M', [...O([f(u, j), f((u + w) / 2, j), f(w, j)]), ['L', ...f(w, j + 1)], ...O([f(w, j + 1), f((u + w) / 2, j + 1), f(u, j + 1)]).slice(1), ['Z']]) }) })); ink(wallS)
  // the plates of the dome meet at its crown
  const rib = az => Array.from({ length: 9 }, (_, i) => { const e = i * Math.PI / 16, a = az * Math.PI / 180; return [X + Q0 * Math.cos(e) * Math.sin(a), Y - Q0 * Math.sin(e) * .99 + Q0 * up * Math.cos(e) * Math.cos(a)] })
  within(dome, () => [-90, -62, -38, 0, 38, 62].forEach((a, i) => { const b = [-62, -38, 0, 38, 62, 90][i]; r('KSKKSK'[i], [...O(rib(a)), ...O(rib(b).reverse()).slice(1), ['L', ...rib(a)[0]], ['Z']]) })); ink(dome)
  // the slit, straight from the rim to the crown, between two rails; dark inside
  const W = 104, T0 = Y - Math.sqrt(Q0 * Q0 - W * W) + 10
  within(dome, () => { r('B', Q(X - W, Y - Q0 - 20, W * 2, Q0 + 90)) })
  // the fork that carries the telescope, inside
  at('mount', 0, 0, 1, 0, () => within(dome, () => { r('K', Q(X - 120, Y - 156, 240, 220)); for (const x of [-84, 74]) for (const y of [-128, -76]) dot(X + x, Y + y, 7) }))
  // the telescope comes up from inside, over the lower shutter and out of the slit
  at('tube', X - 16, Y - 60, 1, 6, () => {
    const band = (w, k, a, b) => [...EL(w, w * k, 180, 0, 0, a), ['L', w, b], ...EL(w, w * k, 0, 180, 0, b).slice(1), ['Z']]
    bold(() => { r('Y', band(56, .3, 60, -190)); r('Y', band(64, .32, -210, -400)); r('R', band(70, .32, -190, -236)); r('R', [...EL(86, 30, 180, 0, 0, -396), ['L', 86, -474], ...EL(86, 43, 360, 180, 0, -474).slice(1), ['Z']]); r('S', E(0, -474, 86, 43)); r('K', E(0, -474, 62, 29)) }, 5)
    ink(EL(42, 17, 190, 300, 0, -472), 5); ink(EL(64, 20, 180, 0, 0, -306), 5); ink(EL(56, 17, 180, 0, 0, -112), 5) })
  // rails, and the lower shutter in front of the tube
  within(dome, () => { for (const f of [-1, 1]) { const q = Q(X + f * (W + 17) - 17, Y - Q0 - 20, 34, Q0 + 90); ink(q, 14); r('O', q) } }); for (const f of [-1, 1]) for (const y of [-260, -190, -120, -50]) dot(X + f * (W + 17), Y + y, 6)
  { const sh = [['M', X - W, Y - 44], ...EL(W, 14, 180, 0, X, Y - 44).slice(1), ['L', X + W, Y + 60], ['L', X - W, Y + 60], ['Z']]; within(dome, () => bold(() => r('S', sh), 4)) }
  ink(ARC(X, Y, Q0, 180, 248), 16); ink(ARC(X, Y, Q0, 292, 360), 16)
  // the ring the dome turns on
  { const q = 396, at2 = (a, y) => [X + q * Math.sin(a * Math.PI / 180), Y + y + q * up * Math.cos(a * Math.PI / 180) - 6], up2 = Array.from({ length: 11 }, (_, i) => at2(-70 + i * 14, -8)), lo2 = Array.from({ length: 11 }, (_, i) => at2(70 - i * 14, 34)); bold(() => r('R', [...O(up2), ['L', ...lo2[0]], ...O(lo2).slice(1), ['Z']]), 5); for (let a = -64; a <= 64; a += 12.8) dot(...at2(a, 13), 6) }
  for (const f of [-1, 1]) { const x = X + f * 204, y = Y + 118; bold(() => r('Y', ARCH(x - 36, y - 4, 72, 122)), 5); ink(L([[x, y - 4], [x, y + 118]]), 5); ink(L([[x - 36, y + 56], [x + 36, y + 56]]), 5) }
  bold(() => r('B', ARCH(X - 98, Y + 92, 196, 202)), 4); r('O', ARCH(X - 60, Y + 134, 120, 160)); ink(L([[X, Y + 130], [X, Y + 294]]), 5); dot(X - 14, Y + 220, 6); dot(X + 14, Y + 220, 6)
  // the hill in front, the path, the woods
  bold(() => land('M', '-10,1330 260,1270 560,1236 900,1240 1240,1280 1510,1260'), 0)
  r('S', B('652,1127! 848,1127! 850,1190 800,1260 796,1340 860,1420 1000,1520! 500,1520! 580,1410 640,1330 650,1250 640,1180')); [[750, 1170, 26], [710, 1240, 32], [740, 1320, 44], [690, 1400, 56], [820, 1440, 54], [640, 1474, 48]].forEach(([x, y, q]) => ink(O([[x - q, y + 4], [x - q * .5, y - q * .32], [x + q * .5, y - q * .3], [x + q, y + 4]]), 5))
  each(6, i => pine([330, 1130, 100, 1400, 250, 1270][i], [1400, 1400, 1570, 1590, 1590, 1580][i], [260, 270, 540, 580, 330, 300][i], 'G', 'M', [3, 3, 4, 4, 3, 3][i])); grass(440, 1450, 1.2); grass(1030, 1440, 1.1); grass(1110, 1484, 1.2)
}),
scene('telescope', 'Backyard Astronomer', () => {
  bg('U'); pen(5, () => world(260, 300, 170, { base: 'S', a: 0, edge: 3, more: () => { pits('Y', [[-34, -34, 26], [34, 30, 32], [40, -46, 14], [-44, 36, 16]], 5) } }))
  pen(4, () => { const q = [[560, 110], [700, 210], [850, 130], [1010, 200], [1090, 90]]; each(4, i => ink(L([q[i], q[i + 1]]), 4)); q.forEach(([x, y], i) => star(x, y, 40 - i % 2 * 8, 'Y')); star(1410, 560, 36, 'Y'); star(90, 620, 32, 'Y'); star(560, 400, 28, 'Y'); [[420, 90], [480, 260], [1240, 60], [1430, 420], [70, 90], [660, 330]].forEach(([x, y]) => dot(x, y, 7)) })
  pen(5, () => { r('G', PUFF('-30,960 60,850 200,810 340,850 415,898 530,900 660,920 780,890 900,900 1020,840 1160,860 1240,820 1380,800 1530,860! 1530,1260! -30,1260!', .36)); curl('100,950 160,890 240,910', .4); curl('1250,930 1310,880 1400,900', .4) })
  // the fence, its pales a little uneven
  pen(6, () => { r('B', Q(-20, 1008, 1540, 38)); r('B', Q(-20, 1128, 1540, 38)); each(13, i => { const x = -20 + i * 122, t = 940 + (i * 37 % 5) * 7; r('S', P([[x, 1205], [x, t + 30], [x + 40, t], [x + 80, t + 30], [x + 80, 1205]])); dot(x + 40, 1027, 5); dot(x + 40, 1147, 5) }) })
  bold(() => land('M', '-10,1204 400,1190 900,1196 1200,1192 1510,1206'), 0)
  at('tripod', 726, 640, 1, 0, () => { bold(() => { r('B', P('-8,60 36,60 60,620 16,620')); r('O', P('-54,60 -8,70 -216,800 -266,800')); r('O', P('32,70 78,60 286,790 236,800')); r('E', B('-108,360! 130,360! 142,384! 130,404! -108,404! -120,384!')) }, 5); r('R', RND('-70,20 90,20 80,84 -60,84', 12)); 0 })
  at('scope', 736, 610, 1.06, -32, () => { bold(() => { r('E', RND('-420,-24 -330,-24 -330,24 -420,24', 8)); r('R', B('-470,-32! -424,-24! -424,24! -470,32! -478,0')); r('E', RND('-340,-46 -250,-46 -250,46 -340,46', 10)); r('O', Q(-256, -66, 420, 132)); r('Y', B('160,-66! 200,-92! 420,-92! 420,92! 200,92! 160,66!')); r('S', RND('410,-106 460,-106 460,106 410,106', 12)); r('E', RND('-180,-144 40,-144 40,-98 -180,-98', 14)); r('R', RND('-212,-152 -172,-152 -172,-90 -212,-90', 8)) }, 6); r('E', Q(-256, -66, 60, 132)); r('Y', Q(60, -66, 44, 132)); ink(L('-130,-98 -130,-68'), 14); ink(L('-10,-98 -10,-68'), 14); ink(E(-294, 0, 18), 6) })
  // a crate for the lamp, the mug and the atlas
  at('crate', 218, 1420, .92, 0, () => { const dx = 90, dy = -74; bold(() => { r('B', Q(-170, -170, 320, 170)); r('O', P([[150, -170], [150 + dx, -170 + dy], [150 + dx, dy], [150, 0]])); r('O', P([[-170, -170], [-170 + dx, -170 + dy], [150 + dx, -170 + dy], [150, -170]])) }, 5); ink(L('-170,-114 150,-114'), 6); ink(L('-170,-56 150,-56'), 6); ink(L([[150, -114], [150 + dx, -114 + dy]]), 5); ink(L([[150, -56], [150 + dx, -56 + dy]]), 5); for (const x of [-150, 130]) for (const y of [-142, -85, -28]) dot(x, y, 5) })
  at('lamp', 150, 1240, 1.08, 0, () => { bold(() => at('knob', 0, 0, 1, 0, () => r('R', B('-20,-158! 20,-158! 22,-180 12,-196 -12,-196 -22,-180'))), 5); bold(() => { r('E', P('-54,0 54,0 46,-36 -46,-36')); r('Y', B('-42,-36! 42,-36! 54,-82 40,-126! -40,-126! -54,-82')); r('E', P('-54,-122 54,-122 28,-162 -28,-162')) }, 5); r('O', B('0,-110! 17,-80 14,-54 0,-46 -14,-54 -17,-80')) })
  at('mug', 314, 1236, 1.08, 0, () => { ink(O('38,-66 72,-62 70,-30 36,-22'), 12); bold(() => { r('R', B('-42,-84! 42,-84! 36,-4! 0,4 -36,-4!')) }, 5); r('S', E(0, -84, 42, 12)); ink(O('-14,-108 -22,-126 -8,-142 -16,-162'), 6); ink(O('14,-108 6,-126 20,-142 12,-162'), 6) })
  // the cat has seen it all: curled up on a cushion
  at('cat', 1186, 1396, 1, 0, () => {
    bold(() => r('R', B('-250,-40! -262,10 -246,60! -120,84 0,88 120,84 246,60! 262,10 250,-40! 120,-70 -120,-70')), 6); ink(O('-248,14 -120,38 0,42 120,38 248,14'), 5); for (const x of [-205, 205]) ink(O([[x * 1.05, 30], [x, 42], [x * .97, 54]]), 5)
    bold(() => { r('O', B('-176,-4 -190,-70 -150,-130 -70,-158 30,-161 120,-132 172,-72 176,-6 120,30 0,38 -120,30')) }, 6)
    ink(O('60,24 20,-30 36,-90 96,-116 144,-94'), 6)
    bold(() => { const tail = B('176,-52! 198,0 154,44 60,60 -30,60 -64,46 -64,20 -34,8 40,12 104,0 146,-22'); r('O', tail); within(tail, () => at('ring', 0, 0, 1, 0, () => [['-90,0! -14,0! -22,44 -14,96! -90,96!'], ['22,0! 54,0! 58,44 66,96! 34,96! 26,44'], ['88,-10! 118,-20! 130,24 148,90! 112,90! 98,40']].forEach(([q]) => r('S', B(q))))); ink(tail); r('O', B('-204,-74! -212,-146! -162,-114! -128,-108 -94,-114! -48,-146! -44,-78! -36,-34 -62,12 -122,30 -182,12 -208,-28')) }, 6)
    ink(O('-198,-118 -194,-98 -186,-84'), 5); ink(O('-60,-118 -62,-98 -70,-84'), 5); ink(O('-168,-38 -154,-28 -140,-38'), 6); ink(O('-112,-42 -98,-32 -84,-42'), 6); ink(B('-134,-16! -118,-16! -126,-6!'), 3, true); ink(O('-140,4 -132,6 -126,-4 -120,6 -110,2'), 5); ink(L('-176,-12 -212,-18'), 4); ink(L('-176,-4 -210,4'), 4); ink(L('-80,-14 -46,-20'), 4); for (const [a, b] of [['-24,-156 -34,-132 -30,-108'], ['14,-158 4,-134 8,-110'], ['52,-152 42,-130 46,-112']].map(q => [q[0], 0])) ink(O(a), 6); 
  })
  grass(70, 1488, 1.2); grass(620, 1440, 1.2); grass(860, 1490, 1.2); grass(1450, 1290, 1); grass(600, 1290, 1)
}),
scene('comet', 'Night of the Comet', () => {
  bg('U'); const cx = 330, cy = 440
  pen(4, () => { stars([[110, 120], [90, 760, .9], [330, 110, .8], [1400, 620, .9], [1010, 640, .8], [1250, 440, 1.1], [420, 740, .8]], 'Y', 44); for (const [x, y] of [[210, 210], [60, 330], [60, 560], [860, 560], [960, 780], [1130, 560], [1190, 760], [1330, 340], [1450, 480], [1430, 780], [510, 660]]) dot(x, y, 6) })
  // a lump of ice in a veil of gas that the wind pulls out into streams
  at('tail', cx, cy, 1, -30, () => { pen(5, () => {
    bold(() => r('L', B('-236,0 -206,-114 -96,-184 80,-202 280,-222 520,-290 760,-430! 700,-320 610,-226 640,-190 860,-222 1120,-256 1420,-250! 1160,-160 930,-92 920,-56 1120,-40 1360,20 1600,140! 1240,104 900,84 860,112 960,186 1080,290 1160,410! 920,300 620,226 300,212 80,200 -96,184 -206,114')), 4)
    r('K', B('-192,0 -166,-94 -68,-150 90,-158 270,-166 430,-196 590,-276! 540,-196 480,-128 520,-100 740,-126 960,-136 1160,-126! 960,-70 740,-22 760,14 940,34 1100,66! 880,58 660,46 620,82 690,128 750,172 794,220! 640,196 420,146 240,154 90,156 -68,150 -166,94'))
    r('S', B('-148,0 -126,-74 -48,-118 90,-114 230,-110 360,-120 460,-156! 410,-96 350,-54 390,-34 540,-46 690,-34! 590,8 500,22 490,44 560,86 640,146! 460,112 290,104 90,112 -48,118 -126,74')) })
    for (const t of ['130,-54 220,-58 310,-66', '150,-10 260,-10 380,-4', '130,48 230,50 330,62', '210,-126 330,-140 430,-168', '680,24 800,34 920,54', '300,114 420,126 530,152']) ink(O(t), 4) })
  bold(() => r('O', RND([[-104, -20], [-78, -74], [-30, -78], [4, -108], [66, -84], [82, -34], [112, 6], [84, 58], [34, 70], [2, 104], [-54, 82], [-68, 44]].map(([x, y]) => [cx + x * .86, cy + y * .86]), 11)), 6); r('Y', B([[-20, -52], [22, -58], [40, -30], [16, -8], [-22, -18]].map(([x, y]) => [cx + x, cy + y]))); r('Y', B([[-54, 8], [-28, -2], [-12, 18], [-28, 44], [-54, 38]].map(([x, y]) => [cx + x, cy + y]))); r('Y', B([[22, 18], [48, 8], [56, 30], [38, 48], [16, 40]].map(([x, y]) => [cx + x, cy + y]))); ink(O([[cx - 14, cy - 40], [cx + 8, cy - 48], [cx + 24, cy - 36]]), 4); dot(cx - 50, cy - 24, 6); dot(cx + 64, cy - 14, 6); dot(cx + 2, cy + 64, 6)
  pen(4, () => land('L', '-10,1010 180,930 380,980 620,900 860,960 1130,860 1330,930 1510,870')); bold(() => land('K', '-10,1130 260,1070 560,1050 900,1070 1200,1030 1510,1080'), 0)
  pen(5, () => { pine(70, 1270, 330, 'G', 'G', 4); pine(1430, 1230, 380, 'G', 'G', 4); pine(1320, 1190, 230, 'G', 'G', 3); pine(200, 1200, 230, 'G', 'G', 3) })
  // the village: a lane between the houses leads up to the church
  at('v2', 0, 0, 1, 0, () => {
    bold(() => land('M', '-10,1240 200,1200 560,1196 900,1190 1200,1190 1510,1230'), 0)
    r('S', B('676,1222! 748,1236! 770,1290 860,1350 960,1430 1010,1530! 470,1530! 520,1440 640,1370 690,1300')); for (const [x, y, q] of [[722, 1284, 18], [700, 1340, 26], [810, 1372, 28], [640, 1430, 34], [790, 1436, 36], [700, 1482, 38], [890, 1474, 32]]) ink(O([[x - q, y + 5], [x, y - 7], [x + q, y + 5]]), 5)
    const puff = (x, y, k) => ink(O([[x, y], [x - 14 * k, y - 26 * k], [x + 10 * k, y - 50 * k], [x - 8 * k, y - 80 * k], [x + 14 * k, y - 104 * k]]), 6)
    // the church: tower with its door to the lane, the nave behind
    at('church', 0, 0, 1, 0, () => {
      const N = P([[836, 1210], [1090, 1160], [1090, 1030], [836, 1080]]), R = P([[828, 1094], [1110, 1038], [1070, 936], [806, 988]]), A = P([[664, 1220], [766, 1236], [766, 900], [664, 884]]), C = P([[766, 1236], [850, 1219], [850, 883], [766, 900]]), H = P([[650, 896], [766, 916], [757, 690]]), J = P([[766, 916], [866, 896], [757, 690]])
      bold(() => { r('S', N); r('O', R) }, 5); at('tiles', 0, 0, 1, 0, () => shingles([[806, 988], [1070, 936], [1110, 1038], [828, 1094]], 6, 2, 'O', 'B'))
      bold(() => { r('S', A); r('L', C); r('O', H); r('B', J) }, 5)
      for (const u of [.56]) ink(L([[757 - 107 * u, 690 + 206 * u], [757 + 9 * u, 690 + 226 * u], [757 + 109 * u, 690 + 206 * u]]), 5)
      ink(L('757,690 757,636'), 9); ink(L('739,656 775,656'), 9)
      bold(() => r('Y', E(715, 978, 33, 36)), 3); ink(L('715,978 715,956'), 6); ink(L('715,978 729,986'), 6)
      ink(L('664,1050 766,1066 850,1049'), 6)
      bold(() => r('Y', B('792,1016! 792,966 808,944 824,960 824,1010!')), 2)
      bold(() => r('B', B('684,1222! 684,1140 700,1112 716,1108 732,1120 746,1148 746,1232!')), 3); dot(732, 1178, 6); ink(O('698,1140 698,1180 698,1210'), 4); ink(O('715,1132 715,1180 715,1214'), 4)
      for (const x of [876]) bold(() => r('Y', P([[x, 1176], [x, 1118], [x + 18, 1098], [x + 38, 1110], [x + 38, 1168]])), 2)
    })
    cottage(1053, 1256, 118, 118, 170, 1, { wall: 'Y', side: 'L', roof: 'O', roof2: 'B', cols: 4, rows: 2, door: 'G', chim: 1 }); puff(1163, 934, .8)
    cottage(490, 1262, 118, 118, 170, -1, { wall: 'S', side: 'L', roof: 'O', roof2: 'B', cols: 4, rows: 2, door: 'B', up: 1, win: 0 })
    cottage(1244, 1424, 184, 172, 330, 1, { wall: 'L', side: 'S', roof: 'B', roof2: 'O', cols: 6, rows: 3, door: 'G', up: 1 })
    cottage(258, 1424, 184, 172, 330, -1, { wall: 'L', side: 'S', roof: 'B', roof2: 'O', cols: 6, rows: 3, door: 'O', chim: 1 }); puff(66, 984, 1)
    const shrub = (x, y, k) => at('shrub', x, y, k, 0, () => { bold(() => r('G', PUFF('-106,60! -116,-10 -84,-62 -20,-92 44,-84 96,-40 108,20 104,60!', .36)), 3); curl('-66,-10 -40,-42 0,-38', .4, 5); curl('14,14 44,-12 74,6', .4, 5) })
    shrub(110, 1490, 1.15); shrub(300, 1520, .8); shrub(1390, 1490, 1.2); shrub(1190, 1524, .74); grass(480, 1400, 1.1); grass(1010, 1390, 1); grass(610, 1330, .8); grass(880, 1290, .8)
  })
}),
scene('moonlanding', 'Footsteps on the Moon', () => {
  bg('U'); const p = camSA(600, 1110, 119, 30, 13, 30), poly = q => P(q.map(v => p(...v)))
  const disc = (x, y, z, q) => B(Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180; return p(x + q * Math.cos(a), y, z + q * Math.sin(a)) }))
  const bar = (a, b, w = .17) => { const [x, y] = p(...a), [u, v] = p(...b), l = Math.hypot(u - x, v - y), h = w * 61, m = -(v - y) / l * h, n = (u - x) / l * h; return P([[x + m, y + n], [u + m, v + n], [u - m, v - n], [x - m, y - n]]) }
  // the faces of a solid (corners from above, going round) that the eye sees, far ones first
  const solid = (ring, lo, hi, cs) => { r(cs.at(-1), poly(ring.map(([x, z]) => [x, hi, z]))); ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length], q = [[x, hi, z], [u, hi, v], [u, lo, v], [x, lo, z]].map(e => p(...e)); if (frontSA(q)) r(cs[i % (cs.length - 1)], P(q)) }) }
  pen(4, () => { [[620, 110, 1], [1010, 150, .8], [1390, 330, .9], [80, 540, .8]].forEach(([x, y, k], i) => i % 2 ? star(x, y, 40 * k, 'Y') : twink(x, y, 62 * k, 'Y')); [[480, 200], [820, 70], [1160, 110], [1420, 120], [1250, 230], [150, 640], [430, 60], [60, 70]].forEach(([x, y]) => dot(x, y, 6)) })
  world(230, 250, 168, { base: 'K', a: 16, edge: 3, w: 5, more: () => { lands('G') } })
  pen(4, () => land('L', '-10,800 130,750 300,780 480,720 700,770 900,730 1120,650 1290,680 1510,610'))
  bold(() => land('E', '-10,850 300,830 700,840 1100,820 1510,840'), 0)
  pen(5, () => pits('L', [[1390, 905, 84, .28], [110, 930, 80, .26], [330, 1380, 190, .27], [640, 1300, 60, .3]], 5))
  pen(5, () => r('L', B(Array.from({ length: 12 }, (_, i) => p(2.2 * Math.cos(i * Math.PI / 6) + .1, 0, 1.9 * Math.sin(i * Math.PI / 6) + 1.6)))))
  // the lander: octagon below, cabin above, four legs with dished feet
  const oct = [[-2.1, -1], [-2.1, 1], [-1, 2.1], [1, 2.1], [2.1, 1], [2.1, -1], [1, -2.1], [-1, -2.1]], y0 = 1.55, y1 = 3.05
  const pad = (a, b, q = 4.4) => { const [x, y] = p(a * q, q < 4 ? 2 : .2, b * q); at('pad', x, y, q < 4 ? .5 : 1, 0, () => bold(() => { r('S', B('-84,-8! -68,30 0,48 68,30 84,-8!')); r('E', E(0, -8, 84, 20)) }, 5)) }
  const leg = ([a, b], q = 4.4) => { const far = q < 4, foot = [a * q, far ? 2 : .3, b * q]; pad(a, b, q); bold(() => { r('O', bar([a * 2.05, y1 - .1, b * 2.05], foot, .3)) }, 4); const [x, y] = p(...foot); bold(() => r('O', E(x, y - 2, 24, 17)), 3) }
  pen(5, () => { leg([0, -1], 1.5); leg([1, 0]) })
  { const [x, y] = p(0, 1.1, 0); bold(() => r('E', B([[x - 44, y - 60], [x - 60, y], [x - 104, y + 50], [x, y + 74], [x + 104, y + 50], [x + 60, y], [x + 44, y - 60]].map((q, i) => i === 2 || i === 4 ? cor(q) : q))), 4); ink(O([[x - 72, y + 16], [x, y + 30], [x + 72, y + 16]]), 5) }
  bold(() => solid(oct, y0, y1, 'OYOS'), 6)
  // cabin: a faceted front pushed back, the engine room behind it
  bold(() => {
    solid([[-1.1, -2.2], [-1.1, -1], [1.1, -1], [1.1, -2.2]], y1, 5, 'EEK')
    const front = [[-1.05, 3.1], [-1.5, 3.7], [-1.5, 4.9], [-.95, 5.7], [.95, 5.7], [1.5, 4.9], [1.5, 3.7], [1.05, 3.1]], zf = 1.65, zb = -1.05
    front.forEach(([x, y], i) => { const [u, v] = front[(i + 1) % 8], q = [[x, y, zb], [u, v, zb], [u, v, zf], [x, y, zf]].map(e => p(...e)); if (frontSA(q)) r('SESE'[i % 4], P(q)) })
    r('S', poly(front.map(([x, y]) => [x, y, zf])))
  }, 6)
  bold(() => { leg([-1, 0]); leg([0, 1]) }, 0)
  const at3 = (...t) => t.map(v => p(...v)), seam = (w, ...t) => ink(L(at3(...t)), w), Z = 1.65
  for (const f of [1, -1]) { const w = P([[f * .3, 5.3, Z], [f * 1.16, 5.2, Z], [f * .34, 4.38, Z]].map(v => p(...v))); r('K', w, 9) }
  seam(5, [-1.5, 4.05, Z], [-.5, 4.05, Z]); seam(5, [1.5, 4.05, Z], [.5, 4.05, Z]); seam(5, [-1.5, 4.3, .4], [-1.5, 4.3, -1.05]); seam(5, [-1.5, 4.9, .4], [-1.5, 3.7, .4])
  r('Y', poly([[-.46, 4.12, Z], [.46, 4.12, Z], [.46, 3.1, Z], [-.46, 3.1, Z]])); { const [x, y] = p(.26, 3.74, Z); ink(E(x, y, 9), 5) }
  // foil on the lower stage, in folds
  for (const [a, b, n] of [[[-1, 2.1], [1, 2.1], 5], [[-2.1, 1], [-1, 2.1], 3]]) { const q = (u, y) => [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u]; seam(5, q(0, 2.4), q(1, 2.4)); seam(4, ...Array.from({ length: n + 1 }, (_, i) => q(i / n, i % 2 ? 2.4 : 1.55))) }
  seam(5, [1, 2.4, 2.1], [2.1, 2.4, 1])
  // on the roof: the round hatch, the dish, two rods
  { const [x, y] = p(.1, 5.7, -.1); bold(() => { r('S', B([cor([x - 62, y - 34]), [x - 62, y - 4], [x, y + 10], [x + 62, y - 4], cor([x + 62, y - 34])])); r('E', E(x, y - 36, 62, 17)) }, 4) }
  { const [x, y] = p(-.9, 5.6, .9); ink(P([[x - 22, y + 6], [x + 14, y + 10], [x + 4, y - 14], [x - 16, y - 16]]), 3, true); ink(L([[x - 4, y - 6], [x - 34, y - 80]]), 11); at('dish', x - 44, y - 100, 1, -38, () => { bold(() => { r('S', B('-74,0! -52,44 0,62 52,44 74,0!')); r('K', E(0, 0, 74, 24)) }, 4); ink(L('0,0 0,-44'), 7); dot(0, -48, 9) }) }
  { const [x, y] = p(1.1, 5.7, -.2); ink(P([[x - 20, y + 4], [x + 20, y + 4], [x + 11, y - 18], [x - 11, y - 18]]), 3, true); ink(L([[x, y - 10], [x + 40, y - 130]]), 7); dot(x + 41, y - 136, 10) }
  // the small jets at the corners of the cabin
  for (const [q, f] of [[[-1.5, 4.7, -.55], -1], [[1.5, 4.55, 1.2], 1]]) { const [x, y] = p(...q); at('jet', x, y, [f, 1], 0, () => bold(() => { r('E', P('26,-18 54,-44 -54,-44 -26,-18'.replace('26,-18 54,-44 -54,-44 -26,-18', '14,-20 34,-58 -2,-58 -2,-20'))); r('E', P('14,20 34,58 -2,58 -2,20')); r('E', P('24,-12 62,-26 62,26 24,12')); r('S', RR(-10, -24, 40, 48, 8)) }, 3)) }
  // porch and ladder
  bold(() => solid([[-1.3, 1.65], [-1.3, 2.5], [.66, 2.5], [.66, 1.65]], 2.9, 3.2, 'SSK'), 4)
  bold(() => r('S', poly([[-.36, 2.94, 2.52], [.36, 2.94, 2.52], [.36, .95, 4.06], [-.36, .95, 4.06]])), 4); each(6, i => { const u = (i + 1) / 7, y = 2.94 - 1.99 * u, z = 2.52 + 1.54 * u; seam(7, [-.36, y, z], [.36, y, z]) })
  // two windows with round heads beside the hatch
  at('port', 0, 0, 1, 0, () => bold(() => { for (const x of [-.88, .88]) r('K', B([[-.23, 3.4], [-.23, 3.7], [-.13, 3.88], [0, 3.93], [.13, 3.88], [.23, 3.7], [.23, 3.4]].map(([u, y], i) => i % 6 ? p(x + u, y, Z) : cor(p(x + u, y, Z))))) }, 2))
  // the flag, and the first steps
  ink(L('1246,474 1246,1130'), 11); ink(L('1246,484 1458,476'), 7); dot(1246, 466, 13); const flag = B('1250,486! 1310,480 1370,488 1456,478! 1450,560 1460,652! 1380,676 1316,648 1258,664!'); bold(() => r('R', flag), 5); r('Y', STARS(1352, 574, 58, 6)); ink(O('1290,500 1284,560 1292,630'), 4); ink(O('1424,506 1418,570 1426,640'), 4)
  bold(() => r('S', B('1186,1140! 1206,1112 1250,1100 1300,1112 1322,1140! 1250,1152')), 3)
  // boot soles, left and right, smaller towards the foot of the ladder; the toes point away from it
  const print = (x, y, k, a, f) => at('print', x, y, [k, k * .72], 0, () => at('sole', 0, 0, [f, 1], a, () => {
    for (const t of ['-38,24! -48,-30 -50,-84 -22,-124 16,-126 46,-90 48,-36 36,24!', '-42,38! 42,38! 42,92 0,118 -42,92']) { r('L', B(t), 5); ink(B(t), 5) }
    for (const [v, w] of [[-72, 18], [-26, 18]]) ink(L([[-w, v], [w, v]]), 7) }))
  each(5, i => { const [x, y, k, a] = [[1058, 1194, .62, 126], [1082, 1318, .68, 126], [1204, 1276, .75, 126], [1242, 1412, .83, 126], [1380, 1366, .91, 126]][i]; print(x, y, k, a, i % 2 ? -1 : 1) })
  for (const [x, y, w] of [[1440, 1040, 90], [110, 1310, 90], [840, 1450, 140], [120, 1476, 130]]) stoneSA(x, y, w, 'S')
}),
scene('starbear', 'The Great Bear', () => {
  bg('U')
  // night and firs under him
  pen(4, () => { ;[[110, 120, 1], [1290, 120, 1.1], [1420, 600, .8], [90, 660, .9], [470, 110, .8]].forEach(([x, y, k], i) => i % 2 ? star(x, y, 38 * k, 'Y') : twink(x, y, 60 * k, 'Y')); [[300, 70], [250, 190], [660, 150], [1010, 80], [1400, 260], [1440, 470], [1400, 850], [40, 590], [180, 800], [230, 560]].forEach(([x, y]) => dot(x, y, 6)) })
  pen(4, () => { land('L', '-10,1110 160,1004 400,990 700,980 1000,990 1230,1004 1370,1070 1510,1010')
  })
  // firs far off, narrow ones of one piece
  pen(4, () => [[372, 1296, 40, 160], [452, 1300, 58, 300], [1010, 1296, 62, 290], [1092, 1290, 42, 190], [842, 1300, 40, 170]].forEach(([x, y, w, h]) => at('spire', x, y, [w / 50, h / 200], 0, () => r('M', B('0,-200! 8,-168 22,-146! 12,-146 24,-116 36,-102! 22,-102 32,-72 46,-52! 28,-54 38,-20 54,0! -54,0! -38,-20 -28,-54 -46,-52! -32,-72 -22,-102 -36,-102! -24,-116 -12,-146 -22,-146! -8,-168')))))
  bold(() => land('G', '-10,1290 300,1270 700,1290 1100,1260 1510,1290'), 0)
  pen(5, () => r('K', B('712,1293! 766,1291! 800,1318 750,1350 690,1390 730,1440 830,1510! 560,1510! 560,1440 580,1370 660,1330 720,1306'))); for (const [x, y] of [[650, 1400], [690, 1470], [610, 1470], [744, 1326]]) ink(O([[x - 26, y + 5], [x, y - 5], [x + 26, y + 5]]), 4)
  const fir = (x, y, w, h, n, c, c2) => at('fir', x, y, [w / 100, h / 400], 0, () => { r('B', B('-16,-60! 16,-60! 20,0! -20,0!')); each(n, i => { const u = (n - i) / n, a = 24 + 76 * u, b = -36 - i * 300 / n, t = b - 330 / n - 40; r(i % 2 ? c2 : c, B(`0,${t}! ${a * .3},${(t + b) / 2 + 6} ${a},${b}! ${a * .72},${b + 14} ${a * .44},${b + 8}! ${a * .2},${b + 26} 0,${b + 16}! ${-a * .24},${b + 26} ${-a * .5},${b + 8}! ${-a * .76},${b + 14} ${-a},${b}! ${-a * .3},${(t + b) / 2 + 6}`)) }) })
  pen(5, () => { fir(288, 1480, 100, 360, 4, 'M', 'G'); fir(60, 1570, 190, 600, 4, 'G', 'M'); fir(1158, 1500, 118, 380, 3, 'M', 'G'); fir(1406, 1580, 180, 640, 5, 'G', 'M') })
  at('bear', 0, -70, 1, 0, () => {
    const torso = B('352,470! 392,400 500,350 640,348 760,350 870,306 950,290 1030,318 1090,350 1150,352 1206,384 1245,428 1300,452 1345,470 1354,498 1336,522 1318,546 1284,562 1220,582 1160,622 1140,690 1096,752 1010,786 880,792 760,776 650,736 540,700 420,700 340,620 326,540')
    const hind = B('326,560 372,490 466,466 552,500 606,590 612,690 572,770 500,834 446,884 430,922 456,946 500,958 516,980 500,998 400,1002 290,998 262,976 254,930 270,888 306,842 322,790 326,730 316,640')
    const fore = B('850,500 890,410 980,390 1070,440 1120,540 1156,634 1136,730 1084,814 1060,880 1072,918 1116,938 1160,956 1180,980 1162,1000 1080,1003 970,1000 934,984 928,944 940,896 938,840 918,780 874,722 850,640')
    // the far legs: the fore one is lifted for the next step, the hind one comes forward under the belly
    const farF = B('1040,690! 1120,600 1196,584! 1262,640 1312,704 1330,764 1326,812 1352,850 1362,896 1340,926 1300,930 1262,908 1240,866 1236,820 1212,786 1150,778 1060,770!')
    const farH = B('560,700! 700,716 772,752! 782,806 756,850 714,884 704,912 736,928 782,938 800,958 786,974 690,976 616,972 594,952 598,908 622,866 626,820 590,770!')
    const ear = B('1096,380 1078,336 1092,296 1130,282 1164,302 1172,344 1158,382 1126,396'), ear2 = B('1176,372 1168,322 1192,296 1222,310 1232,352 1220,392')
    for (const s of [farF, farH, ear2, torso, hind, fore, ear]) ink(s, 21)
    r('K', ear2); 
    const wave = (x0, x1, a, b) => { const w = v => [[x0, v + 8], [(x0 + x1) / 2, v - 10], [x1, v + 8]]; return [...O(w(a)), ['L', ...w(b)[2]], ...O(w(b).reverse()).slice(1), ['Z']] }
    const leg = (sh, x0, x1, ys, cs) => { r(cs.at(-1), sh); within(sh, () => cs.slice(0, -1).split('').forEach((c, i) => r(c, wave(x0, x1, ys[i], ys[i + 1])))) }
    r('M', farH); within(farH, () => { r('K', wave(520, 860, 660, 850)); r('Y', wave(520, 860, 850, 894)) }); ink(farH)
    r('M', farF); within(farF, () => { r('K', B('1000,560! 1400,560! 1400,796 1310,796 1210,850! 1000,850!')); r('Y', B('1190,850! 1226,812 1290,786 1370,790! 1384,826! 1310,828 1250,856 1214,888!')) }); ink(farF)
    // the back and the flank: long bands of night sky, from the neck to the rump
    r('L', torso)
    within(torso, () => { const back = [[300, 470], [420, 385], [560, 350], [760, 350], [950, 290], [1090, 340], [1200, 372]], low = [[300, 690], [420, 690], [580, 676], [740, 768], [950, 796], [1090, 760], [1200, 700]]
      const e = u => back.map(([x, y], i) => [x, y + (low[i][1] - y) * u + 10 * Math.sin(i * 1.9 + u * 5)])
      r('K', [...O(e(.87)), ['L', ...e(1.15).at(-1)], ...O(e(1.15).reverse()).slice(1), ['Z']]) })
    // head and collar
    within(torso, () => { r('L', B('1020,250! 1450,250! 1450,800! 960,800! 990,680 1030,590 1030,480 1010,380')); r('O', B('990,250! 1056,250! 1062,380 1106,480 1180,548 1280,590! 1240,700! 1130,640 1050,560 1008,480 986,380')) }); ink(torso)
    for (const [x, y] of [[1026, 344], [1040, 420], [1182, 584]]) dot(x, y, 8)
    r('B', B('1296,450 1345,470 1354,498 1330,504 1306,484')); ink(O('1336,524 1304,532 1262,520'), 6); dot(1224, 440, 10, 11); ink(O('1202,418 1222,413 1242,424'), 5)
    r('L', ear); r('P', B('1110,364 1102,334 1116,312 1140,318 1146,344 1138,366 1124,374'))
    // the haunch and the shoulder: a moon and a sun
    leg(hind, 240, 660, [380, 800, 850, 900], 'LYOM')
    bold(() => r('Y', [...ARC(462, 630, 98, 60, 300), ['C', 420, 580, 420, 680, ...pol(462, 630, 98, 60)], ['Z']]), 0); ink(hind)
    leg(fore, 820, 1200, [360, 800, 850, 900], 'LYOM'); within(fore, () => { each(12, i => r('R', PET(984, 566, i * 30, 48, 122, 50, .5))); r('Y', E(984, 566, 52)) }); ink(fore)
    for (const t of ['1150,470 1158,492 1176,508', '1182,512 1192,530 1210,540', '700,738 718,726 740,726', '772,760 790,748 812,748', '900,336 924,326 950,328', '850,362 874,350 898,350', '500,392 524,382 550,384', '690,560 706,574 726,578', '740,500 756,514 776,518']) ink(O(t), 4)
    // toes; the claws of the lifted paw stick out in front
    for (const [x, y, k, g] of [[1156, 996, 1, -22], [488, 994, 1, -22], [778, 970, .8, -12]]) for (const [u, h] of [[-50, 0], [-92, 8]]) ink(O([[x + u * k, y + g], [x + (u - 5) * k, y + g - (13 + h / 2) * k], [x + (u - 1) * k, y + g - (26 + h) * k]]), 6)
    at('toes', 1338, 926, .9, 22, () => { for (const [u, h] of [[-22, 40], [-54, 40]]) ink(O([[u, -2], [u - 7, -h * .6], [u, -h]]), 6) })
  })
  // he walks on a bank of cloud
  at('bank', 0, 24, 1, 0, () => { bold(() => r('P', PUFF('150,960 176,916 240,906 300,922 372,912 450,920 520,910 590,922 670,908 760,920 850,908 930,922 1010,910 1090,922 1170,908 1240,928 1270,966 1210,1000 1120,1012 1010,1004 900,1020 780,1006 660,1020 540,1004 430,1016 320,1002 210,1004', .34)), 3); for (const t of ['300,968 350,944 410,956', '640,966 700,944 770,960', '1000,964 1060,944 1116,958']) curl(t, .4, 5) })
  // the stars of the Great Bear, joined
  const q = { a: [84, 470, 46], b: [196, 352, 44], c: [392, 330, 44], d: [648, 386, 46], e: [816, 292, 52], f: [806, 536, 46], g: [682, 572, 46] }
  const go = (a, b) => { const [x, y] = q[a], [u, v] = q[b], n = Math.round((Math.hypot(u - x, v - y) - 92) / 40), l = Math.hypot(u - x, v - y), m = k => [x + (u - x) * k / l, y + (v - y) * k / l], g = (l - 104) / (n - .45); each(n, i => ink(L([m(52 + i * g), m(52 + i * g + g * .55)]), 8)) }; for (const s of ['ab', 'bc', 'cd', 'de', 'ef', 'fg', 'gd']) go(...s)
  for (const k of 'abcdefg') { const [x, y, s] = q[k]; bold(() => chub(x, y, s, 'Y', k.charCodeAt(0) * 13), 2) }
}),
scene('galaxy', 'Spiral Galaxy', () => {
  bg('U')
  // a whole galaxy at 0,0 of radius about 600: arms that wind out of the core, dust between them
  const turn = (a, t, k = 1) => pol(0, 0, 92 * Math.exp(.0059 * t) * k, a + t), wide = (u, near) => (near ? 1.22 - u * .36 : Math.min(1, .35 + u * 2.2)) * (u > .6 ? Math.cos((u - .6) / .4 * Math.PI / 2) ** .9 : 1)
  const lane = (a, lo, hi, end, amp = 0, ph = 0, from = -30, near = false) => { const n = 34, e = v => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, o = amp * Math.sin(u * 26 + ph + v * 3) * (u < .97 ? 1 : 0); return turn(a, from + (end - from) * u, 1 + (v + o) * wide(u, near)) }), p = e(lo), q = e(hi); return [...O(p), ['L', ...q.at(-1)], ...O(q.reverse()).slice(1), ['Z']] }
  pen(4, () => {
    // neighbours in the corners
    at('near', 175, 170, .2, 24, () => { for (const a of [0, 120, 240]) r('P', lane(a, -.42, .42, 280)); r('Y', E(0, 0, 210, 190)) })
    at('near', 1320, 1335, 1, -30, () => { r('O', E(0, 0, 178, 58)); r('S', E(0, 0, 128, 34)); r('Y', E(0, 0, 50, 44)); ink(O('-150,14 -90,26 -50,28'), 4); ink(O('50,-28 90,-26 150,-14'), 4) })
    at('near', 1370, 150, 1, 50, () => { r('K', E(0, 0, 96, 46)); r('S', E(0, 0, 44, 22)); ink(EL(72, 34, 200, 330), 4); ink(EL(72, 34, 20, 150), 4) })
    stars([[120, 1290, 1.2], [310, 1420, .9], [700, 90, .9], [80, 480, .8], [1430, 420, .9], [1420, 1080, .8], [1010, 110, .7], [900, 1430, .8]], 'S', 46); [[430, 90], [560, 60], [60, 340], [860, 60], [1180, 80], [1450, 260], [1450, 920], [60, 1120], [210, 1230], [450, 1440], [620, 1420], [1080, 1420]].forEach(([x, y], i) => dot(x, y, 6 + i % 2 * 3)) })
  at('great', 750, 750, [1.12, .92], -22, () => {
    const A = [[0, 322], [180, 322]], M = [[92, 262], [272, 262]]
    pen(6, () => { M.forEach(([a, e], i) => { bold(() => r('P', lane(a, -.26, .28, e, .05, i)), 2); r('O', lane(a, -.1, .12, e - 14, .02, i)) })
      A.forEach(([a, e], i) => { bold(() => r('L', lane(a, -.42, .44, e, .07, i * 2, -30, true)), 4); r('K', lane(a, -.27, .27, e - 10, .04, i + 1, -30, true)); r('S', lane(a, -.1, .1, e - 26, .02, i, -30, true)) }) })
    // star clusters on the arms, dust along them
    A.forEach(([a], i) => { for (const [t, q] of [[196, 40], [248, 46], [296, 42]]) bold(() => r('Y', STARS(...turn(a, t), q, t)), 1); })
  })
  bold(() => r('O', E(750, 750, 206, 166, -22)), 5); r('Y', E(750, 750, 154, 122, -22)); r('S', TWINK(750, 750, 100, .3, 0, 1.1))
}),
scene('eclipse', 'Total Eclipse', () => {
  bg('U'); const X = 750, Y = 392
  pen(4, () => { [[100, 110, 1], [1390, 130, 1], [100, 520, .8], [1400, 640, .8], [350, 90, .6]].forEach(([x, y, k], i) => i % 2 ? star(x, y, 40 * k, 'S') : twink(x, y, 60 * k, 'S')); [[230, 200], [60, 330], [1260, 90], [1440, 330], [1290, 520], [330, 470], [1130, 640]].forEach(([x, y]) => dot(x, y, 6)) })
  // the corona: two even layers of long rays that all sweep the same way, longest to the left and right
  const CY = 372, reach = a => { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); return 1 / Math.hypot(c / 1.24, n) }
  const RAY = (a, half, r0, l, sweep) => { const L = [], R = [], n = 7; for (let i = 0; i < n; i++) { const t = i / n, q = r0 + l * t, m = a + sweep * t ** 1.6, h = half * (1 - t) ** 1.15; L.push(pol(X, CY, q, m - h)); R.unshift(pol(X, CY, q, m + h)) } cor(L[0]); cor(R.at(-1)); return B([...L, cor(pol(X, CY, r0 + l, a + sweep)), ...R]) }
  pen(5, () => { bold(() => each(16, i => { const a = i * 22.5 + 11.25; r(i % 2 ? 'L' : 'O', RAY(a, 13, 168, 178 * reach(a) ** 2.2, 13)) }), 4); bold(() => each(16, i => { const a = i * 22.5; r(i % 2 ? 'S' : 'Y', RAY(a, 11.25, 168, 112 * reach(a) ** 1.8, 6)) }), 2) })
  bold(() => r('Y', E(X, CY, 182)), 4); r('E', E(X, CY, 150)); pen(5, () => at('in', X, CY, .76, 0, () => { r('L', B([[-110, -92], [-66, -108], [-38, -72], [-50, -22], [-100, -6], [-134, -42]])); pits('L', [[70, -40, 32], [-44, 98, 40], [-150, 48, 24], [76, 82, 18]], 5) }))
  { const [x, y] = pol(X, CY, 167, -38); bold(() => r('O', TWINK(x, y, 72, .25, 0, 1)), 1); r('Y', STARS(1320, 300, 36)) }
  pen(4, () => land('L', '-10,1050 200,985 430,1030 700,975 960,1025 1230,965 1510,1015')); bold(() => land('G', '-10,1100 380,1080 800,1074 1200,1080 1510,1096'), 0)
  // rough stones: the front, the narrow side that turns away, cracks and hollows
  const stone2 = (front, side, c, lines = [], w = 6) => { bold(() => { if (side) r('L', RND(side, 12)); r(c, RND(front, 20)) }, w); lines.forEach(q => ink(O(q), 5)) }
  // far off, under the sun, a small gate
  at('gate', 792, 1124, .84, 0, () => at('in', -792, -1124, 1, 0, () => {
    pen(5, () => { stone2('676,900 748,894 752,980 746,1122 678,1124 672,1010', '740,896 768,904 770,1112 740,1122', 'E', ['694,950 712,970 704,996', '716,1050 700,1070'], 5); stone2('836,896 908,902 914,1000 906,1124 838,1122 832,990', '900,904 926,912 928,1112 900,1122', 'E', ['870,940 858,966 876,986', '856,1060 878,1074'], 5); stone2('648,846 760,836 938,844 946,896 850,908 652,902', 0, 'E', ['690,868 726,876 752,866', '840,866 866,880 890,874'], 5) })
  }))
  // the great gate on the left stands whole
  stone2('86,850 160,838 250,846 256,980 248,1130 260,1336 80,1344 90,1180 78,1010', '240,850 292,862 296,1080 298,1318 250,1338', 'S', ['120,930 150,960 142,1010 162,1040', '200,1120 180,1160 196,1200', '110,1250 146,1262 170,1246', '212,900 224,930'])
  stone2('392,846 480,840 548,850 542,990 556,1150 550,1334 384,1332 392,1160 380,1000', '534,854 588,866 584,1070 592,1312 540,1334', 'S', ['430,900 456,936 446,976', '500,1050 480,1090 500,1130 488,1160', '416,1230 450,1246 480,1236'])
  stone2('56,738 200,720 420,730 606,722 622,790 610,850 430,858 240,852 62,862 46,800', '596,724 646,740 650,836 600,850', 'S', ['100,780 150,794 196,784', '300,760 330,790 316,820', '430,800 480,812 520,800', '540,752 566,766'])
  // of the one on the right a stone still stands, the other is broken, and the lintel lies in the grass
  bold(() => r('E', B('1058,866! 1060,820 1074,808 1110,806 1124,818 1128,866!')), 6)
  stone2('1010,852 1090,836 1172,848 1168,1000 1180,1160 1172,1334 1004,1336 1012,1170 1000,1010', '962,866 1020,852 1016,1100 1014,1334 966,1312 970,1080', 'E', ['1050,910 1080,944 1070,990 1090,1020', '1130,1090 1110,1130 1130,1170', '1040,1230 1076,1244 1100,1230'])
  stone2('1290,1040 1322,1010 1350,1034 1384,980 1424,1004 1430,1150 1424,1336 1280,1338 1290,1200', '1246,1050 1300,1034 1296,1200 1292,1336 1250,1314', 'S', ['1330,1090 1356,1120 1344,1160', '1380,1220 1360,1250 1380,1284', '1316,1280 1340,1290'])
  // crows on their way to roost
  for (const [x, y, k, a, f] of [[230, 610, 1, -8, 1], [120, 680, .7, 6, 1], [1250, 760, 1, -4, -1], [1390, 830, .74, 4, -1]]) at('crow', x, y, [k * f, k], a, () => ink(B('-62,2! -40,-8 -22,-8 -34,-40 -66,-66! -20,-58 6,-30 14,-10 34,-10 46,-2! 34,4 16,10 -2,12 -8,34 -30,56! -30,28 -26,12 -40,10!'), 3, true))
  for (const [x, y, k] of [[690, 1130, .7], [900, 1130, .7], [104, 1350, 1.1], [240, 1346, .9], [410, 1342, 1], [540, 1340, 1.2], [1030, 1342, 1.1], [1160, 1342, .9], [1420, 1344, 1.1], [700, 1230, .9], [860, 1200, .7], [340, 1190, .8], [940, 1250, .8]]) grass(x, y, k)
  // the fallen one lies deep in the grass
  stone2('700,1366 860,1346 1010,1354 1120,1342 1144,1392 1130,1436 1020,1446 900,1438 790,1448 704,1440 682,1410', '706,1370 760,1322 900,1310 1060,1312 1122,1344 1010,1358 860,1350', 'E', ['750,1396 800,1410 846,1400', '960,1378 980,1398 966,1420', '1050,1390 1090,1398'])
  for (const [x, y, k] of [[716, 1462, 1.3], [768, 1466, 1], [842, 1460, 1.1], [936, 1464, 1.4], [1010, 1466, 1], [1096, 1462, 1.3], [1150, 1452, 1]]) grass(x, y, k)
  for (const [x, y, k] of [[60, 1450, 1.3], [300, 1470, 1.4], [352, 1484, .9], [520, 1440, 1.1], [1270, 1470, 1.2], [1430, 1440, 1.4]]) grass(x, y, k)
  stoneSA(180, 1450, 110, 'E'); ink(O('90,1462 150,1470 240,1464'), 5)
}),
scene('satellite', 'Satellite Sunrise', () => {
  bg('U'); const earth = E(620, 2060, 1160), sx = 1352, sy = 1130
  pen(5, () => { bold(() => each(9, i => r(i % 2 ? 'O' : 'R', PET(sx, sy, -212 + i * 23, 150, i % 2 ? 430 : 330, 74, .2))), 2); bold(() => r('Y', E(sx, sy, 218)), 3); ink(EL(158, 158, 190, 280, sx, sy), 5) })
  ink(earth, 18); r('M', earth); pen(5, () => r('K', E(620, 2060, 1108))); within(E(620, 2060, 1074), () => { pen(5, () => {
    r('G', B('170,1090 230,1040 330,1010 390,1040 450,1020 520,1040 590,1080 640,1130 700,1140 660,1190 600,1240 590,1330 540,1420 500,1500 420,1480 400,1380 350,1290 260,1280 180,1230 140,1160'))
    r('G', B('780,1030 860,1034 980,1056 1080,1090 1160,1130 1240,1230 1200,1300 1140,1250 1100,1290 1060,1390 1010,1300 950,1240 880,1230 820,1170 760,1130 720,1060 740,1010'))
    r('G', B('700,1320 740,1290 756,1350 726,1420 690,1390')); r('G', B('-60,1240 40,1200 90,1260 60,1360 100,1440 40,1540 -60,1540'))
    // winds: a whirl over the sea and long streaks of cloud
    storm(896, 1416, 116, 'S', 0, .56); storm(330, 1180, 96, 'S', 10, .5); r('S', PUFF('136,1468 144,1424 190,1390 250,1384 306,1404 344,1432 356,1468!', .4))
    for (const [x, y, w] of [[660, 1240, 40], [660, 1190 + 90, 0], [130, 1310, 36], [600, 1450, 36], [760, 1220, 40], [1290, 1400, 40], [1200, 1340, 34]]) if (w) ink(O([[x - w, y], [x - w / 2, y - 9], [x, y], [x + w / 2, y - 9], [x + w, y]]), 4) }) }); ink(earth, 6)
  at('sat', 640, 570, 1.02, -22, () => {
    for (const f of [1, -1]) { ink(L([[f * 100, 0], [f * 190, -44]]), 9); ink(L([[f * 100, 0], [f * 190, 44]]), 9); bold(() => { r('E', Q(f > 0 ? 176 : -196, -100, 20, 200)); each(6, i => r((i + (i > 2)) % 2 ? 'M' : 'K', Q((f > 0 ? 196 : -496) + (i % 3) * 100, i > 2 ? 0 : -110, 100, 110))) }, 5); each(6, i => { const x = (f > 0 ? 196 : -496) + (i % 3) * 100 + 50, y = i > 2 ? 0 : -110; ink(L([[x, y + 18], [x, y + 92]]), 4); ink(L([[x - 32, y + 55], [x + 32, y + 55]]), 4) }) }
    bold(() => { r('Y', P('-110,-120 60,-150 60,140 -110,120')); r('O', P('60,-150 124,-110 124,110 60,140')) }, 6); r('S', P('-84,-86 34,-104 34,-8 -84,-4')); r('R', E(-52, 60, 26)); r('K', E(20, 64, 26)); ink(O('-84,-46 -30,-60 34,-54'), 4); ink(L('74,-104 108,-70'), 4); ink(L('74,-20 108,0'), 4); ink(L('74,70 108,60'), 4)
    bold(() => { r('E', B('-80,-124! 26,-142! 14,-196! -10,-250! -62,-242! -74,-186!')) }, 5); r('O', E(-28, -184, 24)); dot(-28, -184, 7)
    at('dish', -28, -304, .94, 14, () => { bold(() => { r('S', B('-170,-50! -140,24 -60,70 60,70 140,24 170,-50!')); r('E', E(0, -50, 170, 44)) }, 6); r('S', E(0, -44, 66, 17)); ink(O('-110,14 0,36 110,14'), 4); ink(L('-120,-36 0,-176'), 8); ink(L('120,-36 0,-176'), 8); ink(L('0,-44 0,-160'), 6); bold(() => r('R', RND('-26,-208 26,-208 18,-160 -18,-160', 8)), 3) })
    bold(() => { r('E', B('-66,128! 10,136! 6,176! -56,170!')); r('S', B('-46,172! -4,176! 4,210 34,256! -86,248! -52,206')); r('E', E(-26, 252, 60, 16, 4)) }, 5)
  })
  pen(4, () => { stars([[120, 180], [110, 830, .8], [1010, 110, .9], [1390, 420], [1180, 640, .8], [270, 440, .7], [1400, 130, .7]], 'S', 44) })
}),
scene('spacestation', 'Orbital Station', () => {
  bg('U'); pen(4, () => stars([[90, 110], [760, 80, .8], [1420, 80], [90, 760, .8], [760, 1120, .7], [1400, 1030, .8]], 'Y', 42))
  { const e = E(300, 1930, 700); ink(e, 18); pen(6, () => { r('M', e); r('K', E(300, 1930, 664)) }); within(e, () => { within(E(300, 1930, 630), () => pen(5, () => { r('G', B('60,1290 130,1240 240,1222 320,1240 380,1230 440,1260 420,1300 470,1330 450,1380 380,1390 350,1440 290,1470 250,1540 120,1540 110,1450 50,1420 20,1350')); r('G', B('600,1270 680,1280 760,1330 850,1400 930,1510 900,1560 800,1540 770,1460 700,1440 690,1390 620,1360 570,1310')); 0
    storm(236, 1396, 100, 'S', 0, .56) })) }); ink(e, 6) }
  at('moon', 1300, 1290, 1, 0, () => pen(5, () => { r('S', E(0, 0, 104)); pits('E', [[-34, -30, 30, .9], [38, 22, 24, .9], [-22, 52, 19, .9]], 5) }))
  at('station', 752, 604, 1, -14, () => {
    for (const x of [-470, 470]) for (const f of [1, -1]) { const w = x < 0 ? 104 : 88, top = f > 0 ? 80 : -420; bold(() => { r('S', Q(x - 20, f > 0 ? 20 : -430, 40, 410)); for (const s of [-1, 1]) each(4, i => r((i + (s > 0)) % 2 ? 'K' : 'L', Q(s > 0 ? x + 20 : x - 20 - w, top + i * 85, w, 85))) }, 4); for (const s of [-1, 1]) each(4, i => { const u = s > 0 ? x + 20 + w / 2 : x - 20 - w / 2, v = top + i * 85; ink(L([[u, v + 6], [u, v + 79]]), 4) }) }
    // the truss: two chords, posts and crossed braces
    for (const f of [1, -1]) { r('E', Q(f > 0 ? 300 : -606, -34, 306, 68)); ink(L([[f * 300, -34], [f * 606, -34], [f * 606, 34], [f * 300, 34]]), 13) }
    for (const f of [1, -1]) { for (const [a, b] of [[338, 420], [520, 588]]) ink(L(Array.from({ length: 4 }, (_, i) => [f * (a + (b - a) * i / 3), i % 2 ? -14 : 14])), 6); at('joint', f * 470, 0, 1, 0, () => bold(() => { r('O', RND([[-32, -46], [32, -46], [32, 46], [-32, 46]], 10)) }, 3)); dot(f * 470, 0, 8) }
    for (const f of [1, -1]) { bold(() => r('S', P([[f * 180, 44], [f * 300, 44], [f * 300, 250], [f * 180, 250]])), 4); ink(L([[f * 200, 96], [f * 280, 96]]), 5); ink(L([[f * 200, 148], [f * 280, 148]]), 5); ink(L([[f * 200, 200], [f * 280, 200]]), 5) }
    bold(() => { for (const f of [1, -1]) { r('L', RND([[f * 90, -84], [f * 290, -84], [f * 290, 64], [f * 90, 64]], 34)); r('E', RND([[f * 284, -50], [f * 322, -50], [f * 322, 30], [f * 284, 30]], 10)) } r('E', Q(-44, -200, 88, 90)); r('S', B('-100,-196! 100,-196! 92,-300 52,-370 -52,-370 -92,-300')); r('R', RND('-52,-396 52,-396 52,-366 -52,-366', 8)); r('Y', RND('-92,90 92,90 92,320 -92,320', 40)); r('E', P('-66,316 66,316 50,352 -50,352')); r('O', RND('-62,350 62,350 62,384 -62,384', 8)) }, 6)
    bold(() => r('M', E(0, -10, 130)), 6); r('O', E(0, -10, 84)); r('K', E(0, -10, 52)); ink(EL(32, 32, 180, 270, 0, -10), 5); each(8, i => dot(...[0, 1].map(k => pol(0, -10, 108, i * 45 + 22)[k]), 6))
    for (const f of [1, -1]) { r('Y', E(f * 200, -10, 30)); ink(O([[f * 254, -70], [f * 262, -10], [f * 254, 50]]), 5) } pair('Y', B('-58,-300! -20,-316! -20,-256! -66,-248!')); r('R', Q(-92, 150, 184, 44)); ink(O('-60,250 0,262 60,250'), 5)
  })
  for (const g of [-34, 34]) for (const d of [398, 420]) ink(L([[752 + d * .2419 + g * .97, 604 + d * .9703 - g * .242], [752 + (d + 12) * .2419 + g * .97, 604 + (d + 12) * .9703 - g * .242]]), 6)
  at('ship', 906, 1222, .82, -14, () => { bold(() => { r('O', B('-50,120! 50,120! 40,170 0,214! -40,170')); r('E', P('-70,100 70,100 90,150 -90,150')); for (const f of [1, -1]) r('K', P([[f * 100, -10], [f * 250, -40], [f * 250, 50], [f * 100, 60]])); r('S', RND('-104,-60 104,-60 104,110 -104,110', 12)); r('S', B('-104,-60! 104,-60! 60,-190 40,-214 -40,-214 -60,-190')); r('R', RND('-44,-244 44,-244 44,-208 -44,-208', 10)) }, 6); r('Y', E(0, -124, 32)); r('R', Q(-104, -10, 208, 44)); ink(L('174,-10 174,40'), 5); ink(L('-174,-10 -174,40'), 5) })
}),
scene('starjar', 'Jar of Stars', () => {
  bg('U'); pen(5, () => { r('L', E(750, 760, 700)); r('P', E(750, 780, 560)); twink(130, 150, 84); twink(1380, 130, 84); twink(76, 430, 44); twink(1430, 1130, 44) })
  bold(() => r('O', Q(-20, 1290, 1540, 230)), 2); for (const t of ['36,1350 88,1344 136,1350', '60,1462 200,1454 330,1464', '520,1458 700,1448 860,1458', '1000,1474 1150,1464 1300,1474', '1120,1420 1190,1414 1250,1420', '1386,1370 1430,1366 1470,1372']) ink(O(t), 5)
  const jar = B('520,470! 520,520 480,560 420,620 380,720 372,900 376,1120 396,1290 460,1370 600,1392 750,1396 900,1392 1040,1370 1104,1290 1124,1120 1128,900 1120,720 1080,620 1020,560 980,520 980,470!')
  bold(() => r('K', jar), 8); const inner = B('560,540! 552,560 510,600 452,660 422,750 414,900 418,1110 436,1260 490,1330 610,1348 750,1352 890,1348 1010,1330 1064,1260 1082,1110 1086,900 1078,750 1048,660 990,600 948,560 940,540!')
  r('M', inner); const pile = [[838, 672, 50, -14, 'S'], [640, 710, 54, 16, 'O'], [860, 790, 60, 22, 'Y'], [700, 860, 78, -12, 'Y'], [880, 960, 84, 8, 'O'], [540, 960, 82, 30, 'S'], [1010, 1050, 82, -20, 'S'], [470, 1100, 78, -6, 'O'], [710, 1010, 96, 6, 'S'], [1020, 1190, 92, 24, 'Y'], [860, 1110, 92, -26, 'Y'], [580, 1110, 92, 14, 'Y'], [720, 1180, 98, -4, 'O'], [480, 1240, 92, 28, 'Y'], [950, 1270, 98, -8, 'O'], [600, 1272, 98, -18, 'S'], [800, 1290, 94, 18, 'Y']]
  within(inner, () => pen(6, () => pile.forEach(([x, y, q, a, c]) => chub(x, y, q, c, a)))); ink(inner, 6)
  for (const [x, y, k] of [[720, 1182, 1], [700, 862, .8], [950, 1272, 1]]) { dot(x - 22 * k, y - 4, 7 * k); dot(x + 22 * k, y - 4, 7 * k); ink(O([[x - 16 * k, y + 16 * k], [x, y + 28 * k], [x + 16 * k, y + 16 * k]]), 5) }
  ink(O('456,730 446,800 444,880'), 9)
  bold(() => { r('K', RND('492,424 1008,424 1008,514 492,514', 24)); r('K', E(750, 420, 246, 58)) }, 7); r('M', E(750, 420, 206, 32)); within([...EL(206, 32, 0, 180, 750, 420), ['L', 500, 200], ['L', 1000, 200], ['Z']], () => bold(() => chub(764, 384, 82, 'Y', 12), 2))
  pen(6, () => bold(() => [[610, 300, 52, -12, 'O'], [850, 220, 76, 14, 'O'], [640, 130, 50, 8, 'S'], [1010, 110, 54, -16, 'Y'], [1150, 260, 44, 10, 'S'], [470, 240, 42, -10, 'Y']].forEach(([x, y, q, a, c]) => chub(x, y, q, c, a)), 2)); [[735, 268], [940, 330], [530, 320], [920, 132], [1090, 190], [540, 120]].forEach(([x, y]) => dot(x, y, 7))
  bold(() => r('B', B('508,514! 992,514! 998,558! 750,586 502,558!')), 3); at('tag', 1186, 690, 1, 34, () => { bold(() => r('S', P('-40,0 20,-66 230,-66 230,66 20,66')), 5); ink(E(16, 0, 15), 6) }); at('cord', 0, 0, 1, 0, () => bold(() => r('B', T('980,538 1050,506 1126,524 1180,600 1199,698', [17, 17, 17, 16, 15])), 2)); bold(() => r('R', E(976, 538, 34, 30)), 3); at('tag', 1186, 690, 1, 34, () => { 0; r('R', B('130,40! 80,0 86,-34 110,-38 130,-14! 150,-38 174,-34 180,0')) })
  // the lid leans on the jar
  at('lid', 330, 1216, 1, 14, () => { bold(() => { r('B', [...EL(112, 216, 90, 270, -40, 0), ['L', 0, -216], ...EL(112, 216, 270, 90).slice(1), ['Z']]); r('O', E(0, 0, 112, 216)) }, 7); for (const a of [128, 145, 162, 179, 196, 213, 230]) { const [x, y] = [Math.cos(a * Math.PI / 180) * 112, Math.sin(a * Math.PI / 180) * 216]; ink(L([[x - 4, y], [x - 36, y]]), 5) } r('Y', E(0, 0, 86, 176)); r('S', E(0, 0, 52, 112)); ink(EL(30, 70, 130, 260), 5) })
  bold(() => chub(1290, 1330, 66, 'Y', 20), 3); dot(1272, 1326, 5); dot(1308, 1332, 5); ink(O('1274,1346 1286,1356 1300,1350'), 5)
}),
scene('moonphases', 'Phases of the Moon', () => {
  bg('U'); const C = 750
  // a fan of petals in every corner
  for (const [x, y, a] of [[0, 0, 0], [1500, 0, 90], [1500, 1500, 180], [0, 1500, 270]]) at('corner', x, y, 1, a, () => {
    bold(() => r('L', E(0, 0, 262)), 0); each(5, i => r(i % 2 ? 'P' : 'M', PET(0, 0, 9 + i * 18, 112, 248, 66, .5))); r('Y', E(0, 0, 118)); each(4, i => dot(...pol(0, 0, 226, 18 + i * 18), 7)); r('O', E(0, 0, 66)) })
  bold(() => r('Y', E(C, C, 706)), 4); r('K', E(C, C, 656)); each(64, i => dot(...pol(C, C, 681, i * 5.625), i % 2 ? 4 : 9))
  // the wreath of rays round the full moon
  pen(5, () => { bold(() => each(16, i => r('L', PET(C, C, i * 22.5 + 11.25, 190, 350, 106, .45))), 0); each(16, i => r(i % 2 ? 'O' : 'P', PET(C, C, i * 22.5, 190, 330, 84, .45))) })
  bold(() => r('Y', E(C, C, 242)), 4); r('S', E(C, C, 210)); each(36, i => dot(...pol(C, C, 226, i * 10), 5))
  at('full', C, C, .9, 0, () => { const m = E(0, 0, 233)
    within(m, () => pen(5, () => { r('E', B('-190,-150 -110,-190 -30,-160 -20,-100 -60,-50 -40,10 -100,56 -170,30 -240,-40')); r('E', B('44,-180 110,-176 156,-126 132,-66 70,-60 24,-96 14,-150')); r('E', B('-130,110 -50,84 30,100 60,146 10,196 -70,210 -130,176')) })); ink(m, 6)
    pen(5, () => pits('Y', [[94, 54, 56, 1], [176, -34, 28, 1], [6, 26, 21, 1], [122, 150, 25, 1], [-6, -196, 18, 1], [-176, 84, 19, 1], [42, -26, 15, 1]], 5)) })
  // eight phases, the new moon at the top, the full moon at the foot
  const q = 126, c = [1, .7071, 0, -.7071, -1]
  each(8, i => { const [x, y] = pol(C, C, 500, i * 45 - 90), f = i > 4 ? -1 : 1, k = i > 4 ? 8 - i : i, t = c[k]; at('phase', x, y, [f, 1], 0, () => {
    ink(E(0, 0, q), 18); r('L', E(0, 0, q))
    if (k) { const lit = k === 4 ? E(0, 0, q) : [...ARC(0, 0, q, -90, 90), ...(k === 2 ? [['L', 0, -q]] : k < 2 ? EL(q * t, q, 90, -90).slice(1) : EL(-q * t, q, 90, 270).slice(1)), ['Z']]
      r('S', lit); const craters = [[[-200, 0, 1]], [[108, -14, 9], [98, 42, 9]], [[44, -58, 24], [72, 26, 28], [30, 84, 15]], [[44, -58, 26], [66, 34, 30], [-6, 76, 18], [-30, -10, 20]], [[44, -58, 26], [62, 34, 30], [0, 82, 18], [-62, -30, 28], [-54, 44, 20], [-14, -88, 14], [2, -6, 14]]][k]
      if (k > 1) pen(4, () => pits('Y', craters.map(v => [...v, 1]), 4)); else craters.forEach(([x, y, w]) => ink(E(x, y, w * .7), 4)) }
    // the dark part is hatched from the rim to the edge of the light
    if (k < 4) for (let v = -87; v <= 87; v += 29) { const h = Math.sqrt(1 - v * v / q / q) * q, a = -h + 27, b = t * h - 26; if (b - a > 14) ink(L([[a, v], [b, v]]), 4) }
  }) })
  each(8, i => { const a = i * 45 - 67.5, [x, y] = pol(C, C, 520, a); r('Y', TWINK(x, y, 60, .2, a)); dot(...pol(C, C, 426, a), 7); dot(...pol(C, C, 608, a), 7) })
}),
scene('sunandmoon', 'Sun Meets Moon', () => {
  bg('U')
  pen(5, () => { stars([[420, 130, 1.1], [610, 150, .9], [90, 260, .9], [840, 90, .8], [1410, 150, 1.1], [1190, 110, .8], [110, 1130, .9], [1420, 1060, .9]], 'Y', 44); for (const [x, y] of [[300, 210], [520, 60], [720, 210], [1010, 130], [1310, 240], [70, 420], [1440, 340], [60, 1000], [1440, 940]]) dot(x, y, 7); twink(120, 110, 74, 'Y'); each(3, i => star([300, 760, 1010][i], [90, 190, 60][i], 30, 'Y')) })
  // the sun: a round face, turned to the moon
  at('sun', 989, 685, [-.987, .987], 0, () => {
    bold(() => { each(14, i => i > 1 && i < 12 && r('R', FLAME(0, 0, i * 360 / 14, 250, 470, 140, i % 2 ? 26 : -26, 1.7))); each(14, i => i > 1 && i < 12 && r('O', FLAME(0, 0, i * 360 / 14 + 12.86, 250, 440, 150, i % 2 ? -24 : 24, 1.7))) }, 3)
    bold(() => r('Y', [...ARC(0, 0, 330, 82, 302), ...O([pol(0, 0, 330, -58), [250, -226], [292, -164], [298, -116], [276, -78], [302, -38], [342, 4], [344, 28], cor([304, 42]), [298, 58], [322, 72], [326, 90], cor([294, 102]), [322, 116], [316, 138], [291, 150], [307, 164], [315, 186], [308, 211], [287, 234], [258, 256], [221, 277], [178, 296], [126, 313], pol(0, 0, 330, 82)]).slice(1), ['Z']]), 6)
    r('R', B('294,102! 326,90 322,72 306,62! 282,76 262,84 240,108! 268,106')); r('R', B('294,102! 322,116 316,140 300,150! 280,144 258,128 240,108! 268,108')); ink(O('316,34 294,28 290,8'), 5)
    r('O', B('128,-60! 164,-108 218,-110 256,-70! 214,-50 166,-48')); ink(O('128,-60! 164,-46 214,-48 256,-70!'), 11); each(4, i => ink(L([[146 + i * 30, -48 + [0, 4, 2, -10][i]], [134 + i * 35, -18 + [0, 6, 2, -8][i]]]), 6)); r('O', B('98,-126! 150,-184 226,-186 276,-140! 222,-152 158,-144'))
    r('O', E(128, 56, 64, 60)); each(8, i => ink(L([pol(128, 56, 33, i * 45), pol(128, 56, 47, i * 45)]), 6)); r('R', E(128, 56, 21))
    // a border of rays that grows out of the rim at the brow and runs back into it at the chin
    { const C2 = 100, R2 = 333, n = 7, on = a => pol(C2, 0, R2, a), rim = Array.from({ length: 25 }, (_, i) => pol(0, 0, 330, 83 + i * 194 / 24)), inner = Array.from({ length: 21 }, (_, i) => on(259 - i * 158 / 20)), band = [...O(rim), ...O([rim.at(-1), ...inner, rim[0]]).slice(1), ['Z']]
      r('O', band, 5); within(band, () => each(n, i => { const a0 = 121 + i * 118 / n, w = 118 / n; r(i % 2 ? 'S' : 'R', [['M', ...on(a0)], ['L', ...pol(0, 0, 332, (a0 + w / 2 - 180) * .93 + 180)], ['L', ...on(a0 + w)], ['Z']], 5) })); ink(band, 6)
      each(9, i => dot(...pol(C2, 0, R2 - 24, 104 + (i + .5) * 152 / 9), 8)) }
  })
  // the moon holds the sun in its arms, nose to nose
  at('moon', 478, 706, 1.029, 0, () => {
    bold(() => r('S', [...ARC(0, 0, 430, -64, -296), ...O([cor(pol(0, 0, 430, 64)), [140, 344], [96, 300], [84, 262], [104, 242], [130, 222], [138, 194], [124, 164], [96, 142], [112, 126], [118, 104], cor([88, 90]), [118, 78], [114, 60], [94, 48], cor([102, 34]), [138, 22], [138, 0], [108, -40], [82, -76], [88, -116], [84, -190], [116, -280], cor(pol(0, 0, 430, -64))]).slice(1), ['Z']]), 6)
    r('P', B('88,90! 118,78 114,60 100,52! 76,64 58,72 38,96! 64,92')); r('P', B('88,90! 118,104 112,126 94,134! 76,128 56,114 38,96! 64,94')); ink(O('112,26 92,20 88,2'), 5)
    r('L', B('-64,-52! -28,-98 24,-100 58,-62! 16,-42 -30,-40')); ink(O('-64,-52! -30,-38 16,-40 58,-62!'), 11); each(4, i => ink(L([[-46 + i * 30, -42 + [0, 4, 2, -10][i]], [-58 + i * 35, -14 + [0, 6, 2, -8][i]]]), 6)); r('L', B('-90,-120! -44,-166 26,-168 72,-128! 22,-142 -38,-138'))
    r('P', E(-64, 48, 58, 54)); at('cheek', -64, 48, 1, 0, () => r('Y', TWINK(0, 0, 44, .34), 5)); pits('Y', [[-222, -140, 36], [-250, 40, 58], [-186, 186, 26], [-84, 300, 54], [-118, -284, 44], [-160, 262, 17], [-176, -78, 17]], 5); 
    // the same border on the moon, in fields
    { const C2 = 100, R2 = 446, on = a => pol(C2, 0, R2, a), rim = Array.from({ length: 25 }, (_, i) => pol(0, 0, 430, 93 + i * 174 / 24)), inner = Array.from({ length: 21 }, (_, i) => on(254 - i * 148 / 20)), band = [...O(rim), ...O([rim.at(-1), ...inner, rim[0]]).slice(1), ['Z']], n = 9
      r('L', band, 5); within(band, () => each(n, i => { const a0 = 117 + i * 126 / n, w = 126 / n; r(i % 2 ? 'K' : 'L', SEC(C2, 0, R2 - 4, R2 + 160, i ? a0 : 86, i < n - 1 ? a0 + w : 274), 5) })); ink(band, 6); each(7, i => { const [u, v] = pol(C2, 0, R2 + 43 - (i - 3) ** 2 * 1.9, 138 + i * 14); if (i % 2) ink(TWINK(u, v, 25, .26), 3, true); else dot(u, v, 9) }) }
  })
  // clouds of their own shapes in three depths; a few of the humps are rolled up
  at('bank', 0, 0, 1, 0, () => {
    bold(() => { r('L', PUFF('-40,1560! -40,1290 60,1204 200,1190 300,1246 372,1330 460,1390 480,1560!')); r('L', PUFF('1010,1560! 1040,1390 1116,1306 1216,1290 1280,1206 1410,1170 1520,1240 1580,1330 1560,1560!')) }, 4)
    bold(() => r('K', PUFF('350,1560! 376,1440 450,1366 556,1362 640,1296 776,1290 866,1350 950,1412 1050,1424 1120,1490 1120,1560!')), 4)
    bold(() => { r('M', PUFF('-40,1560! -40,1400 40,1346 160,1360 226,1428 330,1440 396,1510 400,1560!')); r('M', PUFF('1000,1560! 1040,1492 1130,1460 1206,1396 1340,1386 1420,1440 1540,1450 1560,1560!')) }, 4)
    bold(() => r('P', PUFF('520,1560! 540,1494 620,1440 740,1440 810,1490 900,1506 930,1560!')), 4)
    ink(SPIR(146, 1238, 10, 48, 0, 540), 6); ink(SPIR(1392, 1262, 12, 68, 180, -560), 6); ink(SPIR(712, 1316, 10, 46, 0, 540), 6); ink(SPIR(1270, 1452, 10, 44, 180, -540), 6); ink(SPIR(96, 1430, 10, 46, 0, 540), 6)
    curl('252,1300 296,1312 326,1356', .4, 5); curl('1120,1380 1158,1346 1204,1348', .4, 5); curl('440,1436 478,1410 526,1414', .4, 5); curl('900,1450 946,1452 984,1482', .4, 5); curl('600,1500 640,1480 690,1482', .4, 5)
  })
}),
scene('starchart', "Astrologer's Chart", () => {
  bg('U'); const C = 750, ring = (q, c, w) => bold(() => r(c, E(C, C, q)), w)
  for (const [x, y, a] of [[0, 0, 0], [1500, 0, 90], [1500, 1500, 180], [0, 1500, 270]]) at('corner', x, y, 1, a, () => { r('Y', TWINK(112, 112, 92, .2)); dot(228, 44, 7); dot(44, 228, 7) })
  ring(731, 'O', 4); at('rim', 0, 0, 1, 0, () => each(6, i => r('Y', SEC(C, C, 680, 731, i * 60, i * 60 + 30)))); each(72, i => ink(L([pol(C, C, 690, i * 5), pol(C, C, i % 6 ? 704 : 729, i * 5)]), i % 6 ? 4 : 6))
  // twelve houses, each with a medallion and its sign
  each(12, i => r(['R', 'G', 'P', 'K'][i % 4], SEC(C, C, 414, 688, i * 30 - 105, i * 30 - 75))); ink(E(C, C, 688), 8)
  const W = 30, V = 24, signs = [
    [['0,84 0,30 -4,-20 -26,-62 -58,-66 -76,-38 -62,-10', [W, W, W, W - 5]], ['0,84 0,30 4,-20 26,-62 58,-66 76,-38 62,-10', [W, W, W, W - 5]]],
    [['-72,-80 -50,-34 0,-14 50,-34 72,-80', [W - 6, W, W, W, W - 6]], [E(0, 36, 44), W]],
    [['-76,-74 -36,-56 0,-52 36,-56 76,-74', W], ['-76,74 -36,56 0,52 36,56 76,74', W], ['-30,-52 -30,52', W], ['30,-52 30,52', W]],
    [['-79,-20 -68,-50 -32,-72 14,-76 56,-62 84,-40', [W - 6, W, W, W, W - 7]], [E(-50, -20, 29), W - 8], ['79,20 68,50 32,72 -14,76 -56,62 -84,40', [W - 6, W, W, W, W - 7]], [E(50, 20, 29), W - 8]],
    [['-13,36 -34,-4 -48,-42 -34,-74 2,-84 36,-68 44,-34 32,6 20,44 36,74 72,62', [W, W, W + 3, W, W - 7]], [E(-48, 38, 28), W - 8]],
    [['-96,-58 -78,-46 -74,-10 -74,64', V], ['-74,-20 -54,-56 -30,-34 -30,64', V], ['-30,-20 -10,-56 14,-34 16,24 36,66 78,80', V], ['14,-18 50,-42 74,-10 56,34 2,82', V]],
    [['-80,70 80,70', W - 2], ['-80,14 -34,14! -52,-20 -36,-58 0,-74 36,-58 52,-20 34,14! 80,14', W - 2]],
    [['-98,-58 -80,-46 -76,-10 -76,60', V], ['-76,-20 -56,-56 -32,-34 -32,60', V], ['-32,-20 -12,-56 12,-34 12,28 28,62 56,60 74,30', V], [P('86,-8 98,50 42,28'), 0]],
    [['-68,68 40,-40', W], ['-58,4 -4,58', W], [P('72,-72 66,8 -8,-66'), 0]],
    [['-84,-60 -64,-46 -56,-6 -52,34', [W - 7, W, W]], ['-54,-14 -38,-56 -14,-46 -8,0 -8,40 -22,72 -52,82', [W, W, W, W - 8]], [E(32, 28, 34, 31), W - 3]],
    [['-84,-16! -52,-52! -26,-22! 8,-54! 34,-24! 66,-56! 86,-30', W - 1], ['-84,46! -52,10! -26,40! 8,8! 34,38! 66,6! 86,32', W - 1]],
    [['-72,-80 -40,-42 -32,0 -40,42 -72,80', [W - 7, W, W + 3, W, W - 7]], ['72,-80 40,-42 32,0 40,42 72,80', [W - 7, W, W + 3, W, W - 7]], ['-76,0 76,0', W]]]
  each(12, i => { const [x, y] = pol(C, C, [560, 556, 556, 556, 558, 556, 552, 560, 552, 558, 556, 556][i], i * 30 - 90); at('sign', x, y, [1.04, .98, .96, .98, 1.02, 1, .98, 1, 1.06, 1.02, .98, .98][i], 0, () => bold(() => r('SYSY'[i % 4], UNIyB(signs[i].map(p => p[1] ? p : p[0]), 0, 15, 2)), 1.5)); for (const f of [-1, 1]) { ink(TWINK(...pol(C, C, 656, i * 30 - 90 + f * 11.6), 22, .24), 3, true); dot(...pol(C, C, 446, i * 30 - 90 + f * 11), 6) } })
  // the phases of the moon round the sun
  ring(420, 'O', 3); ring(322, 'U', 2)
  each(8, i => { const f = i < 4 ? 1 : -1, k = .2, Z = 43; at('phase', ...pol(C, C, 371, i * 45 - 90), [f, 1], 0, () => { bold(() => r(i ? 'L' : 'Y', E(0, 0, Z)), 0); if (i % 4) r('Y', [...ARC(0, 0, Z, -90, 90), ...(i % 4 === 2 ? [] : EL(Z * k, Z, 90, i % 8 === 1 || i === 7 ? 270 : -90).map(c => c[0] === 'M' ? ['L', ...c.slice(1)] : c)), ['Z']]) }) })
  each(8, i => { const a = i * 45 - 67.5; ink(TWINK(...pol(C, C, 371, a), 28, .22), 3, true); for (const f of [-1, 1]) dot(...pol(C, C, 371, a + f * 8), 5) })
  pen(6, () => { each(8, i => r('R', PET(C, C, i * 45 + 22.5, 150, 304, 118, .45))); each(8, i => r('O', FLAME(C, C, i * 45, 150, 302, 108, 18, 1.6))) })
  bold(() => r('Y', E(C, C, 170)), 4)
  at('face', C, C, .966, 0, () => { r('S', [...ARC(0, 0, 176, 90, 270), ...O('0,-176! 30,-120 26,-60 14,-30 44,10 40,28 12,34! 26,54 22,66 10,72! 24,86 18,106 6,116 20,140 0,176!').slice(1), ['Z']]); ink(O('-90,-20 -60,-4 -26,-18'), 9); ink(O('-94,-62 -60,-78 -26,-62'), 6); ink(O('74,-20 100,-36 130,-20'), 9); ink(O('70,-66 104,-80 136,-60'), 6); ink(O('-34,72 -14,80 10,72'), 6); ink(O('28,72 50,80 76,64'), 6); r('P', E(-96, 40, 24)); r('O', E(114, 38, 24)) })
}),
scene('marsrover', 'Rover on the Red Planet', () => {
  bg('P'); const WISP = (x, y, k, f = 1) => B('0,0! 90,-16 170,-10 236,-30 330,-34! 384,-32 392,-14 350,-10! 296,-6 262,4! 326,8 336,24 280,28! 170,32 80,22'.split(' ').map(t => { const [a, b] = t.replace('!', '').split(',').map(Number), p = [x + f * a * k, y + b * k]; return t.endsWith('!') ? cor(p) : p })); pen(4, () => { r('S', E(270, 230, 124)); r('Y', E(270, 230, 78)); each(12, i => ink(L([pol(270, 230, 144, i * 30), pol(270, 230, 170, i * 30)]), 4)); r('E', RND('1268,118 1300,66 1368,48 1432,80 1448,146 1406,200 1330,206 1280,172', 26)); at('phobos', 0, 0, 1, 0, () => pits('S', [[1336, 104, 24, .9], [1392, 146, 29, .9], [1330, 164, 17, .9]], 4)); r('S', WISP(480, 150, 1)); r('S', WISP(1470, 306, .86, -1)); r('S', WISP(424, 340, .68)) })
  pen(5, () => { const mesa = (t, c2, ys) => { const m = B(t); r('O', m); within(m, () => ys.forEach(([y, h], i) => r(i % 2 ? 'S' : c2, Q(-30, y, 1560, h)))); within(m, () => at('strata', 0, 0, 1, 0, () => ys.forEach(([y, h], i) => r('O', Q(-30, y + h, 1560, (ys[i + 1] ? ys[i + 1][0] : 780) - y - h))))); ink(m, 5) }
    mesa('-20,760! -20,600! 60,580 130,470! 330,470! 376,560 440,590 500,680! 560,760!', 'Y', [[512, 40], [590, 40], [660, 110]]); mesa('690,760! 736,620 784,530! 968,518! 1004,630 1060,696 1130,760!', 'Y', [[566, 44], [690, 60]]); mesa('1130,760! 1190,640 1230,470! 1420,460! 1450,560 1530,590! 1530,760!', 'Y', [[512, 40], [590, 40], [664, 110]]); land('R', '-10,730 300,690 700,720 1100,680 1510,740') })
  pen(5, () => { pits('O', [[140, 890, 112, .26]], 5) }); bold(() => land('O', '-10,1130 300,1080 800,1110 1200,1070 1510,1120'), 0)
  const wheel = (x, y, q, c = 'E', full = true) => at('wheel', x, y, q / 100, 0, () => { r(c, E(0, 0, 100)); each(24, i => ink(L([pol(0, 0, 90, i * 15), pol(0, 0, 97, i * 15 + 3)]), 7)); if (full) { r('S', E(0, 0, 62)); each(6, i => ink(L([pol(0, 0, 32, i * 60 + 15), pol(0, 0, 50, i * 60 + 15)]), 8)); r(c, E(0, 0, 22)) } })
  pen(6, () => bold(() => { wheel(560, 1120, 92, 'E', false); wheel(850, 1110, 92, 'E', false); wheel(1140, 1120, 92, 'E', false) }, 4))
  at('rover', 740, 900, 1, 0, () => {
    bold(() => { r('E', P('-420,-190 -300,-220 -300,-60 -420,-40')); 
      r('S', P('-300,-160 300,-160 300,10 250,50 -250,50 -300,10')); r('K', P('-330,-222 250,-222 330,-160 -330,-160'))
      r('S', RND('120,-500 172,-500 172,-216 120,-216', 6)); r('S', RND('40,-620 262,-620 262,-490 40,-490', 24)); r('O', RND('10,-590 48,-590 48,-520 10,-520', 8)) }, 6)
    each(4, i => ink(L([[-404, -170 + i * 30], [-330, -184 + i * 32]]), 6)); ink(L('-150,-212 -164,-176'), 5); ink(L('40,-212 50,-176'), 5); r('U', E(196, -556, 42)); ink(EL(24, 24, 170, 290, 196, -556), 5); r('U', E(104, -556, 25)); ink(L('130,-440 162,-440'), 6); ink(L('130,-280 162,-280'), 6)
    r('Y', RND('-250,-120 -110,-120 -110,-10 -250,-10', 12)); ink(TICKS('-180,-100 -180,-30', 4, 40, 90), 5); ink(TICKS('-180,-100 -180,-30', 4, 40, -90), 5); r('O', STARS(-34, -84, 42)); r('R', E(80, -66, 32)); ink(L('130,-110 270,-110'), 5); ink(L('130,-70 230,-70'), 5); ink(L('130,-30 260,-30'), 5)
    bold(() => { r('S', P('-250,-216 -190,-216 -200,-330 -240,-330')); r('S', B('-330,-404! -296,-330 -220,-306 -150,-326 -110,-388!')); r('O', E(-220, -396, 112, 26, 4)) }, 5); ink(L('-280,-396 -214,-480'), 7); ink(L('-160,-390 -214,-480'), 7); dot(-214, -484, 13)
    bold(() => { r('S', T('280,-60 400,-170 510,-190', [27, 25], 0, 1, false)); r('S', T('510,-190 556,-120 560,-30', [24, 22], 0, 1, false)); r('E', E(300, -60, 40)); r('E', E(510, -190, 40))
      r('O', RND('498,-40 630,-40 630,50 498,50', 16)); r('S', RND('630,-22 676,-22 676,34 630,34', 10)); r('E', P('524,50 604,50 588,92 540,92')); r('S', B('530,92! 598,92! 592,146 564,216! 536,146')) }, 6); dot(300, -60, 12); dot(510, -190, 12); r('Y', E(564, 4, 24)); for (const y of [112, 138, 164]) ink(L([[534 + (y - 108) * .2, y + 8], [558, y]]), 5)
  })
  at('bogie', 740, 900, 1, 0, () => { const bar = (x, y, u, v, w) => { const l = Math.hypot(u - x, v - y), n = [-(v - y) / l * w, (u - x) / l * w]; return P([[x + n[0], y + n[1]], [u + n[0], v + n[1]], [u - n[0], v - n[1]], [x - n[0], y - n[1]]]) }
    bold(() => { r('B', bar(-10, 10, 190, 80, 24)); r('B', bar(190, 80, 340, 250, 24)); r('B', bar(-10, 10, -150, 110, 24)); r('B', bar(-150, 110, -290, 250, 22)); r('B', bar(-150, 110, 40, 250, 22)); r('E', E(190, 80, 42)); r('E', E(-10, 10, 44)); r('E', E(-150, 110, 42)) }, 5); for (const [x, y] of [[190, 80], [-10, 10], [-150, 110]]) dot(x, y, 12) })
  bold(() => { wheel(450, 1170, 116); wheel(790, 1180, 116); wheel(1080, 1170, 112) }, 6)
  bold(() => { r('B', RND('1226,1230 1248,1144 1300,1106 1390,1116 1450,1180 1436,1236 1310,1246', 24)) }, 4)
  land('R', '-10,1352 200,1336 600,1374 1000,1346 1510,1372')
  bold(() => { r('B', RND('60,1440 90,1340 190,1290 300,1320 350,1400 340,1460 180,1480', 26)); r('B', RND('1200,1460 1240,1380 1340,1350 1450,1390 1480,1470 1340,1490', 26)) }, 4); ink(O('110,1360 180,1370 210,1440'), 5); ink(O('180,1370 260,1350'), 5); ink(O('1260,1400 1330,1410 1350,1470'), 5); ink(O('1262,1160 1320,1166 1344,1226'), 5); ink(L('1256,1090 1240,1064'), 5); ink(L('1350,1080 1374,1056'), 5); [[520, 1430, 30], [640, 1460, 20], [900, 1420, 26], [1050, 1450, 34]].forEach(([x, y, q]) => ink(O([[x - q, y], [x - q * .4, y - q * .7], [x + q * .5, y - q * .6], [x + q, y]]), 5))
}),
scene('ringedsky', 'Ringed World Shore', () => {
  bg('U'); pen(4, () => stars([[70, 60], [400, 90, .8], [1420, 640, .9], [80, 520, .8], [1380, 90, .8], [640, 70, .7]], 'Y', 40))
  world(772, 500, 316, { base: 'S', bands: [['O', -.7], ['S', -.48], ['P', -.2], ['S', .1], ['O', .34]], a: -20, sag: 30, wave: 2, rings: [['K', 2.24, 1.94], ['L', 1.94, 1.62], ['K', 1.62, 1.32]], flat: .27, edge: 6 })
  pen(5, () => { world(170, 190, 92, { base: 'M', a: 20, edge: 3, w: 5, more: () => pits('G', [[-34, -26, 30], [38, 24, 26], [-20, 52, 18]], 5) }) })
  pen(5, () => { for (const [t, ys] of [['-20,1010! -20,858! 50,846 96,872 170,880! 212,916 320,938 400,1010!', [[892, 34], [956, 0]]], ['1130,1010! 1190,930 1250,900! 1290,810 1370,760! 1430,776 1530,720! 1530,1010!', [[810, 40], [906, 42]]]]) { const c = B(t); r('L', c); within(c, () => ys.forEach(([y, h], i) => { const f = d => [[-30, y + d], [200, y + 14 + d], [500, y + d], [1000, y + 10 + d], [1250, y - 8 + d], [1540, y + 12 + d]]; r(i % 2 ? 'S' : 'P', [...O(f(0)), ['L', ...f(h).at(-1)], ...O(f(h).reverse()).slice(1), ['Z']]) })); ink(c, 5) } })
  bold(() => r('K', Q(-10, 1000, 1520, 300)), 0); // the planet upside down in the water, broken into strips by the ripples; the ends of its ring beside it
  pen(5, () => { const strip = (c, x, y, w, h = 19) => r(c, B([cor([x - w, y + 2]), [x - w * .55, y - h], [x, y - h * .74], [x + w * .5, y - h * 1.04], cor([x + w, y - 2]), [x + w * .55, y + h * .9], [x, y + h * 1.04], [x - w * .5, y + h * .8]]))
    ;[['O', 740, 1036, 160], ['P', 786, 1084, 262], ['S', 744, 1132, 236], ['O', 782, 1180, 156], ['O', 966, 1040, 46, 16], ['S', 1052, 1138, 52, 16]].forEach(q => strip(...q)); at('ringglint', 0, 0, 1, 0, () => { strip('L', 440, 1088, 64, 16); strip('L', 1130, 1090, 64, 16) }) }); for (const [x, y, w] of [[470, 1046, 44], [1160, 1036, 44], [1320, 1100, 56], [1170, 1160, 36], [470, 1184, 40], [1420, 1044, 40]]) ink(O([[x - w, y], [x - w / 2, y - 10], [x, y], [x + w / 2, y - 10], [x + w, y]]), 5)
  bold(() => r('O', B('-20,1230! 120,1240 300,1290 520,1270 700,1310 900,1280 1120,1300 1330,1240 1530,1250! 1530,1530! -20,1530!')), 0); r('S', B('-20,1200! 120,1212 300,1262 520,1240 700,1282 900,1250 1120,1272 1330,1210 1530,1222! 1530,1254! 1330,1244 1120,1304 900,1284 700,1314 520,1274 300,1294 120,1244 -20,1234!'))
  const gem = (x, y, k, a, h, w, cs) => at('gem', x, y, k, a, () => { r(cs[0], P([[-w, 0], [-w * 1.15, -h * .72], [-w * .2, -h], [-w * .15, -h * .66], [0, 0]])); r(cs[1], P([[0, 0], [-w * .15, -h * .66], [-w * .2, -h], [w, -h * .7], [w * .86, 0]])) })
  bold(() => { gem(150, 1530, 1, -20, 330, 62, 'MK'); gem(420, 1530, 1, 20, 300, 54, 'LP'); gem(280, 1540, 1, -2, 560, 84, 'PL'); gem(210, 1550, 1, -30, 190, 48, 'LP'); gem(360, 1550, 1, 12, 230, 52, 'MK') }, 6)
  bold(() => { gem(1390, 1530, 1, 14, 300, 58, 'PL'); gem(1290, 1540, 1, -8, 390, 66, 'MK'); gem(1232, 1545, 1, -20, 190, 44, 'LP') }, 6)
  at('fan', 684, 1482, .98, -8, () => { const rim = Array.from({ length: 8 }, (_, i) => pol(0, 0, 122, -158 + i * 136 / 7)); const shell = [['M', 0, 14], ['L', ...rim[0]], ...PUFF(rim, .3, false).slice(1), ['Z']]; at('shell', 0, 0, 1, 0, () => { ink(shell, 14); for (let i = 0; i < 7; i++) { const [p, q] = [rim[i], rim[i + 1]]; r(i % 2 ? 'S' : 'P', [['M', 0, 14], ['L', ...p], ...PUFF([p, q], .3, false).slice(1), ['Z']], 5) } }); bold(() => r('S', B('-42,-22! 0,-30 42,-22! 36,22! -36,22!')), 3) })
  at('snail', 896, 1398, 1.1, 8, () => { bold(() => { r('S', B('-20,-58 30,-58 62,-20 64,24! 92,40 100,66 60,74 10,66 -40,54 -66,14 -58,-34')) }, 4); ink(curveOf(Array.from({ length: 24 }, (_, i) => pol(-2, 2, 6 * Math.exp(.0034 * i * 27), i * 27 + 20)).filter(([x, y]) => Math.hypot(x, y) < 58)), 5); ink(O('64,24 30,40 10,66'), 5); each(3, i => { const a = 150 + i * 38; ink(L([pol(0, 2, 44, a), pol(0, 2, 56, a + 4)]), 4) }) })
  bold(() => r('Y', STARS(1066, 1410, 64, 14)), 4); each(5, i => { dot(...pol(1066, 1410, 22, i * 72 + 14 - 90), 5); dot(...pol(1066, 1410, 42, i * 72 + 14 - 90), 5) })
  bold(() => { for (const [x, y, a, b] of [[590, 1340, 27, 17], [790, 1336, 25, 16], [1012, 1326, 26, 16], [800, 1470, 25, 16]]) r('E', E(x, y, a, b, -6)) }, 2)
}),
scene('perseids', 'Meteor Shower Camp', () => {
  bg('U')
  // meteors: a star that burns, with three strands of light swept back from it along one curve
  const meteor = (x, y, u, v, q, bend, c, f = [.74, 1, .6]) => {
    const l = Math.hypot(u - x, v - y), n = [-(v - y) / l, (u - x) / l], mid = t => { const b = bend * 4 * t * (1 - t); return [x + (u - x) * t + n[0] * b, y + (v - y) * t + n[1] * b] }
    const big = q > 80, cone = (c, w, len) => { const side = (f, t) => { const p = mid(t * len), h = w * (1 - t) * f; return [p[0] + n[0] * h, p[1] + n[1] * h] }, ts = [0, .2, .4, .6, .8]; return r(c, B([...ts.map((t, i) => i ? side(1, t) : cor(side(1, t))), cor(mid(len)), ...ts.slice().reverse().map((t, i) => i === 4 ? cor(side(-1, t)) : side(-1, t))]), 5) }
    bold(() => cone('K', q * (big ? .84 : 1.02), 1), 4); if (big) cone('Y', q * .4, .74); else for (const f of [-.34, .34]) ink(O([.2, .4, .62].map(t => { const p = mid(t), h = q * f * (1 - t); return [p[0] + n[0] * h, p[1] + n[1] * h] })), 5)
    bold(() => r(c, STARS(x, y, q * (big ? 1.28 : 1.62), Math.atan2(y - v, x - u) * 180 / Math.PI + 90, 5, .55)), 4); if (big) r('O', STARS(x, y, q * .62, Math.atan2(y - v, x - u) * 180 / Math.PI + 90, 5, .55), 5)
  }
  meteor(650, 480, 1570, -10, 108, 74, 'Y'); meteor(1190, 590, 1470, 400, 50, 18, 'O', [.7, 1, .62]); meteor(150, 260, 560, 70, 56, 24, 'O', [.72, 1, .6])
  pen(4, () => stars([[90, 500, 1], [760, 90, .8], [380, 420, .8], [1010, 60, .7], [960, 610, .8]], 'Y', 38)); for (const [x, y] of [[70, 80], [640, 190], [300, 330], [860, 560], [1440, 230], [230, 590], [900, 160], [60, 390], [470, 300], [1060, 500]]) dot(x, y, 7)
  pen(4, () => { land('E', '-10,800 200,690 420,760 700,680 1000,750 1300,660 1510,740') })
  // a lake between the hills and the meadow, with a line of firs on its far shore
  pen(5, () => { const firs = [[560, 90], [604, 130], [642, 84], [686, 150], [736, 100], [778, 160], [826, 104], [866, 74], [908, 128], [952, 88], [994, 118]]; r('G', B([cor([-20, 1030]), cor([-20, 988]), cor([530, 990]), ...firs.flatMap(([x, h], i) => [[x - 9, 980 - h * .45], cor([x, 1000 - h]), [x + 9, 980 - h * .45], cor([i < firs.length - 1 ? (x + firs[i + 1][0]) / 2 : x + 34, 978 + (i % 3) * 5])]), cor([1520, 986]), cor([1520, 1030])])); r('K', Q(-20, 1016, 1540, 200)); for (const [x, y, w] of [[830, 1056, 60], [940, 1082, 44], [730, 1090, 40], [860, 1118, 70], [1000, 1040, 30]]) ink(O([[x - w, y], [x - w * .4, y - 7], [x + w * .3, y + 4], [x + w, y - 2]]), 5) }); pen(5, () => { pine(60, 1130, 520, 'G', 'M', 5); pine(230, 1060, 330, 'M', 'G', 4); pine(1300, 1060, 360, 'M', 'G', 4); pine(1450, 1140, 560, 'G', 'M', 5) })
  bold(() => land('G', '-10,1050 300,1046 620,1140 820,1166 1000,1140 1240,1056 1510,1050'), 0)
  // the far tent: a dome with two poles
  at('dome', 1190, 1130, 1, 0, () => { const d = B('-250,70! -236,-60 -150,-180 0,-226 150,-180 236,-60 250,70! 0,96'); bold(() => r('R', d), 6); within(d, () => { r('Y', B('-300,120! -200,-60 -40,-230! 40,-230! 200,-60 300,120! 220,120! 130,-40 0,-190 -130,-40 -220,120!')) }); ink(d)
    bold(() => r('B', B('-84,88! -80,-10 -40,-74 0,-90 40,-74 80,-10 84,88! 0,92')), 3); r('Y', B('0,-90! 40,-74 80,-10 84,88! 50,82 36,10 10,-50')); ink(L('-250,70 -300,104'), 6); ink(L('250,70 300,104'), 6); ink(O('150,-30 176,20 184,70'), 4); ink(O('-150,-30 -176,20 -184,70'), 4) })
  bold(() => land('M', '-10,1424 300,1430 620,1392 800,1330 1000,1282 1200,1250 1510,1270'), 0)
  // the near tent: a ridge tent seen from its corner, all of it on the page
  at('ridge', 34, 12, .94, 0, () => { const side = P('440,690 190,738 62,1180 240,1290'), front = P('440,690 240,1290 660,1290')
    ink(L('440,700 440,640'), 13); ink(L('190,745 184,700'), 11); grass(806, 1276, 1.1); bold(() => { r('O', side); r('B', front) }, 6)
    within(side, () => { const at = (u, v) => { const a = [440 - 250 * u, 690 + 48 * u], b = [240 - 178 * u, 1290 - 110 * u]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v] }; for (const u of [.2, .6]) r('Y', P([at(u, -.02), at(u + .2, -.02), at(u + .2, 1.03), at(u, 1.03)])) }); ink(side)
    // a sleeping bag, rolled out inside
    within(front, () => { bold(() => r('R', B('366,1310! 366,1236 400,1204 450,1196 500,1204 534,1236 534,1310!')), 3); r('Y', B('366,1250! 400,1232 450,1226 500,1232 534,1250! 534,1204 450,1190 366,1204')) }); ink(front)
    for (const f of [1, -1]) at('flap', 0, 0, 1, 0, () => { const m = ([x, y]) => f > 0 ? [x, y] : [450 + (450 - x) * 1.05 - (1290 - y) * .034, y], q = t => read(t).map(p => Object.assign(m(p), { corner: p.str })); bold(() => r('O', B(q('440,690! 432,800 408,910 374,1000 342,1064 338,1130 350,1210 356,1290! 240,1290!'))), 5); ink(O(q('418,790 380,920 330,1040')), 4); ink(O(q('310,1110 300,1190 298,1270')), 4); bold(() => r('R', P(q('304,1046! 350,1058! 346,1092! 294,1080!'))), 2) }) })
  // the fire in its ring of stones
  at('fire', 914, 1388, 1, 0, () => {
    each(7, i => bold(() => r('E', E([-150, -104, -44, 24, 90, 144, 164][i], [-14, -44, -56, -56, -46, -20, 10][i], 38, 26)), 3))
    bold(() => { r('B', RND('-150,-52 -132,-88 142,8 124,44', 12)); r('B', RND('150,-52 132,-88 -142,8 -124,44', 12)); 0 }, 4)
    bold(() => { r('R', B('-88,-14! -112,-70 -90,-132! -68,-110 -46,-146 -8,-226! 8,-170 30,-142 56,-160! 94,-108 108,-60 88,-14! 0,4')) }, 5); r('O', B('-56,-10! -76,-48 -62,-84! -44,-72 -26,-90 0,-122! 14,-92 32,-78 48,-90! 72,-58 70,-36 58,-10! 0,0')); r('Y', B('-24,-8! -30,-32 0,-78! 28,-38 26,-8! 0,-4'))
    each(6, i => bold(() => r('E', E([-170, -118, -46, 32, 106, 164][i], [22, 54, 68, 70, 58, 36][i], [36, 42, 44, 42, 40, 30][i], 27)), 3)) })
  // a split log for a bench: its flat top seen from above, thermos and mugs stand on it
  at('log', 0, 0, 1, 0, () => { const top = B('84,1352! 520,1336! 548,1344 566,1362 572,1386! 60,1404! 62,1376!'), side = B('60,1404! 572,1386! 566,1426 544,1456 512,1468! 100,1482! 74,1462 60,1436')
    bold(() => { r('B', side); r('Y', top) }, 6); ink(O('110,1430 200,1438 290,1424'), 5); ink(O('330,1444 410,1432 480,1438'), 5); ink(O('150,1460 220,1456 270,1460'), 5); ink(O('470,1412 510,1406 540,1408'), 5) })
  at('flask', 146, 1384, .98, -1, () => { bold(() => { r('K', RND('-40,-150 40,-150 40,0 -40,0', 14)); r('R', RND('-32,-214 32,-214 40,-152 -40,-152', 14)) }, 5); r('Y', Q(-40, -104, 80, 44)); ink(L('-22,-140 -22,-114'), 5) })
  for (const [x, y, c, f] of [[280, 1382, 'R', -1], [440, 1374, 'O', 1]]) at('mug', x, y, [f * .94, .94], 0, () => { ink(O('34,-56 62,-52 60,-24 32,-18'), 11); bold(() => r(c, B('-36,-70! 36,-70! 32,-2! 0,4 -32,-2!')), 5); r('B', E(0, -70, 36, 11)); ink(O(f > 0 ? '-8,-92 -18,-108 -4,-124 -14,-142' : '6,-92 -6,-110 10,-128 0,-150'), 5) })
  at('pack', 1330, 1396, 1.05, 4, () => { bold(() => { r('Y', RND('-92,-250 92,-250 92,-200 -92,-200', 25)); r('G', B('-88,-196! 88,-196! 108,-90 100,0! -100,0! -108,-90')); r('O', B('-94,-200! 0,-212 94,-200! 88,-136 50,-122 -50,-122 -88,-136')); r('Y', RND('-58,-86 58,-86 64,-8 -64,-8', 14)); r('R', RND('-134,-90 -100,-90 -96,-10 -132,-10', 12)); r('R', RND('134,-90 100,-90 96,-10 132,-10', 12)) }, 5); ink(L('-62,-56 62,-56'), 5); at('strap', 0, 0, 1, 0, () => { for (const x of [-46, 46]) { r('Y', Q(x - 15, -205, 30, 104)); dot(x, -118, 5) } }); dot(0, -225, 9) })
  grass(40, 1340, 1.1); grass(650, 1470, 1.2); grass(1200, 1480, 1.2); grass(1460, 1460, 1.2); grass(1130, 1300, 1)
}),
scene('citystars', 'Rooftop Stargazing', () => {
  bg('U'); pen(5, () => { world(836, 604, 304, { base: 'Y', a: 0, edge: 3, w: 5, more: () => pits('S', [[-50, -40, 22], [40, -56, 26], [-74, 20, 14], [4, -84, 10], [-46, 56, 11], [62, 58, 9], [9, 30, 11]], 5) }) })
  { const st = [[1190, 384, 32], [1246, 480, 38], [1360, 440, 32], [1236, 606, 33], [1362, 588, 32]]; ink(L([st[0], st[1], st[2]].map(p => p.slice(0, 2))), 4); ink(L([st[1], st[3], st[4]].map(p => p.slice(0, 2))), 4); st.forEach(([x, y, q], i) => bold(() => chub(x, y, q, 'Y', i * 14), 1)) }
  pen(4, () => stars([[200, 470, 1.1], [420, 400, .8], [180, 820, .7], [1206, 700, .7]], 'Y', 42)); for (const [x, y] of [[320, 540], [330, 330], [520, 300], [1164, 500], [1400, 340], [1290, 350], [130, 640], [120, 340]]) dot(x, y, 7)
  const block = (x, w, y, c, win, roof) => { r(c, Q(x, y, w, 1100 - y)); if (roof) roof(); win.forEach(([a, b, u, v, k]) => r(k ? 'O' : 'Y', Q(x + a, y + b, u, v))) }
  pen(5, () => { // the first two stand hidden behind the parapet, so that the telescope is free
    block(-20, 170, 1010, 'L', [[50, 10, 40, 56], [110, 10, 40, 56], [50, 20, 40, 56, 1], [110, 20, 40, 56]]); block(150, 150, 1010, 'E', [[34, 10, 34, 50, 1], [92, 10, 34, 50]], () => r('R', P('138,1064 225,1024 312,1064')))
    block(1080, 150, 790, 'L', [[30, 50, 36, 60], [86, 50, 36, 60, 1], [30, 150, 36, 60], [86, 150, 36, 60]], () => r('E', Q(1064, 768, 182, 30))); block(1380, 140, 720, 'L', [[34, 60, 60, 60], [34, 160, 60, 60, 1]], () => r('R', Q(1364, 694, 160, 32))); block(1220, 170, 880, 'E', [[34, 50, 40, 50, 1], [100, 50, 40, 50]]) })
  pen(5, () => { const low = [[300, 110, 1050, 'E', 1], [452, 88, 836, 'L', 0], [540, 100, 900, 'E', 1], [630, 80, 850, 'L', 0], [710, 120, 910, 'E', 1], [830, 100, 860, 'L', 1], [930, 150, 900, 'E', 0]]; low.forEach(([x, w, y, c, roof], i) => { if (roof) r('R', P([[x - 8, y + 4], [x + w / 2, y - 52], [x + w + 8, y + 4]])); r(c, Q(x, y, w, 160)); if (w > 95) for (const u of [.18, .58]) r(i % 2 ? 'O' : 'Y', Q(x + w * u, y + 28, 30, 38)); else r('Y', Q(x + w / 2 - 18, y + 28, 36, 40)) }) })
  // the parapet with its coping, the wooden deck
  at('roof', 0, 0, 1, 0, () => {
  { r('R', Q(-20, 1000, 1540, 140)); for (const [x, y, w] of [[210, 1040, 60], [470, 1070, 50], [620, 1034, 50], [860, 1040, 60], [1080, 1068, 50], [1240, 1036, 56], [1300, 1092, 50], [180, 1096, 40]]) { ink(L([[x - w, y], [x + w, y]]), 5); ink(L([[x - 10, y], [x - 10, y + 26]]), 5) } }
  bold(() => r('S', RND('-30,968 1530,968 1530,1010 -30,1010', 8)), 4); each(7, i => ink(L([[90 + i * 220, 974], [90 + i * 220, 1006]]), 5))
  r('B', Q(-10, 1130, 1520, 390)); each(17, i => { const x = -390 + i * 142, e = v => { const k = .62 + .38 * v; return [750 + (x - 750) * k, 1130 + 380 * v] }; for (const [a, b] of [[[0, .34], [.44, 1.1]], [[0, .62], [.72, 1.1]]][i % 2]) ink(L([e(a), e(b)]), 5) }); ink(L('-10,1130 1510,1130'), 9)
  // two posts in tubs carry a beam, and paper lanterns hang from it
  { bold(() => { for (const x of [16, 1484]) r('E', Q(x - 30, 60, 60, 1120)) }, 4)
    for (const x of [16, 1484]) { bold(() => r('O', B(`${x - 70},1172! ${x + 70},1172! ${x + 54},1284! ${x - 54},1284!`)), 5); r('Y', Q(x - 74, 1160, 148, 34)) }
    at('beam', 0, 0, 1, 0, () => { bold(() => r('B', Q(-20, -20, 1540, 98)), 4); for (const t of ['150,30 330,34 470,28', '560,46 700,42 860,48', '960,26 1080,30 1240,24', '250,56 340,58 420,54', '1130,54 1250,58 1330,52']) ink(O(t), 5) })
    ;[[204, 1, .92, 128], [388, 2, .8, 104], [596, 0, 1, 144], [790, 2, .9, 96], [962, 1, 1, 98], [1130, 2, 1.05, 150], [1306, 0, .98, 116]].forEach(([x, v, k, y], i) => at('lamp', x, y, k, 0, () => { ink(L([[0, (78 - y) / k], [0, 22]]), 6); if (v === 0) bold(() => { r('R', B('-20,24! 20,24! 58,60 58,96 20,134! -20,134! -58,96 -58,60')) }, 4); if (v === 1) bold(() => { r('Y', B('-26,24! 26,24! 40,80 26,146! -26,146! -40,80')) }, 4); if (v === 2) bold(() => { r('O', B('-14,24! 14,24! 66,72 14,122! -14,122! -66,72')) }, 4)
      if (v === 0) { ink(O('-20,48 -26,78 -20,110'), 4); ink(O('20,48 26,78 20,110'), 4) } if (v === 1) for (const y of [52, 84, 116]) ink(O([[-20, y], [0, y + 5], [20, y]]), 4); if (v === 2) { ink(O('-16,50 -22,72 -16,96'), 4); ink(O('16,50 22,72 16,96'), 4) } ink(L([[0, [134, 146, 122][v]], [0, [168, 176, 156][v]]]), 6) })) }
  })
  at('rug', 46, 0, 1, 0, () => {
  // the blanket on the deck, cushions against the wall
  const rug = P('400,1236 1100,1236 1290,1466 210,1466'); bold(() => r('L', rug), 6)
  within(rug, () => { r('K', P('380,1290 1120,1290 1150,1326 350,1326')); r('K', P('300,1386 1200,1386 1240,1424 260,1424')) }); ink(rug); for (const x of [650, 718]) ink(NG(x, 1356, 14, 4), 3, true); at('fringe', 0, 0, 1, 0, () => r('S', P('210,1466 1290,1466 1316,1530 184,1530'))); each(27, i => ink(L([[232 + i * 39.8, 1480], [230 + i * 40, 1510]]), 5))
  const cush = (x, y, w, h, a, c, c2, v) => at('cushion', x, y, 1, a, () => { const q = CUSH(w, h); bold(() => r(c, q), 6); if (v === 0) within(q, () => each(3, i => r(c2, Q(-w * .6 + i * w * .5, -h * 1.2, w * .25, h * 2.4)))), within(q, () => at('stripe', 0, 0, 1, 0, () => each(4, i => r(c, Q(-w * (i ? .35 : 1.1) + (i ? i - 1 : 0) * w * .5, -h * 1.2, w * (i === 0 || i === 3 ? .5 : .25), h * 2.4))))); if (v === 1) { r(c2, STARS(0, 0, h * .62, 0)) } if (v === 2) { r(c2, E(0, 0, w * .5, h * .5)); at('button', 0, 0, 1, 0, () => r('Y', E(0, 0, w * .24, h * .24))) } ink(q, 6) })
  cush(606, 1150, 134, 98, -8, 'Y', 'O', 0); cush(978, 1146, 116, 96, 9, 'K', 'Y', 1); cush(790, 1200, 128, 94, -2, 'S', 'R', 2)
  // a tray with a teapot and two cups, a book of stars
  at('tray', 990, 1398, 1, 0, () => { bold(() => r('S', E(0, 0, 222, 52)), 5); ink(E(0, -4, 194, 39), 4)
    at('pot', -88, 2, 1.12, 0, () => { ink(EL(44, 34, 60, 300, -66, -52), 15)
      bold(() => { r('R', B('40,-36! 74,-46 88,-78 104,-100! 124,-90! 116,-56 96,-22 48,-8!')); r('R', B('0,-104 46,-94 70,-52 48,-10 0,2 -48,-10 -70,-52 -46,-94')); r('Y', B('-40,-94! -26,-118 0,-124 26,-118 40,-94! 0,-84')) }, 5); bold(() => r('O', E(0, -132, 11)), 2); ink(O('-62,-62 -30,-50 0,-47 30,-50 62,-62'), 5) })
    at('cup', 118, 14, 1.06, 0, () => { ink(O('28,-44 54,-42 52,-16 26,-12'), 10); bold(() => r('Y', B('-34,-56! 34,-56! 26,0! 0,5 -26,0!')), 5); r('B', E(0, -56, 34, 9)) }) })
  at('book', 440, 1404, 1, -4, () => { bold(() => { r('S', B('0,-40! -60,-66 -160,-52! -176,28! -70,18 0,44!')); r('S', B('0,-40! 60,-66 160,-52! 176,28! 70,18 0,44!')) }, 5); ink(L('0,-40 0,44'), 7); for (const y of [-30, -12, 6]) ink(O([[-148 - y * .3, y + 2], [-90, y - 8], [-30, y + 6]]), 5); ink(L('50,-30 90,-16'), 5); ink(L('90,-16 136,-32'), 5); dot(50, -30, 9); dot(90, -16, 9); dot(136, -32, 9) })
  })
  // the telescope on its tripod, turned to the moon
  at('scope', 350, 858, 1.12, 0, () => {
    bold(() => { r('B', P('-22,20 22,20 17,430 -17,430')); r('B', P('8,20 54,20 146,356 112,366')); r('B', P('-54,20 -8,20 -112,366 -146,356')) }, 4)
    // the head: a plate that takes the legs, a post, and a fork that holds the tube at a bolt
    bold(() => { r('E', RND('-26,-60 26,-60 26,4 -26,4', 6)); r('Y', RND('-70,-6 70,-6 62,40 -62,40', 12)) }, 5); for (const x of [-40, 0, 40]) dot(x, 18, 6)
    at('tube', 0, -92, 1, -38, () => { bold(() => { r('E', RND('-246,-20 -196,-20 -196,20 -246,20', 6)); r('O', RND('-200,-36 -112,-36 -112,36 -200,36', 8)); r('R', Q(-112, -46, 236, 92)); r('Y', RND('112,-60 226,-60 226,60 112,60', 10)) }, 5); ink(L('-84,-44 -84,44'), 5); ink(L('92,-44 92,44'), 5); ink(L('142,-56 142,56'), 5)
      bold(() => { for (const x of [-72, 40]) r('E', Q(x - 11, -66, 22, 22)); r('K', RND('-116,-110 80,-110 80,-64 -116,-64', 10)) }, 4) })
    bold(() => r('E', B('-24,-34! -30,-70 -34,-96 -22,-122 0,-130 22,-122 34,-96 30,-70 24,-34!')), 5); r('Y', E(0, -94, 17))
  })
}),
scene('balloonmoon', 'Balloon to the Moon', () => {
  bg('U'); const D = Math.PI / 180
  // the moon, huge, with its seas and craters
  { const x = 930, y = 560, R = 500; bold(() => r('Y', E(x, y, R)), 3)
    within(E(x, y, R), () => pen(5, () => {
      // the seas run into each other; craters lie in groups round the large ones, flatter towards the edge
      r('S', B('720,180 960,96 1070,130 1130,120 1200,170 1210,250 1150,290 1160,360 1100,430 1010,420 960,470 800,460 720,320'))
      r('S', B('1300,470 1370,450 1470,520 1450,700 1380,760 1310,720 1320,640 1262,580'))
      r('S', B('900,820 1010,800 1050,850 1130,860 1150,920 1080,955 1030,1005 900,1020 820,940'))
      const pit = (a, b, q) => { const u = (a - x) / R, v = (b - y) / R, d = Math.hypot(u, v), k = Math.sqrt(1 - d * d * .82), t = Math.atan2(v, u) * 180 / Math.PI; r('O', E(a, b, q * k, q, t)); if (q > 40) { r('S', E(a + 4, b + 4, q * k * .66, q * .66, t)) } else if (q > 26) ink(ARC(a, b, q * k * .55, 150, 290), 4) }
      ;[[1150, 610, 96], [1262, 690, 34], [1012, 548, 30], [1232, 512, 22], [1052, 690, 22], [1290, 330, 62], [1362, 396, 24], [1214, 390, 20], [1216, 840, 54], [1150, 790, 20], [1296, 800, 26], [1040, 250, 34], [1100, 200, 18], [1120, 330, 20], [1010, 920, 28]].forEach(q => pit(...q))
      ink(O('1124,630 1136,606 1154,596 1172,606 1184,630'), 5); ink(O('1154,598 1148,612 1152,626'), 4)
    })); ink(E(x, y, R), 6)
  }
  pen(4, () => stars([[90, 110, 1.1], [330, 70, .7], [90, 560, .8], [110, 950, 1], [1420, 90, .9], [1436, 1030, 1], [1180, 1190, .8]], 'S', 42)); for (const [x, y] of [[210, 60], [60, 330], [170, 760], [1300, 60], [1300, 1130], [1060, 1140], [60, 1120]]) dot(x, y, 7)
  // three banks of cloud, the nearest lowest and largest
  bold(() => r('L', PUFF('-30,1560! -30,1270 60,1236 170,1262 250,1330 360,1350 470,1390 640,1400 800,1380 900,1330 1010,1300 1110,1220 1230,1180 1340,1200 1420,1150 1540,1170! 1540,1560!', .36)), 2)
  curl('1230,1262 1284,1236 1332,1262', .4, 5)
  bold(() => r('K', PUFF('-30,1560! -30,1370 90,1340 210,1376 330,1440 650,1452 840,1450 960,1400 1090,1390 1190,1330 1330,1330 1430,1290 1540,1310! 1540,1560!', .36)), 3)
  curl('1216,1374 1260,1354 1304,1374', .4, 5); curl('690,1472 744,1450 798,1474', .4, 5)
  bold(() => r('S', PUFF('-30,1560! -30,1470 110,1440 230,1480 400,1560!', .34)), 3); bold(() => r('S', PUFF('880,1560! 960,1500 1090,1490 1200,1440 1350,1450 1450,1410 1540,1430! 1540,1560!', .34)), 3); curl('1240,1494 1290,1474 1340,1492', .4, 5)
  at('balloon', 40, 14, .9, 0, () => {
  // the envelope: a ball that runs out into a cone, seen a little from above; h runs from the crown (-R) over the girth (0) down, a round it
  const X = 500, R = 346, Y = 402, st = .24, ct = .97, low = [[0, 1], [70, .985], [140, .94], [210, .86], [280, .75], [350, .62], [420, .48], [480, .36], [525, .28]]
  const wide = h => { if (h < 0) return Math.sqrt(Math.max(0, R * R - h * h)); let i = low.findIndex(p => p[0] >= h); if (i < 0) i = low.length - 1; if (!i) return R; const [a, b] = [low[i - 1], low[i]]; return R * (a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0])) }
  const on = (a, h) => { const m = Math.max(-90, Math.min(90, a)); const u = Math.sin(m * D) + (a - m) * .012; return [X + wide(h) * u, Y + h * ct + wide(h) * (1 - .8 * u * u) * st] }
  const skin = [...ARC(X, Y, R, 180, 360), ...O(low.map(([h, k]) => [X + k * R, Y + h])).slice(1), ['L', X - .28 * R, Y + 525], ...O(low.map(([h, k]) => [X - k * R, Y + h]).reverse()).slice(1), ['Z']]
  const cell = (c, q, w) => r(c, B(q.flatMap(([a, h], i) => { const [b, k] = q[(i + 1) % q.length], n = Math.max(1, Math.round(Math.abs(b - a) / 15 + Math.abs(k - h) / 60)); return Array.from({ length: n }, (_, j) => { const p = on(a + (b - a) * j / n, h + (k - h) * j / n); if (!j) p.corner = true; return p }) })), w)
  const box = (c, a, b, h, k) => cell(c, [[a, h], [b, h], [b, k], [a, k]]), gore = [-140, -54, -18, 18, 54, 140]
  const lens = (c, m, h, k, d, t = .5) => r(c, B([cor(on(m, h)), on(m + d * .75, h + (k - h) * t * .5), on(m + d, h + (k - h) * t), on(m + d * .7, h + (k - h) * (t + 1) / 2), cor(on(m, k)), on(m - d * .7, h + (k - h) * (t + 1) / 2), on(m - d, h + (k - h) * t), on(m - d * .75, h + (k - h) * t * .5)]), 5)
  // ropes and burner
  const rope = (f, a, b, w) => ink(L([[X + f * a, 960], [X + f * b, 1210]]), w)
  for (const f of [-1, 1]) rope(f, 54, 96, 6)
  bold(() => r('O', B(`${X},1002! ${X + 30},1036 ${X + 26},1074 ${X},1084 ${X - 26},1074 ${X - 30},1036`)), 3); 
  bold(() => { r('E', RND([[X - 50, 1070], [X + 50, 1070], [X + 40, 1126], [X - 40, 1126]], 8)); 0 }, 3); ink(L([[X - 144, 1132], [X + 144, 1132]]), 13)
  bold(() => gore.slice(1).forEach((b, i) => 0), 8); ink(skin, 22)
  within(skin, () => {
    gore.slice(1).forEach((b, i) => { box('RSRSR'[i], gore[i], b, -345.9, -104); box('SRSRS'[i], gore[i], b, 236, 560) })
    ;[-36, 0, 36].forEach((m, i) => { lens('RSR'[i], m, -296, -126, 9, .6); lens('SRS'[i], m, 262, 500, 9.5, .4) })
    box('Y', -105, 105, -118, -56); box('L', -105, 105, -56, 180); box('Y', -105, 105, 180, 242)
    // teeth of even width as the eye sees them; the lower band is narrower and has fewer (the rest lies under the crown)
    each(10, i => { for (const [n, h, k] of [[7, -58, -108], [5, 182, 232]]) { const g = j => Math.asin(Math.max(-1, Math.min(1, j * 2 / n - 1))) / D; if (i < n) r('O', B([...[0, .33, .67].map(t => on(g(i + t), h)), on(g(i + 1), h), on(g(i + .5), k)].map((p, m) => m % 4 && m < 3 ? p : cor(p))), 5); else r('O', E(X, Y - R + 14, 3)) } })
    bold(() => r('Y', E(X, Y - R + 14, 124, 44)), 1); ink(E(X, Y - R + 20, 30, 8), 3, true)
  }); ink(skin, 6)
  // sun, moons and stars on the wide belt
  const [sx, sy] = on(0, 62); each(10, i => r(i % 2 ? 'O' : 'Y', PET(sx, sy, i * 36 - 90, 40, 97, 44, .4), 5)); r('S', E(sx, sy, 45)); ink(O([[sx - 26, sy - 10], [sx - 17, sy - 3], [sx - 8, sy - 10]]), 5); ink(O([[sx + 8, sy - 10], [sx + 17, sy - 3], [sx + 26, sy - 10]]), 5); ink(O([[sx - 17, sy + 14], [sx, sy + 23], [sx + 17, sy + 14]]), 5)
  for (const f of [-1, 1]) { const [x, y] = on(f * 35, 56); at('crescent', x, y, [f * .92, 1], f * -7, () => { r('Y', [...ARC(0, 0, 80, -62, -298), ...EL(58, 62, 90, 270, 20, 0).reverse().slice(0, 0), ['C', -22, 52, -22, -52, 80 * Math.cos(62 * D), -80 * Math.sin(62 * D)], ['Z']]); r('S', STARS(36, 0, 32, 8)) }); const [u, v] = on(f * 63, 40); at('star', u, v, [.66, 1], f * -12, () => r('S', STARS(0, 0, 48))) }
  // skirt
  bold(() => r('O', B(`${X - 94},916! ${X - 50},932 ${X},938 ${X + 50},932 ${X + 94},916! ${X + 110},970! ${X + 58},990 ${X},997 ${X - 58},990 ${X - 110},970!`)), 5); for (const u of [-.5, 0, .5]) ink(L([[X + 98 * u, 938 - 14 * u * u], [X + 112 * u, 992 - 16 * u * u]]), 5)
  for (const f of [-1, 1]) rope(f, 104, 164, 8)
  // the basket: woven walls, a leather rim you can look over, a leather foot
  const by = 1216, BW = 176, side = (u, v) => { const w = BW - 28 * v; return [X + w * Math.sin(u * D), by + 20 + v * 190 + w * .2 * Math.cos(u * D)] }, arc = v => [-90, -60, -30, 0, 30, 60, 90].map(a => side(a, v)), wick = [...O(arc(0)), ['L', ...side(90, 1)], ...O(arc(1).reverse()).slice(1), ['Z']]
  ink(wick, 20); r('O', wick); within(wick, () => each(3, j => { const q = j % 2 ? [-100, -24, 24, 100] : [-100, 0, 0, 0, 100]; q.slice(1).forEach((b, i) => { const a = q[i], h = .01 + j * .33, k = h + .33, n = 4, row = v => Array.from({ length: n + 1 }, (_, m) => side(a + (b - a) * m / n, v)), t = row(h), z = row(k).reverse(); for (const p of [t[0], t[n], z[0], z[n]]) p.corner = true; r([['O', 'O', 'O', 'S'], ['B', 'Y', 'B'], ['S', 'O', 'O', 'O']][j][i], B([...t, ...z]), 5); if (b > a && j < 2) ink(O((a < -90 ? [.6, .7, .82] : b > 90 ? [.18, .3, .4] : [.33, .5, .67]).map(m => side(a + (b - a) * m, h + .165))), 4) }) })); ink(wick, 6)
  const hem = (c, y, w, h, k) => bold(() => r(c, [...EL(w, w * .2, 180, 360, X, y), ['L', X + w - k, y + h], ...EL(w - k, w * .2, 0, 180, X, y + h).slice(1), ['Z']]), 6)
  hem('R', by, BW + 14, 34, 2); r('B', E(X, by, BW - 10, BW * .2 - 9)); 
  { const z = X + BW - 24, y = 1412; bold(() => r('R', [...EL(BW - 24, 32, 180, 0, X, y), ['L', z - 6, y + 40], ...EL(BW - 30, 32, 0, 180, X, y + 40).slice(1), ['Z']]), 5) }
  // ballast and a lantern, tied to the rim
  const bag = (x, y, k, a, c) => at('bag', x, y, k, a, () => { ink(L('0,-52 0,-14'), 9); bold(() => r(c, B('-26,-22! 0,-14 26,-22! 14,8! 44,30 60,78 50,122 0,134 -50,122 -60,78 -44,30 -14,8!')), 5); ink(O('-16,8 0,13 16,8'), 9); ink(O('-20,30 -28,56 -30,78'), 5); ink(O('18,28 24,44 26,58'), 5) })
  for (const f of [-1, 1]) { ink(L([[X + f * 200, 1240], [X + f * 200, 1330]]), 6); dot(X + f * 200, 1238, 9) }
  bag(X - 200, 1350, .72, 0, 'Y')
  at('lantern', X + 204, 1340, .96, 0, () => { ink(EL(22, 26, 180, 360, 0, 14), 7); bold(() => { r('O', B('-46,50! -24,6 24,6 46,50!')); r('Y', B('-42,50! -54,90 -42,130! 42,130! 54,90 42,50!')); r('O', RND('-48,130 48,130 48,170 -48,170', 6)) }, 4); ink(B('0,66! 13,96 0,114 -13,96'), 3, true) })
  })
}),
scene('nebula', 'Birth of a Nebula', () => at('v3', 0, 0, 1, 0, () => {
  // a look into the cloud: rim behind rim it opens on a deep sky where a star has just caught fire; three pillars of gas rise before it
  bg('L')
  const hole = (rx, ry, n, turn, q) => PUFF(Array.from({ length: n }, (_, i) => { const k = 1 + .05 * Math.sin(i * 2.4 + q), [u, v] = pol(0, 0, k, turn - i * 360 / n); return [800 + u * rx, 540 + v * ry] }), .2)
  pen(6, () => { r('K', hole(660, 490, 13, 10, 0)); r('P', hole(484, 352, 12, 24, 1)); bold(() => r('U', hole(362, 264, 11, 4, 2)), 2) })
  for (const t of ['60,150 120,90 200,96', '1330,110 1400,96 1450,140', '40,520 70,480 110,486']) curl(t, .35, 5)
  pen(5, () => { for (const [x, y, q, c, a] of [[220, 210, 36, 'Y', 4], [1184, 268, 30, 'Y', 20], [1366, 500, 34, 'S', -10], [700, 146, 28, 'S', -14], [1166, 634, 28, 'Y', 12], [592, 450, 34, 'S', 10], [1056, 476, 28, 'S', -8], [1012, 638, 28, 'Y', 12], [90, 330, 40, 'Y', 10], [1430, 270, 38, 'Y', -8]]) chub(x, y, q, c, a) })
  for (const [x, y] of [[650, 700], [652, 386], [1096, 560]]) dot(x, y, 7)
  // the newborn star in the middle of an even ring of rays
  at('star', 820, 530, 1, 0, () => { bold(() => r('O', STARS(0, 0, 176, 0, 14, .7)), 3); r('Y', E(0, 0, 104)); r('S', TWINK(0, 0, 84, .24)) })
  // a pillar: one billowing column with fingers, in three bands that run up its whole length: shade, dust, and the edge the star lights
  const pillar = (t, shade, light, folds) => at('pillar', 0, 0, 1, 0, () => { const b = PUFF(t, .26); bold(() => r('O', b), 6); within(b, () => { r('B', B(shade)); r('S', B(light)) }); ink(b, 6); short(b, () => folds.forEach(f => ink(O(f), 5))) })
  pillar('1220,1560! 1250,1440 1290,1360 1280,1260 1310,1170 1290,1080 1240,1010 1246,930 1300,890 1356,920_ 1366,990_ 1400,930 1390,850 1430,770 1490,750 1560,800 1560,1560!',
    '1200,1600! 1200,840! 1376,840! 1376,1010 1400,1110 1360,1220 1390,1330 1350,1450 1370,1600!', '1470,700! 1456,840 1480,960 1450,1080 1480,1200 1450,1320 1480,1600! 1640,1600! 1640,700!',
    ['1428,900 1430,1010 1420,1100', '1420,1190 1424,1290 1404,1380', '1340,1060 1350,1140 1324,1220', '1290,950 1316,990 1330,1030'])
  pillar('720,1560! 750,1440 790,1350 780,1250 820,1160 800,1070 760,990 770,910 830,876 886,910_ 890,980_ 930,930 930,850 976,790 1040,800 1070,860 1050,940 1060,1020_ 1090,1060_ 1110,1000 1160,980 1200,1030 1180,1110 1130,1170 1140,1270 1130,1360 1170,1440 1200,1560!',
    '700,1600! 700,800! 906,800! 900,1010 924,1100 870,1210 900,1320 850,1440 860,1600!', '1010,740! 1020,860 990,960 1036,1090 1010,1190 1050,1300 1030,1420 1070,1600! 1260,1600! 1260,740!',
    ['950,980 970,1080 946,1180', '950,1240 974,1330 950,1420', '820,940 846,1010 856,1080', '836,1180 820,1270 840,1360', '1130,1050 1096,1120 1080,1200', '1090,1260 1086,1330 1104,1400'])
  pillar('-40,1560! -20,1420 40,1330 50,1230 100,1150 90,1050 130,960 110,870 60,800 64,720 120,676 180,700_ 200,780_ 240,710 230,620 270,540 262,450 310,380 370,330 440,330 490,376 496,456 468,532 480,620 456,710_ 500,776_ 540,720 550,650 600,610 650,650 650,730 610,800 610,890 570,970 600,1070 590,1180 640,1280 640,1400 700,1560!',
    '-100,1600! -100,240! 344,240! 336,470 300,600 330,720 276,850 304,980 230,1120 260,1260 190,1400 210,1600!', '430,240! 440,420 396,560 420,690 436,800 484,870 456,990 490,1100 456,1230 510,1360 490,1600! 760,1600! 760,240!',
    ['376,420 366,540 372,640', '380,740 392,840 366,950', '390,1000 362,1110 390,1220', '350,1280 330,1370 350,1440', '270,640 276,740 240,830', '200,860 236,950 200,1050', '130,760 150,840 170,910', '150,1090 170,1180 130,1280', '590,700 560,790 540,880', '530,960 546,1060 526,1160', '560,1230 576,1310 560,1390', '456,400 452,470 424,540'])
  // a bank of cloud lies round their feet
  bold(() => r('K', PUFF('-40,1560! -40,1330 50,1290 160,1340 240,1410 350,1440 470,1400 600,1420 700,1480 760,1560!', .34)), 4); bold(() => r('P', PUFF('640,1560! 700,1470 800,1420 920,1440 1020,1400 1130,1420 1210,1380 1330,1400 1430,1350 1540,1370! 1540,1560!', .34)), 4)
  curl('60,1410 120,1370 180,1420', .36); curl('400,1494 480,1464 560,1494', .36); curl('880,1504 960,1474 1040,1494', .36); curl('1260,1464 1340,1440 1410,1470', .36)
})),
scene('alienpicnic', 'Picnic on Another World', () => {
  bg('U'); world(215, 215, 112, { base: 'O', bands: [['Y', -.42], ['O', -.06]], rings: [['S', 1.8, 1.32]], flat: .3, a: -16, edge: 4 }); pen(4, () => stars([[90, 430, 1], [1010, 80, .9], [560, 90, .8]], 'S', 40)); for (const [x, y] of [[430, 100], [60, 60], [430, 330], [860, 130], [1440, 80], [1110, 200], [1440, 420], [170, 540]]) dot(x, y, 7)
  bold(() => r('S', E(1300, 200, 92)), 2); r('Y', E(1270, 172, 25)); r('Y', E(1332, 226, 20)); 
  pen(5, () => land('M', '-10,800 160,700 330,760 560,800 900,790 1100,700 1300,680 1510,760')); bold(() => land('P', '-10,930 300,890 750,910 1200,890 1510,930'), 1)
  const eyes = (list, w) => { for (const [x0, y0, x1, y1, x, y, q] of list) { bold(() => r(w, UNIyB([[[[x0, y0], [x1, y1], [x, y]], [54, 40]]], 0, 40)), 5); bold(() => r('S', E(x, y, q)), 5); r('U', E(x + q * .1, y + q * .24, q * .56)); ink(E(x + q * .12, y + q * .34, q * .28), 2, true) } }
  const spots = (c, list) => { for (const [x, y, a, b] of list) r(c, E(x, y, a, b ?? a * 1.1), 5) }
  // the tall one on the left, the wide one on the right, the big one in the middle, in front of both
  at('left', 300, 1080, 1, 0, () => { eyes([[0, -470, 6, -570, 0, -640, 92]], 'O'); bold(() => r('O', B('0,-500 96,-470 150,-370 170,-220 196,-80 180,40 0,70 -180,40 -196,-80 -170,-220 -150,-370 -96,-470')), 7)
    spots('Y', [[-96, -380, 22], [-126, -270, 28], [62, -432, 18], [-60, -440, 15]]); ink(E(-14, -372, 5, 8), 2, true); ink(E(18, -372, 5, 8), 2, true); const g = B('-54,-322! 0,-304 58,-322! 40,-268 0,-250 -36,-268'); r('R', g); pair('P', E(-92, -326, 24, 19)) })
  at('right', 1185, 1080, .92, 0, () => { eyes([[-80, -340, -110, -440, -112, -530, 86], [80, -340, 110, -440, 112, -530, 86]], 'L'); bold(() => r('L', B('0,-390 120,-374 204,-300 236,-180 250,-60 220,50 0,80 -220,50 -250,-60 -236,-180 -204,-300 -120,-374')), 7)
    spots('P', [[-60, -346, 18], [150, -296, 26], [186, -200, 20], [10, -354, 14]]); ink(E(-14, -272, 5, 8), 2, true); ink(E(18, -272, 5, 8), 2, true); ink(O('-56,-224 -30,-200 8,-192 44,-198 76,-226'), 9); pair('R', E(-124, -226, 28, 22)); r('S', P('-34,-196 -6,-190 -18,-162'), 5); r('S', P('34,-196 6,-190 18,-162'), 5) })
  at('big', 735, 1080, 1, 0, () => { eyes([[-90, -600, -140, -700, -150, -770, 78], [90, -600, 140, -700, 150, -770, 78], [0, -620, 0, -760, 0, -850, 88]], 'G'); bold(() => r('G', B('0,-650 130,-624 214,-530 240,-390 262,-230 290,-60 250,50 0,80 -250,50 -290,-60 -262,-230 -240,-390 -214,-530 -130,-624')), 7)
    spots('M', [[-150, -530, 30], [-186, -400, 22], [142, -560, 24], [190, -480, 24], [-104, -592, 16], [200, -340, 20], [-206, -270, 32]]); ink(E(-22, -470, 6, 10), 2, true); ink(E(22, -470, 6, 10), 2, true); pair('P', E(-152, -396, 34, 28))
    const g = B('-106,-404! 0,-374 106,-404! 84,-300 0,-262 -84,-300'); r('R', g); within(g, () => { r('P', E(0, -258, 66, 50)); r('S', P('-62,-420 -14,-420 -38,-340')); r('S', P('14,-420 62,-420 38,-340')) }); ink(g, 7) })
  // the blanket in front of them
  const rug = P('-40,1010 1540,1010 1560,1440 -60,1440'), D = Math.PI / 180; at('fringe', 0, 0, 1, 0, () => r('S', Q(-20, 1436, 1540, 90))); bold(() => r('S', rug), 6)
  within(rug, () => each(4, j => { const f = v => 1010 + 430 * v ** 1.2, a = f(j / 4), b = f((j + 1) / 4), e = (k, y) => { const t = (y - 1010) / 430; return 750 + (k - 4.5) * (216 + 24 * t) }; each(8, i => { if ((i + j) % 2 === 0) r('R', P([[e(i, a), a], [e(i + 1, a), a], [e(i + 1, b), b], [e(i, b), b]]), 5) }) })); each(7, k => { const e = t => 750 + (k - 2.5) * (216 + 24 * t); if (k < 6) ink(L([[e(0), 1010], [e(1), 1440]]), 5) }); each(3, j => { const y = 1010 + 430 * ((j + 1) / 4) ** 1.2; ink(L([[-10, y], [1510, y]]), 5) }); ink(rug); each(36, i => ink(L([[-6 + i * 43, 1448], [-8 + i * 43.2, 1474]]), 5))
  // back row: a drink, a cake, a cone in its stand
  at('cup', 612, 1190, 1.05, 0, () => { bold(() => r('R', UNIyB([['14,-190 22,-262 44,-290 92,-306', 32]], 0, 26)), 3); bold(() => { r('L', P('-72,-180 72,-180 52,20 -52,20')); r('Y', RND('-86,-218 86,-218 86,-180 -86,-180', 10)) }, 5); ink(O('-64,-130 -32,-142 0,-130 32,-118 62,-130'), 5); r('Y', STARS(0, -56, 38)) })
  at('bowl', 1000, 1170, 1.05, 0, () => { at('inside', 0, 0, 1, 0, () => bold(() => r('L', E(0, -90, 168, 40)), 5)); within([...EL(168, 40, 0, 180, 0, -90), ['L', -300, -90], ['L', -300, -500], ['L', 300, -500], ['L', 300, -90], ['Z']], () => bold(() => { chub(-88, -112, 58, 'O', -12); chub(90, -112, 58, 'O', 14); r('Y', STARS(0, -146, 82, 0)) }, 4)); bold(() => { r('M', [...EL(168, 40, 180, 0, 0, -90), ...O('168,-90! 142,-6 60,40 -60,40 -142,-6 -168,-90!').slice(1), ['Z']]); r('L', RND('-60,34 60,34 74,60 -74,60', 8)) }, 5); for (const x of [-90, -30, 30, 90]) dot(x, -8 - Math.abs(x) * .2, 9) })
  // front row: melon, jelly, doughnuts
  at('plate', 268, 1404, 1.1, 0, () => { bold(() => r('M', E(0, 6, 196, 46)), 5); ink(E(0, 0, 166, 32), 5) })
  at('melon', 268, 1390, .84, -4, () => { const w = [['M', -206, -40], ...B('-206,-40! 0,-330! 206,-40! 110,10 0,26 -110,10').slice(1)]; bold(() => r('G', B('0,-330! 214,-46! 120,12 0,32 -120,12 -214,-46!')), 6); r('S', B('0,-330! 188,-82! 104,-34 0,-18 -104,-34 -188,-82!'), 5); r('R', B('0,-330! 168,-108! 94,-66 0,-52 -94,-66 -168,-108!'), 5); ink(B('0,-330! 214,-46! 120,12 0,32 -120,12 -214,-46!'), 7); for (const [x, y, a] of [[0, -248, 0], [-46, -180, 14], [44, -178, -14], [-96, -112, 18], [0, -112, 0], [96, -112, -18]]) ink(E(x, y, 8, 15, a), 2, true) })
  at('jelly', 755, 1408, 1.16, 0, () => { bold(() => r('M', E(0, 0, 178, 44)), 5); ink(E(0, -6, 148, 30), 5); const j = B('-116,-10! -104,-90 -70,-140 0,-152 70,-140 104,-90 116,-10! 60,11 0,17 -60,11'); bold(() => r('P', j), 5); within(j, () => { r('R', B('-60,40! -52,-90 -24,-170! 24,-170! 52,-90 60,40!')); r('O', B('-140,40! -112,-80 -80,-170! -200,-170! -200,40!')); r('O', B('140,40! 112,-80 80,-170! 200,-170! 200,40!')) }); ink(j, 6); bold(() => r('Y', STARS(0, -186, 48)), 4) })
  at('ring', 1230, 1400, 1.1, 0, () => { bold(() => r('M', E(0, 6, 200, 46)), 5); ink(E(0, 0, 168, 32), 5); const nut = (x, y, c) => at('nut', x, y, 1, 0, () => { bold(() => r('O', B('-140,-46 -120,-92 0,-116 120,-92 140,-46 116,-4 0,12 -116,-4')), 5); r(c, PUFF('-134,-60! -110,-98 0,-116 110,-98 134,-60 96,-34 50,-24 0,-30 -48,-20 -96,-34', .14)); r('S', E(0, -82, 38, 13), 5); for (const [a, b, t] of [[-88, -72, 30], [-58, -96, -30], [-40, -48, 10], [20, -50, -30], [62, -92, 30], [84, -62, -20]]) at('s', a, b, 1, t, () => ink(L('-9,0 9,0'), 8)) }); nut(0, -4, 'P'); nut(0, -96, 'L') })
  // the arms grow out of the sides of the bodies: above the table each is cut off at the outline of its body (side: that outline from the top down, f: on the right or left)
  const arm = (n, c, side, f, way, w, hand) => at(n, 0, 0, 1, 0, () => { const p = read(side), far = f > 0 ? 1700 : -200, near = f > 0 ? -200 : 1700; within([...O(side), ['L', near, p.at(-1)[1]], ['L', near, 1700], ['L', far, 1700], ['L', far, p[0][1] - 160], ['L', p[0][0], p[0][1] - 160], ['Z']], () => bold(() => r(c, UNIyB([[way, w], ...hand.map(t => [t, 30])], 12, 26)), 6)) })
  arm('armA', 'O', '396,610 450,710 470,860 496,1000', 1, '420,846 520,872 548,966 512,1056 536,1110', [76, 66, 58, 52, 46], ['524,1104 552,1080 584,1078', '530,1110 566,1112 598,1116', '524,1118 548,1144 580,1152'])
  arm('armB', 'G', '949,550 975,690 997,850 1025,1020', 1, '930,790 1034,800 1086,860 1056,922', [76, 66, 56, 46], ['1052,916 1022,930 1014,956', '1056,922 1052,948 1048,972', '1062,916 1086,934 1092,960'])
  arm('armC', 'L', '1373,804 1402,914 1415,1025', 1, '1350,896 1426,920 1438,1000 1424,1100 1388,1198', [76, 66, 60, 54, 46], ['1396,1194 1360,1186 1330,1200', '1390,1204 1356,1222 1332,1242', '1390,1210 1378,1246 1354,1274'])
  // and a second one: on the melon, and high up for a greeting
  arm('armD', 'O', '204,610 150,710 130,860 104,1000', -1, '180,836 80,856 40,960 66,1080 140,1136', [72, 60, 54, 50, 46], ['134,1130 172,1118 208,1130', '140,1136 176,1150 206,1168', '134,1142 160,1174 186,1194'])
  arm('armE', 'G', '521,550 495,690 473,850 445,1020', -1, '560,780 456,756 418,690 432,600', [76, 66, 56, 46], ['430,610 398,576 386,544', '432,602 434,556 436,524', '436,610 470,580 486,552'])
}),
scene('nightowlmoon', 'Night Sky Express', () => {
  bg('U'); const bar = (c, x0, y0, x1, y1, w, k) => { const l = Math.hypot(x1 - x0, y1 - y0); at('rod', x0, y0, 1, Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, () => bold(() => r(c, RR(-w / 2, -w / 2, l + w, w, w / 2 - 1)), k ?? 3)) }
  bold(() => r('Y', E(1130, 350, 300)), 3); pen(5, () => [[1210, 128, 34], [1290, 270, 52], [1180, 330, 30], [1340, 420, 30], [930, 420, 26], [1090, 100, 24], [1240, 500, 34]].forEach(([x, y, q]) => { r('S', E(x, y, q, q * .92)); if (q > 32) ink(EL(q * .62, q * .56, 150, 290, x, y), 4) }))
  pen(4, () => stars([[80, 90, 1.1], [250, 60, .7], [1430, 90, .9], [1440, 620, .9], [700, 60, .8], [60, 640, .7]], 'S', 42)); for (const [x, y] of [[160, 190], [350, 130], [30, 210], [560, 70], [1460, 240], [40, 480], [1455, 470]]) dot(x, y, 7)
  at('more', 0, 0, 1, 0, () => { pen(5, () => { r('S', E(1376, 316, 24, 22)); r('S', E(1262, 562, 26, 23)); r('S', E(880, 392, 25, 23)) }); pen(4, () => [[738, 440, 38], [500, 440, 32], [1440, 566, 34]].forEach(([x, y, q]) => star(x, y, q, 'S'))) })
  pen(5, () => r('Y', P('136,474 -30,330 -30,700 128,580')))
  at('train', 750, 800, .98, 5, () => at('t', -750, -800, 1, 0, () => {
    // smoke, blown back
    const puff = (x, y, q, a, c) => { bold(() => r(c, PUFF(Array.from({ length: 8 }, (_, i) => pol(x, y, q * (i % 3 ? 1 : .92), a + i * 45)), .42)), 3); ink(PUFF([pol(x, y, q * .55, a + 190), pol(x, y, q * .55, a + 250), pol(x, y, q * .5, a + 310)], .4, false), 4) }
    puff(985, 138, 116, 10, 'L'); puff(790, 176, 110, 30, 'S'); puff(618, 236, 94, 0, 'L'); puff(474, 302, 76, 20, 'S'); puff(366, 366, 54, 0, 'L')
    // track
    each(14, i => r('B', P([[-80 + i * 124, 1170], [-14 + i * 124, 1170], [-24 + i * 124, 1222], [-90 + i * 124, 1222]])))
    bold(() => r('E', Q(-120, 1150, 1800, 32)), 3)
    // a broad tyre, the hub, and in the big ones spokes with the night between them; all stand on the rail
    const wheel = (x, y, q, n, c, c2) => { const k = q > 90 ? .71 : .62; bold(() => r(c, E(x, y, q)), 4); r(c2, E(x, y, q * k)); if (q > 90) for (const a of [30, 90, 150, 210, 330]) ink(L([pol(x, y, q * .2, a), pol(x, y, q * k, a)]), 10); r(c, E(x, y, q * .25)) }
    // tender, heaped with stars
    bold(() => { for (const [x, y, q, a, c] of [[1338, 694, 62, 4, 'Y'], [1512, 690, 66, 22, 'Y'], [1426, 662, 78, -12, 'O']]) chub(x, y, q, c, a) }, 3)
    bold(() => { r('R', RND([[1272, 712], [1660, 712], [1660, 960], [1272, 960]], 14)) }, 6); r('O', Q(1276, 768, 400, 134)); each(6, i => dot(1298 + i * 50, 740, 6)); bold(() => r('B', Q(1200, 950, 480, 40)), 4)
    at('crescent', 1400, 836, 1, 0, () => { r('Y', B('16,-54! -24,-44 -42,0 -24,44 16,54! -4,26 -10,0 -4,-26')); r('S', STARS(26, 0, 27, 8)) }); bold(() => { r('B', P('1244,986 1620,986 1600,1040 1262,1040')); for (const x of [1345, 1512]) r('E', P([[x - 34, 1020], [x + 34, 1020], [x + 24, 1092], [x - 24, 1092]])) }, 4); wheel(1336, 1061, 82, 6, 'O', 'S'); wheel(1520, 1061, 82, 6, 'O', 'S')
    // the cow-catcher
    bold(() => { r('O', P('152,944 268,944 268,1132 48,1132')) }, 6); for (const u of [.25, .5, .75]) ink(L([[152 + 116 * u, 948], [48 + 220 * u, 1128]]), 6); bold(() => r('B', RND('132,908 300,908 300,952 132,952', 8)), 5)
    // boiler, smokebox, chimney and domes
    bold(() => { r('E', B('262,640! 246,560 252,500 216,440! 392,440! 356,500 362,560 346,640!')); r('Y', RND('200,408 408,408 408,446 200,446', 12)) }, 6); r('R', P('250,560 358,560 356,596 250,596'))
    bold(() => { r('Y', B('482,650! 480,570 500,520 545,504 590,520 610,570 608,650!')); r('Y', B('692,650! 692,590 710,556 745,544 780,556 798,590 798,650!')) }, 6); ink(O('482,596 545,606 608,596'), 5); ink(E(545, 498, 8), 5)
    bold(() => { r('G', RND('380,640 900,640 900,890 380,890', 6)); r('E', RND('196,626 388,626 388,900 196,900', 22)) }, 6); bold(() => r('E', E(204, 763, 74, 134)), 6); r('R', E(196, 763, 50, 98)); ink(E(192, 763, 17, 28), 5); ink(L('192,735 192,700'), 7); ink(L('246,730 262,730'), 9); ink(L('246,796 262,796'), 9)
    for (const x of [388, 560, 730]) { r('Y', Q(x, 640, 40, 250)); each(5, j => dot(x + 20, 666 + j * 49, 6)) } ink(L('470,700 540,700'), 5); ink(L('640,700 712,700'), 5); each(5, j => dot(366, 664 + j * 50, 6))
    bold(() => { r('O', RND('112,528 214,540 214,622 112,634', 10)); r('S', E(110, 581, 27, 56)) }, 5); ink(L('190,624 190,646'), 10)
    // the cab, the owl at its window
    bold(() => { r('R', P('878,470 1212,470 1212,892 878,892')) }, 6); const win = RR(912, 504, 266, 250, 34); r('Y', win)
    within(win, () => at('owl', 1052, 652, 1, 0, () => {
      bold(() => r('B', B('-118,140! -126,60 -104,6 -60,-14 60,-14 104,6 126,60 118,140!')), 4); r('S', B('-66,140! -72,50 -40,10 40,10 72,50 66,140!')); for (const [x, y] of [[-24, 70], [24, 70], [0, 92]]) ink(O([[x - 12, y - 7], [x, y + 6], [x + 12, y - 7]]), 5)
    }))
    ink(win, 8); bold(() => { r('Y', RND('898,744 1192,744 1192,778 898,778', 8)) }, 4)
    // one wing comes down from the shoulder and lies along the sill
    bold(() => r('O', B('1000,640! 962,650 938,684 930,722 942,752 976,764 1040,764 1110,764 1150,756! 1130,746 1118,744! 1136,738 1140,728! 1112,728 1092,722! 1106,714 1104,706! 1068,704 1040,694 1024,664!')), 4)
    ink(O('962,744 1010,748 1060,748 1118,744'), 5); ink(O('972,722 1010,730 1050,730 1092,722'), 5); ink(PUFF('1036,690 1008,704 978,706 950,698', .42, false), 5)
    at('owl', 1052, 652, 1, 0, () => {
      at('head', 0, -30, .78, 0, () => { bold(() => r('B', B('-112,-84! -56,-52 56,-52 112,-84! 116,0 94,58 0,86 -94,58 -116,0')), 4);
        for (const f of [-1, 1]) { r('Y', E(f * 52, 0, 40)); ink(E(f * 52 - 11, 0, 14), 2, true) } r('O', B('-25,22! 0,12 25,22! 18,46 0,76! -18,46'))
        bold(() => { r('R', B('-66,-46! -84,-92 -46,-112 46,-112 84,-92 66,-46! 0,-34')) }, 4); ink(O('-74,-66 0,-54 74,-66'), 6) }) 
    })
    r('Y', STARS(1100, 836, 42)); bold(() => r('G', B('830,466! 846,416 960,388 1130,388 1244,416 1260,466! 1045,484')), 6)
    // running board, cylinder, wheels and rods
    bold(() => r('B', Q(180, 884, 1052, 38)), 5)
    wheel(322, 1061, 82, 6, 'R', 'S'); wheel(498, 1061, 82, 6, 'R', 'S'); wheel(722, 1019, 124, 12, 'R', 'U'); wheel(990, 1019, 124, 12, 'R', 'U')
    // one straight rod out of the cylinder, past the pins of both big wheels
    bar('Y', 440, 940, 1014, 940, 40); for (const x of [722, 990]) ink(E(x, 940, 9), 4, true)
    bold(() => { r('O', RND('300,914 480,914 480,1004 300,1004', 12)) }, 5); each(2, i => ink(L([[332, 942 + i * 36], [440, 942 + i * 36]]), 5)); bold(() => r('G', RND('468,916 506,916 506,992 468,992', 6)), 4)
  }))
  const fold = (x, y, k = 1, f = 1) => ink(O([[x, y], [x - 12 * f * k, y + 30 * k], [x - 4 * f * k, y + 62 * k], [x + 24 * f * k, y + 86 * k]]), 5)
  bold(() => r('L', PUFF('-40,1560! -40,1230 90,1190 220,1230 340,1290 490,1260 620,1300 730,1350 880,1330 1010,1370 1130,1400 1270,1380 1400,1410 1540,1430! 1540,1560!', .33)), 3); fold(220, 1230, .9); fold(620, 1300, .9); fold(1130, 1400, .8, -1)
  bold(() => r('S', PUFF('-40,1560! -40,1380 60,1350 180,1385 270,1430 400,1420 520,1455 600,1560!', .33)), 3); bold(() => r('S', PUFF('760,1560 840,1490 960,1470 1070,1500 1160,1560!', .33)), 3); fold(180, 1385, .9)
}),
]
