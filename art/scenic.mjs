import * as s from './shapes.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }

export const cabin = (() => {
  const d = s.drawing('cabin', 'Mountain Lake', ['lilac', 'blue', 'sky', 'green', 'mint', 'brown', 'orange', 'yellow', 'red'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500)); r('sun', 'yellow', s.ellipse(985, 330, 125))
  r('cloud-1', 'mint', s.cloud(210, 160, .9)); r('cloud-2', 'mint', s.cloud(1300, 170, .85))
  const peak = (n, x, y, w, h, c) => { // a lit and a shaded face under a jagged cap
    const j = [[-.3, .3], [-.17, .24], [-.1, .36], [0, .27], [.1, .37], [.19, .26], [.3, .3]].map(([a, b]) => [x + a * w * 1, y + b * h * 1])
    r(n + '-lit', c[0], s.poly([x, y], [x - w, y + h], [x + w * .12, y + h], [x + w * .05, y + h * .6], [x, y + h * .25])); r(n + '-shade', c[1], s.poly([x, y], [x, y + h * .25], [x + w * .05, y + h * .6], [x + w * .12, y + h], [x + w, y + h]))
    r(n + '-cap', 'mint', s.poly([x, y], ...j)) }
  peak('peak-far', 1110, 330, 420, 520, ['blue', 'lilac']); peak('peak-left', 250, 380, 420, 480, ['blue', 'lilac']); peak('peak-main', 640, 190, 560, 680, ['lilac', 'blue'])
  r('ridge', 'green', s.ground(1510, [-10, 800], [200, 740], [480, 830], [800, 770], [1150, 830], [1510, 730]))
  const fir = (n, x, y, k, c = 'green') => { r(n + '-trunk', 'brown', s.rect(x - 30 * k, y - 10, 60 * k, 120 * k)); each(3, i => r(`${n}-${i + 1}`, i % 2 ? 'mint' : c, s.poly([x, y - (190 + i * 95) * k], [x + (128 - i * 24) * k, y - i * 105 * k], [x - (128 - i * 24) * k, y - i * 105 * k]))) }
  fir('fir-1', 120, 825, .95); fir('fir-2', 345, 815, .75); fir('fir-3', 1390, 820, 1)
  r('shore', 'mint', s.ground(1510, [-10, 900], [400, 890], [800, 915], [1510, 890]))
  // Log cabin
  r('chimney', 'red', s.rect(1150, 560, 72, 150)); each(4, i => r('log-' + (i + 1), i % 2 ? 'orange' : 'brown', s.rect(760, 745 + i * 52, 460, 52)))
  r('gable', 'orange', s.poly([760, 745], [990, 590], [1220, 745])); r('roof-left', 'red', s.poly([990, 550], [990, 612], [745, 778], [700, 745])); r('roof-right', 'red', s.poly([990, 550], [1280, 745], [1235, 778], [990, 612]))
  r('loft', 'yellow', s.ellipse(990, 686, 34)); r('door', 'blue', s.rect(1085, 800, 90, 153))
  each(4, i => r('pane-' + (i + 1), 'yellow', s.rect(812 + (i % 2) * 68, 795 + (i >> 1) * 58, 68, 58)))
  // Lake with bands of light, jetty, canoe
  r('lake', 'blue', s.ground(1510, [-10, 1010], [300, 985], [800, 1000], [1510, 980]))
  const glint = [[150, 1080, 280], [1290, 1075, 112], [660, 1080, 220], [260, 1195, 210], [1330, 1190, 200], [860, 1205, 130]]
  glint.forEach(([x, y, w], i) => r('glint-' + (i + 1), 'sky', s.blob([x - w, y], [x - w * .5, y - 26], [x + w * .3, y - 28], [x + w, y], [x + w * .4, y + 26], [x - w * .4, y + 28])))
  each(4, i => r('plank-' + (i + 1), i % 2 ? 'brown' : 'orange', s.poly([1080 - i * 22, 955 + i * 58], [1200 + i * 6, 955 + i * 58], [1206 + i * 6, 1013 + i * 58], [1058 - i * 22, 1013 + i * 58])))
  r('canoe', 'red', [['M', 290, 1250], ['C', 420, 1310, 700, 1310, 840, 1250], ['C', 830, 1370, 740, 1400, 570, 1400], ['C', 400, 1400, 310, 1370, 290, 1250], ['Z']]); r('canoe-band', 'yellow', [['M', 301, 1285], ['C', 440, 1337, 690, 1337, 832, 1285], ['L', 812, 1337], ['C', 690, 1380, 440, 1380, 322, 1337], ['Z']])
  ink(s.line([610, 1290], [738, 1140]), 13); r('paddle-blade', 'yellow', s.petal(735, 1138, -52, 0, 150, 84))
  // Reeds in front
  for (const [i, x, y] of [[1, 90, 1180], [2, 190, 1240], [3, 1310, 1220], [4, 1410, 1160]]) { ink(s.line([x, y], [x, 1500]), 9); r('cattail-' + i, 'brown', s.ellipse(x, y, 30, 80)) }
  for (const [i, x, a] of [[1, 40, -78], [2, 140, -100], [3, 250, -68], [4, 1260, -112], [5, 1360, -80], [6, 1460, -100]]) r('reed-' + i, i % 2 ? 'green' : 'mint', s.petal(x, 1530, a, 0, 290, 84, .4))
  return d
})()

export const windmill = (() => {
  const d = s.drawing('windmill', 'Tulip Windmill', ['sky', 'red', 'yellow', 'orange', 'green', 'brown', 'rose', 'lilac', 'sand'])
  const { region: r, ink } = d, X = 900, Y = 470
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  r('cloud-1', 'sand', s.cloud(230, 230, 1.05)); r('cloud-2', 'sand', s.cloud(330, 560, .8)); r('cloud-3', 'sand', s.cloud(1330, 720, .75))
  r('field-far', 'green', s.ground(1510, [-10, 880], [400, 850], [900, 880], [1510, 850]))
  // The mill
  const half = y => 118 + (y - 450) * .19
  each(4, i => { const a = 460 + i * 125, b = a + 125; r('wall-' + (i + 1), i % 2 ? 'red' : 'brown', s.poly([X - half(a), a], [X + half(a), a], [X + half(b), b], [X - half(b), b])) })
  r('gallery', 'yellow', s.poly([X - 235, 772], [X + 235, 772], [X + 210, 834], [X - 210, 834])); r('door', 'orange', [['M', X - 58, 960], ['L', X - 58, 880], ['C', X - 58, 838, X + 58, 838, X + 58, 880], ['L', X + 58, 960], ['Z']])
  r('mill-window', 'yellow', s.rect(X - 36, 650, 72, 84))
  r('cap', 'lilac', [['M', X - 145, 468], ['C', X - 140, 340, X - 60, 290, X, 285], ['C', X + 60, 290, X + 140, 340, X + 145, 468], ['Z']])
  each(4, i => { // four sails, each a spar with a lattice of six cloths
    const f = sh => s.move(sh, { x: X, y: Y - 40, rot: i * 90 + 24 })
    r(`spar-${i + 1}`, 'brown', f(s.rect(30, -15, 440, 30)))
    each(6, j => r(`cloth-${i + 1}-${j + 1}`, (j + (j >> 1)) % 2 ? 'orange' : 'yellow', f(s.rect(130 + (j >> 1) * 112, j % 2 ? 15 : -83, 112, 68)))) })
  r('hub', 'red', s.ellipse(X, Y - 40, 48))
  // Rows of tulips far away, a canal, then five big ones
  each(6, i => r('row-' + (i + 1), ['rose', 'yellow', 'red', 'lilac', 'orange', 'rose'][i], s.poly([-10 + i * 255, 960], [245 + i * 255, 960], [270 + i * 262 - 60, 1060], [-10 + i * 262 - 60, 1060])))
  r('canal', 'sky', s.ground(1510, [-10, 1060], [500, 1050], [1000, 1068], [1510, 1050]))
  r('bank', 'sand', s.ground(1510, [-10, 1170], [400, 1150], [900, 1175], [1510, 1150]))
  const tulip = (n, x, y, k, c) => {
    r(n + '-stem', 'green', s.tube([[x, y + 60 * k], [x + 6, y + 250 * k], [x, 1540]], [24 * k, 23 * k, 24 * k], 0, 1, false))
    r(n + '-back-a', c[1], s.move(s.petal(0, 90, -112, 0, 250, 118, .45), { x, y, sx: k })); r(n + '-back-b', c[1], s.move(s.petal(0, 90, -68, 0, 250, 118, .45), { x, y, sx: k }))
    r(n + '-cup-a', c[0], s.move([['M', 0, 100], ['C', -95, 100, -150, 20, -128, -118], ['C', -70, -70, -20, -20, 0, 100], ['Z']], { x, y, sx: k })); r(n + '-cup-b', c[0], s.move([['M', 0, 100], ['C', 95, 100, 150, 20, 128, -118], ['C', 70, -70, 20, -20, 0, 100], ['Z']], { x, y, sx: k }))
    r(n + '-leaf-a', 'green', s.petal(x - 10, 1560, -112, 0, 330 * k, 100 * k, .4)); r(n + '-leaf-b', 'green', s.petal(x + 10, 1560, -66, 0, 300 * k, 100 * k, .4)) }
  tulip('tulip-1', 130, 1200, .88, ['red', 'orange']); tulip('tulip-2', 440, 1270, .82, ['yellow', 'orange']); tulip('tulip-3', 750, 1194, .92, ['rose', 'red']); tulip('tulip-4', 1060, 1270, .82, ['lilac', 'rose']); tulip('tulip-5', 1360, 1200, .88, ['orange', 'yellow'])
  return d
})()

export const canyon = (() => {
  const d = s.drawing('canyon', 'Canyon Sunset', ['red', 'orange', 'yellow', 'rose', 'lilac', 'brown', 'sand', 'green'])
  const { region: r, ink } = d
  r('sky', 'lilac', s.rect(0, 0, 1500, 1500)); r('dusk-1', 'rose', s.ground(1510, [-10, 210], [400, 160], [900, 230], [1510, 170])); r('dusk-2', 'orange', s.ground(1510, [-10, 420], [500, 480], [1000, 410], [1510, 460]))
  each(3, i => r('sun-' + (i + 1), ['red', 'orange', 'yellow'][i], s.ellipse(720, 640, 330 - i * 95)))
  const mesa = (n, x, top, w, base, c) => { // layered table mountain
    const h = (base - top) / 4; each(4, i => { const y = top + i * h, a = w * (.62 + i * .13), b = w * (.62 + (i + 1) * .13) - (i < 3 ? 12 : 0); r(`${n}-${i + 1}`, c[i % c.length], s.poly([x - a, y], [x - a * .3, y + (i ? 8 : -12)], [x + a * .4, y - 6], [n === 'mesa-right' ? 1510 : x + a, y], [n === 'mesa-right' ? 1510 : x + b, y + h + 4], [x - b, y + h + 4])) }) }
  mesa('mesa-left', 190, 470, 300, 910, ['brown', 'sand', 'red', 'orange']); mesa('mesa-right', 1270, 390, 310, 910, ['red', 'sand', 'brown', 'orange'])
  each(2, i => r('spire-' + (i + 1), ['brown', 'red'][i], [['M', 880 + i * 95, 900], ['L', 895 + i * 95, 650 + i * 90], ['C', 905 + i * 95, 610 + i * 90, 955 + i * 95, 610 + i * 90, 960 + i * 95, 650 + i * 90], ['L', (i ? 985 : 1030) + i * 95, 900], ['Z']]))
  r('desert-far', 'sand', s.ground(1510, [-10, 890], [400, 870], [800, 895], [1510, 870]))
  r('river', 'lilac', [['M', 700, 884], ['C', 760, 960, 560, 1010, 640, 1090], ['C', 730, 1180, 1010, 1190, 930, 1340], ['C', 900, 1400, 820, 1450, 830, 1510], ['L', 450, 1510], ['C', 440, 1410, 640, 1350, 620, 1260], ['C', 600, 1180, 420, 1140, 440, 1040], ['C', 460, 960, 600, 940, 620, 884], ['Z']])
  r('dune-left', 'orange', [['M', -10, 1040], ['C', 150, 1000, 330, 1040, 440, 1100], ['C', 520, 1170, 630, 1220, 610, 1300], ['C', 590, 1370, 450, 1410, 450, 1510], ['L', -10, 1510], ['Z']])
  r('dune-right', 'orange', [['M', 1510, 1010], ['C', 1290, 970, 1010, 1010, 760, 1090], ['C', 860, 1150, 990, 1200, 925, 1345], ['C', 890, 1410, 820, 1450, 830, 1510], ['L', 1510, 1510], ['Z']])
  const cactus = (n, x, y, k) => { // pleated: three ribs in the trunk, two in each arm
    const T = (p, w) => p.map(([a, b]) => [x + a * k, y + b * k])
    for (const m of [-1, 1]) { const h = m < 0 ? 0 : 70, p = T([[m * 40, 190 - h], [m * 150, 180 - h], [m * 172, 60 - h], [m * 172, -70 - h]]); r(`${n}-arm-${m < 0 ? 'a' : 'b'}`, 'green', s.tube(p, [44 * k, 44 * k, 46 * k, 42 * k])) }
    r(n + '-trunk', 'green', [['M', x - 82 * k, y + 430 * k], ['L', x - 82 * k, y - 190 * k], ['C', x - 80 * k, y - 310 * k, x + 80 * k, y - 310 * k, x + 82 * k, y - 190 * k], ['L', x + 82 * k, y + 430 * k], ['Z']])
    ink(s.join(s.soft([x - 26 * k, y - 274 * k], [x - 28 * k, y], [x - 28 * k, y + 430 * k]), s.soft([x + 26 * k, y - 274 * k], [x + 28 * k, y], [x + 28 * k, y + 430 * k])), 6)
    each(3, i => r(`${n}-bloom-${i + 1}`, ['rose', 'yellow', 'rose'][i], s.petal(x + (i - 1) * 20 * k, y - 262 * k, -90 + (i - 1) * 48, 0, 118 * k, 74 * k))) }
  cactus('cactus-big', 1230, 1010, 1); cactus('cactus-small', 215, 1130, .72)
  const rock = (n, x, y, k, c) => { r(n + '-a', c[0], s.move(s.poly([-150, 60], [-120, -40], [-30, -85], [10, 60]), { x, y, sx: k })); r(n + '-b', c[1], s.move(s.poly([-30, -85], [70, -60], [150, 60], [10, 60]), { x, y, sx: k })) }
  rock('rock-1', 1000, 1420, .95, ['brown', 'red']); rock('rock-2', 1390, 1450, .8, ['red', 'brown']); rock('rock-3', 60, 1450, .9, ['brown', 'red']); rock('rock-4', 380, 1445, .62, ['red', 'brown'])
  for (const [x, y] of [[560, 1130], [640, 1240], [720, 1350], [600, 1440]]) ink(s.soft([x - 5, y], [x + 25, y - 10], [x + 55, y + 6], [x + 85, y - 4]), 6)
  each(3, i => ink(s.move(s.soft([-50, -14], [-24, -26], [0, 4], [24, -26], [50, -14]), { x: [420, 520, 1010][i], y: [280, 340, 300][i], sx: 1 }), 8))
  return d
})()

export const bridge = (() => {
  const d = s.drawing('bridge', 'Blossom Bridge', ['red', 'rose', 'sky', 'blue', 'green', 'mint', 'brown', 'yellow', 'sand'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500)); r('sun', 'yellow', s.ellipse(590, 410, 170)); r('haze-1', 'sand', s.blob([290, 470], [450, 432], [830, 440], [960, 475], [790, 508], [420, 510]))
  r('fuji', 'blue', [['M', 90, 900], ['C', 300, 780, 420, 640, 500, 560], ['L', 640, 560], ['C', 720, 640, 860, 790, 1060, 900], ['Z']]); r('fuji-snow', 'mint', s.poly([500, 560], [640, 560], [725, 652], [660, 632], [620, 690], [570, 630], [520, 692], [480, 632], [415, 652]))
  r('wood-left', 'green', s.blob([-60, 900], [-40, 740], [90, 690], [190, 760], [290, 750], [360, 860], [340, 930], [100, 950])); r('wood-right', 'green', s.blob([780, 930], [800, 830], [920, 800], [1010, 850], [1130, 830], [1200, 930], [1000, 960]))
  // Pagoda of four floors
  const X = 1260; each(4, i => { const y = 850 - i * 150, w = 128 - i * 18; r(`floor-${i + 1}`, 'sand', s.rect(X - w, y - 62, w * 2, 92)); r(`shoji-${i + 1}`, i % 2 ? 'yellow' : 'red', s.rect(X - 36, y - 46, 72, 76))
    r(`eave-${i + 1}`, i % 2 ? 'blue' : 'red', [['M', X - w + 14, y - 122], ['L', X + w - 14, y - 122], ['C', X + w + 10, y - 90, X + w + 40, y - 72, X + w + 88, y - 72], ['C', X + w + 40, y - 50, X - w - 40, y - 50, X - w - 88, y - 72], ['C', X - w - 40, y - 72, X - w - 10, y - 90, X - w + 14, y - 122], ['Z']]) })
  ink(s.line([X, 280], [X, 170]), 12); r('finial', 'yellow', s.ellipse(X, 176, 30))
  r('water', 'blue', s.ground(1510, [-10, 920], [500, 905], [1000, 925], [1510, 905]))
  const pool = [[750, 1190, 165], [610, 1300, 170], [930, 1330, 150]]
  pool.forEach(([x, y, w], i) => r('shimmer-' + (i + 1), 'sky', s.blob([x - w, y], [x - w * .5, y - 24], [x + w * .3, y - 26], [x + w, y], [x + w * .4, y + 24], [x - w * .4, y + 26])))
  // The bridge: arch, planks, rail with posts
  const top = a => s.polar(750, 1900, 850, a), low = a => s.polar(750, 1900, 755, a), rail = a => s.polar(750, 1900, 1030, a)
  each(9, i => { const a = -126 + i * 8, b = a + 8; r('plank-' + (i + 1), i % 2 ? 'red' : 'brown', s.poly(low(a), top(a), top((a + b) / 2), top(b), low(b), low((a + b) / 2))) })
  r('rail', 'red', s.sector(750, 1900, 985, 1030, -127, -53))
  each(6, i => { const a = -122 + i * 12.8, p = s.polar(750, 1900, 1075, a), q = s.polar(750, 1900, 838, a), t = (a + 90) * Math.PI / 180, dx = Math.cos(t) * 25, dy = Math.sin(t) * 25; r('post-' + (i + 1), 'red', s.poly([p[0] - dx, p[1] - dy], [p[0] + dx, p[1] + dy], [q[0] + dx, q[1] + dy], [q[0] - dx, q[1] - dy])); r('knob-' + (i + 1), 'yellow', s.ellipse(p[0], p[1] - 12, 33)) })
  // Banks and stones
  r('bank-left', 'green', [['M', -10, 1240], ['C', 120, 1210, 260, 1270, 320, 1370], ['C', 350, 1420, 360, 1470, 360, 1510], ['L', -10, 1510], ['Z']]); r('bank-right', 'green', [['M', 1510, 1240], ['C', 1380, 1210, 1240, 1270, 1180, 1370], ['C', 1150, 1420, 1140, 1470, 1140, 1510], ['L', 1510, 1510], ['Z']])
  each(4, i => r('stone-' + (i + 1), i % 2 ? 'sand' : 'mint', s.ellipse([440, 590, 910, 1050][i], [1440, 1465, 1462, 1435][i], 78, 48)))
  // Cherry branch across the upper left
  r('bough', 'brown', s.tube([[-40, 60], [160, 110], [330, 90], [500, 150], [700, 110]], [44, 36, 28, 22, 14])); r('bough-2', 'brown', s.tube([[150, 110], [230, 230], [220, 350]], [26, 22, 14]))
  const bloom = (n, x, y, k) => { each(5, i => r(`${n}-${i + 1}`, 'rose', s.petal(x, y, i * 72 - 90, 14 * k, 88 * k, 78 * k, .62))); r(n + '-heart', 'yellow', s.ellipse(x, y, 27 * k)) }
  bloom('bloom-1', 100, 200, 1); bloom('bloom-2', 215, 390, 1); bloom('bloom-3', 360, 120, 1.05); bloom('bloom-4', 720, 115, 1); bloom('bloom-5', 530, 140, .95)
  return d
})()
