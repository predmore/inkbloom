// Stained glass: thick lead lines cut the background and the figures into panes. Lines drawn with lead() split
// whatever lies below them, and the build makes a region of every pane.
import * as s from './shapes.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }, W = 11
const glass = (...a) => { const d = s.drawing(...a), add = d.region; d.region = (n, c, sh, w = W) => add(n, c, sh, w); d.lead = (...p) => d.ink(s.line(...p), W); return d }

export const rosewindow = (() => {
  const d = glass('rosewindow', 'Cathedral Rose', ['blue', 'red', 'yellow', 'lilac', 'green', 'sky', 'rose', 'orange'])
  const r = d.region, C = 750
  r('frame', 'blue', s.rect(0, 0, 1500, 1500))
  each(4, i => { const a = 45 + i * 90, p = s.polar(C, C, 915, a); r('corner-' + (i + 1), 'red', s.ellipse(...p, 118)); each(4, j => r(`corner-leaf-${i + 1}-${j + 1}`, 'yellow', s.petal(...p, j * 90 + 45, 14, 100, 74))) })
  each(24, i => r('rim-' + (i + 1), ['red', 'sky', 'yellow'][i % 3], s.sector(C, C, 640, 735, i * 15, i * 15 + 15)))
  each(12, i => { const a = i * 30; r('arch-' + (i + 1), i % 2 ? 'lilac' : 'green', s.sector(C, C, 400, 640, a - 15, a + 15)); r('medal-' + (i + 1), i % 2 ? 'yellow' : 'orange', s.ellipse(...s.polar(C, C, 548, a), 88)); r('gem-' + (i + 1), i % 2 ? 'red' : 'blue', s.star(...s.polar(C, C, 548, a), 64, 4, .58, a)) })
  each(12, i => r('lancet-' + (i + 1), i % 2 ? 'blue' : 'sky', s.petal(C, C, i * 30 + 15, 150, 462, 138, .68)))
  r('inner', 'yellow', s.ellipse(C, C, 262)); each(8, i => r('petal-' + (i + 1), i % 2 ? 'rose' : 'red', s.petal(C, C, i * 45, 30, 259, 150, .62))); r('heart', 'yellow', s.ellipse(C, C, 74), W); r('heart-gem', 'blue', s.ellipse(C, C, 40))
  return d
})()

export const tulips = (() => {
  const d = glass('tulips', 'Glass Tulips', ['sky', 'mint', 'red', 'orange', 'yellow', 'green', 'lilac', 'rose', 'blue'])
  const r = d.region
  r('border', 'blue', s.rect(0, 0, 1500, 1500))
  each(6, i => { for (const [k, x] of [['l', 25], ['r', 1375]]) r(`tile-${k}-${i + 1}`, i % 2 ? 'lilac' : 'yellow', s.poly([x + 50, 330 + i * 190], [x + 100, 425 + i * 190], [x + 50, 520 + i * 190], [x, 425 + i * 190])) })
  const arch = [['M', 150, 1440], ['L', 150, 700], ['C', 150, 330, 420, 60, 750, 60], ['C', 1080, 60, 1350, 330, 1350, 700], ['L', 1350, 1440], ['Z']]
  r('light', 'sky', arch)
  const inside = [[[150, 760], [480, 640], [1020, 700], [1350, 560]], [[150, 1010], [470, 930], [1030, 980], [1350, 880]]]
  r('light-mid', 'mint', [['M', 150, 760], ['L', 480, 640], ['L', 1020, 700], ['L', 1350, 560], ['L', 1350, 880], ['L', 1030, 980], ['L', 470, 930], ['L', 150, 1010], ['Z']])
  r('moon', 'yellow', s.ellipse(1010, 330, 120))
  for (const p of [[[480, 640], [326, 241]], [[480, 640], [560, 470], [590, 85]], [[1020, 700], [1010, 450]], [[1010, 210], [990, 105]], [[1130, 330], [1275, 380]], [[890, 330], [575, 330]], [[470, 930], [480, 640]], [[1030, 980], [1020, 700]], [[470, 930], [520, 1440]], [[1030, 980], [990, 1440]], [[160, 1230], [490, 1180]], [[1010, 1200], [1340, 1130]]]) d.lead(...p)
  // Stems and leaves in two tones, flowers of six panes
  const leaf = (n, x, y, a, l, w) => { const st = s.petal(x, y, a, 0, l, w, .45); r(n, 'green', st); d.lead([x, y], s.polar(x, y, l, a)) }
  r('stem-2', 'green', s.tube([[750, 1460], [750, 1000], [750, 620]], [27, 26, 25], 0, 1, false)); r('stem-1', 'green', s.tube([[690, 1460], [600, 1200], [410, 900]], [27, 26, 25], 0, 1, false)); r('stem-3', 'green', s.tube([[810, 1460], [900, 1200], [1090, 960]], [27, 26, 25], 0, 1, false))
  leaf('leaf-1', 640, 1470, -148, 480, 190); leaf('leaf-2', 860, 1470, -32, 480, 190); leaf('leaf-3', 730, 1470, -100, 470, 130); leaf('leaf-4', 775, 1470, -76, 560, 130)
  const tulip = (n, x, y, k, rot, c) => { const f = sh => s.move(sh, { x, y, rot, sx: k })
    r(n + '-back-l', c[1], f(s.petal(0, 150, -112, 40, 470, 170, .55))); r(n + '-back-r', c[1], f(s.petal(0, 150, -68, 40, 470, 170, .55)))
    r(n + '-mid', c[2], f(s.petal(0, 160, -90, 0, 460, 210, .55)))
    r(n + '-left', c[0], f([['M', 0, 190], ['C', -190, 180, -260, 20, -215, -190], ['C', -110, -110, -20, 20, 0, 190], ['Z']])); r(n + '-right', c[0], f([['M', 0, 190], ['C', 190, 180, 260, 20, 215, -190], ['C', 110, -110, 20, 20, 0, 190], ['Z']]))
    for (const m of [-1, 1]) d.ink(f(s.soft([-6 * -m, 176], [150 * m, 40], [214 * m, -186])), W) }
  tulip('tulip-1', 405, 770, .8, -18, ['red', 'rose', 'orange']); tulip('tulip-3', 1095, 840, .8, 16, ['lilac', 'rose', 'red']); tulip('tulip-2', 750, 480, 1, 0, ['orange', 'red', 'yellow'])
  r('base', 'lilac', s.rect(110, 1425, 1280, 90)); for (const x of [320, 535, 750, 965, 1180]) d.lead([x, 1425], [x, 1500])
  return d
})()

export const hummingbird = (() => {
  const d = glass('hummingbird', 'Glass Hummingbird', ['green', 'mint', 'blue', 'sky', 'red', 'yellow', 'orange', 'rose', 'lilac'])
  const r = d.region
  // Slanted panes of sky
  r('sky', 'sky', s.rect(0, 0, 1500, 1500)); r('sky-b', 'yellow', s.poly([-20, -20], [520, -20], [300, 420], [-20, 560])); r('sky-c', 'mint', s.poly([1040, -20], [1520, -20], [1520, 330], [1150, 420])); r('sky-d', 'mint', s.poly([-20, 980], [330, 900], [470, 1210], [380, 1520], [-20, 1520])); r('sky-e', 'yellow', s.poly([900, 1130], [1140, 960], [1520, 1080], [1520, 1520], [820, 1520]))
  for (const p of [[[300, 420], [560, 620]], [[520, -5], [700, 260], [1150, 420]], [[330, 900], [500, 760]], [[-5, 760], [330, 900]], [[900, 1130], [640, 890]], [[470, 1210], [640, 1180], [840, 1420]], [[1150, 420], [1505, 720]], [[1140, 960], [1235, 492]], [[160, 940], [200, 1505]], [[170, 480], [60, -5]], [[1200, 1505], [1240, 995]]]) d.lead(...p)
  // Trumpet flowers on a vine
  r('vine', 'green', s.tube([[1520, 60], [1390, 190], [1420, 420], [1330, 600], [1400, 840], [1330, 1080], [1420, 1300], [1380, 1530]], [26, 26, 25, 25, 26, 26, 26, 26]))
  const trumpet = (n, x, y, a, k) => { const f = sh => s.move(sh, { x, y, rot: a, sx: k }); r(n + '-cup', 'green', f(s.blob([10, -34], [90, -40], [100, 0], [90, 40], [10, 34], [-10, 0]))); r(n + '-tube', 'orange', f([['M', 84, -36], ['C', 180, -50, 230, -70, 300, -130], ['L', 300, 130], ['C', 230, 70, 180, 50, 84, 36], ['Z']])); each(3, i => r(`${n}-lobe-${i + 1}`, i % 2 ? 'rose' : 'red', f(s.petal(262, (i - 1) * 62, (i - 1) * 40, 0, 172, 124, .55)))) }
  trumpet('flower-1', 1390, 250, 160, .82); trumpet('flower-2', 1370, 1130, 188, .86)
  for (const [i, x, y, a, l] of [[1, 1360, 590, -20, 200], [2, 1390, 830, 20, 180], [3, 1420, 420, 150, 0], [4, 1400, 1340, 215, 250]]) if (l) { r('leaf-' + i, 'green', s.petal(x, y, a, 0, l, 130)); d.lead(s.polar(x, y, 10, a), s.polar(x, y, l, a)) }
  // The bird: far wing, tail, body in panes, near wing
  each(5, i => r('far-feather-' + (i + 1), ['lilac', 'sky', 'blue'][i % 3], s.petal(640, 700, -128 + i * 17, 60, 560 - Math.abs(i - 1.5) * 34, 150, .68)))
  each(4, i => r('tail-' + (i + 1), i % 2 ? 'blue' : 'red', s.petal(360, 1090, 112 + i * 21, -20, 430 - i * 24, 128, .66)))
  const spine = [[300, 1150], [440, 1000], [560, 840], [700, 690], [830, 590]], wide = [46, 118, 150, 116, 74]
  each(4, i => { const a = i / 4, b = (i + 1) / 4, q = [0, .33, .66, 1].map(t => a + (b - a) * t), w = t => { const f = Math.min(3.999, t * 4), k = Math.floor(f); return wide[k] + (wide[k + 1] - wide[k]) * (f - k) }
    const P = (t, m) => { const { p, t: v } = s.along(spine, t), h = w(t) * m; return [p[0] - v[1] * h, p[1] + v[0] * h] }
    r('back-' + (i + 1), ['green', 'mint', 'green', 'mint'][i], s.poly(...q.map(t => P(t, -1)), ...[...q].reverse().map(t => P(t, -.12)))); r('breast-' + (i + 1), ['yellow', 'orange', 'yellow', 'red'][i], s.poly(...q.map(t => P(t, -.12)), ...[...q].reverse().map(t => P(t, 1)))) })
  r('head', 'green', s.ellipse(872, 556, 104, 94, -20)); r('mask', 'red', [['M', 790, 612], ['C', 860, 590, 920, 585, 972, 556], ['C', 965, 640, 880, 680, 806, 650], ['Z']]); d.ink(s.ellipse(894, 532, 17), 4, true)
  d.ink(s.poly([962, 520], [1250, 368], [976, 556]), 5, true)
  each(6, i => r('feather-' + (i + 1), ['blue', 'lilac', 'sky'][i % 3], s.petal(610, 850, 188 + i * 14.5, 70, 590 - Math.abs(i - 2) * 28, 150, .7))); each(4, i => r('covert-' + (i + 1), i % 2 ? 'rose' : 'orange', s.petal(620, 850, 196 + i * 20, 20, 300, 116, .62)))
  r('shoulder', 'yellow', s.ellipse(618, 846, 62))
  return d
})()

export const sunrise = (() => {
  const d = glass('sunrise', 'Glass Sunrise', ['yellow', 'orange', 'red', 'rose', 'lilac', 'blue', 'sky', 'green', 'mint'], 'ray-1-2 ray-12-2')
  const r = d.region, X = 750, Y = 830
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  const bands = [[215, 400], [400, 640], [640, 1160]]
  each(12, i => bands.forEach(([a, b], j) => r(`ray-${i + 1}-${j + 1}`, [['orange', 'yellow'], ['rose', 'orange'], ['lilac', 'sky']][j][i % 2], s.sector(X, Y, a, b, 180 + i * 15, 195 + i * 15))))
  r('sun', 'yellow', s.ellipse(X, Y, 215)); each(5, i => r('sun-wedge-' + (i + 1), i % 2 ? 'orange' : 'red', s.sector(X, Y, 95, 160, 180 + i * 36, 216 + i * 36)))
  for (const [k, x, y, q] of [['left', 330, 330, .9], ['right', 1200, 400, .8]]) { r('cloud-' + k, 'mint', s.cloud(x, y, q)); d.lead([x - 70 * q, y - 60 * q], [x - 50 * q, y + 46 * q]); d.lead([x + 80 * q, y - 66 * q], [x + 70 * q, y + 46 * q]) }
  // Mountains, hills and a winding river
  r('mount-1', 'blue', s.poly([-20, 900], [260, 590], [540, 900])); r('mount-1-lit', 'lilac', s.poly([260, 590], [330, 900], [540, 900])); r('mount-2', 'blue', s.poly([930, 900], [1230, 560], [1520, 890], [1520, 910])); r('mount-2-lit', 'lilac', s.poly([1230, 560], [1160, 910], [930, 910]))
  r('hill-1', 'green', s.ground(1520, [-20, 880], [300, 830], [700, 900], [1100, 850], [1520, 890])); r('hill-2', 'mint', s.ground(1520, [-20, 1040], [350, 980], [750, 1060], [1150, 1000], [1520, 1060])); r('hill-3', 'green', s.ground(1520, [-20, 1250], [400, 1180], [800, 1270], [1200, 1200], [1520, 1260]))
  for (const p of [[[250, 835], [300, 985]], [[1080, 852], [1120, 1003]], [[1330, 866], [1370, 1025]], [[120, 1005], [170, 1212]], [[1300, 1020], [1260, 1208]], [[270, 1200], [330, 1500]], [[1130, 1208], [1090, 1500]]]) d.lead(...p)
  r('river', 'sky', [['M', 700, 900], ['L', 790, 895], ['C', 850, 980, 560, 1010, 640, 1100], ['C', 730, 1190, 1010, 1180, 990, 1310], ['C', 980, 1390, 900, 1430, 920, 1520], ['L', 480, 1520], ['C', 470, 1400, 720, 1370, 690, 1290], ['C', 640, 1200, 420, 1190, 430, 1080], ['C', 440, 980, 690, 980, 700, 900], ['Z']])
  for (const p of [[[430, 1060], [625, 1050]], [[560, 1200], [770, 1165]], [[676, 1290], [1002, 1290]], [[545, 1410], [955, 1410]]]) d.lead(...p)
  // Two trees frame the view
  const tree = (k, x, m) => { r('trunk-' + k, 'red', s.tube([[x, 1530], [x + 14 * m, 1300], [x, 1080]], [40, 32, 26], 0, 1, false)); each(3, j => each(2, i => { const w = 175 - j * 34, y = 1230 - j * 165, q = i ? 1 : -1; r(`${k}-bough-${j + 1}-${i + 1}`, (i + j) % 2 ? 'mint' : 'green', s.poly([x, y - 230], [x + q * w, y], [x + q * w * .45, y + 32], [x, y + 12])) })) }
  tree('left', 160, 1); tree('right', 1350, -1)
  // Flowers in front
  for (const [i, x, y] of [[1, 390, 1420], [2, 1125, 1420]]) { each(5, j => r(`bloom-${i}-${j + 1}`, j % 2 ? 'rose' : 'red', s.petal(x, y, j * 72 - 90, 16, 116, 92, .62))); r('bloom-heart-' + i, 'yellow', s.ellipse(x, y, 38)) }
  return d
})()
