import { ARC, B, E, F, L, O, P, Q, RR, SEC, STAR, T, along, at, bg, bold, dot, each, eye, ink, pol, r, rnd, scene, short, within } from '../kit.mjs'
// Leaded windows. Three weights of lead: MAIN around the subject and the frame, W for the ground, IN inside the subject.
// What lies behind runs on under what is in front, and what lies inside is cut to its outline: so every line ends at another.
const W = 9, IN = 7, MAIN = 14
const g = (c, sh, w = W) => r(c, sh, w)
// An area with others inside, all cut to its outline.
const cut = (c, sh, draw, w = IN) => { r(c, sh, w); within(sh, draw); ink(sh, w) }
// Everything on one side of a line: the line, closed far away in the direction dx, dy.
const side = (c, t, dx, dy, w = IN) => { const q = O(t), a = q[0].slice(1), b = q.at(-1).slice(-2); r(c, [...q, ['L', b[0] + dx, b[1] + dy], ['L', a[0] + dx, a[1] + dy], ['Z']], w) }
const lead = (t, w = IN) => ink(O(t), w)
// A course below (or beside) a line with cuts that end exactly at it; what comes later covers their other ends.
const course = (c, t, dx, dy, leads, w = IN) => { side(c, t, dx, dy, w); const q = O(t), a = q[0].slice(1), b = q.at(-1).slice(-2); within([...q, ['L', b[0] + dx, b[1] + dy], ['L', a[0] + dx, a[1] + dy], ['Z']], () => leads.forEach(l => lead(l, w))) }
// A ground of flowing courses: lines from the left to the right edge, and the cuts [x above, x below] in each course.
const field = (cs, lines, cuts, w = W) => lines.forEach((t, j) => {
  const q = O(t), a = q[0].slice(1), next = lines[j + 1] && O(lines[j + 1]), z = next ? [['L', ...next.at(-1).slice(-2)], ...back(next)] : [['L', 1520, 1520], ['L', a[0], 1520]], sh = [...q, ...z, ['Z']]
  const ys = [...q, ...(next || [['M', 0, 1520]])].flatMap(([, ...v]) => v.filter((_, i) => i % 2)), y0 = Math.min(...ys) - 5, y1 = Math.max(...ys) + 5
  r(cs[j % cs.length][0], sh, w); within(sh, () => cuts[j].forEach(([u, v, m = 0], i) => side(cs[j % cs.length][(i + 1) % cs[j % cs.length].length], `${u},${y0} ${(u + v) / 2 + m},${(y0 + y1) / 2} ${v},${y1}`, 3000, 0, w))); ink(sh, w)
})
// The same path the other way round, without its start.
const back = q => { const out = []; for (let i = q.length - 1; i > 0; i--) { const e = q[i - 1].slice(-2), v = q[i]; out.push(v[0] === 'C' ? ['C', v[3], v[4], v[1], v[2], ...e] : ['L', ...e]) } return out }
// Rings of wedges around a point; every other ring is turned by half a wedge.
const fan = (x, y, radii, ns, cs, from = 0, w = W) => ns.forEach((n, k) => each(n, i => g(cs[k % cs.length][i % cs[k % cs.length].length], SEC(x, y, radii[k], radii[k + 1], from + (i + (k % 2) / 2) * 360 / n, from + (i + 1 + (k % 2) / 2) * 360 / n), w)))
// A leaf of two halves along a bent midrib; b bends it.
const leaf = (x, y, a, l, w, c = 'G', c2 = 'M', b = 0) => at('leaf', x, y, 1, a, () => { const e = f => B(`0,0! ${l * .18},${f * w * .36 + b * .55} ${l * .45},${f * w * .5 + b} ${l * .76},${f * w * .27 + b * .65} ${l},0! ${l * .72},${b * .75} ${l * .45},${b} ${l * .2},${b * .6}`); r(c, e(-1), IN); r(c2, e(1), IN) })
// A border of blocks with square corners, drawn over the picture.
const border = (cs, n, q, corner = cs[0], w = W) => { const h = (1500 - 2 * q) / n; each(n, i => { const c = cs[i % cs.length], c2 = cs[(i + 1) % cs.length]; g(c, Q(q + i * h, -10, h, q + 10), w); g(c, Q(q + i * h, 1500 - q, h, q + 10), w); g(c2, Q(-10, q + i * h, q + 10, h), w); g(c2, Q(1500 - q, q + i * h, q + 10, h), w) }); for (const x of [0, 1]) for (const y of [0, 1]) g(corner, Q(x ? 1500 - q : -10, y ? 1500 - q : -10, q + 10, q + 10), w); for (const v of [q, 1500 - q]) { ink(L([[q, v], [1500 - q, v]]), MAIN); ink(L([[v, q], [v, 1500 - q]]), MAIN) } }
// A shape bent by f(x, y) => [x, y]: patterns on a round lampshade.
const warp = (sh, f) => { const out = []; let p = [0, 0]; for (const [o, ...v] of sh) { if (o === 'Z') out.push(['Z']); else if (o === 'M') { out.push(['M', ...f(...v)]); p = v } else { const e = v.slice(-2), n = o === 'C' ? 8 : Math.max(1, Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) / 40)); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; out.push(['L', ...f(...[0, 1].map(i => o === 'C' ? u ** 3 * p[i] + 3 * u * u * t * v[i] + 3 * u * t * t * v[2 + i] + t ** 3 * v[4 + i] : u * p[i] + t * e[i]))]) } p = e } } return out }
// <path> Outlines written as a path (M L C S Q Z, all absolute): long clean curves with few points.
const D = t => { const k = t.match(/[MLCSQZ]|-?[\d.]+(?:e-?\d+)?/g), out = []; let i = 0, o = '', p = [0, 0], h = [0, 0]; const n = c => Array.from({ length: c }, () => +k[i++])
  while (i < k.length) { if (/[A-Z]/.test(k[i])) o = k[i++]; if (o === 'Z') { out.push(['Z']); continue }
    let v = o === 'M' || o === 'L' ? n(2) : o === 'C' ? n(6) : n(4); if (o === 'S') v = [2 * p[0] - h[0], 2 * p[1] - h[1], ...v]; if (o === 'Q') v = [p[0] + (v[0] - p[0]) * 2 / 3, p[1] + (v[1] - p[1]) * 2 / 3, v[2] + (v[0] - v[2]) * 2 / 3, v[3] + (v[1] - v[3]) * 2 / 3, v[2], v[3]]
    p = v.slice(-2); h = v.length > 2 ? v.slice(2, 4) : p; out.push([o === 'S' || o === 'Q' ? 'C' : o, ...v]); if (o === 'M') o = 'L' } return out }
const both = (c, sh, w = IN, axis = 750) => { r(c, sh, w); r(c, F(sh, axis), w) }
const dir = (x, y, u, v) => Math.atan2(v - y, u - x) * 180 / Math.PI
// The points of an outline, and where the ray from x, y at angle a leaves it.
const walk = (sh, n = 12) => { const out = []; let p; for (const [o, ...v] of sh) { if (o === 'C') for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; out.push([0, 1].map(i => u ** 3 * p[i] + 3 * u * u * t * v[i] + 3 * u * t * t * v[2 + i] + t ** 3 * v[4 + i])) } else if (o !== 'Z') out.push(v); if (o !== 'Z') p = v.slice(-2) } return out }
const hit = (sh, x, y, a) => { const q = walk(sh), c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); let far = 0; q.forEach((p, i) => { const e = q[(i + 1) % q.length], u = (p[0] - x) * s - (p[1] - y) * c, v = (e[0] - x) * s - (e[1] - y) * c; if (u * v > 0 || u === v) return; const t = u / (u - v), d = (p[0] + (e[0] - p[0]) * t - x) * c + (p[1] + (e[1] - p[1]) * t - y) * s; if (d > far) far = d }); return far }
// An outline moved by f(x, y) => [x, y] and drawn softly again; its corners stay corners.
const bend = (sh, f) => { const p = []; let was; for (const [o, ...v] of sh) { if (o === 'M') { was = v; p.push(Object.assign(f(...v), { corner: true })) } else if (o !== 'Z') { const e = v.slice(-2), n = o === 'C' ? 6 : Math.max(1, Math.round(Math.hypot(e[0] - was[0], e[1] - was[1]) / 45)); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; p.push(f(...[0, 1].map(i => o === 'C' ? u ** 3 * was[i] + 3 * u * u * t * v[i] + 3 * u * t * t * v[2 + i] + t ** 3 * v[4 + i] : u * was[i] + t * e[i]))) } p.at(-1).corner = true; was = e } } if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1) p.pop(); return B(p) }
// One silhouette made of several overlapping outlines (a trunk with its boughs, a leg with its toes): one area, no lines between the parts.
const oneGA = (c, shapes, w = 11) => bold(() => r(c, shapes.map(sh => { const p = walk(sh); return p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y }, 0) < 0 ? [['M', ...sh[0].slice(1)], ...back(sh[0].slice(1).join() === sh.at(-2).slice(-2).join() ? sh.slice(0, -1) : [...sh.slice(0, -1), ['L', ...sh[0].slice(1)]]), ['Z']] : sh }).flat(), 0), w)
export default [
scene('glassiris', 'Iris Window', () => {
  field(['MK', 'KM', 'SK', 'KS'], ['-20,-20 1520,-20', '-20,420 400,330 900,300 1520,470', '-20,800 500,760 1000,740 1520,760', '-20,1160 500,1130 1000,1170 1520,1130'], [[[330, 270], [1000, 1060]], [[150, 200], [1322, 1336]], [[250, 250], [840, 870], [1330, 1290]], [[340, 420], [1040, 1060]]])
  g('Y', E(900, 640, 448), 12); within(E(900, 640, 448), () => side('Y', '640,660 760,560 1100,470 1500,520', 0, 900))
  const sword = (c, c2, t, mid) => cut(c, B(t), () => side(c2, mid, 900, 0))
  const iris = (n, x, y, k, a, c, c2, f, f2, beard) => at('iris' + n, x, y, k, a, () => bold(() => {
    cut(c, B('-10,10! -100,-60 -195,-150 -225,-255 -190,-335 -135,-335 -100,-372 -45,-345 -10,-260 10,-120!'), () => side(c2, '-10,10 -100,-140 -130,-400', 600, 0))
    cut(c, B('10,10! 100,-60 195,-150 232,-250 200,-325 150,-330 105,-365 50,-345 10,-260 -10,-120!'), () => side(c2, '10,10 100,-140 140,-400', 600, 0))
    for (const s of [1, -1]) at('fall' + (n ? s > 0 ? 3 : 4 : s > 0 ? '' : 2), 0, 0, [s, 1], 0, () => { cut(f, B('10,-10! 110,-70 220,-60 310,0 362,95 372,190 335,235 325,290 270,315 226,290 190,240 130,205 70,140 40,60!'), () => r(f2, B('20,10! 130,-20 240,30 300,130 330,420! 240,420! 215,200 150,90!'), IN)); r(beard, B('16,14! 70,-18 130,0 182,62! 118,56 60,48!'), IN) })
    cut(c, B('0,40! -75,-50 -112,-160 -92,-250 -55,-280 -30,-318 20,-300 70,-300 105,-235 112,-140 70,-40!'), () => side(c2, '0,40 24,-130 -20,-340', 600, 0))
    cut(f, B('-34,20! -76,100 -132,190 -140,280 -98,325 -76,370 -20,358 22,392 72,355 112,335 142,270 128,180 76,95 34,20!'), () => r(f2, B('-10,60! -50,180 -62,290 -40,430! 50,430! 66,280 52,170 10,60!'), IN))
    r(beard, B('0,16! -36,70 -34,130 0,186! 34,130 36,70'), IN)
  }, 4))
  bold(() => { r('G', T('1130,1000 1130,1250 1122,1520', [19, 20, 22], 0, 1, false), IN); r('G', T('1330,470 1340,900 1240,1520', [18, 19, 22], 0, 1, false), IN)
    cut('L', B('1330,210! 1275,300 1265,390 1300,450! 1370,450! 1400,380 1385,290'), () => side('U', '1330,200 1300,330 1345,460', 500, 0)); r('M', B('1316,596! 1296,540 1264,450 1280,370! 1325,420 1385,365! 1404,440 1372,535 1350,596!'), IN) }, 3)
  bold(() => { sword('G', 'M', '970,1520! 925,1250 870,1000! 1050,1180 1104,1360 1108,1520!', '880,1000 1000,1240 1040,1520'); sword('M', 'G', '1180,1520! 1190,1360 1290,1080! 1350,1290 1320,1400 1300,1520!', '1290,1080 1270,1290 1240,1520') }, 3)
  bold(() => { r('G', T('600,1000 620,1250 650,1520', [21, 22, 24], 0, 1, false), IN)
    sword('M', 'G', '470,1520! 440,1260 280,850! 214,1160 280,1380 330,1520!', '280,850 336,1260 400,1520'); sword('G', 'M', '700,1520! 720,1300 840,1090! 850,1290 810,1420 800,1520!', '840,1090 780,1320 750,1520'); sword('G', 'M', '620,1520! 574,1380 486,1230! 474,1380 484,1450 490,1520!', '486,1230 528,1390 555,1520') }, 3)
  iris(2, 560, 570, 1.18, -5, 'L', 'P', 'U', 'L', 'Y')
  iris('', 1074, 960, .84, 7, 'P', 'L', 'R', 'P', 'Y')
  border('RY', 4, 74, 'U')
}),
scene('glasspeacock', 'Peacock Feather Lamp', () => {
  field(['SYS', 'YSY', 'YSY', 'SYSYS'], ['-20,-20 1520,-20', '-20,250 400,190 1100,190 1520,250', '-20,560 400,520 1100,520 1520,560', '-20,900 400,800 1100,800 1520,900'], [[[430, 380], [1070, 1120]], [[80, 50], [1420, 1450]], [[260, 300], [1240, 1200]], [[220, 250], [460, 480], [1040, 1020], [1280, 1250]]])
  field(['OBOB'], ['-20,1330 1520,1330'], [[[150, 60], [390, 340], [1110, 1160], [1350, 1440]]])
  bold(() => { r('B', B('665,860! 690,980 700,1050! 800,1050! 810,980 835,860!'), IN); r('O', RR(670, 1040, 160, 40, 20), IN)
    cut('G', B('705,1080! 640,1130 610,1200 650,1270 560,1320 470,1370! 1030,1370! 940,1320 850,1270 890,1200 860,1130 795,1080!'), () => { for (const f of [1, -1]) { r('U', B(`${750 + f * 6},1060! ${750 + f * 90},1130 ${750 + f * 108},1210 ${750 + f * 70},1290 ${750 + f * 130},1400! 750,1400!`), IN) } r('M', B('750,1084! 690,1160 688,1270 750,1362! 812,1270 810,1160'), IN) })
    r('Y', E(750, 1214, 34, 46), IN); r('B', RR(452, 1370, 596, 46, 12), IN) }, 4)
  const f = (a, s) => { const q = (10 + s / 1000 * 76) * Math.PI / 180, w = 660 * Math.sin(q), t = Math.max(-90, Math.min(90, a)) * Math.PI / 180; return [750 + w * Math.sin(t), 180 + 640 * (.6 * (1 - Math.cos(q)) + .4 * s / 1000) + 100 * Math.cos(t) * w / 660] }
  bold(() => {
    r('U', warp(P([...Array.from({ length: 19 }, (_, i) => [-90 + i * 10, 960]), ...Array.from({ length: 19 }, (_, i) => [90 - i * 10, 0]), [-90, 960]]), f), IN)
    const eye = (a, s, w, h, c, c2) => at('eye', 0, 0, 1, 0, () => { const Z = t => P(walk(D(t), 16).map(([u, v]) => f(a + u * w, s + v * h)))
      r(c, Z('M-1 -1.5 C-1 -1 -1 -.5 -1 .05 C-1 .6 -.55 1 0 1 C.55 1 1 .6 1 .05 C1 -.5 1 -1 1 -1.5Z'), IN); r(c2, Z('M0 -.95 C.3 -.6 .66 -.35 .66 .08 C.66 .44 .36 .68 0 .68 C-.36 .68 -.66 .44 -.66 .08 C-.66 -.35 -.3 -.6 0 -.95Z'), IN); r('U', Z('M0 -.42 C.2 -.24 .36 -.12 .36 .1 C.36 .28 .2 .4 0 .4 C-.2 .4 -.36 .28 -.36 .1 C-.36 -.12 -.2 -.24 0 -.42Z'), IN) })
    each(6, i => eye(-75 + i * 30, 880, 15, 175, 'GM'[i % 2], 'Y')); each(5, i => eye(-72 + i * 36, 615, 18, 160, 'KL'[i % 2], 'O')); each(4, i => eye(-67.5 + i * 45, 365, 22.5, 145, 'MG'[i % 2], 'Y'))
    each(6, i => r('LK'[i % 2], warp(P([[-90 + i * 30, 0], [-75 + i * 30, 0], [-60 + i * 30, 0], [-60 + i * 30, 175], [-75 + i * 30, 175], [-90 + i * 30, 175], [-90 + i * 30, 0]]), f), IN))
  }, 6)
  bold(() => { r('B', B('584,262! 616,196 690,164! 810,164! 884,196 916,262! 840,296 750,306 660,296'), IN); r('O', B('712,166! 700,124 750,50! 800,124 788,166!'), IN) }, 4)
}),
scene('dragonflylamp', 'Dragonfly Lamp', () => {
  field(['ULU', 'LUL', 'ULU'], ['-20,-20 1520,-20', '-20,420 1520,390', '-20,850 1520,870'], [[[300, 260], [1210, 1250]], [[180, 140], [1320, 1360]], [[180, 210], [430, 450], [1070, 1050], [1330, 1300]]])
  field(['BOB'], ['-20,1370 1520,1370'], [[[260, 200], [1240, 1300]]])
  bold(() => { const base = B('690,860! 700,1000 680,1100 610,1200 560,1290 580,1360 640,1410! 860,1410! 920,1360 940,1290 890,1200 820,1100 800,1000 810,860!'); cut('G', base, () => { side('M', '500,1215 750,1250 1000,1215', 0, -900); side('G', '560,1070 750,1090 950,1070', 0, -900); side('K', '500,1330 750,1370 1000,1330', 0, 400); r('Y', D('M750 1096 C676 1190 676 1270 750 1366 C824 1270 824 1190 750 1096Z'), IN) }) }, 4)
  // the stepped foot
  bold(() => { r('B', RR(520, 1420, 460, 50, 16), IN); r('O', RR(580, 1376, 340, 48, 16), IN) }, 4)
  const f = (x, y) => { const w = 130 + 575 * y / 760, u = Math.max(-1, Math.min(1, x / 560)); return [750 + w * (.62 * u + .38 * Math.sin(u * Math.PI / 2)), 170 + y + 90 * Math.cos(u * Math.PI / 2) * w / 700] }, Z = t => bend(B(t), f), row = (n, y0, y1, cs) => each(n, i => { const a = -560 + i * 1120 / n, b = a + 1120 / n; r(cs[i % cs.length], bend(P([[a, y0], [b, y0], [b, y1], [a, y1], [a, y0]]), f), IN) })
  bold(() => {
    r('Y', bend(P([[-560, 0], [560, 0], [560, 640], [-560, 640], [-560, 0]]), f), IN)
    row(6, 0, 190, 'OY')
    // panes that meet the insects at a wing tip or a tail, nothing behind them
    for (const s of [1, -1]) for (const t of ['194,190 194,640', '378,190 378,330', '378,500 378,640']) ink(bend(L(t.replace(/(-?\d+),/g, (_, a) => a * s + ',')), f), IN); ink(bend(L('0,190 0,300'), f), IN); ink(bend(L('0,500 0,640'), f), IN)
    row(12, 620, 690, 'RG'); each(9, i => { const a = -560 + i * 1120 / 9, b = a + 1120 / 9; r('OM'[i % 2], Z(`${a},690! ${b},690! ${b},740 ${(a + b) / 2},785 ${a},740!`), IN) })
    const fly = (x, y, k, fat = 1) => at('libelle', 0, 0, 1, 0, () => { const h = (u, v) => f(x + k * u, y + k * v), Y = t => bend(D(t), h), mir = (t, s) => t.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, u, v) => u * s * .86 + ' ' + v)
      for (const s of [1, -1]) { const wing = (o, c, ...parts) => cut(c, Y(mir(o, s)), () => parts.forEach(([c2, t]) => r(c2, Y(mir(t, s)), IN)))
        wing('M8 20 C80 14 200 50 226 104 C240 146 190 158 140 136 C80 112 30 76 8 44Z', 'M', ['U', 'M140 -20 L140 200 L300 200 L300 -20Z'])
        wing('M8 -20 C60 -84 180 -126 236 -100 C268 -76 236 -34 180 -14 C120 6 50 16 8 16Z', 'K', ['U', 'M146 -160 L146 60 L320 60 L320 -160Z']) }
      cut('G', Y(`M${-21 * fat} 30 L${-15 * fat} 210 C${-13 * fat} 244 ${13 * fat} 244 ${15 * fat} 210 L${21 * fat} 30Z`), () => { [122, 180].forEach((v, i) => r('RG'[i], Y(`M-60 ${v} L60 ${v} L60 ${v + 70} L-60 ${v + 70}Z`), IN)) })
      r('U', Y(`M0 -50 C${40 * fat} -40 ${36 * fat} 40 0 60 C${-36 * fat} 40 ${-40 * fat} -40 0 -50Z`), IN); r('R', Y(`M0 -112 C${46 * fat} -112 ${46 * fat} -44 0 -44 C${-46 * fat} -44 ${-46 * fat} -112 0 -112Z`), IN) })
    fly(-378, 395, .7, 1.7); fly(378, 395, .7, 1.7); fly(0, 385, .74, 1.4)
  }, 6)
  bold(() => { cut('B', B('588,236! 596,176 640,138 750,120 860,138 904,176 912,236! 750,284'), () => { r('O', D('M690 100 C660 160 650 220 652 320 L848 320 C850 220 840 160 810 100Z'), IN); r('B', D('M730 100 C716 160 712 220 712 320 L788 320 C788 220 784 160 770 100Z'), IN) }); r('G', E(750, 105, 42), IN) }, 4)
}),
scene('glassheron', 'Heron in Leaded Glass', () => {
  field(['PSP', 'SOS', 'PSP'], ['-20,-20 1520,-20', '-20,550 1520,550', '-20,850 1520,850'], [[], [[1450, 1450]], []])
  // two long clouds drift across the morning, cut into panes
  lead('770,-20 796,110 940,252', W)
  const c1 = B('-30,226! -30,120! 10,74 80,72 118,116! 134,58 220,34 286,62 304,112! 350,92 400,112 412,152! 456,148 488,190 446,228 340,238 210,224 80,240 -30,230!'), c2 = B('1530,328! 1400,340 1260,324 1100,340 960,330 896,290 920,240 984,236! 1006,184 1064,172 1106,200! 1130,128 1230,104 1300,150 1314,186! 1370,146 1440,160 1462,206! 1500,190 1530,200!')
  cut('K', c1, () => { r('M', D('M-40 176 C60 140 140 190 230 160 C320 140 380 180 480 170 L520 170 L520 280 L-40 280Z'), W); lead('118,116 128,146 122,168', W); lead('304,112 296,140 300,153', W) }, W)
  cut('K', c2, () => { r('M', D('M880 290 C980 250 1060 290 1160 250 C1280 210 1400 260 1540 220 L1540 360 L880 360Z'), W); lead('1106,200 1112,230 1106,264', W); lead('1314,186 1322,210 1318,230', W) }, W)
  lead('226,-20 222,30', W); lead('1236,-20 1226,40 1226,98', W)
  const S1 = E(765, 875, 455); bold(() => g('Y', S1), 3); within(S1, () => { side('O', '200,550 1500,550', 0, 300, W); side('Y', '200,850 1500,850', 0, 600, W) }); ink(S1, W)
  field(['UUKU', 'KUK'], ['-20,1140 1520,1140', '-20,1246 1520,1246'], [[[356, 356], [604, 604], [1104, 1104]], [[604, 604], [1078, 1190]]])
  // cattails on double stems, each with its own height; one leaf at either side is broken over
  bold(() => { for (const [t, x, y, a, h] of [['96,1510 88,1240 96,980 102,740', 102, 620, 2, 236], ['206,1510 226,1240 226,1040 216,840', 215, 772, -3, 200], ['1300,1510 1290,1250 1286,1000 1296,800', 1297, 640, 2, 262]]) {
    r('G', T(t, [19, 18, 17, 16], 0, 1, false), IN); at('tail', x, y, 1, a, () => { ink(O('0,-90 0,-150 6,-196'), 11); r('B', D(`M0 -112 C30 -112 42 -92 42 -60 L42 ${h - 150} C42 ${h - 112} 28 ${h - 96} 0 ${h - 96} C-28 ${h - 96} -42 ${h - 112} -42 ${h - 150} L-42 -60 C-42 -92 -30 -112 0 -112Z`), IN) }) } }, 4)
  bold(() => {
    r('M', D('M314 1510 C322 1290 352 1080 412 926 L494 894 C448 1050 402 1290 396 1510Z'), IN); at('reedhalf', 0, 0, 1, 0, () => r('G', D('M355 1510 C362 1290 400 1070 453 910 L494 894 C448 1050 402 1290 396 1510Z'), IN)); r('G', D('M412 926 L494 894 C544 944 566 1010 560 1104 C534 1036 486 974 412 926Z'), IN); at('reedhalf', 0, 0, 1, 0, () => r('M', D('M453 910 L494 894 C544 944 566 1010 560 1104 C546 1026 512 960 453 910Z'), IN))
    r('M', D('M1346 1510 C1346 1290 1356 1100 1384 958 L1464 920 C1442 1080 1430 1290 1430 1510Z'), IN); at('reedhalf', 0, 0, 1, 0, () => r('G', D('M1388 1510 C1388 1290 1398 1090 1424 939 L1464 920 C1442 1080 1430 1290 1430 1510Z'), IN)); r('G', D('M1384 958 L1464 920 C1510 960 1550 1020 1580 1100 L1580 1200 C1530 1090 1470 1010 1384 958Z'), IN); at('reedhalf', 0, 0, 1, 0, () => r('M', D('M1424 939 L1464 920 C1510 960 1550 1020 1580 1100 L1580 1150 C1530 1060 1480 990 1424 939Z'), IN)) }, 4)
  // it wades: both legs bend back at the joint, thin shanks go down into the water, reeds and water hide the feet
  // a ring in the water round each leg, and ripples that run out from it
  at('ring', 0, 0, 1, 0, () => { r('K', E(712, 1420, 74, 26), W); r('K', E(904, 1414, 70, 25), W) })
  for (const t of ['618,1446 660,1468 724,1474 786,1462', '836,1454 884,1466 950,1460 996,1440']) ink(O(t), 6)
  bold(() => {
    r('O', D('M889 1100 C889 1140 888 1160 884 1186 C880 1200 882 1212 890 1224 C889 1290 888 1360 887 1410 C887 1424 919 1424 919 1410 C920 1360 921 1290 921 1224 C930 1212 931 1200 926 1186 C922 1160 921 1140 921 1100Z'), IN)
    r('O', D('M764 1100 C768 1140 774 1165 780 1186 C778 1200 777 1210 774 1220 C758 1290 728 1356 698 1406 C692 1422 722 1430 730 1418 C762 1366 792 1300 808 1228 C820 1214 824 1202 816 1186 C808 1165 800 1140 796 1100Z'), IN) }, 3)
  bold(() => { for (const t of ['M806 1010 C808 1066 850 1104 880 1138 C892 1152 918 1152 928 1138 C950 1100 978 1064 984 1010Z', 'M654 990 C660 1050 716 1100 756 1138 C768 1152 794 1152 802 1138 C816 1096 832 1064 826 1010Z']) { const th = D(t), x = t.startsWith('M8') ? 134 : 0; cut('S', th, () => { r('M', D(`M${724 + x} 960 C${734 + x} 1040 ${764 + x} 1080 ${774 + x} 1200 L${900 + x} 1200 L${900 + x} 960Z`), IN) }) } }, 5)
  bold(() => {
    r('M', D('M900 1010 C1000 1080 1090 1140 1196 1176 C1206 1130 1180 1080 1120 1030Z'), IN)
    const body = D('M520 262 C560 214 650 206 700 262 C760 330 744 430 706 510 C672 580 680 640 780 676 C900 700 1010 830 1110 1050 C1000 1080 860 1085 740 1046 C600 1000 520 880 528 750 C535 640 620 570 634 470 C644 400 620 360 560 350 L520 338Z')
    cut('S', body, () => { side('M', '400,500 720,560', 0, 700); side('S', '400,640 720,690', 0, 700); side('M', '400,800 720,790', 0, 700); side('S', '400,980 800,850', 0, 700)
      r('K', D('M648 200 C700 280 690 400 660 480 C630 560 596 640 604 750 C614 860 690 970 810 1100 L1200 1100 L1100 600 L760 600 L800 200Z'), IN) })
    // the folded wing: long quills that end one behind the other, under two rows of coverts
    const wing = D('M672 780 C664 690 760 640 850 672 C980 720 1090 880 1210 1100 C1060 1080 900 1040 790 960 C720 910 680 850 672 780Z')
    cut('U', wing, () => {
      r('K', D('M700 860 C850 940 960 1000 1050 1110 L1300 1110 L1100 500 L700 500Z'), IN); r('U', D('M700 780 C880 850 1020 950 1120 1110 L1300 1110 L1100 500 L700 500Z'), IN); r('K', D('M700 700 C900 740 1060 880 1170 1110 L1300 1110 L1100 500 L700 500Z'), IN)
      const c1 = D('M560 560 L920 560 C980 700 940 860 800 1010 L560 1010Z'); r('M', c1, IN); within(c1, () => { side('U', '690,900 800,830 960,870', 0, -500); side('M', '660,800 800,745 980,770', 0, -500) }); ink(c1, IN)
      const c2 = D('M560 560 L780 560 C850 680 820 800 690 910 L560 900Z'); r('K', c2, IN); within(c2, () => side('M', '640,790 740,750 860,780', 0, -500)); ink(c2, IN) })
    // cap with its plume, and the bill
    r('U', D('M520 262 C566 200 690 196 746 262 C804 326 870 366 980 386 C870 414 760 386 694 326 C644 282 590 262 520 262Z'), IN)
    r('O', D('M522 262 L150 334 L522 340 C536 312 536 288 522 262Z'), IN); ink(L('530,302 150,334'), 5)
  }, 5); dot(592, 302, 11)
  const blade = (x, u, v, w, c, c2) => { const m = (x + u) / 2, y = (1530 + v) / 2; r(c, D(`M${x - w} 1530 C${x - w} ${y + 60} ${m - w - (u - x) * .2} ${y - 40} ${u} ${v} C${m - (u - x) * .1} ${y} ${x} ${y + 90} ${x} 1530Z`), IN); r(c2, D(`M${x + w} 1530 C${x + w} ${y + 60} ${m + w - (u - x) * .2} ${y - 40} ${u} ${v} C${m - (u - x) * .1} ${y} ${x} ${y + 90} ${x} 1530Z`), IN) }
  bold(() => { at('reed', 0, 0, 1, 0, () => [[50, -60, 1100, 52], [140, 160, 1276, 50], [430, 540, 1200, 48], [84, 48, 1216, 46], [330, 284, 1280, 52], [230, 200, 1330, 50], [410, 400, 1350, 50], [520, 580, 1385, 48], [1250, 1226, 1180, 52], [1160, 1064, 1222, 50], [1340, 1326, 1222, 54], [1420, 1400, 1270, 50], [1220, 1210, 1370, 48], [1100, 1030, 1390, 48]].forEach(([x, u, v, w], i) => blade(x, u, v, w, 'GM'[i % 2], 'MG'[i % 2]))) }, 3)
}),
scene('glassfish', 'Two Fish Panel', () => {
  // the leads of the wide ring are set so that each ends on the broad side of a fish, never in the corner of a fin
  const RING = 664, SWIM = 292, turns = [36, 65, 110, 128, 165, 205, 225, 249, 288, 320, 345, 375, 396]
  fan(750, 750, [160, SWIM], [6], ['KM'], 30); each(12, i => g('UK'[i % 2], SEC(750, 750, SWIM, RING, turns[i], turns[i + 1]))); each(12, i => g('MK'[i % 2], SEC(750, 750, RING, 1300, 30 + i * 30, 60 + i * 30))); g('U', E(750, 750, 160))
  at('gap', 0, 0, 1, 0, () => g('U', SEC(750, 750, SWIM, 370, 36, 100)))
  // the koi is drawn straight, head to the left, and bent along its way; q is its size, `fins` its fins one by one
  const koi = (px, py, h0, q, turn, c, c2, c3, patch, fins, tailT, crown) => at('koi', 0, 0, 1, 0, () => {
    const way = [[px, py, h0]]; for (let x = 0; x < 1500; x += 5) { const [a, b, h] = way.at(-1), k = (x < 700 * q ? 1 : x < 860 * q ? (860 * q - x) / 160 / q : 0) / turn; way.push([a + 5 * Math.cos(h), b + 5 * Math.sin(h), h - 5 * k]) }
    const f = (x0, y0) => { const x = x0 * q, y = y0 * q, u = Math.max(0, Math.min(way.length - 2, x / 5)), i = Math.floor(u), t = u - i, [a, b, h] = way[i], [a2, b2] = way[i + 1], ex = Math.min(0, x); return [a + (a2 - a) * t - y * Math.sin(h) + ex * Math.cos(h), b + (b2 - b) * t + y * Math.cos(h) + ex * Math.sin(h)] }, Z = t => bend(D(t), f)
    const hw = x => x < 300 ? 150 * Math.sqrt(1 - ((300 - x) / 312) ** 2) : 150 - 112 * ((x - 300) / 560) ** 1.25
    // half the width of the back fin, which rides on the spine from the nape to behind the middle
    const ridge = x => 34 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 236) / 384)) ** .7) ** .8
    const xs = [0, 12, 40, 90, 150, 220, 300, 400, 500, 600, 700, 780, 860], body = B([f(-20, 0), ...xs.map(x => f(x, -hw(x))), f(894, 0), ...xs.toReversed().map(x => f(x, hw(x)))])
    bold(() => {
      // a paired fin: a narrow root in the side, rays that spread from it, and a hem that waves from ray to ray
      const fin = (x, s, a0, a1, l0, l1, n) => { const [u, v] = f(x, s * (hw(x) - 26)), [a, b] = f(x - 8, 0), [a2, b2] = f(x + 8, 0); at('fin', u, v, [q, q * s], dir(a, b, a2, b2), () => {
        const tip = k => pol(0, 0, l0 + (l1 - l0) * k + 26 * Math.sin(k * Math.PI), a0 + (a1 - a0) * k), hem = [[-24, 0], [tip(0)[0] * .5 - 16, tip(0)[1] * .5 + 4]]
        for (let i = 0; i <= n; i++) { hem.push(Object.assign(tip(i / n), { corner: !i || i === n })); if (i < n) { const [p, e] = [i + .32, i + .72].map(k => tip(k / n)); hem.push([p[0] * 1.05, p[1] * 1.05], [e[0] * 1.045, e[1] * 1.045]) } }
        hem.push([tip(1)[0] * .5 + 6, tip(1)[1] * .5 - 12], [26, 0]); hem[0].corner = hem.at(-1).corner = true
        const sh = B(hem); cut(c2, sh, () => each(n - 1, i => { const p = tip((i + 1) / n), e = tip((i + .5) / n); r(i % 2 ? c2 : c3, B([[(i + 1) * 40 / n - 20, 0], [e[0] * .5 + p[0] * .04, e[1] * .5 + p[1] * .04], [p[0] * 1.2, p[1] * 1.2], [900, p[1] * 1.2], [900, -40], [(i + 1) * 40 / n - 20, -40]].map((v, j) => j === 1 ? v : Object.assign(v, { corner: true }))), IN) })) }) }
      fins.forEach(a => fin(...a))
      const tail = Z(tailT[0]); cut(c2, tail, () => { at('lowerray', 0, 0, 1, 0, () => r(c2, Z('M820 0 L1240 0 L1240 320 L820 320Z'), IN)); r(c3, Z('M820 0 C920 -26 1020 -72 1180 -112 L1180 136 C1020 92 920 34 820 0Z'), IN); r(c2, Z('M820 0 C920 -10 1020 -28 1180 -42 L1180 54 C1020 36 920 12 820 0Z'), IN) })
      // scales in rows that share the width of the body, so that whole and half ones end at its edge
      cut(c, body, () => { const rows = [248]; while (rows.at(-1) < 640) rows.push(rows.at(-1) + 14 + hw(rows.at(-1)) * .32)
        // every scale lies between two lines that run with the taper of the body from the fin to the edge
        const q = (x, v) => v < 0 && ridge(x) < 6 ? v * hw(x) : ridge(x) + (hw(x) - ridge(x)) * v, scale = (col, x, l, a, b, s) => { const y = (e, v) => `${x + l * e} ${s * q(x + l * e, a + (b - a) * v)}`; r(col, Z(`M${y(-.7, 0)} L${y(.3, 0)} C${y(.78, 0)} ${y(1, .2)} ${y(1, .5)} C${y(1, .8)} ${y(.78, 1)} ${y(.3, 1)} L${y(-.7, 1)}Z`), IN) }
        for (let i = rows.length - 1; i >= 0; i--) { const x = rows[i], l = 26 + hw(x) * .36, mid = i % 2 && ridge(x + l * .6) < 6, cuts = i % 2 ? [-.04, .27, .77, 1.3] : [mid ? 0 : -.04, .5, 1.1]
          for (const s of [1, -1]) for (let k = mid ? 1 : 0; k + 1 < cuts.length; k++) scale(patch(i, s > 0 ? k + 3 : 2 - k, 6), x, l, cuts[k], cuts[k + 1], s)
          if (mid) { const w = hw(x + l * .5) * .27; r(patch(i, 3, 6), Z(`M${x - 30} ${-w} L${x + l * .3} ${-w} C${x + l * .78} ${-w} ${x + l} ${-w * .6} ${x + l} 0 C${x + l} ${w * .6} ${x + l * .78} ${w} ${x + l * .3} ${w} L${x - 30} ${w}Z`), IN) } }
        r(c, Z('M-60 -200 L190 -200 C230 -110 262 -60 262 0 C262 60 230 110 190 200 L-60 200Z'), IN); r(c3, Z(crown), IN) })
      // the back fin follows the bend of the spine; its rays all slant towards the tail
      const us = Array.from({ length: 13 }, (_, i) => 250 + i * 30), fold = B([Object.assign(f(238, 0), { corner: true }), ...us.map(x => f(x, -ridge(x))), Object.assign(f(622, 0), { corner: true }), ...us.toReversed().map(x => f(x, ridge(x)))])
      bold(() => cut(c2, fold, () => [300, 366, 432, 498].forEach((x, i) => r(i % 2 ? c2 : c3, Z(`M${x} -60 C${x + 14} -20 ${x + 34} 20 ${x + 66} 60 L760 60 L760 -60Z`), IN))), 2)
    }, 5)
    for (const s of [1, -1]) { dot(...f(96, s * 90), 13 * q); dot(...f(16, s * 17), 5); const p = [[4, 46], [-8, 53], [-20, 58], [-32, 66], [-40, 78]].map(([u, v]) => f(u * .8, s * v)); ink(T(p, [7, 6, 5, 4, 3].map(v => v * q)), 3, true) }
  })
  koi(1212, 770, -96 * Math.PI / 180, 1, 470, 'O', 'Y', 'S', (i, k) => 'ORBOROB'[(i * 2 + k * 3) % 7], [[250, 1, 98, 28, 250, 210, 5], [262, -1, 92, 32, 232, 204, 5], [600, 1, 80, 24, 140, 120, 3], [606, -1, 74, 20, 128, 116, 3]],
    ['M820 0 C900 -40 980 -130 1110 -196 C1170 -190 1160 -120 1110 -60 C1090 -30 1080 -14 1070 0 C1080 14 1090 30 1110 60 C1160 120 1170 190 1110 196 C980 130 900 40 820 0Z', 1], 'M36 0 C36 -40 90 -56 170 -78 C200 -50 206 -24 206 0 C206 24 200 50 170 78 C90 56 36 40 36 0Z')
  koi(302, 720, 86 * Math.PI / 180, .88, 436, 'S', 'P', 'Y', (i, k, n) => i < 3 && k === 1 || i > 4 && k ? 'R' : 'S', [[236, 1, 70, 18, 226, 210, 4], [270, -1, 104, 38, 250, 200, 5], [664, 1, 70, 20, 128, 116, 2], [648, -1, 84, 20, 122, 118, 2]],
    ['M820 0 C890 -40 960 -110 1060 -150 C1112 -164 1162 -160 1168 -136 C1174 -112 1130 -98 1112 -62 C1100 -40 1092 -26 1090 -10 C1110 40 1150 110 1130 180 C1100 200 1050 180 1010 150 C940 100 880 40 820 0Z', -1], 'M56 0 C64 -44 110 -56 140 -62 C190 -66 214 -30 210 4 C206 50 176 60 150 50 C120 40 100 48 80 40 C62 32 54 18 56 0Z')
}),
scene('glassgrapes', 'Vineyard Window', () => {
  // sky, hills, and the rows of the vineyard that run to one point
  bg('Y', W); each(3, i => g('YSY'[i], i < 2 ? Q([-20, 686][i], -10, [706, 520][i], 760) : P('1152,-10 1530,-10 1530,750 1243,750')))
  g('K', D('M-20 700 C200 600 380 610 560 690 C760 590 980 590 1140 670 C1280 620 1400 620 1520 660 L1520 1060 L-20 1060Z')); g('M', D('M-20 830 C220 770 440 790 750 830 C1060 790 1280 770 1520 830 L1520 1060 L-20 1060Z'))
  const field2 = Q(-20, 940, 1540, 580); g('B', field2); within(field2, () => { const xs = [-2400, -1500, -800, -250, 250, 690, 1250, 1750, 2300, 3000, 3900]; for (let i = 0; i + 1 < xs.length; i++) g('BS'[i % 2], P([[850, 780], [850 + (xs[i] - 850) * 1.1, 1572], [850 + (xs[i + 1] - 850) * 1.1, 1572]])) }); ink(L('-20,940 1520,940'), W)
  // rows of vines run to the same point: leafy bushes, each its own, the near ones before the far ones
  const X0 = 850, Y0 = 780
  for (const far of [-1850, -540, 460, 1500, 2700]) for (let u = far === 460 ? .735 : .3, n = 0; u < 1.4; u *= 1 + Math.min(.24, 215 / Math.hypot(far - X0, 720)), n++) {
    const x = X0 + (far - X0) * u, y = Y0 + 720 * u, w = 125 * u * rnd(.95, 1.08), h = 210 * u * rnd(.94, 1.08); if (x < -w || x > 1500 + w || y - h > 1470) continue
    const m = 6, up = far === 460 ? 1.3 : 1, on = (t, f) => [x + Math.cos(t) * w * f, y - h * .44 + Math.sin(t) * h * .54 * f], a0 = Math.PI * .86, step = Math.PI * 1.28 / m, p = [Object.assign(on(a0, .98), { corner: true })]
    for (let i = 0; i < m; i++) { const k = rnd(1.1, 1.18), a = a0 + (i + .5) * step; p.push(on(a - step * .22, k), on(a + step * .22, k), Object.assign(on(a0 + (i + 1) * step, .98), { corner: true })) }
    p.push([x + w * .5, y], [x - w * .5, y]); r(n % 2 ? 'M' : 'G', B(p.map(q => Object.assign([q[0], y + (q[1] - y) * up], { corner: q.corner }))), IN)
    // the near ones show a little of their leaves
    if (u > .55) for (const [t, f] of [[-2.45, .5], [-1.6, .56], [-.7, .5], [.9, .1]]) { const [a, b] = on(t, f), q = 21 * u; if (b < 1460 && (far !== 460 || y > 1470 || t === -.7)) ink(ARC(a, y + (b - y) * up, q, 200, 340), 6) } }
  // a vine leaf: five toothed lobes round a heart-shaped foot, a vein to every lobe and side veins to the teeth.
  // kl and kr narrow its left and right half, as when it turns or folds along the midrib; b bends the midrib
  const vine = (x, y, k, a, kl, kr, b, lens, c, c2, name = 'vine') => at(name, x, y, k, a, () => {
    const f = ([u, v]) => { const s = v * (v < 0 ? kl : kr); return [u - Math.abs(s) * .06, s + b * (u / 400) ** 2] }, lobes = [-128, -58, 0, 58, 128], p = [[[34, 0], 1]], veins = [], fine = []
    lobes.forEach((t, i) => { const l = lens[i], out = i === 2 ? 15.5 : 17, tip = pol(0, 0, l, t)
      const teeth = (k < .6 ? [[-out * 1.3, .7], [0, 1], [out * 1.3, .7]] : [[-out * 1.5, .66], [-out * .74, .85], [0, 1], [out * .74, .85], [out * 1.5, .66]])
      if (i) p.push([pol(0, 0, Math.min(l, lens[i - 1]) * .5, (t + lobes[i - 1]) / 2), 0])
      teeth.forEach(([o, m], j) => { if (j) { const [o2, m2] = teeth[j - 1]; p.push([pol(0, 0, l * ((m + m2) / 2 - .085), t + (o + o2) / 2 + (o + o2 < 0 ? -1.5 : 1.5)), 1]) } p.push([pol(0, 0, l * m, t + o), 1]) })
      veins.push([[0, 0], pol(0, 0, l * .5, t + (i - 2) * 2), tip]); for (const s of [-1, 1]) if (k > .6) fine.push([pol(0, 0, l * .36, t + (i - 2) * 2), pol(0, 0, l * .62, t + s * out * .52), pol(0, 0, l * .87, t + s * out * .78)]) })
    const way = []; p.forEach(([q], i) => { const n = p[(i + 1) % p.length][0], z = p[i][1] && p[(i + 1) % p.length][1] ? .1 : -.03, [u, v] = f(q), [u2, v2] = f(n), h = Math.hypot(u2 - u, v2 - v); way.push(Object.assign([u, v], { corner: true }), [(u + u2) / 2 + (v2 - v) * z, (v + v2) / 2 - (u2 - u) * z]) })
    const sh = B(way), mid = [[0, 0], [lens[2] * .5, 0], [lens[2] * 1.3, 0]].map(f)
    bold(() => cut(c, sh, () => { if (c2) r(c2, [...O(mid), ['L', mid[2][0], 900], ['L', -400, 900], ['L', -400, 0], ['Z']], IN); const draw = (vs, w) => vs.forEach(v => ink(O(v.map(f)), w)); const main = veins.filter((_, i) => c2 ? k > .6 ? i !== 2 : i % 2 : i % 4); if (k > .6) short(sh, () => { draw(main, IN); draw(fine, 6) }); else short(sh, () => draw(main, 6), 14) }), 5) })
  // a bunch hangs from its stalk: every berry with its own place and size, the outer ones behind the inner ones
  // in tight rows; along a row and to the rows above and below the colors take turns, so that no two alike touch
  const bunch = (cx, y0, dx, dy, q, rows) => { const list = rows.flatMap((n, j) => Array.from({ length: n }, (_, i) => { const u = 2 * i - n + 1; return [cx + u * dx / 2 + rnd(-6, 6), y0 + j * dy + rnd(-7, 7), q * rnd(.95, 1.07), (Math.floor((u + j + 20) / 2) + j) % 3] })).sort((a, b) => Math.abs(b[0] - cx) - Math.abs(a[0] - cx))
    const berry = ([x, y, s, c]) => { r('ULP'[c], E(x, y, s * 1.04, s * 1.08), IN); ink(ARC(x, y, s * .72, 205, 262), 7) }
    bold(() => { if (rows.at(-1) === 1) { const last = list.splice(list.findIndex(b => b[1] > y0 + (rows.length - 1.5) * dy), 1)[0]; at('lastberry', 0, 0, 1, 0, () => berry(last)) } list.forEach(berry) }, 5) }
  // tendrils spring from the cane and wind up
  const curl = (from, x, y, q, a0, turns, s) => { const n = Math.round(turns * 14), p = Array.from({ length: n }, (_, i) => pol(x, y, q * (1 - i / n * .84), a0 + s * i * 360 / 14)); ink(O([...from, ...p]), 11) }
  curl([[762, 226], [746, 180], [754, 130]], 832, 100, 56, 180, 1.7, 1)
  curl([[850, 250], [880, 320], [930, 356]], 948, 424, 62, -86, 1.7, 1)
  // the cane, its side shoots and the stalks of the bunches are one piece of wood
  const wood = [T('-60,330 120,300 300,330 480,300 660,236 860,226 1060,262 1260,236 1424,200', [44, 40, 42, 37, 38, 32, 32, 26, 22], 0, 1, true), T('668,226 684,274 694,330 692,420 682,520', [44, 22, 12, 11, 11], 0, 1, false), T('1090,246 1098,292 1110,340 1142,430 1190,520', [42, 21, 12, 11, 11], 0, 1, false),
    T('350,316 376,372 392,440', [28, 13, 11], 0, 1, false), T('944,236 962,186 1004,134', [24, 10, 8], 0, 1, false), T('462,290 456,236 474,168', [24, 10, 8], 0, 1, false)]
  oneGA('B', wood, 12)
  for (const t of ['210,250 224,320 212,390', '560,220 580,268 604,330', '806,170 800,226 810,280']) within(wood[0], () => lead(t))
  at('small', 0, 0, 1, 0, () => bunch(1214, 556, 92, 92, 57, [3, 4, 3, 2, 1]))
  at('large', 0, 0, 1, 0, () => bunch(672, 560, 120, 122, 77, [4, 5, 4, 3, 2, 1]))
  vine(380, 412, .92, 118, 1, 1, 20, [236, 330, 400, 316, 226], 'G', 'M')
  vine(1004, 134, .36, -30, .9, .75, -30, [230, 320, 390, 320, 230], 'M', 'G'); vine(474, 168, .33, -98, .8, 1, 30, [226, 310, 380, 330, 236], 'G', 'M')
  vine(1442, 176, .88, 91, .58, .72, -16, [230, 320, 330, 326, 240], 'M', 'G')
}),
scene('glassmoontree', 'Tree under the Moon', () => {
  // the full moon stands free on the right; the panes of the night run out from it
  const MX = 968, MY = 476, MR = 392, disc = E(MX, MY, MR); const rays = [4, 22, 48, 70, 91, 112, 112.1, 199.9, 200, 226, 255, 270, 285, 303, 321, 343, 364]; each(16, i => g('ULKULKULKULKULKL'[i], SEC(MX, MY, MR, 2100, rays[i], rays[i + 1])))
  at('night', 0, 0, 1, 0, () => g('K', P([[-20, 948], [170, 946], [310, 936], [430, 962], [560, 1012], [560, 1300], [-20, 1300]]))); bold(() => g('Y', disc), 4)
  within(disc, () => { r('S', B('1010,214 1090,196 1160,232 1206,300 1190,372 1120,404 1050,380 986,392 948,330 962,256'), W); r('S', B('1168,480 1236,452 1290,492 1284,556 1220,590 1150,566 1136,516'), W) }); ink(disc, W)
  field(['GMGM', 'MGMG'], ['-20,1180 300,1150 760,1120 1100,1160 1520,1240', '-20,1310 300,1286 700,1262 1060,1290 1520,1370'], [[[190, 160], [760, 740], [1150, 1190]], [[160, 215], [740, 752], [1190, 1250]]])
  // the boughs fork into twigs, and every leaf grows from the side or the tip of one: x, y, turn, length, color. No leaf touches another or a bough
  const wood = [['470,1220 484,1170 506,1110 552,1010 540,870 460,750 408,620 430,480 520,370 636,296 750,240 856,166',[44,52,60,62,56,48,40,34,28,21,15,9]],
    ['548,1000 660,910 840,880 1000,868 1150,826 1318,742',[54,40,32,25,17,9]],
    ['552,1010 430,960 310,934 170,946',[44,28,18,9]],
    ['416,660 320,640 214,604 92,612',[34,23,15,9]],
    ['450,740 560,694 690,650 820,646',[38,24,15,9]],
    ['420,520 330,420 224,366 112,340',[30,20,14,8]],
    ['500,396 524,290 500,180 512,90',[20,14,11,8]],
    ['664,284 712,190 706,84',[15,11,8]],
    ['600,316 700,350 806,424',[15,11,8]],
    ['326,418 320,310 270,196',[15,11,8]],
    ['300,634 226,700 116,744',[15,11,8]],
    ['596,682 690,744 800,776',[15,11,8]],
    ['930,874 1040,960 1180,986',[15,11,8]],
    ['900,876 990,780 1110,716',[15,11,8]],
    ['1060,852 1190,886 1326,880',[14,11,8]],
    ['360,944 280,850 164,826',[15,11,8]],
    ['330,938 266,1030 150,1066',[15,11,8]]]
  let nth = 0
  bold(() => { for (const q of '854,167,-35,128,M 1316,743,-27,128,Y 172,946,175,128,M 818,646,-2,128,G 114,340,-122,116,M 804,423,35,128,G 271,198,-114,128,M 118,743,-140,128,G 798,775,6,128,M 1178,986,11,128,Y 1108,717,-28,128,G 1324,880,-3,128,G 152,1065,-177,128,G 809,211,30,126,G 748,253,45,116,M 604,346,64,126,G 473,452,21,126,M 588,300,-92,126,Y 456,400,-120,112,M 858,900,69,126,G 402,933,-90,116,M 103,604,-112,126,Y 188,596,-88,126,M 270,618,-76,126,G -400,-400,0,106,Y 773,637,-73,126,M 691,639,-84,126,G 615,658,-94,126,G 168,345,-98,126,G 252,372,-94,106,Y 144,354,134,116,Y 231,379,127,106,G 516,100,-29,126,M 498,127,-146,126,Y 493,191,-158,126,M 510,262,180,116,G 712,90,-31,126,M 707,165,-164,106,G 766,402,111,106,M 200,716,100,106,G 681,748,128,98,M 1140,988,66,116,G 1057,974,90,126,M 976,922,124,116,Y 1062,732,-92,126,M 1004,770,-98,106,G 299,854,-64,126,Y 170,833,153,126,Y 288,1021,57,98,M'.split(' ')) { let [x, y, a, l, c] = q.split(','); const i = nth++, lean = [6, -9, 0, 12, -5, 9, -12][i % 7], c0 = Math.cos((+a + lean) * Math.PI / 180)
      // no two alike: each has its own size, fullness, turn and bend, and hangs on a short stalk
      const s0 = Math.sin((+a + lean) * Math.PI / 180); l = Math.max(86, Math.min(l * [1, .74, .9, .8, 1.06, .72, .94, .84][i % 8], c0 < 0 ? (x - 30) / -c0 - 30 : 999, s0 < 0 ? (y - 30) / -s0 - 30 : 999)); const h = Math.max(31, l * [.29, .37, .27, .34, .3][i % 5]), b = l * [.1, -.08, 0, -.12, .07][i % 5]
      at('foliage', +x, +y, 1, +a + lean, () => { ink(L('-8,0 36,0'), 9); r(c, D(`M32 0 C${32 + l * .16} ${b - h * 1.25} ${32 + l * .6} ${b - h * 1.35} ${32 + l} 0 C${32 + l * .6} ${b + h * 1.35} ${32 + l * .16} ${b + h * 1.25} 32 0Z`), IN); ink(O([[36, 0], [32 + l * .34, b * .6], [32 + l * .64, b * .7]]), 5) }) } }, 3)
  at('meadow', 0, 0, 1, 0, () => { const top = '-20,1420 240,1396 480,1400 740,1430 960,1410 1240,1400 1520,1440', sh = [...O(top), ['L', 1520, 1520], ['L', -20, 1520], ['Z']]; r('G', sh, W); within(sh, () => { side('M', '215,1380 205,1520', 3000, 0, W); side('G', '752,1380 760,1520', 3000, 0, W); side('M', '1250,1380 1290,1520', 3000, 0, W) }); ink(sh, W) })
  // the foot spreads into roots that lie on the hill and run into it
  oneGA('B', [...wood.map(([t, w]) => T(t, w)), D('M498 976 C440 1084 424 1226 352 1320 C300 1384 210 1404 118 1444 C108 1452 112 1464 124 1462 C200 1452 270 1436 336 1424 C316 1444 290 1454 266 1464 C260 1476 274 1482 290 1478 C360 1468 420 1450 446 1412 C456 1450 490 1474 528 1476 C542 1476 542 1466 534 1458 C516 1442 512 1424 520 1404 C600 1440 720 1452 850 1470 C866 1470 866 1456 854 1452 C760 1424 680 1400 620 1350 C540 1280 548 1110 640 972Z')], 9)
  const collar = (n, u, b = 14) => { const [t, w] = wood[n], { p, t: v } = along(t, u), k = u * (w.length - 1), i = Math.floor(k), h = w[i] + (w[i + 1] - w[i]) * (k - i) + 4, q = o => [p[0] - v[1] * o - v[0] * b * (Math.abs(o) / h) ** 2, p[1] + v[0] * o - v[1] * b * (Math.abs(o) / h) ** 2]; lead([q(-h), q(-h / 2), q(0), q(h / 2), q(h)]) }
  for (const [n, u] of [[0, .58], [1, .3], [0, .4]]) collar(n, u)
  for (const t of ['330,1404 392,1310 446,1210 496,1100 522,1010 520,930', '500,1416 484,1340 486,1270 510,1200 540,1150']) lead(t)
}),
scene('glassship', 'Galleon Roundel', () => {
  each(4, i => at('spandrel', 750, 750, 1, i * 90, () => { g(i % 2 ? 'U' : 'G', Q(-760, -760, 761, 761)); g('Y', SEC(-760, -760, 0, 270, 0, 90)); each(3, k => g('RO'[k % 2], SEC(-760, -760, 0, 270, k * 30, k * 30 + 30))); g('Y', SEC(-760, -760, 0, 120, 0, 90)) }))
  bold(() => each(12, i => g(i % 2 ? 'O' : 'R', SEC(750, 750, 610, 710, i * 30 + 15, i * 30 + 45))), 3)
  const sea = E(750, 750, 610); g('K', sea)
  within(sea, () => {
    // the sun goes down behind the horizon before the bow, its rays all over the sky
    const rays = [0, 36, 72, 108, 144, 180, 215, 240, 268, 300, 330, 360]; each(11, i => g('KM'[i % 2], SEC(1192, 945, 0, 1500, rays[i], rays[i + 1]))); bold(() => g('Y', E(1192, 945, 98)), 3)
    g('U', Q(60, 945, 1400, 500))
    const mast = (x, y, w) => r('B', RR(x - w, y, w * 2, 990 - y, 8), IN)
    const flag = (x, y, k) => r('R', D(`M${x} ${y} C${x + 40 * k} ${y - 26 * k} ${x + 66 * k} ${y + 26 * k} ${x + 128 * k} ${y - 4 * k} C${x + 108 * k} ${y + 18 * k} ${x + 108 * k} ${y + 34 * k} ${x + 122 * k} ${y + 54 * k} C${x + 66 * k} ${y + 76 * k} ${x + 44 * k} ${y + 28 * k} ${x} ${y + 56 * k}Z`), IN)
    // a square sail: it hangs from its yard, bellies to the right, and its corners reach the ends of the next yard
    const sail = (x, y, w, h, v, cs, mark) => { const b = h * .2 + 14, u = f => `${x + w * f} ${y} C${x + w * f + b} ${y + h * .3} ${x + w * f + b} ${y + h * .72} ${x + v * f} ${y + h}`, rev = f => `C${x + w * f + b} ${y + h * .72} ${x + w * f + b} ${y + h * .3} ${x + w * f} ${y}`
      cut(cs[0], D(`M${u(1)} Q${x + b * .5} ${y + h * .8} ${x - v} ${y + h} ${rev(-1)}Z`), () => { r(cs[1], D(`M${u(.36)} L${x - v * .36} ${y + h} ${rev(-.36)}Z`), IN); if (mark) { r('S', STAR(x + b * .74, y + h * .46, 33, 4, .5), IN) } })
      r('B', RR(x - w - 16, y - 18, 2 * w + 32, 33, 12), IN) }
    bold(() => { r('B', T('960,866 1130,776 1292,692', [21, 20, 14]), IN) }, 3)
    bold(() => {
      // the jib hangs on the stay from the foremast to the bowsprit, clear of the square sails
      ink(L('930,364 1270,682'), 8)
      cut('S', D('M1052 479 L1257 671 L1257 699 L1204 726 C1160 706 1126 704 1086 720 C1092 630 1082 550 1052 479Z'), () => { side('R', '1000,592 1080,582 1240,520', 0, 400); side('S', '1000,664 1100,652 1300,570', 0, 400) })
    }, 4)
    bold(() => { mast(340, 380, 16); flag(356, 390, .62); mast(920, 272, 17); flag(937, 282, .62); mast(630, 196, 18); flag(648, 206, 1)
      sail(920, 398, 48, 112, 54, 'OS'); sail(920, 504, 62, 142, 72, 'OS'); sail(920, 640, 84, 146, 92, 'OS')
      // the mast at the stern carries two small square sails across it, clear of the mainsail
      sail(340, 570, 62, 146, 68, 'SO'); at('mizzentop', 0, 0, 1, 0, () => { r('O', D('M294 470 C326 496 326 530 290 556 L390 556 C418 530 418 498 386 470Z'), IN); r('B', RR(278, 452, 124, 33, 12), IN) })
      sail(630, 300, 74, 146, 86, 'YR'); sail(630, 434, 98, 202, 112, 'YR'); sail(630, 620, 126, 184, 140, 'YR', 1)
    }, 4)
    // the hull: a high stern, the waist, the forecastle and the beak under the bowsprit
    bold(() => {
      const hull = D('M246 772 L424 752 L434 816 L560 828 L570 886 L806 890 L816 840 L1070 800 C1072 890 1040 960 1016 1020 C1004 1060 1000 1110 1000 1170 L330 1170 C314 1050 296 920 246 772Z')
      const y = (x, b) => b - .00026 * (x - 640) ** 2, line = b => Array.from({ length: 12 }, (_, i) => `${200 + i * 90},${y(200 + i * 90, b)}`).join(' ')
      cut('B', hull, () => { side('O', line(934), 0, 900); side('Y', line(1008), 0, 900); side('B', line(1052), 0, 900); lead('820,836 811,927'); lead('440,820 447,925'); })
      each(3, i => r('Y', RR(286 + i * 48, 798 - i * 6, 37, 54, 14), IN)); each(2, i => r('Y', RR(850 + i * 66, 854 - i * 3, 38, 40, 9), IN))
      each(7, i => { const x = 372 + i * 96; at('port', x, y(x, 971), 1, Math.atan(-.00052 * (x - 640)) * 180 / Math.PI, () => r('R', Q(-21, -19, 42, 38), IN)) })
    }, 5)
    // three rows of crested waves; from every crest a lead runs down to the next row
    const row = (c, c2, x, y, steps, a) => bold(() => { let t = `M${x} ${y}`, u = x; const tops = []; for (const q of steps) { t += ` C${u + q * .16} ${y + a * 1.1} ${u + q * .62} ${y + a * 1.2} ${u + q} ${y}`; u += q; tops.push(u) } const sh = D(t + ` L${u} 1500 L${x} 1500Z`)
      cut(c, sh, () => tops.slice(0, -1).forEach((v, i) => side(i % 2 ? c : c2, `${v},${y} ${v - 26},${y + 60} ${v - 20},${y + 260}`, 900, 0, W)), W) }, 2)
    row('K', 'M', 130, 1068, [206, 176, 210, 190, 204, 186, 260], 44); row('U', 'U', 200, 1156, [236, 196, 224, 190, 208, 260], 50); row('K', 'M', 150, 1250, [236, 206, 206, 206, 330], 50)
  }); ink(sea, MAIN)
}),
scene('prairieglass', 'Prairie Window', () => {
  bg('S', W); const q = (c, x, y, w, h) => g(c, Q(x, y, w, h)), M = (c, ...p) => { g(c, P(p)); g(c, P(p.map(([x, y]) => [1500 - x, y]))) }
  // the centre: a stem with branches that rise to the frame
  each(4, i => { const y = 1130 - i * 215, c = ['G', 'M', 'G', 'O', 'R'][i], lo = [[720, y - 20], [560, y - 124], [560, y - 24], [720, y + 80]], hi = [[560, y - 124], [400, y - 228], [400, y - 128], [560, y - 24]]; M(c, ...lo); M(['M', 'G', 'O', 'Y', 'O'][i], ...hi) })
  // the field above them: a lighter outer part, and a bar with a square on the line between
  at('field', 0, 0, 1, 0, () => { M('K', [400, 80], [560, 80], [560, 361], [400, 257]); M('G', [536, 80], [584, 80], [584, 200], [536, 200]); M('R', [536, 200], [584, 200], [584, 248], [536, 248]) })
  for (const [y0, y1, c] of [[0, 90, 'G'], [90, 150, 'R'], [150, 380, 'Y'], [380, 440, 'O'], [440, 760, 'G'], [760, 1210, 'R'], [1210, 1270, 'O'], [1270, 1500, 'G']]) q(c, 720, y0, 60, y1 - y0)
  for (const f of [0, 1]) { const X = (x, w) => f ? 1500 - x - w : x; q('Y', X(400, 160), 0, 160, 90); q('O', X(560, 160), 0, 160, 90); q('S', X(400, 100), 1270, 100, 230); q('Y', X(500, 60), 1270, 60, 60); q('G', X(500, 60), 1330, 60, 170); q('M', X(560, 160), 1270, 160, 230)
    // the side lights: steps of squares on long bars
    q('B', X(340, 60), -10, 60, 1520); q('S', X(0, 340), 0, 340, 1500); q('G', X(0, 70), 0, 70, 300); q('M', X(70, 270), 0, 270, 120); q('Y', X(70, 70), 120, 70, 180); q('R', X(270, 70), 120, 70, 70)
    q('R', X(0, 70), 300, 70, 70); q('Y', X(0, 70), 370, 70, 560); q('G', X(270, 70), 190, 70, 470); q('O', X(270, 70), 660, 70, 70); q('M', X(200, 70), 440, 70, 220); q('R', X(200, 70), 660, 70, 70)
    at('step', 0, 0, 1, 0, () => { q('K', X(200, 140), 730, 140, 770); q('O', X(70, 60), 440, 60, 220); q('G', X(70, 60), 660, 60, 70) });
    const V = (c, ...p) => g(c, P(p.map(([x, y]) => [f ? 1500 - x : x, y]))); V('G', [70, 930], [200, 830], [340, 930], [340, 1040], [200, 940], [70, 1040]); V('O', [70, 1040], [200, 940], [340, 1040], [340, 1110], [200, 1010], [70, 1110]); V('G', [70, 1110], [200, 1010], [340, 1110], [340, 1220], [200, 1120], [70, 1220]); ink(L([[X(200, 0), 730], [X(200, 0), 1500]]), W)
    q('R', X(0, 70), 930, 70, 110); q('Y', X(70, 70), 1360, 70, 140); q('M', X(270, 70), 1290, 70, 210); }
  for (const x of [340, 400, 1100, 1160]) ink(L([[x, 0], [x, 1500]]), MAIN); for (const x of [720, 780]) ink(L([[x, 0], [x, 1500]]), W + 2)
}),
scene('decofan', 'Deco Sunburst', () => {
  bg('U', W); const X = 750, Y = 1130, st = (a, b, q, c) => g(c, SEC(X, Y, 0, q, a, b))
  each(11, i => { const a = 180 + i * 180 / 11, b = a + 180 / 11, long = i % 2 === 1; st(a, b, 2200, long ? 'Y' : 'U'); if (!long) st(a, b, 950, 'O'); st(a, b, long ? 740 : 580, long ? 'R' : 'S') })
  bold(() => { each(5, i => st(180 + i * 36, 216 + i * 36, 410, i % 2 ? 'Y' : 'O')); st(180, 360, 250, 'R'); each(3, i => st(180 + i * 60, 240 + i * 60, 150, 'YOY'[i])) }, 4)
  const cl = (x, y, q) => bold(() => ['K', 'S', 'U'].forEach((c, i) => g(c, E(x, y, q * [1, .68, .36][i]))), 3)
  for (const f of [0, 1]) at('side', f ? 1500 : 0, 0, [f ? -1 : 1, 1], 0, () => { cl(60, 985, 185); cl(390, 1130, 180); cl(130, 1180, 230)
    bold(() => { each(5, i => g('OY'[i % 2], SEC(0, 0, 0, 330, i * 18, i * 18 + 18))); g('R', SEC(0, 0, 0, 170, 0, 90)); g('S', SEC(0, 0, 0, 95, 0, 90)) }, 3) })
  bold(() => g('U', Q(-20, 1130, 1540, 390)), 3); each(10, i => g('MK'[i % 2], Q(i * 150, 1130, 150, 76)))
  // a frieze of open fans, each on its stepped foot
  each(5, i => { const x = 150 + i * 300, slim = sh => sh.map(([o, ...v]) => [o, ...v.map((q, j) => j % 2 ? q : x + (q - x) * .77)]); bold(() => { each(5, k => g('OSYSO'[k], slim(SEC(x, 1440, 0, 190, 180 + k * 36, 216 + k * 36)))); g('R', slim(SEC(x, 1440, 0, 84, 180, 360))) }, 1) })
  g('G', Q(-20, 1440, 1540, 90)); each(5, i => g('M', Q(75 + i * 300, 1440, 150, 80)))
}),
scene('glassautumn', 'Falling Maple', () => {
  // the wind: long courses that rise to the right
  field(['KMK', 'MSM', 'SKS', 'KMS'], ['-20,-20 1520,-20', '-20,210 330,320 900,320 1520,170', '-20,830 420,838 940,762 1520,650', '-20,1130 440,1176 720,1162 870,1188 1010,1156 1200,1096 1520,960'], [[[520, 560], [1130, 1160]], [[230, 60], [1230, 1260]], [[150, 200], [1430, 1400]], [[500, 540], [1210, 1230]]])
  // Half a leaf, from the stalk to its point. A lobe is its turn from upright, its length and its half width, and has the same teeth on both sides of its rib
  const spot = (a, u, v) => { const s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180); return [u * s + v * c, -u * c + v * s] }, teeth = [[.58, 1], [.66, .56], [.82, .62], [.87, .3]]
  const lobe = (a, l, w) => [...teeth.map(([u, v], i) => [...spot(a, u * l, v * w), i ? 8 : -l * .05]), [...spot(a, l, 0), 8], ...teeth.toReversed().map(([u, v]) => [...spot(a, u * l, -v * w), 8])]
  const five = [[0, 0, 0], [...spot(150, 170, 0), 12], ...lobe(116, 400, 92), [...spot(90, 190, 0), -32], ...lobe(62, 660, 160), [...spot(30, 280, 0), -32], ...lobe(0, 800, 190).slice(0, 5)]
  const three = [[0, 0, 0], [...spot(150, 190, 0), 12], ...lobe(116, 430, 112), [...spot(88, 230, 0), -32], ...lobe(58, 640, 170), [...spot(29, 290, 0), -32], ...lobe(0, 800, 200).slice(0, 5)]
  const turn = l => l.slice(0, -1).reverse().map((p, i) => [p[0], p[1], l[l.length - 1 - i][2]])
  // a leaf: its left and right side can be narrower (sx), and it bends sideways by b. A lead runs to every point and to every hollow,
  // so each lobe has two halves in turning colors; a smaller leaf of light lies in the middle, and the fine veins end inside
  const maple = (x, y, k, a, [c1, c2, c3], stalk, v3, [sl, sr], b) => at('ahorn', x, y, k, a, () => bold(() => {
    const half = v3 ? three : five, to = f => ([u, v]) => [u * f * (f > 0 ? sr : sl) + b * (v / 800) ** 2, v], tip = [0, -800]
    const way = (l, f) => l.slice(1).map((p, i) => { const [c, d] = to(f)(l[i]), [e, h] = to(f)(p), s = p[2] * f * (l === half ? 1 : -1), n = Math.hypot(e - c, h - d); return `Q${(c + e) / 2 + (h - d) / n * -s} ${(d + h) / 2 + (e - c) / n * s} ${e} ${h}` }).join(' ')
    const back = [...turn(half)], sh = D('M0 0 ' + way(half, 1) + ' ' + way([half.at(-1), ...back], -1) + 'Z')
    r(v3 ? 'B' : 'G', T(stalk, [13, 14, 15, 19].map(v => v / k), 0, 1, false), IN)
    const rib = Array.from({ length: 13 }, (_, i) => to(1)([0, tip[1] * i / 12]))
    // the points and hollows along one side, and where the border between two halves goes on outside the leaf
    const rays = v3 ? [spot(29, 290, 0), spot(58, 640, 0), spot(88, 230, 0)] : [spot(30, 280, 0), spot(62, 660, 0), spot(90, 190, 0), spot(116, 400, 0)], out = rays.map(([u, v]) => [u * 9, v * 9])
    cut(c1, sh, () => {
      for (const f of [1, -1]) { const t = to(f), at0 = [0, 0], o = out.map(([u, v]) => [u * f, v])
        for (let i = 0; i <= rays.length; i++) { const from = i ? [t(rays[i - 1]), o[i - 1]] : [...rib.slice(1), [rib.at(-1)[0] * 1.5, -2400]], end = i < rays.length ? [o[i], t(rays[i])] : [[f * 200, 2600]]
          r((i % 2 ? f < 0 : f > 0) ? c1 : c2, P([at0, ...from, ...end]), IN) } }
      // the lowest lobes of a small leaf are halved like the others
      if (v3) for (const f of [1, -1]) { const [u, v] = spot(116, 430, 0); at('lowlobe', 0, 0, 1, 0, () => r(f < 0 ? c1 : c2, P([[0, 0], to(f)([u, v]), [u * 9 * f, v * 9], [f * 200, 2600]]), IN)) }
      // the leaf of light follows the outline: a soft pointed tongue along every rib, and back to the hollows between them
      const tongue = v3 ? [[0, 440, 120, 58], [58, 340, 92, 58]] : [[0, 480, 122, 56], [62, 390, 104, 56], [116, 235, 62, 60]], pit = v3 ? [[29, 150], [92, 104]] : [[30, 150], [90, 104], [148, 74]]
      const q = (f, p) => to(f)(p).join(' '), run = [`M${q(1, spot(0, 440 + (v3 ? 0 : 40), 0))}`]
      for (const f of [1, -1]) { const ts = f > 0 ? tongue : tongue.toReversed(), ps = f > 0 ? pit : pit.toReversed()
        const out1 = ([a, l, w]) => `Q${q(f, spot(a, l * .62, w))} `, in1 = ([a, l, w]) => `Q${q(f, spot(a, l * .62, -w))} `
        if (f > 0) ts.forEach((t, i) => { if (i) run.push(in1(t) + q(f, spot(t[0], t[1], 0))); run.push(out1(t) + q(f, spot(...ps[i], 0))) })
        else { run.push('L0 ' + (v3 ? 20 : 40)); run.push('L' + q(f, spot(...ps[0], 0))); ts.forEach((t, i) => { run.push(out1(t) + q(f, spot(t[0], t[1], 0))); if (i < ts.length - 1) run.push(in1(t) + q(f, spot(...ps[i + 1], 0))) }) } }
      // in the big leaf the leads cut it in halves, in the small ones it lies over them in one piece
      const light = () => at('heart', 0, 0, 1, 0, () => r(c3, D(run.join(' ') + 'Z'), IN)); if (!v3) light()
      for (const f of [1, -1]) rays.forEach(q => ink(L([[0, 0], to(f)(q)]), IN)); ink(O(rib), IN); if (v3) light()
      short(sh, () => { for (const f of [1, -1]) for (const [a, l, w] of v3 ? [[0, 800, 200], [58, 640, 170]] : [[0, 800, 190], [62, 660, 160]]) for (const g of a ? [1, -1] : [1]) ink(L([to(f)(spot(a, l * .66, 0)), to(f)(spot(a, l * .79, g * w * .5))]), 6) }, 24) })
  }, 5))
  maple(1190, 392, .44, 5, ['G', 'Y', 'O'], '0,-20 -8,60 6,130 40,200', 1, [1, .96], -40)
  maple(300, 428, .43, -33, ['Y', 'O', 'R'], '0,-20 10,90 0,190 -50,280', 1, [.95, 1.03], 40)
  maple(1300, 1412, .45, 20, ['O', 'R', 'Y'], '0,-20 10,80 0,160 -60,330', 1, [1, .9], -60)
  // winged keys hang in pairs from a twig that passes under the big leaf and comes out on the other side: round seeds at the joint, thin veined wings
  const key = (c, seed) => { const w = D('M56 -22 L246 -52 C330 -64 388 -32 376 14 C360 66 270 92 196 66 C140 46 100 28 58 24Z'); r(c, w, IN); short(w, () => { for (const t of ['92,-2 160,4 206,46', '136,-18 220,-6 272,50', '196,-32 290,-18 330,28']) lead(t, 6) }, 14); seed() }
  bold(() => at('twig', 0, 0, 1, 0, () => r('B', T('-60,1138 120,1172 330,1180 530,1164 720,1160 860,1190 950,1232 1006,1270', [22, 20, 19, 18, 17, 16, 14, 10], 0, 1, false), IN)), 4)
  for (const t of ['322,1196 338,1224 340,1270', '884,1212 898,1250 896,1300']) ink(O(t), 11)
  at('samara', 340, 1280, .68, 0, () => bold(() => { for (const [f, c] of [[-1, 'Y'], [1, 'O']]) at('seed', 0, 0, [f, 1], 0, () => at('wing', 0, 0, 1, 34, () => key(c, () => r('G', E(36, 0, 42, 36), IN)))) }, 5))
  const acorn = (f, c) => at('acorn', 896 + f * 11, 1308, [f * .52, .52], 0, () => at('key', 0, 0, 1, 52, () => bold(() => key(c, () => r('G', E(36, 0, 44, 38), IN)), 5)))
  acorn(1, 'O'); acorn(-1, 'Y')
  maple(770, 1010, 1.06, -12, ['R', 'O', 'Y'], '0,-20 0,100 -16,190 -40,262', 0, [1, 1], 20)
}),
scene('glasspeaks', 'Alpine Triptych', () => {
  // three lancets of true arcs in a wall of plain panes; one landscape runs behind all three
  const X0 = [48, 470, 1082], wide = [370, 560, 370], top = [590, 480, 590], arch = (x, w, y) => { const q = w * .8, a = Math.acos((q - w / 2) / q) * 180 / Math.PI, up = Array.from({ length: 13 }, (_, i) => pol(x + q, y, q, 180 + a * i / 12)), dn = Array.from({ length: 12 }, (_, i) => pol(x + w - q, y, q, 360 - a + a * (i + 1) / 12)); return P([[x, 1430], ...up, ...dn, [x + w, 1430]]) }
  const A = X0.map((x, i) => arch(x, wide[i], top[i]))
  for (const [x, w] of [[-10, 480], [470, 560], [1030, 486]]) g('E', Q(x, -10, w, 1530)); for (const x of [-10, 1030]) { g('E', Q(x, 420, 480, 500)); g('E', Q(x, 920, 480, 600)) }
  for (const x of [470, 1030]) ink(L([[x, -10], [x, 1510]]), W); for (const x of [233, 750, 1267]) ink(L([[x, 1430], [x, 1510]]), W); ink(L('750,0 750,300'), W)
  for (const x of [233, 1267]) { ink(L([[x, -10], [x, 330]]), W); for (const f of [0, 180]) ink(L([pol(x, 150, 90, f), [f ? (x < 750 ? -10 : 1030) : (x < 750 ? 470 : 1510), 150]]), W)
    bold(() => g('U', E(x, 150, 108)), 3); each(8, i => at('star', x, 150, 1, i * 45 + (x > 750 ? 0 : 22.5), () => r('Y', D('M0 0 C32 -27 62 -30 94 0 C62 30 32 27 0 0Z'), IN))); g('O', E(x, 150, 32), IN) }
  const all = A.flat(), poly = (c, t, w = W) => g(c, P(t), w)
  bold(() => A.forEach(a => g('K', a)), 5)
  within(all, () => {
    const rays = [-3, 25, 42, 87, 117, 147, 177, 207, 237, 267, 297, 327, 357]; each(12, i => g('KS'[i % 2], SEC(848, 442, 0, 1300, rays[i], rays[i + 1]))); g('Y', E(848, 442, 122), 12)
    // the lower peaks to both sides, each with a lit and a shaded face under snow
    poly('L', '-60,830 60,690 190,520 250,610 330,700 460,800 460,1000 -60,1000'); poly('U', '190,520 250,610 330,700 460,800 460,1000 230,1000 170,860 225,740 185,640'); poly('M', '190,520 100,638 128,668 152,636 176,690 196,650 230,700 252,642 272,635')
    lead('190,520 186,600 197,652', W)
    poly('L', '1040,900 1130,720 1200,620 1290,500 1340,590 1400,650 1520,760 1520,1000 1040,1000'); poly('U', '1290,500 1340,590 1400,650 1520,760 1520,1000 1330,1000 1270,850 1325,730 1282,630'); poly('M', '1290,500 1216,600 1232,646 1262,616 1284,682 1312,640 1344,690 1360,642 1378,628')
    lead('1290,500 1282,590 1312,640', W)
    // the great peak
    poly('L', '690,262 640,368 598,410 560,520 520,580 430,690 330,770 210,850 -40,960 -40,1100 1540,1100 1540,980 1300,900 1190,820 1085,748 960,640 900,560 826,500 780,410 735,360')
    poly('U', '690,262 735,360 780,410 826,500 900,560 960,640 1085,748 1190,820 1300,900 1540,980 1540,1100 800,1100 700,880 768,740 690,600 725,470')
    poly('M', '690,262 640,368 598,410 566,506 604,560 636,500 664,590 696,540 735,620 766,540 800,590 826,500 780,410 735,360'); lead('690,262 712,380 696,540', W)
    lead('604,560 560,760 420,960', W); lead('800,590 880,720 1010,960', W)
    // woods on the far shore, then the lake; the peak lies in it upside down, broken by long waves
    course('G', '-20,872 140,850 300,890 480,868 640,900 760,890 940,872 1120,900 1300,868 1520,890', 0, 900, ['120,800 110,1100', '560,800 575,1100', '940,800 930,1100', '1380,800 1390,1100'], W)
    // the lake holds the same peak upside down, half as deep: one outline, one snow line, cut across by three long waves
    const flip = t => t.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return [x, 930 + (930 - y) * .5] })
    const wave = (y, j) => Array.from({ length: 7 }, (_, i) => `${-60 + i * 270},${y + (i + j) % 2 * 14 - 7}`).join(' ')
    const ys = [950, 1050, 1298]; ys.forEach((y, j) => { side('KKU'[j], wave(y, j), 0, 700, W); const q = O(wave(y, j)); within([...q, ['L', 1560, 1600], ['L', -60, 1600], ['Z']], () => {
      if (j === 1) at('glow', 0, 0, 1, 0, () => g('Y', E(848, 1174, 122, 61)))
      poly('L', flip('690,262 640,368 598,410 560,520 520,580 430,690 330,770 210,850 210,1000 1190,1000 1190,820 1085,748 960,640 900,560 826,500 780,410 735,360'))
      poly('U', flip('690,262 735,360 780,410 826,500 900,560 960,640 1085,748 1190,820 1190,1000 760,1000 700,880 768,740 690,600 725,470'))
      poly('M', flip('690,262 640,368 598,410 566,506 604,560 636,500 664,590 696,540 735,620 766,540 800,590 826,500 780,410 735,360')); ink(O(flip('690,262 712,380 696,540')), W) }); ink(q, W) })
    const bank = O('-20,944 150,944 390,1060 540,1270 750,1350 950,1280 1110,1070 1340,944 1520,944'); const land = [...bank, ['L', 1520, 1500], ['L', -20, 1500], ['Z']]; g('G', land); within(land, () => { side('S', '660,900 540,1500', 3000, 0, W); side('G', '840,900 960,1500', 3000, 0, W) }); ink(bank, W)
  })
  // two firs to each side, on banks of snow that rise in front of their trunks, with boulders on the nearest one
  const fir = (x, y, h, n = 4) => bold(() => { const tw = Math.max(40, h * .08); r('B', Q(x - tw / 2, y - h * .26, tw, h * .26 + 30), IN); each(n, i => { const b = y - h * .2 - (n - 1 - i) * h * .54 / (n - 1), w = h * (.11 + .1 * i / (n - 1)), t = Math.max(b - h * .29, y - h), e = u => `${x + u * w}`
    r(i % 2 ? 'M' : 'G', D(`M${x} ${t} C${e(.2)} ${b - h * .16} ${e(.55)} ${b - h * .05} ${e(1)} ${b} Q${e(.8)} ${b + h * .034} ${e(.52)} ${b + h * .014} Q${e(.28)} ${b + h * .06} ${x} ${b + h * .03} Q${e(-.28)} ${b + h * .06} ${e(-.52)} ${b + h * .014} Q${e(-.8)} ${b + h * .034} ${e(-1)} ${b} C${e(-.55)} ${b - h * .05} ${e(-.2)} ${b - h * .16} ${x} ${t}Z`), IN) }) }, 3)
  const drift = (a, c, t) => within(a, () => bold(() => r(c, [...O(t), ['L', O(t).at(-1).at(-2), 1520], ['L', O(t)[0][1], 1520], ['Z']], W), 1))
  const stone = (t, face) => bold(() => { r('E', D(t), IN); lead(face) }, 3)
  drift(A[0], 'K', '20,925 140,912 260,922 440,934'); drift(A[0], 'S', '20,1110 140,1090 260,1100 440,1150'); fir(318, 1216, 236, 3); drift(A[0], 'Y', '20,1262 150,1274 260,1246 352,1210 440,1220'); fir(178, 1372, 560); drift(A[0], 'S', '20,1352 196,1360 330,1380 440,1350')
  drift(A[2], 'K', '1060,936 1200,925 1340,912 1480,925'); drift(A[2], 'S', '1060,1160 1200,1130 1340,1096 1480,1100'); fir(1182, 1222, 236, 3); drift(A[2], 'Y', '1060,1226 1144,1214 1240,1252 1360,1304 1480,1300'); fir(1322, 1372, 530); drift(A[2], 'S', '1060,1360 1180,1380 1310,1360 1480,1352')
  within(A[0], () => stone('M250 1450 C244 1396 268 1352 314 1346 C366 1342 416 1378 430 1450Z', '314,1346 328,1392 306,1450'))
  within(A[2], () => stone('M1066 1450 C1080 1388 1130 1350 1176 1348 C1220 1350 1246 1388 1250 1450Z', '1176,1348 1160,1394 1184,1450'))
  A.forEach(a => ink(a, MAIN + 4))
}),
scene('glasswave', 'The Glass Sea', () => {
  // the low sun on the right, its rays, and the far sea in long waves
  fan(1230, 900, [150, 1050, 1900], [16, 16], ['YSO', 'SOY'], 8); g('R', E(1230, 900, 150), 12)
  ;[['U', '500,900 760,900 1000,900 1540,900'], ['K', '500,980 760,972 980,996 1200,972 1380,992 1540,976'], ['M', '500,1060 800,1070 1010,1048 1230,1080 1400,1056 1540,1070'], ['K', '500,1150 820,1140 1060,1164 1280,1138 1540,1156']].forEach(([c, t], i) => course(c, t, 0, i === 3 ? 230 : 130, [['1010,860 1030,1020'], ['1330,920 1310,1100'], ['980,1000 1010,1200', '1440,1000 1450,1200'], []][i], W))
  // the wave: long bands of water sweep from the foot along the inside of the barrel up to the lip; each of them is cut into panes
  at('breaker', 0, 0, 1, 0, () => {
    const pts = t => t.split(' ').map(q => q.split(',').map(Number)), bands = ['1170,1266 1000,1190 830,1070 700,900 660,720 720,560 850,450 1010,410 1190,470', '1060,1350 880,1230 720,1090 600,910 556,710 626,530 780,396 970,340 1200,410', '850,1370 700,1230 570,1080 476,900 452,710 524,510 690,340 920,270 1200,380', '600,1370 480,1210 392,1050 342,880 352,700 440,500 600,330 900,230 1200,340'].map(pts)
    const back = '-30,1010! 110,880 240,690 390,476 540,336 740,250 950,240 1110,304 1200,440!', body = B(back + ' ' + bands[0].slice(0, -1).toReversed().map(p => p.join()).join(' ') + ' 1170,1360! -30,1360!')
    bold(() => cut('U', body, () => {
      side('L', '420,420 300,600 240,760 236,900 290,1060 420,1240 560,1400', -900, 0); side('K', '300,600 190,770 136,900 160,1040 250,1200 380,1400', -900, 0); at('backwater', 0, 0, 1, 0, () => side('M', '200,720 80,920 40,1020 56,1120 120,1240 200,1400', -900, 0))
      ;[['KMK', [0, .3, .56, 1]], ['GUGU', [0, .2, .42, .62, 1]], ['KMK', [0, .33, .58, 1]]].forEach(([cs, us], b) => us.slice(1).forEach((u1, i) => { const u0 = us[i], edge = c => Array.from({ length: 13 }, (_, k) => along(c, u0 + (u1 - u0) * k / 12).p); r(cs[i], P([...edge(bands[b]), ...edge(bands[b + 1]).reverse()]), IN) }))
    }), 6)
    // the foam grows out of the bands: it is drawn out along the crest, and falls from the lip in fingers of different length
    const foam = B('430,420! 540,320 740,234 950,224 1120,288 1232,390 1296,500 1290,600 1240,640 1212,604 1226,540 1178,462! 1172,556 1144,610 1098,596 1102,530 1064,438! 1050,508 1020,544 978,520 976,466 946,404! 934,452 898,474 862,446 862,404 842,374! 822,410 784,414 760,386 744,356! 716,384 676,380 652,362! 560,386')
    bold(() => cut('M', foam, () => { for (const [c, t] of [['L', '1178,462 1150,398 1080,330 960,270 880,200'], ['M', '1064,438 1030,380 950,330 840,290 740,200'], ['L', '946,404 910,360 840,326 740,300 620,240'], ['M', '842,374 800,340 740,326 660,318 540,290']]) { const q = O(t); r(c, [...q, ['L', 300, 100], ['L', 300, 800], ['L', q[0][1], 800], ['Z']], IN) } }), 6)
    bold(() => { r('M', E(1436, 636, 30), IN); r('L', E(1300, 686, 24), IN); r('L', E(1372, 470, 28), IN) }, 3)
  })
  const drop = (x, y, q, a) => at('drop', x, y, q / 30, a, () => r('K', D('M66 0 C36 -10 22 -30 -4 -30 C-24 -30 -34 -14 -34 0 C-34 14 -24 30 -4 30 C22 30 36 10 66 0Z'), IN))
  bold(() => { drop(1254, 190, 32, 125); drop(1410, 290, 28, 140); drop(1424, 96, 24, 128); drop(900, 795, 25, 262); drop(975, 682, 24, 262) }, 3)
  // two near swells with cusped crests
  const row = (c, c2, x, y, steps, a) => bold(() => { let t = `M${x} ${y}`, u = x; const tops = []; let p = y; for (const [q, d] of steps) { const k = a * q / 340; t += ` C${u + q * .16} ${p + k * 1.1} ${u + q * .62} ${y + d + k * 1.2} ${u + q} ${y + d}`; u += q; p = y + d; tops.push([u, p]) }
    cut(c, D(t + ` L${u} ${y + 250} L${x} ${y + 250}Z`), () => tops.slice(0, -1).forEach(([v, p], i) => side(i % 2 ? c : c2, `${v},${p - 200} ${v},${p}! ${v - 36},${p + 90} ${v - 24},${p + 400}`, steps[i + 1][0] + 20, 0, W)), W) }, 5)
  // no two swells are alike, and the highest one breaks before the foot of the great wave
  at('swell', 0, 0, 1, 0, () => { row('U', 'M', -120, 1200, [[250, -30], [440, -76], [300, 20], [430, -30], [270, 10], [340, 0]], 84); row('K', 'U', -240, 1350, [[430, -20], [300, 30], [480, -30], [260, 24], [400, -16], [400, 0]], 80) })
}),
scene('glasscat', 'Cat in the Bay Window', () => {
  bg('S', W)
  // the bay: a wide window in the middle, one on each side that turns towards us
  const sash = (p, cs, cols, rows2) => { const at2 = (u, v) => { const a = [p[0][0] + (p[1][0] - p[0][0]) * u, p[0][1] + (p[1][1] - p[0][1]) * u], b = [p[3][0] + (p[2][0] - p[3][0]) * u, p[3][1] + (p[2][1] - p[3][1]) * u]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v] }; bold(() => each(rows2.length - 1, j => each(cols, i => g(cs[(i + j) % cs.length], P([at2(i / cols, rows2[j]), at2((i + 1) / cols, rows2[j]), at2((i + 1) / cols, rows2[j + 1]), at2(i / cols, rows2[j + 1])])))), 3) }
  for (const f of [0, 1]) at('side', f ? 1500 : 0, 0, [f ? -1 : 1, 1], 0, () => sash([[60, -60], [330, 60], [330, 1070], [60, 1180]], 'KM', 1, [0, .27, .51, .75, 1])); sash([[385, 60], [1115, 60], [1115, 1070], [385, 1070]], 'YKM', 3, [0, .25, .5, .75, 1])
  g('L', P([[330, 1130], [1170, 1130], [1500, 1270], [1540, 1270], [1540, 1356], [-40, 1356], [-40, 1270], [0, 1270]])); bold(() => g('R', Q(-20, 1356, 1540, 180)), 2); each(5, i => { const x = 150 + i * 300; g('Y', P([[x - 150, 1430], [x, 1362], [x + 150, 1430], [x, 1498]])) })
  for (const f of [0, 1]) at('drape', f ? 1500 : 0, 0, [f ? -1 : 1, 1], 0, () => bold(() => { const c = D('M-20 -20 L300 -20 C290 260 220 520 100 720 C130 900 150 1080 160 1270 L-20 1270Z'); cut('R', c, () => { r('P', D('M-20 -20 L205 -20 C205 260 150 520 70 720 C92 900 104 1080 108 1300 L-20 1300Z'), IN); r('R', D('M-20 -20 L105 -20 C110 260 90 520 36 720 C48 900 54 1080 56 1300 L-20 1300Z'), IN) }); r('Y', D('M-20 690 C40 720 90 712 128 680 L142 744 C100 780 40 788 -20 764Z'), IN) }, 3))
  // the cat sits half turned to the right: chest and forelegs to the left, back and haunch to the right, the head tilted
  const M = (c, t) => both(c, D(t)), one = (c, t) => r(c, D(t), IN)
  // the tail comes out of the rump, lies over the edge of the sill and hangs down in front of it
  { const way = '1030,1176 1130,1210 1204,1252 1250,1326 1240,1406 1176,1450', tw = [64, 60, 51, 44, 36, 27]; bold(() => cut('O', T(way, tw), () => each(5, i => r('B', T(way, [60, 60], .24 + Math.min(i, 3) * .18, .325 + Math.min(i, 3) * .18, false), IN))), 5) }
  bold(() => {
    const body = D('M600 520 C566 630 540 720 552 824 C562 906 584 980 584 1060 C584 1140 574 1200 574 1262 L1040 1284 C1110 1270 1136 1200 1128 1120 C1164 1030 1146 880 1076 772 C1024 694 950 650 900 520Z')
    cut('O', body, () => { // stripes that run from the spine round the flank and thin out towards the belly
      one('B', 'M1040 600 L1090 712 C980 706 914 730 874 778 C880 716 930 650 1040 600Z'); one('B', 'M1180 792 C1000 788 920 826 884 896 C950 866 1050 862 1180 884Z'); one('B', 'M1200 930 C1030 900 940 926 900 992 C960 966 1080 966 1200 1004Z')
      one('B', 'M520 730 C566 734 600 754 622 794 C590 790 560 792 520 806Z'); one('B', 'M520 850 C576 846 610 864 634 902 C600 902 566 910 530 926Z') })
    // the haunch: a round thigh over the long hind paw
    const thigh = D('M826 1262 C796 1120 880 1006 1000 1000 C1100 1000 1154 1070 1152 1160 C1150 1230 1100 1280 1040 1284 L900 1284Z')
    cut('O', thigh, () => { one('B', 'M1160 1040 C1090 1040 1020 1050 976 1108 C1040 1096 1100 1100 1160 1118Z'); one('B', 'M1160 1158 C1100 1146 1040 1150 1000 1194 C1050 1192 1100 1198 1150 1222Z') })
    one('S', 'M846 1268 C850 1232 890 1218 944 1222 C1010 1226 1066 1248 1070 1276 C1070 1298 1050 1306 1020 1306 L886 1306 C858 1304 844 1290 846 1268Z')
    // the far foreleg, then the near one, that starts at the shoulder; both end in round paws
    const far = D('M553 803 C574 793 596 791 624 794 C650 850 680 880 712 890 L712 1262 L574 1262 C574 1200 584 1140 584 1060 C584 980 562 906 552 824Z'); cut('O', far, () => { at('stripe', 0, 0, 1, 0, () => one('B', 'M520 866 C576 860 616 878 646 918 C610 916 570 924 530 940Z')); one('B', 'M560 1012 C620 1038 670 1034 730 1006 L730 1052 C670 1078 620 1080 560 1058Z'); one('B', 'M560 1108 C620 1130 670 1128 730 1102 L730 1146 C670 1170 620 1172 560 1152Z') })
    const near = D('M694 900 C740 860 800 790 872 742 C880 860 868 960 850 1060 C842 1130 846 1200 850 1262 L704 1262 C704 1150 700 1020 694 900Z'); cut('O', near, () => { one('B', 'M680 1000 C750 1032 810 1026 880 990 L880 1040 C810 1074 750 1080 680 1050Z'); one('B', 'M680 1106 C750 1134 810 1130 870 1100 L870 1146 C810 1176 750 1180 680 1154Z') })
    // the white bib
    one('S', 'M612 560 L888 560 C900 660 884 740 836 806 C808 846 780 880 752 938 C734 906 722 896 700 884 C694 914 686 930 672 950 C628 880 596 740 612 560Z')
    one('S', 'M560 1262 C556 1224 588 1204 636 1206 C686 1208 710 1228 710 1262 C710 1296 684 1312 634 1312 C586 1312 562 1296 560 1262Z')
    one('S', 'M696 1268 C694 1226 726 1206 776 1206 C828 1206 860 1228 862 1266 C862 1302 832 1320 778 1320 C724 1320 698 1304 696 1268Z')
  }, 5); for (const t of ['612,1262 608,1284 612,1308', '660,1262 662,1284 658,1308', '752,1266 748,1290 752,1316', '806,1266 808,1290 804,1316', '892,1264 884,1284 888,1302', '936,1266 930,1286 934,1302']) lead(t, 5)
  at('head', 742, 470, 1, -7, () => at('head', -750, -470, 1, 0, () => {
  bold(() => {
    const X = 750, head = D('M750 238 C800 238 830 246 856 262 L960 130 C990 200 1000 270 1000 330 C1012 390 1012 460 980 520 C930 600 850 630 750 630 C650 630 570 600 520 520 C488 460 488 390 500 330 C500 270 510 200 540 130 L644 262 C670 246 700 238 750 238Z')
    cut('O', head, () => { r('B', D('M716 200 L784 200 C782 270 772 320 750 360 C728 320 718 270 716 200Z'), IN); M('B', 'M812 200 L870 200 L862 262 C850 296 836 314 818 328 C818 296 816 250 812 200Z'); M('B', 'M1040 372 C1000 370 968 378 936 396 C968 410 1004 416 1040 416Z'); M('B', 'M1040 434 C990 430 950 438 912 458 C946 472 990 480 1040 482Z') })
    M('P', 'M948 180 C964 230 966 280 958 322 C936 300 912 284 886 272Z')
  }, 5)
  for (const f of [1, -1]) { r('Y', E(750 + f * 104, 396, 56, 46), IN); ink(E(750 + f * 104, 396, 15, 29), 2, true) }
  at('chin', 0, 0, 1, 0, () => r('S', E(750, 562, 58, 46), IN))
  r('S', D('M750 470 C790 452 850 470 850 520 C850 572 790 584 750 556 C710 584 650 572 650 520 C650 470 710 452 750 470Z'), IN); r('P', D('M706 462 C730 446 770 446 794 462 C790 486 770 500 750 512 C730 500 710 486 706 462Z'), IN); ink(L('750,512 750,556'), 5)
  for (const f of [1, -1]) for (const [y, v] of [[512, 498], [540, 560]]) ink(O(`${750 + f * 130},${y} ${750 + f * 210},${(y + v) / 2 - 6} ${750 + f * 316},${v}`), 5)
  }))
}),
scene('gothictulips', 'Gothic Tulip Arch', () => {
  each(3, j => each(2, i => g('UK'[(i + j) % 2], Q(i * 750, j * 400 - 20, 760, 420)))); g('U', Q(-10, 1180, 1520, 340))
  // the wall round the arch: two blues that take turns
  at('wall', 0, 0, 1, 0, () => { for (const f of [0, 1]) { g('KU'[f], P([[f * 1500, 0], [750, 400], [f * 1500, 400]])); each(6, j => g('UK'[(j + f) % 2], Q(f * 750, 380 + j * 190, 750, j < 5 ? 190 : 200))) } })
  function arcs(x, y, q, a, b) { return Array.from({ length: 24 }, (_, i) => ['L', ...pol(x, y, q, a + (b - a) * (i + 1) / 24)]) }
  const arch = q => { const a = q - 1240, X0 = 130 - a; return [['M', X0, 1520], ['L', X0, 1130], ...arcs(1370, 1130, q, 180, 180 + Math.acos(620 / q) * 180 / Math.PI), ...arcs(130, 1130, q, 360 - Math.acos(620 / q) * 180 / Math.PI, 360), ['L', 1370 + a, 1520], ['Z']] }, O1 = arch(1240), I = arch(1130); bold(() => g('S', O1), 4)
  within(O1, () => { within(Q(0, -100, 750, 1700), () => { each(4, i => g('SO'[i % 2], SEC(1370, 1130, 1100, 1260, 180 + i * 17, 197 + i * 17))) }); within(Q(750, -100, 750, 1700), () => each(4, i => g('SO'[i % 2], SEC(130, 1130, 1100, 1260, 343 - i * 17, 360 - i * 17)))); for (const x of [120, 1230]) { g('O', Q(x, 1130, 160, 200)); g('S', Q(x, 1330, 160, 200)) } }); ink(O1, W)
  bold(() => g('K', I), 3)
  // the first fan lies hidden under the panes; it only keeps the ids of what follows
  within(I, () => { fan(750, 1560, [0, 620, 1700], [20, 20], ['UK', 'KU'], 9); at('light', 0, 0, 1, 0, () => { fan(750, 1560, [0, 620], [10], ['KU'], 0); fan(750, 1560, [620, 1700], [20], ['UK'], 0) }) })
  bold(() => { r('G', T('750,700 756,1000 750,1420', [17, 17, 20], 0, 1, false), IN); r('G', T('508,1080 534,1250 650,1430', [16, 16, 19], 0, 1, false), IN); r('G', T('1012,1040 976,1240 850,1430', [16, 16, 19], 0, 1, false), IN) }, 4)
  // long broad leaves that clasp the stems; the left one is bent over
  at('blade', 0, 0, 1, 0, () => { const long = (c, c2, t, mid) => bold(() => cut(c, B(t), () => side(c2, mid, 900, 0)), 4)
    long('M', 'G', '830,1420! 880,1300 990,1210 1100,1110 1204,930! 1212,1090 1140,1260 1040,1350 990,1420!', '1204,930 1130,1160 1000,1300 900,1420')
    bold(() => { r('G', D('M690 1420 C630 1290 520 1180 400 1176 C350 1174 314 1190 298 1220 L376 1262 C440 1262 510 1330 540 1420Z'), IN); r('M', D('M298 1220 C276 1256 268 1290 276 1330 C310 1306 346 1286 376 1262Z'), IN) }, 4)
    long('M', 'G', '566,1420! 580,1290 612,1170 670,1040 700,880! 740,1000 748,1150 726,1290 712,1420!', '700,880 694,1080 650,1260 640,1420')
    long('M', 'G', '694,1420! 712,1260 756,1090 800,950 846,820! 868,950 874,1130 852,1290 836,1420!', '846,820 836,1040 780,1260 760,1420') })
  // the soil: two rows of clods in two browns
  within(I, () => { const xs = [[100, 100], [330, 300], [560, 550], [757, 757], [940, 950], [1170, 1200], [1400, 1400]], sod = t => [...O(t), ['L', 1400, 1600], ['L', 100, 1600], ['Z']]
    at('soil', 0, 0, 1, 0, () => ['100,1400 420,1335 750,1365 1080,1335 1400,1400', '100,1460 420,1425 750,1445 1080,1425 1400,1460'].forEach((t, j) => { bold(() => cut('B', sod(t), () => xs.slice(1).forEach(([u, v], i) => r('BO'[(i + j) % 2], P([[xs[i][0], 1200], [u, 1200], [v, 1600], [xs[i][1], 1600]]), W))), j ? 0 : 2) })) }); ink(I, W + 4)
  // the middle one stands closed; the outer ones lean away and let a petal fall open, one more than the other
  const side1 = (x, y, k, a, open) => at('tulip', x, y, [k * open, k], a, () => bold(() => { r('P', B('-30,120! -80,20 -60,-90 -20,-190! 40,-120 80,-20 40,120!'), IN); r('P', B('30,120! 40,0 80,-110 132,-160! 160,-80 150,40 60,140!'), IN); cut('R', B('0,165! -96,152 -146,70 -140,-20 -156,-80 -192,-108! -150,-136 -100,-120 -62,-60 -20,60!'), () => side('P', '0,165 -90,60 -110,-60 -220,-140', -400, 300)); cut('R', B('0,165! 90,160 150,90 156,-10 130,-110! 60,-60 -20,10 -56,80!'), () => side('O', '0,165 60,60 130,-120', 600, 0)) }, 5))
  side1(508, 990, .88, -6, 1);   // the right one is still a bud
  at('bud', 1022, 946, .84, 10, () => bold(() => { r('P', B('-20,150! -120,110 -120,-10 -60,-110 14,-196! 60,-90 40,60'), IN); r('O', B('20,150! 124,110 128,0 104,-70 66,-150! 10,-80 -20,40'), IN); r('R', B('0,166! -76,110 -78,10 -46,-60 6,-120! 56,-50 78,20 72,110'), IN) }, 5))
  at('tulip3', 750, 610, 1.16, 0, () => bold(() => { r('O', B('-20,120! -90,20 -84,-90 -52,-180! 0,-130 52,-180! 84,-90 90,20 20,120!'), IN); for (const f of [1, -1]) cut('R', B(`0,165! ${f * 100},150 ${f * 150},60 ${f * 146},-60 ${f * 146},-160! ${f * 70},-90 ${f * 20},20 0,165!`), () => side('P', `0,165 ${f * 110},60 ${f * 150},-180`, f * 600, 0)); r('O', B('0,-92! -66,-20 -74,70 0,168! 74,70 66,-20'), IN) }, 5))
}),
scene('glasspoppies', 'Poppies in Glass', () => {
  // a round-headed light with a border of blocks; the ground in quiet courses
  const top = (q, y) => [['M', 750 - q, 1520], ['L', 750 - q, y], ...D(`M${750 - q} ${y} C${750 - q} ${y - q * .5523} ${750 - q * .5523} ${y - q} 750 ${y - q} C${750 + q * .5523} ${y - q} ${750 + q} ${y - q * .5523} ${750 + q} ${y}`).slice(1), ['L', 750 + q, 1520], ['Z']], rim = top(715, 750), light = top(620, 750)
  for (const f of [0, 1]) g('UK'[f], P([[750, -10], [f * 1510 - 5, -10], [f * 1510 - 5, 1510], [750, 1510]])); at('corner', 0, 0, 1, 0, () => { for (const f of [0, 1]) g('KU'[f], P([[f * 1520 - 10, -10], [f * 960 + 270, 270], [f * 960 + 270, 1510], [f * 1520 - 10, 1510]])) }); for (const f of [1, -1]) lead(`${750 + f * 480},270 ${750 + f * 760},-10`, W)
  g('S', rim); within(rim, () => { each(10, i => g('OS'[i % 2], SEC(750, 750, 500, 800, 180 + i * 18, 198 + i * 18))); for (const x of [10, 1300]) each(4, i => g('OS'[i % 2], Q(x, 750 + i * 195, 190, 195))) }); ink(rim, W)
  bold(() => g('K', light), 3); within(light, () => { field(['LKL', 'KLK', 'LKL', 'KLK'], ['0,100 1500,100', '0,420 700,360 1500,440', '0,680 700,800 1500,760', '0,1150 700,1110 1500,1180'], [[[400, 300], [1000, 1010]], [[300, 280]], [[280, 330], [1020, 1006]], [[330, 350], [1006, 1002]]])
    at('pane', 0, 0, 1, 0, () => { const up = O('0,420 700,360 1500,440'), low = O('0,680 700,800 1500,760'); within([...up, ['L', ...low.at(-1).slice(-2)], ...back(low), ['Z']], () => side('K', '1010,360 1016,600 1020,800', 900, 0, W)); ink(up, W); ink(low, W) }) }); ink(light, W)
  const stem = (t, w = 17) => r('G', T(t, [w, w, w + 3], 0, 1, false), IN), petal = (c, t, draw) => cut(c, B(t), draw)
  // a poppy leaf: pointed lobes in pairs on a bent rib, a lead to the point of each
  const lobes = '0,.05! .1,.08 .2,.24 .35,.38! .36,.2 .42,.13 .5,.33 .68,.42! .68,.2 .76,.1 .88,.1 1,0!'.split(' ').map(q => [...q.replace('!', '').split(',').map(Number), q.endsWith('!')])
  const blade = (x, y, a, l, wide, b, c, c2) => at('blade', x, y, 1, a, () => { const f = (u, v) => [u * l - v * b * l * u * 1.6, v * l * wide + b * l * u * u]
    const half = s => B([...lobes.map(([u, v, k]) => Object.assign(f(u, s * v), k ? { corner: true } : {})), ...Array.from({ length: 9 }, (_, i) => f(.9 - i / 10, 0)), Object.assign(f(0, 0), { corner: true })])
    bold(() => { for (const s of [1, -1]) { const sh = half(s); r(s > 0 ? c : c2, sh, IN); short(sh, () => { for (const [i, r0] of [[3, .1], [7, .42]]) ink(L([f(r0 + .06, s * .03), f(lobes[i][0], s * lobes[i][1])]), 6) }, 22) } }, 5) })
  ink(O('424,1392 456,1412 492,1462'), 14); blade(428, 1396, 212, 330, .58, .1, 'G', 'M'); blade(946, 1424, -58, 272, .56, .08, 'M', 'G')
  // a ripe capsule, a nodding bud, and the stalks
  bold(() => { stem('1212,740 1246,920 1246,1160 1190,1540'); stem('316,946 304,846 376,800 440,890 472,1160 490,1540'); stem('956,1080 940,1250 930,1540'); stem('690,740 676,1080 745,1540', 20) }, 4)
  // leaves at the foot, before the stalks
  at('foot', 0, 0, 1, 0, () => { blade(720, 1536, -118, 372, .5, .06, 'G', 'M'); blade(772, 1540, -66, 330, .56, -.1, 'M', 'G'); blade(1200, 1540, -110, 208, .6, .06, 'G', 'M') })
  at('pod', 2, 172, 1, 0, () => bold(() => { const pod = D('M1148 420 C1112 480 1124 560 1186 590 L1234 590 C1296 560 1308 480 1272 420Z'); cut('M', pod, () => { r('G', D('M1186 400 C1168 480 1176 560 1196 600 L1224 600 C1244 560 1252 480 1234 400Z'), IN) }); r('S', B('1120,398! 1150,366 1210,352 1270,366 1300,398! 1284,428 1254,420 1234,440 1210,424 1186,440 1166,420 1136,428'), IN) }, 4))
  at('bud', -16, 100, 1, 0, () => bold(() => { r('R', D('M332 846 C300 900 296 1010 334 1064 C366 1010 364 900 332 846Z'), IN); r('G', D('M326 832 C262 850 226 930 246 1004 C258 1044 292 1060 322 1058 C290 990 296 900 332 846Z'), IN); r('M', D('M334 832 C398 846 436 920 420 996 C410 1040 376 1062 344 1060 C374 990 366 900 332 846Z'), IN) }, 5))
  // from the side: two petals behind, one on each side, one in front
  at('side', 978, 980, .82, 12, () => bold(() => {
    petal('P', '-100,-40! -140,-170 -84,-236 -20,-210 30,-246 100,-222 150,-160 110,-40!', () => lead('10,-20 20,-260'))
    petal('R', '10,116! -110,84 -200,-10 -226,-120 -186,-176 -130,-150 -80,-70 -20,40!', () => lead('0,100 -120,-10 -210,-160')); petal('R', '-10,116! 110,86 190,10 232,-84 206,-150 152,-140 100,-70 30,40!', () => lead('0,100 120,0 226,-130'))
    petal('O', '0,120! -90,70 -142,-30 -120,-106 -60,-92 -10,-130 60,-98 124,-116 150,-30 90,74', () => { lead('-20,100 -50,-20 -56,-120'); lead('20,100 56,-10 60,-120'); r('M', B('-66,140 -54,60 0,40 54,60 66,140'), IN) })
    r('G', D('M-40 112 C-20 100 20 100 40 112 C36 140 20 154 0 154 C-20 154 -36 140 -40 112Z'), IN) }, 5))
  // the open flower, a little turned: one petal behind, one on each side, and the front one with its edge rolled over
  at('open', 690, 518, .91, -6, () => { bold(() => {
    const dark = B('-150,30 -110,-60 -20,-90 80,-78 150,-10 140,90 60,140 -60,142 -130,100')
    petal('O', '-70,40! -170,-60 -262,-160 -274,-262 -216,-318 -150,-308 -100,-352 -20,-362 34,-326 96,-356 172,-334 206,-282 268,-250 270,-160 190,-60 70,40!', () => { lead('-60,0 -120,-150 -220,-330'); lead('-6,0 -20,-170 30,-340'); lead('50,0 120,-150 210,-300') })
    petal('R', '-10,70! -110,-50 -220,-130 -310,-136 -372,-76 -358,-10 -398,56 -370,134 -300,160 -256,212 -170,214 -60,160!', () => { lead('0,40 -200,-20 -380,-20'); lead('0,60 -160,80 -300,170') })
    petal('R', '10,70! 120,-40 226,-136 320,-116 364,-44 350,28 386,92 344,170 272,184 228,232 150,222 60,160!', () => { lead('0,40 200,-10 370,10'); lead('0,60 170,90 290,190') })
    petal('P', '-104,60! -190,120 -248,210 -226,296 -164,318 -118,368 -40,352 12,390 90,356 136,370 204,322 242,240 204,140 104,60! 0,40', () => { lead('-30,60 -90,180 -130,300'); lead('30,60 60,180 70,300'); side('O', '-300,190 -236,222 -150,238 -96,286 -20,270 30,306 104,276 150,290 210,232 300,200', 0, 500) })
    r('U', dark, IN); r('G', E(0, 34, 66, 50), IN)
  }, 6); each(8, i => { const a = (10 + i * 45) * Math.PI / 180, u = Math.cos(a), v = Math.sin(a); ink(L([[u * 14, 34 + v * 11], [u * 44, 34 + v * 32]]), 6) }); each(18, i => { const a = i * 20 * Math.PI / 180, q = i % 2 ? 1 : 1.2; dot(90 * q * Math.cos(a), 34 + 70 * q * Math.sin(a), 7) }) })
}),
scene('glassowl', 'Night Owl Window', () => {
  const rays = [12, 46, 60, 89, 122, 140.5, 166, 192, 217.7, 243.4, 269, 295, 320.6, 346, 372]; each(14, i => g('ULKULKULKULKUL'[i], SEC(750, 560, 470, 1700, rays[i], rays[i + 1]))); bold(() => g('Y', E(750, 560, 470)), 3); within(E(750, 560, 470), () => side('S', '250,700 700,560 1300,640', 0, 900, W)); ink(E(750, 560, 470), W)
  // the feathers of the breast, laid in rows from the bottom up; three colors, so that no two alike touch
  const plumes = (x, y, w, h, size, long) => { const step = size * .9 * long; for (let j = Math.ceil(h / step) + 1; j >= 0; j--) for (let i = -1; i <= w / size + 1; i++) { const u = x + i * size + (j % 2) * size / 2, v = y + j * step, tip = v + size * .62 * long; r('SYM'[(i - Math.floor(j / 2) - j + 30) % 3], [['M', u, v - step], ['L', u + size, v - step], ['L', u + size, v], ['C', u + size, tip, u, tip, u, v], ['Z']]) } }
  const M = (c, t, w = IN) => { const b = B(t); r(c, b, w); r(c, F(b), w) }
  at('tail', 750, 0, 1, 0, () => bold(() => { M('B', '10,1030! 20,1330 60,1420 110,1380 110,1030!'); r('O', B('-45,1030! -48,1360 0,1460 48,1360 45,1030!'), IN) }, 5))
  bold(() => { ink(O('1160,1230 1240,1080 1330,1010'), 16); ink(O('300,1250 220,1100 130,1040'), 16) }, 4)
  bold(() => { cut('B', B('-20,1270! 200,1190 500,1195 800,1220 1100,1180 1520,1080! 1520,1200! 1120,1300 800,1330 480,1300 220,1310 -20,1390!'), () => { side('S', '-20,1330 240,1240 520,1260 820,1270 1110,1240 1520,1140', 0, 900); lead('330,1150 370,1350'); lead('1190,1100 1230,1330') }); }, 4)
  bold(() => { leaf(1330, 1010, -35, 190, 100, 'G', 'M', 10); leaf(1265, 1060, -110, 180, 95, 'M', 'G', -10); leaf(130, 1040, -160, 0 + 170, 95, 'G', 'M', 10); leaf(200, 1085, -85, 190, 100, 'M', 'G', -10); leaf(260, 1290, 110, 200, 105, 'G', 'M', 10); leaf(1250, 1240, 70, 200, 105, 'M', 'G', 10) }, 3)
  at('owl', 750, 0, 1, 0, () => {
    // two feet that grip the branch: three toes in front, each with a black claw
    for (const f of [1, -1]) at('foot', f * 88, 1196, [f, 1], 0, () => { const toes = ['-4,-6 -34,24 -46,56', '0,-6 2,34 0,66', '4,-6 36,24 50,56']
      for (const [x, y, a] of [[-50, 70, 104], [0, 82, 92], [55, 70, 78]]) at('claw', x, y, 1, a, () => ink(D('M-16 -13 C4 -14 22 -8 32 6 C16 6 0 14 -16 13Z'), 3, true))
      oneGA('O', [E(0, -4, 34, 24), ...toes.map(t => T(t, [17, 19, 17], 0, 1, true))], 8)
      // feathered trousers that come out from under the breast and narrow to the foot
      const leg = B('-78,-210! 44,-210! 60,-150 62,-70 44,2! 24,-8 16,12! 4,-2 -8,14! -18,-4 -34,6! -50,-60 -72,-130'); bold(() => r('B', leg, IN), 4); short(leg, () => { for (const t of ['-34,-110 -26,-70', '4,-120 4,-76', '-14,-64 -12,-28', '18,-66 12,-30', '34,-116 30,-84']) lead(t, 5) }, 10) })
    bold(() => {
      const body = B('-190,560! -265,720 -285,900 -250,1000 -200,1064 -110,1112 0,1128 110,1112 200,1064 250,1000 285,900 265,720 190,560!'); cut('S', body, () => { r('S', body, IN); plumes(-260, 640, 540, 560, 128, 1.05) })
      for (const f of [1, -1]) { const X = t => t.replace(/(-?\d+),/g, (_, a) => a * f + ','), wing = B(X('176,570! 270,650 325,790 325,950 270,1110 196,1244! 146,1196 168,1084 184,970 184,850 166,720')); cut('B', wing, () => { side('O', X('100,900 210,870 350,900'), 0, -900); side('B', X('100,740 220,720 340,750'), 0, -900); r('L', B(X('150,872! 150,1000 120,1260! 330,1260! 400,900! 330,882!')), IN); r('B', B(X('268,872! 278,1000 218,1250! 400,1250! 400,900!')), IN) }) }
      cut('B', B('0,300! -90,270 -170,184 -262,126! -262,250 -235,330 -262,440 -245,560 -160,640 -60,665 0,690! 60,665 160,640 245,560 262,440 235,330 262,250 262,126! 170,184 90,270'), () => { r('L', B('0,330! -80,290 -290,90! -320,300 0,470! 320,300 290,90! 80,290'), IN) })
      // brows in one sweep from the bill to the tip of the ear
      at('brow', 0, 0, 1, 0, () => { for (const f of [1, -1]) r('O', B(`0,300! ${f * 90},270 ${f * 170},184 ${f * 262},126! ${f * 236},226 ${f * 172},300 ${f * 90},334 0,440!`), IN) })
      for (const f of [1, -1]) { r('S', E(f * 122, 460, 122, 130), IN); within(E(f * 122, 460, 122, 130), () => { for (const a of [60, 180, 300]) ink(L([[f * 122, 460], pol(f * 122, 460, 200, f > 0 ? a - 31 : 211 - a)]), IN) }); ink(E(f * 122, 460, 122, 130), IN); r('O', E(f * 112, 452, 68), IN) }
      r('Y', B('0,430! -44,500 -30,570 0,630! 30,570 44,500'), IN)
    }, 5)
    for (const f of [1, -1]) { ink(E(f * 108, 452, 40), 2, true); r('S', E(f * 94, 438, 12), 2) }
  })
}),
scene('glassdove', 'Dove of Peace', () => {
  // light from the upper left, clouds below
  fan(-30, -30, [0, 250], [24], ['Y']); [-10, .8, 14, 24, 33, 50, 62, 86].forEach((a, i, l) => g('UK'[i % 2], SEC(-30, -30, 250, 2300, a, l[i + 1] ?? 95))); ink(E(-30, -30, 250), 12); g('O', E(-30, -30, 150))
  g('P', Q(-90, -90, 20, 20)); g('L', Q(-90, -90, 20, 20)) // hidden; they only keep the ids of what follows
  // a bank of clouds: round heads in two rows, the front ones before the hollows of the back ones
  at('bank', 0, 0, 1, 0, () => bold(() => { [[60, 1400, 156, 126], [306, 1436, 136, 108], [540, 1462, 126, 86], [772, 1440, 138, 104], [1020, 1396, 160, 130], [1276, 1392, 142, 118], [1476, 1420, 120, 120]].forEach(([x, y, a, b], i) => r('LP'[i % 2], E(x, y, a, b), W)); [[-20, 1540, 110, 110], [184, 1524, 124, 100], [424, 1530, 132, 84], [656, 1536, 122, 80], [896, 1520, 138, 100], [1150, 1506, 142, 104], [1392, 1516, 126, 104]].forEach(([x, y, a, b], i) => r('MS'[i % 2], E(x, y, a, b), W)) }, 2))
  // a long feather from its root to its round tip
  const quill = (c, [x, y], [u, v], w) => at('quill', x, y, 1, dir(x, y, u, v), () => { const l = Math.hypot(u - x, v - y), h = w / 2, e = Math.min(l * .5, h * 2); r(c, D(`M0 ${-h * .7} C${l * .3} ${-h * .9} ${l * .6} ${-h} ${l - e} ${-h} C${l - e * .35} ${-h} ${l} ${-h * .55} ${l} 0 C${l} ${h * .55} ${l - e * .35} ${h} ${l - e} ${h} C${l * .6} ${h} ${l * .3} ${h * .9} 0 ${h * .7}Z`), IN) })
  // the far wing, that rises from the shoulder behind the near one
  bold(() => { const o = ([x, y]) => [x + 122, y + 36]
    ;[[[518, 408], [850, 128]], [[498, 368], [776, 66]], [[478, 318], [690, 30]], [[458, 258], [598, 14]], [[438, 198], [506, 14]]].forEach(([a, b], i) => quill('MS'[i % 2], o(a), o(b), 108))
    ;[[[518, 428], [690, 262]], [[498, 388], [626, 206]], [[474, 338], [560, 160]], [[446, 288], [492, 124]]].forEach(([a, b], i) => quill('YP'[i % 2], o(a), o(b), 100))
    r('S', D('M440 660 C372 560 340 420 356 290 C364 210 392 130 430 78 C464 100 474 150 456 196 C496 214 506 262 486 306 C532 326 540 376 518 416 C566 436 580 486 562 520 L640 700Z').map(([k, ...v]) => [k, ...v.map((q, i) => q + (i % 2 ? 36 : 122))]), IN)
  }, 5)
  bold(() => {
    // tail, body, and the near wing that opens out of the shoulder: one contour around all
    ;[[1340, 965], [1171, 1230], [1358, 1056], [1260, 1202], [1329, 1141]].forEach((b, i) => quill('YYSSY'[i], [900, 950], b, 108))
    const body = D('M256 618 C268 552 332 516 398 532 C456 546 494 604 566 654 C690 734 820 812 900 860 C960 892 1030 906 1100 908 C1136 930 1132 964 1097 985 C1122 1014 1108 1046 1068 1059 C1080 1098 1052 1124 1004 1128 C850 1130 660 1096 524 1006 C430 940 384 850 372 772 C362 726 322 712 274 700Z'); cut('M', body, () => { course('S', '383,752 450,820 560,910 740,992 900,1020 1140,1080', -300, 500, ['590,850 540,930 470,1040', '740,900 730,1000 700,1140', '900,900 910,1000 880,1180']); lead('520,540 470,660 330,800') })
    ;[[[810, 724], [1100, 776]], [[830, 690], [1160, 712]], [[820, 610], [1220, 616]], [[830, 530], [1290, 510]], [[850, 450], [1340, 396]], [[880, 370], [1360, 280]], [[900, 292], [1376, 148]]].forEach(([a, b], i) => quill('MS'[i % 2], a, b, 122))
    ;[[[720, 720], [960, 772]], [[720, 620], [980, 660]], [[740, 520], [1010, 540]], [[770, 420], [1060, 420]], [[830, 330], [1120, 306]]].forEach(([a, b], i) => quill('YP'[i % 2], a, b, 122))
    const arm = D('M500 700 C500 560 560 420 670 330 C776 252 890 222 1000 184 C1064 164 1112 180 1104 220 C1098 250 1070 264 1040 266 C1020 330 950 366 900 370 C910 430 870 480 820 490 C840 550 800 600 762 604 C790 660 760 720 716 726 C750 790 720 850 690 880 C600 880 510 800 500 700Z'); cut('S', arm, () => { course('Y', '680,960 626,780 640,620 740,470 880,352 1120,200', -500, -500, ['440,560 520,570 700,640', '560,330 640,400 760,520', '760,180 820,270 900,400']) })
  }, 5)
  // an olive twig held in the bill, all of it before one pane of the sky
  bold(() => { at('sprig', 0, 0, 1, 0, () => r('G', T('146,650 196,706 236,780 250,880 242,990 250,1096', [15, 16, 16, 16, 15, 14]), IN)); for (const [x, y, a, q, l, b] of [[150, 652, 236, 10, 112, 8], [236, 850, 172, 34, 128, -10], [250, 880, 26, 34, 122, 8], [234, 985, 158, 34, 124, 8], [246, 1020, 34, 34, 150, -8], [250, 1092, 84, 10, 156, 8]]) { ink(L([pol(x, y, 14, a), pol(x, y, q + 8, a)]), 11); leaf(...pol(x, y, q, a), a, l, 82, 'G', 'M', b) } }, 3)
  bold(() => { r('Y', D('M272 690 C236 700 200 694 180 684 C200 712 240 722 282 712Z'), IN); r('O', D('M258 622 C220 630 176 652 150 694 C196 690 240 694 278 690 C262 670 256 646 258 622Z'), IN) }, 4)
  r('O', E(336, 616, 28), IN); dot(336, 616, 14)
}),
scene('glasspear', 'Pears on the Branch', () => {
  // an oval light in a square frame
  bg('U', W); const V = E(750, 750, 650, 690)
  at('corner', 0, 0, 1, 0, () => { for (const [a, b] of [[35, 55], [125, 145], [215, 235], [299, 325]]) r('S', P([[750, 750], pol(750, 750, 1300, a), pol(750, 750, 1300, b)]), W) })
  for (const a of [35, 55, 125, 145, 215, 235, 299, 325]) ink(L([pol(750, 750, 600, a), pol(750, 750, 1200, a)]), W)
  for (const [x, y, a] of [[1500, 1500, 180], [0, 1500, 270]]) { each(3, i => g('YOY'[i], SEC(x, y, 150, 270, a + i * 30, a + i * 30 + 30))); g('G', SEC(x, y, 0, 150, a, a + 90)) }
  bold(() => g('K', V), 4); within(V, () => { fan(700, 880, [0, 1400], [14], ['KM'], 3)
    at('pane', 0, 0, 1, 0, () => [20, 56, 92, 128, 164, 200, 270, 340].forEach((a, i, l) => g('KL'[i % 2], SEC(700, 880, 0, 1400, a, l[i + 1] ?? 380)))) }); ink(V, W)
  // every pear has an outline of its own; leads run down over it as the form turns ; the calyx is seen edge on, low on the round,
  // and short ones cross the outer pieces round the belly. t: the long leads from left to right, n: the short ones
  const pear = (x, y, k, a, cs, b, t, n, cx, cy, gl) => at('pear', x, y, k, a, () => bold(() => { const sh = D(b), wide = O(t[0]), right = [...O(t[1]), ['L', 700, 290], ['L', 700, -300], ['Z']], left = [...wide, ['L', -700, 290], ['L', -700, -300], ['Z']]
    cut(cs[1], sh, () => { r('M', D(gl), IN); r(cs[0], left, IN); r(cs[2], right, IN); within(left, () => side(cs[3], n[0], 0, 700)); within(right, () => side(cs[4], n[1], 0, 700)); ink(wide, IN); ink(O(t[1]), IN) })
    at('calyx', cx, cy, [1 / k ** .7, .4 / k ** .7], 0, () => ink(STAR(0, 0, 40, 5, .5, 90), 3, true)) }, 5))
  const twig = (t, w) => bold(() => r('B', T(t, w, 0, 1, false), IN), 4), lf = (x, y, a, l, w, c, b) => { const q = pol(x, y, 48, a - b * 1.2); ink(O([pol(x, y, -14, a - b * 2), pol(x, y, 10, a - b * 1.6), q]), 14); bold(() => leaf(...q, a, l - 44, w, c, c === 'G' ? 'M' : 'G', b), 4) }
  twig('980,320 1034,400 1066,510', [21, 17, 21]); twig('664,320 706,450 696,620', [23, 18, 23]); twig('300,390 312,460 334,560', [20, 16, 20])
  pear(1112, 730, .92, -9, 'SYOYS', 'M-8 -286 C44 -290 72 -250 78 -196 C86 -120 176 -70 196 40 C214 160 128 262 14 266 C-110 268 -204 190 -200 70 C-196 -40 -104 -90 -86 -180 C-78 -232 -56 -282 -8 -286Z', ['-26,-300 -44,-160 -118,-10 -118,130 -76,280', '18,-300 36,-160 96,-10 98,130 50,280'], ['-230,40 -160,66 -100,60 20,40', '-40,-50 80,-20 140,-6 220,-40'], -24, 238, 'M-50 -190 C-10 -120 10 20 -20 90 C-44 130 -80 150 -130 160 L-240 60 L-120 -160Z')
  pear(306, 742, .8, 7, 'SYOYS', 'M6 -270 C56 -268 84 -226 88 -176 C94 -96 190 -20 194 104 C196 214 104 282 -6 280 C-118 278 -196 206 -190 96 C-184 -14 -92 -84 -82 -172 C-76 -226 -46 -272 6 -270Z', ['-16,-300 -30,-150 -92,0 -92,130 -44,300', '24,-300 40,-150 98,0 104,130 72,300'], ['-230,20 -150,40 -80,30 20,10', '-40,70 80,96 150,104 220,80'], 20, 252, 'M-40 -190 C4 -110 30 20 4 100 C-20 140 -60 156 -110 166 L-220 60 L-110 -160Z')
  pear(690, 926, 1.22, 3, 'SYOYS', 'M-6 -290 C52 -294 84 -248 86 -190 C90 -110 206 -46 212 92 C216 214 116 290 0 288 C-118 286 -214 206 -210 86 C-206 -36 -108 -96 -92 -186 C-84 -244 -62 -286 -6 -290Z', ['-26,-300 -46,-170 -126,-10 -128,130 -76,310', '20,-300 44,-170 118,-10 122,130 80,310'], ['-240,96 -170,120 -100,112 20,80', '-40,-20 90,16 160,30 230,4'], 10, 262, 'M-50 -200 C-14 -120 10 20 -14 96 C-36 140 -84 164 -140 176 L-250 60 L-130 -170Z')
  ink(V, W + 4)
  // leaves in clusters on short spurs, each with its own size and turn; one is folded along its midrib
  const L1 = (c, c2, x, y, a, up, dn, mid, stalk) => { ink(O(stalk), 13); at('blade', x, y, 1, a, () => bold(() => { r(c, D(up), IN); r(c2, D(dn), IN); if (mid) ink(D(mid), IN) }, 4)) }
  // a: lies open; b: bends down; c: folded, the near half laid over
  const A1 = ['M0 0 C30 -70 120 -108 200 -76 C250 -56 286 -22 330 10 C230 16 100 14 0 0Z', 'M0 0 C100 14 230 16 330 10 C270 50 210 82 140 78 C70 72 24 44 0 0Z']
  const B1 = ['M0 0 C50 -66 130 -78 190 -40 C230 -12 246 30 262 84 C200 40 100 6 0 0Z', 'M0 0 C100 6 200 40 262 84 C190 96 120 92 70 66 C34 48 10 28 0 0Z']
  const C1 = ['M0 0 C30 -110 150 -140 226 -84 C260 -58 280 -30 296 0 C200 30 90 40 0 0Z', 'M0 0 C60 -62 150 -72 214 -40 C250 -24 276 -12 296 0 C220 62 80 66 0 0Z']
  L1('M', 'G', 356, 250, -158, ...A1, 0, '430,330 400,290 356,256'); L1('G', 'M', 488, 262, -38, ...B1, 0, '462,330 470,296 488,262'); L1('M', 'G', 426, 236, -106, ...C1.map(q => q.replace(/-?\d+/g, v => Math.round(v * .6))), 0, '440,330 436,280 428,236')
  L1('G', 'M', 942, 250, -41, ...A1, 0, '890,336 908,290 942,250'); L1('M', 'G', 866, 246, -122, ...B1.map(q => q.replace(/-?\d+/g, v => Math.round(v * .74))), 0, '890,336 884,290 866,246')
  L1('G', 'M', 474, 420, 74, ...B1, 0, '452,330 468,370 474,420'); L1('M', 'G', 868, 386, 82, ...C1.map(q => q.replace(/-?\d+/g, v => Math.round(v * .72))), 0, '838,330 848,360 868,386'); L1('G', 'M', 1146, 352, 53, ...C1.map(q => q.replace(/-?\d+/g, v => Math.round(v * .64))), 0, '1124,282 1130,318 1146,352')
  const way = '-40,470 100,430 220,396 330,366 520,328 720,318 900,336 1060,306 1230,250 1380,214 1540,150', wide = [58, 52, 46, 42, 36, 34, 28, 26, 22, 20, 18]
  bold(() => cut('B', T(way, wide, 0, 1, false), () => { for (const [u, v] of [[110, 136], [286, 306], [566, 552], [760, 786], [1010, 992], [1330, 1310]]) lead(`${u},100 ${(u + v) / 2 + 8},340 ${v},560`) }), 4)
}),
scene('glasscompass', 'Compass Rose', () => {
  each(4, i => at('corner', 750, 750, 1, i * 90 + 45, () => { g(i % 2 ? 'M' : 'G', P([[0, 0], [1100, -1100], [1100, 1100]])); at('shell', 750 * Math.SQRT2, 0, 1, 180, () => bold(() => { // a quarter of a rosette grows out of every corner
      for (const k of [0, 4, 1, 3, 2]) { const a = -54 + k * 21.6, p = (q, t) => pol(0, 0, q, t).map(v => v.toFixed(1)).join(' '); r('OYOYO'[k], D(`M0 0 L${p(232, a)} C${p(300, a + 1)} ${p(322, a + 8)} ${p(318, a + 10.8)} C${p(322, a + 13.6)} ${p(300, a + 20.6)} ${p(232, a + 21.6)}Z`), IN) }
      r('R', E(0, 0, 150), IN); r('S', E(0, 0, 84), IN) }, 3)) }))
  bold(() => each(24, i => g('SR'[i % 2], SEC(750, 750, 575, 670, i * 15 - 7.5, i * 15 + 7.5))), 4); g('U', E(750, 750, 575))
  within(E(750, 750, 575), () => { g('K', B(Array.from({ length: 32 }, (_, i) => pol(750, 750, i % 2 ? 478 : 432, i * 11.25)))) }); ink(E(750, 750, 575), W)
  each(72, i => { if (i % 18) ink(L([pol(750, 750, i % 3 ? 548 : 530, i * 5), pol(750, 750, 575, i * 5)]), i % 3 ? 4 : 6) })
  // the four quarters of the sky, in their blocks of the dial
  for (const t of ['732,152 732,104 768,152 768,104', '1392,726 1356,726 1356,774 1392,774', '1356,750 1384,750']) ink(L(t), 9)
  ink(O('767,1356 751,1347 734,1356 737,1368 751,1373 766,1380 766,1393 750,1401 733,1392'), 9); ink(L('104,726 114,774 126,742 138,774 148,726'), 9)
  bold(() => g('S', E(750, 750, 330)), 1); g('B', E(750, 750, 245))
  const pt = (a, q, q0, c, c2) => { g(c, P([[750, 750], pol(750, 750, q0, a - 45), pol(750, 750, q, a)])); g(c2, P([[750, 750], pol(750, 750, q0, a + 45), pol(750, 750, q, a)])) }
  bold(() => each(4, i => pt(i * 90 + 45, 470, 175, 'O', 'Y')), 3); bold(() => each(4, i => pt(i * 90, 560, 165, 'R', 'S')), 4)
  bold(() => g('Y', E(750, 750, 84)), 2); g('U', E(750, 750, 40))
}),
scene('glassrooster', 'Rooster at Sunrise', () => {
  const rays = [4, 30, 80.9, 81.1, 107, 132.6, 158.3, 184, 209.7, 235.4, 261.1, 286.9, 312.6, 338.3, 364]; each(14, i => g('MK'[i % 2], SEC(600, 600, 450, 1900, rays[i], rays[i + 1]))); bold(() => g('Y', E(620, 648, 572, 580)), 3); field(['GMG', 'MGM'], ['-20,1200 350,1146 900,1148 1520,1096', '-20,1370 500,1350 1000,1375 1520,1340'], [[[250, 210], [1050, 1064]], [[210, 180], [1064, 1080], [1700, 1700]]])
  // the tail: a fan of short feathers, and over it the long sickles that arch from the rump
  bold(() => { r('U', D('M880 760 C880 600 900 470 990 330 C1050 236 1130 226 1180 340 C1230 380 1270 440 1260 520 C1310 590 1300 680 1240 730 C1270 830 1230 890 1160 900 C1120 960 1040 960 960 900Z'), IN)
    const w = [30, 44, 52, 47, 32, 9]; [['930,850 1040,840 1130,890 1180,980 1170,1090', 'O'], ['930,810 1060,740 1190,750 1290,830 1330,950 1300,1070', 'G'], ['920,780 1020,620 1150,550 1290,580 1380,690 1390,830', 'R'], ['910,760 960,540 1070,400 1220,350 1350,410 1400,540', 'G'], ['890,740 880,500 960,300 1110,190 1260,200 1340,300', 'O']].forEach(([t, c]) => r(c, T(t, w), IN)) }, 5)
  // shank, spur and toes; the feathered thigh covers their top
  const leg = (x, y) => bold(() => { r('O', T([[x + 6, y - 26], [x + 60, y - 14], [x + 112, y + 12]], [20, 18, 7]), IN); r('O', T([[x + 14, y - 104], [x + 62, y - 112], [x + 104, y - 142]], [20, 18, 5]), IN); r('O', T([[x + 14, y - 240], [x + 20, y - 150], [x + 12, y - 80], [x, y - 16]], [30, 30, 27, 28]), IN); r('O', T([[x, y - 24], [x - 80, y - 16], [x - 156, y + 10]], [22, 20, 9]), IN); at('toe', 0, 0, 1, 0, () => r('O', T([[x + 6, y - 24], [x + 34, y + 20], [x + 36, y + 66]], [22, 19, 9]), IN)); r('O', T([[x + 4, y - 22], [x - 36, y + 22], [x - 84, y + 56]], [24, 20, 9]), IN) }, 4)
  leg(868, 1306); leg(626, 1384)
  bold(() => {
    r('B', D('M740 940 C750 1030 790 1090 830 1140 C846 1170 880 1172 896 1140 C940 1080 960 1000 950 900Z'), IN); lead('860,1000 880,1080 864,1160')
    // from the bill over crown, neck, back and rump, and back under the belly and the full breast
    cut('R', D('M404 300 C420 236 500 212 556 256 C620 310 630 420 690 510 C760 600 860 640 960 660 C1020 690 1010 780 980 850 C930 960 830 1030 720 1046 C590 1056 470 990 416 880 C368 780 372 640 410 540 C430 480 428 430 414 390Z'), () => { r('O', D('M340 780 C480 830 580 940 610 1100 L300 1100Z'), IN); lead('760,900 780,960 760,1100'); lead('880,860 930,900 1000,900') })
    const thigh = D('M526 1006 C556 936 640 900 706 908 C776 918 806 970 784 1040 C768 1092 734 1146 694 1190 C678 1224 620 1222 606 1190 C566 1130 526 1076 526 1006Z'); cut('B', thigh, () => { r('O', D('M610 860 C570 1010 610 1120 640 1240 L664 1240 C700 1110 740 1000 720 860Z'), IN) })
    // the folded wing: long quills under a row of coverts under the shoulder
    const wing = D('M520 720 C560 610 700 600 810 660 C910 716 960 800 1030 890 C920 930 770 930 660 876 C570 830 510 790 520 720Z')
    cut('U', wing, () => { r('K', D('M560 860 C760 830 900 850 1060 930 L1100 500 L500 500Z'), IN); r('U', D('M560 800 C760 776 900 800 1060 900 L1100 500 L500 500Z'), IN); r('K', D('M560 740 C760 720 900 750 1060 880 L1100 500 L500 500Z'), IN)
      const c1 = D('M400 600 L760 560 C840 640 850 720 800 780 C790 840 740 870 690 870 C660 900 600 900 560 900 L400 900Z'); cut('O', c1, () => { lead('600,800 700,780 820,790'); lead('600,720 720,710 860,700') }); r('G', D('M400 560 L690 560 C730 640 720 700 670 740 C660 800 600 830 540 830 L400 830Z'), IN) }); ink(wing, W + 2)
    // the cape: long neck feathers with their points over breast and shoulder
    const tips = [[360, 744], [462, 812], [542, 832], [620, 800], [722, 690]], edge = tips.slice(1).map((p, i) => { const a = tips[i], n = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2], q = [n[0] + (480 - n[0]) * .24, n[1] + (420 - n[1]) * .24]; return `Q${a[0] + (q[0] - a[0]) * .5} ${a[1] + (q[1] - a[1]) * .5} ${q[0]} ${q[1]} Q${n[0] * .2 + p[0] * .8} ${n[1] * .2 + p[1] * .8 - 34} ${p[0]} ${p[1]}` }).join(' ')
    const cape = D(`M416 392 C430 440 426 500 408 550 C396 600 376 680 360 744 ${edge} C722 620 704 540 690 510 C630 420 620 310 556 256 L440 300Z`); cut('O', cape, () => { tips.slice(0, -1).forEach((a, i) => { const p = tips[i + 1], n = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2], q = [n[0] + (480 - n[0]) * .24, n[1] + (420 - n[1]) * .24]; r('BOBO'[i], D(`M${q[0]} ${q[1]} C${q[0] - 6 + i * 4} ${q[1] - 120} ${462 + i * 27} 520 ${446 + i * 30} 400 L${456 + i * 24} 330 L1000 200 L1000 1000 L${q[0]} 1000Z`), IN) }); ink(cape, IN) })
    // comb, wattles, face and hooked bill
    r('R', D('M396 322 C390 288 394 258 408 234 C414 214 422 200 432 190 C448 202 456 218 464 236 C466 196 476 160 496 130 C518 150 528 182 532 212 C542 172 558 142 586 118 C604 144 608 178 604 214 C622 184 646 164 678 154 C684 188 676 222 654 254 C678 248 704 252 726 266 C708 304 668 324 622 322 L530 350 L420 350Z'), IN)
    r('R', D('M470 396 C440 420 432 480 452 520 C474 548 506 528 510 486 C514 450 504 420 490 392Z'), IN); r('R', D('M424 384 C388 420 378 484 402 520 C428 546 458 522 460 480 C462 444 454 410 446 384Z'), IN)
    r('P', D('M402 306 C440 270 520 262 556 300 C580 336 560 388 520 402 C480 414 440 408 416 392Z'), IN); r('Y', E(544, 378, 27, 38, 12), IN)
    r('Y', D('M424 350 C392 354 366 354 342 352 C356 372 392 384 430 378Z'), IN); r('O', D('M412 298 C382 294 342 312 316 352 C350 360 388 360 426 356 C434 336 428 314 412 298Z'), IN)
  }, 5); r('Y', E(474, 326, 28), IN); dot(470, 326, 14)
}),
scene('glassbutterfly', 'Butterfly Transom', () => {
  fan(750, 740, [0, 520, 1400], [16, 16], ['KM', 'MK'], 11.25)
  // a round sun behind it all; the feelers and the abdomen each lie before one whole pane
  at('disc', 0, 0, 1, 0, () => { [[240, 300], [300, 420], [60, 120], [120, 240]].forEach(([a, b], i) => g('SY'[i % 2], SEC(750, 740, 0, 608, a, b))); ink(E(750, 740, 608), W + 2) })
  // a wing: the same outline three times, smaller towards the root, and veins that run out from the root
  const root = [775, 700], small = (sh, k) => sh.map(([o, ...v]) => [o, ...v.map((q, i) => root[i % 2] + (q - root[i % 2]) * k)])
  const wing = (sh, cs, veins, k1, k2, spot) => { const two = (c, s, w = IN) => both(c, s, w)
    bold(() => { two(cs[0], sh); for (const f of [0, 1]) { const S = s => f ? F(s, 750) : s, at1 = (a, k) => { const d = hit(sh, ...root, a) * k; return pol(...root, d, a) }, X = p => f ? [1500 - p[0], p[1]] : p
      within(S(sh), () => { const all = [veins[0] - 40, ...veins, veins.at(-1) + 40]; for (let i = 0; i + 1 < all.length; i++) r(cs[0][0], P([X(root), X(pol(...root, 1500, all[i])), X(pol(...root, 1500, all[i + 1]))]), IN) })
      within(S(small(sh, k1)), () => { const all = [veins[0] - 40, ...veins, veins.at(-1) + 40]; for (let i = 0; i + 1 < all.length; i++) r(cs[1][i % cs[1].length], P([X(root), X(pol(...root, 1500, all[i])), X(pol(...root, 1500, all[i + 1]))]), IN) })
      ink(S(small(sh, k1)), IN); r(cs[2], S(small(sh, k2)), IN); ink(S(sh), IN)
      for (const [a, q] of spot) r(cs[3], E(...X(at1(a, (1 + k1) / 2)), q), IN) } }, 5) }
  wing(D('M775 700 C900 690 1090 690 1200 760 C1310 840 1300 990 1200 1090 C1130 1160 1020 1250 930 1230 C850 1190 800 960 775 700Z'), ['R', 'OY', 'P', 'S'], [22, 38, 54], .76, .4, [[16, 23], [30, 24], [46, 24], [62, 24]])
  wing(D('M775 700 C800 560 960 330 1190 230 C1290 190 1380 200 1384 280 C1390 440 1330 600 1210 690 C1110 760 920 760 775 700Z'), ['U', 'LPLP', 'K', 'Y'], [-36, -22, -8], .78, .4, [[-41, 24], [-29, 25], [-15, 25]])
  // body and feelers
  for (const f of [1, -1]) { ink(D(`M${750 + f * 14} 560 C${750 + f * 30} 440 ${750 + f * 90} 330 ${750 + f * 180} 290`), 10); dot(750 + f * 186, 288, 17) }
  bold(() => { cut('B', D('M750 700 C796 740 800 900 750 1090 C700 900 704 740 750 700Z'), () => at('belt', 0, 0, 1, 0, () => [700, 800, 880, 960].forEach((y, i, l) => side('YOYO'[i], `690,${y - 8} 750,${y + 8} 810,${y - 8}`, 0, 500)))); r('O', E(750, 690, 50, 78), IN); r('R', E(750, 586, 44, 42), IN) }, 5)
  border('GY', 5, 72, 'R')
}),
scene('glasskeltic', 'Celtic Knot Window', () => {
  // A band is a closed way of arcs: at(u, o) is its point u (0 to 1), o units beside the middle line. Bands lie over and under in turn.
  const RAD = Math.PI / 180, weave = (ways, w, cs, lw) => {
    const M = 720, dirOf = (f, u) => { const a = f(u - .0004, 0), b = f(u + .0004, 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, X = ways.map(() => [])
    const P0 = ways.map(f => Array.from({ length: M + 1 }, (_, i) => f(i / M, 0)))
    ways.forEach((f, A) => ways.forEach((e, D) => { if (D < A) return; for (let i = 0; i < M; i++) for (let j = A === D ? i + 3 : 0; j < M; j++) { if (A === D && i + M - j < 3) continue; const a = P0[A][i], b = P0[A][i + 1], p = P0[D][j], q = P0[D][j + 1]; if (Math.abs(a[0] - p[0]) > 14 || Math.abs(a[1] - p[1]) > 14) continue; const n = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]); if (Math.abs(n) < 1e-9) continue; const s = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / n, t = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / n; if (s < 0 || s >= 1 || t < 0 || t >= 1) continue; const c = { a: [A, (i + s) / M], b: [D, (j + t) / M] }; X[A].push({ u: c.a[1], c, me: 'a' }); X[D].push({ u: c.b[1], c, me: 'b' }) } }))
    // along every band the crossings alternate; the first band sets the turn, the others follow it
    const todo = [0]; const done = new Set(); X.forEach(l => l.sort((p, q) => p.u - q.u)); X[0][0].c.top = X[0][0].me
    while (todo.length) { const A = todo.shift(); if (done.has(A)) continue; done.add(A); const l = X[A], k0 = l.findIndex(x => x.c.top), up = l[k0].c.top === l[k0].me; l.forEach((x, k) => { const over = ((k - k0) % 2 === 0) === up; x.c.top = over ? x.me : x.me === 'a' ? 'b' : 'a'; todo.push(x.c.a[0], x.c.b[0]) }) }
    // each piece runs from one crossing where it dives to the next; its ends are cut along the edge of the band above
    const C = p => Object.assign([...p], { corner: true }), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
    ways.forEach((f, A) => { const l = X[A].filter(x => x.c.top !== x.me); l.forEach((x, i) => {
      const y = l[(i + 1) % l.length], u0 = x.u, u1 = y.u + (y.u <= x.u ? 1 : 0), F1 = (u, o) => f(((u % 1) + 1) % 1, o)
      const other = z => { const [B1, v] = z.me === 'a' ? z.c.b : z.c.a; return { e: (t, o) => ways[B1](((t % 1) + 1) % 1, o), v, w: w[B1] } }
      const near = (o, p, off) => { let best = o.v, h = .13; for (let r1 = 0; r1 < 6; r1++) { let m = 1e9, at1 = best; for (let k = -36; k <= 36; k++) { const t = best + h * k / 36, q = dist(o.e(t, off), p); if (q < m) { m = q; at1 = t } } best = at1; h /= 8 } return best }
      const cutAt = (z, from, to, off) => { const o = other(z); let p = from, q = to; for (let k = 1; k < 90; k++) { const m = from + (to - from) * k / 90; if (dist(F1(m, off), o.e(near(o, F1(m, off), 0), 0)) >= o.w) { q = m; break } p = m } for (let k = 0; k < 24; k++) { const m = (p + q) / 2, t = near(o, F1(m, off), 0); dist(F1(m, off), o.e(t, 0)) < o.w ? p = m : q = m } return q }
      const L0 = cutAt(x, u0, u0 + (u1 - u0) * .8, w[A]), R0 = cutAt(x, u0, u0 + (u1 - u0) * .8, -w[A]), L1 = cutAt(y, u1, u1 - (u1 - u0) * .8, w[A]), R1 = cutAt(y, u1, u1 - (u1 - u0) * .8, -w[A])
      const run = (a, b, off) => { const ks = (f.corners || []).flatMap(k => [k, k + 1]).filter(k => k > a + .002 && k < b - .002), out = []; let from = a; for (const to of [...ks, b]) { let len = 0; for (let k = 0; k < 30; k++) len += dist(F1(from + (to - from) * k / 30, off), F1(from + (to - from) * (k + 1) / 30, off)); const n = Math.max(1, Math.round(len / 34)); for (let k = 0; k <= n; k++) { const p = F1(Math.min(to - (k === n && to !== b ? 1e-7 : 0), from + (to - from) * k / n), off); k === 0 && from !== a || out.push(k === n || k === 0 ? C(p) : p) } from = to } return out }
      const hem = (z, p, q) => { const o = other(z), s = dist(o.e(near(o, p, o.w), o.w), p) < dist(o.e(near(o, p, -o.w), -o.w), p) ? 1 : -1, a = near(o, p, s * o.w), b = near(o, q, s * o.w); return [1, 2].map(k => o.e(a + (b - a) * k / 3, s * o.w)) }
      // where a loop turns at its point, the next loop begins, in its own color
      const loop = u => cs[A][Math.floor(((u % 1) + 1) % 1 * 3) % cs[A].length], turn = (f.corners || []).flatMap(k => [k, k + 1]).find(k => k > u0 && k < u1)
      if (f.corners) { const t = turn || u1, a = run(L0, turn ? t - 1e-6 : L1, w[A]), b = run(R0, turn ? t - 1e-6 : R1, -w[A]).reverse(), end = turn ? [] : hem(y, a.at(-1), b[0])
        r(loop(turn ? t - .01 : (u0 + u1) / 2), B([...a, ...end, ...b, ...hem(x, b.at(-1), a[0])]), lw)
        if (turn) { const c = run(t + 1e-6, L1, w[A]), d = run(t + 1e-6, R1, -w[A]).reverse(); at('loop', 0, 0, 1, 0, () => r(loop(t + .01), B([...c, ...hem(y, c.at(-1), d[0]), ...d]), lw)) }
        return }
      const left = run(L0, L1, w[A]), right = run(R0, R1, -w[A]).reverse(); r(cs[A][i % cs[A].length], B([...left, ...hem(y, left.at(-1), right[0]), ...right, ...hem(x, right.at(-1), left[0])]), lw) }) })
  }
  const corner = (k, a) => at('corner', 750, 750, 1, a, () => { g(k ? 'U' : 'G', P([[0, 0], [0, -760], [-760, -760], [-760, 0]])); ink(L([[-400, -400], [-760, -760]]), W); ink(L([[-560, -630], [-360, -760]]), W); ink(L([[-630, -560], [-760, -360]]), W); bold(() => { g('Y', E(-630, -630, 96)); each(4, k => ink(L([pol(-630, -630, 50, k * 90), pol(-630, -630, 96, k * 90)]), W)); g('R', E(-630, -630, 50)) }, 2) })
  each(4, i => corner(i % 2, i * 90))
  bold(() => g('S', E(750, 750, 706)), 5)
  each(16, i => g('M', P([...Array.from({ length: 13 }, (_, k) => pol(750, 750, 598 + 57 * Math.sin(k * Math.PI / 12), (i + k / 12) * 22.5)), ...Array.from({ length: 11 }, (_, k) => pol(750, 750, 598 - 57 * Math.sin((k + 1) * Math.PI / 12), (i + 1 - (k + 1) / 12) * 22.5))])))
  const wave = f0 => (u, o) => { const n = 8, pt = t => pol(750, 750, 598 + 57 * Math.sin((n * t + f0) * 2 * Math.PI), t * 360), p = pt(u), a = pt(u - 1e-4), b = pt(u + 1e-4), l = dist2(a, b); return [p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o] }
  function dist2(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]) }
  weave([wave(.005), wave(.505)], [25, 25], ['U', 'K'], 12); ink(E(750, 750, 706), 14)
  bold(() => g('K', E(750, 750, 490)), 4); each(3, i => { ink(L([[750, 750], pol(750, 750, 126, 90 + i * 120)]), W); ink(L([pol(750, 750, 318, 90 + i * 120), pol(750, 750, 490, 90 + i * 120)]), W) })
  // the glass inside the ring, in the heart of the knot, and in its three points
  at('inside', 0, 0, 1, 0, () => { g('M', E(750, 750, 316)); each(3, i => { const a = 150 + i * 120, c = pol(750, 750, 270, a - 180); g('K', P([[750, 750], ...Array.from({ length: 13 }, (_, k) => pol(...c, 374, a - 21.3 + k * 3.55))])) }) })
  each(3, i => at('point', 750, 750, 1, i * 120, () => g('S', P('-70,-340 70,-340 0,-420'))))
  // the triquetra: three half circles from point to point, and a ring laced through them
  const C0 = 270, R = 374, tri = (u, o) => { const k = Math.min(2, Math.floor(u * 3)), t = u * 3 - k, q = R + o, s = C0 / 2 + Math.sqrt(q * q - .75 * C0 * C0), a0 = Math.atan2(s / 2 - C0, s * Math.sqrt(3) / 2) / RAD, a = a0 - t * (180 + 2 * a0), c = pol(750, 750, C0, 90 + 120 * k); return pol(...c, q, a + 120 * k) }
  tri.corners = [0, 1 / 3, 2 / 3]
  weave([tri, (u, o) => pol(750, 750, 316 + o, u * 360)], [28, 28], ['ROP', 'Y'], 12)
  bold(() => each(3, i => g('GMS'[i], SEC(750, 750, 0, 54, i * 120 - 30, i * 120 + 90), IN)), 3)
}),
]
