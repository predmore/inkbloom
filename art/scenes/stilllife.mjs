import { ARC, ARCH, E, F, L, P, PET, Q, RR, SEC, STAR, T, along, at, bg, bold, cloud, daisy, dot, each, ink, land, pair, pairInk, pen, pol, pot, r, rnd, scene, short, star, within } from '../kit.mjs'
// Still lifes. Vessels are turned with lathe(), boxes and books stand before a camera(), so that circles and edges agree.
// ---- construction: turned bodies, a camera, things lying on a plane
const rad = Math.PI / 180, sin = a => Math.sin(a * rad), cos = a => Math.cos(a * rad)
// Soft lines through points that may lie close together or far apart (centripetal Catmull-Rom): no bumps, no flat spots.
// B and O of the kit, drawn that way; "!" makes a corner.
const pts2 = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => { const p = q.replace('!', '').split(',').map(Number); if (q.endsWith('!')) p.corner = true; return p }) : t
const soft = (p, closed) => {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[i], out = [['M', p[0][0], p[0][1]]], gap = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])) || .01
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), g = gap(b, c), reach = (o, m, q) => { const h = gap(o, m); return [0, 1].map(k => (h * h * q[k] - g * g * o[k] + (2 * h * h + 3 * h * g + g * g) * m[k]) / (3 * h * (h + g))) }
    let u = a && reach(a, b, c), v = e && reach(e, c, b); if (!u && !v) { out.push(['L', c[0], c[1]]); continue }
    u ??= [0, 1].map(k => (b[k] + v[k]) / 2); v ??= [0, 1].map(k => (c[k] + u[k]) / 2); out.push(['C', ...u, ...v, c[0], c[1]])
  }
  return out
}
const smooth = (t, closed) => {
  let p = pts2(t); const first = p.findIndex(q => q.corner); if (closed && first < 0) return [...soft(p, true), ['Z']]
  if (closed) p = [...p.slice(first), ...p.slice(0, first), p[first]]
  const out = [['M', p[0][0], p[0][1]]]; let run = [p[0]]; for (let i = 1; i < p.length; i++) { run.push(p[i]); if (p[i].corner || i === p.length - 1) { out.push(...soft(run).slice(1)); run = [p[i]] } }
  return closed ? [...out, ['Z']] : out
}
const B = t => smooth(t, true)
const O = t => smooth(t, false)
// The same for a dense row of points on a curve: each stretch between corners is drawn with as few curves as follow it closely.
const fit = p => {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) || .001
  p = p.flatMap((q, i) => { if (!i) return [q]; const l = far(p[i - 1], q), near = Math.min(i > 1 ? far(p[i - 2], p[i - 1]) : 1e9, i < p.length - 1 ? far(q, p[i + 1]) : 1e9), m = l > 2.2 * near ? Math.ceil(l / Math.max(near, 6)) : 1; return Array.from({ length: m }, (_, k) => [mix(p[i - 1][0], q[0], (k + 1) / m), mix(p[i - 1][1], q[1], (k + 1) / m)]) })
  const n = p.length; if (n < 3) return p.slice(1).map(q => ['L', ...q])
  const h = [], s = [], len = [0]; for (let i = 0; i + 1 < n; i++) { h.push(far(p[i], p[i + 1])); len.push(len[i] + h[i]); s.push([(p[i + 1][0] - p[i][0]) / h[i], (p[i + 1][1] - p[i][1]) / h[i]]) }
  const way = i => i === 0 ? [0, 1].map(k => s[0][k] + (s[0][k] - s[1][k]) * h[0] / (h[0] + h[1])) : i === n - 1 ? [0, 1].map(k => s[n - 2][k] + (s[n - 2][k] - s[n - 3][k]) * h[n - 2] / (h[n - 2] + h[n - 3])) : [0, 1].map(k => (s[i - 1][k] * h[i] + s[i][k] * h[i - 1]) / (h[i - 1] + h[i]))
  const part = (i, j) => {
    const a = way(i), b = way(j), l = len[j] - len[i], f = l / 3, u = [p[i][0] + a[0] * f, p[i][1] + a[1] * f], v = [p[j][0] - b[0] * f, p[j][1] - b[1] * f]
    let worst = 0; for (let q = i + 1; q < j; q++) { const t = (len[q] - len[i]) / l, w = 1 - t; worst = Math.max(worst, far(p[q], [0, 1].map(k => w ** 3 * p[i][k] + 3 * w * w * t * u[k] + 3 * w * t * t * v[k] + t ** 3 * p[j][k]))) }
    if (worst < .9 || j - i < 2) return [['C', ...u, ...v, p[j][0], p[j][1]]]
    let m = i + 1; while (m < j - 1 && len[m] < (len[i] + len[j]) / 2) m++; return [...part(i, m), ...part(m, j)]
  }
  return part(0, n - 1)
}
const dense = (p, closed) => {
  const first = p.findIndex(q => q.corner); if (closed) p = first < 0 ? [...p, p[0]] : [...p.slice(first), ...p.slice(0, first), p[first]]
  const out = [['M', p[0][0], p[0][1]]]; let run = [p[0]]; for (let i = 1; i < p.length; i++) { run.push(p[i]); if (p[i].corner || i === p.length - 1) { out.push(...fit(run)); run = [p[i]] } }
  return closed ? [...out, ['Z']] : out
}
const mix = (a, b, t) => a + (b - a) * t
// A shape as points, 12 to a curve.
const walk = sh => { const out = []; for (const [o, ...v] of sh) if (o === 'M' || o === 'L') out.push([v[0], v[1]]); else if (o === 'C') { const [x, y] = out.at(-1); for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; out.push([u ** 3 * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t ** 3 * v[4], u ** 3 * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t ** 3 * v[5]]) } } return out }
// Marks the sharp bends of a row of points as corners, so that B and O keep them.
const bend = (p, closed = false, most = 24) => { const n = p.length; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], w = Math.abs(((Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0])) / rad + 540) % 360 - 180); const v = [q[0], q[1]]; if (w > most && (closed || i && i < n - 1) || !closed && (!i || i === n - 1)) v.corner = true; return v }) }
const tidy = (p, least = 3) => p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > least)
const area = (p, most) => { p = tidy(p); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 3) p.pop(); return dense(bend(p, true, most), true) }
const way = p => dense(bend(tidy(p)))
const steps = (a, b, most = 10) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / most)); return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n)) }
// A body turned on a wheel. `t`: its right side "radius,height" from the top to the foot; k: how round its circles look
// (0 from the side, .3 from above). Angles run from -90 (left edge) over 0 (front) to 90 (right edge).
const lathe = (t, k = .18) => {
  const line = walk(O(t)), top = line[0][1], foot = line.at(-1)[1]
  const R = y => { if (y <= top) return line[0][0]; for (let i = 1; i < line.length; i++) if (line[i][1] >= y) { const [a, b] = [line[i - 1], line[i]]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)) } return line.at(-1)[0] }
  const at = (a, y) => [R(y) * sin(a), y + k * R(y) * cos(a)]
  const arc = (y, a, b) => steps(a, b).map(q => at(q, y))
  const side = (y0, y1, a = 90) => { const p = line.filter(q => q[1] > y0 + 1 && q[1] < y1 - 1); return [at(a, y0), ...p.map(q => at(a, q[1])), at(a, y1)] }
  return {
    R, at, top, foot, k,
    body: () => area([...arc(top, 270, 90), ...side(top, foot).slice(1), ...arc(foot, 90, -90).slice(1), ...side(top, foot, -90).reverse().slice(1)], 48),
    mouth: (y = top, f = 1) => E(0, y, R(y) * f, R(y) * k * f),
    band: (y0, y1, a = -90, b = 90) => area([...arc(y0, a, b), ...side(y0, y1, b).slice(1), ...arc(y1, b, a).slice(1), ...side(y0, y1, a).reverse().slice(1)], 48),
    ring: (y, a = -90, b = 90) => way(arc(y, a, b)),
    rib: (a, y0 = top, y1 = foot) => way(side(y0, y1, a)),
    // A flat shape (x in degrees, y the height) laid round the body.
    wrap: sh => { const p = tidy(walk(sh), .4), q = R((top + foot) / 2) * rad; if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .4) p.pop(); const c = bend(p.map(([a, y]) => [a * q, y]), true, 30); return dense(p.map(([a, y], i) => Object.assign(at(a, y), c[i].corner ? { corner: true } : {})), true) },
    wrapLine: sh => way(walk(sh).map(([a, y]) => at(a, y)))
  }
}
// A camera: x to the right, y up, z to the viewer; returns the place on the page.
const camera = ({ x = 750, y = 900, yaw = 0, pitch = 25, far = 4200, k = 1 }) => (X, Y, Z) => { const a = X * cos(yaw) + Z * sin(yaw), b = -X * sin(yaw) + Z * cos(yaw), u = Y * cos(pitch) - b * sin(pitch), v = Y * sin(pitch) + b * cos(pitch), s = k * far / (far - v); return [x + a * s, y - u * s] }
const face = (f, ...p) => P(p.map(q => f(...q)))
const edge = (f, ...p) => L(p.map(q => f(...q)))
const disk = (f, x, y, z, q) => B(steps(0, 345).map(a => f(x + q * cos(a), y, z + q * sin(a))))
// A flat drawing put on any plane g(u, v).
const onto = (g, sh) => sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(...g(v[i], v[i + 1])); return q })
// ---- living things
// A leaf with a bent midrib and side veins; x, y is its foot.
const Leaf = (x, y, a, l, w = l * .5, c = 'G', bow = 0, veins = 3, name = 'leaf') => at(name, x, y, 1, a, () => {
  const m = t => [l * t, bow * 4 * t * (1 - t)], h = t => w * .5 * Math.sin(Math.PI * Math.min(1, t * .92 + .04) ** .8)
  r(c, B([[0, 0], ...[.12, .3, .5, .7, .88].map(t => [m(t)[0], m(t)[1] - h(t)]), [l, 0], ...[.88, .7, .5, .3, .12].map(t => [m(t)[0], m(t)[1] + h(t)])].map((q, i) => { if (i === 0 || i === 6) q.corner = true; return q })))
  ink(O([m(.1), m(.3), m(.5), m(w < 72 ? .55 : .76)]), 4)
  each(veins, i => { const t = .2 + i * .3 / Math.max(1, veins - 1); for (const s of [-1, 1]) { const e = Math.min(.95, t + .17), b = m(t), c2 = m(e); ink(L([b, [c2[0], c2[1] + s * Math.max(h(e) * .3, Math.min(h(e) * .6, h(e) - 19))]]), 4) } })
})
// A rose from the front, about q wide each way: five outer petals with rolled edges, three inner ones, a curled heart.
const Rose = (x, y, q, a = 0, c = 'R', c2 = 'P', first = 1.12) => at('rose', x, y, q / 100, a, () => {
  const outer = ['-12,-20! -62,-34 -84,-72 -54,-104 -14,-100! 22,-116 66,-96 70,-52 14,-20!', '-12,-20! -70,-40 -72,-86 -34,-108 8,-104! 44,-104 72,-76 58,-38 14,-20!']
  each(5, i => at('p', 0, 0, i ? 1 : first, i * 72 + 8, () => { r(i % 2 ? c2 : c, B(outer[i % 2])); if (i || first > 1) ink(O(i % 2 ? '-56,-82 -30,-96 0,-92' : '56,-84 30,-100 4,-92'), 4) }))
  each(3, i => at('m', 0, 0, 1, i * 120 - 24, () => r(i % 2 ? c : c2, B('-26,6! -66,-14 -64,-58 -22,-72! 24,-80 62,-50 52,-8 22,8!'))))
  r(c, B('-44,-4 -28,-40 14,-46 44,-16 36,28 -2,44 -36,30')); if (q >= 145) r(c2, B('-26,-10 -6,-32 24,-22 28,8 6,28 -20,18')); ink(O('-26,2 -14,16 6,14 14,0 4,-14 -10,-8 -6,2'), 5)
})
// The same from the side: cup, turned-out petals, calyx and stem end.
const RoseSide = (x, y, q, a = 0, c = 'R', c2 = 'P', g = 'G') => at('rose', x, y, q / 100, a, () => {
  r(g, B('0,70! -40,78 -72,62 -104,76! -78,34 -40,34! 40,34! 78,34 104,76! 72,62 40,78!')); r(c, B('-72,-50! -60,-92 0,-108 60,-92 72,-50! 40,0 -40,0!')); r(c2, B('-50,-54 -30,-82 14,-86 48,-64 42,-34 0,-22 -40,-30')); ink(O('-26,-50 -8,-64 18,-60 26,-46 6,-36 -12,-44 0,-52'), 5)
  r(c, B('-74,-58! -50,-30 0,-18 50,-30 74,-58! 84,0 52,62 0,84 -52,62 -84,0!'))
  r(c2, B('-76,-62! -114,-52 -120,-4 -92,40 -50,68 0,84! -14,40 -34,-4 -56,-36!')); r(c2, B('76,-64! 118,-50 122,4 88,50 46,74 0,84! 2,46 24,4 52,-34!')); ink(O('-92,-34 -84,6 -52,44'), 4); ink(O('94,-34 84,10 50,48'), 4)
})
// A half-open rose seen from the side, a little from above: sepals, turned-out petals and a deep cup.
const RoseCup = (name, x, y, q, a = 0, c = 'R', c2 = 'P', g = 'G') => at(name, x, y, q / 100, a, () => {
  for (const s of ['-20,84! -60,84 -96,104 -118,138! -72,140 -30,126 0,98!', '20,84! 60,84 94,106 112,142! 68,140 28,126 0,98!']) r(g, B(s))
  r(c2, B('-64,-40! -86,-84 -58,-118 -14,-112! 26,-128 74,-106 66,-40!')); r(c, B('-58,-56! -100,-66 -124,-34 -116,16 -80,70 0,100! -20,40!')); r(c, B('58,-56! 100,-68 124,-34 116,18 78,72 0,100! 20,40!'))
  r(c2, B('-72,-44! -70,-84 -34,-100 4,-98 46,-98 74,-78 72,-40! 74,20 50,78 0,102 -50,78 -76,20')); r(c, E(0, -56, 60, 38)); r(c2, E(2, -55, 35, 23)); ink(O('-12,-56 0,-64 14,-56 6,-46 -4,-50'), 4)
  r(c, B('72,-40! 40,-8 -8,24 -54,30! -40,72 -10,96 0,102! 50,78 76,20')); r(c2, B('-72,-44! -40,-20 -8,2 22,8! 6,50 -10,80 0,102! -52,80 -78,20')); r(g, B('-26,92! 0,84 26,92! 20,114 0,120 -20,114'))
  for (const t of ['-104,-34 -100,8 -72,50', '104,-34 100,8 74,46', '-54,0 -46,36 -28,64', '54,8 48,40 30,64']) ink(O(t), 4)
})
const Apple = (x, y, q, a = 0, c = 'R', g = 'G') => at('apple', x, y, q / 100, a, () => {
  r(c, B('0,-68 34,-92 82,-78 106,-20 92,46 52,94 20,92 0,84 -20,92 -52,94 -92,46 -106,-20 -82,-78 -34,-92')); ink(O('-84,-8 -80,-36 -62,-56'), 5)
  ink(O('-46,-62 -22,-48 2,-44 26,-48 48,-62'), 5); if (g) Leaf(6, -78, -28, 92, 46, g, 6, 2); r('B', B('-7,-46! -4,-80 8,-116! 26,-110! 12,-78 9,-46!'))
})
const Orange = (x, y, q, c = 'O', navel = 0, skip = []) => at('orange', x, y, q / 100, navel, () => { r(c, E(0, 0, 100)); ink(STAR(30, -54, 14, 5, .35), 4); for (const [u, v] of [[-50, -20], [-20, 20], [-60, 20], [20, 50], [-30, 58], [56, 16], [-10, -40], [60, -20]].filter((_, i) => !skip.includes(i))) dot(u, v, 3) })
const Pear = (x, y, q, a = 0, c = 'Y', c2 = 'S', skip = []) => at('pear', x, y, q / 100, a, () => {
  r(c, B('0,-142 34,-126 46,-84 60,-30 98,30 92,90 44,122 0,118 -44,122 -92,90 -98,30 -60,-30 -46,-84 -34,-126')); if (c2) r(c2, B('-66,16! -40,-22 -26,-66! -16,-30 -34,30 -50,64! -72,50!'))
  r('B', B('-6,-134! -2,-166 14,-196! 30,-188! 16,-162 9,-134!')); ink(O('30,-104 40,-66 54,-26 82,20 84,72 60,100'), 4); for (const [u, v] of [[-10, -100], [8, -78], [-14, -56], [6, -30], [-20, -14], [16, 4], [-40, 20], [-6, 26], [34, 30], [-24, 58], [12, 58], [44, 70], [0, 92]].filter((_, i) => !skip.includes(i))) dot(u, v, 3)
})
// A bunch of grapes hanging from x, y: rows of `n` berries, drawn from the tip so that upper ones lie on top.
const Bunch = (x, y, q, a, rows, c = 'L', c2 = 'U', lit = 99) => at('grapes', x, y, 1, a, () => { const all = rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * q * 1.62 + (j % 2 ? 5 : -5), q + j * q * 1.42 + (i % 2 ? 7 : -4), i + j])).reverse(); for (const [k, [u, v, i]] of all.entries()) { r(i % 3 ? c : c2, E(u, v, q, q * 1.06)); if (k >= all.length - lit) ink(O([[u - q * .55, v - q * .1], [u - q * .4, v - q * .45], [u - q * .08, v - q * .6]]), 4) } })
// One banana along the points from its stalk to its tip, w its half width: tapered at both ends, with one ridge and a dark tip.
const Banana = (t, w, c = 'Y', near = true) => at('banana', 0, 0, 1, 0, () => {
  const h = [.24, .27, .5, .82, 1, 1, .86, .56, .2], off = (s, a, b) => steps(a, b, .06).map(u => { const { p, t: v } = along(t, u), f = u * 8, k = Math.min(7, Math.floor(f)), q = w * mix(h[k], h[k + 1], f - k) * s; return [p[0] - v[1] * q, p[1] + v[0] * q] })
  r(c, T(t, h.map(q => q * w), 0, 1, false)); ink(way(off(near ? -.1 : .4, .12, .92)), 4); if (near) ink(way(off(.55, .34, .8)), 4); ink(T(t, h.map(q => q * w), .975, 1.0, false), 4, true)
})
// A coiled cord: a row of n loops along the points, q half as wide as the cord.
const Coil = (t, n, q, c) => at('coil', 0, 0, 1, 0, () => { const e = (u, s) => { const { p, t: v } = along(t, u); return [p[0] - v[1] * q * s, p[1] + v[0] * q * s] }, L1 = [], R1 = []; each(n, i => { for (const [a, k] of [[0, .78], [.25, 1.08], [.5, 1.16], [.75, 1.08]]) { L1.push(e((i + a) / n, k)); R1.push(e((i + a) / n, -k)) } }); const sharp = l => l.map((v, i) => i % 4 ? v : Object.assign(v, { corner: true })); bold(() => r(c, B([...sharp(L1), ...sharp(R1).reverse()])), 3); each(n - 1, i => ink(O([e((i + .98) / n, .5), e((i + .86) / n, .14), e((i + .72) / n, -.2), e((i + .64) / n, -.5)]), 5)) })
// A flame h high and w to each side, its tip blown `lean` aside; x, y is the wick.
const Flame = (x, y, h, w, lean = 0) => at('flame', x, y, 1, 0, () => { const f = (k, d) => B(`${lean * k},${-h * k - d}! ${w * k * .42 + lean * k * .5},${-h * k * .66 - d} ${w * k},${-h * k * .3 - d} ${w * k * .66},${-h * k * .07 - d} 0,${-d} ${-w * k * .66},${-h * k * .07 - d} ${-w * k},${-h * k * .32 - d} ${-w * k * .4 + lean * k * .4},${-h * k * .7 - d}`); r('O', f(1, 0)); r('Y', f(.46, h * .06)) })
// A lace mat: an ellipse with n scallops, a line inside and an eyelet in each scallop.
const Doily = (x, y, q, h, n, c = 'S') => { const p = (i, f) => [x + q * f * cos(i * 360 / n), y + h * f * sin(i * 360 / n)]; r(c, [['M', ...p(0, 1)], ...Array.from({ length: n }, (_, i) => ['C', ...p(i + .05, 1.15), ...p(i + .95, 1.15), ...p(i + 1, 1)]), ['Z']]); ink(E(x, y, q * .9, h * .88), 4); each(n, i => ink(E(...p(i + .5, 1.01), 9, 6), 4)) }
// The same, lying flatter: round loops of one size, set along the ellipse by its true length.
const Loops = (x, y, q, h, n, c = 'S') => {
  const e = steps(0, 360, 2).map(a => [x + q * cos(a), y + h * sin(a)]), len = [0]; for (let i = 1; i < e.length; i++) len.push(len[i - 1] + Math.hypot(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]))
  const at = u => { const l = (u % 1) * len.at(-1); let i = 1; while (len[i] < l) i++; const [a, b] = [e[i - 1], e[i]], d = len[i] - len[i - 1], t = (l - len[i - 1]) / d; return { p: [mix(a[0], b[0], t), mix(a[1], b[1], t)], m: [(b[1] - a[1]) / d, (a[0] - b[0]) / d] } }, w = len.at(-1) / n, out = (o, k, s) => [o.p[0] + o.m[0] * w * k + o.m[1] * w * s, o.p[1] + o.m[1] * w * k - o.m[0] * w * s]
  r(c, [['M', ...at(0).p], ...Array.from({ length: n }, (_, i) => { const m = at((i + .5) / n); return ['C', ...out(m, .74, .52), ...out(m, .74, -.52), ...at((i + 1) / n).p] }), ['Z']]); ink(E(x, y, q * .94, h * .9), 4); each(n, i => ink(E(...out(at((i + .5) / n), .2, 0), 10, 8), 4))
}
// A folded or upright outline that is the same on both sides: `t` is its right half from the top to the foot.
const twin = t => { const p = pts2(t); return B([...p, ...p.filter(q => Math.abs(q[0]) > .5).map(q => Object.assign([-q[0], q[1]], q.corner ? { corner: true } : {})).reverse()]) }
// A book lying on its side; f: a camera, x, y, z the middle of its foot, w along the back, d deep, h thick. All books of a
// pile keep the same direction. Its round back looks to the viewer, the cut of its pages to the right, between two boards.
const Tome = (f0, x, y, z, w, d, h, c, c2, draw) => at('book', 0, 0, 1, 0, () => {
  const f = (u, v, n) => f0(x + u, y + v, z + n), b = h * .2, back = (u, v) => f(u, v, d / 2 + b * Math.sin(Math.PI * v / h)), up = steps(0, h, h / 6), W = w / 2, D = d / 2, t = h * .14
  r('S', area([f(W, 0, -D), ...up.map(v => back(W, v)), f(W, h, -D)])); for (const v of [t, h - t]) ink(L([f(W, v, -D), back(W, v)]), 6); for (const k of [.34, .5, .66]) ink(L([f(W, h * k, -D + 30), f(W, h * k, D - 40)]), 4)
  r(c, P([f(-W, h, -D), f(W, h, -D), f(W, h, D), f(-W, h, D)])); ink(L([f(-W, h, D - 40), f(W, h, D - 40)]), 4)
  r(c, area([f(-W, h, D), f(W, h, D), ...up.map(v => back(W, v)).reverse(), ...up.map(v => back(-W, v))]))
  if (draw) draw((u0, u1, q = c2) => r(q, area([...up.map(v => back(u0, v)), ...up.map(v => back(u1, v)).reverse()])), sh => onto(back, sh), f)
})
const Marguerite = (x, y, q, a = 0, k = 1, n = 10, c = 'S', h = 'Y') => at('daisy', x, y, [q / 100, q * k / 100], 0, () => { each(n, i => at('p', 0, 0, 1, a + i * 360 / n, () => { const w = 280 / n; r(c, B(`24,0! 50,${-w * .72} 84,${-w * .86} 100,${-w * .3} 95,0! 100,${w * .3} 84,${w * .86} 50,${w * .72}`)) })); r(h, E(0, 0, 34, 34)); each(3, i => dot(...pol(0, 0, 9, i * 120), 2)) })
const Tulip = (x, y, q, a = 0, c = 'R', c2 = 'O') => at('tulip', x, y, q / 100, a, () => {
  r(c2, B('-52,-30! -46,-84 -26,-116! 0,-96 26,-116! 46,-84 52,-30! 0,10')); r(c, B('0,86! -56,80 -88,24 -80,-40 -70,-100! -30,-60 -6,10!')); r(c, B('0,86! 56,80 88,24 80,-40 70,-100! 30,-60 6,10!')); r(c2, B('0,-84! 40,-40 46,24 26,70 0,88 -26,70 -46,24 -40,-40')); ink(O('0,-50 4,0 0,54'), 4)
})
// A poppy seen from the side and a little from above: ruffled petals round a dark heart.
const Poppy = (x, y, q, a = 0, c = 'R', c2 = 'O') => at('poppy', x, y, q / 100, a, () => {
  r(c2, B('0,10! -60,-20 -80,-66 -50,-92 -30,-86! -6,-104 26,-90! 60,-98 82,-60 58,-20')); r(c, B('0,0! -40,-50 -84,-58 -112,-34! -122,-4 -104,26! -100,58 -56,70 -10,40')); r(c, B('0,0! 40,-54 88,-54 110,-24! 122,6 102,30! 92,64 50,70 10,40'))
  r(c2, B('0,-14! -52,16 -66,52! -58,88 -20,86! 6,104 34,84! 70,76 66,46! 50,14')); ink(O('-30,40 -26,60 -30,74'), 4); ink(O('26,38 24,58 30,72'), 4); r('E', E(0, -6, 30, 25)); each(9, i => ink(L([[36 * cos(i * 40), -6 + 30 * sin(i * 40)], [46 * cos(i * 40), -6 + 39 * sin(i * 40)]]), 4))
})
// A branch along the points with round leaves in pairs.
const Eucalyptus = (t, n, q, c = 'M', c2 = 'G', skip = []) => at('branch', 0, 0, 1, 0, () => { ink(O(t), 8); each(n, i => { const u = .12 + .82 * i / n, { p, t: v } = along(t, u), a = Math.atan2(v[1], v[0]) / rad, l = q * (1 - u * .28); for (const s of [-1, 1]) at('leaf', p[0], p[1], l / 100, a + s * (54 + i % 3 * 8), () => { if (skip.includes(i * 2 + (s > 0 ? 1 : 0))) return; r(s < 0 ? c : c2, B('0,0! 26,-34 70,-42 100,-14 98,18 66,42 24,32')); ink(O('10,0 40,-2 70,0'), 4) }) }); const { p, t: v } = along(t, 1); Leaf(p[0], p[1], Math.atan2(v[1], v[0]) / rad, q * .95, q * .66, c, 0, 0) })
// An autumn leaf with five pointed lobes.
const Maple = (x, y, q, a = 0, c = 'R') => at('leaf', x, y, q / 100, a, () => { r(c, B('0,40! -36,46 -70,66! -66,44 -72,30! -92,24 -112,2! -92,-4 -84,-14! -92,-34 -88,-58! -66,-46 -48,-42! -52,-62 -44,-84! -28,-80 -20,-88! -14,-108 0,-126! 14,-108 20,-88! 28,-80 44,-84! 52,-62 48,-42! 66,-46 88,-58! 92,-34 84,-14! 92,-4 112,2! 92,24 72,30! 66,44 70,66! 36,46 0,40!')); ink(L('0,96 0,-84'), 5); pairInk(L('0,26 72,-34'), 4); pairInk(L('0,30 76,8'), 4); pairInk(L('0,-14 30,-58'), 4) })
// A ring with a hole; f: how wide the hole is.
const Ring = (x, y, q, h = q, rot = 0, f = .6) => [...E(x, y, q, h, rot), ...E(x, y, -q * f, h * f, rot)]
const Gear = (x, y, q, n, a = 0, c = 'E', c2 = 'O') => at('gear', x, y, 1, a, () => { const w = 360 / n; r(c, P(Array.from({ length: n }, (_, i) => [pol(0, 0, q * .82, i * w - w * .28), pol(0, 0, q, i * w - w * .18), pol(0, 0, q, i * w + w * .18), pol(0, 0, q * .82, i * w + w * .28)]).flat())); each(5, i => r(c2, B([pol(0, 0, q * .3, i * 72 - 18), pol(0, 0, q * .64, i * 72 - 26), pol(0, 0, q * .67, i * 72), pol(0, 0, q * .64, i * 72 + 26), pol(0, 0, q * .3, i * 72 + 18)].map((p, k) => k === 2 ? p : Object.assign(p, { corner: true }))))); ink(E(0, 0, q * .13), 5) })
const Roman = (x, y, h, a, text, w = 7) => at('roman', x, y, h / 100, a, () => { const wide = { I: 26, V: 62, X: 62 }, all = [...text].reduce((s, c) => s + wide[c], 0); let u = -all / 2; for (const c of text) { const e = u + wide[c]; if (c === 'I') ink(L([[u + 13, -50], [u + 13, 50]]), w); if (c === 'V') ink(L([[u + 5, -50], [(u + e) / 2, 50], [e - 5, -50]]), w); if (c === 'X') { ink(L([[u + 6, -50], [e - 6, 50]]), w); ink(L([[e - 6, -50], [u + 6, 50]]), w) } u = e } ink(L([[-all / 2 - 2, -50], [all / 2 + 2, -50]]), 4); ink(L([[-all / 2 - 2, 50], [all / 2 + 2, 50]]), 4) })
// A figure drawn with the pen, h high to each side of its middle.
const digit = (x, y, h, g, w = 5) => { const k = (t, c) => ink((c ? B : O)(pts2(t).map(q => Object.assign([x + q[0] * h, y + q[1] * h], q.corner ? { corner: true } : {}))), w); ({ 1: () => k('-.4,-.6 .1,-1! .1,1'), 2: () => k('-.5,-.6 0,-1 .5,-.55 .1,.2 -.55,1! .6,1'), 3: () => k('-.5,-.8 0,-1 .5,-.6 -.05,-.05! .55,.5 0,1 -.55,.75'), 4: () => k('.25,1! .25,-1! -.6,.4! .6,.4'), 5: () => k('.5,-1! -.4,-1! -.5,-.1! .1,-.25 .55,.35 .05,1 -.55,.8'), 6: () => k('.4,-.95 -.3,-.4 -.5,.4 0,1 .5,.45 .05,-.05 -.45,.3'), 7: () => k('-.55,-1! .55,-1! -.1,1'), 8: () => { k('0,-1 .42,-.55 0,-.08 -.42,-.55', 1); k('0,-.08 .55,.45 0,1 -.55,.45', 1) }, 9: () => k('-.4,.95 .3,.4 .5,-.4 0,-1 -.5,-.45 -.05,.05 .45,-.3'), 0: () => k('0,-1 .42,-.7 .56,0 .42,.7 0,1 -.42,.7 -.56,0 -.42,-.7', 1) })[g]() }
// The right half of a body as curves from the top middle to the foot; the left half is its exact mirror image.
const Mirror = half => { const back = []; for (let i = half.length - 1; i > 0; i--) { const [o, ...v] = half[i], from = half[i - 1].slice(-2); back.push(o === 'C' ? ['C', -v[2], v[3], -v[0], v[1], -from[0], from[1]] : ['L', -from[0], from[1]]) } return [...half, ...back, ['Z']] }
// A round plate h thick: its wall and its top, both true ellipses.
const Wall = (x, y, rx, ry, h) => { const k = .5523; return [['M', x - rx, y], ['L', x - rx, y + h], ['C', x - rx, y + h + ry * k, x - rx * k, y + h + ry, x, y + h + ry], ['C', x + rx * k, y + h + ry, x + rx, y + h + ry * k, x + rx, y + h], ['L', x + rx, y], ['Z']] }
export default [
scene('fruitbowl', 'Bowl of Fruit', () => {
  bg('M', 4); const bowl = lathe('470,0! 466,46! 440,54 410,132 300,226 160,284 98,342 130,392 212,410! 214,446!', .2)
  pen(5, () => { r('P', B('-20,-20! 700,-20! 560,130 310,260 184,450! 226,680 262,1010! -20,1010!')); r('Y', B('64,442! 140,472 200,446! 214,490 196,518! 140,538 60,510!')) })
  ink(O('60,-10 74,200 108,440'), 4); ink(O('380,-10 180,190 140,440'), 4); ink(O('540,-10 370,130 230,270 164,436'), 4); ink(O('122,540 118,580 110,622'), 4); ink(O('168,900 164,950 162,988'), 4); ink(O('60,530 50,760 62,988'), 4); ink(O('-10,170 40,300 80,430'), 4)
  pen(5, () => { r('B', P('1180,420 1230,420 1210,520 1180,520')); r('B', Q(1130, 376, 400, 44)); r('S', E(1430, 232, 140)); r('M', E(1430, 232, 100)); each(6, i => r('U', PET(1430, 232, i * 60 - 90, 24, 86, 46, .6))); r('Y', E(1430, 232, 24)); at('jug', 1236, 160, 1, 0, () => { const j = lathe('52,0! 44,40 84,110 78,180 50,216!', .2); r('Y', area([...walk(O('-40,24 -100,30 -110,100 -72,150')), ...walk(O('-76,122 -86,96 -80,58 -42,52'))])); r('Y', j.body()); r('B', j.mouth()); r('R', j.band(96, 140)) }) })
  r('S', Q(-10, 1010, 1520, 520)); r('U', Q(-10, 1448, 1520, 80)); ink(L('-10,1422 1510,1422'), 4); each(26, i => ink(L([[i * 60, 1448], [i * 60 + 6, 1500]]), 4))
  // a striped cloth under the bowl; it hangs over the edge of the table
  pen(5, () => at('runner', 0, 0, 1, 0, () => { r('P', P('330,1010 1220,1010 1386,1448 1390,1510 150,1510 154,1448')); r('Y', P('174,1402 1366,1402 1386,1448 154,1448')) }))
  bold(() => at('fruit', 772, 790, 1.12, 0, () => {
    r('B', bowl.mouth()); Pear(70, -190, 146, 9, 'Y', 0, [10]); Leaf(108, -462, -4, 170, 88, 'G', 20); Apple(-176, -214, 134, -14, 'R', 'G'); Orange(306, -74, 142, 'O', 48, [1, 3, 4, 5, 7]); r('L', E(-140, -20, 98)); ink(O('-122,-60 -106,-24 -110,20'), 4); Apple(66, 14, 146, 8, 'R', 0)
    r('U', bowl.band(0, 440)); r('S', bowl.band(0, 46)); each(4, i => r('O', bowl.wrap(E(-37 + i * 25, 156, 9.5, 58)))); ink(bowl.ring(408), 5)
    // three fat bananas on one stalk; they part over the rim and end at different heights
    const fat = (t, w) => at('banana', 0, 0, 1, 0, () => { const h = [.36, .36, .62, .92, 1.04, 1.04, .9, .62, .3], side = (k, a, b) => steps(a, b, .05).map(u => { const { p, t: v } = along(t, u), f = u * 8, i = Math.min(7, Math.floor(f)), q = w * mix(h[i], h[i + 1], f - i) * k; return [p[0] - v[1] * q, p[1] + v[0] * q] }); r('Y', T(t, h.map(q => q * w), 0, 1, false)); ink(way(side(.12, .24, .84)), 5); ink(T(t, h.map(q => q * w * .92), .965, 1.02, false), 4, true) })
    fat('-180,-128 -300,-196 -432,-164 -520,-62 -540,70', 62); fat('-178,-114 -286,-138 -382,-66 -420,40 -408,158', 62); fat('-172,-98 -246,-78 -304,12 -292,130 -206,236', 64)
    r('G', B('-202,-140! -150,-152 -122,-138! -116,-104 -134,-70! -170,-62 -208,-84!'))
    r('B', T('240,-86 330,-66 392,10', [12, 12, 12], 0, 1)); Bunch(388, -34, 46, -8, [3, 3, 2, 1], 'U', 'P', 3); Leaf(340, -40, 165, 140, 96, 'G', 8, 2)
  }), 5)
  bold(() => at('front', 1092, 1280, .98, 0, () => { r('O', E(26, -16, 124, 122)); r('O', E(0, 0, 124)); r('S', E(0, 0, 106)); each(8, i => r(i % 2 ? 'O' : 'Y', B([pol(0, 0, 18, i * 45 + 22), pol(0, 0, 78, i * 45 + 5), pol(0, 0, 91, i * 45 + 13), pol(0, 0, 92, i * 45 + 22), pol(0, 0, 91, i * 45 + 31), pol(0, 0, 78, i * 45 + 39)].map((q, k) => { if (!k) q.corner = true; return q })))) }), 4)
  bold(() => at('cherries', 212, 1222, 1, 0, () => { at('stalks', 0, 0, 1, 0, () => { Leaf(236, -34, 26, 170, 86, 'G', 8, 3, 'cherryleaf'); ink(T('122,34 156,-14 228,-52', [5, 6, 8]), 2, true); ink(T('56,-34 92,-78 150,-90 220,-60', [5, 6, 8]), 2, true); at('twig', 0, 0, 1, 0, () => r('B', B('210,-74! 232,-86 262,-84! 270,-64 264,-40! 236,-30 212,-38! 204,-56'))) }); r('R', E(-10, -6, 74, 70)); r('R', E(114, 76, 76, 72)) }), 4); ink(O('154,1222 162,1192 186,1176'), 4); ink(O('276,1308 284,1278 306,1262'), 4)
}),
scene('teatime', 'Tea for Two', () => {
  bg('S', 4); const wx = 250, wy = 290; for (let j = -1; j < 6; j++) for (let i = -1; i < 7; i++) { const x = i * wx + (j % 2 ? wx / 2 : 0), y = j * wy / 2 + 70; ink(L([[x, y], [x + wx / 2, y + wy / 2], [x, y + wy], [x - wx / 2, y + wy / 2]]), 4) }
  pen(4, () => { for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) { const x = i * wx + (j % 2 ? wx / 2 : 0), y = j * wy / 2 + 70 - wy / 2; r('P', B(Array.from({ length: 15 }, (_, k) => k % 3 ? pol(x, y, 62, (k - k % 3) * 24 - 126 + (k % 3 === 1 ? 20 : 52)) : Object.assign(pol(x, y, 32, k * 24 - 126), { corner: true })))); r('Y', E(x, y, 18)) } at('lowrow', 0, 0, 1, 0, () => { for (const x of [0, 1250, 1500]) { r('P', B(Array.from({ length: 15 }, (_, k) => k % 3 ? pol(x, 795, 62, (k - k % 3) * 24 - 126 + (k % 3 === 1 ? 20 : 52)) : Object.assign(pol(x, 795, 32, k * 24 - 126), { corner: true })))); r('Y', E(x, 795, 18)) } }) })
  land('M', '-10,880 1510,880'); Doily(620, 1012, 282, 88, 20)
  const pot = lathe('112,0! 170,24 262,130 292,250 262,370 180,450 140,470! 150,486! 160,506!', .2), lid = lathe('26,-96! 60,-84 108,-40 124,8!', .2)
  const cup = (x, y, k, side) => at('cup', x, y, k, 0, () => { const c = lathe('150,0! 146,40 122,104 76,150! 84,166!', .3); bold(() => { r('K', E(0, 166, 232, 76)); r('S', E(0, 160, 160, 46)) }, 4); bold(() => { at('h', 0, 0, [side, 1], 0, () => r('U', area([...walk(O('134,20 200,-6 236,40 200,100 112,122')), ...walk(O('122,92 176,76 196,44 176,28 140,48'))]))); r('U', c.body()); r('S', c.mouth()); r('O', c.mouth(8, .8)); each(3, i => r('R', c.wrap(E(-44 + i * 44, 78, 13, 26)))) }, 4) })
  bold(() => at('pot', 620, 450, 1.15, 0, () => {
    r('U', area([...walk(O('230,96 330,40 420,90 424,210 360,330 260,372')), ...walk(O('240,322 320,290 366,206 366,126 320,92 256,138'))]))
    r('U', T('-230,300 -330,270 -372,170 -400,60 -462,10', [78, 62, 42, 33, 30], 0, 1, false)); r('S', E(-464, 8, 17, 33, 38))
    r('U', pot.body()); r('K', pot.band(0, 44)); r('K', pot.band(440, 506)); r('K', lid.band(-96, 8)); r('R', E(0, -124, 36, 34)); ink(lid.ring(-30), 5); each(7, i => dot(...lid.at(-66 + i * 22, -12), 5))
    Leaf(-70, 250, 174, 140, 76, 'G', 10); Leaf(70, 262, 10, 140, 76, 'G', -10); Leaf(-60, 190, 218, 130, 74, 'G', 6); Leaf(60, 320, 46, 130, 74, 'G', 6, 2); Leaf(66, 142, -52, 112, 74, 'G', 6, 2); Leaf(-50, 320, 130, 120, 74, 'G', 6, 2); Rose(0, 240, 118, 0, 'R', 'P')
  }), 5)
  cup(270, 1110, 1, -1); cup(1190, 1090, 1.1, 1); for (const [u, v] of [[256, 1036], [1190, 1010]]) each(2, i => ink(O(`${u + i * 80 - 40},${v} ${u + i * 80 - 56},${v - 34} ${u + i * 80 - 26},${v - 74} ${u + i * 80 - 44},${v - 114}`), 5))
  bold(() => at('plate', 740, 1360, 1, 0, () => { r('U', E(0, 0, 290, 96)); r('K', E(0, -8, 216, 62)) }), 4)
  bold(() => at('cakes', 740, 1320, 1.1, 0, () => { const cake = (x, y, c) => at('cake', x, y, 1, 0, () => { const ruff = (v, s) => { const n = 9, p = k => [-90 + 180 * k / n, v + 20 * Math.sin(Math.PI * k / n)]; return [['M', ...p(0)], ...Array.from({ length: n }, (_, k) => { const a = p(k), b = p(k + 1); return ['C', a[0] - 2, a[1] + s, b[0] + 2, b[1] + s, ...b] })] }
      r(c, [['M', -92, 46], ['C', -92, 92, -50, 108, 0, 108], ['C', 50, 108, 92, 92, 92, 46], ['Z']]); r('S', [['M', -88, 4], ['L', -88, 50], ['C', -50, 74, 50, 74, 88, 50], ['L', 88, 4], ['Z']]); r(c, [...ruff(4, 20), ['C', 104, -60, 62, -98, 0, -98], ['C', -62, -98, -104, -60, -90, 4], ['Z']]); ink(O('-90,-12 -50,8 0,14 50,8 90,-12'), 4); ink(O('-66,-44 -44,-66 -14,-76'), 4) }); cake(-106, -18, 'P'); cake(108, -16, 'Y'); cake(2, -138, 'R') }), 4)
}),
scene('winecheese', 'Wine and Cheese', () => {
  bg('S', 4); pen(4, () => { r('B', ARCH(560, 40, 820, 700)); const hole = ARCH(600, 80, 740, 640); r('Y', hole); within(hole, () => { r('O', E(1160, 220, 62)); land('U', '500,470 700,380 860,420 1040,350 1240,430 1450,370', 900); land('G', '500,540 760,480 1000,510 1450,460', 900); each(3, j => { const y = [560, 618, 694][j], q = [46, 64, 88][j], n = Math.ceil(1000 / q); r(j % 2 ? 'G' : 'Y', [['M', 480 + j * 20, 800], ['L', 480 + j * 20, y], ...Array.from({ length: n }, (_, i) => { const x = 480 + j * 20 + i * q; return ['C', x + q * .05, y - q * .62, x + q * .95, y - q * .62, x + q, y] }), ['L', 480 + j * 20 + n * q, 800], ['Z']]) }) }); ink(hole, 5); within(hole, () => r('B', Q(954, 40, 32, 700))); ink(hole, 5); r('O', Q(520, 720, 900, 50)) })
  r('B', Q(-10, 860, 1520, 660)); ink(L('-10,970 1510,970'), 4); ink(L('1180,860 1180,970'), 4); ink(L('-10,1190 1510,1190'), 4)
  const bottle = lathe('46,0! 48,46! 42,54! 42,220 58,290 128,370 142,450 142,860!', .2)
  bold(() => at('bottle', 230, 70, 1.06, 0, () => { r('G', bottle.body()); r('R', bottle.band(0, 190)); at('foil', 0, 0, 1, 0, () => r('Y', bottle.band(92, 150))); ink(bottle.ring(50, -40, 40), 4); r('S', bottle.band(470, 750, -68, 68)); r('Y', bottle.wrap(E(0, 572, 40, 74))); each(3, i => r('L', E([-20, 20, 0][i], [566, 566, 602][i], 19))); r('R', bottle.band(664, 706, -68, 68)); ink(bottle.ring(486, -52, 52), 4); ink(bottle.ring(732, -52, 52), 4); for (const s of [-1, 1]) { ink(bottle.wrapLine(O(`${s * 34},630 ${s * 50},600 ${s * 54},560 ${s * 48},520`)), 5); each(3, i => ink(bottle.wrapLine(L([[s * (44 + i * 4), 616 - i * 34], [s * (60 - i), 610 - i * 38]])), 5)) } ink(O('-108,400 -122,424 -127,450'), 5); ink(O('-128,770 -126,800 -128,836'), 5) }), 5)
  const glass = (x, y, k) => bold(() => at('glass', x, y, k, 0, () => { const g = lathe('112,0! 134,100 126,200 80,280 20,322!', .2); r('K', E(0, 520, 122, 34)); r('K', B('-22,300! 22,300! 13,360 13,460 34,512! 0,524 -34,512! -13,460 -13,360')); r('K', g.body()); r('S', g.mouth()); r('R', g.band(120, 322)); r('L', g.mouth(120)); ink(O('-98,170 -88,220 -62,258'), 4) }), 4)
  glass(970, 424, .96); glass(636, 440, 1.04)
  bold(() => { r('S', [['M', 110, 1270], ['L', 110, 1298], ['C', 110, 1410, 420, 1470, 780, 1470], ['C', 1140, 1470, 1450, 1410, 1450, 1298], ['L', 1450, 1270], ['Z']]); r('O', E(780, 1270, 670, 170)) }, 5); ink(O('200,1318 310,1362 470,1396'), 4); ink(O('960,1120 1160,1140 1330,1190'), 4); ink(O('1120,1418 1270,1390 1370,1340'), 4)
  const f = camera({ x: 250, y: 1200, pitch: 30, yaw: 0 }), q = 470, h = 165, arc = y => steps(4, 42).map(a => f(q * cos(a), y, q * sin(a) * .9)), side = (u, v) => f(q * cos(42) * u, h * v, q * sin(42) * .9 * u)
  bold(() => at('cheese', 0, 0, 1, 0, () => { r('R', area([...arc(h), ...arc(0).reverse()])); r('Y', P([side(0, 0), side(0, 1), side(1, 1), side(1, 0)])); r('Y', area([f(0, h, 0), ...arc(h)])); for (const [u, v, a, b] of [[.24, .6, .085, .19], [.5, .34, .1, .22], [.77, .66, .09, .19]]) r('O', onto(side, E(u, v, a, b))); for (const [x, z, a] of [[190, 56, 32], [330, 140, 38]]) r('O', disk(f, x, h, z, a)) }), 5)
  // the soft cheese: the cut goes from the rim to the middle of the wheel, so its two walls meet in one upright edge
  const g = camera({ x: 1130, y: 1240, pitch: 32 }), R = 210, H = 86, rim = (y, a, b) => steps(a, b, 6).map(t => g(R * cos(t), y, R * sin(t))), A = 48, Z = 112
  bold(() => at('brie', 0, 0, 1, 0, () => { r('S', area([...rim(H, 0, A), ...rim(0, A, 0)])); r('S', area([...rim(H, Z, 180), ...rim(0, 180, Z)])); for (const a of [A, Z]) { r('Y', P([g(0, H, 0), g(0, 0, 0), g(R * cos(a), 0, R * sin(a)), g(R * cos(a), H, R * sin(a))])) } r('S', area([g(0, H, 0), ...rim(H, Z, 360 + A)])) }), 5)
  ink(O([[-150, 40], [-60, 90], [60, 90]].map(([a, b]) => g(a, H, -b))), 4)
  bold(() => { Leaf(888, 1290, -52, 140, 100, 'G', 8, 2); Bunch(880, 1294, 33, 80, [2, 3, 4, 3, 3, 2, 1], 'L', 'U') }, 4); ink(O('854,1300 898,1284 938,1244'), 9)
}),
scene('candlelight', 'Candlelight', () => {
  bg('M', 4); pen(4, () => { r('S', Q(110, -20, 1280, 1060)); const pane = Q(160, -20, 1180, 1010); r('U', pane); within(pane, () => { r('Y', E(1218, 200, 74)); for (const [x, y, q] of [[260, 150, 40], [560, 250, 30], [900, 120, 34], [430, 60, 26], [1270, 400, 30]]) star(x, y, q, 'S'); land('L', '100,700 300,600 520,680 760,590 1000,690 1200,610 1400,690', 1000); for (const [x, y, h, k] of [[206, 990, 400, 1], [562, 1000, 500, .92], [940, 1010, 450, .88], [1312, 990, 420, 1]]) at('pine', x, y, [k, h / 400], 0, () => { r('B', Q(-30, -60, 60, 70)); each(4, i => { const w = 172 - i * 34, f = -46 - i * 76, t = f - 132; r(i % 2 ? 'M' : 'G', B(`0,${t}! ${w * .42},${f - 50} ${w},${f}! ${w * .5},${f + 8} 0,${f + 16} ${-w * .5},${f + 8} ${-w},${f}! ${-w * .42},${f - 50}`)) }) }) })
    r('S', Q(400, -20, 34, 1010)); r('S', Q(1066, -20, 34, 1010)); r('S', Q(160, 470, 1180, 34)); r('S', Q(70, 990, 1360, 56)) })
  r('B', Q(-10, 1130, 1520, 400)); ink(L('-10,1446 1510,1446'), 4)
  const tray = lathe('640,0! 610,44!', .2); bold(() => at('tray', 750, 1230, 1, 0, () => { r('Y', tray.body()); r('S', E(0, 0, 580, 108)) }), 4)
  const light = (x, y, w, h, c, lean, runs, deco) => bold(() => at('candle', x, y, 1, 0, () => {
    const b = lathe(`${w},${-h}! ${w},${-h * .5} ${w},0!`, .22), d = runs.map(([a, l]) => [a, -h + l])
    r(c, b.body()); if (deco) deco(b, h)
    r('S', b.wrap(B([Object.assign([-90, -h], { corner: true }), ...steps(-75, 75, 15).map(a => [a, -h]), Object.assign([90, -h], { corner: true }), ...[...d].reverse().flatMap(([a, q]) => [[a + 15, mix(-h + 26, q, .15)], [a + 11, q - 16], [a, q], [a - 11, q - 16], [a - 15, mix(-h + 26, q, .15)]]), Object.assign([-90, -h + 34], { corner: true })]))); r('S', b.mouth())
    ink(O(`0,${-h + 6} ${lean * .1},${-h - 14} ${lean * .16},${-h - 30}`), 7); Flame(lean * .1, -h - 14, w * 1.6 + 100, w * .3 + 26, lean)
  }), 4)
  const twist = c => (b, h) => { for (const y of [-h + 210, -389, -227, -66]) r(c, area([...steps(-90, 90).map(a => b.at(a, Math.min(0, y + (a + 90) * .5))), ...steps(90, -90).map(a => b.at(a, Math.min(0, y + 66 + (a + 90) * .5)))])) }
  const belt2 = (c, y) => b => { r(c, b.band(y, y + 104)); r('Y', b.wrap(P([[0, y + 12], [22, y + 52], [0, y + 92], [-22, y + 52]]))); for (const s of [-1, 1]) ink(b.wrapLine(L([[s * 84, y + 12], [s * 34, y + 52], [s * 84, y + 92]])), 5) }
  light(750, 1200, 88, 760, 'R', 14, [[-56, 120], [-8, 180], [44, 90]], twist('Y')); light(300, 1246, 72, 520, 'R', -22, [[-40, 90], [30, 180]], belt2('U', -270)); light(1200, 1246, 76, 580, 'O', 24, [[-46, 170], [10, 80], [52, 130]], belt2('U', -300)); light(520, 1290, 72, 330, 'L', 20, [[-20, 110], [48, 80]]); light(975, 1294, 72, 400, 'L', -16, [[-50, 80], [14, 140]])
  // a swag of holly: on each side the leaves lie like tiles from the outside in, so that they close over the rim of the tray
  const holly = (x, y, a, l, w, c, e) => at('hollyleaf', x, y, [l / 100, w / 100], a, () => { r(c, B('0,-20! 14,-34 20,-50! 32,-38 44,-38 52,-52! 62,-36 72,-30 82,-34! 86,-16 104,0! 86,16 82,34! 72,30 62,36 52,52! 44,38 32,38 20,50! 14,34 0,20!')); if (e > 69) ink(L([[e < 80 ? 32 : 44, 0], [e, 0]]), 4); for (const s of [-1, 1]) for (const [u, v] of e < 69 ? [] : [[e - 22, 20], [e - 6, 12]]) ink(L([[u - 12, 0], [u, s * v]]), 4) })
  bold(() => at('swag', 750, 1222, 1, 0, () => { const p = a => [616 * sin(a), 136 * cos(a)]
    for (const s of [-1, 1]) each(5, i => { const a = s * [62, 45, 30.5, 17.5, 3][i], [x, y] = p(a), [u, v] = p(a + s * 12); holly(x, y, Math.atan2(v - y, u - x) / rad, 200, 150, i % 2 ? 'M' : 'G', [88, 68, 86, 86, 70][i]) })
    for (const [a, n] of [[-65, 2], [-20, 2], [0, 3], [20, 2], [65, 2]]) { const [x, y] = p(a); if (n > 2) r('R', E(x, y - 26, 31, 30)); const d = n > 2 ? 18 : Math.abs(a) > 50 ? -14 : 4; r('R', E(x - 30, y + d, 31, 30)); r('R', E(x + 30, y + d, 31, 30)) } }), 3)
}),
scene('booksglasses', 'Books and Spectacles', () => {
  bg('Y', 4); pen(4, () => { each(4, i => r('S', Q(90 + i * 400, -10, 130, 900))); r('M', Q(-10, 840, 1520, 60)) }); r('B', Q(-10, 900, 1520, 620))
  // the reading lamp
  bold(() => at('lamp', 0, 0, 1, 0, () => { r('G', T('1270,1040 1270,800 1270,560 1290,400 1262,250 1140,150', [17, 17, 17, 17, 17, 17], 0, 1, false)); const b = lathe('30,-60! 52,-36 150,-8! 150,20!', .26); at('foot', 1270, 1040, 1, 0, () => r('G', b.body())); r('O', E(1270, 560, 30, 26)); at('shade', 1080, 250, 1, 24, () => { r('O', E(0, 176, 84, 62)); const s = lathe('46,-120! 62,-96! 120,-40 220,130!', .2); r('G', s.body()); r('M', s.band(88, 130)); r('O', lathe('34,-156! 46,-112!', .2).body()) }) }), 5)
  bold(() => at('mug', 1270, 1176, .92, 0, () => { const m = lathe('122,0! 122,20 116,140 104,264!', .24); r('U', area([...walk(O('104,50 190,34 214,110 180,190 96,214')), ...walk(O('100,168 150,150 170,108 158,80 110,92'))])); r('U', m.body()); r('B', m.mouth(0, .97)); r('K', m.band(90, 190)); each(3, i => r('S', m.wrap(E(-46 + i * 46, 140, 13, 28)))) }), 4)
  const f = camera({ x: 580, y: 1200, yaw: -32, pitch: 30, far: 5200, k: .94 })
  bold(() => {
    Tome(f, 0, 0, 0, 880, 600, 150, 'R', 'Y', (b, w) => { b(-350, -290); b(280, 340); b(-130, 110); ink(w(L('-90,95 70,95')), 5); ink(w(L('-60,55 40,55')), 5) })
    Tome(f, -26, 150, -10, 780, 560, 130, 'U', 'O', b => { b(-330, -270); b(-150, 130); b(250, 310) })
    Tome(f, 6, 280, -6, 830, 570, 160, 'G', 'S', (b, w) => { b(-340, -280); b(-160, 170); b(290, 350); ink(w(L('-110,62 120,62')), 5); ink(w(L('-80,102 90,102')), 5) })
    Tome(f, -20, 440, -10, 780, 580, 120, 'O', 'R', b => { b(-320, -260); b(220, 280) })
  }, 5)
  // the glasses stand along the front of the cover; each arm runs back from an end piece at the outer rim
  const f2 = (x, y, z) => f(x - 14, y + 561, z + 196), g = s => (u, v) => f2(s + u, 110 - v, 0), arm = s => { r('R', T([[s * 300, 136, 0], [s * 300, 134, -160], [s * 298, 124, -290], [s * 296, 84, -366], [s * 294, 18, -404]].map(q => f2(...q)), [16, 16, 16, 17, 18])) }
  bold(() => at('arms', 0, 0, 1, 0, () => { arm(-1); arm(1) }), 2)
  bold(() => at('glasses', 0, 0, 1, 0, () => { r('R', onto(g(0), B('-80,-30! -40,-66 0,-78 40,-66 80,-30! 70,14! 34,-20 0,-32 -34,-20 -70,14!'))); for (const s of [-1, 1]) { r('R', onto(g(0), RR(s < 0 ? -332 : 232, -56, 100, 56, 12))); ink(onto(g(0), E(s * 308, -28, 6)), 2, true) }
    for (const s of [-160, 160]) { r('R', onto(g(s), E(0, 0, 122, 112))); r('K', onto(g(s), E(0, 0, 80, 68))); ink(onto(g(s), L('-34,18 6,-32')), 4); ink(onto(g(s), L('-6,32 34,-14')), 4) } }), 3)
}),
scene('violin', 'Violin and Roses', () => {
  bg('K', 4); pen(4, () => each(3, i => r('M', Q(-10, 190 + i * 520, 1520, i > 1 ? 330 : 260)))); for (const [x, y] of [[1420, 190], [70, 970], [800, 1230], [1010, 450], [940, -10]]) ink(L([[x, y], [x, y > 1200 ? 1510 : y < 0 ? 190 : y + 260]]), 4)
  for (const t of ['980,60 1080,50 1190,62', '40,1400 130,1390 230,1406', '560,1460 700,1450 780,1462']) ink(O(t), 4)
  at('sheet', 352, 372, 1, -9, () => { bold(() => { r('S', P('-250,-300 250,-300 250,330 -250,330')) }, 2); each(4, j => { each(5, i => ink(L([[-215, -250 + j * 142 + i * 17], [215, -250 + j * 142 + i * 17]]), 3)); ink(L([[-215, -250 + j * 142], [-215, -182 + j * 142]]), 5); const note = i => [-150 + i * 62, -188 + j * 142 - (i * 3 + j * 2) % 5 * 11], pairs = [[1, 4], [0, 3], [2, 4], [1, 3]][j]; each(6, i => { const [x, y] = note(i); ink(E(x, y, 13, 9, -20), 2, true); if (!pairs.some(p => i === p || i === p + 1)) ink(L([[x + 11, y - 3], [x + 11, y - 46]]), 5) }); for (const p of pairs) { const [a, b] = [note(p), note(p + 1)], q = Math.min(a[1], b[1]) - 40, s = Math.sign(b[1] - a[1]) * 6; ink(O([[a[0] + 11, a[1] - 3], Object.assign([a[0] + 11, q - s], { corner: true }), Object.assign([b[0] + 11, q + s], { corner: true }), [b[0] + 11, b[1] - 3]]), 5); ink(P([[a[0] + 9, q - s - 2], [b[0] + 13, q + s - 2], [b[0] + 13, q + s + 9], [a[0] + 9, q - s + 9]]), 2, true) } }) })
  const stem = (t, w, thorns) => { const side = k => steps(0, 1, .05).flatMap(u => { const o = (u, q) => { const { p, t: v } = along(t, u); return [p[0] - v[1] * q * k, p[1] + v[0] * q * k] }, h = thorns.find(q => q[1] === k && Math.abs(q[0] - u) < .024); return h ? [o(u - .02, w), o(u - .004, w + 24), o(u + .02, w)].map(q => Object.assign(q, { corner: true })) : [o(u, w)] }); return P([...side(1), ...side(-1).reverse()]) }
  // the second rose comes out from under the violin, with a bud
  bold(() => { pen(4, () => { r('G', stem('820,1226 890,1176 930,1116 950,1040', 15, [[.5, 1]])); r('G', stem('500,1190 640,1214 800,1226 940,1216 1080,1200', 15, [[.4, 1], [.52, -1]])) }); Leaf(980, 1220, 58, 190, 108, 'G', 10); Leaf(830, 1230, 128, 160, 94, 'G', -8) }, 4)
  // the bow lies under the violin: stick with its tip, hair, frog and screw
  at('bow', 1270, 190, 1, 37, () => { bold(() => { r('B', B('-16,0! 16,0! 10,400 8,700 14,1100 24,1214! 50,1232 88,1236! 92,1272! 50,1300 4,1290! -10,1270 -20,1100 -25,700 -23,400')); r('E', B('-15,6! -15,-34 0,-44 15,-34 15,6!')); r('E', B('12,24! 90,24! 90,108! 68,126 42,104 14,112!')) }, 2); at('hair', 0, 0, 1, 0, () => bold(() => r('S', P('50,122 86,116 90,1238 54,1234')), 1)); ink(E(52, 66, 7), 2, true) })
  // the stalk of the first rose comes out from under the violin
  bold(() => r('G', stem('1200,670 1090,768 960,816 820,836 600,846', 16, [[.3, 1]])), 4)
  // The violin in tenths of its body (body 784 long, 372, 240 and 460 wide, stop 430): the right half is drawn in
  // curves that meet upright or level, the left is its mirror image; then the whole is turned about its axis.
  at('violin', 592, 622, 1.03, 22, () => {
    const body = Mirror([['M', 0, 0], ['C', 104, 0, 186, 56, 186, 140], ['C', 186, 186, 150, 200, 150, 228], ['C', 150, 246, 168, 254, 196, 252], ['L', 192, 286], ['C', 146, 284, 120, 312, 120, 350], ['C', 120, 392, 152, 418, 220, 412], ['L', 224, 448], ['C', 194, 456, 192, 490, 206, 522], ['C', 222, 554, 230, 580, 230, 612], ['C', 230, 707, 127, 784, 0, 784]])
    const line = Mirror([['M', 0, 20], ['C', 92, 20, 166, 68, 166, 140], ['C', 166, 180, 130, 198, 130, 228], ['C', 130, 250, 144, 266, 166, 269], ['C', 122, 280, 100, 312, 100, 350], ['C', 100, 400, 134, 434, 196, 431], ['C', 170, 456, 172, 496, 188, 530], ['C', 203, 558, 210, 582, 210, 612], ['C', 210, 696, 116, 764, 0, 764]])
    bold(() => { r('O', body); for (const [s, y] of [[-1, -424], [1, -392], [-1, -352], [1, -320]]) r('E', [['M', 0, y - 9], ['L', s * 44, y - 9], ['C', s * 54, y - 32, s * 104, y - 32, s * 104, y], ['C', s * 104, y + 32, s * 54, y + 32, s * 44, y + 9], ['L', 0, y + 9], ['Z']])
      r('B', [['M', -33, -286], ['L', -24, -440], ['C', -60, -470, -60, -566, 6, -566], ['C', 74, -566, 78, -470, 36, -450], ['C', 28, -446, 24, -444, 24, -434], ['L', 33, -286], ['Z']]) }, 5)
    ink(O(steps(74, 560, 27).map(a => { const q = mix(56, 7, ((a - 74) / 486) ** .8); return [8 + q * cos(a), -508 + q * sin(a)] })), 5); ink(line, 4)
    // fingerboard, tailpiece with its button, bridge, strings and the two f-holes beside the bridge
    r('E', P('-33,-290 33,-290 54,306 -54,306')); ink(L('-35,-290 35,-290'), 10)
    r('B', RR(-19, 780, 38, 42, 10)); r('B', Mirror([['M', 0, 520], ['C', 20, 520, 34, 526, 38, 540], ['C', 36, 596, 22, 640, 18, 690], ['C', 17, 704, 8, 708, 0, 708]])); ink(O('-8,708 -8,724 0,732 8,724 8,708'), 5)
    r('S', Mirror([['M', 0, 392], ['C', 22, 392, 42, 397, 52, 408], ['L', 58, 452], ['L', 22, 452], ['C', 20, 438, 12, 432, 0, 432]]))
    each(4, i => { const u = i - 1.5; ink(L([[u * 13, -286], [u * 17, 392], [u * 15, 546]]), 4); dot(u * 15, 548, 5) })
    for (const s of [0, 1]) { const g = q => s ? F(q) : q; ink(g([['M', 60, 366], ['C', 56, 338, 82, 336, 84, 364], ['C', 86, 396, 92, 420, 98, 446], ['C', 106, 482, 134, 484, 130, 454]]), 8); ink(g(E(63, 368, 9)), 3, true); ink(g(E(127, 452, 10)), 3, true); ink(g(L('80,410 104,404')), 5) }
  })
  at('petals', 130, 14, 1, 0, () => { r('P', B('760,1420! 790,1372 850,1362 886,1392! 860,1440 804,1450')); ink(O('782,1416 822,1402 860,1384'), 4) })
  const Bud = (x, y, q, a) => bold(() => at('bud', x, y, q / 100, a, () => {
    r('R', B('0,-120! 34,-96 58,-44 54,14 30,56 0,66 -30,56 -54,14 -58,-44 -34,-96')); r('P', B('6,-116! 40,-92 58,-44 54,14 30,56 0,66 -30,56 -54,14 -58,-26! -30,-34 -2,-66'))
    ink(O('30,-72 34,-40 24,-12'), 4)
    r('G', B('-6,78! -48,66 -66,30 -104,14! -96,58 -56,92 -4,92!')); r('G', B('6,78! 48,66 66,30 104,14! 96,58 56,92 4,92!')); r('G', B('-26,76! -30,40 -4,-14! 26,36 26,76! 0,86')); r('G', RR(-22, 70, 44, 34, 14))
  }), 4)
  Bud(956, 972, 80, 8); bold(() => Rose(1230, 1200, 178, 10), 4)
  // the first rose lies across the bow and the violin
  bold(() => { Leaf(1070, 778, 58, 176, 104, 'G', -10); Leaf(960, 816, 214, 176, 96, 'G', 8) }, 4)
  bold(() => at('rose', 1284, 566, 1.3, 42, () => {
    for (const g of ['-20,84! -60,84 -96,104 -118,138! -72,140 -30,126 0,98!', '20,84! 60,84 94,106 112,142! 68,140 28,126 0,98!']) r('G', B(g))
    r('P', B('-64,-40! -86,-84 -58,-118 -14,-112! 26,-128 74,-106 66,-40!'))
    r('R', B('-58,-56! -100,-66 -124,-34 -116,16 -80,70 0,100! -20,40!')); r('R', B('58,-56! 100,-68 124,-34 116,18 78,72 0,100! 20,40!'))
    r('P', B('-72,-44! -70,-84 -34,-100 4,-98 46,-98 74,-78 72,-40! 74,20 50,78 0,102 -50,78 -76,20'))
    r('R', E(0, -56, 60, 38)); r('P', E(2, -55, 35, 23)); ink(O('-12,-56 0,-64 14,-56 6,-46 -4,-50'), 4)
    r('R', B('72,-40! 40,-8 -8,24 -54,30! -40,72 -10,96 0,102! 50,78 76,20')); r('P', B('-72,-44! -40,-20 -8,2 22,8! 6,50 -10,80 0,102! -52,80 -78,20'))
    r('G', B('-26,92! 0,84 26,92! 20,114 0,120 -20,114'))
    ink(O('-104,-34 -100,8 -72,50'), 4); ink(O('104,-34 100,8 74,46'), 4); ink(O('-54,0 -46,36 -28,64'), 4); ink(O('54,8 48,40 30,64'), 4)
  }), 4)
}),
scene('vasetrio', 'Three Vases', () => {
  bg('Y', 4); pen(4, () => { r('P', ARCH(170, 40, 1160, 1200)); r('K', ARCH(230, 100, 1040, 1100)) })
  r('O', Q(-10, 1130, 1520, 146)); at('runner', 0, 0, 1, 0, () => r('M', P('200,1130 1300,1130 1356,1276 144,1276'), 4)); r('R', Q(-10, 1276, 1520, 40));
  r('S', [['M', -20, 1316], ['L', 1520, 1316], ['L', 1520, 1380], ...Array.from({ length: 8 }, (_, i) => { const x = 1520 - i * 192.5; return ['C', x - 20, 1480, x - 172, 1480, x - 192.5, 1380] }), ['Z']]); each(8, i => { const x = 1423.75 - i * 192.5; r('P', E(x, 1372, 34, 30)); ink(E(x - 58, 1366, 10), 4); ink(E(x + 58, 1366, 10), 4) })
  const v1 = lathe('46,0! 40,40 38,150 60,220 124,310 134,380 104,460 70,496! 84,520!', .2), v2 = lathe('124,0! 104,40 120,90 206,190 226,290 180,420 112,490 104,510! 130,540!', .2), v3 = lathe('132,0! 118,50 124,110 160,210 158,300 118,390 104,404! 116,424!', .2)
  bold(() => at('urn', 760, 640, 1, 0, () => { r('U', v2.body()); r('Y', v2.band(0, 26)); r('S', v2.band(150, 200)); r('S', v2.band(390, 440)); each(7, i => { const a = -72 + i * 24; r(i % 2 ? 'R' : 'S', v2.wrap(B(`${a},218! ${a + 11},290 ${a},366! ${a - 11},290`))) }); at('mouth', 0, 0, 1, 0, () => r('M', v2.mouth(0, .95))) }), 5)
  // the big bouquet: its stalks go into the mouth of the urn
  at('mid', 750, 640, .96, 0, () => {
    for (const t of ['-8,20 -20,-60 -30,-160', '26,20 34,-60 40,-160']) ink(O(t), 8)
    bold(() => { Leaf(-160, -330, 202, 200, 110, 'G', 14); Leaf(160, -300, -24, 210, 110, 'G', -14); Leaf(-84, -470, 246, 168, 92, 'M', 10, 2); Leaf(104, -480, -66, 160, 92, 'M', 10, 2); Leaf(-120, -130, 190, 260, 120, 'M', -26); Leaf(120, -120, -8, 260, 120, 'M', 26)
      Tulip(-160, -440, 100, -18); Tulip(180, -430, 96, 20, 'O', 'Y'); Marguerite(4, -496, 104, 10, .92, 9); Marguerite(-240, -240, 104, 0, .94, 10); Marguerite(250, -210, 108, 14, .92, 10); Rose(4, -276, 150, 10, 'R', 'P', 1); Marguerite(150, -96, 112, 14, .94, 10); RoseCup('cup', -140, -108, 122, -27, 'P', 'R') }, 3)
  })
  // the branches
  Eucalyptus('324,770 298,590 228,390 200,190', 6, 96, 'M', 'G', [0, 1, 3]); Eucalyptus('336,770 366,640 392,530', 3, 84, 'G', 'M', [0, 1])
  bold(() => at('slim', 330, 720, 1, 0, () => { r('R', v1.body()); r('O', v1.band(0, 34)); r('S', v1.band(180, 226)); each(6, i => r(i % 2 ? 'O' : 'S', v1.band(226 + 0, 420, -90 + i * 30, -60 + i * 30))); r('S', v1.band(420, 462)) }), 5)
  // the poppies in the jug
  bold(() => at('jug', 1190, 780, 1, 0, () => { r('G', area([...walk(O('110,60 200,30 250,110 220,230 140,290')), ...walk(O('146,240 194,200 206,120 180,86 122,110'))])); r('G', v3.body()); r('M', v3.band(0, 30)); r('Y', v3.band(130, 316)); each(5, i => r('G', v3.wrap(P([[-72 + i * 36, 146], [-56 + i * 36, 223], [-72 + i * 36, 300], [-88 + i * 36, 223]])))); r('M', v3.band(340, 380)); at('jugmouth', 0, 0, 1, 0, () => r('U', v3.mouth(0, .95))) }), 5)
  at('right', 1190, 800, 1, 0, () => { for (const t of ['-50,-2 -50,-100 -60,-250', '20,4 50,-180 80,-330', '66,-2 90,-70 140,-120']) ink(O(t), 8); bold(() => { Leaf(80, -20, 4, 230, 110, 'G', 24); Leaf(140, -250, -34, 150, 90, 'M', 6, 2); Leaf(-76, -14, 190, 170, 90, 'M', -14); Poppy(70, -350, 112, 8); Poppy(-60, -170, 112, -14, 'P', 'R'); Poppy(140, -120, 112, 16, 'O', 'Y') }, 3) })

}),
scene('pumpkins', 'Harvest Pumpkins', () => {
  bg('L', 4); pen(4, () => { each(3, i => r('M', Q(125 + i * 500, -10, 250, 1100))); each(6, i => { dot(151 + i * 250, 60, 6); dot(151 + i * 250, 880, 6) }) }); ink(E(56, 330, 24, 44), 4); ink(E(56, 330, 9, 20), 4); ink(E(1440, 250, 24, 40), 4); ink(E(1440, 250, 9, 17), 4)
  r('B', Q(-10, 1060, 1520, 460)); ink(L('-10,1190 1510,1190'), 4); ink(L('-10,1345 1510,1345'), 4)
  const Pumpkin = (x, y, q, h, a, c, c2, n = 4) => bold(() => at('pumpkin', x, y, 1, a, () => {
    each(3, i => r(i % 2 ? c : c2, E((i - 1) * q * .42, -h * .86, q * .3, h * .2)))
    const rib = (s, i) => { const t = i / n * 78 * s, u = q * .98 * sin(t), w = q * (.3 - .035 * i), e = i * i * h * .012; r(i % 2 ? c2 : c, B([Object.assign([q * .16 * sin(t), -h * .84 + h * .02 * i], { corner: true }), [u * .7 + w * .8, -h * .96 + i * h * .02], [u + w, -h * .56], [u + w * .84, -h * .16 - e], [u * .84 + w * .3, h * .03 - e], [u * .84 - w * .3, h * .03 - e], [u - w * .84, -h * .16 - e], [u - w, -h * .56], [u * .7 - w * .8, -h * .96 + i * h * .02]])) }
    for (let i = n - 1; i > 0; i--) { rib(-1, i); rib(1, i) } rib(1, 0)
    r('G', B(`${-q * .16},${-h * .8}! ${-q * .08},${-h * .98} ${-q * .12},${-h * 1.2} ${-q * .3},${-h * 1.34}! ${-q * .16},${-h * 1.44}! ${q * .06},${-h * 1.28} ${q * .1},${-h * 1.02} ${q * .2},${-h * .8}! ${q * .08},${-h * .84} ${q * .02},${-h * .76}! ${-q * .06},${-h * .84}`)); if (q > 200) ink(O(`${-q * .02},${-h * .88} ${-q * .01},${-h * 1.1} ${-q * .14},${-h * 1.32}`), 4)
  }), 5)
  const Ear = (t, n, l) => at('ear', 0, 0, 1, 0, () => { ink(way(steps(.52, 1, .04).map(u => along(t, u).p)), 7); each(n, i => { const { p, t: v } = along(t, .5 + .44 * i / n), a = Math.atan2(v[1], v[0]) / rad; for (const s of [-1, 1]) r(s < 0 ? 'Y' : 'O', PET(p[0], p[1], a + s * 27, 0, l, l * .56, .5)) }); const { p, t: v } = along(t, .97), a = Math.atan2(v[1], v[0]) / rad; r('Y', PET(p[0], p[1], a, 0, l, l * .5, .5)); for (const s of [-1, 0, 1]) ink(L([pol(p[0], p[1], l * .96, a + s * 3), pol(p[0], p[1], l * 1.9, a + s * 13)]), 5) })
  const straw = B('690,650! 700,760 610,1130! 940,1130! 836,760 840,650!'), tuft = B('596,470! 640,600 696,700! 832,700! 888,600 932,470! 764,430')
  bold(() => { r('S', straw); ink(L('752,790 748,842'), 4); ink(L('792,790 800,862'), 4) }, 3)
  bold(() => at('sheaf', 0, 0, 1, 0, () => r('S', tuft)), 3); short(tuft, () => each(4, i => ink(O([[mix(724, 804, i / 3), 640], [mix(706, 822, i / 3), 580], [mix(672, 856, i / 3), 500]]), 4)), 24)
  each(7, i => Ear([[764 + (i - 3) * 12, 740], [764 + (i - 3) * 34, 560], [400 + i * 121, [420, 280, 190, 150, 200, 290, 420][i]]], 5, 84))
  bold(() => r('R', B('682,668! 764,690 846,664! 860,700 850,752! 764,776 680,756! 672,710')), 3); ink(O('728,704 724,722 728,742'), 4); ink(O('802,702 806,720 802,740'), 4)
  Pumpkin(1130, 1170, 300, 390, 4, 'O', 'Y'); Pumpkin(440, 1250, 390, 480, -3, 'O', 'R')
  Pumpkin(842, 1300, 206, 236, 5, 'S', 'E', 3)
  bold(() => { Maple(136, 1360, 112, -24, 'Y'); Maple(340, 1396, 92, 30, 'O'); Maple(622, 1376, 84, -14, 'Y') }, 2)
  // a striped bottle gourd, its stripes running from the neck round the belly
  bold(() => at('gourd', 1290, 1384, 1, 7, () => { const g = lathe('26,-318! 50,-290 58,-240 50,-190 78,-140 120,-70 124,0 92,50 40,66!', .2); r('G', B('-22,-306! -20,-344 -44,-388! -8,-398! 16,-350 24,-306!')); each(5, i => r(i % 2 ? 'M' : 'G', g.band(-318, 66, -90 + i * 36, -54 + i * 36))); r('G', B('-34,-300! -20,-322 20,-322 34,-300! 14,-290 0,-272! -14,-290')) }), 4)
  // two twigs of berries
  bold(() => at('twig', 0, 0, 1, 0, () => { Leaf(1092, 1396, -38, 104, 62, 'G', 6, 2, 'twigleaf'); }), 2); ink(O('486,1386 494,1362 478,1330'), 8); ink(O('1060,1386 1078,1388 1100,1390'), 8)
  for (const [x, y] of [[486, 1420], [1060, 1420]]) bold(() => { for (const [u, v] of [[-32, 10], [32, 12], [0, -34]]) { r('R', E(x + u, y + v, 31, 30)); ink(O([[x + u - 16, y + v + 2], [x + u - 12, y + v - 10], [x + u, y + v - 17]]), 4) } }, 2)
}),
scene('cameras', 'Vintage Camera', () => {
  bg('Y', 4); pen(4, () => { each(3, i => r('P', Q(200 + i * 480, -10, 140, 1100))) }); r('M', Q(-10, 1060, 1520, 460)); ink(L('-10,1240 1510,1240'), 4)
  // snapshots drying on a line
  ink(O('-10,60 370,104 750,118 1130,104 1510,60'), 8)
  const snap = (x, y, a, c, draw) => { bold(() => at('photo', x, y, 1, a, () => { r('S', Q(-128, 0, 256, 280)); r(c, Q(-102, 24, 204, 186)); within(Q(-102, 24, 204, 186), draw); ink(Q(-102, 24, 204, 186), 5) }), 2); bold(() => at('peg', x, y, 1, a, () => { r('O', RR(-16, -46, 32, 84, 8)); ink(L('-16,-6 16,-6'), 5) }), 2) }
  snap(258, 96, -6, 'K', () => { r('Y', E(50, 76, 26)); land('M', '-110,140 -50,80 10,130 60,100 120,150', 220); land('U', '-110,162 120,158', 220); r('R', B('-66,140! 58,138! 34,186! -44,188!')); r('S', P('-10,132 -10,48 48,132')) })
  snap(506, 112, 7, 'P', () => { r('M', B('-12,220! -8,130 12,130 14,220!')); each(6, i => r(i % 2 ? 'R' : 'S', PET(0, 110, i * 60, 18, 74, 52, .6))); r('Y', E(0, 110, 22)) })
  at('sparepeg', 868, 120, 1, -4, () => bold(() => { r('R', RR(-16, -46, 32, 84, 8)); ink(L('-16,-6 16,-6'), 5) }, 2))
  snap(1250, 98, -4, 'K', () => { land('M', '-110,160 120,150', 220); r('S', Q(-56, 104, 112, 70)); r('R', P('-76,106 0,46 76,106')); r('B', Q(-16, 130, 32, 46)) })
  bold(() => at('camera', 750, 890, 1.1, 0, () => {
    r('B', RR(-470, -196, 940, 440, 60)); r('E', B('-470,-150! -470,-230 -430,-262 -380,-268! -180,-268! -150,-300 -110,-380! 110,-380! 150,-300 180,-268! 380,-268! 430,-262 470,-230 470,-150!')); r('E', B('-466,206! 466,206! 462,246 430,268 390,270! -390,270! -430,268 -462,246'))
    r('Y', RR(-96, -350, 192, 96, 18)); r('K', RR(-66, -330, 132, 58, 12))
    const dial = (x, y, w, h, c) => { r(c, [['M', x - w, y], ['L', x - w, y - h], ['C', x - w, y - h - w * .32, x + w, y - h - w * .32, x + w, y - h], ['L', x + w, y], ['Z']]); at('dialtop', 0, 0, 1, 0, () => r('K', E(x, y - h, w, w * .25))); each(5, i => { const u = x + w * sin(-60 + i * 30); ink(L([[u, y - h + 20 * cos(-60 + i * 30) + 12], [u, y - 8]]), 4) }) }
    dial(-330, -268, 74, 50, 'O'); dial(310, -268, 60, 54, 'O'); r('R', RR(196, -306, 44, 40, 10))
    // the leather: a ribbed grip and the lever of the timer on one side, a grain of small strokes and two sockets on the other
    at('grip', 0, 0, 1, 0, () => { r('O', RR(-452, -122, 104, 302, 44), 7); each(9, i => ink(O([[-428, -82 + i * 28], [-400, -76 + i * 28], [-372, -82 + i * 28]]), 6)) })
    at('timer', 0, 0, 1, 0, () => { r('S', RR(-306, -96, 42, 128, 20), 6); r('R', E(-285, -92, 34), 6); ink(L('-297,-92 -273,-92'), 5) })
    each(4, i => dot(-318 + i % 2 * 26, 70 + i * 32, 5))
    each(8, j => each(4, i => { const x = 268 + i * 52 + j % 2 * 26, y = -120 + j * 42; if (x > 446 || Math.hypot(x, y - 14) < 252 || Math.hypot(x - 404, y + 88) < 58 || Math.hypot(x - 404, y - 8) < 58) return; ink(L([[x - 7, y + 5], [x + 7, y - 5]]), 5) }))
    at('socket', 0, 0, 1, 0, () => { for (const y of [-88, 8]) { r('S', E(404, y, 38), 6); ink(E(404, y, 9), 1, true) } })
    r('K', E(0, 14, 228)); r('Y', E(0, 14, 194)); each(28, i => ink(L([pol(0, 14, 204, i * 360 / 28), pol(0, 14, 218, i * 360 / 28)]), 5)); r('R', E(0, 14, 156)); each(8, i => ink(L([pol(0, 14, 167, i * 45 + 10), pol(0, 14, 182, i * 45 + 10)]), 5)); r('U', E(0, 14, 126)); r('K', E(0, 14, 88)); r('U', E(0, 14, 46))
    { const a = pol(0, 14, 116, 164), b = pol(0, 14, 116, 276), n = pol(0, 0, 30, 220), h = k => [mix(b[0], a[0], k) + n[0], mix(b[1], a[1], k) + n[1]]; r('S', [['M', ...a], ...ARC(0, 14, 116, 164, 276).slice(1), ['C', ...h(.3), ...h(.7), ...a], ['Z']]) }
    r('S', RR(300, -212, 110, 50, 10)); r('R', E(-380, -196, 26))
  }), 6)
  for (const s of [-1, 1]) at('lug', 750 + s * 534, 676, 1, 0, () => { bold(() => r('S', RR(s > 0 ? -30 : -46, -38, 76, 76, 14)), 3) })
  // the strap hangs from its lugs, falls to the table and runs off the page
  const strap = t => { bold(() => r('O', T(t, [24, 27, 27, 27, 27, 27, 27])), 4); for (const s of [-.6, .6]) ink(O(steps(.12, 1, .05).map(u => { const { p, t: v } = along(t, u); return [p[0] - v[1] * 27 * s, p[1] + v[0] * 27 * s] })), 3) }
  strap('186,668 104,720 70,850 84,990 140,1120 130,1240 40,1310 -60,1330'); strap('1314,668 1396,720 1430,850 1416,990 1360,1120 1370,1240 1460,1310 1560,1330'); dot(188, 668, 9); dot(1312, 668, 9)
  bold(() => at('film', 560, 1350, 1, 0, () => { const c = lathe('74,-96! 74,60!', .24); r('E', B('60,-66! 180,-72 300,-40 430,-56 560,-20! 556,84! 430,46 300,62 170,30 60,40!')); r('R', c.body()); r('E', E(0, -96, 84, 24)); r('E', E(0, -104, 30, 10)); r('Y', c.band(-50, 14)) }), 4)
  { const up = '60,-66 180,-72 300,-40 430,-56 560,-20', low = '60,40 170,30 300,62 430,46 556,84', g = (u, v) => { const { p } = along(up, u), { p: q } = along(low, u); return [560 + mix(p[0], q[0], v), 1350 + mix(p[1], q[1], v)] }; at('frames', 0, 0, 1, 0, () => each(5, i => { const a = .055 + i * .19, b = a + .155; r('KSRSK'[i], area([...steps(a, b, .03).map(u => g(u, .27)), ...steps(b, a, .03).map(u => g(u, .75))])) })) }
  each(10, i => { const { p } = along('640,1300 740,1296 860,1326 990,1310 1112,1344', (i + .5) / 10), { p: q } = along('640,1374 730,1368 860,1396 990,1382 1108,1416', (i + .5) / 10); ink(L([[p[0] - 7, p[1]], [p[0] + 7, p[1] + 1]]), 9); ink(L([[q[0] - 7, q[1]], [q[0] + 7, q[1] + 1]]), 9) })
}),
scene('pocketwatch', 'Pocket Watch', () => {
  bg('M', 4); pen(5, () => { // clockwork behind the watch: each wheel stands so far from the one before that their teeth mesh
    const cogs = [[170, 176, 16, 0], [0, -8, 12], [1340, 1190, 20, 5], [2, 151, 12], [3, 184, 16], [4, 190, 12], [2, -80, 16]], done = []
    for (const [i, c] of cogs.entries()) { let x, y, n = c[2], a = c[3]; if (c.length === 4) [x, y] = c; else { const o = done[c[0]], t = c[1], k = Math.round((t - o.a) * o.n / 360), u = o.a + k * 360 / o.n, d = 14.75 * .9 * (o.n + n); x = o.x + d * cos(u); y = o.y + d * sin(u); a = u + 180 + 180 / n } done.push({ x, y, n, a }); const q = 14.75 * n, w = 360 / n
      at('cog', x, y, 1, a, () => { r(i % 2 || i === 6 ? 'K' : 'E', P(Array.from({ length: n }, (_, j) => [pol(0, 0, q * (1 - 2.9 / n), j * w - w * .27), pol(0, 0, q, j * w - w * .17), pol(0, 0, q, j * w + w * .17), pol(0, 0, q * (1 - 2.9 / n), j * w + w * .27)]).flat())); if (n > 12) each(5, j => r('M', B([pol(0, 0, q * .32, j * 72 - 18), pol(0, 0, q * .62, j * 72 - 25), pol(0, 0, q * .66, j * 72), pol(0, 0, q * .62, j * 72 + 25), pol(0, 0, q * .32, j * 72 + 18)].map((p, k) => k === 2 ? p : Object.assign(p, { corner: true }))))); else ink(E(0, 0, q * .56), 4); r('Y', E(0, 0, n > 12 ? q * .16 : q * .24)) }) } })
  bold(() => at('lid', 226, 850, 1, 0, () => { r('O', E(0, 0, 206, 440)); at('bloom', 0, 0, [.49, 1.08], 0, () => { r('S', E(0, 0, 342)); each(8, i => r(i % 2 ? 'R' : 'P', PET(0, 0, i * 45 - 90, 104, 318, 190, .62))); each(8, i => ink(L([pol(0, 0, 150, i * 45 - 90), pol(0, 0, 240, i * 45 - 90)]), 4)); r('U', E(0, 0, 112)); at('stud', 0, 0, 1, 0, () => r('Y', E(0, 0, 60, 54))) }) }), 5)
  bold(() => at('watch', 850, 850, 1, 0, () => {
    r('Y', Ring(0, -606, 112, 100, 0, .62)); r('O', RR(-66, -546, 132, 100, 22)); each(3, i => ink(L([[-34 + i * 34, -528], [-34 + i * 34, -470]]), 5)); r('Y', B('-84,-450! 84,-450! 96,-410! -96,-410!')); /* the catch of the lid */ r('O', RR(424, -40, 50, 80, 16)); r('Y', E(0, 0, 446)); r('O', E(0, 0, 404)); r('S', E(0, 0, 372))
    each(60, i => ink(L([pol(0, 0, 357, i * 6), pol(0, 0, 366, i * 6)]), i % 5 ? 4 : 9)); each(12, i => { const [x, y] = pol(0, 0, 278, i * 30 - 60); if (i === 5) return; r(i % 3 === 2 ? 'P' : 'K', E(x, y, 58, 47, i * 30 + 30)); Roman(x, y, i % 3 === 2 ? 54 : 50, i * 30 + 30 + (i > 1 && i < 8 && i !== 2 ? 180 : 0), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i], i === 7 ? 5 : i > 5 && i < 9 || i > 9 ? 6 : 7) })
    r('U', E(0, 0, 212)); each(12, i => r(i % 2 ? 'K' : 'S', PET(0, 0, i * 30 + 15, 44, 204, 94, .7)))
    r('Y', E(0, 246, 84)); each(12, i => ink(L([pol(0, 246, 58, i * 30), pol(0, 246, 70, i * 30)]), 5)); ink(L('0,246 32,202'), 7); dot(0, 246, 9)
  }), 6)
  bold(() => at('hinge', 404, 850, 1, 0, () => each(3, i => r(i % 2 ? 'E' : 'R', RR(-24, -75 + i * 50, 48, 50, 10)))), 3)
  const hand = (a, l, w) => at('hand', 850, 850, 1, a, () => r('R', B(`${-w * .5},40! ${-w * .55},${-l * .5}! ${-w * 1.5},${-l * .62} ${-w * 1.1},${-l * .76} 0,${-l}! ${w * 1.1},${-l * .76} ${w * 1.5},${-l * .62} ${w * .55},${-l * .5}! ${w * .5},40!`)))
  bold(() => { hand(-56, 218, 30); hand(46, 318, 28) }, 3); r('Y', E(850, 850, 38)); dot(850, 850, 8)
  // the chain goes through the bow and off the page: links from the front, joined by links from the side
  bold(() => at('chain', 0, 0, 1, 0, () => { const way1 = '898,196 1004,132 1130,100 1256,122 1360,196 1432,304 1482,424 1540,540', n = 7, at1 = i => along(way1, i / n), side = []
    for (let i = 0; i < n; i++) { const a = at1(i).p, b = at1(i + 1).p; if (i % 2) { const g = Math.atan2(b[1] - a[1], b[0] - a[0]) / rad, d = Math.hypot(b[0] - a[0], b[1] - a[1]); r('Y', Ring((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d * .72, 58, g, .56)) } else side.push([a, b]) }
    for (const [a, b] of side) { const g = Math.atan2(b[1] - a[1], b[0] - a[0]) / rad, d = Math.hypot(b[0] - a[0], b[1] - a[1]); at('side', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1, g, () => { r('O', RR(-d * .68, -21, d * 1.36, 42, 21)); ink(L([[-d * .44, 0], [d * .44, 0]]), 4) }) } }), 3)
}),
scene('paintbrushes', 'Jar of Brushes', () => {
  bg('S', 4); pen(4, () => { r('B', P('150,1130 210,1130 420,-10 360,-10')); r('B', P('1070,-10 1130,-10 1290,1130 1230,1130')); r('O', Q(150, 60, 1190, 850)); const pic = Q(190, 100, 1110, 770); r('K', pic); within(pic, () => { r('Y', E(1130, 250, 80)); cloud(340, 210, .62, 'S', 0); land('U', '150,560 330,400 470,510 600,370 800,540 960,440 1350,580', 900); land('G', '150,680 500,600 900,670 1350,580', 900); r('U', B('1350,690! 1150,730 1000,790 1040,900! 1350,900!')) }); ink(pic, 5); r('B', Q(90, 910, 1310, 54)) })
  r('B', Q(-10, 1110, 1520, 410))
  const X = 660, Y = 840, jar = lathe('212,0! 212,48! 192,58! 196,80 244,120 254,164 254,430 236,466 216,476!', .2)
  at('jar', X, Y, 1, 0, () => {
    bold(() => r('M', jar.body()), 6); r('M', jar.mouth()); r('K', jar.band(230, 476)); r('K', E(0, 230, 254, 51)); ink(jar.ring(230), 5)
    // five brushes, fanned from the floor of the jar through its mouth
    const brush = (i, tip, w, c, c2, v) => { const q = v ? 1.4 : 1, b = (i - 2) * 56, m = (i - 2) * 87, k = (m - b) / 440, x1 = m - k * tip, y1 = tip, x0 = b, y0 = 446 - Math.abs(i - 2) * 8, a = Math.atan2(y1 - y0, x1 - x0) / rad + 90, l = Math.hypot(x1 - x0, y1 - y0); at('brush', x1, y1, 1, a, () => {
      bold(() => { r(c, B(`${-w * .8},0! ${-w * 1.02},${l * .14} ${-w * .66},${l * .5} ${-w * .5},${l}! ${w * .5},${l}! ${w * .66},${l * .5} ${w * 1.02},${l * .14} ${w * .8},0!`)); r('S', P([[-w * .84, 4], [w * .84, 4], [w * q, -88], [-w * q, -88]]))
        r(c2, [B(`${-w},-88! ${-w * 1.5},-134 ${-w * .9},-194 ${w * .3},-246! ${w * 1.4},-174 ${w * 1.45},-124 ${w},-88!`), B(`${-w * 1.4},-88! ${-w * 1.5},-200! ${-w * .7},-212 0,-204 ${w * .7},-212 ${w * 1.5},-200! ${w * 1.4},-88!`), B(`${-w * 1.4},-88! ${-w * 1.9},-174 ${-w * 1.2},-218 0,-230 ${w * 1.2},-218 ${w * 1.9},-174 ${w * 1.4},-88!`)][v]) }, 3)
      ink(L([[-w * .44, -28], [w * .44, -28]]), 5); ink(L([[-w * q * .5, -60], [w * q * .5, -60]]), 5); ink(L([[-w * .4, -106], [-w * .4, -156]]), 4); ink(L([[w * .4, -106], [w * .5, -166]]), 4) }) }
    brush(0, -170, 29, 'B', 'P', 2); brush(4, -200, 28, 'P', 'Y', 1); brush(1, -330, 28, 'P', 'Y', 0); brush(3, -300, 28, 'B', 'O', 0); brush(2, -420, 30, 'O', 'P', 1)
    // the front of the jar: the metal thread round its neck hides the handles, below they are seen through the glass
    r('Y', jar.band(2, 58)); ink(jar.ring(16, -70, 70), 4); ink(jar.ring(42, -70, 70), 4);
    ink(jar.rib(-90), 14); ink(jar.rib(90), 14); ink(jar.ring(476), 14); ink(jar.ring(0), 10); ink(O('-222,176 -230,280 -226,390'), 6); ink(O('224,170 230,210 230,250'), 6)
  })
  bold(() => at('palette', 1190, 1340, .92, -4, () => { r('S', [...B('-300,20 -260,-80 -120,-132 60,-130 220,-96 300,-20 270,60 170,90 90,64 20,88 -60,124 -210,104'), ...E(150, 20, -44, 26)]) }), 5); at('dabs', 1190, 1340, .92, -4, () => each(6, i => { const [x, y, c] = [[-220, 20, 'R'], [-180, -56, 'Y'], [-80, -86, 'G'], [36, -86, 'U'], [146, -58, 'P'], [-90, 40, 'K']][i]; r(c, B([[x - 44, y + 4], [x - 26, y - 22], [x + 10, y - 26], [x + 44, y - 8], [x + 36, y + 18], [x, y + 24], [x - 28, y + 22]])); ink(O([[x - 22, y - 2], [x - 6, y - 12], [x + 12, y - 12]]), 4) }))
  // a paint tube: a ribbed cap, a round shoulder, a body that flattens to the folded end
  const tube = (x, y, a, c, k = 1, paper = 'S') => bold(() => at('tube', x, y, k, a, () => {
    r('E', B('-38,-174! -42,-236! 0,-248 42,-236! 38,-174! 0,-166')); each(3, i => ink(L([[-19 + i * 19, -214], [-20 + i * 20, -232]]), 5)); r(paper, B('-24,-178! -24,-160! -52,-146 -64,-116! 0,-100 64,-116! 52,-146 24,-160! 24,-178! 0,-172'))
    r(paper, B('-64,-118! -66,-20 -78,80 -84,150! 84,150! 78,80 66,-20 64,-118! 0,-102')); r(c, B('-65,-70! 0,-54 65,-70! 71,34! 0,46 -71,34!')); r(paper, RR(-90, 146, 180, 50, 6)); each(5, i => ink(L([[-64 + i * 32, 162], [-64 + i * 32, 182]]), 4)); ink(O('-52,140 -44,100 -56,72'), 4); ink(O('6,142 0,112 10,84'), 4); ink(O('54,140 46,106 58,80'), 4) }), 4)
  tube(140, 1250, -24, 'R', .92); tube(316, 1356, -74, 'P', .84, 'M')
}),
scene('globemap', 'Globe and Atlas', () => {
  const land1 = { africa: '-6,36 10,37 11,33 20,31 25,32 31,31 36,21 42,12 51,11 48,5 41,-2 39,-6 40,-15 35,-20 35,-24 32,-28 27,-34 19,-35 15,-27 12,-17 13,-9 9,-1 9,4 4,6 -4,5 -8,4 -13,9 -17,14 -16,20 -13,27 -9,32', africa2: '-6,34.5 10,36.5 11,33 20,31 25,31.5 33,31! 33,28 35,22 39.5,14 43.5,11 51,11.8! 48,5 41,-2 39,-6 40,-15 35,-20 35,-24 32,-28 27,-34 19,-35 15,-27 12,-17 13,-9 9,-1 9,4 4,6 -4,5 -8,4 -13,9 -17,14 -16,20 -13,27 -9,32', eurasia: '33,30.5! 35.5,36.5! 30,36 25,36.5! 20,40.5 15,45.5! 16.5,41 15.5,37.5 10,42 6,43.5! 1.5,41 -1.5,37 -8,36.5 -10,40 -8.5,43.5 -1,44.5! -4,49 3,52 9,53.5 17,53 25,55 29,61 23,67! 19,62 14,59.5 7,61 9,66 22,71 34,69 46,68 66,71 86,74! 200,0.5,-0.98! 200,1.2,-0.6! 200,1.2,-0.12! 100,18 102.5,10 101,4 97,10 92,20 86,20.5 80,14 77.5,7.5 73.5,14 71,21 65,25 56,27 48.5,30! 51,24.5 57,25 59.5,21.5 53,16 44,12.5! 39,21', britain: '-5,50! 1.5,51.5 -1,55 -4,58.5! -6,56 -3,53.5', blacksea: '28,42 31,46.5 38,47 42,42 35,41.5', caspian: '49,38 47,45 52,47 54,42 54,37', america: '-81,-5 -80,1 -77,8 -72,12 -62,10 -52,5 -50,0 -44,-3 -35,-6 -39,-14 -41,-22 -48,-26 -54,-34 -58,-39 -64,-42 -66,-47 -69,-53 -74,-51 -75,-44 -73,-36 -71,-28 -71,-18 -76,-14', madagascar: '49,-12 51,-17 47,-26 43,-24 44,-16' }
  // the lands as the globe shows them: Europe, the north and the south of Asia
  land1.europe = '28,41! 24,36 20,40 17,38 13,44 8,44 3,42 -1,37 -9,37 -10,43 -2,44! -5,48.5 3,51 8,54 10,57.5 13,54 20,55 24,59 30,60! 24,65 18,61 17,57 12,56 5,59 8,64 16,69 25,71.5 36,69 45,67 60,69! 58,58 52,50 48,44! 42,46 37,47 31,46'
  land1.north = '60,69! 74,73 88,75 103,78 115,74 130,71.5 142,73 158,70.5 172,69 184,62 176,50! 150,46 130,49 112,47 95,50 80,44 66,42 48,44! 52,50 58,58'
  land1.south = '28,41! 36,36.5 35,31 33,29! 39,21 44,12.5! 53,16 59.5,22 56,26 51,25 48,30! 52,28 58,26 66,25 71,21 73,15 77.5,7.5 80,14 87,21 92,21 97,16 99,9 103,2 106,10 109,18 118,24 130,30 150,46! 130,49 112,47 95,50 80,44 66,42 48,44! 42,41.5 35,42'
  const flatMap = (t, k, x, y) => pts2(t).map(([u, v]) => [x + u * k, y - v * k * 1.12])
  bg('M', 4); pen(4, () => { r('B', Q(-10, 300, 1520, 44)); const spine = (x, w, h, c, c2, v) => { r(c, Q(x, 300 - h, w, h)); if (v === 0) { r(c2, Q(x, 300 - h * .82, w, 40)); ink(L([[x + w / 2, 300 - h * .5], [x + w / 2, 300 - h * .16]]), 5) } if (v === 1) { each(4, i => ink(L([[x, 300 - h * [.9, .84, .2, .14][i]], [x + w, 300 - h * [.9, .84, .2, .14][i]]]), 4)); r(c2, E(x + w / 2, 300 - h * .54, w * .3, w * .42)) } if (v === 2) { r(c2, Q(x + w * .2, 300 - h * .78, w * .6, h * .36)); ink(L([[x, 300 - h * .16], [x + w, 300 - h * .16]]), 4) } }
    at('pile', 0, 300, 1, 0, () => { const t = [[200, 46, 'O', 'Y'], [176, 40, 'K', 'S'], [186, 44, 'G', 'R']]; let y = 0; t.forEach(([w, h, c, c2], i) => { y -= h; r(c, RR(-30, y, w + 30, h, 9), 5); r(c2, Q(w - 74, y, 36, h), 5); ink(L([[24, y + h / 2], [w - 96, y + h / 2]]), 4) }); r('R', B([[86, y - 66], [108, y - 76], [134, y - 62], [138, y - 32], [118, y - 2], [86, y - 6], [54, y - 2], [34, y - 32], [38, y - 62], [64, y - 76]]), 5); ink(O([[86, y - 66], [88, y - 82], [98, y - 92]]), 6) })
    spine(850, 70, 236, 'R', 'Y', 0); spine(920, 62, 262, 'U', 'S', 1); spine(982, 84, 206, 'G', 'Y', 2); spine(1066, 66, 250, 'Y', 'R', 1); at('lean', 1140, 284, 1, 15, () => { r('R', Q(0, -244, 66, 244)); r('S', Q(0, -200, 66, 40)); ink(L('33,-130 33,-40'), 5) }); spine(1276, 76, 230, 'U', 'Y', 2); spine(1352, 62, 264, 'G', 'S', 0); spine(1414, 100, 218, 'R', 'Y', 1) })
  pen(5, () => at('chart', 1200, 680, 1, 3, () => { ink(L('-120,-240 0,-326 120,-240'), 4); dot(0, -330, 9); r('B', Q(-220, -240, 440, 480)); r('S', Q(-184, -204, 368, 408)); r('K', E(0, 8, 150)); each(4, i => at('ray', 0, 8, 1, i * 90 + 45, () => { r('M', P('0,0 0,-122 34,-34')); r('G', P('0,0 0,-122 -34,-34')) })); each(4, i => at('point', 0, 8, 1, i * 90, () => { r('R', P('0,0 0,-168 38,-38')); r('Y', P('0,0 0,-168 -38,-38')) })) }))
  r('B', Q(-10, 1060, 1520, 460)); ink(L('-10,1420 1510,1420'), 4)
  const X = 520, Y = 540, q = 360, base = Mirror([['M', 0, 30], ['L', 34, 30], ['C', 34, 70, 60, 74, 60, 90], ['C', 60, 104, 40, 108, 42, 122], ['C', 80, 150, 210, 160, 226, 190], ['L', 230, 214], ['C', 150, 246, 60, 250, 0, 250]])
  bold(() => at('stand', X, 970, 1, 0, () => { r('Y', base); ink(O('-226,190 -110,216 0,222 110,216 226,190'), 5) }), 5)
  at('globe', X, Y, 1, 23, () => {
    bold(() => r('Y', [...SEC(0, 0, q + 26, q + 72, 62, 279)]), 5); each(12, i => ink(L([pol(0, 0, q + 32, 112 + i * 13), pol(0, 0, q + 50, 112 + i * 13)]), 4))
    bold(() => { r('O', RR(-22, -q - 84, 44, 96, 14)); r('O', RR(-22, q - 12, 44, 96, 14)); r('U', E(0, 0, q)) }, 5)
    const l0 = 38, f0 = 12, at2 = ([l, f], push = 1.05) => { const c = cos(f) * cos(l - l0), z = sin(f0) * sin(f) + cos(f0) * c; let u = cos(f) * sin(l - l0), v = cos(f0) * sin(f) - sin(f0) * c; if (z < 0) { const n = Math.hypot(u, v); u *= push / n; v *= push / n } return [u * q * .985, -v * q * .985] }
    // the net: whole lines, four parallels and five meridians; the lands lie over it
    const row = f => { const d = Math.acos(Math.max(-1, Math.min(1, -Math.tan(f0 * rad) * Math.tan(f * rad)))) / rad; return way(steps(-d, f > 0 ? -44 : d, 4).map(t => at2([l0 + t, f]).map(v => v * 1.022))) }
    within(E(0, 0, q), () => { for (const f of [-52, -26, 0, 26]) ink(row(f), 4); for (const [l, top] of [[-71, 90], [-41, 4], [-11, -28], [19, 20], [49, 20]]) ink(way(steps(-52, top, 4).map(f => at2([l0 + l, f]).map(v => v * (l < -30 && f > 50 ? 1.022 + (f - 50) * .001 : 1.022)))), 4) })
    const isle = (c, t, most = 60) => r(c, B(bend(pts2(t).map(p => at2(p, 1.3)), true, most)))
    within(E(0, 0, q), () => { isle('G', land1.america); const real = t => B(pts2(t).map(p => Object.assign(at2(p, 1.3), p.corner ? { corner: true } : {}))); r('O', real(land1.north)); at('south', 0, 0, 1, 0, () => r('G', real(land1.south))); at('europe', 0, 0, 1, 0, () => r('R', real(land1.europe))); isle('Y', land1.africa2, 80); isle('G', land1.madagascar, 90); }); ink(E(0, 0, q), 6)
  })
  // the foot holds the arm in a clamp with two screws
  bold(() => r('O', [['M', X - 92, Y + q + 6], ['C', X - 40, Y + q + 22, X + 40, Y + q + 22, X + 92, Y + q + 6], ['L', X + 84, Y + q + 96], ['C', X + 40, Y + q + 112, X - 40, Y + q + 112, X - 84, Y + q + 96], ['Z']]), 5); for (const s of [-1, 1]) { ink(E(X + s * 52, Y + q + 60, 11), 5); ink(L([[X + s * 52 - 6, Y + q + 60], [X + s * 52 + 6, Y + q + 60]]), 4) }
  // the open atlas
  const f = camera({ x: 1040, y: 1270, pitch: 38, far: 3600 }), W = 400, D = 250, page = s => (u, v) => { const a = u / 100; return f(s * a * W, 26 + 74 * Math.sin(Math.PI * Math.min(1, a) ** .62) * (1 - a * .25), (v / 100 - .5) * 2 * D) }
  bold(() => { r('R', P([f(-W - 26, 0, -D - 18), f(W + 26, 0, -D - 18), f(W + 26, 0, D + 22), f(-W - 26, 0, D + 22)])); for (const s of [-1, 1]) { const g = page(s), row = v => steps(0, 100, 10).map(u => g(u, v)); r('S', area([...row(100), f(s * W, 0, D), f(0, 0, D)])); r('S', area([...row(0), ...row(100).reverse()])) } }, 5)
  for (const s of [-1, 1]) { const g = page(s), row = v => steps(9, 92, 10).map(u => g(u, v)), w = (t, k, x, y) => B(bend(flatMap(t, k, x, y).map(([u, v]) => g(u, v)), true, 60)); r('K', area([...row(9), ...row(91).reverse()]))
    if (s < 0) { r('Y', B(bend(flatMap(land1.america, 1.02, 108, 28).map(([u, v]) => g(100 - u, v)), true, 60))) } else { r('Y', w(land1.africa, .9, 34, 50)); r('G', w(land1.madagascar, .9, 38, 50)) } }
  for (const s of [-1, 1]) { const g = page(s); for (const v of [30, 52, 72]) ink(way(steps(s < 0 ? 12 : 84, s < 0 ? 21 : 90.5, 4).map(u => g(u, v))), 4) }
  bold(() => at('compass', 252, 1352, 1, 0, () => { const c = lathe('172,0! 172,40!', .44); r('Y', c.body()); r('Y', E(0, 0, 172, 75.7)); at('dial', 0, 0, 1, 0, () => { r('S', E(0, 0, 138, 58)); r('R', P('-104,-24 26,-17 -26,17')); r('U', P('104,24 26,-17 -26,17')) }); dot(0, 0, 7) }), 4)
}),
scene('sewingnotions', 'Notions Tin', () => {
  // a woven band all round, stitched with crosses; the tin overlaps it
  bg('M'); each(4, k => at('band', 750, 750, 1, k * 90, () => { r('U', Q(-750, -750, 100, 100)); each(6, i => { const x = -650 + i * 1300 / 6; r(i % 2 ? 'P' : 'Y', Q(x, -750, 1300 / 6, 100)); each(3, j => { const u = x + (j + .5) * 1300 / 18; ink(L([[u - 17, -717], [u + 17, -683]]), 4); ink(L([[u + 17, -717], [u - 17, -683]]), 4) }) }); ink(P('-700,-732 -668,-700 -700,-668 -732,-700'), 4) }))
  bold(() => { r('E', E(750, 750, 680)); r('Y', E(750, 750, 626)) }, 6); r('S', E(750, 750, 588)); each(36, i => ink(L([pol(750, 750, 640, i * 10), pol(750, 750, 666, i * 10 + 4)]), 5))
  // a striped cloth, laid square, one corner turned back to show its other side; a hem all round
  const cl = (u, v) => { const x = u / 100, y = v / 100; return [mix(mix(566, 1066, x), mix(530, 1124, x), y) + 7 * Math.sin(y * 7), mix(mix(650, 610, x), mix(1190, 1146, x), y) + 8 * Math.sin(x * 6)] }, side = (a, b) => steps(0, 1, .1).map(t => cl(mix(a[0], b[0], t), mix(a[1], b[1], t)))
  const cloth1 = area([...side([0, 0], [100, 0]), ...side([100, 0], [100, 74]), ...side([100, 74], [75, 100]), ...side([75, 100], [0, 100]), ...side([0, 100], [0, 0])], 30)
  bold(() => r('P', cloth1), 4); for (const [x, y] of [[626, 722], [640, 828], [630, 936], [1012, 950]]) r('S', E(x, y, 23))
  for (const [a, b] of [[[4, 4], [96, 4]], [[4, 4], [4, 96]], [[96, 4], [96, 76]], [[4, 96], [77, 96]]]) { const l = steps(0, 1, .02).map(t => cl(mix(a[0], b[0], t), mix(a[1], b[1], t))); for (let i = 0; i + 1 < l.length; i += 2) ink(L([l[i], l[i + 1]]), 4) }
  bold(() => r('U', B([...[cl(100, 74), cl(75, 100), cl(75.5, 75)].map(q => Object.assign(q, { corner: true }))])), 3); ink(O([cl(95, 75.5), cl(78, 78), cl(77, 95)].map((q, i) => i === 1 ? Object.assign(q, { corner: true }) : q)), 4)
  const spool = (x, y, a, k, c) => bold(() => at('spool', x, y, k, a, () => { const l = lathe('110,-150! 110,-118! 76,-104! 84,0 76,104! 110,118! 110,150!', .16); r('B', l.body()); r(c, l.band(-100, 104)); r('Y', l.band(-36, 40)); r('B', E(0, -150, 110, 20)); ink(E(0, -150, 24, 7), 4); for (const y of [-68, 2, 72]) ink(l.ring(y, -54, 54), 4) }), 4)
  // a card wound with thread; the red spool lies on its corner, its loose end curls over the floor of the tin
  bold(() => at('card', 622, 352, 1, 10, () => { r('P', B('-82,-118! 82,-118! 82,-84! 64,-76 64,76 82,84! 82,118! -82,118! -82,84! -64,76 -64,-76 -82,-84!')); r('M', B('-68,-68! 68,-68! 74,0 68,68! -68,68! -74,0')); each(5, i => ink(L([[-48, -43 + i * 22], [48, -48 + i * 22]]), 4)); ink(E(0, -94, 9), 4) }), 4)
  ink(O('440,500 460,572 510,604 556,592 572,560 552,534 524,546 522,580 552,606 602,606'), 6); spool(406, 444, 48, .9, 'R')
  // the pincushion, a stuffed tomato, with its pins; it lies on the edge of the cloth
  bold(() => at('cushion', 452, 812, 1.02, -8, () => { r('R', E(0, 0, 176, 158)); within(E(0, 0, 176, 158), () => { r('O', B('0,-70! -110,-66 -138,20 -96,150! -20,170! -44,40')); r('O', B('6,-70! 90,10 84,150! 200,150! 180,-20! 110,-60')) }); ink(E(0, 0, 176, 158), 6); r('M', B('0,-66! -40,-20 -80,-24! -54,-50 -50,-74! -84,-90 -96,-120! -50,-112 -24,-100! -16,-130 4,-150! 18,-122 22,-100! 60,-116 98,-112! 76,-84 48,-72! 60,-44 74,-10! 30,-24')) }), 4)
  for (const [x, y, u, v, c] of [[350, 772, 254, 700, 'Y'], [330, 860, 224, 902, 'Y'], [384, 922, 300, 984, 'Y']]) { ink(L([[x, y], [u, v]]), 6); bold(() => at('pin', 0, 0, 1, 0, () => r(c, E(u, v, 21))), 1) }
  const button = (x, y, q, c, c2, n, a = 0) => bold(() => at('button', x, y, 1, a, () => { r(c, E(0, 0, q)); if (c2) r(c2, E(0, 0, q * .62)); else ink(E(0, 0, q * .78), 4); each(n, i => dot(...pol(0, 0, q * .24, i * 360 / n + 45), q * .1)) }), 3)
  button(590, 1234, 50, 'M', null, 2, 70); button(1085, 1140, 52, 'R', null, 4, 0); button(1178, 1050, 54, 'U', null, 2, 0); button(410, 1078, 62, 'U', null, 4, 10); button(500, 1160, 84, 'O', 'Y', 4); button(950, 1220, 62, 'M', null, 2, 20)
  bold(() => at('thimble', 960, 780, .96, 10, () => { r('E', B('-86,70! -70,-40 -52,-84 0,-100 52,-84 70,-40 86,70! 50,92 0,100 -50,92')); r('Y', B('-86,56! -40,82 40,82 86,56! 96,72 92,96! 40,122 -40,122 -92,96! -96,72')); each(4, j => each(4 + (j > 1), i => ink(E((i - (3 + (j > 1)) / 2) * (24 + j * 2.6), -62 + j * 34, 6, 7), 4))) }), 4)
  // the measuring tape: from the roll down along the rim, folded over once, its end with a metal tip on the cloth
  const marks = (t, w, n, from, to) => within(T(t, w, 0, 1, false), () => each(n, i => { const { p, t: v } = along(t, mix(from, to, i / (n - 1))), l = i % 4 ? 26 : 48; ink(L([[p[0] - v[1] * 60, p[1] + v[0] * 60], [p[0] - v[1] * (44 - l), p[1] + v[0] * (44 - l)]]), 4) }))
  const tapeA = '1146,440 1176,550 1222,670 1240,780 1240,864', ww = [44, 44, 44, 44, 44]
  bold(() => r('O', T(tapeA, ww, 0, 1, false)), 4); marks(tapeA, ww, 14, .3, .94)
  bold(() => { r('O', B('1284,858! 1196,946! 1150,946 1092,956! 1080,870! 1150,858')); r('E', P('1106,866 1064,872 1076,962 1118,954')) }, 4); each(4, i => ink(L([[1144 + i * 26, 860], [1144 + i * 26, 860 + (i % 2 ? 26 : 46)]]), 4))
  bold(() => { r('O', E(1030, 466, 168)); r('Y', E(1030, 466, 48)) }, 4); each(3, i => ink(ARC(1030, 466, 78 + i * 31, -78 + i * 14, 118 - i * 8), 5))
  // the blue spool stands in front of the roll of tape
  spool(868, 372, 8, .92, 'U')
  // scissors: two equal halves turned on one screw, so the rings stand as far apart as the points
  bold(() => at('scissors', 768, 880, 1, -4, () => { const half = s => at('half', 0, 0, [s, 1], 17 * s, () => { r('E', B('-25,30! -23,-60 -15,-200 4,-330! 30,-210 37,-80 25,30!')); ink(L('10,-40 10,-262'), 4); r('O', [...B('26,6! 20,60 2,110 26,150 56,214 50,300 0,352 -74,346 -120,286 -118,206 -84,146 -44,84 -26,6! 0,14'), ...E(-33, 246, -54, 72, -8)]) }); half(1); half(-1); r('Y', E(0, 0, 33)) }), 4)
}),
scene('oldkeys', 'Ring of Keys', () => {
  bg('M', 4); pen(4, () => { each(5, i => i % 2 && r('K', Q(i * 300, -10, 300, 1520)))
    // knots with the grain flowing round them
    for (const [x, y, q] of [[150, 1290, 1], [1054, 1352, .8]]) at('knot', x, y, q, 0, () => { r('S', E(0, 0, 40, 62)); ink(E(0, 2, 14, 28), 4); for (const s of [-1, 1]) { ink(O(`${s * 26},-190 ${s * 44},-120 ${s * 66},-50 ${s * 68},30 ${s * 48},100 ${s * 28},${q > .9 ? 170 : 130}`), 4); ink(O(`${s * 78},-160 ${s * 90},-90 ${s * 100},0 ${s * 92},90`), 4) } })
    for (const t of ['640,1110 628,1200 640,1300 630,1420', '860,1160 870,1240 858,1340', '420,1270 408,1350 420,1450', '1160,520 1152,440 1164,360', '420,250 408,330 424,430']) ink(O(t), 4) })
  // a numbered tag on a nail, in the calm corner under the lock
  dot(1392, 920, 11)
  bold(() => at('tag', 1362, 1020, 1, 5, () => { r('S', P('-50,0 50,0 104,62 104,360 -104,360 -104,62')); ink(E(0, 50, 17), 5); ink(L('-78,130 -78,334 78,334 78,130'), 4); digit(-36, 232, 58, 1, 14); digit(28, 232, 58, 7, 14) }), 4); ink(O('1392,920 1366,990 1358,1064'), 6); ink(O('1392,920 1394,1000 1358,1070'), 6)
  // a carved rail with three hooks
  bold(() => r('B', B('-20,60! 60,60 110,36! 1390,36! 1440,60 1520,60! 1520,176! 1440,176 1390,200! 110,200! 60,176 -20,176!')), 4); for (const x of [306, 834]) for (const y of [62, 174]) ink(L([[x, y], [x + 360, y]]), 4); each(4, i => r('Y', B([[0, -40], [40, 0], [0, 40], [-40, 0]].map(([u, v]) => Object.assign([[340, 560, 940, 1160][i] + u, 118 + v], { corner: true })))))
  const hook = x => bold(() => { r('O', E(x, 112, 46)); r('O', RR(x - 22, 96, 44, 150, 22)) }, 3), tip = (x, y) => bold(() => r('O', RR(x - 22, y, 44, 66, 21)), 3)
  // A key: bow, collars, stem, bit; its hole is E(0, 0, 58).
  const Key = (l, c, c2, bow, bit) => bold(() => { r(c, P(`-21,130 21,130 21,${l} -21,${l}`)); r(c, bit(l)); bow(c, c2); r(c2, RR(-48, 150, 96, 46, 16)); r(c, RR(-38, 196, 76, 38, 14)); r(c2, RR(-40, l - 226, 80, 42, 14)) }, 4)
  const bitA = l => P([[21, l - 158], [128, l - 158], [128, l - 112], [84, l - 112], [84, l - 74], [128, l - 74], [128, l - 14], [21, l - 14]]), bitB = l => P([[-21, l - 164], [-128, l - 164], [-128, l - 14], [-88, l - 14], [-88, l - 58], [-60, l - 58], [-60, l - 14], [-21, l - 14]]), bitC = l => P([[21, l - 158], [128, l - 158], [128, l - 128], [94, l - 128], [94, l - 102], [128, l - 102], [128, l - 70], [94, l - 70], [94, l - 44], [128, l - 44], [128, l - 14], [21, l - 14]])
  const hole = E(0, 0, -58, 58)
  const heart = (c, c2) => { r(c, [...Mirror([['M', 0, -84], ['C', 20, -112, 76, -112, 104, -70], ['C', 134, -20, 104, 60, 60, 96], ['C', 36, 116, 14, 132, 0, 156]]), ...hole]); r(c2, B('0,70! 21,93 0,116! -21,93')) }
  const clover = (c, c2) => { for (const s of [-1, 1]) { r('U', E(s * 120, 0, 56)) } at('lobe', 0, 0, 1, 0, () => r('U', E(0, -120, 56))); r(c, [...E(0, 0, 100), ...hole]); r(c, B('-40,90! 40,90! 26,150! -26,150!')) }
  const scroll = (c, c2) => { r(c, [['M', ...pol(0, 0, 104, 0)], ...Array.from({ length: 6 }, (_, i) => ['C', ...pol(0, 0, 158, i * 60 + 12), ...pol(0, 0, 158, i * 60 + 48), ...pol(0, 0, 104, i * 60 + 60)]), ['Z'], ...hole]); r(c2, B('0,70! 21,93 0,116! -21,93')) }
  // left a single key on its hook, right a padlock
  hook(222); at('single', 222, 346, 1, 3, () => Key(660, 'Y', 'R', clover, bitA)); bold(() => r('O', RR(200, 104, 44, 218, 22)), 3)
  hook(1278); bold(() => at('lock', 1278, 386, 1, -3, () => { r('E', [['M', -92, 60], ['L', -92, -50], ['C', -92, -190, 92, -190, 92, -50], ['L', 92, 60], ['L', 48, 60], ['L', 48, -46], ['C', 48, -124, -48, -124, -48, -46], ['L', -48, 60], ['Z']]); r('Y', RR(-134, 40, 268, 240, 40)); ink(RR(-108, 66, 216, 188, 26), 4); r('E', B('0,100 30,116 32,146 16,164! 30,226! -30,226! -16,164! -32,146 -30,116')) }), 5); tip(1278, 224)
  // The great ring. It comes up through the hole of each bow and runs on over the bow's left side; on the other side it lies behind.
  const X = 750, Y = 500, q = 268, h = 17; // The pieces of the ring from key to key, each drawn over the key on its right and under the one on its left.
  const arc = (a, b) => { r('E', SEC(X, Y, q - h, q + h, a, b), 0); for (const k of [-h - 2, h + 2]) ink(ARC(X, Y, q + k, a, b), 10) }
  hook(X); arc(-90, 11)
  const hung = (p, a, k, l, c, c2, bow, bit, to) => { const x = X + q * sin(p), y = Y + q * cos(p), e = 90 - p, w = 57 * k, d = (u, v) => [x - u * sin(e) - v * cos(e), y + u * cos(e) - v * sin(e)]; at('key', x, y, k, a, () => Key(l, c, c2, bow, bit))
    within(area([...steps(-90, 90).map(t => d(-w * cos(t), w * sin(t))), d(4, 700), d(700, 700), d(700, -700), d(4, -700)], 40), () => arc(e - 20, to)) }
  hung(64, -8, .86, 700, 'O', 'Y', scroll, bitC, 75); hung(0, 0, .92, 740, 'Y', 'R', heart, bitA, 139); hung(-64, 8, .86, 700, 'B', 'Y', heart, bitB, 270); tip(X, 200)
}),
scene('fancyshoes', 'A Shelf of Shoes', () => {
  // an open cupboard with four compartments
  r('B', Q(-10, -10, 1520, 1520)); const cell = (x, y, w, h, c) => { r(c, Q(x, y, w, h)); each(3, i => ink(L([[x + w * (i + 1) / 4, y], [x + w * (i + 1) / 4, y + h - 70]]), 4)); r('O', Q(x, y + h - 70, w, 70)) }
  cell(44, 44, 680, 740, 'M'); cell(776, 44, 680, 740, 'S'); at('low', 0, 0, 1, 0, () => { r('K', Q(44, 850, 1412, 560)); for (const x of [220, 397, 573, 750, 927, 1103, 1280]) ink(L([[x, 850], [x, 1330]]), 4); r('O', Q(44, 1330, 1412, 80)) }); ink(L('-10,1452 1510,1452'), 5)
  const two = (x, y, k, dx, dy, draw) => { bold(() => at('back', x + dx, y + dy, k, 0, () => draw(true)), 4); bold(() => at('front', x, y, k, 0, () => draw(false)), 5) }
  // rubber boots with a wavy band and big dots
  two(352, 748, 1.32, 150, -24, back => {
    const leg = [['M', -44, -420], ['L', -48, -190], ['C', -50, -140, -80, -122, -120, -112], ['C', -166, -100, -190, -72, -188, -30], ['L', 116, -30], ['C', 124, -80, 104, -130, 104, -190], ['L', 108, -420], ['Z']]
    r('Y', leg); within(leg, () => { r('U', Q(-200, -430, 400, 74)); r('U', B('-200,-250! -110,-268 -70,-250 -30,-268 10,-250 50,-268 90,-250 140,-262! 140,-206! 90,-194 50,-212 10,-194 -30,-212 -70,-194 -110,-212 -200,-200!')); r('U', B('-200,-20! -200,-120! -140,-110 -108,-80 -106,-20!')) }); ink(leg, 6); for (const [x, y] of back ? [[56, -306], [52, -150], [70, -76]] : [[-8, -306], [62, -306], [-8, -148], [62, -148], [-60, -76], [14, -76], [82, -76]]) r('O', E(x, y, 22)); r('K', E(32, -420, 76, 17))
    r('B', [['M', -198, -32], ['L', 124, -32], ['L', 126, 0], ['L', 48, 0], ['L', 40, -12], ['L', -6, -12], ['L', -20, 0], ['L', -184, 0], ['C', -198, -4, -202, -20, -198, -32], ['Z']]) })
  // lace-up boots
  two(1042, 750, 1.2, 238, -24, () => {
    r('U', B('-56,-350! 24,-370 104,-352! 24,-332')); r('B', B('-168,-24! -176,-66 -140,-104 -76,-126 -46,-160 -44,-250 -56,-350! 20,-332 104,-352! 100,-240 110,-130 124,-70 120,-24!')); r('Y', B('-180,-28! 124,-28! 130,0! 62,0! 54,-10 22,-10 14,0! -168,0! -188,-10!'))
    r('O', B('-168,-28! -176,-66 -140,-104 -112,-112! -84,-90 -78,-60 -80,-28!')); r('O', B('62,-30! 56,-80 74,-116 108,-130! 122,-76 122,-30!')); ink(O('-40,-150 0,-140 20,-110 18,-32'), 5); r('Y', B('74,-348! 104,-352! 112,-392 92,-404 76,-388!')); ink(O('34,-330 28,-240 30,-150'), 4); each(5, i => { const y = -172 - i * 32; ink(L([[-27, y], [18, y - 32]]), 5); ink(L([[18, y], [-27, y - 32]]), 5) }); each(6, i => { for (const x of [-27, 18]) dot(x, -172 - i * 32, 6) }) })
  // court shoes with a curved heel, a rosette at the throat and an open mouth; the far one stands a step ahead
  two(664, 1390, 1.72, -160, -40, back => {
    r('B', B('60,-100! 104,-72 116,-34 110,0! 180,0! 170,-30 166,-64 180,-114!'))
    r('S', B('-60,-150! -20,-180 50,-200 120,-220 172,-234 200,-218! 170,-160 70,-130 -20,-126'))
    // inside: the far wall above, the insole below
    at('insole', 0, 0, 1, 0, () => r('P', B('-60,-140! -10,-158 60,-172 130,-192 198,-216! 170,-160 70,-130 -20,-126')))
    r('R', B('-244,-16! -240,-44 -200,-70 -132,-94 -76,-128 -44,-156! -16,-134 36,-132 92,-146 146,-174 200,-218! 208,-184 198,-142 180,-104! 110,-104 60,-92 0,-54 -50,-22 -110,-14'))
    r('Y', B('-244,-18! -170,-20 -100,-20 -44,-34 6,-68 62,-104 110,-116 182,-116! 180,-98! 116,-94 68,-80 10,-40 -46,-6 -110,0 -200,0 -244,-6!'))
    r('O', B('-243,-22! -240,-44 -206,-67 -170,-81! -152,-58 -156,-20!')); r('O', B('112,-117! 116,-146 130,-180! 164,-196 200,-218! 208,-184 198,-142 182,-117!'))
    each(6, i => r(i % 2 ? 'Y' : 'S', PET(-66, -132, i * 60 - 90, 8, 58, 50, .6))); r('O', E(-66, -132, 17))
  })
  // ballet slippers hang by their ribbons from a peg, seen from above, one over the other
  const slipper = (x, y, a, k) => bold(() => at('slipper', x, y, k, a, () => {
    const sole = B('-50,22 -30,-12 0,-22 30,-12 50,22 57,90 68,190 66,262 42,322 0,340 -42,322 -66,262 -68,190 -57,90')
    r('P', sole); within(sole, () => r('R', B('-90,262! -40,238 0,232 40,238 90,262! 90,360! -90,360!'))); ink(sole, 6)
    r('S', B('0,8 30,22 38,90 40,150 26,186 0,198 -26,186 -40,150 -38,90 -30,22')); ink(O('-20,48 -24,110 -16,158'), 4)
    r('Y', B('0,206! -40,182 -46,224! 0,212 46,224! 40,182')); dot(0, 206, 7)
  }), 4)
  const ribbon = (t, w = 15) => bold(() => at('ribbon', 0, 0, 1, 0, () => r('R', T(t, [w, w, w], 0, 1, false))), 2)
  at('hang', -16, 0, 1, 0, () => { ribbon('1250,912 1180,956 1160,1056'); ribbon('1256,912 1262,980 1224,1040'); slipper(1192, 1036, 12, 1)
  ribbon('1262,912 1268,980 1292,1062'); ribbon('1268,912 1340,960 1358,1058'); slipper(1324, 1048, -11, 1)
  bold(() => at('peg', 1258, 902, 1, 0, () => { r('Y', E(0, 0, 36)) }), 4); dot(1258, 902, 7) })
}),
scene('hatstand', 'Hats Galore', () => {
  bg('M', 4); pen(4, () => { each(5, i => r('P', Q(40 + i * 330, -10, 100, 1200))) })
  r('B', Q(-10, 1090, 1520, 430)); ink(L('-10,1440 1510,1440'), 4); r('B', Q(-10, 520, 1520, 50)); r('O', Q(-10, 570, 1520, 34)); for (const [x, s] of [[70, 1], [1430, -1]]) r('B', B([[0, 604], [150, 604], [136, 650], [70, 668], [44, 760], [0, 760]].map(([u, v], i) => Object.assign([x + s * u, v], i === 2 || i === 3 ? {} : { corner: true }))))
  const post = (x, y, h, q = 74) => bold(() => at('post', x, y, 1, 0, () => { r('O', Mirror([['M', 0, -h], ['L', 30, -h], ['L', 24, -h * .62], ['C', 24, -h * .5, 20, -h * .42, 24, -70], ['C', 30, -40, 60, -30, q + 30, -8], ['L', q + 34, 14], ['C', q, 30, 40, 34, 0, 34]])); ink(O(`${-q - 26},-6 0,8 ${q + 26},-6`), 4); r('O', E(0, -h * .56, 42, 24)) }), 4)
  const hat = (x, y, k, a, draw) => bold(() => at('hat', x, y, k, a, draw), 5)
  hat(386, 484, 1.16, 0, () => { const c = lathe('134,-300! 122,-200 116,-80 122,0!', .2); r('U', B('-226,-20 -158,38 0,54 158,38 226,-20 158,-43 0,-54 -158,-43')); r('U', c.body()); r('R', c.mouth()); r('R', c.band(-92, 4)); ink(c.ring(-106, -66, 34), 4); ink(c.ring(-284, -66, 66), 4); r('Y', c.wrap(P([[-27, -88], [27, -88], [27, -6], [-27, -6]]))); r('R', c.wrap(P([[-12, -66], [12, -66], [12, -28], [-12, -28]]))); at('plume', 96, -60, 1, 14, () => { r('Y', B('0,40! 40,-60 60,-170 30,-270! 0,-220 -30,-130 -20,-20!')); ink(O('5,-4 14,-90 25,-204'), 5); each(4, i => { ink(L([[8 + i * 3, -30 - i * 42], [30 + i * 3, -58 - i * 42]]), 4); ink(L([[8 + i * 3, -30 - i * 42], [-14 + i * 4, -54 - i * 40]]), 4) }) }) })
  hat(1084, 468, 1.3, 0, () => { r('O', B('-262,-84 -276,-66 -246,4 -170,44 -80,40 0,34 80,40 170,44 246,4 276,-66 262,-84 236,-62 180,-30 90,-18 0,-14 -90,-18 -180,-30 -236,-62')); r('O', B('-128,-8! -124,-120 -96,-206 -56,-226! -20,-200 0,-186 20,-200 56,-226! 96,-206 124,-120 128,-8! 60,18 0,24 -60,18')); r('B', B('-127,-90! -60,-67 0,-61 60,-67 127,-90! 128,-8! 60,18 0,24 -60,18 -128,-8!')); r('Y', STAR(0, -16, 30, 5, .52)); ink(O('-34,-196 -20,-140 0,-120 20,-140 34,-196'), 4); ink(O('-236,-34 -170,16 -90,18'), 4); ink(O('236,-34 170,16 90,18'), 4) })
  post(270, 1392, 290); post(765, 1430, 400); post(1300, 1392, 236)
  // a striped hat box with its lid and a rolled tape measure on the table
  bold(() => at('box', 516, 1206, 1, 0, () => { const b = lathe('112,0! 112,196!', .2), l = lathe('122,0! 122,56!', .2); r('S', b.body()); for (const [u, v, c] of [[-90, -42, 'P'], [-13, 13, 'R'], [42, 90, 'P']]) r(c, b.band(40, 196, u, v)); r('M', l.body()); r('M', l.mouth());  r('R', B('0,-22! -30,-52 -64,-44 -60,-14 -24,-8!')); r('R', B('0,-22! 30,-52 64,-44 60,-14 24,-8!')); r('R', E(0, -16, 20, 17)) }), 4)
  bold(() => at('tape', 1016, 1350, 1, 0, () => { r('Y', Wall(0, 0, 100, 42, 50)); r('S', E(0, 0, 100, 42)); ink(O('66,18 20,30 -40,24 -68,2 -36,-20 14,-26 50,-10 44,10 4,16 -26,4 -8,-8 14,-4'), 5) }), 4); each(10, i => { const a = -66 + i * 14.6, x = 1016 + 100 * sin(a), y = 1350 + 42 * cos(a); ink(L([[x, y + 4], [x, y + (i % 2 ? 18 : 28)]]), 4) })
  // a straw hat, tilted, its wide brim drooping in waves
  hat(274, 1066, .92, -13, () => {
    r('Y', B('-268,-6 -232,-52 -120,-64 0,-66 130,-62 240,-44 274,8 262,70 214,104 150,92 92,112 30,128 -40,108 -100,118 -170,112 -238,72')); ink(O('-226,2 -150,58 -40,78 60,84 160,58 228,10'), 4); ink(O('-244,34 -164,86 -50,96'), 4); ink(O('90,92 176,80 244,40'), 4)
    r('Y', Mirror([['M', 0, -180], ['C', 60, -182, 108, -160, 124, -96], ['C', 134, -60, 136, -20, 136, 6], ['C', 90, 40, 40, 46, 0, 46]])); r('P', [['M', -130, -74], ['C', -80, -40, 80, -40, 130, -74], ['L', 136, 6], ['C', 90, 46, -90, 46, -136, 6], ['Z']]); each(5, i => ink(L([[-72 + i * 36, -150 + Math.abs(i - 2) * 6], [-66 + i * 33, -110 + (2 - Math.abs(i - 2)) * 8]]), 4))
    Leaf(64, 0, 20, 110, 66, 'G', 6, 0); Leaf(-46, 4, 164, 100, 60, 'G', 6, 0); daisy(6, -2, 72, 5, 'R', 'Y', 'S', .84) })
  // a knitted hat
  hat(765, 1010, 1.14, 0, () => { const dome = B('-146,0! -152,-90 -100,-172 0,-196 100,-172 152,-90 146,0! 0,40'); r('Y', E(0, -238, 58, 54)); each(9, i => ink(L([pol(0, -238, 30, i * 40), pol(0, -238, 50, i * 40 + 8)]), 4)); r('R', dome); within(dome, () => { r('S', B('-170,-138! 0,-106 170,-138! 170,-44! 0,-12 -170,-44!')); for (const y of [-172]) each(11, i => { const u = -150 + i * 30, v = y + 26 * (1 - (u / 150) ** 2); ink(L([[u - 10, v - 9], [u, v + 5], [u + 10, v - 9]]), 4) }); at('lozenge', 0, 0, 1, 0, () => each(5, i => { const u = -116 + i * 58, v = -91 + 32 * (1 - (u / 170) ** 2); r('O', P([[u, v - 34], [u + 27, v], [u, v + 34], [u - 27, v]])) })) }); ink(dome, 6); r('U', B('-160,-14! 0,26 160,-14! 170,20 160,54! 0,96 -160,54! -170,20')); each(11, i => { const u = -135 + i * 27; ink(L([[u, 6 + 26 * cos(u * .55)], [u, 38 + 26 * cos(u * .55)]]), 4) }) })
  // a baseball cap, three-quarter view, the peak to the left
  hat(1270, 1112, 1.06, -4, () => {
    r('G', B('-136,-20! -146,-84 -96,-156 4,-178 98,-156 150,-86 158,-24 144,16 104,38 40,46 -30,40 -100,16')); r('G', E(4, -178, 26, 14)); ink(O('2,-164 24,-110 36,-34 24,44'), 4); ink(O('22,-168 92,-120 124,-40 120,28'), 4);
    r('R', B('-137,-28! -190,-34 -244,-14 -272,26 -262,68 -206,100 -116,112 -24,94 44,45! -24,42 -86,24 -126,0')); ink(O('-158,-8 -206,-6 -236,24 -226,54 -176,76 -106,84 -36,72'), 4); ink(O('-146,14 -186,22 -194,40 -156,54 -96,58 -56,54'), 4)
    bold(() => r('Y', E(-54, -58, 46, 54, -6)), 1); at('star', -54, -56, [.9, 1], -6, () => r('R', STAR(0, 0, 37, 5, .5))) })
}),
scene('lanterns', 'Lantern Collection', () => {
  bg('U', 4); pen(4, () => { r('S', E(1290, 960, 110)); ink(E(1254, 924, 22, 18), 4); ink(E(1322, 990, 28, 23), 4); ink(E(1326, 900, 13), 4); each(4, i => star([92, 640, 1430, 350][i], [930, 260, 720, 960][i], [34, 32, 30, 28][i], 'S')); land('G', '-10,1180 200,1060 460,1130 760,1040 1060,1120 1290,1040 1510,1120') })
  ink(L('246,126 246,320'), 9); ink(L('1220,86 1220,252'), 9)
  bold(() => { r('B', T('1530,20 1240,96 860,120 420,150 40,60', [52, 40, 32, 24, 12], 0, 1, false)) }, 4); ink(O('1490,44 1300,96 1130,108'), 4); ink(O('950,104 890,110 820,118'), 4); ink(O('640,146 480,150 300,126'), 4)
  bold(() => { for (const [x, y, a, l, w, c, bow, n] of [[156, 114, 62, 112, 62, 'M', -6, 2], [138, 108, 124, 150, 84, 'G', 12, 3], [322, 116, -52, 112, 72, 'M', 6, 2], [424, 172, 140, 134, 76, 'M', -10, 2], [436, 170, 62, 178, 96, 'G', 14, 3], [620, 122, -34, 124, 74, 'G', -10, 2], [752, 124, 128, 120, 62, 'M', 10, 2], [762, 124, 78, 160, 84, 'G', -12, 3], [986, 114, 142, 128, 76, 'M', 6, 2], [1002, 112, 60, 172, 90, 'G', 16, 3], [1404, 66, 52, 136, 74, 'M', -6, 2], [1364, 78, 110, 186, 100, 'G', -14, 3]]) Leaf(x, y, a, l, w, c, bow, n) }, 2)
  // a round paper lantern
  bold(() => at('paper', 246, 508, .8, 0, () => { const l = lathe('70,-236! 156,-190 226,-90 240,0 226,90 156,190 70,236!', .1); r('R', l.body()); r('Y', Wall(0, -262, 78, 12, 34)); r('Y', E(0, -262, 78, 12)); r('O', l.band(-66, 76)); at('stripe', 0, 0, 1, 0, () => { for (const [a, b] of [[-200, -156], [-110, -66], [76, 120], [164, 236]]) r('Y', l.band(a, b)) }); at('redstripe', 0, 0, 1, 0, () => { for (const [a, b] of [[-156, -110], [120, 164]]) r('R', l.band(a, b)) }); each(3, i => { const p = l.at(-46 + i * 46, 5); r('S', B(Array.from({ length: 15 }, (_, k) => k % 3 ? pol(p[0], p[1], 56, (k - k % 3) * 24 - 126 + (k % 3 === 1 ? 20 : 52)) : Object.assign(pol(p[0], p[1], 30, k * 24 - 126), { corner: true })))); dot(p[0], p[1], 7) }); r('Y', lathe('76,232! 76,268!', .14).body()); ink(L('0,280 0,316'), 8); r('Y', E(0, 330, 24, 22)); r('O', B('-27,350! 27,350! 48,474! 24,460 0,478 -24,460 -48,474!')); ink(L('0,366 0,440'), 4) }), 5)
  // a six-sided lantern of tin and colored glass: a front and two sides, roof and foot built on the same edges
  bold(() => at('tin', 1220, 590, .92, 0, () => {
    ink(E(0, -308, 38, 38), 12); ink(O('0,-372 -15,-350 -13,-328 0,-320 13,-328 15,-350 0,-372'), 8); dot(0, -368, 11, 9); r('E', lathe('20,-276! 40,-252 46,-226!', .2).body())
    for (const s of [-1, 1]) { const g = p => P(pts2(p).map(([x, y]) => [x * s, y])); r('M', g('40,-226 92,-112 164,-134 56,-232')); r(s < 0 ? 'R' : 'G', g('80,-90 140,-110 140,122 80,146')); ink(g('110,-60 132,14 110,96 88,14'), 5); r('M', g('90,146 154,122 90,190 56,204')) }
    r('M', P('-46,-228 46,-228 104,-110 -104,-110')); r('E', P('-84,-110 84,-110 84,-72 -84,-72')); r('E', P('-84,-110 84,-110 84,146 -84,146')); r('Y', B('-58,126! -58,-10 -48,-42 0,-66! 48,-42 58,-10 58,126!')); r('O', B('0,-44! 26,2 26,38 0,60 -26,38 -22,8')); ink(L('0,60 0,78'), 6); r('S', RR(-28, 76, 56, 50, 4)); r('E', P('-100,146 100,146 62,206 -62,206')); r('Y', E(0, 222, 24, 20)); each(3, i => ink(E(-36 + i * 36, -150, 8, 13), 2, true))
  }), 5)
  r('B', Q(-10, 1350, 1520, 180)); ink(L('-10,1456 1510,1456'), 5); ink(O('100,1400 220,1390 340,1406'), 4); ink(O('1080,1400 1180,1410 1260,1396'), 4)
  // the storm lantern is the hero: tank, burner, globe with its wire guard, side tubes, chimney and handle
  at('oil', 756, 1396, 1.62, 0, () => {
    bold(() => {
      for (const s of [-1, 1]) r('O', T([[s * 122, -70], [s * 164, -170], [s * 168, -300], [s * 132, -404], [s * 60, -436]], [13, 13, 13, 13, 13], 0, 1, false))
      r('E', Wall(0, -152, 94, 18, 34)); r('E', E(0, -152, 94, 18)); const g = Mirror([['M', 0, -400], ['L', 62, -400], ['C', 104, -350, 116, -290, 108, -246], ['C', 102, -210, 78, -180, 70, -150], ['L', 0, -150]]); r('S', g)
      // the guard: two hoops round the globe and two wires; they pass behind the flame
      for (const s of [-1, 1]) { ink(O(`${s * 98},-330 ${s * 50},-314 0,-310`), 5); ink(O(`${s * 106},-230 ${s * 50},-214 0,-210`), 5); ink(O(`${s * 40},-398 ${s * 66},-300 ${s * 48},-150`), 5) }
      r('O', B('0,-340! 34,-276 38,-226 0,-184 -38,-226 -30,-286')); r('Y', B('0,-268! 15,-234 11,-204 0,-196 -13,-208 -15,-238')); ink(L('0,-186 0,-170'), 6); r('Y', [['M', -26, -172], ['L', 26, -172], ['L', 34, -150], ['L', -34, -150], ['Z']]); each(5, i => ink(E(-64 + i * 32, -132, 6, 6), 2, true))
      r('R', Mirror([['M', 0, -112], ['L', 92, -112], ['C', 150, -98, 168, -76, 164, -46], ['L', 154, 0], ['C', 100, 22, 50, 26, 0, 26]])); r('Y', [['M', -165, -58], ['C', -90, -30, 90, -30, 165, -58], ['L', 160, -26], ['C', 90, 4, -90, 4, -160, -26], ['Z']]); r('Y', E(110, -92, 24, 13))
      r('R', Mirror([['M', 0, -520], ['L', 32, -520], ['L', 36, -484], ['C', 70, -470, 90, -440, 92, -404], ['L', 0, -396]])); r('Y', Wall(0, -548, 44, 9, 28)); r('Y', E(0, -548, 44, 9)); each(4, i => ink(E(-48 + i * 32, -438 + Math.abs(i - 1.5) * -4, 7, 11), 2, true)) }, 4)
    // the bail: a stout wire from ear to ear, riveted to the shoulders of the tubes, with a wooden grip
    bold(() => at('bail', 0, 0, 1, 0, () => r('S', T('-146,-382 -157,-446 -158,-516 -136,-578 -82,-614 0,-626 82,-614 136,-578 158,-516 157,-446 146,-382', Array(11).fill(10.5)))), 1); bold(() => { for (const s of [-1, 1]) r('Y', E(s * 146, -382, 25)) }, 3); for (const s of [-1, 1]) dot(s * 146, -382, 4); bold(() => r('B', RR(-50, -640, 100, 32, 13)), 3)

  })
}),
scene('perfume', 'Perfume Tray', () => {
  // The tall bottle: a six-sided prism seen a little from above, so that three walls show, its foot and shoulder bend
  // back at the sides as the tray does. On each wall a long cut facet; the stopper is a cut stone.
  const flacon = (w, back = false) => {
    const wall = (u, t) => { const x = u < 1 ? mix(-126, -62, u) : u < 2 ? mix(-62, 62, u - 1) : mix(62, 126, u - 2), y = u < 1 ? mix(-34, 6, u) : u < 2 ? 6 : mix(6, -34, u - 2), k = 1 - .1 * t; return [x * k, y - 372 * t] }
    r('U', P([wall(0, 1), [-52, -430], [52, -430], wall(3, 1), wall(2, 1), wall(1, 1)]), w)
    each(3, i => { r(i === 1 ? 'K' : 'U', P([wall(i, 0), wall(i + 1, 0), wall(i + 1, 1), wall(i, 1)]), w); const f = (a, t) => wall(i + a, t); r(i === 1 ? 'L' : 'K', P([f(.5, .1), f(.82, .24), f(.82, .76), f(.5, .9), f(.18, .76), f(.18, .24)]), w); if (i === 1 && !back) ink(L([f(.5, .1), f(.5, .9)]), 4); if (i === 1 && !back) for (const [t, q] of [[.24, .5], [.76, .5]]) ink(L([f(.18, t), f(.5, q), f(.82, t)]), 4) })
    r('Y', RR(-46, -452, 92, 52, 12), w); r('U', P('-34,-452 34,-452 86,-530 60,-620 0,-660 -60,-620 -86,-530'), w); r('L', P('0,-452 40,-540 0,-610 -40,-540'), w); ink(L('0,-610 0,-660'), w - 1); ink(L('-40,-540 -86,-530'), w - 1); ink(L('40,-540 86,-530'), w - 1)
  }
  bg('L', 4); pen(5, () => { r('Y', E(750, 470, 500, 560)); const glass = E(750, 470, 436, 494); r('M', glass)
    // in the mirror: a curtain drawn aside and the tall bottle once more, smaller and higher because it stands farther off
    within(glass, () => { r('R', B('250,-60! 520,-60! 520,200 450,460 330,640! 250,800!')); for (const t of ['440,-60 452,120 436,226']) ink(O(t), 4); r('R', B('1250,-60! 980,-60! 980,200 1050,460 1170,640! 1250,800!')); for (const t of ['1140,-60 1120,240 1170,520', '1060,-60 1050,220 1120,500']) ink(O(t), 4); r('S', B('520,-60! 980,-60! 980,70! 900,120 830,70! 750,130 670,70! 600,120 520,70!')); at('mirrored', 700, 1010, 1.02, 0, () => flacon(4, true))
      at('mirroredspray', 1000, 1046, .96, 0, () => { const b = lathe('54,-330! 54,-306! 130,-270 184,-170 170,-70 110,-6 90,14! 100,34!', .24); r('P', b.body()); r('Y', lathe('60,-376! 60,-318!', .2).body()); r('Y', RR(-34, -432, 68, 56, 12)) }) }); ink(L('872,330 962,170'), 4); ink(L('900,372 1000,196'), 4); ink(glass, 6)
    each(20, i => { if (i === 9) return; const [u, v] = pol(0, 0, 1, i * 18); dot(750 + u * 468, 470 + v * 527, 9) }) })
  r('K', Q(-10, 980, 1520, 540))
  // a silver tray: rim, floor and two handles
  bold(() => at('tray', 750, 1226, 1, 0, () => { for (const s of [-1, 1]) r('O', [...E(s * 618, 0, 100, 74), ...E(s * 628, 0, -62, 42)]); r('Y', Wall(0, 0, 630, 200, 28)); r('Y', E(0, 0, 630, 200)); r('S', E(0, 0, 560, 162)) }), 5)
  // a tall cut-glass bottle
  bold(() => at('tall', 446, 1176, 1.32, 0, () => flacon(6)), 5)
  // the round atomizer; one hose leads from its cap in a clear curve to the bulb on the tray
  bold(() => at('hose', 0, 0, 1, 0, () => r('O', T('880,742 1034,700 1190,770 1240,900 1230,1040 1216,1130', [17, 17, 17, 17, 17, 17], 0, 1, false))), 4)
  bold(() => at('spray', 808, 1190, 1.22, 0, () => { const b = lathe('54,-330! 54,-306! 130,-270 184,-170 170,-70 110,-6 90,14! 100,34!', .24)
    r('P', b.body()); r('R', b.band(-120, 14)); each(5, i => r(i % 2 ? 'S' : 'Y', b.wrap(B(`${-58 + i * 29},-262! ${-48.5 + i * 29},-198 ${-58 + i * 29},-142! ${-67.5 + i * 29},-198`)))); r('Y', lathe('60,-376! 60,-318!', .2).body()); r('Y', RR(-30, -430, 60, 50, 12)); r('Y', RR(-78, -418, 48, 30, 10)); r('Y', RR(30, -394, 50, 36, 8)) }), 5)
  bold(() => at('bulb', 1212, 1206, 1, 0, () => { r('R', B('0,-70 48,-50 74,0 58,52 0,72 -58,52 -74,0 -48,-50')); ink(O('-28,-44 -40,0 -28,46'), 4); ink(O('28,-44 40,0 28,46'), 4); r('Y', RR(-28, -96, 56, 40, 10)) }), 4)
  // a heart-shaped flask on a foot, and a rose
  bold(() => at('heart', 690, 1326, 1.1, 0, () => { r('Y', E(0, 2, 92, 26)); r('Y', P('-30,-56 30,-56 46,-4 -46,-4')); r('O', Mirror([['M', 0, -178], ['C', 30, -220, 84, -220, 114, -188], ['C', 146, -150, 124, -104, 90, -76], ['C', 60, -50, 24, -28, 0, -24]])); r('Y', Mirror([['M', 0, -140], ['C', 18, -164, 50, -164, 66, -144], ['C', 84, -118, 70, -96, 50, -80], ['C', 34, -66, 14, -58, 0, -54]])); r('Y', RR(-34, -236, 68, 74, 10)); r('R', E(0, -268, 42, 38)) }), 5)
  bold(() => { Leaf(240, 1336, 206, 200, 110, 'G', 10); Leaf(280, 1336, -8, 220, 110, 'G', -10); Leaf(250, 1276, -84, 190, 100, 'G', 8); Rose(230, 1316, 128, 0, 'R', 'P') }, 4)
}),
scene('chessboard', 'Endgame', () => {
  bg('M', 4); pen(4, () => { for (const x of [-80, 196, 470, 756, 1050, 1310]) r('S', Q(x, -10, 126, 900)) }); r('O', Q(-10, 540, 1520, 980))
  const c = 392, z0 = -588, f = camera({ x: 768, y: 990, pitch: 34, far: 3300, k: .87 }), foot = (i, j) => f((i - 1.5) * c, 0, z0 + (j + .5) * c), size = (i, j) => (f(c, 0, z0 + (j + .5) * c)[0] - 768) / c, k = .42, X = 2.32 * c, Z0 = z0 - .32 * c, Z1 = z0 + 3.4 * c
  // the board: a frame round the squares and a moulded edge in front
  const e0 = f(-X, 0, Z1), e1 = f(X, 0, Z1); bold(() => { r('G', P([f(-X, 0, Z0), f(X, 0, Z0), e1, e0])); r('B', Q(e0[0], e0[1], e1[0] - e0[0], 34)); r('Y', Q(e0[0] - 14, e0[1] + 34, e1[0] - e0[0] + 28, 32)); r('B', Q(e0[0] - 14, e0[1] + 66, e1[0] - e0[0] + 28, 130)) }, 4); for (const s of [-1, 1]) each(3, i => { if (s < 0 && !i) return; const u = s * 2.16 * c, v = z0 + (.35 + i * .8) * c; r('Y', P([f(u - 40, 0, v), f(u, 0, v - 76), f(u + 40, 0, v), f(u, 0, v + 76)])) }); each(6, i => { const u = (i - 2.5) * .7 * c, v = z0 + 3.2 * c; r('Y', P([f(u - 62, 0, v), f(u, 0, v - 46), f(u + 62, 0, v), f(u, 0, v + 46)])) })
  // the dark squares are marked with slanting lines; every piece stands in the middle of a square
  each(3, j => each(4, i => { const sq = (u, v) => f((i - 2 + u) * c, 0, z0 + (j + v) * c); r((i + j) % 2 ? 'S' : 'B', P([sq(0, 0), sq(1, 0), sq(1, 1), sq(0, 1)])); if ((i + j) % 2 === 0) each(5, n => { const q = (n + 2) / 4, g = t => .13 + .74 * t; ink(L([sq(g(Math.max(0, q - 1)), g(Math.min(1, q))), sq(g(Math.min(1, q)), g(Math.max(0, q - 1)))]), 4) }) }))
  // a clock on the wall
  bold(() => at('clock', 992, 178, .92, 0, () => { r('R', E(0, 0, 170)); r('S', E(0, 0, 134)); each(12, i => { if (i % 3) dot(...pol(0, 0, 112, i * 30), 5) }); digit(-14, -106, 15, 1, 6); digit(10, -106, 15, 2, 6); digit(107, 0, 16, 3, 6); digit(0, 106, 16, 6, 6); digit(-107, 0, 16, 9, 6); at('hands', 0, 0, 1, 0, () => { r('U', PET(0, 0, -58, -16, 92, 38, .6)); r('U', PET(0, 0, 212, -16, 74, 40, .6)) }); r('Y', E(0, 0, 20)) }), 4)
  const piece = (name, i, j, q, draw) => { const [x, y] = foot(i, j); bold(() => at(name, x, y, size(i, j) * q, 0, draw), 5) }
  const base = (a, b, top, w) => { const l = lathe(`${w},${top}! 34,${top * .6} 44,-128 74,-104! 84,-88 74,-72! 92,-54 100,-20! 100,8!`, k); r(a, l.body()); r(b, l.band(-104, -72)); return l }, ring = (c1, y, w, h = 26) => r(c1, lathe(`${w},${y}! ${w + 10},${y + h / 2} ${w},${y + h}!`, k).body())
  const king = (a, b) => { base(a, b, -330, 46); ring(b, -352, 66, 30); const h = lathe('86,-470! 70,-420 48,-352!', k); r(a, h.body()); r(b, h.mouth()); r(a, B('-44,-476! -30,-506 0,-516 30,-506 44,-476! 20,-464 -20,-464')); r(b, P('-15,-506 -15,-546 -46,-546 -46,-578 -15,-578 -15,-612 15,-612 15,-578 46,-578 46,-546 15,-546 15,-506')) }
  const queen = (a, b) => { base(a, b, -310, 44); ring(b, -332, 62, 30); r(a, B('-44,-330! -60,-390 -98,-470! -58,-436 -48,-500! -14,-442 0,-512! 14,-442 48,-500! 58,-436 98,-470! 60,-390 44,-330! 0,-314')); for (const [u, v] of [[-98, -478], [-48, -510], [0, -524], [48, -510], [98, -478]]) r(b, E(u, v, 19)) }
  const pawn = (a, b) => { base(a, b, -190, 34); ring(b, -212, 50, 26); r(a, E(0, -262, 60, 58)); ink(O('-36,-270 -28,-292 -8,-302'), 5) }
  const rook = (a, b) => { base(a, b, -220, 50); r(a, Mirror([['M', 0, -394], ['L', 22, -394], ['L', 22, -350], ['L', 54, -350], ['L', 54, -394], ['L', 92, -394], ['L', 84, -262], ['C', 62, -238, 30, -232, 0, -232]])); ink(O('-84,-312 0,-296 84,-312'), 5) }
  const knight = (a, b) => { const l = lathe('74,-104! 84,-88 74,-72! 92,-54 100,-20! 100,8!', k); r(a, l.body()); r(b, l.band(-104, -72)); ring(b, -134, 78, 30)
    r(a, B('70,-128! 98,-200 98,-290 62,-376 14,-424! 16,-470 -8,-486! -28,-452 -34,-418! -76,-384 -110,-318 -152,-270! -168,-238 -150,-206! -128,-192 -108,-204! -76,-216 -50,-230 -22,-232! -30,-200 -62,-170 -70,-128! 0,-112'))
    // the mane is carved close along the crest: a band with a scalloped edge and one curved cut to each lock
    r(b, B('4,-420! 40,-416 72,-392! 96,-386 104,-352! 126,-334 122,-298! 140,-272 130,-240! 142,-208 126,-180! 130,-152 108,-128! 84,-122 70,-128! 88,-190 86,-280 56,-354 -8,-404!'))
    for (const [x, y, u, v] of [[72, -392, 36, -378], [104, -352, 66, -336], [122, -298, 84, -284], [130, -240, 90, -228], [126, -180, 86, -174]]) ink(O([[x, y], [mix(x, u, .5) - 4, mix(y, v, .5) + 12], [u, v]]), 5)
    ink(E(-54, -350, 12, 10, -20), 4, true); ink(O('-78,-362 -56,-374 -34,-360'), 5); ink(E(-138, -246, 7, 5, -40), 3, true); ink(O('-150,-210 -124,-224 -106,-226'), 5); ink(O('-22,-232 4,-262 2,-306'), 5); ink(O('-14,-444 -8,-460 0,-444'), 4) }
  piece('rook', 0, 0, 1.28, () => rook('R', 'O')); piece('king', 1, 0, 1.28, () => king('R', 'O')); piece('queen', 3, 1, 1.36, () => queen('U', 'K')); piece('pawn', 0, 2, .99, () => pawn('U', 'K')); piece('knight', 2, 2, 1.42, () => knight('R', 'O'))
}),
scene('hourglass', 'Sands of Time', () => {
  bg('L', 4); pen(5, () => { r('S', ARCH(230, 40, 1040, 1160)); const pane = ARCH(284, 94, 932, 1100); r('U', pane); within(pane, () => { r('Y', E(396, 420, 64)); star(1110, 330, 44, 'Y'); star(920, 170, 30, 'Y'); star(390, 700, 34, 'Y'); star(1130, 760, 36, 'Y'); star(560, 240, 28, 'Y'); land('G', '200,1000 420,900 640,980 900,900 1250,990', 1200); for (const y of [560, 850]) r('S', Q(200, y, 1100, 38)); }); ink(pane, 5)
    // curtains to both sides
    for (const s of [-1, 1]) { const g = q => s < 0 ? q : F(q, 750); r('R', g(B('-20,-20! 250,-20! 230,200 170,420 60,560! 40,620! 90,800 110,1000 104,1150! -20,1150!'))); r('Y', g(B('-20,548! 60,544 96,560! 92,606 80,630! -20,640!'))); for (const t of ['60,-10 60,260 20,540', '140,-10 130,260 50,540', '200,-10 180,260 74,548', '30,640 40,860 30,1140', '62,634 78,880 72,1140']) ink(g(O(t)), 4) } })
  r('B', Q(-10, 1130, 1520, 390)); ink(L('-10,1450 1510,1450'), 4)
  at('glass', 750, 756, 1.02, 0, () => {
    const g = lathe('126,-420! 136,-330 124,-210 74,-90 22,-14 20,14 74,90 124,210 136,330 128,420!', .2), post = lathe('32,-430! 20,-400 32,-370 36,-300 22,-180 18,-120 34,-60 36,0 34,60 18,120 22,180 36,300 32,370 20,400 32,430!', .2)
    bold(() => { r('R', Wall(0, 430, 268, 54, 44)); r('S', E(0, 430, 268, 54)) }, 5)
    bold(() => { r('K', g.body()); r('Y', g.band(-200, 0)); r('S', g.mouth(-200)); r('Y', area([...steps(-90, 90).map(a => g.at(a, 418)), ...[[116, 384], [74, 312], [28, 256], [0, 240], [-28, 256], [-74, 312], [-116, 384]]])) }, 4)
    ink(O('-70,-204 -30,-196 0,-184 30,-196 70,-204'), 4); ink(L('0,2 0,120'), 8); for (const [u, v] of [[0, 140], [-5, 160], [5, 176], [-2, 196], [4, 214]]) dot(u, v, 4); ink(O('-104,-350 -108,-290 -98,-236'), 5); ink(O('-92,216 -108,280 -108,330'), 5)
    for (const [u, v] of [[-60, -150], [44, -158], [-20, -120], [30, -96], [0, -146], [-24, -70], [6, -50], [-56, 360], [40, 340], [-20, 390], [70, 410], [-84, 414], [10, 300], [-36, 440], [44, 444], [6, 420]]) dot(u, v, 3.4)
    for (const s of [-1, 1]) bold(() => at('post', s * 204, 4, 1, 0, () => { r('O', post.body()); for (const y of [-58, 58]) ink(post.ring(y, -96, 96), 5); for (const y of [-376, 384]) ink(post.ring(y, -48, 48), 5) }), 4)
    bold(() => { r('R', Wall(0, -482, 268, 54, 44)); r('S', E(0, -482, 268, 54)) }, 5); bold(() => { r('R', Mirror([['M', 0, -530], ['C', 60, -530, 100, -512, 110, -480], ['C', 80, -462, 40, -458, 0, -458]])); r('Y', E(0, -558, 40, 38)) }, 4)
  })
  // an old book, and a quill in its inkwell
  const f = camera({ x: 306, y: 1346, yaw: -38, pitch: 24, far: 5200 }); bold(() => Tome(f, 0, 0, 0, 430, 330, 128, 'G', 'Y', b => { b(-170, -120); b(110, 160) }), 5)
  at('ink', 1214, 1300, 1.1, 0, () => {
    // bare shaft below, a vane with split barbs above
    bold(() => r('Y', B('30,-252! -4,-276 -20,-316! 4,-308 14,-318! -18,-352 -20,-408! 6,-394 20,-400! 0,-452 24,-540 116,-640! 150,-560 144,-480! 130,-476 122,-458! 134,-430 120,-380! 104,-376 94,-360! 98,-330 70,-286 40,-256!')), 4)
    for (const [a, b, c, d] of [[44, -340, 18, -356], [54, -394, 28, -420], [68, -450, 44, -480], [84, -510, 66, -542], [40, -310, 62, -318], [52, -372, 82, -390], [66, -432, 98, -450], [80, -490, 110, -508], [96, -552, 118, -567]]) ink(L([[a, b], [c, d]]), 4)
    const w = lathe('60,-128! 46,-100 96,-60 110,0 100,50!', .26); bold(() => { r('K', w.body()); r('U', w.band(-30, 50)); each(5, i => r('Y', w.wrap(P([[-60 + i * 30, -20], [-48 + i * 30, 10], [-60 + i * 30, 40], [-72 + i * 30, 10]])))); r('E', w.mouth()) }, 5)
    // the shaft: one slim area from the tip of the feather down behind the front rim of the neck
    const rim = w.top, front = steps(-90, 90).map(a => w.at(a, rim))
    within(P([...front, [200, rim], [200, -900], [-200, -900], [-200, rim]]), () => at('shaft', 0, 0, 1, 0, () => r('S', T('-6,-96 14,-190 52,-400 114,-626', [15, 16, 12, 5], 0, 1)))); ink(w.ring(rim), 8)
  })
}),
scene('carnivalmasks', 'Carnival Masks', () => {
  // heavy drapes behind the masks
  bg('L', 4); pen(4, () => { each(5, i => r('M', B(`${-98 + i * 330},-20! ${52 + i * 330 + (i % 4 ? 0 : 26)},-20! ${82 + i * 330 + (i % 4 ? 0 : 26)},400 ${46 + i * 330 + (i % 4 ? 0 : 26)},800 ${78 + i * 330 + (i % 4 ? 0 : 26)},1200 ${52 + i * 330 + (i % 4 ? 0 : 26)},1520! ${-98 + i * 330},1520! ${-72 + i * 330},1200 ${-104 + i * 330},800 ${-68 + i * 330},400`))) })
  // arched plumes: the spine bends outwards, the vane widens towards an eye near the tip
  const plume = (i, l, w, c, c2, c3) => { const s = i - 3, x = 750 + s * 92, y = 520 + Math.abs(s) * 10, spine = steps(0, 1, .125).map(t => { const a = -90 + s * 15 + s * t * 10; return [x + l * t * cos(a), y + l * t * sin(a) + Math.abs(s) * 26 * t * t] }), side = k => steps(0, 1, 1 / 14).map(u => { const { p, t } = along(spine, u), h = w * (.34 + .66 * Math.sin(Math.PI * Math.min(1, .06 + u * .72))) * (u > .86 ? Math.sqrt(Math.max(0, 1 - ((u - .86) / .15) ** 2)) : 1); return [p[0] - t[1] * h * k, p[1] + t[0] * h * k] })
    at('plume', 0, 0, 1, 0, () => { r(c, area([...side(1), ...side(-1).reverse()], 80)); const e = along(spine, .8), g = Math.atan2(e.t[1], e.t[0]) / rad; at('eye', e.p[0], e.p[1], 1, g, () => { r(c2, B('-62,0! -20,-38 28,-36 50,0 28,36 -20,38')); r(c3, E(12, 0, 23, 18)) }); ink(O(steps(0, .66, .11).map(u => along(spine, u).p)), 6)
      each(7, n => { const u = .3 + n * .055, { p, t } = along(spine, u), h = w * .62; for (const k of [-1, 1]) ink(O([[p[0], p[1]], [p[0] + t[0] * h * .7 - t[1] * h * .5 * k, p[1] + t[1] * h * .7 + t[0] * h * .5 * k], [p[0] + t[0] * h * 1.1 - t[1] * h * k, p[1] + t[1] * h * 1.1 + t[0] * h * k]]), 4) }) }) }
  bold(() => { for (const i of [1, 5, 2, 4, 3]) plume(i, [420, 440, 462, 470, 462, 440, 420][i], 74, 'ROYPYOR'[i], 'GUGUGUG'[i], 'YYRYRYY'[i]) }, 4)
  // twisted ribbons tied to the corners of the great mask
  for (const s of [-1, 1]) { const x = y => 96 - 48 * cos((y - 760) * .55) + 190 * Math.exp((540 - y) / 95), edge = (y0, y1, d) => steps(y0, y1, 20).map(y => [s < 0 ? x(y) + d : 1500 - x(y) - d, y + d * .35]), cuts = [560, 780, 960, 1140, 1320, 1530]
    bold(() => at('ribbon', 0, 0, 1, 0, () => each(5, i => r(i % 2 ? 'R' : 'P', area([...edge(cuts[i], cuts[i + 1], 0), ...edge(cuts[i], cuts[i + 1], 62).reverse()])))), 3)
    bold(() => at('bow', s < 0 ? 312 : 1188, 556, [s, 1], 0, () => { r('P', B('0,0! 30,-70 100,-100 150,-70 130,-20 60,0')); r('P', B('0,0! 60,6 136,34 150,84 96,104 30,60')); ink(O('16,-10 60,-46 104,-60'), 4); ink(O('16,12 64,40 104,66'), 4); r('R', E(4, 0, 28, 27)) }), 3) }
  const almond = '58,14! 90,-34 160,-52 232,-40 268,-10! 220,28 150,46 90,40', shade = '34,20! 74,-66 160,-96 244,-84 306,-50! 280,20 210,74 130,80 70,62'
  at('great', 750, 640, 1.12, 0, () => {
    const m = '0,-120! 70,-150 170,-172 280,-172 384,-206! 398,-110 370,26 290,134 180,172 86,136 46,70! 34,110 0,132!'
    bold(() => { r('O', twin(m)) }, 5); each(7, i => { const { p } = along('66,-122 160,-146 250,-148', (i + .5) / 7); for (const s of [-1, 1]) dot(s * p[0], p[1], 6) })
    // a scroll grows along the outer edge from a point below and rolls up in the corner
    pair('Y', T('262,98 306,64 334,16 350,-40 356,-96 344,-136 316,-150 292,-134', [2, 11, 15, 16, 15, 14, 13, 13])); pair('R', E(303, -112, 21)); pair('Y', PET(352, -164, -62, 0, 36, 20))
    pair('P', B(shade)); pair('E', B(almond)); bold(() => { r('R', P('0,-168 44,-116 0,-52 -44,-116')) }, 3); at('gem', 0, 0, 1, 0, () => r('Y', P('0,-142 24,-114 0,-78 -24,-114'))); ink(O('-20,66 0,84 20,66'), 4)
    at('lozenge', 0, 0, 1, 0, () => { for (const s of [-1, 1]) for (const [x, y] of [[122, 113], [177, 123], [232, 113]]) r('U', P([[s * x, y - 26], [s * x + 22, y], [s * x, y + 26], [s * x - 22, y]])) })
  })
  // a butterfly mask on a stick: upper wings with the eyes, lower wings, both with veins and a spotted border
  at('small', 388, 1096, 1.12, 0, () => {
    bold(() => { r('Y', RR(-18, 90, 36, 420, 12)) }, 4)
    const low = '0,30! 80,40 160,26 222,-6! 252,44 238,106 180,146! 130,152 66,116 0,70!', up = '0,-26! 40,-96 116,-168 200,-206 282,-204! 300,-130 280,-52 224,10! 150,46 60,52 0,40!'
    bold(() => { pair('U', B(low)); pair('U', B(up)) }, 5)
    pair('M', B('20,44! 90,52 160,38 208,16! 220,52 204,88 168,112! 124,112 70,92 20,64!')); for (const t of ['62,66 92,80 118,94', '94,62 130,74 162,90', '126,52 160,56 190,64']) pairInk(O(t), 4)
    pair('M', B('16,-20! 56,-88 124,-146 196,-174 252,-172! 262,-126 246,-66 204,-10! 146,24 70,34 16,28!')); for (const t of ['70,-52 116,-104 176,-168', '118,-64 170,-104 246,-146', '162,-54 200,-74 256,-96']) pairInk(O(t), 4)
    for (const [x, y] of [[186, -188], [276, -174], [276, -104], [252, -38]]) pairInk(E(x * .985, y * .985, 5), 3, true); for (const [x, y] of [[232, 34], [224, 84], [184, 126], [126, 130]]) pairInk(E(x, y, 5), 3, true)
    pair('E', B('50,-2! 82,-42 136,-50 188,-26! 156,10 98,20'))
    pairInk(O('6,-74 10,-122 24,-164 46,-176 52,-160 40,-152'), 6); bold(() => { r('R', B('0,-46 22,-10 20,50 0,112 -20,50 -22,-10')); r('R', E(0, -62, 22, 22)) }, 3); for (const [y, w] of [[8, 20], [40, 19], [70, 13]]) ink(O(`${-w},${y} 0,${y + 6} ${w},${y}`), 4)
  })
  // a sun face, held by a handle with a bow, like the butterfly
  at('sun', 1018, 1084, .85, 0, () => {
    bold(() => r('Y', RR(-21, 150, 42, 420, 12)), 4)
    // twelve rays in turn, pointed and rounded, each with cut lines at its root
    bold(() => { each(12, i => at('ray', 0, 0, 1, i * 30, () => { if (i % 2) { r('R', B('-58,-160! -60,-212 -32,-244 0,-286! 32,-244 60,-212 58,-160!')); for (const u of [-14, 14]) ink(L([[u, -198], [u * .9, -222]]), 5) } else { r('O', B('-52,-160! -58,-216 -36,-256 0,-266 36,-256 58,-216 52,-160!')); for (const u of [-18, 0, 18]) ink(L([[u, -198], [u * 1.15, u ? -218 : -228]]), 5) } })); r('Y', B('0,-206 130,-170 206,-50 190,80 110,184 0,216 -110,184 -190,80 -206,-50 -130,-170')) }, 4)
    pair('E', B('34,-24! 66,-60 112,-60 146,-28! 110,-4 68,-2')); pairInk(O('28,-72 74,-104 130,-92 160,-62'), 7); ink(O('-22,-52 -14,10 -36,46 -24,64 -8,62 0,70 8,62 24,64 36,46'), 5); r('R', B('-80,116! -44,90 -16,84 0,94! 16,84 44,90 80,116! 40,123 0,125 -40,123')); r('R', B('-80,116! -40,123 0,125 40,123 80,116! 44,160 0,170 -44,160')); pair('O', E(118, 66, 34, 32)); r('O', B('0,-184! 26,-150 0,-108! -26,-150'))
    bold(() => at('bow', 0, 322, .74, 0, () => { r('R', B('-10,10! -60,40 -70,104! -40,96 -26,120! 0,70 10,14!')); r('R', B('10,10! 60,40 70,104! 40,96 26,120! 0,70 -10,14!')); for (const s of [-1, 1]) { r('P', B([[0, 0], [s * 34, -44], [s * 92, -58], [s * 122, -22], [s * 114, 28], [s * 60, 34]].map((q, i) => i ? q : Object.assign(q, { corner: true })))); ink(O([[s * 26, -4], [s * 60, -14], [s * 88, -10]]), 4) } r('R', E(0, 0, 30, 28)) }), 4)
  })
}),
scene('guitarstill', 'Guitar and Oranges', () => {
  bg('Y', 4); pen(4, () => { const pane2 = ARCH(878, 74, 456, 552, .9); r('S', ARCH(836, 30, 540, 640, .9)); r('K', pane2); within(pane2, () => { r('S', Q(1084, 40, 44, 640)); r('S', Q(856, 300, 500, 44)) }); ink(pane2, 5); r('S', Q(798, 626, 616, 44)); r('O', Q(-10, 1130, 1520, 80))
    // a small landscape in a frame
    r('O', Q(24, 66, 236, 216)); const view = Q(54, 96, 176, 156); r('K', view); within(view, () => { r('Y', E(184, 142, 20)); r('M', B('44,210! 94,164 144,176 184,200 264,186! 264,280! 44,280!')); r('G', B('44,226! 114,216 174,232 264,212! 264,280! 44,280!')) }); ink(view, 5) })
  r('B', Q(-10, 1210, 1520, 320)); ink(L('-10,1346 1510,1346'), 4); for (const t of ['730,1420 780,1414 834,1421', '240,1440 330,1432 440,1442', '1030,1482 1110,1474 1200,1483']) ink(O(t), 4)
  // A round table behind the chair. The hem of its cloth is one wave: it dips in the middle of each fold and rises between them.
  const X = 1112, Y = 1000, rx = 336, ry = 100, n = 8, top = a => [X + rx * sin(a), Y + ry * cos(a)], at0 = [-90, -58, -37, -18, 0, 18, 37, 58, 90], hem = (a, i) => [X + (rx + 18) * sin(a), Y + 176 + (ry + 4) * cos(a) + (6 + 13 * cos(a)) * (1 - cos((a - at0[i]) / (at0[i + 1] - at0[i]) * 360))], low = a => [X + (rx + 18) * sin(a), Y + 176 + (ry + 4) * cos(a)], down = (a, t) => { const p = top(a), q = low(a); return [mix(p[0], q[0], t), mix(p[1], q[1], t)] }
  // a short cloth, and four legs that stand on the floor, the two far ones higher up
  bold(() => { at('farfoot', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('O', P([[X + s * 74, 1200], [X + s * 122, 1200], [X + s * 112, 1396], [X + s * 80, 1396]])) }); at('foot', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('O', P([[X + s * 196, 1200], [X + s * 254, 1200], [X + s * 244, 1456], [X + s * 206, 1456]])) }) }, 4)
  bold(() => { each(n, i => { const a = at0[i], b = at0[i + 1], m = (a + b) / 2, fall = area([...steps(a, b, 3).map(top), ...steps(b, a, 3).map(q => hem(q, i))], 40)
      r('R', fall); within(fall, () => { r('S', P([...steps(a - 3, b + 3, 3).map(q => down(q, .7)), ...steps(b + 3, a - 3, 3).map(q => down(q, 1.4))])); if (i > 0 && i < n - 1) { for (const t of i > 1 ? [.36, .36] : [.36]) r('Y', E(...down(m, t), 26 * cos(m) + 4, 27));  } if (i === 1) at('spot', 0, 0, 1, 0, () => r('Y', E(...down(m, .36), 26 * cos(m) + 4, 27))); }); ink(fall, 6) }); r('S', E(X, Y, rx, ry)) }, 5); ink(E(X, Y, rx - 34, ry - 14), 4)
  bold(() => at('bowl', 1112, 772, .9, 0, () => { const b = lathe('316,0! 304,36! 260,130 170,206 118,230! 120,264!', .22); r('E', b.mouth(0, .99)); { const fruit = (x, y, q, spots, c = 'O') => { r(c, E(x, y, q, q * .97)); for (const [u, v] of spots) dot(x + u * q, y + v * q, 3.5) }
      fruit(0, -120, 124, [[-.62, -.3], [-.4, -.14], [-.3, -.6], [-.7, .15]], 'Y'); fruit(-150, -30, 122, [[-.6, -.4], [-.2, -.66], [-.72, .1], [-.3, -.1], [-.5, .34], [-.05, .2]]); fruit(154, -26, 122, [[.5, -.5], [.72, 0], [.3, -.1], [.12, -.6], [.5, .32]]); fruit(8, 10, 118, [], 'R'); ink(O('-44,-64 -18,-48 8,-44 34,-48 60,-64'), 5); ink(O('6,-46 4,-70 16,-92'), 12); ink(O('-78,16 -76,-14 -60,-36'), 5) }
      ink(O('-12,-222 -20,-250 -40,-272'), 13); Leaf(-10, -226, 18, 186, 96, 'G', -12, 2); dot(-12, -222, 13, 9)
    r('U', b.band(0, 264)); r('S', b.band(0, 36)); each(3, i => r('Y', b.wrap(E(-34 + i * 34, 118, 12, 42)))); ink(b.ring(234), 5) }), 5)
  // The chair, seen from the front and a little from above: the back legs carry on the posts, higher up and further in;
  // rails join them to the front legs. The guitar stands on the seat and leans against the back.
  bold(() => at('chair', 366, 1130, 1, 0, () => {
    r('G', P('-190,40 190,40 190,80 -190,80'))
    for (const s of [-1, 1]) { r('G', P([[s * 196, 60], [s * 240, 60], [s * 230, 262], [s * 198, 262]])); r('G', P([[s * 230, 30], [s * 284, 30], [s * 284, 80], [s * 230, 80]])); r('G', P([[s * 286, 10], [s * 242, 10], [s * 250, -700], [s * 292, -700]])) }
    r('G', P('-245,-260 245,-260 243,-206 -243,-206')); r('G', B('-316,-752! -150,-786 0,-796 150,-786 316,-752! 310,-650! 150,-682 0,-692 -150,-682 -310,-650!'))
    for (const s of [-1, 1]) r('G', P([[s * 282, 60], [s * 330, 60], [s * 320, 340], [s * 286, 340]]))
    r('M', B('-296,-36! 296,-36! 338,50! 334,66 314,70! -314,70! -334,66 -338,50!')); r('G', B('-338,50! -334,66 -314,70! 314,70! 334,66 338,50! 338,92 314,104! -314,104! -338,92'))
  }), 5)
  // The guitar: its right half is drawn in four curves that meet upright or level, the left half mirrored; then the whole is leaned.
  bold(() => at('cushion', 366, 1134, 1, 0, () => { r('R', B('-246,-14! -226,-38 -120,-46 0,-48 120,-46 226,-38 246,-14! 256,12 240,38 120,48 0,50 -120,48 -240,38 -256,12')); ink(O('-234,8 -120,20 0,22 120,20 234,8'), 4) }), 4)
  at('guitar', 416, 694, .77, 9, () => {
    const body = Mirror([['M', 0, -104], ['C', 120, -104, 206, -66, 206, 18], ['C', 206, 92, 164, 112, 164, 184], ['C', 164, 262, 258, 300, 258, 432], ['C', 258, 554, 156, 614, 0, 614]])
    const line = Mirror([['M', 0, -66], ['C', 96, -66, 168, -38, 168, 18], ['C', 168, 72, 127, 104, 127, 184], ['C', 127, 278, 220, 322, 220, 432], ['C', 220, 526, 138, 576, 0, 576]])
    // three pegs on each side of the head, apart from each other, each on a short shaft
    pen(6, () => { for (const s of [-1, 1]) each(3, i => { const y = -790 + i * 85; ink(L([[s * 70, y], [s * 114, y]]), 12); r('S', E(s * 138, y, 26)) }) })
    bold(() => r('S', body), 6)
    // the top inside its broad binding, one ring round the hole, and the hole itself, which stays black
    at('soundboard', 0, 0, 1, 0, () => r('O', line)); at('ring', 0, 0, 1, 0, () => r('R', E(0, 124, 106)))
    // the hole is black but for the strings, which run on over it as light lines
    const cord = (u, y) => u * (13.6 + (y + 518) / 956 * 7.4) // six strings, each one straight line from the nut to the bridge
    r('E', E(0, 124, 66)); { const xs = [-2.5, -1.5, -.5, .5, 1.5, 2.5].map(u => cord(u, 124)), q = 66, y = x => Math.sqrt(q * q - x * x), cut = [-q, ...xs, q]; each(7, i => { const a = cut[i] + (i ? 2.6 : 0), b = cut[i + 1] - (i < 6 ? 2.6 : 0), up = steps(a, b, 3); ink(P([...up.map(x => [x, 124 - y(x)]), ...up.reverse().map(x => [x, 124 + y(x)])]), 1, true) }) }
    // head, nut and fingerboard are three parts, one above the other
    const E1 = 34, wide = y => 70 + 6 * (y + 520) / (E1 + 520)
    bold(() => { r('B', Mirror([['M', 0, -520], ['L', 70, -520], ['L', 76, E1], ['L', 0, E1]])); at('head', 0, 0, 1, 0, () => r('O', Mirror([['M', 0, -826], ['C', 24, -850, 62, -848, 90, -828], ['L', 70, -560], ['L', 0, -560]]))); at('nut', 0, 0, 1, 0, () => r('S', P('-77,-562 77,-562 77,-518 -77,-518'))) }, 3)
    r('B', Mirror([['M', 0, 388], ['L', 74, 388], ['C', 84, 402, 108, 400, 150, 404], ['C', 164, 412, 164, 432, 150, 438], ['C', 108, 442, 84, 442, 74, 456], ['L', 0, 456]])); ink(L('-66,404 66,404'), 6)
    // the frets end before the edges of the fingerboard; the strings run on over the sound hole, where they are light
    each(9, i => { const y = -436 + 500 * (1 - .87 ** i) / .8; if (y < E1 - 24) ink(L([[20 - wide(y), y], [wide(y) - 20, y]]), 5) })
    each(6, i => { const u = i - 2.5, s = Math.sign(u), m = Math.abs(u) - .5; const h = Math.sqrt(66 ** 2 - cord(u, 124) ** 2); ink(L([[cord(u, -518), -518], [cord(u, 124 - h), 124 - h]]), 3); ink(L([[cord(u, 124 + h), 124 + h], [cord(u, 436), 436]]), 3); dot(cord(u, 438), 438, 5); dot(s * 42, -790 + m * 85, 9) })
  })
}),
scene('rotaryphone', 'The Red Telephone', () => {
  bg('K', 4); pen(4, () => { each(4, i => r('S', Q(90 + i * 400, -10, 120, 1030))); 
    // the vines of the wallpaper: every stalk goes from behind one flower to behind the next, and no two flowers have the same size and turn
    each(5, i => each(3, j => { if (i % 4 === 0) return; const at0 = (i, j) => [-50 + i * 400 + ((i * 2 + j) % 4 < 2 ? -20 : 20), (i === 2 ? 0 : 88) + j * 204], [x, y] = at0(i, j), [x1, y1] = at0(i, j + 1), open = (i + j) % 2, k = [1.14, .88, 1.02, .94, 1.1, .84][(i * 5 + j * 2) % 6], t = [18, -18, 14, -22][(i * 3 + j) % 4]
      const bloom = c => { r(c, B(Array.from({ length: 15 }, (_, n) => n % 3 ? pol(x, y, 62 * k, (n - n % 3) * 24 - 126 + (n % 3 === 1 ? 20 : 52) + t) : Object.assign(pol(x, y, 33 * k, n * 24 - 126 + t), { corner: true })))); at('eye', 0, 0, 1, 0, () => r('R', E(x, y, 18))) }
      const s = (i + j) % 2 ? 1 : -1, mx = (x + x1) / 2 + s * 10, my = (y + y1) / 2 + 4
      if (i === 2 && j === 2) { at('extra', 0, 0, 1, 0, () => bloom('Y')); return }
      ink(O([[x, y + 20], [mx, my], [x1, y1 - 20]]), 5)
      Leaf(mx, my + 12, s > 0 ? -160 : -146, s > 0 ? 104 : 90, s > 0 ? 58 : 54, 'M', 0, 0); Leaf(mx, my - 8, s > 0 ? -36 : -22, s > 0 ? 90 : 104, s > 0 ? 54 : 58, 'M', 0, 0); if (open) { bloom('Y'); return }
      const turn = ([u, v]) => { const a = t * .7, q = 1.05 * k; return [x + q * (u * cos(a) - v * sin(a)), y + q * (u * sin(a) + v * cos(a))] }, line = p => O(p.map(turn))
      r('Y', B([[0, -62], [40, -34], [36, 20], [0, 46], [-36, 20], [-40, -34]].map((q, n) => n ? turn(q) : Object.assign(turn(q), { corner: true })))); ink(line([[-15, -26], [-14, 2], [-6, 28]]), 4); ink(line([[15, -26], [14, 2], [6, 28]]), 4) })) })
  r('B', Q(-10, 1010, 1520, 510)); Loops(740, 1238, 610, 160, 32)
  // the coiled cord runs from the end of the handset round to the foot of the body
  Coil('410,744 300,752 190,816 118,930 98,1060 126,1180 224,1256 410,1262', 21, 25, 'O')
  at('phone', 740, 1200, 1.32, 0, () => {
    // the body, broad at the foot, with its cradle
    bold(() => { r('R', B('-207,-330! -218,-250 -270,-130 -344,-60 -350,0! -340,40 -250,66 0,76 250,66 340,40 350,0! 344,-60 270,-130 218,-250 207,-330! 0,-350')); r('R', B('-350,-4! -340,36 -250,62 0,72 250,62 340,36 350,-4! 356,34 344,60! 250,88 0,98 -250,88 -344,60! -356,34')) }, 5)
    ink(O('-176,-300 -196,-230 -246,-130 -300,-66'), 5); ink(O('176,-300 196,-230 246,-130 300,-66'), 5)
    // the cradle: a post on each shoulder, and in front of the handle an ear that holds it
    for (const s of [-1, 1]) bold(() => { r('E', P([[s * 62, -330], [s * 72, -470], [s * 152, -470], [s * 162, -330]])); r('O', E(s * 112, -330, 66, 18)) }, 3)
    // the saddle between the ears carries the grip; behind it stand the rear prongs
    bold(() => at('saddle', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('E', RR(s * 112 - 27, -578, 54, 130, 26)); r('Y', P('-206,-470 206,-470 206,-322 -206,-322')); for (const s of [-1, 1]) r('O', E(s * 112, -330, 66, 18)) }), 4)
    // the dial
    bold(() => r('S', E(0, -128, 190, 182)), 4); r('Y', E(0, -128, 142, 136)); each(10, i => { const a = -62 - i * 28.5; r('S', E(102 * cos(a), -128 + 98 * sin(a), 25, 24)); digit(166 * cos(a), -128 + 159 * sin(a), 11, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'][i]) }); r('R', E(0, -128, 48, 46)); dot(0, -128, 8); bold(() => r('E', B('116,-110 102,-98 106,-78 126,-62 162,-52 204,-44 226,-56 226,-78 208,-90 172,-88 144,-92 132,-104')), 2); dot(207, -67, 6)
    // the handset lies in the cradle
    bold(() => { r('R', B('-330,-372! -356,-420 -340,-476 -270,-510 -130,-530 0,-534 130,-530 270,-510 340,-476 356,-420 330,-372! 262,-352 196,-372! 200,-420 170,-440 0,-448 -170,-440 -200,-420 -196,-372! -262,-352')) }, 5)
    for (const s of [-1, 1]) bold(() => at('ear', s * 112, 0, [s, 1], 0, () => r('E', B('-28,-344! -28,-430 -22,-476 0,-490 22,-476 28,-430 28,-344! 0,-338'))), 3)
    for (const s of [-1, 1]) { r('O', B(`${s * 334},-376! ${s * 262},-352 ${s * 192},-376! ${s * 196},-346 ${s * 210},-334! ${s * 262},-316 ${s * 316},-334! ${s * 330},-346`)); ink(O(`${s * 330},-440 ${s * 270},-478 ${s * 180},-492`), 5) }
  })
  // a pad and a pencil
  bold(() => at('pad', 1222, 1314, 1, 7, () => {
    r('U', P('-170,-84 202,-84 240,146 -220,146')); r('M', P('-176,-108 196,-108 232,118 -212,118')); at('binding', 0, 0, 1, 0, () => r('O', P('-176,-134 194,-134 200,-94 -182,-94')))
    each(3, i => ink(L([[-160 - i * 7, -26 + i * 40], [150 - i * 50, -26 + i * 40]]), 4)); each(8, i => { const x = -146 + i * 45; ink(L([[x, -122], [x, -106]]), 7) })
  }), 4)
  bold(() => at('pencil', 1196, 1360, .92, -24, () => { r('Y', P('-150,-24 120,-24 120,24 -150,24')); ink(L('-150,-8 120,-8'), 4); r('S', P('120,-24 196,0 120,24')); r('P', RR(-206, -25, 58, 50, 12)); ink(P('172,-8 196,0 172,8'), 4, true) }), 3)
}),
scene('buttonjars', 'Jars of Buttons', () => at('v2', 0, 0, 1, 0, () => {
  bg('M', 4); pen(4, () => { each(5, i => r('S', Q(-60 + i * 340, -10, 130, 1100))); for (const [x, y] of [[177, 104], [177, 344], [1197, 170]]) at('blossom', x, y, 1, 0, () => { ink(O('0,30 -8,90 4,156'), 6); Leaf(-2, 142, -148, 88, 60, 'G', 0, 0, 'blossomleaf'); Leaf(-4, 124, -34, 88, 60, 'G', 0, 0, 'blossomleaf'); r('P', B(Array.from({ length: 15 }, (_, k) => k % 3 ? pol(0, 0, 58, (k - k % 3) * 24 - 126 + (k % 3 === 1 ? 20 : 52)) : Object.assign(pol(0, 0, 30, k * 24 - 126), { corner: true })))); r('Y', E(0, 0, 18)) }) })
  r('B', Q(-10, 1060, 1520, 460)); ink(L('-10,1440 1510,1440'), 4); for (const t of ['60,1130 90,1126 120,1130', '1424,1200 1460,1196 1510,1200', '60,1470 200,1464 330,1472', '1120,1476 1260,1470 1420,1478']) ink(O(t), 4)
  // A heap of buttons in a jar, row upon row up to `full`. They overlap so far that no glass shows between them; the wall of the
  // jar cuts the outer ones, and neighbors differ in color.
  const heap = (l, full, q) => { const R = 'ROYPG', low = l.foot + l.k * l.R(l.foot) - q * .5, rows = Math.round((low - full) / (q * 1.22)), dy = (low - full) / rows, put = []
    within(l.body(), () => { for (let j = rows; j >= 0; j--) { const y = low - j * dy, w = l.R(Math.min(l.foot, y)) - q * (j % 2 ? .1 : .7), n = Math.ceil(2 * w / (q * 1.52)) + 1, step = 2 * w / (n - 1)
      each(n, i => { const x = -w + i * step + rnd(-.04, .04) * q, v = y + rnd(-.05, .05) * q, near = put.filter(b => Math.hypot(b[0] - x, b[1] - v) < q * 1.95).map(b => b[2]), free = [...R].filter(c => !near.includes(c)), c = (free.length ? free : [...R])[Math.floor(rnd(0, .999) * (free.length || 5))], kind = Math.floor(rnd(0, 3)), lift = j ? -.24 * q : 0
        put.push([x, v, c]); at('btn', x, v, 1, 0, () => { r(c, E(0, 0, q * 1.03)); const m = Math.max(-1, Math.min(1, x / (w + q))) * -.12 * q; each(kind ? 4 : 2, k => dot(m + q * .16 * cos(45 + k * (kind ? 90 : 180) + kind * 20), lift + q * .16 * sin(45 + k * (kind ? 90 : 180) + kind * 20), q * .075)); if (kind !== 1) ink(ARC(0, 0, q * .78, 215, 320), 4) }) }) } }) }
  const jar = (x, y, t, k, full, q, top) => at('glassjar', x, y, 1, 0, () => { const l = lathe(t, k), body = l.body(); bold(() => { r('K', body); if (top) top(l) }, 5); heap(l, full, q); ink(body, 8); ink(l.rib(-74, l.top + (l.foot - l.top) * .24, full - q * 1.5), 5) })
  const cork = l => { const q = lathe(`${l.R(l.top) - 4},${l.top - 84}! ${l.R(l.top) - 14},${l.top + 4}!`, .16); r('O', q.body()); r('S', q.mouth()); for (const [u, v] of [[-40, -40], [-8, -26], [30, -44], [52, -20]]) dot(u, l.top + v, 4) }
  const knob = l => { r('R', lathe(`40,${l.top - 74}! 110,${l.top - 50} ${l.R(l.top) + 14},${l.top - 6} ${l.R(l.top) + 14},${l.top + 24}!`, .16).body()); r('Y', E(0, l.top - 100, 40, 38)) }
  jar(204, 1150, '112,-470! 114,-440 164,-370 172,-60 146,0!', .16, -186, 62, cork)
  jar(1206, 1130, '128,-560! 130,-524 186,-440 196,-70 168,0!', .16, -290, 66, knob)
  // the great jar stands open in front, a ribbon round its neck
  jar(690, 1300, '236,-1040! 240,-960 236,-900! 336,-780 352,-120 306,0!', .15, -530, 90, l => { r('S', l.mouth()); ink(l.ring(l.top + 22, -70, 70), 4) })
  bold(() => at('ribbon', 690, 1300, 1, 0, () => { const l = lathe('236,-1040! 240,-960 236,-900! 336,-780 352,-120 306,0!', .15); r('R', l.band(-960, -896)) }), 4)
  bold(() => at('bow', 726, 408, 1.1, 0, () => { r('R', B('-16,10! -40,70 -76,150! -40,146 -22,170! 0,90 12,14!')); r('R', B('-6,12! 30,80 34,164! 58,142 90,146! 66,60 20,6!')); for (const s of [-1, 1]) { r('P', B([[0, 0], [s * 44, -56], [s * 112, -66], [s * 138, -20], [s * 122, 36], [s * 56, 38]].map((q, i) => i ? q : Object.assign(q, { corner: true })))); ink(O([[s * 34, -6], [s * 70, -18], [s * 104, -14]]), 4) } r('Y', E(0, 0, 32, 30)) }), 4)
  // buttons that fell beside it, lying flat, each with its edge
  const flat = (x, y, q, c, c2, n, a) => bold(() => at('flat', x, y, 1, 0, () => { ink(Wall(0, 0, q, q * .5, 13), 4, true); r(c, E(0, 0, q, q * .5)); if (c2) r(c2, E(0, 0, q * .58, q * .29)); each(n, i => { const [u, v] = pol(0, 0, q * .2, a + i * 360 / n); dot(u, v * .5, 6, 4) }) }), 4)
  flat(930, 1330, 82, 'P', null, 2, 20); flat(420, 1352, 104, 'Y', 'R', 4, 45); flat(256, 1290, 74, 'G', null, 4, 30); flat(620, 1412, 86, 'O', null, 4, 60); flat(1016, 1418, 92, 'G', 'Y', 2, 80)
  // a spool with its thread running off the table
  bold(() => at('reel', 1290, 1400, 1.1, 0, () => { const l = lathe('92,-250! 92,-216! 64,-204! 64,-46! 92,-34! 92,0!', .18); r('S', l.body()); r('P', l.band(-202, -48)); r('S', l.mouth()); ink(E(0, -250, 24, 6), 4); each(5, i => ink(l.ring(-176 + i * 28, -54, 54), 4)) }), 4); ink(O('1356,1330 1400,1352 1420,1400 1456,1420 1520,1410'), 6)
})),
scene('gramophone', 'Gramophone', () => {
  bg('M', 4); pen(4, () => { each(4, i => r('G', Q(70 + i * 420, -10, 100, 1100)));
    for (const x of [120, 1380]) each(6, i => r('Y', P([[x, 30 + i * 164], [x + 32, 98 + i * 164], [x, 166 + i * 164], [x - 32, 98 + i * 164]])))
    for (const [x, y, k] of [[248, 160, 1], [330, 900, 1.25], [1250, 160, 1], [1230, 850, 1.1]]) at('fan', x, y, k, 0, () => { for (const a of [-1, 1]) r('Y', B([[0, 0], [a * 52, -20], [a * 66, -62], [a * 30, -50]].map((q, i) => i % 2 ? q : Object.assign(q, { corner: true })))); r('P', B('0,0! 30,-50 0,-100! -30,-50')); ink(O('-26,14 0,4 26,14'), 5) }) }); r('O', Q(-10, 1000, 1520, 520)); ink(L('-10,1466 1510,1466'), 4)
  // The case is one box on bun feet: the base moulding and the panels lie in its walls, the lid sticks out a little on all sides.
  const f = camera({ x: 730, y: 1268, yaw: -30, pitch: 25, far: 5200 }), W = 310, D = 290, H = 250
  const front = (u, v) => f(u, v, D), side = (u, v) => f(W, v, -u), wall2 = (g, a, u0, v0, u1, v1) => P([g(u0, v0), g(u0, v1), g(u1, v1), g(u1, v0)])
  bold(() => { for (const [x, z] of [[-W + 40, D - 20], [W - 20, D - 20], [W, -D + 34]]) { const [u, v] = f(x, 0, z); r('Y', E(u, v + 12, z < 0 ? 38 : 44, 30)) }
    r('B', wall2(side, 0, -D, 0, D, H)); r('B', wall2(front, 0, -W, 0, W, H)) }, 5)
  r('R', wall2(side, 0, -D, 54, D, H)); r('R', wall2(front, 0, -W, 54, W, H)); r('O', wall2(front, 0, -W + 38, 86, W - 38, H - 34)); r('O', wall2(side, 0, -D + 38, 86, D - 38, H - 34))
  r('Y', onto(front, P([[0, 100], [76, 151], [0, 202], [-76, 151]]))); ink(onto(front, P([[0, 142], [13, 151], [0, 160], [-13, 151]])), 3, true); for (const s of [-1, 1]) ink(onto(front, O([[s * 92, 151], [s * 136, 188], [s * 198, 176], [s * 200, 136], [s * 164, 126], [s * 156, 156], [s * 176, 158]])), 6)
  bold(() => { const a = W + 26, b = D + 26, top = H + 46; r('B', face(f, [a, H, b], [a, top, b], [a, top, -b], [a, H, -b])); r('B', face(f, [-a, H, b], [a, H, b], [a, top, b], [-a, top, b])); r('B', face(f, [-a, top, b], [a, top, b], [a, top, -b], [-a, top, -b])) }, 5)
  // the record on its plate
  const top = H + 46; r('E', disk(f, -30, top + 14, 6, 262)); for (const [q, a, b] of [[226, 60, 170], [226, 188, 290], [186, 52, 162], [186, 182, 280], [148, 64, 170], [148, 192, 286]]) ink(way(steps(a, b).map(t => f(-30 + q * cos(t), top + 14, 6 + q * sin(t)))), 4); r('U', disk(f, -30, top + 14, 6, 114)); dot(...f(-30, top + 14, 6), 9, 7)
  // the crank turns in a round plate on the side
  const at3 = (x, y) => f(W + x, y, 64); r('Y', onto(side, E(-64, 146, 60, 45))); bold(() => at('shaft', 0, 0, 1, 0, () => r('E', T([at3(-4, 149), at3(40, 151), at3(84, 142), at3(95, 108), at3(95, 58)], [15, 15, 15, 15, 15]))), 1); bold(() => at('crank', 0, 0, 1, 0, () => { const [x, y] = at3(94, 66); r('Y', RR(x - 25, y - 8, 50, 100, 22)) }), 3);
  // arm, elbow, collar and horn
  const [sx, sy] = f(160, top, -160)
  // the arm bends over the record to a round sound box; its needle stands in the groove
  const [bx, by] = [sx - 168, sy + 8]
  bold(() => { ink(P([[bx - 14, by + 38], [bx + 8, by + 40], [bx - 8, by + 60], [bx - 16, by + 58]]), 4, true); r('R', T([[sx, sy - 30], [sx - 50, sy - 66], [sx - 112, sy - 66], [bx + 12, by - 34], [bx, by]], [21, 19, 19, 19, 19], 0, 1, false)); r('Y', E(bx, by, 48, 46)) }, 4); ink(E(bx, by, 32, 30), 4); dot(bx, by, 6); ink(L([[bx - 11, by + 54], [bx - 18, by + 78]]), 6)
  const neck = [[sx, sy - 60], [sx + 24, sy - 140], [sx + 20, sy - 230], [sx - 60, sy - 370], [sx - 160, sy - 470]], wide = [34, 46, 74, 130, 180]; bold(() => r('O', T(neck, wide, 0, 1, false)), 6); for (const u of [.14, .24, .35, .46]) { const { p, t } = along(neck, u), w = mix(wide[Math.floor(u * 4)], wide[Math.floor(u * 4) + 1], u * 4 % 1) - 2; ink(O([[p[0] - t[1] * w, p[1] + t[0] * w], [p[0] - t[0] * w * .24, p[1] - t[1] * w * .24], [p[0] + t[1] * w, p[1] - t[0] * w]]), 5) }
  bold(() => at('collar', sx, sy - 74, 1, 0, () => { r('Y', Mirror([['M', 0, 14], ['C', 20, 14, 40, 10, 50, 0], ['C', 64, 12, 62, 24, 52, 34], ['C', 60, 56, 74, 66, 80, 84], ['C', 50, 102, 24, 104, 0, 104]])); ink(O('-52,34 0,46 52,34'), 5) }), 5)
  const X = 730, Y = 420, n = 10, rim = (a, q) => { const c = 12, u = 412 * cos(a) * q, v = 362 * sin(a) * q; return [X + u * cos(c) - v * sin(c), Y + u * sin(c) + v * cos(c)] }, throat = (a, q = 1) => [X + 52 + 74 * q * cos(a), Y + 50 + 66 * q * sin(a)], C = p => Object.assign([...p], { corner: true })
  const inner = (a, t) => { const p = rim(a, .84), q = throat(a), k = t ** 1.25; return [mix(q[0], p[0], k), mix(q[1], p[1], k)] }
  bold(() => each(n, i => { const a = i * 36 + 8, b = a + 36; r(i % 2 ? 'O' : 'R', B([C(rim(a, .84)), C(rim(a, 1)), rim(a + 7, 1.055), rim(a + 18, 1.09), rim(b - 7, 1.055), C(rim(b, 1)), C(rim(b, .84)), rim(b - 9, .89), rim(a + 18, .905), rim(a + 9, .89)])) }), 6)
  each(n, i => { const a = i * 36 + 8, b = a + 36; r(i % 2 ? 'R' : 'S', B([C(throat(a)), inner(a + 2, .35), inner(a + 1, .7), C(rim(a, .84)), rim(a + 9, .89), rim(a + 18, .905), rim(b - 9, .89), C(rim(b, .84)), inner(b + 1, .7), inner(b + 2, .35), C(throat(b)), throat(a + 18, 1.02)])); ink(O([inner(a + 19, .3), inner(a + 18.5, .55), inner(a + 18, .8)]), 4) })
  r('B', E(X + 52, Y + 50, 76, 68))
}),
]
