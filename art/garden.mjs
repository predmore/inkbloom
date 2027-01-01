import * as s from './shapes.mjs'
import { scene, r, ink, dot, at, each as times, bg, land, pen, bold, within, B, O, P, E, L, Q, T, F, TICKS, NG } from './kit.mjs'
import { LOCKS, LEAF, PUFFBALL, puffball, onPage, bloom, bud, leafy } from './scenic.mjs'
const each = (n, f) => { for (let i = 0; i < n; i++) f(i) }
const put = (sh, x, y, rot = 0, k = 1) => s.move(sh, { x, y, rot, sx: k, sy: Math.abs(k) })
// A leaf with a midrib and side veins that stop short of the edge, so it stays one area.
const veins = (x, y, a, l, w, k = 1) => put(s.join(L([[l * .14, 0], [l * .7, 0]]), ...[.28, .42, .56].flatMap(t => [1, -1].map(m => O([[l * t, 0], [l * t + l * .05, m * w * .13], [l * t + l * .1, m * w * .23]])))), x, y, a, k)
const leafShape = (l, w) => B(`0,0! ${l * .16},${-w * .38} ${l * .42},${-w * .52} ${l * .74},${-w * .3} ${l},0! ${l * .74},${w * .3} ${l * .42},${w * .52} ${l * .16},${w * .38}`)

export const butterfly = (() => {
  const d = s.drawing('butterfly', 'Painted Butterfly', ['orange', 'yellow', 'rose', 'lilac', 'blue', 'sky', 'green', 'mint', 'brown'])
  d.modern = true; const { region: r, ink, bold } = d
  r('sky', 'mint', Q(0, 0, 1500, 1500))
  each(6, i => { const [x, y, a, l, w] = [[200, 1370, -118, 280, 130], [240, 1420, -6, 300, 120], [740, 1420, -164, 280, 120], [760, 1420, -16, 280, 120], [1260, 1420, -174, 300, 120], [1300, 1370, -62, 280, 130]][i]; bold(() => r('leaf-' + (i + 1), 'green', put(leafShape(l, w), x, y, a)), 2); ink(put(s.join(L([[l * .5, 0], [l * .84, 0]]), L([[l * .6, 0], [l * .68, -w * .2]]), L([[l * .6, 0], [l * .68, w * .2]])), x, y, a), 4) })
  // The scalloped edge of a wing through the cusps p
  const scallop = (p, k) => p.slice(1).map((q, i) => { const a = p[i], x = q[0] - a[0], y = q[1] - a[1], u = k * y / Math.hypot(x, y), v = -k * x / Math.hypot(x, y); return ['C', a[0] + x * .25 + u * -1.3, a[1] + y * .25 - v * 1.3, a[0] + x * .75 - u * 1.3, a[1] + y * .75 - v * 1.3, ...q] })
  const rim = [[134, 176], [106, 272], [122, 372], [152, 470], [190, 566], [238, 654], [300, 734]], low = [[318, 868], [270, 944], [262, 1030], [290, 1112], [350, 1180]]
  const fore = [['M', 738, 778], ['C', 700, 600, 560, 380, 400, 250], ['C', 310, 180, 210, 140, 134, 176], ...scallop(rim, 18), ['C', 420, 800, 620, 826, 738, 778], ['Z']]
  const hind = [['M', 738, 806], ['C', 620, 760, 420, 756, 318, 868], ...scallop(low, 18), ['C', 366, 1230, 340, 1310, 372, 1376], ['C', 400, 1416, 456, 1404, 470, 1350], ['C', 478, 1310, 460, 1270, 470, 1232], ['C', 520, 1262, 570, 1240, 600, 1196], ['C', 660, 1150, 716, 1060, 738, 960], ['Z']]
  const cell = (a, b, c, e, out) => { const m = [(a[0] + b[0] + c[0] + e[0]) / 4, (a[1] + b[1] + c[1] + e[1]) / 4], q = p => [m[0] + (p[0] - m[0]) * .87, m[1] + (p[1] - m[1]) * .82], [A, G, H, D] = [a, b, c, e].map(q), n = [(G[0] + H[0]) / 2 - out, (G[1] + H[1]) / 2 + out * .1]; return [['M', ...A], ['L', ...G], ['C', G[0] + (n[0] - G[0]) * .9, G[1] + (n[1] - G[1]) * .3, H[0] + (n[0] - H[0]) * .9, H[1] + (n[1] - H[1]) * .3, ...H], ['L', ...D], ['Z']] }
  const I = [[520, 392], [440, 398], [402, 456], [406, 526], [444, 594], [530, 664]], U = [[268, 206], [184, 268], [196, 376], [226, 482], [268, 580], [330, 672]]
  for (const g of [0, 1]) {
    const f = g ? sh => F(sh, 750) : x => x, k = g ? '-right' : '-left', R = (n, c, sh, w) => r(n + k, c, f(sh), w)
    bold(() => R('hind', 'lilac', hind), 7)
    ;['572,858! 470,842 380,868 340,914! 430,946 530,934!', '516,960! 430,966 330,946 318,1020! 340,1052 440,1044 524,1006!', '532,1026! 450,1062 346,1080 372,1140! 432,1186 516,1120 566,1044!', '596,1046! 566,1120 490,1186 528,1220! 604,1172 652,1090 648,1024!'].forEach((t, i) => R('hind-pane-' + (i + 1), ['sky', 'yellow', 'rose', 'sky'][i], B(t)))
    R('hind-heart', 'orange', B('712,852! 640,858 572,906 552,976 602,1012 666,980 714,914!')); R('hind-drop', 'yellow', E(424, 1290, 28, 44, 10))
    ink(f(s.join(L('540,886 420,892'), L('500,986 380,998'), L('522,1060 420,1120'), L('606,1080 562,1168'), O('686,880 630,900 590,950'))), 4)
    bold(() => R('fore', 'orange', fore), 7)
    each(5, i => R('pane-' + (i + 1), ['yellow', 'rose', 'yellow', 'rose', 'yellow'][i], cell(I[i], U[i], U[i + 1], I[i + 1], 20)))
    each(5, i => { const a = [(I[i][0] + I[i + 1][0]) / 2, (I[i][1] + I[i + 1][1]) / 2], b = [(U[i][0] + U[i + 1][0]) / 2, (U[i][1] + U[i + 1][1]) / 2], t = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; ink(f(L([t(.2), t(.72)])), 4) })
    R('fan-heart', 'blue', B('716,744! 660,620 590,510 526,436! 470,430 440,470 440,526 480,590 560,660!'))
    R('fan-star', 'sky', B('700,770! 620,720 540,694 460,690 380,704! 440,756 560,786'))
    ink(f(s.join(O('682,700 620,600 540,500'), O('650,700 570,620 500,540'), O('660,762 560,734 470,722'))), 4)
    for (const [i, x, y, a] of [[1, 150, 226, 0], [2, 204, 528, -14], [3, 302, 694, -40]]) R('spot-' + i, 'blue', E(x, y, 19, 25, a))
    for (const [x, y] of [[152, 320], [166, 420], [232, 616], [206, 184], [300, 900], [286, 984], [286, 1064], [326, 1138]]) ink(f(E(x, y, 6)), 3, true)
  }
  // Body: one abdomen that tapers, a furred chest, a small head with round eyes at its sides, feelers with clubs
  for (const m of [-1, 1]) { ink(O([[750 + 12 * m, 622], [750 + 50 * m, 480], [750 + 140 * m, 350]]), 7); bold(() => r('feeler-' + (m < 0 ? 'left' : 'right'), 'yellow', put(B('-30,-5! 0,-20 34,-17 46,0 34,17 0,20 -30,5!'), 750 + 156 * m, 330, m < 0 ? -128 : -52)), 3) }
  const ab = B('716,820! 706,880 712,960 724,1050 738,1130 750,1170! 762,1130 776,1050 788,960 794,880 784,820!')
  for (const m of [-1, 1]) r('eye' + m, 'orange', E(750 + 35 * m, 636, 30, 32), 8)
  bold(() => { r('abdomen', 'brown', ab); r('chest', 'brown', B('750,668 792,684 814,732 808,800 784,846! 716,846! 692,800 686,732 708,684')); r('head', 'orange', B('750,604! 768,616 770,650 760,674! 740,674! 730,650 732,616')) }, 5)
  each(5, i => { const y = 884 + i * 46, w = [44, 41, 37, 32, 27][i]; ink(O([[750 - w, y - 6], [750, y + 10], [750 + w, y - 6]]), 5) })
  for (const m of [-1, 1]) { ink(O([[750 + 48 * m, 618], [750 + 55 * m, 628], [750 + 55 * m, 638]]), 4); for (const [x, y] of [[14, 706], [38, 712], [20, 738], [48, 746], [14, 770], [40, 780], [22, 804]]) ink(L([[750 + x * m, y], [750 + (x + 6) * m, y + 20]]), 4) }
  // Flowers below, each of its own size, with leaves
  const flower = (n, x, y, k, c, t, pet) => { bold(() => { for (const j of [1, 3, 5, 7, 0, 2, 4, 6]) { const f = sh => put(sh, x, y, j * 45 + t, k); r(`${n}-${j + 1}`, c[j % 2], f(B(pet))); ink(f(s.join(L('66,0 104,0'), L('72,-14 96,-20'), L('72,14 96,20'))), 4) } r(n + '-heart', 'yellow', E(x, y, 46 * k)) }, 3); each(10, i => ink(E(...s.polar(x, y, 33 * k, i * 36), 3), 3, true)) }
  flower('flower-1', 176, 1360, 1.02, ['rose', 'lilac'], 12, '28,0! 60,-44 110,-54 146,-28 134,0! 146,28 110,54 60,44')
  flower('flower-3', 1310, 1366, 1.06, ['rose', 'lilac'], 30, '28,0! 60,-44 110,-54 146,-28 134,0! 146,28 110,54 60,44')
  flower('flower-2', 750, 1390, .86, ['lilac', 'sky'], 22, '28,0! 64,-46 112,-44 156,0! 112,44 64,46')
  // Two small ones flutter by, one from above and one with its wings closed
  { const f = sh => put(sh, 580, 148, -16, .92)
    bold(() => { for (const g of [0, 1]) { const h = sh => f(g ? F(sh, 0) : sh); r('small-low-' + g, 'blue', h(B('8,6! 60,8 90,40 70,86! 40,84 14,44'))); r('small-top-' + g, 'sky', h(B('8,0! 30,-60 90,-92 130,-84! 126,-40 90,2 40,10'))) } }, 3)
    for (const g of [0, 1]) { const h = sh => f(g ? F(sh, 0) : sh); r('small-spot-' + g, 'yellow', h(E(86, -44, 30, 20, -38)), 5); ink(h(L('30,24 58,56')), 4); ink(h(O('6,-40 12,-60 28,-76')), 5) } bold(() => r('small-body', 'brown', f(B('0,-46 15,-30 17,0 12,36 0,54 -12,36 -17,0 -15,-30'))), 2) }
  { const f = sh => put(sh, 880, 140, 12, .92)
    bold(() => { r('side-low', 'yellow', f(B('0,0! 40,10 84,44 84,86! 40,92 4,56'))); r('side-top', 'rose', f(B('0,0! 10,-60 50,-110 100,-124! 120,-70 100,-10 60,26!'))) }, 3)
    r('side-spot', 'blue', f(E(76, -66, 20, 30, 28)), 5); ink(f(O('30,30 48,42 62,60')), 4); ink(f(O('-26,-22 -44,-46 -66,-54')), 5); ink(f(O('-16,-28 -26,-54 -44,-72')), 5); bold(() => r('side-body', 'brown', f(B('-20,-34 -2,-28 8,0 14,40 10,66 -4,56 -16,28 -28,2 -34,-18'))), 2) }
  return d
})()

export const sunflowers = (() => {
  const d = s.drawing('sunflowers', 'Sunny Bouquet', ['yellow', 'orange', 'brown', 'green', 'blue', 'sky', 'red', 'sand', 'mint'], 'check-1-4 check-1-5 check-4-1 check-4-8')
  d.modern = true; const { region: r, ink, bold } = d
  r('wall', 'mint', Q(0, 0, 1500, 1500))
  r('frame', 'sand', Q(170, 60, 1160, 950), 5); each(4, i => r('glass-' + (i + 1), 'sky', Q(220 + (i % 2) * 550, 110 + (i >> 1) * 440, 510, 410), 5)); r('sill', 'orange', Q(120, 980, 1260, 80), 5)
  ink(L('190,1034 420,1034'), 4); ink(L('1100,1034 1320,1034'), 4)
  for (const g of [0, 1]) { const f = g ? sh => F(sh, 750) : x => x, k = g ? '-right-' : '-left-'
    ;['-20,-20! 100,-20! 96,240 60,480 20,660! 40,800 70,960! -20,960!', '96,-20! 186,-20! 170,240 116,480 46,660! 80,820 100,964! 66,962! 40,800 18,660! 60,480 94,240', '182,-20! 270,-20! 246,240 172,480 76,664! 104,820 134,964! 98,964! 78,820 44,660! 114,480 168,240'].forEach((t, i) => r('curtain' + k + (i + 1), i % 2 ? 'orange' : 'red', f(B(t))))
    ink(f(s.join(O('44,40 40,240 20,420'), O('142,30 130,240 92,420'), O('226,30 208,220 160,400'))), 4); bold(() => r('tie' + k, 'yellow', f(B('-30,630! 40,622 104,640! 108,700! 40,690 -30,700!'))), 2); ink(f(O('-10,650 40,644 90,658')), 4); ink(f(O('-10,680 40,672 92,682')), 4) }
  // Checked cloth, in perspective
  const X = (u, y) => 750 + (u - 4) * (190 + (y - 1090) * .2), ys = [1060, 1155, 1265, 1395, 1510]
  each(4, j => each(8, i => { r(`check-${j + 1}-${i + 1}`, (i + j) % 2 ? 'red' : 'sand', P([[X(i, ys[j]), ys[j]], [X(i + 1, ys[j]), ys[j]], [X(i + 1, ys[j + 1]), ys[j + 1]], [X(i, ys[j + 1]), ys[j + 1]]]), 5) }))
  // Jug: first its mouth, then every stem standing in it, then the front
  bold(() => r('jug-mouth', 'brown', B('580,872! 620,842 700,830 800,830 860,840 884,864 868,900! 750,914 640,904')), 5)
  const stem = (n, p) => { bold(() => r(n, 'green', s.tube(p, [17, 16, 17], 0, 1, false)), 2); ink(TICKS(p, 5, 12, 60), 3) }
  stem('stem-3', [[776, 950], [880, 690], [1130, 330]]); stem('stem-2', [[776, 960], [916, 800], [1080, 640]]); stem('stem-1', [[690, 950], [590, 756], [392, 654]]); stem('stem-0', [[738, 950], [700, 700], [620, 480]])
  // `ribs`: where side veins leave the midrib, on which sides, and where the midrib ends, for leaves half hidden behind petals
  const leaf = (i, x, y, a, l, w, k = 1, ribs = [[.24, .4, .56], [1, -1], .74]) => { bold(() => r('leaf-' + i, 'green', put(B(`0,0! ${l * .06},${-w * .34} ${l * .26},${-w * .58} ${l * .6},${-w * .42} ${l},0! ${l * .62},${w * .4} ${l * .3},${w * .56} ${l * .06},${w * .36}`), x, y, a, k)), 3); ink(put(s.join(O([[l * .1, 0], [l * ribs[2] * .54, -w * .03], [l * ribs[2], 0]]), ...ribs[0].flatMap(t => ribs[1].map(m => O([[l * t, 0], [l * t + l * .07, m * w * .14], [l * t + l * .12, m * w * .26]])))), x, y, a, k), 4) }
  leaf(1, 614, 800, 170, 312, 160, 1, [[.18, .32], [1, -1], .4]); leaf(2, 925, 806, 6, 290, 120, 1, [[.16, .3], [1], .4]); leaf(6, 1092, 388, -146, 132, 92, 1, [[.3, .52], [1, -1], .78]); leaf(4, 690, 760, -154, 150, 110);
  // Sunflowers: a back and a front row of petals about a disc whose seeds lie in spirals
  const flower = (n, x, y, k, c, t, sq = 1, tilt = 0) => {
    const f = sh => s.move(s.move(sh, { sx: k, sy: k * sq }), { x, y, rot: tilt }), N = 11, st = 360 / N
    for (const back of [1, 0]) each(N, i => { const sway = j => (j % N * 7 % 3 - 1) * 3, g = sh => f(s.move(sh, { rot: (i + back / 2) * st + t + (back ? (sway(i) + sway(i + 1)) / 2 : sway(i)) })), l = (back ? 290 : 256) - (i * 5 % 3) * 10, w = back ? 60 : 50, b = (i * 3 % 5 - 2) * 6
      r(`${n}-${back ? 'back' : 'petal'}-${i + 1}`, c[back], g(back ? B(`80,0! 130,-34 190,-42 238,-28 ${l + 18},0! 238,28 190,42 130,34`) : B(`80,0! 124,${-w * .74} 176,${-w + b} 226,${-w * .6 + b} ${l},${b}! 222,${w * .66 + b} 172,${w} 124,${w * .74}`)), 8)
      if (!back) ink(g(s.join(O([[134, -3], [174, b * .4], [l - 40, b]]), O(`142,-22 168,${-24 + b * .5} 194,${-18 + b}`), O(`142,22 168,${24 + b * .5} 194,${18 + b}`))), 4) })
    bold(() => r(n + '-disc', 'brown', f(E(0, 0, 118))), 3); r(n + '-seeds', 'orange', f(E(0, 0, 66)), 6)
    each(22, i => ink(f(s.move(E(103, 0, 9, 5), { rot: i * 360 / 22 })), 4)); each(15, i => ink(f(E(...s.polar(0, 0, 15 * Math.sqrt(i), i * 137.5), 2.5)), 4, true))
  }
  flower('half', 1084, 612, .94, ['orange', 'yellow'], 10, .84, 34); flower('main', 620, 420, 1.16, ['yellow', 'orange'], 4, .96, -20)
  // One in profile, looking to the left: far petals, the disc as a narrow ellipse, near petals that fan forward, the green calyx behind
  { const f = sh => put(sh, 276, 684, -14, 1), pet = (n, c, x, y, a, l, w, vein = true) => { const g = sh => f(put(sh, x, y, a)); r(n, c, g(B(`0,0! ${l * .26},${-w * .8} ${l * .6},${-w} ${l * .84},${-w * .5} ${l},0! ${l * .84},${w * .5} ${l * .6},${w} ${l * .26},${w * .8}`)), 8); if (vein) ink(g(O(`${l * .34},0 ${l * .56},4 ${l * .8},0`)), 4) }
    for (const [i, x, y, a, l] of [[1, 6, -92, -122, 140], [2, 6, 92, 122, 140], [3, -14, -66, -149, 150], [4, -14, 66, 149, 150], [5, -22, -24, -172, 160], [6, -22, 24, 172, 160]]) pet('side-back-' + i, 'orange', x, y, a, l, 32)
    bold(() => r('side-disc', 'brown', f(E(0, 0, 40, 112))), 2); times(9, i => ink(f(E(...s.polar(0, 0, 1, i * 40 + 20).map((v, j) => v * [22, 84][j]), 5, 7)), 4)); for (const y of [-40, 0, 40]) ink(f(E(-2, y, 3)), 3, true)
    for (const [i, x, y, a, l] of [[1, 28, -98, -96, 132], [2, 28, 98, 96, 132], [3, 44, -66, -70, 140], [4, 44, 66, 70, 140]]) pet('side-petal-' + i, 'yellow', x, y, a, l, 30)
    bold(() => r('side-cup', 'green', f(B('16,-112! 46,-96 60,-104 84,-120! 82,-88 88,-66 118,-66! 104,-40 112,-20 134,0! 112,20 104,40 118,66! 88,66 82,88 84,120! 60,104 46,96 16,112! 38,60 42,0 38,-60'))), 3); ink(f(s.join(O('58,-70 72,-56 78,-40'), O('58,0 84,0 100,0'), O('58,70 72,56 78,40'))), 4) }
  // A bud still shut
  { const f = sh => put(sh, 1136, 320, 14, 1.1)
    bold(() => { r('bud-core', 'yellow', f(B('-44,-20! -36,-84 -14,-110! 0,-92! 16,-114! 38,-84 44,-20!'))); r('bud-a', 'green', f(B('0,50! -60,36 -78,-20 -56,-96! -30,-50 -8,-10 0,50!'))); r('bud-b', 'green', f(B('0,50! 60,36 78,-20 56,-96! 30,-50 8,-10 0,50!'))); r('bud-c', 'green', f(B('0,54! -34,10 -26,-40 0,-76! 26,-40 34,10'))) }, 4); ink(f(s.join(L('0,-50 0,16'), O('-56,-60 -50,-10 -26,24'), O('56,-60 50,-10 26,24'))), 4) }
  // The front of the jug, its handle grown from neck and belly
  bold(() => {
    r('handle', 'blue', B('884,968! 960,928 1060,916 1120,960 1132,1030 1092,1118 1010,1184 934,1214! 940,1154! 1010,1114 1060,1044 1070,1006 1040,974 980,978 900,1012!'))
    r('jug', 'blue', B('574,872! 640,904 750,914 846,907 894,882 910,894 898,940 930,1000 958,1080 960,1160 930,1250 868,1318 806,1346 750,1352 694,1346 632,1318 570,1250 540,1160 542,1080 570,1000 612,940'))
  }, 6)
  r('jug-band', 'sky', B('548,1068! 650,1106 850,1106 952,1068! 966,1130 960,1176 948,1212! 850,1248 650,1248 552,1212! 540,1176 534,1130'))
  each(5, i => { const x = 608 + i * 71, y = [1157, 1170, 1174, 1170, 1157][i]; r('jug-dot-' + (i + 1), i % 2 ? 'red' : 'yellow', E(x, y, 29)); each(6, j => ink(L([s.polar(x, y, 21, j * 60), s.polar(x, y, 25, j * 60)]), 4)) })
  ink(O('600,900 680,928 750,932 836,926 872,910'), 4); ink(s.join(O('640,970 610,1024 600,1050'), O('666,966 640,1014 632,1040'), O('610,1276 650,1306 690,1318'), O('1090,970 1094,1016 1070,1064')), 5)
  // Fruit on the cloth
  bold(() => r('pear', 'mint', B('250,1084 296,1100 306,1156 346,1230 340,1310 296,1356 250,1348 204,1356 160,1310 154,1230 196,1156 204,1100')), 5)
  ink(O('250,1092 250,1056 274,1030'), 11); ink(s.join(O('196,1240 186,1280 206,1318'), O('222,1170 208,1196 204,1214'), O('238,1340 250,1330 262,1340')), 5); for (const [x, y] of [[300, 1240], [286, 1290], [312, 1290], [268, 1262]]) ink(E(x, y, 3), 3, true)
  bold(() => r('orange', 'orange', E(425, 1306, 86)), 5); ink(s.join(O('392,1262 370,1290 370,1320'), L('440,1242 452,1254'), L('452,1238 440,1256'), O('470,1350 446,1368 420,1370')), 5); for (const [x, y] of [[440, 1300], [462, 1322], [420, 1334], [476, 1290], [410, 1290]]) ink(E(x, y, 3), 3, true)
  bold(() => r('apple', 'yellow', B('1204,1172 1250,1142 1310,1156 1336,1230 1312,1312 1256,1358 1210,1346 1164,1358 1108,1312 1086,1230 1112,1156 1164,1142')), 5)
  ink(O('1204,1184 1202,1140 1230,1100'), 11); ink(s.join(O('1168,1176 1204,1194 1244,1176'), O('1124,1200 1112,1240 1126,1286'), O('1190,1336 1210,1326 1230,1336')), 5); bold(() => r('apple-leaf', 'green', put(leafShape(130, 66), 1212, 1130, -22)), 2); ink(put(L('30,0 92,0'), 1212, 1130, -22), 4)
  return d
})()

export const bee = scene('bee', 'Busy Bee', () => {
  bg('K')
  pen(5, () => { puffball(34, 70, .95, 'S'); puffball(1330, 166, .95, 'S', -1); land('M', '-10,1190 260,1130 560,1170 900,1130 1200,1170 1510,1120'); land('Y', '-10,1330 300,1290 700,1330 1100,1290 1510,1320') })
  const pol = s.polar, deg = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
  // The big open blossom beside the bee, its face turned towards it, on a stem of its own
  onPage(() => bold(() => { r('G', T('1330,1050 1370,1250 1350,1540', [20, 21, 24])); leafy('G', 1352, 1500, -152, 330, 150, -14, 4); leafy('M', 1362, 1440, -34, 260, 130, 10, 3) }, 3))
  at('flower', 1284, 850, [.68, 1], -6, () => {
    const pet = (a, l, w, c) => { const f = sh => s.move(sh, { rot: a }); r(c, f(B(`${l * .24},0! ${l * .44},${-w * .7} ${l * .74},${-w} ${l * .94},${-w * .56} ${l},0 ${l * .94},${w * .56} ${l * .74},${w} ${l * .44},${w * .7}`))); for (const g of [-.42, 0, .42]) ink(f(O([[l * .52, w * g * .8], [l * .68, w * g * 1.1], [l * (g ? .8 : .86), w * g]])), 4) }
    bold(() => { times(11, i => pet((i + .5) * 360 / 11, 408, 84, 'R')); times(11, i => pet(i * 360 / 11, 366, 88, 'P')) }, 4)
    bold(() => r('O', E(-14, 0, 142)), 4); times(8, i => { const [x, y] = pol(-14, 0, 101, i * 45); r('Y', E(x, y, 27, 23)) }); r('Y', E(-14, 0, 56)); times(6, i => dot(...pol(-14, 0, 30, i * 60), 5, 5))
  })
  // Flowers of the meadow in front
  // Each on a green stem that stands in the grass with its leaves round its foot; the meadow goes on below and beside them.
  at('stems', 0, 0, 1, 0, () => bold(() => { for (const t of ['180,1330 184,1400 182,1462', '404,1340 398,1400 404,1464', '850,1340 842,1410 848,1464']) r('G', T(t, [15, 15, 17])) }, 3))
  onPage(() => bold(() => { leafy('M', 174, 1472, -166, 134, 70, 8); leafy('M', 192, 1472, -14, 170, 78, -10); leafy('M', 406, 1468, -24, 150, 72, -8); leafy('M', 842, 1468, -162, 150, 72, 8); leafy('M', 852, 1468, -22, 146, 72, -8) }, 3))
  bold(() => bloom(180, 1282, 1.13, { n: 8, c: 'P', heart: 'Y', tip: 'cleft', core: 28, wide: 1.1, turn: 8 }), 3); bold(() => bloom(850, 1312, 1.2, { n: 6, c: 'O', heart: 'Y', sq: .84, tilt: 14, core: 32, wide: 1.06 }), 3); bold(() => bud(404, 1362, .9, -8, 'R', 'P'), 3)
  for (const [x, y] of [[596, 1400], [640, 1476], [1020, 1440]]) ink(put(s.join(O('-24,-30 -14,-16 -9,0'), O('-2,-46 -1,-22 0,0'), O('24,-34 14,-16 9,0')), x, y), 4)
  // The bee in flight, from the side: head, chest and abdomen on one line that droops to the tail. 0,0 is the chest
  at('bee', 560, 790, .96, -10, () => {
    // A leg in one outline: hip, knee, heel and toe, each part swelling towards its middle, a fold drawn at every joint
    const leg = (c, [h, k, f, e], q = 1, claws = true, folds = [2]) => {
      const m = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], way = [h, m(h, k, .5), k, m(k, f, .3), m(k, f, .75), f, m(f, e, .5), e], w = [23, 27, 17, 22, 25, 14, 13, 9].map(v => v * q)
      const side = z => way.map((a, i) => { const d = [way[Math.max(0, i - 1)], way[Math.min(7, i + 1)]], l = Math.hypot(d[1][0] - d[0][0], d[1][1] - d[0][1]); return [a[0] - (d[1][1] - d[0][1]) / l * w[i] * z, a[1] + (d[1][0] - d[0][0]) / l * w[i] * z] })
      if (claws) for (const g of [-34, 34]) ink(L([e, pol(e[0], e[1], 28, deg(f, e) + g)]), 6)
      const a = side(1), b = side(-1); bold(() => r(c, s.curve([...a, ...b.reverse()], true)), 3); b.reverse()
      for (const i of folds) { const n = m(way[i], way[i + 1], .12); ink(O([a[i], n, b[i]]), 5) }
    }
    // Far foreleg, reaching for the flower
    leg('B', [[180, 70], [272, 190], [384, 206], [470, 150]], .86, false)
    // A wing lies along x in its own frame: front edge above, veins from the root to the edge, cells between them
    const wing = (c, x, y, a, l, w, m = 1) => at('wing', x, y, [1, m], a, () => { const q = t => t.trim().split(/\s+/).map(v => { const e = v.endsWith('!') ? '!' : '', [i, j] = v.replace('!', '').split(',').map(Number); return `${i * l},${j * w}${e}` }).join(' ')
      const sh = B(q('0,-.06! .2,-.26 .48,-.44 .76,-.46 .94,-.3 1,-.02 .94,.26 .76,.46 .52,.5 .28,.36 .1,.14 0,.08!')); bold(() => r(c, sh), 5)
      within(sh, () => { for (const t of ['0,-.02 .24,-.12 .5,-.24 .76,-.26 1.04,-.12', '0,.02 .26,.04 .5,.08 .72,.2 .86,.5', '.46,-.23 .5,-.08 .48,.08', '.72,-.26 .74,-.02 .7,.18', '.24,.04 .34,.18 .36,.5']) ink(O(q(t)), 5)
        for (const t of ['.8,-.16 .88,-.1 .94,.02', '.82,.0 .87,.08 .89,.18', '.52,.2 .58,.28 .62,.38', '.56,-.1 .62,-.08 .66,-.02', '.3,-.04 .36,-.05 .41,-.05', '.5,-.36 .6,-.38 .7,-.38']) ink(O(q(t)), 3.5) }); ink(sh, 6) })
    wing('M', 90, -100, -62, 560, 250); wing('M', 40, -110, -88, 440, 210)
    wing('M', -50, -100, -146, 470, 220, -1); wing('M', 10, -110, -117, 640, 280, -1)
    // Abdomen: furry bands that lie over each other from the chest to the tail
    const ab = B('-40,-120! -110,-158 -200,-176 -290,-158 -376,-106 -446,-34 -500,50 -536,120 -572,184! -510,196 -420,206 -310,196 -200,168 -116,136 -40,96!')
    ink(ab, 19); r('B', ab)
    within(ab, () => { for (const [i, [x, y, a]] of [[-432, 100, 40], [-352, 64, 32], [-268, 34, 22], [-180, 12, 12], [-96, 0, 4]].entries()) { const h = 240, g = v => { const c = Math.cos(-a * Math.PI / 180), n = Math.sin(-a * Math.PI / 180), u = -46 * (1 - v * v), z = v * h; return [x + u * c - z * n, y + u * n + z * c].map(Math.round).join() }
      r(i % 2 ? 'B' : 'Y', B(`200,-500! ${[-1, -.5, 0, .5, 1].map((v, j) => g(v) + (j % 4 ? '' : '!')).join(' ')} 200,500!`)); for (const v of [-.62, -.46, -.3, -.14, .02, .18, .34, .5, .66]) { const [m, n] = g(v).split(',').map(Number); ink(L([[m, n], [m + 26 * Math.cos(-a * Math.PI / 180), n + 26 * Math.sin(-a * Math.PI / 180)]]), 4) } } }); ink(ab, 7)
    // Near legs, the hind one with its load of pollen
    for (const p of [[[-50, 100], [-136, 226], [-76, 376], [-130, 470]], [[60, 110], [24, 262], [120, 362], [96, 462]], [[150, 90], [186, 242], [298, 318], [350, 410]]]) leg('B', p, 1, true, p[0][0] < 0 ? [] : [2])
    bold(() => r('Y', E(-104, 306, 38, 58, -20)), 3); for (const [x, y] of [[-112, 268], [-92, 290], [-116, 306], [-88, 326], [-108, 344]]) dot(x, y, 4)
    // The chest in a thick coat, a lighter collar at the neck
    const coat = LOCKS('60,-160^ 0,-162^ -56,-142^ -100,-104^ -124,-52^ -128,6^ -112,62^ -76,108^ -24,138^ 34,148^ 94,138^ 146,110^ 186,60! 200,0 190,-70! 170,-112^ 120,-146^', .3, .05)
    bold(() => r('O', coat), 6); within(coat, () => r('Y', LOCKS('260,-240! 130,-240! 96,-130^ 76,-80^ 68,-26^ 70,28^ 84,80^ 110,130! 130,240! 260,240!', .34, .05))); ink(coat, 6)
    for (const t of ['20,-116 2,-108', '-36,-96 -52,-84', '-76,-44 -92,-32', '-20,-44 -38,-36', '34,-60 16,-54', '-84,20 -100,26', '-28,16 -46,22', '30,0 12,4', '-56,70 -70,78', '0,72 -16,80', '46,60 30,68', '20,112 6,118', '120,-90 108,-78', '116,-30 102,-24', '118,30 104,34', '136,80 124,88']) ink(L(t), 4)
    // Feelers: a slim stalk bent at the elbow, a club at its end
    for (const [w, x, y, a] of [['360,-100 388,-176 430,-226 500,-250', 494, -248, -14], ['300,-124 312,-206 346,-266 416,-300', 410, -298, -20]]) { ink(O(w), 12); bold(() => r('O', put(B('0,0! 30,-22 70,-26 92,0 70,26 30,22'), x, y, a)), 3) }
    // The head from the side, higher than it is deep: the long compound eye stands in front of the cheek (the far one is
    // hidden behind the brow); below, the jaw and the tongue that is stretched out to the blossom
    at('mouth', 0, 0, 1, 0, () => bold(() => { r('O', T('340,116 400,128 446,104 468,58', [18, 17, 14, 9])); r('B', B('318,104! 352,84 388,92 404,118! 388,140 350,156 312,150!')) }, 4))
    bold(() => { r('B', E(300, 0, 34, 64, -8)); r('Y', B('178,-20 192,-92 240,-140 304,-150 358,-124 388,-70 398,-8 388,48 364,98 326,136 276,146 226,122 192,78 178,30')) }, 6)
    bold(() => r('B', B('272,-108 318,-122 354,-88 370,-24 362,44 334,88 296,96 272,64 276,10 264,-50')), 2); r('S', E(322, -66, 19, 25, 8), 4)
    for (const t of ['294,-18 306,-10 318,-18', '324,-4 336,4 348,-4', '294,14 306,22 318,14', '322,30 334,38 346,30', '292,48 304,56 316,48']) ink(O(t), 4)
    ink(O('236,-98 222,-20 238,66'), 5); for (const t of ['196,-50 204,-32', '194,0 203,16', '206,56 217,70', '246,104 260,113', '286,122 302,124']) ink(L(t), 4)
  })
})

export const snail = (() => {
  const d = s.drawing('snail', 'Rainbow Snail', ['red', 'orange', 'yellow', 'green', 'sky', 'lilac', 'rose', 'sand', 'mint'])
  d.modern = true; const { region: r, ink, bold } = d
  r('sky', 'sky', Q(0, 0, 1500, 1500))
  // Each band of the rainbow springs from one cloud and ends in the other
  each(5, i => r('rainbow-' + (i + 1), ['red', 'orange', 'yellow', 'green', 'lilac'][i], s.sector(750, 880, 706 - i * 54, 760 - i * 54, 180, 360), 5))
  for (const [i, x, y, k] of [[1, 136, 930, 1.3], [2, 1364, 930, 1.3]]) { r('cloud-' + i, 'rose', put(PUFFBALL[0], x, y, 0, i > 1 ? -k : k), 5); ink(put(PUFFBALL[1], x, y, 0, i > 1 ? -k : k), 4) }
  r('meadow', 'green', s.ground(1510, [-10, 1140], [350, 1090], [800, 1130], [1510, 1080]), 5)
  // The snail, a little above the ground plants
  const up = sh => s.move(sh, { y: -80 })
  ;((r, ink) => {
  // Two stalks with eyes, then the body: it swells out of the shell and creeps on a fringed foot
  bold(() => { for (const [k, q, x, y] of [['a', '1110,850 1084,760 1058,680', 1054, 658], ['b', '1220,850 1256,770 1282,696', 1288, 672]]) { r('stalk-' + k, 'sand', T(q, [27, 23, 21])); r('eye-' + k, 'yellow', E(x, y, 52)) } }, 5)
  for (const [x, y] of [[1064, 660], [1298, 674]]) { ink(E(x, y, 23), 3, true); ink(O([[x - 38, y - 12], [x - 27, y - 33], [x - 8, y - 40]]), 4) } for (const [x, y] of [[1098, 760], [1106, 790], [1234, 770], [1226, 800]]) ink(L([[x - 9, y], [x + 9, y - 2]]), 4)
  // The shell: one spiral that widens turn by turn to the opening in front, ribbed across like a real one
  const X = 614, Y = 896, G = .5, rad = a => 372 * Math.pow(G, a / 360), Z = (a, k = 1) => { const [u, v] = s.polar(0, 0, rad(a) * k, 20 - a); return [X + u, Y + v] }, way = (a, b, k = 1) => { const m = Math.max(4, Math.ceil(Math.abs(b - a) / 12)); return s.curve(Array.from({ length: m + 1 }, (_, i) => Z(a + (b - a) * i / m, k))) }
  bold(() => r('shell', 'orange', [...way(-66, 294), ['L', ...Z(-66)], ['Z']]), 8)
  const cuts = [-66, -66, -14, 12, 38, 65, 93, 122, 152, 183, 215, 248, 282, 317, 354, 393, 435, 480, 530]
  const bend = q => { const [u, v] = Z(q), [x, y] = Z(q + 360), [g, h] = [(u + x) / 2, (v + y) / 2], e = (20 - q + 90) * Math.PI / 180, l = Math.hypot(u - x, v - y) * .2; return [g + Math.cos(e) * l, h + Math.sin(e) * l] }
  cuts.slice(0, -1).forEach((a, i) => { const b = cuts[i + 1]; if (a === b) return
    r('rib-' + (i + 1), ['lilac', 'yellow', 'rose', 'green', 'orange', 'red'][i % 6], [...way(a, b), ...s.curve([Z(b), bend(b), Z(b + 360)]).slice(1), ...way(b + 360, a + 360).slice(1), ...s.curve([Z(a + 360), bend(a), Z(a)]).slice(1), ['Z']], 5)
    if (i < 12) { const m = (a + b) / 2, [u, v] = Z(m, .97), [x, y] = Z(m, .8); ink(L([[u, v], [x, y]]), 4); const [p, q] = Z(m + 360, 1.06), [g, h] = Z(m + 360, 1.22); ink(L([[p, q], [g, h]]), 4) } })
  r('shell-heart', 'yellow', [...way(530, 890), ...s.curve([Z(890), bend(530), Z(530)]).slice(1), ['Z']], 5); ink(way(262, 1230), 11)
  bold(() => {
    r('foot', 'sand', B('186,1326! 260,1304 340,1250 410,1176 462,1090! 560,1120 680,1140 790,1130 880,1076 950,990 990,890! 1018,850 1070,818 1150,802 1236,826 1296,896 1304,986 1276,1080 1250,1160 1256,1240 1230,1320! 900,1330 500,1330'))
    r('fringe', 'rose', B('164,1334! 240,1316 330,1300 430,1306 540,1294 650,1304 770,1292 890,1302 1010,1288 1110,1290 1190,1268 1236,1222 1262,1190 1296,1186 1314,1212 1306,1262 1268,1318 1206,1352 1130,1360 1050,1350 960,1366 860,1352 760,1368 660,1354 560,1370 460,1354 360,1366 270,1350 210,1346'))
  }, 7)
  each(17, i => { const x = 270 + i * 52; ink(O([[x, 1322], [x - 2, 1332], [x - 8, 1342]]), 4) }); ink(O('1180,1318 1230,1288 1262,1244 1276,1216'), 4)
  ink(O('1110,1012 1140,1046 1184,1054 1226,1036 1246,1000'), 9); ink(L('1102,1016 1120,1004'), 7); ink(L('1240,994 1256,1004'), 7); r('cheek-a', 'rose', E(1080, 962, 32, 28)); r('cheek-b', 'rose', E(1262, 948, 26, 28))
  // Skin: warts in rows that get smaller to the tail, and folds at the neck
  for (const [x, y, a, b] of [[1130, 890, 13, 10], [1178, 874, 14, 10], [1226, 900, 12, 10], [1150, 1100, 17, 12], [1206, 1120, 15, 12], [1100, 1140, 18, 13], [1160, 1166, 17, 13], [1040, 1190, 18, 12], [1106, 1206, 18, 13], [1176, 1230, 15, 12], [980, 1226, 17, 11], [1046, 1254, 17, 11], [1120, 1270, 15, 10], [920, 1262, 15, 9], [860, 1230, 13, 8], [800, 1266, 13, 8], [420, 1250, 13, 8], [360, 1272, 12, 8], [480, 1264, 12, 8], [540, 1240, 12, 7], [600, 1270, 12, 7], [700, 1256, 12, 7]]) ink(O([[x - a, y - b * .5], [x - a * .3, y + b * .5], [x + a * .6, y + b * .3]]), 4)
  for (const q of ['990,1060 1030,1080 1050,1120', '1016,1000 1050,1030 1062,1070', '944,1120 980,1140 996,1176']) ink(O(q), 5)
  // The shell sits in a soft collar of the mantle, which wraps it from the back to the nape
  bold(() => r('collar', 'rose', B('446,1070! 560,1098 680,1114 780,1100 860,1048 924,962 962,866! 984,846 1012,858 1012,884! 970,992 896,1092 800,1150 690,1164 560,1146 446,1116! 430,1102 432,1080')), 5); for (const t of ['520,1104 516,1122', '610,1122 608,1142', '700,1126 704,1146', '790,1110 800,1130', '866,1060 882,1078', '918,988 938,1002', '954,916 976,924']) ink(L(t), 4)
  })((n, c, sh, w) => r(n, c, up(sh), w), (sh, w, f) => ink(up(sh), w, f))
  // Daisies, grass and a ladybird
  const daisy = (n, x, y, k, c, t, sq, lean = 12) => { const f = sh => s.move(s.move(sh, { sx: k, sy: k * sq }), { x, y, rot: t }); ink(O([[x, y], [x + lean, y + 130], [x + lean * .2, 1510]]), 9)
    bold(() => { each(8, i => { const g = sh => f(s.move(sh, { rot: i * 45 })); r(`${n}-${i + 1}`, c, g(B('24,0! 56,-31 96,-38 124,-17 116,0! 124,17 96,38 56,31'))); ink(g(L('62,0 98,0')), 4) }); r(n + '-heart', 'orange', E(x, y, 42 * k)) }, 3); each(8, i => ink(E(...s.polar(x, y, 28 * k, i * 45), 3), 2, true)) }
  daisy('daisy-1', 124, 1100, .86, 'yellow', 8, .94, -16)
  bold(() => { for (const [i, t] of [[1, '40,1530! 50,1440 20,1360 -20,1310! 70,1340 110,1430 114,1530!'], [2, '104,1530! 120,1440 170,1370 276,1320! 226,1390 196,1450 200,1530!'], [3, '372,1530! 366,1440 396,1376 470,1322! 454,1390 444,1450 460,1530!'], [4, '1180,1530! 1180,1450 1150,1384 1080,1336! 1190,1356 1250,1430 1262,1530!'], [5, '1410,1530! 1426,1450 1466,1390 1520,1350! 1520,1530!'], [6, '990,1530! 992,1470 966,1420 920,1386! 1016,1396 1066,1450 1076,1530!']]) r('blade-' + i, 'mint', B(t)) }, 3)
  for (const t of ['80,1476 74,1430 50,1385', '152,1476 168,1430 214,1378', '412,1476 406,1430 428,1380', '1222,1476 1212,1430 1160,1380', '1036,1476 1026,1442 992,1412']) ink(O(t), 4)
  daisy('daisy-2', 1366, 1340, .9, 'rose', -14, .92)
  ink(O('506,1450 476,1470 460,1520'), 12); bold(() => r('leaf', 'mint', LEAF(496, 1450, -3, 420, 104, -8)), 4); ink(O('540,1449 660,1442 850,1425'), 5)
  for (const x of [630, 686, 742]) ink(O([[x, 1404], [x + 8, 1420], [x - 2, 1432]]), 7)
  { const f = sh => put(sh, 686, 1416, -4, .74) // a ladybird on its way along a leaf
    bold(() => { r('bug-head', 'lilac', f(B('92,-6! 88,-58 124,-78 164,-58 172,-20 150,0!'))); r('bug', 'red', f(B('-130,-2! -124,-66 -72,-116 0,-124 70,-96 110,-40 114,-2! 60,8 -70,8'))) }, 4)
    ink(f(O('-6,-122 -14,-60 -8,4')), 6); for (const [x, y, q] of [[-68, -64, 15], [-84, -24, 10], [50, -62, 15], [66, -22, 10]]) ink(f(E(x, y, q)), 3, true); ink(f(E(142, -44, 6)), 2, true); ink(f(s.join(O('132,-74 146,-100 168,-106'), O('150,-66 172,-84 192,-82'))), 5) }
  // Rain in two gusts, left and right of the bow
  ;[[86, 150, 1.1], [214, 92, .7], [262, 214, .8], [66, 356, .8], [1258, 176, 1.06], [1392, 100, .72], [1436, 296, 1.1], [1150, 82, .6]].forEach(([x, y, k], i) => { r('drop-' + (i + 1), 'mint', put(B('0,-86! 34,-20 50,24 34,66 0,80 -34,66 -50,24 -34,-20'), x, y, 12, k), 5); ink(put(O('-26,22 -20,42 -4,54'), x, y, 12, k), 4) })
  return d
})()
