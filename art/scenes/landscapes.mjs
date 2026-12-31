import { ARC, ARCH, B, E, F, L, O, P, PET, Q, RR, STAR, T, along, at, bg, bold, dot, each, eye, ink, pen, pol, r, rnd, scene, short, within } from '../kit.mjs'
// ---- The tools of this file: grown edges, textures, and forms joined into one silhouette.
const { hypot, sin, cos, PI, max, min, round } = Math
const pp = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace('!', '').split(',').map(Number)) : t
const subs = sh => { const o = []; for (const c of sh) c[0] === 'M' ? o.push([c]) : o.at(-1).push(c); return o }
const lines = sh => { const o = []; let p; for (const [k, ...v] of sh) { if (k === 'M') o.push(p = [v]); else if (k === 'L') p.push(v); else if (k === 'C') { const [x, y] = p.at(-1); for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; p.push([0, 1].map(q => u ** 3 * [x, y][q] + 3 * u * u * t * v[q] + 3 * u * t * t * v[q + 2] + t ** 3 * v[q + 4])) } } } return o }
const area = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + (x * v - u * y) / 2 }, 0)
const over = s => { let c, z; const g = []; for (const [o, ...v] of s) { if (o === 'M') c = z = v; if (o === 'L') { g.unshift(['L', ...c]); c = v } if (o === 'C') { g.unshift(['C', v[2], v[3], v[0], v[1], ...c]); c = v.slice(4) } } return [['M', ...c], ...g, ['Z']] }
// Several closed shapes as one; solid() paints them as one area with one contour w wide around all of it.
const J = (...a) => a.flatMap(subs).flatMap(s => area(lines(s)[0]) < 0 ? over(s) : s)
const solid = (c, w, ...a) => bold(() => r(c, J(...a), 0), w)
const inks = (w, a) => a.length && ink(a.flat(), w)
const holds = (p, x, y) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w }
// A broken line: rock, ridges, torn edges. The given points stay.
const rough = (t, amp = 10, step = 46, close = false) => { const p = pp(t), q = close ? [...p, p[0]] : p, o = []; for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = max(1, round(l / step)); for (let k = 0; k < n; k++) { const u = (k + (k ? rnd(-.25, .25) : 0)) / n, h = k ? rnd(-amp, amp) : 0; o.push([a[0] + (b[0] - a[0]) * u - (b[1] - a[1]) / l * h, a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) / l * h]) } } if (!close) o.push(q.at(-1)); return o }
const RO = (t, amp, step) => P(rough(t, amp, step, true))
// Points at about every `step` along an outline, with the direction there; closed ones run so that the left hand is outside.
const walk = (sh, step, vary = .3) => {
  const shut = sh.at(-1)[0] === 'Z'; let p = lines(sh)[0]; if (shut) { if (area(p) < 0) p = [...p].reverse(); p = [...p, p[0]] }
  const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  const n = max(2, round(l.at(-1) / step)); let k = 1
  return Array.from({ length: n + 1 }, (_, i) => { const u = (i + (i && i < n ? rnd(-vary, vary) : 0)) / n * l.at(-1); while (k < p.length - 1 && l[k] < u) k++; const a = p[k - 1], b = p[k], h = l[k] - l[k - 1] || 1, e = (u - l[k - 1]) / h; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, (b[0] - a[0]) / h, (b[1] - a[1]) / h] })
}
// Edges: 0 round tufts (leaves in the distance, clouds, foam), 1 pointed leaves, 2 spikes (grass, needles).
const hem = (w, h, kind = 0, lean = .3) => w.slice(1).flatMap((b, i) => {
  const a = w[i], q = hypot(b[0] - a[0], b[1] - a[1]), k = h * rnd(.7, 1.15), A = [a[3], -a[2]], N = [b[3], -b[2]]
  if (!kind) return [['C', a[0] + A[0] * k * 1.25 - a[2] * q * .1, a[1] + A[1] * k * 1.25 - a[3] * q * .1, b[0] + N[0] * k * 1.25 + b[2] * q * .1, b[1] + N[1] * k * 1.25 + b[3] * q * .1, b[0], b[1]]]
  const nx = (A[0] + N[0]) / 2, ny = (A[1] + N[1]) / 2, tx = (b[0] - a[0]) / q, ty = (b[1] - a[1]) / q, x = (a[0] + b[0]) / 2 + nx * k + tx * lean * k, y = (a[1] + b[1]) / 2 + ny * k + ty * lean * k
  if (kind === 1) return [['C', a[0] + nx * k * .55 - tx * q * .1, a[1] + ny * k * .55 - ty * q * .1, x - nx * k * .3 - tx * q * .3, y - ny * k * .3 - ty * q * .3, x, y], ['C', x - nx * k * .35 + tx * q * .25, y - ny * k * .35 + ty * q * .25, b[0] + nx * k * .3, b[1] + ny * k * .3, b[0], b[1]]]
  return [['C', a[0] + nx * k * .4, a[1] + ny * k * .4, x - nx * k * .3 - tx * q * .1, y - ny * k * .3 - ty * q * .1, x, y], ['C', x - nx * k * .4 + tx * q * .1, y - ny * k * .4 + ty * q * .1, b[0] + nx * k * .3 - tx * q * .1, b[1] + ny * k * .3 - ty * q * .1, b[0], b[1]]]
})
const PUFF = (sh, step, h, kind, lean) => { const w = walk(sh, step); return [['M', w[0][0], w[0][1]], ...hem(w, h, kind, lean), ['Z']] }
// Ground whose upper edge is grown: grass, bushes, a far wood.
const HILL = (t, step, h, kind = 2, y = 1520, lean) => { const w = walk(O(t), step); return [['M', w[0][0], w[0][1]], ...hem(w, h, kind, lean), ['L', w.at(-1)[0], y], ['L', w[0][0], y], ['Z']] }
// f at points no nearer than `gap` to each other, inside the outline.
const scatter = (sh, gap, f, inset = gap * .45) => { const p = lines(sh)[0], X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = min(...X), x1 = max(...X), y0 = min(...Y), y1 = max(...Y), got = [], n = min(4000, round((x1 - x0) * (y1 - y0) / gap / gap * 9)); for (let i = 0; i < n; i++) { const x = rnd(x0, x1), y = rnd(y0, y1); if (holds(p, x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => holds(p, x + a * inset, y + b * inset)) && got.every(q => hypot(q[0] - x, q[1] - y) > gap)) { got.push([x, y]); f(x, y, got.length) } } return got }
const fill = (sh, gap, w, f, inset) => { const o = []; scatter(sh, gap, (x, y, i) => o.push(f(x, y, i)), inset); inks(w, o) }
// Marks: leaves in a crown, grass, pebbles, broken strokes along a direction.
const curls = (sh, gap, q, w = 4) => fill(sh, gap * 1.45, w, (x, y, i) => { const a = q * rnd(1.5, 2.3), n = 2 + i % 2, g = rnd(-.25, .25), o = [['M', x - a, y - a * g]]; for (let k = 0; k < n; k++) { const u = x - a + 2 * a * k / n, v = x - a + 2 * a * (k + 1) / n, h = q * rnd(.75, 1.05), Y = z => y - a * g + g * (z - x + a) - q * .5 * sin((z - x + a) / 2 / a * PI); o.push(['C', u, Y(u) - h, v, Y(v) - h, v, Y(v)]) } return o }, q * 2)
const tufts = (sh, gap, q, w = 4) => fill(sh, gap, w, (x, y, i) => { const a = q * rnd(.75, 1.15); return [['M', x - a * .6, y - a * .6], ['C', x - a * .4, y - a * .3, x - a * .2, y - a * .1, x - a * .14, y], ['M', x, y - a], ['C', x, y - a * .6, x, y - a * .3, x, y], ...(i % 3 ? [['M', x + a * .62, y - a * .66], ['C', x + a * .4, y - a * .4, x + a * .22, y - a * .1, x + a * .16, y]] : [])] }, q)
const lap = (x, y, w, h = w * .12) => [['M', x - w, y], ['C', x - w * .6, y - h, x - w * .4, y - h, x - w * .1, y], ['C', x + w * .2, y + h, x + w * .5, y + h, x + w, y - h * .3]]
// Water: longer and wider apart the nearer they are.
const ripples = (sh, y0, y1, q0 = 24, q1 = 90, w = 4, n = 60) => { const p = lines(sh)[0], got = [], o = []; for (let i = 0; i < n * 8 && got.length < n; i++) { const t = rnd() ** .8, y = y0 + (y1 - y0) * t, a = (q0 + (q1 - q0) * t) * rnd(.6, 1.1), x = rnd(-10, 1510); if (![-1.2, 0, 1.2].every(k => holds(p, x + k * a, y) && holds(p, x, y + k * a * .25)) || got.some(q => Math.abs(q[0] - x) < (q[2] + a) * 1.05 && Math.abs(q[1] - y) < (q[2] + a) * .22)) continue; got.push([x, y, a]); o.push(lap(x, y, a)) } inks(w, o) }
const cracks = (w, ...t) => inks(w, t.map(q => L(rough(q, 7, 40))))
// ---- growing things
const PINE = (x, y, h, k = .2, n = 7) => { const s = f => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, d = h / n, Y = y - h + h * t, W = h * k * t ** .8 * rnd(.8, 1.12), I = h * k * (i / n) ** .8 * .42; return [[x + f * (I + (W - I) * .4), Y - d * .62], [x + f * (I + (W - I) * .75), Y - d * .26], [x + f * W, Y + d * .02], [x + f * W * .74, Y - d * .1], [x + f * W * .64, Y + d * .1], [x + f * W * .5, Y - d * .06], [x + f * W * (i === n - 1 ? .2 : .4), Y + (i === n - 1 ? d * .08 : -d * .14)]] }).flat(); return P([[x, y - h], ...s(1), ...s(-1).reverse()]) }
const pineMarks = (x, y, h, k = .2, n = 7, w = 4) => { const o = [], d = h / n; for (let i = 1; i < n; i++) { const t = (i + 1) / n, W = h * k * t ** .8, Y = y - h + h * t; for (let j = -2; j <= 2; j++) if (rnd() < .8) { const a = x + W * .24 * j + rnd(-.05, .05) * W; o.push([['M', a, Y - d * rnd(.62, .8)], ['C', a + j * W * .03, Y - d * .5, a + j * W * .06, Y - d * .4, a + j * W * .08, Y - d * rnd(.2, .34)]]) } } inks(w, o) }
const pine = (c, x, y, h, k = .2, n = 7, w = 5, trunk = 'B') => { if (trunk) r(trunk, Q(x - h * .032, y - h * .06, h * .064, h * .12), w); r(c, PINE(x, y - h * .03, h, k, n), w); pineMarks(x, y - h * .03, h, k, n, max(3.5, w - 1)) }
// A feathered leaf along the points: leaflets of their own on both sides of the rib, shorter and flatter towards the tip.
const LEAFLETS = (t, n = 9, w = 50, a0 = 68, a1 = 26, fat = 1.2) => { const f = pp(t), len = walk(O(f), 20, 0).length * 20, d = len / n, out = [STEM(f, [w * .07, w * .05, 1.5])]; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = (i + (s > 0 ? .3 : .55)) / n * .97, { p, t: v } = along(f, u), a = Math.atan2(v[1], v[0]) * 180 / PI, l = w * (min(1, .6 + u * 2) * (1 - u) ** .6 + .16) * rnd(.93, 1.07); out.push(PET(p[0], p[1], a + s * (a0 + (a1 - a0) * u), 0, l, min(d * fat, l * .62), .46)) } const e = along(f, .97), a = Math.atan2(e.t[1], e.t[0]) * 180 / PI; out.push(PET(e.p[0], e.p[1], a, 0, w * .42, min(d, w * .24), .4)); return out }
const RIB = t => O(Array.from({ length: 7 }, (_, i) => along(pp(t), i * .155).p))
const frond = (c, t, n, w, lean, k = 6) => { solid(c, k, ...LEAFLETS(t, n, w * 1.4, 74, 34, 1.02), STEM(t, [w * .3, w * .42, w * .34, w * .1])); ink(RIB(t), 4) }
// A blade of grass from its foot to its tip.
const BLADE = (x, y, h, bend = 0, w = 16) => T([[x, y], [x + bend * .14, y - h * .46], [x + bend * .46, y - h * .8], [x + bend, y - h]], [w * .5, w * .47, w * .3, 1], 0, 1, false)
// A stone that lies: outline, lit upper face, a crack or two.
const boulder = (x, y, w, h, c = 'E', c2 = 'S', k = 6) => at('boulder', x, y, 1, 0, () => { const p = rough([[-w * .5, 0], [-w * .46, -h * .5], [-w * .26, -h * .88], [w * .06, -h], [w * .34, -h * .8], [w * .5, -h * .3], [w * .48, 0]], h * .05, w * .24), s = P([...p, [w * .2, h * .07], [-w * .3, h * .06]]); r(c, s, k); const top = [[-w * .46, -h * .5], [-w * .2, -h * .42], [w * .02, -h * .56], [w * .3, -h * .44], [w * .5, -h * .3]]; within(s, () => r(c2, P([...rough(top, h * .04, w * .2), [w, -h * 2], [-w, -h * 2]]), k - 1)); ink(s, k); cracks(4, [[-w * .2, -h * .42], [-w * .14, -h * .2], [-w * .2, -h * .16]], [[w * .3, -h * .44], [w * .24, -h * .22]]) })
// A heap of cloud: round heads above, a flat foot.
const HEAP = (x, y, w, h, step = w * .24, k = .34) => { const t = walk(O([[x - w / 2, y], [x - w * .42, y - h * .4], [x - w * .16, y - h * .7], [x + w * .06, y - h], [x + w * .28, y - h * .62], [x + w * .44, y - h * .34], [x + w / 2, y]]), step); return [['M', x - w / 2, y], ...hem(t, step * k), ['C', x + w * .3, y + h * .1, x + w * .1, y - h * .04, x, y + h * .06], ['C', x - w * .2, y + h * .12, x - w * .3, y - h * .03, x - w / 2, y], ['Z']] }
const heap = (c, x, y, w, h, step, k = 4) => { r(c, HEAP(x, y, w, h, step), k); inks(4, [[-.2, -.34, .1], [.1, -.5, .12], [.26, -.22, .08]].map(([a, b, q]) => [['M', x + a * w - q * w, y + b * h], ['C', x + a * w - q * w, y + b * h - q * w * .9, x + a * w + q * w * .7, y + b * h - q * w * .9, x + a * w + q * w * .8, y + b * h - q * w * .1]])) }
// A mountain: lit face, shaded face, snow with a torn hem, ribs down the slopes.
const mount = (x, y, w, h, c, c2, snow = 'S', { left = 1, k = 5, cap = .36, lean = 0, whole = 0 } = {}) => at('mount', x, y, 1, 0, () => {
  const a = rough([[0, -h], [-w * .1 * left, -h * .8], [-w * .22 * left, -h * .66], [-w * .34 * left, -h * .4], [-w * .5 * left, 0]], h * .022, h * .1), b = rough([[0, -h], [w * .08, -h * .84], [w * .2, -h * .62], [w * .3, -h * .44], [w * .5, 0]], h * .022, h * .1), m = rough([[0, -h], [w * (.03 + lean), -h * .76], [w * (-.03 + lean), -h * .56], [w * (.06 + lean), -h * .32], [w * (.02 + lean), 0]], h * .03, h * .12)
  const all = P([...a.toReversed(), ...b.slice(1)]); r(c, all, k); within(all, () => { const shade = () => r(c2, P([...m, [w, 0], [w, -h * 1.2], [0, -h * 1.2]]), k); whole ? gone(shade) : shade() // whole: snow and rock are one area each, the ridge is only a mark in the snow
    if (snow) { const z = -h * (1 - cap), hem = [[-w * .6, z + h * .1], [-w * .2, z - h * .02], [-w * .15, z + h * .1], [-w * .09, z - h * .05], [-w * .03, z + h * .14], [w * .03, z - h * .03], [w * .08, z + h * .09], [w * .13, z - h * .05], [w * .19, z + h * .08], [w * .6, z + h * .02]]; r(snow, P([...hem, [w, -h * 1.2], [-w, -h * 1.2]]), k); ink(L(m.filter(q => q[1] < z - whole * h * .12)), 4) } })
  if (!whole) { const g = (s, u) => L(rough([[s * w * u[0], -h * u[1]], [s * w * (u[0] + .03), -h * (u[1] - .1)], [s * w * (u[0] + .05), -h * (u[1] - .2)]], h * .01, h * .06)); const ribs = [[-1, [.14, .46]], [-1, [.2, .3]], [-1, [.3, .24]], [1, [.16, .5]], [1, [.24, .32]], [1, [.12, .26]], [1, [.34, .2]]].map(([z, u]) => [u[1], g(z, u)]).filter(([u]) => !snow || u < .84 - cap).map(q => q[1]); within(all, () => inks(4, ribs)) } ink(all, k)
})
// An old spruce, lopsided: every storey has its own reach on either side, a second row of tips half way up, and boughs that hang in round lobes. b: [height above the foot, reach left, reach right, depth], from below upwards.
const oldFir = (x, y, b, cs = ['G', 'M'], w = 7) => at('oldfir', x, y, 1, 0, () => b.forEach(([v, l, q, d], i) => { const top = i === b.length - 1, n = l + q > 330 ? 5 : l + q > 220 ? 4 : 3, side = (s, W) => [[s * W * .16, -v - d * 1.1], [s * W * .4, -v - d * .78], corner([s * W * .72, -v - d * .52]), corner([s * W * .56, -v - d * .54]), [s * W * .76, -v - d * .26]]
  const X = Array.from({ length: n + 1 }, (_, j) => q - (l + q) * j / n), low = X.slice(1).flatMap((u, j) => { const m = (u + X[j]) / 2, z = d * .13 * (1 - abs2(m / max(l, q))); return [[m + 6, -v + d * .2 + z], ...(j < n - 1 ? [corner([u, -v - d * .06 + z])] : [])] })
  r(cs[i % cs.length], B([corner([0, -v - d * (top ? 2.3 : 1.7)]), ...side(1, q), corner([q, -v]), ...low, corner([-l, -v]), ...side(-1, l).reverse()]), w)
  inks(4, X.slice(1, -1).map(u => O([[u * .62, -v - d * .52], [u * .78, -v - d * .36], [u * .88, -v - d * .22]]))) }))
const abs2 = v => v * v
// Cracks in rock: each starts on the nearest edge of a layer, runs into the layer and forks once; it ends inside. at: [x, y, direction, length, side of the fork].
const forks = (edges, at) => { const near = (x, y) => { let best = [1e9]; lines(edges).forEach(p => p.forEach((q, i) => { const o = p[(i + 1) % p.length], u = o[0] - q[0], v = o[1] - q[1], t = max(0, min(1, ((x - q[0]) * u + (y - q[1]) * v) / (u * u + v * v || 1))), P0 = [q[0] + u * t, q[1] + v * t], d = hypot(P0[0] - x, P0[1] - y); if (d < best[0]) best = [d, P0] })); return best[1] }
  for (const [x, y, a, l, f] of at) { const s = near(x, y), c = cos(a * PI / 180), z = sin(a * PI / 180), at1 = (u, w) => [s[0] + (c * u - z * w) * l, s[1] + (z * u + c * w) * l]; inks(5, [L([at1(0, 0), at1(.3, .1), at1(.56, -.04), at1(.8, .06), at1(1, .02)])]); inks(4, [L([at1(.56, -.04), at1(.74, -.04 + f * .2), at1(.82, -.04 + f * .36)])]) } }
// Smooth limbs: a tube along the points with half widths.
const LIMB = (t, w) => T(t, w, 0, 1, true)
const STEM = (t, w) => T(t, w, 0, 1, false)
// Flowers seen from the side and at a tilt.
const petals = (c, c2, x, y, q, n, w, tilt = .62, turn = 0, wild = .1) => at('flower', x, y, [1, tilt], 0, () => { const a = Array.from({ length: n }, (_, i) => [i * 360 / n + turn, q * rnd(1 - wild, 1 + wild)]); a.sort((u, v) => sin(u[0] * PI / 180) - sin(v[0] * PI / 180)).forEach(([t, l], i) => { r(i % 2 ? c2 : c, PET(0, 0, t, q * .1, l, w, .6)); ink(L([pol(0, 0, q * .34, t), pol(0, 0, l * .74, t)]), 4) }) })
// A smaller flower as one area: petals joined, parted by lines.
const bloom = (c, heart, x, y, q, n, { tilt = .7, turn = 0, w = 5, k = 1, hq = .26, k2 = 4 } = {}) => at('bloom', x, y, [1, tilt], 0, () => { solid(c, w, E(0, 0, q * .36), ...Array.from({ length: n }, (_, i) => E(...pol(0, 0, q * .6, i * 360 / n + turn), q * rnd(.38, .44), k * q * .7 * sin(PI / n), i * 360 / n + turn))); inks(k2, Array.from({ length: n }, (_, i) => L([pol(0, 0, q * hq, (i + .5) * 360 / n + turn), pol(0, 0, q * .44, (i + .5) * 360 / n + turn)]))); if (heart) r(heart, E(0, 0, q * hq, q * hq * .95), 5) })
// A vine or maple leaf with five lobes, pointing along `a`, held at (x, y).
const LOBED = (x, y, q, a) => B([[180, .06], [148, .52], [128, .5], [112, .8], [92, .56], [78, .54], [60, .8], [47, 1.02], [36, .72], [24, .64], [15, .86], [0, 1.18]].flatMap(([t, l]) => [[-t, l]]).concat([[15, .86], [24, .64], [36, .72], [47, 1.02], [60, .8], [78, .54], [92, .56], [112, .8], [128, .5], [148, .52]]).map(([t, l]) => { const p = pol(...pol(x, y, q * .42, a), q * l * .72, a + t); if (l > .78 && l !== .86 || l < .1) p.corner = true; return p }))
const lobed = (c, x, y, q, a, k = 6, stalk = .06) => { r(c, LOBED(x, y, q, a), k); const o = pol(x, y, q * .42, a); ink(L([pol(x, y, q * stalk, a), pol(x, y, q * .5, a)]), 4); short(LOBED(x, y, q, a), () => inks(4, [L([pol(x, y, q * .42, a), pol(x, y, q * 1.06, a)]), ...[-47, 47, -108, 108].map(t => L([pol(...o, q * .02, a), pol(...o, q * (Math.abs(t) > 50 ? .42 : .56), a + t)]))]), 16) }
// A palm grown from its foot to the crown at (x + lean, y - h).
const palmTree = (x, y, h, lean, { l = h * .5, a = [-168, 200, -125, -20, -58, 160, 12], c = 'G', c2 = 'M', w = h * .035, k = 6, nuts = 1, n = 6 } = {}) => at('palmtree', x, y, 1, 0, () => {
  const t = [[0, 8], [lean * .18, -h * .35], [lean * .55, -h * .72], [lean, -h]]; r('B', STEM(t, [w * 1.5, w, w * .85, w * .8]), k)
  inks(4, Array.from({ length: round(h / 42) }, (_, i) => { const { p, t: d } = along(t, (i + .6) / round(h / 42) * .96), q = w * .42; return [['M', p[0] - d[1] * q, p[1] + d[0] * q], ['C', p[0] - d[1] * q * .5 - d[0] * 7, p[1] + d[0] * q * .5 - d[1] * 7, p[0] + d[1] * q * .5 - d[0] * 7, p[1] - d[0] * q * .5 - d[1] * 7, p[0] + d[1] * q, p[1] - d[0] * q]] }))
  a.forEach((g, i) => { const q = l * rnd(.92, 1.1), u = cos(g * PI / 180), v = sin(g * PI / 180), f = [[lean, -h], [lean + u * q * .32, -h + v * q * .4 - q * .1], [lean + u * q * .68, -h + v * q * .66 - q * .02], [lean + u * q * .98, -h + v * q * .8 + q * .3 * Math.abs(u) ** 1.5]]; solid(i % 2 ? c2 : c, k * .8, ...LEAFLETS(f, n + 2, l * .27, 62, 22, 1.05), STEM(f, [l * .05, l * .085, l * .07, l * .02])); ink(RIB(f), 4) })
  if (nuts) for (const [u, v] of [[-.055, .05], [.05, .06]]) r('O', E(lean + u * h, -h + v * h, max(17, h * .042)), k)
})
// A broad tree: trunk and limbs in one, then heads of leaves from the back to the front.
const broad = (x, y, k, limbs, heads, { bark = 'B', step = 46, puff = 26, w = 6, kind = 0, marks = 1, q = 15 } = {}) => at('broad', x, y, k, 0, () => { const back = heads.filter(h => h[5]), front = heads.filter(h => !h[5]), one = ([c, a, b, u, v]) => { const s = PUFF(E(a, b, u, v), step, puff, kind); r(c, s, w); if (marks) curls(E(a, b, u * .92, v * .92), q * 4.6, q, 4) }; back.forEach(one); solid(bark, w * .9, ...limbs.map(([t, h]) => STEM(t, h))); front.forEach(one) })
const land0 = (t, y = 1520) => { const p = pp(t); return [...O(t), ['L', p.at(-1)[0], y], ['L', p[0][0], y], ['Z']] }
// A house seen from a corner: gable in front (w wide), long side to the right (d), eaves at h, ridge p higher; far edges rise by e.
const home = (name, x, y, k, { w = 200, h = 150, d = 260, p = 110, e = 24, o = 22, c = 'S', c2 = c, roof = 'O', t = 20, lw = 6, contour = 4 }, deco = () => 0) => at(name, x, y, k, 0, () => {
  const front = P([[0, 0], [0, -h], [w / 2, -h - p], [w, -h], [w, 0]]), side = P([[w, 0], [w + d, -e], [w + d, -h - e], [w, -h]]), s = p / (w / 2), top = P([[w / 2 - 6, -h - p - t], [w / 2 + d + o - 6, -h - p - t - e], [w + d + o + o, -h - e + s * o], [w + o, -h + s * o]]), barge = P([[w / 2, -h - p - t], [-o, -h + s * o - t * .2], [-o + t * .5, -h + s * o + t * .7], [w / 2, -h - p + t * .5], [w + o - t * .5, -h + s * o + t * .7], [w + o, -h + s * o - t * .2]])
  bold(() => { r(c2, side, lw); r(c, front, lw); r(roof, top, lw); r(roof, barge, lw) }, contour); r(c2, side, lw); r(c, front, lw); deco({ side, front, top, on: (u, v) => [w + d * u, -v - e * u], up: (u, v) => [w / 2 + (d + o) * u + (w / 2 + o) * v, -h - p - t - e * u + (p + t + s * o) * v] }); r(roof, top, lw)
  deco.roof?.(); r(roof, barge, lw)
})
// A conifer in tiers, each an area of its own, from below upwards; with snow every tier carries a cushion.
const TIER = (x, y, W, d) => { const p = [], q = [W, W * .72, W * .5, W * .26, 0, -W * .28, -W * .52, -W * .74, -W]; q.forEach((a, i) => { const s = Math.abs(a) / W; p.push(Object.assign([x + a, y - (i % 2 ? d * .16 : 0) + d * .12 * (1 - s * s) + rnd(-.03, .03) * d], { corner: true })) }); return B([Object.assign([x, y - d * 1.75], { corner: true }), [x + W * .3, y - d * .9], [x + W * .66, y - d * .36], ...p, [x - W * .66, y - d * .36], [x - W * .3, y - d * .9]]) }
const tiers = (x, y, h, { n = 5, k = .24, c = 'G', c2 = 'M', snow = 0, w = 6, trunk = .035, foot = .04 } = {}) => at('conifer', x, y, 1, 0, () => { r('B', Q(-h * trunk, -h * .08, h * 2 * trunk, h * (.08 + foot)), w); for (let i = n - 1; i >= 0; i--) { const t = (i + 1) / n, d = h * .92 / n, Y = -h + h * .94 * t, W = max(48, d * .56, h * k * (.16 + .84 * t) * rnd(.94, 1.06)), s = TIER(0, Y, W, d); r(i % 2 ? c2 : c, s, w); if (snow) { within(s, () => r(snow, B([[-W * 1.1, Y - d * 2], [W * 1.1, Y - d * 2], [W * 1.05, Y - d * .1], [W * .74, Y - d * .26], [W * .5, Y - d * .44], [W * .26, Y - d * .24], [0, Y - d * .5], [-W * .28, Y - d * .24], [-W * .5, Y - d * .46], [-W * .72, Y - d * .24], [-W * 1.05, Y - d * .06]]), w - 1)); ink(s, w) } else inks(4, (i ? [-.5, -.2, .12, .42] : [-.22, .2]).map(a => O([[a * W * .7, Y - d * (.62 - Math.abs(a) * .3)], [a * W * .85, Y - d * .4], [a * W, Y - d * .2]]))) } })
// A wooded ridge: the spires of the pines are its upper edge.
const SPIRES = (t, step, h, y = 1520) => { const w = walk(O(t), step, .25), o = []; w.slice(0, -1).forEach(([x, Y], i) => { const x1 = w[i + 1][0], m = (x + x1) / 2, H = h * [1, .7, .86, .58, .94, .66][i % 6] * rnd(.9, 1.1), W = (x1 - x) / 2 * 1.02; for (const [a, b] of [[1, .1], [.58, .3], [.76, .27], [.4, .5], [.54, .47], [.22, .7], [.32, .67]]) o.push([m - W * a, Y - H * b]); o.push([m, Y - H]); for (const [a, b] of [[.32, .67], [.22, .7], [.54, .47], [.4, .5], [.76, .27], [.58, .3], [1, .1]]) o.push([m + W * a, Y - H * b]) }); return P([...o, [w.at(-1)[0], w.at(-1)[1]], [w.at(-1)[0], y], [w[0][0], y]]) }
// Flowers of the meadow on their own stems: 0 open, 1 from the side, 2 a bud. (x, y) is the head, `foot` where the stem starts.
const wild = (kind, c, x, y, q, foot, c2 = 'Y') => { const f = foot[0] + (x - foot[0]) * .25; ink(O([[x, y + q * (kind ? .3 : 0)], [f + (x - f) * .7, y + (foot[1] - y) * .45], foot]), 8); const m = [f + (x - f) * .62, y + (foot[1] - y) * .58]; r('G', PET(...m, kind === 1 ? -150 : -32, 4, q * 1.1, q * .42, .45), 5); bold(() => {
  if (!kind) bloom(c, c2, x, y, q, 9, { tilt: .86, turn: x % 40, w: 5, hq: .32 })
  if (kind === 1) { const A = [-172, -145, -118, -90, -62, -35, -8]; solid(c, 5, ...A.map(a => PET(x, y + q * .24, a, 0, q * (1.02 - Math.abs(a + 90) * .001), q * .46, .66))); inks(4, A.slice(1).map(a => L([pol(x, y + q * .24, q * .3, a - 14), pol(x, y + q * .24, q * .66, a - 14)]))); r('G', B([[x - q * .3, y + q * .12], [x, y - q * .02], [x + q * .3, y + q * .12], [x, y + q * .5]].map((p, i) => i % 2 ? p : Object.assign(p, { corner: true }))), 5) }
  if (kind === 2) { r(c, B([[x, y - q * .7], [x + q * .36, y - q * .1], [x + q * .18, y + q * .3], [x - q * .18, y + q * .3], [x - q * .36, y - q * .1]].map((p, i) => i ? p : Object.assign(p, { corner: true }))), 5); ink(O([[x, y - q * .5], [x - q * .08, y - q * .3], [x, y - q * .14]]), 4) }
}, 3) }
// A tussock: blades from one root. b: [bend, height] of each.
const tussock = (c, x, y, k, b, w = 6) => solid(c, w, E(x, y - 2 * k, 30 * k, 11 * k), ...b.map(([d, h], i) => BLADE(x + (i - (b.length - 1) / 2) * 9 * k, y, h * k, d * k, 25 * k)))
const TUFT = [[-104, 84], [-62, 150], [-22, 190], [20, 172], [64, 138], [108, 78]]
// ---- second set of tools: volumes, leaves, rock, boats
const corner = q => Object.assign([q[0], q[1]], { corner: true })
// Overlapping round forms as one area: every form in front shows its upper edge as an open line. b: [x, y, rx, ry].
const swell = (c, b, w = 5, { len = .62, k = w - 1, from = 150, to = 400 } = {}) => {
  solid(c, w, ...b.map(([x, y, q, v]) => E(x, y, q, v || q)))
  const hit = ([x, y, q, v], p, m) => hypot((p[0] - x) / (q + m), (p[1] - y) / ((v || q) + m)) < 1
  inks(k, b.flatMap((e, j) => { let run = [], best = []; for (let a = from; a <= to; a += 4) { const p = [e[0] + e[2] * cos(a * PI / 180), e[1] + (e[3] || e[2]) * sin(a * PI / 180)]; if (b.some((o, i) => i < j && hit(o, p, -9)) && !b.some((o, i) => i > j && hit(o, p, 9))) run.push(p); else { if (run.length > best.length) best = run; run = [] } } if (run.length > best.length) best = run; best = best.slice(0, max(0, round(best.length * len))); return best.length > 8 ? [O(best.filter((_, i) => i % 3 === 0 || i === best.length - 1))] : [] }))
}
// An open grown edge along the points.
const EDGE = (t, step, h, kind = 0, lean) => { const w = walk(O(t), step); return [['M', w[0][0], w[0][1]], ...hem(w, h, kind, lean)] }
// The head of a tree: leafy outline, and within it broken leafy edges on the side away from the light.
const crown = (c, x, y, a, b, { step = 46, h = 24, kind = 0, w = 6, k = 4, light = -1, rows = 2 } = {}) => { const s = PUFF(E(x, y, a, b), step, h, kind); r(c, s, w); const o = []
  if (kind) fill(E(x, y, a * .8, b * .78), h * 2.35, k, (u, v) => { const g = 70 - (u - x) / a * 60 + rnd(-24, 24), z = h * rnd(1.2, 1.5); return [...LF(u, v, g, z, z * .66, 0), ...L([pol(u, v, -z * .3, g), pol(u, v, z * .5, g)])] }, h)
  else { const f = light < 0 ? 0 : 1; for (let i = 0; i < rows; i++) { const q = [.72, .34][i], m = rnd(-10, 14), A = [-24, 10][i] + m, Z = [62, 96][i] + m, t = Array.from({ length: 7 }, (_, j) => { const g = (A + (Z - A) * j / 6) * PI / 180; return [x + (f ? -1 : 1) * a * q * cos(g), y + b * q * sin(g)] }); o.push(EDGE(f ? t : t.reverse(), step, h * .7, kind)) } }
  inks(k, o) }
// A leaf with a bent midrib. The spine first, then outline, halves and veins.
const SPINE = (x, y, a, l, bend = 0, n = 9) => { const o = [[x, y]]; for (let i = 0; i < n; i++) { const g = (a + bend * (i + .5) / n) * PI / 180, [u, v] = o.at(-1); o.push([u + cos(g) * l / n, v + sin(g) * l / n]) } return o }
const flank = (p, w, s, fat = .4) => p.map((q, i) => { const n = p.length - 1, t = i / n, A = p[max(0, i - 1)], Z = p[min(n, i + 1)], h = hypot(Z[0] - A[0], Z[1] - A[1]) || 1, g = w / 2 * (t < fat ? sin(PI / 2 * t / fat) ** .8 : cos(PI / 2 * (t - fat) / (1 - fat)) ** 1.05); return [q[0] - (Z[1] - A[1]) / h * g * s, q[1] + (Z[0] - A[0]) / h * g * s] })
const LF = (x, y, a, l, w, bend = 0, fat = .4) => { const p = SPINE(x, y, a, l, bend); return B([corner(p[0]), ...flank(p, w, 1, fat).slice(1, -1), corner(p.at(-1)), ...flank(p, w, -1, fat).slice(1, -1).reverse()]) }
const big = (c, c2, x, y, a, l, w, bend = 0, { fat = .4, veins = 5, k = 5, edge = 3, turn = 0, gap = 0, end = .8 } = {}) => { // gap: the veins start so far from the midrib, so that no leaf in front can close them off
  const p = SPINE(x, y, a, l, bend), s = LF(x, y, a, l, w, bend, fat); bold(() => r(c, s, k), edge)
  if (c2) { r(c2, B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), ...flank(p, w, -1, fat).slice(1, -1).reverse()]), k); ink(s, k) } else ink(O(p.slice(0, -1)), k)
  const o = []; for (const z of [1, -1]) { const f = flank(p, w, z, fat); for (let i = 1; i <= veins; i++) { const u = (i - .35) / (veins + .7), q = along(p, u).p, e = along(f, min(.97, u + .1 + turn)).p; const g = gap / (hypot(e[0] - q[0], e[1] - q[1]) || 1), m = max(.45, (g + end) / 2); if (g + .2 < end) o.push(O([[q[0] + (e[0] - q[0]) * g, q[1] + (e[1] - q[1]) * g], [q[0] + (e[0] - q[0]) * m + (e[1] - q[1]) * .05 * z, q[1] + (e[1] - q[1]) * m - (e[0] - q[0]) * .05 * z], [q[0] + (e[0] - q[0]) * end, q[1] + (e[1] - q[1]) * end]])) } } inks(4, o)
}
// Whole leaves on a twig: one area each, with a midrib and side veins that stay clear of the outline and of each other's leaf.
const sprayW = (t, list, w = 9, k = 5) => { ink(O(t), w); list.forEach(([u, a, l, q, b = 0, c = 'G']) => { const { p } = along(pp(t), u), s = SPINE(p[0], p[1], a, l, b), v = along(s, .5).p, z = along(s, .3).p; bold(() => r(c, LF(p[0], p[1], a, l, q, b), k), 2); inks(4, [O(s.slice(2, 8)), ...[[z, .19], [v, .16]].flatMap(([o, m]) => [-1, 1].map(f => L([o, pol(...o, l * m, a + b * .5 + f * 42)])))]) }) }
// Rock in planes: one outline, faces cut to it, cracks; pts are taken roughened.
const crag = (c, t, planes = [], lines = [], { amp = 8, step = 44, w = 6, k = 5, l = 4, b = 0 } = {}) => { const s = P(rough(t, amp, step, true)); b ? bold(() => r(c, s, w), b) : r(c, s, w); within(s, () => { planes.forEach(([q, z]) => r(q, P(rough(z, amp * .7, step, true)), k)); inks(l, lines.map(z => L(rough(z, amp * .5, step * .8)))) }); ink(s, w); return s }
// A rowing boat from the side and a little above.
const skiff = (x, y, k, c, c2, c3, { rot = 0, seats = 3, w = 6 } = {}) => at('skiff', x, y, k, rot, () => {
  const inn = B('-250,-74! -150,-104 0,-112 150,-108 256,-96! 170,-46 20,-26 -140,-36'), out = B('-250,-74! -140,-36 20,-26 170,-46 256,-96! 236,-20 196,34! 20,52 -190,36! -232,-14')
  bold(() => { r(c2, inn, w); r(c, out, w) }, 5); within(inn, () => { each(seats, i => { const u = -120 + i * 240 / max(1, seats - 1); r(c3, P([[u - 24, -120], [u + 22, -120], [u + 30, -20], [u - 20, -20]]), 5) })}); within(out, () => { r(c3, B('-260,-80! -140,-36 20,-26 170,-46 266,-104! 262,-76! 172,-20 20,2 -140,-10 -256,-46!'), 5)}); short(out, () => inks(4, [O('-246,-24 -140,12 20,24 170,4 250,-46')])); ink(out, w); ink(inn, w)
})
// Water in the print manner: long lens-shaped glints lying flat, denser to the shore.
const LENS = (x, y, w, h) => B([corner([x - w, y]), [x - w * .4, y - h * .7], [x + w * .3, y - h * .5], corner([x + w, y]), [x + w * .35, y + h * .6], [x - w * .3, y + h * .5]])
// Long grass before us: the ground and its blades are one shape; strokes of blades that stand further down.
const meadow = (c, t, step = 30, h = 90, { w = 6, bend = .3, blade = 26, y = 1530, k = 4, inner = 1 } = {}) => { const W = walk(O(t), step * .62, .35), a = [], o = []; W.forEach(([x, Y], i) => { const g = h * rnd(.55, 1.15) * (i % 3 ? 1 : .62), d = g * (bend * sin(i * 1.7) + rnd(-.18, .18)); a.push(BLADE(x, Y + 16, g + 16, d, blade * rnd(.85, 1.2))); if (inner && i % 2) { const q = rnd(.3, .6) * h, z = Y + rnd(.5, 1.1) * h; if (z < 1490) o.push(O([[x, z], [x + d * .1, z - q * .5], [x + d * .45, z - q]])) } }); solid(c, w, land0(pp(t).map(([u, v], i, l) => [u, (!i || i === l.length - 1) && u > 0 && u < 1500 ? y + 30 : v - h * .3]), y + 40), ...a); inks(k, o) }
// High grass before us, blade by blade: the tall ones behind, every one with its own bend.
const sward = (x0, x1, h, n, cs, { w = 50, lean = 0, k = 6 } = {}) => { const a = Array.from({ length: n }, (_, i) => { const u = (i + rnd(.2, .8)) / n; return [x0 + (x1 - x0) * u, h * rnd(.45, 1.05) * (.62 + .38 * sin(PI * (.2 + u * .7))), (u - .5) * h * .5 + lean * h + rnd(-.16, .16) * h, w * rnd(.86, 1.14)] }); a.sort((p, q) => q[1] - p[1]).forEach(([x, H, b, W], i) => { bold(() => r(cs[i % cs.length], BLADE(x, 1550, H, b, W), k - 1), 2); if (W > w) ink(O([[x + b * .03, 1550 - H * .2], [x + b * .16, 1550 - H * .46], [x + b * .4, 1550 - H * .72]]), 4) }) }
// ---- third set: leaf by leaf, water, field
// A bunch of leaves held at (x, y), fanned about the angle `a`: one area, every leaf with its rib.
const bunch5 = (c, x, y, q, a, { n = 7, sweep = 230, fat = .54, w = 5, k = 4, bend = 8 } = {}) => { const L0 = Array.from({ length: n }, (_, i) => [a + (i - (n - 1) / 2) * sweep / (n - 1) + rnd(-5, 5), q * rnd(.88, 1.1) * (i % 2 ? .93 : 1), i % 2 ? bend : -bend]); solid(c, w, E(x, y, q * .46), ...L0.map(([g, l, b]) => LF(x, y, g, l, q * fat, b, .56))); inks(k, L0.map(([g, l, b]) => O(SPINE(x, y, g, l * .84, b * .84).slice(4)))) }
// The crown of a tree out of such bunches: the outer ones lie behind, all leaves point out and down.
const foliage = (cs, cx, cy, a, b, q, { gap = 1.12, down = .5, w = 5, k = 4, n = 7, fat = .54, sweep = 230, fix = [] } = {}) => { const g = fix.map(([x, y]) => [x, y, min(1, hypot((x - cx) / a, (y - cy) / b))]), N = round(a * b / q / q * 60); for (let i = 0; i < N; i++) { const t = rnd(0, 2 * PI), z = rnd() ** .5, p = [cx + (a - q * .55) * z * cos(t), cy + (b - q * .55) * z * sin(t), z]; if (g.every(o => hypot(o[0] - p[0], o[1] - p[1]) > q * gap)) g.push(p) }
  const f = g.sort((u, v) => v[2] - u[2]), seen = i => { let s = 0; for (let j = 0; j < 40; j++) { const p = pol(f[i][0], f[i][1], q * .85 * ((j % 5 + 1) / 5) ** .5, j * 47); if (f.every((o, m) => m <= i || hypot(o[0] - p[0], o[1] - p[1]) > q * .8)) s++ } return s / 40 }
  f.filter((_, i) => seen(i) > .34).forEach(([x, y, z], i) => bunch5(cs[i % cs.length], x, y, q * rnd(.92, 1.1), z < .22 ? 90 + rnd(-20, 20) : deg3([x - cx, (y - cy) * a / b + down * a * (1 - z * .6)]), { n, fat, w, k, sweep })) }
const deg3 = v => Math.atan2(v[1], v[0]) * 180 / PI
// ---- landB: grass rises, leaf whorls, needled boughs, ears of wheat
// A low rise of grass before the foot of trees: a tufted upper edge, flat below, a few blades within.
const knollB = (c, x, y, w, h, w5 = 5) => { const t = walk(O([[x - w, y], [x - w * .6, y - h * .7], [x - w * .1, y - h], [x + w * .5, y - h * .72], [x + w, y]]), 36, .3); r(c, [['M', t[0][0], t[0][1]], ...hem(t, 34, 2, .1), ['C', x + w * .6, y + h * .34, x - w * .5, y + h * .4, x - w, y], ['Z']], w5); inks(4, [[-.5, -.1], [-.1, -.3], [.3, -.05], [.62, -.2]].map(([u, v]) => { const a = x + u * w, b = y + v * h; return [...L([[a - 11, b - 20], [a - 3, b]]), ...L([[a, b - 28], [a, b]]), ...L([[a + 13, b - 18], [a + 4, b]])] })) }
// A mangrove's crown: twigs fork from the limbs and each ends in a whorl of thick oval leaves, every leaf drawn for itself.
// at: [x, y, from x, from y, direction of the whorl, number of leaves]; the first lie behind.
const ovalB = (c, x, y, a, l, w, b) => { const p = SPINE(x, y, a, l, b, 8), g = [.08, .2, .36, .46, .5, .47, .36, .2], side = z => g.map((v, i) => { const A = p[i], Z = p[i + 1], h = hypot(Z[0] - A[0], Z[1] - A[1]); return [A[0] - (Z[1] - A[1]) / h * v * w * z, A[1] + (Z[0] - A[0]) / h * v * w * z] }).slice(1); r(c, B([corner(p[0]), ...side(1), p[8], ...side(-1).reverse()]), 5); ink(O(p.slice(1, 6)), 4) }
const twigsB = (at, k, X = 0, Y = 0, f = 1, z = 1) => at.filter(q => !q[7]).map(([x, y, u, v]) => STEM([[u, v], [(u + x) / 2 + (y - v) * .08, (v + y) / 2 - (x - u) * .08], [x, y]].map(([a, b]) => [(a - X) / f / z, (b - Y) / z]), [k * 1.7, k * 1.25, k * .8]))
const whorlsB = (cs, q, at) => { at.forEach(([x, y, , , a, n = 5, s = 200, off], i) => (off ? gone : f => f())(() => Array.from({ length: n }, (_, j) => [a + (j - (n - 1) / 2) * s / (n - 1) + rnd(-9, 9), Math.abs(j - (n - 1) / 2)]).sort((p, o) => i % 2 ? o[1] - p[1] : p[1] - o[1]).forEach(([g, z], j) => ovalB(cs[(i + j) % cs.length], x + rnd(-5, 5), y + rnd(-5, 5), g, q * rnd(.86, 1.14) * (1 - z * .06), q * rnd(.46, .54), rnd(-22, 22))))) }
// A redwood's bough: the branch runs through it from trunk to tip, needles swept forward on both sides, longer where they hang.
const drapeB = (cs, t, w, d) => { const f = pp(t), N = 8, at1 = (u, z) => { const { p, t: v } = along(f, u), h = hypot(v[0], v[1]) * Math.sign(v[0]); return [p[0] - v[1] / h * z, p[1] + v[0] / h * z] }, prof = u => sin(PI * (.2 + .8 * u)) ** .7, s = Math.sign(f.at(-1)[0] - f[0][0])
  const edge = (k, step, h) => { const w = walk(O(Array.from({ length: N + 1 }, (_, i) => at1(i / N, k * d * prof(i / N)))), step, .16); return [w[0], hem(w, h * s, 2, 1.0 * Math.sign(h) )] }
  const [a, up] = edge(-.24, 48, 30), [b, dn] = edge(.5, 54, -58), pts0 = [[b[0], b[1]], ...dn.map(q => q.slice(-2))], back = dn.map((q, i) => ['C', q[3], q[4], q[1], q[2], ...pts0[i]]).reverse()
  bold(() => r(cs[0], [['M', a[0], a[1]], ...up, ['L', ...pts0.at(-1)], ...back, ['Z']], 5), 2)
  const q = (u, z) => { const p = at1(u, 0), e = at1(min(1, u + .1), z); return O([[p[0], p[1] + Math.sign(z) * 14], [(p[0] + e[0]) / 2 + s * 3, (p[1] + e[1]) / 2 + z * .1], e]) }; inks(4, [.16, .28, .4, .52, .64, .76].flatMap((u, i) => [q(u, d * prof(u) * [.62, .5, .7][i % 3]), ...(i % 2 ? [q(u, -d * .32 * prof(u))] : [])]))
  bold(() => solid(cs[1], 4, STEM(f, w)), 1) }
// An ear of wheat on its stalk: the stalk bends in one sweep from the ground into the ear, the grains sit in two rows along the same bend.
const wheatB = (c, c2, foot, x, y, a, bend, n, k, awn = 1) => { const u = [cos(a * PI / 180), sin(a * PI / 180)], h = 1560 - y, P0 = [foot, 1560], P1 = [foot + (x - foot) * .06, 1560 - h * .5], P2 = [x - u[0] * h * .34, y - u[1] * h * .34]
  const L0 = n * 42 * k, sp = SPINE(x, y, a, L0, bend, 12); at('halm', 0, 0, 1, 0, () => bold(() => r('G', STEM([0, .3, .6, .85, 1].map(t => { const q = 1 - t; return [0, 1].map(i => q ** 3 * P0[i] + 3 * q * q * t * P1[i] + 3 * q * t * t * P2[i] + t ** 3 * [x, y][i]) }), [17, 16, 15, 14, 13]), 5), 2)); ink(O(sp.slice(0, 11)), 8)
  const g = Array.from({ length: n }, (_, j) => { const { p, t: v } = along(sp, (j + .1) / n); return [p, deg3(v), (78 - 26 * Math.abs(j / n - .3)) * k] }), tip = sp.at(-1), ta = a + bend
  if (awn) inks(4, [-20, -8, 4, 17].map((z, i) => { const o = g[max(0, n - 1 - (i % 3))][0], q = (105 + (i * 37 % 40)) * k; return O([o, pol(...o, q * .4, ta + z * .8), pol(...o, q * .7, ta + z * 1.1)]) }))
  bold(() => { r(c, LF(tip[0] - u[0] * 24 * k, tip[1] - u[1] * 24 * k, ta, 70 * k, 42 * k, 0, .5), 5); for (let j = n - 1; j >= 0; j--) for (const s of [-1, 1]) { const [p, d, q] = g[j], o = pol(...p, 5 * k, d + 90 * s); r((j + (s > 0)) % 2 ? c : c2, LF(...o, d + s * 34, q, q * .64, s * -26, .5), 5) } }, 3) }
// ---- landscapesA: closed fronds, wind ripples, mist
// A fern leaf: every leaflet is drawn for itself, closed, side by side along the midrib, longest in the lower third, dwindling to the tip.
const fernSA = (c, c2, t, n, w, { a0 = 80, a1 = 50, b = 2, rib = 8, fat = .92 } = {}) => { const f = pp(t), len = walk(O(f), 20, 0).length * 20, o = []; let s = 0; const g = Array.from({ length: n }, (_, i) => 1 - .28 * i / n), all = g.reduce((a, q) => a + q, 0) / .84
  g.forEach((q, i) => { const u = (s + q * .5) / all, d = len * q / all; s += q; for (const z of [-1, 1]) { const { p, t: v } = along(f, min(.97, u + (z > 0 ? .012 : 0))), l = w * min(1, .76 + u * 1.4) * (1 - u * .62); o.push([p, deg3(v) + z * (a0 + (a1 - a0) * u), l, d * fat, z * -18]) } })
  const e = along(f, .82), tip = LF(e.p[0], e.p[1], deg3(e.t), len * .2, max(40, w * .3), 0, .42)
  bold(() => { r(c, tip, 5); o.toReversed().forEach(([p, a, l, q, z], i) => r(i % 4 < 2 ? c2 : c, LF(p[0], p[1], a, l, q, z, .5), 5)) }, b); ink(O(Array.from({ length: 9 }, (_, i) => along(f, i * .108).p)), rib) }
// Ripples the wind has drawn into sand: broken lines that follow the edge `t` downhill, wider apart the nearer they are.
const windSA = (t, n, d, dx = 0, w = 4) => { const p = pp(t); for (let j = 1; j <= n; j++) { const h = d * j * (1 + j * .14), at1 = u => { const q = along(p, u).p; return [q[0] + dx * j, q[1] + h + 5 * sin(u * 17 + j * 1.9)] }; let u = rnd(-.02, .1); while (u < .94) { const e = min(1, u + rnd(.24, .44)); inks(w, [O(Array.from({ length: 7 }, (_, i) => at1(max(0, u + (e - u) * i / 6))))]); u = e + rnd(.04, .1) } } }
// A small maple leaf for the rim of a crown or the ground: outline and midrib, two side veins when there is room.
const mapleSA = (c, x, y, q, a, flat = 1, k = 2) => at('maple', x, y, [1, flat], 0, () => { bold(() => r(c, LOBED(0, 0, q, a), 5), k); const o = pol(0, 0, q * .42, a); ink(L([pol(0, 0, -q * .16, a), pol(0, 0, q * .5, a)]), 4); short(LOBED(0, 0, q, a), () => inks(4, [L([pol(0, 0, q * .42, a), pol(0, 0, q * (q < 90 ? .6 : 1), a)]), ...(q < 90 ? [] : [-47, 47].map(t => L([o, pol(...o, q * .5, a + t)])))]), 13) })
// The masses of a crown: [color, x, y, half width, half height]; an edge of pointed leaves, tufts of leaves within.
const massSA = (list, step = 46, h = 24) => list.forEach(([c, x, y, a, b]) => { r(c, PUFF(E(x, y, a, b), step, h, 1, .5), 6); fill(E(x, y, a * .8, b * .74), h * 3.4, 4, (u, v, i) => { const q = h * rnd(1.3, 1.7), g = (u - x) / a * -.3; return EDGE([[u - q, v + q * (.3 + g)], [u, v], [u + q, v + q * (.3 - g)]], q * .7, h * .62, 1, .3) }, h * 1.2) })
// Leaves that grow out of the edge of a mass, drawn before it: [color, angle on the ellipse, size].
const rimSA = (x, y, a, b, list) => list.forEach(([c, g, q]) => { const p = [x + (a - 4) * cos(g * PI / 180), y + (b - 4) * sin(g * PI / 180)]; mapleSA(c, p[0], p[1], q, g, 1, 0) })
// A cushion of lavender: a dome with a soft bristling edge, `q` its half width. edge: only the visible upper line of it.
const cushSA = (x, y, q, edge) => { const m0 = q < 20 ? 3 : q < 34 ? 4 : q < 54 ? 5 : 6, t = Array.from({ length: m0 + 1 }, (_, i) => { const g = (184 + 172 * i / m0) * PI / 180 , f = 1 + .05 * sin(i * 2.3 + x + y); return [x + q * f * cos(g), y + q * .86 * f * sin(g), -sin(g), cos(g)] }), e = [['M', t[0][0], t[0][1]], ...t.slice(1).flatMap((b, i) => { const p = t[i], m = [(p[0] + b[0]) / 2 - x, (p[1] + b[1]) / 2 - y], s = [x + m[0] * 1.26, y + m[1] * 1.28]; return [['C', p[0] + (p[0] - x) * .12, p[1] + (p[1] - y) * .16, s[0] - (b[0] - p[0]) * .2, s[1] - (b[1] - p[1]) * .2, ...s], ['C', s[0] + (b[0] - p[0]) * .2, s[1] + (b[1] - p[1]) * .2, b[0] + (b[0] - x) * .12, b[1] + (b[1] - y) * .16, b[0], b[1]]] })]
  return edge ? e : [...e, ['C', x + q * .6, y + q * .24, x - q * .6, y + q * .24, t[0][0], t[0][1]], ['Z']] }
// A head of lavender: whorls of plump buds up a stem, the lowest loose and small, the widest below the middle, one bud at the tip.
const budSA = (x, y, a, l, w) => PET(x, y, a, 0, l, w, .58)
const spikeSA = (x, y, k, a, foot, n, c = 'L', c2 = 'P') => { const b0 = pol(x, y, 70 * k, a + 90); ink(O([pol(x, y, 60 * k, a - 90), [x, y], b0, [foot + (b0[0] - foot) * .36, b0[1] + (1540 - b0[1]) * .5], [foot, 1560]]), 9)
  at('spike', x, y, k, a, () => { const S = [.66, .86, 1, 1, .96, .9, .84, .78, .72, .68], V = i => i ? -10 - i * 37 : 34, sz = i => S[min(9, round(i * 9 / n))]
    {
      for (let i = n - 1; i >= 0; i--) { const q = 66 * sz(i), v = V(i); solid(i % 2 ? c2 : c, 5, ...[-26, 26].map(g => budSA(g * .1, v, g - 90, q * 1.04, q * .48)), ...[-54, 54].map(g => budSA(g * .06, v, g - 90, q * .98, q * .52)), budSA(0, v + 7, -90, q * .84, q * .56), ...(i === n - 1 ? [budSA(0, v - 12, -90, 58, 36)] : [])); inks(4, [L([[0, v - q * .3], [0, v - q * .56]])]) } }
  }) }
// ---- landscapesB, second pass: a conifer's bough. The branch flares out of the trunk and arches down; twigs hang from it
// side by side, each fringed with needles that point to its tip. t: the branch from the trunk to its tip; l: length of the longest twig.
const twig_sB = (x, y, a, l, w, b, step = 31, h = 21) => { const p = SPINE(x, y, a, l, b, 9), u = walk(O(flank(p, w, -1, .4)), step, .1), v = walk(O(flank(p, w, 1, .4).reverse()), step, .1); return [['M', u[0][0], u[0][1]], ...hem(u, h, 2, .8), ['L', v[0][0], v[0][1]], ...hem(v, h, 2, -.8), ['Z']] }
const bough_sB = (cs, bark, t, w, l, n = 5) => { const f = pp(t), s = Math.sign(f.at(-1)[0] - f[0][0]), a = u => 90 - s * (10 + 44 * u), len = u => l * (.7 + .42 * sin(PI * (.12 + u * .8))) * (1 - .3 * u), at1 = u => along(f, u).p
  const row = (c, us, k) => { const L0 = us.map(u => [...at1(u), a(u) + rnd(-3, 3), len(u) * k * rnd(.96, 1.05), s * -12]); const M0 = L0.map(([x, y, g, q, b]) => SPINE(x, y, g, q * .62, b * .62, 9).at(-1)), I = L0.map(([x, y]) => [x, y]); solid(c, 5, ...L0.map(([x, y, g, q, b]) => twig_sB(x, y, g, q, l * .33, b)), P([...I, ...M0.toReversed()])); inks(4, L0.map(([x, y, g, q, b]) => O(SPINE(x, y, g, q * .8, b * .8, 9).slice(1)))) }
  const U = Array.from({ length: n }, (_, i) => (i + .75) / (n + .1)); row(cs[1], U.slice(0, -1).map((u, i) => (u + U[i + 1]) / 2), 1.16); row(cs[0], [...U.slice(0, -1), 1], .74)
  const q = w[0], [x, y] = f[0], d = along(f, .05).t, h = hypot(...d), e = [d[0] / h, d[1] / h], N = [-e[1] * s, e[0] * s], pt = (i, j) => [x + e[0] * i * q + N[0] * j * q, y + e[1] * i * q + N[1] * j * q]
  bold(() => solid(bark, 5, STEM(f, w), B([corner(pt(3, -.9)), pt(1.2, -1.15), pt(0, -1.9), corner(pt(-1, -3)), pt(-1.35, 0), corner(pt(-1, 3.4)), pt(0, 2.2), pt(1.2, 1.25), corner(pt(3, .9))])), 1)
  inks(4, [O([pt(-.3, -1.4), pt(.4, -.5), pt(3.4, -.2)]), O([pt(-.4, 1.9), pt(.5, .7), pt(2.6, .35)]), O([pt(-2, -2.7), pt(-2.5, 0), pt(-2, 3)])]) }
// ---- fourth set: for the pass over the areas
const cor = q => Object.assign([q[0], q[1]], { corner: true })
// A trumpet gentian: a tube that widens to its mouth, five broad pointed lobes around it, the throat inside; the calyx at (0, 0) sits on the stem.
const trumpetC = (x, y, k, a, tilt = .56, turn = 0) => at('trumpet', x, y, k, a, () => bold(() => {
  const m = [0, -262], tube = B('-20,8! -42,-110 -66,-262! 66,-262! 42,-110 20,8!'); r('U', tube, 6)
  const pt = (q, g) => [m[0] + q * cos(g * PI / 180), m[1] + q * tilt * sin(g * PI / 180)], G = Array.from({ length: 5 }, (_, i) => 90 + turn + i * 72).sort((u, v) => sin(u * PI / 180) - sin(v * PI / 180))
  G.forEach(g => { r('U', B([cor(pt(50, g - 40)), pt(112, g - 33), pt(140, g - 17), cor(pt(186, g)), pt(140, g + 17), pt(112, g + 33), cor(pt(50, g + 40))]), 6); inks(4, [L([pt(92, g), pt(142, g)])]) })
  r('S', E(m[0], m[1], 62, 62 * tilt), 6); r('Y', E(m[0], m[1] + 4, 24, 24 * max(.7, tilt)), 5)
  r('G', B([cor([0, 34]), [-34, 4], cor([-58, -76]), [-24, -40], cor([0, -74]), [24, -40], cor([58, -76]), [34, 4]]), 6)
}, 3))
// Its bud: closed and twisted to a point.
const budC = (x, y, k, a) => at('gentbud', x, y, k, a, () => bold(() => { const o = B([cor([-20, 6]), [-46, -80], [-52, -170], [-30, -250], cor([6, -316]), [36, -250], [52, -170], [46, -80], cor([20, 6])]); r('U', o, 6); inks(4, [O('8,-286 -14,-220 -22,-150 -18,-100'), O('20,-236 18,-170 14,-110')]); r('G', B([cor([0, 34]), [-34, 4], cor([-54, -80]), [-24, -40], cor([0, -78]), [24, -40], cor([54, -80]), [34, 4]]), 6) }, 3))
// Keeps the count of the ids (and of rnd) of something that is no longer drawn.
const gone = draw => within(Q(-9000, -9000, 2, 2), draw)
// All but what lies in one of the boxes [x, y, w, h].
const but = ([[x, y, w, h], ...more], draw) => within([...Q(-99, -99, 1700, y + 99), ...Q(-99, y + h, 1700, 1700), ...Q(-99, y, x + 99, h), ...Q(x + w, y, 1700, h)], more.length ? () => but(more, draw) : draw)
// Blades of grass that rise from below the page, given one by one: [x, height, bend, width, color].
const reeds = list => at('reeds', 0, 0, 1, 0, () => list.forEach(([x, H, b, W, c]) => { bold(() => r(c, BLADE(x, 1550, H, b, W), 5), 2); ink(O([[x + b * .05, 1550 - H * .26], [x + b * .17, 1550 - H * .48], [x + b * .38, 1550 - H * .7]]), 4) }))
// A redwood's bough as two areas: the branch, and one spray of fringed twigs that hang from it side by side.
const boughC = (c, bark, t, w, l, n) => { const f = pp(t), s = Math.sign(f.at(-1)[0] - f[0][0]), U = Array.from({ length: n }, (_, i) => (i + .35) / n), L0 = [...U.map(u => [...along(f, u).p, 90 - s * (6 + 40 * u), l * (.74 + .4 * sin(PI * (.1 + u * .8))) * (1 - .3 * u), s * -14]), [...f.at(-1), 90 - s * 62, l * .5, s * 8]]
  const mid = L0.map(([x, y, g, q, b]) => SPINE(x, y, g, q * .5, b * .5, 9).at(-1))
  bold(() => solid(c, 5, ...L0.map(([x, y, g, q, b]) => twig_sB(x, y, g, q, l * .42, b, 36, 20)), P([...L0.map(q => [q[0], q[1]]), ...mid.toReversed()])), 1); inks(4, L0.map(([x, y, g, q, b]) => O(SPINE(x, y, g, q * .78, b * .78, 9).slice(2))))
  bold(() => solid(bark, 5, STEM(f, w)), 1) }
export default [
scene('alpine', 'Alpine Meadow', () => {
  bg('K'); pen(4, () => swell('S', [[1060, 180, 60, 44], [1130, 140, 74, 60], [1220, 160, 70, 54], [1300, 184, 60, 40], [1110, 206, 90, 26], [1230, 208, 100, 28]], 4))
  mount(1360, 800, 900, 470, 'U', 'L', 0); mount(90, 800, 760, 430, 'U', 'L', 0, { lean: -.04 }); mount(560, 830, 1050, 730, 'L', 'U', 'S', { cap: .4 })
  r('G', HILL('-10,770 300,720 700,760 1100,730 1510,740', 34, 34, 2), 5)
  r('M', land0('-10,840 260,850 560,900 900,860 1510,830'), 5)
  tiers(1390, 1010, 560, { n: 6, k: .24, c: 'G', c2: 'M' }); tiers(90, 1010, 640, { n: 6, k: .24, c: 'G', c2: 'M' }); tiers(260, 960, 380, { n: 4, k: .27, c: 'M', c2: 'G' })
  // the chalet
  at('chalet', 860, 1040, 1, 0, () => {
    bold(() => {
      r('S', Q(-280, -170, 560, 170)); r('Y', P('-262,-170 -262,-420 0,-600 262,-420 262,-170'))
      r('R', P('-390,-330 0,-650 390,-330 368,-282 0,-586 -368,-282'))
    }, 4)
    within(P('-262,-190 -262,-420 0,-600 262,-420 262,-190'), () => inks(4, [[-46, -536, 46], [-90, -440, -20], [30, -440, 110], [-190, -462, -110], [120, -462, 190], [-60, -478, -130], [-262, -352, -236], [240, -352, 262], [-66, -330, -52], [54, -350, 72]].map(([u, y, v]) => L([[u, y], [v, y]]))))
    r('R', P('-390,-330 0,-650 390,-330 368,-282 0,-586 -368,-282')); inks(4, [-300, -220, -140, -60, 60, 140, 220, 300].map(x => L([[x, -636 + Math.abs(x) * .8205], [x * .992, -608 + Math.abs(x) * .823]])))
    fill(Q(-280, -166, 560, 166), 50, 4, (x, y, i) => O(i % 4 ? [[x - 18, y + 5], [x - 16, y - 8], [x + 2, y - 10], [x + 15, y - 8]] : [[x - 11, y + 6], [x + 5, y + 7], [x + 12, y - 4]]), 17)
    const win = (x, y, w, h) => { r('G', Q(x - w * 1.02, y, w * .52, h)); r('G', Q(x + w * .5, y, w * .52, h)); r('K', Q(x - w / 2, y, w, h)); inks(4, [L([[x, y + 8], [x, y + h * .42]]), L([[x, y + h * .58], [x, y + h]]), ...[.17].flatMap(k => [L([[x - w * .85, y + h * k], [x - w * .67, y + h * k]]), L([[x + w * .67, y + h * k], [x + w * .85, y + h * k]])])]) }
    r('K', Q(-36, -516, 72, 80)); ink(L('0,-516 0,-436'), 4); win(-150, -400, 80, 110); win(150, -400, 80, 110); r('B', Q(-40, -400, 80, 130))
    r('Y', Q(-306, -270, 612, 64)); at('boards', 0, 0, 1, 0, () => { for (let i = 0; i < 12; i++) r(i % 2 ? 'S' : 'Y', Q(-306 + i * 51, -270, 51, 64), 5) }); for (let i = 1; i < 12; i++) ink(B([cor([-306 + i * 51, -258]), [-298 + i * 51, -238], cor([-306 + i * 51, -214]), [-314 + i * 51, -238]]), 2, true); r('B', Q(-322, -296, 644, 34)); r('B', Q(-322, -208, 644, 38))
    for (const x of [-190, 0, 190]) { r('G', PUFF(E(x, -304, 82, 31), 26, 12), 5); at('geranium', 0, 0, 1, 0, () => [-56, 0, 56].forEach((d, i) => { r('R', PUFF(E(x + d, -300 - i % 2 * 28, 17, 17), 18, 6), 5) })) }
    r('B', ARCH(-52, -138, 104, 138, .6)); inks(4, [L('-22,-120 -22,-20'), L('22,-120 22,-20')]); dot(36, -64, 5); r('K', Q(-206, -126, 76, 66)); r('K', Q(130, -126, 76, 66)); inks(4, [L('-168,-126 -168,-100'), L('-168,-86 -168,-60'), L('168,-126 168,-100'), L('168,-86 168,-60')])
  })
  r('G', HILL('-10,1030 260,1010 560,1040 820,1046 1140,1040 1510,1000', 40, 10, 2), 6)
  r('S', B('808,1040! 912,1040! 900,1100 760,1160 700,1230 760,1330 900,1520! 420,1520! 420,1360 520,1210 760,1120 810,1080'), 6)
  fill(B('808,1040! 912,1040! 900,1100 760,1160 700,1230 760,1330 900,1520! 420,1520! 420,1360 520,1210 760,1120 810,1080'), 74, 4, (x, y) => O([[x - 9 - (y - 1000) * .02, y + 2], [x - 4, y - 5], [x + 6, y - 5], [x + 9 + (y - 1000) * .02, y + 1]]), 26)
  // a split-rail fence comes down along the path
  const rail = (x0, y0, x1, y1, w) => r('S', P([[x0, y0], [x1, y1], [x1, y1 + w], [x0, y0 + w]]), 5), post = (x, y, h, w) => { bold(() => r('B', P([[x - w, y], [x - w * .92, y - h], [x + w * .1, y - h - w * .5], [x + w * .9, y - h], [x + w, y]]), 5), 2); inks(4, [O([[x - w * .2, y - h * .8], [x - w * .3, y - h * .5], [x - w * .16, y - h * .2]])]) }
  bold(() => { rail(-20, 1096, 210, 1070, 40); rail(200, 1070, 420, 1056, 34); rail(410, 1054, 640, 1062, 30); rail(-20, 1176, 210, 1146, 42); rail(200, 1140, 420, 1122, 36); rail(410, 1118, 640, 1122, 30) }, 2)
  post(640, 1190, 160, 22); post(420, 1206, 184, 24); post(205, 1240, 210, 27)
  // flowers in front, all from one tussock on either side
  const blade = (c, x, h, b, w = 54) => r(c, BLADE(x, 1545, h, b, w), 6)
  const stem = t => at('stems', 0, 0, 1, 0, () => r('G', STEM(t, [15, 16, 17]), 6))
  const edel = (x, y, q, t, a = 0, tilt = .82, n = 9) => at('edel', x, y, 1, a, () => { bold(() => { petals('Y', 'Y', 0, 0, q, n, q * 3.9 / n * 1.15, tilt, t, .14) }, 3); bold(() => r('B', PUFF(E(0, 0, q * .27, q * .24), q * .16, q * .06, 0), 5), 2); [[-.08, -.05], [.09, -.04], [0, .09]].forEach(([u, v]) => dot(u * q, v * q, 5)) })
  const leafB = (c, c2, x, y, a, l, w, b) => big(c, c2, x, y, a, l, w, b, { veins: 0, k: 6, edge: 3 })
  // left: edelweiss, right: gentians
  blade('G', 20, 330, 60); blade('M', 300, 300, 120); blade('G', 420, 230, 120); blade('M', 520, 170, 90)
  stem('230,1290 246,1400 220,1540'); stem('430,1410 400,1460 330,1545'); stem('60,1420 90,1480 120,1545')
  leafB('G', 'M', 220, 1540, -30, 240, 74, 20); leafB('M', 'G', 190, 1540, -128, 240, 74, -16)
  edel(60, 1410, 140, 4, -10, .74, 7); edel(450, 1390, 140, 16, 12, .72, 7); edel(240, 1250, 186, 10, 0, .86, 9)
  blade('G', 60, 130, -40); blade('M', 380, 120, 50); blade('G', 150, 110, 30)
  blade('M', 1040, 200, -90); blade('G', 1130, 270, -110); blade('M', 1480, 330, 40); blade('G', 1390, 250, 70)
  stem('1290,1230 1300,1370 1290,1545'); stem('1108,1370 1150,1450 1230,1555'); stem('1424,1370 1410,1450 1360,1555')
  leafB('G', 'M', 1290, 1480, -152, 230, 76, 30); leafB('M', 'G', 1300, 1470, -34, 220, 76, -30); leafB('M', 'G', 1300, 1370, -150, 150, 70, 20); leafB('G', 'M', 1298, 1366, -28, 150, 70, -20)
  trumpetC(1112, 1370, .84, -20, .56, 10); budC(1428, 1350, .84, 12); trumpetC(1290, 1250, 1.02, 3, .54)
  blade('G', 1180, 130, -50); blade('M', 1330, 110, 40); blade('G', 1450, 130, 30)
}),
scene('waterfall', 'Hidden Waterfall', () => {
  bg('K'); pen(5, () => { r('Y', HILL('-20,230 300,190 620,230 900,200 1200,220 1520,190', 74, 60, 0), 5); ['500,240 570,206 640,236', '900,226 950,196 1030,222'].forEach(t => EDGE(t, 46, 24, 0)) })
  // firs that stand behind the rim: the cliff hides their feet
  pine('M', 330, 420, 320, .24, 5, 5, null); pine('G', 170, 420, 350, .27, 6, 5, null); pine('M', 40, 420, 300, .25, 5, 5, null); pine('G', 1444, 420, 292, .25, 5, 5, null)
  // back wall, with the bed of the brook cut into its edge
  const step2 = { step: 58, amp: 9 }
  crag('E', [[380, 330], [470, 300], [560, 290], [900, 290], [1010, 292], [1130, 320], [1190, 700], [1200, 1130], [400, 1130], [370, 700]], [['E', [[380, 330], [470, 300], [560, 290], [580, 420], [540, 560], [560, 720], [520, 1100], [360, 1100]]]], [], step2)
  // ---- the upper fall: one sheet from lip to ledge, parted into long strands
  const col = (c, L0, R0, w = 5) => r(c, B([corner(L0[0]), ...L0.slice(1, -1), corner(L0.at(-1)), corner(R0.at(-1)), ...R0.slice(1, -1).reverse(), corner(R0[0])]), w)
  // the brook comes out of the wood, fills the gap between the boulders and bends over the rim in one sweep: the same strands lie flat above and fall below
  const X = [[618, 600, 588, 580], [676, 664, 650, 640], [722, 716, 708, 700], [790, 790, 790, 792], [838, 844, 850, 856], [896, 908, 920, 926], [940, 958, 972, 984]], Y = [330, 440, 580, 760]
  const edge = X.map((q, i) => [[780 + (q[0] - 780) * .74, 250 + [4, 0, -3, 2, 4, 0, 2][i]], [780 + (q[0] - 780) * .84, 274], [780 + (q[0] - 780) * .95, 296], ...q.map((x, j) => [x, Y[j] + (j > 2 ? [10, -16, 0, 12, -8, 6, -6][i] : 0)])])
  X.slice(1).forEach((_, i) => col(['K', 'S', 'M', 'S', 'K', 'S'][i], edge[i], edge[i + 1]))
  inks(4, ['640,372 628,450 614,560', '652,470 644,560 636,650', '698,330 694,440 684,540', '690,600 684,660 680,700', '750,304 746,410 738,520', '768,400 768,500 766,620', '812,310 816,420 818,540', '826,600 828,660 830,690', '864,334 872,440 878,520', '886,480 894,580 898,660', '912,376 926,450 936,530', '950,520 956,600 962,680'].map(t => O(t)))
  inks(4, ['690,268 706,262 722,268', '800,272 820,265 842,271', '748,282 762,277 776,282', '880,276 892,271 904,276'].map(t => O(t)))
  // boulders on both sides hold the brook where it bends over
  crag('E', [[392, 336], [430, 268], [510, 222], [580, 226], [634, 262], [640, 330], [606, 420], [610, 520], [582, 620], [590, 790], [430, 790], [420, 600], [370, 450]], [['B', [[420, 290], [530, 266], [600, 284], [670, 290], [660, 180], [420, 180]]]], [[[530, 320], [516, 420], [530, 500]], [[500, 560], [510, 640], [494, 690]], [[560, 440], [552, 520]]], { b: 2, step: 50 })
  crag('E', [[920, 316], [920, 264], [972, 212], [1050, 206], [1110, 262], [1142, 334], [1150, 460], [1140, 600], [1120, 790], [966, 790], [962, 620], [950, 520], [954, 420]], [['B', [[890, 290], [980, 262], [1050, 276], [1150, 280], [1120, 180], [890, 180]]]], [[[1040, 320], [1050, 420], [1034, 500]], [[1050, 560], [1062, 640], [1050, 690]], [[1000, 420], [1006, 510]]], { b: 2, step: 50 })
  // the step of rock on which the upper fall lands
  at('step', 0, 0, 1, 0, () => crag('B', [[424, 740], [480, 712], [560, 704], [650, 684], [860, 688], [1000, 704], [1080, 712], [1140, 742], [1150, 800], [1120, 836], [1060, 822], [1000, 850], [900, 830], [700, 840], [560, 828], [520, 850], [450, 824], [410, 800]], [], [], { b: 2, step: 40, amp: 7 }))
  // ---- the ledge: boulders part the water, it slips between them and fans out below
  const chute = (c, L0, R0) => col(c, pp(L0), pp(R0))
  chute('K', '560,730 486,764 436,826 438,960 444,1130', '640,730 616,800 590,900 572,1000 566,1130'); chute('S', '640,730 616,800 590,900 572,1000 566,1130', '700,740 672,800 652,900 640,1000 636,1130')
  chute('M', '730,730 722,800 716,900 712,1000 710,1130', '792,730 792,800 794,900 796,1000 798,1130'); chute('S', '792,730 792,800 794,900 796,1000 798,1130', '856,730 864,800 872,900 878,1000 882,1130')
  chute('K', '856,730 864,800 872,900 878,1000 882,1130', '900,740 916,800 938,900 950,1000 956,1130'); chute('S', '900,740 916,800 938,900 950,1000 956,1130', '950,730 976,800 1002,900 1018,1000 1026,1130'); chute('K', '950,730 976,800 1002,900 1018,1000 1026,1130', '1004,730 1044,790 1086,900 1104,1000 1112,1130')
  inks(4, ['560,800 528,890 506,980', '590,840 560,930 548,1010', '640,830 622,910 610,990', '752,800 748,890 746,960', '770,900 768,970 768,1030', '826,810 832,890 836,970', '852,920 856,980 858,1040', '940,800 962,880 976,960', '986,880 1000,950 1006,1010', '1010,800 1046,890 1066,980'].map(t => O(t)))
  // rocks stand out of the fall; the water goes round them and closes again below
  const jut = (t, top, l) => crag('L', t, [['E', top]], l, { b: 2, step: 40, amp: 4, w: 5 })
  jut([[612, 800], [622, 734], [676, 704], [736, 716], [762, 770], [756, 850], [776, 940], [770, 1030], [784, 1110], [600, 1110], [612, 1010], [600, 920], [620, 860]], [[590, 790], [650, 766], [706, 780], [790, 762], [790, 660], [590, 660]], [[[706, 780], [694, 860], [712, 960], [700, 1060]], [[650, 800], [656, 880]], [[740, 860], [736, 930]], [[640, 950], [650, 1030]]])
  jut([[926, 1090], [936, 970], [972, 910], [1034, 900], [1070, 950], [1090, 1090]], [[910, 980], [980, 960], [1030, 972], [1100, 950], [1100, 870], [910, 870]], [[[1030, 972], [1022, 1040]]])
  // the water bursts on the step
  at('burst', 0, 0, 1, 0, () => swell('M', [[546, 742, 30, 22], [590, 728, 38, 30], [636, 744, 30, 22], [768, 730, 34, 30], [822, 716, 34, 30], [880, 732, 36, 30], [936, 720, 34, 28], [984, 736, 30, 24]], 5))
  // ---- walls of the gorge: folded faces with ledges, the nearer over the farther
  crag('E', [[-30, 270], [90, 250], [180, 280], [260, 270], [330, 310], [400, 320], [420, 400], [380, 470], [430, 540], [470, 560], [460, 660], [410, 740], [440, 830], [480, 870], [460, 980], [420, 1120], [-30, 1120]], [['L', [[330, 290], [310, 390], [270, 480], [320, 590], [290, 720], [330, 850], [300, 1130], [560, 1130], [560, 280]]], ['B', [[-30, 440], [120, 460], [260, 480], [380, 470], [440, 540], [300, 570], [130, 550], [-30, 520]]], ['B', [[-30, 760], [160, 740], [290, 730], [420, 740], [450, 830], [300, 850], [130, 830], [-30, 850]]]], [[[60, 320], [80, 420]], [[190, 320], [176, 430]], [[90, 560], [110, 650], [80, 740]], [[220, 570], [240, 650], [210, 730]], [[360, 590], [370, 660], [340, 730]], [[70, 860], [90, 960], [60, 1060]], [[210, 860], [190, 970], [220, 1060]], [[380, 870], [390, 960], [360, 1040]], [[380, 340], [370, 420]]], { b: 4, ...step2 })
  crag('E', [[1530, 250], [1400, 270], [1300, 250], [1210, 290], [1130, 310], [1110, 400], [1140, 490], [1100, 550], [1110, 650], [1140, 730], [1110, 800], [1130, 900], [1150, 1000], [1140, 1120], [1530, 1120]], [['L', [[1210, 270], [1230, 390], [1200, 500], [1240, 620], [1220, 760], [1260, 900], [1230, 1130], [1000, 1130], [1000, 240]]], ['B', [[1090, 550], [1200, 510], [1340, 530], [1530, 490], [1530, 580], [1350, 610], [1230, 600], [1080, 630]]], ['B', [[1100, 800], [1230, 780], [1370, 800], [1530, 770], [1530, 860], [1380, 890], [1250, 870], [1110, 890]]]], [[[1330, 290], [1310, 390], [1340, 490]], [[1440, 280], [1450, 380]], [[1160, 350], [1166, 440]], [[1290, 630], [1310, 710], [1280, 780]], [[1420, 620], [1400, 700], [1430, 760]], [[1170, 650], [1176, 730]], [[1330, 910], [1310, 1000], [1340, 1070]], [[1450, 900], [1440, 1000]], [[1190, 900], [1200, 1010]]], { b: 4, ...step2 })
  // ---- the pool
  r('U', B('-20,1100! 400,1090 760,1096 1140,1090 1520,1100! 1520,1520! -20,1520!'), 6)
  // mist boils up at the foot and thins out into lens-shaped foam; broken rings run out from it
  // each stream throws up mounds of foam of its own, the front ones over the back ones
  const foam = (c, x, y, s = 1) => swell(c, [[-62, 12, 40, 28], [-14, -10, 48, 42], [38, 4, 44, 34], [78, 18, 30, 22]].map(([u, v, a, b]) => [x + u * s, y + v * s, a * Math.abs(s), b * Math.abs(s)]), 5)
  foam('S', 766, 1098, 1.1); at('foam', 0, 0, 1, 0, () => { for (const q of [['M', 420, 1122, .96], ['M', 622, 1112, 1.12], ['M', 926, 1112, 1.14], ['M', 1118, 1122, .96], ['S', 516, 1158, 1.16], ['S', 1022, 1158, 1.18], ['M', 766, 1166, 1.42]]) foam(...q) })
  const ring = (y, a, b, parts) => inks(5, parts.map(([u, v]) => O(Array.from({ length: 7 }, (_, i) => { const t = u + (v - u) * i / 6; return [780 + a * t, y + b * (1 - t * t) ** .5 + (i % 2 ? 5 : -5)] }))))
  ring(1172, 470, 64, [[-.9, -.5], [-.36, .1], [.24, .7]]); ring(1190, 560, 106, [[-.8, -.3], [-.16, .34], [.46, .74]])
  for (const [x, y, a, h] of [[530, 1222, 74, 15], [1010, 1226, 86, 16], [760, 1262, 110, 17]]) r('M', LENS(x, y, a, h), 4)
  ripples(P('0,1290 1500,1290 1500,1500 0,1500'), 1300, 1480, 40, 100, 4, 12); gone(() => r('K', LENS(752, 1350, 176, 26), 4)); inks(5, ['596,1344 676,1330 752,1346 830,1332 908,1342', '660,1376 730,1364 800,1378 862,1368'].map(t => O(t)))
  // ---- growth on the ledges, each by its own measure
  const moss = (c, t, st = 34, h = 15) => r(c, PUFF(B(t), st, h, 0), 5)
  moss('G', '-40,424 60,412 160,430 236,464 214,494 150,486 110,530 50,500 -40,516'); inks(4, ['20,450 60,440 100,456', '130,460 166,450 196,470'].map(t => EDGE(t, 26, 12, 0)))
  for (const [c, x, y, g, l] of [['G', 326, 766, -166, 150], ['M', 366, 764, -12, 130], ['M', 336, 764, -124, 164], ['G', 358, 764, -56, 156]]) { bold(() => r(c, LF(x, y, g, l, 60, 0, .5), 5), 2); ink(L([pol(x, y, l * .3, g), pol(x, y, l * .76, g)]), 4) }
  at('sprout', 0, 0, 1, 0, () => { bold(() => r('M', LF(346, 768, -90, 178, 60, 0, .5), 5), 2); ink(L([[346, 700], [346, 630]]), 4) })
  moss('G', '280,764 306,744 346,738 386,744 410,764 380,778 330,776')
  moss('M', '1270,530 1350,510 1440,508 1540,490 1540,540 1480,546 1460,594 1420,562 1370,556 1336,610 1306,566'); inks(4, ['1320,532 1360,520 1400,534', '1430,524 1470,514 1510,520'].map(t => EDGE(t, 26, 12, 0)))
  // boulders and great leaves on the near bank
  crag('E', [[-30, 1230], [90, 1180], [210, 1190], [300, 1250], [360, 1340], [340, 1420], [400, 1540], [-30, 1540]], [['B', [[-30, 1290], [110, 1250], [230, 1290], [370, 1350], [380, 1130], [-30, 1130]]]], [[[110, 1250], [90, 1350]], [[230, 1290], [250, 1390], [220, 1480]]], { b: 4, step: 60 })
  crag('L', [[1090, 1540], [1120, 1420], [1200, 1330], [1310, 1290], [1420, 1220], [1530, 1210], [1530, 1540]], [['B', [[1100, 1440], [1220, 1400], [1330, 1370], [1440, 1300], [1540, 1290], [1540, 1100], [1100, 1100]]]], [[[1220, 1400], [1240, 1500]], [[1330, 1370], [1310, 1450]], [[1440, 1300], [1460, 1400]]], { b: 4, step: 60 })
  const F = (c, c2, x, y, a, l, w, b, v = 7) => big(c, c2, x, y, a, l, w, b, { veins: v, k: 6, edge: 4, fat: .44, gap: 16, end: .72 })
  F('M', 'G', -20, 1500, -78, 420, 150, 40, 7); F('G', 'M', 60, 1560, -34, 430, 150, 26, 7); F('G', 'M', -10, 1540, -56, 470, 150, 36, 8); F('M', 'G', 200, 1590, -22, 380, 130, 20, 6)
  gone(() => { fernSA('G', 'M', '1580,1390 1490,1220 1370,1110', 6, 150); fernSA('M', 'G', '1600,1470 1420,1300 1170,1240', 10, 170); fernSA('G', 'M', '1580,1640 1370,1500 1070,1460', 10, 164) }); at('nearleaf', 0, 0, 1, 0, () => { F('G', 'M', 1540, 1440, -118, 400, 150, -24); F('M', 'G', 1550, 1520, -146, 430, 150, -26); F('G', 'M', 1560, 1580, -170, 420, 140, -14, 6) })
  // a bough leans in from the right
  sprayW('1530,60 1380,90 1230,70 1080,120', [[.2, -140, 140, 66, -16, 'M'], [.36, 120, 160, 74, -20, 'M'], [.46, -120, 140, 66, 20, 'G'], [.6, 70, 150, 72, 22, 'G'], [.72, -150, 138, 74, -14, 'M'], [.84, 100, 140, 66, 20, 'M'], [1, 158, 150, 68, 10, 'G']], 11)
}),
scene('dunes', 'Desert Caravan', () => {
  bg('K'); r('Y', E(900, 380, 320), 5); r('S', E(900, 380, 236), 5); r('S', B('-20,210! 120,176 300,206 430,196 340,238 150,246 -20,236!'), 4); r('S', B('1160,130! 1290,96 1400,120 1520,104! 1520,150! 1390,170 1260,156'), 4)
  r('O', B('-20,560! 180,470 340,420! 470,500 700,560 900,500 1100,440 1290,366! 1380,440 1450,470 1520,470! 1520,800! -20,800!'), 4)
  within(B('-20,560! 180,470 340,420! 470,500 700,560 900,500 1100,440 1290,366! 1380,440 1450,470 1520,470! 1520,800! -20,800!'), () => { r('S', B('340,416! 330,480 380,540 360,600 400,680 380,800! 720,800! 730,700 760,640 700,590 712,540! 712,400!'), 4); r('S', B('1290,360! 1270,440 1330,510 1310,590 1360,680 1350,800! 1560,800! 1560,400!'), 4) })
  r('Y', B('-20,740! 260,680 560,700 800,690 1130,630! 1300,660 1520,690! 1520,1300! -20,1300!'), 5); r('O', B('1130,630! 1090,690 1140,760 1100,850 1150,960 1110,1080 1150,1300! 1520,1300! 1520,690! 1300,660'), 5); inks(4, ['330,716 400,722 500,730', '860,740 960,736 1050,716', '1240,700 1340,694 1440,712', '620,760 700,744 780,740', '30,810 120,784 210,780', '40,920 110,904 200,906', '30,1010 100,1000 160,1004', '20,1110 120,1098 240,1104', '800,1096 860,1082 910,1074', '690,980 760,966 830,970', '1230,800 1270,792 1310,796', '1430,810 1470,806 1500,810', '1420,900 1460,896 1500,900'].map(t => O(t)))
  // the ridge the caravan walks on, falling towards us on the left
  r('O', B('-20,1236! 250,1226 640,1206 900,1140 1120,1076 1300,1010 1520,980! 1520,1520! -20,1520!'), 7); windSA('880,1160 1120,1090 1300,1024 1530,992', 6, 40, 8)
  // ---- a camel walking to the left: one outline from the lip over neck, hump and rump, and under the belly back to the throat
  const camel = (x, y, k, f, legs, load, w = 6) => at('camel', x, y - 56 * k, [k * f, k], 0, () => {
    const pad = ([x, y], a = 1) => B([corner([x - 28 * a, y + 14]), [x - 28 * a, y + 3], [x - 18 * a, y - 8], [x, y - 14], [x + 14 * a, y - 8], corner([x + 18 * a, y + 14])])
    const long = t => pp(t).map(([u, v]) => [u, v < -180 ? v : -180 + (v + 180) * 1.337]), leg = (t, w) => [STEM(t, w), pad(t.at(-1))], [a, b, a2, b2] = legs.map(long), fw = [46, 27, 20, 12, 13], hw = [58, 42, 18, 12, 13]
    const body = B('-262,-534 -240,-480 -228,-410 -208,-352 -176,-322 -140,-330 -108,-348 -76,-390 -40,-448 2,-478 44,-450 78,-396 110,-352 150,-330 184,-296 196,-252 184,-206 150,-186 100,-184 40,-168 -40,-152 -100,-150 -150,-168 -196,-206 -236,-252 -268,-320 -284,-396 -294,-452! -322,-456 -366,-444 -392,-436 -410,-444 -414,-458! -430,-464 -440,-484 -434,-508 -414,-522 -380,-530 -350,-546 -326,-566 -298,-570 -274,-558')
    // far legs, far ear
    bold(() => solid('B', 0, ...leg(a2, [36, 25, 18, 11, 12].map(v => v * (k < .55 ? 1.5 : 1))), ...leg(b2, [50, 36, 17, 11, 12].map(v => v * (k < .55 ? 1.5 : 1)))), w)
    // tail behind the rump
    ink(O('184,-286 210,-240 208,-190'), w + 5); if (k > 1) at('tailtuft', 0, 0, 1, 0, () => r('B', PUFF(E(210, -160, 20, 32), 18, 7, 1), 5)); else ink(PUFF(E(208, -170, 9, 22), 14, 5, 1), 5, true)
    bold(() => r('S', J(body, B('-284,-552! -282,-582 -254,-608! -240,-582 -250,-536!'), B('-312,-560! -314,-584 -300,-604! -286,-584 -286,-552!'), ...leg(a, fw), ...leg(b, hw)), 0), w)
    // shoulder, thigh, belly folds, neck, knees, toes
    inks(5, [O('-150,-300 -166,-256 -154,-206'), O('84,-196 78,-240 104,-286 140,-300'), O('-198,-300 -214,-270 -206,-240')])
    inks(4, [a, b].flatMap(t => { const [u, v] = pp(t).at(-1), [p, q] = pp(t)[2]; return [L([[u - 14, v + 12], [u - 12, v + 1]]), O([[p - 12, q - 8], [p - 2, q + 2], [p + 10, q - 4]])] }))
    // face: heavy lid, long lashes, slit nostril, split lip, small round ear set back
    ink(O('-256,-592 -264,-574 -264,-556'), 5); inks(5, [O('-284,-552 -276,-546 -256,-540')])
    dot(-340, -514, 10, 11); ink(O('-364,-512 -352,-529 -330,-530 -312,-514'), 7); inks(4, [O('-424,-500 -416,-506 -408,-500'), O('-414,-458 -400,-467 -386,-468')])
    // halter
    inks(6, [O('-376,-530 -368,-490 -372,-444'), O('-370,-484 -330,-480 -290,-494'), O('-302,-568 -290,-520 -288,-500 -293,-456')]); ink(E(-370, -484, 6), 5)
    // a collar with tassels round the neck
    const band = B('-284,-366! -240,-346 -200,-352! -196,-326! -238,-318 -278,-338!'); if (k > 1) within(body, () => r('R', band, 5)); if (k > 1) ink([[-262, -330], [-238, -318], [-214, -322]].map(([u, v]) => PUFF(E(u, v + 14, 6, 11), 12, 3, 1)).flat(), 3, true)
    load()
  })
  // the saddle cloth lies over the hump and hangs down the flank; the girth holds it
  const cloth = (c, c2, c3, deco) => { const s = B('-92,-366! -66,-410 -36,-456 2,-484 42,-456 72,-408 96,-364! 110,-290 112,-230! 60,-216 8,-212 -44,-216 -98,-232! -100,-290'); bold(() => r(c, s, 5), 3)
    within(s, () => { r(c2, B('-120,-292! -40,-276 50,-276 130,-292! 130,-190! 50,-190 -40,-190 -120,-190!'), 5); deco?.() }); ink(s, 6)
    inks(6, Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = -92 + 200 * u, y = -230 + 18 * sin(u * PI); return L([[x, y], [x - 2, y + 18]]) })) }
  const A = ['-130,-262 -128,-180 -146,-102 -166,-52 -186,-14', '130,-262 104,-176 146,-104 150,-54 164,-14', '-96,-240 -84,-170 -70,-104 -56,-58 -30,-34', '116,-250 78,-176 92,-108 66,-62 36,-30']
  const C = ['-130,-262 -116,-180 -100,-102 -84,-54 -58,-14', '130,-262 92,-176 104,-104 78,-54 52,-14', '-100,-240 -130,-170 -150,-104 -170,-60 -186,-32', '116,-250 112,-176 148,-108 156,-60 172,-32']
  const D = ['-130,-262 -122,-180 -128,-102 -124,-54 -128,-14', '130,-262 100,-176 132,-104 124,-54 122,-14', '-96,-240 -92,-170 -90,-104 -80,-60 -76,-32', '116,-250 66,-176 82,-108 70,-60 60,-32']
  // a line from each saddle to the halter of the next
  const rolls = () => { cloth('U', 'Y'); bold(() => r('R', B('-104,-380! -30,-392 40,-392 112,-380! 128,-320 112,-256! 40,-242 -30,-242 -104,-256! -120,-320'), 5), 4); inks(8, [O('-36,-390 -44,-320 -36,-244'), O('46,-390 54,-320 46,-244')]) }
  camel(1330, 1046, .5, 1, D, rolls, 7)
  ink(O('1146,790 1130,850 1100,890 1030,900'), 6)
  camel(1010, 1160, .62, 1, C, () => { cloth('R', 'S')
    // two jars in a net, slung over the saddle
    bold(() => { for (const u of [-46, 54]) { r('O', B([corner([u - 20, -384]), [u - 15, -366], [u - 46, -326], [u - 36, -272], corner([u - 14, -250]), corner([u + 14, -250]), [u + 36, -272], [u + 46, -326], [u + 15, -366], corner([u + 20, -384])]), 5); r('S', RR(u - 28, -402, 56, 22, 9), 5) } }, 3); inks(5, [-46, 54].flatMap(u => [O([[u - 42, -318], [u, -304], [u + 42, -318]]), O([[u - 36, -282], [u, -268], [u + 36, -282]])])); ink(O('-46,-402 4,-430 54,-402'), 8) })
  ink(O('780,852 752,884 700,890'), 7)
  camel(530, 1250, 1.06, 1, A, () => { cloth('P', 'Y', 'U', () => { at('bands', 0, 0, 1, 0, () => { r('Y', B('-120,-520! 120,-520! 120,-420! 70,-424 0,-446 -66,-424 -120,-420!'), 5); r('U', B('-120,-420! -66,-424 0,-446 70,-424 120,-420! 120,-376! 80,-384 0,-406 -78,-384 -120,-376!'), 5) }); each(8, i => { const x = -84 + i * 26, y = -244 + 12 * sin((i + .5) / 8 * PI); ink(P([[x, y - 9], [x + 8, y], [x, y + 9], [x - 8, y]]), 2, true) }) })
    // a leather bag with a flap and two buckled straps
    const b = B('-46,-362! 54,-362! 60,-320 56,-278 4,-264 -48,-278 -52,-320'); bold(() => { r('B', b, 5); r('O', B('-54,-368! 62,-368! 60,-322 4,-304 -52,-322'), 5) }, 4); at('tabs', 0, 0, 1, 0, () => { for (const u of [4]) { r('S', B([cor([u - 17, -326]), cor([u + 17, -326]), cor([u + 17, -290]), [u, -274], cor([u - 17, -290])]), 5); dot(u, -296, 5) } })
  })
  // ---- the dune in front: a lit slope and a shaded one that meet in a sharp crest, both combed by the wind
  inks(4, ['30,1296 200,1276 400,1280', '470,1262 580,1250 690,1246'].map(t => O(t)))
  const lit = B('-20,1350! 260,1326 540,1290 800,1262! 756,1320 790,1380 740,1440 760,1520! -20,1520!'), dark = B('800,1262! 756,1320 790,1380 740,1440 760,1520! 1520,1520! 1520,1396! 1290,1400 1080,1370 900,1300')
  r('Y', lit, 6); r('O', dark, 6)
  within(lit, () => windSA('0,1350 260,1326 540,1290 830,1258', 5, 34, 0)); within(dark, () => windSA('780,1262 900,1300 1080,1370 1290,1400 1520,1396', 4, 34, -10)); ink(lit, 6); ink(dark, 6)
  // a whole rock lies on the slope, the sand blown up against its foot, a tussock in its lee
  tussock('G', 1108, 1452, 1.06, TUFT, 5)
  crag('B', [[1118, 1480], [1108, 1420], [1150, 1356], [1226, 1332], [1284, 1276], [1356, 1292], [1396, 1360], [1452, 1404], [1460, 1480]], [['S', [[1080, 1440], [1158, 1396], [1236, 1408], [1306, 1356], [1366, 1376], [1480, 1430], [1480, 1240], [1080, 1240]]]], [[[1158, 1396], [1172, 1490]], [[1236, 1408], [1250, 1490]], [[1306, 1356], [1326, 1430], [1310, 1490]], [[1366, 1376], [1392, 1450]], [[1284, 1276], [1290, 1320]], [[1226, 1332], [1240, 1366]]], { b: 4, step: 70, amp: 5 })
  r('O', B('1020,1500! 1120,1462 1220,1476 1330,1470 1440,1452 1520,1470! 1520,1530! 1020,1530!'), 5)
  gone(() => sward(-30, 240, 290, 9, ['G', 'Y', 'G'], { lean: .12 })); reeds([[96, 330, 40, 54, 'G'], [30, 280, -26, 52, 'S'], [152, 236, 86, 52, 'S'], [60, 210, 10, 50, 'G']])
}),
scene('vineyards', 'Rolling Vineyards', () => {
  bg('K')
  pen(4, () => { r('L', land0('-20,560 200,500 420,540 700,470 960,530 1240,480 1520,540', 800)); inks(4, ['120,560 200,536 290,556', '820,520 900,540 960,574', '1200,520 1290,520 1370,552'].map(t => O(t))) })
  // ---- the hill of the villa: rows fan out from its round top
  const hillB = land0('-20,760 200,690 460,640 700,622 940,640 1200,700 1520,730', 1010), rowB1 = (c, x0, y0, x1, y1, bow, w0, w1, n) => { const side = s => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = t ** 1.35, w = w0 + (w1 - w0) * u; return [x0 + (x1 - x0) * u + bow * 4 * u * (1 - u) + s * w, y0 + (y1 - y0) * u, s, 0] }), l = side(-1), q = side(1), lump = (p, s) => p.slice(1).map((b, i) => { const a = p[i], h = (b[1] - a[1]) * .5 * s; return ['C', a[0] + h, a[1] + (b[1] - a[1]) * .1, b[0] + h, b[1] - (b[1] - a[1]) * .1, b[0], b[1]] }), back = p => p.slice(0, -1).map((a, i) => { const b = p[i + 1], h = (b[1] - a[1]) * .5 * -1; return ['C', b[0] + h, b[1] - (b[1] - a[1]) * .1, a[0] + h, a[1] + (b[1] - a[1]) * .1, a[0], a[1]] }).reverse()
    r(c, [['M', l[0][0], l[0][1]], ['L', q[0][0], q[0][1]], ...lump(q, 1), ['L', l.at(-1)[0], l.at(-1)[1]], ...back(l), ['Z']], 5) }
  r('S', hillB, 5)
  within(hillB, () => { for (const [i, x0, y0, x1, bow] of [[0, 180, 700, -330, 30], [1, 290, 676, -70, 24], [2, 400, 655, 170, 18], [3, 510, 642, 400, 12], [2, 620, 650, 620, 4], [3, 730, 650, 830, -4], [4, 850, 640, 1040, -10], [5, 960, 652, 1270, -16], [6, 1070, 676, 1500, -22], [7, 1180, 704, 1740, -30]]) rowB1(i % 2 ? 'M' : 'G', x0, y0, x1, 1010, bow, 17, 58, 8) }); ink(hillB, 5)
  // the villa on its top, cypresses round it
  const cyp = (x, y, h, c = 'G') => { ink(L([[x, y], [x, y - 30]]), 12); r(c, PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .13, y - h * .26], [x + h * .03, y - 14], [x - h * .03, y - 14], [x - h * .13, y - h * .26], [x - h * .1, y - h * .6]]), h * .1, h * .035, 1), 5); inks(4, [[-.03, .36], [.03, .52], [-.02, .68]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) }
  at('cyptrunk', 0, 0, 1, 0, () => r('B', Q(908, 612, 36, 48), 5)); { const [x, y, h] = [926, 638, 236]; r('G', PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .14, y - h * .26], [x + h * .05, y - 12], [x - h * .05, y - 12], [x - h * .14, y - h * .26], [x - h * .1, y - h * .6]]), h * .1, h * .035, 1), 5); inks(4, [[-.03, .36], [.03, .52], [-.02, .68]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) } gone(() => cyp(900, 652, 196, 'M'))
  bold(() => { r('P', Q(566, 418, 84, 226), 5); r('O', P('548,424 608,372 668,424'), 5) }, 3); r('K', ARCH(588, 440, 40, 56), 5)
  home('villa', 600, 644, .82, { w: 120, h: 116, d: 170, p: 58, e: 10, o: 20, c: 'P', c2: 'P', roof: 'O', t: 18, contour: 4 }, ({ on }) => { r('B', ARCH(36, -76, 48, 76), 5); for (const u of [.14, .58]) r('K', P([on(u, 42), on(u + .26, 42), on(u + .26, 94), on(u, 94)]), 5) })
  inks(4, [.2, .42, .64, .86].map(u => L([[600 + 50 + 150 * u, 644 - 154 - 8 * u], [600 + 50 + 150 * u + 38, 644 - 100 - 8 * u]])))
  // ---- the second hill: rows run across the slope, leaves on wires, a stem under every vine
  const hillC = '-20,900 220,846 480,850 760,900 1040,950 1280,930 1520,880'; r('S', land0(hillC, 1250), 6)
  ;[[-6, 46, 30], [92, 52, 38], [196, 62, 48]].forEach(([d, h, st], j) => { const up = pp(hillC).map(([x, y], i) => [x, y + d + (i - 3) * j * 6]), low = up.map(([x, y]) => [x, y + h]), W = walk(O(up), st * 1.25, .2)
    walk(O(low), 120 + j * 30, .12)
    r(j % 2 ? 'M' : 'G', [['M', W[0][0], W[0][1]], ...hem(W, st * .42, 0), ['L', ...low.at(-1)], ...O(low.toReversed()).slice(1), ['Z']], 5)
    inks(4, W.slice(1, -1).filter((_, i) => i % 3 !== 1).map(([x, y], i) => { const q = st * .34, v = y + h * (i % 2 ? .4 : .62); return O([[x - q, v + q * .4], [x - q * .5, v - q * .4], [x, v + q * .2], [x + q * .5, v - q * .4], [x + q, v + q * .4]]) })) })
  // ---- the meadow before us, a cart track that leads down to the vines
  const front = '-20,1200 260,1168 560,1180 860,1212 1160,1214 1520,1166'; r('G', land0(front), 6)
  r('S', B('800,1203! 872,1213! 850,1280 900,1350 980,1430 1010,1540! 660,1540! 730,1440 770,1360 760,1280'), 5); inks(4, ['818,1262 808,1310 822,1360', '800,1400 776,1450 756,1500', '880,1390 916,1440 930,1500'].map(t => O(t)))
  gone(() => tufts(P('60,1220 700,1220 640,1500 60,1500'), 120, 28)); tufts(P('940,1260 1140,1260 1140,1500 1050,1500'), 110, 28)
  // ---- the old vine on its post frames the view: one arm runs along the wire over the whole page
  bold(() => r('O', P('1424,1540 1428,148 1540,140 1540,1540'), 5), 4); inks(4, ['1450,330 1446,440', '1474,420 1478,600', '1448,680 1452,820', '1476,880 1472,1040', '1450,1100 1446,1280', '1474,1330 1476,1420'].map(t => O(t)))
  // leaves and bunches hang on stalks that come out from behind the arm: they are drawn first, so that the arm runs through
  const lv = [['G', 92, 176, 256, -124, 1, 150, 278], ['M', 250, 184, 172, -40, .66, 214, 278], ['M', 490, 170, 212, -118, 1, 540, 266], ['G', 640, 178, 168, -52, .8, 596, 276], ['M', 1004, 180, 150, -140, .7, 1060, 284], ['M', 1330, 184, 246, -60, 1, 1380, 292], ['M', 96, 366, 224, 104, .92, 150, 278], ['G', 446, 346, 186, 80, 1, 404, 266], ['M', 790, 348, 128, 112, 1, 816, 278], ['G', 1140, 384, 200, 80, .94, 1100, 286]]
  lv.slice(0, -1).forEach(([, x, y, , , , u, v]) => ink(O([[u, v], [(u * .6 + x * .4) + (y < 274 ? -6 : 6), (v + y) / 2], [x, y]]), 10)); for (const [x, y0, x1, y] of [[300, 272, 312, 400], [1048, 274, 1050, 384]]) ink(O([[x, y0], [(x + x1) / 2 + 8, (y0 + y) / 2 - 6], [x1, y - 10]]), 12)
  ink(O('1150,292 1146,250 1136,206'), 10)
  const vineleaf = ([c, x, y, q, a, f]) => { at('leaf', x, y, [f, 1], 0, () => { const o = pol(0, 0, -q * .37, a); bold(() => lobed(c, ...o, q, a, 6, .4), 3) }); ink(L([[x, y], pol(x, y, q * .05, a)]), 10) }
  gone(() => at('behind', 0, 0, 1, 0, () => vineleaf(lv.at(-1))))
  bold(() => solid('B', 3, B('1166,1506! 1206,1462 1212,1370! 1302,1370! 1342,1450 1410,1502! 1344,1488 1290,1514 1234,1488'), STEM('1288,1470 1256,1350 1300,1190 1236,970 1280,760 1240,540 1262,380', [50, 50, 47, 43, 40, 36, 28]), LIMB('1258,470 1200,320 1040,268 760,284 460,262 180,280 -60,262', [28, 24, 19, 17, 14, 12, 9]), LIMB('1256,480 1310,340 1420,280 1560,268', [26, 21, 16, 12])), 8)
  inks(4, ['1262,1470 1230,1390 1276,1200 1218,990', '1304,1470 1280,1380 1318,1220 1290,1120', '1256,960 1300,770 1262,600', '1246,860 1262,760 1226,570', '1236,480 1190,350 1100,296', '1276,440 1330,340'].map(t => O(t))); inks(4, ['1000,266 880,280', '640,270 520,258', '340,266 240,276'].map(t => O(t)))
  // bunches hang from the arm; each has its own length and shoulders
  const bunch = (x, y0, x1, y, q, rows, lean = 0) => { const g = []; rows.forEach(([n, d], j) => each(n, i => g.push([(i - (n - 1) / 2) * 1.74 + d + lean * j * .3 + rnd(-.1, .1), j * 1.46 + rnd(-.1, .1), rnd(.96, 1.1)]))); g.reverse(); bold(() => g.forEach(([a, b, z], i) => r(['L', 'U', 'L', 'P'][(i * 5 + round(x)) % 4], E(x1 + a * q, y + b * q, q * z), 5)), 4); inks(4, g.filter((_, i) => i % 2).map(([a, b, z]) => ARC(x1 + a * q, y + b * q, q * z * .56, 200, 255))) }
  bunch(300, 272, 312, 400, 36, [[3, 0], [4, .1], [5, 0], [4, .2], [4, -.4], [3, .1], [3, -.5], [2, 0], [1, .2]])
  bunch(1010, 272, 1050, 384, 33, [[2, .1], [3, 0], [4, .2], [3, 0], [3, -.6], [2, .1], [1, 0]])
  // leaves on their stalks, every one grown from the arm, turned and tilted its own way: [color, where the blade begins, size, angle, tilt, where it grows]
  short(Q(0, 0, 1500, 1500), () => { at('topleaf', 0, 0, 1, 0, () => vineleaf(['G', 1136, 200, 208, -74, 1])); lv.slice(0, -1).forEach(vineleaf) })
  inks(6, [O('650,268 676,300 660,336 676,362 704,352 700,326 682,334')])
  tussock('M', 1440, 1492, .62, TUFT, 5); tussock('M', 1090, 1330, .5, TUFT, 5); tussock('M', 76, 1412, .52, TUFT, 5)
  // ---- the basket of the first picking stands whole and clear in the grass
  at('basket', 350, 1376, 1.04, 0, () => {
    const q = 35, s = B('-176,-84! 176,-84! 152,20 134,76! 0,94 -134,76! -152,20'); inks(5, [O('-230,84 -160,96 -120,104'), O('130,104 180,96 250,82')])
    bold(() => r('B', J(STEM('-172,-84 -150,-250 0,-318 150,-250 172,-84', [13, 13, 13, 13, 13])), 5), 4)
    bold(() => [[-120, -96], [-60, -110], [0, -116], [62, -108], [122, -96], [-90, -142], [-30, -160], [32, -158], [92, -142], [0, -200]].reverse().forEach(([a, b], i) => r(['U', 'L', 'P'][i % 3], E(a, b, q + i % 3), 5)), 4)
    bold(() => r('S', s), 7); within(s, () => { each(4, j => each(8, i => { const x = -248 + i * 62 + (j % 2) * 31, end = j === 2 ? (x < -124 || x > 100) : j === 0 && x > 100, x0 = j === 2 && x === -124 ? -200 : x, x1 = j % 2 === 0 && x === 62 ? 200 : x + 62, draw = () => r((i + j) % 2 ? 'S' : 'O', Q(x0, [-84, 8, 52, 98][j], x1 - x0, [92, 44, 46, 40][j]), 5); end ? gone(draw) : draw() })) }); ink(s, 6); bold(() => r('B', B('-190,-96! 0,-78 190,-96! 194,-68 186,-46! 0,-28 -186,-46! -194,-68'), 6), 4)
    bold(() => lobed('G', 130, -90, 120, 40, 5), 3)
  })
}),
scene('riceterraces', 'Rice Terraces', () => {
  bg('K'); r('O', E(1090, 190, 104), 5)
  pen(4, () => { crag('L', [[-20, 420], [120, 300], [250, 180], [330, 110], [430, 210], [520, 270], [610, 350], [760, 420], [760, 560], [-20, 560]], [['E', [[330, 90], [350, 220], [320, 320], [380, 460], [370, 600], [800, 600], [800, 200]]]], [[[200, 260], [220, 340], [190, 420]], [[460, 260], [470, 330], [520, 390]], [[90, 370], [110, 440]]], { step: 60 })
    // the right-hand ridge runs down behind the palm, the middle peak stands before it
    crag('L', [[1030, 500], [1110, 420], [1190, 372], [1270, 300], [1350, 260], [1440, 220], [1520, 150], [1520, 560], [1030, 560]], [['E', [[1350, 240], [1340, 360], [1390, 440], [1380, 580], [1540, 580], [1540, 140]]]], [[[1240, 330], [1230, 400]], [[1440, 240], [1450, 330]]], { step: 60 })
    crag('E', [[620, 480], [820, 330], [930, 240], [1010, 316], [1090, 400], [1180, 470], [1230, 560], [620, 560]], [['L', [[930, 220], [950, 330], [920, 420], [980, 580], [1300, 580], [1300, 480], [1050, 300]]]], [[[840, 350], [820, 430]], [[1020, 350], [1030, 420]]], { step: 60 }) })
  r('S', B('-20,520! 120,470 300,500 420,440 600,480 760,450 900,500 1080,440 1240,480 1400,430 1520,460! 1520,586! -20,640!'), 4); inks(4, ['60,520 160,496 260,522', '520,510 620,494 720,520', '1160,506 1260,490 1360,512'].map(t => O(t)))
  // the wooded hill behind the hut: from here every step runs down to us
  r('G', HILL('-20,610 200,560 420,540 640,520 900,500 1160,512 1520,560', 54, 34, 0, 900), 5); inks(4, ['60,640 130,616 200,640', '420,590 500,566 580,592', '1290,580 1370,560 1440,590'].map(t => EDGE(t, 40, 20, 0)))
  // the terraces: every step has a rim of its own and runs out where the hill turns; low and close together far away, wide and high in front
  gone(() => {
  const fold = x => sin((x - 440) / 1040 * 2 * PI - .5 * PI) * .72 + sin((x - 120) / 610 * 2 * PI) * .28
  const rim = (y, a, tilt = 0, s = 0) => Array.from({ length: 25 }, (_, i) => { const x = -40 + i * 66; return [x, y + a * fold(x + s) + tilt * (x - 750) / 750] })
  const steps = [[640, 22, -10, 0, 24, 'M'], [712, 34, 14, 40, 30, 'K'], [800, 48, -16, 20, 36, 'M'], [906, 60, 26, 100, 46, 'K'], [1036, 80, -26, 60, 56, 'M'], [1200, 84, 30, 150, 70, 'K'], [1390, 96, -40, 90, 84, 'M']]
  const shape = (up, low) => [...O(up), ...O(low.toReversed()).map((c, i) => i ? c : ['L', c[1], c[2]]), ['Z']]
  steps.forEach(([y, a, t, s, h, c], k) => { const top = rim(y, a, t, s), prev = k ? rim(...steps[k - 1].slice(0, 4)).map(([x, v]) => [x, v + steps[k - 1][4]]) : top.map(([x]) => [x, 586 - (x - 750) ** 2 / 60000]), foot = top.map(([x, v]) => [x, v + h]), w = 4.5 + k * .35
    r(c, shape(prev, top), w); r(k % 2 ? 'B' : 'O', shape(top, foot), w)
    // the bank under the rim: a roll of trodden earth, then stones and earth lines that run down
    const m = top.map(([x, v]) => [x, v + h * .3]); inks(4, [O(m)])
    inks(4, walk(O(m), 34 + k * 8, .3).slice(1, -1).map(([x, v], i) => O([[x, v + h * .16], [x + rnd(-5, 5), v + h * .3], [x + rnd(-6, 6), v + h * [.5, .4, .56][i % 3]]])))
    // seedlings in rows that follow the rim; the water between them mirrors the sky
    const z = 8 + k * 4.6, gap = i => top[i][1] - prev[i][1], row = u => prev.map(([x, v], i) => [x, v + gap(i) * u])
    const glints = k === 3 || k === 5 ? (k === 3 ? [9, 14, 20] : [8, 13, 20]).map(i => row(.64)[i]) : []
    for (const p of glints) r('S', LENS(p[0], p[1], 84 + k * 12, 18 + k * 2.4), 4)
    if (k) for (const u of k < 3 ? [.62] : k < 6 ? [.46, .82] : [.42]) walk(O(row(u)), z * (k < 3 ? 4 : 4.4), .22).slice(1, -1).forEach(([x, v]) => { const n = 3 + (rnd() > .5), H = z * rnd(.95, 1.25), lean = rnd(-.2, .3); const g = gap(min(24, max(0, round((x + 40) / 66)))); if (x > 0 && x < 1500 && g > z * (u === .46 ? 5.4 : 2.2) && glints.every(p => Math.abs(p[0] - x) > 100 + k * 13 || v < p[1] - 26 || v > p[1] + 26 + z * 1.4)) inks(k < 3 ? 4 : 5, Array.from({ length: n }, (_, i) => { const a = -.9 + 1.8 * i / (n - 1); return O([[x + a * z * .24, v], [x + (a * .55 + lean * .3) * z, v - H * .8], [x + (a * 1.15 + lean) * z, v - H * (1.5 - Math.abs(a) * .4)]]) })) })
  })
  })
  const line = t => { const p = walk(O(t), 14, 0); return x => { let i = 1; while (i < p.length - 1 && p[i][0] < x) i++; const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * min(1, max(0, (x - a[0]) / (b[0] - a[0] || 1))) } }
  const XS = Array.from({ length: 79 }, (_, i) => -40 + i * 20), feet = [], hill = x => 586 - (x - 750) ** 2 / 60000
  // [color, bank, rim, height of the bank, first and last x, the steps right behind it]
  const stepsB = [
    ['M', 'O', '-60,662 240,646 560,650 800,668 1060,680 1260,664 1560,642', 32, -40, 1520, []],
    ['K', 'B', '-60,738 200,724 420,738 640,768 860,776 1080,750 1300,728 1560,730', 34, -40, 1520, [0]],
    ['Y', 'O', '-60,850 180,842 420,866 640,882 840,862 960,810 1000,760', 40, -40, 990, [1]],
    ['M', 'B', '690,790 730,830 860,858 1040,850 1240,820 1560,830', 40, 700, 1520, [1]],
    ['K', 'O', '-60,1000 200,986 440,1010 700,1050 940,1046 1180,1000 1560,970', 52, -40, 1520, [2, 3]],
    ['Y', 'B', '-60,1190 200,1176 420,1200 620,1206 790,1170 880,1080', 66, -40, 870, [4]],
    ['K', 'O', '620,1090 680,1160 820,1206 1040,1196 1280,1150 1560,1140', 66, 630, 1520, [4]],
    ['M', 'B', '-60,1380 220,1366 480,1392 720,1410 1000,1400 1560,1360', 78, -40, 1520, [5, 6]]]
  stepsB.forEach(([c, bank, t, h, x0, x1, behind], k) => {
    const f = line(t), back = x => max(hill(x), ...behind.map(i => feet[i](x))), X = [x0, ...XS.filter(x => x > x0 + 6 && x < x1 - 6), x1], w = 4.5 + k * .3
    const taper = x => min(1, x0 > 0 ? ((x - x0) / 90) ** .5 : 1, x1 < 1500 ? ((x1 - x) / 90) ** .5 : 1), up = X.map(x => [x, back(x)]), top = X.map(x => [x, max(f(x), back(x))]), foot = top.map(([x, v]) => [x, v + h * taper(x)])
    feet.push(x => x < x0 || x > x1 ? 0 : max(f(x), back(x)) + h * taper(x))
    at('step', 0, 0, 1, 0, () => { r(bank, P([...top, ...foot.toReversed()]), w); r(c, P([...up, ...top.toReversed()]), w) })
    // the bank is stamped earth: short strokes run down it and end above its foot
    inks(4, walk(O(top.filter((_, i) => i % 4 === 0)), 58 + k * 9, .3).slice(1, -1).filter(([x]) => taper(x) === 1).map(([x, v], i) => L([[x + 2, v + h * .3], [x - 1, v + h * [.62, .72, .56][i % 3]]])))
    if (!k) return
    const z = 9 + k * 4, seed = (x, v) => { const n = 3 + (rnd() > .5), H = z * rnd(.95, 1.25), lean = rnd(-.2, .3); inks(k < 4 ? 4 : 5, Array.from({ length: n }, (_, i) => { const a = -.9 + 1.8 * i / (n - 1); return O([[x + a * z * .24, v], [x + (a * .55 + lean * .3) * z, v - H * .8], [x + (a * 1.15 + lean) * z, v - H * (1.5 - Math.abs(a) * .4)]]) })) }
    const shine = { 4: [[560, 24], [980, 24], [1330, 22]], 6: [[930, 26], [1390, 24]] }[k] || []
    at('glint', 0, 0, 1, 0, () => shine.forEach(([x, q]) => r('S', LENS(x, (back(x) + f(x)) / 2 + 2, 96, q), 4)))
    for (const [u, o] of k < 4 ? [[.66, 0]] : [[.44, 0], [.86, .5]]) for (let x = x0 + z * (2 + o * 4.6); x < x1; x += z * 4.6 * rnd(.9, 1.1)) { const b = back(x), v = b + (f(x) - b) * u; if (x > 0 && f(x) - b > z * (k < 4 ? 2.6 : 4.4) && f(x) - v > 10 && v - z * 1.7 > b && shine.every(p => Math.abs(p[0] - x) > 120)) seed(x, v) }
  })
  at('foreland', 0, 0, 1, 0, () => { const f = stepsB.length - 1; r('G', P([...XS.map(x => [x, feet[f](x)]), [1520, 1540], [-40, 1540]]), 6) })
  // hut and palm stand on the uppermost step
  palmTree(1190, 628, 400, 70, { l: 200, w: 13, k: 5, n: 7, a: [-172, -128, -84, -40, 8, 158] })
  at('hut', 20, -52, 1, 0, () => {
    bold(() => { r('S', P('776,540 1040,540 1040,672 776,672')); r('O', B('724,560! 806,470 860,380! 966,380! 1016,470 1096,560! 1010,580 910,588 810,580')) }, 4)
    r('B', Q(872, 588, 74, 84), 5); inks(4, [L('909,592 909,672')]); r('Y', Q(804, 602, 44, 38), 5); r('Y', Q(970, 602, 44, 38), 5)
    inks(4, ['868,384 830,470 770,552', '892,384 872,480 850,570', '914,384 914,480 916,574', '936,384 954,480 980,566', '958,384 996,470 1046,552'].map(t => O(t))); bold(() => r('B', RR(846, 362, 134, 30, 12), 5), 3) })
  for (const [x, y, k] of [[796, 624, .26], [1066, 626, .24], [1186, 634, .3]]) tussock('G', x, y, k, TUFT, 5)
  // the bank in front, with the hat laid over the basket of seedlings
  r('G', land0('420,1540 540,1450 740,1400 980,1376 1240,1346 1520,1280'), 6)
  at('basket', 1270, 1420, 1.1, 0, () => {
    for (const [x, y, h, d, c] of [[-120, -150, 150, -70, 'M'], [-92, -150, 220, -46, 'G'], [-60, -150, 170, -70, 'M'], [-40, -150, 260, -14, 'G'], [-6, -150, 200, -30, 'M'], [10, -150, 270, 34, 'G'], [44, -150, 190, 40, 'M'], [72, -150, 240, 64, 'G'], [104, -150, 170, 84, 'M']]) r(c, BLADE(x, y, h, d, 46), 6)
    const s = B('-150,-160! 150,-160! 140,-70 108,20! 0,38 -108,20! -140,-70'); bold(() => r('O', s), 5)
    within(s, () => { each(3, j => each(6, i => r((i + j) % 2 ? 'S' : 'O', Q(...(b => [b[i], [-130, -64, -16][j], b[i + 1] - b[i], [66, 48, 60][j]])([[-300, -93, -31, 31, 93, 300, 400], [-300, -62, 0, 62, 300, 400, 500], [-300, -80, -27, 27, 80, 300, 400]][j])), 5))) }); ink(s, 6); bold(() => r('B', B('-164,-168! 0,-150 164,-168! 168,-140 160,-124! 0,-106 -160,-124! -168,-140'), 6), 4); inks(4, [-120, -72, -24, 24, 72, 120].map(x => L([[x - 6, -148 + Math.abs(x) * -.05], [x + 5, -124 - Math.abs(x) * .06]])))
  })
  at('hat', 880, 1394, 1.04, -7, () => {
    const h = B('-196,4! -120,-66 -46,-128 0,-168! 46,-128 120,-66 196,4! 170,40 90,62 0,68 -90,62 -170,40'); bold(() => r('S', h), 6)
    within(h, () => { r('O', B('-220,-94! -90,-94! -46,-78 0,-72 46,-78 90,-94! 220,-94! 220,-42! 150,-42! 74,-18 0,-10 -74,-18 -150,-42! -220,-42!'), 5); at('brim', 0, 0, 1, 0, () => r('O', B('-220,-8! -196,-6! -100,20 0,28 100,20 196,-6! 220,-8! 220,90! -220,90!'), 5)); inks(4, [[-84, 0], [-40, 1], [0, 0], [40, 1], [84, 0]].flatMap(([x, y]) => [L([[x * .62, -62 - y * 3], [x * .84, -34]]), L([[x * 1.1, -4 + y * 6 - Math.abs(x) * .1], [x * 1.3, 14 - Math.abs(x) * .16]])]).concat([L([[-16, -122], [-24, -94]]), L([[16, -122], [24, -94]])])) }); ink(h, 6)
  })
  // grass on the bank, before and behind the things that stand in it
  meadow('G', '400,1570 560,1530 760,1525 1000,1520 1240,1520 1520,1500', 32, 92, { inner: 0 })
  // the banana plant frames the view: out of the sheaths rise the stalks, and every stalk runs on as the midrib of its leaf
  const leaf = (x, y, a, l, w, b, c, c2, v = 8) => big(c, c2, x, y, a, l, w, b, { veins: v, k: 6, edge: 4, fat: .42 })
  const stalk = (t, w) => bold(() => r('M', STEM(t, w), 5), 3)
  stalk('60,1180 70,1040 104,900 116,850', [26, 21, 15, 11]); leaf(113, 862, -76, 640, 200, 34, 'M', 'G', 9)
  stalk('40,1180 20,1060 -40,960', [26, 21, 14]); leaf(-34, 968, -122, 500, 180, -20, 'G', 'M', 6)
  stalk('84,1180 130,1060 200,990 262,956', [26, 21, 15, 11]); leaf(250, 962, -26, 460, 180, 72, 'G', 'M', 7)
  stalk('96,1230 160,1160 232,1140 290,1146', [26, 20, 14, 10]); leaf(278, 1144, 12, 340, 150, 58, 'M', 'G', 6)
  bold(() => r('G', B('-40,1540! -34,1330 -20,1200 10,1130! 60,1110 116,1140! 136,1240 150,1400 170,1540!'), 6), 4)
  ink(O('116,1140 66,1220 54,1340 66,1540'), 6); inks(4, [O('-6,1240 6,1370 -4,1490'), O('26,1190 26,1300 34,1440'), O('106,1260 114,1400 118,1500')])
}),
scene('birches', 'Birch Grove', () => {
  bg('Y'); pen(4, () => { r('O', HILL('-10,700 180,640 420,720 700,760 960,720 1220,650 1510,710', 90, 70, 0)); inks(4, ['120,780 200,740 290,770', '560,810 640,780 720,812', '1010,800 1090,766 1170,790', '1330,770 1410,736 1480,760'].map(t => EDGE(t, 50, 26, 0)));  })
  each(6, i => { const x = [130, 470, 610, 900, 1010, 1330][i], w = [16, 20, 13, 14, 19, 17][i]; r('S', STEM([[x + 6, 960], [x, 600], [x + rnd(-14, 14), -20]], [w * 1.2, w, w * .8]), 4); inks(4, Array.from({ length: 9 }, (_, j) => O([[x - w * (j % 2 ? .9 : -.2), 60 + j * 100 + i * 9], [x + (j % 2 ? -.2 : .5) * w, 66 + j * 100 + i * 9]]))) })
  r('G', HILL('-10,930 400,880 760,840 1100,870 1510,940', 30, 24, 2), 5); tufts(P('0,980 1500,980 1500,1500 0,1500'), 170, 26)
  // the brook comes from the back and widens towards us
  const brook = B('716,820! 786,820! 816,880 806,945 850,1010 790,1080 900,1200 1080,1320 1130,1520! 380,1520! 440,1330 600,1200 640,1090 696,1010 690,945 684,880'); r('K', brook, 6); ripples(brook, 960, 1500, 24, 80, 4, 16)
  // the footbridge: far rail, deck, near rail
  const deck = x => 1090 - 120 * (1 - ((x - 750) / 330) ** 2), rail = (c, dx, dy, h, n, w) => { const f = x => deck(x) + dy, P0 = Array.from({ length: 9 }, (_, i) => 440 + i * 77.5); each(n, i => { const x = 450 + i * 600 / (n - 1); r(c, P([[x + dx - 18, f(x) + 6], [x + dx - 18, f(x) - h], [x + dx, f(x) - h - 16], [x + dx + 18, f(x) - h], [x + dx + 18, f(x) + 6]]), w) }); for (const k of dy < 0 ? [.86] : [.9, .44]) r(c, B([...P0.map((x, i) => { const p = [x + dx, f(x) - h * k - 16]; if (!i || i === 8) p.corner = true; return p }), ...P0.toReversed().map((x, i) => { const p = [x + dx, f(x) - h * k + 16]; if (!i || i === 8) p.corner = true; return p })]), w) }
  // the banks receive the bridge: a stone footing on either side
  crag('E', [[330, 1140], [350, 1060], [430, 1030], [520, 1040], [560, 1100], [560, 1180], [340, 1190]], [['S', [[320, 1080], [430, 1070], [570, 1090], [570, 1000], [320, 1000]]]], [[[-2570, 1070], [-2560, 1150]]], { b: 2, step: 50 }); crag('E', [[940, 1180], [950, 1090], [1010, 1030], [1110, 1030], [1190, 1070], [1200, 1190]], [['S', [[930, 1090], [1050, 1070], [1210, 1090], [1210, 1000], [930, 1000]]]], [[[-2050, 1070], [-2040, 1160]]], { b: 2, step: 50 })
  rail('B', 24, -50, 118, 3, 5)
  bold(() => { const X = Array.from({ length: 13 }, (_, i) => 420 + i * 55); X.slice(0, -1).forEach((x, i) => { const z = X[i + 1] + (i === 4 || i === 7 ? 40 : 0); r(i % 2 ? 'S' : 'O', P([[x + 24, deck(x) - 50], [z + (i === 11 ? 0 : 24), deck(z) - 50], [z, deck(z)], [x, deck(x)]]), 5) }); r('B', B([...X.map((x, i) => { const p = [x, deck(x)]; if (!i || i === 12) p.corner = true; return p }), ...X.toReversed().map((x, i) => { const p = [x, deck(x) + 34]; if (!i || i === 12) p.corner = true; return p })]), 6) }, 4)
  bold(() => rail('B', 0, 4, 160, 5, 6), 4)
  const stone = (x, y, w, h, c) => { r(c, B([[x - w / 2, y], [x - w * .4, y - h * .7], [x, y - h], [x + w * .38, y - h * .7], [x + w / 2, y], [x, y + h * .2]]), 6); ink(O([[x - w * .24, y - h * .5], [x, y - h * .7], [x + w * .2, y - h * .56]]), 4) }
  stone(420, 1230, 150, 84, 'S'); stone(540, 1230, 100, 56, 'E'); stone(1080, 1250, 150, 84, 'S'); stone(980, 1220, 90, 50, 'E');  stone(700, 1330, 110, 56, 'E'); stone(860, 1440, 130, 66, 'S'); stone(950, 1360, 120, 62, 'E')
  // the great trunks: bark marks, dark scars of old branches, peeling curls
  const birch = (x, w, y, lean, seed) => at('birch', x, y, 1, 0, () => {
    const t = [[0, 20], [lean * .2, -y * .3], [lean * .6, -y * .7], [lean, -y - 40]], s = J(B([[-w * 1.7, 30], [-w * 1.25, -30], [-w * 1.08, -120], [-w, -240], [w, -240], [w * 1.08, -120], [w * 1.2, -30], [w * 1.7, 30], [0, 40]]), STEM(t, [w * 1.12, w, w * .9, w * .84]))
    bold(() => r('S', s, 0), 7)
    const o = []; for (let u = .06; u < .98; u += rnd(.035, .06)) { const { p, t: d } = along(t, u), q = w * .92, side = rnd() < .5 ? -1 : 1, a = side * q, b = a - side * q * rnd(.5, 1.25), n = [-d[1], d[0]]; o.push([['M', p[0] + n[0] * a, p[1] + n[1] * a], ['C', p[0] + n[0] * (a + (b - a) * .4), p[1] + n[1] * (a + (b - a) * .4) + 7, p[0] + n[0] * (a + (b - a) * .7), p[1] + 7, p[0] + n[0] * b, p[1] + n[1] * b]]) } inks(5, o)
    inks(5, seed.flatMap(u => { const { p } = along(t, u); return [O([[p[0] - w * .5, p[1] + 14], [p[0] - w * .1, p[1] - 14], [p[0] + w * .46, p[1] + 12]]), O([[p[0] - w * .24, p[1] + 14], [p[0], p[1] + 2], [p[0] + w * .22, p[1] + 14]])] }))
  })
  birch(205, 70, 1330, -40, [.22, .5, .8]); birch(1270, 82, 1390, 40, [.16, .42, .7])
  // leafy boughs
  const lf = (x, y, a, l, c) => { r(c, B([[x, y], ...[[.3, -.36], [.62, -.34], [1, 0], [.62, .34], [.3, .36]].map(([u, v]) => { const q = pol(x, y, u * l, a), z = [q[0] - sin(a * PI / 180) * v * l, q[1] + cos(a * PI / 180) * v * l]; if (u === 1) z.corner = true; return z })].map((q, i) => i ? q : Object.assign(q, { corner: true }))), 5); ink(L([pol(x, y, l * .15, a), pol(x, y, l * .7, a)]), 4); inks(4, [.34, .56].flatMap(u => { const p = pol(x, y, u * l, a); return [L([p, pol(...p, l * .17, a + 48)]), L([p, pol(...p, l * .17, a - 48)])] })) }
  const bough = (t, n, l) => { ink(O(t), 8); each(n, i => { const { p, t: d } = along(pp(t), (i + .8) / n), a = Math.atan2(d[1], d[0]) * 180 / PI; lf(p[0], p[1], i === n - 1 ? a : a + (i % 2 ? 62 : -58), l * rnd(.9, 1.1), i % 3 ? 'O' : 'R') }) }
  bough('200,40 300,120 420,124 560,190', 6, 128); bough('1290,60 1190,126 1080,124 940,196', 6, 128); bough('1340,350 1420,310 1530,330', 3, 116); bough('620,-20 700,70 790,110', 3, 112)
  // ferns, toadstools and fallen leaves at the roots
  frond('M', '40,1540 90,1370 40,1210', 10, 84); frond('G', '110,1550 230,1400 390,1350', 11, 92); frond('M', '70,1560 260,1480 460,1500', 10, 84)
  frond('M', '1460,1540 1410,1390 1470,1240', 10, 84); frond('G', '1420,1560 1290,1420 1120,1380', 11, 92); frond('M', '1440,1570 1260,1490 1080,1520', 10, 84)
  const cap = (x, y, q, a) => at('cap', x, y, q, a, () => bold(() => { r('S', B('-28,0! -22,-40 -24,-84! 24,-84! 22,-40 30,0! 0,8')); r('R', B('-74,-76! -60,-128 0,-156 60,-128 74,-76! 0,-60')); at('spots', 0, 0, 1, 0, () => [[-38, -97], [2, -126], [40, -95]].forEach(([u, v]) => r('S', E(u, v, 18, 17), 5))) }, 3))
  at('knoll', 0, 0, 1, 0, () => { r('G', PUFF(B('360,1560! 390,1480 470,1432 580,1420 690,1440 770,1490 800,1560!'), 44, 14, 0), 6); inks(4, ['430,1500 470,1480 510,1500', '690,1500 720,1484 750,1504'].map(t => EDGE(t, 24, 10, 0))) })
  cap(530, 1484, 1.08, -6); cap(676, 1504, .96, 8);  lf(700, 1250, 20, 110, 'Y')
}),
scene('autumnroad', 'Autumn Road', () => {
  bg('K'); pen(4, () => swell('S', [[380, 170, 56, 40], [450, 136, 70, 58], [530, 156, 62, 48], [420, 196, 90, 26], [550, 194, 80, 26]], 4))
  pen(4, () => { r('L', land0('-10,560 200,500 460,590 700,520 960,600 1200,540 1510,600')); r('M', land0('-10,680 300,640 600,650 860,600 1100,640 1510,620')) })
  r('Y', HILL('-10,740 260,716 560,730 760,716! 1000,722 1240,706 1510,730', 56, 40, 0), 5); ['80,744 140,720 210,746', '520,740 590,716 650,742', '1000,736 1070,710 1130,738'].forEach(t => EDGE(t, 36, 18, 0))
  r('G', land0('-10,846 300,820 620,790 860,772 1100,790 1510,830'), 5)
  // a maple behind the house, only its crown to be seen
  massSA([['R', 30, 560, 110, 90], ['Y', 130, 480, 130, 100], ['O', 236, 570, 110, 90], ['O', 60, 660, 130, 80], ['Y', 180, 660, 120, 70]])
  // ---- the road: over the brow of the hill, down in two bends and under our feet
  const LE = pp('800,776 836,800 822,836 700,890 540,960 480,1040 510,1130 540,1230 500,1370 400,1540'), RI = pp('876,772 936,806 924,860 810,920 690,990 676,1050 760,1140 870,1250 980,1390 1060,1540')
  gone(() => bold(() => r('S', B('166,900! 250,900! 270,950 340,980 440,986 560,970! 560,1056! 440,1066 320,1056 220,1016 172,960'), 5), 1)); 
  // the path from the house runs into the road without an edge between them: both are one area
  solid('S', 4.5, B([corner(LE[0]), ...LE.slice(1, -1), corner(LE.at(-1)), corner(RI.at(-1)), ...RI.slice(1, -1).reverse(), corner(RI[0])]), B('166,900! 250,900! 270,950 340,976 430,972 510,960 580,946 650,926! 640,1010! 536,1170! 506,1106 440,1072 320,1056 220,1016 172,960')); inks(4, [O('226,950 256,984 306,1006')])
  const at3 = (u, k) => { const a = along(LE, u).p, b = along(RI, u).p; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }, lane = (k, a, b) => O(Array.from({ length: 7 }, (_, i) => at3(a + (b - a) * i / 6, k)))
  inks(5, [lane(.3, .36, .56), lane(.3, .62, .78), lane(.7, .3, .46), lane(.7, .5, .6)]); inks(4, [lane(.4, .44, .52), lane(.44, .67, .73), lane(.58, .5, .57), lane(.4, .14, .26), lane(.64, .1, .22)])
  // the farmhouse on its lawn, the doorstep leads on to the path, the path to the road
  bold(() => { r('R', P('390,620 390,470 450,462 450,620'), 5); r('S', P('378,474 378,440 462,430 462,464'), 5) }, 3); inks(4, [L('404,502 426,499'), L('418,528 438,525'), L('403,552 422,549')])
  home('farm', 90, 918, 1, { w: 236, h: 170, d: 280, p: 136, e: 26, o: 30, c: 'M', c2: 'M', roof: 'R', t: 36, lw: 5, contour: 4 }, ({ on }) => {
    inks(4, [-150, -118, -86, -54, -22].map(y => L([[8, y], [y > -110 ? 74 : 40, y]])).concat([-118, -86, -54, -22].map(y => L([[166, y], [228, y]]))))
    r('Y', Q(88, -216, 60, 52), 5); ink(L('118,-202 118,-164'), 4)
    bold(() => r('B', Q(82, -112, 72, 112), 5), 2); ink(L('118,-92 118,-20'), 4); dot(138, -56, 5)
    for (const u of [.16, .6]) { r('Y', P([on(u, 58), on(u + .22, 58), on(u + .22, 112), on(u, 112)]), 5); ink(L([on(u + .11, 74), on(u + .11, 112)]), 4) }
  })
  inks(4, [.2, .36, .52, .68, .84].map(u => L([[214 + 300 * u, 620 - 26 * u], [214 + 300 * u + 100, 730 - 26 * u]])))
  // bushes at the wall
  swell('O', [[390, 926, 40, 30], [446, 912, 46, 36], [502, 908, 42, 32], [552, 904, 32, 24]], 5); swell('O', [[70, 916, 40, 34], [24, 912, 44, 46]], 5)
  but([[1200, 1240, 80, 80], [120, 1100, 90, 70], [970, 1230, 50, 45], [1070, 1080, 70, 70], [905, 1145, 50, 50]], () => { tufts(P('560,1100 1500,1000 1500,1300 1160,1500 900,1200 740,1090'), 100, 26); tufts(P('0,1000 200,1050 380,1090 330,1150 0,1300'), 90, 24) }); tufts(P('960,810 1500,860 1500,960 900,960'), 90, 20)
  // trees: limbs, roots spread in the grass, crowns of leaves
  const trunk = (parts, marks, w = 4) => { bold(() => solid('B', 3, ...parts), w); inks(4, marks.map(t => O(t))) }
  massSA([['O', 1000, 420, 130, 80]])
  trunk([STEM('1014,970 1008,850 1020,740 1010,620', [31, 25, 22, 18]), STEM('1018,750 1070,670 1120,600', [16, 12, 8]), STEM('1014,710 950,640 910,570', [15, 12, 8]), B('950,996! 978,964 988,914 1038,914 1050,962 1086,990! 1050,986 1020,1002 986,988')], ['1004,960 1000,870 1010,790', '1026,950 1020,860 1030,780'])
  massSA([['R', 890, 520, 110, 80], ['Y', 1110, 510, 116, 84], ['O', 940, 610, 90, 56], ['R', 1090, 610, 96, 56], ['Y', 1010, 520, 100, 70]])
  // the great maple on the right, its boughs over the road
  massSA([['Y', 1330, 20, 210, 130], ['R', 1080, 120, 170, 120], ['O', 1500, 160, 170, 160]], 56, 28)
  trunk([STEM('1370,1420 1350,1200 1380,960 1350,720 1370,470', [92, 72, 62, 56, 40]), STEM('1362,800 1260,660 1160,540 1080,410', [42, 33, 24, 10]), STEM('1366,700 1460,570 1540,490', [36, 28, 20]), STEM('1360,560 1290,440 1230,330', [28, 20, 12]), B('1130,1464! 1230,1390 1270,1270 1450,1270 1490,1390 1580,1450! 1500,1452 1440,1424 1390,1480! 1330,1430 1240,1444')], ['1310,1380 1296,1240 1316,1100', '1360,1400 1346,1250 1366,1110 1356,1000', '1410,1350 1406,1220 1416,1100', '1322,866 1332,820 1324,776', '1392,940 1380,820 1400,720', '1300,740 1230,640 1170,560', '1370,740 1400,650', '1260,1400 1200,1430', '1450,1380 1480,1420'], 6)
  ink(O('1352,896 1376,922 1372,964 1346,976 1328,950 1336,922 1354,924 1358,946 1346,952'), 5)
  // single leaves grow out at the rim of the masses in front, one is on its way down
  gone(() => rimSA(1000, 280, 130, 96, [['R', 196, 112], ['Y', 134, 106]])); massSA([['O', 1000, 280, 130, 96], ['Y', 1470, 390, 150, 120]], 56, 28)
  massSA([['R', 1250, 170, 180, 130]], 56, 28); gone(() => rimSA(1110, 350, 120, 80, [['O', 96, 112]])); massSA([['Y', 1110, 350, 120, 80]], 56, 28)
  gone(() => rimSA(1310, 340, 160, 110, [['Y', 116, 116], ['R', 58, 116]])); massSA([['O', 1310, 340, 160, 110]], 56, 28)
  mapleSA('R', 640, 330, 112, 70)
  // a rail fence down to the road's edge, posts set in the grass, rails let into them
  const posts = [[405, 1172, 138, 19], [290, 1268, 196, 25], [130, 1410, 270, 31], [-90, 1620, 340, 32]], rail = (a, b, h) => { const [x, y, H, w] = posts[a], [u, v, G, z] = posts[b]; return P([[x, y - H * h], [u, v - G * h], [u, v - G * (h - .21)], [x, y - H * (h - .21)]]) }
  for (let i = 2; i >= 0; i--) bold(() => { r('Y', rail(i, i + 1, .82), 5); r('Y', rail(i, i + 1, .46), 5) }, 2)
  posts.slice(0, 3).forEach(([x, y, H, w]) => { bold(() => r('B', B([corner([x - w, y]), corner([x - w * .9, y - H * .94]), [x - w * .2, y - H * 1.02], corner([x + w * .9, y - H * .96]), corner([x + w, y])]), 5), 3); inks(4, [O([[x - w * .3, y - H * .84], [x - w * .1, y - H * .6], [x - w * .3, y - H * .4]]), O([[x + w * .4, y - H * .5], [x + w * .3, y - H * .3], [x + w * .4, y - H * .16]])]) })
  // pumpkins at the foot of the fence, each of its own build
  const pumpkin = (x, y, q, t, a = 0, f = 1, n = 5) => at('pumpkin', x, y, q, a, () => { bold(() => { for (const [u, w, h, c] of n === 5 ? [[-66, 40, 62, 'O'], [66, 40, 62, 'R'], [-38, 44, 74, 'R'], [38, 44, 74, 'O'], [0, 40, 80, 'O']] : [[-54, 52, 66, 'R'], [54, 52, 66, 'O'], [0, 50, 78, 'O']]) r(c, E(u, -72 * t, w, h * t), 5) }, 5); inks(4, [O([[-10, -128 * t], [-18, -80 * t], [-8, -26 * t]]), O([[-56, -118 * t], [-66, -76 * t], [-54, -34 * t]]), O([[54, -118 * t], [64, -76 * t], [52, -34 * t]])]); const stalk = B([corner([-20, -136 * t]), [-8, -160 * t], [-10, -190 * t], corner([-26, -206 * t]), corner([8, -216 * t]), [16, -176 * t], corner([24, -138 * t]), [2, -128 * t]]); bold(() => r('G', f < 0 ? F(stalk) : stalk, 5), 3) })
  pumpkin(310, 1420, .86, 1.1, 6, -1, 3); pumpkin(130, 1490, 1.24, .92, -5); pumpkin(356, 1540, 1.05, .84, 4, -1, 3)
  // leaves on the road and in the grass, larger to the front, lying flat
  for (const [c, x, y, q, a] of [['O', 692, 1216, 110, -30], ['R', 850, 1330, 130, 200], ['Y', 556, 1476, 130, -60], ['Y', 1088, 1166, 120, 160], ['O', 1160, 1050, 112, -30]]) mapleSA(c, x, y, q, a, .7)
  // the raked heap: low and wide, spread out against the foot of the tree, leaf over leaf
  const pile = O('840,1500! 930,1440 1040,1384 1170,1346 1300,1350 1410,1396 1500,1440 1560,1470!'), W = walk(pile, 62, .25); bold(() => r('Y', [['M', W[0][0], W[0][1]], ...hem(W, 30, 1, .2), ['L', 1560, 1560], ['L', 900, 1560], ['Z']], 5), 3)
  for (const [c, x, y, q, a] of [['R', 1090, 1386, 116, -150], ['O', 1230, 1372, 120, -70], ['O', 1370, 1400, 116, -30], ['O', 960, 1470, 120, 190], ['R', 1410, 1474, 130, 200], ['B', 1124, 1446, 130, 10], ['R', 1470, 1470, 126, -40], ['O', 1080, 1500, 134, 170]]) mapleSA(c, x, y, q, a, .7)
  gone(() => mapleSA('R', 1220, 1524, 134, -10, .7))
}),
scene('volcano', 'Smoking Volcano', () => {
  bg('K')
  // the plume leans with the wind
  pen(5, () => { swell('E', [[1240, 30, 150, 110], [1400, 60, 170, 130], [1320, 160, 130, 90], [1490, 200, 140, 110], [1390, 250, 110, 70], [1220, 210, 110, 70]], 5); swell('S', [[880, 50, 120, 90], [1010, 40, 130, 100], [1110, 110, 120, 90], [960, 130, 130, 90], [1180, 200, 104, 74], [1050, 220, 124, 80]], 5) })
  // the cone. Its rim is a ring seen a little from above: the back lip high, the front lip low, and between them we look in
  const back = [[556, 428], [592, 384], [650, 356], [720, 344], [790, 350], [870, 338], [950, 348], [1004, 372], [1040, 414]], lip = [[1040, 414], [1010, 442], [950, 466], [880, 482], [800, 488], [720, 482], [650, 468], [596, 448], [556, 428]]
  const L1 = [[-30, 1060], [130, 960], [290, 820], [410, 670], [500, 530]], R1 = [[1100, 510], [1190, 640], [1300, 800], [1420, 930], [1540, 1010]]
  const rl = rough([...L1, back[0]], 7, 46), rb = rough(back, 4, 40), rr = rough([back.at(-1), ...R1], 7, 46), rf = rough(lip, 4, 40)
  bold(() => r('B', P([...rl, ...rb.slice(1), ...rr.slice(1), [1540, 1200], [-30, 1200]]), 6), 4)
  // the inner wall falls away into the hole; a lake of lava stands in it, the smoke boils up out of it
  const hole = P([...rb, ...rf.slice(1)]); r('E', hole, 5); inks(4, ['640,372 652,398', '700,360 706,392', '960,366 950,396', '1004,392 984,414', '600,402 624,424'].map(t => O(t)))
  within(hole, () => r('Y', B('540,470! 600,434 700,420 800,416 900,420 990,430 1060,470! 1060,560! 540,560!'), 5)); ink(hole, 5); ink(L(rb), 10)
  swell('S', [[1000, 190, 96, 70], [900, 170, 100, 76], [820, 230, 92, 72], [960, 270, 100, 66], [740, 290, 70, 56], [860, 310, 96, 66], [790, 350, 84, 60], [900, 390, 74, 56], [730, 400, 56, 50], [820, 430, 80, 60]], 5)
  // the front of the mountain, from the front lip to the foot
  const face = P([...rl, ...rf.toReversed().slice(1), ...rr.slice(1), [1540, 1200], [-30, 1200]])
  r('B', face, 5)
  within(face, () => {
    r('E', P(rough([[980, 456], [990, 560], [1060, 700], [1040, 860], [1120, 1220], [1560, 1220], [1560, 400], [1040, 400]], 9, 50, true)), 5)
    r('O', P(rough([[600, 440], [520, 640], [410, 790], [330, 960], [200, 1220], [340, 1220], [440, 1000], [500, 840], [590, 660], [640, 460]], 8, 50, true)), 5)
    inks(5, ['440,690 390,770 330,840', '340,820 260,900 160,960', '1290,880 1350,960 1420,1010', '900,900 890,1000 920,1080', '180,1000 120,1050', '560,520 520,590'].map(t => L(rough(t, 8, 40))))
  })
  ink(L(rl), 12); ink(L(rr), 12)
  // the lake brims over the lip in two places. Every stream starts narrow at the lip, widens as the slope flattens, parts round
  // a rib of rock and runs on behind the wood at the foot; bright channels follow the flow
  const pool = B([corner([600, 446]), [650, 430], [710, 438], [780, 430], [860, 438], [930, 430], corner([1004, 440]), ...lip.slice(2, -2).map(([x, y]) => [x, y + 4])])
  const A = '690,470! 700,530 668,600 640,640 634,700 590,760 540,800 520,860 440,900 392,950 380,1010 420,1036 470,1006 478,1060 440,1120 430,1200! 900,1200! 896,1110 916,1040 884,970 872,900 842,840 850,770 822,700 806,610 812,540 806,470!', C1 = '902,466! 916,540 950,600 954,670 992,730 1010,800 1000,860 1034,920 1060,980 1054,1060 1070,1200! 1350,1200! 1316,1090 1290,1040 1300,980 1240,930 1190,860 1180,800 1110,730 1070,650 1010,590 1000,520 962,456!'
  within(face, () => { bold(() => r('R', J(pool, B(A), B(C1)), 0), 6)
    r('B', P(rough([[716, 760], [740, 850], [752, 960], [770, 1080], [778, 1200], [610, 1200], [620, 1080], [650, 960], [686, 850]], 7, 44, true)), 6); inks(4, [[[712, 850], [700, 940]], [[690, 990], [672, 1070]]].map(z => L(rough(z, 5, 36))))
    r('O', B('742,500! 716,600 686,690 620,790 556,900 520,1030 500,1200! 580,1200! 588,1060 618,930 660,820 706,720 740,610'), 5)
    r('Y', B('770,500! 764,620 774,720 796,830 812,940 822,1060 824,1200! 870,1200! 862,1050 842,930 826,820 804,710 786,610'), 5)
    r('Y', B('934,496! 972,630 1034,750 1080,880 1110,1020 1120,1200! 1200,1200! 1184,1010 1134,860 1070,730 1000,620'), 5)
    inks(4, ['440,960 416,990 430,1012', '1230,990 1254,1060 1262,1110', '1100,790 1140,850 1166,890'].map(t => O(t)))
  })
  ink(L(rl), 12); ink(L(rr), 12)
  inks(4, ['694,474 750,496 816,480', '640,452 690,460', '902,486 934,480 962,464'].map(t => O(t)))
  // glowing rocks thrown out in arcs
  const bomb = (x, y, q, a, t, faces, trail) => { at('bomb', x, y, q, a, () => { bold(() => r('R', P(t), 5), 2); at('face', 0, 0, 1, 0, () => faces.forEach(([c, z]) => r(c, P(z), 5))); ink(P(t), 5) }); inks(4, trail.map(z => O(z))) }
  bomb(470, 220, 1.2, 0, '-60,-6 -36,-44 4,-52 30,-34 62,-22 54,20 18,46 -24,38 -50,24', [['O', '-36,-44 4,-52 30,-34 62,-22 26,2 -14,-8'], ['B', '26,2 62,-22 54,20 18,46']], ['530,262 576,292 606,340', '500,290 540,316 562,352'])
  bomb(300, 390, 1.1, 30, '-64,4 -44,-30 -6,-32 36,-50 60,-10 40,34 -6,28 -34,46', [['O', '-6,-32 36,-50 60,-10 4,0'], ['B', '4,0 60,-10 40,34 -6,28 -34,46']], ['376,402 424,408 470,430', '360,436 400,444 428,462'])
  bomb(1190, 420, 1.1, 0, '-48,-26 -10,-52 40,-40 58,0 34,18 24,48 -26,42 -58,14', [['O', '-48,-26 -10,-52 40,-40 -4,-10'], ['B', '-4,-10 40,-40 58,0 34,18 24,48']], ['1112,430 1076,438 1046,462', '1130,470 1100,480'])
  bomb(620, 116, 1.05, 10, '-50,-30 0,-56 52,-24 44,30 6,52 -46,34', [['O', '0,-56 52,-24 44,30 -8,0'], ['B', '-8,0 44,30 6,52 -46,34']], ['640,184 656,214 660,250', '610,186 624,212'])
  // the wooded shore and the bay
  r('G', HILL('-20,1090 160,1040 380,1080 620,1130 860,1140 1100,1120 1320,1060 1520,1030', 62, 44, 0), 5); inks(4, ['60,1090 130,1064 200,1090', '330,1120 400,1096 470,1130', '1060,1160 1130,1130 1200,1140', '1290,1110 1370,1080 1450,1090'].map(t => EDGE(t, 36, 18, 0)))
  r('S', land0('-20,1190 300,1176 620,1204 940,1206 1240,1180 1520,1150'), 5); r('K', land0('-20,1230 260,1220 560,1244 900,1250 1240,1222 1520,1196'), 5)
  const sea = P('0,1262 1500,1240 1500,1500 0,1500'); ripples(sea, 1264, 1480, 34, 90, 4, 14); r('M', LENS(760, 1330, 180, 30), 4); r('M', LENS(980, 1420, 200, 34), 4); r('M', LENS(560, 1420, 130, 24), 4)
  // near leaves frame the view
  const monstera = (x, y, a, q, c, f = 1) => at('monstera', x, y, [q, q * f], a, () => { const h = '0,0! -.1,.16 -.08,.36 .06,.5! .14,.46 .21,.3! .29,.45 .41,.53! .47,.44 .5,.27! .58,.38 .68,.42! .73,.32 .75,.19! .81,.23 .9,.2! .97,.1 1.08,0!'.split(' '), half = h.map(t => { const [u, v] = t.replace('!', '').split(',').map(n => n * 100); return t.endsWith('!') ? corner([u, v]) : [u, v] }), low = half.slice(1, -1).toReversed().map(p => p.corner ? corner([p[0], -p[1]]) : [p[0], -p[1]])
    const s = B([...half, ...low]); bold(() => r(c, s), 4); ink(L('0,0 108,0'), 5); short(s, () => inks(4, [[6, 0, 42], [28, 38, 46], [52, 64, 36], [74, 86, 17]].flatMap(([u, e, v]) => [1, -1].map(z => O([[u, 0], [(u + e) / 2 + (e > u ? 3 : -5), z * v * .45], [e, z * v]])))), 20) })
  const stalk = t => at('stalk', 0, 0, 1, 0, () => bold(() => r('G', STEM(t, [17, 16, 15]), 5), 2))
  stalk('150,1530 170,1400 270,1300'); stalk('40,1530 30,1300 90,1070'); stalk('1430,1530 1420,1400 1330,1300')
  monstera(90, 1080, -58, 3.1, 'G', -1)
  // a fan of long leaves on the right, one bent over the water
  big('M', 'G', 1530, 1400, -128, 700, 150, -26, { veins: 9, k: 6, edge: 4 }); big('G', 'M', 1530, 1400, -156, 480, 150, -34, { veins: 6, k: 6, edge: 4 })
  monstera(280, 1290, -4, 3.3, 'M'); big('G', 'M', -10, 1420, -20, 380, 140, 60, { veins: 5, k: 6, edge: 4 })
  // hibiscus, three stages: wide open, seen from the side, still furled
  const hib = (x, y, q, a, c, c2) => at('hibiscus', x, y, q, a, () => { bold(() => each(5, i => { const t = i * 72 + 18; at('petal', 0, 0, 1, t, () => { r(i % 2 ? c2 : c, B('6,0! 34,-40 86,-56 128,-40 122,-14 136,8 116,44 70,50 28,28'), 5); inks(4, ['36,-10 64,-20 96,-30', '40,2 70,2 104,4', '36,14 64,22 92,30'].map(z => O(z))) }) }), 4)
    // the column stands up out of the very middle, towards us, and carries the pollen at its end
    bold(() => { r('Y', B('-20,8! -16,-20 -8,-62 -14,-104 0,-124 18,-108 16,-64 20,-20 20,8! 0,22'), 5) }, 2); ink(E(0, 4, 26, 18), 5); inks(5, [[-10, -70, -34, -82], [14, -74, 38, -88], [-12, -98, -36, -114], [16, -100, 38, -118], [0, -118, 0, -142]].map(([a, b, u, v]) => L([[a, b], [u, v]]))); inks(3, [[-38, -84], [43, -91], [-40, -117], [43, -122], [0, -148]].map(([u, v]) => E(u, v, 6))); [[-38, -84], [43, -91], [-40, -117], [43, -122], [0, -148]].forEach(([u, v]) => dot(u, v, 6)) })
  const hibSide = (x, y, q, a, c, c2) => at('hibside', x, y, q, a, () => bold(() => {
    bold(() => r('Y', LIMB('4,-120 14,-190 34,-262', [20, 19, 20]), 5), 2); inks(5, [L('-8,-206 -30,-212'), L('36,-206 58,-204'), L('2,-240 -20,-250'), L('52,-240 74,-246'), L('38,-282 44,-304')]); inks(3, [[-36, -213], [64, -203], [-26, -252], [80, -248], [46, -310]].map(([u, v]) => E(u, v, 6))); [[-36, -213], [64, -203], [-26, -252], [80, -248], [46, -310]].forEach(([u, v]) => dot(u, v, 6))
    r(c2, B('-6,30! -50,-20 -84,-90 -70,-150 -20,-166 6,-120!'), 5); r(c2, B('6,30! 50,-20 92,-84 84,-148 34,-168 0,-120!'), 5)
    r(c, B('-14,34! -70,20 -130,-40 -158,-104 -128,-140 -78,-120 -40,-60 0,20!'), 5); r(c, B('14,34! 70,20 130,-34 164,-94 138,-136 86,-120 40,-60 0,20!'), 5)
    r(c, B('0,44! -40,0 -60,-60 -40,-112 0,-104 42,-114 60,-60 40,0'), 5)
    inks(4, ['0,20 0,-30 -2,-76', '-12,12 -28,-30 -32,-76', '12,12 28,-30 32,-76', '-40,10 -86,-34 -118,-88', '40,10 88,-30 122,-84', '-46,-96 -44,-124 -30,-142', '50,-96 52,-124 46,-142'].map(z => O(z)))
    r('G', B('-34,-4! -14,14 0,-14! 14,14 34,-4! 34,44 0,76! -34,44'), 5) }, 4))
  const furled = (x, y, q, a, c, c2) => at('furled', x, y, q, a, () => bold(() => { r(c, B('0,-150! -40,-110 -44,-50 -24,0! 24,0! 44,-50 40,-104'), 5); r(c2, B('0,-150! 30,-110 -8,-60 -14,0! 24,0! 44,-50 40,-104'), 5); r('G', B('-32,-34! -14,-14 0,-40! 14,-14 32,-34! 32,20 0,50! -32,20'), 5) }, 4))
  big('G', 'M', 760, 1590, -54, 330, 130, 20, { veins: 6, k: 6 }); big('M', 'G', 1180, 1640, -74, 330, 130, -20, { veins: 5, k: 6 })
  stalk('1290,1530 1310,1440 1290,1350'); stalk('1450,1530 1460,1440 1430,1380'); hib(610, 1396, 1.12, -14, 'R', 'O'); furled(1436, 1378, .95, 20, 'O', 'R'); hibSide(1270, 1350, .92, -16, 'R', 'O')
}),
scene('fjord', 'Norwegian Fjord', () => {
  bg('K'); pen(4, () => { swell('S', [[640, 150, 60, 44], [720, 104, 76, 62], [810, 128, 66, 50], [690, 178, 110, 26], [820, 178, 90, 28], [900, 166, 54, 30]], 4) })
  // the far end of the fjord
  pen(4, () => { mount(760, 900, 700, 560, 'L', 'E', 'S', { cap: .42 }) })
  r('M', SPIRES('420,900 700,880 1000,890 1100,900', 40, 40), 4)
  // the walls: folded rock, one behind the other
  const R1 = crag('L', [[1540, 40], [1400, 60], [1300, 130], [1220, 120], [1150, 220], [1120, 330], [1050, 420], [1030, 560], [980, 660], [960, 800], [900, 940], [1540, 940]], [['E', [[1400, 40], [1380, 200], [1300, 330], [1310, 480], [1240, 620], [1250, 780], [1180, 960], [1560, 960], [1560, 20]]], ['S', [[1420, 20], [1390, 90], [1300, 180], [1230, 170], [1150, 260], [1140, 190], [1220, 90], [1300, 80]]]],
    [[[1150, 330], [1170, 440], [1120, 560], [1130, 680]], [[1080, 480], [1090, 600], [1050, 720]], [[1220, 260], [1240, 380], [1190, 500]], [[1040, 700], [1040, 820]], [[1140, 760], [1130, 880]], [[1420, 700], [1400, 800], [1420, 900]], [[1480, 160], [1440, 300], [1460, 420]], [[1300, 400], [1330, 420]], [[1040, 590], [1080, 600]]], { b: 3 })
  const L1 = crag('E', [[-40, 40], [120, 60], [230, 150], [290, 260], [380, 330], [400, 470], [480, 580], [500, 720], [570, 820], [600, 940], [-40, 940]], [['L', [[230, 130], [220, 280], [290, 420], [270, 580], [360, 720], [350, 960], [700, 960], [700, 100]]], ['S', [[-60, 0], [160, 40], [260, 170], [300, 290], [210, 250], [160, 170], [90, 190], [40, 130], [-60, 170]]]],
    [[[330, 400], [320, 520], [390, 640], [390, 760]], [[430, 620], [440, 740], [500, 860]], [[60, 300], [90, 420], [50, 540]], [[150, 340], [170, 480], [140, 600], [190, 740]], [[60, 640], [90, 760]], [[270, 640], [250, 780]], [[180, 520], [250, 540]], [[380, 520], [420, 530]], [[60, 500], [110, 520]]], { b: 3 })
  // a fall in three leaps down the right wall
  const fall = B('1296,130! 1344,110! 1348,220 1362,340 1366,470 1382,600 1388,760 1404,930! 1290,930! 1300,760 1292,620 1300,480 1290,340 1296,220'); r('M', fall, 5); within(fall, () => inks(4, ['1320,160 1322,230 1318,300', '1340,330 1342,430 1350,500', '1318,400 1322,520 1316,600', '1352,580 1356,680 1364,760', '1326,680 1330,780 1322,850'].map(t => O(t))))
  r('G', SPIRES('880,930 1060,900 1260,910 1520,890', 46, 56, 1000), 5); r('G', SPIRES('-20,880 200,900 420,890 620,930', 50, 62, 1000), 5)
  gone(() => swell('S', [[1340, 926, 36, 26], [1400, 906, 46, 38], [1462, 924, 40, 28], [1400, 932, 50, 22]], 4))
  // still water with the mountain in it
  r('K', land0('-20,942 400,936 900,944 1520,938'), 5); const sea = P('0,960 1500,960 1500,1500 0,1500')
  r('M', LENS(1140, 990, 180, 20), 4); r('M', LENS(760, 984, 130, 14), 4); r('M', LENS(1236, 1098, 150, 22), 4); r('M', LENS(1000, 1466, 180, 24), 4); ripples(P('1060,960 1500,960 1500,1500 1200,1500 1200,1440 1440,1440 1440,1200 1060,1200'), 964, 1490, 26, 70, 4, 8)
  // the shore, the boathouse on its piles, the landing stage
  crag('E', [[-30, 1160], [90, 1130], [200, 1150], [330, 1210], [440, 1300], [560, 1360], [600, 1440], [700, 1530], [-30, 1530]], [['S', [[-40, 1100], [340, 1190], [450, 1290], [380, 1300], [250, 1250], [120, 1240], [-40, 1290]]]], [[[96, 1268], [112, 1306]], [[300, 1290], [322, 1340], [390, 1376]], [[458, 1336], [470, 1390], [520, 1440]]], { b: 3, w: 6 })
  const pile = (x, y0, y1, w = 23) => r('B', B([corner([x - w, y0]), corner([x + w, y0]), corner([x + w + 1, y1]), [x, y1 + 11], corner([x - w - 1, y1])]), 5)
  bold(() => { pile(330, 1130, 1226); pile(480, 1130, 1330); pile(640, 1130, 1424); pile(790, 1110, 1394); pile(930, 1100, 1374) }, 2)
  // rings where the posts go into the water
  inks(5, [[640, 1424], [790, 1394], [930, 1374]].flatMap(([x, y]) => [O([[x - 44, y - 6], [x - 38, y + 8], [x, y + 20], [x + 38, y + 8], [x + 44, y - 6]]), O([[x - 62, y + 12], [x - 30, y + 30], [x + 10, y + 33]]), O([[x + 34, y + 29], [x + 58, y + 18], [x + 70, y + 4]]), O([[x - 40, y - 16], [x - 34, y - 20]])]))
  r('B', Q(44, 1108, 46, 66), 6); tiers(66, 1160, 500, { n: 5, k: .24, c: 'G', c2: 'M' })
  home('boathouse', 220, 1120, 1.12, { w: 250, h: 190, d: 330, p: 150, e: 26, o: 34, c: 'R', c2: 'B', roof: 'G', t: 30, lw: 6, contour: 5 }, ({ on }) => {
    inks(4, [...[26, 52, 78, 172, 198, 224].map(x => L([[x, x > 60 && x < 190 ? -186 : -22], [x, -190 - (x < 125 ? x : 250 - x) * 1.2 + 28]])), L('125,-196 125,-250')]); r('S', P('84,0 84,-150 168,-150 168,0'), 5); r('B', P('94,0 94,-140 158,-140 158,0'), 5); inks(4, [L('126,-136 126,-4')]); dot(116, -66, 5)
    r('S', Q(94, -282, 62, 62), 5); r('Y', Q(104, -272, 42, 42), 5); inks(4, [L('125,-272 125,-230')])
    for (const [a, b] of [[.16, .4], [.6, .84]]) { r('S', P([on(a, 56), on(b, 56), on(b, 142), on(a, 142)]), 5); r('Y', P([on(a + .035, 68), on(b - .035, 68), on(b - .035, 130), on(a + .035, 130)]), 5); ink(L([on((a + b) / 2, 80), on((a + b) / 2, 118)]), 4) }
    inks(4, [.08, .5, .92].map(u => L([on(u, 26), on(u, 122)])))
  })
  // turf on the roof
  at('turf', 220, 1120, 1.12, 0, () => { const T1 = PUFF(P('119,-376 483,-402 652,-172 284,-142'), 24, 17, 2, .2); bold(() => r('G', T1, 5), 3)
    fill(P('150,-350 480,-378 620,-196 290,-168'), 40, 5, (x, y, i) => { const q = rnd(.8, 1.3); return [O([[x - 4, y], [x - 8 * q, y - 9 * q], [x - 15 * q, y - 15 * q]]), O([[x, y], [x + rnd(-3, 3), y - 24 * q]]), ...(i % 3 ? [O([[x + 4, y], [x + 8 * q, y - 10 * q], [x + 14 * q, y - 17 * q]])] : [])].flat() }, 18)
    bold(() => r('S', P('125,-384 -36,-160 -14,-130 125,-326 264,-130 286,-160'), 5), 4) })
  bold(() => { r('S', P('170,1120 1010,1072 1030,1098 170,1150'), 6) }, 4); r('B', P('170,1150 1030,1098 1030,1124 170,1180'), 5); inks(4, Array.from({ length: 15 }, (_, i) => { const x = 226 + i * 54; return L([[x, 1117 - (x - 170) * .057], [x + 6, 1147 - (x - 170) * .06]]) }))
  // the boat at its rope
  ink(O('930,1058 966,1076 976,1124 954,1190 938,1262'), 7); r('B', RR(914, 1010, 34, 90, 10), 5); inks(5, [O('912,1046 930,1054 950,1046'), O('912,1062 930,1070 950,1062')])
  skiff(1180, 1340, 1, 'R', 'B', 'S', { rot: -3 }); inks(5, [lap(1200, 1412, 230, 20), lap(1330, 1442, 130, 14)]); bold(() => r('S', STEM('1130,1250 1290,1220 1400,1190', [7, 7, 7]), 5), 2)
  for (const [c, x, h, b, w] of [['G', 130, 250, 34, 54], ['M', 50, 230, -46, 54], ['M', 216, 210, 74, 52], ['G', 10, 170, -40, 50], ['G', 290, 150, 90, 48], ['M', 126, 150, -36, 50], ['G', 190, 120, 30, 48]]) { bold(() => r(c, BLADE(x, 1550, h, b, w), 5), 2); ink(O([[x + b * .05, 1520], [x + b * .15, 1550 - h * .46], [x + b * .36, 1550 - h * .7]]), 4) }
}),
scene('aurora', 'Aurora over the Cabin', () => {
  bg('U'); pen(4, () => { for (const [x, y, q] of [[110, 90, 44], [330, 130, 36], [560, 60, 34]]) r('S', STAR(x, y, q, 4, .36)) }); each(16, i => dot([140, 420, 520, 880, 1040, 1300, 1450, 60, 640, 960, 1360, 250, 1120, 1480, 30, 780][i], [120, 90, 40, 110, 40, 160, 90, 470, 160, 200, 480, 330, 240, 560, 620, 640][i], 4))
  // curtains of light: strips that hang from a folded band
  const curtain = (base, top, C, n) => { base = pp(base); top = pp(top); each(n, i => { const f = (t, k) => along(t, (i + k) / n).p, K = [0, .25, .5, .75, 1]; r(C[i % C.length], P([...K.map(k => f(base, k)), ...K.map(k => f(top, 1 - k))]), 5); inks(4, [.5].map(k => { const p = f(base, k), q = f(top, k); return L([[p[0] + (q[0] - p[0]) * .2, p[1] + (q[1] - p[1]) * .2], [p[0] + (q[0] - p[0]) * .62, p[1] + (q[1] - p[1]) * .62]]) })) }) }
  curtain('710,70 830,130 960,250 1110,330 1250,320 1390,230 1540,150', '710,50 830,-120 960,-80 1110,30 1250,30 1390,-60 1540,-140', ['P', 'L'], 9)
  curtain('-40,440 120,590 320,600 500,470 680,390 860,440 1010,580 1180,650 1360,560 1540,390', '0,110 160,240 350,250 530,130 710,50 890,100 1040,230 1210,300 1390,220 1570,60', ['G', 'M', 'Y', 'M'], 15)
  pen(5, () => { const m = P(rough('-20,860 160,760 330,690 470,800 620,850 800,790 1010,840 1200,720 1340,650 1520,770', 12, 60).concat([[1520, 1200], [-20, 1200]])); r('L', m); within(m, () => { r('S', P(rough('140,600 160,790 240,750 290,820 340,750 390,810 460,790 480,600', 6, 60)), 5) }); ink(m, 5) })
  r('G', SPIRES('-10,930 300,900 700,930 1100,900 1510,930', 54, 90), 5); r('S', land0('-10,960 300,930 700,960 1100,930 1510,960'), 5)
  gone(() => tiers(330, 1130, 330, { snow: 'S', n: 4, k: .28 }))
  at('plume', 0, 0, 1, 0, () => { r('L', B('876,640! 872,570 850,520 870,466 920,440 950,392 1010,360 1080,366 1120,410 1090,452 1040,462 1016,506 970,530 948,580 934,640!'), 5); inks(4, ['900,560 896,520 920,490', '940,470 980,440 1010,450', '1010,410 1044,392 1076,408'].map(t => O(t))) })
  // the log cabin: gable with the door, long wall with its window, snow lying on the shingles
  at('cabin', 380, 1170, 1, 0, () => {
    const front = P('0,0 0,-180 170,-350 340,-180 340,0'), side = P('340,0 740,-26 740,-212 340,-180'), top = P('170,-392 590,-420 790,-206 388,-166')
    bold(() => { r('R', P('480,-380 480,-520 570,-526 570,-390')); r('B', side); r('B', front); r('R', top) }, 5)
    r('B', side, 6); inks(5, [40, 80, 122, 160].flatMap((y, i) => { const a = u => [340 + 400 * u, -26 * u - y * (1 + .02 * u)]; return i % 2 ? [L([a(.02), a(.22)]), L([a(.8), a(.98)])] : [L([a(.02), a(.24)]), L([a(.78), a(.96)])] }))
    const w = (u, v) => [340 + 400 * u, -26 * u - v]; r('S', P([w(.3, 42), w(.72, 42), w(.72, 160), w(.3, 160)]), 6); r('Y', P([w(.36, 58), w(.5, 58), w(.5, 146), w(.36, 146)]), 5); r('Y', P([w(.52, 58), w(.66, 58), w(.66, 146), w(.52, 146)]), 5); bold(() => r('S', B([corner(w(.27, 44)), w(.4, 58), w(.6, 56), corner(w(.76, 44)), corner(w(.75, 24)), corner(w(.28, 24))]), 5), 2)
    r('B', front, 6); within(front, () => inks(5, [[0, 44, 34], [120, 44, 186], [0, 88, 34], [120, 88, 186], [120, 132, 186], [318, 66, 340], [318, 110, 340], [0, 178, 70], [140, 196, 210], [290, 164, 340], [50, 224, 120], [220, 224, 290], [140, 306, 200]].map(([u, y, v]) => L([[u, -y], [v, -y]]))))
    r('S', Q(36, -148, 90, 98), 5); r('Y', Q(48, -136, 66, 74), 5); inks(4, [L('81,-132 81,-104'), L('81,-94 81,-66')]); r('R', Q(204, -140, 90, 140)); inks(4, [L('234,-126 234,-16'), L('264,-126 264,-16')]); dot(280, -70, 5); r('Y', E(170, -254, 34), 5); inks(4, [L('170,-284 170,-262'), L('170,-246 170,-226')])
    // shingles show under the melting snow
    r('R', top, 6); within(top, () => { inks(4, [[.64, .16, .3], [.64, .74, .88], [.74, .3, .46], [.74, .58, .72], [.86, .1, .26], [.86, .4, .58], [.86, .7, .9]].map(([v, a, b]) => { const p = u => [170 + 420 * u + 208 * v, -392 - 28 * u + 226 * v]; return L([p(a), p(b)]) }));  })
    bold(() => r('S', B('184,-392! 380,-420 600,-434! 700,-330! 660,-300 620,-330 570,-296 520,-280 480,-312 430,-296 396,-262 352,-272 320,-306 270,-282 230,-310!'), 6), 3); inks(4, ['300,-380 380,-384 450,-396', '500,-380 560,-370 600,-390'].map(t => O(t)))
    bold(() => r('S', P('170,-404 -44,-180 -20,-150 170,-346 360,-150 388,-176'), 6), 4)
    bold(() => { r('R', P('480,-396 480,-520 570,-526 570,-404 524,-398')); r('S', B('462,-514! 470,-556 526,-572 580,-558 590,-520!')) }, 4); inks(4, [L('486,-480 516,-482'), L('530,-450 564,-452'), L('488,-428 518,-430')])
  })
  gone(() => r('S', B('884,634! 872,600 892,572 868,536 880,492 926,466 976,474 1002,508 984,548 948,560 938,596 928,634!'), 5))
  // snow in front: drifts one behind the other, the trodden way, the firs standing in it
  r('S', land0('-10,1190 240,1160 520,1172 800,1160 1120,1150 1510,1180'), 6)
  r('L', B('590,1172! 690,1168! 720,1240 690,1310 750,1400 820,1520! 560,1520! 540,1420 580,1320 610,1240'), 5); [[636, 1200, 4], [664, 1226, 8], [630, 1256, 14], [648, 1290, 16], [606, 1318, 4], [636, 1352, -10], [608, 1384, -20], [650, 1410, -28], [644, 1450, -30], [692, 1470, -30]].forEach(([x, y, a]) => dot(x, y, 8, 14, a))
  gone(() => bold(() => r('S', B('1520,1190! 1390,1160 1240,1176 1100,1220 960,1270 850,1350! 1000,1420 1240,1420 1520,1420!'), 6), 1))
  tiers(1370, 1330, 640, { snow: 'S', n: 5, k: .25 }); gone(() => r('S', B('1120,1400! 1190,1330 1300,1300 1420,1300 1520,1320! 1520,1500! 1100,1500!'), 6))
  tiers(140, 1380, 780, { snow: 'S', n: 6, k: .24, w: 7 }); r('S', B('-20,1340! 80,1330 200,1330 330,1370 440,1430 520,1540! -20,1540!'), 6); inks(4, ['40,1400 140,1384 230,1400', '180,1460 280,1446 360,1470', '30,1490 100,1480'].map(t => O(t)))
  r('S', B('740,1540! 790,1410 880,1330 1040,1282 1240,1276 1400,1290 1520,1276! 1520,1540!'), 6)
  // the sled with firewood stands on the snow: two runners turned up in front, struts, boards, and a rope drawn tight round the load
  at('sled', 1110, 1396, 1.18, -3, () => {
    const lg = [[-104, -76, 40], [-20, -76, 42], [64, -76, 40], [-62, -146, 40], [22, -148, 41], [-20, -216, 38]]; bold(() => lg.forEach(([x, y, q], i) => r(i % 2 ? 'Y' : 'B', E(x, y, q, q * .96), 5)), 3); inks(4, lg.flatMap(([x, y, q], i) => [ARC(x, y, q * .56, 20 + i * 40, 300 + i * 40), ARC(x, y, q * .22, 60 + i * 50, 320 + i * 50)]))
    inks(10, [L('-152,-40 -160,-104'), L('112,-40 120,-104')])
    bold(() => r('R', B('-190,-40! 160,-40! 172,-24 160,-6! -190,-6!')), 4); inks(4, [L('-90,-36 -90,-24'), L('30,-36 30,-24')])
    at('runner', 0, 0, 1, 0, () => { for (const x of [-140, -4, 116]) r('B', Q(x - 17, -4, 34, 50), 5); bold(() => r('B', T('-206,56 -60,60 110,56 200,30 240,-26 222,-84', [15, 16, 16, 16, 15, 13]), 5), 3) }); ink(O('228,-88 262,-46 266,-2 290,14 316,4'), 7)
  })
  inks(4, ['1410,1440 1450,1432 1486,1438'].map(t => O(t)))
}),
scene('savanna', 'Savanna at Sundown', () => {
  bg('O'); pen(4, () => { r('P', E(930, 640, 620)); r('Y', E(930, 640, 500)); r('S', E(930, 640, 370)); r('O', E(930, 640, 245)) })
  // hills, the plain in bands, a far umbrella tree
  r('B', P(rough('-20,860 90,800 190,790 260,830 420,850 560,800 640,790 700,840 960,850 1100,820 1200,750 1300,740 1370,790 1520,800', 6, 50).concat([[1520, 1000], [-20, 1000]])), 5)
  r('Y', land0('-10,900 400,880 900,890 1510,876'), 5); r('S', land0('-10,940 300,930 700,926 1100,918 1510,926'), 5)
  at('far', 1352, 912, [-.7, .7], 0, () => { solid('B', 5, STEM('0,6 6,-60 -10,-120 -50,-170', [22, 15, 13, 9]), STEM('0,-90 40,-140 80,-170', [14, 11, 8])); r('G', PUFF(B('-160,-160! -110,-214 -10,-236 100,-218 170,-166! 60,-150 -60,-146'), 44, 16, 0), 5) })
  r('O', land0('-10,990 260,960 700,970 1100,950 1510,980'), 5); inks(4, ['1400,1010 1450,1004 1500,1010', '20,1060 90,1050 170,1060', '30,1150 110,1138 190,1148'].map(t => O(t)))
  pen(4, () => { r('S', B('1010,200! 1060,178 1120,186 1170,150 1250,146 1300,176 1370,172 1440,204! 1330,216 1230,206 1120,218'), 4); r('S', B('1200,330! 1270,308 1330,314 1390,290 1450,300 1530,296! 1530,340! 1400,336 1300,344') , 4) })
  inks(6, [[850, 92, .9], [960, 66, .8], [1050, 104, .7]].map(([x, y, k]) => O([[x - 44 * k, y - 8 * k], [x - 22 * k, y - 26 * k], [x, y], [x + 24 * k, y - 28 * k], [x + 48 * k, y - 14 * k]])))
  // the waterhole before the elephants, its rim trodden to mud
  bold(() => r('S', B('250,1222 300,1186 420,1170 560,1176 700,1160 860,1172 1000,1168 1090,1196 1080,1236 1120,1270 1010,1306 860,1300 720,1326 560,1306 420,1312 320,1280 270,1256'), 5), 1)
  r('U', B('310,1228 370,1202 480,1194 600,1200 720,1186 860,1198 980,1194 1040,1214 1030,1240 1060,1266 970,1282 850,1276 710,1300 570,1280 440,1286 360,1262'), 5); r('Y', LENS(600, 1254, 190, 34), 4); r('Y', LENS(880, 1232, 110, 28), 4); inks(4, [lap(470, 1226, 50), lap(930, 1226, 50), O('300,1282 340,1300 400,1308')])

  // one body for back, belly, head and the near legs; the trunk swings far out before the feet
  const elephant = (x, y, k, w, calf) => at('elephant', x, y, k, 0, () => {
    const hq = calf ? 1.2 : 1, hd = t => pp(t).map(([a, b]) => [-190 + (a + 190) * hq, -420 + (b + 420) * hq])
    bold(() => solid('E', 0, B('-90,-260! -190,-250 -226,-150 -222,-80 -236,-6! -134,-6! -130,-80 -110,-160'), B('90,-260! 120,-190 100,-110 84,-6! 182,-6! 190,-80 210,-150 260,-240')), w)
    ink(O(calf ? '318,-420 346,-330 340,-250' : '306,-436 356,-400 368,-320 358,-236'), w + 5); if (!calf) bold(() => r('B', LF(359, -246, 98, 90, 36, 0, .55), 4), 1)
    const body = B('-150,-476 -90,-506 20,-488 130,-494 220,-506 288,-466 324,-390 334,-300 326,-220 308,-140 314,-70 322,0! 214,0! 214,-70 204,-140 180,-206 100,-196 -10,-190 -50,-206! -46,-130 -44,-60 -36,0! -146,0! -146,-70 -156,-140 -176,-220 -210,-300 -220,-400')
    const headO = B(hd('-130,-440 -190,-512 -262,-520 -314,-478 -338,-410 -344,-350 -300,-300 -262,-264 -226,-268 -180,-300 -140,-360').map(p => [...p]))
    const trunk = calf ? hd('-296,-390 -346,-370 -392,-400 -404,-456 -380,-506') : hd('-276,-400 -318,-300 -346,-200 -388,-108 -448,-52 -512,-58 -542,-118')
    const tw = calf ? [50, 38, 28, 22, 18] : [50, 48, 41, 34, 28, 22, 17]
    bold(() => r('E', J(body, headO, STEM(trunk, tw)), 0), w)
    // rings on the trunk run across it
    const N = calf ? 7 : 9; inks(4, Array.from({ length: N }, (_, i) => { const u = calf ? .2 + .72 * i / (N - 1) : .5 + .42 * i / (N - 1), { p, t: d } = along(trunk, u), m = (tw.length - 1) * u, a = Math.floor(m), q = (tw[a] + (tw[min(tw.length - 1, a + 1)] - tw[a]) * (m - a)) * .94, s = i % 2 ? .1 : -.3; return O([[p[0] - d[1] * q, p[1] + d[0] * q], [p[0] - d[1] * q * .4 + d[0] * 6, p[1] + d[0] * q * .4 + d[1] * 6], [p[0] - d[1] * q * s, p[1] + d[0] * q * s]]) }))
    // lip, cheek, eye
    const H = t => O(hd(t))
    if (calf) inks(5, [H('-254,-262 -262,-290 -248,-314')])
    if (!calf) { bold(() => r('S', B('-284,-314! -294,-268 -310,-226 -336,-190! -292,-200 -258,-232 -240,-288! -256,-312'), 5), 3); inks(5, [O('-246,-334 -226,-310 -226,-280 -240,-262')]) }
    const [[ex, ey]] = hd('-276,-420'); ink(E(ex, ey, calf ? 13 : 11, calf ? 14 : 11), 2, true); inks(5, [H('-300,-428 -278,-444 -252,-428')]); inks(4, [H('-296,-404 -276,-396 -256,-406'), ...(calf ? [] : [H('-290,-460 -270,-468 -248,-456'), H('-256,-496 -230,-500 -206,-490')])])
    // the head ends at the throat, the line runs on under the ear
    if (!calf) ink(O('-230,-266 -200,-284 -160,-306'), 6)
    // the ear, wide and torn a little at the hem, lies over the shoulder
    const ear = calf ? hd('-206,-486! -150,-500 -96,-474 -70,-410 -84,-340 -128,-280! -168,-310 -196,-370 -214,-430').map((p, i) => i === 0 || i === 5 ? corner(p) : p) : '-206,-488! -150,-508 -70,-496 -14,-448 0,-380 -20,-310 -50,-250 -92,-214 -122,-222 -150,-268 -178,-320 -200,-390 -214,-440'
    bold(() => r('P', B(ear), 5), 3)
    if (calf) inks(4, [H('-180,-462 -134,-466 -104,-420'), H('-150,-420 -126,-380 -132,-330')])
    else inks(4, ['-180,-462 -120,-474 -60,-448', '-160,-430 -90,-420 -50,-370', '-150,-390 -110,-350 -96,-290', '-40,-430 -28,-390 -36,-350'].map(t => O(t)))
    // thigh, shoulder, knees, folds of the skin, nails
    inks(5, ['186,-226 206,-266 216,-320', ...(calf ? ['-50,-206 -36,-236 -34,-268'] : [])].map(t => O(t)))
    inks(4, (calf ? ['60,-440 80,-400 76,-350', '-140,-120 -110,-112 -80,-120', '226,-126 256,-118 290,-126'] : ['60,-450 84,-400 80,-340', '120,-440 140,-400 136,-350', '20,-330 40,-290 90,-270', '250,-420 280,-380 290,-330', '-142,-128 -110,-118 -72,-128', '-140,-104 -108,-96 -70,-104', '222,-132 256,-120 296,-130', '224,-108 256,-98 290,-106', '-214,-120 -196,-114 -170,-120', '104,-116 124,-110 150,-116', '110,-216 130,-250 124,-290']).map(t => O(t)))
    inks(calf ? 5 : 4, [[-132, 26], [-102, 26], [-72, 24], [226, 24], [254, 26], [284, 26]].map(([a, q]) => [['M', a, 0], ['C', a + 1, -26, a + q - 1, -26, a + q, 0]])); if (!calf) inks(4, [[-222, 24], [-194, 24], [98, 24], [126, 24]].map(([a, q]) => [['M', a, -6], ['C', a + 1, -28, a + q - 1, -28, a + q, -6]]))
  })
  elephant(895, 1172, .9, 7, 0); elephant(1312, 1194, .46, 7, 1)
  boulder(330, 1300, 120, 56, 'E', 'S', 5); boulder(1140, 1290, 150, 64, 'E', 'S', 5); tussock('G', 1030, 1312, .42, TUFT, 5); tussock('G', 236, 1330, .5, TUFT, 5)
  tufts(P('1240,1250 1480,1240 1480,1290 1140,1290'), 90, 24)
  // cattle egrets: one rides on the broad back, one waits at the water
  const egret = (x, y, k, f, up) => at('egret', x, y, [k * f, k], 0, () => {
    inks(6, up ? [O('2,-36 0,0'), O('24,-36 26,0')] : [O('4,-44 2,0'), O('22,-46 40,-24 26,-4')])
    bold(() => { r('S', B(up ? '-60,-112! -56,-140 -28,-156 2,-142 14,-114 46,-94 104,-64! 82,-50 100,-26! 44,-34 8,-30 -28,-42 -50,-74' : '-66,-150! -40,-162 -20,-146 -16,-118 10,-104 56,-86 96,-40! 40,-32 -4,-38 -34,-66 -44,-104 -50,-130')) }, 3); ink(P([[-57, -132], [-92, -116], [-58, -108]]), 3, true)
    r('B', B('-14,-102! 34,-94 80,-58! 36,-46 -2,-58'), 5); dot(up ? -32 : -46, up ? -130 : -145, 6)
  })
  egret(1030, 730, .82, 1, 1)
  // the umbrella thorn: a leaning trunk that parts and parts again; every bough runs up into its own cushion of leaves
  at('thorn', -225, -20, 1, 0, () => {
    const roof = (c, t, step, marks) => { const s = PUFF(B(t), step, step * .46, 0); r(c, s, 6); inks(4, marks.map(z => EDGE(z, step * .8, 15, 0))) }
    roof('M', '230,250 300,170 420,128 560,110 700,124 830,176 900,250 760,290 520,300 340,290', 52, ['330,200 390,170 460,176', '520,170 600,146 690,166', '740,206 800,206 850,236'])
    bold(() => solid('B', 3, STEM('470,1290 500,1130 440,960 500,800 560,660', [84, 50, 42, 38, 30]), STEM('500,800 380,680 280,590 190,440', [32, 25, 18, 13]), STEM('550,690 700,580 850,510 960,380', [28, 22, 17, 12]), STEM('550,680 540,540 600,420 590,260', [26, 20, 14, 10]), STEM('320,630 330,520 390,360', [16, 13, 10]), STEM('740,560 750,450 710,300', [15, 13, 10]), B('286,1384! 366,1250 396,1130 408,1010 474,1010 540,1130 600,1250 716,1384! 500,1400')), 6)
    inks(5, ['450,1230 476,1130 430,1010', '500,1270 520,1160 480,1040 470,940', '540,1210 536,1130', '470,900 500,830 540,740', '440,740 360,664 290,590', '640,630 730,566 820,520', '560,620 556,540 590,460'].map(t => O(t)))
    roof('G', '-60,430 -10,372 80,340 190,338 290,360 350,410 330,452 230,460 140,478 40,466 -30,480', 48, ['180,420 230,396 290,416'])
    roof('M', '770,340 830,290 930,262 1040,268 1130,306 1180,360 1130,396 1030,392 940,412 850,396 790,392', 48, ['850,340 900,310 960,322', '1000,330 1050,306 1110,336', '930,378 970,366 1010,374'])
    roof('G', '180,310 230,240 330,206 440,204 520,236 566,290 556,350 460,366 370,356 270,378 200,360', 52, ['250,290 310,252 380,264', '420,270 470,250 520,280', '330,330 380,310 430,324'])
    roof('G', '500,330 540,262 620,220 740,212 830,244 880,300 870,350 780,366 680,358 600,380 520,372', 52, ['570,310 630,266 700,280', '740,276 790,262 840,296', '650,340 700,322 760,336'])
  })
  // the near ground, an aloe, high grass that frames the view
  r('S', HILL('-10,1350 300,1340 640,1366 900,1350 1200,1330 1510,1340', 46, 14, 2), 6); inks(4, ['600,1430 740,1420 860,1434', '560,1476 660,1468', '900,1470 980,1462 1060,1470'].map(t => O(t)))
  bold(() => { for (const [a, l, b, c] of [[-172, 200, 40, 'G'], [-8, 200, -40, 'G'], [-150, 226, 30, 'M'], [-30, 226, -30, 'M'], [-122, 220, 16, 'G'], [-58, 220, -16, 'G'], [-90, 224, 4, 'M'], [-166, 130, 50, 'G'], [-14, 130, -50, 'G']]) { r(c, LF(1240, 1500, a, l, 72, b, .24), 6); inks(4, [.34, .52, .7].map((u, i) => { const q = along(SPINE(1240, 1500, a, l, b), u).p; return L([[q[0] - 6, q[1] - (i % 2 ? 8 : -6)], [q[0] + 5, q[1] - (i % 2 ? 12 : -1)]]) })) } }, 3)
  boulder(800, 1450, 190, 80, 'E', 'S'); boulder(930, 1470, 120, 52, 'S', 'E'); tussock('G', 660, 1462, .5, TUFT, 5)
  gone(() => { sward(-30, 450, 360, 17, ['Y', 'G', 'M'], { w: 54, lean: .1 }); sward(1330, 1530, 260, 9, ['Y', 'G', 'M'], { w: 48, lean: -.1 }) }); reeds([[250, 350, 50, 58, 'G'], [112, 320, -60, 58, 'M'], [320, 280, 130, 56, 'Y'], [180, 262, 6, 56, 'Y'], [30, 270, -30, 56, 'G'], [400, 190, 130, 54, 'M'], [80, 170, -50, 54, 'Y'], [226, 170, -40, 54, 'M'], [1490, 260, -30, 54, 'M'], [1420, 190, -70, 52, 'Y']])
}),
scene('riverbend', 'Bend in the River', () => {
  bg('K'); pen(4, () => { swell('S', [[980, 170, 60, 46], [1060, 130, 76, 62], [1150, 150, 70, 54], [1010, 196, 90, 30], [1130, 200, 100, 30], [1230, 190, 60, 34]], 4); swell('S', [[150, 250, 60, 34], [220, 216, 66, 50], [300, 240, 60, 40], [240, 266, 120, 22]], 4) })
  pen(4, () => { r('U', land0('-10,480 240,420 460,450 720,360 1000,440 1260,370 1510,430')); r('M', land0('-10,540 300,490 640,520 980,480 1240,510 1510,470')) })
  r('G', HILL('-10,600 260,570 600,590 860,580 1200,560 1510,590', 54, 40, 0), 4); inks(4, ['300,610 370,584 440,612', '900,606 980,580 1040,604'].map(t => EDGE(t, 38, 18, 0)))
  r('M', land0('-10,650 400,640 900,630 1510,650'), 5)
  // the river: out of the wood, round the point, round the next, and under us
  const river = B('640,652! 640,690! 760,702 850,714 900,728 924,752 870,784 640,838 440,914 330,1010 260,1130 120,1240 -20,1400! -20,1520! 1520,1520! 1520,1280! 1330,1190 1080,1110 850,1040 760,960 860,890 1060,846 1206,790 1160,728 1080,700 990,680 880,664 760,654')
  bold(() => r('U', river, 5), 2); const inner = river
  within(river, () => { for (const [x, y, w, h] of [[1040, 768, 90, 13], [700, 880, 130, 20], [520, 1000, 120, 24], [664, 1120, 120, 24], [900, 1466, 180, 24], [420, 1210, 190, 38]]) r('K', LENS(x, y, w, h), 4) }); ripples(P('640,860 1040,850 880,900 790,960 800,1060 560,1180 420,1180 420,1000'), 880, 1170, 34, 70, 4, 7)
  // banks: a face of earth under the turf
  const bank = (t, h) => { const p = pp(t), low = p.map(([x, y], i) => [x, y + h * [.2, .8, 1, .9, .7, .2][min(5, round(i / (p.length - 1) * 5))]]); r('S', B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), ...low.slice(1, -1).reverse()]), 5) }
  inks(4, ['610,740 760,730', '1240,900 1380,880 1460,890', '1200,960 1360,930 1460,940', '1190,1020 1330,990 1440,1002'].map(t => O(t)))
  // cut banks where the land stands above the water: an even band of earth
  const cut = (t, h) => { const p = pp(t); r('S', B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), corner([p.at(-1)[0], p.at(-1)[1] + h]), ...p.slice(1, -1).reverse().map(([x, y]) => [x, y + h]), corner([p[0][0], p[0][1] + h])]), 5) }
  // the far bank: a thin line of earth all round the outer side of the bend
  at('farbank', 0, 0, 1, 0, () => within(river, () => r('S', B('800,630! 900,640 1000,650 1100,670 1190,700 1260,790! 1204,800! 1170,776 1110,744 1040,722 960,706 880,692 800,664!'), 5))); ink(river, 5)
  { const t = pp('920,742 908,768 850,794 640,840 440,914 336,1006'), H = [2, 16, 24, 28, 32, 34]; r('S', B([corner(t[0]), ...t.slice(1, -1), corner(t.at(-1)), corner([t.at(-1)[0], t.at(-1)[1] + 34]), ...t.map(([x, y], i) => [x, y + H[i]]).slice(1, -1).reverse()]), 5) }; cut('764,966 850,1040 1080,1110 1330,1190 1530,1284', 34)
  inks(4, [[600, 858], [480, 910], [740, 822], [930, 1072], [1120, 1130], [1240, 1166], [1010, 1096]].map(([x, y]) => O([[x, y + 4], [x - 4, y + 12], [x + 3, y + 20]])))
  boulder(784, 1010, 124, 74, 'E', 'K');
  // thicket where the river comes out of the wood
  swell('G', [[620, 664, 36, 26], [676, 654, 48, 42], [600, 676, 40, 20], [662, 684, 56, 24]], 5)
  // trees by the water, each with its own growth
  const tree = (x, y, k, f, cs, heads, limbs) => at('tree', x, y, [k * f, k], 0, () => { const o = { step: 40 / k ** .5, h: 23 / k ** .5, w: 5, rows: 2 }; heads.filter(h => h[5]).forEach(([i, ...e]) => crown(cs[i], ...e.slice(0, 4), o)); solid('B', 5, ...limbs.map(([t, h]) => STEM(t, h)), B('-78,16! -48,-6 -36,-60 36,-60 46,-8 82,12! 46,8 16,22! -20,8 -46,20!')); inks(4, [O('-10,-20 -14,-90 -10,-160'), O('14,-10 12,-70 4,-130')]); heads.filter(h => !h[5]).forEach(([i, ...e]) => crown(cs[i], ...e.slice(0, 4), o)) })
  tree(1330, 760, .82, 1, ['G', 'M'], [[1, 100, -310, 120, 90], [0, -20, -390, 150, 110], [1, -120, -290, 104, 76]], [['0,10 6,-120 -6,-270', [40, 26, 18]], ['0,-150 60,-220 90,-270', [16, 12, 8]]])
  tree(1150, 706, .56, -1, ['M', 'G'], [[1, 60, -290, 110, 90, 1], [0, -40, -340, 130, 110]], [['0,10 -4,-120 0,-260', [56, 46, 40]]])
  // poplars far off on the left
  for (const [x, y, h, c] of [[470, 780, 430, 'G'], [590, 764, 340, 'M'], [350, 790, 340, 'M']]) { r('B', B([corner([x - 21, y - 84]), corner([x + 21, y - 84]), [x + 21, y - 20], corner([x + 38, y + 6]), [x, y + 2], corner([x - 38, y + 6]), [x - 21, y - 20]]), 4); r(c, PUFF(B([[x, y - h], [x + h * .13, y - h * .62], [x + h * .15, y - h * .3], [x + h * .06, y - 58], [x - h * .06, y - 58], [x - h * .15, y - h * .3], [x - h * .13, y - h * .62]]), 32, 12, 1), 5); inks(4, [[-.04, .3], [.04, .46], [-.02, .62]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .4, y - (b + .13) * h]]))) }
  // grass at the feet of the trees
  inks(4, [[304, 800], [396, 802], [424, 788], [516, 790], [546, 774], [636, 776], [1262, 778], [1404, 776], [1098, 718], [1204, 716]].flatMap(([x, y], i) => [-1, 0, 1].map(a => O([[x + a * 5, y], [x + a * 8, y - 12], [x + a * 15, y - 22 - i % 3 * 4 + Math.abs(a) * 6]]))))
  tufts(P('0,960 260,960 240,1100 0,1200'), 90, 24); tufts(P('1000,1000 1500,900 1500,1100 1240,1120'), 110, 26); tufts(P('1080,890 1240,860 1500,800 1500,960 1000,970'), 120, 20)
  boulder(864, 1122, 124, 74, 'E', 'K'); boulder(996, 1156, 130, 74, 'E', 'K')
  // the landing stage runs from the bank out over the water: planks across two beams, on posts that stand in the river
  { const A = [1236, 1096], C = [1404, 1140], N1 = [1104, 1300], N2 = [1330, 1362], mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], U = [0, .15, .31, .48, .65, .82, 1], post = (x, y0, y1, w, front) => bold(() => { r('B', B([corner([x - w, y0]), [x, y0 - 12], corner([x + w, y0]), corner([x + w, y1]), [x, y1 + 12], corner([x - w, y1])]), 5); if (front) inks(4, [L([[x - w * .3, y0 + 30], [x - w * .3, y1 - 24]])]) }, 3)
    inks(5, [O('1284,1470 1328,1490 1380,1470'), O('1060,1434 1106,1452 1160,1436'), lap(1200, 1470, 60, 9)])
    post(1172, 1236, 1330, 17); post(1360, 1300, 1420, 18)
    bold(() => { r('B', P([A, N1, [N1[0], N1[1] + 34], [A[0], A[1] + 26]]), 5); r('S', P([N1, N2, [N2[0], N2[1] + 36], [N1[0], N1[1] + 34]]), 5); r('B', P([N2, C, [C[0], C[1] + 26], [N2[0], N2[1] + 36]]), 5)
      U.slice(1).forEach((u, i) => r(i % 2 ? 'S' : 'O', P([mix(A, N1, U[i]), mix(C, N2, U[i]), mix(C, N2, u), mix(A, N1, u)]), 5)) }, 4)
    inks(4, U.slice(1).flatMap((u, i) => { const v = (u + U[i]) / 2, a = mix(A, N1, v), b = mix(C, N2, v); return [L([mix(a, b, .12), mix(a, b, .3)]), L([mix(a, b, .62 + i % 2 * .1), mix(a, b, .84)])] }))
    ink(L([N1, N2]), 9); post(1104, 1204, 1430, 22, 1); post(1328, 1262, 1466, 24, 1)
    inks(6, [1236, 1254].map(y => O([[1080, y], [1104, y + 10], [1128, y]]))); ink(O('1082,1246 1050,1286 1016,1270 992,1206'), 7) }
  skiff(736, 1290, 1.04, 'O', 'B', 'S', { rot: 2 }); inks(5, [lap(700, 1370, 250, 20), lap(860, 1406, 130, 16), lap(640, 1416, 120, 14)])
  swell('G', [[1440, 1108, 50, 40], [1500, 1080, 60, 60], [1490, 1130, 70, 40]], 5); tussock('G', 1222, 1112, .4, TUFT, 5)
  // reeds and yellow flags stand high before us
  const blade = (c, x, y, h, b, w) => r(c, BLADE(x, y, h, b, w), 6)
  const mace = (x, y, h, b) => { ink(O([[x, y], [x + b * .3, y - h * .5], [x + b, y - h]]), 9); at('mace', x + b, y - h, 1, b * .12, () => { ink(L('0,-124 0,-70'), 6); bold(() => r('B', RR(-25, -86, 50, 150, 24), 5), 2); inks(4, [O('-6,-60 -10,-20 -6,20')]) }) }
  mace(70, 1530, 760, 30); mace(330, 1540, 600, 60); mace(170, 1530, 920, -30)
  for (const [c, x, h, b, w] of [['G', 20, 800, -50, 104], ['M', 110, 720, -40, 104], ['G', 200, 760, 0, 104], ['M', 290, 600, 80, 104], ['G', 376, 470, 130, 104]]) blade(c, x, 1540, h, b, w); gone(() => { blade('G', 0, 1540, 300, 0, 60); blade('G', 0, 1540, 300, 0, 60) })
  // an iris: three standards close into a dome, three falls hang from under it, each with its beard
  const flag = (x, y, q, a, foot) => { ink(O([[x, y + 60 * q], [(x * 2 + foot) / 3 + 10, y + (1530 - y) * .5], [foot, 1530]]), 11); at('flag', x, y, q, a, () => bold(() => {
    for (const f of [-1, 1]) { const z = t => B(pp(t).map(([u, v], i, l) => i && i !== 5 ? [f * u, v] : corner([f * u, v]))); r('Y', z('6,2 62,-20 120,2 156,62 164,128 132,172 98,146 86,92 52,44'), 5); inks(4, ['30,0 82,8 122,56', '40,16 88,40 118,92', '58,-6 108,16 140,70'].map(t => O(pp(t).map(([u, v]) => [f * u, v])))) }
    r('O', B('0,14! -40,-40 -44,-120 0,-176! 44,-120 40,-40'), 5)
    r('Y', B('2,18! -56,-8 -96,-66 -92,-130 -44,-184! -24,-140 -14,-70'), 5); r('Y', B('-2,18! 56,-8 96,-66 92,-130 44,-184! 24,-140 14,-70'), 5)
    inks(4, ['-14,-4 -52,-60 -56,-126', '-34,-8 -74,-64 -76,-112', '14,-4 52,-60 56,-126', '34,-8 74,-64 76,-112'].map(t => O(t)))
    r('Y', B('-24,8! -34,60 -74,112 -66,172 0,214! 66,172 74,112 34,60 24,8! 0,-4'), 5); r('O', B('0,14! -15,40 -12,74 0,100! 12,74 15,40'), 5)
    inks(4, ['0,122 -2,150 0,180', '-24,96 -40,130 -38,160', '24,96 40,130 38,160'].map(t => O(t)))
  }, 3)) }
  const bud = (x, y, a, foot) => { ink(O([[x, y], [(x + foot) / 2 + 8, y + (1530 - y) * .5], [foot, 1530]]), 10); at('bud', x, y, 1, a, () => bold(() => { r('Y', B('0,-130! -30,-80 -20,-10! 20,-10! 30,-80'), 5); inks(4, [O('6,-116 -8,-70 4,-30')]); r('G', B('-24,-34! 0,-14 24,-34! 22,40 0,70 -22,40'), 5) }, 3)) }
  flag(214, 900, 1.0, -6, 200); bud(410, 1130, 14, 340);
  for (const [c, x, h, b, w] of [['M', 50, 360, -60, 100], ['G', 150, 420, -30, 100], ['M', 250, 330, 30, 100]]) blade(c, x, 1545, h, b, w); gone(() => blade('G', 0, 1540, 300, 0, 60))
  flag(400, 1300, .8, 6, 392); for (const [c, x, h, b, w] of [['G', 330, 170, -40, 70], ['M', 440, 160, 60, 66]]) blade(c, x, 1545, h, b, w)
  for (const [c, x, h, b, w] of [['M', 1430, 200, -50, 50], ['G', 1500, 330, -60, 58], ['G', 1390, 120, -50, 46], ['M', 1470, 230, 30, 52]]) blade(c, x, 1545, h, b, w)
}),
scene('rockarch', 'Sandstone Arch', () => {
  bg('K'); r('Y', E(790, 850, 170), 5); pen(4, () => { swell('S', [[156, 190, 57, 42], [230, 152, 76, 61], [324, 173, 65, 48], [208, 213, 105, 25], [334, 213, 88, 25]], 4); r('S', B('1130,150! 1260,110 1380,130 1520,100! 1520,146! 1390,170 1250,160'), 4) })
  r('L', P(rough('-20,880 90,870 130,800 300,790 330,860 560,880 700,890 850,870 1010,880 1180,880 1520,850', 6, 50).concat([[1520, 1200], [-20, 1200]])), 4); r('Y', land0('-10,1010 400,980 800,1000 1200,970 1510,1000'), 5)
  // seen through the arch: two buttes on their slopes of rubble, and the trail that leads to them
  at('far', 0, 0, 1, 0, () => {
    r('S', B('690,1010! 740,1050 700,1100 600,1160 560,1270! 800,1270! 790,1180 850,1110 830,1050 740,1004!'), 5); inks(4, ['724,1120 690,1170 680,1220', '780,1070 780,1110 750,1150'].map(t => O(t)))
    for (const [x, y, k] of [[960, 1024, 1], [570, 1016, .74]]) at('butte', x, y, k, 0, () => {
      r('S', P('-130,0 -96,-54 -70,-92 74,-92 96,-60 140,0'), 5); r('O', P(k < 1 ? '-60,-86 -64,-170 -56,-262 -22,-280 -10,-196 14,-190 24,-232 52,-226 62,-86' : '-78,-86 -82,-150 -70,-226 -20,-240 40,-236 72,-218 76,-150 84,-86'), 5)
      inks(4, [L('-34,-206 -38,-150 -32,-116'), ...(k < 1 ? [] : [L('10,-206 6,-160')]), L('40,-196 44,-150 40,-112'), L('-60,-66 -78,-34'), L('0,-70 -4,-30'), L('56,-66 76,-34')]) })
    for (const [x, y, q] of [[520, 1120, 40], [930, 1130, 44], [1010, 1080, 34]]) r('G', B([corner([x - q, y]), [x - q * .7, y - q * .6], [x, y - q * .9], [x + q * .7, y - q * .6], corner([x + q, y]), [x, y + q * .16]]), 5)
  })
  // the arch
  const outer = '-10,1270 90,1120 110,940 190,800 170,640 280,500 330,380 520,290 700,300 860,240 1060,300 1190,420 1330,520 1340,690 1420,830 1390,980 1440,1110 1530,1270', inner = '1050,1260 1110,1130 1080,1000 1110,860 1050,730 930,620 800,570 660,590 540,680 460,820 480,960 450,1110 530,1260'
  const all = P([...rough(outer, 13, 62), ...rough(inner, 10, 56)]); bold(() => r('R', all), 7)
  const edges = [...all]
  within(all, () => { const band = (c, a, b) => { const z = P([...rough(a, 9, 70), ...rough(b, 9, 70)]); edges.push(...z); r(c, z, 5) }
    band('O', '-20,560 200,600 420,560 640,500 860,480 1060,540 1300,600 1520,570', '1520,470 1280,500 1080,430 860,370 640,390 420,460 200,500 -20,470')
    band('O', '-20,860 200,850 520,880', '520,780 220,740 -20,760'); band('O', '-20,1110 200,1100 520,1130', '520,1030 200,1000 -20,1010'); band('O', '1000,830 1250,800 1520,830', '1520,720 1250,700 1000,720'); band('O', '1000,1090 1250,1070 1520,1110', '1520,990 1250,960 1000,980') })
  ink(all, 7)
  // cracks start at an edge of a layer, run into it and fork once; they end inside it: [x, y near the edge, 1 down or -1 up, length, side of the fork]
  forks(edges, [[520, 290, 88, 62, 1], [860, 240, 88, 82, -1], [1120, 340, 88, 60, 1], [420, 470, 88, 62, -1], [800, 370, 88, 64, 1], [1200, 480, 88, 60, -1], [250, 590, 88, 90, 1], [1250, 700, -88, 92, 1], [250, 740, 88, 60, 1], [1310, 700, 88, 60, -1], [420, 860, 88, 82, -1], [1220, 810, 88, 96, 1], [1330, 970, 88, 62, -1], [1400, 1100, 88, 70, -1]])
  short(edges, () => within(all, () => inks(4, ['640,300 740,292', '620,450 700,436 760,432', '960,440 1040,460', '1150,760 1230,750', '320,690 400,684', '330,800 420,812', '1300,890 1380,884', '1110,1020 1200,1026'].map(t => L(rough(t, 5, 44))))), 16)
  // fallen blocks, ground
  r('S', HILL('-10,1230 300,1250 640,1230 1000,1255 1510,1220', 200, 6, 0), 6)
  inks(4, ['-10,1300 160,1286 330,1300', '700,1300 860,1288 1000,1300', '560,1360 760,1346 960,1362', '900,1430 1040,1420 1140,1430'].map(t => O(t))); for (const [x, y, w] of [[640, 1330, 60], [880, 1390, 54], [1090, 1410, 54], [760, 1300, 44]]) r('E', B([[x - w / 2, y], [x - w * .3, y - w * .5], [x + w * .2, y - w * .56], [x + w / 2, y], [x, y + w * .14]]), 5)
  crag('R', [[400, 1330], [410, 1240], [470, 1180], [560, 1190], [620, 1250], [630, 1330]], [['O', [[390, 1260], [480, 1240], [560, 1250], [640, 1270], [640, 1150], [390, 1150]]]], [[[480, 1240], [490, 1310]], [[560, 1250], [550, 1310]]], { b: 3 }); crag('R', [[950, 1320], [960, 1240], [1030, 1200], [1110, 1220], [1150, 1320]], [['O', [[940, 1270], [1040, 1250], [1160, 1270], [1160, 1170], [940, 1170]]]], [[[1040, 1250], [1050, 1310]]], { b: 3 })
  // the near ground: one shelf of sandstone in steps, with the plants rooted in its cracks
  crag('S', [[-30, 1410], [140, 1390], [330, 1410], [470, 1450], [660, 1460], [850, 1430], [1010, 1390], [1200, 1370], [1360, 1390], [1530, 1370], [1530, 1540], [-30, 1540]], [['O', [[-30, 1480], [200, 1470], [420, 1510], [700, 1520], [900, 1490], [1080, 1450], [1300, 1440], [1530, 1450], [1530, 1560], [-30, 1560]]]], [[[660, 1460], [680, 1516]], [[850, 1430], [870, 1490]], [[1010, 1390], [1020, 1460]], [[470, 1450], [450, 1510]], [[1080, 1450], [1100, 1530]]], { b: 4, step: 60 })
  // prickly pear: egg-shaped pads that grow from the rim of the one below
  at('pear', 235, 1440, 1.1, 0, () => {
    const pad = (x, y, a, l, w, c) => { const g = (u, v) => { const p = pol(x, y, u * l, a), n = a * PI / 180; return [p[0] - sin(n) * v * w, p[1] + cos(n) * v * w] }; bold(() => r(c, B([g(0, -.13), g(.3, -.42), g(.66, -.5), g(.94, -.28), g(1, 0), g(.94, .28), g(.66, .5), g(.3, .42), g(0, .13)]), 6), 3); inks(4, [[.3, 0], [.5, -.26], [.52, .24], [.74, 0], [.8, -.28], [.8, .26]].flatMap(([u, v]) => { const [X, Y] = g(u, v); return [L([[X - 6, Y - 6], [X + 6, Y + 6]]), L([[X + 6, Y - 6], [X - 6, Y + 6]])] })) }
    const flower = (x, y, a, k) => at('bloom', x, y, k, a, () => bold(() => { r('Y', B('-26,0! -44,-30 -34,-62! -16,-44 0,-72! 16,-44 34,-62! 44,-30 26,0! 0,8'), 5); inks(4, [O('-14,-36 -10,-16 -6,-4'), O('14,-36 10,-16 6,-4')]) }, 2))
    pad(-150, -20, -122, 150, 112, 'M'); pad(170, -10, -58, 150, 112, 'M'); pad(-64, -150, -124, 144, 104, 'M'); pad(70, -160, -52, 150, 104, 'G'); pad(-2, -190, -92, 164, 114, 'M'); pad(-52, -330, -114, 104, 80, 'G')
    pad(-90, 50, -146, 170, 124, 'G'); pad(96, 50, -36, 170, 124, 'G'); pad(0, 60, -90, 270, 210, 'G')
    flower(-150, -270, -36, 1); flower(166, -280, 38, 1); flower(36, -356, 12, 1); flower(-96, -426, -18, .9)
  })
  // an agave, its spears one behind the other
  bold(() => [[-166, 200, 24], [-14, 200, -24], [-146, 250, 16], [-34, 250, -16], [-124, 280, 10], [-56, 270, -12], [-104, 300, 6], [-76, 290, -4], [-138, 170, 30], [-44, 170, -30], [-92, 200, 0]].forEach(([a, l, b], i) => { r(i % 2 ? 'M' : 'G', LF(1300, 1480, a, l, 72, b, .34), 6); ink(O(SPINE(1300, 1480, a, l * .8, b).slice(3)), 4) }), 3)
  inks(6, [[560, 150, 1.1], [670, 200, .9]].map(([x, y, k]) => O([[x - 50 * k, y - 14 * k], [x - 22 * k, y - 26 * k], [x, y], [x + 22 * k, y - 26 * k], [x + 50 * k, y - 14 * k]])))
}),
scene('mistypines', 'Misty Pines', () => {
  bg('K'); r('Y', E(560, 300, 130), 5)
  pen(4, () => { r('L', land0('-20,470 160,390 330,440 520,350 760,440 1000,380 1230,300 1520,400')); inks(4, ['190,410 240,450 220,490', '530,370 570,430 540,480', '1240,320 1290,380 1270,440'].map(t => O(t))) })
  // mist: long soft bands that fill the hollows between the ridges from one edge of the page to the other
  const mist = (t, h, u, marks) => { const p = pp(t), q = pp(u); r('S', [['M', ...p[0]], ...p.slice(1).map(([x, y], i) => { const [a, b] = p[i], w = x - a; return ['C', a + w * .16, b - h, x - w * .22, y - h * 1.1, x, y] }), ['L', ...q.at(-1)], ...O(q.toReversed()).slice(1), ['Z']], 4); inks(4, marks.map(z => O(z))) }
  r('E', SPIRES('-20,562 200,524 420,560 680,540 900,574 1180,522 1520,560', 52, 84), 4)
  mist('-60,612 250,606 460,618 690,600 1010,616 1200,604 1530,610', 34, '-30,760 200,760 460,760 760,760 1050,760 1300,760 1530,760', ['470,622 590,612 690,630', '940,640 1060,626 1170,636'])
  r('L', SPIRES('-20,734 240,750 480,716 760,736 1040,710 1300,736 1520,716', 82, 150), 5)
  // the lake, its far shore under the mist
  r('U', land0('-20,850 1520,850'), 5)
  mist('-40,800 180,790 480,804 640,792 960,806 1150,790 1420,800 1560,796', 40, '-30,872 180,888 420,868 700,892 960,870 1240,890 1530,874', ['470,832 570,820 660,834', '930,824 1030,814 1130,830'])
  ripples(P('420,910 1130,910 1130,1180 420,1180'), 930, 1190, 40, 90, 4, 16)
  // a rocky islet with three pines of its own, and what the water gives back of it
  gone(() => tiers(880, 1010, 280, { n: 2, k: .27, c: 'M', c2: 'G', w: 5 }));
  // an old pine leans out over the water, its needles in flat cushions
  at('leaner', 0, 0, 1, 0, () => { bold(() => solid('B', 0, STEM('880,1010 890,930 920,860 956,800', [17, 14, 12, 9]), STEM('904,900 860,850 840,820', [10, 8, 6])), 4); for (const [c, x, y, a, b] of [['M', 838, 806, 62, 36], ['G', 936, 772, 70, 42]]) { r(c, PUFF(E(x, y, a, b), 32, 15, 0), 5); inks(4, [EDGE([[x - a * .5, y + 6], [x, y - 8], [x + a * .5, y + 6]], 26, 11, 0)]) } })
  tiers(720, 962, 390, { n: 4, k: .24, c: 'G', c2: 'M', w: 5, trunk: .05, foot: .1 })
  crag('E', [[560, 1040], [590, 1000], [650, 986], [720, 978], [800, 992], [880, 986], [950, 1010], [986, 1040]], [['S', [[540, 1000], [600, 1006], [690, 1012], [780, 1008], [880, 1014], [1000, 1010], [1000, 900], [540, 900]]]], [[[690, 1012], [684, 1036]], [[880, 1014], [890, 1036]]], { step: 40, amp: 5, w: 5, b: 2 })
  inks(5, [lap(770, 1056, 230, 14), lap(700, 1082, 110, 10), lap(870, 1092, 90, 9)])
  // the near shore with the great spruces, rooted behind rises of grass
  tiers(1084, 1235, 690, { n: 7, k: .12, c: 'M', c2: 'G' }); tiers(1416, 1300, 1116, { n: 8, k: .2, c: 'G', c2: 'M', w: 7 })
  gone(() => tiers(400, 1235, 600, { n: 5, k: .25, c: 'M', c2: 'G' }))
  // a young spruce between the old ones
  gone(() => at('snag', 376, 1240, 1, 0, () => { gone(() => r('B', E(0, 0, 9)))
    for (const [c, y, W, d] of [['M', 0, 118, 112], ['G', -98, 94, 104], ['M', -190, 64, 92]]) { r(c, TIER(0, y, W, d), 6); inks(4, [-.5, -.2, .12, .42].map(a => O([[a * W * .7, y - d * (.62 - Math.abs(a) * .3)], [a * W * .85, y - d * .4], [a * W, y - d * .2]]))) } }))
  gone(() => oldFir(140, 1262, [[0, 250, 236, 160], [140, 214, 262, 156], [292, 240, 190, 146], [418, 176, 214, 140], [556, 190, 146, 132], [670, 126, 156, 122], [782, 122, 92, 112], [874, 70, 84, 96]]))
  at('left', 0, 0, 1, 0, () => tiers(126, 1296, 994, { n: 6, k: .25, c: 'G', c2: 'M', w: 7 }))
  r('G', HILL('-20,1240 200,1216 420,1210 560,1250 740,1290 920,1270 1060,1210 1280,1220 1520,1240', 44, 40, 2, 1530, .1), 6)
  tufts(P('200,1290 400,1290 400,1390 200,1390'), 110, 34); tufts(P('1230,1290 1330,1290 1330,1350 1230,1350'), 110, 34)
  // a dead tree stands on the shore, its roots in the grass
  at('deadtree', 436, 1250, 1, 0, () => { bold(() => solid('E', 0, STEM('0,6 -5,-240 6,-430 0,-560', [27, 21, 16, 12]), P('-12,-540 -14,-622 -4,-584 3,-650 8,-590 17,-618 12,-540'), STEM('4,-380 52,-420 86,-486 96,-560', [14, 12, 9, 3]), STEM('-2,-270 -48,-312 -78,-376 -80,-436', [15, 12, 9, 3]), B('-92,24! -48,-6 -29,-70 28,-70 46,-10 96,22! 52,14 22,30! -8,12 -42,32!')), 4)
    // twigs, bare and thin
    inks(7, ['84,-462 108,-474 126,-506', '82,-516 70,-542 68,-574', '-78,-352 -102,-366 -112,-394', '-16,-478 -36,-498 -42,-530'].map(t => O(t)))
    inks(4, ['-10,-40 -15,-130 -8,-200', '10,-90 10,-190 4,-250', '-5,-280 2,-370 4,-440'].map(t => O(t))) })
  // a fallen log across the shore, with the toadstools it feeds
  const capB = (x, y, q, a, c = 'Y') => at('cap', x, y, q, a, () => bold(() => { r('S', B('-27,8! -20,-40 -22,-86! 22,-86! 20,-40 30,8! 0,14')); r(c, B('-78,-74! -56,-122 0,-146 56,-122 78,-74! 0,-58')); at('spots', 0, 0, 1, 0, () => [[-32, -94], [24, -106]].forEach(([u, v]) => r('S', E(u, v, 20, 17), 5))) }, 3))
  at('log', 806, 1392, 1, -3, () => {
    bold(() => { r('B', B('150,-56! 168,-100 190,-132! 214,-146 246,-118! 228,-90 226,-54!'), 5); r('B', B('-330,-74! -100,-82 140,-66 370,-66 416,-46 432,-2 418,40 372,62 100,68 -120,76 -330,74!'), 6); r('S', E(-330, 0, 52, 75), 6) }, 5); inks(4, [O('-352,-20 -336,-42 -314,-26 -310,8 -326,38 -350,30'), O('-334,-8 -326,-2 -330,10')])
    inks(4, ['-250,-46 -120,-54 20,-42', '262,-34 320,-38 380,-34', '-248,-6 -190,-12 -130,-8', '270,2 320,6 384,0', '-250,36 -190,42 -120,36', '262,40 310,38 360,34', '186,-62 200,-96 216,-116'].map(t => O(t)))
    r('M', B('-210,-79! -140,-102 -60,-104 30,-92 90,-68! 60,-44 40,-60 10,-30 -30,-56 -70,-34 -110,-60 -150,-42 -180,-62'), 5)
  })
  capB(800, 1500, .9, -8); capB(960, 1498, 1.05, 6)
  tufts(P('440,1450 780,1460 780,1500 440,1500'), 110, 32)
  // fern on the left, its fronds from one root; on the right a high tussock
  fernSA('Y', 'M', '40,1620 160,1480 330,1396', 6, 124); fernSA('M', 'Y', '30,1620 40,1420 130,1200', 8, 160)
  tussock('M', 1420, 1520, 1.6, [[-92, 74], [-66, 128], [-26, 156], [16, 170], [62, 128], [100, 84]], 6)
}),
scene('lavenderfields', 'Fields of Provence', () => {
  bg('K'); r('O', E(300, 220, 96), 5); pen(4, () => { swell('S', [[1060, 190, 60, 46], [1130, 150, 74, 60], [1220, 176, 66, 50], [1100, 214, 90, 28], [1230, 216, 90, 28], [1310, 200, 50, 30]], 4) })
  pen(4, () => { r('L', land0('-10,520 200,440 420,400 620,460 900,410 1200,450 1510,380')); r('M', land0('-10,600 260,540 560,560 900,520 1240,560 1510,520')); inks(4, ['100,520 220,476 320,470', '900,470 1010,450', '1300,470 1420,440'].map(t => O(t))) })
  // farmhouse and cypresses
  const cyp = (x, y, h, c = 'G') => { const s = PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .13, y - h * .2], [x + h * .04, y], [x - h * .04, y], [x - h * .13, y - h * .2], [x - h * .1, y - h * .6]]), 34, 12, 1); r(c, s, 5); inks(4, [[-.04, .3], [.03, .5], [-.02, .66], [.05, .22], [-.05, .14]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) }
  cyp(1210, 640, 330); cyp(1310, 646, 270)
  home('mas', 760, 660, 1, { w: 170, h: 150, d: 290, p: 84, e: 16, o: 24, c: 'S', c2: 'P', roof: 'O', t: 22, contour: 4 }, ({ on }) => {
    r('L', Q(26, -112, 30, 62), 5); r('L', Q(114, -112, 30, 62), 5); r('K', Q(56, -112, 58, 62), 5); r('L', ARCH(64, -196, 44, 46), 5)
    r('O', P([on(.4, 0), on(.4, 82), on(.47, 100), on(.55, 100), on(.62, 82), on(.62, 0)]), 5); for (const u of [.1, .74]) { r('K', P([on(u, 52), on(u + .16, 52), on(u + .16, 112), on(u, 112)]), 5) }
  })
  inks(4, [.12, .24, .36, .48, .6, .72, .84, .95].map(u => L([[760 + 85 + 290 * u + 16, 660 - 252 - 16 * u + 12], [760 + 85 + 290 * u + 84, 660 - 252 - 16 * u + 98]])))
  cyp(700, 666, 230); swell('U', [[1230, 640, 40, 30], [1290, 634, 50, 40], [1360, 644, 46, 30]], 5)
  // the field: every row a chain of round bushes, larger and further apart towards us, their crowns bristling with a few plump spikes
  r('Y', land0('-10,690 400,660 800,664 1510,676'), 5)
  // one form for every bush, the same from the front to the horizon, only smaller: rows shrink without a break
  const abs = Math.abs, rowSA = (vx, bx, c, c2) => { const D = []; let y = 688; while (y < 1720) { const u = (y - 676) / 850, q = (abs(bx - vx) > 700 ? 18 : 12) + 110 * u, x = vx + (bx - vx) * u; if (x > -170 && x < 1670) D.push([x, y + q * .3, q]); y += q * 1.12 / hypot(1, (bx - vx) / 850 * .8) }
    const far = D.filter(d => d[2] <= 46), near = D.filter(d => d[2] > 46); if (far.length) { solid(c, 4, ...far.map(q => cushSA(...q)), P([...far.map(([x, y, q]) => [x - q * .7, y - q * .4]), ...far.map(([x, y, q]) => [x + q * .7, y + q * .1]).reverse()])); inks(4, far.map(q => cushSA(...q, true))) }
    near.forEach(([x, y, q], i) => { bold(() => r(i % 2 ? c : c2, cushSA(x, y, q), 5), q > 70 ? 1 : 0); inks(4, (q > 72 ? [[-52, .5], [-18, .62], [14, .4], [42, .62]] : [[-30, .6], [24, .62]]).map(([g, l]) => L([pol(x, y, q * l * .7, g - 90), pol(x, y, q * (l + .1), g - 90)]))) }) }
  gone(() => { rowSA(1170, 2750, 'P', 'L'); rowSA(470, -470, 'L', 'P'); rowSA(1030, 1970, 'L', 'P'); rowSA(610, 270, 'P', 'L'); rowSA(890, 1230, 'P', 'L'); rowSA(750, 750, 'L', 'P') })
  // a bush: a green cushion below, out of it the flower heads stand up like the quills of a hedgehog; the next one hides its foot
  const ears = (x, y, q, k = 1) => Array.from({ length: 7 }, (_, i) => { const d = (i - 3) / 3; return [x + d * q * .66, y - q * .34 * (1 - d * d), -90 + d * 46, q * (.84 - .2 * Math.abs(d)) * k] })
  const quills = (x, y, q) => J(E(x, y - q * .12, q * .78, q * .5), ...ears(x, y, q).map(([a, b, g, l]) => PET(a, b, g, 0, l, q * .36, .6)))
  const row5 = (vx, bx) => at('row', 0, 0, 1, 0, () => { const D = []; let y = 690; while (y < 1760) { const u = (y - 676) / 850, q = 15 + 112 * u; D.push([vx + (bx - vx) * u, y + q * .4, q]); y += q * 1.24 }
    const far = D.filter(d => d[2] < 60), near = D.filter(d => d[2] >= 60); solid('P', 4, ...far.map(q => quills(...q)), P([...far.map(([x, y, q]) => [x - q * .5, y - q * .1]), ...far.map(([x, y, q]) => [x + q * .5, y - q * .1]).reverse()])); inks(4, far.filter(q => q[2] > 24).flatMap(([x, y, q]) => [-.3, 0, .3].map(d => L([[x + d * q, y - q * .2], [x + d * q * 1.2, y - q * .5]]))))
    near.forEach(([x, y, q]) => { bold(() => { solid('P', 5, quills(x, y, q)); r('G', cushSA(x, y + q * .44, q * .66), 5) }, q > 70 ? 1 : 0); inks(4, ears(x, y, q).map(([a, b, g, l]) => L([pol(a, b, l * .42, g), pol(a, b, l * .78, g)]))) }) })
  gone(() => row5(750, 750))
  // a bush of lavender: a round heap with flower spikes all round its top. In a row each stands before the last one and hides its foot, so that a row is one long bristling hedge
  const vary = i => { const v = sin(i * 12.9898) * 43758.5453; return v - Math.floor(v) }
  const spikesB = (x, y, q, i) => { const n = q < 44 ? 3 : q < 68 ? 5 : q < 86 ? 7 : 9, lean = 20 * vary(i) - 10; return Array.from({ length: n }, (_, j) => { const d = (j - (n - 1) / 2) / ((n - 1) / 2), g = -90 + d * 66 + lean * (1 - .5 * Math.abs(d)) + 6 * vary(i + j * 7) - 3; return [g, q * (1.08 + .3 * vary(i * 3 + j * 5) - .2 * Math.abs(d))] }).map(([g, l]) => [...pol(x, y - q * .22, l * .3, g), g, l * .84]) }
  const bushB = (x, y, q, i) => J(E(x, y - q * .3, q * .84, q * .62), ...spikesB(x, y, q, i).map(([u, v, g, l]) => PET(u, v, g, 0, l, q * (q < 44 ? .6 : q < 68 ? .46 : q < 86 ? .34 : .27), .62)))
  const field = land0('-10,690 400,660 800,664 1510,676')
  // a round bush that does not rise over the horizon
  const rim = lines(field)[0].slice(0, 60), edgeAt = x => { const i = rim.findIndex((q, j) => rim[j + 1] && q[0] <= x && rim[j + 1][0] >= x); if (i < 0) return 0; const [a, b] = [rim[i], rim[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1) }
  const low = (x, y, a, b) => P(Array.from({ length: 24 }, (_, i) => pol(0, 0, 1, i * 15)).map(([u, v]) => [x + u * a, max(y + v * b, edgeAt(x + u * a) + 1)]))
  // the outer rows end behind the flowers in front
  const ends = { '-6': 150, '-5': 170, '-4': 250, '-3': 250, '-2': 180, 2: 1330, 3: 1390, 4: 1310, 5: 1380, 6: 1385 }
  const rowB = k => { const D = [], on = y => { const u = (y - 664) / 850; return [750 + k * (62 + 238 * u), 25 + 92 * u] }; let y = 658, i = k * 31 + 400; while (y < 1720) { const [x, q] = on(y); if (k < 0 ? x > (ends[k] ?? 60) : x < (ends[k] ?? 1440)) D.push([x, y + q * .5, q, i++]); y += q * (q < 60 ? .92 : 1.06) }
    const cut = [54, 50, 47, 42, 47, 52, 42][abs(k)], far = D.filter(d => d[2] < cut), near = D.filter(d => d[2] >= cut), c = k % 2 ? 'L' : 'P'
    // at the horizon the bushes are too small to be told apart: the hedge is one area with the same crowns drawn into it
    solid(c, 3, ...far.map(([x, y, q, i]) => q < 40 ? low(x, y - q * .36, q * (.76 - .024 * abs(k)), q * (.6 - .016 * abs(k))) : bushB(x, y, q * .84, i)), ...far.slice(1).map(([x, y, q], j) => { const [u, v, w] = far[j]; return low((x + u) / 2, (y + v) / 2 - (q + w) * .18, q * (.64 - .012 * abs(k)), q * (.5 - .012 * abs(k))) }))
    inks(4, far.slice(2, -1).filter(d => d[2] > 30).flatMap(([x, y, q]) => [-34, 0, 34].map(g => L([pol(x, y - q * .2, q * .24, g - 90), pol(x, y - q * .2, q * .56, g - 90)]))))
    near.forEach(([x, y, q, i], j) => { const paint = f => q < 60 ? at('bushlet', 0, 0, 1, 0, f) : f(); paint(() => bold(() => solid(j % 2 ? c : c === 'L' ? 'P' : 'L', 5, bushB(x, y, q, i)), q > 70 ? 1 : 0)); inks(4, spikesB(x, y, q, i).filter((_, n) => q >= 66 || q > 55 && n % 2).map(([u, v, g, l]) => L([pol(u, v, l * (q < 66 ? .5 : .36), g), pol(u, v, l * .76, g)]))) }) }
  for (const k of [-6, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) at('hedge', 0, 0, 1, 0, () => rowB(k))
  // lavender close to us, every stem with its own lean and height
  const leafB = (x, h, b, w, c) => { bold(() => r(c, LF(x, 1560, -90 + b * .2, h, w, b, .35), 5), 2) }
  spikeSA(46, 1210, 1.2, -8, 90, 7, 'L', 'U'); spikeSA(228, 1180, 1.2, 7, 190, 8, 'U', 'L'); spikeSA(130, 1000, 1.34, -3, 146, 9, 'L', 'U')
  // the foliage they rise from: one dense tuft on each side, a few leaves of it in front
  const clump = (x, list) => at('clump', 0, 0, 1, 0, () => bold(() => solid('G', 5, ...list.map(([u, h, b]) => LF(x + u, 1570, -90 + b * .3, h, 62, b, .4)), E(x, 1540, 170, 130)), 3))
  clump(130, [[-120, 330, -20], [-60, 400, -10], [0, 440, 8], [60, 390, 14], [110, 330, 34], [150, 250, 60]])
  leafB(60, 240, -40, 46, 'M'); leafB(250, 230, 50, 46, 'M'); leafB(160, 300, 14, 50, 'M')
  spikeSA(1366, 1220, 1.16, -7, 1400, 7, 'U', 'L'); spikeSA(1440, 1010, 1.34, 4, 1430, 9, 'L', 'U'); 
  clump(1420, [[-140, 270, -56], [-90, 340, -30], [-30, 400, -8], [30, 430, 8], [90, 360, 24]]); leafB(1330, 250, -46, 46, 'M'); leafB(1430, 280, 24, 50, 'M')
}),
scene('snowvalley', 'Snow Village', () => {
  bg('U'); for (const [x, y, q, m] of [[110, 150, 50, 0], [400, 90, 40, 1], [900, 150, 34, 2], [1370, 110, 50, 1], [560, 220, 28, 2], [1010, 60, 30, 0], [270, 230, 24, 2]]) inks(5, [0, 60, 120].flatMap(a => [L([pol(x, y, q, a + m * 15), pol(x, y, q, a + m * 15 + 180)]), ...(m === 2 ? [] : [a, a + 180].flatMap(b => { b += m * 15; const p = pol(x, y, q * (m ? .5 : .62), b); return [L([p, pol(...p, q * .38, b + 50)]), L([p, pol(...p, q * .38, b - 50)])] }))]))
  mount(1150, 700, 1100, 500, 'L', 'L', 'S', { cap: .5, whole: 1 }); mount(260, 700, 900, 400, 'L', 'L', 'S', { cap: .5, whole: 1 })
  r('G', SPIRES('-10,690 300,650 700,690 1100,650 1510,680', 58, 100), 5); r('M', land0('-10,700 300,664 700,700 1100,664 1510,690'), 5)
  const win = (x, y, w = 46, h = 54) => { r('Y', Q(x - w / 2, y, w, h), 5); bold(() => r('S', RR(x - w / 2 - 8, y + h - 2, w + 16, 12, 5), 3), 0) }
  const smoke = (x, y) => r('M', B([corner([x - 9, y + 8]), [x - 26, y - 34], [x - 8, y - 70], [x - 22, y - 112], [x + 10, y - 150], [x + 50, y - 138], [x + 48, y - 104], [x + 30, y - 88], [x + 34, y - 52], [x + 12, y - 24], corner([x + 11, y + 8])]), 5)
  // the church on the hill
  at('church', 720, 770, 1.1, 0, () => {
    home('nave', -20, 0, 1, { w: 120, h: 110, d: 220, p: 84, e: 8, c: 'O', c2: 'O', roof: 'S', t: 26, lw: 5 }, ({ on }) => { for (const u of [.24, .52, .8]) r('Y', B([on(u - .06, 24), on(u - .06, 74), on(u, 92), on(u + .06, 74), on(u + .06, 24)].map((q, i) => i === 1 || i === 2 || i === 3 ? q : Object.assign(q, { corner: true }))), 5) })
    bold(() => { r('O', Q(-70, -280, 104, 280)); r('R', P('-86,-272 -18,-440 50,-272')) }, 4); r('S', B('-60,-330! -18,-440! 24,-330! 6,-346 -14,-330 -36,-350'), 5); ink(L('-18,-440 -18,-486'), 7); ink(L('-34,-468 -2,-468'), 7); r('Y', E(-18, -222, 27), 5); inks(4, [L('-18,-222 -18,-240'), L('-18,-222 -6,-216')]); r('B', ARCH(-46, -84, 56, 84), 5); r('Y', ARCH(-36, -176, 36, 60), 5)
  })
  r('M', land0('-10,790 250,740 520,790 800,780 1100,770 1510,760'), 5)
  // houses, each its own
  home('inn', 90, 910, 1, { w: 180, h: 130, d: 190, p: 120, e: 14, c: 'R', c2: 'R', roof: 'S', t: 34 }, ({ on, front }) => { win(50, -110); r('B', ARCH(68, -50, 44, 50), 5); win(90, -186, 42, 48); r('Y', P([on(.2, 40), on(.44, 40), on(.44, 94), on(.2, 94)]), 5); r('Y', P([on(.6, 40), on(.84, 40), on(.84, 94), on(.6, 94)]), 5) })
  r('B', Q(330, 612, 46, 80), 5); r('S', B('322,620! 330,596 352,588 378,598 384,620!'), 5); smoke(352, 574)
  home('mill', 1090, 890, 1, { w: 150, h: 120, d: 210, p: 86, e: 12, c: 'O', c2: 'O', roof: 'S', t: 32 }, ({ on }) => { win(75, -116, 48, 54); r('B', Q(24, -52, 44, 52), 5); r('Y', P([on(.18, 36), on(.4, 36), on(.4, 88), on(.18, 88)]), 5); r('Y', P([on(.6, 36), on(.82, 36), on(.82, 88), on(.6, 88)]), 5) })
  at('tall', 480, 930, 1, 0, () => { bold(() => { r('Y', P('-84,0 -84,-200 0,-300 84,-200 84,0')); r('S', B('-116,-176! 0,-330! 116,-176! 96,-160 70,-190 40,-216 0,-272! -40,-216 -70,-186 -96,-158')) }, 4); inks(5, [L('-80,-104 80,-104'), L('-84,-104 -44,0'), L('84,-104 44,0')]); win(-42, -176, 40, 52); win(42, -176, 40, 52); r('B', ARCH(-24, -78, 48, 78), 5) })
  r('M', land0('-10,930 300,915 640,940 1000,915 1510,900'), 6)
  // the lane winds down past the fence
  const lane = B('610,940! 690,940! 740,1030 860,1080 910,1160 890,1260 930,1380 1010,1520! 440,1520! 480,1380 600,1260 700,1180 670,1110 600,1040'); r('S', lane, 6); inks(4, ['660,1010 700,1050 760,1088', '800,1150 790,1190 750,1230'].map(t => O(t)))
  inks(4, ['1100,1010 1200,1000 1310,1010'].map(t => O(t)))
  // on the right: a fence whose rails run from post to post, the street lamp before it, a snowed-up spruce
  const P0 = [[1040, 1144, 100], [1150, 1172, 130], [1262, 1206, 146], [1392, 1262, 168], [1545, 1346, 196]]
  P0.slice(0, -1).forEach(([x, y, h], i) => { const [u, v, g] = P0[i + 1]; for (const k of [.34, .74]) { r('B', P([[x, y - h * k - h * .13], [u, v - g * k - g * .13], [u, v - g * k + g * .13], [x, y - h * k + h * .13]]), 5) } })
  bold(() => P0.forEach(([x, y, h]) => { const w = h * .17; r('B', P([[x - w, y + 10], [x - w, y - h], [x + w, y - h], [x + w, y + 10]]), 5); r('S', B([corner([x - w * 1.25, y - h + 10]), [x - w * .9, y - h - 18], [x, y - h - 28], [x + w * .9, y - h - 18], corner([x + w * 1.25, y - h + 10]), [x + w * .3, y - h + 4], [x - w * .4, y - h + 14]]), 5); if (x > 1100) r('S', B([corner([x - w * 2.6, y + 16]), [x - w * 1.5, y - 4], [x, y - 15], [x + w * 1.5, y - 2], corner([x + w * 2.8, y + 18]), [x, y + 27]]), 5) }), 2)
  at('lamp', 1040, 1362, 1.5, 0, () => {
    bold(() => { r('G', P('-18,10 -15,-236 15,-236 18,10')); r('G', B('-40,20! -34,-20 -20,-34 20,-34 34,-20 40,20!')); r('G', RR(-26, -150, 52, 22, 9)) }, 3)
    // the head: a tapering box of three panes in a frame, a hipped lid, a ball on top
    bold(() => { r('G', P('-34,-250 34,-250 26,-228 -26,-228')); r('Y', P('-54,-352 54,-352 36,-250 -36,-250')); r('G', P('-74,-350 -30,-430 30,-430 74,-350')); r('G', E(0, -448, 17)) }, 4)
    r('Y', P('-54,-352 -22,-352 -14,-250 -36,-250'), 6); r('Y', P('22,-352 54,-352 36,-250 14,-250'), 6); r('Y', P('-22,-352 22,-352 14,-250 -14,-250'), 6); inks(4, [L('-6,-332 -8,-300')])
    r('S', B('-50,-392! -34,-428 -26,-440! 0,-446 26,-440! 34,-428 50,-392! 32,-400 14,-386 -8,-402 -30,-388'), 5)
  })
  tiers(1400, 1530, 560, { n: 4, k: .3, snow: 'S', w: 7 })
  r('L', B('880,1540! 920,1440 970,1370 1040,1346 1130,1380 1240,1440 1380,1474 1520,1460! 1520,1540!'), 6); inks(4, ['1040,1470 1130,1440 1210,1480'].map(t => O(t)))
  // on the left: the great spruce, the sled, and the snowman before both
  tiers(60, 1470, 780, { n: 5, k: .3, snow: 'S', w: 7 })
  at('sled', 655, 1405, .88, -4, () => {
    bold(() => { r('R', Q(-80, -210, 180, 136)) }, 3); r('Y', Q(-14, -210, 48, 136), 5); at('bow', 0, 0, 1, 0, () => bold(() => { r('Y', B('10,-208! -20,-262 -62,-270 -70,-232 -40,-208'), 5); r('Y', B('10,-208! 40,-262 82,-270 90,-232 60,-208'), 5) }, 1)); ink(E(10, -214, 9, 9), 5, true)
    bold(() => r('B', B('-190,-76! 176,-76! 188,-56 176,-36! -190,-36!')), 4); inks(4, [L('-150,-56 -60,-56'), L('-20,-56 90,-56')]); at('runner', 0, 0, 1, 0, () => { for (const x of [-126, 6, 124]) r('B', Q(x - 21, -36, 42, 66), 5); bold(() => r('B', T('-206,52 -60,56 120,52 214,24 252,-40 226,-106', [19, 20, 20, 20, 19, 16]), 5), 3) })
  })
  at('snowman', 270, 1430, 1.3, 0, () => {
    inks(9, [L('134,-270 176,-276'), L('150,-300 142,-340'), L('150,-300 180,-324'), L('-134,-262 -172,-256'), L('-150,-288 -136,-330'), L('-150,-288 -178,-314')]); at('arm', 0, 0, 1, 0, () => bold(() => { r('B', T('56,-190 104,-226 150,-304', [14, 13, 11]), 5); r('B', T('-56,-190 -108,-218 -152,-292', [14, 13, 11]), 5) }, 3))
    bold(() => { r('S', E(0, -62, 104, 88)); r('S', E(0, -196, 78, 72)); r('S', E(0, -312, 60, 58)) }, 6)
    at('hat', 0, -18, 1, 0, () => { bold(() => { r('B', B('-48,-350! -44,-440! 44,-440! 48,-350! 0,-340')); r('B', B('-86,-356! 0,-380 86,-356! 80,-322 0,-336 -80,-322!')) }, 4); r('R', B('-46,-396! 0,-386 46,-396! 47,-358! 0,-348 -47,-358!'), 5) })
    bold(() => { r('R', B('26,-250! 74,-236 98,-150 86,-116! 38,-124! 48,-180 16,-236!')); r('R', B('-62,-278! 0,-252 62,-278! 68,-236 0,-208 -68,-236!')) }, 3); inks(5, [L('46,-128 42,-102'), L('62,-122 60,-98'), L('80,-118 80,-94')])
    dot(-23, -324, 7, 8); dot(21, -324, 7, 8); bold(() => r('O', B('-8,-300 0,-311 20,-309 52,-300 84,-287! 48,-285 18,-286 -2,-289'), 5), 1); inks(4, [O('22,-307 26,-301 24,-296'), O('44,-300 46,-296 44,-292')]); inks(5, [O('-32,-284 -18,-270 2,-265 22,-269')]); dot(0, -186, 7); dot(2, -152, 7); dot(0, -96, 8); inks(4, [O('-80,-60 -70,-20 -40,4'), O('-54,-200 -50,-170 -32,-150')])
  })
  r('L', B('-20,1540! -20,1440! 100,1410 230,1436 350,1440 430,1480 520,1540!'), 6); inks(4, ['60,1480 170,1460 270,1486'].map(t => O(t)))
}),
scene('bamboogrove', 'Path through Bamboo', () => {
  bg('Y'); r('S', E(760, 470, 260), 4)
  // thin canes far behind the gate
  each(7, i => { const x = [330, 520, 600, 690, 850, 930, 1010][i], w = [15, 13, 16, 12, 15, 13, 16][i], y = 850; if (i > 2 && i < 4) return; const s = STEM([[x, y], [x + (i % 2 ? 6 : -5), 420], [x + (i % 2 ? 2 : -9), -30]], [w * 1.2, w * 1.15, w * 1.1]); r('M', s, 4); within(s, () => inks(4, [130, 340, 560].map(v => { const Y = v + i * 47 % 110; return L([[x - 60, Y], [x + 60, Y]]) }))) })
  r('G', HILL('-10,850 300,830 640,800 900,800 1200,830 1510,850', 34, 30, 2), 5)
  // the path of flat stones; beyond the gate it bends away behind the post
  const way = B('940,790! 940,822! 884,830 848,850 836,886 890,1000 1000,1200 1180,1520! 340,1520! 520,1200 630,1000 676,890 720,836 790,808 870,796'); r('S', way, 6)
  within(way, () => { for (const [x, y, w, h] of [[716, 890, 70, 20], [800, 896, 66, 20], [690, 940, 100, 26], [806, 946, 100, 28], [660, 1010, 120, 36], [800, 1018, 130, 38], [908, 1010, 50, 30], [610, 1110, 150, 48], [780, 1116, 160, 52], [936, 1112, 100, 44], [560, 1236, 190, 64], [766, 1246, 190, 70], [972, 1240, 160, 60], [500, 1400, 230, 86], [750, 1412, 240, 92], [1000, 1404, 210, 84]]) if (y > 1050) r('E', B([[-w * .48, 0], [-w * .4, -h * .4], [0, -h * .48], [w * .42, -h * .38], [w * .48, h * .06], [w * .36, h * .42], [-w * .1, h * .48], [-w * .42, h * .36]].map(([a, b]) => [x + a, y + b])), 5); else ink(O([[x - w * .36, y + h * .1], [x - w * .1, y + h * .3], [x + w * .34, y + h * .06]]), 4) })
  // the gate with its thatched roof
  at('gate', 760, 866, 1.3, 0, () => {
    bold(() => { r('B', Q(-150, -250, 36, 262)); r('B', Q(114, -250, 36, 262)); r('B', Q(-176, -214, 352, 32)); r('O', B('-236,-250! -150,-290 -96,-372! 96,-372! 150,-290 236,-250! 0,-232')); r('B', RR(-116, -394, 232, 34, 14)) }, 4)
    inks(4, [-80, -48, -16, 16, 48, 80].map(x => O([[x, -352], [x * 1.4, -300], [x * 2.1, -258]]))); inks(5, [L('-60,-384 -60,-374'), L('0,-384 0,-374'), L('60,-384 60,-374')]); ink(L('0,-182 0,-160'), 5); r('R', B('-20,-158! 20,-158! 34,-120 20,-82! -20,-82! -34,-120'), 5); inks(4, [O('-26,-138 0,-132 26,-138'), O('-26,-102 0,-96 26,-102')])
  })
  // the near canes, rooted, with their joints
  const nodes = [], cane = (x, y, w, lean, c, c2, n) => at('cane', 0, 0, 1, 0, () => { bold(() => { const f = t => [x + lean * t, y - (y + 60) * t]; let u = -.02; for (let i = 0; i < n; i++) { const v = u + (1.08 / n) * (.82 + i * .06), a = f(i ? u : u + .034), b = f(v); r(i % 2 ? c2 : c, B([[a[0] - w * .5, a[1]], [a[0] - w * .45, a[1] - 26], [b[0] - w * .45, b[1] + 26], [b[0] - w * .5, b[1]], [b[0] + w * .5, b[1]], [b[0] + w * .45, b[1] + 26], [a[0] + w * .45, a[1] - 26], [a[0] + w * .5, a[1]]].map((q, k) => k % 7 === 0 || k === 3 || k === 4 ? Object.assign(q, { corner: true }) : q)), 5); nodes.push([b[0], b[1], w]); inks(4, [L([[a[0] - w * .16, a[1] - 50], [a[0] - w * .14 + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5]])]); u = v } }, 3) })
  cane(420, 1080, 50, -30, 'M', 'G', 4); cane(1110, 1100, 52, 34, 'G', 'M', 4); cane(275, 1230, 66, -20, 'G', 'M', 4); cane(1260, 1260, 70, 16, 'M', 'G', 4); cane(90, 1420, 96, -10, 'M', 'G', 4); cane(1420, 1440, 100, 20, 'G', 'M', 4)
  // tufts at their feet, twigs with leaves
  const foot = (x, y, k) => tussock('G', x, y, k * .95, TUFT)
  foot(420, 1100, .8); foot(1110, 1120, .8); foot(270, 1260, 1); foot(1265, 1290, 1); foot(80, 1470, 1.3); foot(1430, 1490, 1.3)
  // the stone lantern
  at('lantern', 470, 1450, 1.2, 0, () => {
    bold(() => { r('E', B('-110,20! -96,-24! 96,-24! 110,20! 0,34')); r('S', B('-60,-24! -40,-60 -34,-180! 34,-180! 40,-60 60,-24!')); r('E', B('-92,-180! -76,-214! 76,-214! 92,-180! 0,-170')); r('S', P('-66,-214 -58,-312 58,-312 66,-214')); r('E', B('-150,-306! -128,-324 -60,-352 -30,-390! 30,-390! 60,-352 128,-324 150,-306! 80,-300 0,-296 -80,-300')); r('S', B('-22,-390! -30,-416 0,-452! 30,-416 22,-390!')) }, 5)
    r('Y', RR(-34, -298, 68, 70, 10), 5); inks(5, [L('0,-282 0,-246'), L('-18,-264 18,-264')]); inks(4, [O('-24,-380 -44,-340 -84,-318'), O('24,-380 44,-340 84,-318'), O('-14,-150 -16,-110 -12,-80'), O('16,-120 14,-90'), O('-70,0 -40,6'), O('30,-2 66,2'), O('-60,-196 -30,-198')])
    r('G', PUFF(B('-120,22 -90,-6 -40,8 20,2 70,14 124,18 90,38 -90,40'), 26, 12, 0), 5)
  })
  // sprays of leaves: each grows from a joint, first a stalk, then blades that hang from it
  const twig = (n, side, len, drop, L0, k = 1) => { const [x, y, w] = nodes[n], a = [x + side * w * .5, y], t = [a, [a[0] + side * len * .5, y - drop * .3], [a[0] + side * len, y + drop]]; ink(O(t), 8); L0.forEach(([u, g, l, b, c]) => { const { p } = along(t, u); const G = side < 0 ? 180 - g : g; bold(() => r(c, LF(p[0], p[1], G, l * k, 66 * k, side * b, .42), 5), 2); ink(O(SPINE(p[0], p[1], G, l * k * .74, side * b * .74)), 4) }) }
  // joints: 0-3 left far, 4-7 right far, 8-11 left, 12-15 right, 16-19 left near, 20-23 right near
  twig(9, 1, 110, 20, [[.5, 96, 150, -10, 'M'], [.8, 62, 170, 14, 'G'], [1, 18, 160, 26, 'M']])
  twig(13, -1, 90, 16, [[.5, 100, 140, -10, 'G'], [.9, 66, 160, 12, 'M'], [1, 24, 130, 24, 'G']])
  twig(18, 1, 150, 10, [[.36, -46, 150, 26, 'G'], [.5, 74, 190, 8, 'M'], [.76, -24, 180, 30, 'M'], [.86, 60, 190, 14, 'G'], [1, 10, 200, 34, 'G']], 1.05)
  twig(22, -1, 150, 24, [[.3, -50, 150, 26, 'M'], [.44, 80, 190, 6, 'G'], [.7, -20, 150, 34, 'G'], [.86, 72, 190, 8, 'M'], [1, 24, 130, 30, 'M']], 1.02)
  // more hang in from above, out of canes that stand beside us
  const top = (t, L0) => { ink(O(t), 9); L0.forEach(([u, g, l, b, c]) => { const { p } = along(pp(t), u); bold(() => r(c, LF(p[0], p[1], g, l, 58, b, .36), 6), 3); ink(O(SPINE(p[0], p[1], g, l * .74, b * .74)), 4) }) }
  top('-20,70 110,40 240,50 350,100', [[.24, 104, 220, -8, 'G'], [.46, 82, 250, -12, 'M'], [.66, 62, 220, 14, 'G'], [.84, 96, 200, -8, 'M'], [1, 48, 210, 20, 'G'], [.56, -30, 160, 24, 'M']])
  top('1520,40 1400,30 1270,60 1160,120', [[.2, 76, 230, 10, 'M'], [.42, 98, 260, 8, 'G'], [.62, 122, 210, -14, 'M'], [.84, 84, 210, 8, 'G'], [1, 138, 200, -20, 'M'], [.52, 210, 150, -24, 'G']])
}),
scene('redbarn', 'Barn on the Hill', () => {
  bg('K'); r('Y', E(250, 260, 110), 5); pen(4, () => swell('S', [[540, 170, 56, 42], [610, 130, 74, 58], [700, 146, 66, 50], [590, 196, 100, 26], [720, 194, 90, 28]], 4))
  r('E', land0('-10,560 260,500 560,560 900,520 1200,560 1510,500'), 4); r('M', HILL('-10,620 300,590 700,600 1100,590 1510,620', 40, 26, 0), 4)
  const field = P(O('-10,760 260,680 700,650 1100,670 1510,740').flatMap(([o, ...v]) => [v.slice(-2)]).concat([[1520, 1520], [-20, 1520]])); r('G', land0('-10,760 260,680 700,650 1100,670 1510,740'), 6)
  // the barn: gambrel roof, seen from its corner
  at('barn', 560, 800, 1.22, 0, () => {
    const front = P('0,0 0,-190 44,-290 130,-350 216,-290 260,-190 260,0'), side = P('260,0 560,-26 560,-204 260,-190')
    bold(() => { r('R', side); r('R', front); r('E', P('126,-372 440,-392 526,-326 584,-198 284,-180 232,-300')) }, 5)
    within(front, () => inks(4, Array.from({ length: 12 }, (_, i) => L([[i * 22 + 10, -330], [i * 22 + 10, i % 2 ? -230 : -206]])).concat([[10, -170, -20], [30, -150, -10], [250, -140, -8]].map(([x, a, b]) => L([[x, a], [x, b]]))))); inks(4, [.1, .53, .92].map(u => L([[260 + 300 * u, -166 - 14 * u], [260 + 300 * u, -24 - 26 * u]])))
    r('S', Q(60, -160, 140, 160)); inks(7, [L('130,-160 130,0'), L('64,-154 126,-6'), L('196,-154 134,-6')])
    r('S', Q(92, -274, 76, 66)); inks(5, [L('130,-268 130,-250'), L('130,-232 130,-214')])
    r('S', P('330,-92 380,-96 380,-150 330,-146'), 5); r('S', P('450,-102 500,-106 500,-160 450,-156'), 5)
    r('E', P('126,-372 440,-392 526,-326 584,-198 284,-180 232,-300')); short(P('126,-372 440,-392 526,-326 232,-300'), () => inks(4, [[182, -372], [240, -376], [298, -380], [356, -384], [404, -386]].map(([x, y]) => L([[x, y], [x + 104, y + 90]]))), 13); short(P('232,-300 526,-326 584,-198 284,-180'), () => inks(4, [274, 318, 362, 406, 450, 494].map((x, i) => L([[x - 4, -330], [x + 56, -170]]))), 13); ink(L('232,-300 526,-326'), 5)
    r('S', P('130,-388 34,-306 -16,-184 12,-176 56,-286 130,-350 204,-286 248,-176 280,-184 226,-306'), 6)
    bold(() => { r('S', P('292,-372 292,-456 384,-462 384,-378 338,-366')); r('E', P('272,-450 336,-530 404,-458')) }, 4); inks(5, [L('318,-436 358,-438'), L('318,-416 358,-418'), L('318,-396 358,-398')]); ink(O('336,-530 336,-566'), 7); inks(6, [L('312,-556 360,-560'), L('360,-560 348,-570'), L('360,-560 350,-548')])
  })
  at('silo', 1300, 780, 1.1, 0, () => { bold(() => { r('S', B('-66,0! -66,-380! 66,-380! 66,0! 0,18')); r('E', B('-74,-374! -60,-440 0,-476 60,-440 74,-374! 0,-354')) }, 5); inks(4, [-320, -250, -180, -110, -50].map(y => O([[-34, y + 12], [6, y + 18], [56, y + 4]]))); inks(4, [O('0,-470 -14,-420 -20,-362'), O('0,-470 26,-420 34,-364')]) })
  // the lane, crop rows, the great tree
  r('S', B('634,801! 803,801! 790,880 700,960 720,1060 900,1200 1040,1330! 560,1330! 500,1200 470,1060 520,940 620,870'), 5); inks(4, ['690,850 650,900 600,960', '740,860 700,920', '560,1060 580,1160 650,1280', '680,1100 760,1200 860,1300'].map(t => O(t)))
  broad(190, 800, 1.12, [['0,14 6,-120 -4,-230 6,-320', [36, 22, 17, 9]], ['-2,-160 -60,-240 -100,-300', [13, 9, 5]], ['0,-140 64,-230 100,-300', [13, 9, 5]]], [['G', 0, -430, 90, 60, 1], ['M', -110, -320, 104, 86], ['M', 104, -320, 104, 86], ['G', 6, -440, 116, 88]], { q: 18, w: 5 }); tufts(P('100,790 280,790 280,850 100,850'), 60, 20)
  // bales
  const bale = (x, y, q) => at('bale', x, y, q / 70, 0, () => { bold(() => { r('Y', B('0,-140! 84,-150 128,-112 132,-60 108,-14 0,0!')); r('S', E(0, -70, 70, 72)) }, 4); const p = []; for (let i = 0; i <= 21; i++) p.push(pol(0, -70, 9 + i * 2.1, i * 45)); ink(O(p), 4); inks(4, [O('70,-140 104,-100 96,-24'), O('30,-142 50,-136 66,-128')]) })
  // furrows, and three bales in the field
  inks(4, ['310,900 380,892 440,898', '1120,880 1240,868 1360,874', '850,870 930,862 1010,866'].map(t => O(t)))
  bale(880, 1000, 66); bale(908, 1170, 88); bale(400, 830, 56)
  // stubble in curved rows leads up to the hill
  inks(4, ['60,900 90,880 130,872', '470,1180 480,1150 474,1120'].map(t => O(t)))
  // the fence, and sunflowers that have grown through it
  meadow('M', '-20,1530 400,1535 800,1530 1200,1535 1520,1530', 34, 120, { inner: 0 })
  const post = (x, t, w) => { r('B', P([[x - w, 1530], [x - w + 2, t + 12], [x - 4, t - 10], [x + w, t + 8], [x + w - 1, 1530]]), 5); inks(4, [O([[x - 8, t + 40], [x - 10, t + 110], [x - 6, t + 170]]), O([[x + 10, t + 90], [x + 8, t + 150]])]) }
  bold(() => { r('B', P('-20,1296 1520,1270 1520,1314 -20,1342')); r('B', P('-20,1400 1520,1380 1520,1424 -20,1446')); post(620, 1224, 32); post(1010, 1216, 32) }, 3); inks(4, ['680,1310 800,1306', '840,1300 960,1296', '700,1412 860,1408', '420,1320 560,1316', '1080,1296 1200,1292', '1060,1404 1180,1400', '690,1430 780,1428'].map(t => O(t)))
  const sun1 = (x, y, q, tilt, a, seed = 0, n = 11) => at('sunflower', x, y, 1, a, () => { const pt = (g, l, w, b) => LF(0, 0, g, l, w, b, .6).map(([o, ...v]) => [o, ...v.map((z, i) => i % 2 ? z * tilt : z)]); bold(() => { solid('O', 5, ...Array.from({ length: n + 2 }, (_, i) => pt((i + .5) * 360 / (n + 2) + seed, q * (i % 3 ? 1 : .93), q * 3.6 / n, i % 2 ? 9 : -9))); each(n, i => { const g = i * 360 / n + seed; r('Y', pt(g, q * (i % 2 ? .86 : .92), q * 5.6 / n, i % 3 ? -8 : 10), 5) }) }, 4)
    inks(4, Array.from({ length: n }, (_, i) => { const g = i * 360 / n + seed, f = z => { const p = pol(0, 0, q * z, g); return [p[0], p[1] * tilt] }; return L([f(.5), f(.68)]) }))
    r('B', E(0, 0, q * .42, q * .42 * tilt), 6); r('O', E(0, 0, q * .22, q * .22 * tilt), 5) })
  const heart = (c, c2, x, y, a, l, b) => big(c, c2, x, y, a, l, l * .72, b, { veins: 4, k: 6, edge: 3, fat: .3 })
  const stalk = (t, w = 20) => { bold(() => r('G', STEM(t, [w * .8, w, w * 1.1]), 5), 2) }
  stalk('250,1110 280,1330 250,1540', 23); heart('G', 'M', 262, 1330, 176, 200, -24); heart('M', 'G', 272, 1400, -18, 230, 30); heart('G', 'M', 262, 1470, 160, 190, -20)
  stalk('480,1290 460,1400 480,1545', 20); heart('M', 'G', 470, 1450, 10, 170, 24)
  stalk('1290,1090 1260,1300 1300,1540', 23); heart('M', 'G', 1268, 1290, -26, 210, 30); heart('G', 'M', 1266, 1360, -162, 220, -28); heart('G', 'M', 1290, 1470, -10, 200, 24)
  sun1(480, 1270, 140, .8, 14, 7, 9); sun1(250, 1060, 196, .92, -8); sun1(1290, 1040, 184, .8, 10, 11, 10)
  // a bud still closed
  stalk('1070,1290 1080,1400 1060,1545', 18); heart('M', 'G', 1074, 1440, -150, 150, -24); gone(() => bold(() => { for (const [a, l] of [[-150, 96], [-30, 96], [-124, 116], [-56, 116]]) r('Y', LF(1070, 1270, a, l, 48, 0, .5), 5); for (const [a, l] of [[-168, 76], [-12, 76], [-108, 100], [-72, 100], [-90, 92]]) r('G', LF(1070, 1290, a, l, 50, 0, .4), 5); r('G', B('1020,1286! 1034,1250 1106,1250 1120,1286! 1100,1326 1070,1336 1040,1326'), 5) }, 3))
  at('sunbud', 0, 0, 1, 0, () => bold(() => { for (const [a, l] of [[-124, 146], [-56, 146], [-104, 158], [-76, 158]]) r('Y', LF(1070, 1304, a, l, 56, 0, .62), 5); for (const [c, a, l, w, b] of [['M', -152, 122, 66, 34], ['M', -28, 122, 66, -34], ['G', -122, 122, 70, 14], ['G', -58, 122, 70, -14], ['M', -90, 112, 76, 0]]) { r(c, LF(1070, 1316, a, l, w, b, .46), 5); ink(O(SPINE(1070, 1316, a, l * .74, b * .74).slice(4)), 4) } }, 3))
}),
scene('mangroves', 'Mangrove Channel', () => {
  bg('Y'); r('O', E(760, 520, 170), 5); r('M', HILL('-10,640 300,600 620,650 900,650 1200,600 1510,640', 60, 46, 0), 4); r('K', land0('-10,720 500,712 1000,716 1510,710'), 5)
  ripples(P('480,740 1050,740 1180,1080 420,1080'), 745, 1080, 24, 70, 4, 14)
  // a dugout drifts in the open channel, a paddle laid across it
  at('canoe', 642, 960, .8, 0, () => { bold(() => { r('S', B('-230,-74! -120,-92 0,-96 120,-92 230,-74! 130,-50 0,-42 -130,-50')); r('R', B('-240,-86! -150,-52 0,-42 150,-52 240,-86! 196,0 120,18 -120,18 -196,0')) }, 4); r('B', P('-104,-91 -56,-94 -50,-46 -106,-50'), 5); r('B', P('56,-94 104,-91 106,-50 50,-46'), 5); ink(O('-206,-36 -80,-12 80,-12 206,-36'), 4); bold(() => r('O', J(STEM('10,-64 130,-82 262,-104', [9, 9, 9]), LF(248, -102, -9, 116, 52, 0, .55)), 0), 5); inks(4, [lap(-180, 34, 60), lap(170, 38, 70), lap(0, 50, 100)]) })
  // a mangrove: limbs, trunk and arching roots in one, every tree with its own roots
  const mangrove = (f, x, y, k, W, roots, more = []) => at('mangrove', x, y, [f * k, k], 0, () => {
    bold(() => solid('B', 3, STEM('30,-325 32,-372 60,-480 40,-640 90,-800', [24, 58, 54, 46, 40]), ...twigsB(W, 9, x, y, f, k), ...more, STEM('60,-560 170,-690 330,-760', [38, 26, 14]), STEM('60,-640 -40,-760 -160,-820', [36, 26, 16]), E(30, -390, 58, 46), ...roots.map(([t, w]) => LIMB(t, w))), 6)
    inks(4, ['40,-420 70,-540 50,-640', '10,-440 34,-540', '90,-470 84,-560', '120,-640 220,-710'].map(t => O(t)))
    inks(4, roots.filter(([, w]) => w[0] > 17).map(([t], i) => O([.34, .44, .54, .62 + i % 3 * .05].map(u => along(pp(t), u).p))))
  })
  const W1 = [[210, 90, 206, 290, -100], [70, 130, 80, 310, -130], [340, 130, 258, 400, -60], [470, 230, 440, 370, -50], [180, 230, 240, 400, -105], [10, 280, 90, 310, 175, 4, 150], [330, 290, 276, 400, -60, 4, 170], [560, 340, 480, 345, 5, 4, 160], [110, 350, 100, 310, 140, 4, 170], [430, 390, 440, 368, 70, 3, 110], [270, 370, 262, 400, 85, 3, 130, 1]]
  const W2 = [[1160, 90, 1190, 480, -100], [960, 150, 1010, 560, -120], [1370, 110, 1420, 450, -70], [1480, 250, 1440, 440, -40, 4, 160], [1220, 270, 1185, 520, -80, 5, 200, 1], [1040, 300, 1160, 470, -115], [850, 330, 900, 520, -130], [1390, 370, 1400, 460, -90, 4, 180], [820, 490, 880, 505, 170, 4, 170], [1200, 450, 1180, 480, 60, 3, 120, 1], [1010, 480, 960, 560, -60, 4, 170], [1470, 480, 1400, 455, 70, 3, 120, 1]]
  at('left', -74, 0, 1, 0, () => {
  mangrove(1, 180, 1090, 1, W1, [['30,-400 170,-330 250,-190 240,40', [30, 24, 18, 17]], ['20,-370 60,-220 130,-100 110,50', [30, 24, 18, 18]], ['10,-370 -40,-200 -10,-80 -30,60', [30, 24, 20, 18]], ['20,-390 -110,-330 -150,-160 -130,40', [28, 22, 18, 17]], ['200,-300 160,-180 180,-80 170,40', [14, 13, 12, 12]]], [E(32, -790, 30, 52), E(90, -688, 26, 44)])
  // crowns of thick, shining leaves, bunch over bunch
  whorlsB(['G', 'M'], 150, W1) })
  // water in front, roots mirrored
  r('U', B('-20,1130! 200,1110 480,1120 760,1100 1080,1120 1300,1100 1520,1120! 1520,1520! -20,1520!'), 5); ripples(P('0,1110 830,1110 830,1500 0,1500'), 1140, 1500, 40, 110, 4, 8)
  // where each root goes under, the water draws a ring round it
  inks(5, [[50, 17], [150, 19], [290, 19], [350, 13], [420, 18]].map(([x, q]) => [x - 74, q]).flatMap(([x, q], i) => { const y = 1122 + (i % 2 ? 4 : -2); return [O([[x - q * 1.7, y - 6], [x - q * 1.2, y + 7], [x, y + 12], [x + q * 1.3, y + 7], [x + q * 1.8, y - 6]]), O([[x - q * 1.6, y + 20], [x, y + 27], [x + q * 1.2, y + 23]])] }))
  for (const [x, y, w, h] of [[690, 1180, 180, 24], [600, 1300, 190, 26]]) r('O', LENS(x, y, w, h), 4)
  // the near tree on our side: its own trunk, limbs and props, half out of the picture
  at('right', 40, 0, 1, 0, () => {
  mangrove(-1, 1290, 1480, 1.3, W2, [['30,-400 200,-390 320,-240 330,40', [32, 25, 20, 19]], ['30,-390 120,-250 196,-130 206,60', [30, 24, 20, 19]], ['20,-370 0,-220 60,-90 56,70', [34, 27, 22, 21]], ['10,-380 -100,-260 -96,-120 -84,60', [32, 25, 20, 20]], ['20,-400 -170,-330 -210,-170 -220,50', [28, 23, 19, 18]], ['262,-316 270,-200 262,-90 268,50', [15, 14, 14, 14]]], [STEM('72,-740 92,-850 102,-960 100,-1062', [44, 30, 19, 12])])
  whorlsB(['M', 'G'], 176, W2) })
  // a mud bank: low young mangroves in leaf, held up by the roots they push out
  r('S', B('-20,1390! 90,1366 230,1372 380,1394 540,1440 660,1490 740,1540! -20,1540!'), 6); inks(4, ['262,1440 320,1444', '560,1490 610,1500'].map(t => O(t)))
  const shoot = (x, y, k, f, L0) => at('shoot', x, y, [f * k, k], 0, () => { at('stalk', 0, 0, 1, 0, () => bold(() => solid('B', 4, STEM('2,10 8,-70 -4,-150', [17, 17, 14]), STEM('0,-50 -40,-34 -66,24', [15, 14, 2]), STEM('4,-50 44,-32 70,22', [15, 14, 2]), STEM('2,-20 4,10 4,32', [15, 12, 2])), 2)); inks(4, [O('-92,28 -70,34 -46,28'), O('46,26 72,32 96,24'), O('-20,38 6,44 30,36')]); for (const [u, a, l, b, c, c2] of L0) { const { p } = along(pp('0,0 8,-70 -4,-140'), u); big(c, c2, p[0], p[1], a, l, l * .48, b, { veins: 0, k: 6, edge: 3, fat: .5 }) } })
  shoot(136, 1430, .94, 1, [[.5, -8, 170, 24, 'G', 'M'], [.56, 190, 176, -24, 'M', 'G'], [1, -48, 165, 16, 'G', 'M'], [1, -134, 160, -14, 'M', 'G'], [1, -90, 160, 0, 'G', 'M']])
  shoot(440, 1420, .92, -1, [[.55, -4, 176, 24, 'M', 'G'], [.62, 188, 170, -24, 'G', 'M'], [1, -56, 165, 14, 'G', 'M'], [1, -122, 160, -10, 'M', 'G']])
}),
scene('caveview', 'View from the Cave', () => {
  bg('K'); r('Y', E(700, 560, 96), 5) 
  // headland with a lighthouse, the sea
  r('G', P(rough('150,840 190,740 330,700 440,690 530,740 620,840', 8, 50)), 5)
  at('light', 420, 706, .95, 0, () => bold(() => { r('S', P('-34,10 -24,-150 24,-150 34,10')); inks(5, [L('-28,-60 28,-60'), L('-25,-104 25,-104')]); r('Y', Q(-20, -190, 40, 40)); r('R', P('-34,-186 0,-232 34,-186')) }, 3))
  r('U', land0('-10,800 500,794 1000,800 1510,796'), 5); ripples(Q(150, 800, 1200, 300), 830, 1080, 30, 80, 4, 14)
  // a brig under full sail
  at('brig', 900, 950, 1.06, 0, () => {
    inks(9, [L('-190,-88 -312,-146'), L('-90,-70 -90,-420'), L('80,-70 80,-460')]); inks(5, [L('80,-450 -90,-420'), L('80,-450 220,-110')])
    const sail = (x, y, w, h, c) => r(c, B([[x - w, y], [x + w, y], [x + w * 1.16 + 16, y + h], [x + 14, y + h * .84], [x - w * 1.04, y + h]].map((q, i) => i === 3 ? q : Object.assign(q, { corner: true }))), 5)
    bold(() => { sail(-90, -400, 50, 74, 'S'); sail(-90, -316, 66, 92, 'R'); sail(-90, -214, 74, 92, 'S'); sail(80, -440, 52, 82, 'R'); sail(80, -348, 70, 104, 'S'); sail(80, -234, 84, 122, 'R'); r('O', B('-180,-134! -240,-130 -304,-150! -236,-210 -180,-300!')) }, 3)
    // the hull goes down into the sea: its lower edge is the water line itself
    const sea1 = P([[-420, -520], [420, -520], [420, 6], ...lines(O('300,2 240,10 190,-4 130,8 60,-4 0,8 -70,-4 -130,8 -190,-6 -250,8 -320,0'))[0], [-420, 0]])
    within(sea1, () => { bold(() => r('B', B('-230,-96! -180,-80 0,-70 160,-80 210,-124! 226,-60 196,60! -150,60! -204,-20')), 5); inks(5, [O('-206,-52 -100,-34 60,-32 212,-62'), O('-190,-18 -80,-2 60,-2 200,-28')]) }); r('R', P('80,-460 80,-498 136,-478'), 4)
    // bow wave and wake, open lines that run out astern
    inks(6, [O('-190,8 -130,20 -70,6 0,20 60,8 130,20 190,6 250,14')]); inks(5, [O('-250,36 -190,28 -130,40 -60,30'), O('0,42 70,32 140,42 220,30 300,36'), O('-120,62 -50,54 20,64'), O('130,60 200,52 280,60'), O('-330,48 -290,42 -250,52')])
  })
  // the mouth of the cave: near rock with its ledges
  const hole = rough('170,760 220,620 270,480 360,360 480,270 640,220 820,200 980,240 1110,310 1210,420 1260,560 1330,700 1290,860 1330,1000 1270,1150 1000,1180 700,1160 460,1190 250,1160 200,1040 230,900', 13, 64, true)
  const rock2 = [['M', -20, 760], ['L', -20, -20], ['L', 1520, -20], ['L', 1520, 1520], ['L', -20, 1520], ['L', -20, 760], ['L', ...hole[0]], ...hole.slice(1).reverse().map(p => ['L', ...p]), ['L', ...hole[0]], ['Z']]
  bold(() => r('B', rock2, 0), 7)
  // slabs of the wall
  const edges = [...rock2, ...P('0,0 1500,0 1500,1500 0,1500')], slab = (c, t) => { const z = RO(t, 9, 56); edges.push(...z); r(c, z, 6) }
  slab('E', '-30,-30 330,-30 290,90 180,170 150,330 70,420 -30,430'); slab('E', '1530,-30 1180,-30 1230,100 1330,190 1360,340 1440,420 1530,430'); slab('E', '-30,640 80,660 130,800 90,960 -30,1000'); slab('E', '1530,650 1430,680 1390,820 1430,960 1530,990')
  // cracks run out from the edges of the slabs and of the mouth; short lines show the layers between them
  forks(edges, [[190, 160, 215, 100, 1], [250, 120, 62, 100, -1], [110, 380, 28, 104, 1], [150, 300, 170, 80, -1], [480, 270, -104, 84, 1], [800, 200, -86, 90, -1], [1110, 310, -52, 104, 1], [1240, 110, 132, 90, 1], [1340, 230, -14, 100, -1], [1390, 390, 150, 90, 1], [1290, 620, 8, 84, -1], [128, 800, 176, 84, 1], [1392, 820, 6, 86, -1], [1330, 1000, 14, 62, 1], [210, 600, 170, 70, -1]])
  short(edges, () => inks(4, ['20,70 120,58 200,70', '30,110 110,102', '30,240 100,232', '1390,70 1480,80', '1420,120 1490,128', '1430,310 1500,318', '10,500 90,490', '10,560 70,552', '1420,520 1500,512', '1450,560 1500,556', '20,720 70,714', '1450,720 1500,726', '1450,900 1500,894', '1410,1130 1490,1122', '10,1080 60,1072', '600,130 660,122', '960,170 1020,180'].map(t => O(t))), 16)
  // stalactites, each its own
  const spike = (x, y, w, h, c, b = 0) => { bold(() => r(c, B([[x - w, y], [x - w * .56, y + h * .3], [x - w * .3 + b * .5, y + h * .66], [x + b, y + h], [x + w * .24 + b * .5, y + h * .6], [x + w * .6, y + h * .26], [x + w, y]].map((q, i) => i % 3 === 0 ? Object.assign(q, { corner: true }) : q))), 3); inks(4, [O([[x - w * .3, y + h * .2], [x - w * .1, y + h * .44], [x + b * .5, y + h * .66]]), O([[x + w * .3, y + h * .14], [x + w * .2, y + h * .34]])]) }
  spike(400, -10, 74, 230, 'S', 14); spike(540, -10, 84, 380, 'E', -10); spike(700, -10, 60, 170, 'S'); spike(1010, -10, 84, 250, 'E', 10); spike(880, -10, 60, 130, 'S', -4)
  // the floor: stalagmites, a fire in a ring of stones
  r('S', B('-20,1290! 200,1240 460,1220 760,1210 1050,1224 1300,1250 1520,1300! 1520,1520! -20,1520!'), 6)
  // stalagmites grown drop by drop: collar upon collar
  const up = (c, x, y, w, h, W, lean = 0) => { const n = W.length, C = W.map((k, i) => { const y0 = y - h * i / n * 1.02, y1 = y - h * (i + 1.28) / n, a = w * k, b = w * (W[i + 1] || .14) * .92, X = x + lean * i / n, Z = x + lean * (i + 1) / n; return B([[X - a, y0], [X - a * .95, y0 - h * .26 / n], [Z - b, y1], [Z + b, y1], [X + a * .94, y0 - h * .3 / n], [X + a, y0], [X + a * .5, y0 + w * .15], [X, y0 + w * .06], [X - a * .5, y0 + w * .17]]) }); bold(() => C.forEach((s, i) => r(i % 2 ? 'S' : c, s, 5)), 4); inks(4, W.flatMap((k, i) => i % 2 ? [] : [L([[x + lean * i / n - k * w * .4, y - h * (i + .2) / n], [x + lean * i / n - k * w * .34, y - h * (i + .55) / n]])])) }
  // on the left one great pillar with children at its foot, on the right a broken stump and a thin needle
  up('E', 130, 1420, 120, 520, [1, .8, .66, .54, .44, .32], 26); up('B', 262, 1440, 66, 190, [1, .72, .48]); up('B', 40, 1500, 84, 170, [1, .7])
  up('B', 1460, 1420, 60, 420, [1, .8, .64, .5, .36], -16); gone(() => bold(() => { r('E', B('1230,1470! 1244,1400 1262,1330! 1300,1310 1350,1322 1392,1306! 1410,1390 1430,1470! 1380,1486 1330,1470 1280,1488'), 6); r('S', B('1262,1332! 1300,1310 1350,1322 1392,1306! 1376,1340 1326,1350'), 5) }, 4))
  // a sea chest somebody left behind
  at('chest', 1330, 1478, 1, -2, () => { bold(() => { r('R', P('-104,0 -108,-88 108,-88 104,0'), 6); r('O', B('-114,-88! -112,-140 -70,-170 70,-170 112,-140 114,-88!'), 6) }, 4); for (const x of [-66, 66]) { r('Y', P([[x - 17, -86], [x + 17, -86], [x + 17, -2], [x - 17, -2]]), 5); r('Y', P([[x * .96 - 17, -168], [x * .96 + 17, -168], [x + 17, -88], [x - 17, -88]]), 5) } r('Y', B('-22,-104! 22,-104! 22,-66 0,-50 -22,-66'), 5); dot(0, -80, 5); inks(4, [L('-36,-30 28,-30'), L('-30,-140 30,-140')]) }); up('B', 1500, 1520, 70, 120, [1, .66])
  inks(4, ['300,1290 380,1276 460,1290', '1010,1262 1100,1254 1170,1272', '480,1390 530,1382 580,1390', '960,1400 1000,1392 1040,1398'].map(t => O(t)))
  // pebbles gathered in drifts against the walls and the hearth
  for (const [x, y, w, h, c] of [[330, 1360, 110, 62, 'E'], [410, 1390, 90, 50, 'B'], [350, 1420, 120, 60, 'O'], [440, 1450, 76, 44, 'E'], [270, 1480, 130, 74, 'B'], [380, 1500, 110, 60, 'E'], [1160, 1370, 96, 54, 'B'], [1230, 1400, 120, 64, 'E'], [1130, 1430, 84, 46, 'O'], [1210, 1470, 130, 70, 'B'], [1100, 1500, 90, 50, 'E']]) { r(c, B([[x - w / 2, y], [x - w * .36, y - h * .7], [x + w * .08, y - h], [x + w * .44, y - h * .56], [x + w / 2, y - h * .02], [x + w * .2, y + h * .16], [x - w * .3, y + h * .14]]), 6); ink(O([[x - w * .2, y - h * .62], [x + w * .06, y - h * .74], [x + w * .24, y - h * .6]]), 4) }
  at('fire', 750, 1420, 1.15, 0, () => { bold(() => { r('R', B('-84,0! -110,-90 -60,-150 -70,-210! -20,-180 -10,-250 20,-290! 30,-220 74,-190 66,-120! 104,-110 100,-40 80,0!')); r('Y', B('-44,0! -54,-70 -10,-110 0,-170! 40,-110 50,-50 40,0!')) }, 4); bold(() => { r('B', LIMB('-130,-30 0,-6 120,14', [18, 18, 18])); r('B', LIMB('130,-34 0,-4 -120,16', [18, 18, 18])) }, 3); inks(4, [O('-100,-24 -30,-12'), O('30,-12 100,-26')]); for (const [x, y, w, h] of [[-150, 36, 104, 62], [-46, 62, 108, 66], [62, 62, 108, 66], [162, 36, 100, 60]]) r('E', B([[x - w / 2, y], [x - w * .34, y - h * .7], [x + w * .1, y - h * .84], [x + w * .44, y - h * .4], [x + w / 2, y + 4], [x, y + 10]]), 5) })
}),
scene('islet', 'Tiny Island', () => {
  bg('K'); pen(4, () => swell('S', [[1270, 520, 50, 34], [1330, 480, 64, 52], [1410, 500, 60, 42], [1480, 530, 56, 30], [1360, 540, 110, 24]], 4)); r('Y', E(1230, 220, 96), 5)
  r('U', land0('-10,560 500,560 1000,560 1510,560'), 5)
  inks(4, [[180, 610, 60], [420, 650, 50], [1290, 610, 70], [1262, 686, 44], [90, 690, 40], [1420, 690, 50]].map(([x, y, w]) => lap(x, y, w)))
  // under water: rays of light, then the reef with the rock rising out of it
  const line = '-20,760! 120,740 240,770 380,744 520,768 760,752 1000,770 1130,744 1260,768 1390,742 1520,764!'
  r('M', B(line + ' 1520,1520! -20,1520!'), 6)
  within(B(line + ' 1520,1520! -20,1520!'), () => { r('K', P('90,740 240,740 60,1530 -200,1530'), 4); r('K', P('1290,740 1400,740 1640,1530 1400,1530'), 4) })
  // one island in one sweep: the beach runs down through the surface, goes on as a slope of sand and thins out over the rock
  const rock = [[238, 772], [340, 722], [1150, 716], [1242, 770], [1262, 806], [1266, 850], [1250, 930], [1226, 1010], [1230, 1070], [1210, 1120], [1390, 1132], [1424, 1170], [1360, 1230], [1300, 1290], [1316, 1390], [1400, 1540], [90, 1540], [170, 1420], [214, 1330], [180, 1270], [90, 1230], [80, 1186], [280, 1170], [256, 1080], [250, 1000], [222, 920], [184, 856], [202, 800]]
  const body = crag('B', rock, [['O', [[1010, 720], [980, 880], [1030, 1000], [980, 1120], [1040, 1250], [1010, 1400], [1060, 1560], [1560, 1560], [1560, 700]]]],
    [[[420, 960], [450, 1060], [430, 1200], [480, 1330]], [[700, 1100], [730, 1180], [700, 1290]], [[560, 1080], [580, 1150]]], { b: 4, step: 56 })
  within(body, () => { r('S', P(rough([[150, 700], [1330, 700], [1330, 842], [1190, 866], [1110, 850], [1020, 880], [940, 862], [830, 900], [730, 872], [620, 896], [520, 868], [420, 890], [330, 866], [150, 850]], 5, 40, true)), 5); inks(4, [O('300,812 360,824 430,818'), O('560,830 640,842 720,834'), O('900,826 980,832 1060,820')]) }); ink(P(lines(body)[0].filter(([, y]) => y > 0)), 6)
  // the lit tops of the ledges, under the left one its shaded belly
  at('belly', 0, 0, 1, 0, () => within(body, () => r('O', P('40,1160 330,1160 344,1196 318,1240 262,1290 206,1350 40,1350'), 5)));
  at('ledge', 0, 0, 1, 0, () => within(body, () => r('B', P('1136,1120 1450,1120 1450,1260 1330,1330 1262,1292 1206,1262 1160,1204'), 5))); ink(P(lines(body)[0].filter(([x, y]) => y > 0)), 6)
  r('S', P(rough([[74, 1190], [120, 1166], [306, 1150], [360, 1172], [300, 1204], [130, 1222]], 4, 50, true)), 5); r('S', P(rough([[1150, 1120], [1200, 1098], [1380, 1112], [1432, 1150], [1370, 1168], [1210, 1156]], 4, 50, true)), 5)
  // the dry beach above it
  bold(() => r('S', B('236,774! 270,728 330,694 450,644 640,606 860,606 1040,640 1140,688 1196,726 1242,772! 1130,748 1000,774 760,756 520,770 380,748'), 6), 2); inks(4, ['350,726 430,706 510,714', '970,718 1050,708 1120,728', '640,730 740,722 820,732'].map(t => O(t))); [[440, 738], [560, 728], [880, 736], [1020, 744]].forEach(([x, y]) => dot(x, y, 7, 4))
  // a green crown on it
  { const g = walk(O('360,690 470,640 620,606 780,594 940,602 1060,636 1160,696'), 40, .25); r('G', [['M', g[0][0], g[0][1]], ...hem(g.slice(0, -1), 32, 2, .1), ['C', g.at(-2)[0] + 14, g.at(-2)[1] - 4, 1150, 680, 1176, 700], ['C', 1060, 684, 900, 690, 760, 694], ['C', 620, 698, 480, 676, 360, 690], ['Z']], 6) }
  // hut on posts, palms leaning out over the lagoon
  at('hut', 30, -40, 1, 0, () => {
  bold(() => { r('B', P('800,570 856,570 854,692 802,692')); r('B', P('1024,570 1080,570 1078,692 1026,692')) }, 2)
  bold(() => { r('S', P('800,410 1080,410 1080,540 800,540')); r('B', P('770,536 1110,536 1110,574 770,574')); r('O', B('740,424! 850,340 940,236! 1040,340 1140,424! 1060,440 940,446 820,440')) }, 4)
  // steps lead up from the grass
  at('steps', 0, 0, 1, 0, () => { bold(() => each(4, i => r('S', P([[906 - i * 5, 576 + i * 35], [968 + i * 5, 576 + i * 35], [973 + i * 5, 611 + i * 35], [901 - i * 5, 611 + i * 35]]), 5)), 3) })
  r('B', Q(900, 448, 74, 88), 5); r('Y', Q(826, 456, 48, 44), 5); r('Y', Q(1002, 456, 48, 44), 5)
  { const roof = B('740,424! 850,340 940,236! 1040,340 1140,424! 1060,440 940,446 820,440'); within(roof, () => { inks(4, ['940,230 886,340 800,460', '940,230 918,350 898,470', '940,230 962,350 982,470', '940,230 994,340 1080,460'].map(t => O(t))); inks(5, [O('760,364 870,384 940,388 1010,384 1120,364')]) }); ink(roof, 6) } })
  palmTree(642, 652, 400, -150, { l: 230, w: 17, k: 6, n: 8, a: [-172, -130, -88, -44, 4, 160, 30] })
  boulder(1128, 712, 104, 62, 'B', 'S', 5)
  // grass closes round every foot
  for (const [x, y, k, b] of [[640, 668, .5, 0], [858, 664, .34, 1], [1082, 666, .34, 0]]) tussock('M', x, y, k, b ? [[-90, 80], [-40, 120], [10, 140], [50, 110], [96, 74]] : [[-100, 70], [-56, 120], [0, 150], [30, 120], [100, 84]], 5)
  // the surface of the water, cut like glass
  ink(O('-20,764 120,744 240,774 380,748 520,770 760,756 1000,774 1130,748 1260,772 1390,746 1520,768'), 13)
  // coral stands on the lit ledge, fan and weed in the sand
  // a sandy bed, lumps of rock in it
  r('Y', B('-20,1440! 160,1420 380,1450 620,1436 860,1460 1100,1440 1320,1452 1520,1430! 1520,1530! -20,1530!'), 6); inks(4, ['60,1470 140,1462 210,1472', '640,1476 720,1468 800,1480', '1240,1490 1330,1480 1410,1490'].map(t => O(t)))
  const branchy = (c, x, y, k, t) => at('coral', x, y, k, 0, () => { bold(() => solid(c, 4, B('-64,14! -40,-4 -24,-40 24,-40 40,-4 64,14! 0,24'), ...t.map(([p, w]) => LIMB(p, w))), 2); inks(4, t.map(([p]) => O(pp(p).map(([a, b]) => [a + 2, b])).slice(0, 2))); inks(4, [O('-46,12 -30,4 -16,10'), O('16,12 32,4 46,12')]) })
  branchy('O', 178, 1184, .62, [['0,10 -10,-70 -50,-150 -60,-230', [30, 26, 24, 20]], ['-10,-60 50,-120 60,-210', [24, 22, 19]], ['-40,-130 -110,-160 -130,-220', [22, 20, 18]], ['54,-140 110,-170 130,-240', [20, 19, 17]]])
  branchy('R', 1326, 1136, .66, [['0,10 10,-60 -20,-150 0,-230', [32, 27, 24, 20]], ['8,-60 70,-120 110,-170', [24, 22, 19]], ['-14,-130 -80,-170 -90,-240', [22, 20, 18]], ['0,-20 -80,-60 -140,-120', [24, 21, 18]]])
  // the fan stands on its own foot in the sand
  at('fan', 520, 1452, 1.02, 3, () => { const s = PUFF(B('0,-30! -40,-50 -150,-90 -180,-180 -110,-270 0,-300 120,-266 180,-170 140,-80 40,-50'), 50, 14, 0); bold(() => { r('R', B('-20,-60! -16,-20 -52,10! 0,20 52,10! 16,-20 20,-60!'), 5); r('R', s, 6) }, 3); inks(5, ['0,-40 0,-140 -10,-260', '0,-60 -60,-140 -90,-230', '0,-60 60,-150 90,-230', '-40,-110 -110,-126 -150,-164', '44,-116 110,-126 150,-154', '-4,-150 30,-200 34,-260', '-70,-150 -60,-214'].map(t => O(t))) })
  const brain = (x, y, q, c) => { const s = B([corner([x - q, y]), [x - q * .9, y - q * .5], [x - q * .4, y - q * .84], [x + q * .3, y - q * .86], [x + q * .88, y - q * .5], corner([x + q, y]), [x, y + q * .1]]); bold(() => r(c, s), 3); within(s, () => inks(5, (q > 120 ? [-.62, -.2, .24, .64] : [-.36, .3]).flatMap((v, j) => [O(Array.from({ length: 25 }, (_, i) => [x + (i / 12 - 1) * q, y + v * -q * .8 - 40 + q * .3 + sin(i * 1.5 + j * 2) * q * .1]))]))) }
  brain(1030, 1490, 130, 'R'); brain(1450, 1500, 100, 'O')
  // tube sponges in the corner, weed that streams up beside them and on the right
  for (const [x, y, h, w, a] of [[190, 1510, 250, 42, 4], [90, 1530, 210, 40, -8], [280, 1530, 160, 40, 10]]) at('sponge', x, y, 1, a, () => { bold(() => r('U', B([corner([-w * .5, 0]), [-w * .72, -h * .3], [-w * .7, -h * .6], [-w * 1.1, -h * .88], corner([-w * 1.05, -h]), corner([w * 1.05, -h]), [w * 1.1, -h * .88], [w * .74, -h * .6], [w * .8, -h * .3], corner([w * .5, 0])]), 6), 3); r('R', E(0, -h, w * 1.1, 24), 5); inks(4, [O([[-w * .3, -h * .7], [-w * .36, -h * .4], [-w * .28, -h * .15]]), O([[w * .36, -h * .6], [w * .3, -h * .3]])]) })
  // weed: long ribbons that swing with the current, every one broad in the middle, drawn out to a point, with its rib
  const ribbon = (c, x, y, h, amp, s, lean = 0, w = 25) => { const p = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [x + lean * t * t + amp * (.25 + .75 * t) * (sin(t * 2.3 * PI + s) - sin(s)), y - h * t] }); bold(() => r(c, STEM(p, [w * .5, w * .8, w, w * 1.08, w, w * .86, w * .6, 1.5]), 5), 2); inks(4, [O([[p[1][0] - 6, p[1][1]], [p[2][0] - 7, p[2][1]], [p[3][0] - 5, p[3][1]]]), O([[p[5][0] + 4, p[5][1]], [p[6][0] + 5, p[6][1]], [p[7][0] + 3, p[7][1]]])]) }
  ribbon('M', 1180, 1530, 400, 30, .2, 10); ribbon('G', 1290, 1540, 320, 30, 3.3, 0); ribbon('M', 1236, 1550, 230, 24, .4, -40)
  ribbon('G', 730, 1510, 400, 32, .2, 10); ribbon('M', 830, 1520, 290, 28, 3.3, 24)
  // a starfish on the rock
  at('seastar', 912, 1130, 1.55, 12, () => { bold(() => r('Y', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 31 : 66, i * 36 - 90))), 5), 2); inks(4, [0, 1, 2, 3, 4].map(i => L([pol(0, 0, 8, i * 72 - 90), pol(0, 0, 42, i * 72 - 90)]))) })
  // three fish of three kinds
  const angel = (x, y, k, f) => at('angel', x, y, [k * f, k], 0, () => { const s = B('-110,6! -70,-40 -20,-76 60,-150 110,-170! 84,-100 80,-40 78,0 80,40 84,100 110,170! 60,150 -20,80 -70,46'); bold(() => { r('O', B('70,0! 110,-40 160,-60! 142,0 160,60! 110,40'), 5); r('Y', s) }, 4); within(s, () => { r('O', B('-46,-110! -4,-110! 6,0 -4,120! -46,120! -34,0'), 5); r('O', B('58,-170! 130,-190! 130,190! 58,170! 46,0'), 5); at('face', 0, 0, 1, 0, () => r('R', B('-130,-110! -46,-110! -34,0 -46,120! -130,110!'), 5)) }); ink(s, 6); eye(-68, -6, 7); inks(4, [O('-104,12 -90,16 -80,12')]) })
  angel(98, 940, .74, -1)
  const slim = (x, y, k, f, a) => at('slim', x, y, [k * f, k], a, () => { const s = B('-120,2! -70,-40 10,-44 90,-10 90,14 10,46 -70,42'); bold(() => { r('U', B('80,2! 120,-34 160,-44! 146,2 160,48! 120,38'), 5); r('U', B('-30,-40! 10,-70 60,-60! 50,-28!'), 5); r('S', s) }, 3); within(s, () => r('U', B('-130,-60! 100,-60! 100,-4 0,-10 -120,-6!'), 5)); eye(-82, 8, 6); inks(4, [O('-54,-22 -44,4 -54,28'), O('-20,12 6,18 -14,28')]) })
  slim(650, 1000, 1.05, 1, -5)
  // a round one with a high back, seen a little larger
  at('round', 1366, 866, .76, 0, () => { const s = B('-104,12! -80,-40 -20,-84 50,-72 92,-20 92,24 50,74 -20,84 -80,50'); bold(() => { r('O', B('84,2! 116,-44 150,-54! 140,2 150,58! 116,48'), 5); r('O', B('-40,-70! -20,-116 40,-120 84,-84! 60,-52!'), 5); r('O', B('-10,76! 0,114 44,110! 50,66!'), 5); r('R', s) }, 3); within(s, () => { r('O', B('-120,-100! -44,-100! -34,0 -44,100! -120,100!'), 5) }); eye(-70, -12, 7); inks(4, [O('-100,18 -84,24 -72,18'), O('-6,-50 10,-34 -6,-18'), O('30,-48 46,-32 30,-16'), O('-10,0 6,16 -10,32'), O('26,2 42,18 26,34')]); bold(() => r('O', B('-24,18! 14,8 30,34! 4,46'), 5), 1) })
}),
scene('oasis', 'Oasis Camp', () => {
  bg('U'); r('Y', [['M', 1000, 130], ['C', 850, 100, 800, 300, 960, 370], ['C', 890, 290, 900, 180, 1000, 130], ['Z']], 5); for (const [x, y, q] of [[620, 190, 46], [1080, 260, 42], [440, 100, 44], [1180, 90, 44], [770, 90, 40]]) r('Y', STAR(x, y, q, 5, .46), 4)
  pen(4, () => { r('L', B('-20,620! 160,560 340,520! 520,600 760,640 980,560 1160,500! 1320,580 1520,560! 1520,1000! -20,1000!')); inks(4, [O('1160,500 1150,570 1210,630')]) }); r('O', land0('-10,860 400,800 900,820 1510,780'), 5)
  palmTree(80, 940, 570, 30, { l: 250, each: 1, a: [-168, 172, -120, -20, -66, 10] }); palmTree(1400, 880, 520, -70, { l: 280, each: 1, a: [-168, 172, -122, -18, -62, 12] })
  r('S', land0('-10,1010 400,970 900,980 1510,950'), 6); at('palmfoot', 0, 0, 1, 0, () => tussock('M', 80, 956, .62, TUFT, 5))
  // the great tent
  at('tent', 620, 1040, 1.06, 0, () => {
    inks(6, ['-200,-500 -200,-540', '200,-500 200,-540'].map(t => L(t)))
    bold(() => { r('S', P('-400,-240 400,-240 420,10 -420,10')); r('R', B('-450,-226! -340,-330 -200,-500! 0,-420 200,-500! 340,-330 450,-226!')) }, 6)
    // inside: carpets on the wall, lamp, cushions
    const door = P('-190,-226 190,-226 200,10 -200,10'); r('B', door); within(door, () => { r('L', P('-200,-40 200,-40 230,20 -230,20'), 5); r('R', Q(-90, -190, 180, 120), 5); inks(5, [Q(-76, -176, 152, 92)]); for (const x of [-44, 0, 44]) r('Y', P([[x, -166], [x + 21, -130], [x, -94], [x - 21, -130]]), 4) }); ink(door)
    // side walls in stripes
    for (const f of [-1, 1]) at('wall', 0, 0, [f, 1], 0, () => each(5, i => r(i % 2 ? 'O' : 'S', P([[200 + i * 41, -232], [241 + i * 41, -232], [246 + i * 43.5, 10], [203 + i * 43.5, 10]]), 5)))
    // roof stripes, the hem of pennants
    const top = [[-200, -500], [-150, -478], [-96, -452], [-40, -428], [0, -420], [40, -428], [96, -452], [150, -478], [200, -500]], roof = B('-450,-226! -340,-330 -200,-500! 0,-420 200,-500! 340,-330 450,-226!')
    const seam = i => { const x1 = -450 + i * 90, t = i <= 1 ? [-200, -500] : i >= 9 ? [200, -500] : top[i - 1], m = u => [t[0] + (x1 - t[0]) * u, t[1] + (-226 - t[1]) * u + 60 * u * (1 - u)]; return [t, m(.33), m(.67), [x1, -226]] }
    within(roof, () => each(10, i => { const l = i ? seam(i) : [[-200, -520], [-360, -400], [-440, -310], [-470, -226]], q = (i < 9 ? seam(i + 1) : [[200, -520], [360, -400], [440, -310], [470, -226]]).toReversed(); r(i % 2 ? 'S' : 'R', [...O(l), ['L', ...q[0]], ...O(q).slice(1), ['Z']], 5) })); ink(roof)
    each(12, i => { const x = -450 + i * 75; r(['Y', 'R', 'O'][i % 3], B([[x, -232], [x + 75, -232], [x + 68, -196], [x + 37.5, -166], [x + 7, -196]].map((q, j) => j < 2 ? Object.assign(q, { corner: true }) : q)), 5) })
    // flaps drawn aside
    for (const f of [-1, 1]) at('flap', 0, 0, [f, 1], 0, () => { bold(() => { r('R', B('80,-196! 204,-196! 214,-100 222,10! 176,14! 186,-60 150,-110 100,-150')); }, 4); inks(4, [O('120,-190 160,-130 196,-70'), O('160,-190 190,-120 206,-60 204,-6')]); r('Y', B('164,-106! 216,-104! 218,-76! 176,-74!'), 5) })
    // pole flags
    for (const x of [-200, 200]) r('O', P([[x, -556], [x + 78, -532], [x, -508]]), 5)
    at('lamp', 0, -164, .8, 0, () => { ink(L('0,-60 0,-34'), 5) })
  })
  // three cushions in the opening, one leaning on the others
  const cushion = (x, y, w, h, c, c2, a) => at('cushion', x, y, 1, a, () => { const s = B([[-w, -h], [0, -h * .84], [w, -h], [w * .9, 0], [w, h], [0, h * .88], [-w, h], [-w * .9, 0]].map((q, i) => i % 2 ? q : corner(q))); r(c, s, 6); r(c2, B([[-w * .5, -h * .5], [0, -h * .46], [w * .5, -h * .5], [w * .46, 0], [w * .5, h * .5], [0, h * .5], [-w * .5, h * .5], [-w * .46, 0]].map((q, i) => i % 2 ? q : corner(q))), 5) })
  cushion(556, 980, 70, 54, 'M', 'Y', -6); cushion(694, 986, 66, 48, 'G', 'S', 7)
  // the rug before it, with a tray of tea
  const rug = P('390,1070 850,1070 960,1240 280,1240'); inks(5, Array.from({ length: 9 }, (_, i) => L([[388 - i * 13.4, 1078 + i * 19.6], [366 - i * 13.4, 1082 + i * 19.6]])).concat(Array.from({ length: 9 }, (_, i) => L([[852 + i * 13.4, 1078 + i * 19.6], [874 + i * 13.4, 1082 + i * 19.6]])))); bold(() => r('R', rug), 4)
  within(rug, () => { r('Y', P('430,1092 810,1092 890,1216 350,1216'), 5); r('G', P('462,1108 778,1108 838,1200 402,1200'), 5); for (const [x, y, k] of [[496, 1154, .84], [744, 1154, .84]]) r('O', P([[x, y - 38 * k], [x + 48 * k, y], [x, y + 38 * k], [x - 48 * k, y]]), 5); at('medal', 620, 1154, 1, 0, () => { r('Y', P('0,-32 58,0 0,32 -58,0'), 5) }) })
  // the tea stands ready beside it on a brass tray
  at('tea', 134, 1186, 1.12, 0, () => { bold(() => r('Y', E(0, 6, 92, 28)), 3); bold(() => { at('grip', 0, 0, 1, 0, () => r('O', STEM('24,-62 74,-88 108,-54 88,-18 30,-14', [12, 13, 14, 13, 12]), 6)); solid('U', 3, B('-30,4! -46,-24 -40,-54 -20,-74! 20,-74! 40,-54 46,-24 30,4! 0,12'), STEM('-34,-26 -66,-44 -82,-84', [14, 10, 6])); r('O', B('-26,-70! -16,-92 0,-98 16,-92 26,-70! 0,-62')) }, 3); dot(0, -106, 7); inks(4, [O('-40,-44 0,-34 40,-44')]) })
  // under the right-hand palms: a brass lantern, water jars and dates on a low table
  const jar = (x, y, k, c, c2, f, e) => at('jar', x, y, [k * f, k], 0, () => { bold(() => { at('ear', 0, 0, 1, 0, () => r(e, STEM('24,-192 92,-206 120,-150 78,-96', [16, 16, 16, 16]), 6)); r(c, B('-40,-214! -30,-180 -84,-130 -92,-70 -50,0! 50,0! 92,-70 84,-130 30,-180 40,-214!')); r(c2, RR(-50, -236, 100, 28, 12)) }, 4); within(B('-40,-214! -30,-180 -84,-130 -92,-70 -50,0! 50,0! 92,-70 84,-130 30,-180 40,-214!'), () => r(c2, B('-110,-120! 0,-100 110,-120! 110,-72! 0,-50 -110,-72!'), 5)); inks(5, [L('-60,-98 -40,-76'), L('-40,-76 -20,-90'), L('-20,-90 0,-68'), L('0,-68 20,-88'), L('20,-88 40,-74'), L('40,-74 60,-96')]) })
  jar(1330, 1150, 1.25, 'R', 'Y', 1, 'Y'); jar(1180, 1190, 1.02, 'B', 'Y', -1, 'R')
  at('lantern', 1040, 1210, 1.06, 0, () => { bold(() => { ink(E(0, -262, 24, 26), 8); r('Y', B('-54,-176! -40,-216 0,-242! 40,-216 54,-176!')); r('O', P('-46,-176 46,-176 58,-56 -58,-56')); r('Y', B('-72,-56! 72,-56! 84,-6! 0,6 -84,-6!')) }, 4); r('S', B('0,-150! 24,-110 22,-76 0,-66 -22,-76 -24,-110'), 5) })
  tussock('G', 1440, 1200, 1.1, TUFT)
  // the pool with its palms' shade, stones and rushes
  r('G', HILL('-10,1310 200,1282 500,1290 800,1280 1100,1262 1510,1250', 40, 26, 2), 6); const pool = B('60,1400 260,1330 560,1312 860,1320 1160,1300 1400,1330 1500,1400 1520,1540 -20,1540'); r('U', pool, 6)
  gone(() => { r('U', B('-20,1440! 300,1400 700,1420 1100,1390 1520,1430! 1520,1540! -20,1540!'), 5) }); ripples(P('400,1340 940,1330 940,1500 640,1500 640,1420 400,1420'), 1345, 1490, 34, 60, 4, 7)
  crag('B', [[-30, 1350], [60, 1320], [160, 1330], [240, 1380], [330, 1400], [370, 1450], [330, 1490], [200, 1500], [-30, 1500]], [['S', [[-40, 1400], [90, 1390], [230, 1430], [380, 1440], [380, 1300], [-40, 1300]]]], [[[90, 1390], [100, 1460]], [[230, 1430], [240, 1480]]], { b: 3, step: 56 }); crag('B', [[1530, 1330], [1430, 1320], [1330, 1350], [1240, 1410], [1250, 1460], [1360, 1490], [1530, 1490]], [['S', [[1540, 1400], [1420, 1390], [1330, 1420], [1230, 1430], [1230, 1300], [1540, 1300]]]], [[[1420, 1390], [1430, 1470]]], { b: 3, step: 56 })
  const reeds = (x, k, n) => each(n, i => { const b = (i - (n - 1) / 2) * 46 * k; r(i % 2 ? 'M' : 'G', BLADE(x + (i - (n - 1) / 2) * 26 * k, 1540, (190 + i * 67 % 90) * k, b, 38 * k), 5) })
  reeds(70, 1, 5); reeds(1440, 1.1, 5); for (const [x, y, q] of [[430, 1450, 70], [560, 1480, 56], [1020, 1440, 74]]) { r('G', [['M', x, y], ['L', x + q, y - 8], ['C', x + q * .8, y + q * .42, x - q * .8, y + q * .42, x - q, y], ['C', x - q * .9, y - q * .4, x + q * .4, y - q * .46, x + q * .8, y - q * .2], ['Z']], 5) }
  at('lily', 1000, 1440, 1.1, 0, () => { r('G', [['M', 0, 8], ['L', 130, -8], ['C', 110, 46, -110, 52, -130, 6], ['C', -120, -30, 60, -40, 112, -26], ['Z']], 5); bold(() => { for (const [a, l] of [[-150, 88], [-30, 88], [-120, 100], [-60, 100], [-90, 106]]) r(a % 60 ? 'L' : 'S', PET(0, 6, a, 0, l, 56, .55), 5); for (const [a, l] of [[-138, 62], [-42, 62], [-90, 60]]) r('L', PET(0, 12, a, 0, l, 48, .55), 5) }, 3) })
}),
scene('glacier', 'Glacier Bay', () => {
  bg('P'); r('Y', E(392, 372, 112), 5); pen(4, () => swell('S', [[700, 150, 60, 34], [770, 120, 70, 50], [850, 146, 60, 40], [780, 170, 130, 24]], 4))
  const pk = (t, planes, lines) => crag('E', t, planes, lines, { step: 56, amp: 9, w: 5 })
  // far peak at the head of the valley, then the two walls that hold the ice
  pk([[520, 540], [610, 420], [650, 380], [700, 300], [760, 372], [830, 410], [930, 540]], [['L', [[700, 290], [716, 370], [690, 440], [730, 560], [960, 560], [860, 380]]]], [[[640, 430], [630, 480]], [[790, 420], [800, 460]]])
  // the glacier fills the valley from wall to wall and bends with it
  const LI = pp('640,452 604,520 524,590 384,670 204,740 44,790 -40,820'), RI = pp('800,452 846,530 896,600 1006,670 1176,730 1376,780 1540,800'), ice = P([...LI, [-40, 1000], [1540, 1000], ...RI.toReversed(), [762, 438], [718, 432], [676, 440]])
  r('M', ice, 5)
  // crevasses: broken curves right across it, bowed downhill because the middle moves fastest
  const hem2 = [...ice]
  within(ice, () => { const cross = (u, k) => { const a = along(LI, u).p, b = along(RI, u).p, x = a[0] + (b[0] - a[0]) * k; return [x, a[1] + (b[1] - a[1]) * k + (18 + 86 * u) * 4 * k * (1 - k)] }
    // each opens at the rock wall or at a moraine and runs out into the ice
    const crack = (u, k0, k1, w = 5) => inks(w, [O([0, .2, .4, .6, .8, 1].map(z => { const [x, y] = cross(u + (k1 > k0 ? 1 : -1) * z * .02, k0 + (k1 - k0) * z); return [x, y + sin(z * 13 + u * 40) * 4] }))])
    // moraines: two bands of rubble carried down the middle, bending with the valley
    for (const k of [.4, .7]) { const m = Array.from({ length: 9 }, (_, i) => cross(i * .125, k)), z = i => 4 + i * 2.4; const s = B([corner([m[0][0] - 10, m[0][1] - 40]), corner([m[0][0] + 10, m[0][1] - 40]), ...m.slice(1).map(([x, y], i) => [x + z(i + 1) + 8, y]), ...m.slice(1).map(([x, y], i) => [x - z(i + 1) - 4, y]).reverse()]); hem2.push(...s); r('E', s, 4) }
    // no crevasse reaches from edge to edge: every strip of ice stays whole
    short(hem2, () => { for (const [u, a, b] of [[.13, 0, .3], [.2, 1, .76], [.27, 0, .22], [.3, .4, .62], [.36, 1, .74], [.4, 0, .34], [.47, .4, .66], [.5, 1, .8], [.53, 0, .24], [.6, .7, .46], [.62, 1, .73], [.65, 0, .35], [.72, .4, .6], [.75, 1, .8], [.78, 0, .28], [.83, .7, .5]]) crack(u, a, b) }, 16) })
  pk([[-40, 840], [-40, 400], [50, 350], [150, 250], [230, 330], [320, 380], [420, 450], [530, 470], [642, 455], [607, 522], [527, 592], [387, 672], [207, 742], [47, 792]], [['L', [[150, 240], [176, 360], [150, 460], [220, 560], [190, 680], [240, 800], [700, 800], [700, 400], [300, 240]]], ['S', [[-40, 460], [30, 430], [80, 470], [150, 390], [200, 450], [260, 400], [310, 440], [370, 420], [420, 200], [-40, 200]]]], [[[60, 520], [90, 600], [60, 700]], [[300, 480], [320, 560], [290, 640]], [[420, 500], [430, 570]], [[10, 600], [20, 700]]])
  pk([[1540, 810], [1540, 330], [1460, 270], [1390, 310], [1300, 220], [1200, 90], [1110, 210], [1030, 290], [960, 380], [880, 420], [798, 455], [843, 532], [893, 602], [1003, 672], [1173, 732], [1373, 782]], [['L', [[1200, 80], [1220, 220], [1180, 340], [1260, 470], [1230, 600], [1300, 800], [1560, 820], [1560, 100]]], ['S', [[960, 350], [1040, 330], [1080, 380], [1140, 300], [1190, 380], [1250, 300], [1310, 370], [1370, 350], [1430, 410], [1480, 350], [1560, 420], [1560, 40], [960, 40]]]], [[[1080, 430], [1060, 530], [1100, 620]], [[970, 440], [980, 540]], [[1130, 560], [1150, 660]], [[1350, 460], [1340, 560], [1380, 670]], [[1470, 470], [1490, 600]], [[1290, 420], [1300, 480]]])
  // the front: the ice breaks off in one wall from shore to shore, split from top to bottom; broad lit faces and narrow shaded ones share their cracks
  gone(() => {
  r('K', P(rough([[-40, 846], [90, 858], [210, 836], [330, 868], [470, 850], [600, 880], [760, 862], [900, 884], [1040, 856], [1180, 868], [1300, 838], [1420, 852], [1540, 826], [1540, 1098], [-40, 1098]], 12, 50, true)), 5)
  const wide0 = [132, 44, 156, 50, 118, 46, 170, 48, 104, 60, 150, 46, 128, 52, 160, 44, 150], tops = [886, 910, 900, 930, 916, 944, 900, 936, 950, 962, 912, 940, 926, 936, 890, 914, 880]
  let wx = -50; const split = [[wx, 890]]; wide0.forEach((w, i) => split.push([wx += w, (tops[i] + (tops[i + 1] ?? 880)) / 2 + (i % 2 ? -8 : 6)]))
  const seam = split.map(([x, y], i) => rough([[x, y], [x + [8, -10, 4, -6][i % 4], y + (1098 - y) * .4], [x + [-4, 6, -8, 10][i % 4], y + (1098 - y) * .7], [x + [2, -4, 6, 0][i % 4], 1100]], 4, 44))
  bold(() => wide0.forEach((w, i) => { const A = seam[i], Z = seam[i + 1], x = A[0][0], y = tops[i], top = w > 90 ? [[x + w * .12, y + 4], [x + w * .3, y - 20 - 14 * (i % 3)], [x + w * .44, y - 6], [x + w * .66, y - 26 + 10 * (i % 2)], [x + w * .84, y + 6]] : [[x + w * .5, y - 4]]
    r(w > 90 ? 'SMS'[(i / 2) % 3] : 'K', P([...A, ...Z.toReversed(), ...top.toReversed()]), 5) }), 2)
  wide0.forEach((w, i) => { if (w < 90) return; const x = split[i][0], y = tops[i], s = i % 4 ? 1 : -1; inks(4, [L(rough([[x + w * .44, y - 4], [x + w * (.44 + .06 * s), y + 60], [x + w * (.4 - .02 * s), y + 112]], 4, 34)), L(rough([[x + w * (.5 + .22 * s), 1092], [x + w * (.5 + .2 * s), 1050], [x + w * (.5 + .27 * s), 1010]], 4, 30)), L(rough([[x + w * (.5 - .24 * s), y + 70], [x + w * (.5 - .3 * s), y + 116]], 4, 30))]) })
  })
  // the front: one wall from shore to shore, broken off in blocks; each shows a broad lit face and beside it, without a gap, its narrow shaded side
  { const wide = [176, 150, 214, 138, 190, 160, 206, 144, 196, 170], y0 = [850, 872, 842, 880, 856, 888, 846, 878, 850, 868, 846], seams = []; let x = -60
    wide.forEach((w, i) => { seams.push([x, y0[i]], [x + w * [.68, .62, .72][i % 3], y0[i] + [-14, 10, -6][i % 3]]); x += w }); seams.push([x, 850])
    const down = seams.map(([x, y], i) => rough([[x, y], [x + (i % 2 ? 10 : -4), y + (1100 - y) * .45], [x + (i % 2 ? 22 : -10), 1102]], 5, 50))
    at('icewall', 0, 0, 1, 0, () => bold(() => seams.slice(0, -1).forEach(([u, y], i) => { const [v, z] = seams[i + 1], w = v - u; r(i % 2 ? 'L' : 'K', P([...(i % 2 ? [] : [[u + w * .3, y - 16], [u + w * .46, (y + z) / 2 + 2], [u + w * .74, z - 18]]), ...down[i + 1], ...down[i].toReversed()]), 5) }), 2))
    inks(4, seams.slice(0, -1).flatMap(([u, y], i) => { const w = seams[i + 1][0] - u; return i % 2 ? [] : [L(rough([[u + w * .34, y + 34], [u + w * .4, y + 84], [u + w * .3, y + 134]], 4, 34)), L(rough([[u + w * .72, 1070], [u + w * .66, 1026], [u + w * .74, 976]], 4, 30))] })) }
  r('U', B('-20,1080! 300,1072 760,1078 1200,1070 1520,1080! 1520,1520! -20,1520!'), 5); const sea = P('0,1100 1500,1100 1500,1500 0,1500')
  // reflections and brash ice under the wall
  const block = (x, y, w, h, c, c2) => bold(() => { const p = rough([[x - w * .5, y], [x - w * .42, y - h * .7], [x - w * .06, y - h], [x + w * .3, y - h * .8], [x + w * .5, y - h * .3], [x + w * .48, y]], 3, 40, true); r(c, P(p), 5); within(P(p), () => r(c2, P([[x - w * .06, y - h * 1.1], [x + w * .04, y - h * .5], [x - w * .02, y + 9], [x + w, y + 9], [x + w, y - h * 1.1]]), 5)) }, 2)
  block(790, 1108, 120, 66, 'M', 'K'); block(1010, 1112, 110, 56, 'M', 'K'); block(900, 1130, 150, 76, 'M', 'K'); block(560, 1116, 100, 50, 'M', 'K'); inks(5, [lap(900, 1142, 130, 10), lap(740, 1122, 60, 8), lap(1070, 1126, 70, 8)])
  for (const [x, y, w, h] of [[640, 1150, 160, 14], [380, 1140, 130, 14]]) r('K', LENS(x, y, w, h), 4)
  const floe = (x, y, w, h, c = 'M', turn = 0) => { const top = rough([[x - w, y], [x - w * .6, y - h], [x + w * .1, y - h * 1.2], [x + w * .8, y - h * .8], [x + w, y - h * .1], [x + w * .4, y + h * .5], [x - w * .5, y + h * .5]], h * .1, w * .5, true), low = [[x - w, y], [x - w * .5, y + h * .5], [x + w * .4, y + h * .5], [x + w, y - h * .1], [x + w * .94, y + h * .7], [x + w * .36, y + h * 1.3], [x - w * .46, y + h * 1.3], [x - w * .93, y + h * .8]]; bold(() => { r('K', P(low), 5); r(c, P(top), 5) }, 2); inks(5, [lap(x, y + h * 1.7, w * .8)]) }
  ripples(P('300,1110 1000,1110 700,1300 640,1500 500,1300'), 1130, 1330, 30, 60, 4, 8); floe(760, 1230, 130, 26); floe(1010, 1300, 170, 34); floe(660, 1370, 96, 24)
  // the great berg in front, cut by the sun into planes; the water has gnawed a notch along its foot
  const berg = [[770, 1400], [810, 1330], [900, 1300], [950, 1210], [1010, 1130], [1030, 1040], [1110, 960], [1170, 1050], [1200, 1140], [1260, 1160], [1310, 1070], [1390, 1010], [1440, 1110], [1480, 1210], [1540, 1260], [1540, 1410], [1420, 1400], [1300, 1420], [1100, 1404], [930, 1420]]
  const B1 = P(rough(berg, 6, 60, true)); bold(() => r('M', B1, 6), 5)
  within(B1, () => {
    const face = (c, t) => r(c, P(rough(t, 5, 60, true)), 5)
    face('K', [[1110, 950], [1130, 1060], [1090, 1150], [1150, 1240], [1130, 1330], [1180, 1440], [1330, 1440], [1300, 1330], [1290, 1180], [1240, 1100], [1190, 1000], [1140, 920]]); face('K', [[950, 1205], [1010, 1240], [980, 1320], [1040, 1440], [760, 1440], [760, 1330]])
    face('K', [[1390, 1000], [1400, 1110], [1370, 1200], [1420, 1290], [1400, 1440], [1560, 1440], [1560, 1100]]); face('L', [[780, 1370], [960, 1360], [1160, 1374], [1330, 1360], [1560, 1370], [1560, 1440], [760, 1440]])
    inks(4, [[[1080, 1010], [1070, 1090], [1030, 1160]], [[1050, 1190], [1060, 1270], [1040, 1340]], [[1180, 1160], [1200, 1240], [1190, 1310]], [[1320, 1110], [1310, 1190], [1330, 1280]], [[1450, 1160], [1470, 1240], [1450, 1320]], [[870, 1330], [930, 1290]], [[1240, 1290], [1250, 1340]]].map(t => L(rough(t, 4, 34))))
  }); ink(B1, 6)
  inks(5, [lap(1160, 1440, 330, 16), lap(1000, 1470, 190, 14), lap(1360, 1476, 150, 14)])
  // a rocky point with fireweed opens the view on the left
  crag('E', [[-30, 1190], [80, 1160], [200, 1200], [300, 1280], [430, 1310], [520, 1390], [560, 1470], [640, 1540], [-30, 1540]], [], [[[510, 1430], [500, 1470], [540, 1500]]], { b: 4, w: 6 })
  // fireweed: a green stalk, long leaves on its lower half, open flowers side by side above them, closed buds up to the tip
  const fireweed = (x, y, k, a, n, leaves) => at('fire', x, y, k, a, () => { const H = (n - 1) * 60
    bold(() => r('G', STEM([[0, -H - 170], [0, -H * .5], [-4, 200], [0, 620]], [9, 14, 16, 18]), 5), 2)
    for (const [v, s, l, g] of leaves) { bold(() => r(s > 0 ? 'M' : 'G', LF(s * 8, v, s > 0 ? -g : -180 + g, l, 60, s * 30, .42), 5), 2); ink(O(SPINE(s * 8, v, s > 0 ? -g : -180 + g, l * .74, s * 24).slice(2)), 4) }
    for (const [v, g, l, w] of [[96, 58, 74, 44], [140, 44, 66, 40], [184, 28, 58, 36]]) for (const s of [-1, 1]) bold(() => r('L', LF(s * 4, -H - v + (s > 0 ? 14 : 0), -90 + s * g, l, w, s * -12, .56), 5), 1)
    bold(() => r('L', LF(0, -H - 206, -90, 70, 42, 0, .5), 5), 1)
    for (let i = n - 1; i >= 0; i--) { const u = (i % 2 ? 1 : -1) * 48, v = -i * 60, q = 80 - i * 2, g0 = 12 + i * 31, G = [45, 135, 225, 315]; bold(() => solid('P', 5, E(u, v, q * .4), ...G.map(g => LF(u, v, g + g0, q, q * .84, 0, .64))), 2); inks(4, G.map(g => L([pol(u, v, q * .5, g + g0), pol(u, v, q * .78, g + g0)]))); r('Y', E(u, v, 18), 5) } })
  fireweed(404, 1300, .86, 9, 4, [[250, 1, 190, 40], [150, -1, 150, 34]]); fireweed(166, 1190, 1, 2, 6, [[300, 1, 200, 34], [220, -1, 190, 30], [120, 1, 170, 38]])
}),
scene('stormplain', 'Storm over the Plain', () => {
  bg('E')
  // the storm: a dark shelf and towers of cloud over it
  pen(5, () => { r('L', B('-20,-20! 1520,-20! 1520,430! 1380,470 1240,440 1100,480 940,440 800,476 640,440 480,470 320,430 160,466 -20,430!'), 5) })
  // one bolt, slim, down into the open field between the trees and the barn
  bold(() => r('Y', P('1050,250 1124,250 1052,452 1112,446 1058,556 1030,612 1082,606 1010,800 1026,676 966,684 1004,560 1012,514 960,520'), 6), 4)
  swell('E', [[200, 80, 190, 130], [440, 40, 170, 130], [60, 200, 170, 120], [330, 180, 170, 110], [560, 170, 140, 110]], 5); swell('S', [[1010, 60, 200, 130], [1290, 70, 210, 150], [1450, 200, 150, 120], [800, 150, 150, 110], [1130, 200, 180, 120], [960, 250, 150, 90], [1330, 270, 160, 90]], 5)
  swell('S', [[110, 330, 160, 80], [300, 300, 140, 90], [500, 310, 150, 90], [220, 390, 130, 60], [400, 400, 130, 60], [640, 340, 120, 80]], 5)
  // rain far away
  inks(5, Array.from({ length: 16 }, (_, i) => { const x = 60 + i * 34, y = 500 + (i * 53 % 60); return L([[x, y], [x - 24, y + 90 + (i * 37 % 60)]]) })); inks(5, Array.from({ length: 6 }, (_, i) => { const x = 1330 + i * 34, y = 520 + (i * 41 % 50); return L([[x, y], [x - 24, y + 80 + (i * 29 % 50)]]) }))
  r('M', land0('-20,792 300,770 700,790 1100,776 1520,790'), 5); inks(4, ['100,800 300,790 460,806', '620,806 800,800', '1180,800 1330,796 1460,804'].map(t => O(t)))
  // the farm: a whole barn, a silo, trees bent by the wind
  const bent = (x, y, k, c) => at('bent', x, y, k, 0, () => { solid('B', 5, STEM('0,10 6,-80 40,-150 100,-200', [18, 14, 11, 7]), STEM('20,-110 70,-130 130,-130', [9, 7, 4])); for (const [a, b, u, v] of [[60, -210, 80, 44], [150, -170, 90, 44], [120, -240, 80, 40]]) r(c, PUFF(E(a, b, u, v, 10), 36, 20, 1, .8), 5) })
  bent(560, 872, .76, 'G'); bent(664, 892, .92, 'M')
  bold(() => r('S', P('1390,850 1390,630 1454,630 1454,850'), 5), 3); bold(() => r('O', B('1384,634! 1396,590 1422,574 1448,590 1460,634!'), 5), 3); inks(4, ['1392,690 1422,696 1452,690', '1392,750 1422,756 1452,750'].map(t => O(t)))
  home('barn', 1130, 860, .95, { w: 150, h: 110, d: 180, p: 84, e: 12, o: 20, c: 'R', c2: 'R', roof: 'B', t: 20, contour: 4 }, ({ on }) => { r('S', Q(40, -86, 70, 86), 5); inks(6, [L('56,-68 94,-18'), L('94,-68 56,-18')]); r('S', Q(54, -148, 42, 40), 5); inks(4, [.2, .4, .6, .8].map(u => L([on(u, 10), on(u, 96)]))) })
  // the field sways in long soft waves, the wheat tops of each row bowed one way
  const row = (c, pts, q, gap, w) => { const W = walk(O(pts), gap, .22); r(c, [['M', W[0][0], W[0][1]], ...hem(W, q * .62, 0), ['L', 1520, 1530], ['L', -20, 1530], ['Z']], w); inks(4, W.slice(1).flatMap(([x, y], i) => [0, .38].slice(0, 1 + i % 2).map(z => { const h = q * rnd(.7, 1.1), X = x - gap * z; return O([[X - h * .3, y + h * .9 + z * 8], [X - h * .18, y + h * .4], [X + h * .1, y + z * 8]]) }))) }
  row('Y', '-20,884 300,858 700,880 1100,870 1520,884', 30, 58, 5); row('O', '-20,972 260,946 620,976 1000,954 1520,980', 40, 76, 5); row('Y', '-20,1080 340,1060 740,1088 1160,1060 1520,1096', 52, 98, 5); r('S', land0('-20,1190 400,1160 800,1190 1200,1160 1520,1196'), 5)
  inks(4, ['236,1290 300,1282 360,1286', '700,1260 740,1254 770,1256', '1030,1250 1070,1246 1100,1248'].map(t => O(t)))
  // the wind pump stands over everything
  const X = 330; bold(() => { for (const [a, b] of [[-1, 0], [1, 0]]) r('B', P([[X + a * 34 - 14, 620], [X + a * 34 + 14, 620], [X + a * 126 + 18, 1180], [X + a * 126 - 18, 1180]]), 5) }, 3)
  for (const [y, h] of [[700, 26], [830, 28], [990, 30], [1130, 30]]) { const q = v => 34 + 92 * (v - 620) / 560 - 13; r('B', P([[X - q(y), y], [X + q(y), y], [X + q(y + h), y + h], [X - q(y + h), y + h]]), 5) }
  inks(8, [[1022, 1128]].flatMap(([a, b]) => { const q = v => 34 + 92 * (v - 620) / 560 - 16; return [L([[X - q(a), a], [X + q(b), b]]), L([[X + q(a), a], [X - q(b), b]])] }))
  bold(() => { r('B', P('384,504 700,486 700,514 384,532'), 5); r('R', P('640,462 790,404 772,490 790,576 640,520'), 5) }, 4); inks(5, [L('656,474 656,512'), L('676,474 766,438'), L('676,492 756,490'), L('676,510 766,542')])
  at('platform', 0, 0, 1, 0, () => bold(() => r('S', P('290,612 370,612 384,650 276,650'), 5), 3))
  bold(() => each(12, i => at('blade', X, 520, 1, i * 30 + 8, () => { r(i % 2 ? 'S' : 'R', P('56,-14 214,-44 222,26 60,16'), 5); ink(L('84,0 190,-6'), 4) })), 4)
  bold(() => r('B', E(X, 520, 54), 5), 3); r('Y', E(X, 520, 19), 5)
  gone(() => r('S', P('290,612 370,612 384,650 276,650'), 5))
  for (const x of [206, 456]) tussock('M', x, 1200, .5, TUFT, 5)
  // the edge of the field before us: dark earth, out of it leaves and
  at('earth', 0, 0, 1, 0, () => r('B', land0('-20,1392 220,1370 520,1400 860,1384 1180,1404 1520,1376', 1530), 6))
  // ears close to us, bowed by the same wind but every one its own in height, tilt and age
  const wleaf = (c, x, h, b, w) => { const a = -90 + b * .2; bold(() => r(c, LF(x, 1560, a, h, w, b, .3), 6), 3); ink(O(SPINE(x, 1560, a, h * .7, b * .7).slice(3)), 4) }
  wleaf('M', 560, 250, 66, 74); wleaf('G', 930, 260, 60, 74)
  wheatB('Y', 'O', 770, 806, 1414, -66, 34, 6, .92); wheatB('O', 'Y', 1390, 1424, 1290, -78, 26, 6, 1.12)
  wleaf('G', 650, 230, 54, 72); wleaf('M', 1230, 250, 66, 72)
  wheatB('O', 'Y', 40, 74, 1290, -78, 26, 6, 1.14); wheatB('Y', 'O', 400, 446, 1418, -66, 36, 5, 1.08)
  wheatB('Y', 'O', 1070, 1112, 1420, -64, 32, 5, 1.08)
  wleaf('G', 130, 250, 62, 78); wleaf('M', 280, 200, 76, 72); wleaf('G', 800, 170, 70, 72); wleaf('M', 1010, 190, 72, 72); wleaf('G', 1330, 190, 50, 74)
}),
scene('redwoods', 'Among the Redwoods', () => {
  bg('Y'); pen(4, () => { r('S', E(760, 420, 230)); r('M', HILL('-10,760 400,720 760,760 1100,720 1510,760', 80, 60, 0)); each(6, i => { const x = [430, 560, 660, 890, 990, 1090][i], w = [30, 22, 18, 20, 26, 22][i]; r('L', P([[x - w * 1.3, 960], [x - w, 780], [x - w * .8, -20], [x + w * .8, -20], [x + w, 780], [x + w * 1.3, 960]]), 4); inks(4, [L([[x - w * .2, 40 + i * 30], [x - w * .1, 330]]), L([[x + w * .2, 400], [x + w * .1, 700 - i * 20]])]) }) })
  r('G', HILL('-10,940 400,920 760,900 1100,920 1510,940', 40, 40, 2), 5)
  // the trail
  const trail = B('700,930! 800,930! 830,1000 760,1080 800,1180 940,1300 1020,1520! 480,1520! 520,1340 620,1200 620,1080 690,1000'); r('S', trail, 6); gone(() => fill(trail, 74, 4, (x, y) => (x > 640 && x < 900 && y > 1180 && y < 1330) || y > 1360 ? [] : O([[x - 12, y + 2], [x - 4, y - 5], [x + 6, y - 5], [x + 12, y + 1]]), 26))
  // giants: ridged bark, roots that grip the ground
  const giant = (x, y, w, roots) => at('giant', x, y, 1, 0, () => {
    const s = B([[-w * .94, 0], [-w * .84, -130], [-w * .72, -300], [-w * .62, -700], [-w * .56, -y - 40], [w * .56, -y - 40], [w * .62, -700], [w * .72, -300], [w * .84, -130], [w * .94, 0], [w * .74, 110], [-w * .74, 110]].map((q, i) => [0, 4, 5, 9].includes(i) ? corner(q) : q))
    // trunk and buttress roots are one body: the roots leave it high up, spread, and sink into the ground side by side
    bold(() => r('O', J(s, ...roots.map(([t, h]) => T(t, h, 0, 1, true))), 0), 7)
    // two dark furrows that run out in points above the roots
    const g = (a, b, z) => B([corner([a * w, -y - 60]), [(a - .02) * w, -y * .6], [(a + .02) * w, -z - 260], corner([(a * .8 + b * .8) * w, -z]), [(b - .02) * w, -z - 280], [(b + .03) * w, -y * .56], corner([b * w, -y - 60])]); within(s, () => { r('B', g(-.42, -.2, 250), 5); r('B', g(.06, .3, 330), 5) })
    const m = []; for (const u of [-.5, -.32, -.1, 0, .18, .4, .5]) for (let v = -y + 20 + rnd(0, 120); v < -240; v += rnd(180, 300)) { const l = rnd(70, 150), k = z => u * w * (z > -260 ? 1 + (z + 260) / 260 * .4 : 1); m.push(O([[k(v), v], [k(v + l / 2) + rnd(-5, 5), v + l / 2], [k(v + l), v + l]])) } inks(4, m)
    // bark runs down along every root
    inks(5, roots.flatMap(([t, h, l]) => l.map(z => O(z))))
  })
  // boughs arch out from behind the trunks and hang heavy with needles
  gone(() => {
  drapeB(['M', 'B'], '320,470 430,470 550,506 660,590', [22, 18, 11, 4], 150); drapeB(['G', 'B'], '320,110 450,104 600,150 720,260', [26, 20, 13, 4], 180)
  drapeB(['G', 'B'], '1210,610 1110,600 1010,630 910,700', [20, 16, 10, 4], 135); drapeB(['M', 'B'], '1220,230 1100,210 960,250 850,350', [26, 20, 12, 4], 170)
  drapeB(['G', 'B'], '200,300 110,290 20,320 -70,400', [20, 16, 12, 6], 150); drapeB(['M', 'B'], '1360,330 1440,320 1520,350 1590,420', [20, 16, 12, 6], 150)
  })
  // boughs grow out from behind the trunks and arch down; twigs fringed with needles hang from them side by side
  gone(() => {
  at('bough', 0, 0, 1, 0, () => {
    boughC('M', 'B', '330,480 430,460 540,500 640,580', [21, 16, 9, 1.5], 170, 4); boughC('G', 'B', '330,120 450,90 580,120 700,215', [24, 18, 10, 1.5], 190, 5)
    boughC('G', 'B', '1200,590 1110,570 1010,600 920,680', [20, 15, 9, 1.5], 160, 4); boughC('M', 'B', '1200,220 1090,180 970,210 870,300', [24, 18, 10, 1.5], 190, 4)
    boughC('G', 'B', '180,280 90,260 0,290 -80,370', [20, 15, 9, 1.5], 170, 3); boughC('M', 'B', '1380,320 1450,300 1530,330 1600,410', [20, 15, 9, 1.5], 170, 3) })
  })
  // each bough is a limb that thins out, with sprays of needles that hang over one another on both sides of it
  const NEEDLES = (x, y, a, l, w, n = 7) => { const c = cos(a * PI / 180), s = sin(a * PI / 180), at1 = (u, v) => [x + u * l * c - v * w * s, y + u * l * s + v * w * c], env = u => sin(PI * (.2 + .7 * u)) ** .8, side = k => Array.from({ length: n }, (_, i) => { const u = i / n; return [at1(u, k * .33 * env(u)), at1(u + 1.3 / n, k * .54 * env(u + .5 / n))] }).flat(); return P([at1(-.02, 0), ...side(1), at1(1.14, 0), ...side(-1).reverse()]) }
  const bough = (t, ws, list) => { const spray = ([u, turn, l, w, c]) => { const q = along(pp(t), u), a = deg3(q.t) + turn, [x, y] = q.p; r(c, NEEDLES(x, y, a, l, w), 5); inks(4, [L([pol(x, y, l * .2, a), pol(x, y, l * .8, a)])]) }
    bold(() => { list.slice(0, -2).forEach(spray); r('B', STEM(t, ws), 5); list.slice(-2).forEach(spray) }, 1) }
  at('bough2', 0, 0, 1, 0, () => {
    const right = [[.42, -40, 118, 92, 'M'], [.3, 62, 168, 104, 'G'], [.98, 4, 156, 98, 'M'], [.66, 44, 172, 106, 'G']], left = right.map(([u, a, l, w, c]) => [u, -a, l, w, c === 'G' ? 'M' : 'G'])
    bough('330,130 440,92 550,112 650,180', [27, 22, 17, 10], right); bough('330,480 420,452 510,478 590,540', [25, 21, 16, 10], left.map(([u, a, l, w, c]) => [u, -a, l * .9, w * .95, c]))
    bough('1200,232 1100,186 990,202 890,270', [27, 22, 17, 10], left); bough('1200,600 1110,566 1020,590 940,650', [25, 21, 16, 10], right.map(([u, a, l, w, c]) => [u, -a, l * .9, w * .95, c]))
    bough('180,300 90,270 10,290 -80,370', [24, 20, 15, 8], left.slice(1)); bough('1380,340 1450,312 1530,336 1600,410', [24, 20, 15, 8], right.slice(1)) })
  giant(255, 1290, 230, [
    ['-130,-200 -210,-80 -300,20 -380,60', [50, 48, 40, 20], ['-170,-190 -230,-80 -310,0']],
    ['130,-200 190,-80 262,16 372,74', [50, 46, 30, 3], ['168,-190 206,-90 262,-10', '130,-150 174,-50 236,26']],
    ['-60,-160 -96,-30 -150,60 -190,110', [50, 48, 44, 30], ['-90,-150 -122,-40 -160,40', '-40,-120 -62,-20 -100,60']],
    ['60,-170 92,-50 130,40 190,96', [50, 48, 42, 22], ['60,-160 84,-50 120,40', '20,-110 40,-10 70,60']]])
  giant(1270, 1330, 250, [
    ['-140,-220 -206,-90 -288,10 -400,64', [54, 48, 31, 3], ['-184,-210 -230,-106 -290,-16', '-140,-160 -186,-66 -250,20']],
    ['150,-210 220,-90 300,0 380,50', [54, 50, 40, 20], ['190,-200 250,-90 320,0']],
    ['-70,-190 -112,-60 -160,30 -224,84', [54, 50, 42, 20], ['-60,-180 -96,-60 -150,30', '-30,-120 -50,-20 -84,50']],
    ['60,-170 90,-40 130,60 180,110', [54, 50, 44, 30], ['90,-160 120,-50 160,40', '30,-120 50,-10 80,70']]])
  // a hiker looks up
  gone(() => {
  at('hiker', 745, 1240, 1.18, 0, () => {
    // he walks away from us: one leg planted, the other knee bent, its boot lifted and showing the sole
    bold(() => { r('U', B('2,-132! 44,-132! 54,-96 52,-66 40,-40! 14,-46! 18,-72 8,-100'), 4); r('B', B('8,-52! 46,-46! 52,-18 40,4 18,4 6,-18'), 5) }, 5); inks(5, [O('14,-26 30,-22 46,-24')]); inks(4, [O('18,-10 28,-7 40,-10')])
    bold(() => { r('U', B('-50,-132! 4,-132! 0,-90 -10,-50 -12,-4! -46,-4! -48,-50 -54,-90'), 4); r('B', B('-52,-14! -8,-14! -4,12 -8,24! -60,24! -60,8'), 5); r('Y', LIMB('44,-210 74,-176 92,-186', [18, 16, 14])); r('S', LIMB('-46,-212 -70,-170 -60,-134', [16, 14, 13])); r('Y', B('-52,-226! 0,-240 52,-226! 50,-170 46,-116! 0,-108 -46,-116!')) }, 5)
    bold(() => { r('S', E(0, -268, 30, 32)); r('G', B('-60,-276! -34,-290 -28,-318 0,-326 28,-318 34,-290 60,-276! 0,-258')) }, 4)
    bold(() => { r('R', RR(-42, -230, 84, 104, 24)); r('O', RR(-50, -254, 100, 30, 14)) }, 4); r('O', RR(-26, -176, 52, 42, 10), 5); ink(L('97,-262 105,18'), 13); bold(() => solid('S', 4, E(92, -192, 16, 20), LIMB('88,-204 114,-206', [7, 7]), LIMB('88,-191 116,-192', [7, 7]), LIMB('88,-178 113,-178', [7, 7])), 3); inks(4, [L('100,-198 114,-199'), L('100,-185 114,-185')]); inks(4, [L('-24,-222 -24,-184'), L('24,-222 24,-184'), L('-30,-254 -30,-226'), L('30,-254 30,-226')])
  })
  })
  at('walker', 698, 1266, 1.14, 0, () => {
    // he walks away from us: one leg planted, the other knee bent, its boot lifted and showing the sole
    bold(() => { r('U', B('2,-192! 54,-192! 62,-136 60,-92 46,-52! 12,-58! 18,-98 8,-140'), 4); r('B', B('6,-66! 52,-60! 58,-26 44,0 18,0 4,-24'), 5) }, 4); inks(5, [O('16,-34 31,-29 47,-32')]); inks(4, [O('20,-16 29,-12 40,-16')])
    bold(() => { r('U', B('-58,-192! 4,-192! 0,-122 -10,-66 -10,-4! -50,-4! -54,-66 -62,-122'), 4); r('B', B('-56,-16! -4,-16! 0,12 -4,26! -66,26! -66,8'), 5) }, 4)
    // jacket with both sleeves, hands, neck, hair under the hat
    at('staff', 0, 0, 1, 0, () => bold(() => r('B', B('142,-350! 158,-357 173,-349! 175,-250 173,-120 176,20! 161,28 145,21! 142,-120 145,-250'), 5), 2))
    bold(() => { r('S', B('-116,-172! -124,-142 -122,-114 -114,-94 -101,-88 -90,-98 -87,-120! -81,-106 -72,-110 -72,-128 -82,-148 -86,-172!')); r('Y', LIMB('-56,-288 -92,-248 -108,-206 -101,-164', [23, 21, 20, 18])); r('Y', LIMB('52,-288 94,-250 122,-208 144,-208 162,-234', [23, 21, 19, 17, 15])); r('S', B('-22,-386! 22,-386! 26,-308! -26,-308!')); r('Y', B('-72,-300! -34,-322 34,-322 72,-300! 74,-244 64,-172! 0,-162 -64,-172! -74,-244')) }, 4)
    bold(() => { r('B', B('-36,-403! 36,-403! 38,-379 24,-363 0,-359 -24,-363 -38,-379')); r('O', B('-64,-393! -38,-407 -32,-443 0,-453 32,-443 38,-407 64,-393! 0,-385')) }, 4); inks(4, [O('-30,-413 0,-405 30,-413')])
    // the pack hangs on his back, the blanket rolled up below it
    bold(() => { r('R', RR(-42, -306, 84, 116, 20)); r('M', RR(-56, -200, 112, 32, 15)) }, 3); r('O', B('-48,-290! -42,-314 42,-314 48,-290! 42,-278 0,-272 -42,-278'), 5); r('O', RR(-22, -240, 44, 32, 9), 5); inks(4, [L('-30,-194 -30,-176'), L('30,-194 30,-176')])
    inks(4, [O('-112,-112 -109,-98'), O('-102,-114 -100,-98')])
    bold(() => solid('S', 4, E(160, -246, 22, 23), LIMB('156,-260 185,-262', [8, 8]), LIMB('156,-246 188,-247', [8, 8]), LIMB('156,-232 184,-231', [8, 8])), 3); inks(4, [L('166,-254 182,-255'), L('166,-239 183,-239')])
  })
  // ferns along the trail, every frond bent its own way, and toadstools under them
  frond('M', '-20,1500 60,1330 50,1180', 10, 84); frond('G', '60,1550 170,1380 330,1300', 11, 92); frond('M', '130,1560 300,1450 470,1420', 11, 84); frond('G', '-20,1560 90,1470 230,1500', 8, 84)
  frond('M', '1520,1480 1440,1330 1470,1190', 10, 84); frond('G', '1450,1550 1360,1390 1210,1320', 11, 92); frond('M', '1390,1560 1240,1450 1080,1430', 11, 84); frond('G', '1530,1560 1430,1480 1300,1510', 8, 84)
  // grass closes over the tips of the roots
  tussock('M', 890, 1412, .62, [[-104, 70], [-62, 130], [-14, 170], [26, 150], [70, 120], [108, 60]], 5); tussock('G', 462, 1410, .66, TUFT, 5); tussock('G', 1024, 1420, .6, TUFT, 5)
  const cap = (x, y, q, a, w = 1) => at('cap', x, y, [q * w, q], a, () => bold(() => { r('Y', B('-24,0! -18,-40 -22,-90! 22,-90! 18,-40 28,0! 0,8')); r('R', B('-84,-78! -56,-130 0,-152 56,-130 84,-78! 0,-56')); at('spots', 0, 0, 1, 0, () => (q < 1 ? [[-34, -98], [26, -114]] : [[-42, -98], [2, -124], [44, -98]]).forEach(([u, v]) => r('S', E(u, v, 19 / min(q, 1), 17 / min(q, 1)), 5))) }, 3)); cap(540, 1500, .86, -12); cap(652, 1520, 1.12, 4); cap(786, 1509, .86, 10)
}),
scene('geysers', 'Geyser Basin', () => {
  bg('K')
  pen(4, () => { r('L', land0('-10,650 200,590 420,640 700,580 1000,630 1260,560 1510,610')); inks(4, ['150,620 220,610 300,640', '1180,610 1270,586 1360,610'].map(t => O(t))) })
  // steam drifts away to the right in light line, cloud after cloud, thinner with the distance
  swell('L', [[1450, 100, 90, 60], [1360, 130, 90, 66], [1500, 170, 80, 50], [1420, 200, 80, 46]], 4); swell('S', [[1160, 130, 110, 84], [1270, 170, 100, 76], [1060, 190, 110, 90], [1180, 250, 120, 80], [1300, 260, 80, 50], [1070, 310, 90, 60]], 4)
  swell('L', [[850, 190, 110, 90], [950, 140, 100, 80], [780, 280, 90, 80], [960, 260, 120, 96], [860, 350, 110, 80], [970, 380, 90, 60], [860, 450, 80, 56]], 4)
  r('G', SPIRES('-20,790 260,770 560,790 820,780 1160,770 1520,790', 52, 104), 5)
  r('S', land0('-10,820 300,800 700,810 1100,800 1510,820'), 5)
  // a sister vent smokes in the middle distance
  r('M', B('1052,834! 1034,790 1056,752 1030,716 1040,668 1080,640 1090,596 1136,580 1172,604 1168,644 1136,660 1138,700 1112,724 1118,766 1090,794 1086,834!'), 4); inks(4, ['1076,800 1080,764 1066,732 1080,696', '1110,640 1130,622 1142,632'].map(t => O(t))); r('O', B('980,880! 1020,850 1046,826! 1092,826! 1116,850 1160,880! 1070,892'), 5); inks(4, ['1050,836 1034,864', '1088,836 1104,862', '1070,840 1070,868'].map(t => O(t)))
  // firs in two groups; the grass they stand in comes from the edge of the page and thins out into the bare ground
  const swardB2 = (c, top, low, f = 1) => { const t = walk(O(top), 38, .3), n = t.length - 1; r(c, [['M', t[0][0], t[0][1]], ...t.slice(1).flatMap((q, i) => hem([t[i], q], 36 * min(1, .12 + 3.2 * (f > 0 ? 1 - (i + 1) / n : i / n)), 2, .1)), ...O(low).slice(1), ['Z']], 5) }
  tiers(300, 880, 430, { n: 4, k: .26, c: 'M', c2: 'G' }); tiers(110, 920, 610, { n: 6, k: .24, c: 'G', c2: 'M' }); swardB2('G', '-30,890 120,884 280,892 400,930 520,984', '520,984 400,990 260,1012 120,1006 -30,1030'); tufts(P('20,915 330,920 400,965 40,985'), 74, 26)
  tiers(1240, 880, 340, { n: 3, k: .28, c: 'G', c2: 'M' }); tiers(1400, 910, 540, { n: 5, k: .25, c: 'M', c2: 'G' }); swardB2('G', '960,978 1070,930 1190,896 1360,880 1530,884', '1530,1020 1390,1004 1250,1010 1110,986 960,978', -1); tufts(P('1110,950 1200,920 1480,915 1480,975 1160,970'), 74, 26)
  // drops torn off at the tips, falling along arcs
  const arc = (x0, y0, x1, y1, h, n, q0 = 9) => each(n, i => { const u = (i + .8) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - h * 4 * u * (1 - u), dy = (y1 - y0) - h * 4 * (1 - 2 * u), a = Math.atan2(dy, x1 - x0) * 180 / PI, q = q0 + u * 4; ink(LF(x, y, a + 180, q * 2, q * 1.1, 0, .3), 3, true) })
  arc(500, 330, 400, 440, 50, 3); arc(610, 190, 450, 270, 50, 3); arc(980, 200, 1040, 300, 40, 0); arc(500, 560, 490, 700, 0, 2, 11); arc(906, 560, 916, 700, 0, 2, 11)
  // where the falling water strikes the cone
  
  // round the cone the water has laid down sinter in steps, each with a scalloped rim
  const step = (cx, cy, rx, ry, h, c, c2, k) => { const q = Array.from({ length: 31 }, (_, i) => { const a = (-8 + i * 196 / 30) * PI / 180, R = 1 + .035 * sin(4 * a + k) + .03 * sin(7 * a + k * 2); return [cx + rx * R * cos(a), cy + ry * R * sin(a)] }), w = walk(O(q), 62, .22), rim = [['M', w[0][0], w[0][1]], ...hem(w, -20, 0)], top = [...rim, ['C', cx - rx * .7, cy - ry * .9, cx + rx * .7, cy - ry * .9, w[0][0], w[0][1]], ['Z']]
    const low = B([...q.map(([x, y]) => [x, y + h]), corner([q.at(-1)[0], q.at(-1)[1]]), corner(q[0])]); r(c2, low, 5.5); inks(4, w.slice(2, -2).map(([x, y], i) => O([[x, y + 22], [x + (i % 2 ? 4 : -4), y + h * .6], [x, y + h * .84]]))); r(c, top, 5.5) }
  step(720, 1176, 450, 92, 44, 'S', 'O', .4); step(716, 1150, 400, 72, 40, 'Y', 'S', 1.7)
  // the cone, built up in shells by the water itself
  bold(() => { r('O', B('340,1180! 460,1124 540,1046 600,1006 650,990 770,990 830,1006 890,1046 980,1114 1110,1180! 900,1230 700,1240 500,1226'), 6) }, 4)
  // cracks run down the shells and end inside them
  inks(5, ['602,1078 578,1122 540,1160', '664,1056 654,1100 632,1146', '786,1058 800,1100 806,1140', '852,1112 884,1150 924,1178', '640,1172 634,1196', '760,1180 764,1206'].map(t => O(t)))
  // hot water runs off in channels, down the flanks of the cone and over the steps into the pools
  const run = (t, w) => bold(() => r('U', STEM(t, w), 5), 1)
  run('668,1004 590,1062 510,1108 420,1140 330,1146', [11, 15, 18, 22, 28]); run('752,1004 850,1066 930,1104 1030,1112 1120,1100', [11, 15, 18, 22, 28]); run('712,1004 700,1090 726,1150 708,1240 712,1340', [13, 16, 21, 28, 32])
  r('M', E(710, 1002, 92, 22), 5)
  // the eruption: a slim column shot out of one vent; high up it tears into threads, the outer ones bend over and fall
  const thread = (x, h, b, w, fall = 0) => { const p = [[708 + x * .22, 1010], [708 + x * .3 + b * .06, 1010 - h * .36], [708 + x * .55 + b * .26, 1010 - h * .72], [708 + x + b * .62, 1010 - h * .96]]; return STEM(fall ? [...p, [708 + x + b, 1010 - h * .98], [708 + x + b * 1.24, 1010 - h * .98 + fall * .45], [708 + x + b * 1.32, 1010 - h * .98 + fall]] : [...p, [708 + x + b * .8, 1010 - h * 1.05]], fall ? [w * .8, w, w, w * .8, w * .62, w * .4, 1.5] : [w * .8, w, w, w * .5, 1.5]) }
  const sheet = (c, list, k = 5) => bold(() => solid(c, k, ...list.map(t => thread(...t))), 1)
  sheet('M', [[-110, 560, -120, 20, 150], [-90, 660, -110, 21, 190], [-70, 740, -80, 21, 120], [-46, 800, -60, 20], [100, 540, 110, 20, 150], [92, 640, 116, 21, 200], [76, 730, 80, 21, 130], [50, 810, 60, 20]])
  sheet('U', [[-76, 600, -60, 20, 110], [-58, 760, -40, 21], [-34, 850, -26, 20], [74, 590, 62, 20, 110], [60, 750, 40, 21], [36, 840, 26, 20], [0, 830, 0, 22]])
  sheet('M', [[-30, 690, -20, 20], [-14, 800, -8, 21], [10, 900, 4, 22], [30, 760, 14, 20], [48, 640, 24, 18], [-46, 590, -24, 18]])
  inks(4, ['700,980 698,820 694,640 690,470', '716,980 720,800 722,600 722,380', '690,940 678,780 664,620', '728,940 738,780 752,640', '708,740 706,560 704,300', '672,840 650,680 624,560', '744,840 768,690 794,560', '640,640 610,500 576,430', '778,640 808,510 842,430', '736,560 744,440 748,330', '676,540 664,430 658,340'].map(t => O(t)))
  // it boils up in foam where it leaves the vent
  swell('L', [[652, 1006, 26, 19], [768, 1006, 26, 19], [688, 1012, 28, 21], [732, 1013, 30, 21]], 5)
  // terraces of hot water step down to us
  const pool = (cx, cy, rx, ry, h, c, k) => { const q = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 2 * PI, R = 1 + .07 * sin(3 * a + k) + .06 * sin(5 * a + k * 2.3) + .03 * sin(9 * a); return [cx + rx * R * cos(a), cy + ry * R * sin(a)] }); const s = B(q), low = B(q.map(([x, y]) => [x, y + h])); bold(() => r('O', low, 6), 3); inks(4, q.slice(1, 13).map(([x, y], i) => O([[x, y + h * .26], [x + (i % 2 ? 5 : -5), y + h * .5], [x, y + h * rnd(.62, .84)]]))); r('Y', s, 6); r(c, B(q.map(([x, y]) => [cx + (x - cx) * .8, cy + (y - cy) * .72])), 5); return s }
  pool(1230, 1090, 250, 56, 50, 'M', 1); pool(200, 1130, 250, 60, 54, 'U', 3); inks(5, [lap(1230, 1094, 90, 10), lap(1290, 1116, 60, 8), lap(190, 1140, 90, 10)])
  pool(1370, 1322, 330, 86, 70, 'U', 2.2); inks(5, [lap(1290, 1318, 110, 12), lap(1400, 1352, 80, 10)])
  // the great blue eye before us, ringed with color
  const eyeP = (k, z) => B(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 2 * PI, R = 1 + .05 * sin(4 * a + z) + .035 * sin(7 * a + z * 2); return [520 + 560 * k * R * cos(a), 1474 + 156 * k * R * sin(a)] })), rim = min(...lines(eyeP(1, 1))[0].filter(([x]) => Math.abs(x - 712) < 40).map(q => q[1])), inflow = [[712, rim + 4], [708, rim + 34], [680, rim + 74], [630, 1450]], inW = [31, 34, 42, 52]
  bold(() => r('O', eyeP(1, 1), 6), 4); r('Y', eyeP(.81, 1.4), 6); r('G', eyeP(.62, 1.8), 6); solid('U', 6, eyeP(.43, 2.2), STEM(inflow, inW)); inks(5, [lap(470, 1452, 110, 10), lap(570, 1482, 80, 8)])
  short([...eyeP(1, 1), ...eyeP(.81, 1.4), ...STEM(inflow, inW)], () => inks(4, Array.from({ length: 24 }, (_, i) => { const a = i * 15 + 6, z = a * PI / 180, R = 1 + .05 * sin(4 * z + 1) + .035 * sin(7 * z + 2), e = (k, z) => [520 + 560 * k * R * cos(z), 1474 + 156 * k * R * sin(z)]; return L([e(.97, z), e(.86, z + .03)]) })), 12)
}),
]
