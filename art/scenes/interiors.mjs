import { ARC, ARCH, B, E, F, L, NG, O, P, PET, Q, RR, STAR, T, along, at, bg, bold, cloud, dot, each, ink, leaf, pairInk, pen, pol, r, scene, tulip, within } from '../kit.mjs'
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
const monstera = (x, y, a, k, c = 'G') => at('mon', x, y, k, a, () => { r(c, B('0,0! 34,26 84,14 112,-28! 66,-40! 118,-52! 124,-96! 64,-82! 118,-114! 104,-154! 52,-122! 90,-170! 56,-204 0,-232! -56,-204 -90,-170! -52,-122! -104,-154! -118,-114! -64,-82! -124,-96! -118,-52! -66,-40! -112,-28! -84,14 -34,26')); ink(O('1,-36 4,-100 0,-184'), 4); pairInk(L('6,-30 48,-20'), 3); pairInk(L('6,-70 44,-62'), 3); pairInk(L('5,-110 38,-100'), 3) })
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
const row = (x, y, list) => at('books', x, y, 1, 0, () => { let q = 0; for (const [w, h, c, v = 0, lean = 0] of list) at('book', q, 0, 1, 0, () => { const go = () => { r(c, Q(0, -h, w, h)); const a = 9, b = w - 9; if (v === 1) ink(plus(L([[a, -h + 24], [b, -h + 24]]), L([[a, -h + 36], [b, -h + 36]]), L([[a, -26], [b, -26]])), 4); if (v === 2) at('tag', 0, 0, 1, 0, () => r(c === 'S' || c === 'Y' ? 'R' : 'S', Q((w - Math.max(30, w - 28)) / 2, -h * .76, Math.max(30, w - 28), h * .3), 4)); if (v === 3) { ink(L([[a, -h + 26], [b, -h + 26]]), 4); ink(L([[a, -30], [b, -30]]), 4); ink(NG(w / 2, -h * .52, w * .18, 4), 1, true) } if (v === 4) each(4, i => ink(L([[a, -h * (.2 + i * .2)], [b, -h * (.2 + i * .2)]]), 4)) }; if (lean) at('lean', h * Math.sin(lean * Math.PI / 180), 0, 1, lean * -1, () => go()); else go(); q += w + (lean ? h * Math.sin(lean * Math.PI / 180) * 1.02 + w * (1 / Math.cos(lean * Math.PI / 180) - 1) : 0) }) })
// A mug. The handle of a small one is wider, so that it can be colored too; it has a name of its own, which keeps the ids of the rest.
const mug = (x, y, k, c = 'R', c2 = 'B') => at('mug', x, y, k, 0, () => { if (k > .9) r(c, B('56,-118! 98,-130 128,-104 122,-56 94,-30 46,-24! 52,-52! 80,-56 94,-76 94,-94 82,-102 58,-92!')); else at('handle', 0, 0, 1, 0, () => r(c, B('50,-136! 98,-140 133,-110 137,-64 106,-22 46,-10! 50,-42! 84,-50 101,-70 99,-94 84,-106 54,-102!'))); r(c, VES('66,-142! 64,-60 58,-14 46,0!', .22)); k > .8 ? r(c2, E(0, -142, 66, 17)) : ink(E(0, -142, 66, 17), 5); ink(O('-50,-94 -47,-50 -42,-20'), 4) })
const line4 = 5
const puff = (x, y, k = 1, w = 5) => at('puff', x, y, k, 0, () => { ink(O('-24,0 -40,-34 -14,-64 -30,-104 -18,-124'), w); ink(O('16,-6 2,-40 28,-72 12,-116 26,-140'), w) })
const sleeper = (x, y, k, c = 'O', c2 = 'S') => at('sleeper', x, y, k, 0, () => {
  r(c, B('-100,-30 -98,-100 -62,-126 0,-152 96,-140 158,-84 160,-28 110,2 0,8 -90,4'))
  ink(O('24,-52 30,-88 66,-104 100,-88 112,-56'), 5)
  for (const t of ['-34,-157 -32,-140 -38,-124', '8,-154 12,-134 6,-116', '42,-155 48,-136 44,-120', '80,-146 86,-130 84,-116', '114,-130 120,-116 118,-102', '142,-104 142,-92 134,-80']) ink(O(t), 6)
  r(c, B('156,-66! 176,-24 140,18 60,30 -40,30 -104,14! -118,-2 -108,-18 -90,-22! -30,-10 60,-12 116,-28')); r(c2, B('-60,28 -104,16 -120,-2 -108,-20 -86,-22! -66,-16!  -74,4 -58,29!'))
  const head = B('-174,-54 -170,-98! -188,-176! -146,-136 -108,-128 -70,-136! -28,-176! -38,-98 -34,-54 -54,-18 -104,-2 -154,-18'); r(c, head)
  within(head, () => r(c2, B('-104,-50 -76,-42 -60,-20 -74,14 -104,22 -134,14 -148,-20 -132,-42'), 5)); ink(head)
  at('ears', 0, 0, 1, 0, () => { const ear = B('-174,-146! -146,-128 -128,-114! -142,-99 -158,-102'); r(c2, ear, 4); r(c2, F(ear, -108), 4) })
  ink(O('-154,-68 -142,-58 -126,-66'), 6); ink(O('-90,-66 -74,-58 -62,-68'), 6); ink(B('-114,-42! -104,-45 -94,-42! -104,-29!'), 4, true); ink(O('-104,-29 -106,-20 -118,-18'), 4); ink(O('-104,-29 -102,-20 -90,-18'), 4)
  ink(L('-154,-34 -194,-38'), 4); ink(L('-154,-24 -190,-14'), 4); ink(L('-54,-34 -16,-40'), 4); ink(L('-54,-24 -18,-20'), 4); ink(L('-108,-114 -108,-88'), 5); ink(L('-94,-112 -96,-92'), 5); ink(L('-122,-112 -120,-92'), 5)
})
// A closed outline of round lumps between the points (clockwise): foam, clouds, bushes, heads of hydrangea.
const LOBES = (t, q = .62) => { const p = pt(t), e = q < .5 ? .2 : .02, out = [['M', p[0][0], p[0][1]]]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1]; out.push(['C', a[0] + x * e + y * q, a[1] + y * e - x * q, b[0] - x * e + y * q, b[1] - y * e - x * q, b[0], b[1]]) }); return [...out, ['Z']] }
// A symmetric outline from its right half, top to bottom.
const SYM = t => { const p = pt(t), l = [...p].reverse().map(q => { const n = [-q[0], q[1]]; n.corner = q.corner; return n }); if (p[0][0]) { p[0].corner = true; l.at(-1).corner = true } if (p.at(-1)[0]) { p.at(-1).corner = true; l[0].corner = true } const all = p.at(-1)[0] ? [...p, ...l] : [...p, ...l.slice(1)]; if (!p[0][0]) all.pop(); return B(say(all)) }
const symInk = (t, w = 4) => { ink(O(t), w); ink(F(O(t)), w) }
// A small part: an area with its line drawn once more, so the line stays where the area is too small to be colored on its own.
const bit = (c, sh, w = 5) => { r(c, sh, w); ink(sh, w) }
const trio = (x, y, k = 1) => { dot(x, y - 9 * k, 5 * k); dot(x - 10 * k, y + 8 * k, 5 * k); dot(x + 10 * k, y + 8 * k, 5 * k) }
const ROUND = (x, y, q, n, b = .62, t = 0) => LOBES(say(Array.from({ length: n }, (_, i) => pol(x, y, q, t + i * 360 / n))), b)
// Basket work: groups of three strokes, lying and standing by turns; cut it to a shape with within().
const weave = (x, y, w, h, q = 46, k = 4) => each(Math.ceil(h / q), j => each(Math.ceil(w / q), i => { const u = x + i * q + 8, v = y + j * q + 8, l = q - 15; ink((i + j) % 2 ? plus(...[0, .5, 1].map(t => L([[u, v + t * l], [u + l, v + t * l]]))) : plus(...[0, .5, 1].map(t => L([[u + t * l, v], [u + t * l, v + l]]))), k) }))
// A large smooth leaf with its midrib and side veins (none of them reaches the edge).
const broad = (c, x, y, a, l, w, n = 5, bend = 0) => at('broad', x, y, 1, a, () => { r(c, B(`0,0! ${l * .12},${-w * .2} ${l * .42},${-w * .5 + bend * .5} ${l * .78},${-w * .3 + bend * .9} ${l},${bend}! ${l * .8},${w * .24 + bend * .9} ${l * .46},${w * .5 + bend * .5} ${l * .14},${w * .24}`)); ink(O([[l * .16, bend * .05], [l * .45, bend * .4], [l * .84, bend * .86]]), 5); each(n, i => { const u = .26 + i * .5 / (n - 1 || 1), m = [l * u, bend * u * .8], q = w * .3 * Math.sin(Math.PI * Math.min(1, u + .12)); for (const s of [-1, 1]) ink(O([[m[0] + 4, m[1] + s * 6], [m[0] + q * .5, m[1] + s * q * .75], [m[0] + q * 1.0, m[1] + s * q]]), 4) }) })
const move1 = (sh, x, y = 0) => sh.map(([o, ...v]) => [o, ...v.map((q, i) => q + (i % 2 ? y : x))])
// Turn by a degrees, then shift.
const move2 = (sh, x, y, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return W((u, v) => [x + u * c - v * s, y + u * s + v * c], sh) }
// A round slab seen from a little above: rim at y, h thick.
const slab = (c, top, x, y, rx, ry, h) => { r(c, [['M', x - rx, y], ['L', x - rx, y + h], ['C', x - rx, y + h + ry * .5523, x - rx * .5523, y + h + ry, x, y + h + ry], ['C', x + rx * .5523, y + h + ry, x + rx, y + h + ry * .5523, x + rx, y + h], ['L', x + rx, y], ['Z']]); r(top, E(x, y, rx, ry)) }
const APPLE = (x, y, q) => B([[0, -.8], [.5, -1.02], [1, -.56], [.9, .3], [.4, .96], [0, .84], [-.4, .96], [-.9, .3], [-1, -.56], [-.5, -1.02]].map(([u, v], i) => `${x + u * q},${y + v * q}${i ? '' : '!'}`).join(' '))
// Wallpaper that stops at the things before it: no motif whose middle lies in one of the boxes [x0, y0, x1, y1].
const off = (boxes, f) => (x, y, j) => boxes.some(([a, b, c, e]) => x > a && x < c && y > b && y < e) || f(x, y, j)
// ---- wallpapers of closed shapes, laid over the whole wall before anything stands in front of it
const papered = (x0, y0, x1, y1, dx, dy, f) => within(Q(x0, y0, x1 - x0, y1 - y0), () => paper(x0 + dx / 2, y0 + dy / 2, x1 + dx, y1 + dy, dx, dy, f))
const striped = (c, x0, y0, x1, y1, step, w) => { for (let x = x0; x < x1; x += step) r(c, Q(x, y0, w, y1 - y0), 4) }
// A symmetric outline from exact curves: start on the axis, then [x1,y1,x2,y2,x,y] down the right side to the axis again.
const HALF = (y0, cs) => { const out = [['M', 0, y0], ...cs.map(c => ['C', ...c])]; let p = [0, y0]; const back = []; for (const c of cs) { back.unshift(['C', -c[2], c[3], -c[0], c[1], -p[0], p[1]]); p = c.slice(4) } return [...out, ...back, ['Z']] }
// A spiral about (x, y) from radius q0 to q1, from angle a over `turn` degrees.
const SPIRAL = (x, y, q0, q1, a, turn, n = 24) => Array.from({ length: n + 1 }, (_, i) => pol(x, y, q0 * (q1 / q0) ** (i / n), a + turn * i / n))
// A cat asleep, curled round, its chin on its tail; it lies on y = 0, about 520 wide.
const curled = (x, y, k, c = 'O', c2 = 'S') => at('curled', x, y, k, 0, () => {
  bold(() => {
    r(c, B('-120,-120 -60,-186 30,-222 120,-216 200,-168 244,-96 246,-30 214,0! -190,0! -200,-60'))
    at('paw', 0, 0, 1, 0, () => r(c, B('-20,-40! -90,-50 -200,-38 -246,-18 -242,10 -200,18 -110,16 -20,14!')))
    r(c, B('246,-62! 244,-8 170,14 40,16 -36,15 -78,0 -76,-24 -36,-34 40,-32 130,-38 176,-66!'))
    at('head', -140, -92, 1.06, -7, () => r(c, B('-86,-8 -84,-46 -76,-112! -52,-98 -32,-72 0,-76 32,-72 52,-98 76,-112! 84,-46 86,-8 70,32 36,54 0,58 -36,54 -70,32')))
  }, 5)
  ink(O('60,-44 46,-92 72,-142 124,-152 166,-128'), 5)
  for (const t of ['0,-212 4,-184 -8,-160', '46,-222 54,-192 46,-168', '96,-220 104,-192 100,-172', '146,-204 150,-180 142,-164', '192,-172 188,-152 176,-140', '224,-128 212,-112 198,-104']) ink(O(t), 5)
  for (const t of ['-220,6 -212,-2 -210,-12', '-196,12 -188,3 -187,-8', '-30,-32 -24,-20 -28,-10', '20,-32 26,-20 22,-10', '70,-33 76,-21 72,-11', '120,-37 126,-24 122,-13']) ink(O(t), 5)
  at('face', -140, -92, 1.06, -7, () => {
    for (const s of [0, 1]) { const e = B('-68,-94! -44,-78 -36,-62! -60,-42 -72,-58'); bit(c2, s ? F(e) : e, 4) } r(c2, B('0,2 22,8 38,24 28,44 0,50 -28,44 -38,24 -22,8'), 4)
    pairInk(O('20,-14 34,-4 50,-8 58,-18'), 6); ink(B('-10,8! 0,6 10,8! 0,20!'), 4, true); ink(O('0,20 -4,32 -18,32'), 4); ink(O('0,20 4,32 18,32'), 4)
    ink(L('0,-72 0,-44'), 5); pairInk(L('16,-70 13,-48'), 5); pairInk(L('46,22 92,16'), 4); pairInk(L('46,32 90,36'), 4) })
})
const wool = (c, x, y, q, a = 0) => at('ball', x, y, q / 50, a, () => { r(c, E(0, 0, 50)); for (const t of ['-34,-14 -10,-10 10,8 16,32', '-20,-34 8,-28 30,-6 36,16']) ink(O(t), 5) })
// A cat asleep with a round head: the body, the tail in front of it, broad ears on a domed skull.
const dozer = (x, y, k, c = 'O', c2 = 'S') => at('sleeper', x, y, k, 0, () => {
  const body = B('-100,-30 -98,-100 -62,-126 0,-152 96,-140 158,-84 160,-28 110,2 0,8 -90,4'); r(c, body)
  ink(O('24,-52 30,-88 66,-104 100,-88 112,-56'), 5)
  within(body, () => { for (const t of ['0,-180 6,-134 0,-114', '40,-180 48,-136 44,-118', '80,-170 88,-130 84,-114', '118,-150 122,-116 118,-100', '160,-112 142,-92 132,-80']) ink(O(t), 6) }); ink(body, 6)
  r(c, B('156,-66! 176,-24 140,18 60,30 -40,30 -104,14! -118,-2 -108,-18 -90,-22! -30,-10 60,-12 116,-28')); r(c2, B('-60,28 -104,16 -120,-2 -108,-20 -86,-22! -66,-16!  -74,4 -58,29!'))
  const head = B('-170,-104! -174,-176! -150,-164 -126,-138! -104,-142 -82,-138! -58,-164 -34,-176! -38,-104! -24,-76 -22,-42 -40,-10 -72,6 -104,9 -136,6 -168,-10 -186,-42 -184,-76'); r(c, head)
  within(head, () => r(c2, B('-104,-52 -78,-44 -62,-20 -74,10 -104,18 -134,10 -146,-20 -130,-44'), 5)); ink(head)
  at('ears', 0, 0, 1, 0, () => { const ear = B('-162,-108! -163,-156! -146,-146 -132,-130! -142,-116'); r(c2, ear, 4); r(c2, F(ear, -104), 4) })
  ink(O('-160,-62 -146,-52 -128,-60'), 6); ink(O('-80,-60 -62,-52 -48,-62'), 6); ink(B('-114,-42! -104,-45 -94,-42! -104,-29!'), 4, true); ink(O('-104,-29 -106,-20 -118,-18'), 4); ink(O('-104,-29 -102,-20 -90,-18'), 4)
  for (const s of [-1, 1]) { ink(L([[-104 + s * 54, -30], [-104 + s * 96, -36]]), 4); ink(L([[-104 + s * 54, -18], [-104 + s * 94, -12]]), 4); ink(L([[-104 + s * 17, -126], [-104 + s * 14, -104]]), 5) } ink(L('-104,-128 -104,-100'), 5)
})
const HEART = HALF(-9, [[5, -26, 31, -24, 28, -3], [26, 9, 9, 17, 0, 28]])
export default [
scene('readingnook', 'Reading Nook', () => {
  bg('M'); cam(750, 420, 1900)
  pen(4, () => { paper(560, 60, 1500, 1130, 150, 105, off([[1120, 20, 1480, 450], [400, 350, 1190, 1140], [1050, 500, 1470, 1140]], (x, y) => sprout(x, y, .95, 3.5))) })
  // the bookcase
  pen(5, () => { r('B', Q(-10, 40, 520, 1130)); r('B', B('-10,-10! 540,-10! 530,20 500,40 500,58! -10,58!')); each(3, j => r('S', Q(-10, 92 + j * 268, 476, 234))); r('O', Q(-10, 920, 476, 220)); r('O', Q(12, 944, 432, 172)); r('Y', E(418, 1030, 14)) })
  pen(4, () => {
    row(6, 326, [[50, 190, 'R', 1], [62, 160, 'U', 2], [44, 204, 'G', 3], [56, 176, 'Y', 1, 0], [48, 186, 'L', 4, 14]])
    at('jug', 398, 326, .82, 0, () => { vessel('L', '30,-150! 24,-124 62,-70 52,-16 34,0!', .2, 'U'); ink(O('-46,-84 -16,-74 16,-74 46,-84'), 4); ink(O('-54,-60 -18,-48 18,-48 54,-60'), 4) })
    r('Y', Q(14, 552, 170, 42)); r('L', Q(26, 514, 146, 38)); r('R', Q(20, 476, 156, 38)); ink(L('44,552 44,594'), 4); ink(L('150,514 150,552'), 4)
    row(214, 594, [[54, 200, 'G', 2], [44, 172, 'O', 1], [60, 188, 'U', 3], [48, 206, 'R', 4]])
    row(8, 862, [[60, 198, 'L', 3], [46, 170, 'Y', 1], [52, 190, 'R', 2]]); at('ivy', 326, 862, 1, 0, () => { each(6, i => leaf([-34, 30, -10, 16, -50, 0][i], [-84, -84, -84, -84, -80, -80][i], [-164, -20, -122, -58, 146, -90][i], [118, 112, 128, 124, 84, 142][i], 58, i % 2 ? 'M' : 'G')); r('O', VES('60,-88! 54,-60 42,0!', .16)) })
  })
  // the picture
  pen(4, () => { r('B', E(1290, 250, 142, 176)); r('S', E(1290, 250, 112, 146)); within(E(1290, 250, 112, 146), () => { r('S', Q(1170, 90, 240, 170)); const hills = B('1170,260! 1220,206 1270,244 1330,190 1412,250! 1412,410! 1170,410!'); r('G', hills); within(hills, () => r('U', T('1266,222 1276,260 1306,292 1300,328 1284,364 1304,420', [7, 8, 11, 15, 20, 28]))) }); ink(E(1290, 250, 112, 146), 4) })
  // floor and rug
  r('S', Q(-10, 1170, 1520, 340), 5); each(9, i => seg(4, [-900 + i * 412, 1500, 0], [-900 + i * 412, 1500, 837])); r('Y', Q(-10, 1128, 1520, 42), 5)
  r('G', E(790, 1340, 690, 138), 5); r('S', E(790, 1336, 600, 112), 4); r('R', E(790, 1332, 520, 90), 4)
  each(44, i => { const a = i * 360 / 44; if (a > 12 && a < 168) ink(L([[790 + 692 * Math.cos(a * Math.PI / 180), 1340 + 140 * Math.sin(a * Math.PI / 180)], [790 + 724 * Math.cos(a * Math.PI / 180), 1348 + 158 * Math.sin(a * Math.PI / 180)]]), 4) })
  // the wing chair
  at('chair', 762, 1330, 1.14, 0, () => {
    bold(() => {
      for (const s of [-1, 1]) at('leg', 0, 0, [s, 1], 0, () => r('B', B('232,-96! 292,-96! 282,-50 262,-14 270,0! 236,0! 238,-40')))
      r('U', B('-262,-330! -304,-520 -312,-660 -272,-742 -204,-752 -168,-790 -90,-822 0,-832 90,-822 168,-790 204,-752 272,-742 312,-660 304,-520 262,-330!'))
      r('L', B('-196,-330! -214,-520 -204,-690 -140,-756 0,-782 140,-756 204,-690 214,-520 196,-330!'))
      r('U', Q(-262, -210, 524, 118))
      r('L', B('-204,-320! -190,-396 0,-404 190,-396 204,-320!')); r('L', B('-224,-206! -224,-372! 224,-372! 224,-206!'))
      for (const s of [-1, 1]) at('arm', 0, 0, [s, 1], 0, () => { r('U', B('206,-404! 226,-500 262,-560 316,-556 352,-470 356,-416!')); r('U', B('214,-92! 218,-240 208,-350 222,-420 282,-448 344,-424 362,-364 340,-310 330,-240 334,-92!')); ink(O('240,-352 262,-390 304,-388 322,-354 300,-330 278,-344 288,-362'), 5); ink(O('240,-118 242,-220 236,-290'), 4); ink(O('310,-118 308,-220 318,-290'), 4) })
    }, 5)
    // buttons and the folds between them
    for (const [y, n] of [[-690, 3], [-590, 4]]) each(n, i => { const x = (i - (n - 1) / 2) * 104; if (y < -500) dot(x, y, 8, 7); for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) ink(O([[x + u * 13, y + v * 13], [x + u * 27, y + v * 32], [x + u * 40, y + v * 38]]), 4) })
    each(9, i => ink(L([[-216 + i * 54, -190], [-216 + i * 54, -112]]), 4))
    ink(O('-196,-306 0,-298 196,-306'), 4)
    dozer(6, -340, 1.2, 'O', 'S')
  })
  // the table with the lamp
  at('table', 1272, 1390, 1, 0, () => {
    bold(() => { const leg = B('10,-190! 54,-174 84,-126 100,-76 134,-52 138,-30! 100,-26 74,-56 56,-98 10,-120!'); r('B', F(leg, 0)); r('B', leg); r('B', B('-26,-430! 26,-430! 20,-330 38,-260 22,-200 18,-130! -18,-130! -22,-200 -38,-260 -20,-330')); r('O', E(0, -440, 184, 44)); r('B', B('-184,-440! -120,-399 0,-394 120,-399 184,-440! 180,-412 110,-374 0,-366 -110,-374 -180,-412')); r('B', B('0,-196 24,-176 23,-120 15,-56 23,-8 31,13! -31,13! -23,-8 -15,-56 -23,-120 -24,-176')) }, 4)
    at('foot', 14, 0, 1, 0, () => r('R', B('14,-466! 20,-500 -14,-560 0,-620 22,-640! 58,-640! 80,-620 94,-560 60,-500 66,-466! 40,-460'))); ink(O('16,-590 54,-576 92,-590'), 4)
    at('shade', 14, 0, 1, 0, () => { r('Y', B('-22,-850! 102,-850! 122,-740 176,-640! 40,-616 -96,-640! -42,-740')); each(4, i => ink(O([[-2 + i * 28, -838], [-14 + i * 36, -740], [-54 + i * 62, -650 + (i % 3 ? 14 : 8)]]), 4)) })
    mug(-116, -428, .82, 'G', 'B')
  })
  // the books in front
  at('stack', 236, 1428, 1, -2, () => { bold(() => { r('O', B('-150,0! -150,-56! 150,-56! 150,0!')); r('S', B('-116,-146! 112,-146! 102,-117 112,-88! -116,-88! -128,-117')); r('L', B('132,-176! 132,-143! -98,-143! -116,-117 -98,-91! 132,-91! 132,-58! -128,-58! -160,-117 -128,-176!')) }, 4); ink(L('-112,-44 -112,-12'), 4); ink(L('112,-44 112,-12'), 4); ink(L('-84,-125 84,-125'), 3); ink(L('-88,-109 78,-109'), 3) })
}),
scene('sundaykitchen', 'Sunday Kitchen', () => {
  cam(750, 440, 1500); const z = 1000, fl = 1500, ct = 900
  bg('S', 5)
  pen(4, () => {
    face('S', [-250, -200, z], [1750, -200, z], [1750, fl, z], [-250, fl, z]); face('Y', [-250, -200, -400], [1750, -200, -400], [1750, -200, z], [-250, -200, z])
    face('M', [-250, -200, z], [-250, -200, -400], [-250, fl, -400], [-250, fl, z]); face('M', [1750, -200, z], [1750, -200, -400], [1750, fl, -400], [1750, fl, z])
    face('S', [-250, fl, z], [1750, fl, z], [1750, fl, -400], [-250, fl, -400])
    each(3, j => each(6, i => { const a = 100 + i * 216.7, b = a + 216.7, q = 440 - j * 250; face((i + j) % 2 ? 'S' : 'M', [a, fl, q], [b, fl, q], [b, fl, q - 250], [a, fl, q - 250]) }))
    // tiles behind the counter
    face('S', [100, 560, z], [1400, 560, z], [1400, ct, z], [100, ct, z]); each(2, j => each(12, i => { const a = 100 + i * 108.4, u = 560 + j * 150; face((i + j) % 2 ? 'K' : 'S', [a, u, z], [a + 108.4, u, z], [a + 108.4, u + 150, z], [a, u + 150, z]) }))
    at('splash', 0, 0, 1, 0, () => face('M', [858.8, 560, z], [1292.4, 560, z], [1292.4, ct, z], [858.8, ct, z]))
  })
  // window above the sink
  pen(5, () => { const [a, b] = V(270, -120, z), [c, e] = V(800, 520, z), w = c - a, h = e - b
    within(Q(a, b, w, h), () => { r('K', Q(a, b, w, h)); r('Y', E(a + w * .74, b + h * .34, 30)); r('G', B(`${a - 10},${b + h * .8}! ${a + w * .3},${b + h * .56} ${a + w * .62},${b + h * .74} ${c + 10},${b + h * .58}! ${c + 10},${e + 9}! ${a - 10},${e + 9}!`)); r('M', LOBES(`${a + 30},${e + 20} ${a + 24},${e - 60} ${a + 66},${e - 96} ${a + 108},${e - 60} ${a + 104},${e + 20}`, .5)) })
    r('B', plus(Q(a - 34, b - 30, w + 68, h + 64), hole(Q(a, b, w / 2 - 6, h), a + w / 4 - 3), hole(Q(a + w / 2 + 6, b, w / 2 - 6, h), a + w * .75 + 3)))
     r('R', B([`${a - 40},${b - 36}!`, `${c + 40},${b - 36}!`, `${c + 34},${b + 60}!`, ...[5, 4, 3, 2, 1, 0].flatMap(i => [`${a - 34 + (i + .5) * (w + 68) / 6},${b + 84}`, `${a - 34 + i * (w + 68) / 6},${b + 60}!`])].join(' '))); each(5, i => ink(L([[a - 34 + (i + 1) * (w + 68) / 6, b - 20], [a - 34 + (i + 1) * (w + 68) / 6, b + 44]]), 4)) })
  // hood, range, sink cupboard
  pen(5, () => {
    { const p = (x, y, q) => V(x, y, q); r('E', P([p(960, -200, 960), p(1120, -200, 960), p(1120, 160, 960), p(1250, 400, 860), p(830, 400, 860), p(960, 160, 960)])); r('Y', P([p(830, 400, 860), p(1250, 400, 860), p(1250, 470, 860), p(830, 470, 860)])) }
    const base = box(465, fl, 850, 730, 560, 300, ['K', 'K', 0]); each(3, i => { r('K', W(base.front, Q(28 + i * 234, 84, 206, 440)), 5); const p = base.front([58, 292, 672][i], 200); dot(p[0], p[1], 7) })
    const right = box(1330, fl, 850, 140, 560, 300, ['K', 'K', 0]); r('K', W(right.front, Q(24, 84, 92, 440)), 5)

    const st = box(1040, fl, 780, 430, 600, 440, ['G', 'G', 'E']); r('E', W(st.front, RR(44, 190, 332, 230, 26)), 5); r('Y', W(st.front, RR(84, 230, 252, 140, 18)), 5); ink(W(st.front, L('60,160 360,160')), 8); each(4, i => { const p = st.front(72 + i * 92, 70); bit('Y', E(p[0], p[1], 17), 5) }); r('G', W(st.front, Q(44, 456, 332, 100)), 5)
    box(462, ct + 62, 850, 746, 62, 320, ['B', 'B', 'O'])
    // the right piece of the worktop ends behind the stove
    { const [x] = V(1255, ct, z); within(P([[x, 0], V(1255, ct, z), V(1255, ct, 560), V(1255, fl, 560), [1500, 1500], [1500, 0]]), () => box(1328, ct + 62, 850, 146, 62, 320, ['B', 'B', 'O'])) }
    r('E', P([V(300, ct, 960), V(640, ct, 960), V(640, ct, 600), V(640, ct + 118, 600), V(622, ct + 142, 600), V(318, ct + 142, 600), V(300, ct + 118, 600), V(300, ct, 600)]), 6)
    ink(L([V(300, ct, 600), V(640, ct, 600)]), 5)
    at('basin', 0, 0, 1, 0, () => r('K', P([V(326, ct, 880), V(614, ct, 880), V(618, ct, 638), V(322, ct, 638)]), 5))
    { const q = V(470, ct, 940), x = q[0] - 8, y = q[1]; bit('E', T([[x, y], [x, y - 64], [x + 18, y - 104], [x + 56, y - 104], [x + 74, y - 66]], [15, 15, 15, 15, 16], 0, 1, false), 5); ink(L([[x - 32, y], [x + 32, y]]), 9) }
  })
  // kettle and pot on the range
  for (const x of [945, 1145]) { const [p, q] = V(x, ct, 830); ink(L([[p - 58, q], [p + 58, q]]), 8); for (const u of [-44, 0, 44]) ink(L([[p + u, q], [p + u, q + 11]]), 8) }
  at('kettle', ...V(945, ct - 8, 830), [-.74, .74], 0, () => { bold(() => { at('grip', 0, 0, 1, 0, () => { r('B', B('-88,-70! -104,-190 -60,-252 0,-262 60,-252 104,-190 88,-70! 48,-90! 64,-180 42,-214 0,-221 -42,-214 -64,-180 -48,-90!')) }); r('Y', B('66,-96! 104,-98 124,-124 130,-164! 176,-154! 170,-104 146,-46 84,-12!')); r('Y', B('-84,0! -100,-60 -66,-116 0,-132 66,-116 100,-60 84,0!')); at('knob', 0, 0, 1, 0, () => r('B', E(0, -146, 25, 22))) }, 2); ink(O('-60,-84 0,-70 60,-84'), 4) })
  at('stew', ...V(1145, ct - 8, 830), .69, 0, () => { bold(() => { at('lugs', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('B', RR(s * 106 - 36, -96, 72, 50, 14)) }); r('R', VES('92,-108! 92,-50 84,0!', .12)); r('R', B('-100,-108! -90,-132 -40,-152 40,-152 90,-132 100,-108! 0,-98')); at('knob', 0, 0, 1, 0, () => r('B', E(0, -166, 27, 23))) }, 2); ink(O('-46,-196 -56,-216 -40,-236 -52,-262'), 6); ink(O('50,-196 40,-216 56,-236 44,-262'), 6) })
  // counters and cupboards along both sides
  for (const s of [-1, 1]) {
    const X = q => 750 + s * q, X0 = X(1000), X1 = X(650), n = s < 0 ? 'left' : 'right'
    face('K', [X1, fl, 690], [X1, ct + 40, 690], [X1, ct + 40, -300], [X1, fl, -300]); each(4, i => { const a = 670 - i * 200, b = a - 170; face('S', [X1, ct + 80, a], [X1, ct + 80, b], [X1, fl - 40, b], [X1, fl - 40, a]); const p = V(X1, ct + 150, i % 2 ? a - 26 : b + 26); dot(p[0], p[1], 7, 9) })
    face('B', [X1 - s * 14, ct, 690], [X1 - s * 14, ct + 40, 690], [X1 - s * 14, ct + 40, -300], [X1 - s * 14, ct, -300]); face('O', [X0, ct, z], [X1 - s * 14, ct, 690], [X1 - s * 14, ct, -300], [X0, ct, -300])
  }
  // left: a wall cupboard; right: two open shelves
  face('K', [40, -90, z], [40, -90, -300], [40, 420, -300], [40, 420, z]); face('B', [-250, 420, z], [40, 420, z], [40, 420, -300], [-250, 420, -300]); each(4, i => { const a = 960 - i * 270, b = a - 230; face('S', [40, -50, a], [40, -50, b], [40, 380, b], [40, 380, a]); const [x, y] = V(40, 300, i % 2 ? a - 34 : b + 34); dot(x, y, 7, 9) })
  // open shelves on the back wall, a picture on the right one
  for (const y of [212, 416]) { r('B', Q(1094, y, 244, 36), 5); for (const x of [1126, 1306]) bit('B', B(`${x - 20},${y + 36}! ${x + 20},${y + 36}! ${x + 18},${y + 60} ${x},${y + 80}! ${x - 18},${y + 60}`), 5) }
  at('jug', 1158, 212, .74, 0, () => { bold(() => { r('G', B('38,-140! 92,-150 104,-84 78,-48 56,-40! 60,-66! 76,-82 78,-116 44,-114!')); r('G', VES('38,-160! 32,-124 64,-66 44,0!', .18)) }, 1); ink(O('-46,-74 0,-62 46,-74'), 4) })
  at('bowls', 1272, 212, .72, 0, () => { bold(() => { r('R', VES('74,-64! 64,-22 34,0!', .14)); r('Y', VES('68,-116! 56,-74 32,-56!', .14)) }, 1) })
  at('jar', 1196, 416, .69, 0, () => { bold(() => { r('O', RR(-52, -134, 104, 134, 22)); r('R', RR(-48, -176, 96, 46, 10)) }, 1); at('label', 0, 0, 1, 0, () => { r('Y', RR(-52, -72, 104, 72, 22), 5) }) }); at('jar', 1286, 416, .74, 0, () => { bold(() => { r('M', RR(-48, -92, 96, 92, 20)); r('B', RR(-46, -132, 92, 46, 10)) }, 1); for (const [x, y] of [[-20, -56], [12, -62], [-4, -30], [24, -32]]) dot(x, y, 6) })

  face('S', [-215, ct - 12, 690], [55, ct - 12, 690], [55, ct - 12, 330], [-215, ct - 12, 330]); face('B', [55, ct - 12, 690], [55, ct - 12, 330], [55, ct, 330], [55, ct, 690])
  at('bread', ...V(-84, ct - 12, 470), .78, 0, () => { r('O', B('-120,0! -132,-70 -84,-116 60,-116 116,-70 108,0! 0,10')); for (const x of [-60, -10, 40]) ink(O([[x - 12, -96], [x + 8, -72], [x + 6, -48]]), 5) })

  at('crock', ...V(1508, ct, 300), .95, 0, () => { // a wooden spoon, a whisk and a spatula
    const tool = (a, stick, head) => at('stick', 0, -20, 1, a, () => { r(...stick); return head }), up = (sh, a) => sh.map(([o, ...v]) => { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180), q = [o]; for (let i = 0; i < v.length; i += 2) q.push(v[i] * c - v[i + 1] * n, -20 + v[i] * n + v[i + 1] * c); return q })
    tool(-25, ['B', B('-9,-60! 9,-60! 11,-140 25,-172 31,-208 20,-242 0,-252 -20,-242 -31,-208 -25,-172 -11,-140')]); r('B', Q(-3000, 0, 9, 9)); ink(up(O('-10,-226 -15,-206 -10,-186'), -25), 4) // (out of sight; it keeps the count)
    tool(-4, ['O', P('-18,-60 18,-60 16,-172 -16,-172')]); r('E', up(B('-16,-172! -36,-222 -38,-262 0,-300 38,-262 36,-222 16,-172!'), -4)); for (const t of ['-4,-188 -14,-230 -4,-282', '6,-188 16,-230 6,-282']) ink(up(O(t), -4), 4)
    tool(15, ['B', B('-9,-60! 9,-60! 11,-150! 30,-164 34,-250! -30,-244! -28,-164 -11,-150!')]); r('B', Q(-3000, 0, 9, 9)); for (const t of ['-9,-180 -10,-226', '12,-180 13,-228']) ink(up(L(t), 15), 5)
    r('S', VES('52,-104! 60,-50 48,0!', .2)) })
  // the breakfast table
  bold(() => {
    const T0 = 1130, a = 420, b = 1080, f = (u, v) => V(a + u, T0, 260 - v)
    for (const x of [484, 1016]) face('B', [x - 30, T0, -190], [x + 30, T0, -190], [x + 26, 1700, -190], [x - 26, 1700, -190])
    r('S', W(f, Q(0, 0, 660, 500))); const n = 8, m = 5; const rows = [0, 100, 200, 300, 402, 500]
    pen(4, () => each(m, j => each(n, i => { const q = W(f, Q(i * 660 / n, rows[j], 660 / n, rows[j + 1] - rows[j])); if ((i + j) % 2) r('R', q); else at('check', 0, 0, 1, 0, () => r('S', q)) })))
    // the cloth covers the front of the table; at the back the bare wood shows (the first three rows of checks lie out of sight under it)
    at('tabletop', 0, 0, 1, 0, () => r('B', W(f, Q(0, 0, 660, rows[3]))))
    r('Y', B([...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const [x, y] = f(i * 660 / 8, 500); return `${x},${y}!` }), (p => `${p[0]},${p[1]}!`)(f(660, 500)), ...[7, 6, 5, 4, 3, 2, 1, 0].flatMap(i => { const u = f((i + 1) * 82.5, 500), v = f(i * 82.5, 500), q = `${(u[0] + v[0]) / 2},${u[1] + 138}`; return [`${u[0]},${u[1] + 72}!`, q] }), (p => `${p[0]},${p[1] + 72}!`)(f(0, 500))].join(' ')))
    each(8, i => { const [x, y] = f((i + .5) * 82.5, 500); dot(x, y + 56, 8) })
  }, 5)
  at('cakes', ...V(758, 1130, 10), .98, 0, () => { bold(() => { r('K', E(0, -4, 168, 46)); each(4, i => r('O', B(`${-108 + i * 3},${-34 - i * 30} ${-90 + i * 3},${-8 - i * 30} 0,${4 - i * 30} ${90 - i * 3},${-8 - i * 30} ${108 - i * 3},${-34 - i * 30} 0,${-60 - i * 30}`))) }, 3); r('B', B('-98,-130 -60,-154 0,-160 60,-154 98,-130 88,-112 74,-104 70,-66 54,-62 48,-96 0,-92 -20,-90 -26,-48 -44,-46 -50,-94 -86,-112')); r('Y', P('-26,-142 10,-154 40,-136 4,-122')) })
  // three tulips on stems of their own, broad leaves behind them
  at('bouquet', ...V(533, 1130, 88), .84, 0, () => {
    const cup = (x, y, k, a, c) => at('cup', x, y, k, a, () => { r(c, B('-14,0! -52,-18 -62,-66 -50,-122! -26,-104 -10,-84! 0,-40')); r(c, B('14,0! 52,-18 62,-66 50,-122! 26,-104 10,-84! 0,-40')); r(c, B('0,4! -30,-16 -36,-66 0,-128! 36,-66 30,-16')) })
    bold(() => { for (const a of [-172, -8]) leaf(0, -100, a, 154, 84, 'M', true); r('M', PET(-6, -96, -114, 0, 178, 92, .6)); at('blade', 0, 0, 1, 0, () => r('M', PET(6, -96, -66, 0, 178, 92, .6)))
      r('G', T('0,-90 0,-150 0,-230', [20, 20, 20])); r('G', T('-18,-90 -44,-140 -104,-180', [18, 18, 18])); r('G', T('18,-90 44,-140 104,-180', [18, 18, 18]))
      cup(-104, -168, 1.16, -34, 'R'); cup(104, -168, 1.16, 34, 'R'); cup(0, -206, 1.24, 0, 'O') }, 1)
    bold(() => r('Y', VES('46,-128! 38,-100 66,-54 44,0!', .2)), 3); ink(O('-38,-60 0,-50 38,-60'), 4) })
  at('fruit', ...V(956, 1130, -34), .94, 0, () => { bold(() => { r('R', APPLE(-56, -98, 40)); r('R', APPLE(58, -98, 40)); r('G', APPLE(2, -112, 43)); r('M', VES('112,-84! 96,-24 46,0!', .16)) }, 3); for (const [x, y] of [[-56, -130], [58, -130], [2, -146]]) ink(O([[x, y], [x + 1, y - 10], [x + 8, y - 20]]), 6); ink(O('-80,-46 0,-30 80,-46'), 4) })
  at('napkin', ...V(572, 1130, -96), .92, 0, () => { r('M', E(0, 0, 116, 38)); at('well', 0, 0, 1, 0, () => r('S', E(0, -2, 78, 22), 4)) })
}),
scene('atticbedroom', 'Attic Bedroom', () => {
  // looking at the gable wall, z = 1000; the roof slopes down on both sides
  cam(750, 250, 1100); const z = 1000, top = -140, eave = 760
  bg('S', 4)
  pen(5, () => {
    face('O', [-260, 1500, z], [1760, 1500, z], [1760, 1500, -500], [-260, 1500, -500]); each(9, i => seg(4, [-90 + i * 210, 1500, z], [-90 + i * 210, 1500, -500]))
    face('S', [-260, eave, z], [750, top, z], [1760, eave, z], [1760, 1500, z], [-260, 1500, z])
    face('M', [-260, eave, z], [-260, eave, -700], [-260, 1500, -700], [-260, 1500, z]); face('M', [1760, eave, z], [1760, eave, -700], [1760, 1500, -700], [1760, 1500, z])
    face('L', [-260, eave, z], [750, top, z], [750, top, -900], [-260, eave, -900]); face('L', [1760, eave, z], [750, top, z], [750, top, -900], [1760, eave, -900])
    for (const s of [-1, 1]) for (const u of [.34, .67]) seg(4, [750 + s * 1010 * u, top + (eave - top) * u, z], [750 + s * 1010 * u, top + (eave - top) * u, -700])
    for (const s of [-1, 1]) for (const q of [860, 330]) face('B', [750, top, q], [750, top, q - 190], [750 + s * 1010, eave, q - 190], [750 + s * 1010, eave, q])
  })
  pen(5, () => { const y = 292; r('B', E(750, y, 156)); within(E(750, y, 124), () => { r('U', E(750, y, 124)); r('Y', plus(ARC(716, 275, 66, 300, 60), ARC(771, 275, 61.1, 111.1, 248.9).slice(1), [['Z']])); r('Y', STAR(814, 240, 34)); r('Y', STAR(816, 330, 32)); r('G', B('610,390! 670,374 730,384 800,368 890,384! 880,440! 620,440!')) }); ink(E(750, y, 124), 5) })
  // night table with lamp, chest of drawers with flowers
  { const t = box(110, 1500, 800, 360, 400, 300, ['B', 'O', 'Y'], 0, 5); each(2, j => { r('S', W(t.front, Q(50, 54 + j * 174, 260, 124)), 4); const p = t.front(180, 116 + j * 174); ink(E(p[0], p[1], 8), 5) }); at('lamp', ...t.top(180, 160), .86, 0, () => { r('M', VES('30,-120! 66,-78 66,-34 36,0!', .2)); r('Y', VES('62,-304! 134,-122!', .2)); each(3, i => ink(L([[-30 + i * 30, -290], [-62 + i * 62, -112 + (i === 1 ? 14 : 6)]]), 4)) }) }
  { const t = box(1420, 1500, 800, 420, 560, 300, ['G', 'M', 'Y'], 0, 5); each(3, j => { r('S', W(t.front, Q(50, 48 + j * 170, 320, 124)), 4); for (const u of [120, 300]) { const p = t.front(u, 110 + j * 170); ink(E(p[0], p[1], 7), 5) } })
    at('vase', ...t.top(176, 150), 1, 0, () => { for (const [a, b] of [[-50, -136], [44, -140], [4, -166]]) ink(O([[0, -80], [a * .4, b * .72], [a, b]]), 5); leaf(-14, -94, 168, 84, 42, 'G'); leaf(14, -94, 12, 84, 42, 'G')
      r('L', ROUND(-58, -156, 34, 6), 5); at('eye', 0, 0, 1, 0, () => r('Y', E(-58, -156, 16), 5)); bit('Y', B('44,-138! 22,-160 26,-190! 40,-178 48,-194! 58,-178 72,-188! 74,-158 58,-140'), 5); bit('R', B('4,-162! -20,-186 4,-230! 28,-186'), 5); r('U', VES('26,-98! 46,-56 28,0!', .2)) }) }
  // the bed: its foot towards us
  const x0 = 360, x1 = 1140, bz = 990, fz = 260, H = 1180
  bold(() => {
    r('B', W((u, v) => V(u, v, bz), B('330,1500! 330,860 354,800! 332,770 354,736 390,746 406,794! 530,784 630,716 750,692 870,716 970,784 1094,794! 1110,746 1146,736 1168,770 1146,800! 1170,860 1170,1500!')))
    each(6, i => ink(W((u, v) => V(u, v, bz), L([[470 + i * 112, [850, 816, 774, 774, 816, 850][i]], [470 + i * 112, 1100]])), 4))
    for (const s of [-1, 1]) at('pillow', ...V(750 + s * 192, H - 66, 850), 1, s * 3, () => { r('M', B('-112,-64! -40,-80 40,-80 112,-64! 124,-20 116,42! 40,54 -40,54 -116,42! -124,-20')); ink(O('-104,-56 -88,-42 -84,-26'), 4); ink(O('104,-56 88,-42 84,-26'), 4); ink(O('-34,6 0,18 38,4'), 4) })
    r('R', W((u, v) => V(u, v, fz), B([`${x0 - 20},${H}!`, `${x1 + 20},${H}!`, `${x1 + 34},1330`, `${x1 + 36},1430!`, '960,1420', '850,1436', '740,1420', '620,1436', '500,1420', `${x0 - 36},1430!`, `${x0 - 34},1330`].join(' '))))
    face('S', [x0 - 20, H, 820], [x1 + 20, H, 820], [x1 + 20, H, 690], [x0 - 20, H, 690])
  }, 5)
  const n = 5, m = 3, dx = (x1 - x0 + 40) / n, zs = [690, 500, 370, fz], cs = 'YLUMO'
  each(m, j => each(n, i => { const a = x0 - 20 + i * dx, q = zs[j], dz = q - zs[j + 1], f = (u, v) => V(a + u, H, q - v), k = (i + j * 2) % 5, [cx, cy] = f(dx / 2, dz / 2); r(cs[k], W(f, Q(0, 0, dx, dz)), 5)
    if (k === 0) { at('gem', 0, 0, 1, 0, () => r('R', W(f, P([[dx / 2, dz * .14], [dx - 32, dz / 2], [dx / 2, dz * .86], [32, dz / 2]])), 4)) } if (k === 1) { ink(E(cx, cy, 10, 7), 5); for (const s of [-1, 1]) dot(cx + s * 34, cy, 5, 4) }
    if (k === 2) spark(cx, cy, 1.3, 4); if (k === 3) for (const [u, v] of [[.22, .26], [.78, .26], [.5, .5], [.22, .74], [.78, .74]]) dot(...f(dx * u, dz * v), 6, 5); if (k === 4) sprout(cx, cy, j ? .7 : 1, 4) }))
  // the quilt goes on over the foot of the bed: one more row of patches, then the hem in folds
  each(n, i => { const a = x0 - 20 + i * dx, k = (i + 1) % 5, f = (u, v) => { const x = a + u; return V(x + (x - 750) * .036 * v / 130, H + v, fz) }, q = W(f, B([`0,0!`, `${dx},0!`, `${dx},132!`, `${dx / 2},140`, '0,132!'].join(' ')))
    at('drop', 0, 0, 1, 0, () => { r(cs[k], q, 5); if (k === 0) r('R', W(f, P([[dx / 2, 18], [dx - 34, 70], [dx / 2, 120], [34, 70]])), 4) }); const [cx, cy] = f(dx / 2, 70)
    if (k === 1) { ink(E(cx, cy, 11, 9), 5); for (const s of [-1, 1]) dot(cx + s * 36, cy, 5, 5) } if (k === 2) spark(cx, cy, 1.6, 4); if (k === 3) for (const [u, v] of [[.22, .24], [.78, .24], [.5, .52], [.22, .8], [.78, .8]]) dot(...f(dx * u, 132 * v), 6, 6); if (k === 4) sprout(cx, cy, 1.1, 4) })
  for (const x of [452, 566, 690, 806, 934, 1054]) ink(W((u, v) => V(u, v, fz), O([[x, 1346], [x + (x - 750) * .01 - 3, 1376], [x + (x - 750) * .02, 1402]])), 4)
  // a rug with a pair of slippers before the bed
  at('rug', 960, 1372, 1, 0, () => { r('G', E(0, 0, 330, 84), 6); r('Y', E(0, -3, 268, 62), 5); r('L', E(0, -5, 206, 41), 5)
    for (const s of [-1, 1]) at('slipper', s * 62 + 10, -6, 1, s * 7, () => { bold(() => { r('S', B('-34,-66 -40,-20 -42,30 -26,58 0,64 26,58 42,30 40,-20 34,-66 0,-80')); r('R', B('-41,-8! -46,26 -30,60 0,68 30,60 46,26 41,-8! 0,-22')) }, 3); ink(O('-26,14 0,4 26,14'), 4) }) })
  // the trunk at the foot, a folded blanket and books on it
  const TW = 420
  at('trunk', 0, 0, 1, 0, () => bold(() => { const t = box(220, 1490, 140, TW, 150, 190, ['Y', 'B', 'U']); at('lid', 0, 0, 1, 0, () => { const [p, q] = t.top(0, 0), [u] = t.top(TW, 0), f = [[p, q], [p - 12, q - 106], [u + 12, q - 106], [u, q]]; r('B', P(f)); r('O', P([[p + 34, q - 36], [p + 28, q - 86], [u - 28, q - 86], [u - 34, q - 36]]), 5) })
    // inside: the far wall goes down behind the things
    { const [a, b] = t.top(0, 0), [c] = t.top(TW, 0); at('farwall', 0, 0, 1, 0, () => r('S', P([[a, b], [c, b], [c - 24, b + 62], [a + 24, b + 62]]), 5)); ink(P([t.top(0, 0), t.top(TW, 0), t.top(TW, 190), t.top(0, 190)]), 11) }
    for (const u of [14, TW - 84]) bit('B', W(t.front, B(`${u},150! ${u + 70},150! ${u + 60},194! ${u + 10},194!`)), 7); for (const u of [40, TW - 94]) r('B', W(t.front, Q(u, 0, 54, 150)), 4); r('R', W(t.front, RR(TW / 2 - 36, -12, 72, 74, 10)), 4); dot(...t.front(TW / 2, 30), 7, 10)
    const [, rim] = t.top(0, 190); within(Q(0, 0, 1500, rim), () => {
    // a folded blanket, three books that stand, a bear
    at('wool', t.top(0, 190)[0] + 104, rim + 14, 1, 0, () => { each(2, i => { const y = -i * 54; r('ML'[i], B(`66,${y}! -54,${y}! -78,${y - 7} -86,${y - 27} -78,${y - 47} -54,${y - 54}! 66,${y - 54}! 74,${y - 41} 67,${y - 27}! 74,${y - 13}`)); ink(O([[66, y - 27], [20, y - 26], [-50, y - 27]]), 4) }) })
    at('read', t.top(TW, 190)[0] - 78, rim + 10, 1, 0, () => { r('R', P('-40,0 -40,-112 2,-112 2,0')); r('Y', P('2,0 2,-90 48,-90 48,0')); for (const [a, b, y] of [[-32, -6, -92], [-32, -6, -80], [10, 40, -70], [10, 40, -58]]) ink(L([[a, y], [b, y]]), 4) })
    at('bear', t.top(TW / 2, 190)[0] + 12, rim + 4, 1, 0, () => { for (const s of [-1, 1]) r('O', E(s * 52, -140, 33)); r('O', B('-44,10! -50,-30 -30,-56 0,-62 30,-56 50,-30 44,10!')); r('O', B('0,-142 -46,-134 -62,-96 -46,-58 0,-46 46,-58 62,-96 46,-134')); r('Y', E(0, -74, 36, 28), 5); dot(-29, -108, 6, 7); dot(29, -108, 6, 7); ink(B('-10,-90! 10,-90! 0,-79'), 3, true); ink(O('-10,-68 0,-64 10,-68'), 4) })
    }); ink(L([t.top(0, 190), t.top(TW, 190)]), 11) }, 5))
}),
scene('clawfoottub', 'Clawfoot Tub', () => {
  cam(750, 460, 1700); bg('M', 5)
  // window, wall tiles, floor
  pen(4, () => { r('K', Q(-10, 720, 1520, 390)); each(3, j => ink(L([[-10, 720 + j * 130], [1510, 720 + j * 130]]), 4)); each(3, j => each(8, i => ink(L([[(i + (j % 2) * .5) * 200 - 20, 720 + j * 130], [(i + (j % 2) * .5) * 200 - 20, 850 + j * 130]]), 4))); r('B', Q(-10, 684, 1520, 40)); paper(70, 60, 1480, 660, 150, 104, off([[430, 20, 1070, 660], [1060, 370, 1450, 660], [340, 440, 450, 510], [250, 540, 420, 620]], (x, y) => trio(x, y, 1.05))) })
  pen(5, () => { within(ARCH(490, 80, 520, 530), () => { r('K', Q(480, 60, 540, 560)); r('G', B('480,470! 600,390 720,440 860,370 1020,450! 1020,620! 480,620!')); r('M', B('480,560! 640,500 800,530 1020,490! 1020,620! 480,620!')) }); r('Y', E(876, 250, 58)); r('B', plus(ARCH(470, 60, 560, 550), hole(ARCH(506, 98, 488, 494), 750))); r('B', Q(738, 88, 24, 506)); r('B', Q(506, 316, 232, 22)); r('B', Q(762, 316, 232, 22)); r('B', RR(436, 592, 628, 44, 10)) })
  r('O', Q(-10, 1100, 1520, 410), 5); each(5, i => seg(4, [-240 + i * 495, 1470, -300], [-240 + i * 495, 1470, 985]))
  // the tub
  at('tub', 790, 1290, 1.1, 0, () => {
    bold(() => {
      for (const s of [-1, 1]) r('Y', B([[s * 226, -150], [s * 330, -170], [s * 352, -100], [s * 318, -48], [s * 352, -10], [s * 366, 14], [s * 330, 30], [s * 290, 26], [s * 256, 30], [s * 252, 6], [s * 274, -30], [s * 262, -86]].map((p, i) => p + ([0, 1, 6, 10].includes(i) ? '!' : '')).join(' ')))
      r('R', B('-494,-446! -474,-310 -422,-200 -330,-124 -200,-92 0,-84 200,-92 330,-124 422,-200 474,-310 494,-446! 0,-440'))
      // the rolled rim: one end higher
      r('S', B('-552,-464 -512,-506 -380,-534 0,-548 380,-534 512,-506 552,-464 496,-426 300,-396 0,-384 -300,-396 -496,-426'))
    }, 6)
    r('K', B('-496,-464 -380,-502 0,-518 380,-502 496,-464 300,-424 0,-412 -300,-424'))
    for (const s of [-1, 1]) { ink(O([[s * 288, 24], [s * 284, 4], [s * 296, -8]]), 4); ink(O([[s * 322, 26], [s * 318, 6], [s * 326, -6]]), 4); }
    ink(O('-456,-388 -300,-358 0,-344 300,-358 456,-388'), 5); ink(O('-300,-134 -200,-112 0,-104 200,-112 300,-134'), 5)
    r('S', E(0, -228, 94, 106), 5); at('cameo', 0, 0, 1, 0, () => r('K', E(0, -228, 62, 74), 5)); r('P', ROUND(0, -228, 38, 6), 5); at('eye', 0, 0, 1, 0, () => r('Y', E(0, -228, 15), 5))
    for (const s of [-1, 1]) { ink(O([[s * 78, -222], [s * 150, -184], [s * 232, -198], [s * 300, -262]]), 5); for (const [x, y, a, l] of [[112, -200, -44, 62], [130, -188, 52, 50], [186, -186, -58, 66], [200, -186, 40, 50], [246, -210, -96, 58], [262, -220, 26, 54]]) r('Y', PET(s * x, y, s > 0 ? a : 180 - a, 3, l, 32, .5), 4); bit('P', ROUND(s * 326, -284, 37, 6), 5); at('eye', 0, 0, 1, 0, () => r('Y', E(s * 326, -284, 15), 5)) }
  })
  // foam
  pen(5, () => { r('P', LOBES('296,738 268,690 312,636 380,598 460,586 536,604 610,618 690,640 744,690 752,752 660,774 560,776 460,770 370,756', .5)); r('P', LOBES('838,752 822,700 868,648 936,602 1010,584 1070,606 1118,642 1150,688 1166,738 1120,762 1050,774 970,776', .5)) })
  for (const [x, y, q, a] of [[356, 700, 36, 150], [462, 664, 40, 170], [442, 754, 32, 190], [552, 716, 36, 160], [640, 690, 30, 180], [640, 754, 24, 170], [946, 684, 36, 160], [1044, 660, 38, 170], [1030, 746, 30, 180], [1108, 712, 32, 160], [946, 754, 24, 170]]) ink(ARC(x, y, q, a, a + 200), 4)
  each(4, i => r('K', E([560, 1100, 1084, 420][i], [520, 420, 536, 480][i], [30, 36, 24, 22][i]), 4)); each(4, i => ink(O([[[548, 1086, 1075, 412][i], [508, 404, 526, 472][i]], [[554, 1094, 1080, 416][i], [501, 396, 521, 467][i]]]), 3))
  // the duck between the hills of foam
  at('duck', 800, 780, 1.05, 0, () => { bold(() => { r('Y', B('-92,-20 -84,-50 -60,-62! -66,-128 -16,-150 22,-120 18,-76! 50,-62 92,-92! 100,-40 70,0 -10,12 -70,6')); r('O', B('-62,-112! -104,-104 -110,-88 -92,-80 -58,-86!')) }, 3); ink(O('0,-52 40,-56 60,-30 20,-16 -6,-30'), 4); dot(-26, -116, 7, 9) })
  // the tap stands on the rim
  at('tap', 1326, 730, 1, 0, () => { bold(() => { r('Y', B('-16,-10! -16,-200 -22,-262 -60,-286 -104,-272 -116,-232 -116,-206! -152,-206! -152,-240 -132,-300 -70,-326 -8,-308 20,-262 20,-200 20,-10!')); r('Y', B('-160,-208! -108,-208! -102,-174! -166,-174!')); r('Y', B('-44,2! -34,-22 -20,-30! 24,-30! 38,-22 48,2! 0,14')); r('Y', RR(-74, -104, 152, 34, 14)); for (const s of [-1, 1]) bit('R', RR(s * 94 + 2 - 20, -126, 40, 78, 17), 6) }, 3) })
  // the stool with towels, the plant, the mat
  at('stool', 172, 1450, .8, 0, () => { bold(() => { at('farlegs', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('B', P([[s * 42, -320], [s * 80, -320], [s * 88, -58], [s * 50, -58]])) }); r('B', P('-150,-300 -112,-300 -126,0 -166,0')); r('B', P('150,-300 112,-300 126,0 166,0')); r('B', Q(-136, -140, 272, 40)); r('S', [['M', -194, -326], ['L', -194, -288], ['C', -194, -258, -104, -240, 0, -240], ['C', 104, -240, 194, -258, 194, -288], ['L', 194, -326], ['Z']]); at('seat', 0, 0, 1, 0, () => r('G', E(0, -326, 194, 50))); each(3, i => r('RYP'[i], B(`${-140 + i * 8},${-334 - i * 58}! ${140 - i * 8},${-334 - i * 58}! ${156 - i * 8},${-363 - i * 58} ${140 - i * 8},${-392 - i * 58}! ${-140 + i * 8},${-392 - i * 58}! ${-150 + i * 8},${-363 - i * 58}`))) }, 5); each(3, i => ink(O([[136 - i * 8, -363 - i * 58], [0, -360 - i * 58], [-110 + i * 8, -363 - i * 58]]), 4)); at('soap', 0, -510, 1, 0, () => { r('M', VES('40,-104! 46,-60 44,0!', .2)); bit('R', B('-13,-120! -13,-164! -34,-166 -52,-160 -62,-142! -92,-152! -82,-184 -56,-204 -24,-208! 14,-210 36,-202 38,-178 28,-164! 13,-164! 13,-120!'), 5); at('collar', 0, 0, 1, 0, () => r('S', RR(-36, -136, 72, 38, 12), 5)) }) })
  at('mat', 840, 1416, 1, 0, () => { r('G', E(0, 0, 330, 60), 5); r('Y', E(0, -4, 262, 38), 4); each(40, i => { const a = i * 9; ink(L([[330 * Math.cos(a * Math.PI / 180), 60 * Math.sin(a * Math.PI / 180)], [350 * Math.cos(a * Math.PI / 180), 70 * Math.sin(a * Math.PI / 180)]]), 4) }) })
}),
scene('sewingroom', 'The Sewing Room', () => {
  bg('P', 5); striped('S', 62, -10, 1510, 1000, 210, 105)
  // the shelf of thread and cloth
  pen(5, () => {
    r('K', Q(40, -20, 780, 222)); at('board', 0, 0, 1, 0, () => { r('B', Q(34, -20, 36, 222)); r('B', Q(790, -20, 36, 222)) }); for (let x = 98; x < 780; x += 48) for (const y of [16, 58, 100, 142]) if (![[50, 150, 28], [160, 248, 68], [262, 374, 26], [386, 506, 44], [530, 626, 54], [654, 758, 46]].some(([a, b, t]) => x > a - 12 && x < b + 12 && y > t - 14)) dot(x, y, 5)
    const reel = (x, h, q, c, w = 46) => at('reel', x, 202, 1, 0, () => { bit(c, B(`${-q + 6},-32! ${-q},${-h / 2} ${-q + 6},${-h + 32}! ${q - 6},${-h + 32}! ${q},${-h / 2} ${q - 6},-32!`)); bit('S', RR(-w, -h, w * 2, 35, 9)); bit('S', RR(-w, -35, w * 2, 35, 9)); each(h > 140 ? 2 : 1, i => ink(O([[-q + 14, -54 - i * 28], [0, -48 - i * 28], [q - 14, -54 - i * 28]]), 4)) })
    reel(100, 170, 42, 'R'); reel(204, 130, 36, 'Y', 42)
    at('cone', 318, 202, 1, 0, () => { r('P', B('-16,-172! 16,-172! 46,-30! 0,-24 -46,-30!')); bit('S', RR(-50, -35, 100, 35, 9)); each(4, i => ink(O([[-10 - i * 6, -142 + i * 25], [0, -136 + i * 25], [10 + i * 6, -142 + i * 25]]), 4)) })
    at('jar', 446, 202, 1, 0, () => { r('S', RR(-58, -126, 116, 126, 22)); r('R', RR(-52, -156, 104, 34, 8)); for (const [x, y, q, c] of [[-29, -27, 20, 'R'], [16, -26, 20, 'Y'], [-10, -68, 20, 'G'], [33, -68, 18, 'O']]) { at('button', 0, 0, 1, 0, () => r(c, E(x, y, q), 4)) } })
    reel(578, 144, 36, 'G', 44)
    reel(706, 152, 40, 'O')
    r('B', Q(20, 202, 820, 36)); for (const x of [112, 640]) r('B', B(`${x - 20},238! ${x + 20},238! ${x + 18},296 ${x},326! ${x - 18},296`))
  })
  // the table
  r('O', P('-10,980 1510,980 1510,1232 -10,1232'), 6); r('B', Q(-10, 1232, 1520, 40), 6); r('S', Q(-10, 1272, 1520, 240), 5)
  pen(5, () => { r('O', Q(1010, 1272, 430, 240)); each(2, i => { r('S', RR(1040, 1292 + i * 108, 370, 92, 10)); r('Y', B(`${1180},${1326 + i * 108}! ${1270},${1326 + i * 108}! ${1262},${1352 + i * 108} ${1225},${1360 + i * 108} ${1188},${1352 + i * 108}`)) }) })
  // the dress stand, its round foot on the table
  at('stand', 1306, 1040, 1.04, 0, () => {
    at('plinth', 0, 0, 1, 0, () => slab('B', 'B', 0, -8, 116, 25, 16)); r('B', [['M', -28, -240], ['L', 28, -240], ['L', 28, -30], ['C', 28, -18, -28, -18, -28, -30], ['Z']]); at('collar', 0, 0, 1, 0, () => r('Y', VES('42,-52! 48,-14!', .2)))
    bold(() => { r('K', SYM('26,-760! 24,-712 60,-680 122,-650! 128,-596 124,-530 98,-450 86,-400! 104,-340 140,-270 146,-206! 0,-186')); r('B', SYM('0,-806 20,-790 14,-770 28,-758! 0,-752')) }, 5)
    ink(O('-28,-706 -20,-560 -30,-400 -40,-187'), 4); ink(O('28,-706 20,-560 30,-400 40,-187'), 4); ink(O('-86,-400 0,-386 86,-400'), 4)
    // the tape comes from behind the neck, over both shoulders
    r('Y', B('-24,-742! -40,-712 -74,-684 -88,-630 -88,-590 -78,-520 -66,-430 -70,-330! -34,-330! -30,-430 -42,-520 -52,-600 -48,-646 -36,-676 -23,-698!'), 6); r('Y', B('24,-742! 40,-712 76,-684 90,-630 90,-590 84,-540 86,-476! 50,-476! 48,-540 55,-600 50,-646 36,-676 23,-698!'), 6)
    each(8, i => { const y = -634 + i * 38; ink(L([[[-86, -85, -81, -75, -70, -66, -65, -67][i], y], [[-70, -69, -65, -59, -54, -50, -48, -50][i], y - 2]]), 4) })
    each(4, i => { const y = -634 + i * 38; ink(L([[[88, 90, 88, 85][i], y], [[72, 74, 72, 69][i], y - 2]]), 4) })
  })
  // rolls of cloth in their basket
  at('rolls', 792, 1562, 1.16, 0, () => { const l = [[-88, -14, 'R', 170], [2, 0, 'Y', 184], [92, 14, 'G', 196]]; bold(() => { for (const [x, a, c, h] of l) at('roll', x, -30, 1, a, () => { bit(c, B(`-38,0! -38,${-h + 30}! 38,${-h + 30}! 38,0!`), 11); bit('S', E(0, -h + 30, 38, 21)) }) }, 3); bold(() => r('B', B('-164,-122! 164,-122! 134,0! -134,0!')), 4); ink(L('-158,-84 158,-84'), 5); for (const [x, a, c, h] of l) at('eye', x, -30, 1, a, () => dot(0, -h + 30, 7, 4)); for (let i = 0; i < 9; i++) ink(L([[-132 + i * 33, -72], [-118 + i * 29.5, -12]]), 4) })
  // the machine
  at('machine', 552, 1042, 1.12, 0, () => {
    bold(() => {
      r('B', B('-440,0! -440,-62! 450,-62! 450,0!'))
      r('K', B('-392,-420! -370,-446 -300,-456 -120,-444 60,-446 200,-462 300,-470 366,-446 384,-400 386,-300 400,-150 434,-62! 140,-62! 186,-120 200,-210 180,-280 116,-306! -60,-296 -210,-292! -232,-270 -238,-214! -380,-214! -390,-300'))
      r('E', RR(388, -478, 50, 210, 20)); r('Y', RR(438, -404, 30, 60, 10))
    }, 5)
    each(4, i => ink(L([[400, -440 + i * 44], [426, -440 + i * 44]]), 4))
    bit('E', Q(-360, -183, 34, 38), 5); bit('E', B('-308,-183! -275,-183! -275,-100 -266,-90! -266,-58! -372,-58! -398,-76 -404,-92! -382,-90 -346,-92! -308,-92!'), 5); bit('Y', RR(-368, -216, 112, 36, 6), 5); ink(P('-347,-145 -339,-145 -342,-100 -344,-100'), 4, true)
    // plate, dial, gilded scroll
    r('Y', E(276, -300, 42), 5); ink(L('276,-300 292,-318'), 6); dot(276, -300, 7); r('E', RR(-372, -392, 118, 150, 14), 5); at('boss', 0, 0, 1, 0, () => r('Y', E(-313, -318, 38), 5)); for (const a of [0, 60, 120]) ink(L([pol(-313, -318, 24, a), pol(-313, -318, 24, a + 180)]), 4)
    r('Y', B('-196,-424! -196,-330! 130,-336! 190,-350 190,-420 130,-430!'), 5); at('orn', -4, -380, 1, 0, () => { for (const s of [-1, 1]) { ink(L([[s * 30, 0], [s * 118, 0]]), 4); for (const [x, a, l] of [[46, -26, 50], [70, 24, 50], [112, -4, 52]]) r('G', PET(s * x, 0, s > 0 ? a : 180 - a, 2, l, 29, .5), 4) } r('R', ROUND(0, 0, 28, 6), 4); dot(0, 0, 7) })
    // spool, thread
    r('R', Q(72, -566, 72, 90), 5); bit('S', RR(56, -590, 104, 32, 8), 5); bit('S', RR(56, -484, 104, 32, 8), 5); ink(L('108,-592 108,-614'), 7); each(2, i => ink(L([[88, -526 + i * 20], [126, -532 + i * 20]]), 4))
    ink(O('72,-546 -60,-512 -200,-496 -318,-498'), 4); r('E', B('-332,-424! -340,-484 -326,-506 -300,-500 -306,-470 -308,-424!'), 5)
  })
  // the cloth: flat over the machine's bed, flat on the table, then over the table's edge in soft folds with one running hem
  { const fall = B('-20,1200! -20,1452! 14,1456 38,1440 62,1420 92,1424 124,1450 164,1458 198,1440 226,1418 254,1424 286,1450 324,1456 354,1438 380,1416 406,1422 434,1444 470,1450 504,1436 536,1412 566,1404! 562,1340 556,1290 542,1236! 510,1200!')
    bold(() => { r('Y', fall, 6); r('Y', B('-20,978! 100,970 260,976 380,968 452,978! 462,1010 466,1046! 486,1110 514,1176 542,1236! 400,1244 200,1236 -20,1242!'), 6) }, 4)
    within(fall, () => { for (const [x, l, q] of [[66, 30, 96], [230, 30, 98], [384, 28, 92], [528, 26, 80]]) r('R', B(`${x + 6},1300! ${x + 2},1340 ${x - 14},1380 ${x - l},1412 ${x - l - 6},1470! ${x + 40},1470! ${x + 30},1424 ${x + 14},1380 ${x + 12},1340`), 5) }); ink(O('-20,1452! 14,1456 38,1440 62,1420 92,1424 124,1450 164,1458 198,1440 226,1418 254,1424 286,1450 324,1456 354,1438 380,1416 406,1422 434,1444 470,1450 504,1436 536,1412 566,1404! 562,1340 556,1290 542,1240'), 6) }
  ink(O('-20,1048 120,1052 300,1046 464,1048'), 4)
  for (const t of ['76,1256 80,1278 72,1304', '240,1256 232,1278 236,1304', '386,1256 395,1278 390,1304', '10,1262 4,1330 12,1410', '150,1262 160,1330 146,1420', '306,1262 298,1330 312,1420', '462,1262 470,1330 460,1410']) ink(O(t), 4)
  each(10, i => { const y = 992 + i * 24; ink(L([[205, y], [205, y + 13]]), 5) })
  for (const [x, y, k] of [[62, 1106, 1], [146, 1180, 1.05], [292, 1106, 1], [396, 1112, .95], [350, 1192, 1.1]]) at('fl', x, y, [k, k * .84], 0, () => { r('R', ROUND(0, 0, 30, 5, .62, -90), 4); dot(0, 0, 6) })
  // pincushion and scissors
  at('pins', 1300, 1186, .96, 0, () => { bold(() => r('R', B('-84,-30 -70,-74 0,-90 70,-74 84,-30 60,4 0,10 -60,4')), 4); r('G', STAR(0, -76, 44, 6, .45, 0), 4); ink(O('-50,-66 -62,-30 -44,2'), 4); ink(O('50,-66 62,-30 44,2'), 4); for (const [x, y, u, v] of [[-52, -72, -88, -98], [58, -66, 96, -94]]) { ink(L([[x, y], [u, v]]), 4); dot(u, v, 8) } })
  // the scissors: two straight halves that cross at one screw
  at('shears', 850, 1137, [1.24, .84], -2, () => {
    const blade1 = B('-60,-17! 60,-22 160,-8 256,12! 60,18! -60,17!')
    const half = a => at('half', 0, 0, [1, a], a * -11, () => bold(() => { bit('E', blade1); ink(blade1, 9); r('E', blade1); r('R', plus(B('-52,-19! -66,-18 -90,-24 -140,-28 -196,-4 -206,28 -178,58 -130,62 -94,50 -74,34 -52,19!'), E(-144, 18, 42, 25))) }, 2))
    half(1); half(-1); bit('Y', E(0, 0, 15, 20), 5) })
}),
scene('musicroom', 'Music Room', () => {
  cam(1080, 210, 1900); bg('L', 5)
  within(Q(-10, -10, 1010, 1020), () => paper(60, 40, 890, 1010, 156, 108, off([[100, 400, 200, 1010], [40, 640, 80, 940], [510, 130, 800, 440], [220, 160, 450, 440], [200, 420, 1010, 1010]], (x, y) => sprout(x, y, .95))))
  pen(5, () => { // window and curtains
    r('S', Q(1010, -10, 400, 880)); within(Q(1046, -10, 328, 840), () => { r('K', Q(1040, -10, 340, 520)); r('G', LOBES('1030,640 1040,470 1110,390 1200,430 1270,350 1390,390 1400,640 1200,700', .4)); r('Y', B('1040,600! 1160,560 1290,600 1380,570! 1380,840! 1040,840!')) }); bit('S', Q(1192, -10, 36, 840)); for (const y of [80, 516]) { bit('S', Q(1046, y, 146, 34)); bit('S', Q(1228, y, 146, 34)) } ink(Q(1046, -10, 328, 840), 5)
    for (const s of [-1, 1]) at('drape', 1210 + s * 210, 0, [s, 1.08], 0, () => { r('R', B('-60,-20! 96,-20! 120,300 110,700 130,1010! 60,1020 0,1010 -50,1022! -40,820 10,660! -30,400 -40,180')); r('Y', B('-2,640! 114,650! 114,690! 6,684!')); ink(O('0,0 20,300 40,620'), 4); ink(O('50,0 66,300 70,620'), 4); ink(O('40,700 20,840 6,990'), 4); ink(O('80,706 76,860 70,1000'), 4) })
  })
  r('S', Q(-10, 1060, 1520, 450), 5); each(6, i => seg(4, [-700 + i * 480, 1500, 0], [-700 + i * 480, 1500, 1100])); r('B', Q(-10, 1020, 1520, 40), 5)
  // the piano, seen straight from the front
  cam(500, 210, 1900)
  bold(() => {
    const X = 500, F = 1320, b = box(X, F, 420, 820, 800, 260, ['B', 'O', 'O']); r('O', W(b.front, Q(40, 44, 740, 250)), 5)
    // a carved panel on either side of the score
    for (const s of [-1, 1]) { const M = sh => W(b.front, move1(sh, 410 + s * 262, 169)); r('B', M(RR(-92, -106, 184, 212, 14)), 5); r('O', M(B('0,-94! 34,-62 78,-70! 66,-30 82,0! 66,30 78,70! 34,62 0,94! -34,62 -78,70! -66,30 -82,0! -66,-30 -78,-70! -34,-62')), 5); each(4, i => r('Y', M(PET(0, 0, i * 90 - 90, 16, 72, 44, .5)), 4)); r('R', M(E(0, 0, 23)), 5) }

    // the lower board: three raised panels, the plinth on the floor and the pedals that come out of it
    each(3, i => { const u = [44, 288, 532][i]; r('O', W(b.front, Q(u, 520, 244 - 0, 200)), 5); at('pan', 0, 0, 1, 0, () => r('B', W(b.front, RR(u + 26, 548, 192, 144, 12)), 4)) })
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
  { const [x, y] = V(298, 476, 400); at('metro', x, y, 1.45, 0, () => { r('R', P('-62,0 62,0 30,-170 -30,-170')); r('S', P('-36,-26 36,-26 18,-144 -18,-144'), 5); ink(L('0,-38 11,-126'), 5); dot(7, -92, 10, 13, 7) }) }
  { const [x, y] = V(700, 476, 400); at('roses', x, y, 1, 0, () => { for (const [a, b] of [[-60, -170], [0, -210], [62, -168]]) { ink(L([[0, -80], [a, b]]), 5) } leaf(-8, -100, -165, 84, 40, 'G'); leaf(8, -100, -15, 84, 40, 'G'); for (const [a, b] of [[-60, -178], [62, -176], [0, -222]]) { r('P', LOBES(say(Array.from({ length: 6 }, (_, i) => pol(a, b, 34, i * 60)))), 5); ink(O([[a - 14, b + 4], [a - 2, b - 14], [a + 14, b], [a + 2, b + 12], [a - 4, b]]), 4) } r('U', VES('32,-110! 26,-90 58,-44 34,0!', .2)); ink(O('-50,-52 0,-40 50,-52'), 4) }) }
  // the bench
  at('bench', 430, 1452, 1, 0, () => bold(() => { for (const x of [-190, 150]) r('B', P([[x, -110], [x + 40, -110], [x + 32, 0], [x + 8, 0]])); r('B', Q(-206, -130, 412, 34)); r('R', B('-206,-130! -222,-160 -196,-196! 196,-196! 222,-160 206,-130!')); ink(O('-200,-170 0,-162 200,-170'), 4); each(3, i => dot(-100 + i * 100, -148, 6)) }, 4))
  // the cello in its stand
  at('cello', 1192, 1420, 1.24, 0, () => {
    bold(() => { for (const s of [-1, 1]) { r('B', RR(s * 182 - 13, -130, 26, 160, 13)); r('B', B(`${s * 120},20! ${s * 208},20! ${s * 216},44 ${s * 208},52! ${s * 120},52! ${s * 112},44`)) } r('B', RR(-200, -2, 400, 30, 10)) }, 3); r('B', Q(-7, -20, 14, 40), 5)
    bold(() => {
      r('O', HALF(-580, [[70, -580, 130, -548, 130, -478], [130, -424, 92, -412, 122, -362], [86, -354, 78, -322, 78, -290], [78, -252, 98, -226, 142, -218], [122, -186, 168, -172, 168, -116], [168, -40, 92, -14, 0, -14]]))
      const sp = SPIRAL(30, -962, 58, 45, 176, 285, 16)
      r('O', B(say([Object.assign([-17, -884], { corner: true }), [-24, -920], ...sp, ...[[17, -884], [21, -806], [27, -316], [-27, -316], [-21, -806]].map(q => Object.assign(q, { corner: true }))])))
      at('board', 0, 0, 1, 0, () => r('B', P('-23,-808 23,-808 33,-312 -33,-312')))
    }, 5)
    ink(O(SPIRAL(30, -962, 45, 9, 461, 500, 30)), 5); dot(30, -962, 7)

    for (const [s, y] of [[-1, -822], [1, -836], [-1, -856], [1, -870]]) { ink(L([[s * 20, y], [s * 38, y - 2]]), 9); bit('B', E(s * 62, y - 4, 24, 14, s * -6), 5) }
    for (const s of [-1, 1]) { ink(O([[s * 92, -548], [s * 110, -516], [s * 112, -474], [s * 100, -432]]), 4); ink(O([[s * 134, -168], [s * 150, -120], [s * 134, -68], [s * 92, -38]]), 4)
      at('eff', 0, 0, [s, 1], 0, () => { ink(T('51,-312 49,-328 59,-334 67,-318 66,-284 65,-252 69,-220 80,-208 89,-220 82,-230', [2, 3, 4, 5, 6, 6, 5, 4, 3, 2]), 2, true); dot(53, -310, 7); dot(80, -230, 7) }) }
    r('B', B('-22,-196! 22,-196! 27,-160 15,-70! -15,-70! -27,-160'), 5)
    bit('Y', B('-46,-236! -42,-264 -24,-284 0,-288 24,-284 42,-264 46,-236! 26,-236! 18,-246 0,-250 -18,-246 -26,-236!'), 5)
    for (const i of [-1.5, -.5, .5, 1.5]) { ink(L([[i * 7.5, -762], [i * 14, -286]]), 3); ink(L([[i * 11, -250], [i * 10, -196]]), 3) }
  })
}),
scene('writersdesk', "The Writer's Desk", () => {
  cam(750, 60, 1500); bg('M', 5)
  pen(4, () => paper(60, 50, 1500, 740, 150, 100, off([[250, 10, 1190, 760], [10, 500, 330, 760], [1100, 420, 1480, 760], [1480, 0, 1520, 760]], (x, y) => ink(NG(x, y, 12, 4), 2, true))))
  // the board of notes
  pen(5, () => { r('B', Q(376, 30, 780, 520)); r('O', Q(410, 64, 712, 452))
    const pin = (x, y) => dot(x, y, 8)
    at('n', 500, 190, 1, -5, () => { r('Y', Q(-70, -84, 140, 150)); each(3, i => ink(L([[-46, -30 + i * 28], [46 - i * 16, -30 + i * 28]]), 4)); pin(0, -66) }); at('n', 492, 398, 1, 4, () => { r('M', Q(-60, -96, 120, 170)); r('G', B('-60,74! -60,10! -16,-34 14,0 60,-26! 60,74!')); pin(0, -78) })
    at('n', 1036, 180, 1, 5, () => { r('M', B('-66,-90! 66,-90! 66,84! -66,84!')); r('R', B('0,56! -46,10 -40,-32 -10,-34 0,-12! 10,-34 40,-32 46,10')); pin(0, -74) }); at('n', 1044, 410, 1, -4, () => { r('Y', Q(-64, -90, 128, 160)); ink(O('-40,30 -20,-30 0,20 20,-40 40,24'), 4); ink(L('-40,48 40,48'), 4); pin(0, -72) })
  })
  // the desk top with its things at the back
  const top = 1000, D = 560; face('O', [-300, top, D], [1800, top, D], [1800, top, 0], [-300, top, 0]); r('B', Q(-10, top, 1520, 44)); r('B', Q(-10, top + 44, 1520, 470), 5)

  // drawers and the space for the knees with the paper basket
  pen(5, () => { for (const x of [40, 1100]) { r('O', Q(x, top + 44, 360, 470)); each(3, j => { r('S', RR(x + 32, top + 70 + j * 150, 296, 122, 10)); bit('Y', B(`${x + 132},${top + 116 + j * 150}! ${x + 228},${top + 116 + j * 150}! ${x + 220},${top + 146 + j * 150} ${x + 180},${top + 156 + j * 150} ${x + 140},${top + 146 + j * 150}`)) }) } r('S', Q(400, 1400, 700, 120)) })
  at('basket', 750, 1476, 1.05, 0, () => { bold(() => { for (const [x, y, q] of [[-66, -250, 54], [56, -256, 58], [-6, -298, 56]]) r('S', P(Array.from({ length: 9 }, (_, i) => pol(x, y, q * (i % 2 ? .86 : 1.04), i * 40 + 10)))); r('U', B('-136,-230! 136,-230! 104,0! -104,0!')) }, 4); for (const [x, y] of [[-66, -262], [56, -268], [-6, -312]]) ink(L([[x - 26, y], [x, y - 14], [x + 10, y + 8], [x + 30, y - 6]]), 4); within(P('-122,-214 122,-214 94,-12 -94,-12'), () => weave(-130, -216, 260, 210, 52, 4)) })
  // the banker's lamp
  at('lamp', 112, 876, 1, 0, () => { bold(() => { r('Y', [['M', -84, 0], ['C', -84, -50, 84, -50, 84, 0], ['C', 84, 34, -84, 34, -84, 0], ['Z']]); r('Y', T('-14,-24 -56,-110 -62,-230 -24,-322 44,-340 86,-296', [16, 15, 15, 15, 15, 16])); r('G', B('62,-300! 106,-300! 116,-264 168,-216 180,-170! -12,-170! 0,-216 52,-264')) }, 4); r('S', E(84, -170, 96, 23), 5); at('bulb', 0, 0, 1, 0, () => r('Y', E(84, -150, 27, 21), 5)); ink(O('20,-206 40,-232 66,-250'), 4) })
  // books with an apple
  at('stack', ...V(1396, top, 300), 1.05, 0, () => { bold(() => { each(4, i => { const w = [150, 134, 140, 116][i], x = [0, 8, -8, 6][i]; r('UYEU'[i], RR(x - w, -58 - i * 58, w * 2, 58, 10)) }); r('R', B('6,-318 34,-336 64,-316 60,-262 30,-234 6,-240 -18,-234 -48,-262 -52,-316 -22,-336')) }, 4); each(4, i => { const w = [150, 134, 140, 116][i], x = [0, 8, -8, 6][i]; ink(L([[x - w + 26, -46 - i * 58], [x - w + 26, -12 - i * 58]]), 4); ink(L([[x + w - 26, -46 - i * 58], [x + w - 26, -12 - i * 58]]), 4); ink(L([[x - 50, -29 - i * 58], [x + 50, -29 - i * 58]]), 4) }); ink(O('6,-316 4,-344 16,-364'), 6); leaf(12, -350, -20, 60, 32, 'G') })
  // the typewriter
  at('typewriter', ...V(772, top, 190), 1.26, 0, () => {
    bold(() => {
      r('S', B('-168,-330! -176,-590! 160,-602! 168,-330!')); r('E', RR(-306, -372, 612, 74, 20)); for (const s of [-1, 1]) r('B', RR(s > 0 ? 304 : -342, -362, 38, 54, 10))
      r('U', SYM('236,-306! 252,-250 262,-200! 300,-40 306,0!'))
    }, 5)
    each(5, i => ink(L([[-130, -556 + i * 34], [[126, 104, 120, 60, 20][i], -558 + i * 34]]), 4)); r('E', Q(-250, -396, 500, 30), 5); ink(L('-306,-335 306,-335'), 4)
    bit('S', T('-322,-366 -346,-392 -376,-414 -410,-424', [17, 15, 15, 18]), 5); dot(-324, -368, 6); r('E', B('-300,0! 300,0! 312,30! -312,30!'), 6); for (const s of [-1, 1]) { r('E', B([[236, -306], [252, -250], [262, -200], [300, -40], [306, 0], [282, 0], [276, -40], [240, -196], [230, -250], [214, -306]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5, 9].includes(i) ? '!' : ''}`).join(' ')), 5); bit('B', B(`${s * 206},30! ${s * 274},30! ${s * 264},66! ${s * 216},66!`), 5) } for (const s of [-1, 1]) { r('S', E(s * 168, -258, 42, 23), 5); dot(s * 168, -258, 10, 7) }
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
  bold(() => { r('R', P([V(...[out[0], st, 0]), V(L0[0], st, z), V(L0[1], st, z), V(out[1], st, 0)])); const front = B(`${out[0] - 10},${st}! ${out[1] + 10},${st}! ${out[1] + 22},${st + 40} ${out[1] + 10},${st + 80}! ${out[0] - 10},${st + 80}! ${out[0] - 22},${st + 40}`); r('S', front); within(front, () => at('welt', 0, 0, 1, 0, () => r('R', Q(-30, st + 47, 1560, 60)))); ink(front) }, 4)
  each(7, i => dot(150 + i * 200, st + 24, 7))
  r('B', Q(20, st + 86, 1460, 44)); r('S', Q(40, st + 130, 1420, 400)); each(3, i => { const x = 74 + i * 462; r('B', Q(x, st + 160, 428, 290)); if (i !== 1) row(x + 24, st + 450, i ? [[62, 210, 'O', 1], [52, 180, 'Y', 1], [66, 224, 'R', 3], [56, 196, 'U', 4], [60, 214, 'G', 1]] : [[58, 216, 'U', 3], [66, 190, 'R', 2], [50, 224, 'Y', 1], [62, 200, 'G', 4], [54, 180, 'O', 1, 12]]) })
  r('B', Q(20, st + 450, 1460, 50))
  at('hamper', 750, st + 450, 1, 0, () => { bold(() => { wool('R', 4, -186, 56, 30); wool('Y', -88, -172, 54); wool('U', 86, -166, 52, 80); r('S', B('-160,-150! 160,-150! 136,0! -136,0!')) }, 3); within(P('-148,-132 148,-132 126,-10 -126,-10'), () => weave(-150, -106, 300, 96, 48, 4)) })
  // cushions, cat, tea and a book
  pillow(244, 880, 220, 210, -9, 'U', () => { each(2, i => ink(L([[-60, -18 + i * 36], [60, -18 + i * 36]]), 5)); each(3, j => each(j > 1 ? 3 : 4, i => ink(NG(-33 + i * 22, -32 + j * 34, 5, 4), 1, true))) }); pillow(424, 892, 180, 168, 11, 'Y', () => 0); for (const [x, y] of [[-36, -34], [20, -40], [-8, 4], [44, 0], [-46, 34], [24, 42]]) spark(424 + x, 892 + y, .95)
  curled(1084, 1004, 1.07)
  mug(626, 962, .9, 'G', 'B')
  // curtains in front of the bay
  for (const s of [-1, 1]) at('drape', 750 + s * 750, 0, [s, 1], 0, () => { bold(() => r('Y', B('-190,-20! 20,-20! 20,1090! -40,1100 -80,1086 -120,1100 -150,1084! -140,900 -76,690! -104,500 -160,240')), 4); r('O', B('-86,660! 20,676! 20,730! -84,712!'), 5); for (const t of ['-130,0 -90,300 -56,640', '-70,0 -46,300 -26,650', '-60,740 -96,900 -108,1070', '-26,744 -44,900 -58,1070']) ink(O(t), 4) })
  r('B', Q(-20, -30, 1540, 84))
}),
scene('sunroom', 'Sunroom Jungle', () => {
  cam(750, 420, 1600); bg('S', 5)
  // arched glass wall
  pen(4, () => { r('K', Q(-10, -10, 1520, 1100));  })
  pen(5, () => each(2, i => { const x = -100 + i * 850; r('S', plus(Q(x, -10, 850, 1000), ...[44, 444].map(a => hole(Q(x + a, 330, 362, 610), x + a + 181)), move1(B('406,290! 406,34! 300,56 180,120 90,214 44,290!'), x), move1(B('444,34! 444,290! 806,290! 760,214 670,120 550,56'), x))); at('casing', x, 0, 1, 0, () => r('O', plus(B('0,976! 0,282! 50,192 152,82 286,14 425,-12 564,14 698,82 800,192 850,282! 850,976!'), ...[44, 444].map(a => hole(Q(a, 330, 362, 610), a + 181)), B('406,290! 406,34! 300,56 180,120 90,214 44,290!'), B('444,34! 444,290! 806,290! 760,214 670,120 550,56')))) }))
  r('O', Q(-10, 1112, 1520, 400)); at('lowwall', 0, 0, 1, 0, () => r('S', Q(-10, 976, 1520, 136))); for (const y of [1236, 1386]) ink(L([[-10, y], [1510, y]]), 4); each(7, i => ink(L([[750 + (i - 3) * 250, 1112], [750 + (i - 3) * 392, 1510]]), 4))
  // the tall plants behind the chair
  at('banana', 1292, 1300, 1, 0, () => { bold(() => { r('U', VES('150,-210! 140,-110 104,0!', .14)) }, 4); r('B', E(0, -210, 150, 32), 5); ink(E(0, -210, 150, 32), 6); ink(O('-146,-150 0,-116 146,-150'), 4); ink(O('-130,-70 0,-36 130,-70'), 4); for (const [a, l, w, c, b, x] of [[-118, 700, 170, 'M', -40, -50], [-60, 640, 170, 'G', 50, 62], [-96, 860, 190, 'G', 20, -25], [-34, 520, 150, 'M', 40, 88], [-78, 520, 120, 'M', 30, 24]]) { const d = a === -34 ? 56 : 0, p = pol(0, -150, 136 + d, a), q = pol(0, -150, 166 + d, a); at('stalk', 0, 0, 1, 0, () => r('G', T([[x, -206], [x + (q[0] - x) * (a === -34 ? .5 : .3), a === -34 ? -222 : -236], q], [20, 19, 17], 0, 1, false))); broad(c, p[0], p[1], a, l - 170, w, 5, b) } })
  at('monst', 220, 1330, 1, 0, () => { const l = [[-150, -520, -34, 1.05, 'G', -70], [40, -640, 6, 1.15, 'M', 4], [128, -430, 36, .95, 'G', 70], [10, -350, -8, 1, 'G', 0]]; bold(() => r('R', VES('138,-190! 128,-90 100,0!', .14)), 4); at('soil', 0, 0, 1, 0, () => { r('B', E(0, -190, 138, 30), 5); ink(E(0, -190, 138, 30), 6) }); within(VES('120,-150! 118,-90 92,-14!', .14), () => weave(-130, -132, 260, 122, 50, 4)); for (const [x, y, , , , q] of l) at('stalk', 0, 0, 1, 0, () => { r('G', T([[q, -188], [q + (x - q) * .3, y * .5 - 60], [x, y - 14]], [17, 17, 17], 0, 1, false)); ink(O([[q - 30, -184], [q - 12, -178], [q + 12, -178], [q + 30, -184]]), 5) }); for (const [x, y, a, k, c] of l) monstera(x, y, a, k, c) })
  // the hanging basket
  at('hang', 525, -62, 1, 0, () => {
    for (const s of [-1, 1]) ink(L([[s * 40, 10], [s * 100, 190]]), 7); r('Y', E(0, -40, 17), 5)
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
    for (const s of [-1, 1]) for (const y of [-44, -28]) ink(L([[s * 232, y], [s * 256, y - 3]]), 4)
    bold(() => r('S', B('-300,-320! 0,-300 300,-320! 304,-230 292,-160 276,-84! 180,-112 0,-126 -180,-112 -276,-84! -292,-160 -304,-230')), 5)
    within(B('-290,-240! 0,-206 290,-240! 280,-150! 0,-180 -280,-150!'), () => weave(-290, -250, 580, 110, 46, 4))
    ink(O('-298,-262 -180,-240 0,-228 180,-240 298,-262'), 5); ink(O('-284,-122 -180,-148 0,-162 180,-148 284,-122'), 5)
    bold(() => r('R', B('-214,-326 -196,-372 0,-394 196,-372 214,-326 190,-288 0,-266 -190,-288')), 3); ink(O('-200,-322 0,-292 200,-322'), 4)
    pillow(0, -440, 210, 176, 5, 'U', () => { at('ros', 0, 0, 1, 0, () => { r('S', E(0, 0, 37, 36), 4); each(6, i => r('R', PET(0, 0, i * 60, 8, 33, 19, .55), 4)); r('Y', E(0, 0, 9), 4) }); for (const [x, y] of [[-36, -34], [36, -34], [-36, 34], [36, 34]]) dot(x, y, 3) })
    // the rolled ends of the arms
    for (const s of [-1, 1]) { r('B', E(s * 306, -336, 60, 54)); ink(E(s * 306, -336, 60, 54), 14); ink(O(SPIRAL(s * 306, -336, 38, 8, 90, s * -500, 30)), 5) }
  })
  // in front: a snake plant and the watering can
  at('snake', 1246, 1470, .9, 0, () => { each(6, i => blade(i % 2 ? 'M' : 'G', [-40, 40, -62, 62, -16, 18][i], -120, [-10, 12, -26, 26, -3, 6][i], [250, 230, 170, 180, 300, 200][i], 62, [-12, 14, -20, 22, 8, 10][i], false)); bold(() => r('P', VES('92,-130! 84,-50 62,0!', .16)), 4); ink(O('-60,-76 0,-60 60,-76'), 4) })
  at('can', 290, 1472, [-.88, .88], 0, () => { bold(() => { at('grip', 0, 0, 1, 0, () => r('Y', B('-28,-140! -44,-204 -92,-232 -142,-208 -160,-152 -138,-84 -74,-28! -78,-74! -106,-108 -120,-152 -110,-184 -88,-192 -70,-178 -64,-140!'))); r('Y', B('70,-66! 150,-128 176,-190! 208,-180! 186,-100 74,-20!')); r('Y', VES('70,-150! 82,-70 86,0!', .14)) }, 4); at('mouth', 0, 0, 1, 0, () => { r('U', E(0, -152, 68, 20), 6); bold(() => r('S', E(200, -206, 62, 30, 19)), 3) }); for (const [x, y] of [[156, -221], [180, -228], [244, -191], [222, -184], [214, -222], [188, -190]]) dot(x, y, 3.5); ink(O('-60,-74 0,-62 60,-74'), 4) })
}),
scene('entryhall', 'Coats in the Hall', () => {
  cam(620, 520, 1700); bg('S', 5)
  // panelling, floor, runner
  r('M', Q(-10, 640, 1520, 560), 5); r('B', Q(-10, 612, 1520, 34), 5); for (const x of [420, 640]) ink(L([[x, 648], [x, 940]]), 4); r('B', Q(-10, 1150, 1520, 50), 5)
  r('O', Q(-10, 1200, 1520, 310), 5); { const zs = [-70, 90, 280, 490, 742]; pen(4, () => each(4, j => each(8, i => (i + j) % 2 && face('S', [-760 + i * 340, 1500, zs[j]], [-420 + i * 340, 1500, zs[j]], [-420 + i * 340, 1500, zs[j + 1]], [-760 + i * 340, 1500, zs[j + 1]])))); r('B', Q(-10, 1150, 1520, 50), 5) }
  // the front door
  pen(5, () => at('a', 40, 0, 1, 0, () => { r('B', Q(1010, 60, 520, 1140)); r('R', Q(1052, 104, 480, 1096))
    r('S', plus(ARCH(1104, 150, 330, 440), hole(ARCH(1132, 182, 274, 382), 1269))); within(ARCH(1132, 182, 274, 382), () => { r('K', Q(1130, 150, 280, 420)); r('G', B('1130,470! 1200,420 1290,460 1410,410! 1410,570! 1130,570!')); r('Y', E(1269, 330, 78)); each(5, i => ink(L([pol(1269, 330, 78, i * 45 - 180), pol(1269, 330, 330, i * 45 - 180)]), 5)) }); ink(ARCH(1132, 182, 274, 382), 5)
    each(2, i => r('R', RR(1108 + i * 176, 720, 150, 380, 10))); each(2, i => r('O', RR(1134 + i * 176, 748, 98, 324, 8))); r('Y', RR(1190, 624, 160, 54, 12)); ink(L('1214,651 1326,651'), 5); bit('Y', RR(1064, 598, 62, 114, 12), 5); bit('O', E(1095, 628, 21), 5); dot(1095, 684, 5); ink(L('1095,686 1095,698'), 5) }))
  // hat shelf and pegs
  pen(5, () => { r('B', Q(20, 150, 920, 30)); r('O', Q(40, 226, 880, 72)); for (const x of [90, 868]) r('B', B(`${x - 18},180! ${x + 18},180! ${x + 18},226! ${x - 18},226!`)) })
  at('boxes', 190, 150, 1, 0, () => { r('P', VES('112,-92! 108,0!', .06)); r('R', RR(-122, -122, 244, 40, 10)); ink(O('-60,-44 -40,-60 -20,-44 0,-60 20,-44 40,-60 60,-44'), 4) })
  at('hat', 724, 150, 1, -2, () => { bold(() => { r('Y', B('-90,-14! -84,-92 -40,-112 0,-100 40,-112 84,-92 90,-14!')); r('Y', B('-168,-10 -140,-26 0,-30 140,-26 168,-10 120,4 0,8 -120,4')) }, 2); r('R', B('-88,-50! 0,-38 88,-50! 90,-18! 0,-6 -90,-18!'), 5) })
  at('wool', 448, 150, 1, 0, () => { // two folded sweaters: the round fold at the left, the layers at the right, one sleeve with its cuff over the edge
    r('G', B('90,0! -70,0! -94,-6 -102,-26 -92,-46 -70,-52! 90,-52! 96,-40 90,-27! 96,-14')); ink(O('90,-27 20,-26 -66,-27'), 5)
    r('O', B('82,-50! -62,-50! -86,-56 -94,-76 -84,-96 -62,-102! 82,-102! 88,-90 82,-77! 88,-64')); ink(O('82,-77 56,-76 40,-76'), 5)
    at('collar', 0, 0, 1, 0, () => { r('K', B('-56,-100! -66,-116 -50,-133 -10,-138 30,-133 46,-116 36,-100!')); r('O', B('-26,-102! 12,-102! 36,-84 46,-44 44,20! -12,20! -13,-30 -16,-66')); r('K', B('-16,18! 48,18! 46,58! -14,58!')) }) })
  // the long coat
  const peg = x => { bit('Y', RR(x - 27, 236, 54, 51, 10), 5); dot(x, 245, 3); ink(O([[x, 285], [x, 300], [x + 16, 312], [x + 30, 296]]), 10) }; [218, 380, 530, 772].forEach(peg)
  at('coat', 226, 318, [1, .795], 0, () => { bold(() => {
    r('U', SYM('40,16! 84,70 108,170 116,400 138,640! 0,664'))
    for (const s of [-1, 1]) r('U', B([[72, 56], [122, 104], [152, 230], [160, 390], [156, 520], [96, 528], [90, 390], [82, 260], [70, 170]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5].includes(i) ? '!' : ''}`).join(' '))) }, 5)
    at('lining', 0, 0, 1, 0, () => r('Y', B('-44,18! -22,-4 0,-10 22,-4 44,18! 6,140! -6,140!'), 5))
    for (const s of [-1, 1]) { r('B', B([[36, 14], [94, 80], [76, 114], [86, 142], [2, 270], [2, 130]].map(p => `${s * p[0]},${p[1]}!`).join(' ')), 5); bit('B', P([[s * 98, 470], [s * 157, 462], [s * 156, 520], [s * 96, 528]]), 5); r('B', B(`${s * 28},420! ${s * 88},412! ${s * 90},452! ${s * 30},460!`), 5); ink(O([[s * 60, 480], [s * 66, 560], [s * 74, 630]]), 4) }
    ink(L('4,270 4,656'), 5); each(4, i => dot(-20, 300 + i * 86, 8)) })
  // the scarf
  at('scarf', 540, 318, .96, 3, () => { bold(() => { r('R', B('-40,-20! 12,-26! 6,120 14,300 4,470! -62,466! -52,300 -56,120')); r('R', B('-20,-30! 40,-20! 60,120 54,260 66,380! 2,390! -8,240 -14,100')) }, 4)
    for (const [x, y, w] of [[-58, 330, 68], [-60, 390, 66], [0, 210, 54], [-2, 280, 60]]) r('Y', P([[x, y], [x + w, y - 2], [x + w, y + 30], [x, y + 32]]), 5); each(5, i => { ink(L([[-58 + i * 15, 470], [-62 + i * 16, 510]]), 5); ink(L([[8 + i * 14, 388], [6 + i * 16, 426]]), 5) }) })
  // the raincoat with its hood
  at('rain', 780, 318, .98, 0, () => { bold(() => {
    r('Y', SYM('44,40! 92,84 116,190 136,400 150,470! 0,492'))
    for (const s of [-1, 1]) r('Y', B([[72, 64], [124, 110], [150, 220], [160, 330], [158, 416], [98, 424], [92, 330], [82, 220]].map((p, i) => `${s * p[0]},${p[1]}${[0, 4, 5].includes(i) ? '!' : ''}`).join(' ')))
    r('Y', SYM('0,-22 50,-6 82,50 76,104! 40,120 0,130')) }, 5)
    r('O', SYM('0,14 34,24 50,60 42,96! 0,108'), 5); ink(L('0,130 0,488'), 5); each(3, i => dot(20, 190 + i * 90, 8)); for (const s of [-1, 1]) { r('O', B(`${s * 34},300! ${s * 92},294! ${s * 98},336! ${s * 66},350 ${s * 32},340!`), 5); at('cuff', 0, 0, 1, 0, () => bit('O', P([[s * 97, 372], [s * 159, 364], [s * 158, 416], [s * 98, 424]]), 5)) } ink(O('-16,16 0,-6 16,16'), 5) })
  // the bench with its cushion, boots under it
  const b = box(416, 1330, 330, 800, 300, 260, ['G', 'G', 'G']); each(2, i => r('S', W(b.front, Q(28 + i * 381, 46, 364, 224)), 5))
  // the cushion seen from above: its top runs back to the wall
  bold(() => at('seattop', 0, 0, 1, 0, () => r('R', P([b.front(-8, -62), b.front(808, -62), [V(816, 0, 0)[0] - 42, 880], [V(16, 0, 0)[0] + 68, 880]]))), 4)
  bold(() => r('P', W(b.front, B('-14,-4! -28,-34 -8,-64! 400,-68 808,-64! 828,-34 814,-4! 400,0'))), 4); each(4, i => { const p = b.front(100 + i * 200, -36); at('q', p[0], p[1], 1, 0, () => { ink(NG(0, 0, 13, 4), 2, true) }) })
  // a pair of wellingtons; a pair of lace-ups, one tipped over
  { const well = (x, y, k) => at('well', x, y, k, 0, () => { bold(() => { r('G', B('-46,-196! 30,-196! 28,-110 38,-78 84,-58 104,-32 104,-14! -48,-14! -40,-100')); bit('B', B('-52,-32! 108,-32! 110,8! -52,8!')) }, 2); ink(L('-28,-172 14,-172'), 5); ink(O('-30,-84 -6,-66 24,-74'), 4) })
    const lace = (x, y, k, a) => at('lace', x, y, k, a, () => { bold(() => { r('R', B('-52,-128! -30,-138 14,-138 34,-128! 32,-92 62,-66 100,-48 108,-18! -52,-18! -46,-70')); bit('B', B('-56,-28! 112,-28! 112,8! -56,8!')) }, 2); r('Y', B('-52,-128! -30,-138 14,-138 34,-128! 32,-96 -4,-88 -48,-96!'), 4); each(2, i => { ink(L([[14 + i * 20, -74 + i * 18], [38 + i * 20, -62 + i * 14]]), 5) }) })
    const [x0, y0] = b.front(28, 262), [x1, y1] = b.front(409, 262); well(x0 + 60, y0 - 4, .84); well(x0 + 212, y0 - 4, .84); lace(x1 + 62, y1 - 4, .84, 0); lace(x1 + 208, y1 - 4, .88, 0) }
  // the mat, then the stand with two umbrellas
  r('R', P([V(170, 1500, 300), V(784, 1500, 300), V(794, 1500, 130), V(140, 1500, 130)]), 5); r('P', P([V(226, 1500, 270), V(730, 1500, 270), V(736, 1500, 160), V(206, 1500, 160)]), 4); each(5, i => { const [x, y] = V(280 + i * 98, 1500, 215); at('gem', 0, 0, 1, 0, () => r('Y', P([[x - 36, y], [x, y - 17], [x + 36, y], [x, y + 17]]), 4)) })
  at('stand', 926, 1424, .88, 0, () => {
    const brolly = (x, a, c, h, knob) => at('brolly', x, -90, 1, a, () => { bold(() => { bit('S', knob ? B('-15,-370! -15,-446 -30,-476 -22,-508 0,-518 22,-508 30,-476 15,-446 15,-370!') : T('0,-380 0,-440 0,-488 10,-518 36,-530 60,-510 62,-478', [19, 19, 19, 19, 19, 19, 19])); r(c, B('-10,0! -40,-250 -46,-386! -26,-370 -16,-396! 0,-376 16,-396! 26,-370 46,-386! 40,-250 10,0!')) }, 4); ink(L('-15,-352 -14,-284'), 4); ink(L('15,-352 14,-284'), 4); r(h, B('-38,-262! 0,-246 38,-262! 35,-222! 0,-206 -35,-222!'), 5) })
    r('B', E(0, -230, 106, 40), 5); brolly(-24, -5, 'Y', 'O', true); brolly(28, 1, 'K', 'Y')
    bold(() => r('P', [['M', -106, -230], ['C', -106, -208, -58, -190, 0, -190], ['C', 58, -190, 106, -208, 106, -230], ['L', 84, 0], ['C', 60, 20, -60, 20, -84, 0], ['Z']]), 4)
    ink(O('-74,-164 0,-142 74,-164'), 4); ink(O('-58,-44 0,-28 58,-44'), 4); each(3, i => ink(NG(-46 + i * 46, -100 + (i === 1 ? 6 : 0), 14, 4), 2, true)) })
}),
scene('pantry', 'Pantry Shelves', () => {
  bg('L', 5)
  // two shelves; hooks under the lower one
  pen(5, () => {
    r('R', Q(60, 1170, 1380, 340)); each(3, i => ink(L([[300 + i * 450, 1170], [150 + i * 600, 1510]]), 4))
    r('B', Q(60, 310, 1380, 36)); r('S', B([`60,346!`, `1440,346!`, ...Array.from({ length: 12 }, (_, i) => [`${1440 - i * 115 - 57},396`, `${1440 - (i + 1) * 115},358!`]).flat()].join(' '))); each(12, i => dot(117 + i * 115, 370, 6))
    r('B', Q(60, 660, 1380, 36)); r('S', Q(60, 696, 1380, 46)); r('B', Q(-10, -10, 74, 1520)); r('B', Q(1436, -10, 80, 1520))
  })
  at('v2', 0, 0, 1, 0, () => {
    const jar = (name, x, y, w, h, lid, fill, f) => at(name, x, y, 1, 0, () => { bold(() => { r('K', RR(-w / 2, -h, w, h, 30)); r(lid, RR(-w / 2 + 6, -h - 40, w - 12, 50, 12)) }, 3); r(fill, RR(-w / 2 + 17, -h * .8, w - 34, h * .8 - 15, 20), 4); f() })
    // upper shelf
    jar('pasta', 142, 310, 140, 236, 'R', 'Y', () => each(3, i => ink(O([[-27 + i * 27, -128], [-25 + i * 27, -86], [-28 + i * 27, -42]]), 4)))
    at('kettle2', 304, 310, 1.04, 0, () => { bold(() => { r('B', T('-74,-126 -70,-206 0,-240 70,-206 74,-126', [16, 16, 16, 16, 16])); r('R', B('84,-88! 118,-94 134,-122 142,-154! 176,-144! 174,-98 152,-40 88,-4!')); r('R', B('-96,0! -114,-70 -72,-128 0,-144 72,-128 114,-70 96,0!')) }, 4); ink(E(0, -152, 15, 12), 3, true); ink(O('-60,-116 0,-104 60,-116'), 4); r('Y', ROUND(0, -52, 28, 6), 5); dot(0, -52, 7) })
    const bowls = () => at('bowls2', 614, 302, .95, 0, () => { bold(() => { r('G', VES('104,-76! 90,-20 46,0!', .12)); r('S', VES('98,-138! 86,-84 50,-60!', .12)); r('P', VES('92,-198! 80,-146 50,-124!', .12)) }, 3); each(4, i => dot(-60 + i * 40, -36 + (i % 3 ? 4 : 0), 7)); ink(O('-76,-110 0,-96 76,-110'), 4) })
    jar('beans', 772, 310, 152, 224, 'G', 'S', () => { for (const [x, y, a] of [[-20, -114, 20], [20, -76, -30], [-20, -38, 10]]) r('B', E(x, y, 23, 16, a), 4) })
    bowls()
    at('jug2', 1006, 299, 1, 0, () => { bold(() => { r('Y', B('56,-160! 124,-172 138,-92 100,-42 58,-36! 62,-68! 88,-82 98,-126 60,-128!')); r('Y', VES('58,-226! 48,-180 84,-90 58,0!', .2)) }, 4); r('S', E(0, -226, 58, 17), 4); ink(O('-60,-104 0,-88 60,-104'), 4); ink(O('-62,-66 0,-48 62,-66'), 4) })
    at('small', 1326, 310, .84, 0, () => jar('sweets', 0, 0, 164, 200, 'R', 'S', () => { for (const [x, y, c] of [[-24, -116, 'P'], [24, -78, 'G'], [-24, -40, 'Y']]) { r(c, E(x, y, 18), 4); ink(plus(L([[x + 17, y - 6], [x + 25, y - 13]]), L([[x - 17, y + 6], [x - 25, y + 13]])), 4) } }))
    at('apples', 1226, 310, 1, 0, () => { bold(() => r('R', APPLE(0, -42, 45)), 3); ink(O('0,-78 4,-94 14,-104'), 6); ink(O('-26,-56 -28,-40 -20,-22'), 4) })
    // lower shelf: bread, jam, cheese, oil, gherkins
    at('bread', 222, 660, .96, 0, () => { bold(() => { for (const [x, a, c] of [[-70, -15, 'O'], [-4, -2, 'S'], [62, 13, 'O']]) at('loaf2', x, -40, 1, a, () => { r(c, RR(-33, -196, 66, 196, 33)); each(2, i => ink(O([[-15, -150 + i * 36], [4, -158 + i * 36], [16, -148 + i * 36]]), 5)) }); r('Y', B('-140,-120! 140,-120! 116,0! -116,0!')) }, 4); for (const x of [-78, 0, 78]) ink(plus(L([[x - 22, -88], [x - 22, -28]]), L([[x, -88], [x, -28]]), L([[x + 22, -88], [x + 22, -28]])), 4); for (const x of [-39, 39]) ink(plus(L([[x - 8, -76], [x + 8, -76]]), L([[x - 8, -58], [x + 8, -58]]), L([[x - 8, -40], [x + 8, -40]])), 4) })
    at('jam2', 394, 660, 1, 0, () => { bold(() => { r('R', RR(-66, -150, 132, 150, 26)); r('Y', B('-84,-140! -70,-168 -56,-206 0,-214 56,-206 70,-168 84,-140! 56,-150 28,-138 0,-150 -28,-138 -56,-150')) }, 3); ink(O('-48,-174 0,-164 48,-174'), 6); r('S', RR(-44, -108, 88, 68, 10), 4); ink(B('0,-54! -23,-77 -12,-94 0,-81! 12,-94 23,-77'), 2, true) })
    at('dome2', 776, 660, [1, .88], 0, () => { bold(() => { r('R', B('-168,-36! -150,0! 150,0! 168,-36!')); r('K', B('-138,-38! -140,-140 -80,-212 0,-228 80,-212 140,-140 138,-38!')); r('R', E(0, -240, 19, 17)) }, 4); r('Y', P('-98,-44 94,-44 94,-112 -98,-80'), 5); r('Y', P('-98,-80 94,-112 60,-150 -40,-124'), 5); dot(-50, -62, 8, 7); dot(12, -70, 10, 9); dot(62, -66, 7, 7); ink(O('-108,-130 -88,-176 -54,-196'), 4) })
    at('oil2', 942, 660, [.92, .82], 0, () => { bold(() => { r('B', RR(-25, -292, 50, 62, 8)); r('G', B('-25,-242! 25,-242! 27,-206 58,-168 62,-20 52,0! -52,0! -62,-20 -58,-168 -27,-206')) }, 3); r('S', RR(-46, -138, 92, 92, 8), 4); r('G', PET(-26, -74, -40, 2, 72, 36, .5), 4) })
    jar('pickles', 1278, 660, 186, 192, 'Y', 'S', () => { for (const [x, h, a] of [[-45, 56, -4], [0, 60, 3], [45, 54, -3]]) at('pickle', x, -84, 1, a, () => { r('G', E(0, 0, 20, h), 4); dot(-3, -32, 3); dot(3, 30, 3) }) })
    // hanging from the hooks
    const hook = (x, y = 700) => { dot(x, y + 14, 6); ink(O([[x, y + 14], [x, y + 28], [x + 12, y + 36], [x + 24, y + 26]]), 8) }
    const herbs = (x, c, k) => { at('herbs', x, 734, k, 0, () => { ink(L('0,-6 0,34'), 6); for (const a of [128, 52]) r('G', PET(0, 40, a, 14, 142, 46, .6), 5); ink(L('0,60 0,130'), 6); for (const a of [112, 90, 68]) { r(c, PET(0, 50, a, 74, 178, 46, .5), 5) } r('R', RR(-27, 30, 54, 36, 10), 5) }); hook(x) }
    herbs(226, 'P', .92)
    // pan, ladle and garlic hang from the rail on long hooks
    const nail = (x, y) => { ink(L([[x, 718], [x, y]]), 8); dot(x, 718, 10) }
    at('pan', 560, 770, .84, 0, () => { bold(() => { r('B', RR(-21, 0, 42, 118, 16)); r('O', E(0, 184, 90)) }, 4); r('Y', E(0, 184, 53), 5); dot(0, 18, 8); ink(ARC(0, 184, 37, 190, 250), 4) }); nail(560, 784)
    at('ladle', 926, 770, [.96, .74], 0, () => { bold(() => { r('K', RR(-16, 0, 32, 176, 14)); r('K', B('-62,164! 62,164! 52,214 0,238 -52,214')) }, 3); dot(0, 18, 8) }); nail(926, 783)
    at('garlic', 1330, 770, .83, 0, () => { bold(() => { r('Y', RR(-23, 0, 46, 300, 14)); for (const [x, y, k] of [[-42, 132, 1.14], [38, 158, 1.1], [-38, 222, 1.16], [38, 252, 1.12], [-6, 318, 1.12]]) at('bulb2', x, y, k, x > 0 ? -12 : 12, () => { r('S', B('0,-54! 12,-28 46,-6 34,32 0,40 -34,32 -46,-6 -12,-28')); ink(O('-9,-12 -15,4 -9,22'), 4); ink(O('9,-12 15,4 9,22'), 4) }) }, 3); dot(0, 17, 7); each(2, i => ink(L([[-8, 38 + i * 20], [0, 46 + i * 20], [8, 38 + i * 20]]), 4)) }); nail(1330, 784)
    // on the floor, large: the crate behind, then sack, mouse and pumpkin
    at('box', 742, 1378, 1.24, 0, () => {
      each(4, i => at('root', -138 + i * 92, -190, 1, [-8, 4, -5, 7][i], () => { const q = [1, .86, 1.06, .9][i], T1 = t => t.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return `${x},${-54 + (y + 54) * q}` }).join(' '); r('G', LOBES(T1('-9,-54 -30,-76 -34,-104 -20,-128 0,-138 20,-128 34,-104 30,-76 9,-54'), .52), 5); ink(L(T1('0,-72 0,-116')), 4)
        bold(() => r('O', B('-34,-16 -28,-58 0,-68 28,-58 34,-16 24,36 -24,36')), 4); ink(L('-20,-34 0,-32'), 4); ink(L('6,-18 22,-20'), 4) }))
      bold(() => { each(3, j => r('B', Q(-214, -190 + j * 62, 428, 62))); for (const s of [-1, 1]) r('Y', Q(s * 192 - 22, -204, 44, 212)) }, 4)
      for (const s of [-1, 1]) each(3, j => dot(s * 192, -160 + j * 62, 5)); for (const [x, y] of [[-130, -166], [30, -150], [-60, -100], [60, -40]]) ink(L([[x, y], [x + 80, y + 4]]), 4) })
    at('flour', 314, 1462, 1.46, 0, () => { bold(() => { r('S', B('-130,0! -150,-110 -118,-220 -104,-254! -124,-300 -60,-316 0,-300 60,-316 124,-300 104,-254! 118,-220 150,-110 130,0! 0,14')) }, 4); r('G', B('-109,-264! 0,-246 109,-264! 114,-234! 0,-216 -114,-234!'), 5); ink(O('-56,-300 -48,-286 -54,-272'), 4); ink(O('40,-302 36,-286 44,-272'), 4); ink(L('0,-38 0,-150'), 6); for (const s of [-1, 1]) each(3, i => r('Y', PET(s * 2, -66 - i * 34, s > 0 ? -34 : -146, 4, 56, 28), 4)); r('Y', PET(0, -148, -90, 0, 46, 28), 4); ink(O('-112,-60 -98,-28 -62,-14'), 4); ink(O('112,-60 100,-32 76,-18'), 4) })
    at('crumb', 622, 1452, 1.06, 0, () => { bold(() => { r('Y', P('-50,0 44,0 44,-50 -50,-30')); r('Y', P('-50,-30 44,-50 20,-84 -30,-66')) }, 3); dot(-16, -16, 5); dot(16, -22, 6) })
    // the mouse from the side: one outline from the nose over the head to the rump, two ears that grow from the head, forepaw on the cheese, hind foot on the floor
    at('mouse3', 816, 1448, 1.24, 0, () => { bold(() => {
      r('P', B('-98,-88! -130,-114 -138,-152 -112,-172 -84,-158 -72,-106!'))
      r('P', B('-130,-58! -116,-84 -86,-108 -52,-114 -20,-120 14,-138 54,-130 86,-94 96,-44 84,0! -48,0! -54,-22 -70,-36! -104,-40'))
      r('P', B('-26,-110! 8,-138 6,-182 -32,-206 -74,-192 -90,-154 -74,-112! -50,-102'))
      r('P', B('-24,-26 -40,-45 -74,-41 -108,-38 -124,-24 -112,-8 -72,-5 -38,-6'))
      r('P', B('-10,6 -26,-8 -12,-24 26,-29 58,-22 68,-6 56,6 20,8')) }, 3)
      r('S', B('-46,-124! -20,-144 -22,-168 -40,-178 -58,-166 -64,-142! -60,-124'), 5)
      dot(-90, -80, 8, 9); dot(-129, -58, 8, 7); ink(O('-106,-60 -84,-58 -62,-62'), 4); ink(O('-104,-52 -84,-46 -64,-46'), 4)
      ink(O('18,-42 26,-70 54,-80 76,-62'), 4); ink(O('84,-2 76,16 40,24 0,20 -30,24'), 8) })
    at('gourd', 1150, 1460, 1.4, 0, () => { bold(() => { r('G', B('-18,-186! -24,-232 -54,-256! -14,-276! 18,-238 24,-186!')); r('O', B('-60,-196 -140,-186 -176,-110 -150,-20 -70,4 0,8 70,4 150,-20 176,-110 140,-186 60,-196 0,-186')) }, 4); r('O', B('0,-188 -56,-160 -70,-96 -50,-20 0,8 50,-20 70,-96 56,-160'), 5); ink(O('-94,-166 -126,-120 -122,-62 -100,-28'), 5); ink(O('94,-166 126,-120 122,-62 100,-28'), 5); r('G', B('22,-196! 40,-250 84,-258! 96,-232! 132,-226! 116,-190! 122,-160! 78,-166 50,-172'), 5); ink(O('44,-196 70,-210 98,-212'), 4) })
  })
}),
scene('artstudio', "Painter's Studio", () => {
  cam(700, 480, 1700); bg('M', 5)
  // the high window
  pen(5, () => { within(Q(66, -10, 568, 860), () => { r('K', Q(60, -10, 580, 860)); r('G', LOBES('60,640 60,560 150,500 250,520 330,560 430,500 540,520 640,470 660,640 660,1000 60,1000', .4)) }); at('cloud', 206, 300, 1, 0, () => r('S', LOBES('-96,34 -100,2 -62,-26 -8,-44 44,-24 92,4 88,34 28,42 -34,42', .42))); at('cloud', 490, 118, 1, 0, () => r('S', LOBES('-78,20 -66,-8 -20,-16 30,-42 76,-6 70,22 20,28 -30,28', .42)))
    r('B', plus(Q(36, -10, 628, 880), ...[0, 1].flatMap(i => [0, 1].map(j => hole(Q(70 + i * 290, 24 + j * 420, 270, 392), 205 + i * 290))))); r('B', Q(20, 846, 660, 40)) })
  // canvases on the wall
  pen(5, () => { r('B', Q(980, 60, 230, 280)); r('Y', Q(1008, 88, 174, 224)); at('v', 1095, 296, .9, 0, () => { for (const [a, b] of [[-44, -124], [42, -124], [0, -170]]) ink(L([[0, -50], [a, b]]), 5); for (const [a, b] of [[-46, -132], [46, -132], [0, -188]]) at('bloom', 0, 0, 1, 0, () => { r('R', ROUND(a, b, 21, 5), 4) }); r('U', VES('24,-70! 40,-36 26,0!', .2)) })
    r('O', Q(1256, 90, 200, 220)); r('S', Q(1284, 118, 144, 164)); r('G', B('1356,156 1382,170 1384,200 1400,236 1380,266 1356,270 1332,266 1312,236 1328,200 1330,170'), 5); ink(O('1356,156 1358,140 1368,130'), 6); at('pearleaf', 0, 0, 1, 0, () => r('G', PET(1360, 146, 8, 2, 58, 32, .5), 4)); ink(O('1334,232 1340,248 1352,256'), 4)
    r('Y', Q(1240, 372, 222, 268)); r('K', Q(1270, 402, 162, 208)); ink(O('1351,500 1354,560 1350,608'), 6); r('Y', PET(1352, 580, -24, 2, 58, 30), 4); r('G', PET(1352, 592, -152, 2, 60, 32), 4); r('O', ROUND(1351, 474, 42, 9), 5); at('eye', 0, 0, 1, 0, () => r('R', E(1351, 474, 18), 5)) })
  r('S', Q(-10, 1090, 1520, 420), 5); r('B', Q(-10, 1052, 1520, 40), 5); each(6, i => seg(4, [-640 + i * 560, 1500, 0], [-640 + i * 560, 1500, 1122]))
  // the easel
  at('easel', 548, 1410, 1.12, 0, () => {
    r('B', P('-14,-760 20,-760 104,-44 66,-44'), 5)
    bold(() => {
      for (const s of [-1, 1]) r('O', P([[s * 4, -1010], [s * 56, -1010], [s * 262, 0], [s * 218, 0]])); r('O', P('-24,-1080 24,-1080 24,-240 -24,-240')); r('O', Q(-222, -196, 444, 36))
      r('S', Q(-310, -880, 620, 540)); r('B', P('-350,-340 350,-340 350,-288 -350,-288')); r('B', RR(-70, -920, 140, 58, 10))
    }, 5)
    const pic = Q(-280, -850, 560, 480); within(pic, () => { r('Y', Q(-290, -860, 580, 260)); r('M', P('-290,-600 -200,-730 -130,-660 -20,-790 90,-650 160,-710 290,-600')); r('U', Q(-290, -604, 580, 240)); r('G', LOBES('-290,-590 -290,-640 -220,-660 -160,-630 -120,-600 -200,-580', .4)); at('shore', 0, 0, 1, 0, () => r('S', B('-300,-600! -230,-596 -150,-598 -104,-586! -84,-572 -104,-558! -180,-548 -300,-550!'))); r('G', B('60,-370! 120,-430 200,-440 290,-480! 290,-360!')); r('G', B('-290,-440! -200,-420 -120,-360! -290,-360!')) }); ink(pic, 6)
    r('O', E(180, -780, 34), 5); at('boat', 10, -470, 1, 0, () => { r('S', B('13,-190! 70,-120 90,-36! 13,-36!'), 5); r('R', B('-13,-164! -36,-90 -78,-36! -13,-36!'), 5); r('B', B('-94,-26! 96,-26! 66,14! -60,14!'), 5); at('mast', 0, 0, 1, 0, () => r('B', Q(-13, -208, 26, 180), 5)) }); for (const [x, y, w] of [[-190, -520, 50], [170, -540, 44], [190, -480, 40], [-60, -420, 50]]) ink(O([[x - w, y], [x - w / 2, y - 7], [x, y], [x + w / 2, y - 7], [x + w, y]]), 4)
    at('ledge', 0, 0, 1, 0, () => r('B', P('-334,-374 334,-374 350,-340 -350,-340'), 5))
    for (const [x, c] of [[-290, 'R'], [-180, 'U']]) bit(c, RR(x, -386, 88, 36, 12), 5); ink(L('60,-357 230,-357'), 10)
  })
  // the stool with palette, jar and tubes
  at('stool', 1220, 1430, 1.08, 0, () => {
    bold(() => { r('B', P('-60,-350 -20,-350 -40,0 -84,0')); for (const s of [-1, 1]) r('O', P([[s * 110, -360], [s * 150, -360], [s * 196, 0], [s * 150, 0]])); r('O', Q(-154, -150, 308, 34)); r('O', B('-206,-356 -150,-316 0,-302 150,-316 206,-356! 206,-388! -206,-388!')); r('O', E(0, -388, 206, 58)) }, 5)
    at('jar', -100, -392, 1.06, 0, () => { for (const [a, l, w, c, v, u = 0] of [[-113, 292, 19, 'R', 0], [-95, 350, 19, 'O', 1], [-77, 312, 18, 'U', 2], [-46, 336, 19, 'G', 0, -66]]) { at('grip', u, -10, 1, a, () => r('B', P([[40, -14], [l - 104, -14], [l - 104, 14], [40, 14]]))); const p = pol(u, -10, l - 100, a), q = sh => move2(sh, p[0], p[1], a); bit(c, q(v === 1 ? B(`26,${-w}! 66,${-w - 5}! 74,0 66,${w + 5}! 26,${w}!`) : B(`26,${-w}! 44,${-w - 5} 66,${-w * .7} 88,0! 66,${w * .7} 44,${w + 5} 26,${w}!`)), 5); bit('Y', q(P(`-12,-16 26,${-w} 26,${w} -12,16`)), 5) } bold(() => r('K', VES('54,-120! 56,-60 50,0!', .18)), 3); ink(O('-42,-84 0,-74 42,-84'), 4) })
    bold(() => r('S', B('-50,-396 -24,-448 36,-476 96,-460 152,-472 214,-442 232,-394 190,-350 100,-334 0,-338')), 3); at('hole', 0, 0, 1, 0, () => r('O', E(176, -398, 26, 17), 5)); for (const [x, y, c] of [[2, -400, 'R'], [52, -432, 'Y'], [106, -424, 'G'], [54, -374, 'U']]) at('dab', 0, 0, 1, 0, () => r(c, ROUND(x, y, 17, 5, .5), 4))
  })
  // a pot of paint and a rag on the floor
  at('tin', 128, 1440, 1.1, 0, () => { bold(() => at('bail', 0, 0, 1, 0, () => r('Y', B('-94,-140! -96,-212 -58,-268 0,-286 58,-268 96,-212 94,-140! 66,-140! 68,-206 40,-246 0,-258 -40,-246 -68,-206 -66,-140!'))), 2); bold(() => r('K', VES('92,-150! 88,0!', .2)), 4); r('R', B('-78,-150! -60,-162 0,-167 60,-162 78,-150! 66,-141 40,-136! 40,-104 34,-72 22,-62 8,-74 4,-102 -6,-110 -14,-96 -14,-46 -26,-32 -42,-36 -48,-56 -48,-92 -58,-112 -70,-124 -72,-142!'), 5) })
  for (const [x, y, a, c] of [[500, 1426, -12, 'R'], [850, 1424, 12, 'Y']]) at('tube', x, y, 1, a, () => { bold(() => { r(c, B('-96,-34! -92,0 -96,34! 30,26 62,12! 62,-12! 30,-26')); r('S', Q(62, -16, 34, 32)) }, 3); ink(L('-76,-18 -76,18'), 5); ink(L('-40,-12 14,-10'), 4); ink(L('-40,8 14,8'), 4) })
}),
scene('livingroom', 'Lamplight and Sofa', () => {
  cam(750, 520, 1700); bg('Y', 5)
  // striped paper: a broad and a narrow band by turns
  each(8, i => r('S', Q(-61 + i * 196, -10, 98, 1070), 4))
  r('B', Q(-10, 1050, 1520, 46), 5); r('S', Q(-10, 1096, 1520, 414), 5)
  // a large landscape and two small pictures beside it
  pen(5, () => {
    const V0 = [446, 91, 442, 328]; r('B', Q(404, 49, 526, 412)); r('K', Q(...V0)); r('S', E(770, 180, 48)); within(Q(...V0), () => { r('L', P('440,330 590,160 690,262 770,206 900,330 900,360 440,360')); r('G', B('430,330! 560,282 700,330 900,290! 900,430! 430,430!')); r('U', B('640,430! 600,380 690,352 660,318! 684,318! 744,356 690,388 760,430!')); }); at('fir', 520, 392, .62, 0, () => r('U', B('0,-210! 34,-140! 20,-140! 52,-80! 30,-80! 70,-10! -70,-10! -30,-80! -52,-80! -20,-140! -34,-140!'))); ink(Q(...V0), 5)
    r('O', Q(972, 49, 232, 190)); r('S', Q(1000, 77, 176, 134)); for (const [x, y] of [[1050, 128], [1126, 122]]) { const s = ROUND(x, y, 25, 6); bit('R', s, 4); dot(x, y, 3) } ink(O('1088,206 1080,176 1056,154'), 5); ink(O('1088,206 1096,172 1120,150'), 5); at('leaves', 0, 0, 1, 0, () => { r('G', PET(1088, 194, -14, 4, 62, 31, .5), 4); r('G', PET(1088, 194, -166, 4, 62, 31, .5), 4) })
    r('O', Q(972, 297, 232, 190)); r('K', Q(1000, 325, 176, 134)); at('boat', 1088, 428, 1, 0, () => { r('U', P('-88,2 88,2 88,31 -88,31'), 5); bit('R', P('-6,-94 -6,-18 -56,-18'), 5); bit('Y', P('8,-84 8,-18 50,-18'), 5); bit('B', B('-66,-14! 66,-14! 42,21! -44,21!'), 5) })
  })
  // the lamp beside the sofa
  at('lamp', 86, 1240, [1, 1.12], 0, () => { bold(() => { slab('B', 'B', 0, -20, 96, 25, 15); r('B', Q(-19, -690, 38, 660)); r('O', VES('30,-74! 33,-50 42,-24!', .2)); r('O', B('-86,-960! 86,-960! 100,-850 146,-690! 0,-664 -146,-690! -100,-850')) }, 5); each(5, i => ink(O([[-60 + i * 30, -946], [-74 + i * 37, -840], [-104 + i * 52, -690 + [8, 16, 20, 16, 8][i]]]), 4)); ink(L('60,-672 60,-610'), 4); dot(60, -602, 8) })
  // the sofa
  at('sofa', 768, 1262, [1.1, 1.02], 0, () => {
    bold(() => {
      for (const s of [-1, 1]) r('B', B(`${s * 380},-60! ${s * 440},-60! ${s * 430},-20 ${s * 424},10! ${s * 392},10!`))
      r('K', B('-420,-300! -430,-470 -390,-540 -250,-566 -100,-560 0,-590 100,-560 250,-566 390,-540 430,-470 420,-300!'))
      r('K', Q(-420, -170, 840, 122))
      for (const s of [-1, 1]) { r('K', B(`0,-240! 0,-466! ${s * 24},-488 ${s * 190},-496 ${s * 360},-480 ${s * 376},-440 ${s * 370},-240!`)); r('K', B(`0,-280! ${s * 24},-298 ${s * 190},-302 ${s * 360},-296 ${s * 384},-270 ${s * 384},-190 ${s * 366},-168 ${s * 190},-164 ${s * 24},-166 0,-182!`)) }
      for (const s of [-1, 1]) r('K', B([[366, -44], [364, -260], [348, -330], [370, -392], [430, -414], [494, -390], [512, -330], [488, -270], [482, -44]].map((p, i) => `${s * p[0]},${p[1]}${i % 8 ? '' : '!'}`).join(' ')))
    }, 5)
    for (const s of [-1, 1]) { ink(O([[s * 390, -326], [s * 408, -366], [s * 446, -374], [s * 474, -346], [s * 462, -312], [s * 432, -308], [s * 424, -334]]), 5); ink(O([[s * 392, -90], [s * 396, -200], [s * 388, -260]]), 4); ink(O([[s * 460, -90], [s * 458, -200], [s * 466, -254]]), 4); ink(O([[s * 14, -252], [s * 190, -246], [s * (s > 0 ? 330 : 372), -252]]), 4) } each(6, i => ink(L([[-326 + i * 76, -146], [-326 + i * 76, -66]]), 4))
    pillow(-262, -366, 200, 186, -10, 'R', () => { at('gem', 0, 0, 1, 0, () => { r('S', NG(0, 0, 32, 4), 5); r('O', NG(0, 0, 16, 4), 4) }); for (const [x, y] of [[-34, -32], [34, -32], [-34, 32], [34, 32]]) dot(x, y, 4) }); pillow(-118, -350, 160, 150, 9, 'Y', () => at('band', 0, 0, 1, 0, () => each(2, i => r('R', Q(-33 + i * 42, -60, 24, 120), 4))))
    // the throw: gathered over the back, spread on the seat, then broken over the cushion's edge
    const back = B('158,-562! 210,-588 288,-592 340,-558! 342,-480 334,-390 346,-302! 250,-292 138,-302! 152,-390 158,-480'), seat = B('138,-302! 250,-292 346,-302! 356,-280 360,-250! 240,-236 112,-248! 120,-278'), hem = '102,-150 168,-142 236,-149 300,-142 360,-154', drop = B('112,-248! 240,-236 360,-250! 366,-200 360,-154! 300,-142 236,-149 168,-142 102,-150! 104,-196')
    bold(() => { r('P', back); r('Y', seat); r('P', drop) }, 4)
    within(back, () => { r('Y', B('150,-448! 250,-436 350,-448! 350,-410! 250,-398 150,-410!'), 5); r('Y', B('130,-374! 250,-364 360,-374! 360,-340! 250,-330 130,-340!'), 5) }); ink(back, 6)
    within(drop, () => r('Y', B('80,-200! 150,-188 220,-190! 296,-188 380,-200! 380,-120! 80,-120!'), 5)); ink(drop, 6)
    // the fringe: one band of tassels under the hem, with short lines between them that stop before both edges
    at('fringe', 0, 0, 1, 0, () => bold(() => r('S', [...O(hem), ...Array.from({ length: 9 }, (_, i) => { const { p: [x, y] } = along(hem, 1 - i / 9), { p: [u, v] } = along(hem, 1 - (i + 1) / 9); return [['L', x, y + 48], ['C', x - 4, y + 58, u + 4, v + 58, u, v + 48]] }).flat(), ['Z']], 5), 2))
    each(8, i => { const { p: [x, y] } = along(hem, (i + 1) / 9); ink(L([[x, y + 48], [x, y + 18]]), 5) })
    for (const t of ['204,-578 190,-530 196,-458', '252,-582 254,-530 248,-456', '300,-576 310,-530 302,-458', '196,-290 180,-272 172,-256', '300,-292 308,-274 312,-260']) ink(O(t), 4)
  })
  // rug and coffee table
  // a rug of broad oval rings; the table stands inside them, so that every ring runs round its legs (one coil is out of sight; it keeps the count)
  { // even stitches that follow the oval
    const stitch = (a, b, n) => { const q = Array.from({ length: 721 }, (_, i) => { const [u, v] = pol(0, 0, 1, i / 2); return [770 + a * u, 1374 + b * v] }), s = [0]; for (let i = 1; i < 721; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const at1 = d => q[s.findIndex(v => v >= Math.min(d, s[720]))]; each(n, i => ink(O([0, .5, 1].map(k => at1(s[720] * (i + k * .62) / n))), 4)) }
    r('U', E(770, 1374, 670, 104), 5); r('Y', E(770, 1374, 594, 82), 4); r('R', Q(-900, 0, 9, 9)); r('S', E(770, 1374, 512, 60), 4); r('R', E(770, 1378, 230, 27), 4); stitch(270, 42, 28) }
  at('table', 0, 12, 1, 0, () => { bold(() => { for (const x of [494, 1066]) face('B', [x - 24, 1300, 330], [x + 24, 1300, 330], [x + 19, 1482, 330], [x - 19, 1482, 330]); for (const x of [440, 1120]) face('B', [x - 24, 1300, 110], [x + 24, 1300, 110], [x + 17, 1438, 110], [x - 17, 1438, 110]); box(780, 1318, 220, 760, 36, 290, ['B', 'B', 'O']) }, 5) })
  // two books in the table's own perspective, their covers seen from above
  at('books', 0, 12, 1, 0, () => { let a, b; bold(() => { a = box(842, 1282, 205, 268, 34, 230, ['G', 'S', 'G'], 7) }, 3); ink(L([a.front(14, 9), a.front(14, 26)]), 4); ink(L([a.front(254, 9), a.front(254, 26)]), 4)
    bold(() => { b = box(826, 1248, 205, 206, 32, 160, ['R', 'S', 'R'], -9) }, 3); ink(L([b.front(14, 8), b.front(14, 24)]), 4); ink(L([b.front(192, 8), b.front(192, 24)]), 4)
    ink(P([b.top(103, 50), b.top(136, 80), b.top(103, 110), b.top(70, 80)]), 2, true) })
  at('bowl', ...V(566, 1294, 200), .86, 0, () => { bold(() => { r('R', APPLE(-62, -92, 40)); r('R', APPLE(60, -90, 40)); r('G', APPLE(2, -108, 42)); r('U', VES('128,-82! 108,-26 52,0!', .12)) }, 3); for (const [x, y] of [[-62, -122], [60, -120], [2, -140]]) ink(O([[x, y], [x + 2, y - 12], [x + 10, y - 22]]), 6); ink(O('-94,-50 0,-34 94,-50'), 4) })
  // the plant on the right
  at('fig', 1436, 1362, .96, 0, () => {
    bold(() => { vessel('O', '100,-190! 90,-90 68,0!', .3, 'O'); at('soil', 0, 0, 1, 0, () => r('B', E(0, -190, 86, 25), 5)) }, 4); ink(O('-76,-128 0,-108 76,-128'), 4); ink(O('-60,-60 0,-44 60,-60'), 4)
    // broad leaves that rise from the soil and bend outwards, the far ones first
    const w = [9, 20, 38, 46, 34, 3]
    at('fronds', 0, 0, 1, 0, () => bold(() => { for (const [c, t, k] of [['G', '4,-190 0,-380 -14,-540 -4,-660 24,-760', 1], ['G', '-22,-190 -34,-380 -60,-540 -98,-640 -136,-696', 1], ['G', '24,-190 50,-350 90,-470 160,-560', 1], ['G', '-30,-190 -34,-290 -44,-390 -62,-470', .82], ['G', '4,-186 12,-290 6,-400 -14,-500', .9], ['G', '36,-186 50,-270 84,-340 150,-390', .84]]) { r(c, T(t, w.map(q => q * k), 0, 1, false)); ink(O([.14, .34, .54, .74, .88].map(u => along(t, u).p)), 5) } }, 2))
    ink(O('-86,-190 0,-164 86,-190'), 5) })
}),
scene('bunkbeds', 'Blanket Fort', () => {
  bg('K', 5)
  // the room behind: window with a moon, a shelf
  pen(5, () => { within(Q(560, 40, 380, 330), () => { r('U', Q(550, 30, 400, 350)); r('Y', W((u, v) => [742 + u * .74 + v * .3, 158 - u * .3 + v * .74], [['M', 30, -95], ['C', -122, -118, -122, 118, 30, 95], ['C', -42, 52, -42, -52, 30, -95], ['Z']])); r('Y', STAR(866, 120, 38)); r('Y', STAR(622, 270, 36)); r('Y', STAR(850, 290, 34)) }); r('B', plus(Q(526, 6, 448, 398), hole(Q(560, 40, 380, 330), 750))) 
    for (const s of [-1, 1]) at('drape', 750 + s * 250, 0, [s, 1], 0, () => { r('P', B('-60,-20! 70,-20! 84,200 74,430! 40,440 0,430 -30,442! -10,300 -40,140')); ink(O('-14,0 14,200 6,410'), 4); ink(O('34,0 44,200 40,410'), 4) }) })
  for (const [x, y, q, a] of [[50, 52, 18, 0], [142, 112, 14, 20], [214, 38, 15, -14], [304, 104, 18, 10], [364, 34, 13, 0], [386, 232, 15, 24], [18, 176, 12, 10], [1130, 74, 18, -8], [1124, 262, 14, 12], [1206, 30, 13, 16], [1268, 116, 16, 0], [1352, 48, 18, 14], [1436, 118, 13, -10], [1470, 38, 15, 6]]) ink(STAR(x, y, q * .9, 5, .5, a - 90), 2, true)
  r('O', Q(-10, 1180, 1520, 330), 5); each(6, i => ink(L([[i * 300 + 20, 1180], [750 + (i * 300 + 20 - 750) * 1.7, 1510]]), 4))
  r('P', E(750, 1330, 720, 120), 5)
  // the chairs that carry it
  for (const s of [-1, 1]) at('chair', 750 + s * 540, 1330, [s, 1], 0, () => bold(() => {
    r('B', B('-90,-1072! -40,-1108 60,-1108 110,-1072! 110,-1020! 60,-1048 -40,-1048 -90,-1020!'))
    for (const x of [-110, 131]) r('B', B(`${x + 23},-1086! ${x + 16},-1100! ${x + 26},-1122 ${x},-1148 ${x - 26},-1122 ${x - 16},-1100! ${x - 23},-1086! ${x - 23},0! ${x + 23},0!`)) }, 4))
  for (const s of [-1, 1]) at('slats', 750 + s * 540, 1330, [s, 1], 0, () => { for (const [x, y] of [[-44, 1040], [10, 1047], [64, 1040]]) r('O', B(`${x - 16},${-y}! ${x + 16},${-y}! ${x + 16},-890! ${x - 16},-890!`), 5) })
  // the inside
  r('U', P('250,570 1250,570 1290,1310 210,1310'), 5)
  within(P('300,520 1200,520 1290,1310 210,1310'), () => { r('K', B('470,470! 1030,470! 1130,1010! 370,1010!'), 4); for (const t of ['646,700 640,750 626,800', '596,790 586,830 570,866', '868,700 876,740 890,776']) ink(O(t), 4) })
  r('G', B('240,1200! 420,1140 1080,1140 1260,1200! 1290,1312! 1000,1330 500,1330 210,1312!'), 5)
  // cushions, the bear and the rabbit with their book
  pillow(452, 1140, 210, 230, -14, 'R', () => each(2, i => ink(L([[-60, -16 + i * 32], [60, -16 + i * 32]]), 4))); pillow(1046, 1140, 210, 230, 14, 'K', () => each(2, i => ink(L([[-16 + i * 32, -60], [-16 + i * 32, 60]]), 4)))
  // a paper lantern on a cord from the ridge
  at('lantern', 0, -16, 1, 0, () => { ink(L('750,600 750,690'), 5); r('Y', B('728,692! 772,692! 812,722 820,752 812,782 772,812! 728,812! 688,782 680,752 688,722')); ink(L('728,692 772,692'), 9); ink(L('728,812 772,812'), 9); for (const s of [-1, 1]) ink(O([[750 + s * 12, 694], [750 + s * 28, 752], [750 + s * 12, 810]]), 4) })
  // A bear and a rabbit side by side: round bellies, short legs that come towards us and end in the soles, the book on their inner legs.
  // Each has one paw on its belly and the other on the page.
  const seated = (x, m, c, c2, foot) => at('body', x, 1322, [m, 1], 0, () => {
    bold(() => r(c, SYM('0,-262 62,-250 92,-196 110,-120 104,-40 70,2 0,8')), 3); r(c2, E(-6, -96, 66, 72), 5)
    for (const s of [-1, 1]) { const leg = T([[s * 48, -44], [s * 76, -24], [s * 98, 6]], [38, 42, 36]); ink(leg, 12); r(c, leg)
      const sole = E(s * 104, 26, 50, 58, s * -8); ink(sole, 11); r(c, sole); at('sole', s * 104, 26, 1, s * 8, () => { if (foot) { bit(c2, E(0, 26, 21, 20), 4); for (const [u, v] of [[-25, -24], [0, -36], [25, -24]]) dot(u, v, 6, 8) } else { bit(c2, E(0, 26, 25, 19), 4); for (const [u, v] of [[-26, -22], [0, -36], [26, -22]]) dot(u, v, 7, 8) } }) } })
  const outer = (x, m, c) => at('outer', x, 1322, [m, 1], 0, () => { bold(() => r(c, T([[-66, -236], [-104, -190], [-116, -138], [-86, -104], [-44, -104]], [27, 30, 30, 27, 26])), 3); ink(O('-36,-112 -26,-113 -20,-112'), 4); ink(O('-36,-97 -26,-96 -20,-96'), 4) })
  const inner = (x, m, c) => at('inner', x, 1322, [m, 1], 0, () => { bold(() => r(c, T([[62, -236], [92, -196], [106, -160], [118, -122]], [27, 29, 28, 27])), 3); ink(L('112,-112 114,-98'), 4); ink(L('126,-114 129,-101'), 4) })
  seated(576, 1, 'B', 'S', false); seated(914, -1, 'S', 'P', true)
  at('tale', 745, 1296, .84, 0, () => { bold(() => { r('R', B('0,8! -60,-14 -146,0! -150,-130! -60,-152 0,-128! 60,-152 150,-130! 146,0! 60,-14')) }, 3); ink(L('0,-128 0,8'), 6); at('mark', 0, 0, 1, 0, () => r('Y', STAR(-88, -46, 35), 5)); for (const y of [-74, -52, -30]) ink(L([[36, y], [116, y + 6]]), 5) })
  outer(576, 1, 'B'); outer(914, -1, 'S'); inner(576, 1, 'B'); inner(914, -1, 'S')
  at('bearhead', 582, 1098, 1.02, 9, () => { bold(() => { for (const s of [-1, 1]) { bit('B', E(s * 94, -158, 49), 9); at('inear', 0, 0, 1, 0, () => r('S', E(s * 102, -166, 20), 5)) } r('B', B('0,-176 -74,-160 -104,-92 -86,-24 0,0 86,-24 104,-92 74,-160')) }, 3)
    at('face', 10, 6, 1, 0, () => { r('S', E(0, -56, 46, 38), 5); ink(B('-16,-78! 16,-78! 6,-62 -6,-62'), 3, true); ink(O('0,-62 0,-44'), 5); ink(O('-20,-42 0,-35 20,-42'), 5); for (const s of [-1, 1]) { dot(s * 42, -94, 8, 9) } }) })
  at('harehead', 910, 1100, 1, -8, () => { bold(() => { for (const [s, a] of [[-1, -8], [1, 10]]) at('ear', s * 34, -128, 1, a, () => { r('S', B('-24,0! -40,-80 -26,-146 0,-162 26,-146 40,-80 24,0!')); r('P', B('-8,-24 -16,-80 0,-128 16,-80 8,-24 0,-16'), 5) }); r('S', B('0,-160 -62,-146 -90,-86 -74,-22 0,0 74,-22 90,-86 62,-146')) }, 3)
    at('face', -8, 5, 1, 0, () => { for (const s of [-1, 1]) { dot(s * 38, -90, 8, 9) } for (const s of [-1, 1]) { bit('P', E(s * 66, -66, 17, 15), 4) }
    bit('P', E(0, -38, 48, 32), 4); ink(B('-14,-60! 0,-65 14,-60! 0,-46!'), 3, true); ink(L('0,-46 0,-34'), 5); ink(O('-17,-30 -8,-25 0,-34 8,-25 17,-30'), 5); }) })
  // the blankets
  bold(() => {
    r('U', B('140,420! 300,436 500,500 748,512! 640,640 520,780 440,960 376,1130 392,1330! 340,1350 260,1324 170,1352 60,1330! 96,1100 110,800 120,600'))
    r('G', B('1360,420! 1200,436 1000,500 752,512! 860,640 980,780 1060,960 1124,1130 1108,1330! 1160,1350 1240,1324 1330,1352 1440,1330! 1404,1100 1390,800 1380,600'))
    r('R', B('130,420! 300,432 500,492 750,506 1000,492 1200,432 1370,420! 1376,470! 1350,520 1300,494! 1260,560 1200,520! 1150,590 1090,550! 1030,620 960,572! 900,636 830,584! 750,650 670,584! 600,636 540,572! 470,620 410,550! 350,590 300,520! 240,560 200,494! 150,520 124,470!'))
  }, 5)
  at('stars', 0, 0, 1, 0, () => { for (const [x, y] of [[172, 740], [288, 800], [402, 860], [164, 1000], [280, 1120]]) r('Y', STAR(x, y, 34), 4) })
  for (const t of ['240,600 230,900 220,1290', '350,640 330,900 320,1290']) ink(O(t), 4)
  // the plaid: closed bands from edge to edge that dip and turn with the folds
  { const cloth = B('1360,420! 1200,436 1000,500 752,512! 860,640 980,780 1060,960 1124,1130 1108,1330! 1160,1350 1240,1324 1330,1352 1440,1330! 1404,1100 1390,800 1380,600'), f1 = y => 1160 + 40 * Math.sin(Math.PI * Math.min(1, (y - 620) / 560) * .8), f2 = y => 1290 + (y - 580) * .042
    const wave = y => { const a = f1(y), b = f2(y); return [['M', 900, y - 6], ['C', 980, y + 22, a - 60, y + 22, a, y], ['C', a + 30, y + 26, b - 30, y + 26, b, y], ['C', b + 40, y + 24, b + 90, y + 18, 1470, y - 4]] }, back = y => { const a = f1(y), b = f2(y); return [['L', 1470, y - 4], ['C', b + 90, y + 18, b + 40, y + 24, b, y], ['C', b - 30, y + 26, a + 30, y + 26, a, y], ['C', a - 60, y + 22, 980, y + 22, 900, y - 6], ['Z']] }
    within(cloth, () => { for (const y of [690, 850, 1010, 1170]) { r('Y', [...wave(y), ...back(y + 62)], 5) } }) }
  for (const t of ['1164,630 1168,652 1170,674', '1292,600 1295,634 1296,668', '1190,798 1194,816 1196,834', '1300,800 1302,818 1302,836', '1198,958 1199,976 1199,994', '1306,960 1308,978 1308,996', '1198,1118 1196,1136 1195,1154', '1312,1120 1313,1138 1314,1156', '1190,1278 1187,1294 1184,1308', '1318,1278 1320,1294 1322,1310']) ink(O(t), 5)
  // pegs hold it to the chairs
  for (const x of [198, 1302]) bit('Y', RR(x - 19, 384, 38, 82, 9), 6)
  // a flower in every scallop of the edging
  for (const [x, y] of [[242, 500], [352, 530], [472, 556], [604, 572], [750, 582], [896, 572], [1028, 556], [1148, 530], [1258, 500]]) at('edging', 0, 0, 1, 0, () => { r('Y', ROUND(x, y - 2, 22, 5, .62, -90), 4) })
  // in front: blocks and a ball
  at('blocks', 180, 1470, 1, 0, () => { bold(() => { r('Y', Q(-90, -92, 92, 92)); r('R', Q(2, -92, 92, 92)); r('G', move2(Q(-46, -92, 92, 92), 0, -92, 4)) }, 4); at('mark', 0, 0, 1, 0, () => { r('R', ROUND(-44, -46, 20, 5), 4); r('Y', STAR(48, -44, 36), 4); r('P', NG(-4, -132, 36, 3), 4) }) })
  at('ball', 1330, 1402, 1, 0, () => { bold(() => r('U', E(0, 0, 76)), 4); r('Y', B('-40,-64! 0,-20 10,40 -10,75! 24,72! 44,30 30,-30 0,-76!'), 5) })
}),
scene('laundryday', 'Laundry Day', () => {
  cam(980, 380, 1700); bg('S', 5); r('S', Q(-10, 700, 1520, 440), 5); r('U', Q(-10, 670, 1520, 36), 5)
  // tiles behind the machine
  pen(4, () => { each(4, j => each(11, i => (i + j) % 2 && r('K', Q(-10 + i * 140, 706 + j * 104, 140, 104)))); each(4, j => each(11, i => (i + j) % 2 && !(i === 7 && j === 2) && spark(60 + i * 140, 758 + j * 104, 1.2))) })
  r('O', Q(-10, 1130, 1520, 380), 5); each(4, i => seg(4, [-760 + i * 900, 1500, 0], [-760 + i * 900, 1500, 1200])); r('B', Q(-10, 1096, 1520, 36), 5)
  // the line with the washing
  const rope = '-20,84 300,132 750,156 1200,132 1520,84', at1 = x => { let u = .5, a = 0, b = 1; each(24, () => { u = (a + b) / 2; if (along(rope, u).p[0] < x) a = u; else b = u }); return along(rope, u).p[1] }
  const peg = x => { const y = at1(x); bit('B', RR(x - 18, y - 32, 36, 70, 9), 5) }
  ink(O(rope), 8)
  at('shirt', 238, at1(238) - 18, [1, 1], 6, () => { bold(() => { r('U', B('-120,6! -40,14! 40,14! 120,6! 206,96! 142,150! 112,116! 118,360! 0,372 -118,360! -112,116! -142,150! -206,96!')) }, 4); at('sleeve', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r('U', B(`${s * 120},6! ${s * 206},96! ${s * 142},150! ${s * 112},116! ${s * 106},60`), 5) }); r('S', P('-44,12 0,66 -30,92 -70,10'), 5); r('S', P('44,12 0,66 30,92 70,10'), 5); ink(L('0,66 0,374'), 5); each(3, i => dot(20, 130 + i * 76, 8)); r('K', B('-86,150! -30,150! -30,210 -58,226 -86,210!'), 5); for (const t of ['72,200 62,270 74,344', '-60,260 -68,300 -60,350', '-84,28 -70,60 -66,96', '-166,72 -150,96 -146,120', '166,72 150,96 146,120']) ink(O(t), 4) })
  at('socks', 0, 0, 1, 0, () => { for (const [x, c, a] of [[544, 'R', -3], [660, 'R', 4]]) at('sock', x, at1(x) - 10, 1, a, () => { bold(() => r(c, B('-34,0! 34,0! 32,110 40,140 84,166 92,196 70,218 10,206 -30,170 -36,120')), 3); r('K', B('-34,0! 34,0! 34,74! -34,74!'), 5); ink(O('-32,132 -4,136 10,160 4,196'), 4); ink(L('-16,94 14,94'), 5); ink(L('-16,110 14,110'), 5) }) })
  at('dress', 962, at1(962) - 12, 1.32, -1, () => { bold(() => { r('P', B('-70,0! -34,0! -26,50 0,66 26,50 34,0! 70,0! 74,60 98,96! 72,130 60,186! 138,350! 102,366 70,350! 36,368 0,352! -36,368 -70,350! -102,366 -138,350! -60,186! -72,130 -98,96! -74,60')); }, 4); r('R', B('-62,176! 0,190 62,176! 66,208! 0,222 -66,208!'), 5)
    for (const t of ['-44,268 -36,250 -30,234', '1,284 1,262 0,240', '44,268 36,250 30,234', '-50,14 -46,50 -58,84', '50,14 46,50 58,84', '-40,166 -36,146 -44,120', '40,166 36,146 44,120']) ink(O(t), 4)
    for (const [x, y] of [[-81, 316], [-27, 322], [27, 322], [81, 316], [0, 118]]) at('bloom', 0, 0, 1, 0, () => { r('Y', ROUND(x, y, 19, 5, .62, -90), 4); dot(x, y, 3) }) })
  at('towel', 1286, at1(1286) - 14, [1.04, 1.2], -5, () => { bold(() => r('Y', B('-120,0! 0,8 120,-4! 122,300! 0,312 -120,304!')), 4); for (const y of [226, 262]) ink(O([[-104, y + 2], [0, y + 8], [106, y - 2]]), 5); each(11, i => { const x = -110 + i * 22.2, y = 312 - (x > 0 ? 12 : 8) * (x / 121) ** 2; ink(L([[x, y], [x - 2, y + 28]]), 4) }); ink(O('-50,20 -60,110 -52,200'), 4); ink(O('60,14 52,100 62,196'), 4) })
  ;[122, 350, 544, 660, 893, 1031, 1166, 1402].forEach(peg)
  // the washing machine, straight from the front
  cam(400, 380, 1700)
  at('machine', -64, -180, 1.16, 0, () => { bold(() => {
    const m = box(400, 1390, 260, 600, 640, 420, ['E', 'E', 'E']); r('S', W(m.front, Q(0, 0, 600, 110)), 5); r('K', W(m.front, RR(24, 24, 190, 62, 10)), 5); r('U', W(m.front, RR(400, 24, 172, 62, 10)), 5)
    for (const u of [270, 340]) { const [x, y] = m.front(u, 55); r('Y', E(x, y, 26), 5); ink(L([[x + 8, y - 12], [x + 14, y - 21]]), 5) }
    { const [x, y] = m.front(300, 366); r('U', E(x, y, 212), 6); r('S', E(x, y, 172), 5); const g = E(x, y, 140); within(g, () => { r('K', E(x, y, 141)); r('U', B(`${x - 150},${y + 10}! ${x - 90},${y - 16} ${x - 30},${y + 14} ${x + 40},${y - 14} ${x + 100},${y + 10} ${x + 150},${y - 10}! ${x + 150},${y + 150}! ${x - 150},${y + 150}!`)); at('wash', x, y, 1, 0, () => { const lay = sh => move2(sh, -42, 24, -14); r('Y', lay(B('-32,-46! 32,-46! 50,-36! 80,0! 54,26! 40,12! 46,66! 28,78 8,68 -12,80 -30,70 -48,76! -40,12! -54,26! -80,0! -50,-36!')), 5); at('neck', 0, 0, 1, 0, () => r('O', lay(B('-32,-46! 32,-46! 22,-16 0,-4 -22,-16')), 5)); each(3, i => { const p = pol(-42, 24, 14 + i * 20, 76); dot(p[0], p[1], 5) }); r('R', B('64,-60! 110,-48! 102,2 108,34 92,64 60,74 44,58 52,38 66,22 68,-10!'), 5); ink(O('100,30 82,28 72,46'), 4) }) }); ink(g, 6); for (const [u, v, q] of [[-74, -64, 17], [-24, -90, 21], [30, -64, 18]]) at('foam', 0, 0, 1, 0, () => r('S', E(x + u, y + v, q), 4)); ink(ARC(x, y, 118, 292, 318), 5); r('Y', RR(x + 146, y - 30, 40, 66, 10), 5) }
    const p = m.front(300, 606); ink(L([[p[0] - 220, p[1]], [p[0] + 220, p[1]]]), 4)
  }, 5)
  // soap on top
  at('soap', ...V(458, 750, 250), .7, 0, () => { bold(() => { r('O', plus(B('-78,0! -84,-120 -58,-166! 30,-166! 80,-156 98,-116 90,-50 84,0!'), hole(E(44, -108, 23, 32), 44))); r('Y', Q(-46, -204, 56, 44)) }, 3); r('S', E(-28, -62, 40, 38), 4); ink(STAR(-28, -61, 17), 2, true) })
  at('box', ...V(608, 750, 250), .74, 0, () => { bold(() => { r('R', Q(-60, -170, 120, 170)); r('R', P('-60,-170 -44,-196 76,-196 60,-170')); }, 3); r('Y', STAR(0, -84, 50, 10, .7), 4) }) })
  // the full basket
  at('basket', 1064, 1456, 1.4, 0, () => {
    // the heap: a sheet, a towel, and a shirt on top with its collar open
    bold(() => { r('O', B('-196,-200! -216,-262 -176,-312 -120,-322 -84,-356 -10,-360 40,-330 60,-200!')); r('Y', B('0,-200! 6,-300 46,-346 104,-338 150,-346 196,-306 214,-256 206,-200!'))
      r('U', B('-150,-200! -172,-246 -150,-284 -96,-318! -10,-318! 26,-296 52,-250 48,-200!'))
      r('P', B('-222,-216! 222,-216! 236,-180! 180,0! -180,0! -236,-180!')) }, 5)
    r('K', B('-98,-320! -80,-338 -28,-338 -10,-320! -34,-296 -54,-270! -74,-296'), 5)
    r('S', B('-98,-322! -78,-296 -54,-270! -78,-240! -100,-262 -122,-300!'), 6); r('S', B('-10,-322! -30,-296 -54,-270! -30,-240! -6,-262 14,-300!'), 6)
    ink(L('-54,-270 -52,-226'), 5); dot(-36, -234, 6)
    r('B', B('-236,-222! 236,-222! 240,-176! -240,-176!'), 5); each(4, i => ink(L([[-196 + i * 72, -199], [-160 + i * 72, -199]]), 4))
    each(2, j => each(6, i => { const t = (i - 2.5) * 23 * Math.PI / 180, p = (d, v) => { const q = -152 + j * 74 + v, w = 226 + (q + 180) * -.24; return [w * 1.06 * Math.sin(t + d), q] }, d = .105; if ((j ? [4, 5] : [0, 3, 4, 5]).includes(i)) r('S', Q(118, -200, 40, 40), 1); else bit('B', P([p(-d, 0), p(d, 0), p(d, 50), p(-d, 50)]), 5) }))
    ink(O('70,-332 84,-296 74,-256'), 4);
    bold(() => {
      // the shirt's sleeve, a sock and the towel hang over the rim
      r('U', B('-144,-287! -178,-268 -204,-234 -212,-186 -206,-116! -146,-110! -148,-160 -138,-196 -110,-222!'))
      r('R', B('-12,-236! 36,-236! 35,-172 42,-138 78,-112 84,-84 62,-64 18,-74 -10,-110 -15,-160'))
      r('Y', B('98,-240! 150,-248 204,-240! 208,-150 204,-54! 180,-46 156,-58 128,-48 100,-58! 94,-150')) }, 3)
    r('S', B('-210,-144! -146,-138! -146,-110! -206,-116!'), 5); ink(O('-186,-258 -188,-214 -178,-168'), 4)
    r('S', B('-12,-236! 36,-236! 36,-206! -13,-206!'), 5); ink(O('-14,-134 6,-138 18,-116 12,-92'), 4); ink(O('58,-122 50,-106 56,-90'), 4)
    r('U', B('96,-104! 150,-96 207,-104! 206,-80! 150,-72 98,-80!'), 5); ink(O('132,-232 126,-180 132,-122'), 4); ink(O('174,-232 180,-180 174,-122'), 4)
  })
}),
scene('teacorner', 'Afternoon Tea Corner', () => {
  bg('M', 5)
  // striped paper below, a garden door behind
  pen(5, () => { r('S', Q(-10, 900, 1520, 610)); r('B', Q(-10, 1130, 1520, 40)); r('O', Q(-10, 1170, 1520, 340)); each(6, i => i % 3 !== 1 && ink(L([[-100 + i * 340, 1170], [750 + (-850 + i * 340) * 1.55, 1510]]), 4)); r('S', Q(-10, 870, 1520, 34)) })
  for (const x of [128, 1376]) { for (const [u, v] of [[-62, 76], [62, 76], [-62, 268], [62, 268]]) sprout(x + u, v, 1.3); for (const v of [172, 364]) { spark(x, v, 1.5); dot(x, v, 5) } }
  pen(5, () => {
    within(Q(390, 40, 720, 900), () => { r('K', Q(380, 30, 740, 920)); r('Y', E(1016, 160, 54)); cloud(506, 160, .42, 'S'); cloud(750, 420, .4, 'S'); r('M', B('370,610! 470,560 580,570 690,620 800,600 920,530 1040,540 1130,590! 1130,960! 370,960!')); r('G', LOBES('370,860 376,740 450,680 540,700 620,680 710,706 800,684 890,704 980,690 1070,700 1130,760 1130,960 370,960', .4)) })
    r('S', plus(Q(340, -10, 820, 900), ...[0, 1, 2].flatMap(i => [[40, 230], [294, 580]].map(([y, h]) => hole(Q(390 + i * 250, y, 220, h), 500 + i * 250)))))
    for (const s of [-1, 1]) at('drape', 750 + s * 420, 0, [s, 1], 0, () => { r('P', B('-80,-20! 66,-20! 76,240 40,470! 66,640 72,876! 20,890 -30,872 -56,884! -60,660 -16,470! -60,240')); r('R', B('-22,452! 44,452! 46,494! -22,492!')); ink(O('-30,0 -14,220 4,440'), 4); ink(O('26,0 34,220 22,440'), 4); ink(O('2,504 -16,680 -20,860'), 4); ink(O('24,504 34,680 30,860'), 4) })
  })
  // the lamp
  at('lamp', 750, 0, 1, 0, () => { at('rod', 0, 0, 1, 0, () => bold(() => r('B', Q(-15, -20, 30, 120), 5), 2)); const shade = B('-46,90! 46,90! 80,150 176,230! 118,246 60,226! 30,250 -30,250 -60,226! -118,246 -176,230! -80,150'); bold(() => r('Y', shade), 4); within(shade, () => { r('R', B('-20,80! 20,80! 20,96 40,160 60,222! 60,260! -60,260! -60,222! -40,160 -20,96'), 5); r('Y', B('20,80! 200,80! 200,260! 60,260! 60,222! 40,160 20,96'), 5) }); ink(shade, 5); ink(O('-20,96 -40,160 -60,222'), 5); ink(O('20,96 40,160 60,222'), 5) })
  // two upholstered chairs, the right one drawn back from the table
  const seat = (x, y, k, c, c2) => at('chair', x, y, k, 0, () => {
    // two thin back legs, two curved front legs
    bold(() => { for (const u of [-1, 1]) r('B', P([[u * 24, -400], [u * 58, -400], [u * 62, -62], [u * 32, -62]])) }, 4)
    bold(() => { for (const u of [-1, 1]) r('B', B([[100, -390], [156, -390], [160, -310], [150, -210], [138, -110], [140, -50], [160, -22], [150, 2], [124, 6], [102, -4], [104, -50], [102, -110], [106, -210], [102, -310]].map(([x, y], i) => `${u * x},${y}${[0, 1].includes(i) ? '!' : ''}`).join(' '))) }, 4)
    bold(() => {
      r('B', B('-116,-430! -150,-700 -110,-850 0,-900 110,-850 150,-700 124,-430!')); r(c, B('-86,-452! -114,-690 -80,-818 0,-856 80,-818 114,-690 90,-452! 0,-440')) }, 4)
    for (const [u, v] of [[-44, -740], [44, -740], [0, -650], [-44, -560], [44, -560]]) { dot(u, v, 7); for (const s of [-1, 1]) ink(O([[u + s * 12, v + 10], [u + s * 24, v + 24], [u + s * 34, v + 30]]), 4) }
    const cushion = B('-170,-400 -150,-450 0,-470 150,-450 172,-400 140,-366 0,-356 -140,-366'); bold(() => r(c2, cushion), 4); within(cushion, () => r('S', B('-190,-406! 0,-384 190,-406! 190,-340! -190,-340!'), 4)); ink(cushion, 6) })
  seat(196, 1390, 1, 'G', 'G'); seat(1340, 1462, 1.14, 'U', 'U')
  // the table: foot, cloth, top
  at('foot', 750, -14, 1, 0, () => {
    bold(() => { for (const u of [-1, 1]) r('B', B([[20, 1336], [84, 1346], [140, 1396], [214, 1420], [240, 1446], [226, 1470], [160, 1462], [92, 1422], [20, 1410]].map((p, i) => `${u * p[0]},${p[1]}${i % 8 ? '' : '!'}`).join(' ')))
      r('B', B('-26,1380! -32,1430 -44,1462 -34,1486 0,1492 34,1486 44,1462 32,1430 26,1380!'))
      r('B', SYM('40,1190! 36,1236 24,1262! 42,1272 42,1288 24,1298! 50,1326 52,1362 34,1396! 0,1404')) }, 5); ink(L('-24,1262 24,1262'), 5); ink(L('-24,1298 24,1298'), 5) })
  { const n = 9, a = i => 205 + i * 1090 / n, low = i => 1150 + Math.sin(Math.PI * i / n) * 62, top = x => 892 + 104 * Math.sqrt(Math.max(0, 1 - ((x - 750) / 452) ** 2))
    const cloth = B(['300,890!', ...Array.from({ length: n }, (_, i) => [`${a(i)},${low(i)}!`, `${a(i + .5)},${low(i + .5) + 42}`]).flat(), `${a(n)},${low(n)}!`, '1200,890!'].join(' ')), edge = Array.from({ length: 10 }, (_, i) => [a(i) + (i ? i === 9 ? -6 : 0 : 6), low(i) - 26])
    bold(() => { r('P', cloth); r('M', E(750, 892, 452, 104)) }, 5)
    within(cloth, () => r('R', [...O([[180, 1118], ...edge, [1320, 1118]]), ['L', 1320, 1300], ['L', 180, 1300], ['Z']], 4)); ink(cloth, 6); r('M', E(750, 892, 452, 104), 6)
    for (let i = 1; i < n; i++) { const x0 = 750 + (a(i) - 750) * .8; ink(O([[x0, top(x0) + 26], [x0 * .82 + a(i) * .18, top(x0) + 48], [x0 * .66 + a(i) * .34, top(x0) + 72]]), 4) }
    // a garland round the hem: two kinds of blossoms by turns, leaves between them
    { const g = i => [a(i + .5) + (i - 4) * -4, low(i + .5) - 86]
      at('garland', 0, 0, 1, 0, () => each(8, i => { const s = i % 2 ? 1 : -1, [x, y] = g(i + .5), p = g(i + .36), q = g(i + .64); ink(O([[p[0], p[1]], [x, y + s * 5], [q[0], q[1]]]), 5); r('G', PET(x - 8, y + s * 4, s * 58, -2, 46, 34, .5), 4) }))
      each(n, i => { const [x, y] = g(i); if (i % 2) { bit('Y', ROUND(x, y, 25, 7, .62, -90), 4); for (const s of [0, 1, 2]) dot(...pol(x, y, 25, -40 + s * 102.9 * (s > 1 ? 1.25 : 1)), 2.5) } else { bit('R', ROUND(x, y, 31, 5, .62, -90), 4); dot(x, y, 7) } }) } }
  // teapot
  at('teapot', 534, 950, 1.02, 0, () => {
    bold(() => { r('K', B('88,-140! 130,-176 176,-150 176,-92 136,-46 88,-34! 98,-62! 128,-72 148,-102 144,-132 124,-140 98,-116!')); r('K', B('-88,-60! -130,-74 -142,-130 -176,-164! -146,-186! -112,-160 -98,-116 -76,-104!')); r('K', B('-60,-158! -108,-120 -108,-44 -56,0! 56,0! 108,-44 108,-120 60,-158!')); r('K', B('-66,-156! -46,-186 0,-198 46,-186 66,-156! 0,-146')); }, 4); r('R', E(0, -212, 17), 5)
    r('P', ROUND(0, -72, 30, 5, .62, -90), 5); at('eye', 0, 0, 1, 0, () => { dot(0, -72, 7); r('G', PET(0, -72, 26, 40, 92, 36, .5), 4); r('G', PET(0, -72, 154, 40, 92, 36, .5), 4) }); ink(O('-86,-132 0,-116 86,-132'), 4) })
  // cake stand
  at('stand', 962, 892, 1.04, 0, () => {
    ink(L('0,-20 0,-430'), 9); bit('R', E(0, -450, 21), 6)
    bold(() => { r('S', B('-176,-52! 176,-52! 150,-20 40,-14 60,12! -60,12! -40,-14 -150,-20')); r('S', B('-134,-206! 134,-206! 110,-176 0,-168 -110,-176')); r('S', B('-92,-340! 92,-340! 72,-310 0,-304 -72,-310')) }, 3)
    // three cupcakes in full paper cups, the middle one before the others
    const cake = (x, y, k, c, f) => at('bun', x, y, k, 0, () => { bold(() => { r('O', P('-43,-54 43,-54 30,0 -30,0'), 5); f(c) }, 2); for (const u of [-1, 0, 1]) ink(L([[u * 16, -15], [u * 14, -4]]), 4) })
    cake(-98, -56, 1, 'P', c => at('ice', 0, -10, 1, 0, () => { r(c, B('-46,-40! -54,-56 -38,-70! -36,-86 0,-102 36,-86 38,-70! 54,-56 46,-40! 0,-34'), 5); ink(O('-38,-70 0,-60 38,-70'), 4) }))
    cake(98, -56, 1, 'Y', c => at('ice', 0, -10, 1, 0, () => { r(c, B('-46,-40! -52,-66 -30,-92 0,-98 30,-92 52,-66 46,-40! 0,-34'), 5); for (const [u, v] of [[24, -58], [6, -76], [30, -78], [4, -52]]) dot(u, v, 5) }))
    cake(0, -50, 1.1, 'R', c => { r(c, B('-47,-52! -34,-36 -18,-50! 0,-34 18,-50! 34,-36 47,-52! 53,-74 30,-94 0,-100 -30,-94 -53,-74'), 5); ink(B('0,-54! -17,-70 -12,-83 0,-74! 12,-83 17,-70'), 2, true) })
    each(3, i => at('tart', -82 + i * 82, -208, 1, 0, () => { r('O', B('-37,-32! 37,-32! 27,0! -27,0!'), 5); r('RYR'[i], B('-34,-32! -28,-60 0,-74 28,-60 34,-32!'), 5) })); each(2, i => { r('LY'[i], RR(-70 + i * 72, -400, 66, 58, 24), 5); ink(L([[-60 + i * 72, -371], [-14 + i * 72, -371]]), 5) }) })
  // cups, sugar, spoon
  for (const [x, y, s, c] of [[744, 956, 1, 'R']]) at('tea', x, y, [s * .94, .94], 0, () => { bold(() => { r('S', E(0, 0, 92, 22)); at('ear', 0, 0, 1, 0, () => r(c, T('48,-80 92,-92 124,-76 122,-46 92,-24 40,-20', [14, 15, 15, 15, 15, 14]))); r(c, VES('62,-84! 58,-40 30,-6!', .34)) }, 3); at('teafill', 0, 0, 1, 0, () => r('B', E(0, -83, 52, 17), 5)) })
}),
scene('shipcabin', "Captain's Cabin", () => {
  cam(750, 150, 1500); bg('B', 5)
  // the stern windows
  pen(5, () => {
    within(Q(110, 170, 1280, 560), () => { r('K', Q(100, 160, 1300, 580)); r('Y', E(760, 470, 90)); r('L', B('100,470! 200,410 300,440 380,470! 400,520! 100,520!')); r('G', B('1100,480! 1180,420 1240,450 1310,400 1400,440! 1400,520! 1100,520!')); r('U', Q(100, 480, 1300, 260)) })
    ink(L('784,560 886,560'), 5); ink(L('630,560 716,560'), 5); ink(L('640,610 700,610'), 5); for (const [x, y] of [[230, 580], [330, 640], [1180, 580], [1290, 650], [560, 560], [980, 600]]) ink(O([[x - 34, y], [x - 17, y - 8], [x, y], [x + 17, y - 8], [x + 34, y]]), 4)
    for (const [x, y, k] of [[836, 300, 1], [664, 320, 1.1], [1296, 306, 1]]) ink(O([[x - 26 * k, y - 8 * k], [x - 12 * k, y - 14 * k], [x, y], [x + 12 * k, y - 14 * k], [x + 26 * k, y - 8 * k]]), 5)
    // each window: an arch cut by its own mullion and its own crossbar into four panes
    const X = 290, bx = t => X * (3 * t * t - 2 * t * t * t), by = t => 270 * ((1 - t) ** 3 + t ** 3) + 3 * 163.4 * t * (1 - t), at0 = u => { let a = 0, b = 1; each(30, () => { const m = (a + b) / 2; bx(m) < u ? a = m : b = m }); return a }
    const top = (u0, u1) => Array.from({ length: 13 }, (_, i) => { const t = at0(u0) + (at0(u1) - at0(u0)) * i / 12; return [bx(t), by(t)] })
    r('O', plus(Q(60, 120, 1380, 640), ...[140, 450, 760, 1070].flatMap(x => [[0, 136], [154, 290]].flatMap(([a, b]) => [P([...top(a, b), [b, 466], [a, 466]].map(([u, v]) => [x + u, v]).reverse()), hole(Q(x + a, 484, b - a, 226), x + (a + b) / 2)]))))
  })
  // ceiling beams, walls
  pen(5, () => { r('B', Q(-10, -10, 1520, 130)); for (const x of [130, 519, 981, 1370]) r('S', P([[x - 46 + (x - 750) * .16, -20], [x + 46 + (x - 750) * .16, -20], [x + 32, 136], [x - 32, 136]])); r('G', Q(-10, 760, 1520, 260)) })
  // the deck: its planks run to the one vanishing point, the skirting closes the wall
  r('S', Q(-10, 1052, 1520, 460), 5); each(17, i => seg(4, [-1330 + i * 260, 1420, 610], [-1330 + i * 260, 1420, -100])); r('B', Q(-10, 1012, 1520, 44), 5)
  bit('Y', RR(937, 112, 88, 38, 10), 5); at('ring', 981, 202, 1, 0, () => { r('Y', E(0, 0, 43, 40), 5); dot(0, 3, 13, 11); r('B', RR(-15, -52, 30, 38, 8), 5) }); at('lantern', 981, 198, .84, 0, () => { bold(() => { r('Y', B('-50,74! 50,74! 30,44 -30,44')); bit('Y', B('-46,102! 46,102! 58,150 46,210! -46,210! -58,150')); bit('B', RR(-58, 60, 116, 44, 8)); bit('B', RR(-62, 202, 124, 40, 6)) }, 4); at('flame', 0, 0, 1, 0, () => r('O', PET(0, 200, -90, 4, 82, 52, .5), 5)) })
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
    const D = box(600, 1420, 260, 940, 390, 420, ['B', 'B', 0]); each(2, k => { r('S', W(D.front, RR(30 + k * 580, 70, 300, 130, 10)), 5); r('S', W(D.front, RR(30 + k * 580, 226, 300, 130, 10)), 5) }); r('O', W(D.front, Q(356, 60, 228, 330)), 5); r('S', W(D.front, RR(368, 74, 204, 302, 16)), 5)
    for (const k of [0, 1]) for (const j of [0, 1]) { const [x, y] = D.front(180 + k * 580, 134 + j * 156); bit('Y', E(x, y, 20), 5) }
    const t = box(600, 1030, 260, 1030, 42, 500, ['B', 'B', 'O'])
  }, 5)
  { const [x, y] = V(600, 1258, 50); at('anchor', x, y, .86, 0, () => { bit('Y', plus(E(0, -88, 21), B('-9,-68! 9,-68! 9,-48! 44,-48! 44,-32! 9,-32! 9,60! 44,48 60,18! 46,20! 72,-14! 84,30! 72,24! 56,66 0,96! -56,66 -72,24! -84,30! -72,-14! -46,20! -60,18! -44,48 -9,60! -9,-32! -44,-32! -44,-48! -9,-48!')), 5); ink(E(0, -88, 9), 5) }) }
  const f = (u, v) => V(600 + u, 988, 260 - v)
  // the chart, rolled at one end
  bold(() => r('S', W(f, B('-236,-140! -60,-156 150,-136 330,-150! 350,140! 120,160 -80,142 -262,156!'))), 3)
  r('G', W(f, B('-206,-92 -130,-112 -70,-72 -96,-14 -170,14 -216,-26')), 5); r('G', W(f, B('120,20 200,-30 290,-10 280,80 200,110 130,80')), 5); each(6, i => { const a = f(-110 + i * 27, 20 + Math.sin(i * .9) * 30), b = f(-95 + i * 27, 22 + Math.sin(i * .9 + .5) * 30); ink(L([a, b]), 5) }); ink(plus(L([f(20, -112), f(20, -50)]), L([f(-16, -81), f(56, -81)])), 4)
  { const [x, y] = f(78, 28); ink(L([[x - 10, y - 8], [x + 10, y + 8]]), 6); ink(L([[x + 10, y - 8], [x - 10, y + 8]]), 6) }
  { const [x, y] = f(-300, 120); at('compass', x, y - 14, .96, 0, () => { bold(() => { r('Y', E(0, 0, 98, 52)) }, 3); at('card', 0, 0, 1, 0, () => r('S', E(0, -2, 62, 30), 5)); ink(P('-6,-4 0,-22 6,-4 0,14'), 3, true) }) }
  { const [x, y] = f(-336, -84); at('inkwell', x, y, .92, 0, () => { bold(() => { r('S', B('10,-70! 30,-190 90,-270 134,-300! 136,-230 90,-150 24,-66!')); r('U', B('-52,0! -56,-46 -26,-66! 34,-66! 60,-46 56,0!')) }, 3); ink(O('16,-66 60,-180 126,-290'), 4) }) }
  { const [x, y] = f(330, -10); at('hat', x, y, 1.05, 0, () => {
      // the brim lies flat on the chart, a long level curve; its three sides are turned up against the crown
      const flap = B('-206,-52! -176,-104 -118,-132 -62,-112 -22,-66 0,-24! 0,22! -70,24 -146,10 -190,-18'), braid = B('-206,-52! -176,-104 -118,-132 -62,-112 -22,-66 0,-24! 0,0! -34,-44 -72,-88 -116,-104 -160,-82')
      bold(() => { r('U', B('-206,-52! -120,-128 0,-142 120,-128 206,-52! 0,-10')); r('B', B('-100,-60! -100,-136 -66,-186 0,-198 66,-186 100,-136 100,-60! 0,-20')); r('U', flap); r('U', F(flap)) }, 4)
      bit('Y', braid, 5); bit('Y', F(braid), 5); bit('R', ROUND(-112, -44, 27, 6), 5); dot(-112, -44, 5) }) }
  { const a = f(60, 190), b = f(400, 130); at('scope', a[0], a[1] - 20, 1, Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, () => { const tube = (a, b, q, e) => [['M', a, -q], ['L', b, -q], ['C', b + e, -q * .6, b + e, q * .6, b, q], ['L', a, q], ['C', a - e, q * .6, a - e, -q * .6, a, -q], ['Z']]; bold(() => { r('Y', tube(226, 318, 32, 16)); r('B', tube(112, 222, 25, 13)); r('Y', tube(0, 110, 18, 10)) }, 3); r('K', E(316, 0, 23, 33), 6); ink(O('26,-18 34,0 26,18'), 5) }) }
  // the sea chest and a coil of rope
  at('chest', 228, 1470, 1, 0, () => {
    bold(() => { r('R', P('-194,-160 134,-160 134,0 -194,0')); r('B', P('134,-160 204,-204 204,-40 134,0')); r('R', B('-194,-160! -194,-216 -182,-268 -152,-300! 176,-300! 146,-268 134,-216 134,-160!')); r('B', B('134,-160! 134,-216 146,-268 176,-300! 200,-276 208,-240 204,-204!')) }, 5)
    ink(O('-193,-204 -30,-206 133,-204'), 5); ink(O('-187,-250 -20,-254 141,-250'), 5); ink(L('-194,-106 134,-106'), 5); ink(L('-194,-52 134,-52'), 5); ink(L('134,-106 204,-150'), 5); ink(L('134,-52 204,-96'), 5)
    for (const x of [-150, 92]) { r('Y', B(`${x},0! ${x},-160! ${x},-220 ${x + 12},-268 ${x + 42},-300! ${x + 84},-300! ${x + 54},-268 ${x + 42},-216 ${x + 42},-160! ${x + 42},0!`), 5); for (const y of [-24, -80, -134, -186, -240]) dot(x + 21 + (y < -200 ? 5 : 0), y, 5) }
    r('Y', B('-48,-190! 16,-190! 16,-132 -16,-106 -48,-132!'), 5); dot(-16, -164, 7, 8); ink(L('-16,-160 -16,-146'), 6) })
}),
scene('vanity', 'Dressing Table', () => {
  cam(750, 260, 1600); bg('L', 5); pen(4, () => paper(70, 90, 1500, 1000, 180, 128, off([[410, 40, 1090, 890], [140, 600, 520, 900], [900, 520, 1290, 900], [1300, 800, 1400, 920]], (x, y) => sprout(x, y, 1.1))))
  r('S', Q(-10, 1100, 1520, 410), 5); r('B', Q(-10, 1056, 1520, 46), 5); for (const s of [-1, 1]) for (const u of [330, 1050]) seg(4, [750 + s * u, 1500, 0], [750 + s * u, 1500, 760])
  // the mirror in its carved frame; it shows the window opposite
  at('mirror', 750, 800, 1, 0, () => {
    bold(() => { r('B', RR(-330, -26, 660, 30, 8)); for (const s of [-1, 1]) { r('B', B([[280, -26], [274, -60], [292, -84], [278, -112], [284, -200], [276, -286], [276, -374], [290, -398], [278, -420], [288, -446], [302, -458]].concat([[316, -446], [326, -420], [314, -398], [328, -374], [328, -286], [320, -200], [326, -112], [312, -84], [330, -60], [324, -26]]).map((p, i) => `${s * p[0]},${p[1]}${[0, 5, 6, 14, 15, 20].includes(i) ? '!' : ''}`).join(' '))); r('Y', E(s * 302, -478, 23)) } }, 3)
    bold(() => { r('Y', plus(E(0, -330, 242, 300))) }, 5)
    for (const s of [-1, 1]) { bit('B', RR(s * 270 - 42, -356, 84, 52, 12), 6); ink(E(s * 290, -330, 9), 5) }
    r('L', E(0, -330, 196, 252)); within(E(0, -330, 196, 252), () => { at('room', 0, 0, 1, 0, () => { r('S', Q(-210, -156, 420, 90), 5) }); r('S', Q(-124, -620, 256, 390)); r('K', Q(-94, -620, 86, 360), 4); r('K', Q(16, -620, 86, 360), 4); at('view', 0, 0, 1, 0, () => { within(Q(-94, -620, 86, 360), () => r('G', B('-100,-330! -60,-376 0,-340! 0,-250! -100,-250!'), 4)); within(Q(16, -620, 86, 360), () => r('G', B('10,-336! 60,-380 110,-352! 110,-250! 10,-250!'), 4)); ink(Q(-94, -620, 86, 360), 4); ink(Q(16, -620, 86, 360), 4) }); r('P', B('-210,-620! -120,-620! -110,-420 -150,-240 -120,-60! -210,-60!')); r('P', B('210,-620! 130,-620! 120,-420 160,-240 130,-60! 210,-60!')) }); ink(E(0, -330, 196, 252), 6)
    bold(() => { for (const s of [-1, 1]) r('Y', B([[24, -596], [70, -640], [120, -636], [146, -600], [128, -572], [100, -584], [96, -566], [60, -580]].map((p, i) => `${s * p[0]},${p[1]}${i ? '' : '!'}`).join(' '))); r('S', LOBES('-34,-596 -84,-646 -58,-692 0,-712 58,-692 84,-646 34,-596', .3)) }, 4)
    for (const x of [-1, 0, 1]) ink(O([[x * 14, -612], [x * 26, -660], [x * 40, -694 - (x ? 0 : 14)]]), 4); each(20, i => { if (i === 15) return; const [x, y] = [218 * Math.cos(i * .314), -330 + 275 * Math.sin(i * .314)]; dot(x, y, 6) }) })
  // the table on curved legs
  bold(() => {
    const leg = (x, z, s) => { const [a, b] = V(x, 1500, z), k = 1600 / (1600 + z); at('leg', a, b, [k * s, k], 0, () => r('B', B('-74,-416! 0,-416! 10,-372 0,-290 -22,-170 -24,-70 -14,-36 14,-22 12,4! -66,4! -62,-60 -58,-170 -66,-300'))) }
    leg(222, 460, -1); leg(1278, 460, 1); leg(205, 50, -1); leg(1295, 50, 1)
    const d = box(750, 1090, 260, 1090, 170, 420, ['O', 'O', 0]); r('O', W(d.front, B('0,168! 160,168! 330,200 545,214 760,200 930,168! 1090,168! 1090,120! 0,120!')))
    each(3, i => { const u = [108, 420, 732][i]; r('S', W(d.front, RR(u, 28, 250, 104, 14)), 5); const [x, y] = d.front(u + 125, 80); bit('Y', E(x, y, 20), 5) })
    for (const u of [0, 1016]) { r('B', W(d.front, Q(u, 0, 74, 172))); const [x, y] = d.front(u + 37, 84); at('carve', 0, 0, 1, 0, () => { r('Y', ROUND(x, y, 19, 5, .62, -90), 5) }) }
    box(750, 920, 260, 1180, 40, 500, ['B', 'B', 'S'])
  }, 5)
  const on = (u, z, f, k = 1) => { const [x, y] = V(750 + u, 880, z); at('on', x, y, k, 0, f) }
  // scent, brush and jewels
  on(-440, 260, () => { bold(() => { r('P', B('-60,0! -84,-60 -50,-116 -22,-130! 22,-130! 50,-116 84,-60 60,0!')); r('Y', Q(-24, -170, 48, 42)); }, 4); bold(() => { at('hose', 0, 0, 1, 0, () => r('Y', T('-22,-150 -62,-172 -104,-158 -122,-124', [15, 15, 15, 15], 0, 1, false))); r('R', E(-124, -92, 34, 40)) }, 3); for (const x of [-34, 0, 34]) ink(O([[x * .6, -112], [x, -60], [x * .8, -14]]), 4) }, 1.05)
  on(-268, 110, () => { bold(() => { r('K', P('-50,0 -58,-84 -20,-110 20,-110 58,-84 50,0')); r('Y', NG(0, -148, 40, 6)) }, 4); ink(L('-20,-108 -26,-6'), 4); ink(L('20,-108 26,-6'), 4) }, 1.05)
  on(400, 280, () => { bold(() => { r('B', B('-130,-112! -134,-210 -110,-246 110,-246 134,-210 130,-112!')); r('R', B('-104,-112! -106,-196 -90,-218 90,-218 106,-196 104,-112!')); r('Y', B('-116,-108! -96,-150 -56,-138 -20,-156 30,-136 76,-152 116,-108!')); r('B', Q(-138, -110, 276, 110)) }, 4); at('bead', 0, 0, 1, 0, () => { for (const [x, y] of [[92, -114], [77, -76], [44, -52]]) for (const s of [-1, 1]) r('S', E(s * x, y, 15), 4) }); bit('R', B('0,-66! 20,-38 0,-12! -20,-38'), 4) }, 1.02)
  on(30, 90, () => { bold(() => { at('bristle', 0, 0, 1, 0, () => r('S', B('36,-40! 26,-108! 166,-108! 154,-40!'))); r('R', B('-146,-18 -132,-36 -40,-31 12,-34 28,-50 92,-54 154,-48 172,-24 146,2 76,7 14,1 -40,-5 -132,0')) }, 3); each(8, i => ink(L([[43 + i * 15, -103], [44 + i * 14.6, -88]]), 4)) }, 1.05)
  // the stool with a scarf thrown over it
  at('stool', 750, 1440, 1.1, 0, () => { bold(() => { for (const s of [-1, 1]) r('B', B(`${s * 44},-120! ${s * 80},-120! ${s * 74},-70 ${s * 88},-26! ${s * 60},-24! ${s * 48},-66`)); for (const s of [-1, 1]) r('B', B(`${s * 104},-120! ${s * 150},-120! ${s * 142},-60 ${s * 168},0! ${s * 138},4! ${s * 112},-50`));  r('R', B('-200,-120! -214,-190 -180,-236 0,-256 180,-236 214,-190 200,-120! 0,-96')) }, 5); ink(O('-198,-150 0,-128 198,-150'), 4); for (const [x, y] of [[-100, -206], [0, -216], [100, -206]]) { dot(x, y, 7, 5); ink(O([[x - 40, y + 26], [x - 14, y + 6]]), 4); ink(O([[x + 40, y + 26], [x + 14, y + 6]]), 4) } })
}),
scene('clockwall', 'Wall of Clocks', () => {
  bg('S', 5)
  r('B', Q(-10, 1330, 1520, 46), 5); r('O', Q(-10, 1376, 1520, 134), 5); ink(L('420,1376 380,1510'), 4); ink(L('860,1376 880,1510'), 4)
  const NUM = [['I', 1], ['II', 2], ['III', 3], ['IV', 4], ['V', 5], ['VI', 6], ['VII', 7], ['VIII', 8], ['IX', 9], ['X', 10], ['XI', 11], ['XII', 12]]
  const hand = (l, w, tail) => B(`${-w * .35},${tail} ${-w * .3},${-l * .3} ${-w},${-l * .62} 0,${-l}! ${w},${-l * .62} ${w * .3},${-l * .3} ${w * .35},${tail}`)
  const dial = (x, y, q, h, m, roman, c = 'S') => { r(c, E(x, y, q)); each(12, i => { const a = i * 30 - 60; if (roman) { const t = NUM[i][0], w = { I: 9, V: 20, X: 20 }, all = [...t].reduce((s, g) => s + w[g], 0); let u = -all / 2; at('num', ...pol(x, y, q * .79, a), q / 190, a + 90, () => { for (const g of t) { const c = u + w[g] / 2; ink(g === 'I' ? L([[c, -17], [c, 17]]) : g === 'V' ? L([[c - 8, -17], [c, 17], [c + 8, -17]]) : plus(L([[c - 8, -17], [c + 8, 17]]), L([[c + 8, -17], [c - 8, 17]])), 4.5); u += w[g] } }) } else ink(L([pol(x, y, q * .78, a), pol(x, y, q * .9, a)]), i % 3 === 2 ? 8 : 5) }); at('h', x, y, 1, h * 30 + m / 2, () => ink(hand(q * .5, q * .07, q * .1), 2, true)); at('m', x, y, 1, m * 6, () => ink(hand(q * .7, q * .05, q * .12), 2, true)); ink(E(x, y, q * .06), 3, true) }
  // the cuckoo clock
  at('cuckoo', 292, 470, 1.06, 0, () => {
    for (const [x, l] of [[-56, 430], [56, 330]]) { ink(L([[x, 190], [x, l]]), 5); each(Math.floor((l - 214) / 34), i => dot(x, 236 + i * 34, 8)); bold(() => r('B', B(`${x - 22},${l}! ${x + 22},${l}! ${x + 34},${l + 50} ${x},${l + 120}! ${x - 34},${l + 50}`)), 3); each(3, i => ink(O([[x - 22 + i * 4, l + 22 + i * 26], [x, l + 34 + i * 26], [x + 22 - i * 4, l + 22 + i * 26]]), 4)) }
    bold(() => { r('O', P('-150,190 -150,-180 0,-330 150,-180 150,190')); r('B', B('-164,186! 164,186! 164,206! 140,226 116,208! 88,236 60,210! 30,242 0,212! -30,242 -60,210! -88,236 -116,208! -140,226 -164,206!'))
      for (const s of [-1, 1]) each(5, i => { const f = (t, d) => [s * (t * 240 - d * .66), -340 + t * 214 + d * .75], q = i / 5, w = (i + 1) / 5, n = 4 - i; r(i % 2 ? 'B' : 'R', B([f(q, 0), f(w, 0), f(w, 60), f((q + w) / 2, 80), f(q, 60)].map((p, k) => p.join(',') + (k === 3 ? '' : '!')).join(' ')), 5) })
      r('G', B('0,-400! 40,-360 110,-380! 90,-330 130,-300! 70,-286 0,-250! -70,-286 -130,-300! -90,-330 -110,-380! -40,-360')) }, 5)
    ink(O('0,-380 4,-320 0,-268'), 5); for (const s of [-1, 1]) { ink(O([[s * 8, -316], [s * 46, -330], [s * 84, -354]]), 4); for (const [y, a] of [[-10, 88]]) { bold(() => r('G', PET(s * 188, y, s > 0 ? a : 180 - a, 0, 190, 70, .4)), 3); ink(L([pol(s * 188, y, 30, s > 0 ? a : 180 - a), pol(s * 188, y, 150, s > 0 ? a : 180 - a)]), 4) } }
    r('L', ARCH(-46, -196, 92, 106)); bold(() => { r('U', B('-30,-92! -34,-130 -14,-156 14,-152 26,-128 60,-120! 28,-108 24,-92!')) }, 2); dot(6, -134, 5); ink(L('26,-126 62,-120'), 4); r('B', RR(-62, -96, 124, 30, 6)); dial(0, 60, 104, 10, 10, true) })
  // the brass sun: two rings of rays
  at('sun', 800, 672, .96, 0, () => { bold(() => { each(12, i => r('O', PET(0, 0, i * 30 + 15, 90, 238, 84, .5))); each(12, i => r('Y', PET(0, 0, i * 30, 90, 208, 74, .5))) }, 3); each(12, i => ink(L([pol(0, 0, 140, i * 30), pol(0, 0, 176, i * 30)]), 4)); bold(() => r('O', E(0, 0, 122)), 3); dial(0, 0, 98, 4, 40, false) })
  // the station clock, half behind the tall one
  at('station', 806, 212, .74, 0, () => { bold(() => { r('B', B('-30,-190! -40,-240 0,-262 40,-240 30,-190!')); r('U', E(0, 0, 208)) }, 5); dial(0, 0, 166, 1, 50, true) })
  // the tall clock
  at('tall', 1262, 1450, .97, 0, () => {
    bold(() => { r('B', B('-190,-20! -190,0! -140,0! -130,-20! 130,-20! 140,0! 190,0! 190,-20! 176,-330! -176,-330!')); r('O', Q(-140, -900, 280, 570)); r('O', Q(-176, -1240, 352, 330)); r('B', B('-206,-1240! -196,-1290! -150,-1296 -110,-1350 -40,-1392 -30,-1350! 30,-1350! 40,-1392 110,-1350 150,-1296 196,-1290! 206,-1240!')); r('B', Q(-196, -920, 392, 38)); r('B', Q(-172, -344, 344, 34)); r('Y', B('-24,-1346! -30,-1390 0,-1424! 30,-1390 24,-1346!')) }, 5)
    dial(0, -1076, 136, 7, 25, true); for (const [x, y] of [[-150, -1214], [150, -1214], [-150, -940], [150, -940]]) at('boss', 0, 0, 1, 0, () => r('Y', ROUND(x, y, 16, 5), 4))
    r('K', B('-92,-420! -92,-780 0,-850 92,-780 92,-420!')); ink(L('0,-840 0,-560'), 8); bold(() => r('Y', E(0, -520, 62)), 3); at('bob', 0, 0, 1, 0, () => r('O', E(0, -520, 29), 5))
    r('S', RR(-120, -280, 240, 220, 12)); at('inlay', 0, 0, 1, 0, () => { r('Y', NG(0, -170, 84, 4), 5); r('R', NG(0, -170, 34, 4), 5) }) })
  // the small ones on the sideboard
  r('G', Q(-10, 1240, 1000, 212), 6); each(3, i => { r('S', RR(22 + i * 320, 1266, 296, 150, 12), 5); r('Y', B(`${120 + i * 320},1326! ${220 + i * 320},1326! ${212 + i * 320},1360 ${170 + i * 320},1370 ${128 + i * 320},1360`), 5) }); for (const x of [30, 920]) r('B', P([[x, 1452], [x + 50, 1452], [x + 38, 1500], [x + 12, 1500]]), 6)
  r('B', RR(-20, 1200, 1026, 42, 12), 6)
  at('alarm', 884, 1200, .98, 0, () => { bold(() => { at('bow', 0, 0, 1, 0, () => r('B', B('-58,-196! -60,-244 -34,-270 0,-277 34,-270 60,-244 58,-196! 28,-196! 30,-228 18,-242 0,-246 -18,-242 -30,-228 -28,-196!'))); for (const s of [-1, 1]) { r('B', P([[s * 40, -30], [s * 66, -34], [s * 78, 0], [s * 58, 0]])); r('Y', move2(B('-46,0! -38,-36 0,-50 38,-36 46,0!'), s * 58, -180, s * 34)) } r('R', E(0, -104, 104)) }, 4); dial(0, -104, 74, 8, 0, false) })
  at('mantel', 672, 1200, 1.05, 0, () => { bold(() => { r('B', RR(-156, -42, 312, 42, 8)); r('L', B('-136,-40! -118,-74 -76,-92 -70,-160 -44,-206 0,-222 44,-206 70,-160 76,-92 118,-74 136,-40!')) }, 4); dial(0, -138, 54, 3, 15, false, 'Y'); for (const s of [-1, 1]) ink(O([[s * 106, -56], [s * 86, -70], [s * 74, -58]]), 4); ink(O('-40,-62 0,-54 40,-62'), 4) })
  at('glass', 404, 1200, .94, 0, () => { bold(() => { for (const s of [-1, 1]) bit('B', Q(s * 80 - 16, -190, 32, 156)); bit('B', RR(-108, -36, 216, 36, 8)); bit('B', RR(-108, -226, 216, 36, 8)); r('K', B('-46,-190! 46,-190! 48,-150 11,-112 48,-74 46,-34! -46,-34! -48,-74 -11,-112 -48,-150')) }, 3); r('Y', B('-40,-36! -32,-64 0,-82 32,-64 40,-36!'), 4); ink(L('0,-108 0,-86'), 4); ink(O('-36,-152 0,-144 36,-152'), 4) })
  at('watch', 150, 1200, 1, 0, () => { bold(() => { r('R', RR(-112, -46, 224, 46, 8)); r('U', RR(-98, -90, 196, 46, 8)) }, 4); ink(L('-84,-34 -84,-12'), 4); ink(L('84,-34 84,-12'), 4); ink(L('-72,-78 -72,-56'), 4); ink(L('72,-78 72,-56'), 4) })
}),
scene('recordcorner', 'Vinyl Evening', () => {
  cam(750, 60, 1500); bg('G', 5)
  // the evening in the window
  pen(5, () => { within(Q(60, -10, 470, 560), () => { r('U', Q(50, -20, 490, 580)); r('E', P('50,560 50,360 120,360 120,300 200,300 200,400 270,400 270,250 350,250 350,380 420,380 420,330 540,330 540,560')) }); r('Y', E(400, 130, 56)); r('S', B('84,236! 70,206 96,184 124,188 140,152 184,146 208,176 240,172 262,200 250,236!')); for (const [x, y, q] of [[110, 60, 15], [220, 96, 12], [330, 40, 12], [482, 48, 14], [490, 232, 13], [344, 214, 12]]) ink(STAR(x, y, q), 2, true); for (const [x, y] of [[150, 350], [150, 410], [300, 300], [330, 300], [300, 350], [330, 350], [300, 410], [90, 420], [470, 390], [505, 390], [470, 440], [390, 440]]) ink(Q(x, y, 12, 20), 2, true); r('S', plus(Q(-20, -20, 586, 606), hole(Q(60, -20, 226, 570), 173), hole(Q(302, -20, 228, 570), 416))); r('B', Q(-10, 584, 604, 68)) })
  each(5, i => r('S', Q(692 + i * 180, -10, 90, 660), 4))
  at('dado', 0, 0, 1, 0, () => r('K', Q(-10, 670, 1520, 770), 5))
  // sleeves on the wall
  pen(5, () => { const sleeve = (x, y, c, f) => at('art', x, y, 1.13, 0, () => { r(c, Q(0, 0, 236, 236)); f(); ink(Q(0, 0, 236, 236), 6) })
    sleeve(622, 44, 'R', () => { within(Q(0, 0, 236, 236), () => { r('Y', E(120, 130, 82)); r('U', B('-10,150! 40,140 80,156 120,144 170,158 246,146! 246,246! -10,246!')) }); for (const [x, y] of [[50, 186], [130, 196], [96, 216], [190, 188]]) ink(O([[x - 20, y], [x - 10, y - 6], [x, y], [x + 10, y - 6], [x + 20, y]]), 4); within(Q(0, 0, 236, 236), () => { bit('B', T('160,256 150,176 154,96', [18, 16, 15]), 4); for (const a of [20, 160, -20, 200, -118, -62]) bit('G', PET(154, 92, a, 6, 74, 34, .5), 4) }) })
    sleeve(914, 44, 'Y', () => { within(Q(0, 0, 236, 236), () => each(12, i => i % 2 && r('S', P([[110, 130], pol(110, 130, 300, i * 30 + 8), pol(110, 130, 300, i * 30 + 38)]), 4))); at('gt', 106, 123, .49, 24, () => { bit('B', P('-27,-150 27,-150 27,20 -27,20'), 6); for (const s of [-1, 1]) for (const y of [-204, -170]) dot(s * 54, y, 11); { const h = B('-42,-228! 0,-214 42,-228! 38,-162 27,-140! -27,-140! -38,-162'); r('B', h, 5); ink(h, 5) } r('O', SYM('0,-36 40,-32 66,0 60,40 52,64 62,92 92,126 94,172 58,206 0,214'), 6); r('S', E(0, 70, 26), 6); dot(0, 70, 24); ink(L('-30,150 30,150'), 9); bit('B', P('-27,-150 27,-150 27,34 -27,34'), 6); for (const y of [-108, -66, -24]) ink(L([[-27, y], [27, y]]), 4) }) })
    sleeve(1206, 44, 'K', () => { r('U', E(118, 118, 98)); r('Y', E(118, 118, 46)); each(4, i => { ink(ARC(118, 118, 64, i * 90 + 20, i * 90 + 70), 4); ink(ARC(118, 118, 80, i * 90 + 30, i * 90 + 80), 4) }); ink(STAR(118, 118, 20), 2, true) }) })
  bit('B', Q(604, 312, 920, 36), 5); for (const x of [690, 1406]) bit('B', B(`${x - 20},348! ${x + 20},348! ${x + 18},384 ${x},406! ${x - 18},384`), 5)
  r('B', Q(-10, 650, 1520, 40), 5)
  // the sideboard
  const X = 750, T0 = 1000
  r('B', Q(104, T0 + 10, 1292, 424), 6); bold(() => { box(X, T0 + 44, 300, 1330, 44, 560, ['B', 'B', 'O']) }, 5)
  // grain of the wood: long lines on the top that swing round a knot, short ones along its edge
  { const g = (...p) => ink(O(p.map(([x, z]) => V(x, T0, z))), 4); g([130, 90], [380, 78], [700, 96], [1000, 84]); g([1010, 40], [1180, 52], [1370, 44]); for (const [a, b, y] of [[130, 420, 14], [470, 830, 25], [880, 1130, 13], [1180, 1350, 20]]) ink(O([[a, T0 + y], [(a + b) / 2, T0 + y - 5], [b, T0 + y]]), 3.5) }
  pen(5, () => { r('S', Q(124, T0 + 74, 800, 322)); r('B', P([[124, T0 + 74], [160, T0 + 74], [160, T0 + 330], [124, T0 + 396]])); r('O', P([[160, T0 + 330], [888, T0 + 330], [924, T0 + 396], [124, T0 + 396]])); at('wallright', 0, 0, 1, 0, () => r('B', P([[924, T0 + 74], [888, T0 + 74], [888, T0 + 330], [924, T0 + 396]]))); r('O', Q(956, T0 + 74, 420, 322)); r('Y', E(1000, T0 + 236, 17)); at('grille', 0, 0, 1, 0, () => r('Y', Q(1036, T0 + 104, 310, 262), 5)); each(9, i => ink(L([[1062 + i * 32, T0 + 122], [1062 + i * 32, T0 + 348]]), 4))
    const y0 = T0 + 378, spine = (x, w, h, col, v = 0) => { r(col, Q(x, y0 - h, w, h)); if (v === 0) ink(L([[x + w / 2, y0 - h + 26], [x + w / 2, y0 - h + 96]]), 5); if (v === 1) { ink(L([[x + 10, y0 - 34], [x + w - 10, y0 - 34]]), 5); ink(L([[x + 10, y0 - h + 34], [x + w - 10, y0 - h + 34]]), 5) } if (v === 2) at('label', 0, 0, 1, 0, () => r('S', RR(x + 12, y0 - h + 40, w - 24, 90, 6), 4)) }
    ;[[176, 62, 280, 'R', 2], [238, 38, 262, 'Y', 1], [276, 52, 288, 'U', 0], [328, 76, 270, 'K', 2]].forEach(a => spine(...a)); at('lean', 436, y0 - 8, 1, 9, () => { r('O', Q(-4, -268, 50, 268)); ink(L('21,-240 21,-160'), 5) }); at('lean', 436 + 46 / Math.cos(Math.PI / 20), y0 - 8, 1, 9, () => { r('G', Q(0, -276, 42, 276)); ink(L('10,-36 32,-36'), 5) })
    // one pulled out, its record half out of the sleeve
    at('out', 680, y0 - 122, 1, 5, () => { r('E', E(92, 0, 94)); ink(ARC(92, 0, 72, -50, 50), 4); r('R', Q(-110, -112, 204, 224), 6); r('Y', E(-8, 0, 62)); r('S', E(-8, 0, 26)); each(8, i => ink(L([pol(-8, 0, 34, i * 45), pol(-8, 0, 52, i * 45)]), 5)) }) })
  r('O', Q(-10, 1434, 1520, 80), 5); for (const x of [130, 1330]) r('B', P([[x, 1434], [x + 44, 1434], [x + 34, 1470], [x + 10, 1470]]), 6)
  // the turntable: plinth, platter, record, arm
  const px = 700, pz = 336, ph = 74, ty = T0 - ph
  bold(() => {
    const lid = V(px - 330, ty, pz + 210), lid2 = V(px + 330, ty, pz + 210); r('K', P([lid, lid2, [lid2[0] + 14, lid2[1] - 250], [lid[0] - 14, lid[1] - 250]]))
    const p = box(px, T0, pz, 680, ph, 440, ['R', 'B', 'S']); for (const u of [40, 90]) { const [x, y] = p.front(u, 38); bit('Y', E(x, y, 17), 5) } ink(L([p.front(450, 38), p.front(640, 38)]), 6)
  }, 5)
  // the lid is clear plastic: two streaks of light, and two hinges on the plinth
  { const a = V(px - 330, ty, pz + 210), b = V(px + 330, ty, pz + 210), x = a[0], y = a[1], w = b[0] - x
    ink(L([[x + 60, y - 70], [x + 190, y - 200]]), 6); ink(L([[x + 104, y - 66], [x + 182, y - 144]]), 5); ink(L([[x + w - 96, y - 206], [x + w - 34, y - 144]]), 5)
    for (const u of [.09, .9]) bit('Y', RR(x + w * u - 24, y - 22, 48, 34, 7), 5) }
  { const X0 = 644, Y0 = 760, g = q => E(X0, Y0, q, q * .42), p = 158, e = 66, y1 = Y0 + 25
    slab('Y', 'Y', X0, Y0 + 2, p + 6, e + 6, 3); ink(E(X0, Y0 + 2, p + 6, e + 6), 7); r('U', g(126), 6); r('R', g(62), 5); dot(X0, Y0, 8, 5)
    for (const [q, a, b] of [[108, 176, 250], [88, 170, 240], [108, 60, 120], [88, 50, 130]]) ink(O(Array.from({ length: 8 }, (_, i) => { const t = (a + (b - a) * i / 7) * Math.PI / 180; return [X0 + q * Math.cos(t), Y0 + q * .42 * Math.sin(t)] })), 4)
    // the arm: a round base, the weight behind the pivot, one straight tube, the headshell on the record
    { const [x, y] = V(px + 226, ty, pz + 26); bold(() => slab('B', 'B', x, y - 12, 60, 34, 10), 1) } const A = V(px + 226, ty - 24, pz + 26), H = [738, 788], a = Math.atan2(H[1] - A[1], H[0] - A[0]) * 180 / Math.PI, l = Math.hypot(H[0] - A[0], H[1] - A[1])
    at('arm', A[0], A[1], 1, a, () => { bit('E', RR(-74, -19, 46, 38, 9), 6); bit('E', Q(0, -15, l - 12, 30), 5); r('R', B(`${l - 26},-18! ${l - 14},-23! ${l + 34},-23! ${l + 34},23! ${l - 14},23! ${l - 26},18!`), 6) }); r('Y', E(A[0], A[1], 28, 25), 6) }
  // the loudspeaker, one box in the room's perspective
  { let s; bold(() => { s = box(1262, T0, 280, 250, 420, 280, ['Y', 'B', 'B']) }, 5); r('S', W(s.front, RR(26, 28, 198, 364, 14)), 5); for (const [u, a, b] of [[130, 90, 200], [150, 250, 350]]) ink(O([s.left(u, a), s.left(u + 9, (a + b) / 2), s.left(u, b)]), 4)
    const a = s.front(125, 100), b = s.front(125, 272); bit('E', E(a[0], a[1], 50), 6); at('cone', 0, 0, 1, 0, () => r('R', E(a[0], a[1], 19), 5)); bit('E', E(b[0], b[1], 80), 6); r('R', E(b[0], b[1], 38), 5); ink(ARC(b[0], b[1], 59, 200, 250), 4); ink(ARC(b[0], b[1], 59, 20, 70), 4) }
  // the lamp between them
  at('lamp', 236, 912, 1.42, 0, () => { bold(() => { r('R', VES('16,-104! 44,-66 42,-24 26,0!', .18)); r('Y', B('-34,-262! 34,-262! 70,-108! 0,-94 -70,-108!')) }, 3); ink(O('-43,-226 0,-216 43,-226'), 4); ink(O('-60,-146 0,-133 60,-146'), 4); for (const [x, y] of [[-32, -183], [0, -177], [32, -183]]) ink(NG(x, y, 10, 4), 2, true); ink(L('-30,-48 -20,-58 -10,-44 0,-54 10,-44 20,-58 30,-48'), 4) })
}),
scene('loomroom', "Weaver's Loom", () => {
  bg('Y', 5); r('S', Q(-10, 1240, 1520, 270), 5); r('B', Q(-10, 1200, 1520, 42), 5); for (const [a, b] of [[130, -130], [1300, 1560]]) ink(L([[a, 1240], [b, 1510]]), 4)
  // skeins on pegs, cones on a shelf
  r('B', RR(16, 170, 240, 34, 10), 5); each(3, i => at('skein', 60 + i * 76, 190, [[1, .94, 1.04][i], [1, .82, 1.22][i]], 0, () => { ink(L('0,-8 0,20'), 8); bit('RUG'[i], B('-10,10! -30,60 -34,160 -28,250 0,290 28,250 34,160 30,60 10,10!'), 5); ink(O('-2,50 -5,80 -3,106'), 4); ink(O('3,196 3,222 1,248'), 4); bit('S', B('-34,124! 0,136 34,124! 35,166! 0,178 -35,166!'), 5) }))
  r('B', Q(1250, 330, 270, 32), 5); r('B', Q(1250, 620, 270, 32), 5); 
  const cone = (x, y, k, c) => at('cone', x, y, k, 0, () => { bold(() => bit(c, B('-16,-180! 16,-180! 47,-42! 0,-28 -47,-42!')), 2); at('conefoot', 0, 0, 1, 0, () => r('S', B('-50,-44! 0,-30 50,-44! 50,0! -50,0!'), 5)); each(3, i => ink(O([[-14 - i * 7, -142 + i * 30], [0, -134 + i * 30], [12 + i * 7, -142 + i * 30]]), 4)) }), wool = (x, y, q, c) => { r(c, E(x, y, q), 5); ink(ARC(x - q * .5, y + q * .3, q * .8, -80, 10), 4); ink(ARC(x - q * .5, y + q * .3, q * 1.12, -76, -8), 4) }
  cone(1318, 330, 1.04, 'P'); wool(1428, 286, 42, 'K'); wool(1294, 584, 36, 'R'); wool(1368, 578, 42, 'G'); wool(1328, 520, 38, 'U'); cone(1436, 620, .78, 'P')
  // the loom: far posts, castle, warp
  const X0 = 400, X1 = 1100
  pen(5, () => { r('S', P([[X0 - 44, 240], [X1 + 44, 240], [X1 + 46, 700], [X0 - 46, 700]])); each(11, i => ink(L([[430 + i * 64, 246], [430 + i * 64, 684]]), 5)) })
  bold(() => { for (const x of [296, 1148]) r('B', B(`${x - 6},130! ${x + 62},130! ${x + 56},700! ${x + 56},1420! ${x + 78},1450! ${x - 22},1450! ${x},1420! ${x},700!`)); r('B', B('262,64! 700,64! 750,40 800,64! 1238,64! 1238,140! 262,140!')) }, 5)
  for (const x of [324, 1176]) at('boss', 0, 0, 1, 0, () => r('Y', ROUND(x, 102, 20, 6), 4)); each(9, i => ink(NG(430 + i * 80, 102, 12, 4), 2, true))
  // the frames with their heddles
  pen(5, () => { for (const [y, c] of [[230, 'O'], [430, 'O']]) { r(c, Q(360, y, 780, 38)); } each(11, i => bit('K', E(430 + i * 64, 348 + (i % 2 ? 22 : -22), 18, 27), 4)); for (const x of [470, 1030]) ink(L([[x, 142], [x, 228]]), 7) })
  // the beater with its reed
  bold(() => { r('B', RR(282, 540, 936, 46, 14)); r('B', RR(268, 662, 964, 66, 18)) }, 4)
  // the finished cloth runs down onto its roller
  bold(() => { r('B', RR(X0 + 60, 880, X1 - X0 - 120, 70, 24)); r('S', P([[X0, 732], [X1, 732], [X1, 1190], [X0, 1190]])) }, 5)
  const M = (u, v) => { return [X0 + u * (X1 - X0), v] }, quad = (c, ...p) => r(c, P(p.map(q => M(...q))), 5)
  const tri = (y0, y1, n, a, b) => { each(n, i => quad(a[i % a.length], [i / n, y1], [(i + .5) / n, y0], [(i + 1) / n, y1])); each(n - 1, i => quad(b, [(i + .5) / n, y0], [(i + 1.5) / n, y0], [(i + 1) / n, y1])) }
  quad('R', [0, 734], [1, 734], [1, 770], [0, 770]); quad('S', [0, 770], [1, 770], [1, 866], [0, 866]); tri(770, 866, 7, 'UGU', 'P'); quad('R', [0, 866], [1, 866], [1, 902], [0, 902])
  quad('S', [0, 902], [1, 902], [1, 1062], [0, 1062]); each(5, i => { const a = i / 5, b = (i + 1) / 5, m = (a + b) / 2, q = (s, c) => quad(c, [m, 982 - 80 * s], [m + s / 10, 982], [m, 982 + 80 * s], [m - s / 10, 982]); q(1, i % 2 ? 'G' : 'U'); q(.42, 'Y'); const [x, y] = M(m, 982); dot(x, y, 6) })
  quad('R', [0, 1062], [1, 1062], [1, 1098], [0, 1098]); tri(1098, 1188, 7, 'GUG', 'P')
  bold(() => { r('O', RR(252, 1176, 996, 84, 34)); r('S', B([`${X0 - 20},1172!`, `${X1 + 20},1172!`, `${X1 + 30},1218`, `${X1 + 20},1266!`, `${X0 - 20},1266!`, `${X0 - 30},1218`].join(' '))) }, 4); each(12, i => ink(NG(430 + i * 58, 1219, 12, 4), 2, true))
  // shuttle on the cloth
  at('shuttle', 742, 624, .96, 0, () => { bold(() => r('O', B('-190,-10! -110,-36 110,-36 190,-10! 120,36 -120,36')), 4); r('P', RR(-92, -20, 184, 40, 19), 5); each(3, i => ink(L([[-36 + i * 32, -9], [-28 + i * 32, 9]]), 4)) })
  // the treadles: cords hang them from the lower bar, their near ends are hinged to a beam on the floor
  each(4, i => ink(L([[570 + i * 120, 1300], [570 + i * 120, 1352]]), 7)); r('B', RR(344, 1266, 812, 40, 8), 6)
  at('floorbeam', 0, 0, 1, 0, () => bold(() => r('B', RR(366, 1424, 768, 40, 8)), 3))
  each(4, i => bold(() => r('O', P([[542 + i * 120, 1334], [598 + i * 120, 1334], [612 + i * 120, 1440], [528 + i * 120, 1440]])), 3)); each(4, i => { dot(570 + i * 120, 1354, 7); for (const [y, w] of [[1384, 20], [1404, 22]]) ink(L([[570 + i * 120 - w, y], [570 + i * 120 + w, y]]), 4) })
  // the basket with yarn
  at('yarn', 1330, 1470, 1.05, 0, () => { bold(() => { for (const [x, y, q, c] of [[-62, -176, 62, 'R'], [66, -180, 58, 'U'], [2, -214, 60, 'P']]) { r(c, E(x, y, q)); for (const m of { R: ['-110,-172 -106,-196 -88,-216', '-90,-172 -86,-184 -76,-194'], U: ['112,-174 108,-198 92,-216', '94,-174 90,-186 80,-196'], P: ['-32,-228 -12,-222 2,-206 8,-184', '-18,-250 8,-242 26,-220 32,-194', '10,-262 32,-250 46,-232'] }[c]) ink(O(m), 4) } r('B', B('-150,-160! 150,-160! 122,0! -122,0!')) }, 4); ink(L('-140,-128 140,-128'), 5); each(2, j => each(5, i => { const x = (i - 2) * (48 - j * 4), y = -88 + j * 50; for (const d of [-13, 0, 13]) ink((i + j) % 2 ? L([[x + d, y - 16], [x + d, y + 16]]) : L([[x - 16, y + d], [x + 16, y + d]]), 4) })) })
  at('ball', 176, 1394, 1, 0, () => { bold(() => r('G', E(0, 0, 80)), 4); ink(ARC(-40, 24, 64, -84, 20), 4); ink(ARC(-40, 24, 90, -80, 4), 4); ink(O('-26,78 -58,92 -94,86 -112,66 -136,64 -150,82'), 6) })
}),
scene('potterystudio', "Potter's Wheel", () => {
  cam(750, 440, 1600); bg('M', 5); for (const x of [67, 210, 353, 496, 639, 782, 925, 1040, 1211, 1354]) ink(L([[x, -10], [x, 1090]]), 4)
  // the window over the shelf
  pen(5, () => { r('K', Q(930, 32, 440, 498)); r('G', B('930,440! 1040,370 1180,420 1280,360 1370,400! 1370,530! 930,530!')); r('B', plus(Q(890, -12, 520, 582), hole(Q(930, 32, 212, 498), 1036), hole(Q(1158, 32, 212, 498), 1264))); r('B', Q(870, 560, 560, 36)) })
  // ware on two shelves
  const thin = f => pen(5, f)
  const ware = (x, y, k, f) => at('ware', x, y, k, 0, () => f())
  for (const [y, w] of [[330, 586], [640, 532]]) { r('B', Q(30, y, w, 36), 5); for (const x of [96, w - 40]) r('B', B(`${x - 18},${y + 36}! ${x + 18},${y + 36}! ${x + 16},${y + 76} ${x},${y + 96}! ${x - 16},${y + 76}`), 5) }
  ware(112, 330, .82, () => { thin(() => { r('Y', T('34,-200 84,-208 118,-176 112,-126 66,-84', [24, 24, 23, 22, 22])); r('Y', VES('50,-230! 44,-180 88,-90 54,0!', .16)) }); ink(O('-62,-116 0,-102 62,-116'), 4); ink(O('-66,-80 0,-64 66,-80'), 4) })
  ware(316, 330, .84, () => { thin(() => r('U', VES('24,-250! 22,-190 74,-110 70,-40 40,0!', .16))); for (const [x, y] of [[-34, -110], [0, -84], [36, -110], [-30, -52], [30, -52]]) dot(x, y, 8) })
  ware(504, 330, .88, () => { thin(() => { r('G', VES('100,-90! 84,-26 40,0!', .14)); r('Y', VES('88,-160! 76,-106 46,-80!', .14)) }); ink(O('-76,-52 -57,-36 -38,-50 -19,-34 0,-48 19,-34 38,-50 57,-36 76,-52'), 4); each(4, i => dot(-45 + i * 30, -118 + (i % 3 ? 5 : 0), 7)) })
  ware(142, 640, .86, () => { thin(() => { for (const s of [-1, 1]) r('G', plus(E(s * 76, -124, 62, 60), hole(E(s * 80, -124, 25, 25), s * 80))); r('G', VES('54,-190! 48,-160 80,-90 46,0!', .16)) }); ink(L(Array.from({ length: 7 }, (_, i) => [-48 + i * 16, i % 2 ? -76 : -96])), 5) })
  ware(418, 640, .8, () => { thin(() => { r('Y', plus(E(104, -84, 68, 64), hole(E(110, -84, 27, 26), 110))); r('Y', B('-84,-24! -136,-50 -148,-100 -176,-132! -146,-152! -112,-124 -104,-92 -74,-94!')); r('Y', B('-96,-20 -84,-120 0,-156 84,-120 96,-20 60,0 -60,0')); r('Y', B('-46,-134! -30,-156 0,-162 30,-156 46,-134! 0,-124')) }); dot(0, -172, 14, 12); ink(O('-74,-62 0,-46 74,-62'), 4); ink(O('-78,-44 0,-28 78,-44'), 4) })
  // apron on its peg, tools on theirs
  r('B', RR(1290, 612, 190, 36, 10), 5)
  at('apron', 1396, 664, .84, 0, () => { dot(0, -20, 11); at('loop', 0, 0, 1, 0, () => bold(() => r('G', B('-52,56! -62,4 -40,-50 0,-68 40,-50 62,4 52,56! 14,56! 24,8 15,-16 0,-26 -15,-16 -24,8 -14,56!')), 1)); bold(() => { r('G', B('-54,50! 54,50! 60,120 96,176! 104,330! 0,344 -104,330! -96,176! -60,120')) }, 1); r('Y', B('-62,214! 62,214! 58,284 0,294 -58,284!'), 5); ink(L('0,232 0,272'), 4); ink(L('-32,78 32,78'), 4) })
  // the floor
  r('S', Q(-10, 1090, 1520, 420), 5); each(7, i => seg(4, [-900 + i * 550, 1500, 0], [-900 + i * 550, 1500, 1010])); r('B', Q(-10, 1062, 1520, 40), 5)
  // the kick wheel: frame, fly wheel on its shaft, and the bearing the shaft turns in
  bold(() => {
    for (const x of [316, 1244]) face('B', [x - 36, 960, 430], [x + 36, 960, 430], [x + 36, 1440, 430], [x - 36, 1440, 430])
    r('E', Q(758, 1230, 44, 150)); r('B', Q(330, 1398, 900, 46)); r('Y', B('738,1352! 822,1352! 834,1400! 726,1400!'))
    slab('E', 'E', 780, 1164, 206, 46, 44); slab('B', 'B', 780, 1138, 66, 16, 20)
    r('E', Q(758, 900, 44, 240))
    for (const x of [346, 1214]) face('B', [x - 40, 960, 40], [x + 40, 960, 40], [x + 40, 1470, 40], [x - 40, 1470, 40])
    box(780, 960, 240, 1010, 70, 480, ['B', 'B', 'S'])
  }, 5)
  bit('B', E(780, 1150, 66, 21), 6); r('E', B('758,961! 802,961! 802,1142! 792,1147 780,1149 768,1147 758,1142!'), 5)
  // tray, wheel head and the new pot
  at('pot', ...V(776, 880, 270), .9, 0, () => {
    // the splash pan round the wheel head: its far wall behind, its near wall before the wheel
    bold(() => { r('Y', VES('250,-62! 248,-34 232,8!', .24)); r('Y', E(0, -62, 250, 60)) }, 4); at('in', 0, 8, 1, 0, () => { r('S', E(0, -68, 218, 46), 5); ink(E(0, -68, 218, 46), 5); r('E', E(0, -98, 160, 26), 5); r('E', E(0, -98, 164, 29), 5); ink(E(0, -98, 164, 29), 5) })
    at('up', 0, -30, 1.03, 0, () => {
    bold(() => { r('O', VES('112,-404! 74,-352 86,-300 158,-200 128,-96 74,-58!', .18)); r('B', E(0, -404, 112, 29)) }, 5)
    for (const [y, w] of [[-318, 50], [-268, 78], [-220, 112], [-170, 116], [-122, 98]]) ink(O([[-w, y - 4], [-w * .55, y + 8], [0, y + 12], [w * .55, y + 8], [w, y - 4]]), 5) }) })
  // the potter's work: a lump of clay and a sponge, the water bowl, tools in their jar
  { const [x, y] = V(1146, 890, 270); at('jar', x, y, 1.02, 0, () => { for (const [u, a, k] of [[-27, -15, 0], [1, 0, 1], [29, 15, 2]]) at('tool', u, -90, 1, a, () => { if (k === 0) bit('B', B('-16,20! -16,-54 -32,-86 -26,-120 0,-130 26,-120 32,-86 16,-54 16,20!'), 5); if (k === 1) bit('Y', B('-17,20! -17,-90 -22,-124 0,-160! 22,-124 17,-90 17,20!'), 5); if (k === 2) { bit('E', RR(-17, -62, 34, 82, 6), 5); bit('G', B('-17,-62! -28,-96 0,-142! 28,-96 17,-62!'), 5) } }); bold(() => r('U', VES('54,-100! 56,-50 46,0!', .2)), 3); ink(O('-50,-66 0,-54 50,-66'), 4); ink(O('-50,-44 0,-32 50,-44'), 4) }) }
  { const [x, y] = V(474, 890, 170); at('bowl', x, y, 1, 0, () => { bold(() => { r('G', VES('92,-78! 78,-24 40,0!', .2)) }, 4); r('K', E(0, -78, 78, 15), 5); ink(E(0, -78, 78, 15), 5); ink(O('-66,-40 0,-24 66,-40'), 4) }) }
  { const [x, y] = V(396, 890, 110); at('sponge', x, y, .9, 0, () => { bold(() => r('Y', B('-52,0 -60,-30 -44,-54 0,-58 44,-54 60,-30 52,0 0,6')), 3); for (const [u, v, q] of [[-28, -34, 8], [6, -40, 6], [30, -26, 8], [-4, -16, 7]]) dot(u, v, q * .7, q * .6) }) }
  // the water bucket and a jug that dries
  at('bucket', 172, 1436, 1.0, 0, () => { bold(() => at('bail', 0, 0, 1, 0, () => r('E', B('-116,-182! -120,-262 -72,-324 0,-342 72,-324 120,-262 116,-182! 86,-182! 88,-254 50,-296 0,-308 -50,-296 -88,-254 -86,-182!'))), 2); bold(() => r('U', VES('124,-190! 96,0!', .18)), 5); r('K', E(0, -190, 104, 17), 5);  bit('B', T('14,-190 48,-280 74,-352', [17, 17, 17]), 5); ink(O('-84,-50 0,-34 84,-50'), 5) })
  at('dry', 1384, 1450, 1, 0, () => { bold(() => r('U', VES('44,-262! 38,-214 92,-120 82,-40 50,0!', .16)), 5); r('S', B('-86,-150! 0,-132 86,-150! 92,-104! 0,-84 -92,-104!'), 5); ink(O('-60,-34 0,-22 60,-34'), 4) })
}),
scene('campervan', 'Inside the Camper Van', () => {
  cam(750, 470, 1200); const Zb = 1200, top = 1010, fl = 1420
  bg('S', 5)
  // side walls, roof, floor
  // the roof is a barrel: its height over the breadth, its boards along the van, and the ribs that carry it
  const vault = u => 118 - 150 * Math.sqrt(Math.max(0, 1 - ((u - 750) / 690) ** 2)), us = Array.from({ length: 61 }, (_, i) => 750 - 690 * Math.cos(Math.PI * i / 60)), arch = z => us.map(u => V(u, vault(u), z))
  pen(5, () => {
    r('Y', Q(-10, -10, 1520, 700))
    for (const x of [60, 1440]) { face('S', [x, 118, Zb], [x, 118, -300], [x, fl, -300], [x, fl, Zb]); each(2, i => { const z = 60 - i * 190; seg(4, [x, 118, z], [x, 752, z]); seg(4, [x, 800, z], [x, fl, z]) }); face('G', [x, 752, Zb], [x, 752, -300], [x, 800, -300], [x, 800, Zb]) }
    face('B', [60, fl, Zb], [1440, fl, Zb], [1440, fl, -300], [60, fl, -300]); each(5, i => seg(4, [290 + i * 230, fl, 300], [290 + i * 230, fl, -300]))
    for (const t of [-.8, -.48, -.16, .16, .48, .8]) { const u = 750 + 690 * t; seg(4, [u, vault(u), 1420], [u, vault(u), -300]) }
    for (const [z0, z1] of [[1200, 1080], [650, 540], [190, 80]]) r('B', P([...arch(z0), ...arch(z1).reverse()])) })
  // the open back: lake, hills, firs
  { const a = V(60, 40, Zb), b = V(1440, top, Zb), w = b[0] - a[0], h = b[1] - a[1], door = RR(a[0], a[1], w, h + 40, 60)
    pen(5, () => { within(door, () => { r('K', Q(a[0] - 5, a[1] - 5, w + 10, h + 60)); r('Y', E(a[0] + 508, a[1] + 100, 42)); r('L', P([[a[0] - 10, a[1] + 250], [a[0] + 130, a[1] + 110], [a[0] + 220, a[1] + 200], [a[0] + 370, a[1] + 60], [a[0] + 520, a[1] + 210], [a[0] + 600, a[1] + 150], [b[0] + 10, a[1] + 260], [b[0] + 10, a[1] + 300], [a[0] - 10, a[1] + 300]])); r('U', Q(a[0] - 10, a[1] + 292, w + 20, 200)) })
      r('S', P([[a[0] + 370, a[1] + 60], [a[0] + 422, a[1] + 112], [a[0] + 384, a[1] + 104], [a[0] + 356, a[1] + 126], [a[0] + 318, a[1] + 109]]));  for (const [x, y] of [[180, 340], [330, 372], [480, 336]]) ink(O([[a[0] + x - 40, a[1] + y], [a[0] + x - 20, a[1] + y - 8], [a[0] + x, a[1] + y], [a[0] + x + 20, a[1] + y - 8], [a[0] + x + 40, a[1] + y]]), 4)
      // the near shore, and on it the firs, a bush and stones
      within(door, () => { const [X, Y] = a; r('S', B([[X - 20, Y + 356], [X + 70, Y + 352], [X + 190, Y + 384], [X + 300, Y + 424], [X + 420, Y + 416], [X + 520, Y + 370], [X + 620, Y + 346], [X + 710, Y + 350], [X + 710, Y + 560], [X - 20, Y + 560]].map((p, i) => p.map(q => q.toFixed(1)).join(',') + ([0, 7, 8, 9].includes(i) ? '!' : '')).join(' ')))
        for (const [x, y, k, c] of [[206, 452, .84, 'M'], [92, 392, 1.2, 'G'], [604, 388, 1.28, 'G']]) at('fir', X + x, Y + y, k, 0, () => { bit('B', B('-15,-60! 15,-60! 18,-4 26,4! 0,8 -26,4! -18,-4'), 5); at('crown', 0, -34, 1, 0, () => { r('G', B('0,-216! 14,-176 36,-144! 18,-146! 28,-112 56,-82! 32,-84! 44,-52 74,-24! 0,-14 -74,-24! -44,-52 -32,-84! -56,-82! -28,-112 -18,-146! -36,-144! -14,-176')); ink(O('-20,-44 0,-38 16,-46'), 4); ink(O('-14,-100 0,-95 12,-102'), 4) }); ink(plus(O('-62,10 -48,4 -34,8'), O('34,9 48,4 64,11')), 4) })
        for (const [x, y] of [[448, 440], [524, 414]]) ink(plus(O([[X + x - 12, Y + y - 16], [X + x - 6, Y + y - 6], [X + x - 4, Y + y]]), O([[X + x, Y + y - 24], [X + x, Y + y]]), O([[X + x + 12, Y + y - 16], [X + x + 6, Y + y - 6], [X + x + 4, Y + y]])), 4) })
      r('O', plus(RR(a[0] - 30, a[1] - 28, w + 60, h + 100, 88), hole(door, a[0] + w / 2)), 6) }) }
  // wall windows with little curtains
  for (const s of [-1, 1]) { const X = 750 + s * 690, w = (z, y) => V(X, y, z)
    r('B', P([w(1040, 236), w(120, 236), w(120, 690), w(1040, 690)])); const glass = P([w(970, 290), w(190, 290), w(190, 640), w(970, 640)]); r('K', glass); within(glass, () => { r('G', B(s < 0 ? '100,560! 100,452 176,440 236,486 296,470 400,512 400,560!' : '1100,560! 1100,506 1180,470 1226,494 1290,438 1400,452 1400,560!')); r('U', Q(-10, 547, 1520, 200)); for (const [x, y] of s < 0 ? [[222, 572], [310, 563]] : [[1206, 566], [1296, 576]]) ink(O([[x - 26, y], [x - 13, y - 6], [x, y], [x + 13, y - 6], [x + 26, y]]), 4) }); ink(glass, 5)
    const n = 5, at0 = i => 1070 - i * 200, top0 = 206; const awn = B([w(1070, top0).join(',') + '!', w(70, top0).join(',') + '!', ...Array.from({ length: n }, (_, k) => { const i = n - k; return [w(at0(i), 352).join(',') + '!', w((at0(i) + at0(i - 1)) / 2, 400).join(',')] }).flat(), w(1070, 352).join(',') + '!'].join(' ')); r('R', awn)
    within(awn, () => each(n, i => r(i % 2 ? 'S' : 'R', P([w(at0(i), 190), w(at0(i + 1), 190), w(at0(i + 1), 420), w(at0(i), 420)]), 4))); ink(awn, 5) }
  // the bed across the back
  bold(() => { face('L', [60, top + 60, 300], [1440, top + 60, 300], [1440, fl, 300], [60, fl, 300]); r('U', P([V(60, top, Zb), V(1440, top, Zb), V(1440, top, 290), V(60, top, 290)])); r('U', W((u, v) => V(u, v, 290), B(`60,${top}! 1440,${top}! 1440,${top + 122}! 1210,${top + 140} 980,${top + 120} 750,${top + 140} 520,${top + 120} 290,${top + 140} 60,${top + 122}!`))) }, 5)
  const f = (u, v) => V(60 + u, top, Zb - v), zs = [330, 590, 760, 910], cs = 'YRGLS'; each(3, j => each(6, i => { const a = i * 230, k = (i * 2 + j) % 5, q = Q(a, zs[j], 230, zs[j + 1] - zs[j]); r(cs[k], W(f, q), 5); if (!i || i === 5 && j) return; const [x, y] = f(a + 115, (zs[j] + zs[j + 1]) / 2); if (k === 0) trio(x, y, .8); if (k === 1) { dot(x, y, 6, 4); dot(x - 34, y - 8, 6, 4); dot(x + 34, y + 8, 6, 4) } if (k === 2) ink(W(f, L([[a + 36, zs[j] + (zs[j + 1] - zs[j]) / 2], [a + 194, zs[j] + (zs[j + 1] - zs[j]) / 2]])), 5); if (k === 3) ink(NG(x, y, 11, 4), 2, true) }))
  each(2, i => { const p = [V(330 + i * 470, top + 172, 300), V(700 + i * 470, top + 172, 300), V(700 + i * 470, fl - 40, 300), V(330 + i * 470, fl - 40, 300)]; r('S', P(p), 5); const [x, y] = V(515 + i * 470, top + 234, 300); bit('Y', RR(x - 40, y - 14, 80, 28, 12), 5) })
  pillow(...V(300, top - 90, 900), 210, 160, -8, 'Y', () => each(2, i => ink(L([[-34, -12 + i * 26], [36, -12 + i * 26]]), 4))); pillow(...V(560, top - 74, 860), 170, 140, 9, 'R', () => { at('mark', 0, 0, 1, 0, () => r('S', ROUND(0, 0, 21, 6), 4)); dot(0, 0, 4) })
  // the quilt hangs over the front of the mattress, patch by patch, down to its wavy hem
  { const hem = W((u, v) => V(u, v, 290), B(`60,${top}! 1440,${top}! 1440,${top + 122}! 1210,${top + 140} 980,${top + 120} 750,${top + 140} 520,${top + 120} 290,${top + 140} 60,${top + 122}!`)); within(hem, () => each(6, i => { r('GRSYRG'[i], W((u, v) => V(u, v, 290), Q(60 + i * 230, top - 20, 230, 200)), 5); const [x, y] = V(175 + i * 230, top + 64, 290); if (i === 2 || i === 4) each(3, k => ink(NG(x - 50 + k * 50, y, 13, 4), 2, true)); if (i === 1 || i === 3) for (const h of [-24, 0, 24]) ink(L([[x - 58, y + h], [x + 58, y + h]]), 4) })); ink(hem, 6) }
  // the rug, woven in stripes
  { const at0 = (q, u) => V(420 - 20 * q + (820 + 80 * q) * u, fl, 230 - 215 * q); [[0, .32, 'Y'], [.32, .7, 'R'], [.7, 1, 'Y']].forEach(([a, b, c]) => r(c, P([at0(a, 0), at0(a, 1), at0(b, 1), at0(b, 0)]), 5)); each(19, i => { const a = at0(1, (i + .5) / 19); ink(L([a, [a[0], a[1] + 22]]), 4) }); each(7, i => ink(W((u, v) => at0(.51 + v, (i + .5) / 7 + u), P('0,-.08 .022,0 0,.08 -.022,0')), 2, true)) }
  // both halves of it are the same curve; the headstock lies on the quilt, over the edge of the mattress
  at('guitar', 1076, 1172, .98, 16, () => { const body = HALF(-34, [[34, -34, 88, -26, 96, 24], [100, 58, 78, 72, 78, 100], [78, 128, 122, 138, 124, 200], [126, 262, 72, 292, 0, 292]]), neck = SYM('0,-372! 38,-370! 32,-262! 21,-240! 23,58! 0,58!')
    bold(() => { r('O', body); r('B', neck) }, 4); r('B', neck, 6)
    ink(E(0, 98, 34), 3, true); ink(E(0, 98, 43), 5); at('bridge', 0, 0, 1, 0, () => r('B', RR(-54, 200, 108, 36, 9), 6)); for (const x of [-10, 0, 10]) ink(L([[x, 144], [x, 200]]), 3); ink(L('-21,-240 21,-240'), 7); for (const y of [-190, -140, -94, -52, -14, 22]) ink(L([[-9, y], [9, y]]), 5)
    for (const s of [-1, 1]) each(3, i => { const y = -350 + i * 37; ink(L([[s * 34, y], [s * 48, y]]), 8); dot(s * 53, y, 8, 11) }) })
  // the kitchen on the left
  bold(() => { const c = box(230, 1500, 60, 340, 560, 460, ['K', 'K', 'B']); r('S', W(c.front, RR(70, 40, 236, 120, 12)), 5); r('S', W(c.front, RR(70, 190, 236, 340, 12)), 5); r('Y', W(c.front, RR(94, 230, 120, 260, 10)), 5); each(4, i => ink(L([c.front(118 + i * 24, 246), c.front(118 + i * 24, 474)]), 4)); { const p = c.front(262, 350), q = c.front(188, 100); bit('B', RR(p[0] - 16, p[1] - 44, 34, 88, 12), 5); bit('B', RR(q[0] - 48, q[1] - 17, 96, 34, 12), 5) }
    r('S', W(c.right, Q(50, 44, 360, 210)), 5); r('S', W(c.right, Q(50, 296, 360, 220)), 5); r('O', W(c.right, Q(92, 84, 276, 130)), 5); r('O', W(c.right, Q(92, 336, 276, 140)), 5) }, 5)
  // the kettle, its round base in the middle of the ring
  { const [x, y] = V(226, 940, 40); r('S', E(x, y, 118, 42), 5); at('kettle', x, y - 14, 1, 0, () => {
    bold(() => { r('B', T('-62,-112 -66,-176 -34,-212 34,-212 66,-176 62,-112', [20, 20, 20, 20, 20, 20])); r('R', B('-70,-30! -112,-62 -128,-116 -152,-132! -132,-156! -98,-136 -84,-98 -60,-84!')); r('R', VES('40,-128! 80,-104 96,-60 74,0!', .34)); r('Y', B('-44,-126! -30,-144 0,-150 30,-144 44,-126! 0,-112')) }, 4)
    bit('R', E(0, -158, 17), 6); ink(E(-142, -144, 18, 7, -50), 5); ink(O('-86,-62 0,-32 86,-62'), 4) }) }
}),
scene('nursery', 'Quiet Nursery', () => {
  cam(520, 420, 1700); bg('M', 5)
  // wall: clouds and a balloon; window
  // a rail across the wall; the hearts of the paper stand in regular rows below it
at('wallrail', 0, 0, 1, 0, () => r('S', Q(-10, 506, 1520, 34), 5))
  each(5, j => each(9, i => { const x = 55 + i * 176 + (j % 2) * 88, y = 612 + j * 100; if ([[880, 0, 1510, 700], [100, 640, 920, 1110], [1270, 640, 1460, 1110], [1070, 930, 1460, 1110], [225, 560, 240, 640], [750, 560, 770, 640]].some(([a, b, c, e]) => x > a && x < c && y > b && y < e) || x < 20) return; at('paperheart', x, y, 1.05, 0, () => r('P', HEART, 4)) }))
  pen(5, () => {
    r('B', Q(84, 50, 256, 370)); r('K', Q(112, 78, 200, 314)); at('air', 212, 92, .74, 0, () => { r('Y', B('-100,110 -78,30 0,-2 78,30 100,110 70,184 36,230! -36,230! -70,184'), 5); for (const s of [-1, 1]) { ink(O([[s * 4, 0], [s * 40, 104], [s * 15, 228]]), 5); ink(L([[s * 34, 232], [s * 26, 286]]), 4) } bit('B', RR(-34, 286, 68, 50, 10), 5) })
    within(Q(1010, 70, 380, 460), () => { r('K', Q(1000, 60, 400, 480)); r('G', B('1000,430! 1090,380 1210,430 1320,370 1400,400! 1400,540! 1000,540!')) }); r('Y', E(1276, 170, 42)); r('S', plus(Q(970, 30, 460, 540), hole(Q(1010, 70, 182, 460), 1101), hole(Q(1208, 70, 182, 460), 1299))); r('S', Q(950, 566, 500, 34))
    for (const s of [-1, 1]) at('drape', 1200 + s * 250, 0, [s, 1], 0, () => { r('P', B('-80,10! 50,10! 60,300 50,650! 20,664 -14,650 -46,664 -84,650! -86,480 -102,320 -98,160')); ink(O('-40,20 -50,200 -30,400 -24,630'), 4); ink(O('6,20 10,300 14,630'), 4) }); r('B', RR(890, -4, 620, 30, 12)) })
  r('S', Q(-10, 1100, 1520, 410), 5); each(7, i => i !== 5 && seg(4, [-900 + i * 520, 1500, 0], [-900 + i * 520, 1500, 1000])); r('B', Q(-10, 1070, 1520, 34), 5)
  r('P', E(530, 1400, 500, 92), 5); r('K', E(530, 1396, 430, 68), 4)
  // the cot
  const F = 1390, z0 = 130, z1 = 500, x0 = 160, x1 = 880, top = F - 300
  const post = (x, z) => { if (z > 400) ink(P([V(x - 24, F - 640, z), V(x + 24, F - 640, z), V(x + 24, F - 290, z), V(x - 24, F - 290, z)]), 13); bold(() => face('B', [x - 24, F - 640, z], [x + 24, F - 640, z], [x + 24, F, z], [x - 24, F, z]), 4); const [u, v] = V(x, F - 664, z); bold(() => r('Y', E(u, v, 27)), 4) }
  at('backleg', 0, 0, 1, 0, () => { for (const x of [268, 772]) r('B', Q(x - 19, 1190, 38, 88), 6) })
  post(x0 + 34, z1); post(x1 - 34, z1)
  each(6, i => { const u = x0 + 90 + i * 98 - (i === 3 ? 26 : 0); face('B', [u, F - 545, z1], [u + 44, F - 545, z1], [u + 44, F - 280, z1], [u, F - 280, z1]) }); face('B', [x0 + 24, F - 600, z1], [x1 - 24, F - 600, z1], [x1 - 24, F - 545, z1], [x0 + 24, F - 545, z1])
  for (const [x, s] of [[x0, 1], [x1, -1]]) { face('O', [x, F - 600, z0], [x, F - 600, z1], [x, F - 250, z1], [x, F - 250, z0]) }
  face('P', [x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0])
  { const p = V(x0 + 130, top - 50, 380); at('pil', p[0], p[1], 1, -6, () => { bold(() => r('S', B('-88,-66! 0,-78 88,-66! 98,0 88,58! 0,70 -88,58! -98,0')), 3); ink(O('-78,-56 -64,-44 -60,-28'), 4); ink(O('78,-56 64,-44 60,-28'), 4) })
    const t = V(x0 + 290, top - 10, 300); at('ted', t[0], t[1], 1.02, 0, () => { bold(() => {
      for (const s of [-1, 1]) r('O', E(s * 60, -240, 31)); r('O', B('0,-142 -46,-130 -76,-80 -66,6! 66,6! 76,-80 46,-130')); r('O', B('0,-250 -56,-240 -78,-188 -56,-136 0,-122 56,-136 78,-188 56,-240'))
      for (const s of [-1, 1]) r('O', B([[s * 44, -126], [s * 78, -106], [s * 100, -66], [s * 88, -44], [s * 66, -54], [s * 52, -84]].map((p, i) => p.join(',') + (i ? '' : '!')).join(' '))) }, 3)
      r('S', E(0, -164, 36, 28), 5); for (const s of [-1, 1]) { dot(s * 28, -198, 6, 7);  } ink(B('-12,-180! 12,-180! 0,-166'), 3, true); ink(O('0,-166 0,-156'), 4); ink(O('-14,-152 0,-146 14,-152'), 4); r('R', B('0,-120! -40,-138 -40,-100! 0,-116! 40,-100! 40,-138!'), 5) }) }
  // the mattress behind the bars; its sheet lies above it, and above that stand the rear bars
  at('lining', 0, 0, 1, 0, () => face('Y', [x0, F - 420, z0], [x1, F - 420, z0], [x1, F - 120, z0], [x0, F - 120, z0]))
  at('sheet', 0, 0, 1, 0, () => face('P', [x0, F - 420, z0], [x1, F - 420, z0], [x1, F - 282, z0], [x0, F - 282, z0]))
  // the barred front, the paws on its rail, a blanket hung over it
  bold(() => { each(8, i => { const u = x0 + 62 + i * 82; face('B', [u, F - 400, z0], [u + 34, F - 400, z0], [u + 34, F - 140, z0], [u, F - 140, z0]) }); face('B', [x0, F - 150, z0], [x1, F - 150, z0], [x1, F - 96, z0], [x0, F - 96, z0]); face('B', [x0, F - 440, z0], [x1, F - 440, z0], [x1, F - 388, z0], [x0, F - 388, z0]) }, 2)
  { const [u] = V(x0 + 290, 0, 300), y = V(0, F - 440, z0)[1]; for (const s of [-1, 1]) at('paw', u + s * 72, y + 4, 1, 0, () => { bold(() => bit('O', B('-27,-8 -18,-26 0,-30 18,-26 27,-8 24,16 0,24 -24,16')), 3); ink(L('-9,4 -9,20'), 4); ink(L('9,4 9,20'), 4) })
    const g = (x, h) => V(x0 + x, F - h, z0 - 14).join(','); bold(() => r('U', B(`${g(418, 450)}! ${g(560, 456)} ${g(712, 450)}! ${g(712, 330)} ${g(712, 140)}! ${g(676, 127)} ${g(640, 140)}! ${g(603, 127)} ${g(566, 140)}! ${g(529, 127)} ${g(490, 140)}! ${g(451, 127)} ${g(412, 140)}! ${g(410, 330)}`)), 4)
    ink(O(`${g(426, 168)} ${g(554, 160)} ${g(682, 168)}`), 4); for (const [x, h] of [[490, 390], [618, 366], [492, 262], [620, 240]]) { const [a, b] = V(x0 + x, F - h, z0 - 14); at('stars', 0, 0, 1, 0, () => r('R', STAR(a, b, 36), 4)) } }
  post(x0, z0); post(x1, z0)
  // the mobile
  at('mobile', 600, 0, 1, 0, () => { ink(L('0,-10 0,120'), 6); r('B', RR(-20, 104, 40, 40, 14), 5); ink(O('0,140 -90,150 -190,196'), 8); ink(O('0,140 90,150 190,196'), 8); ink(O('0,142 -40,170 -66,216'), 7); ink(O('0,142 40,170 66,216'), 7)
    for (const [x, y, l] of [[-190, 196, 90], [-66, 216, 150], [66, 216, 80], [190, 196, 120]]) ink(L([[x, y], [x, y + l]]), 4)
    bold(() => { r('Y', STAR(-190, 334, 58, 5, .52)); r('Y', move1(B('16,-56! -26,-46 -52,-6 -36,42 6,60 44,40! 6,30 -10,-6'), -60, 420)); r('S', [['M', 2, 346], ['C', -34, 346, -34, 302, -2, 303], ['C', -6, 266, 44, 258, 56, 286], ['C', 82, 268, 108, 290, 96, 311], ['C', 122, 316, 118, 346, 92, 346], ['Z']]); r('Y', STAR(190, 364, 56, 5, .52)) }, 3); for (const [x, y] of [[-190, 330], [190, 360], [42, 312]]) { dot(x - 12, y, 4); dot(x + 12, y, 4); ink(O([[x - 9, y + 12], [x, y + 17], [x + 9, y + 12]]), 4) } })
  // the duck on wheels
  at('pull', 500, 1412, 1.2, 0, () => { bold(() => { r('B', RR(-92, -46, 184, 26, 8)); r('Y', B('-80,-70 -76,-100 -56,-112! -70,-160 -34,-186 0,-160 -4,-122! 36,-112 80,-146! 92,-90 60,-46! -60,-46!')); r('O', B('-64,-162! -98,-152 -104,-136 -94,-126 -60,-126!')) }, 4); for (const x of [-56, 56]) { bold(() => r('R', E(x, -10, 32)), 3); dot(x, -10, 6) } dot(-36, -156, 6, 7); ink(O('-6,-88 30,-96 60,-104 50,-70 14,-64'), 4); ink(O('-92,-32 -114,-6 -138,10 -160,6 -162,-10 -148,-16'), 5) })
  // the rocking chair, turned half towards us: f runs to its front, w to our side of it, h up
  at('glider', 0, 0, 1, 0, () => { const G = (f, w, h) => [1212 - f * .72 + w * .66, 1342 + f * .22 + w * .24 - h], C = (...p) => p.map(q => Object.assign(G(...q), { corner: true }))
    const runner = w => r('O', T([[215, 62], [120, 18], [0, 2], [-120, 20], [-225, 70]].map(([f, h]) => G(f, w, h)), [15, 18, 19, 18, 15]))
    const leg = (f, w) => r('O', T([G(f * 1.06, w, 32), G(f, w, 120), G(f * .96, w, 214)], [17, 19, 17]))
    const arm = w => { r('O', T([G(118, w, 190), G(122, w, 270), G(118, w, 352)], [15, 18, 15])); r('O', T([G(168, w, 352), G(60, w, 364), G(-176, w, 372)], [19, 20, 17])) }
    bold(() => { runner(-132); leg(-120, -132); leg(118, -132); arm(-140) }, 4)
    bold(() => {
      // the back: a padded panel in a frame
      r('R', P([G(-150, -120, 200), G(-150, 120, 200), G(-220, 120, 596), G(-220, -120, 596)]))
      for (const w of [-130, 130]) r('O', T([G(-146, w, 190), G(-176, w, 380), G(-216, w, 590)], [18, 18, 16]))
      r('O', B([...C([-214, -156, 560]), G(-216, -130, 622), G(-218, 0, 650), G(-216, 130, 622), ...C([-214, 156, 560]), G(-214, 0, 574)]))
      leg(-120, 132)
      // the seat: its top, its front edge, its side
      r('O', P([G(160, -150, 176), G(160, 150, 176), G(160, 150, 212), G(160, -150, 212)])); r('O', P([G(160, 150, 176), G(-156, 150, 176), G(-156, 150, 212), G(160, 150, 212)]))
      r('O', P([G(160, -150, 212), G(160, 150, 212), G(-156, 150, 212), G(-156, -150, 212)]))
      // the cushion on it
      r('P', B([G(-130, -126, 254), G(0, -132, 266), G(132, -128, 254), G(150, -130, 234), G(146, -124, 212), G(152, 0, 208), G(146, 126, 212), G(120, 136, 212), G(0, 138, 208), G(-140, 132, 212), G(-140, 128, 256)]))
      leg(118, 132); runner(132); arm(146)
    }, 4)
    ink(O([G(150, -100, 234), G(154, 0, 232), G(146, 80, 234)]), 4)
    { const [x, y] = G(-184, 0, 470); at('charm', x, y, 1.5, 12, () => r('Y', HEART, 4)) }
  })
  // blocks and a toy
  at('blocks', 170, 1474, 1.06, 0, () => { bold(() => { r('R', Q(-84, -80, 80, 80)); r('Y', Q(0, -80, 80, 80)); r('U', move2(Q(-40, -80, 80, 80), 0, -80, -5)) }, 4); ink(plus(L('-60,-18 -44,-62'), L('-44,-62 -28,-18'), L('-54,-34 -34,-34')), 6); at('mark', 40, -43, .84, 0, () => ink(HEART, 2, true)); ink(O('16,-138 -8,-144 -22,-122 -10,-100 16,-104'), 6) })
}),
scene('stairwell', 'Under the Stairs', () => {
  bg('S', 5); papered(-10, 0, 1510, 960, 142, 118, off([[80, 370, 320, 670], [310, 170, 590, 490], [560, 30, 880, 270], [50, 780, 220, 960]], (x, y) => y < 850 - (x - 150) * 116 / 142 && sprout(x, y, 1.05)))
  r('O', Q(-10, 1380, 1520, 130), 5); for (const [a, b] of [[250, 170], [700, 690], [1150, 1210]]) ink(L([[a, 1380], [b, 1510]]), 4)
  const n = 9, w = 142, h = 116, x0 = 214, y0 = 1380, sx = i => x0 + i * w, sy = i => y0 - (i + 1) * h
  // pictures up the stairs
  pen(5, () => { at('p', 200, 520, 1, 0, () => { r('B', Q(-90, -120, 180, 240)); r('K', Q(-62, -92, 124, 184)); 
    within(Q(-62, -92, 124, 184), () => { r('R', B('-60,100! -54,52 -18,32 18,32 54,52 60,100!')); r('B', E(0, -56, 19)); r('B', B('0,-84 -40,-74 -52,-34 -42,8 -26,18 26,18 42,8 52,-34 40,-74')); r('S', E(0, 10, 16)); r('S', B('-33,-28! 0,-40 33,-28! 34,0 21,28 0,40 -21,28 -34,0')) }); ink(Q(-62, -92, 124, 184), 5)
    dot(-12, -8, 4); dot(12, -8, 4); ink(O('0,-4 3,6 -2,8'), 3); ink(O('-9,16 0,20 9,16'), 4); dot(0, 70, 5) }); at('p', 450, 330, 1, 0, () => { r('B', E(0, 0, 104, 128)); r('M', E(0, 0, 74, 98)); ink(O('0,72 3,30 0,-10'), 5); at('flower', 0, 0, 1, 0, () => { r('R', ROUND(0, -36, 27, 6), 4); r('G', PET(2, 34, -28, 2, 56, 31, .5), 4); r('G', PET(2, 48, -152, 2, 54, 31, .5), 4) }); dot(0, -36, 6) }); at('p', 700, 150, 1, 0, () => { r('B', Q(-110, -90, 220, 170)); r('K', Q(-80, -60, 160, 110)); r('G', P('-80,50 -30,-20 10,24 40,-6 80,50')) }) })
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
  row(1092, 930, [[46, 112, 'R', 1], [42, 98, 'Y', 0], [50, 122, 'U', 2]]); at('radio', 1326, 930, 1, 0, () => { r('R', RR(-84, -112, 168, 112, 20), 5); at('speaker', 0, 0, 1, 0, () => r('S', E(-34, -56, 36), 5)); dot(-34, -56, 9); ink(L('18,-80 64,-80'), 5); dot(30, -40, 9); dot(60, -40, 9); dot(56, -112, 8, 6); ink(L('56,-116 20,-172'), 7); dot(18, -176, 8) })
  at('pot', 1040, 1120, .68, 0, () => { each(5, i => leaf([-22, 22, -8, 10, 0][i], -84, [-166, -14, -126, -54, -90][i], [104, 104, 120, 120, 126][i], 56, i % 2 ? 'M' : 'G')); r('O', VES('58,-92! 50,-50 40,0!', .16)) }); row(1160, 1120, [[52, 126, 'O', 3], [44, 110, 'G', 0], [50, 134, 'Y', 1], [46, 118, 'R', 1, 14]])
  // cushions, blanket and lantern in the den
  bold(() => { at('bench', 0, 0, 1, 0, () => r('S', Q(606, 1316, 780, 64))); r('U', RR(590, 1236, 812, 86, 24)) }, 4); ink(L('622,1294 1370,1294'), 4); for (const x of [800, 996, 1192]) ink(L([[x, 1336], [x, 1364]]), 4)
  pillow(1300, 1240, 160, 122, 9, 'Y', () => { for (const [x, y] of [[-28, -26], [6, -30], [34, -16], [-14, 2], [20, 8], [-34, 26], [2, 32], [34, 30]]) dot(x, y, 4, 4.4) }); pillow(1146, 1236, 158, 128, -9, 'R', () => each(3, i => ink(L([[-24 + i * 24, -60], [-24 + i * 24, 60]]), 4)))
  // the open book lies flat on the seat
  at('read', 800, 1276, 1.1, 0, () => { ink(B('-168,8! -132,-70! 132,-70! 168,8! 0,16'), 13); r('R', B('-168,8! -132,-70! 132,-70! 168,8! 0,16')); for (const s of [1, -1]) { const pg = B(`0,-2! ${s * 70},-24 ${s * 152},-6! ${s * 120},-88! ${s * 58},-106 0,-82!`); bit('S', pg, 6); for (const [y, a, b] of [[-54, 30, 92], [-34, 32, 100]]) ink(O([[s * a, y + 4], [s * 60, y - 13], [s * b, y - 3]]), 4) } })
  // treads
  each(n + 1, i => { r('B', RR(sx(i) - 20, sy(i) - 14, w + 34, 34, 8), 5) })
  // balusters, rail and newel
  const rail = x => 1052 - (x - 150) * h / w
  each(n, i => { for (const u of [14, 85]) { const x = sx(i) + u, t = rail(x) + 14, b = sy(i) - 12; if (b < -20) continue; const g = b - t, q = v => t + g * v
    r('Y', B([[14, 0, 1], [14, .15, 1], [9, .17], [15, .2], [9, .23], [10, .36], [20, .56], [19, .64], [9, .73], [16, .77], [9, .81], [14, .83, 1], [14, 1, 1], [-14, 1, 1], [-14, .83, 1], [-9, .81], [-16, .77], [-9, .73], [-19, .64], [-20, .56], [-10, .36], [-9, .23], [-15, .2], [-9, .17], [-14, .15, 1], [-14, 0, 1]].map(([a, v, c]) => `${x + a},${q(v)}${c ? '!' : ''}`).join(' ')), 5); } })
  bold(() => { r('R', P([[130, rail(130) - 22], [1520, rail(1520) - 22], [1520, rail(1520) + 24], [130, rail(130) + 24]])) }, 4)
  bold(() => { r('B', Q(96, 1000, 76, 380)); r('B', Q(80, 960, 108, 44)); r('B', Q(80, 1330, 108, 50)); r('Y', E(134, 914, 48)) }, 5); ink(L('118,1030 118,1300'), 4); ink(L('150,1030 150,1300'), 4)
}),
]
