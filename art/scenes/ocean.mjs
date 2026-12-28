import { ARC, B, E, F, L, O, P, PET, Q, RR, SEC, T, along, at, bg, bold, dot, each, ink, land, leaf, pair, pairInk, pen, pol, r, rnd, scene, ticks, wall, within } from '../kit.mjs'
// ---- helpers for things that live in the sea
const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// A curve from a to b, bowed sideways by k times its length.
const bow = (a, b, k) => { const d = [b[0] - a[0], b[1] - a[1]], n = [d[1] * k, -d[0] * k], c = t => { const p = mid(a, b, t); return [p[0] + n[0], p[1] + n[1]] }; return ['C', ...c(.33), ...c(.67), ...b] }
// A rayed fin between its root and its edge (both read the same way): n rays, the skin cut in by q between them. `cs` colors
// the webs in turn, one letter makes it one area with the rays as lines; bend bows the rays, side the outer edges.
const fin = (cs, root, edge, n, { q = .1, bend = 0, side = bend, w = 4, reach = .84, from = .1, line, hem, wide = .8 } = {}) => {
  const a = i => along(root, i / n).p, e = i => along(edge, i / n).p, rim = i => { const u = e(i), v = e(i + 1), m = mid(u, v), b = mid(a(i), a(i + 1)), c = mid(m, b, q * 1.4); return ['C', ...mid(u, c, .66), ...mid(v, c, .66), ...v] }
  if (cs.length > 1) each(n, i => r(cs[i % cs.length], [['M', ...a(i)], bow(a(i), e(i), i ? bend : side), rim(i), bow(e(i + 1), a(i + 1), -(i + 1 < n ? bend : side)), ['Z']], line))
  else {
    if (hem) { fin(hem, root, edge, n, { q, bend, side, w: 0, line }); edge = Array.from({ length: n + 1 }, (_, i) => mid(a(i), along(edge, i / n).p, wide)); reach = .9 }
    const back = []; for (let i = n - 1; i >= 0; i--) back.push(['L', ...a(i)])
    r(cs, [['M', ...a(0)], bow(a(0), e(0), side), ...Array.from({ length: n }, (_, i) => rim(i)), bow(e(n), a(n), -side), ...back, ['Z']], line)
    for (let i = 1; i < n; i++) { const u = mid(a(i), e(i), from), v = mid(a(i), e(i), reach); if (w) ink([['M', ...u], bow(u, v, bend)], w) }
  }
}
const lerp = (w, t) => { const f = Math.min(w.length - 1 - 1e-6, Math.max(0, t) * (w.length - 1)), i = Math.floor(f); return w[i] + (w[i + 1] - w[i]) * (f - i) }
// A ribbon of weed along the points: w the half widths, n ruffles on each side, z how deep they are.
const RIB = (t, w, n = 6, z = .28, shift = .5) => {
  const side = f => Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / (n * 2), { p, t: v } = along(t, u), k = (i + (f > 0 ? 0 : 1)) % 2 ? 1 + z : 1 - z, h = lerp(w, u) * k * f; return [p[0] - v[1] * h, p[1] + v[0] * h] })
  const a = side(1), b = side(-1).reverse(); a[0].corner = true; const tip = along(t, 1).p; tip.corner = true; b.at(-1).corner = true
  return B([...a.slice(0, -1), tip, ...b.slice(1)])
}
const ribbon = (c, t, w, n, z, vein = 4) => { r(c, RIB(t, w, n, z)); if (vein) ink(O(Array.from({ length: 13 }, (_, i) => along(t, .02 + i * .074).p)), vein) }
// A branching coral grown from its foot as one outline. `limb` is [turn, length, width, ...children].
const CORAL = (x, y, a, limb) => {
  const out = [], go = (x, y, a, [turn, l, w, ...kids], first) => {
    a += turn; const [ex, ey] = pol(x, y, l, a), n = pol(0, 0, 1, a - 90), put = (px, py, k) => out.push([px + n[0] * k, py + n[1] * k])
    if (first) put(x, y, w * 1.25); put(...mid([x, y], [ex, ey], .62), w * .92)
    if (!kids.length) { put(ex, ey, w * .95); const q = pol(ex, ey, w * .95, a); out.push(q); put(ex, ey, -w * .95) }
    kids.forEach((k, i) => { if (i) { const g = pol(ex, ey, w * .75, a + (kids[i - 1][0] + k[0]) / 2); out.push(g) } go(ex, ey, a, k) })
    put(...mid([x, y], [ex, ey], .62), -w * .92); if (first) put(x, y, -w * 1.25)
  }
  go(x, y, a, limb, true); out[0].corner = true; out.at(-1).corner = true; return B(out)
}
// A long limb: as T, but as fine as its bends ask. CURL adds a curl to its tip: q the first radius, `turns` round, side 1 or -1.
const LIMB = (t, w, n = 48) => { const R = [], l = []; for (let k = 0; k <= n; k++) { const { p, t: d } = along(t, k / n), h = lerp(w, k / n); l.push([p[0] - d[1] * h, p[1] + d[0] * h]); R.unshift([p[0] + d[1] * h, p[1] - d[0] * h]) } const cap = (u, h, s) => { const { p, t: d } = along(t, u); return (h > 9 ? [30, 60, 90, 120, 150] : [90]).map(a => { const f = h * Math.sin(a * Math.PI / 180) * s, g = h * Math.cos(a * Math.PI / 180) * s; return [p[0] + d[0] * f - d[1] * g, p[1] + d[1] * f + d[0] * g] }) }; return B([...l, ...cap(1, w.at(-1), 1), ...R, ...cap(0, w[0], -1)]) }
const CURL = (t, q, turns, side) => { const p = t.trim().split(/\s+/).map(v => v.split(',').map(Number)), e = along(p, 1), a = Math.atan2(e.t[1], e.t[0]) * 180 / Math.PI, n = Math.round(turns * 7); let [x, y] = p.at(-1), d = a; for (let i = 1; i <= n; i++) { const f = q * (1 - .8 * i / n), s = 360 / 7; d += side * s; [x, y] = pol(x, y, 2 * f * Math.sin(s * Math.PI / 360), d - side * s / 2); p.push([x, y]) } return p }
// The strip of a limb between two offsets, -1 to 1 of its half width, from u0 to u1; close 1 lets it run out to a point, 2 at both ends.
const STRIP = (t, w, a, b, u0 = 0, u1 = 1, close = 0, n = 40) => { const l = [], R = [], b0 = b; for (let k = 0; k <= n; k++) { const u = u0 + (u1 - u0) * k / n; b = b0 + (a - b0) * Math.min(close, 1) * Math.max(0, close > 1 ? Math.abs(k / n * 2 - 1) : k / n * 2 - 1) ** 1.5; const { p, t: d } = along(t, u), h = lerp(w, u); l.push([p[0] - d[1] * h * a, p[1] + d[0] * h * a]); R.unshift([p[0] - d[1] * h * b, p[1] + d[0] * h * b]) } l[0].corner = true; R[0].corner = true; l.at(-1).corner = true; R.at(-1).corner = true; return B([...l, ...R]) }
const on = (t, w, u, k) => { const { p, t: d } = along(t, u), h = lerp(w, u) * k; return [p[0] - d[1] * h, p[1] + d[0] * h] }
// Brain coral: a dome with winding furrows.
const brain = (x, y, w, h, c = 'P', c2) => { const D = B(`${x - w / 2},${y}! ${x - w * .5},${y - h * .45} ${x - w * .33},${y - h * .86} ${x},${y - h} ${x + w * .33},${y - h * .86} ${x + w * .5},${y - h * .45} ${x + w / 2},${y}!`); r(c, D); within(D, () => { each(5, i => { const k = .2 + i * .2; ink(O(Array.from({ length: 9 }, (_, j) => { const a = -90 + (j - 4) * 24, q = k + (j % 2 ? .055 : -.055); return [x + Math.cos(a * Math.PI / 180) * w * .5 * q, y + Math.sin(a * Math.PI / 180) * h * q] })), 4) }) }); ink(D) }
// Sponge tubes: [x, y of the foot, x, y of the mouth, half width]
const tubes = (c, c2, list) => list.forEach(([x, y, u, v, w], i) => { const a = Math.atan2(v - y, u - x) * 180 / Math.PI, n = pol(0, 0, 1, a + 90), m = mid([x, y], [u, v]), k = w * (i % 2 ? .12 : -.1); r(c, B([Object.assign([x - n[0] * w * .8, y - n[1] * w * .8], { corner: true }), [m[0] - n[0] * w * .86 + k, m[1] - n[1] * w * .86], Object.assign([u - n[0] * w, v - n[1] * w], { corner: true }), Object.assign([u + n[0] * w, v + n[1] * w], { corner: true }), [m[0] + n[0] * w * .86 + k, m[1] + n[1] * w * .86], Object.assign([x + n[0] * w * .8, y + n[1] * w * .8], { corner: true })])); r(c2, E(u, v, w, w * .42, a + 90)) })
// A barrel sponge with ribs; table coral on a stem, its plates one above the other; a sea fan with its net of veins.
const barrel = (x, y, w, h, c, c2, lean = 0) => at('barrel', x, y, 1, lean, () => { const S = B(`${-w * .3},0! ${-w * .5},${-h * .45} ${-w * .42},${-h}! ${w * .42},${-h}! ${w * .5},${-h * .45} ${w * .3},0!`); r(c, S); each(w > 140 ? 4 : 2, i => { const u = w > 140 ? -.6 + i * .4 : -.34 + i * .68; ink(O([[u * w * .42, -h * .82], [u * w * .5, -h * .45], [u * w * .34, -h * .1]]), 4) }); r(c2, E(0, -h, w * .42, w * .13)) })
const table = (x, y, list, c, c2) => at('table', x, y, 1, 0, () => { list.forEach(([u, v, w], i) => { r(c2, B(`${u - 20},${v + 8}! ${u * .5 - 26},${v * .4} ${-34},0! ${34},0! ${u * .5 + 26},${v * .4} ${u + 20},${v + 8}!`)); r(i % 2 ? c2 : c, B([[u - w, v - 14], [u - w * .6, v - 30], [u, v - 34], [u + w * .6, v - 30], [u + w, v - 14], [u + w * .72, v + 14], [u + w * .4, v + 6], [u + w * .1, v + 24], [u - w * .25, v + 10], [u - w * .62, v + 20]])); each(4, j => ink(L([[u - w * .55 + j * w * .36, v - 16], [u - w * .5 + j * w * .34, v - 4]]), 4)) }) })
const seafan = (x, y, k, c, lean = 0) => at('seafan', x, y, k, lean, () => { const S = B('-16,0! -20,-40 -110,-90 -160,-170 -150,-270 -90,-330 -40,-320 0,-350 60,-330 130,-300 170,-210 140,-110 20,-40 16,0!'); r(c, S); within(S, () => { ink(O('0,0 2,-120 -6,-300'), 6); for (const t of ['0,-60 -60,-130 -100,-250', '0,-60 60,-120 110,-240', '-34,-104 -90,-130 -130,-190', '38,-98 90,-120 136,-190', '2,-140 -40,-210 -50,-296', '2,-140 46,-200 60,-296']) ink(O(t), 5); for (const t of ['-74,-180 -100,-200 -130,-200', '-60,-150 -50,-190 -60,-220', '76,-164 100,-190 130,-220', '64,-140 60,-180 76,-220', '0,-210 -16,-240 -30,-270', '0,-210 18,-240 30,-280']) ink(O(t), 4) }); ink(S) })
const bubble = (x, y, q, c = 'M') => { r(c, E(x, y, q)); if (q > 17) ink([['M', x - q * .52, y - q * .05], ['C', x - q * .5, y - q * .36, x - q * .3, y - q * .54, x - q * .02, y - q * .54]], 4) }
// An eye with an iris and a light in it.
const pupil = (x, y, q) => ink([...E(x, y, q), ...E(x - q * .32, y - q * .36, -q * .3, q * .3)], 1, true)
const iris = (x, y, q, k = .62) => { ink(E(x, y, q), 5); pupil(x, y, q * k) }
// The same shape seen through f(x, y): to bend, twist or foreshorten it.
const warp = (sh, f) => sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(...f(v[i], v[i + 1])); return q })
// The same way in n steps of equal length.
const EVEN = (t, n = 30) => { const w = Array.from({ length: 401 }, (_, i) => along(t, i / 400).p), l = [0]; for (let i = 1; i < 401; i++) l.push(l[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); let k = 0; return Array.from({ length: n + 1 }, (_, i) => { const u = l[400] * i / n; while (k < 399 && l[k + 1] < u) k++; return mid(w[k], w[k + 1], Math.min(1, (u - l[k]) / (l[k + 1] - l[k] || 1))) }) }
// Foam: round billows along the points (left to right), closed along y; without y only the open line. e: billows, h: how high.
const FOAM = (t, n, h, y) => { const w = Array.from({ length: n }, (_, i) => [1, .62, 1.25, .8, 1.1, .56][i % 6]), all = w.reduce((a, b) => a + b); let u = 0; const p = [along(t, 0).p, ...w.map(q => along(t, (u += q) / all).p)], out = [['M', ...p[0]]]
  for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], d = [b[0] - a[0], b[1] - a[1]], k = h * Math.min(1.15, w[i] + .1), l = Math.hypot(...d), m = [d[1] / l * k, -d[0] / l * k]; out.push(['C', a[0] + m[0] * 1.33 - d[0] * .14, a[1] + m[1] * 1.33 - d[1] * .14, b[0] + m[0] * 1.33 + d[0] * .14, b[1] + m[1] * 1.33 + d[1] * .14, ...b]) }
  return y ? [...out, ['L', p.at(-1)[0], y], ['L', p[0][0], y], ['Z']] : out }
// A choppy sea: crests w wide and a high, leaning with the wind.
const SEA = (y, a, w, x0 = -60, d = 1) => { const n = Math.ceil((1560 - x0) / w), out = [['M', x0, y]]
  for (let i = 0; i < n; i++) { const x = x0 + i * w, h = a * [1, .72, .9, .62][i % 4]; out.push(...(d > 0 ? [['C', x + w * .38, y + a * .1, x + w * .6, y - h * .4, x + w * .72, y - h], ['C', x + w * .74, y - h * .4, x + w * .84, y, x + w, y]] : [['C', x + w * .16, y, x + w * .26, y - h * .4, x + w * .28, y - h], ['C', x + w * .4, y - h * .4, x + w * .62, y + a * .1, x + w, y]])) }
  return [...out, ['L', x0 + n * w, 1530], ['L', x0, 1530], ['Z']] }
const drop = (x, y, q, a = 0, c = 'M') => at('drop', x, y, q / 20, a, () => r(c, B('0,-34! 13,-4 14,10 0,21 -14,10 -13,-4')))
// Small fish swimming to the left: one outline from the lips to the tail. kind 0 damsel, 1 slim, 2 tall, 3 round.
const FISH = ['-100,4 -64,-34 -6,-50 50,-32 86,-12! 108,-30 142,-50! 124,0 142,50! 108,30 86,12! 50,32 -6,50 -64,38', '-130,4 -84,-24 -10,-34 60,-22 104,-9! 128,-26 164,-42! 146,0 164,42! 128,26 104,9! 60,22 -10,34 -84,28', '-92,6 -60,-40 -16,-78 40,-128! 44,-70 64,-24 78,-12! 100,-30 124,-44! 112,0 124,44! 100,30 78,12! 64,24 44,70 40,128! -16,78 -60,46', '-92,0 -70,-48 -6,-72 54,-44 80,-14! 102,-38 134,-46! 120,0 134,46! 102,38 80,14! 54,44 -6,72 -70,48']
const swim = (x, y, k, rot, c, c2 = c, kind = 0, band = 'S') => at('swim', x, y, k, rot, () => { const big = Math.abs(Array.isArray(k) ? k[1] : k) > .75, body = B(FISH[kind]), w = [84, 102, 76, 78][kind]
  if (kind !== 2) r(c2, B(['-40,-38! -10,-78 40,-74 62,-24!', '-30,-26! 0,-60 40,-52 50,-20!', '', '-40,-58! 0,-100 50,-90 60,-34!'][kind]))
  r(c, body); within(body, () => { if (big || c2 !== c) r(c2, B(`${w},-60! ${w - 8},0 ${w},60! 200,60! 200,-60!`)); if (big && kind !== 1) r(band, B('-28,-140! -14,0 -28,140! 14,140! 26,0 14,-140!')); if (big && kind === 1) r(band, B('-150,14! -60,-4 40,-4 110,0! 110,60! -150,60!')) }); ink(body)
  if (!big) ink(O('-34,-30 -24,0 -34,30'), 4); else if (kind !== 1) ink(O(`-42,-22 -34,4 -42,28`), 4)
  dot([-66, -96, -60, -60][kind], [-6, -4, -6, -12][kind], Math.max(7, 5 / (Array.isArray(k) ? k[1] : k))) })
// A jointed leg: thigh, shin and a pointed foot.
const leg = (c, c2, t, w = 26) => { const p = t.split(' ').map(q => q.split(',').map(Number)); each(p.length - 1, i => { const j = p.length - 2 - i, a = p[j], b = p[j + 1], last = j === p.length - 2, k = w * (1 - j * .16), d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, l = Math.hypot(b[0] - a[0], b[1] - a[1]); at('leg', a[0], a[1], 1, d, () => r(j % 2 ? c2 : c, last ? B(`${-k * .5},0 ${-k * .2},${-k * .8} ${l * .4},${-k * .72} ${l},0! ${l * .4},${k * .5} ${-k * .2},${k * .8}`) : B(`${-k * .6},0 ${-k * .1},${-k * .8} ${l * .45},${-k * 1.05} ${l * .9},${-k * .9} ${l + k * .35},0 ${l * .9},${k * .85} ${l * .45},${k * .95} ${-k * .1},${k * .8}`))) }) }
// A pincer that points to the right, its wrist at 0,0.
const claw = (c, c2, open = 0) => { at('thumb', 118, -62, 1, -open, () => r(c2, B('-50,30! -40,-30 20,-78 90,-84 160,-40 190,26! 150,6 128,14! 104,0 82,14! 60,8 40,30 20,52!'))); r(c, B('-20,0 0,-62 60,-104 130,-96 172,-40! 170,0 184,30! 206,20 226,34! 250,20 270,28! 306,14 330,-20! 340,50 290,104 200,128 90,116 10,70')); ink(O('20,-30 50,-66 96,-78'), 4) }
const bowline = (x, y, l, a, k) => [['M', x, y], bow([x, y], pol(x, y, l, a), k)]
// ---- bodies in one piece
const area = sh => { const p = sh.filter(q => q.length > 1).map(q => q.slice(-2)); return p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) }
const back = sh => { const q = sh.filter(c => c[0] !== 'Z'), out = [['M', ...q.at(-1).slice(-2)]]; for (let i = q.length - 1; i > 0; i--) { const to = q[i - 1].slice(-2), c = q[i]; out.push(c[0] === 'C' ? ['C', c[3], c[4], c[1], c[2], ...to] : ['L', ...to]) } return [...out, ['Z']] }
// Several outlines as one area without lines between them: a limb runs open into the body. HALO is the heavy contour of
// all of them and comes first; what lies over the body is drawn with ink.
const halo = (shapes, w = 20) => shapes.forEach(s => ink(s, w))
const mass = (c, shapes, w = 6) => { shapes.forEach(s => ink(s, w)); r(c, shapes.flatMap(s => area(s) < 0 ? back(s) : s), 0) }
// A sheet of water thrown up from the focus (fx, fy): its edge runs along the points and breaks into n fingers and drops, h the
// longest; closed along y, with lines of flow. Loose drops of color c2 fly before it.
const sheet = (c, t, n, h, fx, fy, y, c2 = 0) => { const e = EVEN(t, n), out = [Object.assign([e[0][0], y], { corner: true }), e[0]], far = []
  for (let i = 0; i < n; i++) { const a = e[i], b = e[i + 1], m = mid(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.atan2(m[1] - fy, m[0] - fx) * 180 / Math.PI, g = h * [1, .42, .74, .3, .88, .5, .66][i % 7], z = Math.min(l * .27, [17, 12, 15, 11, 16, 12, 14][i % 7]), s = Math.sign(area([['M', ...a], ['L', ...b], ['L', fx, fy]])) || 1, tip = pol(...m, g, d), nk = pol(...m, Math.max(g * .35, g - z * 2.6), d), p = q => pol(...tip, z, d - s * q)
    if (g < h * .6) { const u = pol(...m, g * .7, d); out.push(mid(a, u, .75), pol(...m, g * .9, d), mid(b, u, .75), b) } else out.push(pol(...nk, z * .85, d - s * 90), p(80), p(0), p(-80), pol(...nk, z * .85, d + s * 90), b); if (g > h * .7) far.push(pol(...m, g + 62 + i * 13 % 26, d))
    const o = f => mid([fx, fy], m, f); if (l > 30) far.push(['line', o(.52 + i % 3 * .06), o(.7), o(.9 - i % 2 * .08)]) }
  out.push(Object.assign([e[n][0], y], { corner: true })); r(c, B(out)); for (const q of far) if (q[0] === 'line') ink(L(q.slice(1)), 4); else if (c2) r(c2, E(...q, 16)) }
// One link of a crab's arm or leg, from x, y to u, v, with the fold before its joint.
const link = (c, x, y, u, v, a, b) => { const d = Math.atan2(v - y, u - x) * 180 / Math.PI, l = Math.hypot(u - x, v - y); at('link', x, y, 1, d, () => { r(c, B(`${-a * .7},0 ${-a * .2},${-a * .9} ${l * .35},${-(a + b) * .56} ${l * .85},${-b * 1.05} ${l + b * .5},${-b * .3} ${l + b * .5},${b * .4} ${l * .85},${b} ${l * .35},${(a + b) * .5} ${-a * .2},${a * .85}`)); ink(O([[l * .84, -b * .8], [l * .78, 0], [l * .84, b * .75]]), 4) }) }
// Fish of the reef, swimming to the left, nose at -120, tail at 150. c the body, c2 the fins, c3 the markings.
const REEF = {
  tang: { fins: ['-66,-40! -36,-84 40,-94 100,-58 112,-12!', '-40,56! -10,92 60,86 104,50 112,12!', '108,-12! 130,-48 172,-82! 152,-30 152,30 172,82! 130,48 108,12!'], body: '-112,8 -88,-34 -30,-62 40,-56 92,-18 118,-14! 118,14! 92,18 40,56 -30,62 -88,40', marks: ['-54,-100! -30,-40 10,-6 100,-10! 60,-26 20,-44 -6,-100!'], eye: [-74, -10], gill: '-46,-10 -36,14 -46,34', side: '-20,14 6,6 20,22 2,32' },
  idol: { fins: ['-34,-70! 10,-150 90,-214 200,-240! 130,-184 84,-120 76,-46!', '-20,72! 10,132 66,166! 64,110 74,46!', '106,-12! 126,-40 146,-50! 138,0 146,50! 126,40 106,12!'], body: '-126,16! -98,-6 -62,-56 -10,-84 50,-68 90,-16 112,-12! 112,12! 90,18 50,72 -10,86 -60,58 -94,28', marks: ['-64,-120! -44,-20 -52,120! -8,120! 2,0 -16,-120!', '46,-120! 60,0 46,120! 96,120! 90,-120!'], eye: [-74, -12] },
  wrasse: { fins: ['-74,-30! -50,-62 40,-66 108,-46 120,-12!', '-6,34! 20,60 90,50 118,14!', '114,-16! 146,-40 182,-30 190,0 182,30 146,40 114,16!'], body: '-142,8 -116,-22 -50,-42 40,-38 120,-16! 120,16! 40,38 -50,40 -116,28', marks: ['-150,6! -80,-8 -20,8 40,-6 130,2! 130,-60! -150,-60!'], eye: [-104, -4], gill: '-66,-18 -58,4 -68,24', side: '-34,12 -10,8 0,20 -20,28' },
  butterfly: { fins: ['-34,-66! 0,-106 70,-108 106,-56 104,-6!', '-24,68! 10,104 70,104 104,56 104,8!', '98,-14! 128,-34 156,-32! 148,0 156,32! 128,34 98,14!'], body: '-128,14! -100,-4 -66,-48 -14,-74 46,-66 88,-26 108,-12! 108,14! 88,26 46,68 -14,76 -64,52 -98,24', marks: ['-86,-90! -76,0 -90,90! -52,90! -44,0 -52,-90!'], spot: [54, -30, 17], eye: [-66, -10] },
  trigger: { fins: ['14,-70! 60,-116 96,-74 104,-18!', '14,74! 60,114 98,70 104,20!', '106,-18! 132,-34 160,-52! 154,0 160,52! 132,34 106,18!', '-34,-58! -30,-108 6,-90 6,-66!'], body: '-126,20 -100,-14 -50,-62 14,-74 86,-28 116,-18! 116,18! 86,30 20,76 -40,72 -96,46', marks: ['-60,120! -20,20 60,-120! 130,-120! 60,0 30,120!'], eye: [-56, -28], gill: '-40,0 -34,20 -44,38' },
  damsel: { fins: ['-46,-36! -14,-82 44,-78 78,-20!', '10,40! 34,72 66,56 80,18!'], body: '-104,6 -72,-34 -10,-52 50,-34 84,-12! 108,-32 144,-54! 126,0 144,54! 108,32 84,12! 50,34 -10,52 -72,42', marks: ['-34,-120! -18,0 -34,120! 6,120! 18,0 6,-120!'], eye: [-66, -8], gill: '-50,-20 -42,4 -50,26' },
  sardine: { fins: ['0,-28! 24,-58 48,-46 56,-22!'], body: '-134,4 -92,-24 -10,-34 60,-22 106,-9! 130,-26 168,-44! 148,0 168,44! 130,26 106,9! 60,22 -10,34 -90,28', marks: [], eye: [-98, -4], gill: '-72,-18 -64,2 -74,20', line: '-52,-4 20,0 96,0' }
}
const reef = (kind, x, y, k, a, c, c2 = c, c3 = 'S') => at('reef', x, y, k, a, () => { const f = REEF[kind], S = B(f.body), big = Math.abs(Array.isArray(k) ? k[1] : k)
  for (const t of f.fins) { r(c2, B(t)); } r(c, S); within(S, () => { for (const t of f.marks) r(c3, B(t)); if (f.spot) r(c3, E(...f.spot)) }); ink(S)
  if (f.gill) ink(O(f.gill), 4); if (f.side) ink(O(f.side), 4); if (f.line && big > .79) ink(O(f.line), 4); ink(O([[f.eye[0] - 34, f.eye[1] + 26], [f.eye[0] - 22, f.eye[1] + 30], [f.eye[0] - 12, f.eye[1] + 26]]), 4); pupil(...f.eye, Math.max(9, 7 / big)) })
// Where a body leaves the water: a low collar of foam in front of it, and rings.
// An outline from two edges that both run the same way and share their ends: the back and the belly of a body.
const rim = (a, b) => B(a.trim() + ' ' + b.trim().split(/\s+/).reverse().join(' '))
// Bent evenly round a circle of radius q below the figure: its back stretches, its belly is pressed together.
const arch = q => (x, y) => [(q - y) * Math.sin(x / q), q - (q - y) * Math.cos(x / q)]
// ---- swimmers and splashes
// As warp, but a long curve is cut into pieces first, so that it truly follows f.
const bend = (sh, f, step = 90) => { const out = []; let p = null; for (const [o, ...v] of sh) { if (o === 'Z') { out.push(['Z']); continue } if (o === 'M') { p = v; out.push(['M', ...f(...v)]); continue }
  let q = o === 'L' ? [...mid(p, v, 1 / 3), ...mid(p, v, 2 / 3), ...v] : v, a = p; const e = q.slice(4), n = Math.max(1, Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) / step))
  for (let i = 0; i < n; i++) { const t = 1 / (n - i), b = q.slice(0, 2), c = q.slice(2, 4), ab = mid(a, b, t), bc = mid(b, c, t), ce = mid(c, e, t), x = mid(ab, bc, t), y = mid(bc, ce, t), z = i === n - 1 ? e : mid(x, y, t); out.push(['C', ...f(...ab), ...f(...x), ...f(...z)]); a = z; q = [...y, ...ce, ...e] } p = e } return out }
// A swimmer drawn straight and then bent by f. `limbs` grow out of the dark body without a line, `far` lies behind it, `near`
// before it; `skin` draws what is cut off at the body: belly, patches, light.
const beast = ({ body, limbs = [], far = [], near = [], c = 'U', cf = c, cn = c, f = (x, y) => [x, y], w = 20, skin = () => {} }) => { const S = t => bend(typeof t === 'string' ? B(t) : t, f), b = S(body), l = limbs.map(S), n = near.map(S)
  for (const t of far) { ink(S(t), w); r(cf, S(t)) } halo([b, ...l, ...n], w); mass(c, [b, ...l], 8); within(b, skin); n.forEach(t => r(cn, t, 8)) }
// Flukes lie flat: a plan as seen from above, laid over in perspective. x, y the end of the tail, sx and sy the slant.
const FLUKE = (x, y, k = 1, sx = .35, sy = .42, dir = 1, t = '-60,-22! 0,-30 44,-62 84,-124 100,-190 92,-240! 140,-206 168,-140 160,-64 132,0! 160,64 168,140 140,206 92,240! 100,190 84,124 44,62 0,30 -60,22!') => warp(B(t), (a, b) => [x + k * (a * dir - b * sx), y + k * (b * sy)])
// The veins of the same flukes: the ridge to the notch and two lines in each lobe.
const flukeLines = (x, y, k, sx, sy, dir, f) => { for (const t of ['0,0 50,0 104,0', '46,34 92,96 118,168', '84,30 124,82 140,142', '46,-34 92,-96 118,-168', '84,-30 124,-82 140,-142']) ink(bend(warp(O(t), (a, b) => [x + k * (a * dir - b * sx), y + k * b * sy]), f), 4) }
// Water thrown up from (fx, fy): pointed tongues along the points, h high, leaning outwards; drops fly on from the longest.
const CROWN = (t, n, h, fx, fy) => { const e = EVEN(t, n), out = [['M', ...e[0]]], tips = []; for (let i = 0; i < n; i++) { const a = e[i], b = e[i + 1], m = mid(a, b), d = Math.atan2(m[1] - fy, m[0] - fx) * 180 / Math.PI, g = h * [.62, 1, .5, .84, .42, .95, .56, .78][i % 8], tip = pol(...m, g, d), v = [b[0] - a[0], b[1] - a[1]], k = pol(0, 0, g * .55, d)
  out.push(['C', a[0] + v[0] * .3, a[1] + v[1] * .3, tip[0] - k[0] - v[0] * .1, tip[1] - k[1] - v[1] * .1, ...tip], ['C', tip[0] - k[0] + v[0] * .1, tip[1] - k[1] + v[1] * .1, b[0] - v[0] * .3, b[1] - v[1] * .3, ...b]); tips.push([...tip, d, g, m, a]) } return { out, tips, e } }
const crown = (c, t, n, h, fx, fy, y, c2 = 0, ks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) => { const { out, tips, e } = CROWN(t, n, h, fx, fy); r(c, [...out, ['L', e[n][0], y], ['L', e[0][0], y], ['Z']]); tips.forEach(([x, z, d, g, m, a], i) => { if (g > h * .7) { ink([['M', ...mid(m, [fx, fy], .1)], bow(mid(m, [fx, fy], .1), pol(...m, g * .5, d), .06)], 4); if (c2 && ks.includes(i)) at('drop', ...pol(x, z, 56 + i % 3 * 8, d), 1.15 + i % 2 * .2, d + 90, () => r(c2, B('0,-38! 15,-4 17,12 0,24 -17,12 -15,-4'))) } else if (Math.hypot(a[0] - fx, a[1] - fy) > 160) ink([['M', ...mid(a, [fx, fy], .1)], bow(mid(a, [fx, fy], .1), mid(a, [fx, fy], .34), .05)], 4) }) }
// Barnacles: rings of different size, close together.
const barnacles = list => list.forEach(([x, y, q]) => { ink(E(x, y, q), 5); if (q > 10) ink(E(x + q * .1, y - q * .1, q * .36), 4) })
// Rings of water, broken lines on the sea.
const ripples = list => list.forEach(([x, y, w]) => ink(O([[x - w, y + 6], [x - w * .4, y - w * .16], [x + w * .2, y - w * .1], [x + w, y + 8]]), 4))
const gulls = list => list.forEach(([x, y, k]) => ink(O([[x - 56 * k, y - 4 * k], [x - 26 * k, y - 24 * k], [x, y], [x + 24 * k, y - 26 * k], [x + 56 * k, y - 10 * k]]), 6))
const bank = (c, x, y, k, v = 0) => at('cloud', x, y, k, 0, () => r(c, B(['-190,40! -214,0 -170,-34 -128,-26 -110,-84 -40,-104 4,-66 50,-92 104,-70 112,-26 164,-34 200,4 180,40!', '-160,34! -180,0 -130,-26 -96,-16 -70,-66 -4,-74 30,-36 76,-50 120,-24 160,-10 168,34!'][v])))
// A fan shell: ribs with round ends from the hinge, two ears below.
const fanshell = (x, y, k, rot, cs = 'YS', ear = 'P') => at('fan', x, y, k, rot, () => { r(ear, B('-74,96! -66,164! 0,154 66,164! 74,96!')); const e = i => pol(0, 118, [216, 254, 282, 292, 282, 254, 216][i], -156 + i * 22)
  each(6, i => { const a = e(i), b = e(i + 1), m = mid(a, b), v = [m[0] * .13, (m[1] - 118) * .13]; r(cs[i % 2], [['M', i * 6 - 18, 130], ['L', ...a], ['C', a[0] + v[0], a[1] + v[1], b[0] + v[0], b[1] + v[1], ...b], ['L', i * 6 - 12, 130], ['Z']]) }); for (const q of [150, 216]) each(6, i => ink(ARC(0, 118, q, -152 + i * 22, -138 + i * 22), 4)) })
// Brain coral as one dome with short winding furrows.
const dome = (x, y, w, h, c = 'P') => { const D = B(`${x - w / 2},${y}! ${x - w * .5},${y - h * .45} ${x - w * .33},${y - h * .86} ${x},${y - h} ${x + w * .33},${y - h * .86} ${x + w * .5},${y - h * .45} ${x + w / 2},${y}!`); r(c, D); for (const [u, v, a] of [[-.22, .64, -36], [.04, .78, 0], [.28, .58, 40], [-.3, .24, -10], [0, .42, 4], [.26, .22, 8]]) at('fold', x + u * w, y - v * h, w / 260, a, () => ink(O('-24,4 -10,-7 4,5 22,-3'), 4)) }
// ---- swimmers along a spine (dolphins, orcas, whale, shark, narwhals, the school)
// A body is drawn straight, its head at x = 0, its tail at x = len, the back above the line (y < 0), and then laid along the
// points t, which run from the head to the tail. side -1 when it swims to the right, so that its back stays on top.
const spineOA = (t, len, side = 1, fat = 1) => { const n = 60, e = EVEN(t, n), k = e.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - e[i][0], p[1] - e[i][1]), 0) / len, q = i => e[Math.max(0, Math.min(n, i))]
  const dir = i => { const a = q(i - 2), b = q(i + 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const f = (x, y) => { y *= fat; const u = x / len * n, i = Math.max(0, Math.min(n - 1, Math.floor(u))), w = u - i, v = Math.max(0, Math.min(1, w)), p = mid(q(i), q(i + 1), v), a = mid(dir(i), dir(i + 1), v), l = Math.hypot(...a), d = [a[0] / l, a[1] / l], o = (w - v) * len / n * k; return [p[0] + d[0] * o - d[1] * y * k * side, p[1] + d[1] * o + d[0] * y * k * side] }
  f.k = k; f.side = side; f.turn = x => { const a = f(x - 4, 0), b = f(x + 4, 0); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }
  f.sh = t => bend(typeof t === 'string' ? B(t) : t, f, 36); f.ink = (t, w = 4) => ink(bend(O(t), f, 36), w); return f }
// A stiff part (flipper, fluke) set on the body at x, y: turned by `rot` against the spine there, squeezed by sx, sy.
const rigOA = (f, x, y, rot, sx = 1, sy = sx) => { const p = f(x, y), a = (f.turn(x) + rot * f.side) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); const g = (u, v) => { u *= sx * f.k; v *= sy * f.k * f.side; return [p[0] + c * u - n * v, p[1] + n * u + c * v] }
  g.sh = t => warp(B(t), g); g.ink = (t, w = 4) => ink(warp(O(t), g), w); return g }
// Flukes seen from above: two mirrored curved blades with a notch. near and far stretch the blades, lean shears them.
const flukeOA = (f, x, { rot = 0, sx = 1, near = 1, far = 1, lean = 0, half = '-50,17! 0,20 34,62 66,120 96,176 118,214! 138,170 142,116 128,58 98,0!' } = {}) => { const g = rigOA(f, x, 0, rot), m = (a, b) => g(a * sx + b * lean, b * (b > 0 ? near : far)), h = half.split(' '), up = h.slice(0, -1).reverse().map(q => { const [a, b] = q.replace('!', '').split(','); return `${a},${-b}${q.endsWith('!') ? '!' : ''}` })
  return { shape: warp(B([...h, ...up].join(' ')), m), line: (t, w = 4) => ink(warp(O(t), m), w) } }
// One dark area out of several outlines (cape, flipper, flukes) without lines where they meet; w the line around it.
const joinOA = (c, shapes, w = 12) => { shapes.forEach(s => ink(s, w)); r(c, shapes.flatMap(s => area(s) < 0 ? back(s) : s), 0) }
// As fanshell, its growth lines short enough to stay clear of the ribs when it is small.
const fanB = (x, y, k, rot, cs = 'YS', ear = 'P') => at('fan', x, y, k, rot, () => { r(ear, B('-74,96! -66,164! 0,154 66,164! 74,96!')); const e = i => pol(0, 118, [216, 254, 282, 292, 282, 254, 216][i], -156 + i * 22)
  each(6, i => { const a = e(i), b = e(i + 1), m = mid(a, b), v = [m[0] * .13, (m[1] - 118) * .13]; r(cs[i % 2], [['M', i * 6 - 18, 130], ['L', ...a], ['C', a[0] + v[0], a[1] + v[1], b[0] + v[0], b[1] + v[1], ...b], ['L', i * 6 - 12, 130], ['Z']]) }); for (const q of [150, 216]) each(6, i => ink(ARC(0, 118, q, -149 + i * 22, -141 + i * 22), 4)) })
// Water as round billows along the points (left to right), closed along y, with a curl inside the larger ones: arcs that meet in
// clean corners, k their height in chords.
const billowOA = (t, n, k = .5) => { const w = Array.from({ length: n }, (_, i) => [1, .7, 1.25, .85, 1.1, .65][i % 6]), all = w.reduce((a, b) => a + b); let u = 0; const e = EVEN(t, 120), p = [e[0], ...w.map(q => e[Math.round((u += q) / all * 120)])]
  return [['M', ...p[0]], ...w.map((_, i) => { const a = p[i], b = p[i + 1], d = [b[0] - a[0], b[1] - a[1]], q = k * 1.33; return ['C', a[0] + d[1] * q, a[1] - d[0] * q, b[0] + d[1] * q, b[1] - d[0] * q, ...b] })] }
const foamOA = (c, t, n, k, y, w = 6) => { const s = billowOA(t, n, k), e = s.at(-1).slice(5); r(c, [...s, ['L', e[0], y], ['L', s[0][1], y], ['Z']], w); let p = s[0].slice(1); s.slice(1).forEach((a, i) => { const e = a.slice(5), m = mid(p, e), g = q => mid(m, q, .66); if (i % 2 === 0 && i && i < n - 1 && Math.hypot(e[0] - p[0], e[1] - p[1]) > 90) ink([['M', ...g(mid(p, a.slice(1, 3), .55))], ['C', ...g(mid(p, a.slice(1, 3), .95)), ...g(mid(a.slice(1, 3), a.slice(3, 5), .3)), ...g(mid(a.slice(1, 3), a.slice(3, 5), .75))]], 4); p = e }) }
// Loose round drops: [x, y, q]; the small ones are only lines.
const dropsOA = (c, list) => list.forEach(([x, y, q]) => q > 20 ? r(c, E(x, y, q), 5) : ink(E(x, y, q), 5))
// A long swell in front: a band of foam lies along its crest, its lower edge in round lobes. `lower` runs from right to left.
const swellOA = (c, c2, crest, lower, n, k) => { const p = crest.split(' ').map(q => q.split(',').map(Number)), f = billowOA(lower, n, k); r(c, [...O(crest), ['L', p.at(-1)[0], 1530], ['L', p[0][0], 1530], ['Z']]); r(c2, [...O(crest), ['L', ...f[0].slice(1)], ...f.slice(1), ['Z']]) }
// Gulls far off: two clean arcs that meet in the body.
const gullsOA = list => list.forEach(([x, y, k]) => ink([['M', x - 60 * k, y - 4 * k], ['C', x - 46 * k, y - 30 * k, x - 16 * k, y - 30 * k, x, y], ['C', x + 14 * k, y - 34 * k, x + 44 * k, y - 38 * k, x + 62 * k, y - 14 * k]], 6))
export default [
scene('whale', 'Breaching Whale', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1200, 330, 240)); r('O', E(1200, 330, 165)); bank('S', 1350, 590, .95); bank('S', 830, 130, .7, 1)
    r('L', P('-20,980 -20,880 70,800 160,880 270,820 390,920 480,980')); ink(O('70,800 90,860 66,920'), 4); ink(O('270,820 286,880 262,930'), 4); land('U', '-10,970 1510,970') })
  r('U', SEA(1090, 34, 230, -60, -1), 5)
  foamOA('M', '760,1330 800,1180 900,1080 1040,1050 1180,1070 1310,1140 1390,1230 1410,1330', 7, .52, 1400); dropsOA('M', [[1230, 930, 28], [1330, 990, 23], [1190, 850, 15], [1450, 1000, 25], [1400, 930, 14], [1290, 880, 13]])
  at('whale', 0, 0, 1, 0, () => { const w = 20, f = spineOA('330,170 420,290 540,420 670,570 780,740 870,940 920,1180 930,1420', 800, 1, .98)
    const top = '0,-8! 6,-34 40,-52 110,-66 190,-84 270,-108 370,-128 470,-134 580,-126 700,-108 800,-90!'
    const low = '0,-8! -10,30 6,76 60,120 130,148 220,158 320,154 430,140 540,122 660,104 800,86!', jaw = '0,-8! 50,-18 110,-20 160,-10 196,16! 240,36 300,44 420,44 540,42 680,40 800,40!'
    const F = '-60,-34! -20,-52 40,-54 100,-46 170,-28 240,4 300,48 344,96 360,140! 336,148 310,134! 280,138 254,114! 226,118 198,94! 168,96 142,72! 112,74 84,54! 50,52 10,44 -40,34!'
    const near = rigOA(f, 318, 46, 54, 1.1), body = f.sh(rim(top, low))
    
    // The far flipper is held up and out, its knobs on the front edge as on the near one.
    const G = B('495,756! 407,733 307,698 205,646 110,580 36,510! 64,470 102,478! 134,464 160,500! 186,490 208,526! 234,514 256,550! 290,534 350,590 420,650!'); ink(G, w); r('U', G); r('M', B('78,521! 140,536 222,574 314,619 407,676! 321,664 220,623 137,574!'), 5)
    halo([body, near.sh(F)], w); r('S', body)
    within(body, () => { for (const [v, e] of [[.1, .92], [.28, .92], [.46, .92], [.64, .92], [.82, .92]]) { const V = (u, v) => mid(along(jaw, u).p, along(low, u).p, v); f.ink(Array.from({ length: 16 }, (_, i) => V(.03 + (e - .03) * i / 15, v)), 5) } })
    joinOA('U', [f.sh(rim(top, jaw)), near.sh(F)]); near.ink('-56,-34 -20,-52 40,-54 100,-46', 6)
    within(near.sh(F), () => r('M', near.sh('10,4! 60,-22 120,-18 190,14 256,58 318,114! 240,90 160,62 90,40 40,24!'), 5))
    pupil(...f(214, -14), 16); f.ink('186,-30 212,-42 244,-24', 5); f.ink('190,14 216,16 244,4', 5); f.ink('176,-46 210,-62 252,-48'); f.ink('236,-88 252,-80 270,-92', 5)
    for (const [x, y, q] of [[36, -34, 11], [72, -42, 13], [112, -48, 12], [150, -56, 13], [92, -26, 9], [136, -32, 10], [58, -22, 8]]) ink(E(...f(x, y), q), 5)
    barnacles([[300, -20, 15], [322, -36, 11], [324, -12, 10], [500, 4, 13], [518, -14, 9]].map(([x, y, q]) => [...f(x, y), q]))
    for (const [x, y, a, b, q] of [[400, -92, 34, 13, 4], [470, -100, 26, 11, 0], [440, -66, 24, 11, 6], [540, -92, 30, 12, -4]]) r('L', bend(E(x, y, a, b, q), f), 5)
    f.ink('360,-50 420,-34 480,-34', 5); f.ink('380,-28 430,-14 474,-14', 5); f.ink('570,-40 610,-32 650,-34') })
  bold(() => foamOA('K', '560,1360 610,1260 730,1205 890,1200 1050,1200 1190,1220 1290,1290 1310,1370', 7, .45, 1420), 3)
  r('U', SEA(1300, 40, 280, -190)); r('K', SEA(1425, 38, 320, -60, -1)); ripples([[90, 1376, 60], [360, 1376, 56], [660, 1386, 70], [930, 1376, 60], [1200, 1386, 60], [1430, 1370, 50], [190, 1476, 70], [560, 1476, 60], [860, 1480, 80], [1250, 1476, 70], [110, 1040, 60], [60, 1180, 40], [1440, 1030, 40]])
  gullsOA([[110, 130, 1], [130, 290, .7]])
}),
scene('dolphins', 'Dolphin Arc', () => {
  bg('S', 4); pen(5, () => { r('Y', E(560, 930, 500)); r('O', E(560, 930, 370)); bank('P', 1240, 170, 1.1); bank('P', 110, 330, .85, 1)
    r('L', B('-20,1010! -20,900! 70,870 150,910 230,890 330,1010!')); r('L', B('1240,1010! 1310,900 1400,850 1520,740! 1520,1010!')); ink(O('230,890 226,930 240,960'), 4); ink(O('1400,850 1410,910'), 4); land('U', '-10,1000 1510,1000') })
  r('K', SEA(1110, 28, 210, -100, -1), 5)
  // Both swim to the right: the mother over the top of her leap, the calf on its way up out of the splash.
  const dolphin = (name, t, w, fat, flip, tail, veins) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, -1, fat), fl = flukeOA(f, 985, tail || {})
    const top = '2,16! 0,4 16,-6 52,-12 92,-18! 104,-46 134,-80 190,-104 280,-124 400,-136! 450,-164 510,-206 588,-236! 566,-196 570,-150 600,-114! 700,-88 800,-58 900,-32 990,-16!'
    const cape = '2,16! 50,20 100,14 140,0 180,10 224,50 250,76! 334,70! 372,20 440,-2 540,-6 640,-14 740,-12 840,4 930,24! 960,20 990,16!'
    const low = '2,16! 6,34 50,44 104,46! 150,74 230,102 330,116 440,114 560,98 680,74 800,48 900,28 990,16!'
    const F = '-50,-40! -10,-34 40,-30 100,-10 150,26 180,78! 126,72 66,68 10,58 -34,36!', far = rigOA(f, 236, 78, flip + 24, .82), near = rigOA(f, 296, 58, flip, 1)
    const body = f.sh(rim(top, low)), dark = f.sh(rim(top, cape)); ink(far.sh(F), w); r('E', far.sh(F))
    const tail2 = tail ? [fl.shape] : []; halo([body, near.sh(F), ...tail2], w); r('S', body)
    within(body, () => { r('K', f.sh('330,60! 372,20 440,-2 540,-6 640,-14 740,-12 840,4 930,24! 860,30 760,40 640,52 520,62 420,68!')); ink(bend(O('130,58 200,82 260,98'), f), 4) })
    joinOA('E', [dark, near.sh(F), ...tail2]); near.ink('-60,-22 -24,-37 40,-30 90,-14', 6); near.ink('30,4 80,18 124,44'); near.ink('10,28 60,42 96,54')
    const V = spineOA(t, 1000, -1, fat); pupil(...f(168, -26), 14 * f.k / 1.3 + 3); V.ink('142,-38 166,-50 194,-38', 5)
    f.ink('104,13 128,6 146,-10', 6); f.ink('204,-88 222,-82 240,-92', 5); f.ink('560,-206 530,-168 520,-140'); f.ink('300,-84 400,-94 480,-92'); f.ink('660,-62 740,-48 820,-34')
    for (const q of veins ? ['0,0 50,0 92,0', '30,34 66,84 100,150', '64,34 96,80 118,140', '30,-34 66,-84 100,-150', '64,-34 96,-80 118,-140'] : []) fl.line(q)
  })
  dolphin('mother', '1290,690 1220,580 1110,460 950,370 770,340 600,370 450,470 350,610 310,730', 22, .92, 44, { sx: .8, near: .76, far: .84 }, true)
  foamOA('M', '430,1330 460,1220 540,1140 640,1110 760,1110 880,1160 960,1230 990,1330', 7, .52, 1400); dropsOA('M', [[470, 1080, 26], [560, 1010, 23], [390, 1140, 23], [1010, 1130, 26], [1080, 1080, 23]])
  dolphin('calf', '1262,900 1170,866 1064,862 950,896 860,960 790,1050 750,1150 730,1260', 22, 1.04, 52, null, false)
  foamOA('K', '540,1370 580,1260 680,1210 800,1215 900,1270 940,1370', 5, .45, 1400)
  r('U', SEA(1240, 44, 270, -170))
  // The breaker in front: from the trough on the left its face climbs to a crest that curls over to the left; foam hangs along the
  // lip and runs down the face in bands.
  at('wave', 56, 44, 1, 0, () => { const W = B('-120,1310! 60,1280 240,1300 420,1366 600,1406 780,1404 920,1370 1010,1314 1040,1262 1024,1226! 986,1236 950,1270! 936,1220 960,1172 1020,1136 1110,1120 1210,1130 1330,1158 1430,1162 1520,1146! 1520,1530! -120,1530!'); r('K', W, 7)
    within(W, () => { r('M', B('1000,1212! 1068,1262 1050,1344 960,1406 800,1444 600,1448 420,1412 240,1344 60,1320 -140,1350! -140,1392! 60,1364 240,1390 420,1460 600,1496 820,1488 1000,1436 1110,1350 1124,1230 1066,1126!'), 5)
      r('M', B('1180,1130! 1210,1230 1200,1330 1130,1420 1000,1500 900,1540! 1040,1540! 1180,1460 1270,1360 1280,1250 1240,1140!'), 5) }); ink(W, 7)
    r('M', [...billowOA('930,1290 924,1210 956,1150 1030,1106 1120,1092 1220,1104 1320,1146', 7, .42), ['C', 1290, 1190, 1240, 1170, 1190, 1164], ['C', 1130, 1150, 1080, 1160, 1040, 1190], ['C', 1010, 1210, 990, 1250, 930, 1290], ['Z']], 6)
    ink(O('300,1450 420,1494 520,1510'), 4); ink(O('1336,1230 1340,1330 1290,1420'), 4); ink(O('1396,1250 1402,1350 1370,1440'), 4) })
  dropsOA('M', [[916, 1160, 22], [896, 1352, 14], [836, 1326, 13]])
  ripples([[1380, 1080, 50], [110, 1070, 50], [160, 1200, 50], [1440, 1150, 40]])
  gullsOA([[340, 120, .9], [450, 200, .7]])
}),
scene('octopus', 'Octopus Garden', () => {
  bg('K', 4); pen(4, () => { r('M', P('120,-10 330,-10 200,1510 -200,1510')); r('M', P('620,-10 860,-10 1010,1510 560,1510')); r('M', P('1130,-10 1300,-10 1600,1510 1330,1510'))
    land('U', '-10,980 120,880 240,930 360,860 520,960 760,1010 980,950 1130,870 1290,930 1400,850 1510,900') })
  land('S', '-10,1230 300,1180 760,1210 1200,1180 1510,1240')
  pen(5, () => { r('L', CORAL(90, 1420, -88, [0, 230, 36, [-30, 130, 30, [-22, 90, 25], [26, 100, 25]], [14, 170, 30, [-20, 100, 25], [28, 80, 25]]])); seafan(1420, 1240, .95, 'P', 6) })
  r('B', B('250,1530! 320,1300 520,1210 760,1190 990,1220 1180,1300 1250,1530!')); ink(O('430,1330 500,1300 570,1310'), 4); ink(O('900,1290 980,1290 1030,1320'), 4)
  const shell = () => { r('Y', B('0,-100! 84,-60 110,30 60,110 -30,124 -100,70 -100,-20 -60,-80')); ink(O(Array.from({ length: 16 }, (_, i) => pol(6, 14, 84 - i * 4.8, -100 + i * 42))), 5) }
  const W = [56, 53, 48, 43, 37, 32, 27, 23, 19, 15], arm = (name, way, c, side, n = 6, w = W) => at(name, 0, 0, 1, 0, () => { const t = EVEN(way), S = STRIP(t, w, side * -.12, side, .03, .84, 1); ink(LIMB(t, w.map((v, i) => v + 7 - i * .55), 60), 2, true); r(c, LIMB(t, w, 60)); r('S', S); pen(4, () => each(n, i => { const u = .13 + i * .07; r('Y', E(...on(t, w, u, side * .44), [18, 18, 17.5, 17, 16.5, 16, 15][i])) })); each(4, i => { const u = .13 + n * .07 + i * .045; ink(E(...on(t, w, u, side * .45), 9 - i), 4) }) })
  const by = (x, y, q, t) => CURL(t, x, y, q)
  arm('arm', by(118, .72, 1, '660,740 520,700 380,620 280,500 260,350'), 'R', 1)
  arm('arm', by(96, .8, -1, '860,740 1010,740 1140,680 1220,560 1200,420'), 'R', -1)
  arm('arm', by(120, .62, -1, '650,790 480,830 330,800 200,850 110,960'), 'O', -1)
  arm('arm', by(80, .8, -1, '860,800 1020,880 1170,860 1290,790 1350,670'), 'O', 1)
  arm('arm', by(100, .75, 1, '680,830 600,990 470,1090 320,1110 190,1190'), 'R', -1)
  arm('arm', by(104, .78, -1, '800,850 830,1000 760,1130 620,1220 460,1270'), 'O', -1)
  arm('arm', by(110, .7, -1, '740,850 700,1010 790,1130 930,1210 1090,1230'), 'R', 1)
  at('held', 1290, 1290, 1.0, 12, () => bold(shell, 3))
  arm('arm', by(130, .6, -1, '840,830 930,960 1050,1080 1200,1130'), 'O', 1, 5)
  bold(() => at('head', 755, 480, 1, -7, () => { at('in', -755, -480, 1, 0, () => {
      const web = B([[590, 640], [560, 720], ...[[182, 200], [162, 182], [144, 192], [126, 172], [108, 190], [90, 172], [72, 190], [54, 172], [36, 192], [18, 182], [-2, 200]].map(([a, q]) => pol(755, 790, q, a)), [950, 720], [920, 640]]), skull = B('600,800 566,700 580,610 556,520 530,400 560,260 660,160 800,130 930,170 1010,280 1010,420 950,540 926,620 936,710 900,800 830,850 750,866 670,850'); halo([skull, web], 17); mass('R', [skull, web]); for (const [a, q] of [[126, 158], [90, 158], [54, 158]]) ink(O([pol(755, 790, q, a), pol(755, 780, q * .84, a - 3), pol(755, 770, q * .72, a)]), 5); ink(O('612,806 670,850 750,866 830,850 896,806'), 5)
      r('O', B('700,210 770,190 830,230 810,290 730,290')); r('O', B('880,260 930,270 950,330 910,370 870,330')); r('O', B('610,300 660,290 680,350 640,400 600,370')); r('O', B('760,370 810,350 850,390 820,440 770,430')); r('O', E(700, 450, 28)); r('O', E(900, 450, 24))
      each(2, i => { const x = [645, 865][i]; r('O', B([[x - 84, 640], [x - 60, 570], [x, 545], [x + 60, 570], [x + 84, 640], [x + 50, 700], [x, 716], [x - 50, 700]])); r('Y', E(x, 640, 55)); pupil(x + 6, 646, 32); ink(O([[x - 56, 612], [x, 590], [x + 56, 612]]), 5) })
      ink(O('700,768 730,790 760,794 790,784 812,764'), 6); ink(O('756,560 750,600 756,640'), 4);  }) }), 4)
  at('garden', 0, 0, 1, 0, () => {
    tubes('Y', 'O', [[290, 1530, 280, 1390, 42], [370, 1530, 384, 1440, 38]]); brain(120, 1530, 260, 170, 'P'); each(5, i => r(i % 2 ? 'M' : 'G', PET(1330 + i * 26, 1530, -120 + i * 14, 0, i % 2 ? 150 : 210, 54, .4)))
    at('anemone', 670, 1525, 1, 0, () => { each(7, i => r(i % 2 ? 'P' : 'L', LIMB(`${-66 + i * 22},0 ${-104 + i * 34},-60 ${-134 + i * 44 + (i % 2 ? 14 : -8)},${-104 - Math.sin(i / 6 * Math.PI) * 44}`, [17, 19, 20], 10))) })
    at('star', 1090, 1455, 1, 14, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 44 : 104, -90 + i * 36)))); each(5, i => { ink(L([pol(0, 0, 16, -90 + i * 72), pol(0, 0, 76, -90 + i * 72)]), 4) }) })
    at('scallop', 900, 1490, 1, -10, () => { each(5, i => r(i % 2 ? 'S' : 'O', SEC(0, 40, 0, 100, -160 + i * 28, -132 + i * 28))) }) })
  reef('idol', 150, 220, .92, 6, 'Y', 'O', 'U'); reef('tang', 1330, 190, [-.95, .95], -8, 'U', 'Y', 'L'); bubble(460, 130, 28); bubble(420, 60, 22); bubble(1080, 110, 26); bubble(1130, 40, 22)
}),
scene('seahorses', 'Seahorse Pair', () => {
  bg('M', 4); pen(4, () => { r('K', B('-20,-20! 1520,-20! 1520,170! 1250,260 1000,170 750,250 480,170 230,260 -20,180!')); land('K', '-10,1090 200,1010 460,1080 750,1020 1040,1090 1300,1010 1510,1080') })
  pen(5, () => { ribbon('M', '80,1530 130,1290 60,1040 130,800 90,600', [30, 42, 42, 34, 6], 6, .16); seafan(1390, 1490, 1.3, 'L', 5); r('O', CORAL(250, 1530, -88, [0, 130, 34, [-30, 120, 27, [-22, 80, 23], [24, 80, 23]], [16, 140, 27, [-20, 90, 23], [26, 80, 23]]])) })
  land('S', '-10,1440 300,1410 750,1450 1200,1410 1510,1440')
  // The bunch of eelgrass both hold on to.
  const blade = (c, t, w) => { r(c, LIMB(EVEN(t, 30), [w * .7, w, w, w * .9, w * .6, 2], 40)); ink(O(EVEN(t, 24).slice(1, 22)), 4) }
  pen(5, () => { blade('M', '750,1500 800,1270 730,1010 790,760 740,500', 38); blade('G', '700,1500 640,1350 540,1220 520,1040 570,880', 34); blade('G', '800,1500 900,1370 940,1220 900,1040 930,850', 34); blade('M', '720,1510 690,1400 630,1290 640,1180', 30); blade('M', '780,1510 830,1420 890,1330 870,1230', 30) })
  const horse = (x, y, k, a, [c, c2, c3], way, curl, nod, cheek = true) => at('horse', x, y, k, a, () => {
    const t = EVEN(CURL(way, ...curl), 90), w = [70, 72, 72, 70, 74, 90, 108, 120, 124, 118, 102, 82, 66, 56, 50, 46, 42, 38, 35, 32, 29, 26, 23, 20, 17, 14], N = 96, s0 = 8, l = [], q = []
    // Every fourth step a ring: its ends stand out as small knobs.
    for (let i = 0; i <= N; i++) { const b = i >= s0 && i <= 84 ? [1.09, 1, .95, 1][(i - s0) % 4] : 1; l.push(on(t, w, i / N, b)); q.unshift(on(t, w, i / N, -b)) }
    const body = B([...l, along(t, 1).p, ...q]), p0 = along(t, 0).p, m = nod * Math.PI / 180, R = sh => warp(sh, (x, y) => [p0[0] + x * Math.cos(m) - y * Math.sin(m), p0[1] + x * Math.sin(m) + y * Math.cos(m)])
    const head = R(B('-70,10 -84,-30 -74,-66! -88,-100 -78,-128! -52,-108 -40,-96! -40,-136 -22,-160! 2,-132 8,-102! 26,-126 48,-134! 52,-106 50,-86! 86,-74 116,-50 150,-32 200,-24 256,-26 306,-36! 318,-18 316,8 306,22! 256,16 204,20 156,34 122,60 80,84 20,96 -40,80'))
    const e = [.3, .36, .42].map(u => on(t, w, u, .85)), d0 = Math.atan2(e[1][1] - along(t, .36).p[1], e[1][0] - along(t, .36).p[0]) * 180 / Math.PI; fin(c3, e, [pol(...e[0], 90, d0 + 30), pol(...e[1], 124, d0), pol(...e[2], 90, d0 - 30)], 6, { q: .05 })
    halo([body, head], 18); mass(c, [body, head])
    within(body, () => { r(c2, STRIP(t, w.map(v => v * 1.3), -.3, -1, .06, .8, 2)); for (let i = s0; i <= 84; i += 4) { const u = i / N, a = on(t, w, u, 1.3), b = on(t, w, u, -1.3), v = along(t, u).t, z = lerp(w, u) * .34; ink([['M', ...a], ['C', ...mid(a, b, .3).map((p, j) => p + v[j] * z), ...mid(a, b, .7).map((p, j) => p + v[j] * z), ...b]], 4) } })
    const H = (s, z = 4) => ink(R(O(s)), z), at0 = (x, y) => R(L([[x, y], [0, 0]]))[0].slice(1); H('-30,72 30,74 84,48 104,14', 5); H('300,-4 270,-2 246,4'); H('140,-6 180,2 230,0'); H('-60,-96 -56,-76'); H('-22,-128 -18,-100'); H('36,-108 32,-88'); H('-50,-62 0,-74 44,-66'); H('-52,-30 -40,10 -10,44')
    r('S', R(E(48, -18, 36))); pupil(...at0(51, -18), 20); H('6,-48 46,-66 88,-48', 5)
    if (cheek) { const g = [[-58, -20], [-54, 14], [-34, 44]].map(p => at0(...p)), h = [[-124, -56], [-146, 14], [-86, 78]].map(p => at0(...p)); fin(c3, g, h, 4, { q: .06 }) } })
  reef('damsel', 880, 150, .95, -6, 'L', 'P', 'Y'); reef('damsel', 1090, 250, .8, -10, 'L', 'P', 'Y'); reef('damsel', 1250, 130, .72, -4, 'L', 'P', 'Y')
  horse(330, 330, 1.08, 0, ['O', 'Y', 'R'], '60,0 -10,30 -70,90 -80,190 -30,290 30,400 40,520 0,640 -20,760 30,870 130,920', [96, .95, -1], 10)
  horse(1180, 610, [-.84, .84], 8, ['P', 'S', 'L'], '40,0 -34,26 -96,90 -100,190 -40,300 50,400 80,510 40,620 10,710 50,800 140,830', [92, 1, -1], 14, false)
  at('shell', 1010, 1490, 1, -14, () => each(5, i => r(i % 2 ? 'S' : 'P', SEC(0, 30, 0, 96, -160 + i * 28, -132 + i * 28))))
  at('star', 440, 1465, .85, 10, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4)) })
  bubble(610, 170, 30); bubble(660, 90, 22); bubble(150, 210, 26); bubble(1420, 400, 28); bubble(1380, 490, 20)
}),
scene('jellyfish', 'Drifting Jellyfish', () => {
  bg('U', 4); pen(4, () => { r('M', P('70,60 240,60 120,1510 -190,1510')); r('M', P('850,60 1010,60 900,1510 590,1510')); r('K', B('-20,-20! 1520,-20! 1520,100! 1300,60 1080,120 860,70 640,130 400,60 180,120 -20,70!')) })
  // A ruffled arm: two smooth edges swinging out of step, wide under the bell and running out to a point.
  const frill = (c, t, w, n) => { const p = EVEN(t, 60), e = s => Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6), k = 1 + .34 * Math.sin(u * n * 2 * Math.PI + (s > 0 ? 0 : 1.7)); return on(p, w, u, s * k) }), a = e(1), b = e(-1).reverse(), tip = along(p, 1).p; a[0].corner = b.at(-1).corner = true; tip.corner = true
    r(c, B([...a.slice(0, -1), tip, ...b.slice(1)])); ink(O(Array.from({ length: 30 }, (_, i) => on(p, w, i / 29, .3 * Math.sin(i / 29 * n * 2 * Math.PI + .8)))), 4) }
  const jelly = (name, x, y, k, a, c, c2, c3, { n = 8, arms = [], hair = [], kind = 0, w = [40, 44, 36, 26, 4], nf = 6, vk = 1, cols, mid: heart } = {}) => at(name, x, y, k, a, () => {
    const X = i => 262 * Math.sin((-66 + 132 * i / n) * Math.PI / 180) / Math.sin(66 * Math.PI / 180), Y = i => -46 * Math.sqrt(Math.max(0, 1 - (X(i) / 262) ** 2))
    each(hair.length, i => ink(LIMB(EVEN(hair[i], 26), [2.9, 2.6, 2, .5], 30), 1, true))
    arms.forEach((t, i) => { const c4 = cols ? cols[i] : i % 2 ? c2 : c3; if (t[0] === '~') { const p = EVEN(t.slice(1), 40), v = [24, 26, 22, 17, 12, 2].map(q => q * vk); r(c4, LIMB(p, v, 50)); if (vk === 1) ink(O(p), 4) } else frill(c4, t, w, nf) })
    if (heart) frill(c, heart, [26, 30, 26, 21, 3], nf)
    const dome = B([Object.assign([-256, -8], { corner: true }), [-268, -70], [-246, -170], [-180, -262], [-90, -312], [0, -326], [90, -312], [180, -262], [246, -170], [268, -70], Object.assign([256, -8], { corner: true }), ...Array.from({ length: 5 }, (_, i) => [X(n - (i + 1) * n / 6), Y(n - (i + 1) * n / 6)])])
    r(c, dome); within(dome, () => {
      if (kind === 0) { each(n, i => { if (i % 2) r(c2, [['M', X(i), 20], ['C', X(i) * 1.04, -150, X(i) * .72, -270, X(i) * .3, -330], ['L', X(i + 1) * .3, -330], ['C', X(i + 1) * .72, -270, X(i + 1) * 1.04, -150, X(i + 1), 20], ['Z']]); else { const u = (X(i) + X(i + 1)) / 2; if (Math.abs(u) < 190) r('Y', E(u * .99, -128, 13 + 12 * (1 - Math.abs(u) / 262), 34, u * .05)); if (Math.abs(u) < 190) r('Y', E(u * .86, -205, 11 + 6 * (1 - Math.abs(u) / 262), 17, u * .08)) } }); r(c3, B('-110,-340! -96,-278 -50,-254 0,-248 50,-254 96,-278 110,-340!')) }
      if (kind === 1) { r(c2, B('-300,-150! -170,-112 0,-100 170,-112 300,-150! 300,40! -300,40!')); each(5, i => r('S', E([-130, 0, 130, -66, 70][i], [-190, -170, -190, -262, -262][i], [34, 40, 34, 26, 26][i]))) }
      if (kind === 3) { r(c2, B('-300,-190! -150,-150 0,-138 150,-150 300,-190! 300,-110! 150,-70 0,-58 -150,-70 -300,-110!')); each(3, i => ink(E(-90 + i * 90, -112 + (i % 2 ? 12 : 0), 14), 4)) }
      if (kind === 2) { each(5, i => { const a0 = -90 + (i - 2) * 36; r(c2, B([pol(0, -150, 50, a0), pol(0, -150, 100, a0 - 13), pol(0, -150, 140, a0 - 9), pol(0, -150, 150, a0), pol(0, -150, 140, a0 + 9), pol(0, -150, 100, a0 + 13)])) }); r(c2, B('-300,-90! -150,-66 0,-60 150,-66 300,-90! 300,40! -300,40!')) } }); ink(dome)
    each(n, i => { const a = X(i) - (i ? 0 : 7), b = X(i + 1) + (i < n - 1 ? 0 : 7), m = (Y(i) + Y(i + 1)) / 2; r(i % 2 ? c : c3, [['M', a, Y(i) - 22], ['C', a + (b - a) * .3, m - 34, a + (b - a) * .7, m - 34, b, Y(i + 1) - 22], ['C', b + 2, Y(i + 1) + 30, a + (b - a) * .72, m + 40, (a + b) / 2, m + 38], ['C', a + (b - a) * .28, m + 40, a - 2, Y(i) + 30, a, Y(i) - 22], ['Z']]) })
  })
  pen(5, () => { jelly('far', 1240, 250, .64, 12, 'M', 'Y', 'P', { n: 6, kind: 2, w: [50, 60, 50, 36, 5], nf: 3, arms: ['-88,-84 -112,110 -90,230 -120,360', '88,-84 104,110 80,230 100,400'], hair: ['-222,0 -256,110 -226,220 -256,340', '222,0 236,110 206,220 230,350', '0,-84 -6,110 8,230 -10,340'] }) })
  bold(() => jelly('second', 1160, 850, .9, -8, 'O', 'Y', 'R', { n: 7, kind: 1, w: [46, 52, 44, 32, 4], nf: 4, vk: 1.35, arms: ['~-194,-84 -232,120 -214,260 -250,390 -236,500', '~194,-84 232,110 212,240 246,370 226,480', '-88,-84 -112,150 -92,310 -118,460 -96,620', '88,-84 110,130 90,280 118,420 100,550'], hair: ['0,-84 -2,180 6,360 -6,520 6,680'] }), 2)
  bold(() => jelly('big', 470, 490, 1.34, 5, 'P', 'L', 'Y', { n: 9, arms: ['~-196,-84 -236,130 -218,270 -256,400 -238,540', '~196,-84 234,120 214,230 238,330 220,440', '-100,-84 -134,170 -108,330 -132,490 -108,660', '96,-84 122,150 104,290 130,430 108,570'], cols: 'YLYL', mid: '4,-84 -2,170 10,330 -8,480 4,640', w: [40, 48, 42, 32, 4], nf: 5, hair: ['-246,10 -300,110 -274,210 -290,300', '242,14 292,130 272,240 296,340 280,410'] }), 2.5)
  pen(5, () => {jelly('low', 806, 1322, .5, 8, 'Y', 'O', 'P', { n: 6, kind: 3, vk: 1.9, arms: ['~-150,-84 -186,90 -156,190 -190,300', '~150,-84 176,90 146,190 170,270', '~0,-84 -14,110 14,200 -4,300'] }) })
  // Bubbles rise in three trails, small below and larger above; little fish pass between the bells.
  for (const [x, y, q] of [[116, 1450, 17], [84, 1396, 23], [128, 1340, 24], [70, 1284, 29], [862, 1092, 16], [888, 1040, 21], [850, 986, 23], [876, 918, 26], [1420, 1420, 17], [1454, 1366, 21], [1424, 1306, 26], [1010, 78, 24], [70, 150, 26], [118, 90, 20]]) bubble(x, y, q)
  reef('sardine', 942, 200, .5, -14, 'O', 'O'); reef('sardine', 962, 296, .44, -10, 'O', 'O'); reef('sardine', 940, 392, .5, -12, 'O', 'O'); reef('damsel', 404, 1436, .7, -8, 'O', 'Y', 'P'); reef('damsel', 556, 1382, .58, -4, 'O', 'Y', 'P')
}),
scene('manta', 'Manta Flight', () => {
  bg('U', 4); pen(4, () => { r('K', P('330,-10 520,-10 300,1510 -160,1510')); r('K', P('760,-10 900,-10 960,1510 620,1510')); r('K', P('1090,-10 1240,-10 1480,1510 1180,1510')) })
  // A plan with the head towards y > 0; the wings are lifted by z and the whole is seen from in front and above.
  const manta = (name, X, Y, k, yaw, roll, elev, lift, tailway, big) => at(name, 0, 0, 1, 0, () => { const [cy, sy, cr, sr, ce, se] = [yaw, roll, elev].flatMap(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)])
    const M = (x, y, dz = 0) => { const u = Math.abs(x) / 640, z0 = lift * (u * u * 1.5 - u ** 4 * .75) + dz, x1 = x * cr - z0 * sr, z = x * sr + z0 * cr, a = x1 * cy - y * sy, b = x1 * sy + y * cy; return [X + k * a, Y + k * (b * se - z * ce)] }
    const S = (t, s = 1, dz = 0) => bend(B(t), (x, y) => M(x * s, y, dz), 40), I = (t, w = 4) => [1, -1].forEach(s => ink(bend(O(t), (x, y) => M(x * s, y), 40), w)), w = big ? 20 : 14
    const half = '0,236 60,234 112,222! 140,206 172,190 220,176 300,160 390,126 480,68 560,-10 612,-90 640,-170! 570,-120 480,-92 390,-86 300,-104 220,-150 150,-210 90,-262! 40,-270', h = half.split(' '), body = bend(B([...h, '0,-272', ...h.slice(1).reverse().map(q => '-' + q)].join(' ')), M, 40)
    const lobe = s => S('104,214! 92,262 82,320 92,368 122,372 150,334 162,280 172,220 164,140!', s)
        for (const s of [1, -1]) { const p = S('0,-230! 100,-220! 134,-262 146,-300 128,-326 92,-322 50,-300 16,-284!', s); ink(p, w); r('E', p) }
    I('70,-276 92,-290 108,-304'); { const T = LIMB(tailway, [27 * k, 14 * k, 10 * k, 7 * k, 4], 50); ink(T, 18); r('E', T, 0) }
    // Under the front edge hangs the lower jaw; between it and the lip the mouth stands open.
    const jaw = [...Array.from({ length: 13 }, (_, i) => { const x = -124 + i * 248 / 12; return M(x, 222 + 6 * (1 - (x / 124) ** 2), -132 * Math.sqrt(Math.max(0, 1 - (x / 126) ** 2))) })], gap = [...Array.from({ length: 13 }, (_, i) => { const x = -112 + i * 224 / 12; return M(x, 226 + 6 * (1 - (x / 112) ** 2), -62 * Math.sqrt(Math.max(0, 1 - (x / 113) ** 2))) })]
    const chin = [...O(jaw), ['L', ...M(60, 150)], ['L', ...M(-60, 150)], ['Z']], maw = [...O(gap), ['L', ...M(60, 180)], ['L', ...M(-60, 180)], ['Z']]
    if (big) { ink(chin, w); r('S', chin); r('L', maw, 5) }
    halo([body, lobe(1), lobe(-1)], w); joinOA('E', [body, lobe(1), lobe(-1)])
    if (big) within(body, () => { for (const s of [1, -1]) { r('S', S('62,64 100,104 190,112 290,86 400,14! 300,20 210,0 130,2 74,26', s)); r('L', S('640,-170! 560,-84 480,-54 390,-48 300,-66 220,-112 160,-164 120,-236! 120,-400! 700,-400!', s)) } })
    if (big) { I('30,-20 40,-90 30,-170'); I('420,90 470,40 510,-10'); I('470,70 530,10 570,-60'); I('330,110 390,80 430,40'); I('112,250 108,300 112,340'); I('480,-86 470,-70 474,-56'); I('390,-82 384,-66 386,-50'); I('300,-98 292,-84 296,-70'); I('220,-146 210,-132 214,-116')
      for (const [x, y, a, b] of [[0, 62, 17, 13], [0, 132, 14, 11], [-74, -44, 17, 13], [80, -36, 16, 12], [-146, -84, 14, 11], [154, -78, 15, 12], [-222, -52, 15, 11], [230, -50, 14, 11], [-70, -128, 14, 11], [84, -136, 13, 10]]) r('L', bend(E(x, y, a * 1.5, b * 1.5), (x, y) => M(x, y)), 4) }
    for (const s of [1, -1]) { const e = M(s * 150, 160, 6); pupil(...e, big ? 17 : 8) }
  })
  land('L', '-10,1150 120,1090 260,1120 420,1220 640,1290 860,1300 1060,1230 1240,1130 1380,1100 1510,1160', 1530, 4)
  manta('manta', 730, 640, 1.07, 9, -3, 56, 290, '768,440 778,340 812,240 900,170 1030,140 1160,120 1290,60', true)
  land('S', '-10,1410 200,1380 500,1440 900,1460 1200,1390 1510,1410')
  seafan(1330, 1530, 1.3, 'R', 5); table(1030, 1540, [[-80, -110, 150], [60, -200, 130]], 'O', 'B'); tubes('Y', 'O', [[110, 1540, 90, 1290, 48], [206, 1540, 232, 1370, 42]]); dome(420, 1540, 270, 150, 'P'); barrel(700, 1540, 170, 170, 'O', 'B')
  r('G', B('560,1540! 574,1480 620,1450 650,1540!')); r('E', B('820,1540! 840,1490 880,1466 930,1490 950,1540!'))
  reef('damsel', 530, 1130, .76, 8, 'O', 'Y', 'S'); reef('damsel', 270, 1070, 1, 4, 'O', 'Y', 'S'); reef('damsel', 330, 1235, .84, -4, 'O', 'Y', 'S')
  bubble(1452, 930, 28); bubble(1424, 846, 21); bubble(90, 760, 26); bubble(140, 690, 21); bubble(420, 100, 26); bubble(480, 50, 20)
}),
scene('clownfish', 'Clownfish at Home', () => {
  bg('K', 4); pen(4, () => { r('M', B('-20,-20! 1520,-20! 1520,140! 1300,210 1080,130 820,220 560,130 300,210 -20,120!')); land('U', '-10,1080 160,980 330,1040 600,1000 900,1060 1180,980 1510,1050') })
  land('S', '-10,1400 400,1370 1100,1400 1510,1360')
  // A rounded fin: the edge a soft curve, a pale hem inside a dark line, rays from the root.
  const soft = (c, hem, root, edge, n, z = .8) => { const a = i => along(root, i / n).p, e = i => along(edge, i / n).p, S = q => { const out = Array.from({ length: 13 }, (_, i) => { const u = i / 12, A = along(root, u).p, D = along(edge, u).p; return mid(A, D, q) }); out[0].corner = out[12].corner = true; return B([...out, ...Array.from({ length: 5 }, (_, i) => Object.assign(along(root, 1 - i / 4).p, { corner: i === 0 || i === 4 }))]) }; r(hem, S(1)); r(c, S(z)); for (let i = 1; i < n; i++) ink([['M', ...mid(a(i), e(i), .08)], bow(mid(a(i), e(i), .08), mid(a(i), e(i), z * .88), .04)], 4) }
  const clown = (x, y, k, a, f, small) => at('clown', x, y, [k * f, k], a, () => {
    const n = small ? 4 : 7, z = small ? .99 : .8
    soft('O', 'S', '244,-46 256,0 244,46', '312,-108 384,-108 430,-60 442,4 430,66 384,112 312,112', n, z)
    soft('O', 'S', '40,-154 110,-134 170,-104', '70,-216 130,-262 200,-240 230,-180 208,-106', small ? 3 : 5, z); soft('O', 'S', '-160,-138 -60,-164 60,-152', '-150,-190 -90,-236 -10,-242 50,-214 84,-172', small ? 4 : 7, z)
    soft('O', 'S', '40,150 100,138 170,108', '60,210 110,250 170,238 206,190 200,118', small ? 3 : 5, z); soft('O', 'S', '-150,140 -110,154 -60,160', '-170,220 -150,276 -100,290 -62,262 -44,190', small ? 3 : 4, z)
    const body = B('-334,24 -318,-34 -262,-98 -170,-144 -50,-166 80,-150 180,-102 262,-50! 270,0 262,50! 180,104 80,146 -50,164 -170,146 -262,104 -316,62'); r('O', body)
    const bands = [[[-150, -200], [-118, -90], [-112, 0], [-118, 90], [-160, 200]], [[70, -200], [62, -100], [26, 0], [62, 100], [70, 200]], [[222, -140], [230, 0], [222, 140]]], wide = [44, 46, 17]
    within(body, () => bands.forEach((b, i) => { const side = w => b.map(([x, y], j) => Object.assign([x + w, y], { corner: j === 0 || j === b.length - 1 })), S = w => B([...side(-w), ...side(w).reverse()]); if (!small) r('B', S(wide[i] + 15)); r('S', S(wide[i])) })); ink(body)
    if (!small) for (const [u, v] of [[-26, -112], [-36, -66], [4, -84], [150, -60], [176, -26], [150, 10], [176, 44], [150, 74], [-10, 112], [30, 118]]) ink(O([[u + 12, v - 17], [u - 6, v - 9], [u - 11, v], [u - 6, v + 9], [u + 12, v + 17]]), 4)
    soft('O', 'S', '-50,8 -38,40 -54,74', '0,-52 62,-44 100,4 96,60 56,104 -8,116', small ? 4 : 7, z)
    ink(O('-190,-70 -176,0 -192,74'), 4); iris(-248, -24, 36, small ? .7 : .62); ink(O('-326,44 -298,56 -266,48'), 5); ink(O('-266,48 -256,44 -252,36'), 5); ink(O('-284,-70 -250,-80 -216,-66'), 4) })
  const tent = (n, x0, x1, y0, f) => each(n, i => { const u = i / (n - 1), x = x0 + (x1 - x0) * u, [dx, l, s, c] = f(u, i), t = [[x, y0], [x + dx * .3 - s, y0 - l * .4], [x + dx * .8 + s, y0 - l * .75], [x + dx, y0 - l]]; r(c, LIMB(t, [34, 31, 29, 28, 35], 26)); ink(O([[x + dx - 12, y0 - l + 4], [x + dx, y0 - l - 8], [x + dx + 12, y0 - l + 2]]), 4) })
  pen(6, () => at('back', 0, 0, 1, 0, () => tent(13, 190, 1310, 1330, (u, i) => [(u - .5) * 330, [520, 640, 560, 700, 610, 520, 470, 500, 600, 700, 590, 660, 540][i], i % 2 ? 24 : -24, 'PLR'[i % 3]])))
  bold(() => clown(760, 560, 1.5, -7, 1, false), 5)
  bold(() => clown(1190, 1010, .76, 6, -1, true), 3)
  at('front', 0, 0, 1, 0, () => { tent(11, 250, 1250, 1350, (u, i) => [(u - .5) * 420, [330, 420, 390, 300, 360, 420, 350, 280, 250, 230, 330][i], i % 2 ? -22 : 22, 'RPL'[i % 3]])
    const foot = B('170,1330! 230,1290 320,1322 410,1284 500,1318 600,1286 700,1322 800,1288 900,1320 1000,1284 1090,1320 1180,1288 1330,1330! 1370,1390 1330,1440 1310,1490 1350,1540! 150,1540! 190,1490 170,1440 130,1390'); r('B', foot)
    within(foot, () => { each(7, i => { const x = 230 + i * 166, d = (i - 3) * 6; if (i % 2 === 0) r('O', B([[x - 34, 1270], [x - 44 + d, 1390], [x - 30, 1470], [x - 46, 1560], [x + 46, 1560], [x + 30, 1470], [x + 44 + d, 1390], [x + 34, 1270]].map((p, j) => Object.assign(p, { corner: [0, 3, 4, 7].includes(j) })))); else ink(O([[x - 10, 1340], [x + d, 1420], [x - 8, 1540]]), 4) }); for (const [x, y] of [[312, 1400], [330, 1490], [482, 1440], [640, 1400], [660, 1490], [812, 1430], [970, 1400], [990, 1490], [1150, 1440]]) ink(E(x, y, 9), 4) }); ink(foot)
    r('E', B('-20,1540! -20,1440! 60,1410 140,1450 190,1540!')); r('E', B('1320,1540! 1360,1460 1440,1430 1520,1450! 1520,1540!')); ink(O('30,1460 70,1448 110,1470'), 4); ink(O('1400,1480 1440,1466 1480,1480'), 4) })
  bubble(170, 330, 34); bubble(230, 240, 24); bubble(130, 200, 22); bubble(1340, 200, 30); bubble(1400, 290, 22)
}),
scene('angelfish', 'Angelfish Curtain', () => {
  bg('K', 4)
  // Eelgrass bending in the current, in three depths.
  const grass = (c, t, w) => { r(c, RIB(EVEN(t, 24), w, 8, .03)); ink(O(EVEN(t, 24).slice(1, 23)), 4) }
  pen(4, () => { for (const [c, t] of [['M', '80,1530 130,1150 40,760 150,380 260,-60'], ['M', '560,1530 480,1200 600,800 540,400 690,-60'], ['M', '1010,1530 1080,1140 980,760 1090,420 1040,-60'], ['M', '1440,1530 1340,1180 1450,780 1350,380 1460,-60']]) grass(c, t, [30, 36, 34, 30, 26]) })
  pen(5, () => { for (const [c, t, w] of [['G', '230,1530 300,1230 170,900 260,520 130,240 190,-60', 46], ['G', '20,1530 -20,1100 70,760 10,420', 40], ['G', '1200,1530 1290,1200 1170,840 1290,500 1210,200 1290,-60', 48], ['G', '1480,1530 1520,1200 1430,980 1490,760', 40], ['G', '760,1530 700,1240 800,980 880,560 820,240 900,-60', 42]]) grass(c, t, [w * .8, w, w * .96, w * .86, w * .7, 5]) })
  land('S', '-10,1400 400,1360 900,1400 1510,1350')
  const angel = (x, y, k, f, a, [c, c2, c3], near) => at('angel', x, y, [k * f, k], a, () => {
    // The feelers first: they leave the chest under the body and thin out.
    for (const [t, w] of [['-86,90 -112,190 -128,300 -90,420 -40,520', 1], ['-52,110 -66,210 -58,320 0,420 70,480', .9]]) r(c2, LIMB(t, [22 * w, 15 * w, 11 * w, 8 * w, 1.5], 40))
    const out = B('-222,18 -200,-26 -160,-78 -110,-116! -60,-190 0,-300 90,-410 200,-486 286,-530! 236,-420 200,-320 184,-220 190,-120 172,-44! 214,-86 262,-140 300,-150! 312,-90 300,-40 308,4 300,48 314,96 300,162! 260,148 214,92 172,56! 192,130 188,230 206,330 244,430 296,520! 200,480 90,400 10,300 -50,200 -96,130! -150,96 -196,56'), body = B('-222,18 -196,-30 -150,-88 -80,-134 10,-150 90,-118 150,-56 176,4 150,66 90,126 10,156 -70,142 -146,98 -196,58')
    r(c2, out)
    within(out, () => { r(c3, B('-20,-560! -20,-300 20,-140! 90,-110! 84,-260 120,-420 170,-560!')); r(c3, B('-20,560! -10,320 20,140! 90,110! 90,260 130,400 180,560!')); if (near) r(c3, B('246,-200! 262,-90 256,4 262,100 246,200! 284,200! 290,0 284,-200!'))
      const rays = (n, a, b) => { for (let i = 1; i < n; i++) { const u = along(a, i / n).p, v = along(b, i / n).p; ink([['M', ...mid(u, v, .06)], bow(mid(u, v, .06), mid(u, v, .9), -.05)], 4) } }; const n = near ? 9 : 6
      rays(n, '-60,-140 20,-152 100,-112 164,-40', '-10,-330 110,-450 230,-440 200,-300 190,-120'); rays(n, '-60,146 20,156 100,120 164,54', '0,330 120,440 240,440 206,320 190,130'); for (const v of [-84, -46, 4, 54, 98]) ink(L([[190, v * .5], [near ? 240 : 284, v]]), 4) }); ink(out)
    r(c, body)
    within(body, () => { r(c3, B('-176,-160! -166,-70 -162,30 -170,160! -96,160! -80,40 -82,-60 -92,-160!')); r(c3, B('6,-200! 30,-80 30,80 6,200! 78,200! 98,80 98,-80 78,-200!')) }); ink(body)
    if (near) for (const [u, v] of [[-50, -84], [-10, -110], [-14, -64], [-50, -36], [-52, 60], [-14, 84], [-52, 104], [-14, 126], [122, -50], [146, -14], [122, 26], [146, 50]]) ink(O([[u + 10, v - 15], [u - 5, v - 8], [u - 9, v], [u - 5, v + 8], [u + 10, v + 15]]), 4)
    iris(-124, -24, 30); ink(O('-218,24 -196,30 -182,24'), 5); ink(O('-62,-54 -50,-4 -62,46'), 4)
    const pec = B('-30,-14! 10,-54 60,-66 96,-40 104,4 84,44 40,62 -26,40! -16,12'); r(c2, pec); for (const [u, v] of [[70, -44], [88, -14], [86, 16], [62, 42]]) ink(L([[-6, 8 + v * .2], [u, v]]), 4) })
  bold(() => angel(1240, 1000, .68, -1, -6, ['O', 'Y', 'R'], false), 3)
  bold(() => angel(560, 690, 1.24, 1, 5, ['Y', 'S', 'L'], true), 5)
  at('sword', 0, 0, 1, 0, () => { for (const [x, y, t, w] of [[150, 1530, '150,1530 90,1400 30,1310 -40,1270', 52], [170, 1530, '170,1530 240,1420 330,1350 400,1330', 48], [160, 1530, '160,1530 130,1370 170,1230 150,1090', 56], [1380, 1530, '1380,1530 1310,1420 1250,1370 1170,1350', 46], [1390, 1530, '1390,1530 1420,1390 1380,1260 1410,1150', 52], [1400, 1530, '1400,1530 1450,1430 1520,1370 1580,1350', 46]]) { const p = EVEN(t, 20); r('G', LIMB(p, [8, w * .7, w, w * .9, w * .55, 2], 30)); ink(O(p.slice(1, 18)), 5); for (const u of [.36, .5, .64]) for (const s of [-1, 1]) ink(L([on(p, [1, 1], u - .06, 0), on(p, [w, w], u + .05, s * .62)]), 4) } })
  at('stones', 0, 0, 1, 0, () => { r('B', B('480,1540! 500,1450 580,1400 680,1410 740,1470 750,1540!')); r('E', B('710,1540! 730,1480 810,1450 900,1470 930,1540!')); r('B', B('910,1540! 940,1450 1030,1410 1130,1440 1170,1540!')); ink(O('570,1440 620,1430 670,1450'), 4); ink(O('1000,1450 1050,1440 1090,1460'), 4) })
  bubble(420, 160, 32); bubble(480, 70, 22); bubble(1040, 500, 28); bubble(1100, 410, 20)
}),
scene('lionfish', 'Lionfish Display', () => {
  bg('U', 4); pen(4, () => { r('K', B('-20,-20! 1520,-20! 1520,330! 1280,250 1000,330 750,240 480,320 230,230 -20,300!')); land('L', '-10,1120 200,1000 380,1080 560,1160 900,1180 1150,1060 1330,980 1510,1060') })
  pen(5, () => { r('P', CORAL(100, 1480, -84, [0, 190, 38, [-30, 140, 31, [-24, 100, 26], [26, 110, 26]], [14, 190, 31, [-20, 110, 26], [28, 90, 26]]])); r('G', RIB('1300,1530 1260,1380 1320,1240 1280,1110', [34, 40, 34, 8], 5, .18)); r('G', RIB('1440,1530 1470,1350 1410,1200 1450,1050', [36, 44, 36, 8], 5, .18)) })
  at('lion', 790, 700, 1.3, -4, () => bold(() => {
    const W = [17, 15, 12, 3]
    each(11, i => { const x = -170 + i * 27, y = -96 - Math.sin(i / 10 * 3) * 22, a = -128 + i * 9.5, l = [230, 290, 335, 360, 370, 365, 350, 325, 295, 260, 215][i], t = [[x, y + 20], pol(x, y, l * .5, a), pol(x, y, l, a + 7)]; r(i % 2 ? 'S' : 'R', LIMB(t, W, 18)); each(4, j => { const u = .32 + j * .15, s = j % 2 ? 1 : -1; ink(L([on(t, W, u, s), on(t, W, u + .02, 0)]), 5) }) })
    const web = (c, c2, root, edge, n, o, rows) => { fin(c, root, edge, n, o); for (let i = 0; i < n; i++) { const a = along(root, (i + .5) / n).p, b = along(edge, (i + .5) / n).p; rows.forEach((f, j) => ink(E(...mid(a, b, f + (i % 2 ? .05 : 0)), 6 + j * 2), 4)) } }
    fin('O', '130,-86 190,-66 240,-46', '170,-200 230,-220 290,-170 292,-92', 4, { q: .1 }); fin('O', '130,102 180,84 230,56', '160,200 220,226 280,180 284,96', 4, { q: .1 })
    web('O', 0, '284,-36 290,0 284,38', '350,-126 420,-110 452,-40 452,40 420,112 350,126', 6, { q: .06 }, [.45, .72])
    fin('OY', '-190,84 -160,110 -120,120', '-400,190 -380,290 -290,360 -190,380 -110,340', 5, { q: .42, bend: -.05 })
    const body = B('-344,44 -330,0 -280,-54 -200,-98 -80,-126 60,-118 190,-76 296,-38! 300,0 296,40! 190,86 60,124 -90,136 -220,118 -310,86'); r('S', body)
    within(body, () => { r('R', B('-262,-160! -276,-70 -290,-20 -286,40 -250,160! -190,160! -206,40 -200,-30 -196,-160!')); each(7, i => { const x = [-160, -92, -24, 46, 114, 180, 240][i], w = [36, 26, 36, 26, 34, 24, 22][i], s = [16, 10, 4, -2, -6, -8, -10][i]; r('R', B(`${x - s},-160! ${x + 14},-50 ${x + 10},50 ${x - s * .4},170! ${x + w - s * .4},170! ${x + w + 12},50 ${x + w + 14},-50 ${x + w - s},-160!`)) }) }); ink(body)
    r('O', B('-250,-70! -286,-120 -270,-176! -236,-140 -214,-92!')); iris(-244, -24, 30); ink(O('-340,56 -310,68 -290,62'), 5); r('O', B('-300,84! -316,130 -300,164! -276,130 -272,96!'))
    web('YO', 0, '-120,12 -88,50 -102,96', '-16,-22 60,-6 116,46 140,112 126,184 78,244 6,280 -76,292', 7, { q: .3, bend: 0, side: 0 }, [.42, .64])
    r('O', B('-168,4 -140,-20 -100,-12 -72,24 -72,72 -98,108 -140,108 -168,64')); ink(O('-136,8 -112,46 -124,86'), 4)
  }, 4))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1430 500,1400 1000,1440 1510,1400')
    table(300, 1530, [[-60, -120, 150], [80, -210, 130]], 'O', 'B'); brain(560, 1540, 280, 170, 'P'); tubes('L', 'P', [[740, 1540, 726, 1350, 42], [820, 1540, 836, 1410, 38]]); r('E', B('880,1540! 910,1450 1000,1400 1110,1420 1200,1470 1230,1540!')); ink(O('950,1470 990,1450 1030,1460'), 4)
    at('fan', 1060, 1430, .92, 6, () => { const f = B('-20,10! -100,-60 -130,-150 -70,-230 20,-250 110,-220 140,-130 90,-50 20,10!'); r('P', f); within(f, () => each(5, i => ink(bowline(0, 0, 230, -150 + i * 30, (i - 2) * .04), 5))); within(f, () => { for (const q of [120, 180]) ink(ARC(0, 0, q, -170, -10), 4) }); ink(f) })
    each(5, i => r(i % 2 ? 'M' : 'G', PET(1330 + i * 26, 1530, -120 + i * 14, 0, i % 2 ? 130 : 180, 54, .4))) })
  reef('damsel', 150, 640, .85, 6, 'Y', 'O', 'S'); reef('butterfly', 170, 830, .9, 4, 'Y', 'O', 'P'); bubble(120, 480, 32); bubble(180, 390, 24); bubble(110, 330, 20); bubble(1400, 190, 32); bubble(1330, 110, 22)
}),
scene('puffer', 'Puffed-up Puffer', () => {
  bg('M', 4); pen(4, () => { r('K', B('-20,-20! 1520,-20! 1520,200! 1200,120 900,220 600,130 300,230 -20,150!')); land('K', '-10,1040 160,960 330,1060 560,1130 900,1140 1140,1050 1330,950 1510,1030') })
  pen(5, () => { r('G', RIB('60,1530 90,1370 30,1200 80,1000', [38, 46, 38, 8], 6, .18)); r('R', CORAL(1300, 1330, -92, [0, 90, 40, [-34, 100, 30, [-24, 80, 25], [28, 70, 25]], [14, 130, 30, [-24, 80, 25], [28, 76, 25]]])); r('G', RIB('1450,1340 1430,1250 1480,1160 1450,1060', [28, 36, 30, 7], 4, .18)) })
  at('puffer', 690, 670, 1.32, 4, () => bold(() => {
    // Seen from the front and a little from its right: the face looks to the left, the tail lies behind on the right.
    const A = 330, C = 296, rim = a => { const [x, y] = pol(0, 0, 1, a); return [x * A * (x > 0 ? 1.04 : .98), y * C] }
    fin('R', '436,-46 446,-4 436,36', '510,-130 570,-104 590,-20 582,70 516,104', 6, { q: .06 }); r('Y', B('270,-120! 340,-80 400,-54 446,-50! 452,-4 446,38! 390,52 330,86 270,130!')); ink(O('360,-40 372,0 358,44'), 4)
    fin('R', '104,-262 180,-240 238,-190', '150,-400 230,-416 310,-370 340,-290', 5, { q: .07 }); fin('R', '116,256 180,232 236,190', '160,370 230,380 300,336 318,270', 5, { q: .07 })
    // One skin: the outline swells into every spine, long and short, and into the roots of the fins.
    const spines = [[28, 96, 5], [82, 100, 6], [96, 72, -8], [109, 116, 4], [124, 84, -6], [138, 108, 8], [152, 74, -4], [166, 112, 5], [180, 80, -7], [194, 114, 4], [208, 78, 8], [222, 110, -5], [236, 84, 6], [250, 118, -4], [264, 80, 7], [277, 106, -4], [332, 98, 6]]
    const swell = a => 1 + .05 * Math.exp(-(((a - 307) / 15) ** 2)) + .05 * Math.exp(-(((a - 53) / 15) ** 2)), at2 = (a, h = 0) => { const p = rim(a), d = Math.atan2(p[1] / C / C, p[0] / A / A) * 180 / Math.PI; return [pol(p[0] * swell(a), p[1] * swell(a), h, d), d] }
    const line = []; let was = 0; for (const [a, l, lean] of [...spines, [361, 0, 0]]) { for (let u = was + (was ? 6.5 : 0); u < a - 6; u += 5) line.push(at2(u)[0]); if (!l) break
      const [q, d] = at2(a), n = pol(0, 0, 1, d + 90), side = (h, w, k = 0) => { const o = pol(...q, h, d + lean * k); return [o[0] + n[0] * w, o[1] + n[1] * w] }; line.push(side(-1, -25), side(l * .12, -16), side(l * .55, -8, .6), Object.assign(side(l, 0, 1), { corner: true }), side(l * .55, 8, .6), side(l * .12, 16), side(-1, 25)); was = a }
    const body = B(line); r('Y', body); within(body, () => r('S', B('-460,150! -322,126! -276,160 -230,164 -180,204 -120,186 -60,212 0,190 60,210 120,184 180,188 226,150 290,120 340,78 460,78! 460,460! -460,460!'))); ink(body)
    spines.forEach(([a, l], i) => { const [q, d] = at2(a, -11), n = pol(0, 0, 1, d + 90); if (i % 2 && a !== 208 && a !== 138 && a !== 109) ink(O([[q[0] - n[0] * 19, q[1] - n[1] * 19], pol(...q, -7, d), [q[0] + n[0] * 19, q[1] + n[1] * 19]]), 4) })
    // Spines on the ball: each stands straight out from the surface, so they shorten towards the middle.
    // Rows of short spines with spots between them, kept off the face and the fin.
    const spike = (x, y) => { const d = Math.atan2(y / C / C, x / A / A) * 180 / Math.PI, h = Math.hypot(x / A, y / C), l = 34 + 34 * h, u = pol(x, y, 19, d + 90), w = pol(x, y, 19, d - 90), o = pol(x, y, l, d); ink([['M', ...u], ['C', ...pol(...u, l * .4, d - 12), ...pol(...o, -l * .3, d - 6), ...o], ['C', ...pol(...o, -l * .3, d + 6), ...pol(...w, l * .4, d + 12), ...w], ['C', ...pol(...w, -13, d), ...pol(...u, -13, d), ...u]], 5) }
    for (const [x, y] of [[24, 72], [-150, -178], [-40, -196], [70, -198], [172, -166], [80, 104], [-12, 122], [138, 128]]) spike(x, y)
    for (const [x, y] of [[-96, -232], [16, -244], [124, -226], [-98, -146], [122, -152], [226, -152], [34, 150], [-214, 120]]) r('O', E(x, y, 20, 17))
    // Belly spines point at us: short cones, and between them some seen from the tip.
    for (const [x, y, l] of [[-84, 234, 30], [18, 246, 30], [124, 224, 32]]) { const d = Math.atan2(y, x * 1.2) * 180 / Math.PI, u = pol(x, y, 14, d + 90), w = pol(x, y, 14, d - 90), o = pol(x, y, l, d); ink([['M', ...u], ['C', ...pol(...u, l * .4, d - 12), ...pol(...o, -l * .3, d - 6), ...o], ['C', ...pol(...o, -l * .3, d + 6), ...pol(...w, l * .4, d + 12), ...w], ['C', ...pol(...w, -11, d), ...pol(...u, -11, d), ...u]], 5) }
    for (const [x, y] of [[-130, 232], [-34, 226], [72, 228], [176, 206]]) ink(E(x, y, 15, 12), 4)
    // The cheek: gill slit, freckles and small spines between eye, mouth and fin.
    ink(O('146,-36 130,0 128,50 146,90'), 5); for (const [x, y, q] of [[-20, 58, 17], [82, 44, 19]]) r('O', E(x, y, q, q * .86))
    const gaze = (x, rx, ry, q, px) => { ink(E(x, -44, rx + 17, ry + 17), 5); r('S', E(x, -44, rx, ry)); pupil(x + px, -40, q); ink(O([[x - rx * .6, -44 - ry - 32], [x, -44 - ry - 40], [x + rx * .6, -44 - ry - 32]]), 5) }
    gaze(-240, 46, 58, 30, -8); gaze(32, 60, 62, 33, -10)
    r('O', B('-172,92 -158,64 -122,54 -86,64 -72,92 -86,124 -122,136 -158,124')); r('S', B('-150,94! -142,76 -122,70 -102,76 -94,94! -104,114 -122,122 -140,114')); ink(O('-150,90 -122,100 -94,90'), 5); ink(L('-140,28 -138,34'), 6); ink(L('-106,28 -108,34'), 6); ink(O('-52,72 -42,92 -52,112'), 4)
    fin('R', '176,-6 200,44 180,96', '236,-84 280,-66 304,0 294,74 260,122 200,142', 7, { q: .06, side: .1 }); r('Y', B('150,-10 180,-22 206,10 210,56 190,104 160,100 146,50'))
  }, 5))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1400 400,1380 800,1420 1200,1390 1510,1420'); seafan(300, 1520, 1.02, 'P', 4); r('L', B('470,1540! 500,1410 590,1350 720,1340 830,1390 870,1540!')); r('E', B('930,1540! 950,1420 1040,1330 1180,1290 1320,1310 1420,1290 1540,1310! 1540,1540!')); for (const t of ['1040,1330 1060,1390 1040,1440', '1180,1290 1210,1340', '1420,1290 1400,1350 1430,1400', '560,1390 590,1376 630,1380']) ink(O(t), 4); each(5, i => r(i % 2 ? 'G' : 'M', PET(1130 + i * 22, 1540, -118 + i * 14, 0, i % 2 ? 130 : 180, 52, .4))); barrel(1360, 1545, 130, 140, 'O', 'R', 3)
    at('star', 700, 1400, 1, 8, () => { r('R', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 40 : 98, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 70, -90 + i * 72)]), 4)) }) })
  reef('tang', 180, 140, .88, 4, 'U', 'O', 'S'); bubble(66, 540, 34); bubble(70, 390, 24); bubble(150, 350, 22); bubble(1330, 200, 30); bubble(1400, 120, 22); bubble(1430, 440, 28)
}),
scene('hermitcrab', 'Hermit Crab Stroll', () => {
  bg('K', 4); pen(5, () => { r('Y', E(210, 230, 120)); r('S', B('430,232 440,192 496,184 524,134 604,114 656,154 726,136 780,178 846,174 882,212 856,246 780,250 700,262 600,250 510,262 450,254')); land('U', '-10,640 1510,630'); for (const [x, y] of [[90, 700], [330, 720], [210, 770], [1420, 700]]) ink(O([[x - 60, y], [x, y - 14], [x + 60, y]]), 4)
    // Sea stacks on the horizon, a dune with grass behind the shell.
    r('B', B('-20,690! -20,520! 50,480! 110,540! 150,640! 196,690!')); r('S', B('130,694! 160,610! 210,570! 250,620! 276,694!')); for (const t of ['50,480 40,560 70,620', '210,570 200,630']) ink(L(t), 4)
    r('M', B('-20,912! 140,910 290,890 430,850 700,790 960,850 1230,790 1520,840! 1520,960! -20,960!')) })
  land('S', '-10,950 260,936 600,900 1000,860 1510,910')
  at('grass', 1420, 1180, 1, 0, () => { for (const [x, a, l, w] of [[-60, -100, 230, 34], [70, -58, 210, 34], [-20, -88, 300, 38], [44, -70, 300, 38], [10, -80, 240, 36]]) r('M', PET(x, 0, a, 0, l, w, .3)); ink(O('-110,6 -50,-8 10,4 60,-8 100,2'), 5) })
  const seg = (c, x, y, u, v, a, b) => { const d = Math.atan2(v - y, u - x) * 180 / Math.PI, l = Math.hypot(u - x, v - y); at('seg', x, y, 1, d, () => { r(c, B(`${-a * .7},0 ${-a * .2},${-a * .9} ${l * .35},${-(a + b) * .56} ${l * .85},${-b * 1.05} ${l + b * .5},${-b * .3} ${l + b * .5},${b * .4} ${l * .85},${b} ${l * .35},${(a + b) * .5} ${-a * .2},${a * .85}`)); ink(O([[l * .84, -b * .8], [l * .78, 0], [l * .84, b * .75]]), 4) }) }
  const walk = (x, y, u, v, p, q, w) => { const d = Math.atan2(q - v, p - u) * 180 / Math.PI, l = Math.hypot(p - u, q - v); at('toe', u, v, 1, d, () => { r('O', B(`${-w * .5},0 ${-w * .1},${-w * .85} ${l * .4},${-w * .7} ${l},0! ${l * .4},${w * .4} ${-w * .1},${w * .8}`)); ink(O([[l * .3, -w * .3], [l * .5, -w * .2], [l * .7, -w * .1]]), 4) }); seg('R', x, y, u, v, w * 1.15, w) }
  at('all', 34, 0, 1, 0, () => bold(() => {
    at('shell', 1006, 800, 1.34, 34, () => {
      const wh = [[4, -470, 34, 38], [2, -412, 76, 58], [0, -330, 134, 84], [0, -218, 204, 120], [0, -36, 292, 206]]
      wh.forEach(([x, y, a, b], i) => { const S = E(x, y, a, b, -9); r('OYPYP'[i], S); within(S, () => { if (i < 2) return; const k = b * .2, c = (s, q) => [[x - a * 1.1, y + k * (s - 1.7)], [x - a * .5, y + k * (s - .6)], [x, y + k * (s - .5)], [x + a * .5, y + k * (s - 1.3)], [x + a * 1.1, y + k * (s - 2.9)]].map(([u, v], j) => Object.assign([u, v + q], { corner: j === 0 || j === 4 }))
        if (i > 3) r('S', B([...c(1.4, 0), ...c(1.4, k * (i === 4 ? 1.8 : 1.5)).reverse()])); if (i === 4) for (const u of [-.3, -.04, .22, .46, .7]) ink(O([[x + a * u * 1.1, y + b * (.56 - u * .24)], [x + a * u * 1.05, y + b * (.66 - u * .24)], [x + a * u * .96, y + b * (.8 - u * .24)]]), 4)
        each(i === 4 ? 6 : 4, j => { const u = -.5 + j * (i === 4 ? .24 : .34); ink(O([[x + a * u * .8, y - b], [x + a * u * 1.02, y - b * .62], [x + a * u * 1.1, y - b * .22]]), 4) }) }); ink(S) })
      r('S', E(-150, 40, 172, 138, 40)); r('B', E(-158, 46, 136, 104, 40))
      within(E(-158, 46, 136, 104, 40), () => { each(4, i => ink(ARC(-190, 60, 92 + i * 26, -100, 62), 5)) }); ink(E(-158, 46, 136, 104, 40)) })
    // The soft body comes out of the dark of the opening.
    const hole = warp(E(-158, 46, 136, 104, 40), (x, y) => { const f = 34 * Math.PI / 180; return [1006 + 1.34 * (x * Math.cos(f) - y * Math.sin(f)), 800 + 1.34 * (x * Math.sin(f) + y * Math.cos(f))] })
    within(hole, () => { r('P', B('600,800 700,770 780,740 860,745 890,800 870,870 800,920 720,970 600,1000')); ink(O('770,750 800,820 780,920'), 5); ink(O('830,745 856,810 836,880'), 5) }); ink(hole)
    walk(838, 980, 1010, 1046, 1096, 1290, 34); walk(772, 1024, 896, 1120, 930, 1352, 35); walk(690, 1044, 756, 1160, 726, 1372, 35)
    // The shield of the head in plates, the stalks in front of it, between them the feelers on their short roots.
    const S = B('500,940 520,866 590,820! 640,842 694,810! 780,794 860,826 894,896 872,976 800,1040 700,1074 600,1062 526,1012'); r('O', S)
    within(S, () => { r('Y', B('440,960! 560,944 610,984 660,990 700,960 790,1000 880,1040! 880,1140! 440,1140!')); ink(O('716,790 760,866 766,930 752,982'), 5); ink(O('796,780 834,870 838,950 828,1016'), 5) }); ink(S)
    ink(O('566,900 590,930 640,936 684,908'), 5); for (const [x, y, q] of [[716, 936, 8], [636, 886, 9]]) ink(E(x, y, q), 4)
    for (const [t, w] of [['620,850 612,770 596,690 556,600 470,536 360,520 250,550', 6], ['654,850 646,770 626,670 584,540 500,440 390,390 270,396', 6]]) { ink(LIMB(EVEN(t, 30), [4.4, 3.8, 3, 1], 34), 1, true); each(7, i => { const { p, t: d } = along(EVEN(t, 30), .42 + i * .075); ink(L([[p[0] - d[1] * 9, p[1] + d[0] * 9], [p[0] + d[1] * 9, p[1] - d[0] * 9]]), 4) }) }
    for (const [x, y, u, v] of [[578, 862, 524, 734], [704, 846, 734, 704]]) { r('R', LIMB([[x, y], mid([x, y], [u, v]), [u, v]], [22, 18, 20], 8)); r('S', E(u, v - 26, 52)); pupil(u - 10, v - 24, 26) }
    for (const t of ['604,972 584,1010 598,1052 626,1066', '690,972 706,1012 690,1056 660,1070']) { r('R', LIMB(t, [15, 17, 15, 8], 16)); const q = along(t, .5), n = [q.t[1], -q.t[0]]; ink(L([[q.p[0] - n[0] * 14, q.p[1] - n[1] * 14], [q.p[0] + n[0] * 14, q.p[1] + n[1] * 14]]), 4) }
    seg('R', 600, 1036, 512, 1130, 37, 35); at('small', 504, 1140, .74, 116, () => claw('R', 'O', 10))
    seg('R', 580, 990, 450, 1050, 46, 44); seg('O', 452, 1052, 380, 960, 48, 44); at('big', 372, 950, [1.06, -1.06], 200, () => { claw('R', 'O', 12); for (const [x, y, q] of [[70, 40, 12], [110, -30, 10], [130, 60, 14], [60, 0, 8], [170, 80, 9]]) ink(E(x, y, q), 4) })
  }, 5))
  at('sand', 0, 0, 1, 0, () => { fanB(170, 1300, .54, -16)
    at('star', 1330, 1318, 1.02, 14, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => { ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4) }) })
    each(3, i => ink(E(1010 + i * 58, 1376 - i * 16 + (i % 2 ? 34 : 0), 15, 8, -20), 4)); each(5, i => dot([60, 330, 300, 1190, 820][i], [1150, 1200, 1236, 1200, 1390][i], 5)); ink(O('60,1100 130,1086 200,1100'), 4); ink(O('1130,1112 1200,1108 1270,1094'), 4); pen(5, () => { r('M', FOAM('-60,1438 300,1450 700,1432 1100,1448 1560,1430', 13, 26, 1540)); land('U', '-20,1484 200,1474 480,1486 800,1472 1150,1486 1520,1472') }) })
  ink(O('960,110 992,90 1014,112 1038,88 1072,104'), 6); ink(O('860,60 882,46 898,62 916,44 940,56'), 5)
}),
scene('crab', 'Crab Fiesta', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1366, 440, 96)); land('U', '-10,590 1510,590'); for (const [x, y] of [[70, 660], [560, 640], [1420, 690], [330, 700]]) ink(O([[x - 60, y], [x, y - 14], [x + 60, y]]), 4); land('G', '-20,776 200,756 430,782 700,768 960,790 1240,764 1520,784', 960) })
  land('S', '-10,850 300,820 750,850 1200,815 1510,850')
  // Cut paper flags on a cord.
  pen(5, () => { const cord = '-20,40 250,110 750,150 1250,110 1520,40'; ink(O(cord), 6); each(6, i => { const u = .035 + i * .162, a = along(cord, u).p, b = along(cord, u + .128).p, m = mid(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; at('flag', ...m, w / 200, d, () => { r('PGYLRO'[i], [['M', -100, 0], ['L', 100, 0], ['L', 100, 120], ...[3, 2, 1, 0].map(k => ['C', -50 + k * 50, 158, -100 + k * 50, 158, -100 + k * 50, 120]), ['Z']]); if (i === 5) ink(E(-50, 60, 13), 4); else if (i % 2) { each(6, k => r('S', PET(0, 64, k * 60, 10, 50, 28))); ink(E(-76, 26, 9), 4); ink(E(76, 26, 9), 4); ink(E(0, 64, 9), 4) } else { r('S', P('0,18 40,64 0,110 -40,64')); ink(E(0, 64, 13), 4); if (i) for (const s of [-1, 1]) { ink(P([[s * 72, 40], [s * 86, 64], [s * 72, 88], [s * 58, 64]]), 4) } } }) }) })
  pen(4, () => bank('S', 440, 506, .9, 0)); gullsOA([[760, 440, .9], [860, 500, .65]])
  at('crab', 776, 1000, 1.0, -7, () => bold(() => {
    // A maraca whose handle runs through the closed pincer; its knob shows below.
    const maraca = c => at('maraca', 236, 0, 1.12, 0, () => { r('B', RR(-20, -190, 40, 336, 8)); r('B', RR(-32, 138, 64, 38, 17)); const M = E(0, -272, 76, 92); r(c, M); within(M, () => { r('S', B('-120,-312! -60,-292 0,-286 60,-292 120,-312! 120,-252! 60,-232 0,-226 -60,-232 -120,-252!')); ink(L('-88,-264 -58,-284 -30,-246 0,-278 30,-246 58,-284 88,-264'), 5); each(4, i => ink(E(-42 + i * 28, -324 - (i % 3 ? 8 : 0), 7), 4)) }); ink(M) })
    const grip = c => { maraca(c); r('R', B('-24,0 -4,-60 50,-98 110,-92 150,-60! 230,-60 300,-50 330,2! 352,40 330,84 280,106 200,116 90,108 10,68')); r('O', B('98,-40! 92,-78 130,-106 200,-114 270,-102 326,-66 356,6! 320,-22 270,-28 215,-18 160,-26 130,-14!')); ink(O('10,-30 40,-64 80,-76'), 4); ink(O('150,-82 200,-90 250,-82'), 4); for (const [x, y, q] of [[50, 10, 12], [104, 60, 14], [180, 94, 10], [96, -8, 9]]) ink(E(x, y, q), 4) }
    // Arm: two segments, each narrow at its root and broad at its end, the elbow a clear bend.
    const arm = (a, b, w) => { const seg = (p, q, u, v) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; at('arm', ...p, 1, d, () => { r('O', B(`-10,${-u}! ${l * .5},${-(u + v) * .54} ${l * .92},${-v}! ${l + v * .5},${-v * .5} ${l + v * .5},${v * .5} ${l * .92},${v}! ${l * .5},${(u + v) * .5} -10,${u}!`)); ink(O([[l * .86, -v * .8], [l * .8, 0], [l * .86, v * .8]]), 4) }) }; seg(b, w, 30, 42); seg(a, b, 26, 48) }
    leg('O', 'O', '-180,60 -390,10 -540,200', 32); leg('O', 'O', '-180,120 -380,150 -450,370', 32); leg('O', 'O', '-120,150 -270,250 -260,430', 30)
    leg('O', 'O', '180,60 400,70 560,230', 32); leg('O', 'O', '180,120 360,190 440,390', 32); leg('O', 'O', '120,150 250,260 240,440', 30)
    arm([-236, -20], [-392, 44], [-416, -120]); arm([232, -26], [424, 36], [514, -168])
    at('claw', -408, -166, [-.8, .8], -10, () => grip('Y')); at('claw', 536, -228, [-.84, .84], 12, () => grip('G'))
    at('hat', 0, -178, .92, 4, () => { const H = P('-78,0 0,-210 78,0'); r('Y', H); within(H, () => { r('P', P('-100,-40 100,-96 100,-50 -100,6')); r('P', P('-100,-120 100,-176 100,-130 -100,-74')) }); ink(H); r('R', E(0, -216, 28)) })
    for (const f of [1, -1]) { r('O', LIMB([[f * 104, -150], [f * 116, -200], [f * 122, -240]], [24, 20, 22], 8)); r('S', E(f * 124, -272, 54)); pupil(f * 124 + 6, -268, 30) }
    const S = B('-310,-30! -296,-76! -262,-86 -244,-122! -204,-132 -176,-164! -100,-186 0,-192 100,-186 176,-164! 204,-132 244,-122! 262,-86 296,-76! 310,-30! 262,70 160,150 0,176 -160,150 -262,70'); r('R', S)
    within(S, () => { r('O', B('-340,64! -200,88 -110,68 0,100 110,68 200,88 340,64! 340,240! -340,240!')); for (const f of [1, -1]) { for (const [x, y, q] of [[120, -138, 11], [160, -116, 9], [198, -92, 11], [236, -66, 8]]) ink(E(f * x, y, q), 4); ink(O([[f * 262, -36], [f * 250, 0], [f * 220, 30]]), 5); for (const [x, y] of [[196, -50], [228, -26], [186, -14]]) ink(L([[f * x - 6, y - 5], [f * x + 6, y + 5]]), 5) }
      each(5, i => r(i % 2 ? 'Y' : 'P', PET(0, -104, -90 + i * 72, 14, 62, 40))); ink(E(0, -104, 12), 4); each(5, i => ink(O(`${-120 + i * 60 - 24},${136 - Math.abs(i - 2) * 12} ${-120 + i * 60},${124 - Math.abs(i - 2) * 12} ${-120 + i * 60 + 24},${136 - Math.abs(i - 2) * 12}`), 4)) }); ink(S)
    ink(O('-86,-6 -50,32 0,44 50,32 86,-6'), 7); ink(O('-100,-16 -86,-6 -74,-16'), 5); ink(O('74,-16 86,-6 100,-16'), 5)
  }, 5))
  at('sand', 0, 0, 1, 0, () => { 
    // Flowers and paper lie on the sand in heaps: seen at a slant, one over the other.
    const flower = (x, y, k, a, c) => at('flower', x, y, [k, k * .7], 0, () => { each(5, i => r(c, PET(0, 0, i * 72 + a, 12, 82, 68, .66))); r('Y', E(0, 0, 24)) })
    const bit = (x, y, a, c, k = 1) => at('bit', x, y, [k * 1.1, k * .72], 0, () => at('p', 0, 0, 1, a, () => r(c, k < 1 ? P('-32,22 32,22 0,-32') : Q(-25, -25, 50, 50))))
    flower(110, 1286, 1.15, 20, 'O'); fanB(160, 1420, .5, -14, 'PS', 'Y'); bit(76, 1180, 24, 'G'); bit(128, 1192, 50, 'L'); bit(306, 1372, -16, 'P')
    bit(664, 1306, 14, 'G'); bit(712, 1330, 40, 'P'); bit(1010, 1350, 32, 'L'); flower(872, 1428, 1.05, 40, 'P'); flower(752, 1404, 1.3, 8, 'O'); bit(640, 1452, 10, 'Y', .98)
    bit(1420, 1140, 12, 'P'); bit(1452, 1176, 44, 'G'); bit(1392, 1196, -10, 'O', .98); bit(500, 1452, 24, 'O')
    at('drum', 1378, 1470, 1, 6, () => { r('O', B('-84,-120! -92,-40 -70,60! 70,60! 92,-40 84,-120!')); r('G', B('-90,-60! 0,-36 90,-60! 90,-14! 0,10 -90,-14!')); r('S', E(0, -122, 86, 28)); ink(L('-86,-100 -50,-46 -20,-92 14,-40 46,-96 88,-60'), 4) })
    flower(1236, 1432, 1.2, 30, 'L'); bit(1140, 1462, 20, 'Y') })
}),
scene('tidepool', 'Tide Pool', () => {
  // Sky and open sea behind, a ring of rocks, the pool in it, and in the pool one boulder on which the crab stands.
  bg('K', 4); pen(4, () => { r('Y', E(752, 136, 88)); bank('S', 80, 130, .74, 0); bank('S', 1390, 170, .8, 1); land('U', '-10,462 1510,462'); ink(O('30,496 80,484 130,496'), 4) })
  gulls([[100, 300, 1], [196, 360, .7]])
  pen(4, () => at('boat', 1346, 462, 1, 0, () => { r('B', B('-74,-26! 0,-20 78,-30! 56,6! -54,6!')); r('Y', B('-8,-40! -10,-150! 30,-96 70,-42!')); r('R', B('-20,-38! -20,-130! -52,-80 -62,-34!')) }))
  // Rocks round the far side, each with its lit top and its darker face.
  pen(5, () => { r('E', B('-40,850! -40,560! 60,526! 150,560! 196,660! 200,800! 90,860!')); r('B', B('130,820! 150,640! 210,540! 310,510! 390,560! 430,700! 420,820!'))
    r('E', B('1080,820! 1090,620! 1160,530! 1270,510! 1350,590! 1390,720! 1370,830!')); r('B', B('1540,540! 1450,520! 1360,590! 1320,700! 1340,850! 1540,890!'))
    for (const t of ['60,526 70,620 20,690', '70,620 134,656', '210,540 240,630 200,720 210,770', '240,630 300,640', '1270,510 1250,600 1300,690', '1450,520 1440,560']) ink(L(t), 4) })
  const pool = B('-40,880! 60,810 200,776 400,750 750,730 1100,750 1290,776 1440,826 1540,880! 1540,1540! -40,1540!'); r('K', pool, 7)
  for (const t of ['40,1070 90,1056 140,1068', '60,890 130,872 200,886', '1290,900 1340,886 1390,896', '720,1130 790,1114 870,1130', '450,1320 510,1306 570,1320', '1340,1120 1400,1104 1470,1120']) ink(O(t), 4)
  at('weed', 0, 0, 1, 0, () => { ribbon('G', '1530,560 1420,650 1366,760 1392,870 1336,980', [20, 34, 38, 32, 5], 5, .2); ribbon('G', '1660,520 1484,690 1486,830 1440,950 1466,1070', [26, 40, 40, 30, 5], 5, .2) })
  // The boulder: its broken outline, the edge between top and front, the cracks, and the water round its foot.
  const R = B('206,1004! 214,884! 270,750! 344,580! 560,590! 950,560! 1080,518! 1150,540! 1230,740! 1276,880! 1290,1000! 1170,1056 1040,1038 900,1070 740,1046 590,1074 440,1040 320,1054'), edge = '214,884! 390,950! 560,924! 730,966! 930,928! 1090,960! 1276,880!'
  bold(() => r('S', R), 3); within(R, () => { r('B', B(edge + ' 1330,900! 1330,1140! 150,1140! 150,900!')); r('E', B('390,950! 560,924! 730,966! 750,1120! 370,1120! 420,1010!')); r('E', B('930,928! 1090,960! 1070,1020! 1090,1120! 900,1120! 950,1010!')) })
  within(R, () => { for (const t of ['480,970 520,992 510,1030', '620,970 650,1000', '800,990 830,1014 880,1006', '1000,980 1010,1014', '1150,960 1180,996 1230,986', '290,944 310,980 290,1020']) ink(L(t), 4)
    // The flat top: cracks that run to the back, and a short shadow under each foot.
    for (const t of ['560,924 590,870 570,830', '930,928 906,880 940,840 930,800', '270,860 330,850', '1190,850 1240,846', '650,890 720,896', '1040,900 1080,896']) ink(L(t), 4); for (const [x, y] of [[354, 764], [416, 852], [530, 912], [1156, 710], [1106, 800], [990, 880]]) ink(O([[x - 32, y + 4], [x, y + 13], [x + 34, y + 3]]), 5) }); ink(R)
  for (const t of ['250,1076 320,1094 410,1086', '1110,1094 1230,1086 1320,1036']) ink(O(t), 4)
  at('crab', 752, 606, 1.5, -4, () => bold(() => {
    for (const f of [1, -1]) at('side', 0, 0, [f, 1], 0, () => { leg('O', 'O', '110,-20 222,-44 266,86', 24); leg('O', 'O', '110,30 214,38 226,150', 24); leg('O', 'O', '80,70 154,104 152,196', 22); r('O', LIMB('80,-60 176,-84 204,-150', [24, 30, 26], 10)); at('claw', 204, -150, .56, f > 0 ? -96 : -74, () => { claw('R', 'O', 16); ink(E(70, 30, 12), 4); ink(E(120, 60, 16), 4) }) })
    for (const f of [1, -1]) { r('O', LIMB([[f * 44, -80], [f * 52, -120], [f * 56, -160]], [20, 17, 18], 8)); r('S', E(f * 57, -178, 38)); pupil(f * 57 + 3, -174, 18) }
    const S = B('-70,-98 0,-106 70,-98 112,-84! 132,-70 146,-46! 158,-20 156,10 136,50 84,90 0,102 -84,90 -136,50 -156,10 -158,-20 -146,-46! -132,-70 -112,-84!'); r('R', S)
    within(S, () => { r('O', B('-200,34! -110,52 -50,40 0,54 50,40 110,52 200,34! 200,200! -200,200!')); r('Y', B('0,-88! 26,-66 34,-38 22,-8 0,10! -22,-8 -34,-38 -26,-66')); pair('Y', B('66,-74 96,-64 112,-34 98,-8 72,-12 56,-42')) }); ink(S)
    ink(O('-34,66 -18,78 0,82 18,78 34,66'), 5); pairInk(E(74, 64, 6), 4); pairInk(E(124, 10, 7), 4)
  }, 5))
  // In the water in front: a small fish, an urchin, an anemone on its stone.
  reef('damsel', 90, 982, [-.82, .82], -8, 'O', 'Y', 'S'); reef('damsel', 584, 1148, .86, 4, 'Y', 'O', 'P')
  at('anemone', 1130, 1340, 1, 0, () => { bold(() => { each(11, i => { const a = -170 + i * 16, l = [210, 236, 222][i % 3]; r(i % 2 ? 'P' : 'L', LIMB([pol(0, -120, 40, a), pol(0, -120, 130, a + (i - 5) * 1.5), pol(0, -120, l, a + (i - 5) * 4)], [18, 22, 18], 14)) }); each(7, i => { const a = -156 + i * 22, l = [130, 152][i % 2]; r(i % 2 ? 'S' : 'P', LIMB([pol(0, -112, 30, a), pol(0, -112, 80, a), pol(0, -112, l, a + (i - 3) * 5)], [18, 23, 19], 12)) }); r('R', B('-108,-118! -70,-146 0,-160 70,-146 108,-118! 98,-60 90,0 112,90! -112,90! -90,0 -98,-60')) }, 2); ink(O('-108,-118 -50,-98 0,-92 50,-98 108,-118'), 5); for (const x of [-60, -20, 20, 60]) ink(O([[x, -74], [x * .92, -20], [x * 1.05, 40]]), 4) })
  const stoneB = (x, y, w, h) => B([[x - w / 2, y], [x - w * .4, y - h * .7], [x - w * .05, y - h], [x + w * .36, y - h * .78], [x + w / 2, y - h * .1], [x, y + h * .1]])
  at('urchin', 764, 1322, .78, 0, () => { each(30, i => ink(L([pol(0, 0, 80, i * 12 + 4), pol(0, 0, [168, 140, 156][i % 3], i * 12 + 4)]), 6)); r('L', E(0, 0, 100)); each(5, i => { const a = i * 72 - 90; for (const s of [-1, 1]) ink([['M', ...pol(0, 0, 24, a + s * 20)], ['C', ...pol(0, 0, 50, a + s * 22), ...pol(0, 0, 80, a + s * 14), ...pol(0, 0, 96, a + s * 10)]], 4) }) })
  r('S', stoneB(478, 1410, 120, 66)); r('B', stoneB(590, 1420, 100, 50))
  // The rocks before it, the starfish across the left one, a snail and limpets on the right.
  bold(() => at('front', 0, 0, 1, 0, () => { r('B', B('390,1540! 410,1440! 490,1386! 600,1410! 660,1470! 680,1540!')); r('E', B('-40,1150! 90,1130! 250,1160! 370,1240! 416,1370! 440,1540! -40,1540!')); r('E', B('640,1540! 670,1450! 770,1404! 900,1420! 960,1480! 970,1540!')); r('S', B('930,1540! 960,1440! 1070,1390! 1230,1400! 1320,1470! 1350,1540!')); r('B', B('1540,1176! 1410,1200! 1300,1276! 1258,1390! 1250,1540! 1540,1540!')) }), 3)
  for (const t of ['490,1386 510,1440 480,1490', '1070,1390 1050,1440 1076,1490']) ink(L(t), 4)
  at('star', 288, 1230, .92, -14, () => bold(() => { const bend = [8, -8, 10, -10, 4], S = B(Array.from({ length: 20 }, (_, i) => { const a = -90 + i * 18, k = i % 4, b = bend[Math.floor(((i + 1) % 20) / 4)]; return k === 0 ? pol(0, 0, 250, a + b) : k === 2 ? pol(0, 0, 90, a) : pol(0, 0, 168, a + (k === 1 ? -6.5 : 6.5) + b * .5) })); r('O', S); each(5, i => { const a = -90 + i * 72, b = bend[i]; each(4, j => ink(E(...pol(0, 0, 62 + j * 46, a + b * j / 4), 15 - j * 2), 4)) }); r('Y', E(0, 0, 36)) }, 3))
  at('snail', 1398, 1326, .86, -3, () => { r('S', B('-128,62! -132,20 -110,2 -84,16 -50,30 40,24 74,34 92,62!')); ink(O('-118,6 -124,-14 -138,-26'), 5); ink(O('-98,8 -96,-14 -102,-32'), 5); dot(-110, 24, 5); r('Y', B('64,34! 74,-10 50,-56 4,-70 -42,-50 -58,-6 -46,34!')); ink(O(Array.from({ length: 15 }, (_, i) => pol(4, -8, 47 - i * 2.9, 96 - i * 40))), 5) })
  for (const [x, y, k] of [[1412, 1450, [1.15, .8]], [84, 1420, 1.3]]) at('limpet', x, y, k, 0, () => { r('S', B('-58,34! -34,-14 0,-40 34,-14 58,34! 0,46')); for (const u of [-28, 0, 28]) ink(L([[u * .82, 14], [u, 32]]), 4) })
  // One limpet seen from above.
  r('Y', E(1176, 1452, 54, 40, -12)); ink(E(1170, 1446, 11, 8), 4); for (const a of [10, 62, 118, 170, 222, 274, 326]) ink(L([[1170 + 25 * Math.cos(a / 57.3), 1446 + 19 * Math.sin(a / 57.3)], [1174 + 39 * Math.cos(a / 57.3), 1450 + 28 * Math.sin(a / 57.3)]]), 4)
  barnacles([[822, 1452, 20], [866, 1444, 15], [850, 1478, 12], [560, 1450, 18], [598, 1466, 13], [330, 1450, 18], [370, 1434, 13], [366, 1470, 11]])
}),
scene('nautilus', 'Chambered Nautilus', () => {
  bg('U', 4); pen(4, () => { r('K', P('300,-10 620,-10 380,1510 -200,1510')); r('K', P('860,-10 1080,-10 1180,1510 700,1510')); r('K', P('1290,-10 1520,-10 1520,1100')) })
  pen(5, () => { r('L', B('1520,620! 1440,660 1420,780 1330,850 1350,970 1240,1050 1210,1170 1100,1230 1070,1340 940,1410 900,1520! 1520,1520!')); for (const t of ['1460,800 1430,870 1460,940', '1310,1080 1280,1150 1320,1220', '1430,1070 1400,1150 1440,1220', '1180,1290 1160,1340 1190,1390']) ink(O(t), 4) })
  at('naut', 925, 620, 1.16, -4, () => bold(() => {
    const R = a => 440 * Math.exp(.0034 * (a - 150)), sp = (a, k = 1) => pol(0, 0, R(a) * k, a), cn = p => Object.assign([...p], { corner: true })
    // Many slim arms, each out of its own sheath, fanned from under the hood to below the eye.
    const n = 17, root = u => along('-404,-6 -432,60 -420,140 -380,214 -320,262', u).p, order = [0, 2, 4, 6, 8, 10, 12, 14, 16, 1, 3, 5, 7, 9, 11, 13, 15]
    for (const i of order) { const u = i / (n - 1), [x, y] = root(u), a = 188 - u * 96, l = [250, 330, 280, 350, 240, 320, 290, 340, 260][i % 9], b = [16, -14, 24, 8, -20, 14, -8, 20, -16][i % 9], p1 = pol(x, y, l * .36, a), p2 = pol(...p1, l * .36, a + b), p3 = pol(...p2, l * .3, a + b * 3.2); r(i % 2 ? 'O' : 'P', LIMB([[x, y], p1, p2, p3], [19, 18, 17, 15, 11, 3], 30)) }
    for (const i of order) { const u = i / (n - 1), [x, y] = root(u), a = 188 - u * 96; if (i % 2 === 0) r('R', LIMB([pol(x, y, -30, a), pol(x, y, 40, a)], [26, 24, 22], 8)) }
    r('Y', B('-380,-30! -424,60 -410,150 -370,220 -310,262! -200,240! -160,60! -240,-60!'))
    r('S', E(-312, 100, 62, 58)); pupil(-320, 102, 27); ink(O('-376,70 -330,34 -262,48'), 6); ink(O('-352,170 -310,176 -272,158'), 4)
    r('O', B('-40,-40! -90,-150 -200,-200 -310,-180 -390,-110 -440,-30 -452,34! -390,30 -320,16 -250,22 -150,60!')); for (const [x, y, q] of [[-240, -130, 20], [-310, -110, 17], [-360, -50, 18], [-280, -50, 13], [-220, -70, 14], [-400, -10, 11], [-230, -12, 12], [-330, -10, 10]]) ink(E(x, y, q), 4)
    const lip = [[-172, 0], [-214, 50], [-236, 112], [-262, 180], [-320, 226]], shell = B([cn(sp(-168)), ...Array.from({ length: 31 }, (_, i) => sp(-158 + i * 10)), cn(sp(150)), ...lip.reverse()])
    r('S', shell)
    within(shell, () => {
      each(13, i => { const a = -160 + i * 22, w = [8, 8, 7.5, 7, 7, 6.5, 6.5, 6, 6, 5.5, 5.5, 5, 4.5][i], lag = k => 46 * (1 - k) ** 1.4, in0 = [.34, .28, .34, .26, .32, .24, .34, .26, .36, .3, .42, .38, .52][i], ks = [1.08, .92, .76, .6, .46, .34].filter(k => k > in0 + .04), side = s => ks.map(k => pol(0, 0, R(a) * k, a - lag(Math.min(1, k)) + s * w * (.35 + .65 * Math.min(1, k)))), A = side(-1), Z = side(1).reverse(); r(i % 2 ? 'O' : 'R', B([cn(A[0]), ...A.slice(1), cn(pol(0, 0, R(a) * in0, a - lag(in0))), ...Z.slice(0, -1), cn(Z.at(-1))])) })
      each(2, i => { const f = .12 + i * .22; ink(O([sp(150 - 64 * f, .98), mid(sp(150 - 64 * f, .66), [-60, 200], .1), pol(0, 0, R(110 - 50 * f) * .36, 118 - 60 * f)]), 4) }) }); ink(shell)
    r('S', E(-6, 0, 46)); ink(O(Array.from({ length: 13 }, (_, i) => pol(-6, 0, 33 - i * 2.4, -120 + i * 48))), 5)
  }, 5))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1430 300,1400 700,1440 900,1420 1100,1450 1510,1420'); for (const [t, c] of [['80,1530 50,1400 110,1290 80,1180', 'R'], ['160,1530 190,1420 140,1330 180,1230', 'O'], ['236,1530 226,1450 276,1380 256,1310', 'R']]) { r(c, LIMB(t, [20, 19, 18, 18], 24)); each(5, i => ink(E(...on(t, [1, 1], .2 + i * .15, 0), 5), 4)) }
    barrel(440, 1540, 160, 180, 'Y', 'O', -5); barrel(590, 1545, 124, 110, 'O', 'Y', 5); brain(770, 1550, 190, 110, 'P'); r('E', B('1010,1540! 1040,1450 1150,1400 1270,1420 1380,1390 1470,1440 1530,1540!')); ink(O('1110,1450 1170,1430 1230,1450'), 4); ink(O('1330,1440 1390,1424 1430,1450'), 4) })
  reef('wrasse', 250, 180, 1.05, 8, 'Y', 'O', 'R'); reef('wrasse', 480, 110, .95, 4, 'Y', 'O', 'R'); bubble(1350, 230, 30); bubble(1420, 140, 22); bubble(1290, 130, 21)
}),
scene('shark', 'Reef Shark Patrol', () => {
  bg('U', 4); pen(4, () => { r('K', P('300,-20 460,-20 160,1510 -200,1510')); r('K', P('710,-20 900,-20 830,1510 500,1510')); r('K', P('1040,-20 1180,-20 1400,1510 1080,1510')) })
  at('shark', 0, 0, 1, 0, () => { const w = 20, f = spineOA('1390,740 1240,680 1020,600 790,580 590,620 420,670 270,680', 1000, -1, 1.1)
    const top = '0,-6! 16,-20 70,-44 150,-74 250,-100 340,-112! 390,-150 440,-206 510,-262! 508,-210 510,-160 530,-106! 620,-88 720,-66! 750,-88 780,-104 816,-112! 808,-86 812,-66 828,-46! 880,-36 940,-28 1000,-30!'
    const low = '0,-6! 4,8 28,20 62,28! 74,46 110,66 150,80 196,90 280,98 400,100 520,88 640,66 760,44 880,26 1000,26!', side = '0,-6! 40,2 120,0 210,8 280,34 320,76! 400,84! 430,30 480,22 540,30 600,14 720,28 800,24 880,26! 940,26 1000,26!'
    const tail = '-40,-28! 10,-40 56,-78 110,-140 160,-206 204,-246! 200,-196 182,-140 152,-80 112,-22! 118,16 128,60 128,112! 88,96 40,62 0,32 -40,24!'
    const T = rigOA(f, 985, 0, 0), P1 = '-60,-34! -10,-40 60,-26 130,10 190,60 236,124! 160,112 90,84 30,56 -30,40!', far = rigOA(f, 270, 84, 68, .8), near = rigOA(f, 360, 50, 42, 1.04), body = f.sh(rim(top, low))
    const pel = f.sh('590,60! 630,96 680,126 716,132! 700,106 690,80 694,50!'), anal = f.sh('780,34! 806,62 836,80 862,84! 850,62 846,44 850,24!')
    for (const s of [far.sh(P1), pel, anal]) { ink(s, w); r('E', s) }
    halo([body, near.sh(P1), T.sh(tail)], w); r('S', body); joinOA('E', [f.sh(rim(top, side)), near.sh(P1), T.sh(tail)])
    near.ink('-60,-34 -10,-40 60,-26 100,-8', 6)
    within(body, () => r('B', f.sh('440,-214! 480,-206 520,-214! 560,-300! 440,-300!'))); within(near.sh(P1), () => r('B', near.sh('190,150! 186,90 206,40! 300,40! 300,150!'))); within(T.sh(tail), () => { r('B', T.sh('130,-176! 170,-164 220,-172! 240,-300! 120,-300!')); r('B', T.sh('60,84! 100,66 140,72! 160,160! 60,160!')) })
    ink(near.sh(P1.split(' ').slice(3).join(' ')).slice(0, 5), 6)
    f.ink('96,-46 120,-56 148,-46', 5); f.ink('30,-8 42,-4 48,-12', 5); f.ink('400,-126 440,-166 476,-196'); f.ink('420,40 520,60 620,48'); near.ink('30,-8 90,10 150,44'); near.ink('10,14 60,32 110,58'); T.ink('30,-26 80,-68 126,-128'); T.ink('30,14 70,42 98,66')
    for (const [t, z] of [['190,-60 250,-78 330,-86', 4], ['360,-56 440,-64 540,-54 620,-40', 4], ['400,-30 480,-34 560,-26', 4], ['470,-6 560,-4 650,2', 4], ['680,-24 780,-12 860,-8', 4]]) f.ink(t, z)
    pupil(...f(118, -26), 16)
    for (let i = 0; i < 5; i++) f.ink([[236 + i * 17, -40 + i * 2], [246 + i * 17, -18], [240 + i * 17, 2]], 5)
    f.ink('62,28 88,20 124,22 156,34 186,58', 8); f.ink('92,42 122,46 148,58', 4)
  })
  land('L', '-10,1180 140,1100 300,1140 460,1230 700,1270 940,1240 1140,1150 1300,1120 1510,1190', 1530, 4)
  land('S', '-10,1400 240,1370 520,1420 900,1440 1200,1390 1510,1360')
  pen(5, () => { r('G', RIB('60,1530 100,1330 30,1130 80,930', [44, 52, 42, 8], 5, .18)); ink(O('60,1490 98,1330 36,1130 74,980'), 4) })
  bold(() => r('P', CORAL(1290, 1540, -92, [0, 150, 42, [-38, 130, 32, [-22, 110, 27], [26, 100, 27]], [2, 190, 32, [-22, 110, 27], [24, 100, 27]], [44, 110, 30, [-16, 90, 26], [34, 80, 26]]])), 2)
  seafan(250, 1530, .95, 'R', -5); table(990, 1540, [[-90, -110, 150], [70, -190, 140]], 'O', 'B'); dome(560, 1540, 260, 150, 'P'); r('E', B('740,1540! 760,1480 810,1450 870,1476 890,1540!')); ink(O('790,1490 816,1476 846,1490'), 4)
  reef('sardine', 520, 1010, .8, 4, 'Y', 'O'); reef('sardine', 700, 1070, .92, 6, 'Y', 'O'); reef('sardine', 470, 1130, .7, 2, 'Y', 'O'); reef('sardine', 880, 1160, .74, 4, 'Y', 'O'); reef('butterfly', 676, 132, [-.92, .92], -12, 'Y', 'O', 'B'); reef('butterfly', 270, 190, 1.2, 4, 'Y', 'O', 'B'); reef('butterfly', 474, 322, 1, 12, 'Y', 'O', 'B')
  bubble(1440, 610, 26); bubble(1400, 530, 21); bubble(130, 890, 24)
}),
scene('orca', 'Orca and Calf', () => {
  bg('U', 4); pen(4, () => { r('K', P('250,60 420,60 200,1510 -80,1510')); r('K', P('570,60 720,60 600,1510 330,1510')); r('K', P('915,60 1110,60 1330,1510 1040,1510')); r('M', B('-20,-20! 1520,-20! 1520,116! 1380,90 1200,122 980,88 760,124 540,86 340,122 160,90 -20,120!')); ink(O('90,50 160,36 230,54'), 4); ink(O('520,40 600,26 680,46'), 4); ink(O('960,46 1040,30 1120,48'), 4); ink(O('1330,46 1390,34 1450,48'), 4) })
  // Both swim to the left: the mother with her tail raised, the calf rising to her chin, its tail down.
  const orca = (name, t, w, fat, flip, fk, p) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, 1, fat), fl = flukeOA(f, 985, fk)
    const top = `4,30! -2,0 8,-36 40,-74 100,-108 190,-134 280,-146 ${p.fin} 640,-104 740,-76 840,-48 920,-28 990,-18!`
    const low = '4,30! 14,58 50,84 110,106 200,126 320,136 440,130 560,112 680,86 800,56 900,32 990,18!'
    const cape = '4,30! 60,38 130,40 200,66 250,96! 360,100! 440,86 520,56 590,18 660,-6 740,-14! 720,16 690,42 660,62 700,64 760,56 830,46! 900,32 990,18!'
    const F = '-44,-10 -28,-42 20,-58 84,-72 152,-70 210,-40 236,8 218,54 166,78 100,76 36,56 -20,36', far = rigOA(f, 226, 84, flip + 38, .8), near = rigOA(f, 300, 70, flip, .94), body = f.sh(rim(top, low))
    ink(far.sh(F), w); r('E', far.sh(F)); far.ink('100,-14 150,-6 196,12', 5); halo([body, near.sh(F), fl.shape], w); r('S', body); joinOA('E', [f.sh(rim(top, cape)), fl.shape])
    within(f.sh(rim(top, cape)), () => r('L', f.sh(p.saddle))); r('S', f.sh('112,-32! 120,-62 160,-82 214,-74 250,-44! 212,-26 160,-20'), 5)
    r('E', near.sh(F), 8); near.ink('40,-30 110,-34 176,-14', 5); near.ink('30,-2 110,2 190,22', 5); near.ink('44,28 100,40 150,50', 5)
    f.ink('262,-112 320,-120 376,-116', 5); f.ink('290,-82 380,-90 470,-78', 5); f.ink('330,-54 410,-56 480,-46', 5); f.ink('380,-22 440,-24 500,-14', 5); f.ink('730,-46 790,-36 850,-18', 5)
    pupil(...f(94, -8), p.q); f.ink('70,-20 92,-30 116,-18', 5); f.ink('8,32 60,40 110,34 140,12', 6); f.ink('196,-116 214,-108 234,-118', 5); f.ink('60,72 110,88 160,98'); f.ink('420,112 520,98 600,78'); f.ink('800,-26 870,-14 930,-6'); f.ink(p.edge)
    for (const q of ['0,0 50,0 92,0', '30,34 66,84 100,150', '64,34 96,80 118,140', '30,-34 66,-84 100,-150', '64,-34 96,-80 118,-140']) fl.line(q) })
  orca('mother', '110,650 280,596 500,572 720,600 910,624 1080,570 1180,456 1216,350', 20, 1, 56, { sx: .8, near: .84, far: .84 }, { q: 14, fin: '370,-148! 410,-190 460,-250 536,-300! 526,-240 524,-180 540,-128!', edge: '420,-160 460,-206 500,-250', saddle: '548,-200! 540,-110 500,-84 540,-64 600,-62 680,-84 720,-120! 700,-200!' })
  orca('calf', '540,1090 650,1036 790,1024 920,1062 1016,1146 1062,1256', 20, 1.08, 56, { sx: .8, near: .8, far: .8 }, { q: 13, fin: '390,-146! 430,-180 480,-220 540,-240! 530,-200 530,-160 546,-124!', edge: '440,-150 480,-184 510,-206', saddle: '548,-200! 540,-110 500,-84 540,-64 600,-62 680,-84 720,-120! 700,-200!' })
  land('M', '-10,1420 200,1390 420,1430 700,1450 1000,1430 1280,1390 1510,1420')
  r('G', RIB('120,1530 160,1350 90,1180 150,1010 110,880', [40, 50, 44, 32, 6], 6, .18)); r('G', RIB('270,1530 240,1420 310,1310 270,1190', [34, 42, 34, 6], 4, .18)); ink(O('120,1490 158,1350 94,1180 144,1020 120,930'), 4); ink(O('268,1490 244,1420 304,1310 280,1230'), 4)
  r('G', RIB('1420,1530 1380,1390 1450,1250 1390,1110 1430,960', [40, 48, 44, 32, 6], 6, .18)); ink(O('1420,1490 1384,1390 1444,1250 1396,1110 1420,1010'), 4)
  // One group of rock and coral below the calf, its highest point left of the middle.
  barrel(690, 1440, 130, 130, 'Y', 'O', -4); seafan(1290, 1540, .7, 'P', 3); tubes('P', 'R', [[800, 1460, 822, 1300, 40]])
  r('E', B('420,1540! 440,1450 510,1390 600,1400 660,1420 760,1400 850,1430 960,1430 1040,1480 1070,1540!')); ink(O('760,1450 820,1444 870,1470'), 4); ink(O('640,1430 650,1470 630,1500'), 4)
  dome(500, 1540, 210, 100, 'R'); r('B', B('930,1540! 950,1480 1010,1450 1080,1460 1140,1490 1160,1540!')); ink(O('990,1490 1030,1476 1070,1484'), 4)
  reef('sardine', 340, 950, .8, 10, 'O', 'O'); reef('sardine', 300, 1090, .88, 12, 'O', 'O'); reef('sardine', 440, 1240, .84, 8, 'O', 'O')
  bubble(90, 480, 28); bubble(1130, 860, 26); bubble(1190, 790, 21); bubble(50, 400, 21); bubble(136, 372, 22); bubble(1340, 720, 28); bubble(1400, 640, 20); bubble(1270, 840, 21)
}),
scene('narwhals', 'Narwhal Ring', () => {
  // Seen from above, as from a plane: the pod swims round a floe with a seal pup on it.
  bg('U', 4)
  // Each lies on a piece of a spiral, its head further out than its tail, so that every tusk passes outside the flukes before it.
  const coil = (a, b, q0, q1) => Array.from({ length: 13 }, (_, i) => pol(750, 752, q0 + (q1 - q0) * i / 12, a + (b - a) * i / 12))
  const floe = (t, d, extra) => { const p = t.split(' ').map(q => q.split(',').map(Number)); r('K', P(p.map(([x, y]) => [x + d[0], y + d[1]])), 5); r('S', P(p), 6); const inside = ([x, y]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !s : s }, false); for (const [x, y] of p) if (!inside([x + d[0] * .3, y + d[1] * .3])) ink(L([[x, y], [x + d[0], y + d[1]]]), 4); if (extra) extra() }
  pen(4, () => { floe('-20,-20 330,-20 300,90 210,120 190,230 90,260 60,350 -20,380', [26, 34], () => { ink(L('110,-20 130,80 90,260'), 4); ink(L('130,80 210,120'), 4) }); floe('1190,-20 1520,-20 1520,330 1440,300 1420,200 1330,170 1290,70 1210,60', [-26, 34], () => { ink(L('1420,200 1400,90 1290,70'), 4); ink(L('1400,90 1440,-20'), 4) })
    floe('-20,1200 60,1220 90,1310 190,1340 220,1430 330,1450 350,1520 -20,1520', [26, -30], () => { ink(L('190,1340 110,1420 120,1520'), 4); ink(L('110,1420 -20,1400'), 4) }); floe('1520,1180 1440,1210 1420,1300 1310,1340 1300,1420 1190,1450 1170,1520 1520,1520', [-26, -30], () => { ink(L('1310,1340 1400,1400 1390,1520'), 4); ink(L('1400,1400 1520,1370'), 4) }) })
  // Smaller ice, and the water drawn round by the swimmers.
  pen(5, () => { floe('530,30 640,50 770,20 850,80 800,150 680,135 610,165 510,110', [4, 34], () => { ink(L('640,50 680,135'), 4) })
    floe('-20,960 70,930 150,970 170,1050 90,1110 -20,1090', [44, -8], () => ink(L('70,930 80,1020 170,1050'), 4)); floe('1400,1010 1455,975 1530,990 1530,1110 1440,1120', [-38, -6], () => ink(L('1400,1010 1470,1050 1440,1120'), 4)) })
  for (const [q, a, b] of [[690, 196, 222], [730, 204, 216], [690, 296, 318], [724, 300, 312], [300, 150, 176], [306, 262, 292], [700, 116, 126], [336, 156, 170], [340, 268, 284]]) ink(ARC(750, 752, q, a, b), 4)
  const one = (name, t, w, fat, tusk, c, c2, spots) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, 1, fat), two = t => { const h = t.split(' '), u = h.slice(1, -1).reverse().map(q => { const [a, b] = q.replace('!', '').split(','); return `${a},${-b}${q.endsWith('!') ? '!' : ''}` }); return B([...h, ...u].join(' ')) }
    const body = bend(two('-4,0 0,26 16,50 44,76 96,102 160,112 240,124 330,132 440,130 580,114 720,86 850,54 960,32 1000,0'), f, 36), fl = flukeOA(f, 985, { sx: .95, near: .88, far: .88, half: '-50,28! 0,30 36,62 64,112 84,162 92,200! 132,172 160,122 164,66 142,24 112,0!' })
    const F = '-60,-16! -10,-34 60,-40 130,-30 190,2 204,28 180,42 130,32 80,26 30,34 -40,60!', fs = [1, -1].map(s => { const g = rigOA(f, 256, s * 92, 0), a = 46 * Math.PI / 180; return warp(B(F), (u, v) => { v = -v; return g(u * Math.cos(a) - v * Math.sin(a), s * (u * Math.sin(a) + v * Math.cos(a))) }) })
        halo([body, ...fs, fl.shape], w); joinOA(c, [body, ...fs, fl.shape])
    for (const [x, y, a, b] of spots) { const S = bend(E(x, y, a, b), f); a > 21 ? r(c2, S, 4) : ink(S, 4) }
    for (const s of [1, -1]) pupil(...f(74, s * 72), 14 * Math.max(.75, f.k)); 
    // The tusk grows out of the front of the upper lip, on the axis of the body.
    { const T = bend(B(`14,-24! ${-tusk * .5},-13 ${-tusk},0! ${-tusk * .5},13 14,24! 24,12 24,-12`), f, 60); ink(T, 14); r('Y', T, 5); within(T, () => each(Math.round(tusk / 34), i => ink(bend(L([[-6 - i * 34, 34], [-30 - i * 34, -34]]), f), 4))); ink(T, 5); f.ink('22,-46 42,-40 55,-24 60,0 55,24 42,40 22,46', 6) }
    f.ink('480,0 570,4 670,0', 6)
    for (const q of ['20,0 60,0 104,0', '30,36 66,84 84,150', '64,34 108,80 118,140', '30,-36 66,-84 84,-150', '64,-34 108,-80 118,-140']) fl.line(q) })
  const S1 = [[204, 44, 27, 18], [222, -46, 31, 20], [296, 2, 36, 23], [350, 76, 28, 18], [372, -66, 31, 19], [430, 30, 34, 21], [462, -62, 29, 18], [546, 60, 27, 17], [580, -50, 26, 16], [660, 42, 25, 15], [716, -30, 24, 14], [800, 14, 22, 12], [286, 72, 13, 10], [298, -86, 12, 9], [420, 92, 12, 8], [520, -88, 11, 8], [172, 0, 14, 11], [386, -12, 12, 9], [876, -6, 13, 8]]
  one('mother', coil(224, 137, 556, 420), 20, 1.16, 190, 'E', 'L', S1.map(([x, y, a, b], i) => [x + 4 + i * 11 % 14, y * .95, a * [1, .9, 1.05][i % 3], b * [1, .9, 1.05][i % 3]]))
  one('second', coil(110, 20, 555, 420), 20, 1.1, 240, 'E', 'L', S1.map(([x, y, a, b], i) => [x + 14 - i * 7 % 22, -y * .94, a * [1.05, .95, 1][i % 3], b * [1.05, .95, 1][i % 3]]))
  one('male', coil(-6, -98, 560, 420), 20, 1.1, 300, 'E', 'L', S1)
  // The floe in the middle with the hole they breathe at: its foot shows through the water, the hole has the thickness of the
  // ice at its far side and a rim of broken blocks.
  r('K', B('560,640 660,545 800,540 920,600 985,720 950,860 860,960 720,975 590,920 520,800 520,710')); r('S', P('572,652 670,566 802,558 908,614 964,725 932,852 848,940 725,955 604,898 542,790'))
  for (const t of ['572,652 620,680', '802,558 796,606', '964,725 910,734', '848,940 822,890', '604,898 646,858', '542,790 596,786']) ink(L(t), 4)
  { const rim = P('622,700 690,622 772,612 858,634 904,700 906,784 862,856 790,898 700,886 628,838 604,768'), H = P('656,712 712,656 788,650 848,690 866,760 836,830 768,862 700,846 652,796'); r('K', rim, 6); r('L', H, 6); within(H, () => r('U', P('660,756 714,704 790,698 842,734 880,800 830,880 700,900 640,840'), 5)); for (const t of ['712,656 716,702', '788,650 788,696']) ink(L(t), 4); ink(H)
    for (const t of ['690,622 712,656', '858,634 838,682', '906,784 858,778', '790,898 776,860', '628,838 662,806', '604,768 640,760']) ink(L(t), 4)
    ink(O('696,772 726,750 768,748 804,766'), 4); ink(O('716,808 746,796 784,806'), 4) }
}),
scene('seal', 'Seal on the Floe', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1130, 270, 130)); r('S', B('30,200! 100,190 130,120 220,110 270,160 350,186! 200,214')); r('S', B('780,130! 850,124 890,70 980,60 1030,110 1090,116! 920,142')); r('U', Q(-10, 640, 1520, 900))
    r('M', P('880,650 930,500 1010,540 1090,370 1200,450 1290,410 1400,560 1440,650')); r('L', P('1090,370 1200,450 1180,550 1240,650 1060,650 1110,520')); ink(L('930,500 960,580 940,650'), 4); ink(L('1290,410 1320,530 1300,650'), 4); r('M', P('-20,650 -20,520 60,470 130,530 200,650')); ink(L('60,470 70,560 40,650'), 4) })
  r('K', SEA(730, 18, 210))
  bold(() => { r('L', P('40,1040 150,1160 170,1250 330,1300 400,1270 560,1350 790,1320 900,1360 1120,1300 1240,1310 1330,1210 1470,1140 1480,1020 1200,1100 700,1140 300,1110')); r('M', P('40,1040 130,930 300,880 520,900 760,850 1010,870 1190,840 1400,910 1480,1020 1330,1090 1130,1140 960,1210 780,1190 560,1230 360,1170 170,1150')) }, 3)
  for (const t of ['360,1170 330,1300', '560,1230 560,1350', '780,1190 790,1320', '960,1210 900,1360', '1130,1140 1120,1300', '1330,1090 1330,1210']) ink(L(t), 5)
  for (const t of ['200,1230 240,1200 270,1240', '640,1280 680,1250 720,1290', '1010,1250 1050,1220 1080,1260', '1210,1200 1250,1170 1280,1210']) ink(L(t), 4)
  for (const t of ['1330,960 1370,980 1360,1020', '110,1010 160,990 210,1000', '1120,1070 1190,1050 1250,1060']) ink(L(t), 4)
  at('seal', 0, 0, 1, 0, () => bold(() => {
    r('E', B('1140,900! 1200,810 1290,740 1390,716 1420,736 1400,790 1350,840! 1410,856 1450,900 1440,950 1400,970! 1310,970 1220,990 1140,980!')); for (const t of ['1200,880 1290,810 1390,750', '1210,890 1290,840 1350,820', '1220,920 1310,900 1430,916', '1220,944 1310,936 1410,950']) ink(O(t), 4)
    const body = B('470,200 564,218 636,272 674,346 678,424 650,500 628,552 640,606 700,660 800,712 930,776 1060,838 1170,892 1206,944 1160,1000 1040,1050 860,1092 640,1116 440,1110 320,1070 256,980 238,870 254,760 290,670 318,600 312,550 288,500 262,424 266,346 304,272 376,218'); r('E', body)
    within(body, () => { r('S', B('200,500! 330,590 470,622 600,580 660,520! 676,640 712,740 706,860 740,1000 860,1200! 200,1200!')); each(5, i => r('L', E([820, 940, 1050, 870, 990][i], [770, 826, 890, 890, 970][i], [32, 38, 32, 26, 28][i], [23, 27, 22, 19, 19][i], 28))); each(8, i => ink(E([760, 880, 990, 1110, 910, 790, 1080, 1130][i], [736, 810, 870, 930, 950, 850, 980, 900][i], [12, 13, 12, 13, 12, 13, 11, 10][i], 9, 28), 4)) }); ink(body)
    for (const [t, n, l, a] of [['350,720 336,800 340,870', 4, 26, -14], ['430,760 424,840 430,900', 4, 28, 10], ['520,750 524,830 530,890', 4, 26, -10], ['610,720 624,800 622,860', 3, 26, 12], ['470,960 480,1010 500,1050', 3, 24, 0], ['900,1010 970,994 1040,1000', 3, 26, 20], ['740,690 820,724 900,760', 3, 22, 40]]) ticks(t, n, l, a, 4)
    ink(O('316,640 390,684 470,696 550,684 620,646'), 5); ink(O('360,716 420,734 480,734'), 4)
    // Flat front flippers: one leaf from the chest out over the ice, five short claws at its edge.
    const leaf = (pts, ribs, claws) => { r('E', B(pts)); for (const t of ribs) ink(O(t), 4); for (const [x, y, a] of claws) ink(E(x, y, 13, 6, a), 2, true) }
    leaf('566,930! 640,900 720,930 800,1000 890,1070 990,1124 1060,1160! 1040,1186 980,1200 900,1200 800,1186 700,1156 620,1100 572,1020', ['700,1000 800,1080 900,1140 1000,1166', '670,1030 760,1110 860,1160 950,1182', '640,1050 710,1120 790,1160 870,1180'], [[1036, 1164, 14], [996, 1182, 8], [948, 1188, 4], [896, 1188, 4], [842, 1180, 10]])
    leaf('380,930! 320,910 260,960 200,1030 130,1090 76,1130! 90,1158 150,1172 230,1176 310,1160 370,1110 396,1020', ['290,1000 230,1070 160,1120 116,1138', '310,1030 260,1100 200,1144 166,1156', '336,1050 300,1110 250,1150 220,1162'], [[100, 1132, -30], [130, 1152, -14], [170, 1160, -6], [212, 1162, 0], [256, 1158, 8]])
    r('S', B('470,460 530,428 604,452 640,520 612,590 544,620 470,600 396,620 328,590 300,520 336,452 410,428')); r('E', B('418,448 470,430 522,448 512,486 470,512 428,486')); ink(O('470,512 470,548 440,574 396,570'), 6); ink(O('470,548 500,574 544,570'), 6)
    for (const s of [-1, 1]) { pupil(470 + s * 108, 382, 42); ink(O([[470 + s * 164, 370], [470 + s * 150, 332], [470 + s * 108, 318], [470 + s * 66, 332]]), 5); for (const [x, y] of [[76, 276], [100, 268], [124, 280]]) dot(470 + s * x, y, 5)
      for (const [a, b, c, d] of [[100, 506, 270, 460], [108, 528, 290, 516], [104, 552, 282, 580], [92, 572, 236, 630]]) ink(O([[470 + s * a, b], [470 + s * (a + c) / 2, (b + d) / 2 - 14], [470 + s * c, d]]), 4); for (const [x, y] of [[60, 500], [84, 520], [60, 544], [86, 556]]) dot(470 + s * x, y, 5) }
  }, 5))
  for (const [x, y, w] of [[250, 1390, 90], [620, 1420, 120], [1080, 1400, 100], [1390, 1300, 80], [80, 1290, 60], [380, 1470, 100], [880, 1470, 110], [1440, 1420, 60]]) ink(O([[x - w, y], [x - w * .4, y - 14], [x + w * .3, y + 4], [x + w, y - 8]]), 5)
  r('M', P('60,1440 130,1390 250,1420 290,1470 200,1510 90,1500')); r('M', P('1160,1460 1230,1410 1370,1420 1420,1480 1300,1520 1200,1510'))
  ink(O('700,250 732,230 754,252 778,228 812,244'), 6); ink(O('820,330 842,316 858,332 876,314 900,326'), 5)
}),
scene('shells', 'Shell Collection', () => {
  bg('B'); each(3, j => each(3, i => { const x = 36 + i * 482, y = 36 + j * 482, S = RR(x, y, 464, 464, 22), c = [x + 232, y + 232]; r((i + j) % 2 ? 'M' : 'K', S); if ((i + j) % 2) r('S', E(...c, 214)); else { const K = [[0, 0, 0], [464, 0, 90], [464, 464, 180], [0, 464, 270]]; within(S, () => { for (const [u, v] of K) { r('U', E(x + u, y + v, 104), 0); r('S', E(x + u, y + v, 56), 0) } }); for (const [u, v, a] of K) for (const q of [104, 56]) ink(ARC(x + u, y + v, q, a, a + 90), 6) } ink(S) }))
  const cell = (i, j, a, f) => at('cell', 268 + i * 482, 268 + j * 482, .93, a, () => bold(f, 4)), whorls = (list, cs, a = -9, line) => list.forEach(([x, y, p, q], i) => { const S = E(x, y, p, q, a); r(cs[i % cs.length], S); if (line) within(S, () => line(x, y, p, q, i)); if (line) ink(S) })
  cell(0, 0, 0, () => { r('O', B('-74,118! -62,186! 0,176 62,186! 74,118!')); const e = i => pol(0, 128, [226, 262, 288, 298, 288, 262, 226][Math.min(6, i)], -156 + i * 22); each(6, i => { const a = e(i), b = e(i + 1), m = mid(a, b), v = [m[0] * .13, (m[1] - 128) * .13]; r(i % 2 ? 'S' : 'P', [['M', i * 6 - 18, 140], ['L', ...a], ['C', a[0] + v[0], a[1] + v[1], b[0] + v[0], b[1] + v[1], ...b], ['L', i * 6 - 12, 140], ['Z']]) }); for (const q of [140, 210]) each(6, i => ink(ARC(0, 128, q, -152 + i * 22, -138 + i * 22), 4)) })
  cell(1, 0, 24, () => whorls([[0, -188, 34, 30], [0, -143, 52, 32], [0, -98, 64, 42], [0, -34, 84, 52], [0, 42, 106, 62], [0, 128, 128, 72]].map(([x, y, a, b]) => [x, y * .9 - 4, a * .86, b * .88]), 'BSO', -10, (x, y, p, q, i) => { if (i > 2) ink(O(`${x - p},${y + q * .15} ${x},${y + q * .55} ${x + p},${y + q * -.05}`), 4) }) || [r('S', E(-44, 118, 78, 54, -42)), r('E', E(-35, 126, 43, 25, -42))])
  cell(2, 0, 0, () => { r('S', B(Array.from({ length: 20 }, (_, i) => pol(0, 0, 188 + (i % 4 ? 0 : -5), i * 18)))); each(5, i => { r('Y', PET(0, 0, -90 + i * 72, 20, 134, 76, .6)); each(3, j => ink(E(...pol(0, 0, 62 + j * 20, -90 + i * 72), 4), 4)); ink(E(...pol(0, 0, 154, -54 + i * 72), 7, 16, 36 + i * 72), 4) }); ink(E(0, 0, 10), 4) })
  // The moon shell: a low spire on one great round whorl, the half-moon of its mouth at the side.
  cell(0, 1, 0, () => at('moon', -48, -20, 1, 0, () => { const k = Math.log(.3) / 360, R = a => 222 * Math.exp(-k * (a - 20)), sp = (a, f = 1) => pol(0, 0, R(a) * f + R(a - 360) * (1 - f), a), run = (a, b, f = 1) => Array.from({ length: Math.ceil(Math.abs(b - a) / 15) + 1 }, (_, i, l) => sp(a + (b - a) * i / Math.ceil(Math.abs(b - a) / 15), f))
    // One spiral from the tip to the lip: the great last whorl, the whorls before it, the bands that run along them.
    const o = run(-340, 20), S = [...O(o), ['Z']], mouth = B([Object.assign(sp(20), { corner: true }), [200, 128], [160, 176], [90, 182], [26, 148], [0, 88], Object.assign([34, 24], { corner: true }), [110, 44]])
    r('L', S); within(S, () => { const g = (s, up) => { const l = Array.from({ length: 21 }, (_, i) => sp(-250 + i * 14, .58 + s * .13 * Math.min(1, i / 8))); return O(up ? l : l.reverse()) }; r('Y', [...g(1, 1), ...g(-1, 0).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']]); for (const a of [-160, -115, -75, -40, -8]) ink(O([sp(a, .97), sp(a + 3, .87), sp(a + 4, .78)]), 4); for (const a of [-240, -185, -135, -95, -60, -25]) ink(O([sp(a, .36), sp(a + 6, .2), sp(a + 8, .06)]), 4) })
    r('O', [...O(run(-700, -340)), ['Z']]); ink(O(run(-1000, -340)), 6); ink(S)
    r('S', mouth); const c = [112, 108]; r('B', warp(mouth, (x, y) => [c[0] + (x - c[0]) * .66, c[1] + (y - c[1]) * .66])) }))
  const spire = (list, cs, a, n) => list.forEach(([x, y, p, q], i) => { const S = E(x, y, p, q, a); r(cs[i % cs.length], S); within(S, () => { if (p > 70) each(n, k => ink(O([[x + p * (-.75 + k * 1.5 / (n - 1)), y - q], [x + p * (-.82 + k * 1.64 / (n - 1)), y], [x + p * (-.74 + k * 1.5 / (n - 1)), y + q]]), 4)) }); ink(S) })
  cell(1, 1, 12, () => { spire([[4, -194, 32, 30], [2, -146, 62, 40], [-1, -92, 94, 48]], 'OYS', -8, 5); const S = B('-124,-40 -90,-86 0,-100 90,-84 128,-30 124,40 92,104 56,150 46,206! 4,208! -10,160 -60,120 -108,50'); r('O', S)
    within(S, () => { r('Y', B('-160,-30! -60,-10 40,-20 160,-60! 160,-20! 40,20 -60,30 -160,10!')); r('Y', B('-160,60! -60,76 0,70! 0,110! -60,112 -160,96!')); r('S', B('26,-62 90,-70 170,-50 170,70 120,130 66,170 60,240! 12,240! 12,150 -8,100 -10,30 4,-30')) }); ink(S); r('P', B('40,-36 84,-30 98,10 90,56 62,100 34,130! 14,96 12,40 20,0')) })
  // The cowrie from below: the narrow slit between two rolled lips with their teeth, the spotted back just showing round the edge.
  cell(2, 1, 14, () => { const S = B('0,-204 62,-190 118,-136 146,-50 142,50 112,134 62,188 0,202 -62,188 -112,134 -142,50 -146,-50 -118,-136 -62,-190'), I = B('4,-196! 52,-160 92,-108 108,-36 102,50 74,126 34,172 6,194! -34,170 -78,126 -106,50 -110,-36 -92,-108 -48,-160'); r('B', S)
    within(S, () => each(12, i => { const a = i * 30 + 15; if (Math.abs(Math.sin(a * Math.PI / 180)) < .9) ink(E(Math.cos(a * Math.PI / 180) * 127, Math.sin(a * Math.PI / 180) * 178, 7, 11, a), 4) })); ink(S); r('S', I)
    const way = '2,-172 14,-110 6,-40 -6,40 4,110 14,166', M = [-1, 1].map(k => Array.from({ length: 15 }, (_, i) => { const u = i / 14, { p, t: v } = along(way, u), h = 13 * Math.sin(Math.PI * Math.min(1, u * 1.02 + .02)) * k; return [p[0] - v[1] * h, p[1] + v[0] * h] }))
    for (let i = 1; i < 11; i++) for (const k of [-1, 1]) { const { p, t: v } = along(way, i / 11), l = i % 10 === 1 ? 32 : 42; ink(L([[p[0] - v[1] * 14 * k, p[1] + v[0] * 14 * k], [p[0] - v[1] * l * k, p[1] + v[0] * l * k + 3]]), 6) }
    ink(B([...M[0], ...M[1].reverse()]), 5, true); for (const k of [-1, 1]) ink(O([[k * 70, -84], [k * 82, -20], [k * 76, 50]]), 4) })
  cell(0, 2, 0, () => at('half', 14, -30, 1.12, 0, () => { const R = a => 200 * Math.exp(.0026 * (a - 130)), sp = a => pol(0, 0, R(a), a), run = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => sp(a + (b - a) * i / n)), wall = (a, side) => bow(side ? sp(a - 360) : sp(a), side ? sp(a) : sp(a - 360), side ? -.2 : .2)
    const piece = (c, a, b) => { const o = run(a, b), q = run(b - 360, a - 360); r(c, [...O(o), wall(b, 0), ...O(q).slice(1), wall(a, 1), ['Z']]) }
    r('S', E(0, 0, R(-270))); piece('S', 40, 130); each(7, i => piece('OYR'[i % 3], -254 + i * 42, -212 + i * 42)); ink(O(run(-560, -230, 24)), 5); r('E', B('-186,120! -140,60 -70,40 -10,70 -20,120 -70,150 -130,150!')) }))
  cell(1, 2, -10, () => { const S = B('-134,-90 -132,-50 -104,30 -60,120 -12,200 12,200 60,120 104,30 132,-50 134,-90 90,-120 0,-130 -90,-120'), T = B('-136,-84! -124,-112 -70,-134 -30,-150 0,-196! 30,-150 70,-134 124,-112 136,-84! 80,-56 0,-46 -80,-56'); r('S', S)
    within(S, () => { r('R', B('-200,-56! -60,-26 60,-26 200,-56! 200,-6! 60,30 -60,30 -200,-6!')); r('R', B('-140,78! 0,116 140,78! 140,122! 0,156 -140,122!')); const c = x => 42 - 30 * (x / 160) ** 2; r('O', P([...Array.from({ length: 13 }, (_, i) => [-156 + i * 26, c(-156 + i * 26)]), ...Array.from({ length: 13 }, (_, i) => [156 - i * 26, c(156 - i * 26) + (i % 2 ? 16 : 48)])])) }); ink(S)
    within(S, () => r('O', B('160,-80! 150,40 90,150 10,230! 14,120 46,20 72,-50!'))); ink(S); r('O', T); within(T, () => { ink(O('-118,-104 -20,-84 122,-112'), 5); ink(O('-72,-132 0,-116 74,-134'), 5); ink(O('-34,-152 0,-144 32,-154'), 5); each(5, i => ink(L([[-86 + i * 42, -90 + [6, 0, 0, 2, 8][i] * -1], [-78 + i * 38, -68]]), 4)) }); ink(T) })
  // An oyster stands open, a pearl on its lip.
  cell(2, 2, 0, () => { r('U', B('-160,10 -188,-60 -156,-116! -124,-132 -96,-172! -50,-172 -4,-196! 44,-174 92,-174! 118,-134 156,-118! 186,-60 160,10 100,50 0,60 -100,50')); const I = B('-132,0 -148,-54 -118,-104 -64,-138 0,-152 64,-138 118,-104 148,-54 132,0 80,40 0,50 -80,40'); r('P', I)
    within(I, () => { r('S', B('-104,10 -108,-44 -60,-92 0,-104 60,-92 108,-44 104,10 60,50 0,60 -60,50')) ; for (const a of [-150, -126, -102, -78, -54, -30]) ink(L([pol(0, 40, 160, a), pol(0, 40, 184, a)]), 4) }); ink(I)
    const S = B('-190,30! -130,-2 0,-14 130,-2 190,30! 184,84 150,112! 130,146 84,150! 46,182 0,172! -48,182 -86,150! -132,146 -152,112! -186,84'); r('U', S); within(S, () => { r('L', B('-220,60! -120,98 0,108 120,98 220,60! 220,100! 120,140 0,148 -120,140 -220,100!')); for (const [x, u] of [[-120, -132], [-62, -70], [0, 0], [62, 70], [120, 132]]) ink(L([[x, 74], [u, 170]]), 4) }); ink(S)
    r('S', B('-164,32 -90,10 0,2 90,10 164,32 90,56 0,64 -90,56')); r('Y', E(0, 0, 48)); ink(O('-28,-8 -20,-24 -4,-30'), 5) })
}),
scene('diver', 'Reef Diver', () => {
  bg('K', 4); pen(4, () => { r('M', P('330,-10 520,-10 240,1510 -140,1510')); r('M', P('820,-10 1010,-10 960,1510 640,1510')); r('M', P('1240,-10 1400,-10 1640,1510 1330,1510')); land('U', '-10,1060 160,980 320,1010 520,1130 760,1180 980,1140 1160,1040 1340,1000 1510,1060') })
  // A fin: the foot sits in a smooth pocket, the blade spreads from it.
  const flipper = (x, y, a, k = 1) => at('flipper', x, y, k, a, () => { r('Y', B('60,-46! 160,-62 270,-90 340,-86! 364,-32 362,32 336,90! 260,86 160,62 60,46! 68,0')); ink(O('110,-30 200,-38 310,-54'), 4); ink(O('114,0 210,0 328,2'), 4); ink(O('110,30 200,36 310,56'), 4); r('R', B('-44,-38! 0,-46 40,-50 66,-46! 82,-20 82,20 66,46! 40,50 0,46 -44,38! -36,0')) })
  r('Y', P('186,656 -20,560 -20,930 186,768'), 5)
  at('diver', 24, 30, .95, 0, () => bold(() => {
    r('E', LIMB('850,640 960,628 1056,590 1120,526 1172,428', [78, 72, 54, 44, 29], 30)); ink(O('1010,560 1036,584 1040,618'), 4); flipper(1168, 434, -62, .82)
    r('E', LIMB('566,610 520,652 460,686 400,706 310,714', [60, 56, 46, 38, 29], 40)); ink(O('452,656 470,680 470,706'), 4); ink(O('372,684 362,714 366,746'), 5)
    at('lamp', 262, 712, 1.1, 184, () => { r('R', RR(-96, -28, 112, 56, 14)); r('B', B('8,-32! 34,-36 60,-66! 84,-70! 84,70! 60,66! 34,36 8,32!')); r('Y', E(86, 0, 27, 70)); ink(O('80,-36 72,0 80,36'), 4); ink(L('-60,-28 -60,28'), 5) })
    r('B', B('292,668 326,662 350,684 352,724 336,760 300,772 268,764 254,744! 262,730! 250,716 262,702! 250,688 264,672!')); ink(L('262,702 306,700'), 5); ink(L('262,730 306,730'), 5); ink(O('300,672 320,654 344,664 340,690 312,696'), 5)
    at('tank', 0, 0, 1, 0, () => { r('R', LIMB('590,424 700,440 836,470', [60, 62, 58], 20)); const K = LIMB('590,424 700,440 836,470', [60, 62, 58], 20); within(K, () => { r('Y', B('650,360! 690,360! 676,520! 636,520!')); r('Y', B('782,380! 820,380! 800,560! 762,560!')) }); ink(K); })
    r('E', LIMB('850,660 960,706 1064,742 1140,728 1224,691', [80, 76, 58, 46, 29], 30)); flipper(1212, 696, -24, .84); ink(O('1036,694 1060,716 1096,712'), 4); ink(O('1050,790 1072,776 1078,758'), 4); ink(O('940,650 990,676 1010,700'), 4)
    r('E', B('540,510 600,480 700,490 820,540 920,590 950,650 920,716 820,730 700,720 590,700 520,650 506,570'))
    r('O', B('650,482! 740,500 820,540! 800,620 770,722! 680,718! 640,600!')); r('Y', B('704,486! 742,494! 730,600 742,722! 700,720! 688,600'))
    r('B', B('800,530! 838,548! 820,640 790,728! 752,722! 782,630!'))
    r('E', LIMB('652,640 668,716 650,790 600,838 520,866 420,880', [62, 56, 48, 44, 38, 31], 40)); ink(O('598,748 618,764 620,790'), 4); ink(O('642,808 662,790 668,764'), 4); ink(O('474,836 488,866 484,902'), 5)
    at('hand', 424, 880, 1.18, -10, () => { r('B', B('0,-34! -40,-42 -62,-66 -76,-96! -96,-94 -98,-74 -86,-44! -130,-54 -168,-50! -180,-36 -170,-24 -134,-22! -178,-20 -196,-12! -200,4 -186,10 -136,6! -172,14 -184,24! -182,38 -164,40 -122,28! -140,40 -144,52! -132,62 -110,54 -70,42 -30,36 4,32!')); ink(O('-86,-44 -70,-30 -58,-26'), 4); ink(L('-134,-22 -100,-18'), 4); ink(L('-136,6 -100,6'), 4); ink(L('-122,28 -92,24'), 4) })
    r('E', B('470,560! 530,500 600,496 626,560 604,630 540,660 480,626!')); at('head', 58.8, 53.8, .86, 0, () => {
    r('E', B('316,452 326,376 380,322 456,304 532,324 584,384 596,462 580,540 548,596 480,632 410,640 356,620 330,570 322,510')); ink(O('470,304 500,360 512,400'), 4)
    r('S', B('322,450! 340,420 420,410 500,430! 524,480 516,552 480,600 420,622 366,608 336,566 322,520!'))
    ink(O('530,440 560,430 586,440'), 6); ink(O('524,490 556,488 588,480'), 6)
    r('R', B('286,412! 340,384 430,378 512,402! 534,440 524,500 500,524! 450,530 420,512 400,484 380,512 344,524 300,514! 280,470'))
    r('M', B('310,430! 350,410 430,406 498,424! 510,450 500,492! 450,502 426,480 402,456 378,482 346,498 314,488! 302,456'))
    pupil(352, 452, 17); pupil(456, 454, 17); ink(O('330,428 352,420 372,428'), 4); ink(O('434,430 458,422 480,432'), 4)
    }); r('B', LIMB('436,538 490,556 560,566 630,552 690,516 710,450 688,378', [15, 16, 16, 16, 16, 16, 16], 44)); r('E', RR(646, 344, 74, 40, 12)); r('R', RR(660, 312, 46, 32, 10)); at('mouth', 58.8, 53.8, .86, 0, () => { r('Y', B('340,540! 380,526 430,530 456,552! 458,586 430,606 380,606 344,590!')); ink(E(398, 567, 20), 5) })
  }, 5))
  // The breath leaves the mouthpiece and rises.
  for (const [x, y, q] of [[308, 576, 15], [262, 526, 22], [226, 466, 24], [252, 396, 22], [204, 334, 30], [262, 268, 24], [198, 196, 32], [262, 124, 25], [214, 52, 30]]) bubble(x, y, q)
  at('reef', 0, 0, 1, 0, () => {
    pen(5, () => { r('G', RIB('1420,1530 1470,1330 1400,1130 1450,900', [38, 46, 38, 8], 7, .18)); r('G', RIB('70,1530 40,1340 100,1160 50,960', [36, 44, 36, 8], 7, .18)) })
    land('S', '-10,1420 400,1390 900,1430 1510,1390')
    seafan(150, 1530, 1.15, 'P', -4); seafan(1390, 1530, .95, 'P', 8)
    bold(() => { table(1130, 1540, [[-90, -120, 150], [70, -220, 150]], 'O', 'B') }, 2)
    barrel(420, 1530, 190, 190, 'R', 'O'); barrel(590, 1540, 130, 120, 'O', 'R', 4); at('grass', 790, 1530, 1, 0, () => each(5, i => r(i % 2 ? 'M' : 'G', PET(-52 + i * 26, 0, -118 + i * 14, 0, i % 2 ? 150 : 210, 54, .4)))) })
  reef('tang', 800, 1000, 1, 6, 'U', 'Y', 'L'); reef('butterfly', 480, 1110, 1.25, -4, 'Y', 'O', 'R'); reef('idol', 1176, 1066, 1.12, -4, 'Y', 'S', 'B'); reef('damsel', 872, 1166, .74, 6, 'O', 'Y', 'S'); reef('damsel', 748, 1250, .62, 0, 'O', 'Y', 'S'); reef('sardine', 870, 160, 1.0, -8, 'O', 'O'); reef('sardine', 984, 272, .72, -4, 'O', 'O'); reef('sardine', 760, 235, .66, -10, 'O', 'O'); reef('sardine', 1170, 90, .58, -6, 'O', 'O')
}),
scene('kelpforest', 'Kelp Forest', () => {
  bg('K', 4); pen(4, () => { r('M', P('420,-10 640,-10 420,1510 0,1510')); r('M', P('800,-10 960,-10 1060,1510 700,1510')); r('M', P('1120,-10 1240,-10 1560,1510 1290,1510')) })
  const kelp = (name, t, n, l, w, c, c2, v = 4, start = .06, turn = 44) => at(name, 0, 0, 1, 0, () => { const p = EVEN(t, 40); each(n, i => { const s = i % 2 ? 1 : -1, u = start + (.97 - start) * i / n, { p: q, t: d } = along(p, u), a = Math.atan2(d[1], d[0]) * 180 / Math.PI + s * turn, b = pol(...q, 4, a), k = l * (1 - .3 * u) * [1, .86, .94, 1.06][i % 4], e = pol(...b, k * .34, a + s * 4), g = pol(...b, k * .68, a - s * 6), h = pol(...b, k, a - s * 26); ribbon(i % 3 ? c : c2, [b, e, g, h], [w * .34, w, w * .9, 4], 5, .15, v) }); r(c2, LIMB(p, [15, 15, 14, 13], 30)) })
  pen(4, () => { kelp('back', '560,1530 590,1200 540,850 600,500 560,-30', 9, 190, 32, 'M', 'G', 0); kelp('back', '1010,1530 980,1220 1040,860 990,480 1030,-30', 9, 190, 32, 'M', 'G', 0, .1) })
  land('S', '-10,1420 300,1390 760,1430 1200,1390 1510,1420')
  kelp('left', '190,1530 110,1240 170,900 90,520 150,180 110,-40', 13, 262, 38, 'G', 'M')
  kelp('right', '1420,1530 1490,1230 1420,900 1500,560 1420,240 1480,-40', 13, 262, 38, 'G', 'M')
  at('seal', 806, 660, 1.06, -13, () => bold(() => {
    const f = (x, y) => [x, y + 84 * Math.cos((x - 30) / 200)], S = t => warp(B(t), f), I = (t, w = 4) => ink(warp(O(t), f), w)
    r('E', S('-190,60! -250,130 -270,220 -240,270! -190,240 -130,170 -110,90!'))
    const body = S('-474,30 -494,2 -486,-30 -452,-50 -416,-62 -392,-100 -340,-130 -274,-132 -200,-116 -100,-130 40,-132 180,-104 270,-68 330,-58! 360,-96 440,-140 530,-160! 536,-110 500,-60 450,-22! 500,0 550,46 566,104! 500,104 420,76 340,42! 260,74 140,108 0,124 -120,116 -230,106 -330,108 -400,92 -444,62'); r('E', body)
    within(body, () => r('S', S('-480,30! -440,32 -404,44 -366,32 -300,24 -250,40 -120,72 40,84 180,58 300,46! 300,220! -480,220!'))); ink(body)
    ink(S('-478,-22 -472,-40 -450,-48 -428,-42 -434,-24 -456,-12'), 6); ink(O([f(-462, -30), f(-453, -34), f(-445, -28)]), 5); I('-462,-10 -460,8 -446,24 -420,26 -396,12', 6); pupil(...f(-352, -58), 23); I('-388,-70 -358,-94 -322,-76', 5); I('-386,-46 -360,-30 -330,-42'); I('-272,-42 -260,-28 -272,-16', 5)
    for (const t of ['-424,-22 -370,-26 -316,-14', '-420,-10 -364,-6 -312,14', '-420,2 -366,14 -322,42']) I(t); for (const [x, y] of [[-434, -24], [-432, -10], [-436, 4]]) dot(...f(x, y), 4.5); I('-436,46 -390,62 -330,72')
    I('340,-50 420,-84 500,-134'); I('360,-30 420,-44 470,-66'); I('352,16 430,44 520,84'); I('370,0 430,10 490,34')
    r('E', S('-150,56 -100,56 -60,90 -40,160 -10,250 -20,280! -50,290 -80,280 -140,220 -176,140 -180,90')); I('-52,270 -80,230 -100,190'); I('-24,268 -46,222 -66,180'); I('-78,274 -104,236 -124,200')
    each(4, i => r('L', warp(E([-60, 60, 170, -190][i], [-70, -40, -56, -60][i], [32, 36, 28, 24][i], [22, 25, 20, 18][i], 6), f))); each(11, i => ink(warp(E([-130, -110, 0, 10, 110, 130, 230, 250, -230, 290, -10][i], [-90, -30, -96, -10, -90, 0, -20, -50, -40, -20, 30][i], [12, 10, 13, 11, 12, 13, 11, 9, 9, 8, 9][i], 9, 8), f), 4))
  }, 5))
  at('floor', 0, 0, 1, 0, () => { r('B', B('470,1540! 490,1460 580,1410 690,1420 760,1470 780,1540!')); r('E', B('740,1540! 760,1470 850,1430 960,1450 1010,1500 1020,1540!')); ink(O('550,1450 610,1436 670,1450'), 4); ink(O('820,1470 880,1456 930,1474'), 4); at('star', 1130, 1460, .9, 12, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4)) }) })
reef('damsel', 660, 1240, 1.15, 6, 'O', 'O', 'Y'); reef('damsel', 880, 1310, .84, 0, 'O', 'O', 'Y'); reef('damsel', 910, 1210, .7, 4, 'O', 'O', 'Y'); reef('sardine', 640, 170, [-.95, .95], 4, 'Y', 'Y'); reef('sardine', 800, 230, [-.72, .72], 0, 'Y', 'Y'); reef('sardine', 690, 310, [-.8, .8], 2, 'Y', 'Y'); bubble(300, 560, 26); bubble(345, 480, 20); bubble(300, 400, 22)
}),
scene('anglerfish', 'Lantern of the Deep', () => {
  bg('U', 4); pen(4, () => { r('L', E(330, 330, 420)); r('P', E(330, 330, 300)); r('O', E(330, 330, 190)) })
  pen(5, () => land('L', '-10,1220 200,1160 420,1240 700,1290 1000,1270 1260,1180 1510,1230'))
  land('E', '-10,1360 300,1320 700,1390 1100,1340 1510,1380')
  at('angler', 826, 800, 1.2, 0, () => bold(() => {
    fin('L', '330,-60 350,10 330,80', '430,-210 500,-160 520,-60 530,40 510,140 430,220', 6, { q: .26, side: .06 })
    fin('L', '20,-250 110,-236 210,-180', '30,-330 90,-390 190,-370 270,-300 280,-190', 5, { q: .26 }); fin('L', '120,240 180,210 240,170', '140,310 210,340 290,300 310,210', 4, { q: .24 })
    r('B', LIMB('-90,-240 -120,-370 -220,-470 -330,-490 -404,-440', [24, 20, 17, 15, 13], 30))
    const jaw = EVEN('-392,-96 -310,-104 -214,-88 -140,-34 -122,38 -164,104 -258,140 -360,130 -440,92', 40), body = B('-392,-96! -340,-176 -220,-256 -60,-286 100,-260 240,-180 330,-84! 352,0 330,96! 240,190 90,264 -80,288 -260,262 -390,190 -440,92! -400,50 -376,0 -376,-50'); r('B', body)
    within(body, () => { r('S', B('-460,130! -320,220 -150,226 20,190 140,150 230,170 300,200! 300,400! -460,400!')) }); ink(body)
    const M = B([Object.assign([...jaw[0]], { corner: true }), ...jaw.slice(1, 40), Object.assign([...jaw[40]], { corner: true }), [-404, 50], [-380, 0], [-380, -50]]); r('R', M); within(M, () => r('P', B('-460,140! -330,74 -220,66 -160,100! -200,220! -460,220!')))
    const tooth = (u, l, w, lean = 0) => { const { p, t } = along(jaw, u), a = Math.atan2(t[1], t[0]) * 180 / Math.PI + 90 + lean, q = pol(...p, 8, a); r('S', B([Object.assign(pol(...q, w, a + 90), { corner: true }), pol(...pol(...q, l * .5, a), w * .74, a + 80), Object.assign(pol(...q, l, a - 5), { corner: true }), pol(...pol(...q, l * .5, a), w * .56, a - 90), Object.assign(pol(...q, w, a - 90), { corner: true })])) }
    each(5, i => tooth(.05 + i * .078, [96, 124, 106, 92, 70][i], [20, 22, 22, 21, 19][i], -i * 3)); each(5, i => tooth(.95 - i * .072, [104, 92, 112, 84, 66][i], [19, 21, 22, 20, 18][i], i * 3))
    r('O', LIMB(jaw, [17, 21, 23, 24, 24, 24, 23, 21, 17], 44))
    r('S', E(-120, -176, 66)); pupil(-138, -172, 32); ink(O('-190,-190 -140,-232 -70,-226 -44,-190'), 6); ink(O('-60,-124 -30,-150 -22,-190'), 4)
    fin('L', '50,-10 76,30 60,80', '110,-90 190,-90 240,-30 250,40 210,110 120,140', 6, { q: .24, side: .1 })
    ink(O('-30,-60 10,0 -4,80 -40,140'), 5); ink(O('0,-90 44,-60 60,-40'), 4); ink(O('-200,190 -120,196 -50,176'), 4); ink(O('-240,226 -140,240 -50,222'), 4); each(8, i => ink(E([40, 110, 170, 230, 90, 270, 200, 20][i], [-190, -150, -190, -110, -100, -40, 130, 150][i], [14, 18, 11, 15, 10, 12, 13, 11][i]), 4)); ink(O('-280,-190 -240,-206 -200,-204'), 4)
  }, 5))
  bold(() => r('Y', B('330,250 384,274 400,332 370,384 318,392 270,362 262,306 286,264')), 4); ink(O('296,320 306,290 330,280'), 5)
  each(10, i => { const a = i * 36 + 8; ink(L([pol(330, 330, 100, a), pol(330, 330, i % 2 ? 130 : 150, a)]), 6) })
  swim(160, 660, 1.1, -24, 'Y', 'O', 0, 'R')
  at('floor', 0, 0, 1, 0, () => {
    for (const [t, c, q] of [['90,1500 70,1380 110,1270', 'R', 1], ['200,1500 220,1330 180,1180', 'P', 1.15], ['310,1500 300,1400 340,1320', 'R', .95]]) { const [x, y] = t.split(' ')[2].split(',').map(Number); each(5, i => r(c, PET(x, y + 14, -90 + (i - 2) * 30, 0, 96 * q, 40 * q, .6))); r('S', LIMB(t, [26, 25, 27], 14)); ink(O([[x - 26, y + 12], [x, y + 20], [x + 26, y + 12]]), 4) }
    r('B', B('-20,1540! -20,1450! 90,1420 240,1440 390,1470 440,1540!')); ink(O('90,1470 160,1456 230,1474'), 4)
    at('brittle', 680, 1410, 1, 8, () => { each(5, i => { const a = i * 72 - 96, s = i % 2 ? 1 : -1; ink(LIMB([pol(0, 0, 20, a), pol(0, 0, 80, a + 10 * s), pol(0, 0, 130, a - 8 * s), pol(0, 0, 176, a + 14 * s)].map(([x, y]) => [x, y * .5]), [11, 9, 7, 2], 20), 5) }); r('O', E(0, 0, 44, 30)); ink(O('-18,0 0,8 18,0'), 4) })
    at('cucumber', 940, 1440, 1, -6, () => { const S = B('-110,6 -90,-40 0,-54 90,-42 116,4 80,36 0,42 -84,36'); r('L', S); for (const [x, y] of [[-70, -34], [-24, -46], [26, -46], [72, -34]]) ink(L([[x - 8, y], [x, y - 24], [x + 8, y]]), 5); for (const [x, y] of [[-60, -4], [-10, -14], [40, -10], [80, -2], [-30, 18], [20, 18]]) ink(E(x, y, 7), 4) })
    for (const [x, l, a] of [[1190, 330, -4], [1310, 260, 6]]) at('pen', x, 1500, 1, a, () => { r('P', PET(0, -30, -90, 0, l, l * .4, .5)); ink(L([[0, 0], [0, -l + 10]]), 5); each(6, i => { for (const s of [-1, 1]) ink([['M', 0, -56 - i * l * .12], bow([0, -56 - i * l * .12], [s * l * .15 * Math.sin((i + 1.6) / 7.6 * Math.PI), -92 - i * l * .125], .1 * s)], 4) }) })
    r('B', B('1080,1540! 1100,1470 1190,1430 1320,1440 1440,1470 1520,1460! 1520,1540!')); ink(O('1180,1480 1240,1464 1300,1480'), 4); ink(O('1370,1490 1410,1480 1450,1492'), 4) })
  reef('sardine', 1150, 130, .95, -8, 'Y', 'Y'); reef('sardine', 1330, 230, .9, -4, 'Y', 'Y'); reef('sardine', 1040, 240, .8, -6, 'Y', 'Y')
  for (const [x, y, q] of [[720, 90, 9], [830, 160, 6], [1440, 90, 8], [1230, 330, 7], [90, 880, 9], [170, 960, 6], [60, 1040, 7], [1430, 420, 9], [260, 1060, 8], [640, 180, 6], [900, 60, 7]]) { ink(E(x, y, q), 4); if (q > 7) ink(L([[x + q + 6, y - 8], [x + q + 22, y - 18]]), 4) }
}),
scene('fishschool', 'Swirling School', () => {
  bg('U', 4); pen(4, () => { r('K', P('150,-10 330,-10 60,1510 -300,1510')); r('K', P('560,-10 700,-10 560,1510 300,1510')); r('K', P('900,-10 1040,-10 1200,1510 920,1510')); r('K', P('1260,-10 1400,-10 1800,1510 1500,1510')); land('S', '-10,1400 240,1370 520,1420 900,1450 1200,1420 1510,1390') })
  dome(330, 1540, 210, 110, 'P'); seafan(150, 1540, .8, 'R', -4)
  // One spiral, wound inwards: every fish is a fixed part of its radius long, so that they grow from the middle to the front, and
  // the larger one behind lies over the tail of the one before it. Backs are up; where the way turns they are seen from above.
  const cx = 800, cy = 648, g = 2.15, at0 = a => { const q = 690 * g ** (-(a - 60) / 360); return [...pol(0, 0, q, a).map((v, i) => v * [1.06, .95][i] + [cx, cy][i]), q] }
  const spine = (a, k, z) => { const q = at0(a)[2]; return Array.from({ length: 9 }, (_, i) => { const b = a - i / 8 * k * 180 / Math.PI, [x, y] = at0(b), n = z * q; return [x + Math.cos(b * Math.PI / 180) * n, y + Math.sin(b * Math.PI / 180) * n] }) }
  const both = t => { const h = t.split(' '), u = h.slice(1, -1).reverse().map(q => { const [a, b] = q.replace('!', '').split(','); return `${a},${-b}${q.endsWith('!') ? '!' : ''}` }); return [...h, ...u].join(' ') }, flipY = t => t.replace(/,(-?)/g, (_, m) => m ? ',' : ',-')
  const fishOA = (a, k, z, edge) => { const t = spine(a, k, z), L = k * at0(a)[2], d = [t[0][0] - t[8][0], t[0][1] - t[8][1]], up = L > 115 && Math.abs(d[0]) / Math.hypot(...d) < .42, f = spineOA(t, 104, d[0] > 0 ? -1 : 1, .94), w = Math.max(6, Math.min(18, L / 22)), full = L > 270, half = L > 130, e = Math.max(5.5, L / 38)
    at('fish', 0, 0, 1, 0, () => {
      if (up) { const body = f.sh(both('0,0 3,8 13,15 28,19 46,17 66,11 86,4')), fins = [...['24,14! 34,33 50,42 61,37 46,13!'].flatMap(q => [q, flipY(q)]), '80,-4! 92,-9 107,-13! 100,-2 107,12! 94,8 80,4!'].map(q => f.sh(q)); halo([body, ...fins], w * .75); fins.forEach(q => r('O', q, 5)); r('Y', body, 5)
        if (L > 165) { within(body, () => { r('S', f.sh('-10,-40! 18,-40! 25,-12 25,12 18,40! -10,40!'), 5); for (const v of [-1, 1]) f.ink(`32,${9 * v} 46,${9 * v} 60,${6.5 * v} 72,${4 * v}`, 5) }); ink(body, 5); full && f.ink('38,0 50,1 62,0', 5) } else f.ink('22,-13 28,0 22,13')
        for (const v of [-1, 1]) { dot(...f(11, 9.5 * v), e); if (full) { f.ink(`32,${18 * v} 40,${26 * v} 46,${31 * v}`); f.ink(`41,${18 * v} 49,${26 * v} 54,${32 * v}`) } }; return }
      const body = f.sh('0,3 5,-6 15,-15 30,-21 46,-21 62,-15 76,-7 84,-5! 84,6! 76,8 62,15 46,20 30,20 15,15 4,9'), tail = f.sh('82,-5! 90,-13 105,-26! 100,-11 97,0 100,11 105,26! 90,13 82,5!')
      if (!half) { const top = f.sh('26,-18! 36,-31 54,-29 68,-10!'); halo([body, tail, top], w); r('O', top, 5); r('O', tail, 5); r('Y', body, 5); f.ink('24,-16 29,0 24,15'); dot(...f(12, -3), e); return }
      const fins = ['24,-17! 30,-30 40,-34 50,-31 58,-31 67,-27 74,-16 75,-6!', '54,15! 58,31 70,28 76,17 77,7!', '25,17! 31,31 44,37! 49,27 46,18!'].map(q => f.sh(q)); const F = edge ? fins : [...fins, tail]; halo([body, ...F], w); F.forEach(q => r('O', q, 5)); r('Y', body, 5)
      within(body, () => { if (full) r('K', f.sh('24,-12! 44,-15 66,-10 86,-4! 86,2! 66,-1 44,-5 24,-3!'), 5); f.ink('24,-12 44,-15 66,-10 86,-4', 5); if (full) f.ink('24,-3 44,-5 66,-1 86,2', 5); r('S', f.sh('-10,-40! 20,-40! 26,-12 26,8 18,40! -10,40!'), 5) }); ink(body, 5)
      if (full) { const pec = f.sh('30,1! 40,-3 53,1 58,8 50,14 37,12!'); r('O', pec, 5); ink(pec, 5); f.ink('38,4 44,4 50,7'); for (const q of ['33,-22 36,-29', '43,-22 47,-29', '54,-19 59,-27', '59,18 63,24', '88,-6 98,-17', '88,6 98,17']) f.ink(q); ink(E(...f(12, -4), e * 1.5), 5); f.ink('17,-10 20,-2 18,8') } else f.ink('32,7 40,4 48,8')
      pupil(...f(12, -4), e); f.ink('0,5 6,7 9,5', 5) }) }
  const list = []; for (let a = 33, i = 0; at0(a)[2] > 126; i++) { list.push([a, .62 * [1, .95, 1.04][i % 3], (i % 2 ? .1 : -.08) + [.01, 0, -.02, .015, 0][i % 5], !i]); a += 25.5 } list.reverse().forEach(q => fishOA(...q))
  bubble(1400, 200, 28); bubble(1446, 110, 21); bubble(1340, 110, 21); bubble(60, 120, 26); bubble(190, 70, 21); bubble(770, 720, 26); bubble(812, 650, 21); bubble(764, 600, 21)
}),
scene('walrus', 'Old Walrus', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1260, 230, 120)); r('S', B('60,200! 150,190 200,120 310,110 370,170 470,164 540,220! 300,232')); r('S', B('930,120! 1000,112 1030,70 1110,64 1160,110! 1050,126')); land('U', '-10,760 1510,750')
    r('M', P('-20,690 -20,500 70,420 150,500 240,470 330,640 350,700')); r('L', P('70,420 150,500 130,590 180,700 40,700 90,560')); r('M', P('1090,690 1130,560 1220,450 1330,430 1430,500 1520,460 1520,690 1420,690 1390,610 1320,580 1260,620 1250,690')); ink(L('1220,450 1240,520 1200,600'), 4); ink(L('1430,500 1420,560 1460,640'), 4)
    for (const [x, y, w] of [[60, 800, 50], [220, 780, 60], [180, 860, 60], [1290, 790, 60], [1440, 830, 50], [1380, 890, 60]]) ink(O([[x - w, y], [x, y - 14], [x + w, y]]), 4) })
  bold(() => { r('L', P('-20,1290 100,1340 140,1460 330,1430 420,1510 700,1480 900,1530 1130,1460 1300,1490 1400,1370 1520,1310 1520,1540 -20,1540')); r('M', P('-20,1060 90,1010 260,1040 420,1020 750,1050 1080,1010 1250,1040 1400,1000 1520,1040 1520,1310 1400,1370 1160,1350 900,1410 700,1360 430,1400 330,1340 100,1340 -20,1290')) }, 2)
  for (const t of ['430,1400 420,1510', '700,1360 700,1480', '900,1410 900,1530', '1160,1350 1130,1460', '240,1410 250,1360', '1300,1420 1280,1370']) ink(L(t), 5)
  at('walrus', 750, 748, 1.07, 0, () => bold(() => {
    // One mass from the brow to the ice: the neck lies in folds that run from behind the cheeks into the shoulders.
    r('B', B('-470,480! -530,380 -520,240 -450,110 -360,20 -290,-50 -262,-120 -250,-220 -206,-320 -120,-384 0,-404 120,-384 206,-320 250,-220 262,-120 290,-50 360,20 450,110 520,240 530,380 470,480! 300,516 0,526 -300,516'))
    const both = (t, w = 5) => { ink(O(t), w); ink(warp(O(t), (x, y) => [-x, y]), w) }
    both('-262,-120 -270,-60 -300,10 -290,90 -220,160 -140,200', 6); both('-330,-10 -366,70 -350,160 -280,230 -190,270', 6); both('-430,90 -450,170 -420,250 -340,320', 6)
    for (const t of ['-320,60 -324,90 -312,118', '-400,140 -404,170 -392,196', '-470,220 -472,260 -456,290', '-330,190 -316,214 -294,232']) both(t, 4)
    ink(O('-150,320 0,362 150,320'), 5); ink(O('-170,390 0,432 170,390'), 5); ink(O('-120,462 0,490 120,462'), 5)
    // Flippers: broad flat wedges turned outward, ribbed, their hind edge in soft waves.
    pair('O', B('-190,340! -270,310 -360,340 -450,400 -540,460 -640,500! -664,530 -640,560 -590,574! -560,604 -510,606! -470,628 -420,620! -370,632 -320,614! -240,600 -180,540 -156,450 -164,380'))
    for (const t of ['-626,528 -520,508 -420,460 -340,400', '-590,574 -490,544 -400,496 -320,430', '-510,606 -430,574 -350,520 -290,456', '-420,620 -360,590 -300,540 -256,480', '-320,614 -280,580 -240,530 -220,490']) both(t, 4); for (const [x, y] of [[-600, 536], [-546, 566], [-466, 588], [-380, 596]]) both(`${x},${y} ${x - 12},${y + 8}`, 7)
    ink(O('-100,-346 -40,-330 0,-338 40,-330 100,-346'), 5); ink(O('-80,-306 -30,-292 0,-298 30,-292 80,-306'), 5); ink(O('-50,-266 0,-256 50,-266'), 4)
    r('R', B('-70,60! 0,30 70,60! 56,112 0,130 -56,112'))
    pair('S', B('-122,40! -142,150 -126,280 -80,390! -58,270 -50,150 -44,40!')); both('-108,130 -112,200 -98,290', 4); both('-84,110 -84,160 -80,200', 4)
    pair('O', B('0,-126! -60,-166 -156,-150 -218,-76 -220,20 -170,88 -90,100 -24,64 0,16!'))
    r('E', B('-66,-150 -32,-178 32,-178 66,-150 52,-110 0,-90 -52,-110')); pairInk(E(-28, -138, 11, 8), 2, true); ink(L('0,-90 0,16'), 6)
    for (const s of [-1, 1]) { pupil(s * 122, -216, 26); ink(O([[s * 170, -212], [s * 150, -246], [s * 114, -258], [s * 78, -238]]), 6); ink(O([[s * 84, -188], [s * 118, -174], [s * 156, -186]]), 5); ink(O([[s * 72, -284], [s * 118, -302], [s * 164, -282]]), 6)
      // Stiff bristles, rooted in the pads and hanging over them.
      for (const [x, y, u, v] of [[190, -40, 206, 60], [168, -10, 180, 110], [144, 10, 148, 124], [118, 20, 116, 134], [92, 22, 84, 130], [66, 20, 54, 112], [42, 8, 28, 90]]) ink(O([[s * x, y], [s * (x + (u - x) * .3 + 6), (y + v) / 2], [s * u, v]]), 5); for (const [x, y] of [[60, -100], [100, -114], [140, -104], [46, -60], [86, -70], [128, -64], [70, -26], [110, -28]]) dot(s * x, y, 5) }
  }, 5))
  for (const t of ['40,1120 110,1130 150,1170', '1350,1100 1410,1120 1470,1110', '60,1240 120,1230 150,1260', '1400,1240 1450,1220 1480,1250']) ink(L(t), 4)
  for (const [x, y] of [[80, 1080], [1460, 1160], [60, 1190], [1440, 1070]]) ink(O([[x - 26, y], [x, y - 12], [x + 26, y]]), 4); for (const [x, y] of [[550, 1430], [800, 1440], [1020, 1450], [320, 1480], [1430, 1430], [60, 1430]]) ink(L([[x - 30, y + 10], [x, y - 16], [x + 34, y + 6]]), 4)
  ink(O('660,150 692,130 714,152 738,128 772,144'), 6); ink(O('600,250 622,236 638,252 656,234 680,246'), 5)
}),
]
