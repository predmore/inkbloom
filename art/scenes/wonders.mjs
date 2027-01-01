import { ARC, ARCH, B, E, F, L, NG, O, P, PET, Q, RR, T, along, at, bg, bold, cloud, dot, each, ink, land, pair, pairInk, pen, pol, r, scene, short, star, ticks, within } from '../kit.mjs'
// ---- helpers of this file
const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, pick = (cs, i) => cs[i % cs.length]
// The first outline of a shape as points.
const ring = sh => { const out = []; for (const [o, ...v] of sh) { if (o === 'Z' || (o === 'M' && out.length)) break; if (o !== 'C') { out.push(v); continue } const [x, y] = out.at(-1); for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; out.push([0, 1].map(q => u ** 3 * [x, y][q] + 3 * u * u * t * v[q] + 3 * u * t * t * v[2 + q] + t ** 3 * v[4 + q])) } } return out }
// How far it is from (x, y) at angle a to the outline p.
const reach = (p, x, y, a) => { const c = Math.cos(a * RAD), n = Math.sin(a * RAD); let far = 0; p.forEach((q, i) => { const e = p[(i + 1) % p.length], u = e[0] - q[0], v = e[1] - q[1], k = c * v - n * u; if (Math.abs(k) < 1e-9) return; const t = ((q[0] - x) * v - (q[1] - y) * u) / k, s = ((q[0] - x) * n - (q[1] - y) * c) / k; if (t > far && s >= 0 && s <= 1) far = t }); return far }
// Wing cells: one between each two of the angles around the hub, from radius r0 to m before the outline, `gap` apart, round at the outer end.
const fan = (cs, sh, x, y, as, r0, m, gap = 14, w = 5) => { const p = ring(sh); each(as.length - 1, i => {
  const a = as[i], b = as[i + 1], g = q => gap / 2 / q / RAD, i0 = typeof r0 === 'function' ? r0(i / (as.length - 2)) : r0, o = []
  each(7, (k, t) => { const c = mix(a, b, .04 + t * .92), q = reach(p, x, y, c) - m, z = q * (1 - .13 * Math.abs(2 * t - 1) ** 3.2), h = g(z); o.push(pol(x, y, z, Math.min(Math.max(c, Math.min(a, b) + h), Math.max(a, b) - h))) })
  const s = Math.sign(b - a), u = pol(x, y, i0, a + s * g(i0)), v = pol(x, y, i0, b - s * g(i0)); u.corner = v.corner = true
  if (reach(p, x, y, (a + b) / 2) - m > i0 + 26) r(pick(cs, i), B([u, ...o, v]), w) }) }
const nums = t => typeof t === 'string' ? t.split(' ').map(q => q.split(',').map(Number)) : t
// A leaf along its midrib t (from the stalk to the tip), w half as wide at its widest: two halves whose side veins end inside, one: a whole leaf, full: every field between the veins an area; tooth: a sawn edge.
const wide = (u, belly = .8) => Math.sin(Math.PI * u ** belly) ** mix(.75, 1.15, u)
const HALF = (t, w, s, tooth = 0, belly = .8, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, { p, t: v } = along(t, u), h = s * w * wide(u, belly) * (1 + (tooth && i % 2 ? tooth : 0)) + (i === 0 || i === n ? 0 : s); return [p[0] - v[1] * h, p[1] + v[0] * h] })
const LEAF = (t, w, tooth = 0, belly = .8) => { const a = HALF(t, w, 1, tooth, belly), b = HALF(t, w, -1, tooth, belly).reverse(); return tooth ? P([...a, ...b.slice(1, -1)]) : [...O(a), ...O(b).slice(1), ['Z']] }
const PAGE = Q(0, 0, 1500, 1500)
// The page as it lies within at(name, x, y, k, a).
const PAGE_IN = (x, y, k, a) => { const c = Math.cos(a * RAD) / k, n = Math.sin(a * RAD) / k; return P([[0, 0], [1500, 0], [1500, 1500], [0, 1500]].map(([u, v]) => [(u - x) * c + (v - y) * n, (v - y) * c - (u - x) * n])) }
// Whether a line stays clear of the places cs, and the parts of it that do: a place is a circle [x, y, r] or a test of a point.
const hits = (p, cs) => cs.some(c => typeof c === 'function' ? c(p) : Math.hypot(p[0] - c[0], p[1] - c[1]) < c[2])
const clear = (sh, cs = []) => !ring([...sh]).some(p => hits(p, cs))
const trim = (sh, cs, w) => { let now = null; const out = [], p = ring([...sh]); p.slice(1).forEach((b, i) => { const a = p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); each(n, k => { const q = [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]; if (hits(q, cs)) now = null; else { if (!now) out.push(now = []); now.push(q) } }) }); for (const l of out) if (l.length > 4) ink(L(l), w) }
const vleaf = (t, w, c = 'G', c2 = c, n = 6, o = {}) => at('leaf', 0, 0, 1, 0, () => {
  const mid = Array.from({ length: 13 }, (_, i) => along(t, i / 12).p), k = o.w || 5, sh = LEAF(t, w, o.tooth, o.belly)
  if (o.stalk) ink(O([...nums(o.stalk), along(t, 0).p, along(t, .06).p]), 10)
  if (o.one) { r(c, sh, k); short(o.run ? sh : PAGE, () => trim(O(mid.slice(0, -2)), o.clear || [], k), o.run ? -1 : 24) } else for (const s of [1, -1]) { const e = HALF(t, w, s, o.tooth, o.belly); r(s > 0 ? c : c2, [...(o.tooth ? L(e) : O(e)), ...O([...mid].reverse()).slice(1), ['Z']], k) }
  const h = (u, s, f) => { const { p, t: v } = along(t, u), q = s * f * w * wide(u, o.belly); return [p[0] - v[1] * q, p[1] + v[0] * q] }, f = o.full ? 1.12 : 1
  const veins = () => each(n, i => { for (const s of [1, -1]) { const u = .1 + .66 * i / n, l = O([along(t, u).p, h(u + .05, s, f * .45), h(u + .13, s, f)]); if (!o.full) trim(l, o.clear || [], 4); else if (clear(l, o.clear)) ink(l, 4) } })
  if (o.full) within(sh, veins); else short(PAGE, () => short(sh, veins, o.gap || 20), 24)
})
// A blade of grass that bends along t.
const blade = (c, t, w, w2) => r(c, T(t, [w, w * .95, w * .72, w * .4, 1], 0, 1, false), w2)
// One part of a jointed leg, and a dark claw.
const seg = (c, a, b, w0, w1, w2, w) => r(c, T([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [w0, w1, w2]), w)
const claw = (t, w = 9) => ink(T(t, [w, w * .7, w * .5, 1.5]), 2, true)
const feeler = (t, w = 7, end = 2) => ink(T(t, [w, w * .8, w * .6, end]), 2, true)
// A flower head: n petals with a crease, seen from the side by `flat` (1 = from above), turned by rot.
const petal = (q, a, w) => { const f = (u, v) => { const [x, y] = [u * q, v * w]; const c = Math.cos(a * RAD), n = Math.sin(a * RAD); return [x * c - y * n, x * n + y * c] }; return { sh: B([f(.12, -.25), f(.5, -.8), f(.82, -.92), f(.98, -.4), f(.95, 0), f(.98, .4), f(.82, .92), f(.5, .8), f(.12, .25)]), crease: O([f(.38, .05), f(.6, .12), f(.76, .06)]) } }
const bloom = (x, y, q, n, c, c2, h, o = {}) => at('bloom', x, y, [1, o.flat || 1], o.rot || 0, () => {
  const w = q * Math.sin(Math.PI / n) * (o.wide || 1.05), order = [...Array(n).keys()].sort((a, b) => a % 2 - b % 2)
  for (const i of order) { const p = petal(q * (i % 2 ? .97 : 1), i * 360 / n + (o.turn || 0), w); r(i % 2 ? c2 : c, p.sh, 5); ink(p.crease, 4) }
  r(h, E(0, -q * .04, q * .3, q * .3)); if (o.heart) r(o.heart, E(0, -q * .08, q * .16)); else if (o.heart !== 0) each(9, i => dot(...pol(0, -q * .04, q * (i ? .17 : 0), i * 45), 3.4))
})
// A drop of water on a surface.
const drop = (x, y, q, c = 'K', k = 1) => at('drop', x, y, [q, q * k], 0, () => { r(c, E(0, 0, 1), 5); ink(ARC(0, 0, .66, 190, 255), 5); ink(ARC(0, 0, .7, 30, 62), 4) })
// The outline p with round bites [x, y, r] taken out of it.
const inside = (p, [x, y]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !s : s }, false)
const bitten = (sh, ...cs) => { let p = ring(sh); p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6) || 1; return Array.from({ length: n }, (_, k) => [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]) })
  for (const [x, y, q] of cs) { const hit = p.map(([a, b]) => Math.hypot(a - x, b - y) < q); let f = hit.findIndex((h, i) => h && !hit[(i + p.length - 1) % p.length]); if (f < 0) continue
    const a = [...p.slice(f), ...p.slice(0, f)], n = a.findIndex(([u, v]) => Math.hypot(u - x, v - y) >= q), g = ([u, v]) => Math.atan2(v - y, u - x) / RAD, a0 = g(a.at(-1)), a1 = g(a[n]); let d = (a1 - a0 + 720) % 360; if (!inside(p, pol(x, y, q, a0 + d / 2))) d -= 360
    p = [...a.slice(n), ...Array.from({ length: 13 }, (_, i) => pol(x, y, q, a0 + d * i / 12))] }
  return P(p) }
// An eye with a glint, looking to (dx, dy).
const gaze = (x, y, q, dx = 0, dy = 0, c = 'S') => { r(c, E(x, y, q, q * 1.08), 5); const u = x + dx * q * .3, v = y + dy * q * .3; ink(bitten(E(u, v, q * .52, q * .6), [u + q * .32, v - q * .36, q * .25]), 2, true) }
// A gallery in the ground: a tube along t whose half widths w change softly.
const gallery = (t, w, n = 90) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const u = i / n, { p, t: v } = along(t, u), f = Math.min(w.length - 1.0001, u * (w.length - 1)), k = Math.floor(f), s = f - k, h = mix(w[k], w[k + 1], s * s * (3 - 2 * s)); a.push([p[0] - v[1] * h, p[1] + v[0] * h]); b.unshift([p[0] + v[1] * h, p[1] - v[0] * h]) } const e = along(t, 1), q = w.at(-1); return P([...a, ...(q > 60 ? steps(80, -80, 8).map(g => [e.p[0] + e.t[0] * q * .62 * Math.cos(g * RAD) - e.t[1] * q * Math.sin(g * RAD), e.p[1] + e.t[1] * q * .62 * Math.cos(g * RAD) + e.t[0] * q * Math.sin(g * RAD)]) : []), ...b]) }
// The row of moons along a wing's margin: between the same angles as fan(), m from the edge and h high.
const moons = (cs, sh, x, y, as, m, h, gap = 16, w = 4) => { const p = ring(sh); each(as.length - 1, i => { const a = as[i], b = as[i + 1], up = [], lo = []; each(5, (k, t) => { const c = mix(a, b, .5 + (t - .5) * .98), q = reach(p, x, y, c) - m, g = gap / 2 / q / RAD, s = Math.sign(b - a), e = Math.min(Math.max(c * s, a * s + g), b * s - g) * s; up.push(pol(x, y, q, e)); if (k && k < 4) lo.unshift(pol(x, y, q - h * (k === 2 ? 1 : .86), e)) }); up[0].corner = up[4].corner = true; r(pick(cs, i), B([...up, ...lo]), w) }) }
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n))
// A soft foot with round toes in the directions ds.
const paw = ([x, y], ds, l = 110, back = 40) => B([...ds.flatMap((d, i) => [pol(x, y, l * .5, d - 11), pol(x, y, l * .94, d - 8), pol(x, y, l * 1.08, d), pol(x, y, l * .94, d + 8), pol(x, y, l * .5, d + 11), ...(i < ds.length - 1 ? [pol(x, y, l * .38, (d + ds[i + 1]) / 2)] : [])]), pol(x, y, back, ds.at(-1) + 90), pol(x, y, back, ds[0] - 90)])
// Several shapes melted into one area with one outline of width w: a body with its limbs, a hand with its fingers.
const turn = q => q.reduce((a, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return a + x * v - u * y }, 0) < 0 ? [...q].reverse() : q
const one = (c, shs, w = 6) => { const sh = shs.flatMap(s => P(turn(ring(s)))); ink(sh, 2 * w); r(c, sh, 0); return sh }
// A jointed leg: points from the hip to the toe, for every part its half widths [start, belly, end]; joints and claws.
const LIMB = (t, W) => { const p = nums(t), m = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)]; return W.map((w, i) => { const b = w[3] || 0, x = (p[i][1] - p[i + 1][1]) * b, y = (p[i + 1][0] - p[i][0]) * b, q = u => { const [a, c] = m(p[i], p[i + 1], u); return [a + x, c + y] }; return T([p[i], q(.35), q(.7), p[i + 1]], [w[0], w[1], mix(w[1], w[2], .55), w[2]]) }) }
const limb = (c, t, W, o = {}) => { const p = nums(t), n = p.length - 1, m = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)], dir = i => { const x = p[i + 1][0] - p[i][0], y = p[i + 1][1] - p[i][1], l = Math.hypot(x, y); return [x / l, y / l, l] }
  if (o.claw !== 0) { const [u, v] = dir(n - 1), e = p[n], k = o.claw || W[n - 1][2] * 2.2; for (const s of [1, -1]) ink(T([[e[0] - u * 4, e[1] - v * 4], [e[0] + u * k * .8 - v * s * k * .5, e[1] + v * k * .8 + u * s * k * .5], [e[0] + u * k * 1.35 - v * s * k * .2, e[1] + v * k * 1.35 + u * s * k * .2]], [k * .26, k * .18, 1]), 2, true) }
  if (c) one(c, LIMB(t, W), o.w || 6)
  const bar = (i, u) => { const [x, y] = dir(i), q = m(p[i], p[i + 1], u), w = W[i], h = u < .35 ? mix(w[0], w[1], u / .35) : mix(w[1], w[2], (u - .35) / .65); const k = h + 9, line = () => ink(O([[q[0] - y * k, q[1] + x * k], [q[0] + x * h * .3, q[1] + y * h * .3], [q[0] + y * k, q[1] - x * k]]), 4); c ? within(LIMB(t, W).flat(), line) : line() }
  if (o.bar !== 0) for (let i = 0; i < n - 1; i++) bar(i, .9); for (const [i, u] of o.bars || []) bar(i, u) }
// A thin insect leg in black: a stout thigh, a slim shin, a foot that lies on the ground; w is the thickest half width.
const shank = (t, w = 7) => { const p = nums(t), n = p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], m = u => [mix(a[0], b[0], u), mix(a[1], b[1], u)]; ink(T([a, m(.4), b], i === 0 ? [w * .6, w, w * .62] : i < n - 1 ? [w * .62, w * .5, w * .44] : [w * .46, w * .4, 1.6]), 2, true) } }
// Cross veins between two long veins, at the shares us of their length.
const rungs = (a, b, us, w = 4) => us.forEach(u => ink(L([along(a, u).p, along(b, u + .03).p]), w))
// Bark along a branch: long broken lines that follow it, and knots at the shares ks.
const bark = (t, w, n, ks = []) => { each(n, i => { const u = (i + .4) / n * .97, f = [-.55, .1, .6, -.15, .4, -.35][i % 6], l = .7 / n + .02; ink(O([0, .35, .7, 1].map((k, j) => { const { p, t: v } = along(t, Math.min(1, u + k * l)), h = w * (f + (j % 2 ? .1 : 0)); return [p[0] - v[1] * h, p[1] + v[0] * h] })), 4) }); for (const u of ks) { const { p, t: v } = along(t, u), a = Math.atan2(v[1], v[0]) / RAD; ink(E(...p, w * .55, w * .3, a), 4); ink(E(...p, w * .24, w * .1, a), 4) } }
// Side veins of a body part cut to its outline.
const cutInk = (sh, ts, w = 4) => within(sh, () => ts.forEach(t => ink(O(t), w)))
// A soft furry edge: round tufts of about `step` along the points, l high.
const fluff = (t, step = 60, l = 16, closed = true) => { const p0 = nums(t), p = ring(closed ? B(p0) : O(p0)); if (closed) p.push(p[0]); const len = [0]; for (let k = 1; k < p.length; k++) len.push(len[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]))
  const all = len.at(-1), n = Math.round(all / step), g = closed && p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) < 0 ? -1 : 1, q = u => { let k = 1; while (k < len.length - 1 && len[k] < u) k++; const e = (u - len[k - 1]) / (len[k] - len[k - 1] || 1); return [mix(p[k - 1][0], p[k][0], e), mix(p[k - 1][1], p[k][1], e)] }
  const out = [['M', ...q(0)]]; each(n, i => { const a = q(all * i / n), b = q(all * (i + 1) / n), x = b[0] - a[0], y = b[1] - a[1], h = l * [1, .75, 1.15, .85][i % 4] * 1.35 / Math.hypot(x, y) * g; out.push(['C', a[0] + y * h + x * .12, a[1] - x * h + y * .12, b[0] + y * h + x * .1, b[1] - x * h + y * .1, ...b]) }); return closed ? [...out, ['Z']] : out }
// A shape moved to (x, y), turned by a and scaled by k (to melt it with others in one()).
const TR = (sh, x, y, a = 0, k = 1) => { const c = Math.cos(a * RAD) * k, n = Math.sin(a * RAD) * k; return sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(x + v[i] * c - v[i + 1] * n, y + v[i] * n + v[i + 1] * c); return q }) }
// The outline of a shape drawn in towards its middle by k, and n even points on it: for borders that run along the edge.
const inset = (sh, k) => { const p = ring(sh), m = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return P(p.map(q => [mix(m[0], q[0], k), mix(m[1], q[1], k)])) }
const beads = (sh, k, n, q, from = 0, to = 1) => { const p = ring(inset(sh, k)); p.push(p[0]); const len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); each(n, (i, t) => { const u = len.at(-1) * mix(from, to, t); let j = 1; while (j < len.length - 1 && len[j] < u) j++; const e = (u - len[j - 1]) / (len[j] - len[j - 1] || 1); ink(E(mix(p[j - 1][0], p[j][0], e), mix(p[j - 1][1], p[j][1], e), q), 4) }) }
// Limbs and body grown together like clay: groups of tubes [points, half widths] and closed shapes, soft within a group by its k and
// between the groups by K, so that a shoulder, a hip or a finger has a round web instead of a corner. Gives the one outline around all.
const meltWB = (groups, K = 60, st = 6) => {
  const soft = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4 }
  const parts = groups.map(g => ({ k: g.k || 20, s: g.s.map(q => { if (typeof q[0] !== 'string' && !Array.isArray(q[0][0])) { const p = ring(q); return { p, box: [Math.min(...p.map(a => a[0])), Math.min(...p.map(a => a[1])), Math.max(...p.map(a => a[0])), Math.max(...p.map(a => a[1]))] } }
    const n = Math.max(22, q[0].length), c = Array.from({ length: n + 1 }, (_, i) => { const f = Math.min(q[1].length - 1.0001, i / n * (q[1].length - 1)), j = Math.floor(f); return [...along(q[0], i / n).p, mix(q[1][j], q[1][j + 1], f - j)] }); return { c, box: [Math.min(...c.map(a => a[0] - a[2])), Math.min(...c.map(a => a[1] - a[2])), Math.max(...c.map(a => a[0] + a[2])), Math.max(...c.map(a => a[1] + a[2]))] } }) }))
  const near = ([a, b, c, e], x, y) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - e)), all = parts.flatMap(g => g.s)
  const far = (s, x, y) => { let m = 1e9; if (s.c) { for (let i = 0; i + 1 < s.c.length; i++) { const [a, b, r0] = s.c[i], [u, v, r1] = s.c[i + 1], X = u - a, Y = v - b, t = Math.min(1, Math.max(0, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1))), z = Math.hypot(x - a - t * X, y - b - t * Y) - r0 - t * (r1 - r0); if (z < m) m = z } return m }
    s.p.forEach(([a, b], i) => { const [u, v] = s.p[(i + 1) % s.p.length], X = u - a, Y = v - b, t = Math.min(1, Math.max(0, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1))); m = Math.min(m, Math.hypot(x - a - t * X, y - b - t * Y)) }); return inside(s.p, [x, y]) ? -m : m }
  const f = (x, y) => { let d = 1e9; for (const g of parts) { let e = 1e9; for (const s of g.s) { const q = near(s.box, x, y); if (q < K + g.k) e = soft(e, far(s, x, y), g.k) } if (e < 1e8) d = soft(d, e, K) } return d }
  const x0 = Math.min(...all.map(s => s.box[0])) - 24.3, y0 = Math.min(...all.map(s => s.box[1])) - 24.7, nx = Math.ceil((Math.max(...all.map(s => s.box[2])) + 24 - x0) / st), ny = Math.ceil((Math.max(...all.map(s => s.box[3])) + 24 - y0) / st)
  const v = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => f(x0 + i * st, y0 + j * st))), go = new Map()
  const H = (i, j) => [`h${i},${j}`, x0 + (i + v[j][i] / (v[j][i] - v[j][i + 1])) * st, y0 + j * st], V = (i, j) => [`v${i},${j}`, x0 + i * st, y0 + (j + v[j][i] / (v[j][i] - v[j + 1][i])) * st]
  each(ny, j => each(nx, i => { const a = v[j][i] < 0, b = v[j][i + 1] < 0, c = v[j + 1][i + 1] < 0, e = v[j + 1][i] < 0, n = +a + b * 2 + c * 4 + e * 8, U = () => H(i, j), D = () => H(i, j + 1), W = () => V(i, j), Z = () => V(i + 1, j)
    const add = (p, q) => go.set(p[0], [p, q]); ({ 1: () => add(W(), U()), 2: () => add(U(), Z()), 3: () => add(W(), Z()), 4: () => add(Z(), D()), 5: () => { add(W(), U()); add(Z(), D()) }, 6: () => add(U(), D()), 7: () => add(W(), D()), 8: () => add(D(), W()), 9: () => add(D(), U()), 10: () => { add(U(), Z()); add(D(), W()) }, 11: () => add(D(), Z()), 12: () => add(Z(), W()), 13: () => add(Z(), U()), 14: () => add(U(), W()) })[n]?.() }))
  let best = []; const len = p => Math.abs(p.reduce((s, [x, y], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * y }, 0))
  while (go.size) { const p = []; let [k, e] = go.entries().next().value; while (e) { go.delete(k); p.push([e[0][1], e[0][2]]); k = e[1][0]; e = go.get(k) } if (len(p) > len(best)) best = p }
  const out = []; for (const q of best) if (!out.length || Math.hypot(q[0] - out.at(-1)[0], q[1] - out.at(-1)[1]) > st * 1.5) out.push(q); if (Math.hypot(out[0][0] - out.at(-1)[0], out[0][1] - out.at(-1)[1]) < st) out.pop()
  const s3 = out.map((q, i) => { const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4] }); return B(s3) }
// A closed shape drawn as one body with a heavy line.
const bodyWB = (c, sh, w = 14) => { ink(sh, w); r(c, sh, 0); return sh }
// The height of the curve t at x, and cross veins between two curves at the places xs, leaning by `lean`.
const atXwA = (t, x) => { let a = 0, b = 1; const up = along(t, 1).p[0] > along(t, 0).p[0]; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if ((along(t, m).p[0] < x) === up) a = m; else b = m } return along(t, (a + b) / 2).p[1] }
const crosswA = (a, b, xs, lean = 0, w = 4) => xs.forEach(x => ink(L([[x, atXwA(a, x)], [x + lean, atXwA(b, x + lean)]]), w))
export default [
scene('ladybird', 'Ladybug on a Leaf', () => {
  bg('K'); pen(4, () => { vleaf('60,225 200,190 400,90 540,-70', 100, 'M', 'G', 6, { w: 4, stalk: '-40,290' }); vleaf('1430,1440 1365,1300 1365,1120 1440,840', 112, 'M', 'G', 6, { w: 4, stalk: '1540,1560' }) })
  bold(() => vleaf('-120,1640 260,1200 760,740 1430,90', 640, 'G', 'Y', 8, { full: true, belly: 1.05 }), 4)
  drop(226, 1130, 62); drop(560, 1330, 50); drop(1270, 268, 46); drop(330, 1290, 38)
  at('bug', 730, 770, 1.12, 42, () => { bold(() => {
    for (const f of [1, -1]) at('legs', 0, 0, [f, 1], 0, () => { const W = [[28, 36, 17], [18, 15, 10], [9, 8, 5]]
      limb('B', '170,-130 284,-214 290,-336 262,-402', W); limb('B', f > 0 ? '200,0 344,-20 400,72 424,128' : '200,0 350,-64 440,-20 500,-2', W); limb('B', f > 0 ? '160,150 276,236 276,346 306,404' : '160,150 300,236 338,344 388,392', W) })
    r('B', B('-100,-300! -98,-356 -58,-398 0,-408 58,-398 98,-356 100,-300! 0,-270'))
    const wing = B('0,-200! 90,-216 180,-184 244,-96 266,30 234,170 160,264 76,306 0,316!'); r('R', wing); r('R', F(wing))
  }, 6)
    ink(L('0,-140 0,314'), 8); r('E', E(0, -74, 48, 46))
    for (const f of [1, -1]) at('side', 0, 0, [f, 1], 0, () => { feeler('44,-394 70,-440 118,-452', 6, 13); r('S', E(74, -352, 24, 29, -20), 5); r('E', E(146, -84, 50, 58, 24)); r('E', E(166, 84, 48, 56, 8)); r('E', E(76, 204, 46, 48, -20)); ink(O('206,-116 238,-40 242,50'), 5) })
    ink(O('-34,-374 0,-362 34,-374'), 5)
    const neck = B('-190,-172! -206,-232 -180,-292 -118,-326! -62,-306 0,-300 62,-306 118,-326! 180,-292 206,-232 190,-172! 104,-146 0,-136 -104,-146'); bold(() => r('E', neck), 4)
    within(neck, () => pair('S', B('88,-360! 92,-290 118,-246 160,-222 240,-214! 240,-360!'), 5)) })
}),
scene('dragonfly', 'Dragonfly over the Pond', () => {
  bg('U'); pen(4, () => { for (const [x, y, q] of [[150, 800, 250], [780, 1330, 230], [900, 130, 190]]) for (const k of [1, .6]) ink(E(x, y, q * k, q * k * .92), 4) })
  const pad = (x, y, q, a, c, from = .1, cs = []) => at('pad', 0, 0, 1, 0, () => {
    const e = Array.from({ length: 15 }, (_, i) => pol(0, 0, 1 + .025 * Math.sin(i * 2.1), 9 + i * 342 / 14)), z = [.08, 0], go = l => TR(O(l), x, y, a, q); z.corner = true
    const sh = TR(B([z, [.55, .05], [.9, .06], ...e, [.9, -.06], [.55, -.05]]), x, y, a, q); r(c, sh, 6)
    each(9, i => { const g = 36 + i * 36, ls = from > .6 ? [go([pol(0, 0, from, g), pol(0, 0, .95, g)])] : [go([pol(0, 0, from, g), pol(0, 0, .4, g + 4), pol(0, 0, .62, g)]), go([pol(0, 0, .62, g), pol(0, 0, .76, g - 7), pol(0, 0, .95, g - 9)]), go([pol(0, 0, .62, g), pol(0, 0, .76, g + 6), pol(0, 0, .95, g + 8)])]
      if (ls.every(l => clear(l, cs))) short(PAGE, () => short(sh, () => ls.forEach(l => ink(l, 4)), 24), 24) }) })
  pad(70, 90, 210, 100, 'G'); pad(1410, 140, 250, 130, 'M'); pad(1450, 940, 180, 110, 'G'); pad(1110, 1290, 370, -160, 'M', .7, [[1240, 960, 90], [1115, 960, 80]]); pad(230, 1270, 330, -60, 'G', .1, [[170, 1330, 80], [200, 1440, 50], [430, 1190, 50], [400, 1250, 40]]); pad(640, 1500, 150, 250, 'M')
  at('lily', 1114, 1246, .92, 8, () => { for (const [n, q, w, t, c] of [[8, 245, 118, 0, 'P'], [8, 185, 98, 22, 'S'], [6, 118, 74, 4, 'P']]) each(n, i => { const a = t + i * 360 / n; r(c, PET(0, 0, a, 24, q, w, .55), 5); if (q > 130) ink(L([pol(0, 0, q * .66, a), pol(0, 0, q * .84, a)]), 4) }); r('Y', E(0, 0, 44)); each(8, i => ink(L([pol(0, 0, 18, i * 45), pol(0, 0, 32, i * 45)]), 4)) })
  at('budstalk', 0, 0, 1, 0, () => r('M', T('176,1370 206,1430 214,1530', [16, 17, 18], 0, 1, false), 6)); at('bud', 170, 1330, .9, -28, () => { r('S', PET(0, 40, -90, 0, 190, 84, .4), 5); r('P', PET(-8, 50, -106, 0, 176, 78, .4), 5); r('P', PET(8, 50, -74, 0, 176, 78, .4), 5) })
  at('fly', 728, 544, 1.06, 24, () => {
    for (const f of [1, -1]) at('wings', 0, 0, [f, 1], 0, () => {
      const hind = B('34,0! 150,-22 330,-6 500,34 610,88 640,140 600,186 470,200 300,196 150,164 60,96!'), fore = B('34,-92! 170,-166 360,-226 540,-254 640,-240 666,-198 622,-150 480,-108 300,-70 130,-46 40,-50!')
      bold(() => r('K', hind), 4); within(hind, () => { const a = '34,18 180,16 340,34 500,76 690,170', b = '40,40 170,84 340,118 500,138 690,190', e = '60,100 170,190 320,240 480,250 640,240'; r('M', B('20,-40! 330,-60 700,40! 690,170! 500,76 340,34 180,16 34,18!'), 4); ink(O(b), 4); rungs(a, b, [.26, .42, .58, .74]); rungs(b, e, [.2, .36, .52, .68, .82]); for (const [x, u] of [[250, .4], [430, .68], [560, .84]]) ink(L([[x, -60], along(a, u).p]), 4) })
      bold(() => r('K', fore), 4); within(fore, () => { const a = '34,-80 170,-130 360,-182 540,-206 690,-200', e = '40,-40 150,-20 320,-40 480,-70 650,-120', b = '34,-62 200,-98 380,-140 540,-164 690,-172'; r('M', B('20,-110! 170,-210 360,-280 700,-290! 690,-200! 540,-206 360,-182 170,-130 34,-80!'), 4); ink(O(b), 4); rungs(a, b, [.3, .46, .62, .78]); rungs(b, e, [.2, .38, .54, .7, .84]); for (const [x, u] of [[300, .43], [470, .67], [590, .85]]) ink(L([[x, -300], along(a, u).p]), 4) }) })
    bold(() => { for (const f of [1, -1]) ink(T([[6 * f, 690], [17 * f, 722], [10 * f, 758]], [8, 9, 3]), 2, true); r('E', B('-24,630! -21,696 0,706 21,696 24,630!')); each(8, i => { const y = 580 - i * 64, w = [22, 27, 27, 26, 25, 25, 28, 34][i], v = [18, 22, 27, 27, 26, 25, 25, 28][i]; r(i % 2 ? 'G' : 'Y', B(`${-w},${y}! ${-v},${y + 66}! 0,${y + 80} ${v},${y + 66}! ${w},${y}! 0,${y + 12}`)) }) }, 5)
    const th = B('-40,-128 0,-140 40,-128 70,-62 74,20 52,110 26,154 -26,154 -52,110 -74,20 -70,-62'); bold(() => r('G', th), 5); within(th, () => { pair('Y', B('16,-20! 40,-40 80,-60! 80,0! 44,20 16,44!'), 5); ink(O('-80,-86 0,-60 80,-86'), 5); ink(O('-80,72 0,98 80,72'), 5) })
    bold(() => { r('G', B('-54,-150 0,-126 54,-150 40,-206 0,-210 -40,-206')); pair('O', B('0,-236! 34,-262 80,-242 100,-196 82,-152 44,-140 0,-176!')) }, 5); r('Y', B('0,-182! 22,-160 0,-136 -22,-160'), 5); pairInk(O('44,-240 70,-222 78,-192'), 4); feeler('-12,-240 -20,-270 -38,-290', 4); feeler('12,-240 20,-270 38,-290', 4) })
}),
scene('lunamoth', 'Luna Moth', () => {
  bg('U'); pen(4, () => { r('Y', E(750, 640, 590)); for (const [x, y, a, b] of [[752, 960, 66, 50], [712, 1120, 44, 34], [826, 1090, 32, 26]]) r('S', E(x, y, a, b)) })
  star(110, 660, 38, 'Y'); star(1400, 720, 44, 'Y'); star(1444, 420, 36, 'Y'); 
  ink(O('330,1560 240,1400 130,1260 90,1040'), 12); bold(() => { vleaf('252,1424 350,1370 440,1380 540,1450', 62, 'M', 'M', 5, { one: true, clear: [[480, 1350, 62], [500, 1440, 40]] }); vleaf('200,1340 90,1350 10,1420 -40,1520', 58, 'G', 'G', 5, { one: true }); vleaf('150,1282 240,1220 310,1110 330,960', 58, 'G', 'G', 5, { one: true }); vleaf('90,1050 40,960 50,860 110,770', 56, 'M', 'M', 5, { one: true }) }, 2)
  ink(O('1560,1040 1420,1130 1330,1260 1290,1420'), 12); bold(() => { vleaf('1300,1385 1240,1410 1180,1400 1112,1345', 52, 'G', 'G', 5, { one: true }); vleaf('1330,1270 1400,1330 1430,1420 1410,1530', 62, 'M', 'M', 5, { one: true }); vleaf('1390,1170 1310,1140 1220,1060 1170,930', 58, 'M', 'M', 5, { one: true }); vleaf('1470,1090 1440,1000 1450,920 1500,840', 56, 'G', 'G', 5, { one: true }) }, 2)
  at('moth', 750, 480, 1.14, 0, () => {
    const hind = B('16,0! 160,10 320,40 392,130 380,230 316,320 256,384 206,424! 190,486 202,556 236,628 254,700 244,768 206,800 178,776 190,720 180,656 154,588 136,516 128,440! 100,400 50,360 14,280!'), fore = B('20,-120! 80,-208 200,-296 350,-346 480,-350 574,-326! 540,-262 526,-180 516,-90 486,-6 420,66 310,96 160,102 20,80!')
    for (const f of [1, -1]) at('wing', 0, 0, [f, 1], 0, () => {
      bold(() => r('G', hind), 5); within(hind, () => { for (const t of ['30,110 200,190 420,240', '20,160 130,280 206,424', '14,220 70,330 122,444']) ink(O(t), 4); r('M', B('300,20! 352,120 326,216 280,290 206,424! 330,430! 440,330! 440,40!'), 5); ink(O('160,420 166,500 198,600 216,690'), 4); r('P', B('90,700! 170,690 226,650 300,560! 400,860! 90,860!'), 5) })
      r('P', E(196, 178, 46, 38, 30), 5); r('Y', E(200, 180, 22, 18, 30), 4)
      bold(() => r('G', fore), 5); within(fore, () => { for (const t of ['30,-100 140,-150 262,-176', '262,-176 380,-250 600,-310', '262,-176 400,-196 570,-220', '262,-176 390,-130 540,-120', '30,-60 240,-60 520,-20', '30,-10 220,16 500,60']) ink(O(t), 4); const q = [[610, -330], [500, -306], [470, -250], [476, -200], [436, -150], [444, -100], [410, -50], [418, 0], [392, 40], [396, 110]]; q[0].corner = q.at(-1).corner = true; r('P', B([...q, ...[[640, 130], [640, -300]].map(p => { p.corner = true; return p })]), 5); r('L', B('10,-150! 60,-250 190,-340 350,-400 600,-400! 566,-318! 480,-306 354,-300 214,-252 96,-172 20,-70!'), 5); for (const t of ['470,-250 600,-270', '436,-150 560,-170', '410,-50 520,-70']) ink(L(t), 4) })
      r('P', E(262, -176, 56, 42, -24), 5); r('Y', E(266, -176, 27, 20, -24), 4)
      const an = '24,-224 116,-300 240,-326', q = LEAF(an, 62, 0, .7); bold(() => r('O', q, 4), 2); ink(O(an), 6); short(q, () => each(9, i => { const { p, t: v } = along(an, .1 + i * .086); for (const s of [1, -1]) ink(O([p, [p[0] + v[0] * 20 - v[1] * 34 * s, p[1] + v[1] * 20 + v[0] * 34 * s], [p[0] + v[0] * 50 - v[1] * 90 * s, p[1] + v[1] * 50 + v[0] * 90 * s]]), 4) }), 12) })
    const tail = B('0,-20! 52,0 58,90 44,190 0,280 -44,190 -58,90 -52,0'); bold(() => r('S', tail), 5); within(tail, () => each(4, i => ink(O([[-80, 94 + i * 40], [0, 112 + i * 40], [80, 94 + i * 40]]), 5)))
    bold(() => { r('S', fluff('0,-172 58,-158 92,-100 90,-20 62,36 0,56 -62,36 -90,-20 -92,-100 -58,-158', 46, 13)) }, 5); for (const t of ['-56,-104 0,-90 56,-104', '-66,-52 0,-36 66,-52', '-48,4 0,16 48,4']) ticks(t, 5, 28, 90)
    bold(() => { r('O', fluff('0,-242 38,-230 52,-196 36,-164 0,-154 -36,-164 -52,-196 -38,-230', 34, 9)); pair('E', E(48, -198, 22, 27, 14)) }, 5); pairInk(ARC(48, -200, 12, 190, 280), 4); ink(O('-14,-176 0,-168 14,-176'), 5); pairInk(O('14,-226 20,-212 16,-198'), 4)
  })
}),
scene('caterpillar', 'Caterpillar Lunch', () => {
  bg('K'); at('twig', 0, 0, 1, 0, () => bold(() => r('B', T('-30,86 200,126 420,86 640,-36', [20, 19, 18, 16], 0, 1, false)), 2)); pen(4, () => { vleaf('110,122 60,260 80,400 170,540', 110, 'M', 'M', 6, { w: 5, one: true }); vleaf('330,116 380,230 470,310 600,340', 96, 'M', 'M', 6, { w: 5, one: true }); vleaf('520,46 640,110 760,120 880,70', 74, 'M', 'M', 5, { w: 5, one: true }) })
  // a second twig behind the caterpillar, with larger leaves
  at('bough', 0, 0, 1, 0, () => { pen(5, () => { bold(() => r('B', T('-30,724 140,700 320,646 520,556', [17, 17, 15, 8], 0, 1, false)), 1); vleaf('330,636 340,560 420,480 560,440', 62, 'M', 'M', 5, { w: 5, one: true }); vleaf('506,560 590,556 690,600 760,690', 64, 'M', 'M', 5, { w: 5, one: true }); vleaf('196,690 270,750 370,780 490,760', 60, 'M', 'M', 5, { w: 5, one: true }) }) })
  const t = '1540,20 1490,360 1390,680 1230,1040', cut = bitten(LEAF(t, 300, 0, .9), [1150, 596, 96], [1164, 440, 80], [1190, 310, 62], [1118, 740, 82])
  r('G', cut, 4); within(cut, () => vleaf(t, 300, 'G', 'Y', 8, { full: true, belly: .9 })); ink(cut, 13)
  bold(() => vleaf('1010,1384 1110,1414 1230,1414 1380,1368', 56, 'M', 'M', 5, { one: true }), 2); at('leafstalk', 0, 0, 1, 0, () => bold(() => r('G', T('930,1310 956,1352 1016,1386', [17, 16, 14])), 2))
  bold(() => r('B', T('-40,1310 300,1290 700,1300 1100,1280 1560,1180', [58, 54, 52, 48, 40], 0, 1, false)), 4)
  each(9, i => ink(O([[40 + i * 170, 1296 - i * i * 1.2], [90 + i * 170, 1282 - i * i * 1.2], [150 + i * 170, 1298 - i * i * 1.4]]), 4)); at('knot', 1040, 1290, 1, -5, () => { r('B', E(0, 0, 46, 26), 5); ink(E(-2, 1, 28, 14), 4); ink(E(-4, 2, 11, 5), 4) })
  const way = '110,1130 290,1085 500,1040 700,1040 870,970 950,830 985,590', N = 9, W = u => 158 * (.5 + .5 * Math.min(1, u * 3.2) ** .7) * (1 - .22 * Math.max(0, u - .55) / .45), pt = (u, f) => { const { p, t: v } = along(way, u), h = W(u) * f * (.9 + .1 * Math.abs(Math.sin(Math.PI * N * u)) ** .5); return [p[0] - v[1] * h, p[1] + v[0] * h] }
  const us = steps(0, 1, 144), cap = [...Array(7).keys()].map(i => { const { p, t: v } = along(way, 0), a = (i + 1) / 8 * Math.PI, h = W(0) * .9; return [p[0] + v[1] * Math.cos(a) * h - v[0] * Math.sin(a) * h, p[1] - v[0] * Math.cos(a) * h - v[1] * Math.sin(a) * h] })
  const body = P([...us.map(u => pt(u, 1)), ...us.map(u => pt(1 - u, -1)), ...cap])
  bold(() => { each(4, i => { const x = 311 + i * 137, y = pt((i + 1.5) / 9, .8)[1], q = Object.assign; one('O', [B([[x - 36, y - 30], [x - 34, y + 30], [x - 32, 1222], [x - 50, 1242], [x - 46, 1262], [x, 1268], [x + 46, 1262], [x + 50, 1242], [x + 32, 1222], [x + 34, y + 30], [x + 36, y - 30]])], 5); ink(O([[x - 20, 1236], [x, 1241], [x + 20, 1236]]), 4) })
    one('O', [B('112,1140! 104,1222 82,1244 90,1266 140,1272 190,1264 196,1242 178,1222 178,1140!')], 5)
    for (const a of ['1040,930 1130,950 1206,900', '1056,840 1150,840 1226,780', '1060,750 1146,730 1204,668']) limb('O', a, [[24, 25, 20], [18, 17, 12]], { claw: 0 }) }, 4)
  each(N, i => { const u = (i + .5) / N, { t: v } = along(way, u); if (i !== 5 && i !== 6) for (const k of i === 7 ? [-1, 0, 1] : i === 4 ? [0, 1, 2] : [-2, -1, 0, 1, 2]) { const [x, y] = pt(u + k * .012, -.97), l = 44 - Math.abs(k) * 7; ink(O([[x, y], [x + v[1] * l * .6 + v[0] * k * 6, y - v[0] * l * .6 + v[1] * k * 6], [x + v[1] * l + v[0] * k * 14 - v[0] * 8, y - v[0] * l + v[1] * k * 14]]), 4) } })
  bold(() => r('G', body), 6)
  within(body, () => { const lo = us.map(u => pt(u, .62)), hi = us.map(u => pt(u, .26 + .05 * Math.sin(u * N * 2 * Math.PI))); r('Y', P([[-20, hi[0][1] - 10], ...hi, ...lo.reverse(), [-20, lo.at(-1)[1] - 6]]), 5); each(N - 1, i => { const u = (i + 1) / N; ink(O([pt(u, 1.05), pt(u + .022, .5), pt(u + .03, 0), pt(u + .022, -.5), pt(u, -1.05)]), 6) }) })
  each(N, i => { const [x, y] = pt((i + (i === 6 ? .84 : .62)) / N, i === 6 ? -.42 : -.36), q = W((i + .5) / N) * (i === 6 ? .21 : .25); if (i < N - 1) { r('O', E(x, y, q), 5); if (i % 2 && q > 34) r('R', E(x, y, q * .5), 4) } })
  at('head', 1000, 560, 1.12, 4, () => { bold(() => { feeler('-60,-110 -90,-170 -146,-186', 8, 16); feeler('40,-120 40,-180 86,-214', 8, 16); r('R', B('0,-134 84,-116 134,-40 128,40 74,108 0,126 -70,112 -126,50 -134,-40 -84,-116')) }, 6); for (const [x, y, q] of [[-30, -22, 46], [76, -24, 42]]) { r('S', E(x, y, q, q * 1.08), 5); const u = x + q * .2, v = y + q * .06; ink([...E(u, v, q * .52, q * .6), ...E(u + q * .17, v - q * .24, -q * .17, q * .17)], 1, true) } r('S', B('-26,46! 32,62 88,42! 78,80 36,100 -8,84'), 5); ink(O('-64,-88 -46,-100 -18,-100 2,-88'), 6); ink(O('52,-88 68,-99 88,-98 102,-86'), 6); r('P', E(-80, 50, 24, 19), 4) })
  r('G', bitten(E(1150, 1010, 34, 26, 20), [1180, 996, 18]), 5); r('G', bitten(E(1090, 1130, 30, 24, -20), [1068, 1112, 16]), 5)
}),
scene('grasshopper', 'Meadow Grasshopper', () => {
  bg('K'); pen(4, () => { r('Y', E(1296, 196, 146))
    // three blades of an earlier version lie hidden behind the body, so that the ids stay
    for (const [t, w, c] of [['-20,1520 0,900 70,420 30,80', 34, 'M'], ['760,800 764,780 768,760 772,740', 12, 'M'], ['800,800 804,780 808,760 812,740', 12, 'M'], ['840,800 844,780 848,760 852,740', 12, 'G'], ['1420,1520 1390,1000 1410,560 1540,330', 34, 'M']]) blade(c, t, w); land('S', '-10,960 300,1030 900,1080 1510,1010') })
  at('hopper', 716, 720, 1.12, 13, () => { const G = 'G', belly = B('-140,-60! 100,-60 340,-30 440,16! 466,46 430,78! 340,106 180,136 0,140 -140,110!'), wing = B('-100,-180! 80,-206 310,-172 420,-104 486,-18! 400,14 260,4 60,-24 -90,-60!'), saddle = B('-316,-206! -220,-240 -110,-218 -64,-172! -64,-90 -96,0 -140,56 -200,78! -270,40 -306,-60!'), ham = B('-30,100! -60,30 -20,-50 80,-110 210,-206 340,-322 400,-368 446,-376 480,-344 474,-290 420,-240 320,-124 220,26 110,120 20,134!')
    const W = [[22, 25, 17], [15, 14, 11], [10, 9, 7]]
    bold(() => blade('G', '-800,330 -300,356 200,352 960,392', 42), 3); ink(O('-800,330 -300,356 200,352 900,388'), 4)
    pen(5, () => { one('M', [T('50,-60 130,-250 212,-436', [42, 37, 23]), T('212,-436 262,-188 312,64 362,314', [20, 17, 14, 11]), T('360,312 400,328 436,336', [11, 10, 5])], 4); ink(O('193,-414 214,-406 234,-416'), 4); limb('M', '-190,110 -330,150 -350,286 -410,308', W, { w: 4 }); limb('M', '30,140 140,196 120,296 60,314', W, { w: 4 }) })
    bold(() => {
      r('Y', belly); within(belly, () => { each(4, i => ink(O(`${196 + i * 66},${-40 + i * 6} ${216 + i * 64},${50 + i * 4} ${186 + i * 66},${150}`), 5)); ink(O('60,70 260,74 420,60 600,50'), 4) })
      r('M', B('-270,0! -160,-60 60,-40 70,90! 20,150 -60,168 -170,160 -240,110!')); ink(O('-120,60 -90,110 -110,160'), 5)
      r('M', wing); within(wing, () => { const a = '-100,-140 100,-160 300,-120 500,0', b = '-100,-104 100,-116 270,-74 440,20'; ink(O(a), 5); ink(O(b), 5); each(6, i => ink(L([[-20 + i * 72, -240], along(a, .22 + i * .115).p]), 4)); rungs(a, b, [.3, .44, .58, .72]) })
      r(G, saddle); within(saddle, () => { ink(O('-330,-120 -200,-150 -50,-130'), 5); ink(O('-210,-150 -226,-60 -200,90'), 5) })
      r(G, B('-316,-190 -372,-222 -428,-206 -462,-150 -480,-60 -486,30 -462,92 -412,112 -356,86 -312,30 -296,-80'))
      one('G', [T('446,-328 500,-150 546,60 590,342', [25, 19, 16, 13]), T('588,342 634,354 684,367', [13, 12, 5])], 6); each(7, i => { const { p, t: v } = along('446,-328 500,-150 546,60 588,316', .3 + i * .09), w = 21 - i * 1; ink(P([[p[0] + v[1] * w - v[0] * 7, p[1] - v[0] * w - v[1] * 7], [p[0] + v[1] * w + v[0] * 7, p[1] - v[0] * w + v[1] * 7], [p[0] + v[1] * (w + 17) + v[0] * 9, p[1] - v[0] * (w + 17) + v[1] * 9]]), 2, true) }); ink(O('571,318 587,326 602,318'), 4)
      r(G, ham)
      limb('M', '-150,120 -262,196 -240,294 -304,314', W); limb('M', '-40,144 -140,222 -100,298 -166,318', W)
    }, 6)
    const panel = B('-6,74! 24,14 80,-42 200,-128 366,-280! 384,-256! 250,-84 140,24 84,72 44,104!'); within(panel, () => each(6, i => { const { p, t: v } = along('10,90 120,-14 230,-110 372,-268', .2 + i * .125); ink(O([[p[0] - v[1] * 70 - v[0] * 16, p[1] + v[0] * 70 - v[1] * 16], [p[0] + v[0] * 14, p[1] + v[1] * 14], [p[0] + v[1] * 70 - v[0] * 16, p[1] - v[0] * 70 - v[1] * 16]]), 5) })); ink(panel, 5)
    within(ham, () => { ink(O('384,-400 394,-320 460,-240'), 5) })
    gaze(-396, -124, 48, -.4, 0, 'S'); ink(O('-376,-60 -366,10 -396,74'), 5); ink(O('-486,16 -440,14 -410,50 -412,108'), 5); ink(O('-460,-150 -452,-70 -462,6'), 4); ink(T('-446,-176 -530,-300 -530,-430 -480,-520', [8, 5.5, 3.5, 1.5]), 2, true); ink(T('-430,-196 -470,-310 -440,-420 -350,-490', [8, 5.5, 3.5, 1.5]), 2, true)
    feeler('-450,100 -470,140 -450,166', 8, 5); feeler('-412,110 -420,146 -396,170', 8, 5) })
  bold(() => { ink(O('300,1560 300,1400 250,1240'), 12); vleaf('300,1460 210,1420 120,1420 20,1470', 50, 'G', 'G', 4, { one: true }); vleaf('302,1500 400,1450 500,1450 590,1500', 50, 'G', 'G', 4, { one: true }); bloom(245, 1190, 212, 13, 'P', 'L', 'Y', { flat: .84, rot: -16 }) }, 3)
  bold(() => { ink(O('780,1560 770,1480 710,1390'), 11); at('side', 705, 1360, 1, -24, () => { each(7, i => { const a = [-160, -20, -140, -40, -120, -60, -90][i]; r(i % 2 ? 'L' : 'P', PET(0, 0, a, 10, 134, 58, .7), 5) }); r('G', B('-52,-8! 0,-22 52,-8! 34,34 0,48 -34,34')) }) }, 3)
  bold(() => { for (const [t, w, c] of [['960,1540 970,1420 920,1296', 30, 'G'], ['1050,1540 1070,1440 1150,1350', 28, 'M'], ['1300,1560 1290,1480 1330,1384', 30, 'G'], ['1420,1560 1424,1500 1480,1420', 26, 'M']]) blade(c, t, w) }, 2)
}),
scene('spiderweb', 'Dewdrop Web', () => {
  bg('U'); const c = [700, 700], A = [4, 38, 68, 91, 134, 170, 203, 236, 268, 301, 333], R = [90, 150, 300, 430, 560], q = (k, i) => pol(...c, R[k] * (1 + .05 * Math.sin(i * 2.4)), A[i % 11] + (i > 10 ? 360 : 0)), sag = (k, i) => { const a = q(k, i), b = q(k, i + 1), m = pol(...c, R[k] * .82, (A[i] + (i === 10 ? 364 : A[i + 1])) / 2); return [a, b, [mix(a[0], m[0], .66), mix(a[1], m[1], .66)], [mix(b[0], m[0], .66), mix(b[1], m[1], .66)]] }
  pen(4, () => each(5, n => each(11, i => { const k = 4 - n, [a, b, u, v] = sag(k, i); r(['K', 'L', 'M', 'K', 'L'][k], [['M', ...c], ['L', ...a], ['C', ...u, ...v, ...b], ['Z']]) })))
  each(5, k => each(11, i => { const [a, b, u, v] = sag(k, i); ink([['M', ...a], ['C', ...u, ...v, ...b]], 4) }))
  within(P('60,1400 30,900 70,330 420,110 900,60 1320,90 1390,600 1370,1100 1200,1430 700,1400'), () => each(11, i => ink(L([c, pol(...c, 1100, A[i])]), 5)))
  const br = ['1212,1412 1370,1100 1390,600 1310,92', '20,1350 500,1420 1000,1400 1560,1490', '90,300 420,110 900,60 1560,120', '-60,1560 60,1200 40,700 90,300 40,-60']
  bold(() => { const o = { one: true }, tw = (t, l, w, c) => { ink(O(t), 11); vleaf(l, w, c, '', 5, o) }
    tw('1370,250 1410,262 1430,300', '1432,300 1470,390 1470,500 1430,600', 58, 'G'); tw('1388,1010 1430,985 1450,940', '1452,936 1450,860 1456,770 1476,690', 33, 'M'); tw('50,1290 110,1270 146,1236', '146,1236 206,1184 226,1110 190,1010', 48, 'G')
    tw('290,150 330,190 340,230', '340,230 410,206 490,216 570,276', 46, 'G'); tw('190,1370 230,1330 280,1310', '280,1310 370,1250 460,1250 550,1300', 54, 'G'); tw('990,80 1002,108 1020,130', '1020,130 1080,200 1170,230 1270,210', 52, 'M') }, 2)
  bold(() => { for (const [i, w, h, n, ks] of [[0, [32, 28, 24, 20], 26, 10, [.5]], [1, [46, 40, 36, 32], 38, 14, [.7]], [2, [46, 42, 38, 30], 40, 14, [.62]], [3, [74, 64, 56, 50, 44], 58, 16, [.36, .72]]]) { const sh = T(br[i], w, 0, 1, false); r('B', sh); short(sh, () => bark(br[i], h, n, ks), 8) } }, 3)
  for (const [k, j] of [[4, 0], [3, 2], [3, 5], [4, 9], [4, 8], [3, 10], [4, 10]]) { const [a, b, u, v] = sag(k, j); each(5, i => { const t = (i + 1) / 6, s = 1 - t, z = n => s ** 3 * a[n] + t ** 3 * b[n] + 3 * s * s * t * u[n] + 3 * s * t * t * v[n]; if (i === 2) { const x = z(0), y = z(1) + 2; r('S', B([[x, y - 18], [x + 15, y + 4], [x + 18, y + 22], [x, y + 40], [x - 18, y + 22], [x - 15, y + 4]]), 5); ink(O([[x - 9, y + 20], [x - 6, y + 28], [x + 1, y + 31]]), 4) } else { ink(E(z(0), z(1), 9 - Math.abs(i - 2) * 1.5), 4) } }) }
  at('spider', 700, 716, 1.12, 0, () => {
    bold(() => { for (const f of [1, -1]) at('legs', 0, 0, [f, 1], 0, () => { const W = [[17, 21, 15], [15, 16, 12], [11, 10, 7]], o = { claw: 9, bars: [[0, .55], [1, .3], [1, .6], [2, .4]] }
        limb('O', '44,56 176,-6 236,-160 196,-320', W, o); limb('O', '50,80 196,66 306,120 356,214', W, o); limb('O', '40,128 100,226 134,340 92,446', W, o); limb('O', '50,104 180,146 246,258 234,374', W, o) })
      r('B', B('0,10 58,36 74,90 46,152 0,172 -46,152 -74,90 -58,36')); r('O', B('0,-210 74,-188 128,-94 114,0 50,58 0,66 -50,58 -114,0 -128,-94 -74,-188')) }, 5)
    r('Y', B('0,-190! 34,-144 72,-134! 46,-92 66,-46! 30,-20 24,34! 0,48 -24,34! -30,-20 -66,-46! -46,-92 -72,-134! -34,-144'), 5); r('S', E(0, -106, 22, 38), 5); r('S', E(0, -18, 18, 28), 5); pair('B', E(90, -64, 18, 30, 10), 5)
    ink(O('-24,86 0,104 24,86'), 5); for (const f of [1, -1]) { dot(f * 14, 140, 6); dot(f * 34, 128, 5); ink(T(`${f * 14},160 ${f * 22},184 ${f * 10},200`, [9, 8, 3]), 2, true) } })
}),
scene('antcity', 'Ant City', () => {
  bg('K'); pen(4, () => { r('Y', E(1056, 116, 92)); cloud(800, 80, .52, 'S') })
  const hill = '-10,300 90,262 200,238 340,232 470,238 570,262 650,280 720,286 830,280 940,286 1080,306 1300,342 1510,354'
  bold(() => { ink(O('1296,370 1290,280 1300,170'), 11); bloom(1302, 130, 100, 7, 'P', 'P', 'Y', { flat: .92, rot: 8, heart: 0 }); vleaf('1300,332 1350,276 1404,256 1462,270', 60, 'M', 'M', 3, { one: true }); vleaf('1290,332 1250,276 1200,256 1140,268', 56, 'M', 'M', 3, { one: true }) }, 2)
  bold(() => { for (const [t, w, c] of [['60,400 66,300 20,200', 26, 'G'], ['104,400 108,340 138,290', 24, 'M']]) blade(c, t, w) }, 1)
  land('G', hill, 1510, 7); land('S', '-10,424 200,414 420,392 600,366 720,352 940,352 1080,370 1300,404 1510,416')
  pen(5, () => { land('B', '-10,800 240,770 560,800 900,790 1240,776 1510,764') })
  const rock = (x, y, a, b, q) => { const s = Array.from({ length: 8 }, (_, i) => [x + a * (1 + .1 * Math.sin(i * 2.3 + x)) * Math.cos(i * .785 + q), y + b * (1 + .1 * Math.cos(i * 1.7 + x)) * Math.sin(i * .785 + q)]); r('E', B(s), 5); ink(O([[x - a * .5, y - b * .2], [x - a * .1, y - b * .5], [x + a * .4, y - b * .4]]), 4) }
  for (const a of [[420, 786, 66, 28, 0], [1200, 782, 72, 28, .1], [54, 860, 34, 44, .2], [1462, 830, 32, 46, .2], [130, 1452, 84, 30, .2], [540, 1462, 54, 22, 0], [960, 1462, 76, 22, .1], [1430, 1440, 52, 36, .3]]) rock(...a)
  for (const [x, y] of [[620, 412], [1040, 400], [250, 790], [590, 780], [1350, 780], [320, 1458], [730, 1460], [1240, 1452]]) { ink(E(x, y, 8), 4); ink(E(x + 28, y + 13, 5), 4) }
  // one hollow: the way in, the nursery on the left, the larder on the right, the queen's hall below
  const hole = B('760,206! 746,262 742,330 744,390 730,446 690,468 600,440 480,424 300,428 150,450 66,526 58,620 100,700 220,726 420,722 600,714 690,726 716,776 690,832 560,846 360,836 200,858 104,944 58,1090 66,1250 140,1370 360,1402 760,1410 1140,1406 1350,1378 1434,1270 1444,1120 1404,960 1290,866 1120,836 980,842 944,798 960,738 1040,718 1240,724 1390,704 1446,610 1436,520 1350,444 1200,424 1040,436 966,466 930,440 918,380 918,330 914,262 900,206! 872,219 830,224 788,219')
  bold(() => r('Y', hole), 5)
  within(hole, () => { for (const [t, w] of [['416,390 432,440 412,474 420,516', 30], ['1090,400 1100,480 1078,510 1086,546', 20], ['1290,840 1304,930 1276,980 1286,1030', 24]]) r('S', T(t, [w, w * .84, w * .5, 2], 0, 1, false), 5); for (const t of ['458,454 468,466 472,488', '1326,936 1342,946 1352,974', '180,430 190,490 176,520', '520,830 514,880 530,910']) ink(O(t), 5) })
  ink(hole, 6)
  // the mound with its crater: a sandy hollow, the dark mouth in it, and the shaft that leads down from the mouth
  bold(() => { r('B', B('548,316! 640,292 694,254 716,196! 830,160 944,196! 968,254 1020,292 1112,318! 1010,306 920,300! 914,262 900,206! 872,219 830,224 788,219 760,206! 746,262 742,300! 650,306'), 5)
    within(P([[560, 100], [1100, 100], [1100, 320], [920, 320], [914, 262], [900, 206], [872, 219], [830, 224], [788, 219], [760, 206], [746, 262], [740, 320], [560, 320]]), () => at('crater', 0, 0, 1, 0, () => { r('S', E(830, 194, 114, 44), 6); r('E', E(830, 206, 70, 18), 6) })) }, 3); ink(L('760,206 746,262'), 6); ink(L('900,206 914,262'), 6)
  for (const [x, y] of [[676, 288], [706, 262], [712, 286], [952, 260], [984, 286], [948, 286]]) dot(x, y, 5)
  // a worker from the side, feet on y = 0; head and hind body turn on their joints (o.hd, o.gs)
  const near = ['-16,-122 -84,-76 -94,-18 -132,-6', '44,-126 58,-64 38,-16 70,-6', '104,-132 172,-108 188,-22 226,-6'], far = ['-36,-120 -150,-80 -176,-30 -208,-10', '14,-122 -22,-78 -16,-30 -46,-10', '84,-128 122,-84 116,-32 146,-10']
  const an = ['202,-236 224,-304', '224,-304 270,-318 318,-290', '178,-244 184,-318', '184,-318 224,-346 272,-336']
  const leg = (t, w) => { const p = nums(t); ink(L([p[0], p[1]]), w + 3); ink(L([p[1], p[2]]), w); ink(L([p[2], p[3]]), w - 1) }
  const LEG = [[17, 18, 13], [12, 11, 8], [8, 7, 5]]
  const hinge = (name, x, y, a, f) => at(name, x, y, 1, a, () => at(name, -x, -y, 1, 0, f))
  const ant = (x, y, k, f, o = {}) => at('ant', x, y, [k * f, k], 0, () => { const c = o.c || 'R'; (o.far || far).forEach(t => leg(t, 6))
    hinge('trunk', 0, -120, o.rot || 0, () => {
      bold(() => { hinge('gaster', -76, -144, o.gs || 0, () => { const g = B('-86,-146! -124,-206 -200,-226 -272,-194 -308,-128! -262,-96 -190,-92 -126,-114'); r(c, g, 5); within(g, () => each(2, i => ink(O(`${-150 - i * 68},-260 ${-168 - i * 68},-160 ${-148 - i * 68},-60`), 5))) }); ink(E(-76, -144, 13, 18), 2, true)
        const th = B('-60,-150! -50,-178 -10,-186 28,-180 58,-204 104,-208 128,-180! 122,-146 84,-128 30,-130 -20,-122 -56,-128'); r(c, th, 5); within(th, () => ink(O('36,-210 26,-170 34,-110'), 5)) }, 2) })
    // the legs on our side are areas of their own, those of the smallest one only lines
    ;(o.near || near).forEach(t => k < .55 ? leg(t, 8) : at('shanks', 0, 0, 1, 0, () => bold(() => limb('E', t, LEG.map(w => w.map(q => q / k)), { w: 5, bar: 0 }), 2)))
    hinge('trunk', 0, -120, o.rot || 0, () => hinge('head', 126, -168, o.hd || 0, () => { if (o.hold) o.hold(); bold(() => r(c, B('118,-180! 126,-222 164,-246 210,-238 242,-202 254,-162 230,-134 182,-130 140,-146'), 5), 2); ink(T('240,-146 274,-146 286,-124 268,-108', [8, 8, 6, 1.5]), 2, true); r('S', E(192, -192, 17, 21, -10), 4); dot(197, -190, 8); (o.an || an).forEach((t, i) => ink(O(t), i % 2 ? 7 : 8)) })) })
  const grub = (x, y, a, k = 1) => at('grub', x, y, k, a, () => { const p = B('-52,8 -46,-20 -14,-34 26,-28 52,-6 50,18 30,20 10,8 -14,12 -34,24'); r('S', p, 5); short(p, () => each(3, i => ink(O([[-26 + i * 24, -40], [-20 + i * 22, -14], [-28 + i * 22, 24]]), 4)), 11) })
  const egg = (x, y, a, k = 1) => { r('S', E(x, y, 40 * k, 27 * k, a), 5); ink(ARC(x - 4, y - 1, 16 * k, 190, 265), 4) }
  // the nursery: a nurse bends down to the young ones
  grub(154, 678, 0, 1); grub(244, 698, 6, 1); grub(178, 624, -8, 1)
  ant(490, 690, .74, -1, { hd: 34, gs: 16, an: ['202,-236 236,-292', '236,-292 262,-298 286,-288', '178,-244 196,-314', '196,-314 240,-330 288,-310'] })
  // the larder: mushrooms, and a worker who stands up to one of them
  const shroom = (x, y, k, a, h = 110) => at('shroom', x, y, k, a, () => { r('S', B(`-24,0! -18,${-h * .5} -20,${-h}! 20,${-h}! 18,${-h * .5} 28,0!`), 5); r('P', B(`-84,${-h + 6}! -74,${-h - 48} -30,${-h - 82} 30,${-h - 82} 74,${-h - 48} 84,${-h + 6}! 0,${-h + 24}`), 5); ink(O(`-40,${-h - 34} -24,${-h - 54} 0,${-h - 60}`), 4) })
  bold(() => { shroom(1376, 700, .68, 5, 146); shroom(1322, 708, .84, -8, 60) }, 2)
  ant(1134, 690, .6, 1, { rot: -30, hd: 0, gs: 28, an: ['202,-236 244,-272', '244,-272 282,-262 306,-230', '178,-244 204,-292', '204,-292 250,-300 290,-274'], near: ['-10,-112 -64,-70 -70,-18 -108,-6', '46,-140 86,-76 66,-18 100,-6', '92,-186 146,-206 200,-176 218,-132'], far: ['-30,-110 -112,-72 -134,-34 -164,-10', '20,-126 14,-80 4,-36 -26,-10', '84,-190 132,-132 124,-44 154,-10'] })
  // the queen
  at('queen', 656, 1368, 1, 0, () => { const W = [[19, 21, 14], [14, 13, 10], [10, 8, 6]]
    pen(5, () => ['30,-180 -12,-112 -28,-40 -80,-8', '116,-180 144,-110 132,-40 176,-8', '176,-200 228,-134 222,-40 266,-8'].forEach(t => limb('E', t, W, { w: 5 })))
    const g = B('-62,-200! -90,-300 -170,-376 -290,-410 -410,-386 -510,-310 -566,-200! -520,-116 -410,-66 -280,-58 -160,-96 -90,-150')
    bold(() => r('P', g), 5)
    const cut = x => `${x},-440 ${x - 34},-320 ${x - 40},-190 ${x - 14},-30`, plate = (c, x) => r(c, [...O(cut(x)), ['L', -640, -30], ['L', -640, -440], ['Z']], 6)
    within(g, () => { plate('R', -150); plate('P', -240); plate('R', -334); plate('P', -424); plate('R', -500)
      each(4, i => r('Y', E(...along(cut(-196), .27 + i * .145).p, 21), 5))
      each(4, i => { const [x, y] = along(cut(-287), .25 + i * .175).p; r('Y', P([[x, y - 28], [x + 24, y], [x, y + 28], [x - 24, y]]), 5) })
      each(4, i => r('Y', E(...along(cut(-379), .29 + i * .152).p, 25), 5));
      each(4, i => { const [x, y] = along(cut(-462), .4 + i * .11).p; ink(O([[x - 16, y - 18], [x + 12, y], [x - 16, y + 18]]), 5) }) })
    ink(g, 6)
    bold(() => { r('S', B('-70,-250! -40,-256 -20,-220 -24,-160 -50,-140 -76,-160 -84,-206'), 5)
      const th = B('-24,-176! -30,-240 10,-300 70,-330 150,-330 214,-300 240,-250! 232,-204 180,-176 100,-164 30,-160'); r('R', th); within(th, () => { r('P', B('40,-360! 66,-280 60,-210 40,-140! 150,-140! 172,-220 160,-300 136,-360!'), 5); r('Y', E(110, -272, 30, 24, -8), 5) }); ink(th, 6) }, 5)
    bold(() => ['10,-184 -76,-140 -120,-50 -176,-8', '84,-176 62,-102 56,-38 6,-8', '196,-198 292,-152 314,-42 364,-8'].forEach(t => limb('E', t, W)), 3)
    // She turns her face to us: a heart with a compound eye on each side, feelers with an elbow, and toothed jaws that close
    // sideways, one over the other.
    bold(() => r('S', B('214,-286! 250,-312 292,-300! 290,-236! 250,-226 218,-226!'), 5), 5)
    at('crowned', 372, -286, 1.06, -7, () => { const jaw = s => B([[16, 64], [60, 52], [100, 88], [102, 134], [62, 174], s > 0 ? [-18, 194] : [6, 182], [14, 168], [18, 150], [38, 150], [42, 132], [60, 128], [56, 100]].map(([x, y], i) => Object.assign([x * s, y], { corner: [0, 1, 5, 6, 7, 8, 9, 10].includes(i) }))), h = B('0,-98! -28,-122 -78,-122 -110,-84 -108,-26 -82,34 -46,76! 46,76! 82,34 108,-26 110,-84 78,-122 28,-122')
      bold(() => { r('S', jaw(-1), 5); r('S', jaw(1), 5); r('P', h) }, 5)
      for (const s of [-1, 1]) { r('E', E(s * 76, -34, 23, 36, s * 14), 5); ink(ARC(s * 76 - 2, -38, 12, 190, 285), 4); ink(L([[s * 26, 4], [s * 68, -152]]), 9); dot(s * 26, 4, 9); ink(T([[s * 68, -152], [s * 104, -176], [s * 146, -162], [s * 172, -112]], [4.5, 4.5, 4, 3]), 2, true); dot(s * 68, -152, 5) }
      ink(O('-46,34 0,52 46,34'), 5); for (const [x, y] of [[0, -74], [-17, -50], [17, -50]]) ink(E(x, y, 9), 4) }) })
  // her eggs, and the maid who feeds her
  bold(() => { egg(186, 1330, -40, .94); egg(256, 1326, 8, .94); egg(222, 1360, 4, .94); egg(290, 1364, -6, .94) }, 2)
  ant(1300, 1362, .5, -1, { hd: -14, gs: 48, an: ['204,-236 204,-290', '204,-290 188,-322 160,-336', '178,-244 162,-296', '162,-296 134,-326 98,-330'], far: ['-30,-120 -120,-84 -146,-38 -172,-26', '14,-122 -20,-84 -14,-34 -42,-10', '84,-128 128,-84 122,-34 150,-10'] })
  // up the shaft
  at('climber', 828, 628, .9, 2, () => { const c = 'R'
    for (const [f, ts] of [[1, ['26,-116 66,-136 78,-170 70,-196', '32,-84 76,-62 96,-96 102,-142', '26,-50 74,-4 82,60 90,102']], [-1, ['26,-116 66,-134 80,-172 72,-198', '32,-84 80,-58 102,-90 110,-134', '26,-50 72,4 82,72 92,112']]]) at('legs', 0, 0, [f, 1], 0, () => ts.forEach(t => bold(() => limb('E', t, LEG, { w: 5, bar: 0 }), 2)))
    bold(() => { const g = B('0,2! 44,20 68,80 56,150 0,204! -56,150 -68,80 -44,20'); r(c, g, 5); within(g, () => each(2, i => ink(O(`-80,${56 + i * 62} 0,${76 + i * 62} 80,${56 + i * 62}`), 5))); ink(E(0, -12, 13, 18), 2, true); r(c, B('0,-150! 34,-140 42,-100 26,-60 22,-34 0,-24! -22,-34 -26,-60 -42,-100 -34,-140'), 5); r(c, B('0,-146! 40,-152 62,-190 52,-236 24,-256 0,-248 -24,-256 -52,-236 -62,-190 -40,-152'), 5) }, 2)
    ink(O('-40,-104 0,-92 40,-104'), 5); for (const f of [1, -1]) { dot(f * 44, -204, 8, 12); ink(T([[f * 14, -250], [f * 26, -274], [f * 4, -288]], [7, 6, 1.5]), 2, true); ink(O([[f * 34, -246], [f * 54, -292]]), 8); ink(O([[f * 54, -292], [f * 42, -330], [f * 54, -360]]), 7) } })
  // home over the hill with a piece of leaf
  at('tilt', 350, 340, 1, -7, () => ant(0, 0, .7, 1, { hd: -8, gs: 10, an: ['196,-238 176,-300', '176,-300 130,-322 84,-304', '172,-242 142,-292', '142,-292 96,-298 62,-272'], hold: () => at('piece', 278, -128, 1, 14, () => { const p = B('0,10! -58,-30 -92,-96 -84,-168! -56,-160! -48,-196! -14,-190! 0,-226! 60,-196 96,-128! 62,-120! 70,-84! 40,-70 26,-30'); bold(() => r('G', p, 5), 2); short(p, () => { ink(O('0,10 -4,-90 10,-230'), 5); for (const t of ['-2,-50 -40,-80 -100,-100', '-3,-100 -40,-136 -80,-190', '-1,-60 30,-90 70,-90', '0,-120 40,-150 90,-150']) ink(O(t), 4) }) }) }))
}),
scene('fireflies', 'Firefly Jar', () => {
  bg('U'); pen(4, () => { r('S', E(1290, 190, 140)); r('Y', E(1290, 190, 108)); r('S', E(1252, 158, 32, 28)); r('S', E(1326, 226, 26, 24)); r('S', E(1236, 238, 22, 20)); land('E', '-10,1010 260,900 520,980 800,900 1100,990 1510,890'); land('M', '-10,1180 300,1130 750,1160 1200,1120 1510,1170') })
  // two loose groups of stars, large and small, some of them only sparks
  for (const [x, y, q, a] of [[150, 130, 66, -84], [286, 214, 38, -100], [250, 82, 28, -80], [390, 330, 34, -90], [860, 96, 58, -96], [968, 172, 34, -82], [742, 158, 30, -90]]) r('S', B(Array.from({ length: 10 }, (_, i) => { const p = pol(x, y, i % 2 ? q * .5 : q, a + i * 36); p.corner = true; return p })), 5)
  for (const [x, y, q] of [[90, 270, 20], [430, 120, 16], [1080, 90, 18], [600, 90, 14]]) { ink(L([[x - q, y], [x + q, y]]), 5); ink(L([[x, y - q * 1.3], [x, y + q * 1.3]]), 5) }
  // from above, the head up: a shield over the head, wing cases, the last rings of the tail alight with rays
  const rays = (y, q, l = 34) => each(7, i => ink(L([pol(0, y, q, 12 + i * 26), pol(0, y, q + (i % 2 ? l * .66 : l), 12 + i * 26)]), 6))
  const lamp = (y, w) => { bold(() => r('Y', B(`${-w},${y}! ${-w - 3},${y + 50} ${-w * .66},${y + 92} 0,${y + 106} ${w * .66},${y + 92} ${w + 3},${y + 50} ${w},${y}! 0,${y + 16}`)), 3); ink(O(`${-w * .4},${y + 78} 0,${y + 86} ${w * .4},${y + 78}`), 4); rays(y + 46, w + 34) }
  const front = () => { bold(() => { r('E', B('-34,-88! -40,-124 -18,-138 18,-138 40,-124 34,-88!')); r('R', B('-62,-22! -70,-66 -44,-106 0,-116 44,-106 70,-66 62,-22! 0,-8')) }, 3); dot(0, -64, 12, 18); for (const f of [1, -1]) { dot(f * 34, -122, 9); feeler(`${f * 14},-138 ${f * 30},-176 ${f * 64},-198`, 5, 4) } }
  const crawl = (x, y, k, rot) => at('crawl', x, y, k, rot, () => { for (const f of [1, -1]) for (const t of ['40,-20 92,-50 110,-98 126,-116', '50,30 108,26 134,60 152,64', '44,70 98,90 116,132 134,144']) shank(t.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [a * f, b] }), 8)
    lamp(92, 46); bold(() => { const w = B('0,-20! 44,-26 66,10 64,74 44,112 0,124!'); r('B', w); r('B', F(w)) }, 3); pairInk(O('36,-4 44,46 32,96'), 4); front() })
  // from the side, the head to the right, the feet on y = 84; up: in the air with open wings
  const side = (x, y, k, rot, f = 1, up = false, from = 0) => at('side', x, y, [k * f, k], rot, () => {
    if (up) bold(() => { r('S', B('24,0! -40,-90 -84,-168 -88,-222 -52,-236 -8,-190 24,-110 54,-10!')); r('S', B('30,-6! -56,-92 -130,-140 -190,-146 -208,-110 -158,-68 -74,-30 20,20!')) }, 3)
    if (up) for (const t of ['0,-90 -34,-146 -60,-204', '-40,-50 -100,-90 -172,-118']) ink(O(t), 4)
    for (const t of up ? ['74,30 100,56 86,92 98,108', '24,46 40,76 14,102 20,120', '-24,48 -26,78 -58,96 -60,114'] : ['80,24 118,44 126,76 152,84', '26,48 42,66 38,80 60,84', '-26,50 -52,62 -58,80 -84,84']) shank(t, 8)
    bold(() => { r('Y', B('-98,-14! -104,42! -150,52 -190,34 -202,8 -184,-14 -146,-20!')); r('E', B('70,0! 60,40 10,54 -50,54 -104,42! -98,-14!')) }, 3); each(up ? 5 : 6, i => i >= from && ink(L([pol(-146, 14, i % 2 ? 62 : 66, 82 + i * 32), pol(-146, 14, i % 2 ? 84 : 96, 82 + i * 32)]), 6)); for (const u of [-52, -8]) ink(O([[u + 3, 12], [u + 6, 26], [u + 3, 40]]), 4)
    bold(() => { r('E', B('90,-34! 146,-28 174,4 150,38 90,40!')); if (up) r('B', B('24,-34! 14,-110 36,-196 78,-228 104,-196 94,-110 66,-34!')); else r('B', B('50,-44! 0,-60 -70,-52 -130,-24 -152,-2! -80,8 0,10 54,8!')); r('R', B('30,-42! 66,-56 102,-38 114,-4! 102,24 66,30 34,22!')) }, 3); ink(up ? O('48,-60 54,-130 76,-196') : O('40,-20 -40,-28 -110,-8'), 4); ink(O('52,-22 72,-32 92,-22'), 4); dot(145, 0, 10); feeler('156,-20 180,-48 214,-54', 5, 4); feeler('138,-28 148,-66 178,-92', 5, 4) })
  const fly = (x, y, k, rot) => at('fly', x, y, k, rot, () => {
    bold(() => { pair('S', B('10,4! 80,-20 170,0 222,54 214,104 160,116 90,86 30,46!')) }, 3); pairInk(O('30,20 110,30 196,70'), 4); pairInk(O('70,24 110,56 150,92'), 4)
    lamp(108, 42); bold(() => { r('E', B('-38,-10! -44,60 -36,118! 0,134 36,118! 44,60 38,-10!')) }, 3); ink(O('-22,52 0,60 22,52'), 5); ink(O('-20,90 0,98 20,90'), 5)
    bold(() => pair('B', B('8,-6! 40,-70 110,-124 176,-136 196,-108 160,-56 90,-10 28,16!')), 3); pairInk(O('30,-10 90,-56 164,-106'), 4); front() })
  bold(() => { r('B', B('290,1334! 1210,1334! 1200,1540! 300,1540!')); r('S', E(750, 1334, 460, 88)) }, 4); r('Y', E(750, 1346, 400, 66), 4); r('S', E(750, 1352, 336, 48), 4); each(13, i => ink(O([[322 + i * 71, 1392 + Math.sin(i / 12 * 3.14) * 50], [328 + i * 70, 1460], [322 + i * 71, 1530]]), 4))
  const jar = B('512,430! 510,494 484,540 432,584 400,650 390,750 390,1160 402,1256 446,1314 540,1338! 750,1352 960,1338! 1054,1314 1098,1256 1110,1160 1110,750 1100,650 1068,584 1016,540 990,494 988,430!'), air = B('750,570 600,574 520,592 462,644 436,724 430,840 430,1130 438,1214 474,1274 560,1302 750,1312 940,1302 1026,1274 1062,1214 1070,1130 1070,840 1064,724 1038,644 980,592 900,574')
  bold(() => r('K', jar), 6); r('M', air, 5)
  within(air, () => { for (const [t, w, c] of [['470,1340 480,1250 450,1140', 28, 'G'], ['866,1340 868,1296 844,1240', 24, 'G'], ['780,1340 790,1230 750,1130', 30, 'G'], ['1010,1340 1000,1250 1036,1150', 30, 'G']]) blade(c, t, w, 5) })
  fly(730, 790, .82, -5); crawl(594, 1098, .84, -20); 
  within(air, () => { r('B', T('930,1360 952,1220 1006,1080 1010,930 984,800', [17, 16, 14, 11, 7]), 5); r('G', PET(986, 812, -118, 0, 120, 62, .45), 5); r('G', PET(1002, 868, -66, 0, 108, 52, .45), 5) })
  side(926, 1050, .8, -82, 1, false, 3)
  ink(O('462,760 456,850 456,960'), 7)
  bold(() => { r('E', B('470,340! 474,436! 750,470 1026,436! 1030,340!')); r('S', E(750, 332, 282, 56)) }, 5); each(9, i => ink(L([[506 + i * 61, 384 + Math.sin(i / 8 * 3.14) * 22], [506 + i * 61, 430 + Math.sin(i / 8 * 3.14) * 22]]), 5)); each(5, i => dot([610, 690, 750, 820, 890][i], [328, 348, 314, 346, 326][i], 13, 7))
  bold(() => { r('R', B('506,470! 600,496 750,508 900,496 994,470! 1004,496 998,520! 900,546 750,558 600,546 502,520! 496,496')); r('R', T('594,546 566,596 530,622', [13, 17, 22], 0, 1, false)); r('R', T('614,546 632,584 658,602', [13, 16, 20], 0, 1, false)); r('R', B('604,536! 540,474 450,480 446,540 490,584 560,572!')); r('R', B('604,536! 668,474 758,486 758,546 714,584 640,572!')); r('R', E(604, 538, 30)) }, 3); ink(O('580,532 530,520 490,524'), 4); ink(O('630,532 680,522 716,528'), 4)
  fly(196, 612, .72, 22); side(1286, 600, .84, 14, -1, true)
  bold(() => { for (const [x, y, k, c] of [[892, 1500, .74, 'R'], [700, 1504, .88, 'R'], [404, 1502, .8, 'R']]) at('mush', x, y, k, 0, () => { r('S', B('-30,10! -22,-50 -28,-120! 28,-120! 22,-50 34,10!')); r(c, B('-92,-104! -84,-154 -40,-192 0,-198 40,-192 84,-154 92,-104! 0,-84')); each(3, i => r('S', E([-46, 4, 50][i], [-134, -162, -130][i], [24, 27, 23][i], [21, 23, 20][i]), 5)) }) }, 3)
  bold(() => { for (const [t, w, c] of [['60,1540 80,1330 20,1120', 36, 'G'], ['180,1540 190,1340 260,1160', 38, 'G'], ['1300,1540 1290,1430 1240,1320', 30, 'G'], ['1350,1580 1372,1340 1352,1080 1190,770', 200, 'G']]) blade(c, t, w) }, 2)
  ink(O('1238,850 1284,930 1316,1010'), 4); ink(O('1376,1370 1380,1440 1374,1540'), 4)
  crawl(1368, 1190, .66, -10)
}),
scene('mantis', 'Praying Mantis', () => {
  bg('S'); pen(4, () => { r('Y', E(1040, 480, 310))
    ink(O('-20,452 54,360 90,260 94,174'), 8); vleaf('94,236 170,222 240,160 276,50', 74, 'M', '', 5, { w: 4, one: true }); vleaf('95,170 50,130 -20,120 -100,150', 76, 'M', '', 4, { w: 4, one: true })
    ink(O('70,1300 92,1200 84,1090 96,990'), 8); vleaf('94,1010 80,920 100,820 160,730', 74, 'M', '', 5, { w: 4, one: true }); vleaf('90,1180 170,1160 250,1090 290,980', 68, 'M', '', 5, { w: 4, one: true })
     vleaf('1406,1090 1450,1078 1510,1050 1590,1000', 48, 'M', '', 4, { w: 4, one: true }); vleaf('1330,1186 1400,1190 1470,1176 1570,1130', 38, 'M', '', 5, { w: 4, one: true }) })
  bold(() => { ink(O('1560,250 1440,190 1346,96 1296,32'), 13); vleaf('1296,30 1220,80 1130,90 1010,58', 54, 'G', 'M', 5, { one: true }); vleaf('1376,132 1330,240 1262,304 1170,336', 58, 'G', 'M', 5, { one: true }); vleaf('1494,224 1452,310 1450,410 1500,500', 50, 'M', 'G', 5, { one: true }) }, 2)
  // twigs under the branch: leaves that grow from it on the left, on the right a flower and a bud
  bold(() => { ink(O('240,1300 300,1376 400,1404 510,1430'), 11); vleaf('296,1380 220,1384 130,1430 40,1530', 66, 'G', 'M', 5, { one: true, clear: [([, y]) => y < 1378] }); vleaf('500,1430 600,1412 720,1412 830,1456', 60, 'M', 'G', 5, { one: true, clear: [([, y]) => y < 1378] }); vleaf('400,1404 370,1444 372,1500 400,1600', 52, 'M', 'M', 4, { one: true }) }, 2)
  // an old branch: bent, thick and thin by turns, forked on the right, with knots
  const br = '-40,1344 140,1320 330,1290 560,1294 800,1282 1010,1292 1240,1264 1560,1300'; bold(() => one('B', [T(br, [74, 64, 50, 58, 46, 56, 44, 34], 0, 1, false), T('1206,1266 1294,1220 1366,1140 1416,1046', [30, 29, 21, 11])], 6), 1)
  bark(br, 32, 15, [.86]); ink(O('1262,1232 1320,1180 1364,1116'), 4); at('knot', 0, 0, 1, 0, () => { for (const [x, y, a, b, g] of [[176, 1322, 40, 24, -10]]) { r('O', E(x, y, a, b, g), 5); ink(ARC(x, y, b * .42, 20, 250), 4) } })
  bold(() => { ink(O('1010,1580 1060,1500 1150,1414 1290,1370'), 12); ink(O('1066,1486 1030,1446 990,1420'), 10); vleaf('1086,1474 1150,1454 1230,1454 1316,1476', 34, 'G', 'M', 4, { one: true, gap: 11 })
    at('bud', 984, 1416, 1.05, -58, () => { for (const [t, w, c] of [['-14,-6 -44,-50 -40,-104', 24, 'P'], ['14,-6 44,-50 40,-104', 24, 'P'], ['0,-4 -4,-60 0,-118', 30, 'P']]) r(c, LEAF(t, w), 5); r('G', B('-30,-34! -12,-16 0,-40! 12,-16 30,-34! 24,14 0,26 -24,14'), 5) })
    bloom(1352, 1346, 108, 7, 'P', 'P', 'Y', { heart: 0, turn: -20, flat: .94 }) }, 3)
  at('mantis', 0, 0, 1, 0, () => {
    const W = [[25, 25, 16], [16, 14, 11], [10, 9, 7]], ab = B('740,800! 860,850 1060,870 1260,900 1376,940! 1290,990 1130,1020 1010,1008 930,960 860,880!'), wing = B('752,716! 860,716 1080,776 1300,860 1460,944! 1260,926 1040,900 860,880 770,840!')
    const nk = B('514,404! 530,460 556,518 594,570 625,616 680,722 712,840! 760,900 824,860! 822,780 744,688 685,584 640,472 600,410 566,376!')
    pen(5, () => { limb('M', '830,920 742,1050 768,1180 706,1228', W, { w: 5 }); limb('M', '880,960 936,1100 896,1190 958,1228', W, { w: 5 }) })
    const spines = (t, w, s) => each(6, i => { const { p, t: v } = along(t, .2 + i * .12), h = q => [p[0] - v[1] * s * q, p[1] + v[0] * s * q]; const a = h(w - 6), b = h(w + 22); ink(P([[a[0] - v[0] * 9, a[1] - v[1] * 9], [a[0] + v[0] * 9, a[1] + v[1] * 9], b]), 2, true) })
    const arm = (a, b, k, c, h) => at('arm', 0, 0, 1, 0, () => { const [s, e, n, t] = a.split(' ').map(q => q.split(',').map(Number)), m = (p, q, u, o) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); return [p[0] + x * u - y / l * o, p[1] + y * u + x / l * o] }
      const fem = [e, m(e, n, .35, 6 * k), m(e, n, .7, 6 * k), n], tib = [n, m(n, t, .4, 16 * k), m(n, t, .78, 10 * k), m(n, t, 1.06, -22 * k)]
      bold(() => { one(c, [T([s, m(s, e, .5, 0), e], [30 * k, 31 * k, 21 * k])], 5); spines(fem, 38 * k, -1); one(c, [T(tib, [19 * k, 18 * k, 13 * k, 2])], 5); one(c, [T(fem, [24 * k, 43 * k, 36 * k, 20 * k])], 5) }, h)
      ink(O([m(e, n, .2, 14 * k), m(e, n, .5, 20 * k), m(e, n, .82, 12 * k)]), 4) })
    arm('570,476 400,540 190,356 140,570', '', .9, 'M', 3)
    bold(() => {
      r('Y', ab); within(ab, () => each(6, i => i && ink(O([[900 + i * 80, 840 + i * 12], [912 + i * 80, 930 + i * 12], [890 + i * 80, 1030]]), 5)))
      r('M', B('790,820! 780,862 800,900 850,910! 890,900 900,870 890,840!')); limb('G', '772,900 640,972 594,1180 532,1230', W); limb('G', '876,926 1034,1064 1072,1190 1136,1228', W)
      // the last two rings of the thorax, each with the bases of one pair of legs at its lower edge; the hind body begins behind them
      at('thorax', 0, 0, 1, 0, () => { r('G', B('846,800! 858,870 846,936! 872,976 930,984 974,940 980,880 944,820!')); r('G', B('736,790! 708,850 714,916 754,960 812,968 848,934! 858,870 846,800!')) }); ink(O('752,922 776,936 806,926'), 5); ink(O('880,922 912,930 944,910'), 5)
      r('G', wing); within(wing, () => { const a = '740,776 900,790 1120,840 1254,876', b = '740,814 900,836 1120,874 1246,904'; ink(O(a), 5); ink(O(b), 4); crosswA('740,690 860,690 1080,750 1480,930', a, [870, 960, 1050, 1140], -30); crosswA(a, b, [850, 940, 1030, 1120], 14); ink(O('1276,780 1262,860 1236,960'), 5) })
      r('G', nk); within(nk, () => { for (const t of ['500,480 580,470 660,420', '590,620 650,590 710,540', '640,720 700,690 760,640', '690,810 760,780 830,730']) ink(O(t), 5) }) }, 6)
    at('spot', 0, 0, 1, 0, () => { for (const [x, y] of [[688, 654], [738, 748]]) r('Y', E(x, y, 19, 24, -30), 5) })
    arm('606,520 556,750 306,590 270,810', '', 1, 'G', 6)
    at('head', 552, 326, 1.16, -14, () => { feeler('-26,-62 -44,-160 -110,-250', 6.5, 2); feeler('26,-62 56,-140 128,-204', 6.5, 2); bold(() => { r('G', B('-100,-60! -40,-78 40,-78 100,-60! 84,10 40,76 14,112 -14,112 -40,76 -84,10')); pair('Y', B('64,-84 112,-96 136,-54 122,2 88,20 64,-20')) }, 6); pairInk(E(100, -38, 9, 15, -10), 2, true); r('Y', P('0,-44 18,-22 0,0 -18,-22'), 4); ink(O('-40,40 0,54 40,40'), 5); ink(O('0,56 0,80 -8,108'), 5) })
  })
}),
scene('beetles', 'Beetle Cabinet', () => {
  bg('B'); at('sides', 0, 0, 1, 0, () => { r('O', P('0,0 84,84 84,1416 0,1500'), 5); r('O', P('1500,0 1416,84 1416,1416 1500,1500'), 5) }); pen(5, () => { r('O', P('0,0 1500,0 1416,84 84,84')); r('O', P('0,1500 1500,1500 1416,1416 84,1416')) }); for (const t of ['60,24 400,34 700,22 1000,32', '900,58 1200,48 1400,56', '130,60 300,66 520,54', '60,1476 400,1464 760,1478 1100,1466', '130,1440 420,1448 640,1438', '980,1444 1200,1436 1370,1446', '24,90 34,420 22,760 34,1050', '58,300 50,560 60,760', '56,960 62,1200 52,1390', '1476,120 1464,420 1478,760 1466,1100', '1440,160 1448,340 1438,520', '1444,900 1436,1140 1446,1370']) ink(O(t), 4)
  bold(() => r('B', Q(84, 84, 1332, 1332)), 5); const X = i => 84 + i * 459, G = 414
  // the legs of one side, hip to claw, and their twins
  const lg = (c, ts, k = 1) => { for (const f of [1, -1]) at('legs', 0, 0, [f, 1], 0, () => ts.forEach(t => shank(t, 9 * k))) }
  const half = (c, t, w) => { const p = B(t); r(c, p, w); r(c, F(p), w); return p }, both = (p, f) => { within(p, f); within(F(p), f) }
  const kinds = [
    // rhinoceros beetle
    () => { lg('B', ['80,-60 132,-84 158,-132 172,-150', '96,10 152,10 176,54 186,72', '80,90 132,112 146,152 160,166'], 1.1); bold(() => { one('B', [T('0,-100 8,-140 0,-176', [19, 13, 11]), T('0,-172 -12,-192 -30,-204', [11, 10, 8]), T('0,-172 12,-192 30,-204', [11, 10, 8])], 5); r('B', B('-94,-22! -106,-74 -64,-112 0,-120 64,-112 106,-74 94,-22! 0,-10')); half('R', '0,-18! 92,-28 116,36 98,112 48,152 0,162!') }, 4); r('O', B('0,-100 30,-72 0,-34 -30,-72'), 5); pair('O', E(56, 26, 24, 32, 10), 5); pair('O', E(44, 100, 22, 24), 5) },
    // stag beetle
    () => { lg('E', ['64,-44 120,-60 146,-108 154,-128', '84,20 142,26 164,72 176,88', '64,96 112,124 122,164 136,176']); bold(() => { pair('R', B('14,-112! 48,-120! 88,-146 94,-180 58,-206! 66,-178 58,-162! 34,-168! 40,-140 14,-96!')); r('E', B('-60,-66! -66,-102 -34,-114 34,-114 66,-102 60,-66!')); r('E', B('-86,-18! -98,-64 -50,-76 50,-76 98,-64 86,-18! 0,-8')); const p = half('R', '0,-14! 82,-20 94,48 66,122 0,158!'); both(p, () => { pairInk(O('40,-30 50,50 24,160'), 5) }) }, 4); pairInk(E(42, -92, 8), 2, true) },
    // longhorn beetle
    () => { lg('G', ['44,-60 92,-76 112,-108 118,-126', '56,20 118,30 138,72 150,86', '46,96 96,124 104,164 116,176'], .9); pairInk(O('20,-140 60,-186 120,-184 166,-130 184,-40 180,50'), 7); for (const [x, y] of [[88, -190], [142, -164], [173, -106], [184, -40], [182, 20]]) pairInk(E(x, y, 8), 2, true); bold(() => { r('G', B('-32,-92! -42,-122 -22,-146 22,-146 42,-122 32,-92!')); r('G', B('-46,-36! -64,-64 -42,-96 42,-96 64,-64 46,-36! 0,-28')); const p = half('K', '0,-34! 64,-42 70,40 50,128 0,170!'); both(p, () => { for (const y of [-2, 76]) r('U', B(`-80,${y - 10}! 0,${y + 8} 80,${y - 10}! 80,${y + 28}! 0,${y + 46} -80,${y + 28}!`), 5) }) }, 4); ink(L('0,-34 0,168'), 6); pairInk(E(24, -122, 8), 2, true) },
    // dung beetle with shovels in front
    () => { lg('U', ['106,40 158,40 176,86 188,102', '72,98 124,116 136,154 152,168'], 1.1); for (const f of [1, -1]) at('dig', 0, 0, [f, 1], 0, () => bold(() => r('U', P('84,-60 134,-92 140,-140 158,-126 170,-148 176,-118 196,-124 184,-88 158,-54 100,-22')), 2)); bold(() => { r('U', P('-66,-92 -84,-124 -50,-128 -42,-158 -16,-144 0,-170 16,-144 42,-158 50,-128 84,-124 66,-92')); r('U', B('-104,-8! -114,-62 -68,-102 0,-108 68,-102 114,-62 104,-8! 0,6')); const p = half('G', '0,0! 106,-8 122,54 84,124 0,146!'); both(p, () => { for (const x of [34, 70]) pairInk(O(`${x},-20 ${x + 10},60 ${x * .6},150`), 5) }) }, 4); r('Y', B('-54,-56 0,-82 54,-56 0,-30'), 5) },
    // ladybird
    () => { lg('E', ['96,-70 140,-94 158,-134 166,-150', '126,14 166,10 182,44 190,58', '98,90 142,108 150,148 162,160']); feeler('20,-146 38,-176 64,-184', 5, 9); feeler('-20,-146 -38,-176 -64,-184', 5, 9); bold(() => { r('E', B('-46,-116! -42,-148 0,-160 42,-148 46,-116!')); r('E', B('-90,-72! -84,-116 -50,-132 0,-136 50,-132 84,-116 90,-72! 0,-56')); half('R', '0,-66! 84,-78 136,-10 128,76 72,142 0,162!') }, 4); pair('S', B('46,-122! 40,-104 56,-86 82,-80! 78,-112'), 4); r('E', E(0, -30, 24, 26), 5); pair('E', E(72, -12, 26, 30, -10), 5); pair('E', E(80, 66, 24, 26), 5); pair('E', E(34, 104, 21, 24), 5) },
    // jewel beetle
    () => { lg('B', ['56,-70 108,-92 126,-140 134,-156', '68,10 124,22 138,68 150,82', '50,90 100,118 104,160 116,174'], .95); feeler('18,-150 40,-184 70,-196', 5, 4); feeler('-18,-150 -40,-184 -70,-196', 5, 4); bold(() => { r('O', B('-54,-106! -56,-142 0,-160 56,-142 54,-106!')); r('G', B('-74,-36! -76,-84 -52,-112 52,-112 76,-84 74,-36! 0,-24')); const p = half('G', '0,-30! 78,-40 84,24 56,104 16,176! 0,166!'); }, 4); pair('Y', E(38, 16, 17, 34, 4), 5); pair('Y', E(28, 92, 14, 26, 12), 5); pair('E', E(38, -132, 17, 20, 10), 5); pair('Y', E(36, -72, 20, 24), 5) },
    // weevil
    () => { lg('B', ['46,-50 116,-84 146,-52 160,-36', '88,24 148,10 172,56 184,70', '74,94 132,104 142,150 156,162'], 1.1); for (const f of [1, -1]) { ink(O(`${f * 14},-160 ${f * 60},-150`), 6); feeler(`${f * 60},-150 ${f * 78},-172 ${f * 96},-196`, 5, 10) } bold(() => { r('O', B('-20,-92! -15,-140 -26,-184 0,-198 26,-184 15,-140 20,-92!')); r('O', B('-54,-28! -62,-74 -30,-104 30,-104 62,-74 54,-28! 0,-18')); half('Y', '0,-28! 80,-38 110,40 78,122 0,158!') }, 4); each(3, i => pair('O', E(56 - i * 8, 4 + i * 46, 21 - i, 20 - i), 5)); pairInk(E(28, -84, 8), 2, true); for (const y of [-54, -34]) ink(O(`-52,${y - 6} 0,${y + 6} 52,${y - 6}`), 4) },
    // tiger beetle
    () => { lg('U', ['50,-60 118,-90 138,-148 148,-170', '74,4 146,-4 172,56 184,78', '56,84 126,118 154,166 174,176'], .9); feeler('28,-152 52,-184 96,-196', 5, 3); feeler('-28,-152 -52,-184 -96,-196', 5, 3); pairInk(T('24,-156 32,-182 4,-200', [11, 9, 2]), 2, true); bold(() => { r('U', B('-40,-94! -48,-140 -24,-164 24,-164 48,-140 40,-94!')); pair('R', E(50, -132, 21, 25, 14)); r('U', B('-40,-36! -60,-66 -44,-100 44,-100 60,-66 40,-36! 0,-28')); half('O', '0,-34! 76,-42 90,34 66,116 0,160!') }, 4); pair('Y', B('30,-14 58,-22 76,0 58,18 34,12'), 5); pair('Y', B('14,56 40,40 84,46 60,72 30,78'), 5); pair('Y', E(33, 108, 19, 18), 5) },
    // great diving beetle: oars with a fringe
    () => { lg('G', ['80,-84 128,-108 142,-144 148,-158', '104,-10 150,-22 174,6 186,18'], .9); for (const f of [1, -1]) at('oar', 0, 0, [f, 1], 0, () => { bold(() => r('B', B('84,60! 130,64 176,104 190,160! 158,160 122,128 72,104!')), 2); each(4, i => ink(L([[116 + i * 13, 122 + i * 12], [102 + i * 13, 142 + i * 12]]), 5)) }); feeler('26,-146 60,-176 96,-178', 5, 3); feeler('-26,-146 -60,-176 -96,-178', 5, 3); const p = B('0,-62! 92,-76 122,0 106,96 0,172!'); bold(() => { r('G', B('-54,-118! -44,-150 0,-162 44,-150 54,-118!')); r('G', B('-96,-68! -84,-108 -50,-126 0,-130 50,-126 84,-108 96,-68! 0,-54')); r('Y', p); r('Y', F(p)); const q = B('0,-60! 66,-68 92,0 78,82 0,142!'); r('G', q, 5); r('G', F(q), 5) }, 4); for (const x of [26, 54]) pairInk(O(`${x},-40 ${x + 8},30 ${x * .6},${116 - x * .4}`), 4); pairInk(E(34, -138, 9), 2, true) }]
  each(9, i => { const x = X(i % 3), y = X(Math.floor(i / 3)); r((i % 2) ? 'K' : 'S', Q(x, y, G, G), 5); at('beetle', x + G / 2, y + [206, 210, 204, 198, 206, 204, 214, 208, 202][i], [.93, .92, .93, .95, .94, .92, .95, .92, .94][i], [0, 3, 0, 0, 0, -3, 0, 0, 0][i], kinds[i]); r('Y', RR(x + 127, y + G - 38, 160, 30, 6), 5); for (const q of [141, 273]) dot(x + q, y + G - 23, 4) })
}),
scene('monarchs', 'Monarchs on Milkweed', () => {
  bg('K'); pen(4, () => { land('G', '-10,1100 300,1130 700,1080 1100,1110 1510,1060'); land('M', '-10,1190 400,1130 900,1200 1510,1120') })
  const floret = (x, y, q, a, k = 1, c = 'P') => at('floret', x, y, 1, a, () => { bold(() => { one(c, [...Array(5).keys()].map(i => { const g = i * 72 - 90, v = [[.1, -.1], [.4, -.36], [.78, -.34], [1, 0], [.78, .34], [.4, .36], [.1, .1]].map(([u, w]) => { const [m, n] = [u * q * Math.cos(g * RAD) - w * q * Math.sin(g * RAD), u * q * Math.sin(g * RAD) + w * q * Math.cos(g * RAD)]; return [m, n * k] }); return B(v) }), 5) }, 1); each(5, i => ink(L([[0, 0], [q * .8 * Math.cos((i * 72 - 90) * RAD), q * .8 * k * Math.sin((i * 72 - 90) * RAD)]]), 4)); r('Y', B(Array.from({ length: 10 }, (_, i) => { const w = pol(0, 0, q * .44, i * 36 - 54); return [w[0], w[1] * k] })), 5); dot(0, 0, 5) })
  const umbel = (x, y, k, fs, on) => at('umbel', x, y, k, 0, () => { on.forEach(([u, v]) => ink(O([[0, 210], [u * .5, 130], [u, v]]), 8)); fs.forEach(([u, v, q, a, z], i) => floret(u, v, q, a, z, i % 3 === 1 ? 'S' : 'P')) })
  bold(() => { ink(O('400,1560 420,1450 410,1330'), 13); ink(O('1104,1560 1086,1480 1088,1390 1082,1270'), 13); vleaf('418,1470 290,1376 170,1348 46,1384', 66, 'G', 'G', 7, { one: true }); vleaf('420,1440 540,1390 660,1400 780,1470', 60, 'G', 'G', 6, { one: true }); vleaf('1080,1510 970,1440 880,1430 800,1480', 62, 'G', 'G', 5, { one: true }); vleaf('1088,1506 1190,1456 1300,1452 1416,1490', 42, 'G', 'G', 4, { one: true }) }, 3)
  umbel(410, 1130, 1.06, [[-190, 70, 74, 20, .8], [190, 76, 74, -10, .8], [-150, -40, 76, 0, 1], [150, -40, 76, 30, 1], [0, -110, 78, 10, .9], [-84, 60, 82, 40, 1], [90, 66, 82, 0, 1], [2, -10, 84, 20, 1]], [[-190, 80], [-84, 60], [90, 66], [190, 84]])
  // a young umbel on its own stalk, the buds still shut
  bold(() => ink(O('1088,1350 1180,1378 1260,1382 1316,1358'), 9), 0); for (const [x, y, a] of [[1364, 1272, 12], [1424, 1318, 46], [1420, 1394, 82]]) { ink(O([[1314, 1364], [mix(1314, x, .5) - 2, mix(1364, y, .5) - 2], [x, y + 10]]), 6); at('bud', x, y, 1.02, a, () => { bold(() => r('P', B('0,-58! 26,-34 30,0 18,28 0,34 -18,28 -30,0 -26,-34')), 1); ink(O('-9,24 -14,-8 0,-44'), 4); ink(O('9,24 14,-6 4,-30'), 4) }) }
  umbel(1086, 1222, .98, [[-150, -20, 78, 0, 1], [156, 10, 78, 30, 1], [-90, 104, 82, 40, 1], [70, 110, 82, 0, 1], [0, 0, 84, 20, 1]], [])
  const fore = B('10,-50! 70,-180 210,-310 340,-384 440,-402 490,-374 498,-310 474,-220 436,-130 412,-50 380,8 330,34 250,40 120,30 14,14!'), hind = B('10,-6! 140,10 280,10 370,60 400,150 366,250 280,316 190,300 110,220 50,120!')
  at('monarch', 562, 506, .95, -8, () => {
    for (const f of [1, -1]) at('wing', 0, 0, [f, 1], 0, () => {
      bold(() => r('B', hind), 4); r('O', B('34,16! 120,34 200,44 196,96 140,128! 90,90')); fan(['O', 'Y'], hind, 30, 10, steps(-2, 62, 5), 212, 62, 12)
      each(8, i => { const a = 2 + i * 7.6; ink(E(...pol(30, 10, reach(ring(hind), 30, 10, a) - 30, a), 9), 4) })
      bold(() => r('B', fore), 4); r('O', B('36,-50! 90,-130 180,-196 222,-190 226,-130 190,-86 100,-46!')); r('Y', B('50,-26! 120,-34 216,-60 330,-50 330,-10! 230,10 120,6!')); fan(['O', 'Y'], fore, 20, -40, [-46, -37, -28, -18, -8], 250, 74, 12)
      each(8, i => { const a = -41 + i * 5.4; ink(E(...pol(20, -40, reach(ring(fore), 20, -40, a) - 38, a), i % 2 ? 9 : 11), 4) }) })
    bold(() => { r('E', B('-32,80! -31,170 0,236 31,170 32,80!')); r('E', B('0,-100 32,-70 40,0 30,80 0,100 -30,80 -40,0 -32,-70')); r('E', E(0, -112, 32, 28)) }, 4); each(3, i => ink(O(`${i * 4 - 29},${124 + i * 26} 0,${132 + i * 26} ${29 - i * 4},${124 + i * 26}`), 4)); ticks('-20,-50 0,-40 20,-50', 4, 22, 90); ticks('-22,10 0,20 22,10', 4, 22, 90); pairInk(E(20, -118, 7, 9), 2, true); feeler('-12,-134 -40,-210 -90,-262', 5, 9); feeler('12,-134 40,-210 90,-262', 5, 9) })
  // the one that drinks: wings shut, three legs on the florets, the tongue down in a flower
  at('feeding', 1108, 988, 1, 0, () => {
    const cell = (c, x, y, a, b, q0, q1) => { const g = (q, w) => 6 / q / RAD * w, u = pol(x, y, q0, a + g(q0, 1)), v = pol(x, y, q0, b - g(q0, 1)); u.corner = v.corner = true; r(c, B([u, pol(x, y, mix(q0, q1, .55), a + g(q1, 1)), pol(x, y, q1 * .94, a + g(q1, 1.6)), pol(x, y, q1, (a + b) / 2), pol(x, y, q1 * .94, b - g(q1, 1.6)), pol(x, y, mix(q0, q1, .55), b - g(q1, 1)), v]), 5) }
    const f2 = B('-10,-20! -66,-150 -84,-300 -50,-424 40,-490 150,-476 236,-384 262,-250 220,-70!'), h2 = B('4,-16! 64,-140 170,-206 284,-192 352,-100 348,30 270,108 160,110 60,54!')
    const dots = (sh, x, y, a0, a1, n, m, q) => each(n, (i, t) => { const a = mix(a0, a1, t); ink(E(...pol(x, y, reach(ring(sh), x, y, a) - m, a), i % 2 ? q : q * .8), 4) })
    shank('-46,30 -96,84 -104,138 -140,166', 9); shank('-6,44 -38,100 -30,158 -54,190', 9); shank('34,36 78,96 74,150 102,176', 9)
    bold(() => { const t = T('20,10 90,86 160,140 236,168', [36, 38, 30, 9]); r('E', t); within(t, () => each(6, i => ink(O([[70 + i * 30, 10 + i * 24], [62 + i * 30, 74 + i * 19], [30 + i * 30, 120 + i * 18]]), 4))) }, 4)
    bold(() => r('B', f2), 4); each(3, i => cell(['O', 'Y', 'O'][i], 0, -26, [-97, -83, -65][i], [-85, -67, -46][i], 66, [262, 270, 262][i])); fan(['Y', 'O'], f2, 0, -26, [-97, -86, -75, -64, -53], 280, 66, 12); dots(f2, 0, -26, -98, -46, 9, 32, 11)
    bold(() => r('B', h2), 4); each(3, i => cell(['O', 'Y', 'O'][i], 10, -12, [-56, -30, -1][i], [-32, -3, 26][i], 50, [172, 182, 176][i])); fan(['Y', 'O'], h2, 10, -12, [-58, -44, -30, -16, -2, 12, 26], 192, 58, 12); dots(h2, 10, -12, -50, 26, 9, 29, 11)
    // thorax, then a small round head: a great compound eye, a palp, the tongue in a loose bow down to the flower
    bold(() => { r('E', E(-126, -10, 58, 57), 5); r('E', B('66,-6 46,-44 0,-58 -52,-48 -80,-10 -62,38 -14,54 40,42')); ink(T('-150,34 -164,44 -170,58', [11, 10, 5]), 2, true) }, 4)
    at('eye', 0, 0, 1, 0, () => gaze(-138, -16, 34, -.6, .2, 'Y'))
    for (const [u, v] of [[-52, -20], [-20, -36], [-46, 14], [-16, 0], [14, -18], [-14, 32], [22, 16]]) ink(E(u, v, 8, 7), 4); feeler('-140,-62 -186,-118 -250,-146', 5, 10); feeler('-112,-62 -136,-132 -190,-190', 5, 10); feeler('-168,54 -204,88 -212,146 -180,206', 6, 5) })
  // a third one far off, coming over the meadow
  at('faraway', 1240, 336, .68, 0, () => {
    const back = B('10,-20! 70,-150 160,-290 260,-370 330,-372 350,-300 320,-170 230,-50 110,20!'), fr = B('-10,-24! -70,-140 -130,-280 -130,-390 -80,-440 10,-410 90,-300 110,-170 70,-50!'), hd = B('14,-10! 100,-80 220,-110 310,-60 330,40 270,120 170,130 80,70!')
    const cells = (cs, ...a) => at('cells', 0, 0, 1, 0, () => fan(cs, ...a, 18, 7))
    bold(() => r('B', back, 7), 5); cells(['O', 'Y'], back, 10, -20, [-55, -43, -29], 150, 46)
    at('tail', 0, 0, 1, 0, () => { for (const t of ['-46,30 -92,66 -86,116 -112,138', '-16,42 -52,92 -40,142 -64,168']) shank(t, 11); const ab = T('6,24 40,110 92,184 160,244', [30, 38, 29, 5]); bold(() => r('E', ab, 7), 5); short(ab, () => each(3, i => ink(O([[-30 + i * 38, 136 + i * 40], [32 + i * 32, 136 + i * 32], [90 + i * 28, 100 + i * 36]]), 5)), 11) })
    bold(() => r('B', hd, 7), 5); cells(['Y', 'O', 'Y'], hd, 14, -10, [-30, -6, 18, 42], 110, 42)
    bold(() => r('B', fr, 7), 5); cells(['O', 'Y', 'O'], fr, -4, -24, [-114, -98, -80, -62], 130, 44)
    bold(() => { r('E', B('64,0 44,-48 -10,-58 -64,-40 -72,4 -48,44 10,50 54,36'), 7); at('face', 0, 0, 1, 0, () => r('E', E(-92, -14, 40, 40), 7)) }, 5); dot(-102, -22, 11, 14); feeler('-106,-50 -150,-110 -210,-140', 8, 15); feeler('-86,-50 -110,-120 -160,-170', 8, 15) })
}),
scene('swallowtail', 'Swallowtail at Dusk', () => {
  bg('L'); pen(4, () => { r('P', B('-20,120! 300,90 560,150 820,120 1520,170! 1520,300! 1100,280 700,330 300,280 -20,320!')); r('P', B('-20,520! 300,490 700,540 1100,500 1520,540! 1520,900! -20,900!')); r('O', E(260, 800, 220)); r('Y', E(260, 800, 160)); land('U', '-10,860 200,800 440,870 700,790 960,880 1240,780 1510,850'); land('M', '-10,1010 300,950 700,1010 1100,940 1510,1000') })
  each(4, i => star([120, 330, 1330, 1420][i], [54, 210, 90, 400][i], [36, 34, 44, 34][i], 'Y'))
  const cone = (x, y, k, rot, n, c, c2, w = 44) => at('cone', x, y, k, rot, () => { each(n, i => { const a = mix(196, -16, i / (n - 1)), z = 164 + 24 * Math.sin(i * 2.3), o = [Math.cos(a * RAD) * 70, 6], e = [o[0] + Math.cos(a * RAD) * z, o[1] + Math.abs(Math.sin(a * RAD)) * z * .8 + 70]; const leafy = B([[o[0] - 16, o[1]], [mix(o[0], e[0], .55) - w * Math.sin(a * RAD) ** 2 - 6, mix(o[1], e[1], .5) + w * .5 * Math.cos(a * RAD)], [e[0] - 14, e[1]], [e[0] + 14, e[1] + 2], [mix(o[0], e[0], .55) + w * Math.sin(a * RAD) ** 2 + 6, mix(o[1], e[1], .5) - w * .5 * Math.cos(a * RAD) - 18], [o[0] + 16, o[1] - 6]]); r(i % 2 ? c2 : c, leafy, 5); short(leafy, () => ink(O([[mix(o[0], e[0], .3), mix(o[1], e[1], .25)], [mix(o[0], e[0], .75), mix(o[1], e[1], .68)]]), 4), 14) })
    const dome = B('-118,16! -112,-60 -60,-120 0,-134 60,-120 112,-60 118,16! 60,44 0,50 -60,44'); r('O', dome); short(dome, () => { for (let j = 0; j < 4; j++) each(7, i => ink(O([[-126 + i * 40 + (j % 2) * 20, 16 - j * 36], [-114 + i * 40 + (j % 2) * 20, -4 - j * 36], [-102 + i * 40 + (j % 2) * 20, 16 - j * 36]]), 4)) }, 12) })
  bold(() => { ink(O('1050,1560 1060,1480 1042,1380'), 10); cone(1030, 1352, .9, -4, 6, 'P', 'R', 66) }, 2)
  bold(() => { r('G', T('470,1540 500,1350 480,1140', [18, 17, 16], 0, 1, false)); vleaf('490,1500 610,1442 730,1440 850,1516', 60, 'G', 'Y', 5); vleaf('485,1516 350,1444 200,1436 50,1492', 60, 'Y', 'G', 5) }, 3)
  bold(() => cone(470, 1110, 1.12, -4, 11, 'R', 'P'), 4)
  at('butterfly', 590, 850, 1.14, 0, () => {
    const fore = B('0,-20! -34,-200 -6,-420 80,-590 160,-672 226,-664 280,-570 336,-410 384,-260 400,-170! 260,-90 120,-30!'), hind = B('6,-10! 160,-140 310,-212 410,-206 476,-160! 510,-152 534,-114 530,-74! 560,-58 572,-16 552,14! 576,34 570,76 540,100! 580,170 618,246 652,290 662,340 636,372 602,352 590,300 560,226 490,142! 478,178 438,190 418,166! 404,206 356,214 338,180! 324,208 278,204 256,158! 150,100 60,56!'), calm = B('6,-10! 160,-140 310,-216 420,-206 484,-140 512,-60 520,20 500,110 440,140! 330,130 240,120 110,60!')
    bold(() => { r('B', T('-10,30 110,92 230,140 330,150', [46, 42, 34, 14])); }, 5); within(T('-10,30 110,92 230,140 330,150', [46, 42, 34, 14]), () => { ink(O('0,30 120,86 330,146'), 4); each(6, i => ink(O([[70 + i * 42, 20 + i * 16], [60 + i * 42, 90 + i * 14], [40 + i * 42, 170]]), 4)) })
    bold(() => r('B', B('550,30! 610,60 680,130 716,200 748,246 758,296 732,328 698,308 686,256 650,180 540,90!')), 4); ink(O('640,130 690,220 722,284'), 4)
    bold(() => r('B', fore), 5); within(fore, () => { r('Y', B('-6,-60! -10,-200 16,-330! 90,-300 70,-150 20,-50!')); r('Y', B('24,-360! 40,-430 90,-520! 150,-420 130,-300!')) ; r('Y', B('120,-560! 160,-620! 200,-560 210,-480 170,-430!')) })
    fan(['Y', 'O'], fore, 10, -60, [-68, -60, -52, -44, -35, -26, -17], 270, 86, 13); moons(['Y'], fore, 10, -60, [-68, -60, -52, -44, -35, -26, -17], 24, 34)
    bold(() => r('B', hind), 5); r('Y', B('34,-12! 130,-90 230,-140 250,-90 220,-20 130,30!')); const as = [-30, -20, -10, 1]; fan(['O', 'Y'], calm, 20, 0, as, 268, 122, 13); moons(['U'], calm, 20, 0, as, 68, 36); moons(['Y'], calm, 20, 0, as, 18, 34); r('Y', B('80,26! 200,44 340,44 440,20! 470,34 430,60 390,104 330,112! 230,102 130,54!'), 5); r('R', E(478, 84, 27), 5); ink(O('548,166 594,246 628,330'), 4); ink(O('322,148 342,156 362,150'), 4); ink(O('398,140 418,148 438,140'), 4)
    at('flylegs', 0, 0, 1, 0, () => bold(() => { for (const t of ['-66,20 -126,46 -138,112', '-44,36 -88,72 -110,112', '4,36 18,92 -34,140']) { one('B', LIMB(t, [[15, 15, 10], [10, 8, 5]]), 5); const [x, y] = nums(t)[2]; ink(T([[x + 3, y], [x - 12, y + 12], [x - 32, y + 11]], [6, 5, 1.5]), 2, true) } }, 3))
    bold(() => { r('Y', B('-86,-20 -60,-66 -4,-60 40,-14 40,40 -10,72 -70,52')); r('B', B('-150,10 -146,-36 -108,-52 -74,-30 -70,14 -104,40')) }, 5); r('Y', E(-116, -10, 25, 28), 5); dot(-125, -9, 7, 10); ticks('-34,-36 -8,-8 22,24', 5, 32, 110); feeler('-120,-44 -190,-170 -290,-260', 5, 12); feeler('-104,-50 -130,-190 -200,-310', 5, 12); ink(O('-148,14 -190,34 -212,86 -196,140'), 6) })
  bold(() => { for (const [t, w, c] of [['1376,1560 1390,1460 1364,1376', 26, 'G'], ['1440,1560 1436,1490 1478,1410', 24, 'G']]) blade(c, t, w) }, 2)
}),
scene('stagbeetles', 'Stag Beetle Duel', () => {
  bg('G'); bold(() => { const oak = (x, y, k, rot, c, skip) => at('oak', x, y, k, rot, () => { const sh = B('0,150! -24,100 -80,110 -92,70 -56,46 -106,20 -108,-26 -56,-34 -84,-80 -50,-112 -22,-90 0,-150 22,-90 50,-112 84,-80 56,-34 108,-26 106,20 56,46 92,70 80,110 24,100'); ink(L('0,196 0,146'), 9); r(c, sh); ink(O('0,150 4,60 0,-150'), 5); short(PAGE_IN(x, y, k, rot), () => short(sh, () => { for (const f of [1, -1]) for (const [a, b] of [[70, 80], [16, 14], [-40, -74]]) if (f * a !== skip) ink(O([[0, a + 16], [f * 34, a - 2], [f * 70, b]]), 4) }, 20), 24) })
    oak(170, 90, 1.1, 60, 'O', 70); oak(620, 40, 1, -110, 'Y'); oak(1000, 1450, 1.1, 80, 'O'); oak(1370, 1420, 1.1, -30, 'Y'); oak(1400, 60, .9, 200, 'O') }, 2)
  // the log they stand on, seen from above
  const log = B('-40,230! 240,210 560,226 900,196 1230,212 1540,180! 1540,1330! 1200,1310 800,1336 400,1300 -40,1326!'); bold(() => r('B', log), 5)
  within(log, () => { for (const t of ['40,268 200,254 420,264 620,248', '1200,262 1310,250 1460,262', '40,420 100,404 200,412', '1370,900 1430,890 1476,896', '1330,1030 1400,1022 1470,1030', '40,1250 180,1236 300,1242', '620,1244 720,1250 830,1238', '880,1284 1000,1268 1120,1276', '1250,1190 1360,1180 1470,1166', '480,412 560,402 640,410', '1330,1100 1400,1092 1450,1098']) ink(O(t), 4); for (const [x, y] of [[540, 336], [1120, 1200]]) { r('S', E(x, y, 78, 40), 4); r('O', E(x, y, 42, 19), 4) } at('knot', 690, 1186, 1, 0, () => { r('S', E(0, 0, 66, 34), 4); r('O', E(0, 0, 36, 17), 4) }) })
  bold(() => { vleaf('34,650 128,584 244,488 330,346', 74, 'Y', 'O', 6); vleaf('860,1030 970,1072 1130,1068 1290,990', 76, 'O', 'Y', 6); vleaf('1236,868 1296,802 1376,772 1470,782', 48, 'Y', 'O', 4) }, 2)
  // a jaw: one antler that swells outwards, curves in and tapers to its point, with one tooth on the inside
  const jaw = (t, w, tooth) => meltWB([{ k: 24, s: [[ring(O(t)), w], [ring(O(tooth)), [16, 12, 2]]] }], 10, 5)
  const WIDE = jaw('62,-190 128,-246 172,-330 164,-420 112,-486 40,-500', [32, 31, 28, 24, 18, 12, 2], '150,-300 112,-310 78,-296'), SLIM = jaw('60,-190 112,-250 138,-330 122,-400 76,-440', [28, 26, 22, 16, 2], '130,-292 130,-300 130,-310')
  const beetle = (x, y, k, rot, c, c2, c3, jw) => at('stag', x, y, k, rot, () => {
    bold(() => { for (const f of [1, -1]) at('legs', 0, 0, [f, 1], 0, () => { const W = [[17, 24, 15, -.05], [12, 13, 14, .05], [7, 6, 5]]
      limb(c3, f > 0 ? '96,-84 220,-138 268,-226 312,-258' : '96,-84 214,-150 290,-214 340,-222', W, { bar: 0 }); limb(c3, f > 0 ? '118,30 240,20 306,92 348,120' : '118,30 236,40 290,120 324,158', W, { bar: 0 }); limb(c3, f > 0 ? '104,150 220,200 246,304 282,346' : '104,150 208,178 240,254 270,286', W, { bar: 0 }) }) }, 3)
    for (const f of [1, -1]) bodyWB(c3, f > 0 ? jw : F(jw), 23)
    bold(() => { const el = B('0,-8! 74,-20 130,4 148,90 142,196 110,284 56,334 0,346!'); r(c2, el); r(c2, F(el))
      for (const e of [el, F(el)]) within(e, () => { for (const x of [48, 96]) pairInk(O(`${x},-30 ${x + 12},110 ${x * .7},260 ${x * .2},350`), 5) })
      r(c, B('-116,-14! -142,-66 -130,-122! -70,-136 0,-130 70,-136 130,-122! 142,-66 116,-14! 0,4'))
      for (const f of [1, -1]) feeler(`${f * 98},-184 ${f * 126},-198 ${f * 150},-196 ${f * 176},-184`, 6, 12)
      r(c, B('-84,-130! -108,-174 -92,-222! -40,-212 0,-220 40,-212 92,-222! 108,-174 84,-130! 0,-120')) }, 6)
    r(c3, P('-34,-4 34,-4 0,64'), 5); pairInk(O('-104,-40 -60,-28 -20,-26'), 4); for (const f of [1, -1]) dot(f * 90, -174, 11, 15, f * -10); ink(O('-50,-190 0,-160 50,-190'), 5); pairInk(O('40,-112 74,-80 70,-50'), 5) })
  beetle(1058, 524, .95, 228, 'E', 'L', 'E', SLIM); beetle(410, 946, .95, 48, 'R', 'O', 'R', WIDE)
  const acorn = (x, y, k, rot) => at('acorn', x, y, k, rot, () => { r('S', B('-54,-10! -52,50 -24,92 0,110! 24,92 52,50 54,-10!')); ink(O('-26,20 -24,54 -10,80'), 4); const cup = B('-68,-6! -64,-50 -30,-74 0,-78 30,-74 64,-50 68,-6! 0,14'); r('B', cup); short(cup, () => { for (let j = 0; j < 3; j++) each(5, i => { const u = -60 + i * 28 + (j % 2) * 14, v = -14 - j * 21; ink(O([[u - 9, v - 7], [u, v + 3], [u + 9, v - 7]]), 4) }) }, 8); ink(O('0,-78 4,-104 20,-120'), 9) })
  bold(() => { acorn(1260, 1330, 1, 60); acorn(330, 170, .9, -50) }, 3)
}),
scene('treefrog', 'Red-eyed Tree Frog', () => {
  bg('U'); pen(4, () => { vleaf('-60,-60 200,80 400,260 470,520', 210, 'M', 'M', 7, { w: 4, full: true, clear: [[10, 110, 40]] })
    const rib = '1540,-40 1400,120 1180,260 960,330'; each(9, i => { for (const s of [1, -1]) { const { p, t: v } = along(rib, .1 + i * .1), a = Math.atan2(v[1], v[0]) / RAD + s * 52, l = 330 * Math.sin((i + 2.4) / 12 * Math.PI); r(i % 2 && i !== 7 ? 'G' : 'M', T([p, pol(...p, l * .5, a - s * 6), pol(...p, l, a + s * 8)], [3, 20, 24, 20, 11, 1], 0, 1, false), 4) } }); at('tip', 0, 0, 1, 0, () => r('G', T('965,330 900,344 840,330', [3, 20, 22, 14, 1], 0, 1, false), 4)); ink(O(rib), 8)
    vleaf('-60,1000 60,900 110,760 90,560', 100, 'M', 'M', 6, { w: 4, one: true, clear: [([x, y]) => x > 128 && y > 790] }) })
  const br = '-40,1236 400,1266 750,1266 1100,1278 1560,1222'; bold(() => { vleaf('1290,1290 1360,1360 1400,1450 1390,1560', 80, 'M', 'M', 5, { one: true }); vleaf('260,1300 210,1370 190,1450 210,1560', 74, 'M', 'M', 5, { one: true }); r('B', T(br, [80, 88, 82, 82, 62], 0, 1, false)) }, 4)
  bark(br, 60, 0, [.47]); each(24, i => { const u = (i + .3) / 24 * .97, h = 62 * [-.62, .5, -.1, .74, .2, -.4, .62][i % 7]; trim(O([0, .35, .7, 1].map((k, j) => { const { p, t: v } = along(br, Math.min(1, u + k * .062)), z = h + (j % 2 ? 6 : 0); return [p[0] - v[1] * z, p[1] + v[0] * z] })), [[210, 1200, 170], [300, 1200, 130], [488, 1262, 180], [980, 1262, 180], [1235, 1180, 180], [1370, 1150, 80], [708, 1270, 58], [665, 1310, 40]], 4) })
  bold(() => { ink(O('1474,1184 1468,1000 1380,720'), 10); at('stalkleaf', 0, 0, 1, 0, () => { r('G', LEAF('1464,1000 1420,944 1406,860', 27), 5) }); each(5, i => { const a = -90 + i * 144, c = [1372, 690]; r('P', PET(...c, a, 8, 92, 82, .62), 5); ink(L([pol(...c, 44, a), pol(...c, 70, a)]), 4) }); r('Y', E(1372, 690, 25), 5) }, 2)
  at('frog', 740, 776, 1.5, -2, () => {
    // a foot: the palm with the web between the roots of the toes, and a round pad on every toe
    const hand = (x, y, ps, wrist = []) => { one('O', [E(x, y - 6, 30, 26), ...wrist, ...ps.slice(1).map((b, i) => P([[x, y], ...[ps[i], b].map(q => [mix(x, q[0], .56), mix(y, q[1], .56)])])), ...ps.flatMap(([u, v]) => [T([[x, y], [mix(x, u, .5), mix(y, v, .45)], [u, v]], [15, 12, 13]), E(u, v, 25, 23)])], 6); for (const [u, v] of ps) ink(ARC(u, v, 13, 20, 160), 4) }
    bold(() => { for (const f of [1, -1]) at('hind', 0, 0, [f, 1], 0, () => { hand(334, 270, [[438, 258], [406, 318], [336, 326]]); r('G', B('322,60 376,110 384,190 352,270 318,290 290,244 296,140')); const th = B('130,250! 190,120 290,30 360,20 392,60 380,120 330,190 250,270 170,310!'); r('G', th); within(th, () => { for (const [a, b] of [['300,0 330,60 420,100', 26], ['240,50 280,120 360,170', 26], ['190,120 230,190 300,240', 24]]) r('Y', T(a, [b / 1.6, b / 1.4, b / 1.6], 0, 1, false), 5) }) })
      r('G', B('-170,-20! -224,90 -220,200 -160,290 0,312 160,290 220,200 224,90 170,-20!')); r('S', B('-120,20! -160,130 -140,230 -80,286 0,298 80,286 140,230 160,130 120,20!'), 5) }, 5)
    ink(O('-70,176 0,192 70,176'), 5); ink(O('-60,222 0,236 60,222'), 5); ink(O('-90,120 -60,130 -40,126'), 4); ink(O('90,120 60,130 40,126'), 4)
    bold(() => { for (const f of [1, -1]) at('arm', 0, 0, [f, 1], 0, () => { const X = f > 0 ? 160 : 166; hand(X, 322, f > 0 ? [[252, 312], [212, 352], [130, 356], [70, 324]] : [[258, 306], [222, 336], [138, 338], [78, 322]], [T([[166, 240], [164, 280], [X, 318]], [22, 20, 26])]); r('G', B('130,40! 216,50 246,112 238,172 216,224 186,272! 166,279 144,271! 146,220 146,150 116,100!')); at('spots', 0, 0, 1, 0, () => { for (const [u, v, z] of [[192, 122, 18], [196, 180, 17], [178, 232, 15]]) r('M', E(u, v, z, z * .88), 4) }) })
      one('G', [B('0,-236 90,-228 170,-190 240,-110 262,-40 226,26 130,74 0,90 -130,74 -226,26 -262,-40 -240,-110 -170,-190 -90,-228'), E(192, -186, 94, 90, 12), E(-192, -186, 94, 90, -12)], 7) }, 6)
    r('S', B('-246,4! -130,48 0,60 130,48 246,4! 220,34 130,78 0,94 -130,78 -220,34'), 5); ink(O('-250,-6 -130,44 0,56 130,44 250,-6'), 8)
    for (const f of [1, -1]) { r('R', E(f * 194, -190, 70), 6); ink(E(f * 194, -190, 17, 52), 2, true); ink(f > 0 ? ARC(194, -190, 50, 190, 240) : ARC(-194, -190, 50, 190, 240), 5); ink(E(f * 34, -96, 8, 11, f * 20), 2, true); ink(O([[f * 96, -196], [f * 112, -130], [f * 170, -96]]), 5) }
    for (const [x, y, a, b, q] of [[-10, -190, 30, 20, 10], [58, -158, 20, 14, -20], [-70, -150, 22, 16, 30], [196, -52, 20, 14, 30], [-190, -40, 24, 16, -30], [-140, -76, 15, 11, 0]]) r('M', E(x, y, a, b, q), 4) })
}),
scene('bumblebee', 'Bumblebee and Clover', () => {
  bg('K'); pen(4, () => { r('O', E(220, 230, 132)); land('Y', '-10,1010 300,960 760,1020 1160,950 1510,990') })
  const tri = (x, y, k, rot, c, bare) => at('tri', x, y, k, rot, () => each(3, i => at('leaflet', 0, 0, 1, [-96, 96, 0][i], () => { const page = PAGE_IN(x, y, k, rot + [-96, 96, 0][i]), p = B('0,0! 60,-60 104,-150 90,-220 40,-232 0,-210! -40,-232 -90,-220 -104,-150 -60,-60'); r(c, p); if (bare && i === 0) return; short(page, () => short(p, () => { for (const f of bare && i === 1 ? [1] : [1, -1]) { ink(O(`${f * 4},-104 ${f * 40},-122 ${f * 90},-116`), 4); ink(O(`${f * 4},-150 ${f * 40},-170 ${f * 84},-176`), 4) } ink(L('0,-60 0,-190'), 4) }, 20), 22) })))
  // a clover head, R round its middle: narrow pointed tubes that all rise from its foot; the upper ones lie behind
  const clover = (x, y, R, rot, rings, w, l) => at('clover', x, y, 1, rot, () => {
    for (const s of [1, -1]) r('G', LEAF([[0, R * .92], [s * R * .44, R * 1.0], [s * R * .9, R * 1.16]], R * .19), 5)
    const all = rings.flatMap(([q, n, a], j) => Array.from({ length: n }, (_, i) => [pol(0, 0, q * R, -90 + (n > 1 ? (i / (n - 1) - .5) * 2 * a : 0)), i + j])).sort((p, q) => p[0][1] - q[0][1])
    const tube = B([['0', 0], [w * .62, w * .7], [w, w * 1.9], [w * .7, l * .75], [w * .4, l], [-w * .4, l], [-w * .7, l * .75], [-w, w * 1.9], [-w * .62, w * .7]].map(([p, q], k) => { const v = [Number(p), q]; v.corner = k === 0 || k === 4 || k === 5; return v }))
    const lie = all.map(([[a, b]]) => { const t = Math.atan2(b - R * .95, a) + Math.PI / 2, m = ([x, y]) => [a + x * Math.cos(t) - y * Math.sin(t), b + x * Math.sin(t) + y * Math.cos(t)]; return { m, p: ring(tube).map(m) } })
    // the crease of a floret only where no other one covers it
    all.forEach(([[a, b], i], k) => { const free = [[0, .9], [.12, 1.7], [0, 2.5], [-.3, 1.5], [.4, 1.5], [.3, 2.4], [-.3, 2.4]].every(([x, y]) => !lie.slice(k + 1).some(o => inside(o.p, lie[k].m([x * w, y * w])))); at('floret', a, b, 1, Math.atan2(b - R * .95, a) / RAD + 90, () => { r(i % 2 ? 'P' : 'L', tube, 5); if (free) ink(O([[0, w * .9], [w * .12, w * 1.7], [0, w * 2.5]]), 4) }) })
    r('G', B([[-R * .3, R * .8], [0, R * .68], [R * .3, R * .8], [R * .2, R * 1.02], [0, R * 1.1], [-R * .2, R * 1.02]]), 5) })
  bold(() => { at('stalk', 0, 0, 1, 0, () => { r('G', T('470,1560 480,1480 462,1390', [19, 19, 18], 0, 1, false)); r('G', T('1122,1560 1116,1480 1096,1380', [18, 18, 17], 0, 1, false)) }); tri(800, 1470, .86, -4, 'M', true); tri(84, 1476, .86, -10, 'M'); tri(1436, 1476, .72, 6, 'M') }, 2)
  bold(() => clover(1086, 1220, 176, 5, [[1, 12, 128], [.66, 9, 124], [.36, 4, 100]], 36, 142), 3)
  bold(() => clover(460, 1150, 262, -3, [[1, 16, 128], [.7, 12, 120], [.38, 7, 104], [.06, 2, 40]], 38, 184), 4)
  at('bee', 745, 640, 1.1, -8, () => {
    const W = [[24, 27, 19], [18, 17, 13], [13, 11, 8]], wing = (t, c, draw, h) => { const p = B(t); bold(() => r(c, p), h); within(p, draw) }
    // the wings of the far side
    pen(5, () => wing('-10,-120! -20,-200 -10,-320 40,-430 120,-500 190,-490 200,-410 160,-300 100,-190 50,-110!', 'M', () => { const v = '20,-120 60,-280 150,-510'; ink(O(v), 4); rungs('-10,-120 -20,-200 -10,-320 40,-430 120,-500', v, [.36, .64]); rungs(v, '50,-110 100,-190 160,-300 200,-410 190,-490', [.72]) }, 2))
    // three far legs, thinner, each in the gap between two near ones
    const lean = q => W.map(v => v.map(z => z * q)); pen(5, () => { limb('S', '84,116 116,226 78,332 116,436', lean(.72), { w: 5 }); limb('S', '32,125 52,240 -30,310 -88,380', lean(.72), { w: 5 }); at('sixth', 0, 0, 1, 0, () => limb('S', '-68,122 -92,218 -166,268 -206,344', lean(.72), { w: 5 })) })
    const edge = (t, x) => [...fluff(t, 54, 13, false), ['L', x, 250], ['L', x, -240], ['Z']]
    // the abdomen: an egg that hangs down behind, with bands round it
    const ab = fluff('70,-120 180,-176 320,-174 450,-116 540,-14 572,84 552,156 470,200 340,208 200,184 80,120', 56, 13)
    bold(() => r('S', ab), 5)
    // bands from the tail to the front: the fur of each lies over the next
    const band = (c, x, k) => r(c, edge(`${x},-230 ${x + 44 * k},-110 ${x + 58 * k},20 ${x + 40 * k},130 ${x},250`, -60), 5)
    within(ab, () => { band('Y', 420, .95); band('B', 330, 1); band('Y', 236, 1); band('B', 146, 1) })
    // the near legs: the hind one with its basket of pollen
    bold(() => { limb('O', '106,114 216,206 158,344 196,424', [[40, 38, 28], [28, 39, 20], [15, 12, 9]], { bar: 0, bars: [[1, .9]] }); within(LIMB('106,114 216,206 158,344 196,424', [[40, 38, 28], [28, 39, 20], [15, 12, 9]]).flat(), () => ink(O('160,226 205,198 246,156'), 5)); r('Y', E(188, 277, 18, 38, 23), 5); limb('O', '-14,125 -18,232 -100,294 -138,362', lean(.84)); limb('O', '-112,108 -160,200 -228,242 -264,312', lean(.84)) }, 3)
    // tongue, head and feelers
    ink(T('-318,196 -328,220 -329,244', [7, 6, 4]), 2, true)
    bold(() => r('O', T('-286,118 -304,158 -318,200', [19, 17, 11]), 5), 2)
    const hd = B('-110,-90! -160,-128 -226,-130 -286,-96 -324,-34 -338,36 -332,100 -304,148 -262,172 -214,168 -160,150 -110,110!'); bold(() => r('B', hd), 5)
    within(hd, () => { r('Y', [...fluff('-350,-24 -290,-24 -262,-50 -210,-70 -160,-64 -100,-30', 40, -13, false), ['L', -100, -180], ['L', -350, -180], ['Z']], 5); r('S', B('-370,60! -322,60 -296,90 -286,130 -290,190! -370,190!'), 5) }); ink(hd, 6)
    r('E', E(-226, 42, 42, 74, 8), 5); ink(ARC(-230, 24, 27, 176, 262), 5)
    for (const t of ['-300,-46 -338,-130', '-268,-76 -290,-158']) ink(L(t), 9); for (const t of ['-338,-130 -380,-148 -426,-134 -460,-94', '-290,-158 -332,-192 -384,-190 -430,-158']) ink(T(t, [4.5, 4.5, 4, 3]), 2, true)
    // the thorax in its fur, over the necks of all the others
    const th = fluff('-154,10 -150,-80 -96,-150 0,-176 96,-148 150,-70 152,30 108,116 14,154 -84,140 -138,86', 56, 13); bold(() => r('Y', th), 5)
within(th, () => { r('B', edge('56,-240 84,-100 88,40 56,240', -220), 5); r('Y', edge('-56,-240 -76,-100 -72,40 -50,240', -220), 5) }); ink(th, 6)
    for (const [t, n] of [['-112,-60 -122,10 -108,70', 4], ['-10,-60 2,10 -6,80', 4], ['112,-40 116,20 100,70', 3]]) ticks(t, n, 28, -84)
    for (const [t, n] of [['236,-80 250,20 236,120', 4], ['330,-80 344,20 330,120', 4], ['500,-10 516,50 500,110', 3]]) ticks(t, n, 28, -84)
    // hind wing, then the fore wing, on their plate at the shoulder
    wing('40,-104! 160,-170 300,-214 430,-226 508,-190 500,-134 410,-90 260,-66 130,-54 70,-50!', 'M', () => { const v = ['60,-84 260,-150 520,-196', '70,-66 280,-100 520,-140']; v.forEach(t => ink(O(t), 4));  rungs(v[0], v[1], [.36, .58, .8]) }, 4)
    wing('-34,-112! 10,-190 110,-300 250,-390 390,-430 480,-416 500,-356 450,-286 350,-214 230,-150 120,-90 40,-50!', 'M', () => { const v = ['-20,-100 40,-190 170,-310 330,-390 520,-420', '0,-86 140,-214 310,-310 520,-370', '14,-80 160,-158 290,-230 400,-292 540,-384']; v.forEach(t => ink(O(t), 4)); rungs(v[0], v[1], [.3, .5, .72]); rungs(v[1], v[2], [.24, .44, .64]); }, 5)
    bold(() => r('B', E(2, -86, 52, 34, 36)), 4) })
}),
scene('butterflytrio', 'Butterfly Conservatory', () => {
  bg('M'); pen(4, () => { const A = q => ARCH(750 - 700 * q, 30 + 620 * (1 - q), 1400 * q, 1500, .96); r('K', A(1)); r('S', A(.93)); r('K', A(.8)); r('S', Q(-10, 1370, 1520, 200)) })
  pen(5, () => { each(7, i => r(i % 2 ? 'O' : 'S', Q(-10 + i * 218, 1428, 218, 90))); r('B', Q(-10, 1384, 1520, 44)) })
  // palms at the back
  const palmy = (x, y, k, f) => at('palm', x, y, [k * f, k], 0, () => { r('B', T('0,60 0,0', [24, 22], 0, 1, false), 5); for (const [t, w] of [['0,0 -90,-50 -220,30', 40], ['0,58 2,52 4,46', 3], ['0,0 -70,-140 -200,-170', 42], ['0,0 80,-140 200,-160', 42], ['0,0 -6,-130 30,-260', 42]]) { const p = LEAF(t, w); r('G', p, 5); if (w < 9) continue; short(p, () => ink(O(t), 4), 26); short(p, () => each(5, i => { for (const s of [1, -1]) { const { p: q, t: v } = along(t, .2 + i * .12), h = w * wide(.2 + i * .12); ink(L([q, [q[0] + v[0] * 18 - v[1] * h * s, q[1] + v[1] * 18 + v[0] * h * s]]), 4) } }), 14) } })
  palmy(118, 1226, 1.06, 1); bold(() => at('palmpot', 118, 1392, 1, 0, () => { r('O', P('-66,-116 66,-116 48,0 -48,0'), 6); r('O', RR(-80, -152, 160, 42, 12), 6) }), 3)
  const open = (x, y, k, rot, sq, c, c2, c3) => at('open', x, y, k, rot, () => { for (const f of [-1, 1]) at('wing', 0, 0, [f * (f > 0 ? sq : 1), 1], 0, () => {
      const h = c3 ? B('8,10! 130,10 226,56 262,130 230,196 190,214! 176,262 140,300 122,250! 80,226 40,150!') : B('8,10! 130,20 240,70 280,160 230,240 130,250 60,160!'), w = c3 ? B('8,-40! 80,-160 190,-262 300,-300 340,-270 336,-190 312,-110 270,-40 200,10 100,28 12,20!') : B('8,-40! 90,-150 200,-238 280,-262 326,-240 326,-190 306,-130 322,-64 300,-14 240,4 130,28 12,20!')
      bold(() => r(c3 ? c : 'R', h), 4); 
      if (c3) { within(h, () => { r(c2, B('150,-20! 176,60 160,150 110,200 90,320! 400,320! 400,-20!'), 5); ink(O('168,118 230,132 300,146'), 5); ink(O('14,24 80,70 168,118'), 5) }); ink(h, 5) } else { r(c2, E(168, 142, 58, 54), 5); ink(E(172, 146, 24, 22), 4); ink(h, 5) }
      bold(() => r(c, w), 4)
      if (c3) { within(w, () => { r(c2, B('150,-320! 214,-200 226,-90 190,60! 400,60! 400,-320!'), 5); for (const t of ['214,-176 280,-196 370,-230', '220,-70 280,-76 360,-80']) ink(O(t), 5); for (const t of ['16,-24 114,-104 218,-176', '16,0 110,-28 222,-66']) ink(O(t), 5) }); ink(w, 5) } else { r(c2, E(236, -156, 50, 46, -30), 5); ink(E(240, -158, 21, 19), 4); within(w, () => { at('panel', 0, 0, 1, 0, () => r('R', P([pol(8, -30, 20, -15), pol(8, -30, 450, -15), pol(8, -30, 450, 3), pol(8, -30, 20, 3)]), 4)); for (const a of [-15, 3]) ink(L([pol(8, -30, 20, a), pol(8, -30, 450, a)]), 4) }); ink(w, 5) } })
    // the body from above: hind body in rings, chest, round head with its eyes
    const u = c3 ? 1.45 : 1.2; at('body', 0, 0, u, 0, () => { bold(() => { r('B', B('-22,30! -24,90 0,176 24,90 22,30!')); r('Y', B('0,-66 26,-46 32,-6 22,34 0,42 -22,34 -32,-6 -26,-46')); r('B', E(0, -86, c3 ? 33 : 30, c3 ? 29 : 27)) }, 4); each(2, i => ink(O([[-13 + i * 4, 78 + i * 34], [0, 83 + i * 34], [13 - i * 4, 78 + i * 34]]), 4)); for (const f of [1, -1]) { dot(f * (c3 ? 29 : 15), c3 ? -94 : -86, c3 ? 8 : 5.5, c3 ? 11 : 8); c3 || ink(O([[f * 10, -46], [f * 13, -14], [f * 8, 18]]), 4) } }); feeler([[-10, -110 * u], [-34, -110 * u - 64], [-88, -110 * u - 100]], 5, 9); feeler([[10, -110 * u], [34, -110 * u - 64], [88, -110 * u - 100]], 5, 9) })
  open(400, 372, .92, -24, .74, 'O', 'Y'); open(1246, 288, .68, 15, .78, 'P', 'Y', 1)
  // the hibiscus and the large one that drinks from it
  bold(() => { at('budstalk', 0, 0, 1, 0, () => r('G', T('540,1300 650,1338 700,1412 728,1362', [15, 15, 15, 14]), 5)); ink(O('440,1560 450,1460 430,1300'), 14); vleaf('400,1516 560,1464 730,1458 900,1514', 64, 'G', 'M', 6, { tooth: .14 }); vleaf('480,1512 310,1450 160,1446 20,1494', 58, 'M', 'G', 6, { tooth: .14 })
    at('bud', 734, 1334, .8, 12, () => { r('P', B('0,-140! 44,-70 34,10 0,30 -34,10 -44,-70')); ink(O('0,-140 14,-70 0,10'), 4); r('G', B('-44,-30! -20,-10 0,-50! 20,-10 44,-30! 30,40 0,56 -30,40')) }) }, 3)
  bold(() => at('hibiscus', 436, 1240, 1, 0, () => { each(5, i => at('petal', 0, 0, 1, i * 72 - 14, () => { const p = B('0,0! 60,-50 128,-130 116,-206 50,-232 0,-214 -60,-226 -112,-190 -110,-120 -50,-40'); r(i % 2 ? 'P' : 'R', p); ink(O('10,-60 26,-120 24,-190'), 4); ink(O('-14,-60 -40,-110 -50,-180'), 4); ink(O('0,-60 -6,-130 -10,-170'), 4) })); r('B', NG(0, 0, 40, 10)); r('Y', T('0,0 -76,-40 -158,-62', [17, 16, 22])) }), 3); each(5, i => dot(...[[274, 1168], [292, 1172], [270, 1186], [288, 1192], [306, 1186]][i], 5))
  at('owl', 622, 950, 1.14, 0, () => {
    // each wing grows from its root u; the veins run from there, between them the edge swings out
    const wing = (t, u, v, as, dip, m, back) => { const p = ring(B(t)), at = (a, d) => pol(...u, reach(p, ...u, a) - d, a), rim = d => as.flatMap((a, i) => { const e = at(a, d + (i && i < as.length - 1 ? dip : 0)); e.corner = d < 1; return i < as.length - 1 ? [e, ...[.28, .72].map(s => at(mix(a, as[i + 1], s), d))] : [e] }), out = B([...nums(v).map((q, i) => { q.corner = !i; return q }), ...rim(0), ...nums(back)]); return { out, rim: rim(m), at } }
    const wa = [-68, -59, -50, -41, -32], fw = wing('0,-30! 26,-210 116,-374 246,-476 334,-484 406,-400 428,-296 404,-180! 240,-60', [0, -30], '0,-30 14,-180 60,-300', wa, 16, 64, '340,-120 200,-60'), ha = [-37, -24, -12, 0, 12, 25, 38], hw = wing('0,-14! 120,-160 262,-246 400,-256 516,-186 564,-46 526,92 416,176 290,186 170,136 70,54!', [10, -10], '0,-14 90,-134 200,-218', ha, 20, 66, '170,136 70,54')
    shank('-60,30 -120,74 -124,126 -156,146', 9); shank('-34,44 -80,102 -76,156 -102,184', 9); shank('0,48 -30,114 -22,168 -46,202', 9); bold(() => { const t = T('10,10 80,96 150,160 228,204', [38, 42, 33, 9]); r('B', t); within(t, () => each(6, i => ink(O([[76 + i * 28, 20 + i * 26], [66 + i * 28, 90 + i * 20], [24 + i * 28, 130 + i * 20]]), 4))) }, 4)
    bold(() => r('Y', fw.out), 5); within(fw.out, () => { r('R', B([...fw.rim.map((q, i) => i && i < fw.rim.length - 1 ? [...q] : fw.at(i ? wa.at(-1) + 3 : wa[0] - 4, -14)).map((q, i, l) => { q.corner = !i || i === l.length - 1; return q }), ...[[620, -300], [520, -640], [200, -640]].map(q => { q.corner = true; return q })]), 5); for (const a of [...wa.slice(1, -1), -27]) ink(L([pol(0, -30, 60, a), fw.at(a, -10)]), 5) }); ink(fw.out, 6)
    each(3, i => r('S', E(...fw.at((wa[i + 1] + wa[i + 2]) / 2 - (i ? 0 : 1), 38), 14, 18, [-10, 0, 20][i]), 4)); r('O', B('56,-150! 70,-230 124,-310 170,-320 176,-270 130,-190!'), 5)
    bold(() => r('Y', hw.out), 5); within(hw.out, () => { r('R', B([...hw.rim.map((q, i) => i && i < hw.rim.length - 1 ? [...q] : hw.at(i ? ha.at(-1) + 4 : ha[0] - 3, -14)).map((q, i, l) => { q.corner = !i || i === l.length - 1; return q }), ...[[500, 460], [900, 300], [900, -460], [420, -520]].map(q => { q.corner = true; return q })]), 5); for (const a of ha.slice(1, -1)) ink(L([pol(10, -10, 60, a), hw.at(a, a ? -10 : 19)]), 5) }); ink(hw.out, 6)
    each(6, i => { const a = (ha[i] + ha[i + 1]) / 2; r('S', E(...hw.at(i < 5 ? a : a - 2, i < 5 ? 34 : 38), 14, i < 5 ? 22 : 17, a), 4) })
    r('O', B('50,-24! 100,-80 170,-116 212,-100 216,-50 180,-14 110,-4!'), 5)
    r('O', E(356, -22, 92, 88), 5); r('B', E(360, -22, 66, 63), 5); r('S', E(366, -24, 36), 5); dot(370, -22, 17)
    bold(() => { r('B', B('58,-8 38,-50 -14,-66 -68,-54 -94,-10 -72,42 -20,58 36,44')); r('B', E(-140, -20, 56, 54)) }, 4)
    r('S', E(-152, -26, 31, 34), 5); ink(bitten(E(-158, -24, 16, 20), [-150, -38, 8]), 2, true); for (const [t, n] of [['-60,-46 -14,-58 34,-44', 5], ['-76,-14 -20,-22 44,-8', 6], ['-64,24 -14,20 40,24', 5]]) ticks(t, n, 24, 70); feeler('-146,-66 -180,-154 -234,-200', 5, 11); feeler('-122,-66 -130,-168 -166,-240', 5, 11); feeler('-168,26 -200,62 -212,102 -200,136', 6, 5) })
  const plant = (x, k, ts, c) => at('plant', x, 1392, k, 0, () => { for (const [t, w, q] of ts) { r(q, LEAF(t, w), 5); ink(O(t.split(' ').slice(0, 3).join(' ')), 4) } r(c, P('-80,-130 80,-130 58,0 -58,0'), 6); r(c, RR(-96, -168, 192, 48, 14), 6) })
  bold(() => { at('bowl', 960, 1392, 1, 0, () => { for (const [x, y, a, b, c] of [[-80, -112, 50, 50, 'M'], [80, -112, 50, 50, 'M'], [0, -122, 54, 66, 'G']]) { r(c, E(x, y, a, b), 6); for (const f of [-.55, 0, .55]) ink(O([[x + f * a * .7, y - b * .8], [x + f * a * 1.3, y - b * .2], [x + f * a * 1.2, y + b * .5]]), 4) } r('O', B('-140,-84! -120,-30 -84,0! 84,0! 120,-30 140,-84!'), 6); r('O', RR(-150, -100, 300, 30, 10), 6) }); plant(1310, 1, [['-24,-150 -96,-206 -172,-200', 30, 'G'], ['24,-150 96,-206 172,-200', 30, 'G'], ['-16,-150 -56,-236 -108,-280', 32, 'M'], ['16,-150 56,-236 108,-280', 32, 'M'], ['0,-150 6,-230 0,-290', 36, 'G']], 'R') }, 3)
}),
scene('chrysalis', 'Chrysalis Branch', () => {
  bg('K')
  const br = '-40,190 300,160 700,210 1100,180 1560,50'
  bold(() => { vleaf('356,120 260,58 130,44 -50,78', 56, 'G', 'M', 5, { one: true, stalk: '400,170' }); vleaf('770,150 850,70 960,40 1080,70', 62, 'M', 'G', 6, { stalk: '720,210' }); vleaf('1370,190 1440,280 1450,400 1390,530', 76, 'G', 'M', 6, { stalk: '1330,110' }) }, 2)
  bold(() => r('B', T(br, [58, 54, 50, 44, 36], 0, 1, false)), 4); bark(br, 46, 15, [.3])
  at('stages', 10, 20, .9, 0, () => {
  // silk pads on the underside of the branch
  const pad = (x, y, w) => { r('M', B([[x - w, y - 6], [x - w * .7, y - 26], [x, y - 32], [x + w * .7, y - 26], [x + w, y - 6], [x + w * .6, y + 20], [x, y + 30], [x - w * .6, y + 20]]), 5); for (const f of [-.6, 0, .6]) ink(L([[x + w * f, y - 14], [x + w * f * .6, y + 10]]), 4) }
  bold(() => { pad(196, 226, 74); pad(630, 256, 66); pad(910, 262, 66) }, 2)
  // the caterpillar that hangs in a J, soon to change: its last feet hold the silk
  const j = '196,300 148,400 136,530 192,642 300,660 372,582', J = T(j, [34, 52, 58, 58, 54, 40], 0, 1)
  const leg = (u, a, b) => { const { p, t: v } = along(j, u); return [a, b].map(q => [p[0] + v[1] * q, p[1] - v[0] * q]) }
  // its claspers reach up over the silk and grip it; stubby feet all along the inner side, and behind the head three pointed legs
  bold(() => { one('E', [T('180,336 152,308 146,280 160,252', [20, 20, 18, 14])], 5); one('E', [T('212,336 240,308 246,280 232,252', [20, 20, 18, 14])], 5); each(3, i => r('E', T(leg(.17 + i * .098, 36, 88), [21, 18]), 5)); at('foot4', 0, 0, 1, 0, () => r('E', T(leg(.464, 36, 86), [20, 18]), 5))
    for (const t of ['230,612 234,590 246,574', '258,620 260,597 271,581', '288,614 287,592 296,576']) ink(T(t, [8, 6, 2]), 2, true)
    at('head', 400, 546, 1.1, 6, () => { feeler('-6,-40 2,-90 -16,-126', 6, 5); feeler('26,-36 42,-80 32,-120', 6, 5); r('E', B('-52,20! -54,-24 -26,-54 18,-54 50,-28 52,16 22,46 -18,46'), 5) }); r('Y', J, 5) }, 4)
  at('face', 400, 546, 1.1, 6, () => { dot(2, -26, 7, 9); dot(32, -16, 6, 8); ink(O('20,8 34,6 44,-4'), 5) })
  within(J, () => each(9, i => { const { p, t: v } = along(j, .1 + i * .096), h = 90; ink(O([[p[0] - v[1] * h, p[1] + v[0] * h], [p[0] + v[0] * 12, p[1] + v[1] * 12], [p[0] + v[1] * h, p[1] - v[0] * h]]), 6) }))
  each(6, i => { const { p, t: v } = along(j, .148 + i * .096); ink(E(p[0] - v[1] * 26, p[1] + v[0] * 26, 9), 4) })
  // the green chrysalis
  at('jade', 630, 238, [.87, .96], 0, () => { bold(() => { ink(T('0,34 0,70', [9, 12]), 2, true); const p = B('0,56 40,70 70,130 116,200 134,280 118,360 70,440 24,500 0,520 -24,500 -70,440 -118,360 -134,280 -116,200 -70,130 -40,70'); r('G', p); within(p, () => { r('M', B('-160,216! -80,240 0,244 80,240 160,216! 120,420 50,500 0,530! -50,500 -120,420'), 5); r('S', B('-160,176! -60,200 60,200 160,176! 160,226! 60,252 -60,252 -160,226!'), 5); for (const f of [1, -1]) for (const t of ['0,254 0,400 0,524', '40,253 64,370 30,500', '84,247 106,320 104,410']) ink(O(t.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [a * f, b] })), 4); for (const y of [106, 152]) ink(O(`-120,${y - 10} 0,${y + 8} 120,${y - 10}`), 4) }) }, 5); each(5, i => dot(-84 + i * 42, [209, 222, 226, 222, 209][i], 8)) })
  // the empty case: thin, torn open below
  at('case', 910, 238, 1, 0, () => { bold(() => { ink(T('0,34 0,70', [9, 12]), 2, true); r('S', B('0,56 40,68 74,130 96,200 98,280 84,350! 50,364 26,346 0,370! -28,350 -52,366 -84,350! -98,280 -96,200 -74,130 -40,68'), 5) }, 5)
    r('E', B('-84,346! -60,316 0,304 60,316 84,346! 50,362 26,344 0,368! -28,348 -52,362'), 5); for (const y of [104, 142]) ink(O(`${-60 - (y - 104) * .5},${y - 6} 0,${y + 10} ${60 + (y - 104) * .5},${y - 6}`), 4); ink(O('-94,206 0,228 94,206'), 5); each(3, i => dot(-46 + i * 46, [198, 206, 198][i], 7)); ink(O('-52,250 -56,280 -46,304'), 4); ink(O('0,246 4,270 0,290'), 4); ink(O('52,250 58,280 48,304'), 4) })
  })
  // a leafy spray hangs down beside the empty case
  at('spray', 0, 0, 1, 0, () => bold(() => { ink(O('1010,238 1050,300 1070,380'), 10); vleaf('1060,326 1140,314 1230,346 1290,420', 54, 'G', 'M', 6); vleaf('1070,380 1072,446 1044,524 974,582', 50, 'M', 'G', 5) }, 2))
  // the new butterfly on its first flight: wings wide open, seen from above
  at('flower', 0, 0, 1, 0, () => {
    bold(() => { ink(O('60,1560 110,1420 130,1280'), 12); vleaf('96,1476 170,1428 260,1410 350,1450', 52, 'G', 'M', 6); vleaf('110,1430 50,1350 -20,1320 -110,1330', 62, 'M', 'G', 5, { clear: [[136, 1220, 142]] })
      ink(O('1400,1560 1380,1440 1390,1280'), 12); vleaf('1384,1474 1300,1416 1200,1412 1096,1476', 54, 'M', 'G', 6); vleaf('1386,1456 1440,1384 1500,1354 1580,1364', 56, 'G', 'M', 5) }, 3)
    bold(() => { bloom(136, 1220, 116, 7, 'P', 'P', 'Y', { flat: .94, rot: 10, wide: 1.1, heart: 0 }); for (const [a, l] of [[-122, 120], [-58, 120], [-90, 136]]) r('P', PET(1390, 1290, a, 0, l, 66, .45), 5); at('sepals', 1390, 1290, 1, 0, () => r('G', B('-46,-42! -20,-26 0,-50! 20,-26 46,-42! 32,4 0,20 -32,4'), 5)) }, 3)
  })
  at('newborn', 770, 1040, 1.02, -9, () => {
    const hind = '14,-10! 130,20 260,40 380,40! 422,120 418,222 372,316 298,372 212,382 130,336 58,226 12,110!', fore = '14,-70! 90,-190 240,-300 420,-366 548,-356 566,-250 510,-110 430,0 370,56! 240,60 120,40 12,20!'
    const both = f => { for (const m of [1, -1]) at('side', 0, 0, [m, 1], 0, f) }
    both(() => { bold(() => r('B', B(hind)), 5)
      for (const t of ['56,40! 140,56 196,96! 176,170 140,196! 84,150!', '210,66! 350,72! 374,134! 222,112!', '218,132! 374,158! 362,226! 202,178!', '192,198! 346,246! 296,304! 162,214!', '146,226! 268,320! 214,344! 116,218!']) r('O', B(t), 5)
    })
    both(() => { bold(() => r('B', B(fore)), 5)
      for (const t of ['56,-70! 150,-190 290,-256! 306,-190 270,-110! 70,-34!', '314,-262! 390,-298 440,-302! 440,-240 330,-196!', '330,-174! 450,-220! 440,-150 298,-112!', '290,-92! 412,-122! 380,-52 262,-46!', '248,-28! 380,-32! 330,24! 232,26!', '66,-14! 226,-32! 208,24! 80,8!']) r('O', B(t), 5)
      for (const [x, y] of [[506, -314], [510, -254], [486, -186], [458, -98]]) r('S', E(x, y, 19, 21, -30), 5) })
    bold(() => { for (const m of [1, -1]) feeler(`${12 * m},-150 ${44 * m},-240 ${110 * m},-300`, 6, 13)
      const ab = T('0,20 2,140 0,280', [34, 36, 16]); r('E', ab, 5); within(ab, () => { for (const y of [76, 146]) r('Y', Q(-60, y, 120, 38), 5) }); ink(ab, 6)
      r('E', fluff('0,-112 40,-90 52,-30 42,30 0,52 -42,30 -52,-30 -40,-90', 42, 9), 5); r('E', E(0, -138, 34, 32), 5) }, 4)
    dot(-20, -146, 9, 12); dot(20, -146, 9, 12); ticks('-22,-70 22,-70', 3, 22, 90); ticks('-28,-20 28,-20', 4, 22, 90)
  })
}),
scene('damselflies', 'Damselflies on Reeds', () => {
  bg('S'); pen(4, () => { r('Y', E(490, 176, 128)); land('G', '-10,980 260,950 700,985 1150,945 1510,970'); land('U', '-10,1070 400,1060 1000,1080 1510,1065') })
  for (const [x, y, q] of [[1080, 1200, 120], [412, 1446, 104]]) for (const k of [1, .6]) pen(4, () => ink(E(x, y, q * k, q * k * .26), 4))
  // a wing on its stalk along +x, 620 long: long veins, cross veins, the dark mark near the tip
  const wing = (x, y, rot, c, c2, k = 1, far = false) => at('wing', x, y, k, rot, () => { const p = B('0,-11! 90,-15 200,-42 360,-64 500,-68 590,-48 624,-4 602,36 520,56 380,54 220,36 90,14 0,11!'); bold(() => r(c, p), 4); within(p, () => { const a = '0,-1 90,-3 220,-18 400,-32 640,-34', b = '176,-11 230,2 300,8 420,10 650,4', u = '60,-14 90,-15 200,-42 360,-64 500,-68 620,-50', l = '60,12 90,14 220,36 380,54 520,56 640,20'
    if (far === 1) return crosswA(u, l, [230, 350, 470], -14, 7); if (far === 2) { const m = '0,0 200,-4 420,2 650,-4'; ink(O(m), 4); r(c2, P([[500, -90], [566, -90], [560, atXwA(m, 560)], [494, atXwA(m, 494)]]), 4); crosswA(u, m, [400], -8); crosswA(m, l, [250, 350, 450], -14); return } ink(O(a), 4); if (far) { crosswA(u, a, [240, 330, 420, 510], -8); return } ink(O(b), 4); r(c2, P([[506, -90], [572, -90], [564, atXwA(a, 564)], [498, atXwA(a, 498)]]), 4); crosswA(u, a, [230, 320, 410], -8); crosswA(a, b, [290, 380, 470], 8); crosswA(b, l, [250, 340, 430, 520], -14) }) })
  const tail = (t, us, w, c, c2, k = 5) => { const n = w.length - 1; each(n, i => { const a = along(t, us[i]), b = along(t, us[i + 1]), q = (p, s, h, d = 0) => [p.p[0] - p.t[1] * s * h + p.t[0] * d, p.p[1] + p.t[0] * s * h + p.t[1] * d], z = [q(a, 1, w[i]), q(b, 1, w[i + 1]), q(b, 0, 0, 10), q(b, -1, w[i + 1]), q(a, -1, w[i]), q(a, 0, 0, i ? 10 : 0)]; for (const j of [0, 1, 3, 4]) z[j].corner = true; r(i % 2 ? c2 : c, B(z), k) }) }
  // the far one, from above, in flight: two pairs of wings from the upper sides of the thorax
  at('second', 1140, 232, .57, 34, () => {
    for (const f of [1, -1]) for (const t of ['54,56 104,92 112,150 142,178', '34,104 74,160 76,222 102,250']) shank(t.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [a * f, b] }), 10)
    for (const f of [1, -1]) at('wings', 0, 0, [f, 1], 0, () => { wing(44, -14, 24, 'K', 'Y', .84, 1); wing(44, -64, 2, 'K', 'Y', .84, 1) })
    bold(() => { ink(T('-20,560 -26,590 -30,610', [9, 7, 2]), 2, true); tail('0,110 6,260 0,420 -20,572', [0, .32, .55, .76, 1], [32, 27, 27, 30, 22], 'E', 'O', 6); r('O', B('-34,-140! -62,-120 -78,-60 -76,10 -56,80 -32,124! 0,134 32,124! 56,80 76,10 78,-60 62,-120 34,-140! 0,-148'), 6); r('E', B('-22,-142! -28,-60 -20,40 0,96! 20,40 28,-60 22,-142! 0,-146'), 6)
      r('O', B('-62,-242! -30,-256 0,-252 30,-256 62,-242! 66,-196 50,-154 20,-140 0,-138 -20,-140 -50,-154 -66,-196'), 6); pair('R', E(92, -206, 50, 56, 14), 6) }, 6) })
  // a young cattail in the middle of the pond
  pen(5, () => { r('G', T('412,1446 410,1340 398,1220', [17, 16, 15], 0, 1, false)); r('S', T('391,1062 389,1040', [11, 4])); r('B', TR(RR(-34, -96, 68, 192, 34), 394, 1160, -4)); for (const [x, y] of [[382, 1100], [404, 1134], [384, 1166], [406, 1200]]) ink(L([[x, y], [x + 3, y + 26]]), 4)
    at('sheath', 0, 0, 1, 0, () => blade('G', '434,1452 440,1386 456,1300 506,1210', 21))
    // two more on the right, and a bud on a pad of its own, fill the corner under the long body
    const reedmace = (x, y, h, t) => at('reedmace', 0, 0, 1, 0, () => { r('G', T(t, [17, 16, 15], 0, 1, false)); ink(L([[x - 2, y - h / 2], [x - 5, y - h / 2 - 44]]), 7); r('B', TR(RR(-35, -h / 2, 70, h, 35), x, y, -3)); each(3, i => ink(L([[x - 12 + i % 2 * 22, y - h * .28 + i * h * .2], [x - 10 + i % 2 * 22, y - h * .28 + i * h * .2 + 26]]), 4)) })
    reedmace(1444, 980, 230, '1420,1540 1440,1300 1450,1080'); reedmace(1252, 1290, 170, '1240,1540 1252,1440 1256,1360') })
  bold(() => at('budpad', 1107, 1428, 1, 0, () => { r('G', E(0, 0, 102, 30)); for (const [a, l, w, c] of [[-140, 78, 44, 'S'], [-40, 78, 44, 'S'], [-90, 104, 56, 'P']]) r(c, PET(0, 8, a, 0, l, w, .5), 5) }), 2)
  // the reed the large one holds, with its leaves
  const reed = '250,1560 234,1240 220,900 208,500 226,-40'
  bold(() => { r('G', B('250,1290! 160,1120 90,900 -40,760! 0,960 80,1180 250,1430!')); r('G', B('222,470! 170,300 80,170 -40,90! -40,190 40,260 120,380 222,575!')); r('G', T(reed, [36, 35, 33, 31, 28], 0, 1, false)) }, 3)
  ink(O('-30,800 80,990 200,1290'), 4); ink(O('-40,130 90,250 164,396'), 4); for (const [x, y] of [[230, 760], [246, 1300]]) { within(T(reed, [36, 35, 33, 31, 28], 0, 1, false), () => ink(O([[x - 60, y - 14], [x, y + 12], [x + 60, y - 14]]), 5)); ink(O([[x - 16, y + 32], [x, y + 35], [x + 16, y + 32]]), 5) }
  // the large one, from the side: X, Y its middle, the axis of the body falling by 30 degrees
  const X = 590, Y = 640, A = 30, g = (x, y) => [X + x * Math.cos(A * RAD) - y * Math.sin(A * RAD), Y + x * Math.sin(A * RAD) + y * Math.cos(A * RAD)]
  const legs = [[16, 19, 13], [12, 12, 9], [9, 8, 6]]
  at('farleg', 0, 0, 1, 0, () => bold(() => limb('E', [[470, 612], [374, 648], [300, 574], [240, 548]], legs), 1))
  bold(() => { limb('E', [g(-60, 40), [404, 772], [322, 730], [240, 716]], legs); limb('E', [g(-10, 60), [474, 880], [370, 892], [240, 876]], legs) }, 1)
  bold(() => { limb('E', [g(-6, 50), [476, 966], [352, 1012], [232, 1000]], legs); limb('E', [g(-60, 50), [392, 836], [314, 812], [232, 806]], legs); limb('E', [g(-84, 62), [384, 716], [306, 640], [232, 612]], legs) }, 3)
  at('big', X, Y, 1, A, () => { wing(84, -112, -27, 'K', 'Y', 1.12); wing(100, -108, 5, 'K', 'Y', 1.16); wing(64, -112, -10, 'K', 'Y', 1.16) })
  at('body', X, Y, 1, A, () => {
    const t = '80,-2 330,-22 600,-10 850,40', e = along(t, 1)
    for (const s of [1, -1]) ink(TR(B('-9,-8! 9,-8! 12,18 2,46! -10,16'), e.p[0], e.p[1] + s * 9, -80 + s * 10, 1), 2, true)
    bold(() => { tail(t, [0, .2, .33, .46, .58, .7, .81, .92, 1], [40, 30, 25, 24, 24, 25, 28, 34, 24], 'U', 'E') }, 5)
    const th = B('-150,-56! -90,-104 0,-128 84,-128 128,-92! 134,-40 116,24! 60,64 -20,98 -96,86! -146,44 -164,-6')
    bold(() => { r('E', B('-222,-44! -186,-64 -146,-56! -134,0 -146,48! -186,48 -218,30!')); r('U', th) }, 5)
    within(th, () => { r('K', B('-60,-140! 10,-140! -40,0 -60,130! -120,110! -96,0'), 5); r('E', B('44,-150! 90,-150! 50,-20 20,120! -26,120! 4,0'), 5) })
    // the head: a broad face with a large round eye at its side
    bold(() => { r('U', B('-226,-62! -262,-86 -306,-74 -338,-34 -344,10 -326,44 -290,58 -240,44! -212,0')); r('R', E(-262, -14, 50, 56, 8)) }, 5)
    ink(ARC(-264, -16, 33, 190, 280), 4); ink(O('-330,14 -316,26 -306,46'), 4); feeler('-316,-66 -344,-92 -384,-96', 6, 2); feeler('-300,-76 -318,-112 -352,-132', 6, 2) })
  // the pond in front: a lily, pads, blades
  bold(() => { r('G', E(720, 1390, 260, 62)); at('lily', 730, 1376, 1.1, 0, () => { for (const [a, l, w, c] of [[-168, 128, 54, 'S'], [-12, 128, 54, 'S'], [-140, 140, 62, 'P'], [-40, 140, 62, 'P'], [-112, 150, 64, 'S'], [-68, 150, 64, 'S'], [-90, 132, 62, 'P']]) r(c, PET(0, 26, a, 0, l, w, .55), 5) }) }, 2)
  bold(() => { for (const [t, w, c] of [['1330,1560 1360,1420 1350,1300 1300,1180', 36, 'G'], ['1450,1560 1430,1420 1450,1240 1540,1100', 38, 'G'], ['60,1560 80,1450 60,1360 0,1270', 34, 'G']]) blade(c, t, w) }, 2)
}),
scene('snailgarden', 'Three Snails after Rain', () => {
  bg('K'); pen(4, () => { for (const [q, c] of [[738, 'R'], [660, 'Y'], [582, 'M'], [504, 'K']]) r(c, E(856, 1120, q)); for (const [t, w] of [['1440,1140 1420,800 1480,520', 28], ['1330,1140 1350,860 1290,640', 24]]) blade('G', t, w); land('M', '-10,880 130,905 330,990 760,1040 1200,990 1510,1020') })
  bold(() => { vleaf('560,-60 620,60 710,140 850,170', 90, 'G', 'M', 6); vleaf('1560,-30 1400,110 1240,190 1070,210', 110, 'M', 'G', 7) }, 2)
  const tear = (x, y, z) => { r('U', B([[x, y], [x + z * .7, y + z * 1.3], [x + z * .86, y + z * 2], [x, y + z * 2.8], [x - z * .86, y + z * 2], [x - z * .7, y + z * 1.3]].map((p, i) => { p.corner = !i; return p })), 5); ink(O([[x - z * .45, y + z * 1.8], [x - z * .3, y + z * 2.25], [x, y + z * 2.4]]), 4) }
  tear(852, 176, 34); tear(1070, 216, 32); tear(960, 330, 28); tear(1330, 340, 28)
  // the shell: a closed outline on the back; its mouth lies against the neck, from there the spiral runs in
  const shell = (x, y, q, cs, kind, cells) => { const R = a => q * (1 + .13 * Math.exp(-(((a - 155) / 46) ** 2))), out = P(steps(0, 360, 72).slice(0, -1).map(a => pol(x, y, R(a), a))), S = b => b < 70 ? mix(R(155 + b) * 1, q * .6, (b / 70) ** .7) : q * .6 * Math.exp(-(b - 70) * .00205), on = b => pol(x, y, S(b), 155 + b), core = P(steps(74, 434, 60).slice(0, -1).map(on))
    bold(() => r(cs[0], out), 5); r(cs[1], core, 5); ink(L(steps(0, 1080, 200).map(on)), 6)
    if (kind) each(kind, i => { const a = 238 + i * 274 / (kind - 1); ink(O([pol(x, y, R(a % 360) * .995, a), pol(x, y, mix(R(a % 360), S(a - 155), .5), a + 5), pol(x, y, S(a - 155), a + 3)]), 5) }); else at('rings', 0, 0, 1, 0, () => each(6, i => { const a = 238 + i * 37, w = pol(x, y, mix(R(a % 360), S(a - 155), .5), a); r('P', E(...w, 28), 5) }))
    if (cells) each(5, i => { const b = 120 + i * 62; ink(L([on(b + 6), pol(x, y, S(b + 360) * 1.03, 155 + b + 12)]), 4) }) }
  // one soft body: foot on the ground, the neck rising from it in one curve, the head, two stalks with the eyes
  const snail = (x, y, k, rot, f, cs, kind, z = 1, p1 = [-392, -352], p2 = [-232, -376], look = [-6, 4]) => at('snail', x, y, [k * f, k], rot, () => {
    const foot = B('-352,112! -374,84 -330,40 -200,10 0,-30 170,-10 290,44 404,108!'), sh = meltWB([{ k: 80, s: [foot, [[[-130, 0], [-216, -20], [-276, -74], [-300, -134]], [60, 74, 74, 80]]] }, { k: 10, s: [[[[-326, -160], [-362, -262], p1], [21 * z, 16 * z, 15 * z]], E(...p1, 44 * z)] }, { k: 10, s: [[[[-272, -160], [-248, -270], p2], [21 * z, 16 * z, 15 * z]], E(...p2, 44 * z)] }], 34, 6)
    bodyWB('S', sh, 16)
    at('eyes', 0, 0, 1, 0, () => { for (const p of [p1, p2]) { r('Y', E(...p, 36 * z), 4); const u = p[0] + look[0] * 2.3 * z, v = p[1] + look[1] * 2.3 * z; ink(bitten(E(u, v, 13 * z), [u + 6 * z, v - 7 * z, 6 * z]), 2, true) } })
    if (k > 1) short(sh, () => { ink(O('-330,84 -160,72 80,72 240,80 340,94'), 5); each(11, i => ink(L([[-316 + i * 50, 80 + i * 1.2], [-320 + i * 50, 99 + i * .6]]), 4)) }, 9); else short(sh, () => ink(O('-330,86 -160,80 80,80 200,86'), 5), 14); for (const [u, v] of [[-262, 28], [-196, 34], [-224, -18], [-290, -14]]) ink(ARC(u, v, 14, 200, 340), 4)
    ink(O('-356,-116 -338,-90 -308,-80 -278,-90 -260,-116'), 6); ink(O('-364,-112 -356,-117 -347,-115'), 5); ink(O('-269,-115 -260,-117 -252,-112'), 5); for (const u of [-352, -262]) if (k > 1) r('P', E(u, -150, 19, 15), 4)
    bold(() => r('P', T('-158,-122 -176,-50 -140,16 -70,50 10,58', [15, 24, 26, 24, 12]), 5), 3); shell(56, -138, 196, cs, kind, k > 1) })
  bold(() => { vleaf('150,860 60,820 0,730 -20,610', 62, 'M', 'G', 5, { stalk: '160,930' }); r('G', T('140,1560 146,1100 150,700 146,300 190,-40', [40, 38, 36, 33, 26])); vleaf('196,130 240,80 330,60 430,96', 56, 'G', 'M', 4) }, 4); ink(O('146,1540 152,1100 156,700 152,320 180,60'), 4)
  snail(262, 446, .64, 90, 1, ['U', 'P'], 9, 1.15)
  land('G', '-10,1140 250,1130 600,1134 1000,1130 1510,1136', 1510, 6); land('Y', '-10,1250 400,1230 800,1244 1510,1226', 1510, 5); for (const [x, y] of [[640, 1206], [760, 1186], [1040, 1204], [1180, 1184], [1420, 1196]]) for (const d of [-1, 0, 1]) ink(O([[x + d * 4, y + 14], [x + d * 9, y - 6], [x + d * 20, y - (d ? 14 : 24)]]), 5)
  // the soil the plant grows from
  bold(() => { for (const [t, w, c] of [['50,1130 44,1040 10,950', 27, 'G'], ['228,1130 250,1040 300,980', 26, 'M'], ['108,1130 98,1020 58,900', 29, 'M'], ['186,1130 204,1030 246,920', 28, 'G']]) blade(c, t, w); r('B', B('-30,1137! 0,1084 70,1066 150,1060 220,1068 270,1092 306,1137!')) }, 4); ink(O('30,1108 50,1098 74,1102'), 4); ink(O('130,1092 152,1086 176,1092'), 4); ink(O('206,1110 228,1102 250,1110'), 4)
  snail(996, 1010, 1.18, 0, 1, ['O', 'Y'], 12, 1, [-380, -352])
  // the puddle: a shore that winds, the sky in it, a drop that has just fallen in
  { const pud = B('566,1404 590,1360 660,1346 720,1318 810,1326 890,1300 990,1306 1060,1330 1140,1334 1196,1374 1176,1414 1110,1428 1060,1462 960,1458 880,1476 780,1458 700,1464 610,1444')
    pen(5, () => { r('B', TR(pud, -52, -70, 0, 1.055)); r('U', pud); within(pud, () => { r('K', E(890, 1388, 176, 50)); r('U', E(890, 1386, 104, 28)); ink(O('606,1384 642,1374 680,1382'), 4); ink(O('618,1416 654,1406 694,1416'), 4); ink(O('1090,1370 1122,1362 1156,1372'), 4); ink(O('1084,1404 1112,1396 1142,1404'), 4) }) })
    r('K', B('842,1384! 846,1346 822,1312! 862,1330 874,1284! 890,1324 906,1284! 918,1330 958,1312! 934,1346 938,1384! 890,1398'), 5); tear(890, 1158, 22) }
  snail(282, 1400, .63, 0, -1, ['M', 'U'], 0, 1.15, [-380, -330], [-216, -372], [-5, -6])
  const shroom = (x, y, k, f) => at('mush', x, y, [k * f, k], 0, () => { r('S', B('-40,0! -28,-60 -36,-130! 36,-130! 28,-60 46,0!')); r('R', B('-124,-120! -112,-200 -50,-254 10,-260 80,-236 124,-170 130,-116! 0,-86')); each(3, i => r('S', E([-62, 14, 76][i], [-166, -206, -154][i], [22, 26, 20][i], [18, 20, 17][i]), 5)); ink(O('-90,-116 0,-98 96,-114'), 4) })
  bold(() => { shroom(1340, 1500, 1, 1);  }, 3)
}),
scene('cicada', 'Summer Cicada', () => {
  bg('K'); pen(4, () => { ink(O('340,820 260,776 190,764'), 11); ink(O('1170,820 1240,780 1306,770'), 11); vleaf('196,764 130,756 50,770 -40,810', 74, 'M', 'M', 6, { w: 5, one: true }); vleaf('1300,771 1380,774 1460,794 1550,836', 70, 'M', 'M', 6, { w: 5, one: true }) })
  bold(() => { ink(O('330,330 200,240 40,200 -40,210'), 14); ink(O('1180,260 1320,170 1450,130 1560,140'), 14); vleaf('190,226 180,130 110,60 10,30', 60, 'G', 'G', 5, { one: true }); vleaf('80,204 100,290 60,390 -20,440', 56, 'M', 'M', 5, { one: true }); vleaf('1310,180 1290,100 1330,20 1410,-40', 56, 'M', 'M', 5, { one: true }); vleaf('1440,134 1480,220 1470,310 1430,390', 56, 'G', 'G', 5, { one: true })
    ink(O('300,980 190,1000 100,1080'), 12); vleaf('110,1070 40,1130 10,1220 30,1340', 66, 'G', 'G', 6, { one: true }); vleaf('160,1012 182,1100 168,1210 112,1320', 46, 'M', 'M', 6, { one: true }); ink(O('1210,960 1330,980 1420,1060'), 12); vleaf('1410,1050 1480,1120 1500,1220 1470,1340', 66, 'G', 'G', 6, { one: true }); vleaf('1344,986 1326,1080 1340,1190 1396,1296', 48, 'M', 'M', 6, { one: true }) }, 2)
  const bark = B('330,-20! 300,300 336,700 290,1100 240,1520! 1270,1520! 1210,1100 1166,700 1210,300 1180,-20!')
  bold(() => r('B', bark), 5); within(bark, () => { for (const t of ['470,-20 458,40 472,96', '390,1200 400,1520', '1030,-20 1040,30 1026,90', '1120,1200 1110,1520', '560,1180 580,1300 550,1400 560,1520', '752,1190 746,1400 770,1520', '950,1180 930,1300 960,1420 940,1520']) ink(O(t), 5)
    for (const t of ['300,130 380,150 450,120', '300,330 380,310 460,340', '300,560 370,580 440,560', '1050,290 1120,270 1220,290', '1060,560 1110,578 1172,560', '400,1310 470,1330 556,1300', '546,1424 660,1440 754,1410', '744,1372 850,1350 946,1370', '950,1290 1030,1310 1116,1280']) { const p = ring(O(t)), a = p[0], b = p.at(-1); trim(L(p), [[...a, 26], [...b, 26]], 5) } })
  at('cicada', 750, 640, 1.34, 0, () => {
    // the feet of the hind legs hold on beside the tips of the wings
    bold(() => { for (const f of [1, -1]) at('hindlegs', 0, 0, [f, 1], 0, () => limb('O', '200,330 306,432 326,512 318,588', [[26, 24, 20], [20, 18, 14], [12, 11, 8]])) }, 5)
    bold(() => { for (const f of [1, -1]) at('legs', 0, 0, [f, 1], 0, () => { limb('O', '100,-190 226,-240 262,-350 250,-410', [[30, 32, 22], [20, 18, 13], [11, 10, 8]]); each(3, i => ink(P([[236 + i * 8, -262 - i * 24], [246 + i * 8, -280 - i * 24], [220 + i * 8, -280 - i * 24]]), 2, true)); limb('O', '120,-90 262,-130 336,-50 352,10', [[26, 28, 20], [18, 16, 12], [11, 10, 8]]) })
      r('S', B('-90,60! -96,200 -64,330 0,420! 64,330 96,200 90,60!')) }, 5); within(B('-90,60! -96,200 -64,330 0,420! 64,330 96,200 90,60!'), () => each(5, i => ink(O(`-100,${150 + i * 48} 0,${170 + i * 48} 100,${150 + i * 48}`), 5)))
    bold(() => { r('E', B('-120,-20! -140,-120 -120,-200! 120,-200! 140,-120 120,-20! 60,70 0,96 -60,70')); r('G', B('-126,-170! -166,-210 -150,-280! 0,-300 150,-280! 166,-210 126,-170! 0,-150')); r('G', B('-150,-276! -128,-330 -76,-352 0,-360 76,-352 128,-330 150,-276! 0,-262')); pair('R', E(144, -322, 44, 41)); const brow = B('-56,-350! -50,-400 0,-420 50,-400 56,-350! 36,-306 0,-296 -36,-306'); r('Y', brow); within(brow, () => { ink(L('0,-430 0,-290'), 4); each(3, i => pairInk(O(`0,${-324 - i * 26} 30,${-330 - i * 26} 70,${-346 - i * 26}`), 4)) }) }, 5)
    pairInk(ARC(144, -322, 26, 200, 290), 5); each(3, i => dot([-13, 0, 13][i], [-280, -290, -280][i], 5)); pair('Y', B('24,-140! 84,-136 100,-80 80,0! 60,-60 30,-90!'), 5); r('Y', B('0,-60! 22,-10 0,50! -22,-10'), 5); pair('Y', B('40,-262! 100,-256 130,-226 100,-196! 60,-200 34,-220!'), 5); ink(L('0,-240 0,-184'), 5); for (const f of [1, -1]) feeler(`${f * 64},-376 ${f * 92},-430 ${f * 138},-462`, 10, 3)
    const w = B('86,-140! 170,-110 260,20 330,220 340,400 290,530 210,560 130,480 70,320 50,120 60,-30!')
    for (const f of [1, -1]) at('wing', 0, 0, [f, 1], 0, () => { bold(() => r('M', w), 5); within(w, () => { const a = '84,-120 150,-70 236,50 290,230 306,420 270,600', v1 = '50,-128 90,-80 150,50 206,210 236,390 220,600', v2 = '36,-70 76,-10 112,110 146,270 160,430 150,600', v3 = '24,10 52,70 72,180 92,320 100,470'; r('Y', B('70,-160! 190,-120 300,30 400,220 400,640! 270,600! 306,420 290,230 236,50 150,-70 84,-120!'), 5); for (const t of [v1, v2, v3]) ink(O(t), 5); rungs(a, v1, [.4, .56, .72], 5); rungs(v1, v2, [.26, .42, .58, .74], 5); rungs(v2, v3, [.3, .52, .72], 5); each(3, i => ink(L([along(a, .3 + i * .18).p, [380, 60 + i * 150]]), 5)) }) }) })
}),
scene('salamander', 'Fire Salamander', () => {
  bg('O')
  // moss that creeps along the edge of the stone, every patch of a shape of its own: tufts in the green one, small stars and buds in the pale one
  const moss = (t, c, buds) => { const sh = fluff(t, 46, 14), p = ring(sh), xs = p.map(q => q[0]), ys = p.map(q => q[1]); r(c, sh, 5)
    const free = (x, y, q) => [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]].every(([u, v]) => inside(p, [x + u, y + v]))
    for (let y = Math.min(...ys) + 34, j = 0; y < Math.max(...ys); y += 50, j++) for (let x = Math.min(...xs) + (j % 2 ? 62 : 32), i = 0; x < Math.max(...xs); x += 62, i++) { const u = x + 9 * Math.sin(i * 2.1 + j), v = y + 8 * Math.cos(i * 1.7 + j * 2.3), k = .8 + ((i + 2 * j) % 3) * .22; if (!free(u, v, 27)) continue
      if (buds === 2) continue; if (buds) { if ((i + j) % 3) ink(O([[u - 14 * k, v + 4], [u, v - 9 * k], [u + 14 * k, v + 4]]), 4); else dot(u, v, 5) }
      else { ink(O([[u - 16 * k, v - 12 * k], [u - 4, v + 8]]), 4); ink(O([[u + 16 * k, v - 14 * k], [u + 2, v + 8]]), 4); if ((i + j) % 2) ink(L([[u - 1, v - 20 * k], [u - 1, v + 6]]), 4) } } }
  const oak = (x, y, k, rot, c) => at('oak', x, y, k, rot, () => { const sh = B('0,150! -24,100 -80,110 -92,70 -56,46 -106,20 -108,-26 -56,-34 -84,-80 -50,-112 -22,-90 0,-150 22,-90 50,-112 84,-80 56,-34 108,-26 106,20 56,46 92,70 80,110 24,100'); ink(L('0,196 0,146'), 9); r(c, sh); short(PAGE_IN(x, y, k, rot), () => short(sh, () => { ink(O('0,120 4,60 0,-104'), 5); for (const f of [1, -1]) for (const [a, b] of [[70, 80], [16, 14], [-40, -74]]) ink(O([[0, a + 16], [f * 34, a - 2], [f * 70, b]]), 4) }, 20), 24) })
  bold(() => { oak(100, 120, 1.1, -40, 'Y'); oak(1440, 70, .95, 40, 'R') }, 2)
  // one flat stone on the brown earth: its top, and below it the front face with cracks
  const slab = B('30,560 90,330 240,150 460,90 720,120 990,70 1240,110 1400,260 1440,520 1410,800 1450,1040 1420,1220 1240,1300 980,1290 760,1330 520,1290 280,1310 90,1210 40,980 70,760')
  bold(() => { r('B', B('-60,1090! 200,1060 700,1100 1200,1050 1560,1090! 1560,1560! -60,1560!'), 6); r('L', B('84,1010! 200,1020 700,1100 1300,1000 1432,1060! 1440,1180 1420,1290 1330,1372 1160,1392 980,1376 760,1412 520,1380 280,1396 110,1310 48,1160')) }, 3)
  bold(() => r('S', slab), 4)
  within(slab, () => { for (const t of ['560,60 590,140 566,200 600,260 590,310', '592,258 622,272 636,300', '1396,1010 1350,978 1296,984', '1350,978 1340,936', '84,912 106,942 130,1000 200,1020 240,1052', '130,1000 118,1046', '1336,476 1356,510 1366,560', '960,1330 950,1300 966,1262', '160,560 190,620 176,680 200,720']) ink(O(t), 4) })
  for (const t of ['824,1340 814,1362 822,1384', '1010,1310 1000,1336 1012,1354', '1130,1322 1142,1346 1132,1368']) ink(O(t), 4)
  // pebbles on the earth before it
  at('pebbles', 0, 0, 1, 0, () => bold(() => { for (const [x, y, a, b, c] of [[640, 1456, 78, 32, 'S'], [736, 1474, 46, 22, 'E'], [884, 1456, 46, 23, 'S'], [1050, 1466, 66, 30, 'E']]) { r(c, B(steps(0, 315, 7).map(g => { const q = 1 + .05 * Math.sin(g * 2 + x), h = g + 20; return [x + a * q * Math.cos(h * RAD), y + b * q * Math.sin(h * RAD)] })), 5); ink(O([[x - a * .5, y - b * .2], [x - a * .1, y - b * .46], [x + a * .3, y - b * .4]]), 4) } }, 2))
  // fallen on it: an oak leaf and two acorns
  const acorn = (x, y, k, a, c) => at('acorn', x, y, k, a, () => { ink(O('0,-70 4,-96 18,-112'), 10); r(c, B('-50,-16! -50,30 -28,74 0,98! 28,74 50,30 50,-16!')); const cap = B('-62,-14! -58,-48 -28,-74 0,-78 28,-74 58,-48 62,-14! 0,4'); r('B', cap); ink(O('-48,-30 -24,-40 0,-28 24,-40 48,-30'), 4); ink(ARC(0, 20, 30, 30, 80), 4) })
  bold(() => { oak(1392, 740, 1.02, 150, 'Y'); acorn(1104, 176, 1.1, 74, 'O'); acorn(1092, 284, .92, 14, 'O') }, 2)
  // over the edges of the stone, out of the cracks beside it: blades of grass, each tuft from its cushion of moss
  at('sedge', 0, 0, 1, 0, () => bold(() => { blade('M', '1490,350 1450,280 1390,236 1306,226', 19); blade('M', '1480,390 1400,320 1340,290 1282,294', 20) }, 2))
  at('grass', 0, 0, 1, 0, () => bold(() => { blade('G', '30,560 70,470 70,390 30,320', 20); blade('G', '50,570 118,500 144,440 138,376', 19); blade('G', '60,600 130,560 176,520 196,466', 18) }, 2))
  moss('1540,300 1470,296 1420,330 1400,392 1408,452 1442,500 1490,520 1540,524', 'G'); moss('-40,500 24,484 82,512 112,566 98,626 44,660 -40,656', 'M', 2); for (const t of ['22,540 40,526 58,540', '20,606 38,592 56,606']) ink(O(t), 4)
  bold(() => vleaf('420,1190 480,1120 560,1070 680,1060', 72, 'R', 'O', 5, { stalk: '380,1250' }), 2)
  moss('-30,1076 40,1044 112,1066 156,1122 236,1116 302,1150 330,1206 396,1238 402,1296 350,1352 280,1374 200,1346 90,1366 -30,1330', 'G');
  // cup lichen with red rims behind the pale cushion
  at('cups', 0, 0, 1, 0, () => { for (const [x, y, h, a] of [[600, 1304, 126, 2], [650, 1316, 104, 15]]) at('cup', x, y, 1, a, () => { r('M', B(`-17,0! -15,${-h * .5} -27,${-h}! 27,${-h}! 15,${-h * .5} 17,0!`), 5); r('R', E(0, -h, 29, 15), 5) }) })
  moss('384,1330 400,1272 456,1236 530,1240 586,1222 640,1262 664,1326 604,1352 520,1344 446,1356', 'M', 2); for (const t of ['416,1300 434,1286 452,1300', '474,1268 492,1254 510,1268', '470,1326 488,1312 506,1326', '560,1296 578,1282 596,1296', '584,1332 602,1318 620,1332']) ink(O(t), 4)
  const way = ring(O('400,400 500,490 640,600 800,670 960,710 1110,790 1190,930 1160,1080 1040,1210 880,1310 690,1390')), W = [84, 88, 112, 126, 116, 92, 70, 54, 38, 24, 5]
  const spine = (u, s) => { const { p, t: v } = along(way, u), f = u * 10, i = Math.min(9, Math.floor(f)), h = mix(W[i], W[i + 1], f - i) * s; return [p[0] - v[1] * h, p[1] + v[0] * h] }
  const toes = (x, y, ds, l = 96) => ds.map((d, i) => { const q = l * [.86, 1, 1, .92, .8][i]; return [[[x, y], pol(x, y, q * .55, d + 4), pol(x, y, q, d)], [17, 13, 11]] })
  const head = TR(B('0,-164 64,-150 112,-100 134,-30 124,40 90,110 60,170 -60,170 -90,110 -124,40 -134,-30 -112,-100 -64,-150'), 352, 330, -45, 1.06)
  const leg = (t, w, ds) => { const [x, y] = nums(t).at(-1); return { k: 18, s: [[t, w], ...toes(x, y, ds)] } }
  const FL = '580,560 680,480 752,390 722,262', FR = '520,580 440,680 330,740 320,890', HL = '1000,720 1010,580 1080,480 1220,440', HR = '930,760 850,880 790,960 810,1080', wf = [76, 54, 42, 33], wh = [84, 60, 45, 34]
  const skin = meltWB([{ k: 90, s: [[way, W], head] }, leg(FL, wf, [-158, -120, -82, -42]), leg(FR, wf, [22, 66, 108, 152]), leg(HL, wh, [-84, -46, -10, 26, 62]), leg(HR, wh, [16, 54, 90, 126, 164])], 120, 6)
  bodyWB('E', skin, 16)
  // creases that part the head, the limbs, the feet and the rings of the tail
  const crease = (t, u, h, bow) => { const { p, t: v } = along(t, u), q = s => [p[0] - v[1] * h * s, p[1] + v[0] * h * s]; within(skin, () => ink(O([q(1), [p[0] + v[0] * bow, p[1] + v[1] * bow], q(-1)]), 5)) }
  crease(way, .05, 150, 16); for (const u of [.58, .652, .724, .796, .868]) crease(way, u, 110, 14)
  for (const t of ['580,380 650,466 716,500 810,500', '380,600 450,680 520,750', '930,520 1010,602 1125,628', '750,795 860,850 990,905']) within(skin, () => ink(O(t), 5)); for (const t of [FL, FR, HL, HR]) crease(t, .9, 60, 8)
  // the folds along the flanks, from the edge of the skin towards the back
  for (const [x, y, u, v] of [[572, 369, 10, 32], [598, 370, 10, 32], [624, 362, 10, 36], [376, 484, 12, -26], [403, 487, 12, -27], [430, 495, 12, -27], [457, 505, 12, -22], [484, 519, 12, -22]].map(q => q.map((n, i) => i < 2 ? (n - 14) * 1.534 : n * 1.534))) within(skin, () => ink(O([[x, y], [x + u * .1, y + v * .5], [x + u, y + v]]), 5))
  // two rows of gold on the back, one on the tail
  each(12, i => { const u = .1 + i * .072, z = [32, 40, 46, 40, 46, 38, 34, 34, 30, 27, 23, 18][i], a = Math.atan2(...along(way, u).t.reverse()) / RAD; for (const s of [1, -1]) { const [x, y] = spine(u + (s > 0 ? .024 : -.01), s * .4), h = z * [.6, .5, .54, .62][(i + (s > 0 ? 1 : 0)) % 4]; if (i < 7) r('Y', TR(B([[[-z, 0], [-z * .5, -h], [z * .1, -h * .7], [z * .7, -h * .95], [z * 1.02, 0], [z * .5, h * .9], [-z * .1, h * .62], [-z * .6, h]], [[-z * .8, -h * .3], [-z * .1, -h], [z * .8, -h * .6], [z * .7, h * .5], [0, h * .8], [-z * .7, h * .6]], [[-z * 1.1, h * .2], [-z * .7, -h * .7], [0, -h * .5], [z * .7, -h], [z, -h * .1], [z * .3, h * .7], [-z * .5, h * .9]]][(i * 2 + (s > 0 ? 1 : 0)) % 3]), x, y, a + s * 6 + (i * 37 % 5 - 2) * 9), 5); else if (s > 0) r('Y', E(...spine(u + .01, 0), z * 1.15, z * .74, a), 5) } })
  for (const [t, u, a, b] of [[FL, .46, 32, 20], [FL, .76, 24, 17], [FR, .46, 32, 20], [FR, .76, 24, 17], [HL, .46, 34, 22], [HL, .76, 25, 17], [HR, .46, 34, 22], [HR, .76, 25, 17]]) { const { p, t: v } = along(t, u); r('Y', E(...p, a, b, Math.atan2(v[1], v[0]) / RAD), 5) }
  at('face', 352, 330, 1.06, -45, () => { pair('Y', B('74,-20 100,10 96,70 62,110 44,70 50,16'), 5); r('Y', B('0,-84 26,-60 22,0 0,26 -22,0 -26,-60'), 5); bold(() => pair('O', E(92, -62, 42, 46, 24)), 3); for (const f of [1, -1]) { ink(bitten(E(f * 100, -74, 16, 21, f * 24), [f * 100 + 7, -84, 7]), 2, true); dot(f * 24, -138, 6) } })
  // on the lowest bed: a mushroom in its moss
  bold(() => { oak(90, 1440, .95, -120, 'R') ; at('mush', 1330, 1226, 1, 5, () => { r('S', B('-34,0! -26,60 -40,170! 44,170! 26,60 34,0!')); r('R', B('-130,16! -122,-60 -70,-124 0,-140 70,-124 122,-60 130,16! 0,46')); each(3, i => r('S', E([-62, 8, 72][i], [-40, -84, -30][i], [24, 28, 22][i], [21, 23, 20][i]), 5)) }) }, 3); moss('1140,1450 1200,1404 1290,1414 1370,1376 1460,1394 1540,1360 1540,1540 1120,1540 1110,1490', 'G')
}),
scene('mossworld', 'Moss and Dew', () => {
  bg('K'); pen(4, () => { r('Y', E(1110, 300, 220)); r('S', E(1110, 300, 168)); land('S', '-10,1060 260,1000 620,1050 1000,990 1300,1040 1510,990') })
  const hang = (x, y, z) => { r('U', B([[x, y], [x + z * .7, y + z * 1.2], [x + z * .9, y + z * 2], [x, y + z * 2.9], [x - z * .9, y + z * 2], [x - z * .7, y + z * 1.2]].map((p, i) => { p.corner = !i; return p })), 5); ink(O([[x - z * .45, y + z * 1.8], [x - z * .3, y + z * 2.25], [x, y + z * 2.4]]), 4) }
  // spore cases of every age on their stalks: 0 ripe with its lid, 1 young in a pointed hood, 2 old, open, with a ring of teeth
  const cap = (t, v, k, rot, c, c2, w = 13) => { const [x, y] = nums(t).at(-1); bold(() => { one('G', [T(t, [w, w * .9, w * .8, w * .8])], 4); at('capsule', x, y, k, rot, () => {
    if (v === 0) { r(c, B('-24,12! -58,-50 -62,-120 -42,-170! 42,-170! 62,-120 58,-50 24,12!')); r(c2, B('-54,-166! -46,-214 -12,-262 8,-304! 18,-256 46,-214 54,-166! 0,-146')) }
    if (v === 1) { r(c, B('-18,12! -34,-40 -32,-90! 32,-90! 34,-40 18,12!')); r(c2, B('-44,-76! -40,-150 -16,-240 0,-320! 16,-240 40,-150 44,-76! 20,-92 0,-78 -20,-92')) }
    if (v === 2) { each(5, i => r(c2, PET(0, -150, -90 + (i - 2) * 31, 6, 112, 44, .4), 5)); r(c, B('-24,12! -56,-46 -66,-110 -54,-164! 0,-146 54,-164! 66,-110 56,-46 24,12!')) } }) }, 3)
    at('cl', x, y, k, rot, () => { if (v === 1) { ink(O('-10,-110 -10,-180 0,-250'), 4); ink(O('16,-110 14,-150 8,-190'), 4) } else { ink(O('-22,-30 -30,-90 -24,-136'), 4); ink(O('14,-24 20,-80 14,-132'), 4) } if (v === 0) ink(O('-16,-186 -8,-226 2,-256'), 4) }) }
  cap('36,1200 52,960 100,700 116,470', 0, .92, -14, 'O', 'R'); cap('250,1200 260,900 330,640 318,400', 1, 1.1, 4, 'R', 'O'); cap('609,1210 607,1000 594,760 564,500 580,290', 2, 1.02, 6, 'O', 'Y')
  cap('1440,1200 1440,900 1370,560 1390,400', 0, .96, 12, 'R', 'O'); cap('1010,1220 1010,700 956,370 866,206 780,204 750,268', 0, .66, 184, 'O', 'R', 12); hang(733, 456, 24)
  const shroom = (x, y, k, c) => at('mush', x, y, k, 0, () => bold(() => { r('S', B('-38,30! -32,-50 -36,-110! 36,-110! 32,-50 42,30!'), 5); r(c, B('-104,-96! -94,-156 -44,-198 0,-204 44,-198 94,-156 104,-96! 0,-76'), 5); each(3, i => r('Y', E([-52, 4, 58][i], [-130, -164, -128][i], [19, 22, 18][i]), 5)) }, 3))
  bold(() => r('M', [...fluff('-40,1170 160,1150 400,1140 700,1148 1000,1144 1260,1140 1540,1110', 70, 14, false), ['L', 1540, 1560], ['L', -40, 1560], ['Z']], 5), 2)
  for (const [x, y] of [[128, 1204], [340, 1212], [480, 1236], [640, 1214], [1480, 1204]]) { ink(O([[x, y + 14], [x - 6, y - 4], [x - 22, y - 16]]), 5); ink(O([[x, y + 14], [x + 6, y - 4], [x + 22, y - 16]]), 5) }
  shroom(1376, 1310, 1, 'O')
  // a weevil on its way over the moss
  at('weevil', 590, 836, 1.08, 0, () => { const W = [[17, 33, 16], [15, 13, 12], [12, 12, 8]]
    const top = nums('150,-190 96,-270 -20,-318 -160,-310 -290,-240 -370,-110 -392,10'), low = nums('140,24 90,48 0,72 -130,84 -240,78 -330,58 -384,24'), line = u => top.map((p, i) => [mix(p[0], low[i][0], u), mix(p[1], low[i][1], u)])
    pen(5, () => { const V = W.map(q => q.map(v => v * .84)); limb('E', '180,60 240,150 214,250 270,294', V, { w: 5 }); limb('E', '-10,110 -62,196 -92,262 -36,296', V, { w: 5 }); limb('E', '-90,110 -166,190 -146,268 -196,298', V, { w: 5 })
      feeler('440,-86 508,-196', 6, 5); feeler('508,-196 576,-214 640,-176', 6, 13) })
    bold(() => {
      r('E', B('-340,40! -250,118 -60,142 100,124 190,40!'))
      r('U', B('296,-168! 350,-180 402,-152 432,-104 476,-52 512,14 528,84 526,122! 502,136 480,122! 464,60 428,10 388,-18 340,-20 296,-30!'))
      r('U', B('120,-206! 190,-228 262,-212 314,-164! 330,-96 312,-22 268,34! 200,56 130,44! 108,-70'))
      const el = [...O(top), ['L', ...low.at(-1)], ...O([...low].reverse()).slice(1), ['Z']]; r('R', el)
      within(el, () => each(6, i => { const a = line(i / 6), b = line((i + 1) / 6).reverse(); if (i) a[0].corner = true; r(i % 2 ? 'O' : 'R', [...O(a), ['L', ...b[0]], ...O(b).slice(1), ['Z']], 5) })); ink(el, 6)
      limb('E', '236,24 338,106 330,238 404,290', W); limb('E', '64,104 124,196 66,262 124,298', W); limb('E', '-150,104 -262,172 -256,264 -322,298', W) }, 5)
    each(6, i => { const a = line((i + .5) / 6); each(i % 2 ? 0 : 8, j => { const { p } = along(a, .08 + j * .105); ink(E(...p, 7), 4) }) })
    for (const [x, y] of [[176, -166], [226, -176], [272, -140], [170, -106], [222, -116], [276, -82], [168, -44], [222, -54], [264, -22], [198, 4]]) ink(E(x, y, 8), 4)
    r('Y', E(356, -108, 34, 40, -10), 5); ink(bitten(E(364, -106, 17, 22), [372, -118, 8]), 2, true); ink(O('420,-84 460,-30 490,40'), 4); ink(O('478,96 500,104 526,96'), 5)
    r('S', E(470, -14, 14, 16, 30), 5); feeler('474,-20 560,-96', 7, 6); feeler('560,-96 628,-92 676,-40', 7, 15) })
  // moss cushions in front, rosettes of its leaves, the dew
  const cushion = (x, y, w, h, c, hide = []) => { const d = [[x - w, y + 60], [x - w * .97, y - h * .3], [x - w * .72, y - h * .74], [x - w * .3, y - h * .97], [x + w * .1, y - h], [x + w * .55, y - h * .84], [x + w * .9, y - h * .44], [x + w, y + 60]]; bold(() => r(c, [...fluff(d, 62, 15, false), ['L', x + w, 1560], ['L', x - w, 1560], ['Z']], 5), 2)
    for (const [u, v] of [[-.62, .4], [-.3, .72], [.08, .76], [.44, .6], [.74, .26], [-.42, .24], [-.04, .42], [.32, .2], [-.76, 0], [-.14, .02], [.56, -.1]]) { const a = x + u * w, b = y - v * h; if (hits([a, b], hide)) continue; ink(O([[a, b + 14], [a - 6, b - 4], [a - 22, b - 16]]), 5); ink(O([[a, b + 14], [a + 6, b - 4], [a + 22, b - 16]]), 5) } }
  // a star flower on its leafy stalk, seen from above; its bud, and one from the side, half open
  const stalk = (t, us) => bold(() => { ink(O(t), 11); for (const [u, a, l] of us) { const { p } = along(t, u); r('M', PET(...p, a, 4, l, l * .42, .4), 4) } }, 2)
  const starflower = (x, y, q, a, k) => at('starflower', x, y, 1, a, () => at('open', 0, 0, [1, k], 0, () => bold(() => { for (const i of [1, 3, 5, 0, 2, 4]) { r(i % 2 ? 'S' : 'Y', PET(0, 0, i * 60, 0, q * (i % 2 ? .94 : 1), q * .72, .5), 5); ink(L([pol(0, 0, q * .5, i * 60), pol(0, 0, q * .8, i * 60)]), 4) } r('O', E(0, 0, q * .27), 5) }, 3)))
  const over = (x, y, a, b) => ([u, v]) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1, left = over(460, 1560, 236, 190), right = over(1020, 1570, 256, 190), dew = [[430, 1350, 106], [990, 1366, 94], [566, 1292, 62], [960, 1244, 62]]
  cushion(190, 1440, 270, 150, 'G', [[222, 1318, 150], [252, 1470, 60], [330, 1460, 60], left, ...dew, over(720, 1470, 310, 160)])
  // the bud rises from behind its cushion
  at('budstalk', 0, 0, 1, 0, () => { bold(() => r('G', PET(794, 1346, -20, 4, 112, 52, .4), 4), 2); stalk('784,1440 788,1350 804,1280', []) })
  at('bud', 806, 1290, 1, 6, () => bold(() => { r('Y', PET(0, 0, -132, 0, 118, 74, .5), 5); r('Y', PET(0, 0, -48, 0, 118, 74, .5), 5); r('S', PET(0, 6, -90, 0, 134, 72, .5), 5); r('G', B('-36,-30! -26,8 0,18 26,8 36,-30! 14,-14 0,-34! -14,-14'), 5) }, 3))
  cushion(720, 1450, 290, 102, 'G', [left, right, ...dew, over(1300, 1480, 310, 240)])
  cushion(1300, 1420, 280, 150, 'G', [right, [1156, 1236, 152], [1172, 1390, 70], [1180, 1330, 60], ...dew])
  at('flowerstalk', 0, 0, 1, 0, () => stalk('1190,1560 1186,1440 1158,1250', [[.42, -22, 112]])); starflower(1156, 1232, 128, 30, .86)
  stalk('250,1540 262,1440 226,1330', [[.3, -24, 120]]); starflower(222, 1318, 136, -14, .86)
  // two leaves of an earlier version lie hidden behind the next cushion, so that the ids stay
  for (const x of [440, 480]) r('M', E(x, 1500, 8), 4)
  cushion(460, 1540, 200, 130, 'M'); cushion(1020, 1550, 220, 130, 'M')
  drop(430, 1350, 78, 'U'); drop(990, 1366, 66, 'U'); drop(46, 1236, 44, 'U'); drop(960, 1244, 34, 'U'); drop(566, 1292, 34, 'U')
}),
]
