import * as s from './shapes.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }

export const owl = (() => {
  const d = s.drawing('owl', 'Wise Old Owl', ['brown', 'sand', 'orange', 'yellow', 'green', 'sky', 'red', 'lilac'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  r('sun', 'yellow', s.ellipse(750, 700, 640))
  // Autumn twigs hang into the upper corners
  for (const m of [0, 1]) {
    const f = m ? s.flip : x => x, side = m ? 'right' : 'left'
    r('twig-' + side, 'brown', f(s.tube([[-40, 90], [130, 130], [290, 250], [370, 420]], [34, 28, 24, 20])))
    for (const [i, x, y, a, c] of [[1, 90, 150, 105, 'red'], [2, 210, 200, 115, 'orange'], [3, 300, 290, 130, 'red'], [4, 150, 110, -35, 'green'], [5, 290, 220, -30, 'orange'], [6, 370, 400, 80, 'green']])
      r(`leaf-${side}-${i}`, c, f(s.petal(x, y, a, 0, 235, 118)))
  }
  r('tail', 'brown', s.blob([620, 1230], [880, 1230], [900, 1420], [830, 1490], [750, 1500], [670, 1490], [600, 1420]))
  ink(s.join(s.line([700, 1400], [700, 1490]), s.line([800, 1400], [800, 1490])), 7)
  r('body', 'brown', s.blob([750, 560], [1060, 700], [1130, 960], [1000, 1220], [750, 1310], [500, 1220], [370, 960], [440, 700]))
  r('belly', 'sand', s.ellipse(750, 1000, 262, 292))
  const rows = [[1205, 2], [1115, 3], [1025, 4], [935, 3], [845, 4]]
  rows.forEach(([y, n], j) => each(n, i => r(`feather-${j + 1}-${i + 1}`, (i + j) % 2 ? 'orange' : 'yellow', s.petal(750 + (i - (n - 1) / 2) * 118, y - 62, 90, 0, 142, 122, .6))))
  for (const m of [0, 1]) {
    const f = m ? s.flip : x => x, side = m ? 'right' : 'left'
    r('wing-' + side, 'lilac', f(s.blob([455, 700], [540, 830], [520, 1040], [440, 1220], [330, 1290], [315, 1100], [350, 850])))
    each(4, i => r(`quill-${side}-${i + 1}`, i % 2 ? 'sky' : 'red', f(s.petal(440 - i * 6, 870 + i * 72, 104 + i * 5, 0, 215 - i * 6, 104, .55))))
  }
  r('head', 'brown', [['M', 750, 330], ['C', 860, 330, 960, 290, 1080, 180], ['C', 1090, 330, 1120, 420, 1110, 560], ['C', 1090, 740, 920, 810, 750, 810],
    ['C', 580, 810, 410, 740, 390, 560], ['C', 380, 420, 410, 330, 420, 180], ['C', 540, 290, 640, 330, 750, 330], ['Z']])
  r('brow', 'sand', [['M', 750, 520], ['C', 700, 430, 610, 380, 500, 345], ['C', 610, 350, 690, 350, 750, 375], ['C', 810, 350, 890, 350, 1000, 345], ['C', 890, 380, 800, 430, 750, 520], ['Z']])
  for (const [k, x] of [['left', 580], ['right', 920]]) {
    each(10, i => r(`ruff-${k}-${i + 1}`, i % 2 ? 'sand' : 'orange', s.sector(x, 565, 95, 168, i * 36, i * 36 + 36)))
    r('eye-' + k, 'yellow', s.ellipse(x, 565, 98))
    ink(s.ellipse(x, 565, 54), 4, true)
    r('glint-' + k, 'sky', s.ellipse(x + 17, 545, 21), 0)
  }
  r('beak', 'red', s.blob([750, 600], [795, 650], [750, 755], [705, 650]))
  // The branch it sits on, and its toes
  r('branch', 'brown', s.tube([[-60, 1330], [350, 1345], [800, 1330], [1200, 1350], [1560, 1300]], [62, 56, 52, 50, 44], 0, 1, false))
  ink(s.join(s.soft([90, 1320], [240, 1332], [400, 1325]), s.soft([1080, 1345], [1200, 1330], [1340, 1335])), 6)
  for (const [k, x] of [['left', 640], ['right', 860]]) each(3, i => r(`toe-${k}-${i + 1}`, 'orange', s.ellipse(x + (i - 1) * 62, 1310, 34, 60)))
  r('sprig-1', 'green', s.petal(150, 1300, -65, 0, 210, 100)); r('sprig-2', 'red', s.petal(150, 1300, -115, 0, 190, 95))
  r('sprig-3', 'green', s.petal(1350, 1300, -60, 0, 200, 100)); r('sprig-4', 'orange', s.petal(1350, 1300, -112, 0, 205, 100))
  return d
})()

export const turtle = (() => {
  const d = s.drawing('turtle', 'Reef Turtle', ['green', 'mint', 'sand', 'yellow', 'sky', 'blue', 'rose', 'orange', 'lilac'])
  const { region: r, ink } = d
  r('deep', 'blue', s.rect(0, 0, 1500, 1500))
  r('light-1', 'sky', s.poly([-10, -10], [330, -10], [-10, 640])); r('light-2', 'sky', s.poly([560, -10], [840, -10], [-10, 1500], [-10, 1010]))
  r('light-3', 'sky', s.poly([1090, -10], [1420, -10], [560, 1510], [230, 1510]))
  const at = sh => s.move(sh, { x: 730, y: 690, rot: 38, sx: 1.12 }), R = (n, c, sh) => r(n, c, at(sh))
  const both = (n, c, sh) => { R(n + '-a', c, sh); R(n + '-b', c, s.move(sh, { sx: -1, sy: 1 })) }
  R('tail', 'mint', s.petal(0, 330, 90, 0, 125, 80))
  both('hind', 'mint', s.blob([-170, 260], [-300, 300], [-385, 420], [-330, 480], [-210, 430], [-110, 350]))
  both('hind-spot', 'green', s.blob([-215, 335], [-290, 365], [-315, 425], [-240, 400]))
  both('flipper', 'mint', s.blob([-210, -250], [-400, -300], [-570, -200], [-660, -20], [-620, 30], [-500, -60], [-360, -110], [-250, -120]))
  const spots = [[-330, -215, 45], [-440, -190, 42], [-535, -115, 38]]
  spots.forEach(([x, y, q], i) => both('spot-' + (i + 1), 'green', s.ellipse(x, y, q, q * .8, -25)))
  R('neck', 'mint', s.blob([-75, -270], [-80, -400], [0, -440], [80, -400], [75, -270]))
  R('head', 'mint', s.blob([-88, -420], [-95, -520], [-50, -600], [0, -620], [50, -600], [95, -520], [88, -420], [0, -380]))
  R('crown', 'green', s.poly([0, -580], [48, -530], [38, -455], [-38, -455], [-48, -530]))
  for (const m of [-1, 1]) ink(at(s.ellipse(68 * m, -535, 12, 15)), 3, true)
  // Shell: rim plates, then five plates down the middle and four on each side
  const E = (a, k = 1) => [Math.sin(a * Math.PI / 180) * 285 * k, -Math.cos(a * Math.PI / 180) * 355 * k]
  each(20, i => { const a = i * 18, b = a + 18, q = [0, .25, .5, .75, 1].map(t => a + (b - a) * t); R('rim-' + (i + 1), i % 2 ? 'sand' : 'yellow', s.poly(...q.map(v => E(v, 1.04)), ...q.reverse().map(v => E(v, .79)))) })
  const mid = [-282, -180, -62, 62, 180, 282], w = [58, 104, 118, 104, 58], xs = [48, 78, 78, 78, 78, 48]
  each(5, i => R('scute-' + (i + 1), i % 2 ? 'orange' : 'rose', s.poly([-xs[i], mid[i]], [xs[i], mid[i]], [w[i] + 12, (mid[i] + mid[i + 1]) / 2], [xs[i + 1], mid[i + 1]], [-xs[i + 1], mid[i + 1]], [-w[i] - 12, (mid[i] + mid[i + 1]) / 2])))
  const g = i => [-(w[i] + 12), (mid[i] + mid[i + 1]) / 2], e = a => E(-a, .8)
  const sides = [[g(0), [-xs[1], mid[1]], g(1), e(76), e(64), e(52), e(40), e(26), e(12), [-xs[0], mid[0]]], [g(1), [-xs[2], mid[2]], g(2), e(90), e(83), e(76)], [g(2), [-xs[3], mid[3]], g(3), e(104), e(97), e(90)], [g(3), [-xs[4], mid[4]], g(4), [-xs[5], mid[5]], e(168), e(154), e(140), e(128), e(116), e(104)]]
  sides.forEach((p, i) => both('plate-' + (i + 1), i % 2 ? 'lilac' : 'green', s.poly(...p)))
  // Fish, coral and weed
  const fish = (n, x, y, k, rot, c) => { const f = sh => s.move(sh, { x, y, rot, sx: k, sy: Math.abs(k) })
    r(n + '-tail', c[1], f(s.poly([60, 0], [150, -72], [130, 0], [150, 72]))); r(n, c[0], f(s.blob([-125, 0], [-50, -72], [40, -58], [95, 0], [40, 58], [-50, 72])))
    r(n + '-band', c[1], f([['M', -32, -74], ['C', 0, -30, 0, 30, -32, 74], ['L', 24, 66], ['C', 50, 25, 50, -25, 24, -66], ['Z']])); ink(f(s.ellipse(-82, -14, 9)), 3, true) }
  fish('fish-1', 1340, 190, .92, 12, ['orange', 'yellow']); fish('fish-2', 1330, 470, .88, -8, ['rose', 'yellow']); fish('fish-3', 210, 1010, -.95, 10, ['yellow', 'orange'])
  r('sand', 'sand', s.ground(1510, [-10, 1330], [250, 1290], [600, 1370], [950, 1330], [1250, 1270], [1510, 1310]))
  const coral = (n, x, c, k) => [[-150, -330, 58], [-60, -420, 62], [55, -360, 60], [150, -260, 55]].forEach(([dx, dy, q], i) => r(`${n}-${i + 1}`, c[i % 2], s.tube([[x + dx * .25 * k, 1440], [x + dx * .8 * k, 1440 + dy * .5 * k], [x + dx * k, 1440 + dy * k]], [q * .7 * k, q * .75 * k, q * k])))
  coral('coral-left', 190, ['rose', 'lilac'], .8); coral('coral-right', 1290, ['orange', 'rose'], .95)
  for (const [i, x] of [[1, 480], [2, 1010]]) r('weed-' + i, 'green', s.tube([[x, 1450], [x + 40, 1370], [x - 30, 1270], [x + 25, 1170]], [40, 38, 34, 14]))
  each(4, i => r('bubble-' + (i + 1), 'mint', s.ellipse([860, 930, 790, 90][i], [70, 165, 165, 760][i], [44, 34, 28, 40][i])))
  for (const [x, y] of [[640, 1440], [760, 1420], [860, 1450], [330, 1460], [1140, 1455]]) ink(s.ellipse(x, y, 7), 2, true)
  return d
})()

export const elephant = (() => {
  const d = s.drawing('elephant', 'Festival Elephant', ['grey', 'red', 'yellow', 'orange', 'green', 'sky', 'rose', 'lilac', 'sand'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  r('sun', 'yellow', s.ellipse(225, 235, 125)); each(12, i => r('ray-' + (i + 1), 'orange', s.poly(s.polar(225, 235, 143, i * 30 - 13), s.polar(225, 235, 215, i * 30), s.polar(225, 235, 143, i * 30 + 13))))
  r('cloud-1', 'rose', s.cloud(760, 190, 1.05)); r('cloud-2', 'rose', s.cloud(1260, 250, .85))
  r('hills', 'green', s.ground(1510, [-10, 1010], [250, 930], [560, 990], [900, 900], [1250, 980], [1510, 900]))
  r('plain', 'sand', s.ground(1510, [-10, 1220], [400, 1190], [900, 1230], [1510, 1180]))
  r('tree-trunk', 'orange', s.tube([[1330, 1010], [1310, 800], [1350, 600]], [40, 32, 26], 0, 1, false))
  r('tree-low', 'green', s.cloud(1290, 640, .95, .8)); r('tree-high', 'green', s.cloud(1350, 520, .85, .75))
  // Far legs, tail, body, near legs
  r('far-leg-1', 'lilac', [['M', 560, 980], ['L', 700, 980], ['L', 706, 1290], ['L', 566, 1290], ['Z']]); r('far-leg-2', 'lilac', [['M', 940, 980], ['L', 1080, 980], ['L', 1072, 1290], ['L', 932, 1290], ['Z']])
  r('tail', 'grey', s.tube([[1180, 760], [1260, 830], [1262, 960], [1235, 1050]], [22, 18, 15, 13])); r('tail-tuft', 'red', s.petal(1240, 1035, 100, 0, 150, 84))
  r('body', 'grey', [['M', 470, 700], ['C', 520, 540, 720, 480, 900, 490], ['C', 1110, 500, 1215, 640, 1215, 840], ['C', 1215, 960, 1190, 1060, 1185, 1330], ['L', 1000, 1330],
    ['C', 1005, 1200, 990, 1120, 950, 1075], ['C', 860, 1105, 740, 1105, 655, 1080], ['C', 640, 1150, 640, 1240, 645, 1330], ['L', 460, 1330], ['C', 465, 1150, 440, 900, 470, 700], ['Z']])
  for (const [n, x] of [['front', 462], ['back', 1002]]) { r(`anklet-${n}`, 'yellow', s.rect(x - 8, 1200, 198, 62)); each(3, i => r(`nail-${n}-${i + 1}`, 'rose', s.ellipse(x + 34 + i * 57, 1322, 28, 32))) }
  // Blanket
  r('blanket', 'red', [['M', 640, 520], ['C', 760, 470, 930, 470, 1040, 530], ['C', 1070, 650, 1080, 790, 1075, 900], ['C', 940, 930, 770, 930, 655, 900], ['C', 660, 760, 650, 640, 640, 520], ['Z']])
  r('hem', 'yellow', [['M', 655, 838], ['C', 770, 866, 940, 866, 1078, 838], ['L', 1075, 912], ['C', 940, 942, 770, 942, 653, 912], ['Z']])
  each(6, i => r('tassel-' + (i + 1), i % 2 ? 'orange' : 'lilac', s.petal(690 + i * 70, 918 + [4, 14, 19, 19, 14, 4][i], 90, 0, 112, 60)))
  each(8, i => r('bloom-' + (i + 1), i % 2 ? 'orange' : 'yellow', s.petal(862, 690, i * 45, 34, 142, 80))); r('bloom-heart', 'rose', s.ellipse(862, 690, 46))
  r('saddle', 'lilac', s.blob([700, 505], [720, 440], [850, 415], [980, 440], [1000, 508], [850, 540]))
  // Head with trunk, tusk and ear
  r('trunk', 'grey', s.tube([[335, 740], [270, 880], [245, 1020], [200, 1130], [110, 1130], [75, 1040]], [88, 74, 58, 46, 38, 32]))
  for (const [t, k] of [[.36, 50], [.48, 46], [.58, 40]]) { const { p, t: q } = s.along([[335, 740], [270, 880], [245, 1020], [200, 1130], [110, 1130], [75, 1040]], t); ink(s.soft([p[0] + q[1] * k, p[1] - q[0] * k], [p[0] + q[0] * 14, p[1] + q[1] * 14], [p[0] - q[1] * k * .3, p[1] + q[0] * k * .3]), 6) }
  r('head', 'grey', s.blob([560, 520], [585, 660], [540, 800], [420, 850], [300, 800], [262, 660], [300, 520], [430, 455]))
  r('tusk', 'sand', [['M', 372, 812], ['C', 380, 900, 350, 990, 262, 1010], ['C', 330, 1050, 450, 980, 452, 812], ['Z']])
  r('cap', 'red', [['M', 292, 535], ['C', 330, 440, 500, 420, 566, 520], ['C', 500, 560, 440, 620, 405, 700], ['C', 380, 620, 350, 570, 292, 535], ['Z']]); r('cap-gem', 'yellow', s.ellipse(425, 545, 42, 50))
  ink(s.ellipse(345, 690, 15, 18), 3, true); ink(s.soft([312, 662], [342, 646], [376, 660]), 6)
  r('ear', 'grey', s.blob([520, 520], [640, 500], [740, 580], [740, 740], [660, 880], [560, 900], [510, 780], [480, 640])); r('ear-inner', 'rose', s.blob([555, 580], [640, 565], [692, 630], [685, 740], [630, 825], [575, 830], [545, 740], [530, 650]))
  each(5, i => { const x = [90, 330, 780, 860, 1390][i], y = [1330, 1420, 1410, 1300, 1370][i]; ink(s.join(s.line([x, y], [x - 22, y - 45]), s.line([x, y], [x + 4, y - 56]), s.line([x, y], [x + 28, y - 42])), 6) })
  return d
})()

export const peacock = (() => {
  const d = s.drawing('peacock', 'Royal Peacock', ['blue', 'green', 'mint', 'yellow', 'orange', 'lilac', 'rose', 'sky', 'sand'])
  const { region: r, ink } = d, X = 750, Y = 1010
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  r('lawn', 'mint', s.ground(1510, [-10, 1180], [350, 1130], [750, 1160], [1150, 1130], [1510, 1180]))
  // Three fans of feathers, the outer first
  const fan = (n, k, r0, r1, w, a0, a1, c) => each(k, i => {
    const a = a0 + (a1 - a0) * i / (k - 1); r(`${n}-${i + 1}`, c[i % c.length], s.petal(X, Y, a, r0, r1, w, .72))
    if (n === 'middle' && i === 5) return   // its eye sits behind the head
    const e = s.polar(X, Y, r1 - w * .72, a)
    r(`${n}-eye-${i + 1}`, 'yellow', s.ellipse(...e, w * .32, w * .27, a)); if (w > 170) r(`${n}-dot-${i + 1}`, 'blue', s.ellipse(...e, w * .15), 5)
  })
  fan('outer', 13, 200, 890, 212, -192, 12, ['green', 'lilac']); fan('middle', 11, 160, 640, 176, -186, 6, ['orange', 'green']); fan('inner', 8, 100, 430, 150, -176, -4, ['rose', 'sky'])
  r('leg-left', 'orange', s.rect(674, 1270, 42, 150)); r('leg-right', 'orange', s.rect(784, 1270, 42, 150))
  for (const x of [696, 806]) ink(s.join(s.line([x, 1412], [x - 50, 1440]), s.line([x, 1412], [x, 1450]), s.line([x, 1412], [x + 50, 1440])), 11)
  r('body', 'blue', [['M', 700, 640], ['C', 690, 740, 690, 790, 640, 870], ['C', 560, 990, 560, 1190, 680, 1280], ['C', 720, 1305, 780, 1305, 820, 1280], ['C', 940, 1190, 940, 990, 860, 870], ['C', 810, 790, 810, 740, 800, 640], ['Z']])
  each(3, j => each(j + 2, i => r(`scale-${j + 1}-${i + 1}`, (i + j) % 2 ? 'mint' : 'sky', s.petal(X + (i - (j + 1) / 2) * 76, 900 + j * 100, 90, 0, 124, 78, .6))))
  each(3, i => { const p = s.polar(X, 560, 196, -112 + i * 22); ink(s.line([X + (i - 1) * 14, 520], p), 7); r('crest-' + (i + 1), 'orange', s.ellipse(...p, 32)) })
  r('head', 'blue', s.ellipse(X, 590, 88, 96)); r('beak', 'yellow', s.poly([X - 30, 612], [X + 30, 612], [X, 690]))
  for (const m of [-1, 1]) ink(s.ellipse(X + 40 * m, 575, 12, 15), 3, true)
  const daisy = (n, x, y, c) => { each(6, i => r(`${n}-${i + 1}`, c, s.petal(x, y, i * 60 + 30, 22, 92, 62))); r(n + '-heart', 'yellow', s.ellipse(x, y, 32)) }
  daisy('flower-left', 190, 1330, 'rose'); daisy('flower-right', 1310, 1330, 'lilac'); daisy('flower-mid', 1080, 1400, 'orange'); daisy('flower-low', 430, 1400, 'sand')
  return d
})()
