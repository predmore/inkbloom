import { ARC, ARCH, B, E, F, L, NG, O, P, PET, Q, RR, STAR, T, along, at, bg, bold, cloud, dot, each, ink, leaf, pairInk, pen, pol, r, scene, ticks, tulip, within } from '../kit.mjs'
// ---- a room in perspective: the eye stands at (ex, ey) of the page plane z = 0, `far` in front of it; z runs into the room
let ex = 750, ey = 560, far = 1700
const cam = (x, y, f) => { ex = x; ey = y; far = f }
const V = (x, y, z = 0) => { const k = far / (far + z); return [ex + (x - ex) * k, ey + (y - ey) * k] }
const face = (c, ...p) => r(c, P(p.map(q => V(...q))))
const seg = (w, ...p) => ink(L(p.map(q => V(...q))), w)
// A flat drawing laid on any plane: map(u, v) gives the page point.
const W = (map, sh) => sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(...map(v[i], v[i + 1])); return q })
// A box standing on height y, (x, z) its middle, turned about its own axis. cs = front, side, top. Returns maps of its faces (u right, v down).
function box(x, y, z, w, h, d, cs, turn = 0, w0) {
  const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), G = (a, b, q) => V(x + a * c - b * s, y - q, z + a * s + b * c)
  const m = { front: (u, v) => G(-w / 2 + u, -d / 2, h - v), right: (u, v) => G(w / 2, -d / 2 + u, h - v), left: (u, v) => G(-w / 2, d / 2 - u, h - v), top: (u, v) => G(-w / 2 + u, d / 2 - v, h) }
  for (const [k, a, b, q] of [['left', d, h, 1], ['right', d, h, 1], ['front', w, h, 0], ['top', w, d, 2]]) {
    const p = [m[k](0, 0), m[k](a, 0), m[k](a, b), m[k](0, b)], area = p.reduce((t, [e, f], i) => t + e * p[(i + 1) % 4][1] - p[(i + 1) % 4][0] * f, 0)
    if (area > 60 && cs[q]) w0 ? r(cs[q], P(p), w0) : r(cs[q], P(p))
  }
  return m
}
// A level circle in the room.
const ring = (x, y, z, q, qz = q) => W((u, v) => V(x + u, y, z + v), E(0, 0, q, qz))
// ---- outlines and marks
const hole = (sh, axis) => F(sh, axis)                         // a symmetric shape the other way round: a hole when joined to a larger one
const plus = (...s) => s.flat()
const panes = (x, y, w, h, cols, rows, edge = 22, bar = 12) => { const a = (w - 2 * edge - (cols - 1) * bar) / cols, b = (h - 2 * edge - (rows - 1) * bar) / rows, out = [Q(x, y, w, h)]; each(cols, i => each(rows, j => { const u = x + edge + i * (a + bar); out.push(hole(Q(u, y + edge + j * (b + bar), a, b), u + a / 2)) })); return out.flat() }
const pt = t => t.trim().split(/\s+/).map(q => { const p = q.replace('!', '').split(',').map(Number); p.corner = q.endsWith('!'); return p })
const say = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1) + (q.corner ? '!' : '')).join(' ')
// A vessel: `t` its right side from rim to foot (corners allowed), e the roundness of rim and foot as seen from above.
const VES = (t, e = .16) => { const p = pt(t); p[0].corner = p.at(-1).corner = true; const [a] = p, b = p.at(-1), l = [...p].reverse().map(q => { const n = [-q[0], q[1]]; n.corner = q.corner; return n }); return [...O(say(p)), ['C', b[0] * .9, b[1] + b[0] * e * 1.3, -b[0] * .9, b[1] + b[0] * e * 1.3, -b[0], b[1]], ...O(say(l)).slice(1), ['C', -a[0] * .9, a[1] - a[0] * e * 1.3, a[0] * .9, a[1] - a[0] * e * 1.3, a[0], a[1]], ['Z']] }
const vessel = (c, t, e = .16, mouth = c, lip = 0) => { r(c, VES(t, e)); const [a] = pt(t); if (mouth) { r(mouth, E(0, a[1], a[0], a[0] * e)); if (lip) ink(E(0, a[1], a[0] - lip, (a[0] - lip) * e), 4) } }
const bow = (x0, x1, y, sag, w = 4) => ink(O([[x0, y], [(x0 + x1) / 2, y + sag], [x1, y]]), w)
// Small open sprigs on a wall: they never close an area.
const paper = (x0, y0, x1, y1, dx, dy, f, w = 4) => { const n = Math.ceil((y1 - y0) / dy); each(n, j => { for (let x = x0 + (j % 2) * dx / 2; x < x1; x += dx) f(x, y0 + j * dy, j) }) }
const sprout = (x, y, k = 1, w = 4) => ink(plus(O([[x, y + 26 * k], [x + 3 * k, y], [x, y - 24 * k]]), O([[x + 2 * k, y + 8 * k], [x + 12 * k, y - 6 * k], [x + 24 * k, y - 8 * k]]), O([[x + 2 * k, y + 14 * k], [x - 10 * k, y + 2 * k], [x - 22 * k, y + 1 * k]])), w)
const spark = (x, y, k = 1, w = 4) => ink(plus(...[0, 60, 120, 180, 240, 300].map(a => L([pol(x, y, 6 * k, a), pol(x, y, 17 * k, a)]))), w)
// ---- leaves and plants
const monstera = (x, y, a, k, c = 'G') => at('mon', x, y, k, a, () => { r(c, B('0,0! 34,26 84,14 112,-28! 66,-40! 118,-52! 124,-96! 64,-82! 118,-114! 104,-154! 52,-122! 90,-170! 56,-204 0,-232! -56,-204 -90,-170! -52,-122! -104,-154! -118,-114! -64,-82! -124,-96! -118,-52! -66,-40! -112,-28! -84,14 -34,26')); ink(O('0,0 4,-90 0,-196'), 4); pairInk(L('6,-30 48,-20'), 3); pairInk(L('6,-70 44,-62'), 3); pairInk(L('5,-110 38,-100'), 3) })
// One frond as a single outline of leaflets along the points.
function FROND(t, n, l, lean = 38) {
  const side = q => Array.from({ length: n }, (_, i) => { const u = (i + .15) / n, s = l * Math.sin(Math.PI * Math.min(1, .22 + u * .8)) ** .8 * (1 - u * .35), A = along(t, u), Z = along(t, Math.min(1, (i + 1) / n)), a = Math.atan2(A.t[1], A.t[0]) * 180 / Math.PI + q * (90 - lean); const e = pol(A.p[0], A.p[1], s, a), m1 = pol(A.p[0], A.p[1], s * .55, a + q * 16), m2 = pol(Z.p[0], Z.p[1], s * .35, a - q * 6); return { a: A.p, e, m1, m2, z: Z.p } })
  const R = side(1), G = side(-1), out = [['M', ...along(t, 0).p]]
  for (const f of R) out.push(['L', ...f.a], ['C', ...f.m1, ...f.e, ...f.e], ['C', ...f.e, ...f.m2, ...f.z])
  for (const f of G.reverse()) out.push(['L', ...f.z], ['C', ...f.m2, ...f.e, ...f.e], ['C', ...f.e, ...f.m1, ...f.a])
  return [...out, ['Z']]
}
const frond = (c, t, n, l, w = 4) => { r(c, FROND(t, n, l), w); ink(O(t), w) }
const heart = (c, x, y, a, l, vein = true) => at('heart', x, y, l / 100, a, () => { r(c, B('0,0! 34,-26 50,10 28,58 0,100! -28,58 -50,10 -34,-26')); if (vein) ink(O('0,8 3,40 0,76'), 4) })
// Blades of a snake plant or an iris: long, slightly bent.
const blade = (c, x, y, a, l, w, bend = 0, mid = true) => at('blade', x, y, 1, a, () => { r(c, B([`${-w * .3},0!`, `${-w * .55 + bend * .3},${-l * .45}`, `${bend},${-l}!`, `${w * .5 + bend * .3},${-l * .45}`, `${w * .3},0!`].join(' '))); if (mid) ink(O([[0, -l * .08], [bend * .32, -l * .45], [bend * .84, -l * .84]]), 4) })
// ---- things of a home
// A cushion with piped corners; draw(…) is its pattern, cut to its outline.
const PAD = B('-50,-46! -20,-41 20,-41 50,-46! 45,-20 45,20 50,46! 20,42 -20,42 -50,46! -45,20 -45,-20')
const pillow = (x, y, w, h, a, c, draw) => at('pillow', x, y, [w / 100, h / 100], a, () => { r(c, PAD); if (draw) { within(PAD, draw); ink(PAD, 6) } pairInk(O('-46,-42 -38,-34 -34,-24'), 4) })
// A row of books: list of [width, height, color, mark]; mark 0 plain, 1 two bands, 2 a label, 3 a lozenge, '/' in front leans it.
const row = (x, y, list) => at('books', x, y, 1, 0, () => { let q = 0; for (const [w, h, c, v = 0, lean = 0] of list) at('book', q, 0, 1, 0, () => { const go = () => { r(c, Q(0, -h, w, h)); const a = 9, b = w - 9; if (v === 1) ink(plus(L([[a, -h + 24], [b, -h + 24]]), L([[a, -h + 36], [b, -h + 36]]), L([[a, -26], [b, -26]])), 4); if (v === 2) ink(Q(a + 1, -h * .74, w - 20, h * .28), 4); if (v === 3) { ink(L([[a, -h + 26], [b, -h + 26]]), 4); ink(L([[a, -30], [b, -30]]), 4); ink(NG(w / 2, -h * .52, w * .2, 4), 4) } if (v === 4) each(4, i => ink(L([[a, -h * (.2 + i * .2)], [b, -h * (.2 + i * .2)]]), 4)) }; if (lean) at('lean', h * Math.sin(lean * Math.PI / 180), 0, 1, lean * -1, () => go()); else go(); q += w + (lean ? h * Math.sin(lean * Math.PI / 180) * 1.02 + w * (1 / Math.cos(lean * Math.PI / 180) - 1) : 0) }) })
const mug = (x, y, k, c = 'R', c2 = 'B') => at('mug', x, y, k, 0, () => { const h = B('56,-118! 98,-130 128,-104 122,-56 94,-30 46,-24! 52,-52! 80,-56 94,-76 94,-94 82,-102 58,-92!'); k > .9 ? r(c, h) : ink(h, line4); r(c, VES('66,-142! 64,-60 58,-14 46,0!', .22)); k > .8 ? r(c2, E(0, -142, 66, 17)) : ink(E(0, -142, 66, 17), 5); ink(O('-50,-94 -47,-50 -42,-20'), 4) })
const line4 = 5
const puff = (x, y, k = 1, w = 5) => at('puff', x, y, k, 0, () => { ink(O('-24,0 -40,-34 -14,-64 -30,-104 -18,-124'), w); ink(O('16,-6 2,-40 28,-72 12,-116 26,-140'), w) })
const sleeper = (x, y, k, c = 'O', c2 = 'S') => at('sleeper', x, y, k, 0, () => {
  r(c, B('-168,-34 -160,-96 -96,-142 0,-160 96,-140 158,-84 160,-28 110,2 0,8 -110,6'))
  ink(O('20,-138 84,-122 116,-74 96,-26 60,-14'), 5); ticks('-10,-158 60,-150 118,-124 152,-82', 7, 34, 82, 5)
  r(c, B('156,-66! 176,-24 140,18 60,30 -40,30 -104,14! -118,-2 -108,-18 -90,-22! -30,-10 60,-12 116,-28')); r(c2, B('-60,28 -104,16 -120,-2 -108,-20 -86,-22! -66,-16!  -74,4 -58,29!'))
  r(c, B('-166,-52 -160,-86! -172,-146! -134,-122 -112,-126 -90,-122! -50,-148! -48,-88 -38,-52 -56,-18 -102,-2 -148,-16'))
  r(c2, B('-128,-34 -104,-50 -80,-38 -76,-20 -100,-10 -122,-16')); r('P', B('-114,-50! -92,-52! -102,-38!'))
  ink(O('-150,-66 -138,-56 -122,-62'), 6); ink(O('-86,-66 -72,-60 -60,-72'), 6); ink(O('-102,-38 -102,-30 -112,-24'), 4); ink(O('-102,-30 -94,-24 -88,-28'), 4)
  ink(L('-134,-32 -176,-28'), 4); ink(L('-132,-24 -170,-12'), 4); ink(L('-74,-36 -34,-42'), 4); ink(L('-76,-28 -36,-26'), 4); ink(L('-112,-112 -110,-94'), 5); ink(L('-100,-114 -100,-92'), 5); ink(L('-124,-110 -120,-96'), 5)
})
// A closed outline of round lumps between the points (clockwise): foam, clouds, bushes, heads of hydrangea.
const LOBES = (t, q = .62) => { const p = pt(t), e = q < .5 ? .2 : .02, out = [['M', p[0][0], p[0][1]]]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1]; out.push(['C', a[0] + x * e + y * q, a[1] + y * e - x * q, b[0] - x * e + y * q, b[1] - y * e - x * q, b[0], b[1]]) }); return [...out, ['Z']] }
// A symmetric outline from its right half, top to bottom.
const SYM = t => { const p = pt(t), l = [...p].reverse().map(q => { const n = [-q[0], q[1]]; n.corner = q.corner; return n }); if (p[0][0]) { p[0].corner = true; l.at(-1).corner = true } if (p.at(-1)[0]) { p.at(-1).corner = true; l[0].corner = true } const all = p.at(-1)[0] ? [...p, ...l] : [...p, ...l.slice(1)]; if (!p[0][0]) all.pop(); return B(say(all)) }
const symInk = (t, w = 4) => { ink(O(t), w); ink(F(O(t)), w) }
// A small part: an area with its line drawn once more, so the line stays where the area is too small to be colored on its own.
const bit = (c, sh, w = 5) => { r(c, sh, w); ink(sh, w) }
const trio = (x, y, k = 1) => { dot(x, y - 9 * k, 5 * k); dot(x - 10 * k, y + 8 * k, 5 * k); dot(x + 10 * k, y + 8 * k, 5 * k) }
const curl = (x, y, k = 1, w = 4) => ink(plus(O([[x, y + 30 * k], [x - 4 * k, y], [x - 24 * k, y - 16 * k], [x - 32 * k, y + 2 * k], [x - 20 * k, y + 6 * k]]), O([[x + 2 * k, y + 20 * k], [x + 8 * k, y - 10 * k], [x + 30 * k, y - 22 * k], [x + 36 * k, y - 4 * k], [x + 24 * k, y - 2 * k]])), w)
const ROUND = (x, y, q, n, b = .62, t = 0) => LOBES(say(Array.from({ length: n }, (_, i) => pol(x, y, q, t + i * 360 / n))), b)
// Basket work: groups of three strokes, lying and standing by turns; cut it to a shape with within().
const weave = (x, y, w, h, q = 46, k = 4) => each(Math.ceil(h / q), j => each(Math.ceil(w / q), i => { const u = x + i * q + 8, v = y + j * q + 8, l = q - 15; ink((i + j) % 2 ? plus(...[0, .5, 1].map(t => L([[u, v + t * l], [u + l, v + t * l]]))) : plus(...[0, .5, 1].map(t => L([[u + t * l, v], [u + t * l, v + l]]))), k) }))
// A large smooth leaf with its midrib and side veins (none of them reaches the edge).
const broad = (c, x, y, a, l, w, n = 5, bend = 0) => at('broad', x, y, 1, a, () => { r(c, B(`0,0! ${l * .12},${-w * .2} ${l * .42},${-w * .5 + bend * .5} ${l * .78},${-w * .3 + bend * .9} ${l},${bend}! ${l * .8},${w * .24 + bend * .9} ${l * .46},${w * .5 + bend * .5} ${l * .14},${w * .24}`)); ink(O([[l * .04, 0], [l * .45, bend * .4], [l * .88, bend * .92]]), 5); each(n, i => { const u = .2 + i * .56 / (n - 1 || 1), m = [l * u, bend * u * .8], q = w * .3 * Math.sin(Math.PI * Math.min(1, u + .12)); for (const s of [-1, 1]) ink(O([[m[0] + 4, m[1] + s * 6], [m[0] + q * .5, m[1] + s * q * .75], [m[0] + q * 1.0, m[1] + s * q]]), 4) }) })
const move1 = (sh, x, y = 0) => sh.map(([o, ...v]) => [o, ...v.map((q, i) => q + (i % 2 ? y : x))])
const daisyInk = (x, y, q, n = 6) => { each(n, i => ink(PET(x, y, i * 360 / n - 90, q * .3, q, q * .55, .6), 3.5)) }
// Turn by a degrees, then shift.
const move2 = (sh, x, y, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return W((u, v) => [x + u * c - v * s, y + u * s + v * c], sh) }
// A round slab seen from a little above: rim at y, h thick.
const slab = (c, top, x, y, rx, ry, h) => { r(c, [['M', x - rx, y], ['L', x - rx, y + h], ['C', x - rx, y + h + ry * .5523, x - rx * .5523, y + h + ry, x, y + h + ry], ['C', x + rx * .5523, y + h + ry, x + rx, y + h + ry * .5523, x + rx, y + h], ['L', x + rx, y], ['Z']]); r(top, E(x, y, rx, ry)) }
const APPLE = (x, y, q) => B([[0, -.8], [.5, -1.02], [1, -.56], [.9, .3], [.4, .96], [0, .84], [-.4, .96], [-.9, .3], [-1, -.56], [-.5, -1.02]].map(([u, v], i) => `${x + u * q},${y + v * q}${i ? '' : '!'}`).join(' '))
// Wallpaper that stops at the things before it: no motif whose middle lies in one of the boxes [x0, y0, x1, y1].
const off = (boxes, f) => (x, y, j) => boxes.some(([a, b, c, e]) => x > a && x < c && y > b && y < e) || f(x, y, j)
// ---- wallpapers of closed shapes, laid over the whole wall before anything stands in front of it
const tulipInk = (x, y, k = 1, w = 4) => at('tl', x, y, k, 0, () => { ink(B('-17,-30! -8,-18 0,-34! 8,-18 17,-30! 20,-6 0,6 -20,-6'), w); ink(L('0,6 0,40'), w); ink(B('0,38! 4,18 24,8! 22,30'), w); ink(B('0,38! -4,18 -24,8! -22,30'), w) })
const papered = (x0, y0, x1, y1, dx, dy, f) => within(Q(x0, y0, x1 - x0, y1 - y0), () => paper(x0 + dx / 2, y0 + dy / 2, x1 + dx, y1 + dy, dx, dy, f))
const striped = (c, x0, y0, x1, y1, step, w) => { for (let x = x0; x < x1; x += step) r(c, Q(x, y0, w, y1 - y0), 4) }
// A symmetric outline from exact curves: start on the axis, then [x1,y1,x2,y2,x,y] down the right side to the axis again.
const HALF = (y0, cs) => { const out = [['M', 0, y0], ...cs.map(c => ['C', ...c])]; let p = [0, y0]; const back = []; for (const c of cs) { back.unshift(['C', -c[2], c[3], -c[0], c[1], -p[0], p[1]]); p = c.slice(4) } return [...out, ...back, ['Z']] }
// A spiral about (x, y) from radius q0 to q1, from angle a over `turn` degrees.
const SPIRAL = (x, y, q0, q1, a, turn, n = 24) => Array.from({ length: n + 1 }, (_, i) => pol(x, y, q0 * (q1 / q0) ** (i / n), a + turn * i / n))
const quatre = (x, y, k = 1, w = 4) => { ink(ROUND(x, y, 15 * k, 4, .62, 45), w); ink(E(x, y, 5 * k), w) }
// A cat asleep, curled round, its chin on its tail; it lies on y = 0, about 520 wide.
const curled = (x, y, k, c = 'O', c2 = 'S') => at('curled', x, y, k, 0, () => {
  bold(() => {
    r(c, B('-120,-120 -60,-186 30,-222 120,-216 200,-168 244,-96 246,-30 214,0! -190,0! -200,-60'))
    r(c, B('246,-62! 244,-8 170,14 40,16 -90,16 -196,16 -240,2 -238,-26 -200,-38 -90,-30 40,-30 130,-38 176,-66!'))
    at('head', -140, -92, 1.06, -7, () => r(c, B('-86,-8 -84,-46 -76,-112! -52,-98 -32,-72 0,-76 32,-72 52,-98 76,-112! 84,-46 86,-8 70,32 36,54 0,58 -36,54 -70,32')))
  }, 5)
  ink(O('60,-44 46,-92 72,-142 124,-152 166,-128'), 5)
  for (const t of ['0,-212 4,-184 -8,-160', '46,-222 54,-192 46,-168', '96,-220 104,-192 100,-172', '146,-204 150,-180 142,-164', '192,-172 188,-152 176,-140', '224,-128 212,-112 198,-104']) ink(O(t), 5)
  for (const t of ['-190,-36 -182,-10 -188,14', '-150,-32 -142,-8 -148,14', '-20,-28 -12,-6 -18,14', '30,-28 38,-6 32,14', '80,-32 90,-8 84,14']) ink(O(t), 5)
  at('face', -140, -92, 1.06, -7, () => {
    for (const s of [0, 1]) { const e = B('-66,-88! -46,-74 -40,-62! -62,-46 -68,-60'); bit(c2, s ? F(e) : e, 4) } r(c2, B('0,2 22,8 38,24 28,44 0,50 -28,44 -38,24 -22,8'), 4)
    pairInk(O('20,-14 34,-4 50,-8 58,-18'), 6); ink(B('-10,8! 0,6 10,8! 0,20!'), 4, true); ink(O('0,20 -4,32 -18,32'), 4); ink(O('0,20 4,32 18,32'), 4)
    ink(L('0,-72 0,-44'), 5); pairInk(L('16,-70 13,-48'), 5); pairInk(L('46,22 92,16'), 4); pairInk(L('46,32 90,36'), 4) })
})
const wool = (c, x, y, q, a = 0) => at('ball', x, y, q / 50, a, () => { r(c, E(0, 0, 50)); for (const t of ['-36,-34 -8,-14 14,14 22,45', '-12,-48 14,-24 34,4 42,27', '-48,-10 -26,8 -8,30 -4,49', '14,-48 -4,-36 -16,-20']) ink(O(t), 5) })
const threeLeaf = (x, y, k = 1, w = 4) => at('tw', x, y, k, 0, () => { ink(PET(0, 6, -90, 2, 46, 24, .5), w); ink(PET(0, 12, -158, 4, 34, 17, .5), w); ink(PET(0, 12, -22, 4, 34, 17, .5), w); ink(L('0,6 0,34'), w) })
const heartInk = (x, y, k = 1, w = 4) => at('hk', x, y, k, 0, () => ink(B('0,20! -20,2 -16,-15 0,-6! 16,-15 20,2'), w))
export default [
scene('readingnook', 'Reading Nook', () => {
  bg('M'); cam(750, 420, 1900)
  pen(4, () => { paper(560, 60, 1500, 1130, 150, 105, (x, y) => sprout(x, y, .95, 3.5)) })
  // the bookcase
  pen(5, () => { r('B', Q(-10, 40, 520, 1130)); r('B', B('-10,-10! 540,-10! 530,20 500,40 500,58! -10,58!')); each(3, j => r('S', Q(-10, 92 + j * 268, 476, 234))); r('O', Q(-10, 920, 476, 220)); r('O', Q(12, 944, 432, 172)); r('Y', E(418, 1030, 14)) })
  pen(4, () => {
    row(6, 326, [[50, 190, 'R', 1], [62, 160, 'U', 2], [44, 204, 'G', 3], [56, 176, 'Y', 1, 0], [48, 186, 'L', 4, 14]])
    at('jug', 398, 326, .82, 0, () => { vessel('K', '30,-150! 24,-124 62,-70 52,-16 34,0!', .2, 'U'); ink(O('-46,-84 -16,-74 16,-74 46,-84'), 4); ink(O('-54,-60 -18,-48 18,-48 54,-60'), 4) })
    r('Y', Q(14, 552, 170, 42)); r('L', Q(26, 514, 146, 38)); r('R', Q(20, 476, 156, 38)); ink(L('44,552 44,594'), 4); ink(L('150,514 150,552'), 4)
    row(214, 594, [[54, 200, 'G', 2], [44, 172, 'O', 1], [60, 188, 'U', 3], [48, 206, 'R', 4]])
    row(8, 862, [[60, 198, 'L', 3], [46, 170, 'Y', 1], [52, 190, 'R', 2]]); at('ivy', 326, 862, 1, 0, () => { each(6, i => leaf([-34, 30, -10, 16, -50, 0][i], [-84, -84, -84, -84, -80, -80][i], [-164, -20, -122, -58, 146, -90][i], [118, 112, 128, 124, 84, 142][i], 58, i % 2 ? 'M' : 'G')); r('O', VES('60,-88! 54,-60 42,0!', .16)) })
  })
  // the picture
  pen(4, () => { r('B', E(1290, 250, 142, 176)); r('S', E(1290, 250, 112, 146)); within(E(1290, 250, 112, 146), () => { r('K', Q(1170, 90, 240, 170)); r('G', B('1170,260! 1220,206 1270,244 1330,190 1412,250! 1412,410! 1170,410!')); r('U', B('1300,400! 1262,340 1330,300 1290,262! 1306,262! 1366,300 1320,350 1390,400!')) }); ink(E(1290, 250, 112, 146), 4) })
  // floor and rug
  r('S', Q(-10, 1170, 1520, 340), 5); each(9, i => seg(4, [-900 + i * 412, 1500, 0], [-900 + i * 412, 1500, 700])); r('B', Q(-10, 1128, 1520, 42), 5)
  r('U', E(790, 1340, 690, 138), 5); r('S', E(790, 1336, 600, 112), 4); r('R', E(790, 1332, 520, 90), 4)
  each(44, i => { const a = i * 360 / 44; if (a > 6 && a < 174) ink(L([[790 + 692 * Math.cos(a * Math.PI / 180), 1340 + 140 * Math.sin(a * Math.PI / 180)], [790 + 724 * Math.cos(a * Math.PI / 180), 1348 + 158 * Math.sin(a * Math.PI / 180)]]), 4) })
  // the wing chair
  at('chair', 770, 1330, 1.14, 0, () => {
    bold(() => {
      for (const s of [-1, 1]) at('leg', 0, 0, [s, 1], 0, () => r('B', B('232,-96! 292,-96! 282,-50 262,-14 270,0! 236,0! 238,-40')))
      r('U', B('-262,-330! -304,-520 -312,-660 -272,-742 -204,-752 -168,-790 -90,-822 0,-832 90,-822 168,-790 204,-752 272,-742 312,-660 304,-520 262,-330!'))
      r('K', B('-196,-330! -214,-520 -204,-690 -140,-756 0,-782 140,-756 204,-690 214,-520 196,-330!'))
      r('U', Q(-262, -210, 524, 118))
      r('K', B('-204,-320! -190,-396 0,-404 190,-396 204,-320!')); r('K', RR(-216, -330, 432, 124, 44))
      for (const s of [-1, 1]) at('arm', 0, 0, [s, 1], 0, () => { r('U', B('206,-404! 226,-500 262,-560 316,-556 352,-470 356,-416!')); r('U', B('214,-92! 218,-240 208,-350 222,-420 282,-448 344,-424 362,-364 340,-310 330,-240 334,-92!')); ink(O('240,-352 262,-390 304,-388 322,-354 300,-330 278,-344 288,-362'), 5); ink(O('240,-118 242,-220 236,-290'), 4); ink(O('310,-118 308,-220 318,-290'), 4) })
    }, 5)
    // buttons and the folds between them
    for (const [y, n] of [[-690, 3], [-590, 4], [-490, 3]]) each(n, i => { const x = (i - (n - 1) / 2) * 104; dot(x, y, 8, 7); for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) ink(O([[x + u * 13, y + v * 13], [x + u * 27, y + v * 32], [x + u * 40, y + v * 38]]), 4) })
    each(9, i => ink(L([[-216 + i * 54, -190], [-216 + i * 54, -112]]), 4))
    ink(O('-196,-306 0,-298 196,-306'), 4)
    sleeper(6, -340, 1.12, 'O', 'S')
  })
  // the table with the lamp
  at('table', 1290, 1390, 1, 0, () => {
    bold(() => { for (const t of ['-10,-140 -60,-70 -118,-4', '10,-140 60,-70 118,-4']) r('B', T(t, [18, 16, 12])); r('B', B('-26,-430! 26,-430! 20,-330 38,-260 22,-200 30,-120! -30,-120! -22,-200 -38,-260 -20,-330')); r('O', E(0, -440, 184, 44)); r('B', B('-184,-440! -120,-399 0,-394 120,-399 184,-440! 180,-412 110,-374 0,-366 -110,-374 -180,-412')) }, 4)
    at('foot', 14, 0, 1, 0, () => r('L', B('14,-466! 20,-500 -14,-560 0,-620 22,-640! 58,-640! 80,-620 94,-560 60,-500 66,-466! 40,-460'))); ink(O('16,-590 54,-576 92,-590'), 4)
    at('shade', 14, 0, 1, 0, () => { r('Y', B('-22,-850! 102,-850! 122,-740 176,-640! 40,-616 -96,-640! -42,-740')); each(4, i => ink(O([[-2 + i * 28, -838], [-14 + i * 36, -740], [-54 + i * 62, -650 + (i % 3 ? 14 : 8)]]), 4)) })
    mug(-104, -428, .82, 'R', 'B')
  })
  // the books in front
  at('stack', 236, 1428, 1, -2, () => { bold(() => { r('G', B('-150,0! -150,-56! 150,-56! 150,0!')); r('S', B('-128,-110! 128,-110! 118,-84 128,-58! -128,-58! -146,-84')); r('R', B('128,-116! 128,-104! -120,-104 -136,-84 -120,-64 128,-64! 128,-52! -130,-52 -154,-84 -130,-116')) }, 4); ink(L('-112,-44 -112,-12'), 4); ink(L('112,-44 112,-12'), 4); ink(L('-104,-92 110,-92'), 3); ink(L('-108,-78 114,-78'), 3) })
}),
scene('sundaykitchen', 'Sunday Kitchen', () => {
  cam(750, 440, 1500); const z = 1000, fl = 1500, ct = 900
  bg('S', 5)
  pen(4, () => {
    face('S', [-250, -200, z], [1750, -200, z], [1750, fl, z], [-250, fl, z]); face('Y', [-250, -200, -400], [1750, -200, -400], [1750, -200, z], [-250, -200, z])
    face('M', [-250, -200, z], [-250, -200, -400], [-250, fl, -400], [-250, fl, z]); face('M', [1750, -200, z], [1750, -200, -400], [1750, fl, -400], [1750, fl, z])
    face('S', [-250, fl, z], [1750, fl, z], [1750, fl, -400], [-250, fl, -400])
    each(3, j => each(6, i => { const a = 100 + i * 216.7, b = a + 216.7, q = 440 - j * 250; face((i + j) % 2 ? 'S' : 'R', [a, fl, q], [b, fl, q], [b, fl, q - 250], [a, fl, q - 250]) }))
    // tiles behind the counter
    face('S', [100, 560, z], [1400, 560, z], [1400, ct, z], [100, ct, z]); each(2, j => each(12, i => { const a = 100 + i * 108.4, u = 560 + j * 150; face((i + j) % 2 ? 'K' : 'S', [a, u, z], [a + 108.4, u, z], [a + 108.4, u + 150, z], [a, u + 150, z]) }))
  })
  // window above the sink
  pen(5, () => { const [a, b] = V(270, -120, z), [c, e] = V(800, 520, z), w = c - a, h = e - b
    within(Q(a, b, w, h), () => { r('K', Q(a, b, w, h)); r('Y', E(a + w * .74, b + h * .34, 30)); r('G', B(`${a - 10},${b + h * .8}! ${a + w * .3},${b + h * .56} ${a + w * .62},${b + h * .74} ${c + 10},${b + h * .58}! ${c + 10},${e + 9}! ${a - 10},${e + 9}!`)); r('M', LOBES(`${a + 30},${e + 20} ${a + 24},${e - 60} ${a + 66},${e - 96} ${a + 108},${e - 60} ${a + 104},${e + 20}`, .5)) })
    r('B', plus(Q(a - 34, b - 30, w + 68, h + 64), hole(Q(a, b, w / 2 - 6, h), a + w / 4 - 3), hole(Q(a + w / 2 + 6, b, w / 2 - 6, h), a + w * .75 + 3)))
     r('R', B([`${a - 40},${b - 36}!`, `${c + 40},${b - 36}!`, `${c + 34},${b + 60}!`, ...[5, 4, 3, 2, 1, 0].flatMap(i => [`${a - 34 + (i + .5) * (w + 68) / 6},${b + 84}`, `${a - 34 + i * (w + 68) / 6},${b + 60}!`])].join(' '))); each(5, i => ink(L([[a - 34 + (i + 1) * (w + 68) / 6, b - 20], [a - 34 + (i + 1) * (w + 68) / 6, b + 44]]), 4)) })
  // hood, range, sink cupboard
  pen(5, () => {
    { const p = (x, y, q) => V(x, y, q); r('E', P([p(960, -200, 960), p(1120, -200, 960), p(1120, 160, 960), p(1250, 400, 860), p(830, 400, 860), p(960, 160, 960)])); r('Y', P([p(830, 400, 860), p(1250, 400, 860), p(1250, 470, 860), p(830, 470, 860)])) }
    const base = box(465, fl, 850, 730, 560, 300, ['K', 'K', 0]); each(3, i => { r('S', W(base.front, Q(28 + i * 234, 84, 206, 440)), 5); const p = base.front(i === 1 ? 292 : 204 + i * 234, 200); dot(p[0], p[1], 7) })
    const right = box(1330, fl, 850, 140, 560, 300, ['K', 'K', 0]); r('S', W(right.front, Q(24, 84, 92, 440)), 5)
    const st = box(1045, fl, 830, 420, 600, 340, ['R', 'R', 'E']); r('E', W(st.front, RR(44, 190, 332, 230, 26)), 5); r('S', W(st.front, RR(84, 230, 252, 140, 18)), 5); ink(W(st.front, L('60,160 360,160')), 8); each(4, i => { const p = st.front(72 + i * 92, 70); bit('Y', E(p[0], p[1], 17), 5) }); r('R', W(st.front, Q(44, 456, 332, 100)), 5)
    const top = box(462, ct + 40, 850, 746, 40, 320, ['B', 'B', 'O']); box(1328, ct + 40, 850, 146, 40, 320, ['B', 'B', 'O'])
    r('E', W(top.front, P([[210, -6], [550, -6], [550, 40], [530, 96], [230, 96], [210, 40]])), 5)
    { const [x, y] = V(470, ct, 940); bit('E', T([[x, y], [x, y - 60], [x + 16, y - 92], [x + 46, y - 92], [x + 58, y - 62]], [11, 11, 11, 11, 13]), 5); ink(L([[x - 34, y - 8], [x + 34, y - 8]]), 10) }
  })
  // kettle and pot on the range
  at('kettle', ...V(955, ct, 790), .74, 0, () => { bold(() => { r('Y', B('64,-60! 128,-116! 150,-100! 84,-20!')); r('Y', B('-84,0! -100,-60 -66,-116 0,-132 66,-116 100,-60 84,0!')) }, 2); ink(O('-60,-124 -56,-196 0,-216 56,-196 60,-124'), 9); ink(E(0, -142, 13), 5); ink(O('-60,-84 0,-70 60,-84'), 4) })
  at('stew', ...V(1150, ct, 790), .82, 0, () => { bold(() => { r('U', VES('92,-108! 92,-50 84,0!', .12)); r('U', B('-100,-108! -90,-132 -40,-152 40,-152 90,-132 100,-108! 0,-98')) }, 2); ink(E(0, -166, 14, 11), 5); ink(O('-94,-84 -122,-82 -122,-58 -92,-56'), 7); ink(O('94,-84 122,-82 122,-58 92,-56'), 7); puff(30, -186, .9) })
  // counters and cupboards along both sides
  for (const s of [-1, 1]) {
    const X = q => 750 + s * q, X0 = X(1000), X1 = X(650), n = s < 0 ? 'left' : 'right'
    face('K', [X1, fl, 690], [X1, ct + 40, 690], [X1, ct + 40, -300], [X1, fl, -300]); each(4, i => { const a = 670 - i * 200, b = a - 170; face('S', [X1, ct + 80, a], [X1, ct + 80, b], [X1, fl - 40, b], [X1, fl - 40, a]); const p = V(X1, ct + 150, i % 2 ? a - 26 : b + 26); dot(p[0], p[1], 7, 9) })
    face('B', [X1 - s * 14, ct, 690], [X1 - s * 14, ct + 40, 690], [X1 - s * 14, ct + 40, -300], [X1 - s * 14, ct, -300]); face('O', [X0, ct, z], [X1 - s * 14, ct, 690], [X1 - s * 14, ct, -300], [X0, ct, -300])
  }
  // left: a wall cupboard; right: two open shelves
  face('K', [40, -90, z], [40, -90, -300], [40, 420, -300], [40, 420, z]); face('B', [-250, 420, z], [40, 420, z], [40, 420, -300], [-250, 420, -300]); each(4, i => { const a = 960 - i * 270, b = a - 230; face('S', [40, -50, a], [40, -50, b], [40, 380, b], [40, 380, a]); const [x, y] = V(40, 300, i % 2 ? a - 34 : b + 34); dot(x, y, 7, 9) })
  // open shelves on the back wall, a picture on the right one
  for (const y of [212, 392]) { r('B', Q(1094, y, 244, 36), 5); for (const x of [1130, 1302]) bit('B', B(`${x - 16},${y + 36}! ${x + 16},${y + 36}! ${x + 14},${y + 58} ${x},${y + 76}! ${x - 14},${y + 58}`), 5) }
  at('jug', 1158, 212, .74, 0, () => { bold(() => { r('G', B('38,-140! 92,-150 104,-84 78,-48 56,-40! 60,-66! 76,-82 78,-116 44,-114!')); r('G', VES('38,-160! 32,-124 64,-66 44,0!', .18)) }, 1); ink(O('-46,-74 0,-62 46,-74'), 4) })
  at('bowls', 1272, 212, .72, 0, () => { bold(() => { r('U', VES('74,-64! 64,-22 34,0!', .14)); r('Y', VES('68,-116! 56,-74 32,-56!', .14)) }, 1) })
  at('jar', 1156, 392, .74, 0, () => { bold(() => { r('O', RR(-52, -124, 104, 124, 22)); r('R', RR(-48, -156, 96, 38, 10)) }, 1); ink(RR(-32, -86, 64, 50, 8), 4) }); at('jar', 1270, 392, .74, 0, () => { bold(() => { r('M', RR(-48, -92, 96, 92, 20)); r('B', RR(-44, -124, 88, 38, 10)) }, 1); for (const [x, y] of [[-20, -56], [12, -62], [-4, -30], [24, -32]]) ink(E(x, y, 7), 4) })

  face('S', [-215, ct - 12, 690], [55, ct - 12, 690], [55, ct - 12, 330], [-215, ct - 12, 330]); face('B', [55, ct - 12, 690], [55, ct - 12, 330], [55, ct, 330], [55, ct, 690])
  at('bread', ...V(-84, ct - 12, 470), .78, 0, () => { r('O', B('-120,0! -132,-70 -84,-116 60,-116 116,-70 108,0! 0,10')); for (const x of [-60, -10, 40]) ink(O([[x - 12, -96], [x + 8, -72], [x + 6, -48]]), 5) })

  at('crock', ...V(1530, ct, 300), .95, 0, () => { for (const [a, l] of [[-116, 150], [-88, 180], [-58, 150]]) { ink(L([[0, -80], pol(0, -80, l - 34, a)]), 8); const p = pol(0, -80, l, a); bit('B', E(p[0], p[1], 24, 37, a + 90)) } r('S', VES('52,-104! 60,-50 48,0!', .2)) })
  // the breakfast table
  bold(() => {
    const T0 = 1130, a = 420, b = 1080, f = (u, v) => V(a + u, T0, 260 - v)
    for (const x of [484, 1016]) face('B', [x - 30, T0, -190], [x + 30, T0, -190], [x + 26, 1700, -190], [x - 26, 1700, -190])
    r('S', W(f, Q(0, 0, 660, 500))); const n = 8, m = 5; pen(4, () => each(m, j => each(n, i => { if ((i + j) % 2) r('R', W(f, Q(i * 660 / n, j * 100, 660 / n, 100))) })))
    r('S', B([...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const [x, y] = f(i * 660 / 8, 500); return `${x},${y}!` }), (p => `${p[0]},${p[1]}!`)(f(660, 500)), ...[7, 6, 5, 4, 3, 2, 1, 0].flatMap(i => { const u = f((i + 1) * 82.5, 500), v = f(i * 82.5, 500), q = `${(u[0] + v[0]) / 2},${u[1] + 116}`; return [`${u[0]},${u[1] + 72}!`, q] }), (p => `${p[0]},${p[1] + 72}!`)(f(0, 500))].join(' ')))
    each(8, i => { const [x, y] = f((i + .5) * 82.5, 500); ink(E(x, y + 56, 12), 4) })
  }, 5)
  at('cakes', ...V(735, 1130, 10), .98, 0, () => { bold(() => { r('K', E(0, -4, 168, 46)); each(4, i => r('O', B(`${-108 + i * 3},${-34 - i * 30} ${-90 + i * 3},${-8 - i * 30} 0,${4 - i * 30} ${90 - i * 3},${-8 - i * 30} ${108 - i * 3},${-34 - i * 30} 0,${-60 - i * 30}`))) }, 3); r('B', B('-98,-130 -60,-154 0,-160 60,-154 98,-130 88,-112 74,-104 70,-66 54,-62 48,-96 0,-92 -20,-90 -26,-48 -44,-46 -50,-94 -86,-112')); r('Y', P('-26,-142 10,-154 40,-136 4,-122')) })
  at('posy', ...V(536, 1130, 110), 1, 0, () => { for (const [x, y] of [[-70, -200], [0, -236], [66, -196]]) ink(L([[0, -100], [x, y]]), 5); leaf(-10, -120, -160, 90, 42, 'G'); leaf(10, -120, -20, 90, 42, 'G'); tulip(-74, -220, 44, 'P', 'P', -18); tulip(70, -214, 44, 'P', 'P', 18); tulip(0, -260, 48, 'Y', 'Y', 0); bold(() => r('U', VES('44,-128! 38,-100 66,-54 44,0!', .2)), 3); ink(O('-56,-64 0,-50 56,-64'), 4) })
  at('fruit', ...V(965, 1130, -20), .94, 0, () => { bold(() => { r('R', APPLE(-56, -98, 40)); r('R', APPLE(58, -98, 40)); r('G', APPLE(2, -112, 43)); r('K', VES('112,-84! 96,-24 46,0!', .16)) }, 3); for (const [x, y] of [[-56, -130], [58, -130], [2, -146]]) ink(O([[x, y], [x + 1, y - 10], [x + 8, y - 20]]), 6); ink(O('-80,-46 0,-30 80,-46'), 4) })
  at('napkin', ...V(550, 1130, -140), 1, 0, () => { r('S', E(0, 0, 100, 30)); ink(E(0, 0, 72, 20), 4) })
}),
scene('atticbedroom', 'Attic Bedroom', () => {
  // looking at the gable wall, z = 1000; the roof slopes down on both sides
  cam(750, 250, 1100); const z = 1000, top = -140, eave = 760
  bg('S', 4)
  pen(5, () => {
    face('O', [-260, 1500, z], [1760, 1500, z], [1760, 1500, -500], [-260, 1500, -500]); each(9, i => seg(4, [-90 + i * 210, 1500, z], [-90 + i * 210, 1500, -500]))
    face('S', [-260, eave, z], [750, top, z], [1760, eave, z], [1760, 1500, z], [-260, 1500, z])
    face('K', [-260, eave, z], [-260, eave, -700], [-260, 1500, -700], [-260, 1500, z]); face('K', [1760, eave, z], [1760, eave, -700], [1760, 1500, -700], [1760, 1500, z])
    face('L', [-260, eave, z], [750, top, z], [750, top, -900], [-260, eave, -900]); face('L', [1760, eave, z], [750, top, z], [750, top, -900], [1760, eave, -900])
    for (const s of [-1, 1]) for (const u of [.34, .67]) seg(4, [750 + s * 1010 * u, top + (eave - top) * u, z], [750 + s * 1010 * u, top + (eave - top) * u, -700])
    for (const s of [-1, 1]) for (const q of [860, 330]) face('B', [750, top, q], [750, top, q - 190], [750 + s * 1010, eave, q - 190], [750 + s * 1010, eave, q])
  })
  pen(5, () => { const y = 292; r('B', E(750, y, 156)); within(E(750, y, 124), () => { r('U', E(750, y, 124)); r('Y', B('728,212! 692,232 672,268 680,316 712,346 756,344! 726,326 710,286 712,246!')); r('Y', STAR(816, 254, 27)); r('Y', STAR(792, 336, 22)); r('G', B('610,390! 670,374 730,384 800,368 890,384! 880,440! 620,440!')) }); ink(E(750, y, 124), 5) })
  // night table with lamp, chest of drawers with flowers
  { const t = box(110, 1500, 800, 360, 400, 300, ['O', 'B', 'O'], 0, 5); each(2, j => { r('S', W(t.front, Q(50, 54 + j * 174, 260, 124)), 4); const p = t.front(180, 116 + j * 174); ink(E(p[0], p[1], 8), 5) }); at('lamp', ...t.top(180, 160), .86, 0, () => { r('M', VES('30,-120! 66,-78 66,-34 36,0!', .2)); r('Y', VES('62,-304! 134,-122!', .2)); each(3, i => ink(L([[-30 + i * 30, -290], [-62 + i * 62, -112 + (i === 1 ? 14 : 6)]]), 4)) }) }
  { const t = box(1420, 1500, 800, 420, 560, 300, ['M', 'G', 'M'], 0, 5); each(3, j => { r('S', W(t.front, Q(50, 48 + j * 170, 320, 124)), 4); for (const u of [120, 300]) { const p = t.front(u, 110 + j * 170); ink(E(p[0], p[1], 7), 5) } })
    at('vase', ...t.top(236, 150), 1.05, 0, () => { for (const [a, b] of [[-50, -136], [44, -140], [4, -166]]) ink(O([[0, -80], [a * .4, b * .72], [a, b]]), 5); leaf(-4, -90, -166, 66, 32, 'G'); leaf(4, -90, -12, 66, 32, 'G')
      r('P', ROUND(-54, -152, 31, 6), 5); ink(E(-54, -152, 9), 5); bit('Y', B('44,-138! 22,-160 26,-190! 40,-178 48,-194! 58,-178 72,-188! 74,-158 58,-140'), 5); bit('P', B('4,-160! -12,-178 4,-208! 20,-178'), 5); ink(O('4,-166 2,-180 6,-192'), 4); r('U', VES('26,-98! 46,-56 28,0!', .2)) }) }
  // the bed: its foot towards us
  const x0 = 360, x1 = 1140, bz = 990, fz = 260, H = 1180
  bold(() => {
    r('B', W((u, v) => V(u, v, bz), B('330,1500! 330,860 354,800! 332,770 354,736 390,746 406,794! 530,784 630,716 750,692 870,716 970,784 1094,794! 1110,746 1146,736 1168,770 1146,800! 1170,860 1170,1500!')))
    each(6, i => ink(W((u, v) => V(u, v, bz), L([[470 + i * 112, [812, 778, 736, 736, 778, 812][i]], [470 + i * 112, 1100]])), 4))
    for (const s of [-1, 1]) at('pillow', ...V(750 + s * 192, H - 66, 850), 1, s * 3, () => { r('S', B('-112,-64! -40,-80 40,-80 112,-64! 124,-20 116,42! 40,54 -40,54 -116,42! -124,-20')); ink(O('-104,-56 -88,-42 -84,-26'), 4); ink(O('104,-56 88,-42 84,-26'), 4); ink(O('-34,6 0,18 38,4'), 4) })
    r('R', W((u, v) => V(u, v, fz), B([`${x0 - 20},${H}!`, `${x1 + 20},${H}!`, `${x1 + 34},1330`, `${x1 + 36},1430!`, '960,1420', '850,1436', '740,1420', '620,1436', '500,1420', `${x0 - 36},1430!`, `${x0 - 34},1330`].join(' '))))
    face('S', [x0 - 20, H, 820], [x1 + 20, H, 820], [x1 + 20, H, 690], [x0 - 20, H, 690])
  }, 5)
  const n = 5, m = 3, dx = (x1 - x0 + 40) / n, zs = [690, 500, 370, fz], cs = 'YPKMR'
  each(m, j => each(n, i => { const a = x0 - 20 + i * dx, q = zs[j], dz = q - zs[j + 1], f = (u, v) => V(a + u, H, q - v), k = (i + j * 2) % 5, [cx, cy] = f(dx / 2, dz / 2); r(cs[k], W(f, Q(0, 0, dx, dz)), 5)
    if (k === 0) { ink(W(f, L([[dx / 2, 18], [dx - 22, dz / 2], [dx / 2, dz - 18], [22, dz / 2], [dx / 2, 18]])), 4) } if (k === 1 && j) { ink(E(cx, cy, 10, 7), 5); for (const s of [-1, 1]) dot(cx + s * 34, cy, 5, 4) } else if (k === 1) each(2, t => ink(W(f, L([[dx * .14, dz * (.32 + t * .36)], [dx * .86, dz * (.32 + t * .36)]])), 4))
    if (k === 2) spark(cx, cy, 1.3, 4); if (k === 3) for (const [u, v] of [[.22, .26], [.78, .26], [.5, .5], [.22, .74], [.78, .74]]) dot(...f(dx * u, dz * v), 6, 5); if (k === 4) sprout(cx, cy, j ? .7 : 1, 4) }))
  each(6, i => ink(W((u, v) => V(u, v, fz), O([[440 + i * 124, H + 40], [434 + i * 125, 1300], [440 + i * 124, 1396]])), 4))
  // the trunk at the foot, a folded blanket and books on it
  bold(() => { const t = box(740, 1490, 140, 560, 160, 190, ['O', 'B', 'O']); ink(P([t.top(0, 0), t.top(560, 0), t.top(560, 190), t.top(0, 190)]), 15); for (const u of [18, 474]) bit('B', W(t.front, B(`${u},160! ${u + 72},160! ${u + 62},192! ${u + 10},192!`)), 7); for (const u of [54, 452]) r('B', W(t.front, Q(u, 0, 54, 160)), 4); r('Y', W(t.front, RR(224, -12, 72, 74, 10)), 4); dot(...t.front(260, 30), 7, 10)
    at('wool', ...t.top(180, 150), 1, 0, () => { each(2, i => r('PL'[i], B(`${-150 + i * 6},${-i * 50}! ${150 - i * 6},${-i * 50}! ${168 - i * 6},${-25 - i * 50} ${150 - i * 6},${-50 - i * 50}! ${-150 + i * 6},${-50 - i * 50}! ${-160 + i * 6},${-25 - i * 50}`))); ink(L('-120,-25 146,-25'), 4); ink(L('-116,-75 140,-75'), 4) })
    at('read', ...t.top(452, 150), 1, 0, () => { r('U', B('-84,0! -84,-44! 84,-44! 84,0!')); r('Y', B('-70,-44! -76,-84! 76,-80! 72,-44!')); ink(L('-60,-34 -60,-10'), 4); ink(L('60,-34 60,-10'), 4) }) }, 5)
}),
scene('clawfoottub', 'Clawfoot Tub', () => {
  cam(750, 460, 1700); bg('M', 5)
  // window, wall tiles, floor
  pen(4, () => { r('S', Q(-10, 720, 1520, 390)); each(3, j => ink(L([[-10, 720 + j * 130], [1510, 720 + j * 130]]), 4)); each(3, j => each(8, i => ink(L([[(i + (j % 2) * .5) * 200 - 20, 720 + j * 130], [(i + (j % 2) * .5) * 200 - 20, 850 + j * 130]]), 4))); r('U', Q(-10, 684, 1520, 40)); paper(70, 60, 1500, 660, 150, 104, (x, y) => trio(x, y, 1.05)) })
  pen(5, () => { within(ARCH(490, 80, 520, 530), () => { r('K', Q(480, 60, 540, 560)); r('G', B('480,470! 600,390 720,440 860,370 1020,450! 1020,620! 480,620!')); r('M', B('480,560! 640,500 800,530 1020,490! 1020,620! 480,620!')) }); r('Y', E(876, 250, 58)); r('S', plus(ARCH(470, 60, 560, 550), hole(ARCH(506, 98, 488, 494), 750))); r('S', Q(738, 88, 24, 506)); r('S', Q(506, 316, 232, 22)); r('S', Q(762, 316, 232, 22)); r('S', RR(436, 592, 628, 44, 10)) })
  r('O', Q(-10, 1100, 1520, 410), 5); each(5, i => seg(4, [-240 + i * 495, 1470, -300], [-240 + i * 495, 1470, 800]))
  // the tub
  at('tub', 790, 1290, 1.1, 0, () => {
    bold(() => {
      for (const s of [-1, 1]) r('Y', B([[s * 226, -150], [s * 330, -170], [s * 352, -100], [s * 318, -48], [s * 352, -10], [s * 366, 14], [s * 330, 30], [s * 290, 26], [s * 256, 30], [s * 252, 6], [s * 274, -30], [s * 262, -86]].map((p, i) => p + ([0, 1, 6, 10].includes(i) ? '!' : '')).join(' ')))
      r('R', B('-474,-436! -462,-300 -420,-200 -330,-124 -200,-92 0,-84 200,-92 330,-124 420,-200 470,-310 520,-450! 0,-380'))
      // the rolled rim: one end higher
      r('S', B('-520,-452 -500,-484 -380,-524 0,-548 380,-546 520,-526 570,-500 572,-470 520,-436 300,-396 0,-384 -300,-396 -480,-424'))
    }, 6)
    r('K', B('-474,-456 -380,-496 0,-518 380,-516 516,-492 500,-462 300,-424 0,-412 -300,-424'))
    for (const s of [-1, 1]) { ink(O([[s * 288, 24], [s * 284, 4], [s * 296, -8]]), 4); ink(O([[s * 322, 26], [s * 318, 6], [s * 326, -6]]), 4); ink(O([[s * 268, -110], [s * 300, -96], [s * 326, -116]]), 4) }
    ink(O('-452,-392 -300,-356 0,-342 300,-366 496,-406'), 5); ink(O('-300,-134 -200,-112 0,-104 200,-112 300,-134'), 5)
    r('S', B('0,-316 62,-292 78,-222 48,-156 0,-140 -48,-156 -78,-222 -62,-292'), 5); r('Y', ROUND(0, -228, 34, 7), 5); ink(E(0, -228, 13), 5); each(7, i => ink(L([pol(0, -228, 20, i * 51.4 + 25), pol(0, -228, 32, i * 51.4 + 25)]), 4))
    for (const s of [-1, 1]) { ink(O([[s * 78, -222], [s * 150, -184], [s * 232, -198], [s * 300, -262]]), 5); for (const [x, y, a, l] of [[112, -200, -44, 62], [130, -188, 52, 50], [186, -186, -58, 66], [200, -186, 40, 50], [252, -212, -84, 60], [262, -216, 22, 54]]) r('Y', PET(s * x, y, s > 0 ? a : 180 - a, 3, l, 32, .5), 4); bit('Y', ROUND(s * 312, -276, 22, 6), 5); ink(E(s * 312, -276, 8), 4) }
  })
  // foam
  pen(5, () => { r('S', LOBES('300,770 270,718 316,660 372,612 450,588 520,612 566,650 640,622 706,650 748,704 752,768 660,800 560,810 460,808 370,796', .5)); r('S', LOBES('862,806 852,744 890,690 940,632 1016,596 1090,620 1130,650 1200,648 1246,700 1262,766 1180,800 1080,812 970,816', .5)) })
  for (const [x, y, q, a] of [[380, 706, 44, 150], [470, 672, 50, 170], [450, 762, 40, 190], [560, 728, 46, 160], [650, 704, 42, 180], [636, 772, 34, 170], [960, 700, 48, 160], [1060, 668, 52, 170], [1050, 756, 40, 180], [1154, 722, 48, 160], [950, 772, 34, 170], [1150, 782, 30, 180]]) ink(ARC(x, y, q, a, a + 200), 4)
  each(4, i => r('K', E([560, 1010, 1110, 420][i], [520, 490, 590, 480][i], [30, 36, 24, 22][i]), 4)); each(4, i => ink(O([[[548, 996, 1101, 412][i], [508, 474, 580, 472][i]], [[554, 1004, 1106, 416][i], [501, 466, 575, 467][i]]]), 3))
  // the duck between the hills of foam
  at('duck', 800, 780, 1.05, 0, () => { bold(() => { r('Y', B('-92,-20 -84,-50 -60,-62! -66,-128 -16,-150 22,-120 18,-76! 50,-62 92,-92! 100,-40 70,0 -10,12 -70,6')); r('O', B('-62,-112! -104,-104 -110,-88 -92,-80 -58,-86!')) }, 3); ink(O('0,-52 40,-56 60,-30 20,-16 -6,-30'), 4); dot(-26, -116, 7, 9) })
  // the tap stands on the rim
  at('tap', 1326, 730, 1, 0, () => { bold(() => { r('E', B('-16,-10! -16,-200 -22,-262 -60,-286 -104,-272 -116,-232 -116,-206! -152,-206! -152,-240 -132,-300 -70,-326 -8,-308 20,-262 20,-200 20,-10!')); r('E', B('-160,-208! -108,-208! -102,-178! -166,-178!')); r('E', B('-44,2! -34,-22 -20,-30! 24,-30! 38,-22 48,2! 0,14')); r('E', RR(-74, -122, 152, 34, 14)); for (const s of [-1, 1]) bit('Y', RR(s * 92 + 2 - 15, -146, 30, 82, 13), 6) }, 3) })
  // the stool with towels, the plant, the mat
  at('stool', 172, 1450, .8, 0, () => { bold(() => { r('B', P('-150,-300 -112,-300 -126,0 -166,0')); r('B', P('150,-300 112,-300 126,0 166,0')); r('B', Q(-136, -140, 272, 40)); r('O', RR(-184, -334, 368, 46, 14)); each(3, i => r('PKL'[i], B(`${-140 + i * 8},${-334 - i * 58}! ${140 - i * 8},${-334 - i * 58}! ${156 - i * 8},${-363 - i * 58} ${140 - i * 8},${-392 - i * 58}! ${-140 + i * 8},${-392 - i * 58}! ${-150 + i * 8},${-363 - i * 58}`))) }, 5); each(3, i => ink(O([[136 - i * 8, -363 - i * 58], [0, -360 - i * 58], [-110 + i * 8, -363 - i * 58]]), 4)); at('soap', 0, -510, 1, 0, () => { r('M', VES('40,-104! 46,-60 44,0!', .2)); bit('Y', Q(-20, -140, 40, 34), 5); ink(O('0,-140 0,-164 -36,-162'), 8) }) })
  at('mat', 840, 1432, 1, 0, () => { r('L', E(0, 0, 330, 60), 5); r('P', E(0, -4, 272, 40), 4); each(40, i => { const a = i * 9; ink(L([[330 * Math.cos(a * Math.PI / 180), 60 * Math.sin(a * Math.PI / 180)], [350 * Math.cos(a * Math.PI / 180), 70 * Math.sin(a * Math.PI / 180)]]), 4) }) })
}),
scene('sewingroom', 'The Sewing Room', () => {
  bg('P', 5); striped('S', 62, -10, 1510, 1000, 210, 105)
  // the shelf of thread and cloth
  pen(5, () => {
    r('K', Q(40, 20, 780, 182))
    const reel = (x, h, q, c, w = 46) => at('reel', x, 202, 1, 0, () => { bit(c, B(`${-q + 6},-26! ${-q},${-h / 2} ${-q + 6},${-h + 26}! ${q - 6},${-h + 26}! ${q},${-h / 2} ${q - 6},-26!`)); bit('S', RR(-w, -h, w * 2, 28, 8)); bit('S', RR(-w, -28, w * 2, 28, 8)); ink(O([[-q + 14, -52], [0, -46], [q - 14, -52]]), 4); ink(O([[-q + 14, -h + 58], [0, -h + 64], [q - 14, -h + 58]]), 4) })
    reel(100, 156, 42, 'R'); reel(204, 118, 34, 'Y', 40)
    at('cone', 318, 202, 1, 0, () => { r('U', B('-14,-164! 14,-164! 46,-20! 0,-10 -46,-20!')); bit('S', RR(-50, -22, 100, 22, 8)); each(4, i => ink(O([[-16 - i * 6, -136 + i * 28], [0, -128 + i * 28], [10 + i * 6, -134 + i * 28]]), 4)) })
    at('jar', 446, 202, 1, 0, () => { r('S', RR(-58, -126, 116, 126, 22)); r('R', RR(-52, -156, 104, 34, 8)); for (const [x, y, q] of [[-30, -28, 17], [14, -26, 15], [-6, -62, 18], [34, -58, 14]]) { ink(E(x, y, q), 4); dot(x - 4, y, 2.5); dot(x + 4, y, 2.5) } })
    reel(578, 134, 32, 'G', 44)
    reel(706, 152, 40, 'O')
    r('B', Q(20, 202, 820, 36)); for (const x of [112, 640]) r('B', B(`${x - 20},238! ${x + 20},238! ${x + 18},296 ${x},326! ${x - 18},296`))
  })
  // the dress stand
  at('stand', 1306, 1040, 1.04, 0, () => {
    r('B', Q(-28, -240, 56, 520))
    bold(() => { r('S', SYM('26,-760! 24,-712 60,-680 122,-650! 128,-596 124,-530 98,-450 86,-400! 104,-340 140,-270 146,-206! 0,-186')); r('B', SYM('0,-806 20,-790 14,-770 28,-758! 0,-752')) }, 5)
    ink(O('-28,-706 -20,-560 -30,-400 -40,-187'), 4); ink(O('28,-706 20,-560 30,-400 40,-187'), 4); ink(O('-86,-400 0,-386 86,-400'), 4)
    // the tape comes from behind the neck, over both shoulders
    r('Y', B('-24,-742! -40,-712 -74,-684 -88,-630 -88,-590 -78,-520 -66,-430 -70,-330! -34,-330! -30,-430 -42,-520 -52,-600 -48,-646 -36,-676 -23,-698!'), 6); r('Y', B('24,-742! 40,-712 76,-684 90,-630 90,-590 84,-540 86,-476! 50,-476! 48,-540 55,-600 50,-646 36,-676 23,-698!'), 6)
    each(8, i => { const y = -634 + i * 38; ink(L([[[-86, -85, -81, -75, -70, -66, -65, -67][i], y], [[-70, -69, -65, -59, -54, -50, -48, -50][i], y - 2]]), 4) })
  })
  // the table
  r('O', P('-10,980 1510,980 1510,1232 -10,1232'), 6); r('B', Q(-10, 1232, 1520, 40), 6); r('S', Q(-10, 1272, 1520, 240), 5)
  pen(5, () => { r('O', Q(1010, 1272, 430, 240)); each(2, i => { r('S', RR(1040, 1292 + i * 108, 370, 92, 10)); r('Y', B(`${1180},${1326 + i * 108}! ${1270},${1326 + i * 108}! ${1262},${1352 + i * 108} ${1225},${1360 + i * 108} ${1188},${1352 + i * 108}`)) }) })
  // rolls of cloth in their basket
  at('rolls', 792, 1562, 1.16, 0, () => { const l = [[-88, -14, 'R', 170], [2, 0, 'Y', 184], [92, 14, 'U', 164]]; bold(() => { for (const [x, a, c, h] of l) at('roll', x, -30, 1, a, () => { bit(c, B(`-38,0! -38,${-h + 30}! 38,${-h + 30}! 38,0!`), 11); bit('S', E(0, -h + 30, 38, 21)) }) }, 3); bold(() => r('B', B('-164,-122! 164,-122! 134,0! -134,0!')), 4); ink(L('-158,-84 158,-84'), 5); for (const [x, a, c, h] of l) at('eye', x, -30, 1, a, () => dot(0, -h + 30, 7, 4)); for (let i = 0; i < 9; i++) ink(L([[-132 + i * 33, -72], [-118 + i * 29.5, -12]]), 4) })
  // the machine
  at('machine', 552, 1042, 1.12, 0, () => {
    bold(() => {
      r('B', B('-440,0! -440,-62! 450,-62! 450,0!'))
      r('K', B('-392,-420! -370,-446 -300,-456 -120,-444 60,-446 200,-462 300,-470 366,-446 384,-400 386,-300 400,-150 434,-62! 140,-62! 186,-120 200,-210 180,-280 116,-306! -60,-296 -210,-292! -232,-270 -238,-214! -380,-214! -390,-300'))
      r('E', RR(388, -478, 50, 210, 20)); r('Y', RR(438, -404, 30, 60, 10))
    }, 5)
    each(4, i => ink(L([[400, -440 + i * 44], [426, -440 + i * 44]]), 4))
    bit('E', RR(-346, -214, 72, 54, 6), 5); bit('E', Q(-324, -160, 28, 52), 5); bit('E', B('-352,-108! -268,-108! -262,-84! -236,-66! -358,-66! -352,-84!'), 5); ink(L('-310,-108 -310,-68'), 5)
    // plate, dial, gilded scroll
    r('Y', E(276, -300, 44), 5); ink(E(276, -300, 26), 4); ink(L('276,-300 290,-318'), 5); r('E', RR(-372, -392, 118, 150, 14), 5); ink(E(-313, -318, 34), 4); for (const a of [0, 60, 120]) ink(L([pol(-313, -318, 24, a), pol(-313, -318, 24, a + 180)]), 4)
    r('Y', B('-196,-424! -196,-330! 130,-336! 190,-350 190,-420 130,-430!'), 5); ink(O('-172,-378 -120,-394 -60,-378 0,-362 60,-378 110,-394 160,-384'), 4); for (const [x, y, a] of [[-128, -393, 70], [-92, -388, -60], [92, -388, 110], [128, -393, -110]]) ink(PET(x, y, a, 3, 34, 17), 4); each(5, i => ink(PET(0, -374, i * 72 - 90, 9, 30, 22, .6), 4)); ink(E(0, -374, 8), 4)
    // spool, thread
    r('R', Q(72, -566, 72, 90), 5); bit('S', RR(56, -590, 104, 32, 8), 5); bit('S', RR(56, -484, 104, 32, 8), 5); ink(L('108,-592 108,-614'), 7); each(2, i => ink(L([[88, -526 + i * 20], [126, -532 + i * 20]]), 4))
    ink(O('76,-520 -60,-486 -200,-500 -312,-490!  -324,-440'), 4); r('E', B('-332,-424! -340,-484 -326,-506 -300,-500 -306,-470 -308,-424!'), 5)
  })
  // the cloth: flat over the machine's bed, flat on the table, then over the table's edge in soft folds with one running hem
  { const fall = B('-20,1200! -20,1452! 14,1456 38,1440 62,1420 92,1424 124,1450 164,1458 198,1440 226,1418 254,1424 286,1450 324,1456 354,1438 380,1416 406,1422 434,1444 470,1450 504,1436 536,1412 566,1404! 562,1340 556,1290 542,1236! 510,1200!')
    bold(() => { r('M', fall, 6); r('M', B('-20,978! 100,970 260,976 380,968 452,978! 462,1010 466,1046! 486,1110 514,1176 542,1236! 400,1244 200,1236 -20,1242!'), 6) }, 4)
    within(fall, () => { for (const [x, l, q] of [[66, 30, 96], [230, 30, 98], [384, 28, 92], [528, 26, 80]]) r('G', B(`${x + 6},1300! ${x + 2},1340 ${x - 14},1380 ${x - l},1412 ${x - l - 6},1470! ${x + 40},1470! ${x + 30},1424 ${x + 14},1380 ${x + 12},1340`), 5) }); ink(O('-20,1452! 14,1456 38,1440 62,1420 92,1424 124,1450 164,1458 198,1440 226,1418 254,1424 286,1450 324,1456 354,1438 380,1416 406,1422 434,1444 470,1450 504,1436 536,1412 566,1404! 562,1340 556,1290 542,1240'), 6) }
  ink(O('-20,1048 120,1052 300,1046 464,1048'), 4)
  for (const t of ['76,1256 80,1278 72,1304', '240,1256 232,1278 236,1304', '386,1256 395,1278 390,1304', '10,1262 4,1330 12,1410', '150,1262 160,1330 146,1420', '306,1262 298,1330 312,1420', '462,1262 470,1330 460,1410', '408,1064 426,1110 424,1150', '40,1200 90,1190 130,1198']) ink(O(t), 4)
  each(10, i => { const y = 992 + i * 24; ink(L([[205, y], [205, y + 13]]), 5) })
  for (const [x, y, k] of [[84, 1010, .9], [310, 1010, .9], [410, 1012, .85], [50, 1100, 1], [130, 1144, 1.05], [290, 1100, 1], [370, 1160, 1.1], [270, 1190, 1.1], [470, 1196, 1.1]]) at('fl', x, y, [k, k * .66], 0, () => daisyInk(0, 0, 23, 5))
  // pincushion and scissors
  at('pins', 1300, 1190, 1.15, 0, () => { bold(() => r('R', B('-84,-30 -70,-74 0,-90 70,-74 84,-30 60,4 0,10 -60,4')), 4); r('G', STAR(0, -76, 44, 6, .45, 0), 4); ink(O('-50,-66 -62,-30 -44,2'), 4); ink(O('50,-66 62,-30 44,2'), 4); for (const [x, y, u, v] of [[-52, -72, -90, -130], [28, -86, 40, -150], [58, -66, 104, -116]]) { ink(L([[x, y], [u, v]]), 4); dot(u, v, 8) } })
  // the scissors: two straight halves that cross at one screw
  at('shears', 850, 1137, [1.24, .84], -2, () => {
    const blade1 = B('-60,-17! 60,-22 160,-8 256,12! 60,18! -60,17!')
    const half = a => at('half', 0, 0, [1, a], a * -11, () => bold(() => { bit('E', blade1); ink(blade1, 9); r('E', blade1); r('R', plus(B('-52,-19! -66,-18 -90,-24 -140,-28 -196,-4 -206,28 -178,58 -130,62 -94,50 -74,34 -52,19!'), F(E(-144, 18, 42, 25), -144))) }, 2))
    half(1); half(-1); bit('Y', E(0, 0, 13, 15), 5); ink(L('-5,5 5,-5'), 4) })
}),
scene('musicroom', 'Music Room', () => {
  cam(1080, 210, 1900); bg('L', 5)
  within(Q(-10, -10, 1010, 1020), () => paper(60, 40, 1000, 1010, 156, 108, off([[100, 420, 200, 1010], [40, 640, 80, 940], [670, 240, 700, 270], [360, 240, 390, 270], [200, 420, 1010, 1010]], (x, y) => quatre(x, y, 1.1))))
  pen(5, () => { // window and curtains
    r('S', Q(1010, -10, 400, 880)); within(Q(1046, -10, 328, 840), () => { r('K', Q(1040, -10, 340, 520)); r('M', LOBES('1030,640 1040,470 1110,390 1200,430 1270,350 1390,390 1400,640 1200,700', .4)); r('G', B('1040,600! 1160,560 1290,600 1380,570! 1380,840! 1040,840!')) }); bit('S', Q(1198, -10, 24, 840)); for (const y of [84, 520]) { bit('S', Q(1040, y, 158, 22)); bit('S', Q(1222, y, 158, 22)) } ink(Q(1046, -10, 328, 840), 5)
    for (const s of [-1, 1]) at('drape', 1210 + s * 210, 0, [s, 1.08], 0, () => { r('R', B('-60,-20! 96,-20! 120,300 110,700 130,1010! 60,1020 0,1010 -50,1022! -40,820 10,660! -30,400 -40,180')); r('Y', B('-2,640! 114,650! 114,690! 6,684!')); ink(O('0,0 20,300 40,620'), 4); ink(O('50,0 66,300 70,620'), 4); ink(O('40,700 20,840 6,990'), 4); ink(O('80,706 76,860 70,1000'), 4) })
  })
  r('O', Q(-10, 1060, 1520, 450), 5); each(6, i => seg(4, [-700 + i * 480, 1500, 0], [-700 + i * 480, 1500, 1100])); r('B', Q(-10, 1020, 1520, 40), 5)
  // the piano, seen straight from the front
  cam(500, 210, 1900)
  bold(() => {
    const X = 500, F = 1320, b = box(X, F, 420, 820, 800, 260, ['B', 'O', 'O']); r('O', W(b.front, Q(40, 44, 740, 250)), 5)
    // a carved panel on either side of the score
    for (const s of [-1, 1]) { const M = sh => W(b.front, move1(sh, 410 + s * 262, 169)); r('B', M(RR(-92, -106, 184, 212, 14)), 5); r('O', M(B('0,-94! 34,-62 78,-70! 66,-30 82,0! 66,30 78,70! 34,62 0,94! -34,62 -78,70! -66,30 -82,0! -66,-30 -78,-70! -34,-62')), 5); each(4, i => r('Y', M(PET(0, 0, i * 90 - 90, 18, 66, 34, .5)), 4)); each(4, i => ink(M(PET(0, 0, i * 90 - 45, 20, 52, 18, .5)), 4)); r('R', M(E(0, 0, 17)), 5) }

    // the lower board: three raised panels, the plinth on the floor and the pedals that come out of it
    each(3, i => { const u = [44, 288, 532][i]; r('O', W(b.front, Q(u, 520, 244 - 0, 200)), 5); ink(W(b.front, RR(u + 24, 546, 196, 148, 12)), 4) })
    const pl = box(X, F, 270, 800, 86, 60, ['B', 'O', 'B'])
    each(3, i => { const [x, y] = pl.front(340 + i * 60, 50); r('Y', B(`${x - 11},${y - 8}! ${x + 11},${y - 8}! ${x + 13},${y + 16} ${x + 19},${y + 44} ${x},${y + 56} ${x - 19},${y + 44} ${x - 13},${y + 16}`), 5) })
    for (const u of [-1, 1]) box(X + u * 372, F, 190, 84, 44, 170, ['B', 'O', 'B'])
    box(X, F - 800, 410, 880, 50, 310, ['B', 'O', 'O'])
    for (const u of [-1, 1]) at('leg', 0, 0, 1, 0, () => { const l = box(X + u * 372, F - 44, 160, 56, 326, 60, ['B', 'O', 0]); ink(L([l.front(14, 50), l.front(14, 290)]), 4); ink(L([l.front(40, 50), l.front(40, 290)]), 4) })
    const k = box(X, F - 370, 190, 860, 66, 230, ['B', 'O', 'O'])
    face('S', [X - 380, F - 440, 300], [X + 380, F - 440, 300], [X + 380, F - 440, 84], [X - 380, F - 440, 84])
    each(13, i => seg(4, [X - 380 + (i + 1) * 54.3, F - 440, 300], [X - 380 + (i + 1) * 54.3, F - 440, 84]))
    each(13, i => { if ([2, 6, 9, 13].includes(i)) return; const u = X - 380 + (i + 1) * 54.3; ink(P([V(u - 15, F - 440, 300), V(u + 15, F - 440, 300), V(u + 15, F - 440, 180), V(u - 15, F - 440, 180)]), 2, true) })
  }, 5)
  { const [x, y] = V(500, 862, 300); at('score', x, y, 1, 0, () => { r('S', B('0,-10! -60,-30 -136,-14! -140,-196! -66,-214 0,-190!')); r('S', B('0,-10! 60,-30 136,-14! 140,-196! 66,-214 0,-190!')); for (const s of [-1, 1]) each(3, j => { ink(O([[s * 18, -160 + j * 50], [s * 66, -178 + j * 50], [s * 120, -164 + j * 50]]), 3.5); dot(s * 46, -166 + j * 50, 7, 5, -20); dot(s * 88, -178 + j * 50, 7, 5, -20) }); r('B', B('-176,0! -176,-22! 176,-22! 176,0!'), 5) }) }
  { const [x, y] = V(298, 476, 400); at('metro', x, y, 1.45, 0, () => { r('R', P('-62,0 62,0 30,-170 -30,-170')); r('S', P('-36,-26 36,-26 18,-144 -18,-144'), 5); ink(L('0,-30 26,-150'), 5) }) }
  { const [x, y] = V(700, 476, 400); at('roses', x, y, 1, 0, () => { for (const [a, b] of [[-60, -170], [0, -210], [62, -168]]) { ink(L([[0, -80], [a, b]]), 5) } leaf(-8, -100, -165, 84, 40, 'G'); leaf(8, -100, -15, 84, 40, 'G'); for (const [a, b] of [[-60, -178], [62, -176], [0, -222]]) { r('P', LOBES(say(Array.from({ length: 6 }, (_, i) => pol(a, b, 34, i * 60)))), 5); ink(O([[a - 14, b + 4], [a - 2, b - 14], [a + 14, b], [a + 2, b + 12], [a - 4, b]]), 4) } r('U', VES('32,-110! 26,-90 58,-44 34,0!', .2)); ink(O('-50,-52 0,-40 50,-52'), 4) }) }
  // the bench
  at('bench', 430, 1452, 1, 0, () => bold(() => { for (const x of [-190, 150]) r('B', P([[x, -110], [x + 40, -110], [x + 32, 0], [x + 8, 0]])); r('B', Q(-206, -130, 412, 34)); r('R', B('-206,-130! -222,-160 -196,-196! 196,-196! 222,-160 206,-130!')); ink(O('-200,-170 0,-162 200,-170'), 4); each(3, i => dot(-100 + i * 100, -148, 6)) }, 4))
  // the cello in its stand
  at('cello', 1192, 1420, 1.24, 0, () => {
    bold(() => { for (const s of [-1, 1]) { r('B', RR(s * 182 - 13, -130, 26, 160, 13)); r('B', B(`${s * 120},20! ${s * 208},20! ${s * 216},44 ${s * 208},52! ${s * 120},52! ${s * 112},44`)) } r('B', RR(-200, -2, 400, 30, 10)) }, 3); r('E', Q(-7, -20, 14, 40), 5)
    bold(() => {
      r('O', HALF(-580, [[70, -580, 130, -548, 130, -478], [130, -424, 92, -412, 122, -362], [86, -354, 78, -322, 78, -290], [78, -252, 98, -226, 142, -218], [122, -186, 168, -172, 168, -116], [168, -40, 92, -14, 0, -14]]))
      const sp = SPIRAL(30, -962, 58, 45, 176, 285, 16)
      r('B', B(say([Object.assign([-17, -884], { corner: true }), [-24, -920], ...sp, ...[[17, -884], [21, -806], [27, -316], [-27, -316], [-21, -806]].map(q => Object.assign(q, { corner: true }))])))
    }, 5)
    ink(O(SPIRAL(30, -962, 45, 9, 461, 500, 30)), 5); dot(30, -962, 7)
    ink(L('-20,-806 20,-806'), 6); ink(L('-17,-884 17,-884'), 5); ink(L('-8,-820 -7,-872'), 4); ink(L('8,-820 7,-872'), 4)
    for (const [s, y] of [[-1, -822], [1, -836], [-1, -856], [1, -870]]) { ink(L([[s * 20, y], [s * 38, y - 2]]), 9); bit('E', E(s * 58, y - 4, 22, 12, s * -6), 5) }
    for (const s of [-1, 1]) { ink(O([[s * 92, -548], [s * 110, -516], [s * 112, -474], [s * 100, -432]]), 4); ink(O([[s * 134, -168], [s * 150, -120], [s * 134, -68], [s * 92, -38]]), 4)
      at('eff', 0, 0, [s, 1], 0, () => { ink(T('44,-312 42,-328 52,-334 60,-318 58,-284 56,-252 60,-220 72,-208 81,-220 74,-230', [2, 3, 4, 5, 6, 6, 5, 4, 3, 2]), 2, true); dot(46, -310, 7); dot(72, -230, 7) }) }
    r('E', B('-22,-196! 22,-196! 27,-160 15,-70! -15,-70! -27,-160'), 5)
    bit('Y', B('-36,-240! -34,-266 -16,-276 16,-276 34,-266 36,-240! 20,-248 8,-244! 0,-256 -8,-244! -20,-248'), 5)
    for (const i of [-1.5, -.5, .5, 1.5]) { ink(L([[i * 5.6, -806], [i * 14, -272]]), 2.5); ink(L([[i * 14, -272], [i * 10, -196]]), 2.5) }
  })
}),
scene('writersdesk', "The Writer's Desk", () => {
  cam(750, 60, 1500); bg('G', 5)
  pen(4, () => paper(60, 50, 1500, 740, 150, 100, off([[250, 10, 1190, 760], [10, 500, 330, 760], [1100, 420, 1480, 760], [1480, 0, 1520, 760]], (x, y) => ink(NG(x, y, 15, 4), 4))))
  // the board of notes
  pen(5, () => { r('B', Q(376, 30, 780, 520)); r('S', Q(410, 64, 712, 452))
    const pin = (x, y) => dot(x, y, 8)
    at('n', 500, 190, 1, -5, () => { r('Y', Q(-70, -84, 140, 150)); each(3, i => ink(L([[-46, -30 + i * 28], [46 - i * 16, -30 + i * 28]]), 4)); pin(0, -66) }); at('n', 492, 398, 1, 4, () => { r('K', Q(-60, -96, 120, 170)); r('G', B('-60,74! -60,10! -16,-34 14,0 60,-26! 60,74!')); pin(0, -78) })
    at('n', 1036, 180, 1, 5, () => { r('P', B('-66,-90! 66,-90! 66,84! -66,84!')); r('R', B('0,56! -46,10 -40,-32 -10,-34 0,-12! 10,-34 40,-32 46,10')); pin(0, -74) }); at('n', 1044, 410, 1, -4, () => { r('S', Q(-64, -90, 128, 160)); ink(O('-40,30 -20,-30 0,20 20,-40 40,24'), 4); ink(L('-40,48 40,48'), 4); pin(0, -72) })
  })
  // the desk top with its things at the back
  const top = 1000, D = 560; face('O', [-300, top, D], [1800, top, D], [1800, top, 0], [-300, top, 0]); r('B', Q(-10, top, 1520, 44)); r('B', Q(-10, top + 44, 1520, 470), 5)

  // drawers and the space for the knees with the paper basket
  pen(5, () => { for (const x of [40, 1100]) { r('O', Q(x, top + 44, 360, 470)); each(3, j => { r('S', RR(x + 32, top + 70 + j * 150, 296, 122, 10)); bit('Y', B(`${x + 132},${top + 116 + j * 150}! ${x + 228},${top + 116 + j * 150}! ${x + 220},${top + 146 + j * 150} ${x + 180},${top + 156 + j * 150} ${x + 140},${top + 146 + j * 150}`)) }) } r('S', Q(400, 1400, 700, 120)) })
  at('basket', 750, 1476, 1.05, 0, () => { bold(() => { for (const [x, y, q] of [[-66, -250, 54], [56, -256, 58], [-6, -298, 56]]) r('S', P(Array.from({ length: 9 }, (_, i) => pol(x, y, q * (i % 2 ? .86 : 1.04), i * 40 + 10)))); r('U', B('-136,-230! 136,-230! 104,0! -104,0!')) }, 4); for (const [x, y] of [[-66, -262], [56, -268], [-6, -312]]) ink(L([[x - 26, y], [x, y - 14], [x + 10, y + 8], [x + 30, y - 6]]), 4); within(P('-122,-214 122,-214 94,-12 -94,-12'), () => weave(-130, -216, 260, 210, 52, 4)) })
  // the banker's lamp
  at('lamp', 112, 876, 1, 0, () => { bold(() => { r('Y', [['M', -84, 0], ['C', -84, -50, 84, -50, 84, 0], ['C', 84, 34, -84, 34, -84, 0], ['Z']]); r('Y', T('-14,-24 -56,-110 -62,-230 -24,-322 44,-340 86,-296', [16, 15, 15, 15, 15, 16])); r('G', B('62,-300! 106,-300! 116,-264 168,-216 180,-170! -12,-170! 0,-216 52,-264')) }, 4); r('S', E(84, -170, 96, 23), 5); ink(E(84, -164, 21, 14), 5); ink(O('20,-206 40,-232 66,-250'), 4) })
  // books with an apple
  at('stack', ...V(1396, top, 300), 1.05, 0, () => { bold(() => { each(4, i => { const w = [150, 134, 140, 116][i], x = [0, 8, -8, 6][i]; r('RUYL'[i], RR(x - w, -58 - i * 58, w * 2, 58, 10)) }); r('R', B('6,-318 34,-336 64,-316 60,-262 30,-234 6,-240 -18,-234 -48,-262 -52,-316 -22,-336')) }, 4); each(4, i => { const w = [150, 134, 140, 116][i], x = [0, 8, -8, 6][i]; ink(L([[x - w + 26, -46 - i * 58], [x - w + 26, -12 - i * 58]]), 4); ink(L([[x + w - 26, -46 - i * 58], [x + w - 26, -12 - i * 58]]), 4); ink(L([[x - 50, -29 - i * 58], [x + 50, -29 - i * 58]]), 4) }); ink(O('6,-316 4,-344 16,-364'), 6); leaf(12, -350, -20, 60, 32, 'G') })
  // the typewriter
  at('typewriter', ...V(772, top, 190), 1.26, 0, () => {
    bold(() => {
      r('S', B('-168,-330! -176,-590! 160,-602! 168,-330!')); r('E', RR(-306, -372, 612, 74, 20)); for (const s of [-1, 1]) r('B', RR(s > 0 ? 304 : -342, -362, 38, 54, 10))
      r('U', SYM('236,-306! 252,-250 262,-200! 300,-40 306,0!'))
    }, 5)
    each(5, i => ink(L([[-130, -556 + i * 34], [[126, 104, 120, 60, 20][i], -558 + i * 34]]), 4)); r('E', Q(-250, -396, 500, 30), 5); ink(L('-306,-335 306,-335'), 4)
    bit('E', B('-342,-352! -372,-392 -376,-440! -346,-448! -340,-400 -316,-366!'), 5); r('E', B('-300,0! 300,0! 312,30! -312,30!'), 6); for (const s of [-1, 1]) { r('E', B([[236, -306], [252, -250], [262, -200], [300, -40], [306, 0], [282, 0], [276, -40], [240, -196], [230, -250], [214, -306]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5, 9].includes(i) ? '!' : ''}`).join(' ')), 5); bit('B', B(`${s * 210},30! ${s * 270},30! ${s * 262},48! ${s * 218},48!`), 5) } for (const s of [-1, 1]) { r('S', E(s * 168, -258, 42, 23), 5); ink(E(s * 168, -258, 12, 7), 5) }
    r('S', SYM('110,-280! 96,-236 0,-214'), 5); each(7, i => ink(L([[-66 + i * 22, -272], [(-66 + i * 22) * .72, -240 + Math.abs(i - 3) * -3]]), 4))
    each(3, j => each(9 - (j === 1 ? 1 : 0), i => r('S', E((i - (j === 1 ? 3.5 : 4)) * (50 + j * 3), -182 + j * 50, 21, 20), 5)))
    r('S', RR(-150, -44, 300, 32, 14), 5)
  })
  // cup, pen and sheets in front
  mug(...V(1306, top, 66), .95, 'R', 'B')
  { const f = (u, v) => V(206 + u + v * .22, top, 96 - v); r('S', W(f, Q(-140, -50, 250, 104)), 5); each(3, i => ink(W(f, L([[-110, -24 + i * 26], [[74, 84, 10][i], -24 + i * 26]])), 4)) }
}),
scene('windowseat', 'Rainy Window Seat', () => {
  cam(750, 470, 1500); const z = 520, L0 = [330, 1170], out = [20, 1480], st = 1010, up = 70
  bg('S', 5)
  // the bay: a wide pane between two turned ones
  const flatM = (u, v) => V(L0[0] + u * (L0[1] - L0[0]), up + v * (st - up), z), leftM = (u, v) => V(out[0] + u * (L0[0] - out[0]), up + v * (st - up), z * u), rightM = (u, v) => V(L0[1] + u * (out[1] - L0[1]), up + v * (st - up), z * (1 - u))
  pen(5, () => {
    within(P([leftM(0, 0), flatM(0, 0), flatM(1, 0), rightM(1, 0), rightM(1, 1), flatM(1, 1), flatM(0, 1), leftM(0, 1)]), () => {
      r('E', Q(-10, 60, 1520, 960)); r('M', LOBES('-20,700 -20,560 60,480 150,470 230,520 310,470 420,500 500,560 640,520 760,560 880,510 1000,540 1100,470 1230,450 1330,500 1400,460 1520,520 1520,900 -20,900', .4)); r('G', B('-20,740! 200,690 480,730 760,680 1060,730 1300,690 1520,730! 1520,1020! -20,1020!')) })
    for (const [M, n, name] of [[flatM, 2, 'mid'], [leftM, 1, 'left'], [rightM, 1, 'right']]) { const e = n === 2 ? .045 : .1, g = n === 2 ? .035 : 0, wide = (1 - 2 * e - (n - 1) * g) / n, cut = (u, v, w, h) => [...P([M(u, v), M(u, v + h), M(u + w, v + h), M(u + w, v)])]
      r('B', plus(P([M(0, 0), M(1, 0), M(1, 1), M(0, 1)]), ...Array.from({ length: n }, (_, i) => plus(cut(e + i * (wide + g), .04, wide, .2), cut(e + i * (wide + g), .275, wide, .685))))) }
  })
  // rain: slanting strokes, and drops that run down the panes
  { const rain = (M, u, v, l) => { const [a, b] = M(u, v); return !(a > 1000 && b > 740 && M === flatM) && !(a > 490 && a < 720 && b > 450 && b < 740) && ink(L([M(u, v), M(u - .018, v + l)]), 4) }; for (const o of [.075, .55]) each(4, j => each(3, i => rain(flatM, o + .06 + i * .13 + (j % 2) * .05, .31 + j * .16 + i * .035, .055))); for (const M of [leftM, rightM]) each(3, j => each(2, i => rain(M, .24 + i * .36 + (j % 2) * .14, .33 + j * .16 + i * .05, .055))); each(8, i => rain(flatM, .12 + i * .11 + (i > 3 ? .02 : 0), .08 + (i % 3) * .035, .05)) }
  at('home', 30, 0, 1, 0, () => { r('B', Q(612, 516, 34, 70), 5); r('S', P('498,734 498,622 572,540 646,622 646,734'), 5); r('R', P('466,630 572,512 678,630 656,652 572,560 488,652'), 5); r('B', Q(588, 660, 40, 74), 5); bit('Y', Q(516, 652, 46, 44), 5) })
  // the seat
  bold(() => { r('R', P([V(...[out[0], st, 0]), V(L0[0], st, z), V(L0[1], st, z), V(out[1], st, 0)])); r('R', B(`${out[0] - 10},${st}! ${out[1] + 10},${st}! ${out[1] + 22},${st + 40} ${out[1] + 10},${st + 80}! ${out[0] - 10},${st + 80}! ${out[0] - 22},${st + 40}`)) }, 4)
  bow(40, 1460, st + 20, 0); bow(40, 1460, st + 62, 0); each(7, i => dot(150 + i * 200, st + 41, 7))
  r('B', Q(20, st + 86, 1460, 44)); r('S', Q(40, st + 130, 1420, 400)); each(3, i => { const x = 74 + i * 462; r('B', Q(x, st + 160, 428, 290)); if (i !== 1) row(x + 24, st + 450, i ? [[62, 210, 'L', 1], [52, 180, 'Y', 2], [66, 224, 'R', 3], [56, 196, 'U', 4], [60, 214, 'G', 1]] : [[58, 216, 'U', 3], [66, 190, 'R', 2], [50, 224, 'Y', 1], [62, 200, 'G', 4], [54, 180, 'O', 1, 12]]) })
  r('B', Q(20, st + 450, 1460, 50))
  at('hamper', 750, st + 450, 1, 0, () => { bold(() => { wool('P', 4, -186, 56, 30); wool('Y', -82, -164, 50); wool('U', 86, -166, 52, 80); r('O', B('-160,-150! 160,-150! 136,0! -136,0!')) }, 3); within(P('-148,-132 148,-132 126,-10 -126,-10'), () => weave(-150, -106, 300, 96, 48, 4)) })
  // cushions, cat, tea and a book
  pillow(244, 896, 220, 210, -9, 'U', () => { each(2, i => ink(L([[-60, -18 + i * 36], [60, -18 + i * 36]]), 5)); each(3, j => each(j > 1 ? 3 : 4, i => ink(NG(-33 + i * 22, -32 + j * 34, 5, 4), 4))) }); pillow(424, 928, 180, 168, 11, 'P', () => 0); for (const [x, y] of [[-36, -34], [20, -40], [-8, 4], [44, 0], [-46, 34], [24, 42]]) spark(424 + x, 928 + y, .95)
  curled(1046, 1000, 1.07)
  mug(604, 1000, .9, 'L', 'B')
  // curtains in front of the bay
  for (const s of [-1, 1]) at('drape', 750 + s * 750, 0, [s, 1], 0, () => { bold(() => r('Y', B('-190,-20! 20,-20! 20,1090! -40,1100 -80,1086 -120,1100 -150,1084! -140,900 -76,690! -104,500 -160,240')), 4); r('O', B('-86,660! 20,676! 20,730! -84,712!'), 5); for (const t of ['-130,0 -90,300 -56,640', '-70,0 -46,300 -26,650', '-60,740 -96,900 -108,1070', '-26,744 -44,900 -58,1070']) ink(O(t), 4) })
  r('B', RR(-20, 14, 1540, 40, 20)); each(8, i => ink(E(i < 4 ? 26 + i * 52 : 1474 - (i - 4) * 52, 34, 14, 26), 5))
}),
scene('sunroom', 'Sunroom Jungle', () => {
  cam(750, 420, 1600); bg('S', 5)
  // arched glass wall
  pen(4, () => { r('K', Q(-10, -10, 1520, 1100));  })
  pen(5, () => each(2, i => { const x = -100 + i * 850; r('S', plus(Q(x, -10, 850, 1000), ...[44, 444].map(a => hole(Q(x + a, 330, 362, 610), x + a + 181)), move1(B('406,290! 406,34! 300,56 180,120 90,214 44,290!'), x), move1(B('444,34! 444,290! 806,290! 760,214 670,120 550,56'), x))) }))
  r('O', Q(-10, 976, 1520, 540))
  // the tall plants behind the chair
  at('banana', 1270, 1300, 1, 0, () => { for (const [a, l, w, c, b] of [[-118, 700, 170, 'M', -40], [-60, 640, 170, 'G', 50], [-96, 860, 190, 'G', 20], [-140, 520, 150, 'G', -60], [-34, 430, 150, 'M', 50]]) { const p = pol(0, -150, 170, a); ink(L([[0, -120], p]), 13); broad(c, p[0], p[1], a, l - 170, w, 5, b) } bold(() => { r('U', VES('150,-210! 140,-110 104,0!', .14)) }, 4); r('B', E(0, -210, 150, 22), 5); ink(O('-146,-150 0,-116 146,-150'), 4); ink(O('-130,-70 0,-36 130,-70'), 4); each(2, i => ink(NG(32 + i * 48, -70 + [12, 0][i], 18, 4), 4)) })
  at('monst', 220, 1330, 1, 0, () => { const l = [[-150, -520, -34, 1.05, 'G'], [40, -640, 6, 1.15, 'M'], [168, -430, 48, .95, 'G'], [10, -350, -8, 1, 'G']]; for (const [x, y, a] of l) ink(O([[0, -120], [x * .35, y * .6], [x, y]]), 8); for (const [x, y, a, k, c] of l) monstera(x, y, a, k, c); bold(() => r('O', VES('138,-190! 128,-90 100,0!', .14)), 4); within(VES('120,-150! 118,-90 92,-14!', .14), () => weave(-130, -132, 260, 122, 50, 4)) })
  // the hanging basket
  at('hang', 440, -30, 1, 0, () => {
    for (const x of [-92, 0, 92]) ink(L([[0, 20], [x, 190]]), 5); bit('Y', E(0, 34, 17), 5)
    for (const [x, a, l] of [[-56, 152, 84], [58, -150, 84], [0, 180, 96]]) heart('M', x, 184, a, l)
    r('Y', VES('112,190! 108,250 58,316!', .13)); ink(O('-106,222 0,246 106,222'), 5); ink(O('-94,262 0,284 94,262'), 4)
    const vine = (t, list) => { ink(O(t), 6); for (const [u, a, l, c] of list) { const { p } = along(t, u); heart(c, p[0], p[1], a, l) } }
    vine('-90,192 -130,204 -152,250 -146,310 -154,372', [[.26, 62, 68, 'G'], [.5, -48, 64, 'M'], [.76, 54, 62, 'G'], [1, 2, 62, 'M']])
    vine('90,192 130,204 150,244 148,284 156,326', [[.32, -62, 68, 'M'], [.64, 50, 66, 'G'], [1, -10, 66, 'M']]) })
  // the peacock chair: the rim runs from the back into the arms and down to the seat
  at('chair', 750, 1424, 1.03, 0, () => {
    const inner = SYM('0,-966 134,-944 236,-868 284,-762 274,-644 236,-548 226,-496 244,-446 262,-392 258,-330! 190,-318! 0,-300')
    bold(() => {
      r('B', SYM('0,-1014 156,-990 276,-904 332,-772 320,-634 282,-540 276,-504 298,-450 334,-396 352,-330! 240,-296! 0,-280')) }, 5)
    r('S', inner)
    const mid = E(0, -700, 122, 146)
    within(inner, () => { each(8, i => { const a = -207 + i * 33.4, e = b => pol(0, -676, b, a); ink(L([e(100), e(470)]), 5); if (i < 7) each(4, j => ink(ARC(0, -676, 182 + j * 30, a + 7, a + 26.4), 4)) }) })
    r('O', mid); within(E(0, -700, 96, 120), () => weave(-110, -830, 230, 260, 52, 4)); ink(E(0, -700, 122, 146), 6)
    within(P('-196,-520 -110,-556 0,-542 110,-556 196,-520 206,-486 240,-430 252,-392 236,-352 -236,-352 -252,-392 -240,-430 -206,-486'), () => weave(-258, -560, 520, 210, 46, 4))
    // the binding of the rim
    each(23, i => { const a = -219 + i * 11.7, p = [303 * Math.cos(a * Math.PI / 180), -700 + 287 * Math.sin(a * Math.PI / 180)], v = pol(0, 0, 13, a + 38); ink(L([[p[0] - v[0], p[1] - v[1]], [p[0] + v[0], p[1] + v[1]]]), 5) })
    for (const s of [-1, 1]) for (const [x, y] of [[264, -466], [284, -424]]) ink(L([[s * x, y], [s * (x + 22), y - 16]]), 5)
    // one woven apron from arm to arm under the cushion, and the two short legs it stands on
    bold(() => { for (const s of [-1, 1]) r('B', B([[212, -120], [276, -140], [272, -70], [262, 14], [224, 14], [218, -60]].map(([x, y], i) => `${s * x},${y}${i === 2 || i === 5 ? '' : '!'}`).join(' '))) }, 5)
    for (const s of [-1, 1]) for (const y of [-44, -28]) ink(L([[s * 220, y + 2], [s * 266, y - 4]]), 4)
    bold(() => r('S', B('-300,-320! 0,-300 300,-320! 304,-230 292,-160 276,-84! 180,-112 0,-126 -180,-112 -276,-84! -292,-160 -304,-230')), 5)
    within(B('-290,-240! 0,-206 290,-240! 280,-150! 0,-180 -280,-150!'), () => weave(-290, -250, 580, 110, 46, 4))
    ink(O('-298,-262 -180,-240 0,-228 180,-240 298,-262'), 5); ink(O('-284,-122 -180,-148 0,-162 180,-148 284,-122'), 5)
    bold(() => r('R', B('-214,-326 -196,-372 0,-394 196,-372 214,-326 190,-288 0,-266 -190,-288')), 3); ink(O('-200,-322 0,-292 200,-322'), 4)
    pillow(0, -440, 210, 176, 5, 'U', () => { ink(E(0, 0, 26, 26), 5); each(8, i => ink(PET(0, 0, i * 45, 7, 21, 10), 4)); for (const [x, y] of [[-34, -30], [34, -30], [-34, 30], [34, 30]]) dot(x, y, 3) })
    // the rolled ends of the arms
    for (const s of [-1, 1]) { r('B', E(s * 306, -336, 60, 54)); ink(E(s * 306, -336, 60, 54), 14); ink(O(SPIRAL(s * 306, -336, 38, 8, 90, s * -500, 30)), 5) }
  })
  // in front: a snake plant and the watering can
  at('snake', 1196, 1474, .9, 0, () => { each(6, i => blade(i % 2 ? 'M' : 'G', [-40, 40, -62, 62, -16, 18][i], -120, [-10, 12, -26, 26, -3, 6][i], [250, 230, 170, 180, 300, 200][i], 62, [-12, 14, -20, 22, 8, 10][i], false)); bold(() => r('P', VES('92,-130! 84,-50 62,0!', .16)), 4); ink(O('-60,-76 0,-60 60,-76'), 4) })
  at('can', 316, 1472, [-.88, .88], 0, () => { bold(() => { r('Y', B('70,-66! 150,-128 176,-190! 208,-180! 186,-100 74,-20!')); r('Y', VES('70,-150! 82,-70 86,0!', .14)) }, 4); r('Y', B('168,-214! 230,-190! 218,-166! 160,-190!'), 5); ink(O('-60,-150 -40,-226 40,-226 62,-150'), 12); ink(O('-76,-120 -130,-110 -126,-50 -82,-34'), 12); ink(O('-60,-74 0,-62 60,-74'), 4) })
}),
scene('entryhall', 'Coats in the Hall', () => {
  cam(620, 520, 1700); bg('S', 5)
  // panelling, floor, runner
  r('M', Q(-10, 640, 1520, 560), 5); r('B', Q(-10, 612, 1520, 34), 5); for (const x of [430, 640]) ink(L([[x, 672], [x, 940]]), 4); r('B', Q(-10, 1150, 1520, 50), 5)
  r('O', Q(-10, 1200, 1520, 310), 5); { const zs = [-70, 90, 280, 490, 742]; pen(4, () => each(4, j => each(8, i => (i + j) % 2 && face('S', [-760 + i * 340, 1500, zs[j]], [-420 + i * 340, 1500, zs[j]], [-420 + i * 340, 1500, zs[j + 1]], [-760 + i * 340, 1500, zs[j + 1]])))); r('B', Q(-10, 1150, 1520, 50), 5) }
  // the front door
  pen(5, () => { r('B', Q(1010, 60, 520, 1140)); r('R', Q(1052, 104, 480, 1096))
    r('S', plus(ARCH(1104, 150, 330, 440), hole(ARCH(1132, 182, 274, 382), 1269))); within(ARCH(1132, 182, 274, 382), () => { r('K', Q(1130, 150, 280, 420)); r('G', B('1130,470! 1200,420 1290,460 1410,410! 1410,570! 1130,570!')); r('Y', E(1269, 330, 78)); each(5, i => ink(L([pol(1269, 330, 78, i * 45 - 180), pol(1269, 330, 330, i * 45 - 180)]), 5)) }); ink(ARCH(1132, 182, 274, 382), 5)
    each(2, i => r('R', RR(1108 + i * 176, 720, 150, 380, 10))); each(2, i => r('O', RR(1134 + i * 176, 748, 98, 324, 8))); r('Y', RR(1190, 624, 160, 54, 12)); ink(L('1214,651 1326,651'), 5); bit('Y', RR(1062, 604, 50, 132, 12), 5); bit('O', E(1087, 648, 21), 6); ink(O('1077,642 1085,636 1093,638'), 4); dot(1087, 696, 6); ink(L('1087,698 1087,712'), 6) })
  // hat shelf and pegs
  pen(5, () => { r('B', Q(20, 150, 920, 30)); r('O', Q(40, 226, 880, 72)); for (const x of [90, 868]) r('B', B(`${x - 18},180! ${x + 18},180! ${x + 18},226! ${x - 18},226!`)) })
  at('boxes', 190, 150, 1, 0, () => { r('P', VES('112,-92! 108,0!', .06)); r('L', RR(-122, -122, 244, 40, 10)); ink(O('-60,-44 -40,-60 -20,-44 0,-60 20,-44 40,-60 60,-44'), 4) })
  at('hat', 724, 150, 1, -2, () => { bold(() => { r('Y', B('-90,-14! -84,-92 -40,-112 0,-100 40,-112 84,-92 90,-14!')); r('Y', B('-168,-10 -140,-26 0,-30 140,-26 168,-10 120,4 0,8 -120,4')) }, 2); r('R', B('-88,-50! 0,-38 88,-50! 90,-18! 0,-6 -90,-18!'), 5) })
  at('wool', 448, 150, 1, 0, () => { r('G', B('-92,0! -100,-26 -88,-50! 84,-50! 98,-26 92,0!')); r('O', B('-80,-50! -88,-74 -76,-96! 74,-96! 88,-74 80,-50!')); ink(O('-30,-72 0,-70 40,-73'), 4) })
  // the long coat
  const peg = x => { bit('Y', RR(x - 17, 236, 34, 46, 10), 5); ink(E(x, 246, 3), 4); ink(O([[x, 262], [x, 292], [x + 16, 304], [x + 30, 290]]), 9) }; [218, 380, 530, 772].forEach(peg)
  at('coat', 226, 318, [1, .83], 0, () => { bold(() => {
    r('U', SYM('40,16! 84,70 108,170 116,400 138,640! 0,664'))
    for (const s of [-1, 1]) r('U', B([[72, 56], [122, 104], [152, 230], [160, 390], [156, 520], [96, 528], [90, 390], [82, 260], [70, 170]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5].includes(i) ? '!' : ''}`).join(' '))) }, 5)
    for (const s of [-1, 1]) { r('K', B([[36, 14], [82, 86], [56, 120], [70, 142], [2, 270], [2, 130]].map(p => `${s * p[0]},${p[1]}!`).join(' ')), 5); bit('K', P([[s * 98, 470], [s * 157, 462], [s * 156, 520], [s * 96, 528]]), 5); r('K', B(`${s * 28},420! ${s * 88},412! ${s * 90},452! ${s * 30},460!`), 5); ink(O([[s * 60, 480], [s * 66, 560], [s * 74, 630]]), 4) }
    ink(L('4,270 4,656'), 5); each(4, i => ink(E(-20, 300 + i * 86, 9), 5)); ink(O('-34,18 0,-22 34,18'), 6); ink(O('-30,20 0,60 30,20'), 5) })
  // the scarf
  at('scarf', 540, 318, .96, 3, () => { bold(() => { r('R', B('-40,-20! 12,-26! 6,120 14,300 4,470! -62,466! -52,300 -56,120')); r('R', B('-20,-30! 40,-20! 60,120 54,260 66,380! 2,390! -8,240 -14,100')) }, 4)
    for (const [x, y, w] of [[-58, 330, 68], [-60, 390, 66], [0, 210, 54], [-2, 280, 60]]) r('Y', P([[x, y], [x + w, y - 2], [x + w, y + 30], [x, y + 32]]), 5); each(5, i => { ink(L([[-58 + i * 15, 470], [-62 + i * 16, 510]]), 5); ink(L([[8 + i * 14, 388], [6 + i * 16, 426]]), 5) }) })
  // the raincoat with its hood
  at('rain', 780, 318, .98, 0, () => { bold(() => {
    r('Y', SYM('44,40! 92,84 116,190 136,400 150,470! 0,492'))
    for (const s of [-1, 1]) r('Y', B([[72, 64], [124, 110], [150, 220], [160, 330], [158, 416], [98, 424], [92, 330], [82, 220]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5].includes(i) ? '!' : ''}`).join(' ')))
    r('Y', SYM('0,-22 50,-6 82,50 76,104! 40,120 0,130')) }, 5)
    r('O', SYM('0,14 34,24 50,60 42,96! 0,108'), 5); ink(L('0,130 0,488'), 5); each(3, i => ink(E(18, 190 + i * 90, 9), 5)); for (const s of [-1, 1]) { r('O', B(`${s * 34},300! ${s * 92},294! ${s * 98},336! ${s * 66},350 ${s * 32},340!`), 5); ink(L([[s * 100, 392], [s * 156, 386]]), 5) } ink(O('-16,16 0,-6 16,16'), 5) })
  // the bench with its cushion, boots under it
  const b = box(478, 1330, 330, 860, 300, 260, ['O', 'B', 'O']); each(2, i => r('S', W(b.front, Q(28 + i * 411, 46, 394, 224)), 5))
  bold(() => r('P', W(b.front, B('-14,-4! -28,-34 -8,-64! 430,-68 868,-64! 888,-34 874,-4! 430,0'))), 4); each(4, i => { const p = b.front(110 + i * 214, -36); at('q', p[0], p[1], 1, 0, () => { ink(NG(0, 0, 17, 4), 4) }) })
  // a pair of wellingtons; a pair of lace-ups, one tipped over
  { const well = (x, y, k) => at('well', x, y, k, 0, () => { bold(() => { r('G', B('-46,-196! 30,-196! 28,-110 38,-78 84,-58 104,-32 104,-14! -48,-14! -40,-100')); bit('B', B('-50,-16! 106,-16! 108,8! -50,8!')) }, 2); ink(L('-42,-166 26,-166'), 5); ink(O('-30,-84 -6,-66 24,-74'), 4) })
    const lace = (x, y, k, a) => at('lace', x, y, k, a, () => { bold(() => { r('R', B('-52,-128! -30,-138 14,-138 34,-128! 32,-92 62,-66 100,-48 108,-18! -52,-18! -46,-70')); bit('S', B('-56,-20! 112,-20! 112,8! -56,8!')) }, 2); r('S', B('-46,-120! -6,-112 28,-120! 30,-94 -4,-86 -46,-94!'), 4); each(2, i => { ink(L([[14 + i * 20, -74 + i * 18], [38 + i * 20, -62 + i * 14]]), 5) }) })
    const [x0, y0] = b.front(28, 262), [x1, y1] = b.front(439, 262); well(x0 + 72, y0, .82); well(x0 + 214, y0, .82); lace(x1 + 66, y1 - 10, .84, 0); lace(x1 + 198, y1, .98, 0) }
  // the mat, then the stand with two umbrellas
  r('L', P([V(170, 1500, 300), V(880, 1500, 300), V(890, 1500, 130), V(140, 1500, 130)]), 5); r('P', P([V(226, 1500, 270), V(826, 1500, 270), V(832, 1500, 160), V(206, 1500, 160)]), 4); each(5, i => { const [x, y] = V(300 + i * 114, 1500, 215); ink(P([[x - 26, y], [x, y - 14], [x + 26, y], [x, y + 14]]), 4) })
  at('stand', 1040, 1420, 1.06, 0, () => {
    const brolly = (x, a, c, h) => at('brolly', x, -90, 1, a, () => { bold(() => { bit('B', T('0,-380 0,-440 0,-486 14,-520 46,-526 64,-500 62,-474', [8, 8, 9, 9, 9, 9, 9])); r(c, B('-10,0! -40,-250 -46,-386! -26,-370 -16,-396! 0,-376 16,-396! 26,-370 46,-386! 40,-250 10,0!')) }, 4); ink(O('-16,-392 -18,-280 -7,-60'), 4); ink(O('16,-392 18,-280 7,-60'), 4); r(h, B('-38,-262! 0,-246 38,-262! 35,-222! 0,-206 -35,-222!'), 5) })
    r('S', E(0, -230, 86, 34), 5); brolly(-24, -5, 'R', 'Y'); brolly(28, 11, 'K', 'O')
    bold(() => r('G', B('-86,-230! -50,-208 0,-202 50,-208 86,-230! 78,-120 74,0! 40,12 0,15 -40,12 -74,0! -78,-120')), 4)
    ink(O('-62,-170 0,-150 62,-170'), 4); ink(O('-58,-44 0,-28 58,-44'), 4); each(3, i => ink(NG(-44 + i * 44, -98 + (i === 1 ? 6 : 0), 20, 4), 4)) })
}),
scene('pantry', 'Pantry Shelves', () => {
  bg('S', 5); r('M', Q(60, -10, 1380, 1520), 5); for (const [x, y] of [[600, 250], [800, 60], [1005, 210], [1210, 110], [590, 470], [860, 440], [1060, 480], [320, 850], [640, 880], [930, 820], [1140, 830], [1385, 900], [960, 1200], [440, 1190], [1370, 1190]]) spark(x, y, .9)
  const Y = [330, 690, 1050]
  pen(5, () => Y.forEach((y, j) => { r('B', Q(60, y, 1380, 34)); r('S', B([`60,${y + 34}!`, `1440,${y + 34}!`, ...Array.from({ length: 12 }, (_, i) => [`${1440 - i * 115 - 57},${y + 84}`, `${1440 - (i + 1) * 115},${y + 46}!`]).flat()].join(' '))); each(12, i => dot(117 + i * 115, y + 56, 5)) }))
  r('O', Q(60, 1410, 1380, 100), 5); each(3, i => ink(L([[260 + i * 460, 1410], [180 + i * 540, 1510]]), 4)); r('B', Q(-10, -10, 74, 1520), 5); r('B', Q(1436, -10, 80, 1520), 5)
  const jar = (x, y, w, h, c, lid, f, name = 'jar') => at(name, x, y, 1, 0, () => { bold(() => { r('K', RR(-w / 2, -h, w, h, 30)); r(lid, RR(-w / 2 + 6, -h - 40, w - 12, 48, 12)) }, 3); if (c) r(c, RR(-w / 2 + 16, -h * .78, w - 32, h * .78 - 14, 20), 4); f && f() })
  // top shelf
  jar(160, 330, 140, 230, 'Y', 'R', () => each(5, i => ink(O([[-38 + i * 18, -168], [-34 + i * 17, -90], [-36 + i * 18, -26]]), 4)))
  at('kettle', 400, 330, 1.12, 0, () => { bold(() => { r('R', B('70,-60! 138,-140! 162,-122! 96,-16!')); r('R', B('-96,0! -114,-70 -72,-128 0,-144 72,-128 114,-70 96,0!')) }, 4); ink(O('-64,-138 -62,-216 0,-240 62,-216 64,-138'), 12); ink(E(0, -156, 14), 5); ink(O('-52,-118 0,-106 52,-118'), 4); ink(O('-86,-74 -92,-46 -84,-20'), 4); each(3, i => daisyInk(-40 + i * 40, -58 + (i === 1 ? 8 : 0), 17)) })
  at('bowls', 690, 330, 1, 0, () => { bold(() => { r('U', VES('104,-70! 90,-20 46,0!', .12)); r('S', VES('98,-126! 86,-78 50,-56!', .12)); r('P', VES('92,-180! 80,-130 50,-112!', .12)) }, 3); each(4, i => ink(E(-60 + i * 40, -34 + (i % 3 ? 4 : 0), 8), 4)); ink(O('-84,-104 0,-90 84,-104'), 4) })
  jar(900, 330, 150, 190, 'O', 'G', () => { for (const [x, y] of [[-34, -120], [4, -128], [36, -110], [-20, -84], [22, -76], [-40, -46], [0, -44], [38, -40]]) ink(E(x, y, 11, 8, x), 4) })
  at('jug', 1110, 330, 1, 0, () => { bold(() => { r('Y', B('58,-150! 118,-162 130,-90 96,-46 62,-40! 66,-68! 92,-84 98,-124 62,-124!')); r('Y', VES('58,-220! 48,-180 84,-90 58,0!', .16)) }, 4); r('S', E(0, -220, 58, 12), 4); ink(O('-62,-110 0,-94 62,-110'), 4); ink(O('-64,-72 0,-54 64,-72'), 4) })
  jar(1320, 330, 170, 200, 'P', 'L', () => { for (const [x, y] of [[-36, -114], [14, -116], [42, -76], [-10, -72], [-44, -44], [24, -38]]) ink(plus(E(x, y, 13), L([[x + 12, y - 5], [x + 24, y - 12]]), L([[x - 12, y + 5], [x - 24, y + 12]])), 4) })
  // second shelf: bread, a cheese with its guest, jam
  at('basket', 240, 690, 1, 0, () => { bold(() => { for (const [x, a, c] of [[-70, -16, 'O'], [-6, -2, 'B'], [62, 14, 'O']]) at('loaf', x, -40, 1, a, () => { r(c, RR(-32, -210, 64, 210, 32)); each(3, i => ink(O([[-16, -160 + i * 38], [6, -168 + i * 38], [18, -156 + i * 38]]), 5)) }); r('Y', B('-140,-120! 140,-120! 116,0! -116,0!')) }, 4); for (const x of [-78, 0, 78]) { ink(plus(L([[x - 22, -84], [x - 22, -26]]), L([[x, -84], [x, -26]]), L([[x + 22, -84], [x + 22, -26]])), 4) } for (const x of [-39, 39]) ink(plus(L([[x - 8, -74], [x + 8, -74]]), L([[x - 8, -55], [x + 8, -55]]), L([[x - 8, -36], [x + 8, -36]])), 4) })
  at('jam', 480, 690, 1, 0, () => { bold(() => { r('R', RR(-66, -150, 132, 150, 26)); r('S', B('-84,-140! -70,-168 -56,-206 0,-214 56,-206 70,-168 84,-140! 56,-150 28,-138 0,-150 -28,-138 -56,-150')) }, 3); ink(O('-60,-172 0,-162 60,-172'), 6); r('S', RR(-44, -112, 88, 66, 10), 4); ink(B('0,-60! -22,-82 -12,-98 0,-86! 12,-98 22,-82'), 4) })
  at('dome', 760, 690, 1.04, 0, () => { bold(() => { r('B', B('-160,-20! -150,0! 150,0! 160,-20!')); r('K', B('-134,-22! -138,-130 -80,-206 0,-222 80,-206 138,-130 134,-22!')) }, 4); r('Y', P('-96,-26 92,-26 92,-96 -96,-62'), 5); r('Y', P('-96,-62 92,-96 60,-128 -40,-104'), 5); for (const [x, y, q] of [[-50, -48, 9], [10, -54, 12], [60, -50, 9]]) ink(E(x, y, q), 4); ink(E(0, -238, 15), 6); ink(O('-104,-120 -84,-168 -50,-188'), 4) })
  at('mouse', 965, 690, .82, 0, () => { bold(() => { r('S', B('-70,-20 -76,-70 -40,-116 20,-120 66,-80 74,-20 40,2 -50,2')); r('S', B('-124,-58! -96,-104 -50,-126 -14,-104 -10,-64 -50,-38 -96,-42')) }, 3); r('P', E(-34, -128, 34, 36), 5); dot(-82, -84, 7, 8); dot(-126, -58, 8, 7); ink(L('-104,-56 -140,-36'), 4); ink(L('-100,-52 -128,-20'), 4); ink(O('60,-12 120,4 150,-30 190,-10'), 7); ink(O('-14,0 0,-40 40,-54 62,-30'), 4) })
  at('oil', 1170, 690, .92, 0, () => { bold(() => { r('G', B('-24,-290! 24,-290! 26,-210 56,-170 60,-20 50,0! -50,0! -60,-20 -56,-170 -26,-210')); r('B', RR(-22, -322, 44, 40, 8)) }, 3); r('S', RR(-46, -140, 92, 88, 8), 4); leaf(-22, -78, -40, 58, 28, 'G') })
  jar(1330, 690, 160, 220, 'M', 'Y', () => { for (const [x, y, a] of [[-36, -130, 20], [16, -130, -20], [-10, -86, 80], [36, -74, 10], [-40, -44, -10], [10, -36, 50]]) ink(B([[-17, -6], [0, -10], [17, -4], [10, 8], [-10, 8]].map(([u, v]) => { const c = Math.cos(a / 57.3), s = Math.sin(a / 57.3); return `${x + u * c - v * s},${y + u * s + v * c}` }).join(' ')), 4) })
  // third shelf: garlic, pie, eggs, honey
  at('plait', 160, 1050, 1, 0, () => { bit('Y', RR(-15, -356, 30, 30, 8), 5); ink(O('0,-336 0,-316 14,-306 24,-318'), 8); ink(E(2, -296, 13), 6); ink(L('0,-282 0,-206'), 9); bold(() => { for (const [x, y, k] of [[-30, -190, 1], [32, -164, 1.05], [-26, -112, 1.1], [30, -76, 1.1], [-14, -34, 1.05]]) at('bulb', x, y, k, x > 0 ? -14 : 14, () => { r('S', B('0,-52! 12,-28 46,-6 34,32 0,40 -34,32 -46,-6 -12,-28')); ink(O('0,-34 -14,0 -6,34'), 4); ink(O('0,-34 14,0 8,34'), 4) }) }, 3) })
  at('pie', 440, 1050, 1, 0, () => { bold(() => { r('L', B('-26,-30! 26,-30! 60,0! -60,0!')); r('L', B('-168,-62! 168,-62! 150,-28 0,-22 -150,-28')); r('O', B('-140,-64! -110,-126 -60,-146 0,-152 60,-146 110,-126 140,-64!')) }, 4); r('B', B('-150,-86 -120,-104! -90,-84 -60,-104! -30,-82 0,-102! 30,-82 60,-104! 90,-84 120,-104! 150,-86 130,-60! 0,-56 -130,-60!'), 5); for (const x of [-44, 0, 44]) ink(O([[x, -136 + Math.abs(x) * .1], [x * 1.1 + 4, -120], [x * 1.1, -108]]), 5) })
  at('eggs', 760, 1050, 1, 0, () => { bold(() => { each(4, i => r(i % 2 ? 'S' : 'O', B(`${-96 + i * 64},-150 ${-68 + i * 64},-116 ${-66 + i * 64},-70 ${-126 + i * 64},-70 ${-124 + i * 64},-116`))); r('U', B('-148,-92! 148,-92! 122,0! -122,0!')) }, 4); ink(L('-140,-64 140,-64'), 5); each(5, i => daisyInk(-92 + i * 46, -32, 14)) })
  at('honey', 1010, 1050, 1, 0, () => { bold(() => { r('Y', B('-60,-160! -84,-120 -84,-40 -60,0! 60,0! 84,-40 84,-120 60,-160!')); r('B', RR(-58, -196, 116, 42, 10)) }, 4); r('S', NG(0, -78, 48, 6, 0), 4); ink(NG(0, -78, 12, 6, 0), 4); ink(L('30,-196 72,-262'), 9); bit('O', E(82, -280, 24, 34, 32), 5) })
  at('tins', 1270, 1050, 1, 0, () => { bold(() => { r('R', VES('88,-116! 88,0!', .14)); r('G', VES('72,-224! 72,-128!', .14)) }, 3); r('S', E(0, -224, 72, 10), 4); ink(O('-70,-80 0,-68 70,-80'), 4); ink(O('-70,-28 0,-16 70,-28'), 4); ink(O('-60,-176 0,-162 60,-176'), 4); each(3, i => spark(-40 + i * 40, -50 + (i === 1 ? 6 : 0), .8)) })
  // on the floor: flour, carrots, a pumpkin
  at('sack', 240, 1460, 1, 0, () => { bold(() => { r('S', B('-130,0! -150,-110 -118,-220 -104,-254! -124,-300 -60,-316 0,-300 60,-316 124,-300 104,-254! 118,-220 150,-110 130,0! 0,14')) }, 5); r('R', B('-112,-262! 0,-244 112,-262! 114,-236! 0,-218 -114,-236!'), 5); ink(O('-60,-300 -50,-280 -56,-262'), 4); ink(O('40,-304 36,-280 46,-262'), 4); ink(O('0,-64 0,-110 0,-186'), 5); for (const s of [-1, 1]) each(4, i => ink(PET(s * 3, -84 - i * 26, s > 0 ? -38 : -142, 4, 46, 20), 4)); ink(PET(0, -186, -90, 0, 44, 20), 4); ink(O('-116,-60 -100,-24 -60,-10'), 4) })
  at('crate', 700, 1466, 1, 0, () => { r('S', Q(-204, -170, 408, 160), 5)
    each(4, i => at('carrot', -144 + i * 96, -150, 1, [-8, 4, -5, 7][i], () => { const q = [1, .84, 1.08, .9][i], T1 = t => t.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return `${x},${-54 + (y + 54) * q}` }).join(' '); r('G', LOBES(T1('-9,-54 -30,-78 -34,-108 -20,-134 0,-146 20,-134 34,-108 30,-78 9,-54'), .52), 5); ink(L(T1('0,-60 0,-126')), 4); ink(L(T1('-3,-70 -20,-104')), 4); ink(L(T1('3,-70 20,-104')), 4)
      bold(() => r('O', B('-34,-16 -28,-58 0,-68 28,-58 34,-16 24,36 -24,36')), 4); ink(L('-20,-32 0,-30'), 4); ink(L('8,-10 24,-12'), 4) }))
    bold(() => each(2, j => r('B', Q(-214, -156 + j * 92, 428, 60))), 4); for (const x of [-192, 192]) each(2, j => dot(x, -126 + j * 92, 6)); for (const [x, y] of [[-110, -136], [40, -118], [-60, -42], [90, -28]]) ink(L([[x, y], [x + 90, y + 4]]), 4) })
  at('pumpkin', 1200, 1462, 1.08, 0, () => { bold(() => { r('G', B('-16,-190! -22,-240 -50,-262! -14,-276! 14,-240 20,-190!')); r('O', B('-60,-196 -140,-186 -176,-110 -150,-20 -70,4 0,8 70,4 150,-20 176,-110 140,-186 60,-196 0,-186')) }, 5); r('O', B('0,-188 -56,-160 -70,-96 -50,-20 0,8 50,-20 70,-96 56,-160'), 5); ink(O('-94,-170 -126,-120 -122,-60 -98,-22'), 5); ink(O('94,-170 126,-120 122,-60 98,-22'), 5); ink(O('16,-226 60,-240 70,-210 96,-222'), 5) })
}),
scene('artstudio', "Painter's Studio", () => {
  cam(700, 480, 1700); bg('S', 5)
  // the high window
  pen(5, () => { within(Q(66, -10, 568, 860), () => { r('K', Q(60, -10, 580, 860)); r('G', LOBES('60,640 60,560 150,500 250,520 330,560 430,500 540,520 640,470 660,640 660,1000 60,1000', .4)) }); cloud(210, 300, .6, 'S', 0); cloud(486, 112, .5, 'S', 0)
    r('B', plus(Q(36, -10, 628, 880), ...[0, 1].flatMap(i => [0, 1].map(j => hole(Q(70 + i * 290, 24 + j * 420, 270, 392), 205 + i * 290))))); r('B', Q(20, 846, 660, 40)) })
  // canvases on the wall
  pen(5, () => { r('B', Q(980, 60, 230, 280)); r('M', Q(1008, 88, 174, 224)); at('v', 1095, 296, .9, 0, () => { for (const [a, b] of [[-40, -130], [36, -140], [0, -170]]) ink(L([[0, -50], [a, b]]), 5); for (const [a, b] of [[-42, -132], [40, -138], [0, -178]]) ink(ROUND(a, b, 20, 5), 4); r('U', VES('24,-70! 40,-36 26,0!', .2)) })
    r('O', Q(1256, 90, 200, 220)); r('S', Q(1284, 118, 144, 164)); r('G', B('1356,156 1382,170 1384,200 1400,236 1380,266 1356,270 1332,266 1312,236 1328,200 1330,170'), 5); ink(O('1356,156 1358,140 1368,130'), 6); ink(PET(1360, 146, -20, 0, 40, 18), 4); ink(O('1334,232 1340,248 1352,256'), 4)
    r('Y', Q(1240, 372, 222, 268)); r('K', Q(1270, 402, 162, 208)); ink(O('1351,500 1354,560 1350,608'), 6); r('Y', PET(1352, 580, -24, 2, 58, 30), 4); r('G', PET(1352, 592, -152, 2, 60, 32), 4); r('O', ROUND(1351, 474, 42, 9), 5); ink(E(1351, 474, 17), 5) })
  r('O', Q(-10, 1090, 1520, 420), 5); r('B', Q(-10, 1052, 1520, 40), 5); each(6, i => seg(4, [-760 + i * 560, 1500, 0], [-760 + i * 560, 1500, 1200]))
  // canvases leaning at the wall
  at('lean', 1260, 1180, 1, 0, () => { r('S', P('-60,-470 170,-440 190,0 -40,20')); r('B', P('-130,-330 90,-350 110,24 -112,44')); r('S', P('-104,-300 66,-318 82,0 -88,14')); ink(L('-104,-300 82,0'), 5); ink(L('66,-318 -88,14'), 5) })
  // the easel
  at('easel', 620, 1410, 1.12, 0, () => {
    r('B', P('-14,-760 20,-760 104,-44 66,-44'), 5)
    bold(() => {
      for (const s of [-1, 1]) r('O', P([[s * 26, -1010], [s * 66, -1010], [s * 262, 0], [s * 218, 0]])); r('O', P('-24,-1080 24,-1080 24,-240 -24,-240')); r('O', Q(-222, -196, 444, 36))
      r('S', Q(-310, -880, 620, 540)); r('B', P('-350,-340 350,-340 350,-288 -350,-288')); r('B', RR(-70, -920, 140, 58, 10))
    }, 5)
    const pic = Q(-280, -850, 560, 480); within(pic, () => { r('Y', Q(-290, -860, 580, 260)); r('L', P('-290,-600 -200,-730 -130,-660 -20,-790 90,-650 160,-710 290,-600')); r('U', Q(-290, -604, 580, 240)); r('G', LOBES('-290,-590 -290,-640 -220,-660 -160,-630 -120,-600 -200,-580', .4)); r('G', B('60,-370! 120,-430 200,-440 290,-480! 290,-360!')); r('G', B('-290,-440! -200,-420 -120,-360! -290,-360!')) }); ink(pic, 6)
    r('O', E(180, -780, 34), 5); at('boat', 10, -470, 1, 0, () => { r('S', B('8,-190! 66,-120 84,-36! 8,-36!'), 5); r('R', B('-8,-160! -30,-90 -70,-36! -8,-36!'), 5); r('B', B('-94,-26! 96,-26! 66,14! -60,14!'), 5); ink(L('0,-200 0,-26'), 6) }); for (const [x, y, w] of [[-190, -520, 50], [170, -540, 44], [190, -480, 40], [-60, -420, 50]]) ink(O([[x - w, y], [x - w / 2, y - 7], [x, y], [x + w / 2, y - 7], [x + w, y]]), 4)
    for (const [x, c] of [[-280, 'R'], [-190, 'U']]) bit(c, RR(x, -372, 74, 32, 10), 5); ink(L('60,-352 230,-352'), 10)
  })
  // the stool with palette, jar and tubes
  at('stool', 1180, 1430, 1.08, 0, () => {
    bold(() => { r('B', P('-60,-350 -20,-350 -40,0 -84,0')); for (const s of [-1, 1]) r('O', P([[s * 110, -360], [s * 150, -360], [s * 196, 0], [s * 150, 0]])); r('O', Q(-154, -150, 308, 34)); r('O', B('-206,-356 -150,-316 0,-302 150,-316 206,-356! 206,-388! -206,-388!')); r('O', E(0, -388, 206, 58)) }, 5)
    at('jar', -92, -392, 1.06, 0, () => { for (const [a, l, w, c, v] of [[-106, 236, 13, 'R', 0], [-91, 292, 15, 'Y', 1], [-76, 244, 11, 'U', 2], [-60, 226, 14, 'G', 0]]) { ink(L([pol(0, -60, 30, a), pol(0, -60, l - 96, a)]), 8); const p = pol(0, -60, l - 100, a), q = sh => move2(sh, p[0], p[1], a); bit(c, q(v === 1 ? B(`26,${-w}! 66,${-w - 5}! 74,0 66,${w + 5}! 26,${w}!`) : B(`26,${-w}! 44,${-w - 5} 66,${-w * .7} 88,0! 66,${w * .7} 44,${w + 5} 26,${w}!`)), 5); bit('E', q(P(`-4,-7 28,${-w} 28,${w} -4,7`)), 5); ink(q(L('42,0 60,0')), 4) } bold(() => r('K', VES('54,-120! 56,-60 50,0!', .18)), 3); ink(O('-42,-84 0,-74 42,-84'), 4) })
    bold(() => r('S', B('-20,-396 10,-440 100,-452 190,-430 216,-394 180,-366 120,-376 96,-352 20,-352')), 3); ink(E(166, -396, 17, 9), 5); for (const [x, y, c] of [[24, -400, 'R'], [66, -428, 'Y'], [118, -430, 'G'], [50, -374, 'U']]) ink(ROUND(x, y, 13, 5, .5), 4)
  })
  // a pot of paint and a rag on the floor
  at('tin', 160, 1440, 1.1, 0, () => { bold(() => r('L', VES('92,-150! 88,0!', .2)), 4); r('P', E(0, -150, 78, 15), 4); r('P', B('-60,-140! -58,-70 -44,-62 -38,-90 -22,-94 -14,-44 4,-40 12,-120!'), 5); ink(O('-92,-140 -70,-226 0,-250 70,-226 92,-140'), 6) })
  for (const [x, y, a, c] of [[470, 1440, -12, 'R'], [905, 1444, 14, 'Y']]) at('tube', x, y, 1, a, () => { bold(() => { r(c, B('-96,-34! -92,0 -96,34! 30,26 62,12! 62,-12! 30,-26')); r('S', Q(62, -16, 34, 32)) }, 3); ink(L('-78,-34 -78,34'), 5); ink(L('-40,-12 14,-10'), 4); ink(L('-40,8 14,8'), 4) })
}),
scene('livingroom', 'Lamplight and Sofa', () => {
  cam(750, 520, 1700); bg('Y', 5)
  // striped paper: a broad and a narrow band by turns
  each(8, i => r('S', Q(24 + i * 196, -10, 98, 1070), 4))
  r('B', Q(-10, 1050, 1520, 46), 5); r('O', Q(-10, 1096, 1520, 414), 5); each(5, i => i !== 2 && seg(4, [-1100 + i * 925, 1500, 0], [-1100 + i * 925, 1500, 1200]))
  // a large landscape and two small pictures beside it
  pen(5, () => {
    const V0 = [446, 91, 442, 328]; r('B', Q(404, 49, 526, 412)); r('K', Q(...V0)); within(Q(...V0), () => { r('S', E(770, 180, 48)); r('L', P('440,330 590,160 690,262 770,206 900,330 900,360 440,360')); r('G', B('430,330! 560,282 700,330 900,290! 900,430! 430,430!')); r('U', B('640,430! 600,380 690,352 660,318! 684,318! 744,356 690,388 760,430!')); }); at('fir', 520, 392, .62, 0, () => r('G', B('0,-210! 34,-140! 20,-140! 52,-80! 30,-80! 70,-10! -70,-10! -30,-80! -52,-80! -20,-140! -34,-140!'))); ink(Q(...V0), 5)
    r('O', Q(972, 49, 232, 190)); r('S', Q(1000, 77, 176, 134)); for (const [x, y] of [[1050, 128], [1126, 122]]) { const s = ROUND(x, y, 25, 6); bit('R', s, 4); ink(E(x, y, 9), 4) } ink(O('1088,206 1080,176 1056,154'), 5); ink(O('1088,206 1096,172 1120,150'), 5); ink(PET(1088, 200, -20, 4, 48, 20), 4); ink(PET(1088, 200, -160, 4, 48, 20), 4)
    r('O', Q(972, 271, 232, 190)); r('S', Q(1000, 299, 176, 134)); at('boat', 1088, 402, 1, 0, () => { r('U', P('-88,6 -58,6 -44,20 42,20 56,6 88,6 88,37 -88,37'), 5); bit('R', P('-6,-94 -6,-18 -56,-18'), 5); bit('Y', P('8,-84 8,-18 50,-18'), 5); bit('B', B('-66,-8! 66,-8! 42,20! -44,20!'), 5) })
  })
  // the lamp beside the sofa
  at('lamp', 178, 1240, [1, 1.12], 0, () => { bold(() => { slab('B', 'B', 0, -20, 96, 25, 15); r('B', Q(-19, -690, 38, 660)); r('O', VES('30,-74! 33,-50 42,-24!', .2)); r('O', B('-86,-960! 86,-960! 100,-850 146,-690! 0,-664 -146,-690! -100,-850')) }, 5); each(5, i => ink(O([[-60 + i * 30, -946], [-74 + i * 37, -840], [-104 + i * 52, -690 + [8, 16, 20, 16, 8][i]]]), 4)); ink(L('60,-672 60,-610'), 4); dot(60, -602, 8) })
  // the sofa
  at('sofa', 768, 1262, [1.1, 1.02], 0, () => {
    bold(() => {
      for (const s of [-1, 1]) r('B', B(`${s * 380},-60! ${s * 440},-60! ${s * 430},-20 ${s * 424},10! ${s * 392},10!`))
      r('G', B('-420,-300! -430,-470 -390,-540 -250,-566 -100,-560 0,-590 100,-560 250,-566 390,-540 430,-470 420,-300!'))
      r('G', Q(-420, -170, 840, 122))
      for (const s of [-1, 1]) { r('G', B(`${s * 6},-240! ${s * 4},-450 ${s * 20},-486 ${s * 190},-496 ${s * 360},-480 ${s * 376},-440 ${s * 370},-240!`)); r('G', B(`${s * 3},-270 ${s * 20},-296 ${s * 190},-302 ${s * 360},-296 ${s * 384},-270 ${s * 384},-190 ${s * 366},-168 ${s * 190},-164 ${s * 20},-168 ${s * 3},-190`)) }
      for (const s of [-1, 1]) r('G', B([[366, -44], [364, -260], [348, -330], [370, -392], [430, -414], [494, -390], [512, -330], [488, -270], [482, -44]].map((p, i) => `${s * p[0]},${p[1]}${i % 8 ? '' : '!'}`).join(' ')))
    }, 5)
    for (const s of [-1, 1]) { ink(O([[s * 390, -326], [s * 408, -366], [s * 446, -374], [s * 474, -346], [s * 462, -312], [s * 432, -308], [s * 424, -334]]), 5); ink(O([[s * 392, -90], [s * 396, -200], [s * 388, -260]]), 4); ink(O([[s * 460, -90], [s * 458, -200], [s * 466, -254]]), 4); ink(O([[s * 14, -252], [s * 190, -246], [s * 372, -252]]), 4) } each(6, i => ink(L([[-380 + i * 84, -146], [-380 + i * 84, -66]]), 4))
    pillow(-262, -366, 200, 186, -10, 'R', () => { ink(NG(0, 0, 34, 4), 5); ink(NG(0, 0, 18, 4), 4); for (const [x, y] of [[-34, -32], [34, -32], [-34, 32], [34, 32]]) dot(x, y, 4) }); pillow(-118, -350, 160, 150, 9, 'Y', () => each(4, i => ink(L([[-34 + i * 22, -60], [-34 + i * 22, 60]]), 4)))
    // the throw: gathered over the back, spread on the seat, then broken over the cushion's edge
    const back = B('158,-562! 210,-588 288,-592 340,-558! 342,-480 334,-390 346,-302! 250,-292 138,-302! 152,-390 158,-480'), seat = B('138,-302! 250,-292 346,-302! 356,-280 360,-250! 240,-236 112,-248! 120,-278'), hem = '102,-150 168,-142 236,-149 300,-142 360,-154', drop = B('112,-248! 240,-236 360,-250! 366,-200 360,-154! 300,-142 236,-149 168,-142 102,-150! 104,-196')
    bold(() => { r('P', back); r('P', seat); r('P', drop) }, 4)
    within(back, () => { r('Y', B('150,-448! 250,-436 350,-448! 350,-410! 250,-398 150,-410!'), 5); r('Y', B('130,-346! 250,-336 360,-346! 360,-316! 250,-306 130,-316!'), 5) }); ink(back, 6)
    within(drop, () => r('Y', B('80,-212! 150,-200 220,-202! 296,-200 380,-212! 380,-176! 296,-164 220,-166! 150,-164 80,-176!'), 5)); ink(drop, 6)
    // the fringe is knotted into the hem: a small knot on the edge, below it two threads that part
    each(11, i => { const { p: [x, y] } = along(hem, (i + .5) / 11), q = (i % 3 - 1) * 1.5; dot(x, y + 5, 5, 6); ink(plus(O([[x, y + 4], [x - 4, y + 16], [x - 5 + q, y + 31]]), O([[x, y + 4], [x + 4, y + 16], [x + 6 + q, y + 30]])), 4) })
    for (const t of ['204,-578 190,-530 196,-458', '252,-582 254,-530 248,-456', '300,-576 310,-530 302,-458', '196,-392 190,-370 192,-350', '300,-392 304,-370 302,-350', '296,-152 300,-186 288,-228', '220,-148 216,-184 226,-226', '150,-146 154,-186 160,-228', '196,-290 180,-272 172,-256', '300,-292 308,-274 312,-260']) ink(O(t), 4)
  })
  // rug and coffee table
  // a braided rug: plain coils and two plaited ones, their strands laid at even steps along the oval
  { const oval = (a, b, n) => { const q = Array.from({ length: 721 }, (_, i) => pol(0, 0, 1, i / 2)), s = [0]; for (let i = 1; i < 721; i++) s.push(s[i - 1] + Math.hypot((q[i][0] - q[i - 1][0]) * a, (q[i][1] - q[i - 1][1]) * b * 2.6)); return Array.from({ length: n }, (_, i) => s.findIndex(v => v >= s[720] * i / n) / 2) }, at1 = (a, b, d) => { const [u, v] = pol(0, 0, 1, d); return [770 + a * u, 1387 + b * v] }
    const plait = (a, b, a1, b1, n, turn) => { for (const d of oval(a, b, n)) { const p = at1(a, b, d), q = at1(a1, b1, d + turn), m = at1((a + a1) / 2, (b + b1) / 2, d + turn * .3); ink(O([p, m, q]), 4) } }
    r('U', E(770, 1387, 670, 101), 5); r('Y', E(770, 1387, 640, 95), 4); r('U', E(770, 1387, 560, 77), 4); r('S', E(770, 1387, 500, 64), 4); r('Y', E(770, 1387, 420, 47), 4); plait(640, 95, 560, 77, 72, 3.2); plait(500, 64, 420, 47, 50, 4) }
  at('table', 0, 26, 1, 0, () => { bold(() => { for (const x of [494, 1066]) face('B', [x - 24, 1300, 330], [x + 24, 1300, 330], [x + 19, 1472, 330], [x - 19, 1472, 330]); for (const x of [440, 1120]) face('B', [x - 24, 1300, 110], [x + 24, 1300, 110], [x + 17, 1502, 110], [x - 17, 1502, 110]); box(780, 1318, 220, 760, 36, 290, ['B', 'B', 'O']) }, 5) })
  // two books in the table's own perspective, their covers seen from above
  at('books', 0, 26, 1, 0, () => { let a, b; bold(() => { a = box(842, 1282, 205, 268, 34, 230, ['U', 'S', 'U'], 7) }, 3); ink(L([a.front(14, 9), a.front(14, 26)]), 4); ink(L([a.front(254, 9), a.front(254, 26)]), 4)
    bold(() => { b = box(826, 1248, 205, 206, 32, 160, ['R', 'S', 'R'], -9) }, 3); ink(L([b.front(14, 8), b.front(14, 24)]), 4); ink(L([b.front(192, 8), b.front(192, 24)]), 4)
    ink(P([b.top(30, 24), b.top(176, 24), b.top(176, 136), b.top(30, 136)]), 4); ink(P([b.top(103, 48), b.top(140, 80), b.top(103, 112), b.top(66, 80)]), 4) })
  at('bowl', ...V(566, 1311, 200), .86, 0, () => { bold(() => { r('R', APPLE(-62, -92, 40)); r('R', APPLE(60, -90, 40)); r('G', APPLE(2, -108, 42)); r('K', VES('128,-82! 108,-26 52,0!', .12)) }, 3); for (const [x, y] of [[-62, -122], [60, -120], [2, -140]]) ink(O([[x, y], [x + 2, y - 12], [x + 10, y - 22]]), 6); ink(O('-94,-50 0,-34 94,-50'), 4) })
  // the plant on the right
  at('fig', 1370, 1362, .96, 0, () => {
    bold(() => { vessel('O', '100,-190! 90,-90 68,0!', .27, 'O'); r('B', E(0, -186, 82, 19), 5) }, 4); for (const [x, y] of [[-46, -188], [40, -180], [-22, -176], [58, -190]]) dot(x, y, 4, 3); ink(O('-88,-130 0,-108 88,-130'), 4); ink(O('-78,-60 0,-40 78,-60'), 4)
    ink(O('-14,-176 -5,-190 2,-240 6,-330 -8,-480 0,-600'), 11); ink(O('16,-178 4,-190 1,-230'), 6)
    // leaves of every age: old ones low and hanging, one turned edge-on, the youngest still rolled
    for (const [x, y, a, l, w, b] of [[2, -404, -30, 118, 100, 8], [0, -258, -176, 118, 94, -12], [4, -290, -38, 118, 100, 12], [3, -366, -160, 142, 116, 18], [-6, -510, -36, 134, 106, 8], [-4, -486, -136, 126, 98, 14], [0, -584, -96, 150, 96, 14]]) broad('G', x, y, a, l, w, 3, b) })
}),
scene('bunkbeds', 'Blanket Fort', () => {
  bg('U', 5)
  // the room behind: window with a moon, a shelf
  pen(5, () => { within(Q(560, 40, 380, 330), () => { r('L', Q(550, 30, 400, 350)); r('Y', W((u, v) => [742 + u * .74 + v * .3, 158 - u * .3 + v * .74], [['M', 30, -95], ['C', -122, -118, -122, 118, 30, 95], ['C', -42, 52, -42, -52, 30, -95], ['Z']])); r('Y', STAR(866, 120, 38)); r('Y', STAR(622, 270, 36)); r('Y', STAR(850, 290, 34)) }); r('B', plus(Q(526, 6, 448, 398), hole(Q(560, 40, 380, 330), 750))) 
    for (const s of [-1, 1]) at('drape', 750 + s * 250, 0, [s, 1], 0, () => { r('P', B('-60,-20! 70,-20! 84,200 74,430! 40,440 0,430 -30,442! -10,300 -40,140')); ink(O('-14,0 14,200 6,410'), 4); ink(O('34,0 44,200 40,410'), 4) }) })
  for (const [x, y, q, a] of [[50, 52, 18, 0], [142, 112, 14, 20], [214, 38, 15, -14], [304, 104, 18, 10], [364, 34, 13, 0], [386, 232, 15, 24], [18, 176, 12, 10], [1130, 74, 18, -8], [1124, 262, 14, 12], [1206, 30, 13, 16], [1268, 116, 16, 0], [1352, 48, 18, 14], [1436, 118, 13, -10], [1470, 38, 15, 6]]) ink(STAR(x, y, q, 5, .5, a - 90), 4)
  r('O', Q(-10, 1180, 1520, 330), 5); each(6, i => ink(L([[i * 300 + 20, 1180], [750 + (i * 300 + 20 - 750) * 1.7, 1510]]), 4))
  r('S', E(750, 1330, 720, 120), 5)
  // the chairs that carry it
  for (const s of [-1, 1]) at('chair', 750 + s * 540, 1330, [s, 1], 0, () => bold(() => {
    r('B', B('-90,-1072! -40,-1108 60,-1108 110,-1072! 110,-1020! 60,-1048 -40,-1048 -90,-1020!'))
    for (const x of [-110, 131]) r('B', B(`${x + 23},-1086! ${x + 16},-1100! ${x + 26},-1122 ${x},-1148 ${x - 26},-1122 ${x - 16},-1100! ${x - 23},-1086! ${x - 23},0! ${x + 23},0!`)) }, 4))
  for (const s of [-1, 1]) at('slats', 750 + s * 540, 1330, [s, 1], 0, () => { for (const [x, y] of [[-44, 1040], [10, 1047], [64, 1040]]) r('O', B(`${x - 16},${-y}! ${x + 16},${-y}! ${x + 16},-890! ${x - 16},-890!`), 5) })
  // the inside
  r('L', P('250,480 1250,480 1290,1310 210,1310'), 5)
  within(P('300,520 1200,520 1290,1310 210,1310'), () => { r('S', B('470,470! 1030,470! 1130,1010! 370,1010!'), 4); for (const [a, b, c] of [[560, 540, 500], [620, 612, 596], [680, 676, 690], [820, 826, 812], [880, 890, 906], [940, 962, 1000]]) ink(O([[a, 470], [(a + b) / 2, 640], [b + (c - b) * .2, 812]]), 4); for (const [x, y, s] of [[556, 700, 1], [944, 720, -1]]) ink(O([[x, y], [x + 26 * s, y + 70], [x + 30 * s, y + 150]]), 4) })
  r('G', B('240,1200! 420,1140 1080,1140 1260,1200! 1290,1312! 1000,1330 500,1330 210,1312!'), 5)
  // cushions, the bear and the rabbit with their book
  pillow(452, 1140, 210, 230, -14, 'R', () => each(5, i => ink(L([[-60, -44 + i * 22], [60, -44 + i * 22]]), 4))); pillow(1046, 1140, 210, 230, 14, 'Y', () => each(5, i => ink(L([[-44 + i * 22, -60], [-44 + i * 22, 60]]), 4)))
  // a paper lantern on a cord from the ridge
  at('lantern', 0, -16, 1, 0, () => { ink(L('750,600 750,690'), 5); r('Y', B('728,692! 772,692! 812,722 820,752 812,782 772,812! 728,812! 688,782 680,752 688,722')); ink(L('728,692 772,692'), 9); ink(L('728,812 772,812'), 9); for (const s of [-1, 1]) ink(O([[750 + s * 12, 694], [750 + s * 28, 752], [750 + s * 12, 810]]), 4) })
  // A bear and a rabbit side by side: round bellies, short legs that come towards us and end in the soles, the book on their inner legs.
  // Each has one paw on its belly and the other on the page.
  const seated = (x, m, c, c2, foot) => at('body', x, 1322, [m, 1], 0, () => {
    bold(() => r(c, SYM('0,-262 62,-250 92,-196 110,-120 104,-40 70,2 0,8')), 3); r(c2, E(-6, -96, 66, 72), 5)
    for (const s of [-1, 1]) { const leg = T([[s * 48, -44], [s * 78, -22], [s * 100, 16]], [38, 44, 46]); ink(leg, 12); r(c, leg)
      const sole = E(s * 104, 28, 42, 50, s * -8); ink(sole, 11); r(c, sole); at('sole', s * 104, 26, 1, s * 8, () => { if (foot) { bit(c2, E(0, 16, 21, 24), 4); for (const [u, v] of [[-19, -22], [0, -32], [19, -22]]) dot(u, v, 6, 8) } else { bit(c2, E(0, 14, 25, 20), 4); for (const [u, v] of [[-24, -14], [0, -28], [24, -14]]) dot(u, v, 7, 8) } }) } })
  const outer = (x, m, c) => at('outer', x, 1322, [m, 1], 0, () => { bold(() => r(c, T([[-66, -236], [-104, -190], [-116, -138], [-86, -104], [-44, -104]], [27, 30, 30, 27, 26])), 3); ink(O('-36,-112 -26,-113 -20,-112'), 4); ink(O('-36,-97 -26,-96 -20,-96'), 4) })
  const inner = (x, m, c) => at('inner', x, 1322, [m, 1], 0, () => { bold(() => r(c, T([[62, -236], [92, -196], [106, -160], [118, -122]], [27, 29, 28, 27])), 3); ink(L('112,-112 114,-98'), 4); ink(L('126,-114 129,-101'), 4) })
  seated(576, 1, 'B', 'S', false); seated(914, -1, 'S', 'P', true)
  at('tale', 745, 1296, .84, 0, () => { bold(() => { r('R', B('0,8! -60,-14 -146,0! -150,-130! -60,-152 0,-128! 60,-152 150,-130! 146,0! 60,-14')) }, 3); ink(L('0,-128 0,8'), 6); ink(STAR(-66, -56, 27), 5); for (const y of [-74, -52, -30]) ink(L([[36, y], [116, y + 6]]), 5) })
  outer(576, 1, 'B'); outer(914, -1, 'S'); inner(576, 1, 'B'); inner(914, -1, 'S')
  at('bearhead', 582, 1098, 1.02, 9, () => { bold(() => { for (const s of [-1, 1]) { bit('B', E(s * 80, -154, 44), 9); ink(E(s * 86, -160, 21), 5) } r('B', B('0,-176 -74,-160 -104,-92 -86,-24 0,0 86,-24 104,-92 74,-160')) }, 3)
    at('face', 10, 6, 1, 0, () => { r('S', E(0, -56, 46, 38), 5); ink(B('-16,-78! 16,-78! 6,-62 -6,-62'), 3, true); ink(O('0,-62 0,-44'), 5); ink(O('-20,-42 0,-35 20,-42'), 5); for (const s of [-1, 1]) { dot(s * 42, -94, 8, 9) } }) })
  at('harehead', 910, 1100, 1, -8, () => { bold(() => { for (const [s, a] of [[-1, -8], [1, 10]]) at('ear', s * 34, -128, 1, a, () => { r('S', B('-24,0! -40,-80 -26,-146 0,-162 26,-146 40,-80 24,0!')); r('P', B('-8,-24 -16,-80 0,-128 16,-80 8,-24 0,-16'), 5) }); r('S', B('0,-160 -62,-146 -90,-86 -74,-22 0,0 74,-22 90,-86 62,-146')) }, 3)
    at('face', -8, 5, 1, 0, () => { for (const s of [-1, 1]) { dot(s * 38, -90, 8, 9) } for (const s of [-1, 1]) { bit('P', E(s * 61, -64, 14, 11), 4) }
    bit('K', E(0, -40, 47, 28), 4); ink(B('-14,-60! 0,-65 14,-60! 0,-46!'), 3, true); ink(L('0,-46 0,-34'), 5); ink(O('-17,-30 -8,-25 0,-34 8,-25 17,-30'), 5); for (const s of [-1, 1]) for (const [x, y] of [[22, -44], [33, -38], [26, -30]]) dot(s * x, y, 2.5) }) })
  // the blankets
  bold(() => {
    r('K', B('140,420! 300,436 500,500 748,512! 640,640 520,780 440,960 376,1130 392,1330! 340,1350 260,1324 170,1352 60,1330! 96,1100 110,800 120,600'))
    r('M', B('1360,420! 1200,436 1000,500 752,512! 860,640 980,780 1060,960 1124,1130 1108,1330! 1160,1350 1240,1324 1330,1352 1440,1330! 1404,1100 1390,800 1380,600'))
    r('K', B('130,420! 300,440 520,504 750,516 980,504 1200,440 1370,420! 1376,470! 1350,520 1300,494! 1260,560 1200,520! 1150,590 1090,550! 1030,620 960,572! 900,636 830,584! 750,650 670,584! 600,636 540,572! 470,620 410,550! 350,590 300,520! 240,560 200,494! 150,520 124,470!'))
  }, 5)
  for (const [x, y] of [[170, 800], [290, 860], [390, 850], [180, 980], [300, 1040], [150, 1150], [270, 1210], [348, 1196], [120, 1270]]) ink(STAR(x, y, 17), 4)
  for (const t of ['240,600 230,900 220,1290', '350,640 330,900 320,1290']) ink(O(t), 4)
  // the plaid: closed bands from edge to edge that dip and turn with the folds
  { const cloth = B('1360,420! 1200,436 1000,500 752,512! 860,640 980,780 1060,960 1124,1130 1108,1330! 1160,1350 1240,1324 1330,1352 1440,1330! 1404,1100 1390,800 1380,600'), f1 = y => 1160 + 40 * Math.sin(Math.PI * Math.min(1, (y - 620) / 560) * .8), f2 = y => 1290 + (y - 580) * .042
    const wave = y => { const a = f1(y), b = f2(y); return [['M', 900, y - 6], ['C', 980, y + 22, a - 60, y + 22, a, y], ['C', a + 30, y + 26, b - 30, y + 26, b, y], ['C', b + 40, y + 24, b + 90, y + 18, 1470, y - 4]] }, back = y => { const a = f1(y), b = f2(y); return [['L', 1470, y - 4], ['C', b + 90, y + 18, b + 40, y + 24, b, y], ['C', b - 30, y + 26, a + 30, y + 26, a, y], ['C', a - 60, y + 22, 980, y + 22, 900, y - 6], ['Z']] }
    within(cloth, () => { for (const y of [690, 850, 1010, 1170]) { r('Y', [...wave(y), ...back(y + 62)], 5) } }) }
  for (const t of ['1160,620 1200,900 1180,1290', '1290,580 1300,900 1320,1290']) ink(O(t), 4)
  // pegs hold it to the chairs
  for (const x of [198, 1302]) bit('Y', RR(x - 13, 394, 26, 64, 7), 6)
  // a flower in every scallop of the edging
  for (const [x, y] of [[242, 500], [352, 530], [472, 556], [604, 572], [750, 582], [896, 572], [1028, 556], [1148, 530], [1258, 500]]) quatre(x, y, 1.25)
  // in front: blocks and a ball
  at('blocks', 180, 1470, 1, 0, () => { bold(() => { r('Y', Q(-90, -92, 92, 92)); r('R', Q(2, -92, 92, 92)); r('G', move2(Q(-46, -92, 92, 92), 0, -92, 4)) }, 4); ink(ROUND(-44, -46, 16, 5), 4); ink(STAR(48, -44, 28), 4); ink(NG(-4, -138, 24, 3), 4) })
  at('ball', 1330, 1402, 1, 0, () => { bold(() => r('O', E(0, 0, 76)), 4); r('S', B('-40,-64! 0,-20 10,40 -10,75! 24,72! 44,30 30,-30 0,-76!'), 5) })
}),
scene('laundryday', 'Laundry Day', () => {
  cam(980, 380, 1700); bg('S', 5); r('M', Q(-10, 700, 1520, 440), 5); r('U', Q(-10, 670, 1520, 36), 5)
  // tiles behind the machine
  pen(4, () => { each(4, j => each(11, i => (i + j) % 2 && r('K', Q(-10 + i * 140, 706 + j * 104, 140, 104)))); each(4, j => each(11, i => (i + j) % 2 && !(i === 7 && j === 2) && quatre(60 + i * 140, 758 + j * 104, 1.25))) })
  r('O', Q(-10, 1130, 1520, 380), 5); each(4, i => seg(4, [-760 + i * 900, 1500, 0], [-760 + i * 900, 1500, 1200])); r('B', Q(-10, 1096, 1520, 36), 5)
  // the line with the washing
  const rope = '-20,84 300,132 750,156 1200,132 1520,84', at1 = x => { let u = .5, a = 0, b = 1; each(24, () => { u = (a + b) / 2; if (along(rope, u).p[0] < x) a = u; else b = u }); return along(rope, u).p[1] }
  const peg = x => { const y = at1(x); bit('O', RR(x - 13, y - 26, 26, 58, 7), 5) }
  at('shirt', 238, at1(238), [1, 1], 5, () => { bold(() => { r('U', B('-120,6! -40,14! 40,14! 120,6! 206,96! 142,150! 112,116! 118,360! 0,372 -118,360! -112,116! -142,150! -206,96!')) }, 4); r('S', P('-44,12 0,66 -30,92 -70,10'), 5); r('S', P('44,12 0,66 30,92 70,10'), 5); ink(L('0,70 0,362'), 5); each(3, i => ink(E(18, 130 + i * 76, 8), 5)); r('K', B('-86,150! -30,150! -30,210 -58,226 -86,210!'), 5); for (const t of ['72,200 62,270 74,344', '-60,260 -68,300 -60,350', '-108,34 -92,70 -100,110', '-84,28 -70,60 -66,96', '108,34 94,64 100,100', '-166,72 -150,96 -146,120', '166,72 150,96 146,120']) ink(O(t), 4) })
  at('socks', 0, 0, 1, 0, () => { for (const [x, c, a] of [[556, 'R', -3], [646, 'R', 4]]) at('sock', x, at1(x) + 4, 1, a, () => { bold(() => r(c, B('-34,0! 34,0! 32,110 40,140 84,166 92,196 70,218 10,206 -30,170 -36,120')), 3); r('S', B('-34,0! 34,0! 34,36! -34,36!'), 5); ink(O('-32,132 -4,136 10,160 4,196'), 4); ink(L('-16,70 14,70'), 5); ink(L('-16,90 14,90'), 5) }) })
  at('dress', 962, at1(962), 1.32, -1, () => { bold(() => { r('P', B('-70,0! -34,0! -26,50 0,66 26,50 34,0! 70,0! 74,60 98,96! 72,130 60,186! 138,350! 102,366 70,350! 36,368 0,352! -36,368 -70,350! -102,366 -138,350! -60,186! -72,130 -98,96! -74,60')); }, 4); r('R', B('-62,176! 0,190 62,176! 66,208! 0,222 -66,208!'), 5)
    for (const t of ['-70,350 -54,300 -30,232', '0,352 2,300 0,240', '70,350 54,300 30,232', '-50,14 -46,50 -58,84', '50,14 46,50 58,84', '-40,166 -36,146 -44,120', '40,166 36,146 44,120']) ink(O(t), 4)
    for (const [x, y] of [[-96, 322], [-30, 290], [34, 318], [96, 318], [0, 118]]) quatre(x, y, 1.1); })
  at('towel', 1286, at1(1286) + 2, [1.04, 1.2], -5, () => { bold(() => r('Y', B('-120,0! 0,8 120,-4! 122,300! 0,312 -120,304!')), 4); for (const y of [226, 262]) ink(O([[-104, y + 2], [0, y + 8], [106, y - 2]]), 5); each(11, i => ink(L([[-112 + i * 22.6, 306], [-114 + i * 22.6, 332]]), 4)); ink(O('-50,20 -60,110 -52,200'), 4); ink(O('60,14 52,100 62,196'), 4) })
  ink(O(rope), 8); [122, 350, 556, 646, 893, 1031, 1166, 1402].forEach(peg)
  // the washing machine, straight from the front
  cam(400, 380, 1700)
  at('machine', -64, -180, 1.16, 0, () => { bold(() => {
    const m = box(400, 1390, 260, 600, 640, 420, ['S', 'E', 'S']); r('E', W(m.front, Q(0, 0, 600, 110)), 5); r('K', W(m.front, RR(24, 24, 190, 62, 10)), 5); r('U', W(m.front, RR(400, 24, 172, 62, 10)), 5)
    for (const u of [270, 340]) { const [x, y] = m.front(u, 55); r('Y', E(x, y, 26), 5); ink(L([[x + 8, y - 12], [x + 14, y - 21]]), 5) }
    { const [x, y] = m.front(300, 366); r('E', E(x, y, 212), 6); r('S', E(x, y, 172), 5); const g = E(x, y, 140); within(g, () => { r('K', E(x, y, 141)); r('U', B(`${x - 150},${y + 10}! ${x - 90},${y - 16} ${x - 30},${y + 14} ${x + 40},${y - 14} ${x + 100},${y + 10} ${x + 150},${y - 10}! ${x + 150},${y + 150}! ${x - 150},${y + 150}!`)); at('wash', x, y, 1, 0, () => { r('Y', B('-104,96! -92,30 -60,-16! -22,-34 14,-22! 40,20! 74,58! 40,92! 10,66! 16,120! -30,136 -80,124!'), 5); ink(O('14,-22 -6,10 -40,8 -60,-16'), 4); ink(L('26,78 58,44'), 5); ink(L('10,66 -4,40'), 4); each(2, i => ink(E(-34 + i * 4, 44 + i * 34, 6), 4)); r('R', B('66,-62! 116,-44! 100,10 104,40 84,72 44,78 28,56 44,34 62,20 60,-10!'), 5); ink(L('62,-40 108,-24'), 5); ink(O('96,28 78,26 70,44'), 4) }) }); ink(g, 6); for (const [u, v, q] of [[-70, -56, 17], [-24, -86, 21], [36, -60, 18]]) ink(E(x + u, y + v, q), 4); ink(ARC(x, y, 114, 290, 340), 5); r('E', RR(x + 146, y - 30, 40, 66, 10), 5) }
    const p = m.front(300, 606); ink(L([[p[0] - 220, p[1]], [p[0] + 220, p[1]]]), 4)
  }, 5)
  // soap on top
  at('soap', ...V(470, 750, 250), .7, 0, () => { bold(() => { r('G', B('-66,0! -70,-120 -50,-160! 6,-160! 20,-140 54,-150! 74,-110 66,0!')); r('Y', Q(-44, -196, 46, 38)) }, 3); r('S', E(0, -66, 42, 36), 4); ink(ROUND(0, -66, 16, 6), 4); ink(O('24,-136 44,-134 50,-100'), 4) })
  at('box', ...V(608, 750, 250), .74, 0, () => { bold(() => { r('R', Q(-60, -170, 120, 170)); r('R', P('-60,-170 -44,-196 76,-196 60,-170')); }, 3); r('Y', STAR(0, -84, 50, 10, .7), 4) }) })
  // the full basket
  at('basket', 1064, 1456, 1.4, 0, () => {
    // the heap: a sheet, a towel, and a shirt on top with its collar open
    bold(() => { r('L', B('-196,-200! -216,-262 -176,-312 -120,-322 -84,-356 -10,-360 40,-330 60,-200!')); r('Y', B('0,-200! 6,-300 46,-346 104,-338 150,-346 196,-306 214,-256 206,-200!'))
      r('U', B('-150,-200! -158,-250 -128,-292 -96,-318! -10,-318! 26,-296 52,-250 48,-200!'))
      r('O', B('-222,-216! 222,-216! 236,-180! 180,0! -180,0! -236,-180!')) }, 5)
    r('K', B('-98,-320! -80,-338 -28,-338 -10,-320! -34,-296 -54,-270! -74,-296'), 5)
    r('S', B('-98,-322! -78,-296 -54,-270! -78,-240! -100,-262 -122,-300!'), 6); r('S', B('-10,-322! -30,-296 -54,-270! -30,-240! -6,-262 14,-300!'), 6)
    ink(L('-54,-270 -52,-226'), 5); ink(E(-38, -234, 6), 4)
    r('B', B('-236,-222! 236,-222! 240,-176! -240,-176!'), 5); each(4, i => ink(L([[-196 + i * 72, -199], [-160 + i * 72, -199]]), 4))
    each(2, j => each(6, i => { const t = (i - 2.5) * 23 * Math.PI / 180, p = (d, v) => { const q = -152 + j * 74 + v, w = 226 + (q + 180) * -.24; return [w * 1.06 * Math.sin(t + d), q] }, d = .105; bit('S', P([p(-d, 0), p(d, 0), p(d, 50), p(-d, 50)]), 5) }))
    ink(O('70,-332 84,-296 74,-256'), 4); ink(O('-168,-300 -150,-282 -152,-262'), 4)
    bold(() => {
      // the shirt's sleeve, a sock and the towel hang over the rim
      r('U', B('-118,-290! -170,-284 -204,-246 -212,-190 -206,-116! -146,-110! -148,-170 -140,-206 -112,-224!'))
      r('R', B('-12,-236! 36,-236! 35,-172 42,-142 76,-120 82,-96 60,-80 18,-88 -10,-118 -15,-160'))
      r('Y', B('98,-240! 150,-248 204,-240! 208,-150 204,-54! 180,-46 156,-58 128,-48 100,-58! 94,-150')) }, 3)
    r('S', B('-210,-144! -146,-138! -146,-110! -206,-116!'), 5); ink(O('-186,-258 -188,-214 -178,-168'), 4)
    r('S', B('-12,-236! 36,-236! 36,-206! -13,-206!'), 5); ink(O('-14,-134 6,-138 18,-116 12,-92'), 4); ink(O('58,-122 50,-106 56,-90'), 4)
    r('P', B('96,-104! 150,-96 207,-104! 206,-80! 150,-72 98,-80!'), 5); ink(O('132,-232 126,-180 132,-122'), 4); ink(O('174,-232 180,-180 174,-122'), 4)
  })
}),
scene('teacorner', 'Afternoon Tea Corner', () => {
  bg('M', 5)
  // striped paper below, a garden door behind
  pen(5, () => { r('S', Q(-10, 900, 1520, 610)); r('B', Q(-10, 1130, 1520, 40)); r('O', Q(-10, 1170, 1520, 340)); each(6, i => i % 3 !== 1 && ink(L([[-100 + i * 340, 1170], [750 + (-850 + i * 340) * 1.55, 1510]]), 4)); r('S', Q(-10, 870, 1520, 34)) })
  for (const x of [128, 1376]) for (const [u, v] of [[-62, 76], [62, 76], [0, 172], [-62, 268], [62, 268], [0, 364], [-62, 460], [62, 460]]) at('fl', x + u, v, 1, 0, () => { ink(ROUND(0, -14, 17, 5, .62, -90), 4); ink(E(0, -14, 6), 4); ink(L('0,8 0,46'), 4); ink(PET(0, 42, -36, 2, 36, 17), 4); ink(PET(0, 42, -144, 2, 36, 17), 4) })
  pen(5, () => {
    within(Q(390, 40, 720, 900), () => { r('K', Q(380, 30, 740, 920)); r('Y', E(1016, 160, 54)); cloud(506, 160, .42, 'S'); cloud(716, 420, .4, 'S'); r('M', B('370,610! 470,560 580,570 690,620 800,600 920,530 1040,540 1130,590! 1130,960! 370,960!')); r('G', LOBES('370,860 376,740 450,680 540,700 620,680 710,706 800,684 890,704 980,690 1070,700 1130,760 1130,960 370,960', .4)) })
    r('S', plus(Q(340, -10, 820, 900), ...[0, 1, 2].flatMap(i => [[40, 230], [294, 580]].map(([y, h]) => hole(Q(390 + i * 250, y, 220, h), 500 + i * 250)))))
    for (const s of [-1, 1]) at('drape', 750 + s * 420, 0, [s, 1], 0, () => { r('P', B('-80,-20! 66,-20! 76,240 40,470! 66,640 72,876! 20,890 -30,872 -56,884! -60,660 -16,470! -60,240')); r('R', B('-22,452! 44,452! 46,494! -22,492!')); ink(O('-30,0 -14,220 4,440'), 4); ink(O('26,0 34,220 22,440'), 4); ink(O('2,504 -16,680 -20,860'), 4); ink(O('24,504 34,680 30,860'), 4) })
  })
  // the lamp
  at('lamp', 750, 0, 1, 0, () => { ink(L('0,-10 0,92'), 9); const shade = B('-46,90! 46,90! 80,150 176,230! 118,246 60,226! 30,250 -30,250 -60,226! -118,246 -176,230! -80,150'); bold(() => r('Y', shade), 4); within(shade, () => { r('R', B('-20,80! 20,80! 20,96 40,160 60,222! 60,260! -60,260! -60,222! -40,160 -20,96'), 5); r('Y', B('20,80! 200,80! 200,260! 60,260! 60,222! 40,160 20,96'), 5) }); ink(shade, 5); ink(O('-20,96 -40,160 -60,222'), 5); ink(O('20,96 40,160 60,222'), 5); each(11, i => { const x = -160 + i * 32; ink(L([[x, 246 - Math.abs(i - 5) * .8], [x, 276]]), 4); dot(x, 282, 5) }) })
  // two upholstered chairs, the right one drawn back from the table
  const seat = (x, y, k, c, c2) => at('chair', x, y, k, 0, () => {
    // two thin back legs, two curved front legs
    bold(() => { for (const u of [-1, 1]) r('B', P([[u * 38, -400], [u * 72, -400], [u * 76, -62], [u * 46, -62]])) }, 4)
    bold(() => { for (const u of [-1, 1]) r('B', B([[100, -390], [156, -390], [160, -310], [150, -210], [138, -110], [140, -50], [160, -22], [150, 2], [124, 6], [102, -4], [104, -50], [102, -110], [106, -210], [102, -310]].map(([x, y], i) => `${u * x},${y}${[0, 1].includes(i) ? '!' : ''}`).join(' '))) }, 4)
    bold(() => {
      r('B', B('-116,-430! -150,-700 -110,-850 0,-900 110,-850 150,-700 124,-430!')); r(c, B('-86,-452! -114,-690 -80,-818 0,-856 80,-818 114,-690 90,-452! 0,-440')) }, 4)
    for (const [u, v] of [[-44, -740], [44, -740], [0, -650], [-44, -560], [44, -560]]) { dot(u, v, 7); for (const s of [-1, 1]) ink(O([[u + s * 12, v + 10], [u + s * 24, v + 24], [u + s * 34, v + 30]]), 4) }
    const cushion = B('-170,-400 -150,-450 0,-470 150,-450 172,-400 140,-366 0,-356 -140,-366'); bold(() => r(c2, cushion), 4); within(cushion, () => r('S', B('-190,-406! 0,-384 190,-406! 190,-340! -190,-340!'), 4)); ink(cushion, 6) })
  seat(196, 1390, 1, 'P', 'P'); seat(1384, 1462, 1.08, 'U', 'U')
  // the table: foot, cloth, top
  at('foot', 750, -14, 1, 0, () => {
    bold(() => { for (const u of [-1, 1]) r('B', B([[20, 1336], [84, 1346], [140, 1396], [214, 1420], [240, 1446], [226, 1470], [160, 1462], [92, 1422], [20, 1410]].map((p, i) => `${u * p[0]},${p[1]}${i % 8 ? '' : '!'}`).join(' ')))
      r('B', B('-26,1380! -32,1430 -44,1462 -34,1486 0,1492 34,1486 44,1462 32,1430 26,1380!'))
      r('B', SYM('40,1190! 36,1236 24,1262! 42,1272 42,1288 24,1298! 50,1326 52,1362 34,1396! 0,1404')) }, 5); ink(L('-24,1262 24,1262'), 5); ink(L('-24,1298 24,1298'), 5) })
  { const n = 9, a = i => 205 + i * 1090 / n, low = i => 1150 + Math.sin(Math.PI * i / n) * 62, top = x => 892 + 104 * Math.sqrt(Math.max(0, 1 - ((x - 750) / 452) ** 2))
    const cloth = B(['300,890!', ...Array.from({ length: n }, (_, i) => [`${a(i)},${low(i)}!`, `${a(i + .5)},${low(i + .5) + 42}`]).flat(), `${a(n)},${low(n)}!`, '1200,890!'].join(' ')), edge = Array.from({ length: 10 }, (_, i) => [a(i) + (i ? i === 9 ? -6 : 0 : 6), low(i) - 26])
    bold(() => { r('S', cloth); r('S', E(750, 892, 452, 104)) }, 5)
    within(cloth, () => r('R', [...O([[180, 1118], ...edge, [1320, 1118]]), ['L', 1320, 1300], ['L', 180, 1300], ['Z']], 4)); ink(cloth, 6); r('S', E(750, 892, 452, 104), 6)
    for (let i = 1; i < n; i++) { const x0 = 750 + (a(i) - 750) * .8; ink(O([[x0, top(x0) + 26], [(x0 * 1.2 + a(i) * .8) / 2, 1080], [a(i), low(i) - 26]]), 4) }
    each(n, i => { const x = a(i + .5) + (i - 4) * -4, y = low(i + .5) - 78; bit('R', ROUND(x, y - 4, 25, 5, .62, -90), 4); ink(E(x, y - 4, 8), 4); if (i % 8) { ink(PET(x, y, 34, 36, 66, 18), 4); ink(PET(x, y, 146, 36, 66, 18), 4) } }) }
  // teapot
  at('teapot', 556, 950, 1.02, 0, () => {
    bold(() => { r('K', B('88,-140! 130,-176 176,-150 176,-92 136,-46 88,-34! 98,-62! 128,-72 148,-102 144,-132 124,-140 98,-116!')); r('K', B('-88,-60! -130,-74 -142,-130 -176,-164! -146,-186! -112,-160 -98,-116 -76,-104!')); r('K', B('-60,-158! -108,-120 -108,-44 -56,0! 56,0! 108,-44 108,-120 60,-158!')); r('K', B('-66,-156! -46,-186 0,-198 46,-186 66,-156! 0,-146')); }, 4); r('R', E(0, -212, 17), 5)
    r('P', ROUND(0, -72, 30, 5, .62, -90), 5); ink(E(0, -72, 11), 5); ink(PET(0, -66, 28, 42, 84, 26), 4); ink(PET(0, -66, 152, 42, 84, 26), 4); ink(O('-86,-132 0,-116 86,-132'), 4) })
  // cake stand
  at('stand', 962, 892, 1.04, 0, () => {
    ink(L('0,-20 0,-430'), 9); bit('R', E(0, -450, 21), 6)
    bold(() => { r('S', B('-176,-52! 176,-52! 150,-20 40,-14 60,12! -60,12! -40,-14 -150,-20')); r('S', B('-134,-206! 134,-206! 110,-176 0,-168 -110,-176')); r('S', B('-92,-340! 92,-340! 72,-310 0,-304 -72,-310')) }, 3)
    // three cupcakes in full paper cups, the middle one before the others
    const cake = (x, y, k, c, f) => at('bun', x, y, k, 0, () => { bold(() => { r('O', P('-43,-54 43,-54 30,0 -30,0'), 5); f(c) }, 2); for (const u of [-1, 0, 1]) ink(L([[u * 16, -15], [u * 14, -4]]), 4) })
    cake(-98, -56, 1, 'P', c => at('ice', 0, -10, 1, 0, () => { r(c, B('-46,-40! -54,-56 -38,-70! -36,-86 0,-102 36,-86 38,-70! 54,-56 46,-40! 0,-34'), 5); ink(O('-38,-70 0,-60 38,-70'), 4) }))
    cake(98, -56, 1, 'Y', c => at('ice', 0, -10, 1, 0, () => { r(c, B('-46,-40! -52,-66 -30,-92 0,-98 30,-92 52,-66 46,-40! 0,-34'), 5); for (const [u, v] of [[24, -58], [6, -76], [30, -78], [4, -52]]) dot(u, v, 5) }))
    cake(0, -50, 1.1, 'R', c => { r(c, B('-47,-52! -34,-36 -18,-50! 0,-34 18,-50! 34,-36 47,-52! 53,-74 30,-94 0,-100 -30,-94 -53,-74'), 5); ink(B('0,-54! -17,-70 -12,-83 0,-74! 12,-83 17,-70'), 4) })
    each(3, i => at('tart', -82 + i * 82, -208, 1, 0, () => { r('O', B('-37,-32! 37,-32! 27,0! -27,0!'), 5); r('RYR'[i], B('-34,-32! -28,-60 0,-74 28,-60 34,-32!'), 5) })); each(2, i => { r('LY'[i], RR(-70 + i * 72, -400, 66, 58, 24), 5); ink(L([[-60 + i * 72, -371], [-14 + i * 72, -371]]), 5) }) })
  // cups, sugar, spoon
  for (const [x, y, s, c] of [[752, 954, 1, 'R']]) at('tea', x, y, [s * .94, .94], 0, () => { bold(() => { r('S', E(0, 0, 92, 22)); ink(B('52,-66! 88,-80 100,-52 78,-30 42,-22!'), 7); r(c, VES('62,-84! 58,-40 30,-6!', .18)) }, 3); ink(E(0, -84, 50, 8), 4) })
}),
scene('shipcabin', "Captain's Cabin", () => {
  cam(750, 150, 1500); bg('B', 5)
  // the stern windows
  pen(5, () => {
    within(Q(110, 170, 1280, 560), () => { r('S', Q(100, 160, 1300, 580)); r('Y', E(760, 470, 90)); r('L', B('100,470! 200,410 300,440 380,470! 400,520! 100,520!')); r('G', B('1100,480! 1180,420 1240,450 1310,400 1400,440! 1400,520! 1100,520!')); r('U', Q(100, 480, 1300, 260)) })
    ink(L('784,560 886,560'), 5); ink(L('630,560 716,560'), 5); ink(L('640,610 700,610'), 5); for (const [x, y] of [[230, 580], [330, 640], [1180, 580], [1290, 650], [560, 560], [980, 600]]) ink(O([[x - 34, y], [x - 17, y - 8], [x, y], [x + 17, y - 8], [x + 34, y]]), 4)
    for (const [x, y, k] of [[836, 300, 1], [664, 320, 1.1], [1296, 306, 1]]) ink(O([[x - 26 * k, y - 8 * k], [x - 12 * k, y - 14 * k], [x, y], [x + 12 * k, y - 14 * k], [x + 26 * k, y - 8 * k]]), 5)
    // each window: an arch cut by its own mullion and its own crossbar into four panes
    const X = 290, bx = t => X * (3 * t * t - 2 * t * t * t), by = t => 270 * ((1 - t) ** 3 + t ** 3) + 3 * 163.4 * t * (1 - t), at0 = u => { let a = 0, b = 1; each(30, () => { const m = (a + b) / 2; bx(m) < u ? a = m : b = m }); return a }
    const top = (u0, u1) => Array.from({ length: 13 }, (_, i) => { const t = at0(u0) + (at0(u1) - at0(u0)) * i / 12; return [bx(t), by(t)] })
    r('O', plus(Q(60, 120, 1380, 640), ...[140, 450, 760, 1070].flatMap(x => [[0, 136], [154, 290]].flatMap(([a, b]) => [P([...top(a, b), [b, 466], [a, 466]].map(([u, v]) => [x + u, v]).reverse()), hole(Q(x + a, 484, b - a, 226), x + (a + b) / 2)]))))
  })
  // ceiling beams, walls
  pen(5, () => { r('B', Q(-10, -10, 1520, 130)); for (const x of [130, 519, 981, 1370]) r('O', P([[x - 46 + (x - 750) * .16, -20], [x + 46 + (x - 750) * .16, -20], [x + 32, 136], [x - 32, 136]])); r('S', Q(-10, 760, 1520, 260)) })
  // the deck: its planks run to the one vanishing point, the skirting closes the wall
  r('O', Q(-10, 1052, 1520, 460), 5); each(17, i => seg(4, [-1330 + i * 260, 1420, 610], [-1330 + i * 260, 1420, -100])); r('B', Q(-10, 1012, 1520, 44), 5)
  bit('Y', RR(957, 130, 48, 18, 6), 5); ink(L('981,148 981,162'), 8); ink(E(981, 174, 12), 6); at('lantern', 981, 198, .84, 0, () => { ink(E(0, 0, 14), 7); ink(O('0,14 -34,40 -34,74'), 6); ink(O('0,14 34,40 34,74'), 6); bold(() => { r('Y', B('-50,74! 50,74! 30,44 -30,44')); bit('Y', B('-46,102! 46,102! 58,150 46,210! -46,210! -58,150')); bit('B', RR(-58, 72, 116, 30, 6)); bit('B', RR(-62, 204, 124, 34, 6)) }, 4); ink(PET(0, 198, -90, 0, 66, 34), 5) })
  // the globe on its stand
  at('globe', 1284, 1410, 1, 0, () => { const C = [0, -402], rim = (q, a, b) => Array.from({ length: 13 }, (_, i) => pol(...C, q, a + (b - a) * i / 12)), at2 = a => pol(...C, 153, a)
    bold(() => { r('B', SYM('0,-256 20,-256! 18,-236 40,-222 40,-208 22,-196! 22,-180 34,-150 34,-122 20,-96! 38,-90 38,-76! 64,-62 112,-44 122,-20! 122,0! 0,0'))
      const out = rim(172, -67, 113), inn = rim(134, 113, -67); out[0] = Object.assign(out[0], { corner: true }); out.at(-1).corner = true; inn[0].corner = true; inn.at(-1).corner = true; r('Y', B(say([...out, ...inn])))
      r('K', E(...C, 111)) }, 5)
    for (const a of [-67, 113]) { ink(L([pol(...C, 118, a), pol(...C, 140, a)]), 9); r('Y', E(...at2(a), 25), 6); ink(E(...at2(a), 25), 8) }
    ink(L('-20,-196 20,-196'), 5); ink(L('-36,-90 36,-90'), 5); ink(L('-36,-76 36,-76'), 5); ink(L('-118,-20 118,-20'), 5)
    within(E(...C, 111), () => { r('G', B('-104,-440 -70,-500 -10,-496 -14,-448 -46,-430 -36,-384 -72,-348 -100,-392')); r('G', B('22,-420 56,-464 124,-440 130,-370 84,-304 54,-332 44,-380')) }); ink(E(...C, 111), 6); ink(O('-54,-322 -14,-312 24,-318'), 4) })
  // the desk
  bold(() => {
    const D = box(600, 1420, 260, 940, 390, 420, ['O', 'O', 0]); each(2, k => { r('S', W(D.front, RR(30 + k * 580, 70, 300, 130, 10)), 5); r('S', W(D.front, RR(30 + k * 580, 226, 300, 130, 10)), 5) }); r('B', W(D.front, Q(356, 60, 228, 330)), 5); r('S', W(D.front, RR(380, 88, 180, 272, 16)), 5)
    for (const k of [0, 1]) for (const j of [0, 1]) { const [x, y] = D.front(180 + k * 580, 134 + j * 156); bit('Y', E(x, y, 19), 5); ink(E(x, y, 7), 4) }
    const t = box(600, 1030, 260, 1030, 42, 500, ['B', 'B', 'O'])
  }, 5)
  { const [x, y] = V(600, 1258, 50); at('anchor', x, y, 1, 0, () => { bit('Y', plus(E(0, -88, 21), B('-9,-68! 9,-68! 9,-48! 44,-48! 44,-32! 9,-32! 9,60! 44,48 60,18! 46,20! 72,-14! 84,30! 72,24! 56,66 0,96! -56,66 -72,24! -84,30! -72,-14! -46,20! -60,18! -44,48 -9,60! -9,-32! -44,-32! -44,-48! -9,-48!')), 5); ink(E(0, -88, 9), 5) }) }
  const f = (u, v) => V(600 + u, 988, 260 - v)
  // the chart, rolled at one end
  bold(() => r('S', W(f, B('-236,-140! -60,-156 150,-136 330,-150! 350,140! 120,160 -80,142 -262,156!'))), 3)
  r('G', W(f, B('-206,-92 -130,-112 -70,-72 -96,-14 -170,14 -216,-26')), 5); r('G', W(f, B('120,20 200,-30 290,-10 280,80 200,110 130,80')), 5); each(6, i => { const a = f(-110 + i * 27, 20 + Math.sin(i * .9) * 30), b = f(-95 + i * 27, 22 + Math.sin(i * .9 + .5) * 30); ink(L([a, b]), 5) }); ink(plus(L([f(20, -112), f(20, -50)]), L([f(-16, -81), f(56, -81)])), 4)
  { const [x, y] = f(78, 28); ink(L([[x - 10, y - 8], [x + 10, y + 8]]), 6); ink(L([[x + 10, y - 8], [x - 10, y + 8]]), 6) }
  { const [x, y] = f(-300, 120); at('compass', x, y, 1.02, 0, () => { bold(() => { r('Y', E(0, 0, 84, 42)) }, 3); ink(E(0, -2, 64, 30), 4); ink(P('-6,-4 0,-22 6,-4 0,14'), 3, true) }) }
  { const [x, y] = f(-336, -84); at('inkwell', x, y, .92, 0, () => { bold(() => { r('S', B('10,-70! 30,-190 90,-270 134,-300! 136,-230 90,-150 24,-66!')); r('U', B('-52,0! -56,-46 -26,-66! 34,-66! 60,-46 56,0!')) }, 3); ink(O('16,-66 60,-180 126,-290'), 4) }) }
  { const [x, y] = f(330, -10); at('hat', x, y, 1.05, 0, () => {
      // the brim lies flat on the chart, a long level curve; its three sides are turned up against the crown
      const flap = B('-206,-52! -176,-104 -118,-132 -62,-112 -22,-66 0,-24! 0,22! -70,24 -146,10 -190,-18'), braid = B('-206,-52! -176,-104 -118,-132 -62,-112 -22,-66 0,-24! 0,0! -34,-44 -72,-88 -116,-104 -160,-82')
      bold(() => { r('U', B('-206,-52! -120,-128 0,-142 120,-128 206,-52! 0,-10')); r('B', B('-100,-60! -100,-136 -66,-186 0,-198 66,-186 100,-136 100,-60! 0,-20')); r('U', flap); r('U', F(flap)) }, 4)
      bit('Y', braid, 5); bit('Y', F(braid), 5); bit('R', ROUND(-112, -46, 24, 7), 5); ink(E(-112, -46, 8), 4) }) }
  { const a = f(60, 190), b = f(400, 130); at('scope', a[0], a[1] - 20, 1, Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, () => { const tube = (a, b, q, e) => [['M', a, -q], ['L', b, -q], ['C', b + e, -q * .6, b + e, q * .6, b, q], ['L', a, q], ['C', a - e, q * .6, a - e, -q * .6, a, -q], ['Z']]; bold(() => { r('Y', tube(226, 318, 32, 16)); r('B', tube(112, 222, 25, 13)); r('Y', tube(0, 110, 18, 10)) }, 3); r('K', E(318, 0, 13, 32), 6); ink(E(318, 0, 13, 32), 6); ink(O('26,-18 34,0 26,18'), 5) }) }
  // the sea chest and a coil of rope
  at('chest', 228, 1470, 1, 0, () => {
    bold(() => { r('R', P('-194,-160 134,-160 134,0 -194,0')); r('B', P('134,-160 204,-204 204,-40 134,0')); r('R', B('-194,-160! -198,-222 -172,-274 -132,-300! 176,-300! 146,-268 134,-216 134,-160!')); r('B', B('134,-160! 134,-216 146,-268 176,-300! 200,-276 208,-240 204,-204!')) }, 5)
    ink(O('-196,-204 -30,-206 133,-204'), 5); ink(O('-184,-250 -20,-254 141,-250'), 5); ink(L('-194,-106 134,-106'), 5); ink(L('-194,-52 134,-52'), 5); ink(L('134,-106 204,-150'), 5); ink(L('134,-52 204,-96'), 5)
    for (const x of [-150, 60]) { r('Y', B(`${x},0! ${x},-160! ${x},-220 ${x + 12},-270 ${x + 32},-300! ${x + 72},-300! ${x + 52},-270 ${x + 42},-220 ${x + 42},-160! ${x + 42},0!`), 5); for (const y of [-24, -80, -134, -186, -240]) dot(x + 21 + (y < -200 ? 5 : 0), y, 5) }
    r('Y', B('-62,-184! 2,-184! 2,-130 -30,-106 -62,-130!'), 5); dot(-30, -150, 7, 9); ink(L('-30,-146 -30,-130'), 6) })
}),
scene('vanity', 'Dressing Table', () => {
  cam(750, 260, 1600); bg('L', 5); pen(4, () => paper(70, 90, 1500, 1000, 180, 128, off([[410, 40, 1090, 890], [250, 640, 520, 900], [900, 520, 1260, 900], [1300, 800, 1400, 920]], (x, y) => curl(x, y, .95))))
  r('S', Q(-10, 1100, 1520, 410), 5); r('B', Q(-10, 1056, 1520, 46), 5); for (const s of [-1, 1]) for (const u of [330, 1050]) seg(4, [750 + s * u, 1500, 0], [750 + s * u, 1500, 900])
  // the mirror in its carved frame; it shows the window opposite
  at('mirror', 750, 800, 1, 0, () => {
    bold(() => { r('B', RR(-330, -26, 660, 30, 8)); for (const s of [-1, 1]) { r('B', B([[280, -26], [274, -60], [292, -84], [278, -112], [284, -200], [276, -286], [276, -374], [290, -398], [278, -420], [288, -446], [302, -458]].concat([[316, -446], [326, -420], [314, -398], [328, -374], [328, -286], [320, -200], [326, -112], [312, -84], [330, -60], [324, -26]]).map((p, i) => `${s * p[0]},${p[1]}${[0, 5, 6, 14, 15, 20].includes(i) ? '!' : ''}`).join(' '))); r('Y', E(s * 302, -478, 23)) } }, 3)
    bold(() => { r('Y', plus(E(0, -330, 242, 300))) }, 5)
    for (const s of [-1, 1]) { bit('B', RR(s * 270 - 42, -356, 84, 52, 12), 6); ink(E(s * 290, -330, 9), 5) }
    r('K', E(0, -330, 196, 252)); within(E(0, -330, 196, 252), () => { r('S', Q(-120, -620, 250, 370)); r('Y', Q(-96, -620, 96, 340), 4); r('Y', Q(12, -620, 96, 340), 4); r('P', B('-210,-620! -120,-620! -110,-420 -150,-240 -120,-60! -210,-60!')); r('P', B('210,-620! 130,-620! 120,-420 160,-240 130,-60! 210,-60!')) }); ink(E(0, -330, 196, 252), 6)
    bold(() => { for (const s of [-1, 1]) r('Y', B([[24, -596], [70, -640], [120, -636], [146, -600], [128, -572], [100, -584], [96, -566], [60, -580]].map((p, i) => `${s * p[0]},${p[1]}${i ? '' : '!'}`).join(' '))); r('S', LOBES('-34,-596 -84,-646 -58,-692 0,-712 58,-692 84,-646 34,-596', .3)) }, 4)
    for (const x of [-1, 0, 1]) ink(O([[x * 14, -612], [x * 26, -660], [x * 40, -694 - (x ? 0 : 14)]]), 4); each(20, i => { if (i === 15) return; const [x, y] = [218 * Math.cos(i * .314), -330 + 275 * Math.sin(i * .314)]; dot(x, y, 6) }) })
  // the table on curved legs
  bold(() => {
    const leg = (x, z, s) => { const [a, b] = V(x, 1500, z), k = 1600 / (1600 + z); at('leg', a, b, [k * s, k], 0, () => r('B', B('-74,-416! 0,-416! 10,-372 0,-290 -22,-170 -24,-70 -14,-36 14,-22 12,4! -66,4! -62,-60 -58,-170 -66,-300'))) }
    leg(222, 460, -1); leg(1278, 460, 1); leg(205, 50, -1); leg(1295, 50, 1)
    const d = box(750, 1090, 260, 1090, 170, 420, ['O', 'O', 0]); r('O', W(d.front, B('0,168! 160,168! 330,200 545,214 760,200 930,168! 1090,168! 1090,120! 0,120!')))
    each(3, i => { const u = [108, 420, 732][i]; r('S', W(d.front, RR(u, 28, 250, 104, 14)), 5); const [x, y] = d.front(u + 125, 80); bit('Y', E(x, y, 20), 5) })
    for (const u of [0, 1016]) { r('B', W(d.front, Q(u, 0, 74, 172))); const [x, y] = d.front(u + 37, 84); ink(ROUND(x, y, 14, 6), 5) }
    box(750, 920, 260, 1180, 40, 500, ['B', 'B', 'S'])
  }, 5)
  const on = (u, z, f, k = 1) => { const [x, y] = V(750 + u, 880, z); at('on', x, y, k, 0, f) }
  // scent, brush and jewels
  on(-440, 260, () => { bold(() => { r('P', B('-60,0! -84,-60 -50,-116 -22,-130! 22,-130! 50,-116 84,-60 60,0!')); r('Y', Q(-20, -166, 40, 40)); }, 4); ink(O('20,-150 60,-176 96,-160'), 7); bold(() => r('R', E(122, -140, 32, 28)), 3); for (const x of [-34, 0, 34]) ink(O([[x * .6, -112], [x, -60], [x * .8, -14]]), 4) }, 1.05)
  on(-268, 110, () => { bold(() => { r('K', P('-50,0 -58,-84 -20,-110 20,-110 58,-84 50,0')); r('Y', NG(0, -148, 40, 6)) }, 4); ink(L('-20,-108 -26,-6'), 4); ink(L('20,-108 26,-6'), 4) }, 1.05)
  on(400, 280, () => { bold(() => { r('B', B('-130,-112! -134,-210 -110,-246 110,-246 134,-210 130,-112!')); r('R', B('-104,-112! -106,-196 -90,-218 90,-218 106,-196 104,-112!')); r('Y', B('-116,-108! -96,-150 -56,-138 -20,-156 30,-136 76,-152 116,-108!')); r('B', Q(-138, -110, 276, 110)) }, 4); each(17, i => { const { p } = along('-92,-112 -76,-70 -40,-40 0,-30 40,-40 76,-70 92,-112', i / 16); ink(E(p[0], p[1], 8.5), 5) }); bit('Y', B('0,-34! 11,-20 0,-7 -11,-20'), 4) }, 1.02)
  on(30, 90, () => { bold(() => { r('B', B('-130,-14! 0,-20 20,-44 130,-46 160,-22 130,2 20,0 0,-4 -130,-2!')) }, 3); each(6, i => ink(L([[40 + i * 18, -48], [40 + i * 18, -68]]), 4)) }, 1.05)
  // the stool with a scarf thrown over it
  at('stool', 750, 1440, 1.1, 0, () => { bold(() => { for (const s of [-1, 1]) r('B', B(`${s * 44},-120! ${s * 80},-120! ${s * 74},-70 ${s * 88},-26! ${s * 60},-24! ${s * 48},-66`)); for (const s of [-1, 1]) r('B', B(`${s * 104},-120! ${s * 150},-120! ${s * 142},-60 ${s * 168},0! ${s * 138},4! ${s * 112},-50`));  r('R', B('-200,-120! -214,-190 -180,-236 0,-256 180,-236 214,-190 200,-120! 0,-96')) }, 5); ink(O('-198,-150 0,-128 198,-150'), 4); for (const [x, y] of [[-100, -206], [0, -216], [100, -206]]) { dot(x, y, 7, 5); ink(O([[x - 40, y + 26], [x - 14, y + 6]]), 4); ink(O([[x + 40, y + 26], [x + 14, y + 6]]), 4) } })
}),
scene('clockwall', 'Wall of Clocks', () => {
  bg('S', 5); paper(70, 70, 1050, 1180, 170, 120, off([[40, 20, 560, 760], [190, 700, 400, 1090], [640, 10, 1060, 460], [520, 460, 1010, 940], [300, 950, 1020, 1200], [20, 1080, 300, 1200]], (x, y) => trio(x, y, 1)))
  r('B', Q(-10, 1330, 1520, 46), 5); r('O', Q(-10, 1376, 1520, 134), 5); ink(L('420,1376 380,1510'), 4); ink(L('860,1376 880,1510'), 4)
  const NUM = [['I', 1], ['II', 2], ['III', 3], ['IV', 4], ['V', 5], ['VI', 6], ['VII', 7], ['VIII', 8], ['IX', 9], ['X', 10], ['XI', 11], ['XII', 12]]
  const hand = (l, w, tail) => B(`${-w * .35},${tail} ${-w * .3},${-l * .3} ${-w},${-l * .62} 0,${-l}! ${w},${-l * .62} ${w * .3},${-l * .3} ${w * .35},${tail}`)
  const dial = (x, y, q, h, m, roman, c = 'S') => { r(c, E(x, y, q)); each(12, i => { const a = i * 30 - 60; if (roman) { const t = NUM[i][0], w = { I: 9, V: 20, X: 20 }, all = [...t].reduce((s, g) => s + w[g], 0); let u = -all / 2; at('num', ...pol(x, y, q * .79, a), q / 190, a + 90, () => { for (const g of t) { const c = u + w[g] / 2; ink(g === 'I' ? L([[c, -17], [c, 17]]) : g === 'V' ? L([[c - 8, -17], [c, 17], [c + 8, -17]]) : plus(L([[c - 8, -17], [c + 8, 17]]), L([[c + 8, -17], [c - 8, 17]])), 4.5); u += w[g] } }) } else ink(L([pol(x, y, q * .78, a), pol(x, y, q * .9, a)]), i % 3 === 2 ? 8 : 5) }); at('h', x, y, 1, h * 30 + m / 2, () => ink(hand(q * .5, q * .07, q * .1), 2, true)); at('m', x, y, 1, m * 6, () => ink(hand(q * .7, q * .05, q * .12), 2, true)); ink(E(x, y, q * .06), 3, true) }
  // the cuckoo clock
  at('cuckoo', 292, 470, 1.06, 0, () => {
    for (const [x, l] of [[-56, 430], [56, 330]]) { ink(L([[x, 190], [x, l]]), 5); each(Math.floor((l - 200) / 26), i => ink(E(x, 206 + i * 26, 5, 9), 4)); bold(() => r('B', B(`${x - 22},${l}! ${x + 22},${l}! ${x + 34},${l + 50} ${x},${l + 120}! ${x - 34},${l + 50}`)), 3); each(3, i => ink(O([[x - 22 + i * 4, l + 22 + i * 26], [x, l + 34 + i * 26], [x + 22 - i * 4, l + 22 + i * 26]]), 4)) }
    bold(() => { r('O', Q(-150, -140, 300, 330)); r('B', B('-164,186! 164,186! 164,206! 140,226 116,208! 88,236 60,210! 30,242 0,212! -30,242 -60,210! -88,236 -116,208! -140,226 -164,206!'))
      for (const s of [-1, 1]) each(5, i => { const f = (t, d) => [s * (t * 240 - d * .66), -340 + t * 214 + d * .75], q = i / 5, w = (i + 1) / 5, n = 4 - i; r(i % 2 ? 'B' : 'R', B([f(q, 0), f(w, 0), f(w, 60), f((q + w) / 2, 80), f(q, 60)].map((p, k) => p.join(',') + (k === 3 ? '' : '!')).join(' ')), 5) })
      r('G', B('0,-400! 40,-360 110,-380! 90,-330 130,-300! 70,-286 0,-250! -70,-286 -130,-300! -90,-330 -110,-380! -40,-360')) }, 5)
    ink(O('0,-380 4,-320 0,-268'), 5); for (const s of [-1, 1]) { ink(O([[s * 8, -316], [s * 46, -330], [s * 84, -354]]), 4); for (const [y, a] of [[-20, 94]]) { bold(() => r('G', PET(s * 164, y, s > 0 ? a : 180 - a, 0, 200, 90, .4)), 3); ink(L([pol(s * 164, y, 22, s > 0 ? a : 180 - a), pol(s * 164, y, 160, s > 0 ? a : 180 - a)]), 4) } }
    r('L', ARCH(-46, -196, 92, 106)); bold(() => { r('U', B('-30,-92! -34,-130 -14,-156 14,-152 26,-128 60,-120! 28,-108 24,-92!')) }, 2); dot(6, -134, 5); ink(L('26,-126 62,-120'), 4); r('B', RR(-62, -94, 124, 24, 6)); dial(0, 56, 108, 10, 10, true) })
  // the brass sun: two rings of rays
  at('sun', 770, 700, .93, 0, () => { bold(() => { each(12, i => r('O', PET(0, 0, i * 30 + 15, 90, 238, 84, .5))); each(12, i => r('Y', PET(0, 0, i * 30, 90, 208, 74, .5))) }, 3); each(12, i => ink(L([pol(0, 0, 140, i * 30), pol(0, 0, 176, i * 30)]), 4)); bold(() => r('O', E(0, 0, 122)), 3); dial(0, 0, 98, 4, 40, false) })
  // the station clock, half behind the tall one
  at('station', 846, 244, .82, 0, () => { bold(() => { r('B', B('-30,-190! -40,-240 0,-262 40,-240 30,-190!')); r('U', E(0, 0, 208)) }, 5); dial(0, 0, 166, 1, 50, true) })
  // the tall clock
  at('tall', 1262, 1450, .97, 0, () => {
    bold(() => { r('B', B('-190,-20! -190,0! -140,0! -130,-20! 130,-20! 140,0! 190,0! 190,-20! 176,-330! -176,-330!')); r('O', Q(-140, -900, 280, 570)); r('O', Q(-176, -1240, 352, 330)); r('B', B('-206,-1240! -196,-1290! -150,-1296 -110,-1350 -40,-1392 -30,-1350! 30,-1350! 40,-1392 110,-1350 150,-1296 196,-1290! 206,-1240!')); r('B', Q(-196, -920, 392, 38)); r('B', Q(-172, -344, 344, 34)); r('Y', B('-24,-1346! -30,-1390 0,-1424! 30,-1390 24,-1346!')) }, 5)
    dial(0, -1076, 136, 7, 25, true); for (const [x, y] of [[-150, -1214], [150, -1214], [-150, -940], [150, -940]]) ink(ROUND(x, y, 10, 5), 4)
    r('K', B('-92,-420! -92,-780 0,-850 92,-780 92,-420!')); ink(L('0,-840 0,-560'), 8); bold(() => r('Y', E(0, -520, 54)), 3); ink(E(0, -520, 32), 4)
    r('S', RR(-120, -280, 240, 220, 12)); ink(NG(0, -170, 62, 4), 4); ink(NG(0, -170, 30, 4), 4) })
  // the small ones on the sideboard
  r('O', Q(-10, 1240, 1000, 212), 6); each(3, i => { r('S', RR(22 + i * 320, 1266, 296, 150, 12), 5); r('Y', B(`${120 + i * 320},1326! ${220 + i * 320},1326! ${212 + i * 320},1360 ${170 + i * 320},1370 ${128 + i * 320},1360`), 5) }); for (const x of [30, 920]) r('B', P([[x, 1452], [x + 50, 1452], [x + 38, 1500], [x + 12, 1500]]), 6)
  r('B', RR(-20, 1200, 1026, 42, 12), 6)
  at('alarm', 884, 1200, .98, 0, () => { bold(() => { for (const s of [-1, 1]) { r('B', P([[s * 40, -30], [s * 66, -34], [s * 78, 0], [s * 58, 0]])); r('Y', move2(B('-46,0! -38,-36 0,-50 38,-36 46,0!'), s * 58, -180, s * 34)) } r('R', E(0, -104, 104)) }, 4); ink(O('-20,-214 0,-240 20,-214'), 7); dial(0, -104, 74, 8, 0, false) })
  at('mantel', 672, 1200, 1.05, 0, () => { bold(() => { r('B', RR(-150, -26, 300, 26, 6)); r('L', B('-136,-26! -118,-70 -76,-92 -70,-160 -44,-206 0,-222 44,-206 70,-160 76,-92 118,-70 136,-26!')) }, 4); dial(0, -138, 54, 3, 15, false, 'Y'); for (const s of [-1, 1]) ink(O([[s * 108, -46], [s * 84, -62], [s * 72, -46], [s * 84, -40]]), 4); ink(O('-40,-52 0,-44 40,-52'), 4) })
  at('glass', 404, 1200, .82, 0, () => { bold(() => { for (const s of [-1, 1]) bit('B', Q(s * 70 - 10, -190, 20, 156)); bit('B', RR(-92, -34, 184, 34, 8)); bit('B', RR(-92, -224, 184, 34, 8)); r('K', B('-46,-190! 46,-190! 48,-150 11,-112 48,-74 46,-34! -46,-34! -48,-74 -11,-112 -48,-150')) }, 3); r('Y', B('-40,-36! -32,-64 0,-82 32,-64 40,-36!'), 4); ink(L('0,-108 0,-86'), 4); ink(O('-36,-152 0,-144 36,-152'), 4) })
  at('watch', 150, 1200, 1, 0, () => { bold(() => { r('R', RR(-112, -46, 224, 46, 8)); r('U', RR(-98, -90, 196, 46, 8)) }, 4); ink(L('-84,-34 -84,-12'), 4); ink(L('84,-34 84,-12'), 4); ink(L('-72,-78 -72,-56'), 4); ink(L('72,-78 72,-56'), 4) })
}),
scene('recordcorner', 'Vinyl Evening', () => {
  cam(750, 60, 1500); bg('U', 5)
  // the evening in the window
  pen(5, () => { within(Q(60, -10, 470, 560), () => { r('L', Q(50, -20, 490, 580)); r('E', P('50,560 50,360 120,360 120,300 200,300 200,400 270,400 270,250 350,250 350,380 420,380 420,330 540,330 540,560')) }); r('Y', E(400, 130, 56)); r('S', B('84,236! 70,206 96,184 124,188 140,152 184,146 208,176 240,172 262,200 250,236!')); for (const [x, y, q] of [[110, 60, 15], [220, 96, 12], [330, 40, 12], [482, 48, 14], [490, 232, 13], [344, 214, 12]]) ink(STAR(x, y, q), 4); for (const [x, y] of [[150, 350], [150, 410], [300, 300], [330, 300], [300, 350], [330, 350], [300, 410], [90, 420], [470, 390], [505, 390], [470, 440], [390, 440]]) ink(Q(x, y, 12, 20), 4); r('S', plus(Q(24, -20, 542, 606), hole(Q(60, -20, 226, 570), 173), hole(Q(302, -20, 228, 570), 416))); r('B', Q(0, 584, 590, 36)) })
  each(5, i => r('L', Q(660 + i * 180, -10, 90, 660), 4))
  // sleeves on the wall
  pen(5, () => { const sleeve = (x, y, c, f) => at('art', x, y, 1.13, 0, () => { r(c, Q(0, 0, 236, 236)); f(); ink(Q(0, 0, 236, 236), 6) })
    sleeve(622, 44, 'R', () => { within(Q(0, 0, 236, 236), () => { r('Y', E(120, 130, 82)); r('U', B('-10,150! 40,140 80,156 120,144 170,158 246,146! 246,246! -10,246!')) }); for (const [x, y] of [[50, 186], [130, 196], [96, 216], [190, 188]]) ink(O([[x - 20, y], [x - 10, y - 6], [x, y], [x + 10, y - 6], [x + 20, y]]), 4); within(Q(0, 0, 236, 236), () => { bit('B', T('176,250 166,170 172,92', [10, 9, 7]), 4); for (const a of [-178, -134, -46, -2, 44, 136]) bit('G', PET(172, 90, a, 0, 60, 27, .5), 4) }) })
    sleeve(914, 44, 'Y', () => { within(Q(0, 0, 236, 236), () => each(12, i => i % 2 && r('S', P([[110, 130], pol(110, 130, 300, i * 30 + 8), pol(110, 130, 300, i * 30 + 38)]), 4))); at('gt', 104, 126, .5, 24, () => { bit('B', P('-12,-150 12,-150 12,20 -12,20'), 6); for (const s of [-1, 1]) for (const y of [-204, -170]) dot(s * 40, y, 10); { const h = B('-28,-226! 0,-216 28,-226! 24,-162 13,-146! -13,-146! -24,-162'); r('B', h, 5); ink(h, 5) } r('O', SYM('0,-36 40,-32 66,0 60,40 52,64 62,92 92,126 94,172 58,206 0,214'), 6); r('S', E(0, 70, 26), 6); ink(L('-30,150 30,150'), 9); bit('B', P('-12,-60 12,-60 12,44 -12,44'), 6); ink(L('0,96 0,146'), 5) }) })
    sleeve(1206, 44, 'P', () => { r('U', E(118, 118, 96)); ink(E(118, 118, 76), 4); r('Y', E(118, 118, 46)); each(4, i => ink(ARC(118, 118, 62, i * 90 + 20, i * 90 + 70), 4)); ink(STAR(118, 118, 30), 4); dot(118, 118, 4) }) })
  bit('B', Q(604, 312, 920, 36), 5); for (const x of [690, 1406]) bit('B', B(`${x - 20},348! ${x + 20},348! ${x + 18},384 ${x},406! ${x - 18},384`), 5)
  r('B', Q(-10, 650, 1520, 40), 5)
  // the sideboard
  const X = 750, T0 = 1000
  r('B', Q(104, T0 + 10, 1292, 424), 6); bold(() => { box(X, T0 + 44, 300, 1330, 44, 560, ['B', 'B', 'O']) }, 5)
  // grain of the wood: long lines on the top that swing round a knot, short ones along its edge
  { const g = (...p) => ink(O(p.map(([x, z]) => V(x, T0, z))), 4); g([130, 90], [380, 78], [700, 96], [1000, 84]); g([1010, 40], [1180, 52], [1370, 44]); for (const [a, b, y] of [[130, 420, 14], [470, 830, 25], [880, 1130, 13], [1180, 1350, 20]]) ink(O([[a, T0 + y], [(a + b) / 2, T0 + y - 5], [b, T0 + y]]), 3.5) }
  pen(5, () => { r('S', Q(124, T0 + 74, 800, 322)); r('B', P([[124, T0 + 74], [160, T0 + 74], [160, T0 + 330], [124, T0 + 396]])); r('O', P([[160, T0 + 330], [900, T0 + 330], [924, T0 + 396], [124, T0 + 396]])); ink(L([[900, T0 + 74], [900, T0 + 330]]), 4); r('O', Q(956, T0 + 74, 420, 322)); r('Y', E(1000, T0 + 236, 17)); ink(Q(1036, T0 + 104, 310, 262), 4); each(9, i => ink(L([[1062 + i * 32, T0 + 122], [1062 + i * 32, T0 + 348]]), 4))
    const y0 = T0 + 378, spine = (x, w, h, col, v = 0) => { r(col, Q(x, y0 - h, w, h)); if (v === 0) ink(L([[x + w / 2, y0 - h + 26], [x + w / 2, y0 - h + 96]]), 5); if (v === 1) { ink(L([[x + 10, y0 - 34], [x + w - 10, y0 - 34]]), 5); ink(L([[x + 10, y0 - h + 34], [x + w - 10, y0 - h + 34]]), 5) } if (v === 2) ink(RR(x + 11, y0 - h + 40, w - 22, 90, 6), 4) }
    ;[[176, 62, 280, 'R', 2], [238, 38, 262, 'Y', 1], [276, 52, 288, 'U', 0], [328, 76, 270, 'P', 2]].forEach(a => spine(...a)); at('lean', 456, y0 - 8, 1, 9, () => { r('O', Q(-4, -268, 50, 268)); ink(L('21,-240 21,-160'), 5) }); at('lean', 508, y0 - 7, 1, 9, () => { r('L', Q(0, -276, 42, 276)); ink(L('10,-36 32,-36'), 5) })
    // one pulled out, its record half out of the sleeve
    at('out', 700, y0 - 122, 1, 5, () => { r('E', E(92, 0, 94)); ink(ARC(92, 0, 72, -50, 50), 4); r('R', Q(-110, -112, 204, 224), 6); r('Y', E(-8, 0, 62)); r('S', E(-8, 0, 26)); each(8, i => ink(L([pol(-8, 0, 34, i * 45), pol(-8, 0, 52, i * 45)]), 5)) }) })
  r('O', Q(-10, 1434, 1520, 80), 5); for (const x of [130, 1330]) r('B', P([[x, 1434], [x + 44, 1434], [x + 34, 1492], [x + 10, 1492]]), 6)
  // the turntable: plinth, platter, record, arm
  const px = 700, pz = 336, ph = 74, ty = T0 - ph
  bold(() => {
    const lid = V(px - 330, ty, pz + 210), lid2 = V(px + 330, ty, pz + 210); r('K', P([lid, lid2, [lid2[0] + 14, lid2[1] - 250], [lid[0] - 14, lid[1] - 250]]))
    const p = box(px, T0, pz, 680, ph, 440, ['O', 'B', 'S']); for (const u of [40, 90]) { const [x, y] = p.front(u, 38); bit('Y', E(x, y, 17), 5) } ink(L([p.front(450, 38), p.front(640, 38)]), 6)
  }, 5)
  // the lid is clear plastic: a rim, two streaks of light, and two hinges on the plinth
  { const a = V(px - 330, ty, pz + 210), b = V(px + 330, ty, pz + 210), x = a[0], y = a[1], w = b[0] - x
    ink(P([[x + 14, y - 14], [x + w - 14, y - 14], [x + w - 1, y - 235], [x + 1, y - 235]]), 4)
    ink(L([[x + 60, y - 70], [x + 190, y - 200]]), 6); ink(L([[x + 104, y - 66], [x + 182, y - 144]]), 5); ink(L([[x + w - 96, y - 206], [x + w - 34, y - 144]]), 5)
    for (const u of [.2, .8]) bit('Y', RR(x + w * u - 24, y - 22, 48, 34, 7), 5) }
  { const X0 = 644, Y0 = 760, g = q => E(X0, Y0, q, q * .42), p = 158, e = 66, y1 = Y0 + 25
    slab('Y', 'Y', X0, Y0 + 6, p, e, 19); ink(plus(E(X0, Y0 + 6, p, e), [['M', X0 - p, Y0 + 6], ['L', X0 - p, y1], ['C', X0 - p, y1 + e * .5523, X0 - p * .5523, y1 + e, X0, y1 + e], ['C', X0 + p * .5523, y1 + e, X0 + p, y1 + e * .5523, X0 + p, y1], ['L', X0 + p, Y0 + 6]]), 7); r('U', g(141), 6); ink(g(141), 6); ink(g(121), 4); ink(g(100), 4); r('R', g(68), 5); ink(g(40), 4); dot(X0, Y0, 8, 5)
    for (const [a, b] of [[196, 240]]) ink(O(Array.from({ length: 6 }, (_, i) => { const t = (a + (b - a) * i / 5) * Math.PI / 180; return [X0 + 111 * Math.cos(t), Y0 + 111 * .42 * Math.sin(t)] })), 5)
    // the arm: a round base, the weight behind the pivot, one straight tube, the headshell on the record
    { const [x, y] = V(px + 226, ty, pz + 26); bold(() => slab('E', 'E', x, y - 10, 58, 28, 12), 1) } const A = V(px + 226, ty - 24, pz + 26), H = [738, 788], a = Math.atan2(H[1] - A[1], H[0] - A[0]) * 180 / Math.PI, l = Math.hypot(H[0] - A[0], H[1] - A[1])
    at('arm', A[0], A[1], 1, a, () => { bit('Y', RR(-68, -14, 32, 28, 7), 6); ink(L('-38,0 -28,0'), 9); bit('E', Q(24, -9, l - 44, 18), 5); r('Y', B(`${l - 26},-13! ${l - 16},-17! ${l + 30},-17! ${l + 30},17! ${l - 16},17! ${l - 26},13!`), 6) }); r('Y', E(A[0], A[1], 23, 20), 6); ink(E(A[0], A[1], 23, 20), 6); ink(E(A[0], A[1], 9, 8), 4) }
  // the loudspeaker, one box in the room's perspective
  { let s; bold(() => { s = box(1262, T0, 280, 250, 420, 280, ['O', 'B', 'B']) }, 5); r('S', W(s.front, RR(26, 28, 198, 364, 14)), 5); for (const [u, a, b] of [[130, 90, 200], [150, 250, 350]]) ink(O([s.left(u, a), s.left(u + 9, (a + b) / 2), s.left(u, b)]), 4)
    const a = s.front(125, 100), b = s.front(125, 272); bit('E', E(a[0], a[1], 42), 6); ink(E(a[0], a[1], 17), 5); bit('E', E(b[0], b[1], 74), 6); ink(E(b[0], b[1], 55), 4); r('Y', E(b[0], b[1], 30), 5) }
  // the lamp between them
  at('lamp', 236, 912, 1.42, 0, () => { bold(() => { r('R', VES('16,-104! 44,-66 42,-24 26,0!', .18)); r('Y', B('-34,-262! 34,-262! 70,-108! 0,-94 -70,-108!')) }, 3); ink(O('-43,-226 0,-216 43,-226'), 4); ink(O('-60,-146 0,-133 60,-146'), 4); for (const [x, y] of [[-32, -183], [0, -177], [32, -183]]) { ink(NG(x, y, 17, 4), 4); dot(x, y, 3) } ink(O('-39,-72 0,-61 39,-72'), 4); ink(O('-39,-36 0,-25 39,-36'), 4); ink(L('-38,-44 -25,-64 -12,-37 0,-58 12,-37 25,-64 38,-44'), 4) })
}),
scene('loomroom', "Weaver's Loom", () => {
  bg('Y', 5); r('O', Q(-10, 1240, 1520, 270), 5); r('B', Q(-10, 1200, 1520, 42), 5); for (const [a, b] of [[200, -60], [560, 480], [940, 1020], [1300, 1560]]) ink(L([[a, 1240], [b, 1510]]), 4)
  // skeins on pegs, cones on a shelf
  r('B', RR(16, 170, 240, 34, 10), 5); each(3, i => at('skein', 60 + i * 76, 190, [[1, .86, 1.04][i], [1, .72, 1.22][i]], 0, () => { ink(L('0,-8 0,20'), 8); bit('RUG'[i], B('-10,10! -30,60 -34,160 -28,250 0,290 28,250 34,160 30,60 10,10!'), 5); ink(O('-8,40 -14,90 -12,120'), 4); ink(O('10,44 14,90 10,120'), 4); ink(O('-12,186 -12,230 -4,266'), 4); ink(O('12,184 12,226 6,262'), 4); bit('S', B('-34,130! 0,142 34,130! 35,166! 0,178 -35,166!'), 5) }))
  r('B', Q(1250, 330, 270, 32), 5); r('B', Q(1250, 620, 270, 32), 5); 
  const cone = (x, y, k, c) => at('cone', x, y, k, 0, () => { bold(() => bit(c, B('-16,-180! 16,-180! 54,-22! 0,-10 -54,-22!')), 2); ink(RR(-44, -24, 88, 24, 6), 5); each(4, i => ink(O([[-20 - i * 7, -146 + i * 30], [0, -138 + i * 30], [12 + i * 7, -146 + i * 30]]), 4)) }), wool = (x, y, q, c) => { r(c, E(x, y, q), 5); ink(ARC(x - q * .5, y + q * .3, q * .8, -80, 10), 4); ink(ARC(x - q * .5, y + q * .3, q * 1.12, -76, -8), 4) }
  cone(1326, 330, 1.08, 'P'); wool(1444, 284, 46, 'K'); wool(1306, 584, 36, 'R'); wool(1384, 578, 42, 'G'); wool(1342, 520, 38, 'U'); cone(1452, 620, .8, 'P')
  // the loom: far posts, castle, warp
  const X0 = 400, X1 = 1100
  pen(5, () => { r('S', P([[X0 - 30, 210], [X1 + 30, 210], [X1 + 30, 700], [X0 - 30, 700]])); each(11, i => ink(L([[430 + i * 64, 226], [430 + i * 64, 684]]), 5)) })
  bold(() => { for (const x of [296, 1148]) r('B', B(`${x - 6},130! ${x + 62},130! ${x + 56},700! ${x + 56},1420! ${x + 78},1450! ${x - 22},1450! ${x},1420! ${x},700!`)); r('B', B('262,64! 700,64! 750,40 800,64! 1238,64! 1238,140! 262,140!')) }, 5)
  for (const x of [324, 1176]) ink(ROUND(x, 102, 18, 8), 4); each(9, i => ink(NG(430 + i * 80, 102, 17, 4), 4))
  // the frames with their heddles
  pen(5, () => { for (const [y, c] of [[230, 'O'], [430, 'O']]) { r(c, Q(362, y, 776, 38)); } each(11, i => bit('Y', E(430 + i * 64, 348 + (i % 2 ? 18 : -18), 11, 24), 4)); for (const x of [470, 1030]) ink(L([[x, 142], [x, 228]]), 7) })
  // the beater with its reed
  bold(() => { r('B', RR(282, 540, 936, 46, 14)); r('B', RR(268, 662, 964, 66, 18)) }, 4)
  // the cloth: over the breast beam and down onto its roller
  bold(() => { r('B', RR(250, 880, 1000, 70, 24)); r('S', P([[X0, 732], [X1, 732], [X1 + 14, 916], [X1 + 8, 1190], [X0 - 8, 1190], [X0 - 14, 916]])) }, 5)
  const M = (u, v) => { const e = v < 916 ? 14 * (v - 732) / 184 : 14 - 6 * (v - 916) / 274; return [X0 - e + u * (X1 - X0 + 2 * e), v] }, quad = (c, ...p) => r(c, P(p.map(q => M(...q))), 5)
  const tri = (y0, y1, n, a, b) => { each(n, i => quad(a[i % a.length], [i / n, y1], [(i + .5) / n, y0], [(i + 1) / n, y1])); each(n - 1, i => quad(b, [(i + .5) / n, y0], [(i + 1.5) / n, y0], [(i + 1) / n, y1])) }
  quad('R', [0, 734], [1, 734], [1, 770], [0, 770]); quad('S', [0, 770], [1, 770], [1, 866], [0, 866]); tri(770, 866, 7, 'UGU', 'Y'); quad('R', [0, 866], [1, 866], [1, 902], [0, 902])
  quad('S', [0, 902], [1, 902], [1, 1062], [0, 1062]); each(5, i => { const a = i / 5, b = (i + 1) / 5, m = (a + b) / 2, q = (s, c) => quad(c, [m, 982 - 80 * s], [m + s / 10, 982], [m, 982 + 80 * s], [m - s / 10, 982]); q(1, i % 2 ? 'G' : 'U'); q(.42, 'Y'); const [x, y] = M(m, 982); dot(x, y, 6) })
  quad('R', [0, 1062], [1, 1062], [1, 1098], [0, 1098]); tri(1098, 1188, 7, 'GUG', 'Y')
  bold(() => { r('O', RR(252, 1176, 996, 84, 34)); r('S', B([`${X0 - 20},1172!`, `${X1 + 20},1172!`, `${X1 + 30},1218`, `${X1 + 20},1266!`, `${X0 - 20},1266!`, `${X0 - 30},1218`].join(' '))) }, 4); each(12, i => ink(NG(430 + i * 58, 1219, 17, 4), 4))
  // shuttle on the cloth
  at('shuttle', 760, 806, 1.05, -6, () => { bold(() => r('O', B('-190,0! -110,-40 110,-40 190,0! 110,40 -110,40')), 4); r('P', RR(-88, -22, 176, 44, 20), 5); each(5, i => ink(L([[-60 + i * 28, -14], [-50 + i * 28, 14]]), 4)) })
  // treadles
  each(4, i => ink(L([[566 + i * 122, 1262], [560 + i * 126, 1392]]), 6))
  r('B', RR(344, 1306, 812, 34, 8), 6); each(4, i => bold(() => { r('O', B([[526 + i * 120, 1298], [600 + i * 120, 1298], [610 + i * 124 + (i - 1.5) * 20, 1430], [562 + i * 124 + (i - 1.5) * 20, 1452], [510 + i * 124 + (i - 1.5) * 20, 1430]].map((p, k) => p.join(',') + (k === 3 ? '' : '!')).join(' '))) }, 3)); each(4, i => { dot(563 + i * 120, 1322, 6); ink(L([[540 + i * 122 + (i - 1.5) * 10, 1372], [588 + i * 122 + (i - 1.5) * 10, 1372]]), 4) })
  // the basket with yarn
  at('yarn', 1330, 1470, 1.05, 0, () => { bold(() => { for (const [x, y, q, c] of [[-62, -176, 62, 'R'], [66, -180, 58, 'U'], [2, -214, 60, 'P']]) r(c, E(x, y, q)); r('B', B('-150,-160! 150,-160! 122,0! -122,0!')) }, 4); for (const [x, y, q] of [[-62, -176, 62], [66, -180, 58], [2, -214, 60]]) { ink(ARC(x - q * .5, y + q * .3, q * .8, -80, 10), 4); ink(ARC(x - q * .5, y + q * .3, q * 1.12, -76, -8), 4) } ink(L('-140,-128 140,-128'), 5); within(P('-134,-114 134,-114 114,-10 -114,-10'), () => weave(-146, -112, 300, 110, 52, 4)) })
  at('ball', 170, 1420, 1, 0, () => { bold(() => r('G', E(0, 0, 80)), 4); ink(ARC(-40, 24, 64, -84, 20), 4); ink(ARC(-40, 24, 90, -80, 4), 4); ink(ARC(30, -30, 60, 100, 200), 4); ink(O('60,52 120,72 190,40 240,60 290,40'), 6) })
}),
scene('potterystudio', "Potter's Wheel", () => {
  cam(750, 440, 1600); bg('S', 5); each(9, i => ink(L([[30 + i * 165, -10], [30 + i * 165, 1090]]), 4))
  // the window over the shelf
  pen(5, () => { r('K', Q(930, 60, 440, 470)); r('G', B('930,440! 1040,370 1180,420 1280,360 1370,400! 1370,530! 930,530!')); r('B', plus(Q(890, 20, 520, 550), hole(Q(930, 60, 212, 470), 1036), hole(Q(1158, 60, 212, 470), 1264))); r('B', Q(870, 560, 560, 36)) })
  // ware on two shelves
  const thin = f => pen(5, f)
  const ware = (x, y, k, f) => at('ware', x, y, k, 0, () => f())
  for (const [y, w] of [[330, 680], [640, 520]]) { r('B', Q(60, y, w, 36), 5); for (const x of [120, w - 80]) r('B', B(`${x - 18},${y + 36}! ${x + 18},${y + 36}! ${x + 16},${y + 76} ${x},${y + 96}! ${x - 16},${y + 76}`), 5) }
  ware(180, 330, 1, () => { thin(() => { r('O', T('34,-200 84,-208 118,-176 112,-126 66,-84', [24, 24, 23, 22, 22])); r('O', VES('50,-230! 44,-180 88,-90 54,0!', .16)) }); ink(O('-62,-116 0,-102 62,-116'), 4); ink(O('-66,-80 0,-64 66,-80'), 4) })
  ware(400, 330, 1, () => { thin(() => r('U', VES('24,-250! 22,-190 74,-110 70,-40 40,0!', .16))); for (const [x, y] of [[-34, -110], [0, -84], [36, -110], [-30, -52], [30, -52]]) ink(E(x, y, 9), 4) })
  ware(610, 330, 1, () => { thin(() => { r('G', VES('100,-90! 84,-26 40,0!', .14)); r('Y', VES('88,-160! 76,-106 46,-80!', .14)) }); ink(O('-76,-52 -57,-36 -38,-50 -19,-34 0,-48 19,-34 38,-50 57,-36 76,-52'), 4); each(4, i => ink(E(-45 + i * 30, -118 + (i % 3 ? 5 : 0), 8), 4)) })
  ware(162, 640, .96, () => { thin(() => { for (const s of [-1, 1]) r('R', T(`${s * 48},-150 ${s * 88},-162 ${s * 108},-124 ${s * 74},-84`, [18, 18, 18, 18])); r('R', VES('54,-190! 48,-160 80,-90 46,0!', .16)) }); ink(P(Array.from({ length: 9 }, (_, i) => [-60 + i * 15, i % 2 ? -76 : -96]).concat([[60, -70], [-60, -70]])), 4) })
  ware(446, 640, .92, () => { thin(() => { r('Y', T('78,-116 118,-128 142,-98 124,-60 82,-42', [20, 20, 20, 20, 20])); r('Y', B('-92,-34! -132,-66 -138,-108 -164,-136! -142,-150! -112,-126 -100,-94 -80,-90!')); r('Y', B('-96,-20 -84,-120 0,-156 84,-120 96,-20 60,0 -60,0')); r('Y', B('-46,-134! -30,-156 0,-162 30,-156 46,-134! 0,-124')) }); ink(E(0, -174, 14), 5); ink(O('-74,-62 0,-46 74,-62'), 4); ink(O('-78,-44 0,-28 78,-44'), 4) })
  // apron on its peg, tools on theirs
  r('B', RR(1290, 612, 190, 36, 10), 5)
  at('apron', 1396, 632, .84, 0, () => { ink(O('-36,52 -30,0 0,-6 30,0 36,52'), 7); bold(() => { r('R', B('-42,50! 42,50! 54,120 96,176! 104,330! 0,344 -104,330! -96,176! -54,120')) }, 1); r('O', B('-62,214! 62,214! 58,284 0,294 -58,284!'), 5); ink(L('0,214 0,290'), 4); ink(L('-32,76 32,76'), 4) })
  // the floor
  r('O', Q(-10, 1090, 1520, 420), 5); each(7, i => seg(4, [-900 + i * 550, 1500, 0], [-900 + i * 550, 1500, 1010])); r('B', Q(-10, 1062, 1520, 40), 5)
  // the kick wheel: frame, fly wheel on its shaft, and the bearing the shaft turns in
  bold(() => {
    for (const x of [390, 1170]) face('B', [x - 36, 960, 430], [x + 36, 960, 430], [x + 36, 1440, 430], [x - 36, 1440, 430])
    r('S', Q(758, 1230, 44, 100)); r('B', B('660,1440! 672,1396 700,1384! 860,1384! 888,1396 900,1440!')); r('Y', B('728,1316! 832,1316! 844,1388! 716,1388!'))
    slab('E', 'E', 780, 1164, 206, 46, 44); slab('B', 'B', 780, 1138, 66, 16, 20)
    r('S', Q(758, 900, 44, 240))
    for (const x of [346, 1214]) face('B', [x - 40, 960, 40], [x + 40, 960, 40], [x + 40, 1470, 40], [x - 40, 1470, 40])
    box(780, 960, 240, 1010, 70, 480, ['B', 'B', 'O'])
  }, 5)
  ink(E(780, 1164, 174, 36), 4); bit('B', E(780, 1150, 66, 21), 6); r('S', B('758,1058! 802,1058! 802,1142! 780,1150 758,1142!'), 5); ink(L('734,1346 826,1346'), 4)
  // tray, wheel head and the new pot
  at('pot', ...V(776, 880, 270), .9, 0, () => {
    // the splash pan round the wheel head: its far wall behind, its near wall before the wheel
    bold(() => { r('Y', VES('250,-116! 250,-66 228,-10!', .24)); r('Y', E(0, -116, 250, 60)) }, 4); at('in', 0, -44, 1, 0, () => { r('S', E(0, -68, 218, 46), 5); ink(E(0, -68, 218, 46), 5); r('E', B('-164,-98! -164,-74 -90,-54 0,-49 90,-54 164,-74 164,-98!'), 5); ink(B('-164,-98! -164,-74 -90,-54 0,-49 90,-54 164,-74 164,-98!'), 5); r('E', E(0, -98, 164, 29), 5); ink(E(0, -98, 164, 29), 5) })
    ink(O('-238,-54 -130,-14 0,-4 130,-14 238,-54'), 4)
    at('up', 0, -82, 1, 0, () => {
    bold(() => { r('O', VES('112,-404! 74,-352 86,-300 158,-200 128,-96 74,-58!', .18)); r('B', E(0, -404, 112, 24)) }, 5); ink(E(0, -402, 88, 14), 4)
    for (const [y, w] of [[-318, 76], [-272, 106], [-226, 144], [-178, 148], [-130, 134], [-88, 108]]) ink(O([[-w, y - 12], [-w * .55, y + 6], [0, y + 12], [w * .55, y + 6], [w, y - 12]]), 4) }) })
  // the potter's work: a lump of clay and a sponge, the water bowl, tools in their jar
  { const [x, y] = V(1146, 890, 270); at('jar', x, y, 1.02, 0, () => { for (const [u, a, k] of [[-20, -9, 0], [6, 3, 1], [30, 15, 2]]) at('tool', u, -90, 1, a, () => { if (k === 0) { ink(B('-20,-92! -26,-130 0,-152 26,-130 20,-92!'), 7); bit('B', RR(-11, -96, 22, 120, 6), 5) } if (k === 1) bit('S', B('-13,20! -13,-110 -20,-150 0,-186! 20,-150 13,-110 13,20!'), 5); if (k === 2) { bit('B', RR(-10, -70, 20, 90, 6), 5); bit('R', B('-15,-70! -20,-110 0,-150! 20,-110 15,-70!'), 5) } }); bold(() => r('U', VES('54,-100! 56,-50 46,0!', .2)), 3); ink(O('-50,-66 0,-54 50,-66'), 4); ink(O('-50,-44 0,-32 50,-44'), 4) }) }
  { const [x, y] = V(474, 890, 170); at('bowl', x, y, 1, 0, () => { bold(() => { r('G', VES('92,-78! 78,-24 40,0!', .2)) }, 4); r('K', E(0, -78, 78, 14), 5); ink(E(0, -78, 78, 14), 5); ink(O('-66,-40 0,-24 66,-40'), 4) }) }
  { const [x, y] = V(396, 890, 110); at('sponge', x, y, .9, 0, () => { bold(() => r('Y', B('-52,0 -60,-30 -44,-54 0,-58 44,-54 60,-30 52,0 0,6')), 3); for (const [u, v, q] of [[-28, -34, 8], [6, -40, 6], [30, -26, 8], [-4, -16, 7]]) ink(E(u, v, q, q * .8), 4) }) }
  // the water bucket and a jug that dries
  at('bucket', 172, 1436, 1.0, 0, () => { bold(() => r('U', VES('124,-190! 96,0!', .18)), 5); r('K', E(0, -190, 104, 17), 5); ink(O('-122,-180 -100,-290 0,-326 100,-290 122,-180'), 9); bit('B', T('30,-192 60,-270 84,-340', [11, 11, 9]), 5); ink(O('-84,-50 0,-34 84,-50'), 5) })
  at('dry', 1384, 1450, 1, 0, () => { bold(() => r('U', VES('44,-262! 38,-214 92,-120 82,-40 50,0!', .16)), 5); r('S', B('-86,-150! 0,-132 86,-150! 92,-104! 0,-84 -92,-104!'), 5); each(5, i => ink(NG(-60 + i * 30, -118 + [0, 5, 8, 5, 0][i], 10, 4), 4)); ink(O('-60,-34 0,-22 60,-34'), 4) })
}),
scene('campervan', 'Inside the Camper Van', () => {
  cam(750, 470, 1200); const Zb = 1200, top = 1010, fl = 1420
  bg('S', 5)
  // side walls, roof, floor
  // the roof is a barrel: its height over the breadth, its boards along the van, and the ribs that carry it
  const vault = u => 118 - 150 * Math.sqrt(Math.max(0, 1 - ((u - 750) / 690) ** 2)), us = Array.from({ length: 61 }, (_, i) => 750 - 690 * Math.cos(Math.PI * i / 60)), arch = z => us.map(u => V(u, vault(u), z))
  pen(5, () => {
    r('Y', Q(-10, -10, 1520, 700))
    for (const x of [60, 1440]) { face('S', [x, 118, Zb], [x, 118, -300], [x, fl, -300], [x, fl, Zb]); each(9, i => { const z = 1080 - i * 150; seg(4, [x, 118, z], [x, 752, z]); seg(4, [x, 800, z], [x, fl, z]) }); face('M', [x, 752, Zb], [x, 752, -300], [x, 800, -300], [x, 800, Zb]) }
    face('O', [60, fl, Zb], [1440, fl, Zb], [1440, fl, -300], [60, fl, -300]); each(5, i => seg(4, [290 + i * 230, fl, 300], [290 + i * 230, fl, -300]))
    for (const t of [-.8, -.48, -.16, .16, .48, .8]) { const u = 750 + 690 * t; seg(4, [u, vault(u), 1420], [u, vault(u), -300]) }
    for (const [z0, z1] of [[1200, 1080], [650, 540], [190, 80]]) r('B', P([...arch(z0), ...arch(z1).reverse()])) })
  // the open back: lake, hills, firs
  { const a = V(60, 40, Zb), b = V(1440, top, Zb), w = b[0] - a[0], h = b[1] - a[1], door = RR(a[0], a[1], w, h + 40, 60)
    pen(5, () => { within(door, () => { r('K', Q(a[0] - 5, a[1] - 5, w + 10, h + 60)); r('Y', E(a[0] + 508, a[1] + 100, 42)); r('L', P([[a[0] - 10, a[1] + 250], [a[0] + 130, a[1] + 110], [a[0] + 220, a[1] + 200], [a[0] + 370, a[1] + 60], [a[0] + 520, a[1] + 210], [a[0] + 600, a[1] + 150], [b[0] + 10, a[1] + 260], [b[0] + 10, a[1] + 300], [a[0] - 10, a[1] + 300]])); r('U', Q(a[0] - 10, a[1] + 292, w + 20, 200)) })
      r('S', P([[a[0] + 370, a[1] + 60], [a[0] + 422, a[1] + 112], [a[0] + 384, a[1] + 104], [a[0] + 356, a[1] + 126], [a[0] + 318, a[1] + 109]]));  for (const [x, y] of [[180, 340], [330, 372], [480, 336]]) ink(O([[a[0] + x - 40, a[1] + y], [a[0] + x - 20, a[1] + y - 8], [a[0] + x, a[1] + y], [a[0] + x + 20, a[1] + y - 8], [a[0] + x + 40, a[1] + y]]), 4)
      // the near shore, and on it the firs, a bush and stones
      within(door, () => { const [X, Y] = a; r('M', B([[X - 20, Y + 356], [X + 70, Y + 352], [X + 190, Y + 384], [X + 300, Y + 424], [X + 420, Y + 416], [X + 520, Y + 370], [X + 620, Y + 346], [X + 710, Y + 350], [X + 710, Y + 560], [X - 20, Y + 560]].map((p, i) => p.map(q => q.toFixed(1)).join(',') + ([0, 7, 8, 9].includes(i) ? '!' : '')).join(' ')))
        for (const [x, y, k, c] of [[196, 408, .8, 'M'], [92, 392, 1.2, 'G'], [604, 388, 1.28, 'G']]) at('fir', X + x, Y + y, k, 0, () => { bit('B', B('-15,-60! 15,-60! 18,-4 26,4! 0,8 -26,4! -18,-4'), 5); at('crown', 0, -34, 1, 0, () => { r('G', B('0,-216! 14,-176 36,-144! 18,-146! 28,-112 56,-82! 32,-84! 44,-52 74,-24! 0,-14 -74,-24! -44,-52 -32,-84! -56,-82! -28,-112 -18,-146! -36,-144! -14,-176')); ink(O('-20,-44 0,-38 16,-46'), 4); ink(O('-14,-100 0,-95 12,-102'), 4) }); ink(plus(O('-62,10 -48,4 -34,8'), O('34,9 48,4 64,11')), 4) })
        for (const [x, y] of [[448, 440], [520, 414], [330, 452]]) ink(plus(O([[X + x - 12, Y + y - 16], [X + x - 6, Y + y - 6], [X + x - 4, Y + y]]), O([[X + x, Y + y - 24], [X + x, Y + y]]), O([[X + x + 12, Y + y - 16], [X + x + 6, Y + y - 6], [X + x + 4, Y + y]])), 4) })
      r('E', plus(RR(a[0] - 30, a[1] - 28, w + 60, h + 100, 88), hole(door, a[0] + w / 2)), 6) }) }
  // wall windows with little curtains
  for (const s of [-1, 1]) { const X = 750 + s * 690, w = (z, y) => V(X, y, z)
    r('B', P([w(1040, 236), w(120, 236), w(120, 690), w(1040, 690)])); const glass = P([w(970, 290), w(190, 290), w(190, 640), w(970, 640)]); r('K', glass); within(glass, () => { r('G', B(s < 0 ? '100,560! 100,452 176,440 236,486 296,470 400,512 400,560!' : '1100,560! 1100,506 1180,470 1226,494 1290,438 1400,452 1400,560!')); r('U', Q(-10, 547, 1520, 200)); for (const [x, y] of s < 0 ? [[222, 572], [310, 563]] : [[1206, 566], [1296, 576]]) ink(O([[x - 26, y], [x - 13, y - 6], [x, y], [x + 13, y - 6], [x + 26, y]]), 4) }); ink(glass, 5)
    const n = 5, at0 = i => 1070 - i * 200, top0 = 206; const awn = B([w(1070, top0).join(',') + '!', w(70, top0).join(',') + '!', ...Array.from({ length: n }, (_, k) => { const i = n - k; return [w(at0(i), 352).join(',') + '!', w((at0(i) + at0(i - 1)) / 2, 400).join(',')] }).flat(), w(1070, 352).join(',') + '!'].join(' ')); r('R', awn)
    within(awn, () => each(n, i => r(i % 2 ? 'S' : 'R', P([w(at0(i), 190), w(at0(i + 1), 190), w(at0(i + 1), 420), w(at0(i), 420)]), 4))); ink(awn, 5) }
  // the bed across the back
  bold(() => { face('O', [60, top + 60, 300], [1440, top + 60, 300], [1440, fl, 300], [60, fl, 300]); r('U', P([V(60, top, Zb), V(1440, top, Zb), V(1440, top, 290), V(60, top, 290)])); r('U', W((u, v) => V(u, v, 290), B(`60,${top}! 1440,${top}! 1440,${top + 122}! 1210,${top + 140} 980,${top + 120} 750,${top + 140} 520,${top + 120} 290,${top + 140} 60,${top + 122}!`))) }, 5)
  const f = (u, v) => V(60 + u, top, Zb - v), zs = [330, 590, 760, 910], cs = 'YPMRS'; each(3, j => each(6, i => { const a = i * 230, k = (i * 2 + j) % 5, q = Q(a, zs[j], 230, zs[j + 1] - zs[j]); r(cs[k], W(f, q), 5); if (!i || i === 5 && j) return; const [x, y] = f(a + 115, (zs[j] + zs[j + 1]) / 2); if (k === 0) quatre(x, y, .62, 3.5); if (k === 1) { dot(x, y, 6, 4); dot(x - 34, y - 8, 6, 4); dot(x + 34, y + 8, 6, 4) } if (k === 2) ink(W(f, L([[a + 36, zs[j] + (zs[j + 1] - zs[j]) / 2], [a + 194, zs[j] + (zs[j + 1] - zs[j]) / 2]])), 5); if (k === 3) ink(NG(x, y, 13, 4), 4) }))
  each(2, i => { const p = [V(330 + i * 470, top + 172, 300), V(700 + i * 470, top + 172, 300), V(700 + i * 470, fl - 40, 300), V(330 + i * 470, fl - 40, 300)]; r('S', P(p), 5); const [x, y] = V(515 + i * 470, top + 234, 300); bit('Y', RR(x - 40, y - 14, 80, 28, 12), 5) })
  pillow(...V(300, top - 90, 900), 210, 160, -8, 'S', () => each(2, i => ink(L([[-34, -12 + i * 26], [36, -12 + i * 26]]), 4))); pillow(...V(560, top - 74, 860), 170, 140, 9, 'R', () => { ink(ROUND(0, 0, 18, 6), 4); ink(E(0, 0, 7), 4) })
  // the quilt hangs over the front of the mattress, patch by patch, down to its wavy hem
  { const hem = W((u, v) => V(u, v, 290), B(`60,${top}! 1440,${top}! 1440,${top + 122}! 1210,${top + 140} 980,${top + 120} 750,${top + 140} 520,${top + 120} 290,${top + 140} 60,${top + 122}!`)); within(hem, () => each(6, i => { r('MRSYPM'[i], W((u, v) => V(u, v, 290), Q(60 + i * 230, top - 20, 230, 200)), 5); const [x, y] = V(175 + i * 230, top + 64, 290); if (i === 2 || i === 4) quatre(x, y, .8); if (i === 1 || i === 3) for (const h of [-24, 0, 24]) ink(L([[x - 58, y + h], [x + 58, y + h]]), 4) })); ink(hem, 6) }
  // the rug, woven in stripes
  { const at0 = (q, u) => V(420 - 20 * q + (820 + 80 * q) * u, fl, 230 - 215 * q); [[0, .32, 'Y'], [.32, .7, 'P'], [.7, 1, 'Y']].forEach(([a, b, c]) => r(c, P([at0(a, 0), at0(a, 1), at0(b, 1), at0(b, 0)]), 5)); each(19, i => { const a = at0(1, (i + .5) / 19); ink(L([a, [a[0], a[1] + 22]]), 4) }); each(7, i => ink(W((u, v) => at0(.51 + v, (i + .5) / 7 + u), P('0,-.1 .03,0 0,.1 -.03,0')), 4)) }
  // both halves of it are the same curve; the headstock lies on the quilt, over the edge of the mattress
  at('guitar', 1076, 1172, .98, 16, () => { const body = HALF(-34, [[34, -34, 84, -26, 88, 22], [91, 58, 62, 70, 62, 98], [62, 126, 112, 138, 114, 200], [116, 262, 66, 290, 0, 290]])
    bold(() => { r('O', body); r('B', SYM('0,-372! 34,-370! 26,-258! 15,-240! 17,70! 0,70!')) }, 4); ink(HALF(-20, [[28, -20, 72, -14, 75, 24], [77, 52, 49, 68, 49, 98], [49, 134, 99, 146, 101, 200], [102, 250, 58, 277, 0, 277]]), 4); r('B', SYM('0,-372! 34,-370! 26,-258! 15,-240! 17,70! 0,70!'), 6)
    bit('Y', E(0, 92, 44), 5); bit('B', E(0, 92, 32), 5); bit('B', RR(-50, 206, 100, 26, 8), 6); for (const x of [-7, 0, 7]) ink(L([[x, -240], [x * 1.4, 208]]), 3); ink(L('-15,-240 15,-240'), 7); for (const y of [-190, -146, -106, -70, -36, -4]) ink(L([[-15, y], [15, y]]), 3.5)
    for (const s of [-1, 1]) each(3, i => { const y = -350 + i * 37; ink(L([[s * 30, y], [s * 44, y]]), 8); bit('Y', E(s * 62, y, 20, 16), 5) }) })
  // the kitchen on the left
  bold(() => { const c = box(230, 1500, 60, 340, 560, 460, ['M', 'M', 'B']); r('S', W(c.front, RR(70, 40, 236, 120, 12)), 5); r('S', W(c.front, RR(70, 190, 236, 340, 12)), 5); r('Y', W(c.front, RR(94, 230, 120, 260, 10)), 5); each(4, i => ink(L([c.front(118 + i * 24, 246), c.front(118 + i * 24, 474)]), 4)); { const p = c.front(262, 350), q = c.front(188, 100); bit('B', RR(p[0] - 12, p[1] - 42, 24, 84, 10), 5); bit('B', RR(q[0] - 48, q[1] - 13, 96, 26, 10), 5) }
    r('S', W(c.right, Q(50, 44, 360, 210)), 5); r('S', W(c.right, Q(50, 296, 360, 220)), 5); r('P', W(c.right, Q(92, 84, 276, 130)), 5); r('P', W(c.right, Q(92, 336, 276, 140)), 5) }, 5)
  // the kettle, its round base in the middle of the ring
  { const [x, y] = V(226, 940, 40); r('E', E(x, y, 118, 42), 5); ink(E(x, y, 100, 34), 4); at('kettle', x, y - 14, 1, 0, () => {
    bold(() => { r('B', T('-62,-112 -66,-176 -34,-212 34,-212 66,-176 62,-112', [20, 20, 20, 20, 20, 20])); r('R', B('-70,-30! -112,-62 -128,-116 -152,-132! -132,-156! -98,-136 -84,-98 -60,-84!')); r('R', VES('40,-128! 80,-104 96,-60 74,0!', .34)); r('Y', B('-44,-126! -30,-144 0,-150 30,-144 44,-126! 0,-112')) }, 4)
    bit('R', E(0, -157, 14), 6); ink(E(-142, -144, 18, 7, -50), 5); ink(O('-86,-62 0,-32 86,-62'), 4) }) }
}),
scene('nursery', 'Quiet Nursery', () => {
  cam(520, 420, 1700); bg('M', 5)
  // wall: clouds and a balloon; window
  papered(-10, 440, 1510, 1080, 150, 112, off([[380, 0, 880, 530], [900, 0, 1500, 700], [980, 640, 1430, 1100], [1440, 0, 1520, 1100], [860, 500, 910, 700], [130, 690, 910, 1110]], (x, y) => heartInk(x, y, 1)))
  pen(5, () => {
    r('B', Q(84, 50, 256, 370)); r('K', Q(112, 78, 200, 314)); at('air', 212, 92, .74, 0, () => { r('Y', B('-100,110 -78,30 0,-2 78,30 100,110 70,184 36,230! -36,230! -70,184'), 5); for (const s of [-1, 1]) { ink(O([[s * 4, 0], [s * 40, 104], [s * 15, 228]]), 5); ink(L([[s * 34, 232], [s * 26, 286]]), 4) } bit('B', RR(-34, 286, 68, 50, 10), 5) })
    within(Q(1010, 70, 380, 460), () => { r('K', Q(1000, 60, 400, 480)); r('G', B('1000,430! 1090,380 1210,430 1320,370 1400,400! 1400,540! 1000,540!')) }); r('Y', E(1310, 170, 42)); r('S', plus(Q(970, 30, 460, 540), hole(Q(1010, 70, 182, 460), 1101), hole(Q(1208, 70, 182, 460), 1299))); r('S', Q(950, 566, 500, 34))
    for (const s of [-1, 1]) at('drape', 1200 + s * 250, 0, [s, 1], 0, () => { r('P', B('-70,10! 50,10! 60,300 50,650! 20,664 -14,650 -46,664 -70,650! -52,460 -100,320 -96,160')); ink(O('-40,20 -50,200 -30,400 -24,630'), 4); ink(O('6,20 10,300 14,630'), 4) }); r('B', RR(890, -4, 620, 30, 12)) })
  r('O', Q(-10, 1100, 1520, 410), 5); each(7, i => seg(4, [-900 + i * 520, 1500, 0], [-900 + i * 520, 1500, 1000])); r('B', Q(-10, 1070, 1520, 34), 5)
  r('P', E(620, 1400, 600, 92), 5); r('S', E(620, 1396, 520, 68), 4)
  // the cot
  const F = 1390, z0 = 130, z1 = 500, x0 = 160, x1 = 880, top = F - 300
  const post = (x, z) => { if (z > 400) ink(P([V(x - 24, F - 640, z), V(x + 24, F - 640, z), V(x + 24, F - 290, z), V(x - 24, F - 290, z)]), 13); bold(() => face('B', [x - 24, F - 640, z], [x + 24, F - 640, z], [x + 24, F, z], [x - 24, F, z]), 4); const [u, v] = V(x, F - 664, z); bold(() => r('Y', E(u, v, 27)), 4) }
  post(x0, z1); post(x1, z1)
  each(6, i => { const u = x0 + 76 + i * 103; face('B', [u, F - 545, z1], [u + 44, F - 545, z1], [u + 44, F - 280, z1], [u, F - 280, z1]) }); face('B', [x0 + 24, F - 600, z1], [x1 - 24, F - 600, z1], [x1 - 24, F - 545, z1], [x0 + 24, F - 545, z1])
  for (const [x, s] of [[x0, 1], [x1, -1]]) { face('O', [x, F - 600, z0], [x, F - 600, z1], [x, F - 250, z1], [x, F - 250, z0]) }
  face('S', [x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0])
  { const p = V(x0 + 130, top - 50, 380); at('pil', p[0], p[1], 1, -6, () => { bold(() => r('S', B('-88,-66! 0,-78 88,-66! 98,0 88,58! 0,70 -88,58! -98,0')), 3); ink(O('-78,-56 -64,-44 -60,-28'), 4); ink(O('78,-56 64,-44 60,-28'), 4) })
    const t = V(x0 + 290, top - 10, 300); at('ted', t[0], t[1], 1.02, 0, () => { bold(() => {
      for (const s of [-1, 1]) r('B', E(s * 60, -240, 31)); r('B', B('0,-142 -46,-130 -76,-80 -66,6! 66,6! 76,-80 46,-130')); r('B', B('0,-250 -56,-240 -78,-188 -56,-136 0,-122 56,-136 78,-188 56,-240'))
      for (const s of [-1, 1]) r('B', B([[s * 44, -126], [s * 78, -106], [s * 100, -66], [s * 88, -44], [s * 66, -54], [s * 52, -84]].map((p, i) => p.join(',') + (i ? '' : '!')).join(' '))) }, 3)
      r('S', E(0, -164, 36, 28), 5); for (const s of [-1, 1]) { dot(s * 28, -198, 6, 7);  } ink(B('-12,-180! 12,-180! 0,-166'), 3, true); ink(O('0,-166 0,-156'), 4); ink(O('-14,-152 0,-146 14,-152'), 4); r('R', B('0,-120! -40,-138 -40,-100! 0,-116! 40,-100! 40,-138!'), 5) }) }
  // the barred front, the paws on its rail, a blanket hung over it
  bold(() => { each(8, i => { const u = x0 + 62 + i * 82; face('B', [u, F - 400, z0], [u + 34, F - 400, z0], [u + 34, F - 140, z0], [u, F - 140, z0]) }); face('B', [x0, F - 150, z0], [x1, F - 150, z0], [x1, F - 96, z0], [x0, F - 96, z0]); face('B', [x0, F - 440, z0], [x1, F - 440, z0], [x1, F - 388, z0], [x0, F - 388, z0]) }, 2)
  { const [u] = V(x0 + 290, 0, 300), y = V(0, F - 440, z0)[1]; for (const s of [-1, 1]) at('paw', u + s * 72, y + 4, 1, 0, () => { bold(() => bit('B', B('-27,-8 -18,-26 0,-30 18,-26 27,-8 24,16 0,24 -24,16')), 3); ink(L('-9,4 -9,20'), 4); ink(L('9,4 9,20'), 4) })
    const g = (x, h) => V(x0 + x, F - h, z0 - 14).join(','); bold(() => r('U', B(`${g(438, 450)}! ${g(540, 456)} ${g(662, 450)}! ${g(668, 330)} ${g(660, 206)}! ${g(618, 190)} ${g(584, 208)}! ${g(546, 190)} ${g(510, 208)}! ${g(474, 190)} ${g(434, 206)}! ${g(428, 330)}`)), 4)
    ink(O(`${g(442, 232)} ${g(546, 222)} ${g(654, 232)}`), 4); for (const [x, h] of [[482, 400], [600, 388], [540, 332], [474, 284], [612, 276]]) { const [a, b] = V(x0 + x, F - h, z0 - 14); ink(STAR(a, b, 20), 4) } }
  post(x0, z0); post(x1, z0)
  // the mobile
  at('mobile', 600, 0, 1, 0, () => { ink(L('0,-10 0,120'), 6); r('B', RR(-20, 104, 40, 40, 14), 5); ink(O('0,140 -90,150 -190,196'), 8); ink(O('0,140 90,150 190,196'), 8); ink(O('0,142 -40,170 -66,216'), 7); ink(O('0,142 40,170 66,216'), 7)
    for (const [x, y, l] of [[-190, 196, 90], [-66, 216, 150], [66, 216, 80], [190, 196, 120]]) ink(L([[x, y], [x, y + l]]), 4)
    bold(() => { r('Y', STAR(-190, 334, 58, 5, .52)); r('Y', move1(B('16,-56! -26,-46 -52,-6 -36,42 6,60 44,40! 6,30 -10,-6'), -60, 420)); r('S', LOBES('20,330 14,302 50,286 86,290 112,312 112,336', .5)); r('Y', STAR(190, 364, 56, 5, .52)) }, 3); for (const [x, y] of [[-190, 330], [190, 360]]) { dot(x - 12, y, 4); dot(x + 12, y, 4); ink(O([[x - 9, y + 12], [x, y + 17], [x + 9, y + 12]]), 4) } })
  // the duck on wheels
  at('pull', 560, 1436, 1.28, 0, () => { bold(() => { r('B', RR(-92, -46, 184, 26, 8)); r('Y', B('-80,-70 -76,-100 -56,-112! -70,-160 -34,-186 0,-160 -4,-122! 36,-112 80,-146! 92,-90 60,-46! -60,-46!')); r('O', B('-64,-162! -98,-152 -104,-136 -94,-126 -60,-126!')) }, 4); for (const x of [-56, 56]) { bold(() => r('R', E(x, -10, 32)), 3); dot(x, -10, 6) } dot(-36, -156, 6, 7); ink(O('-6,-88 30,-96 60,-104 50,-70 14,-64'), 4); ink(O('-92,-32 -150,-20 -190,-36 -230,-14'), 5) })
  // the rocking chair in three-quarter view
  { cam(1000, 420, 1700); const c = Math.cos(.7), s = Math.sin(.7), G = (a, b, h) => V(1206 + a * c + b * s, 1446 - h, 230 - a * s + b * c), rh = b => b * b / 1040 + 12
    const T3 = (l, w, k = 'O') => r(k, T(l.map(p => G(...p)), w)), C3 = (k, l) => r(k, B(l.map(([a, b, h, q]) => G(a, b, h).join(',') + (q ? '!' : '')).join(' ')))
    const rocker = a => T3([[a, -285, rh(285)], [a, -150, rh(150)], [a, 0, rh(0)], [a, 150, rh(150)], [a, 300, rh(300)]], [12, 15, 16, 15, 12]), front = a => T3([[a, -120, rh(120) + 14], [a, -122, 140], [a, -124, 250], [a, -124, 372]], [12, 16, 13, 14]), back = a => T3([[a, 120, rh(120) + 14], [a, 124, 160], [a, 140, 330], [a, 178, 520], [a, 220, 716]], [13, 15, 16, 14, 13]), arm = a => T3([[a, 158, 400], [a * 1.06, 40, 392], [a * 1.08, -80, 388], [a * 1.02, -172, 376]], [13, 16, 19, 18])
    each(3, i => { const a = -66 + i * 66; C3('S', [[a - 21, 146, 340, 1], [a + 21, 146, 340, 1], [a + 23, 198, 630, 1], [a - 23, 198, 630, 1]]) })
    bold(() => { rocker(-138); back(-124)
      C3('R', [[-116, 206, 690, 1], [-60, 214, 742], [0, 216, 756], [60, 214, 742], [116, 206, 690, 1], [116, 192, 612, 1], [0, 194, 628], [-116, 192, 612, 1]]); C3('O', [[-116, 142, 350, 1], [116, 142, 350, 1], [116, 138, 312, 1], [-116, 138, 312, 1]]); back(124); arm(-134)
      C3('O', [[-150, -150, 236, 1], [150, -150, 236, 1], [150, -150, 200, 1], [-150, -150, 200, 1]]); C3('O', [[150, -150, 236, 1], [140, 140, 236, 1], [140, 140, 200, 1], [150, -150, 200, 1]])
      C3('P', [[-152, -20, 254], [-142, -140, 246], [0, -160, 240], [142, -142, 246], [152, -10, 258], [128, 122, 276], [0, 138, 296], [-128, 122, 280]]) ; r('O', T([G(-138, -122, 130), G(0, -122, 126), G(138, -122, 130)], [9, 14, 9])); front(-138); rocker(138); front(138); arm(134) }, 4)
    ink(O([G(-120, -110, 262), G(0, -130, 262), G(118, -112, 262)]), 4); const h = G(0, 214, 690); ink(B([[0, 30], [-24, 4], [-18, -18], [0, -6], [18, -18], [24, 4]].map((p, i) => `${h[0] + p[0]},${h[1] + p[1]}${i === 0 || i === 3 ? '!' : ''}`).join(' ')), 5) }
  // blocks and a toy
  at('blocks', 170, 1474, 1.06, 0, () => { bold(() => { r('R', Q(-84, -80, 80, 80)); r('Y', Q(0, -80, 80, 80)); r('U', move2(Q(-40, -80, 80, 80), 0, -80, -5)) }, 4); ink(plus(L('-60,-18 -44,-62'), L('-44,-62 -28,-18'), L('-54,-34 -34,-34')), 6); heartInk(40, -40, 1.2, 6); ink(O('16,-138 -8,-144 -22,-122 -10,-100 16,-104'), 6) })
}),
scene('stairwell', 'Under the Stairs', () => {
  bg('S', 5); papered(-10, 0, 1510, 960, 142, 118, off([[80, 370, 320, 670], [310, 170, 590, 490], [570, 30, 830, 270], [50, 780, 220, 960]], (x, y) => y < 850 - (x - 150) * 116 / 142 && tulipInk(x, y - 4, .95)))
  r('O', Q(-10, 1380, 1520, 130), 5); for (const [a, b] of [[250, 170], [700, 690], [1150, 1210]]) ink(L([[a, 1380], [b, 1510]]), 4)
  const n = 9, w = 142, h = 116, x0 = 214, y0 = 1380, sx = i => x0 + i * w, sy = i => y0 - (i + 1) * h
  // pictures up the stairs
  pen(5, () => { at('p', 200, 520, 1, 0, () => { r('B', Q(-90, -120, 180, 240)); r('K', Q(-62, -92, 124, 184)); 
    within(Q(-62, -92, 124, 184), () => { r('R', B('-60,100! -54,56 -18,40 18,40 54,56 60,100!')); r('B', E(0, -72, 19)); r('B', B('0,-66 -34,-56 -44,-18 -36,18 0,24 36,18 44,-18 34,-56')); r('S', B('-11,20! 11,20! 14,46! 0,62! -14,46!')); r('S', B('0,-44 -26,-34 -30,-6 -18,22 0,32 18,22 30,-6 26,-34')) }); ink(Q(-62, -92, 124, 184), 5)
    dot(-12, -8, 4); dot(12, -8, 4); ink(O('0,-4 3,6 -2,8'), 3); ink(O('-9,16 0,20 9,16'), 4); ink(O('-27,-22 -10,-38 10,-38 27,-22'), 4); dot(0, 70, 5) }); at('p', 450, 330, 1, 0, () => { r('B', E(0, 0, 104, 128)); r('M', E(0, 0, 74, 98)); ink(O('0,70 4,10 -2,-20'), 5); ink(ROUND(-2, -36, 22, 6), 4); ink(PET(2, 30, -30, 0, 44, 20), 4); ink(PET(2, 46, -150, 0, 44, 20), 4) }); at('p', 700, 150, 1, 0, () => { r('B', Q(-110, -90, 220, 170)); r('K', Q(-80, -60, 160, 110)); r('G', P('-80,50 -30,-20 10,24 40,-6 80,50')) }) })
  // the wall under the stairs with the den
  bold(() => r('M', P([[sx(0), y0], ...Array.from({ length: n + 1 }, (_, i) => [[sx(i), sy(i)], [sx(i + 1), sy(i)]]).flat(), [1520, sy(n)], [1520, y0]])), 4)
  // the stringer that carries the steps
  const low = x => sy(0) - (x - sx(1)) * h / w + 34
  r('O', P([[sx(0), y0], ...Array.from({ length: n + 1 }, (_, i) => [[sx(i), sy(i)], [sx(i + 1), sy(i)]]).flat(), [1520, sy(n)], [1520, low(1520)], [sx(0) + 40 + (low(sx(0) + 40) - y0) * w / h, y0]]), 6)
  const den = B('560,1380! 570,1236 650,1156! 1130,764! 1230,712 1400,718 1420,826! 1420,1380!')
  r('B', B('520,1380! 530,1220 616,1130! 1108,728! 1224,670 1430,674 1462,812! 1462,1380!'), 6); r('L', den, 6)
  within(den, () => {
    each(4, i => ink(L([[700 + i * 190, 700], [700 + i * 190, 1390]]), 4))
    for (const [y, x] of [[930, 960], [1120, 960]]) r('O', Q(x, y, 500, 30), 5)
  })
  row(1092, 930, [[46, 112, 'R', 1], [42, 98, 'Y', 0], [50, 122, 'U', 2]]); at('radio', 1326, 930, 1, 0, () => { r('R', RR(-84, -112, 168, 112, 20), 5); ink(E(-34, -54, 32), 4); ink(E(-34, -54, 14), 4); ink(L('18,-80 64,-80'), 5); ink(E(28, -40, 9), 4); ink(E(58, -40, 9), 4); ink(E(56, -112, 8, 6), 5); ink(L('56,-116 20,-172'), 7); dot(18, -176, 8) })
  at('pot', 1040, 1120, .8, 0, () => { each(5, i => leaf([-22, 22, -8, 10, 0][i], -84, [-166, -14, -126, -54, -90][i], [104, 104, 120, 120, 126][i], 56, i % 2 ? 'M' : 'G')); r('O', VES('58,-92! 50,-50 40,0!', .16)) }); row(1160, 1120, [[52, 126, 'O', 3], [44, 110, 'L', 0], [50, 134, 'Y', 1], [46, 118, 'P', 2, 14]])
  // cushions, blanket and lantern in the den
  bold(() => r('U', B('610,1380! 600,1322 630,1280 1000,1266 1380,1280 1410,1328 1400,1380!')), 4); ink(O('624,1344 1000,1330 1392,1344'), 4)
  pillow(1290, 1216, 220, 200, 10, 'Y', () => { for (const [x, y] of [[-28, -26], [6, -30], [34, -16], [-14, 2], [20, 8], [-34, 26], [2, 32], [34, 30]]) ink(E(x, y, 4), 4) }); pillow(1130, 1232, 180, 164, -9, 'R', () => each(3, i => ink(L([[-24 + i * 24, -60], [-24 + i * 24, 60]]), 4)))
  // the open book lies flat on the seat
  at('read', 800, 1334, 1.1, 0, () => { ink(B('-168,8! -132,-70! 132,-70! 168,8! 0,16'), 13); r('R', B('-168,8! -132,-70! 132,-70! 168,8! 0,16')); for (const s of [1, -1]) { const pg = B(`0,-2! ${s * 70},-24 ${s * 152},-6! ${s * 120},-88! ${s * 58},-106 0,-82!`); bit('S', pg, 6); for (const [y, a, b] of [[-54, 30, 92], [-34, 32, 100]]) ink(O([[s * a, y + 4], [s * 60, y - 13], [s * b, y - 3]]), 4) } })
  // treads
  each(n + 1, i => { r('B', RR(sx(i) - 20, sy(i) - 14, w + 34, 34, 8), 5) })
  // balusters, rail and newel
  const rail = x => 1052 - (x - 150) * h / w
  each(n, i => { for (const u of [36, 106]) { const x = sx(i) + u, t = rail(x) + 14, b = sy(i) - 12; if (b < -20) continue; const g = b - t, q = v => t + g * v
    r('S', B([[14, 0, 1], [14, .15, 1], [9, .17], [15, .2], [9, .23], [10, .36], [20, .56], [19, .64], [9, .73], [16, .77], [9, .81], [14, .83, 1], [14, 1, 1], [-14, 1, 1], [-14, .83, 1], [-9, .81], [-16, .77], [-9, .73], [-19, .64], [-20, .56], [-10, .36], [-9, .23], [-15, .2], [-9, .17], [-14, .15, 1], [-14, 0, 1]].map(([a, v, c]) => `${x + a},${q(v)}${c ? '!' : ''}`).join(' ')), 5); ink(L([[x - 8, q(.2)], [x + 8, q(.2)]]), 4); ink(L([[x - 8, q(.77)], [x + 8, q(.77)]]), 4) } })
  bold(() => { r('R', P([[130, rail(130) - 22], [1520, rail(1520) - 22], [1520, rail(1520) + 24], [130, rail(130) + 24]])) }, 4)
  bold(() => { r('B', Q(96, 1000, 76, 380)); r('B', Q(80, 960, 108, 44)); r('B', Q(80, 1330, 108, 50)); r('Y', E(134, 914, 48)) }, 5); ink(L('118,1030 118,1300'), 4); ink(L('150,1030 150,1300'), 4)
}),
]
