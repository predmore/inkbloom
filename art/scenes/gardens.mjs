import { ARC, ARCH, B, E, L, NG, O, P, PET, Q, RR, SEC, T, along, at, bg, bold, cloud, dot, each, ink, land, pen, pol, r, ripple, rnd, scene as page, short, star, wall, within } from '../kit.mjs'
// ---- the gardener's own tools: numbers, a camera, turned vessels, foliage and flowers
const D = Math.PI / 180, cos = a => Math.cos(a * D), sin = a => Math.sin(a * D), mix = (a, b, t) => a + (b - a) * t
const K = (x, y) => { const p = [x, y]; p.corner = true; return p }                  // a corner in a list of points
const soft = (...p) => O(p)
// The points of a shape, and points at equal distances along it: [x, y, the way there].
const trace = sh => { const o = []; for (const [c, ...v] of sh) { if (c === 'M' || c === 'L') o.push(v); else if (c === 'C') { const [x, y] = o.at(-1); for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; o.push([u ** 3 * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t ** 3 * v[4], u ** 3 * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t ** 3 * v[5]]) } } else o.push(o[0]) } return o.filter((p, i) => !i || Math.hypot(p[0] - o[i - 1][0], p[1] - o[i - 1][1]) > .01) }
const paces = (sh, step) => { const p = trace(sh), d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const n = Math.max(1, Math.round(d.at(-1) / step)), o = []; let k = 1; for (let i = 0; i <= n; i++) { const u = d.at(-1) * i / n; while (k < p.length - 1 && d[k] < u) k++; const [a, b] = [p[k - 1], p[k]], l = d[k] - d[k - 1], t = (u - d[k - 1]) / l; o.push([mix(a[0], b[0], t), mix(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l]) } return o }
const inside = (p, x, y) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w }
// Up to n points in a shape, no two nearer than gap, none nearer than edge to the outline.
const scatter = (sh, n, gap, edge = gap / 2) => { const p = trace(sh), xs = p.map(q => q[0]), ys = p.map(q => q[1]), o = []; for (let k = 0; k < n * 40 && o.length < n; k++) { const x = rnd(Math.min(...xs), Math.max(...xs)), y = rnd(Math.min(...ys), Math.max(...ys)); if (inside(p, x, y) && o.every(q => Math.hypot(q[0] - x, q[1] - y) > gap) && p.every(q => Math.hypot(q[0] - x, q[1] - y) > edge)) o.push([x, y]) } return o }
// One outline around shapes that overlap: a trunk and its limbs, a sleeve and its shoulder.
const UNION = (...list) => list.map(sh => { let p = trace(sh).slice(0, -1); if (p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1] }, 0) < 0) p.reverse(); return p }).reduce((A, C, turn) => {
  C = C.map(([x, y], i) => [x + .013 + (i % 7) * .0021 + turn * .003, y + .017 + (i % 5) * .0017]); const parts = [], key = p => Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50)
  for (const [a, b] of [[A, C], [C, A]]) for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], x = q[0] - p[0], y = q[1] - p[1], cut = [0, 1]
    for (let j = 0; j < b.length; j++) { const c = b[j], e = b[(j + 1) % b.length], u = e[0] - c[0], v = e[1] - c[1], n = x * v - y * u; if (Math.abs(n) < 1e-9) continue; const t = ((c[0] - p[0]) * v - (c[1] - p[1]) * u) / n, w = ((c[0] - p[0]) * y - (c[1] - p[1]) * x) / n; if (t > 0 && t < 1 && w >= 0 && w < 1) cut.push(t) }
    cut.sort((m, n) => m - n); for (let k = 0; k + 1 < cut.length; k++) { const at = t => [p[0] + t * x, p[1] + t * y], m = at((cut[k] + cut[k + 1]) / 2); if (cut[k + 1] - cut[k] > 1e-9 && !inside(b, ...m)) parts.push([at(cut[k]), at(cut[k + 1])]) } }
  const from = new Map(); for (const e of parts) { const k = key(e[0]); from.has(k) ? from.get(k).push(e) : from.set(k, [e]) }
  let best = []; for (const e of parts) if (!e.used) { const o = []; let c = e; while (c && !c.used) { c.used = true; o.push(c[0]); c = (from.get(key(c[1])) || []).find(n => !n.used) } if (o.length > best.length) best = o } return best }).map((p, i) => [i ? 'L' : 'M', ...p]).concat([['Z']])
// A camera at (ex, ey, ez) that looks along +z, turned right by yaw and up by pitch. cam(x, y, z) is a spot on the page.
// cam.sub(x, y, z, turn) is the same camera for a thing that has its own axes there.
function camera(ex, ey, ez, yaw, pitch, f, cx = 750, cy = 750) {
  const q = (x, y, z) => { x -= ex; y -= ey; z -= ez; const a = x * cos(yaw) - z * sin(yaw), b = x * sin(yaw) + z * cos(yaw), w = b * cos(pitch) + y * sin(pitch), v = y * cos(pitch) - b * sin(pitch); return [cx + f * a / w, cy - f * v / w] }
  const own = (q, eye) => { q.eye = eye; q.sub = (x, y, z, t = 0) => { const dx = eye[0] - x, dz = eye[2] - z; return own((u, v, w) => q(x + u * cos(t) + w * sin(t), y + v, z - u * sin(t) + w * cos(t)), [dx * cos(t) - dz * sin(t), eye[1] - y, dx * sin(t) + dz * cos(t)]) }; return q }
  return own(q, [ex, ey, ez])
}
const face = (c, cam, pts, w) => r(c, P(pts.map(p => cam(...p))), w)
const line3 = (cam, pts, w = 4) => ink(L(pts.map(p => cam(...p))), w)
// A box: its faces that can be seen, colors front (and back), sides, top (and bottom).
const box = (cam, x0, y0, z0, x1, y1, z1, c, c2 = c, c3 = c, w) => { const [x, y, z] = cam.eye
  if (y > y1) face(c3, cam, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], w); if (y < y0) face(c3, cam, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], w)
  if (x < x0) face(c2, cam, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], w); if (x > x1) face(c2, cam, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], w)
  if (z < z0) face(c, cam, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], w); if (z > z1) face(c, cam, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], w) }
// A circle in space: `flat` lies, `x` stands across the x axis (a wheel that rolls along z), `z` across the z axis.
const RING = (cam, x, y, z, q, way = 'flat', a0 = 0, a1 = 360, n = 20) => Array.from({ length: a1 - a0 === 360 ? n : n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, u = q * cos(a), v = q * sin(a); return way === 'flat' ? cam(x + u, y, z + v) : way === 'x' ? cam(x, y + v, z + u) : cam(x + u, y + v, z) })
// Joints of a wall: f(u, v) maps the unit square to the page. Every brick is an area; `skip` leaves joints out for a calm wall.
const courses = (f, rows, cols, w = 4, rough = 0) => { const n = 8; for (let j = 1; j < rows; j++) ink(rough ? soft(...Array.from({ length: n + 1 }, (_, i) => f(i / n, (j + (i % n ? rnd(-rough, rough) : 0)) / rows))) : L(Array.from({ length: n + 1 }, (_, i) => f(i / n, j / rows))), w)
  for (let j = 0; j < rows; j++) for (let i = j % 2 ? 0 : 1; i < cols + (j % 2); i++) { const u = (i + (j % 2 ? .5 : 0) + (rough ? rnd(-.22, .22) : 0)) / cols; if (u > .03 && u < .97) ink(L([f(u, j / rows), f(u + (rough ? rnd(-.1, .1) / cols : 0), (j + 1) / rows)]), w) } }
// ---- turned vessels: prof lists [radius, height above the foot] from the top down ("true" as third makes a corner), k is
// how round the circles look from above.
const half = (x, y, a, b, back) => { const k = .5523, s = back ? -1 : 1; return [['C', x + a * s, y + b * s * k, x + a * k * s, y + b * s, x, y + b * s], ['C', x - a * k * s, y + b * s, x - a * s, y + b * s * k, x - a * s, y]] }
const TURN = (x, y, prof, k) => { const right = prof.map(([q, h, c]) => c ? K(x + q, y - h) : [x + q, y - h]), left = prof.map(([q, h, c]) => c ? K(x - q, y - h) : [x - q, y - h]).reverse(), [q0, h0] = prof[0], [q1, h1] = prof.at(-1)
  const up = half(x, y - h0, q0, q0 * k).map(([o, ...v]) => v), top = [['C', 2 * x - up[0][0], up[0][1], 2 * x - up[0][2], up[0][3], x, y - h0 + q0 * k], ['C', x + q0 * .5523, y - h0 + q0 * k, x + q0, y - h0 + q0 * k * .5523, x + q0, y - h0]]
  return [...O(right), ...half(x, y - h1, q1, q1 * k), ...O(left).slice(1), ...top, ['Z']] }
const turned = (c, x, y, prof, k, w) => r(c, TURN(x, y, prof, k), w)
const hoop = (x, y, q, k, w = 4) => ink([['M', x + q, y], ...half(x, y, q, q * k)], w)      // the front half of a circle around it
// A clay pot with a rim, x, y the middle of its foot; returns the height of its rim.
function clay(x, y, w, h, c = 'O', c2 = c, { k = .2, soil = 'B', taper = .68, rim = .2 } = {}) {
  const a = w / 2, t = a * taper, b = a * .88, z = h * (1 - rim)
  turned(c, x, y, [[b, z, true], [t, 0, true]], k); turned(c2, x, y, [[a, h, true], [a * .97, z, true]], k); r(c2, E(x, y - h, a, a * k)); r(soil, E(x, y - h + 2, a * .84, a * .8 * k)); return y - h
}
// The pots of the potting shed, all built alike: the rim is one area from the back of its outer ellipse down to its lower edge, the soil an ellipse inside it.
const RIM = (x, y, a, h, k, b = a * .97) => [['M', x - a, y], ...half(x, y, a, a * k, true), ['L', x + b, y + h], ...half(x, y + h, b, b * k), ['Z']]
const MOUTH = (x, y, a, k, lip = 17) => E(x, y + 3, a - lip, a * k - 12)
// What grows or stands in such a mouth: cut off along the front edge of the ellipse x, y, a, b.
const risen = (x, y, a, b, draw) => within([['M', x + a, y], ...half(x, y, a, b), ['L', x - a, y - 2], ['L', x - a - 400, y - 60], ['L', x - a - 400, y - 900], ['L', x + a + 400, y - 900], ['L', x + a + 400, y - 60], ['L', x + a, y - 2], ['Z']], draw)
// ---- foliage
// An outline of round lobes: crowns of trees, bushes, hedges. Between two corners that start with a corner marked "_" it stays plain.
const LOBES = (t, step = 90, h = 30, closed = true) => { const p = paces(closed ? B(t) : O(t), step), a = p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1] }, 0), side = closed ? a < 0 ? -1 : 1 : 1, o = [['M', p[0][0], p[0][1]]]
  for (let i = 1; i < p.length; i++) { const [x, y] = p[i - 1], [u, v] = p[i], l = Math.hypot(u - x, v - y) || 1, dx = (u - x) / l, dy = (v - y) / l, q = h * [1, .74, 1.18, .86, 1.05][i % 5] * 1.33 * side, e = l * .16; o.push(['C', x + dy * q - dx * e, y - dx * q - dy * e, u + dy * q + dx * e, v - dx * q + dy * e, u, v]) }
  return closed ? [...o, ['Z']] : o }
// A crown with little leaf bows in it.
const bows = (x, y, q, n = 3, a = 0) => ink(LOBES([[x - q * cos(a), y - q * sin(a)], [x, y - q * .16], [x + q * cos(a), y + q * sin(a)]], 2 * q / n, q * .8 / n, false), 4)
const crown = (c, t, step = 90, h = 30, n = 8, q = 46) => { const sh = LOBES(t, step, h); r(c, sh); for (const [x, y] of scatter(sh, n, q * 2.5, q * 1.15)) bows(x, y, q, 2 + Math.round(rnd()), rnd(-24, 24)) }
// A leaf from x, y towards a, bent sideways by b (part of its length), with teeth and veins.
const hw = t => Math.sin(Math.PI * t ** .78) ** .9 * (1 - .12 * t)
const rib = (x, y, a, l, b, t, off = 0) => { const u = l * t, v = b * l * t * t, z = Math.hypot(1, 2 * b * t), nx = -2 * b * t / z, ny = 1 / z, X = u + nx * off, Y = v + ny * off; return [x + X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a)] }
const LEAF = (x, y, a, l, w = l * .45, b = 0, teeth = 0) => { const n = teeth || 6, one = s => Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n; return teeth ? [K(...rib(x, y, a, l, b, t, s * w / 2 * hw(t) * 1.06)), rib(x, y, a, l, b, t + .25 / n, s * w / 2 * hw(t + .25 / n) * .93)] : [rib(x, y, a, l, b, t, s * w / 2 * hw(t))] }); return B([K(x, y), ...one(1).flat(), K(...rib(x, y, a, l, b, 1)), ...one(-1).map(q => q.reverse()).reverse().flat()]) }
const lf = (c, x, y, a, l, w = l * .45, { b = 0, teeth = 0, veins = w > 105 ? 3 : 0, w0 = 4, plain = false } = {}) => { r(c, LEAF(x, y, a, l, w, b, teeth)); if (w < 44 || plain) return; const e = w < 66 ? .42 : .86; ink(soft(rib(x, y, a, l, b, .02), rib(x, y, a, l, b, e / 2), rib(x, y, a, l, b, e)), w < 66 ? 4 : 5); for (let i = 0; i < veins; i++) { const t = .2 + i * .56 / veins; for (const s of [1, -1]) ink(L([rib(x, y, a, l, b, t), rib(x, y, a, l, b, t + .15, s * w / 2 * hw(t + .15) * .7)]), w0) } }
// A leaf of the oak, its stalk at x, y; veins only where there is room.
const oakleaf = (c, x, y, a, l, wide = 1) => at('oak', x, y, [l / 100, l / 100 * wide], a, () => { r(c, B('0,-2! 12,-5 20,-20 33,-23 39,-11 47,-31 61,-32 65,-15 74,-26 87,-21 87,-9 101,0! 87,9 87,21 74,26 65,15 61,32 47,31 39,11 33,23 20,20 12,5 0,2!')); ink(L('4,0 82,0'), 4); if (l > 170) for (const s of [-1, 1]) { ink(L([[22, 0], [31, s * 13]]), 4); ink(L([[42, 0], [54, s * 20]]), 4); ink(L([[64, 0], [75, s * 15]]), 4) } })
// A leaf of ivy, its stalk at x, y.
const ivy = (c, x, y, q, a = 90) => at('ivy', x, y, q / 100, a, () => { r(c, B('0,0! -14,-24 0,-54! 24,-40 38,-30! 54,-42 74,-50! 74,-28 84,-14 108,0! 84,14 74,28 74,50! 54,42 38,30! 24,40 0,54! -14,24')); if (q < 118) { ink(L('0,0 34,0'), 4); ink(L('56,0 74,0'), 4); return } ink(L('0,0 78,0'), 4); for (const f of [-1, 1]) { ink(L([[10, 0], [14, f * 32]]), 4); ink(L([[30, 0], [58, f * 32]]), 4) } })
// A stem with leaves to both sides, in turn.
const stem = (t, w = 8) => ink(O(t), w)
const leafy = (c, t, n, l, w, { from = .1, to = .94, turn = 50, c2 = c, b = 0, veins, teeth = 0, wide = 8, both = false, less = .4, tip = true } = {}) => { stem(t, wide); const way = paces(O(t), 6), at1 = u => way[Math.round(u * (way.length - 1))]; for (let i = 0; i < n; i++) { const u = mix(from, to, n > 1 ? i / (n - 1) : 0), [x, y, dx, dy] = at1(u), a = Math.atan2(dy, dx) / D, q = 1 - less * u; for (const s of both ? [1, -1] : [i % 2 ? 1 : -1]) lf(i % 2 ? c2 : c, x, y, a + s * turn, l * q, w * q, { b: b * s, veins, teeth }) } if (tip) { const [x, y, dx, dy] = way.at(-1); lf(c, x, y, Math.atan2(dy, dx) / D, l * (1 - less), w * (1 - less), { veins, teeth }) } }
// A tuft of grass as one area, x, y the middle of its foot.
const GRASS = (x, y, w, h, n = 6, lean = 0) => { const o = [['M', x - w / 2, y]]; let px = x - w / 2; for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, tall = h * (1 - 1.1 * u * u * 1.6) * [1, .72, .9, .64, .96, .8][i % 6], tx = x + u * w * 2.1 + lean * tall, nx = x - w / 2 + (i + 1) * w / n, ty = y - tall, vy = i === n - 1 ? y : y - h * (.22 + .1 * (i % 2)); o.push(['C', px + (tx - px) * .12, y - tall * .5, tx - (tx - px) * .4, ty + tall * .28, tx, ty], ['C', tx - (tx - nx) * .2, ty + tall * .34, nx + (tx - nx) * .22, vy - tall * .2, nx, vy]); px = nx } return [...o, ['Z']] }
const grass = (c, x, y, w, h, n = 6, lean = 0) => r(c, GRASS(x, y, w, h, n, lean))
// Blades of long leaves (iris, daylily, reeds) from one foot, back to front.
const spears = (c, c2, x, y, list, w = 34) => list.forEach(([a, l, b = 0], i) => lf(i % 2 ? c2 : c, x + (i - list.length / 2) * w * .34, y, a, l, w, { b, veins: 0 }))
// A fern: one area whose edge is leaflets, along the points.
const frond = (c, t, w, n = 11) => { const way = paces(O(t), 5), at1 = u => way[Math.min(way.length - 1, Math.round(u * (way.length - 1)))], R = [], L1 = []; for (let i = 0; i < n; i++) { const u = i / n, v = (i + .8) / n, [x, y] = at1(u), [ex, ey, dx, dy] = at1(Math.min(1, u + .06)), q = w / 2 * Math.sin(Math.PI * (.2 + .8 * (1 - u) ** .8)) ** .8 * (1 - .5 * u), [bx, by] = at1(v); for (const [o, s] of [[R, 1], [L1, -1]]) { const tx = ex - dy * q * s + dx * q * .5, ty = ey + dx * q * s + dy * q * .5; o.push([K(x - dy * q * .26 * s, y + dx * q * .26 * s), [mix(x, tx, .55) - dx * q * .1 - dy * q * .1 * s, mix(y, ty, .55) - dy * q * .1 + dx * q * .1 * s], K(tx, ty), [mix(bx, tx, .55) + dx * q * .12, mix(by, ty, .55) + dy * q * .12], K(bx - dy * q * .26 * s, by + dx * q * .26 * s)]) } }
  const e = way.at(-1); r(c, B([...R.flat(), K(e[0] + e[2] * 14, e[1] + e[3] * 14), ...L1.flat().reverse()])); const v = way.slice(0, Math.round(way.length * .5)); ink(O([v[0], v[v.length >> 1], v.at(-1)].map(p => p.slice(0, 2))), 4) }
// A feathery plume of small lobes (carrot tops, dill) and a twig of upward needles (rosemary), each one area.
const plume = (c, x, y, a, l, w, b = 0, step = 40, h = 12) => { r(c, LOBES(trace(LEAF(x, y, a, l, w, b)).slice(0, -1), step, h)); ink(soft(rib(x, y, a, l, b, .06), rib(x, y, a, l, b, .4), rib(x, y, a, l, b, .74)), 4) }
const twig = (c, x, y, a, l, w, b = 0, n = 6) => { const one = s => Array.from({ length: n }, (_, i) => { const t = (i + .1) / n, q = w / 2 * (1 - .45 * t) * (i ? 1 : .8); return [K(...rib(x, y, a, l, b, t, s * q * .46)), K(...rib(x, y, a, l, b, Math.min(.97, t + 1.15 / n), s * q))] }).flat(); r(c, B([...one(1), K(...rib(x, y, a, l, b, 1.06)), ...one(-1).reverse()])) }
// ---- blossoms, each an area (or a few) with drawn petals, so that nothing falls out where they crowd
const at2 = (q, a) => [q * cos(a), q * sin(a)]
const PETALS = (n, v, q, kind = 'round', t = 0) => { const g = 180 / n, o = []; for (let i = 0; i < n; i++) { const a = t + i * 360 / n, m = q * (1 + (i * 7 % 5 - 2) * .012); if (!i) o.push(['M', ...at2(v, a - g)]); const c1 = s => at2(mix(v, m, .7), a + s * g * (kind === 'point' ? 1.02 : 1.12))
  if (kind === 'point') o.push(['C', ...c1(-1), ...at2(m * .9, a - g * .34), ...at2(m, a)], ['C', ...at2(m * .9, a + g * .34), ...c1(1), ...at2(v, a + g)])
  else if (kind === 'notch') o.push(['C', ...c1(-1), ...at2(m * 1.06, a - g * .8), ...at2(m, a - g * .3)], ['C', ...at2(m * .98, a - g * .18), ...at2(m * .95, a - g * .1), ...at2(m * .92, a)], ['C', ...at2(m * .95, a + g * .1), ...at2(m * .98, a + g * .18), ...at2(m, a + g * .3)], ['C', ...at2(m * 1.06, a + g * .8), ...c1(1), ...at2(v, a + g)])
  else o.push(['C', ...c1(-1), ...at2(m / cos(Math.min(50, g * .6)), a - g * .6), ...at2(m, a)], ['C', ...at2(m / cos(Math.min(50, g * .6)), a + g * .6), ...c1(1), ...at2(v, a + g)]) } return [...o, ['Z']] }
// bloom: n petals, valley v (part of the radius), kind; `lines` strokes on each petal; a second row in color c2 behind; the heart.
const bloom = (x, y, q, c, hc = 'Y', { n = 8, v = .55, kind = 'round', heart = .26, tilt = 1, a = 0, t = -90, back = 0, lines = 1, seeds = true, ring = false } = {}) => (n = Math.max(5, Math.min(n, Math.floor(.2 * v * q * Math.sqrt(tilt))))) && at('bloom', x, y, [q / 100, q / 100 * tilt], a, () => {
  if (back) { r(back, PETALS(n, 70, 104, kind, t + 180 / n)); }
  const s = back ? 86 : 100; r(c, PETALS(n, s * v, s, kind, t)); const h = heart * 100
  const tiny = ring || q * tilt < 52; each(n, i => { const e = t + (i + .5) * 360 / n, m = t + i * 360 / n; ink(L([at2(ring ? s * v * .93 : tiny ? s * v * .76 : h * .8, e), at2(s * v, e)]), tiny ? 4 : 5); if (lines && q * Math.sqrt(tilt) * v > n * 5.4 && q * tilt > 56) each(lines, k => { const o = lines > 1 ? (k / (lines - 1) - .5) * 150 / n : 0; ink(L([at2(h * 1.25, m + o * .7), at2(s * (.66 - Math.abs(o) * .002), m + o)]), 4) }) })
  if (q * tilt * heart < 9) dot(0, 0, h * .6); else if (q * tilt * heart < 15) ink(E(0, 0, h), 4); else r(hc, E(0, 0, h)); if (seeds && q * tilt * heart > 22) { if (q * heart > 62) ink(E(0, 0, h * .56), 4); each(9, i => ink(L([at2(h * .7, i * 40), at2(h * .72, i * 40 + 3)]), 5)) } })
// A garden rose: 0 open and seen from the front, 1 half open from the side, 2 a bud with sepals (its foot at 0, 60).
const garden = (x, y, q, c = 'R', c2 = 'P', v = 0, a = 0) => at('rose', x, y, q / 100, a, () => {
  if (v === 0) {
    r(c, B('-74,-46 -68,-94 -18,-120 22,-106 66,-102 88,-56 60,-10 -50,-10')); r(c2, B('-52,-70! -92,-66 -112,-22 -98,22 -60,40 -20,10')); r(c2, B('56,-70! 98,-58 112,-8 92,34 56,44 20,10'))
    r(c, B('-98,14! -100,62 -62,96 -14,98 14,70 0,20')); r(c, B('98,16! 98,66 58,102 6,98 -8,66 10,20'))
    r(c2, B('-66,-22! -76,20 -46,60 2,72 50,56 74,18 64,-26! 40,-64 -36,-66')); r(c, B('-60,-28! -44,-62 0,-74 46,-60 60,-26! 40,4 0,14 -40,4'))
    ink(O('-60,-28 -34,8 4,26 40,54'), 5); ink(O('62,-26 48,6 20,30'), 5); r(c2, B('-36,-32 -20,-54 14,-56 36,-36 26,-12 0,-4 -26,-12')); ink(O('-34,-30 -14,-18 14,-20 24,-36 8,-46 -10,-40 -6,-30 6,-31'), 5)
    ink(O('-96,-36 -95,-16 -88,0'), 4); ink(O('97,-32 96,-14 90,-1'), 4); ink(O('-78,66 -54,80 -26,80'), 4); ink(O('80,66 58,84 30,86'), 4)
  } else if (v === 1) {
    r('G', B('-16,70! -60,86 -84,62! -50,56 -30,40! 30,40! 52,56 86,60! 60,88 16,70! 10,92 -10,92')); r(c2, B('-50,-40 -30,-84 10,-92 46,-72 54,-30 0,0'))
    r(c, B('-60,-52! -92,-20 -84,32 -40,70 0,74! -20,20')); r(c, B('62,-50! 94,-16 84,36 40,70 -4,74! 20,20')); r(c2, B('-56,-46! -20,-34 20,-34 58,-48! 60,10 34,56 0,74 -34,56 -60,10'))
    ink(O('-56,-46 -30,0 8,30 30,58'), 5); ink(O('58,-48 44,-8 14,20'), 5); ink(O('-26,-60 0,-70 24,-58 14,-44 -8,-46'), 5); ink(O('-78,-18 -77,4 -71,22'), 4); ink(O('79,-14 77,6 71,22'), 4)
  } else {
    r(c, B('0,-92! 40,-44 40,20 0,54 -40,20 -40,-44')); ink(O('0,-92 18,-40 6,10 -20,42'), 5); ink(O('-30,-52 -10,-30 10,-2'), 4); r('G', B('0,64! -34,52 -46,16 -52,-30! -26,2 -10,24 0,-6! 12,24 28,2 52,-30! 46,16 34,52'))
  } })
// A tulip on its stem end (0 closed, 1 opening), its foot at x, y.
const cupflower = (x, y, q, c, c2 = c, a = 0, v = 0) => at('cup', x, y, q / 100, a, () => { if (v) { r(c2, B('-30,-60! -44,-120 -34,-172! 0,-140 34,-172! 44,-120 30,-60!')); r(c, B('0,0! -58,-14 -74,-80 -84,-150! -46,-128 -14,-80 4,-10!')); r(c, B('0,0! 58,-14 74,-80 84,-150! 46,-128 14,-80 -4,-10!')); r(c2, B('0,2! -34,-24 -36,-84 0,-136! 36,-84 34,-24')) } else { r(c2, B('-44,-60! -40,-130 -18,-164! 0,-140 18,-164! 40,-130 44,-60!')); r(c, B('0,0! -52,-12 -70,-70 -46,-152! -12,-104 2,-40!')); r(c, B('0,0! 52,-12 70,-70 46,-152! 12,-104 -2,-40!')); r(c2, B('0,2! -30,-20 -34,-74 0,-132! 34,-74 30,-20')) } ink(L('0,-14 0,-84'), 4) })
// Lavender: x, y the foot, h the height, lean the shift of the tip.
const lav = (x, y, h, c = 'L', c2 = 'P', lean = 0, n = 6, q = 1) => at('lav', x, y, 1, 0, () => { const p = u => [lean * u * u, -h * u], a = Math.atan2(lean, h) / D; stem([p(0), p(.5), p(.98)], 6); const top = Math.min(.62, n * 34 * q / h); for (let i = 0; i < n; i++) { const [u, v] = p(1 - top + top * i / n), k = q * (1 - .42 * i / n); at('w', u, v, k, a, () => r(i % 2 ? c2 : c, B('0,14! -26,14 -44,-6 -34,-30! -18,-22 -12,-36 0,-48! 12,-36 18,-22 34,-30! 44,-6 26,14'))) } const [u, v] = p(1); at('w', u, v, q, a, () => r(c, B('0,20! -20,8 -14,-22 0,-40! 14,-22 20,8'))) })
// A round head of small florets, one area with the florets drawn in it: hydrangea, geranium (n 5), phlox.
const puff = (x, y, q, c, { c2 = c === 'P' ? 'L' : 'P', n = 4, f = .31, tilt = 1, turn = 0, fine = false, out = .7, eye = true, marks = 6 } = {}) => { if (fine) f = 21 / q; const ring = k => Array.from({ length: 12 }, (_, i) => [x + k * cos(i * 30), y + k * tilt * sin(i * 30)]), sh = LOBES(ring(q), q < 62 ? q * .62 : q * .42, q * .1); r(c, sh); if (q < 46) { for (let i = 0; i < 7; i++) ink(L([[x + q * .62 * cos(i * 51), y + q * tilt * .62 * sin(i * 51)], [x + q * .9 * cos(i * 51), y + q * tilt * .9 * sin(i * 51)]]), 4); return } if (q < 62) { for (const [u, v] of [[-.42, -.3], [.36, -.36], [0, .1], [-.4, .42], [.44, .34]]) ink(O([[x + q * u - q * .14, y + q * v * tilt], [x + q * u, y + q * v * tilt - q * .14], [x + q * u + q * .14, y + q * v * tilt]]), 4); return }
  within(B(ring(q * .97)), () => { for (const [m, d, o] of [[1, 0, 0], [5, out / f, 10]]) for (let i = 0; i < m; i++) at('floret', x + q * f * d * cos(o + turn + i * 360 / m), y + q * f * d * tilt * sin(o + turn + i * 360 / m), [q * f / 100, q * f * tilt / 100], i * 47 + m * 13, () => { r(c2, PETALS(n, 58, 100, 'round', 0), 5); if (eye) dot(0, 0, 8) }); for (let i = 0; i < marks; i++) { const e = (marks === 6 ? 40 : 46) + turn + i * 360 / marks; ink(L([[x + q * .8 * cos(e), y + q * tilt * .8 * sin(e)], [x + q * .97 * cos(e), y + q * tilt * .97 * sin(e)]]), 4) } }) }
// ---- small things
const grassTicks = (list, w = 4) => { for (const [x, y, k = 1] of list) ink([...O([[x - 22 * k, y - 22 * k], [x - 12 * k, y - 10 * k], [x - 8 * k, y]]), ...O([[x, y - 36 * k], [x + 1, y - 16 * k], [x, y]]), ...O([[x + 24 * k, y - 26 * k], [x + 12 * k, y - 14 * k], [x + 8 * k, y]])], w) }
// ---- more tools: vines whose leaves hang on stalks, a robin, bees, sprays, masses of leaves
// A point of a way (0 to 1) and its direction in degrees.
const spot = (t, u) => { const w = paces(O(t), 5), [x, y, dx, dy] = w[Math.max(0, Math.min(w.length - 1, Math.round(u * (w.length - 1))))]; return [x, y, Math.atan2(dy, dx) / D] }
// Lavender with fewer, fuller whorls: x, y the foot, h the height, lean the shift of the tip.
const spike = (x, y, h, c = 'L', c2 = 'P', lean = 0, n = 4, q = 1) => at('spike', x, y, 1, 0, () => { const p = u => [lean * u * u, -h * u], a = Math.atan2(lean, h) / D, top = 46 * q * n / h; stem([p(0), p(.5), p(.98)], 7); for (let i = 0; i < n; i++) { const [u, v] = p(1 - top + top * i / n), k = q * (1 - .26 * i / n); at('w', u, v, k, a, () => r(i % 2 ? c2 : c, B('0,16! -28,16 -48,-6 -36,-34! -20,-28 -12,-44 0,-58! 12,-44 20,-28 36,-34! 48,-6 28,16'))) } const [u, v] = p(1); at('w', u, v, q, a, () => r(c, B('0,20! -26,8 -20,-26 0,-52! 20,-26 26,8'))) })
// Grass that grows out of the ground: the blades as lines, open at the foot.
const sward = (list, w = 7) => { for (const [x, y, a, h, n = 5, lean = 0] of list) ink(GRASS(x, y, a, h, n, lean).slice(0, -1), w) }
// Roses for a climber, their foot at 0, 60: seen from the side, and a bud that shows its color between the sepals.
const bud = (x, y, q, c = 'R', a = 0) => at('bud', x, y, q / 100, a, () => { r(c, B('0,-100! 46,-52 48,16 0,60 -48,16 -46,-52')); ink(O('0,-100 14,-50 -4,-6'), 5); r('G', B('0,66! -46,52 -62,6 -56,-34! -24,-2 0,24! 24,-2 56,-34! 62,6 46,52')) })
// A songbird that looks left, its feet at 0, 0: round breast, folded wing, a long notched tail.
const robin = (x, y, k, f = 1, { c = 'B', breast = 'O', wing = 'S', turn = 0, beak = 1, sit = false } = {}) => at('robin', x, y, [k * f, k], turn, () => {
  if (!sit) for (const u of [-20, 20]) { ink(L([[u + 6, -40], [u, -8]]), 8); for (const [a, b] of [[-24, 4], [-6, 9], [16, 5]]) ink(L([[u, -8], [u + a, b]]), 7) }
  r(wing, B('78,-104! 150,-86 224,-50 300,2! 266,6 250,30! 186,2 120,-26 62,-44!')); ink(O('180,-42 214,-22 252,6'), 4)
  { const m = Math.max(1, 1 / k) * beak, p = (x, y) => K(-80 + x * m, -163 + y * m), s = (x, y) => [-80 + x * m, -163 + y * m]; r('Y', B([p(4, -27), s(-28, -19), p(-58, 3), s(-28, 17), p(0, 27)])) }
  const body = B('-96,-160 -84,-200 -44,-216 -6,-204 18,-172 60,-138 100,-96 104,-60 72,-36 20,-26 -40,-34 -84,-70 -100,-118'); r(c, body); within(body, () => r(breast, B('-130,-176! -70,-176 -44,-150 -40,-116 -18,-74 10,-44 30,0! -130,0!'))); ink(body, 6)
  r(wing, B('-10,-138! 34,-146 84,-112 122,-72 170,-34! 120,-40 60,-46 14,-66 -14,-100')); ink(O('10,-138 12,-112 34,-102 48,-118 62,-100 80,-92 92,-106'), 4); ink(O('10,-86 60,-68 120,-50'), 4); ink(O('60,-90 104,-68 146,-46'), 4)
  for (const [u, v] of [[-66, -124], [-48, -98], [-72, -92], [-28, -72], [-50, -64], [-8, -50]]) ink(O([[u - 9, v - 6], [u, v + 3], [u + 9, v - 6]]), 4)
  dot(-60, -176, 10, 11); ink(E(-60, -176, 17, 18), 3)
})
// A trailing shoot of ivy: a stem one can see, leaves on stalks to both sides, small towards the tip.
const trail = (t, n, q, c = 'G', c2 = 'M', from = .12, wide = 9) => { stem(t, wide); each(n, i => { const [x, y, a] = spot(t, mix(from, 1, n > 1 ? i / (n - 1) : 1)), last = i === n - 1, s = i % 2 ? 1 : -1, k = Math.max(66, q * (1.08 - .3 * i / n) * [1, .88, 1.1][i % 3]), b = last ? a : a + s * [58, 72, 50][i % 3], d = last ? 0 : k * .3, p = [x + d * cos(b), y + d * sin(b)]; if (!last) ink(L([[x, y], p]), 7); ivy(i % 3 ? c : c2, ...p, k, b + s * 6) }) }
// tidy(page): the builder leaves out an area of which too little can be seen, but not the lines drawn on it (veins, folds).
// Here an area that is mostly hidden goes with its lines, one that is just small stays as a drawn outline, and crumbs of
// lines that peep out from behind something go too.
function tidy(d) {
  const S = 5, N = 300, own = new Int32Array(N * N), top = new Int32Array(N * N), far = new Float32Array(N * N), INK = -2, clip = v => Math.max(0, Math.min(N - 1, v))
  const loops = sh => { const o = []; for (const c of sh) { if (c[0] === 'M') o.push([]); o.at(-1).push(c) } return o.map(q => ({ p: trace(q.filter(c => c[0] !== 'Z')), shut: q.at(-1)[0] === 'Z' })) }
  const all = d.items.map(it => { const l = loops(it.shape), way = []; for (const { p, shut } of l) for (let i = 0; i + (shut ? 0 : 1) < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) way.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]) } return { it, l, way } })
  let live = all
  for (let round = 0; round < 6; round++) {
    own.fill(-1); top.fill(-1); const whole = new Map(), gone = new Set(), host = new Map()
    live.forEach(({ it, l, way }, z) => {
      if (!it.id && !it.around && way.length) { const n = new Map(); for (const [x, y] of way) { const i = Math.floor(x / S), j = Math.floor(y / S); if (i >= 0 && j >= 0 && i < N && j < N) for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = top[clip(j + v) * N + clip(i + u)]; if (o >= 0) { n.set(o, (n.get(o) || 0) + 1); break } } } const best = [...n].sort((a, b) => b[1] - a[1])[0]; if (best && best[1] > way.length * .55) host.set(z, best[0]) }
      if (it.id || it.fill) { const rows = new Map(); for (const { p } of l) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (a[1] === b[1]) continue; const [u, v, s] = a[1] < b[1] ? [a, b, 1] : [b, a, -1]; for (let j = Math.max(0, Math.ceil(u[1] / S - .5)); j < N && (j + .5) * S < v[1]; j++) { if (!rows.has(j)) rows.set(j, []); rows.get(j).push([u[0] + ((j + .5) * S - u[1]) * (v[0] - u[0]) / (v[1] - u[1]), s]) } }
        for (const [j, r] of rows) { r.sort((a, b) => a[0] - b[0]); let w = 0; for (let k = 0; k + 1 < r.length; k++) if (w += r[k][1]) for (let i = Math.max(0, Math.ceil(r[k][0] / S - .5)); i < N && (i + .5) * S < r[k + 1][0]; i++) { own[j * N + i] = it.id ? z : INK; if (it.id) { top[j * N + i] = z; whole.set(z, (whole.get(z) || 0) + 1) } } } }
      const h = (it.w || 0) / 2 + 1; for (const [x, y] of way) { const a = Math.ceil((x - h) / S - .5), b = Math.floor((x + h) / S - .5), c = Math.ceil((y - h) / S - .5), e = Math.floor((y + h) / S - .5); for (let j = Math.max(0, c); j <= e && j < N; j++) for (let i = Math.max(0, a); i <= b && i < N; i++) own[j * N + i] = INK - 1 - z }
    })
    const seen = new Map(), lines = new Map(); const shown = new Map(); for (let c = 0; c < N * N; c++) { if (top[c] >= 0) shown.set(top[c], (shown.get(top[c]) || 0) + 1); if (own[c] < INK) { const z = INK - 1 - own[c]; lines.set(z, (lines.get(z) || 0) + 1) } }
    const get = (i, j, o) => i < 0 || j < 0 || i >= N || j >= N ? 0 : own[j * N + i] === o ? far[j * N + i] : 0
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = j * N + i, o = own[c]; far[c] = o < 0 ? 0 : Math.min(get(i - 1, j, o) + 1, get(i, j - 1, o) + 1, get(i - 1, j - 1, o) + 1.41, get(i + 1, j - 1, o) + 1.41) }
    for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const c = j * N + i, o = own[c]; if (o < 0) continue; far[c] = Math.min(far[c], get(i + 1, j, o) + 1, get(i, j + 1, o) + 1, get(i + 1, j + 1, o) + 1.41, get(i - 1, j + 1, o) + 1.41); if (far[c] > (seen.get(o) || 0)) seen.set(o, far[c]) }
    const out = new Set(); let drawn = false; live = live.map((q, z) => { if (!q.it.id || (seen.get(z) || 0) >= 2.4) return q; if ((shown.get(z) || 0) < (whole.get(z) || 0) * .5 || !whole.get(z)) { out.add(z); gone.add(q.it.id); return q } drawn = true; return { ...q, it: { shape: q.it.shape, w: q.it.w, fill: false }, was: q.it.id } })
    const was = new Set(live.filter(q => q.was).map(q => q.was))
    live.forEach(({ it, way }, z) => { if (it.around && gone.has(it.around)) out.add(z); else if (it.around && was.has(it.around)) out.add(z); else if (!it.id && !it.around && !it.fill && (out.has(host.get(z)) || way.length > 5 && (lines.get(z) || 0) < 4)) out.add(z) })
    if (!out.size && !drawn) break; live = live.filter((_, z) => !out.has(z))
  }
  d.items = live.map(q => q.it); return d
}
// Pages finished before are left as they were.
const DONE = ['rosearbor', 'wateringcan', 'wheelbarrow', 'bonsai'], scene = (id, title, draw) => { const d = page(id, title, draw); return DONE.includes(id) ? d : tidy(d) }
// A frond of fern: one area, broad round-tipped leaflets to both sides of a midrib, along the points.
const fernA = (c, t, w, n = 9) => { const way = paces(O(t), 4), at1 = u => way[Math.max(0, Math.min(way.length - 1, Math.round(u * (way.length - 1))))], one = s => { const o = []; for (let i = 0; i < n; i++) { const u = .06 + .9 * i / n, v = .06 + .9 * (i + 1) / n, [x, y, dx, dy] = at1(u), [ex, ey] = at1(v), q = w / 2 * Math.sin(Math.PI * (.24 + .7 * (i + .5) / n)) ** .8 * (1 - .35 * i / n), l = Math.hypot(ex - x, ey - y), p = (a, b) => [x + dx * l * a - dy * b * s, y + dy * l * a + dx * b * s]; o.push(K(...p(.04, w * .17)), p(.02, q * .55), p(.36, q * .96), p(.78, q * 1.02), p(1.02, q * .62), K(...p(.96, w * .17))) } return o }
  const [ex, ey, dx, dy] = at1(1), sh = B([...one(1), [ex + dx * w * .05 - dy * w * .07, ey + dy * w * .05 + dx * w * .07], [ex + dx * w * .2, ey + dy * w * .2], [ex + dx * w * .05 + dy * w * .07, ey + dy * w * .05 - dx * w * .07], ...one(-1).reverse()]); r(c, sh); ink(O([at1(.1), at1(.35), at1(.6), at1(.82)].map(p => p.slice(0, 2))), 5) }
// A leaf of the tomato: two pairs of toothed leaflets and one at the end, one area with its ribs.
const tomleafA = (c, x, y, a, l) => at('leaf', x, y, l / 100, a, () => { const half = '24,-4! 16,-13 18,-25! 26,-27 31,-40! 40,-33 41,-22! 45,-14 39,-5! 46,-5! 42,-16 47,-28! 54,-30 61,-41! 68,-32 66,-22! 71,-14 64,-7! 69,-18 78,-23! 84,-20 89,-14! 96,-8', up = half.split(' '), down = up.map(q => q.replace(',-', ',')).reverse()
  r(c, B(['0,-2.4!', ...up, '106,0!', ...down, '0,2.4!'].join(' '))); ink(L('4,0 88,0'), 4); for (const s of [-1, 1]) { ink(L([[28, 0], [31, s * 25]]), 4); ink(L([[50, 0], [58, s * 27]]), 4); ink(L([[70, 0], [77, s * 13]]), 4) } })
// A broad leaf of cabbage or lettuce with a waved edge: from x, y towards a; frill sets how small its waves are.
const headleafA = (c, x, y, a, l, w, frill = .3, h = .05) => { const p = (t, s) => [x + l * t * cos(a) - w * s * sin(a), y + l * t * sin(a) + w * s * cos(a)]
  r(c, LOBES([K(...p(0, -.1)), p(.3, -.36), p(.66, -.52), p(.92, -.34), p(1.02, 0), p(.92, .34), p(.66, .52), p(.3, .36), K(...p(0, .1))], l * frill, l * h)); ink(O([p(.1, 0), p(.5, .012), p(.88, 0)]), 5)
  for (const s of [-1, 1]) for (const t of [.38, .6]) ink(O([p(t, 0), p(t + .09, s * .16), p(t + .2, s * .28)]), 4) }
// A leaf of the tomato on its stalk: a pair of broad toothed leaflets and a larger one at the end, clear of one another, one area.
const TOMSA = UNION(T('58,0 100,0 160,0', [17, 19, 19], 0, 1, false), LEAF(62, 3, 64, 126, 88, .12, 4), LEAF(74, -3, -60, 130, 90, -.12, 4), LEAF(132, 0, 0, 164, 138, 0, 5))
const tomleafsA = (c, x, y, a, l, bare = false) => at('leaf', x, y, l / 290, a, () => { r(c, TOMSA); if (!bare) ink(L('0,0 58,0'), 12); ink(L('168,0 252,0'), 5); for (const [u, v, a, l] of [[62, 3, 67, 90], [74, -3, -63, 92]]) ink(L([[u + 38 * cos(a), v + 38 * sin(a)], [u + l * cos(a), v + l * sin(a)]]), 4); for (const s of [1, -1]) { ink(L([[186, 0], [224, s * 34]]), 4) } })
// A foxglove whose bells hang from a stem in turn, each with its own open mouth; closed buds at the tip. x, y is the foot.
const foxbell = (x, y, h, c = 'P', c2 = 'S', lean = 0, n = 6, q = 1, from = .36, foot = 0) => at('foxbell', x, y, 1, 0, () => { const p = u => [lean * u * u, -h * u]
  if (foot) { const [a, b] = p(from + .06); at('foxstalk', 0, 0, 1, 0, () => r('G', T([[foot, 20], [foot * .55, b * .35], [a, b * .75], [a, b]], [16, 15, 13, 11], 0, 1, false))); stem([p(from + .06), p(.7), p(1)], 10) } else stem([p(0), p(.5), p(1)], 10)
  for (const [u, s, l] of [[.99, 0, 58], [.955, -1, 50], [.93, 1, 54]]) r('G', LEAF(...p(u), -90 + s * 52, l * q, l * .62 * q))
  for (let i = n - 1; i >= 0; i--) { const s = i % 2 ? 1 : -1, k = q * mix(1, .66, i / (n - 1)), [u, v] = p(mix(from, .9, i / (n - 1))); at('foxcup', u, v, k, s * -46, () => { r(c, B('-15,-8! -36,24 -40,60 -54,98! 0,122 54,98! 40,60 36,24 15,-8!')); r(c2, E(0, 98, 53, 25)); if (k > 1.1) for (const [a, b] of [[-20, 96], [0, 104], [20, 96]]) dot(a, b, 5) }) } })
// A foxglove whose stalk is an area in front of the necks of its bells, from the ground up to the buds. x, y is the foot.
const foxspire = (x, y, h, c = 'P', c2 = 'S', lean = 0, n = 6, q = 1, from = .36, { green = 'G', to = .88, w = 17 } = {}) => at('foxbell', x, y, 1, 0, () => { const p = u => [lean * u * u, -h * u]
  for (let i = n - 1; i >= 0; i--) { const s = i % 2 ? 1 : -1, t = i / (n - 1), k = q * mix(1, .62, t), [u, v] = p(mix(from, to, t)); at('foxcup', u + s * 6, v, k, s * -(50 + (i * 5 % 3) * 5), () => { r(c, B('-15,-8! -36,24 -40,60 -54,98! 0,122 54,98! 40,60 36,24 15,-8!')); r(c2, E(0, 98, 53, 25)); if (k > 1.1) for (const [a, b] of [[-20, 96], [0, 104], [20, 96]]) dot(a, b, 5) }) }
  at('foxstalk', 0, 0, 1, 0, () => r(green, T([p(0), p(.35), p(.7), p(.97)], [w, w * .95, w * .85, w * .7], 0, 1, false)))
  for (const [u, s, l] of [[.99, 0, 58], [.955, -1, 50], [.93, 1, 54]]) r(green, LEAF(...p(u), -90 + s * 52, l * q, l * .74 * q)) })
// A lupin: small florets in rows round a stalk one can see, smaller towards the tip. x, y is the foot, `rows` how many florets each row shows.
const lupin = (x, y, h, { c = 'L', c2 = 'P', green = 'G', lean = 0, rows = [2, 3, 2, 1], s = 30, from = .42, w = 17 } = {}) => at('lupin', x, y, 1, 0, () => { const p = u => [lean * u * u, -h * u], m = rows.length, tilt = u => Math.atan2(2 * lean * u, h) / D
  at('lupinstalk', 0, 0, 1, 0, () => r(green, T([p(0), p(.3), p(.6), p(.94)], [w, w, w * .9, w * .8], 0, 1, false)))
  for (let i = 0; i < m; i++) { const t = i / (m - 1), u = mix(from, .98 - 1.9 * s / h, t), k = mix(1, .82, t), n = rows[i], [a, b] = p(u); for (const j of Array.from({ length: n }, (_, j) => j - (n - 1) / 2).sort((a, b) => Math.abs(b) - Math.abs(a))) at('lupinbell', a + j * s * 1.8 * k, b + Math.abs(j) * 8, k * s / 25, tilt(u) - j * 26, () => { r(i % 2 ? c : c2, B('-9,-24! 9,-24! 27,-4 22,18 0,28 -22,18 -27,-4')) }) }
  const [a, b] = p(.98); at('lupintip', a, b, s / 25, tilt(1), () => r(c, B('0,26! -22,14 -18,-16 0,-40! 18,-16 22,14'))) })
// A rose seen from the side: a coiled heart, petals wrapped about it, two that fall open. Its foot is at 0, 70.
const siderose = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('side', x, y, q / 100, a, () => {
  r('G', B('0,60! -46,58 -86,96! -34,100 0,84! 34,100 86,96! 46,58')); r(c, B('-66,-20! -80,-80 -40,-122 0,-110 40,-122 80,-80 66,-20! 0,20'))
  r(c2, B('-50,-10! -56,-54 0,-78 56,-54 50,-10! 0,20')); ink(O('30,-46 2,-58 -24,-42 -6,-26 16,-36'), 5)
  r(c2, B('-66,-30! -106,-36 -124,0 -92,48 0,78! -20,20')); r(c2, B('66,-30! 106,-36 124,0 92,48 0,78! 20,20'))
  r(c, B('66,-40! 90,0 70,48 0,80! -34,44 -14,8 24,-14')); r(c, B('-66,-40! -38,-6 10,0 40,24 42,50 0,80! -70,48 -90,0')) })
// A rose blown wide open: two rings of broad petals laid one over the next round a heart of stamens.
const openrose = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('openrose', x, y, q / 100, a, () => {
  const petal = (i, k, w, color) => at('blown', 0, 0, 1, i * 72, () => { r(color, B([K(-14, -12), [-w, -k * .5], [-w * .96, -k * .86], [-w * .34, -k * 1.02], [0, -k * .93], [w * .4, -k * 1.03], [w * .98, -k * .84], [w, -k * .48], K(14, -12)])); ink(O([[-w * .5, -k * .84], [0, -k * .78], [w * .5, -k * .82]]), 4) })
  for (const i of [0, 2, 4, 1, 3]) petal(i, 114, 62, c); for (const i of [.5, 2.5, 4.5, 1.5, 3.5]) petal(i, 70, 40, c2)
  r('Y', E(0, 0, 25)); each(8, i => { const u = at2(14, i * 45); dot(u[0], u[1], 3.4) }) })
// A cut rosebud: the wrapped petals held by three sepals, its foot at 0, 66.
const wrapbud = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('wrapbud', x, y, q / 100, a, () => { r(c, B('0,-112! 44,-76 58,-20 40,40 0,60 -40,40 -58,-20 -44,-76')); r(c2, B('0,-112! -44,-76 -58,-20 -40,40 -10,58 6,20 6,-40'))
  r('G', B('0,72! -48,58 -72,14 -66,-34! -40,-4 -16,14 0,40!')); r('G', B('0,72! 48,58 72,14 66,-34! 40,-4 16,14 0,40!')); r('G', B('0,78! -28,50 -22,16 0,-24! 22,16 28,50')) })
// A ball of twine wound in three directions, every strand an area.
const twine = (x, y, q, c, c2, c3) => at('twine', x, y, q / 100, 0, () => { const o = E(0, 0, 100); r(c, o); within(o, () => { for (const k of [70, 116, 162, 208, 254, 300]) ink(E(-140, 120, k), 5); r(c2, E(110, 170, 236)); r(c2, E(110, 170, 200)); r(c2, E(110, 170, 164)); r(c, E(110, 170, 128)); for (const k of [92, 56]) ink(E(110, 170, k), 5); r(c3, E(116, -96, 118)); ink(E(116, -96, 78), 5) }); ink(o, 6) })
// Counts n areas without drawing them, so that those after them keep the ids that saved pictures know.
const skip = (c, n = 1) => each(n, () => r(c, Q(-9000, -9000, 9, 9)))
// An open garden rose whose heart and two front petals are areas of their own at every size.
const fullrose = (x, y, q, c = 'R', c2 = 'P', a = 0) => at('rose', x, y, q / 100, a, () => {
  r(c, B('-74,-46 -68,-94 -18,-120 22,-106 66,-102 88,-56 60,-10 -50,-10')); r(c2, B('-52,-70! -92,-66 -112,-22 -98,22 -60,40 -20,10')); r(c2, B('56,-70! 98,-58 112,-8 92,34 56,44 20,10'))
  r(c, B('-98,14! -100,62 -62,96 -14,98 14,70 0,20')); r(c, B('98,16! 98,66 58,102 6,98 -8,66 10,20'))
  r(c2, B('-66,-22! -76,20 -46,60 2,72 50,56 74,18 64,-26! 40,-64 -36,-66')); at('rosefront', 0, 0, 1, 0, () => r(c2, B('64,-28! 50,0 20,10 -8,14! 14,34 30,50 36,64! 58,48 74,18')))
  r(c, B('-66,-26! -56,-62 0,-80 56,-62 66,-28! 44,6 0,18 -44,6')); ink(O('44,-34 26,-58 -14,-60 -36,-38 -20,-12 12,-10 22,-32 2,-42 -10,-30'), 5)
  ink(O('-94,-14 -86,6 -74,14'), 4); ink(O('94,-6 86,12 78,20'), 4); ink(O('-78,66 -54,80 -26,82'), 4); ink(O('80,66 58,84 30,86'), 4) })
// A broad leaf of the monstera with a few wide notches, its stalk at x, y; `from` is where its veins begin when its foot is hidden.
const slitleaf = (c, x, y, a, l, from = 0) => at('slit', x, y, l / 100, a, () => { const up = '-13,-12 -13,-38 8,-53 32,-52! 36,-31! 52,-46 70,-39! 69,-20! 82,-24 94,-15'.split(' '), down = up.map(q => q.replace(',-', ',')).reverse()
  const sh = B(['0,0!', ...up, '112,0!', ...down].join(' ')); r(c, sh); short(sh, () => { ink(L([[6 + from, 0], [90, 0]]), 6); for (const s of [-1, 1]) for (const [u, p, q] of [[12, 14, 36], [38, 53, 32], [64, 78, 16]]) if (u > from) ink(L([[u, 0], [p, s * q]]), 5) }, 20) })
// A band painted round a pot: x, the height of its upper edge, half its width there, its own height, with n teeth in it.
const toothed = (body, c, c2, x, y, w, h, k, n) => within(body, () => { const sag = u => w * k * Math.sqrt(Math.max(0, 1 - u * u)), row = (v, m = 24) => Array.from({ length: m + 1 }, (_, i) => { const u = i / m * 2 - 1; return [x + w * 1.04 * u, y + v + sag(u)] }); r(c, P([...row(0), ...row(h).reverse()])); for (let i = 0; i < n; i++) { const p = (q, v) => { const u = q / n * 2 - 1; return [x + w * u, y + v + sag(u)] }; r(c2, P([p(i + .06, 2), p(i + .94, 2), p(i + .5, h - 5)])) } })
// Petal i of n as a shape of its own, from the middle of the flower out to q.
const petal1 = (n, i, q, v = .6, t = -90) => { const g = 180 / n, a = t + i * 360 / n; return [['M', 0, 0], ['L', ...at2(q * v, a - g)], ['C', ...at2(q * .95, a - g * 1.05), ...at2(q * 1.08, a - g * .5), ...at2(q, a)], ['C', ...at2(q * 1.08, a + g * .5), ...at2(q * .95, a + g * 1.05), ...at2(q * v, a + g)], ['Z']] }
// Uses up the name of a group n times, for things that are gone.
const burn = (name, n = 1) => each(n, () => at(name, 0, 0, 1, 0, () => {}))
// A small box as one area: its outline, with the edges between its faces drawn in it.
const lump = (cam, x0, y0, z0, x1, y1, z1, c, edges = true) => { r(c, P([[x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]].map(p => cam(...p)))); if (edges) for (const q of [[x0, y0, z0], [x1, y1, z0], [x0, y1, z1]]) line3(cam, [[x0, y1, z0], q], 5) }
// A bow of n leaves hanging along the points, in a crown of leaves.
const swags = (t, n) => { const w = paces(O(t), 6), m = w.length - 1, o = Array.from({ length: n + 1 }, (_, i) => w[Math.round(m * i / n)].slice(0, 2)); ink([['M', ...o[0]], ...o.slice(1).map(([x, y], i) => { const [u, v] = o[i], l = Math.hypot(x - u, y - v), a = (y - v) / l, b = (x - u) / l, h = l * [.62, .5, .7, .56][i % 4]; return ['C', u - a * h, v + b * h, x - a * h, y + b * h, x, y] })], 5) }
export default [
scene('gardengate', 'The Garden Gate', () => {
  bg('K'); const cam = camera(0, 150, -430, 0, -4, 1330, 750, 770)
  pen(4, () => { cloud(120, 210, .5, 'S', 0); cloud(1390, 380, .5, 'S', 2); land('S', '-10,760 300,740 560,690 900,672 1200,740 1510,760'); 
    // the cottage at the end of the path
    at('cottage', 86, 0, 1, 0, () => { r('Y', P('640,800 640,640 900,640 900,800')); r('O', B('600,650! 650,548 690,520 850,520 900,560 924,650! 820,640 700,640')); r('R', Q(806, 470, 40, 66)); r('R', ARCH(724, 694, 60, 110)); r('K', Q(668, 676, 44, 56)); r('K', Q(798, 676, 46, 56)); ink(L('672,740 716,740'), 6); ink(L('793,740 849,740'), 6) }) })
  land('M', '-10,800 600,782 1510,800', 1510, 5)
  const path = '811,785! 869,785! 874,840 878,910 906,1030 980,1230 1180,1510! 330,1510! 510,1250 612,1070 694,940 776,850'; r('S', B(path)); within(B(path), () => { for (const t of ['740,838 830,843 900,836', '660,916 790,926 920,914', '540,1056 740,1076 960,1056', '440,1220 740,1246 1050,1220', '360,1390 740,1370 1150,1392']) ink(O(t), 5); for (const t of ['838,924 846,1068', '750,1076 750,1244', '617,1244 580,1374', '893,1244 934,1372', '740,1372 740,1510']) ink(O(t), 5) })
  pen(4, () => { crown('G', '560,900 540,830 600,780 660,800 690,850 690,900', 60, 14, 0); crown('P', '936,930 938,866 976,824 1030,830 1060,930', 60, 14, 0) }); 
  // the gate, hung on the left pier and open into the garden
  const g = cam.sub(-93, 0, 6, -57); bold(() => { const n = 7, w = 176, top = u => 112 + 46 * Math.sin(Math.PI * (.12 + .76 * u)); each(n, i => { const a = i * w / n, b = (i + 1) * w / n; face(i % 2 ? 'S' : 'L', g, [[a, 8, 0], [b, 8, 0], [b, top((i + 1) / n), 0], [(a + b) / 2, top((i + .5) / n) + 3, 0], [a, top(i / n), 0]]) }); for (const y of [26, 100]) box(g, 0, y, -4, w, y + 13, 0, 'O'); face('O', g, [[2, 39, -4], [52, 39, -4], [w - 4, 100, -4], [w - 54, 100, -4]]); r('Y', E(...g(w - 22, 72, -6), 21, 21)) }, 4)
  // piers and walls
  bold(() => { for (const f of [-1, 1]) { const X = x => f < 0 ? -x : x, wallAt = (u, v) => cam(X(mix(150, 262, u)), mix(122, 0, v), 8); r('O', P([wallAt(0, 0), wallAt(1, 0), wallAt(1, 1), wallAt(0, 1)])); courses(wallAt, 3, 1); const cap = [[148, 134], [266, 134], [266, 122], [148, 122]]; face('S', cam, cap.map(([x, y]) => [X(x), y, 0]))
    const a = X(95), b = X(153), pier = (u, v) => cam(mix(Math.min(a, b), Math.max(a, b), u), mix(186, 0, v), -8); r('L', P([[95, 186], [95, 0]].flatMap(([x, y], i) => i ? [cam(X(x), y, 100), cam(X(x), y, -8)] : [cam(X(x), y, -8), cam(X(x), y, 100)]))); r('R', P([pier(0, 0), pier(1, 0), pier(1, 1), pier(0, 1)])); courses(pier, 6, 2)
    face('L', cam, [[X(89), 197, -14], [X(89), 197, 110], [X(89), 186, 110], [X(89), 186, -14]]); face('S', cam, [[X(89), 197, -14], [X(159), 197, -14], [X(159), 184, -14], [X(89), 184, -14]]) } }, 5)
  bold(() => at('hinge', 0, 0, 1, 0, () => { for (const y of [33, 107]) { const [u, v] = g(0, y, -4); r('Y', RR(u + 8, v - 31, 66, 62, 10)); for (const s of [-1, 1]) dot(u + 41 + s * 20, v, 5) } }), 3)
  // A wooden arch that stands on the piers: two bent rails with rungs between them. A climbing rose lies along its back.
  const q0 = cam(124, 197, 12), foot = q0[1] + 14, rx = q0[0] - 750, ry = q0[1] - 190, on = (a, d = 0) => [750 + (rx + d) * cos(a), q0[1] + (ry + d) * sin(a)], bend = (d, a = 180, b = 360) => Array.from({ length: 19 }, (_, i) => on(mix(a, b, i / 18), d))
  const rail = (d0, d1) => [['M', 750 - rx - d1, foot], ['L', ...on(180, d1)], ...O(bend(d1)).slice(1), ['L', 750 + rx + d1, foot], ['L', 750 + rx + d0, foot], ['L', ...on(360, d0)], ...O(bend(d0, 360, 180)).slice(1), ['L', 750 - rx - d0, foot], ['Z']]
  skip('S'); skip('O', 2)
  at('arch', 0, 0, 1, 0, () => bold(() => { each(9, i => { const a = i === 7 ? 316 : 192 + i * 19.5, t = 2.6; r('S', P([on(a - t, -30), on(a + t, -30), on(a + t, 30), on(a - t, 30)])) }); r('S', rail(26, 64)); r('S', rail(-64, -26)) }, 4))
  bold(() => {
    // It comes up from the ground beside the left pier and thins out into a leaf on the right.
    r('G', T([[264, 1096], [254, 1000], [256, 850], [248, 700], [244, 590], [244, 500], [262, 430], ...Array.from({ length: 27 }, (_, i) => on(mix(200, 338, i / 26), 80 + 7 * Math.sin(i * .9)))], [16, 17, 16, 17, 16, 17, 15, 5]))
    at('vineleaf', 0, 0, 1, 0, () => { lf('G', 236, 662, 205, 118, 64, { veins: 0 }); lf('G', 242, 880, 160, 116, 64, { veins: 0 }) })
    for (const [a, d, u, l, w] of [[190, 84, 160, 118, 66], [206, 84, 0, 0, 0], [249, 84, 0, 0, 0], [257, 84, 290, 92, 60], [288, 84, 262, 94, 60], [298, 84, 326, 116, 64], [331, 84, 0, 0, 0], [337, 84, 58, 122, 66], [262, 10, 122, 156, 72], [282, 10, 58, 156, 72]]) { const [x, y] = on(a, d); l ? lf('G', x, y, u, l, w, { veins: 0 }) : skip('G') }
    burn('rose'); siderose(...on(227, 34), 86, 'R', 'P', -30); fullrose(...on(272, 24), 100, 'R', 'P', 6); siderose(...on(315, 34), 86, 'R', 'P', 34); burn('rose')
    for (const [a, t, q] of [[213, -36, 60], [240, -8, 58], [324, 30, 62]]) { const p = on(a, 84), s = on(a, 160); stem([p, s], 9); bud(...s, q, 'R', t) }
  }, 3)
  // on the left foxgloves and great daisies, on the right tulips, a fern and lavender
  bold(() => {
    foxbell(338, 1500, 690, 'P', 'S', -10, 5, 1.1, .4, 34); foxbell(46, 1500, 540, 'L', 'S', 6, 4, 1.1, .5); lf('G', 352, 1510, -50, 210, 92); 
    bloom(54, 1345, 84, 'Y', 'O', { n: 7, v: .62, heart: .34, lines: 0 }); bloom(226, 1428, 104, 'S', 'Y', { n: 8, v: .7, heart: .3, lines: 0 })
  }, 3)
  bold(() => {
    for (const [x, y, u, v, a, c, h] of [[1222, 1480, 1236, 1176, -4, 'P', 'Y'], [1352, 1480, 1370, 1090, 3, 'Y', 'R'], [1452, 1480, 1476, 1200, 8, 'R', 'Y']]) { at('cupstalk', 0, 0, 1, 0, () => r('G', T([[x, y + 40], [mix(x, u, .3), mix(y, v, .5)], [u, v - 6]], [19, 18], 0, 1, false))); cupflower(u, v, 100, c, h, a, 0) }
    for (const [x, a, l, b] of [[1290, -124, 250, .18], [1370, -86, 260, .06], [1440, -58, 230, -.18]]) lf('G', x, 1500, a, l, 78, { b })
    for (const [x, h, l] of [[1150, 200, -14], [1216, 226, 4], [1290, 170, 10]]) spike(x, 1530, h, 'L', 'P', l, 3, 1.15)
    fullrose(1412, 1432, 96, 'P', 'S', 8)
  }, 3)
}),
scene('greenhouse', 'Victorian Greenhouse', () => {
  bg('K'); pen(4, () => { cloud(180, 180, .85, 'S', 0); cloud(1330, 230, .75, 'S', 2); crown('M', '-60,1130 -40,520 60,430 160,480 220,1130', 96, 26, 3, 34); crown('M', '1290,1000 1340,500 1440,430 1560,480 1560,1000', 96, 26, 3, 34) })
  land('G', '-10,1070 700,1050 1510,1070', 1510, 5)
  // what grows inside
  const palm1 = (x, y, k) => { r('B', P([[x - 20 * k, y], [x - 15 * k, y - 208 * k], [x + 15 * k, y - 208 * k], [x + 20 * k, y]])); for (const v of [50, 100, 150]) ink(L([[x - 17 * k, y - v * k], [x + 17 * k, y - v * k]]), 4); for (const [a, l, b] of [[-92, 158, .1], [-120, 168, -.42], [-60, 168, .42], [-160, 136, -.55], [-20, 136, .55]]) lf('G', x, y - 206 * k, a, l * k, 50 * k, { b, plain: true }) }
  const banana = (x, y, k) => { for (const [a, l, b] of [[-113, 285, -.1], [-67, 285, .1], [-140, 170, -.1], [-40, 170, .1], [-90, 330, 0]]) lf(a === -90 ? 'M' : 'G', x, y, a, l * k, (a === -90 ? 88 : 74) * k, { b, veins: 0, plain: a !== -90 }) }
  const citrus = (x, y, k) => { r('B', Q(x - 21 * k, y - 150 * k, 42 * k, 150 * k)); r('G', LOBES(Array.from({ length: 9 }, (_, i) => [x + 92 * k * cos(i * 40), y - 220 * k + 92 * k * sin(i * 40)]), 56 * k, 13 * k)); for (const [u, v] of [[-40, -250], [34, -262], [-4, -200], [50, -196]]) r('Y', E(x + u * k, y + v * k, 23 * k)) }
  const lemon = x => { r('B', Q(x - 17, 800, 34, 140)); r('R', P([[x - 44, 930], [x + 44, 930], [x + 32, 1004], [x - 32, 1004]])); r('G', LOBES(Array.from({ length: 9 }, (_, i) => [x + 42 * cos(i * 40), 780 + 44 * sin(i * 40)]), 36, 9)); for (const [u, v] of [[-17, 760], [16, 786]]) r('Y', E(x + u, v, 17)) }
  bold(() => {
    // wings: curved glass above a glazed wall
    for (const s of [-1, 1]) { const X = x => 750 + s * x, cols = 4
      const rib = (u, v) => [X(mix(280, 620 - 50 * v ** 2.2, u)), mix(706, 470, Math.sin(v * 90 * D))]
      for (let i = 0; i < cols; i++) for (const [v0, v1] of [[0, .5], [.5, 1]]) { const e = (u, a, b) => Array.from({ length: 5 }, (_, k) => rib(u, mix(a, b, k / 4))); r((i + (v0 ? 1 : 0)) % 2 ? 'K' : 'L', [...O(e(i / cols, v0, v1)), ['L', ...rib((i + 1) / cols, v1)], ...O(e((i + 1) / cols, v1, v0)).slice(1), ['Z']]) }
      r('S', Q(Math.min(X(262), X(596)), 440, 334, 38)); { const x = X(560); r('S', B([K(x - 36, 440), K(x + 36, 440), [x + 21, 414], K(x + 27, 386), K(x - 27, 386), [x - 21, 414]])); r('Y', E(x, 358, 30)) }
      r('S', Q(Math.min(X(280), X(630)), 700, 350, 36))
      r('S', Q(Math.min(X(280), X(620)), 736, 340, 270)); for (const [i, x] of [298, 464].entries()) { const x0 = Math.min(X(x), X(x + 140)), sh = ARCH(x0, 752, 140, 254, .8), leafy = s < 0 ? !i : i; r('K', sh); within(sh, () => { const c = x0 + 70; (s < 0 ? [banana, palm1] : [citrus, banana])[i](c, 1010, s < 0 && i ? .92 : .84) }); ink(sh, 6) }
      r('R', Q(Math.min(X(280), X(630)), 1000, 350, 104)); const f = (u, v) => [X(mix(280, 630, u)), mix(1000, 1104, v)]; courses(f, 2, 3) }
    // the middle: a great round gable of glass
    r('S', B([K(464, 1104), K(464, 560), [548, 358], [750, 274], [952, 358], K(1036, 560), K(1036, 1104)])); const c0 = [750, 560]
    for (let i = 0; i < 6; i++) r(i % 2 ? 'K' : 'L', SEC(...c0, 112, 256, 180 + i * 30, 210 + i * 30)); for (let i = 0; i < 3; i++) r(i % 2 ? 'L' : 'K', SEC(...c0, 0, 100, 180 + i * 60, 240 + i * 60))
    at('doorframe', 0, 0, 1, 0, () => r('S', Q(464, 590, 572, 514))); r('S', Q(452, 556, 596, 44)); each(9, i => dot(494 + i * 64, 578, 8))
    for (const [x, f] of [[492, palm1], [888, lemon]]) { const sh = Q(x, 622, 120, 378); r('K', sh); ink(L([[x, 720], [x + 120, 720]]), 6); within(sh, () => f(x + 60, 1006, 1.08)); ink(sh, 6) }
    for (const x of [464, 876]) { r('R', Q(x, 1000, 160, 104)); ink(L([[x, 1052], [x + 160, 1052]]), 4); ink(L([[x + 80, 1052], [x + 80, 1104]]), 4) }
    r('G', Q(630, 622, 240, 482)); for (const x of [661, 777]) { r('K', Q(x, 654, 62, 96)); r('L', Q(x, 784, 62, 146)); r('K', Q(x, 964, 62, 106)) } ink(L('750,622 750,1104'), 6); r('Y', E(738, 942, 0.1)); dot(738, 942, 7); dot(762, 942, 7)
    // ironwork on the ridge
    for (const [a, d] of [[232, 0], [251, 0], [289, 0], [308, 0]]) { const [x, y] = [750 + 302 * cos(a), 560 + 292 * sin(a)]; at('iron', x, y, 1, a + 90, () => { r('S', B('-34,10! -44,-14 -34,-34 -14,-34! -12,-52 0,-70! 12,-52 14,-34! 34,-34 44,-14 34,10!')); ink(O('0,-40 0,-16'), 5) }) }
    r('S', B([K(716, 284), K(784, 284), [768, 240], K(772, 214), K(728, 214), [732, 240]])); r('Y', E(750, 184, 30)); ink(L('750,154 750,96'), 7); ink(O('726,120 750,132 774,120'), 6)
  }, 4)
  r('S', P('600,1104 900,1104 930,1142 570,1142')); r('B', P('570,1142 930,1142 930,1180 570,1180')); const way = B('590,1180! 910,1180! 960,1300 1090,1510! 410,1510! 540,1300'); r('S', way)
  within(way, () => { [1214, 1262, 1326, 1408].forEach((y, j, ys) => { ink(L([[300, y], [1200, y]]), 5); const y0 = j ? ys[j - 1] : 1180, X = (u, v) => 750 + u * (160 + (v - 1180) * .55); for (const u of j % 2 ? [-.5, .5] : [0]) ink(L([[X(u, y0), y0], [X(u, y), y]]), 5) }); for (const u of [-.42, .46]) ink(L([[750 + u * 285, 1408], [750 + u * 341, 1510]]), 5) }); ink(way, 5)
  // the left bed: roses on their stems with lavender before them
  bold(() => {
    
    // every rose stands on a stalk of its own, with whole leaves that grow from it
    at('rosestalk', 0, 0, 1, 0, () => { for (const t of ['90,1260 74,1400 64,1540', '288,1230 276,1380 262,1540', '418,1340 404,1430 384,1540']) r('M', T(t, [16, 17, 18], 0, 1, false)) })
    at('rosefoliage', 0, 0, 1, 0, () => { for (const [x, y, a, l, w] of [[290, 1400, -14, 112, 70], [260, 1490, 200, 112, 70], [420, 1410, -24, 124, 78], [84, 1420, -28, 96, 62]]) lf('M', x, y, a, l, w, { teeth: 5, veins: 0 }) })
    fullrose(90, 1184, 100, 'P', 'R', -14); fullrose(286, 1146, 108, 'Y', 'S', 8); fullrose(420, 1262, 94, 'P', 'S', 14)
    
  }, 3)
  // the right bed: foxgloves, tulips, low daisies
  bold(() => {
    foxspire(1392, 1530, 560, 'P', 'S', -8, 6, 1.1, .36, { green: 'M' })
    at('bedleaf', 0, 0, 1, 0, () => { lf('M', 1300, 1530, -118, 220, 84, { b: .1 }); lf('M', 1390, 1540, -66, 220, 84, { b: -.1 }) })
    for (const [x, y, u, v, a, c] of [[1106, 1530, 1046, 1326, -10, 'R'], [1200, 1530, 1200, 1306, 2, 'Y']]) { at('tulipstalk', 0, 0, 1, 0, () => r('M', T([[x, y], [mix(x, u, .5) + 6, mix(y, v, .5)], [u, v - 8]], [18, 17], 0, 1, false))); cupflower(u, v, 98, c, c === 'R' ? 'P' : 'S', a, 0) } at('bedleaf', 0, 0, 1, 0, () => { lf('M', 1140, 1540, -128, 170, 62, { b: .2 }); lf('M', 1180, 1540, -64, 190, 62, { b: -.1 }) })
    for (const [x, y, q] of [[1310, 1440, 80]]) { stem([[x, 1530], [x, y]], 8); bloom(x, y, q, 'S', 'Y', { n: 8, v: .66, heart: .34, lines: 0 }) }
  }, 3)
}),
scene('wateringcan', 'Watering Can Bouquet', () => {
  bg('S'); pen(4, () => { each(5, i => r(i % 2 ? 'S' : 'M', Q(-10 + i * 310, -10, 310, 1130))) })
  r('B', P('-10,1100 1510,1100 1510,1510 -10,1510')); ink(L('-10,1210 1510,1190'), 5); ink(L('-10,1350 1510,1340'), 5); ink(O('60,1150 200,1160 330,1148'), 4); ink(O('1120,1270 1260,1282 1420,1262'), 4); ink(O('240,1262 300,1270 352,1260'), 4); ink(L('72,1209 64,1350'), 4); ink(L('1024,1345 1040,1510'), 4)
  bold(() => {
    at('inside', 0, 0, 1, 0, () => { r('B', E(690, 842, 238, 44)) }); r('Y', T('480,860 330,810 210,880 220,1040 330,1150 500,1190', [25, 25, 25, 25, 25, 25]))
    r('Y', B('880,1230! 1040,1130 1110,950 1190,800! 1262,826! 1200,1010 1120,1210 920,1330!')); r('Y', B('1176,812! 1140,740! 1330,800! 1278,850!')); r('U', E(1236, 768, 116, 44, 17)); 
    for (const [u, v] of [[-60, -6], [-20, -14], [20, -14], [60, -6], [-40, 14], [0, 10], [40, 14]]) dot(1236 + u * .96 - v * .3, 768 + v + u * .3, 6, 5)
    // stems and leaves first
    for (const [x, y] of [[430, 420], [330, 660], [760, 250], [1040, 330], [1120, 610], [560, 230], [910, 160]]) stem(`${x},${y} ${mix(x, 690, .4)},${mix(y, 760, .45)} 690,800`, 9)
    lf('G', 520, 780, 206, 320, 130, { b: .12 }); lf('G', 860, 780, -14, 210, 130, { b: -.14 }); lf('G', 560, 640, 214, 300, 118, { b: -.1 }); lf('G', 880, 620, -34, 330, 124, { b: .1 }); lf('G', 640, 480, -112, 300, 110, { b: .1 }); lf('G', 830, 470, -62, 320, 116, { b: -.12 })
    lav(560, 520, 420, 'L', 'U', -60, 7, 1.3); lav(660, 520, 440, 'L', 'U', -10, 7, 1.3); lav(905, 520, 430, 'L', 'U', 60, 7, 1.3)
    cupflower(330, 660, 150, 'R', 'Y', -34, 1); cupflower(1120, 610, 150, 'R', 'Y', 30, 0); cupflower(1040, 330, 120, 'Y', 'R', 16, 0)
    bloom(430, 400, 120, 'P', 'Y', { n: 8, kind: 'notch', lines: 2, a: -10, tilt: .9 }); bloom(780, 246, 132, 'S', 'Y', { n: 9, v: .68, heart: .3, lines: 0 })
    puff(984, 734, 120, 'L', {}); puff(470, 748, 110, 'L', { turn: 20 })
    garden(620, 470, 140, 'R', 'P', 0, -8); garden(890, 510, 150, 'R', 'L', 0, 12); bloom(1010, 580, 88, 'S', 'Y', { n: 8, v: .66, heart: .32, lines: 0 }); garden(715, 690, 156, 'Y', 'P', 0, 4); bloom(560, 640, 88, 'S', 'Y', { n: 8, v: .66, heart: .32, lines: 0 })
    // the can
    turned('U', 690, 1390, [[230, 540, true], [246, 420], [262, 240], [276, 60], [280, 0, true]], .17)
    turned('Y', 690, 1390, [[238, 548, true], [242, 486, true]], .17); turned('Y', 690, 1390, [[277, 62, true], [284, 0, true]], .17)
    hoop(690, 1390 - 400, 249, .17, 5); hoop(690, 1390 - 130, 272, .17, 5)
    for (const s of [-1, 1]) { lf('G', 690 + s * 60, 1190, s > 0 ? -24 : 204, 110, 52); lf('G', 690 + s * 60, 1212, s > 0 ? 22 : 158, 116, 52); }
    bloom(690, 1200, 82, 'S', 'Y', { n: 6, kind: 'notch', lines: 0, heart: .3, tilt: .96 }); bloom(520, 1170, 46, 'P', 'Y', { n: 5, lines: 0, heart: .4 }); bloom(858, 1170, 46, 'P', 'Y', { n: 5, lines: 0, heart: .4 })
    lf('G', 640, 850, 120, 150, 70, { b: .1 }); lf('G', 800, 840, 60, 140, 66, { b: -.1 })
  }, 4)
  // on the table: a cut rosebud and the snips
  bold(() => { stem('60,1396 170,1386 260,1364', 9); lf('G', 110, 1394, 24, 130, 60); lf('G', 170, 1386, -64, 130, 62); wrapbud(276, 1358, 88, 'R', 'P', 78)
    // a seedling in a small clay pot
    at('seedpot', 0, 0, 1, 0, () => { clay(1236, 1462, 210, 176, 'R', 'P'); stem('1236,1290 1232,1240 1240,1196', 10); lf('G', 1236, 1252, 206, 118, 62, { b: .1 }); lf('G', 1234, 1236, -28, 124, 64, { b: -.1 }); lf('G', 1240, 1200, -82, 96, 54) })
 }, 3)
}),
scene('treebench', 'Under the Old Oak', () => {
  bg('K'); pen(4, () => { r('Y', E(1090, 712, 78)); land('M', '-10,752 180,728 600,800 1000,790 1510,730') }); pen(5, () => { for (const y of [842, 906]) r('S', Q(-10, y, 1520, 22)); each(19, i => { const x = -6 + i * 84; r(i % 2 ? 'S' : 'Y', P([[x, 972], [x, 812], [x + 26, 780], [x + 52, 812], [x + 52, 972]])) }) })
  land('G', '-10,950 500,934 1000,934 1510,950', 1510, 5)
  const mass = (c, t, n = 2) => crown(c, t, 88, 26, n, 38)
  bold(() => { for (const [x, y, k] of [[196, 1180, .84], [82, 1214, 1.12]]) at('stool', x, y, k, 0, () => { r('S', B('-28,14! -20,-60 -26,-120! 26,-120! 20,-60 32,14!')); r('R', B('-100,-104! -86,-160 -30,-200 34,-198 88,-156 100,-104! 0,-86')); for (const [u, v] of [[-48, -138], [8, -164], [54, -126]]) r('S', E(u, v, k < 1 ? 24 : 19, k < 1 ? 21 : 16)) }) }, 4)
  // the far foliage, then the tree: a short stout trunk that parts into three boughs, each thinner as it goes
  bold(() => {
    mass('Y', '-60,-60 -60,420 120,440 300,400 420,440 640,430 760,340 960,380 1180,360 1560,380 1560,-60', 0)
    r('B', UNION(B('300,1130! 352,980 372,820 366,680! 420,560 520,540 620,570 684,680! 676,820 680,980 690,1130!'), T('430,690 330,560 190,480 -60,430', [72, 54, 38, 26]), T('520,660 540,480 510,300 540,100', [86, 62, 44, 28]), T('600,700 720,560 920,480 1180,456 1420,480', [78, 58, 42, 30, 16]), T('860,500 980,390 1060,250', [34, 26, 16]), T('270,530 236,400 250,250', [34, 24, 16]),
      T('350,1050 290,1170 170,1240 -40,1268', [60, 46, 32, 22]), T('450,1060 430,1200 360,1300 280,1346', [66, 50, 32, 13]), T('560,1060 556,1190 520,1290 530,1370', [66, 48, 26, 11])))
    for (const t of ['396,1080 420,960 414,820 380,690', '470,1130 486,1010 476,900', '600,1100 588,960 596,820 640,690', '534,1060 542,970 536,886', '210,1210 290,1160 344,1070', '352,1286 414,1200 438,1110', '360,610 280,540 180,506', '490,560 500,430 480,320', '560,590 590,460', '690,630 790,546 890,516', '1020,470 1100,450 1180,450']) ink(O(t), 4)
    ink(B('484,780 512,748 540,788 530,850 494,854'), 5); ink(B('502,794 516,780 524,808 512,828'), 4)
  }, 5)
  // the near foliage: masses that overlap one another and rest on the boughs, which stay in sight below them
  bold(() => {
    mass('G', '330,-60 300,60 340,190 450,260 600,270 720,220 760,80 740,-60', 0); mass('G', '1200,-60 1160,90 1200,220 1330,280 1560,260 1560,-60', 0)
    mass('M', '690,-60 690,130 760,260 900,330 1070,330 1200,270 1250,130 1230,-60', 0); mass('M', '-60,-60 -60,230 60,330 210,340 340,280 390,150 380,-60', 0)
    mass('Y', '1240,330 1230,430 1290,520 1400,570 1560,560 1560,230 1420,210 1300,250', 0)
  }, 4)
  // Bows of leaves in the masses, large and small, all hanging the same way.
  for (const [t, n] of [['30,196 130,220 240,176 300,90', 5], ['10,60 90,90 170,60', 3], ['440,150 540,190 660,150', 4], ['470,46 540,68 610,40', 3], ['800,150 880,220 980,236 1090,200', 5], ['1060,70 1130,60 1180,10', 3], ['800,20 880,70 960,64', 3], ['1310,130 1390,160 1460,130', 3], ['1300,400 1360,450 1450,470', 3], ['1350,300 1420,330 1500,310', 3], ['600,356 660,366 710,320', 3], ['330,372 390,390 440,360', 2]]) swags(t, n)
  // twigs that hang from the boughs, with leaves large enough to tell the oak
  const twigs = (t, list, hues = 'YGO') => { if (list.some(q => q[2])) ink(O(t), 10); for (const [i, [u, d, l]] of list.entries()) { if (!l) { burn('oak'); continue } const [x, y, a] = spot(t, u); ink(L([[x, y], [x + 26 * cos(a + d), y + 26 * sin(a + d)]]), 8); oakleaf(hues[i % hues.length], x + 22 * cos(a + d), y + 22 * sin(a + d), a + d, l, 1.25) } }
  const nut = (x, y, k, a) => at('acorn', x, y, k, a, () => { r('Y', B('-52,-6! -52,52 -22,92 0,108! 22,92 52,52 52,-6!')); r('O', B('-66,4! -70,-34 -30,-58 0,-60 30,-58 70,-34 66,4! 0,16')); ink(O('0,-60 4,-80 16,-92'), 9); ink(O('-34,-14 0,-8 34,-14'), 4) })
  bold(() => {
    twigs('100,480 114,516 106,550', [[.45, 60, 0], [1, 6, 140]]); twigs('930,512 942,556 930,598', [[.3, -74, 134], [.5, 70, 140], [1, -4, 136]]); twigs('1196,490 1204,530 1222,566', [[1, 0, 140]])
    // The numbers of the leaves that lay on the crown once.
    burn('oak', 16)
  }, 3)
  // the bench stands square to us: one eye, one vanishing point, so every rail is level and every depth runs to the same spot
  const cam = camera(0, 172, -330, 0, 0, 1560, 750, 462), X0 = -24, X1 = 118
  bold(() => {
    at('rearleg', 0, 0, 1, 0, () => { for (const x of [694, 1256]) r('B', Q(x, 1180, 44, 112)) })
    for (const x of [X0 + 3, X1 - 13]) face('O', cam, [[x, 0, 17], [x + 10, 0, 17], [x + 10, 88, 17], [x, 88, 17]])
    for (const [y, c] of [[50, 'S'], [65, 'Y'], [80, 'S']]) box(cam, X0 - 2, y === 50 ? 43 : y, 13, X1 + 2, y + 13.4, 17, c, c, c)
    at('post', 0, 0, 1, 0, () => { for (const x of [X0 - 4, X1 - 7]) face('O', cam, [[x, 36, 12.5], ...(x > 0 ? [[x + 17, 36, 12.5], [x + 17, 52, 12.5]] : [[x + 11, 36, 12.5]]), [x + 11, 60, 12.5], [x + 11, 97, 12.5], [x + 5.5, 101, 12.5], [x, 97, 12.5]]) })
    box(cam, X0 + 4, 26, -30, X1 - 4, 35, -26, 'O', 'O', 'O'); box(cam, X0 - 1, 37, -36, X1 + 1, 43, 14, 'S', 'O', 'Y'); for (const z of [-13]) line3(cam, [[X0 - 1, 43, z], [X1 + 1, 43, z]], 5)
    for (const x of [X0 - 1, X1 - 9]) { face('O', cam, [[x, 0, -38], [x + 10, 0, -38], [x + 10, 60, -38], [x, 60, -38]]); face('M', cam, [[x - 2, 66, -42], [x + 12, 66, -42], [x + 12, 66, 13], [x - 2, 66, 13]]); face('S', cam, [[x - 2, 59, -42], [x + 12, 59, -42], [x + 12, 66, -42], [x - 2, 66, -42]]) }
  }, 4)
  for (const [y, a, b] of [[54, 2, 34], [56, 86, 100], [70, -10, 20], [69, 28, 48], [85, 14, 44], [84, -16, 0]]) ink(O([cam(a, y, 13), cam(mix(a, b, .5), y + 1.6, 13), cam(b, y, 13)]), 4)
  // a rug hangs over the back and down over the seat
  bold(() => { const c = (x, y, z) => cam(x - 10, y, z), rug = (cc, y0, z0, y1, z1) => { const sh = P([c(66, y0, z0), c(98, y0, z0), c(98, y1, z1), c(66, y1, z1)]); r(cc, sh); for (const x of [74, 90]) ink(L([c(x, y0, z0), c(x, y1, z1)]), 5) }
    rug('R', 92, 12, 43.5, 12); for (const y of [80, 68, 56]) ink(L([c(66, y, 12), c(98, y, 12)]), 5); rug('P', 43.5, 12, 43.5, -37); ink(L([c(66, 43.5, -14), c(98, 43.5, -14)]), 5); rug('R', 43.5, -37.5, 18, -37.5); ink(L([c(66, 31, -37.5), c(98, 31, -37.5)]), 5); for (let x = 67; x < 98; x += 5) ink(L([c(x, 18, -37.5), c(x, 13.5, -37.5)]), 6) }, 3)
    // an open book lies flat on the seat, its pages arching up from the spine
  bold(() => at('book', 0, 0, 1, 0, () => { const X = 21, k = (u, h, z) => { const p = cam(X + u, 43 + h, z); return K(...p) }, s = (u, h, z) => cam(X + u, 43 + h, z)
    r('R', P([k(-28, 0, -35), k(28, 0, -35), k(27, 0, 2), k(-27, 0, 2)]))
    for (const d of [-1, 1]) { r('S', B([k(0, 1, -33), s(d * 6, 5, -33), s(d * 14, 5.5, -33), k(d * 25, 2, -33), k(d * 24, 2, 0), s(d * 14, 5.5, 0), s(d * 6, 5, 0), k(0, 1, 0)])); for (const z of [-22, -10]) ink(O([s(d * 5, 4.6, z), s(d * 13, 5.4, z), s(d * 20, 3.8, z)]), 4) } }), 3)
  // what the oak has dropped
  bold(() => { oakleaf('Y', 24, 1530, -42, 240, 1.1); nut(330, 1450, .9, -58); oakleaf('O', 700, 1540, -168, 220, 1.1); nut(890, 1430, .82, 24); oakleaf('O', 1130, 1520, -36, 200, 1.1) }, 4)
  grassTicks([[1440, 1380, 1.1]])
}),
scene('wheelbarrow', 'Wheelbarrow of Blooms', () => {
  bg('K'); pen(4, () => {  })
  pen(4, () => { crown('M', '-60,980 -60,480 60,380 210,420 300,540 420,560 560,980', 104, 28, 5, 42); crown('M', '940,980 1060,600 1180,560 1260,430 1420,390 1570,480 1570,980', 104, 28, 5, 42) })
  pen(5, () => { r('S', Q(-10, 800, 1520, 40)); skip('S'); each(14, i => { const x = -30 + i * 152; r('S', P([[x, 990], [x, 660], [x + 42, 606], [x + 84, 660], [x + 84, 990]])) }) })
  land('G', '-10,985 500,965 1000,970 1510,985', 1510, 5); const way = '-10,1330 400,1308 900,1306 1510,1286'; land('S', way, 1510, 5); grassTicks([[360, 1180, 1.1], [1180, 1060], [1400, 1120, 1.1], [760, 1230], [1130, 1250]])
  ink(O('-10,1424 400,1404 900,1402 1510,1386'), 5); for (const t of ['620,1308 616,1402', '800,1402 804,1510']) ink(L(t), 5)
  const cam = camera(-150, 205, -560, 14, -13, 2500, 600, 905), far = 24, near = -24
  // frame, wheel and tub
  // (The near shaft ends on the axle as we see it, the far one rises clear of it.)
  const axle = cam(-112, 32, -5), tip = [-112, 32]; for (let i = 0; i < 40; i++) { const [x, y] = cam(tip[0], tip[1] - 4.5, near - 5); tip[0] += (axle[0] - x) * .12; tip[1] -= (axle[1] - y) * .12 }
  const beam = z => { const p = z === near ? [tip, [176, 62]] : [[-120, 33], [182, 70]], h = 9; at(z === near ? 'nearbeam' : 'farbeam', 0, 0, 1, 0, () => { face('B', cam, [...p.map(([x, y]) => [x, y, z - 5]), ...[...p].reverse().map(([x, y]) => [x, y - h, z - 5])]); face('S', cam, [...p.map(([x, y]) => [x, y, z - 5]), ...[...p].reverse().map(([x, y]) => [x, y, z + 5])]) }) }
  const wheel = () => { const c = [-112, 32], hoopAt = (q, z) => B(RING(cam, c[0], c[1], z, q, 'z')); r('B', UNION(hoopAt(33, 5), hoopAt(33, -5))); r('R', hoopAt(33, -5)); r('G', hoopAt(25.5, -5)); each(6, i => { const a = i * 60 + 22, p = q => cam(c[0] + q * cos(a), c[1] + q * sin(a), -5); ink(L([p(5), p(25.5)]), 10) }); skip('Y') }
  bold(() => {
    face('B', cam, [[58, 46, far], [70, 47, far], [80, 0, far + 4], [70, 0, far + 4]]); skip('B', 2); beam(far); wheel(); skip('B', 3)
  }, 5)
  const T0 = [[-104, 106], [98, 104]], B0 = [[-62, 44], [62, 47]], zt = 48, zb = 30
  const side = (u, v) => cam(mix(mix(T0[0][0], T0[1][0], u), mix(B0[0][0], B0[1][0], u), v), mix(mix(T0[0][1], T0[1][1], u), mix(B0[0][1], B0[1][1], u), v), -mix(zt, zb, v)), end = (u, v) => cam(mix(T0[0][0], B0[0][0], v), mix(T0[0][1], B0[0][1], v), mix(mix(zt, -zt, u), mix(zb, -zb, u), v))
  const quad = (c, f, u0, v0, u1, v1, w) => r(c, P([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]), w)
  bold(() => {
    // foliage and stems at the back
    for (const [x, y, a, l, w, b] of [[330, 640, 200, 240, 110, .1], [380, 560, 226, 240, 104, -.1], [560, 430, 250, 230, 104, .1], [760, 380, -84, 220, 100, .1], [930, 440, -52, 240, 104, -.1], [1120, 560, -30, 240, 108, .1], [1150, 660, -4, 230, 104, .1]]) lf('G', x, y, a, l, w, { b })
    foxbell(470, 640, 520, 'P', 'S', -80, 3, 1.05, .64); burn('foxbell'); lav(946, 520, 316, 'L', 'P', -26, 5, 1.3); lav(1010, 560, 455, 'L', 'P', 60, 7, 1.27); lav(1060, 620, 350, 'L', 'P', 110, 6, 1.1)
    at('heap', 0, 0, 1, 0, () => r('G', LOBES('250,800! 270,640 350,500 480,400 640,340 860,340 1010,400 1140,510 1186,650 1100,800!', 96, 24)))
    bloom(716, 274, 140, 'Y', 'B', { n: 8, kind: 'point', back: 'R', heart: .34, v: .66, lines: 0, a: -8 }); bloom(520, 420, 96, 'Y', 'B', { n: 6, kind: 'notch', lines: 2, a: -14 }); bloom(930, 404, 112, 'S', 'Y', { n: 8, v: .66, heart: .3, lines: 0, a: 10 }); 
    burn('cup', 2)
    // a tulip nods over the edge on the left, another stands up on the right, each on a stalk one can follow into the heap
    at('tulipstem', 0, 0, 1, 0, () => { r('G', T('380,620 300,500 210,478 150,520 136,590', [18, 17, 16, 16, 16], 0, 1, false)); r('G', T('1120,700 1190,610 1236,540 1262,470', [19, 18, 17, 16], 0, 1, false)) }); at('tuliphead', 0, 0, 1, 0, () => { cupflower(136, 574, 112, 'Y', 'R', 186, 1); cupflower(1258, 486, 118, 'R', 'Y', 18, 0) }); at('tulipleaf', 0, 0, 1, 0, () => lf('G', 1160, 690, -18, 250, 92, { b: .14, plain: true }))
    // one great rose in the middle, a smaller one on either side, each in colors of its own
    burn('rose', 7); burn('bloom'); fullrose(478, 600, 142, 'L', 'P', -16); fullrose(1032, 620, 130, 'Y', 'S', 24); fullrose(752, 560, 188, 'R', 'P', -8)
  }, 4)
  bold(() => {
    for (let j = 0; j < 4; j++) { quad(j % 2 ? 'R' : 'S', end, 0, j / 4, 1, (j + 1) / 4); quad(j % 2 ? 'R' : 'S', side, 0, j / 4, 1, (j + 1) / 4) }
    for (const [u, w] of [[.08, .05], [.845, .075]]) quad('B', (a, v) => { const [x, y] = side(a, v); return [x, y] }, u, 0, u + w, 1)
    for (const [t, v] of [[.2, .1], [.36, .16], [.52, .1]]) ink(O([side(t, v), side(t + .06, v + .04), side(t + .14, v)]), 4); for (const [t, v] of [[.6, .38], [.24, .62], [.66, .64], [.3, .4]]) ink(O([side(t, v), side(t + .05, v + .03), side(t + .13, v)]), 4)
    for (const u of [.105, .8825]) each(4, j => { const [x, y] = side(u, (j + .5) / 4); dot(x, y, 5) })
    beam(near); at('nearhub', 0, 0, 1, 0, () => r('Y', B(RING(cam, tip[0], tip[1] - 4.5, near - 6, 8, 'z'))))
    face('B', cam, [[60, 46, near - 6], [74, 47, near - 6], [84, 0, near - 10], [72, 0, near - 10]]); face('S', cam, [[74, 47, near - 6], [84, 0, near - 10], [84, 0, near - 1], [74, 47, near + 3]])
  }, 5)
  // the front row hangs over the edge
  bold(() => {
    at('overhang', 0, 0, 1, 0, () => { r('G', LOBES('262,790! 300,716! 1150,700! 1172,740! 1130,784 1040,826 920,856 780,876 660,868 520,880 400,862 300,842', 76, 20)); for (const [x, y, a, l, w, b] of [[700, 770, 102, 176, 92, .1], [770, 760, 66, 180, 92, -.12], [310, 770, 158, 170, 84, .1], [1130, 750, 16, 150, 84, .1]]) lf('M', x, y, a, l, w, { b, plain: true }) })
    bloom(368, 742, 92, 'Y', 'B', { n: 7, v: .64, heart: .3, lines: 0 }); bloom(912, 764, 100, 'P', 'Y', { n: 6, kind: 'notch', lines: 2, a: 17 }); bloom(556, 782, 116, 'S', 'Y', { n: 8, v: .66, heart: .3, lines: 1 }); bloom(1078, 744, 90, 'L', 'Y', { n: 6, kind: 'notch', lines: 2, a: 4 })
  }, 3)
  at('soil', 0, 0, 1, 0, () => { for (const t of ['-10,1420! 90,1406 210,1416 300,1446 350,1520! -10,1520!', '1040,1520! 1076,1452 1170,1412 1330,1402 1510,1396! 1510,1520!']) r('B', B(t)) })
  bold(() => {
    const stalk = (x, y, u, v, q, c, o) => { stem([[x, 1530], [mix(x, u, .4), mix(1530, v, .5)], [u, v]], 9); lf('G', mix(x, u, .4), mix(1530, v, .36), -36, 110, 58);  bloom(u, v, q, c, 'Y', o) }
    skip('G', 2); stem([[210, 1530], [222, 1480], [218, 1440]], 9); lf('G', 214, 1520, -34, 124, 60); burn('cup'); cupflower(218, 1446, 108, 'R', 'Y', 6, 0); stalk(80, 1520, 78, 1338, 94, 'S', { n: 7, v: .66, heart: .32, lines: 0 }); 
    for (const [x, h, l] of [[1440, 330, 10], [1370, 260, -10]]) lav(x, 1530, h, 'L', 'P', l, 3, 1.5); for (const [x, a, l] of [[1250, -130, 150], [1400, -70, 200], [1330, -104, 170]]) lf('G', x, 1530, a, l, 56, { plain: true }); stalk(1180, 1520, 1164, 1392, 88, 'P', { n: 6, kind: 'notch', v: .6, heart: .34, lines: 0, tilt: .74, a: -14 })
  }, 3)
}),
scene('fountain', 'Courtyard Fountain', () => {
  bg('K')
  // the courtyard: an arcade under a tiled roof, trees behind it
  pen(4, () => {
    crown('G', '-60,330 -40,170 120,90 280,150 400,300', 90, 26, 3, 38); crown('G', '1100,300 1220,150 1390,90 1550,180 1560,330', 90, 26, 3, 38); r('S', Q(-10, 380, 1520, 560)); r('O', P('-10,290 1510,290 1510,392 -10,392')); ink(L('-10,328 1510,328'), 4); each(20, i => ink(O([[i * 80 - 20, 392], [i * 80 + 20, 372], [i * 80 + 60, 392]]), 4)); each(20, i => ink(L([[i * 80 + 20, 328], [i * 80 + 20, 374]]), 4))
    for (const x of [40, 340, 920, 1220]) { const sh = ARCH(x, 480, 240, 460); r('K', sh); within(sh, () => { crown('G', [[x - 40, 960], [x - 30, 690], [x + 90, 640], [x + 200, 680], [x + 290, 760], [x + 290, 960]], 84, 20, 0, 32) }); }
    for (const x of [-20, 280, 1160, 1460]) { r('E', Q(x + 2, 600, 56, 42)) } for (const x of [580, 868]) r('E', Q(x + 2, 600, 48, 42))
  })
  r('Y', Q(-10, 930, 1520, 600)); for (const u of [-1, 1]) for (const [a, b] of [[640, 800], [700, 1010]]) ink(L([[750 + u * a, 930], [750 + u * b, 1510]]), 4)
  // an orange tree on the left, a clipped cypress on the right
  bold(() => { { const x = 158; r('O', B([K(x - 26, 940), [x - 20, 840], K(x - 24, 740), K(x + 24, 740), [x + 20, 840], K(x + 26, 940)])); crown('M', Array.from({ length: 10 }, (_, i) => [x + 138 * cos(i * 36), 650 + 132 * sin(i * 36)]), 74, 18, 3, 30); for (const [u, v] of [[-72, -30], [36, -72], [76, 26], [-20, 62], [-10, -10]]) { r('O', E(x + u, 650 + v, 27)); ink(L([[x + u - 4, 638 + v], [x + u + 6, 634 + v]]), 5) } clay(x, 1130, 200, 220, 'P', 'P', { k: .17, soil: 'G' }); hoop(x, 1010, 78, .17) }
    { const x = 1342; crown('M', [K(x, 440), [x + 38, 560], [x + 70, 720], [x + 84, 860], K(x + 74, 940), K(x - 74, 940), [x - 84, 860], [x - 70, 720], [x - 38, 560]], 62, 13, 6, 30); clay(x, 1130, 200, 220, 'P', 'P', { k: .17, soil: 'G' }); hoop(x, 1010, 78, .17); r('G', LOBES([K(x - 92, 938), [x - 50, 900], [x, 894], [x + 50, 900], K(x + 92, 938), [x, 952]], 46, 10)) } }, 4)
  // the pool: eight-sided, its walls set with tiles
  const oct = (R, q, dy = 0) => Array.from({ length: 8 }, (_, i) => [750 + R * cos(22.5 + i * 45), 1130 + q * sin(22.5 + i * 45) + dy]), rim = oct(752, 146), foot = oct(716, 138, 212), side = oct(722, 140, 30), low = oct(722, 140, 190)
  bold(() => {
    r('E', P([rim[3], rim[2], rim[1], rim[0], [rim[0][0], rim[0][1] + 212], [rim[1][0] + 6, rim[1][1] + 216], [rim[2][0] - 6, rim[2][1] + 216], [rim[3][0], rim[3][1] + 212]]))
    for (const [i, n] of [[0, 3], [1, 4], [2, 3]]) { const [a, b, c, e] = [side[i], side[i + 1], low[i + 1], low[i]], f = (u, v) => [mix(mix(a[0], b[0], u), mix(e[0], c[0], u), v), mix(mix(a[1], b[1], u), mix(e[1], c[1], u), v)]
      for (let k = 0; k < n; k++) { const g = (u, v) => f((k + u) / n, mix(.06, .98, v)), odd = (i + k) % 2; r(odd ? 'M' : 'P', P([g(0, 0), g(1, 0), g(1, 1), g(0, 1)])); r('U', B([K(...g(.5, .08)), g(.62, .38), K(...g(.92, .5)), g(.62, .62), K(...g(.5, .92)), g(.38, .62), K(...g(.08, .5)), g(.38, .38)])); } }
    r('S', P([rim[3], rim[2], rim[1], rim[0], ...oct(752, 146, 34).slice(0, 4)])); r('S', P(rim)); r('U', P(oct(664, 116, 4))) ; for (const i of [1, 2]) ink(L([rim[i], oct(664, 116, 4)[i]]), 4)
  }, 5)
  const pool = P(oct(664, 116, 4)); within(pool, () => { for (const [x, y, w] of [[300, 1090, 60], [1180, 1080, 60], [560, 1222, 60], [980, 1222, 56], [750, 1060, 50], [420, 1200, 44]]) ripple(x, y, w, 4) }); ink(pool, 6)
  bold(() => {
    // pedestal and the great bowl with its flutes
    turned('E', 750, 1160, [[74, 400, true], [58, 350], [50, 270], [78, 190], [96, 130], [80, 84], [130, 34, true], [136, 0, true]], .16); hoop(750, 1160 - 128, 96, .16); hoop(750, 1160 - 84, 82, .16); hoop(750, 1160 - 346, 58, .16)
    const bowl = TURN(750, 826, [[326, 96, true], [306, 50], [220, 4], [96, -26, true]], .15); r('S', bowl); within(bowl, () => { for (let i = -5; i <= 5; i++) { const u = i / 5.4, e = Math.sqrt(1 - u * u); ink(O([[750 + 326 * u, 742 + 48 * e], [750 + 300 * u, 790 + 44 * e], [750 + 210 * u, 834 + 30 * e], [750 + 90 * u, 856 + 14 * e]]), 5) } }); ink(bowl, 6)
    turned('E', 750, 826, [[348, 136, true], [342, 96, true]], .15); r('E', E(750, 690, 348, 52)); r('U', E(750, 678, 298, 27))
    // the small bowl above it, and a pine cone at the very top
    turned('E', 750, 706, [[42, 200, true], [32, 150], [32, 90], [54, 36], [74, 0, true]], .16); hoop(750, 706 - 46, 50, .16); turned('S', 750, 500, [[158, 44, true], [140, 16], [84, -10], [44, -22, true]], .16); turned('E', 750, 500, [[176, 76, true], [172, 44, true]], .2); r('E', E(750, 424, 176, 35)); r('U', E(750, 423, 164, 29))
    turned('E', 750, 428, [[26, 40, true], [34, 0, true]], .16); 
  }, 5)
  // the water: every jet is one thrown curve, thin where it leaves, wider as it falls, white where it lands
  const X = (f, x) => 750 + f * x
  const jet = (f, x0, y0, xa, ya, y1, w0, w1) => { const h = y0 - ya, g = xa - x0, x1 = xa + g * Math.sqrt((y1 - ya) / h), n = 28, p = Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, 1 - (1 - i / n) ** 1.25); return [X(f, x), ya + h * ((x - xa) / g) ** 2] }); r('M', T(p, Array.from({ length: 5 }, (_, i) => mix(w0, w1, i / 4)))); return [p, X(f, x1)] }
  const spill = (f, x0, y0, dx, y1, w0, w1) => { const at1 = (t, s) => { const w = mix(w0, w1, t) / 2, u = Math.atan2(2 * (y1 - y0) * t + 30, dx), px = X(f, x0 + dx * t), py = y0 + (y1 - y0) * t * t; return [px + f * s * w * Math.sin(u), py - s * w * Math.cos(u)] }, ts = [.02, .12, .26, .42, .58, .74, .88, 1], a = ts.map(t => at1(t, 1)), b = ts.map(t => at1(t, -1)); r('M', [...O(a), ['L', ...b.at(-1)], ...O([...b].reverse()).slice(1), ['Z']]); ink(O([.3, .45, .6, .72].map(t => at1(t, .1))), 4); ink(O([.62, .74, .86, .94].map(t => at1(t, -.25))), 4); return X(f, x0 + dx) }
  const foam = (x, y, w) => { ink(E(x, y + w * .1, w * 1.5, w * .4), 4); r('M', LOBES([[x - w, y + w * .1], [x - w * .6, y - w * .26], [x, y - w * .4], [x + w * .6, y - w * .26], [x + w, y + w * .1], [x, y + w * .26]], w * .5, w * .16)); ink(O([[x - w * .4, y], [x - w * .2, y - w * .14], [x, y]]), 4); ink(O([[x + w * .14, y + w * .02], [x + w * .34, y - w * .12], [x + w * .5, y + w * .04]]), 4) }
  bold(() => {
    for (const f of [-1, 1]) { const [, a] = jet(f, 14, 290, 90, 140, 690, 9, 17); r('M', LOBES([[a - 46, 694], [a - 34, 672], [a, 660], [a + 34, 672], [a + 46, 694], [a, 700]], 28, 8)) }
    skip('M', 2)
    const cone = B('750,268! 788,300 800,344 780,386 750,396 720,386 700,344 712,300'); r('O', cone); short(cone, () => { for (const [y, l] of [[296, [0]], [322, [-20, 20]], [346, [-42, 0, 42]], [370, [-22, 22]]]) for (const u of l) ink(O([[736 + u, y - 8], [750 + u, y + 6], [764 + u, y - 8]]), 5) }, 12); ink(cone, 6)
    for (const f of [-1, 1]) { foam(spill(f, 338, 712, 104, 1096, 40, 62), 1102, 62); foam(spill(f, 196, 746, 64, 1160, 48, 72), 1170, 72)
      for (const [x, y, a, k] of [[338, 712, -38, 1], [204, 742, -10, 1.12]]) at('shell', X(f, x), y, [f * k, k], f * a, () => { r('Y', B('-14,-26! 14,-26! 40,4 44,26! 34,42 16,34! 0,48 -16,34! -34,42 -44,26! -40,4')); for (const q of [-1, 1]) ink(L([[q * 6, -10], [q * 13, 14]]), 5) }) }
  }, 3)
  // a bowl of flowers at either corner of the pool
  bold(() => { for (const [x, c, h] of [[150, 'P', 'Y'], [1350, 'Y', 'O']]) { const f = x < 750 ? 1 : -1, y0 = clay(x, 1462, 240, 150, 'O', 'O', { k: .17, taper: .74, soil: 'G', rim: .38 }); skip('G'); lf('M', x + 60 * f, y0 - 100, f > 0 ? -24 : -156, 116, 66, { veins: 0 }); lf('M', x - 2 * f, y0 - 30, 90, 84, 66, { veins: 0 }); skip('G'); bloom(x - f * 66, y0 - 32, 72, c, h, { n: 6, v: .62, lines: 0 }); burn('bloom'); bloom(x + f * 6, y0 - 142, 80, c === 'P' ? 'O' : 'P', 'Y', { n: 7, v: .62, lines: 0 }); bloom(x + f * 60, y0 - 26, 72, c, h, { n: 6, v: .62, lines: 0 }) } }, 4)
}),
scene('steppingstones', 'Stepping-Stone Path', () => {
  bg('K'); pen(4, () => { r('Y', E(1230, 150, 92)); crown('M', '-60,640 -60,250 60,130 230,170 330,290 380,440 400,640', 104, 28, 0); crown('M', '1080,640 1110,470 1180,360 1300,300 1430,290 1570,370 1570,640', 104, 28, 0); bows(70, 300, 44, 3, -6); bows(250, 330, 40, 3, 14); bows(1290, 390, 42, 3, -12); bows(1420, 360, 36, 3, 8) })
  // a picket fence with a gate under a tiled roof
  pen(5, () => { for (const y of [470, 570]) r('O', Q(-10, y, 1520, 36)); for (const x of [496, 988]) at('picket', x, 0, 1, 0, () => r('Y', P('0,650 0,440 22,404 44,440 44,650'))); for (let i = 0; i < 19; i++) { const x = 4 + i * 98; if (x > 480 && x < 1010) continue; if (x > 1460) { skip('S'); continue } r(i % 2 ? 'S' : 'Y', P([[x, 650], [x, 440], [x + 22, 404], [x + 44, 440], [x + 44, 650]])) } })
  bold(() => at('gate', 772, 664, 1, 0, () => at('in', -700, -774, 1, 0, () => {
    for (const x of [500, 850]) { r('S', Q(x, 330, 50, 440)); skip('O') } r('S', Q(500, 392, 400, 40))
    { const n = 5, t = u => 560 - 70 * Math.sin(Math.PI * u); for (let i = 0; i < n; i++) { const x = 556 + i * 57.6; r(i % 2 ? 'L' : 'P', B([K(x, 764), K(x, t(i / n)), K(x + 57.6, t((i + 1) / n)), K(x + 57.6, 764)])) } } for (const y of [586, 722]) r('O', Q(556, y, 288, y > 700 ? 44 : 34)); dot(820, 662, 9)
    r('R', B([K(420, 350), K(560, 190), K(840, 190), K(980, 350)])); for (const y of [242, 276, 310]) { const e = (y - 190) * .875; ink(L([[560 - e, y], [840 + e, y]]), 4) } for (const [y0, y1, n, o] of [[190, 242, 3, 0], [242, 276, 3, .5], [276, 310, 4, 0], [310, 350, 4, .5]]) for (let i = 1; i < n; i++) { const f = (y, u) => { const e = (y - 190) * .875; return [mix(560 - e, 840 + e, u), y] }, u = (i + o * .5 - .25) / n; ink(L([f(y0, u), f(y1, u)]), 4) } r('O', RR(540, 166, 320, 36, 12))
  })), 4)
  land('G', '-10,664 400,650 1100,650 1510,664', 1510, 5)
  // the stones lie flat in the lawn, a stride of grass between them, and shrink by one rule towards the gate
  const Z = [3.6, 2.68, 2.04, 1.56, 1.2, .94], Xs = [792, 738, 808, 700, 838, 690], stones = Z.map((z, i) => [Xs[i], 434 + 928 / z, 450 / z, 124 / z, 46 / z, z, i])
  const slab = ([x, y, w, h, d, z, i]) => { const ring = Array.from({ length: 10 }, (_, k) => { const a = k * 36 + 10 + i * 23, q = 1 + .075 * Math.sin(k * 2.3 + i * 1.7); return [x + w / 2 * q * cos(a), y + h / 2 * q * sin(a)] })
    skip('L'); ink(B(ring.map(p => [p[0], p[1] + 5 + 12 / z])), 8, true); r('S', B(ring))
    const p = (u, v) => [x + u * w, y + v * h]; if (z < 2.2) { ink(L([p(.2, -.47), p(.14, -.2), p(.22, -.06), p(.17, .12)]), 4); ink(L([p(-.3, .02), p(-.22, .1), p(-.12, .06)]), 4) } if (z < 1.5) ink(L([p(.22, -.06), p(.32, .02)]), 4) }
  // planted borders to both sides of the way, mound behind mound, that lead up to the gate
  const mound = (c, x, y, w, h, list = []) => at('mound', 0, 0, 1, 0, () => { r(c, LOBES([[x - w / 2, y - h * .1], [x - w * .42, y - h * .62], [x - w * .14, y - h], [x + w * .2, y - h * .96], [x + w * .44, y - h * .56], [x + w / 2, y - h * .06], [x + w * .2, y + h * .1], [x - w * .22, y + h * .1]], Math.max(34, w * .15), Math.max(8, w * .035))); for (const [u, v, q, k] of list) at('moundflower', x + u * w, y - v * h, 1, u * 160, () => { r(k, PETALS(5, q * .64, q)); if (q > 42) ink(E(0, 0, q * .26), 4); else dot(0, 0, 5) }) })
  bold(() => {
    mound('Y', 530, 716, 150, 74); mound('M', 372, 732, 230, 108, [[-.2, .5, 39, 'P'], [.2, .54, 39, 'P']])
    mound('L', 466, 834, 240, 116, [[-.06, .54, 40, 'S'], [.28, .44, 39, 'S']])
    mound('Y', 990, 716, 160, 78); mound('M', 1150, 736, 250, 114, [[-.24, .48, 39, 'R'], [.08, .6, 39, 'R']])
    mound('P', 1080, 842, 250, 122, [[-.2, .48, 40, 'Y'], [.16, .58, 40, 'Y']])
  }, 3)
  bold(() => { mound('M', 380, 966, 290, 142); bows(440, 912, 34, 3, 12); mound('M', 1104, 980, 260, 126); bows(1060, 924, 34, 3, -14); bows(1134, 938, 32, 3, 8) }, 3)
  bold(() => { mound('L', 1090, 1104, 270, 140, [[-.24, .42, 44, 'S'], [.06, .6, 46, 'S']]); mound('Y', 392, 1116, 300, 150, [[.1, .66, 46, 'P'], [.32, .34, 46, 'P']]) }, 3)
  bold(() => { for (const s of stones) slab(s) }, 4)
  grassTicks([[620, 850, .7], [900, 770, .6], [640, 1150, 1], [560, 1290, 1.1]])
  // the left border: two foxgloves, and before them one fern that arches from a single crown
  bold(() => {
    foxspire(112, 1500, 920, 'P', 'S', 10, 5, 1.2, .5, { green: 'M', to: .9 }); foxspire(292, 1500, 730, 'L', 'S', 10, 4, 1.05, .55, { green: 'M', to: .88 })
    const X = 190, Y = 1500
    for (const [c, t, w] of [['M', [[X, Y], [110, 1290], [20, 1190], [-70, 1160]], 150], ['M', [[X, Y], [270, 1280], [350, 1190], [450, 1170]], 150], ['G', [[X, Y], [196, 1360], [192, 1220], [186, 1100]], 170], ['M', [[X, Y], [80, 1400], [-10, 1370], [-90, 1390]], 150], ['M', [[X, Y], [300, 1390], [400, 1350], [510, 1390]], 150]]) fernA(c, t, w, 9)
  }, 4)
  // the right one: a rose bush
  bold(() => {
    lupin(1446, 1010, 440, { c: 'P', c2: 'L', lean: 6, rows: [2, 3, 2, 3, 2, 1], from: .38, green: 'M' }); lupin(1268, 1030, 390, { lean: -12, rows: [2, 3, 2, 2, 1], from: .44, green: 'M' })
    const leaves = (x, y, a, l) => { for (const [d, k] of [[-52, .8], [52, .8], [0, 1]]) lf('M', x, y, a + d, l * k, l * k * .62, { teeth: 6, veins: 0 }) }
    leaves(1160, 1180, 200, 130); skip('M', 9); burn('ivy', 0); leaves(1130, 1370, 172, 120); skip('M', 3)
    crown('G', '1130,1530 1120,1380 1130,1220 1180,1080 1290,960 1420,930 1570,960 1570,1560', 80, 22, 0, 32)
    for (const [x, y, a, l] of [[1200, 1290, 160, 120], [1420, 1130, 250, 110], [1350, 1400, 100, 120], [1480, 1330, 20, 110], [1210, 1440, 140, 110]]) leaves(x, y, a, l)
    garden(1230, 1140, 108, 'R', 'P', 0, -8); siderose(1420, 1040, 92, 'R', 'P', 14); garden(1450, 1240, 112, 'P', 'R', 0, 20); garden(1290, 1360, 104, 'P', 'R', 0, 60); siderose(1440, 1436, 92, 'R', 'P', -10);
  }, 4)
}),
scene('rosearbor', 'Trellis of Roses', () => {
  bg('K')
  // a woven lattice: every lath runs over one, under the next
  pen(5, () => { const a = 57, s = 330, h = 25, u = [cos(a), sin(a)], v = [cos(-a), sin(-a)], g = h / Math.sin(2 * a * D), at0 = (i, j) => [750 + (i + j) * s * u[0], 750 + (i - j) * s * u[1]]
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const [x, y] = at0(i, j); if (x < -330 || x > 1830 || y < -330 || y > 1830) continue; const [p, q] = (i + j) % 2 ? [u, v] : [v, u], l = s - g, k = (e, f) => [x + p[0] * (e * l) + q[0] * f * g, y + p[1] * (e * l) + q[1] * f * g]; r((i + j) % 2 ? 'S' : 'Y', P([k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)])); dot(x, y, 6) } })
  const spray = (x, y, a, k = 1, n = 3) => at('spray', x, y, k, a, () => { const one = (x, y, a, l, w, teeth) => { lf('G', x, y, a, l, w, { teeth, plain: true }); ink(L([[x + l * .15 * cos(a), y + l * .15 * sin(a)], [x + l * .66 * cos(a), y + l * .66 * sin(a)]]), 5) }; stem('0,0 60,-6 124,0', 11); if (n > 2) for (const [b, w] of [[66, 88], [-62, 92]]) one(66, -3, b, 150, w, 6); one(116, 0, 0, 170, 100, 7) })
  const bud = (x, y, u, v, q, a) => { at('stalk', 0, 0, 1, 0, () => r('G', T([[x, y], [mix(x, u, .5) + 10, mix(y, v, .5) + 8], [u, v]], [16, 15, 15], 0, 1, false))); garden(u + 60 * q / 100 * sin(a), v - 60 * q / 100 * cos(a), q, 'R', 'P', 2, a) }
  bold(() => {
    burn('spray'); spray(300, 1392, 14, 1.05); spray(300, 860, 214, .8); spray(796, 420, -150, .9, 1); burn('spray'); spray(960, 1130, 100, 1); spray(1250, 1150, -70, 1.05); spray(1330, 1200, 100, .95, 1); spray(140, 330, 40, .5, 1); spray(1000, 60, 4, 1); spray(700, 920, -40, 1); spray(1200, 330, -30, .95); spray(1090, 480, 96, .9)
    bud(800, 290, 640, 150, 92, -40); bud(1120, 1150, 1096, 900, 98, 6); bud(150, 300, 420, 196, 88, 52)
    r('B', UNION(T('330,1540 285,1400 205,1240 190,1060 270,890 450,830 660,810 785,690 790,500 800,280 940,110 980,-40', [24, 24, 23, 22, 22, 21, 21, 20, 20, 19, 18, 18], 0, 1, false), T('618,806 690,872 782,990 900,1108 1230,1150 1540,1310', [20, 19, 19, 19, 18, 18], 0, 1, false), T('215,1000 120,830 126,560 140,330 100,90', [20, 19, 18, 18, 17], 0, 1, false),
      T('796,330 900,400 1060,410', [18, 17, 17], 0, 1, false), T('780,620 860,640 920,690', [17, 17, 17], 0, 1, false), T('290,1400 210,1420 140,1420', [18, 17, 17], 0, 1, false))); skip('B', 2); at('sidecane', 0, 0, 1, 0, () => r('B', T('1140,480 1270,580 1420,640', [18, 17, 17], 0, 1, false)))
  }, 3)
  bold(() => {
    garden(960, 130, 128, 'P', 'S', 1, 26); garden(560, 590, 205, 'R', 'P', 0, -10); at('mirror', 424, 1078, [-1, 1], 0, () => garden(0, 0, 186, 'P', 'S', 0, -4)); garden(290, 430, 130, 'P', 'S', 1, -28); garden(930, 700, 122, 'R', 'P', 1, 24)
    openrose(1290, 1130, 168, 'R', 'P', 8); // one rose upright and seen from the side: sepals, two petals that have fallen open, and the closed cup
    at('sidestem', 0, 0, 1, 0, () => r('G', T('790,1540 772,1480 764,1396', [18, 17, 16], 0, 1, false))); at('siderose', 758, 1270, 1.32, -6, () => {
      r('P', B('0,82! 66,84 134,54 160,4 142,-26 106,-24 60,-4!')); r('R', B('0,82! -68,82 -134,46 -158,-6 -138,-34 -104,-28 -60,-6!'))
      r('S', B('-66,-56! -66,-100 -34,-126 2,-114 38,-128 68,-98 66,-56! 0,10')); ink(O('-38,-70 -30,-98 4,-102 32,-88 26,-66 2,-60 -12,-76 6,-86'), 5)
      r('P', B('-72,-76! -46,-50 -14,-34 22,-10 44,30 26,68 0,82! -60,72 -94,26 -90,-32')); r('R', B('74,-78! 36,-66 0,-38 -20,8 -14,52 0,82! 60,72 96,24 92,-34'))
      ink(O('-138,-4 -128,20 -108,38'), 4); ink(O('142,6 132,28 112,46'), 4); ink(O('-68,-30 -66,6 -50,36'), 4); ink(O('66,-38 64,2 46,38'), 4)
      r('G', B('0,70! -44,72 -80,96 -92,138! -52,120 -24,112 0,104!')); r('G', B('0,70! 42,72 70,92 82,128! 50,118 24,112 0,104!')); r('G', B('-22,84 0,64 22,84 16,108 -16,108')) }); burn('side'); burn('rose', 2); garden(110, 100, 132, 'R', 'P', 0, 20); garden(1110, 380, 160, 'R', 'P', 0, 24); garden(1420, 1390, 120, 'P', 'S', 0, 0); garden(130, 1400, 124, 'R', 'P', 1, -30); garden(1430, 640, 120, 'P', 'S', 1, -20)
  }, 4)
}),
scene('birdbath', 'Morning Birdbath', () => {
  bg('K'); pen(4, () => { r('Y', E(250, 420, 128)); cloud(1392, 604, .4, 'S', 0) })
  pen(4, () => crown('M', '-60,1100 -60,800 110,720 290,730 460,790 750,780 1040,800 1220,756 1400,700 1560,790 1560,1100', 96, 24, 5, 40))
  land('G', '-10,1010 400,980 1100,990 1510,1010', 1510, 5); grassTicks([[520, 1130], [1010, 1100, 1.1], [900, 1190], [340, 1070]])
  // a bough of blossom reaches right across the sky
  bold(() => {
    r('B', UNION(T('1540,250 1330,216 1120,160 880,150 640,186 420,176 270,120', [36, 29, 23, 18, 14, 10, 6]), T('1300,214 1220,274 1150,296', [18, 12, 7]), T('1420,236 1350,130 1270,40', [20, 14, 8]), T('820,156 740,90 650,60', [14, 9, 6]), T('600,186 540,250 470,282', [12, 9, 6])))
    for (const [x, y, a, l, c] of [[1230, 190, -84, 128, 'G'], [1040, 156, 62, 126, 'G'], [1152, 296, 158, 126, 'G'], [1214, 278, 92, 100, 'M'], [1266, 44, 190, 120, 'M'], [1384, 180, -20, 130, 'G'], [1460, 250, 78, 130, 'M'], [272, 120, 196, 126, 'G'], [380, 166, -66, 116, 'M'], [470, 282, 160, 122, 'G'], [650, 60, 196, 118, 'M'], [560, 226, 60, 112, 'M'], [900, 150, -70, 118, 'G'], [730, 172, 74, 112, 'G']]) lf(c, x, y, a, l, l * .5, { veins: 0 })
    for (const [x, y, q, a, t] of [[1030, 130, 74, 0, .9], [1310, 236, 84, 20, 1], [1430, 392, 72, 40, .9], [800, 130, 72, 10, .92], [520, 172, 76, -14, .92], [1160, 84, 64, 10, .9]]) bloom(x, y, q, 'P', 'Y', { n: 5, v: .5, kind: 'notch', heart: .34, a, tilt: t, lines: 0, seeds: false })
    for (const [x, y, a] of [[330, 214, 200], [934, 236, 170]]) { ink(L([[x, y - 20], [x + (x < 500 ? 26 : -14), y - 74]]), 7); bud(x, y, 58, 'P', a) }
  }, 4)
  // the bath
  bold(() => {
    turned('E', 750, 1450, [[96, 560, true], [84, 500], [64, 420], [58, 300], [70, 180], [104, 90], [122, 70, true]], .2)
    for (const u of [-.55, 0, .55]) ink(O([[750 + 74 * u, 960], [750 + 60 * u, 1080], [750 + 60 * u, 1200], [750 + 96 * u, 1350]]), 4)
    turned('E', 750, 1450, [[122, 72, true], [150, 60], [150, 36, true]], .2); turned('S', 750, 1450, [[190, 38, true], [206, 0, true]], .2); hoop(750, 930, 92, .2, 5)
    turned('E', 750, 900, [[420, 118, true], [380, 56], [280, 4], [160, -20], [110, -40, true]], .2)
    for (const u of [-.66, -.33, 0, .33, .66]) ink(O([[750 + 408 * u, 794 + 84 * Math.sqrt(1 - u * u)], [750 + 318 * u, 838 + 62 * Math.sqrt(1 - u * u)], [750 + 216 * u, 862 + 64 * Math.sqrt(1 - u * u)]]), 4)
    turned('S', 750, 900, [[446, 150, true], [440, 112, true]], .2); r('S', E(750, 750, 446, 89)); r('U', E(750, 744, 384, 60))
  }, 5)
  // rings run out from the bather
  within(E(750, 744, 376, 54), () => { for (const t of ['470,744 520,756 584,762', '520,726 560,732 612,734', '610,776 650,782 690,784']) ink(O(t), 5) })
  // it sits in the water, breast to us and head turned, a wing thrown up to either side; each wing is an arm from the
  // shoulder to the wrist, with the long quills fanned from the hand and the short ones hanging from the forearm
  const quill = (l, w) => B([K(0, -w * .2), [l * .4, -w * .42], [l * .8, -w * .5], [l * .97, -w * .26], [l, w * .06], [l * .94, w * .36], [l * .7, w * .5], [l * .4, w * .4], K(0, w * .2)])
  bold(() => within(B('400,200! 1300,200! 1300,772! 400,772!'), () => at('bather', 900, 792, 1.16, 0, () => {
    for (const [s, dip] of [[1, 10], [-1, 27]]) at('wing', 0, 0, [s > 0 ? 1 : -.9, s > 0 ? 1 : .95], 0, () => at('turn', 44, -128, 1, dip, () => {
      const q = (x, y, a, l, w, c) => at('quill', x, y, 1, a, () => { r(c, quill(l, w)); ink(L([[l * .58, 0], [l * .86, 0]]), 4) })
      const low = s < 0 ? 26 : 0
      for (const [x, y, a, l, c] of [[18, 4, 58 - low, 118, 'E'], [44, -18, 42 - low * .8, 130, 'B'], [68, -42, 26 - low * .5, 142, 'E']]) q(x, y, a, l, 54, c)
      for (const [x, y, a, l, c] of [[88, -62, 10, 152, 'B'], [100, -76, -6, 160, 'E'], [108, -90, -22, 166, 'B'], [112, -100, -38, 166, 'E']]) q(x, y, a, l, 54, c)
      // the arm with its smooth leading edge, and below it two rows of coverts that end in even scallops
      const lead = '-40,40! -30,-16 14,-66 66,-108 124,-142 176,-164!', fringe = (t, n, h) => LOBES(t, n, h, false).map(([o, ...v]) => [o === 'M' ? 'L' : o, ...v]), arm = (t, n, h) => [...O(lead), ...fringe(t, n, h), ['Z']]
      r('S', arm([[176, -164], [176, -112], [136, -56], [88, -6], [28, 44], [-20, 66]], 46, 11)); at('shoulder', 0, 0, 1, 0, () => r('E', arm([[176, -164], [132, -112], [82, -66], [34, -18], [-14, 32]], 42, 9)))
    }))
    const body = B('-92,0 -84,-70 -62,-128 -50,-160 -52,-206 -18,-238 26,-234 52,-202 50,-160 62,-128 86,-70 92,0 60,40 0,50 -60,40'); r('E', body)
    within(body, () => r('P', B('-70,-176! -36,-190 -10,-176 6,-150 40,-128 60,-90 60,-30 40,60! -100,60! -110,-80'))); ink(body, 6)
    r('Y', B('-42,-210! -74,-203 -106,-184! -76,-168 -48,-163!'))
    for (const [u, v] of [[-34, -128], [0, -118], [-54, -92], [-16, -84], [24, -88], [-36, -54], [6, -48]]) ink(O([[u - 11, v - 7], [u, v + 4], [u + 11, v - 7]]), 4)
    dot(-18, -202, 10, 11); ink(E(-18, -202, 17, 18), 3)
  })), 4)
  // the splash about its breast
  bold(() => { r('M', B('716,776! 722,752 706,728! 738,740 754,758! 762,736 758,710! 786,732 802,760! 822,748 830,730! 846,750 860,766! 886,758 912,766! 936,754 948,730! 958,750 972,768! 994,756 1020,746! 1014,762 1026,776! 990,794 880,800 766,794')); for (const t of ['776,776 830,782 886,780', '926,778 956,776']) ink(O(t), 4) }, 2)
  bold(() => robin(342, 774, .98, -1, { c: 'E', breast: 'P', wing: 'B', beak: 1.2 }), 4)
  for (const [x, y, k, a] of [[690, 456, 1.5, -24], [570, 490, 1.1, -36], [1030, 440, 1.3, 14], [800, 404, 1.1, -8]]) at('drop', x, y, k, a, () => { r('M', B('0,-34! 18,4 0,20 -18,4')) })
  // the flower bed at its foot
  bold(() => {
    spears('M', 'M', 50, 1540, [[-108, 230, -.08], [-66, 270, .1]], 92); skip('M'); spears('M', 'M', 1462, 1540, [[-118, 280, -.1], [-76, 250, .08]], 92); skip('M')
    for (const [t, q, c, o] of [['206,1530 196,1330 150,1150', 104, 'P', { n: 7, v: .66, tilt: .8, heart: .36, a: -12, lines: 0 }], ['330,1530 342,1390 344,1270', 98, 'P', { n: 7, v: .66, tilt: .86, heart: .34, a: 10, lines: 0 }], ['1330,1530 1322,1340 1360,1130', 108, 'P', { n: 7, v: .66, tilt: .8, heart: .36, a: 12, lines: 0 }]]) { at('bedstalk', 0, 0, 1, 0, () => r('M', T(t, [17, 16, 15], 0, 1, false))); const [x, y] = t.split(' ').at(-1).split(',').map(Number); bloom(x, y, q, c, 'Y', o) }
    skip('G', 5); { lf('M', 206, 1500, -46, 130, 74); skip('G', 0) }
    for (const [x, h, l, rows] of [[1092, 300, -12, [2, 3, 2, 1]], [1200, 390, 0, [2, 3, 2, 3, 1]]]) lupin(x, 1530, h, { c: 'U', c2: 'P', green: 'M', lean: l, rows, from: .42 })
    for (const [a, l] of [[-112, 100], [-34, 170], [-108, 180], [-66, 190]]) lf('M', 952, 1530, a, l, 74); for (const [a, l] of [[-150, 170], [-40, 160], [-96, 190]]) lf('M', 556, 1530, a, l, 74); bloom(440, 1440, 74, 'S', 'Y', { n: 8, v: .68, heart: .34, lines: 0 })
  }, 3)
}),
scene('veggiepatch', 'Vegetable Patch', () => {
  bg('K'); pen(4, () => { crown('M', '-60,900 -60,640 80,590 260,640 430,600 640,650 860,600 1060,640 1250,590 1420,630 1570,600 1570,900', 110, 24, 0, 38) })
  land('G', '-10,860 500,850 1000,850 1510,860', 1510, 5)
  // the bed: a box of thick boards, seen from in front and a little above
  bold(() => { r('B', P('190,800 1310,800 1450,1180 50,1180')); at('sideboard', 0, 0, 1, 0, () => { r('O', P('176,786 1324,786 1324,826 176,826')); for (const f of [-1, 1]) { const X = x => 750 + f * x; r('S', P([[X(590), 776], [X(546), 776], [X(638), 1190], [X(716), 1190]])); ink(O([[X(594), 860], [X(600), 900], [X(614), 950]]), 4); ink(O([[X(640), 1030], [X(650), 1080], [X(662), 1120]]), 4) } }) }, 5)
  for (const [x, y, w] of [[560, 1130, 40], [600, 1040, 36], [1040, 1120, 40], [1020, 960, 34], [130, 1150, 34], [580, 960, 30]]) ink(O([[x - w, y], [x - w * .3, y - w * .5], [x + w * .5, y - w * .45], [x + w, y]]), 4)
  // canes and rails, and on each cane one tomato plant
  const tomato = (x, y, q, c = 'R', a = 0, name = 'tomato') => at(name, x, y, (q + 6) / 100, a, () => { r(c, B('0,-78 58,-88 98,-34 92,46 44,90 -44,90 -92,46 -98,-34 -58,-88')); r('G', B('-9,-122! 9,-122! 14,-92 40,-88 84,-66! 56,-60 40,-52! 44,-34 60,-8! 32,-20 18,-36! 10,-16 -4,2! -14,-18 -18,-38! -34,-22 -60,-10! -48,-36 -42,-54! -58,-60 -84,-70! -42,-90 -14,-92')); if (q > 44) ink(O('70,-6 72,20 56,46'), 5) })
  const stalk = (x, y, s, list) => { const e = list.at(-1); ink(O([[x, y], [x + s * 50, y - 10], [x + s * 88, y + 40], [x + s * e[0], y + e[1] - e[2] * .9]]), 8) }
  const truss = (x, y, s, list) => { stalk(x, y, s, list); for (const [u, v, q, c] of list) tomato(x + s * u, y + v, q, c, s * (u - 80) * .12, 'tom') }
  // three plants on canes that are higher than the page. What grows to the far side of a cane passes behind it, so that the cane stays whole.
  const vines = [[300, 1, [[130, 1, -12, 200], [150, -1, -10, 220, 'M']], [[310, 1, [[66, 84, 56, 'R'], [166, 116, 52, 'O']]], [350, -1, [[120, 90, 56, 'O']]], [530, -1, [[130, 84, 54, 'R']]]]],
    [750, -1, [[250, -1, -18, 214, 'M'], [150, 1, -14, 214]], [[470, -1, [[70, 84, 56, 'R'], [170, 112, 52, 'Y']]], [330, 1, [[126, 84, 56, 'O']]], [540, 1, [[130, 84, 56, 'R']]]]],
    [1200, 1, [[150, 1, -14, 214, 'M'], [230, -1, -14, 214], [640, 1, 0, 214]], [[300, 1, [[70, 88, 56, 'R'], [164, 116, 52, 'Y']]], [390, -1, [[124, 84, 56, 'R']]], [500, 1, [[90, 84, 54, 'O']]]]]]
  bold(() => { skip('S'); r('S', Q(290, 440, 920, 34)) }, 4)
  const vineleaf = (x, f, [y, s, a, l, c = 'G']) => at('vineleaf', 0, 0, 1, 0, () => { const e = s > 0 ? a : 180 - a, X = x + (s === f ? f * 50 : s * 2), o = s === f ? 10 : 0; ink(L([[X + s * o, y + 6], [X + .2 * l * cos(e), y + .2 * l * sin(e)]]), 7); tomleafsA(c, X, y, e, l) })
  bold(() => { for (const [x, f, leaves, fruit] of vines) { for (const q of leaves) if (q[1] !== f) vineleaf(x, f, q); for (const [y, s, list] of fruit) if (s !== f) truss(x, y, s, list) } }, 3)
  bold(() => { for (const x of [300, 750, 1200]) r('Y', Q(x - 21, -30, 42, 880)) }, 4)
  bold(() => { for (const [x, f, leaves, fruit] of vines) {
    r('G', T([[x + f * 34, 860], [x + f * 40, 720], [x + f * 30, 560], [x + f * 41, 400], [x + f * 30, 240], [x + f * 40, 100], [x + f * 32, -30]], [20, 20, 20, 19, 19, 18, 18], 0, 1, false))
    for (const y of [690, 530, 210]) for (const d of [0, 14]) ink(O([[x - f * 2, y + d + 5], [x + f * 16, y + d - 2], [x + f * 36, y + d + 4]]), 6)
    for (const q of leaves) if (q[1] === f) vineleaf(x, f, q); for (const [y, s, list] of fruit) if (s === f) truss(x + f * 46, y, s, list) } }, 3)
  burn('tomato', 14)
  // a row of lettuces, frilled
  const lettuce = (x, y, q, t = 0, v = 0) => { for (const [a, l, w, c] of [[-158, .98, .72, 'G'], [-22, .98, .72, 'M'], [-122, 1.12, .8, 'M'], [-58, 1.12, .8, 'G'], [-90, 1.16, .84, 'M'], ...v ? [[-128, .86, .7, 'M'], [-52, .8, .66, 'G']] : [[-138, .74, .62, 'G'], [-42, .74, .62, 'M'], [-90, .78, .72, 'G']]]) headleafA(c, x, y, a + t, q * l, q * w, .15, .05) }
  bold(() => { lettuce(250, 900, 150, -5); lettuce(562, 890, 158, 6, 1); lettuce(884, 892, 146, -8); lettuce(1200, 896, 156, 4, 1) }, 3)
  // two great cabbages and a third
  const cabbage = (x, y, q, t = 0) => at('cabbage', x, y, [q / 100, q / 100 * .86], t, () => {
    for (const [a, l, w, c] of [[-146, 128, 120, 'G'], [-34, 128, 120, 'G'], [-108, 126, 112, 'M'], [-70, 126, 112, 'G'], [-176, 134, 112, 'M'], [-4, 134, 112, 'M']]) headleafA(c, 0, 6, a, l, w, .3, .045)
    const ball = B('0,-84 50,-70 76,-24 70,28 36,62 0,70 -36,62 -70,28 -76,-24 -50,-70'); r('M', ball)
    within(ball, () => { r('G', B([K(-120, -120), K(26, -120), [34, -70], [16, -30], [30, 6], [10, 40], K(14, 100), K(-120, 100)])); for (const v of ['-4,66 -30,20 -40,-30 -26,-70', '-34,24 -52,4 -66,-2', '-41,-24 -56,-40', '-30,16 -10,-6 -4,-30', '-38,-24 -20,-44 -12,-58', '36,30 45,8 43,-16', '45,8 56,-4']) ink(O(v), 4) }); ink(ball, 6)
    for (const [a, l, w, c] of [[152, 128, 108, 'G'], [28, 128, 108, 'G'], [90, 104, 128, 'M']]) headleafA(c, ...at2(26, a), a, l - 26, w, .34, .05)
  })
  bold(() => { cabbage(1120, 1022, 112, 3); cabbage(310, 1060, 152, -3); cabbage(800, 1064, 146, 2) }, 4)
  // the boards in front, over the feet of the plants
  bold(() => { r('S', Q(60, 1176, 1380, 118)); r('Y', Q(60, 1294, 1380, 118)); for (const x of [30, 1400]) r('B', RR(x, 1140, 76, 300, 10)) }, 5)
  for (const t of ['140,1216 260,1206 380,1218', '460,1250 600,1240 720,1254', '760,1210 860,1202 960,1212', '150,1350 300,1338 420,1354', '620,1330 720,1322 800,1332']) ink(O(t), 4); for (const x of [68, 1438]) for (const y of [1236, 1352]) dot(x, y, 7)
  // the basket with the harvest
  bold(() => at('basket', 1140, 1470, 1, 0, () => {
    const arch = q => O([[-190 + q, -200], [-180 + q, -290], [-112 + q, -346], [0, -364], [112 - q, -346], [180 - q, -290], [190 - q, -200]]); r('Y', [...arch(0), ['L', 156, -200], ...O([[156, -200], [146, -274], [90, -314], [0, -329], [-90, -314], [-146, -274], [-156, -200]]).slice(1), ['Z']])
    r('L', B('60,-150! 34,-206 40,-262 78,-286 116,-262 124,-206 104,-150!')); r('G', B('36,-256! 52,-288 68,-294 72,-314! 92,-312! 90,-292 112,-280 122,-252! 100,-268 82,-246! 62,-268')); ink(O('58,-222 58,-204 64,-186'), 5)
    at('pepper', -128, -196, 1, -8, () => { r('M', B('0,-62 24,-74 56,-60 62,-14 46,44 0,56 -46,44 -62,-14 -56,-60 -24,-74')); r('G', B('-16,-62! -18,-84 -6,-108! 20,-104! 10,-84 16,-62! 0,-52')); ink(O('-20,-48 -28,-20 -24,8'), 5); ink(O('22,-48 30,-20 26,8'), 5) })
    tomato(-34, -212, 62, 'R', -8)
    const body = B('-206,-190! 206,-190! 190,-80 158,0! 0,14 -158,0! -190,-80'); r('O', body); within(body, () => { for (let j = 0; j < 3; j++) { const y = -152 + j * 54; if (j) ink(O([[-220, y], [0, y + 12], [220, y]]), 5); for (let i = -5; i <= 5; i++) { const x = (i + (j % 2 ? .5 : 0)) * 54; ink(L([[x, y + (j ? 12 : -14) - Math.abs(x) * .05], [x * .97, y + 66 - Math.abs(x) * .05]]), 5) } } }); ink(body, 6)
    r('B', RR(-222, -206, 444, 50, 22)); for (let i = -5; i <= 5; i++) ink(O([[i * 38 - 10, -202], [i * 38 + 4, -182], [i * 38 - 2, -160]]), 5)
  }), 4)
  // a bunch of carrots, just pulled, lies before the bed
  bold(() => { for (const [c, a, l] of [['M', 200, 190], ['G', 158, 180], ['M', 178, 220]]) at('carrottops', 0, 0, 1, 0, () => plume(c, 560, 1412, a, l, 84, a > 180 ? -.06 : .06, 32, 12))
    for (const [x, y, a, l] of [[560, 1380, -3, 300], [556, 1436, 7, 320], [548, 1410, 2, 350]]) at('root', x, y, 1, a, () => { const k = l / 300; r('O', B([K(-6, -22), [22, -40], [70, -38], [160 * k, -24], [250 * k, -9], K(300 * k, 2), [250 * k, 12], [160 * k, 26], [70, 38], [22, 40], K(-6, 22), [-14, 0]])); for (const [u, v, s] of [[54, -36, 1], [92, 34, -1], [136, -26, 1], [182, 20, -1]]) ink(O([[u, v], [u + 5, v + s * 12], [u + 2, v + s * 24]]), 5) }) }, 4)
  grassTicks([[190, 1470, 1.2]])
}),
scene('scarecrow', 'Friendly Scarecrow', () => {
  bg('K'); pen(4, () => { cloud(230, 210, .85, 'S', 0); r('Y', E(1290, 220, 124)); cloud(1150, 130, .62, 'S', 2); land('O', '-10,900 400,840 900,870 1510,820') }); land('S', '-10,1130 500,1090 1000,1100 1510,1130', 1510, 5)
  // maize to both sides
  const cob = (x, y, a, k) => at('cob', x, y, k, a, () => { for (const t of ['-6,-140 -20,-176 -40,-186', '0,-140 0,-184 8,-200', '6,-140 24,-174 42,-178']) ink(O(t), 5); const c = B('0,-150 -38,-120 -48,-40 -34,30 0,50 34,30 48,-40 38,-120'); r('Y', c); within(c, () => { ink(O('0,-150 3,-60 0,20'), 4); for (const v of [-104, -58, -12]) ink(O([[-52, v], [0, v + 9], [52, v]]), 4) }); ink(c, 6); r('M', B('0,64! -54,34 -72,-6 -76,-62! -34,-34 6,24')); r('G', B('0,64! 56,34 74,-8 78,-56! 36,-32 -6,26')) })
  const maize = (x, h, lean, leaves) => { const p = u => [x + lean * u * u, 1520 - h * u]; r('G', T([p(0), p(.5), p(1)], [22, 20, 17], 0, 1, false)); for (const a of [-150, -120, -90, -60, -30]) ink(L([p(.99), [p(1)[0] + 74 * cos(a), p(1)[1] + 86 * sin(a)]]), 7); for (const [u, s, l = 290, b = .48] of leaves) { const q = p(u); lf('G', ...q, s > 0 ? -58 : 238, l, 78, { b: b * s, veins: 0 }) } }
  bold(() => {
    maize(80, 1010, -10, [[.86, 1, 250], [.72, -1], [.62, 1, 230], [.44, -1], [.16, -1], [.1, 1, 250]]); maize(1436, 1030, 10, [[.84, 1, 250], [.6, -1, 200], [.5, 1, 250], [.22, 1, 260]])
    maize(300, 640, -10, [[.84, 1, 240], [.74, -1, 220], [.46, 1, 240]])
    cob(258, 1250, -20, 1.12); cob(1376, 1080, -16, 1.08)
  }, 3)
  bold(() => {
    r('B', P('720,1060 780,1060 784,1520 716,1520')); ink(O('738,1180 742,1280 736,1360'), 4); ink(O('762,1300 758,1380 764,1450'), 4)
    // loose straw: a tied wisp that spreads and ends raggedly, a few stalks that go their own way
    const wisp = (x, y, a, k, v = 0) => at('wisp', x, y, k, a, () => { for (const [u, e, l] of v ? [[-20, 66, 130], [22, 112, 136]] : [[-26, 58, 150], [26, 124, 144]]) r('Y', B([K(u - 11, 0), K(u + 11, 0), K(u + l * cos(e) + 9, l * sin(e) - 6), K(u + l * cos(e) - 9, l * sin(e) + 8)]))
      r('Y', B([K(-32, -20), K(32, -20), [44, 60], K(66, 132), K(46, 116), K(40, 158), K(18, 126), K(4, 176), K(-12, 128), K(-34, 162), K(-42, 118), K(-66, 138), [-44, 60]])); for (const q of [[[-14, 14], [-17, 54], [-24, 92]], [[14, 14], [17, 54], [24, 92]]]) ink(O(q), 4) })
    wisp(306, 674, 90, .98); wisp(1194, 674, -90, .98, 1); wisp(556, 1332, 14, 1, 1); wisp(896, 1348, -6, 1)
    // trousers
    r('U', B('580,1000! 560,1090 540,1150 520,1230 482,1326! 560,1362 632,1370! 676,1280 706,1190 750,1106! 786,1190 806,1270 822,1360! 900,1374 976,1346! 962,1250 950,1150 920,1000!'))
    for (const t of ['750,1066 746,1086 750,1106', '716,1088 690,1104 660,1108', '784,1090 812,1108 840,1110', '566,1130 590,1150 618,1150', '900,1080 912,1120 908,1160', '948,1200 920,1216 890,1214', '828,1262 850,1274 876,1272', '612,1300 624,1280 626,1262']) ink(O(t), 4); ink(O('494,1300 560,1332 642,1342'), 4); ink(O('818,1330 896,1344 970,1318'), 4)
    r('Y', B('580,1172! 656,1182! 640,1264! 560,1248!')); ink(L('572,1186 592,1189'), 5); ink(L('642,1196 662,1199'), 5); ink(L('558,1234 578,1238'), 5); ink(L('630,1248 650,1251'), 5)
    // shirt, one outline with its sleeves, which end in a wide, open hem
    const shirt = UNION(B('600,640! 640,610 860,610 900,640! 934,760 940,900 930,1040! 750,1064 570,1040! 560,900 566,760'), B('660,612! 520,620 400,624 330,614! 318,674 330,734! 420,732 520,752 640,800!'), B('840,612! 980,620 1100,624 1170,614! 1182,674 1170,734! 1080,732 980,752 860,800!')); r('R', shirt)
    within(shirt, () => { within(B('574,560! 926,560! 926,752! 960,792! 960,1080! 540,1080! 540,792! 574,752!'), () => { for (const [x, b] of [[634, -14], [866, 14]]) r('O', B([K(x - 22, 600), [x - 22 + b, 820], K(x - 24 - b * .4, 1080), K(x + 24 - b * .4, 1080), [x + 22 + b, 820], K(x + 22, 600)])); for (const y of [760, 862, 964]) r('O', B([K(540, y - 8), [750, y + 16], K(960, y - 8), K(960, y + 32), [750, y + 56], K(540, y + 32)])) })
      for (const f of [-1, 1]) { const X = x => 750 + f * x; for (const x of [216, 298]) r('O', B([K(X(x), 600), [X(x + 14), 676], K(X(x), 780), K(X(x + 38), 780), [X(x + 52), 676], K(X(x + 38), 600)])); r('Y', B([K(X(380), 590), [X(392), 676], K(X(380), 780), K(X(450), 780), K(X(450), 590)])); ink(O([[X(180), 642], [X(185), 676], [X(184), 706]]), 6) } }); ink(shirt, 6)
    // a cord round each wrist, its ends hanging
    for (const f of [-1, 1]) { const X = x => 750 + f * x; for (const [u, v] of [[470, 760], [440, 768]]) ink(O([[X(456), 704], [X(mix(456, u, .8)), 730], [X(u), v]]), 6); r('B', RR(Math.min(X(438), X(474)), 634, 36, 80, 14)) }
    ink(L('750,680 750,1058'), 5); for (const y of [742, 850, 950]) r('Y', E(750, y, 19))
    r('B', B('566,1000! 750,1030 934,1000! 936,1044! 750,1076 564,1044!')); r('Y', RR(704, 1004, 92, 76, 14)); ink(L('728,1042 768,1042'), 6)
    // neckerchief and head
    r('G', B('630,590! 690,612 810,612 870,590! 850,640 800,664! 752,652! 700,664! 650,640')); r('G', B('730,646! 700,700 664,740! 730,738 752,668! 776,738 838,734! 800,700 772,646!'))
    // his hair: straw that hangs from under the hat, behind the cheeks
    for (const s of [-1, 1]) { const X = x => 750 + s * x; r('O', B([K(X(90), 280), K(X(168), 300), [X(214), 372], K(X(232), 456), K(X(200), 428), K(X(212), 512), K(X(180), 474), K(X(182), 556), K(X(148), 520), K(X(120), 480)])); for (const q of [[[156, 330], [186, 384], [198, 424]], [[152, 372], [172, 424], [178, 468]]]) ink(O(q.map(([x, y]) => [X(x), y])), 4) }
    r('S', B('750,250 850,270 906,360 902,470 860,570 750,612 640,570 598,470 594,360 650,270'))
  }, 5)
  // the face
  for (const s of [-1, 1]) { const x = 750 + s * 66; r('K', E(x, 434, 38)); dot(x + 9, 440, 13); ink(O([[x - 34, 390], [x, 377], [x + 34, 390]]), 7); r('R', E(750 + s * 104, 508, 25, 21)) }
  r('O', B('750,452! 786,506! 750,516 714,506!')); ink(O('660,540 700,566 750,574 800,566 840,540'), 7); for (const [x, y] of [[684, 556], [728, 572], [774, 572], [818, 556]]) ink(L([[x, y - 13], [x, y + 13]]), 5)
  // a straw hat with a sunflower
  bold(() => { skip('Y'); r('Y', B('606,290! 616,180 650,110 700,96 750,112 800,92 856,110 884,180 894,290! 820,312 680,312')); r('B', B('606,292! 611,206! 750,228 889,206! 894,292! 820,314 680,314')); at('brim', 0, 0, 1, 0, () => r('Y', B('458,316! 520,284 604,274! 680,290 750,294 820,290 896,274! 980,284 1042,316! 960,344 860,354 750,357 640,354 540,344'))); for (const t of ['690,120 684,160 690,200', '810,116 818,160 810,200', '750,130 750,190', '500,316 560,326', '940,326 1000,316', '640,322 720,330', '790,332 850,326']) ink(O(t), 4); bloom(880, 246, 82, 'O', 'B', { n: 9, kind: 'point', heart: .36, lines: 0 }) }, 5)
  // a bird has made friends with him
  bold(() => robin(1166, 612, .88, 1, { c: 'B', breast: 'O', wing: 'U', turn: -7, beak: 1.3 }), 3)
  // pumpkins: a small one on the left; on the right a broad one, and a tall one that peeps out behind it
  bold(() => { r('B', LOBES('560,1530! 640,1470 750,1452 860,1470 940,1530!', 90, 10))
    for (const [x, y, k, h] of [[1290, 1330, .82, 1.24], [404, 1440, .8, 1], [1130, 1424, 1.24, .92]]) at('pump', x, y, [k, k * h], 0, () => { r('O', B('-40,-84 -120,-70 -140,0 -110,70 -40,84')); r('O', B('40,-84 120,-70 140,0 110,70 40,84')); r('O', B('0,-92 -52,-76 -66,0 -50,78 0,92 50,78 66,0 52,-76')); r('G', B(x < 700 ? '-32,-78! -22,-112 -34,-142! 22,-150! 28,-112 36,-78!' : '-24,-80! -8,-112 14,-140! 44,-124! 26,-104 28,-80!')) })
  }, 3)
}),
scene('pottedshelf', 'Potting Shed Shelf', () => at('v2', 0, 0, 1, 0, () => {
  bg('S'); at('plank', 0, 0, 1, 0, () => { for (const x of [250, 715, 1245]) r('Y', Q(x, -10, x === 250 ? 232 : 265, 1240), 4) })
  const grain = list => { for (const [x, y, l] of list) ink(O([[x, y], [x + l / 2, y - 7], [x + l, y + 2]]), 4) }
  grain([[515, 80, 120], [1010, 890, 100], [1010, 70, 110], [560, 130, 80]])
  // the shelf on its two brackets, and what stands on it
  bold(() => { for (const x of [70, 1270]) r('B', B([K(x, 506), K(x + 40, 506), K(x + 40, x < 100 ? 590 : 640), [x + 20, x < 100 ? 600 : 662], K(x, x < 100 ? 590 : 640)])); r('O', Q(-20, 470, 1540, 50)) }, 4)
  bold(() => {
    turned('P', 192, 470, [[97, 88, true], [75, 0, true]], .2); skip('R', 2); skip('B'); skip('M', 4)
    at('rimfront', 0, 0, 1, 0, () => r('R', RIM(192, 340, 114, 40, .33))); at('aloesoil', 0, 0, 1, 0, () => r('B', E(192, 343, 97, 25)))
    risen(192, 343, 97, 25, () => { for (const [a, l, b, x, w] of [[-106, 200, -.14, -11, 88], [-74, 200, .14, 11, 88], [-90, 256, 0, 0, 72]]) { lf(a === -90 ? 'M' : 'G', 192 + x, 364, a, l + 26, w, { b, plain: true }); ink(soft(...[.44, .64, .84].map(t => rib(192 + x, 364, a, l + 26, b, t))), 5) } })
    // three clay pots in one another on one axis: of the lower two one sees the rim and a strip of wall
    for (const [i, h] of [0, 86, 172].entries()) { const y = 470 - h, wall = () => turned('R', 434, y, [[84, 60, true], [62, 0, true]], .2); if (i) risen(434, y - 15, 82, 17, wall); else wall()
      at('potrim', 0, 0, 1, 0, () => r('O', RIM(434, y - 104, 96, 44, .26))); if (i === 2) at('potsoil', 0, 0, 1, 0, () => r('B', E(434, y - 101, 79, 19))) } skip('B')
    turned('U', 1032, 470, [[86, 176, true], [86, 0, true]], .256); at('tin', 0, 0, 1, 0, () => { const tin = TURN(1032, 470, [[86, 176, true], [86, 0, true]], .256); within(tin, () => r('Y', [['M', 1120, 354], ...half(1032, 354, 88, 19.4), ['L', 944, 428], ['C', 944, 438.7, 983.4, 447.4, 1032, 447.4], ['C', 1080.6, 447.4, 1120, 438.7, 1120, 428], ['Z']])); ink(tin, 6); r('R', B('1032,433! 996,403 1004,385 1022,385 1032,397! 1042,385 1060,385 1068,403')) })
    at('tinmouth', 0, 0, 1, 0, () => r('B', E(1032, 294, 86, 22)))
    risen(1032, 294, 86, 22, () => { for (const [x, a, c] of [[1030, -7, 'M'], [1089, 7, 'P'], [1060, 0, 'Y']]) at('label', x, 330, 1, a, () => r(c, P('-22,0 -22,-110 0,-138 22,-110 22,0'))) })
    turned('P', 1310, 470, [[110, 140, true], [85, 0, true]], .18); r('R', RIM(1310, 280, 125, 46, .25)); skip('R'); r('B', MOUTH(1310, 280, 125, .2))
  }, 4)
  bold(() => { for (const [t, n, q] of [['1232,276 1160,300 1146,390 1152,510 1130,640 1160,790', 5, 96], ['1392,270 1462,300 1474,390 1440,500 1406,620 1376,760 1390,850', 5, 92]]) { trail(t, n, q, 'G', 'M', .34); if (q === 96) burn('ivy') } for (const [x, y, q, a, c] of [[1256, 282, 96, -160, 'G'], [1364, 282, 98, -20, 'G'], [1310, 262, 112, -92, 'G'], [1302, 302, 100, -136, 'M'], [1318, 302, 100, -44, 'M']]) ivy(c, x, y, q, a) }, 3)
  // trowel and fork on their hooks
  bold(() => { at('railpost', 0, 0, 1, 0, () => r('B', Q(266, 523, 40, 70))); r('O', RR(46, 578, 284, 88, 14)); for (const x of [120, 250]) r('Y', E(x, 622, 18)) }, 4)
  bold(() => { for (const [x, k] of [[120, 0], [250, 1]]) at('tool', x, 634, .92, 0, () => { ink(L([[0, 6], [0, 40]]), 9); r('R', RR(-27, 34, 54, 128, 22)); dot(0, 54, 6); ink(L([[0, 160], [0, 196]]), 18)
    if (!k) { r('U', B([K(-46, 190), K(46, 190), [48, 262], K(0, 350), [-48, 262]])); ink(L([[0, 212], [0, 290]]), 5) } else r('U', B([K(-62, 192), [0, 174], K(62, 192), K(62, 316), K(48, 350), K(34, 316), K(32, 240), K(15, 236), K(14, 326), K(0, 362), K(-14, 326), K(-15, 236), K(-32, 240), K(-34, 316), K(-48, 350), K(-62, 316)])) }) }, 4)
  // the bench: its top, its edge, two drawers
  bold(() => { r('O', P('-20,1150 1520,1150 1520,1320 -20,1320')); r('B', Q(-20, 1320, 1540, 40)); r('S', Q(-20, 1360, 1540, 160)); for (const x of [40, 780]) { r('O', Q(x, 1388, 680, 140)); r('Y', E(x + 340, 1450, 30)) } }, 4); ink(L('-20,1206 1520,1206'), 4); grain([[40, 1290, 100], [560, 1296, 190], [1250, 1302, 140], [130, 1430, 160], [500, 1470, 150], [860, 1470, 170], [1250, 1430, 150]])
  // the great plant in the middle, taller than the shelf behind it
  bold(() => {
    const y = 944, body = TURN(650, 1244, [[167, 240, true], [129, 0, true]], .18); r('P', body); skip('R', 2); skip('B'); toothed(body, 'M', 'R', 650, 1058, 154, 74, .18, 5); skip('R'); ink(body, 6); at('rim2', 0, 0, 1, 0, () => r('R', RIM(650, y, 190, 60, .2))); at('rim2', 0, 0, 1, 0, () => { skip('R'); r('B', MOUTH(650, y, 190, .2, 20)) })
    // five leaves on stout stalks: two behind, one to each side, one in front that covers where they meet
    const heap = x => [['M', x - 96, y + 12], ['C', x - 70, y + 2, x + 70, y + 2, x + 96, y + 12]]
    at('leafstalk', 0, 0, 1, 0, () => within([...heap(650), ['L', 900, y + 13], ['L', 900, 500], ['L', 400, 500], ['L', 400, y + 13], ['Z']], () => { const stalk = (c, t, w = 17) => r(c, T([[t[0][0], y + 40], ...t], [w, w, w - 1, w - 2], 0, 1, false)); at('sidestalk', 0, 0, 1, 0, () => { stalk('M', [[580, y + 8], [566, 850], [556, 712]]); stalk('G', [[720, y + 8], [734, 850], [744, 704]]) }); stalk('G', [[614, y + 8], [605, 850], [610, 600]]); stalk('M', [[686, y + 8], [695, 850], [694, 600]]); stalk('Y', [[650, y + 12], [650, 880], [647, 790]], 21) })); ink(heap(650), 6)
    for (const [c, ...leaf] of [['G', 618, 592, -114, 322, 26], ['M', 690, 586, -65, 322, 26], ['M', 586, 712, 176, 236, 28], ['G', 740, 702, 4, 230, 28], ['Y', 646, 800, -92, 282]]) slitleaf(c, ...leaf)
  }, 4)
  // a sack of soil with a seedling before it, and the seed packets
  bold(() => {
    r('M', B('946,1256! 928,1130 950,1000! 1000,984 1060,996 1120,984 1190,1000! 1212,1130 1196,1256!')); skip('B'); r('P', B('940,1014! 990,1040 1060,1022 1130,1040 1200,1014! 1210,986 1206,960 1170,938 1070,926 970,938 934,960 930,986')); at('sackmouth', 0, 0, 1, 0, () => r('B', E(1070, 970, 112, 27))); r('G', LEAF(1078, 1190, -126, 118, 64)); r('G', LEAF(1078, 1190, -54, 118, 64)); ink(L('1078,1190 1078,1218'), 7); ink(O('970,1236 980,1190 972,1140'), 4); ink(O('1176,1230 1166,1190 1178,1140'), 4)
    for (const [x, a, c] of [[1252, -7, 'P'], [1408, 5, 'U']]) at('packet', x, 1262, c === 'P' ? 1.14 : .94, a, () => { r(c, Q(-64, -204, 128, 204)); r('R', Q(-64, -204, 128, 40)); if (c === 'U') { r('O', B('0,-104 22,-108 35,-92 27,-62 10,-36 0,-26! -10,-36 -27,-62 -35,-92 -22,-108')); r('G', B('0,-94! -20,-100 -38,-108 -40,-128! -28,-123 -20,-138! -10,-130 0,-144! 10,-130 20,-138! 28,-123 40,-128! 38,-108 20,-100')); ink(O('-26,-72 -14,-68 -2,-70'), 4); ink(O('18,-58 10,-54 3,-56'), 4) } else { at('seedpetal', 0, -82, 1, 0, () => { each(5, i => r('Y', petal1(5, i, 46), 5)); r('R', E(0, 0, 16), 5) }) } })
  }, 4)
  bold(() => { const y = 1164; turned('R', 880, 1290, [[70, 82, true], [55, 0, true]], .26); r('U', RIM(880, y, 84, 46, .32)); skip('Y'); r('B', E(880, y + 4, 67, 16)); stem([[880, y + 6], [876, y - 40], [880, y - 84]], 10); lf('G', 880, y - 78, -154, 96, 58); lf('G', 880, y - 78, -26, 96, 58); lf('M', 880, y - 80, -90, 78, 48) }, 4)
  // the watering can, in front of the pot
  bold(() => at('can', 296, 0, [-1, 1], 0, () => at('in', -214, 328, 1, 0, () => {
    r('R', T('128,900 40,880 30,760 120,730', [20, 20, 20, 20])); r('M', B('300,900! 360,840 396,760 420,704! 456,718! 440,800 400,890 310,940!')); r('R', P('398,712 412,664 494,698 474,742')); turned('M', 214, 958, [[100, 240, true], [106, 120], [116, 0, true]], .16); r('U', E(214, 718, 100, 18)); hoop(214, 770, 104, .16, 5); hoop(214, 906, 112, .16, 5); lf('Y', 214, 884, -130, 92, 54); lf('Y', 214, 884, -50, 92, 54)
  })), 4)
})),
scene('topiary', 'Topiary Walk', () => {
  bg('K'); pen(4, () => { cloud(210, 170, .8, 'S', 0); cloud(1290, 140, .8, 'S', 2) })
  // the house at the end of the walk
  pen(5, () => { crown('M', '-60,760 -60,420 80,360 230,400 380,470 440,760', 96, 26, 3, 38); crown('M', '1060,760 1120,470 1270,400 1420,360 1560,420 1560,760', 96, 26, 3, 38)
    r('S', Q(480, 390, 540, 350)); each(2, i => { r('O', Q(545 + i * 350, 176, 60, 110)); r('S', Q(533 + i * 350, 156, 84, 36)) }); r('R', P('440,402 540,250 960,250 1060,402')); for (const y of [300, 350]) ink(L([[540 - (y - 250) * .66, y], [960 + (y - 250) * .66, y]]), 4); r('S', P('640,402 750,270 860,402')); r('K', E(750, 356, 24)); r('O', Q(466, 394, 568, 34))
    for (const x of [506, 602, 832, 928]) for (const y of [448, 594]) { if (y > 500 && x > 560 && x < 900) continue; skip('Y'); r('K', Q(x + 1, y + 2, 64, 86)); ink(L([[x + 1, y + 45], [x + 65, y + 45]]), 4); ink(L([[x - 6, y + 94], [x + 72, y + 94]]), 6) }
    for (const x of [604, 834]) { skip('Y'); r('K', Q(x - 1, 596, 64, 86)); ink(L([[x - 1, 639], [x + 63, 639]]), 4); ink(L([[x - 8, 688], [x + 70, 688]]), 6) }
    skip('Y'); r('K', Q(698, 440, 104, 50)); ink(L('750,442 750,488'), 4); r('S', P('676,540 824,540 750,500')); r('U', ARCH(698, 540, 104, 200, .3)); ink(L('750,552 750,740'), 4); dot(738, 650, 5); dot(762, 650, 5) })
  land('Y', '-10,770 500,732 1000,732 1510,770', 1510, 5)
  const way = '690,731! 810,731! 1220,1510! 280,1510!'; r('S', B(way)); within(B(way), () => { for (const [i, y] of [790, 860, 960, 1100, 1290].entries()) { ink(L([[200, y], [1300, y]]), 4); const y2 = [860, 960, 1100, 1290, 1510][i]; const X = q => 120 + (q - 738) * 1.06, m = (y + y2) / 2, g = (y2 - y) * .4; for (const u of [-.5, 0, .5].map(v => v * 2 / 3)) { if (!i) skip('O'); else r('O', P([[750 + u * X(m), m - (y2 - y) * .32], [750 + u * X(m) + X(m) * .105, m], [750 + u * X(m), m + (y2 - y) * .32], [750 + u * X(m) - X(m) * .105, m]])) } for (const u of [-1 / 6, 1 / 6]) ink(L([[750 + u * X(y), y], [750 + u * X(y2), y2]]), 4) } })
  for (const f of [-1, 1]) { const X = x => 750 + f * x; r('R', [['M', X(112), 731], ['L', X(628), 1510], ['L', X(470), 1510], ['L', X(60), 731], ['Z']]) }
  // clipped box: a calm edge, small bows of leaves inside it
  const calmed = (t, step = 30) => B(paces(typeof t === 'string' ? B(t) : t, step).slice(0, -1).map(p => p.slice(0, 2))), calm = (t, step) => calmed(t[0][0] === 'M' ? t : B(t), step), green = (c, t, list, q = 24) => { r(c, B(t)); for (const [x, y] of list) bows(x, y, q, 3, rnd(-20, 20)) }
  const tub = (x, y, q, c = 'O', c2 = 'R') => { r(c, P([[x - q * .5, y - q * .8], [x + q * .5, y - q * .8], [x + q * .42, y], [x - q * .42, y]])); if (q < 100) skip(c2); else r(c2, Q(x - q * .58, y - q * 1.02, q * 1.16, q * .31)); if (q > 120) { ink(L([[x - q * .16, y - q * .72], [x - q * .14, y - 6]]), 4); ink(L([[x + q * .16, y - q * .72], [x + q * .14, y - 6]]), 4) } }
  // far pair: cones; middle pair: three balls on one stem
  bold(() => { for (const x of [574, 926]) { tub(x, 830, 70); green('G', [[x - 42, 764], [x - 24, 660], K(x, 570), [x + 24, 660], [x + 42, 764]], []) } }, 3)
  bold(() => { for (const f of [-1, 1]) { const x = 750 + f * 252, y = 1010, q = 124; tub(x, y, q, 'U', 'O')
    // on the right box cut in three tiers, each a dome with a flat foot
    if (f > 0) { r('B', P([[x - 20, 890], [x - 19, 560], [x + 19, 560], [x + 20, 890]])); for (const [yy, s, h] of [[828, 92, 92], [704, 70, 82], [594, 47, 78]]) { green('G', [[x - s, yy - 16], [x - s * .84, yy - h * .62], [x - s * .4, yy - h * .94], [x, yy - h], [x + s * .4, yy - h * .94], [x + s * .84, yy - h * .62], [x + s, yy - 16], [x + s * .9, yy], [x, yy + 4], [x - s * .9, yy]], []); if (s > 60) bows(x + (s > 80 ? -26 : 8), yy - h * .5, 24, 3, -6); if (s > 80) bows(x + 34, yy - 30, 22, 3, 8) } continue }
    r('B', Q(x - 20, 800, 40, 90)); for (const [yy, s] of [[758, 72], [640, 57], [548, 43]]) green('G', Array.from({ length: 16 }, (_, i) => [x + s * cos(i * 22.5), yy + s * sin(i * 22.5)]), s > 60 ? [[x - 22, yy - 20], [x + 22, yy + 24]] : s > 50 ? [[x + 4, yy + 4]] : [[x, yy - 2]]) } }, 4)
  const clip = (...sh) => calm(UNION(...sh), 24)
  // in front on the left: a rabbit that sits up, haunch, forelegs and paws in view
  bold(() => { const x = 216, y = 1470; tub(x, y, 230); at('rabbit', x + 2, y - 226, .94, 0, () => {
    at('tail', -148, -52, 1.08, 0, () => { r('M', E(0, 0, 44)); ink(O('-26,10 -20,-8 -6,-18'), 4) })
    r('G', clip(LEAF(28, -420, -112, 210, 76, -.06))); r('G', clip(B('-118,2! -150,-90 -120,-210 -50,-300 40,-320 96,-260 100,-160 84,-60 90,2!'), E(66, -374, 92, 76, 14), E(128, -356, 48, 42)))
    r('G', clip(LEAF(62, -420, -80, 228, 112, .1))); r('M', LEAF(68, -440, -80, 160, 42, .1)); ink(O('60,-398 76,-420 100,-420'), 0.1)
    at('rabbiteye', 82, -396, 1, 0, () => r('M', B('-32,2! -12,-24 14,-24 32,4! 12,20 -12,20'), 5)); dot(97, -397, 12, 15); ink(B('136,-384! 162,-380! 146,-362!'), 4, true); ink(O('146,-362 144,-346 126,-338'), 5); ink(O('144,-346 152,-338 160,-340'), 5)
    at('foreleg', 0, 0, 1, 0, () => r('G', clip(B('40,-210! 84,-226 104,-170 100,-96 98,-44 124,-34 134,-14 124,2! 70,2! 62,-60 50,-130'))))
    at('haunch', 0, 0, 1, 0, () => r('G', clip(UNION(B('-118,2! -152,-70 -120,-142 -50,-164 20,-140 46,-80 34,-30 10,2!'), B('-60,2! -40,-34 20,-46 74,-40 100,-22 96,2!'))))); ink(O('66,-4 70,-14 66,-24'), 5); ink(O('82,-6 86,-14 82,-22'), 5); ink(O('34,-62 26,-48 6,-40'), 5); skip('G', 0); bows(-56, -104, 30, 3); bows(-40, -40, 28, 3, 8); bows(-30, -240, 32, 3); bows(-84, -176, 28, 3, -24); bows(44, -336, 24, 3) }) }, 5)
  // and on the right a spiral: one tilted cushion upon the other, all on one stem
  bold(() => { const x = 1270, y = 1470; tub(x, y, 230, 'O', 'R'); r('B', B([K(x - 24, y - 218), K(x - 12, 560), K(x + 12, 560), K(x + 24, y - 218)]))
    // one band of box winds up the stem and grows slimmer: the turns behind the stem first, then those before it
    const F = [[1120, 172, 44], [930, 142, 38], [764, 112, 32], [626, 82, 27]], turn = (y0, x0, q0, y1, x1, q1, sag) => { const p = u => [mix(x0, x1, (1 - cos(u * 180)) / 2), mix(y0, y1, u) + sag * Math.sin(Math.PI * u)]; return calm(T(Array.from({ length: 9 }, (_, i) => p(i / 8)), [q0 * .8, q0, mix(q0, q1, .5), q1, q1 * .8]), 30) }
    const rise = 34; at('coil', 0, 0, 1, 0, () => F.forEach(([v, w, q], i) => { const [v2, w2, q2] = F[i + 1] || [512, 40, 24]; r('G', turn(v - rise, x + w, q * .84, v2 + rise, x - w2, q2 * .84, -12)) }))
    r('B', B([K(x - 24, y - 218), K(x - 12, 560), K(x + 12, 560), K(x + 24, y - 218)]))
    F.forEach(([v, w, q]) => { r('G', turn(v + rise, x - w, q, v - rise, x + w, q, 22)); bows(x - w * .5, v + 26, 26, 3, -4); bows(x + w * .45, v + 8, 26, 3, -14) })
    skip('G'); r('G', B([[x - 56, 552], [x - 34, 484], [x + 2, 366], [x + 32, 470], [x + 54, 548], [x + 40, 572], [x - 40, 574]])); bows(x - 4, 500, 20, 3); bows(x + 10, 542, 22, 3) }, 5)
}),
scene('zengarden', 'Zen Rock Garden', () => {
  bg('K'); pen(4, () => { r('Y', E(360, 190, 112)); land('M', '-10,300 200,230 420,280 700,200 980,270 1510,230') })
  // a fence of bamboo poles behind two rails, bound with cord
  pen(5, () => { for (let i = 0; i < 22; i++) { const x = -12 + i * 70, y = 300 + [0, 14, 5, 18, 9][i % 5]; r(i % 3 === 1 ? 'Y' : 'O', B([K(x, 556), K(x, y + 10), [x + 34, y - 4], K(x + 68, y + 10), K(x + 68, 556)])); ink(O([[x + 18, 412 + (i * 37) % 28], [x + 34, 416 + (i * 37) % 28], [x + 50, 412 + (i * 37) % 28]]), 4); ink(O([[x + 18, 530 - (i * 23) % 10], [x + 34, 534 - (i * 23) % 10], [x + 50, 530 - (i * 23) % 10]]), 4) }
    for (const y of [358, 468]) { r('S', Q(-10, y, 1520, 32)); for (const x of [128, 408, 688, 968, 1248]) { r('B', RR(x - 22, y - 10, 44, 52, 12)) } } })
  // gravel: furrows drawn from edge to edge, wider the nearer they are
  const isles = [[440, 960, 392], [1130, 850, 222], [1040, 1310, 320]], bent = (x, c) => { let lo = 400, hi = 1800; for (let k = 0; k < 40; k++) { const y = (lo + hi) / 2; let f = y; for (const [u, v, q] of isles) f -= (y - v) * Math.min(1, (q * q / ((x - u) ** 2 + ((y - v) / .42) ** 2 + 1)) ** 1.5); f < c ? lo = y : hi = y } return (lo + hi) / 2 }
  r('S', Q(-10, 556, 1520, 960)); within(Q(-10, 566, 1520, 950), () => { let y = 592; for (let d = 26; y < 1620; y += d, d *= 1.05) { const way = Array.from({ length: 294 }, (_, i) => [24 + i * 4.975, bent(24 + i * 4.975, y)]), wide = y => y < 592 ? 186 : y < 640 ? 134 : y < 696 ? 130 : y < 816 ? 70 : 0, free = ([x, y]) => Math.abs(x - 1140) >= wide(y) && [[1130, 850, 268], [440, 960, 446], [1040, 1310, 352]].every(([u, v, q]) => Math.hypot(x - u, (y - v) / .42) > q), parts = [[]]; for (const p of way) free(p) ? parts.at(-1).push(p) : parts.at(-1).length && parts.push([]); for (const part of parts) if (part.length > 6) ink(L(part.filter((_, i) => i % 4 === 0 || i === part.length - 1)), 4) } })
  // and in rings round every island
  const isle = (x, y, a, rings, step) => { for (let i = rings; i >= 0; i--) r(i % 2 ? 'S' : 'Y', B(Array.from({ length: 12 }, (_, k) => { const e = a + i * step, u = 1 + .03 * Math.sin(k * 1.9); return [x + e * u * cos(k * 30), y + e * .42 * u * sin(k * 30)] })), 5) }
  isle(440, 960, 236, 4, 38); isle(1130, 850, 150, 2, 34); isle(1040, 1312, 218, 2, 44); skip('S')
  const moss = (x, y, w, h) => { const sh = LOBES([K(x - w, y + h * .4), [x - w * .8, y - h * .5], [x - w * .5, y - h * .9], [x - w * .1, y - h * .3], [x + w * .4, y - h * .5], [x + w * .7, y - h * 1], K(x + w, y + h * .4), [x + w * .4, y + h * .8], [x - w * .4, y + h * .8]], 44, 9); r('G', sh); for (const u of [-.6, -.15, .3, .7]) ink([...L([[x + w * u - 8, y + h * .3], [x + w * u - 12, y + h * .1]]), ...L([[x + w * u + 4, y + h * .34], [x + w * u + 6, y + h * .12]])], 4) }
  bold(() => {
    // the tall group
    { const sh = B('300,1010! 296,790 330,650 402,560! 470,548 520,610! 560,740 566,1010! 440,1016'); r('E', sh); within(sh, () => r('M', P('402,560 386,500 560,500 580,590 520,610 448,668'))); ink(sh, 6) } ink(L('448,668 438,1010'), 5); ink(L('330,650 448,668'), 5); ink(L('520,610 530,760 500,850'), 4); ink(L('356,740 366,820'), 4)
    { const sh = B('500,1010! 516,850 580,796! 650,826 684,1008! 590,1014'); r('E', sh); within(sh, () => r('M', P('516,850 480,760 700,760 700,810 650,826 594,872'))); ink(sh, 6) } ink(L('594,872 590,1010'), 5)
    { const sh = B('208,1008! 222,890 280,850! 350,876 368,1010! 290,1014'); r('E', sh); within(sh, () => r('M', P('222,890 190,820 390,820 390,860 350,876 290,916'))); ink(sh, 6) } ink(L('290,916 288,1008'), 5)
    moss(450, 1000, 262, 40)
  }, 4)
  bold(() => {
    // the low group in front, with a small pine
    { const sh = B('910,1310! 916,1200 990,1130! 1100,1120 1170,1200! 1190,1320! 1050,1340'); r('E', sh); within(sh, () => r('M', P('916,1200 880,1090 1110,1080 1102,1120 1066,1190'))); ink(sh, 6) } ink(L('1066,1190 1056,1336'), 5); ink(L('1170,1200 1066,1190'), 5); ink(L('1120,1240 1126,1290'), 4)
    moss(1050, 1350, 190, 34)
  }, 4)
  // the stone lantern on its own island of moss
  bold(() => { at('lantern', 1140, 856, 1.16, 0, () => { r('E', P('-92,0 92,0 74,-36 -74,-36')); r('E', B('-34,-36! -28,-90 -34,-150! 34,-150! 28,-90 34,-36!')); r('E', P('-84,-186 84,-186 62,-150 -62,-150')); r('S', Q(-60, -280, 120, 94)); r('Y', RR(-34, -266, 68, 68, 14)); ink(L('0,-264 0,-200'), 5); ink(L('-32,-232 32,-232'), 5); r('E', B('-140,-272! -112,-280 -66,-316 -30,-364! 30,-364! 66,-316 112,-280 140,-272! 128,-242! 70,-278 0,-284 -70,-278 -128,-242!')); for (const s of [-1, 1]) ink(O([[s * 14, -352], [s * 40, -312], [s * 74, -288]]), 4); r('E', B('0,-426! 30,-400 26,-372 18,-364! -18,-364! -26,-372 -30,-400')) }); moss(1064, 878, 74, 26) }, 4)
  // a maple bough above
  const MAPLE = '0,34! -34,52 -78,46! -58,22 -104,-10! -58,-20 -62,-60! -30,-44 0,-108! 30,-44 62,-60! 58,-20 104,-10! 58,22 78,46! 34,52'
  const maple = (x, y, q, a, c, tail = 70) => at('maple', x, y, q / 100, a, () => { r(c, B(MAPLE)); if (tail > 34) ink(L([[0, tail], [0, 34]]), 6); short(B(MAPLE), () => { ink(L('0,8 0,-54'), 5); ink(L('0,20 -80,-12'), 4); ink(L('0,20 80,-12'), 4) }, 20) })
  const leaves = [[712, 128, 92, 206, 'R', 738, 80], [850, 158, 92, 172, 'O', 846, 62], [970, 210, 112, 200, 'R', 990, 84], [1104, 140, 88, 164, 'O', 1108, 44], [1256, 156, 104, 176, 'R', 1252, 58], [1392, 310, 122, 190, 'O', 1391, 246], [1470, 176, 104, 168, 'R', 1466, 62]]
  bold(() => { for (const [x, y, q, a, , u, v] of leaves) { const p = [x - q * .3 * sin(a), y + q * .3 * cos(a)]; ink(O([[u, v], [mix(u, p[0], .5) + 5, mix(v, p[1], .5)], p]), 9) }
    r('B', UNION(T('1540,60 1320,70 1120,40 930,64 800,46 736,86', [40, 32, 26, 18, 11, 4]), T('1400,70 1420,170 1390,250', [22, 17, 10])))
    for (const [x, y, q, a, c] of leaves) maple(x, y, q, a, c, 30) }, 4)
  bold(() => { for (const [x, y, q, a, c] of [[190, 1330, 74, 40, 'R'], [1396, 1066, 64, -50, 'O'], [620, 1420, 72, 150, 'R']]) maple(x, y, q, a, c) }, 3)
}),
scene('lilybridge', 'Lily Pond Footbridge', () => {
  bg('K'); pen(4, () => { cloud(860, 130, .7, 'S', 0); crown('M', '-60,720 -60,330 80,270 230,320 380,400 520,440 640,560 700,720', 96, 26, 6, 40); crown('M', '700,720 760,520 900,440 1050,460 1160,350 1310,290 1450,320 1570,420 1570,720', 96, 26, 7, 40) })
  pen(5, () => { r('U', Q(-10, 700, 1520, 820)); r('G', B('-20,660! 200,650 420,670 560,700! 460,740 300,780 200,850 -20,900!')); r('G', B('1520,650! 1300,650 1080,672 940,700! 1060,740 1240,790 1330,850 1520,890!'));  })
  // the bridge: one bow for the deck, one for each rail
  const cam = camera(-60, 420, -520, 6, 0, 1500, 750, -426), Lh = 178, bow = (u, h = 78) => h * (1 - u * u), X = u => u * Lh, z0 = 0, z1 = 84
  const strip = (c, z, a, b, n = 16, from = -1, to = 1) => { const p = (k, d) => { const u = mix(from, to, k / n); return cam(X(u), bow(u) + d, z) }; r(c, [...O(Array.from({ length: n + 1 }, (_, i) => p(i, b))), ['L', ...p(n, a)], ...O(Array.from({ length: n + 1 }, (_, i) => p(n - i, a))).slice(1), ['Z']]) }
  const posts = (c, z, list) => { for (const u of list) { const w = 8, h = z ? 74 : 80; box(cam, X(u) - w, bow(u) - 2, z - 5, X(u) + w, bow(u) + h, z - 4.9, c, c); const [x, y] = cam(X(u), bow(u) + h, z); r('Y', E(x, y - 12, w * 3.4, w * 3)) } }
  const side = z => { if (z) at('farpost', 0, 0, 1, 0, () => posts('R', z, [-.84, .84])); posts('R', z, z ? [-.62, -.02, .6] : [-.92, -.31, .31, .92]); z ? strip('R', z - 5, 52, 67, 16, -.9, .9) : strip('R', z - 5, 54, 68) }
  bold(() => side(z1), 4)
    const seen = u => cam(X(u), bow(u), z1)[1] < cam(X(u), bow(u), z0)[1] - 14, us = Array.from({ length: 81 }, (_, i) => -1 + i / 40).filter((u) => Math.abs(u) < .925 && seen(u)), a = us[0], b = us.at(-1), lane = (z) => Array.from({ length: 13 }, (_, i) => { const u = mix(a, b, i / 12); return cam(X(u), bow(u), z) }); r('S', [...O(lane(z1)), ['L', ...lane(z0).at(-1)], ...O(lane(z0).reverse()).slice(1), ['Z']]); for (let i = 1; i < 12; i++) { const u = mix(a, b, i / 12); ink(L([cam(X(u), bow(u), z0), cam(X(u), bow(u), z1)]), 5) }
  bold(() => {
    strip('B', z0, -15, 0); r('E', P([cam(-Lh - 26, -18, z0), cam(-Lh + 8, -18, z0), cam(-Lh + 8, 8, z0), cam(-Lh - 26, 0, z0)])); r('E', P([cam(Lh + 26, -18, z0), cam(Lh - 8, -18, z0), cam(Lh - 8, 8, z0), cam(Lh + 26, 0, z0)]))
    side(z0)
  }, 4)
  // stones and grass bed the ends of the bridge into the banks
  bold(() => { for (const f of [-1, 1]) { const [x, y] = cam(f * Lh, 0, z0); for (const [u, v, q] of [[-70, 8, 44], [70, 12, 44], [0, 24, 56]]) r(u ? 'E' : 'S', B([K(x + u - q, y + v + 26), [x + u - q * .8, y + v - 14], [x + u - q * .1, y + v - 32], [x + u + q * .8, y + v - 16], K(x + u + q, y + v + 26), [x + u, y + v + 34]])) } }, 3)
  for (const [x, y, w] of [[600, 800, 70], [1010, 816, 80], [500, 890, 60], [1000, 1000, 60], [560, 1010, 60]]) ripple(x, y, w, 4)
  // pads lie flat on the water, lotus above them
  const pad = (x, y, q, t, c = 'G', name = 'pad') => at(name, x, y, [1, .36], 0, () => { r(c, SEC(0, 0, 0, q, t + 16, t + 344)); const n = q < 130 ? 3 : 8; each(n, i => { const a = t + 16 + (i + 1) * 328 / (n + 1); ink(L([at2(q * (n < 8 ? .4 : .16), a), at2(q * (n < 8 ? .7 : .8), a)]), 4) }) })
  const lotus = (x, y, q, c = 'R', c2 = 'S') => { for (const [a, l, w, k] of [[-118, .96, .4, 1], [-62, .96, .4, 1], [-90, 1.04, .44, 0], [-150, .98, .38, 0], [-30, .98, .38, 0], [-134, .86, .42, 1], [-46, .86, .42, 1], [-172, .8, .32, 1], [-8, .8, .32, 1], [-112, .66, .42, 0], [-68, .66, .42, 0]]) { if (q < 160 && a === -112) skip(c2); else r(k ? c : c2, LEAF(x, y, a, q * l, q * w * (q < 160 ? 1.35 : 1.15), 0)) ; if (q > 180) ink(L([[x + q * l * .62 * cos(a), y + q * l * .62 * sin(a)], [x + q * l * .84 * cos(a), y + q * l * .84 * sin(a)]]), 4) } }
  at('farpads', 0, 0, 1, 0, () => bold(() => { pad(690, 880, 96, 150, 'M', 'farpad'); pad(880, 926, 120, 20, 'G', 'farpad'); lotus(880, 930, 104); pad(1120, 912, 84, 210, 'M', 'farpad'); pad(480, 960, 84, 100, 'M', 'farpad') }, 3))
  bold(() => { pad(330, 1062, 160, 40); pad(1180, 1052, 160, 130); pad(760, 1090, 130, 60, 'M'); pad(560, 1190, 160, 200); pad(1010, 1200, 170, -30, 'M'); pad(320, 1290, 170, 30, 'M'); pad(1210, 1330, 160, 150); pad(760, 1370, 230, 290) }, 3)
  bold(() => { lotus(306, 1066, 138); lotus(1190, 1056, 138); lotus(1000, 1196, 140); lotus(700, 1366, 200); stem('500,1180 494,1110 500,1060', 9); at('bud', 500, 1064, 1, 6, () => { r('R', B('0,-110! 38,-60 34,-10 0,8 -34,-10 -38,-60')); ink(O('0,-104 10,-50 0,2'), 4) }) }, 4)
  // reeds and iris in the corners
  const reeds = [[6, 6, 1000], [128, 136, 1090], [1376, 1366, 1080], [1494, 1494, 980]]; for (const [x, u, v] of reeds) stem([[x, 1530], [mix(x, u, .4), mix(1530, v, .5)], [u, v]], 10)
  bold(() => { skip('G'); lf('M', 60, 1530, -72, 470, 60, { b: .06, veins: 0 }); lf('G', 62, 1530, -90, 600, 60, { b: .02, veins: 0 }); spears('G', 'M', 1440, 1530, [[-106, 470, -.06], [-76, 430, .06], [-88, 620, -.02]], 56)
    for (const [, u, v] of reeds) { r('B', RR(u - 22, v - 150, 44, 160, 22)); ink(L([[u, v - 150], [u, v - 194]]), 7) } }, 3)
  // willow branches hang in from above
  bold(() => at('willow', 0, 0, 1, 0, () => { for (const [x, l, s, n] of [[70, 600, -16, 9], [208, 460, 12, 7], [334, 268, -8, 4]]) leafy('G', `${x + 20},-20 ${x + s},${l * .5} ${x},${l - 60}`, n, 118, 52, { turn: 36, less: 0, wide: 8, from: .1, to: .9 }) }), 2)
}),
scene('gardenshed', 'Ivy Shed', () => {
  bg('K'); pen(4, () => { cloud(230, 170, .8, 'S', 0); r('Y', E(1270, 180, 96)); crown('G', '-60,900 -60,540 80,440 230,500 320,900', 96, 26, 3, 38); crown('G', '1100,900 1180,560 1330,460 1480,500 1570,900', 96, 26, 3, 38) })
  pen(5, () => { for (const y of [700, 800]) r('S', Q(-10, y, 1520, 24)); each(18, i => { const x = 10 + i * 86; r(i % 2 ? 'S' : 'Y', P([[x, 880], [x, 672], [x + 27, 638], [x + 54, 672], [x + 54, 880]])) }) })
  land('M', '-10,870 700,850 1510,880', 1510, 5)
  const cam = camera(-150, 128, -390, 21, -6, 2420, 520, 745), W = 150, Z = 130, H = 104, R0 = 178, m = W / 2
  bold(() => {
    face('Y', cam, [[0, 0, 0], [0, 0, Z], [0, H, Z], [0, H, 0]]); for (const z of [22, 108]) line3(cam, [[0, 5, z], [0, H - 14, z]], 4); for (const [z, a, b] of [[44, 4, 22], [66, 4, 22], [88, 4, 22]]) line3(cam, [[0, a, z], [0, b, z]], 4)
    face('S', cam, [[-.1, 40, 34], [-.1, 40, 98], [-.1, 88, 98], [-.1, 88, 34]]); face('K', cam, [[-.2, 45, 40], [-.2, 45, 92], [-.2, 83, 92], [-.2, 83, 40]]); line3(cam, [[0, 45, 66], [0, 83, 66]], 7); line3(cam, [[0, 64, 40], [0, 64, 92]], 7); box(cam, -12, 20, 28, 0, 38, 104, 'B', 'B', 'G'); { const [a, b] = cam(-6, 38, 36), [u, v] = cam(-6, 38, 96); for (const t of [.04, .5, .96]) bloom(mix(a, u, t), mix(b, v, t) - 26 - 40 * (t === .5), 58, t === .5 ? 'O' : 'P', 'Y', { n: 5, lines: 0, heart: .35, v: .6, seeds: false }) }
    face('O', cam, [[0, 0, 0], [W, 0, 0], [W, H, 0], [m, R0 - 8, 0], [0, H, 0]]); for (const [x, a, b] of [[10, 6, 44], [10, 66, 100], [30, 104, 122], [50, 102, 140], [100, 124, 142]]) line3(cam, [[x, a, 0], [x, b, 0]], 4)
    face('S', cam, [[20, 0, -1], [80, 0, -1], [80, 94, -1], [20, 94, -1]]); face('U', cam, [[25, 0, -1], [75, 0, -1], [75, 89, -1], [25, 89, -1]]); line3(cam, [[41.6, 0, -1], [41.6, 89, -1]], 5); line3(cam, [[58.3, 0, -1], [58.3, 89, -1]], 5); for (const y of [14, 66]) face('K', cam, [[25, y, -2], [75, y, -2], [75, y + 9, -2], [25, y + 9, -2]]); r('Y', E(...cam(68, 46, -3), 20, 21))
    r('S', B(RING(cam, m, 128, -1, 17, 'z'))); r('K', B(RING(cam, m, 128, -1, 11.5, 'z'))); line3(cam, [[m, 117, -1], [m, 139, -1]], 5); line3(cam, [[m - 11, 128, -1], [m + 11, 128, -1]], 5)
    const e = 14, drop = 13, slope = (u, v) => cam(mix(m, -e, u), mix(R0, H - drop, u), mix(-13, Z + 10, v))
    r('B', P([slope(0, 0), slope(0, 1), slope(1, 1), slope(1, 0)])); for (const u of [.2, .4, .6, .8]) ink(L([slope(u, 0), slope(u, 1)]), 5); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const v = [[.2, .44, .7], [.32, .58]][j % 2][i]; if (v) ink(L([slope(j / 5, v), slope((j + 1) / 5, v)]), 4) }
    const front = (s, d) => [[m, R0, -13], [m + s * (m + e), H - drop, -13], [m + s * (m + e), H - drop - d, -13], [m, R0 - d, -13]]; face('P', cam, front(-1, 14)); face('P', cam, front(1, 14))
  }, 5)
  const c = (x, y, z = -4) => cam(x, y, z).map(Math.round)
  // the path from the door, laid with flags
  const way = B([K(...cam(20, 0, -2)), K(...cam(82, 0, -2)), [760, 1370], K(900, 1530), K(260, 1530), [420, 1370]]); r('S', way)
  within(way, () => { for (const t of ['300,1190 520,1204 900,1170', '300,1276 560,1290 900,1262', '200,1392 560,1410 1000,1380']) ink(O(t), 5); for (const t of ['606,1196 600,1290', '700,1186 716,1278', '520,1286 500,1406', '640,1288 652,1404', '590,1410 586,1530', '760,1396 800,1530']) ink(O(t), 5) })
  // the ivy: one stout stem winds up the wall from the ground, and every leaf hangs on it by its own stalk
  skip('G'); burn('ivy', 80)
  bold(() => {
    burn('ivy', 8)
        const leaf = (color, x, y, q, a) => at('climbleaf', x, y, q / 100, a, () => { r(color, B('0,0! -10,-18 4,-46! 24,-37 40,-30! 54,-43 74,-52! 75,-30 84,-15 110,0! 84,15 75,30 74,52! 54,43 40,30! 24,37 4,46! -10,18')); ink(L('14,0 84,0'), 5); for (const s of [-1, 1]) ink(L([[30, 0], [56, s * 28]]), 4) })
    at('climber', 0, 0, 1, 0, () => r('B', UNION(T([[1128, 1142], [1132, 1080], [1104, 990], [1090, 890], [1112, 800], [1100, 700], [1078, 620], [1054, 550], [1042, 490]], [25, 23, 21, 19, 18, 17, 16, 15, 14], 0, 1, false), T([[1106, 770], [1056, 692], [984, 644], [906, 618]], [17, 16, 15, 14], 0, 1, false), T([[1094, 930], [1136, 876], [1190, 846]], [16, 15, 14], 0, 1, false))))
    for (const [color, x, y, a, q] of [['M', 1056, 540, 8, 86], ['G', 1042, 506, -104, 88], ['M', 1060, 580, 152, 84], ['G', 1084, 640, 4, 90], ['G', 912, 620, 172, 78], ['M', 986, 648, 108, 86], ['G', 1062, 694, 112, 86], ['M', 1108, 730, 16, 90], ['G', 1114, 812, 0, 92], ['M', 1156, 852, 68, 84], ['G', 1128, 896, 108, 80], ['G', 1090, 874, 174, 90], ['M', 1100, 968, 160, 94], ['G', 1118, 1014, 22, 90]]) leaf(color, x, y, q, a)
  }, 4)
  // the robin sings on the ridge
  { const [x, y] = cam(m, R0, 52); burn('robin'); bold(() => at('songbird', x - 10, y - 17, 1.06, -8, () => {
    for (const [u, v] of [[-4, 20], [24, 19]]) { ink(L([[u + 2, -24], [u, v - 4]]), 10); for (const [a, b] of [[-17, 3], [18, -2], [4, 7]]) ink(L([[u, v - 4], [u + a, v + b]]), 7) }
    r('S', B('-34,-84! -96,-60 -170,-50! -152,-30! -168,-6! -92,-14 -40,-26!'))
    const body = B('84,-114 66,-148 32,-154 8,-136 -6,-108 -44,-88 -66,-54 -50,-26 -8,-12 36,-18 66,-46 80,-82'); r('U', body); within(body, () => r('O', B('100,-104! 58,-100 30,-74 18,-42 6,0! 110,0!'))); ink(body, 6)
    r('S', B('-14,-122! 20,-96 14,-52 -26,-28 -112,-20! -76,-62 -44,-100')); ink(O('-8,-104 -14,-82 -30,-70 -46,-70'), 4); ink(O('-2,-58 -30,-44 -74,-38'), 4); dot(44, -126, 8, 9); at('beak', 0, 0, 1, 0, () => r('Y', B('72,-138! 98,-128 118,-108! 98,-102 76,-92!'))) }), 4) }
  // a bed on the right of the path
  bold(() => { r('B', LOBES([K(960, 1530), [990, 1410], [1110, 1340], [1300, 1310], [1540, 1290], K(1560, 1530)], 90, 12)) }, 4)
  const flower = (x, y, u, v, q, c, n = 7) => { at('bedstalk', 0, 0, 1, 0, () => r('G', T([[x, y], [mix(x, u, .4) + 6, mix(y, v, .5)], [u, v]], [18, 16, 15], 0, 1, false))); lf('G', x - 4, y + 4, c === 'P' ? -118 : -146, q * (c === 'P' ? 1.6 : 1.3), q * .62, { b: .1 }); if (c === 'P') skip('G'); else lf('G', x + 4, y + 4, -34, q * 1.3, q * .62, { b: -.1 }); bloom(u, v, q, c, c === 'P' ? 'Y' : 'O', { n, v: .64, heart: .32, lines: 0 }) }
bold(() => { for (const [x, h, l] of [[1112, 262, -8]]) { lupin(x, 1476, h, { c: 'U', c2: 'P', lean: l, s: 28, from: .44 }); for (const [a, k] of [[-160, 112], [-20, 112], [-124, 104], [-56, 104]]) lf('G', x, 1480, a, k, 50, { plain: true }) }; skip('G', 4); burn('spike'); burn('w', 5); flower(1286, 1450, 1278, 1226, 84, 'Y'); flower(1450, 1400, 1440, 1110, 88, 'P'); flower(1420, 1760, 1420, 1430, 84, 'S') }, 4)
  // pots on the left of the path
  bold(() => {
    const y0 = clay(170, 1400, 260, 200, 'O', 'S', { k: .2 }); hoop(170, 1312, 102, .2); for (const [u, v] of [[84, 1100], [166, 1040], [248, 1120]]) stem([[170, y0 + 4], [mix(170, u, .4), mix(y0, v, .5)], [u, v]], 9); for (const [a, l] of [[-168, 138], [-12, 138], [-134, 180], [-46, 180], [-90, 130]]) lf('G', 170, y0 + 6, a, l, 88, { veins: 0 }); bloom(80, 1106, 70, 'P', 'Y', { n: 7, v: .64, heart: .32, lines: 0 }); bloom(250, 1122, 72, 'Y', 'O', { n: 7, v: .64, heart: .32, lines: 0 }); bloom(166, 1022, 78, 'O', 'Y', { n: 7, v: .64, heart: .32, lines: 0 }) }, 4)
  bold(() => { const y0 = clay(330, 1470, 176, 130, 'P', 'Y', { k: .32, rim: .36 }); for (const [a, l] of [[-128, 116], [-52, 116], [-90, 140]]) lf('G', 330, y0 + 2, a, l, 56) }, 4)
  grassTicks([[60, 1460, 1.2], [960, 1300, 1.1], [80, 960], [1420, 960]])
}),
scene('beehives', 'Beehives in Clover', () => {
  bg('K'); pen(4, () => { cloud(150, 150, .62, 'S', 0); r('Y', E(1340, 150, 84)); land('M', '-10,560 300,500 700,470 1100,520 1510,470') })
  // an apple tree on either side
  pen(5, () => { for (const [x, k] of [[120, 1], [1400, -1]]) { r('B', B([K(x - 60, 880), [x - 34, 780], K(x - 40, 620), K(x + 40, 620), [x + 34, 780], K(x + 60, 880)])); const on = t => t.split(' ').map(q => { const [u, v] = q.split(',').map(Number); return [x + k * u, 470 + v] }); r('G', LOBES(on('-190,30 -206,-60 -150,-130 -70,-150 0,-206 90,-180 140,-110 200,-60 206,30 170,110 110,180 0,186 -90,176 -160,120'), 84, 24))
    // two masses of leaves of different size stand out of the crown, and the apples hang where they like
    at('bunch', 0, 0, 1, 0, () => { r('G', LOBES(on('-196,20 -150,-60 -60,-84 40,-60 84,20 50,104 -40,140 -140,110'), 80, 22)); r('G', LOBES(on('24,110 76,36 160,14 226,64 212,146 130,206 40,178'), 70, 20)) })
    for (const [t, n] of [['-150,20 -90,40 -30,20', 3], ['90,96 130,104 168,76', 2]]) swags(on(t), n)
    for (const [i, [u, v]] of [[-82, -26], [34, -142], [128, -52], [-60, 88], [24, 0]].entries()) { const [[X, Y]] = on(u + ',' + v), q = [26, 24, 27, 25, 28][i]; r('R', E(X, Y, q)); ink(O([[X - 2, Y - q + 4], [X + 6, Y - q - 13]]), 5) } } })
  land('G', '-10,850 400,800 1000,800 1510,840', 1510, 5)
  // three hives in one row, all square to the same axes, so that every edge runs to the same two points
  const cam = camera(-215, 178, -330, 27, 0, 1800, 372, 318), w = 33, d = 30, h = 29, foot = 22
  const hive = (x, cs) => { const g = cam.sub(x, 0, 0, 0), n = cs.length, top = foot + 8 + n * h, quad = (c, z, x0, y0, x1, y1) => face(c, g, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]])
    for (const [a, b] of [[-w + 1, d - 12], [w - 13, -d + 1], [-w + 1, -d + 1]]) { skip('B', 2); lump(g, a, 0, b, a + 13, foot, b + 11, 'B', false); const [p, q] = g(a + 6, 0, b); for (const [u, v, s, l] of [[52, 4, 4, 32], [68, -4, 8, 26]]) ink(O([[p + u, q + v], [p + u + s * .3, q + v - l * .55], [p + u + s, q + v - l]]), 5) }
    box(g, -w - 1, foot, -d - 1, w + 1, foot + 8, d + 1, 'S', 'S', 'S')
    cs.forEach((c, i) => { const y = foot + 8 + i * h; box(g, -w, y, -d, w, y + h, d, c, c)
      // the corner where the boards are dovetailed
      for (let k = 0; k < 5; k++) { const y0 = y + k * h / 5, y1 = y0 + h / 5; if (k) line3(g, k % 2 ? [[-w, y0, -d], [-w, y0, -d + 6]] : [[-w, y0, -d], [-w + 5, y0, -d]], 4) }
      // a grip cut into the front and the side, round at its ends
      if (i || n < 3) { const y0 = y + h * (i ? .5 : .62); at('grip', 0, 0, 1, 0, () => r('B', B([g(-10, y0 + 7, -d), g(10, y0 + 7, -d), g(13, y0 + 3, -d), g(9, y0 - 1, -d), g(-9, y0 - 1, -d), g(-13, y0 + 3, -d)]), 5)) } if (!x || i === n - 1) { const y0 = y + h * .5; at('grip', 0, 0, 1, 0, () => r('B', B([g(-w, y0 + 7, 10), g(-w, y0 + 7, -8), g(-w, y0 + 3, -11), g(-w, y0 - 1, -7), g(-w, y0 - 1, 9), g(-w, y0 + 3, 13)]), 5)) }
      ink(O(i ? [g(w - 21, y + 6, -d), g(w - 13, y + 7.5, -d), g(w - 5, y + 6, -d)] : [g(21, y + 15, -d), g(25, y + 16, -d), g(30, y + 15, -d)]), 4); ink(O([g(-26, y + h - 10, -d), g(-22, y + h - 11, -d), g(-17, y + h - 10, -d)]), 4) })
    // the way in: a long slot, and the board the bees land on
    const e = x === 214 ? -5 : 0; quad('B', -d - .1, -27, foot + 8, e + 1, foot + 17); box(g, -31, foot - 8, -d - (e ? 21 : 17), e - 1, foot, -d - 1, 'O', 'O', 'O')
    // a flat lid of tin that reaches over the box
    box(g, -w - 4, top - 5, -d - 4, w + 4, top + 7, d + 4, 'P', 'P', 'M') }
  bold(() => { hive(214, ['O', 'S', 'R']); hive(107, ['R', 'Y']); hive(0, ['Y', 'O', 'S'])
    { const [x, y] = cam(2, foot + 15 + 3 * h, 0); skip('R', 3); at('capstone', 0, 0, 1, 0, () => r('B', B([[x - 78, y + 8], [x - 74, y - 24], [x - 38, y - 50], [x + 4, y - 42], [x + 48, y - 46], [x + 84, y - 18], [x + 82, y + 8], [x, y + 20]]))); ink(O([[x - 44, y - 16], [x - 22, y - 26], [x + 2, y - 22]]), 4); ink(O([[x + 24, y - 6], [x + 42, y - 14]]), 4) }
    { const [x, y] = cam(109, foot + 15 + 2 * h, 0); r('B', B([[x - 62, y + 4], [x - 50, y - 26], [x - 14, y - 40], [x + 20, y - 30], [x + 56, y - 22], [x + 66, y + 4], [x + 6, y + 14]])); ink(O([[x + 6, y - 6], [x + 24, y - 12], [x + 42, y - 8]]), 4) } }, 5)
  // bees, each on its own errand
  const bee = (x, y, k, f, a) => at('bee', x, y, [k * f, k], a, () => {
    for (const [w, l] of [[[[-6, -46], [40, -96], [98, -128], [126, -108], [112, -66], [58, -36]], [[[8, -52], [54, -80], [106, -104]], [[44, -72], [80, -66], [108, -72]]]], [[[-26, -44], [-34, -110], [-10, -172], [32, -182], [48, -142], [26, -84]], [[[-10, -58], [2, -112], [22, -160]], [[-2, -96], [-18, -122], [-20, -140]]]]]) { const sh = B([K(...w[0]), ...w.slice(1)]); r('S', sh); short(sh, () => { for (const t of l) ink(soft(...t), 4) }, 20) }
    for (const u of [-34, -8, 18]) ink(O([[u, 34], [u - 8, 58], [u + 2, 76]]), 6)
    const body = B('0,-30 40,-54 98,-50 144,-20 150,18 114,48 54,56 4,34'); r('Y', body); within(body, () => { for (const [u, v] of [[56, 30], [113, 50]]) r('B', B([K(u, -70), K(u + v, -70), [u + v + 10, 0], K(u + v, 70), K(u, 70), [u + 10, 0]])) }); ink(body, 11); ink(L('150,4 172,8'), 7)
    r('O', LOBES(Array.from({ length: 10 }, (_, i) => [-18 + 44 * cos(i * 36), -2 + 42 * sin(i * 36)]), 26, 9)); for (const [u, v] of [[-30, -18], [-6, -16], [-20, 6], [4, 10]]) ink(L([[u, v], [u + 7, v + 11]]), 4)
    r('Y', E(-86, 0, 48, 46)); at('eyewhite', 0, 0, 1, 0, () => r('S', E(-96, -8, 24, 25), 4)); dot(-107, -8, 9, 11); ink(O('-112,26 -98,33 -82,27'), 5); ink(O('-98,-44 -108,-72 -132,-78'), 6); ink(O('-78,-46 -80,-78 -98,-96'), 6) })
  bold(() => { bee(612, 286, 1.36, -1, -10); bee(1010, 250, 1.2, 1, 10) }, 3)
  // clover in front: round heads and leaves in threes
  // (every petal is a shape of its own, laid from the outer ring to the inner one)
  const head = (x, y, q, a, m, m2, round) => at('head', x, y, q / 100, a, () => {
    const petal = (c, l, e0, g, y0, sq) => { const p = (d, e) => [d * cos(e), y0 + d * sq * sin(e)]; r(c, [['M', 0, y0], ['L', ...p(l * .84, e0)], ['C', ...p(l * 1.08, e0 + g * .02), ...p(l * 1.13, e0 + g * .34), ...p(l * 1.06, e0 + g * .5)], ['C', ...p(l * 1.13, e0 + g * .66), ...p(l * 1.08, e0 + g * .98), ...p(l * .84, e0 + g)], ['Z']], 5) }
    if (round) { for (const [c, l, n, t] of [['P', 104, m, 0], ['R', 68, m2, 14]]) each(n, i => petal(c, l, t - 90 + i * 360 / n, 360 / n, 0, 1)); r('P', E(0, 0, 32), 5); return }
    each(m, i => petal('P', 106, -200 + i * 220 / m, 220 / m, 14, .94)); each(m2, i => petal('R', 70, -196 + i * 212 / m2, 212 / m2, 26, .94)); r('P', B('-40,30! -34,2 0,-10 34,2 40,30! 24,48 -24,48'), 5) })
  const three = (x, y, q, a, c) => at('three', x, y, q / 100, a, () => { each(3, i => { const e = -90 + (i - 1) * 104, sh = B([K(0, 0), at2(66, e - 38), at2(98, e - 24), at2(88, e), at2(98, e + 24), at2(66, e + 38)]); r(c, sh); ink(L([at2(24, e), at2(70, e)]), 5) }) })
  bold(() => {
    for (const [x, y, u, v] of [[140, 1520, 134, 1190], [380, 1520, 400, 1300], [690, 1520, 706, 1330], [960, 1520, 990, 1310], [1200, 1520, 1190, 1200], [1410, 1520, 1430, 1290]]) stem([[x, y], [mix(x, u, .4) + 8, mix(y, v, .5)], [u, v]], 9)
    burn('three', 4); for (const t of [[120, 1440, 112, -6, 'M'], [290, 1480, 104, 8, 'M'], [690, 1450, 112, -6, 'M'], [880, 1470, 104, 8, 'M'], [1180, 1440, 116, 4, 'M'], [1470, 1460, 104, 0, 'M']]) three(...t)
    head(704, 1300, 92, -6, 7, 5); head(1200, 1170, 92, 14, 7, 5); head(134, 1170, 96, 0, 9, 6, true); head(400, 1280, 124, 6, 9, 6); head(970, 1284, 124, 0, 11, 7, true); head(1424, 1290, 108, -12, 8, 5)
  }, 3)
}),
scene('gnomes', 'Gnome Meeting', () => {
  bg('M'); pen(4, () => { r('Y', E(540, 396, 250)); at('crater', 0, 0, 1, 0, () => { for (const [x, y, a, b] of [[460, 320, 46, 38], [640, 520, 58, 44], [420, 450, 30, 26], [730, 420, 32, 28]]) r('S', E(x, y, a, b)) }); for (const [x, w] of [[38, 60], [300, 40], [1462, 66]]) { r('B', B([K(x - w * 1.4, 1100), [x - w, 940], K(x - w * .8, -20), K(x + w * .8, -20), [x + w, 940], K(x + w * 1.4, 1100)])); ink(O([[x - w * .5, 180], [x - w * .45, 330], [x - w * .56, 470]]), 4); ink(O([[x + w * .3, 260], [x + w * .24, 340], [x + w * .32, 440]]), 4); for (const [u, v, l] of [[-.1, 60, 170], [.5, 40, 150], [-.6, 540, 180], [.1, 640, 190], [.55, 700, 160], [-.35, 860, 120]]) ink(O([[x + w * u, v], [x + w * u + 7, v + l * .5], [x + w * u - 3, v + l]]), 4); ink(O([[x + w * .02, 466], [x + w * .32, 510], [x + w * .02, 556]]), 4); ink(O([[x - w * .1, 484], [x - w * .24, 512], [x - w * .1, 540]]), 4) } })
  land('G', '-10,1050 400,1010 1000,1015 1510,1050', 1510, 5)
  // an owl on a bough takes the chair
  bold(() => { r('B', UNION(B('1130,1100! 1150,900 1156,500 1150,-20! 1236,-20! 1232,500 1240,900 1260,1100!'), T('1200,400 1060,330 860,340 640,300', [40, 28, 20, 11]), T('940,330 860,270 800,240', [18, 13, 8]))); ink(O('1186,60 1192,200 1180,320'), 4); ink(O('1206,460 1200,600 1210,700'), 4); ink(O('1172,440 1166,560 1174,660'), 4); ink(O('1212,120 1206,220 1214,300'), 4); for (const [x, y, a] of [[640, 300, 200], [640, 300, 130], [800, 240, 220], [800, 240, 290], [1090, 330, 80]]) lf('G', x, y, a, 104, 62)
    at('owl', 985, 306, 1, 0, () => { r('O', B('-84,-20 -100,-110 -84,-190! -96,-236! -40,-214 40,-214 96,-236! 84,-190! 100,-110 84,-20 0,16')); r('S', B('-50,-10 -58,-90 0,-128 58,-90 50,-10 0,10')); for (const [x, y] of [[-26, -78], [26, -78], [0, -46]]) ink(O([[x - 16, y], [x, y + 14], [x + 16, y]]), 5); for (const s of [-1, 1]) { r('B', B([K(s * 62, -128), [s * 104, -100], [s * 98, -30], K(s * 62, 4), [s * 54, -60]])); r('S', E(s * 38, -158, 38)); dot(s * 34, -156, 13); ink(O([[s * 34, 6], [s * 30, 26]]), 9); ink(O([[s * 18, 4], [s * 16, 24]]), 9) } r('Y', P('-27,-140 27,-140 0,-88')) }) }, 4)
  const cap = (x, y, w, h, c, spots) => { r(c, B([K(x - w, y), [x - w * .8, y - h * .62], [x - w * .2, y - h], [x + w * .34, y - h * .96], [x + w * .84, y - h * .56], K(x + w, y), [x + w * .5, y + h * .16], [x - w * .5, y + h * .16]])); for (const [u, v, q] of spots) r('S', E(x + u * w, y - v * h, q, q * .84)) }
  const gills = (x, y, w, h) => { const sh = B([K(x - w * .97, y), [x - w * .55, y + h * .3], [x, y + h * .38], [x + w * .55, y + h * .3], K(x + w * .97, y)]); r('S', sh); within(sh, () => { for (let i = -5; i <= 5; i++) ink(L([[x + i * w * .16, y - h * .1], [x + i * w * .185, y + h * .2 * (1 - (i / 6) ** 2)]]), 4) }) }
  bold(() => {
    r('S', B([K(130, 1110), [156, 960], K(140, 780), K(230, 780), [230, 960], K(260, 1110)])); r('S', B('110,770! 190,750 270,770! 250,820 190,836 128,820')); gills(190, 780, 210, 230); cap(190, 780, 210, 230, 'R', [[-.45, .4, 32], [.06, .7, 36], [.52, .34, 30]])
    at('right', 96, 0, 1, 0, () => { r('S', B([K(1230, 1110), [1252, 960], K(1230, 720), K(1330, 720), [1320, 960], K(1360, 1110)])); r('S', B('1190,712! 1280,690 1370,712! 1350,764 1280,780 1210,764')); gills(1280, 722, 220, 250); cap(1280, 722, 220, 250, 'R', [[-.28, .34, 34], [.06, .72, 38], [.5, .4, 34]]) })
  }, 4)
  // both stand in tall grass
  bold(() => { for (const [x, y, w, h, n] of [[1340, 1130, 150, 100, 6], [1458, 1140, 150, 116, 6]]) r('G', [...GRASS(x, y, w, h, n).slice(0, -1), ['C', x + w * .3, y + 20, x - w * .3, y + 20, x - w / 2, y], ['Z']]) }, 3)
  const visage = (look, lift = 0) => { r('S', E(0, -8, 96, 74)); r('O', E(0, 14, 34, 27)); for (const s of [-1, 1]) { dot(s * 44 + look, -20, 11, 13); ink(O([[s * 68, -44 - lift], [s * 48, -58 - lift], [s * 26, -56]]), 6) } }
  const strands = (list) => { for (const t of list) ink(O(t), 4) }
  // a mitten: the wrist at 0, 0, the fingers towards +x, the thumb on the side f; and a turned-up cuff behind it
  const mitt = (x, y, a, f = -1, c = 'S', c2 = 'Y') => at('mitt', x, y, 1, a, () => { r(c, UNION(B([K(-8, -26), [30, -34], [62, -20], [66, 8], [42, 28], K(-8, 26)]), B([K(4, f * 18), [10, f * 48], [30, f * 56], [42, f * 40], K(38, f * 18)]))); skip(c); ink(O([[41, f * 26], [32, f * 14], [18, f * 10]]), 5); r(c2, RR(-34, -36, 34, 72, 13)) })
  // the eldest reads the minutes
  bold(() => at('elder', 318, 1010, 1.06, 3, () => {
    r('B', B('-20,330! -140,334 -150,290 -100,262 -14,264!')); r('B', B('14,264! 100,262 150,290 140,334 20,330!')); r('U', B('-158,292! -168,120 -120,-10 0,-40 120,-10 168,120 158,292! 0,316')); r('B', B('-160,216! 0,238 160,216! 161,252! 0,276 -161,252!')); at('buckle', 0, 0, 1, 0, () => { r('Y', RR(-34, 226, 68, 54, 10)); ink(L('-12,254 18,254'), 6) })
    r('E', B('-114,-114! -138,-50 -124,50 -104,120 -40,170 0,200! 40,170 104,120 124,50 138,-50 114,-114! 60,-90 0,-80 -60,-90')); strands(['-90,-10 -88,40 -70,82', '-40,30 -38,66 -28,96', '40,30 38,66 28,96', '90,-10 88,40 70,82']); at('visage', 0, -80, 1, 0, () => visage(0)); r('E', B('0,-48! -30,-60 -66,-46 -88,-58! -70,-18 -30,-14 0,-36! 30,-14 70,-18 88,-58! 66,-46 30,-60'))
    r('R', B('-128,-104! -110,-230 -60,-350 10,-430 90,-440! 70,-380 80,-250 128,-104! 0,-140')); r('Y', B('-132,-100! 0,-140 132,-100! 126,-140! 0,-184 -124,-140!')); strands(['30,-400 20,-330 34,-260']); star(-24, -240, 34, 'Y')
    r('O', P('-114,74 0,100 114,74 114,196 0,224 -114,196')); r('S', P('-102,44 0,70 102,44 102,80 0,106 -102,80')); ink(L('0,108 0,222'), 5); 
    for (const s of [-1, 1]) at('arm', 0, 0, [s, 1], 0, () => { r('U', B('104,-4! 150,2 188,50 194,100 170,146! 116,136! 122,100 112,60')); ink(O('152,72 138,86 132,104'), 4); mitt(140, 146, 176, 1) }) }), 5)
  // his wife has brought the light
  bold(() => at('dame', 1052, 1010, 1.04, 2, () => {
    r('B', B('-20,330! -130,334 -138,290 -90,262 -14,264!')); r('B', B('14,264! 90,262 138,290 130,334 20,330!')); r('U', B('-164,290! -134,120 -104,-10 0,-40 104,-10 134,120 164,290! 0,314')); for (const [x, y] of [[-126, 250], [-122, 200], [128, 250], [122, 196]]) dot(x, y, 8); r('Y', B('-76,60! 0,80 76,60! 104,264! 0,286 -104,264!')); ink(O('-100,238 0,260 100,238'), 4); r('R', B('0,262! -34,232 -24,202 0,216 24,202 34,232'))
    at('visage', 0, -80, 1, 0, () => { visage(6, 4); ink(O('-30,50 0,62 34,48'), 6) })
    for (const c of 'OOGOOG') skip(c); skip('O'); 
    r('G', B('-126,-112! -90,-270 -30,-380 60,-420 130,-352! 90,-360 80,-260 126,-112! 0,-150')); r('R', E(138, -336, 32)); r('Y', B('-130,-108! 0,-150 130,-108! 124,-148! 0,-192 -122,-148!')); strands(['30,-360 14,-300 24,-240'])
    // The lantern hangs from the crook of a staff; her one hand is closed around the staff, the other rests on the apron.
    at('light', -346, -386, .94, 0, () => {
      ink(E(0, 40, 17, 22), 7); for (const s of [-1, 1]) ink([...O([[s * 6, 62], [s * 34, 84], [s * 44, 112], [s * 40, 150]])], 8)
      skip('E'); r('E', B('-66,176! -46,136 -22,122 22,122 46,136 66,176!')); r('Y', P('-48,172 48,172 42,256 -42,256')); r('O', PET(0, 252, -90, 0, 74, 44, .4)); r('E', RR(-58, 250, 116, 38, 10)) })
    at('crook', 0, 0, 1, 0, () => r('B', T('-226,344 -224,120 -226,-140 -230,-330 -262,-402 -318,-404 -346,-352', [15, 15, 15, 15, 15, 15, 14])))
    r('U', B('-84,-30! -140,-8 -182,34 -214,76! -184,132! -150,128 -118,96! -108,30')); ink(O('-164,86 -150,74 -146,58'), 4)
    // the fist: four fingers lie around the staff one above the other
    r('S', B('-196,58! -222,50 -250,54 -268,68 -272,96 -266,126 -246,140 -216,140 -186,130!'))
    at('cuff', -190, 98, 1, 143, () => r('O', RR(-14, -37, 30, 74, 13)))
    for (const t of ['-269,76 -248,74 -234,77', '-272,97 -250,95 -234,98', '-269,118 -250,116 -236,118']) ink(O(t), 5)
    at('thumb', 0, 0, 1, 0, () => skip('S'))
    r('U', B('84,-22! 146,10 176,74 160,130 110,168 44,176! 36,120! 84,104 98,80 86,40!')); ink(O('150,96 124,104 108,96'), 4); r('S', B('46,122! 0,112 -34,122 -40,146 -26,170 10,180 48,174!')); ink(L('-8,140 -36,142'), 4); ink(L('-6,158 -32,160'), 4); r('O', B('74,112! 40,116! 42,180! 76,176!'))
    at('plait', 0, 0, 1, 0, () => {for (const s of [-1, 1]) { const X = x => s * (106 + x); const brim = trace(O('-130,-108 0,-150 130,-108')).filter(([x]) => x > 74).map(([x, y]) => [s * x, y])
      // The hair comes out from under the brim and is plaited from the ear down.
      r('O', B([K(...brim[0]), ...brim.slice(1, -1).map(q => K(...q)), K(...brim.at(-1)), [X(32), -80], [X(26), -56], [X(34), -20], [X(30), 50], K(X(22), 100), K(X(-20), 100), [X(-30), 40], [X(-32), -20], [X(-24), -56], [X(-24), -90]])); for (const t of [[[92, -118], [98, -96], [102, -74]], [[114, -108], [116, -92], [116, -74]]]) ink(O(t.map(([x, y]) => [s * x, y])), 4); for (const v of [-46, 0, 46]) { ink(O([[X(-23), v - 10], [X(-10), v + 4], [X(2), v + 22]]), 4); ink(O([[X(32), v - 14], [X(14), v - 2], [X(-4), v + 10]]), 4) } r('O', B([K(X(-20), 118), K(X(22), 118), K(X(30), 172), K(X(1), 158), K(X(-28), 172)])); r('G', RR(Math.min(X(-26), X(28)), 89, 54, 38, 9)) } }) }), 5)
  // the smallest sits on a stone and lifts his cup
  bold(() => at('small', 606, 1216, .92, 0, () => {
    // the log, seen from the side with its cut end, then knees, shins and boots before it
    r('B', B('-110,98! 256,98! 256,214! -110,214! -118,156')); r('S', E(256, 156, 34, 58)); ink(O('262,132 250,144 248,160 254,176'), 4); strands(['160,132 180,136 204,130', '176,180 192,184 208,180'])
    r('Y', B('-116,110! -130,0 -90,-90 0,-110 90,-90 130,0 116,110! 0,126')); 
    for (const s of [-1, 1]) { r('U', B([K(s * 6, 76), [s * 60, 54], [s * 118, 62], [s * 144, 104], K(s * 136, 206), K(s * 56, 206), [s * 54, 150], K(s * 6, 136)])); ink(O([[s * 76, 92], [s * 100, 88], [s * 118, 104]]), 4); r('E', B([K(s * 48, 262), [s * 46, 214], K(s * 54, 194), K(s * 138, 194), [s * 176, 214], [s * 194, 240], K(s * 190, 262)])); r('O', RR(s > 0 ? 46 : -146, 188, 100, 28, 9)) }
r('B', B('-86,-120! -108,-70 -74,-22 -24,2 0,10! 24,2 74,-22 108,-70 86,-120! 50,-120 0,-110 -50,-120')); strands(['-66,-66 -56,-36 -34,-18', '66,-66 56,-36 34,-18']); at('visage', 0, -138, .92, 0, () => visage(-4)); r('B', B('0,-112! -28,-120 -70,-102 -94,-116! -72,-76 -28,-72 0,-80! 28,-72 72,-76 94,-116! 70,-102 28,-120'))
    r('G', B('-114,-158! -112,-260 -140,-350 -210,-390! -120,-430 0,-390 70,-290 114,-158! 0,-196')); r('O', B('-118,-154! 0,-196 118,-154! 112,-194! 0,-236 -110,-194!')); strands(['-60,-370 -20,-320 0,-270'])
    // both hands round the warm mug, below his beard
    r('R', B('-78,46! -70,156! 0,172 70,156! 78,46! 0,66')); r('B', E(0, 46, 78, 21)); at('mugheart', 0, 0, 1, 0, () => r('Y', B('0,150! -32,116 -20,92 0,108! 20,92 32,116')))
    for (const s of [-1, 1]) at('arm', 0, 0, [s, 1], 0, () => { r('Y', B('76,-66! 136,-44 172,24 168,100 124,140! 100,80! 108,52 92,-4')); ink(O('152,56 140,62 132,74'), 4); r('S', B('106,70! 74,62 42,72 34,94 36,122 52,142 78,146 110,136!')); ink(L('38,96 60,97'), 4); ink(L('42,120 62,120'), 4); r('O', B('134,58! 98,64! 102,146! 138,140!')) }) }), 5)
  bold(() => { at('m', 92, 1490, .86, 0, () => { r('S', B('-26,10! -18,-60 -24,-110! 24,-110! 18,-60 30,10!')); r('O', B('-90,-100! -70,-160 -20,-194 30,-190 74,-156 92,-100! 0,-84')) }) }, 3)
  sward([[250, 1480, 100, 110, 6], [1400, 1400, 110, 140, 6], [1250, 1460, 80, 90, 5]]); grassTicks([[960, 1470, 1.2], [1130, 1450, 1.1]])
}),
scene('windowbox', 'Window Box Geraniums', () => {
  r('O', Q(-10, -10, 1520, 1520)); for (let j = 0; j < 12; j++) { const y = j * 132 - 42; ink(L([[-10, y], [1510, y]]), 4); for (let i = 0; i < 6; i++) { const x = i * 270 + (j % 2 ? 135 : 0) + 100; ink(L([[x, y], [x, y + 132]]), 4) } }
  bold(() => {
    // the window: stone lintel, frame, panes with a curtain and a cat behind the glass
    r('S', P('300,60 1200,60 1170,150 330,150')); r('S', P('700,40 800,40 780,150 720,150')); r('S', Q(330, 150, 840, 960)); r('U', Q(366, 186, 768, 900)); const glass = [[400, 220], [760, 220], [400, 600], [760, 600]]; glass.forEach(([x, y]) => { const sh = Q(x, y, 340, 350); r('K', sh); within(sh, () => { for (const s of [-1, 1]) { r('Y', B([K(750 + s * 400, 190), K(750 + s * 20, 190), [750 + s * 110, 420], [750 + s * 250, 640], K(750 + s * 290, 760), K(750 + s * 262, 1100), K(750 + s * 400, 1100)])); for (const u of [.3, .62]) ink(O([[750 + s * mix(30, 390, u), 190], [750 + s * mix(150, 390, u), 440], [750 + s * mix(290, 390, u), 760], [750 + s * mix(268, 390, u), 1100]]), 4) } }) })
    // shutters with their slats
    for (const s of [-1, 1]) { const X = x => 750 + s * x; const q = (a, b, c, d) => P([[X(a), b], [X(c), b], [X(c), d], [X(a), d]]); r('U', q(420, 150, 700, 1110)); for (const [y0, y1] of [[196, 590], [650, 1064]]) { r('M', q(464, y0, 656, y1)); const n = 7; for (let i = 1; i < n; i++) { const y = mix(y0, y1, i / n); ink(L([[X(464), y], [X(656), y]]), 5) } } }
  }, 4)
  // geraniums: leaves, stems, round heads; box and brackets in front
  bold(() => {
    const leafG = (x, y, q, a, c) => at('gleaf', x, y, q / 100, a, () => { r(c, B([K(0, 40), ...Array.from({ length: 7 }, (_, i) => { const e = 128 + i * 47.3; return [at2(98, e), ...(i < 6 ? [K(...at2(80, e + 23.6))] : [])] }).flat()])); for (let i = 1; i < 6; i++) { const e = 128 + i * 47.3; ink(L([[0, 30], [58 * cos(e), 58 * sin(e)]]), 4) } })
    const green = t => r('G', T(t, [17, 16.5, 16.5], 0, 1, false)), leaves = list => { for (const [x, y, q, a, c] of list) leafG(x, y, q, a, c) }
    // the heads: a slim stem parts into short stalks, and each stalk ends in a floret, a side view or a bud
    const umbel = (x0, y0, x, y, q, c, s, up, side, buds) => {
      // One green stem carries the head; under the florets two buds nod on short bent stalks of their own.
      const at1 = (a, d) => [x + q * d * cos(a), y + q * d * .86 * sin(a)], low = Math.max(...up.filter(Boolean).map(p => at1(...p)[1])) + s * .9, seen = new Set()
      for (const [a] of buds) { const f = a < 90 && a > -90 ? 1 : -1; if (seen.has(f)) { skip('G'); continue } seen.add(f); const w = f * s * (f > 0 ? 1.12 : 1.26), v = low + s * (f > 0 ? .5 : .74); ink(O([[x, low + s * .5], [x + w * .62, low + s * .16], [x + w, v]]), 9); r('G', PET(x + w, v - 6, 90 - f * 8, 0, 62, 44, .6)) }
      { const w = (x0 < 750 ? 1 : -1) * 34; green([[x0, y0], [mix(x0, x, .3) + w * .8, mix(y0, y, .3)], [mix(x0, x, .66) + w, mix(y0, y, .66)], [x, y + 10]]) }
      for (const [a, d] of side) { const [u, v] = at1(a, d + .3); at('side', u, v, s / 54, a < 90 && a > -90 ? 58 : -58, () => { r(c, B('0,-72! 32,-40 30,6 0,22 -30,6 -32,-40')); ink(O('0,-72 10,-40 -2,-12'), 4); r('G', B('0,52! -26,42 -38,-14! -12,10 0,-8! 12,10 38,-14! 26,42')) }) }
      for (const [i, p] of up.entries()) { if (!p) { burn('bloom'); continue } const [u, v] = at1(...p); bloom(u, v, s * [1.12, 1.04, 1.18][i % 3], c, 'Y', { n: 5, v: .6, lines: 0, t: p[0], heart: .34, tilt: .94, seeds: false, ring: true }) } }
    green([[640, 1100], [636, 1040], [640, 990]]); green([[920, 1100], [924, 1040], [920, 980]]); leaves([[640, 960, 96, -34, 'M'], [930, 930, 110, 24, 'G']])
    umbel(600, 1080, 574, 590, 138, 'R', 60, [[-168, .84], [-118, .95], [-62, .95], [-12, .84], [-90, .2], 0, 0, 0], [[165, .9], [18, .9]], [[140, 1.12], [30, 1.12]])
    umbel(960, 1080, 976, 474, 112, 'P', 62, [[-150, .8], [-90, .9], [-30, .8], [-90, .1]], [[172, .84]], [[150, 1.2], [30, 1.16]])
    umbel(1246, 1080, 1296, 700, 122, 'R', 58, [[-168, .84], [-118, .95], [-62, .95], [-12, .84], [-90, .2], 0, 0], [[17, .76]], [[36, 1.2], [36, 1.2]])
    umbel(262, 1080, 208, 760, 114, 'P', 58, [[-168, .86], [-118, .94], [-62, .94], [-12, .86], [-90, .14]], [[176, .72]], [[145, 1.18], [145, 1.18]])
    umbel(800, 1080, 772, 830, 80, 'P', 56, [[-130, .7], [-50, .7]], [], []); skip('G', 4)
    // the leaves stand before the feet of the stems
    at('fill', 0, 0, 1, 0, () => leaves([[770, 1000, 84, 16, 'G'], [540, 1010, 92, -30, 'M'], [1036, 1010, 84, 38, 'M']]))
    green([[424, 1100], [416, 1030], [420, 970]]); green([[1100, 1100], [1108, 1030], [1110, 960]])
    leaves([[400, 930, 104, -28, 'G'], [1130, 950, 92, 40, 'M'], [236, 1060, 118, -52, 'G'], [430, 1064, 88, -14, 'M'], [600, 1070, 116, 12, 'G'], [764, 1090, 92, -20, 'M'], [900, 1050, 104, 22, 'M'], [1076, 1080, 122, -10, 'G'], [1262, 1050, 112, 48, 'G'], [318, 1140, 84, 20, 'M'], [1190, 1150, 86, -26, 'M'], [690, 1150, 80, 24, 'M'], [856, 1150, 100, 6, 'G'], [510, 1150, 90, -18, 'G'], [990, 1160, 84, -30, 'M']])
  }, 4)
  bold(() => {
    r('S', P('190,1130 1310,1130 1310,1176 190,1176')); r('Y', P('220,1176 1280,1176 1250,1390 250,1390')); r('S', P('236,1390 1264,1390 1264,1424 236,1424')); for (const x of [330, 1130]) { const c = x + 20; r('U', B([K(c - 58, 1424), K(c + 58, 1424), [c + 50, 1448], [c + 24, 1458], K(c + 18, 1480), K(c - 18, 1480), [c - 24, 1458], [c - 50, 1448]])); dot(c, 1448, 6) }
    // a carved panel: a sunk field with scooped corners, a fluted oval in the middle
    const field = (x0, y0, x1, y1, q) => [['M', x0 + q, y0], ['L', x1 - q, y0], ['C', x1 - q, y0 + q * .55, x1 - q * .55, y0 + q, x1, y0 + q], ['L', x1, y1 - q], ['C', x1 - q * .55, y1 - q, x1 - q, y1 - q * .55, x1 - q, y1], ['L', x0 + q, y1], ['C', x0 + q, y1 - q * .55, x0 + q * .55, y1 - q, x0, y1 - q], ['L', x0, y0 + q], ['C', x0 + q * .55, y0 + q, x0 + q, y0 + q * .55, x0 + q, y0], ['Z']]
    r('S', field(300, 1202, 1200, 1366, 34))
    r('Y', E(750, 1284, 122, 66)); r('R', E(750, 1284, 44, 25)); each(14, i => ink(L([[750 + 56 * cos(i * 360 / 14 + 13), 1284 + 32 * sin(i * 360 / 14 + 13)], [750 + 104 * cos(i * 360 / 14 + 13), 1284 + 55 * sin(i * 360 / 14 + 13)]]), 4))
    for (const s of [-1, 1]) for (const u of [180, 250, 320]) { r('R', P([[750 + s * u, 1254], [750 + s * (u + 26), 1284], [750 + s * u, 1314], [750 + s * (u - 26), 1284]])) }
  }, 5)
  bold(() => { const leafH = (x, y, q, a, c) => at('gleaf', x, y, q / 100, a, () => { r(c, B([K(0, 40), ...Array.from({ length: 7 }, (_, i) => { const e = 128 + i * 47.3; return [at2(98, e), ...(i < 6 ? [K(...at2(80, e + 23.6))] : [])] }).flat()])); for (let i = 1; i < 6; i++) { const e = 128 + i * 47.3; ink(L([[0, 30], [58 * cos(e), 58 * sin(e)]]), 4) } }); leafH(414, 1150, 94, 150, 'G'); leafH(1066, 1132, 76, 208, 'G') }, 4)
  bold(() => { trail('166,1100 150,1220 164,1310 140,1400', 5, 88); burn('ivy'); trail('1328,1110 1340,1230 1318,1340 1348,1470', 6, 86, 'M', 'G') }, 3)
}),
scene('terracesteps', 'Terrace Steps', () => {
  bg('K'); pen(4, () => { cloud(230, 110, .72, 'S', 0); cloud(1290, 90, .62, 'S', 2); for (const [x, y, k] of [[1060, 150, 1], [1130, 200, .8], [440, 200, .8]]) ink(O([[x - 34 * k, y - 8 * k], [x - 16 * k, y - 20 * k], [x, y], [x + 16 * k, y - 20 * k], [x + 34 * k, y - 8 * k]]), 5); r('Y', E(750, 540, 84)); land('P', '-10,600 300,480 620,560 900,500 1200,560 1510,470') })
  pen(4, () => { for (const [x, h] of [[110, 560], [1390, 590]]) { r('G', LOBES([K(x, 780 - h), [x + h * .1, 780 - h * .7], [x + h * .15, 780 - h * .3], K(x + h * .08, 780), K(x - h * .08, 780), [x - h * .15, 780 - h * .3], [x - h * .1, 780 - h * .7]], 70, 10)); bows(x, 780 - h * .7, 24, 2) } })
  // on the terrace: a hedge with an arch cut in it, a path that runs through it to a round bush far off
  pen(4, () => { land('M', '-10,640 500,650 1000,650 1510,640'); r('S', B('700,650! 716,690 660,760 610,850! 890,850! 840,760 790,690 800,650!')); crown('G', '604,656 590,616 624,584 668,596 700,650', 50, 12, 0); crown('G', '800,656 812,606 850,574 900,590 910,656', 50, 12, 0) })
  pen(5, () => { for (const s of [-1, 1]) { const X = x => 750 + s * x; r('M', LOBES([K(X(306), 840), K(X(306), 620), [X(480), 600], [X(640), 616], K(X(810), 600), K(X(810), 840)], 78, 15)) } })
  bold(() => r('G', [...LOBES([[492, 844], [490, 640], [500, 420], [572, 232], [750, 140], [928, 232], [1000, 420], [1010, 640], [1008, 844]], 84, 20, false), ...LOBES([[884, 844], [886, 640], [874, 480], [828, 380], [750, 340], [672, 380], [626, 480], [614, 640], [616, 844]], 66, 12, false).map(([o, ...v]) => [o === 'M' ? 'L' : o, ...v]), ['Z']]), 3)
  // roses crowd over the arch and lie on one another, large ones between small ones
  bold(() => { for (const [x, y, a, l, w] of [[568, 306, 196, 138, 76], [590, 286, 236, 124, 68], [630, 350, 45, 104, 62], [510, 420, 165, 110, 58], [-900, 0, 0, 90, 50], [762, 200, 295, 116, 60], [910, 286, -56, 124, 68], [932, 306, -16, 138, 76], [866, 350, 130, 100, 62]]) lf('M', x, y, a, l, w)
    for (const [x, y, q, c, n, a, tilt] of [[524, 404, 58, 'P', 5, -30, 1], [603, 328, 78, 'R', 9, 0, 1], [980, 404, 58, 'P', 5, 24, 1], [738, 226, 64, 'P', 6, 10, 1], [822, 262, 54, 'R', 5, 50, 1], [897, 328, 78, 'R', 9, 0, 1]]) bloom(x, y, q, c, 'Y', { n, v: n > 6 ? .74 : .6, kind: n > 6 ? 'point' : 'round', ring: true, lines: 0, heart: .34, a, tilt, t: x, seeds: false }); burn('bloom') }, 2)
  r('S', Q(-10, 843, 1520, 107)); r('G', Q(-10, 1225, 1520, 185))
  const hw = 340, n = 4, RIS = [86, 76, 67, 59], TRD = [62, 55, 49, 43], step = []; { let y = 1340; for (let i = 0; i < n; i++) { step.push([hw, y, RIS[i], TRD[i]]); y -= RIS[i] + TRD[i] } step.push([hw, y]) } const yt = step[n][1], wt = 232, run = y => mix(hw, wt, (1340 - y) / (1340 - yt))
  bold(() => {
    for (const s of [-1, 1]) { const X = x => 750 + s * x, rect = (c, a, y, b, y2) => r(c, Q(Math.min(X(a), X(b)), y, Math.abs(a - b), y2 - y))
      // the wall that holds the terrace, balusters and rail above it
      rect('O', wt, yt, 780, 1230); for (const [j, xs] of [[500], [330, 640], []].entries()) { const y = yt + j * 129; ink(L([[X(wt), y], [X(780), y]]), 5); for (const x of xs) ink(L([[X(x), y], [X(x), y + 129]]), 5) }
      for (const x of [390, 492, 594, 696]) turned('S', X(x), yt - 30, [[34, 132, true], [20, 118], [18, 100], [38, 50], [32, 24], [20, 12], [34, 0, true]], .1)
      rect('E', wt + 60, yt - 200, 780, yt - 160); rect('E', wt + 60, yt - 34, 780, yt)
      // inner side of the stair wall
      r('E', P([[X(hw), 1340], [X(hw), 1100], [X(wt), yt - 120], [X(wt), yt]])) }
    // each step: the riser of cut blocks stands back in shadow, the tread lies on it as a pale slab with a thick front edge
    skip('S', 2); for (let i = n - 1; i >= 0; i--) { const [, y, h, d] = step[i], a = run(y), b = run(y - h), c = run(y - h - d), e = h * .27, f = run(y - h + e); r(i % 2 ? 'O' : 'Y', P([[750 - b, y - h], [750 + b, y - h], [750 + a, y], [750 - a, y]]))
      { const m = i % 2 ? 3 : 4; for (let k = 1; k < m; k++) { const q = k / m * 2 - 1; ink(L([[750 + f * q, y - h + e], [750 + a * q, y]]), 5) } }
      r('S', P([[750 - f, y - h + e], [750 - b, y - h], [750 - c, y - h - d], [750 + c, y - h - d], [750 + b, y - h], [750 + f, y - h + e]])); ink(L([[750 - b, y - h], [750 + b, y - h]]), 5) }
    for (const s of [-1, 1]) { const X = x => 750 + s * x, rect = (c, a, y, b, y2) => r(c, Q(Math.min(X(a), X(b)), y, Math.abs(a - b), y2 - y))
      r('S', P([[X(hw), 1100], [X(hw + 76), 1100], [X(wt + 60), yt - 120], [X(wt), yt - 120]]))
      // the upper post: cap, and a ball that sits in its collar
      rect('S', wt - 14, yt - 224, wt + 76, yt - 60); rect('E', wt - 28, yt - 256, wt + 90, yt - 220); r('E', P([[X(wt + 5), yt - 254], [X(wt + 57), yt - 254], [X(wt + 52), yt - 304], [X(wt + 10), yt - 304]])); r('Y', E(X(wt + 31), yt - 340, 50))
      // the lower pedestal
      rect('O', hw - 10, 1130, hw + 230, 1360); ink(L([[X(hw - 10), 1246], [X(hw + 230), 1246]]), 4); ink(L([[X(hw + 110), 1130], [X(hw + 110), 1246]]), 4); ink(L([[X(hw + 50), 1246], [X(hw + 50), 1360]]), 4); ink(L([[X(hw + 170), 1246], [X(hw + 170), 1360]]), 4)
      rect('E', hw - 30, 1084, hw + 250, 1132); rect('E', hw - 26, 1352, hw + 246, 1396) }
  }, 5)
  land('G', '-10,1396 1510,1396', 1510, 5); r('S', P('410,1340 1090,1340 1240,1510 260,1510')); for (const t of ['355,1400 1145,1400', '600,1340 560,1400', '900,1340 940,1400', '750,1400 750,1510']) ink(L(t), 4)
  // two great urns on the pedestals: roses on the left, daisies and lavender on the right
  const urn = (x, c, c2) => { turned(c, x, 1096, [[116, 170, true], [112, 120], [84, 66], [40, 40], [34, 26], [66, 0, true]], .16); turned(c2, x, 1096, [[128, 196, true], [122, 164, true]], .16); r(c2, E(x, 900, 128, 21)); each(5, i => ink(O([[x + (i - 2) * 44, 966], [x + (i - 2) * 38, 1000], [x + (i - 2) * 22, 1040]]), 4)); return 902 }
  bold(() => {
    // a mound of small mixed flowers in each, which spills over the rim and keeps clear of the posts
    const y = urn(276, 'Y', 'R'); at('mound', 0, 0, 1, 0, () => r('G', E(276, 862, 112, 62)))
    for (const [x, v, a, l, w, c] of [[210, 790, 204, 96, 54, 'G'], [340, 790, -24, 84, 50, 'G'], [196, 890, 150, 100, 56, 'M'], [226, 894, 112, 126, 60, 'G'], [356, 890, 34, 92, 54, 'M'], [330, 894, 72, 120, 60, 'G']]) lf(c, x, v, a, l, w, { veins: 0 })
    fullrose(276, 724, 106, 'R', 'P', 6); for (const [u, a] of [[204, -10], [348, 12]]) bloom(u + (u > 276 ? 8 : -8), 852, 68, 'S', 'Y', { n: 5, v: .62, kind: 'notch', ring: true, lines: 0, heart: .34, a, tilt: .94, seeds: false }); lf('G', 276, 826, 90, 144, 92, { veins: 0 })
    urn(1214, 'Y', 'R'); for (const [a, l, w] of [[-150, 190, 78], [-30, 190, 78], [-120, 200, 78], [-60, 200, 78]]) lf(a % 4 ? 'M' : 'G', 1214, y + 6, a, l, w, { veins: 0 })
    for (const [d, h, t] of [[-50, 260, -26], [44, 330, 14]]) spike(1214 + d * .6, y, h, 'P', 'S', t, 4, .9)
    leafy('M', [[1150, 900], [1096, 940], [1100, 1026]], 3, 84, 58, { from: .4, to: .84, less: .2, turn: 56 }); at('urnleaf', 0, 0, 1, 0, () => { for (const [x, a, l, w] of [[1166, 158, 106, 58], [1262, 22, 106, 58], [1176, 108, 116, 60], [1252, 72, 116, 60]]) lf('G', x, 886, a, l, w) }); 
    for (const [u, v, q, c] of [[-74, 810, 72, 'S'], [74, 806, 72, 'S'], [0, 862, 78, 'R']]) bloom(1214 + u, v, q, c, 'Y', { n: c === 'S' ? 10 : 6, v: c === 'S' ? .76 : .62, heart: .34, ring: true, lines: 0, tilt: .94, seeds: false }); burn('bloom', 2)
  }, 5)
  // and low plants at their feet
  bold(() => { for (const [a, l, w] of [[-104, 210, 84], [-66, 200, 84], [-140, 200, 88], [-34, 190, 88], [-168, 170, 80], [-86, 150, 84]]) lf(a % 4 ? 'G' : 'M', 1400, 1526, a, l, w, { veins: 0 }); for (const [x, y, q] of [[1450, 1300, 44]]) { stem([[1400, 1500], [mix(1400, x, .7), mix(1500, y, .4)], [x, y]], 8); bloom(x, y, q + 12, 'S', 'Y', { n: 6, v: .62, heart: .34, ring: true, lines: 0 }) }
    for (const [x, y, q, c] of [[70, 1370, 72, 'Y'], [190, 1440, 80, 'P']]) { stem([[x, 1530], [x, y]], 9); lf('G', x, 1500, -150, 120, 60); lf('G', x, 1500, -30, 120, 60); bloom(x, y, q, c, 'O', { n: c === 'Y' ? 10 : 6, v: c === 'Y' ? .76 : .62, heart: .34, ring: true, lines: 0 }) } }, 4)
}),
scene('herbspiral', 'Herb Spiral', () => {
  bg('K'); pen(4, () => { r('Y', E(990, 116, 74)); crown('G', '-60,460 -60,190 80,110 240,130 360,210 400,330 390,460', 92, 24, 0); crown('G', '1100,460 1090,320 1140,210 1250,130 1400,110 1570,190 1570,460', 92, 24, 0) })
  pen(5, () => { skip('S', 2); each(19, i => { const x = -30 + i * 120; if (x > 1500) skip('S'); else r(i % 2 ? 'S' : 'Y', P([[x, 470], [x, 284], [x + 60, 250], [x + 120, 284], [x + 120, 470]])) }); at('fencerail', 0, 0, 1, 0, () => { for (const [y, h] of [[306, 34], [402, 44]]) r('B', Q(-10, y, 1520, h)) }) }); land('M', '-10,450 400,436 1000,436 1510,450', 1510, 5)
  // One wall, reckoned as one ribbon: a is the way it has gone in degrees (90 is the front, 180 the left, 270 the back).
  // It rises out of the lawn at the back on the right, comes round the front and winds up to the middle, where it rolls in;
  // the bed is a ramp of earth beside it, closed at its low end by a row of stones.
  const A = -30, Z = 900, cx = 750, cy = 985, k = .52, W = 64, rad = a => 735 - 240 * (a - A) / 360 - (a > 740 ? 45 * ((a - 740) / 160) ** 1.5 : 0), up = a => { const t = Math.max(0, Math.min(1, (a - A) / 210)); return 42 * t * t * (3 - 2 * t) + 155 * Math.max(0, a - A) / 360 }, low = a => a < A + 360 ? 0 : up(a - 360)
  const on = (a, h, d = 0) => [cx + (rad(a) + d) * cos(a), cy + (rad(a) + d) * k * sin(a) - h], edge = (a, b, h, d = 0) => { const n = Math.max(4, Math.round(Math.abs(b - a) / 9)); return Array.from({ length: n + 1 }, (_, i) => { const u = mix(a, b, i / n); return on(u, h(u), d) }) }
  const ring = (c, ...ways) => r(c, [...O(ways[0]), ...ways.slice(1).flatMap(w => O(w).map(([o, ...v]) => [o === 'M' ? 'L' : o, ...v])), ['Z']])
  const earth = (a, b) => { const e = Math.min(b, Z - 360); ring('B', edge(a, b, up, -W / 2), ...b > Z - 360 ? [[[cx, cy - up(b)], [cx, cy - up(b) + 1]]] : [], ...a < e ? [edge(e, a, up, 0).map((p, i, l) => { const u = mix(e, a, i / (l.length - 1)); return on(u + 360, up(u)) })] : []) }
  // the wall is laid of cut stones: courses that climb with it, joints in turn
  const front = (a, b, n, rows) => { bold(() => ring('E', edge(a, b, up), edge(b, a, low)), 4); const at1 = (u, v) => on(u, mix(low(u), up(u), v)); for (let j = 1; j < rows; j++) ink(O(edge(a, b, u => mix(low(u), up(u), j / rows))), 5)
    for (let j = 0; j < rows; j++) { let last = at1(a, 0)[0]; for (let i = 0; i < n; i++) { const u = mix(a, b, (i + (j % 2 ? .35 : .85)) / n), x = at1(u, 0)[0]; if (Math.abs(x - last) < 62 || Math.abs(x - at1(b, 0)[0]) < 76 || Math.abs(x - at1(a, 0)[0]) < 76 || (up(u) - low(u)) / rows < 24) continue; last = x; ink(L([at1(u, j / rows), at1(u, (j + 1) / rows)]), 5) } } }
  const top = (a, b, n) => { bold(() => ring('S', edge(a, b, up), edge(b, a, up, -W)), 3); for (let i = 1; i < n; i++) { const u = mix(a, b, (i + rnd(-.12, .12)) / n); ink(L([on(u, up(u)), on(u, up(u), -W)]), 5) } }
  // boulders close the low end of the bed: the wall comes out of the ground behind them
  const rocks = () => bold(() => at('endrock', 0, 0, 1, 0, () => { for (const [d, w, h] of [[-176, 58, 66], [-94, 64, 84], [-6, 74, 78]]) { const [x, y] = on(A, 0, d); r('E', B([K(x - w, y + 14), [x - w * .86, y - h * .5], [x - w * .3, y - h], [x + w * .4, y - h * .9], [x + w * .94, y - h * .4], K(x + w, y + 14), [x, y + 26]])); ink(O([[x - w * .3, y - h * .62], [x + w * .1, y - h * .5], [x + w * .2, y - h * .3]]), 4) } }), 4)
  earth(A, 272)
  // the lowest wall: one course of long stones where it rises out of the ground, two from there on
  bold(() => ring('E', edge(-24, 180, up), edge(180, -24, low)), 4); { const at1 = (u, v) => on(u, mix(low(u), up(u), v)), joint = (u, v, w) => ink(L([at1(u, v), at1(u, w)]), 5); ink(O(edge(88, 180, u => mix(low(u), up(u), .5))), 5); for (const u of [33, 50, 69, 88]) joint(u, 0, 1); for (const u of [106, 124, 146]) joint(u, 0, .5); for (const u of [98, 115, 135]) joint(u, .5, 1) }
  top(A, 180, 9); skip('S'); at('backcoping', 0, 0, 1, 0, () => top(180, 272, 4)); rocks()

  earth(272, 632); front(360, 540, 10, 3); skip('S'); top(272, 360, 3); top(360, 540, 8); top(540, 632, 3)
  earth(632, Z); skip('E'); top(632, 720, 2); skip('S')
  // the last turn closes to a round bed on top, its coping one ring
  at('tower', 0, 0, 1, 0, () => { const rim = (t, q = 1) => { const x = (q < 1 ? 114 : 164) * cos(t), y = (q < 1 ? 41 : 78) * sin(t); return [822 + x * cos(6) - y * sin(6), 600 + x * sin(6) + y * cos(6)] }, foot = t => { const u = 720 + t * 148 / 180; return on(u, low(u)) }, n = 16, way = (a, b, f) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n))), at1 = (t, v) => { const [x, y] = rim(t), [u, w] = foot(t); return [mix(x, u, v), mix(y, w, v)] }
    bold(() => ring('E', way(0, 180, t => rim(t)), way(180, 0, foot)), 4); for (const v of [1 / 3, 2 / 3]) ink(O(way(0, 180, t => at1(t, v))), 5); for (const [i, l] of [[46, 82, 120], [64, 102, 138], [46, 82, 120]].entries()) for (const t of l) ink(L([at1(t, i / 3), at1(t, (i + 1) / 3)]), 5)
    bold(() => r('S', B(way(0, 337.5, t => rim(t)))), 3); r('B', B(way(0, 337.5, t => rim(t, .7)))); for (const t of [8, 64, 116, 172, 236, 304]) ink(L([rim(t), rim(t, .7)]), 5) })
  // the herbs, each kind with its own leaf and its own way to grow
  const fan = (list, f) => list.forEach(f)
  const sage = (x, y, q, t = 0) => fan([[-170, 1.1], [-10, 1.1], [-130, 1.4], [-50, 1.4], [-90, 1.5]], ([a, l], i) => { const e = a + t, at1 = (u, v = 0) => rib(x, y, e, q * l, 0, u, v * q); lf(i % 2 ? 'M' : 'G', x, y, e, q * l, q * .56, { plain: true }); ink(L([at1(.1), at1(.84)]), 5); if (q > 126) for (const u of [.36, .56, .74]) for (const s of [-1, 1]) ink(L([at1(u, s * .07), at1(u + .07, s * .15)]), 4) })
  const basil = (x, y, q, t = 0) => fan([[-.06, -.3, -134, 1.35], [.06, -.3, -46, 1.35], [-.08, -.1, -172, 1.25], [.08, -.1, -8, 1.25], [0, -.1, -90, 1.35]], ([u, v, a, l], i) => { const X = x + u * q, Y = y + v * q, e = a + t, b = a < -90 ? -.14 : a > -90 && a < 0 ? .14 : 0, at1 = (u, v = 0) => rib(X, Y, e, q * l, b, u, v * q); lf(i % 3 ? 'G' : 'M', X, Y, e, q * l, q * .74, { b, plain: true }); ink(soft(at1(.06), at1(.45), at1(.84)), 5); if (q > 126) for (const u of [.34, .56]) for (const s of [-1, 1]) ink(L([at1(u), at1(u + .16, s * .2)]), 4) })
  const parsley = (x, y, q, t = 0) => fan([[-150, 1.25], [-30, 1.25], [-90, 1.4]], ([a, l], i) => tomleafA(i % 2 ? 'G' : 'M', x + .08 * q * cos(a), y + .08 * q * sin(a), a + t, q * l))
  const chives = (x, y, q) => { skip('M', 2); fan([[-154, 1.3, -.14], [-26, 1.3, .14]], ([a, l, b], i) => { if (!i) at('chivestalk', 0, 0, 1, 0, () => { for (const [u, v] of [[-.62, 1.5], [.62, 1.6], [-.02, 2.2]]) r('G', T([[x + u * 54, y + 2], [x + u * 56, y - v * q * .5], [x + u * 66, y - v * q]], [18, 18, 17], 0, 1, false)) }); lf('M', x + (a + 90) * .4, y, a, l * q, q * .5, { plain: true, b }) }); for (const [u, v, s] of [[-.62, 1.5, .5], [.62, 1.6, .52], [-.02, 2.2, .54]]) puff(x + u * q, y - v * q, Math.min(60, q * s), 'P') }
  const thyme = (x, y, w, h, list) => { r('M', LOBES([[x - w / 2, y], [x - w * .36, y - h * .7], [x, y - h], [x + w * .36, y - h * .74], [x + w / 2, y], [x + w * .34, y + h * .5], [x, y + h * .34], [x - w * .3, y + h * .6]], 40, 11)); for (const [u, v] of list) at('t', x + u * w, y + v * h, 1, u * 200, () => { r('P', PETALS(5, 24, 37)) }) }
  // nasturtium: round leaves on their stalks, the rays drawn from the middle, and one open flower
  const cress = (x, y, q) => { const round = (c, u, v, s, t) => { const o = [x + u * q, y + v * q]; r(c, LOBES(Array.from({ length: 10 }, (_, i) => [o[0] + s * q * cos(i * 36), o[1] + s * q * .8 * sin(i * 36)]), 34, 5)); for (let i = 0; i < 6; i++) ink(L([[o[0] + s * q * .48 * cos(t + i * 60), o[1] + s * q * .38 * sin(t + i * 60)], [o[0] + s * q * .74 * cos(t + i * 60), o[1] + s * q * .6 * sin(t + i * 60)]]), 4) }
    round('M', -1.5, -.1, .72, 10); at('t', 0, 0, 1, 0, () => round('G', 1.5, -.2, .76, 0)); at('t', 0, 0, 1, 0, () => round('M', .62, .32, .74, 40)); at('t', 0, 0, 1, 0, () => round('G', -.6, .26, .78, 20)); at('cressflower', x + q * .04, y - q * .74, q * .0095, 0, () => { r('Y', PETALS(5, 56, 100, 'round', -90)); each(5, i => ink(L([at2(36, i * 72 - 54), at2(56, i * 72 - 54)]), 5)); r('P', E(0, 0, 34)) }) }
  const lavend = (x, y, q) => { skip('G', 4); // each spike has its whorls across its own stem
    for (const [u, h, l, rows] of [[-.84, 2.3, -104, [2, 2]], [.84, 2.15, 104, [2, 1]], [0, 3.5, 0, [2, 2, 2]]]) lupin(x + u * q * .5, y, h * q, { lean: l, rows, s: 28, from: rows.length > 3 ? .47 : .5 }); at('potleaf', 0, 0, 1, 0, () => { for (const a of [-166, -14]) lf('M', x, y + 8, a, q * 1.02, q * .46, { b: a < -90 ? -.1 : .1, plain: true }) }) }
  // three spires of flowers in whorls that hide the stalk, clear of one another
  const spires = (x, y) => { at('spirestalk', 0, 0, 1, 0, () => { for (const a of [-36, 36, 0]) at('s', x, y, 1, a, () => r('G', P([[-17, 0], [17, 0], [16, a ? -190 : -170], [-16, a ? -190 : -170]]))) })
    for (const [a, r0, n, q] of [[-36, 176, 2, 1.06], [36, 176, 2, 1.06], [0, 164, 4, 1.2]]) at('spire', x, y, 1, a, () => { for (let i = 0; i < n; i++) { const k = q * (1 - .24 * i / 3); at('w', 0, -r0 - i * 44 * q, k, 0, () => r(i % 2 ? 'P' : 'L', B('0,18! -30,18 -52,-6 -38,-36! -22,-30 -12,-46 0,-60! 12,-46 22,-30 38,-36! 52,-6 30,18'))) } at('w', 0, -r0 - n * 44 * q - 4, q * .86, 0, () => r(n % 2 ? 'P' : 'L', B('0,22! -28,10 -24,-28 0,-62! 24,-28 28,10'))) })
    at('spireleaf', 0, 0, 1, 0, () => { for (const [a, l] of [[-168, 124], [-12, 124]]) lf('M', x, y + 6, a, l, 62, { plain: true, b: a < -90 ? .12 : -.12 }) }) }
  // curled parsley: a mound of frills; mint: leaves in pairs up a stalk
  const curly = (x, y, w, h) => at('curly', 0, 0, 1, 0, () => { const m = (c, x, y, w, h) => { r(c, LOBES([[x - w / 2, y - h * .3], [x - w * .36, y - h * .84], [x, y - h], [x + w * .36, y - h * .84], [x + w / 2, y - h * .3], [x + w * .2, y], [x - w * .2, y]], 34, 13)) }; m('G', x - w * .24, y - h * .18, w * .6, h * .8); m('G', x + w * .24, y - h * .22, w * .6, h * .84); m('M', x, y, w * .62, h * .78); for (const [u, v] of [[-.34, .62], [.34, .68], [-.1, .44], [.12, .3]]) bows(x + u * w, y - v * h, 20, 3) })
  const mint = (x, y, q) => at('mint', 0, 0, 1, 0, () => { ink(L([[x, y], [x, y - q * 1.5]]), 9); for (const [v, l, w, a] of [[.12, 1.0, .7, 8], [.82, .82, .62, 26]]) for (const s of [-1, 1]) { const e = s > 0 ? -a : 180 + a; lf(s > 0 ? 'M' : 'G', x + s * 3, y - v * q, e, l * q, w * q, { teeth: 5, plain: true }); ink(L([rib(x + s * 3, y - v * q, e, l * q, 0, .14), rib(x + s * 3, y - v * q, e, l * q, 0, .76)]), 4) } lf('G', x, y - 1.2 * q, -90, q * .9, q * .64, { teeth: 5, plain: true }); ink(L([[x, y - 1.3 * q], [x, y - 1.84 * q]]), 4) })
  const rosemary = (x, y, q) => fan([[-134, 1.7, .08], [-46, 1.7, -.08], [-90, 2.1, 0]], ([a, l, b]) => { const n = l > 2 ? 8 : 5, one = s => Array.from({ length: n }, (_, i) => { const u = .04 + .88 * i / n, w = q * (l > 2 ? .46 * (1 - .7 * i / n) : .6 * (1 - .92 * i / n)); return [K(...rib(x, y, a, q * l, b, u, s * w * .4)), rib(x, y, a, q * l, b, u + .5 / n, s * w * .8), K(...rib(x, y, a, q * l, b, u + 1.25 / n, s * w * 1.1))] }).flat(); r(a === -90 ? 'G' : 'M', B([...one(1), K(...rib(x, y, a, q * l, b, l > 2 ? 1.14 : 1.24)), ...one(-1).reverse()])); ink(soft(rib(x, y, a, q * l, b, .05), rib(x, y, a, q * l, b, .5), rib(x, y, a, q * l, b, .92)), 5) })
  const cham = (x, y, q) => { for (const [a, l] of [[-168, 1.15], [-12, 1.15]]) lf('G', x, y - 12, a, q * l, q * .5, { b: a < -90 ? .16 : -.16 }); skip('G', 2); for (const [u, v, s] of [[-.82, 1.05, .5], [.8, 1.15, .52], [0, 1.6, .56], [.02, .72, .5]]) { ink(L([[x, y], [x + u * q, y - v * q]]), 8); bloom(x + u * q, y - v * q, q * s, 'Y', 'P', { n: 7, v: .64, heart: .36, lines: 0, tilt: .9, ring: true, seeds: false }) } }
  for (const [a, d] of [[106, -150], [66, -150], [26, -130], [134, -110], [418, -110], [474, -110], [494, -150]]) { const [x, y] = on(a, up(a), d); ink(O([[x - 24, y + 4], [x - 8, y - 8], [x + 10, y - 7], [x + 24, y + 4]]), 4) }
  // (in the order in which they were first drawn: the numbers of the areas follow it)
  const p = (a, d) => on(a, up(a), d), plants = [
    [spires, [824, 592]], [cham, p(350, -104), 112], [() => skip('G', 3), p(216, -110), 128], [curly, p(15, -128), 190, 130], [sage, p(392, -122), 116], [() => skip('G', 7), p(207, -148), 84],
    [chives, p(518, -116), 104], [thyme, p(452, -62), 190, 66, [[-.24, -.3], [.18, -.36]]], [basil, p(150, -118), 104], [thyme, p(116, -74), 210, 74, [[-.28, -.2], [.02, -.5], [.28, -.24]]], [mint, p(54, -106), 120], [cress, p(84, -86), 80]]
  // what grows behind is drawn lighter than what stands in front, and only low mats grow before the wall, which stays in sight all the way up
  for (const [g, [x, y], ...v] of plants) y > 860 ? bold(() => g(x, y, ...v), 2) : g(x, y, ...v)
  // the corners in front: marigolds on the left, the gardener's sign on the right
  bold(() => { for (const [x, u, v, q, c] of [[106, 104, 1300, 82, 'Y'], [314, 318, 1362, 88, 'L']]) { at('cornerstalk', 0, 0, 1, 0, () => r('G', T([[x, 1530], [mix(x, u, .4) + 5, 1440], [u, v]], [17, 15], 0, 1, false))); for (const a of [-146, -34]) lf('G', x, 1506, a, 100, 54, { plain: true }); bloom(u, v, q, c, c === 'Y' ? 'B' : 'Y', c === 'Y' ? { n: 9, v: .72, heart: .36, lines: 0 } : { n: 5, v: .4, kind: 'point', heart: .3, lines: 0, seeds: false }) } }, 4)
  bold(() => at('mark', 1334, 1504, 1.1, 4, () => { r('B', P('-15,-90 15,-90 15,30 0,48 -15,30')); r('S', RR(-110, -206, 220, 124, 18)); lf('G', 0, -112, -146, 88, 54, { plain: true }); lf('M', 0, -112, -34, 88, 54, { plain: true }); lf('G', 0, -106, -90, 86, 48, { plain: true }) }), 4)
  grassTicks([[486, 1440, 1.2], [720, 1460, 1.2], [1040, 1440, 1.2], [1200, 1470, 1.1], [60, 560], [1440, 580], [1440, 1160, 1.1], [40, 1160, 1]])
}),
scene('treeswing', 'Rope Swing', () => {
  bg('K'); pen(4, () => { r('Y', E(600, 590, 120)); cloud(190, 560, .6, 'S', 2); land('M', '-10,960 300,860 700,900 1100,840 1510,900') }); land('G', '-10,1120 500,1070 1000,1080 1510,1130', 1510, 5)
  pen(5, () => { at('rail', 0, 0, 1, 0, () => { for (const y of [958, 1044]) r('O', Q(-10, y, 750, 38)) }); each(8, i => { const x = 2 + i * 92; r(i % 2 ? 'S' : 'Y', P([[x, 1114], [x, 930], [x + 27, 900], [x + 54, 930], [x + 54, 1114]])) }) })
  bold(() => {
    // the tree: the bough grows out of the trunk
    crown('Y', '640,-40 700,120 900,220 1060,240 1130,120 1130,-60', 100, 28, 0)
    r('B', B('214,316! 480,264 760,258 930,268 1036,240 1078,160 1084,60 1070,-40! 1216,-40! 1232,80 1256,190 1296,250! 1350,186 1440,110 1560,20! 1560,226! 1450,318 1372,430 1338,580 1330,770 1344,950 1382,1080 1460,1176 1560,1216! 1560,1296! 1440,1276 1360,1228 1318,1172! 1306,1250 1318,1330 1296,1398 1266,1404 1246,1360 1240,1290 1212,1212! 1160,1290 1070,1346 984,1372 952,1350 1000,1312 1062,1262 1090,1180 1094,1080 1088,950 1082,780 1070,620 1030,500 960,420 870,368 760,346 480,334 226,344!'))
    for (const t of ['1086,1216 1122,1120 1138,960 1128,800 1114,680', '1130,1230 1176,1120 1182,990', '1254,1290 1240,1130 1232,980', '1400,1210 1316,1080 1292,940 1286,760 1300,600', '1150,640 1140,560 1086,440 980,350 860,316 740,308', '690,304 560,298 500,302', '1238,650 1246,540 1290,420 1360,320 1440,250', '1190,620 1190,460 1166,320 1160,180 1140,60', '1120,400 1100,330 1060,300', '1110,900 1112,860', '1270,900 1266,840', '1224,330 1206,220 1190,120']) ink(O(t), 4); ink(B('1200,700 1240,740 1240,820 1200,860 1162,820 1162,740'), 5); ink(B('1200,744 1216,780 1200,820 1186,780'), 4)
    crown('G', '-60,-60 -60,170 60,270 200,260 330,190 420,60 430,-60', 100, 28, 4, 40); crown('M', '330,-60 380,100 520,180 700,170 830,90 860,-60', 100, 28, 3, 40); crown('G', '1230,-60 1260,110 1380,200 1560,190 1560,-60', 100, 28, 2, 40); crown('G', '820,-60 850,60 950,120 1040,70 1060,-60', 90, 26, 1, 38)
    for (const [x, y, a] of [[230, 336, 100], [214, 330, 156]]) lf('G', x, y, a, 130, 72, { plain: true })
    for (const [x, y, a] of [[230, 336, 100], [214, 330, 156]]) ink(L([rib(x, y, a, 130, 0, .14), rib(x, y, a, 130, 0, .76)]), 4)
    // sprays of leaves hang out of the crown here and there
    for (const [x, y, a, l] of [[606, 176, 30, 112], [606, 176, 128, 112], [1446, 176, 118, 124], [1446, 176, 60, 104]]) lf(a > 100 ? 'M' : 'G', x, y, a, l, l * .56, { veins: 0 })
  }, 5)
  // two ropes, knotted round the bough, with ivy and a few flowers wound up them
  const RX = [[400, 296, 372], [836, 312, 868]], SY = 1110
  bold(() => { for (const [x, y, u] of RX) { const sh = P([[x - 21, y + 36], [x + 21, y + 36], [u + 21, SY + 20], [u - 21, SY + 20]]); r('S', sh); within(sh, () => { for (let v = y + 70; v < SY + 20; v += 44) { const X = mix(x, u, (v - y - 36) / (SY - y)); ink(O([[X - 24, v + 15], [X, v + 6], [X + 24, v - 15]]), 4) } }); } }, 4)
  // each rope goes three times round the bough and is tied off with a loop and a loose end
  bold(() => { for (const [x, y] of RX) { r('S', T([[x + 6, y + 74], [x + 44, y + 108], [x + 40, y + 164]], [15, 15, 15])); for (const d of [-38, 0, 38]) { r('S', B([K(x + d - 24, y - 52), [x + d - 2, y - 66], K(x + d + 20, y - 54), [x + d + 14, y], K(x + d + 2, y + 62), [x + d - 18, y + 70], K(x + d - 38, y + 58), [x + d - 30, y]])); ink(O([[x + d - 14, y - 26], [x + d - 6, y - 32], [x + d + 4, y - 38]]), 4); ink(O([[x + d - 20, y + 12], [x + d - 10, y + 6], [x + d + 2, y]]), 4); ink(O([[x + d - 24, y + 46], [x + d - 14, y + 40], [x + d - 4, y + 34]]), 4) }
    r('S', B([[x - 40, y + 84], [x - 18, y + 58], [x + 22, y + 60], [x + 38, y + 86], [x + 18, y + 112], [x - 22, y + 112]])); ink(O([[x - 30, y + 98], [x - 4, y + 78], [x + 26, y + 74]]), 5) } }, 3)
  bold(() => {
    // the seat: a broad plank, the rope ends knotted below it
    for (const [, , u] of RX) { r('S', RR(u - 24, SY + 60, 48, 56, 18)); ink(L([[u - 10, SY + 114], [u - 16, SY + 146]]), 6); ink(L([[u + 8, SY + 114], [u + 12, SY + 148]]), 6) }
    r('R', P([[290, SY], [950, SY], [990, SY + 40], [250, SY + 40]])); r('O', P([[250, SY + 40], [990, SY + 40], [990, SY + 80], [250, SY + 80]])); for (const t of [[320, 400], [560, 700], [820, 930]]) ink(O([[t[0], SY + 60], [mix(...t, .5), SY + 54], [t[1], SY + 62]]), 4)
  }, 5)
  bold(() => {
    // a patchwork cushion leans on the left rope, a straw hat lies beside it
    at('cushion', 498, 946, 1.1, -5, () => { const sh = B('-146,-138! -70,-122 76,-124 148,-146! 130,-60 130,70 146,184! 80,176 -70,163 -144,158! -130,70 -130,-60'); r('S', sh); within(sh, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = -160 + i * 107, y = -150 + j * 105, c = 'PYGRSPYGR'[(i * 4 + j * 2) % 9]; r(c, Q(x, y, 107, j === 2 ? 150 : 105)); if ((i + j) % 2) at('patch', x + 54, y + 53, 1, 0, () => r(c === 'S' ? 'R' : 'S', PETALS(5, 25, 38, 'round', -90))); else for (const e of [-26, 0, 26]) ink(L([[x + 53 + e - 10, y + 80], [x + 53 + e + 10, y + 26]]), 4) } }); ink(sh, 6) })
    r('Y', B('620,1090! 610,1050 700,1010 800,1004 900,1024 930,1062 900,1100 780,1120 660,1112')); r('Y', B('680,1062! 684,960 740,914 800,914 852,960 866,1050! 780,1080')); r('R', B('681,1060! 683,1014! 770,1042 860,1004! 867,1048! 780,1082')); for (const t of ['716,980 724,950 744,934', '800,936 820,954 828,980', '640,1080 700,1094 760,1098', '850,1092 890,1080 906,1064']) ink(O(t), 4); bloom(712, 1040, 58, 'S', 'O', { n: 7, v: .62, lines: 0, heart: .34, ring: true })
  }, 4)
  bold(() => { for (const [x, y, q, a, c] of [[852, 692, 88, -98, 'G'], [840, 738, 106, 196, 'M'], [904, 730, 100, -38, 'M'], [912, 944, 100, 16, 'G'], [858, 786, 116, 88, 'G']]) ivy(c, x, y, q, a); bloom(874, 748, 60, 'P', 'O', { n: 6, v: .6, lines: 0, heart: .32, ring: true }); bloom(884, 930, 56, 'S', 'O', { n: 6, v: .6, lines: 0, heart: .32, ring: true }) }, 4)
  // the meadow in front
  bold(() => {
    for (const [x, y, q, c, n, h] of [[566, 1356, 84, 'P', 7, 'Y'], [1420, 1390, 96, 'P', 7, 'Y']]) { stem([[x + 10, 1520], [x - 4, mix(y, 1520, .5)], [x, y]], 9); lf('G', x + 4, 1500, -34, 120, 62); lf('G', x + 4, 1500, -146, 120, 62); bloom(x, y, q, c, h, { n, v: .64, heart: .3, lines: 0 }) }
  }, 3); bold(() => at('grasstuft', 0, 0, 1, 0, () => r('M', B('338,1520! 342,1474 324,1428! 346,1446 362,1484! 358,1430 376,1372! 394,1420 394,1478! 406,1448 438,1426! 424,1470 432,1520!'))), 3); grassTicks([[730, 1330, 1.2], [1170, 1450, 1.3]])
  // a basket of apples waits in the grass under the seat
  bold(() => at('basket', 176, 1480, .98, 0, () => at('b', -650, -1500, 1, 0, () => {
    const grip = '540,1366 552,1270 600,1226 650,1216 700,1226 748,1270 760,1366'; r('B', T(grip, [20, 20], 0, 1, false)); for (let i = 1; i < 13; i++) { const { p: [x, y], t: [u, v] } = along(grip, i / 13); ink(L([[x - v * 7 - u * 4, y + u * 7 - v * 4], [x + v * 7 + u * 4, y - u * 7 + v * 4]]), 4) }
    for (const [x, y, q, c] of [[590, 1334, 46, 'R'], [716, 1336, 44, 'R'], [654, 1318, 50, 'Y']]) at('apple', x, y, q / 50, 0, () => { r(c, B('0,-38! 24,-52 50,-30 50,8 28,44 0,50 -28,44 -50,8 -50,-30 -24,-52')); ink(O('0,-38 4,-54 12,-64'), 6); ink(O('-14,-32 0,-28 14,-32'), 4) })
    const pan = B('510,1356! 790,1356! 776,1420 750,1490! 650,1500 550,1490! 524,1420'); r('S', pan); within(pan, () => { for (const y of [1420, 1454]) ink(O([[500, y], [650, y + 8], [800, y]]), 4); for (const [y0, o] of [[1386, 0], [1424, 1], [1460, 0]]) for (let i = 0; i < 8; i++) ink(O([[522 + i * 40 - o * 20, y0 + (y0 < 1400 ? 9 : 5)], [525 + i * 40 - o * 20, y0 + 14], [522 + i * 40 - o * 20, y0 + 22]]), 4) }); ink(pan, 6)
    r('B', RR(498, 1346, 304, 40, 18)); for (let i = 0; i < 8; i++) ink(L([[530 + i * 34, 1376], [544 + i * 34, 1356]]), 4)
  })), 4)
  // clover and fallen leaves in the grass
  const clover = (x, y, q, a) => at('clover', x, y, q / 50, a, () => { ink(O('0,10 6,40 0,70'), 6); for (const e of [-90, 24, 156]) at('lobe', 0, 0, 1, e, () => r('M', B('4,0! 30,-26 52,-22 50,0! 52,22 30,26'))) })
  for (const [x, y, q, a] of [[862, 1400, 48, -8], [930, 1446, 42, 14], [1106, 1430, 46, 6]]) clover(x, y, q, a)
  for (const [x, y, a, c] of [[1012, 1462, 20, 'Y'], [1190, 1376, 30, 'R']]) lf(c, x, y, a, 92, 50, { b: .1, veins: 0 })
}),
scene('sundial', 'Sundial in the Borders', () => {
  bg('K'); pen(4, () => { at('halo', 0, 0, 1, 0, () => r('S', E(1200, 210, 152))); r('Y', E(1200, 210, 112)); cloud(300, 170, .9, 'S', 0) })
  pen(5, () => { const top = '-40,1200 -40,430 160,410 340,430 520,412 720,430 900,412 1100,432 1300,412 1540,430 1540,1200'; r('M', LOBES([K(-40, 1540), K(-40, 440), [200, 424], [500, 436], [800, 424], [1100, 438], K(1540, 424), K(1540, 1540)], 84, 14)); for (const [x, y] of [[372, 500], [560, 474], [1090, 490], [1090, 560], [440, 960], [590, 950], [910, 960], [1060, 940]]) bows(x, y, 36, 3) })
  // the lawn, and the hedge that stands on it
  pen(5, () => at('lawn', 0, 0, 1, 0, () => land('G', '-10,1016 300,1006 750,1002 1200,1006 1510,1018'))); grassTicks([[446, 1076, 1], [590, 1064, .9], [940, 1072, 1], [1070, 1090, .9]])
  r('S', B('-20,1520! 100,1270 420,1130 750,1100 1080,1130 1400,1270 1520,1520!')); within(B('-20,1520! 100,1270 420,1130 750,1100 1080,1130 1400,1270 1520,1520!'), () => { ink(E(750, 1400, 480, 160), 4); ink(E(750, 1440, 700, 260), 4); { const spoke = (a, x0, y0, p, q, x1, y1, u, v) => ink(L([[x0 + p * cos(a), y0 + q * sin(a)], [x1 + u * cos(a), y1 + v * sin(a)]]), 4)
    each(8, i => spoke(194 + i * 21.7, 750, 1346, 200, 48, 750, 1400, 480, 160)); each(12, i => spoke(186 + i * 15.3, 750, 1400, 480, 160, 750, 1440, 700, 260)); each(6, i => spoke(206 + i * 25.6, 750, 1440, 700, 260, 750, 1440, 900, 420)) } })
  at('beds', 0, 0, 1, 0, () => { for (const t of ['1120,1540! 1140,1450 1200,1370 1300,1300 1410,1250 1560,1230! 1560,1540!', '400,1540! 380,1450 320,1370 220,1300 100,1250 -60,1230! -60,1540!']) r('M', B(t)) })
  // borders behind and beside the pedestal
  bold(() => {
    foxbell(124, 1130, 800, 'P', 'S', 20, 5, 1.2, .41); burn('foxcup'); foxbell(278, 1130, 640, 'L', 'S', -24, 4, 1.1, .46); for (const [x, y, u, v, q] of [[1410, 1420, 1424, 480, 112], [1290, 1420, 1246, 640, 96]]) { stem([[x, y], [mix(x, u, .4), mix(y, v, .5)], [u, v]], 11) } lf('G', 1414, 830, -150, 150, 92); lf('G', 1420, 700, -20, 140, 84); lf('G', 1270, 860, -150, 140, 84); bloom(1424, 480, 122, 'Y', 'R', { n: 10, kind: 'point', heart: .36, v: .74, lines: 0 }); bloom(1246, 640, 108, 'Y', 'R', { n: 9, kind: 'point', heart: .36, v: .74, lines: 0 })
    for (const [x, y, a, l] of [[210, 1100, -110, 300], [210, 1100, -70, 280], [4310, 1100, -112, 280], [1310, 1100, -70, 300], [60, 1100, -100, 260], [1460, 1100, -84, 270]]) lf('G', x, y, a, l, 104, { b: .08 })
    stem([[258, 1420], [254, 1240], [268, 1060]], 11); puff(90, 950, 108, 'L', { marks: 5 }); puff(270, 1000, 116, 'R', { turn: 14, c2: 'S', marks: 5 }); bloom(1420, 980, 108, 'S', 'Y', { n: 8, v: .68, heart: .32, lines: 0 }); bloom(1240, 1040, 100, 'S', 'Y', { n: 8, v: .68, heart: .32, lines: 0 })
  }, 3)
  bold(() => {
    // the pedestal
    // a round plinth of two steps, the shaft on top of it
    for (const [c, q, y, h] of [['L', 264, 1406, 50], ['E', 170, 1346, 40]]) { turned(c, 750, y, [[q, h, true], [q, 0, true]], .24); r(c === 'L' ? 'Y' : 'S', E(750, y - h, q, q * .24)) }
    turned('E', 750, 1400, [[84, 520, true], [70, 470], [96, 380], [112, 300], [92, 200], [66, 124], [90, 92, true]], .24); for (const u of [-.6, 0, .6]) ink(O([[750 + 80 * u, 1400 - 480 + 18], [750 + 108 * u, 1400 - 340 + 22], [750 + 110 * u, 1400 - 290 + 22], [750 + 66 * u, 1400 - 120 + 14]]), 4)
    turned('E', 750, 900, [[180, 60, true], [150, 20], [92, 0, true]], .3)
    // the dial
    turned('E', 750, 690, [[372, 0, true], [360, -50, true]], .46); r('E', E(750, 690, 372, 171)); r('Y', E(750, 690, 340, 156)); r('S', E(750, 690, 228, 104))
  }, 5)
  // hours: all twelve stand at even steps round the ring; the noon line runs to the right and a little back
  const noon = -20, dial = (q, a) => [750 + 340 * q * cos(a), 690 + 156 * q * sin(a)]
  for (const [i, word] of ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].entries()) { const [x, y] = dial(.835, noon + i * 30), w = { I: 14, V: 25, X: 25 }; let u = -[...word].reduce((s, c) => s + w[c], 0) / 2; for (const c of word) { if (c === 'I') ink(L([[x + u + 7, y - 15], [x + u + 7, y + 15]]), 6); if (c === 'V') ink(L([[x + u + 2, y - 15], [x + u + 12, y + 15], [x + u + 22, y - 15]]), 6); if (c === 'X') { ink(L([[x + u + 3, y - 15], [x + u + 21, y + 15]]), 6); ink(L([[x + u + 21, y - 15], [x + u + 3, y + 15]]), 6) } u += w[c] } }
  each(24, i => { if (i % 12 && (i < 14 || i > 22)) ink(L([dial(i % 2 ? .52 : .44, noon + i * 15), dial(.59, noon + i * 15)]), 4) })
  // the gnomon: a flat triangular plate that stands upright on the noon line and throws its shadow on the hours
  { const a = dial(.62, noon + 180), b = dial(.62, noon), top = [b[0], b[1] - 236]; r('L', P([a, b, dial(.6, noon + 56)]), 5)
    bold(() => { r('E', P([a, top, [top[0] - 20, top[1] - 22], [a[0] - 22, a[1] - 16]])); r('R', P([a, top, b])) }, 5); ink(L([[mix(a[0], b[0], .34), mix(a[1], b[1], .34) - 22], [b[0] - 26, b[1] - 24], [b[0] - 26, b[1] - 170], [mix(a[0], b[0], .34), mix(a[1], b[1], .34) - 22]]), 5) }
  // the front of the bed
  bold(() => {
    for (const [x, y, a, l] of [[-3000, 1450, -120, 200], [314, 1442, -31, 172], [1192, 1442, -149, 172], [-3000, 1450, -60, 200], [240, 1330, -40, 196], [1290, 1330, -142, 210], [-3000, 1330, -100, 200], [-3000, 1330, -80, 200]]) { const leaf = LEAF(x, y, a, l, 108, 0, 7), on = (t, s = 0) => rib(x, y, a, l, 0, t, s); r('G', leaf); if (x > 0) short(leaf, () => { ink(L([on(.02), on(.9)]), 5); for (const t of [.3, .5]) for (const s of [-1, 1]) ink(L([on(t), on(t + .16, s * 40)]), 4) }, 20) }
    // two roses in each corner, each in colors of its own
    fullrose(118, 1254, 114, 'R', 'P', -12); fullrose(276, 1412, 122, 'Y', 'R', 8); fullrose(1392, 1272, 112, 'Y', 'P', 12); fullrose(1236, 1412, 122, 'P', 'R', -8)
    for (const [x, h, l] of [[64, 170, -10], [1440, 170, 10]]) spike(x, 1566, h, 'L', 'P', l, 3, 1.05)
  }, 3)
}),
scene('lanternpath', 'Lantern-lit Garden', () => {
  bg('U'); pen(5, () => { r('Y', E(800, 330, 112)); at('crater', 0, 0, 1, 0, () => { for (const [x, y, a, b] of [[764, 378, 36, 28], [772, 272, 23, 20], [854, 318, 27, 24]]) r('S', E(x, y, a, b)) }) }); for (const [x, y, k] of [[620, 260, 1], [960, 210, 1], [940, 470, .9], [1440, 300, 1]]) ink([...L([[x - 20 * k, y], [x + 20 * k, y]]), ...L([[x, y - 26 * k], [x, y + 26 * k]])], 5)
  // the garden wall with its round gate
  pen(4, () => { crown('G', '-60,900 -60,640 120,560 340,600 520,560 700,620 860,580 1060,620 1240,540 1420,580 1570,560 1570,900', 100, 27, 7, 38) })
  pen(5, () => { r('S', Q(-10, 720, 1520, 260)); r('B', Q(-10, 676, 1520, 48)); each(22, i => ink(O([[i * 72 - 20, 678], [i * 72 - 10, 704], [i * 72 - 14, 722]]), 4)); r('E', E(800, 800, 236)); r('U', E(800, 800, 184)); within(E(800, 800, 184), () => { r('L', LOBES('560,1000 590,800 690,730 780,790 880,800 1010,830 1040,1000', 74, 17)); r('G', Q(560, 890, 480, 130)); r('S', P('764,890 836,890 960,1000 640,1000')); r('B', B('884,770! 886,840 880,880 864,906! 936,906! 918,880 912,840 912,770!')); r('P', LOBES(Array.from({ length: 8 }, (_, i) => [896 + 58 * cos(i * 45), 756 + 52 * sin(i * 45)]), 42, 10)) }); ink(E(800, 800, 184), 6); each(16, i => ink(L([[800 + 184 * cos(i * 22.5 + 11), 800 + 184 * sin(i * 22.5 + 11)], [800 + 236 * cos(i * 22.5 + 11), 800 + 236 * sin(i * 22.5 + 11)]]), 4)) })
  land('G', '-10,975 400,960 1000,960 1510,975', 1510, 5)
  // shrubs along the foot of the wall
  pen(6, () => { crown('M', '330,1000 320,900 390,836 480,850 560,900 590,1000', 66, 16, 2, 30); crown('L', '440,1020 440,950 510,910 590,920 640,1020', 56, 14, 1, 26); crown('L', '960,1020 980,930 1050,890 1130,910 1170,1020', 60, 15, 2, 28); crown('M', '1110,1020 1110,900 1190,830 1290,850 1360,920 1370,1020', 68, 17, 2, 30) })
  // a way of flat stones
  const way = '694,960! 906,960! 896,1040 866,1130 892,1250 1010,1380 1110,1510! 420,1510! 480,1370 600,1240 640,1130 670,1040'; r('S', B(way)); within(B(way), () => { const stones = [[744, 1000, 42, 25], [840, 1012, 38, 24], [782, 1064, 62, 29], [704, 1124, 45, 28], [808, 1126, 46, 28], [690, 1190, 58, 28], [806, 1190, 58, 28], [620, 1270, 66, 34], [750, 1268, 60, 32], [866, 1276, 62, 32], [560, 1366, 78, 40], [710, 1364, 70, 40], [850, 1370, 68, 40], [970, 1390, 58, 36], [500, 1470, 82, 44], [660, 1474, 80, 46], [820, 1476, 80, 46], [980, 1486, 80, 44]]; for (const [i, [x, y, a, b]] of stones.entries()) r('E', B(Array.from({ length: 7 }, (_, k) => [x + a * (.86 + .14 * Math.sin(k * 2.4 + i)) * cos(k * 51.4), y + b * (.86 + .14 * Math.cos(k * 1.9 + i)) * sin(k * 51.4)]))) })
  // the bough, and the lanterns that hang under it
  const paper = (x, top, y, w, h, c, c2, kind) => { ink(L([[x, top], [x, y - h - 30]]), 8); bold(() => { r('B', RR(x - w * .4, y - h - 42, w * .8, 48, 14)); const sh = kind === 2 ? RR(x - w, y - h, 2 * w, 2 * h, w * .24) : B([K(x - w * .38, y - h), [x - w * .86, y - h * .62], [x - w, y], [x - w * .86, y + h * .62], K(x - w * .38, y + h), K(x + w * .38, y + h), [x + w * .86, y + h * .62], [x + w, y], [x + w * .86, y - h * .62], K(x + w * .38, y - h)]); r(c, sh)
    const across = (v, bow = .1) => O([[x - w * 1.1, y + h * v], [x, y + h * (v + bow)], [x + w * 1.1, y + h * v]])
    within(sh, () => {
      if (kind === 0) { r(c2, [...across(-.42), ['L', x + w * 1.1, y + h * .34], ...O([[x + w * 1.1, y + h * .34], [x, y + h * .44], [x - w * 1.1, y + h * .34]]).slice(1), ['Z']]); for (const v of [-.66, .58]) ink(across(v), 5); for (const u of [-.62, 0, .62]) { const cx = x + w * u, cy = y + h * (.02 - .06 * Math.abs(u)); skip('G', 2); bloom(cx, cy, w * (u ? .26 : .28), 'L', 'P', { n: 5, v: .62, heart: u ? .4 : .36, lines: 0, ring: true, seeds: false }) } }
      if (kind === 1) { const wide = w > 140; if (!wide) skip(c2); for (const u of wide ? [-.62, 0, .62] : [-.4, .4]) { const g = wide ? .19 : .2; r(c2, B([K(x + w * .38 * (u - g), y - h), [x + w * (u - g), y], K(x + w * .38 * (u - g), y + h), K(x + w * .38 * (u + g), y + h), [x + w * (u + g), y], K(x + w * .38 * (u + g), y - h)])) } }
      if (kind === 2) { r(c2, Q(x - w, y - h, 2 * w, h * .3)); r(c2, Q(x - w, y + h * .7, 2 * w, h * .3)); for (const [d, a, l] of [[.5, -150, .8], [.5, -40, .8], [.1, -140, .8], [.1, -30, .8], [-.22, -96, .42]]) lf('G', x, y + h * d, a, w * l, w * .3, { plain: true }); ink(L([[x, y + h * .54], [x, y - h * .24]]), 6) }
    }); ink(sh, 6)
    r('B', RR(x - w * .4, y + h - 4, w * .8, 34, 12)); ink(L([[x, y + h + 30], [x, y + h + 50]]), 7); r('Y', E(x, y + h + 58, 22)); r(c2 === 'S' ? 'P' : c2, B([K(x - 24, y + h + 78), K(x + 24, y + h + 78), K(x + 36, y + h + 176), K(x + 12, y + h + 164), K(x, y + h + 182), K(x - 12, y + h + 164), K(x - 36, y + h + 176)])) }, 5) }
  paper(520, 90, 330, 112, 130, 'L', 'S', 2); paper(1080, 90, 370, 112, 120, 'P', 'Y', 1)
  paper(270, 100, 470, 210, 190, 'P', 'Y', 0); paper(1300, 100, 580, 164, 164, 'L', 'P', 1)
  bold(() => { r('B', UNION(T('-60,130 260,86 560,100 860,60 1160,90 1560,40', [58, 46, 40, 36, 28, 16], 0, 1, false), T('640,90 760,150 900,170', [26, 18, 9]), T('240,80 160,20 100,-40', [36, 30, 26]), T('1130,80 1240,20 1330,-30', [24, 20, 16]))); for (const t of ['-10,120 120,96 220,88', '360,96 480,104 580,92', '800,74 940,66 1060,80']) ink(O(t), 4)
    for (const [x, y, a, l] of [[894, 170, 28, 112], [752, 148, 164, 104], [700, 60, -60, 120], [410, 66, -110, 120], [420, 72, -40, 110], [980, 54, -70, 110], [1420, 66, 50, 130], [3480, 50, -30, 120], [80, 130, 110, 130], [-300, 150, 160, 120], [1210, 96, 120, 100]]) lf('G', x, y, a, l, 65, { veins: 0 }) }, 4)
  // lamps on posts beside the way
  const lamp = (x, y, k, w = 20 / Math.min(1, k)) => at('lamp', x, y, k, 0, () => { r('E', Q(-w, -272, 2 * w, 262)); r('S', P([[-w * 1.9, -34], [w * 1.9, -34], [w * 2.3, 6], [-w * 2.3, 6]])); if (x < 800) r('E', P('-54,-244 54,-244 44,-280 -44,-280')); r('Y', P('-38,-274 38,-274 56,-384 -56,-384')); if (x < 800) { ink(L('-12,-274 -18,-384'), 5); ink(L('12,-274 18,-384'), 5) } else { at('collar', 0, 0, 1, 0, () => r('E', P('-54,-244 54,-244 44,-280 -44,-280'))); ink(L('-12.4,-281 -18,-384'), 5); ink(L('12.4,-281 18,-384'), 5) } r('E', B('0,-470! 14,-442 84,-384! -84,-384! -14,-442')) })
  bold(() => { lamp(1146, 1236, 1.05); }, 3); bold(() => lamp(428, 1286, 1.1), 4); grassTicks([[430, 1352, 1], [1064, 1262, 1]], 5)
  // the beds: hydrangeas on the left, irises on the right
  bold(() => { crown('M', '-60,1530 -60,1140 60,1070 208,1090 312,1200 334,1370 310,1530', 84, 22, 0); at('bushleaf', 0, 0, 1, 0, () => { for (const [x, y, a] of [[58, 1200, -96], [152, 1226, -74], [222, 1262, -62]]) lf('G', x, y, a, 118, 62, { veins: 0 }) }); for (const [x, y, a] of [[60, 1420, -150], [130, 1290, -100]]) lf('G', x, y, a, 170, 100, { teeth: 7, veins: 0 }); puff(80, 1240, 108, 'L', { marks: 5, f: .31, out: .737, eye: false }); puff(240, 1330, 104, 'S', { marks: 5, turn: 30, f: .31, out: .737, eye: false }); puff(80, 1430, 112, 'P', { marks: 5, turn: 10, f: .31, out: .737, eye: false }); }, 4)
  const iris = (x, y, q, c, c2, a = 0) => at('iris', x, y, q / 100, a, () => { r(c, B('0,0! -40,-30 -52,-90 -10,-124! 14,-80 8,-30')); r(c, B('0,0! 40,-30 56,-88 16,-128! -12,-84 -8,-30')); r(c2, B('0,-4! -50,-20 -106,4 -100,70 -60,84 -34,40!')); r(c2, B('0,-4! 50,-20 106,4 100,70 60,84 34,40!')); r(c2, B('0,-4! -40,30 -42,92 0,112 42,92 40,30!')); r('Y', PET(0, 0, 90, 0, 76, 46)); ink(L('-40,8 -76,36'), 4); ink(L('40,8 76,36'), 4) })
  bold(() => { const list = [[1290, 1520, 1282, 1316, 90, -4], [1380, 1520, 1358, 1130, 104, 4]]; 
    spears('M', 'M', 1300, 1530, [[-134, 236, -.14], [-46, 270, .14], [-116, 286, -.08], [-66, 330, .1], [-92, 350, .03]], 62); spears('M', 'M', 1470, 1530, [[-124, 270, -.12], [-104, 300, -.06], [-80, 280, .06]], 60); at('irisstalk', 0, 0, 1, 0, () => { for (const [x, y, u, v] of [list[1], list[0]]) r('M', T([[x, y + 30], [mix(x, u, .4), mix(y, v, .5)], [u, v]], [19, 17], 0, 1, false)) }); for (const [, , u, v, q, a] of list) iris(u, v, q, 'L', 'P', a) }, 4)
}),
scene('bonsai', 'Bonsai Study', () => {
  bg('S'); pen(5, () => { r('R', E(750, 560, 500)); r('O', E(750, 560, 440)) })
  pen(5, () => { r('B', P('-10,1300 1510,1300 1510,1510 -10,1510')); ink(L('-10,1400 1510,1400'), 4); ink(O('30,1352 90,1344 170,1352'), 4); ink(O('980,1452 1120,1444 1260,1456'), 4) })
  bold(() => {
    r('L', P('250,1262 1250,1262 1300,1306 200,1306')); r('L', Q(200, 1306, 1100, 34)); r('L', P('260,1340 340,1340 320,1400 270,1400')); r('L', P('1160,1340 1240,1340 1230,1400 1180,1400'))
    for (const s of [-1, 1]) r('U', B([K(750 + s * 250, 1226), K(750 + s * 350, 1212), [750 + s * 344, 1250], K(750 + s * 326, 1276), K(750 + s * 262, 1276)]))
    turned('U', 750, 1236, [[396, 116, true], [380, 70], [350, 24], [318, 0, true]], .07); turned('K', 750, 1236, [[430, 162, true], [424, 112, true]], .07); r('K', E(750, 1074, 430, 34)); r('G', B('362,1076! 470,1034 620,1010 760,1016 920,1008 1050,1040 1138,1076! 1000,1096 750,1102 500,1096'))
    // crown behind, then trunk, limbs and the pads in front
    // pine: every pad is built of fans of needles, row before row
    const fan = (c, x, y, q) => { r(c, [['M', x - q, y], ...O(Array.from({ length: 9 }, (_, i) => pol(x, y, q, 180 + i * 22.5))).slice(1), ['C', x + q * .5, y + q * .24, x - q * .5, y + q * .24, x - q, y], ['Z']]); for (const e of [218, 244, 270, 296, 322]) ink(L([pol(x, y, q * .64, e), pol(x, y, q * .86, e)]), 4) }
    const pad = (c, x, y, w, h) => { const q = 84, rows = Math.max(2, Math.round(h / 62)); for (let j = rows - 1; j >= 0; j--) { const half = (w - q * .8) * Math.sqrt(1 - (j / (rows + .3)) ** 2), n = Math.max(1, Math.round(half * 2 / 112)); for (const i of Array.from({ length: n + 1 }, (_, i) => i).sort((p, z) => Math.abs(z - n / 2) - Math.abs(p - n / 2))) { const u = i / n * 2 - 1; fan((i + j) % 2 ? c : c === 'G' ? 'M' : 'G', x + u * half, y - j * 62 + 16 * u * u - 6, q * [1.07, .94, 1.01][(i * 2 + j) % 3]) } } }
        r('B', UNION(B('470,1066! 560,1040 610,990 612,900 560,800 540,690 610,590 720,520 760,430 752,330 800,322! 822,440 790,560 700,640 668,700 700,780 800,870 850,970 900,1030 1010,1066! 900,1056 850,1072! 790,1050 740,1084! 690,1052 610,1062 570,1080!'),
      T('590,760 470,720 370,700 270,706', [42, 30, 22, 12]), T('720,780 860,730 1000,720 1150,742', [46, 32, 24, 12]), T('700,600 850,560 930,520 1010,500', [36, 26, 20, 10]), T('640,610 560,540 510,480 460,450', [32, 24, 18, 10])))
    for (const t of ['620,1030 650,960 640,880 600,800', '700,1040 720,970 690,880 640,790', '780,1030 790,960 750,890', '580,700 610,640 680,590', '640,680 700,600 760,550', '780,470 784,400 776,350', '850,756 940,742 1010,740', '470,716 420,712 370,712', '660,1040 684,980', '740,1046 750,1000', '830,1040 820,990', '690,840 666,800 672,760']) ink(O(t), 5); for (const [x, y] of [[640, 930], [700, 940], [660, 860], [750, 960], [620, 760], [664, 700], [720, 630]]) ink(O([[x - 14, y - 12], [x + 6, y - 18], [x + 14, y + 2]]), 4)
    // moss with two small stones on the earth, a wave pattern round the pot
    r('S', B('920,1074 938,1036 988,1018 1034,1042 1050,1076 1010,1096 956,1094')); at('mossy', 0, 0, 1, 0, () => r('M', LOBES([K(900, 1092), [930, 1072], [980, 1080], [1030, 1070], K(1072, 1088), [990, 1106]], 36, 8))); r('M', LOBES([K(420, 1088), [450, 1056], [510, 1050], [560, 1064], K(590, 1090), [500, 1100]], 38, 8))
    { const w = 9; for (let i = 0; i < w; i++) { const u = -.8 + i * .2, y = 1190 + 24 * Math.sqrt(1 - u * u), x = 750 + 366 * u; ink(ARC(x, y, 34, 200, 340), 5); ink(ARC(x, y, 18, 200, 340), 5) } }
    pad('G', 270, 712, 226, 170); pad('G', 1170, 750, 236, 180); pad('M', 450, 480, 210, 170); pad('M', 1066, 524, 206, 150); pad('G', 760, 340, 276, 220)
  }, 5)
}),
scene('succulents', 'Tray of Succulents', () => {
  r('B', Q(-10, -10, 1520, 1520)); for (const y of [500, 1000]) ink(L([[-10, y], [1510, y]]), 4)
  const wood = ['50,50! 1450,50! 1350,150! 150,150!', '1450,50! 1450,1450! 1350,1350! 1350,150!', '1450,1450! 50,1450! 150,1350! 1350,1350!', '50,1450! 50,50! 150,150! 150,1350!']
  bold(() => wood.forEach(t => r('S', B(t))), 5); for (const t of ['280,92 640,100 900,88', '760,122 1000,116 1180,124', '1412,300 1404,620 1412,860', '1376,900 1382,1100 1374,1240', '86,420 94,700 86,940', '122,980 118,1120 124,1230', '1060,1396 1180,1402 1300,1394']) ink(O(t), 4)
  const inner = Q(150, 150, 1200, 1200); r('Y', inner)
  // what lies between the plants: pebbles close together, and low cushions of sedum in the corners
  within(inner, () => {
    const peb = (c, x, y, q, a) => at('pebble', x, y, q / 50, a, () => { r(c, B('-52,4 -36,-32 6,-42 46,-24 52,10 28,36 -20,38')); ink(O('-26,-10 -8,-22 14,-22'), 4) })
    for (const [i, [x, y]] of scatter(inner, 170, 98, 20).entries()) if ([[420, 424], [1082, 1100]].some(([u, v]) => Math.hypot(u - x, v - y) < 274)) burn('pebble'); else peb('SOE'[i % 3], x, y, 47 + i % 3 * 4, i * 50)
    for (const [c, x, y, a] of [['E', 858, 1262, 20], ['O', 836, 946, 70], ['S', 632, 1226, 130], ['E', 812, 1300, 40]].slice(0, 3)) at('pebx', x, y, .84, a, () => r(c, B('-52,4 -36,-32 6,-42 46,-24 52,10 28,36 -20,38')))
    const cushion = (c, t, n) => { const sh = LOBES(t, 44, 13); r(c, sh); for (const [x, y] of scatter(sh, n, 58, 30)) { ink(PETALS(5, 9, 19, 'round', x), 4) } }
    const sedum = list => { for (const [x, y] of list) at('sedum', x, y, 1, 0, () => r('P', PETALS(5, 18, 29, 'round', x), 5)) }
    cushion('M', '130,130 330,130 320,190 220,240 200,330 130,340', 0); sedum([[188, 190]]); cushion('M', '1370,1370 1170,1370 1210,1310 1290,1270 1310,1160 1370,1150', 0); sedum([[1314, 1312], [1316, 1232]]); cushion('G', '1200,130 1370,130 1370,330 1310,300 1270,220', 0); sedum([[1312, 200]]); cushion('G', '130,1370 130,1210 210,1230 270,1290 350,1370', 0); sedum([[186, 1314], [262, 1320]])
  })
  // leaves set in the golden spiral, the outer ones first; shape(length, width) gives one leaf along +x
  const spiral = (x, y, q, n, c, c2, shape, { in0 = .2, w = 1, mark, turn = 0, heart = in0 * (in0 < .25 ? .95 : .62) } = {}) => bold(() => at('rosette', x, y, q / 100, turn, () => { r(c, E(0, 0, 62)); for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), l = 100 * (in0 + (1 - in0) * u ** .8); at('leaf', 0, 0, 1, i * 137.5, () => { r(i % 3 === 1 ? c2 : c, shape(l, l * w)); if (mark) mark(l, l * w) }) } r(c2, E(0, 0, 100 * heart)); if (q > 100) ink(O('-6,-4 2,-9 8,0 0,7'), 4) }), 3)
  const spoon = (l, w) => B([K(l * .1, -w * .24), [l * .5, -w * .46], [l * .8, -w * .5], [l * .94, -w * .26], K(l * 1.05, 0), [l * .94, w * .26], [l * .8, w * .5], [l * .5, w * .46], K(l * .1, w * .24)])
  const dart = (l, w) => B([K(l * .08, -w * .3), [l * .4, -w * .5], [l * .72, -w * .34], K(l * 1.06, 0), [l * .72, w * .34], [l * .4, w * .5], K(l * .08, w * .3)])
  const round = (l, w) => B([K(0, -w * .4), [l * .5, -w * .48], [l * .86, -w * .42], [l, 0], [l * .86, w * .42], [l * .5, w * .48], K(0, w * .4)])
  // the small ones lie lowest, the great ones lap over them, so that the tray is full from edge to edge
  spiral(772, 330, 172, 9, 'O', 'Y', round, { w: 1, in0: .48 }); spiral(300, 772, 172, 9, 'O', 'Y', dart, { w: .86, in0: .5, turn: 20 }); spiral(1180, 744, 166, 9, 'M', 'G', spoon, { w: 1.02, in0: .5, turn: 40 })
  spiral(420, 424, 270, 17, 'G', 'M', spoon, { w: .98, in0: .24 })
  spiral(1090, 412, 262, 19, 'P', 'R', dart, { w: .7, in0: .28, mark: l => l > 74 && ink(L([[l * .68, 0], [l * .88, 0]]), 4) })
  // living stones
  bold(() => [[620, 900, 24, 92], [730, 1010, -14, 74]].forEach(([x, y, a, q], i) => at('stone', x, y, q / 100, a, () => { r(i % 2 ? 'S' : 'O', B('-100,0 -80,-60 0,-78 80,-60 100,0 80,60 0,78 -80,60')); ink(O('0,-76 8,-30 -8,20 0,76'), 7); for (const [u, v] of [[-68, -14], [-40, 44], [72, -10], [50, 44], [-34, -50], [40, -50]]) dot(u, v, 5) })), 3)
  spiral(380, 1100, 256, 17, 'E', 'M', dart, { w: .78, in0: .26, turn: 50 })
  spiral(1082, 1100, 264, 16, 'P', 'S', round, { w: .96, in0: .26 })
  // a ball cactus with ribs, spines and a flower
  bold(() => at('cactus', 768, 736, 1.16, 0, () => { r('G', PETALS(10, 142, 166, 'round', 0)); each(10, i => { ink(O([at2(34, i * 36 + 18), at2(90, i * 36 + 20), at2(142, i * 36 + 18)]), 5); for (const u of [104, 144]) { const [x, y] = at2(u, i * 36); ink(L([[x - 7, y - 7], [x + 7, y + 7]]), 4), ink(L([[x + 7, y - 7], [x - 7, y + 7]]), 4) } }); bloom(0, 0, 84, 'R', 'Y', { n: 9, kind: 'point', heart: .3, lines: 0 }) }), 3)
  // a trailing plant: one short shoot comes out of the soil and hangs over the edge of the tray, at this one place
  bold(() => { skip('M', 7); leafy('G', [[716, 1258], [706, 1300], [714, 1350]], 2, 116, 78, { from: .12, to: .74, turn: 66, both: true, less: .16, wide: 13, c2: 'M', tip: false }); lf('G', 714, 1346, 88, 76, 62); skip('G', 6) }, 3)
  spiral(728, 1174, 84, 5, 'Y', 'O', round, { w: 1.12, in0: .84, heart: .32 })
}),
]
