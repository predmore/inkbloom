import * as s from './shapes.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }

export const butterfly = (() => {
  const d = s.drawing('butterfly', 'Painted Butterfly', ['orange', 'yellow', 'rose', 'lilac', 'blue', 'sky', 'green', 'mint', 'brown'])
  const { region: r, ink } = d
  r('sky', 'mint', s.rect(0, 0, 1500, 1500))
  for (const m of [0, 1]) {
    const f = m ? s.flip : x => x, k = m ? '-right' : '-left', R = (n, c, sh, w) => r(n + k, c, f(sh), w)
    // Hind wing, then fore wing; each has a rim of cells round a fan of panes
    R('hind', 'lilac', s.blob([735, 800], [560, 790], [380, 850], [270, 990], [300, 1130], [380, 1190], [390, 1310], [470, 1370], [560, 1290], [650, 1150], [730, 960]))
    const hind = [[660, 830, 545, 830, 455, 880, 520, 950], [445, 893, 380, 940, 350, 1010, 470, 1020, 508, 962], [348, 1030, 352, 1100, 420, 1150, 500, 1060, 468, 1038], [440, 1160, 500, 1200, 560, 1170, 580, 1080, 514, 1066]]
    hind.forEach((p, i) => R('hind-pane-' + (i + 1), ['sky', 'yellow', 'rose', 'sky'][i], s.blob(...Array.from({ length: p.length / 2 }, (_, j) => [p[j * 2], p[j * 2 + 1]]))))
    R('hind-heart', 'orange', s.blob([700, 870], [600, 900], [545, 980], [600, 1050], [660, 1010], [705, 940])); R('hind-drop', 'yellow', s.ellipse(462, 1282, 44, 56, 20))
    R('fore', 'orange', [['M', 738, 770], ['C', 690, 560, 480, 270, 200, 190], ['C', 90, 165, 40, 240, 80, 360], ['C', 120, 470, 150, 520, 160, 600], ['C', 175, 730, 270, 830, 400, 840], ['C', 530, 850, 660, 820, 738, 770], ['Z']])
    const O = [738, 770], rim = [[196, 262], [150, 385], [212, 505], [232, 618], [300, 728], [430, 772]], hub = [[470, 425], [418, 490], [402, 560], [418, 628], [462, 682], [535, 716]]
    each(5, i => R('pane-' + (i + 1), ['yellow', 'rose', 'yellow', 'rose', 'yellow'][i], s.poly(rim[i], rim[i + 1], hub[i + 1], hub[i])))
    R('fan-heart', 'blue', s.poly([500, 455], [648, 660], [700, 745], [560, 700], [490, 665], [450, 612], [440, 560], [455, 500]))
    R('fan-star', 'sky', s.ellipse(538, 590, 46, 62, -35))
    each(3, i => R('spot-' + (i + 1), 'blue', s.ellipse(...[[118, 300], [168, 560 - 60], [300, 792]][i], ...[[26, 36], [24, 36], [38, 26]][i], [-10, 0, 20][i])))
  }
  // Body
  each(5, i => r('ring-' + (i + 1), i % 2 ? 'yellow' : 'brown', s.ellipse(750, 1140 - i * 78, 36 + i * 5, 56)))
  r('chest', 'brown', s.ellipse(750, 740, 66, 108)); r('head', 'orange', s.ellipse(750, 610, 60, 56))
  for (const m of [-1, 1]) { ink(s.ellipse(750 + 26 * m, 602, 11, 14), 3, true); ink(s.soft([750 + 24 * m, 560], [750 + 70 * m, 440], [750 + 160 * m, 330]), 9); r('feeler-' + (m < 0 ? 'left' : 'right'), 'yellow', s.ellipse(750 + 172 * m, 312, 32)) }
  // Flowers below and leaves in the corners
  const flower = (n, x, y, k, c) => { each(8, i => r(`${n}-${i + 1}`, c[i % 2], s.petal(x, y, i * 45 + 22, 26 * k, 150 * k, 92 * k, .62))); r(n + '-heart', 'yellow', s.ellipse(x, y, 44 * k)) }
  each(6, i => r('leaf-' + (i + 1), 'green', s.petal([190, 190, 750, 750, 1310, 1310][i], 1400, [-150, -30, -178, -2, -150, -30][i], 60, [330, 310, 300, 300, 310, 330][i], 120)))
  flower('flower-1', 170, 1370, 1, ['rose', 'lilac']); flower('flower-2', 750, 1400, .95, ['lilac', 'sky']); flower('flower-3', 1330, 1370, 1, ['rose', 'lilac'])
  each(2, i => r('sun-' + (i + 1), 'yellow', s.star([600, 900][i], 130, 78, 8, .55)))
  return d
})()

export const sunflowers = (() => {
  const d = s.drawing('sunflowers', 'Sunny Bouquet', ['yellow', 'orange', 'brown', 'green', 'blue', 'sky', 'red', 'sand', 'mint'], 'check-1-4 check-1-5 check-4-1 check-4-8')
  const { region: r, ink } = d
  r('wall', 'mint', s.rect(0, 0, 1500, 1500))
  r('frame', 'sand', s.rect(170, 60, 1160, 950)); each(4, i => r('glass-' + (i + 1), 'sky', s.rect(220 + (i % 2) * 550, 110 + (i >> 1) * 440, 510, 410))); r('sill', 'orange', s.rect(120, 980, 1260, 80))
  for (const m of [0, 1]) { const f = m ? s.flip : x => x, k = m ? '-right-' : '-left-'; each(3, i => r('curtain' + k + (i + 1), i % 2 ? 'orange' : 'red', f([['M', -10 + i * 85, -10], ['L', 95 + i * 85, -10], ['C', 90 + i * 70, 400, 30 + i * 60, 700, 70 + i * 20, 960], ['L', -10 + i * 25, 960], ['C', -20 + i * 50, 700, 0 + i * 60, 400, -10 + i * 85, -10], ['Z']]))) }
  // Checked cloth, in perspective
  const X = (u, y) => 750 + (u - 4) * (190 + (y - 1090) * .2), ys = [1060, 1155, 1265, 1395, 1510]
  each(4, j => each(8, i => r(`check-${j + 1}-${i + 1}`, (i + j) % 2 ? 'red' : 'sand', s.poly([X(i, ys[j]), ys[j]], [X(i + 1, ys[j]), ys[j]], [X(i + 1, ys[j + 1]), ys[j + 1]], [X(i, ys[j + 1]), ys[j + 1]]))))
  // Stems, leaves, flowers, jug
  for (const [i, p] of [[1, [[640, 900], [560, 760], [470, 640]]], [2, [[860, 900], [950, 760], [1040, 640]]], [3, [[750, 900], [750, 640], [750, 420]]]]) r('stem-' + i, 'green', s.tube(p, [26, 25, 24]))
  for (const [i, x, y, a, l] of [[1, 660, 880, -162, 330], [2, 840, 880, -18, 330], [3, 600, 800, 160, 250], [4, 900, 800, 20, 250]]) { r('leaf-' + i, 'green', s.petal(x, y, a, 20, l, 130)); ink(s.line(s.polar(x, y, 120, a), s.polar(x, y, l * .82, a)), 5) }
  const flower = (n, x, y, k, c, t) => {
    each(12, i => r(`${n}-petal-${i + 1}`, c[i % 2], s.petal(x, y, i * 30 + t, 60 * k, 252 * k, 112 * k, .6)))
    r(n + '-disc', 'brown', s.ellipse(x, y, 122 * k)); each(6, i => r(`${n}-seed-${i + 1}`, i % 2 ? 'orange' : 'sand', s.sector(x, y, 34 * k, 78 * k, i * 60, i * 60 + 60))) }
  flower('left', 430, 560, .92, ['yellow', 'orange'], 0); flower('right', 1070, 560, .92, ['yellow', 'orange'], 8); flower('top', 750, 310, 1.02, ['orange', 'yellow'], 4)
  r('handle', 'blue', s.tube([[900, 960], [1110, 910], [1130, 1110], [930, 1200]], [28, 28, 28, 28]))
  r('jug', 'blue', [['M', 610, 860], ['C', 640, 930, 540, 990, 540, 1130], ['C', 540, 1270, 640, 1340, 750, 1340], ['C', 860, 1340, 960, 1270, 960, 1130], ['C', 960, 990, 860, 930, 890, 860], ['Z']])
  r('jug-lip', 'sky', s.ellipse(750, 862, 150, 40)); r('jug-band', 'sky', [['M', 552, 1070], ['C', 660, 1110, 840, 1110, 948, 1070], ['C', 964, 1120, 962, 1160, 950, 1205], ['C', 840, 1245, 660, 1245, 550, 1205], ['C', 538, 1160, 536, 1120, 552, 1070], ['Z']])
  each(5, i => r('jug-dot-' + (i + 1), i % 2 ? 'red' : 'yellow', s.ellipse(608 + i * 71, [1143, 1156, 1160, 1156, 1143][i], 29)))
  const pear = (n, x, y, k, c) => { r(n, c, s.move(s.blob([0, -150], [52, -90], [95, 20], [60, 100], [0, 112], [-60, 100], [-95, 20], [-52, -90]), { x, y, sx: k })); ink(s.soft([x, y - 148 * k], [x + 6, y - 175 * k], [x + 22, y - 195 * k]), 11) }
  pear('pear', 250, 1240, 1, 'mint'); r('apple', 'red', s.blob([1200, 1160], [1290, 1150], [1335, 1240], [1290, 1345], [1205, 1335], [1130, 1345], [1090, 1240], [1120, 1150])); ink(s.soft([1200, 1170], [1206, 1130], [1230, 1105]), 11); r('apple-leaf', 'green', s.petal(1212, 1130, -20, 6, 130, 64)); r('orange', 'orange', s.ellipse(425, 1300, 84))
  return d
})()

export const bee = (() => {
  const d = s.drawing('bee', 'Busy Bee', ['yellow', 'orange', 'sand', 'brown', 'sky', 'mint', 'rose', 'green', 'red'], 'petal-back-1 petal-back-2 petal-back-8 petal-back-9 cell-36 honey-43 honey-50 cell-72')
  const { region: r, ink } = d, H = 118, hex = (x, y, q = H) => s.poly(...Array.from({ length: 6 }, (_, i) => s.polar(x, y, q, i * 60 + 30)))
  r('wax', 'brown', s.rect(0, 0, 1500, 1500))
  let n = 0; const kinds = ['yellow', 'orange', 'sand', 'yellow', 'sand', 'orange', 'yellow']
  for (let j = 0; j < 10; j++) for (let i = 0; i < 9; i++) {
    const x = i * 204 + (j % 2 ? 102 : 0) - 60, y = j * 177 - 40
    if (Math.hypot(x - 1390, y - 1390) < 330 || Math.hypot((x - 700) / 1.05, y - 760) < 150 || x > 1560 || y > 1560 || x < -60) continue
    const c = kinds[(i * 2 + j * 3) % 7]; r('cell-' + ++n, c, hex(x, y, H - 1), 9)
    if ((i + j) % 3 === 0 && x > 60 && x < 1440 && y > 60 && y < 1440) r('honey-' + n, c === 'orange' ? 'yellow' : 'orange', hex(x, y, 66))
  }
  // The bee, seen from above, flying to the flower
  const at = sh => s.move(sh, { x: 690, y: 740, rot: 40 }), R = (k, c, sh, w) => r(k, c, at(sh), w)
  for (const m of [-1, 1]) for (const p of [[[90, 60], [150, 160], [130, 250]], [[10, 60], [20, 170], [-30, 250]], [[150, 50], [250, 130], [310, 210]]]) ink(at(s.soft(...p.map(([x, y]) => [x, y * m]))), 16)
  for (const m of [-1, 1]) { const k = m < 0 ? 'a' : 'b', f = p => s.blob(...p.map(([x, y]) => [x, y * m]))
    R('hindwing-' + k, 'mint', f([[0, 50], [-150, 130], [-330, 260], [-340, 360], [-220, 370], [-70, 250], [30, 110]])); R('hindwing-pane-' + k, 'sky', f([[-90, 160], [-240, 260], [-270, 320], [-200, 320], [-100, 230]]))
    R('wing-' + k, 'sky', f([[60, 50], [-10, 200], [-80, 400], [-20, 520], [90, 500], [150, 340], [130, 130]])); ink(at(s.line([75, 130 * m], [60, 300 * m])), 6)
    R('wing-pane-1' + k, 'mint', f([[40, 250], [-20, 390], [10, 450], [50, 400]])); R('wing-pane-2' + k, 'mint', f([[95, 230], [85, 400], [110, 420], [125, 320]])) }
  const half = x => 150 * Math.sqrt(Math.max(0, 1 - ((x + 170) / 262) ** 2)), xs = [-432, -360, -285, -205, -125, -45, 40]
  R('sting', 'brown', s.poly([-410, -30], [-490, 0], [-410, 30]))
  each(6, i => { const a = xs[i], b = xs[i + 1], q = [0, .33, .66, 1].map(t => a + (b - a) * t); R('stripe-' + (i + 1), i % 2 ? 'yellow' : 'brown', s.poly(...q.map(x => [x, -half(x)]), ...q.reverse().map(x => [x, half(x)]))) })
  R('fur', 'orange', s.blob(...Array.from({ length: 24 }, (_, i) => s.polar(100, 0, i % 2 ? 112 : 132, i * 15)))); R('fur-heart', 'yellow', s.ellipse(100, 0, 66))
  R('head', 'brown', s.blob([200, -70], [270, -88], [335, -50], [350, 0], [335, 50], [270, 88], [200, 70]))
  for (const m of [-1, 1]) { R('eye-' + (m < 0 ? 'a' : 'b'), 'red', s.ellipse(285, 62 * m, 44, 30, 20 * m)); ink(at(s.soft([340, 24 * m], [385, 60 * m], [400, 125 * m])), 12) }
  // The flower
  each(9, i => r('petal-back-' + (i + 1), 'red', s.petal(1390, 1390, 150 + i * 20, 60, 390, 150, .62))); each(8, i => r('petal-' + (i + 1), 'rose', s.petal(1390, 1390, 160 + i * 20, 60, 345, 128, .62)))
  r('pollen', 'orange', s.ellipse(1390, 1390, 150)); r('pollen-heart', 'yellow', s.ellipse(1390, 1390, 92))
  r('leaf-1', 'green', s.petal(1180, 1530, 195, 0, 330, 140)); r('leaf-2', 'green', s.petal(1530, 1180, -105, 0, 330, 140))
  return d
})()

export const snail = (() => {
  const d = s.drawing('snail', 'Rainbow Snail', ['red', 'orange', 'yellow', 'green', 'sky', 'lilac', 'rose', 'sand', 'brown'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  each(5, i => r('rainbow-' + (i + 1), ['red', 'orange', 'yellow', 'green', 'lilac'][i], s.ellipse(750, 900, 760 - i * 82))); r('rainbow-sky', 'sky', s.ellipse(750, 900, 350))
  r('cloud-1', 'rose', s.cloud(190, 820, 1)); r('cloud-2', 'rose', s.cloud(1330, 800, .95))
  r('meadow', 'green', s.ground(1510, [-10, 1130], [350, 1080], [800, 1120], [1510, 1070]))
  // Foot and neck, then the shell: a coil of chambers
  r('foot', 'sand', [['M', 170, 1310], ['C', 280, 1250, 420, 1210, 600, 1210], ['L', 960, 1200], ['C', 1060, 1190, 1070, 1060, 1090, 940], ['C', 1110, 820, 1290, 820, 1300, 950], ['C', 1310, 1100, 1260, 1330, 1080, 1340], ['L', 260, 1345], ['C', 200, 1345, 160, 1330, 170, 1310], ['Z']])
  for (const [k, x, y] of [['a', 1130, 730], ['b', 1290, 750]]) { r('stalk-' + k, 'sand', s.tube([[k === 'a' ? 1160 : 1245, 900], [x, y]], [24, 21])); r('eye-' + k, 'yellow', s.ellipse(x, y - 14, 52)); ink(s.ellipse(x + 8, y - 14, 20), 3, true) }
  ink(s.soft([1215, 1010], [1250, 1030], [1290, 1010]), 9); r('cheek', 'rose', s.ellipse(1180, 990, 34, 26))
  const X = 690, Y = 960, rad = a => 300 * Math.pow(.62, a / 360), P = a => s.polar(X, Y, rad(a), 60 - a) // spiral inwards
  r('shell', 'orange', s.ellipse(X, Y, 312))
  each(12, i => { const a = i * 30, q = [0, 10, 20, 30].map(t => a + t); r('chamber-' + (i + 1), ['lilac', 'yellow', 'rose', 'green', 'orange', 'red'][i % 6], s.poly(...q.map(P), ...[...q].reverse().map(t => P(t + 360)))) })
  each(6, i => { const a = 360 + i * 60, q = [0, 15, 30, 45, 60].map(t => a + t); r('inner-' + (i + 1), ['yellow', 'red', 'lilac'][i % 3], s.poly(...q.map(P), ...[...q].reverse().map(t => P(t + 360).map((v, z) => v + ([X, Y][z] - v) * .28)))) })
  r('shell-heart', 'orange', s.ellipse(X, Y, 84))
  // Mushroom, daisies, ladybird, grass
  const daisy = (n, x, y, k, c) => { ink(s.line([x, y], [x + 6, 1500]), 12); each(9, i => r(`${n}-${i + 1}`, c, s.petal(x, y, i * 40, 24 * k, 122 * k, 72 * k, .62))); r(n + '-heart', 'orange', s.ellipse(x, y, 40 * k)) }
  daisy('daisy-1', 130, 1160, 1, 'yellow'); daisy('daisy-2', 1400, 1180, .95, 'rose')
  for (const [i, x, a, l] of [[1, 90, -115, 260], [2, 200, -60, 250], [3, 420, -75, 170], [4, 1320, -112, 230], [5, 1450, -70, 260], [6, 1080, -100, 150]]) r('blade-' + i, 'green', s.petal(x, 1530, a, 0, l, 100, .45))
  r('bug', 'red', s.blob([600, 1475], [620, 1390], [700, 1355], [790, 1390], [812, 1475])); ink(s.line([705, 1360], [705, 1475]), 6); r('bug-head', 'brown', s.ellipse(842, 1440, 42, 38)); for (const [x, y] of [[655, 1430], [675, 1398], [752, 1430], [738, 1396]]) ink(s.ellipse(x, y, 11), 3, true)
  ink(s.line([570, 1478], [900, 1478]), 7)
  const drop = (n, x, y, k) => r(n, 'sky', s.move([['M', 0, -90], ['C', 30, -30, 52, 0, 52, 30], ['C', 52, 95, -52, 95, -52, 30], ['C', -52, 0, -30, -30, 0, -90], ['Z']], { x, y, sx: k }))
  each(4, i => drop('drop-' + (i + 1), [110, 260, 1250, 1410][i], [130, 60, 90, 180][i] + 30, .85))
  return d
})()
