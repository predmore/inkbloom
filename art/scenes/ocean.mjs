import { ARC, B, E, F, L, O, P, PET, Q, RR, SEC, STAR, T, along, at, bg, bold, dot, each, ink, land, leaf, pair, pairInk, pen, pol, r, rnd, scene, short, ticks, wall, within } from '../kit.mjs'
// ---- helpers for things that live in the sea
const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
// A curve from a to b, bowed sideways by k times its length.
const bow = (a, b, k) => { const d = [b[0] - a[0], b[1] - a[1]], n = [d[1] * k, -d[0] * k], c = t => { const p = mid(a, b, t); return [p[0] + n[0], p[1] + n[1]] }; return ['C', ...c(.33), ...c(.67), ...b] }
// A rayed fin between its root and its edge (both read the same way): n rays, the skin cut in by q between them. `cs` colors
// the webs in turn, one letter makes it one area with the rays as lines; bend bows the rays, side the outer edges.
const fin = (cs, root, edge, n, { gap = 11, q = .1, bend = 0, side = bend, w = 4, reach = .84, from = .1, line, hem, wide = .8 } = {}) => {
  const a = i => along(root, i / n).p, e = i => along(edge, i / n).p, rim = i => { const u = e(i), v = e(i + 1), m = mid(u, v), b = mid(a(i), a(i + 1)), c = mid(m, b, q * 1.4); return ['C', ...mid(u, c, .66), ...mid(v, c, .66), ...v] }
  if (cs.length > 1) each(n, i => r(cs[i % cs.length], [['M', ...a(i)], bow(a(i), e(i), i ? bend : side), rim(i), bow(e(i + 1), a(i + 1), -(i + 1 < n ? bend : side)), ['Z']], line))
  else {
    if (hem) { fin(hem, root, edge, n, { q, bend, side, w: 0, line }); edge = Array.from({ length: n + 1 }, (_, i) => mid(a(i), along(edge, i / n).p, wide)); reach = .9 }
    const back = []; for (let i = n - 1; i >= 0; i--) back.push(['L', ...a(i)])
    const S = [['M', ...a(0)], bow(a(0), e(0), side), ...Array.from({ length: n }, (_, i) => rim(i)), bow(e(n), a(n), -side), ...back, ['Z']]; r(cs, S, line)
    if (w) short(S, () => { for (let i = 1; i < n; i++) { const u = mid(a(i), e(i), from), v = mid(a(i), e(i), reach); ink([['M', ...u], bow(u, v, bend)], w) } }, gap)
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
// Sponge tubes: [x, y of the foot, x, y of the mouth, half width]
const tubes = (c, c2, list) => list.forEach(([x, y, u, v, w], i) => { const a = Math.atan2(v - y, u - x) * 180 / Math.PI, n = pol(0, 0, 1, a + 90), m = mid([x, y], [u, v]), k = w * (i % 2 ? .12 : -.1); r(c, B([Object.assign([x - n[0] * w * .8, y - n[1] * w * .8], { corner: true }), [m[0] - n[0] * w * .86 + k, m[1] - n[1] * w * .86], Object.assign([u - n[0] * w, v - n[1] * w], { corner: true }), Object.assign([u + n[0] * w, v + n[1] * w], { corner: true }), [m[0] + n[0] * w * .86 + k, m[1] + n[1] * w * .86], Object.assign([x + n[0] * w * .8, y + n[1] * w * .8], { corner: true })])); r(c2, E(u, v, w, w * .42, a + 90)) })
// The whole page, seen from inside at(x, y, k, lean): to end lines before the edge of the page.
const PAGE = (x, y, k, lean) => { const a = -lean * Math.PI / 180; return P([[0, 0], [1500, 0], [1500, 1500], [0, 1500]].map(([u, v]) => [((u - x) * Math.cos(a) - (v - y) * Math.sin(a)) / k, ((u - x) * Math.sin(a) + (v - y) * Math.cos(a)) / k])) }
// A midrib in strokes: it never cuts a blade in two, whatever lies over it.
const RIBS = (t, u0, u1, n, w = 4) => { const s = (u1 - u0) / n; each(n, i => ink(O([0, 1, 2, 3, 4].map(j => along(t, u0 + s * (i + j / 4 * .76)).p)), w)) }
// A barrel sponge with ribs; table coral on a stem, its plates one above the other; a sea fan with its net of veins.
const barrel = (x, y, w, h, c, c2, lean = 0) => at('barrel', x, y, 1, lean, () => { const S = B(`${-w * .3},0! ${-w * .5},${-h * .45} ${-w * .42},${-h}! ${w * .42},${-h}! ${w * .5},${-h * .45} ${w * .3},0!`); r(c, S); each(w > 140 ? 4 : 2, i => { const u = w > 140 ? -.6 + i * .4 : -.34 + i * .68; if (h - w * .13 - 24 - Math.max(h * .1, y - 1474) > 44) ink(O([[u * w * .42, w * .13 + 24 - h], [u * w * .5, -h * .45], [u * w * .4, -Math.max(h * .1, y - 1474)]]), 4) }); r(c2, E(0, -h, w * .42, w * .13)) })
const table = (x, y, list, c, c2) => at('table', x, y, 1, 0, () => { list.forEach(([u, v, w], i) => { r(c2, B(`${u - 20},${v + 8}! ${u * .5 - 26},${v * .4} ${-34},0! ${34},0! ${u * .5 + 26},${v * .4} ${u + 20},${v + 8}!`)); r(i % 2 ? c2 : c, B([[u - w, v - 14], [u - w * .6, v - 30], [u, v - 34], [u + w * .6, v - 30], [u + w, v - 14], [u + w * .72, v + 14], [u + w * .4, v + 6], [u + w * .1, v + 24], [u - w * .25, v + 10], [u - w * .62, v + 20]])); each(4, j => ink(L([[u - w * .55 + j * w * .36, v - 16], [u - w * .5 + j * w * .34, v - 4]]), 4)) }) })
const seafan = (x, y, k, c, lean = 0) => at('seafan', x, y, k, lean, () => { const S = B('-16,0! -20,-40 -110,-90 -160,-170 -150,-270 -90,-330 -40,-320 0,-350 60,-330 130,-300 170,-210 140,-110 20,-40 16,0!'); r(c, S); short(PAGE(x, y, k, lean), () => short(S, () => { ink(O('0,-52 2,-120 -6,-300'), 6); for (const t of ['0,-60 -60,-130 -100,-250', '0,-60 60,-120 110,-240', '-34,-104 -90,-130 -130,-190', '38,-98 90,-120 136,-190', '2,-140 -40,-210 -50,-296', '2,-140 46,-200 60,-296']) ink(O(t), 5); for (const t of ['-74,-180 -100,-200 -130,-200', '-60,-150 -50,-190 -60,-220', '76,-164 100,-190 130,-220', '64,-140 60,-180 76,-220', '0,-210 -16,-240 -30,-270', '0,-210 18,-240 30,-280']) ink(O(t), 4) }, 15), 26); ink(S) })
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
  idol: { fins: ['-34,-70! 10,-150 90,-214 200,-240! 130,-184 84,-120 76,-46!', '-20,72! 10,132 66,166! 64,110 74,46!', '104,-24! 128,-44 156,-60! 142,0 156,60! 128,44 104,24!'], body: '-126,16! -98,-6 -62,-56 -10,-84 50,-68 88,-32 110,-24! 110,24! 88,34 50,72 -10,86 -60,58 -94,28', marks: ['-64,-120! -44,-20 -52,120! -8,120! 2,0 -16,-120!', '46,-120! 60,0 46,120! 96,120! 90,-120!'], eye: [-74, -12] },
  wrasse: { fins: ['-74,-30! -50,-62 40,-66 108,-46 120,-12!', '-6,34! 20,60 90,50 118,14!', '112,-15! 136,-26 162,-58 204,-72! 190,-34 176,-14 172,0 176,14 190,34 204,72! 162,58 136,26 112,15!'], body: '-142,8 -116,-22 -50,-42 40,-38 120,-16! 120,16! 40,38 -50,40 -116,28', marks: ['-150,6! -80,-8 -20,8 40,-6 130,2! 130,-60! -150,-60!'], eye: [-104, -4], gill: '-66,-18 -58,4 -68,24', side: '-34,12 -10,8 0,20 -20,28' },
  butterfly: { fins: ['-34,-66! 0,-106 70,-108 106,-56 104,-6!', '-24,68! 10,104 70,104 104,56 104,8!', '98,-14! 128,-34 156,-32! 148,0 156,32! 128,34 98,14!'], body: '-128,14! -100,-4 -66,-48 -14,-74 46,-66 88,-26 108,-12! 108,14! 88,26 46,68 -14,76 -64,52 -98,24', marks: ['-86,-90! -76,0 -90,90! -52,90! -44,0 -52,-90!'], spot: [54, -30, 17], eye: [-66, -10] },
  trigger: { fins: ['14,-70! 60,-116 96,-74 104,-18!', '14,74! 60,114 98,70 104,20!', '106,-18! 132,-34 160,-52! 154,0 160,52! 132,34 106,18!', '-34,-58! -30,-108 6,-90 6,-66!'], body: '-126,20 -100,-14 -50,-62 14,-74 86,-28 116,-18! 116,18! 86,30 20,76 -40,72 -96,46', marks: ['-60,120! -20,20 60,-120! 130,-120! 60,0 30,120!'], eye: [-56, -28], gill: '-40,0 -34,20 -44,38' },
  damsel: { fins: ['-46,-36! -14,-82 44,-78 78,-20!', '10,40! 34,72 66,56 80,18!'], body: '-104,6 -72,-34 -10,-52 50,-34 84,-12! 108,-32 144,-54! 126,0 144,54! 108,32 84,12! 50,34 -10,52 -72,42', marks: ['-34,-120! -18,0 -34,120! 6,120! 18,0 6,-120!'], eye: [-66, -8], gill: '-50,-20 -42,4 -50,26' },
  sardine: { fins: ['0,-28! 24,-58 48,-46 56,-22!'], body: '-134,4 -92,-24 -10,-34 60,-22 106,-9! 130,-26 168,-44! 148,0 168,44! 130,26 106,9! 60,22 -10,34 -90,28', marks: [], eye: [-98, -4], gill: '-72,-18 -64,2 -74,20', line: '-52,-4 20,0 96,0' }
}
const reef = (kind, x, y, k, a, c, c2 = c, c3 = 'S') => at('reef', x, y, k, a, () => { const f = REEF[kind], S = B(f.body), big = Math.abs(Array.isArray(k) ? k[1] : k)
  for (const t of f.fins) { r(c2, B(t)); } r(c, S); within(S, () => { for (const t of f.marks) r(c3, B(t)); if (f.spot) r(c3, E(...f.spot)) }); ink(S)
  if (f.gill) ink(O(f.gill), 4); if (f.side) ink(O(f.side), 4); if (f.line && big > .79) ink(O(f.line), 4); ink(O([[f.eye[0] - 34, f.eye[1] + 26], [f.eye[0] - 22, f.eye[1] + 30], [f.eye[0] - 12, f.eye[1] + 26]]), 4); pupil(...f.eye, Math.max(9, 7 / big)) })
// The same fish with a head and a tail that are areas of their own; k [-1, 1] turns it to the right. A small butterfly fish has a dark
// mask over the whole snout instead of a band. `line` is the weight of its outline, for fish that are near or far.
// The wrasse has its stripe behind the head, clear of the eye.
const HEADS = { idol: '-160,-120! -64,-120! -44,-20 -52,120! -160,120!', butterfly: '-160,-90! -86,-90! -76,0 -90,90! -160,90!', trigger: '-160,120! -60,120! -20,20 60,-120! -160,-120!', damsel: '-160,-120! -34,-120! -18,0 -34,120! -160,120!' }
const MARKS = { tang: ['-54,-100! -30,-40 10,-6 60,2 130,-4! 130,-100!'], wrasse: ['-66,-70! -46,-12 -10,8 40,-4 130,2! 130,-70!'], idol: ['-64,-120! -44,-20 -52,120! -8,120! 2,0 -16,-120!', '46,-120! 60,0 46,120! 140,120! 140,-120!'] }, MASK = '-160,-90! -52,-90! -44,0 -52,90! -160,90!'
const TAILS = { damsel: '88,-70! 80,0 88,70! 190,70! 190,-70!', sardine: '108,-70! 100,0 108,70! 210,70! 210,-70!' }
const reefB = (kind, x, y, k, a, c, c2 = c, c3 = 'S', { line = 6, head = c, name = 'reef' } = {}) => pen(line, () => at(name, x, y, k, a, () => { const f = REEF[kind], S = B(f.body), q = Math.abs(Array.isArray(k) ? k[1] : k), mask = kind === 'butterfly' && q < 1.2
  for (const t of f.fins) r(c2, B(t)); r(c, S); within(S, () => { for (const t of mask ? [MASK] : MARKS[kind] || f.marks) r(c3, B(t)); if (f.spot && q > .6) r(c3, E(...f.spot))
    if (HEADS[kind] && !mask) at('rhead', 0, 0, 1, 0, () => r(head, B(HEADS[kind]))); if (TAILS[kind]) at('rtail', 0, 0, 1, 0, () => r(c2, B(TAILS[kind]))) }); ink(S, line)
  if (f.gill && q > .5) ink(O(f.gill), 4); if (f.side && q > .6) ink(O(f.side), 4); if (f.line && q > .79) ink(O(f.line), 4); const [u, v] = f.eye, slim = kind === 'sardine' || kind === 'wrasse'; ink(O(slim ? [[u - 26, v + 13], [u - 18, v + 16], [u - 10, v + 14]] : [[u - 34, v + 26], [u - 22, v + 30], [u - 12, v + 26]]), 4); pupil(u, v, Math.max(9, 7 / q)) }))
// A snail shell from the side, its mouth at the right: one spiral from the lip to the middle, cut by ribs into areas at `cuts`,
// counted in turns. R the radius at the mouth, g what is left of it after a turn, cs the colors in turn, hole that of the mouth.
const spiral = (cs, R, { g = .5, from = 0, cuts = [0, .13, .26, .39, .52, .64, .76, 1], hole = 'B', core = 'P', bowed = .16, tall = .36, wide = .2 } = {}) => {
  const p = d => pol(0, 0, R * g ** (d / 360), from - d), arcs = (a, b) => { const n = Math.max(3, Math.ceil(Math.abs(b - a) / 12)); return Array.from({ length: n + 1 }, (_, i) => p(a + (b - a) * i / n)) }, c = v => Object.assign(v, { corner: true })
  const rib = a => { const u = p(a), v = p(a + 360), d = [v[0] - u[0], v[1] - u[1]], m = mid(u, v); return [m[0] - d[1] * bowed, m[1] + d[0] * bowed] }
  each(cuts.length - 1, i => { const a = 360 * cuts[i], b = 360 * cuts[i + 1], o = arcs(a, b), q = arcs(b + 360, a + 360); c(o[0]); c(o.at(-1)); c(q[0]); c(q.at(-1)); r(cs[i % cs.length], B([...o, rib(b), ...q, rib(a)])) })
  const z = 360 * cuts.at(-1), o = arcs(z, z + 360); c(o[0]); c(o.at(-1)); r(core, B(o)); ink(O(arcs(z + 352, z + (z > 400 ? 800 : 880))), 5)
  const u = p(0), v = p(360), m = mid(u, v), d = Math.atan2(v[1] - u[1], v[0] - u[0]) * 180 / Math.PI; r(hole, E(...m, R * tall, R * wide, d)) }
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
const barnacles = (list, c = 'S') => at('barnacle', 0, 0, 1, 0, () => list.forEach(([x, y, q]) => r(c, E(x, y, q), 5)))
// Rings of water, broken lines on the sea.
const ripples = list => list.forEach(([x, y, w]) => ink(O([[x - w, y + 6], [x - w * .4, y - w * .16], [x + w * .2, y - w * .1], [x + w, y + 8]]), 4))
// A cloud of round billows on a soft, shallow foot, with a curl or two inside.
const BANK = (v = 0) => { const p = [[[-176, 34], [-150, -22], [-84, -62], [26, -78], [108, -36], [166, 0], [176, 40]], [[-160, 34], [-118, -18], [-30, -48], [66, -30], [130, 0], [150, 38]]][v], out = [['M', ...p[0]]]
  p.slice(1).forEach((b, i) => { const a = p[i], d = [b[0] - a[0], b[1] - a[1]], q = i && i < p.length - 2 ? .62 : .72; out.push(['C', a[0] + d[1] * q, a[1] - d[0] * q, b[0] + d[1] * q, b[1] - d[0] * q, ...b]) })
  return [...out, ['C', 120, 58, 60, 44, 10, 52], ['C', -50, 62, -120, 50, ...p[0]], ['Z']] }
const bank = (c, x, y, k, v = 0) => at('cloud', x, y, k, 0, () => { r(c, BANK(v)); for (const t of [['-66,-40 -40,-72 -2,-70', '44,-44 70,-54 92,-34', '-112,10 -90,-8 -66,2'], ['-20,-26 8,-46 36,-32', '-88,8 -66,-10 -44,0']][v]) ink(O(t), 4) })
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
// The first `bare` ribs lie hidden and get none.
const fanB = (x, y, k, rot, cs = 'YS', ear = 'P', bare = 0) => at('fan', x, y, k, rot, () => { r(ear, B('-74,96! -66,164! 0,154 66,164! 74,96!')); const e = i => pol(0, 118, [216, 254, 282, 292, 282, 254, 216][i], -156 + i * 22)
  each(6, i => { const a = e(i), b = e(i + 1), m = mid(a, b), v = [m[0] * .13, (m[1] - 118) * .13]; r(cs[i % 2], [['M', i * 6 - 18, 130], ['L', ...a], ['C', a[0] + v[0], a[1] + v[1], b[0] + v[0], b[1] + v[1], ...b], ['L', i * 6 - 12, 130], ['Z']]) }); for (const q of [150, 216]) each(6, i => i >= bare && ink(ARC(0, 118, q, -149 + i * 22, -141 + i * 22), 4)) })
// Water as round billows along the points (left to right), closed along y, with a curl inside the larger ones: arcs that meet in
// clean corners, k their height in chords.
const billowOA = (t, n, k = .5) => { const w = Array.from({ length: n }, (_, i) => [1, .7, 1.25, .85, 1.1, .65][i % 6]), all = w.reduce((a, b) => a + b); let u = 0; const e = EVEN(t, 120), p = [e[0], ...w.map(q => e[Math.round((u += q) / all * 120)])]
  return [['M', ...p[0]], ...w.map((_, i) => { const a = p[i], b = p[i + 1], d = [b[0] - a[0], b[1] - a[1]], q = k * 1.33; return ['C', a[0] + d[1] * q, a[1] - d[0] * q, b[0] + d[1] * q, b[1] - d[0] * q, ...b] })] }
const foamOA = (c, t, n, k, y, w = 6, deep = .5) => { const s = billowOA(t, n, k), e = s.at(-1).slice(5); r(c, [...s, ['L', e[0], y], ['L', s[0][1], y], ['Z']], w); let p = s[0].slice(1); s.slice(1).forEach((a, i) => { const e = a.slice(5), m = mid(p, e), g = q => mid(m, q, deep); if (i % 2 === 0 && i && i < n - 1 && Math.hypot(e[0] - p[0], e[1] - p[1]) > 90) ink([['M', ...g(mid(p, a.slice(1, 3), .55))], ['C', ...g(mid(p, a.slice(1, 3), .95)), ...g(mid(a.slice(1, 3), a.slice(3, 5), .3)), ...g(mid(a.slice(1, 3), a.slice(3, 5), .75))]], 4); p = e }) }
// Loose round drops: [x, y, q]; the small ones are only lines.
const dropsOA = (c, list) => list.forEach(([x, y, q]) => q > 20 ? r(c, E(x, y, q), 5) : at('spray', x, y, 1, 0, () => r(c, E(0, 0, Math.max(q, 17)), 5)))
// A long swell in front: a band of foam lies along its crest, its lower edge in round lobes. `lower` runs from right to left.
const swellOA = (c, c2, crest, lower, n, k) => { const p = crest.split(' ').map(q => q.split(',').map(Number)), f = billowOA(lower, n, k); r(c, [...O(crest), ['L', p.at(-1)[0], 1530], ['L', p[0][0], 1530], ['Z']]); r(c2, [...O(crest), ['L', ...f[0].slice(1)], ...f.slice(1), ['Z']]) }
// Gulls far off: two clean arcs that meet in the body.
const gullsOA = list => list.forEach(([x, y, k]) => ink([['M', x - 60 * k, y - 4 * k], ['C', x - 46 * k, y - 30 * k, x - 16 * k, y - 30 * k, x, y], ['C', x + 14 * k, y - 34 * k, x + 44 * k, y - 38 * k, x + 62 * k, y - 14 * k]], 6))
export default [
scene('whale', 'Breaching Whale', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1200, 330, 240)); r('O', E(1200, 330, 165)); bank('S', 1350, 590, .95); bank('S', 830, 130, .7, 1)
    r('L', P('-20,980 -20,880 70,800 160,880 270,820 390,920 480,980')); ink(O('70,800 90,860 66,920'), 4); ink(O('270,820 286,880 262,930'), 4); land('U', '-10,970 1510,970') })
  r('U', SEA(1090, 34, 230, -60, -1), 5)
  foamOA('M', '760,1330 780,1190 860,1090 1000,1046 1180,1070 1310,1140 1390,1230 1410,1330', 7, .52, 1400); dropsOA('M', [[1264, 932, 26], [1334, 912, 23], [1246, 826, 17], [1436, 880, 25], [1392, 812, 17], [1312, 836, 17]])
  at('whale', 0, 0, 1, 0, () => { const w = 20, f = spineOA('330,170 420,290 540,420 670,570 780,740 870,940 920,1180 930,1420', 800, 1, .98)
    const top = '0,-8! 6,-34 40,-52 110,-66 190,-84 270,-108 370,-128 430,-136 476,-150 520,-168 558,-184 580,-180 590,-162 612,-142 650,-124 700,-112 800,-94!'
    const low = '0,-8! -10,30 6,76 60,120 130,148 220,158 320,154 430,140 540,122 660,104 800,86!', jaw = '0,-8! 50,-18 110,-20 160,-10 196,16! 240,36 300,44 420,44 540,42 680,40 800,40!'
    const F = '-60,-34! -20,-52 40,-54 100,-46 170,-28 240,4 300,48 344,96 360,140! 336,148 310,134! 280,138 254,114! 226,118 198,94! 168,96 142,72! 112,74 84,54! 50,52 10,44 -40,34! -80,8'
    const near = rigOA(f, 318, 46, 54, 1.1), body = f.sh(rim(top, low))
    
    // The far flipper is held up and out, its knobs on the front edge as on the near one.
    const G = B('495,756! 407,733 307,698 205,646 110,580 36,510! 64,470 102,478! 134,464 160,500! 186,490 208,526! 234,514 256,550! 290,534 350,590 420,650!'); ink(G, w); r('M', G); within(G, () => r('L', B('40,520! 104,522 150,540 196,562 234,568 257,548! 290,520 440,600! 440,800! 20,700!'), 5)); ink(G, 6)
    halo([body, near.sh(F)], w); r('S', body)
    within(body, () => { for (const [v, b, e] of [[.16, .03, .62], [.34, .03, .62], [.52, .03, .62], [.72, .03, .62], [.25, .66, 1], [.52, .66, 1], [.77, .66, 1]]) { const V = (u, v) => mid(along(jaw, u).p, along(low, u).p, v); f.ink(Array.from({ length: 16 }, (_, i) => V(b + (e - b) * i / 15, v)), 5) } })
    joinOA('E', [f.sh(rim(top, jaw))])
    // The back is darker than the flank.
    at('ridge', 0, 0, 1, 0, () => { within(body, () => r('L', f.sh('220,-104! 236,-150! 520,-260! 900,-260! 900,-46! 800,-46 700,-58 600,-70 500,-78 400,-78 310,-82 250,-94!'), 5)); ink(body, 8) })
    r('M', near.sh(F), 8); at('palm', 0, 0, 1, 0, () => within(near.sh(F), () => r('L', warp(near.sh(F), (x, y) => [x + 34, y + 12]), 5))); ink(near.sh(F), 8)
    pupil(...f(214, -14), 16); f.ink('186,-30 212,-42 244,-24', 5); f.ink('190,14 216,16 244,4', 5); f.ink('176,-46 210,-62 252,-48'); 
    at('knobs', 0, 0, 1, 0, () => { for (const [x, y, q] of [[70, -40, 17], [106, -46, 18], [146, -58, 19], [190, -60, 17], [142, -32, 16]]) r('S', E(...f(x, y), q), 5) })
    at('barnacle', 0, 0, 1, 0, () => { for (const [x, y, q] of [[322, -66, 24], [360, -66, 18], [345, -40, 18], [556, 8, 22], [584, 14, 18], [574, -12, 17]]) r('S', E(...f(x, y), q), 5) })
    for (const [x, y, a, b, q] of [[402, -50, 32, 13, 4], [470, -52, 24, 11, 0], [444, -20, 26, 11, 6], [530, -40, 28, 12, -4]]) r('M', bend(E(x, y, a, b, q), f), 5)
    f.ink('400,8 450,12 500,10', 5); f.ink('480,-14 520,-8 550,-10', 5); f.ink('330,-100 400,-106 460,-108', 5); f.ink('480,-104 520,-108 556,-104', 5) })
  bold(() => foamOA('M', '560,1360 610,1260 730,1205 890,1200 1050,1200 1190,1220 1290,1290 1310,1370', 7, .45, 1420), 3)
  r('K', SEA(1300, 40, 280, -190)); r('U', SEA(1425, 38, 320, -60, -1)); ripples([[190, 1380, 60], [500, 1376, 56], [820, 1384, 66], [1140, 1376, 60], [1425, 1376, 50], [190, 1476, 70], [560, 1476, 60], [860, 1480, 80], [1250, 1476, 70], [110, 1040, 60], [60, 1180, 40], [1440, 1030, 40]])
  gullsOA([[110, 130, 1], [130, 290, .7]])
}),
scene('dolphins', 'Dolphin Arc', () => {
  bg('P', 4); pen(5, () => { r('Y', E(600, 930, 524)); r('O', E(600, 930, 390)); bank('S', 1250, 150, 1.05); bank('S', 130, 320, .8, 1)
    r('L', B('-20,1010! -20,900! 70,870 150,910 230,890 330,1010!')); r('L', B('1300,1010! 1370,900 1430,850 1520,740! 1520,1010!')); ink(O('230,890 226,930 240,960'), 4); ink(O('1436,850 1444,910'), 4); land('U', '-10,1000 1510,1000') })
  r('K', SEA(1110, 28, 210, -100, -1), 5)
  // Both swim to the right: the mother over the top of her leap, the calf on its way up out of the splash.
  const dolphin = (name, t, w, fat, flip, tail, veins) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, -1, fat), fl = flukeOA(f, 985, tail || {})
    const top = '2,16! 0,4 16,-6 52,-12 92,-18! 104,-46 134,-80 190,-104 280,-124 400,-136! 450,-164 510,-206 588,-236! 566,-196 570,-150 600,-114! 700,-88 800,-58 900,-32 990,-16!'
    const cape = '2,16! 50,20 100,14 140,0 180,10 224,50 250,76! 334,70! 372,20 440,-2 540,-6 640,-12 720,-4 780,16 816,45! 850,39 900,28 990,16!'
    const low = '2,16! 6,34 50,44 104,46! 150,74 230,102 330,116 440,114 560,98 680,74 800,48 900,28 990,16!'
    const F = '-50,-40! -10,-34 40,-30 100,-10 150,26 180,78! 126,72 66,68 10,58 -34,36! -76,2', far = rigOA(f, 236, 78, flip + 24, .82), near = rigOA(f, 296, 58, flip, 1)
    const body = f.sh(rim(top, low)), dark = f.sh(rim(top, cape)); ink(far.sh(F), w); r('U', far.sh(F))
    const tail2 = tail ? [fl.shape] : []; halo([body, near.sh(F), ...tail2], w); r('S', body)
    within(body, () => { r('K', f.sh('330,60! 372,20 440,-2 540,-6 640,-12 720,-4 784,18! 740,34 640,50 520,62 420,68!')) })
    joinOA('E', [dark, ...tail2])
    // The dark cape over the back, with the fin in it.
    at('cape', 0, 0, 1, 0, () => { within(body, () => r('U', f.sh('150,-84! 150,-260! 860,-260! 836,-52! 800,-46 740,-42 660,-44 560,-44 480,-36 400,-44 300,-66 220,-80!'), 5)); if (tail) for (const [q, e] of [[top, ' 974,-21'], [low, ' 974,21']]) ink(bend(O(q.split(' ').slice(0, -1).join(' ') + e), f, 36), 6); else ink(body, 6) })
    if (tail) at('fluke', 0, 0, 1, 0, () => r('U', flukeOA(f, 985, { ...tail, half: '-8,20! 12,33 34,62 66,120 96,176 118,214! 138,170 142,116 128,58 98,0!' }).shape, 6))
    at('flipper', 0, 0, 1, 0, () => r('U', near.sh(F), 7)); near.ink('30,4 80,18 124,44'); near.ink('10,28 60,42 96,54')
    const V = spineOA(t, 1000, -1, fat); pupil(...f(168, -26), 14 * f.k / 1.3 + 3); V.ink('142,-38 166,-50 194,-38', 5)
    f.ink('104,13 128,6 146,-10', 6); f.ink('560,-206 530,-168 520,-140'); f.ink('300,-92 400,-104 480,-104'); f.ink('250,-34 330,-14 400,-14')
    for (const q of veins ? ['44,0 66,0 94,0', '30,34 66,84 100,150', '64,34 96,80 118,140', '30,-34 66,-84 100,-150', '64,-34 96,-80 118,-140'] : []) fl.line(q)
  })
  dolphin('mother', '1290,690 1220,580 1110,460 950,370 770,340 600,370 450,470 350,610 310,730', 22, .92, 44, { sx: .8, near: .76, far: .84 }, true)
  foamOA('M', '430,1330 460,1220 540,1140 640,1110 760,1110 870,1160 920,1230 936,1330', 6, .52, 1400); dropsOA('M', [[470, 1080, 26], [574, 958, 23], [390, 1140, 23], [318, 1050, 21], [1250, 1048, 23]])
  dolphin('calf', '1262,916 1170,882 1064,878 950,912 860,974 790,1060 750,1156 730,1260', 22, 1.04, 52, null, false)
  foamOA('K', '540,1370 580,1260 680,1210 800,1215 900,1270 940,1370', 5, .45, 1400)
  r('U', SEA(1240, 44, 270, -170))
  at('row', 0, 0, 1, 0, () => r('K', SEA(1410, 40, 300, -120)))
  // The breaker in front: its crest curls over to the left, foam hangs along the falling lip, the inside of the curl lies in shadow.
  at('breaker', 50, 56, 1, 0, () => { const W = B('330,1540! 620,1520 850,1490 1030,1440 1130,1372 1162,1290 1126,1222 1046,1206 974,1244 930,1330! 900,1250 930,1170 1010,1115 1130,1090 1260,1104 1390,1144 1520,1150! 1520,1540!')
    bold(() => r('K', W, 6), 3); within(W, () => r('L', B('976,1244! 1046,1206 1126,1222 1162,1290 1130,1372 1030,1440 850,1490! 1080,1478 1200,1402 1240,1296 1196,1190 1090,1150 980,1180!'), 5)); ink(W, 6)
    r('M', [...billowOA('930,1350 890,1262 922,1170 1002,1106 1126,1080 1256,1094 1376,1122 1480,1130', 9, .46), ['C', 1440, 1190, 1400, 1150, 1360, 1166], ['C', 1320, 1200, 1290, 1140, 1240, 1160], ['C', 1200, 1200, 1160, 1140, 1110, 1158], ['C', 1070, 1204, 1040, 1160, 1004, 1190], ['C', 980, 1240, 960, 1230, 958, 1270], ['C', 956, 1310, 944, 1320, 930, 1350], ['Z']], 6)
    for (const t of ['1262,1196 1296,1290 1262,1390 1190,1450', '1340,1210 1366,1310 1330,1410 1250,1484', '1424,1200 1440,1300 1412,1390', '1110,1500 1020,1516 930,1520']) ink(O(t), 4) })
  dropsOA('M', [[880, 1290, 22], [852, 1376, 17], [930, 1440, 17]])
  ripples([[1400, 1062, 50], [110, 1070, 50], [160, 1200, 50], [300, 1330, 60], [660, 1330, 60], [110, 1350, 50], [200, 1476, 60], [500, 1470, 50]])
  gullsOA([[340, 120, .9], [450, 200, .7]])
}),
scene('octopus', 'Octopus Garden', () => {
  bg('K', 4); pen(4, () => { r('M', P('110,-10 372,-10 262,1510 -210,1510')); r('M', P('620,-10 860,-10 1010,1510 560,1510')); r('M', P('1130,-10 1300,-10 1600,1510 1330,1510'))
    land('U', '-10,980 110,900 230,930 330,860 430,790 540,790 760,850 980,865 1170,850 1290,800 1390,770 1510,850') })
  land('S', '-10,1230 300,1180 760,1210 1200,1180 1510,1240')
  pen(5, () => { r('O', CORAL(60, 1440, -84, [0, 90, 32, [-26, 90, 27], [22, 110, 27]])); seafan(1436, 1240, .9, 'P', 6) })
  r('B', B('250,1530! 320,1390 430,1290 600,1222 740,1150 860,1160 1010,1176 1160,1270 1212,1530!')); ink(O('430,1330 500,1300 570,1310'), 4); ink(O('900,1290 980,1290 1030,1320'), 4)

  const W = [56, 53, 48, 43, 37, 32, 27, 23, 19, 15], arm = (name, way, c, side, n = 6, w = W) => at(name, 0, 0, 1, 0, () => { const t = EVEN(way), step = Math.max(.07, 62 / t.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - t[i][0], p[1] - t[i][1]), 0)), u0 = .03, u1 = .7, edge = u => side * (1 - 1.44 * (1 - Math.max(0, (u - u0) / (u1 - u0)) ** 5)), S = B([...Array.from({ length: 31 }, (_, i) => on(t, w, u0 + (u1 - u0) * i / 30, side)), ...Array.from({ length: 31 }, (_, i) => { const u = u1 - (u1 - u0) * i / 30; return on(t, w, u, edge(u)) })].map((p, i) => Object.assign(p, { corner: i === 0 || i === 30 || i === 61 }))); ink(LIMB(t, w.map((v, i) => v + 7 - i * .55), 60), 2, true); r(c, LIMB(t, w, 60)); r('P', S); pen(4, () => each(step > .085 ? 4 : 5, i => { const u = .13 + i * step; r('Y', E(...on(t, w, u, side * .28), [18, 17, 16.5, 16, 15.5][i])) })); each(3, i => { const u = .205 + step * (step > .085 ? 3.2 : 4) + i * .05; if (u < .64) dot(...on(t, w, u, (side + edge(u)) / 2), 7 - i) }) })
  const by = (x, y, q, t) => CURL(t, x, y, q)
  arm('arm', by(118, .72, 1, '660,740 520,700 380,620 280,500 260,350'), 'R', 1)
  arm('arm', by(96, .8, -1, '860,740 1010,740 1140,680 1220,560 1200,420'), 'R', -1)
  arm('arm', by(92, .7, -1, '650,790 480,800 340,750 210,770 110,870'), 'O', -1)
  arm('arm', by(74, .8, -1, '860,800 1020,880 1180,864 1312,790 1378,670'), 'O', 1)
  arm('arm', by(80, .75, 1, '680,830 600,990 480,1090 340,1130 220,1200'), 'R', -1)
  arm('arm', by(104, .78, -1, '790,850 800,1000 740,1130 610,1220 460,1270'), 'O', -1)
  arm('arm', by(62, .7, -1, '740,850 730,1010 800,1150 930,1240 1060,1260'), 'R', 1)
  at('snail', 1296, 1290, [-1, 1], -6, () => bold(() => spiral(['Y', 'O'], 138, { from: 24, hole: 'U' }), 3))
  arm('arm', by(112, .62, -1, '840,830 915,955 1010,1062 1130,1112'), 'O', 1, 5)
  bold(() => at('head', 755, 480, 1, -7, () => { at('in', -755, -480, 1, 0, () => {
      const web = B('590,640 562,740 584,850 650,930 755,966 860,930 926,850 948,740 920,640'), skull = B('600,800 566,700 580,610 556,520 530,400 560,260 660,160 800,130 930,170 1010,280 1010,420 950,540 926,620 936,710 900,800 830,850 750,866 670,850'); halo([skull, web], 17); mass('R', [skull, web]); ink(O('640,790 650,806 668,814'), 5); ink(O('870,790 860,806 842,814'), 5)
      r('O', B('700,210 770,190 830,230 810,290 730,290')); r('O', B('880,260 930,270 950,330 910,370 870,330')); r('O', B('610,300 660,290 680,350 640,400 600,370')); r('O', B('760,370 810,350 850,390 820,440 770,430')); r('O', E(700, 450, 28)); r('O', E(900, 450, 24))
      each(2, i => { const x = [645, 865][i]; r('O', B([[x - 84, 640], [x - 60, 570], [x, 545], [x + 60, 570], [x + 84, 640], [x + 50, 700], [x, 716], [x - 50, 700]])); r('Y', E(x, 640, 55)); pupil(x + 6, 646, 32); ink(O([[x - 56, 612], [x, 590], [x + 56, 612]]), 5) })
      ink(O('700,768 730,790 760,794 790,784 812,764'), 6); ink(O('756,560 750,600 756,640'), 4);  }) }), 4)
  at('garden', 0, 0, 1, 0, () => {
    tubes('Y', 'O', [[290, 1530, 280, 1390, 42], [370, 1530, 384, 1440, 38]]); dome(120, 1530, 260, 170, 'P'); each(5, i => r(i % 2 ? 'M' : 'P', PET(1330 + i * 26, 1530, -120 + i * 14, 0, i % 2 ? 150 : 210, 54, .4)))
    at('anemone', 670, 1525, 1, 0, () => { each(7, i => r(i % 2 ? 'P' : 'M', LIMB(`${-66 + i * 22},0 ${-104 + i * 34},-60 ${-134 + i * 44 + (i % 2 ? 14 : -8)},${-104 - Math.sin(i / 6 * Math.PI) * 44}`, [17, 19, 20], 10))) })
    at('star', 1090, 1455, 1, 14, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 44 : 104, -90 + i * 36)))); each(5, i => { ink(L([pol(0, 0, 16, -90 + i * 72), pol(0, 0, 76, -90 + i * 72)]), 4) }) })
    at('scallop', 900, 1490, 1, -10, () => { each(5, i => r(i % 2 ? 'S' : 'O', SEC(0, 40, 0, 100, -160 + i * 28, -132 + i * 28))) }) })
  reefB('butterfly', 146, 128, .95, 6, 'Y', 'O', 'P'); reefB('tang', 1330, 190, [-.95, .95], -8, 'P', 'Y', 'O'); bubble(460, 130, 28); bubble(420, 60, 22); bubble(1080, 110, 26); bubble(1130, 40, 22)
}),
scene('seahorses', 'Seahorse Pair', () => {
  bg('K', 4); pen(4, () => { r('M', B('-20,-20! 1520,-20! 1520,170! 1250,260 1000,170 750,250 480,170 230,260 -20,180!')); land('M', '-10,1090 200,1010 460,1080 750,1020 1040,1066 1180,980 1330,985 1510,1060') })
  pen(5, () => { ribbon('G', '80,1530 130,1290 60,1040 130,800 90,600', [30, 42, 42, 34, 6], 6, .16, 0); RIBS(EVEN('80,1530 130,1290 60,1040 130,800 90,600'), .14, .88, 4); seafan(1404, 1512, 1.3, 'L', 5); r('P', CORAL(184, 1530, -96, [0, 120, 34, [-30, 100, 27, [-24, 64, 22], [28, 74, 22]], [20, 110, 27, [-22, 90, 22], [30, 66, 22]]])) })
  land('S', '-10,1440 300,1410 750,1450 1200,1410 1510,1440')
  // The bunch of eelgrass both hold on to.
  const blade = (c, t, w) => { r(c, LIMB(EVEN(t, 30), [w * .7, w, w, w * .9, w * .6, 2], 40)); RIBS(EVEN(t, 30), .1, .86, 4) }
  pen(5, () => { blade('G', '750,1500 784,1270 716,1010 776,760 726,500', 38); blade('G', '710,1500 688,1360 672,1220 632,1060 660,880', 32); blade('G', '790,1500 838,1400 852,1280 836,1160 868,1010', 28); blade('G', '720,1520 660,1450 600,1408 520,1396', 28); blade('G', '800,1510 880,1420 980,1384 1090,1396', 28) })
  const horse = (x, y, k, a, [c, c2, c3], way, curl, nod, cheek = true) => at('horse', x, y, k, a, () => {
    const t = EVEN(CURL(way, ...curl), 90), w = [70, 72, 72, 70, 74, 90, 108, 120, 124, 118, 102, 82, 66, 56, 50, 46, 42, 38, 35, 32, 29, 26, 23, 20, 17, 14], N = 96, s0 = 8, l = [], q = []
    // Every fourth step a ring: its ends stand out as small knobs.
    for (let i = 0; i <= N; i++) { const b = i >= s0 && i <= 84 ? [1.09, 1, .95, 1][(i - s0) % 4] : 1; l.push(on(t, w, i / N, b)); q.unshift(on(t, w, i / N, i < 26 ? -1 : -b)) }
    // A ring lies across the body as a shallow bow; v runs over it from the back (0) to the belly (1).
    const ring = (i, v) => { const u = i / N, a = on(t, w, u, 1.3), b = on(t, w, u, -1.3), d = along(t, u).t, z = lerp(w, u) * .34, c1 = mid(a, b, .3).map((p, j) => p + d[j] * z), c2 = mid(a, b, .7).map((p, j) => p + d[j] * z), g = 1 - v; return [0, 1].map(j => g * g * g * a[j] + 3 * g * g * v * c1[j] + 3 * g * v * v * c2[j] + v * v * v * b[j]) }
    const row = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), i0 = 16, i1 = cheek ? 52 : 48, inner = .6
    const body = B([...l, along(t, 1).p, ...q]), p0 = along(t, 0).p, m = nod * Math.PI / 180, R = sh => warp(sh, (x, y) => [p0[0] + x * Math.cos(m) - y * Math.sin(m), p0[1] + x * Math.sin(m) + y * Math.cos(m)])
    const head = R(B('-70,10 -84,-30 -74,-66! -88,-100 -78,-128! -52,-108 -40,-96! -40,-136 -22,-160! 2,-132 8,-102! 26,-126 48,-134! 52,-106 50,-86! 86,-74 116,-50 150,-32 200,-24 256,-26 306,-36! 318,-18 316,8 306,22! 256,16 204,20 156,34 122,60 80,84 20,96 -40,80'))
    const e = [.3, .36, .42].map(u => on(t, w, u, .85)), d0 = Math.atan2(e[1][1] - along(t, .36).p[1], e[1][0] - along(t, .36).p[0]) * 180 / Math.PI; fin(c3, e, [pol(...e[0], 90, d0 + 30), pol(...e[1], 124, d0), pol(...e[2], 90, d0 - 30)], 6, { q: .05 })
    halo([body, head], 18); mass(c, [body, head])
    within(body, () => { r(c2, P([...row(40, u => ring(i0 + (i1 - i0) * u, inner)), ...row(6, u => ring(i1, inner + (1 - inner) * u)), ...row(40, u => ring(i1 - (i1 - i0) * u, 1)), ...row(6, u => ring(i0, 1 - (1 - inner) * u))])); for (let i = s0; i <= 84; i += 4) ink(L(row(12, u => ring(i, i < 12 ? u * inner : u))), 4) })
    const H = (s, z = 4) => ink(R(O(s)), z), at0 = (x, y) => R(L([[x, y], [0, 0]]))[0].slice(1); H('-30,72 30,74 84,48 104,14', 5); H('300,-4 270,-2 246,4'); H('140,-6 180,2 230,0'); at('crown', 0, 0, 1, 0, () => r(c3, R(B('-76,-64! -88,-100 -78,-128! -52,-108 -40,-96! -40,-136 -22,-160! 2,-132 8,-102! 26,-126 48,-134! 52,-106 50,-84! 20,-72 -30,-66 -76,-64')))); H('-60,-96 -56,-80'); H('-22,-128 -18,-100'); H('36,-108 32,-92'); H('-52,-30 -40,10 -10,44')
    r('S', R(E(48, -18, 36))); pupil(...at0(51, -18), 20); H('6,-48 46,-66 88,-48', 5)
    if (cheek) { const g = [[-58, -20], [-54, 14], [-34, 44]].map(p => at0(...p)), h = [[-126, -34], [-146, 20], [-86, 78]].map(p => at0(...p)); fin(c3, g, h, 4, { q: .06 }) } })
  reefB('damsel', 830, 130, 1.1, -6, 'L', 'P', 'Y'); reefB('damsel', 1090, 306, [-.95, .95], 10, 'L', 'P', 'Y'); reefB('trigger', 1310, 128, .8, -8, 'O', 'Y', 'R')
  horse(330, 330, 1.08, 0, ['O', 'Y', 'R'], '60,0 -10,30 -70,90 -80,190 -30,290 30,400 40,520 0,640 -20,760 30,870 130,920', [96, .95, -1], 10)
  horse(1222, 610, [-.84, .84], 8, ['P', 'S', 'L'], '40,0 -34,26 -96,90 -100,190 -40,300 50,400 80,510 40,620 10,710 50,800 140,830', [92, 1, -1], 14, false)
  at('shell', 1010, 1490, 1, -14, () => each(5, i => r(i % 2 ? 'S' : 'P', SEC(0, 30, 0, 96, -160 + i * 28, -132 + i * 28))))
  at('star', 440, 1465, .85, 10, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4)) })
  bubble(600, 590, 30); bubble(640, 500, 22); bubble(150, 210, 26); bubble(1420, 400, 28); bubble(1380, 490, 20)
}),
scene('jellyfish', 'Drifting Jellyfish', () => {
  bg('U', 4); pen(4, () => { r('M', P('60,60 200,60 90,1510 -190,1510')); r('M', P('850,60 1010,60 900,1510 590,1510')); r('K', B('-20,-20! 1520,-20! 1520,100! 1300,60 1080,120 860,70 640,104 420,156 200,92 -20,116!'))
    at('bed', 0, 0, 1, 0, () => { land('S', '-10,1410 180,1400 420,1440 620,1446 800,1462 1000,1464 1250,1468 1510,1440'); r('R', CORAL(44, 1540, -84, [0, 56, 28, [-30, 60, 21], [20, 66, 22]])); dome(178, 1545, 170, 96, 'P'); r('R', CORAL(596, 1550, -92, [0, 50, 26, [-34, 62, 20], [4, 84, 22], [40, 58, 19]])); dome(1000, 1550, 220, 124, 'L'); dome(1404, 1550, 200, 116, 'O') }) })
  // A ruffled arm: two smooth edges swinging out of step, wide under the bell and running out to a point.
  const frill = (c, t, w, n) => { const p = EVEN(t, 60), e = s => Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6), k = 1 + .34 * Math.sin(u * n * 2 * Math.PI + (s > 0 ? 0 : 1.7)); return on(p, w, u, s * k) }), a = e(1), b = e(-1).reverse(), tip = along(p, 1).p; a[0].corner = b.at(-1).corner = true; tip.corner = true
    r(c, B([...a.slice(0, -1), tip, ...b.slice(1)])); ink(O(Array.from({ length: 24 }, (_, i) => on(p, w, i / 29, .3 * Math.sin(i / 29 * n * 2 * Math.PI + .8)))), 4) }
  const jelly = (name, x, y, k, a, c, c2, c3, { n = 8, arms = [], hair = [], kind = 0, w = [40, 44, 36, 26, 4], nf = 6, vk = 1, cols, mid: heart } = {}) => at(name, x, y, k, a, () => {
    const X = i => 252 * Math.sin((-70 + 140 * i / n) * Math.PI / 180) / Math.sin(70 * Math.PI / 180), Y = i => -46 * Math.sqrt(Math.max(0, 1 - (X(i) / 262) ** 2))
    each(hair.length, i => ink(LIMB(EVEN(hair[i], 26), [2.9, 2.6, 2, .5], 30), 1, true))
    arms.forEach((t, i) => { const c4 = cols ? cols[i] : i % 2 ? c2 : c3; if (t[0] === '~') { const p = EVEN(t.slice(1), 40), v = [24, 26, 22, 17, 12, 2].map(q => q * vk); r(c4, LIMB(p, v, 50)); if (vk === 1) ink(O(p.slice(0, 31)), 4) } else frill(c4, t, w, nf) })
    if (heart) frill(c, heart, [26, 30, 26, 21, 3], nf)
    const dome = B([Object.assign([-254, -24], { corner: true }), [-268, -74], [-246, -170], [-180, -262], [-90, -312], [0, -326], [90, -312], [180, -262], [246, -170], [268, -74], Object.assign([254, -24], { corner: true }), ...Array.from({ length: 5 }, (_, i) => [X(n - (i + 1) * n / 6), Y(n - (i + 1) * n / 6)])])
    r(c, dome); within(dome, () => {
      if (kind === 0) { each(n, i => { if (i % 2) r(c2, [['M', X(i), 20], ['C', X(i) * 1.04, -150, X(i) * .72, -270, X(i) * .3, -330], ['L', X(i + 1) * .3, -330], ['C', X(i + 1) * .72, -270, X(i + 1) * 1.04, -150, X(i + 1), 20], ['Z']]); else { const u = (X(i) + X(i + 1)) / 2; if (Math.abs(u) < 190) r('Y', E(u * .98, -128, 13 + 12 * (1 - Math.abs(u) / 262) - (Math.abs(u) > 60 ? 4 : 0), 33, u * .05)); if (Math.abs(u) < 190) r('Y', E(u * .86, -205, 11 + 6 * (1 - Math.abs(u) / 262), 17, u * .08)) } }); r(c3, B('-110,-340! -96,-278 -50,-254 0,-248 50,-254 96,-278 110,-340!')) }
      if (kind === 1) { r(c2, B('-300,-150! -170,-112 0,-100 170,-112 300,-150! 300,40! -300,40!')); each(5, i => r('S', E([-130, 0, 130, -66, 70][i], [-190, -170, -190, -262, -262][i], [34, 40, 34, 26, 26][i]))) }
      if (kind === 3) { r(c2, B('-300,-230! -150,-190 0,-178 150,-190 300,-230! 300,40! -300,40!')); at('dots', 0, 0, 1, 0, () => each(3, i => r(c3, E(-116 + i * 116, i % 2 ? -116 : -122, 36)))) }
      if (kind === 2) { each(5, i => { const a0 = -90 + (i - 2) * 36; r(c2, B([pol(0, -150, 50, a0), pol(0, -150, 100, a0 - 13), pol(0, -150, 140, a0 - 9), pol(0, -150, 150, a0), pol(0, -150, 140, a0 + 9), pol(0, -150, 100, a0 + 13)])) }); r(c2, B('-300,-90! -150,-66 0,-60 150,-66 300,-90! 300,40! -300,40!')) } }); ink(dome)
    // The lobes of the rim turn away with the bell: shorter to the sides and drawn in under it.
    // The last one on each side closes the corner of the bell and is narrower.
    each(n, i => { const e0 = i === 0, e1 = i === n - 1, a = e0 ? -267 : X(i), b = e1 ? 267 : X(i + 1), ya = e0 ? -64 : Y(i) - 22, yb = e1 ? -64 : Y(i + 1) - 22, m = (ya + yb) / 2 + 22, s = (a + b) / 2 / 252, h = e0 || e1 ? 32 : 38 - 14 * s * s, g = (e0 || e1 ? -14 : -34) * s ** 3
      r(i % 2 ? c : c3, [['M', a, ya], ['C', a + (b - a) * .3, m - 34, a + (b - a) * .7, m - 34, b, yb], ['C', b + 2 + g * .5, yb + h + 14, a + (b - a) * .72 + g, m + h + 2, (a + b) / 2 + g, m + h], ['C', a + (b - a) * .28 + g, m + h + 2, a - 2 + g * .5, ya + h + 14, a, ya], ['Z']]) })
  })
  pen(5, () => { jelly('far', 1240, 250, .64, 12, 'M', 'Y', 'P', { n: 6, kind: 2, w: [50, 60, 50, 36, 5], nf: 3, arms: ['-88,-84 -112,110 -90,230 -120,360', '88,-84 104,110 80,230 100,400'], hair: ['-214,0 -226,110 -196,210 -210,330', '222,0 236,110 206,220 230,350', '0,-84 -6,110 8,230 -10,340'] }) })
  reef('sardine', 934, 376, .48, -6, 'O', 'O')
  bold(() => jelly('second', 1160, 850, .9, -8, 'O', 'Y', 'R', { n: 7, kind: 1, w: [46, 52, 44, 32, 4], nf: 4, vk: 1.35, arms: ['~-194,-84 -232,120 -214,260 -250,390 -236,500', '~194,-84 232,110 212,240 246,370 226,480', '-88,-84 -112,150 -92,310 -118,460 -96,620', '88,-84 110,130 90,280 118,420 100,550'] }), 2)
  bold(() => jelly('big', 470, 490, 1.34, 5, 'P', 'L', 'Y', { n: 9, arms: ['~-196,-84 -236,130 -218,270 -256,400 -238,540', '~196,-84 234,120 214,230 238,330 220,440', '-100,-84 -134,170 -108,330 -132,490 -108,660', '96,-84 122,150 104,290 130,430 108,570'], cols: 'YLYL', mid: '4,-84 -2,170 10,330 -8,480 4,640', w: [40, 48, 42, 32, 4], nf: 5 }), 2.5)
  pen(5, () => {jelly('low', 812, 1292, .5, 8, 'Y', 'O', 'P', { n: 6, kind: 3, vk: 1.9, arms: ['~-150,-84 -186,90 -156,190 -190,300', '~150,-84 176,90 146,190 170,270', '~0,-84 -14,110 14,200 -4,300'] }) })
  // Bubbles rise in three trails, small below and larger above; little fish pass between the bells.
  // K: those in the mint shafts of light.
  for (const [x, y, q, c] of [[176, 1372, 17], [138, 1328, 21], [170, 1276, 21], [44, 1290, 25, 'K'], [862, 1092, 17, 'K'], [888, 1040, 21, 'K'], [850, 986, 23, 'K'], [876, 918, 26, 'K'], [1420, 1400, 17], [1456, 1352, 21], [1436, 1290, 25], [1010, 60, 24], [112, 196, 26, 'K'], [150, 138, 20, 'K']]) bubble(x, y, q, c)
  reef('sardine', 880, 190, .66, -14, 'O', 'O'); reef('sardine', 966, 282, .46, -9, 'O', 'O'); reef('damsel', 336, 1424, .78, -8, 'O', 'Y', 'P'); reef('damsel', 530, 1352, .56, -14, 'Y', 'Y', 'P')
}),
scene('manta', 'Manta Flight', () => {
  bg('U', 4); pen(4, () => { r('K', P('330,-10 520,-10 300,1510 -160,1510')); r('K', P('760,-10 900,-10 960,1510 620,1510')); r('K', P('1090,-10 1240,-10 1480,1510 1180,1510')) })
  // A plan with the head towards y > 0; the wings are lifted by z and the whole is seen from in front and above.
  const manta = (name, X, Y, k, yaw, roll, elev, lift, tailway, big) => at(name, 0, 0, 1, 0, () => { const [cy, sy, cr, sr, ce, se] = [yaw, roll, elev].flatMap(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)])
    const M = (x, y, dz = 0) => { const u = Math.abs(x) / 640, z0 = lift * (u * u * 1.5 - u ** 4 * .75) + dz, x1 = x * cr - z0 * sr, z = x * sr + z0 * cr, a = x1 * cy - y * sy, b = x1 * sy + y * cy; return [X + k * a, Y + k * (b * se - z * ce)] }
    const S = (t, s = 1, dz = 0) => bend(B(t), (x, y) => M(x * s, y, dz), 40), I = (t, w = 4) => [1, -1].forEach(s => ink(bend(O(t), (x, y) => M(x * s, y), 40), w)), w = big ? 20 : 14
    const half = '0,236 60,234 112,222! 140,206 172,190 220,176 300,160 390,126 480,68 560,-10 612,-90 640,-170! 570,-120 480,-92 390,-86 300,-104 226,-150 170,-204 116,-246 60,-268', h = half.split(' '), body = bend(B([...h, '0,-272', ...h.slice(1).reverse().map(q => '-' + q)].join(' ')), M, 40)
    const lobe = s => S('104,214! 92,262 82,320 92,368 122,372 150,334 164,280 176,226 176,186! 140,190', s)
        for (const s of [1, -1]) { const p = S('0,-230! 176,-170! 206,-206 208,-236 184,-262 140,-284 90,-300 46,-300 10,-288!', s); ink(p, w); r('E', p) }
    I('130,-258 154,-262 176,-252'); { const T = LIMB(tailway, [27 * k, 14 * k, 10 * k, 7 * k, 4], 50); ink(T, 18); r('E', T, 0) }
    // Under the front edge hangs the lower jaw; between it and the lip the mouth stands open.
    const jaw = [...Array.from({ length: 13 }, (_, i) => { const x = -124 + i * 248 / 12; return M(x, 222 + 6 * (1 - (x / 124) ** 2), -132 * Math.sqrt(Math.max(0, 1 - (x / 126) ** 2))) })], gap = [...Array.from({ length: 13 }, (_, i) => { const x = -112 + i * 224 / 12; return M(x, 226 + 6 * (1 - (x / 112) ** 2), -62 * Math.sqrt(Math.max(0, 1 - (x / 113) ** 2))) })]
    const chin = [...O(jaw), ['L', ...M(60, 150)], ['L', ...M(-60, 150)], ['Z']], maw = [...O(gap), ['L', ...M(60, 180)], ['L', ...M(-60, 180)], ['Z']]
    if (big) { ink(chin, w); r('S', chin); r('L', maw, 5) }
    halo([body, lobe(1), lobe(-1)], w); joinOA('E', [body]); at('horn', 0, 0, 1, 0, () => { for (const s of [1, -1]) r('L', lobe(s), 7) })
    if (big) within(body, () => { for (const s of [1, -1]) { r('S', S('62,64 100,104 190,112 290,86 400,14! 300,20 210,0 130,2 74,26', s)); r('L', S('640,-170! 560,-84 480,-54 390,-48 300,-66 220,-112 160,-164 120,-236! 120,-400! 700,-400!', s)) } })
    if (big) { I('30,-20 40,-90 30,-170'); I('420,90 470,40 510,-10'); I('470,70 530,10 570,-60'); I('330,110 390,80 430,40'); I('112,250 108,300 112,340');
      for (const [x, y, a, b] of [[0, 62, 17, 13], [0, 132, 14, 11], [-74, -44, 17, 13], [80, -36, 16, 12], [-146, -84, 14, 11], [154, -78, 15, 12], [-222, -52, 15, 11], [230, -50, 14, 11], [-70, -128, 14, 11], [84, -136, 13, 10]]) r('L', bend(E(x, y, a * 1.5, b * 1.5), (x, y) => M(x, y)), 4) }
    for (const s of [1, -1]) { const e = M(s * 150, 160, 6); pupil(...e, big ? 17 : 8) }
  })
  land('L', '-10,1150 120,1090 260,1120 420,1220 640,1290 860,1300 1060,1230 1240,1130 1380,1100 1510,1160', 1530, 4)
  manta('manta', 730, 640, 1.07, 9, -3, 56, 290, '768,440 778,340 812,240 900,170 1030,140 1160,120 1290,60', true)
  land('S', '-10,1410 200,1380 500,1440 900,1460 1200,1390 1510,1410')
  reefB('damsel', 586, 1096, [-.95, .95], -8, 'O', 'Y', 'S'); reefB('damsel', 240, 1010, 1.3, 6, 'O', 'Y', 'S'); reefB('tang', 424, 1322, 1.05, -8, 'Y', 'R', 'O')
  seafan(1330, 1530, 1.3, 'R', 5); table(1000, 1540, [[0, -204, 118], [0, -108, 158]], 'Y', 'O'); tubes('Y', 'O', [[110, 1540, 90, 1290, 48], [206, 1540, 232, 1370, 42]]); dome(420, 1540, 270, 150, 'M'); barrel(700, 1540, 170, 170, 'R', 'Y')
  r('E', B('486,1540! 504,1462 584,1420 668,1462 690,1540!')); r('E', B('764,1540! 780,1486 818,1456 868,1484 888,1540!'))

  bubble(1452, 930, 28); bubble(1424, 846, 21); bubble(90, 760, 26); bubble(140, 690, 21); bubble(420, 100, 26); bubble(480, 50, 20)
}),
scene('clownfish', 'Clownfish at Home', () => {
  bg('K', 4); pen(4, () => { r('M', B('-20,-20! 1520,-20! 1520,72! 1380,56 1220,82 1000,58 780,84 560,56 340,80 150,58 -20,76!')); for (const t of ['80,30 150,20 220,34', '420,38 500,24 580,36', '880,34 950,22 1020,36', '1260,38 1330,26 1400,38']) ink(O(t), 4); land('M', '-10,1230 110,1220 220,1345 750,1360 1280,1345 1390,1220 1510,1230') })
  land('S', '-10,1400 400,1370 1100,1400 1510,1360')
  // A fin in one outline that widens out of the body: a pale hem, the web inside it, rays from the root.
  const web = (hem, inner, rays) => { r('Y', B(hem)); const S = B(inner); r('O', S); short(S, () => { for (const t of rays) ink(O(t), 4) }, 15) }
  const clown = (name, x, y, k, a, f, small) => at(name, x, y, [k * f, k], a, () => {
    const fin = (hem, inner, rays) => small ? (r('O', B(hem)), short(B(hem), () => { for (const t of rays) ink(O(t), 4) }, 22)) : web(hem, inner, rays)
    // The tail opens like a fan out of its stalk.
    fin('236,-46! 290,-58 340,-98 396,-116 436,-88 452,-40 456,0 452,40 436,88 396,116 340,98 290,58 236,46!', '236,-44! 290,-50 340,-82 386,-94 412,-74 424,-36 427,0 424,36 412,74 386,94 340,82 290,50 236,44!', small ? ['290,-26 340,-44 400,-64', '290,0 350,0 416,0', '290,26 340,44 400,64'] : ['284,-32 334,-56 388,-78', '288,-20 340,-34 404,-46', '290,-6 350,-10 412,-14', '290,8 350,12 412,16', '288,22 340,36 404,48', '284,34 334,58 388,80'])
    // One long fin along the back: spines in front, a dip, then the soft rounded part.
    fin('-206,-120! -176,-184 -128,-222 -66,-232 -6,-216 44,-196 92,-214 146,-244 200,-240 236,-206 244,-150 226,-106 190,-80!', '-196,-120! -164,-172 -120,-200 -66,-208 -10,-192 44,-170 96,-188 150,-217 192,-214 214,-188 218,-148 206,-112 184,-80!', small ? ['-130,-150 -116,-190', '-50,-166 -40,-200', '120,-150 144,-200', '170,-120 200,-170'] : ['-146,-140 -130,-186', '-104,-150 -92,-196', '-60,-158 -50,-200', '-16,-162 -6,-188', '76,-150 92,-180', '112,-140 136,-200', '142,-126 176,-196', '168,-112 206,-164'])
    // Below: the anal fin, the mate of the soft part, and a slim belly fin that trails backwards.
    fin('60,140! 84,196 124,234 176,236 214,204 228,150 214,100 190,76!', '70,140! 92,182 128,208 170,210 196,186 204,148 196,108 180,76!', small ? ['104,140 126,200', '150,120 180,184'] : ['92,146 112,190', '122,136 146,196', '150,122 178,186'])
    fin('-164,130! -160,186 -136,236 -94,270 -44,272! -36,226 -46,180 -62,146!', '-150,130! -146,178 -124,218 -92,244 -62,246! -58,216 -64,180 -78,146!', small ? ['-124,160 -104,216 -76,246'] : ['-128,160 -118,200 -94,230', '-102,160 -92,196 -76,226'])
    const body = B('-334,24 -318,-34 -262,-98 -170,-144 -50,-166 80,-150 176,-104 244,-56 300,-46! 308,0 300,46! 244,56 176,106 80,146 -50,164 -170,146 -262,104 -316,62'); r('O', body)
    const bands = [[[-150, -200], [-118, -90], [-112, 0], [-118, 90], [-160, 200]], [[104, -200], [112, -100], [92, 0], [112, 100], [104, 200]], [[246, -140], [254, 0], [246, 140]]], wide = [44, 42, 17]
    within(body, () => bands.forEach((b, i) => { const side = w => b.map(([x, y], j) => Object.assign([x + w, y], { corner: j === 0 || j === b.length - 1 })), S = w => B([...side(-w), ...side(w).reverse()]); r('S', S(wide[i])) })); ink(body)
    if (!small) for (const [u, v] of [[-30, -122], [10, -118], [-46, -84], [-6, -80], [34, -84], [176, -58], [194, -24], [176, 10], [194, 44], [-20, 122], [20, 126]]) ink(O([[u + 10, v - 15], [u - 6, v - 8], [u - 10, v], [u - 6, v + 8], [u + 10, v + 15]]), 4)
    // The breast fin beats behind the gill, clear of the middle band.
    fin('-70,16! -46,-10 -14,-46 20,-56 48,-32 60,12 56,58 34,92 0,100 -34,76 -66,50!', '-70,18! -44,-2 -14,-32 12,-38 30,-20 39,14 36,52 22,76 0,80 -30,66 -66,48!', small ? ['-26,14 16,-14', '-26,26 30,26', '-26,38 12,66'] : ['-40,16 -16,0 8,-20', '-40,24 -10,16 24,6', '-40,33 -8,34 24,34', '-40,41 -14,48 12,60'])
    ink(O('-190,-70 -176,0 -192,74'), 4); if (small) pupil(-244, -24, 27); else { at('look', -248, -24, 1, 0, () => r('S', E(0, 0, 37))); pupil(-250, -24, 18) } ink(O('-326,44 -298,56 -266,48'), 5); ink(O('-266,48 -256,44 -252,36'), 5); ink(O('-284,-70 -250,-80 -216,-66'), 4) })
  // Tentacles as a mass: two rows, the rear ones in the gaps of the front ones, each tapering to a neck with a bulb at its tip;
  // the current bends them all the same way, and they fan out from the middle.
  const arms = (name, y0, list) => at(name, 0, 0, 1, 0, () => list.forEach(([x, l, c, c2, lean = 0, k = 1], i) => { const fan = (x - 750) * .0009 * l + lean, s = l * .07 + 6, t = EVEN([[x, y0], [x + fan * .2 - s, y0 - l * .34], [x + fan * .62 + s * .7, y0 - l * .7], [x + fan + s * 1.6, y0 - l]], 30), e = t[30], d = Math.atan2(e[1] - t[27][1], e[0] - t[27][0]) * 180 / Math.PI, w = l > 260 ? [54, 51, 47, 43, 39, 35, 32, 29, 26, 24, 24, 31, 33] : [54, 50, 45, 40, 35, 30, 26, 26, 33, 33], S = LIMB(t, w.map(q => q * k), 30)
    r(c, S); within(S, () => at('tip', ...e, 1, d, () => r(c2, B('-44,-60! -36,-16 -36,16 -44,60! 80,60! 80,-60!')))); ink(S) }))
  at('lift', 0, -70, 1, 0, () => { pen(6, () => arms('sway', 1340, [[240, 500, 'L', 'P'], [1260, 480, 'L', 'P', -90], [340, 690, 'R', 'Y'], [1160, 590, 'R', 'Y', -30], [440, 420, 'L', 'P', -30], [540, 420, 'R', 'Y'], [960, 480, 'L', 'P', 10], [640, 380, 'L', 'P'], [860, 430, 'R', 'Y'], [750, 360, 'L', 'P'], [1060, 420, 'L', 'P', 10]]))
  bold(() => clown('fish', 760, 608, 1.5, -7, 1, false), 5)
  bold(() => clown('kid', 1204, 972, .64, 4, -1, true), 3)
  at('front', 0, 0, 1, 0, () => { arms('near', 1350, [[246, 320, 'P', 'R'], [1270, 200, 'P', 'R', -20], [336, 400, 'P', 'R'], [1180, 150, 'P', 'R', -10], [424, 290, 'P', 'R'], [1090, 180, 'P', 'R', -10], [512, 340, 'P', 'R'], [998, 160, 'P', 'R'], [608, 250, 'P', 'R'], [906, 250, 'P', 'R'], [704, 320, 'P', 'R'], [804, 210, 'P', 'R']])
    // A soft column with folds under the frilled rim; its foot spreads over a rock.
    at('seat', 0, 0, 1, 0, () => r('L', B('-20,1610! 40,1530 130,1466 300,1440 750,1430 1200,1440 1370,1466 1460,1530 1520,1610!')))
    const foot = B('236,1330! 218,1380 226,1420 180,1460 120,1484 130,1510 230,1506 330,1522 450,1508 590,1526 750,1512 900,1526 1040,1508 1170,1522 1270,1506 1370,1510 1380,1484 1320,1460 1274,1420 1282,1380 1264,1330!'); r('B', foot)
    within(foot, () => { each(4, i => { const d = (i - 1.5) / 1.5, x = 750 + d * 400, s = d * 90; r('O', B([[x - 36, 1290], [x - 40 + s * .1, 1390], [x - 54 + s * .5, 1450], [x - 92 + s, 1540], [x + 92 + s, 1540], [x + 54 + s * .5, 1450], [x + 40 + s * .1, 1390], [x + 36, 1290]].map((p, j) => Object.assign(p, { corner: [0, 3, 4, 7].includes(j) })))) })
      each(3, i => { const d = (i - 1) / 1.5, x = 750 + d * 400, s = d * 90; for (const k of [-1, 1]) ink(O([[x + k * 26, 1392], [x + k * 30 + s * .3, 1440], [x + k * 44 + s * .8, 1488]]), 4) }) }); ink(foot)
    at('brim', 0, 0, 1, 0, () => r('Y', B('150,1340! 170,1300 240,1288 320,1320 410,1284 500,1318 600,1286 700,1322 800,1288 900,1320 1000,1284 1090,1320 1180,1288 1300,1296 1350,1340! 1330,1384 1250,1400 1160,1376 1060,1404 960,1378 850,1406 750,1380 640,1406 540,1378 440,1404 340,1376 250,1400 170,1384')))
    r('S', B('-20,1620! -20,1560! 40,1530 110,1550 150,1620!')); r('S', B('1340,1620! 1380,1560 1450,1535 1520,1555! 1520,1620!')) }) })
  bubble(170, 330, 34); bubble(230, 240, 24); bubble(130, 200, 22); bubble(1340, 200, 30); bubble(1446, 284, 22)
}),
scene('angelfish', 'Angelfish Curtain', () => {
  bg('K', 4)
  // Eelgrass bending in the current, in three depths.
  const grass = (c, t, w) => { r(c, RIB(EVEN(t, 24), w, 8, .03)); RIBS(EVEN(t, 24), .03, .97, 10) }
  pen(4, () => { for (const [c, t] of [['M', '100,1530 140,1150 100,760 150,380 260,-60'], ['M', '700,1530 750,1180 610,800 540,400 690,-60'], ['M', '1020,1530 1078,1160 1072,980 1010,740 1096,420 1040,-60'], ['M', '1440,1530 1420,1250 1458,1000 1474,780 1424,380 1450,-60']]) grass(c, t, [30, 36, 34, 30, 26]) })
  pen(5, () => { for (const [c, t, w] of [['G', '230,1530 280,1230 176,900 226,520 130,240 190,-60', 46], ['G', '0,1530 20,1200 -20,900 30,600', 40], ['G', '1330,1530 1310,1300 1262,1100 1180,840 1290,500 1210,200 1290,-60', 48], ['G', '1480,1530 1520,1200 1450,980 1494,760', 40], ['G', '930,1530 880,1240 900,980 900,560 840,240 900,-60', 42]]) grass(c, t, [w * .8, w, w * .96, w * .86, w * .7, 5]) })
  land('S', '-10,1400 400,1360 900,1400 1510,1350')
  const angel = (x, y, k, f, a, [c, c2, c3], near) => at('angel', x, y, [k * f, k], a, () => {
    // The feelers first: they leave the chest under the body and thin out.
    for (const [t, w] of near ? [['-86,90 -112,190 -128,300 -90,420 -40,520', 1], ['-52,110 -66,210 -58,320 0,420 70,480', .9]] : [['-120,76 -186,150 -232,230 -240,320', 1], ['-74,100 -106,190 -118,270 -100,350', 1]]) r(c2, LIMB(t, near ? [22 * w, 15 * w, 11 * w, 8 * w, 1.5] : [26, 24, 22, 17, 6], 40))
    const out = B('-222,18 -200,-26 -160,-78 -110,-116! -60,-190 0,-300 90,-410 200,-486 286,-530! 236,-420 200,-320 184,-220 190,-120 146,-46! 214,-86 262,-140 300,-150! 312,-90 300,-40 308,4 300,48 314,96 300,162! 260,148 214,92 142,58! 192,130 188,230 206,330 244,430 296,520! 200,480 90,400 10,300 -50,200 -96,130! -150,96 -196,56'), body = B('-222,18 -196,-30 -150,-88 -80,-134 10,-150 90,-118 150,-56 176,4 150,66 90,126 10,156 -70,142 -146,98 -196,58')
    r(c2, out)
    within(out, () => { r(c3, B('-20,-560! -20,-300 20,-140! 90,-110! 84,-260 120,-420 170,-560!')); r(c3, B('-20,560! -10,320 20,140! 90,110! 90,260 130,400 180,560!')); if (near) r(c3, B('226,-200! 242,-90 236,4 242,100 226,200! 266,200! 272,0 266,-200!'))
      // The rays end before every band and before the body.
      const webs = [...out, ...B('-20,-560! -20,-300 20,-140! 90,-110! 84,-260 120,-420 170,-560!'), ...B('-20,560! -10,320 20,140! 90,110! 90,260 130,400 180,560!'), ...body, ...(near ? B('226,-200! 242,-90 236,4 242,100 226,200! 266,200! 272,0 266,-200!') : [])]
      short(webs, () => { const rays = (n, a, b) => { for (let i = 1; i < n; i++) { const u = along(a, i / n).p, v = along(b, i / n).p; ink([['M', ...mid(u, v, .06)], bow(mid(u, v, .06), mid(u, v, .9), -.05)], 4) } }; const n = near ? 9 : 6
      rays(n, '-60,-140 20,-152 100,-112 164,-40', '-10,-330 110,-450 230,-440 200,-300 190,-120'); rays(n, '-60,146 20,156 100,120 164,54', '0,330 120,440 240,440 206,320 190,130'); for (const v of [-84, -46, 4, 54, 98]) ink(L([[190, v * .5], [near ? 240 : 284, v]]), 4) }, 20) }); ink(out)
    r(c, body)
    within(body, () => { r(c3, B(near ? '-190,-160! -182,-70 -178,30 -182,160! -88,160! -72,40 -70,-60 -84,-160!' : '-176,-160! -166,-70 -162,30 -170,160! -96,160! -80,40 -82,-60 -92,-160!')); r(c3, B('6,-200! 30,-80 30,80 6,200! 78,200! 98,80 98,-80 78,-200!')); if (!near) at('snout', 0, 0, 1, 0, () => r(c, B('-260,-160! -176,-160! -166,-70 -162,30 -170,160! -260,160!'))) }); ink(body)
    if (near) short(body, () => { for (const [u, v] of [[-50, -84], [-10, -110], [-14, -64], [-14, 84], [-52, 104], [-14, 126], [122, -50], [146, -14], [122, 26], [146, 50]]) ink(O([[u + 10, v - 15], [u - 5, v - 8], [u - 9, v], [u - 5, v + 8], [u + 10, v + 15]]), 4) }, 12)
    if (near) { at('eye', -126, -24, 1, 0, () => r('S', E(0, 0, 33))); pupil(-128, -24, 14) } else pupil(-124, -24, 19); ink(O(near ? '-218,24 -206,29 -198,27' : '-218,24 -196,30 -182,24'), 5); ink(O(near ? '-50,-50 -40,-4 -50,42' : '-62,-54 -50,-4 -62,46'), 4)
    const pec = B('-30,-14! 10,-54 60,-66 96,-40 104,4 84,44 40,62 -26,40! -42,12'); r(c2, pec); short(pec, () => { for (const [u, v] of near ? [[70, -44], [88, -14], [86, 16], [62, 42]] : [[84, -22], [78, 28]]) ink(L([[near ? -6 : 16, 8 + v * .2], [u, v]]), 4) }, near ? 14 : 20) })
  bold(() => angel(1240, 1000, .68, -1, -6, ['O', 'Y', 'R'], false), 3)
  bold(() => angel(560, 690, 1.24, 1, 5, ['Y', 'S', 'L'], true), 5)
  at('sword', 0, 0, 1, 0, () => { for (const [x, y, t, w] of [[150, 1530, '150,1530 90,1400 30,1310 -40,1270', 52], [170, 1530, '170,1530 240,1420 330,1350 400,1330', 48], [160, 1530, '160,1530 130,1370 170,1230 150,1090', 56], [1380, 1530, '1380,1530 1310,1420 1250,1370 1170,1350', 54], [1390, 1530, '1390,1530 1410,1390 1380,1260 1410,1150', 64], [1400, 1530, '1400,1530 1450,1430 1520,1370 1580,1350', 46]]) { const p = EVEN(t, 20), W = LIMB(p, [8, w * .7, w, w * .9, w * .55, 2], 30); r('G', W); ink(O(p.slice(1, 16)), 5); short(W, () => { for (const u of [.36, .5, .64]) for (const s of [-1, 1]) ink(L([on(p, [1, 1], u - .06, 0), on(p, [w, w], u + .05, s * .62)]), 4) }, 12) } })
  at('mound', 0, 0, 1, 0, () => { r('B', B('30,1540! 50,1470 130,1430 220,1446 270,1540!')); r('B', B('1270,1540! 1300,1470 1380,1432 1460,1446 1520,1500! 1520,1540!')); ink(O('90,1480 140,1462 190,1480'), 4); ink(O('1340,1480 1390,1464 1440,1482'), 4) })
  at('stones', 0, 0, 1, 0, () => { r('B', B('480,1540! 500,1450 580,1400 680,1410 740,1470 750,1540!')); r('L', B('710,1540! 730,1480 810,1450 900,1470 930,1540!')); r('B', B('910,1540! 940,1450 1030,1410 1130,1440 1170,1540!')); ink(O('570,1440 620,1430 670,1450'), 4); ink(O('1000,1450 1050,1440 1090,1460'), 4) })
  bubble(420, 160, 32); bubble(480, 70, 22); bubble(962, 330, 28); bubble(990, 240, 20)
}),
scene('lionfish', 'Lionfish Display', () => {
  bg('U', 4); pen(4, () => { r('K', B('-20,-20! 1520,-20! 1520,330! 1280,250 1000,330 750,240 480,320 230,230 -20,300!')); land('M', '-10,1120 200,1000 380,1080 560,1160 900,1180 1150,1060 1330,980 1510,1060') })
  pen(5, () => { r('P', CORAL(100, 1480, -84, [0, 190, 38, [-30, 140, 31, [-24, 100, 26], [26, 110, 26]], [14, 190, 31, [-20, 110, 26], [28, 90, 26]]])); r('G', RIB('1300,1530 1260,1380 1320,1240 1280,1110', [34, 40, 34, 8], 5, .18)); r('G', RIB('1440,1530 1470,1350 1410,1200 1450,1050', [36, 44, 36, 8], 5, .18)) })
  at('lion', 790, 700, 1.3, -4, () => bold(() => {
    const W = [17, 15, 12, 3]
    each(11, i => { const x = -170 + i * 24.5, y = -96 - Math.sin(i / 10 * 3) * 22, a = -128 + i * 8.2, l = [230, 290, 335, 360, 370, 365, 350, 325, 295, 260, 215][i], t = [[x, y + 20], pol(x, y, l * .5, a), pol(x, y, l, a + 7)]; r(i % 2 ? 'S' : 'R', LIMB(t, W, 18)); each(4, j => { const u = .32 + j * .15, s = j % 2 ? 1 : -1; ink(L([on(t, W, u, s), on(t, W, u + .02, 0)]), 5) }) })
    const web = (c, c2, root, edge, n, o, rows) => { fin(c, root, edge, n, o); for (let i = 0; i < n; i++) { const a = along(root, (i + .5) / n).p, b = along(edge, (i + .5) / n).p; if (i || !c2) rows.forEach((f, j) => dot(...mid(a, b, f + (i % 2 ? .05 : 0)), 5 + j * 1.5)) } }
    fin('O', '130,-86 190,-66 240,-46', '178,-172 236,-192 290,-152 292,-90', 4, { q: .1 }); fin('O', '130,102 180,84 230,56', '160,200 220,226 280,180 284,96', 4, { q: .1 })
    web('O', 0, '284,-36 290,0 284,38', '350,-126 420,-110 452,-40 452,40 420,112 350,126', 6, { q: .06 }, [.45, .72])
    fin('OY', '-200,84 -160,112 -106,120', '-400,190 -380,290 -290,360 -180,385 -86,340', 5, { q: .42, bend: -.05 })
    const body = B('-344,44 -330,0 -280,-54 -200,-98 -80,-126 60,-118 190,-76 296,-38! 300,0 296,40! 190,86 60,124 -90,136 -220,118 -310,86'); r('S', body)
    within(body, () => { r('R', B('-262,-160! -276,-70 -290,-20 -286,40 -250,160! -180,160! -192,40 -188,-30 -184,-160!')); each(7, i => { const x = [-160, -92, -24, 46, 114, 180, 240][i], w = [36, 26, 36, 26, 34, 24, 22][i], s = [16, 10, 4, -2, -6, -8, -10][i]; r('R', B(`${x - s},-160! ${x + 14},-50 ${x + 10},50 ${x - s * .4},170! ${x + w - s * .4},170! ${x + w + 12},50 ${x + w + 14},-50 ${x + w - s},-160!`)) }) }); ink(body)
    r('O', B('-250,-70! -286,-120 -270,-176! -236,-140 -214,-92!')); at('eye', -240, -24, 1, 0, () => { r('S', E(0, 0, 32)); pupil(-2, 0, 14) }); ink(O('-340,56 -310,68 -290,62'), 5); r('O', B('-300,84! -316,130 -300,164! -276,130 -272,96!'))
    web('YO', 1, '-112,10 -84,48 -116,94', '0,-52 74,-20 122,42 140,112 126,184 78,244 0,282 -90,292', 7, { q: .3, bend: 0, side: 0 }, [.42, .64])
    r('R', B('-152,16 -128,-4 -98,4 -78,30 -78,68 -98,98 -130,98 -154,64')); ink(L('-134,42 -98,28'), 4); ink(L('-134,56 -98,66'), 4)
  }, 4))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1430 500,1400 1000,1440 1510,1400')
    table(300, 1530, [[-60, -120, 150], [80, -210, 130]], 'O', 'Y'); dome(560, 1540, 280, 170, 'P'); tubes('R', 'Y', [[740, 1540, 726, 1350, 42], [820, 1540, 836, 1410, 38]]); r('O', B('880,1540! 910,1450 1000,1400 1110,1420 1200,1470 1230,1540!')); ink(O('950,1470 990,1450 1030,1460'), 4)
    at('fan', 1060, 1430, .92, 6, () => { const f = B('-20,10! -100,-60 -130,-150 -70,-230 20,-250 110,-220 140,-130 90,-50 20,10!'); r('P', f); within(f, () => each(5, i => ink(bowline(0, 0, 320, -140 + i * 25, (i - 2) * .04), 5))); ink(f) })
    each(5, i => r(i % 2 ? 'Y' : 'G', PET(1330 + i * 26, 1530, -120 + i * 14, 0, i % 2 ? 130 : 180, 54, .4))) })
  reef('damsel', 150, 640, .85, 6, 'Y', 'O', 'S'); reef('butterfly', 170, 830, .9, 4, 'Y', 'O', 'P'); bubble(120, 480, 32); bubble(180, 390, 24); bubble(110, 330, 20); bubble(1400, 190, 32); bubble(1330, 110, 22)
}),
scene('puffer', 'Puffed-up Puffer', () => {
  bg('K', 4); pen(4, () => { r('M', B('-20,-20! 1520,-20! 1520,70! 1360,56 1200,80 1000,58 800,82 580,56 360,78 170,54 -20,72!')); for (const t of ['100,30 170,18 240,32', '500,36 580,22 660,34', '960,32 1030,20 1100,34', '1300,34 1370,22 1440,36']) ink(O(t), 4); land('M', '-10,1200 130,1160 300,1250 560,1290 900,1280 1140,1230 1330,1150 1510,1210') })
  pen(5, () => { r('G', RIB('60,1530 90,1370 30,1200 80,1000', [38, 46, 38, 8], 6, .18)); r('R', CORAL(1300, 1330, -92, [0, 90, 40, [-34, 100, 30, [-24, 80, 25], [28, 70, 25]], [14, 130, 30, [-24, 80, 25], [28, 76, 25]]])); r('G', RIB('1450,1340 1430,1250 1480,1160 1450,1060', [28, 36, 30, 7], 4, .18)) })
  at('ball', 700, 670, 1.3, 4, () => bold(() => {
    // Seen from its left side: the mouth is the foremost point, the far eye bulges over the brow, the tail is at the right.
    const A = 330, C = 296, rim = a => { const [x, y] = pol(0, 0, 1, a); return [x * A * (x > 0 ? 1.04 : .98), y * C] }
    fin('R', '436,-46 446,-4 436,36', '510,-130 570,-104 590,-20 582,70 516,104', 6, { q: .06 }); r('Y', B('270,-120! 340,-80 400,-54 446,-50! 452,-4 446,38! 390,52 330,86 270,130!')); ink(O('360,-40 372,0 358,44'), 4)
    fin('R', '104,-262 180,-240 238,-190', '150,-400 230,-416 310,-370 340,-290', 5, { q: .07 }); fin('R', '116,256 180,232 236,190', '160,370 230,380 300,336 318,270', 5, { q: .07 })
    at('fareye', 0, 0, 1, 0, () => { r('S', E(-296, -118, 52, 56)); pupil(-318, -116, 25) })
    // One skin: the outline swells into every spine, long and short, into the roots of the fins and forward into the snout.
    const spines = [[28, 96, 5], [82, 100, 6], [96, 72, -8], [109, 116, 4], [124, 84, -6], [138, 104, 6], [151, 76, -4], [221, 96, -5], [235, 84, 6], [249, 118, -4], [263, 80, 7], [277, 106, -4], [332, 98, 6]]
    const swell = a => 1 + .05 * Math.exp(-(((a - 307) / 15) ** 2)) + .05 * Math.exp(-(((a - 53) / 15) ** 2)) + .09 * Math.exp(-(((a - 175) / 13) ** 2)) + .05 * Math.exp(-(((a - 204) / 12) ** 2)), at2 = (a, h = 0) => { const p = rim(a), d = Math.atan2(p[1] / C / C, p[0] / A / A) * 180 / Math.PI; return [pol(p[0] * swell(a), p[1] * swell(a), h, d), d] }
    const line = []; let was = 0; for (const [a, l, lean] of [...spines, [361, 0, 0]]) { for (let u = was + (was ? 6.5 : 0); u < a - 6; u += 5) line.push(at2(u)[0]); if (!l) break
      const [q, d] = at2(a), n = pol(0, 0, 1, d + 90), side = (h, w, k = 0) => { const o = pol(...q, h, d + lean * k); return [o[0] + n[0] * w, o[1] + n[1] * w] }; line.push(side(-1, -25), side(l * .12, -16), side(l * .55, -8, .6), Object.assign(side(l, 0, 1), { corner: true }), side(l * .55, 8, .6), side(l * .12, 16), side(-1, 25)); was = a }
    // A dark back, a yellow flank and a pale belly.
    const body = B(line); r('Y', body); within(body, () => { r('O', B('-460,-460! -460,-176! -290,-170! -240,-156 -170,-160 -90,-172 -20,-150 60,-160 130,-126 200,-130 260,-92 330,-84 460,-40! 460,-460!')); r('S', B('-460,100! -310,104! -270,138 -216,156 -170,200 -110,182 -50,210 10,188 70,208 130,182 190,184 236,146 300,116 350,74 460,74! 460,460! -460,460!')) }); ink(body)
    // Short spines in two rings round the breast fin; each points away from the middle of the ball and is longer towards its edge.
    const cone = (c, x, y, l) => { const d = Math.atan2(y / C / C, x / A / A) * 180 / Math.PI, u = pol(x, y, 19, d + 90), w = pol(x, y, 19, d - 90), o = pol(x, y, l, d); r(c, [['M', ...u], ['C', ...pol(...u, l * .4, d - 12), ...pol(...o, -l * .3, d - 6), ...o], ['C', ...pol(...o, -l * .3, d + 6), ...pol(...w, l * .4, d + 12), ...w], ['C', ...pol(...w, -13, d), ...pol(...u, -13, d), ...u], ['Z']], 5) }
    at('thorn', 0, 0, 1, 0, () => { for (const q of [[-130, -204, 48], [-34, -192, 48], [66, -200, 48], [162, -172, 50], [230, -150, 36]]) cone('Y', ...q); for (const q of [[-138, 222, 34], [-62, 226, 42], [26, 232, 42], [112, 224, 42], [196, 200, 40]]) cone('O', ...q)
      for (const q of [[-26, -96, 42], [56, -108, 40], [214, -56, 46], [236, 24, 48], [214, 100, 46], [136, 146, 32], [6, 134, 42], [-86, 114, 44], [-176, 58, 44]]) cone('S', ...q) })
    // The near eye with its heavy lid, nostrils, the small beak between thick lips, and the gill slit before the fin.
    at('neareye', 0, 0, 1, 0, () => { ink(O([-172, -134, -94, -54, -14].map(a => { const q = pol(0, 0, 1, a); return [-146 + q[0] * 82, -62 + q[1] * 82] })), 5); r('S', E(-146, -62, 64, 64)); pupil(-160, -58, 34) })
    dot(-268, -24, 6); dot(-250, -30, 6); ink(O('-284,84 -262,74 -250,50'), 5); ink(O('-10,-34 -26,4 -28,50 -12,92'), 5)
    at('beak', 0, 0, 1, 0, () => { r('R', B('-352,-14 -326,-12 -306,6 -304,30! -298,52 -310,78 -338,84 -364,72 -376,54 -372,36! -382,18 -374,-4')); ink(O('-366,36 -340,38 -314,31'), 5) })
    at('breast', 0, 0, 1, 0, () => { fin('R', '40,-14 64,36 44,88', '100,-94 146,-76 172,-4 162,74 126,124 66,136', 7, { q: .06, side: .1 }); r('O', B('12,-20 44,-30 70,2 74,48 54,96 24,92 8,40')) })
  }, 5))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1400 400,1380 800,1420 1200,1390 1510,1420'); seafan(300, 1520, 1.02, 'P', 4); r('L', B('470,1540! 500,1410 590,1350 720,1340 830,1390 870,1540!')); r('L', B('930,1540! 950,1420 1040,1330 1180,1290 1320,1310 1420,1290 1540,1310! 1540,1540!')); for (const t of ['990,1384 1010,1420 996,1452', '1180,1290 1210,1340', '1470,1326 1456,1350 1466,1376', '560,1390 590,1376 630,1380']) ink(O(t), 4); each(5, i => r(i % 2 ? 'G' : 'M', PET(1130 + i * 22, 1540, -118 + i * 14, 0, i % 2 ? 130 : 180, 52, .4))); barrel(1360, 1545, 130, 140, 'O', 'R', 3)
    at('star', 700, 1400, 1, 8, () => { r('R', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 40 : 98, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 70, -90 + i * 72)]), 4)) }) })
  reef('tang', 152, 168, .86, 4, 'P', 'O', 'S'); bubble(66, 540, 34); bubble(70, 390, 24); bubble(150, 350, 22); bubble(1336, 330, 30); bubble(1396, 240, 22); bubble(1430, 440, 28)
}),
scene('hermitcrab', 'Hermit Crab Stroll', () => {
  bg('K', 4); pen(5, () => { r('Y', E(210, 230, 120)); r('S', warp(BANK(0), (x, y) => [650 + x * 1.15, 180 + y * 1.15])); ink(O('574,134 604,98 648,100'), 4); ink(O('700,130 730,118 756,140'), 4); land('U', '-10,884 1510,874'); for (const [x, y] of []) ink(O([[x - 60, y], [x, y - 14], [x + 60, y]]), 4)
    // Sea stacks on the horizon.
    r('B', B('-20,930! -20,620! 24,578! 66,596! 96,570 134,596! 150,660! 200,700! 230,760! 300,930! 90,940')); r('M', B('286,920! 262,740! 268,690! 284,640 316,632! 330,672! 352,700! 372,920! 330,926')); for (const t of ['66,596 58,660 76,704']) ink(L(t), 4)
    r('Y', E(1000, 800, 2), 0) })
  land('S', '-10,1004 260,998 520,992 760,960 1000,944 1510,960')
  at('grass', 1432, 1146, 1, 0, () => { for (const [x, a, l, w] of [[-60, -104, 124, 34], [70, -58, 150, 34], [-24, -90, 150, 38], [44, -70, 186, 38], [10, -82, 160, 36]]) { const p = pol(x * .8, 20, l, a), m = pol(x * .8, 20, l * .55, a + (a + 80) * -.35); r('M', B([Object.assign([x * .8 - w * .62, 20], { corner: true }), [m[0] - w * .5, m[1]], Object.assign(p, { corner: true }), [m[0] + w * .5, m[1]], Object.assign([x * .8 + w * .62, 20], { corner: true })])) }
    at('hummock', 0, 0, 1, 0, () => { r('B', B('-128,58! -140,6 -104,-34 -40,-44! 20,-62 90,-50 200,-60! 200,64! 60,72 -50,70')); ink(O('-40,-44 -22,-8 -34,28'), 4); ink(O('30,8 60,20 74,44'), 4) }) })
  const seg = (c, x, y, u, v, a, b) => { const d = Math.atan2(v - y, u - x) * 180 / Math.PI, l = Math.hypot(u - x, v - y); at('seg', x, y, 1, d, () => { r(c, B(`${-a * .7},0 ${-a * .2},${-a * .9} ${l * .35},${-(a + b) * .56} ${l * .85},${-b * 1.05} ${l + b * .5},${-b * .3} ${l + b * .5},${b * .4} ${l * .85},${b} ${l * .35},${(a + b) * .5} ${-a * .2},${a * .85}`)); ink(O([[l * .82, -b * .46], [l * .78, 0], [l * .82, b * .42]]), 4) }) }
  const walk = (x, y, u, v, p, q, w) => { const d = Math.atan2(q - v, p - u) * 180 / Math.PI, l = Math.hypot(p - u, q - v); at('toe', u, v, 1, d, () => { r('O', B(`${-w * .5},0 ${-w * .1},${-w * .85} ${l * .4},${-w * .7} ${l},0! ${l * .4},${w * .4} ${-w * .1},${w * .8}`)); ink(O([[l * .3, -w * .3], [l * .5, -w * .2], [l * .7, -w * .1]]), 4) }); seg('R', x, y, u, v, w * 1.15, w) }
  at('all', 34, 0, 1, 0, () => bold(() => {
    at('shell', 1006, 800, 1.34, 34, () => {
      const wh = [[4, -470, 34, 38], [2, -412, 76, 58], [0, -330, 134, 84], [0, -218, 204, 120], [0, -36, 292, 206]]
      wh.forEach(([x, y, a, b], i) => { const S = E(x, y, a, b, -9), next = wh[i + 1] ? E(...wh[i + 1], -9) : []; r('OYPYP'[i], S); within(S, () => { if (i < 2) return; const k = b * .2, c = (s, q) => [[x - a * 1.1, y + k * (s - 1.7)], [x - a * .5, y + k * (s - .6)], [x, y + k * (s - .5)], [x + a * .5, y + k * (s - 1.3)], [x + a * 1.1, y + k * (s - 2.9)]].map(([u, v], j) => Object.assign([u, v + q], { corner: j === 0 || j === 4 }))
        const belt = i > 3 ? B([...c(1.4, 0), ...c(1.4, k * 1.8).reverse()]) : []; if (i > 3) r('M', belt); short([...S, ...next, ...belt], () => { if (i === 4) for (const u of [-.3, -.04, .22, .46, .7]) ink(O([[x + a * u * 1.1, y + b * (.56 - u * .24)], [x + a * u * 1.05, y + b * (.66 - u * .24)], [x + a * u * .96, y + b * (.8 - u * .24)]]), 4)
        each(i === 4 ? 6 : 4, j => { const u = -.5 + j * (i === 4 ? .24 : .34); ink(O([[x + a * u * .8, y - b], [x + a * u * 1.02, y - b * .62], [x + a * u * 1.1, y - b * .22]]), 4) }) }, 24) }); ink(S) })
      r('M', E(-150, 40, 172, 138, 40)); r('B', E(-158, 46, 136, 104, 40))
      within(E(-158, 46, 136, 104, 40), () => { each(4, i => ink(ARC(-190, 60, 92 + i * 26, -100, 62), 5)) }); ink(E(-158, 46, 136, 104, 40)) })
    // The soft body comes out of the dark of the opening.
    const hole = warp(E(-158, 46, 136, 104, 40), (x, y) => { const f = 34 * Math.PI / 180; return [1006 + 1.34 * (x * Math.cos(f) - y * Math.sin(f)), 800 + 1.34 * (x * Math.sin(f) + y * Math.cos(f))] })
    within(hole, () => { r('Y', B('700,1000! 712,810 780,752 870,736 990,760! 1010,1000!')); ink(O('812,748 856,790 868,850'), 5) }); ink(hole)
    walk(838, 980, 1010, 1046, 1096, 1290, 34); walk(772, 1024, 896, 1120, 930, 1352, 35); walk(690, 1044, 756, 1160, 726, 1372, 35)
    // The shield of the head in plates, the stalks in front of it, between them the feelers on their short roots.
    const S = B('500,940 520,866 590,820! 640,842 694,810! 780,794 860,826 894,896 872,976 800,1040 700,1074 600,1062 526,1012'); r('O', S)
    within(S, () => { r('Y', B('440,960! 540,986 640,1006 740,1000 830,970 920,910! 920,1140! 440,1140!')); ink(O('716,790 760,866 768,930 756,997'), 5); ink(O('796,780 834,850 846,910 840,966'), 5) }); ink(S)
    ink(O('566,900 590,930 640,936 684,908'), 5)
    for (const t of ['526,838 460,776 432,680 390,560 290,444 140,396', '500,884 428,822 388,724 330,626 240,566 144,560']) ink(LIMB(EVEN(t, 30), [6, 5, 4, 1.6], 34), 1, true)
    at('socket', 0, 0, 1, 0, () => { r('Y', E(530, 846, 19)); r('Y', E(506, 892, 19)) })
    for (const [x, y, u, v] of [[578, 862, 524, 734], [704, 846, 734, 704]]) { r('R', LIMB([[x, y], mid([x, y], [u, v]), [u, v]], [22, 18, 20], 8)); r('S', E(u, v - 26, 52)); pupil(u - 10, v - 24, 26) }
    seg('R', 600, 1036, 512, 1130, 37, 35); at('small', 504, 1140, .74, 116, () => claw('R', 'O', 10))
    seg('R', 580, 990, 450, 1050, 46, 44); seg('O', 452, 1052, 380, 960, 48, 44); at('big', 372, 950, [1.06, -1.06], 200, () => { claw('R', 'O', 12); at('wart', 0, 0, 1, 0, () => { for (const [x, y, q] of [[66, 34, 17], [116, -30, 16], [136, 60, 19]]) r('Y', E(x, y, q), 4) }) })
  }, 5))
  at('sand', 0, 0, 1, 0, () => { fanB(170, 1300, .54, -16, 'YP', 'O')
    at('star', 1286, 1316, .84, 14, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => { ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4) }) })
    at('pebble', 0, 0, 1, 0, () => each(3, i => r('B', E([1040, 1106, 858][i], [1376, 1346, 1376][i], [30, 24, 28][i], [21, 18, 20][i], -10)))); each(4, i => dot([60, 330, 300, 1190][i], [1150, 1200, 1236, 1200][i], 5)); ink(O('60,1100 130,1086 200,1100'), 4); ink(O('1130,1112 1200,1108 1270,1094'), 4); pen(5, () => { r('M', [...billowOA('-60,1438 300,1450 700,1432 1100,1448 1560,1430', 13, .24), ['L', 1560, 1540], ['L', -60, 1540], ['Z']]); land('U', '-20,1484 200,1474 480,1486 800,1472 1150,1486 1520,1472') }) })
  gullsOA([[1010, 120, .9], [900, 64, .7]])
}),
scene('crab', 'Crab Fiesta', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1010, 452, 80)); land('U', '-10,560 1510,560'); for (const [x, y] of [[70, 660], [560, 640], [1420, 690], [330, 700]]) ink(O([[x - 60, y], [x, y - 14], [x + 60, y]]), 4); land('G', '-20,776 200,756 430,776 700,746 860,744 1000,766 1240,764 1520,784', 960) })
  land('S', '-10,850 300,820 750,850 1200,815 1510,850')
  // Cut paper flags on a cord.
  pen(5, () => { const cord = '-20,40 250,110 750,150 1250,110 1520,40'; ink(O(cord), 6); each(6, i => { const u = .035 + i * .162, a = along(cord, u).p, b = along(cord, u + .128).p, m = mid(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]), d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; at('flag', ...m, w / 200, d, () => { r('PGYLRO'[i], [['M', -100, 0], ['L', 100, 0], ['L', 100, 120], ...[3, 2, 1, 0].map(k => ['C', -50 + k * 50, 158, -100 + k * 50, 158, -100 + k * 50, 120]), ['Z']]); const cut = (c, sh) => at('cut', 0, 0, 1, 0, () => r(c, sh)); if (i === 5) cut('S', E(-50, 62, 26)); else if (i % 2) { each(6, k => r('S', PET(0, 72, k * 60, 16, 56, 32))); cut('Y', E(0, 72, 19)); cut('Y', E(-74, 32, 18)); cut('Y', E(74, 32, 18)) } else { r('S', P('0,14 38,66 0,118 -38,66')); if (i) for (const s of [-1, 1]) cut('P', P([[s * 70, 30], [s * 92, 64], [s * 70, 98], [s * 48, 64]])) } }) }) })
  pen(4, () => bank('S', 520, 470, .8, 0)); gullsOA([[760, 440, .9], [860, 500, .65]])
  at('crab', 776, 1000, 1.0, -7, () => bold(() => {
    // The pincer points up and holds the handle of a maraca between its two fingers; the head of the maraca is above the tips.
    const maraca = c => at('maraca', 0, -188, 1, 0, () => { r('L', RR(-27, -190, 54, 314, 26)); r('P', RR(-38, -196, 76, 46, 16)); const M = E(0, -272, 76, 92); r(c, M); within(M, () => { r('S', B('-120,-312! -60,-292 0,-286 60,-292 120,-312! 120,-252! 60,-232 0,-226 -60,-232 -120,-252!')); each(4, i => dot(-42 + i * 28, -324 - (i % 3 ? 8 : 0), 5)) }); ink(M) })
    const grip = c => { r('R', B('-34,34! -86,-6 -112,-66 -110,-120! -50,-134 0,-150! 4,-200 0,-260 6,-316! 72,-306 118,-246 128,-170 116,-80 82,-10 34,34!')); maraca(c); r('O', B('-112,-92! -134,-150 -132,-214 -104,-268 -50,-298 10,-300 52,-264! 14,-258 -10,-242 -16,-206 -18,-160 -28,-108! -70,-84')); ink(O('78,-256 94,-214 96,-170'), 4); ink(O('-78,-246 -100,-210 -104,-170'), 4); at('wart', 0, 0, 1, 0, () => { for (const [x, y, q] of [[78, -108, 20], [50, -48, 21], [-30, -26, 20]]) r('Y', E(x, y, q), 4) }) }
    // Arm: two segments, each narrow at its root and broad at its end, the elbow a clear bend.
    const arm = (a, b, w) => { const seg = (p, q, u, v) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; at('arm', ...p, 1, d, () => { r('O', B(`-10,${-u}! ${l * .5},${-(u + v) * .54} ${l * .92},${-v}! ${l + v * .5},${-v * .5} ${l + v * .5},${v * .5} ${l * .92},${v}! ${l * .5},${(u + v) * .5} -10,${u}!`)); ink(O([[l * .86, -v * .8], [l * .8, 0], [l * .86, v * .8]]), 4) }) }; seg(b, w, 30, 42); seg(a, b, 26, 48) }
    leg('O', 'R', '-200,66 -410,120 -560,268', 32); leg('O', 'R', '-170,130 -340,218 -420,400', 32); leg('O', 'R', '-110,150 -230,268 -220,446', 30)
    leg('O', 'R', '200,66 410,120 552,238', 32); leg('O', 'R', '170,130 340,218 430,400', 32); leg('O', 'R', '110,150 230,268 220,446', 30)
    at('fourth', 0, 0, 1, 0, () => { for (const f of [1, -1]) leg('O', 'R', `${f * 44},150 ${f * 104},290 ${f * 78},446`, 28) })
    arm([-236, -36], [-394, -22], [-422, -150]); arm([232, -40], [428, -20], [510, -146])
    at('claw', -430, -178, [-.84, .84], -12, () => grip('Y')); at('claw', 524, -176, [.84, .84], 20, () => grip('G'))
    at('hat', 0, -178, .92, 4, () => { const H = P('-78,0 0,-210 78,0'); r('Y', H); within(H, () => { r('P', P('-100,-24 100,-80 100,-10 -100,46')); r('P', P('-100,-300 100,-300 100,-130 -100,-74')) }); ink(H); r('R', E(0, -216, 28)) })
    for (const f of [1, -1]) { r('O', LIMB([[f * 134, -150], [f * 142, -200], [f * 146, -240]], [24, 20, 22], 8)); r('S', E(f * 148, -272, 54)); pupil(f * 148 + 6, -268, 30) }
    const S = B('-310,-30! -296,-76! -262,-86 -244,-122! -204,-132 -176,-164! -100,-186 0,-192 100,-186 176,-164! 204,-132 244,-122! 262,-86 296,-76! 310,-30! 262,70 160,150 0,176 -160,150 -262,70'); r('R', S)
    within(S, () => { r('O', B('-340,64! -200,88 -110,68 0,100 110,68 200,88 340,64! 340,240! -340,240!')); for (const f of [1, -1]) { at('bump', 0, 0, 1, 0, () => { for (const [x, y, q] of [[126, -138, 18], [178, -112, 17], [226, -76, 18]]) r('O', E(f * x, y, q), 4) }); ink(O([[f * 262, -36], [f * 250, 0], [f * 220, 30]]), 5); for (const [x, y] of [[196, -50], [228, -26], [186, -14]]) ink(L([[f * x - 6, y - 5], [f * x + 6, y + 5]]), 5) }
      each(5, i => r(i % 2 ? 'Y' : 'P', PET(0, -104, -90 + i * 72, 16, 66, 42))); at('heart', 0, 0, 1, 0, () => r('O', E(0, -104, 18))); each(5, i => ink(O(`${-120 + i * 60 - 24},${136 - Math.abs(i - 2) * 12} ${-120 + i * 60},${124 - Math.abs(i - 2) * 12} ${-120 + i * 60 + 24},${136 - Math.abs(i - 2) * 12}`), 4)) }); ink(S)
    ink(O('-86,-6 -50,32 0,44 50,32 86,-6'), 7); ink(O('-100,-16 -86,-6 -74,-16'), 5); ink(O('74,-16 86,-6 100,-16'), 5)
  }, 5))
  at('sand', 0, 0, 1, 0, () => { 
    // One group in each corner, a shell or a drum with flowers before it; the paper has drifted together in a few places.
    const flower = (x, y, k, a, c) => at('flower', x, y, [k, k * .7], 0, () => { each(5, i => r(c, PET(0, 0, i * 72 + a, 12, 82, 68, .66))); r('Y', E(0, 0, 24)) })
    const bit = (x, y, a, c, k = 1, kind = 0) => at('bit', x, y, [k * 1.06, k * .86], 0, () => at('p', 0, 0, 1, a, () => r(c, [Q(-25, -25, 50, 50), P('-34,24 34,24 0,-36'), E(0, 0, 26), B('-60,-4! -30,-24 0,-10 30,-20 60,-34! 60,0! 30,16 0,24 -30,10 -60,30!'), STAR(0, 0, 44, 5, .5)][kind])))
    // A paper streamer, thrown down in loose waves.
    const streamer = (c, t, w = 17) => at('streamer', 0, 0, 1, 0, () => r(c, LIMB(EVEN(t, 30), [w, w, w, w, w], 40)))
    streamer('P', '-40,900 40,890 90,950 40,1030 90,1100 190,1080 250,1130'); streamer('Y', '1560,1000 1470,970 1410,1020 1440,1100 1560,1140')
    fanB(84, 1376, .56, -6, 'PL', 'Y', 1); flower(66, 1452, .95, 20, 'R'); bit(146, 1172, 24, 'G', .85, 2); bit(146, 1016, 20, 'O', 1); bit(224, 972, -16, 'Y', 1.35, 4)
    bit(508, 1466, 14, 'G', 1.12, 3); bit(676, 1404, 40, 'P', .8, 2); bit(1420, 888, 16, 'L', 1.5, 3); flower(226, 1446, 1.12, 40, 'O'); flower(1146, 1442, .95, 44, 'P'); bit(664, 1480, 10, 'Y', 1.05, 1)
    bit(1420, 1226, 12, 'P', 1.5, 4); bit(1336, 1040, 44, 'G', .85); bit(1326, 1250, -10, 'L', .85, 2)
    at('drum', 1378, 1470, 1, 6, () => { r('O', B('-84,-120! -92,-40 -70,60! 70,60! 92,-40 84,-120!')); r('G', B('-90,-60! 0,-36 90,-60! 90,-14! 0,10 -90,-14!')); r('P', E(0, -122, 86, 28)); ink(L('-64,-88 -42,-62 -16,-80 12,-54 38,-78 64,-64'), 4); at('drumfoot', 0, 0, 1, 0, () => r('Y', B('-90,-14! 0,10 90,-14! 84,16 70,60! -70,60! -84,16'))) })
    flower(1280, 1460, 1.1, 30, 'O'); bit(984, 1474, 24, 'G', 1.05, 1) })
}),
scene('tidepool', 'Tide Pool', () => {
  // Sky and open sea behind, a ring of rocks, the pool in it, and in the pool one boulder on which the crab stands.
  bg('K', 4); pen(4, () => { r('Y', E(752, 136, 88)); bank('S', 80, 130, .74, 0); bank('S', 1390, 170, .8, 1); land('U', '-10,462 1510,462'); ink(O('30,496 80,484 130,496'), 4) })
  gullsOA([[110, 270, 1], [196, 350, .7]])
  pen(4, () => at('boat', 1346, 462, 1, 0, () => { r('B', B('-74,-26! 0,-20 78,-30! 56,6! -54,6!')); r('Y', B('-8,-40! -10,-150! 30,-96 70,-42!')); r('R', B('-20,-38! -20,-130! -52,-80 -62,-34!')) }))
  // Rocks round the far side, each with its lit top and its darker face.
  pen(5, () => { r('L', B('-40,850! -40,560! 60,526! 150,560! 196,660! 200,800! 90,860!')); r('B', B('130,820! 150,640! 210,540! 310,510! 390,560! 430,700! 420,820!'))
    r('L', B('1080,820! 1090,620! 1160,530! 1270,510! 1350,590! 1390,720! 1370,830!')); r('B', B('1540,540! 1450,520! 1360,590! 1320,700! 1340,850! 1540,890!'))
    for (const t of ['60,526 70,620 20,690', '70,620 134,656', '210,540 240,630 200,720 210,770', '240,630 300,640', '1270,510 1250,600 1300,690', '1450,520 1440,560']) ink(L(t), 4) })
  const pool = B('-40,880! 60,810 200,776 400,750 750,730 1100,750 1290,776 1440,826 1540,880! 1540,1540! -40,1540!'); r('K', pool, 7)
  for (const t of ['40,1070 90,1056 140,1068', '60,890 130,872 200,886', '1290,900 1340,886 1390,896', '720,1130 790,1114 870,1130', '450,1320 510,1306 570,1320', '1340,1120 1400,1104 1470,1120']) ink(O(t), 4)
  at('weed', 0, 0, 1, 0, () => { ribbon('G', '1560,556 1454,650 1418,762 1434,870 1366,990', [20, 34, 38, 32, 5], 5, .2, 0); RIBS(EVEN('1560,556 1454,650 1418,762 1434,870 1366,990'), .1, .86, 4); ribbon('G', '1660,520 1484,680 1486,830 1446,950 1474,1080', [26, 40, 40, 30, 5], 5, .2, 0); RIBS(EVEN('1660,520 1484,680 1486,830 1446,950 1474,1080'), .2, .88, 4) })
  // The boulder: its broken outline, the edge between top and front, the cracks, and the water round its foot.
  const R = B('206,1004! 214,884! 270,750! 344,580! 560,590! 950,560! 1080,518! 1150,540! 1230,740! 1276,880! 1290,1000! 1170,1056 1040,1038 900,1070 740,1046 590,1074 440,1040 320,1054'), edge = '214,884! 390,950! 560,924! 730,966! 930,928! 1090,960! 1276,880!'
  bold(() => r('S', R), 3); within(R, () => { r('B', B(edge + ' 1330,900! 1330,1140! 150,1140! 150,900!')); r('L', B('390,950! 560,924! 730,966! 750,1120! 370,1120! 420,1010!')); r('L', B('930,928! 1090,960! 1070,1020! 1090,1120! 900,1120! 950,1010!')) })
  within(R, () => { for (const t of ['556,964 546,990 568,1016', '640,980 668,1010', '800,990 830,1014 880,1006', '1000,980 1010,1014', '1150,972 1180,996 1230,986', '290,954 306,982 292,1014']) ink(L(t), 4)
    // The flat top: short flat cracks that keep clear of its edge, and a short shadow under each foot.
    for (const t of ['250,868 290,856 330,860', '440,912 480,898 524,902', '1180,850 1216,838 1246,842', '1044,900 1090,890 1130,898', '760,890 800,878 850,884', '1050,660 1080,652']) ink(L(t), 4); for (const [x, y] of [[354, 764], [416, 852], [526, 878], [1156, 710], [1106, 800], [984, 848], [652, 902], [892, 892]]) ink(O([[x - 26, y + 4], [x, y + 11], [x + 26, y + 3]]), 5) }); ink(R)
  for (const t of ['250,1076 320,1094 410,1086', '1110,1094 1230,1086 1320,1036']) ink(O(t), 4)
  at('crab', 752, 606, 1.5, -4, () => bold(() => {
    for (const f of [1, -1]) at('side', 0, 0, [f, 1], 0, () => { leg('O', 'O', '110,-20 222,-44 266,86', 24); leg('O', 'O', '110,30 214,38 226,150', 24); leg('O', 'O', '80,70 154,102 150,174', 22); at('fourth', 0, 0, 1, 0, () => leg('O', 'O', '30,70 88,122 80,198', 22)); r('O', LIMB('80,-60 176,-84 204,-150', [24, 30, 26], 10)); at('claw', 204, -150, .56, f > 0 ? -96 : -74, () => { claw('R', 'O', 16); at('wart', 0, 0, 1, 0, () => { r('Y', E(66, 32, 21), 4); r('Y', E(126, 62, 23), 4) }) }) })
    for (const f of [1, -1]) { r('O', LIMB([[f * 44, -80], [f * 52, -120], [f * 56, -160]], [20, 17, 18], 8)); r('S', E(f * 57, -178, 38)); pupil(f * 57 + 3, -174, 18) }
    const S = B('-70,-98 0,-106 70,-98 112,-84! 132,-70 146,-46! 158,-20 156,10 136,50 84,90 0,102 -84,90 -136,50 -156,10 -158,-20 -146,-46! -132,-70 -112,-84!'); r('R', S)
    within(S, () => { r('O', B('-200,34! -110,52 -50,40 0,54 50,40 110,52 200,34! 200,200! -200,200!')); r('Y', B('0,-88! 26,-66 34,-38 22,-8 0,10! -22,-8 -34,-38 -26,-66')); pair('Y', B('66,-74 96,-64 112,-34 98,-8 72,-12 56,-42')) }); ink(S)
    ink(O('-34,66 -18,78 0,82 18,78 34,66'), 5); for (const f of [1, -1]) { dot(f * 74, 66, 5); dot(f * 96, 60, 4) }
  }, 5))
  // In the water in front: a small fish, an urchin, an anemone on its stone.
  reef('damsel', 66, 982, [-.82, .82], -8, 'O', 'Y', 'S'); reef('damsel', 584, 1148, .86, 4, 'Y', 'O', 'R')
  at('anemone', 1130, 1340, 1, 0, () => { bold(() => { each(11, i => { const a = -170 + i * 16, l = [210, 236, 222][i % 3]; r(i % 2 ? 'R' : 'L', LIMB([pol(0, -120, 40, a), pol(0, -120, 130, a + (i - 5) * 1.5), pol(0, -120, l, a + (i - 5) * 4)], [18, 24, 19], 14)) }); each(7, i => { const a = -156 + i * 22, l = [130, 152][i % 2]; r(i % 2 ? 'S' : 'O', LIMB([pol(0, -112, 30, a), pol(0, -112, 80, a), pol(0, -112, l, a + (i - 3) * 5)], [18, 23, 19], 12)) }); r('R', B('-108,-118! -70,-146 0,-160 70,-146 108,-118! 98,-60 90,0 112,90! -112,90! -90,0 -98,-60')) }, 2); at('disc', 0, 0, 1, 0, () => r('Y', B('-108,-118! -70,-146 0,-160 70,-146 108,-118! 50,-98 0,-92 -50,-98'))); for (const x of [-60, -20, 20, 60]) ink(O([[x, -74], [x * .92, -20], [x * 1.05, 40]]), 4) })
  const stoneB = (x, y, w, h) => B([[x - w / 2, y], [x - w * .4, y - h * .7], [x - w * .05, y - h], [x + w * .36, y - h * .78], [x + w / 2, y - h * .1], [x, y + h * .1]])
  at('urchin', 764, 1322, .78, 0, () => { each(30, i => ink(L([pol(0, 0, 80, i * 12 + 4), pol(0, 0, [168, 140, 156][i % 3], i * 12 + 4)]), 6)); r('R', E(0, 0, 100)); each(5, i => { const a = i * 72 - 90; for (const s of [-1, 1]) ink([['M', ...pol(0, 0, 24, a + s * 20)], ['C', ...pol(0, 0, 50, a + s * 22), ...pol(0, 0, 80, a + s * 14), ...pol(0, 0, 96, a + s * 10)]], 4) }) })
  r('S', stoneB(478, 1410, 120, 66)); r('B', stoneB(590, 1420, 100, 50))
  // The rocks before it, the starfish across the left one, a snail and limpets on the right.
  bold(() => at('front', 0, 0, 1, 0, () => { r('B', B('390,1540! 410,1440! 490,1386! 600,1410! 660,1470! 680,1540!')); r('L', B('-40,1150! 90,1130! 250,1160! 370,1240! 416,1370! 440,1540! -40,1540!')); r('L', B('640,1540! 670,1450! 770,1404! 900,1420! 960,1480! 970,1540!')); r('S', B('930,1540! 960,1440! 1070,1390! 1230,1400! 1320,1470! 1350,1540!')); r('B', B('1540,1176! 1410,1196! 1290,1236! 1226,1310! 1206,1420! 1200,1540! 1540,1540!')) }), 3)
  for (const t of ['490,1386 510,1440 480,1490', '1070,1390 1050,1440 1076,1490']) ink(L(t), 4)
  at('star', 288, 1230, .92, -14, () => bold(() => { const bend = [8, -8, 10, -10, 4], S = B(Array.from({ length: 20 }, (_, i) => { const a = -90 + i * 18, k = i % 4, b = bend[Math.floor(((i + 1) % 20) / 4)]; return k === 0 ? pol(0, 0, 250, a + b) : k === 2 ? pol(0, 0, 90, a) : pol(0, 0, 168, a + (k === 1 ? -6.5 : 6.5) + b * .5) })); r('O', S); each(5, i => { const a = -90 + i * 72, b = bend[i]; at('spot', 0, 0, 1, 0, () => { r('Y', E(...pol(0, 0, 70, a), 20), 4); r('Y', E(...pol(0, 0, 118, a + b * .3), 19), 4) }); dot(...pol(0, 0, 160, a + b * .55), 6); dot(...pol(0, 0, 194, a + b * .75), 5) }); r('R', E(0, 0, 36)) }, 3))
  at('snail', 1398, 1326, .86, -3, () => { r('S', B('-128,62! -132,20 -110,2 -84,16 -50,30 40,24 74,34 92,62!')); ink(O('-118,6 -124,-14 -138,-26'), 5); ink(O('-98,8 -96,-14 -102,-32'), 5); dot(-110, 24, 5); r('Y', B('64,34! 74,-10 50,-56 4,-70 -42,-50 -58,-6 -46,34!')); ink(O(Array.from({ length: 15 }, (_, i) => pol(4, -8, 47 - i * 2.9, 96 - i * 40))), 5) })
  for (const [x, y, k] of [[1412, 1450, [1.15, .8]], [84, 1420, 1.3]]) at('limpet', x, y, k, 0, () => { r('S', B('-58,34! -34,-14 0,-40 34,-14 58,34! 0,46')); for (const u of [-28, 0, 28]) ink(L([[u * .82, 14], [u, 32]]), 4) })
  // One limpet seen from above.
  r('Y', E(1176, 1452, 54, 40, -12)); ink(E(1170, 1446, 11, 8), 4); for (const a of [10, 62, 118, 170, 222, 274, 326]) ink(L([[1170 + 25 * Math.cos(a / 57.3), 1446 + 19 * Math.sin(a / 57.3)], [1174 + 39 * Math.cos(a / 57.3), 1450 + 28 * Math.sin(a / 57.3)]]), 4)
  barnacles([[822, 1456, 22], [866, 1444, 18], [856, 1484, 17], [560, 1454, 21], [602, 1472, 17], [326, 1450, 22], [370, 1430, 18], [366, 1472, 17]])
}),
scene('nautilus', 'Chambered Nautilus', () => {
  bg('U', 4); pen(4, () => { r('K', P('300,-10 620,-10 380,1510 -200,1510')); r('K', P('860,-10 1080,-10 1180,1510 700,1510')); r('K', P('1290,-10 1520,-10 1520,1100')) })
  // A sea fan stands on the slope of the wall.
  seafan(1086, 1420, .8, 'R', -6)
  pen(5, () => { r('L', B('1520,620! 1440,660 1420,780 1330,850 1350,970 1240,1050 1210,1170 1100,1230 1070,1340 940,1410 900,1520! 1520,1520!')); for (const t of ['1400,930 1376,980 1396,1030', '1240,1180 1218,1226 1236,1270']) ink(O(t), 4)
    // Before the wall stands a nearer ledge with a cave, sponges behind it.
    at('sponge', 0, 0, 1, 0, () => tubes('Y', 'O', [[1484, 1040, 1492, 750, 46], [1412, 1040, 1396, 860, 43]]))
    // What grows on the slope: a branching coral with a brain coral before it.
    at('growth', 0, 0, 1, 0, () => { r('O', CORAL(1250, 1262, -102, [0, 70, 28, [-34, 66, 22], [6, 92, 23, [-26, 56, 19], [26, 56, 19]]])); dome(1216, 1440, 240, 206, 'Y') })
    at('ledge', 0, 0, 1, 0, () => { r('P', B('1520,930! 1450,926 1380,960 1362,1030 1404,1100 1390,1180 1320,1230 1250,1290 1220,1380 1230,1540! 1520,1540!')); r('U', B('1390,1330 1400,1270 1446,1250 1484,1290 1480,1350 1430,1376')) })
    at('star', 1400, 1142, 1.1, 0, () => { r('R', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 24 : 56, -80 + i * 36)))); each(5, i => dot(...pol(0, 0, 27, -80 + i * 72), 4)) })
    ink(O('1450,990 1428,1012 1420,1046'), 4); for (const [x, y] of [[1470, 1030], [1450, 1056], [1330, 1310], [1356, 1290], [1342, 1336]]) dot(x, y, 5) })
  at('pearly', 925, 620, 1.16, -4, () => bold(() => {
    const R = a => 430 * Math.exp(.0022 * (a - 140)), sp = (a, k = 1) => pol(0, 0, R(a) * k, a), cn = p => Object.assign([...p], { corner: true })
    // Many slim arms, each out of its own sheath, fanned from under the hood to below the eye.
    const n = 9, root = u => along('-404,-10 -432,60 -420,140 -380,214 -316,266', u).p, order = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    for (const i of order) { const u = i / (n - 1), [x, y] = root(u), a = 196 - u * 112, l = [300, 350, 310, 360, 300, 350, 310, 350, 290][i], b = [9, 12, 10, 12, 10, 12, 10, 12, 9][i], p1 = pol(x, y, l * .36, a), p2 = pol(...p1, l * .36, a + b), p3 = pol(...p2, l * .3, a + b * 3); r(i % 2 ? 'O' : 'P', LIMB([[x, y], p1, p2, p3], [18, 22, 24, 20, 13, 4], 30)) }
    for (const i of order) { const u = i / (n - 1), [x, y] = root(u), a = 196 - u * 112; r('R', LIMB([pol(x, y, -30, a), pol(x, y, 34, a)], [22, 25, 24], 8)) }
    r('Y', B('-380,-30! -424,60 -410,150 -370,220 -310,262! -200,240! -160,60! -240,-60!'))
    r('S', E(-312, 100, 62, 58)); pupil(-320, 102, 27); ink(O('-382,62 -352,34 -312,24 -272,34 -244,60'), 6); ink(O('-352,170 -310,176 -272,158'), 4)
    r('O', B('-100,-60! -170,-164 -250,-150 -330,-112 -400,-56 -444,0 -456,44! -390,30 -320,16 -250,22 -150,60!')); for (const [x, y, q] of [[-246, -104, 21], [-304, -72, 18], [-392, -14, 19], [-340, -26, 17], [-276, -26, 20], [-196, -96, 17], [-214, -42, 17]]) r('Y', E(x, y, q), 4)
    const lip = [[-170, -60], [-202, 40], [-240, 118], [-268, 196]], shell = B([cn(sp(-140)), ...Array.from({ length: 28 }, (_, i) => sp(-132 + i * 10)), cn(sp(140)), ...lip.reverse()])
    r('S', shell)
    within(shell, () => {
      each(15, i => { const a = -112 + i * 19.6 - .2 * i * i, w = [6, 6, 6, 6, 6, 6, 5.8, 5.6, 5.4, 5.2, 5, 4.6, 4.3, 4, 3.6][i], lag = k => 46 * (1 - k) ** 1.4, in0 = i % 2 ? .6 : .56, ks = [1.08, .92, .8, .68].filter(k => k > in0 + .04), side = s => ks.map(k => pol(0, 0, R(a) * k, a - lag(Math.min(1, k)) + s * w * (.35 + .65 * Math.min(1, k)))), A = side(-1), Z = side(1).reverse(); r(i % 2 ? 'O' : 'R', B([cn(A[0]), ...A.slice(1), cn(pol(0, 0, R(a) * in0, a - lag(in0))), ...Z.slice(0, -1), cn(Z.at(-1))])) })
      // The edge of the shell winds on inwards: under the lip, round again and into the middle, the whorl narrower with every
      // turn. Where a turn closes, a growth line parts it from the next one.
      const turn = (c, from) => { const u = sp(from), v = sp(from - 360), m = mid(u, v), d = [v[0] - u[0], v[1] - u[1]]; r(c, B([cn(u), ...Array.from({ length: 35 }, (_, i) => sp(from - 10 - i * 10)), cn(v), [m[0] + d[1] * .2, m[1] - d[0] * .2]])) }
      at('coil', 0, 0, 1, 0, () => { ink(O(Array.from({ length: 6 }, (_, i) => sp(-170 - i * 9)))); turn('Y', -214); each(10, i => { const a = -240 - i * 32; ink(O([pol(0, 0, R(a) * .9, a), pol(0, 0, R(a) * .78, a - 5), pol(0, 0, R(a) * .64, a - 14)]), 4) }); ink(O(Array.from({ length: 37 }, (_, i) => sp(-214 - i * 10)))); turn('S', -574) })
      ink(O(Array.from({ length: 34 }, (_, i) => sp(-934 - i * 15))), 5) })
    // The thickened edge of the opening, from the hood to the lower corner.
    at('rim', 0, 0, 1, 0, () => within(shell, () => r('P', B([cn([-250, -220]), cn(sp(-126, 1.04)), [-116, -120], [-132, -20], [-164, 50], [-196, 130], [-226, 214], cn(sp(126, 1.04)), cn([-360, 330]), [-330, 200], [-290, 60]])))); ink(shell)
  }, 5))
  at('floor', 0, 0, 1, 0, () => { land('S', '-10,1430 300,1400 700,1440 900,1420 1100,1450 1510,1420'); for (const [t, c] of [['80,1530 50,1400 110,1290 80,1180', 'R'], ['160,1530 190,1420 140,1330 180,1230', 'O'], ['236,1530 226,1450 276,1380 256,1310', 'R']]) { r(c, LIMB(t, [20, 19, 18, 18], 24)); each(5, i => dot(...on(t, [1, 1], .2 + i * .15, 0), 5)) }
    barrel(440, 1540, 160, 180, 'Y', 'O', -5); barrel(562, 1545, 130, 112, 'O', 'Y', 5); dome(800, 1550, 220, 150, 'O'); dome(1180, 1550, 360, 176, 'M') })
  reefB('wrasse', 200, 232, 1.2, 8, 'Y', 'O', 'R'); reefB('wrasse', 690, 112, [-1.04, 1.04], -8, 'Y', 'O', 'R'); bubble(1350, 230, 30); bubble(1420, 140, 22); bubble(1290, 130, 21)
}),
scene('shark', 'Reef Shark Patrol', () => {
  bg('U', 4); pen(4, () => { r('K', P('300,-20 460,-20 160,1510 -200,1510')); r('K', P('710,-20 900,-20 830,1510 500,1510')); r('K', P('1040,-20 1180,-20 1400,1510 1080,1510')) })
  at('shark', 0, 0, 1, 0, () => { const w = 20, f = spineOA('1390,740 1240,680 1020,600 790,580 590,620 420,670 270,680', 1000, -1, 1.1)
    const top = '0,-6! 16,-20 70,-44 150,-74 250,-100 340,-112! 390,-150 440,-206 510,-262! 508,-210 510,-160 530,-106! 620,-88 720,-66! 750,-88 780,-104 816,-112! 808,-86 812,-66 828,-46! 880,-36 940,-28 1000,-30!'
    const low = '0,-6! 4,8 28,20 62,28! 74,46 110,66 150,80 196,90 280,98 400,100 520,88 640,66 760,44 880,26 1000,26!', side = '0,-6! 40,2 120,0 210,8 280,34 320,76! 400,84! 430,30 480,22 540,30 600,14 720,28 800,24 880,26! 940,26 1000,26!'
    const tail = '-40,-28! 10,-40 56,-78 110,-140 160,-206 204,-246! 200,-196 182,-140 152,-80 112,-22! 118,16 128,60 128,112! 88,96 40,62 0,32 -40,24!'
    const T = rigOA(f, 985, 0, 0), P1 = '-60,-34! -10,-40 60,-26 130,10 190,60 236,124! 160,112 90,84 30,56 -30,40! -78,4', far = rigOA(f, 330, 84, 62, .74), near = rigOA(f, 360, 50, 42, 1.04), body = f.sh(rim(top, low))
    const pel = f.sh('590,60! 630,96 680,126 716,132! 700,106 690,80 694,50!'), anal = f.sh('780,34! 806,62 836,80 862,84! 850,62 846,44 850,24!')
    for (const s of [far.sh(P1), pel, anal]) { ink(s, w); r('E', s) }
    at('tip', 0, 0, 1, 0, () => within(far.sh(P1), () => r('B', far.sh('190,150! 176,90 196,40! 300,40! 300,150!')))); ink(far.sh(P1))
    halo([body, near.sh(P1), T.sh(tail)], w); r('S', body); joinOA('E', [f.sh(rim(top, side)), T.sh(tail), near.sh(P1)])
    // The pale streak along the flank; the near fin lies over its end.
    at('flank', 0, 0, 1, 0, () => r('M', f.sh('330,-22! 380,-46 440,-54 520,-52 620,-42 740,-32 880,-16! 760,-4 640,-8 520,-12 430,-12 380,-14'), 5))
    within(body, () => r('B', f.sh('440,-214! 480,-206 520,-214! 560,-300! 440,-300!'))); within(near.sh(P1), () => r('B', near.sh('190,150! 186,90 206,40! 300,40! 300,150!'))); within(T.sh(tail), () => { r('B', T.sh('130,-176! 170,-164 220,-172! 240,-300! 120,-300!')); r('B', T.sh('60,84! 100,66 140,72! 160,160! 60,160!')) })

    f.ink('96,-46 120,-56 148,-46', 5); f.ink('30,-8 42,-4 48,-12', 5); f.ink('400,-126 440,-166 476,-196'); f.ink('476,62 530,64 584,56'); near.ink('30,-8 90,10 150,44'); near.ink('10,14 60,32 110,58'); T.ink('30,-26 80,-68 126,-128'); T.ink('30,14 70,42 98,66')
    for (const [t, z] of [['190,-60 250,-78 330,-86', 4], ['370,-84 450,-92 540,-78', 4], ['580,-66 660,-56 720,-52', 4]]) f.ink(t, z)
    pupil(...f(118, -26), 16)
    for (let i = 0; i < 5; i++) f.ink([[196 + i * 16, -46 + i * 2], [205 + i * 16, -28], [200 + i * 16, -10]], 5)
    f.ink('62,28 88,20 124,22 156,34 186,58', 8); f.ink('92,42 122,46 148,58', 4)
  })
  land('L', '-10,1180 140,1100 300,1140 460,1230 700,1270 940,1240 1140,1150 1300,1120 1510,1190', 1530, 4)
  land('S', '-10,1400 240,1370 520,1420 900,1440 1200,1390 1510,1360')
  pen(5, () => { r('M', RIB('60,1530 100,1330 30,1130 80,930', [44, 52, 42, 8], 5, .18)); ink(O('60,1490 98,1330 36,1130 74,980'), 4) })
  bold(() => r('O', CORAL(1290, 1540, -92, [0, 150, 42, [-38, 130, 32, [-22, 110, 27], [26, 100, 27]], [2, 190, 32, [-22, 110, 27], [24, 100, 27]], [44, 110, 30, [-16, 90, 26], [34, 80, 26]]])), 2)
  seafan(250, 1530, .95, 'Y', -5); table(978, 1540, [[0, -212, 118], [0, -112, 150]], 'O', 'B'); dome(560, 1540, 260, 150, 'M'); r('E', B('700,1540! 720,1484 766,1456 822,1480 842,1540!')); ink(O('748,1494 774,1480 802,1492'), 4)
  reefB('sardine', 440, 1000, 1.04, 6, 'Y', 'O'); reefB('sardine', 640, 1064, .9, 12, 'Y', 'O'); reefB('sardine', 1004, 1066, [-.92, .92], -10, 'Y', 'O'); reefB('sardine', 850, 1206, .8, -4, 'Y', 'O'); reefB('butterfly', 676, 132, [-.92, .92], -12, 'Y', 'O', 'M'); reefB('butterfly', 270, 190, 1.19, 4, 'Y', 'O', 'M'); reefB('tang', 500, 340, .95, 6, 'O', 'Y', 'M')
  bubble(1440, 610, 26); bubble(1400, 530, 21); bubble(130, 890, 24)
}),
scene('orca', 'Orca and Calf', () => {
  bg('U', 4); pen(4, () => { r('K', P('250,60 420,60 200,1510 -80,1510')); r('K', P('570,60 720,60 600,1510 330,1510')); r('K', P('915,60 1110,60 1330,1510 1040,1510')); r('M', B('-20,-20! 1520,-20! 1520,116! 1380,90 1200,122 980,88 760,124 540,86 340,122 160,90 -20,120!')); ink(O('90,50 160,36 230,54'), 4); ink(O('520,40 600,26 680,46'), 4); ink(O('960,46 1040,30 1120,48'), 4); ink(O('1330,46 1390,34 1450,48'), 4) })
  // Both swim to the left: the mother with her tail raised, the calf rising to her chin, its tail down.
  const orca = (name, t, w, fat, flip, fk, p) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, 1, fat), fl = flukeOA(f, 985, fk)
    const top = `4,30! -2,0 8,-36 40,-74 100,-108 190,-134 280,-146 ${p.fin} 640,-104 740,-76 840,-48 920,-28 990,-18!`
    const low = '4,30! 14,58 50,84 110,106 200,126 320,136 440,130 560,112 680,86 800,56 900,32 990,18!'
    const cape = '4,30! 60,38 130,40 200,66 250,96! 360,100! 440,86 520,56 590,18 660,-6 740,-14! 720,16 690,42 660,62 700,64 760,56 830,46! 900,32 990,18!'
    const F = '-52,2 -36,-30 16,-44 84,-64 154,-68 214,-42 240,6 222,50 168,70 100,62 36,42 -26,32', far = rigOA(f, 262, 96, flip + 34, .84), near = rigOA(f, 262, 78, flip + 6, 1, .8), body = f.sh(rim(top, low))
    ink(far.sh(F), w); r('E', far.sh(F)); far.ink('100,-14 150,-6 196,12', 5); halo([body, near.sh(F), fl.shape], w); r('S', body); joinOA('E', [f.sh(rim(top, cape)), fl.shape, near.sh(F)])
    within(f.sh(rim(top, cape)), () => r('M', f.sh(p.saddle))); r('S', f.sh('112,-32! 120,-62 160,-82 214,-74 250,-44! 212,-26 160,-20'), 5)
    // The near flipper grows out of the dark side: only a fold in front of its root, and the bones under the skin.
    near.ink('-44,24 -52,-6 -30,-34', 5); near.ink('60,-26 120,-30 180,-10', 5); near.ink('52,0 120,4 196,24', 5); near.ink('62,28 110,40 156,48', 5)
    // One long soft shine along the back, and folds of the skin below it.
    at('shine', 0, 0, 1, 0, () => r('M', f.sh('262,-84! 284,-100 326,-114 380,-112 440,-94 490,-62! 440,-64 380,-76 324,-82 286,-84'), 5))
    f.ink('352,-46 420,-46 486,-32', 5); f.ink('400,-14 450,-16 500,-6', 5); f.ink('690,-44 730,-40 772,-32', 5)
    pupil(...f(94, -8), p.q); f.ink('70,-20 92,-30 116,-18', 5); f.ink('8,32 60,40 110,34 140,12', 6); f.ink('196,-116 214,-108 234,-118', 5); f.ink('50,72 90,86 130,94'); f.ink('560,92 620,80 680,66'); f.ink('800,-26 870,-14 930,-6'); f.ink(p.edge)
    for (const q of ['0,0 50,0 92,0', '30,34 66,84 100,150', '64,34 96,80 118,140', '30,-34 66,-84 100,-150', '64,-34 96,-80 118,-140']) fl.line(q) })
  orca('mother', '110,650 280,596 500,572 720,600 910,624 1080,570 1180,456 1216,350', 20, 1, 34, { sx: .8, near: .84, far: .84 }, { q: 14, fin: '370,-148! 410,-190 460,-250 536,-300! 526,-240 524,-180 540,-128!', edge: '420,-160 460,-206 500,-250', saddle: '548,-200! 540,-110 500,-84 540,-64 600,-62 680,-84 720,-120! 700,-200!' })
  orca('calf', '590,1052 694,1018 814,1036 920,1096 1006,1160 1094,1196 1190,1184', 20, 1.3, 36, { sx: .74, near: .66, far: .66 }, { q: 14, fin: '390,-146! 424,-184 456,-236 520,-282! 514,-230 518,-176 548,-122!', edge: '436,-160 462,-202 492,-236', saddle: '548,-200! 540,-110 500,-84 540,-64 600,-62 680,-84 720,-120! 700,-200!' })
  land('M', '-10,1420 200,1390 420,1430 700,1450 1000,1430 1280,1390 1510,1420')
  r('G', RIB('120,1530 160,1350 90,1180 150,1010 110,880', [40, 50, 44, 32, 6], 6, .18)); r('G', RIB('270,1530 240,1420 310,1310 270,1190', [34, 42, 34, 6], 4, .18)); ink(O('120,1490 158,1350 94,1180 144,1020 120,930'), 4); ink(O('268,1490 244,1420 304,1310 280,1230'), 4)
  r('G', RIB('1420,1530 1380,1390 1450,1250 1390,1110 1430,960', [40, 48, 44, 32, 6], 6, .18)); ink(O('1420,1490 1384,1390 1444,1250 1396,1110 1420,1010'), 4)
  // One group of rock and coral below the calf, its highest point left of the middle.
  at('crag', 0, 0, 1, 0, () => { r('E', B('430,1540! 450,1440 540,1376 660,1360 800,1376 920,1388 1010,1440 1050,1540!')); ink(O('480,1450 540,1412 590,1408'), 4); ink(O('900,1420 940,1430 970,1460'), 4) })
  barrel(680, 1448, 140, 150, 'Y', 'O', -4); seafan(1366, 1540, .7, 'P', 3); tubes('P', 'O', [[830, 1456, 852, 1290, 42]])
  r('S', B('560,1540! 580,1476 660,1438 760,1446 850,1436 940,1462 1000,1540!')); ink(O('720,1486 780,1476 830,1490'), 4)
  dome(500, 1540, 210, 100, 'O'); r('Y', B('930,1540! 950,1480 1010,1450 1080,1460 1140,1490 1160,1540!')); ink(O('990,1490 1030,1476 1070,1484'), 4)
  // A loose shoal before the calf: near and far ones, none quite beside the other.
  at('shoal', 0, 0, 1, 0, () => { for (const [x, y, k, a] of [[322, 956, .9, 8], [446, 1062, .54, 16], [276, 1134, .66, -6], [440, 1210, .84, 6]]) reef('sardine', x, y, k, a, 'O', 'O') })
  bubble(90, 480, 28); bubble(1150, 900, 26); bubble(1210, 820, 21); bubble(50, 400, 21); bubble(136, 372, 22); bubble(1340, 720, 28); bubble(1400, 640, 20); bubble(1286, 880, 21)
}),
scene('narwhals', 'Narwhal Ring', () => {
  // Seen from above, as from a plane: the pod swims round a floe with a seal pup on it.
  bg('U', 4)
  // Each lies on a piece of a spiral, its head further out than its tail, so that every tusk passes outside the flukes before it.
  const coil = (a, b, q0, q1) => Array.from({ length: 13 }, (_, i) => pol(750, 752, q0 + (q1 - q0) * i / 12, a + (b - a) * i / 12))
  const floe = (t, d, extra) => { const p = t.split(' ').map(q => q.split(',').map(Number)); const n = p.length, xs = p.map(q => q[0]), R = xs.indexOf(Math.max(...xs)), Lf = xs.indexOf(Math.min(...xs)), walk = s => { const c = []; for (let i = R; ; i = (i + s + n) % n) { c.push(p[i]); if (i === Lf) return c } }, low = [walk(1), walk(-1)].sort((a, b) => b.reduce((m, q) => m + q[1], 0) / b.length - a.reduce((m, q) => m + q[1], 0) / a.length)[0]; r('K', P([p[R], ...low.map(([x, y]) => [x + d[0], y + d[1]]), p[Lf]]), 5); r('M', P(p), 6); const inside = ([x, y]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] ? !s : s }, false); for (const [x, y] of p) if (!inside([x + d[0] * .3, y + d[1] * .3])) ink(L([[x, y], [x + d[0], y + d[1]]]), 4); if (extra) extra() }
  pen(4, () => { floe('-20,-20 316,-20 340,44 200,110 90,180 -20,236', [0, 54], () => ink(L('150,-20 138,60 150,142'), 4)); floe('1180,-20 1520,-20 1520,250 1410,196 1290,110 1156,56', [0, 54], () => ink(L('1350,-20 1376,70 1360,160'), 4))
    floe('-20,1190 90,1176 206,1280 236,1380 380,1444 400,1520 -20,1520', [0, 40], () => ink(L('-20,1390 110,1366 221,1330'), 4)); floe('1520,1216 1450,1226 1366,1310 1346,1404 1190,1456 1170,1520 1520,1520', [0, 40], () => ink(L('1520,1390 1440,1404 1356,1356'), 4)) })
  // Smaller ice, and the water drawn round by the swimmers.
  pen(5, () => { floe('510,44 640,30 770,24 850,84 750,136 650,112 580,150 490,104', [0, 46], () => { ink(L('640,30 624,70 650,112'), 4) })
    floe('-20,950 90,936 170,1006 90,1054 -20,1084', [0, 48], () => ink(L('60,938 46,1000 60,1062'), 4)); floe('1520,1044 1472,1036 1424,1088 1520,1130', [0, 48]) })
  for (const [q, a, b] of [[700, 200, 216], [280, 150, 176], [310, 262, 292], [310, 156, 170], [340, 268, 284], [280, 20, 40]]) ink(ARC(750, 752, q, a, b), 4)
  const one = (name, t, w, fat, tusk, c, c2, spots, c3) => at(name, 0, 0, 1, 0, () => { const f = spineOA(t, 1000, 1, fat), two = t => { const h = t.split(' '), u = h.slice(1, -1).reverse().map(q => { const [a, b] = q.replace('!', '').split(','); return `${a},${-b}${q.endsWith('!') ? '!' : ''}` }); return B([...h, ...u].join(' ')) }
    const body = bend(two('-4,0 0,26 16,50 44,76 96,102 160,112 240,124 330,132 440,130 580,114 720,86 850,54 960,32 1000,0'), f, 36), fl = flukeOA(f, 985, { sx: .95, near: .88, far: .88, half: '-50,28! 0,30 36,62 64,112 84,162 92,200! 132,172 160,122 164,66 142,24 112,0!' })
    const F = '-60,-16! -10,-34 60,-40 130,-30 190,2 204,28 180,42 130,32 80,26 30,34 -40,60!', fs = [1, -1].map(s => { const g = rigOA(f, 256, s * 92, 0), a = 46 * Math.PI / 180; return warp(B(F), (u, v) => { v = -v; return g(u * Math.cos(a) - v * Math.sin(a), s * (u * Math.sin(a) + v * Math.cos(a))) }) })
        halo([body, ...fs, fl.shape], w); joinOA(c, [body, ...fs, fl.shape])
    // The dark back on the pale body.
    if (c3) at('saddle', 0, 0, 1, 0, () => r(c3, bend(two('128,0 142,44 184,78 240,93 330,103 440,102 580,88 720,62 840,36 920,0'), f, 36)))
    for (const [x, y, a, b] of spots) { const S = bend(E(x, y * .88, a, b), f); a > 21 ? r(c2, S, 4) : ink(S, 2, true) }
    for (const s of [1, -1]) pupil(...f(74, s * 72), 14 * Math.max(.75, f.k)); 
    // The tusk grows out of the front of the upper lip, on the axis of the body.
    if (!tusk) f.ink('26,-50 50,-34 60,0 50,34 26,50', 6)
    if (tusk) { const T = bend(B(`14,-24! ${-tusk * .5},-13 ${-tusk},0! ${-tusk * .5},13 14,24! 24,12 24,-12`), f, 60); ink(T, 14); r('Y', T, 5); within(T, () => each(Math.round(tusk / 34), i => ink(bend(L([[-6 - i * 34, 34], [-20 - i * 34, -2]]), f), 4))); ink(T, 5); f.ink('22,-46 42,-40 55,-24 60,0 55,24 42,40 22,46', 6) }
    f.ink('480,0 570,4 670,0', 6)
    for (const q of ['20,0 60,0 104,0', '30,36 66,84 84,150', '64,34 108,80 118,140', '30,-36 66,-84 84,-150', '64,-34 108,-80 118,-140']) fl.line(q) })
  const S1 = [[204, 44, 27, 18], [222, -46, 31, 20], [296, 2, 36, 23], [350, 76, 28, 18], [372, -66, 31, 19], [430, 30, 34, 21], [462, -62, 29, 18], [546, 60, 27, 17], [580, -50, 26, 16], [660, 42, 25, 15], [716, -30, 24, 14], [800, 14, 22, 12], [286, 72, 13, 10], [298, -86, 12, 9], [420, 92, 12, 8], [520, -88, 11, 8], [172, 0, 14, 11], [386, -12, 12, 9], [876, -6, 13, 8]]
  one('calf', coil(61.5, 29.5, 700, 652), 16, 1.35, 0, 'S', 'E', [])
  one('mother', coil(222, 147, 556, 440), 20, 1.24, 170, 'S', 'S', S1.map(([x, y, a, b], i) => [x + 4 + i * 11 % 14, y * .95, a * [1, .9, 1.05][i % 3], b * [1, .9, 1.05][i % 3]]), 'L')
  one('second', coil(108, 24, 545, 420), 20, 1.14, 210, 'S', 'L', S1.map(([x, y, a, b], i) => [x + 14 - i * 7 % 22, -y * .94, a * [1.05, .95, 1][i % 3], b * [1.05, .95, 1][i % 3]]), 'E')
  one('male', coil(-4, -106, 574, 430), 20, 1.12, 310, 'S', 'O', S1, 'E')
  // The slab in the middle with the hole they breathe at: the wall of the ice shows only at its far side, dark water below it,
  // and a seal pup looks out.
  at('slab', 0, 0, 1, 0, () => { bold(() => floe('566,640 660,560 800,548 906,600 944,716 954,820 850,904 710,924 590,862 536,760', [0, 52]), 3)
  { const H = P('630,716 700,646 800,640 868,700 876,790 800,846 690,842 626,790'); r('K', H, 6); within(H, () => { r('U', P('600,790 700,704 800,698 900,770 900,900 600,900'), 5); ink(L('700,646 700,704'), 4); ink(L('800,640 800,698'), 4) }); ink(H)
    for (const t of ['630,716 606,690 566,640', '800,640 814,600 800,548', '876,790 910,796 954,820', '690,842 684,880 710,924']) ink(L(t), 4)
    within(H, () => at('pup', 752, 790, .78, 0, () => { r('S', B('0,-74 44,-62 66,-24 62,24 84,90! -84,90! -62,24 -66,-24 -44,-62'), 6); for (const s of [-1, 1]) pupil(s * 32, -22, 11); ink(B('-13,-4 0,-9 13,-4 0,10'), 2, true); ink(O('0,8 -4,18 -18,22'), 5); ink(O('0,8 4,18 18,22'), 5); })) }
  })
  // Little fish and bubbles in the open water.
  reef('sardine', 966, 70, .56, 14, 'O', 'O'); reef('sardine', 1052, 150, .62, 20, 'O', 'O')
  at('air', 0, 0, 1, 0, () => { bubble(262, 1130, 26); bubble(306, 1070, 22); bubble(214, 1190, 22); bubble(1040, 1440, 24); bubble(990, 1466, 22) })
}),
scene('seal', 'Seal on the Floe', () => {
  bg('K', 4); pen(5, () => { r('Y', E(1130, 270, 130)); r('S', warp(BANK(1), (x, y) => [150 + x * .8, 170 + y * .9])); r('S', warp(BANK(0), (x, y) => [830 + x * .72, 110 + y * .72])); ink(O('136,148 158,130 182,140'), 4); ink(O('790,72 806,58 830,60'), 4); r('U', Q(-10, 640, 1520, 900))
    r('M', P('880,650 930,500 1010,540 1090,370 1200,450 1290,410 1400,560 1440,650')); r('L', P('1090,370 1200,450 1180,550 1240,650 1060,650 1110,520')); ink(L('930,500 960,580 940,650'), 4); ink(L('1290,410 1320,530 1300,650'), 4); r('M', P('-20,650 -20,520 60,470 130,530 200,650')); ink(L('60,470 70,560 40,650'), 4) })
  r('K', SEA(730, 18, 210))
  bold(() => { r('L', P('40,1040 150,1160 170,1250 330,1300 400,1270 560,1350 790,1320 900,1360 1120,1300 1240,1310 1330,1210 1470,1140 1480,1020 1200,1100 700,1140 300,1110')); r('M', P('40,1040 130,930 300,880 520,900 760,850 1010,870 1190,840 1400,910 1480,1020 1330,1090 1130,1140 960,1210 780,1190 560,1230 360,1170 170,1150')) }, 3)
  for (const t of ['360,1170 330,1300', '560,1230 560,1350', '780,1190 790,1320', '960,1210 900,1360', '1130,1140 1120,1300', '1330,1090 1330,1210']) ink(L(t), 5)
  for (const t of ['200,1230 240,1200 270,1240', '640,1280 680,1250 720,1290', '1010,1250 1050,1220 1080,1260', '1210,1200 1250,1170 1280,1210']) ink(L(t), 4)
  for (const t of ['1330,960 1370,980 1360,1020', '110,1010 160,990 210,1000', '1120,1070 1190,1050 1250,1060']) ink(L(t), 4)
  at('seal', 0, 0, 1, 0, () => bold(() => {
    // The hind flippers trail behind the hip, sole on sole, each with its toes.
    at('hind', 0, 0, 1, 0, () => r('E', B('1110,860! 1190,826 1270,760 1350,706 1420,690! 1428,716 1412,740! 1420,764 1396,790! 1398,820 1330,870 1250,920 1150,960!'))); for (const t of ['1240,840 1320,780 1392,734', '1262,862 1330,816 1382,788']) ink(O(t), 4)
    r('E', B('1110,920! 1200,890 1290,862 1380,850 1452,868! 1448,892 1430,908! 1440,934 1412,950! 1408,976 1310,992 1200,1006 1110,1010!')); for (const t of ['1236,908 1320,888 1412,890', '1240,940 1320,928 1404,930', '1240,968 1310,964 1376,962']) ink(O(t), 4)
    const body = B('470,200 564,218 636,272 676,346 694,424 700,500 712,566 740,622 790,666 850,694 910,708 990,722 1084,762 1156,826 1196,900 1194,960 1140,1012 1020,1054 860,1092 640,1116 440,1110 320,1070 256,980 238,870 254,760 290,670 318,600 312,550 288,500 262,424 266,346 304,272 376,218'); r('E', body)
    within(body, () => { r('S', B('356,590! 378,670 356,760 338,860 342,960 384,1060 420,1200! 780,1200! 716,1070 684,960 672,850 660,750 626,660 598,590!')); each(5, i => r('L', E([820, 940, 1050, 870, 990][i], [770, 826, 890, 890, 970][i], [32, 38, 32, 26, 28][i], [23, 27, 22, 19, 19][i], 28))); each(8, i => dot([770, 890, 990, 1120, 910, 790, 1080, 1010][i], [736, 756, 860, 920, 960, 850, 960, 780][i], [9, 10, 9, 10, 9, 10, 9, 9][i], 7, 28)) }); ink(body)
    for (const [t, n, l, a] of [['404,770 388,840 386,890', 3, 26, -14], ['454,780 444,850 448,910', 4, 28, 10], ['534,770 538,840 542,900', 4, 26, -10], ['612,760 624,830 626,880', 3, 26, 12], ['470,960 480,1010 500,1050', 3, 24, 0], ['900,1010 970,994 1040,1000', 3, 26, 20]]) ticks(t, n, l, a, 4)
    ink(O('408,668 470,684 534,670'), 5); ink(O('424,720 474,732 520,724'), 4); ink(O('684,704 706,742 742,770'), 4)
    // Flat front flippers: one leaf from the chest out over the ice, five short claws at its edge.
    const leaf = (pts, ribs, claws) => { r('E', B(pts)); for (const t of ribs) ink(O(t), 4); for (const [x, y, a] of claws) ink(E(x, y, 13, 6, a), 2, true) }
    leaf('566,930! 640,900 720,930 800,1000 890,1070 990,1124 1060,1160! 1040,1186 980,1200 900,1200 800,1186 700,1156 620,1100 572,1020', ['700,1000 800,1080 900,1140 1000,1166', '670,1030 760,1110 860,1160 950,1182', '640,1050 710,1120 790,1160 870,1180'], [[1036, 1164, 14], [996, 1182, 8], [948, 1188, 4], [896, 1188, 4], [842, 1180, 10]])
    leaf('380,930! 320,910 260,960 200,1030 130,1090 76,1130! 90,1158 150,1172 230,1178 320,1166 396,1128 414,1070 402,1000', ['290,1000 230,1070 160,1120 116,1138', '310,1030 260,1100 200,1144 166,1156', '336,1050 300,1110 250,1150 220,1162'], [[100, 1132, -30], [130, 1152, -14], [170, 1160, -6], [212, 1162, 0], [256, 1158, 8]])
    at('mouth', 0, 0, 1, 0, () => r('R', B('404,596! 470,606 536,596! 526,636 470,654 414,636')))
    r('S', B('470,460 530,428 604,442 650,488 660,540 624,594 544,620 470,600 396,620 316,594 280,540 290,488 336,442 410,428')); r('B', B('418,448 470,430 522,448 512,486 470,512 428,486')); ink(O('470,512 470,548 440,574 396,570'), 6); ink(O('470,548 500,574 544,570'), 6)
    for (const s of [-1, 1]) { dot(470 + s * 108, 382, 42); at('light', 0, 0, 1, 0, () => r('S', E(470 + s * 108 - 13, 366, 17), 4)); ink(O([[470 + s * 164, 370], [470 + s * 150, 332], [470 + s * 108, 318], [470 + s * 66, 332]]), 5); for (const [x, y] of [[76, 276], [100, 268], [124, 280]]) dot(470 + s * x, y, 5)
      // The whiskers hang; those before the neck end in it, so that head and neck stay one area.
      for (const t of s < 0 ? ['100,508 190,490 272,500', '106,530 200,526 288,556', '102,552 190,566 262,606'] : ['100,508 160,500 210,514', '106,530 166,532 222,572', '102,552 166,568 232,630', '90,572 150,600 206,668']) ink(O(t.split(' ').map(q => { const [u, v] = q.split(','); return [470 + s * u, +v] })), 4)
      for (const [x, y] of [[60, 500], [84, 520], [60, 544], [86, 556]]) dot(470 + s * x, y, 5) }
  }, 5))
  // In front a darker swell, and broken ice on it: each piece with its flat top and its broken side.
  at('swell', 0, 0, 1, 0, () => { r('U', SEA(1412, 24, 236)); r('L', P('40,1426 190,1450 320,1420 306,1474 190,1530 66,1530')); r('L', P('1140,1420 1290,1446 1440,1410 1424,1476 1300,1530 1160,1530')); r('L', P('640,1446 760,1466 872,1436 856,1484 770,1530 660,1530')) })
  for (const [x, y, w] of [[1390, 1304, 76], [84, 1300, 56], [460, 1476, 80], [1000, 1474, 80]]) ink(O([[x - w, y], [x - w * .4, y - 14], [x + w * .3, y + 4], [x + w, y - 8]]), 5)
  r('M', P('40,1426 120,1366 240,1374 320,1420 190,1450')); r('M', P('1140,1420 1210,1360 1350,1356 1440,1410 1290,1446')); at('cake', 0, 0, 1, 0, () => r('M', P('640,1446 700,1398 810,1394 872,1436 760,1466')))
  gullsOA([[760, 260, .9], [860, 330, .7]])
}),
scene('shells', 'Shell Collection', () => {
  bg('B'); each(3, j => each(3, i => { const x = 36 + i * 482, y = 36 + j * 482, S = RR(x, y, 464, 464, 22), c = [x + 232, y + 232]; r((i + j) % 2 ? 'M' : 'K', S); if ((i + j) % 2) r('L', E(...c, 214)); else { const K = [[0, 0, 0], [464, 0, 90], [464, 464, 180], [0, 464, 270]]; within(S, () => { for (const [u, v] of K) { r('U', E(x + u, y + v, 104), 0); r('S', E(x + u, y + v, 56), 0) } }); for (const [u, v, a] of K) for (const q of [104, 56]) ink(ARC(x + u, y + v, q, a, a + 90), 6) } ink(S) }))
  const cell = (i, j, a, f) => at('cell', 268 + i * 482, 268 + j * 482, .93, a, () => bold(f, 4)), whorls = (list, cs, a = -9, line) => list.forEach(([x, y, p, q], i) => { const S = E(x, y, p, q, a); r(cs[i % cs.length], S); if (line) within(S, () => line(x, y, p, q, i)); if (line) ink(S) })
  cell(0, 0, 0, () => { r('O', B('-74,118! -62,186! 0,176 62,186! 74,118!')); const e = i => pol(0, 128, [226, 262, 288, 298, 288, 262, 226][Math.min(6, i)], -156 + i * 22); each(6, i => { const a = e(i), b = e(i + 1), m = mid(a, b), v = [m[0] * .13, (m[1] - 128) * .13]; r(i % 2 ? 'S' : 'P', [['M', i * 6 - 18, 140], ['L', ...a], ['C', a[0] + v[0], a[1] + v[1], b[0] + v[0], b[1] + v[1], ...b], ['L', i * 6 - 12, 140], ['Z']]) }); for (const q of [140, 210]) each(6, i => ink(ARC(0, 128, q, -152 + i * 22, -138 + i * 22), 4)) })
  cell(1, 0, 24, () => whorls([[0, -188, 34, 30], [0, -143, 52, 32], [0, -98, 64, 42], [0, -34, 84, 52], [0, 42, 106, 62], [0, 128, 128, 72]].map(([x, y, a, b]) => [x, y * .9 - 4, a * .86, b * .88]), 'BSO', -10, (x, y, p, q, i) => { if (i > 1) ink(O(`${x - p * .55},${y - q * .26} ${x - p * .1},${y - q * .52} ${x + p * .45},${y - q * .5}`), 4) }) || [r('S', E(-44, 118, 78, 54, -42)), r('B', E(-35, 126, 43, 25, -42))])
  cell(2, 0, 0, () => { r('S', B(Array.from({ length: 20 }, (_, i) => pol(0, 0, 188 + (i % 4 ? 0 : -5), i * 18)))); each(5, i => { r('Y', PET(0, 0, -90 + i * 72, 28, 140, 78, .6)); each(3, j => dot(...pol(0, 0, 70 + j * 20, -90 + i * 72), 5)); dot(...pol(0, 0, 154, -54 + i * 72), 7, 16, 36 + i * 72) }); at('hub', 0, 0, 1, 0, () => r('O', E(0, 0, 20))) })
  // The moon shell: a low spire on one great round whorl, the half-moon of its mouth at the side.
  cell(0, 1, 0, () => at('moon', -48, -20, 1, 0, () => { const k = Math.log(.3) / 360, R = a => 222 * Math.exp(-k * (a - 20)), sp = (a, f = 1) => pol(0, 0, R(a) * f + R(a - 360) * (1 - f), a), run = (a, b, f = 1) => Array.from({ length: Math.ceil(Math.abs(b - a) / 15) + 1 }, (_, i, l) => sp(a + (b - a) * i / Math.ceil(Math.abs(b - a) / 15), f))
    // One spiral from the tip to the lip: the great last whorl, the whorls before it, the bands that run along them.
    const o = run(-340, 20), S = [...O(o), ['Z']], mouth = B([Object.assign(sp(20), { corner: true }), [200, 128], [160, 176], [90, 182], [26, 148], [0, 88], Object.assign([34, 24], { corner: true }), [110, 44]])
    r('U', S); within(S, () => { const g = (s, up) => { const l = Array.from({ length: 21 }, (_, i) => sp(-250 + i * 14, .53 + s * .12 * Math.min(1, i / 8))); return O(up ? l : l.reverse()) }; r('Y', [...g(1, 1), ...g(-1, 0).map((q, i) => i ? q : ['L', ...q.slice(1)]), ['Z']]); for (const a of [-96, -56, -18]) ink(O([sp(a, 1.02), sp(a + 3, .87), sp(a + 4, .65)]), 4); ink(O(run(-322, -246, .53)), 6); for (const a of [-140, -92, -46]) ink(O([sp(a, .41), sp(a + 6, .2), sp(a + 8, -.02)]), 4) })
    r('O', [...O(run(-700, -340)), ['Z']]); ink(O(run(-1000, -340)), 6); ink(S)
    r('S', mouth); const c = [112, 108]; r('B', warp(mouth, (x, y) => [c[0] + (x - c[0]) * .66, c[1] + (y - c[1]) * .66])) }))
  const spire = (list, cs, a, n) => list.forEach(([x, y, p, q], i) => { const S = E(x, y, p, q, a); r(cs[i % cs.length], S); within(S, () => { if (p > 70) each(n, k => ink(O([[x + p * (-.2 + k * .66 / (n - 1)), y - q], [x + p * (-.26 + k * .78 / (n - 1)), y], [x + p * (-.24 + k * .72 / (n - 1)), y + q]]), 4)) }); ink(S) })
  cell(1, 1, 12, () => { spire([[4, -194, 32, 30], [2, -146, 62, 40], [-1, -92, 94, 48]], 'OYS', -8, 0); const S = B('-124,-40 -90,-86 0,-100 90,-84 128,-30 124,40 92,104 56,150 46,206! 4,208! -10,160 -60,120 -108,50'); r('O', S)
    within(S, () => { r('Y', B('-160,-30! -60,-10 40,-20 160,-60! 160,-20! 40,20 -60,30 -160,10!')); r('Y', B('-160,60! -60,76 0,70! 0,110! -60,112 -160,96!')); r('S', B('26,-62 90,-70 170,-50 170,70 120,130 66,170 60,240! 12,240! 12,150 -8,100 -10,30 4,-30')) }); ink(S); r('P', B('40,-36 84,-30 98,10 90,56 62,100 34,130! 14,96 12,40 20,0')) })
  // The cowrie from below: the narrow slit between two rolled lips with their teeth, the spotted back just showing round the edge.
  cell(2, 1, 14, () => { const S = B('0,-204 62,-190 118,-136 146,-50 142,50 112,134 62,188 0,202 -62,188 -112,134 -142,50 -146,-50 -118,-136 -62,-190'), I = B('4,-172! 52,-150 92,-104 108,-36 102,50 74,120 34,156 6,170! -34,156 -78,126 -106,50 -110,-36 -92,-104 -48,-150'); r('B', S)
    within(S, () => each(12, i => { const a = i * 30 + 15; if (Math.abs(Math.sin(a * Math.PI / 180)) < .9) dot(Math.cos(a * Math.PI / 180) * 128, Math.sin(a * Math.PI / 180) * 187, 6, 10, a) })); ink(S); r('S', I)
    // The slit is an area of its own, its edges toothed.
    const way = '2,-152 14,-96 6,-36 -6,36 4,96 12,150', M = [-1, 1].map(k => Array.from({ length: 23 }, (_, i) => { const u = i / 22, { p, t: v } = along(way, u), h = (i % 2 ? 30 : 17) * Math.min(1, .25 + 1.6 * Math.sin(Math.PI * u)) * k; return Object.assign([p[0] - v[1] * h, p[1] + v[0] * h], { corner: i % 2 === 0 }) }))
    at('slit', 0, 0, 1, 0, () => r('P', B([...M[0], ...M[1].reverse()]), 5)); for (const k of [-1, 1]) ink(O([[k * 70, -84], [k * 82, -20], [k * 76, 50]]), 4) })
  // A ram's horn snail: two turns cut by ribs, the mouth leaning against the turn before.
  cell(0, 2, 0, () => at('ammon', 26, 8, [-1.06, 1.06], 0, () => spiral('OYPS', 188, { from: 30, g: .5, cuts: [0, .1, .2, .3, .4, .5, .6, .71, .83, 1, 1.18, 1.38, 1.6], core: 'L', tall: .3, wide: .17 })))
  cell(1, 2, 44, () => { const S = B('-134,-90 -132,-50 -104,30 -60,120 -12,200 12,200 60,120 104,30 132,-50 134,-90 90,-120 0,-130 -90,-120'), T = B('-136,-80! -130,-112 -96,-118! -92,-146 -62,-152! -56,-176 -30,-182! -18,-204 0,-208 18,-204 30,-182! 56,-176 62,-152! 92,-146 96,-118! 130,-112 136,-80! 80,-52 0,-42 -80,-52'); r('S', S)
    within(S, () => { r('P', B('-200,-100! -60,-70 60,-70 200,-100! 200,-14! 60,18 -60,18 -200,-14!')); r('P', B('-140,106! 0,134 140,106! 140,240! -140,240!')); const c = x => 54 - 30 * (x / 160) ** 2; r('U', P([...Array.from({ length: 13 }, (_, i) => [-156 + i * 26, c(-156 + i * 26)]), ...Array.from({ length: 13 }, (_, i) => [156 - i * 26, c(156 - i * 26) + (i % 2 ? 16 : 48)])])) }); ink(S)
    within(S, () => r('O', B('170,-124! 170,40 90,170 4,230! 14,120 46,20 66,-110!'))); ink(S); r('Y', T); each(5, i => ink(L([[-88 + i * 44, [-90, -80, -77, -80, -90][i]], [-80 + i * 40, [-72, -62, -59, -62, -72][i]]]), 4)); ink(T)
    // The spire climbs in low steps.
    at('steps', 0, 0, 1, 0, () => { r('P', B('-96,-118! -92,-146 -62,-152! 0,-136 62,-152! 92,-146 96,-118! 0,-96')); r('O', B('-62,-152! -56,-176 -30,-182! 0,-170 30,-182! 56,-176 62,-152! 0,-136')); r('P', B('-30,-182! -18,-204 0,-208 18,-204 30,-182! 0,-170')) }) })
  // An oyster stands open, a pearl on its lip.
  cell(2, 2, 0, () => { r('U', B('-160,10 -188,-60 -156,-116! -124,-132 -96,-172! -50,-172 -4,-196! 44,-174 92,-174! 118,-134 156,-118! 186,-60 160,10 100,50 0,60 -100,50')); const I = B('-132,0 -148,-54 -118,-104 -64,-138 0,-152 64,-138 118,-104 148,-54 132,0 80,40 0,50 -80,40'); r('P', I)
    within(I, () => { r('S', B('-104,10 -108,-44 -60,-92 0,-104 60,-92 108,-44 104,10 60,50 0,60 -60,50')) ; for (const a of [-150, -126, -102, -78, -54, -30]) ink(L([pol(0, 40, 160, a), pol(0, 40, 184, a)]), 4) }); ink(I)
    const S = B('-190,22! -130,-20 0,-34 130,-20 190,22! 184,84 150,112! 130,146 84,150! 46,182 0,172! -48,182 -86,150! -132,146 -152,112! -186,84'); r('U', S); within(S, () => { r('L', B('-220,20! -120,48 0,56 120,48 220,20! 220,58! 120,98 0,108 -120,98 -220,58!')); for (const [x, u, y] of [[-92, -104, 100], [-31, -35, 106], [31, 35, 106], [92, 104, 100]]) ink(L([[x, y], [u, 200]]), 4) }); ink(S)
    r('S', B('-164,32 -90,10 0,2 90,10 164,32 90,56 0,64 -90,56')); r('Y', E(0, 0, 48)); ink(O('-28,-8 -20,-24 -4,-30'), 5) })
}),
scene('diver', 'Reef Diver', () => {
  bg('K', 4); pen(4, () => { r('M', P('330,-10 520,-10 240,1510 -140,1510')); r('M', P('820,-10 1010,-10 960,1510 640,1510')); r('M', P('1240,-10 1400,-10 1640,1510 1330,1510')); land('U', '-10,1060 160,980 320,1010 520,1130 760,1180 980,1140 1160,1040 1340,1000 1510,1060') })
  // A fin: the foot sits in a smooth pocket, the blade spreads from it.
  const flipper = (x, y, a, k = 1) => at('flipper', x, y, k, a, () => { r('Y', B('60,-46! 160,-62 270,-90 340,-86! 364,-32 362,32 336,90! 260,86 160,62 60,46! 68,0')); ink(O('110,-30 200,-38 310,-54'), 4); ink(O('114,0 210,0 328,2'), 4); ink(O('110,30 200,36 310,56'), 4); r('R', B('-44,-38! 0,-46 40,-50 66,-46! 82,-20 82,20 66,46! 40,50 0,46 -44,38! -36,0')) })
  r('Y', P('186,656 -20,560 -20,930 186,768'), 5)
  at('diver', 24, 30, .95, 0, () => bold(() => {
    r('E', LIMB('850,640 960,628 1056,590 1120,526 1172,428', [78, 72, 54, 44, 29], 30)); ink(O('1010,560 1036,584 1040,618'), 4); flipper(1168, 434, -62, .82)
    r('E', LIMB('566,610 520,652 460,686 400,706 310,714', [60, 56, 46, 38, 29], 40)); ink(O('452,656 470,680 470,706'), 4); ink(O('402,668 389,706 396,745'), 5)
    at('lamp', 262, 712, 1.1, 184, () => { r('R', RR(-96, -28, 112, 56, 14)); r('O', B('8,-32! 34,-36 60,-66! 84,-70! 84,70! 60,66! 34,36 8,32!')); r('Y', E(86, 0, 27, 70)); ink(O('80,-36 72,0 80,36'), 4); ink(L('-60,-28 -60,28'), 5) })
    r('B', B('292,668 326,662 350,684 352,724 336,760 300,772 268,764 254,744! 262,730! 250,716 262,702! 250,688 264,672!')); ink(L('262,702 306,700'), 5); ink(L('262,730 306,730'), 5); ink(O('300,672 320,654 344,664 340,690 312,696'), 5)
    at('tank', 0, 0, 1, 0, () => { const K = LIMB('634,430 720,444 836,470', [58, 62, 58], 20); r('R', K); within(K, () => { r('Y', B('650,360! 690,360! 676,520! 636,520!')); r('Y', B('782,380! 820,380! 800,560! 762,560!')) }); ink(K); })
    r('E', LIMB('850,660 960,706 1064,742 1140,728 1224,691', [80, 76, 58, 46, 29], 30)); const folds = () => { flipper(1212, 696, -24, .84); ink(O('1050,704 1070,722 1100,716'), 4); ink(O('1050,784 1072,772 1078,756'), 4); ink(O('872,726 900,700 912,668'), 4) }
    // The trunk runs on into the near leg: hip and thigh are one line.
    joinOA('E', [B('540,510 600,480 700,490 820,536 900,572 980,620 1060,668 1050,720 960,750 880,744 790,726 690,720 610,700 560,640 512,580'), LIMB('880,664 970,704 1064,742 1140,728 1224,691', [78, 72, 58, 46, 29], 30)], 16)
    r('O', B('650,482! 740,500 820,540! 800,620 770,722! 680,718! 640,600!')); folds(); r('Y', B('704,486! 742,494! 730,600 742,722! 700,720! 688,600'))
    r('B', B('800,530! 838,548! 820,640 790,728! 752,722! 782,630!'))
    r('E', B('646,494! 672,590 706,690 724,756 706,808 640,848 540,884 414,912! 408,850! 500,826 566,792 596,752 582,706 546,646 510,584! 550,548 600,518')); ink(O('606,730 624,752 616,776'), 4); ink(O('664,800 684,780 688,752'), 4); ink(O('474,836 488,866 484,902'), 5)
    at('hand', 424, 880, 1.18, -10, () => { r('B', B('0,-34! -40,-42 -62,-66 -76,-96! -96,-94 -98,-74 -86,-44! -130,-54 -168,-50! -180,-36 -170,-24 -134,-22! -178,-20 -196,-12! -200,4 -186,10 -136,6! -172,14 -184,24! -182,38 -164,40 -122,28! -140,40 -144,52! -132,62 -110,54 -70,42 -30,36 4,32!')); ink(O('-86,-44 -70,-30 -58,-26'), 4); ink(L('-134,-22 -100,-18'), 4); ink(L('-136,6 -100,6'), 4); ink(L('-122,28 -92,24'), 4) })
    r('E', B('470,560! 520,510 552,500 560,540 544,580 510,590 480,590!')); at('head', 58.8, 53.8, .86, 0, () => {
    r('E', B('316,452 326,376 380,322 456,304 532,324 584,384 596,462 580,540 548,596 480,632 410,640 356,620 330,570 322,510')); ink(O('470,304 500,360 512,400'), 4)
    r('S', B('322,450! 340,420 420,410 500,430! 524,480 516,540 480,586 420,600 366,590 336,560 322,520!'))
    // The strap of the mask runs round the hood.
    at('strap', 0, 0, 1, 0, () => within(B('316,452 326,376 380,322 456,304 532,324 584,384 596,462 580,540 548,596 480,632 410,640 356,620 330,570 322,510'), () => r('R', B('500,432! 556,426 620,436! 620,480! 556,480 500,486!'))))
    r('R', B('286,412! 340,384 430,378 512,402! 534,440 524,500 500,524! 450,530 420,512 400,484 380,512 344,524 300,514! 280,470'))
    r('M', B('310,430! 350,410 430,406 498,424! 510,450 500,492! 450,502 426,480 402,456 378,482 346,498 314,488! 302,456'))
    pupil(352, 452, 17); pupil(456, 454, 17); ink(O('330,428 352,420 372,428'), 4); ink(O('434,430 458,422 480,432'), 4)
    })
    // The hose comes from the tank round the cheek to the side of the mouthpiece.
    r('B', LIMB('424,552 480,576 532,566 572,520 592,460 602,412 628,380 670,362', [16, 16, 16, 16, 16, 16, 16], 44)); r('E', RR(646, 344, 74, 40, 12)); r('R', RR(660, 312, 46, 32, 10)); at('mouth', 58.8, 53.8, .86, 0, () => { r('Y', B('340,540! 380,526 430,530 456,552! 458,586 430,606 380,606 344,590!')); at('knob', 0, 0, 1, 0, () => r('R', E(398, 567, 23), 5)) })
  }, 5))
  // The breath leaves the mouthpiece and rises.
  for (const [x, y, q] of [[308, 576, 15], [262, 526, 22], [226, 466, 24], [252, 396, 22], [204, 334, 30], [262, 268, 24], [198, 196, 32], [262, 124, 25], [214, 52, 30]]) bubble(x, y, q)
  at('reef', 0, 0, 1, 0, () => {
    pen(5, () => { r('M', RIB('1420,1530 1470,1330 1400,1130 1450,900', [38, 46, 38, 8], 7, .18)); r('M', RIB('70,1530 40,1340 100,1160 50,960', [36, 44, 36, 8], 7, .18)) })
    land('S', '-10,1420 400,1390 900,1430 1510,1390')
    seafan(150, 1530, 1.15, 'R', -4); seafan(1404, 1530, .95, 'R', 6)
    bold(() => { table(1096, 1540, [[0, -226, 116], [0, -118, 146]], 'O', 'B') }, 2)
    barrel(410, 1530, 190, 260, 'O', 'Y', -3); barrel(540, 1545, 160, 150, 'Y', 'O', 5); at('grass', 770, 1530, 1, 0, () => each(5, i => r(i % 2 ? 'Y' : 'M', PET(-52 + i * 26, 0, -118 + i * 14, 0, i % 2 ? 150 : 210, 54, .4)))); at('brain', 0, 0, 1, 0, () => { dome(1004, 1550, 220, 124, 'E') }) })
  reefB('tang', 800, 1000, 1, 6, 'R', 'Y', 'S'); reefB('butterfly', 490, 1090, 1.18, -4, 'Y', 'O', 'R'); reefB('idol', 1160, 1044, 1.12, -4, 'Y', 'S', 'B'); reefB('damsel', 952, 1200, .9, 6, 'O', 'Y', 'S'); reefB('damsel', 736, 1248, [-.88, .88], 4, 'O', 'Y', 'S'); reefB('sardine', 800, 140, 1.2, -8, 'O', 'Y'); reefB('sardine', 976, 262, [-.88, .88], 12, 'O', 'Y'); reefB('sardine', 604, 262, .86, -12, 'O', 'Y'); reefB('sardine', 1136, 72, .84, -4, 'O', 'Y')
}),
scene('kelpforest', 'Kelp Forest', () => {
  bg('K', 4); pen(4, () => { r('U', P('-10,-10 450,-10 320,1510 -10,1510')); r('U', P('730,-10 880,-10 900,1510 690,1510')); r('U', P('1210,-10 1510,-10 1510,1510 1310,1510')) })
  // Giant kelp: long waving blades, each on a small float at the stem; size and turn change from blade to blade.
  const kelp = (name, t, n, l, w, c, c2, v = 4, start = .06, turn = 56, flip = -1, { over = [], fit = {} } = {}) => at(name, 0, 0, 1, 0, () => { const p = EVEN(t, 40), floats = [], late = []; each(n, i => { const f = fit[i] || {}, lies = over.includes(i), s = (i % 2 ? 1 : -1) * (i === flip ? -1 : 1) * (f.side ?? 1), u = start + (.97 - start) * i / n, { p: q, t: d } = along(p, u), a = Math.atan2(d[1], d[0]) * 180 / Math.PI + s * (f.turn ?? turn + [0, 26, -14, 40, -4, 16, -22][i % 7]), k = (f.l ?? l * [1, .8, 1.16, .7, 1.06, .9, 1.2][i % 7]) * (1 - .2 * u), g = w * (f.w ?? [1, 1.12, .9, .64, 1, 1.16, .86][i % 7]), z = [.5, 1, 1.5][i % 3]
      // Most blades stand away from the stem; one in `over` starts on its other side and hangs across it.
      const m = pol(...q, v ? 26 : 20, lies ? a + 180 : a), b = lies ? m : pol(...q, 10, a), W = EVEN([b, pol(...b, k * .3, a + s * 10 * z), pol(...b, k * .62, a - s * 7 * z), pol(...b, k, a - s * 18 * z)], 24), blade = () => { r(i % 3 ? c : c2, LIMB(W, [g * .36, g * .8, g, g * .96, g * .7, g * .36, 2], 30)); if (v && g > w * .7) RIBS(W, .24, .74, 2, v) }
      blade(); if (lies) late.push(blade); floats.push([...m, v ? 19 : 16]) })
    r(c2, LIMB(p, v ? [18, 18, 17, 15] : [15, 15, 14, 13], 30)); at('over', 0, 0, 1, 0, () => late.forEach(q => q())); at('float', 0, 0, 1, 0, () => floats.forEach(q => r('Y', E(...q)))) })
  reefB('sardine', 652, 420, [-1, 1], -16, 'Y', 'O', 'S', { name: 'shy' })
  pen(4, () => { kelp('back', '560,1530 580,1230 496,890 590,500 560,-30', 9, 236, 27, 'M', 'G', 0, .06, 50, 1); kelp('back', '1010,1530 980,1220 1040,860 990,480 1030,-30', 9, 176, 33, 'M', 'G', 0, .1, 66, 0, { fit: { 8: { l: 140, turn: 80 } } }) })
  land('S', '-10,1420 300,1390 760,1430 1200,1390 1510,1420')
  pen(8, () => { kelp('left', '150,1530 90,1240 140,900 70,520 130,180 90,-40', 13, 262, 36, 'G', 'M', 4, .06, 56, -1, { over: [4, 10], fit: { 5: { l: 170, turn: 44 } } }); kelp('right', '1380,1530 1440,1300 1530,1080 1560,760 1500,460 1410,220 1440,-40', 13, 250, 36, 'G', 'M', 4, .06, 56, -1, { over: [3, 9], fit: { 10: { l: 140, turn: 80 } } }) })
  at('seal', 772, 664, 1.0, -13, () => bold(() => {
    const f = (x, y) => [x, y + 84 * Math.cos((x - 30) / 200)], S = t => warp(B(t), f), I = (t, w = 4) => ink(warp(O(t), f), w)
    r('E', S('-190,60! -250,130 -270,220 -240,270! -190,240 -130,170 -110,90!'))
    const body = S('-474,30 -494,2 -486,-30 -452,-50 -416,-62 -392,-100 -340,-130 -274,-132 -200,-116 -100,-130 40,-132 180,-104 270,-68 330,-58! 360,-96 440,-140 530,-160! 536,-110 500,-60 450,-22! 500,0 550,46 566,104! 500,104 420,76 340,42! 260,74 140,108 0,124 -120,116 -230,106 -330,108 -400,92 -444,62'); r('E', body)
    within(body, () => r('S', S('-480,30! -440,32 -404,44 -366,32 -300,24 -250,40 -120,72 40,84 180,58 300,46! 300,220! -480,220!'))); ink(body)
    // The nose is a dark pad at the very tip; one smiling line below it, and short whiskers on the cheek.
    ink(S('-489,-26 -474,-46 -450,-46 -444,-32 -458,-14 -480,-10'), 4, true); I('-470,-12 -462,6 -438,16 -406,10 -388,-6', 6); pupil(...f(-346, -62), 25); I('-374,-100 -342,-110 -310,-98', 5); I('-262,-42 -250,-28 -262,-16', 5)
    for (const t of ['-418,-26 -388,-32 -358,-26', '-416,-12 -386,-14 -356,-4']) I(t); for (const [x, y] of [[-430, -24], [-430, -10]]) dot(...f(x, y), 5)
    I('340,-50 420,-84 500,-134'); I('360,-30 420,-44 470,-66'); I('352,16 430,44 520,84'); I('370,0 430,10 490,34')
    r('E', S('-150,56 -100,56 -60,90 -40,160 -16,236 -14,270 -38,290 -78,282 -140,220 -176,140 -180,90')); I('-52,270 -80,230 -100,190'); I('-24,268 -46,222 -66,180'); I('-78,274 -104,236 -124,200')
    each(4, i => r('L', warp(E([-60, 60, 170, -190][i], [-70, -40, -56, -60][i], [32, 36, 28, 24][i], [22, 25, 20, 18][i], 6), f))); each(11, i => ink(warp(E([-130, -110, 0, 10, 110, 130, 230, 250, -230, 290, -10][i], [-90, -30, -96, -10, -90, 0, -20, -50, -70, -20, 30][i], [10, 8, 10, 9, 10, 10, 9, 8, 8, 7, 8][i], 7, 8), f), 2, true))
  }, 5))
  at('floor', 0, 0, 1, 0, () => { r('L', B('470,1540! 490,1460 580,1410 690,1420 760,1470 780,1540!')); r('E', B('740,1540! 760,1470 850,1430 960,1450 1010,1500 1020,1540!')); ink(O('550,1450 610,1436 670,1450'), 4); ink(O('820,1470 880,1456 930,1474'), 4); at('star', 1130, 1460, .9, 12, () => { r('O', B(Array.from({ length: 10 }, (_, i) => pol(0, 0, i % 2 ? 42 : 100, -90 + i * 36)))); each(5, i => ink(L([pol(0, 0, 18, -90 + i * 72), pol(0, 0, 72, -90 + i * 72)]), 4)) }) })
reefB('damsel', 712, 1144, 1.1, 10, 'O', 'Y', 'S'); reefB('damsel', 824, 1312, .86, 14, 'O', 'Y', 'S'); reefB('sardine', 764, 92, .8, 8, 'Y', 'O'); reefB('sardine', 802, 192, .56, -3, 'Y', 'O');  bubble(276, 532, 26); bubble(326, 462, 20); bubble(282, 392, 22)
}),
scene('anglerfish', 'Lantern of the Deep', () => {
  bg('U', 4); pen(4, () => { r('L', E(330, 330, 420)); r('P', E(330, 330, 300)); r('O', E(330, 330, 190)) })
  pen(5, () => land('L', '-10,1220 200,1160 420,1226 700,1266 1000,1264 1260,1186 1510,1230'))
  land('E', '-10,1340 300,1296 700,1314 1100,1318 1510,1370')
  at('angler', 826, 800, 1.2, 0, () => bold(() => {
    fin('L', '330,-60 350,10 330,80', '430,-210 500,-160 520,-60 530,40 510,140 430,220', 6, { q: .26, side: .06 })
    fin('L', '20,-250 110,-236 210,-180', '30,-330 90,-390 190,-370 270,-300 280,-190', 5, { q: .26 }); fin('L', '120,240 180,210 240,170', '140,310 210,340 290,300 310,210', 4, { q: .24 })
    r('B', LIMB('-90,-240 -120,-370 -220,-470 -330,-490 -404,-440', [24, 20, 17, 15, 13], 30))
    const jaw = EVEN('-392,-96 -310,-104 -214,-88 -140,-34 -122,38 -164,104 -258,140 -360,130 -440,92', 40), body = B('-392,-96! -340,-176 -220,-256 -60,-286 100,-260 240,-180 330,-84! 352,0 330,96! 240,190 90,264 -80,288 -260,262 -390,190 -440,92! -376,70 -336,20 -332,-40 -356,-80'); r('B', body)
    within(body, () => { r('S', B('-460,130! -320,220 -150,226 20,190 140,150 230,170 300,200! 300,400! -460,400!')) }); ink(body)
    const M = B([Object.assign([...jaw[0]], { corner: true }), ...jaw.slice(1, 40), Object.assign([...jaw[40]], { corner: true }), [-376, 70], [-336, 20], [-332, -40], [-356, -80]]); r('R', M); within(M, () => r('P', B('-460,140! -330,74 -220,66 -160,100! -200,220! -460,220!')))
    const tooth = (u, l, w, lean = 0) => { const { p, t } = along(jaw, u), a = Math.atan2(t[1], t[0]) * 180 / Math.PI + 90 + lean, q = pol(...p, 8, a); r('S', B([Object.assign(pol(...q, w, a + 90), { corner: true }), pol(...pol(...q, l * .5, a), w * .74, a + 80), Object.assign(pol(...q, l, a - 5), { corner: true }), pol(...pol(...q, l * .5, a), w * .56, a - 90), Object.assign(pol(...q, w, a - 90), { corner: true })])) }
    each(5, i => tooth(.05 + i * .078, [84, 104, 86, 72, 56][i], [20, 22, 22, 21, 19][i], -i * 3)); each(5, i => tooth(.95 - i * .072, [66, 58, 74, 58, 48][i], [19, 21, 22, 20, 18][i], i * 3))
    r('O', LIMB(jaw, [13, 16, 18, 19, 19, 19, 18, 16, 13], 44))
    r('S', E(-120, -176, 66)); pupil(-138, -172, 32); at('lid', 0, 0, 1, 0, () => within(E(-120, -176, 66), () => r('O', B('-200,-184! -160,-200 -110,-206 -40,-186! -40,-260! -200,-260!')))); ink(E(-120, -176, 66), 6); ink(O('-30,-146 -14,-176 -22,-210'), 4)
    fin('L', '50,-10 76,30 60,80', '110,-90 190,-90 240,-30 250,40 210,110 120,140', 6, { q: .24, side: .1 })
    ink(O('-30,-60 10,0 -4,80 -40,140'), 5); ink(O('0,-90 44,-60 60,-40'), 4); ink(O('-200,190 -120,196 -50,176'), 4); at('wart', 0, 0, 1, 0, () => each(6, i => r('O', E([40, 112, 172, 236, 288, 256][i], [-196, -150, -196, -116, -34, 120][i], [17, 20, 15, 19, 16, 15][i]), 4))); ink(O('-280,-190 -240,-206 -200,-204'), 4)
  }, 5))
  bold(() => r('Y', B('330,250 384,274 400,332 370,384 318,392 270,362 262,306 286,264')), 4); ink(O('296,320 306,290 330,280'), 5)
  each(10, i => { const a = i * 36 + 8; if (i === 8) return; ink(L([pol(330, 330, 100, a), pol(330, 330, i % 2 ? 130 : 150, a)]), 6) })
  swim(160, 660, 1.1, -24, 'Y', 'O', 0, 'R')
  at('floor', 0, 0, 1, 0, () => {
    for (const [t, c, q] of [['84,1500 62,1390 98,1282', 'R', 1], ['214,1500 240,1330 212,1172', 'P', 1.1], ['330,1500 328,1410 368,1326', 'R', 1.05]]) { const [x, y] = t.split(' ')[2].split(',').map(Number); each(5, i => r(c, PET(x, y + 14, -90 + (i - 2) * 30, 0, 96 * q, 40 * q, .6))); r('S', LIMB(t, [26, 25, 27], 14)); const w = EVEN(t); ink(O([on(w, [27, 27], .84, 1), on(w, [27, 27], .79, 0), on(w, [27, 27], .84, -1)]), 4) }
    r('B', B('-20,1540! -20,1450! 90,1420 240,1440 390,1470 440,1540!')); ink(O('90,1470 160,1456 230,1474'), 4)
    // A starfish lies flat on the mud, all five arms whole; beside it a sea urchin.
    at('arms', 650, 1420, 1, 0, () => { const flat = ([x, y]) => [x, y * .62]; r('O', B(Array.from({ length: 20 }, (_, i) => { const a = -90 + i * 18, k = i % 4; return flat(k === 0 ? pol(0, 0, 134, a) : k === 2 ? pol(0, 0, 72, a) : pol(0, 0, 112, a + (k === 1 ? -5 : 5))) }))); each(5, i => { for (const q of [58, 80, 102]) dot(...flat(pol(0, 0, q, -90 + i * 72)), 5) }) })
    at('brittle', 650, 1420, 1, 0, () => { r('Y', E(0, 0, 30, 20)) })
    at('cucumber', 930, 1468, 1, 0, () => { each(13, i => { const a = -180 + i * 15, m = pol(0, -14, 78, a); ink(P([pol(...m, 9, a + 90), pol(0, -14, i % 2 ? 116 : 104, a), pol(...m, 9, a - 90)]), 3, true) }); const S = B('-88,0! -84,-50 -46,-86 0,-94 46,-86 84,-50 88,0! 50,14 0,18 -50,14'); r('L', S)
      at('urchin', 0, 0, 1, 0, () => within(S, () => { r('P', B('-56,30! -54,-30 0,-94! -24,-34 -20,30!')); r('P', B('56,30! 54,-30 0,-94! 24,-34 20,30!')) })); ink(S); for (const [x, y] of [[0, -46], [0, -18], [-66, -30], [66, -30]]) dot(x, y, 5) })
    for (const [x, l, a] of [[1190, 290, -6], [1330, 260, 8]]) at('pen', x, 1500, 1, a, () => { const S = PET(0, -30, -90, 0, l, l * .44, .5); r('P', S); short(S, () => { ink(L([[0, 0], [0, -l + 10]]), 5); each(6, i => { for (const s of [-1, 1]) ink([['M', 0, -56 - i * l * .12], bow([0, -56 - i * l * .12], [s * l * .15 * Math.sin((i + 1.6) / 7.6 * Math.PI), -92 - i * l * .125], .1 * s)], 4) }) }, 13) })
    r('B', B('1080,1540! 1096,1462 1180,1412 1260,1396 1340,1414 1440,1456 1520,1450! 1520,1540!')); ink(O('1180,1480 1240,1464 1300,1480'), 4); ink(O('1370,1490 1410,1480 1450,1492'), 4) })
  reefB('sardine', 1130, 108, 1.2, -8, 'Y', 'O'); reefB('sardine', 1346, 262, [-.86, .86], 10, 'Y', 'O'); reefB('sardine', 1000, 236, .84, -14, 'Y', 'O')
  for (const [x, y, q] of [[720, 90, 9], [830, 160, 6], [1440, 90, 8], [1230, 330, 7], [90, 880, 9], [170, 960, 6], [60, 1040, 7], [1430, 420, 9], [260, 1060, 8], [640, 180, 6], [900, 60, 7]]) dot(x, y, q * .7)
}),
scene('fishschool', 'Swirling School', () => {
  bg('U', 4); pen(4, () => { r('K', P('150,-10 330,-10 60,1510 -300,1510')); r('K', P('560,-10 700,-10 560,1510 300,1510')); r('K', P('900,-10 1040,-10 1200,1510 920,1510')); r('K', P('1260,-10 1400,-10 1800,1510 1500,1510')); land('S', '-10,1400 240,1370 520,1420 900,1450 1200,1420 1510,1390') })
  dome(304, 1540, 210, 110, 'P'); seafan(150, 1540, .8, 'R', -4)
  at('corner', 0, 0, 1, 0, () => { r('O', CORAL(1420, 1540, -92, [0, 90, 34, [-34, 90, 26], [4, 120, 26, [-24, 70, 22], [24, 70, 22]]])); dome(1270, 1545, 220, 140, 'M'); tubes('Y', 'O', [[1100, 1540, 1092, 1440, 36], [1010, 1540, 1000, 1476, 32]]) })
  // The school in loose groups, the small ones behind: above it swims away to the left, below it comes back to the right. t: the way of the body from the nose to the tail, L its length; kind 0 dark back, 1 bands, 2 pale belly.
  // `tucked`: its tail lies wholly behind the next one.
  const one = (t, L, [c, c2, c3, c4], kind, tucked) => { const f = spineOA(t, 104, t[0][0] > t.at(-1)[0] ? -1 : 1, .98), big = L > 280, w = Math.max(10, Math.min(18, L / 22)), e = Math.max(6, L / 38)
    at('school', 0, 0, 1, 0, () => { const body = f.sh('0,3 5,-6 15,-15 30,-21 46,-21 62,-15 76,-8 85,-6! 85,7! 76,9 62,15 46,20 30,20 15,15 4,9'), tail = f.sh('83,-7! 91,-16 107,-29! 105,-13 103,0 105,13 107,29! 91,16 83,7!')
      const back = f.sh('22,-16! 28,-31 38,-37 48,-34 57,-34 67,-29 75,-18 77,-6!'), under = big ? ['53,15! 57,33 70,30 77,18 78,6!', '23,17! 29,33 43,40! 49,28 47,18!'].map(q => f.sh(q)) : [f.sh('40,17! 46,36 62,37 74,24 78,6!')]
      const fins = tucked ? [back, ...under.slice(0, tucked - 1)] : [tail, back, ...under]; halo([body, ...fins], w); for (const q of fins) r(c, q, 5)
      r(c2, body, 5); within(body, () => { for (const q of [['10,-60! 90,-60! 90,-2! 66,-2 44,-6 26,-8 10,-8!'], big ? ['38,-40! 43,0 38,40! 50,40! 55,0 50,-40!', '65,-40! 69,0 65,40! 95,40! 95,-40!'] : ['43,-40! 48,0 43,40! 62,40! 67,0 62,-40!'], ['10,60! 90,60! 90,2! 66,4 44,6 26,6 10,6!']][kind]) r(c3, f.sh(q), 5); r(c4, f.sh('-10,-40! 20,-40! 27,-12 27,8 19,40! -10,40!'), 5) }); ink(body, 5)
      if (big) { for (const q of ['34,-24 37,-31', '45,-24 48,-29', '56,-21 60,-28', '60,19 64,26', '33,22 38,32', '89,-8 99,-19', '89,8 99,19']) f.ink(q); f.ink('19,-9 22,-1 19,9') } if (kind !== 1) f.ink(kind ? '34,-6 42,-8 49,-4' : '34,6 42,4 49,8')
      pupil(...f(12, -4), e); f.ink('1,6 6,8 9,6', 5) }) }
  // The way of a fish with its middle at x, y: dir -1 to the left, `tilt` the slope of its nose (+ is up), `arc` the bend of its back.
  const way = (x, y, L, dir, tilt = 0, arc = 0) => Array.from({ length: 9 }, (_, i) => { const u = .5 - i / 8, c = Math.cos(tilt / 57.3), s = Math.sin(tilt / 57.3), a = u * L, b = arc * L * (4 * u * u - .5); return [x + dir * (a * c + b * s), y - a * s + b * c] })
  const reds = ['R', 'Y', 'O', 'S'], violets = ['L', 'P', 'S', 'L'], golds = ['O', 'S', 'R', 'Y']
  at('distant', 0, 0, 1, 0, () => { for (const [x, y, k, a] of [[764, 356, .62, -8], [986, 388, .52, -6], [800, 452, .5, -4]]) reef('sardine', x, y, k, a, 'M', 'M') })
  // [x, y, length, direction, slope, bend, colors, kind]
  for (const [x, y, L, dir, tilt, arc, cs, kind, tucked] of [[116, 272, 196, -1, -28, .05, violets, 2], [344, 96, 190, -1, -4, .04, golds, 1, 1], [466, 156, 262, -1, -6, .05, reds, 0],
    [1424, 96, 250, -1, 8, .04, reds, 0], [950, 98, 190, -1, -4, .04, violets, 2, 1], [1076, 176, 304, -1, 6, .05, golds, 1], [1400, 330, 276, -1, 26, .05, violets, 2],
    [1364, 1076, 216, 1, 18, .05, golds, 1, 2], [1214, 1190, 316, 1, 12, .06, reds, 0], [790, 1112, 200, 1, 6, .04, reds, 0, 1], [660, 1206, 312, 1, 0, .05, violets, 2], [300, 968, 220, 1, -14, .04, reds, 0], [120, 1060, 300, 1, -12, .05, golds, 1]]) one(way(x, y, L, dir, tilt, arc), L, cs, kind, tucked)
  // Two large ones in front, in the middle of the ring: every fin with its rays, the body banded or striped, scales between.
  const hero = (t, L, [c, c2, a, b, h, w], bands) => { const f = spineOA(t, 104, t[0][0] > t.at(-1)[0] ? -1 : 1, 1.1), A = s => s.split(' ').map(q => f(...q.split(',').map(Number))), k = L / 104, m = bands ? 1 : 0
    at('hero', 0, 0, 1, 0, () => { const body = f.sh('0,3 4,-5 14,-15 30,-21 46,-21 62,-15 76,-8 86,-6! 86,7! 76,9 62,15 46,20 30,20 15,16 4,10')
      bold(() => { fin(c + c2, A('82,-6 84,0 82,7'), A(bands ? '111,-29 105,-14 102,0 105,14 111,29' : '107,-34 104,-17 102,0 104,17 107,34'), 6, { q: .05, line: 6 }); fin(c + c2, A('20,-14 40,-18 58,-13 80,-5'), A('27,-33 40,-40 60,-34 84,-15'), 6 + m, { q: .1, line: 6 })
        fin(c + c2, A('54,14 66,11 80,5'), A('60,35 74,33 86,17'), 3 + m, { q: .1, line: 6 }); fin(c + c2, A(bands ? '26,17 36,18 46,16' : '24,17 33,18 42,17'), A(bands ? '30,38 43,42 54,33' : '26,38 37,42 47,34'), 2 + m, { q: .1, line: 6 }); r(a, body, 6) }, 6)
      within(body, () => { for (const q of bands ? ['37,-40! 42,0 37,40! 47,40! 52,0 47,-40!', '57,-40! 61,0 57,40! 66,40! 70,0 66,-40!', '75,-40! 78,0 75,40! 95,40! 95,-40!'] : ['18,-14! 50,-14 92,-5! 92,-1! 50,-6 18,-6!', '18,2! 50,3 92,1! 92,5! 50,12 18,10!']) r(b, f.sh(q), 6); r(h, f.sh('-10,-40! 22,-40! 29,-12 29,8 21,40! -10,40!'), 6) }); ink(body, 7)
      for (const [x, y] of bands ? [[34, -12], [35, -6], [54, -12], [55, -6], [54, 12], [71, -6], [71, 5]] : [[36, -2], [44, -2], [52, -2], [60, -2], [68, -1.5]]) f.ink(`${x - 1.2},${y - 1.8} ${x + .8},${y} ${x - 1.2},${y + 1.8}`, 4)
      f.ink(bands ? '20,-10 24,-1 20,10' : '25,-3 25.5,4 22,11', 5); f.ink('2,7 6,9 10,7', 6); 
      bold(() => fin(c + c2, A(bands ? '30,0.5 31,3 30,5.5' : '26.5,4 27.5,6.5 26,9'), A(bands ? '46,-11 54,-4 55,6 47,15' : '45,-3 53,4 52,14 42,21'), 3 + m, { q: .07, line: 6 }), 2)
      at('look', 0, 0, 1, 0, () => { const u = bands ? 13 : 13.8, e = f(u, -4); r(w, E(...e, Math.max(42, 6 * k)), 6); pupil(...f(u - .5, -4), Math.max(16, 2.3 * k)) }) }) }
  hero([[160, 632], [246, 578], [346, 534], [446, 506], [546, 490], [626, 484]], 496, ['L', 'P', 'S', 'M', 'P', 'S'], false)
  hero([[1336, 676], [1236, 714], [1116, 746], [986, 764], [866, 762], [776, 746], [726, 732]], 636, ['R', 'O', 'Y', 'O', 'S', 'M'], true)
  bubble(1420, 640, 28); bubble(1450, 570, 21); bubble(1390, 570, 21); bubble(90, 800, 28); bubble(130, 730, 21); bubble(74, 720, 17); bubble(716, 168, 24); bubble(746, 96, 22)
}),
scene('walrus', 'Old Walrus', () => {
  bg('K', 4); pen(5, () => { r('O', E(1270, 230, 120)); r('S', warp(BANK(0), (x, y) => [270 + x * 1.1, 180 + y * 1.1])); r('S', warp(BANK(1), (x, y) => [990 + x * .7, 90 + y * .8])); ink(O('200,136 226,102 266,102'), 4); ink(O('318,130 346,120 370,140'), 4); land('U', '-10,760 1510,750')
    r('M', P('-20,780 -20,520 70,430 150,510 240,480 330,660 356,776')); r('L', P('70,430 150,510 130,610 184,782 34,782 90,580')); r('M', P('1080,772 1126,570 1220,450 1330,430 1430,500 1520,460 1520,780 1430,776 1396,650 1326,610 1266,656 1250,776')); at('shade', 0, 0, 1, 0, () => r('L', P('1220,450 1330,430 1430,500 1412,570 1396,650 1326,610 1266,656 1250,776 1196,774 1212,640 1240,540')))
    for (const [x, y, w] of [[70, 836, 50], [240, 816, 50], [150, 876, 50], [1230, 800, 50]]) ink(O([[x - w, y], [x, y - 14], [x + w, y]]), 4) })
  // Small floes drift between the bergs and the near ice.
  at('drift', 0, 0, 1, 0, () => pen(5, () => { r('L', P('-20,956 90,962 196,940 180,976 80,996 -20,992')); r('M', P('-20,922 70,906 160,916 196,940 90,962 -20,956')); r('L', P('1320,826 1420,842 1530,834 1530,864 1420,874 1336,856')); r('M', P('1320,826 1390,798 1530,796 1530,834 1420,842')) }))
  // The floe: its flat top, and an edge of even thickness with a few upright breaks; before it open water.
  bold(() => { r('L', P('-20,1300 1520,1300 1520,1440 1290,1470 990,1458 700,1474 410,1460 160,1468 -20,1440')); r('M', P('-20,1060 90,1010 260,1040 420,1020 750,1050 1080,1010 1250,1040 1400,1000 1520,1040 1520,1380 1290,1408 990,1396 700,1412 410,1398 160,1406 -20,1380')) }, 2)
  for (const t of ['160,1406 160,1468', '410,1398 410,1460', '700,1412 700,1474', '990,1396 990,1458', '1290,1408 1290,1470']) ink(L(t), 5)
  at('walrus', 750, 740, 1.0, 0, () => bold(() => {
    // One mass from the brow to the ice: the neck lies in folds that run from behind the cheeks into the shoulders.
    const S = B('-470,480! -530,380 -520,240 -450,110 -360,20 -290,-50 -262,-120 -250,-220 -206,-320 -120,-384 0,-404 120,-384 206,-320 250,-220 262,-120 290,-50 360,20 450,110 520,240 530,380 470,480! 300,546 0,574 -300,546');
    // The rump shows behind the shoulder; from it both hind flippers trail over the ice, one behind the other.
    at('hindfar', 0, 20, 1, 0, () => { r('O', B('480,330! 540,258 592,196 640,148! 668,158 668,186! 700,192 698,222! 714,246 690,266! 640,310 580,350 520,380!')); for (const t of ['578,274 612,234 640,204', '590,300 638,262 672,236']) ink(O(t), 4) })
    at('rump', 0, 0, 1, 0, () => r('B', B('380,60! 450,110 520,190 566,270 584,350 572,420 530,470! 400,470!')))
    at('hind', 10, 50, 1, 0, () => { r('O', B('420,330! 520,300 600,276 660,262! 690,284 684,312! 710,332 700,360! 712,384 690,408! 600,424 500,440!')); for (const t of ['560,318 610,302 652,294', '560,350 620,342 672,340', '556,382 620,382 670,386']) ink(O(t), 4) })
    r('B', S)
    // Three rolls of the neck on each side, from the outline in to the chest or down to the flipper.
    within(S, () => { for (const s of [-1, 1]) for (const t of ['-300,-120 -288,-60 -296,10 -272,80 -210,130 -150,150', '-420,40 -396,60 -396,140 -350,210 -280,254 -190,276', '-520,150 -484,176 -466,246 -412,306 -310,350']) ink(warp(O(t), (x, y) => [x * -s, y]), 6) })
    // The pale chest, from the throat down between the flippers.
    at('chest', 0, 0, 1, 0, () => { within(S, () => r('P', B('0,20 120,60 190,170 214,300 230,420 210,600! -210,600! -230,420 -214,300 -190,170 -120,60'), 5)); ink(S) })
    // Two rolls of the belly, from flipper to flipper.
    at('roll', 0, 0, 1, 0, () => within(B('0,20 120,60 190,170 214,300 230,420 210,600! -210,600! -230,420 -214,300 -190,170 -120,60'), () => within(S, () => { r('S', B('-260,404! -120,440 0,452 120,440 260,404! 260,640! -260,640!'), 5); r('P', B('-260,478! -120,508 0,518 120,508 260,478! 260,640! -260,640!'), 5) })))
    ink(S)
    const both = (t, w = 5) => { ink(O(t), w); ink(warp(O(t), (x, y) => [-x, y]), w) }
    // The small folds end free, before the outline, the chest and the flippers.
    for (const t of ['-334,60 -340,108 -318,150', '-430,140 -430,186 -404,226', '-306,150 -280,176 -250,192']) both(t, 4)
    ink(O('-20,220 0,226 20,220'), 5)
    // Flippers: broad flat wedges turned outward, ribbed, their hind edge in soft waves.
    // The arm comes out from under the last fold of the neck; its outer edge is the outline of the shoulder.
    // Its outer edge is the very outline of the body, down to the elbow.
    const edge = EVEN('-470,480! -530,380 -520,240 -450,110 -360,20 -290,-50 -262,-120 -250,-220 -206,-320 -120,-384 0,-404 120,-384 206,-320 250,-220 262,-120 290,-50 360,20 450,110 520,240 530,380 470,480!', 200).slice(0, 60).filter(([, y], i) => y > 150 && y < 372 && i % 2 === 0)
    const arm = B(Object.assign([edge.at(-1)], { 0: Object.assign([...edge.at(-1)], { corner: true }) }).concat('-470,200 -458,250 -408,306 -310,346 -232,386 -184,440 -164,506 -176,556 -240,594 -320,604! -370,620 -420,608! -470,616 -510,594! -560,592 -590,564! -640,550 -664,522 -640,492! -588,460 -552,416'.split(' ').map(q => Object.assign(q.replace('!', '').split(',').map(Number), { corner: q.endsWith('!') })), edge.slice(0, -1))), hand = B('-700,404! -560,398 -450,392 -330,410 -230,446 -100,520! -100,700! -700,700!')
    for (const s of [-1, 1]) { const m = sh => s < 0 ? sh : warp(sh, (x, y) => [-x, y]); at('shoulder', 0, 0, 1, 0, () => r('B', m(arm))); within(m(arm), () => r('O', m(hand), 5)); ink(m(arm)) }
    for (const t of ['-626,518 -520,498 -440,462 -390,430', '-586,560 -490,532 -400,490 -330,448', '-508,592 -430,564 -350,516 -286,470', '-418,606 -360,580 -300,540 -248,494', '-320,602 -280,574 -240,540 -210,510']) both(t, 4); for (const [x, y, a] of [[-656, 524, 172], [-556, 586, 140], [-472, 610, 118], [-374, 614, 106]]) for (const s of [-1, 1]) ink(warp(LIMB([pol(x, y, -18, a), pol(x, y, -8, a), pol(x, y, 6, a)], [6, 6, 1], 10), (u, v) => [u * -s, v]), 2, true)
    ink(O('-100,-346 -40,-330 0,-338 40,-330 100,-346'), 5); ink(O('-80,-306 -30,-292 0,-298 30,-292 80,-306'), 5); ink(O('-50,-266 0,-256 50,-266'), 4)
    r('R', B('-70,60! 0,30 70,60! 56,112 0,130 -56,112'))
    pair('S', B('-122,40! -142,150 -126,280 -80,390! -58,270 -50,150 -44,40!')); both('-108,190 -110,240 -98,300', 4); both('-84,180 -84,220 -80,260', 4)
    const pad = B('0,-126! -60,-166 -156,-150 -218,-76 -220,20 -170,88 -90,100 -24,64 0,16!'); pair('O', pad)
    r('L', B('-66,-150 -32,-178 32,-178 66,-150 52,-110 0,-90 -52,-110')); pairInk(E(-28, -138, 11, 8), 2, true); ink(L('0,-90 0,16'), 6)
    for (const s of [-1, 1]) { pupil(s * 122, -216, 26); ink(O([[s * 170, -212], [s * 150, -246], [s * 114, -258], [s * 78, -238]]), 6); ink(O([[s * 84, -188], [s * 118, -174], [s * 156, -186]]), 5); ink(O([[s * 72, -284], [s * 118, -302], [s * 164, -282]]), 6)
      // Stiff bristles, rooted in the pads and hanging over them.
      short(s < 0 ? pad : warp(pad, (x, y) => [-x, y]), () => { for (const [x, y, u, v] of [[190, -40, 206, 60], [168, -10, 180, 110], [144, 10, 148, 124], [118, 20, 116, 134], [92, 22, 84, 130], [66, 20, 54, 112], [42, 8, 28, 90]]) ink(O([[s * x, y], [s * (x + (u - x) * .3 + 6), (y + v) / 2], [s * u, v]]), 5) }, 14); for (const [x, y] of [[60, -100], [100, -114], [140, -104], [46, -60], [86, -70], [128, -64], [70, -26], [110, -28]]) dot(s * x, y, 5) }
  }, 5))
  // Blown snow lies on the floe beside the flippers.
  at('snow', 0, 0, 1, 0, () => pen(5, () => { r('S', B('-20,1130! 40,1096 100,1104 140,1140 120,1176 50,1190 -20,1184!')); r('S', B('1520,1290! 1470,1264 1420,1280 1380,1320 1420,1346 1520,1350!')); r('S', B('640,1386! 690,1352 750,1338 820,1352 862,1386! 750,1394')) }))
  for (const t of ['30,1146 60,1136 90,1142', '1440,1308 1466,1300 1492,1310', '720,1366 750,1358 782,1366', '22,1240 46,1230 70,1238', '60,1340 110,1330 150,1344']) ink(O(t), 4)
  gullsOA([[720, 170, .9], [630, 260, .7]])
}),
]
