import { curve, move } from '../shapes.mjs'
import { along, ARC, at, B, bg, birds, bold, dot, E, each, F, ink, L, land, O, P, pair, pairInk, pen, PET, pol, Q, r, rnd, RR, scene, short, star, T, ticks, within } from '../kit.mjs'
// ---- helpers of this file
const nums = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace(/[!_]/g, '').split(',').map(Number)) : t
const area = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + (x * v - u * y) / 2 }, 0)
// Points about every `step` units along an outline, each with its direction and the normal that points out of it.
function walk(t, step, vary = 0, closed = true, side = 0) {
  const p = nums(t), e = closed ? [p.at(-1), ...p, p[0], p[1]] : p, n = e.length - 1, a = closed ? 1 / n : 0, b = closed ? (n - 1) / n : 1, way = []
  for (let i = 0; i <= p.length * 24; i++) way.push(along(e, a + (b - a) * i / (p.length * 24)))
  const len = [0]; for (let i = 1; i < way.length; i++) len.push(len[i - 1] + Math.hypot(way[i].p[0] - way[i - 1].p[0], way[i].p[1] - way[i - 1].p[1]))
  const k = Math.max(2, Math.round(len.at(-1) / step)), s = side || (area(p) < 0 ? -1 : 1), out = []
  for (let i = 0; i <= k; i++) { const u = len.at(-1) * (i + (i && i < k ? rnd(-vary, vary) : 0)) / k; let j = len.findIndex(q => q >= u - 1e-6); if (j < 0) j = len.length - 1; const { p: q, t: d } = way[j]; out.push({ p: q, t: d, n: [d[1] * s, -d[0] * s] }) }
  return out
}
const mix = (p, t, a, n, b) => [p[0] + t[0] * a + n[0] * b, p[1] + t[1] * a + n[1] * b]
// The tufted edge from a walk: every tuft swells along the way and springs back to the skin.
const tufts = (w, l, lean) => w.slice(1).flatMap((b, i) => {
  const a = w[i], s = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]), h = l * [1, .5, .8, .35, .65, .9, .45][i % 7], tip = mix(b.p, b.t, h * lean * .3, b.n, h * .95)
  return [['C', ...mix(a.p, a.t, s * .4, a.n, h * .2), ...mix(tip, b.t, -s * .42, b.n, -h * .18), ...tip], ['C', ...mix(tip, b.t, -h * .12, b.n, -h * .35), ...mix(b.p, b.t, -h * .06, b.n, h * .3), ...b.p]]
})
// HAIR: a closed outline of fur. "!" makes a corner; a stretch that starts at a corner with "_" stays smooth. Points run from head to tail.
function HAIR(t, step = 80, l = 24, lean = .6) {
  const raw = t.trim().split(/\s+/), p = nums(t), side = area(p) < 0 ? -1 : 1
  if (!raw.some(q => q.includes('!'))) { const w = walk(p, step, .25); return [['M', ...w[0].p], ...tufts(w, l, lean), ['Z']] }
  const f = raw.findIndex(q => q.includes('!')), R = [...raw.slice(f), ...raw.slice(0, f), raw[f]], q = nums(R.join(' ')), out = [['M', ...q[0]]]; let from = 0
  for (let i = 1; i < q.length; i++) if (R[i].includes('!') || i === q.length - 1) {
    const run = q.slice(from, i + 1)
    if (R[from].includes('_')) out.push(...(run.length === 2 ? [['L', ...run[1]]] : curve(run).slice(1))); else out.push(...tufts(walk(run, step, .2, false, side), l, lean))
    from = i
  }
  return [...out, ['Z']]
}
// PUFF: a closed outline of round lobes: foliage, clouds, foam, wool.
const PUFF = (t, step = 90, h = .34, vary = .22) => { const w = walk(t, step, vary); return [['M', ...w[0].p], ...w.slice(1).map((b, i) => { const a = w[i], x = b.p[0] - a.p[0], y = b.p[1] - a.p[1], s = Math.hypot(x, y) || 1, k = area(nums(t)) < 0 ? -1 : 1, n = [y / s * k, -x / s * k], q = s * h * 1.33; return ['C', a.p[0] - x * .1 + n[0] * q, a.p[1] - y * .1 + n[1] * q, b.p[0] + x * .1 + n[0] * q, b.p[1] + y * .1 + n[1] * q, ...b.p] }), ['Z']] }
// SYM: a closed outline from its right half, given from the top to the bottom about x = 0.
const SYM = t => { const a = t.trim().split(/\s+/); return B(a.join(' ') + ' ' + a.filter(q => !/^-?0(\.0*)?,/.test(q)).map(q => q.startsWith('-') ? q.slice(1) : '-' + q).reverse().join(' ')) }
// A blade of grass from its foot; a tuft of them, the near ones in front.
const BLADE = (x, y, h, lean, w) => [['M', x - w / 2, y], ['C', x - w * .5, y - h * .45, x + lean * .3 - w * .4, y - h * .8, x + lean, y - h], ['C', x + lean * .45 + w * .4, y - h * .72, x + w * .55, y - h * .4, x + w / 2, y], ['Z']]
const grass = (x, y, h, n = 5, c = 'G', c2 = 'M', spread = 1) => at('grass', x, y, 1, 0, () => { const o = Array.from({ length: n }, (_, i) => i - (n - 1) / 2).sort((a, b) => Math.abs(b) - Math.abs(a)), w = Math.max(50, h * .24); o.forEach((k, i) => r(i % 2 ? c2 : c, BLADE(k * w * .86, 6, h * (1 - Math.abs(k) / n * .7) * rnd(.86, 1.08), k * h * .17 * spread + rnd(-.06, .06) * h, w))) })
// A lock of hair from (x, y) towards `a` degrees, its tip bent sideways.
const LOCK = (x, y, a, l, w, bend = 0) => move([['M', 0, -w / 2], ['C', l * .3, -w * .78, l * .64, -w * .42 + bend * .12, l, bend], ['C', l * .74, bend * .3 + w * .34, l * .42, w * .78, 0, w / 2], ['Z']], { x, y, rot: a })
const lock = (c, x, y, a, l, w, bend = 0) => { r(c, LOCK(x, y, a, l, w, bend)); ink(move([['M', l * .3, w * .12], ['C', l * .45, w * .1, l * .6, bend * .3, l * .76, bend * .62]], { x, y, rot: a }), 4) }
// A stripe that swells and runs out to a point at both ends (or only at the last).
const STREAK = (t, w, open = false) => T(t, open ? [w, w * .95, w * .7, 1.5] : [1.5, w * .85, w, w * .7, 1.5])
// An eye with a light in it; a lid over it.
const gaze = (x, y, q, dx = -.32, dy = -.36, k = .3) => ink([...E(x, y, q), ...F(E(x + q * dx, y + q * dy, q * k), x + q * dx)], 2, true)
// The front of a big paw, 200 wide, its foot at y = 0.
const PAW = [...B('-97,-2! -101,-40 -90,-94 -52,-128 0,-138 52,-128 90,-94 101,-40 97,-2!').slice(0, -2), ['C', 94, 28, 60, 30, 52, 2], ['C', 46, 34, 6, 34, 0, 4], ['C', -6, 34, -46, 34, -52, 2], ['C', -60, 30, -94, 28, -97, -2], ['Z']]
const paw = (x, y, k, c, rot = 0, claws = false) => at('paw', x, y, k, rot, () => { r(c, PAW); ink(O('0,2 -4,-30 -2,-58'), 5); pairInk(O('52,0 52,-28 44,-50'), 5); if (claws) for (const u of [-74, -27, 27, 74]) ink(B(`${u - 9},16! ${u + 9},16! ${u + 1},44!`), 2, true) })
// A leaf from (x, y) towards `a`, l long, w wide, its tip bent; its midrib from a width of 66, with side veins where there is room.
const LEAF = (x, y, a, l, w = l * .42, bend = 0) => move([['M', 0, 0], ['C', l * .14, -w * .66, l * .6, -w * .7 + bend, l, bend], ['C', l * .66, w * .62 + bend, l * .2, w * .68, 0, 0], ['Z']], { x, y, rot: a })
const leafy = (c, x, y, a, l, w = l * .42, bend = 0, veins = 0) => {
  r(c, LEAF(x, y, a, l, w, bend)); if (w < 66) return
  const q = t => [l * t, bend * t * t], s = [['M', ...q(.15)], ['C', l * .32, bend * .08, l * .56, bend * .34, ...q(.76)]]
  each(veins, i => { const u = .2 + i * .46 / Math.max(1, veins - 1), [m, n] = q(u), k = Math.min(1, 1.28 - u); s.push(['M', m, n], ['L', m + l * .1, n - w * .22 * k], ['M', m, n], ['L', m + l * .1, n + w * .22 * k]) }); ink(move(s, { x, y, rot: a }), 4)
}
// Cells of a cracked or patched field: jittered points, each with the ground nearest to it, `gap` apart, corners rounded.
function patches(x, y, w, h, step, gap, round = .7) {
  const c = []; for (let j = -1; j <= h / step / .87 + 1; j++) for (let i = -1; i <= w / step + 1; i++) c.push([x + (i + (j & 1) / 2 + rnd(-.27, .27)) * step, y + (j * .87 + rnd(-.24, .24)) * step])
  return c.map(([a, b]) => {
    let p = [[a - step * 1.4, b - step * 1.4], [a + step * 1.4, b - step * 1.4], [a + step * 1.4, b + step * 1.4], [a - step * 1.4, b + step * 1.4]]
    for (const [u, v] of c) { const l = Math.hypot(u - a, v - b); if (!l || l > step * 2.6) continue; const nx = (u - a) / l, ny = (v - b) / l, m = l / 2 - gap / 2, f = q => (q[0] - a) * nx + (q[1] - b) * ny - m, o = []; p.forEach((q, i) => { const z = p[(i + 1) % p.length], s = f(q), e = f(z); if (s <= 0) o.push(q); if (s < 0 !== e < 0) o.push([q[0] + (z[0] - q[0]) * s / (s - e), q[1] + (z[1] - q[1]) * s / (s - e)]) }); p = o; if (p.length < 3) break }
    p = p.filter((q, i) => { const z = p[(i + 1) % p.length]; return Math.hypot(q[0] - z[0], q[1] - z[1]) > step * .12 }); if (p.length < 3) return null
    const mid = i => { const q = p[i % p.length], z = p[(i + 1) % p.length]; return [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2] }, s = [['M', ...mid(p.length - 1)]]
    p.forEach((q, i) => { const m = mid(i + p.length - 1), z = mid(i); s.push(['C', m[0] + (q[0] - m[0]) * round, m[1] + (q[1] - m[1]) * round, z[0] + (q[0] - z[0]) * round, z[1] + (q[1] - z[1]) * round, ...z]) }); return [...s, ['Z']]
  }).filter(Boolean)
}
// A flat-topped acacia: a forked trunk that carries layered crowns.
const acacia = (x, y, h, c = 'G', c2 = 'M', side = 1) => at('acacia', x, y, [h / 400 * side, h / 400], 0, () => {
  r('B', B('-20,4! -10,-90 -14,-170 -70,-262! -48,-268! 0,-196 14,-176! 40,-230 70,-300! 90,-292! 50,-190 18,-120 22,4!'))
  r(c2, PUFF('60,-300 -20,-312 0,-350 80,-372 170,-350 190,-312 130,-296', 62)); r(c, PUFF('-70,-246 -180,-252 -190,-290 -110,-328 0,-330 60,-300 40,-256', 66))
})
// A small bird that rides on the big ones, looking to the left; its feet at (x, y).
const perch = (x, y, k, rot, c, c2, c3, beak = 'R') => at('bird', x, y, k, rot, () => {
  bold(() => {
    r(c, B('60,-74! 130,-62 210,-50! 200,-18! 120,-18 40,-16!')); r(c, B('-92,-128 -60,-164 -14,-160 14,-124 60,-84 80,-40 50,-8 0,0 -44,-16 -70,-60 -80,-96'))
    r(c2, B('-70,-70! -30,-60 0,-30 0,0! -40,-12 -64,-40')); r(c3, B('-14,-104! 40,-100 80,-66 120,-14! 60,-20 14,-46')); r(beak, B('-84,-152! -122,-140 -160,-116! -120,-104 -82,-98!'))
  }, 3); gaze(-52, -128, 11); ink(O('20,-76 50,-62 76,-40'), 4); ink(L('-14,0 -16,26 -34,32'), 6); ink(L('14,-2 14,24 -2,32'), 6)
})
// A leaping salmon looking to the left, about 400 long.
const salmon = (x, y, k, rot, c, c2) => at('salmon', x, y, k, rot, () => {
  r(c2, B('150,-16! 190,-50 250,-92! 226,-30 226,30 252,96! 190,54 150,20!')); r(c2, B('-34,-70! 0,-128 60,-130! 52,-96 76,-54!')); r(c2, B('60,50! 90,96 130,104! 124,70 120,38!')); 
  const f = B('-206,6! -170,-40 -110,-66 -20,-74 70,-56 160,-20 160,22 80,50 -20,66 -110,56 -170,34'); r(c, f); within(f, () => r('S', B('-240,14! -120,20 0,24 180,4! 180,120! -240,120!')))
  ink(f, 6); ink(O('-104,-64 -84,-20 -104,54'), 6); r(c2, B('-70,14! -20,20 10,56! -40,54 -76,38')); gaze(-146, -20, 12); ink(O('-204,8 -176,12 -156,24'), 5); for (const [u, v] of [[-50, -44], [-10, -30], [30, -44], [70, -28], [10, -54], [110, -16]]) dot(u, v, 5, 4)
})
// Groups of fur on a coat, each [x, y, direction it lies in, size]: three hooked strokes that hang together.
const fur = (list, w = 4) => ink(list.flatMap(([x, y, a, k = 1], i) => move(i % 2 ? O('-30,-6 -20,8 -12,26! -8,4 2,10 8,30! 12,6 22,8 30,20') : O('-22,-2 -12,10 -6,28! 0,6 10,8 18,24'), { x, y, rot: a - 90, sx: k })), w)
// The same as calm strokes: three of them side by side, bent a little, in the direction the coat lies in.
const strands = (list, w = 5) => ink(list.flatMap(([x, y, a, k = 1]) => move([...O('-36,-20 -4,-13 28,-20'), ...O('-16,4 16,11 50,3'), ...O('-42,27 -12,34 16,28')], { x, y, rot: a, sx: k })), w)
// Hair that stands along a crest and runs out at both ends: `w` high in the middle, its edge in tufts. side 1 is to the right of the way.
function MANE(t, w, step = 60, l = 24, side = 1, lean = 1) {
  const q = walk(t, step, .2, false, -side), n = q.length - 1, o = q.map((v, i) => ({ ...v, p: mix(v.p, v.t, 0, v.n, w * Math.min(1, Math.sin(Math.PI * Math.min(.5, 1.6 * Math.min(i, n - i) / n)) + (i === 0 ? .35 : 0))) }))
  return [['M', ...q[0].p], ['L', ...o[0].p], ...tufts(o, l, lean), ...curve(q.map(v => v.p).reverse()).slice(1), ['Z']]
}
// The front edge of a hoofless foot in side view: n lines between the toes from x, `step` apart.
const toes = (x, y, n, step = 44, h = 40) => { for (let i = 0; i < n; i++) ink(O(`${x + i * step},${y} ${x + i * step - 7},${y - h * .55} ${x + i * step + 3},${y - h}`), 5) }
// LOCKS: an outline whose fur is set by hand. From a point with "^" to the next marked one hangs a single lock, its tip swept past
// that point; from a "!" the line runs smooth. `out` and `over`: how far the tip stands off and overshoots, in parts of the lock.
function LOCKS(t, out = .3, over = .06, closed = true) {
  let k = t.trim().split(/\s+/); if (closed) { const f = k.findIndex(q => /[!^]/.test(q)); k = [...k.slice(f), ...k.slice(0, f), k[f]] }
  const p = k.map(q => q.replace(/[!^]/, '').split(',').map(Number)), side = area(p) < 0 ? -1 : 1, way = [['M', ...p[0]]]; let from = 0
  for (let i = 1; i < p.length; i++) if (/[!^]/.test(k[i]) || i === p.length - 1) {
    const a = p[from], b = p[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], n = [d[1] * side, -d[0] * side], q = (o, u, v) => mix(o, d, u * s, n, v * s)
    if (k[from].endsWith('^')) way.push(['C', ...q(a, .3, .16), ...q(b, over - .42, out * .84), ...q(b, over, out)], ['C', ...q(b, over * .55, out * .62), ...q(b, over * .15, out * .24), ...b])
    else way.push(...(i - from === 1 ? [['L', ...b]] : curve(p.slice(from, i + 1)).slice(1)))
    from = i
  }
  return closed ? [...way, ['Z']] : way
}
// TWIN: closes the right half of an outline, given from the top to the bottom at x = 0, with its mirrored left half.
function TWIN(half) {
  const out = [...half], back = []; let p = half[0].slice(1)
  for (const [o, ...v] of half.slice(1)) { back.push(o === 'L' ? ['L', -p[0], p[1]] : ['C', -v[2], v[3], -v[0], v[1], -p[0], p[1]]); p = v.slice(-2) }
  return [...out, ...back.reverse(), ['Z']]
}
const RUFF = (t, out, over) => TWIN(LOCKS(t, out, over, false))
// FRINGE: points along the roots of a row of hair; between two of them hangs one flame-like lock, `h` long, swept `lean` along the way.
// Closed over the last point through `back`, a list of further points.
function FRINGE(t, h, lean = .3, back = '') {
  const p = nums(t), out = [['M', ...p[0]]]
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], n = [-d[1], d[0]], l = h * [1, .74, .9, .66, .96, .8][i % 6], m = (u, v) => mix(a, d, s * u + lean * v * v * l, n, v * l), e = m(.56, 1)
    out.push(['C', ...m(-.04, .34), ...m(.2, .72), ...e], ['C', ...m(.66, .7), ...m(.92, .36), ...b])
  }
  for (const q of nums(back || '0,0').slice(back ? 0 : 1)) out.push(['L', ...q])
  return [...out, ['Z']]
}
// The same as a colored row with a line in every lock.
const fringe = (c, t, h, lean, back) => {
  r(c, FRINGE(t, h, lean, back)); const p = nums(t)
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], n = [-d[1], d[0]], m = (u, v) => mix(a, d, s * u + lean * v * v * h, n, v * h); ink(O([m(.5, -.12), m(.46, .14), m(.52, .42)]), 4) }
}
// COAT: a mirrored outline from its right half: smooth from the top, then tufts hanging down along `fur`, then smooth to the foot.
const COAT = (top, fur, foot, step = 90, l = 26, lean = .7) => {
  const f = nums(fur), side = area(nums(top + ' ' + fur + ' ' + foot)) < 0 ? -1 : 1, last = q => q.at(-1).slice(-2)
  const a = curve(nums(top + ' ' + fur.trim().split(/\s+/)[0])), b = tufts(walk(f, step, .2, false, side), l, lean), c = O(last(b).join(',') + '! ' + foot).slice(1)
  return TWIN([...a, ...b, ...c])
}
// A lock of a mane that swings one way and back again, from (x, y) towards `a`.
const SWING = (x, y, a, l, w, b = 40) => move([['M', 0, -w * .5], ['C', l * .22, -w * .88, l * .46, -w * .64, l * .62, -w * .24], ['C', l * .75, w * .06, l * .88, w * .1, l, -Math.abs(b) * .1], ['C', l * .88, w * .26, l * .72, w * .48, l * .5, w * .56], ['C', l * .34, w * .64, l * .14, w * .7, 0, w * .5], ['Z']], { x, y, rot: a, sy: b < 0 ? -1 : 1 })
const swing = (c, x, y, a, l, w, b = 40) => { r(c, SWING(x, y, a, l, w, b)); ink(move([['M', l * .28, w * -.06], ['C', l * .46, -w * .04, l * .6, w * .08, l * .78, w * .18]], { x, y, rot: a, sy: b < 0 ? -1 : 1 }), 4) }
// revA: an open way walked backwards; joinA: a closed outline from two ways that start at the head and run down on both sides.
const revA = w => { const back = []; let p = w[0].slice(1); for (const [o, ...v] of w.slice(1)) { back.push(o === 'L' ? ['L', ...p] : ['C', v[2], v[3], v[0], v[1], ...p]); p = v.slice(-2) } return [['M', ...p], ...back.reverse()] }
const joinA = (a, b) => [...a, ['L', ...b.at(-1).slice(-2)], ...revA(b).slice(1), ['Z']]
const spruceA = (x, y, h, c) => { const w = h * .3; r(c, B(`${x},${y - h}! ${x + w * .3},${y - h * .72} ${x + w * .5},${y - h * .64}! ${x + w * .3},${y - h * .6}! ${x + w * .55},${y - h * .42} ${x + w * .8},${y - h * .34}! ${x + w * .5},${y - h * .3}! ${x + w * .8},${y - h * .1} ${x + w},${y}! ${x - w},${y}! ${x - w * .8},${y - h * .1} ${x - w * .5},${y - h * .3}! ${x - w * .8},${y - h * .34}! ${x - w * .55},${y - h * .42} ${x - w * .3},${y - h * .6}! ${x - w * .5},${y - h * .64}! ${x - w * .3},${y - h * .72}!`)) }
// rowA: a row of long locks hanging from the points (left to right), their tips swept away from x = mid; its strands are ink.
const rowA = (c, t, h, mid, top = 200) => {
  const p = nums(t), o = [['M', ...p[0]]], hair = []
  for (let i = 1; i < p.length; i++) { const [x, y] = p[i - 1], [u, v] = p[i], l = h * [1, .74, .9, .66, 1.05, .82][(i + p.length) % 6], s = (x + u) / 2 < mid, q = (a, b) => { const f = s ? 1 - a : a; return [x + (u - x) * f, y + (v - y) * f + l * b] }
    o.push(...(s ? [['C', ...q(.92, .35), ...q(.74, .68), ...q(.74, 1)], ['C', ...q(.46, .88), ...q(.05, .45), ...q(0, 0)]] : [['C', ...q(.05, .45), ...q(.46, .88), ...q(.74, 1)], ['C', ...q(.74, .68), ...q(.92, .35), ...q(1, 0)]]))
    hair.push(O([q(.42, .06), q(.46, .3), q(.6, .56)])); if (i % 2) hair.push(O([q(.72, .1), q(.74, .26), q(.8, .4)])) }
  r(c, [...o, ['L', p.at(-1)[0], top], ['L', p[0][0], top], ['Z']]); ink(hair.flat(), 4)
}
// bendA: bows a drawing that lies along y = 0 round a circle of radius q below it (above it when q < 0); salmonA: a bowed salmon, its nose to the left.
const bendA = (sh, q) => sh.map(([o, ...v]) => { const p = [o]; for (let i = 0; i < v.length; i += 2) { const a = v[i] / q; p.push((q - v[i + 1]) * Math.sin(a), q - (q - v[i + 1]) * Math.cos(a)) } return p })
const salmonA = (x, y, k, rot, q, c, c2, w = 4, held = false) => at('salmon', x, y, k, rot, () => {
  const b = sh => bendA(sh, q), f = b(B('-214,14! -196,-14 -160,-42 -100,-66 -20,-76 70,-58 150,-26 180,-22! 180,24! 150,26 70,50 -20,66 -110,58 -170,44 -200,32!'))
  bold(() => {
    r(c2, b(B('172,-24! 206,-52 262,-92! 244,-40 246,36 266,92! 208,56 172,26!'))); if (!held) r(c2, b(B('-40,-72! -20,-118 40,-132! 40,-96 66,-56!'))); r(c2, b(B('70,46! 84,88 130,106! 130,70 136,28!'))); if (!held) r(c2, b(B('-40,60! -40,98 0,120! 16,88 16,60!'))); r(c, f)
  }, w)
  within(f, () => r('S', b(B('-240,22! -150,24 0,24 200,6! 200,120! -240,120!')))); ink(f, 6)
  ink(b(O('-96,-66 -72,-20 -92,56')), 6); r(c2, b(B('-66,16! -20,14 24,40! -20,52 -62,38'))); gaze(...b([['M', -142, -20]])[0].slice(1), 13); ink(b(O('-212,16 -180,20 -150,14')), 5)
  for (const [u, v] of [[-46, -46], [-8, -32], [30, -46], [68, -28], [10, -8], [104, -20], [60, -4]]) { const [, m, n] = b([['M', u, v]])[0]; dot(m, n, 5, 4) }
  for (const v of [-36, -8, 18]) ink(b(L([[200, v * .5], [236, v * 1.3]])), 4)
})
// maneA: one mirrored ring of a mane: the locks of LOCKS (right half, top to bottom) with two strands of hair in each.
const maneA = (c, t, out = .42, over = .14) => {
  r(c, RUFF(t, out, over)); const k = t.trim().split(/\s+/), p = nums(t.replace(/\^/g, '')), hair = []
  for (let i = 1; i < p.length; i++) { if (!k[i - 1].endsWith('^')) break; const a = p[i - 1], b = p[i], s = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / s, (b[1] - a[1]) / s], n = [d[1], -d[0]], q = (u, v) => mix(a, d, u * s, n, v * s)
    hair.push(O([q(.3, -.3), q(.52, -.04), q(.86, .17)])); if (i % 2) hair.push(O([q(.62, -.32), q(.76, -.12), q(.96, .04)])) }
  pairInk(hair.flat(), 4)
}
// ruffA: a row of locks of a thick ruff, no two alike: broad and narrow, long and short, some parted at the tip.
const ruffA = (c, t, h, mid, k = 0, top = 200) => {
  const p = nums(t), o = [['M', ...p[0]]], hair = []
  for (let i = 1; i < p.length; i++) {
    const [x, y] = p[i - 1], [u, v] = p[i], j = i * 3 + k, w = Math.abs(u - x), l = h * (.5 + w / 210) * [1, .84, 1.12, .94, 1.06][j % 5], s = (x + u) / 2 < mid, e = [.82, .66, 1.02, .74, .9][(j + 1) % 5]
    const q = (a, b) => { const f = s ? 1 - a : a; return [x + (u - x) * f, y + (v - y) * f + l * b] }, go = w > 130 && j % 2 ? [[[.02, .4], [.26, .82], [e - .2, 1]], [[e - .22, .9], [e - .2, .8], [e - .14, .74]], [[e - .1, .82], [e, .9], [e + .1, .92]], [[e + .06, .66], [1, .36], [1, 0]]] : [[[.02, .42], [.3, .84], [e, 1]], [[e - .1, .72], [.94, .4], [1, 0]]]
    let segs = go, from = [0, 0]
    if (s) { const all = [[0, 0], ...go.flat()].reverse(); segs = []; for (let n = 1; n < all.length; n += 3) segs.push(all.slice(n, n + 3)) }
    for (const g of segs) o.push(['C', ...g.flatMap(([a, b]) => q(a, b))])
    hair.push(O([q(.36, .02), q(.42, .3), q(.58, .6)])); if (w > 110) hair.push(O([q(.66, .06), q(.7, .28), q(.78, .46)]))
  }
  r(c, [...o, ['L', p.at(-1)[0], top], ['L', p[0][0], top], ['Z']]); ink(hair.flat(), 4)
}
// WAYlifeB: a line whose bends are arcs, as round as the points allow. "!" makes a corner; "^" (or "^30") lets a tuft of fur stand off
// there, its tip swept along the way. smB closes it, syB mirrors a right half given from the top to the bottom.
function WAYlifeB(t, closed = false) {
  let k = t.trim().split(/\s+/); const turn = closed ? k.findIndex(q => /[!^]/.test(q)) : 0; if (turn > 0) k = [...k.slice(turn), ...k.slice(0, turn)]
  const p = k.map(q => q.split(/[!^]/)[0].split(',').map(Number)), mark = k.map(q => q.includes('!') ? 1 : q.includes('^') ? Number(q.split('^')[1] || 22) : 0), n = p.length
  if (p.flat().some(q => q !== q)) throw Error('way ' + t)
  const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l] }, P0 = i => p[(i + n) % n], last = closed ? n : n - 1
  const bend = i => { const u = unit(P0(i - 1), P0(i)), v = unit(P0(i), P0(i + 1)), a = u[0] / u[2] + v[0] / v[2], b = u[1] / u[2] + v[1] / v[2], l = Math.hypot(a, b) || 1; return [a / l, b / l] }
  const free = i => mark[(i + n) % n] === 1 || !closed && (i === 0 || i === n - 1), side = area(p) < 0 ? -1 : 1
  const mirror = (d, c) => { const s = 2 * (d[0] * c[0] + d[1] * c[1]); return [s * c[0] - d[0], s * c[1] - d[1]] }
  const out = [['M', ...p[0]]]; let from = p[0]
  for (let i = 0; i < last; i++) {
    const a = P0(i), b = P0(i + 1), c = unit(a, b), fa = free(i), fb = free(i + 1), m = mark[(i + 1) % n], ma = mark[i % n]
    let ta = fa ? null : bend(i), tb = fb ? null : bend(i + 1); if (!ta && !tb) { out.push(['L', ...b]); from = b; continue }
    ta ||= mirror(tb, c); tb ||= mirror(ta, c)
    let end = b; if (m > 1) { const o = [tb[1] * side, -tb[0] * side]; end = [b[0] + tb[0] * m * .55 + o[0] * m * .72, b[1] + tb[1] * m * .55 + o[1] * m * .72]; const w = [tb[0] + o[0] * .3, tb[1] + o[1] * .3], l = Math.hypot(...w); tb = [w[0] / l, w[1] / l] }
    const d = unit(from, end), h = u => { const s = Math.max(-.2, Math.min(1, u[0] * d[0] + u[1] * d[1])); return d[2] / (3 * (1 + s) / 2) }, ha = Math.min(h(ta), d[2] * .62), hb = Math.min(h(tb), d[2] * .62)
    out.push(['C', from[0] + ta[0] * ha, from[1] + ta[1] * ha, end[0] - tb[0] * hb, end[1] - tb[1] * hb, ...end]); from = end
    if (m > 1) { const v = bend(i + 1), o = [v[1] * side, -v[0] * side], z = [b[0] + v[0] * m * .1 - o[0] * m * .22, b[1] + v[1] * m * .1 - o[1] * m * .22]; if (closed && i === last - 1) { out[0] = ['M', ...z] } out.push(['C', end[0] - v[0] * m * .1 - o[0] * m * .25, end[1] - v[1] * m * .1 - o[1] * m * .25, z[0] + o[0] * m * .3 + v[0] * m * .06, z[1] + o[1] * m * .3 + v[1] * m * .06, ...z]); from = z }
  }
  if (closed) { if (mark[0] > 1) { const c = out[1]; const z = out[0].slice(1), s = p[0]; if (c[0] === 'C') { c[1] += z[0] - s[0]; c[2] += z[1] - s[1] } } out.push(['Z']) }
  return out
}
const smB = t => WAYlifeB(t, true), soB = t => WAYlifeB(t), syB = t => { const a = t.trim().split(/\s+/); return smB(a.join(' ') + ' ' + a.filter(q => !/^-?0(\.0*)?,/.test(q)).map(q => q.startsWith('-') ? q.slice(1) : '-' + q).reverse().join(' ')) }
// SOLElifeC: a long hind foot lying on the ground, seen from the side: its heel at (0, 0), its toes about 320 to the left; the haunch rests on it.
const SOLElifeC = (x, y, sx, sy = sx, rot = 0) => move([['M', 6, -138], ['C', 30, -96, 36, -26, 2, -4], ['C', -36, 8, -84, -16, -140, -8], ['C', -148, 16, -196, 18, -206, -4], ['C', -212, 18, -258, 18, -266, -6], ['C', -276, 12, -328, 6, -328, -40], ['C', -328, -84, -288, -104, -244, -102], ['C', -180, -100, -130, -92, -84, -108], ['C', -50, -120, -30, -140, 6, -138], ['Z']], { x, y, sx, sy, rot })
const solelifeC = (x, y, sx, sy = sx, rot = 0) => ink(move([...O('-206,-4 -214,-28 -208,-52'), ...O('-266,-6 -275,-28 -268,-50')], { x, y, sx, sy, rot }), 5)
export default [
scene('giraffes', 'Giraffe Meeting', () => {
  bg('K'); r('Y', E(800, 520, 296))
  pen(4, () => { birds(1290, 650, .8, 3); r('M', PUFF('-40,560 40,520 110,540 130,590 40,610 -40,600', 74)); land('L', '-10,1080 300,1020 700,1070 1100,1010 1510,1060'); land('G', '-10,1180 500,1140 1000,1180 1510,1140') }); pen(5, () => at('tree', 775, 1290, [1.5, 1], 0, () => acacia(0, 0, 250, 'G', 'M')))
  land('S', '-10,1300 600,1270 1510,1300')
  // everything looks to the left; the poll is at 0,0
  const giraffe = (x, y, k, rot, s, neck, crest, cells) => {
    at('neck', x, y, [k * s, k], 0, () => {
      bold(() => { r('B', MANE(crest, 50, 44, 20, -1, .8)); r('S', neck) }, 5)
      within(neck, () => cells.forEach(q => r('O', q))); ink(neck, 6)
    })
    at('head', x, y, [k * s, k], rot, () => {
      bold(() => {
        r('S', B('70,-30! 130,-110 220,-150 300,-150! 280,-80 210,-10 110,30!'))
        r('S', B('-30,10! -120,-20 -186,-86 -210,-160! -130,-150 -50,-100 10,-30!')); r('P', B('-50,-22! -112,-46 -156,-90 -174,-128! -118,-116 -66,-82 -24,-40!'))
        for (const [u, a] of [[52, 18], [-22, -12]]) at('horn', u, -20, 1, a, () => { r('S', B('-24,10! -18,-70 -22,-120! 22,-120! 18,-70 26,10!')); r('B', B('-28,-112! -38,-150 0,-172 38,-150 28,-112! 0,-102')) })
        r('S', B('80,-20! 20,-40 -50,-20 -100,40 -156,116 -220,176 -280,212 -326,246 -344,288 -332,324! -322,350 -286,364 -244,358 -190,338 -110,326 -20,298 60,240 110,140 120,50!'))
      }, 5)
      r('P', B('110,-36! 160,-96 220,-124 268,-124! 240,-74 190,-30 130,0!'))
      r('B', B('-20,-10! 20,-20 50,10 30,50 -10,70 -50,40!')); r('O', B('40,120! 80,110 100,150 70,210 20,230 0,180!')); r('O', B('-60,200! -20,190 -10,240 -50,280 -96,280 -100,236!')); r('O', B('-150,190! -116,186 -100,170 -92,130 -122,130 -160,160!'))
      ink(O('-332,324 -280,322 -230,326 -190,306'), 7); ink(O('-190,306 -178,294 -182,282'), 5); ink(O('-300,262 -276,248 -260,266 -270,284'), 7); for (const [u, v] of [[-240, 290], [-220, 276], [-226, 300]]) dot(u, v, 4)
      gaze(-50, 100, 23); ink(O('-90,100 -78,72 -48,60 -16,70 0,96'), 10); ink(L('-88,82 -110,66'), 6); ink(L('-70,66 -84,46'), 6); ink(O('-80,136 -50,142 -20,126'), 4)
    })
  }
  const big = B('60,20! 120,160 170,340 210,560 260,800 360,1020 460,1400! -110,1400! -90,1060 -60,760 -40,520 -40,300!')
  const small = B('60,20! 110,140 140,300 180,460 270,620 340,900! -130,900! -110,640 -70,440 -40,260!')
  giraffe(470, 330, 1, -6, -1, big, '60,20 120,160 170,340 210,560 260,800 360,1020 420,1220', patches(-200, 100, 760, 1250, 152, 17, .3))
  giraffe(1040, 760, .92, 22, 1, small, '60,20 110,140 140,300 180,460 270,620 330,800', patches(-200, 90, 640, 800, 134, 16, .3))
  // the acacia branch they have come for
  const spray = (x, y, a, l, n, b, c, c2, twig = true) => at('spray', x, y, 1, a, () => { const t = [[0, 0], [l * .35, b * .12], [l * .7, b * .46], [l, b]]; each(n, i => { const u = .24 + .64 * i / (n - 1), { p, t: v } = along(t, u), q = Math.atan2(v[1], v[0]) * 180 / Math.PI, k = 112 * (1 - u * .24); for (const s of [-1, 1]) r((i + (s > 0)) % 2 ? c : c2, PET(p[0], p[1], q + s * 58, 0, k, 50, .55)) }); const { t: v } = along(t, 1); r(c, PET(...t[3], Math.atan2(v[1], v[0]) * 180 / Math.PI, -20, 92, 52, .5)); if (twig) at('twig', 0, 0, 1, 0, () => r('B', T(t, [17, 16, 15, 13]))) })
  bold(() => { spray(1010, 92, 178, 250, 4, -8, 'G', 'M', false); spray(1180, 104, 96, 280, 4, 24, 'M', 'G'); spray(1380, 100, 84, 370, 5, 30, 'G', 'M') }, 2)
  bold(() => { r('B', B('1530,50! 1400,84 1280,74 1160,88 1040,74 900,82 750,102! 900,112 1040,118 1160,132 1280,116 1400,132 1530,110!')) }, 2)
  bold(() => { grass(620, 1512, 200, 5, 'G', 'M'); grass(780, 1520, 150, 4, 'M', 'G'); grass(1440, 1512, 190, 4, 'G', 'M') }, 2)
}),
scene('lion', 'Lion of the Plains', () => {
  bg('K'); r('Y', E(750, 540, 620))
  pen(4, () => { r('S', PUFF('-60,250 60,196 170,210 210,262 100,290 -40,290', 84)); r('S', PUFF('1330,150 1390,90 1560,100 1560,210 1380,210', 80)); land('M', '-10,905 160,850 330,880 520,930 760,900 1010,930 1200,860 1360,840 1510,890'); land('G', '-10,985 300,960 750,1000 1200,955 1510,990') })
  pen(5, () => { acacia(140, 1010, 440, 'G', 'M'); acacia(1420, 1000, 330, 'M', 'G', -1) })
  land('S', '-10,1120 250,1090 700,1110 1200,1080 1510,1110')
  pen(5, () => { r('E', B('-20,1400! 60,1330 230,1296 500,1310 1000,1300 1270,1290 1440,1320 1520,1380! 1520,1520! -20,1520!')); ink(O('240,1350 300,1370 296,1410'), 5); ink(O('110,1356 170,1350'), 5) })
  // uneven ground in front: he lies in it
  land('S', '-10,1424 120,1430 300,1462 560,1452 800,1476 960,1470 1100,1480 1300,1520 1510,1516')

  bold(() => r('O', T('1300,1150 1400,1190 1446,1290 1424,1378 1340,1410 1210,1424', [44, 42, 38, 34, 30, 26], 0, 1, false)), 5)
  bold(() => {
    // he lies turned a little: back and rump to the right, the hind leg folded beside him, the tail round it on the ground
    r('O', B('820,860! 1000,880 1160,910 1290,980 1370,1080 1390,1200 1370,1350! 1200,1360 700,1350! 460,1320 500,900!'))
    r('O', B('1090,1352! 1050,1270 1056,1170 1120,1080 1220,1050 1320,1090 1382,1190 1390,1290 1360,1352!'))

    for (const s of [-1, 1]) at('leg', 750, 0, [s, 1], 0, () => { r('O', B('0,960! 240,930 340,1000 396,1100 414,1210 392,1320 320,1350! 0,1350! 0,1180')); ink(O('246,1172 290,1164 330,1184'), 5) })
    r('O', SOLElifeC(1384, 1390, .96)); solelifeC(1384, 1390, .96)
  }, 5)
  fur([[1200, 990, 60, 1.3], [1230, 1060, 60, .9], [1190, 1150, 80, 1.3], [1270, 1190, 80, 1.2], [1240, 1120, 75, 1.1]])
  at('mane', 750, 570, 1, 0, () => {
    bold(() => maneA('B', '0,-440^ 130,-436^ 256,-386^ 360,-292^ 430,-168^ 462,-30^ 458,112^ 420,250^ 350,376^ 262,470! 236,580 190,690 120,770 60,792 0,796!'), 5)
    maneA('O', '0,-372^ 112,-366^ 222,-318^ 310,-230^ 364,-112^ 382,18^ 366,148^ 316,270^ 232,372^ 122,450! 76,472 32,508 0,556!')
    maneA('B', '0,-306^ 104,-300^ 196,-250^ 262,-160^ 296,-46^ 292,76^ 254,190^ 182,284^ 92,344! 58,362 24,392 0,430!'); pairInk(O('20,560 14,600 2,640'), 4); pairInk(O('30,650 34,690 24,730'), 4); pairInk(O('46,400 34,424 26,444'), 4)
    for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('O', B('100,-190! 116,-262 172,-304 230,-278 246,-212 204,-130!')); r('P', B('140,-186! 146,-236 178,-266 210,-244 214,-200 190,-150!')); ink(O('160,-180 168,-212 184,-232'), 4) })
    r('O', RUFF('0,-262^ 62,-256^ 122,-222^ 166,-164^ 192,-90! 204,-10 210,64! 188,84 212,132! 196,150 204,196! 178,214 140,268 74,312 0,324!', .22, .04))
    ink(O('0,-226 5,-196 0,-168'), 4); pairInk(O('34,-218 36,-190 28,-164'), 4)
    r('S', SYM('0,-150! 26,-100 38,-50 60,20 74,84! 0,84!'))
    pair('Y', B('52,-10! 78,-52 122,-66 166,-54! 158,-22 128,0 88,4')); pairInk(O('46,0 70,-50 120,-74 176,-60'), 9); gaze(112, -32, 24); gaze(-112, -32, 24)
    pairInk(O('58,18 100,26 150,6'), 4); pairInk(O('70,-104 110,-124 156,-112'), 6)
    r('S', SYM('0,180! 70,200 88,232 62,268 0,278')); ink(O('-40,236 0,250 40,236'), 5)
    for (const s of [1, -1]) at('lip', 0, 0, [s, 1], 0, () => r('S', B('0,118! 40,90 94,88 138,122 144,170 112,204 60,212 0,186!')))
    r('P', SYM('0,58! 50,58 82,76! 62,110 24,130 0,138!')); pairInk(O('62,84 44,92 32,106'), 6); ink(L('0,138 0,184'), 7)
    for (const [x, y] of [[62, 142], [98, 132], [82, 168], [120, 160]]) { dot(x, y, 5); dot(-x, y, 5) }
  })
  // the paws lie in front of the mane
  bold(() => { paw(954, 1356, 1.24, 'O', -3); paw(546, 1356, 1.24, 'O', 3) }, 5)
  at('tuft', 0, -12, 1, 0, () => { bold(() => { r('B', B('1222,1418! 1180,1400 1130,1396 1076,1404! 1092,1414 1050,1418 1000,1430! 1018,1440 970,1452 910,1484! 980,1488 1024,1484! 1016,1496 1060,1500 1110,1492! 1140,1492 1190,1488 1222,1474!')) }, 4)
  ink(O('1190,1430 1130,1428 1070,1440'), 4); ink(O('1196,1456 1130,1458 1050,1470'), 4) })
  bold(() => { grass(70, 1512, 270, 6, 'G', 'M'); grass(690, 1512, 120, 5, 'M', 'G') }, 2)
  // a few savanna flowers and stones before him
  for (const [x, y, k, a] of [[330, 1424, .8, -8], [470, 1428, .66, 12]]) bold(() => at('bloom', x, y, k, a, () => { ink(O('0,0 4,60 -2,150'), 9); each(6, i => r(i % 2 ? 'P' : 'Y', PET(0, 0, i * 60 + 10, 16, 84, 66, .62))); r('B', E(0, 0, 28)) }), 2)
}),
scene('tiger', 'Tiger in the Bamboo', () => {
  bg('Y')
  // smooth lengths of cane, a pair of rings where they join
  const cane = (x, w, lean, ys, c, c2) => at('cane', x, 0, 1, 0, () => { const f = y => lean * (1500 - y) / 1500; for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], h = (b - a) * .2, u = w * .5, v = w * .43; r(i % 2 ? c2 : c, [['M', f(a) - u, a], ['C', f(a) - v, a + h, f(b) - v, b - h, f(b) - u, b], ['L', f(b) + u, b], ['C', f(b) + v, b - h, f(a) + v, a + h, f(a) + u, a], ['Z']]); if (i) ink(L([[f(a) - u * .94, a + 14], [f(a) + u * .94, a + 14]]), 4) } })
  pen(4, () => { land('M', '-10,860 400,820 900,850 1510,810'); cane(330, 62, 0, [-20, 150, 480, 1060], 'S', 'S'); cane(790, 60, 0, [-20, 230, 620], 'S', 'S'); cane(1080, 62, 0, [-20, 330, 700], 'S', 'S') })
  cane(140, 104, 40, [-20, 300, 700, 1130], 'G', 'M'); cane(1370, 108, -30, [-20, 200, 560, 1100], 'M', 'G')
  for (const [x, y, a, l, c, b] of [[196, 304, 14, 200, 'M', 20], [120, 304, 130, 200, 'G', -18], [1310, 204, 160, 230, 'G', -20], [1320, 204, 112, 200, 'M', 16], [1400, 564, 60, 180, 'G', 14]]) leafy(c, x, y, a, l, 84, b)
  // a ledge of rock: its top, on which he rests, and the face below
  r('L', B('-20,1010! 200,990 700,1000 1300,980 1520,1000! 1520,1218! 1460,1210 1400,1226! 1240,1224 1080,1214! 960,1176 930,1092! 760,1090 600,1102! 420,1086 200,1100! 80,1082 -20,1090!'))
  r('E', B('-20,1090! 80,1082 200,1100! 420,1086 600,1102! 760,1090 930,1092! 960,1176 1080,1214! 1240,1224 1400,1226! 1460,1210 1520,1218! 1520,1540! -20,1540!'))
  for (const t of ['200,1100 214,1190 200,1250', '600,1102 592,1190 616,1262', '690,1290 750,1314 820,1306', '960,1176 976,1260 940,1320 956,1390', '940,1320 880,1336', '1240,1224 1230,1270 1244,1306']) ink(O(t), 5)
  const band = (t, w) => r('B', T(t, [w, w, w * .8, 2])), stripe = list => { for (const [t, w] of list) band(t, w) }
  // the tail hangs over the edge, its tip turned up
  const tail = '1310,900 1390,960 1424,1080 1418,1210 1366,1320 1276,1386 1180,1376 1130,1300', wide = [46, 45, 44, 44, 44, 43, 42, 36]
  bold(() => r('O', T(tail, wide)), 5); within(T(tail, wide), () => { for (const u of [.24, .39, .54, .69]) r('B', T(tail, wide.map(q => q + 3), u, u + .07, false)); r('B', T('1190,1380 1146,1346 1124,1290 1080,1190', [52, 52, 52, 52], 0, 1, false)) }); ink(T(tail, wide), 6)
  // he lies turned to the right: high shoulder, sinking back, round rump; the belly rests on the rock
  const body = B('380,640! 600,480 740,410 870,392 980,424 1080,480 1190,500 1280,540 1356,630 1392,760 1394,900 1372,1020 1330,1086! 1200,1096 1000,1090 800,1076! 420,1110! 310,980 320,800')
  // the folded hind leg: the thigh, the knee in front, and the long foot flat on the ledge
  const haunch = B('1220,576 1300,606 1362,680 1394,800 1397,930 1380,1040 1340,1098! 1200,1110! 1130,1060 1086,980 1072,880 1088,760 1140,650')
  const shoulder = B('760,560! 890,570 984,640 1024,760 1010,880 950,980 900,1050 890,1130! 672,1130! 650,1050 640,900 670,700!')
  bold(() => r('O', body), 5)
  within(body, () => { r('S', B('820,1100! 900,1040 1000,1024 1100,1050 1160,1110! 1160,1200! 820,1200!')); stripe([['900,360 916,470 900,560', 28], ['1010,400 1040,540 1010,660', 32], ['1130,440 1130,540 1090,620', 28]]) }); ink(body, 6)
  ink(O('1200,1110 1340,1098 1380,1040 1397,930 1394,800 1362,680'), 14); r('O', haunch)
  within(haunch, () => stripe([['1230,520 1240,650 1200,740', 28], ['1350,570 1330,690 1280,770', 30], ['1430,740 1350,800 1280,846', 30], ['1440,900 1350,930 1270,946', 30], ['1040,820 1120,850 1190,840', 26], ['1050,960 1130,960 1200,930', 26]])); ink(haunch, 6)
  bold(() => { const foot = SOLElifeC(1376, 1180, 1.06); r('O', foot); within(foot, () => stripe([['1310,1020 1306,1090 1286,1140', 28], ['1220,1030 1216,1090 1196,1136', 26]])); ink(foot, 6); solelifeC(1376, 1180, 1.06) }, 5)
  ink(O('984,640 1024,760 1010,880 950,980 900,1050 890,1130'), 14); r('O', shoulder); within(shoulder, () => stripe([['1030,610 970,664 890,676', 24], ['1060,744 980,770 900,752', 26], ['1040,880 960,880 880,850', 28], ['960,1010 890,1000 820,960', 22]])); ink(shoulder, 6)
  const hang = B('420,840! 320,900 290,1000 294,1120 312,1240 322,1350! 500,1350! 510,1240 524,1130 560,1030 620,900!')
  bold(() => { paw(780, 1140, 1.26, 'O', -2) }, 5)
  bold(() => r('O', hang), 5); within(hang, () => stripe([['256,1010 350,1020 430,1060', 26], ['260,1090 350,1100 420,1126', 28], ['270,1210 350,1216 420,1236', 26], ['600,1080 510,1090 450,1070', 26], ['560,1190 480,1196 420,1180', 24]])); ink(hang, 6)
  bold(() => paw(410, 1410, 1.1, 'O', 2), 5)
  at('head', 570, 640, 1.4, 0, () => {
    const head = COAT('0,-222 70,-216 130,-188 178,-128', '200,-50 230,30 238,104 214,170 160,212 104,244 52,264', '24,270 0,274!', 56, 28, .8)
    bold(() => { for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('B', B('80,-160! 86,-220 126,-262 180,-250 208,-196 190,-106!')); r('S', B('106,-150! 110,-204 136,-230 168,-218 182,-180 166,-116!')) }); r('O', head) }, 3.2)
    within(head, () => {
      r('S', TWIN(O('0,120! 90,140 140,96 156,56 196,34 300,20! 320,320! 0,320!')))
      r('B', T('0,-240 0,-180 0,-110', [22, 22, 18, 2]))
      for (const [t, w] of [['54,-240 56,-186 26,-130', 19], ['112,-230 104,-180 62,-140', 18], ['236,-150 196,-106 160,-84', 18], ['256,-66 210,-46 172,-36', 18], ['290,20 232,26 186,16', 18], ['300,96 236,92 178,72', 20], ['300,164 230,150 168,130', 20], ['260,240 200,204 148,186', 19]]) for (const s of [1, -1]) r('B', F(F(T(t, [w, w, w * .8, 1.5])), 0).map(q => s > 0 ? q : F([q])[0]))
    })
    ink(head, 6)
    pair('S', B('26,-62 32,-96 70,-116 122,-100 126,-78 76,-66 40,-50'))
    pairInk(O('30,-40 24,-6 32,26 42,48'), 4)
    for (const s of [1, -1]) at('lip', 0, 0, [s, 1], 0, () => r('S', B('0,100! 32,72 78,68 114,94 122,140 94,172 48,178 0,160!'))); ink(O('-40,184 -24,206 0,212 24,206 40,184'), 5)
    r('P', SYM('0,44! 40,44 62,60! 48,90 20,108 0,114!')); pairInk(O('44,70 32,78 26,90'), 4); ink(L('0,114 0,160'), 5); for (const [x, y] of [[50, 118], [82, 106], [62, 144], [94, 136]]) { dot(x, y, 4); dot(-x, y, 4) }
    pair('Y', B('40,2! 56,-36 90,-50 134,-46! 128,-16 104,2 72,6')); pairInk(O('30,18 44,-14 60,-40 94,-56 146,-52'), 8); gaze(88, -24, 19); gaze(-88, -24, 19); pairInk(O('60,18 96,18 128,0'), 4);
  })
  bold(() => { grass(60, 1520, 300, 5, 'G', 'M'); grass(690, 1524, 170, 5, 'M', 'G'); grass(960, 1524, 120, 4, 'G', 'M'); grass(1476, 1520, 210, 4, 'M', 'G') }, 2)
}),
scene('zebras', 'Two Zebras', () => {
  bg('K'); r('Y', E(760, 500, 390)); pen(4, () => { land('L', '-10,900 200,840 420,880 700,820 1000,880 1260,830 1510,880'); land('G', '-10,980 500,940 1000,980 1510,940') }); pen(5, () => { acacia(110, 1010, 360, 'G', 'M'); acacia(1420, 1000, 280, 'M', 'G', -1) })
  land('O', '-10,1140 400,1110 900,1140 1510,1100')
  // a zebra to the shoulder, looking to the left: its poll at 0,0; the mane stands along the crest
    const zebra = (x, y, k, rot, s, near) => at('zebra', x, y, [k * s, k], rot, () => {
    // the near one holds its head low, the far one lifts it and has half closed its eye
    const H = q => near ? q : move(q, { rot: 13 }), J = (a, b) => near ? a : b
    const crest = '10,-10 90,16 170,100 240,210 300,330 360,450 440,560 560,680', body = B('10,-6! 90,16 170,100 240,210 300,330 360,450 440,560 560,680 630,860 660,1400! ' + J('-440,1400! -424,1140 -390,960 -340,800 -286,660 -226,540 -150,420! 60,300', '-460,1400! -430,1140 -370,930 -280,740 -200,590 -150,436! -110,440 -60,410 -20,320 10,200'))
    const head = H(B('20,-16! -40,-10 -92,44 -140,130 -190,220 -240,296 -284,350 -304,396 -290,436! -268,462 -254,492 -224,508 -188,498 -158,466! -110,452 -50,458 10,438 64,384 100,300 112,210 100,110 70,30!'))
    bold(() => {
      r('E', H(J(B('60,-20! 40,-120 60,-200 104,-250! 150,-190 160,-100 130,0!'), B('50,0! 60,-90 110,-170 176,-196! 190,-130 160,-50 110,30!'))))
      const m = MANE(crest.replace('10,-10 90,16', J('78,10', '84,14')), 74, 52, 18, -1, .3); r('S', m)
      within(m, () => { for (let i = 0; i < 8; i++) r('E', T('-10,-60 110,-40 220,60 300,180 360,310 420,430 500,540 620,650', [84, 84, 84, 84, 84, 84, 84, 84], (i + .1) / 8, i === 7 ? 1 : (i + .56) / 8, false)) }); ink(m, 6)
      r('S', body)
    }, 5)
    within(body, () => { for (const [t, w] of [['150,20 130,130 90,240 40,320', 25], ['240,120 200,260 120,380 -10,460', 26], ['310,250 260,410 140,530 -90,570', 28], ['380,390 320,560 150,670 -130,690', 30], ['470,510 390,690 200,800 -110,820', 32], ['590,640 490,820 300,930 -40,960', 34], ['680,820 590,970 400,1080 60,1110', 34]]) r('E', T(t, [w, w, w * .8, 2])); for (const [t, w] of [['-420,1000 -270,1020 -110,1010', 28], ['-460,1150 -250,1180 -40,1170', 30]]) r('E', T(t, [w, w * .8, 2])); at('breast', 0, 0, 1, 0, () => { for (const [t, w] of J([['-280,590 -210,620 -140,626', 22], ['-350,730 -250,756 -160,758', 25], ['-390,866 -270,890 -150,888', 27]], [['-210,510 -130,540 -30,540', 20], ['-270,610 -170,650 -50,656', 22], ['-330,726 -220,766 -100,770', 24], ['-400,850 -290,886 -160,890', 25], ['-440,970 -340,1000 -200,1000', 26]])) r('E', T(t, [w, w * .8, 2])) }) })
    ink(body, 6)
    bold(() => { r('S', head); r('S', H(B('-6,-10! -50,-110 -46,-200 -10,-262! 50,-210 72,-110 64,-6! 30,10'))); r('P', H(B('8,-50! -22,-110 -16,-180 0,-216! 30,-170 42,-100 40,-46!'))) }, 5)
    within(head, () => {
      r('B', H(B('-300,320! -250,336 -204,366 -190,410 -140,470! -170,540 -270,540 -340,440 -320,330!')))
      // bands around the cheek, streaks down the face
      for (const [t, w] of J([['140,70 80,76 34,60', 18], ['150,160 80,164 20,150', 20], ['150,250 80,250 -10,214', 21], ['130,340 50,330 -56,270', 21], ['80,430 0,400 -106,316', 21], ['-30,490 -60,440 -140,360', 19], ['-120,40 -84,56 -44,50', 16], ['-150,104 -128,116 -108,112', 15], ['-176,170 -140,190 -84,196', 17], ['-210,230 -170,250 -110,254', 17], ['-250,290 -210,306 -150,312', 16]], [['150,90 90,60 40,20', 20], ['160,180 90,160 36,120', 22], ['150,280 90,250 10,200', 22], ['120,380 40,340 -36,270', 22], ['50,450 -20,400 -90,310', 21], ['-60,480 -100,420 -150,350', 18], ['-90,20 -66,40 -36,44', 16], ['-140,80 -116,92 -96,92', 14], ['-176,160 -130,184 -70,200', 18], ['-206,220 -160,240 -110,250', 16], ['-240,280 -200,300 -146,306', 16]])) r('E', H(T(t, [w, w * .9, 2])))
    })
    ink(head, 6); bold(() => r('E', H(J(B('-26,-14! -10,-52 26,-66 60,-48 76,-8! 62,10 58,42! 40,24 30,20! 26,50 8,82! -2,50 -8,34! -22,48 -44,58! -36,26'), B('-16,-20! 10,-60 50,-60 76,-20! 60,4 30,10! 10,40 -30,64 -76,66! -56,40 -50,24! -70,30 -96,26! -60,10')))), 3)
    if (near) { gaze(-44, 128, 21); ink(O('-82,142 -70,100 -36,92 -4,118'), 9); ink(O('-72,160 -44,168 -16,156'), 4) } else { ink(H([...ARC(-44, 132, 21, -8, 188), ['Z']]), 2, true); ink(H(O('-86,146 -66,126 -30,122 0,136')), 9); ink(H(O('-80,116 -50,98 -16,108')), 5); ink(H(L('-80,142 -102,152')), 6); ink(H(L('-66,150 -84,168')), 6); ink(H(O('-60,176 -36,178 -14,166')), 4) }
    ink(H(O('-272,376 -248,364 -236,384 -248,402')), 7); ink(H(J(O('-290,436 -240,430 -204,436'), O('-290,440 -250,446 -200,424'))), 6)
  })
  zebra(1000, 330, .98, 2, -1, false); zebra(560, 490, 1.02, -4, 1, true)
  bold(() => { grass(70, 1512, 260, 5, 'G', 'M'); grass(1440, 1512, 250, 4, 'M', 'G') }, 2)
}),
scene('hippo', 'Hippo at Dusk', () => {
  bg('O'); r('S', E(1130, 470, 330)); r('Y', E(1130, 470, 230))
  pen(4, () => { r('P', B('-20,190! 120,150 260,170 380,150 520,196! 380,216 200,226 -20,230!')); r('P', B('860,130! 980,96 1100,110 1240,86 1380,126! 1240,150 1040,160')); r('P', B('20,390! 140,350 240,366 330,400! 200,420'))
    land('M', '-10,600 180,560 420,590 700,560 1000,590 1260,550 1510,590'); r('G', PUFF('-40,650 -40,540 90,500 200,560 230,650', 80)); r('G', PUFF('1290,650 1310,570 1420,520 1540,560 1540,650', 80)) })
  r('U', Q(-10, 640, 1520, 880)); 
  pen(5, () => { r('K', B('700,760! 760,736 830,744 876,770! 830,800 760,806')); ink(O('1270,730 1310,722 1352,732'), 5); ink(O('1282,900 1320,892 1366,902'), 5) })
  bold(() => {
    r('E', B('240,1110! 266,820 390,660 560,590 940,590 1110,660 1234,820 1260,1110!')); ink(O('330,860 350,780 410,710'), 5); ink(O('1170,860 1150,780 1090,710'), 5)
    at('head', 750, 0, 1, 0, () => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('E', B('150,470! 160,390 210,330 270,336 290,396 262,460 200,510!')); r('P', B('186,462! 196,404 228,370 256,384 256,424 224,470!')) })
      r('E', SYM('0,392 90,396 170,414 240,446 278,506 266,590! 256,660 280,740! 300,900 0,960'))
      r('O', SYM('0,960! 200,980 340,990 330,1080 200,1150 0,1160'))
      r('P', SYM('0,734! 60,748 120,712 196,704 268,734 350,790 398,884 396,980 352,1050 280,1072! 180,1036 90,1012 0,1006'))
    })
  }, 5)
  at('head', 750, 0, 1, 0, () => {
  // eyes under heavy lids
    pair('S', B('156,552! 180,506 216,492 250,508 268,546! 246,578 210,588 176,576')); gaze(212, 540, 25); gaze(-212, 540, 25); pairInk(O('146,560 172,504 214,484 254,500 276,548'), 9); pairInk(O('160,464 208,446 256,462'), 5); pairInk(O('170,604 212,616 250,600'), 4)
    // muzzle with its nostrils and mouth
    pair('E', B('80,800! 90,748 150,726 206,750 216,806! 180,838 120,836')); pairInk([...E(148, 790, 32, 19, -14)], 4, true)
    pair('S', B('194,1130! 186,1050 196,980 230,926! 258,980 268,1050 262,1130!')); pairInk(O('218,1056 216,1012 228,974'), 4); bold(() => r('E', SYM('0,1052! 90,1056 180,1080 260,1086 344,1056! 366,1110 340,1160 200,1190 0,1190!')), 3); ink(O('-60,1100 0,1110 60,1100'), 4); for (const [x, y] of [[70, 900], [120, 916], [90, 944], [180, 890], [300, 900], [320, 940]]) { dot(x, y, 6); dot(-x, y, 6) }
    pairInk(O('70,640 100,662 150,664'), 4); pairInk(O('50,680 90,700 140,698'), 4); ink(O('-40,500 0,512 40,500'), 4); ink(O('-54,540 0,554 54,540'), 4)
  })
  // an oxpecker on his crown
  perch(752, 394, .92, 4, 'U', 'Y', 'K', 'Y')
  // water over his chin
  r('K', B('-20,1070! 90,1056 200,1090 300,1080 380,1120 500,1150 620,1132 750,1154 880,1132 1000,1150 1120,1120 1200,1080 1300,1090 1410,1056 1520,1070! 1520,1220! 1380,1190 1200,1230 1000,1196 800,1236 600,1200 400,1236 200,1196 -20,1220!'), 8)
  r('U', B('-20,1360! 160,1330 360,1370 560,1330 760,1370 960,1330 1160,1370 1360,1330 1520,1360! 1520,1520! -20,1520!')); ink(O('930,1186 1010,1198 1090,1180'), 5); ink(O('620,1290 730,1306 840,1286'), 5); ink(O('1100,1280 1190,1296 1270,1280'), 5); ink(O('240,1290 330,1300 400,1284'), 5)
  const pad = (x, y, w, h, a) => { r('G', [['M', ...pol(0, 0, 1, a)]].concat(ARC(0, 0, 1, a, a + 325).slice(1)).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? y + q * h : x + q * w)]).concat([['L', x, y], ['Z']])); each(5, i => { const p = pol(0, 0, .8, a + 50 + i * 56), q = pol(0, 0, .25, a + 50 + i * 56); ink(L([[x + q[0] * w, y + q[1] * h], [x + p[0] * w, y + p[1] * h]]), 4) }) }
  const lotus = (x, y, k) => at('lotus', x, y, k, 0, () => { for (const [a, l, w, c] of [[-158, 130, 56, 'P'], [-22, 130, 56, 'P'], [-124, 150, 66, 'R'], [-56, 150, 66, 'R'], [-90, 160, 76, 'P'], [-142, 110, 58, 'P'], [-38, 110, 58, 'P'], [-108, 112, 60, 'R'], [-72, 112, 60, 'R'], [-90, 96, 60, 'Y']]) r(c, PET(0, 6, a, 0, l, w, .55)) })
  bold(() => { pad(340, 1400, 210, 66, -60); pad(1090, 1430, 230, 70, 200); pad(770, 1480, 130, 40, 20) }, 3); bold(() => { lotus(330, 1392, 1.05); lotus(1130, 1424, .9) }, 3)
  const reed = (x, t, y, h) => { at('stalk', 0, 0, 1, 0, () => r('G', T([[x, 1520], [(x + t) / 2 + 6, (1520 + y) / 2], [t, y - 20]], [18, 17, 16]))); r('B', RR(t - 24, y - h, 48, h, 22)); ink(L([[t, y - h], [t + 3, y - h - 46]]), 7) }
  bold(() => { reed(64, 66, 800, 170); reed(130, 176, 910, 150); reed(1440, 1424, 780, 170); for (const [x, h, l, w, c] of [[16, 520, -40, 70, 'M'], [140, 400, 70, 74, 'M'], [70, 330, -10, 74, 'G'], [1380, 420, -80, 74, 'G'], [1490, 560, -6, 74, 'M'], [1440, 340, 20, 74, 'M']]) r(c, BLADE(x, 1520, h, l, w)) }, 2)
}),
scene('rhino', 'Rhino and Oxpeckers', () => {
  bg('K'); r('Y', E(340, 440, 300))
  pen(4, () => { r('M', PUFF('470,190 520,130 620,120 690,160 650,210 520,216', 72)); land('M', '-10,960 200,890 480,950 760,880 1100,900'); land('G', '-10,1050 300,1020 700,1050 1100,1010') })
  pen(5, () => { acacia(170, 1080, 400, 'G', 'M') })
  land('Y', '-10,1190 400,1160 900,1190 1510,1150')
  // nape, hump over the shoulder, a dip, then the long back that leaves the page; the belly behind the foreleg does so too
  const body = B('900,470! 960,424 1030,382 1110,347 1200,326 1290,320 1380,328 1470,336 1560,332! 1560,1240! 1480,1244 1390,1216 1300,1160! 1240,1200 1080,1230 960,1216 850,1180 770,1120 720,1040 760,700')
  const head = B('930,440! 880,408 800,400 720,430 640,494 560,580 470,650 380,712 300,786 254,850 232,920 236,990 262,1040! 300,1086 360,1110 440,1110 540,1104 650,1090 760,1060 860,990 940,880 980,740 980,580')
  // foreleg: from the shoulder plate down over the elbow and knee to the broad foot with its three nails
  const leg = B('1100,351! 1170,332 1250,322! 1340,450 1410,640 1424,830 1412,980 1384,1090 1340,1170 1316,1236 1312,1300 1336,1370 1356,1436! 1310,1462 1080,1462 1014,1436! 1030,1370 1050,1300 1030,1240 1026,1170 1048,1080 1110,980 1190,820 1206,620 1170,450')
  bold(() => {
    r('E', B('760,460! 700,390 690,300 730,216! 792,270 818,350 820,450!'))
    const far = B('768,1080! 780,1160 806,1220 800,1270 806,1320 784,1370 766,1412! 800,1434 960,1436 1050,1420! 1060,1160 1080,1040!'); r('E', far); within(far, () => { ink(O('836,1250 890,1264 960,1256'), 5); ink(O('850,1288 900,1298 976,1290'), 5); ink(O('836,1346 890,1356 950,1350'), 4) }); for (const x of [822, 894, 964]) r('S', B(`${x - 32},1434! ${x - 27},1396 ${x},1382 ${x + 27},1396 ${x + 31},1434!`))
    r('E', body)
  }, 5)
  within(body, () => {
    // the plate of the shoulder, the flank behind it, the rolls of the neck
    r('E', B('1080,300! 1190,440 1240,620 1220,820 1140,980 1080,1250! 880,1240 840,1230! 1010,1000 1100,840 1124,650 1094,480 1030,330!'))
    r('E', B('940,390! 1030,520 1052,680 1016,850 904,1020 780,1160! 700,1060 900,860 930,700 910,540 890,450!'))
  })
  ink(O('1014,1436 1030,1370 1050,1300 1030,1240 1026,1170 1040,1100'), 16); ink(O('1412,980 1384,1090 1340,1170 1316,1236 1312,1300 1336,1370 1356,1436! 1310,1462 1080,1462 1014,1436'), 16); r('E', leg)
  ink(O('900,470! 960,424 1030,382 1110,347 1200,326 1290,320 1380,328 1470,336 1560,332'), 6)
  // a fold of the armor closes the leg at the elbow
  within(leg, () => at('foreleg', 0, 0, 1, 0, () => r('E', B('980,1080! 1080,1128 1190,1140 1290,1100 1370,1030 1440,930! 1500,1500! 960,1500!')))); ink(leg, 6)
  within(leg, () => { ink(O('1080,1216 1160,1230 1250,1218'), 5); ink(O('1110,1256 1180,1266 1262,1254'), 5); ink(O('1080,1298 1150,1306 1220,1300'), 5); ink(O('1084,1354 1170,1366 1270,1352'), 5); })
  for (const x of [1078, 1180, 1282]) r('S', B(`${x - 44},1459! ${x - 37},1412 ${x},1394 ${x + 37},1412 ${x + 43},1459!`))
  ink(O('1230,440 1290,640 1296,800'), 5); for (const t of ['1310,860 1296,920 1260,980', '1450,560 1476,680 1470,800', '1470,900 1466,980 1450,1060', '1130,560 1150,640 1146,720', '990,620 996,690 984,760', '1340,620 1350,700 1346,780', '1460,420 1490,440 1510,470']) ink(O(t), 4)
  bold(() => {
    r('E', head)
    r('E', B('830,196! 890,258 912,346 890,420 868,470 846,500 816,494 794,456 768,396 764,300'))
    r('S', B('466,662! 420,590 398,500 414,398! 456,470 526,526 620,530! 590,600 530,650')); r('S', B('262,850! 182,740 138,590 156,360! 210,500 300,600 440,672! 420,750 350,820'))
  }, 5)
  r('P', B('832,250! 868,304 878,366 862,420 846,452 826,444 800,384 798,306')); ink(O('800,470 822,478 850,462'), 5); ink(O('780,480 800,520 840,526 872,500'), 5)
  for (const t of ['226,780 300,760 376,664', '186,680 236,670 290,606', '164,570 194,560 222,520', '438,600 490,586 530,540', '418,520 440,512 456,480']) ink(O(t), 4)
  // the heavy skin of the head: a jowl that hangs from the ear to the jaw, a pad under the eye, rolls over the nose
  within(head, () => {
    ink(O('908,560 926,680 896,800 826,900 730,970'), 6); ink(O('880,610 890,700 864,800 800,880'), 5); ink(O('640,1040 740,1010 830,950'), 5)
  }); ink(O('540,812 600,836 660,826 700,800'), 5); ink(O('530,850 590,880 660,872 710,840'), 5); ink(O('560,910 610,924 660,914'), 4)
  ink(O('458,760 482,800 480,846'), 4); ink(O('500,734 524,768 530,804'), 4); ink(O('770,600 800,680 780,760'), 4); ink(O('600,960 640,950 680,930'), 4)
  // eye in its wrinkles, nostril, the pointed lip
  gaze(600, 730, 24); ink(O('556,740 578,698 622,694 650,730'), 9); ink(O('566,762 604,776 644,756'), 5); ink(O('540,680 590,656 646,672'), 5); ink(O('680,690 700,730 690,780'), 4); ink(O('712,670 738,726 728,790'), 4)
  ink(O('300,900 330,868 372,880 372,920 340,940'), 7);
  ink(O('262,1040 330,1010 410,1010 480,980'), 7); ink(O('480,980 498,960 494,934'), 5); ink(O('520,940 548,980 540,1020'), 4); ink(O('420,1060 500,1064 570,1046'), 4)
  for (const [x, y] of [[424, 870], [452, 896], [414, 920]]) dot(x, y, 5, 4)
  ink(O('700,520 740,540 780,530'), 4); ink(O('710,560 744,576 780,566'), 4)
  // one bird pecks at the hide of the back, the other looks for food in the grass
  at('bird', 1204, 324, 1.05, -7, () => {
    bold(() => {
      for (const x of [-20, 24]) ink([...O(`${x + 6},-46 ${x},-24 ${x - 2},2`), ...L(`${x - 24},8 ${x - 2},0 ${x + 20},8`)], 8)
      r('B', B('60,-138! 140,-146 220,-166! 236,-150! 160,-106 84,-76!')); r('B', B('-128,-120 -112,-156 -74,-164 -40,-150 0,-158 54,-154 96,-122 90,-82 48,-46 -4,-34 -56,-42 -92,-66 -116,-92'))
      r('O', B('-114,-92! -60,-100 0,-96 60,-100 100,-104! 90,-74 48,-46 -4,-34 -56,-42 -92,-66')); r('S', B('-40,-128! 0,-150 60,-146 150,-140! 110,-96 50,-76 -10,-88')); r('O', B('-126,-138! -160,-118 -180,-94! -148,-90 -114,-98!'))
    }, 3); gaze(-88, -130, 11); ink(O('-6,-116 34,-108 78,-116'), 4)
  }); perch(560, 1376, .84, 0, 'O', 'S', 'B', 'P'); ink(O('900,1482 980,1488 1050,1480'), 5); bold(() => { grass(70, 1512, 330, 5, 'G', 'M'); grass(316, 1516, 220, 5, 'M', 'G'); grass(620, 1524, 100, 5, 'G', 'M'); grass(1462, 1512, 250, 4, 'M', 'G') }, 2)
}),
scene('bearfishing', 'Salmon Run', () => {
  bg('K'); r('O', E(420, 330, 220), 4)
  pen(4, () => {
    const m = B('-20,560! 90,430 190,330 290,250 380,330 470,300 640,470 760,560 1100,560 1290,400 1400,300 1520,410! 1520,900! -20,900!'); r('L', m); within(m, () => { r('S', B('60,200! 660,200! 660,600! 540,450 440,376 390,420 330,360 270,410 200,370 130,430!')); r('S', B('1240,260! 1520,260! 1520,500! 1460,420 1400,460 1350,410 1290,450!')) }); ink(m, 4)
    r('M', PUFF('620,120 700,58 830,66 940,116 880,166 680,168', 78)); birds(120, 130, .8, 3)
  })
  pen(5, () => { for (const [x, y, h, c] of [[-300, 880, 250, 'M'], [36, 900, 500, 'G'], [1476, 900, 560, 'G'], [1310, 890, 360, 'M']]) spruceA(x, y, h, c); land('G', '-10,860 200,840 460,860 900,870 1510,840') })
  r('U', B('-20,940! 200,920 500,936 900,926 1520,920! 1520,1520! -20,1520!'), 5)
  // the bear stands to the elbows in the river: one foreleg in the water, the other raised over the leaping fish
  at('trunk', 0, 0, 1, 0, () => {
    const trunk = LOCKS('985,330! 1170,370! 1270,430^ 1348,514^ 1402,624^ 1430,740^ 1436,860^ 1424,980! 1402,1060 1412,1150! 668,1150! 676,1020^ 700,900! 660,600! 800,480!', .16, .04)
    bold(() => r('B', trunk), 5)
    within(trunk, () => at('standing', 0, 0, 1, 0, () => r('B', B('1130,330! 1200,700 1214,820 1208,920 1222,1030 1212,1160! 1520,1160! 1520,330!')))); ink(trunk, 6)
    at('bib', 985, 0, 1, 0, () => r('S', joinA(LOCKS('0,500! 260,720! 214,860^ 150,950^ 74,1010! 0,1060!', .24, .08, false), LOCKS('0,500! -260,720! -214,860^ -150,950^ -74,1010! 0,1060!', .24, .08, false))))
  })
  at('reach', 0, 0, 1, 0, () => {
    // shoulder, elbow, forearm and the paw that bends down at the wrist, in one line; the underside runs on into the flank
    for (const [x, y, a] of [[107, 612, 20], [156, 640, 14], [214, 650, 4], [268, 628, -8]]) ink(move(B('-16,-16! 16,-16! 17,12 6,50! -12,24'), { x, y, rot: a }), 2, true)
    const back = '790,462! 716,454^ 640,482^ 566,540! 520,556 470,520^ 400,466^ 330,430^', palm = '264,414! 196,420 128,470 88,540! 74,580 86,616 112,618 132,596! 130,634 152,658 178,650 188,622! 196,656 222,670 246,656 250,626! 264,646 290,640 298,612! 310,596 322,604 334,622! 380,690 450,764 530,812^ 610,850^ 700,900!'
    const reach = LOCKS(`${back} ${palm} 744,880 780,830 800,770!`, .16, .04)
    r('B', reach); ink(reach.slice(0, -5), 14)
    ink(O('132,596 138,566 156,546'), 6); ink(O('188,622 192,588 208,566'), 6); ink(O('250,626 248,592 258,568'), 6)
    ink(O('566,540 580,580 572,618'), 5)
  })
  strands([[260, 500, 150, .9], [400, 600, 40, 1], [640, 590, 110, 1.1], [620, 740, 60, 1.1], [1350, 690, 80, 1.1], [1310, 860, 96, 1.1], [1340, 1010, 90, .9]])
  at('head', 985, 545, 1.25, -5, () => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('B', B('84,-150! 92,-214 134,-252 184,-244 208,-200 194,-150 160,-104!')); r('S', B('112,-150! 122,-196 146,-218 172,-208 180,-180 168,-152 150,-120!')) })
      r('O', RUFF('0,-196! 70,-194 130,-170 166,-122 184,-70! 220,-26^ 246,44^ 244,116^ 212,180^ 158,224^ 92,248! 46,260 0,262!', .22, .07))
    }, 3.6)
    // brow, muzzle, closed mouth
    at('crown', 0, 0, 1, 0, () => within(RUFF('0,-196! 70,-194 130,-170 166,-122 184,-70! 220,-26^ 246,44^ 244,116^ 212,180^ 158,224^ 92,248! 46,260 0,262!', .22, .07), () => r('B', RUFF('0,-240! 260,-240! 260,-96! 190,-84! 150,-92^ 100,-110^ 50,-104^ 0,-44!', .3, .08)))); ink(O('0,-172 5,-146 0,-122'), 5); pairInk(O('36,-176 40,-152 34,-130'), 4)
    r('S', SYM('0,-58! 34,-52 58,-10 84,30 108,66 120,116 104,172 58,208 0,216')); r('B', SYM('0,2! 36,0 56,20 47,50 22,70 0,74!')); pairInk(O('43,28 31,32 25,46'), 5)
    ink(L('0,74 0,134'), 6); ink(O('-88,146 -56,164 -22,156 0,134 22,156 56,164 88,146'), 7); ink(O('-28,186 0,194 28,186'), 5); for (const [x, y] of [[50, 96], [78, 104], [64, 122]]) { dot(x, y, 4); dot(-x, y, 4) }
    // the eyes look down at the fish
    for (const s of [1, -1]) { gaze(s * 88, -36, 19, -.36, .2); at('lid', 0, 0, [s, 1], 0, () => { ink(O('58,-34 70,-58 92,-64 116,-46'), 7); ink(O('64,-14 84,-8 106,-16'), 4); ink(O('142,10 168,40 180,76'), 5) }) }
    strands([[-196, 110, 70, .8], [196, 110, 110, .8], [-150, 190, 50, .7], [150, 190, 130, .7]], 4)
  })
  // the river runs round him
  r('U', B('-20,1110! 90,1090 200,1116 330,1092 460,1120 600,1094 740,1124 880,1096 1010,1124 1140,1098 1280,1124 1400,1094 1520,1110! 1520,1520! -20,1520!'), 7)
  for (const [x, y, w] of [[1380, 1156, 90], [560, 1166, 70]]) ink(O([[x - w, y - 10], [x - w * .5, y + 8], [x + w * .3, y + 9], [x + w, y - 10]]), 5)
  // the great salmon in its leap, the water still falling from it
  const leap = draw => at('leap', 216, 950, [-.8, .8], -22, draw)
  // rings on the water, a crown of pointed jets behind the fish and one before it
  r('K', E(196, 1240, 316, 100), 5); at('tongue3', 196, 1200, 1, 0, () => r('M', E(0, 32, 256, 72), 5))
  bold(() => at('tongue', 196, 1200, 1, 0, () => { r('M', B('-190,20! -192,-80 -190,-160 -250,-250! -120,-214 -84,-130 -84,-10! 70,-10! 80,-110 126,-186 204,-222! 164,-160 166,-80 180,20!'), 6) }), 2)
  leap(() => salmonA(0, 0, 1.42, 38, 330, 'R', 'O', 3.6))
  leap(() => at('scales', 0, 0, 1.42, 38, () => { for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) ink(bendA(O(`${-40 + i * 26},${-34 + j * 26 + (i % 2) * 6} ${-28 + i * 26},${-22 + j * 26 + (i % 2) * 6} ${-40 + i * 26},${-10 + j * 26 + (i % 2) * 6}`), 330), 0) }))
  // where it broke the surface: rings, foam, tongues of water that curl over, drops

  bold(() => {
    at('tongue2', 196, 1200, 1, 0, () => r('K', B('-250,24! -250,-170! -190,-166 -150,-146 -112,-110 -106,-46! -98,-90 -102,-136 -130,-182! -60,-166 -20,-120 -10,-50! 8,-110 50,-150 116,-160! 84,-126 76,-90 84,-44! 110,-96 160,-124 236,-112! 198,-84 184,-44 192,-6! 226,-14 252,14 226,40! 206,64 160,68 132,50! 104,76 44,80 14,56! -20,78 -80,76 -110,52'), 6))
  }, 2)
  for (const [x, y, a, k] of [[34, 926, -14, 1], [452, 1010, 24, 1], [90, 830, -8, .8]]) r('K', PET(x, y, a - 90, -10, 56 * k, 40 * k, .3), 5)
  // stones in front with the current parting on them; the back of another salmon
  // this one swims by under the clear water, whole from nose to tail
  const swim = B('524,1294! 556,1250 620,1222 710,1208 800,1218 900,1244 980,1250 1046,1236! 1076,1284! 1010,1302 920,1332 820,1362 710,1370 620,1356 560,1332 528,1318!')
  bold(() => { at('belfin', 0, 0, 1, 0, () => { r('R', B('700,1352! 716,1400 776,1424! 776,1386 800,1352!')); r('R', B('880,1330! 904,1372 956,1386! 950,1350 956,1306!')) }); r('O', E(760, 1300, 9)); r('R', B('700,1240! 740,1176 850,1160! 826,1196 864,1260!')); r('R', B('1036,1240! 1068,1200 1070,1150! 1106,1174 1142,1184! 1186,1178 1240,1190! 1192,1226 1144,1282 1078,1296!')); at('swim', 0, 0, 1, 0, () => r('O', swim)) }, 3)
  within(swim, () => at('snout', 0, 0, 1, 0, () => r('R', B('440,1200! 664,1200! 690,1246 690,1300 660,1390! 440,1390!')))); ink(swim, 6)
  gaze(604, 1262, 13); ink(O('544,1304 570,1300 596,1308'), 5)
  for (const [x, y] of [[730, 1296], [760, 1262], [800, 1290], [850, 1270], [900, 1300], [950, 1292]]) dot(x, y, 5, 4)
  r('U', B('-20,1440! 160,1420 360,1462 560,1442 760,1468 960,1444 1160,1462 1360,1420 1520,1440! 1520,1520! -20,1520!'), 7)
  for (const q of ['420,1390 470,1398 520,1390', '1010,1392 1060,1400 1110,1392']) ink(O(q), 5)
  const rock = (top, face, lines) => { r('L', B(face)); r('S', B(top)); for (const l of lines) ink(O(l), 5) }
  bold(() => {
    rock('-20,1276! 60,1268 160,1290! 220,1330 250,1370! 170,1396 90,1384! 40,1404 -20,1398!', '-20,1276! 60,1268 160,1290! 220,1330 250,1370! 290,1440 300,1540! -20,1540!', ['170,1396 190,1440 180,1490', '90,1384 80,1430 96,1480'])
    rock('1190,1350! 1260,1280 1370,1250! 1450,1262 1520,1290! 1520,1360! 1430,1376 1330,1350! 1260,1376!', '1190,1350! 1260,1280 1370,1250! 1450,1262 1520,1290! 1520,1540! 1160,1540! 1170,1420', ['1260,1376 1250,1430 1266,1480', '1330,1350 1350,1410 1340,1470', '1430,1376 1440,1430 1430,1480'])
  }, 3)

}),
scene('polarbears', 'Northern Lights Bears', () => {
  bg('U')
  // two curtains of light, each with folds
  const veil = (cs, top, dy, cut) => { const p = nums(top), f = u => along(p, u).p; cut.slice(1).forEach((b, i) => { const a = cut[i], q = Array.from({ length: 5 }, (_, k) => a + (b - a) * k / 4), h = u => dy * (1 + .22 * Math.sin(u * 19)); const lo = q.map(u => { const [x, y] = f(u); return [x + 46, y + h(u)] }).reverse(), hi = q.map(f), side = (m, n, s) => ['C', m[0] - 26 * s, m[1] + (n[1] - m[1]) * .35, n[0] + 26 * s, n[1] - (n[1] - m[1]) * .35, ...n]
    r(cs[i % cs.length], [...curve(hi), side(hi[4], lo[0], 1), ...curve(lo).slice(1), side(lo[4], hi[0], -1), ['Z']]) }) }
  pen(5, () => { veil(['L', 'P'], '-120,470 60,400 260,430 460,500 700,440 900,330 1160,270 1360,350 1560,340', 170, [0, .16, .3, .44, .53, .66, .9, 1]); veil(['M', 'G'], '-120,110 80,30 330,40 560,136 800,136 1020,62 1260,40 1560,100', 140, [0, .15, .28, .4, .54, .66, .8, 1]) })
  pen(4, () => { for (const [x, y, q] of [[660, 76, 42], [1450, 284, 38], [70, 292, 38], [800, 62, 30]]) star(x, y, q, 'Y') })
  pen(4, () => { const m = B('-20,860! 100,720 200,640 300,730 420,800 700,860 1040,740 1240,560 1340,640 1430,580 1520,700! 1520,1060! -20,1060!'); r('L', m); within(m, () => { r('K', B('40,560! 360,560! 340,760! 270,730 220,780 160,740 80,790!')); r('K', B('1100,500! 1520,500! 1520,700! 1440,690 1390,730 1320,690 1250,740 1160,710!')) }) })
  land('K', '-10,1010 300,970 800,1010 1200,960 1510,1000')
  at('bears', 0, -84, 1, 0, () => {
  // the cub stands behind her and leans over her back: its rump shows beyond her, both arms hang down her side
  const cubby = smB('1000,700! 1100,600 1220,556 1330,590 1410,680 1440,790 1430,900 1380,1000! 1000,1050!')
  const mother = smB('400,720! 560,600 740,650 940,790 1100,850 1250,872 1376,912 1438,1030 1456,1180 1450,1300! 1100,1320 500,1320 260,1310! 196,1220 190,1080 236,960 340,900!')
  bold(() => r('M', cubby), 5); ink(['1262,612 1290,620 1312,638', '1330,650 1356,674 1372,702', '1290,664 1314,684 1330,708'].flatMap(O), 5)
  bold(() => r('S', mother), 5)
  // its hind leg hangs down over her back
  bold(() => { at('cubleg', 0, 0, 1, 0, () => r('M', smB('1306,930! 1262,880 1262,812 1306,756 1376,738 1424,742! 1444,800 1440,870 1428,930!'))); at('cubfoot', 1376, 956, .7, -4, () => { r('M', PAW); ink(O('0,2 -4,-30 -2,-58'), 5); pairInk(O('52,0 52,-28 44,-50'), 5) }) }, 4); ink(['1400,770 1412,800 1414,830', '1364,784 1374,812 1376,840', '1300,818 1290,848 1292,876'].flatMap(O), 5)
  pen(6, () => r('M', B('-20,1330! 100,1290 240,1290 420,1282 560,1290 760,1286 960,1292 1100,1300 1300,1300 1430,1310 1520,1300! 1520,1500! -20,1500!')))
  // haunch, and the long hind foot lying forward from it
  bold(() => {
    // the sole lies flat with the heel under the rump; the haunch rests on it
    at('hindfoot', 0, 0, 1, 0, () => r('S', smB('1130,1266! 1084,1284 1066,1318 1078,1350 1110,1364! 1200,1358 1290,1364 1366,1352 1410,1312 1404,1262 1360,1210!')))
    // knee in front, shin folded back under the thigh, the ankle above the heel
    r('S', smB('1126,1288! 1060,1262 1004,1210 994,1146 1034,1086 1120,1050 1230,1040 1350,1064 1440,1130 1478,1240! 1466,1290 1404,1300! 1350,1262 1290,1262 1230,1276!'))
  }, 4)
  for (const [x, y] of [[1112, 1362], [1158, 1358], [1204, 1356]]) ink(soB(`${x},${y} ${x - 10},${y - 24} ${x - 2},${y - 46}`), 5)
  ink(soB('1084,1206 1160,1192 1240,1204 1300,1232'), 5) // the fold between thigh and shin
  ink(['1070,1110 1110,1086 1154,1076', '1100,1140 1134,1120 1172,1112', '1300,1090 1342,1108 1374,1138', '1290,1130 1324,1146 1350,1170', '1384,1176 1402,1204 1410,1234'].flatMap(O), 5)
  // the paws of the cub, hooked over her back beside its chin
  bold(() => { paw(976, 884, .74, 'M', 6); paw(1216, 900, .74, 'M', -4) }, 4)
  const small = syB('0,-160 78,-150 138,-104 168,-30 170,50 144,118 90,162 0,178')
  bold(() => at('cub', 1100, 640, 1, 7, () => {
    for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('M', smB('74,-118! 84,-176 124,-198 164,-174 170,-124 142,-80!')); r('P', smB('96,-124! 104,-160 128,-174 150,-154 148,-120 132,-96!')) })
    r('M', small)
  }), 5)
  at('cub', 1100, 640, 1, 7, () => {
    r('S', syB('0,-4 44,4 82,38 86,86 54,128 0,138')); r('E', syB('0,6 34,8 46,28 24,50 0,56')); ink(L('0,56 0,84'), 6); ink(soB('-46,90 -24,104 0,84 24,104 46,90'), 6)
    gaze(74, -36, 19); gaze(-74, -36, 19); pairInk(soB('48,-70 72,-84 98,-70'), 5); ink(O('0,-132 4,-110 0,-92'), 4)
    pairInk(['150,24 150,50 140,74', '124,50 122,74 112,96', '104,112 94,130 78,142'].flatMap(O), 4)
  })
  // her fore legs: from the shoulders beside the chin down to both paws, the chest between them
  bold(() => {
    for (const s of [1, -1]) at('leg', 540, 0, [s, 1], 0, () => r('S', smB('116,1310! 110,1230 90,1130 60,1000! 226,868! 350,960 392,1080 374,1190 346,1250 336,1310!')))
    paw(772, 1330, 1.36, 'S', -3); paw(308, 1330, 1.36, 'S', 3)
  }, 5)
  ink(['206,1000 190,1040 186,1084', '246,1010 230,1050 226,1092', '872,1000 890,1040 894,1084', '832,1010 850,1050 854,1092', '490,1010 504,1050 526,1080', '590,1010 576,1050 556,1080', '494,1120 508,1154 528,1180', '588,1120 574,1154 554,1180'].flatMap(O), 5)
  bold(() => at('head', 540, 720, 1.42, -3, () => {
    for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('S', smB('70,-150! 76,-188 100,-206 130,-198 142,-170 124,-134 100,-108!')); r('P', smB('90,-148! 94,-174 108,-184 122,-174 124,-148 114,-122!')) })
    r('S', RUFF('0,-180! 42,-178 82,-160 110,-126 128,-80 144,-30 160,16! 178,70^ 174,124^ 148,170^ 104,206! 54,224 0,228!', .2, .06))
  }), 5)
  at('head', 540, 720, 1.42, -3, () => {
    r('S', syB('0,-84 26,-76 38,-34 52,14 74,58 92,98 92,138 74,172 42,192 0,198')); r('E', syB('0,22 34,26 48,42 40,68 20,84 0,88')); pairInk(soB('38,46 28,50 22,62'), 5)
    ink(L('0,88 0,122'), 6); ink(soB('-64,128 -40,148 0,122 40,148 64,128'), 7); ink(soB('-24,172 0,178 24,172'), 5); for (const [x, y] of [[40, 98], [62, 102], [52, 116]]) { dot(x, y, 4); dot(-x, y, 4) }
    gaze(74, -48, 15); gaze(-74, -48, 15); pairInk(soB('50,-38 58,-64 80,-72 102,-54'), 8); pairInk(soB('56,-88 76,-98 98,-88'), 4); ink(O('0,-152 4,-132 0,-112'), 4); pairInk(O('24,-148 26,-130 20,-112'), 4)
    pairInk(['118,-10 130,20 138,50', '146,56 148,84 142,110', '118,66 124,92 120,118', '126,132 116,154 100,170'].flatMap(O), 4)
  })
  ink(['1040,970 1082,974 1124,986', '1010,1006 1050,1008 1090,1018', '906,930 944,942 980,962', '968,1040 978,1076 978,1110', '1180,980 1214,984 1248,994'].flatMap(O), 5)
  })
  // the edge of the ice: a thick broken shelf over the dark water, floes adrift
  r('U', Q(-10, 1370, 1520, 150))
  bold(() => {
    const p = nums('-20,1322 110,1310 170,1342 350,1336 440,1304 660,1314 730,1348 860,1340 950,1308 1190,1316 1260,1346 1390,1334 1520,1300'), h = [70, 54, 80, 58, 72, 50, 78, 60, 52, 76, 58, 74, 60]
    each(p.length - 1, i => { const [x, y] = p[i], [u, v] = p[i + 1]; r(i % 2 ? 'L' : 'K', P([[x, y], [u, v], [u, v + h[i + 1]], [(x + u) / 2 + 12, (y + v) / 2 + 62 + (i % 3) * 16], [x, y + h[i]]])) })
  }, 3)
  bold(() => { for (const [x, y, k] of [[470, 1440, 1], [936, 1440, [-1.1, 1]]]) at('floe', x, y, k, 0, () => { r('K', P('-120,0 -120,30 -60,44 30,40 110,30 124,-2')); r('M', P('-120,0 -86,-20 -10,-26 80,-20 124,-2 40,12 -50,14')) }) }, 2)
  for (const [x, y, w] of [[690, 1462, 70], [260, 1470, 70], [1370, 1456, 70], [90, 1440, 60], [1170, 1474, 50]]) ink(O([[x - w, y], [x - w * .4, y + 10], [x + w * .3, y + 8], [x + w, y - 4]]), 4)
}),
scene('wolf', 'Song of the Wolf', () => {
  bg('U'); pen(5, () => { r('S', E(850, 480, 600)); r('Y', E(850, 480, 510)); for (const [x, y, q] of [[690, 200, 56], [1130, 760, 70], [1266, 410, 36], [850, 90, 32]]) r('S', E(x, y, q, q * .92)) })
  pen(4, () => { for (const [x, y, q] of [[110, 130, 46], [1410, 110, 40], [110, 640, 38], [1440, 860, 34]]) star(x, y, q); land('M', '-10,1080 150,960 300,1050 470,930 900,1080 1080,1000 1200,930 1360,1050 1510,950') })
  pen(5, () => { spruceA(1486, 1540, 640, 'G') })
  // the neck rises from the shoulders to the lifted head: back on the left, throat and chest on the right
  const coat = joinA(LOCKS('900,740^ 985,850^ 1050,980^ 1100,1120^ 1130,1270^ 1136,1420^ 1120,1560!', .2, .06, false), LOCKS('400,560! 252,640^ 205,770^ 165,905^ 125,1050^ 75,1200^ -14,1350^ -80,1560!', .2, .06, false))
  bold(() => r('E', coat), 5)
  within(coat, () => {
    // three thick layers of fur over a calm back, their tips meeting on the breast
    const layer = (c, right, left) => r(c, joinA(LOCKS(right, .3, .1, false), LOCKS(left, .3, .1, false)))
    r('L', Q(-60, 400, 1300, 1240)); r('L', Q(-60, 400, 40, 40))
    layer('S', '700,500! 1300,900! 1190,1230^ 1090,1350^ 960,1430^ 830,1500! 770,1530 730,1600!', '700,500! 60,900! 150,1250^ 260,1370^ 390,1450^ 560,1500^ 660,1530! 700,1550 730,1600!')
    layer('E', '700,500! 1260,700! 1090,960^ 1010,1090^ 890,1190^ 760,1260! 700,1290 660,1350!', '700,500! -40,700! 70,1010^ 160,1130^ 280,1220^ 430,1270^ 560,1290! 620,1310 660,1350!')
    layer('L', '700,500! 880,760! 938,866! 870,955^ 770,1030! 700,1060 650,1110!', '700,500! 60,600! 170,850^ 250,950^ 370,1020^ 510,1050! 600,1070 650,1110!')
    ink(['230,700 236,780 270,850', '330,800 350,880 400,950', '520,940 560,1000 620,1050', '880,780 870,840 836,900', '170,980 200,1050 250,1110', '330,1090 380,1150 450,1200', '560,1150 590,1210 640,1260', '760,1120 740,1180 700,1230', '900,1020 880,1080 830,1140', '1010,920 1000,980 966,1040', '200,1230 250,1290 310,1340', '450,1350 500,1400 570,1440', '640,1400 670,1450 710,1490', '800,1360 790,1420 760,1470', '950,1250 930,1320 890,1370', '1060,1140 1050,1210 1020,1270', '80,1300 110,1370 160,1430', '270,1440 310,1470 360,1490', '1060,1410 1050,1450 1030,1490'].flatMap(O), 5)
  })
  ink(coat, 6)
  at('head', 700, 580, 1.62, -34, () => {
    // eye at 0,0, looking to the right; the head is thrown back as a whole
    const upper = joinA(O('-110,-128! -40,-130 20,-108 70,-80 130,-68 200,-66 262,-72 304,-68 332,-44 338,-10 324,24 300,50! 262,64 230,62 180,62 112,74 60,84! 72,112 86,136 106,154'), LOCKS('-110,-128^ -190,-84^ -232,-10^ -240,70^ -206,146^ -140,200^ -60,218^ 30,204^ 106,154!', .28, .08, false))
    bold(() => {
      r('B', B('0,-100! -6,-190 -40,-280 -104,-356! -138,-296 -152,-236 -110,-110!')); ink(O('-34,-150 -46,-212 -70,-270'), 5)
      // the open mouth: dark gums behind, the tongue, the teeth growing out of both jaws behind the lips
      at('maw', 0, 0, 1, 0, () => { r('B', B('50,70! 120,50 286,50! 266,82 260,104 268,144! 150,150 60,110!')); r('R', B('92,126! 116,98 150,92 188,102 206,128! 170,150 120,146!')) }); ink(O('122,126 154,120 186,126'), 4)
      at('fang', 0, 0, 1, 0, () => { r('S', B('212,150! 222,108 242,78! 248,108 252,150!')); r('S', B('164,50! 172,84 186,112! 204,86 212,50!')) })
      r('S', B('40,80! 96,120 150,136 206,136! 232,132 252,122 272,116! 288,120 291,134 281,147 280,160 264,177 236,184 180,184 130,190 60,200!'))
      r('B', E(-20, 40, 9)) // hidden in the head, so that the ids after it do not move
    }, 4)
    r('R', E(-20, 40, 9)); ink(O('124,154 190,158 232,152 258,149'), 5)
    bold(() => r('E', upper), 4)
    within(upper, () => {
      r('S', [...O('350,24! 300,14 262,8 200,10 130,28 70,44 10,52 -40,50').concat(LOCKS('-40,50^ -60,110^ -110,140^ -120,190^ -150,260!', .3, .1, false).slice(1)), ['L', 330, 260], ['Z']])
      r('L', LOCKS('300,-90! 230,-34 150,-34 80,-46 34,-52 10,-72! -20,-86 -60,-90^ -110,-80^ -170,-110^ -240,-130! -240,-180 300,-180!', .3, .08))
      r('B', B('266,-90! 264,-44 280,-12 312,4! 360,4 360,-90!'))
    })
    ink(upper, 6); ink(O('302,-36 316,-30 314,-14'), 5)
  
    // the closed eye, slanting to the nose
    ink(O('-34,2 -8,14 18,12 42,-6'), 10); ink(L('-34,2 -50,-6'), 6); ink(L('-16,13 -26,26'), 5); ink(L('4,15 0,30'), 5); ink(O('-30,-22 0,-34 34,-26'), 5); ink(O('48,8 62,20 66,34'), 4)
    for (const [x, y] of [[196, 30], [228, 26], [214, 42], [178, 44]]) dot(x, y, 4)
    strands([[-130, 30, 138, .8], [-160, 110, 118, .8], [-10, 100, 128, .8], [10, 160, 112, .6]], 4)
    // the near ear, its foot under the fur of the crown
    const ear = joinA(O('-72,-96! -92,-186 -150,-262 -240,-300! -262,-220 -250,-130 -206,-30'), LOCKS('-72,-96^ -104,-68^ -138,-44^ -172,-22^ -206,-30!', .34, 0, false))
    bold(() => r('E', ear), 4); r('S', B('-104,-112! -122,-176 -164,-226 -220,-262! -232,-200 -220,-130 -196,-80! -180,-120 -166,-140! -156,-110 -148,-92! -138,-120 -126,-134!'))
  })
  bold(() => { grass(1400, 1512, 220, 5, 'Y', 'S') }, 2)
}),
scene('stag', 'Forest Stag', () => at('v2', 0, 0, 1, 0, () => {
  bg('K'); r('Y', E(520, 470, 330)); pen(4, () => { land('Y', '-10,1010 300,960 700,930 1100,950 1510,1000') })
  // bark: one line on the far trunks, long cracks on the middle ones, plates on the near
  const trunk = (x, w, c, kind, y) => at('bole', x, 0, 1, 0, () => { const t = B(`${-w * .5},-30! ${-w * .44},400 ${-w * .54},800 ${-w * .7},${y - 60} ${-w * 1.05},${y}! ${-w * .3},${y + 16} ${w * .3},${y + 16} ${w * 1.1},${y}! ${w * .72},${y - 70} ${w * .56},800 ${w * .42},400 ${w * .52},-30!`); r(c, t)
    within(t, () => {
      if (kind === 0) ink(O(`${w * .12},300 ${w * .2},420 ${w * .08},550`), 4)
      if (kind === 1) for (const [u, v, l] of [[-.2, -20, 330], [.16, 90, 380], [-.22, 420, 260], [.02, 560, 330], [.24, 620, 260], [-.26, 800, 300]]) { ink(O([[u * w, v], [u * w + 8, v + l * .4], [u * w - 6, v + l]]), 4); ink(O([[u * w + 7, v + l * .45], [u * w + 22, v + l * .6], [u * w + 20, v + l * .76]]), 4) }
      // the cracks end before the edges of the trunk and before the leaves in front of it
      if (kind === 2) short(t, () => { for (const [u, v, l] of [[-.32, -20, 300], [-.06, 60, 420], [.2, -20, 260], [.22, 290, 270], [-.28, 420, 320], [.06, 560, 300], [-.1, 760, 190], [.26, 640, 280]]) { ink(O([[u * w, v], [u * w + 11, v + l * .35], [u * w - 3, v + l * .7], [u * w + 6, v + l]]), 5); ink(O([[u * w + 10, v + l * .45], [u * w + 30, v + l * .56], [u * w + 30, v + l * .7]]), 4) } }, 22)
    }) })
  pen(4, () => { trunk(920, 74, 'M', 0, 890) }); pen(5, () => { trunk(1188, 124, 'E', 1, 1150) }); land('G', '-10,1190 300,1150 700,1144 1040,1092 1210,1088 1510,1130')
  // the two near trunks stand closer than the stag: their feet lie below the edge of the page
  trunk(30, 190, 'B', 2, 1720); trunk(1476, 190, 'B', 2, 1720)
  // he stands side on and turns his face to us: neck, back, rump and the two near legs are one outline
  at('deer', 40, 66, 1, 0, () => {
    const hoof = (x, y, k = 1) => at('hoof', x, y, k, 0, () => { r('E', B('-29,-12! -38,16 -56,50! 32,50! 29,-12!')); ink(O('-12,50 -14,32 -8,16'), 5) })
    bold(() => {
      hoof(440, 1268, .94); hoof(966, 1268, .94)
      r('B', smB('500,820! 440,920 424,1000 426,1070 416,1130 414,1200 406,1240 412,1272! 468,1272! 472,1236 466,1200 474,1130 486,1070 512,1000 580,900!'))
      r('B', smB('900,840! 896,920 926,976 954,1036 946,1130 940,1200 930,1240 938,1272! 994,1272! 998,1236 994,1200 1004,1120 1024,1050 1040,990 1080,920!'))
    }, 4)
    // one outline: neck, withers, back, croup, buttock, hock and hind leg, flank, belly, elbow and foreleg, chest
    const body = smB('560,440! 592,530 660,598 760,630 880,638 980,622 1064,630 1124,676 1154,750 1156,830 1130,920 1112,980 1134,1046 1124,1130 1112,1200 1122,1262 1116,1312! 1058,1312! 1052,1262 1062,1200 1062,1130 1056,1070 1030,1010 980,962 938,900! 890,936 800,962 720,966 656,952! 640,1010 626,1080 612,1140 604,1210 614,1262 610,1312! 552,1312! 546,1262 556,1210 552,1140 540,1080 524,1000 500,930^24 446,866^24 408,786^26 386,690^26 384,600 440,470!')
    bold(() => { hoof(582, 1308); hoof(1088, 1308); r('O', body) }, 6)
    within(body, () => {
      at('under', 0, 0, 1, 0, () => r('S', LOCKS('656,952! 690,908! 740,904^ 800,910^ 860,898^ 922,866! 938,900! 960,1000! 800,1040! 640,1010!', -.2, .04)))
      at('rump', 0, 0, 1, 0, () => r('S', LOCKS('1100,570! 1086,616^ 1058,668^ 1046,726^ 1054,784^ 1078,836^ 1116,880^ 1170,906! 1240,900! 1260,600!', -.22, .04)))
      at('ruff', 0, 0, 1, 0, () => r('B', LOCKS('640,420! 606,540! 650,640^ 664,730^ 644,820^ 604,900^ 540,950^ 440,930! 300,900! 300,400!', .3, .1)))
    })
    ink(body, 6)
    at('dapple', 0, 0, 1, 0, () => { for (const [x, y, k, a] of [[742, 688, 1, 16], [822, 704, .9, 6], [900, 698, 1.05, -4], [980, 690, .95, -10], [786, 762, .85, 12], [868, 772, .95, 0], [950, 750, .85, -8]]) r('S', E(x, y, 27 * k, 20 * k, a), 5) })
    // the short tail hangs from the end of the spine over the light rump
    bold(() => at('scut', 0, 0, 1, 0, () => r('B', smB('1086,636! 1124,646 1154,674 1166,712 1156,758! 1134,736 1116,712 1104,684!'))), 3)
    // the haunch and the shoulder rise from the contour of the legs and fade out in the coat
    ink(soB('938,900 922,866 924,828 940,798'), 6); ink(soB('656,952 690,910 706,858 700,800'), 6)
    ink(O('1000,800 996,840 1010,880'), 4); ink(O('1030,830 1028,866 1044,900'), 4); ink(O('980,880 994,912 1016,936'), 4); ink(O('1064,930 1084,970 1090,1010'), 4)
    ink(O('730,826 764,842 800,844'), 4); ink(O('826,830 858,838 892,830'), 4); ink(O('748,872 780,882 808,882'), 4)
    ink(O('566,1090 584,1100 604,1092'), 5); ink(O('1078,1056 1096,1072 1100,1096'), 5)
    for (const t of ['440,640 446,690 466,730', '520,650 520,710 534,760', '590,620 596,670 612,710', '470,780 484,820 510,850', '560,790 562,830 576,866', '428,560 426,590 432,620']) ink(O(t), 5)
    at('face', 476, 400, .7, 0, () => {
      bold(() => {
        for (const s of [1, -1]) at('horn', 0, -10, [s * 1.02, .93], 0, () => { r('S', B('76,-116! 110,-180 180,-210 270,-226 360,-280 424,-370 446,-470 414,-580! 398,-490 372,-410 330,-356! 342,-440 324,-530 276,-606! 276,-520 280,-420 254,-320! 232,-400 204,-480 148,-548! 164,-450 180,-370 170,-276! 136,-262 112,-250 98,-240! 102,-300 86,-370 44,-420! 52,-340 44,-260 26,-190 22,-116!')); ink(O('62,-150 90,-206 170,-242 260,-268 330,-312'), 4); ink(O('372,-340 404,-420 412,-490'), 4) })
        for (const s of [1, -1]) at('lug', 0, 0, [s, 1], 0, () => { r('O', B('104,-70! 170,-140 270,-160 356,-130! 320,-60 240,-10 130,0!')); r('S', B('150,-58! 200,-104 260,-122 316,-116! 280,-72 220,-40 160,-30!')) })
        r('O', SYM('0,-140! 66,-148 122,-116 146,-54 142,10 112,84 82,146 76,200 58,256 0,282'))
      }, 7)
      r('B', SYM('0,-140! 34,-138 56,-116 52,-76 38,-30 34,20 24,86 0,112!')); ink(O('0,-116 4,-76 0,-36'), 4); pairInk(O('24,-114 27,-86 20,-58'), 4)
      gaze(90, -10, 27); gaze(-90, -10, 27); pairInk(O('66,-56 90,-70 122,-58'), 9)
      r('S', SYM('0,136! 48,140 78,160 76,200 58,256 0,282')); r('E', SYM('0,126! 48,124 74,146 64,178 32,196 0,204!')); pairInk(B('26,172! 42,156 57,166 50,182! 46,172 38,170!'), 2, true); ink(O('0,166 0,180 0,196'), 4); ink(O('-28,226 0,238 28,226'), 6)
      pairInk(O('98,60 90,90 80,112'), 4)
    })
  })
  // leafy shoots: the stem runs out under the last leaf; the leaves are largest in the lower third
  const leafy = (c, x, y, a, l, w, b) => { r(c, LEAF(x, y, a, l, w, b)); ink(move(O([[l * .2, b * .04], [l * .5, b * .25], [l * .74, b * .55]]), { x, y, rot: a }), 4) }
  const shoot = (x, y, l, b, s, list) => at('shoot', x, y, [s, 1], 0, () => {
    const t = [[0, 0], [b * .1, -l * .36], [b * .42, -l * .72], [b, -l]]; at('shootstem', 0, 0, 1, 0, () => r('M', T(t, [17, 16, 15, 14], 0, 1, false)))
    for (const [u, side, k] of list) { const { p, t: v } = along(t, u); leafy('M', p[0], p[1], Math.atan2(v[1], v[0]) * 180 / Math.PI + side * 58, k * l * .42, Math.max(64, k * l * .19), side * 12) }
    const { p, t: v } = along(t, .97); leafy('M', p[0], p[1], Math.atan2(v[1], v[0]) * 180 / Math.PI, Math.max(108, l * .32), Math.max(62, l * .15), 8)
  })
  bold(() => { shoot(298, 1530, 380, -20, 1, [[.24, 1, .8], [.3, -1, .95], [.46, 1, .9], [.54, -1, .9], [.7, 1, .74], [.77, -1, .66]]); shoot(1262, 1534, 250, 10, 1, [[.34, 1, .86], [.42, -1, .9], [.66, 1, .8], [.74, -1, .8]]) }, 2)
  const cap = (x, y, k, a = 0) => at('toadstool', x, y, k, a, () => { r('S', B('-30,0! -22,-60 -26,-110! 26,-110! 22,-60 36,0! 0,10')); r('S', B('-86,-96! 0,-124 86,-96! 0,-76')); r('R', B('-104,-92! -92,-160 -40,-206 30,-208 88,-164 104,-92! 60,-108 0,-114 -60,-108')); r('Y', E(-42, -146, 21, 19)); r('Y', E(24, -162, 26, 23)) })
  bold(() => { cap(860, 1526, .77, 6); cap(772, 1514, .8, -5) }, 3)
})),
scene('moose', 'Moose in the Shallows', () => at('v2', 0, 0, 1, 0, () => {
  bg('Y'); r('O', E(1200, 300, 180))
  pen(4, () => { land('L', '-10,830 130,700 250,750 440,630 600,770 1000,760 1130,660 1270,770 1390,690 1510,800'); land('M', '-10,950 300,910 800,940 1200,915 1510,890') })
  pen(5, () => { spruceA(4, 1060, 330, 'M'); spruceA(1500, 1060, 480, 'G') })
  r('K', Q(-10, 1050, 1520, 470))
  // he wades to the left: hump, back, rump, belly and the two near legs are one outline; the water ends each leg in a ring
  const ring = (x, y) => { r('M', E(x, y, 104, 27), 5); ink(O([[x - 94, y + 32], [x - 46, y + 43], [x + 10, y + 45], [x + 64, y + 40]]), 5) }
  const sock = (x, y) => at('sock', 0, 0, 1, 0, () => r('S', smB(`${x - 90},${y - 8}! ${x},${y + 8} ${x + 90},${y - 8}! ${x + 90},1400! ${x - 90},1400!`)))
  at('far', 0, 0, 1, 0, () => { for (const [x, t] of [[446, '486,730! 448,820 434,900 426,970 408,1010 404,1046 418,1078 416,1130 412,1202! 446,1212 482,1202! 484,1130 490,1078 506,1046 506,1006 520,950 560,890 620,800!'], [1010, '920,740! 936,840 974,910 1004,966 1000,1020 982,1070 978,1130 974,1202! 1010,1212 1046,1202! 1050,1130 1060,1078 1090,1036 1104,996 1096,966 1122,936 1190,920 1180,800!']]) { ring(x, 1208); const s = smB(t); bold(() => r('B', s), 4); within(s, () => sock(x, 1084)); ink(s, 6) } })
  const body = smB('520,500! 590,440 660,384^20 740,364^24 820,388^22 890,424 1000,440 1130,446 1236,484 1300,560 1322,660 1312,760 1290,840 1278,906 1302,966 1304,1004 1282,1050 1266,1110 1262,1180 1264,1258! 1226,1269 1188,1258! 1188,1180 1186,1110 1196,1056 1198,1004 1170,940 1116,870 1060,806 960,846 860,872 770,888 720,900 704,954 692,1004 700,1044 696,1078 678,1110 674,1180 676,1258! 636,1269 598,1258! 598,1180 598,1110 582,1078 578,1040 586,998 572,940 548,886 520,840^26 494,770^24 474,690 460,600!')
  ring(636, 1262); ring(1226, 1262)
  bold(() => at('scut', 0, 0, 1, 0, () => r('B', B('1264,500! 1326,540 1358,590 1362,652! 1336,640 1318,622 1290,600!'))), 4)
  bold(() => at('beast', 0, 0, 1, 0, () => r('B', body)), 5)
  within(body, () => {
    at('under', 0, 0, 1, 0, () => r('S', LOCKS('716,920! 752,846! 806,830^ 866,826^ 924,804^ 982,776^ 1034,742! 1060,806! 1100,900! 800,960!', -.24, .06)))
    // the shoulder runs down into the near foreleg, the thigh into the hind leg: each an area of its own
    at('foreleg', 0, 0, 1, 0, () => r('B', smB('700,520! 806,580 852,664 850,760 800,846 718,906! 760,1000! 760,1300! 480,1300! 480,760!')))
    at('thigh', 0, 0, 1, 0, () => r('B', smB('1400,650! 1310,606 1220,580 1136,590 1070,640 1036,706 1036,770 1064,814! 1040,840! 1150,1000! 1150,1300! 1400,1300!')))
    at('mane', 0, 0, 1, 0, () => r('O', LOCKS('880,300! 842,360! 868,436^ 852,512^ 862,574^ 822,642^ 776,710^ 716,790^ 636,850! 530,884! 300,900! 300,300!', .28, .1)))
    sock(636, 1096); sock(1226, 1096)
  })
  ink(body, 6)
  // knees and hocks
  for (const t of ['606,1036 638,1048 672,1036', '616,1076 640,1084 664,1076', '1226,990 1246,1014 1240,1044', '1176,880 1204,920 1220,956']) ink(O(t), 5)
  for (const t of ['430,1028 454,1038 480,1028', '1034,1010 1052,1028 1048,1050']) ink(O(t), 4)
  // the coat: strokes that fall back and down from the ridge, along the ribs, and round the haunch
  for (const t of ['930,478 960,500 1000,508', '1030,490 1064,508 1104,510', '1136,494 1170,512 1204,540', '914,556 942,584 980,594', '1010,560 1036,582 1070,586', '896,636 920,668 956,682', '974,646 992,672 1016,684', '886,716 908,744 944,756', '1150,626 1182,654 1198,694', '1234,626 1258,664 1266,712', '1090,700 1096,746 1118,788', '1170,720 1180,770 1206,812', '1240,744 1246,790 1244,830']) ink(O(t), 4)
  for (const t of ['700,440 722,490 756,526', '620,480 640,540 676,580', '730,580 726,630 744,676', '640,640 636,700 656,750', '560,620 560,680 582,730', '570,770 584,810 610,836', '790,450 800,490 822,520', '500,690 506,730 522,764']) ink(O(t), 5)
  at('mug', 400, 540, 1, -7, () => {
    const vein = (...t) => { for (const q of t) ink(O(q), 4) }
    // a broad flat palm on a short beam; short pointed tines stand along its edge
    const palm = B('-30,24! -36,-30 -60,-80 -130,-128! -76,-140 -58,-170 -74,-214 -118,-272! -56,-250 -22,-262 -22,-310 -46,-372! 10,-326 44,-318 62,-350 66,-412! 104,-344 138,-326 164,-346 186,-400! 204,-326 226,-298 256,-304 306,-334! 288,-262 294,-232 322,-222 372,-222! 310,-166 210,-116 110,-74 52,-30 32,24!')
    const back = B('-30,24! -40,-30 -90,-110 -110,-190 -60,-236! 6,-280 44,-318 62,-350 66,-412! 104,-344 138,-326 164,-346 186,-400! 204,-326 226,-298 256,-304 306,-334! 288,-262 294,-232 322,-222 372,-222! 310,-166 210,-116 110,-74 52,-30 32,24!')
    const burr = () => r('O', B('-38,2! -18,10 6,11 36,2! 50,18 46,40! 32,38 22,52! 10,46 -4,56! -14,46 -28,50! -34,38 -48,38! -50,18'))
    bold(() => at('horn', 32, -106, [-.8, .8], -6, () => { r('S', back); vein('60,-76 160,-128 270,-186', '46,-100 130,-180 210,-256', '34,-130 80,-210 110,-290') }), 5)
    // the bell of hair under the throat
    bold(() => at('bell', 0, 0, 1, 0, () => r('B', LOCKS('-124,176! -110,232^ -90,276^ -60,322^ -34,276^ -14,232^ 4,176!', .3, .1))), 4); ink(O('-80,216 -72,246 -64,276'), 4); ink(O('-40,210 -42,238 -48,258'), 4)
    const skull = B('110,-92! 60,-108 0,-92 -60,-54 -130,-22 -200,4 -270,30 -318,74 -336,136 -330,196 -296,226! -262,214! -272,250 -240,276 -190,262 -130,226 -70,206 0,204 70,196 140,176! 170,80 160,-20!')
    bold(() => { at('stem', 0, 0, 1, 0, () => { r('M', T('-250,196 -300,236 -326,280 -332,330', [15, 16, 16, 15])) }) }, 3)
    bold(() => at('skull', 0, 0, 1, 0, () => r('B', skull)), 5)
    within(skull, () => at('muzzle', 0, 0, 1, 0, () => r('S', B('-196,-40! -186,40 -196,100 -176,160 -190,210 -160,300! -400,300! -400,-40!')))); ink(skull, 6)
    at('nostril', 0, 0, 1, 0, () => r('B', smB('-304,128! -306,96 -282,76 -246,84! -240,102 -254,112 -262,130 -284,144'))); ink(O('-292,112 -284,96 -264,92'), 4); ink(O('-296,226 -250,206 -200,196 -150,168'), 6); for (const [u, v] of [[-226, 150], [-250, 172], [-216, 176], [-280, 176]]) dot(u, v, 5)
    gaze(-2, 0, 24); ink(O('-46,14 -28,-24 4,-38 40,-20'), 9); ink(O('-30,-56 6,-66 40,-50'), 5); ink(O('-30,36 2,44 34,30'), 4); ink(O('-70,-20 -110,16 -150,30'), 4); ink(O('30,80 -20,110 -60,150'), 4)
    bold(() => at('horn', 88, -112, .86, 6, () => { r('S', palm); vein('60,-76 160,-128 270,-186', '46,-100 130,-180 210,-256', '30,-116 84,-210 120,-300', '6,-120 20,-200 40,-280', '-20,-96 -50,-124 -80,-134'); burr() }), 5)
    bold(() => at('lug', 0, 0, 1, 0, () => { r('B', B('112,-40! 156,-96 226,-118 306,-100! 284,-40 222,-2 144,4!')); r('P', B('154,-36! 192,-70 236,-84 272,-80! 250,-46 210,-24 166,-18!')) }), 4)
    // he has pulled up a water lily: its round leaf hangs on the stalk from his lips
    bold(() => at('float', 0, 0, 1, 0, () => { r('G', [['M', ...pol(-338, 366, 74, -60)], ...ARC(-338, 366, 74, -60, 236).slice(1), ['L', -338, 352], ['Z']]) }), 3)
    for (const a of [-20, 25, 70, 110, 155, 200]) ink(L([pol(-338, 366, 24, a), pol(-338, 366, 54, a)]), 4)
  })
  for (const [x, y, w] of [[250, 1190, 70], [850, 1350, 60], [180, 1110, 80], [820, 1140, 70]]) ink(O([[x - w, y - 6], [x - w * .5, y + 8], [x + w * .3, y + 8], [x + w, y - 6]]), 5)
  const pad = (x, y, w, h, a, c = 'G') => { r(c, [['M', ...pol(0, 0, 1, a)]].concat(ARC(0, 0, 1, a, a + 325).slice(1)).map(([o, ...v]) => [o, ...v.map((q, i) => i % 2 ? y + q * h : x + q * w)]).concat([['L', x, y], ['Z']])); each(5, i => { const p = pol(0, 0, .8, a + 50 + i * 56), q = pol(0, 0, .3, a + 50 + i * 56); ink(L([[x + q[0] * w, y + q[1] * h], [x + p[0] * w, y + p[1] * h]]), 4) }) }
  bold(() => at('pads', 0, 0, 1, 0, () => { pad(1010, 1410, 170, 48, 296, 'M'); pad(376, 1440, 180, 54, -70) }), 3)
  bold(() => at('nymph', 376, 1436, .96, 0, () => { r('P', B('0,2! -70,6 -130,-40 -146,-104! -80,-90 -30,-40!')); r('P', B('0,2! 70,6 130,-40 146,-104! 80,-90 30,-40!')); r('S', B('0,6! -70,-30 -96,-90 -80,-150! -30,-110 0,-50!')); r('S', B('0,6! 70,-30 96,-90 80,-150! 30,-110 0,-50!')); r('P', B('0,14! -50,-40 -46,-110 0,-164! 46,-110 50,-40')) }), 3)
  bold(() => at('knop', 1046, 1404, .98, 8, () => { r('P', B('0,10! -46,-20 -40,-80 0,-124! 40,-80 46,-20')); r('G', B('0,12! -50,-10 -56,-60! -20,-40 0,-10!')); r('G', B('0,12! 50,-10 56,-60! 20,-40 0,-10!')) }), 3)
  // arrowhead and reed mace at the water's edge
  const stalk = t => at('stalk', 0, 0, 1, 0, () => r('G', T(t, [17, 16, 16], 0, 1, false)))
  const arrow = (x, y, lean, k, c) => { stalk([[x, 1530], [x + lean * .4, (1520 + y) / 2], [x + lean, y + 6]]); at('arrowhead', x + lean, y, k, lean * .16, () => { r(c, B('0,-190! 46,-110 66,-30 60,70! 30,30 0,6! -30,30 -60,70! -66,-30 -46,-110')); ink(L('0,-20 0,-150'), 4) }) }
  bold(() => at('reeds', 0, 0, 1, 0, () => { arrow(92, 1330, 10, 1, 'M'); at('bladeleaf', 0, 0, 1, 0, () => { r('M', BLADE(1302, 1524, 176, -40, 54)); r('M', BLADE(1496, 1524, 300, 20, 56)) }); for (const [x, t, y, h] of [[1368, 1362, 1420, 120], [1440, 1444, 1330, 140]]) { stalk([[x, 1530], [(x + t) / 2 + 4, (1520 + y) / 2], [t, y]]); r('O', RR(t - 27, y - h, 54, h, 25)); ink(L([[t, y - h], [t + 3, y - h - 40]]), 7) } }), 2)
})),
scene('hares', 'Boxing Hares', () => {
  bg('K'); r('Y', E(768, 470, 345))
  pen(4, () => { land('M', '-10,900 220,830 520,900 800,850 1120,810 1510,880'); land('G', '-10,1040 380,980 860,1030 1200,970 1510,1010') })
  pen(4, () => { for (const [x, y, w, h, c] of [[110, 870, 160, 190, 'G'], [1410, 850, 180, 200, 'M']]) { r('B', smB(`${x - 24},${y}! ${x - 16},${y - 90}! ${x + 16},${y - 90}! ${x + 24},${y}!`)); r(c, PUFF(`${x},${y - h - 60} ${x + w / 2},${y - h + 10} ${x + w * .44},${y - 90} ${x},${y - 66} ${x - w * .44},${y - 90} ${x - w / 2},${y - h + 10}`, 80)) } })
  land('Y', '-10,1230 400,1190 900,1210 1510,1180')
  for (const [x, y, w] of [[750, 1130, 60], [80, 1150, 46], [1430, 1120, 40]]) ink(O(`${x - w},${y + 4} ${x},${y - 5} ${x + w},${y + 3}`), 4)
  const ear = (c, tip, rot, k, inside) => at('ear', -46, -84, [k * .84, k], rot, () => {
    const f = smB('-44,20! -74,-80 -80,-190 -54,-290 -4,-370! 44,-290 62,-190 56,-80 40,20!')
    bold(() => r(c, f), 4); if (inside) r('P', smB('-22,6! -42,-80 -44,-180 -28,-216 -2,-250! 22,-216 32,-160 28,-80 16,6!'))
    within(f, () => r(tip, smB('-100,-226! -40,-262 0,-272 40,-262 100,-226! 100,-400! -100,-400!'))); ink(f, 6)
  })
  // One hare on its hind legs, looking to the right, 0,0 under its shank. The coat is one outline: nape, back, rump, hock, long foot, knee, haunch,
  // the fur along the belly, and the near foreleg (`reach`: armpit, elbow, wrist, paw, back to the shoulder); chest, belly and the far legs lie behind it.
  const hare = (c, c2, x, y, size, turn, tilt, ears, far, reach, paws) => at('jack', x, y, size, turn, () => {
    bold(() => {
      at('hind', 0, 0, 1, 0, () => { r(c2, smB('100,-440! 240,-476 306,-404 300,-320 246,-244 176,-182 142,-114! 222,-102 322,-98 374,-82 390,-56 368,-32! 40,-32! 40,-200')); r(c2, smB(far)) }); ink(O(far.includes('306,-862') ? '382,-846 366,-842 354,-832' : '352,-852 338,-846 328,-836'), 5); ink(O(far.includes('306,-862') ? '364,-874 352,-864 344,-850' : '334,-878 322,-868 314,-854'), 5)
      at('scut', 0, 0, 1, 0, () => r('S', smB('-120,-470! -190,-486^30 -246,-450^30 -270,-392^30 -250,-334^30 -206,-306^26 -120,-300!')))
      at('breast', 0, 0, 1, 0, () => r('S', smB('120,-960! 196,-920 244,-850 262,-770 256,-690 242,-610 232,-540 216,-440! 60,-440! 60,-800!')))
      at('coat', 0, 0, 1, 0, () => r(c, smB(`60,-970! 14,-900 -30,-826^30 -56,-736 -80,-650^30 -114,-566 -148,-480 -160,-396 -138,-316 -98,-250 -56,-198 -38,-148 -60,-98 -98,-54 -98,-6! -20,6 90,4 236,8 296,-4 312,-32 290,-56 214,-62 120,-64 42,-86! 52,-138 98,-198 164,-250 210,-314 222,-394 198,-468 136,-520! 122,-566 122,-606! ${reach}`)))
    }, 5)
    // the haunch fades out over the loin; toes, hock, and a few strokes along the coat
    ink(soB('136,-520 70,-548 0,-536 -50,-496'), 6); ink(O('232,8 222,-12 230,-34'), 5); ink(O('268,2 258,-14 264,-36'), 5); ink(O('352,-38 344,-56 352,-76'), 5); ink(O('-52,-74 -34,-58 -8,-56'), 5)
    for (const t of paws) ink(O(t), 5)
    for (const t of ['0,-836 -10,-800 -8,-764', '40,-790 30,-750 34,-710', '-34,-700 -44,-664 -40,-626', '20,-670 10,-634 14,-600', '-80,-590 -92,-556 -90,-520', '-104,-450 -110,-410 -100,-372', '-60,-430 -66,-390 -54,-350', '20,-460 20,-420 34,-384', '100,-450 104,-410 98,-370', '-40,-300 -34,-266 -14,-236', '50,-330 48,-294 32,-262']) ink(O(t), 5)
    at('noggin', 128, -1000, 1, tilt, () => {
      ear(c2, 'B', ears[0], .84); ear(c, 'B', ears[1], .92, true)
      const skull = smB('-134,-20! -112,-72 -50,-98 24,-95 88,-82 144,-60 186,-28 203,8 200,38 184,56! 172,82 138,98 84,106 30,120^30 -36,126^30 -94,104^26 -126,50')
      bold(() => r(c, skull), 5)
      within(skull, () => { r('S', smB('230,16! 180,22 134,18 104,40 98,80 126,140! 230,140!')); r('P', smB('240,-60! 176,-40 158,-16 166,14 188,26 240,22!')) }); ink(skull, 6)
      // the eye sits high at the side of the head, round, under a short brow
      r('S', E(6, -26, 48, 41, 6)); gaze(24, -28, 25, .3); ink(soB('-44,-22 -32,-54 6,-68 42,-54 56,-24'), 11); ink(O('-24,24 6,32 38,22'), 4)
      ink(soB('182,58 150,60 120,46'), 6); ink(O('190,26 186,40 183,56'), 5)
      for (const [u, v] of [[142, 38], [158, 46], [160, 32]]) dot(u, v, 4)
      ink(O('100,16 74,8 46,30'), 3); ink(O('96,34 68,36 44,56'), 3); ink(O('90,54 66,64 52,84'), 3)
      for (const t of ['-90,-30 -98,0 -92,28', '-60,20 -66,48 -58,74', '-30,54 -34,76 -24,98']) ink(O(t), 4)
    })
  })
  at('two', 1500, 0, [-1, 1], 0, () => hare('E', 'B', 400, 1346, .9, -2, -10, [-32, -62], '180,-700! 236,-780 268,-822 276,-862 306,-886 342,-872 356,-838 338,-806 306,-792 272,-730 230,-650!', '124,-622! 150,-582^22 210,-584 280,-600 330,-616 362,-604 398,-618 414,-652 400,-688 364,-700 328,-682 256,-664 204,-672 150,-694! 154,-770 138,-850 110,-930', ['408,-632 390,-630 376,-624', '410,-666 392,-662 376,-662']))
  hare('O', 'B', 362, 1340, .93, 3, 0, [-22, -50], '180,-690! 240,-770 288,-824 306,-862 340,-882 374,-866 386,-830 366,-798 332,-788 288,-726 230,-640!', '124,-632! 152,-596^22 208,-618 272,-668 318,-706 348,-706 384,-720 404,-754 394,-792 360,-806 328,-790 306,-762 260,-728 206,-704 150,-694! 154,-770 138,-850 110,-930', ['396,-742 380,-738 366,-728', '398,-776 380,-772 364,-766'])
  // the meadow in front of them: open flowers, one from the side, a bud
  const PETALlifeB = a => move(smB('16,0! 40,-27 78,-34 100,0 78,34 40,27'), { rot: a })
  const flower = (x, y, h, lean, q, c, c2, k = .8) => at('flower', x, y, 1, lean, () => { ink(soB(`0,0 8,${-h * .5} 0,${-h}`), 9); leafy('G', 4, -h * .28, -30, 112, 52, 10); leafy('M', 4, -h * .3, -152, 108, 50, -10)
    at('face', 0, -h, k, 0, () => { each(8, i => r(i % 2 ? c : c2, PETALlifeB(i * 45 + q))); r('Y', E(0, 0, 32)) }) })
  const side = (x, y, h, lean, c, c2) => at('side', x, y, 1, lean, () => { ink(soB(`0,0 -8,${-h * .5} 0,${-h}`), 9); leafy('M', -4, -h * .3, -140, 100, 46, 8); at('cup', 0, -h, .85, 0, () => { r(c2, smB('-24,-6! -74,-40 -66,-92! -30,-70 0,-10!')); r(c2, smB('24,-6! 74,-40 66,-92! 30,-70 0,-10!')); r(c, smB('0,0! -40,-50 0,-108! 40,-50')); r('G', smB('-34,-22! 0,-12 34,-22! 24,12 0,20 -24,12')) }) })
  bold(() => {
    grass(60, 1516, 270, 5, 'M', 'G'); grass(1440, 1516, 270, 5, 'M', 'G'); grass(560, 1520, 110, 4, 'M', 'G'); grass(960, 1520, 110, 4, 'M', 'G')
    flower(178, 1550, 150, -5, 8, 'P', 'S'); side(400, 1550, 72, 8, 'P', 'O'); side(752, 1550, 82, 4, 'O', 'P'); flower(1310, 1550, 154, 5, 14, 'S', 'P'); side(1124, 1550, 72, -5, 'S', 'P')
  }, 2)
}),
scene('hedgehog', 'Hedgehog in Leaves', () => {
  bg('Y')
  // an autumn wood: two near trunks, far ones, a low sun
  r('O', E(560, 420, 250)); pen(4, () => { land('M', '-10,800 300,740 700,790 1100,730 1510,790'); for (const [x, w] of [[330, 60], [760, 70], [980, 56]]) r('S', B(`${x - w / 2},-20! ${x - w * .4},300 ${x - w * .52},760 ${x - w * .9},1000! ${x + w * .9},1000! ${x + w * .52},760 ${x + w * .4},300 ${x + w / 2},-20!`)) })
  for (const [x, w] of [[330, 60], [760, 70], [980, 56]]) for (const [u, v, l] of [[-.18, 40, 170], [.2, 150, 190], [-.1, 330, 160], [.22, 470, 150], [-.2, 590, 150], [.12, 740, 120]]) ink(O([[x + u * w, v], [x + u * w + 7, v + l * .5], [x + u * w - 4, v + l]]), 4)
  pen(5, () => { r('B', B('-20,-20! 130,-20! 120,300 136,600 166,820 240,1000! -20,1000!')); r('B', B('1230,-20! 1250,200 1240,460 1220,700 1140,1000! 1520,1000! 1520,-20!')); for (const t of ['40,20 60,160 40,300', '90,240 100,400 84,560', '30,420 44,600 30,780', '110,640 130,760 160,830', '1300,40 1320,200 1300,380', '1390,100 1376,300 1400,480', '1290,480 1300,640 1260,800', '1460,40 1450,260 1470,440', '1380,560 1400,700 1370,840', '1460,560 1480,700 1470,820']) ink(O(t), 4); r('E', E(1370, 520, 40, 56)); r('B', E(1370, 524, 18, 30)) })
  land('G', '-10,960 300,900 700,930 1100,890 1510,930')
  // maple, oak and beech leaves
  const maple = (x, y, k, a, c, stalk = true) => at('maple', x, y, k, a, () => { r(c, B((stalk ? '0,100! -6,64!' : '0,58! -6,56!') + ' -60,84 -96,66! -84,44! -140,20 -158,-14! -120,-16! -128,-70 -110,-90! -84,-60! -60,-60! -54,-130 0,-176! 54,-130 60,-60! 84,-60! 110,-90! 128,-70 120,-16! 158,-14! 140,20 84,44! 96,66! 60,84 6,64!')); ink(L(stalk ? '0,128 0,-120' : '0,58 0,-120'), 5); pairInk(L('0,40 90,-46'), 4); pairInk(L('0,50 100,4'), 4) })
  const oak = (x, y, k, a, c) => at('oak', x, y, k, a, () => { r(c, SYM('0,-170! 40,-164 50,-124 30,-104! 76,-110 92,-66 48,-40! 100,-40 108,14 52,30! 84,40 80,84 34,88! 14,110 0,120!')); ink(O('0,146 4,60 0,-120'), 5); pairInk(L('0,-20 56,-66'), 4); pairInk(L('0,50 60,10'), 4) })
  maple(54, 1150, .8, -20, 'R'); oak(1340, 1080, 1.15, 40, 'O'); leafy('Y', 1130, 990, -30, 240, 110, 10, 3)
  // the soft body on short legs; the spines lie over its back and flank, tips to the tail, those near the head in front
  bold(() => {
    // the far legs, smaller and higher, half a step behind the near ones
    r('B', B('596,1100! 612,1160 640,1206 676,1236! 656,1252 670,1272 708,1274! 746,1268 746,1240 730,1222! 726,1180 750,1100!')); toes(676, 1272, 2, 26, 22)
    r('B', B('826,1100! 834,1170 862,1210 890,1230! 866,1248 880,1268 918,1270! 962,1264 960,1236 944,1216! 936,1180 960,1100!')); toes(888, 1268, 2, 26, 22)
    r('B', B('470,1080! 480,900 600,720 800,640 1000,720 1120,880 1170,1080! 1100,1160 800,1180 560,1160'))
    r('S', HAIR('480,1010! 640,1060 800,1070 940,1070 1060,1066 1150,1050!_ 1164,1110 1120,1170 1020,1226 840,1244 680,1232 540,1170', 74, 20, .7))
    // the near ones in stride: the fore leg reaching out, the hind leg pushing off from a round thigh
    r('S', B('640,1140 694,1156 704,1196 668,1228 624,1252 590,1270! 592,1292 570,1304 530,1304! 480,1304 470,1280 500,1262! 520,1238 544,1200 578,1152')); toes(500, 1302, 3, 28, 24)
    r('S', B('1040,1086 1110,1110 1130,1170 1110,1216 1130,1250 1160,1268! 1172,1290 1150,1304 1110,1304! 1050,1302 1036,1284 1050,1262! 1030,1240 960,1220 940,1160 976,1100')); toes(1070, 1302, 3, 28, 24)
  }, 5)
  // the quills lie in overlapping rows from the brow over the back to the rump and down the side, all swept to the tail; the front ones cover the roots of those behind
  bold(() => {
    each(6, j => { const v = j / 5.2, n = [21, 19, 17, 15, 12, 10][j]; for (let i = n - 1; i >= 0; i--) { const u = (i + (j % 2 ? .75 : .25)) / n, t = (-176 + 172 * u) * Math.PI / 180, x0 = 806 + Math.cos(t) * 300, y0 = 1050 + Math.sin(t) * 380, x1 = 600 + 480 * u, y1 = 1160 - 24 * Math.sin(u * Math.PI)
      const x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v, way = -80 + 160 * u, h = (50 - v * 4) * (.62 + .38 * Math.min(1, u * 1.7))
      r(['B', 'S', 'O'][(i + j) % 3], move([['M', 0, 0], ['C', 10, -h * .9, 70, -h * .86, 186 - v * 34, 0], ['C', 70, h * .86, 10, h * .9, 0, 0], ['Z']], { x, y, rot: way * (1 - v * .45) - 44 + v * 22 + (j > 4 ? 4 : 0) })) } })
  }, 5)
  bold(() => {
    // the face: fur that sweeps back from the nose over the first spines
    r('S', HAIR('262,1036!_ 316,1000 362,930 414,868 474,826 540,812! 600,850 640,916 672,996 684,1080 640,1150 560,1190!_ 440,1190 320,1160 262,1112!_ 236,1080 240,1052', 60, 30, .7))
  }, 5)
  // a small low ear at the side of the head, half in the fur
  at('ear', 0, 0, 1, 0, () => { r('S', smB('542,938! 522,888 534,842 574,822 616,838 634,882 620,934! 600,922 580,926 562,940 548,948!')); r('P', smB('560,906! 550,882 558,860 576,850 596,860 604,882 596,904!')) })
  r('S', E(300, 1040, 2), 0); r('S', E(300, 1040, 2), 0) // two places that keep the ids of the areas after them
  strands([[570, 1040, 60, .9], [600, 1120, 48, .8], [440, 1140, 14, .8], [800, 1200, 4, .8]])
  bold(() => r('E', E(246, 1072, 34, 30)), 3); ink(B('228,1062! 236,1050 250,1052! 240,1064!'), 1, true); gaze(414, 992, 26); ink(O('378,986 396,956 428,952 452,974'), 7); ink(O('390,932 416,920 440,926'), 5); ink(O('270,1118 330,1130 380,1108 398,1082'), 7); ink(O('388,1068 404,1080 416,1074'), 5); ink(O('300,1060 330,1056'), 3); ink(O('306,1084 336,1086'), 3)
  // he carries a leaf home
  at('ride', 880, 690, .92, 10, () => bold(() => maple(0, 0, 1, 0, 'R', false), 3))
  // the ground before him
  const nut = (x, y, k, a) => at('acorn', x, y, k, a, () => { r('S', SYM('0,-20! 60,-20 62,40 30,90 0,112!')); r('B', SYM('0,-74! 50,-70 82,-34 76,-6! 40,8 0,10')); ink(L('0,-74 8,-104'), 9); pairInk(O('14,-56 40,-40 52,-14'), 4); ink(O('0,-60 0,-30 0,0'), 4) })
  const cap = (x, y, k, a) => at('mush', x, y, k, a, () => { r('S', B('-34,0! -24,-70 -28,-120! 28,-120! 26,-66 40,0! 0,12')); r('P', B('-92,-112! 0,-140 92,-112! 0,-88')); r('R', B('-112,-108! -100,-176 -44,-224 36,-224 96,-178 112,-108! 60,-126 0,-132 -60,-126')); r('Y', E(-44, -160, 21, 18)); r('Y', E(18, -190, 22, 18)); r('Y', E(62, -148, 19, 17)) })
  bold(() => { cap(1330, 1440, 1.25, 6); cap(1226, 1484, .72, -8); oak(130, 1370, 1.2, -60, 'O'); maple(370, 1440, .98, 24, 'R'); oak(980, 1420, .92, 110, 'Y'); leafy('O', 534, 1506, -20, 204, 104, 14, 3); nut(740, 1392, .95, -28); leafy('R', 1086, 210, 62, 200, 96, 14, 3) }, 3)
}),
scene('squirrel', 'Squirrel Pantry', () => {
  bg('K'); r('Y', E(620, 470, 400)); pen(4, () => { land('M', '-10,1290 260,1240 600,1300 900,1260 1510,1290'); at('near', 0, 0, 1, 0, () => land('G', '-10,1440 500,1478 800,1466 1100,1424 1510,1430')) })
  // the scales of the cup: two regular rows of scallops that follow its round
  const curveOf = (j, y) => [-81, -54, -27, 0, 27, 54, 81].filter((_, i) => i % 2 !== j).map(m => { const u = m - 19, v = m + 19, f = x => y + 26 * (1 - (x / 110) ** 2); return [['M', u, f(u) - 6], ['C', u + 4, f(u) + 20, v - 4, f(v) + 20, v, f(v) - 6]] }).flat()
  const nut = (x, y, k, a, stem = 1, c = 'S') => at('acorn', x, y, k, a, () => {
    r(c, B('-88,0! -90,60 -62,120 -20,150 0,180! 20,150 62,120 90,60 88,0!')); const cap = B('-108,14! -112,-30 -70,-78 0,-90 70,-78 112,-30 108,14! 60,32 0,38 -60,32'); r('B', cap); if (stem) ink(O([[0, -90], [4 * stem, -90 - 26 * stem], [18 * stem, -90 - 44 * stem]]), 10)
    for (const [j, y] of k < .6 ? [[1, -34]] : [[1, -54], [0, -20]]) ink(curveOf(j, y), 5); ink(O('-52,64 -46,96 -28,122'), 4)
  })
  // the old tree on the left with the store in it, and its bough
  const trunk = B('-30,-30! 312,-30! 320,200 308,480 310,800 328,1010 410,1140! 640,1180 1000,1170 1300,1140 1530,1090! 1530,1330! 1300,1370 1000,1400 700,1410 480,1420! 400,1450 370,1540! -30,1540!')
  bold(() => r('B', trunk), 4)
  for (const t of ['40,20 60,150 44,290', '130,40 120,160 136,280', '210,30 222,180 206,320', '40,900 60,1060 36,1220 50,1400', '130,880 150,1040 130,1220 146,1400', '220,900 236,1040 240,1180 220,1360', '330,1180 480,1230 640,1240', '360,1320 520,1340 660,1336', '1040,1330 1180,1320 1320,1300', '1180,1200 1300,1190 1450,1160', '1380,1290 1450,1276 1520,1260', '300,1250 310,1330 290,1420']) ink(O(t), 4)
  bold(() => r('O', move(B('130,342 214,378 250,494 252,650 216,790 134,842 46,796 6,660 8,500 50,378'), { x: 41, y: 0, sx: .88, sy: 1 })), 3)
  const hole = move(B('130,396 190,430 214,520 216,650 186,748 132,790 76,750 44,650 46,520 72,430'), { x: 41, y: 0, sx: .88, sy: 1 }); r('R', hole)
  within(hole, () => { nut(172, 540, .48, 24); nut(152, 668, .56, -10) }); ink(hole, 6)
  // the tail rises from behind the rump, sweeps up beside him and rolls into one curl; the fur lies towards its tip
  const edge = (t, side) => [['M', ...nums(t)[0]], ...tufts(walk(t, 84, .2, false, side), 30, .8)]
  const plume = joinA(edge('790,1130 800,1000 800,840 800,680 820,520 880,390 984,280 1120,236 1256,262 1350,360 1364,500 1300,620 1180,668', 1), edge('820,1156 960,1176 1080,1120 1156,990 1160,870 1124,760 1084,660 1078,560 1116,486 1184,474 1230,524 1220,600 1180,668', -1))
  bold(() => r('R', plume), 5)
  // the light middle of the tail
  const core = T('930,1096 1030,980 1036,850 976,710 946,570 990,440 1096,360 1210,366 1290,444 1298,540', [6, 46, 58, 56, 52, 50, 48, 42, 30, 5])
  at('core', 0, 0, 1, 0, () => r('S', core))
  strands([[1036, 900, -84, .9], [958, 640, -106, .8], [1034, 392, -44, .6], [1212, 364, 12, .6]])
  // he sits facing us: haunches at both sides, pale belly, both paws on the acorn
  at('body', 650, 0, 1, 0, () => {
    bold(() => { r('O', SYM('0,640! 110,650 180,710 220,800 240,920 256,1060 240,1180! 170,1190 90,1190 0,1190')) }, 5)
    r('S', SYM('0,700! 120,720 190,800 196,920 160,1060 120,1190! 70,1190 0,1190'))
    bold(() => { for (const s of [1, -1]) at('leg', 0, 0, [s, 1], 0, () => { r('O', B('130,1180! 80,1110 90,1010 160,950 240,970 290,1050 290,1120 244,1176!')); r('O', B('66,1202 42,1174 62,1142 114,1132 190,1138 252,1154 278,1182 268,1206 230,1210 150,1208')); ink(O('70,1200 72,1184 82,1174'), 5); ink(O('104,1204 104,1186 114,1174'), 5) }) }, 4)
    strands([[214, 1090, 70, .7], [-214, 1090, 110, .7]])
    bold(() => nut(0, 878, 1.14, 0, 0, 'Y'), 4)
    bold(() => { for (const s of [1, -1]) at('arm', 42 * s, 44, [s, 1], 0, () => { r('O', B('40,610! 170,664 236,740 250,820 244,900 200,960 140,984 104,984! 84,996 62,982 68,962! 44,962 36,942 50,928! 36,914 44,896 66,898! 60,878 78,866 96,880! 130,884 158,858 156,810 124,750 70,700 20,670!')); ink(O('68,962 84,952 100,952'), 5); ink(O('50,928 72,924 90,926'), 5); ink(O('66,898 82,900 94,906'), 5) }) }, 4)
    strands([[240, 810, 74, .8], [-240, 810, 106, .8]])
  })
  at('head', 650, 500, 1.24, 0, () => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('O', B('54,-130! 60,-196 82,-240! 92,-256 100,-290! 112,-262 116,-250! 130,-266 144,-278! 140,-246 138,-232! 160,-190 160,-130 148,-90!')); r('P', B('86,-136! 88,-184 106,-216! 130,-184 134,-136 126,-104!')) })
      r('O', SYM('0,-190 66,-180 124,-138 156,-66 168,0 180,60 168,120 126,168 60,192 0,198'))
    }, 4)
    // white cheeks and muzzle, small nose, two front teeth
    r('S', SYM('0,20! 40,24 74,56 118,62 146,92 132,136 70,166 0,174'))
    r('B', SYM('0,34! 26,34 34,50 18,70 0,76!')); at('mouth', 0, 0, 1, 0, () => r('R', smB('0,98! 24,108 52,96! 44,142 0,162 -44,142 -52,96! -24,108'))); at('teeth', 0, 0, 1, 0, () => r('M', B('-30,105! -22,107 0,98! 22,107 30,105! 25,140! -25,140!'), 5)); ink(O('-60,86 -44,100 -22,107 0,98 22,107 44,100 60,86'), 7); ink(L('0,76 0,98'), 6); ink(L('0,100 0,116'), 5)
    gaze(86, -20, 30); gaze(-86, -20, 30); pairInk(O('48,-14 62,-56 94,-64 126,-34'), 8); pairInk(O('56,-86 86,-100 116,-84'), 5); pairInk(O('60,20 88,24 112,12'), 4); ink(O('0,-128 5,-104 0,-80'), 4); pairInk(O('26,-122 30,-102 26,-84'), 4)
    pairInk(O('82,86 104,84 126,90'), 3); pairInk(O('80,102 100,102 118,108'), 3)
  })
  bold(() => { nut(1384, 1090, .6, 78, .3); nut(1280, 1034, .78, 8) }, 3)
  // leaves under the bough
  bold(() => at('below', 0, 0, 1, 0, () => { for (const [x, y, a, l, c, b] of [[1176, 1356, 134, 150, 'R', 12], [1200, 1352, 74, 140, 'O', -10], [700, 1398, 38, 130, 'O', 8]]) leafy(c, x, y, a, l, 80, b, 2) }), 2)
  // oak twigs above and below
  ink(O('1520,60 1400,90 1300,70'), 9); for (const [x, y, a, l, c] of [[1420, 86, 96, 190, 'O'], [1300, 70, 150, 200, 'G'], [1310, 70, 100, 150, 'R']]) leafy(c, x, y, a, l, 96, 12, 3)
  // a young shoot rises from the bough
  ink(O('1458,1102 1440,1000 1410,880 1430,760'), 10); bold(() => { for (const [x, y, a, l, c, b] of [[1444, 1030, -40, 150, 'G', 10], [1424, 940, -150, 170, 'O', -12], [1406, 880, -40, 160, 'R', 12], [1424, 790, -140, 160, 'G', -12], [1430, 764, -74, 180, 'O', 10]]) leafy(c, x, y, a, l, 88, b, 3) }, 2)
}),
scene('panda', 'Panda Lunch', () => {
  bg('K'); r('Y', E(740, 520, 560)); 
  const cane = (x, w, lean, ys, c, c2) => at('cane', x, 0, 1, 0, () => { for (let i = 0; i + 1 < ys.length; i++) { const a = ys[i], b = ys[i + 1], f = y => lean * (1500 - y) / 1500; r(i % 2 ? c2 : c, B(`${f(a) - w * .56},${a}! ${f(a) - w * .44},${a + 30} ${f(b) - w * .44},${b - 30} ${f(b) - w * .58},${b}! ${f(b) + w * .58},${b}! ${f(b) + w * .44},${b - 30} ${f(a) + w * .44},${a + 30} ${f(a) + w * .56},${a}!`)) } })
  pen(4, () => { cane(335, 46, 30, [-20, 250, 560, 900, 1300], 'M', 'M'); cane(1190, 50, -50, [-20, 330, 700, 1100, 1300], 'M', 'M'); land('M', '-10,1130 300,1080 760,1110 1200,1070 1510,1120') })
  cane(120, 92, 40, [-20, 190, 520, 870, 1240, 1540], 'G', 'M'); cane(1390, 100, -30, [-20, 330, 640, 1010, 1400, 1540], 'G', 'M')
  for (const [x, y, a, l, c] of [[170, 200, 18, 210, 'M'], [160, 196, 64, 190, 'G'], [1360, 336, 160, 220, 'M'], [1370, 340, 112, 210, 'G'], [150, 880, 40, 190, 'M'], [110, 876, 104, 180, 'G'], [1360, 1014, 200, 150, 'G']]) leafy(c, x, y, a, l, 76, 16)
  land('G', '-10,1330 260,1280 760,1300 1240,1280 1510,1330')
  bold(() => {
    r('S', B('470,760! 400,900 390,1080 420,1250 520,1340 750,1360 980,1340 1080,1250 1110,1080 1100,900 1030,760!'))
    r('E', B('430,1090 310,1140 240,1260 264,1384 380,1420 500,1390 560,1290 526,1160')); r('E', B('1070,1090 1190,1140 1260,1260 1236,1384 1120,1420 1000,1390 940,1290 974,1160'))
  }, 5)
  fur([[610, 1190, 95, 1.4], [650, 1280, 92, 1.3], [920, 1270, 86, 1.3], [450, 1010, 100, 1.2], [1060, 1130, 80, 1.2]])
  for (const s of [-1, 1]) at('foot', 750, 1290, [s, 1], 0, () => { r('S', E(368, 28, 60, 52)); for (const [x, y] of [[296, -36], [340, -62], [392, -62], [438, -36]]) r('P', E(x, y, 21)) })
  // arms: shoulders under the chin, elbows out
  bold(() => { r('E', B('500,760! 390,830 326,960 350,1080 440,1130 560,1110! 640,1070 720,1010 740,960! 680,880 620,850 560,830!')); r('E', B('1000,760! 1110,830 1176,960 1160,1090 1080,1170 970,1190! 900,1180 850,1130 850,1080! 900,1010 940,960 950,880!')) }, 4)
  fur([[440, 900, 110, 1.3], [430, 1020, 60, 1.3], [1080, 900, 75, 1.3], [1090, 1050, 110, 1.3]])
  at('head', 750, 520, 1, 0, () => {
    bold(() => { pair('E', HAIR('200,-180! 200,-280 270,-330 350,-300 372,-220 320,-130!', 90, 14, .5)); r('S', HAIR('0,-290! 140,-280 260,-210 330,-90 350,40! 356,120 300,220 190,290 0,310! -190,290 -300,220 -356,120 -350,40! -330,-90 -260,-210 -140,-280', 120, 20, .5)) }, 5)
    pairInk(O('286,-206 302,-240 326,-252'), 4)
    pair('E', B('62,-34 92,-80 146,-78 196,-16 232,70 222,126 168,130 108,82 68,24')); 
    pair('S', E(132, 2, 37, 40)); gaze(130, 4, 26); gaze(-130, 4, 26); 
    r('S', SYM('0,60! 70,64 130,110 128,180 74,222 0,226')); r('P', SYM('0,86! 40,84 58,104 34,134 0,146!')); ink(L('0,146 0,176'), 7); pairInk(O('0,176 26,196 62,186'), 7)
    pairInk(O('230,150 262,156 290,150'), 4); pairInk(O('226,178 256,190 284,188'), 4); pairInk(O('24,-240 30,-214 24,-190'), 4); ink(O('0,-256 4,-222 0,-196'), 4)
  })
  // the shoot he eats, its leaves at his mouth, and the paws that hold it
  at('meal', 772, 1010, 1, -92, () => { bold(() => { const x = [-310, -140, 60, 110, 300]; each(4, i => r(i % 2 ? 'M' : 'G', B(`${x[i]},-46! ${x[i] + 20},-36 ${x[i + 1] - 20},-36 ${x[i + 1]},-44! ${x[i + 1]},44! ${x[i + 1] - 20},36 ${x[i] + 20},36 ${x[i]},46!`))) }, 4) })
  bold(() => { leafy('G', 748, 812, 166, 230, 88, 16, 3); leafy('M', 756, 850, 128, 90, 60, -10, 2); leafy('M', 782, 806, 4, 230, 88, -14, 3); leafy('M', 796, 1040, -34, 150, 62, 8) }, 3)
  const mitt = (x, y, a, s) => at('mitt', x, y, [s, 1], a, () => { bold(() => r('E', B('-96,0 -84,-60 -30,-88! 30,-92 74,-80 84,-52! 100,-46 102,-20 88,-8! 102,4 100,30 84,38! 88,62 60,82 10,86! -50,86 -88,56')), 3); for (const [u, v] of [[84, -52], [88, -8], [84, 38]]) ink(O(`${u},${v} ${u - 30},${v + 2} ${u - 52},${v - 2}`), 5); })
  mitt(716, 912, -6, .96); mitt(836, 1130, 6, -.96)
  bold(() => { grass(80, 1512, 200, 5, 'G', 'M'); grass(750, 1524, 110, 4, 'G', 'M'); grass(1420, 1512, 210, 5, 'M', 'G') }, 2)
}),
scene('koala', 'Koala Nap', () => {
  // short strong claws, hooked down into the bark
  const CLAWS = list => { for (const [x, y, a] of list) at('claw', x, y, 1, a, () => ink(smB('-16,-18! 14,-20 40,-8 56,24! 30,14 6,16 -14,18!'), 3, true)) }
  bg('K'); r('Y', E(560, 640, 560))
  pen(4, () => { land('L', '-10,1180 200,1120 420,1160 700,1230 1000,1200 1240,1130 1510,1170'); land('S', '-10,1310 300,1250 620,1270 1000,1310 1510,1300') })
  // the far arm rises from the shoulder and goes behind the trunk to the hand at its other edge
  bold(() => at('fararm', 0, 0, 1, 0, () => r('E', T('760,850 860,792 980,740', [58, 56, 52]))), 6)
  // the fork of an old gum tree: the trunk on the right, a bough rising to the left
  const wood = B('930,-30! 1230,-30! 1226,300 1212,600 1220,900 1216,1200 1270,1540! 880,1540! 910,1450 880,1380 800,1340 660,1300 420,1210 190,1100 -30,970! -30,760! 170,890 400,1000 640,1080 830,1090! 930,1000 942,600 926,300')
  bold(() => r('B', wood), 5)
  within(wood, () => {
    r('S', B('1150,-40! 1130,60 1140,180 1170,260 1240,300! 1330,300! 1330,-40!')); r('S', B('930,60! 1000,90 1030,200 1000,330 960,360 900,350!')); r('S', B('-40,960! 100,1010 260,1090 380,1160 330,1190! 160,1130 -40,1040!'))
    for (const t of ['1040,20 1056,120 1040,240', '1080,250 1090,330 1076,420', '1010,400 1022,460 1010,540', '990,1260 1004,1350 990,1450', '1070,1200 1084,1320 1074,1440', '930,1400 930,1460 910,1520', '20,840 110,900 200,946', '60,930 150,980 230,1020', '700,1250 780,1276 850,1290', '1186,120 1180,230 1190,320', '1196,1000 1190,1080 1200,1160', '1160,1280 1170,1360 1164,1440']) ink(O(t), 4)
  })
  ink(wood, 6)
  bold(() => {
    const trunkOf = LOCKS('520,600! 400,690^ 308,810^ 262,950^ 262,1090^ 320,1210^ 430,1290! 520,1310 660,1310 800,1260! 940,1170 992,1020 970,870 900,750 780,660!', .1, .04)
    r('E', trunkOf); at('belly', 0, 0, 1, 0, () => within(trunkOf, () => r('S', B('600,900! 1100,880! 1100,1200! 760,1200! 690,1080 620,980'))))
    // the haunch in the fork; the broad foot clamps the trunk, the toes bent over with their claws
    CLAWS([[1136, 1166, 18], [1148, 1222, 26], [1130, 1284, 40]])
r('E', smB('420,1110 470,1010 580,960 700,980 800,1046 870,1088 960,1098 1040,1096 1100,1108 1134,1138 1132,1170 1104,1184! 1142,1188 1154,1218 1140,1242 1108,1246! 1136,1258 1138,1288 1112,1310 1070,1314 980,1308 900,1296 780,1316 640,1334 500,1302 430,1220'))
  }, 6)
  for (const t of ['1104,1184 1070,1182 1040,1172', '1108,1246 1070,1244 1038,1236']) ink(soB(t), 5)
  fur([[330, 930, 105, 1.5], [310, 1080, 90, 1.5], [420, 800, 115, 1.4], [390, 1000, 100, 1.3], [390, 1180, 70, 1.3], [560, 1060, 80, 1.4], [660, 1090, 60, 1.3], [600, 1200, 60, 1.4], [760, 1180, 30, 1.4], [500, 1190, 80, 1.2]])
  // the far paw comes round the other edge of the trunk
  at('far', 0, -26, 1, 0, () => {
    bold(() => {
      for (const [x, y, a] of [[1156, 706, 8], [1140, 768, 0], [1158, 830, -8]]) at('claw', x, y, [-1, 1], a, () => ink(smB('-16,-18! 14,-20 40,-8 56,24! 30,14 6,16 -14,18!'), 3, true))
      r('E', smB('1246,676 1200,664 1160,676 1150,706 1172,734! 1138,740 1130,772 1144,796 1168,798! 1146,812 1148,842 1176,862 1224,856 1254,820 1262,740'))
    }, 5)
    ink(soB('1172,734 1200,730 1222,734'), 5); ink(soB('1168,798 1196,794 1218,798'), 5)
  })
  // her arm reaches round the trunk: the wrist is bent, the back of the hand arched, the fingers hook down into the bark
  bold(() => {
    CLAWS([[1004, 1012, 70], [1056, 1004, 66], [1112, 966, 50]])
    r('E', smB('470,800 520,740 610,740 710,796 820,838 910,842 960,820 1010,806 1070,816 1118,850 1140,900 1136,950 1110,972 1084,960! 1088,990 1066,1010 1038,1006 1028,980! 1026,1010 1000,1022 974,1008 966,976 966,940! 900,976 800,990 660,966 540,920 480,870'))
  }, 6)
  for (const t of ['1084,960 1076,926 1058,900', '1028,980 1022,946 1006,920', '966,940 964,916 976,896']) ink(soB(t), 5)
  fur([[600, 860, 40, 1.4], [740, 910, 25, 1.4], [860, 900, 5, 1.4]])
  at('head', 600, 540, 1.2, 9, () => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('E', HAIR('140,-140! 180,-230 250,-268 330,-236 372,-150 352,-50 290,16 200,20!', 56, 28, .4)); r('S', HAIR('196,-110! 220,-176 270,-200 312,-150 304,-80 260,-34 206,-40!', 50, 20, .4)) })
      r('E', B('0,-200 90,-196 170,-150 214,-70 236,20 226,110 160,180 80,206 0,212 -80,206 -160,180 -226,110 -236,20 -214,-70 -170,-150 -90,-196'))
    }, 6)
    r('L', SYM('0,-70! 40,-66 64,-20 66,44 46,92 0,104')); ink(O('-28,-38 -36,0 -30,34'), 4); pairInk(O('16,76 26,86 38,76'), 6); ink(L('0,104 0,126'), 6); ink(O('-54,120 -28,146 0,126 28,146 54,120'), 8)
    const skull = B('0,-200 90,-196 170,-150 214,-70 236,20 226,110 160,180 80,206 0,212 -80,206 -160,180 -226,110 -236,20 -214,-70 -170,-150 -90,-196'); within(skull, () => r('S', TWIN(O('0,166! 40,158 74,130 108,104 156,104! 220,120 300,200 200,300 0,300')), 5)); ink(skull, 6)
    ink(L('0,104 0,126'), 6); ink(O('-54,120 -28,146 0,126 28,146 54,120'), 8)
    pairInk(O('88,6 112,36 150,40 184,14'), 10); pairInk(L('180,18 202,30'), 6); pairInk(L('156,40 170,58'), 6); pairInk(O('92,-44 128,-58 166,-46'), 5)
    fur([[0, -140, 90, 1.3], [-70, -124, 100, 1.2], [70, -124, 80, 1.2]]); 
  })
  // twigs of gum leaves, nuts and blossom
  const twig = (t, list) => { ink(O(t), 9); for (const [u, a, l, w, b, c] of list) { const { p } = along(t, u); leafy(c, p[0], p[1], a, l, w, b, l > 230 ? 3 : 0) } }
  const puff = (x, y, a, k) => at('blossom', x, y, k, a, () => { each(9, i => { const q = pol(0, 0, 100, 10 + i * 20); ink(L([[0, 0], q]), 4) }); r('R', PUFF('-104,20! -100,60 -50,100 0,110 50,100 100,60 104,20! 50,50 0,58 -50,50', 40)); r('G', B('-44,-30! -20,-40 20,-40 44,-30! 52,20 0,44 -52,20')); ink(O('0,-40 -4,-70'), 8) })
  bold(() => {
    twig('1530,150 1440,190 1370,160 1300,200', [[.1, 110, 260, 84, 24, 'G'], [.45, 80, 300, 84, -26, 'M'], [.96, 104, 270, 84, 26, 'G'], [.7, -80, 150, 66, 16, 'M']])
    twig('1530,900 1450,900 1390,950 1330,1040', [[.2, 96, 290, 86, 26, 'M'], [.5, -110, 220, 76, -22, 'G'], [.6, 66, 260, 84, -26, 'G'], [.98, 98, 270, 84, 24, 'M']])
    twig('-30,1330 80,1300 180,1330 270,1400', [[.2, -58, 190, 72, 20, 'M'], [.35, 76, 200, 80, -20, 'G'], [.7, -46, 200, 76, 20, 'G'], [.98, 30, 230, 80, 20, 'M'], [.8, 104, 160, 72, 14, 'M']])
  }, 3)
}),
scene('kangaroo', 'Outback Hop', () => {
  bg('K')
  at('v2', 0, 0, 1, 0, () => {
    r('Y', E(1030, 400, 300), 4)
    pen(4, () => {
      const rock = F(B('-20,810! 0,690 70,610 200,590 330,606 480,590 640,610 760,690 820,810!'), 750)
      r('E', B('-20,800! -20,690! 120,640 250,664 400,706 560,800!'))
      r('R', rock); within(rock, () => { r('O', F(B('-40,700! 120,690 260,720 400,800! 400,840! -40,840!'), 750)); for (const t of ['84,626 94,650 82,676', '204,614 212,640 200,666', '60,724 68,738 60,754']) ink(F(O(t), 750), 4) })
      land('S', '-10,790 300,776 700,792 1100,774 1510,786')
      land('M', '-10,950 400,920 900,950 1510,910')
    })
    land('Y', '-10,1150 400,1120 900,1150 1510,1090', 1510, 4)
  })
  // one of the mob hops by, far off
  pen(4, () => at('hop', 285, 752, [-.74, .74], -6, () => {
    const hind = B('72,4 124,20 146,64 132,108 106,134! 102,152 122,172! 130,198 106,212! 30,224 -54,228! -70,212 -50,198! 16,190 56,176! 36,158 4,136 -6,106 10,56 36,20')
    bold(() => {
      at('hopleg', -36, -2, 1, 5, () => r('O', hind))
      r('O', B('-74,-84! -56,-150 -18,-186! -6,-140 -24,-80!')); r('B', B('-100,-90! -112,-150 -92,-192! -64,-152 -62,-90!')); r('B', B('-164,-58 -152,-80 -120,-99 -84,-112 -46,-98 -10,-64 50,-46 100,-6 140,34 200,44 270,24 330,-14! 318,36 250,84 170,100 100,104! 50,110 0,80 -36,24 -56,-36 -90,-46 -146,-38'))
      r('B', hind); r('B', B('-40,-24! -8,-18 8,20 -10,56! -48,76 -92,94! -116,92 -114,72! -88,54 -58,36! -56,12 -52,-8'))
    }, 2.5); dot(-104, -80, 6)
  }))
  bold(() => { grass(1500, 1330, 230, 5, 'G', 'M', .7) }, 3)
  at('ground2', 0, 0, 1, 0, () => land('R', '-10,1256 300,1268 700,1296 1100,1300 1510,1284', 1510, 4))

  // the mother in profile: ONE outline, from the brow over ears, nape and back to the tip of the tail, and back along haunch, long foot, pouch, arm, throat and jaw
  const head = t => t.trim().split(/\s+/).map(q => { const c = q.endsWith('!'), [x, y] = q.replace('!', '').split(',').map(Number), a = 3 * Math.PI / 180, k = 1.08; return `${(932 + k * (x * Math.cos(a) - y * Math.sin(a))).toFixed(1)},${(372 + k * (x * Math.sin(a) + y * Math.cos(a))).toFixed(1)}${c ? '!' : ''}` }).join(' ')
  const skull = head('262,58! 276,42 274,18 256,-2 222,-16 170,-32 120,-62 64,-86 6,-86 -42,-62 -66,-16'), jaw = head('40,104! 96,100 150,94 206,94 244,82 262,58!')
  const back = '842,500 800,566 738,640 668,730 604,826 552,920 508,1010 446,1100 360,1172 250,1226 140,1254 76,1284! 112,1318 220,1334 340,1318 450,1266 548,1180!'
  const foot = '548,1180! 600,1192 640,1216 648,1250 620,1288 584,1324 574,1358 594,1376! 680,1380 780,1382 880,1388 960,1400 1030,1402 1062,1386! 1036,1360 960,1346 870,1326 790,1304 752,1274 790,1228 860,1172 920,1124 950,1072!'
  const bag = '950,1072! 1012,1048 1056,992 1054,920!'
  const mum = B([skull, back, foot.split(' ').slice(1).join(' '), bag.split(' ').slice(1).join(' '), '1000,880 958,820 934,740 914,670 904,610 912,570 936,530 966,496', jaw.split(' ').slice(0, -1).join(' ')].join(' '))
  bold(() => {
    at('farear', 0, 0, 1, 0, () => r('O', B('950,300! 950,220 984,150 1030,110! 1044,170 1030,250 1000,310!')))
    at('farleg', 0, 0, 1, 0, () => r('O', B('900,1090! 990,1092 990,1136 934,1182 862,1240 876,1282 960,1304 1060,1326 1130,1336 1166,1358! 1134,1374 1060,1372 940,1360 800,1340! 740,1290! 740,1230!')))
    at('farfore', 0, 0, 1, 0, () => r('O', B('880,640! 900,584 980,570 1060,560 1116,562 1156,588 1176,632 1182,690! 1168,694 1156,668! 1152,706 1138,708 1126,676! 1116,704 1102,700 1092,652! 1050,640 1000,680 880,700!')))
    at('ear', 0, 0, 1, 0, () => { r('B', B('886,330! 846,250 842,160 880,86! 936,140 962,220 956,310!')); r('S', B('900,300! 876,240 872,180 886,134! 920,178 934,230 932,296!')) })
    at('body', 0, 0, 1, 0, () => r('B', mum))
  }, 5)
  within(mum, () => {
    at('flank', 0, 0, 1, 0, () => r('O', B('866,584! 830,624 780,700 716,790 656,886 610,980 580,1090! 1000,1100! 1000,584!')))
    at('belly', 0, 0, 1, 0, () => r('S', B('850,700! 860,690 880,680! 1020,680! 1080,820! 1080,960! 836,960! 850,860')))
    at('cheek', 0, 0, 1, 0, () => r('S', B(head('290,44! 232,30 180,32 128,26 82,42') + ' 960,446 908,500 872,556 846,606 826,640! 884,634 921,620! 1000,600! 1100,540! 1290,540!')))
    ink(B(head('240,-20! 232,2 246,22 290,34! 300,-30!')), 4, true)
  })
  ink(mum, 6)
  // the joey looks out of the pouch, its paws over the rim
  at('joey', 976, 866, 1, -5, () => {
    bold(() => {
      r('O', B('-10,-40! -26,-76 -22,-104 -2,-126! 20,-100 28,-66 22,-36!')); r('O', B('-46,-16! -82,-36 -98,-66 -94,-98! -62,-98 -24,-76 -8,-38!'))
      r('O', B('-62,120! -62,40 -56,-8 -36,-40 0,-54 38,-46 74,-22 110,-6 126,14! 118,36 88,46 68,50 72,64 74,120!'))
    }, 3)
    ink(O('-44,-44 -66,-62 -86,-82'), 4); ink(B('108,-10! 102,4 112,16 130,18! 130,-4!'), 3, true); ink(O('116,30 98,32 82,26'), 4); gaze(38, -8, 15); ink(O('14,-4 24,-26 44,-30 60,-16'), 5)
  })
  at('pouch', 0, 0, 1, 0, () => r('B', B('1054,920! 1010,950 940,960 880,944 836,908! 800,980 860,1060 950,1072! 1012,1048 1056,992')))
  at('leg', 0, 0, 1, 0, () => r('B', B(foot + ' 912,1002 846,948 760,928 676,952 612,1020 570,1100')))
  at('joeypaw', 0, 0, 1, 0, () => { for (const [x, y, a] of [[916, 944, 4], [996, 946, -12]]) at('kidpaw', x, y, 1, a, () => { r('O', B('-27,-22 -14,-34 14,-34 27,-22 28,10 18,30 0,34 -18,30 -28,10')); ink(O('-9,30 -9,16 -8,8'), 4); ink(O('10,30 10,16 9,8'), 4) }) })
  // the near arm: shoulder, elbow and forearm in one outline over the chest; then fingers, toes, eye and mouth
  // short and slim: the shoulder on the chest, the elbow held back against the ribs, a narrow paw that hangs from the wrist
  bold(() => at('nearfore', 0, 0, 1, 0, () => r('B', B('862,566 816,590 794,650 796,712 812,764! 830,776 860,768! 920,738 980,706 1014,690! 1020,712 1022,742! 1036,746 1046,722! 1054,754 1070,754 1076,722! 1088,746 1102,740 1104,712! 1106,680 1090,648 1056,628 1012,630 964,652 922,674! 934,630 926,586 900,566'))), 3)
  ink(O('1046,722 1046,706 1038,692'), 5); ink(O('1076,722 1078,704 1070,688'), 5); ink(O('922,674 900,690 886,712'), 5)
  ink(O('1002,1352 966,1360 930,1362'), 5); ink(B('1044,1372! 1064,1374 1090,1396! 1062,1400 1044,1392!'), 3, true); ink(B('1148,1342! 1166,1344 1190,1364! 1164,1367 1146,1361!'), 3, true)
  at('face', 932, 372, 1.08, 3, () => { gaze(84, -18, 22); ink(O('44,-4 58,-36 86,-48 112,-36 126,-10'), 7); ink(O('58,-34 46,-42'), 5); ink(O('72,-46 64,-58'), 5); ink(O('62,10 84,18 108,10'), 4); ink(O('254,62 214,66 176,58'), 5); for (const [x, y] of [[196, 44], [214, 50], [178, 46]]) dot(x, y, 4); ink(O('-8,26 -6,42 0,56'), 5) })
  // the coat lies from the nape to the tail and down the haunch
  strands([[760, 672, 128, .8], [660, 812, 122, .9], [576, 960, 118, .9], [486, 1120, 126, 1], [770, 850, 112, 1], [360, 1232, 152, 1], [200, 1288, 172, .9], [700, 1020, 100], [820, 1050, 125, .9], [650, 1130, 95, .9], [756, 1160, 120, .9], [890, 660, 92, .0]].slice(0, -1), 4)
  birds(560, 470, .9, 2)
  // spinifex, pebbles, and gum leaves from above
  bold(() => { grass(1490, 1524, 210, 5, 'G', 'M', .6); grass(10, 1524, 190, 5, 'M', 'G', .8) }, 3)
  at('pebble', 0, 0, 1, 0, () => { for (const [x, y, w, h, c] of [[330, 1420, 66, 30, 'E'], [420, 1434, 44, 22, 'S'], [1290, 1420, 50, 24, 'S']]) r(c, B(`${x - w},${y}! ${x - w * .8},${y - h} ${x - w * .1},${y - h * 1.5} ${x + w * .7},${y - h} ${x + w},${y}! ${x + w * .4},${y + h * .4} ${x - w * .5},${y + h * .4}`), 5) })
  const twig = '-60,196 60,166 190,190 320,150 450,164'; at('bough', 0, 0, 1, 0, () => r('B', T(twig, [24, 21, 19, 17, 15]), 6))
  at('gum', 0, 0, 1, 0, () => bold(() => { for (const [u, a, l, b, c] of [[.2, 98, 290, 24, 'G'], [.44, 86, 330, 28, 'M'], [.68, 74, 300, 26, 'G'], [.97, 50, 250, 20, 'M'], [.56, -52, 138, 12, 'G'], [.3, -60, 124, 12, 'M'], [.8, -36, 150, -12, 'G']]) { const { p } = along(twig, u); leafy(c, p[0], p[1], a, l, l < 200 ? 74 : 92, b) } }, 2))
}),
scene('sloth', 'Slow Afternoon', () => {
  bg('Y'); r('O', E(770, 420, 374))
  // the forest behind
  pen(5, () => {
    for (const [x, y, a, l, w, b, c] of [[-20, 1180, -40, 560, 220, 40, 'M'], [1530, 1130, -146, 560, 230, -40, 'M'], [-20, 560, 14, 330, 150, 30, 'G'], [1520, 520, 160, 300, 150, -30, 'G']]) leafy(c, x, y, a, l, w, b, 4)
  })
  // three long claws over the branch, then the furry paw they grow from, at (x, y)
  const hook = (x, y, c, s = 1) => at('hook', x, y, [s, 1], 0, () => { for (const u of [-38, 0, 38]) r('S', B(`${u - 15},20! ${u - 20},-60 ${u - 8},-124 ${u + 32},-150! ${u + 24},-100 ${u + 17},-40 ${u + 15},20!`)); bold(() => r(c, HAIR('-60,70! -66,20 -58,-14 -40,-26!_ -20,-34 -18,-24!_ 0,-36 20,-24!_ 40,-34 56,-14!_ 66,20 60,70! 0,84', 40, 14, .4)), 3) })
  bold(() => { r('E', LOCKS('590,340! 610,460 640,600 640,780! 800,780! 780,660^ 740,540^ 706,430^ 690,340!', .12, .03)); r('E', LOCKS('860,340! 856,450^ 850,560^ 850,680^ 850,780! 1010,780! 980,600 966,460 966,340!', .12, .03)) }, 4)
  const branch = B('-30,170! 200,210 500,240 800,230 1100,200 1530,130! 1530,250! 1300,290 1000,320 700,336 400,330 150,310 -30,290!')
  bold(() => { r('B', branch); r('B', B('1296,184! 1356,100 1390,-30! 1476,-30! 1460,80 1440,164!')) }, 4); ink(O('60,226 200,250 330,262'), 4); ink(O('1010,264 1060,260 1100,252'), 4); ink(O('470,290 540,298 600,298'), 4)
  hook(640, 326, 'E'); hook(912, 320, 'E')
  bold(() => {
    const trunkOf = HAIR('1130,640! 1180,720 1200,840 1140,970 1010,1070 830,1120 640,1090 480,1010 400,880! 420,700_ 560,620 760,700 960,690', 92, 40, .5)
    r('B', trunkOf); within(trunkOf, () => r('S', B('480,500! 1200,500! 1200,800! 1080,850 900,890 740,880 600,820!'))); ink(trunkOf, 6)
    // the hind leg: the thigh is the rump, and runs up into the shank
    r('B', LOCKS('1130,300! 1240,300! 1270,430^ 1294,560^ 1310,690^ 1308,810^ 1276,920^ 1206,1010^ 1110,1072^ 986,1104! 950,1010 954,900 990,780 1050,640 1110,460!', .12, .03))
    r('B', LOCKS('450,320! 340,320! 322,440^ 326,570^ 350,700^ 440,880! 530,890 610,820 590,700 510,570 460,450!', .12, .03))
  }, 5)
  hook(396, 352, 'B'); hook(1186, 340, 'B')
  strands([[770, 1000, 8, 1], [872, 940, -6, .8], [1090, 960, 150, 1.1], [1200, 840, 112, 1.1], [1090, 800, 106, 1], [1210, 640, 88, 1.1], [1186, 490, 82, 1], [396, 500, 88, 1.1], [690, 560, 74, .9], [910, 550, 88, .9]])
  at('head', 440, 900, 1.12, -10, () => {
    bold(() => r('B', HAIR('0,-216! 100,-220 190,-160 226,-50 216,60 160,160 70,214 0,224! -70,214 -160,160 -216,60 -226,-50 -190,-160 -100,-220', 76, 30, .5)), 5)
    r('S', SYM('0,-120! 60,-150 130,-126 172,-50 168,40 120,120 60,160 0,168'))
    pair('E', B('38,-38! 66,-66 102,-56 130,-16 138,34! 110,38 82,20 56,-8')); pairInk(O('60,-22 78,-2 102,-2 116,-14'), 8)
    r('S', SYM('0,-6! 44,8 70,50 60,92 0,104')); r('E', SYM('0,14! 34,12 46,32 26,56 0,62!')); ink(O('-96,84 -60,116 0,126 60,116 96,84'), 8); pairInk(O('84,78 98,82 104,94'), 6); 
    ink(O('0,-196 6,-170 0,-146'), 5); pairInk(O('30,-196 40,-172 34,-152'), 5); pairInk(O('-190,-60 -176,-20 -182,20'), 4); pairInk(O('-170,90 -140,130 -100,170'), 4)
  })
  // flowers and leaves of the branch
  const bloom = (x, y, q, a, n = 5) => at('bloom', x, y, q / 100, a, () => { each(n, i => at('petal', 0, 0, 1, i * 360 / n, () => { r(i % 2 ? 'R' : 'P', B('0,0! 34,-46 100,-54 124,-14! 128,14! 104,48 40,40')); ink(O('48,-3 66,-7 88,-5'), 5) })); r('Y', E(0, 0, 24)) })
  leafy('G', 180, 250, 60, 240, 116, 20, 3); leafy('M', 160, 230, 128, 230, 110, -16, 3); leafy('G', 806, 150, -34, 190, 90, 14, 0); leafy('G', 1430, 180, 40, 230, 116, 20, 3); leafy('M', 1410, 210, 96, 260, 116, -20, 3)
  bold(() => { bloom(170, 200, 118, 10); bloom(1440, 176, 124, 40); bloom(782, 136, 64, 14) }, 3)
  bold(() => at('rise', 0, 0, 1, 0, () => { leafy('M', 560, 1590, -122, 440, 160, -20, 4); leafy('G', 880, 1600, -84, 380, 150, -16, 4); leafy('M', 730, 1600, -100, 410, 160, 18, 4) }), 3)
  bold(() => { leafy('M', -20, 1420, -24, 330, 150, 30, 4); leafy('G', -10, 1572, -18, 430, 170, -30, 4); leafy('M', 640, 1560, -140, 260, 130, -20, 4); leafy('G', 720, 1560, -84, 230, 120, 16, 3); bloom(560, 1450, 96, 24); leafy('G', 1520, 1300, -160, 300, 140, 26, 4); leafy('M', 1530, 1420, 176, 420, 170, 34, 4); leafy('G', 1400, 1560, -158, 420, 160, -30, 4); bloom(1290, 1420, 136, -10); bloom(1090, 1500, 84, 30) }, 3)
}),
scene('monkeys', 'Monkeys on the Vine', () => {
  bg('Y'); r('O', E(700, 560, 560))
  // the forest behind
  pen(5, () => { for (const [x, y, a, l, w, b, c] of [[1540, 700, -160, 420, 190, 40, 'M'], [1540, 420, 170, 360, 160, -30, 'G'], [-30, 760, -30, 380, 170, 30, 'M'], [1540, 1240, -150, 420, 200, -40, 'G']]) leafy(c, x, y, a, l, w, b, 4) })
  const face = (x, y, k, a, fur, up) => at('head', x, y, k, a, () => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('S', B('150,-60! 200,-100 256,-70 262,0 226,60 160,56!')); ink(O('176,-30 210,-56 232,-24 216,18 186,26'), 5) })
      r(fur, HAIR('0,-190! 90,-186 160,-130 186,-40 180,50 140,130! 80,180_ 0,196 -80,180 -140,130! -180,50 -186,-40 -160,-130 -90,-186', 58, 18, .6))
    }, 5)
    r('S', SYM('0,-70! 40,-116 100,-116 140,-60 134,10 124,60 128,110 80,166 0,180')); 
    for (const s of [1, -1]) gaze(62 * s, -34, 25, up[0], up[1]); pairInk(O('28,-26 42,-62 74,-68 98,-40'), 8); pairInk(O('34,-92 66,-104 98,-90'), 5)
    r('P', SYM('0,16! 60,20 104,60 96,116 50,146 0,150')); pairInk(E(21, 43, 12, 6.5, 24), 2, true); ink(O('-66,84 -34,108 0,114 34,108 66,84'), 8); pairInk(O('60,74 72,82 74,94'), 5); ink(O('0,-10 -10,8 0,18'), 4)
  })
  // two vines: one across the top, one that hangs down where he holds on
  bold(() => r('G', T('-40,130 200,90 500,120 800,80 1100,130 1540,90', [30, 34, 30, 34, 32], 0, 1, false)), 4); for (const t of ['260,94 400,110 500,116', '700,86 820,82 920,96', '1180,130 1300,120 1400,104']) ink(O(t), 4)
  const rope = '190,-40 150,220 170,500 130,800 120,1100 60,1540'; bold(() => r('G', T(rope, [34, 38, 34, 38, 36], 0, 1, false)), 4)
  for (const t of ['156,150 146,240 156,330', '166,420 172,520 160,600', '140,720 128,800 132,860', '104,1190 90,1290 76,1380']) ink(O(t), 4)
  // the baby hangs on behind, looking over the shoulder of the big one
  bold(() => r('E', smB('1180,880! 1270,930 1350,1000^24 1404,1090^24 1430,1190^24 1434,1290 1420,1380 1380,1450! 1250,1480! 1160,1200')), 5)
  const back = smB('640,800! 800,826 910,846 1010,910 1140,990 1250,1100 1310,1240 1330,1400 1330,1560! 350,1560! 346,1470 366,1360 392,1240 410,1080 450,950 540,850')
  bold(() => r('B', back), 6)
  bold(() => r('S', smB('680,980! 830,1010 970,1080 1040,1230 980,1370 880,1560! 460,1560! 474,1440 484,1300 506,1160 566,1050')), 3)
  strands([[640, 1140, 96, 1], [580, 1400, 92, 1]])
  // a hand that holds something upright: the back of the hand, four fingers bent round it, the thumb hooked over from above
  const fist = () => { bold(() => { r('S', smB('-94,40 -102,-20 -80,-70 -40,-92 10,-90 40,-60 44,40 20,92 -30,108 -76,90'))
    at('finger', 0, 0, 1, 0, () => { for (const [y, l, x] of [[78, 78, -12], [40, 94, -18], [0, 100, -20], [-40, 92, -16]]) { r('S', RR(x, y - 23, l - x, 46, 23)); ink(soB(`${l - 24},${y - 9} ${l - 16},${y} ${l - 24},${y + 9}`), 4) } })
    at('thumb', 0, 0, 1, 0, () => r('S', smB('-84,-44 -72,-88 -34,-112 20,-118 62,-112 74,-92 60,-74 20,-76 -12,-66 -34,-36!')) ) }, 4); ink(soB('46,-100 56,-94 50,-84'), 4) }
  // her arm: from the shoulder down beside the belly to the elbow, then back across the belly to the banana, closed above the lap
  bold(() => r('B', smB('1040,900! 1190,960 1290,1080 1314,1230 1300,1350 1230,1400! 1120,1428 1000,1448 880,1456! 870,1322! 950,1310 1008,1262! 984,1190 976,1100 990,1000!')), 5)
  // the baby hugs her: one arm runs under its chin across her breast, the other from its shoulder over hers, bent at the elbow
  const grasp = (x, y, a) => at('hugpalm', x, y, .92, a, () => { r('S', smB('-40,4! -56,30 -52,84 -36,102 -20,88! -16,116 6,118 12,92! 22,110 44,100 42,72! 62,72 68,46 40,4!')); ink(soB('-20,88 -20,64 -16,48'), 5); ink(soB('12,92 12,66 10,50'), 5); ink(soB('42,72 36,54 30,42'), 5) })
  bold(() => { grasp(930, 1092, 84); at('hug', 0, 0, 1, 0, () => r('E', T('1090,1010 1010,1074 920,1094', [44, 42, 36], 0, 1, false))) }, 4)
  bold(() => { grasp(1192, 1228, 48); at('hug', 20, -4, 1, 0, () => r('E', smB('1170,960! 1250,960 1310,1010 1338,1080 1322,1150 1270,1206 1198,1264! 1152,1206! 1210,1160 1236,1110 1226,1070 1160,1050!'))) }, 4)
  face(1076, 856, 1.0, 10, 'E', [-.4, -.3])
  // he holds a banana before his chest: the forearm lies across the belly
  at('banana', 772, 1290, 1, 12, () => { bold(() => { r('Y', smB('-46,40! -74,-60 -60,-170 -10,-262 30,-286 40,-262! 28,-170 40,-60 66,40!')); r('Y', smB('-40,-30! -110,-60 -164,-20 -176,70! -120,50 -80,66 -36,120!')); r('Y', smB('40,-30! 100,-70 160,-40 184,40! 130,30 90,60 50,120!')) }, 4); ink(soB('-40,-60 -26,-150 0,-220'), 4); ink(soB('-60,-6 -110,0 -150,36'), 4); ink(soB('66,-10 110,-14 156,10'), 4) })
  strands([[1060, 1352, 166, 1], [1046, 1190, 82, .9]])
  // the baby's leg clasps the big one's elbow
  bold(() => at('clasp', 0, 0, 1, 0, () => {
    r('S', smB('1206,1372! 1150,1376 1104,1400 1096,1440! 1116,1452! 1108,1484 1130,1500! 1150,1496! 1170,1520 1206,1506 1240,1460!'))
    r('E', smB('1432,1240! 1396,1192 1332,1176 1266,1218 1218,1310 1186,1366! 1192,1420 1214,1464 1250,1482! 1330,1486 1396,1450 1428,1370!'))
  }), 4); ink(soB('1116,1452 1140,1444 1156,1430'), 5); ink(soB('1150,1496 1170,1480 1180,1462'), 5); strands([[1330, 1320, 132, 1]])
  at('mitt', 806, 1400, [-1.2, 1.2], 0, () => { fist() })
  // his raised arm: from the shoulder out to the bent elbow, and the forearm up to the hand on the vine
  bold(() => r('B', smB('560,860! 470,904 400,990 346,1090 304,1200! 262,1130 248,1050 246,960! 84,960! 66,1070 62,1180^26 78,1290^26 136,1388^26 230,1432 326,1400 410,1310 490,1200 560,1110 600,1030!')), 6)
  ink(soB('304,1200 300,1246 274,1284'), 6); strands([[470, 1040, 128, 1.1], [390, 1200, 128, 1], [156, 1140, 84, 1.1], [170, 1310, 62, 1]])
  at('mitt', 170, 890, [-1.3, 1.3], 8, () => { fist() })
  face(640, 590, 1.72, -3, 'B', [.3, -.3])
  at('brow', 640, 590, 1.72, -3, () => { ink(O('0,-166 5,-146 0,-122'), 4); pairInk(O('28,-162 34,-142 28,-120'), 4); pairInk(O('150,-20 158,10 150,40'), 3.5) })
  // leaves and blossoms in front
  const bloom = (x, y, q, a, n = 5) => at('bloom', x, y, q / 100, a, () => { each(n, i => at('petal', 0, 0, 1, i * 360 / n, () => { r(i % 2 ? 'R' : 'P', B('0,0! 24,-40 70,-60 116,-34! 124,0! 116,34 70,60 24,40!')); ink(O('38,0 64,-4 92,0'), 5) })); r('Y', E(0, 0, 26)) })
  bold(() => {
    leafy('M', 330, 100, 100, 210, 110, 18, 3); leafy('G', 250, 96, 60, 220, 120, -20, 3); leafy('M', 1010, 110, 62, 240, 120, 20, 3); leafy('G', 1130, 126, 100, 240, 124, -22, 3); leafy('M', 1330, 110, 74, 270, 130, 24, 3)
    leafy('G', 1560, 1560, -150, 280, 130, 20, 4); leafy('M', 1330, 1600, -76, 130, 90, -10, 2); leafy('M', 1550, 1470, -140, 160, 90, 10, 2)
    leafy('M', 20, 60, 70, 220, 110, 16, 3); bloom(1200, 110, 84, 12); bloom(120, 110, 78, 40)
  }, 3)
}),
scene('bison', 'Prairie Bison', () => {
  bg('K'); pen(4, () => { r('Y', E(1260, 270, 140)); r('M', PUFF('60,240 80,170 200,130 330,170 380,230 220,262', 96)); r('M', PUFF('1010,120 1050,76 1140,70 1190,110 1110,140', 66)); land('G', '-10,700 160,600 300,660 480,560 700,640 1000,600 1230,520 1400,610 1510,560'); land('M', '-10,780 400,730 900,780 1510,700') })
  land('G', '-10,1060 500,1020 1000,1050 1510,1000'); land('Y', '-10,1190 400,1150 900,1190 1510,1140')
  // a cloven hoof in two halves, its top at y
  const hoof = (x, y, k = 1) => at('hoof', x, y, k, 0, () => { r('E', B('-54,-4! -66,36 -72,66! -4,66! 2,30 0,2!')); r('E', B('4,2! 6,30 0,66! 68,66! 62,34 52,-4!')); })
  at('beast', 0, -86, 1, 0, () => {
  bold(() => {
    r('O', B('1290,620! 1384,650 1438,730 1446,840 1430,930! 1390,926! 1402,840 1392,764 1350,706 1286,690!')); r('B', HAIR('1436,910! 1468,980 1450,1060 1410,1120! 1376,1050 1370,970 1384,906!_', 50, 18, .5))
    r('B', B('1000,880! 1030,980 1036,1060 1050,1120 1048,1180 1040,1258! 1126,1258! 1126,1190 1130,1130 1146,1080 1140,1020 1200,940!')); hoof(1083, 1258, .84)
    // the far foreleg: a woolly trouser to the knee, then the thin shank
    r('B', B('570,900! 566,1090 578,1130 582,1190 572,1230 570,1262! 658,1262! 654,1230 646,1190 652,1130 664,1090 660,900!')); hoof(614, 1262, .82)
    rowA('O', '600,960 614,964 630,960', 30, 614, 900)
  }, 5)
  // hump, back, rump and the near hind leg in one line
  const beast = HAIR('430,640! 440,520 500,400 600,310 720,285 840,345 930,430 1000,486!_ 1100,512 1220,540 1310,620 1350,740 1340,870 1316,960 1312,1040 1326,1090!_ 1296,1140 1284,1200 1290,1290!_ 1190,1290!_ 1192,1210 1186,1140 1190,1090 1150,1020 1090,950!_ 960,990 860,1000 700,1000 480,960!_', 74, 24, .5)
  bold(() => { r('O', beast); hoof(1240, 1290, .96) }, 5)
  // the haunch and the hind leg down to the hoof
  within(beast, () => at('haunch', 0, 0, 1, 0, () => r('O', B('1250,664 1156,696 1088,780 1070,870 1094,950 1140,1010 1186,1090 1180,1140 1184,1210 1180,1310! 1400,1310! 1420,1000! 1420,740! 1340,686')))); ink(beast, 6); ink(O('1210,1100 1240,1120 1280,1110'), 5)
  // the near foreleg: knee, shank, fetlock below the woolly trouser
  bold(() => {
    r('B', B('640,900! 650,1000 676,1084 704,1146 718,1204 710,1250 708,1290! 826,1290! 822,1250 814,1204 826,1148 860,1080 890,1000 900,900!')); hoof(767, 1290, .94)
    rowA('O', '740,940 766,946 790,940', 30, 766, 900)
  }, 5)
  ink(O('742,1196 768,1206 792,1196'), 4); ink(O('590,1176 614,1184 638,1176'), 4)
  // the woolly cape: broad overlapping clumps in rows that follow the shoulder down to the forelegs, shorter towards the flank
  const cape = [...beast.slice(0, beast.findIndex(q => Math.abs(q.at(-2) - 1220) < 1 && Math.abs(q.at(-1) - 540) < 1) + 1), ['L', 1230, 1400], ['L', 430, 1400], ['Z']]
  within(cape, () => {
    // tiers of shaggy hair: each hangs in uneven tufts like the beard, over the one below it
    const tier = (c, way, out = .46, over = .16) => r(c, LOCKS(way.replace(/ (?=\S)/g, '^ ') + '! 1240,180! 380,180!', out, over)), hair = list => ink(list.split('|').flatMap(q => O(q)), 4)
    at('legfringe', 0, 0, 1, 0, () => r('S', LOCKS('500,930^ 560,980^ 610,1020^ 680,1056^ 740,1066^ 820,1060^ 876,1024^ 930,960! 820,880! 500,800!', .46, .16)))
    bold(() => tier('O', '430,850 480,910 560,960 610,984 690,1000 750,994 830,968 880,930 950,870 990,810 1050,740 1080,680 1126,600 1150,520 1160,440'), 2)
    tier('B', '430,740 490,790 540,800 620,796 680,796 754,786 812,772 876,748 916,700 970,630 1000,570 1036,490 1050,400')
    tier('O', '430,620 500,668 590,698 640,686 700,644 752,590 836,566 870,546 916,470 940,400 960,330')
    tier('S', '430,530 510,572 560,584 640,626 696,612 726,516 800,452 836,380 850,300')
    hair('520,600 540,640 570,664|620,620 640,660 662,676|720,590 736,630 744,654|800,520 820,556 826,590|880,430 896,466 894,500|560,740 580,780 610,806|660,770 676,806 700,826|870,630 892,660 896,692|960,520 980,556 984,590|770,880 790,920 800,946|880,810 902,846 900,876|980,700 1004,734 1004,766|1064,580 1084,616 1086,650|640,1010 656,1030 672,1040|760,1016 772,1036 786,1044')
  })
  ink(beast.slice(0, beast.findIndex(q => Math.abs(q.at(-2) - 1000) < 1 && Math.abs(q.at(-1) - 486) < 1) + 1), 14)
  strands([[1222, 612, 26, .9], [1210, 760, 118, 1.1], [1270, 890, 102, 1.1]])
  for (const t of ['640,320 624,370 634,420', '716,310 710,360 722,410', '790,336 794,376 784,410']) ink(O(t), 4)
  at('head', 430, 760, 1.04, 4, () => {
    bold(() => {
      r('B', E(0, 0, 40))
      // one beard from ear to ear, its strands in it
      each(5, i => r('B', i < 4 ? E(0, 0, 40) : RUFF('0,-80! 150,-80! 206,20^ 224,120^ 206,220^ 164,310^ 110,390^ 40,440! 16,456 0,480!', .3, .08)))
      pairInk(O('176,40 184,90 172,140'), 4); pairInk(O('170,180 164,230 140,280'), 4); pairInk(O('112,300 104,340 84,380'), 4); pairInk(O('44,310 42,360 28,410'), 4)
      for (const s of [1, -1]) at('side', 0, 0, [s, 1], 0, () => { r('E', B('130,-150! 210,-150 262,-200 262,-300! 320,-230 320,-130 250,-70 150,-60!')); ink(O('240,-90 276,-130 290,-190'), 4); r('O', B('130,-50! 204,-76 286,-50 350,16! 282,60 204,66 130,46!')); at('innerear', 0, 0, 1, 0, () => r('S', B('196,-24! 228,-38 268,-20 302,12! 262,28 226,28 196,18!'))); each(3, () => r('B', E(0, 0, 30))) })
      r('O', SYM('0,-190! 110,-180 180,-120 190,-20 160,80 124,160 126,220 90,270 0,284'))
    }, 5)
    r('E', SYM('0,130! 70,126 124,160 126,220 90,270 0,284')); pairInk(O('34,172 60,150 92,168 84,196'), 7); ink(L('0,196 0,226'), 6); ink(O('-60,234 0,226 60,234'), 7)
    gaze(122, -8, 20); gaze(-122, -8, 20); pairInk(O('88,4 102,-34 142,-38 160,-8'), 9); pairInk(O('94,28 122,34 150,22'), 4); pairInk(O('40,20 56,70 48,110'), 4)
    r('B', HAIR('0,-250! 100,-236 170,-170 180,-96 156,-66! 100,-62 44,-40 0,6! -44,-40 -100,-62 -156,-66! -180,-96 -170,-170 -100,-236', 52, 30, .5)); strands([[-96, -140, 106, 1], [0, -170, 90, 1], [96, -140, 74, 1]])
  })
  })
  // tufts stand between the hooves, the ground closes over their roots
  bold(() => { grass(1450, 1330, 220, 4, 'G', 'M', 1); grass(330, 1330, 210, 4, 'M', 'G', 1.4) }, 2)
  land('S', '-10,1310 200,1284 420,1296 640,1286 860,1300 1080,1288 1300,1300 1510,1276')
  // three plants of the prairie: a black-eyed Susan, a coneflower from the side, a spike of lupine
  bold(() => {
    grass(60, 1512, 230, 4, 'G', 'M'); grass(640, 1516, 200, 5, 'M', 'G'); grass(1166, 1516, 170, 3, 'G', 'M'); grass(1420, 1514, 250, 5, 'M', 'G')
    at('susan', 250, 1540, 1, -4, () => { at('susanstem', 0, 0, 1, 0, () => r('G', T('0,20 10,-90 0,-200', [17, 16, 16], 0, 1, false))); leafy('G', 6, -50, -30, 140, 66, 12); leafy('G', 6, -30, -150, 130, 66, -12); at('face', 0, -200, [1, .84], 0, () => { each(8, i => r(i % 2 ? 'R' : 'O', PET(0, 0, i * 45 + 10, 22, 104, 58, .64))); r('B', E(0, 0, 34)) }) })
    at('cone', 920, 1540, 1, 4, () => { at('conestem', 0, 0, 1, 0, () => r('G', T('0,20 8,-90 0,-200', [17, 16, 16], 0, 1, false))); leafy('G', 16, -46, -30, 116, 62, 8); for (const [a, l] of [[164, 124], [16, 124], [128, 122], [52, 122], [90, 108]]) r('R', PET(0, -210, a, 10, l, 64, .6)); r('B', smB('-58,-206! -56,-244 -34,-276 0,-288 34,-276 56,-244 58,-206! 30,-190 0,-186 -30,-190')); for (const [u, v] of [[-28, -216], [0, -208], [28, -216], [-15, -246], [16, -246]]) dot(u, v, 4) })
  }, 2)
}),
scene('otters', 'Otters Afloat', () => {
  // seen from above: two sea otters asleep and awake on the calm bay, paw in paw, one strand of kelp over both so that they do not drift apart
  bg('U')
  // the ripples run in rings round the two that float in the middle of them
  const ringOf = (w, h) => E(750, 730, w, h)
  pen(5, () => { r('K', ringOf(1300, 1250)); at('sea', 0, 0, 1, 0, () => { for (const [i, [w, h]] of [[800, 665], [640, 436], [430, 330]].entries()) r(i % 2 ? 'K' : 'U', ringOf(w, h)) }) })
  // the light lies in crescents on the water
  pen(5, () => at('gleam', 0, 0, 1, 0, () => { for (const [w, h, a, b] of [[880, 755, 233, 248], [720, 592, 192, 214], [720, 592, 326, 348], [880, 755, 292, 307]]) { const at0 = (u, t) => [750 + (w + t) * Math.cos(u * Math.PI / 180), 730 + (h + t) * Math.sin(u * Math.PI / 180)]; r('M', [...curve([0, .25, .5, .75, 1].map(f => at0(a + (b - a) * f, 18 * Math.sin(f * Math.PI)))), ...curve([1, .75, .5, .25, 0].map(f => at0(a + (b - a) * f, -18 * Math.sin(f * Math.PI)))).slice(1), ['Z']]) } }))
  // they lie turned towards each other, heads together, feet apart: everything of one turns by TILT about a point between them
  const TILT = 8, turnAt = (x, y, s) => { const a = TILT * s * Math.PI / 180, cx = 750 - 150 * s, [u, v] = [x - cx, y - 650]; return [cx + u * Math.cos(a) - v * Math.sin(a), 650 + u * Math.sin(a) + v * Math.cos(a)] }
  const spin = (sh, s) => sh.map(([o, ...v]) => { const q = [o]; for (let i = 0; i < v.length; i += 2) q.push(...turnAt(v[i], v[i + 1], s)); return q })
  // `turn` is how far the face looks to one side
  const headOf = RUFF('0,-164! 110,-152 190,-96 222,-8! 228,66^ 212,132^ 176,188^ 124,226^ 62,246^ 0,252!', .16, .05)
  const face = (c, c2, nap, turn = 0) => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r(c, smB('150,-108! 178,-142 220,-140 240,-104 230,-62 200,-34!')); ink(soB('190,-112 214,-102 212,-72'), 5) })
      r(c2, headOf)
    }, 5)
    // the dark cap reaches down to the cheeks; the pale throat runs out into the fur of the chest
    within(headOf, () => at('cap', 0, 0, 1, 0, () => r(c, syB('0,-300! 300,-300! 300,70! 236,56 190,22 140,14 90,22 40,0 0,0!')))); ink(headOf, 6)
    r('S', move(syB('0,20 50,2 110,16 142,66 124,122 66,150 0,142!'), { x: turn, y: 0 })); r('B', move(syB('0,-46 40,-42 60,-18 42,16 14,36 0,42'), { x: turn * 1.2, y: 0 }))
    at('look', turn, 0, 1, 0, () => {
    ink(soB('-24,-26 -4,-34 18,-28'), 4); ink(L('0,42 0,78'), 7); pairInk(soB('0,78 20,106 56,104 80,72'), 8)
    if (nap) pairInk(soB('74,-44 98,-20 130,-22 154,-50'), 9); else { gaze(106, -44, 26, -.3, -.36); gaze(-106, -44, 26, -.3, -.36); pairInk(soB('66,-46 82,-78 116,-88 150,-62'), 7) }
    for (const [u, v] of [[80, 46], [108, 58], [98, 86]]) { dot(u, v, 5); dot(-u, v, 5) }
    // whiskers: he has them only on the cheek that is free, the other lies behind her head
    for (const t of ['154,50 172,46 188,48', '150,76 168,78 182,84']) (nap ? pairInk : (q, w) => ink(F(q), w))(soB(t), 4); ink(O('0,-160 4,-142 0,-124'), 4); pairInk(O('30,-156 36,-140 30,-124'), 4)
    })
  }
  // one otter; s = 1: its outer side is the left one. 0,0 is the middle of the belly
  const otter = (x, y, rot, s, c, c2, bend, legs) => at('otter', x, y, [s, 1], rot, () => {
    // the long body narrows from the ribs over the hips into the flat tail
    const trunk = smB(['0,-330 100,-310 166,-230 212,-110 232,20 230,130 246,190 256,250 244,296! 206,330 168,332! 128,352 98,420', ...[[74, 500, .18], [56, 580, .5], [36, 654, .86]].map(([w, y, u]) => `${bend * u + w},${y - bend * u * .12}`), `${bend},${694 - bend * .14}`, ...[[36, 662, .8], [56, 596, .42], [74, 516, .12]].map(([w, y, u]) => `${bend * u - w},${y}`), '-98,420 -128,352 -168,332! -206,330 -244,296! -256,250 -246,190 -230,130 -232,20 -212,-110 -166,-230 -100,-310'].join(' ')), belly = syB('0,-330 90,-300 140,-200 158,-60 154,70 124,190 76,280 0,310')
    bold(() => {
      r(c, T([[0, 300], [0, 360]], [40, 40])) // under the body: it only keeps the ids of the areas after it
      // the hind feet lie spread on the water: short thighs swell from the hips, and from the ankle the foot widens into a broad fan, the skin tight between the toes
      for (const q of [1, -1]) at('foot', q * 206, 296, [q * .72, .72], -q * legs[q > 0 ? 1 : 0], () => { r(c, smB('-56,-60! -54,20 -56,70 -92,146 -98,176! -84,196 -58,188! -34,208 -8,198! 20,212 44,192! 72,196 92,170! 90,140 58,66 52,10 50,-60!')); for (const t of ['-58,188 -46,140 -32,96', '-8,198 -8,146 -6,98', '44,192 32,142 18,96']) ink(soB(t), 5) })
      r(c, trunk)
    }, 6)
    within(trunk, () => r(c2, belly)); ink(trunk, 6)
    ink(soB('-178,196 -172,240 -186,280'), 5); ink(soB('178,196 172,240 186,280'), 5)
    strands([[-20, 160, 90, 1], [bend * .24, 500, 90 - bend * .2, .9]])
  })
  otter(...turnAt(436, 800, 1), 3 + TILT, 1, 'B', 'Y', 150, [16, 4]); otter(...turnAt(1064, 800, -1), -3 - TILT, -1, 'O', 'Y', 130, [20, 6])
  // a strand of kelp rises between them, blades that grow from small floats
  const stem = '750,1680 726,1540 772,1410 732,1290 764,1190 750,1086'
  bold(() => {
    r('G', T(stem, [17, 17, 17], 0, 1, false))
    for (const [u, a, l, b, c] of [[.17, -152, 200, 18, 'G'], [.25, -28, 200, -18, 'G'], [.36, -150, 170, 18, 'G'], [.44, -30, 124, -14, 'G'], [.54, -134, 112, 12, 'G'], [.61, -44, 126, -14, 'G'], [.71, -132, 112, 10, 'G'], [.77, -48, 108, -10, 'G'], [.87, -128, 92, 8, 'G'], [.91, -52, 92, -8, 'G'], [1, -90, 110, 0, 'G']]) {
      const { p } = along(stem, u), e = pol(p[0], p[1], u < 1 ? 40 : 26, a); leafy(c, e[0], e[1], a, l, Math.max(56, l * .36), b); r('Y', E(p[0] + (e[0] - p[0]) * .7, p[1] + (e[1] - p[1]) * .7, 21, 25, a + 90)) }
  }, 3)
  // the outer arms hold a shell and a sea star on the chest
  const claw = (x, y, a) => at('claw', x, y, 1, a, () => { for (const t of ['-16,4 -14,22 -15,38', '10,4 10,24 8,40']) ink(soB(t), 5) })
  at('left', ...turnAt(436, 800, 1), 1, 3 + TILT, () => {
    bold(() => { const f = smB('-30,60! -84,14 -108,-50! -100,-88 -70,-90! -58,-120 -26,-116! 0,-138 26,-116! 58,-120 70,-90! 100,-88 108,-50! 84,14 30,60!'); at('shell', 26, -26, .98, 6, () => { r('P', f); within(f, () => { r('O', smB('-30,70! -52,-30 -70,-90! -40,-140 -26,-116! -20,-20 -8,70!')); r('O', smB('30,70! 52,-30 70,-90! 40,-140 26,-116! 20,-20 8,70!')) }); ink(f, 6) })
      r('B', smB('-130,-300! -206,-232 -244,-120 -230,-30 -176,30 -118,48 -86,44 -58,62 -22,54 -8,20 -24,-12 -58,-22 -88,-8 -112,-20 -136,-66 -140,-140 -96,-270!')) }, 5)
    claw(-60, 4, -80)
  })
  at('right', ...turnAt(1064, 800, -1), 1, -3 - TILT, () => {
    bold(() => { at('star', -30, -18, .92, 8, () => { r('P', smB(Array.from({ length: 5 }, (_, i) => [[84, -13], [112, -5], [112, 5], [84, 13], [54, 36]].map(([q, a]) => pol(0, 0, q, i * 72 - 90 + a).map(v => v.toFixed(1)).join(','))).flat().join(' '))); each(5, i => dot(...pol(0, 0, 62, i * 72 - 90), 6)); dot(0, 0, 7) })
      r('O', smB('130,-300! 206,-232 244,-120 230,-30 176,30 118,48 86,44 58,62 22,54 8,20 24,-12 58,-22 88,-8 112,-20 136,-66 140,-140 96,-270!')) }, 5)
    claw(60, 4, 80)
  })
  // the inner arms meet in the middle: his fingers show above, her paw lies over them
  bold(() => {
    r('B', smB('540,480! 530,610 552,712 602,784 664,826 712,846 760,850! 812,826 836,794! 856,778 850,752 828,748! 836,726 820,706 800,714! 798,692 774,686 760,704! 744,716 728,736 714,742! 690,700 672,640 662,570 658,480!'))
    at('herarm', 0, 0, 1, 0, () => r('O', smB('964,480! 978,610 960,712 920,790 868,846 812,874! 776,890 742,888! 728,902 704,890 706,868! 684,870 672,850 682,834! 664,824 670,800 690,798! 688,778 706,766 726,772! 762,770 806,776! 826,736 840,670 846,590 842,480!')))
  }, 5)
  r('O', E(992, 356, 20)) // lies hidden under her head, so that the ids after it do not move
  for (const t of ['800,714 792,728 788,744', '742,888 752,872 766,864', '706,868 724,856 746,850', '682,834 704,828 728,828', '690,798 712,800 734,804']) ink(soB(t), 5)
  at('head', ...turnAt(476, 336, 1), 1.02, 4, () => face('B', 'S', false, 14)); at('head', ...turnAt(992, 356, -1), 1.02, 11, () => face('O', 'S', true, 8))
  // kelp in the corners, closer to us than the two
  bold(() => { for (const [x, y, a, l, w, b, c] of [[-30, 1530, -74, 300, 110, 20, 'Y'], [-30, 1530, -38, 280, 110, -22, 'G'], [60, 1540, -14, 250, 96, -16, 'Y'], [1530, 1530, -106, 300, 110, -20, 'G'], [1530, 1530, -142, 280, 110, 22, 'Y'], [1440, 1540, -166, 250, 96, 16, 'G'], [-30, -30, 34, 270, 104, 18, 'G'], [-30, -30, 70, 250, 96, -16, 'M'], [1530, -30, 146, 270, 104, -18, 'M'], [1530, -30, 110, 250, 96, 16, 'G']]) leafy(c, x, y, a, l, w, b, y < 0 ? 0 : 3) }, 3)
}),
scene('meerkats', 'Meerkat Lookout', () => {
  bg('K'); r('Y', E(1108, 340, 286))
  pen(4, () => {
    r('M', PUFF('50,150 80,90 170,64 270,90 310,150 180,178', 84)); land('P', '-10,900 200,820 420,860 700,780 1000,850 1300,790 1510,840')
    acacia(90, 1000, 330, 'M', 'G'); acacia(1420, 1010, 380, 'G', 'M', -1); land('S', '-10,990 400,950 900,990 1510,940')
  })
  // the mound they stand on
  const mound = smB('-30,1256! 110,1238 240,1208 320,1140 430,1116 620,1112 900,1112 1080,1120 1180,1134 1246,1196 1380,1226 1530,1254! 1530,1530! -30,1530!')
  bold(() => r('Y', mound), 4)
  // heads: one in profile, looking to the left, one that looks at us
  const side = c => {
    const f = smB('-204,-10 -160,-34 -116,-56 -76,-100 -10,-120 60,-96 96,-30 88,44 40,84 -40,84 -110,72 -172,58 -208,34')
    bold(() => r(c, f), 4); within(f, () => r('S', smB('-240,0! -170,-8 -110,22 -50,44 10,44 50,62 100,60! 100,150! -240,150!'))); ink(f, 5)
    r('B', smB('-120,-12! -98,-56 -50,-74 -4,-54 14,-16! -10,16 -56,26 -96,14')); gaze(-52, -26, 23, -.3, -.36)
    ink(smB('-222,8 -214,-18 -188,-26 -170,-12 -178,8 -200,20'), 4, true); ink(soB('-200,22 -190,40 -156,46 -118,34'), 6); for (const [u, v] of [[-146, 10], [-126, 20], [-142, 28]]) dot(u, v, 3.5)
    r('B', smB('36,-26 58,-38 80,-22 84,8 70,32 46,30 36,6')); ink(soB('52,-16 66,-8 66,14'), 5); ink(soB('-30,-96 -4,-100 22,-92'), 4)
  }
  const front = c => {
    // a broad, flat head; the ears sit low at its sides, the short pointed muzzle lies inside the face
    const f = syB('0,-108 62,-102 116,-74 140,-22 134,30 108,72 66,108 0,122')
    bold(() => { pair('B', smB('118,-20! 148,-30 166,-4 158,32 124,44! 112,10'), 6); r(c, f) }, 4)
    within(f, () => r('S', syB('0,-4! 24,10 46,38 78,58 104,92 104,160 0,160!'))); ink(f, 6); pair('B', smB('24,-16 38,-52 74,-64 108,-38 104,6 70,26 36,14')); gaze(64, -20, 22, -.3, -.36); gaze(-64, -20, 22, -.3, -.36)
    ink(syB('0,38 23,36 31,52 17,69 0,73'), 2, true); ink(L('0,72 0,84'), 5); pairInk(soB('0,84 18,96 38,80'), 5.5); for (const [u, v] of [[44, 62], [54, 74]]) { dot(u, v, 3); dot(-u, v, 3) }
    ink(O('0,-88 3,-72 0,-56'), 4); pairInk(O('20,-85 24,-70 20,-58'), 4)
  }
  // the whole animal, upright on its hind feet, its feet at y = 0; `s` is the side the tail lies on
  const kat = (x, y, k, s, lean, draw, tilt, paws, front2) => at('kat', x, y, k, lean, () => {
    const b = syB('0,-770 66,-760 112,-716 142,-640 152,-540 154,-430 160,-330 182,-240 186,-170 150,-108! 70,-76! 40,-96 0,-108')
    bold(() => {
      at('tail', 0, 0, [s, 1], 0, () => { const t = smB(front2 ? '90,-190! 170,-128 226,-66 284,-10 340,20 394,20 448,-14! 430,42 370,80 298,78 222,40 160,-20 90,-110!' : '110,-150! 180,-110 236,-76 290,-86 330,-130 350,-190! 374,-110 350,-30 286,-6 200,-20 110,-60!'); r('O', t); within(t, () => r('B', front2 ? smB('368,-120! 350,30 370,140! 560,140! 560,-120!') : smB('260,-220! 312,-110 400,-60! 420,-220!'))); ink(t, 6) })
      r('O', b)
    within(b, () => {
      r('S', syB('0,-790! 40,-700 66,-560 82,-420 100,-290 94,-180 70,-60 0,-40'))
      for (const v of [-452, -390, -328]) pair('B', smB(`230,${v - 50}! 176,${v - 40} 112,${v - 8}! 176,${v + 14} 230,${v + 10}!`), 5)
    })
    ink(b, 6)
      // a leg on each side: the thigh swells from the hip to the knee in front, the shin runs down into the foot
      for (const q of [-1, 1]) at('shank', 0, 0, [q, 1], 0, () => { r('O', smB('132,-274! 180,-250 208,-196 206,-140 180,-96 162,-56 160,-20! 58,-20! 62,-58 44,-100 38,-150 58,-210 94,-254')) })
    }, 5)
    bold(() => { for (const q of [-1, 1]) at('foot', 104 * q, 0, [q, 1], 0, () => { r('O', smB('-62,-6! -66,-44 -40,-84 0,-96 42,-84 70,-46 70,-6! 48,14 26,0! 4,16 -18,2! -40,16 -62,-6!')); if (paws[q < 0 ? 0 : 1] === 'hidden') return; ink(soB('26,0 26,-20 20,-36'), 5); ink(soB('-18,2 -20,-18 -16,-36'), 5) }) }, 5)
    // arms hang from the shoulders, bent at the elbow, the paws on the belly
    for (const q of [-1, 1]) at('arm', 0, 0, [q, 1], 0, () => {
      if (paws[q < 0 ? 0 : 1] === 'hidden') return // behind the one in the middle
      if (paws[q < 0 ? 0 : 1] === 'up') { // held up before the chest
        bold(() => r('O', smB('20,-800! 70,-764 126,-722 170,-640 196,-556 190,-492 152,-460 106,-482 60,-540 22,-604 -8,-612 -30,-636 -28,-672 0,-692 34,-684 56,-656! 44,-694 28,-742 4,-786!')), 4)
        ink(soB('56,-656 74,-624 102,-596'), 5)
        ink(soB('-28,-646 -10,-646 6,-636'), 5); ink(soB('-16,-676 0,-670 14,-658'), 5); return
      }
      const [dx, dy] = paws[q < 0 ? 0 : 1], P = (u, v) => `${u + dx},${v + dy}`
      bold(() => r('O', smB(`20,-800! 70,-764 126,-722 166,-640 190,-560 196,-490 170,-434 ${P(118, -384)} ${P(84, -350)} ${P(56, -336)} ${P(32, -346)} ${P(30, -376)} ${P(50, -402)} ${P(92, -436)} 126,-476 134,-516 124,-570 104,-630 78,-690 20,-780!`)), 4)
      for (const [u, v] of [[34, -352], [48, -340]]) ink(soB(`${P(u, v)} ${P(u + 14, v - 14)} ${P(u + 28, v - 22)}`), 5)
    })
    strands([[0, -540, 90, .8], [0, -236, 90, .8]])
    at('head', 0, -850, 1, tilt, draw)
  })
  kat(446, 1240, .9, -1, -4, () => at('p', 6, -10, 1, 0, () => side('O')), 10, [[0, 0], 'hidden'])
  kat(1078, 1250, 1.03, 1, 4, () => at('p', -6, -10, [-1, 1], 0, () => side('O')), -14, [[-14, 8], 'up'])
  kat(750, 1330, 1.2, 1, 0, () => front('O'), 0, [[0, 0], [0, 10]], true)
  // cracks of the dry ground, stones half sunk in it, grass and desert flowers at its foot
  for (const t of ['330,1312 400,1324 480,1312', '690,1402 750,1412 810,1402', '1290,1296 1336,1304 1384,1296', '1010,1476 1090,1486 1180,1474']) ink(O(t), 4)
  const flower = (x, y, q, h, lean, c, c2, k = 1) => at('flower', x, y, 1, lean, () => { ink(soB(`0,0 8,${-h * .5} 0,${-h}`), 9); r('G', PET(2, -h * .24, -28, 0, q * 1.3, q * .56, .5)); r('M', PET(2, -h * .12, -152, 0, q * 1.3, q * .56, .5)); at('face', 0, -h, [q / 100, q / 100 * k], 0, () => { each(8, i => r(i % 2 ? c : c2, move(smB('16,0! 40,-27 78,-34 100,0 78,34 40,27'), { rot: i * 45 + 10 }))); r('B', E(0, 0, 32)) }) })
  bold(() => {
    grass(34, 1520, 240, 3, 'G', 'M', 1.2); grass(1452, 1520, 260, 5, 'M', 'G', 1.4); grass(640, 1520, 100, 4, 'M', 'G', 1.4); grass(850, 1524, 90, 3, 'G', 'M', 1.4)
    flower(236, 1550, 84, 168, 3, 'R', 'P'); flower(446, 1560, 80, 92, 6, 'P', 'R', .85); flower(1366, 1545, 82, 116, 4, 'P', 'R')
  }, 3)
}),
scene('redpanda', 'Red Panda Bough', () => {
  bg('K'); r('Y', E(560, 560, 520)); 
  pen(4, () => { land('L', '-10,1090 200,960 420,1070 640,930 900,1080 1180,950 1510,1060'); at('wood', 0, 0, 1, 0, () => r('M', B('-60,1560! -60,1110! 700,1110 1560,1070! 1560,1560!'))) })
  // the crowns of the trees far below
  ink([[70, 1236], [930, 1260], [1300, 1420], [1420, 1210]].flatMap(([x, y]) => [...ARC(x, y, 40, 190, 350), ...ARC(x + 62, y + 18, 34, 215, 380)]), 4)
  const limb = B('1290,1000! 1350,800 1380,560 1420,300 1530,60! 1530,1000!'), bough = B('-30,930! 200,956 450,980 700,966 950,930 1200,900 1530,850! 1530,1090! 1300,1116 1100,1130 900,1156 600,1180 300,1160 -30,1130!')
  bold(() => { r('E', limb); r('E', bough) }, 4)
  for (const t of ['1440,420 1430,560 1420,680', '1490,260 1480,420 1484,540', '1400,700 1390,800 1370,870', '1470,640 1464,760 1450,850', '60,1040 200,1060 300,1062', '40,1096 180,1112 300,1114']) ink(O(t), 4)
  // a bushy tail over the edge, its rings all of a size
  // thirteen tufts stand along each edge, and every ring begins and ends in the notch between two of them
  const way = '1060,800 1200,860 1300,980 1300,1130 1220,1270 1090,1370', N = 13, wide = [60, 90, 104, 106, 98, 44]
  const side = s => { const w = Array.from({ length: N + 1 }, (_, k) => { const { p, t: v } = along(way, k / N), l = Math.hypot(...v), t = [v[0] / l, v[1] / l], n = [-t[1] * s, t[0] * s], q = k / N * 5, j = Math.min(4, Math.floor(q)), h = wide[j] + (wide[j + 1] - wide[j]) * (q - j); return { p: mix(p, t, 0, n, h), t, n } }); return { w, c: tufts(w, 26, 1.2) } }
  const [near, far] = [side(1), side(-1)], over = (a, b, t) => ['C', ...mix(a, t, 42, [0, 0], 0).map((v, i) => v + (b[i] - a[i]) * .25), ...mix(b, t, 42, [0, 0], 0).map((v, i) => v + (a[i] - b[i]) * .25), ...b]
  const reach = (i, k) => { const a = near.w[i], b = near.w[k], c = far.w[k], d = far.w[i], back = revA([['M', ...d.p], ...far.c.slice(2 * i, 2 * k)]); return [['M', ...a.p], ...near.c.slice(2 * i, 2 * k), over(near.c[2 * k - 1].slice(-2), back[0].slice(1), b.t), ...back.slice(1), over(d.p, a.p, a.t), ['Z']] }
  const tail = reach(0, N)
  bold(() => {
    r('O', tail)
    r('O', HAIR('600,600! 700,460 860,410 1020,440 1150,550 1220,710 1210,860 1120,980!_ 900,1020 700,1000 600,900!_', 90, 26, .6))
  }, 5)
  each(5, i => r('S', reach(3 + 2 * i, 4 + 2 * i)))
  bold(() => r('O', HAIR('600,600! 700,460 860,410 1020,440 1150,550 1220,710 1210,860 1120,980!_ 900,1020 700,1000 600,900!_', 90, 26, .6)), 5)
  strands([[970, 520, 36, 1.1], [1080, 640, 56, 1.1]])
  bold(() => {
    // the haunch crouched on the bough with its foot before it, chest fur, forelegs from under the cheeks
    r('O', LOCKS('850,1030! 806,930 830,810 920,730 1030,716 1130,764 1200,860! 1216,960^ 1170,1050! 1000,1070', .12, .03))
    r('B', HAIR('380,840!_ 740,840!_ 740,1080! 650,1104 560,1112 470,1104 380,1080!_', 62, 22, .5))
    for (const [x, s] of [[330, 1], [770, -1]]) at('arm', x, 0, [s, 1], 0, () => { r('B', HAIR('-50,800! -100,890 -106,980 -74,1080!_ -100,1120 -100,1160 -72,1170!_ -66,1200 -26,1204 -14,1178!_ 0,1204 42,1200 46,1172!_ 72,1172 86,1140 56,1084!_ 96,1000 134,950 190,900 200,800!_', 70, 18, .5)); for (const [u, v] of [[-50, 1200], [16, 1202], [66, 1172]]) ink(B(`${u - 8},${v - 4}! ${u + 10},${v - 4}! ${u + 6},${v + 16} ${u - 4},${v + 28}!`), 2, true); ink(O('-14,1178 -16,1150 -10,1130'), 5); ink(O('46,1172 40,1148 42,1128'), 5); strands([[-34, 960, 96, 1], [20, 1060, 90, .9]]) })
  }, 5)
  ink(soB('872,1040 890,976 950,938 1030,940 1092,984 1112,1040'), 6) // the lower leg, folded under the haunch
  bold(() => paw(1000, 1132, .98, 'B', -6, true), 5); strands([[552, 1000, 90, 1], [960, 830, 118, 1.1], [1110, 860, 82, 1]])
  at('head', 540, 660, 1.08, -4, () => {
    bold(() => {
      for (const s of [1, -1]) at('ear', 0, 0, [s, 1], 0, () => { r('S', LOCKS('80,-170! 104,-250 156,-318 224,-358 284,-366 318,-344 334,-290! 334,-220^ 312,-150^ 260,-80!', .22, .05)); r('B', B('176,-180! 184,-244 220,-294 266,-312 292,-280 286,-200 250,-130!')); r('S', B('140,-130! 156,-196 196,-250 244,-272! 252,-220 244,-160 226,-90!')) })
      r('O', HAIR('0,-232! 110,-230 200,-180 256,-90 280,0_! 330,60! 270,150 170,210 80,236 0,244_! -80,236 -170,210 -270,150 -330,60! -280,0! -256,-90 -200,-180 -110,-230', 84, 22, .6))
    }, 5)
    for (const s of [1, -1]) at('side', 0, 0, [s, 1], 0, () => {
      r('S', B('50,-86! 74,-140 120,-150 160,-116! 140,-90 96,-78')); r('S', B('164,2! 206,-24 262,0 312,62! 270,128 196,176! 212,120 204,64')); r('B', B('96,30! 144,34 176,78 188,132 172,190! 144,208 116,212 116,212! 124,164 114,112 96,74'))
    })
    r('S', SYM('0,36! 54,40 96,90 104,156 60,204 0,212')); pairInk(O('62,-18 88,-44 126,-44 152,-14'), 8); gaze(108, -10, 28); gaze(-108, -10, 28)
    r('E', SYM('0,56! 44,54 58,76 34,106 0,118!')); ink(L('0,118 0,148'), 7); pairInk(O('0,148 26,170 58,158'), 7); pairInk(O('16,-206 22,-170 18,-130'), 4); ink(O('0,-190 2,-150 0,-110'), 4); pairInk(O('230,30 260,48 280,72'), 4); pairInk(O('214,64 240,88 250,112'), 4)
  })
  // leaves around
  for (const [x, y, a, l, c] of [[1376, 600, 206, 176, 'G'], [1420, 330, 168, 220, 'M'], [1426, 310, 216, 200, 'G']]) leafy(c, x, y, a, l, 104, 18, 3)
  bold(() => { const twig = '-30,1390 160,1360 360,1376 560,1350 760,1376 890,1400'; ink(O(twig), 9); for (const [u, a, l, b, c] of [[.1, -44, 170, 16, 'G'], [.2, 34, 150, -14, 'Y'], [.36, -132, 160, 18, 'Y'], [.44, 28, 160, -16, 'G'], [.58, -36, 170, 18, 'G'], [.66, 38, 150, -14, 'Y'], [.8, -46, 160, 16, 'Y'], [.86, 50, 130, -12, 'G'], [.99, 14, 130, 10, 'Y']]) { const { p } = along(twig, u); leafy(c, p[0], p[1], a, l, 92, b, 3) } }, 2)
  ink(O('-20,250 60,220 122,214'), 9); for (const [x, y, a, l, c] of [[20, 234, 76, 200, 'M'], [120, 214, -36, 200, 'G']]) leafy(c, x, y, a, l, 100, 16, 3)
})
]
