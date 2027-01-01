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
  r(cs[i % cs.length], B([corner([0, -v - d * (top ? 1.85 : 1.7)]), ...side(1, q), corner([q, -v]), ...low, corner([-l, -v]), ...side(-1, l).reverse()]), w)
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
const twigsB = (at, k, X = 0, Y = 0, f = 1, z = 1) => at.filter(q => !q[7]).map(([x, y, u, v]) => LIMB([[u, v], [(u + x) / 2 + (y - v) * .08, (v + y) / 2 - (x - u) * .08], [x, y]].map(([a, b]) => [(a - X) / f / z, (b - Y) / z]), [k * 1.7, k * 1.25, k * .8]))
const whorlsB = (cs, q, at) => { at.forEach(([x, y, , , a, n = 5, s = 200, off, big = 1], i) => (off ? gone : f => f())(() => Array.from({ length: n }, (_, j) => [a + (j - (n - 1) / 2) * s / (n - 1) + rnd(-9, 9), Math.abs(j - (n - 1) / 2)]).sort((p, o) => i % 2 ? o[1] - p[1] : p[1] - o[1]).forEach(([g, z], j) => ovalB(cs[(i + j) % cs.length], x + rnd(-5, 5), y + rnd(-5, 5), g, q * big * rnd(.86, 1.14) * (1 - z * .06), q * big * rnd(.46, .54), rnd(-22, 22))))) }
// An ear of wheat on its stalk: the stalk bends in one sweep from the ground into the ear, the grains sit in two rows along the same bend.
const wheatB = (c, c2, foot, x, y, a, bend, n, k, awn = 1) => { const u = [cos(a * PI / 180), sin(a * PI / 180)], h = 1560 - y, P0 = [foot, 1560], P1 = [foot + (x - foot) * .06, 1560 - h * .5], P2 = [x - u[0] * h * .34, y - u[1] * h * .34]
  const L0 = n * 42 * k, sp = SPINE(x, y, a, L0, bend, 12); at('halm', 0, 0, 1, 0, () => bold(() => r('G', STEM([0, .3, .6, .85, 1].map(t => { const q = 1 - t; return [0, 1].map(i => q ** 3 * P0[i] + 3 * q * q * t * P1[i] + 3 * q * t * t * P2[i] + t ** 3 * [x, y][i]) }), [17, 16, 15, 14, 13]), 5), 2)); ink(O(sp.slice(0, 11)), 8)
  const g = Array.from({ length: n }, (_, j) => { const { p, t: v } = along(sp, (j + .1) / n); return [p, deg3(v), (78 - 26 * Math.abs(j / n - .3)) * k] }), tip = sp.at(-1), ta = a + bend
  if (awn) inks(4, [-20, -8, 4, 17].map((z, i) => { const o = g[max(0, n - 1 - (i % 3))][0], q = (105 + (i * 37 % 40)) * k; return O([o, pol(...o, q * .4, ta + z * .8), pol(...o, q * .7, ta + z * 1.1)]) }))
  bold(() => { r(c, LF(tip[0] - u[0] * 24 * k, tip[1] - u[1] * 24 * k, ta, 70 * k, 42 * k, 0, .5), 5); for (let j = n - 1; j >= 0; j--) for (const s of [-1, 1]) { const [p, d, q] = g[j], o = pol(...p, 5 * k, d + 90 * s); r((j + (s > 0)) % 2 ? c : c2, LF(...o, d + s * 34, q, q * .64, s * -26, .5), 5) } }, 3) }
// ---- landscapesA: closed fronds, wind ripples, mist
// Ripples the wind has drawn into sand: broken lines that follow the edge `t` downhill, wider apart the nearer they are.
const windSA = (t, n, d, dx = 0, w = 4) => { const p = pp(t); for (let j = 1; j <= n; j++) { const h = d * j * (1 + j * .14), at1 = u => { const q = along(p, u).p; return [q[0] + dx * j, q[1] + h + 5 * sin(u * 17 + j * 1.9)] }; let u = rnd(-.02, .1); while (u < .94) { const e = min(1, u + rnd(.24, .44)); inks(w, [O(Array.from({ length: 7 }, (_, i) => at1(max(0, u + (e - u) * i / 6))))]); u = e + rnd(.04, .1) } } }
// A small maple leaf for the rim of a crown or the ground: outline and midrib, two side veins when there is room.
const mapleSA = (c, x, y, q, a, flat = 1, k = 2) => at('maple', x, y, [1, flat], 0, () => { bold(() => r(c, LOBED(0, 0, q, a), 5), k); const o = pol(0, 0, q * .42, a); ink(L([pol(0, 0, -q * .16, a), pol(0, 0, q * .5, a)]), 4); short(LOBED(0, 0, q, a), () => inks(4, [L([pol(0, 0, q * .42, a), pol(0, 0, q * (q < 90 ? .6 : 1), a)]), ...(q < 90 ? [] : [-47, 47].map(t => L([o, pol(...o, q * .5, a + t)])))]), 13) })
// The masses of a crown: [color, x, y, half width, half height]; an edge of pointed leaves, tufts of leaves within.
const massSA = (list, step = 46, h = 24) => list.forEach(([c, x, y, a, b]) => { r(c, PUFF(E(x, y, a, b), step, h, 1, .5), 6); fill(E(x, y, a * .8, b * .74), h * 3.4, 4, (u, v, i) => { const q = h * rnd(1.3, 1.7), g = (u - x) / a * -.3; return EDGE([[u - q, v + q * (.3 + g)], [u, v], [u + q, v + q * (.3 - g)]], q * .7, h * .62, 1, .3) }, h * 1.2) })
// Leaves that grow out of the edge of a mass, drawn before it: [color, angle on the ellipse, size].
const rimSA = (x, y, a, b, list) => list.forEach(([c, g, q]) => { const p = [x + (a - 4) * cos(g * PI / 180), y + (b - 4) * sin(g * PI / 180)]; mapleSA(c, p[0], p[1], q, g, 1, 0) })
// ---- landscapesB, second pass: a conifer's bough. The branch flares out of the trunk and arches down; twigs hang from it
// side by side, each fringed with needles that point to its tip. t: the branch from the trunk to its tip; l: length of the longest twig.
const twig_sB = (x, y, a, l, w, b, step = 31, h = 21) => { const p = SPINE(x, y, a, l, b, 9), u = walk(O(flank(p, w, -1, .4)), step, .1), v = walk(O(flank(p, w, 1, .4).reverse()), step, .1); const [e, f] = [p.at(-2), p.at(-1)], z = hypot(f[0] - e[0], f[1] - e[1]), tip = [f[0] + (f[0] - e[0]) / z * h * .7, f[1] + (f[1] - e[1]) / z * h * .7]; return [['M', u[0][0], u[0][1]], ...hem(u.slice(0, -1), h, 2, .8), ['L', ...tip], ['L', v[1][0], v[1][1]], ...hem(v.slice(1), h, 2, -.8), ['Z']] }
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
export default [
scene('alpine', 'Alpine Meadow', () => {
  bg('K'); pen(4, () => swell('S', [[1060, 180, 60, 44], [1130, 140, 74, 60], [1220, 160, 70, 54], [1300, 184, 60, 40], [1110, 206, 90, 26], [1230, 208, 100, 28]], 4))
  mount(1360, 800, 900, 470, 'U', 'L', 0); mount(90, 800, 760, 430, 'U', 'L', 0, { lean: -.04 }); mount(560, 830, 1050, 730, 'L', 'U', 'S', { cap: .4 })
  r('G', HILL('-10,770 300,720 700,760 1100,730 1510,740', 34, 34, 2), 5)
  r('Y', land0('-10,840 260,850 560,900 900,860 1510,830'), 5)
  tiers(1436, 1010, 560, { n: 6, k: .24, c: 'G', c2: 'M' }); tiers(90, 1010, 640, { n: 6, k: .24, c: 'G', c2: 'M' }); tiers(260, 960, 380, { n: 4, k: .27, c: 'M', c2: 'G' })
  // the chalet: a wooden storey that stands out over the one of stone, a balcony across its whole width, a wide roof resting on both
  at('chaletb', 860, 1044, 1.22, 0, () => {
    const gable = P('-334,-180 -334,-322 0,-598 334,-322 334,-180'), eaves = P('-392,-332 0,-656 392,-332 366,-280 0,-584 -366,-280')
    bold(() => { r('S', Q(-274, -190, 548, 190)); r('Y', gable); r('R', eaves) }, 4)
    within(gable, () => inks(4, [[-46, -536, 46], [-120, -452, -60], [60, -452, 120], [-96, -404, -62], [62, -404, 96], [-96, -350, -62], [62, -350, 96], [-290, -336, -256], [256, -336, 290]].map(([u, y, v]) => L([[u, y], [v, y]]))))
    r('R', eaves); inks(4, [-300, -220, -140, -60, 60, 140, 220, 300].map(x => L([[x, -638 + Math.abs(x) * .8265], [x * .992, -610 + Math.abs(x) * .828]])))
    but([[-234, -160, 136, 130], [98, -160, 136, 130], [-76, -170, 152, 172]], () => fill(Q(-270, -150, 540, 146), 54, 4, (x, y, i) => O(i % 4 ? [[x - 18, y + 5], [x - 16, y - 8], [x + 2, y - 10], [x + 15, y - 8]] : [[x - 11, y + 6], [x + 5, y + 7], [x + 12, y - 4]]), 19))
    const cross = (x, y, w, h) => inks(4, [L([[x, y + 9], [x, y + h - 9]]), L([[x - w / 2 + 9, y + h * .45], [x - 9, y + h * .45]]), L([[x + 9, y + h * .45], [x + w / 2 - 9, y + h * .45]])])
    r('K', Q(-34, -516, 68, 72)); cross(0, -516, 68, 72)
    for (const x of [-176, 176]) { r('G', Q(x - 78, -402, 40, 130)); r('G', Q(x + 38, -402, 40, 130)); r('K', Q(x - 38, -402, 76, 130)); cross(x, -402, 76, 90) }
    r('B', ARCH(-46, -420, 92, 160, .5)); inks(4, [L('-18,-392 -18,-340'), L('18,-392 18,-340')])
    // the balcony: floor, turned posts with the wall between them, rail
    at('balcony', 0, 0, 1, 0, () => { r('Y', Q(-344, -270, 688, 84)); for (let i = 0; i < 10; i++) { const x = -324 + i * 72; r('B', B([cor([x - 13, -276]), [x - 11, -256], [x - 17, -226], [x - 11, -204], cor([x - 13, -184]), cor([x + 13, -184]), [x + 11, -204], [x + 17, -226], [x + 11, -256], cor([x + 13, -276])]), 5) } bold(() => { r('B', Q(-360, -196, 720, 34)); r('B', Q(-360, -296, 720, 32)) }, 2) })
    for (const x of [-176, 0, 176]) { r('G', PUFF(E(x, -302, 72, 27), 26, 11), 5); at('geraniumb', 0, 0, 1, 0, () => [-46, 0, 46].forEach((d, i) => { r('R', PUFF(E(x + d, -300 - i % 2 * 24, 16, 16), 18, 6), 5) })) }
    r('B', ARCH(-50, -134, 100, 134, .6)); inks(4, [L('-20,-112 -20,-20'), L('20,-112 20,-20')]); dot(34, -62, 5); for (const x of [-166, 166]) { r('K', Q(x - 42, -124, 84, 70)); cross(x, -124, 84, 70) }
  })
  r('M', HILL('-10,1030 260,1010 560,1040 820,1046 1140,1040 1510,1000', 40, 10, 2), 6)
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
  gone(() => { blade('G', 20, 330, 60); blade('M', 300, 300, 120); blade('G', 420, 230, 120); blade('M', 520, 170, 90) })
  stem('230,1290 246,1400 220,1540'); stem('430,1410 400,1460 330,1545'); stem('60,1420 90,1480 120,1545')
  leafB('G', 'G', 410, 1560, -44, 250, 92, 18); gone(() => leafB('M', 'G', 190, 1540, -128, 240, 74, -16))
  edel(34, 1448, 140, 4, -10, .74, 7); edel(450, 1390, 140, 16, 12, .72, 7); edel(240, 1250, 186, 10, 0, .86, 9)
  gone(() => { blade('G', 60, 130, -40); blade('M', 380, 120, 50); blade('G', 150, 110, 30) })
  gone(() => { blade('M', 1040, 200, -90); blade('G', 1130, 270, -110); blade('M', 1480, 330, 40); blade('G', 1390, 250, 70) })
  stem('1290,1230 1300,1370 1290,1545'); stem('1108,1370 1150,1450 1230,1555'); stem('1424,1370 1410,1450 1360,1555')
  gone(() => leafB('G', 'M', 1290, 1480, -152, 230, 76, 30)); gone(() => leafB('M', 'G', 1300, 1470, -34, 220, 76, -30)); leafB('G', 'G', 1300, 1420, -152, 160, 84, 20); leafB('G', 'G', 1298, 1410, -30, 150, 84, -20)
  trumpetC(1112, 1370, .84, -20, .56, 10); budC(1436, 1384, .84, 10); trumpetC(1304, 1286, 1, 3, .54)
  gone(() => { blade('G', 1180, 130, -50); blade('M', 1330, 110, 40); blade('G', 1450, 130, 30) })
}),
scene('waterfall', 'Hidden Waterfall', () => at('v2', 0, 0, 1, 0, () => {
  bg('K'); pen(4, () => r('L', land0('-20,240 180,170 400,220 620,150 820,196 1040,140 1280,200 1520,150', 700)))
  // the wood, and the brook that comes out of it over a meadow to the rim
  r('G', HILL('-20,300 300,262 620,256 900,250 1080,250 1150,252 1176,300 1200,340 1520,360', 78, 40, 0), 5)
  r('Y', land0('360,344 560,294 760,272 920,272 1060,284 1160,300', 700), 5)
  // a river that winds down from the edge of the wood and widens to the rim
  r('U', B('826,270! 812,284 770,292 716,302 700,318 730,334 744,346 690,362 644,384 606,410! 606,440! 912,440! 912,410! 884,390 872,372 880,352 850,332 800,320 800,312 850,302 882,288 884,270!'), 5); inks(4, ['700,392 740,378 780,374', '790,396 820,388 846,390', '770,350 800,346 824,350'].map(t => O(t)))
  gone(() => at('copse', 0, 0, 1, 0, () => { solid('M', 5, E(898, 306, 38), E(944, 258, 48), E(1004, 286, 52), E(950, 316, 56, 32)); inks(4, [ARC(944, 258, 26, 200, 280), ARC(1004, 286, 28, 280, 350), ARC(900, 306, 18, 190, 270)]) }))
  // ---- the upper fall bends over the rim and drops to the ledge; it is one sheet, parted into strands
  const strand = (c, L0, R0) => r(c, B([corner(L0[0]), ...L0.slice(1, -1), corner(L0.at(-1)), corner(R0.at(-1)), ...R0.slice(1, -1).reverse(), corner(R0[0])]), 5)
  const sheet = (xs, ys, cs, marks, sag = 0) => { const n = xs.length - 1, y = (i, j) => ys[j] + (j ? 0 : sag * (1 - (2 * i / n - 1) ** 2)); xs.slice(1).forEach((b, i) => strand(cs[i % cs.length], xs[i].map((x, j) => [x, y(i, j)]), b.map((x, j) => [x, y(i + 1, j)]))); inks(4, marks.map(t => O(t))) }
  sheet([[610, 596, 580, 570], [676, 660, 650, 640], [728, 718, 716, 706], [786, 790, 786, 792], [838, 850, 852, 862], [900, 920, 934, 940]], [398, 500, 660, 860], ['K', 'U', 'K', 'U', 'K'], ['652,430 632,520 626,620', '694,440 686,560 682,650', '700,680 676,760 672,800', '750,430 748,540 752,620', '768,650 764,720 766,790', '812,440 818,540 818,610', '824,680 826,740 824,800'], 18)
  // ---- the wall under the ledge, and the lower fall in two arms round a rock
  crag('E', [[500, 850], [600, 836], [900, 836], [1040, 850], [1060, 1160], [480, 1160]], [], [], { step: 60 })
  sheet([[570, 540, 516, 510], [620, 600, 584, 578], [668, 664, 656, 650], [712, 716, 716, 716]], [840, 900, 1000, 1150], ['K', 'U', 'K'], ['592,870 566,950 556,1040', '640,880 626,960 620,1040'])
  sheet([[780, 780, 784, 790], [842, 858, 866, 868], [896, 926, 944, 948], [940, 984, 1012, 1020]], [840, 900, 1000, 1150], ['K', 'U', 'K'], ['876,880 898,960 904,1040'])
  crag('E', [[706, 1160], [690, 1050], [704, 950], [688, 880], [724, 822], [784, 816], [824, 868], [812, 960], [830, 1050], [820, 1160]], [['S', [[670, 900], [730, 874], [780, 884], [850, 860], [850, 780], [670, 780]]], ['L', [[780, 884], [760, 970], [782, 1060], [768, 1180], [860, 1180], [860, 870]]]], [[[730, 874], [724, 960], [738, 1020]]], { b: 3, step: 44, amp: 6 })
  // the water bursts on the ledge
  const foam = (c, balls, arcs) => { bold(() => r(c, J(...balls.map(([x, y, q, k = 1]) => E(x, y, q, q * k))), 0), 5); inks(4, arcs.map(([i, a, b]) => ARC(balls[i][0], balls[i][1], balls[i][2] * .56, a, b))) }
  foam('M', [[566, 858, 26], [610, 836, 40], [674, 848, 34]], [[2, 200, 300]]); foam('M', [[828, 852, 28], [880, 832, 44], [938, 852, 32]], [[1, 200, 300]])
  // ---- the cliffs: great blocks that lean on one another, no two of one height; moss on every top
  // the rock lies in beds: [color, height, joints...]; every bed has a stepped upper edge, upright joints part it into blocks
  const block = (c, t, moss, shade, lit, cr, o = {}) => { const s = P(rough(t, 8, 56, true)); bold(() => r(c, s, 6), 4); within(s, () => {
    gone(() => [...lit, ...shade].forEach(q => r('S', P(rough(q, 5.6, 56, true)), 5)))
    const edge = y => Array.from({ length: 15 }, (_, i) => { const a = -60 + 116 * i, h = y + [0, 16, -8, 10, -14, 6, 20, -4][(i + round(y)) % 8]; return [[a, h], [a + 108, h + 5]] }).flat(), lie = (e, x) => { const i = max(1, e.findIndex(q => q[0] >= x)), [a, b] = [e[i - 1], e[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1) }
    const beds = o.beds.map(([k, y, ...j]) => [k, edge(y), j]); at('bed', 0, 0, 1, 0, () => beds.forEach(([k, e]) => r(k, P([...e, [1700, 1600], [-60, 1600]]), 5)))
    beds.forEach(([, e, j], i) => { const n = beds[i + 1]?.[1] || [[-60, 1250], [1700, 1250]]; j.forEach((x, k) => { const u = x + (k % 2 ? 12 : -12), a = lie(e, x), b = lie(n, u); inks(5, [L([[x, a], [x + (k % 2 ? -6 : 8), a + (b - a) * .45], [u, b]])]); inks(4, [L([[x + 84, lie(e, x + 84)], [x + 78, lie(e, x + 84) + 26], [x + 86, lie(e, x + 84) + 46]])]) }) })
    r(o.moss || 'G', P(rough(moss, 5.6, 56, true)), 5) }); ink(s, 6) }
  gone(() => {
  block('E', [[-30, 330], [60, 300], [170, 316], [270, 286], [390, 300], [470, 350], [560, 350], [644, 388], [630, 470], [600, 540], [608, 640], [584, 720], [596, 800], [560, 880], [540, 1000], [500, 1170], [-30, 1170]], [[-40, 240], [700, 240], [660, 430], [560, 396], [470, 398], [380, 346], [270, 334], [170, 364], [60, 346], [-40, 378]], [[[470, 390], [440, 480], [500, 570], [456, 690], [470, 800], [440, 1180], [700, 1180], [700, 380]]], [[[-40, 340], [130, 340], [180, 440], [140, 560], [200, 700], [180, 1180], [-40, 1180]]], [[[270, 390], [300, 470], [276, 540]], [[60, 420], [80, 500], [60, 560]], [[390, 410], [376, 500]], [[560, 430], [548, 500]], [[530, 640], [548, 700]]], { beds: [['S', 480, 90, 330], ['E', 590, 210, 470], ['S', 700], ['E', 800], ['S', 910]] })
  block('E', [[1530, 250], [1400, 262], [1290, 236], [1180, 262], [1080, 330], [980, 336], [866, 386], [884, 470], [914, 560], [902, 660], [926, 740], [914, 820], [960, 880], [986, 1000], [1030, 1170], [1530, 1170]], [[1540, 180], [840, 180], [850, 432], [980, 382], [1084, 378], [1190, 308], [1290, 284], [1400, 310], [1540, 296]], [[[980, 374], [1016, 450], [966, 560], [1030, 660], [1070, 780], [1090, 1180], [800, 1180], [800, 380]]], [[[1290, 260], [1250, 400], [1310, 520], [1270, 660], [1300, 1180], [1540, 1180], [1540, 260]]], [[[1110, 420], [1090, 520], [1120, 610]], [[1180, 360], [1170, 440]], [[930, 440], [940, 520]], [[940, 640], [930, 700]]], { beds: [['S', 490, 1010, 1220], ['E', 600, 1110], ['S', 696, 1010, 1200], ['E', 790], ['S', 900]] })
  })
  // the wall behind is massive: broad upright faces, grey and violet by turns, parted from top to foot
  const wallB = (t, faces, moss, cr) => { const s = P(rough(t, 8, 56, true)); at('rear', 0, 0, 1, 0, () => { bold(() => r('E', s, 6), 4); within(s, () => { faces.forEach(f => r('L', P(rough(f, 8, 70, true)), 5)); inks(4, cr.map(q => L(rough(q, 7, 40)))); r('G', P(rough(moss, 5.6, 56, true)), 5) }); ink(s, 6) }) }
  wallB([[-30, 330], [60, 300], [170, 316], [270, 286], [390, 300], [470, 350], [560, 350], [644, 388], [630, 470], [600, 540], [608, 640], [584, 720], [586, 780], [-30, 780]], [[[190, 240], [330, 240], [318, 400], [352, 520], [330, 700], [340, 900], [190, 900], [212, 640], [176, 480]], [[486, 260], [700, 260], [700, 900], [500, 900], [520, 760], [474, 600], [500, 450]]], [[-40, 240], [700, 240], [660, 430], [560, 396], [470, 398], [380, 346], [270, 334], [170, 364], [60, 346], [-40, 378]], [[[262, 400], [250, 470], [270, 540]], [[410, 420], [424, 500], [404, 560]], [[560, 470], [548, 540], [556, 600]], [[146, 420], [150, 470]], [[420, 610], [414, 650]]])
  wallB([[1530, 250], [1400, 262], [1290, 236], [1180, 262], [1080, 330], [980, 336], [866, 386], [884, 470], [914, 560], [902, 660], [926, 740], [926, 790], [1530, 790]], [[[800, 260], [990, 260], [1000, 420], [1030, 560], [1004, 700], [1020, 900], [800, 900]], [[1170, 180], [1316, 180], [1300, 380], [1336, 520], [1310, 700], [1320, 900], [1150, 900], [1176, 660], [1146, 480]]], [[1540, 180], [840, 180], [850, 432], [980, 382], [1084, 378], [1190, 308], [1290, 284], [1400, 310], [1540, 296]], [[[950, 460], [962, 540], [944, 610]], [[1090, 440], [1078, 520], [1094, 590]], [[1236, 370], [1222, 450], [1244, 530]], [[1420, 380], [1410, 460], [1426, 520]], [[1096, 660], [1088, 710]]])
  // four firs on the grass of the rim, each on its own short trunk
  for (const [x, y, k, b, cs] of [[346, 332, .84, [[0, 86, 90, 68], [62, 72, 76, 58], [118, 62, 56, 58]], ['M', 'G']], [1186, 300, .86, [[0, 88, 82, 68], [62, 70, 74, 58], [118, 56, 62, 58]], ['M', 'G']], [150, 352, .9, [[0, 92, 84, 74], [66, 76, 84, 66], [126, 62, 54, 58]], ['M', 'G']], [1386, 302, .85, [[0, 100, 92, 76], [66, 80, 82, 66], [126, 62, 56, 58]], ['M', 'G']]]) { at('firfoot', 0, 0, 1, 0, () => r('B', B([corner([x - 26, y]), [x - 19, y - 14], corner([x - 18, y - 62]), corner([x + 18, y - 62]), [x + 19, y - 14], corner([x + 26, y]), [x, y + 6]]), 5)); oldFir(x, y - (x > 1300 ? 54 : 46), b.map(q => q.map(v => v * k)), cs, 5) }
  gone(() => {
  block('E', [[-30, 640], [70, 600], [180, 610], [260, 574], [370, 612], [430, 690], [500, 716], [516, 800], [468, 880], [500, 950], [468, 1060], [482, 1170], [-30, 1170]], [[-40, 540], [560, 540], [560, 760], [500, 764], [424, 738], [350, 664], [260, 634], [180, 674], [70, 668], [-40, 712]], [[[424, 730], [380, 800], [420, 900], [370, 1010], [420, 1180], [600, 1180], [600, 700]]], [[[-40, 640], [90, 640], [70, 760], [150, 870], [100, 990], [160, 1180], [-40, 1180]]], [[[230, 690], [260, 780], [236, 860]], [[270, 900], [300, 980], [280, 1040]], [[460, 800], [448, 870]]], { moss: 'M', beds: [['S', 800, 130, 350], ['E', 920, 40, 250, 400]] })
  block('S', [[1530, 720], [1420, 744], [1320, 700], [1210, 752], [1120, 760], [1040, 846], [1060, 940], [1012, 1020], [1030, 1170], [1530, 1170]], [[1540, 620], [1000, 620], [1010, 890], [1050, 890], [1130, 806], [1216, 800], [1320, 762], [1420, 806], [1540, 786]], [[[1130, 800], [1100, 880], [1140, 960], [1100, 1060], [1130, 1180], [980, 1180], [980, 800]]], [[[1360, 740], [1390, 850], [1340, 960], [1390, 1180], [1540, 1180], [1540, 740]]], [[[1210, 860], [1230, 940], [1204, 1010]], [[1280, 820], [1290, 900]], [[1450, 850], [1440, 930], [1460, 990]], [[1080, 900], [1086, 960]]], { moss: 'M', beds: [['E', 900, 1180, 1400]] })
  })
  // the near ledges reach to the water. They lie in beds of warm stone, no two of one thickness, that jut out and break off
  const ledge = (t, beds, moss, joints, cr) => { const s = P(rough(t, 7, 60, true)); at('ledge', 0, 0, 1, 0, () => { bold(() => r('S', s, 6), 5); within(s, () => { beds.forEach(([c, q]) => r(c, P(pp(q)), 5)); inks(5, joints.map(q => L(pp(q)))); inks(4, cr.map(q => L(pp(q)))); r('M', P(rough(moss, 5.6, 56, true)), 5) }); ink(s, 6) }) }
  ledge([[-30, 640], [70, 600], [180, 610], [260, 574], [370, 612], [430, 690], [510, 716], [590, 750], [586, 820], [566, 880], [546, 960], [538, 1060], [534, 1170], [-30, 1170]],
    [['B', '-60,806 90,790 96,820 210,836 330,800 344,832 450,850 462,826 640,836 640,1200 -60,1200'], ['S', '-60,884 60,900 180,880 190,912 300,926 318,892 430,904 446,936 640,930 640,1200 -60,1200'], ['B', '-60,1046 110,1020 126,1052 260,1036 276,1004 400,1016 412,1044 640,1030 640,1200 -60,1200']],
    [[-40, 540], [640, 540], [640, 812], [576, 790], [500, 764], [424, 738], [350, 664], [260, 634], [180, 674], [70, 668], [-40, 712]],
    ['150,832 142,860 150,888', '396,840 402,870 394,902', '240,920 250,980 238,1040', '480,934 472,984 480,1036'], ['70,732 84,768', '300,706 290,740 304,764', '60,940 70,976', '350,940 342,972', '440,876 450,900'])
  ledge([[1530, 720], [1420, 744], [1320, 700], [1210, 752], [1120, 760], [1020, 770], [930, 796], [928, 850], [962, 910], [990, 980], [1000, 1060], [1004, 1170], [1530, 1170]],
    [['B', '880,880 1040,896 1050,866 1170,856 1186,890 1330,906 1344,872 1560,884 1560,1200 880,1200'], ['S', '880,958 1100,976 1116,944 1250,960 1390,976 1402,946 1560,956 1560,1200 880,1200'], ['B', '880,1036 1060,1050 1200,1030 1214,1060 1380,1044 1396,1020 1560,1030 1560,1200 880,1200']],
    [[1540, 620], [900, 620], [900, 850], [1020, 824], [1130, 806], [1216, 800], [1320, 762], [1420, 806], [1540, 786]],
    ['1100,868 1108,910 1100,940', '1290,908 1282,940 1290,960', '1180,962 1190,1000 1182,1026', '1450,962 1442,990 1450,1018'], ['1240,836 1230,862', '1380,820 1392,848', '1060,996 1070,1020', '1330,1000 1322,1024', '1470,900 1464,924'])
  // bushes that stand on the ledges, the ledge runs on under them
  at('shrub', 0, 0, 1, 0, () => { for (const [c, t, m] of [['G', '-40,520 30,484 110,492 158,536 160,596 120,622 60,618 -40,656', ['10,540 50,520 90,540', '70,590 106,574 138,592']], ['G', '1350,690 1348,630 1390,586 1460,580 1540,600 1540,734 1430,752 1384,728', ['1390,650 1426,630 1462,650', '1430,706 1466,690 1496,706']]]) { bold(() => r(c, PUFF(B(t), 40, 17, 0), 5), 2); inks(4, m.map(q => EDGE(q, 30, 13, 0))) } })
  // ---- the pool
  r('U', B('-20,1140! 300,1126 760,1130 1200,1126 1520,1140! 1520,1520! -20,1520!'), 6)
  // stones, every one of its own build: the upper face in the light, one side in the shade
  const stoneB = (t, top, side, cr) => crag('E', t, [...side ? [['L', side]] : [], ['S', top]], cr, { b: 3, step: 60, amp: 4 })
  stoneB([[190, 1200], [196, 1130], [250, 1080], [330, 1074], [396, 1120], [410, 1200], [300, 1214]], [[170, 1146], [262, 1140], [330, 1122], [430, 1150], [430, 1040], [170, 1040]], 0, [[[262, 1140], [256, 1170], [270, 1190]]])
  stoneB([[1100, 1206], [1092, 1146], [1140, 1100], [1196, 1116], [1256, 1052], [1340, 1062], [1376, 1140], [1386, 1210], [1230, 1224]], [[1070, 1160], [1140, 1142], [1200, 1160], [1270, 1112], [1400, 1140], [1400, 1000], [1070, 1000]], 0, [[[1200, 1160], [1194, 1200]], [[1300, 1124], [1310, 1160], [1296, 1184]]])
  // the water is light where it is churned up
  const churn = (a0, b0, k) => B(Array.from({ length: 30 }, (_, i) => { const g = i * 12 * PI / 180, q = 1 + .03 * sin(5 * g + k) + .022 * sin(8 * g); return [788 + a0 * q * cos(g), 1168 + b0 * q * sin(g)] }))
  at('churn', 0, 0, 1, 0, () => within(Q(0, 1132, 1500, 300), () => r('K', churn(346, 92, 1), 5)))
  foam('M', [[500, 1156, 34], [568, 1136, 54], [656, 1140, 48], [738, 1132, 40], [816, 1128, 50], [908, 1120, 64], [1000, 1138, 46], [1054, 1162, 26], [770, 1166, 60, .6]], [[1, 200, 300], [4, 220, 310], [5, 200, 300]])
  gone(() => foam('K', [[624, 1204, 30], [688, 1186, 46], [768, 1200, 40], [846, 1190, 48], [908, 1208, 28]], [[1, 200, 300], [3, 210, 310]]))
  // rings run out from the foot of the fall
  const ring = (y, a, b, parts) => inks(5, parts.map(([u, v]) => O(Array.from({ length: 7 }, (_, i) => { const t = u + (v - u) * i / 6; return [768 + a * t, y + b * (1 - t * t) ** .5 + (i % 2 ? 4 : -4)] }))))
  ring(1186, 300, 46, [[-.7, -.24], [.06, .6]]); ring(1196, 400, 104, [[-.62, -.3], [-.12, .24]]); inks(5, [lap(700, 1470, 120, 11)])
  // ---- the near bank: stones and ferns
  stoneB([[190, 1440], [210, 1340], [290, 1262], [400, 1250], [470, 1310], [516, 1420], [484, 1470], [330, 1506], [200, 1490]], [[160, 1380], [300, 1342], [404, 1356], [540, 1370], [540, 1200], [160, 1200]], [[404, 1356], [390, 1420], [420, 1540], [560, 1540], [560, 1350]], [[[300, 1342], [318, 1390], [306, 1430]]])
  stoneB([[950, 1400], [980, 1322], [1070, 1260], [1210, 1252], [1330, 1310], [1360, 1450], [1140, 1470], [980, 1454]], [[930, 1376], [1066, 1346], [1190, 1360], [1360, 1340], [1360, 1200], [930, 1200]], 0, [[[1066, 1346], [1076, 1390], [1060, 1424]]])
  stoneB([[590, 1420], [604, 1366], [664, 1330], [740, 1336], [792, 1380], [800, 1424], [700, 1444]], [[570, 1390], [664, 1378], [736, 1390], [820, 1396], [820, 1300], [570, 1300]], 0, [[[664, 1378], [674, 1408]]])
  // a broad leaf, halved along its midrib; the veins end before they meet anything
  const broadleaf = (c, c2, x, y, a, l, w, b) => { const p = SPINE(x, y, a, l, b), s = LF(x, y, a, l, w, b, .44); bold(() => r(c, s, 6), 4); r(c2, B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), ...flank(p, w, -1, .44).slice(1, -1).reverse()]), 6); ink(s, 6)
    inks(4, [1, -1].flatMap(z => { const f = flank(p, w, z, .44); return [.16, .3, .44, .58, .7].map(u => { const q = along(p, u).p, e = along(f, u + .1).p, m = v => [q[0] + (e[0] - q[0]) * v, q[1] + (e[1] - q[1]) * v]; return O([m(.24), m(.5), m(.74)]) }) })) }
  broadleaf('G', 'M', -20, 1500, -84, 360, 150, 44); broadleaf('M', 'G', 0, 1540, -44, 420, 160, 34); broadleaf('G', 'M', 60, 1600, -26, 430, 150, 22)
  broadleaf('M', 'G', 1530, 1480, -96, 290, 140, -40); broadleaf('G', 'M', 1500, 1530, -140, 430, 160, -28); broadleaf('M', 'G', 1420, 1590, -152, 400, 140, -22)
})),
scene('dunes', 'Desert Caravan', () => {
  bg('K'); r('Y', E(900, 380, 320), 5); r('S', E(900, 380, 236), 5); r('S', B('-20,210! 120,176 300,206 430,196 340,238 150,246 -20,236!'), 4); r('S', B('1160,130! 1290,96 1400,120 1520,104! 1520,150! 1390,170 1260,156'), 4)
  r('O', B('-20,560! 180,470 340,420! 470,500 700,560 900,500 1100,440 1290,366! 1380,440 1450,470 1520,470! 1520,800! -20,800!'), 4)
  within(B('-20,560! 180,470 340,420! 470,500 700,560 900,500 1100,440 1290,366! 1380,440 1450,470 1520,470! 1520,800! -20,800!'), () => { r('S', B('340,416! 330,480 380,540 360,600 400,680 380,800! 720,800! 730,700 760,640 700,590 712,540! 712,400!'), 4); r('S', B('1290,360! 1270,440 1330,510 1310,590 1360,680 1350,800! 1560,800! 1560,400!'), 4) })
  r('Y', B('-20,740! 260,680 560,700 800,690 1130,630! 1300,660 1520,690! 1520,1300! -20,1300!'), 5); r('O', B('1130,630! 1152,690 1184,750 1208,810 1246,890 1270,960 1260,1080 1250,1300! 1520,1300! 1520,690! 1300,660'), 5); inks(4, ['330,716 400,722 500,730', '860,740 960,736 1050,716', '1240,700 1340,694 1440,712', '620,760 700,744 780,740', '30,810 120,784 210,780', '40,920 110,904 200,906', '30,1010 100,1000 160,1004', '20,1110 120,1098 240,1104', '800,1096 860,1082 910,1074', '690,980 760,966 830,970', '1230,800 1270,792 1310,796', '1430,810 1470,806 1500,810', '1420,900 1460,896 1500,900'].map(t => O(t)))
  // the ridge the caravan walks on, falling towards us on the left
  r('O', B('-20,1236! 250,1226 640,1206 900,1140 1120,1076 1300,1010 1520,980! 1520,1520! -20,1520!'), 7); windSA('880,1160 1120,1090 1300,1024 1530,992', 6, 40, 8)
  // ---- a camel walking to the left: one outline from the lip over neck, hump and rump, and under the belly back to the throat
  const camel = (x, y, k, f, legs, load, w = 6, turned = 0, coat = 'S') => at('camel', x, y - 56 * k, [k * f, k], 0, () => {
    const pad = ([x, y], a = 1) => B([corner([x - 28 * a, y + 14]), [x - 28 * a, y + 3], [x - 18 * a, y - 8], [x, y - 14], [x + 14 * a, y - 8], corner([x + 18 * a, y + 14])])
    const long = t => pp(t).map(([u, v]) => [u, v < -180 ? v : -180 + (v + 180) * 1.337]), leg = (t, w) => [STEM(t, w), pad(t.at(-1))], [a, b, a2, b2] = legs.map(long), fw = [46, 27, 20, 12, 13], hw = [58, 42, 18, 12, 13]
    const trunk = '-208,-352 -176,-322 -140,-330 -112,-352 -90,-400 -54,-444 2,-464 56,-444 90,-400 114,-354 150,-330 184,-296 196,-252 184,-206 150,-186 100,-184 40,-168 -40,-152 -100,-150 -150,-168 -196,-206 -236,-252 -268,-320 '
    // the head looks ahead, or is turned back over the shoulder; then ears, face and halter turn with it
    const face = t => turned ? F(t, -262) : t, body = B(turned ? '-226,-452! -222,-410 ' + trunk + '-290,-396 -300,-470 -294,-530 -274,-562 -250,-572 -226,-570 -198,-566 -174,-546 -144,-530 -110,-522 -90,-508 -84,-484 -94,-464 -110,-458! -114,-444 -132,-436 -158,-444 -202,-456' : '-262,-534 -240,-480 -228,-410 ' + trunk + '-284,-396 -294,-452! -322,-456 -366,-444 -392,-436 -410,-444 -414,-458! -430,-464 -440,-484 -434,-508 -414,-522 -380,-530 -350,-546 -326,-566 -298,-570 -274,-558')
    // far legs, far ear
    bold(() => solid('B', 0, ...leg(a2, [36, 25, 18, 11, 12].map(v => v * (k < .55 ? 1.5 : 1))), ...leg(b2, [50, 36, 17, 11, 12].map(v => v * (k < .55 ? 1.5 : 1)))), w)
    // tail behind the rump
    gone(() => { if (k > 1) at('tailtuft', 0, 0, 1, 0, () => r('B', PUFF(E(210, -160, 20, 32), 18, 7, 1), 5)) })
    at('tail', 0, 0, 1, 0, () => k > 1 ? solid(coat === 'S' ? 'B' : 'S', w, STEM('168,-306 204,-262 212,-196', [15, 15, 15]), LF(210, -214, 92, 92, 52, 6, .5)) : solid(coat === 'S' ? 'B' : 'S', w, STEM('160,-310 206,-270 222,-206', [20, 21, 21]), LF(220, -232, 84, 112, 74, 10, .5)))
    const ears = [face(B('-288,-550! -286,-584 -254,-612! -236,-582 -246,-530!')), face(B('-320,-552! -324,-588 -304,-612! -284,-588 -284,-546!'))]
    if (k > 1) at('ear', 0, 0, 1, 0, () => bold(() => ears.toReversed().forEach(s => r(coat, s, 5)), w - 2))
    bold(() => r(coat, J(body, ...k > 1 ? [] : ears, ...leg(a, fw), ...leg(b, hw)), 0), w)
    // shoulder, thigh, belly folds, neck, knees, toes
    inks(5, [O('-150,-300 -166,-256 -154,-206'), O('84,-196 78,-240 104,-286 140,-300'), O('-198,-300 -214,-270 -206,-240')])
    inks(4, [a, b].flatMap(t => { const [u, v] = pp(t).at(-1), [p, q] = pp(t)[2]; return [L([[u - 14, v + 12], [u - 12, v + 1]]), O([[p - 12, q - 8], [p - 2, q + 2], [p + 10, q - 4]])] }))
    // face: heavy lid, long lashes, slit nostril, split lip, small round ear set back
    ink(face(O('-256,-592 -264,-574 -264,-556')), 5); inks(5, [face(O('-284,-552 -276,-546 -256,-540'))])
    dot(turned ? -184 : -340, -514, 10, 11); ink(face(O(k > 1 ? '-356,-512 -349,-527 -332,-528 -320,-514' : '-364,-512 -352,-529 -330,-530 -312,-514')), 7); inks(4, [O('-424,-500 -416,-506 -408,-500'), O('-414,-458 -400,-467 -386,-468')].map(face))
    // halter
    // the leader wears one of broad straps: round the muzzle, along the jaw and up behind the cheek; the smaller ones a wide collar high on the neck
    if (k > 1) { at('halter', 0, 0, 1, 0, () => within(body, () => r('R', P('-402,-570 -374,-570 -363,-500 -362,-478 -312,-480 -306,-520 -312,-548 -302,-590 -262,-590 -282,-540 -276,-500 -276,-446 -296,-420 -400,-420 -391,-500'), 5))) }
    else at('collar', 0, 0, 1, 0, () => { within(body, () => r(coat === 'S' ? 'U' : 'Y', B('-320,-414! -256,-392 -190,-404! -180,-336! -240,-328 -320,-352!'), 6)) })
    // a collar with tassels round the neck
    const band = B('-284,-366! -240,-346 -200,-352! -196,-326! -238,-318 -278,-338!'); if (k > 1) within(body, () => r('R', band, 5)); if (k > 1) ink([[-262, -330], [-238, -318], [-214, -322]].map(([u, v]) => PUFF(E(u, v + 14, 6, 11), 12, 3, 1)).flat(), 3, true)
    load()
  })
  // the saddle cloth lies over the hump and hangs down the flank; the girth holds it
  const cloth = (c, c2, c3, deco) => { const s = B('-104,-366! -94,-410 -60,-452 2,-472 62,-452 96,-410 106,-364! 112,-290 112,-230! 60,-216 8,-212 -44,-216 -98,-232! -100,-290'); bold(() => r(c, s, 5), 3)
    within(s, () => { r(c2, B('-120,-292! -40,-276 50,-276 130,-292! 130,-190! 50,-190 -40,-190 -120,-190!'), 5); deco?.() }); ink(s, 6)
    inks(6, Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = -92 + 200 * u, y = -230 + 18 * sin(u * PI); return L([[x, y], [x - 2, y + 18]]) })) }
  const A = ['-130,-262 -128,-180 -146,-102 -166,-52 -186,-14', '130,-262 104,-176 146,-104 150,-54 164,-14', '-96,-240 -84,-170 -70,-104 -56,-58 -30,-34', '116,-250 78,-176 92,-108 66,-62 36,-30']
  const C = ['-130,-262 -124,-180 -126,-102 -126,-54 -130,-14', '130,-262 104,-176 150,-104 154,-54 166,-14', '-96,-240 -76,-170 -40,-104 -30,-60 -14,-32', '116,-250 78,-176 88,-108 66,-62 52,-32']
  const D = ['-130,-262 -122,-180 -128,-102 -124,-54 -128,-14', '130,-262 100,-176 132,-104 124,-54 122,-14', '-96,-240 -92,-170 -90,-104 -80,-60 -76,-32', '116,-250 66,-176 82,-108 70,-60 60,-32']
  // a line from each saddle to the halter of the next
  const rolls = () => { cloth('U', 'Y'); bold(() => r('R', B('-104,-380! -30,-392 40,-392 112,-380! 128,-320 112,-256! 40,-242 -30,-242 -104,-256! -120,-320'), 5), 4); inks(8, [O('-36,-390 -44,-320 -36,-244'), O('46,-390 54,-320 46,-244')]) }
  camel(1330, 1046, .5, 1, D, rolls, 7, 0, 'B')
  // it comes up behind a swell of sand that hides its legs
  at('swell', 0, 0, 1, 0, () => r('S', B('1180,1096! 1204,1006 1250,950 1320,926 1400,922 1470,930 1520,944! 1520,1086! 1400,1092 1280,1102'), 6)); inks(4, ['1262,1000 1320,972 1390,966', '1250,1050 1320,1022 1400,1014', '1410,1000 1450,996 1490,1000', '1340,1064 1420,1050 1490,1050'].map(t => O(t)))
  camel(1010, 1160, .62, 1, C, () => { cloth('R', 'S')
    // one plump sack, tied with a band
    const sack = B('-76,-392! 0,-404 80,-392! 100,-340 92,-274 4,-252 -86,-274 -96,-340'); bold(() => r('O', sack, 6), 4); within(sack, () => r('S', P('-120,-350 120,-350 120,-298 -120,-298'), 6)); ink(sack, 6); gone(() => { r('O', Q(0, 0, 9, 9)); r('S', Q(0, 0, 9, 9)) }) }, 6, 1)
  camel(530, 1250, 1.06, 1, A, () => { cloth('P', 'Y', 'U', () => { at('bands', 0, 0, 1, 0, () => { r('Y', B('-120,-520! 120,-520! 120,-404! 70,-408 0,-426 -66,-408 -120,-404!'), 5); r('U', B('-120,-404! -66,-408 0,-426 70,-408 120,-404! 120,-362! 80,-364 0,-372 -78,-364 -120,-362!'), 5) }); each(8, i => { const x = -84 + i * 26, y = -244 + 12 * sin((i + .5) / 8 * PI); ink(P([[x, y - 9], [x + 8, y], [x, y + 9], [x - 8, y]]), 2, true) }) })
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
  within(hillB, () => { for (const [i, x0, y0, x1, bow] of [[0, 190, 670, -330, 30], [1, 296, 646, -70, 24], [2, 404, 630, 170, 18], [3, 512, 620, 400, 12], [2, 620, 610, 620, 4], [3, 728, 610, 830, -4], [4, 840, 610, 1040, -10], [5, 946, 624, 1270, -16], [6, 1060, 640, 1560, -22], [7, 9180, 704, 9740, -30]]) rowB1(i % 2 ? 'M' : 'G', x0, y0, x1, 1010, bow, 17, 58, 8) }); ink(hillB, 5)
  // the villa on its top, cypresses round it
  const cyp = (x, y, h, c = 'G') => { ink(L([[x, y], [x, y - 30]]), 12); r(c, PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .13, y - h * .26], [x + h * .03, y - 14], [x - h * .03, y - 14], [x - h * .13, y - h * .26], [x - h * .1, y - h * .6]]), h * .1, h * .035, 1), 5); inks(4, [[-.03, .36], [.03, .52], [-.02, .68]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) }
  at('cyptrunk', 0, 0, 1, 0, () => r('B', Q(908, 612, 36, 48), 5)); { const [x, y, h] = [926, 638, 236]; r('G', PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .14, y - h * .26], [x + h * .05, y - 12], [x - h * .05, y - 12], [x - h * .14, y - h * .26], [x - h * .1, y - h * .6]]), h * .1, h * .035, 1), 5); inks(4, [[-.03, .36], [.03, .52], [-.02, .68]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) } gone(() => cyp(900, 652, 196, 'M'))
  bold(() => { r('M', Q(566, 418, 84, 226), 5); r('O', P('548,424 608,372 668,424'), 5) }, 3); r('K', ARCH(588, 440, 40, 56), 5)
  home('villa', 600, 644, .82, { w: 120, h: 116, d: 170, p: 58, e: 10, o: 20, c: 'S', c2: 'P', roof: 'O', t: 18, contour: 4 }, ({ on }) => { r('B', ARCH(36, -76, 48, 76), 5); for (const u of [.14, .58]) r('K', P([on(u, 42), on(u + .26, 42), on(u + .26, 94), on(u, 94)]), 5) })
  inks(4, [.2, .42, .64, .86].map(u => L([[600 + 50 + 150 * u, 644 - 154 - 8 * u], [600 + 50 + 150 * u + 38, 644 - 100 - 8 * u]])))
  // ---- the second hill: rows run across the slope, leaves on wires, a stem under every vine
  const hillC = '-20,900 220,846 480,850 760,900 1040,950 1280,930 1520,880'; r('S', land0(hillC, 1250), 6)
  ;[[-6, 46, 30], [92, 52, 38], [190, 56, 48]].forEach(([d, h, st], j) => { const up = pp(hillC).map(([x, y], i) => [x, y + d + (i - 3) * j * 6]), low = up.map(([x, y]) => [x, y + h]), W = walk(O(up), st * 1.25, .2)
    walk(O(low), 120 + j * 30, .12)
    r(j % 2 ? 'M' : 'G', [['M', W[0][0], W[0][1]], ...hem(W, st * .42, 0), ['L', ...low.at(-1)], ...O(low.toReversed()).slice(1), ['Z']], 5)
    inks(4, W.slice(1, -1).filter((_, i) => i % 3 !== 1).map(([x, y], i) => { const q = st * .34, v = y + h * (i % 2 ? .4 : .62); return O([[x - q, v + q * .4], [x - q * .5, v - q * .4], [x, v + q * .2], [x + q * .5, v - q * .4], [x + q, v + q * .4]]) })) })
  // ---- the meadow before us, a cart track that leads down to the vines
  const front = '-20,1200 260,1168 560,1190 860,1232 1160,1248 1520,1200'; r('G', land0(front), 6)
  r('S', B('-30,1250! 120,1238 330,1232 560,1250 760,1306 920,1400 1000,1540! 560,1540! 620,1440 560,1372 420,1340 200,1330 -30,1336!'), 5); inks(4, ['560,1286 660,1316 740,1370', '700,1400 780,1440 810,1500', '690,1470 700,1500 696,1520'].map(t => O(t)))
  gone(() => tufts(P('60,1220 700,1220 640,1500 60,1500'), 120, 28)); tufts(P('940,1260 1140,1260 1140,1500 1050,1500'), 110, 28)
  // ---- the old vine on its post frames the view: one arm runs along the wire over the whole page
  bold(() => r('O', P('1424,1540 1428,148 1540,140 1540,1540'), 5), 4); inks(4, ['1450,330 1446,440', '1474,420 1478,600', '1448,680 1452,820', '1476,880 1472,1040', '1450,1100 1446,1280', '1474,1330 1476,1420'].map(t => O(t)))
  // leaves and bunches hang on stalks that come out from behind the arm: they are drawn first, so that the arm runs through
  const lv = [['G', 92, 176, 256, -124, 1, 150, 278], ['M', 250, 184, 172, -40, .66, 214, 278], ['M', 490, 170, 212, -118, 1, 540, 266], ['G', 640, 178, 168, -52, .8, 596, 276], ['M', 972, 180, 150, -140, .7, 1030, 282], ['M', 1330, 184, 246, -60, 1, 1380, 292], ['M', 96, 366, 224, 104, .92, 150, 278], ['G', 436, 344, 148, 84, 1, 404, 266], ['M', 790, 348, 128, 112, 1, 816, 278], ['G', 1140, 384, 200, 80, .94, 1100, 286]]
  lv.slice(0, -1).forEach(([, x, y, , , , u, v]) => ink(O([[u, v], [(u * .6 + x * .4) + (y < 274 ? -6 : 6), (v + y) / 2], [x, y]]), 10)); for (const [x, y0, x1, y] of [[300, 272, 312, 400], [1048, 274, 1050, 384]]) ink(O([[x, y0], [(x + x1) / 2 + 8, (y0 + y) / 2 - 6], [x1, y - 10]]), 12)
  ink(O('1128,292 1118,250 1100,206'), 10)
  const vineleaf = ([c, x, y, q, a, f]) => { at('leaf', x, y, [f, 1], 0, () => { const o = pol(0, 0, -q * .37, a); bold(() => lobed(c, ...o, q, a, 6, .4), 3) }); ink(L([[x, y], pol(x, y, q * .05, a)]), 10) }
  gone(() => at('behind', 0, 0, 1, 0, () => vineleaf(lv.at(-1))))
  bold(() => solid('B', 3, B('1150,1530! 1204,1462 1212,1370! 1302,1370! 1342,1450 1424,1530! 1290,1534'), STEM('1288,1470 1256,1350 1300,1190 1236,970 1280,760 1240,540 1262,380', [50, 50, 47, 43, 40, 36, 28]), LIMB('1258,470 1200,320 1040,268 760,284 460,262 180,280 -60,262', [28, 24, 19, 17, 14, 12, 9]), LIMB('1256,480 1310,340 1420,280 1560,268', [26, 21, 16, 12])), 8)
  inks(4, ['1262,1470 1230,1390 1276,1200 1218,990', '1304,1470 1280,1380 1318,1220 1290,1120', '1256,960 1300,770 1262,600', '1246,860 1262,760 1226,570', '1236,480 1190,350 1100,296', '1276,440 1330,340'].map(t => O(t))); inks(4, ['1000,266 880,280', '640,270 520,258', '340,266 240,276'].map(t => O(t)))
  // bunches hang from the arm; each has its own length and shoulders
  const bunch = (x, y0, x1, y, q, rows, lean = 0) => { const g = []; rows.forEach(([n, d], j) => each(n, i => g.push([(i - (n - 1) / 2) * 1.74 + d + lean * j * .3 + rnd(-.1, .1), j * 1.46 + rnd(-.1, .1), rnd(.96, 1.1)]))); g.reverse(); bold(() => g.forEach(([a, b, z], i) => r(['L', 'U', 'L', 'P'][(i * 5 + round(x)) % 4], E(x1 + a * q, y + b * q, q * z), 5)), 4); inks(4, g.filter((_, i) => i % 2).map(([a, b, z]) => ARC(x1 + a * q, y + b * q, q * z * .56, 200, 255))) }
  bunch(300, 272, 312, 400, 36, [[3, 0], [4, .1], [5, 0], [4, .2], [4, -.4], [3, .1], [3, -.5], [2, 0], [1, .2]])
  bunch(1010, 272, 1050, 384, 33, [[2, .1], [3, 0], [4, .2], [3, 0], [3, -.6], [2, .1], [1, 0]])
  // leaves on their stalks, every one grown from the arm, turned and tilted its own way: [color, where the blade begins, size, angle, tilt, where it grows]
  short(Q(0, 0, 1500, 1500), () => { at('topleaf', 0, 0, 1, 0, () => vineleaf(['G', 1098, 200, 170, -92, 1])); lv.slice(0, -1).forEach(vineleaf) })
  inks(6, [O('650,268 676,300 660,336 676,362 704,352 700,326 682,334')])
  tussock('M', 1440, 1492, .62, TUFT, 5); tussock('M', 1090, 1360, .5, TUFT, 5); tussock('M', 76, 1412, .52, TUFT, 5)
  // ---- the basket of the first picking stands whole and clear in the grass
  at('basket', 350, 1384, 1.04, 0, () => {
    const q = 35, s = B('-176,-84! 176,-84! 152,20 134,76! 0,94 -134,76! -152,20'); inks(5, [O('-230,84 -160,96 -120,104'), O('130,104 180,96 250,82')])
    bold(() => r('B', J(STEM('-168,-84 -162,-172 -106,-230 0,-250 106,-230 162,-172 168,-84', [17, 17, 17, 17, 17, 17, 17])), 5), 4)
    // three bunches lie in it, each of one color, with a stalk of its own; the berries of each lie over one another
    gone(() => each(10, () => r('L', E(0, 0, 9))))
    const lie = (c, x, y, a, rows, z = 33) => at('lie', x, y, 1, a, () => bold(() => { if (c === 'P') ink(O('0,-20 2,-34 7,-46'), 12); const g = rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * z * 1.6 + (j % 2 ? 4 : -3), j * z * 1.34])); g.reverse().forEach(([u, v]) => r(c, E(u, v, z), 5)); inks(4, g.map(([u, v]) => ARC(u, v, z * .54, 195, 255))) }, 3))
    lie('L', -100, -162, -6, [2, 3, 3]); lie('U', 102, -162, -14, [2, 3, 3])
    bold(() => r('S', s), 7); within(s, () => { each(4, j => each(8, i => { const x = -248 + i * 62 + (j % 2) * 31, end = j === 2 ? (x < -124 || x > 100) : j === 0 && x > 100, x0 = j === 2 && x === -124 ? -200 : x, x1 = j % 2 === 0 && x === 62 ? 200 : x + 62, draw = () => r((i + j) % 2 ? 'S' : 'O', Q(x0, [-84, 8, 52, 98][j], x1 - x0, [92, 44, 46, 40][j]), 5); end ? gone(draw) : draw() })) }); ink(s, 6); bold(() => r('B', B('-190,-96! 0,-78 190,-96! 194,-68 186,-46! 0,-28 -186,-46! -194,-68'), 6), 4)
    // the third bunch hangs over the rim
    lie('P', 0, -152, 2, [2, 3, 2, 1], 31)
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
    ['Y', 'O', '-60,662 240,646 560,650 800,668 1060,680 1260,664 1560,642', 32, -40, 1520, []],
    ['L', 'B', '-60,738 200,724 420,738 640,768 860,776 1080,750 1300,728 1560,730', 34, -40, 1520, [0]],
    ['Y', 'O', '-60,850 180,842 420,866 640,882 840,862 960,810 1000,760', 40, -40, 990, [1]],
    ['M', 'B', '690,790 730,830 860,858 1040,850 1240,820 1560,830', 40, 700, 1520, [1]],
    ['L', 'O', '-60,1000 200,986 440,1010 700,1050 940,1046 1180,1000 1560,970', 52, -40, 1520, [2, 3]],
    ['Y', 'B', '-60,1190 200,1176 420,1200 620,1206 790,1170 880,1080', 66, -40, 870, [4]],
    ['L', 'O', '620,1090 680,1160 820,1206 1040,1196 1280,1150 1560,1140', 66, 630, 1520, [4]],
    ['K', 'B', '-60,1380 220,1366 480,1392 720,1410 1000,1400 1560,1360', 78, -40, 1520, [5, 6]]]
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
    gone(() => at('glint', 0, 0, 1, 0, () => shine.forEach(([x, q]) => r('S', LENS(x, (back(x) + f(x)) / 2 + 2, 96, q), 4))))
    for (const [u, o] of k < 4 ? [[.66, 0]] : [[.44, 0], [.86, .5]]) for (let x = x0 + z * (2 + o * 4.6); x < x1; x += z * 4.6 * rnd(.9, 1.1)) { const b = back(x), v = b + (f(x) - b) * u; if (x > 0 && f(x) - b > z * (k < 4 ? 2.6 : 4.4) && f(x) - v > 10 && v - z * 1.7 > b) seed(x, v) }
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
    for (const [x, y, h, d, c] of [[-112, -150, 112, -62, 'M'], [-86, -150, 158, -50, 'G'], [-58, -150, 134, -34, 'M'], [-32, -150, 182, -16, 'G'], [-4, -150, 150, -2, 'M'], [26, -150, 190, 22, 'G'], [54, -150, 146, 34, 'M'], [84, -150, 168, 52, 'G'], [110, -150, 118, 66, 'M']]) r(c, BLADE(x, y, h, d, 72), 6)
    const s = B('-150,-160! 150,-160! 140,-70 108,20! 0,38 -108,20! -140,-70'); bold(() => r('O', s), 5)
    within(s, () => { each(3, j => each(6, i => r((i + j) % 2 ? 'S' : 'O', Q(...(b => [b[i], [-130, -64, -16][j], b[i + 1] - b[i], [66, 48, 60][j]])([[-300, -93, -31, 31, 93, 300, 400], [-300, -62, 0, 62, 300, 400, 500], [-300, -80, -27, 27, 80, 300, 400]][j])), 5))) }); ink(s, 6); bold(() => r('B', B('-164,-168! 0,-150 164,-168! 168,-140 160,-124! 0,-106 -160,-124! -168,-140'), 6), 4); inks(4, [-120, -72, -24, 24, 72, 120].map(x => L([[x - 6, -148 + Math.abs(x) * -.05], [x + 5, -124 - Math.abs(x) * .06]])))
  })
  at('hat', 880, 1394, 1.04, -7, () => {
    const h = B('-196,4! -120,-66 -46,-128 0,-168! 46,-128 120,-66 196,4! 170,40 90,62 0,68 -90,62 -170,40'); bold(() => r('S', h), 6)
    within(h, () => { r('O', B('-220,-94! -90,-94! -46,-78 0,-72 46,-78 90,-94! 220,-94! 220,-42! 150,-42! 74,-18 0,-10 -74,-18 -150,-42! -220,-42!'), 5); at('brim', 0, 0, 1, 0, () => r('O', B('-220,-8! -196,-6! -100,20 0,28 100,20 196,-6! 220,-8! 220,90! -220,90!'), 5)); inks(4, [[-84, 0], [-40, 1], [0, 0], [40, 1], [84, 0]].flatMap(([x, y]) => [L([[x * .62, -62 - y * 3], [x * .84, -34]]), L([[x * 1.1, -4 + y * 6 - Math.abs(x) * .1], [x * 1.3, 14 - Math.abs(x) * .16]])]).concat([L([[-16, -122], [-24, -94]]), L([[16, -122], [24, -94]])])) }); ink(h, 6)
  })
  // grass on the bank, before and behind the things that stand in it
  gone(() => meadow('G', '400,1570 560,1530 760,1525 1000,1520 1240,1520 1520,1500', 32, 92, { inner: 0 }))
  at('tufts', 0, 0, 1, 0, () => { tussock('M', 622, 1534, .6, TUFT); tussock('M', 1098, 1534, .56, TUFT); tussock('M', 1462, 1534, .74, TUFT) })
  // the banana plant frames the view. Its trunk is nothing but the sheaths of its leaves, one wrapped about the other; each narrows
  // to a stalk, bends out and runs on as the midrib of its leaf
  const nana = (foot, a, l, w, b, w0) => { const o = pp(foot), e = o.at(-1), sp = SPINE(e[0], e[1], a, l, b, 9), s = LF(e[0], e[1], a, l, w, b, .42), way = [...o, ...sp.slice(1, 9)], len = p => p.slice(1).reduce((n, q, i) => n + hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), at0 = len(o) / len(way)
    bold(() => r('G', s, 6), 4)
    inks(4, [1, -1].flatMap(z => { const f = flank(sp, w, z, .42), n = round(l / 62); return Array.from({ length: n }, (_, i) => { const u = (i + .9) / (n + 1), q = along(sp, u).p, e1 = along(f, min(.97, u + .09)).p, g = 24 / (hypot(e1[0] - q[0], e1[1] - q[1]) || 1); return g > .5 || u > .86 ? [] : O([g, (g + .78) / 2, .78].map((k, j) => [q[0] + (e1[0] - q[0]) * k + (j === 1 ? (e1[1] - q[1]) * .06 * z : 0), q[1] + (e1[1] - q[1]) * k - (j === 1 ? (e1[0] - q[0]) * .06 * z : 0)])) }) }))
    const W = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return u < at0 ? 15 + (w0 - 15) * max(0, cos(min(1, u / at0 / .7) * PI / 2)) ** .9 : 15 - 12 * ((u - at0) / (1 - at0)) ** 1.3 }); bold(() => r('M', STEM(way, W), 5), 3) }
  at('banana', 0, 0, 1, 0, () => {
    nana('-6,1560 -8,1380 -10,1200 -24,1070 -50,970', -122, 480, 180, -20, 60); nana('50,1560 48,1390 54,1220 84,1030 112,880', -74, 640, 200, 32, 62)
    nana('124,1560 118,1400 120,1240 160,1080 256,970', -32, 480, 200, 76, 58); nana('66,1560 66,1440 84,1310 140,1210 246,1172', 2, 370, 176, 58, 66) })
  inks(4, ['50,1500 50,1420 58,1350', '86,1520 84,1450 92,1380', '152,1500 146,1420 142,1360'].map(t => O(t)))
}),
scene('birches', 'Birch Grove', () => {
  bg('Y'); pen(4, () => { r('O', HILL('-10,700 180,640 420,720 700,760 960,720 1220,650 1510,710', 90, 70, 0)); inks(4, ['120,780 200,740 290,770', '560,810 640,780 720,812', '1010,800 1090,766 1170,790', '1330,770 1410,736 1480,760'].map(t => EDGE(t, 50, 26, 0)));  })
  each(6, i => { const x = [130, 470, 610, 900, 1010, 1330][i], w = [16, 20, 13, 14, 19, 17][i]; r('S', STEM([[x + 6, 960], [x, 600], [x + rnd(-14, 14), -20]], [w * 1.2, w, w * .8]), 4); inks(4, Array.from({ length: 9 }, (_, j) => O([[x - w * (j % 2 ? .9 : -.2), 60 + j * 100 + i * 9], [x + (j % 2 ? -.2 : .5) * w, 66 + j * 100 + i * 9]]))) })
  r('G', HILL('-10,930 400,880 760,840 1100,870 1510,940', 30, 24, 2), 5); tufts(P('0,980 1500,980 1500,1500 0,1500'), 170, 26)
  // the brook comes from the back and widens towards us
  const brook = B('716,820! 786,820! 816,880 806,945 850,1010 790,1080 900,1200 1080,1320 1130,1520! 380,1520! 440,1330 600,1200 640,1090 696,1010 690,945 684,880'); r('K', brook, 6); ripples(brook, 960, 1500, 24, 80, 4, 16)
  // the footbridge: far rail, deck, near rail
  const deck = x => 1090 - 120 * (1 - ((x - 750) / 330) ** 2), rail = (c, dx, dy, h, n, w) => { // the end posts stand on the stones, the rails run from post to post
    const f = x => deck(x) + dy, P0 = Array.from({ length: 9 }, (_, i) => 440 + i * 77.5); each(n, i => { const x = 450 + i * 600 / (n - 1); const z = i % (n - 1) ? f(x) + 6 : 1124; r(c, P([[x + dx - 18, z], [x + dx - 18, f(x) - h], [x + dx, f(x) - h - 16], [x + dx + 18, f(x) - h], [x + dx + 18, z]]), w) }); within(Q(467, 0, 566, 1500), () => { for (const k of dy < 0 ? [.86] : [.9, .44]) r(c, B([...P0.map((x, i) => { const p = [x + dx, f(x) - h * k - 16]; if (!i || i === 8) p.corner = true; return p }), ...P0.toReversed().map((x, i) => { const p = [x + dx, f(x) - h * k + 16]; if (!i || i === 8) p.corner = true; return p })]), w) }) }
  // the banks receive the bridge: a stone footing on either side
  crag('E', [[326, 1190], [340, 1112], [420, 1076], [520, 1084], [570, 1130], [566, 1210], [340, 1216]], [['S', [[310, 1148], [430, 1142], [590, 1154], [590, 1040], [310, 1040]]]], [[[-2570, 1070], [-2560, 1150]]], { b: 2, step: 50 }); crag('E', [[934, 1206], [930, 1130], [984, 1084], [1080, 1076], [1170, 1100], [1204, 1140], [1206, 1216]], [['S', [[910, 1154], [1050, 1142], [1220, 1150], [1220, 1040], [910, 1040]]]], [[[-2050, 1070], [-2040, 1160]]], { b: 2, step: 52 })
  gone(() => rail('B', 24, -50, 118, 3, 5))
  gone(() => {
  bold(() => { const X = Array.from({ length: 13 }, (_, i) => 438 + i * 52); X.slice(0, -1).forEach((x, i) => { const z = X[i + 1] + (i === 4 || i === 7 ? 40 : 0); r(i % 2 ? 'S' : 'O', P([[x + 24, deck(x) - 50], [z + (i === 11 ? 0 : 24), deck(z) - 50], [z, deck(z)], [x, deck(x)]]), 5) }); r('B', B([...X.map((x, i) => { const p = [x, deck(x)]; if (!i || i === 12) p.corner = true; return p }), ...X.toReversed().map((x, i) => { const p = [x, deck(x) + 34]; if (!i || i === 12) p.corner = true; return p })]), 6) }, 4)
  bold(() => rail('B', 0, 4, 160, 5, 6), 4)
  })
  // six posts carry one rail; in every bay lie two planks of the same width, and all of them follow the back of the bridge
  at('span', 0, 0, 1, 0, () => { const px = Array.from({ length: 6 }, (_, i) => 450 + i * 120), far = x => [750 + (x - 750) * .96, deck(x) - 54], arc = (x0, x1, d, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, deck(x) + d] })
    bold(() => { px.slice(0, -1).forEach((x, i) => [0, 1].forEach(j => { const u = x + 18 + 42 * j, v = u + 42, A = j ? u : x, Z = j ? x + 120 : v; r((i + j) % 2 ? 'S' : 'O', P([far(A), far(Z), [Z, deck(Z)], [A, deck(A)]]), 5) })); r('B', P([...arc(436, 1064, 0), ...arc(436, 1064, 36).reverse()]), 6) }, 4)
    bold(() => { px.forEach((x, i) => { const end = i % 5 === 0, top = deck(x) - (end ? 178 : 142); r('B', P([[x - 18, end ? 1128 : deck(x) + 44], [x - 18, top + 10], [x, top - 6], [x + 18, top + 10], [x + 18, end ? 1128 : deck(x) + 44]]), 6) }); within(Q(468, 0, 564, 1500), () => r('B', P([...arc(440, 1060, -152), ...arc(440, 1060, -116).reverse()]), 6)) }, 4) })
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
  bough('240,70 300,120 420,124 560,190', 6, 128); bough('1226,100 1180,128 1080,124 940,196', 6, 128); bough('1378,330 1420,312 1530,330', 3, 116); bough('620,-20 700,70 790,110', 3, 112)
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
  r('L', HILL('-10,740 260,716 560,730 760,716! 1000,722 1240,706 1510,730', 56, 40, 0), 5); ['80,744 140,720 210,746', '520,740 590,716 650,742', '1000,736 1070,710 1130,738'].forEach(t => EDGE(t, 36, 18, 0))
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
  massSA([['G', 1000, 420, 130, 80]])
  trunk([STEM('1014,970 1008,850 1020,740 1010,620', [31, 25, 22, 18]), STEM('1018,750 1070,670 1120,600', [16, 12, 8]), STEM('1014,710 950,640 910,570', [15, 12, 8]), B('948,1010! 974,990 986,960 989,914 1037,914 1042,960 1056,990 1084,1008! 1050,1004 1034,1020! 1014,1002 996,1022! 982,1004')], ['1004,960 1000,870 1010,790', '1026,950 1020,860 1030,780'])
  inks(5, [[950, -8], [964, -3], [980, 4], [997, -5], [1012, 3], [1030, -4], [1048, 5], [1064, 2], [1082, 9]].map(([x, b], i) => O([[x, 1022], [x + b * .2, 1008], [x + b, 992 - i % 3 * 7]])))
  massSA([['R', 890, 520, 110, 80], ['O', 1110, 510, 116, 84], ['G', 940, 610, 90, 56], ['R', 1090, 610, 96, 56], ['M', 1010, 520, 100, 70]])
  // the great maple on the right, its boughs over the road
  massSA([['O', 1330, 20, 210, 130], ['Y', 1080, 120, 170, 120], ['B', 1500, 160, 170, 160]], 56, 28)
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
    r('E', P(rough([[946, 440], [966, 560], [1040, 700], [1040, 860], [1120, 1220], [1560, 1220], [1560, 400], [1040, 400]], 9, 50, true)), 5)
    r('O', P(rough([[600, 440], [520, 640], [410, 790], [330, 960], [200, 1220], [340, 1220], [440, 1000], [500, 840], [590, 660], [640, 460]], 8, 50, true)), 5)
    inks(5, ['440,690 390,770 330,840', '340,820 260,900 160,960', '1290,880 1350,960 1420,1010', '900,900 890,1000 920,1080', '180,1000 120,1050', '560,520 520,590'].map(t => L(rough(t, 8, 40))))
  })
  ink(L(rl), 12); ink(L(rr), 12)
  // the lake brims over the lip in two places. Every stream starts narrow at the lip, widens as the slope flattens, parts round
  // a rib of rock and runs on behind the wood at the foot; bright channels follow the flow
  const pool = B([corner([600, 446]), [650, 430], [710, 438], [780, 430], [860, 438], [930, 430], corner([1004, 440]), ...lip.slice(2, -2).map(([x, y]) => [x, y + 4])])
  const A = '690,470! 700,530 668,600 640,640 634,700 590,760 540,800 520,860 440,900 396,950 380,1010 372,1070 366,1130 360,1200! 900,1200! 896,1110 916,1040 884,970 872,900 842,840 850,770 822,700 806,610 812,540 806,470!', C1 = '902,466! 916,540 950,600 954,670 992,730 1010,800 1000,860 1034,920 1060,980 1054,1060 1070,1200! 1350,1200! 1316,1090 1290,1040 1300,980 1240,930 1190,860 1180,800 1110,730 1070,650 1010,590 1000,520 962,456!'
  within(face, () => { bold(() => r('R', J(B(A), B(C1)), 0), 6)
    r('B', P(rough([[694, 820], [706, 782], [736, 774], [752, 812], [750, 862], [778, 896], [784, 950], [780, 1010], [800, 1062], [798, 1200], [604, 1200], [622, 1120], [640, 1066], [636, 1012], [664, 962], [668, 902], [688, 866]], 4, 70, true)), 6); inks(4, [[[718, 850], [708, 910], [722, 960]], [[690, 1000], [700, 1050], [682, 1100]], [[744, 1010], [738, 1060]]].map(z => L(rough(z, 5, 36))))
    r('O', B('742,520! 716,600 686,690 620,790 556,900 520,1030 500,1200! 580,1200! 588,1060 618,930 660,820 706,720 740,610'), 5)
    r('Y', B('770,520! 764,620 774,720 796,830 812,940 822,1060 824,1200! 870,1200! 862,1050 842,930 826,820 804,710 786,610'), 5)
    r('Y', B('934,512! 972,630 1034,750 1080,880 1110,1020 1120,1200! 1200,1200! 1184,1010 1134,860 1070,730 1000,620'), 5)
    inks(4, ['1230,990 1254,1060 1262,1110', '1100,790 1140,850 1166,890'].map(t => O(t)))
  })
  ink(L(rl), 12); ink(L(rr), 12)
  // glowing rocks thrown out in arcs
  // a lump of rock: outer corners, one broad face turned to us, and edges from its corners to the outline, so that every facet is part of the same body
  const bomb = (x, y, q, a, t, face, to, cs, trail) => { const o = pp(t), i = pp(face); at('bomb', x, y, q, a, () => { bold(() => r('R', P(t), 5), 3); at('facet', 0, 0, 1, 0, () => { to.forEach((j, k) => { const e = to[(k + 1) % to.length], run = []; for (let m = j; ; m = (m + 1) % o.length) { run.push(o[m]); if (m === e) break } r(cs[k], P([i[k], ...run, i[(k + 1) % i.length]]), 5) }); r(cs.at(-1), P(face), 5) }); ink(P(t), 5) }); inks(4, trail.map(z => O(z))) }
  bomb(440, 230, 1, 0, '-88,-4 -66,-50 -16,-74 40,-58 84,-26 78,30 34,66 -30,60 -72,40', '-40,-26 46,-14 2,36', [1, 4, 6], ['O', 'B', 'R', 'O'], ['528,300 572,326 604,366', '494,322 532,344 556,376'])
  bomb(250, 430, .9, 24, '-84,10 -70,-38 -24,-66 34,-70 80,-30 86,22 40,58 -22,50 -60,58', '-44,-4 12,-38 44,14 -14,26', [0, 2, 5, 7], ['O', 'B', 'B', 'R', 'O'], ['350,440 396,448 440,470', '334,480 372,490 402,508'])
  bomb(1260, 420, .95, -8, '-82,-14 -44,-62 14,-72 66,-48 84,6 52,50 -6,70 -62,44', '-12,-38 42,4 -32,22', [1, 4, 7], ['B', 'R', 'O', 'O'], ['1160,446 1130,458 1106,478', '1176,484 1152,494 1136,508'])
  bomb(640, 96, .8, 40, '-80,-22 -36,-66 30,-68 82,-30 70,34 20,68 -40,60 -84,24', '-44,-24 20,-36 44,0 -8,30', [0, 2, 4, 6], ['O', 'B', 'B', 'R', 'O'], ['668,182 682,216 688,256', '632,190 644,216'])
  // the wooded shore and the bay
  r('M', HILL('-20,1090 160,1040 380,1080 620,1130 860,1140 1100,1120 1320,1060 1520,1030', 62, 44, 0), 5); inks(4, ['60,1090 130,1064 200,1090', '330,1120 400,1096 470,1130', '1060,1160 1130,1130 1200,1140', '1290,1110 1370,1080 1450,1090'].map(t => EDGE(t, 36, 18, 0)))
  r('S', land0('-20,1190 300,1176 620,1204 940,1206 1240,1180 1520,1150'), 5); r('K', land0('-20,1230 260,1220 560,1244 900,1250 1240,1222 1520,1196'), 5)
  const sea = P('0,1262 1500,1240 1500,1500 0,1500'); but([[1020, 1250, 480, 250], [560, 1390, 440, 110]], () => ripples(sea, 1264, 1480, 34, 90, 4, 14)); gone(() => { r('M', LENS(760, 1330, 180, 30), 4); r('M', LENS(980, 1420, 200, 34), 4); r('M', LENS(560, 1420, 130, 24), 4) }); inks(5, [lap(880, 1330, 90, 11)])
  // near leaves frame the view
  const monstera = (x, y, a, q, c, f = 1) => at('monstera', x, y, [q, q * f], a, () => { const h = '0,0! -.1,.16 -.08,.36 .06,.5! .14,.46 .21,.3! .29,.45 .41,.53! .47,.44 .5,.27! .58,.38 .68,.42! .73,.32 .75,.19! .81,.23 .9,.2! .97,.1 1.08,0!'.split(' '), half = h.map(t => { const [u, v] = t.replace('!', '').split(',').map(n => n * 100); return t.endsWith('!') ? corner([u, v]) : [u, v] }), low = half.slice(1, -1).toReversed().map(p => p.corner ? corner([p[0], -p[1]]) : [p[0], -p[1]])
    const s = B([...half, ...low]); bold(() => r(c, s), 4); ink(L('0,0 108,0'), 5); short(s, () => inks(4, [[6, 0, 42], [28, 38, 46], [52, 64, 36], [74, 86, 17]].flatMap(([u, e, v]) => [1, -1].map(z => O([[u, 0], [(u + e) / 2 + (e > u ? 3 : -5), z * v * .45], [e, z * v]])))), 20) })
  const stalk = t => at('stalk', 0, 0, 1, 0, () => bold(() => r('G', STEM(t, [17, 16, 15]), 5), 2))
  stalk('150,1530 170,1400 270,1300'); stalk('40,1530 30,1300 90,1070'); gone(() => stalk('1430,1530 1420,1400 1330,1300'))
  monstera(90, 1080, -58, 3.1, 'G', -1)
  // a fan of long leaves on the right, one bent over the water
  gone(() => big('M', 'G', 1530, 1400, -128, 700, 150, -26, { veins: 9, k: 6, edge: 4 })); gone(() => big('G', 'M', 1530, 1400, -156, 480, 150, -34, { veins: 6, k: 6, edge: 4 }))
  monstera(282, 1322, 8, 3.3, 'G'); big('G', 'M', -10, 1420, -20, 380, 140, 60, { veins: 5, k: 6, edge: 4 })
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
  big('G', 'M', 760, 1590, -54, 330, 130, 20, { veins: 6, k: 6 }); gone(() => big('M', 'G', 1180, 1640, -74, 330, 130, -20, { veins: 5, k: 6 }))
  stalk('1290,1530 1310,1440 1290,1350'); stalk('1450,1530 1460,1440 1430,1380'); hib(610, 1396, 1.12, -14, 'R', 'O'); furled(1418, 1378, .95, 20, 'O', 'R'); hibSide(1240, 1400, .98, -14, 'R', 'O')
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
  pen(4, () => { r('E', land0('-10,480 240,420 460,450 720,360 1000,440 1260,370 1510,430')); r('M', land0('-10,540 300,490 640,520 980,480 1240,510 1510,470')) })
  r('G', HILL('-10,600 260,570 600,590 860,580 1200,560 1510,590', 54, 40, 0), 4); inks(4, ['300,610 370,584 440,612', '900,606 980,580 1040,604'].map(t => EDGE(t, 38, 18, 0)))
  r('M', land0('-10,650 400,640 900,630 1510,650'), 5)
  // the river: out of the wood, round the point, round the next, and under us
  const river = B('640,652! 640,690! 760,702 850,714 900,728 924,752 870,784 640,838 440,914 330,1010 260,1130 120,1240 -20,1400! -20,1520! 1520,1520! 1520,1280! 1330,1190 1080,1110 850,1040 760,960 860,890 1060,846 1206,790 1160,728 1080,700 990,680 880,664 760,654')
  bold(() => r('U', river, 5), 2); const inner = river
  within(river, () => { gone(() => { for (const [x, y, w, h] of [[1040, 768, 90, 13], [700, 880, 130, 20], [520, 1000, 120, 24], [664, 1120, 120, 24], [900, 1466, 180, 24], [420, 1210, 190, 38]]) r('K', LENS(x, y, w, h), 4) }); inks(5, [lap(560, 992, 74, 10), lap(700, 1130, 80, 11), lap(900, 1470, 120, 14), lap(640, 1236, 60, 9)]) }); ripples(P('640,860 1040,850 880,900 790,960 800,1060 560,1180 420,1180 420,1000'), 880, 1170, 34, 70, 4, 7)
  // banks: a face of earth under the turf
  const bank = (t, h) => { const p = pp(t), low = p.map(([x, y], i) => [x, y + h * [.2, .8, 1, .9, .7, .2][min(5, round(i / (p.length - 1) * 5))]]); r('S', B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), ...low.slice(1, -1).reverse()]), 5) }
  inks(4, ['610,740 760,730'].map(t => O(t)))
  // cut banks where the land stands above the water: an even band of earth
  const cut = (t, h) => { const p = pp(t); r('S', B([corner(p[0]), ...p.slice(1, -1), corner(p.at(-1)), corner([p.at(-1)[0], p.at(-1)[1] + h]), ...p.slice(1, -1).reverse().map(([x, y]) => [x, y + h]), corner([p[0][0], p[0][1] + h])]), 5) }
  // the far bank: a thin line of earth all round the outer side of the bend
  at('farbank', 0, 0, 1, 0, () => within(river, () => r('S', B('800,630! 900,640 1000,650 1100,670 1190,700 1260,790! 1204,800! 1170,776 1110,744 1040,722 960,706 880,692 800,664!'), 5))); ink(river, 5)
  { const t = pp('920,742 908,768 850,794 640,840 440,914 336,1006 262,1128'), H = [2, 16, 24, 28, 32, 36, 12]; r('S', B([corner(t[0]), ...t.slice(1, -1), corner(t.at(-1)), corner([t.at(-1)[0], t.at(-1)[1] + 12]), ...t.map(([x, y], i) => [x, y + H[i]]).slice(1, -1).reverse()]), 5) }; cut('764,966 850,1040 1080,1110 1330,1190 1530,1284', 34)
  inks(4, [[600, 858], [480, 910], [740, 822], [930, 1072], [1120, 1130], [1240, 1166], [1010, 1096]].map(([x, y]) => O([[x, y + 4], [x - 4, y + 12], [x + 3, y + 20]])))
  boulder(784, 1010, 124, 74, 'E', 'K');
  // thicket where the river comes out of the wood
  swell('O', [[620, 664, 36, 26], [676, 654, 48, 42], [600, 676, 40, 20], [662, 684, 56, 24]], 5)
  // trees by the water, each with its own growth
  const tree = (x, y, k, f, cs, heads, limbs) => at('tree', x, y, [k * f, k], 0, () => { const o = { step: 40 / k ** .5, h: 23 / k ** .5, w: 5, rows: 2 }; heads.filter(h => h[5]).forEach(([i, ...e]) => crown(cs[i], ...e.slice(0, 4), o)); solid('B', 5, ...limbs.map(([t, h]) => STEM(t, h)), B('-78,16! -48,-6 -36,-60 36,-60 46,-8 82,12! 46,8 16,22! -20,8 -46,20!')); inks(4, [O('-10,-20 -14,-90 -10,-160'), O('14,-10 12,-70 4,-130')]); heads.filter(h => !h[5]).forEach(([i, ...e]) => crown(cs[i], ...e.slice(0, 4), o)) })
  tree(1330, 760, .82, 1, ['Y', 'M'], [[1, 100, -310, 120, 90], [0, -20, -390, 150, 110], [1, -120, -290, 104, 76]], [['0,10 6,-120 -6,-270', [40, 26, 18]], ['0,-150 60,-220 90,-270', [16, 12, 8]]])
  tree(1150, 706, .56, -1, ['M', 'Y'], [[1, 60, -290, 110, 90, 1], [0, -40, -340, 130, 110]], [['0,10 -4,-120 0,-260', [56, 46, 40]]])
  // poplars far off on the left
  for (const [x, y, h, c] of [[496, 780, 430, 'O'], [612, 766, 330, 'Y'], [382, 790, 330, 'Y']]) { r('B', B([corner([x - 21, y - 84]), corner([x + 21, y - 84]), [x + 21, y - 20], corner([x + 38, y + 6]), [x, y + 2], corner([x - 38, y + 6]), [x - 21, y - 20]]), 4); r(c, PUFF(B([[x, y - h], [x + h * .13, y - h * .62], [x + h * .15, y - h * .3], [x + h * .06, y - 58], [x - h * .06, y - 58], [x - h * .15, y - h * .3], [x - h * .13, y - h * .62]]), 32, 12, 1), 5); inks(4, [[-.04, .3], [.04, .46], [-.02, .62]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .4, y - (b + .13) * h]]))) }
  // a path comes over the meadow from between the trees down to the landing stage, flowers stand beside it
  at('footpath', 0, 0, 1, 0, () => r('S', B('1236,1094! 1404,1138! 1390,1060 1350,1000 1306,950 1300,900 1340,850 1326,806 1276,750 1258,652! 1222,652! 1226,750 1262,810 1256,850 1204,890 1190,950 1230,1020 1254,1060'), 5)); inks(4, ['1250,930 1244,960 1258,990', '1300,1030 1316,1060 1320,1090'].map(t => O(t)))
  const posy = (x, y, list) => at('posy', x, y, 1, 0, () => list.forEach(([c, u, v, q, f]) => { ink(O([[u, v], [(u + f) / 2 + 3, v / 2], [f, 0]]), 6); solid(c, 5, E(u, v, q * .5), ...[0, 1, 2, 3, 4].map(i => E(...pol(u, v, q * .56, i * 72 - 90), q * .46, q * .4, i * 72 - 90))); dot(u, v, 6) }))
  posy(1076, 970, [['O', -46, -66, 38, -10], ['Y', 42, -92, 40, 6]]); posy(1420, 940, [['Y', -34, -60, 38, -10], ['O', 42, -98, 40, 6]]); posy(1096, 1080, [['O', 0, -62, 38, -4]])
  // grass at the feet of the trees
  inks(4, [[548, 792], [1404, 776], [1098, 718], [1204, 716]].flatMap(([x, y], i) => [-1, 0, 1].map(a => O([[x + a * 5, y], [x + a * 8, y - 12], [x + a * 15, y - 22 - i % 3 * 4 + Math.abs(a) * 6]]))))
  gone(() => tufts(P('0,960 260,960 240,1100 0,1200'), 90, 24)); gone(() => { tufts(P('1000,1000 1500,900 1500,1100 1240,1120'), 110, 26); tufts(P('1080,890 1240,860 1500,800 1500,960 1000,970'), 120, 20) })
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
  skiff(736, 1290, 1.04, 'O', 'B', 'S', { rot: 2 }); inks(5, [lap(760, 1372, 190, 17), lap(860, 1406, 130, 16), lap(640, 1416, 120, 14)])
  swell('G', [[1440, 1108, 50, 40], [1500, 1080, 60, 60], [1490, 1130, 70, 40]], 5); gone(() => tussock('G', 1222, 1112, .4, TUFT, 5))
  // reeds and yellow flags stand high before us
  const blade = (c, x, y, h, b, w) => r(c, BLADE(x, y, h, b, w), 6)
  const mace = (x, y, h, b) => { ink(O([[x, y], [x + b * .3, y - h * .5], [x + b, y - h]]), 9); at('mace', x + b, y - h, 1, b * .12, () => { ink(L('0,-124 0,-70'), 6); bold(() => r('B', RR(-25, -86, 50, 150, 24), 5), 2); inks(4, [O('-6,-60 -10,-20 -6,20')]) }) }
  // an iris: three standards close into a dome, three falls hang from under it, each with its beard
  const flag = (x, y, q, a) => { at('iris', x, y, q, a, () => bold(() => {
    for (const f of [-1, 1]) { const z = t => B(pp(t).map(([u, v], i, l) => i && i !== 5 ? [f * u, v] : corner([f * u, v]))); r('Y', z('6,2 62,-20 120,2 156,62 164,128 132,172 98,146 86,92 52,44'), 5); inks(4, ['30,0 82,8 122,56', '40,16 88,40 118,92', '58,-6 108,16 140,70'].map(t => O(pp(t).map(([u, v]) => [f * u, v])))) }
    r('O', B('0,14! -40,-40 -44,-120 0,-176! 44,-120 40,-40'), 5)
    r('Y', B('2,18! -56,-8 -96,-66 -92,-130 -44,-184! -24,-140 -14,-70'), 5); r('Y', B('-2,18! 56,-8 96,-66 92,-130 44,-184! 24,-140 14,-70'), 5)
    inks(4, ['-14,-4 -52,-60 -56,-126', '-34,-8 -74,-64 -76,-112', '14,-4 52,-60 56,-126', '34,-8 74,-64 76,-112'].map(t => O(t)))
    r('Y', B('-24,8! -34,60 -74,112 -66,172 0,214! 66,172 74,112 34,60 24,8! 0,-4'), 5); r('O', B('0,14! -15,40 -12,74 0,100! 12,74 15,40'), 5)
    inks(4, ['0,122 -2,150 0,180', '-24,96 -40,130 -38,160', '24,96 40,130 38,160'].map(t => O(t)))
  }, 3)) }
  const bud = (x, y, a) => at('irisbud', x, y, 1, a, () => bold(() => { r('Y', B('0,-130! -32,-80 -22,-10! 22,-10! 32,-80'), 5); inks(4, [O('6,-112 -8,-70 4,-30')]); r('G', B('-26,-34! 0,-14 26,-34! 24,40 0,70 -24,40'), 5) }, 3))
  const halm = t => at('halm', 0, 0, 1, 0, () => bold(() => r('M', STEM(t, [16, 17, 18]), 5), 3))
  // the tall flower stands against the meadow, the lower one against the water; the leaves rise to the left of them and at their feet
  at('sword', 0, 0, 1, 0, () => { for (const [c, x, h, b, w] of [['E', 150, 470, 26, 110], ['G', 40, 520, -46, 116], ['G', 226, 440, 30, 104]]) blade(c, x, 1545, h, b, w) })
  halm('170,1050 184,1270 196,1545'); flag(170, 884, 1, -4)
  halm('352,1400 354,1470 350,1545'); flag(350, 1290, .84, 5)
  halm('78,1276 86,1400 96,1545'); bud(76, 1240, -8)
  at('swordfront', 0, 0, 1, 0, () => { for (const [c, x, h, b, w] of [['E', 20, 250, -40, 90], ['G', 268, 150, -30, 74], ['G', 446, 128, 64, 74], ['E', 140, 190, -14, 84]]) blade(c, x, 1545, h, b, w) })
  at('swordright', 0, 0, 1, 0, () => { for (const [c, x, h, b, w] of [['M', 1430, 200, -50, 50], ['G', 1500, 330, -60, 58], ['G', 1390, 120, -50, 46], ['M', 1470, 230, 30, 52]]) blade(c, x, 1545, h, b, w) })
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
scene('mistypines', 'Misty Pines', () => { for (const [name, n] of [['conifer', 8], ['oldfir', 2]]) each(n, () => at(name, 0, 0, 1, 0, () => 0)); at('v2', 0, 0, 1, 0, () => {
  bg('K'); r('Y', E(610, 290, 140), 5)
  pen(4, () => { r('L', land0('-20,440 150,446 330,404 520,330 760,430 1000,350 1240,280 1520,390')); inks(4, ['530,352 558,384 562,410', '1100,342 1128,372 1132,398'].map(t => O(t))) })
  // mist lies in the hollows in long rolls; the wood behind sinks into it, the next one stands before it
  const roll = (t, base, marks) => { const w = pp(t); r('S', [['M', w[0][0], w[0][1]], ...w.slice(1).map(([x, y], i) => { const [a, b] = w[i], d = x - a; return ['C', a + d * .06, b - d * .24, x - d * .3, y - d * .26, x, y] }), ['L', 1540, base], ['L', -40, base], ['Z']], 4); inks(4, marks.map(q => O(q))) }
  r('M', SPIRES('-20,516 200,494 420,510 680,498 900,516 1180,484 1520,506', 74, 104), 4)
  roll('-60,590 190,606 420,584 700,606 1010,586 1230,604 1560,590', 900, [])
  r('E', SPIRES('-20,676 240,684 480,664 760,678 1040,660 1300,680 1520,664', 100, 158), 5)
  roll('-60,776 240,792 480,768 640,790 960,772 1190,792 1560,776', 900, ['420,800 520,788 600,802', '1000,812 1080,798 1170,812'])
  // the lake, smooth in the shelter of the far shore
  r('U', land0('-20,856 300,850 760,858 1200,850 1520,856'), 5)
  // ---- the island: it rises out of the water with stones at its foot
  gone(() => r('L', E(0, 0, 40)))
  r('M', B('552,1046! 590,1010 650,984 730,972 820,976 900,984 980,1006 1066,1046! 1000,1060 800,1066 620,1060'), 5); inks(4, ['640,1012 680,1004 716,1008', '800,1000 850,996 890,1004', '930,1024 960,1022 984,1028'].map(t => O(t)))
  crag('E', [[540, 1052], [552, 1022], [596, 1008], [636, 1026], [650, 1056], [590, 1066]], [], [], { step: 60, amp: 3, w: 5, b: 2 }); crag('E', [[944, 1060], [960, 1030], [1010, 1012], [1056, 1026], [1084, 1056], [1010, 1070]], [], [[[1010, 1024], [1002, 1044]]], { step: 60, amp: 3, w: 5, b: 2 }); crag('E', [[770, 1072], [790, 1044], [840, 1038], [872, 1070], [820, 1080]], [], [], { step: 60, amp: 3, w: 5, b: 2 })
  const spruce = (x, y, b, cs, w, tw = 19, low = b[0][0]) => { at('stem', 0, 0, 1, 0, () => r('B', B([corner([x - tw * 1.5, y + 4]), [x - tw, y - 16], corner([x - tw, y - low - 60]), corner([x + tw, y - low - 60]), [x + tw, y - 16], corner([x + tw * 1.5, y + 4]), [x, y + 10]]), w)); oldFir(x, y, b, cs, w) }
  spruce(904, 1024, [[62, 78, 86, 76], [110, 74, 66, 70], [170, 54, 58, 62], [222, 40, 40, 50]], ['M', 'G'], 5)
  spruce(730, 1022, [[66, 112, 100, 104], [140, 96, 104, 98], [226, 84, 74, 90], [302, 62, 66, 78], [368, 44, 42, 62]], ['G', 'M'], 5, 21)
  inks(5, [lap(700, 1102, 90, 9), lap(900, 1122, 100, 10), lap(620, 1190, 110, 11), lap(916, 1188, 84, 10), lap(480, 1000, 54, 7), lap(500, 1122, 50, 7)])
  // ---- the old spruces on the near shore: every storey hangs its boughs a little differently
  spruce(1330, 1282, [[-9000, 250, 262, 160], [184, 262, 220, 164], [330, 206, 240, 156], [468, 206, 180, 148], [598, 150, 176, 138], [716, 140, 128, 126], [824, 92, 108, 112], [916, 66, 62, 96]], ['G', 'M'], 7, 40, 184)
  spruce(170, 1284, [[-9000, 240, 254, 158], [180, 214, 230, 156], [318, 222, 190, 148], [448, 158, 186, 138], [566, 150, 132, 126], [674, 96, 112, 112], [764, 64, 66, 94]], ['M', 'G'], 7, 38, 180)
  r('G', HILL('-20,1236 220,1226 430,1238 600,1272 780,1288 960,1274 1100,1240 1300,1226 1520,1240', 46, 42, 2, 1530, .1), 6)
  // a fallen log, its end sawn off, with moss and two toadstools
  at('trunk', 782, 1438, 1, -2, () => {
    bold(() => { r('B', B('190,-60! 204,-92 220,-120! 246,-133 276,-106! 266,-84 266,-56!')); r('B', B('-330,-80! -100,-88 140,-72 390,-72 440,-48 456,0 440,46 390,66 100,72 -120,80 -330,80!'), 6); r('S', E(-330, 0, 56, 80), 6) }, 5)
    inks(5, [O('-352,-22 -334,-46 -310,-28 -306,10 -324,42 -352,32'), O('-334,-10 -324,-2 -330,12')]); inks(4, ['-180,30 -80,24 40,32', '180,-30 270,-36 380,-30', '-240,-30 -180,-34 -150,-28', '200,20 290,14 400,18', '226,-68 234,-88 246,-104'].map(t => O(t)))
    r('M', B('-230,-84! -150,-112 -60,-112 40,-98 110,-74! 76,-46 50,-64 14,-28 -26,-60 -70,-30 -114,-64 -160,-40 -196,-66'), 5) })
  const cap = (x, y, q, a) => at('toad', x, y, q, a, () => bold(() => { r('S', B('-27,8! -20,-40 -22,-86! 22,-86! 20,-40 30,8! 0,14')); r('Y', B('-84,-74! -60,-128 0,-154 60,-128 84,-74! 0,-56')); at('dots', 0, 0, 1, 0, () => [[-32, -96], [28, -108]].forEach(([u, v]) => r('S', E(u, v, 21, 18), 5))) }, 3))
  cap(760, 1506, .92, -8); cap(946, 1504, 1.06, 6)
  // tussocks in the two corners
  at('reedbed', 0, 0, 1, 0, () => { tussock('M', 130, 1530, 1.5, [[-110, 96], [-70, 150], [-26, 186], [22, 170], [70, 138], [112, 90]], 6); tussock('M', 1466, 1530, 1.4, [[-104, 84], [-62, 150], [-22, 180], [20, 172], [64, 138], [108, 84]], 6) })
  tufts(P('330,1290 460,1290 460,1380 330,1380'), 100, 30); tufts(P('1060,1290 1180,1290 1180,1330 1060,1330'), 100, 30)
}) }),
scene('lavenderfields', 'Fields of Provence', () => at('v2', 0, 0, 1, 0, () => {
  bg('K'); r('O', E(250, 200, 96), 5); pen(4, () => swell('S', [[960, 200, 80, 56], [1050, 140, 96, 78], [1170, 170, 84, 66], [1020, 226, 120, 34], [1190, 230, 110, 34], [1290, 206, 64, 40]], 4))
  pen(4, () => { r('L', land0('-10,470 180,372 380,340 600,430 880,440 1180,420 1510,320')); r('M', land0('-10,570 260,510 560,540 900,500 1240,540 1510,490')); inks(4, ['80,470 200,418 310,408', '1330,420 1390,400 1450,374'].map(t => O(t))) })
  // farmhouse and cypresses
  const cyp = (x, y, h) => { r('G', PUFF(B([[x, y - h], [x + h * .1, y - h * .6], [x + h * .13, y - h * .2], [x + h * .04, y], [x - h * .04, y], [x - h * .13, y - h * .2], [x - h * .1, y - h * .6]]), 34, 12, 1), 5); inks(4, [[-.04, .3], [.03, .5], [-.02, .66], [.05, .2]].map(([a, b]) => O([[x + a * h, y - b * h], [x + a * h * .6, y - (b + .1) * h]]))) }
  cyp(1126, 680, 380); cyp(1238, 684, 280); cyp(496, 690, 334)
  // the gable is near, the long side goes away to the right: its ridge and eaves fall, its foot rises a little
  at('farm', 620, 678, 1.06, 0, () => { const on = (u, v) => [180 + 280 * u, -7 * u - v * (1 - .13 * u)], ridge = u => [90 + 276 * u, -297 + 27 * u], eave = u => [214 + 276 * u, -150 + 15 * u], roof = P([ridge(0), ridge(1), eave(1), eave(0)])
    bold(() => { r('P', P([on(0, 0), on(1, 0), on(1, 186), on(0, 190)])); r('S', P('0,0 0,-190 90,-290 180,-190 180,0')); r('O', roof); r('B', P('90,-298 -38,-150 -10,-126 90,-244 190,-126 218,-150')) }, 4)
    short(roof, () => inks(4, [.2, .36, .52, .68, .84].map(u => L([ridge(u), eave(u)]))), 14)
    r('M', Q(24, -110, 32, 66), 5); r('M', Q(114, -110, 32, 66), 5); r('K', Q(56, -110, 58, 66), 5); r('K', E(90, -172, 19, 21), 5)
    r('B', P([on(.4, 0), on(.4, 84), on(.47, 100), on(.55, 100), on(.62, 84), on(.62, 0)]), 5); for (const u of [.1, .74]) r('K', P([on(u, 48), on(u + .17, 48), on(u + .17, 110), on(u, 110)]), 5) })
  // ---- the field: the rows run from the farm to our feet, round hedges whose bumps grow with the nearness
  r('Y', land0('-10,694 400,668 800,664 1510,686'), 5)
  const row = (k, y) => { const u = (y - 640) / 850; return [751.7 + k * (96.3 + 236 * u), y, (26.4 + 88 * u) * .78] }
  at('rows', 0, 0, 1, 0, () => { for (let k = -5; k <= 5; k++) { const ys = [640]; while (ys.at(-1) < 1560) ys.push(ys.at(-1) + row(k, ys.at(-1))[2] * (1.02 + .22 * sin(ys.length * 2.3 + k)))
    const bumps = (s, list) => list.slice(1).map((y, i) => { const [x0, y0, q0] = row(k, list[i]), [x1, y1, q1] = row(k, y), a = x0 + s * q0, b = x1 + s * q1, o = s * q1 * .34; return ['C', a + o + (b - a) * .1, y0 + (y1 - y0) * .1, b + o - (b - a) * .1, y1 - (y1 - y0) * .1, b, y1] })
    const [xa, ya, qa] = row(k, ys[0]), [xb, yb, qb] = row(k, ys.at(-1))
    within(P([[-47.3, 700.7], [200.9, 681.3], [400.7, 670.9], [800.3, 666.7], [1150.1, 673.3], [1547.9, 690.1], [1549.3, 1545.7], [-49.1, 1546.9]]), () => r('L', [['M', xa + qa, ya], ...bumps(1, ys), ['L', xb - qb, yb], ...bumps(-1, ys.toReversed()), ['Z']], 5))
    // here and there the round tops of bushes within the row, one or two together
    inks(4, ys.slice(2, -1).filter((y, i) => i % 3 === ((k + 6) % 3) && !(y > 690 && Math.abs(row(k, y)[0] - 646) < 330) && !(y > 1150 && Math.abs(row(k, y)[0] - 980) < 190)).map((y, i) => { const [x, , q] = row(k, y), two = (i + k) % 2, w = q * (two ? .34 : .44), m = x + q * (i % 2 ? .22 : -.3), hill = (u, v, w) => [['M', u - w, v + w * .5], ['C', u - w * 1.02, v - w * .9, u + w * 1.02, v - w * .9, u + w, v + w * .3]]; return two ? [...hill(x - q * .3, y, w), ...hill(x + q * .28, y + w * .7, w * .9)] : hill(m, y, w) })) } })
  // ---- two smaller clouds
  at('cloudlet', 0, 0, 1, 0, () => pen(4, () => { swell('S', [[310, 262, 46, 34], [370, 228, 60, 48], [440, 252, 50, 38], [360, 278, 84, 24], [450, 278, 60, 22]], 4); swell('S', [[640, 126, 38, 28], [694, 102, 50, 40], [750, 128, 40, 28], [694, 142, 76, 20]], 4) }))
  // ---- the field ends at a track; basket and hat stand on it
  at('track', 0, 0, 1, 0, () => r('S', B('-20,1372! 200,1356 460,1366 760,1354 1060,1364 1300,1352 1520,1362! 1520,1530! -20,1530!'), 6)); inks(5, [[70, 1384], [150, 1376], [276, 1380], [1330, 1374], [1440, 1380]].flatMap(([x, y]) => [-1, 0, 1].map(s => O([[x + s * 5, y], [x + s * 8, y - 14], [x + s * 16, y - 28 + Math.abs(s) * 6]])))); inks(4, ['60,1440 130,1432 200,1440', '120,1486 220,1478 300,1486', '900,1490 1000,1482 1080,1490', '1340,1450 1410,1442 1470,1448'].map(t => O(t)))
  // ---- the basket, full of lavender
  at('wicker', 636, -6, 1, 0, () => {
    const top = 1215, foot = 1428, W = 284, V = 212, half = y => W + (V - W) * max(0, (y - top) / (foot - top)) ** 1.2
    // the front edge of a level round at height y: u runs from -1 to 1
    const on = (u, y, h = 34) => [half(y) * u, y + h * Math.sqrt(max(0, 1 - u * u))], front = (y, h) => Array.from({ length: 15 }, (_, i) => on(sin(-PI / 2 + PI * i / 14), y, h))
    // the handle, and behind it the opening
    const arch = Array.from({ length: 17 }, (_, i) => { const t = PI * i / 16; const c = cos(t); return [-262 * Math.sign(c) * Math.abs(c) ** .7, top + 6 - 486 * sin(t) ** .9] })
    // pale foliage fills the opening from one side of the handle to the other
    at('foliage', 0, 0, 1, 0, () => { const m = PUFF(B('-250,1240! -248,1130 -226,1050 -130,985 0,958 130,985 226,1050 248,1130 250,1240! 200,1252 0,1262 -200,1252'), 52, 22, 1, .5); bold(() => r('M', m, 5), 2) })
    gone(() => at('leaves', 0, 0, 1, 0, () => r('G', E(0, 0, 9))))
    bold(() => r('O', STEM(arch, [20, 20]), 5), 2); inks(4, Array.from({ length: 19 }, (_, i) => { const { p, t: v } = along(arch, .05 + i * .05), h = hypot(...v), [a, b] = [v[0] / h, v[1] / h]; return L([[p[0] - b * 8 - a * 7, p[1] + a * 8 - b * 7], [p[0] + b * 8 + a * 7, p[1] - a * 8 + b * 7]]) }))
    gone(() => bold(() => r('P', E(0, top, W + 10, 42)), 3))
    // the sheaf: slim stalks gathered by a ribbon, and on each a long narrow spike with its whorls of buds
    const spike = (c, x, y, a, l, w = 27) => at('spikes', x, y, 1, a, () => { const n = 6, h = t => w * (t < .16 ? .74 + t * 2 : 1.06 - .74 * ((t - .16) / .84) ** 1.5), side = s => Array.from({ length: n }, (_, i) => [corner([s * h(i / n) * .76, -l * i / n]), [s * h((i + .3) / n) * 1.1, -l * (i + .26) / n], [s * h((i + .7) / n) * 1.1, -l * (i + .7) / n]]).flat()
      bold(() => r(c, B([...side(1), corner([0, -l * 1.06]), ...side(-1).reverse()]), 5), 2)
      inks(4, [1, 2, 3, 4].flatMap(i => [-1, 1].map(s => { const q = h(i / n), y0 = -l * i / n; return O([[s * q * .76, y0], [s * q * .54, y0 + 7], [s * q * .34, y0 + 8]]) }))) })
    const heads = [['K', -58, 112, 196], ['K', 57, 116, 190], ['P', -34, 138, 186], ['P', 34, 138, 192], ['K', -17, 146, 200], ['K', 16, 146, 190], ['P', 0, 148, 206]], waist = [0, 1148]
    gone(() => at('stalks', 0, 0, 1, 0, () => { const fan = B([corner([-40, 1150]), ...[-50, -44, -33, -17, 0, 17, 33, 44, 50].map((a, i) => pol(...waist, [124, 140, 156, 164, 168, 164, 156, 140, 124][i], a - 90)), corner([40, 1150]), [50, 1190], corner([76, 1260]), corner([-76, 1260]), [-50, 1190]]); r('G', fan)
      inks(6, heads.map(([, a, q]) => L([pol(...waist, 72, a - 90), pol(...waist, q + 4, a - 90)]))) }))
    const sprigs = [['L', -72, 1086, -11, 222], ['P', 16, 1060, 2, 262], ['L', 96, 1096, 13, 200], ['P', -140, 1136, -17, 168], ['P', 142, 1146, 18, 158], ['L', -24, 1160, -5, 196], ['L', 176, 1204, 8, 130]]
    gone(() => { sprigs.forEach(([c, x, y, a, l]) => spike(c, x, y, a, l, 32)); for (const c of 'LPP') spike(c, 0, 0, 0, 140, 32) })
    // four tall sprigs behind, three short ones in front, each on a green stem that runs down into the basket before the pale foliage
    const stem = (x, y, l) => at('stem', 0, 0, 1, 0, () => bold(() => r('G', STEM([[x, y - 20], [x * .96, (y + 1262) / 2], [x * .86, 1262]], [16, 16, 16]), 5), 1))
    const tall = [[-154, 1060, -9, 176], [-50, 1010, -4, 222], [52, 1006, 4, 206], [152, 1060, 10, 172]], low = [[-102, 1146, -6, 148], [1, 1124, 1, 150], [103, 1146, 7, 142]]
    at('bunch', 0, 0, 1, 0, () => { tall.forEach(([x, y, a, l]) => { stem(x, y); spike('P', x, y, a, l, 32) }); low.forEach(([x, y, a, l]) => { stem(x, y); spike('L', x, y, a, l, 28) }) })
    at('longleaf', 0, 0, 1, 0, () => { const L1 = [-172, 1262, -116, 148, 48, 14]; bold(() => r('G', LF(...L1, .5), 5), 2); ink(O(SPINE(...L1.slice(0, 4), 14).slice(2, 7)), 4) })
    // the woven body: strands that swell where they pass before a stake and narrow where they go behind it
    const body = P([...front(top + 4).map(q => q), ...front(foot).reverse()])
    at('weave', 0, 0, 1, 0, () => { bold(() => r('B', body), 5)
      const rows = 4, H = (foot - top - 30) / rows, ph = (u, j) => Math.asin(u) * .55 + u * .45, N = 5, edge = (j, u) => on(u, top + 34 + j * H + (j === 0 || j === rows ? 0 : 15 * (1 - max(0, (Math.abs(u) - .7) / .3) ** 1.5) * cos(ph(u) * N * PI / 1.314 + j * PI)))
      within(body, () => { for (let j = 0; j < rows; j++) { const cuts = []; for (let m = -4; m <= 4; m++) { const g = (m * 2 + j % 2) / N; cuts.push(Math.abs(g) > .7 ? Math.sign(g) * 1.314 : g * 1.314) }
        const inv = g => { let a = -1, b = 1; if (g <= ph(-1)) return -1; if (g >= ph(1)) return 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; ph(m) < g ? a = m : b = m } return (a + b) / 2 }
        cuts.slice(1).forEach((g, i) => { const u0 = inv(cuts[i]), u1 = inv(g); if (u1 - u0 < .02) return; const pts = k => Array.from({ length: 11 }, (_, i) => edge(k, u0 + (u1 - u0) * i / 10)); r(j % 2 ? 'B' : 'O', P([...pts(j), ...pts(j + 1).reverse()]), 5) }) } }); ink(body, 7) })
    at('brim', 0, 0, 1, 0, () => { const s = P([...front(top, 42).map(([x, y]) => [x * 1.036, y]), ...front(top + 40, 40).reverse().map(([x, y]) => [x * 1.06, y])]); bold(() => r('B', s, 5), 3) })
    at('ribbon', 264, 1190, .86, 0, () => { bold(() => { r('P', B('-14,8! -50,30 -96,84 -104,124! -76,112! -58,132! -50,96 -30,50 4,14!'), 5); r('P', B('14,8! 46,30 84,78 92,116! 66,108! 48,130! 44,96 28,50 -4,14!'), 5); r('P', B('0,-10! -40,-44 -96,-46 -108,-8 -84,24 -40,20 0,10!'), 5); r('P', B('0,-10! 40,-44 96,-46 108,-8 84,24 40,20 0,10!'), 5); r('P', RR(-24, -22, 48, 44, 12), 5) }, 2); inks(4, [O([[-34, -10], [-62, -20], [-84, -18]]), O([[34, -10], [62, -20], [84, -18]])]) })
  })
  // ---- the straw hat lies beside it
  at('strawhat', 1164, 1424, 1, -3, () => { const crown = B('-100,-4! -102,-60 -88,-122 -46,-138 0,-124 46,-138 88,-122 102,-60 100,-4! 60,18 0,24 -60,18')
    bold(() => { r('Y', E(0, 0, 184, 66)); r('Y', crown); r('P', B('-100,-4! -102,-46! -60,-26 0,-20 60,-26 102,-46! 100,-4! 60,18 0,24 -60,18')) }, 4)
    inks(4, ['-64,-62 -30,-50 10,-48', '40,-52 62,-56 78,-62', '-66,-96 -40,-86 -14,-82', '14,-84 44,-88 64,-94', '-142,22 -110,36 -66,45', '-30,48 20,50 60,46', '96,38 130,24 148,12'].map(t => O(t))) })
})),
scene('snowvalley', 'Snow Village', () => {
  bg('U'); for (const [x, y, q, m] of [[110, 150, 50, 0], [400, 90, 40, 1], [900, 150, 34, 2], [1370, 110, 50, 1], [560, 220, 28, 2], [1010, 60, 30, 0], [270, 230, 24, 2]]) inks(5, [0, 60, 120].flatMap(a => [L([pol(x, y, q, a + m * 15), pol(x, y, q, a + m * 15 + 180)]), ...(m === 2 ? [] : [a, a + 180].flatMap(b => { b += m * 15; const p = pol(x, y, q * (m ? .5 : .62), b); return [L([p, pol(...p, q * .38, b + 50)]), L([p, pol(...p, q * .38, b - 50)])] }))]))
  mount(1150, 700, 1100, 500, 'L', 'L', 'S', { cap: .5, whole: 1 }); mount(260, 700, 900, 400, 'L', 'L', 'S', { cap: .5, whole: 1 })
  r('G', SPIRES('-10,690 300,650 700,690 1100,650 1510,680', 58, 100), 5); r('M', land0('-10,700 300,664 700,700 1100,664 1510,690'), 5)
  const win = (x, y, w = 46, h = 54) => { r('Y', Q(x - w / 2, y, w, h), 5); bold(() => r('S', RR(x - w / 2 - 8, y + h - 2, w + 16, 12, 5), 3), 0) }
  const smoke = (x, y) => r('M', B([corner([x - 9, y + 8]), [x - 26, y - 34], [x - 8, y - 70], [x - 22, y - 112], [x + 10, y - 150], [x + 50, y - 138], [x + 48, y - 104], [x + 30, y - 88], [x + 34, y - 52], [x + 12, y - 24], corner([x + 11, y + 8])]), 5)
  // the church on the hill
  at('church', 720, 770, 1.1, 0, () => {
    // the nave behind the tower: its long wall, and the snow on the roof that comes down over it
    at('nave', -20, 0, 1, 0, () => { const no = n => gone(() => each(n, () => r('O', Q(0, 0, 9, 9)))); no(4); bold(() => r('O', Q(30, -112, 282, 112), 5), 3); no(1)
      for (const x of [104, 180, 256]) r('Y', B([corner([x - 17, -24]), [x - 17, -66], [x, -84], [x + 17, -66], corner([x + 17, -24])]), 5)
      bold(() => r('S', B('30,-222! 268,-222! 334,-108! 312,-88 284,-94 252,-84 216,-94 176,-84 138,-95 100,-85 64,-94 30,-88!'), 5), 3); inks(4, [O('120,-196 150,-190 180,-196'), O('200,-150 232,-142 262,-150'), O('84,-140 104,-134 124,-140')]); no(1) })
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
  inks(4, ['1130,968 1200,960 1290,968'].map(t => O(t)))
  // on the right: a fence whose rails run from post to post, the street lamp before it, a snowed-up spruce
  const P0 = [[1040, 1144, 120], [1150, 1172, 140], [1262, 1206, 154], [1392, 1262, 170], [1545, 1346, 196]]
  P0.slice(0, -1).forEach(([x, y, h], i) => { const [u, v, g] = P0[i + 1]; for (const k of [.32, .82]) { const a = max(17, h * .11), b = max(17, g * .11); r('B', P([[x, y - h * k - a], [u, v - g * k - b], [u, v - g * k + b], [x, y - h * k + a]]), 5) } })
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
  bg('K'); r('S', E(762, 545, 352), 4)
  // thin canes far behind the gate
  each(7, i => { const x = [330, 520, 600, 690, 850, 930, 1010][i], w = [15, 13, 16, 12, 15, 13, 16][i], y = 850; if (i > 2 && i < 4) return; const s = STEM([[x, y], [x + (i % 2 ? 6 : -5), 420], [x + (i % 2 ? 2 : -9), -30]], [w * 1.2, w * 1.15, w * 1.1]); gone(() => r('M', s, 4)); gone(() => inks(4, [130, 340, 560].map(v => { const Y = v + i * 47 % 110; return L([[x - 60, Y], [x + 60, Y]]) }))) })
  r('G', HILL('-10,850 300,830 640,800 900,800 1200,830 1510,850', 34, 30, 2), 5)
  // the path of flat stones; it runs between the posts and on beyond them
  const way = B('792,826! 800,856 832,912 888,1010 1000,1200 1180,1520! 340,1520! 520,1200 630,1000 686,906 724,858 752,828! 772,820'); r('S', way, 6)
  within(way, () => { for (const [x, y, w, h] of [[740, 872, 46, 14], [790, 900, 56, 16], [714, 926, 80, 22], [810, 960, 96, 26], [690, 992, 110, 32], [826, 1028, 120, 34], [610, 1110, 150, 48], [780, 1116, 160, 52], [936, 1112, 100, 44], [560, 1236, 190, 64], [766, 1246, 190, 70], [972, 1240, 160, 60], [500, 1400, 230, 86], [750, 1412, 240, 92], [1000, 1404, 210, 84]]) if (y > 1050) r('E', B([[-w * .48, 0], [-w * .4, -h * .4], [0, -h * .48], [w * .42, -h * .38], [w * .48, h * .06], [w * .36, h * .42], [-w * .1, h * .48], [-w * .42, h * .36]].map(([a, b]) => [x + a, y + b])), 5); else ink(O([[x - w * .36, y + h * .1], [x - w * .1, y + h * .3], [x + w * .34, y + h * .06]]), 4) })
  // the gate with its thatched roof
  at('gate', 760, 872, 1.22, 0, () => {
    bold(() => { r('B', Q(-150, -250, 36, 262)); r('B', Q(114, -250, 36, 262)); r('B', Q(-176, -250, 352, 58)); r('O', B('-236,-250! -150,-290 -96,-372! 96,-372! 150,-290 236,-250! 0,-232')); r('B', RR(-116, -394, 232, 34, 14)) }, 4)
    inks(4, [-80, -48, -16, 16, 48, 80].map(x => O([[x, -352], [x * 1.4, -300], [x * 2.1, -258]]))); inks(5, [L('-60,-384 -60,-374'), L('0,-384 0,-374'), L('60,-384 60,-374')]); ink(L('0,-192 0,-174'), 6); r('R', B('-20,-174! 20,-174! 34,-136 20,-98! -20,-98! -34,-136'), 5); inks(4, [O('-26,-154 0,-148 26,-154'), O('-26,-118 0,-112 26,-118')])
  })
  // each post stands in a stone, with grass about it
  for (const x of [599, 921]) { at('postfoot', x, 900, 1, 0, () => bold(() => r('S', B('-50,20! -48,-12 -34,-30! 34,-30! 48,-12 50,20! 0,28'), 5), 3)); inks(5, (x < 760 ? [[-76, -98, 26], [-64, -70, 36]] : [[78, 98, 26], [64, 70, 36]]).map(([a, b, h]) => O([[x + a, 930], [x + a + (b - a) * .3, 930 - h * .6], [x + b, 930 - h]]))) }
  // the near canes, rooted, with their joints
  const nodes = [], cane = (x, y, w, lean, c, c2, n) => at('cane', 0, 0, 1, 0, () => { bold(() => { const f = t => [x + lean * t, y - (y + 60) * t]; let u = -.02; for (let i = 0; i < n; i++) { const v = u + (1.08 / n) * (.82 + i * .06), a = f(i ? u : u + .034), b = f(v); r(i % 2 ? c2 : c, B([[a[0] - w * .5, a[1]], [a[0] - w * .45, a[1] - 26], [b[0] - w * .45, b[1] + 26], [b[0] - w * .5, b[1]], [b[0] + w * .5, b[1]], [b[0] + w * .45, b[1] + 26], [a[0] + w * .45, a[1] - 26], [a[0] + w * .5, a[1]]].map((q, k) => k % 7 === 0 || k === 3 || k === 4 ? Object.assign(q, { corner: true }) : q)), 5); nodes.push([b[0], b[1], w]); inks(4, [L([[a[0] - w * .16, a[1] - 50], [a[0] - w * .14 + (b[0] - a[0]) * .5, a[1] + (b[1] - a[1]) * .5]])]); u = v } }, 3) })
  cane(420, 1080, 50, -30, 'M', 'Y', 4); cane(1110, 1100, 52, 34, 'Y', 'M', 4); cane(275, 1230, 66, -20, 'Y', 'M', 4); cane(1260, 1260, 70, 16, 'M', 'Y', 4); cane(90, 1420, 96, -10, 'M', 'Y', 4); cane(1420, 1440, 100, 20, 'Y', 'M', 4)
  // tufts at their feet, twigs with leaves
  const foot = (x, y, k) => tussock('G', x, y, k * .95, TUFT)
  gone(() => { foot(420, 1100, .8); foot(1110, 1120, .8) }); foot(270, 1260, 1); gone(() => { foot(1265, 1290, 1); foot(80, 1470, 1.3) }); foot(1430, 1490, 1.3)
  // young shoots: cones of sheaths, each wrapped about the next one; stones; a plant with broad leaves
  const shoot = (x, y, k, a = 0) => at('shoot', x, y, k, a, () => bold(() => [['O', '-34,-170! -30,-230 2,-318! 30,-240 38,-170!'], ['B', '-46,-80! -40,-150 -28,-228! 2,-186 36,-166! 44,-80!'], ['O', '-50,-20! -40,-106! 2,-122 38,-176! 48,-90 52,-20!'], ['B', '-54,8! -54,-50 -44,-116! -10,-66 50,-46! 54,8! 0,22']].forEach(([c, t], i) => { r(c, B(t), 6); inks(5, [[O('2,-282 0,-250 4,-226')], [O('-18,-192 -16,-170 -8,-150')], [O('30,-140 26,-112 14,-88')], [O('-34,-74 -28,-44 -26,-16'), O('0,-38 2,-22 2,-6')]][i]) }), 3))
  const pebble = (c, x, y, w, h) => at('pebble', 0, 0, 1, 0, () => { bold(() => r(c, B([[x - w, y], [x - w * .9, y - h * .6], [x - w * .3, y - h], [x + w * .4, y - h * .92], [x + w * .94, y - h * .45], [x + w, y], [x + w * .3, y + h * .14], [x - w * .5, y + h * .12]]), 5), 3); ink(O([[x - w * .5, y - h * .66], [x - w * .1, y - h * .78], [x + w * .3, y - h * .7]]), 4) })
  shoot(1060, 1146, .94, -3); pebble('S', 1140, 1124, 52, 48)
  pebble('E', 1292, 1300, 76, 76); pebble('S', 1212, 1318, 54, 52)
  at('hosta', 0, 0, 1, 0, () => [[-176, 120, 84, 0], [-128, 210, 96, 20], [-58, 250, 100, 24], [-92, 262, 104, -8], [-4, 200, 84, 26], [-28, 226, 96, 30]].forEach(([g, l, w, b]) => { bold(() => r('G', LF(70, 1500, g, l, w, b, .5), 5), 3); ink(O(SPINE(70, 1500, g, l * .8, b * .8)), 4) }))
  // the stone lantern
  at('lantern', 470, 1450, 1.2, 0, () => {
    bold(() => { r('E', B('-110,20! -96,-24! 96,-24! 110,20! 0,34')); r('S', B('-60,-24! -40,-60 -34,-180! 34,-180! 40,-60 60,-24!')); r('E', B('-92,-180! -76,-214! 76,-214! 92,-180! 0,-170')); r('S', P('-66,-214 -58,-312 58,-312 66,-214')); r('E', B('-150,-306! -128,-324 -60,-352 -30,-390! 30,-390! 60,-352 128,-324 150,-306! 80,-300 0,-296 -80,-300')); r('S', B('-22,-390! -30,-416 0,-452! 30,-416 22,-390!')) }, 5)
    r('Y', RR(-34, -298, 68, 70, 10), 5); inks(5, [L('0,-282 0,-246'), L('-18,-264 18,-264')]); inks(4, [O('-24,-380 -44,-340 -84,-318'), O('24,-380 44,-340 84,-318'), O('-14,-150 -16,-110 -12,-80'), O('16,-120 14,-90'), O('-70,0 -40,6'), O('30,-2 66,2'), O('-60,-196 -30,-198')])
    r('G', PUFF(B('-120,22 -90,-6 -40,8 20,2 70,14 124,18 90,38 -90,40'), 26, 12, 0), 5)
  })
  // sprays of leaves: each grows from a joint, first a stalk, then blades that hang from it
  const twig = (n, side, len, drop, L0, k = 1) => { const [x, y, w] = nodes[n], a = [x + side * w * .5, y], t = [a, [a[0] + side * len * .5, y - drop * .3], [a[0] + side * len, y + drop]]; ink(O(t), 8); L0.forEach(([u, g, l, b, c]) => { const { p } = along(t, u); const G = side < 0 ? 180 - g : g; bold(() => r(c, LF(p[0], p[1], G, l * k, 66 * k, side * b, .42), 5), 2); ink(O(SPINE(p[0], p[1], G, l * k * .74, side * b * .74)), 4) }) }
  // joints: 0-3 left far, 4-7 right far, 8-11 left, 12-15 right, 16-19 left near, 20-23 right near
  twig(9, 1, 110, 20, [[.5, 96, 150, -10, 'G'], [.8, 62, 170, 14, 'G'], [1, 18, 160, 26, 'G']])
  twig(13, -1, 90, 16, [[.5, 100, 140, -10, 'G'], [.9, 66, 160, 12, 'G'], [1, 24, 130, 24, 'G']])
  twig(18, 1, 150, 10, [[.36, -46, 150, 26, 'G'], [.5, 74, 190, 8, 'G'], [.76, -24, 180, 30, 'G'], [.86, 60, 190, 14, 'G'], [1, 14, 160, 34, 'G']], 1.05)
  twig(22, -1, 150, 24, [[.3, -50, 150, 26, 'G'], [.44, 80, 190, 6, 'G'], [.7, -20, 150, 34, 'G'], [.86, 72, 190, 8, 'G'], [1, 24, 130, 30, 'G']], 1.02)
  // more hang in from above, out of canes that stand beside us
  const top = (t, L0) => { ink(O(t), 9); L0.forEach(([u, g, l, b, c]) => { const { p } = along(pp(t), u); bold(() => r(c, LF(p[0], p[1], g, l, 58, b, .36), 6), 3); ink(O(SPINE(p[0], p[1], g, l * .74, b * .74)), 4) }) }
  top('-20,70 110,40 240,50 350,100', [[.24, 104, 220, -8, 'G'], [.46, 82, 250, -12, 'G'], [.66, 62, 220, 14, 'G'], [.84, 96, 200, -8, 'G'], [1, 48, 210, 20, 'G'], [.56, -30, 160, 24, 'G']])
  top('1520,40 1400,30 1270,60 1160,120', [[.2, 76, 230, 10, 'G'], [.42, 98, 260, 8, 'G'], [.62, 122, 210, -14, 'G'], [.84, 84, 210, 8, 'G'], [1, 138, 200, -20, 'G'], [.52, 210, 150, -24, 'G']])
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
  at('silo', 1300, 760, 1.1, 0, () => { bold(() => { r('S', B('-66,0! -66,-380! 66,-380! 66,0! 52,14 26,21 0,23 -26,21 -52,14')); r('E', B('-74,-374! -60,-440 0,-476 60,-440 74,-374! 0,-354')) }, 5); inks(4, [-320, -250, -180, -110, -50].map(y => O([[-34, y + 12], [6, y + 18], [56, y + 4]]))); inks(4, [O('0,-470 -14,-420 -20,-362'), O('0,-470 26,-420 34,-364')]) })
  inks(5, [[1206, 812], [1256, 826], [1330, 830], [1388, 816]].flatMap(([x, y]) => [O([[x - 13, y - 18], [x - 8, y - 7], [x - 5, y]]), O([[x + 1, y - 24], [x + 1, y - 12], [x + 1, y]]), O([[x + 16, y - 16], [x + 10, y - 7], [x + 7, y]])]))
  // the lane, crop rows, the great tree
  r('S', B('634,801! 803,801! 790,880 700,960 720,1060 900,1200 1040,1330! 560,1330! 500,1200 470,1060 520,940 620,870'), 5); inks(4, ['690,850 650,900 600,960', '740,860 700,920', '560,1060 580,1160 650,1280', '680,1100 760,1200 860,1300'].map(t => O(t)))
  broad(190, 800, 1.12, [['0,20 2,-12 4,-60 4,-130 -4,-230 6,-320', [74, 34, 26, 23, 19, 14, 9]], ['-2,-160 -60,-240 -100,-300', [13, 9, 5]], ['0,-140 64,-230 100,-300', [13, 9, 5]]], [['G', 0, -310, 118, 76, 1], ['M', -112, -336, 112, 88], ['M', 116, -336, 108, 88], ['G', 2, -430, 128, 92]], { q: 18, w: 5 }); inks(5, [[78, 838], [150, 862], [236, 856], [300, 832]].flatMap(([x, y]) => [O([[x - 13, y - 20], [x - 8, y - 8], [x - 5, y]]), O([[x + 1, y - 28], [x + 1, y - 14], [x + 1, y]]), O([[x + 17, y - 18], [x + 11, y - 8], [x + 7, y]])])); gone(() => tufts(P('100,790 280,790 280,850 100,850'), 60, 20))
  // bales
  const bale = (x, y, q) => at('bale', x, y, q / 70, 0, () => { bold(() => { r('Y', B('0,-140! 84,-150 128,-112 132,-60 108,-14 0,0!')); r('S', E(0, -70, 70, 72)) }, 4); const p = []; for (let i = 0; i <= 21; i++) p.push(pol(0, -70, 9 + i * 2.1, i * 45)); ink(O(p), 4); inks(4, [O('70,-140 104,-100 96,-24'), O('30,-142 50,-136 66,-128')]) })
  // furrows, and three bales in the field
  inks(4, ['310,900 380,892 440,898', '1120,880 1240,868 1360,874', '850,870 930,862 1010,866'].map(t => O(t)))
  bale(962, 1030, 62); bale(908, 1170, 88); bale(400, 830, 56)
  // stubble in curved rows leads up to the hill
  inks(4, ['60,900 90,880 130,872', '470,1180 480,1150 474,1120'].map(t => O(t)))
  // the fence, and sunflowers that have grown through it
  meadow('M', '-20,1440 400,1434 800,1428 1200,1420 1520,1414', 34, 30, { inner: 0 }); inks(4, [70, 180, 390, 560, 700, 790, 880, 970, 1150, 1210, 1380, 1460].map((x, i) => O([[x, 1490 - i % 3 * 8], [x + 3, 1474 - i % 3 * 8], [x + (i % 2 ? 9 : -7), 1456 - i % 3 * 6]])))
  const post = (x, t, w) => { r('B', P([[x - w, 1530], [x - w + 2, t + 12], [x - 4, t - 10], [x + w, t + 8], [x + w - 1, 1530]]), 5); inks(4, [O([[x - 8, t + 40], [x - 10, t + 110], [x - 6, t + 170]]), O([[x + 10, t + 90], [x + 8, t + 150]])]) }
  bold(() => { r('B', P('-20,1296 1520,1270 1520,1314 -20,1342')); r('B', P('-20,1400 1520,1380 1520,1424 -20,1446')); post(620, 1224, 32); post(868, 1220, 32) }, 3); inks(4, ['680,1310 800,1306', '920,1298 984,1296', '690,1410 790,1408', '420,1320 560,1316', '1080,1296 1200,1292', '1060,1404 1180,1400', '920,1410 970,1409'].map(t => O(t)))
  const sun1 = (x, y, q, tilt, a, seed = 0, n = 11) => at('sunflower', x, y, 1, a, () => { const pt = (g, l, w, b) => LF(0, 0, g, l, w, b, .6).map(([o, ...v]) => [o, ...v.map((z, i) => i % 2 ? z * tilt : z)]); bold(() => { solid('O', 5, ...Array.from({ length: n + 2 }, (_, i) => pt((i + .5) * 360 / (n + 2) + seed, q * (i % 3 ? 1 : .93), q * 3.6 / n, i % 2 ? 9 : -9))); each(n, i => { const g = i * 360 / n + seed; r('Y', pt(g, q * (i % 2 ? .86 : .92), q * 5.6 / n, i % 3 ? -8 : 10), 5) }) }, 4)
    inks(4, Array.from({ length: n }, (_, i) => { const g = i * 360 / n + seed, f = z => { const p = pol(0, 0, q * z, g); return [p[0], p[1] * tilt] }; return L([f(.5), f(.68)]) }))
    r('B', E(0, 0, q * .42, q * .42 * tilt), 6); r('O', E(0, 0, q * .22, q * .22 * tilt), 5) })
  const heart = (c, c2, x, y, a, l, b) => big(c, c2, x, y, a, l, l * .72, b, { veins: 4, k: 6, edge: 3, fat: .3 })
  const stalk = (t, w = 20) => { bold(() => r('G', STEM(t, [w * .8, w, w * 1.1]), 5), 2) }
  stalk('250,1110 280,1330 250,1540', 23); heart('G', 'M', 262, 1330, 176, 200, -24); heart('M', 'G', 272, 1400, -18, 230, 30); gone(() => heart('G', 'M', 262, 1470, 160, 190, -20))
  stalk('480,1290 460,1400 480,1545', 20); gone(() => heart('M', 'G', 470, 1450, 10, 170, 24))
  stalk('1290,1090 1260,1300 1300,1540', 23); heart('M', 'G', 1268, 1290, -26, 210, 30); heart('G', 'M', 1266, 1360, -162, 186, -28); gone(() => heart('G', 'M', 1290, 1470, -10, 200, 24))
  sun1(480, 1270, 140, .8, 14, 7, 9); sun1(250, 1060, 196, .92, -8); sun1(1290, 1040, 184, .8, 10, 11, 10)
  // a bud still closed
  stalk('1070,1290 1080,1400 1060,1545', 18); heart('M', 'G', 1066, 1450, -152, 150, -24); gone(() => bold(() => { for (const [a, l] of [[-150, 96], [-30, 96], [-124, 116], [-56, 116]]) r('Y', LF(1070, 1270, a, l, 48, 0, .5), 5); for (const [a, l] of [[-168, 76], [-12, 76], [-108, 100], [-72, 100], [-90, 92]]) r('G', LF(1070, 1290, a, l, 50, 0, .4), 5); r('G', B('1020,1286! 1034,1250 1106,1250 1120,1286! 1100,1326 1070,1336 1040,1326'), 5) }, 3))
  at('sunbud', 0, 0, 1, 0, () => bold(() => { for (const [a, l] of [[-124, 146], [-56, 146], [-104, 158], [-76, 158]]) r('Y', LF(1070, 1304, a, l, 56, 0, .62), 5); for (const [c, a, l, w, b] of [['M', -152, 122, 66, 34], ['M', -28, 122, 66, -34], ['G', -122, 122, 70, 14], ['G', -58, 122, 70, -14], ['M', -90, 112, 76, 0]]) { r(c, LF(1070, 1316, a, l, w, b, .46), 5); ink(O(SPINE(1070, 1316, a, l * .74, b * .74).slice(4)), 4) } }, 3))
}),
scene('mangroves', 'Mangrove Channel', () => {
  bg('Y'); r('O', E(760, 520, 170), 5); r('L', HILL('-10,640 300,600 620,650 900,650 1200,600 1510,640', 60, 46, 0), 4); r('K', land0('-10,720 500,712 1000,716 1510,710'), 5)
  ripples(P('480,740 1050,740 1180,1080 420,1080'), 745, 1080, 24, 70, 4, 14)
  // a dugout drifts in the open channel, a paddle laid across it
  at('canoe', 642, 960, .8, 0, () => { bold(() => { r('S', B('-230,-74! -120,-92 0,-96 120,-92 230,-74! 130,-50 0,-42 -130,-50')); r('O', B('-240,-86! -150,-52 0,-42 150,-52 240,-86! 196,0 120,18 -120,18 -196,0')) }, 4); r('B', P('-104,-91 -56,-94 -50,-46 -106,-50'), 5); r('B', P('56,-94 104,-91 106,-50 50,-46'), 5); ink(O('-206,-36 -80,-12 80,-12 206,-36'), 4); bold(() => r('Y', J(STEM('10,-64 130,-82 262,-104', [9, 9, 9]), LF(248, -102, -9, 116, 52, 0, .55)), 0), 5); inks(4, [lap(-180, 34, 60), lap(170, 38, 70), lap(0, 50, 100)]) })
  // a mangrove: limbs, trunk and arching roots in one, every tree with its own roots
  const mangrove = (f, x, y, k, W, roots, more = []) => at('mangrove', x, y, [f * k, k], 0, () => {
    bold(() => solid('B', 3, LIMB('30,-325 32,-372 60,-480 40,-640 90,-800', [24, 58, 54, 46, 40]), ...twigsB(W, 9, x, y, f, k), ...more, STEM('60,-560 170,-690 330,-760', [38, 26, 14]), STEM('60,-640 -40,-760 -160,-820', [36, 26, 16]), E(30, -390, 58, 46), ...roots.map(([t, w]) => LIMB(t, w))), 6)
    inks(4, ['40,-420 70,-540 50,-640', '10,-440 34,-540', '90,-470 84,-560', '120,-640 220,-710'].map(t => O(t)))
    inks(4, roots.filter(([, w]) => w[0] > 17).map(([t], i) => O([.34, .44, .54, .62 + i % 3 * .05].map(u => along(pp(t), u).p))))
  })
  const W1 = [[214, 100, 206, 290, -96, 5, 200, 0, 1.2], [70, 130, 80, 310, -130], [352, 150, 258, 400, -50, 5, 190, 0, 1.12], [480, 226, 440, 370, -56, 4, 120, 0, .84], [180, 236, 240, 400, -120, 5, 230, 0, 1.3], [10, 280, 90, 310, 175, 4, 150], [330, 290, 276, 400, -50, 4, 170, 0, 1.3], [560, 336, 480, 345, 14, 4, 130, 0, .96], [110, 350, 100, 310, 140, 4, 170], [446, 384, 430, 352, 78, 3, 100, 0, .84], [270, 370, 262, 400, 85, 3, 130, 1]]
  const W2 = [[1150, 96, 1190, 480, -110, 5, 200, 0, 1.16], [940, 170, 1010, 560, -116, 4, 130, 0, .84], [1370, 110, 1420, 450, -70, 5, 180, 0, .9], [1480, 250, 1440, 440, -40, 4, 160], [1220, 270, 1185, 520, -80, 5, 200, 1], [1044, 300, 1190, 484, -100, 5, 230, 0, 1.24], [850, 344, 900, 520, -130, 5, 210, 0, 1.12], [1390, 370, 1400, 460, -90, 4, 180, 0, 1.2], [806, 498, 880, 505, 176, 4, 130, 0, .82], [1200, 450, 1180, 480, 60, 3, 120, 1], [1006, 470, 1000, 548, -70, 5, 240, 0, 1.2], [1470, 480, 1400, 455, 70, 3, 120, 1]]
  at('left', -74, 0, 1, 0, () => {
  mangrove(1, 180, 1090, 1, W1, [['30,-400 170,-330 250,-190 240,40', [30, 24, 18, 17]], ['20,-370 60,-220 130,-100 110,50', [30, 24, 18, 18]], ['10,-370 -40,-200 -10,-80 -30,60', [30, 24, 20, 18]], ['20,-390 -110,-330 -150,-160 -130,40', [28, 22, 18, 17]], ['200,-300 160,-180 180,-80 170,40', [14, 13, 12, 12]]], [E(32, -790, 30, 52), E(90, -688, 26, 44)])
  // crowns of thick, shining leaves, bunch over bunch
  whorlsB(['G', 'M'], 150, W1) })
  // water in front, roots mirrored
  r('U', B('-20,1130! 200,1110 480,1120 760,1100 1080,1120 1300,1100 1520,1120! 1520,1520! -20,1520!'), 5); but([[0, 1130, 640, 270]], () => ripples(P('0,1110 830,1110 830,1500 0,1500'), 1140, 1500, 40, 110, 4, 8)); inks(4, [lap(640, 1196, 70, 9), lap(720, 1300, 84, 10)])
  // where each root goes under, the water draws a ring round it
  inks(5, [[50, 17], [150, 19], [290, 19], [350, 13], [420, 18]].map(([x, q]) => [x - 74, q]).flatMap(([x, q], i) => { const y = 1122 + (i % 2 ? 4 : -2); return [O([[x - q * 1.7, y - 6], [x - q * 1.2, y + 7], [x, y + 12], [x + q * 1.3, y + 7], [x + q * 1.8, y - 6]]), O([[x - q * 1.6, y + 20], [x, y + 27], [x + q * 1.2, y + 23]])] }))
  gone(() => { for (const [x, y, w, h] of [[690, 1180, 180, 24], [600, 1300, 190, 26]]) r('O', LENS(x, y, w, h), 4) })
  // the near tree on our side: its own trunk, limbs and props, half out of the picture
  at('right', 40, 0, 1, 0, () => {
  mangrove(-1, 1290, 1480, 1.3, W2, [['30,-400 200,-390 320,-240 330,40', [32, 25, 20, 19]], ['30,-390 120,-250 196,-130 206,60', [30, 24, 20, 19]], ['20,-370 0,-220 60,-90 56,70', [34, 27, 22, 21]], ['10,-380 -100,-260 -96,-120 -84,60', [32, 25, 20, 20]], ['20,-400 -170,-330 -210,-170 -220,50', [28, 23, 19, 18]], ['262,-316 270,-200 262,-90 268,50', [15, 14, 14, 14]]], [LIMB('72,-740 92,-850 102,-960 100,-1062', [44, 30, 19, 12]), E(106, -700, 42, 72)])
  whorlsB(['M', 'G'], 176, W2) })
  // a mud bank: low young mangroves in leaf, held up by the roots they push out
  r('S', B('-20,1390! 90,1366 230,1372 380,1394 540,1440 660,1490 740,1540! -20,1540!'), 6); inks(4, ['262,1440 320,1444', '560,1490 610,1500'].map(t => O(t)))
  const shoot = (x, y, k, f, L0) => at('shoot', x, y, [f * k, k], 0, () => { at('stalk', 0, 0, 1, 0, () => bold(() => solid('B', 4, STEM('2,10 8,-70 -4,-150', [17, 17, 14]), STEM('0,-50 -40,-34 -66,24', [15, 14, 2]), STEM('4,-50 44,-32 70,22', [15, 14, 2]), STEM('2,-20 4,10 4,32', [15, 12, 2])), 2)); for (const [u, a, l, b, c, c2] of L0) { const { p } = along(pp('0,0 8,-70 -4,-140'), u); at('blade', 0, 0, 1, 0, () => { bold(() => r(c, LF(p[0], p[1], a, l, l * .5, b, .5), 6), 3); ink(O(SPINE(p[0], p[1], a, l, b).slice(3, 8)), 5) }) } })
  shoot(136, 1430, .94, 1, [[.5, -8, 138, 24, 'G', 'M'], [.56, 190, 176, -24, 'M', 'G'], [1, -48, 165, 16, 'G', 'M'], [1, -134, 160, -14, 'M', 'G'], [1, -90, 160, 0, 'G', 'M']])
  shoot(470, 1428, .92, -1, [[.55, -4, 176, 24, 'M', 'G'], [.62, 188, 170, -24, 'G', 'M'], [1, -56, 165, 14, 'G', 'M'], [1, -122, 160, -10, 'M', 'G']])
}),
scene('caveview', 'View from the Cave', () => {
  bg('K'); r('Y', E(700, 560, 96), 5) 
  // headland with a lighthouse, the sea
  r('G', P(rough('150,840 190,740 330,700 420,690 490,746 536,840', 8, 50)), 5)
  at('light', 420, 706, .95, 0, () => bold(() => { r('S', P('-34,10 -24,-150 24,-150 34,10')); inks(5, [L('-28,-60 28,-60'), L('-25,-104 25,-104')]); r('Y', Q(-20, -190, 40, 40)); r('R', P('-34,-186 0,-232 34,-186')) }, 3))
  r('U', land0('-10,800 500,794 1000,800 1510,796'), 5); ripples(Q(150, 800, 1200, 300), 830, 1080, 30, 80, 4, 14)
  // a brig under full sail
  at('brig', 930, 950, 1.06, 0, () => {
    // jib, bowsprit and masts are things of their own; the sails billow, each hangs down over the head of the one below it, the lowest go down behind the rail
    at('jib', 0, 0, 1, 0, () => bold(() => { r('O', B('-130,-80! -318,-160! -236,-220 -130,-340!'), 5); r('B', T('-170,-82 -336,-156', [15, 14]), 5) }, 3)); inks(4, [O('-262,-164 -222,-196 -196,-236')])
    at('mast', 0, 0, 1, 0, () => bold(() => { r('B', T('-100,-80 -100,-300 -100,-474', [18, 16, 13]), 5); r('B', T('82,-80 82,-300 82,-530', [18, 16, 13]), 5) }, 2))
    const sail = (c, x, y0, y1, w0, w1) => { r(c, B([cor([x - w0, y0]), [x, y0 - 3], cor([x + w0, y0]), [x + w0 + (w1 - w0) * .7, (y0 + y1) / 2], cor([x + w1, y1]), [x + w1 * .5, y1 + 15], [x, y1 + 20], [x - w1 * .5, y1 + 15], cor([x - w1, y1]), [x - w0 - (w1 - w0) * .7, (y0 + y1) / 2]]), 5) }
    gone(() => { for (const c of 'SRSRSRO') r(c, E(0, 0, 9)) })
    at('sail', 0, 0, 1, 0, () => { bold(() => { sail('S', -100, -250, -40, 78, 98); sail('R', -100, -346, -240, 60, 80); sail('S', -100, -424, -336, 44, 62) }, 3); bold(() => { sail('R', 82, -278, -40, 88, 106); sail('S', 82, -386, -268, 66, 90); sail('R', 82, -480, -376, 46, 68) }, 3) })
    inks(4, ['-150,-206 -156,-150 -158,-110', '-54,-200 -50,-150', '30,-226 24,-160 24,-116', '136,-220 142,-160', '-138,-316 -142,-286', '40,-350 34,-316'].map(t => O(t)))
    // the hull goes down into the sea: its lower edge is the water line itself
    const sea1 = P([[-420, -520], [420, -520], [420, 6], ...lines(O('300,2 240,10 190,-4 130,8 60,-4 0,8 -70,-4 -130,8 -190,-6 -250,8 -320,0'))[0], [-420, 0]])
    within(sea1, () => { bold(() => r('B', B('-230,-96! -180,-80 0,-70 160,-80 210,-124! 226,-60 196,60! -150,60! -204,-20')), 5); inks(5, [O('-206,-52 -100,-34 60,-32 212,-62'), O('-190,-18 -80,-2 60,-2 200,-28')]) }); r('R', P('82,-536 82,-590 150,-562'), 5); ink(L('82,-534 82,-592'), 7)
    // bow wave and wake, open lines that run out astern
    inks(6, [O('-190,8 -130,20 -70,6 0,20 60,8 130,20 190,6 250,14')]); inks(5, [O('-250,36 -190,28 -130,40 -60,30'), O('0,42 70,32 140,42 220,30 300,36'), O('-120,62 -50,54 20,64'), O('130,60 200,52 280,60'), O('-330,48 -290,42 -250,52')])
  })
  // the mouth of the cave: near rock with its ledges
  const hole = rough('170,760 220,620 270,480 360,360 480,270 640,220 820,200 980,240 1110,310 1210,420 1260,560 1330,700 1290,860 1330,1000 1290,1180 1000,1210 700,1200 460,1210 140,1210 140,1060 205,900', 13, 64, true)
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
  spike(400, -10, 74, 230, 'S', 14); spike(540, -10, 84, 380, 'E', -10); spike(700, -10, 60, 170, 'S'); spike(1010, -10, 76, 196, 'E', 8); spike(880, -10, 60, 130, 'S', -4)
  // the floor: stalagmites, a fire in a ring of stones
  r('S', B('-20,1250! 120,1190 300,1150 520,1134 760,1142 1000,1130 1220,1142 1370,1180 1520,1250! 1520,1520! -20,1520!'), 6)
  // stalagmites grown drop by drop: collar upon collar
  const up = (c, x, y, w, h, W, lean = 0) => { const n = W.length, C = W.map((k, i) => { const y0 = y - h * i / n * 1.02, y1 = y - h * (i + 1.28) / n, a = w * k, b = w * (W[i + 1] || .14) * .92, X = x + lean * i / n, Z = x + lean * (i + 1) / n; return B([[X - a, y0], [X - a * .95, y0 - h * .26 / n], [Z - b, y1], [Z + b, y1], [X + a * .94, y0 - h * .3 / n], [X + a, y0], [X + a * .5, y0 + w * .15], [X, y0 + w * .06], [X - a * .5, y0 + w * .17]]) }); bold(() => C.forEach((s, i) => r(i % 2 ? 'S' : c, s, 5)), 4); inks(4, W.flatMap((k, i) => i % 2 ? [] : [L([[x + lean * i / n - k * w * .4, y - h * (i + .2) / n], [x + lean * i / n - k * w * .34, y - h * (i + .55) / n]])])) }
  // on the left one great pillar with children at its foot, on the right a broken stump and a thin needle
  up('E', 130, 1420, 120, 520, [1, .8, .66, .54, .44, .32], 26); up('B', 262, 1440, 66, 190, [1, .72, .48]); up('B', 40, 1500, 84, 170, [1, .7])
  up('B', 1460, 1420, 60, 420, [1, .8, .64, .5, .36], -16); gone(() => bold(() => { r('E', B('1230,1470! 1244,1400 1262,1330! 1300,1310 1350,1322 1392,1306! 1410,1390 1430,1470! 1380,1486 1330,1470 1280,1488'), 6); r('S', B('1262,1332! 1300,1310 1350,1322 1392,1306! 1376,1340 1326,1350'), 5) }, 4))
  // a sea chest somebody left behind
  gone(() => at('chestold', 1330, 1478, 1, -2, () => { bold(() => { r('R', P('-104,0 -108,-88 108,-88 104,0'), 6); r('O', B('-114,-88! -112,-140 -70,-170 70,-170 112,-140 114,-88!'), 6) }, 4); for (const x of [-66, 66]) { r('Y', P([[x - 17, -86], [x + 17, -86], [x + 17, -2], [x - 17, -2]]), 5); r('Y', P([[x * .96 - 17, -168], [x * .96 + 17, -168], [x + 17, -88], [x - 17, -88]]), 5) } r('Y', B('-22,-104! 22,-104! 22,-66 0,-50 -22,-66'), 5); dot(0, -80, 5); inks(4, [L('-36,-30 28,-30'), L('-30,-140 30,-140')]) })); gone(() => up('B', 1500, 1520, 70, 120, [1, .66]))
  inks(4, ['380,1236 450,1222 530,1232', '980,1216 1070,1206 1150,1222', '440,1300 490,1290 550,1298', '1000,1296 1060,1288 1120,1298'].map(t => O(t)))
  // pebbles gathered in drifts against the walls and the hearth
  // stones of three builds: 0 worn round, 1 a broken block, 2 a flat slab
  const cobble = (k, x, y, w, h, c) => { const p = t => t.map(([u, v]) => [x + u * w, y + v * h])
    r(c, k === 1 ? P(p([[-.5, 0], [-.44, -.52], [-.14, -1], [.2, -.9], [.46, -.44], [.5, .02], [.08, .14], [-.3, .1]])) : k === 2 ? P(p([[-.5, -.08], [-.42, -.84], [.24, -1], [.5, -.62], [.47, .02], [-.14, .16]])) : B(p([[-.5, 0], [-.36, -.7], [.08, -1], [.44, -.56], [.5, -.02], [.2, .16], [-.3, .14]])), 6)
    ink(k === 1 ? L(p([[-.1, -.78], [-.02, -.46], [.24, -.34]])) : k === 2 ? L(p([[-.3, -.5], [.06, -.58], [.3, -.44]])) : O(p([[-.24, -.5], [-.08, -.72], [.12, -.76]])), 4) }
  for (const [k, x, y, w, h, c] of [[1, 350, 1384, 128, 96, 'E'], [], [2, 410, 1424, 160, 56, 'O'], [], [0, 276, 1484, 170, 92, 'B'], [], [1, 1062, 1384, 112, 74, 'B'], [], [], [], [2, 1034, 1490, 160, 60, 'E']]) k === undefined ? gone(() => r('E', Q(0, 0, 9, 9))) : cobble(k, x, y, w, h, c)
  at('fire', 750, 1420, 1.15, 0, () => { bold(() => { r('R', B('-84,0! -110,-90 -60,-150 -70,-210! -20,-180 -10,-250 20,-290! 30,-220 74,-190 66,-120! 104,-110 100,-40 80,0!')); r('Y', B('-44,0! -54,-70 -10,-110 0,-170! 40,-110 50,-50 40,0!')) }, 4); bold(() => { r('B', LIMB('-130,-30 0,-6 120,14', [18, 18, 18])); r('B', LIMB('130,-34 0,-4 -120,16', [18, 18, 18])) }, 3); inks(4, [O('-100,-24 -30,-12'), O('30,-12 100,-26')]); for (const [k, x, y, w, h] of [[1, -150, 40, 96, 74], [2, -44, 62, 142, 52], [0, 76, 62, 104, 72], [1, 170, 38, 84, 54]]) cobble(k, x, y, w, h, 'E') })
  // a sea chest somebody left behind, seen from a corner: barrel lid, two iron bands, the lock between them
  at('chest', 1296, 1478, 1.2, 0, () => { bold(() => { r('R', P('-112,0 -112,-92 92,-92 92,0'), 6); r('O', B('-120,-92! -120,-130 -100,-170! 82,-170! 100,-130 100,-92!'), 6); at('chestend', 0, 0, 1, 0, () => { r('B', P('92,-92 138,-112 138,-26 92,0'), 6); r('B', B('100,-92! 100,-130 82,-170! 126,-182 146,-146 146,-112!'), 6) }) }, 4)
    for (const x of [-72, 52]) { r('Y', P([[x - 17, -92], [x + 17, -92], [x + 17, 0], [x - 17, 0]]), 5); r('Y', B([corner([x - 17, -92]), [x - 17, -130], corner([x - 17 - x * .13, -170]), corner([x + 17 - x * .13, -170]), [x + 17, -130], corner([x + 17, -92])]), 5) }
    r('Y', B('-36,-112! 16,-112! 16,-66 -10,-48 -36,-66'), 5); dot(-10, -84, 5); inks(4, [L('-40,-26 20,-26'), L('-34,-144 10,-144'), L('104,-52 126,-64')]) })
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
scene('redwoods', 'Among the Redwoods', () => at('v2', 0, 0, 1, 0, () => {
  bg('Y'); pen(4, () => { r('S', E(750, 420, 230)); r('M', HILL('-10,760 400,720 760,760 1100,720 1510,760', 80, 60, 0)); for (const [i, x, w] of [[0, 452, 30], [1, 850, 24], [2, 9884, 23], [3, 1040, 30]]) { r('L', P([[x - w * 1.3, 960], [x - w, 780], [x - w * .8, -20], [x + w * .8, -20], [x + w, 780], [x + w * 1.3, 960]]), 4); inks(4, [L([[x - w * .2, 40 + i * 30], [x - w * .1, 330]]), L([[x + w * .2, 420], [x + w * .1, 690 - i * 20]])]) } })
  r('G', HILL('-10,800 400,780 760,770 1100,780 1510,800', 40, 40, 2), 5)
  at('farpath', 0, 0, 1, 0, () => r('S', B('500,850! 592,850! 604,828 650,812 694,790 714,762! 660,758! 640,776 588,796 520,812'), 5)); at('fartuft', 0, 0, 1, 0, () => { tussock('G', 692, 780, .46, TUFT, 5) })
  r('S', B('462,940! 630,940! 634,1010 664,1060 760,1086 960,1098 1100,1130! 1190,1520! 480,1520! 530,1380 560,1250 530,1120 484,1030'), 6)
  // ---- the brook and the footbridge, seen along its planks; they bend with its back
  at('brook', 0, 0, 1, 0, () => { const s = B('380,842! 500,836 640,848 800,838 960,848 1130,838! 1130,904! 1000,912 860,902 700,912 540,904 380,912!'); r('K', s, 5); inks(4, [lap(800, 876, 46), lap(930, 866, 30)]) })
  at('bridge', 546, 0, 1, 0, () => { const q = t => 46 + 52 * t, y = t => 826 + 126 * t ** 1.05, bow = t => 4 + 2 * t, edge = t => [[-q(t), y(t)], [-q(t) * .5, y(t) - bow(t) * .8], [0, y(t) - bow(t)], [q(t) * .5, y(t) - bow(t) * .8], [q(t), y(t)]].map((p, k) => k % 4 ? p : corner(p))
    bold(() => each(4, i => r(i % 2 ? 'Y' : 'S', B([...edge(i / 4), ...edge((i + 1) / 4).reverse()]), 5)), 3)
    const post = (x, t, w, h) => r('B', RR(x - w / 2, y(t) - h, w, h + 10, 8), 5)
    for (const s of [-1, 1]) at('rail', 0, 0, [s, 1], 0, () => bold(() => { r('O', P([[q(0), y(0) + 4], [q(0) + 2, y(0) - 50], [q(1) + 4, y(1) - 82], [q(1), y(1)]]), 5); post(q(0) + 2, 0, 32, 66); post(q(1) + 4, 1, 34, 104) }, 2)) })
  // ---- foliage: flat sprays of needles on both sides of every branch, of different length, one over the other
  const fringe = (c, x, y, a, l, w = l * .2, b = 14) => { r(c, twig_sB(x, y, a, l, w, b, 30, 22), 6); ink(O(SPINE(x, y, a, l * .76, b * .76, 9).slice(1)), 4) }
  const spray = (c, t, w) => { const n = 24, side = s => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, { p, t: v } = along(t, u), h = hypot(...v), q = w * (u < .3 ? .45 + 1.83 * u : Math.sqrt(1 - .97 * ((u - .3) / .7) ** 2.6)) * s; return [p[0] - v[1] / h * q, p[1] + v[0] / h * q] }), s = PUFF(P([...side(1), ...side(-1).reverse()]), 34, 9, 0)
    r(c, s, 7); short(s, () => { ink(O(Array.from({ length: 9 }, (_, i) => along(t, .06 + i * .104).p)), 5); inks(4, Array.from({ length: 9 }, (_, i) => [-1, 1].map(d => { const { p, t: v } = along(t, .17 + i * .088), h = hypot(...v), [a, b] = [v[0] / h, v[1] / h], m = (f, k) => [p[0] + a * f - b * k * d, p[1] + b * f + a * k * d]; return L([m(4, w * .2), m(24, w * .62)]) }).flat())) }, 14) }
  const boughs = ['330,170 420,120 520,122 620,170', '1190,330 1090,268 990,268 900,320', '1400,190 1470,150 1560,160']
  at('upper', 0, 0, 1, 0, () => { fringe('M', 452, 132, -34, 176, 66, 20); fringe('G', 548, 146, -10, 176, 64, 24); fringe('M', 1050, 282, -140, 176, 66, -20); fringe('G', 956, 300, -172, 176, 64, -24) })
  at('hanging', 0, 0, 1, 0, () => { fringe('G', 424, 106, 97, 200, 62, -10); fringe('M', 486, 108, 84, 250, 70, 10); fringe('G', 552, 124, 62, 226, 68, 20)
    fringe('G', 1092, 254, 84, 200, 62, 10); fringe('M', 1032, 254, 97, 250, 70, -10); fringe('G', 966, 270, 118, 226, 68, -20); fringe('M', 1484, 140, 84, 270, 72, 8) })
  at('tips', 0, 0, 1, 0, () => { fringe('M', 600, 156, 34, 184, 60, 22); fringe('M', 918, 304, 146, 184, 60, -22) })
  gone(() => { spray('G', '452,120 462,200 452,300 440,390', 50); spray('M', '560,152 588,240 590,345 570,450', 52); spray('G', '606,160 680,210 722,290 734,374', 46)
    spray('G', '1050,270 1058,360 1054,460 1042,548', 45); spray('M', '934,294 936,380 928,470 906,548', 46); spray('G', '910,318 860,356 826,426 812,512', 46); spray('M', '1490,150 1500,240 1500,350 1490,450', 54) })
  // ---- the giants: fluted bark whose furrows differ in length and lean with the trunk into the roots
  const giant = (x, y, w, furrows, roots, [left, right]) => at('redwood', x, y, 1, 0, () => {
    const s = B([[-w * .94, 0], [-w * .84, -130], [-w * .72, -300], [-w * .62, -700], [-w * .56, -y - 40], [w * .56, -y - 40], [w * .62, -700], [w * .72, -300], [w * .84, -130], [w * .94, 0], ...right > 1 ? [] : [[w * .74, 110]], [w * right, 250], [-w * left, 250], ...left > 1 ? [] : [[-w * .74, 110]]].map((q, i) => [0, 4, 5, 9].includes(i) ? corner(q) : q))
    bold(() => r('O', J(s, ...roots.map(([t, h]) => T(t, h, 0, 1, true)), B(x < 750 ? '310,58! 260,84 210,102 150,122! 60,120! 60,-60! 200,-20! 262,26!' : '-350,54! -290,70 -242,80 -180,98! -60,120! -60,-60! -210,-20! -290,20!')), 0), 7)
    // where a line of the bark at the share u of the half width runs at the height v
    const X = (u, v) => u * w * (v < -700 ? .56 + .06 * (v + y) / (y - 700) : v < -300 ? .62 + .1 * (v + 700) / 400 : v < -130 ? .72 + .12 * (v + 300) / 170 : .84 + .3 * (v + 130) / 130)
    furrows.forEach(([u, v0, v1, q], i) => { const at1 = (t, z) => { const v = v0 + (v1 - v0) * t; return [X(u, v) + z * q * (1 + .16 * sin(t * 9 + i * 2)) + 7 * sin(t * 7 + i), v] }; r('B', B([corner(at1(0, v0 < -y ? -.5 : 0)), at1(.12, -.42), at1(.4, -.5), at1(.7, -.46), at1(.9, -.24), corner(at1(1, 0)), at1(.9, .28), at1(.66, .5), at1(.36, .46), at1(.12, .44), ...v0 < -y ? [corner(at1(0, .5))] : []]), 5) })
    // finer lines of the bark between them
    const clear = (u, v) => furrows.every(([f, a, b, q]) => v < a - 40 || v > b + 40 || Math.abs(X(u, v) - X(f, v)) > q * .5 + 20), m = []
    for (const u of [-.86, -.66, -.46, -.24, -.02, .2, .44, .66, .86]) for (let v = -y + rnd(20, 120); v < -230; v += rnd(150, 250)) { const l = rnd(80, 150); if (clear(u, v) && clear(u, v + l) && clear(u, v + l / 2)) m.push(O([[X(u, v), v], [X(u, v + l / 2) + rnd(-5, 5), v + l / 2], [X(u, v + l), v + l]])) } inks(4, m)
    inks(5, roots.flatMap(([, , l]) => l.map(z => O(z)))) })
  giant(240, 1300, 236, [[-.68, -1400, -560, 38], [-.27, -1130, -250, 44], [.1, -1400, -700, 42], [.18, -620, -120, 42], [.5, -1400, -420, 46], [-.72, -470, -90, 40]], [
    ['-130,-200 -210,-80 -300,20 -380,60', [50, 48, 40, 20], ['-190,-60 -240,-10 -300,30']],
    ['130,-200 190,-80 262,16 372,74', [50, 46, 30, 3], ['190,-100 220,-50 270,4']],
    ['-60,-160 -96,-30 -150,60 -190,110', [50, 48, 44, 30], ['-34,-110 -48,-40 -58,16']],
    ['60,-170 92,-50 120,30 142,86', [50, 48, 42, 22], ['96,-70 120,0 160,60', '20,-80 36,0 60,60']],
    [pp(boughs[0]).map(([x, y]) => [x - 240, y - 1300]), [54, 24, 17, 9], []]], [1.25, -.4])
  giant(1282, 1330, 250, [[-.6, -1400, -330, 46], [-.18, -960, -540, 42], [.02, -1400, -1020, 44], [.1, -470, -90, 44], [.28, -940, -300, 44], [.62, -1400, -620, 44], [-.72, -260, -40, 40], [.74, -500, -100, 40]], [
    ['-140,-220 -206,-90 -288,10 -400,64', [54, 48, 31, 3], ['-230,-60 -266,-20 -310,20']],
    ['150,-210 220,-90 300,0 380,50', [54, 50, 40, 20], []],
    ['-70,-190 -112,-60 -150,30 -176,84', [54, 50, 42, 20], ['-90,-120 -120,-30 -160,40']],
    ['60,-170 90,-40 130,60 180,110', [54, 50, 44, 30], ['-10,-90 -14,-10 0,60']],
    [pp(boughs[1]).map(([x, y]) => [x - 1282, y - 1330]), [58, 27, 18, 9], []], [pp(boughs[2]).map(([x, y]) => [x - 1282, y - 1330]), [50, 22, 18], []]], [-.4, 1.1])
  // ---- a fawn on the path, coming from the bridge: deep chest, a tucked belly, hocks; the far legs are a pair of their own
  at('doe', 816, 1290, [-1.3, 1.3], 0, () => {
    const hoof = (x, y) => [[x - 17, y - 13], [x + 12, y - 13], [x + 15, y + 2], [x - 20, y + 2]]
    bold(() => { r('B', B('-98,-308! -118,-348 -106,-394! -74,-364 -70,-312!'), 5)
      at('farlegs', 0, 0, 1, 0, () => r('O', J(STEM('-74,-160 -98,-112 -110,-70 -96,-36 -98,-2', [26, 17, 13, 11, 12]), STEM('96,-160 62,-118 74,-80 54,-40 46,-2', [34, 20, 13, 11, 12])), 6))
      r('B', B('-182,-270 -172,-285 -146,-297 -122,-318 -100,-328 -78,-316 -62,-288 -42,-258 -12,-243 30,-238 74,-243 112,-234 138,-210 148,-180 146,-148 140,-122 148,-100 146,-82! 136,-58 130,-34 130,-16 132,0! 102,0! 104,-18 104,-40 108,-62 112,-84 94,-106 74,-126 56,-142! 20,-132 -16,-126 -40,-126! -42,-102 -38,-70 -42,-42 -40,-18 -38,0! -68,0! -65,-18 -66,-42 -70,-72 -78,-104 -94,-138 -104,-170 -106,-196 -98,-222 -100,-246! -122,-246 -148,-248 -172,-252'), 5)
      r('B', B('-82,-308! -58,-350 -8,-368! -14,-326 -56,-292!'), 5) ; r('Y', B('138,-206! 162,-210 176,-186 170,-154! 156,-156 146,-168!'), 5) }, 3)
    const belly = B('-182,-270 -172,-285 -146,-297 -122,-318 -100,-328 -78,-316 -62,-288 -42,-258 -12,-243 30,-238 74,-243 112,-234 138,-210 148,-180 146,-148 140,-122 148,-100 146,-82! 136,-58 130,-34 130,-16 132,0! 102,0! 104,-18 104,-40 108,-62 112,-84 94,-106 74,-126 56,-142! 20,-132 -16,-126 -40,-126! -42,-102 -38,-70 -42,-42 -40,-18 -38,0! -68,0! -65,-18 -66,-42 -70,-72 -78,-104 -94,-138 -104,-170 -106,-196 -98,-222 -100,-246! -122,-246 -148,-248 -172,-252')
    within(belly, () => at('belly', 0, 0, 1, 0, () => r('Y', B('-40,-126! -28,-145 -4,-157 22,-160 46,-153 58,-142! 56,-100! 0,-100! -30,-112!'), 5)))
    at('spots', 0, 0, 1, 0, () => [[-22, -212], [16, -196], [50, -214], [84, -196], [112, -206]].forEach(([x, y]) => r('S', E(x, y, 12.5, 11.5), 4)))
    for (const [x, y] of [[-52, 0], [118, 0]]) ink(P(hoof(x, y)), 4, true); for (const [x, y] of [[-97, 0], [47, 0]]) ink(P(hoof(x, y).map(([u, v]) => [x + (u - x) * .84, v])), 4, true)
    dot(-126, -289, 7, 8); ink(B('-186,-270 -176,-283 -166,-276 -174,-262'), 3, true); inks(4, ['-164,-258 -152,-264 -140,-262', '-60,-206 -80,-176 -70,-146', '92,-176 76,-156 84,-134', '-62,-320 -32,-346', '-94,-330 -98,-364', '-110,-262 -96,-270 -88,-284'].map(t => O(t))) })
  // ---- sword ferns, each frond bent its own way
  const fern = (c, t, n, w) => { solid(c, 6, ...LEAFLETS(t, n, w, 70, 34, .84), STEM(t, [w * .14, w * .22, w * .24, w * .1])); ink(RIB(t), 4) }
  at('fern', 0, 0, 1, 0, () => { fern('M', '-110,1760 -20,1420 104,1214', 11, 150); fern('G', '0,1590 180,1450 400,1414', 8, 150); fern('G', '1600,1760 1520,1424 1402,1222', 11, 150); fern('M', '1500,1590 1320,1450 1096,1412', 8, 150) })
  const cap = (x, y, q, a) => at('shroom', x, y, q, a, () => bold(() => { r('Y', B('-24,0! -18,-40 -22,-90! 22,-90! 18,-40 28,0! 0,8')); r('R', B('-84,-78! -56,-130 0,-152 56,-130 84,-78! 0,-56')); at('fleck', 0, 0, 1, 0, () => (q < 1 ? [[-34, -98], [26, -114]] : [[-42, -98], [2, -124], [44, -98]]).forEach(([u, v]) => r('S', E(u, v, 19 / min(q, 1), 17 / min(q, 1)), 5))) }, 3)); cap(596, 1506, .92, -10); cap(858, 1512, .86, 12); cap(726, 1520, 1.12, 5)
})),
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
  swardB2('G', '-30,836 150,822 330,834 440,872 570,934', '570,934 440,966 260,976 120,1004 -30,1014'); tiers(300, 866, 430, { n: 4, k: .26, c: 'M', c2: 'G', foot: .09, trunk: .05 }); tiers(110, 920, 610, { n: 6, k: .24, c: 'G', c2: 'M' })
  swardB2('G', '1120,934 1190,886 1280,850 1400,838 1530,836', '1530,1004 1400,990 1300,988 1200,966 1120,934', -1); tiers(1240, 866, 340, { n: 3, k: .28, c: 'G', c2: 'M', foot: .12, trunk: .055 }); tiers(1400, 910, 540, { n: 5, k: .25, c: 'M', c2: 'G' })
  // blades about the feet of the trunks
  inks(5, [[74, 952], [148, 956], [272, 908], [330, 912], [214, 940], [410, 926], [1216, 906], [1270, 910], [1366, 944], [1436, 946], [1320, 950]].map(([x, y]) => [...O([[x - 14, y - 20], [x - 8, y - 8], [x - 5, y]]), ...O([[x + 2, y - 30], [x + 2, y - 14], [x + 2, y]]), ...O([[x + 18, y - 18], [x + 11, y - 8], [x + 8, y]])]))
  // round the cone the water has laid down sinter in two broad steps; their ends run on behind the pools
  const step = (cx, cy, rx, ry, h, c, c2, k) => { const q = Array.from({ length: 48 }, (_, i) => { const a = i * 7.5 * PI / 180, R = 1 + .022 * sin(4 * a + k) + .018 * sin(7 * a + k * 2); return [cx + rx * R * cos(a), cy + ry * (sin(a) < 0 ? .3 : 1) * R * sin(a)] }); r(c2, B(q.map(([x, y]) => [x, y + h])), 6); r(c, B(q), 6); inks(4, q.slice(2, 23).filter((_, i) => i % 2).map(([x, y], i) => O([[x, y + 12], [x + (i % 2 ? 3 : -3), y + h * .7]]))) }
  at('sinter', 0, 0, 1, 0, () => { step(716, 1172, 880, 112, 36, 'Y', 'O', .4); step(716, 1142, 400, 82, 32, 'S', 'O', 1.7) })
  // the cone, built up in shells by the water itself, with its open mouth
  at('cone', 0, 0, 1, 0, () => { bold(() => r('O', B('390,1142! 486,1096 552,1040 590,1000 622,986! 798,986! 830,1000 868,1040 936,1096 1040,1142! 900,1186 710,1196 530,1184'), 6), 4) })
  gone(() => { for (const c of 'OSOYO') r(c, E(0, 0, 9)) })
  // cracks run down the shells and end inside them
  inks(5, ['596,1062 568,1104 540,1136', '654,1050 644,1096 622,1142', '776,1050 792,1096 800,1136', '846,1082 872,1118 904,1144', '760,1150 764,1172', '640,1160 634,1176'].map(t => O(t)))
  // hot water runs off in channels, down the flanks of the cone and over the steps into the pools
  const run = (t, w) => bold(() => r('U', STEM(t, w), 5), 1)
  run('660,1000 600,1054 530,1100 440,1136 340,1146', [11, 15, 18, 22, 28]); run('760,1000 826,1056 900,1096 1000,1110 1120,1100', [11, 15, 18, 22, 28]); run('712,1004 700,1090 726,1150 708,1240 712,1340', [13, 16, 21, 28, 32])
  gone(() => { for (const c of 'MMUML') r(c, E(0, 0, 9)) })
  // the eruption: the spray rises and opens, one round burst over the other, leans with the wind and boils over the lip
  const edge = [[650, 984, 30, 24], [640, 922, 26], [628, 862, 34], [610, 790, 30], [596, 718, 46], [564, 634, 48], [548, 542, 62], [516, 446, 54], [528, 340, 76], [566, 238, 58], [626, 158, 76], [716, 108, 66], [808, 134, 82], [892, 196, 66], [936, 296, 84], [944, 404, 58], [904, 494, 72], [868, 594, 48], [840, 676, 54], [812, 766, 34], [798, 838, 38], [782, 918, 27], [772, 984, 30, 24], [734, 996, 28, 24], [690, 998, 30, 24]]
  at('spray', 0, 0, 1, 0, () => solid('M', 7, P(edge.slice(0, 23).map(q => q.slice(0, 2))), ...edge.map(([x, y, q, v]) => E(x, y, q, v || q))))
  inks(5, [[564, 300, 62, 190, 280], [640, 168, 62, 200, 290], [808, 134, 62, -130, -40], [924, 296, 60, -80, 20], [548, 542, 46, 130, 220], [896, 500, 54, -20, 70]].map(([x, y, q, a, b]) => ARC(x, y, q, a, b)))
  // within it the water itself: a jet that widens and bursts, and in its heart the clear hot core; both end in round splashes
  const burst = (c, w, foot, list) => solid(c, w, P(foot), ...list.map(([x, y, q]) => E(x, y, q)))
  at('gush', 0, 0, 1, 0, () => { burst('U', 7, '680,990 668,820 636,660 590,520 590,376 690,262 752,240 852,350 850,505 800,660 782,820 770,990', [[634, 664, 26], [608, 596, 34], [584, 524, 40], [560, 446, 46], [588, 364, 44], [634, 306, 42], [690, 250, 52], [760, 234, 44], [814, 286, 48], [858, 360, 42], [872, 440, 48], [844, 520, 40], [820, 596, 36], [800, 666, 26], [700, 976, 22], [750, 976, 22], [725, 980, 20]])
    burst('K', 6, '706,930 696,800 676,660 656,520 676,436 716,390 764,396 796,450 790,540 768,660 752,800 748,930', [[668, 590, 24], [652, 528, 32], [664, 458, 38], [708, 404, 42], [766, 402, 36], [798, 462, 38], [788, 536, 30], [772, 596, 24], [727, 930, 20]]) })
  inks(5, [[690, 250, 34, 190, 290], [814, 286, 30, 250, 350], [560, 446, 28, 140, 230], [872, 440, 30, -40, 60], [708, 404, 24, 190, 290], [798, 462, 22, -60, 40]].map(([x, y, q, a, b]) => ARC(x, y, q, a, b)))
  inks(4, ['728,900 728,780 726,640', '708,760 700,670 692,600', '746,760 752,670 758,600'].map(t => O(t)))
  at('spatter', 0, 0, 1, 0, () => [[512, 790, 6], [546, 866, 2], [480, 700, 10], [918, 726, -8], [880, 812, -4], [424, 392, 24], [410, 262, 40], [502, 120, 50]].forEach(([x, y, a], i) => at('splash', x, y, i % 3 ? .95 : 1.15, a, () => r('U', B('0,-38! 15,-8 18,12 0,28 -18,12 -15,-8'), 5))))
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
