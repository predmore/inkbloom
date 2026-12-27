import * as s from './shapes.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }

export const balloons = (() => {
  const d = s.drawing('balloons', 'Balloon Parade', ['red', 'orange', 'yellow', 'green', 'mint', 'sky', 'blue', 'lilac', 'brown'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500))
  r('cloud-1', 'mint', s.cloud(830, 150, .9)); r('cloud-2', 'mint', s.cloud(900, 830, 1)); r('cloud-3', 'mint', s.cloud(130, 1000, .85)); r('cloud-4', 'mint', s.cloud(1370, 160, .7))
  // Patchwork country
  r('hill-back', 'green', s.ground(1510, [-10, 1130], [350, 1070], [750, 1130], [1150, 1060], [1510, 1120]))
  const top = x => 1215 + 26 * Math.sin(x / 190)
  each(6, i => { const a = -40 + i * 265, b = a + 265, m = 1215 + (i % 2) * 20, c = ['yellow', 'mint', 'orange', 'green', 'yellow', 'mint'][i]; r('field-' + (i + 1), c, s.poly([a, top(a)], [(a + b) / 2, top((a + b) / 2)], [b, top(b)], [b + (b - 750) * .16, 1360], [a + (a - 750) * .16, 1360])) })
  each(5, i => { const a = -60 + i * 330, b = a + 330, y = 1360; r('acre-' + (i + 1), ['green', 'orange', 'mint', 'yellow', 'green'][i], s.poly([a, y], [b, y], [b + (b - 750) * .2, 1510], [a + (a - 750) * .2, 1510])) })
  each(3, i => ink(s.soft([400 + i * 40, 1500], [380 + i * 45, 1440], [385 + i * 50, 1395]), 6))
  each(5, i => { const x = [90, 640, 905, 1180, 1420][i], y = [1330, 1300, 1450, 1320, 1470][i]; r('tree-trunk-' + (i + 1), 'brown', s.rect(x - 21, y - 20, 42, 66)); r('tree-' + (i + 1), 'green', s.ellipse(x, y - 62, 54, 64)) })
  // A balloon of upright gores, with three kinds of pattern
  const balloon = (n, X, Y, R, c, kind) => {
    const o = kind === 'plain' ? 1.35 : 1.55
    const side = (t, u) => { const a = t * Math.PI, w = t < .55 ? Math.sin(a / 1.1) : Math.sin(.5 * Math.PI) * (1 - ((t - .55) / .45) ** 1.7 * .8); return [X + u * R * w, Y - R + t * R * 2.35] }
    const strip = (u, v, a, b) => { const q = [0, .2, .4, .6, .8, 1].map(t => a + (b - a) * t); return [...s.curve(q.map(t => side(t, u))), ...[...q].reverse().map((t, i, z) => i ? null : ['L', ...side(t, v)]).filter(Boolean), ...s.curve([...q].reverse().map(t => side(t, v))).slice(1), ['Z']] }
    if (kind !== 'plain') ink(s.join(s.line(side(1, -1), [X - R * .15, Y + R * 1.66]), s.line(side(1, 1), [X + R * .15, Y + R * 1.66])), 6)
    const us = [-1, -.62, -.21, .21, .62, 1]
    each(5, i => { if (kind === 'bands') return each(4, j => r(`${n}-${i + 1}-${j + 1}`, c[(i + j) % c.length], strip(us[i], us[i + 1], [.02, .27, .5, .72][j], [.27, .5, .72, 1][j]))); r(`${n}-${i + 1}`, c[i % c.length], strip(us[i], us[i + 1], .02, 1)) })
    if (kind === 'star') { r(n + '-belt', c[2], s.blob([X - R * 1.0, Y - R * .1], [X, Y + R * .12], [X + R * 1.0, Y - R * .1], [X + R * .96, Y + R * .36], [X, Y + R * .6], [X - R * .96, Y + R * .36])); each(3, i => r(`${n}-star-${i + 1}`, 'yellow', s.star(X + (i - 1) * R * .56, Y + R * [.24, .35, .24][i], R * .22, 5, .5))) }
    r(n + '-basket', 'brown', [['M', X - R * .24, Y + R * o + 20], ['L', X + R * .24, Y + R * o + 20], ['L', X + R * .19, Y + R * o + 40 + Math.max(66, R * .38)], ['L', X - R * .19, Y + R * o + 40 + Math.max(66, R * .38)], ['Z']]); r(n + '-rim', 'orange', s.rect(X - R * .28, Y + R * o, R * .56, Math.max(40, R * .15)))
  }
  balloon('big', 480, 440, 330, ['red', 'yellow', 'orange', 'lilac'], 'bands'); balloon('star', 1170, 520, 230, ['blue', 'sky', 'red'], 'star'); balloon('small', 800, 880, 140, ['green', 'orange'], 'plain')
  each(3, i => ink(s.move(s.soft([-50, -14], [-24, -26], [0, 4], [24, -26], [50, -14]), { x: [1040, 1130, 80][i], y: [120, 210, 640][i] }), 8))
  return d
})()

export const rocket = (() => {
  const d = s.drawing('rocket', 'Rocket to the Stars', ['blue', 'lilac', 'red', 'orange', 'yellow', 'sky', 'grey', 'rose', 'mint'])
  const { region: r, ink } = d
  r('space', 'blue', s.rect(0, 0, 1500, 1500))
  r('nebula-1', 'lilac', s.blob([-60, 180], [200, 60], [480, 150], [640, 60], [860, -60], [-60, -60])); r('nebula-2', 'lilac', s.blob([1560, 900], [1300, 830], [1180, 990], [1000, 1040], [1010, 1190], [1230, 1230], [1560, 1200]))
  // Ringed planet
  const at = sh => s.move(sh, { x: 285, y: 420, rot: -18 })
  r('ring-back', 'yellow', at(s.sector(0, 0, 0, 1, 180, 360).map(([o, ...v]) => [o, ...v.map((n, i) => n * (i % 2 ? 78 : 285))])))
  r('planet', 'orange', at(s.ellipse(0, 0, 185))); r('planet-band-1', 'rose', at([['M', -149, -110], ['C', -60, -78, 60, -78, 149, -110], ['C', 166, -88, 174, -66, 178, -50], ['C', 60, -8, -60, -8, -178, -50], ['C', -174, -66, -166, -88, -149, -110], ['Z']]))
  const half = (rx, ry, a, b) => Array.from({ length: 13 }, (_, i) => { const t = (a + (b - a) * i / 12) * Math.PI / 180; return [rx * Math.cos(t), ry * Math.sin(t)] })
  r('ring-front', 'yellow', at([...s.curve(half(290, 92, 0, 180)), ['L', ...half(196, 36, 180, 0)[0]], ...s.curve(half(196, 36, 180, 0)).slice(1), ['Z']]))
  // Moon below
  r('moon', 'grey', s.ellipse(330, 1660, 560)); for (const [i, x, y, a] of [[1, 150, 1260, 78], [2, 420, 1210, 60], [3, 330, 1390, 95], [4, 610, 1370, 70], [5, 80, 1440, 60]]) r('crater-' + i, i % 2 ? 'mint' : 'sky', s.ellipse(x, y, a, a * .62))
  // Rocket
  const R = (n, c, sh, w) => r(n, c, s.move(sh, { x: 850, y: 700, rot: 38 }), w), mir = sh => s.move(sh, { sx: -1, sy: 1 })
  each(3, i => R('flame-' + (i + 1), ['red', 'orange', 'yellow'][i], s.petal(0, 330, 90, 0, 400 - i * 105, 250 - i * 78, .32)))
  const fin = [['M', -120, 110], ['C', -250, 190, -290, 310, -280, 440], ['C', -220, 370, -170, 350, -110, 345], ['Z']], tip = [['M', -207, 180], ['C', -272, 260, -288, 350, -280, 440], ['C', -250, 400, -225, 382, -196, 368], ['Z']]
  R('fin-left', 'red', fin); R('fin-right', 'red', mir(fin)); R('fin-tip-left', 'yellow', tip); R('fin-tip-right', 'yellow', mir(tip))
  const w = y => 152 * Math.sqrt(Math.max(0, 1 - ((y - 60) / 560) ** 2))
  R('nose', 'red', [['M', 0, -520], ['C', 60, -480, w(-400) - 6, -440, w(-330), -330], ['L', -w(-330), -330], ['C', -w(-400) + 6, -440, -60, -480, 0, -520], ['Z']])
  ;[[-330, -235], [-235, 60], [60, 165], [165, 345]].forEach(([a, b], i) => { const q = [0, .25, .5, .75, 1].map(t => a + (b - a) * t); R('hull-' + (i + 1), ['yellow', 'mint', 'orange', 'mint'][i], s.poly(...q.map(y => [w(y), y]), ...[...q].reverse().map(y => [-w(y), y]))) })
  R('porthole', 'orange', s.ellipse(0, -90, 100)); R('window', 'sky', s.ellipse(0, -90, 68)); ink(s.move(s.soft([-34, -106], [-14, -128], [14, -132]), { x: 850, y: 700, rot: 38 }), 7)
  each(3, i => R('light-' + (i + 1), 'red', s.ellipse((i - 1) * 78, 112, 27))); R('fin-mid', 'red', s.petal(0, 210, 90, 0, 210, 82)); R('nozzle', 'grey', s.poly([-88, 338], [88, 338], [112, 392], [-112, 392]))
  // Little planets, stars, comet
  r('world', 'sky', s.ellipse(1290, 1240, 140)); r('land-1', 'mint', s.blob([1210, 1160], [1290, 1130], [1310, 1190], [1250, 1250], [1195, 1235])); r('land-2', 'mint', s.blob([1320, 1250], [1390, 1230], [1400, 1290], [1340, 1345], [1290, 1310]))
  r('comet-tail', 'yellow', [['M', 380, 60], ['C', 520, 110, 640, 130, 780, 120], ['L', 760, 220], ['C', 620, 200, 480, 140, 380, 60], ['Z']]); r('comet', 'orange', s.star(800, 175, 92, 7, .62))
  for (const [i, x, y, q, c] of [[1, 100, 760, 70, 'yellow'], [2, 330, 690, 64, 'yellow'], [3, 600, 340, 60, 'rose'], [4, 1400, 640, 72, 'yellow'], [5, 1050, 1390, 72, 'rose'], [6, 250, 1010, 62, 'rose'], [7, 860, 1330, 58, 'yellow'], [8, 1400, 90, 66, 'yellow']]) r('star-' + i, c, s.star(x, y, q, 5, .52))
  for (const [x, y] of [[90, 60], [560, 560], [80, 900], [420, 900], [1450, 400], [1180, 640], [1450, 780], [1130, 1130], [1450, 1440], [880, 60]]) ink(s.ellipse(x, y, 6), 3, true)
  return d
})()

export const submarine = (() => {
  const d = s.drawing('submarine', 'Deep Sea Explorer', ['yellow', 'orange', 'red', 'blue', 'sky', 'mint', 'green', 'lilac', 'sand'])
  const { region: r, ink } = d
  const wave = (y, a, o) => Array.from({ length: 12 }, (_, i) => [-60 + i * 150, y + ((i + o) % 2 ? -a : a)])
  r('air', 'mint', s.rect(-10, -10, 1520, 300)); r('sea-top', 'blue', s.ground(330, ...wave(130, 22, 0))); r('sea-mid', 'sky', s.ground(1510, ...wave(265, 24, 1)))
  r('abyss', 'blue', s.ground(1510, [-10, 1080], [300, 1000], [650, 1090], [1000, 1030], [1510, 1110]))
  // The boat
  r('periscope', 'orange', [['M', 670, 400], ['L', 670, 210], ['C', 670, 150, 710, 140, 830, 142], ['L', 830, 212], ['C', 760, 210, 740, 215, 740, 240], ['L', 740, 400], ['Z']]); r('periscope-eye', 'sky', s.ellipse(832, 177, 24, 40))
  r('tower', 'orange', [['M', 560, 560], ['L', 595, 380], ['L', 870, 380], ['L', 920, 560], ['Z']]); each(2, i => r('tower-window-' + (i + 1), 'sky', s.ellipse(680 + i * 108, 462, 36)))
  r('screw-up', 'red', s.petal(195, 700, -90, 20, 190, 92)); r('screw-down', 'red', s.petal(195, 700, 90, 20, 190, 92)); r('shaft', 'orange', s.rect(180, 668, 130, 64))
  r('rudder-up', 'red', s.poly([300, 600], [290, 440], [400, 440], [500, 580])); r('rudder-down', 'red', s.poly([300, 800], [290, 950], [400, 950], [500, 820]))
  const w = x => 208 * Math.sqrt(Math.max(0, 1 - Math.abs((x - 760) / 500) ** 2.6)), hull = (a, b) => { const q = Array.from({ length: 9 }, (_, i) => a + (b - a) * i / 8); return [...s.curve(q.map(x => [x, 700 - w(x)])), ['L', b, 700 + w(b)], ...s.curve([...q].reverse().map(x => [x, 700 + w(x)])).slice(1), ['Z']] }
  r('tail', 'orange', hull(262, 420)); r('hull', 'yellow', hull(420, 1040)); r('nose', 'orange', hull(1040, 1259))
  r('keel', 'orange', [['M', 420, 830], ['L', 1040, 830], ['L', 1040, 700 + w(1040)], ['C', 900, 912, 560, 912, 420, 700 + w(420)], ['Z']])
  each(3, i => { const x = 540 + i * 190; r('port-ring-' + (i + 1), 'red', s.ellipse(x, 690, 90)); r('port-' + (i + 1), 'sky', s.ellipse(x, 690, 50)) }); r('lamp', 'yellow', s.ellipse(1150, 690, 52)); each(8, i => ink(s.ellipse(465 + i * 76, 866, 6), 3, true))
  r('beam', 'yellow', s.poly([1262, 660], [1510, 560], [1510, 860], [1262, 730]))
  // An octopus in the corner, fish, bubbles
  const legs = [[[1160, 1180], [1010, 1210], [960, 1320], [1050, 1370]], [[1190, 1200], [1110, 1300], [1130, 1420], [1050, 1460]], [[1250, 1210], [1230, 1330], [1270, 1430], [1210, 1490]], [[1310, 1200], [1370, 1290], [1350, 1410], [1420, 1460]], [[1340, 1180], [1450, 1200], [1470, 1300], [1440, 1350]]]
  legs.forEach((p, i) => r('arm-' + (i + 1), 'lilac', s.tube(p, [44, 38, 32, 22]))); r('octopus', 'lilac', s.blob([1250, 930], [1370, 980], [1400, 1090], [1340, 1220], [1250, 1240], [1160, 1220], [1100, 1090], [1130, 980]))
  for (const m of [-1, 1]) { r('octo-eye-' + (m < 0 ? 'a' : 'b'), 'yellow', s.ellipse(1250 + 58 * m, 1090, 42, 48)); ink(s.ellipse(1250 + 50 * m, 1096, 16, 20), 3, true) } ink(s.soft([1210, 1170], [1250, 1190], [1290, 1170]), 9); for (const [i, x, y, q] of [[1, 1200, 1000, 26], [2, 1270, 985, 28]]) r('octo-spot-' + i, 'red', s.ellipse(x, y, q))
  const fish = (n, x, y, k, c) => { const f = sh => s.move(sh, { x, y, sx: k, sy: Math.abs(k) }); r(n + '-tail', c[1], f(s.poly([70, 0], [160, -80], [138, 0], [160, 80]))); r(n + '-fin', c[1], f(s.blob([-50, -60], [20, -140], [70, -110], [60, -40]))); r(n + '-body', c[0], f(s.blob([-140, 0], [-60, -82], [40, -66], [110, 0], [40, 66], [-60, 82]))); ink(f(s.soft([-54, -83], [-24, 0], [-54, 83])), 6); ink(f(s.ellipse(-92, -16, 10)), 3, true) }
  fish('fish-1', 1290, 420, 1, ['red', 'yellow']); fish('fish-2', 190, 400, -.85, ['green', 'orange']); fish('fish-3', 735, 1135, .8, ['orange', 'yellow'])
  // Treasure on the sea bed
  r('bed', 'sand', s.ground(1510, [-10, 1370], [300, 1330], [700, 1400], [1000, 1375], [1510, 1430]))
  r('chest-lid', 'orange', [['M', 170, 1210], ['C', 160, 1080, 230, 1050, 300, 1050], ['L', 400, 1050], ['C', 480, 1050, 540, 1090, 530, 1210], ['Z']]); r('gold', 'yellow', s.cloud(350, 1235, .92, .55)); r('chest', 'orange', s.rect(170, 1240, 360, 170)); each(2, i => r('strap-' + (i + 1), 'red', s.rect(215 + i * 210, 1240, 60, 170))); r('lock', 'yellow', s.ellipse(350, 1300, 44)); ink(s.ellipse(350, 1300, 9), 3, true)
  for (const [i, x, h] of [[1, 60, 330], [2, 590, 200], [3, 860, 270]]) r('weed-' + i, 'green', s.tube([[x, 1470], [x + 45, 1470 - h * .33], [x - 25, 1470 - h * .66], [x + 20, 1470 - h]], [38, 36, 32, 18]))
  r('starfish', 'red', s.star(710, 1440, 78, 5, .5)); r('shell', 'lilac', s.ellipse(980, 1440, 56, 42))
  for (const [i, x, y, q] of [[1, 90, 640, 38], [2, 60, 760, 28], [3, 105, 860, 32], [4, 1010, 400, 34], [5, 1080, 490, 26], [6, 830, 1010, 30], [7, 960, 960, 36]]) r('bubble-' + i, 'mint', s.ellipse(x, y, q))
  r('gull-sun', 'yellow', s.ellipse(230, 60, 74)); ink(s.join(s.soft([1060, 60], [1090, 44], [1115, 70], [1140, 44], [1170, 60]), s.soft([1260, 90], [1290, 74], [1315, 100], [1340, 74], [1370, 90])), 8)
  return d
})()

export const castle = (() => {
  const d = s.drawing('castle', 'Storybook Castle', ['rose', 'lilac', 'red', 'yellow', 'sand', 'grey', 'sky', 'green', 'brown'])
  const { region: r, ink } = d
  r('sky', 'sky', s.rect(0, 0, 1500, 1500)); r('sun', 'yellow', s.ellipse(180, 200, 115)); r('cloud-1', 'rose', s.cloud(1290, 210, .9)); r('cloud-2', 'rose', s.cloud(1330, 620, .8)); r('cloud-3', 'rose', s.cloud(140, 560, .8))
  r('hill-back', 'green', s.ground(1510, [-10, 940], [250, 850], [600, 930], [1000, 900], [1300, 830], [1510, 900]))
  const roof = (n, x, y, w, h, c) => { r(n + '-roof', c, [['M', x, y - h], ['C', x + w * .25, y - h * .45, x + w * .75, y - h * .15, x + w, y], ['C', x + w * .4, y + 26, x - w * .4, y + 26, x - w, y], ['C', x - w * .75, y - h * .15, x - w * .25, y - h * .45, x, y - h], ['Z']]); ink(s.line([x, y - h], [x, y - h - 92]), 9); r(n + '-flag', 'yellow', s.poly([x + 3, y - h - 92], [x + 118, y - h - 58], [x + 3, y - h - 24])) }
  const tower = (n, x, y, w, base, c, top, h) => { r(n, c, s.rect(x - w, y, w * 2, base - y)); r(n + '-band', 'sand', s.rect(x - w - 14, y, w * 2 + 28, 52)); roof(n, x, y, w + 42, h, top) }
  const slit = (n, x, y, k = 1, c = 'yellow') => r(n, c, [['M', x - 32 * k, y + 60 * k], ['L', x - 32 * k, y - 20 * k], ['C', x - 32 * k, y - 72 * k, x + 32 * k, y - 72 * k, x + 32 * k, y - 20 * k], ['L', x + 32 * k, y + 60 * k], ['Z']])
  // Keep behind, side towers, wall, gate house
  tower('keep', 750, 470, 125, 960, 'grey', 'lilac', 300); slit('keep-window-1', 690, 610); slit('keep-window-2', 810, 610); r('rose-window', 'rose', s.ellipse(750, 735, 52))
  tower('turret-left', 543, 640, 98, 960, 'sand', 'red', 230); tower('turret-right', 957, 640, 98, 960, 'sand', 'red', 230); slit('turret-window-left', 545, 770, .9); slit('turret-window-right', 955, 770, .9)
  tower('tower-left', 330, 700, 112, 1220, 'grey', 'rose', 280); tower('tower-right', 1170, 700, 112, 1220, 'grey', 'rose', 280)
  for (const [k, x] of [['left', 330], ['right', 1170]]) { slit(`tower-window-${k}-1`, x, 850, 1.05); slit(`tower-window-${k}-2`, x, 1030, 1.05) }
  r('wall', 'grey', s.rect(442, 890, 616, 330))
  each(7, i => r('merlon-' + (i + 1), i % 2 ? 'sand' : 'grey', s.rect(442 + i * 88, 842, 88, 74)))
  each(3, j => each(j % 2 ? 2 : 3, i => { for (const m of [0, 1]) { const x = 456 + i * 52 + (j % 2 ? 26 : 0); ink((m ? s.flip : v => v)(s.line([x, 975 + j * 70], [x + 40, 975 + j * 70])), 6) } }))
  r('gate-arch', 'sand', [['M', 610, 1230], ['L', 610, 1080], ['C', 610, 900, 890, 900, 890, 1080], ['L', 890, 1230], ['Z']]); each(4, i => r('gate-' + (i + 1), i % 2 ? 'red' : 'brown', [['M', 660 + i * 45, 1230], ['L', 660 + i * 45, [1045, 1002, 988, 1002][i]], ['L', 705 + i * 45, [1002, 988, 1002, 1045][i]], ['L', 705 + i * 45, 1230], ['Z']]))
  // Hill, moat, drawbridge, path
  r('hill', 'green', s.ground(1510, [-10, 1150], [200, 1190], [500, 1222], [750, 1226], [1000, 1222], [1300, 1190], [1510, 1150]))
  r('moat', 'sky', s.blob([-60, 1330], [250, 1290], [750, 1275], [1250, 1290], [1560, 1330], [1560, 1420], [1200, 1395], [750, 1385], [300, 1395], [-60, 1420]))
  each(4, i => r('bridge-' + (i + 1), i % 2 ? 'sand' : 'brown', s.poly([645 - i * 9, 1230 + i * 42], [855 + i * 9, 1230 + i * 42], [864 + i * 9, 1272 + i * 42], [636 - i * 9, 1272 + i * 42]))); r('path', 'sand', [['M', 609, 1398], ['L', 891, 1398], ['C', 900, 1440, 930, 1480, 960, 1510], ['L', 540, 1510], ['C', 570, 1480, 600, 1440, 609, 1398], ['Z']])
  for (const [i, x, y, k] of [[1, 100, 1130, 1.05], [2, 1410, 1130, 1.05]]) { r('oak-trunk-' + i, 'brown', s.rect(x - 28, y - 20, 56, 140)); r('oak-' + i, 'green', s.blob([x - 110 * k, y - 30], [x - 120 * k, y - 120], [x - 50 * k, y - 210], [x + 50 * k, y - 210], [x + 120 * k, y - 120], [x + 110 * k, y - 30], [x, y])); each(3, j => r(`fruit-${i}-${j + 1}`, 'red', s.ellipse(x + [-52, 48, 0][j], y + [-75, -80, -150][j], 27))) }
  const bush = (n, x, c) => { r(n, 'green', s.cloud(x, 1480, .95, .75)); each(3, i => r(`${n}-rose-${i + 1}`, c, s.ellipse(x + (i - 1) * 95, [1470, 1440, 1470][i], 32))) }
  bush('bush-1', 190, 'rose'); bush('bush-2', 1310, 'yellow')
  r('swan', 'sand', [['M', 250, 1335], ['C', 290, 1330, 330, 1330, 350, 1320], ['C', 400, 1310, 350, 1240, 400, 1215], ['C', 440, 1200, 470, 1240, 440, 1270], ['C', 420, 1290, 450, 1330, 420, 1365], ['C', 380, 1395, 290, 1390, 250, 1335], ['Z']]); ink(s.ellipse(422, 1238, 6), 3, true); ink(s.line([448, 1245], [476, 1256]), 9)
  return d
})()
