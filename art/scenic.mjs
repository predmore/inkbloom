import * as s from './shapes.mjs'
import { scene, r, ink, dot, at, each, bg, land, pen, bold, within, short, ticks, rnd, B, O, P, E, L, Q, T, F, pol } from './kit.mjs'
// ---- shared by the pages of the first 24
export const put = (sh, x, y, rot = 0, k = 1) => s.move(sh, { x, y, rot, sx: k, sy: Math.abs(k) })
// The ids that saves and tests of 1.x know: named(page, { 'sun-1': 'sun' }).
export const named = (d, ids) => { for (const it of d.items) for (const k of ['id', 'around']) if (ids[it[k]]) it[k] = ids[it[k]]; return d }
// An outline of round bumps through the points; the stretch after a point with "!" runs straight. h: how far they swell.
export const PUFFS = (t, h = .42) => { const k = t.trim().split(/\s+/), p = k.map(q => q.replace('!', '').split(',').map(Number)), side = p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) < 0 ? -1 : 1
  return [['M', ...p[0]], ...p.map((a, i) => { const b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], q = 1.33 * h * side; return k[i].endsWith('!') ? ['L', ...b] : ['C', a[0] + y * q, a[1] - x * q, b[0] + y * q, b[1] - x * q, ...b] }), ['Z']] }
// A cloud with a flat foot; from the notches between its bumps the line runs on a little way inside.
const CLOUDS = ['-190,0 -176,-62 -112,-104 -10,-122 84,-88 150,-46 178,0!', '-150,0 -140,-54 -70,-92 24,-84 104,-48 134,0!', '-240,0 -222,-52 -150,-86 -84,-134 24,-140 112,-104 172,-54 236,-40 252,0!']
export const cumulus = (x, y, k = 1, c = 'M', v = 0, flip = 1) => at('cloud', x, y, [k * flip, k], 0, () => {
  r(c, PUFFS(CLOUDS[v])); for (const curl of CURLS(CLOUDS[v])) ink(curl, 4)
})
const CURLS = t => { const p = t.split(' ').map(q => q.replace('!', '').split(',').map(Number))
  return p.slice(1, -1).flatMap(([a, b], i) => { if (i % 2 && p.length > 6) return []; const [u, w] = p[i], l = Math.hypot(a - u, b - w), n = [-(b - w) / l, (a - u) / l], t = [(a - u) / l, (b - w) / l], q = (f, g) => [a + n[0] * l * f - t[0] * l * g, b + n[1] * l * f - t[1] * l * g]; return [O([[a, b], q(.2, .02), q(.36, .12), q(.46, .28)])] }) }
// A cloud that is round on all sides, as an outline and the lines in it.
const ROUND = '-190,0 -176,-62 -112,-104 -10,-122 84,-88 150,-46 164,0 104,30 10,40 -96,34'
export const PUFFBALL = [PUFFS(ROUND), CURLS(ROUND.split(' ').slice(0, 7).join(' ')).flat()]
export const puffball = (x, y, k = 1, c = 'M', flip = 1) => at('cloud', x, y, [k * flip, k], 0, () => { r(c, PUFFBALL[0]); ink(PUFFBALL[1], 4) })
// Counts an area that is no longer drawn, or now drawn elsewhere, so that the ids after it stay as they are. `c`: a color of the page.
export const gone = c => within(Q(-99, -99, 1, 1), () => r(c, Q(0, 0, 1, 1)))
// Lines that would run up to the edge of the page end before it, so that they cut nothing off there. Only inside scene().
export const onPage = draw => short(Q(0, 0, 1500, 1500), draw)
// A gull on the wing. v 0: from the front, wings up; 1: from the side, gliding. With a color it is an area, without one a black
// silhouette for the distance.
export const gull = (x, y, k = 1, v = 0, rot = 0, c = '') => at('gull', x, y, k, rot, () => {
  const put = sh => c ? r(c, sh, 5) : ink(sh, 2, true)
  if (v === 0) put(c ? B('-114,-30! -88,-64 -48,-62 -16,-22! 0,-32 16,-22! 48,-62 88,-64 114,-30! 82,-34 52,-16 28,16! 16,36 0,44 -16,36 -28,16! -52,-16 -82,-34') : B('-104,-30! -78,-58 -44,-52 -14,-14! 0,-22 14,-14! 44,-52 78,-58 104,-30! 74,-36 46,-26 22,8! 14,26 0,32 -14,26 -22,8! -46,-26 -74,-36'))
  else { put(B('-78,8! -56,-14 -32,-16 -8,-12! -36,-60 -18,-100 28,-122! 24,-78 32,-40 46,-12! 76,-8 108,6! 90,26 42,36 -12,34 -54,24!')); if (c) dot(-52, 0, 4) }
})
// An open bloom, 100 in radius before `k`: n petals in two layers, seen at a slant when sq is below 1. tip: round, cleft or point.
export const bloom = (x, y, k, { n = 8, c = 'P', c2 = c, heart = 'Y', sq = 1, tilt = 0, turn = 0, wide = 1, tip = 'round', core = 25, veins = 1 } = {}) => at('bloom', x, y, [k, k * sq], tilt, () => {
  const w = 92 * Math.sin(Math.PI / n) * wide, end = { round: `90,${-w * .7} 100,0 90,${w * .7}`, cleft: `92,${-w * .74} 101,${-w * .3} 92,0! 101,${w * .3} 92,${w * .74}` }[tip]
  const pet = tip === 'point' ? [['M', core * .6, 0], ['C', 36, -w * 1.3, 76, -w * 1.15, 104, 0], ['C', 76, w * 1.15, 36, w * 1.3, core * .6, 0], ['Z']] : B(`${core * .6},0! 34,${-w * .5} 64,${-w} ${end} 64,${w} 34,${w * .5}`), order = [...Array(n).keys()].sort((a, b) => a % 2 - b % 2)
  for (const i of order) { const a = turn + i * 360 / n, f = sh => s.move(sh, { rot: a }); r(i % 2 ? c2 : c, f(pet)); if (veins) ink(f(s.join(L('42,0 70,0'), ...(veins > 1 ? [O(`46,${-w * .3} 60,${-w * .42} 74,${-w * .4}`), O(`46,${w * .3} 60,${w * .42} 74,${w * .4}`)] : []))), 4) }
  r(heart, E(0, 0, core)); each(9, i => dot(...pol(0, 0, core * .74, i * 40 + 10), 2.6 / k))
})
// A bud on its stalk, 140 high from (x, y).
export const bud = (x, y, k, rot, c = 'P', c2 = 'R', g = 'G') => at('bud', x, y, k, rot, () => {
  r(c2, B('0,-16! -30,-60 -22,-112 0,-142! 22,-112 30,-60')); for (const m of [1, -1]) r(c, F(B('2,-6! 40,-16 60,-62 32,-124! 8,-96 -4,-56'), 0).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? q : -m * q)]))
  r(g, B('-12,2! -40,-10 -58,-52! -28,-34 -14,-34 0,-58! 14,-34 28,-34 58,-52! 40,-10 12,2!')); ink(L('0,-4 0,-34'), 4)
})
// A leaf from (x, y) towards `a`: l long, w wide, its tip bent; `veins` pairs of side veins that stop short of the edge.
export const LEAF = (x, y, a, l, w = l * .42, bend = 0) => s.move([['M', 0, 0], ['C', l * .14, -w * .66, l * .6, -w * .7 + bend, l, bend], ['C', l * .66, w * .62 + bend, l * .2, w * .68, 0, 0], ['Z']], { x, y, rot: a })
export const leafy = (c, x, y, a, l, w = l * .42, bend = 0, veins = 3) => { r(c, LEAF(x, y, a, l, w, bend)); const q = t => [l * t, bend * t * t], v = [['M', ...q(.06)], ['C', l * .3, bend * .06, l * .6, bend * .4, ...q(.84)]]
  each(veins, i => { const u = .2 + i * .46 / Math.max(1, veins - 1), [m, n] = q(u); v.push(['M', m, n], ['L', m + l * .12, n - w * .22], ['M', m, n], ['L', m + l * .12, n + w * .22]) }); ink(s.move(v, { x, y, rot: a }), 4) }
// A broad blade of grass from its foot, and a tuft of them with the near ones in front.
export const BLADE = (x, y, h, lean, w) => [['M', x - w / 2, y], ['C', x - w * .5, y - h * .45, x + lean * .3 - w * .4, y - h * .8, x + lean, y - h], ['C', x + lean * .45 + w * .4, y - h * .72, x + w * .55, y - h * .4, x + w / 2, y], ['Z']]
export const sheaf = (x, y, h, n = 5, c = 'G', c2 = 'M', spread = 1) => at('grass', x, y, 1, 0, () => { const o = Array.from({ length: n }, (_, i) => i - (n - 1) / 2).sort((a, b) => Math.abs(b) - Math.abs(a)), w = Math.max(46, h * .24); o.forEach((k, i) => r(i % 2 ? c2 : c, BLADE(k * w * .86, 6, h * (1 - Math.abs(k) / n * .7) * rnd(.86, 1.08), k * h * .17 * spread + rnd(-.06, .06) * h, w))) })
// A few thin blades as ink.
export const tuftlet = (x, y, k = 1) => ink(put(s.join(O('-24,-30 -14,-16 -9,0'), O('-2,-46 -1,-22 0,0'), O('24,-34 14,-16 9,0')), x, y, 0, k), 4)
const nums = t => t.trim().split(/\s+/).map(q => q.replace(/[!^]/, '').split(',').map(Number)), mix = (p, t, a, n, b) => [p[0] + t[0] * a + n[0] * b, p[1] + t[1] * a + n[1] * b]
// LOCKS: an outline whose fur is set by hand. From a point with "^" to the next marked one hangs a single lock, its tip swept past
// that point; from a "!" the line runs smooth. `out` and `over`: how far the tip stands off and overshoots, in parts of the lock.
export function LOCKS(t, out = .3, over = .06, closed = true) {
  let k = t.trim().split(/\s+/); if (closed) { const f = k.findIndex(q => /[!^]/.test(q)); k = [...k.slice(f), ...k.slice(0, f), k[f]] }
  const p = nums(k.join(' ')), side = p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) < 0 ? -1 : 1, way = [['M', ...p[0]]]; let from = 0
  for (let i = 1; i < p.length; i++) if (/[!^]/.test(k[i]) || i === p.length - 1) {
    const a = p[from], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [d[1] * side, -d[0] * side], q = (o, u, v) => mix(o, d, u * l, n, v * l)
    if (k[from].endsWith('^')) way.push(['C', ...q(a, .3, .16), ...q(b, over - .42, out * .84), ...q(b, over, out)], ['C', ...q(b, over * .55, out * .62), ...q(b, over * .15, out * .24), ...b])
    else way.push(...(i - from === 1 ? [['L', ...b]] : s.curve(p.slice(from, i + 1)).slice(1)))
    from = i
  }
  return closed ? [...way, ['Z']] : way
}
// TWIN: closes the left or right half of an outline, given from top to bottom at x = axis, with its mirrored other half.
export function TWIN(half, axis = 0) {
  const back = [], q = v => v.map((n, i) => i % 2 ? n : 2 * axis - n); let p = half[0].slice(1)
  for (const [o, ...v] of half.slice(1)) { back.push(o === 'L' ? ['L', ...q(p)] : ['C', ...q([v[2], v[3], v[0], v[1], ...p])]); p = v.slice(-2) }
  return [...half, ...back.reverse(), ['Z']]
}

export const cabin = named(scene('cabin', 'Mountain Lake', () => {
  bg('K')
  pen(5, () => {
    r('Y', E(250, 250, 112)); each(18, i => ink(L([pol(250, 250, 132, i * 20), pol(250, 250, i % 2 ? 154 : 172, i * 20)]), 4))
    cumulus(1254, 176, .7, 'M', 2); cumulus(90, 470, .7, 'M', 0)
    // Peaks: a sunlit and a shaded side, snow, ribs of rock
    const peak = (x, y, w, h, c, c2) => { const f = q => q.split(' ').map(v => { const [a, b] = v.split(','); return [x + a * w, y + b * h] })
      r(c, P(f('0,0 -.2,.17 -.28,.32 -.5,.46 -.62,.64 -.84,.8 -1,1 .1,1 .01,.7 .06,.48 -.02,.3 .03,.16'))); r(c2, P(f('0,0 .03,.16 -.02,.3 .06,.48 .01,.7 .1,1 1,1 .8,.78 .66,.7 .5,.48 .34,.36 .2,.18')))
      r('M', P(f('0,0 -.2,.17 -.28,.32 -.22,.28 -.17,.4 -.11,.3 -.05,.44 .0,.33 .05,.45 .1,.31 .16,.42 .21,.3 .3,.33 .2,.18')))
      ink(O(f('.02,.06 .035,.16 .0,.26')), 4); for (const q of ['-.3,.5 -.36,.62 -.34,.74', '-.16,.52 -.2,.64 -.14,.76', '-.5,.62 -.54,.72', '.2,.52 .26,.64 .22,.76', '.4,.56 .46,.66 .44,.76']) ink(O(f(q)), 4) }
    peak(1330, 330, 420, 520, 'U', 'L'); peak(200, 500, 330, 360, 'U', 'L'); peak(690, 200, 560, 690, 'L', 'U')
    land('G', '-10,800 200,760 420,830 640,800 900,840 1200,800 1510,780')
  })
  const fir = (x, y, k, c, c2, n = 4) => at('fir', x, y, k, 0, () => { r('B', P('-18,-14 18,-14 24,96 -24,96'))
    each(n, i => { const w = 128 - i * 24, b = -i * 84, q = b - 170 + i * 8; r(i % 2 ? c2 : c, B(`0,${q}! ${w * .3},${q + 84} ${w * .62},${b - 34} ${w},${b}! ${w * .64},${b - 2} ${w * .54},${b + 22}! ${w * .28},${b + 2} ${w * .1},${b + 28}! ${-w * .14},${b + 4} ${-w * .4},${b + 25}! ${-w * .6},${b} ${-w},${b + 2}! ${-w * .6},${b - 34} ${-w * .3},${q + 84}`)); for (const m of [-1, 1]) ink(L([[m * w * .2, b - 60], [m * w * .34, b - 26]]), 4); ink(L([[0, b - 50], [0, b - 16]]), 4) }) })
  pen(5, () => { fir(70, 880, 1.1, 'G', 'M'); fir(300, 880, .95, 'M', 'G', 3); fir(570, 880, .9, 'G', 'M', 3); fir(1450, 850, 1.1, 'G', 'M') })
  pen(5, () => land('M', '-10,950 300,930 640,936 1000,950 1300,950 1510,936'))
  // Log cabin, built in space: x along the porch, y up, z back from the front wall; the eye is 6.5 high, above the eaves
  at('cabin', 0, 0, 1, 0, () => {
    const p = (x, y, z) => { const a = x * .825 - z * .565, d = 24 + x * .565 + z * .825; return [720 + 2050 * a / d, 447 + 2050 * (6.5 - y) / d] }, S = (...q) => P(q.map(v => p(...v)))
    const front = (x0, x1, y0, y1, z = 0) => S([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]), end = (z0, z1, y0, y1, x = 0) => S([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]), l = (a, b, w = 4) => ink(L([p(...a), p(...b)]), w)
    // Chimney of stone behind the ridge
    { const [x, y] = p(6.9, 7.6, 3); ink(O([[x + 2, y - 130], [x - 18, y - 164], [x + 14, y - 198], [x - 8, y - 236], [x + 20, y - 266]]), 5); ink(O([[x + 26, y - 132], [x + 16, y - 158], [x + 38, y - 182]]), 4)
      bold(() => { r('R', P([[x - 40, y - 92], [x + 40, y - 92], [x + 40, y + 50], [x - 40, y + 50]])); r('O', P([[x - 54, y - 122], [x + 54, y - 122], [x + 54, y - 90], [x - 54, y - 90]])) }, 4); for (const [a, b] of [[-18, -72], [18, -54], [-14, -34], [20, -16]]) ink(L([[x + a - 11, y + b], [x + a + 11, y + b]]), 4) }
    // Walls of logs: the gable end to the left, the front under the porch
    const gable = S([0, .9, 0], [0, .9, 6], [0, 4.6, 6], [0, 7.5, 3], [0, 4.6, 0]), wall = P([p(0, .9, 0), p(11, .9, 0), [p(11, .9, 0)[0], 640], p(9.4, 4.5, 0), p(0, 5.4, 0)])   // it runs on behind the last post
    bold(() => { r('O', gable); r('B', wall) }, 5)
    within(gable, () => each(7, i => r(i % 2 ? 'O' : 'B', end(-.2, 6.2, .9 + i * .529, .9 + (i + 1) * .529)))); ink(gable, 6)
    within(wall, () => each(6, i => r(i % 2 ? 'B' : 'O', i > 4 ? front(0, 1, 9, 9.5) : front(-.2, 11.4, .9 + i * .529, i > 3 ? 5.6 : .9 + (i + 1) * .529)))) // the sixth only counts: the fifth runs on up to the roof
    ; ink(wall, 6)
    for (const z of [1.4, 2.3, 3.7, 4.6]) l([0, 4.8, z], [0, z === 1.4 || z === 4.6 ? 5.3 : 5.05, z]); each(7, i => { const [x, y] = p(0, 1.165 + i * .529, 0); at('logend', x, y, 1, 0, () => r('Y', E(0, 0, 20, 20), 5)) })
    { const [x, y] = p(0, 5.5, 3.3); bold(() => r('Y', E(x, y, 21, 31)), 2) }
    bold(() => r('Y', end(1.75, 4.25, 2.1, 3.6)), 3); l([0, 2.1, 3], [0, 3.6, 3], 5); l([0, 2.85, 1.75], [0, 2.85, 4.25], 5); l([0, 1.95, 1.5], [0, 1.95, 4.5], 10)
    bold(() => { r('U', front(2.3, 3.95, .9, 3.45)); r('Y', front(7.6, 9.4, 2.3, 3.6)) }, 3); l([3.12, 1.2, 0], [3.12, 2, 0]); l([3.12, 2.4, 0], [3.12, 3.15, 0]); { const [x, y] = p(3.64, 2.05, 0); dot(x, y, 6) } l([8.5, 2.3, 0], [8.5, 3.6, 0], 5); l([7.6, 2.95, 0], [9.4, 2.95, 0], 5)
    // The porch: a deck of boards parallel to the wall, on a footing of stones, with steps at the door
    bold(() => { [0, 1.25, 3.1, 5.3, 6.6, 7.8].forEach((x, i, l) => r(i % 2 ? 'U' : 'L', front(x, l[i + 1] || 9, 0, .5, -2.2), 5)); each(4, i => r(i % 2 ? 'L' : 'U', end(i * 1.5, (i + 1) * 1.5, 0, .9), 5)); r('U', end(-2.2, 0, 0, .5), 5)
      r('S', S([0, .9, 0], [10.6, .9, 0], [9, .9, -2.2], [0, .9, -2.2])); r('Y', front(-.05, 9.05, .5, .9, -2.2), 5); r('Y', end(-2.2, 0, .5, .9), 5) }, 4)
    for (const [x, z, w] of [[.6, -1.1, 1.1], [2.4, -1.4, .9], [6.3, -1.1, 1]]) l([x, .9, z], [x + w, .9, z])
    // Rail and posts on the front edge of the deck
    bold(() => { each(5, i => r(i % 2 ? 'O' : 'L', front(4.56 + i * .78, 4.56 + (i + 1) * .78, .95, 1.84, -2), 5)); r('Y', front(4.5, 8.5, 1.82, 2.36, -2), 5) }, 2)
    for (const x of [.05, 4.02, 8.42]) { bold(() => r('Y', front(x, x + (x > 8 ? .66 : .58), .9, 4.1, -2), 5), 2); if (x < 8) for (const [a, y0, y1] of [[.18, 1.15, 1.7], [.4, 2.9, 3.4]]) l([x + a, y0, -2], [x + a, y1, -2]) }
    // Roof: the long slope, the flatter one over the porch, boards along the gable
    const tiles = (sh, z0, y0, z1, y1, rows) => { bold(() => r('R', sh), 5); within(sh, () => each(rows, j => { const at = q => [z0 + (z1 - z0) * q, y0 + (y1 - y0) * q], [z, y] = at(rows < 3 && !j ? .58 : (j + 1) / rows), [zu, yu] = at((j + .5) / rows); if (j < rows - 1) l([-.6, y, z], [9.6, y, z]); each(17, i => { const x = -.5 + (i + (j % 2 ? .5 : 0)) * .64; l([x, yu, zu], [x, y, z]) }) })); ink(sh, 6) }
    tiles(S([-.3, 3.9, -2.6], [9.55, 3.9, -2.6], [9.55, 4.65, 0], [-.3, 4.65, 0]), 0, 4.65, -2.6, 3.9, 2)
    tiles(S([-.3, 4.65, 0], [9.55, 4.65, 0], [9.55, 7.7, 3], [-.3, 7.7, 3]), 3, 7.7, 0, 4.65, 5)
    bold(() => { r('O', S([-.3, 7.7, 3], [-.3, 4.25, 6.4], [-.3, 3.35, 6.4], [-.3, 6.8, 3])); r('O', S([-.3, 7.7, 3], [-.3, 4.65, 0], [-.3, 3.9, -2.6], [-.3, 3.55, -2.6], [-.3, 4.25, 0], [-.3, 7.15, 3])) }, 4)
    // A broad stone step down to the path
    bold(() => { r('L', S([2.3, .52, -2.2], [3.95, .52, -2.2], [3.95, .42, -3.5], [2.3, .42, -3.5]), 5); r('U', S([2.3, .42, -2.2], [2.3, .42, -3.5], [2.3, 0, -3.5], [2.3, 0, -2.2]), 5); r('L', front(2.3, 3.95, 0, .42, -3.5), 5) }, 3)
    // Grass against the stones
    for (const [x, z, k] of [[0, 5.7, .9], [0, 3.9, .7], [0, 1.6, .9], [.9, -2.3, .8], [5.9, -2.3, .8], [7.2, -2.3, .7], [9, -2.3, 1]]) { const [a, b] = p(x - (z > 0 ? .1 : 0), 0, z); tuftlet(a, b + 14, k) }
  })
  // Lake, light on it, and the jetty that starts at the shore
  pen(5, () => { r('U', B('-20,1080! 200,1062 460,1080 700,1106 900,1130 1160,1156 1380,1140 1520,1110! 1520,1520! -20,1520!')); const shine = (x, y, w) => r('K', B([[x - w, y], [x - w * .5, y - 22], [x + w * .1, y - 17], [x + w * .5, y - 27], [x + w, y - 2], [x + w * .5, y + 22], [x, y + 17], [x - w * .5, y + 26]])); shine(330, 1130, 150); shine(90, 1210, 110); shine(700, 1180, 100); shine(1222, 1214, 84); shine(1206, 1376, 104); shine(560, 1470, 130) })
  for (const [x, y, w] of [[560, 1130, 50], [200, 1160, 40], [1190, 1296, 50], [240, 1480, 60], [780, 1430, 40], [1080, 1480, 50]]) ink(O([[x - w, y], [x - w * .4, y - 8], [x + w * .3, y + 5], [x + w, y - 3]]), 4)
  r('S', B('1078,1046! 1184,1016! 1160,1060 1090,1096 1066,1140! 944,1142! 964,1100 1020,1076')); for (const t of ['1100,1058 1128,1050', '1010,1088 1040,1090', '1060,1084 1084,1078', '976,1118 1006,1120']) ink(O(t), 4)
  const jl = q => 948 - 176 * q, jr = q => 1060 - 24 * q, jy = q => 1138 + 248 * q ** 1.05
  for (const q of [.34, .68, 1]) for (const [f, m] of [[jl, -1], [jr, 1]]) { const x = f(q) + m * 20, y = jy(q), h = 40 + q * 34; at('post', x, y, 1, 0, () => r('B', B([[-17, h], [-17, -h * .7], [-10, -h * .7 - 9], [10, -h * .7 - 9], [17, -h * .7], [17, h]].map((v, i) => Object.assign(v, { corner: i % 5 === 0 }))), 5)); ink(O([[x - 28, y + h], [x, y + h + 8], [x + 28, y + h]]), 4) }
  at('beam', 0, 0, 1, 0, () => bold(() => r('O', P([[jl(1), jy(1)], [jr(1), jy(1)], [jr(1), jy(1) + 36], [jl(1), jy(1) + 36]])), 3))
  bold(() => each(6, i => { const a = i / 6, b = (i + 1) / 6; r(i % 2 ? 'B' : 'O', P([[jl(a), jy(a)], [jr(a), jy(a)], [jr(b), jy(b)], [jl(b), jy(b)]])); if (i > 2) ink(L([[jl(b) + 30, (jy(a) + jy(b)) / 2], [jr(b) - 60, (jy(a) + jy(b)) / 2]]), 4) }), 4)
  // The canoe, tied to a post: three thwarts, and the paddle laid over them
  ink(O('706,1262 740,1306 770,1300 802,1262'), 5)
  bold(() => { r('R', B('96,1238! 160,1288 290,1326 420,1332 550,1322 660,1286 716,1232! 712,1330 650,1400 550,1430 290,1430 170,1398 106,1330!')); r('O', B('96,1238! 190,1252 310,1259 420,1260 530,1257 630,1247 716,1232! 660,1286 550,1322 420,1332 290,1326 160,1288')); r('Y', B('110,1332! 160,1366 290,1388 420,1392 550,1386 660,1362 706,1326! 690,1360 670,1382! 550,1416 420,1420 290,1416 146,1384!')) }, 5)
  within(B('96,1238! 190,1252 310,1259 420,1260 530,1257 630,1247 716,1232! 660,1286 550,1322 420,1332 290,1326 160,1288'), () => { for (const t of ['214,1230 252,1230 246,1340 206,1340', '374,1230 414,1230 412,1350 370,1350', '590,1230 626,1230 636,1340 598,1340']) r('B', P(t), 5) })
  for (const q of ['190,1330 280,1350 360,1356', '480,1358 570,1348 630,1330']) ink(O(q), 4)
  r('Y', put(B('-240,-15! -222,-17 -218,-6! -20,-6! 10,-20 60,-24 110,-20 124,0 110,20 60,24 10,20 -20,6! -218,6! -222,17 -240,15!'), 432, 1296, 1), 5); ink(put(L('16,0 88,0'), 432, 1296, 1), 4)
  // Reeds and bulrushes
  for (const [x, y, q] of [[1330, 1290, 1346], [1430, 1200, 1440], [38, 1396, 30]]) { ink(O([[x, y - 104], [x, y], [(x + q) / 2 + 6, y + 130], [q, 1510]]), 9); bold(() => r('B', B([[x - 26, y - 48], [x, y - 80], [x + 26, y - 48], [x + 27, y + 38], [x, y + 68], [x - 27, y + 38]])), 3); ticks([[x - 8, y - 44], [x - 8, y + 46]], 3, 14, -60, 4) }
  bold(() => { for (const [c, q] of [['G', '-20,1530! 0,1450 -10,1400 -20,1370! 40,1430 60,1530!'], ['M', '50,1530! 70,1470 120,1430 190,1410! 140,1460 126,1530!'], ['M', '1230,1530! 1220,1480 1180,1440 1120,1420! 1210,1420 1270,1470 1290,1530!'], ['G', '1310,1530! 1330,1450 1370,1390 1400,1330! 1400,1410 1390,1470 1386,1530!'], ['G', '1410,1530! 1420,1430 1460,1350 1520,1310! 1520,1530!']]) r(c, B(q)) }, 3); for (const q of ['20,1500 16,1450', '90,1510 110,1460', '1262,1500 1220,1450', '1350,1500 1366,1430', '1460,1500 1470,1430']) ink(L(q), 4)
}), { 'a-1': 'sky' })

export const windmill = (() => {
  const d = s.drawing('windmill', 'Tulip Windmill', ['sky', 'red', 'yellow', 'orange', 'green', 'brown', 'rose', 'lilac', 'sand'])
  d.modern = true; const { region: r, ink, bold } = d, X = 660, Y = 496
  r('sky', 'sky', Q(0, 0, 1500, 1500))
  for (const [i, x, y, k, t] of [[1, 150, 640, .8, '-190,0 -176,-62 -112,-104 -10,-122 84,-88 150,-46 178,0!'], [2, 1270, 250, 1, '-190,0 -176,-62 -112,-104 -10,-122 84,-88 150,-46 178,0!'], [3, 1330, 690, .84, '-150,0 -140,-54 -70,-92 24,-84 104,-48 134,0!']]) { r('cloud-' + i, 'sand', put(PUFFS(t), x, y, 0, k), 5); const n = t.split(' ').map(q => q.replace('!', '').split(',').map(Number)); for (const [a, m] of [[2, 1], [n.length - 3, -1]]) ink(put(O([n[a], [n[a][0] + m * 20, n[a][1] + 20], [n[a][0] + m * 18, n[a][1] + 44]]), x, y, 0, k), 4) }
  // Clumps of trees behind the far field, crown over crown
  for (const [i, x, y, k, t] of [[1, 1088, 852, 1.05, 0], [2, 1236, 852, 1, 1], [3, 1160, 850, 1.35, 0], [4, 1462, 864, 1.3, 1], [5, 1392, 868, .95, 0], [6, 116, 866, 1, 0], [7, 40, 872, 1.35, 1]]) {
    r('tree-' + i, 'green', put(PUFFS(['-40,20 -56,-14 -38,-52 0,-70 40,-50 54,-12 40,20!', '-44,20 -54,-20 -30,-54 14,-66 46,-38 52,4 46,20!'][t], .3), x, y, 0, k), 5)
    ink(put([O('-26,-22 -14,-34 0,-24'), O('6,-42 18,-52 28,-38')].flat(), x, y, 0, k), 4) }
  r('field-far', 'yellow', s.ground(1510, [-10, 890], [300, 866], [700, 890], [1100, 862], [1510, 884]), 5)

  // The mill: a tapering tower, a railed stage, a thatched cap
  const half = y => 118 + (y - 500) * .17, bow = 12
  bold(() => {
    each(2, i => { const a = [476, 622][i], b = [622, 964][i]; r('wall-' + (i + 1), i % 2 ? 'red' : 'sand', [['M', X - half(a), a], ['C', X - 40, a + bow, X + 40, a + bow, X + half(a), a], ['L', X + half(b), b], ['C', X + 50, b + bow, X - 50, b + bow, X - half(b), b], ['Z']]) })
    r('cap', 'lilac', B(`${X - 124},512! ${X - 126},440 ${X - 106},374 ${X - 44},332 ${X + 44},332 ${X + 106},374 ${X + 126},440 ${X + 124},512! ${X + 60},520 ${X - 60},520`))
  }, 6)
  bold(() => r('neck-window', 'yellow', E(X, 566, 25)), 2)
  each(4, i => each(3, j => { const y = 530 + i * 116 + j * 28; for (const u of j % 2 ? [-.6, 0, .62] : [-.78, -.3, .32, .8]) if (!(i > 2 && Math.abs(u) < .5) && !(i === 0 && Math.abs(u) < .4)) ink(L([[X + u * half(y) - 14, y + 8], [X + u * half(y) + 14, y + 8]]), 4) }))
  each(7, i => { const u = (i - 3) / 3; if (Math.abs(u) > .6) ink(L([[X + u * 102, 450], [X + u * 107, 466]]), 4); if (Math.abs(u) < .4 || Math.abs(u) > .9) ink(L([[X + u * 60, 348 + Math.abs(u) * 24], [X + u * 72, 366 + Math.abs(u) * 24]]), 4) })
  bold(() => r('mill-window', 'yellow', B(`${X - 36},716! ${X - 36},664 ${X},636 ${X + 36},664 ${X + 36},716!`)), 2); ink(s.join(L([[X, 658], [X, 704]]), L([[X - 24, 686], [X + 24, 686]])), 4)
  bold(() => r('door', 'orange', B(`${X - 60},972! ${X - 60},910 ${X - 40},880 ${X},868 ${X + 40},880 ${X + 60},910 ${X + 60},972!`)), 2); ink(s.join(L([[X, 890], [X, 958]]), L([[X - 46, 916], [X - 14, 916]]), L([[X + 14, 916], [X + 46, 916]])), 4); ink(E(X + 16, 938, 5), 2, true)
  r('rail', 'sand', P([[X - 232, 744], [X + 232, 744], [X + 240, 808], [X - 240, 808]]), 5); each(8, i => ink(L([[X - 174 + i * 50, 748], [X - 179 + i * 51.4, 806]]), 5)); ink(L([[X - 240, 742], [X + 240, 742]]), 11)
  bold(() => r('gallery', 'yellow', P([[X - 246, 808], [X + 246, 808], [X + 236, 846], [X - 236, 846]])), 3)
  // Sails crosswise, so the mill shows between them: a spar with a lattice of six cloths
  each(4, i => {
    const f = sh => s.move(sh, { x: X, y: Y - 50, rot: i * 90 + 40 })
    bold(() => { r(`spar-${i + 1}`, 'brown', f(Q(30, -17, 450, 34))); each(6, j => { const x = 122 + (j >> 1) * 113; r(`cloth-${i + 1}-${j + 1}`, (j + (j >> 1)) % 2 ? 'orange' : 'yellow', f(j % 2 ? Q(x, 17, 113, 70) : Q(x, -87, 113, 70))) }) }, 3)
    each(6, j => { const x = 122 + (j >> 1) * 113, y = j % 2 ? 17 : -87; ink(f(s.join(O([[x + 14, y + 22], [x + 40, y + 25], [x + 66, y + 22]]), O([[x + 46, y + 48], [x + 72, y + 45], [x + 99, y + 48]]))), 4) })
  })
  bold(() => r('hub', 'red', E(X, Y - 50, 50)), 4); ink(E(X, Y - 50, 4), 4, true); each(8, i => ink(L([s.polar(X, Y - 50, 37, i * 45), s.polar(X, Y - 50, 43, i * 45)]), 5))
  // Beds of tulips run from the mill towards us on both sides of the path, the heads growing as they come nearer
  const far = (u, y) => X + u * (y - 850) / 380
  r('row-back', 'green', s.ground(1510, [-10, 966], [1510, 966]), 5)
  r('path', 'sand', P([[far(-150, 966), 966], [far(150, 966), 966], [far(150, 1510), 1510], [far(-150, 1510), 1510]]), 5)
  const beds = [-3000, -2120, -1400, -840, -400, 400, 840, 1400, 2120, 3000]
  for (const u of beds) { const q = Math.sign(u) * (90 + Math.abs(u) * .09); r('bed' + u, 'lilac', P([[far(u - q, 966), 966], [far(u + q, 966), 966], [far(u + q, 1510), 1510], [far(u - q, 1510), 1510]]), 4) }
  const small = (n, x, y, k, c, a, v) => { const f = sh => put(sh, x, y, a, k); ink(f(s.join(O('0,30 4,64 0,96'), O('1,94 -14,80 -20,56'), O('2,94 18,84 24,64'))), 5); r(n, c, f(B(['-34,-40! -14,-26 0,-52! 14,-26 34,-40! 44,0 26,34 0,40 -26,34 -44,0', '-26,-46! -8,-34 6,-56! 20,-34 30,-44! 40,-6 28,30 2,40 -24,32 -38,2', '0,-60! 24,-34 34,0 22,32 0,40 -22,32 -34,0 -24,-34'][v])), 5); if (k > .7) ink(f([O('-14,-22 -8,4 0,26 14,-22 8,4 0,26'), O('-6,-30 -14,0 -4,26'), O('0,-60 -10,-20 6,28')][v].slice(0, 3)), 4) }
  for (const [j, y] of [984, 1012, 1046, 1088, 1142, 1210, 1296, 1396].entries()) for (const [i, u] of beds.entries()) { if (j % 2 || ['4-4', '4-5', '4-6', '6-4'].includes(`${j}-${i}`)) continue; /* those would hide behind the big ones */ const x = far(u, y), k = .5 + j * .14; if (x > (j > 6 ? 200 : -30) && x < 1530) small(`bloom-${j}-${i}`, x + (i * 7 + j * 5) % 5 * 2 - 4, y - (i * 3 + j) % 3 * 4, k, ['rose', 'yellow', 'red', 'orange'][i % 4], (i * 5 + j * 3) % 5 * 4 - 8, (i + j * 2) % 3) }

  // In front: one wide open, one closed, one from the side, one nodding, a bud
  const stem = (n, p, w = 15) => r(n, 'green', s.tube(p, [w, w - 1, w + 1], 0, 1, false)), leaf = (n, t, rib) => { r(n, 'green', B(t)); ink(O(rib), 4) }, lines = (f, l) => { for (const t of l) ink(f(O(t)), 4) }
  bold(() => {
    stem('stem-5', [[964, 1330], [960, 1440], [930, 1540]]); leaf('leaf-7', '930,1540! 960,1450 1030,1400 1110,1390! 1070,1460 1000,1510 990,1540!', '960,1520 1000,1460 1060,1420')
    { const f = sh => put(sh, 970, 1256, 10, .8); r('bud', 'yellow', f(B('0,120! -70,90 -84,0 -50,-90 0,-150! 50,-90 84,0 70,90'))); r('bud-side', 'orange', f(B('0,120! 70,90 84,0 50,-90 0,-150! 20,-60 10,40'))); lines(f, ['-50,-20 -44,40 -20,86', '-10,-90 -20,-30']) }
    stem('stem-1', [[300, 1330], [280, 1440], [300, 1540]]); leaf('leaf-1', '300,1540! 220,1500 110,1400 90,1290! 200,1340 290,1430 330,1540!', '130,1340 220,1420 280,1510')
    { const f = sh => put(sh, 300, 1230, -12, .98) // closed, red
      r('t1-back-a', 'orange', f(B('-20,90! -70,0 -66,-90 -30,-158! 0,-100 4,0!'))); r('t1-back-b', 'orange', f(B('20,90! 70,0 66,-90 30,-158! 0,-100 -4,0!'))); r('t1-a', 'red', f(B('0,112! -80,100 -116,20 -104,-60 -96,-130! -40,-80 6,10 0,112!'))); r('t1-b', 'red', f(B('0,112! 80,100 116,20 104,-60 96,-130! 40,-80 -6,10 0,112!'))); lines(f, ['-84,-70 -84,0 -50,64', '-56,-50 -52,10 -24,60', '84,-70 84,0 50,64', '56,-50 52,10 24,60']) }
    stem('stem-2', [[610, 1360], [630, 1450], [600, 1540]]); leaf('leaf-3', '590,1540! 520,1500 440,1470 400,1400! 500,1410 590,1460 640,1540!', '450,1430 530,1470 600,1520')
    { const f = sh => put(sh, 606, 1300, 0, 1.14), g = [f, sh => f(F(sh))] // wide open: a front petal, one at each side, two behind
      for (const [i, q] of g.entries()) { r('tulip-back-' + i, 'orange', q(B('-4,60! -70,0 -84,-90 -50,-172! -14,-120 4,-60 10,0'))); lines(q, ['-50,-126 -56,-80 -48,-40']) }
      for (const [i, q] of g.entries()) { r('tulip-side-' + i, 'rose', q(B('0,122! -88,112 -146,44 -154,-46 -136,-128! -84,-92 -36,-30 0,60'))); lines(q, ['-126,-74 -122,-10 -90,48', '-96,-54 -88,-4 -66,40']) }
      r('tulip-front', 'red', f(B('0,124! -56,96 -72,24 -46,-46 0,-96! 46,-46 72,24 56,96'))); lines(f, ['0,-56 0,60', '-28,-20 -34,24 -22,68', '28,-20 34,24 22,68']) }
    stem('stem-3', [[1250, 1300], [1220, 1430], [1250, 1540]]); leaf('leaf-5', '1230,1540! 1160,1510 1090,1470 1040,1470! 1130,1420 1220,1460 1270,1540!', '1090,1466 1160,1470 1230,1520')
    { const f = sh => put(sh, 1240, 1200, 8, 1.02) // from the side, a petal falling open
      r('t3-back', 'red', f(B('10,90! -56,20 -60,-90 -6,-170! 56,-90 60,20'))); r('t3-back-b', 'orange', f(B('10,100! 80,60 110,-20 100,-110 74,-160! 30,-90 0,0'))); r('t3-a', 'rose', f(B('0,112! -90,100 -130,20 -120,-60 -104,-136! -40,-80 24,10 16,108!'))); r('t3-b', 'rose', f(B('16,108! 70,110 140,80 170,16 216,-24! 140,-50 70,-20 34,40'))); lines(f, ['-92,-80 -92,0 -50,70', '-60,-60 -54,10 -20,64', '66,70 110,46 160,-4', '-4,-120 -4,-70']) }
    stem('stem-4', [[84, 1390], [80, 1460], [96, 1540]], 23)
    { const f = sh => put(sh, 76, 1326, -14, .8) // a bud just showing color
      r('t4-a', 'yellow', f(B('-10,110! -80,70 -84,-20 -50,-96 0,-140! 10,-40 10,40'))); r('t4-b', 'orange', f(B('-10,110! 60,90 86,0 56,-90 0,-140! -30,-50 -34,30'))); lines(f, ['-56,-10 -50,40 -30,76', '20,-60 34,0 24,60']) }
    stem('stem-6', [[1440, 1370], [1430, 1450], [1450, 1540]]); leaf('leaf-6', '1400,1540! 1360,1480 1340,1430 1350,1370! 1410,1430 1440,1480 1450,1540!', '1370,1430 1400,1480 1420,1526')
    { const f = sh => put(sh, 1440, 1300, 14, .82); r('t6-back', 'yellow', f(B('0,90! -60,10 -50,-110 0,-168! 50,-110 60,10'))); r('t6-a', 'orange', f(B('0,112! -84,100 -120,20 -110,-60 -108,-130! -44,-84 0,0 0,112!'))); r('t6-b', 'orange', f(B('0,112! 84,100 120,20 110,-60 108,-130! 44,-84 0,0 0,112!'))); lines(f, ['-86,-70 -86,0 -50,64', '86,-70 86,0 50,64', '0,-120 0,-60']) }
    leaf('leaf-2', '310,1540! 330,1450 390,1360 450,1320! 440,1420 400,1490 370,1540!', '340,1510 370,1430 420,1370'); leaf('leaf-4', '640,1540! 650,1470 720,1400 830,1370! 800,1450 740,1500 710,1540!', '670,1520 710,1460 780,1410'); leaf('leaf-8', '1280,1540! 1290,1450 1330,1390 1350,1340! 1370,1430 1350,1490 1340,1540!', '1310,1510 1326,1440 1340,1390'); leaf('leaf-0', '20,1540! -10,1500 -20,1440 -20,1400! 50,1450 90,1490 100,1540!', '0,1450 40,1490 60,1520')
  }, 4)
  return d
})()

export const canyon = (() => {
  const d = s.drawing('canyon', 'Canyon Sunset', ['red', 'orange', 'yellow', 'rose', 'lilac', 'brown', 'sand', 'green'])
  d.modern = true; const { region: r, ink, bold } = d
  r('sky', 'lilac', Q(0, 0, 1500, 1500)); r('dusk-1', 'rose', s.ground(1510, [-10, 200], [260, 160], [560, 214], [900, 150], [1240, 206], [1510, 150]), 5); r('dusk-2', 'orange', s.ground(1510, [-10, 400], [300, 350], [600, 400], [1000, 340], [1510, 400]), 5)
  for (const t of ['60,90 160,76 260,92', '480,70 600,54 700,72', '1080,80 1200,66 1330,86', '120,280 240,262 340,280', '1100,270 1220,254 1340,274']) ink(O(t), 4)
  each(3, i => r('sun-' + (i + 1), ['red', 'orange', 'yellow'][i], E(742, 706, [290, 204, 122][i]), 5)); each(24, i => (i < 1 || i > 11) && ink(L([s.polar(742, 706, 222, i * 15), s.polar(742, 706, i % 2 ? 246 : 266, i * 15)]), 4)); each(18, i => i > 8 && ink(L([s.polar(742, 706, 140, i * 20 + 10), s.polar(742, 706, 168, i * 20 + 10)]), 4))
  // Buttes in depth: a broken skyline, cliffs with a lit and a shaded side, ledges that step out, skirts of rubble
  const rocks = (n, weight, list, cracks) => { bold(() => list.forEach(([c, q], i) => r(`${n}-${i + 1}`, c, B(q))), weight); for (const q of cracks) ink(L(q), 4) }
  // The sun goes down on the horizon of a wide plain; mesas stand on it, the smaller the farther
  rocks('mesa', 1, [['red', '786,806! 812,776! 822,744! 884,738! 896,770! 930,806!'], ['lilac', '430,716! 470,660! 566,652! 584,668! 592,724! 450,730!'], ['brown', '430,730! 592,724! 616,768! 650,806! 430,806!']],
    ['500,676 504,706', '548,674 552,704', '500,748 496,786', '556,746 578,786', '846,756 842,782', '870,768 880,788'])
  r('desert-far', 'sand', Q(-10, 804, 1520, 710), 5)
  rocks('butte', 1, [['lilac', '902,868! 926,800! 920,720! 932,648! 968,638! 974,726! 966,800! 980,874!'], ['rose', '968,638! 1002,652! 1010,730! 1006,800! 1040,868! 980,874! 966,800! 974,726!']], ['946,670 944,730', '942,800 932,850'])
  rocks('left', 3, [['red', '-20,420! 60,404! 130,420! 138,456! 232,444! 246,474! 240,540! 256,600! 120,606! -20,598!'], ['brown', '246,474! 330,466! 350,506! 346,556! 362,612! 256,600! 240,540!'],
    ['sand', '-20,598! 120,606! 256,600! 362,612! 446,636! 440,660! 280,648! 120,656! -20,646!'], ['red', '-20,646! 120,656! 280,648! 290,700! 278,770! -20,764!'], ['brown', '280,648! 440,660! 454,700! 446,740! 474,782! 278,770! 290,700!'],
    ['orange', '-20,764! 278,770! 330,910! -20,910!'], ['brown', '278,770! 474,782! 512,840! 556,910! 330,910!']],
    ['40,430 50,480 40,560', '92,424 86,470', '160,470 170,520 160,590', '206,460 200,500', '290,490 296,540 288,590', '320,484 322,530', '40,670 48,720 40,750', '110,672 104,730', '200,668 210,740', '330,672 340,730 334,764', '380,676 384,720', '60,790 40,880', '150,800 146,880', '230,800 254,880', '340,800 390,880', '410,810 440,880'])
  rocks('right', 3, [['brown', '1120,384! 1190,366! 1212,420! 1200,500! 1214,560! 1090,552! 1102,490! 1086,440!'], ['red', '1190,366! 1260,350! 1280,378! 1380,358! 1402,328! 1520,322! 1520,566! 1214,560! 1200,500! 1212,420!'],
    ['sand', '1090,552! 1214,560! 1520,566! 1520,616! 1190,608! 1040,596! 1026,574!'], ['brown', '1040,596! 1190,608! 1180,680! 1196,750! 1010,742! 1026,690! 1018,640!'], ['red', '1190,608! 1520,616! 1520,756! 1196,750! 1180,680!'],
    ['brown', '1010,742! 1196,750! 1150,905! 960,905! 988,830!'], ['orange', '1196,750! 1520,756! 1520,905! 1150,905!']],
    ['1140,410 1150,460 1140,530', '1172,400 1170,440', '1250,380 1262,440 1250,530', '1320,390 1314,450', '1390,390 1400,470 1392,540', '1460,350 1454,420', '1080,620 1086,680 1076,720', '1130,626 1136,700', '1240,630 1250,700', '1450,640 1444,720', '1060,770 1030,880', '1130,776 1100,880', '1230,780 1220,880', '1460,780 1470,880'])
  // The river winds towards us between cut banks, scrub and boulders along it
  r('river', 'lilac', B('724,805! 760,824 740,842 660,858 596,884 588,914 612,942 540,972 440,1010 430,1100 490,1170 590,1230 606,1300 550,1370 440,1440 420,1530! 840,1530! 836,1450 870,1380 920,1290 906,1200 810,1130 690,1080 648,1028 704,984 736,946 716,914 744,890 806,868 838,842 820,820 774,805!'), 6)
  r('dune-left', 'orange', B('-20,1030! 120,1000 290,1000 390,1036 430,1110! 500,1174 594,1230 608,1300! 550,1374 440,1440 420,1530! -20,1530!')); r('dune-right', 'orange', B('1530,950! 1420,946 1300,966 1080,1010 870,1060 750,1104! 850,1150 916,1220 920,1300! 880,1370 836,1450 840,1530! 1530,1530!'))
  for (const t of ['660,960 610,1004 550,1030', '650,900 656,916 674,930', '780,828 776,844 730,860', '490,1060 520,1110 590,1150', '600,1070 660,1120 760,1160 820,1200', '680,1190 760,1240 780,1300 750,1360', '850,1240 850,1310 810,1380', '640,1330 590,1400 530,1450 510,1500', '720,1400 660,1450 640,1500', '790,1430 760,1480 750,1510']) ink(O(t), 4)
  // Two saguaros far off, and ledges in the sand, lead back to the buttes
  for (const [i, x, y, k] of [[1, 400, 992, 1.1], [2, 850, 1030, 1.25]]) { r('saguaro-' + i, 'green', put(B('-14,4! -14,-30! -40,-34 -46,-58 -45,-78 -34,-86 -25,-76 -24,-58! -14,-56! -15,-100 0,-118 15,-100 14,-44! 24,-46! 25,-66 34,-76 44,-66 44,-42 34,-22 14,-18! 14,4! 0,8'), x, y, 0, k), 5); ink(put([...L('0,-98 0,-86'), ...L('0,-20 0,-8')], x, y, 0, k), 4) }
  for (const t of ['920,956 956,948 984,954', '460,936 510,928 560,934', '200,946 260,938 320,944', '40,970 90,962 150,968']) ink(O(t), 4)
  const shrub = (x, y, k, i) => { r('shrub-' + i, 'green', put(B('-60,14! -84,-4 -70,-34 -50,-34! -44,-66 -10,-76 4,-52! 22,-78 56,-62 52,-34! 80,-30 84,2 60,14! 20,22 -20,22'), x, y, 0, k), 5); ink(put(s.join(O('-40,-10 -30,-26 -16,-16'), O('0,-30 14,-44 28,-32'), O('20,-4 36,-18 48,-6')), x, y, 0, k), 4) }
  shrub(330, 1040, .66, 1)
  // Others of their kind: a yucca, a tuft of dry grass, a barrel cactus in flower
  { const f = sh => put(sh, 1016, 1206, 0, .92); r('shrub-3', 'green', f(P('-14,12 -106,-22 -52,-32 -98,-74 -40,-56 -60,-114 -18,-72 0,-136 18,-72 60,-114 40,-56 98,-74 52,-32 106,-22 14,12')), 5); ink(f(s.join(L('0,-58 0,-96'), L('-26,-44 -46,-78'), L('26,-44 46,-78'), L('-34,-12 -72,-20'), L('34,-12 72,-20'), O('-74,16 -40,24 0,20 44,25 80,15'))), 4) }
  { const f = sh => put(sh, 512, 1262, 0, .92); r('shrub-4', 'sand', f(B('-34,10! -44,-20 -78,-46! -44,-42 -30,-32! -34,-60 -46,-92! -16,-66 -6,-42! 2,-76 22,-104! 26,-66 24,-40! 40,-54 76,-60! 48,-26 36,10!')), 5); ink(f(s.join(O('-32,-14 -40,-24 -50,-32'), O('-18,-34 -22,-50 -30,-66'), O('12,-42 14,-60 18,-76'), O('34,-24 44,-36 54,-44'))), 4) }
  { const f = sh => put(sh, 1016, 1396, 0, 1.08); r('shrub-5-bloom', 'yellow', f(PUFFS('-30,-92 -34,-116 -14,-130 14,-130 34,-116 30,-92!', .4)), 5); r('shrub-5', 'green', f(B('-40,18! -68,-14 -66,-58 -38,-88 0,-98 38,-88 66,-58 68,-14 40,18!')), 6)
    ink(f(s.join(O('-10,-98 -24,-46 -16,18'), O('10,-98 24,-46 16,18'))), 5); for (const [x, y] of [[0, -62], [0, -26], [-44, -46], [44, -46]]) ink(f(s.join(L([[x - 8, y - 7], [x, y]]), L([[x + 8, y - 7], [x, y]]))), 4) }
  const pebble = (x, y, w, i) => { r('pebble-' + i, ['sand', 'brown'][i % 2], put(P('-50,14 -40,-18 -6,-34 34,-24 52,14'), x, y, 0, w), 5); ink(put(L('-6,-20 4,4'), x, y, 0, w), 4) }
  pebble(500, 1350, .9, 3)
  for (const t of ['60,1100 160,1076 260,1090', '1130,1070 1230,1050 1330,1060', '1380,1010 1450,1000 1500,1008', '1340,1290 1400,1276 1460,1290']) ink(O(t), 4)
  // A saguaro on the right: pleats, arms that grow out and turn up, spines, a crown of flowers
  const cactus = (n, x, y, k) => {
    const f = sh => put(sh, x, y, 0, k)
    // Small blossoms on the crown and on the tips of the arms, their feet behind the rim
    const flower = (i, u, v, a, c, q = 1) => { r(`${n}-bloom-${i}`, c, f(put(B('-12,14! -34,-14 -38,-44! -22,-38 0,-58! 22,-38 38,-44! 34,-14 12,14!'), u, v, a, q)), 5); ink(f(put(L('0,-30 0,-20'), u, v, a, q)), 4) }
    bold(() => { flower(1, -62, -256, -40, 'rose', 1.1); flower(2, 62, -256, 40, 'rose', 1.14); flower(3, 0, -274, 0, 'yellow', 1.22); flower(4, -214, -94, -30, 'yellow', .84); flower(5, -162, -96, 24, 'rose', 1); flower(6, 184, -230, 4, 'rose', 1.1); flower(7, 136, 110, 6, 'yellow', .9) }, 3)
    bold(() => {
      r(n + '-arm-a', 'green', f(B('-60,120! -120,126 -196,100 -224,30 -226,-60 -214,-100 -184,-112 -154,-98 -142,-56 -144,0 -130,34 -60,34!'))); r(n + '-arm-b', 'green', f(B('60,0! 120,6 196,-20 224,-90 226,-190 214,-228 184,-240 154,-226 142,-186 144,-120 130,-86 60,-86!')))
      r(n + '-arm-c', 'green', f(B('60,220! 110,224 150,200 160,150 156,120 130,110 106,122 104,146 96,156 60,158!')))
      r(n + '-trunk', 'green', f(B('-84,560! -86,200 -84,-60 -80,-200 -58,-262 0,-286 58,-262 80,-200 84,-60 86,200 84,560!')))
    }, 5)
    ink(f(s.join(O('-22,-284 -30,-200 -32,0 -32,560'), O('22,-284 30,-200 32,0 32,560'))), 6); ink(f(s.join(O('-200,-84 -202,-10 -180,66 -96,94'), O('-168,-88 -170,-10 -150,46 -92,64'), O('168,-214 172,-140 152,-76 92,-58'), O('200,-212 200,-120 176,-48 92,-26'), O('132,128 134,162 122,184 96,188'))), 5)
    for (const [a, b] of [[-58, -180], [-58, -60], [-58, 60], [-58, 190], [-58, 310], [0, -220], [0, -110], [0, 0], [0, 120], [0, 240], [0, 350], [58, -170], [58, -130], [58, 60], [58, 110], [58, 290]]) ink(f(s.join(L([[a - 9, b - 9], [a, b]]), L([[a + 9, b - 9], [a, b]]), L([[a, b - 13], [a, b]]))), 4)

  }
  cactus('cactus-big', 1216, 985, 1.02)
  // A prickly pear on the left: pads growing out of pads, fruit along their rims
  { const pad = (n, x, y, a, l, w) => { const f = sh => put(sh, x, y, a); r(n, 'green', f(B(`-6,-16! ${l * .3},${-w * .42} ${l * .66},${-w * .54} ${l * .94},${-w * .3} ${l},0 ${l * .94},${w * .3} ${l * .66},${w * .54} ${l * .3},${w * .42} -6,16!`)))
      for (const [u, v] of [[.3, -.14], [.3, .16], [.5, -.3], [.52, 0], [.5, .3], [.74, -.26], [.76, .04], [.72, .32], [.9, -.06]]) ink(f(s.join(L([[l * u - 8, w * v - 8], [l * u, w * v]]), L([[l * u - 11, w * v], [l * u, w * v]]), L([[l * u - 8, w * v + 8], [l * u, w * v]]))), 4) }
    const fruit = (n, x, y, a, c) => { r(n, c, put(B('0,-12! 24,-22 48,-18! 42,0! 48,18! 24,22 0,12!'), x, y, a)) }
    bold(() => { fruit('fruit-1', 92, 1106, -110, 'rose'); fruit('fruit-2', 148, 1084, -80, 'yellow'); fruit('fruit-3', 372, 1120, -70, 'rose'); fruit('fruit-4', 420, 1150, -34, 'yellow'); fruit('fruit-5', 28, 1240, -140, 'yellow')
      pad('pad-2', 170, 1290, -108, 212, 170); pad('pad-3', 260, 1300, -52, 220, 160); pad('pad-5', 130, 1390, -146, 190, 140); pad('pad-4', 300, 1400, -20, 200, 140); pad('pad-1', 205, 1530, -92, 270, 200) }, 5) }
  const rock = (n, x, y, k, c, a, b, l) => { bold(() => { r(n + '-a', c[0], put(P(a), x, y, 0, k)); r(n + '-b', c[1], put(P(b), x, y, 0, k)) }, 4); for (const t of l) ink(put(L(t), x, y, 0, k), 4) }
  rock('rock-1', 1040, 1450, .94, ['brown', 'red'], '-150,80 -128,-20 -60,-80 0,-60 24,10 6,80', '0,-60 80,-50 140,10 160,80 6,80 24,10', ['-104,0 -60,-30 -30,10', '-90,40 -50,50', '60,-20 90,20 80,56'])
  rock('rock-2', 1430, 1460, .84, ['red', 'brown'], '-160,80 -110,-50 -40,-90 20,-10 0,80', '-40,-90 60,-100 140,-40 150,80 0,80 20,-10', ['-90,-10 -50,-20 -30,30', '60,-50 90,-10 80,40'])
  rock('rock-3', 20, 1470, .8, ['brown', 'red'], '-150,80 -120,-60 -20,-90 30,0 10,80', '-20,-90 80,-60 150,20 160,80 10,80 30,0', ['-60,-40 -20,-10 -30,40', '70,-20 100,30'])
  rock('rock-4', 390, 1480, .62, ['red', 'brown'], '-140,80 -100,-40 -20,-80 20,0 0,80', '-20,-80 80,-50 140,80 0,80 20,0', ['-60,-20 -30,10', '70,0 80,40'])
  for (const [x, y, k] of [[430, 300, .74], [568, 262, .5], [960, 268, .66]]) ink(put(B('-92,-26! -60,-58 -24,-34 0,-4! 26,-36 62,-54 96,-20! 60,-34 30,-14 10,14 -4,22 -14,12 -34,-16 -62,-36'), x, y, 0, k), 2, true)
  return d
})()

export const bridge = (() => {
  const d = s.drawing('bridge', 'Blossom Bridge', ['red', 'rose', 'sky', 'blue', 'green', 'lilac', 'brown', 'yellow', 'sand'])
  d.modern = true; const { region: r, ink, bold } = d
  r('sky', 'sky', Q(0, 0, 1500, 1500)); r('sun', 'yellow', E(840, 330, 170), 5); r('haze-1', 'sand', B('560,420! 640,392 720,404 800,376 890,390 950,374 1030,396 1080,420! 1040,446 940,438 860,460 760,444 660,452'), 5); ink(O('680,424 760,416 830,424'), 4); ink(O('900,412 960,406 1020,414'), 4)
  const up = sh => sh.map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? 772 - (920 - q) * .8 : q)]), lift = sh => s.move(sh, { x: 0, y: -170 })   // the far shore lies above the bridge's rail
  r('fuji', 'lilac', up(B('40,920! 180,820 320,680 420,540! 540,540! 640,680 780,820 940,920!')), 5)
  r('fuji-snow', 'sand', up(P('420,540 540,540 600,628 640,682 600,664 572,714 536,660 500,740 466,668 426,716 396,656 330,672 360,628')), 5)
  for (const t of ['300,760 260,820 250,870', '400,770 380,830 384,880', '500,780 510,840 500,886', '600,760 630,820 640,870', '700,800 740,850', '470,570 462,610', '510,566 520,610']) ink(up(O(t)), 4)
  const wood = (n, sh) => r(n, 'green', lift(sh), 5)
  wood('wood-left', B('-20,940! -20,790! 20,740 80,744 110,776! 140,740 200,748 220,790! 260,776 310,800 316,844! 360,840 400,880 400,940!'))
  wood('wood-right', s.join(B('800,940! 806,880 850,850 890,866! 900,810 960,790 1010,816! 1024,764 1090,748 1132,784! 1200,740 1330,740 1390,780! 1410,736 1480,724 1530,752! 1530,940!')))
  for (const [x, y] of [[60, 800], [160, 806], [230, 850], [320, 890], [90, 870], [880, 900], [960, 850], [1060, 810], [1470, 790]]) ink(put(O('-24,8 -14,-10 0,2 14,-12 26,6'), x, y - 170), 4)
  // A pagoda of four floors, each with a balcony and upswept eaves
  // It stands on a terrace of cut stone, on a tongue of land above the end of the bridge
  const X = 1290, z = .8, g = sh => s.move(sh, { x: X, y: 764, sx: z, sy: z })
  r('water', 'blue', s.ground(1510, [-10, 766], [1510, 766]), 5); r('bank-far', 'yellow', B('1050,790! 1080,826 1130,858 1200,884 1300,900 1420,904 1530,896! 1530,770! 1300,760 1120,770!'), 5)
  bold(() => { r('terrace', 'sand', P([[X - 156, 794], [X + 156, 794], [X + 168, 850], [X - 168, 850]])); r('terrace-top', 'lilac', P([[X - 176, 762], [X + 176, 762], [X + 176, 796], [X - 176, 796]])) }, 3)
  each(4, i => {
    const y = -34 - i * 158, w = 132 - i * 18, W = w + 84
    bold(() => {
      r(`floor-${i + 1}`, 'sand', g(Q(-w, y - 66, w * 2, 100)))
      r(`eave-${i + 1}`, i % 2 ? 'blue' : 'red', g(B(`${-w + 20},${y - 136}! ${w - 20},${y - 136}! ${w + 12},${y - 100} ${W - 20},${y - 86} ${W + 10},${y - 96}! ${W - 8},${y - 62} ${W - 40},${y - 52}! ${w * .4},${y - 60} ${-w * .4},${y - 60} ${-W + 40},${y - 52}! ${-W + 8},${y - 62} ${-W - 10},${y - 96}! ${-W + 20},${y - 86} ${-w - 12},${y - 100}`)))
    }, 4)
    each(7 - i, j => { const u = (j - (6 - i) / 2) / ((6 - i) / 2); ink(g(O([[u * (w - 40), y - 124], [u * (w - 14), y - 98], [u * (w + 14), y - 76]])), 4) })
    r(`shoji-${i + 1}`, i % 2 ? 'yellow' : 'red', g(Q(-38, y - 46, 76, 80))); ink(g(s.join(L([[0, y - 38], [0, y - 18]]), L([[0, y + 6], [0, y + 26]]), L([[-30, y - 6], [-14, y - 6]]), L([[14, y - 6], [30, y - 6]]))), 4)
    for (const m of [-1, 1]) if (w > 100) ink(g(L([[m * (w - 22), y - 40], [m * (w - 22), y + 24]])), 4)
  })
  ink(g(L('0,-644 0,-794')), 9); for (const y of [-708, -688, -668]) ink(g(L([[-14 + (y + 668) * .2, y], [14 - (y + 668) * .2, y]])), 5); bold(() => r('finial', 'yellow', g(B('0,-824! 30,-774 26,-738 0,-726 -26,-738 -30,-774'))), 2)
  for (const t of ['1146,824 1192,824', '1168,802 1168,818', '1330,824 1384,824', '1358,830 1358,846', '1418,802 1418,820', '1220,830 1220,846']) ink(L(t), 4)
  // Water with light under the arch
  ;[[730, 1130, 170]].forEach(([x, y, w], i) => r('shimmer-' + (i + 1), 'sky', B([[x - w, y], [x - w * .5, y - 26], [x, y - 20], [x + w * .5, y - 32], [x + w, y - 2], [x + w * .5, y + 24], [x, y + 20], [x - w * .5, y + 30]]), 5))
  for (const [x, y, w] of [[80, 850, 50], [230, 900, 40], [110, 960, 50], [330, 836, 36], [1400, 960, 40], [1470, 990, 24], [500, 1210, 40], [980, 1190, 40], [770, 1486, 50], [980, 1410, 36], [860, 1090, 30], [520, 1330, 30]]) ink(O([[x - w, y], [x - w * .4, y - 7], [x + w * .3, y + 5], [x + w, y - 3]]), 4)
  // Lily pads lying flat on the water, each with its notch, and a lotus open on the largest
  const pad = (n, x, y, w, t, c) => { const f = a => [x + w * Math.cos(a * Math.PI / 180), y + w * .38 * Math.sin(a * Math.PI / 180)], m = [x, y + w * .02]
    bold(() => r('pad-' + n, c, [...s.curve(Array.from({ length: 17 }, (_, i) => f(t + 16 + i * 328 / 16))), ['L', ...m], ['Z']], 5), 2)
    for (const a of w < 90 ? [90, 180, 270] : [70, 125, 180, 235, 290]) { const e = f(t + a), q = u => [m[0] + (e[0] - m[0]) * u, m[1] + (e[1] - m[1]) * u]; ink(L([q(.28), q(.76)]), 4) } }
  pad(1, 600, 1262, 92, 20, 'green'); pad(2, 1050, 1236, 86, 150, 'green'); pad(3, 866, 1346, 134, 100, 'green'); pad(4, 640, 1408, 86, -40, 'green')
  { const f = sh => s.move(sh, { x: 856, y: 1338, sx: .96, sy: .96 }), leaf = (n, c, t) => r('lotus-' + n, c, f(B(t)), 5)
    bold(() => { leaf(1, 'rose', '-26,0! -88,-40 -100,-86 -82,-122! -40,-96 -10,-40!'); leaf(2, 'rose', '26,0! 88,-40 100,-86 82,-122! 40,-96 10,-40!'); leaf(3, 'rose', '-10,6! -70,-2 -104,-30 -116,-62! -70,-56 -30,-30!'); leaf(4, 'rose', '10,6! 70,-2 104,-30 116,-62! 70,-56 30,-30!'); leaf(5, 'yellow', '0,8! -38,-24 -38,-80 0,-128! 38,-80 38,-24'); leaf(6, 'rose', '0,14! -30,20 -74,8 -92,-14! -50,-20 -18,-10!'); leaf(7, 'rose', '0,14! 30,20 74,8 92,-14! 50,-20 18,-10!') }, 3)
    ink(f(s.join(L('0,-96 0,-50'))), 4) }
  // Banks, and the masonry the bridge stands on
  const yb = x => 1130 - 190 * (1 - ((x - 750) / 520) ** 2), arcs = (x0, x1, dy, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, yb(x) + dy] })
  const strip = (x0, x1, a, b) => [...s.curve(arcs(x0, x1, a)), ...s.curve(arcs(x1, x0, b)).map(([o, ...v], i) => i ? [o, ...v] : ['L', ...v]), ['Z']]
  bold(() => { for (const g of [0, 1]) { const f = g ? sh => F(sh, 750) : x => x, k = g ? 'right' : 'left'
    r('bank-' + k, 'green', f(B('-20,1064! 90,1050 200,1082! 250,1180 262,1290 290,1372! 360,1410 410,1460 440,1530! -20,1530!'))) } }, 4)
  // On both sides a path comes up to the first post, which stands in the middle of a pier of cut stone
  bold(() => { for (const g of [0, 1]) { const f = g ? sh => F(sh, 750) : x => x, k = g ? '-right' : '-left'
    r('path' + k, 'sand', f(B('-20,1112! 80,1100 160,1104 240,1112! 240,1186! 150,1180 60,1182 -20,1200!')))
    ;['204,1222 268,1222 268,1274 204,1274', '268,1222 300,1222 300,1274 268,1274', ...(g ? ['', '204,1274 300,1274 300,1400 204,1400'] : ['204,1274 236,1274 236,1400 204,1400', '236,1274 300,1274 300,1400 236,1400'])].forEach((q, i) => q && r('stone' + k + i, ['sand', 'lilac', 'sand', 'brown'][i], f(P(q)))); r('cap' + k, 'sand', f(P('188,1184 316,1184 316,1222 188,1222'))) } }, 3)
  for (const g of [0, 1]) for (const q of ['70,1104 74,1180', '150,1106 156,1178', '216,1246 244,1248', '252,1300 284,1302']) ink(g ? F(L(q), 750) : L(q), 4)
  // The bridge: balusters, a fascia of boards, a handrail, and six upright posts with caps
  const px = [252, 452, 650, 850, 1048, 1248], cutx = Array.from({ length: 11 }, (_, i) => i % 2 ? (px[(i - 1) / 2] + px[(i + 1) / 2]) / 2 : px[i / 2])
  // between the balusters the walkway shows, its planks lying across
  r('walk', 'sand', strip(256, 1244, -64, 10), 4)
  each(5, i => { const x = (px[i] + px[i + 1]) / 2, q = (u, v) => [x + u, yb(x + u) + v]; r('baluster-' + (i + 1), 'red', P([q(-17, -104), q(17, -104), q(17, 0), q(-17, 0)]), 6) })
  each(5, i => each(4, j => { const x = px[i] + [.21, .33, .67, .79][j] * (px[i + 1] - px[i]), l = (750 - x) * .02; ink(L([[x + l, yb(x + l) - 62], [x, yb(x) - 32]]), 4) }))
  bold(() => { each(10, i => r('plank-' + (i + 1), i % 2 ? 'red' : 'brown', strip(cutx[i], cutx[i + 1], 0, 66))); r('rail', 'red', strip(256, 1244, -140, -100)) }, 4)
  each(10, i => { const x = (cutx[i] + cutx[i + 1]) / 2 + (i % 2 ? -12 : 12); for (const u of [-26, 26]) ink(L([[x + u, yb(x + u) + 14], [x + u, yb(x + u) + 50]]), 4) })
  bold(() => each(6, i => { const x = px[i], y = yb(x), foot = i % 5 ? 6 : 78; r('post-' + (i + 1), 'red', P([[x - 24, y - 176], [x + 24, y - 176], [x + 24, y + foot], [x - 24, y + foot]])); r('knob-' + (i + 1), 'yellow', B(`${x - 34},${y - 174}! ${x + 34},${y - 174}! ${x + 30},${y - 200} ${x + 14},${y - 218} ${x + 10},${y - 232} ${x},${y - 252}! ${x - 10},${y - 232} ${x - 14},${y - 218} ${x - 30},${y - 200}`)) }), 4)
  each(6, i => { const x = px[i], y = yb(x); ink(s.join(L([[x, y - 156], [x, y - 40]]), ...(i % 5 ? [] : [L([[x - 12, y + 10], [x + 12, y + 10]]), L([[x - 12, y + 54], [x + 12, y + 54]])])), 4) })
  // Left bank: a stone lantern and clipped azaleas; right bank: irises; boulders at the water
  bold(() => { r('lantern-foot', 'sand', P('66,1420 154,1420 170,1460 50,1460')); r('lantern-stem', 'sand', P('88,1330 132,1330 140,1420 80,1420')); r('lantern-shelf', 'lilac', P('56,1300 164,1300 148,1332 72,1332')); r('lantern-light', 'yellow', P('74,1230 146,1230 146,1300 74,1300')); r('lantern-roof', 'lilac', B('110,1150! 124,1184 160,1206 196,1214! 190,1236! 30,1236! 24,1214! 60,1206 96,1184')) }, 4); ink(L('110,1240 110,1290'), 5); ink(L('84,1266 136,1266'), 5)
  const bush = (n, x, y, k, c) => { bold(() => r(n, c, put(B('-110,40! -128,0 -104,-34 -78,-36! -70,-72 -20,-90 6,-66! 34,-94 86,-76 88,-40! 122,-28 128,14 110,40! 40,52 -40,52'), x, y, 0, k)), 3); for (const [a, b] of [[-70, -4], [-20, -44], [40, -50], [80, -4], [6, 6], [-36, 26], [50, 30]]) each(4, i => ink(put(E(8 * Math.cos(i * 1.57), 8 * Math.sin(i * 1.57), 5), x + a * k, y + b * k, 0, k), 4)) }
  bush('azalea-1', 290, 1420, .98, 'rose'); bush('azalea-2', 170, 1500, .9, 'rose')
  const iris = (n, x, y, k, foot) => { ink(T([[x, y + 20], [(x + foot) / 2 + 4, (y + 1530) / 2], [foot, 1530]], [8, 9, 10]), 5); const f = sh => put(sh, x, y, 0, k)
    bold(() => { r(n + '-top', 'lilac', f(B('0,0! -44,-30 -50,-90 0,-126! 50,-90 44,-30'))); r(n + '-a', 'lilac', f(B('0,0! -40,-34 -92,-24 -112,30 -92,76! -52,60 -20,30'))); r(n + '-b', 'lilac', f(B('0,0! 40,-34 92,-24 112,30 92,76! 52,60 20,30'))); r(n + '-mid', 'yellow', f(B('0,-6! 34,20 38,70 0,104! -38,70 -34,20'))) }, 2); ink(f(s.join(L('0,-96 0,-40'), O('-40,-4 -76,10 -88,46'), O('40,-4 76,10 88,46'), L('0,24 0,70'))), 4) }
  bold(() => { for (const [i, q] of [[2, '1066,1530! 1068,1480 1046,1436 1000,1396! 1086,1414 1132,1470 1140,1530!'], [0, '1140,1530! 1148,1440 1126,1350 1072,1276! 1176,1330 1230,1420 1236,1530!']]) r('blade-' + i, 'green', B(q)) }, 3)
  ink(O('1096,1476 1080,1446 1054,1426'), 4); ink(O('1186,1476 1180,1410 1142,1346'), 4)
  iris('iris-1', 1256, 1400, .8, 1250); iris('iris-2', 1396, 1250, 1, 1376); iris('iris-3', 1430, 1440, .8, 1410)
  bold(() => { ['400,1530! 410,1450 460,1420 520,1430 556,1476 560,1530!', '540,1530! 560,1486 620,1470 680,1490 700,1530!', '880,1530! 900,1480 960,1462 1020,1480 1040,1530!'].forEach((q, i) => r('boulder-' + (i + 1), i % 2 ? 'sand' : 'lilac', B(q))) }, 4)
  for (const q of ['430,1476 464,1452 500,1456', '590,1506 620,1494', '930,1500 960,1488 990,1496']) ink(O(q), 4)
  // A cherry bough across the corner, with twigs and buds
  bold(() => { r('bough-2', 'brown', T('150,96 230,190 250,300 220,420', [22, 20, 16, 9])); r('bough', 'brown', B('-20,30! 80,50 170,84 260,84 360,66 440,84 540,130 640,120 740,86! 650,150 540,164 430,122 350,104 260,124 160,130 70,104 -20,100!')) }, 4)
  for (const t of ['60,72 120,92', '210,100 290,96', '420,100 480,124', '196,150 226,196']) ink(O(t), 4)
  for (const [t, x, y] of [['430,90 470,50 520,44', 530, 42], ['664,130 684,160 690,188', 692, 204], ['264,262 312,294 340,350', 346, 364]]) { ink(O(t), 8); r('twig-bud-' + x, 'rose', put(B('0,24! -20,6 -12,-16 0,-24! 12,-16 20,6'), x, y, x < 400 ? 160 : x < 600 ? 75 : 180, 1.05), 5) }
  const bloom = (n, x, y, k, a, sq = 1) => {
    const f = sh => s.move(s.move(sh, { sx: k, sy: k * sq }), { x, y, rot: a })
    bold(() => { each(5, i => r(`${n}-${i + 1}`, 'rose', f(s.move(B('12,0! 34,-36 70,-46 98,-24 90,-6! 80,0! 90,6! 98,24 70,46 34,36'), { rot: i * 72 - 90 })))); r(n + '-heart', 'yellow', f(E(0, 0, 25, 25 / sq * .96))) }, 2)
    each(5, i => ink(f(L([s.polar(0, 0, 38, i * 72 - 90), s.polar(0, 0, 58, i * 72 - 90)])), 4))
  }
  bloom('bloom-1', 80, 186, 1, -14); bloom('bloom-2', 214, 424, 1.02, 20, .9); bloom('bloom-3', 366, 128, .98, 8); bloom('bloom-4', 800, 96, .92, -20, .9); bloom('bloom-5', 552, 178, 1.04, 30)
  return d
})()
