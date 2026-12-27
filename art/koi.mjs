import * as s from './shapes.mjs'
import { scene, r, ink, dot, at, bg, pen, bold, within, along, B, O, P, E, L, pol } from './kit.mjs'
import { named, put, bloom } from './scenic.mjs'

// A koi seen from above, along a bent spine from nose to tail. put(t, shape): x runs along and y across the body from the point t.
const W = [60, 92, 110, 115, 110, 97, 78, 58, 42, 34]
const width = t => { const f = Math.min(W.length - 1.0001, Math.max(0, t) * (W.length - 1)), i = Math.floor(f), u = f - i, g = j => W[Math.max(0, Math.min(W.length - 1, j))]; return .5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * u + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * u * u + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * u ** 3) }
const koi = (name, spine, k, side, [body, patch, fin, face], spots) => at(name, 0, 0, 1, 0, () => {
  const local = (t, a, b) => { const { p, t: q } = along(spine, t); return [p[0] + q[0] * a * k - q[1] * b * k, p[1] + q[1] * a * k + q[0] * b * k] }
  const on = (t, sh, m = 1) => sh.map(([o, ...v]) => [o, ...Array.from({ length: v.length / 2 }, (_, i) => local(t, v[2 * i], v[2 * i + 1] * m)).flat()])
  const edge = (from, to, m, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n; return local(t, 0, m * width(t)) })
  const whole = s.curve([local(0, -62, 0), local(0, -50, 34), ...edge(.02, .97, 1), local(1, 14, 20), local(1, 14, -20), ...edge(.97, .02, -1), local(0, -50, -34)], true)
  bold(() => {
    for (const m of [1, -1]) {
      r(fin, on(.27, B('-34,84! -10,140 40,206 110,244 176,246! 190,196 164,144 110,104 40,84!'), m)); if (m < 0) r(fin, on(.62, B('-24,70! 0,104 44,134 96,140! 100,104 66,74 30,60!'), m))
    }
    r(fin, on(1, B('-20,-24! 40,-54 104,-110 180,-150 264,-154 330,-116! 266,-104 216,-66 190,-8! 236,16 288,54 334,118! 260,130 180,118 104,88 40,50 -20,24!')))
    r(body, whole)
  }, 6)
  for (const m of [1, -1]) { for (const q of ['24,116 70,168 128,216', '46,112 104,160 158,196', '68,108 124,140 166,162']) ink(on(.27, O(q), m), 5); if (m < 0) for (const q of ['20,86 44,108 74,122', '40,80 64,96 88,108']) ink(on(.62, O(q), m), 4) }
  for (const q of ['26,-20 100,-68 180,-118 266,-128', '34,-8 100,-38 164,-66', '34,10 100,38 170,64', '26,22 100,66 180,98 272,106']) ink(on(1, O(q)), 5)
  // Scales in even rows that run on under the contour; the patches of color lie over them, with a few scales of their own
  const len = spine.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - spine[i][0], p[1] - spine[i][1]), 0) / k, scale = (t, b) => on(t, O([[-4, b - 19], [10, b - 14], [19, b], [10, b + 14], [-4, b + 19]]))
  within(whole, () => {
    for (let j = 0; ; j++) { const t = .235 + j * 24 / len; if (t > .985) break; for (let i = -4; i <= 4; i++) ink(scale(t, (i + (j % 2 ? .5 : 0)) * 38), 3) }
    for (const [t, sh, marks] of spots) { r(patch, on(t, B(sh)), 6); for (const [a, b] of marks) ink(on(t, O([[a - 8, b - 34], [a + 8, b - 28], [a + 15, b - 16], [a + 6, b - 2], [a + 8, b + 4], [a + 15, b + 16], [a + 8, b + 28], [a - 8, b + 34]])), 3) }
  })
  ink(whole, 6)
  // Head: a smooth crown, a gill cover on each side, eyes, nostrils and four barbels
  const head = s.join(s.curve([local(0, -62, 0), local(0, -50, 34), ...edge(.02, .2, 1, 4), local(.2, 26, 74), local(.2, 34, 36), local(.2, 26, 0), local(.2, 34, -36), local(.2, 26, -74), ...edge(.2, .02, -1, 4), local(0, -50, -34)], true))
  within(whole, () => r(face, head)); within(whole, () => { for (const m of [1, -1]) r(fin, on(.1, B('-8,150! -10,96 -2,58 30,40 70,46 104,66 116,100! 116,150!'), m)) }); ink(whole, 6)
  r(patch, on(.06, B('-44,0 -10,-20 44,-22 84,0 44,22 -10,20')), 6)
  for (const m of [1, -1]) { ink(on(.03, E(6, 53, 15), m), 5); dot(...local(.03, 3, 54 * m), 7); ink(on(0, E(-34, 16, 4)), 3, true); ink(on(0, E(-34, -16, 4)), 3, true); ink(on(0, O('-46,36 -70,54 -82,86 -106,98'), m), 7); ink(on(0, O('-56,18 -86,22 -104,42'), m), 6); ink(on(.1, O('30,64 58,66 80,84'), m), 4) }
  ink(on(0, O('-50,-15 -43,0 -50,15')), 5)
  // The back fin, folded to one side
  const rib = [.33, .4, .47, .54, .61, .68, .74], hi = [0, 30, 42, 44, 38, 24, 0]
  r(fin, [...s.curve(rib.map((t, i) => local(t, i * 3, side * hi[i]))), ...s.curve([...rib].reverse().map(t => local(t, 0, -side * 5))).map(([o, ...v], i) => i ? [o, ...v] : ['L', ...v]), ['Z']], 7)
  rib.slice(1, -1).forEach((t, i) => ink(L([local(t, 0, 0), local(t, i * 2 + 6, side * hi[i + 1] * .72)]), 4))
})

// A lily pad with a notch at `notch` degrees, forked veins and drops of dew.
const pad = (x, y, R, notch, c, dew = []) => {
  const a = Array.from({ length: 25 }, (_, i) => pol(x, y, R * (1 + .01 * Math.sin(i * 1.1)), notch + 13 + i * (334 / 24)))
  bold(() => r(c, [['M', ...pol(x, y, R * .1, notch)], ['L', ...a[0]], ...s.curve(a).slice(1), ['Z']]), 3)
  for (let i = 1; i < 9; i++) { const v = notch + i * 40; ink(s.join(O([pol(x, y, R * .18, v), pol(x, y, R * .4, v + 2), pol(x, y, R * .62, v)]), L([pol(x, y, R * .62, v), pol(x, y, R * .84, v - 8)]), L([pol(x, y, R * .62, v), pol(x, y, R * .84, v + 8)])), 4) }
  for (const [u, v, q] of dew) { r('K', E(u, v, q), 5); ink(O([[u - q * .5, v], [u - q * .3, v - q * .4], [u, v - q * .55]]), 4) }
}
// A water lily from the side: pointed petals in three rows
const lotus = (x, y, k, c, c2) => at('lotus', x, y, k, 0, () => {
  const pet = (px, py, a, l, w) => put(B(`0,0! ${l * .2},${-w * .36} ${l * .56},${-w * .5} ${l * .84},${-w * .24} ${l},0! ${l * .84},${w * .24} ${l * .56},${w * .5} ${l * .2},${w * .36}`), px, py, a)
  const vein = (px, py, a, l) => { for (const u of [-1, 0, 1]) ink(put(O(`${l * .5},${u * 12} ${l * .68},${u * 15} ${l * (u ? .8 : .88)},${u * 9}`), px, py, a), 4) }
  bold(() => {
    for (const [a, l, w, py, q] of [[-118, 226, 112, 0, c2], [-62, 226, 112, 0, c2], [-146, 232, 116, 10, c], [-34, 232, 116, 10, c], [-173, 226, 104, 26, c2], [-7, 226, 104, 26, c2]]) { r(q, pet(0, py, a, l, w)); vein(0, py, a, l) }
    r(c, pet(0, 60, -90, 226, 128)); vein(0, 56, -90, 226); r('Y', B('-136,20! -80,14 -40,34 0,66! 40,34 80,14 136,20! 104,74 50,108 0,116 -50,108 -104,74'))
  }, 4)
  ink([...O('-96,44 -62,56 -30,84'), ...O('96,44 62,56 30,84'), ...L('0,84 0,100')], 4)
})

export default named(scene('koi', 'Koi Pond', () => {
  bg('K', 4)
  at('ripple', 0, 0, 1, 0, () => pen(4, () => { r('U', E(545, 540, 452, 430)); r('K', E(550, 540, 390, 336)); r('U', E(1000, 1080, 440, 458)); r('K', E(1000, 1080, 346, 346)) }))
  koi('koi-a', [[262, 776], [366, 582], [560, 450], [765, 446], [905, 552]], 1.06, -1, ['S', 'O', 'Y', 'S'], [[.4, '-86,-140! -40,-60 20,-20 70,-40 90,-140!', [[-6, -70], [34, -66]]], [.44, '-60,160! -50,70 0,40 60,54 110,160!', [[20, 84]]], [.84, '-60,-90! -76,-30 -56,20 -70,90! 40,90! 56,20 30,-20 44,-90!', [[-10, -14], [-34, 20]]]])
  koi('koi-b', [[1292, 868], [1206, 1074], [1010, 1186], [800, 1168], [650, 1056]], 1.06, 1, ['S', 'R', 'O', 'Y'], [[.36, '-70,-160! -70,-70 -10,-34 50,-60 70,-160!', [[0, -78]]], [.52, '-90,160! -70,70 -10,30 60,30 100,160!', [[-10, 70], [40, 66]]], [.82, '-50,-90! -40,-20 -64,30 -40,90! 50,90! 34,30 60,-20 40,-90!', [[-4, -10], [20, 24]]]])
  pad(1262, 262, 280, 40, 'G', [[1120, 470, 27], [1250, 505, 24]]); pad(900, 96, 142, 76, 'M'); pad(222, 1232, 262, 128, 'G'); pad(556, 1392, 142, -120, 'M'); pad(112, 176, 176, 100, 'M'); pad(1444, 1450, 170, 130, 'G'); pad(1440, 676, 136, 170, 'M')
  lotus(1240, 290, 1.03, 'P', 'R'); bold(() => { bloom(204, 1234, 1.98, { n: 12, c: 'P', c2: 'R', heart: 'R', tip: 'point', core: 24, wide: 1.15 }); bloom(204, 1234, 1.24, { n: 8, c: 'P', c2: 'R', heart: 'Y', turn: 10, tip: 'point', core: 28, veins: 0, wide: 1.05 }) }, 4)
  for (const [x, y, k] of [[66, 860, .8], [670, 60, .8], [1130, 1480, .7], [1000, 880, .9], [40, 480, .5], [820, 1000, .8]]) ink([...put(O('-60,0 -30,-14 0,0 30,12 60,-2'), x, y, 0, k), ...put(O('-16,26 10,18 36,30'), x, y, 0, k)], 4)
}), { 'a-1': 'water' })
