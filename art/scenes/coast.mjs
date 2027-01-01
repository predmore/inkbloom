import { ARC, ARCH, B, E, F, L, O, P, PET, Q, RR, SEC, STAR, T, along, at, bg, birds, bold, daisy, dot, each, fir, ink, land, leaf, pen, pol, pot, r, rnd, rock, scene, short, tree, turned, within } from '../kit.mjs'
// ---- space: a camera at (ex, ey, ez) that looks into the page (z), turned by yaw and tilted down by pitch, gives the
// spot on the page of a point [x, y up, z]. Everything built with it stands in one true perspective.
const sin = d => Math.sin(d * Math.PI / 180), cos = d => Math.cos(d * Math.PI / 180), mix = (a, b, t) => a + (b - a) * t
const cr = p => Object.assign([...p], { corner: true })
const cam = (ex, ey, ez, yaw, pitch, f, cx = 750, cy = 750) => ([x, y, z]) => { const a = x - ex, b = y - ey, c = z - ez, u = a * cos(yaw) - c * sin(yaw), w = a * sin(yaw) + c * cos(yaw), q = Math.max(.05, w * cos(pitch) - b * sin(pitch)); return [cx + f * u / q, cy - f * (b * cos(pitch) + w * sin(pitch)) / q] }
// The space of a thing: at x, y, z, turned by `a` degrees, heeled over and trimmed.
const put3 = (v, x, y, z, a = 0, heel = 0, trim = 0) => ([p, q, s]) => { const y1 = q * cos(heel) + s * sin(heel), s1 = s * cos(heel) - q * sin(heel), p2 = p * cos(trim) - y1 * sin(trim), y2 = p * sin(trim) + y1 * cos(trim); return v([x + p2 * cos(a) - s1 * sin(a), y + y2, z + p2 * sin(a) + s1 * cos(a)]) }
// A flat shape on a plane through o with the directions du and dv: windows on a wall, planks on a deck.
const on = (v, o, du = [1, 0, 0], dv = [0, -1, 0]) => sh => sh.map(([c, ...a]) => { const out = [c]; for (let i = 0; i < a.length; i += 2) out.push(...v([0, 1, 2].map(k => o[k] + du[k] * a[i] + dv[k] * a[i + 1]))); return out })
const P3 = (v, ...p) => P(p.map(v)), L3 = (v, ...p) => L(p.map(v)), O3 = (v, ...p) => O(p.map(v)), B3 = (v, ...p) => B(p.map(q => q.corner ? cr(v(q)) : v(q)))
const turnOf = p => p.reduce((a, [x, y], i) => { const [u, w] = p[(i + 1) % p.length]; return a + x * w - u * y }, 0)
const wrap = p => { const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const o = []; for (const c of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (c[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (c[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(c) } return o.slice(0, -1) }; return P([...half(q), ...half(q.reverse())]) }
const ring3 = (v, x, y, z, q, n = 56) => Array.from({ length: n }, (_, i) => v([x + q * cos(i * 360 / n), y, z + q * sin(i * 360 / n)]))
// A block: colors of front and back, sides, top; only the faces one sees are drawn.
const box = (v, cs, x, y, z, w, h, d) => { const [f, s, t] = cs, a = [x, y, z], g = (i, j, k) => v([a[0] + i * w, a[1] + j * h, a[2] + k * d])
  for (const [c, q] of [[f, [g(0, 1, 0), g(1, 1, 0), g(1, 0, 0), g(0, 0, 0)]], [f, [g(1, 1, 1), g(0, 1, 1), g(0, 0, 1), g(1, 0, 1)]], [s, [g(0, 1, 1), g(0, 1, 0), g(0, 0, 0), g(0, 0, 1)]], [s, [g(1, 1, 0), g(1, 1, 1), g(1, 0, 1), g(1, 0, 0)]], [t, [g(0, 1, 1), g(1, 1, 1), g(1, 1, 0), g(0, 1, 0)]]]) if (c && turnOf(q) > 0) r(c, P(q)) }
// A boat's hull: u runs from the stern (0) to the bow (1), t from the water or keel (0) to the rail (1), side is 1 or -1.
const hull = (v, o) => {
  const h = { L: 4, B: .8, tb: .7, H: .6, up: .4, back: .1, rake: .3, tr: .1, full: 2.2, lift: .25, w: 0, vee: .8, flat: .4, ...o }
  const S = (u, t, side, inn = 0, over = 0) => {
    const k = h.lift * Math.max(0, (u - .75) / .25) ** 2, top = h.H + h.up * Math.max(0, (u - .35) / .65) ** 2 + h.back * Math.max(0, (.35 - u) / .35) ** 2, tw = h.w > k ? ((h.w - k) / (top - k)) ** (1 / 1.5) : 0, q = tw + (1 - tw) * t, y = q ** 1.5
    const b = h.B * (u < .5 ? h.tb + (1 - h.tb) * sin(u * 180) : 1 - ((u - .5) / .5) ** h.full) * mix(sin(q * 90) ** (.7 + h.vee * u ** 3), 1, h.flat * (1 - u * u))
    return [h.L * (u - .5) + h.rake * y * u ** 6 - h.tr * y * (1 - u) ** 6, k + (top - k) * y + over, side * Math.max(0, b - inn)] }
  const us = (a, b, n = 11) => Array.from({ length: n }, (_, i) => mix(a, b, i / (n - 1)))
  const edge = (t, side, a = 0, b = 1, inn = 0, over = 0) => { const l = us(a, b).map(u => v(S(u, t, side, inn, over))); l[0] = cr(l[0]); l[l.length - 1] = cr(l.at(-1)); return l }
  const back = l => [...l].reverse()
  const stem = (t0, t1, n = 6) => us(t0, t1, n).map(t => v(S(1, t, 1)))
  return { S, h, edge, stem,
    line: (t, side, a, b, inn, over) => O(edge(t, side, a, b, inn, over)),
    strip: (t0, t1, side, a = 0, b = 1) => B([...edge(t0, side, a, b), ...(b === 1 ? stem(t0, t1).slice(1, -1) : []), ...back(edge(t1, side, a, b)), ...(a === 0 ? us(t1, t0, 5).slice(1, -1).map(t => v(S(0, t, side))) : [])]),
    floor: (t, inn = 0) => B([...edge(t, -1, 0, 1, inn), ...back(edge(t, 1, 0, 1, inn))]),
    deck: (inn = 0, over = 0) => B([...edge(1, -1, 0, 1, inn, over), ...back(edge(1, 1, 0, 1, inn, over))]),
    rail: (side, w, over = 0) => B([...edge(1, side, 0, 1, 0, over), ...back(edge(1, side, 0, 1, w, over))]),
    transom: (t0 = 0, t1 = 1) => B([cr(v(S(0, t1, -1))), ...us(t1, t0, 6).slice(1, -1).map(t => v(S(0, t, -1))), cr(v(S(0, t0, -1))), cr(v(S(0, t0, 1))), ...us(t0, t1, 6).slice(1, -1).map(t => v(S(0, t, 1))), cr(v(S(0, t1, 1)))]),
    // a board from side to side at the height t
    seat: (c, c2, u, w, t, thick = .05, inn = .02) => { const a = S(u, t, -1, inn), b = S(u, t, 1, inn), e = S(u + w, t, 1, inn), f = S(u + w, t, -1, inn), y = a[1]; for (const q of [a, b, e, f]) q[1] = y; r(c2, P3(v, a, b, [b[0], y - thick, b[2]], [a[0], y - thick, a[2]])); r(c, P3(v, a, b, e, f)) } } }
// ---- lines of nature
const pp = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => q.replace('!', '').split(',').map(Number)) : t
// Round bumps between the points: clouds, foam, bushes.
const BUMP = (t, k = .45, closed = true) => { const p = pp(t), s = turnOf(p) < 0 ? -1 : 1, out = [['M', ...p[0]]]; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], g = k * 1.33 * s; out.push(['C', a[0] - x * .08 + y * g, a[1] - y * .08 - x * g, b[0] + x * .08 + y * g, b[1] + y * .08 - x * g, ...b]) } if (closed) out.push(['Z']); return out }
// A cloud with a flat foot: x, y is the middle of the foot, w its width; the list gives how high the bumps stand.
const puff = (c, x, y, w, hs = [.12, .3, .42, .26, .1], w2) => r(c, [...BUMP([[x - w / 2, y], ...hs.map((h, i) => [x - w / 2 + w * (i + .7) / (hs.length + .4), y - h * w]), [x + w / 2, y]], .42, false), ['C', x + w * .3, y + w * .03, x - w * .3, y + w * .03, x - w / 2, y], ['Z']], w2)
// Water with peaked crests: crests is a list of [x, height above y]; between them the surface hangs.
const chop = (c, y, crests, y2 = 1510, sag = 26, w) => { const p = crests.map(([x, h]) => [x, y - h]), out = [['M', ...p[0]]]; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], x = b[0] - a[0]; out.push(['C', a[0] + x * .2, a[1] + sag * 1.2, b[0] - x * .45, Math.max(a[1], b[1]) + sag * 1.5, ...b]) } r(c, [...out, ['L', p.at(-1)[0], y2], ['L', p[0][0], y2], ['Z']], w) }
const crests = (n, a, shift = 0) => each2(n + 3, i => [-330 + (i + shift) * 1620 / n + rnd(-.2, .2) * 1500 / n, a * rnd(.35, 1)])
const each2 = (n, f) => Array.from({ length: n }, (_, i) => f(i))
// A ripple: two short strokes that follow the water.
const rip = (x, y, w, k = 4) => { ink(O([[x - w, y], [x - w * .45, y - w * .1], [x, y + w * .02], [x + w * .5, y - w * .09], [x + w, y + w * .02]]), k); ink(O([[x - w * .35, y + w * .22], [x + w * .05, y + w * .14], [x + w * .5, y + w * .24]]), k) }
const rips = (t, w = 60, k = 4) => pp(t).forEach(([x, y, q]) => rip(x, y, q || w, k))
// A gull on the wing.
const gull = (x, y, k = 1, rot = 0, c = 'S', c2 = 'E') => at('gull', x, y, k, rot, () => { r(c, B('-10,-6! -60,-70 -130,-84! -210,-40! -140,-46 -80,-10 -20,24!')); r(c2, B('-130,-84! -210,-40! -140,-46 -128,-58!')); r(c, B('16,-8! 50,-78 110,-104! 200,-84! 130,-66 80,-20 30,24!')); r(c2, B('110,-104! 200,-84! 130,-66 112,-78!')); r(c, B('-62,20! -30,-14 20,-16 70,4! 96,-2 120,16! 90,26 50,30 -10,38 -44,34!')); r('O', P('-62,20 -88,34 -46,33')); dot(-34, 12, 5) })
// A scallop shell: the hinge is at x, y, the fan opens upwards; n ribs.
const scallop = (x, y, k, rot, c = 'P', c2 = 'S', n = 7, rings = 0) => at('scallop', x, y, k, rot, () => { const e = j => pol(0, 0, 118 + 18 * sin(j * 180 / n), -90 + (j / n - .5) * 134), q = [e(0)], foot = j => [(j / n - .5) * 60, 14 - 10 * sin(j * 180 / n)]; r(c2, B('-34,-26! -66,0 -58,30! 0,38 58,30! 66,0 34,-26!'))
  each(n, j => { const a = e(j), b = e(j + 1), g = pol(0, 0, 150 + 18 * sin((j + .5) * 180 / n), -90 + ((j + .5) / n - .5) * 134), u = foot(j), w = foot(j + 1); r(j % 2 ? c2 : c, [['M', ...u], ['L', ...a], ['C', mix(a[0], g[0], .75), mix(a[1], g[1], .75), mix(b[0], g[0], .75), mix(b[1], g[1], .75), ...b], ['L', ...w], ['Z']]) }); if (rings) ink(ARC(0, 0, 92, -150, -30), 4) })
// A starfish with plump, slightly bent arms.
const starfish = (x, y, q, rot = 0, c = 'O', bend = 6) => at('starfish', x, y, q / 100, rot, () => { const p = []; each(5, i => { const a = i * 72 - 90; p.push(pol(0, 0, 70, a - 14), pol(0, 0, 97, a - 6 + bend), pol(0, 0, 97, a + 6 + bend), pol(0, 0, 70, a + 14), pol(0, 0, 41, a + 36)) }); r(c, B(p)); each(5, i => each(3, j => dot(...pol(0, 0, 24 + j * 24, i * 72 - 90 + j * bend * .4), 5.5 - j))) })
// Dune grass: long bent blades from one foot; the list gives [lean, height, bow] of each.
const dune = (x, y, k, t, c = 'G', c2 = 'M', w = 32) => at('dune', x, y, k, 0, () => pp(t).forEach(([a, h, q = .3], i, l) => { const s = (i - (l.length - 1) / 2) * w * .62, tip = [s + a, -h], m = [s + a * q, -h * .56]; r(i % 2 ? c2 : c, B([cr([s - w / 2, 0]), [m[0] - w * .55, m[1]], cr(tip), [m[0] + w * .55, m[1] + 4], cr([s + w / 2, 0])]), 5) }))
// A laid rope along the points, with the turns of its strands.
const rope = (t, w = 22, c = 'S', n = 20, k = 4) => { r(c, T(t, [w / 2, w / 2], 0, 1, false)); each(n, i => { const { p, t: d } = along(t, (i + .5) / n), h = w * .3; ink(L([[p[0] - d[1] * h - d[0] * h * .7, p[1] + d[0] * h - d[1] * h * .7], [p[0] + d[1] * h + d[0] * h * .7, p[1] - d[0] * h + d[1] * h * .7]]), k) }) }
// A small wader that runs along the water, looking to the left.
const wader = (x, y, k, f = 1, c = 'S', c2 = 'B') => at('wader', x, y, [k * f, k], 0, () => { ink(L('4,-62 -10,-32 -2,0 -22,2'), 5); ink(L('30,-60 48,-32 66,-14'), 5); r(c, B('-66,-150! -52,-172 -24,-172 -10,-150 14,-136 60,-122 112,-92! 60,-70 20,-54 -18,-62 -40,-92 -50,-124')); r(c2, B('-6,-124! 30,-126 112,-92! 60,-78 14,-82')); ink(L('-64,-152 -112,-140'), 6); dot(-42, -154, 5) })
// Foam along a waterline: the points follow the foot of what stands in the water; h is how far it spreads.
const steps = (p, step) => { const len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const n = Math.max(2, Math.round(len.at(-1) / step)); return each2(n + 1, k => { const u = len.at(-1) * k / n; let i = 1; while (i < p.length - 1 && len[i] < u) i++; const f = (u - len[i - 1]) / (len[i] - len[i - 1] || 1); return [mix(p[i - 1][0], p[i][0], f), mix(p[i - 1][1], p[i][1], f)] }) }
const wash = (t, h = 40, c = 'S', step = 62, up = 10, w = 5) => { const a = steps(pp(t), step * 1.2).map(([x, y]) => [x, y - up]), b = steps([...pp(t)].reverse(), step).map(([x, y], i, l) => [x, y + h * (i === 0 || i === l.length - 1 ? .3 : i % 2 ? 1 : .7)]); r(c, [...BUMP(a, .16, false), ...BUMP(b, .36, false).map(([o, ...v]) => o === 'M' ? ['L', ...v] : [o, ...v]), ['Z']], w) }
// Netting over a shape: meshes too fine to be areas of their own.
const mesh = (sh, x, y, w, h, q = 38, k = 3) => within(sh, () => { const n = Math.ceil((w + h) / q); each(n, i => { ink(L([[x + i * q - h, y], [x + i * q, y + h]]), k); ink(L([[x + i * q, y], [x + i * q - h, y + h]]), k) }) })
// Letters in strokes, 60 wide and 100 high, on any plane.
const GLYPH = { A: '0,100 30,0 60,100|12,64 48,64', B: '4,0 4,100 44,96 56,74 40,50 4,50|4,0 40,4 50,26 40,50', C: '56,14 34,0 8,20 4,54 14,88 38,100 58,86', E: '56,0 6,0 6,100 56,100|6,50 46,50', F: '56,0 6,0 6,100|6,48 46,48', H: '4,0 4,100|56,0 56,100|4,50 56,50', I: '30,0 30,100', L: '6,0 6,100 54,100', M: '2,100 8,0 30,60 52,0 58,100', N: '4,100 4,0 56,100 56,0', O: '30,0 6,24 4,60 14,92 34,100 52,80 56,40 46,10 30,0', R: '6,100 6,0 44,6 52,28 40,50 6,54|32,54 58,100', S: '54,12 32,0 8,14 10,38 48,58 54,82 32,100 6,88', T: '2,0 58,0|30,0 30,100', U: '4,0 4,70 16,94 40,96 56,76 56,0', V: '2,0 30,100 58,0', D: '6,0 6,100 36,92 56,60 50,20 6,0', G: '56,16 34,0 8,20 4,56 16,92 40,100 56,84 56,56 34,56', K: '6,0 6,100|54,0 6,58|24,42 56,100', P: '6,100 6,0 46,6 54,28 42,50 6,54', W: '0,0 14,100 30,40 46,100 60,0', Y: '2,0 30,48 58,0|30,48 30,100', 2: '6,20 28,0 52,18 46,44 6,100 58,100', 7: '4,0 56,0 24,100', 3: '6,8 36,0 52,22 26,46 54,70 36,98 4,90', 1: '14,18 32,0 32,100', 4: '42,100 42,0 4,70 58,70', 5: '52,0 12,0 8,44 40,42 56,70 36,98 4,92', 8: '30,0 8,20 30,46 54,74 30,100 6,74 30,46 52,20 30,0' }
const words = (t, x, y, h, k = 6, f = s => s, wide = .84) => [...t].forEach((c, i) => { if (GLYPH[c]) for (const l of GLYPH[c].split('|')) ink(f((/[OCSUDGB2358]/.test(c) ? O : L)(l.split(' ').map(q => { const [a, b] = q.split(',').map(Number); return [x + (i * wide + a / 100) * h, y + b / 100 * h] }))), k) })
// Beach things. A pail with its bail, x, y is its foot; a toy spade stuck in the sand; a ball with gores.
const pail = (x, y, k, rot, c = 'R', c2 = 'Y', full = false, cb = 'O', wire = false) => at('pail', x, y, k, rot, () => { const bail = () => wire ? ink(SO('-100,-160 -96,-222 -58,-278 0,-296 58,-278 96,-222 100,-160'), 12) : at('bail', 0, 0, 1, 0, () => r(cb, T('-86,-146 -84,-220 -54,-274 0,-294 54,-274 84,-220 86,-146', [18, 18], 0, 1, false))); if (!full) bail()
  r('S', B(full ? '-88,-152! -84,-220 -54,-274 0,-294 54,-274 84,-220 88,-152! 0,-130' : '-88,-152! -60,-196 -20,-214 30,-206 66,-190 88,-152! 0,-130')); if (full) { ink(O('-34,-212 -6,-226 26,-216'), 4); bail() } r(c, B('-96,-150! -60,-126 0,-118 60,-126 96,-150! 66,0! 40,14 0,18 -40,14 -66,0!')); r(c2, B('-106,-172! -60,-146 0,-138 60,-146 106,-172! 100,-126! 60,-102 0,-94 -60,-102 -100,-126!')); r(c2, STAR(0, -46, 38)); if (wire) at('hinge', 0, 0, 1, 0, () => { for (const s of [-1, 1]) r(cb, E(s * 103, -156, 23)) }) })
const spade = (x, y, k, rot, c = 'U', c2 = 'Y') => at('spade', x, y, k, rot, () => { r(c2, RR(-20, -250, 40, 170, 8)); r(c2, B('-54,-262! -50,-318 0,-332 50,-318 54,-262! 20,-246 -20,-246')); r(c, B('-20,-294! 0,-306 20,-294! 22,-272 -22,-272')); r(c, B('-56,-92! 0,-104 56,-92! 62,-20 44,30! 16,24 -12,34 -44,26! -62,-20')); ink(L('0,-76 0,-20'), 4) })
const ball = (x, y, q, rot, cs = 'RYUS') => at('ball', x, y, q / 100, rot, () => { const c = E(0, 0, 100), g = w => [cr([0, -100]), [w, 0], cr([0, 100])]; r(cs[0], c); within(c, () => { const ws = [-58, -20, 20, 58]; each(3, i => r(cs[1 + i], B([cr([0, -106]), [ws[i] * .84, -54], [ws[i], 0], [ws[i] * .84, 54], cr([0, 106]), [ws[i + 1] * .84, 54], [ws[i + 1], 0], [ws[i + 1] * .84, -54]]))); at('gore', 0, 0, 1, 0, () => r(cs[4] || cs[2], B([cr([0, -106]), [58 * .84, -54], [58, 0], [58 * .84, 54], cr([0, 106]), cr([130, 106]), cr([130, -106])]))) }); ink(c) })
// A gull that stands, looking to the left; its feet are at x, y.
const gullStand = (x, y, k, f = 1, c = 'E') => at('gullstand', x, y, [k * f, k], 0, () => { for (const a of [-14, 22]) { ink(L([[a, -46], [a - 2, 0]]), 8); ink(L([[a - 14, 2], [a + 6, 2]]), 7) }
  r('S', B('-112,-222! -106,-262 -76,-280 -44,-272 -26,-244 -18,-206! 30,-190 90,-150 150,-108! 100,-74 40,-44 -20,-44 -62,-70 -82,-120 -82,-170 -92,-206!')); r(c, B('-22,-172! 20,-196 84,-160 200,-92! 130,-86 60,-80 4,-104 -22,-136!')); ink(O('10,-116 70,-104 130,-100'), 4); ink(O('0,-142 60,-130 110,-124'), 4); r('O', B('-104,-246! -150,-238 -166,-216! -140,-214 -98,-218!')); dot(-78, -246, 6) })
// A weathered post, x, y is its foot.
const post = (x, y, w, h, c = 'B', c2 = 'S') => at('post', x, y, 1, 0, () => { r(c, [...L([[-w / 2, 0], [-w / 2, -h]]), ['L', w / 2, -h], ['L', w / 2, 0], ['Z']]); r(c2, E(0, -h, w / 2, w * .22)); ink(O([[-w * .2, -h * .8], [-w * .16, -h * .5], [-w * .22, -h * .25]]), 4); ink(O([[w * .14, -h * .6], [w * .2, -h * .35], [w * .12, -h * .12]]), 4) })
// A thick laid rope whose strands are areas; from/to cut out the stretch that lies in front (or behind) of something.
const laid = (t, w, n, c = 'S', c2 = 'Y', from = 0, to = 1, slant = .8) => { const a = pp(t), q = (u, s) => { const { p, t: d } = along(a, Math.max(0, Math.min(1, u))); return [p[0] - d[1] * w / 2 * s, p[1] + d[0] * w / 2 * s] }
  each(n, i => { const u = i / n, e = (i + 1) / n; if (u < from - 1e-6 || u >= to - 1e-6) return; const k = slant / n, L1 = q(u - k / 2, 1), R1 = q(u + k / 2, -1), L2 = q(e - k / 2, 1), R2 = q(e + k / 2, -1), m = (x, y, f, g) => [mix(x[0], y[0], f) + (L2[0] - L1[0]) * g, mix(x[1], y[1], f) + (L2[1] - L1[1]) * g], out = (x, y, s) => { const { t: d } = along(a, (u + e) / 2); return [(x[0] + y[0]) / 2 - d[1] * w * .09 * s, (x[1] + y[1]) / 2 + d[0] * w * .09 * s] }
    r(i % 2 ? c2 : c, B([cr(L1), m(L1, R1, .3, .16), m(L1, R1, .7, -.16), cr(R1), out(R1, R2, -1), cr(R2), m(L2, R2, .7, -.16), m(L2, R2, .3, .16), cr(L2), out(L1, L2, 1)])) }) }
// Netting on a plane, cells about q wide; face is the outline on that plane.
const net3 = (c, f, w, h, q, k = 3) => { const s = f(Q(0, 0, w, h)); r(c, s); within(s, () => { const n = Math.ceil((w + h) / q); each(n + 1, i => { ink(f(L([[i * q - h, 0], [i * q, h]])), k); ink(f(L([[i * q, 0], [i * q - h, h]])), k) }) }) }
// A palm trunk along the points with the scars of old leaves.
const trunk = (t, w, n, c = 'S') => { r(c, T(t, w, 0, 1, false)); each(n, i => { const u = (i + .6) / n, { p, t: d } = along(t, u), h = mix(w[0], w.at(-1), u) * .46; ink(O([[p[0] - d[1] * h, p[1] + d[0] * h], [p[0] + d[0] * -h * .3, p[1] + d[1] * -h * .3], [p[0] + d[1] * h, p[1] - d[0] * h]]), 4) }) }
// A small sailing boat far away: 0, 0 is the water at the mast.
const farSail = (x, y, k, c = 'R', c2 = 'S', c3 = 'O') => at('farsail', x, y, k, 2, () => { r(c2, B('0,-290! -58,-200 -108,-40! 0,-20!'), 5); r(c, B('0,-262! 50,-170 100,-42! 0,-20!'), 5); ink(L('0,-20 0,-304'), 6); r(c3, B('-126,-40! 0,-28 132,-44! 96,16! -92,16!'), 5) })
// A surfboard that stands on its tail at x, y; v chooses its shape and pattern.
const surfboard = (x, y, k, rot, cs, v = 0) => at('surfboard', x, y, k, rot, () => { const s = B(['0,-640! 56,-540 82,-380 80,-180 54,-40 26,0! 0,-8 -26,0! -54,-40 -80,-180 -82,-380 -56,-540', '0,-560! 60,-500 92,-360 90,-180 66,-60 30,-20! 0,-54! -30,-20! -66,-60 -90,-180 -92,-360 -60,-500', '0,-680 44,-650 74,-540 78,-260 66,-60 0,0 -66,-60 -78,-260 -74,-540 -44,-650'][v]); r(cs[0], s)
  within(s, () => { if (v === 0) { r(cs[1], B('-120,-470! -20,-440 60,-380 120,-300! 120,-190! 40,-280 -40,-340 -120,-370!')); r(cs[2], B('-120,-370! -40,-340 40,-280 120,-190! 120,-90! 30,-190 -50,-240 -120,-270!')) } if (v === 1) { r(cs[1], P('-120,-420 120,-420 120,-330 -120,-330')); r(cs[2], P('-120,-250 120,-250 120,-160 -120,-160')) } if (v === 2) { r(cs[1], P('-30,-700 30,-700 30,20 -30,20')); r(cs[2], STAR(0, -470, 48)) } }); ink(s); if (v < 2) ink(L(['0,-610 0,-20', '0,-530 0,-70'][v]), 4) })
// A picnic basket and a striped beach bag with a towel in it; x, y is the foot.
const hamper = (x, y, k) => at('hamper', x, y, k, 0, () => { const s = B('-150,-130! 150,-130! 132,0! 0,12 -132,0!'); at('grip', 0, 0, 1, 0, () => r('B', T('-112,-128 -106,-190 -62,-248 0,-266 62,-248 106,-190 112,-128', [17, 17], 0, 1, false))); r('R', B('-120,-140! -70,-176 -10,-160 40,-180 118,-140! 0,-120')); r('O', s); within(s, () => { for (const y of [-92, -48]) ink(O([[-170, y], [0, y + 12], [170, y]]), 5); each(9, i => each(3, j => ink(L([[-140 + i * 36 + j % 2 * 18, -128 + j * 44], [-138 + i * 35 + j % 2 * 18, -100 + j * 44]]), 4))) }); r('Y', B('-160,-146! 0,-126 160,-146! 158,-112! 0,-92 -158,-112!')) })
const beachbag = (x, y, k) => at('beachbag', x, y, k, 0, () => { at('bagstrap', 0, 0, 1, 0, () => r('R', T('-96,-150 -94,-250 -58,-326 0,-350 58,-326 94,-250 96,-150', [16, 16], 0, 1, false)))
  r('U', B('-54,-150! -60,-232! -30,-246 16,-234! 20,-150!')); ink(O('-44,-216 -26,-224 -10,-220'), 4); r('O', RR(-10, -258, 58, 126, 16)); r('M', P('-2,-258 40,-258 38,-296 0,-296')); ink(L('-10,-202 48,-202'), 5)
  const s = B('-128,-180! 0,-150 128,-180! 112,-10! 0,14 -112,-10!'); r('Y', s); within(s, () => r('R', B('-140,-128! 0,-98 140,-128! 140,-70! 0,-40 -140,-70!'))); ink(s) })
const flipflops = (x, y, k, c = 'U', c2 = 'Y') => at('flipflops', x, y, k, 0, () => { for (const [a, b, t] of [[-50, 0, -10], [52, -14, 12]]) at('sole', a, b, 1, t, () => { r(c, B('0,-84 38,-66 42,-20 30,30 32,66 0,86 -32,66 -30,30 -42,-20 -38,-66')); ink(O('-36,-4 -20,-36 0,-54 20,-36 36,-4'), 8) }) })
// A broken rock edge from point to point: straight runs with ledges, `j` how rough.
const crag = (t, step = 70, j = 14) => steps(pp(t), step).map(([x, y], i, l) => i === 0 || i === l.length - 1 ? [x, y] : [x + rnd(-j, j), y + rnd(-j, j)])
// Sea pinks: a cushion of narrow leaves and round heads on stems, each head its own size and height.
const thrift = (x, y, k, heads, c = 'P', c2 = 'R') => at('thrift', x, y, k, 0, () => { for (const [a, b] of heads) ink(O([[a * .3, -20], [a * .7, b * .55], [a, b]]), 6)
  heads.forEach(([a, b, q = 40], i) => { r(i % 2 ? c2 : c, BUMP(each2(9, j => pol(a, b, q * (j % 2 ? .92 : 1), j * 40 - 90)), .34), 5); ink(BUMP(each2(4, j => pol(a, b + 3, q * .5, 200 + j * 47)), .5, false), 4); r('G', B([cr([a - q * .55, b + q * .78]), [a, b + q * .62], cr([a + q * .55, b + q * .78]), [a, b + q * 1.25]]), 5) })
  r('G', B('-160,24! -146,-30 -84,-64 0,-74 84,-64 146,-30 160,24! 0,40')); for (const [a, b, q] of [[-110, -6, -14], [-66, -20, -10], [-20, -8, -4], [28, -22, 4], [74, -6, 10], [116, -8, 14], [-40, 14, -6], [52, 16, 6]]) ink(L([[a, b], [a + q, b - 26]]), 5) })
// Water that laps against a hull: small crests along the waterline w (left to right), on both sides it runs on to the edge of the page.
const lap = (c, w, step = 130, up = 26, sag = 16, dy = 34, y2 = 1510, wd) => { const s = (w[0][0] < w.at(-1)[0] ? w : [...w].reverse()).map(([x, y]) => [x, y - dy]), a = s[0], z = s.at(-1), n0 = Math.ceil((a[0] + 40) / step), n1 = Math.ceil((1540 - z[0]) / step), l = [...each2(n0, i => [mix(-40, a[0], i / n0), a[1] + rnd(-6, 6)]), ...steps(s, step), ...each2(n1, i => [mix(z[0], 1540, (i + 1) / n1), z[1] + rnd(-6, 6)])]; const p = l.map(([x, y], i) => [x, y - up * [1, .5, .8, .4][i % 4]]), out = [['M', ...p[0]]]
  for (let i = 0; i + 1 < p.length; i++) { const [q, e] = [p[i], p[i + 1]], x = e[0] - q[0]; out.push(['C', q[0] + x * .2, q[1] + sag * 1.4, e[0] - x * .45, Math.max(q[1], e[1]) + sag * 1.6, ...e]) } r(c, [...out, ['L', 1540, y2], ['L', -40, y2], ['Z']], wd) }
// The wave a bow pushes up: it runs along the side and curls over in front, with a few drops.
const splash = (x, y, k, rot = 0, c = 'S') => at('splash', x, y, k, rot, () => { r(c, B('-300,34! -190,10 -90,-20 -10,-74 70,-112 140,-94 156,-46 118,-24! 112,-58 76,-62 58,-24 84,14 170,34! 20,58 -150,54'), 5); ink(O('-200,30 -80,8 10,-44 64,-80'), 4); ink(O('-120,36 -30,18 24,-14'), 4) })
// Lines that run with the water in the troughs between the crests of chop().
const streaks = (y, cs, n = 2, gap = 44, sag = 40) => { for (let i = 0; i + 1 < cs.length; i++) { const [a, b] = [cs[i], cs[i + 1]], w = b[0] - a[0]; each(n, k => { const f = u => [a[0] + w * u, y - mix(a[1], b[1], u) + (k + 1) * gap + sag * 1.5 * 4 * u * (1 - u) * .8], s = [.12, .24][k % 2], e = [.8, .66][k % 2]; ink(O([f(s), f(mix(s, e, .33)), f(mix(s, e, .66)), f(e)]), 5) }) } }
// The foam of a breaking wave: one band along the crest, its lower edge a row of long round lobes, large and small, that lean the way of the wave.
const foam = (path, sizes, h, c = 'S', w = 6, th = 40) => { const t = pp(path), all = sizes.reduce((a, b) => a + b, 0), cut = [0]; for (const q of sizes) cut.push(cut.at(-1) + q / all); const at1 = u => along(t, Math.min(1, u)), up = each2(21, i => { const u = i / 20, q = at1(u), k = th * Math.min(1, .2 + u * 5) * (1 - .35 * u ** 3); return [q.p[0] + q.t[1] * k, q.p[1] - q.t[0] * k] }), lines = [], s = O([cr(up[0]), ...up.slice(1, -1), cr(up[20])]), e = at1(1); s.push(['C', ...[e.p[0] + e.t[0] * th * .7 + (up[20][0] - e.p[0]) * .8, e.p[1] + e.t[1] * th * .7 + (up[20][1] - e.p[1]) * .8], e.p[0] + e.t[0] * th * .7, e.p[1] + e.t[1] * th * .7, ...e.p])
  for (let i = sizes.length - 1; i >= 0; i--) { const a = at1(cut[i]), b = at1(cut[i + 1]), m = at1((cut[i] + cut[i + 1]) / 2), d = m.t, g = [-d[1], d[0]], wd = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]), q = h * (.3 + .7 * sizes[i]), f = (o, x, y) => [o[0] + d[0] * x + g[0] * y, o[1] + d[1] * x + g[1] * y]
    s.push(['C', ...f(b.p, wd * .06, q * 1.1), ...f(a.p, wd * .02, q * 1.25), ...a.p]); if (sizes[i] > .6) lines.push([f(a.p, wd * .3, -th * .2), f(a.p, wd * .42, q * .3), f(a.p, wd * .68, q * .56), f(a.p, wd * .86, q * .4), f(a.p, wd * .74, q * .22)]) }
  r(c, [...s, ['Z']], w); for (const x of lines) ink(O(x), 4) }
// The foam along the lip of a breaker: billows of the given sizes side by side, each closed towards the next by a single bent
// line; the last breaks up into points. th: how far it stands over the path, h0 and h1: how low the billows hang.
const lipFoam = (path, sizes, th0 = 56, h0 = 62, h1 = 62, c = 'M', k = 1) => { const all = sizes.reduce((a, q) => a + q, 0), cut = sizes.reduce((a, q) => [...a, a.at(-1) + q / all], [0]).map(q => q * .93), at1 = u => { const { p, t } = along(path, Math.min(1, u)); return { p, g: [-t[1], t[0]], t } }, o = (u, d) => { const { p, g } = at1(u); return [p[0] + g[0] * d, p[1] + g[1] * d] }, th = u => -th0 * Math.min(1, .3 + u * 4)
  const joint = u => u <= 0 || u >= 1 ? [] : [o(u, th(u) * .35)].map(([x, y]) => [x - at1(u).t[0] * 12 * k, y - at1(u).t[1] * 12 * k]), lobe = i => { const [a, z] = [cut[i], cut[i + 1]], h = h0 + h1 * sizes[i], up = each2(7, j => { const u = mix(a, z, j / 6); return o(u, th(u)) }), w = z - a; return SB([cr(up[0]), ...up.slice(1, -1), cr(up[6]), ...joint(z), cr(o(z, 8)), o(z - w * .04, h * .62), o(z - w * .3, h), o(z - w * .68, h * .98), o(a + w * .04, h * .56), cr(o(a, 8)), ...joint(a)]) }
  bold(() => { r(c, lobe(0)); at('lobes', 0, 0, 1, 0, () => { for (let i = 1; i < sizes.length; i++) r(c, lobe(i))
    const [e, f] = [o(.93, th(.93)), o(.93, 8)], q = (x, y) => [e[0] + x * k, e[1] + y * k]; r(c, SB([cr(e), q(44, 56), q(62, 130), cr(q(34, 214)), q(18, 160), cr(q(-4, 138)), q(-22, 176), cr(q(-62, 206)), q(-48, 156), cr(q(-56, 122)), q(-86, 134), cr(q(-128, 128)), q(-92, 92), cr(f), o(.895, -24 * k)])) }) }, 4)
  sizes.forEach((_, i) => { const a = cut[i], w = cut[i + 1] - a; ink(SO([o(a + w * .24, 30 * k), o(a + w * .42, 62 * k), o(a + w * .7, 58 * k), o(a + w * .8, 26 * k)]), 4) }) }
// Drops of spray: [x, y, size, the way they fly] each.
const spray = (t, c = 'S') => t.forEach(([x, y, q, a]) => at('drop', x, y, q / 30, a, () => r(c, B('-52,0! -20,-14 10,-28 32,0 10,28 -20,14'), 5)))
// A net float that rides whole on the water, with its stick and two rings of ripples.
const bob = (x, y, k, a, c, c2) => at('bob', x, y, k, 0, () => { at('tilt', 0, 0, 1, a, () => bold(() => { ink(L('0,-150 0,-236'), 15); const s = B('0,-160! 40,-146 62,-84 62,-20 40,30 0,44 -40,30 -62,-20 -62,-84 -40,-146'); r(c, s); within(s, () => r(c2, B('-90,-92! 0,-72 90,-92! 90,-26! 0,-4 -90,-26!'))); ink(s) }, 3)); ink(O('-104,26 -60,48 0,56 60,48 104,26'), 5); ink(O('-60,74 0,84 60,74'), 4) })
// A pebble: x, y is its foot; three shapes, each with its own vein.
const pebble = (x, y, w, v = 0, c = 'E') => at('pebble', x, y, w / 100, 0, () => { r(c, B(['-50,-6 -40,-34 -6,-46 34,-38 52,-14 36,4 -20,8', '-54,-2 -48,-20 -10,-32 40,-26 56,-8 30,6 -26,8', '-36,-4 -44,-30 -18,-60 20,-56 40,-28 34,0 0,8'][v % 3])); ink(O(['-30,-20 -4,-30 24,-24', '-28,-10 6,-18 36,-12', '-20,-36 2,-24 6,-6'][v % 3]), 4) })
// A blue mussel, open a little.
const mussel = (x, y, k, rot, c = 'U', c2 = 'P') => at('mussel', x, y, k, rot, () => { r(c2, B('-120,20! -60,60 40,74 110,44 124,6!')); r(c, B('-124,16! -90,-40 -10,-74 80,-60 128,-6! 112,26 40,40 -50,36')); ink(O('-100,8 -40,-34 40,-42 104,-12'), 4); ink(O('-84,18 -20,-8 50,-8 100,10'), 4) })
// ---- second set of helpers
// A rounder curve for outlines with uneven steps (centripetal): SB closed, SO open; corners with "!" as in B and O.
const round = p => { const out = [['M', ...p[0]]], n = p.length, D = (a, b) => Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])) || 1e-3
  if (n === 2) return [...out, ['L', ...p[1]]]
  for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]], k = D(b, c); let h1, h2
    if (a) { const e = D(a, b); h1 = [0, 1].map(q => (e * e * c[q] - k * k * a[q] + (2 * e * e + 3 * e * k + k * k) * b[q]) / (3 * e * (e + k))) }
    if (d) { const e = D(c, d); h2 = [0, 1].map(q => (e * e * b[q] - k * k * d[q] + (2 * e * e + 3 * e * k + k * k) * c[q]) / (3 * e * (e + k))) }
    h1 ??= [0, 1].map(q => mix(b[q], h2[q], .6)); h2 ??= [0, 1].map(q => mix(c[q], h1[q], .6)); out.push(['C', ...h1, ...h2, ...c]) }
  return out }
const marks = t => typeof t === 'string' ? t.trim().split(/\s+/).map(q => { const p = q.replace('!', '').split(',').map(Number); return q.endsWith('!') ? cr(p) : p }) : t
const SO = t => { const p = marks(t), out = [['M', ...p[0]]]; let run = [p[0]]; for (let i = 1; i < p.length; i++) { run.push(p[i]); if (p[i].corner || i === p.length - 1) { out.push(...round(run).slice(1)); run = [p[i]] } } return out }
const SB = t => { const p = marks(t), f = p.findIndex(q => q.corner); if (f >= 0) return [...SO([...p.slice(f), ...p.slice(0, f), p[f]]), ['Z']]; const n = p.length, l = round([p[n - 2], p[n - 1], ...p, p[0], p[1], p[2]]); return [['M', ...p[0]], ...l.slice(3, 3 + n), ['Z']] }
// A palm frond: the midrib leaves x, y at the angle a and arches over by `hang` degrees; n broad leaflets a side sweep towards the end
// and taper to a point, the frond runs out in a point itself. w: how long the leaflets are, to l.
const frond = (x, y, a, l, hang = 60, c = 'G', n = 6, w = .3) => { const s0 = cos(a) >= 0 ? 1 : -1, rib = [[x, y]]; for (let i = 0; i < 24; i++) rib.push(pol(...rib[i], l / 24, a + s0 * hang * ((i + .5) / 24) ** 1.15))
  const at1 = u => { const f = Math.max(0, Math.min(23.999, u * 24)), i = Math.floor(f), A = rib[i], Z = rib[i + 1]; return { p: [mix(A[0], Z[0], f - i), mix(A[1], Z[1], f - i)], d: Math.atan2(Z[1] - A[1], Z[0] - A[0]) * 180 / Math.PI } }, end = rib[24]
  // the leaflets of one side: root on the rib, tip, and the notch before the next one
  const row = side => { const low = side === s0; return each2(n, i => { const t = i / (n - 1), u1 = .1 + .72 * (i + 1) / n, h = l * w * (low ? 1.08 : .92) * (.52 + .56 * sin(14 + 136 * t) - .2 * t), A = at1(.1 + .72 * i / n), Z = at1(u1), tip = pol(...A.p, h, A.d + side * (low ? mix(56, 32, t) : mix(50, 26, t))); tip[1] += h * (low ? .07 : .04); return { tip, N: pol(...Z.p, h * mix(.2, .16, t), Z.d + side * 60), side } }) }
  const bow = (p, q, k) => { const v = [q[0] - p[0], q[1] - p[1]]; return [[p[0] + v[0] * .33 + v[1] * k, p[1] + v[1] * .33 - v[0] * k], [p[0] + v[0] * .7 + v[1] * k, p[1] + v[1] * .7 - v[0] * k]] }
  const side = s => { const o = []; let p = [x, y]; row(s).forEach(f => { o.push([p, ...bow(p, f.tip, -.15 * s), f.tip], [f.tip, ...bow(f.tip, f.N, -.03 * s), f.N]); p = f.N }); o.push([p, ...bow(p, end, -.13 * s), end]); return o }
  const out = [['M', x, y]]; for (const [, a1, a2, q] of side(1)) out.push(['C', ...a1, ...a2, ...q]); for (const [p, a1, a2] of side(-1).reverse()) out.push(['C', ...a2, ...a1, ...p]); r(c, [...out, ['Z']]); ink(SO([5, 9, 13, 17].map(i => rib[i])), 5) }
// ---- helpers of batch B
// A gull that rests on a bollard and looks to the right; its feet are at x, y.
const gullB = (x, y, k) => at('gullb', x, y, [-k, k], 0, () => { for (const a of [-14, 22]) { ink(L([[a, -46], [a - 2, 0]]), 8); ink(L([[a - 14, 2], [a + 6, 2]]), 7) }
  r('O', B('-96,-262! -150,-256 -186,-226! -178,-216 -150,-220 -92,-214!'))
  r('S', B('-104,-216! -112,-250 -90,-282 -50,-280 -24,-252 -16,-206! 34,-186 90,-150 160,-110! 100,-74 40,-44 -20,-42 -66,-66 -90,-112 -92,-168 -96,-206!')); r('E', B('-22,-168! 20,-190 90,-160 214,-96! 140,-82 60,-78 0,-104 -26,-136!')); ink(O('10,-116 70,-102 136,-100'), 4); ink(O('0,-142 60,-130 114,-124'), 4); dot(-72, -244, 7) })
// Turns of rope round a post: x, y is the middle of the top edge, w half the width, h how thick the rope, n how many turns.
const turnsB = (x, y, w, h, n, sag = 14, c = 'Y', k = 4) => { for (let i = n - 1; i >= 0; i--) { const t = y + i * h; r(c, B([cr([x - w, t]), [x, t + sag], cr([x + w, t]), [x + w + h * .3, t + h * .5], cr([x + w, t + h]), [x, t + h + sag], cr([x - w, t + h]), [x - w - h * .3, t + h * .5]])); const m = Math.round(w * 2 / 46); each(m, j => { const u = (j + .5) / m * 2 - 1, a = x + u * w * .94, b = t + h * .5 + sag * (1 - u * u); ink(O([[a - h * .18, b + h * .2], [a - h * .02, b], [a + h * .18, b - h * .2]]), k) }) } }
// The same way with points at even distances, so that the strands of a rope are all alike.
const even = (t, n = 16) => { const p = pp(t), l = each2(90, i => along(p, i / 89).p), len = l.reduce((a, q, i) => i ? a + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0, 0); return steps(l, len / n) }
// A ribbon of kelp with ruffled edges and a midrib.
const kelpB = (c, t, w, n = 9) => { const e = s => each2(n + 1, i => { const { p, t: d } = along(pp(t), i / n), u = i / n, h = w / 2 * (u < .15 ? .12 + 5.8 * u : 1 - .5 * u ** 3) * ((i + (s > 0)) % 2 ? 1.18 : .74); return i === n ? cr(p) : [p[0] - d[1] * h * s, p[1] + d[0] * h * s] }), a = e(1), b = e(-1).slice(0, -1).reverse(); a[0] = cr(a[0]); b[b.length - 1] = cr(b.at(-1)); r(c, SB([...a, ...b])); ink(O(each2(8, i => along(pp(t), .04 + i * .12).p)), 4) }
// A heap of round billows: the outline of all circles [x, y, r] together, seen from the middle cx, cy; where two of them meet, the
// line of the one in front runs on inwards as a curl. For storm clouds and heaped foam.
const heapA = (c, cx, cy, cs, turn = 46, w, k = 4) => { const n = 360, hit = each2(n, i => { const a = i * 360 / n, dx = cos(a), dy = sin(a); let best = 0, who = 0; cs.forEach(([x, y, q], j) => { const px = x - cx, py = y - cy, b = px * dx + py * dy, e = b * b - (px * px + py * py - q * q); if (e >= 0 && b + Math.sqrt(e) > best) { best = b + Math.sqrt(e); who = j } }); return [cx + dx * best, cy + dy * best, who] }); r(c, P(hit.map(([x, y]) => [x, y])), w)
  for (let i = 0; i < n; i++) { const p = hit[i], q = hit[(i + 1) % n]; if (p[2] === q[2] || p[0] < 40 || p[0] > 1460 || p[1] < 30) continue; const [x, y, l] = cs[Math.max(p[2], q[2])], s = p[2] > q[2] ? 1 : -1, a = Math.atan2(p[1] - y, p[0] - x) * 180 / Math.PI; ink(O(each2(8, m => pol(x, y, l * (1 - .05 * m * m / 49 * 3), a + s * turn * m / 7))), k) } }
// A standing herring gull that looks to the left, feet at x, y: round head, long bill with its hook, folded wing, black tail feathers.
const gullA = (x, y, k, f = 1, c = 'S', c2 = 'E', c3 = 'O', bk = 1) => at('gull', x, y, [k * f, k], 0, () => { for (const a of [-14, 24]) { ink(L([[a, -46], [a - 2, 0]]), 9); ink(L([[a - 16, 2], [a + 6, 2]]), 8) }
  at('bill', -96, -231, bk === 1 ? [.86, 1] : bk, 0, () => r(c3, SB('0,25! -34,17 -60,20! -76,34! -92,18 -82,-2 -50,-14! 0,-25!')))
  r(c, SB('-104,-208! -92,-232 -106,-252! -96,-274 -72,-286 -44,-280 -26,-256 -20,-218 16,-194 80,-160 170,-104! 120,-78 60,-48 -10,-42 -60,-66 -84,-114 -86,-168 -96,-200'))
  r(c2, SB('-34,-172! 6,-190 70,-160 196,-90! 140,-82 70,-74 6,-92 -28,-128')); ink(SO('4,-118 60,-104 130,-98'), 4); ink(SO('4,-146 60,-134 110,-122'), 4); dot(-74, -250, 7) })
// The same gull with a slim straight bill, about as long as its head and hooked only at the tip. nod: how far the head is bent down (or, below
// 0, raised); lean: how the body is tilted over the legs.
const gullC = (x, y, k, f = 1, { nod = 0, lean = 0, c = 'S', c2 = 'E', c3 = 'O', swim = false } = {}) => at('gull', x, y, [k * f, k], 0, () => { if (!swim) for (const a of [-16, 26]) { ink(L([[a, -50], [a - 2, -4]]), 9); ink(SO([[a - 22, 0], [a - 2, -5], [a + 9, 0]]), 8) }
  const tip = (p, a, [x0, y0]) => [x0 + (p[0] - x0) * cos(a) - (p[1] - y0) * sin(a), y0 + (p[0] - x0) * sin(a) + (p[1] - y0) * cos(a)], body = p => tip(p, -lean, [0, -60]), head = p => body(tip(p, -nod, [-50, -214])), H = t => marks(t).map(p => p.corner ? cr(head(p)) : head(p)), W = t => marks(t).map(p => p.corner ? cr(body(p)) : body(p))
  at('bill', 0, 0, 1, 0, () => r(c3, SB(H('-92,-270! -140,-262 -178,-252 -196,-240 -194,-222! -182,-226 -150,-222 -92,-220!'))))
  r(c, SB([...H('-98,-216! -106,-244 -96,-276! -78,-296 -50,-302 -22,-290 -6,-262'), ...W('2,-218 24,-190 84,-144 168,-98! 176,-82! 130,-68 60,-46 -8,-42 -58,-62 -88,-106 -94,-160'), ]))
  r(c2, SB(W('-34,-164! -14,-188 16,-198 56,-182 120,-142 214,-86! 140,-76 66,-72 4,-90 -30,-124'))); ink(SO(W('6,-116 62,-102 128,-94')), 4); ink(SO(W('6,-144 62,-130 112,-118')), 4); dot(...head([-68, -262]), 7) })
// ---- helpers of batch coastB (small wave)
// A pair of flip-flops that lie flat on the ground, seen from above at a slant: thickness below, the strap over the toe end.
const solesB = (x, y, k, c = 'U', c2 = 'Y') => at('soles', x, y, k, 0, () => { for (const [a, b, t, f] of [[-34, -48, -72, 1], [30, 52, -98, -1]]) at('sole', a, b, [f * .84, .96], t, () => { r(c, SB('4,-134 48,-120 62,-66 48,4 48,76 36,122 0,136 -36,122 -46,76 -44,4 -60,-62 -46,-116'))
  r(c2, SB('4,-106! 34,-74 58,-24 64,34! 34,46! 28,4 4,-50! -20,4 -28,46! -60,34! -54,-24 -26,-74')) }) })
// A pinwheel on a long stick in a little heap of sand; x, y is the foot.
const millB = (x, y, k, c = 'R', c2 = 'Y') => at('mill', x, y, k, 0, () => { ink(L('0,10 4,-262'), 17); r('S', SB('-104,26! -60,-14 0,-32 60,-12 108,26! 0,42'))
  at('wheel', 4, -276, 1, 14, () => { bold(() => each(4, i => at('sail', 0, 0, 1, i * 90, () => { r(c, SB('0,0! 0,-128! 60,-100 96,-44! 50,-10')); r(c2, SB('0,0! 0,-128! 34,-86 34,-40')) })), 4); r('S', E(0, 0, 18)) }) })
// A beach ball whose seams run together at a cap that is turned a little to us.
const ballB = (x, y, q, cs) => at('ball', x, y, q / 100, 0, () => { const c = E(0, 0, 100), p = [18, -48], n = cs.length, sm = i => { const a = -110 + i * 360 / n, e = pol(0, 0, 104, a), m = [mix(p[0], e[0], .5), mix(p[1], e[1], .5)], o = [m[0] * 1.24 - p[0] * .24, m[1] * 1.24 - p[1] * .24]; return [o, e] }
  r(cs[0], c); within(c, () => each(n, i => { const [o, e] = sm(i), [u, w] = sm(i + 1), g = pol(0, 0, 170, -110 + (i + .5) * 360 / n); r(cs[i], SB([cr(p), o, cr(e), cr(g), cr(w), u])) })); ink(c); r('S', E(...p, 17, 14, 20)) })
// Netting on a face w by h: only its knots are drawn, in staggered rows, so that the face stays one area.
const knots = (f, w, h, n, m, skip = () => false, k = 4) => { const a = w / n, b = h / m; for (let j = 0; j < m; j++) for (let i = 0; i < n - j % 2; i++) { const x = (i + .5 + j % 2 * .5) * a, y = (j + .5) * b; if (skip(x, y)) continue; ink(f(L([[x - a * .3, y - b * .36], [x + a * .3, y + b * .36]])), k); ink(f(L([[x + a * .3, y - b * .36], [x - a * .3, y + b * .36]])), k) } }
// Netting as one continuous mesh: rows of zigzags whose points nearly meet, so that the face stays one area. Every line ends well
// before the edge and before what `skip` leaves free.
const zigzags = (f, w, h, n, m, skip = () => false, k = 4) => { const a = w / (2 * n), b = h / m; for (let j = 0; j <= m; j++) { let run = []; const end = () => { if (run.length > 1) ink(f(L(run)), k); run = [] }; for (let i = 0; i <= 2 * n; i++) { const x = i * a, d = (i + j) % 2 ? 1 : -1, y = j * b + d * b * .35; if (y < -.001 * h || y > h * 1.001 || skip(x, y)) end(); else run.push([x, y]) } end() } }
const inset = (f, q) => sh => f(sh.map(([o, ...a]) => [o, ...a.map(v => v + q)]))
const netB = (c, f, w, h, n, m, skip = () => false, q = .075) => { r(c, f(Q(0, 0, w, h))); knots(inset(f, q), w - 2 * q, h - 2 * q, n, m, (x, y) => skip(x + q, y + q)) }
// The way in: a hoop round a dark hole.
const funnelB = (f, a, b, up) => { const e = (q, y, t) => [q * cos(t), y + q * sin(t)], ring = (q, y) => f(P(each2(32, i => e(q, y, i * 11.25)))); r('Y', ring(a, 0)); r('B', ring(b, up)); ink(ring(a, 0), 8) }
// Sea pinks: narrow leaves in a tuft, bare bent stems, each head a loose half ball on its papery cup; [x, y, size, tilt, bud].
const thriftB = (x, y, k, heads, c = 'P', c2 = 'R', c3 = 'G', tall = 1) => at('thriftb', x, y, k, 0, () => { for (const [a, b, q, t] of heads) ink(SO([[a * .18, 0], [a * .5, b * .5], [a, b + q * .4]]), 7)
  heads.forEach(([a, b, q, t, bud], i) => at('head', a, b, q / 40, t, () => { if (bud) { r(c2, SB('-14,24! -34,4 -30,-26 0,-56! 30,-26 34,4 14,24! 0,28')); ink(SO('-32,2 -14,-12 0,4 14,-12 32,2'), 4); return }
    r(i % 2 ? c2 : c, [...BUMP('-44,18 -52,-8 -36,-34 -8,-46 22,-40 46,-18 44,16', .36, false), ['C', 24, 32, -24, 32, -44, 18], ['Z']]); for (const l of ['-22,14 -26,-4 -20,-20', '0,16 0,-8 4,-28', '22,14 26,0 22,-14']) ink(SO(l), 4) }))
  for (const [i, [a, l, b, w]] of [[-84, -76, 60, 44], [80, 76, 56, 44], [-46, -44, 92, 46], [42, 44, 96, 46], [-2, -6, 104, 48]].entries()) r(c3, SB([cr([a - w / 2, 40]), [a - w * .4 + l * .3, 24 - b * .5 * tall], cr([a + l, 24 - b * tall]), [a + w * .6 + l * .3, 24 - b * .45 * tall], cr([a + w / 2, 40])]), 5) })
// A child from behind, feet at x, y, both arms up, a winder in each hand (their places: KIDB).
const KIDB = [[-226, -640], [242, -690]], kidB = (x, y, k) => at('flyer', x, y, k, 0, () => {
  // legs from behind: hollow of the knee, calf, narrow ankle, the heel, and the front of the foot that shows past it on the outside
  const legB = s => SB([[82, -200, 1], [80, -146], [77, -120], [78, -90], [70, -52], [62, -32], [78, -24], [98, -8], [94, 5], [72, 9], [50, 15], [31, 8], [27, -8], [35, -32], [30, -58], [24, -92], [26, -122], [23, -146], [20, -200, 1]].map(([a, b, c]) => c ? cr([a * s, b]) : [a * s, b]))
  for (const s of [1, -1]) { r('S', legB(s)); ink(SO([[66 * s, -138], [52 * s, -131], [38 * s, -139]]), 4); ink(SO([[42 * s, -48], [45 * s, -30], [40 * s, -14]]), 4); ink(SO([[56 * s, -48], [55 * s, -30], [62 * s, -14]]), 4) }
  // shorts with two pockets
  r('U', SB('-74,-300! 74,-300! 88,-240 100,-172! 58,-157 17,-164! 0,-216! -17,-164! -58,-157 -100,-172! -88,-240')); ink(L('0,-216 0,-246'), 5); for (const s of [-1, 1]) ink(L([[s * 28, -256], [s * 30, -218], [s * 48, -210], [s * 64, -220], [s * 60, -258]]), 4)
  // neck and bare arms, bent at the elbow, then the shirt: striped back, short sleeves that run up to the collar
  r('S', P('-28,-548 28,-548 36,-466 -36,-466'))
  r('S', T('-112,-472 -178,-498 -214,-552 -226,-636', [35, 35, 30, 23], 0, 1, false)); r('S', T('112,-484 184,-530 222,-592 242,-688', [35, 35, 30, 23], 0, 1, false))
  const back = SB('-36,-486! 0,-468 36,-486! 58,-432 80,-384! 73,-338 80,-284! 0,-270 -80,-284! -73,-338 -80,-384! -58,-432')
  within(back, () => each(5, i => { const y = -500 + i * 45, e = i === 4 ? 60 : 45; r(i % 2 ? 'R' : 'Y', B([cr([-120, y]), [0, y + 13], cr([120, y]), cr([120, y + e]), [0, y + e + 13], cr([-120, y + e])])) })); ink(back)
  r('R', SB('-36,-486! -78,-510 -130,-532! -154,-490 -166,-440! -116,-416 -80,-384! -58,-432')); r('R', SB('36,-486! 74,-514 114,-546! 148,-512 172,-464! 120,-420 80,-384! 58,-432'))
  ink(SO('-196,-476 -186,-492 -188,-508'), 4); ink(SO('204,-510 194,-522 194,-538'), 4); ink(SO('-92,-426 -104,-446 -124,-458'), 4); ink(SO('92,-428 106,-450 126,-466'), 4)
  // the head looks up at the kites: hair cut at the nape, a sun hat with a ribbon
  at('hathead', 3, 14, 1, 2, () => { r('B', SB('-64,-640! -78,-596 -74,-546 -48,-522! -30,-532 -16,-516! 0,-530 18,-513! 34,-509 52,-516! 74,-546 78,-596 64,-640!')); for (const l of ['-46,-596 -52,-572 -46,-548', '-16,-588 -20,-566 -15,-542', '16,-588 20,-566 17,-542', '46,-596 52,-572 48,-548']) ink(SO(l), 4)
    r('Y', SB('-64,-660! -62,-712 -36,-744 0,-750 36,-744 62,-712 64,-660! 0,-640')); r('R', SB('-65,-690! 0,-670 65,-690! 67,-640! 0,-616 -67,-640!')); r('Y', SB('-104,-634! -84,-652 -66,-652! 0,-630 66,-652! 84,-652 104,-634! 76,-600 0,-588 -76,-600')) })
  for (const [i, [a, b]] of KIDB.entries()) at('grip', a, b - 14, 1, [-14, 16][i], () => { r('L', RR(-78, -22, 156, 42, 14)); r('S', SB('-26,28! -38,2 -36,-20 -22,-28! -18,-38 -4,-38 0,-30! 6,-38 20,-36 22,-26! 36,-20 38,2 26,28! 0,33')); for (const [a, c] of [[-21, -26], [0, -28], [21, -24]]) ink(L([[a, c], [a * .9, c + 18]]), 4) })
})
// ---- helpers of the last round
// A herring gull that stands and looks to the left, feet at x, y: round head, straight bill as long as the head with a small hook, full
// breast, the folded wing, and under its tips the tail that stands out behind. nod: the head bent down; lean: the body tilted.
const gullS = (x, y, k, f = 1, { nod = 0, lean = 0, c = 'S', c2 = 'E', c3 = 'O', swim = false, bk = 1 } = {}) => at('gull', x, y, [k * f, k], 0, () => {
  const turn = (p, a, [x0, y0]) => [x0 + (p[0] - x0) * cos(a) - (p[1] - y0) * sin(a), y0 + (p[0] - x0) * sin(a) + (p[1] - y0) * cos(a)], body = p => turn(p, -lean, [10, -60]), head = p => body(turn(p, -nod, [-60, -214]))
  const on2 = (g, t) => marks(t).map(p => p.corner ? cr(g(p)) : g(p)), W = t => on2(body, t), H = t => on2(head, t)
  if (!swim) for (const a of [-8, 34]) { const [hx, hy] = body([a + 4, -58]); ink(SO([[hx, hy], [a + 3, -26], [a, -4]]), 9); ink(SO([[a - 28, 2], [a - 12, -4], [a, -6], [a + 12, 1]]), 8) }
  at('gulltail', 0, 0, 1, 0, () => r(c, SB(W('60,-130! 150,-118 244,-104! 250,-82 240,-58! 150,-50 40,-46!'))))
  at('bill', 0, 0, 1, 0, () => r(c3, SB(on2(([a, b]) => head([a, -266 + (b + 266) * bk]), '-114,-286! -172,-278! -192,-272 -200,-258! -200,-247 -194,-238! -185,-244 -174,-247! -112,-246!'))))
  r(c, SB([...H('-120,-246! -126,-264 -122,-284! -110,-304 -84,-312 -56,-302 -40,-278 -36,-250'), ...W('-24,-216 10,-192 70,-164 130,-112! 128,-60! 74,-46 20,-41 -30,-46 -74,-70 -104,-112 -118,-160 -116,-204')]))
  r(c2, SB(W('-72,-164! -58,-188 -24,-200 24,-190 86,-162 150,-138 222,-130! 176,-104 124,-88 70,-78 10,-84 -40,-108 -66,-138')))
  ink(SO(W('-10,-112 50,-104 120,-106')), 4); ink(SO(W('-20,-140 40,-134 100,-128')), 4); ink(SO(W('140,-80 176,-84 212,-82')), 4); dot(...head([-90, -274]), 7) })
// A gull on the wing that flies to the left, x, y is its shoulder. v 0: both wings raised; 1: it banks, one wing up, the near one down.
const gullF = (x, y, k, f = 1, rot = 0, { v = 0, c = 'S', c2 = 'E' } = {}) => at('seagull', x, y, [k * f, k], rot, () => {
  r(c2, SB(v ? '-56,-14! -62,-64 -30,-108 24,-140 84,-160 168,-172! 138,-140 108,-116! 90,-92 62,-72! 44,-40 30,-10!' : '-58,-16! -80,-66 -78,-122 -50,-172 2,-214 74,-240! 58,-198 40,-168! 34,-134 20,-108! 16,-60 20,-10!'))
  r(c, SB('-118,10! -120,-12 -106,-32 -82,-40 -58,-34 -20,-30 40,-24 96,-12! 130,-20 172,-28! 182,-6 176,18! 166,32 150,42! 120,26 90,18! 50,36 0,46 -50,38 -88,26!'))
  ink(SO('104,2 126,2 150,-4'), 4); ink(SO('106,12 128,16 146,24'), 4)
  r(c2, SB(v ? '-52,6! -52,50 -30,88 10,116 66,142 142,160! 122,130 98,108! 90,84 72,66! 64,40 50,14! 0,-6' : '-56,-2! -44,-52 -6,-92 50,-116 124,-132 222,-128! 186,-100 150,-84! 130,-62 100,-52! 84,-24 56,4! 0,16'))
  for (const l of v ? ['-26,40 -4,70 30,92', '4,34 22,60 52,78'] : ['-16,-40 20,-72 70,-90', '4,-20 40,-46 78,-58']) ink(SO(l), 4)
  ink(SB('-114,-14! -136,-10 -156,0! -138,8 -114,10!'), 4, true); dot(-96, -14, 5.5) })
// The foam of a breaking wave as one flowing edge: it follows the crest, `th` units over the path, and breaks up inwards into fingers that grow
// out of it. fingers: [where on the path 0..1, length, width, lean against the normal, how far it curls]; the order is that of the path.
const evenWay = (t, n = 60) => { const l = [['M', ...pp(t)[0]], ...SO(pp(t)).slice(1)], out = [l[0].slice(1)]; for (const [o, ...a] of l.slice(1)) { const p = out.at(-1); if (o === 'L') { out.push(a); continue } each(10, i => { const u = (i + 1) / 10, s = 1 - u; out.push([0, 1].map(k => s ** 3 * p[k] + 3 * s * s * u * a[k] + 3 * s * u * u * a[2 + k] + u ** 3 * a[4 + k])) }) } return steps(out, out.reduce((q, p, i) => i ? q + Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) : 0, 0) / n) }
const crestFoam = (c, path, th, fingers, { k = 4, w, tip = 0, lines = true } = {}) => { const way = evenWay(path), n = way.length - 1, at1 = u => { const f = Math.max(0, Math.min(n - .001, u * n)), i = Math.floor(f), a = way[i], b = way[i + 1]; return { p: [mix(a[0], b[0], f - i), mix(a[1], b[1], f - i)], a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI } }, len = way.reduce((q, p, i) => i ? q + Math.hypot(p[0] - way[i - 1][0], p[1] - way[i - 1][1]) : 0, 0)
  // the outer edge swells a little, long and short by turns
  const outer = [[0, 0]]; { let u = .05, i = 0; while (u < .99) { outer.push([u, th * (i % 2 ? .72 : 1.06) * Math.min(1, .35 + u * 4)]); u += [.06, .045, .075, .05][i % 4]; i++ } }
  const top = outer.map(([u, h]) => { const { p, a } = at1(u); return pol(...p, h, a - 90) }), low = [], mid = []
  fingers.forEach(([u, l, q, lean, curl], i) => { const { p, a } = at1(u), g = [pol(...p, -6, a + 90)], dir = a + 90 - lean, m = 7; for (let j = 0; j < m; j++) g.push(pol(...g[j], l / m, dir + curl * ((j + .5) / m) ** 1.3))
    const s = z => g.slice(1, -1).map((e, j) => { const d = Math.atan2(g[j + 2][1] - g[j][1], g[j + 2][0] - g[j][0]) * 180 / Math.PI, f = (j + 1) / m; return pol(...e, q / 2 * (1 - .55 * f ** 2), d + 90 * z) })
    // the forward side first when one comes back along the path from its end
    const F1 = s(-1), B1 = s(1); low.push([F1, g.at(-1), B1]); mid.push(g) })
  const pts = [cr(at1(0).p), ...top.slice(1)]; if (tip) { const { p, a } = at1(1); pts.push(pol(...p, tip, a)) }
  const foot = (a, b) => { const m = Math.floor((a - b) / .06); for (let j = 1; j < m; j++) { const { p, a: g } = at1(mix(a, b, j / m)); pts.push(pol(...p, 4, g + 90)) } }
  for (let i = low.length - 1; i >= 0; i--) { const [F1, e, B1] = low[i]; pts.push(...F1, e, ...[...B1].reverse()); if (i > 0) { const [f2] = low[i - 1], b = B1[0], f = f2[0]; const gap = Math.hypot(b[0] - f[0], b[1] - f[1]); if (gap > 30) pts.push([(b[0] + f[0]) / 2, (b[1] + f[1]) / 2].map((z, j) => mix(z, at1((fingers[i][0] + fingers[i - 1][0]) / 2).p[j], .3))) } else foot(fingers[i][0] - .03, 0) }
  r(c, SB(pts), w); if (lines) mid.forEach((g, i) => { if (fingers[i][1] < 70) return; ink(SO([pol(...g[0], -th * .12, at1(fingers[i][0]).a + 70), g[1], g[2], g[3], ...(i % 2 ? [g[4]] : [])]), k) }); return at1 }
// Seaweed that forks: node = { way: points, w: half widths, pod: where on the way a bladder sits, kids: [left, right as one goes along] }. One outline
// runs round all of it; the ribs stop before the forks.
const wrack = (c, c2, root, w) => { const at1 = (n, u) => { const l = evenWay(n.way, 24), i = Math.max(0, Math.min(23, Math.floor(u * 24))), a = l[i], b = l[i + 1], f = u * 24 - i, k = u * (n.w.length - 1), j = Math.min(n.w.length - 2, Math.floor(k)); return { p: [mix(a[0], b[0], f), mix(a[1], b[1], f)], d: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, h: mix(n.w[j], n.w[j + 1], k - j) } }
  const side = (n, s, u0, u1) => each2(5, i => { const q = at1(n, mix(u0, u1, i / 4)); return pol(...q.p, q.h, q.d + 90 * s) })
  const walk = (n, top) => { const a = top ? 0 : .3, z = n.kids ? .8 : .97, L0 = side(n, -1, a, z), R0 = side(n, 1, a, z).reverse(); if (!n.kids) { const e = at1(n, 1); return [...L0, pol(...e.p, 6, e.d), ...R0] }
    const [k1, k2] = n.kids.map(k => walk(k)), e = at1(n, 1), x = k1.at(-1), y = k2[0]; return [...L0, ...k1, cr([mix((x[0] + y[0]) / 2, e.p[0], .35), mix((x[1] + y[1]) / 2, e.p[1], .35)]), ...k2, ...R0] }
  const o = walk(root, true); o[0] = cr(o[0]); o[o.length - 1] = cr(o.at(-1)); const s = SB(o); bold(() => r(c, s, w), 3)
  const pods = (n, top) => { const ends = [[top ? .15 : .34, n.pod ? n.pod - .24 : .78], ...(n.pod ? [[n.pod + .24, n.kids ? .84 : .86]] : [])]; for (const [a, b] of ends) if (b - a > .1) ink(SO(each2(4, i => at1(n, mix(a, b, i / 3)).p)), 4); if (n.pod) { const q = at1(n, n.pod); at('bladder', 0, 0, 1, 0, () => r(c2, E(...q.p, 25, 18, q.d), 5)) } (n.kids || []).forEach(k => pods(k)) }
  pods(root, true) }
// Round drops with a short tail: [x, y, size, the way they fly].
const drops = (t, c) => t.forEach(([x, y, q, a]) => at('drop', x, y, q / 30, a, () => r(c, SB('-58,0! -34,-10 -16,-24 6,-30 28,-20 36,0 28,20 6,30 -16,24 -34,10'), 5)))
export default [
scene('fishingharbor', 'Little Fishing Harbor', () => {
  bg('K'); pen(4, () => { puff('S', 1190, 190, 400, [.12, .3, .36, .18]); land('G', '-10,300 250,210 520,250 760,290 1050,310 1300,270 1510,250', 700) })
  const quay = 640, win = (x, y, w, q, c = 'Y') => { r(c, Q(x, y, w, q), 5); ink(L([[x - 8, y + q + 9], [x + w + 8, y + q + 9]]), 4) }
  pen(5, () => {
    // the front of the town: gable, hipped roof, church, tower house
    r('Y', P('-20,640 -20,400 170,400 170,640')); r('R', P('-20,300 120,300 190,408 -20,408'))
    r('E', P('400,640 400,250 500,250 500,640')); r('R', P('386,256 450,110 514,256')); ink(L('450,110 450,64'), 6); ink(L('436,80 464,80'), 6); at('clock', 0, 0, 1, 0, () => r('Y', E(450, 308, 34))); ink(L('450,308 450,288'), 5); ink(L('450,308 464,316'), 5); r('Y', ARCH(430, 372, 40, 76))
    r('M', P('170,640 170,370 285,250 400,370 400,640')); r('B', P('150,376 285,232 420,376 400,398 285,276 170,398')); win(259, 420, 52, 70)
    // a hedge along the quay between them
    r('M', B('500,640! 500,570! 530,536 580,548! 640,512 730,540! 772,516 822,552! 862,514 904,536! 942,518 980,556! 1020,522 1060,540! 1096,518 1132,554! 1170,530 1206,546! 1206,640!'))
    r('Y', P('1200,640 1200,330 1390,330 1390,640')); r('R', P('1184,338 1295,220 1406,338')); win(1224, 376, 50, 66, 'U'); win(1316, 376, 50, 66, 'U'); r('M', P('1390,640 1390,400 1520,400 1520,640')); r('E', P('1390,408 1430,320 1520,320 1520,408'))
  })
  r('S', Q(-10, quay, 1520, 34)); within(Q(-10, quay + 34, 1520, 80), () => { r('E', Q(-20, quay + 34, 1540, 80), 5); each(9, i => ink(L([[40 + i * 185, quay + 44], [40 + i * 185, quay + 78]]), 4)) })
  r('U', Q(-10, quay + 110, 1520, 800))
  const v = cam(0, 3.4, 0, 0, 13, 1560, 750, 790), b = put3(v, -.55, 0, 9.3, -24, 0, 1), h = hull(b, { L: 7.2, B: 1.25, tb: .72, H: 1.2, up: 1, back: .3, rake: .75, tr: -.05, lift: .3, w: .1, vee: .9 }), F = (o, du) => on(b, o, du)
  // her inside: the far rail is one curve from the stern behind the wheelhouse to the bow
  const inside = SB([...h.edge(1, -1, 0, .93), cr([1312, 702]), [1228, 708], [1073, 724], [950, 737], [743, 751], [555, 746], [465, 735], [377, 723], [291, 713], [200, 714]])
  bold(() => { r('R', inside); r('B', inside); within(inside, () => { r('B', inside); r('Y', h.floor(.5)) })
    // the mast; the wheelhouse stands aft
    r('B', T([b([.27, .7, 0]), b([.27, 4.6, 0])], [18, 14], 0, 1, false)); box(b, ['U', 'E', 'S'], -1.75, .6, -.72, 1.5, 1.95, 1.44)
    for (const [p, w] of [[-1.61, .38], [-1.14, .36], [-.68, .33]]) r('K', F([p, 1.62, -.72], [1, 0, 0])(Q(0, -.62, w, .62))); each(2, i => r('K', F([-.25, 1.62, -.58 + i * .64], [0, 0, 1])(Q(0, -.62, .5, .62))))
    box(b, ['R', 'R', 'O'], -1.92, 2.5, -.88, 1.84, .2, 1.76)
    // boxes for the fish on the foredeck
    box(b, ['U', 'U', 'S'], .5, 1.1, -.42, 1.05, .68, .8); box(b, ['O', 'O', 'S'], .56, 1.78, -.38, .95, .5, .72) }, 4)
  for (const [y, h] of [[1.78, .5], [1.1, .68]]) each(2, i => { const p = b([y > 1.5 ? .72 : .62, y + h * (i ? .36 : .68), y > 1.5 ? -.38 : -.42]), q = b([y > 1.5 ? 1.41 : 1.45, y + h * (i ? .36 : .68), y > 1.5 ? -.38 : -.42]); ink(L([p, q]), 5) })
  // the pennant flies from its staff on the masthead
  { const [x, y] = b([.27, 4.55, 0]); ink(L([[x, y], [x - 2, y - 84]]), 9); r('U', SB([cr([x - 6, y - 78]), [x - 70, y - 70], cr([x - 150, y - 34]), [x - 70, y - 26], cr([x - 5, y - 18])])) }
  // the derrick: its lift comes from the masthead, a block at its tip carries the net with the catch
  { const f = b([.38, 1.5, 0]), t = b([2.4, 3.5, 0]), m = b([.34, 4.35, 0]), x = t[0] - 2, y = t[1]; ink(L([m, t]), 6); bold(() => r('B', T([f, t], [16, 12])), 3)
    ink(L([[x, y + 60], [x, y + 140]]), 7); ink(E(x, y + 22, 9, 12), 6); bold(() => { r('E', E(x, y + 60, 25, 33)) }, 2); dot(x, y + 62, 6)
    const n = SB([cr([x - 14, y + 136]), [x - 34, y + 164], [x - 74, y + 208], [x - 76, y + 252], [x - 42, y + 284], [x, y + 292], [x + 42, y + 284], [x + 76, y + 252], [x + 74, y + 208], [x + 34, y + 164], cr([x + 14, y + 136])])
    bold(() => r('Y', n), 4); for (const [a, c, q] of [[0, 180, 9], [-26, 207, 9], [26, 207, 9], [-50, 235, 8], [0, 235, 9], [50, 235, 8], [-26, 263, 9], [26, 263, 9]]) { ink(L([[x + a - q, y + c - q], [x + a + q, y + c + q]]), 5); ink(L([[x + a + q, y + c - q], [x + a - q, y + c + q]]), 5) } r('S', RR(x - 22, y + 122, 44, 24, 8)) }
  bold(() => { r('S', h.rail(-1, .1)); for (const [s, e, q] of [[0, .3, 'U'], [.3, .8, 'R'], [.8, 1, 'Y']]) r(q, h.strip(s, e, -1)) }, 5)
  each(2, i => { const p = b(h.S([.5, .64][i], .8, -1)); dot(p[0], p[1] - 18, 6); r('E', E(p[0], p[1] + 20, 34)); dot(p[0], p[1] + 20, 5) })
  lap('U', h.edge(.17, -1).map(([x, y], i, l) => [x, y - 34 * (i / (l.length - 1)) ** 2 - 22 * (i / (l.length - 1)) ** 6 - 34 * (1 - i / (l.length - 1)) ** 1.5]), 146, 18, 12, -6)
  { const p = h.S(.75, .72, -1), q = h.S(.9, .72, -1), l = Math.hypot(q[0] - p[0], q[2] - p[2]); words('SF 27', 0, 0, .3, 6, on(b, [p[0], p[1] - .02, p[2] - .02], [(q[0] - p[0]) / l, .1, (q[2] - p[2]) / l], [0, -1, 0])) }
  { const c = crests(6, 26); chop('K', 1100, c, 1510, 26, 5) } pen(4, () => rips('800,1046,62 1240,1046,62 660,1220,70 900,1130,60'))
  // our own quay in front; the mooring line runs from the cleat on her quarter down to the bollard
  bold(() => r('B', P('-20,1346 1520,1316 1520,1520 -20,1520'))); each(3, i => ink(L([[-20, 1410 + i * 36], [1520, 1382 + i * 36]]), 4))
  { const [x, y] = b(h.S(.1, 1, -1)); bold(() => { laid(even([[x + 2, y - 30], [x - 2, y - 14], [x - 10, y + 30], [x - 40, y + 130], [108, 1000], [116, 1130], [176, 1254], [280, 1322], [372, 1338]], 19), 34, 19, 'Y', 'S') }, 3)
    // a small bitt on her deck, cut off by the rail in front of it: its post, one turn of the line, its cap
    within(P([[x - 90, y - 200], [x + 90, y - 200], [x + 90, y + 16], [x - 90, y - 14]]), () => bold(() => { r('E', Q(x - 21, y - 88, 42, 112)); r('S', SB([cr([x - 28, y - 30]), [x, y - 24], cr([x + 28, y - 30]), [x + 38, y - 12], cr([x + 28, y + 6]), [x, y + 14], cr([x - 28, y + 6]), [x - 38, y - 16]])); r('R', RR(x - 34, y - 112, 68, 32, 12)) }, 3)) }
  // the rail round her bow
  { const top = u => { const p = h.S(u, 1, -1); return b([p[0], p[1] + .52, p[2]]) }; ink(SO([b(h.S(.9, 1, -1)), top(.905), ...each2(4, i => top(.92 + i * .024)), top(1)]), 11); for (const u of [.955, 1]) ink(L([b(h.S(u, 1, -1)), top(u)]), 10) }
  at('bollard', 400, 1446, .9, 0, () => { bold(() => { r('E', SB('-112,4! -104,-28 -70,-40! 70,-40! 104,-28 112,4! 0,36')); r('E', SB('-64,-22! -56,-90 -72,-196! 72,-196! 56,-90 64,-22! 0,-4')); r('E', SB('-104,-250! 104,-250! 104,-206! 60,-186 0,-180 -60,-186 -104,-206!')); at('bollardtop', 0, 0, 1, 0, () => r('S', E(0, -250, 104, 28))) }, 4)
    bold(() => turnsB(0, -194, 62, 64, 2), 3) }); bold(() => gullB(418, 1218, .72), 3)
  // a net laid out to dry: one long wall of net in three big folds, its head rope with the corks on top
  { const top = pp('950,1246 1030,1180 1120,1164 1220,1196 1310,1136 1410,1100 1540,1130'), foot = pp('930,1440 1030,1476 1130,1440 1230,1486 1330,1446 1430,1484 1550,1446'), at1 = (l, u) => along(l, Math.max(0, Math.min(1, u))).p
    const M = (u, w) => { const a = at1(top, u), e = at1(foot, u), o = Math.min(0, u) * 620; return [o + mix(a[0], e[0], w) - 12 * sin(w * 180) * cos(u * 1080), mix(a[1], e[1], w)] }, U = 6, W = 2, s = P([...each2(33, i => M(i / 32, 0)), ...each2(9, i => M(1, i / 8)), ...each2(33, i => M(1 - i / 32, 1)), ...each2(9, i => M(0, 1 - i / 8))])
    bold(() => r('G', s), 4); within(s, () => { for (let i = -2; i <= U; i++) for (const q of [0, 1]) ink(O(each2(13, k => { const w = k / 12; return M((i + (q ? w : 1 - w) * W) / U, w) })), 5) }); ink(s, 7)
    each(7, i => { const u = .06 + i * .143, { p, t } = along(top, u); at('cork', p[0], p[1], 1, Math.atan2(t[1], t[0]) * 57.3, () => bold(() => r('RYO'[i % 3], RR(-36, -22, 72, 44, 20)), 2)) }) }
  at('coil', 742, 1397, .94, 0, () => { bold(() => { r('Y', E(0, 48, 144, 48)); r('S', E(0, 0, 144, 48)) }, 3); const tick = (a, y, p, q) => ink(L([[p * cos(a), y + p * .33 * sin(a)], [q * cos(a + 10), y + q * .33 * sin(a + 10)]]), 4); each(12, k => tick(k * 30, 0, 94, 126)); r('B', E(0, 0, 76, 22)); each(7, k => { const a = 30 + k * 18, x = 140 * cos(a), y = 48 * sin(a); ink(L([[x - 9, y + 38], [x + 7, y + 14]]), 4) }) })
}),
scene('beachday', 'Beach Day', () => {
  // everything stands on one sand plane: horizon at 461, eye 1.5 m high
  const v = cam(0, 1.5, 0, 0, 8, 1700, 750, 700), hy = 461
  bg('K'); pen(4, () => { puff('M', 1290, 190, 330, [.1, .24, .3, .16]) }); r('U', Q(-10, hy, 1520, 400)); pen(4, () => { rips('1400,600,50 90,540,50') })
  r('M', B('-20,640! 200,622 480,644 760,620 1040,642 1300,618 1520,638! 1520,800! -20,800!'), 5); r('S', B('-20,706! 300,688 750,702 1200,682 1520,710! 1520,1520! -20,1520!'))
  farSail(1262, 520, .84, 'R', 'Y', 'U')
  wader(1330, 890, 1.0, 1, 'P'); pen(4, () => { ink(O('1240,1000 1300,988 1360,1002'), 4); ink(O('90,900 160,886 230,902'), 4) })
  // the parasol: its pole stands in a heap of sand behind the chair
  at('parasol', 600, 440, 1, 7, () => { const X = 500, Y = 84, n = 5, rim = a => [X * cos(a), -Y * sin(a)], M = a => { const [x, y] = rim(a); return [cr([0, -330]), ...[20, 40, 60, 77].map(f => [x * sin(f), -330 * cos(f) * (1 - .15 * sin(a) * sin(2 * f)) + y * sin(f) ** 3]), cr([x, y])] }
    bold(() => { r('O', E(0, 0, X, Y)); for (const a of [205, 228, 318, 338]) ink(L([[X * .2 * cos(a), -30 - Y * .2 * sin(a)], [X * .8 * cos(a), -Y * .78 * sin(a)]]), 4); r('B', P('-21,-40 21,-40 21,680 -21,680'))
      each(n, i => { const a = 180 - i * 180 / n, b = 180 - (i + 1) * 180 / n, p = M(a), q = M(b); r('RMY'[i % 3], SB([...p, ...[.33, .66].map(u => { const [x, y] = rim(mix(a, b, u)); return [x, y] }), cr(q[5]), ...q.slice(1, 5).reverse()])) })
      each(n, i => { const a = 180 - i * 180 / n, b = 180 - (i + 1) * 180 / n, [p, q] = [rim(a), rim(b)], w = q[0] - p[0]; r('RMY'[i % 3], [...SO([cr(p), rim(mix(a, b, .33)), rim(mix(a, b, .66)), cr(q)]), ['L', q[0], q[1] + 34], ['C', q[0] - w * .1, q[1] + 72, p[0] + w * .1, p[1] + 72, p[0], p[1] + 34], ['Z']]) }) ; r('R', E(0, -340, 22, 26)) }, 5) })
  bold(() => r('S', SB('340,1150! 400,1096 470,1062 540,1064 610,1100 680,1156! 520,1182')), 1); ink(O('440,1130 500,1112 560,1128'), 4)
  // the deck chair, seen from its side: the long frame runs from the foot in front up to the back, the short one from the knee
  // down to the foot behind; they cross on a pin; the cloth hangs from the upper bar to the knee bar
  const c = put3(v, .22, 0, 3.12, -35), w = .62, m = .055, top = [-.62, 1.14], foot = [.5, 0], front = [.6, .52], rear = [-.62, 0], bar = (a, b, q, col = 'B') => r(col, T([c(a), c(b)], [q, q]))
  const S = (u, z) => { const { p } = along([top, [-.5, .84], [-.3, .53], [-.02, .36], [.3, .39], front], u); return c([p[0], p[1], z]) }
  const cross = (() => { const a = foot[0] - top[0], b = foot[1] - top[1], e = front[0] - rear[0], f = front[1] - rear[1], t = ((rear[0] - top[0]) * f - (rear[1] - top[1]) * e) / (a * f - b * e); return [top[0] + a * t, top[1] + b * t] })()
  bold(() => { bar([...rear, m], [...rear, w - m], 15); bar([...rear, w - m], [...front, w - m], 16); bar([...foot, w], [...top, w], 17)
    bar([...foot, 0], [...foot, w], 15)
    each(3, i => { const a = m + .02 + i * (w - 2 * m - .04) / 3, e = m + .02 + (i + 1) * (w - 2 * m - .04) / 3, l = each2(13, k => S(k / 12, a)), n = each2(13, k => S(k / 12, e)); r('UYU'[i], SB([cr(l[0]), ...l.slice(1, -1), cr(l[12]), cr(n[12]), ...n.slice(1, -1).reverse(), cr(n[0])])) })
    bar([...top, -.03], [...top, w + .03], 17); bar([...front, m - .03], [...front, w - m + .03], 17)
    bar([...rear, m], [...front, m], 18); bar([...foot, 0], [...top, 0], 20) }, 4)
  { const [x, y] = c([...cross, 0]); dot(x, y, 9) }
  // each foot has sunk in a little
  for (const p of [[...foot, w], [...rear, m], [...foot, 0]]) { const [x, y] = c(p); r('S', SB([cr([x - 66, y + 22]), [x - 30, y - 4], [x + 4, y - 10], [x + 36, y - 2], cr([x + 70, y + 20]), [x, y + 36]]), 5) }
  // the towel lies flat on the sand, bag and ball on its near corner
  { const g = (x, z) => v([x, 0, z]), t = (a, b) => { const x = mix(-.5, .62, a) + b * .12, z = mix(2.46, 2.86, b) - .08 * a; const [p, q] = g(x, z); return [p, q + 7 * Math.sin(a * 9 + b * 2)] }, e = (b, n = 14) => each2(n + 1, i => t(i / n, b)), s = SB([cr(t(0, 0)), ...e(0).slice(1, -1), cr(t(1, 0)), cr(t(1, 1)), ...e(1).slice(1, -1).reverse(), cr(t(0, 1))])
    for (const a of [1]) each(9, i => { const [x, y] = t(a, (i + .5) / 9); ink(L([[x, y], [x + (a ? 34 : -34), y + (i % 2 ? 5 : -1)]]), 5) })
    bold(() => { r('M', s); within(s, () => { for (const [a, h, k] of [[.2, .3, 'P'], [.36, .46, 'Y'], [.55, .65, 'P'], [.72, .82, 'Y']]) r(k, P([t(a, -.1), t(h, -.1), t(h, 1.1), t(a, 1.1)])) }) }, 4); ink(s) }
  bold(() => { beachbag(196, 1330, 1.12); ball(388, 1346, 108, -20, 'RYUMO') }, 4)
  at('pail', 0, 0, 1, 0, () => bold(() => { pail(1356, 1450, .86, 0, 'R', 'Y') }, 4))
}),
scene('beachhuts', 'Row of Beach Huts', () => {
  // three huts seen straight from the front, in one perspective; each has its own boards, door and things
  const v = cam(0, 4.2, 0, 0, 8.6, 3050, 750, 690), row = put3(v, -3.21, 0, 15.2)
  bg('K'); pen(4, () => puff('M', 1130, 150, 360, [.1, .24, .3, .26, .14]))
  r('U', Q(-10, 625, 1520, 200)); pen(4, () => land('G', '-10,525 300,445 700,505 1100,455 1510,515', 660)); r('S', B('-20,815! 400,805 900,785 1520,775! 1520,1520! -20,1520!'))
  const hut = (x, c, c2, c3, k, ct) => { const W = 1.75, D = 2.3, H = 1.95, R = .85, y = .4, F = on(row, [x, y, 0]), top = y + H, face = (col, ...q) => { if (turnOf(q.map(row)) > 0) r(col, P3(row, ...q)) }
    // legs, deck, then the house
    bold(() => { if (k === 2) at('roofback', 0, 0, 1, 0, () => { const q = [[x - .16, top - .1, -.14], [x + W / 2, top + R + .1, -.14], [x + W + .16, top - .1, -.14]].map(row); r('B', P([q[0], [q[0][0] + 6, q[0][1] - 66], [q[1][0], q[1][1] - 68], [q[2][0] - 6, q[2][1] - 66], q[2]])) })
      for (const z of [D - .1, -.78]) for (const a of [0, W - .14]) box(row, ['B', 'B', 'B'], x + a, 0, z, .14, y, .14)
      // the platform runs on under the whole house
      box(row, ['O', 'B', 'Y'], x - .1, y - .15, -.85, W + .2, .15, D + .95)
      for (const [e, s] of [[x, 0], [x + W, 1]]) { const q = [[e, y, D], [e, top, D], [e, top, 0], [e, y, 0]]; if (s) q.reverse(); if (turnOf(q.map(row)) > 0) { r('O', P3(row, ...q)) } }
      const front = F(P([[0, 0], [0, -H], [W / 2, -H - R], [W, -H], [W, 0]])); r(c, front)
      within(front, () => { if (k === 0) each(7, i => r(i % 2 ? c2 : c, F(Q(i * W / 7, -4, W / 7, 4)))); if (k === 1) each(9, i => r(i % 2 ? c2 : c, F(Q(0, -(i + 1) * .33, W, .33)))); if (k === 2) { each(6, i => ink(F(L([[(i + 1) * W / 7, 0], [(i + 1) * W / 7, -4]])), 4)); r(c2, F(P([[0, -H], [W, -H], [W, -4], [0, -4]]))) } })
      face(c3, [x - .14, top - .1, -.14], [x - .14, top - .1, D], [x + W / 2, top + R + .06, D], [x + W / 2, top + R + .06, -.14]); face(c3, [x + W / 2, top + R + .06, -.14], [x + W / 2, top + R + .06, D], [x + W + .14, top - .1, D], [x + W + .14, top - .1, -.14])
      r(ct, on(row, [x, y, -.14])(P([[-.16, -H + .1], [W / 2, -H - R - .1], [W + .16, -H + .1], [W + .16, -H + .3], [W / 2, -H - R + .16], [-.16, -H + .3]])))
      }, 4)
    // doors and trimmings
    if (k === 0) { r('S', F(Q(.44, -1.72, .87, 1.72))); r(c3, F(Q(.53, -1.63, .69, 1.63))); r('Y', F(E(.875, -1.22, .22, .22))); r('K', F(E(.875, -1.22, .14, .14))); ink(F(L('.53,-.78 1.22,-.78')), 5); each(2, i => ink(F(L([[.76 + i * .23, -.68], [.76 + i * .23, -.1]])), 4)); dot(...F(E(1.13, -.86, 0, 0))[0].slice(1), 6)
      r('Y', F(E(.875, -2.36, .15, .15))); words('1', 0, 0, .19, 5, s => F(s.map(([o, ...q]) => [o, ...q.map((n, i) => i % 2 ? n - 2.455 : n + .82)]))) }
    if (k === 1) { r('S', F(Q(.42, -1.72, .91, 1.72))); r(c3, F(Q(.52, -1.62, .71, 1.62))); r('Y', F(Q(.62, -1.46, .51, .5))); ink(F(L('.875,-1.46 .875,-.96')), 5); ink(F(L('.62,-1.21 1.13,-1.21')), 5); r('Y', F(Q(.62, -.72, .51, .5))); r('R', F(SB('.875,-2.16! .72,-2.34 .76,-2.46 .875,-2.4! .99,-2.46 1.03,-2.34'))) }
    if (k === 2) { r('B', F(Q(.42, -1.74, .91, 1.74))); for (const s of [0, 1]) { const m = q => F(q.map(([o, ...n]) => [o, ...n.map((a, i) => i % 2 ? a : s ? 1.75 - a : a)])); r('P', m(B('.42,-1.74! .87,-1.74! .84,-1.4 .7,-1.1 .56,-.96! .62,-.5 .64,-.06! .42,-.06!'))); r('S', m(Q(.42, -1.0, .17, .12))) } for (const s of [0, 1]) { const a = x + (s ? 1.33 : .42), e = x + (s ? 1.53 : .22); r(c3, P3(row, [a, y, 0], [a, y + 1.74, 0], [e, y + 1.74, -.3], [e, y, -.3])) } each(6, i => r(i % 2 ? 'S' : 'R', F(SEC(W / 2, -2.27, .1, .25, i * 60, i * 60 + 60)))) }
    // two steps lead up to the door
    bold(() => { box(row, ['B', 'B', 'Y'], x + .36 + (2.335 - x) * .04, 0, -1.75, 1.03, .2, .92) }, 2) }
  hut(4.67, 'M', 'S', 'R', 1, 'Y'); hut(0, 'R', 'S', 'U', 0, 'M'); hut(2.335, 'Y', 'O', 'G', 2, 'M')
  // the bunting hangs from poles on the gables, clear of the roofs
  const g = [0, 2.335, 4.67].map(x => row([x + .875, 3.28, -.14])), tp = g.map(([x, y], i) => [x, y - [130, 156, 130][i]]); each(3, i => { ink(L([[g[i][0], g[i][1] - (i === 1 ? 70 : 0)], tp[i]]), 9); r('Y', E(tp[i][0], tp[i][1] - 12, 20), 5) })
  const bunt = (a, b, n, sag, cs) => { const f = t => [mix(a[0], b[0], t), mix(a[1], b[1], t) + 4 * sag * t * (1 - t)]; ink(O(each2(9, i => f(i / 8))), 5); each(n, i => { const p = f((i + .14) / n), q = f((i + .86) / n); r(cs[i % cs.length], P([p, q, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 66]]), 5) }) }
  bunt([-20, 110], tp[0], 3, 40, 'YUR'); bunt(tp[0], tp[1], 5, 60, 'RYU'); bunt(tp[1], tp[2], 5, 60, 'URY'); bunt(tp[2], [1520, 110], 3, 40, 'YUR')
  // on the sand: a towel spread out with the flip-flops kicked off on it, a full basket, a ball, and the pinwheel stuck in beside them
  const towel = P('330,1326 770,1292 892,1450 392,1486'), M = (u, w) => [mix(mix(330, 770, u), mix(392, 892, u), w), mix(mix(1326, 1292, u), mix(1486, 1450, u), w)]
  each(9, i => { const a = M(1, (i + .5) / 9), b = M(0, (i + .5) / 9); ink(L([a, [a[0] + 26, a[1] - 1]]), 5); ink(L([b, [b[0] - 26, b[1] + 1]]), 5) })
  bold(() => r('M', towel), 4); within(towel, () => { for (const [a, b, c] of [[.09, .24, 'R'], [.76, .91, 'U']]) r(c, P([M(a, -.1), M(b, -.1), M(b, 1.1), M(a, 1.1)])) }); ink(towel)
  bold(() => { solesB(680, 1386, .86, 'G', 'Y') }, 3)
  bold(() => { ballB(434, 1290, 104, 'RYUMRY'); hamper(222, 1456, 1.18) }, 4)
  millB(986, 1452, .82, 'R', 'Y')
  bold(() => { scallop(1316, 1430, 1.22, 12, 'R', 'M', 5); starfish(1190, 1390, 92, -14, 'O') }, 3)
  pen(4, () => { ink(O('600,1222 670,1208 740,1218'), 4); ink(O('1340,1226 1400,1214 1460,1224'), 4) })
}),
scene('oldpier', 'The Old Pier', () => {
  // an old pleasure pier: a level deck on timber legs that stand in the sea, seen from the beach beside it
  const v = cam(0, 1.7, 0, 0, -2, 2280, 622, 1010), p = put3(v, 6.4, 0, 16.4, 124), D = 2.9, X = 14.4, y = D + .5
  bg('O'); pen(4, () => { r('Y', E(250, 560, 150)); land('L', '-10,980 90,930 240,945 400,1010 500,1130', 1200); puff('P', 280, 740, 360, [.1, .2, .3, .22, .1]); r('P', [...BUMP([[-40, 300], [-30, 190], [70, 96], [200, 66], [310, 122], [400, 180], [482, 232], [500, 296]], .4, false), ['C', 420, 322, 60, 322, -40, 300], ['Z']]); ink(SO('60,196 92,150 146,140 190,164'), 4); ink(SO('232,210 264,182 306,186 330,214'), 4) })
  gullF(556, 444, .62, -1, -6, { v: 1, c: 'S', c2: 'L' })
  const hy = v([0, 0, 9000])[1]; r('U', Q(-10, hy, 1520, 900)); pen(4, () => rips('400,1210,36'))
  const leg = (x, z, wet = true, c = 'B') => { const a = p([x, -.05, z]), b = p([x, D, z]), q = .24 * Math.abs(p([x, 1, z + 1])[0] - p([x, 1, z])[0]) + 12; r(c, P([[b[0] - q, b[1]], [b[0] + q, b[1]], [a[0] + q, a[1]], [a[0] - q, a[1]]])); if (wet) ink(O([[a[0] - q - 34, a[1] - 6], [a[0] - q, a[1] + 8], [a[0] + q, a[1] + 8], [a[0] + q + 34, a[1] - 6]]), 5); if (wet) ink(O([[a[0] - q - 14, a[1] + 22], [a[0], a[1] + 28], [a[0] + q + 14, a[1] + 22]]), 4) }
  // the pavilion on the pier head: arcades on both sides, under a steep hipped roof of tiles
  const x0 = 6.4, x1 = 13.2, N = [13.4, 10.2, 7.0], zf = -.2, zb = -5.0, h = 3.1, e = y + h, F = on(p, [x0, y, zf]), G = on(p, [x0, y, zf], [0, 0, -1]), cx = (x0 + x1) / 2, cz = (zf + zb) / 2
  bold(() => { r('S', P3(p, [x0, y, zf], [x0, e, zf], [x1, e, zf], [x1, y, zf])); r('Y', P3(p, [x0, y, zf], [x0, e, zf], [x0, e, zb], [x0, y, zb]))
    const arch = (f, a, q, c) => { r(c, f(ARCH(a, -2.5, q, 2.5))); ink(f(L([[a, -.75], [a + q, -.75]])), 5); ink(f(L([[a + q / 2, -.75], [a + q / 2, -2.5]])), 5); ink(f(L([[a, -1.74], [a + q, -1.74]])), 5) }
    each(3, i => arch(F, .5 + i * 2.08, 1.62, 'U')); each(2, i => arch(G, .55 + i * 2.1, 1.6, 'U'))
    // the roof: two faces that meet in the hip at the near corner and run up to the foot of the turret
    const o = .42, t = 3.0, d = .82, A = [x1 + o, e, zf + o], C = [x0 - o, e, zf + o], K = [x0 - o, e, zb - o], a2 = [cx + d, e + t, cz + d], c2 = [cx - d, e + t, cz + d], k2 = [cx - d, e + t, cz - d], up = (P, Q, u) => [0, 1, 2].map(i => mix(P[i], Q[i], u))
    const tiles = (P, P2, Q, Q2, c, n, bend) => { const s = P3(p, P, P2, Q2, Q), R = 4; r(c, s); within(s, () => { for (let i = 1; i < R; i++) ink(L3(p, up(P, P2, i / R), up(Q, Q2, i / R)), 5); each(R, i => each(n - 1 - i, k => { const q = bend((k + 1) / (n - i)); ink(L3(p, up(up(P, P2, i / R), up(Q, Q2, i / R), q), up(up(P, P2, (i + 1) / R), up(Q, Q2, (i + 1) / R), q)), 4) })) }) }
    tiles(A, a2, C, c2, 'R', 5, q => q ** .8); tiles(C, c2, K, k2, 'R', 4, q => 1 - (1 - q) ** .7)
    for (const [P, Q] of [[A, C], [C, K]]) r('B', P3(p, [P[0], e - .34, P[2]], P, Q, [Q[0], e - .34, Q[2]]))
    // the turret stands square on the top of the roof, under a bell-shaped cap
    const y2 = e + t, dr = d, th = 1.0, W = (P, Q) => { r(P === 0 ? 'S' : 'Y', P3(p, ...Q)) }; W(0, [[cx + dr, y2, cz + dr], [cx + dr, y2 + th, cz + dr], [cx - dr, y2 + th, cz + dr], [cx - dr, y2, cz + dr]]); W(1, [[cx - dr, y2, cz + dr], [cx - dr, y2 + th, cz + dr], [cx - dr, y2 + th, cz - dr], [cx - dr, y2, cz - dr]])
    const l = p([cx + dr, y2 + th, cz + dr]), m1 = p([cx - dr, y2 + th, cz + dr]), rr = p([cx - dr, y2 + th, cz - dr]), g = 16, top = [(l[0] + rr[0]) / 2, m1[1] - 165], B1 = [l[0] - g, l[1] + 4], B2 = [m1[0], m1[1] + 10], B3 = [rr[0] + g, rr[1] + 4], side = (b, k) => [cr(b), [b[0] + (top[0] - b[0]) * .12 + k, b[1] - 46], [b[0] + (top[0] - b[0]) * .62, b[1] - 104]]
    const s1 = side(B1, -8), s3 = side(B3, 8), s2 = [cr(B2), [B2[0] + (top[0] - B2[0]) * .1, B2[1] - 60], [B2[0] + (top[0] - B2[0]) * .6, B2[1] - 122]]; r('U', SB([...s1, cr(top), ...s2.slice(1).reverse(), cr(B2)])); r('U', SB([...s2, cr(top), ...s3.slice(1).reverse(), cr(B3)])); ink(L([top, [top[0], top[1] - 96]]), 9); r('Y', SB([cr([top[0] + 4, top[1] - 94]), [top[0] + 44, top[1] - 106], cr([top[0] + 104, top[1] - 86]), cr([top[0] + 98, top[1] - 32]), [top[0] + 44, top[1] - 54], cr([top[0] + 4, top[1] - 38])])) }, 4)
  const zg = -1.7, xg = x0 - .5
  // the pier head: its deck runs round the pavilion on timber legs with cross-braces

  bold(() => { r('S', P3(p, [x0 - .5, D, 0], [x0 - .5, y, 0], [x0 - .5, y, zg], [x0 - .5, D, zg])); for (const x of N) leg(x, 0, false); r('S', P3(p, [x0 - .5, D, 0], [x0 - .5, y, 0], [X, y, 0], [X, D, 0])) }, 4); for (let x = 7.6; x < X; x += 1.5) ink(L3(p, [x, D + .06, 0], [x, y - .06, 0]), 4)
  // the gangway to the shore comes from its side
  bold(() => { for (const x of [4.2, -.6]) leg(x, zg); r('S', P3(p, [-6, D, zg], [-6, y, zg], [xg, y, zg], [xg, D, zg])) }, 4); for (let x = -4; x < 5.6; x += 1.5) ink(L3(p, [x, D + .06, zg], [x, y - .06, zg]), 4)
  bold(() => { r('M', P3(p, [-6, y, zg], [-6, y + .9, zg], [xg, y + .9, zg], [xg, y, zg])); at('board', 0, 0, 1, 0, () => [0, .63, 1.27, 1.9, 2.53, 3.5].forEach((a, i, l) => { const e = l[i + 1] ?? 8; r('M', P3(p, [xg - a, y, zg], [xg - a, y + .72, zg], [xg - e, y + .72, zg], [xg - e, y, zg]), 6) })); at('board', 0, 0, 1, 0, () => [4.28].forEach(a => r('M', P3(p, [xg - a, y, zg], [xg - a, y + .72, zg], [xg - 8, y + .72, zg], [xg - 8, y, zg]), 6))) }, 3)
  bold(() => r('R', P3(p, [-6, y + .62, zg], [-6, y + .96, zg], [xg + .06, y + .96, zg], [xg + .06, y + .62, zg])), 3)
  { const [lx, ly] = p([xg - 3.5, y + .04, zg]); at('lamp', lx, ly, 1.12, 0, () => bold(() => { r('L', SB('-26,0! -22,-26! -16,-40 -14,-260! 14,-260! 16,-40 22,-26! 26,0!')); r('Y', P('-34,-260 34,-260 52,-358 -52,-358')); r('L', P('-66,-358 66,-358 24,-402 -24,-402')); r('L', SB('-24,-402! -18,-426 0,-436 18,-426 24,-402!')) }, 3)); for (const s of [-1, 1]) ink(L([[lx + s * 13, ly - 296], [lx + s * 18, ly - 398]]), 5) }

  // a rowing boat lies moored to the front leg
  { const bt = put3(v, .96, 0, 14.2, 168, -14), q = hull(bt, { L: 3.7, B: .68, tb: .7, H: .68, up: .28, back: .08, rake: .3, w: -.12, vee: .9 }), bow = bt(q.S(1, 1, 1)), lg = p([N[0], 1.5, 0])
    ink(SO([bow, [mix(bow[0], lg[0], .5), mix(bow[1], lg[1], .5) + 14], [lg[0] - 34, lg[1]]]), 8); at('turn', 0, 0, 1, 0, () => bold(() => turnsB(lg[0], lg[1] - 28, 33, 50, 1, 8, 'Y'), 2))
    bold(() => { r('B', q.deck()); at('inside', 0, 0, 1, 0, () => { within(q.deck(), () => r('Y', q.strip(.3, 1, -1))); within(q.deck(), () => { for (const u of [.2, .55]) r('B', P3(bt, q.S(u, 1, -1, 0, .02), q.S(u + .15, 1, -1, 0, .02), q.S(u + .15, .98, 1), q.S(u, .98, 1))) }) }); r('R', q.strip(0, .6, 1)); r('S', q.strip(.6, 1, 1)) }, 4)
    lap('U', q.edge(.1, 1), 110, 18, 12, 2) }
  pen(4, () => rips('1330,1330,40 420,1370,40')); r('S', B('-20,1420! 260,1396 560,1420 900,1398 1240,1424 1520,1400! 1520,1520! -20,1520!'))
  bold(() => { post(96, 1530, 128, 170); post(262, 1530, 120, 232); gullS(262, 1287, .9, -1, { nod: -12, lean: 6, c3: 'Y' }) }, 3)
  pebble(640, 1476, 120, 0, 'Y'); pebble(760, 1480, 90, 2, 'P'); pebble(1230, 1476, 104, 0, 'Y'); pen(4, () => ink(O('900,1470 970,1458 1040,1472'), 4))
}),
scene('regatta', 'Sailing Regatta', () => {
  // three yachts run before the wind towards us, spinnakers full; the crew is hidden behind the sails, the tiller lashed below the coaming. Eye 3 m, horizon at 820
  bg('K'); pen(4, () => { r('Y', E(1112, 186, 88)); puff('S', 220, 250, 330, [.12, .3, .4, .22]); land('G', '-10,800 120,756 300,776 470,740 640,790 760,816', 840) })
  r('U', Q(-10, 820, 1520, 700))
  const yacht = (v, c, c2, w, main, second = false) => { const big = main || second
    const b = put3(cam(0, 3, 0, 0, 0, 2000, 750, 820), .35, 0, 17.4, 212), h = hull(b, { L: 8.6, B: 1.5, tb: .74, H: 1.15, up: .45, back: .04, rake: .9, tr: -.25, lift: .6, w: -.25, full: 2, vee: 1 })
    const top = b([.5, 9.2, 0]), foot = b([.5, 1.3, 0]), goose = b([.5, big ? 3.45 : 1.95, 0]), end = b([-1.7, big ? 3.5 : 2.1, 3.1]), stem = b(h.S(1, 1, 1))
    const hd = [top[0] - 40, top[1] + 40], lf = [hd, [440, 236], [306, 440], [270, 670], [330, big ? 880 : 960]], rt = [hd, [842, 280], [920, 480], [944, 700], [big ? 874 : 900, big ? 940 : 1010]]
    // the deck with the low cabin, the mast on it, the forestay
    bold(() => { r('B', h.deck())
      const z = .85, y = 1.12; r('O', P3(b, [2.0, y, -z * .6], [1.35, y + .62, -z * .6], [1.35, y + .62, z * .6], [2.0, y, z * .6])); r('Y', P3(b, [2.0, y, z * .6], [1.35, y + .62, z * .6], [-1.9, y + .55, z], [-1.9, y - .3, z])); r('Y', P3(b, [1.35, y + .62, -z * .6], [1.35, y + .62, z * .6], [-1.9, y + .55, z], [-1.9, y + .55, -z])) }, w - 1)
    if (big) { const f = on(b, [.95, 1.63, .57], [-1, -.02, .087]); each(3, i => r('K', f(RR(i * .78 - .06, .02, .54, .27, .1)), 5)) }
    if (big) at(second ? 'rpole' : 'pole', 0, 0, 1, 0, () => bold(() => r('O', T([[foot[0], foot[1] - 96], [lf[4][0] + 8, lf[4][1] + 2]], [15, 15])), 2))
    if (big) bold(() => r('B', P([[foot[0] - 17, 700], [foot[0] + 17, 700], [foot[0] + 17, foot[1] - 44], [foot[0] - 17, foot[1] - 44]])), w - 1); else ink(L([[foot[0], 700], foot]), 8)
    // the mainsail, let right out to our side, hides the cockpit
    bold(() => { const a = [top[0] + 1, top[1]], z = [end[0], end[1] - 14], lx = z[0] - a[0], ly = z[1] - a[1], ll = Math.hypot(lx, ly), le = each2(13, i => { const t = i / 12, q = 76 * (4 * t * (1 - t)) ** .9; return [a[0] + lx * t + ly / ll * q, a[1] + ly * t - lx / ll * q] })
      const m = P([...le, [mix(goose[0], z[0], .6), z[1] + 12], [goose[0] + 8, goose[1] - 12]])
      r('S', m); within(m, () => { const g = (t0, t1, q) => { const f = t => mix(top[1], goose[1], t); r(q, P([[600, f(t0) - 20], [1400, f(t0) + 60], [1400, f(t1) + 60], [600, f(t1) - 20]])) }; g(.3, .42, c); g(.74, .86, c2) }); ink(m)
      }, w); if (big) { at(second ? 'rboom' : 'boom', 0, 0, 1, 0, () => bold(() => r('O', T([[goose[0] + 20, goose[1]], [end[0] + 14, end[1]]], [15, 15])), 2)) } else ink(L([[goose[0], goose[1]], [end[0] + 16, end[1]]]), 9); ink(L([[top[0], top[1] + 70], [top[0], top[1] - 40]]), big ? 9 : 6); if (!big) ink(L([[end[0], end[1]], b(h.S(.06, 1, 1))]), 5)
    // the cockpit: its coaming hides the tiller; on it stands the winch that holds the sheet of the spinnaker
    if (main) at('cockpit', 0, 0, 1, 0, () => { bold(() => { r('O', P('1000,958 1226,942 1222,1040 1000,1054')) }, 3)
      ink(L('878,940 914,962'), 8); dot(916, 963, 13); ink(L('922,958 1000,962'), 13)
      // her flag at the stern blows the way of the wind
      ink(L('1204,946 1223,812'), 11); at('ensign', 117, 108, .9, 0, () => bold(() => { const g = SB('1222,798! 1190,784 1152,806 1092,790! 1084,832 1078,880! 1140,896 1178,874 1211,888!'); r('R', g); r('S', E(1150, 838, 25)) }, 3)) })
    // the near side of the hull
    bold(() => { if (big) { r(c2, h.strip(0, .34, 1)); r(c, h.strip(.34, .8, 1)); r('S', h.strip(.8, 1, 1)) } else r(c, h.strip(0, 1, 1)) }, w)
    // the spinnaker: seams run from the head to the foot, bands across; u from its left edge to its right, t from head to foot
    const curveOf = l => { const q = SO(l), out = [l[0]]; for (const [o, ...a] of q.slice(1)) { const p = out.at(-1); each(12, i => { const t = (i + 1) / 12, s = 1 - t; out.push([0, 1].map(k => s ** 3 * p[k] + 3 * s * s * t * a[k] + 3 * s * t * t * a[2 + k] + t ** 3 * a[4 + k])) }) } return out }
    const LF = curveOf(lf), RT = curveOf(rt), at2 = (u, t) => { const a = along(LF, t).p, b = along(RT, t).p, bow = 4 * u * (1 - u); return [mix(a[0], b[0], u), mix(a[1], b[1], u) - bow * (t < .5 ? 10 : 10 + 120 * (t - .5))] }
    const cell = (q, u0, u1, t0, t1) => r(q, P([...each2(17, i => at2(u0, mix(t0, t1, i / 16))), ...each2(9, i => at2(mix(u0, u1, i / 8), t1)), ...each2(17, i => at2(u1, mix(t1, t0, i / 16))), ...(t0 > 0 ? each2(9, i => at2(mix(u1, u0, i / 8), t0)) : [])]))
    bold(() => v(cell), w + 1)
    return { b, h, at2 } }
  // the pack behind
  const far = (x, k, f, c, c2, sail) => at('far', x, 820 * (1 - k), [k * f, k], 0, () => pen(4, () => yacht(sail, c, c2, 2)))
  const hoops = cs => cell => [...cs].forEach((c, i) => cell(c, 0, 1, i / cs.length, (i + 1) / cs.length))
  const near = cell => { each(5, i => cell('RYSYR'[i], i / 5, (i + 1) / 5, 0, .5)); cell('U', 0, 1, .5, .64); each(5, i => cell('RYSYR'[i], i / 5, (i + 1) / 5, .64, 1)) ; }
  // one runs with us, one comes back against the wind under main and jib
  pen(5, () => {
    at('runner', 156, 904, .96, 0, () => { ink(L('4,-280 4,-20'), 7); const m = SB('8,-262! 66,-160 108,-44! 108,-10! 8,-10!'); r('S', m); within(m, () => r('R', P('0,-130 140,-112 140,-74 0,-92'))); within(m, () => at('runnerpanel', 0, 0, 1, 0, () => r('S', P('0,-92 140,-74 140,10 0,10')))); ink(m, 5)
      const s = SB('0,-254! -70,-226 -112,-150 -104,-76! -50,-58 24,-66! 40,-130 30,-200'); r('O', s); within(s, () => r('S', SB('-130,-176! -40,-164 60,-178! 60,-108! -40,-94 -130,-106!'))); ink(s, 5); r('G', SB('-132,-34! 118,-34! 108,2! -96,2!')) })
})
  { const c = crests(7, 20); chop('K', 990, c, 1510, 18, 5) }
  // a second big yacht is close behind, half hidden by our sails
  at('rival', 770, 820 * .28, .72, 0, () => pen(5, () => { const { h: q } = yacht(cell => each(3, j => each(4, i => cell((i + j) % 2 ? 'G' : 'Y', i / 4, (i + 1) / 4, j / 3, (j + 1) / 3))), 'O', 'G', 4, false, true); lap('K', q.edge(.1, 1), 130, 20, 12, 12) }))
  const { h } = yacht(near, 'R', 'U', 6, true)
  r('Y', STAR(610, 500, 40)); lap('U', h.edge(.34, 1), 130, 20, 12, 12)
  chop('K', 1290, crests(5, 36), 1510, 34)
  at('mark', 1304, 1420, .85, 6, () => bold(() => { ink(L('0,-466 0,-200'), 12); r('M', SB('6,-456! 70,-474 150,-440! 146,-354! 70,-386 6,-364!')); const s = SB('-96,30! -88,-60 -60,-160 -24,-214! 24,-214! 60,-160 88,-60 96,30! 0,64'); r('O', s); within(s, () => r('S', SB('-120,-70! 0,-44 120,-70! 120,-140! 0,-114 -120,-140!'))); ink(s) }, 4))
  pen(4, () => rips('1000,1222,56'))
  // the wave her bow throws up curls over in front and runs back along the side; a gull lets the yachts go by
  at('bowfoam', 0, 0, 1, 0, () => bold(() => crestFoam('M', '88,1158 126,1114 188,1086 262,1082 350,1102 440,1124 530,1144', 34, [[.06, 50, 54, 0, -30], [.24, 76, 62, 6, 10], [.41, 56, 54, 20, 30], [.57, 84, 62, 30, 30], [.75, 56, 52, 36, 30], [.95, 70, 56, 40, 30]]), 3))
  for (const l of ['90,1226 180,1240 280,1232', '880,1370 960,1352 1050,1366', '120,1352 200,1366 290,1356']) ink(SO(l), 5)
  bold(() => gullS(600, 1478, .9, -1, { swim: true, nod: -4, c2: 'M' }), 3)
  chop('U', 1424, crests(4, 34, .4), 1510, 30)
}),
scene('rowboat', 'Rowboat at Rest', () => {
  const v = cam(0, 2.7, 0, 0, 23, 2000, 790, 850), b = put3(v, .06, 0, 5, 42, -6), h = hull(b, { L: 3.3, B: .84, tb: .7, H: .58, up: .34, back: .08, rake: .36, tr: .16, lift: .1, flat: .5 })
  bg('K'); r('U', Q(-10, 100, 1520, 420)); pen(4, () => { r('G', B('-20,102! -20,40 90,20 190,44 300,60 400,102!')); rips('190,170,70 760,160,60 1290,170,70 430,235,90') })
  r('M', B('-20,300! 200,270 420,320 700,270 960,290 1200,240 1520,270! 1520,520! -20,520!')); r('S', B('-20,350! 200,314 420,366 700,310 960,336 1200,280 1520,314! 1520,1520! -20,1520!'))
  pen(4, () => r('B', SB([[300, 1240], [372, 1356], [600, 1304], [880, 1206], [1096, 1020], [1210, 850], [1236, 730], [1130, 700], [700, 1000]])))
  // the painter: from the ring on her stem to the anchor's ring, where a round turn holds it
  const [px, py] = b(h.S(.985, .8, -1)), way = [[px, py], [px + 46, py + 26], [px + 112, py + 40], [1408, 744], [1440, 806], [1408, 852], [1346, 846], [1298, 850], [1266, 878]]
  bold(() => {
    r('R', h.strip(0, 1, 1)); r('B', h.deck()); within(h.deck(.08), () => {
      r('O', h.strip(.3, 1, 1)); r('B', h.floor(.36))
      for (const u of [.16, .34, .56, .66, .84]) { const ts = [1, .92, .84, .755], l = ts.map(t => b(h.S(u, t, 1, .02))), m = ts.map(t => b(h.S(u + .035, t, 1, .02))); r('Y', B([cr(l[0]), l[1], l[2], cr(l[3]), cr(m[3]), m[2], m[1], cr(m[0])]), 4) }
      for (const z of [0]) ink(L3(b, [-1.6, .2, z], [1.4, .2, z]), 5); ink(h.line(.74, 1, .02, .97, .04), 6); h.seat('Y', 'R', .03, .16, .74, .09, 0); h.seat('Y', 'R', .36, .12, .74, .17, 0); h.seat('Y', 'R', .7, .13, .76, .17, 0) })
    r('S', h.rail(1, .13)); for (const [a, e, c] of [[0, .3, 'U'], [.3, .53, 'R'], [.53, .76, 'O'], [.76, 1, 'R']]) r(c, h.strip(a, e, -1))
    r('S', h.rail(-1, .14)); r('O', SB('66,962! 108,1046 149,1117 185,1172 232,1218! 366,1300! 373,1283 369,1263 347,1195 309,1103!')); r('U', h.transom(.56, 1))
  }, 5)
  // one oar lies in its rowlock on the near rail; the blade rests on the sand, half under it
  { const g = b(h.S(.3, 1, -1, .05)), a = [g[0] - 168, g[1] - 400], d = [g[0] - a[0], g[1] - a[1]], n = Math.hypot(...d), u = [d[0] / n, d[1] / n], at1 = (q, s) => [g[0] + u[0] * q - u[1] * s, g[1] + u[1] * q + u[0] * s], tip = at1(440, 0)
    r('B', P([at1(300, 20), at1(400, 20), at1(400, -20), at1(300, -20)]), 4)
    // the rowlock: a block on the rail, and a slim fork whose two arms hold the oar between them
    at('lock', g[0] + 6, g[1] + 26, 1, -17, () => bold(() => r('U', RR(-66, -21, 132, 42, 12)), 2))
    at('horns', 0, 0, 1, 0, () => bold(() => r('U', SB([...[[30, 0], [26, 44], [4, 70], [-28, 78], [-58, 68, 1], [-44, 52], [-22, 42], [-6, 26], [0, 0]], ...[[-6, -26], [-22, -42], [-44, -52], [-58, -68, 1], [-28, -78], [4, -70], [26, -44]]].map(([q, z, c]) => c ? cr(at1(q, z)) : at1(q, z)))), 2))
    bold(() => { r('M', P([at1(-n, -15), at1(-n, 15), at1(250, 19), at1(250, -19)])); r('B', SB([cr(at1(-n - 8, -16)), at1(-n - 16, 0), cr(at1(-n - 8, 16)), cr(at1(-n + 84, 17)), cr(at1(-n + 84, -17))])); const f = SB([cr(at1(210, -19)), at1(270, -50), at1(350, -62), cr(at1(470, -58)), at1(482, 0), cr(at1(470, 58)), at1(350, 62), at1(270, 50), cr(at1(210, 19))]); r('R', f); within(f, () => r('Y', P([at1(340, -90), at1(340, 90), at1(390, 90), at1(390, -90)]))); ink(f) }, 3); ink(L([at1(236, 0), at1(326, 0)]), 4)
    r('S', E(...at1(300, 0), 2), 0); ink(O([at1(330, 84), at1(410, 90), at1(490, 82)]), 4); ink(O([at1(512, 40), at1(520, 0), at1(514, -36)]), 4); for (const [q, s] of [[380, 108], [450, 112], [534, 26], [540, -10]]) dot(...at1(q, s), 4)
 }
  // an old groyne runs down the beach into the sea
  at('groyne', 0, 0, 1, 0, () => { r('O', P('1036,170 1410,362 1410,532 1036,238')); for (const [x, y, q, w, d] of [[1034, 236, 116, 44, -3], [1150, 334, 158, 50, 4], [1268, 426, 208, 58, -3], [1408, 536, 300, 68, 5]]) { r('B', B([cr([x - w / 2, y]), cr([x - w / 2 + d, y - q]), [x + d, y - q - w * .16], cr([x + w / 2 + d, y - q]), cr([x + w / 2, y]), [x, y + w * .16]])); ink(O([[x - w * .12 + d, y - q * .82], [x - w * .05 + d * .6, y - q * .6], [x - w * .14 + d * .4, y - q * .36]]), 4); if (w > 45) ink(O([[x + w * .2 + d * .6, y - q * .56], [x + w * .14 + d * .4, y - q * .34], [x + w * .2, y - q * .16]]), 4)
    if (y < 300) ink(O([[x - w * .95, y + w * .16], [x - w * .3, y + w * .42], [x + w * .4, y + w * .4], [x + w * 1.05, y + w * .1]]), 4)
    // on the beach the sand has blown up against the foot
    else { ink(O([[x - w * 1.5, y + w * .3], [x - w * 1.1, y + w * .06], [x - w * .72, y - w * .06]]), 4); for (const [a, c] of [[-.9, .4], [-.3, .5], [.25, .46], [-1.3, .56]]) dot(x + a * w, y + c * w, 4) } } })
  pen(5, () => wader(340, 566, 1.25, 1, 'M')); ink(O('980,490 1060,472 1130,486'), 4); ink(O('900,640 960,624 1030,634'), 4)
  pebble(1420, 1470, 100, 0, 'E'); pebble(560, 1446, 86, 2, 'O'); each(4, i => { const x = 410 + i * 52, y = 590 + (i % 2) * 22; ink(L([[x, y], [x + 16, y - 9]]), 4); ink(L([[x, y], [x + 18, y + 1]]), 4); ink(L([[x, y], [x + 15, y + 11]]), 4) })
  bold(() => dune(66, 1520, 1.05, '-110,250 -70,330 -30,290 10,350,.2 74,250'), 2)
  // a clump of marram at the left, shells lie along the tide line
  ink(SO('-10,800 60,776 150,770 230,800 290,808'), 5); ink(SO('196,832 250,842 310,836'), 4)
  at('marram', 0, 0, 1, 0, () => dune(112, 784, 1, '-130,170 -70,250 -14,290,.2 56,230 120,150', 'G', 'M', 38)); ink(SO('10,790 40,778 74,792 112,780 150,792 186,779 216,790'), 6)
  at('finds', 0, 0, 1, 0, () => { bold(() => { scallop(852, 566, .84, 14, 'R', 'Y', 5); starfish(612, 462, 90, 10, 'O') }, 2) })
  // her anchor lies on the sand
  bold(() => at('anchor', 1270, 1200, .52, 16, () => { r('E', SB('-30,-352! -24,0 -40,280! 40,280! 24,0 30,-352!')); r('B', B('-210,-214! 0,-236 210,-214! 210,-150! 0,-134 -210,-150!')); r('E', SB('0,408! 130,376 238,286 292,130! 330,190! 372,60! 270,20! 220,90! 238,118! 196,216 120,272 0,290! -120,272 -196,216 -238,118! -220,90! -270,20! -372,60! -330,190! -292,130! -238,286 -130,376')); r('O', E(0, -446, 2), 0) }), 3)
  bold(() => { r('Y', T(evenWay(way, 60), [19, 19], 0, 1, false)); r('E', E(px, py, 21, 24)) }, 3); { const l = evenWay(way, 60); for (let i = 5; i < 57; i += 4) { const [a, b] = [l[i - 1], l[i + 1]], d = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; ink(L([pol(...l[i], 10, d + 128), pol(...l[i], 10, d - 52)]), 5) } } // two round turns on the ring, and the loose end beside them
    // the end goes through the ring, comes back beside itself and is seized with twine: one strand lies before the ring, one behind it
    { const S = [1272, 884], C = [1334, 977], a = Math.atan2(C[1] - S[1], C[0] - S[0]) * 180 / Math.PI, at2 = (u, s) => { const p = pol(...S, u, a); return pol(...p, s, a + 90) }
      at('bend', 0, 0, 1, 0, () => bold(() => { r('Y', SB([cr(at2(-10, -33)), cr(at2(100, -33)), at2(126, -20), at2(134, 0), at2(126, 20), cr(at2(100, 33)), cr(at2(-10, 33))])) }, 3))
      bold(() => at('bigring', 1270, 1200, .52, 16, () => r('O', [...E(0, -446, 150), ...F(E(0, -446, 84))])), 3)
      at('strand', 0, 0, 1, 0, () => bold(() => { r('Y', SB([cr(at2(-10, 0)), cr(at2(96, 0)), at2(114, 6), at2(122, 20), at2(114, 31), cr(at2(96, 35)), cr(at2(-10, 35))])); r('Y', T([at2(-6, 14), at2(-44, 24), at2(-66, 52), at2(-64, 92)], [17, 17, 17, 18])) ; r('R', P([at2(-22, -42), at2(14, -42), at2(14, 42), at2(-22, 42)])) }, 3)) }
}),
scene('anchorstill', 'Anchor and Rope', () => {
  each(5, i => { r(i % 2 ? 'K' : 'M', Q(-10 + i * 304, -10, 304, 1520), 5) })
  for (const l of ['60,80 84,330 64,560', '150,90 138,200 154,330', '96,1100 84,1240 104,1400', '980,1250 966,1350 986,1440', '1470,1060 1460,1220 1474,1370']) ink(O(l), 4)
  // the wheel hangs behind
  pen(5, () => at('wheel', 1440, 232, 1.1, 22, () => { const arm = a => at('arm', 0, 0, 1, a, () => r('B', B('-15,-60! -24,-120 -16,-170 -20,-232! 20,-232! 16,-170 24,-120 15,-60!'))); each(4, i => arm(i * 90 + 45)); each(4, i => arm(i * 90)); each(8, i => at('spoke', 0, 0, 1, i * 45, () => r('B', B('-18,-264! -16,-280 -22,-300! -15,-316! -26,-350 -20,-392 0,-406 20,-392 26,-350 15,-316! 22,-300! 15,-260 18,-264!')))); r('B', [...E(0, 0, 296), ...F(E(0, 0, 254))]); r('O', [...E(0, 0, 254), ...F(E(0, 0, 212))]); r('Y', E(0, 0, 84)); at('hubcap', 0, 0, 1, 0, () => r('R', E(0, 0, 36))) }))
  // one rope: its whipped end hangs behind the stock, it comes through the ring, crosses the shank in front, turns, runs
  // behind the shank in one straight line and leaves the page
  const line = '372,600 366,440 424,280 560,170 690,160 777,205 880,300 945,410 930,530 830,610 700,650 570,682 440,730 386,810 420,890 520,908 640,866 760,816 880,752 1010,708 1150,686 1290,668 1410,606 1550,470', at1 = i => i / 23, N = 50
  laid(line, 60, N, 'S', 'Y', 0, at1(5)); at('fray', 0, 0, 1, 0, () => { r('S', SB('344,586! 340,640 322,692! 348,676 360,702! 372,680 388,706! 398,678 424,690! 406,640 402,586!'), 5); for (const l of ['362,630 356,660', '380,630 384,664']) ink(SO(l), 4) }); r('B', T('373,620 372,562', [35, 35], 0, 1, false)); ink(L('342,591 404,591'), 4); ink(SO('1352,886 1322,826 1316,690! 1378,680! 1390,826 1370,886'), 9); laid(line, 60, N, 'S', 'Y', at1(12), 1)
  // the anchor: on the end of each arm sits a flat blade in the shape of a spade; the arm lies along its middle and its point stands out beyond it
  at('anchor3', 640, 800, 1.42, 13, () => { const side = (q, t) => marks(t).map(p => p.corner ? cr([p[0] * q, p[1]]) : [p[0] * q, p[1]])
    bold(() => at('palm', 0, 0, 1, 0, () => { for (const q of [1, -1]) r('E', SB(side(q, '320,-58! 262,-20 216,44 196,128! 242,138 288,162! 300,166 322,164! 354,144 398,140! 390,60 364,-8 320,-58!'))) }), 5)
    bold(() => { r('R', SB([...side(1, '30,-240! 26,-60 30,120 54,210 106,246 166,226 224,176 264,100 284,10! 320,-84!'), ...side(1, '332,10! 318,122 284,214 226,300 140,378 56,414 0,456!'), ...side(-1, '56,414 140,378 226,300 284,214 318,122 332,10!'), ...side(-1, '320,-84! 284,10! 264,100 224,176 166,226 106,246 54,210 30,120 26,-60 30,-240!')]))
      r('B', B('-250,-300! -140,-318 0,-324 140,-318 250,-300! 250,-262! 140,-248 0,-244 -140,-248 -250,-262!')); for (const s of [-1, 1]) { r('E', E(s * 262, -281, 27, 30)); r('Y', Q(s * 160 - 17, -324, 34, 82)) } r('E', RR(-48, -334, 96, 100, 16))
      r('R', [...E(0, -430, 88), ...F(E(0, -430, 48))]); r('E', RR(-40, -376, 80, 46, 14)) }, 5)
    ink(O('-180,310 -94,352 0,366 94,352 180,310'), 4); ink(O('-12,-200 -10,0 -14,210'), 4); for (const q of [1, -1]) { ink(SO(side(q, '252,34 238,66 232,92')), 4); ink(SO(side(q, '350,34 358,66 360,92')), 4) } })
  laid(line, 60, N, 'S', 'Y', at1(5), at1(12.04))
  // a wooden block with its sheave and hook hangs by a cord from a nail
  bold(() => at('block', 1342, 1096, 1.14, 5, () => { r('E', B('-16,-150! -26,-190 0,-214 26,-190 16,-150! 0,-140')); r('B', B('-84,-60 -60,-140 0,-160 60,-140 84,-60 88,20 60,100 0,124 -60,100 -88,20')); r('E', P('-20,-156 20,-156 20,122 -20,122')); r('Y', E(0, -14, 50)); r('E', E(0, -14, 22)); r('E', B('-14,120! -14,150 18,176 20,206 0,224 -22,212 -30,190! -56,200! -48,244 0,264 50,240 58,196 40,160 14,146 14,120!')) }), 4)
}),
scene('surfshack', 'Surf Shack', () => {
  const v = cam(0, 1.62, 0, 0, 2, 1900, 750, 850), s = put3(v, -.42, .06, 6.5, 33)
  bg('K'); pen(4, () => { r('Y', E(1330, 330, 120)) }); r('U', Q(-10, 812, 1520, 200)); pen(4, () => rips('1380,850,50')); r('S', B('-20,930! 400,910 900,920 1520,900! 1520,1520! -20,1520!'))
  // the palm behind
  trunk('130,1330 120,1050 140,760 212,440', [50, 38, 31, 27], 12); for (const [a, l, q, c, w] of [[-128, 300, -50, 'M', .34], [-74, 330, 62, 'G', .34], [-152, 320, 60, 'G', .36], [-30, 330, 64, 'M', .34], [178, 270, 60, 'M', .4], [12, 280, 58, 'G', .4]]) pen(5, () => frond(212, 424, a, l, q, c, 6, w)); for (const [a, b] of [[186, 444], [238, 446], [210, 472]]) r('B', E(a, b, 26, 29))
  const F = (x, y, z) => on(s, [x, y, z]), G = (x, y, z) => on(s, [x, y, z], [0, 0, 1]), W = 2.6, D = 1.7, H = 2.05, R = .95, o = .3
  // the platform with its boards
  bold(() => box(s, ['B', 'B', 'S'], -.22, -.1, -.8, W + .44, .12, D + 1), 4); for (let k = 1; k < 5; k++) { const x = -.22 + (k / 5) ** 1.12 * (W + .44); ink(L3(s, [x, .02, -.8], [x, .02, 0]), 5) }
  bold(() => {
    // the gable side with upright boards, then the front
    const gab = P3(s, [0, .02, 0], [0, H, 0], [0, H + R, D / 2], [0, H, D], [0, .02, D]); r('B', gab); within(gab, () => each(4, i => ink(L3(s, [0, 0, (i + 1.03) * D / 5], [0, 4, (i + 1.03) * D / 5]), 4)))
    r('O', P3(s, [0, .02, 0], [0, H, 0], [W, H, 0], [W, .02, 0])); at('corner', 0, 0, 1, 0, () => { for (const x of [0, W - .16]) r('S', P3(s, [x, .02, 0], [x, H, 0], [x + .16, H, 0], [x + .16, .02, 0])) })
    // the serving hatch: a shelf inside with jars
    r('S', F(.2, 0, 0)(Q(0, -1.86, 1.42, 1.06))); const hatch = F(.16, 0, 0)(Q(.08, -1.78, 1.3, .92)); r('U', hatch); r('B', F(.16, 0, 0)(Q(.08, -1.36, 1.3, .07)))
    within(hatch, () => { each(3, i => { const f = F(.31 + i * .44, 1.68, 0); ink(f(L('.14,.04 .14,-.3')), 5); r('RYM'[i], f(B('.08,0! .14,.05 .2,0! .26,.03! .33,.17! .26,.21! .24,.18! .24,.4! .04,.4! .04,.18! .02,.21! -.05,.17! .02,.03!'))); r('S', f(Q(.04, .2, .2, .1))) }) })
    // a wave painted on the boards below it
    { const q = F(.16, 0, 0)(Q(0, -.56, 1.46, .44)); r('K', q); within(q, () => r('S', F(.16, 0, 0)(SB('-.1,-.07! .1,-.2 .3,-.36! .36,-.2 .58,-.2 .8,-.36! .86,-.2 1.08,-.2 1.3,-.36! 1.36,-.2 1.6,-.18! 1.6,.1! -.1,.1!')))); ink(q, 6) }
    // the door
    r('Y', F(1.74, .02, 0)(Q(0, -1.86, .7, 1.86))); r('R', F(1.74, .02, 0)(Q(.18, -1.7, .34, .74))); r('R', F(1.74, .02, 0)(Q(.18, -.78, .34, .6)))
    dot(...F(2.34, .92, 0)(E(0, 0, 0, 0))[0].slice(1), 8)
    // the shelf of the hatch on two brackets
    for (const x of [.3, 1.24]) r('B', P3(s, [x, .7, 0], [x + .08, .7, 0], [x + .08, .76, -.3], [x, .76, -.3])); box(s, ['M', 'M', 'S'], .06, .74, -.36, 1.5, .13, .36) }, 4)
  // the thatch: the slope towards us in rows of straw, over it the ridge
  const top = [-.07, H + R + .1, D / 2], low = [-.07, H - .22, -.42], q = (x, t) => s([x, mix(top[1], low[1], t), mix(top[2], low[2], t)]), X1 = W + o, rows = 4, n = 13
  bold(() => { r('S', P3(s, [-.07, H + R + .1, D / 2], [-.07, H - .22, D + .42], [-.07, H - .52, D + .34], [-.07, H + R - .24, D / 2], [-.07, H - .52, -.34], [-.07, H - .22, -.42]))
    for (let j = rows - 1; j >= 0; j--) { const a = j / rows, b = (j + 1) / rows, p = [cr(q(-.07, a))]; p.push(cr(q(-.07, b))); each(n, i => { const x = u => mix(-.07, X1, (i + u) / n), h = [.1, .075, .115, .085][(i * 3 + j) % 4]; p.push(q(x(.18), b + h * .7), cr(q(x(.5), b + h + .03)), q(x(.82), b + h * .7), cr(q(x(1), b))) }); p.push(cr(q(X1, a))); r(j % 2 ? 'Y' : 'S', SB(p)); each(n, i => { if ((i + j) % 2) { const x = mix(-.07, X1, (i + .5) / n); ink(L([q(x, b - .11), q(x, b + .02)]), 4) } }) }
    const rd = [[-.13, 0], [X1 + .05, 0]].map(([x]) => s([x, H + R + .14, D / 2])); r('B', T(rd, [19, 19])) }, 4)
  // the sign stands on two posts on the ridge
  { const S = F(.36, H + R + .1, D / 2); bold(() => { r('B', S(Q(.3, -.42, .17, .42))); r('B', S(Q(1.42, -.42, .17, .42))); r('R', S(RR(0, -.94, 1.9, .58, .2))) }, 3); words('SURF', .3, -.83, .36, 9, S, 1.0) }
  // the rack with three boards
  bold(() => { surfboard(118, 1380, 1, 1, 'YRS', 0); surfboard(272, 1400, .98, 2, 'MSU', 1); surfboard(424, 1410, .98, 4, 'ROS', 2) }, 4)
  // the boards stand in a trough of planks
  at('trough', 0, 0, 1, 0, () => bold(() => { r('B', P('22,1316 548,1306 548,1352 22,1364')); r('B', P('22,1364 548,1352 548,1414 22,1426')); r('O', P('34,1290 78,1290 78,1446 34,1448')); r('O', P('496,1280 540,1280 540,1434 496,1436')) }, 4))
  // on the shelf: a coconut to drink from, two bottles
  { const [x, y] = s([.46, .87, -.2]); at('nut', x, y, .95, 0, () => { bold(() => { r('B', B('-54,-66! -62,-22 -34,2 34,2 62,-22 54,-66! 0,-52')); r('S', E(0, -66, 54, 16)) }, 3) }) }
  { const [x, y] = s([1.24, .87, -.2]); at('bottles', x, y, .82, 0, () => bold(() => { r('G', SB('-30,0! -31,-66 -14,-98 -12,-136! 12,-136! 14,-98 31,-66 30,0!')); r('R', SB('38,0! 38,-56 52,-82 53,-110! 75,-110! 76,-82 90,-56 90,0!')) }, 3)) }
  at('soles', 1050, 1400, .74, 0, () => { for (const [a, b, t, f] of [[-60, -64, -72, 1], [52, 54, -98, -1]]) at('sole', a, b, [f * .84, .96], t, () => { const s = SB('4,-134 48,-120 62,-66 48,4 48,76 36,122 0,136 -36,122 -46,76 -44,4 -60,-62 -46,-116'); r('U', s); within(s, () => r('Y', SB('2,-104! 26,-86 60,-40 90,24! 90,66! 44,34 22,-10 2,-52! -18,-10 -40,34 -90,66! -90,24! -60,-40 -24,-86'))); ink(s) }) }); bold(() => dune(1420, 1520, .82, '-120,240 -50,300 30,270 90,220'), 2)
}),
scene('bottlemessage', 'Message in a Bottle', () => {
  bg('Y')
  const hem = (t, k) => { const p = pp(t), out = [['M', ...p[0]]]; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], x = b[0] - a[0], y = b[1] - a[1], g = Math.abs(x) * k; out.push(['C', a[0] + x * .16, a[1] + y * .16 + g, b[0] - x * .16, b[1] - y * .16 + g, ...b]) } return out }
  // the last of a wave high up: the sea, a thick hem of foam, a strip of wet sand; below it only dry sand
  r('S', SO('-40,520 150,508 420,512 700,462 930,430 1200,416 1400,384 1540,358').concat([['L', 1540, -40], ['L', -40, -40], ['Z']]), 4)
  r('M', [...hem('1540,262 1430,316 1330,300 1200,344 1060,322 960,356 800,340 700,392 540,374 440,420 270,400 170,430 40,408 -40,424', .42), ['L', -40, -40], ['L', 1540, -40], ['Z']], 7)
  r('K', [...hem('-40,322 90,306 250,318 390,290 560,298 700,258 880,262 1030,226 1190,236 1330,200 1440,206 1540,176', .2), ['L', 1540, -40], ['L', -40, -40], ['Z']], 5)
  chop('U', 170, [[-60, -40], [210, -10], [520, -20], [800, 12], [1080, 20], [1330, 50], [1580, 40]], -40, 24, 5); pen(4, () => rips('250,80,70 720,60,70 1130,60,70 560,250,56 1140,186,50'))

  // the shadow of the bottle on the sand
  r('O', SB('250,1290! 600,1112 960,920 1080,850! 1130,900 1100,960 900,1086 620,1240 400,1340 280,1360!'), 4)
  at('bottle', 660, 890, 1.46, 62, () => {
    // the cork stands well out of the neck: rounded edge, pores and grain
    bold(() => { r('B', SB('-34,-512! -42,-590! -36,-604 0,-610 36,-604 42,-590! 34,-512!')); turned('M', '46,-520! 56,-512 56,-470 46,-462! 46,-360! 54,-296 118,-232 146,-150 148,0 148,330! 138,372 104,388!') }, 5)
    ink(SO('-42,-590 0,-582 42,-590'), 4); for (const [x, y, q] of [[-20, -560, 9], [14, -566, 10], [-6, -540, 9], [24, -538, 7]]) ink(L([[x - q, y], [x + q, y + 3]]), 5)
    turned('K', '32,-490! 32,-350 42,-282 104,-216 128,-140 130,0 130,318! 118,352 92,364!', 4); ink(O('-92,364 -50,322 0,310 50,322 92,364'), 4); r('M', SB('-46,-520! -57,-508 -57,-474 -46,-462! 0,-452 46,-462! 57,-474 57,-508 46,-520! 0,-508'))
    // the letter: a sheet with a roll at either end, each shows the spiral of its paper
    const e = 61; at('letter', 13, 0, 1, 0, () => { r('S', SB([cr([-e, -146]), [-e - 5, 20], cr([-e, 232]), cr([e, 232]), [e + 5, 20], cr([e, -146])]))
      for (const [y, f] of [[-156, 1], [240, -1]]) { r('S', B([cr([-e - 14, y - 33]), cr([e + 6, y - 33]), cr([e + 6, y + 33]), cr([-e - 14, y + 33]), [-e - 22, y]])); r('O', E(e + 8, y, 31, 37)); ink(SO(each2(15, i => pol(e + 8, y, 21 - i * 1.4, i * 44 * f + 100))), 4); ink(L([[-e, y + f * 12], [e - 40, y + f * 12]]), 4) }
      each(4, i => { const x = 48 - i * 27; for (const [a, z] of [[[-108, -40], [-16, 80], [104, 176]], [[-108, 10], [36, 120]], [[-108, -56], [-32, 60], [84, 130]], [[-108, -10], [16, 70]]][i]) { const n = Math.round((z - a) / 15); ink(SO(each2(n + 1, k => [x + (k % 2 ? -6 : 5), a + (z - a) * k / n])), 4) } })
      r('R', BUMP(each2(8, i => pol(-36, 160, 33, i * 45)), .3)); at('seal', 0, 0, 1, 0, () => r('Y', E(-36, 160, 17), 4)) })
    // light on the glass: one long shine that follows her side from the shoulder down
    r('M', SB('-66,-226! -98,-196 -114,-130 -117,0 -116,160 -108,262! -95,160 -93,0 -93,-110 -84,-170'), 4); ink(SO('-18,-450 -19,-380 -22,-330'), 5) })
  // bladder wrack beside the neck: flat straps that fork again and again, a bladder in each, one of them lies over the glass
  each(5, () => r('G', E(1300, 850, 0, 0), 0)) // the old seaweed: its numbers stay taken
  at('wrack', 0, 0, 1, 0, () => wrack('G', 'B', { way: [[1466, 976], [1404, 944], [1350, 890]], w: [20, 27, 34], kids: [
    { way: [[1350, 890], [1290, 884], [1230, 850]], w: [30, 36, 32], pod: .62, kids: [
      { way: [[1230, 850], [1186, 872], [1160, 920], [1116, 946]], w: [26, 33, 30, 13], pod: .5 },
      { way: [[1230, 850], [1190, 790], [1150, 726], [1138, 640]], w: [26, 34, 31, 13], pod: .42 }] },
    { way: [[1350, 890], [1378, 840], [1366, 780]], w: [30, 36, 32], pod: .6, kids: [
      { way: [[1366, 780], [1322, 764], [1296, 728], [1262, 716]], w: [26, 33, 30, 13], pod: .54 },
      { way: [[1366, 780], [1414, 744], [1412, 690], [1440, 640]], w: [26, 34, 31, 13], pod: .5 }] }] }))
  // a mound of sand has blown up over the foot of the bottle; pebbles and shells lie on it, before the glass
  bold(() => r('O', SB('-20,1520! -20,1150! 60,1120 150,1128 240,1190 330,1262 450,1330 600,1392 760,1440 900,1520!')), 1)
  starfish(200, 700, 118, -8, 'O'); pebble(86, 900, 96, 0, 'P')
  bold(() => scallop(196, 1330, 1.1, -16, 'P', 'S', 7), 3)
  pebble(395, 1400, 120, 0, 'E'); pebble(520, 1450, 92, 2, 'P'); pebble(330, 1476, 110, 1, 'Y')
  bold(() => at('whelk', 1210, 1200, 1.15, 64, () => { r('O', SB('-104,-36! -112,30 -80,104 -26,160 0,214! 30,206! 60,150 104,60 108,-34! 0,4')); r('S', SB('-76,-100! -112,-74 -104,-36! 0,6 108,-34! 114,-70 78,-104! 0,-66')); r('O', SB('-50,-148! -82,-128 -76,-100! 0,-64 78,-104! 82,-130 50,-150! 0,-120')); r('S', SB('0,-222! -30,-188 -50,-148! 0,-116 50,-150! 30,-190'))
    r('P', SB('92,-4! 40,8 6,56 0,120 12,190! 40,140 74,76 96,30')); ink(SO('-76,10 -78,56 -50,108'), 4); ink(SO('-44,26 -46,66 -26,112'), 4) }), 3)
  bold(() => mussel(800, 1290, .95, -20), 3)
  // grains of sand
  for (const [x, y] of [[60, 600], [420, 560], [560, 560], [330, 860], [500, 700], [620, 640], [760, 560], [1330, 760], [1400, 900], [1240, 700], [1290, 960], [760, 1200], [1000, 1130], [1060, 1400], [1120, 1440], [1400, 1330], [1440, 1160], [960, 1230], [1330, 1420], [620, 1290], [470, 800], [260, 940], [900, 1420]]) { const a = (x - 660) * cos(62) + (y - 890) * sin(62), b = (y - 890) * cos(62) - (x - 660) * sin(62); if (Math.abs(a / 1.46) < 190 && b / 1.46 > -660 && b / 1.46 < 430 || [[200, 700, 130], [420, 620, 70], [800, 1290, 150], [1210, 1200, 260], [1300, 810, 240]].some(([p, q, k]) => Math.hypot(x - p, y - q) < k)) continue;  dot(x, y, 4.5); dot(x + 34, y + 16, 3.5); dot(x + 8, y + 36, 3.5) }
}),
scene('sandcastle', 'Grand Sandcastle', () => { at('v2', 0, 0, 1, 0, () => {
  bg('K'); pen(4, () => { puff('M', 240, 250, 380, [.12, .3, .38, .2]); puff('M', 1240, 210, 360, [.1, .26, .32, .24, .1]); r('U', Q(-10, 560, 1520, 300)); rips('110,660,60 1360,650,60 90,740,44 1420,750,44') })
  r('M', [...BUMP('1520,812 1380,830 1240,812 1100,830 400,830 260,812 120,836 -20,818', .2, false), ['L', -20, 960], ['L', 1520, 960], ['Z']], 5); r('S', B('-20,886! 300,862 750,866 1200,860 1520,892! 1520,1520! -20,1520!'))
  // one tower, as it comes out of the pail: a round body, wider at its foot, a band pressed into it, and either a ring of
  // battlements round its top or a pointed cap of dripped sand
  const e = .24, body = (w, h, c, band, o = {}) => { const t = w * .82, f = u => mix(t, w, u / h), bow = (y, up) => { const a = f(y), k = w * .26; return up ? ['C', a * .6, -h + y + k, -a * .6, -h + y + k, -a, -h + y] : ['C', -a * .6, -h + y + k, a * .6, -h + y + k, a, -h + y] }
    r(c, [['M', -t, -h], bow(0), ['L', w, 0], bow(h, true), ['Z']]); const y0 = o.y0 || 30, y1 = y0 + 50; r(band, [['M', -f(y0), -h + y0], bow(y0), ['L', f(y1), -h + y1], bow(y1, true), ['Z']])
    if (o.win) { const [a, b, q, l] = o.win; r('B', ARCH(a - q / 2, b, q, l)); ink(L([[a - q * .8, b + l + 10], [a + q * .8, b + l + 10]]), 5) }; for (const [a, b] of o.dots || []) dot(a, b, 5) }
  const crown = (x, y, w, h, c, band, n, o) => at('keep', x, y, 1, 0, () => { const t = w * .82, m = (a, up, k) => { const bw = t * k * (.62 + .38 * Math.abs(sin(a))), cx = t * .9 * cos(a), cy = -h + t * e * sin(a) + (up ? 6 : 4); return P([[cx - bw / 2, cy], [cx - bw * .46, cy - t * .42], [cx + bw * .46, cy - t * .42], [cx + bw / 2, cy]]) }
    if (o.flag) { ink(L([[0, -h - 40], [0, -h - 236]]), 9); const d = o.dir || 1; r(o.flag, SB([cr([d * 4, -h - 232]), [d * 60, -h - 246], cr([d * 136, -h - 206]), [d * 70, -h - 180], cr([d * 4, -h - 156])])) }
    for (const a of n > 3 ? [218, 270, 322] : [236, 304]) r(c, m(a, true, n > 3 ? .4 : .46)); r('B', E(0, -h, t, t * e)); body(w, h, c, band, o); each(n, i => r(c, m(n > 3 ? [147, 110, 70, 33][i] : [141, 90, 39][i], false, n > 3 ? .32 : .42))) })
  const capped = (x, y, w, h, c, band, roof, H, o) => at('cone', x, y, 1, 0, () => { const t = w * .82, q = t * 1.24; body(w, h, c, band, { ...o, y0: 64 }); if (o.flag) { ink(L([[0, -h - H + 10], [0, -h - H - 120]]), 9); const d = o.dir || 1; r(o.flag, SB([cr([d * 4, -h - H - 118]), [d * 50, -h - H - 130], cr([d * 112, -h - H - 96]), [d * 56, -h - H - 72], cr([d * 4, -h - H - 50])])) }
    const s = SB([cr([0, -h - H]), [q * .3, -h - H * .6], [q * .68, -h - H * .24], cr([q, -h + 14]), [q * .56, -h + 44], [0, -h + 54], [-q * .56, -h + 44], cr([-q, -h + 14]), [-q * .68, -h - H * .24], [-q * .3, -h - H * .6]]); r(roof, s); within(s, () => { for (const u of [.36, .68]) { const a = -h - H * (1 - u), k = q * 1.2; ink(SO([[-k, a + 6], [0, a + 40], [k, a + 6]]), 5) } }) })
  // the mound, its moat, the island in it
  bold(() => r('O', E(730, 1220, 706, 232)), 3); r('U', E(730, 1220, 648, 188)); r('O', E(730, 1204, 566, 128))
  bold(() => {
    crown(446, 850, 118, 268, 'S', 'L', 3, { dots: [[-56, -150], [48, -100], [-30, -60]] })
    capped(966, 850, 108, 236, 'S', 'L', 'R', 176, {})
    crown(706, 830, 164, 470, 'Y', 'R', 4, { flag: 'R', win: [0, -290, 62, 120], dots: [[-84, -260], [88, -330], [70, -150], [-70, -120], [-100, -350]] })
    // the upper terrace with its frieze of shells, then the wall in front of it
    r('O', SB('352,1040! 366,762! 540,796 730,806 920,796 1096,762! 1110,1040! 730,1080'))
    each(4, i => { const x = 512 + i * 146, y = [848, 864, 864, 848][i]; r(i % 2 ? 'L' : 'M', BUMP([[x - 14, y + 34], [x - 52, y - 2], [x - 28, y - 30], [x + 4, y - 36], [x + 34, y - 26], [x + 52, y], [x + 14, y + 34]], .3)); for (const q of [-20, 0, 20]) ink(L([[x + q * .3, y + 20], [x + q, y - 14]]), 4) })
    each(6, i => { const x = 482 + i * 99, s = 972 + 22 * sin((i + .5) * 30); r('S', P([[x - 34, s + 20], [x - 30, s - 48], [x + 30, s - 48], [x + 34, s + 20]])) })
    r('S', SB('392,1226! 404,956! 560,980 730,988 900,980 1058,956! 1070,1226! 730,1284'))
    crown(290, 1226, 158, 436, 'Y', 'L', 4, { win: [6, -270, 60, 120], dots: [[-84, -200], [80, -270], [-70, -60], [86, -100], [-78, -310]] })
    capped(1160, 1222, 138, 452, 'Y', 'R', 'L', 236, { flag: 'R', win: [0, -286, 56, 110], dots: [[-66, -200], [70, -160], [-40, -90], [30, -60]] })
    r('B', ARCH(642, 1064, 176, 200))
  }, 4)
  each(7, i => { const [x, y] = pol(730, 1152, 132, 180 + i * 30); if (i) r(i % 2 ? 'M' : 'R', E(x, y, 29, 23, i * 30 + 90)); else r('R', E(x, y, 29, 23, 90)) }); for (const [x, y] of [[470, 1090], [530, 1180], [500, 1020], [930, 1080], [980, 1160], [960, 1030]]) dot(x, y, 5)
  // the bridge over the moat is laid of sticks
  bold(() => { r('Y', P('652,1258 808,1258 868,1462 592,1462')); each(2, i => ink(L([[652 + 52 * (i + 1), 1262], [592 + 92 * (i + 1), 1458]]), 5)) }, 3)
  bold(() => { pail(172, 1438, .92, -6, 'R', 'Y', true)
    // the spade stuck in the sand; through its grip one sees the beach
    at('spade', 1330, 1420, 1, 14, () => { r('Y', RR(-20, -250, 40, 170, 8)); r('Y', B('-54,-262! -50,-318 0,-332 50,-318 54,-262! 20,-246 -20,-246')); r('S', B('-22,-294! 0,-308 22,-294! 24,-270 -24,-270')); r('U', B('-56,-92! 0,-104 56,-92! 62,-20 44,30! 16,24 -12,34 -44,26! -62,-20')); ink(L('0,-76 0,-20'), 4) }) }, 3)
}) }),
scene('clifftop', 'Clifftop Walk', () => {
  // horizon at 500. We stand on one headland and look across a bay at the next: turf above, one wall of rock, surf at its foot
  bg('K'); pen(4, () => { r('Y', E(1010, 190, 88)); puff('S', 330, 190, 380, [.12, .28, .36, .2]); puff('S', 1400, 330, 260, [.14, .3, .2]) }); r('U', Q(-10, 500, 1520, 1020)); pen(4, () => rips('1010,960,50 1300,990,60 1420,1070,50'))
  const brink = [[1016, 566], [920, 578], [800, 602], [670, 642], [540, 694], [420, 756], [320, 830], [240, 910]]
  // the cliff: buttresses that stand upright side by side, a broad face and a narrow shaded one by turns, taller as they come nearer
  const xs = [1016, 984, 908, 872, 778, 734, 626, 574, 448, 386, 240], topY = x => { let i = 0; while (i < brink.length - 2 && brink[i + 1][0] > x) i++; const [p, q] = [brink[i], brink[i + 1]]; return mix(p[1], q[1], (x - p[0]) / (q[0] - p[0])) }, footY = (x, i) => topY(x) + 214 + (1016 - x) * .16 + (i % 2 ? 16 : -12)
  const edge = xs.map((x, i) => { const a = topY(x) - (i ? 20 : -4), e = footY(x, i), k = [0, 7, -6, 8, -5, 6, -8, 9, -6, 5, 0][i]; return [[x, a], [x + k, mix(a, e, .34)], [x - k * .6, mix(a, e, .66)], [x + (i % 2 ? -8 : 4), e]] })
  r('S', SB([cr([1008, 774]), [950, 806], [860, 846], [750, 912], [660, 990], [600, 1070], cr([560, 1160]), cr([200, 1200]), cr([300, 900]), cr([1010, 760])]), 5)
  pen(5, () => { for (let i = 0; i < 10; i++) r(i % 2 ? 'S' : 'O', P([...edge[i], ...[...edge[i + 1]].reverse()])) })
  const F2 = (i, u, w) => { const a = along(edge[i], w).p, e = along(edge[i + 1], w).p; return [mix(a[0], e[0], u), mix(a[1], e[1], u)] }
  // ledges and cracks on the broad faces
  for (const [i, ...q] of [[1, [0, .42], [.5, .46], [.7, .4]], [1, [.4, .72], [.7, .7], [1, .75]], [3, [.3, .34], [.6, .38], [1, .33]], [5, [0, .4], [.3, .44], [.62, .4]], [5, [.36, .74], [.7, .72], [1, .77]], [7, [.4, .3], [.7, .34], [1, .3]], [7, [0, .62], [.32, .66], [.6, .61]]]) ink(L(q.map(([u, w]) => F2(i, u, w))), 4)
  for (const [i, u, a, e] of [[1, .55, .14, .34], [1, .3, .6, .86], [3, .7, .48, .84], [5, .5, .14, .3], [5, .25, .56, .84], [7, .3, .16, .5], [7, .66, .44, .8]]) ink(L([F2(i, u, a), F2(i, u + .04, mix(a, e, .5)), F2(i, u - .02, e)]), 4)
  // the surf runs up the little beach
  // and closes round the foot of the cliff
  pen(5, () => r('M', [...BUMP('560,1200 604,1122 650,1052 712,990 786,938 868,896 950,864 1030,836 1078,790 1066,734 1018,706', .3, false), ...SO('1018,706 1010,780 950,810 860,848 750,914 660,992 590,1090 530,1190').slice(1), ['Z']])); ink(SO('1068,880 1000,906 920,940 850,988'), 4)
  // the turf over it, with the light on the hill
  bold(() => { const e = steps(brink, 46); r('G', [...SO('-40,372 140,330 330,318 520,344 640,374 740,430 880,488 980,538 1016,566'), ...SO(e.map(([x, y], i) => [x, y + (i % 2 ? 12 : -4)])).slice(1), ['L', -40, 980], ['Z']]) }, 2)
  // the path runs over the far hill up to the door of the light
  at('farpath', 0, 0, 1, 0, () => r('Y', T('310,900 266,800 276,706 372,620 470,560 540,500 600,440 640,384', [24, 22, 21, 20, 19, 19, 21, 24], 0, 1, false), 5))
  bold(() => at('light', 640, 392, 1.0, 0, () => { r('S', P('-44,0 -30,-200 30,-200 44,0')); within(P('-44,0 -30,-200 30,-200 44,0'), () => { r('R', Q(-60, -84, 120, 90)); r('R', Q(-60, -166, 120, 44)) }); ink(P('-44,0 -30,-200 30,-200 44,0')); at('lightdoor', 0, 0, 1, 0, () => r('B', ARCH(-20, -60, 40, 60), 5)); r('Y', Q(-26, -290, 52, 60)); r('U', P('-54,-196 54,-196 54,-236 -54,-236')); r('R', SB('-42,-284! -22,-322 0,-338! 22,-322 42,-284!')) }), 2)
  pen(5, () => { const gorse = (x, y, k, c) => at('gorse', x, y, k, 0, () => { r(c, [...BUMP('-90,0 -84,-44 -40,-80 20,-84 70,-50 92,0', .36, false), ['C', 50, 16, -50, 16, -90, 0], ['Z']]); ink(BUMP('-40,-30 0,-46 40,-26', .3, false), 4) }); gorse(120, 420, .8, 'Y'); gorse(210, 446, 1, 'O'); gorse(130, 690, 1.1, 'Y'); gorse(660, 548, .74, 'O') }); for (const [x, y, k] of [[400, 410, .7], [90, 560, .8], [790, 520, .6], [160, 800, .8], [560, 640, .6]]) { ink(L([[x - 20 * k, y - 22 * k], [x - 5 * k, y]]), 4); ink(L([[x, y - 32 * k], [x, y]]), 4); ink(L([[x + 20 * k, y - 20 * k], [x + 5 * k, y]]), 4) }

  farSail(1362, 868, .74, 'R', 'S', 'B')
  // our own cliff top falls away to the right
  const land1 = SB('-20,1520! -20,930! 110,884 270,866 420,892 560,960! 640,984 700,1040! 800,1056 860,1104! 960,1112 1020,1160! 1130,1160 1200,1230! 1310,1252 1370,1322! 1460,1346 1520,1392! 1520,1520!'); bold(() => r('G', land1), 3)
  { const way = '700,1640 624,1440 520,1290 456,1180 436,1080 448,990 414,920 330,856 260,790', w = [150, 112, 82, 60, 44, 33, 27, 23, 21], s = T(way, w, 0, 1, false); within(land1, () => r('Y', s)); for (const [x, y, q] of [[612, 1420, 40], [508, 1290, 30], [448, 1170, 22]]) ink(O([[x - q, y], [x, y - 9], [x + q, y - 2]]), 4) }
  for (const [x, y, k] of [[556, 1004, .8], [600, 1060, .6], [690, 1090, .9], [760, 1230, 1.1]]) { ink(L([[x - 22 * k, y - 26 * k], [x - 5 * k, y]]), 4); ink(L([[x, y - 38 * k], [x, y]]), 4); ink(L([[x + 22 * k, y - 24 * k], [x + 5 * k, y]]), 4) }
  // a gull on its boulder watches the walkers
  at('perch', 14, -46, 1, 0, () => {  bold(() => { r('B', P('40,1330 56,1250 110,1200 200,1190 262,1240 290,1336 160,1356')); }, 3); ink(L('110,1200 140,1254 120,1310'), 4); ink(L('140,1254 210,1262 262,1240'), 4); ink(L('210,1262 226,1320'), 4); bold(() => gullS(204, 1200, .78, -1, { bk: 1.14, nod: -6, lean: 4, c2: 'K' }), 3) })
  // the signpost stands firm in the turf, the rucksack leans on it
  const sign = (y, x0, x1, tip, c, t, h, dx = 40) => { const s = P([[x0, y - 54], [x1, y - 54], [tip, y], [x1, y + 54], [x0, y + 54]]); r(c, s); words(t, Math.min(x0, x1) + dx, y - h / 2, h, 9) }
  bold(() => { r('B', P('1140,1390 1140,300 1180,256 1220,300 1220,1390')); sign(392, 1330, 830, 740, 'S', 'COAST PATH', 50, 30); sign(526, 1036, 1350, 1430, 'S', 'BAY 2', 60, 40); r('B', E(1180, 340, 0, 0)) }, 5); for (const y of [360, 424, 494, 558]) dot(1180, y, 0); ink(O('1164,800 1158,900 1168,980'), 4); ink(O('1196,680 1202,780 1194,860'), 4)
  // a tuft of broad grass at its foot: all blades from one spot
  const blade = (l, h, w = 22, dx = 0, dy = 0, c = 'M') => { const [x, y] = [1180 + dx, 1412 + dy], m = [x + l * .42, y - h * .52], n = Math.hypot(l, h), [a, b] = [h / n * w, l / n * w]; r(c, SB([cr([x + l, y - h]), [m[0] + a, m[1] + b], cr([x + 12, y]), cr([x - 12, y]), [m[0] - a, m[1] - b]]), 5) }; blade(4, 176, 24, 2, 6); at('postgrass', 0, 0, 1, 0, () => { blade(-96, 92, 20, -24, 12); blade(74, 78, 20, 24, 12); blade(52, 146, 22, 14, 14, 'K'); blade(-52, 138, 22, -14, 14, 'K') }); pebble(1070, 1462, 110, 0, 'S')
  bold(() => at('pack', 940, 1440, .95, 3, () => { r('B', SB('-108,-30! -176,-100 -180,-230 -108,-306! -90,-272! -122,-215 -120,-115 -90,-76!')); r('R', SB('-120,-6! -134,-140 -118,-280 -80,-330! 80,-330! 118,-280 134,-140 120,-6! 0,14')); r('O', SB('-104,-320! -60,-360 60,-360 104,-320! 118,-240 104,-190! 0,-166 -104,-190! -118,-240'))
    r('M', RR(-140, -420, 280, 74, 36)); ink(ARC(-104, -383, 18, 0, 270), 4); for (const s of [-1, 1]) { r('Y', P([[s * 62 - 19, -424], [s * 62 + 19, -424], [s * 62 + 19, -196], [s * 62 - 19, -196]])); r('S', Q(s * 62 - 24, -208, 48, 42)) }
    r('O', SB('-76,-130! 0,-118 76,-130! 82,-24! 0,-10 -82,-24!')); r('Y', SB('-82,-136! 0,-122 82,-136! 78,-88! 0,-70 -78,-88!')); r('B', E(0, -84, 11)) }), 5)
  bold(() => at('flask', 736, 1456, .82, -4, () => { r('U', SB('-42,0! -46,-130 -34,-160! 34,-160! 46,-130 42,0! 0,10')); r('R', SB('-32,-160! -32,-206! 32,-206! 32,-160! 0,-152')); r('S', SB('-46,-104! 0,-92 46,-104! 45,-56! 0,-44 -45,-56!')) }), 4)
  // wild pinks: in each tuft one open flower seen from the front, one from the side on its calyx, one bud
  const pinks = (x, y, open, side, bud, c, c2) => at('pinks', x, y, 1, 0, () => {
    at('stem', 0, 0, 1, 0, () => { for (const [a, b] of [side, bud, open]) r('M', T([[a * .4, 20], [a * (a === open[0] ? .7 : .96), b * .5], [a, b]], [19, 17], 0, 1, false), 5) })
    at('leaf', 0, 0, 1, 0, () => { for (const [a, l, h, w, c3] of [[-84, -70, 84, 46, 'M'], [80, 70, 78, 46, 'M'], [-44, -34, 122, 48, 'K'], [42, 34, 116, 48, 'K'], [0, -6, 136, 50, 'M']]) r(c3, SB([cr([a - w / 2, 40]), [a - w * .4 + l * .3, 24 - h * .5], cr([a + l, 24 - h]), [a + w * .6 + l * .3, 24 - h * .45], cr([a + w / 2, 40])]), 5) })
    at('bud', bud[0], bud[1], 1, bud[2], () => { r(c2, SB('-22,-20! -20,-48 0,-74! 20,-48 22,-20! 0,-12')); r('K', SB('-26,-24! -13,-34! 0,-22! 13,-34! 26,-24! 28,6 14,30 0,34 -14,30 -28,6')) })
    at('side', side[0], side[1], 1, side[2], () => { r(c2, SB('-18,6! -50,-14 -74,-44! -56,-50 -46,-62! -32,-62 -22,-76! -10,-70 0,-80! 10,-70 22,-76! 32,-62 46,-62! 56,-50 74,-44! 50,-14 18,6!')); for (const s of [-1, 1]) ink(L([[s * 10, -10], [s * 24, -52]]), 4); r('K', SB('-22,-4! -8,-10 8,-10 22,-4! 24,24 12,48 0,52 -12,48 -24,24')) })
    at('open', open[0], open[1], .9, open[2], () => { each(5, i => at('petal', 0, 0, 1, i * 72, () => { r(c, SB('0,0! -36,-50! -36,-70 -16,-78! 0,-68! 16,-78 36,-70 36,-50!')); ink(L('0,-34 0,-52'), 4) })); r('Y', E(0, 0, 19)) }) })
  bold(() => { pinks(1362, 1484, [0, -146, 10], [-90, -244, -14], [96, -250, 8], 'O', 'R'); pinks(146, 1486, [6, -150, -8], [100, -216, 14], [-94, -226, -8], 'R', 'O') }, 3)
}),
scene('crabdock', 'Crab Pots on the Dock', () => {
  // the horizon stands high at 190, uprights stay upright: a lens that is shifted, not tilted
  const v = cam(0, 2.05, 0, 0, 0, 1900, 750, 190)
  bg('K'); pen(4, () => { land('G', '960,196 1040,166 1140,150 1260,128 1400,120 1540,96', 192); r('S', P('1196,146 1206,76 1254,76 1264,146')); at('lightroof', 0, 0, 1, 0, () => r('R', P('1188,82 1230,22 1272,82'))) }); puff('S', 250, 142, 330, [.12, .26, .3, .16], 4); r('U', Q(-10, 190, 1520, 700)); pen(4, () => rips('1290,256,60 560,254,50'))
  // broad bands of swell, and a gull on the near post that looks after the boat
  at('swell', 0, 0, 1, 0, () => { chop('K', 330, [[-60, 10], [170, 30], [420, 6], [640, 24], [930, 10], [1190, 34], [1420, 10], [1580, 20]], 900, 22, 5); chop('U', 486, [[-60, 20], [130, 0], [400, 30], [690, 10], [1000, 20], [1240, 34], [1440, 4], [1600, 20]], 900, 24, 5) })
  pen(4, () => rips('110,400,56 1330,420,60 1210,620,60 620,620,50'))
  // a small crab boat comes home with pots on her after deck
  at('boat', 850, 500, 1, 0, () => { ink(L('58,-150 58,-372'), 9); r('Y', SB('54,-366! 8,-356 -44,-332! -2,-318 54,-322!'), 5)
    r('O', RR(-186, -138, 78, 80, 8), 5);
    bold(() => { r('S', P('-14,-60 -4,-190 124,-190 146,-60')); r('R', P('-30,-190 -26,-214 142,-214 156,-190')) }, 3); r('K', P('14,-168 54,-168 54,-116 10,-116'), 5); r('K', P('74,-168 110,-168 120,-116 74,-116'), 5)
    bold(() => { r('R', [...SO('-250,-84! -120,-62 60,-66 190,-100 262,-136! 246,-60 216,-2!'), ['C', 190, 14, 160, 16, 136, 2], ['C', 110, 18, 60, 22, 36, 6], ['C', 10, 22, -40, 24, -66, 8], ['C', -90, 24, -140, 24, -166, 6], ['C', -186, 20, -212, 18, -234, 0], ['Z']]); r('S', SB('-252,-92! -120,-70 60,-74 190,-108 268,-146! 262,-114! 190,-78 60,-44 -120,-40 -248,-62!')) }, 4)
    // the wave at her stem, and what she leaves behind
    r('S', SB('24,26! 70,2 116,-4 148,10! 164,-20 200,-34 232,-12! 262,-14 288,2 304,30! 262,20 226,24 196,36! 150,24 112,26 84,38! 60,28'), 5); ink(SO('-300,14 -270,4 -246,14'), 4); ink(SO('-340,34 -296,24 -250,36 -200,30'), 4); ink(SO('-140,42 -90,34 -40,44'), 4) })
  // two posts and the rope that is made fast to both with a pair of turns
  const bx = 330, ex = 1410, by = 840; bold(() => laid([[bx, by - 292], [480, by - 226], [800, by - 172], [1130, by - 184], [ex, by - 226]], 46, 21, 'S', 'Y'), 2); bold(() => { post(bx, by + 20, 124, 440, 'B', 'Y'); post(ex, by + 20, 124, 350, 'B', 'Y') }, 3)
  bold(() => { turnsB(bx, by - 354, 63, 50, 2); turnsB(ex, by - 268, 63, 50, 2) }, 2)
  bold(() => gullC(330, 418, .82, -1, { nod: 4, c: 'S', c2: 'E' }), 3)
  // the dock: boards that run away from us
  r('E', P3(v, [-6, 0, 2.6], [-6, 0, 5.8], [6, 0, 5.8], [6, 0, 2.6])); for (let i = -8; i <= 8; i++) ink(L3(v, [i * .46 + .1, 0, 2.6], [i * .46 + .1, 0, 5.8]), 5); r('B', P3(v, [-6, 0, 5.8], [-6, .1, 5.8], [6, .1, 5.8], [6, 0, 5.8])); r('Y', P3(v, [-6, .1, 5.8], [-6, .1, 6.1], [6, .1, 6.1], [6, .1, 5.8]))
  // the line of the float lies on the boards and runs under the pot
  at('floatline', 0, 0, 1, 0, () => r('Y', T('150,1010 84,1064 60,1130 92,1190 76,1250 92,1300', [16, 16], 0, 1, false)))
  // the pot: one creel, its back of laths as wide as its floor, netting over the end that looks at us
  at('creel', 0, 0, 1, 0, () => { const W = 1.02, D = .92, S = .34, R = .58, c = put3(v, -1.72, 0, 4.85, -24), arch = (q, z, n = 30) => [c([q, .02, z]), ...each2(n + 1, i => { const t = 180 - i * 180 / n; return c([W / 2 + (W / 2 - q) * cos(t), S + (R - q) * sin(t), z]) }), c([W - q, .02, z])]
    const A = (i, z) => { const p = [[0, .02], [0, S], ...each2(7, j => [W / 2 - W / 2 * cos((j + 1) * 22.5), S + R * sin((j + 1) * 22.5)]), [W, S], [W, .02]][i]; return c([p[0], p[1], z]) }
    bold(() => { for (let i = 0; i < 10; i++) { const q = [A(i, 0), A(i, D), A(i + 1, D), A(i + 1, 0)]; if (turnOf(q) > 0) r(i % 2 ? 'Y' : 'O', P(q)) }
      r('B', P(arch(0, 0))); const f = P(arch(.085, 0)); r('S', f); within(f, () => zigzags(inset(on(c, [0, 0, 0], [1, 0, 0], [0, 1, 0]), .1), W - .2, S + R - .2, 9, 9, (x, y) => { const X = x + .1, Y = y + .1; return Math.hypot(X - W / 2, Y - .42) < .27 || Y > S - .03 && Math.hypot((X - W / 2) / (W / 2), (Y - S) / R) > .78 }))
      ink(f); funnelB(on(c, [W / 2, .42, 0], [1, 0, 0], [0, 1, 0]), .23, .125, 0)
      for (const [p, q] of [[[W, .03, 0], [W, .03, D]], [[-.04, .03, 0], [W + .04, .03, 0]]]) r('R', T([c(p), c(q)], [21, 21])) }, 4) })
  // its float has been thrown down beside it
  bold(() => at('float', 236, 1372, 1, -62, () => { ink(L('0,60 0,-176'), 14); const s = SB('0,-120! 44,-104 66,-40 58,30 30,76 0,84 -30,76 -58,30 -66,-40 -44,-104'); r('R', s); within(s, () => r('S', B('-90,-50! 0,-30 90,-50! 90,14! 0,34 -90,14!'))); ink(s) }), 4)
  // the crab: four legs a side, each with its knee and a pointed foot, then the claws, the shell on top
  bold(() => at('crab', 962, 1128, 1.01, 0, () => {
    for (const s of [-1, 1]) at('half', 0, 0, [s, 1], 0, () => {
      const leg = (a, k, t, w) => { const d = (p, q) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / n, (q[0] - p[0]) / n] }, m = d(a, k), n = d(k, t), o = (p, e, h) => [p[0] + e[0] * h, p[1] + e[1] * h]
        r('B', SB([cr(o(k, n, -w * .62)), o([mix(k[0], t[0], .45), mix(k[1], t[1], .45)], n, -w * .66), cr(t), o([mix(k[0], t[0], .45), mix(k[1], t[1], .45)], n, w * .22), cr(o(k, n, w * .62))]))
        r('R', SB([cr(o(a, m, -w * .55)), o([mix(a[0], k[0], .5), mix(a[1], k[1], .5)], m, -w * .72), o(k, m, -w * .62), o(k, [m[1], -m[0]], w * .5), o(k, m, w * .62), o([mix(a[0], k[0], .5), mix(a[1], k[1], .5)], m, w * .6), cr(o(a, m, w * .55))])) }
      leg([80, 78], [176, 176], [150, 300], 38); leg([116, 60], [258, 134], [272, 288], 42); leg([140, 30], [322, 66], [376, 224], 44); leg([150, -4], [342, -24], [446, 110], 42)
      r('R', T('130,-56 214,-92 236,-170', [27, 33, 30]))
      at('claw', 232, -192, 1.02, 14, () => { r('R', SB('-16,30! -60,4 -84,-64 -62,-134 -4,-196! -16,-138 2,-92! 34,-60 44,-10 18,30!')); r('O', SB('4,-92! 24,-130 34,-168 22,-214! 66,-172 82,-116 74,-62 46,-18!')) }) })
    for (const s of [-1, 1]) { at('stalk', 0, 0, 1, 0, () => r('O', T([[s * 40, -96], [s * 46, -150], [s * 54, -200]], [19, 18]))); r('S', E(s * 56, -216, 34, 36)); dot(s * 48, -212, 10, 13) }
    r('R', B('-186,-30! -196,-62 -160,-82! -158,-108 -120,-112! -112,-132 -72,-128! -60,-142 -24,-130! 0,-140 24,-130! 60,-142 72,-128! 112,-132 120,-112! 158,-108 160,-82! 196,-62 186,-30! 160,50 90,98 0,110 -90,98 -160,50'))
    at('spots', 0, 0, 1, 0, () => { for (const [a, b, q, w] of [[-112, -34, 26, 20], [112, -34, 26, 20], [-54, 20, 24, 19], [54, 20, 24, 19], [0, -26, 30, 24]]) r('O', E(a, b, q, w)) }) }), 5)
}),
scene('ferry', 'Island Ferry', () => {
  const v = cam(0, 5.4, 0, 0, 4, 1560, 750, 850), b = put3(v, -1.55, 0, 19.5, -27), h = hull(b, { L: 15.6, B: 2.9, tb: .85, H: 2.3, up: 1.4, back: 0, rake: 1.9, lift: .3, w: -.4, full: 2.6, vee: 1.1 })
  bg('Y'); pen(4, () => { r('O', E(1230, 220, 120)); land('G', '-10,640 110,560 260,520 420,590 640,570 800,640 940,750', 800); at('bank', 0, 0, 1, 0, () => r('K', B('960,800! 960,716! 1040,684 1110,664 1180,606 1260,566 1330,590 1390,650 1450,672 1530,660! 1530,800!'))); ink(SO('1262,592 1244,632 1262,668 1240,706'), 4); ink(SO('1326,618 1350,656 1346,692'), 4); ink(SO('1150,664 1130,690 1140,712'), 4) })
  const hy = v([0, 0, 9000])[1]; r('U', Q(-10, hy, 1520, 980)); pen(4, () => rips('1400,800,50'))
  const F = (x, y, z) => on(b, [x, y, z]), D = 4.6
  // smoke drifts aft
  // it rolls up in billows that grow and spread the further they drift
  pen(5, () => { const billow = (c, x, y, w, h, n, a) => { r(c, BUMP(each2(n, i => [x + w * cos(a + i * 360 / n) * (i % 2 ? .96 : 1.03), y + h * sin(a + i * 360 / n)]), .34)); ink(SO([[x - w * .5, y - h * .12], [x - w * .34, y - h * .5], [x + w * .06, y - h * .5], [x + w * .2, y - h * .2], [x + w * .02, y + h * .02]]), 4) }
    billow('E', 50, 190, 168, 126, 9, 10); at('billow', 0, 0, 1, 0, () => { billow('E', 268, 268, 128, 96, 9, 30); billow('E', 412, 372, 92, 76, 8, 8); billow('E', 506, 474, 64, 62, 7, 20) }) })
  bold(() => { r('R', h.strip(0, 1, 1)); r('E', h.deck())
    box(b, ['S', 'E', 'S'], -7.2, 2.2, -2.3, 12, 2.1, 4.6); each(5, i => r('K', F(-6.7 + i * 1.8, 2.75, -2.3)(RR(0, -1.05, 1.3, .95, .3)))); r('B', F(2.5, 2.3, -2.3)(RR(0, -1.7, 1.2, 1.7, .3))); each(2, i => r('K', on(b, [4.8, 2.9, -2 + i * 2.05], [0, 0, 1])(RR(0, -.95, 1.6, .9, .2))))
    box(b, ['O', 'O', 'S'], -7.5, 4.3, -2.6, 12.6, .3, 5.2) }, 5)
  // funnel with its bands, the bridge before it, the mast
  bold(() => { r('R', P3(b, [-2.0, D, -.8], [-2.4, 8.0, -.7], [-.5, 8.0, -.7], [.1, D, -.8])); r('R', P3(b, [-.5, 8.0, -.7], [-.5, 8.0, .7], [.1, D, .8], [.1, D, -.8])); r('S', P3(b, [-2.24, 6.6, -.75], [-2.34, 7.35, -.72], [-.38, 7.35, -.72], [-.24, 6.6, -.75])); r('S', P3(b, [-.38, 7.35, -.72], [-.38, 7.35, .72], [-.24, 6.6, .75], [-.24, 6.6, -.75]));
    box(b, ['S', 'E', 'S'], 1.2, D, -2, 3.2, 1.95, 4); each(2, i => r('U', F(1.5 + i * 1.44, 5.25, -2)(Q(0, -.95, 1.2, .9)))); each(3, i => r('U', on(b, [4.4, 5.25, -1.85 + i * 1.28], [0, 0, 1])(Q(0, -.95, 1.1, .9)))); box(b, ['O', 'O', 'S'], .9, 6.55, -2.3, 3.9, .28, 4.6) }, 4)
  at('sideband', 0, 0, 1, 0, () => r('S', P('567,579 629,589 636,630 621,630 621,646 575,641')))
  ink(L3(b, [2.8, 6.85, 0], [2.8, 9.9, 0]), 11); r('R', P3(b, [2.8, 9.8, 0], [1.2, 9.4, 0], [2.8, 8.95, 0]))
  // the boarded side of the upper deck, before it the lifeboat hangs in two davits
  bold(() => r('S', P3(b, [-7.5, D, -2.5], [-7.5, D + .95, -2.5], [1.0, D + .95, -2.5], [1.0, D, -2.5])), 3); each(8, i => ink(L3(b, [-6.55 + i * .95, D + .24, -2.5], [-6.55 + i * .95, D + .72, -2.5]), 4))
  at('davits', 0, 0, 1, 0, () => bold(() => { for (const x of [-5.95, -3.2]) r('B', T([[x, 5.7, -2.6], [x, 6.9, -2.6], [x + .22, 7.75, -2.75], [x + .8, 8.05, -2.9], [x + 1.35, 7.75, -2.95]].map(b), [17, 17, 17, 16, 15])) }, 2))
  { const q = (x, y) => b([x, y, -2.95]); for (const x of [-4.6, -1.85]) ink(L([q(x, 7.6), q(x, 6.24)]), 7); bold(() => { r('O', B([cr(q(-6.1, 6.15)), q(-5.6, 5.94), q(-4.4, 5.9), q(-3.2, 5.96), cr(q(-1.5, 6.2)), q(-2.0, 5.35), cr(q(-2.6, 5.1)), cr(q(-5.7, 5.1)), q(-6.2, 5.4)])); r('S', B([cr(q(-6.1, 6.15)), q(-5.5, 6.42), q(-4.3, 6.48), q(-3.1, 6.44), cr(q(-1.5, 6.2)), q(-3.2, 5.96), q(-4.4, 5.9), q(-5.6, 5.94)])) }, 3); ink(O([q(-5.8, 5.66), q(-4.4, 5.5), q(-2.7, 5.66)]), 5) }
  bold(() => { for (const [a, e, c] of [[0, .34, 'R'], [.34, .88, 'G'], [.88, 1, 'S']]) r(c === 'S' ? 'Y' : c, h.strip(a, e, -1)) }, 5)
  const rl = u => { const q = h.S(u, 1, -1); return b([q[0], q[1] + .8, q[2]]) }; ink(O(each2(6, i => rl(.85 + i * .029))), 9); each(5, i => ink(L([rl(.85 + i * .036), b(h.S(.85 + i * .036, 1, -1))]), 8))
  { const p = h.S(.54, .8, -1), q = h.S(.78, .8, -1), l = Math.hypot(q[0] - p[0], q[2] - p[2]); words('ISLA', 0, 0, .6, 9, on(b, [p[0], p[1], p[2] - .05], [(q[0] - p[0]) / l, .05, (q[2] - p[2]) / l], [0, -1, 0])) }
  // the sea laps along the hull, the bow throws up a wave
  { const w = h.edge(.3, -1), [bx, by] = w.at(-1); lap('U', w, 150, 16, 12, 12); 
    // foam breaks from the stem and runs back along her side
    at('splash', 0, 0, 1, 0, () => { r('S', SB('1484,1184! 1440,1160 1424,1110 1392,1064 1346,1042 1296,1052 1262,1082 1256,1112! 1216,1086 1168,1086 1124,1108 1106,1142! 1064,1122 1014,1126 972,1144 956,1170! 900,1160 836,1168 772,1186! 860,1204 940,1202 1010,1190! 1090,1212 1180,1208 1250,1190! 1330,1210 1410,1204'), 5)
      for (const l of ['1388,1150 1384,1112 1354,1086 1318,1090', '1230,1160 1208,1132 1172,1128', '1070,1172 1044,1158 1016,1160']) ink(SO(l), 4) }) }
  at('gull', 0, 0, 1, 0, () => {}); gullF(630, 210, .86, 1, 6, { v: 1 }); gullF(1290, 470, .95, -1, -4);
  chop('K', 1300, [[-70, 20], [110, 36], [520, 30], [850, 44], [1160, 24], [1450, 40], [1620, 20]], 1510, 32); pen(4, () => rips('60,1200,40 520,1226,60')); chop('U', 1420, crests(4, 44, .4), 1510, 36)
  // a channel buoy leans in the swell in front, with a gull on it
  at('buoy', 296, 1548, 1, -5, () => { bold(() => { const s = SB('-54,-176! 54,-176! 78,-60 98,40! 0,60 -98,40! -78,-60'); r('R', s); within(s, () => r('S', SB('-120,-112! 0,-92 120,-112! 120,-44! 0,-24 -120,-44!'))); ink(s); r('B', E(0, -176, 74, 31)) }, 4); bold(() => gullS(4, -166, .86, -1, { nod: 2, lean: 2 }), 3) })
  at('swell', 0, 0, 1, 0, () => chop('K', 1488, [[-80, 10], [150, 20], [430, 10], [700, 4], [1000, 16], [1300, 6], [1600, 10]], 1510, 14))
}),
scene('tallwave', 'The Curling Wave', () => {
  // one great wave: every rib of its hollow side sweeps up from the trough and over into the lip
  bg('Y'); pen(4, () => { r('O', E(1320, 490, 120)); land('L', '900,880 1040,800 1180,770 1300,820 1400,790 1520,830', 1000) }); r('U', Q(-10, 880, 1520, 640))
  const ribs = ['980,430 900,392 790,390 690,470 640,620 660,790 760,940 920,1040 1140,1090 1540,1080', '900,330 770,320 640,420 565,620 590,830 720,1010 930,1130 1180,1190 1540,1190', '800,262 660,286 540,410 470,630 500,880 640,1090 870,1230 1160,1300 1540,1320', '690,215 540,266 420,430 360,660 390,930 540,1180 790,1340 1080,1430 1400,1540', '570,190 420,290 300,480 240,720 270,1000 420,1270 640,1440 800,1540', '440,215 290,370 180,580 120,830 140,1110 250,1350 380,1540', '290,290 150,500 50,740 10,960 20,1200 90,1540'].map(pp)
  const crest = pp('-20,660 110,480 290,300 520,190 740,180 900,260 990,390'), body = B([cr([-20, 1520]), cr(crest[0]), ...crest.slice(1, -1), cr(crest[6]), cr(ribs[0][0]), ...ribs[0].slice(1, -1), cr([1540, 1080]), cr([1540, 1520])])
  bold(() => r('U', body), 5); within(body, () => { for (let i = 6; i >= 0; i--) { const q = ribs[i], e = q.at(-1); r('KULUKUK'[i], B([cr(q[0]), ...q.slice(1, -1), cr(e), ...(e[0] < 1500 ? [cr([1560, 1560])] : []), cr([1560, 100]), cr([q[0][0] + 60, 60])])) } })
  // the crest breaks into claws of foam
  const edge = pp('180,404 320,280 520,190 740,180 890,250 976,356 1010,440')
  // foam runs in broken lines up the hollow of the wave
  within(body, () => each(6, i => { const a = ribs[i], q = ribs[i + 1], m = u => { const f = along(a, u).p, g = along(q, u * .96 + .02).p; return [mix(f[0], g[0], .5), mix(f[1], g[1], .5)] }; for (const [s, e] of [[[.14, .32], [.46, .62], [.72, .86]], [[.2, .42], [.54, .66], [.8, .92]], [[.12, .26], [.36, .58], [.7, .8]]][i % 3]) ink(O(each2(6, k => m(mix(s, e, k / 5)))), 5) }))
  // the foam along the lip: one billow beside the other, each closed towards the next by a single bent line; the last one breaks up into points
  // the foam along the lip is one flowing edge that breaks up into claws, behind them a second row in the shade
  { const lip = '60,560 130,452 230,344 360,250 520,186 690,166 840,204 950,290 1016,400 1040,500'
    at('spume', 0, 0, 1, 0, () => bold(() => crestFoam('E', lip, 20, [[.66, 150, 84, 40, 60], [.765, 190, 84, 44, 70], [.86, 200, 80, 46, 84], [.95, 210, 74, 50, 90]], { lines: false }), 3))
    at('foam', 0, 0, 1, 0, () => bold(() => crestFoam('M', lip, 46, [[.1, 80, 74, 24, 20], [.195, 130, 84, 26, 30], [.285, 92, 72, 28, 30], [.38, 150, 86, 32, 40], [.47, 100, 72, 34, 46], [.56, 156, 84, 38, 50], [.645, 104, 70, 40, 60], [.725, 160, 80, 42, 72], [.805, 116, 68, 46, 80], [.88, 164, 76, 50, 88], [.985, 190, 84, 66, 110]]), 4)) }
  // round drops fly off the crest, large ones with a tail that points back to it
  drops([[1146, 600, 28, 70], [1010, 760, 32, 104], [1116, 700, 24, 84], [880, 690, 26, 118], [1130, 400, 26, 20]], 'K'); at('fleck', 0, 0, 1, 0, () => drops([[780, 800, 28, 124], [1060, 190, 28, -34], [330, 120, 28, -70]], 'K')); for (const [x, y, q] of [[1150, 500, 8], [946, 650, 8], [830, 600, 8], [1110, 290, 9], [240, 200, 9], [700, 60, 9]]) dot(x, y, q);
  // a smaller crest breaks in front, where the water runs out at the foot of the wave
  at('front', 0, 0, 1, 0, () => { r('K', SB('640,1540! 760,1450 900,1392 1060,1360 1210,1362 1340,1392 1440,1380 1540,1344! 1560,1540!')); for (const l of ['1120,1488 1250,1478 1380,1484']) ink(SO(l), 5) })
  at('ridge2', 0, 0, 1, 0, () => bold(() => crestFoam('M', '690,1496 780,1440 910,1388 1060,1356 1210,1356 1330,1384 1430,1376 1560,1336', 34, [[.1, 60, 74, 10, 20], [.215, 92, 84, 14, 24], [.33, 64, 74, 16, 30], [.45, 96, 86, 18, 30], [.57, 66, 74, 16, 30], [.69, 90, 84, 20, 30], [.81, 60, 74, 22, 30], [.93, 84, 84, 20, 30]]), 3)); farSail(1200, 905, .72, 'R', 'S', 'B'); gullF(1240, 176, .84, 1, 6, { v: 1, c: 'S', c2: 'M' })
}),
scene('lifeguard', 'Lifeguard Tower', () => {
  // hut, deck and legs in one quiet perspective, seen from the beach at eye level
  const v = cam(0, 1.6, 0, 0, 0, 2800, 830, 975), t = put3(v, -1.5, 0, 12, 24), W = 3.2, D = 2.3, y = 1.9, c = y + .22
  bg('K'); pen(4, () => { puff('M', 230, 200, 360, [.1, .24, .34, .22]); puff('M', 1290, 330, 330, [.14, .3, .34, .18]) })
  r('U', Q(-10, 975, 1520, 400)); pen(4, () => rips('1390,1020,56')); r('M', B('-20,1056! 300,1044 700,1062 1100,1040 1520,1056! 1520,1200! -20,1200!'), 5); r('S', B('-20,1096! 300,1082 700,1100 1100,1078 1520,1094! 1520,1520! -20,1520!'))
  const F = (x, q, z = 0) => on(t, [x, q, z]), G = (x, q, z) => on(t, [x, q, z], [0, 0, 1]), z = .7, hw = W - .3, H = 1.95, zd = -.3
  bold(() => {
    at('rearpost', 0, 0, 1, 0, () => box(t, ['B', 'B', 'B'], W + .36, -.4, D - .2, .2, y + .4, .2))
    for (const x of [0]) box(t, ['B', 'B', 'B'], x, 0, D - .2, .2, y, .2)
    for (const x of [0, W + .02]) box(t, ['O', 'O', 'O'], x, -.05, 0, .22, y + .05, .22)
    // the hut stands back on the deck
    box(t, ['O', 'O', 'S'], -.25, y, zd, W + .5, .22, D + .5)
    r('O', P3(t, [.15, c, z], [.15, c + H, z], [.15, c + H, D], [.15, c, D])); within(P3(t, [.15, c, z], [.15, c + H, z], [.15, c + H, D], [.15, c, D]), () => each(6, i => ink(G(.15, c, z)(L([[-.1, -.28 * (i + 1)], [D - z + .1, -.28 * (i + 1)]])), 4))); r('R', F(.15, c, z)(Q(0, -H, hw, H))); each(6, i => ink(F(.15, c, z)(L([[0, -.28 * (i + 1)], [hw, -.28 * (i + 1)]])), 4))
    // a framed window with four panes and its sill, a whole door with two panels and a knob
    { const f = F(.34, c + .9, z); r('S', f(Q(0, -.9, 1.12, .9))); ink(f(Q(0, -.9, 1.12, .9)), 6); each(2, i => each(2, j => r('K', f(Q(.11 + i * .48, -.79 + j * .36, .42, .3))))); r('Y', f(Q(-.08, 0, 1.28, .13))) }
    { const f = F(1.7, c, z); r('S', f(Q(0, -1.74, .92, 1.74))); r('U', f(Q(.11, -1.63, .7, 1.63))); r('K', f(Q(.23, -1.5, .46, .44))); r('Y', f(Q(.23, -.76, .46, .6))); dot(...f(E(.68, -.95, 0, 0))[0].slice(1), 6) }
    // a hipped roof over all of it
    const e = c + H, a = [-.25, e, z - .6], b = [W + .25, e, z - .6], d = [-.25, e, D + .3], k = [.95, e + 1.15, 1.3], l = [W - .95, e + 1.15, 1.3]; r('Y', P3(t, a, k, l, b)); r('O', P3(t, a, k, [.95, e + 1.15, 1.6], d)); for (const u of [.25, .5, .75]) ink(L3(t, a.map((q, i) => mix(q, k[i], u)), b.map((q, i) => mix(q, l[i], u))), 4); each(4, j => each([5, 4, 3, 2][j], i => { const u = j / 4, w = (j + 1) / 4, x = (i + 1) / [6, 5, 4, 3][j], p = q => { const A = a.map((n, m) => mix(n, k[m], q)), Bq = b.map((n, m) => mix(n, l[m], q)); return A.map((n, m) => mix(n, Bq[m], x)) }; ink(L3(t, p(u), p(w)), 4) }))
    // the underside of the eaves over the side wall
    at('soffit', 0, 0, 1, 0, () => r('B', P3(t, [a[0], e - .1, a[2]], [d[0], e - .1, d[2]], [.15, e - .1, D], [.15, e - .1, z], [.15, e + .06, z])))
    r('S', P3(t, [a[0], e - .17, a[2]], a, b, [b[0], e - .17, b[2]])); r('S', P3(t, [a[0], e - .17, a[2]], a, d, [d[0], e - .17, d[2]])) }, 5)
  { const [mx, my] = t([W / 2, c + H + 1.15, 1.3]); ink(L([[mx, my], [mx, my - 150]]), 10); r('R', SB([cr([mx + 4, my - 148]), [mx + 60, my - 166], [mx + 110, my - 140], cr([mx + 170, my - 156]), cr([mx + 166, my - 68]), [mx + 108, my - 52], [mx + 60, my - 78], cr([mx + 4, my - 60])])) }
  // the ladder comes up to a gap in the rail, straight before the door, and ends at the edge of the deck
  const zr = zd + .04, lx = 1.02, lw = .92; bold(() => { const q = u => mix(-1.0, zd - .02, u); for (const u of [.13, .32, .51, .7, .88]) r('Y', P3(t, [lx + .1, c * u - .08, q(u)], [lx + .1, c * u + .08, q(u)], [lx + lw - .1, c * u + .08, q(u)], [lx + lw - .1, c * u - .08, q(u)])); for (const x of [lx, lx + lw - .2]) r('B', P3(t, [x, -.06, q(0)], [x + .2, -.06, q(0)], [x + .2, c + .03, q(1)], [x, c + .03, q(1)])) }, 3)
  // the rail is boarded up, with a hand rail on top; it stops on both sides of the gap
  const rail = (x0, x1) => { const f = F(x0 - .04, c, zr), w = x1 - x0 + .08, n = 4; at('panel', 0, 0, 1, 0, () => r('Y', f(Q(0, -.62, w, .62)))); each(n - 1, i => ink(f(L([[w * (i + 1) / n, -.62], [w * (i + 1) / n, 0]])), 5)); r('S', F(x0 - .12, c, zr)(Q(0, -.76, x1 - x0 + .24, .21))) }
  // it runs round the corner and along the side of the hut
  at('siderail', 0, 0, 1, 0, () => bold(() => { const z1 = D + .16, f = G(-.16, c, zr), w = z1 - zr, n = 4; r('Y', f(Q(0, -.62, w, .67))); each(n - 1, i => ink(f(L([[w * (i + 1) / n, -.62], [w * (i + 1) / n, .05]])), 5)); r('S', f(Q(0, -.76, w + .06, .21))) }, 3))
  bold(() => { rail(-.12, .8); rail(2.09, W + .12) }, 3)
  bold(() => { const f = F(2.74, c + .24, zr - .04), s = f(E(0, 0, .36, .36)); r('S', s); within(s, () => each(4, i => r('R', f(SEC(0, 0, .16, .37, i * 90 + 22, i * 90 + 68))))); r('Y', f(E(0, 0, .17, .17))); ink(s) }, 4)
  // the feet are dug in: a heap of sand round each
  const heap = (x, z, l, m, s = 0) => { const [a, b] = t([x, 0, z]); r('S', SB([cr([a - l, b + 12]), [a - l * .6, b + 2], [a - 34, b - 16 - s], [a + 4, b - 24 - s], [a + 36, b - 14], [a + m * .6, b - 2], cr([a + m, b + 10]), [a + m * .3, b + 22], [a - l * .4, b + 24]]), 5) }
  heap(.1, D - .1, 110, 62); heap(W + .13, .1, 66, 150, 4); heap(.11, .1, 40, 40, 4); heap(lx + lw / 2, -1.0, 90, 90, 6)
  // the rescue board stands in the sand and leans against the edge of the deck
  { const z0 = -.95, x = .53, up = (() => { const a = [0, c, zd - .04 - z0], l = Math.hypot(...a); return a.map(q => q / l) })(), f = on(t, [x, -.04, z0], [.9, 0, 0], up.map(q => -q * .9)), s = SB('0,-2.5! .18,-2.3 .29,-1.9 .31,-1.3 .25,-.55 .12,0! -.12,0! -.25,-.55 -.31,-1.3 -.29,-1.9 -.18,-2.3')
    bold(() => { r('Y', f(s)); within(f(s), () => { r('U', f(P('-.5,-2.05 .5,-2.05 .5,-1.75 -.5,-1.75'))); r('R', f(P('-.5,-1.75 .5,-1.75 .5,-1.45 -.5,-1.45'))); r('U', f(P('-.5,-.75 .5,-.75 .5,-.5 -.5,-.5'))) }) }, 5); ink(f(s)); ink(f(L('0,-1.28 0,-.92')), 4)
    // the loose sand in front, in which all the feet stand; it dips where people come and go
    r('S', SB('-20,1246! 140,1236 280,1250 374,1270 440,1296 504,1318 580,1330 672,1332 780,1326 900,1332 990,1328 1070,1306 1150,1282 1230,1300 1340,1322 1520,1330! 1520,1520! -20,1520!'), 5); ink(O('560,1376 640,1386 720,1376'), 4); ink(O('1030,1366 1090,1352 1150,1362'), 4) }
  // a towel is spread on the sand, a ball lies on it
  at('towel', 0, 0, 1, 0, () => { const s = P('1232,1166 1530,1146 1530,1254 1284,1274'); bold(() => { r('R', s); within(s, () => { for (const a of [56, 172, 288]) r('M', P([[1232 + a, 1100], [1290 + a, 1100], [1342 + a, 1300], [1284 + a, 1300]].map(([x, y]) => [x - 24, y]))) }); ink(s) }, 3); each(6, i => { const q = (i + .5) / 6, x = mix(1232, 1284, q), y = mix(1166, 1274, q); ink(L([[x - 5, y], [x - 22, y + 3]]), 5) }) })
  bold(() => at('ball', 1404, 1180, .7, 0, () => { const c = E(0, 0, 100), p = [-14, -30]; r('Y', c); within(c, () => each(5, i => { const f = (a, k = 1) => { const e = pol(0, 0, 104, a), m = [mix(p[0], e[0], .55), mix(p[1], e[1], .55)]; return [[m[0] * 1.18 - p[0] * .18 * k, m[1] * 1.18 - p[1] * .18], cr(e)] }, a = -126 + i * 72, [o, e] = f(a), [u, w] = f(a + 72); r('UYOUY'[i], SB([cr(p), o, e, cr(pol(0, 0, 190, a + 36)), w, u])) })); ink(c) }), 3)
  // the rescue can with its grip, and at its tip the loop of its line
  at('can', 226, 1416, .8, -5, () => { 
    const grip = (x, y, w, h, rot) => at('grip', x, y, 1, rot, () => bold(() => r('Y', T([[-w, 20], [-w * .9, -h * .7], [-w * .4, -h], [w * .4, -h], [w * .9, -h * .7], [w, 20]], [20, 20], 0, 1, false)), 2))
    grip(-30, -60, 96, 66, 0); at('grip', 0, 0, 1, 0, () => bold(() => r('Y', T('172,-10 226,-46 282,-50 312,-12 286,30 228,36 172,10', [18, 18], 0, 1, false)), 2))
    bold(() => { const s = SB('-224,0 -196,-40 -120,-66 0,-72 110,-66 172,-44 190,0 172,44 110,66 0,72 -120,66 -196,40'); r('R', s); within(s, () => r('M', P('-124,-90 112,-90 112,90 -124,90'))); ink(s) }, 5); words('SOS', -76, -30, 60, 9, q => q, 1) })
  r('S', SB('14,1470! 100,1458 220,1464 330,1454 392,1466! 220,1488'), 5)
  pen(4, () => {  ink(O('60,1190 130,1176 200,1188'), 4); ink(O('880,1456 960,1434 1040,1448'), 4) }); bold(() => dune(1400, 1525, .9, '-120,180 -40,250 60,220', 'G', 'M', 40), 2)
}),
scene('palmhammock', 'Palm Hammock', () => {
  bg('K'); pen(4, () => { r('Y', E(760, 610, 190)); r('U', Q(-10, 700, 1520, 300)); land('G', '1000,702 1130,650 1280,630 1420,660 1520,650', 704); rips('700,760,80 860,810,70 640,850,60 1010,770,60') });
  r('M', B('-20,900! 300,880 700,904 1100,876 1520,900! 1520,1000! -20,1000!'), 5); r('S', B('-20,936! 300,914 700,940 1100,910 1520,934! 1520,1520! -20,1520!'))
  // two palms that lean apart, one near, one further off
  const crown = (x, y, k, as) => { as.forEach(([a, l, h, c, w]) => frond(x, y, a, l * k, h, c, 6, w)); for (const [a, b] of [[-28, 22], [24, 26], [-2, 50]]) r('B', E(x + a * k, y + b * k, 27 * k, 29 * k)) }
  bold(() => { trunk('250,1240 262,1000 240,720 190,420', [78, 44, 36, 32, 28], 11, 'O'); trunk('1262,1180 1262,980 1290,800 1340,590', [70, 38, 31, 27, 24], 10, 'O') }, 4)
  // tufts of beach grass grow round the feet of the palms; the sand runs out in low swells
  for (const [x, y, k] of [[250, 1250, 1], [1272, 1190, .94]]) { r('M', SB(marks('-112,16! -96,-40! -70,-14! -72,-84! -38,-26! -20,-104! 6,-30! 40,-92! 44,-24! 88,-66! 84,-8! 118,-28! 108,18! 50,30 0,34 -60,30').map(p => { const q = [x + p[0] * k, y + p[1] * k]; return p.corner ? cr(q) : q })), 5); ink(SO([[x - 150, y + 30], [x - 90, y + 42], [x - 10, y + 50], [x + 90, y + 40], [x + 168, y + 24]]), 4); ink(SO([[x + 60, y + 62], [x + 120, y + 60], [x + 180, y + 48]]), 4) }
  // the hammock: lines from the trunks to the spreaders, a striped cloth that hangs between them
  const E1 = [[430, 930], [470, 1000], [610, 1100], [760, 1134], [910, 1096], [1040, 992], [1080, 916]], E2 = [[404, 1080], [450, 1160], [600, 1270], [760, 1308], [920, 1262], [1064, 1146], [1108, 1062]], row = u => E1.map((p, i) => [mix(p[0], E2[i][0], u), mix(p[1], E2[i][1], u)])
  // at either end a fan of cord, woven close, gathers the cloth into one knot at the trunk
  at('clew', 0, 0, 1, 0, () => { for (const [x, y, k, s] of [[300, 880, 0, 1], [1232, 850, 6, -1]]) { const [a, z] = [row(-.02)[k], row(1.02)[k]], f = [[x - 30 * s, y - 20], [x, y - 20], a, z, [x, y + 22], [x - 30 * s, y + 22]]; r('Y', P(f)); for (const u of [.34, .67]) { const e = [mix(a[0], z[0], u), mix(a[1], z[1], u)], o = [x, y - 20 + 42 * u]; ink(L([[mix(o[0], e[0], .2), mix(o[1], e[1], .2)], [mix(o[0], e[0], .72), mix(o[1], e[1], .72)]]), 5) } } })
  // the far half of the cloth, seen over the near edge
  at('inside', 0, 0, 1, 0, () => bold(() => r('O', B([...'430,930 520,974 640,1012 760,1024 880,1008 990,964 1080,916'.split(' ').map((q, i) => i % 6 ? pp(q)[0] : cr(pp(q)[0])), ...row(.2).slice(1, -1).reverse()])), 4))
  bold(() => { each(5, i => { const a = row(i / 5), b = row((i + 1) / 5); r('RMYMR'[i], B([cr(a[0]), ...a.slice(1, -1), cr(a[6]), cr(b[6]), ...b.slice(1, -1).reverse(), cr(b[0])])) }); for (const k of [0, 6]) { const p = row(-.1)[k], q = row(1.1)[k]; r('B', T([p, q], [16, 16])) } }, 4)
  bold(() => { for (const [x, y] of [[262, 884], [1268, 854]]) { r('U', B([cr([x - 46, y - 24]), [x, y - 14], cr([x + 46, y - 24]), cr([x + 46, y + 18]), [x, y + 28], cr([x - 46, y + 18])])) } }, 2)
  gull(800, 230, .66, -6)
  // a cushion and a hat
  bold(() => { const cu = B('440,964! 510,958 582,980 656,968! 638,1030 642,1090 662,1150! 586,1140 500,1126 416,1102!'); r('U', cu); within(cu, () => each(2, i => r('Y', B([cr([486 + i * 86, 940]), [488 + i * 86, 1050], cr([478 + i * 86, 1170]), cr([520 + i * 86, 1170]), [530 + i * 86, 1050], cr([526 + i * 86, 940])])))); ink(cu); at('hat', 850, 1080, 1, -10, () => { r('Y', E(0, 20, 150, 46)); r('Y', B('-78,14! -76,-60 -40,-92 0,-84 40,-92 76,-60 78,14! 0,38')); r('R', B('-80,-22! 0,2 80,-22! 78,16! 0,40 -78,16!')) }) }, 3)
  pen(5, () => { crown(190, 410, 1, [[-122, 330, -50, 'M', .34], [-72, 350, 62, 'G', .34], [-150, 330, 60, 'G', .36], [-34, 400, 66, 'M', .34], [176, 300, 55, 'M', .38], [8, 330, 62, 'G', .4]]); crown(1340, 585, .92, [[-62, 330, 50, 'G', .34], [-108, 340, 60, 'M', .34], [-28, 300, 60, 'M', .34], [-148, 400, 62, 'G', .34], [176, 320, 55, 'M', .4]]) })
  bold(() => at('book', 640, 1420, .84, -4, () => { r('R', B('-166,-74! 0,-62 166,-74! 226,66! 0,80 -226,66!')); r('M', B('-146,-80! -70,-98 0,-74! 0,40! -86,14 -188,26!')); r('M', B('146,-80! 70,-98 0,-74! 0,40! 86,14 188,26!')) }), 3); at('lines', 640, 1420, .84, -4, () => { for (const s of [-1, 1]) each(3, i => ink(O([[s * 26, -48 + i * 26], [s * 76, -66 + i * 27], [s * (124 + i * 12), -56 + i * 26]]), 4)) })
  // a coconut to drink from
  bold(() => { at('nut', 1010, 1412, 1.05, 0, () => { r('B', B('-74,-62! -84,-10 -50,40 0,54 50,40 84,-10 74,-62! 0,-44')); r('M', E(0, -62, 76, 26)); at('straw', 0, 0, 1, 0, () => r('R', T('2,-58 22,-150 36,-194 64,-212 128,-218', [15, 14, 14, 14, 14], 0, 1, false))); ink(E(128, -218, 7, 14), 5) }); }, 3)
  bold(() => dune(90, 1520, 1, '-120,200 -60,262 0,230 60,170'), 2); bold(() => dune(1420, 1520, 1, '-90,270 -20,340 50,290'), 2)
}),
scene('stormship', 'Schooner in the Storm', () => {
  bg('L')
  // three great rolling clouds; what is round in them turns in on itself
  pen(5, () => { heapA('M', 760, 110, [[480, 130, 110], [600, 40, 140], [800, 20, 150], [980, 90, 130], [640, 200, 110], [850, 190, 130]], 50)
    heapA('E', 200, 200, [[-20, 100, 160], [150, 40, 160], [330, 60, 150], [30, 290, 130], [470, 240, 100], [180, 300, 120], [340, 280, 120]], 60)
    heapA('E', 1330, 210, [[1190, 170, 130], [1330, 110, 130], [1500, 100, 150], [1090, 290, 95], [1500, 300, 140], [1220, 320, 115], [1360, 330, 120]], 60) })
  // the lightning runs down out of the cloud, thin and branching
  { const fork = '92,404 128,404 84,520 130,536 74,654 112,668 40,836 62,706 24,694 78,570 36,556'; r('Y', P(fork), 5); }
  each(13, i => { const x = [-200, -200, 206, 176, 226, 1700, 1340, 1440, 1390, 1480, 1300, 1430, 1340][i], y = [470, 600, 720, 830, 800, 500, 480, 500, 590, 610, 610, 720, 830][i]; ink(L([[x, y], [x - 24, y + 62]]), 4) })
  { const w = [[-60, 40], [120, 80], [330, 40], [700, 60], [1000, 40], [1260, 100], [1600, 50]]; chop('K', 960, w, 1510, 40, 5) }
  at('ship', 740, 1006, 1, -4, () => {
    // the deck shows behind her near rail: masts and cabin stand on it
    at('deck', 0, 0, 1, 0, () => bold(() => r('S', SB('-536,-178! -400,-160 -240,-140 -60,-128 120,-132 320,-154 510,-190! 230,-60 -60,-40 -330,-80!')), 4))
    const A = -140, Z = 186, sail = (c, t, k2, band, seams, reef = []) => { const s = SB(t); bold(() => r(c, s), 4); within(s, () => { r(k2, SB(band)); for (const q of seams) ink(SO(q), 4) }); ink(s); for (const [x, y] of reef) ink(O([[x + 3, y - 22], [x, y], [x - 7, y + 22]]), 5) }
    // stays, from the mast heads to the bowsprit and from head to head
    ink(L([[Z, -880], [716, -252]]), 5);
    // the head sails belly out from their stays
    sail('S', '226,-834! 440,-585 664,-316! 520,-262 330,-236! 330,-420 290,-640', 'R', '200,-420! 320,-400 480,-420 760,-500! 760,-370! 480,-300 320,-296 200,-310!', ['450,-610 424,-430 410,-220'])
    // gaff sails: laced to the mast in front, drawn out by gaff and boom, their after edge blown full
    sail('S', '186,-596! 70,-650 -34,-716! -84,-560 -98,-400 -80,-206! 50,-192 186,-184!', 'R', '-160,-420! -20,-390 100,-380 240,-400! 240,-300! 100,-280 -20,-290 -160,-320!', ['106,-634 80,-420 100,-176', '30,-672 -10,-440 6,-184'], [[-40, -240], [54, -232], [146, -236]])
    sail('S', '-140,-616! -280,-684 -410,-772! -486,-610 -510,-460 -488,-316! -320,-300 -140,-284!', 'R', '-600,-490! -400,-450 -250,-440 -80,-460! -80,-370! -250,-350 -400,-360 -600,-400!', ['-226,-658 -262,-430 -234,-180', '-318,-710 -376,-450 -354,-184'], [])
    // masts, with gaff and boom that grip them with their jaws
    const spar = (x0, y0, x1, y1, w) => r('B', T([[x0, y0], [x1, y1]], [w, w * .72]))
    bold(() => { for (const [x, y] of [[A, -920], [Z, -900]]) r('B', P([[x - 14, y], [x + 14, y], [x + 21, -90], [x - 21, -90]])); spar(A + 6, -620, -432, -792, 17); spar(Z + 6, -600, -56, -734, 17); spar(A + 8, -270, -528, -306, 18); spar(Z + 8, -172, -92, -200, 17); }, 4)
    for (const x of [A, Z]) for (const y of x === A ? [-540, -460, -380] : [-540, -460, -380, -300]) ink(E(x - 25 - (y + 540) * -.01, y, 15, 9, -8), 6)
    for (const [x, y] of [[A, -620], [Z, -600], [A, -270], [Z, -172]]) ink(E(x + 2, y, 9), 6)
    r('Y', SB([cr([A - 14, -912]), [A - 70, -936], [A - 130, -900], cr([A - 220, -926]), [A - 160, -880], [A - 90, -870], cr([A - 14, -866])]))
    // cabin and hull
    bold(() => { r('R', P('-392,-204 -196,-192 -196,-98 -392,-122')); r('B', P('-412,-236 -176,-222 -176,-188 -412,-202')) }, 3); at('cabinlight', 0, 0, 1, 0, () => { for (const [x, y] of [[-352, -182], [-272, -177]]) r('Y', P([[x, y], [x + 42, y + 2.6], [x + 42, y + 44], [x, y + 41]]), 5) })
    // the sheet of the jib comes down to the rail
    ink(L('330,-238 262,-96'), 7)
    const side = SB('-536,-178! -330,-106 -60,-66 230,-84 510,-190! 486,-90 420,30 330,130! -400,130! -480,20 -520,-90')
    bold(() => { r('B', P('440,-140 724,-268 732,-236 500,-112')); r('R', side); within(side, () => { r('B', SB('-620,-220! -330,-106 -60,-66 230,-84 600,-230! 600,-130! 230,10 -60,28 -330,-12 -620,-120!')); r('S', SB('-620,-120! -330,-12 -60,28 230,10 600,-130! 600,-86! 230,54 -60,72 -330,32 -620,-70!'))
      // the rail, and two runs of planking under it
      at('rail', 0, 0, 1, 0, () => r('Y', SB('-620,-220! -330,-106 -60,-66 230,-84 600,-230! 600,-198! 230,-54 -60,-36 -330,-76 -620,-188!'), 5)) }) }, 5); ink(side)
    for (const l of ['-130,-14 0,-10 130,-14', '190,-22 300,-52 440,-108', '-250,-12 -60,8 60,6', '110,2 230,-12 360,-52']) ink(SO(l), 4) })
  // foam heaps up at her stem, the sea runs along her side
  r('M', E(1150, 1100, 0, 0), 0) // the old foam: its number stays taken
  lap('U', [[250, 1074], [500, 1056], [760, 1024], [1000, 990], [1170, 960]], 150, 30, 20, 0); streaks(1096, [[560, 20], [860, 60], [1180, 130], [1560, 160]], 1, 44, 30)
  at('stemwave', 0, 0, 1, 0, () => bold(() => crestFoam('M', '970,1018 1040,984 1110,944 1190,916 1262,926 1322,976', 24, [[.12, 46, 50, 10, 20], [.3, 74, 60, 16, 30], [.49, 54, 54, 20, 30], [.68, 84, 62, 24, 30], [.9, 76, 62, 34, 50]]), 3))
  { const w = [[190, 50], [390, 20], [640, 60], [900, 20], [1180, 80], [1420, 40], [1640, 70]]; chop('K', 1210, w, 1510, 40); streaks(1210, w, 1, 36, 40) }
  // one great breaker runs in from the left: its back climbs without a break into the lip, the lip falls over in fingers of foam
  at('wave', 0, 56, 1, 0, () => {
  const ribs = ['600,1180 552,1096 476,1070 408,1096 366,1160 360,1240 402,1312 520,1362 760,1370 1060,1312 1300,1270 1540,1254', '440,1000 340,1030 290,1110 285,1210 330,1310 450,1400 650,1446 900,1430 1200,1380 1540,1350', '340,960 240,1000 190,1100 195,1230 250,1360 380,1460 560,1540', '230,950 130,1030 90,1150 100,1310 160,1450 240,1540'].map(pp)
  const back = pp('-20,1130 60,1032 150,962 230,926 310,910 390,918 470,950 540,1010 590,1090 600,1180'), body = SB([cr([-20, 1540]), cr(back[0]), ...back.slice(1, -1), cr(back.at(-1)), ...ribs[0].slice(1, -1), cr(ribs[0].at(-1)), cr([1540, 1540])])
  bold(() => r('K', body), 5); within(body, () => { ribs.slice(1).forEach((q, i) => r(i % 2 ? 'K' : 'U', SB([cr(q[0]), ...q.slice(1, -1), cr(q.at(-1)), ...(q.at(-1)[0] > 1500 ? [cr([1560, 1560])] : []), cr([-60, 1560]), cr([-60, 880])]), 5)); for (const q of ['330,1130 322,1220 366,1316', '250,1080 232,1180 262,1290', '150,1120 142,1240 178,1360', '470,1364 640,1406 860,1398', '960,1376 1180,1330 1380,1304', '420,1440 560,1490 720,1496', '860,1476 1040,1462 1240,1426', '1330,1430 1420,1416 1500,1400', '40,1140 24,1280 60,1430']) ink(SO(q), 4) }); ink(body)
  // the sheet of the lip, with the water still running over it, and the foam that breaks out along its edge
  const sheet = SB('110,992! 230,926 310,910 390,918 470,950 540,1010 590,1090 606,1190! 560,1150 500,1108 430,1070 350,1040 270,1024 190,1022!')
  r('U', sheet, 5); bold(() => ink(SO(back.slice(2)), 14), 0)
  // the foam grows out of the lip: lumps of all sizes along its edge, and under them fingers that curl over, long and short
  { const lip = '60,1034 150,964 230,928 310,912 390,920 470,952 540,1012 590,1092 604,1190'
    at('foam', 0, 0, 1, 0, () => bold(() => crestFoam('M', lip, 30, [[.09, 54, 52, 20, 20], [.2, 84, 62, 26, 30], [.31, 62, 54, 30, 36], [.42, 104, 64, 34, 44], [.53, 72, 54, 38, 50], [.645, 112, 62, 40, 64], [.765, 82, 54, 44, 70], [.87, 124, 54, 52, 84], [.985, 120, 64, 66, 110]]), 4)) }
  drops([[690, 1310, 28, 70], [764, 1290, 26, 50], [838, 1256, 24, 30], [604, 1306, 22, 84]], 'M') })
}),
scene('seasidecafe', 'Seaside Cafe Table', () => {
  // coffee for two above the bay: table, chair and railing in one perspective
  const v = cam(0, 1.62, 0, 0, 27, 1500, 750, 950)
  bg('K'); const hy = v([0, 0, 9000])[1]
  at('ground', 0, 72, 1, 0, () => { r('U', Q(-10, 150, 1520, 620)); pen(4, () => { land('G', '-10,110 200,60 420,96 640,150', 152); rips('240,210,60 1010,196,60') }); farSail(1215, 244, .62, 'R', 'Y', 'O')
  // the balustrade: turned balusters on a wall
  const base = 560; each(6, i => at('bal', 10 + i * 290, base, 1, 0, () => { r('S', B('-34,0! -34,-22! -20,-34 -46,-86 -40,-126 -16,-176 -28,-196! -34,-218! 34,-218! 28,-196! 16,-176 40,-126 46,-86 20,-34 34,-22! 34,0!')); ink(L('-26,-30 26,-30'), 4) })); r('S', Q(-10, 304, 1520, 42)); r('O', Q(-10, 276, 1520, 30)); r('S', Q(-10, base - 4, 1520, 46))
  const fl = Q(-10, 484 + 120, 1520, 1000); r('O', fl) })
  // the tiles lie in the same perspective as the table
  { const fl = Q(-10, 676, 1520, 850), zs = [6.4, 3.7, 2.75, 2.05, 1.5, .9]; within(fl, () => each(5, j => each(9, i => { const x = (i - 4.95) * .72; r((i + j) % 2 ? 'O' : 'Y', P3(v, [x, 0, zs[j]], [x + .72, 0, zs[j]], [x + .72, 0, zs[j + 1]], [x, 0, zs[j + 1]])) }))) }
  // the awning
  each(5, i => r(i % 2 ? 'S' : 'R', [['M', i * 310 - 25, -20], ['L', i * 310 + 285, -20], ['L', i * 310 + 285, 64], ['C', i * 310 + 270, 140, i * 310 - 10, 140, i * 310 - 25, 64], ['Z']]))
  const K = 1.05, tx = -.02, tz = 2.0, disk = (x, y, z, q) => B(ring3(v, x, y, z, q, 16))
  // the chair stands at the far side, turned to the view
  const chair = (x, z, a) => { const s = put3(v, x, 0, z, a), t3 = (c, w, ...p) => r(c, T(p.map(s), [w * 1.15, w * .68], 0, 1, false)); bold(() => { for (const [p, q] of [[-.17, .17], [.17, .17], [-.17, -.17], [.17, -.17]]) t3('R', 18, [p * .9, .45, q * .9], [p * 1.2, 0, q * 1.2]); 
    r('R', B([[-.19, .46, .17], [-.22, .7, .22], [-.2, .92, .25], [0, 1.02, .27], [.2, .92, .25], [.22, .7, .22], [.19, .46, .17]].map((q, i) => i % 6 ? s(q) : cr(s(q))))); r('M', B([[-.13, .5, .17], [-.15, .7, .22], [-.13, .87, .25], [0, .94, .27], [.13, .87, .25], [.15, .7, .22], [.13, .5, .17]].map((q, i) => i % 6 ? s(q) : cr(s(q))))); ink(L([s([0, .53, .18]), s([0, .9, .26])]), 6)
    r('P', B(each2(14, i => s([.23 * cos(i * 360 / 14), .46, .22 * sin(i * 360 / 14)])))) }, 3) }
  chair(-.9, 2.64, 46); chair(.97, 2.7, -47)
  // the table: foot, column, round top
  bold(() => { const [a, yb] = v([tx, .02, tz]), [, yt] = v([tx, .7, tz]); r('G', B([cr([a - 190, yb - 4]), [a - 120, yb - 46], [a, yb - 62], [a + 120, yb - 46], cr([a + 190, yb - 4]), cr([a + 188, yb + 38]), [a + 120, yb + 74], [a, yb + 88], [a - 120, yb + 74], cr([a - 188, yb + 38])])); ink(O([[a - 190, yb - 4], [a - 120, yb + 30], [a, yb + 42], [a + 120, yb + 30], [a + 190, yb - 4]]), 6)
    r('S', B([cr([a - 34, yt]), [a - 30, yb - 200], [a - 40, yb - 100], cr([a - 104, yb - 8]), [a, yb + 14], cr([a + 104, yb - 8]), [a + 40, yb - 100], [a + 30, yb - 200], cr([a + 34, yt])])); r('Y', RR(a - 50, yb - 150, 100, 36, 15)) 
    r('U', wrap([...ring3(v, tx, .72, tz, .62), ...ring3(v, tx, .67, tz, .62)])); r('S', disk(tx, .72, tz, .62)); r('M', disk(tx, .72, tz, .53)) }, 5)
  // a cup of coffee, a slice of cake, flowers in a jug
  const spot = (x, z) => v([tx + x, .725, tz + z])
  { const [x, y] = spot(.02, .2); at('jug', x, y, 1.08, 0, () => { bold(() => { r('U', SB('-64,-114! -46,-84 -66,-42 -54,2 -28,16 28,16 54,2 66,-42 46,-84 64,-114! 0,-90')); r('K', E(0, -114, 64, 27)) }, 3); for (const [a, b, c] of [[-66, -262, -14], [74, -388, 14]]) at('stalk', 0, 0, 1, 0, () => r('G', T([[c * .9, -112], [mix(c, a, .5), mix(-106, b, .4)], [a, b + 20]], [14.5, 14.5], 0, 1, false))); at('stemleaf', 0, 0, 1, 0, () => { leaf(-46, -150, 200, 70, 38, 'M'); leaf(52, -176, -14, 78, 38, 'M') }); each(2, i => daisy([-66, 74][i], [-262, -388][i], [80, 86][i], 6, 'PR'[i], 'Y')) }) }
  { const [x, y] = spot(-.27, -.13); at('cup', x, y, 1.05, 0, () => { bold(() => { r('K', E(0, 0, 146, 62)); r('S', E(0, -2, 92, 36), 4); r('R', B('66,-96! 120,-116 148,-82 124,-44 60,-26! 62,-48! 104,-58 118,-80 104,-94 68,-76!')); r('R', SB('-86,-112! -84,-66 -64,-30 -36,-16! -42,8! 0,18 42,8! 36,-16! 64,-30 84,-66 86,-112! 0,-92')); ink(SO('-20,-9 0,-7 20,-9'), 4); r('S', E(0, -112, 87, 32)); r('B', E(0, -110, 70, 23), 4) }, 3)  }) ; at('steam', x, y, 1, 0, () => r('K', SB('-22,-124! -40,-150 -44,-176 -22,-208 -16,-236 -34,-266 -36,-298 -4,-336! -6,-306 8,-280 26,-250 22,-214 2,-184 6,-154 22,-124! 0,-118'), 5)) }
  { const [x, y] = spot(.27, -.14); at('cake', x, y, 1.1, 0, () => { bold(() => { r('K', E(0, 0, 162, 68)); r('S', E(0, -4, 124, 48), 4) }, 3)
    const A = [-116, 2], C = [62, 40], D = [96, -40], h = 126, up = (p, q) => [p[0], p[1] - q]; bold(() => { each(3, i => r('YPY'[i], P([up(A, i * h / 3), up(C, i * h / 3), up(C, (i + 1) * h / 3), up(A, (i + 1) * h / 3)]))); r('P', B([cr(up(C, 0)), cr(up(D, 0)), cr(up(D, h)), cr(up(C, h))])); r('O', B([cr(up(A, h)), cr(up(C, h)), cr(up(D, h))])); r('M', BUMP([[36, -128], [50, -156], [78, -166], [106, -150], [112, -122], [76, -108]], .4)) }, 3)
    bold(() => { r('R', B('76,-150! 42,-184 36,-218 58,-236 76,-230 96,-236 116,-218 110,-184')); r('G', P('76,-226 44,-232 54,-248 40,-268 66,-260 76,-284 88,-260 114,-268 100,-248 110,-232')) }, 3); for (const [a, b] of [[60, -196], [94, -196], [77, -208], [77, -178]]) dot(a, b, 3, 5) }) }
  // a pot of geraniums in front
  bold(() => { at('pot', 1335, 1606, 1.15, 0, () => { r('U', P('-96,-130 96,-130 70,20 -70,20')); r('S', RR(-112, -176, 224, 50, 12)) }) }, 4); each(5, i => leaf(1335 + (i - 2) * 30, 1412 - i % 2 * 16, -160 + i * 35, [150, 160, 130, 160, 150][i], 74, i % 2 ? 'G' : 'M', true))
  each(3, i => at('geranium', [1240, 1352, 1455][i], [1298, 1254, 1316][i], [.8, .95, .8][i], 0, () => { r('R', BUMP('-70,30 -80,-30 -36,-72 26,-74 74,-36 72,28 26,64 -30,64', .4)); ink(BUMP('-34,18 -36,-20 0,-40 36,-18 34,20 0,36', .4, false), 4) }))
}),
scene('mediterranean', 'Hillside Fishing Village', () => {
  bg('K'); pen(4, () => { r('Y', E(200, 170, 84)); puff('S', 1290, 190, 360, [.12, .28, .34, .18]) })
  bold(() => land('G', '-10,760 120,640 260,470 430,300 620,190 820,150 1020,210 1200,340 1360,500 1510,600', 1160), 2)
  // houses in the slanting light: a front, a shaded side to the right, a roof of its own
  const win = (x, y, c = 'U', sh = 1, kind = 0) => { if (kind) { r(c, kind === 1 ? ARCH(x - 19, y - 30, 38, 58) : Q(x - 26, y - 21, 52, 42), 5); ink(L([[x - 28, y + (kind === 1 ? 34 : 28)], [x + 28, y + (kind === 1 ? 34 : 28)]]), 5); return } r(c, Q(x - 15, y - 21, 30, 42), 5); ink(L([[x - 22, y + 27], [x + 22, y + 27]]), 5); if (sh) { ink(L([[x - 24, y - 21], [x - 24, y + 21]]), 5); ink(L([[x + 24, y - 21], [x + 24, y + 21]]), 5) } }
  const h = (x, y, w, q, c, roof, o = {}) => at('house', x, y, 1, 0, () => { const s = w * .3, k = s * .3, tp = o.top ?? 'gable', z = o.base ?? 70
    r(o.side || 'S', P(tp === 'tile' ? [[w, z], [w, -q], [w + s * .5, -q - k - 46], [w + s, -q - k], [w + s, z]] : [[w, z], [w, -q], [w + s, -q - k], [w + s, z]]), 5); r(c, Q(0, -q, w, q + z), 5)
    if (tp === 'gable') { r(roof, P([[w * .5, -q - w * .42], [w * .5 + s, -q - w * .42 - k], [w + s + 14, -q - k + 8], [w + 14, -q + 12]]), 5); r(c, P([[0, z], [0, -q], [w / 2, -q - w * .4], [w, -q], [w, z]]), 5); ink(L([[-16, -q + 12], [w * .5, -q - w * .42], [w + 14, -q + 12]]), 10) }
    if (tp === 'tile') { const f = P([[-12, -q + 8], [w + 8, -q + 8], [w + s * .5 + 8, -q - k - 54], [s * .5 - 10, -q - k - 54]]); r(roof, f, 5); short(f, () => each(Math.round(w / 34), i => ink(L([[10 + i * 34, -q + 8], [s * .5 + 8 + i * 34, -q - k - 54]]), 4)), 12) }
    if (tp === 'flat') { r('S', P([[-8, -q - 16], [w + 6, -q - 16], [w + s + 6, -q - k - 16], [s, -q - k - 16]]), 5); r(roof, Q(-8, -q - 16, w + 14, 30), 5) }
    if (o.door) r(o.door, ARCH(w * (o.dx ?? .3), -74, 42, 74), 5); for (const [a, b] of o.win || []) win(w * a, -q * b, 'U', 1, o.kind); if (o.arch) each(o.arch, i => r('B', ARCH(w * (i + .16) / o.arch, -q * .5, w * .7 / o.arch, q * .5), 5))
    if (o.awning) at('awning', 0, 0, 1, 0, () => { const n = o.awning, d = (w + 20) / n, y0 = -q * .5 - 26; each(n, i => r(i % 2 ? 'S' : o.stripe || 'G', [['M', -4 + i * (w + 8) / n, y0], ['L', -4 + (i + 1) * (w + 8) / n, y0], ['L', -10 + (i + 1) * d, y0 + 36], ['C', -10 + (i + .8) * d, y0 + 54, -10 + (i + .2) * d, y0 + 54, -10 + i * d, y0 + 36], ['Z']], 5)) })
    if (o.balcony) { const [a, b] = o.balcony, bx = w * a, by = -q * b; at('balcony', 0, 0, 1, 0, () => r('S', Q(bx - 44, by + 12, 88, 44), 5)); for (const d of [-15, 15]) ink(L([[bx + d, by + 24], [bx + d, by + 44]]), 4) } })
  const tree = (x, y, k) => { ink(L([[x, y], [x, y - 40 * k]]), 8); r('M', B([cr([x, y - 210 * k]), [x + 34 * k, y - 130 * k], [x + 30 * k, y - 50 * k], [x, y - 24 * k], [x - 30 * k, y - 50 * k], [x - 34 * k, y - 130 * k]]), 5) }
  // the church on the top
  // terraces with cypresses and olive bushes
  for (const q of ['410,372 470,354 560,346 680,352', '930,330 1020,336 1110,366']) { ink(O(q), 6); const p = pp(q); for (let k = 0; k < 5; k++) { const { p: a } = along(p, .1 + k * .2); ink(L([[a[0], a[1] + 8], [a[0] + 2, a[1] + 26]]), 4) } }
  tree(500, 366, .95); tree(600, 362, .75); tree(1034, 352, .8); tree(1150, 462, .85); for (const [x, y, k] of [[330, 498, 1], [410, 480, .8], [1210, 484, .9], [1320, 612, 1], [230, 648, .9]]) r('Y', BUMP([[x - 40 * k, y], [x - 34 * k, y - 34 * k], [x, y - 50 * k], [x + 34 * k, y - 34 * k], [x + 40 * k, y]], .36), 5)
  at('church', 700, 456, 1.06, 0, () => { r('M', P('180,30 180,-150 238,-174 238,30'), 5); r('R', P('90,-230 148,-254 256,-168 196,-140'), 5); r('S', P('0,30 0,-150 90,-222 180,-150 180,30'), 5); ink(L('-12,-140 90,-226 194,-140'), 10); r('U', E(90, -150, 26), 5); r('B', ARCH(60, -92, 60, 92), 5); r('S', Q(-88, -256, 88, 286), 5); r('Y', Q(-98, -276, 108, 32), 5); r('U', ARCH(-66, -214, 44, 74), 5); r('O', B('-88,-276! -92,-326 -44,-366 4,-326 0,-276!'), 5); ink(L('-44,-364 -44,-406'), 6); ink(L('-58,-390 -30,-390'), 6) })
  // four terraces of houses, the farthest first
  h(330, 660, 170, 160, 'R', 'O', { win: [[.28, .7], [.72, .7]], door: 'B', dx: .38 }); h(538, 640, 180, 170, 'Y', 'O', { side: 'M', top: 'tile', win: [[.26, .7], [.74, .7]], door: 'U', dx: .38 }); h(766, 650, 160, 200, 'S', 'R', { win: [[.5, .8]], kind: 1, arch: 1, side: 'M' }); h(966, 670, 200, 150, 'O', 'Y', { top: 'flat', win: [[.25, .56], [.75, .56]], kind: 2, door: 'G', dx: .4 })
  tree(300, 800, 1.1); tree(1270, 770, 1.1)
  h(120, 880, 190, 170, 'O', 'R', { side: 'M', top: 'tile', win: [[.26, .66], [.74, .66]], kind: 2, door: 'G', dx: .4 }); h(362, 890, 190, 220, 'S', 'R', { win: [[.28, .78], [.72, .78], [.28, .4]], door: 'U', dx: .56, side: 'M', balcony: [.72, .78] }); h(858, 880, 200, 210, 'R', 'O', { side: 'M', win: [[.26, .8], [.72, .8], [.74, .38]], door: 'B', dx: .16 }); h(1108, 900, 200, 160, 'Y', 'R', { top: 'tile', win: [[.24, .64], [.76, .64]], kind: 1, door: 'B', dx: .4 })
  // steps climb between the walls
  // a flight that narrows upwards between two walls, green banks beside it, a landing before the doors on top
  { const hw = y => 52 + (y - 650) * .2, yt = i => 658 + (4 - i) * 48, half = (s, a, b) => P([[736 + s * (hw(658) + a), 658], [736 + s * (hw(658) + b), 658], [736 + s * (hw(980) + b), 980], [736 + s * (hw(980) + a), 980]])
    at('bank', 0, 0, 1, 0, () => { r('G', Q(600, 650, 136, 330), 5); r('G', Q(736, 650, 136, 330), 5) })
    each(6, i => { if (i === 5) return r('S', Q(600, 616, 272, 42), 5); const [a, b] = [yt(i), i ? yt(i) + 48 : 980]; r(i % 2 ? 'S' : 'B', P([[736 - hw(a), a], [736 + hw(a), a], [736 + hw(b), b], [736 - hw(b), b]]), 5) })
    at('stairwall', 0, 0, 1, 0, () => { r('Y', half(-1, 0, 32), 5); r('Y', half(1, 0, 32), 5) }) }
  h(-60, 1120, 200, 190, 'M', 'O', { top: 'flat', win: [[.7, .7]], kind: 2, door: 'B', dx: .5, base: 0 }); h(188, 1120, 236, 230, 'Y', 'R', { top: 'tile', win: [[.2, .8], [.5, .8], [.8, .8]], arch: 2, awning: 5, stripe: 'R', base: 0 }); h(482, 1120, 190, 230, 'R', 'O', { win: [[.28, .82], [.72, .82], [.74, .36]], door: 'G', dx: .14, side: 'M', base: 0, balcony: [.72, .82] }); h(728, 1120, 256, 210, 'S', 'O', { top: 'flat', win: [[.18, .76], [.5, .76], [.82, .76]], kind: 1, arch: 3, side: 'Y', base: 0 }); h(1050, 1120, 190, 230, 'O', 'R', { win: [[.28, .82], [.72, .82], [.28, .4]], door: 'U', dx: .56, base: 0 }); h(1286, 1120, 230, 200, 'M', 'R', { top: 'tile', win: [[.5, .78]], kind: 2, side: 'Y', base: 0 })
  at('shop', 1286, 1120, 1, 0, () => { r('B', Q(24, -98, 66, 98)); r('U', Q(112, -84, 90, 56)); each(4, i => r(i % 2 ? 'S' : 'G', [['M', i * 57 + 2, -132], ['L', i * 57 + 59, -132], ['L', i * 57 + 59, -98], ['C', i * 57 + 48, -80, i * 57 + 13, -80, i * 57 + 2, -98], ['Z']], 5)) })
  // the quay and the boats
  r('S', Q(-10, 1120, 1520, 44)); r('B', Q(-10, 1160, 1520, 60)); each(8, i => ink(L([[90 + i * 190, 1172], [90 + i * 190, 1208]]), 4)); r('U', Q(-10, 1220, 1520, 300)); pen(4, () => rips('760,1262,46 1440,1256,40'))
  // a dory seen from above and aside, its stem to the right: side, floor, the inner side that shows, seats from rail to rail
  const dory = (x, y, k, [c, c2, c3], moor = true) => at('dory', x, y, k, 0, () => { const rim = SB('16,4! 200,-14 400,-28 600,-58! 520,24 350,74 170,86 0,74!')
    if (moor) { ink(SO('596,-52 640,-68 664,-106'), 7); ink(E(666, -116, 12, 13), 6) }
    bold(() => { r(c, SB('0,74! 170,86 350,74 520,24 600,-58! 586,20 548,86 500,130! 360,158 180,168 24,150!')); r('B', rim) }, 4)
    within(rim, () => { r(c2, SB('0,-40! 620,-100! 620,-40! 510,2 400,14 200,30 -10,46!')); for (const l of ['60,62 150,66 210,64', '290,60 370,48 410,36']) ink(SO(l), 4)
      r(c3, SB('470,-90! 640,-90! 640,60! 476,60! 462,20 460,-10')); for (const [a, w] of [[0, 78], [212, 70], [348, 58]]) r('S', P([[a + 18, -40], [a + 18 + w, -44], [a + w, 110], [a, 110]].map(([p, q], j) => j < 2 ? [p, 24 - p * .1] : [p, q]))) })
    ink(rim, 13); ink(SO('60,118 180,132 350,120 490,82'), 4) })
  dory(40, 1306, .9, ['R', 'Y', 'O']); dory(1604, 1300, [-.94, .94], ['G', 'Y', 'R']); dory(410, 1342, 1, ['O', 'M', 'R'], false)

  // the water in front laps along the near one
  at('lapping', 0, 0, 1, 0, () => chop('K', 1484, [[-60, 6], [130, 14], [330, 6], [520, 12], [700, 4], [880, 12], [1070, 6], [1250, 16], [1420, 6], [1580, 12]], 1510, 9))
}),
scene('seacaves', 'Through the Sea Arch', () => {
  // a free arch of layered rock with a cap of turf; a small gaff-rigged boat sails through
  bg('K'); pen(4, () => { puff('S', 1340, 210, 340, [.12, .3, .36, .2]); r('Y', E(1416, 420, 62)); land('L', '340,880 520,820 700,856 860,800 1140,898', 940) }); r('U', Q(-10, 900, 1520, 700))
  // the boat lies beyond the arch, the sea cuts her hull along one level line and gives back her sails
  { const v = cam(0, 1.3, 0, 0, 0, 1700, 700, 880), b = put3(v, .09, 0, 15.4, 164, 3), h = hull(b, { L: 4.5, B: .9, tb: .6, H: .8, up: .5, back: .12, rake: .4, w: -.3, vee: .9 })
    bold(() => { const s = P3(b, [.62, 1.05, .02], [.62, 3.1, .02], [-1.1, 4.0, .3], [-1.95, 1.1, .5]); r('O', s); within(s, () => r('Y', P3(b, [.7, 1.0, 0], [.7, 1.75, 0], [-2.1, 1.85, .5], [-2.1, 1.0, .5]))); ink(s); r('S', P3(b, [.72, 3.95, 0], [2.6, 1.05, 0], [.72, 1.0, 0])) }, 4)
    at('spars', 0, 0, 1, 0, () => bold(() => { const spar = (p, q, w) => r('B', T([b(p), b(q)], [w, w * .85])); spar([.68, 3.07, 0], [-1.36, 4.13, .32], 18); spar([.68, 1.14, 0], [-2.1, 1.18, .5], 16); spar([.7, .5, 0], [.7, 4.45, 0], 16) }, 2)); bold(() => { r('B', h.strip(0, .72, 1)); r('S', h.strip(.72, 1, 1)) }, 4)
    lap('U', h.edge(.16, 1), 74, 14, 10, 0)
    at('glass', -24, 0, 1, 0, () => { r('O', SO('520,1086! 600,1074 720,1084 840,1072 930,1084! 896,1098 916,1114 850,1128 872,1148 800,1160 812,1182 730,1196! 668,1180 682,1160 604,1148 622,1128 548,1114 566,1098 520,1086!').concat([['Z']]), 5); ink(SO('640,1108 720,1116 800,1106'), 4); ink(SO('680,1142 740,1148 780,1140'), 4) }) }
  // the rock: a heavy pier on the left, a lean one on the right, the span between them; its inner side shows on the right
  const hole = '392,1070 420,980 396,890 412,800 380,740 404,640 446,590 470,500 540,440 612,402 690,382 760,392 850,410 930,470 962,560 1010,630 1026,740 1010,830 1048,930 1060,1064', rim = pp(hole), rock = P([[-20, 1084], [-20, 180], [140, 190], [390, 170], [650, 150], [900, 166], [1100, 208], [1196, 252], [1222, 330], [1290, 392], [1284, 470], [1330, 516], [1372, 566], [1350, 660], [1412, 752], [1386, 850], [1440, 930], [1456, 1072], [1240, 1096], ...[...rim].reverse(), [200, 1104]])
  // it lies in beds, thick and thin, that dip and swell; a bed is a wandering line from side to side
  const beds = ['-30,376 130,364 270,392 430,372 520,384 700,350 880,366 1010,392 1140,410 1300,392 1500,400', '-30,520 90,506 200,530 330,512 480,520 760,520 1010,540 1130,556 1240,532 1500,546',
    '-30,640 110,652 230,630 350,644 480,634 1000,650 1130,668 1250,690 1380,660 1500,668', '-30,694 90,706 220,684 340,700 460,690 1000,712 1150,724 1270,744 1400,722 1500,730', '-30,850 120,836 240,862 330,846 480,856 1000,850 1130,872 1250,850 1400,866 1500,860', '-30,980 100,994 220,970 340,990 480,976 1000,980 1180,1000 1300,978 1500,990']
  bold(() => r('S', rock), 5)
  within(rock, () => {
    const lines = beds.map(t => SO(t)); r('O', P('-30,100 1500,100 1500,500 -30,500')); lines.forEach((l, j) => r('BSOYSB'[j], [...l, ['L', 1500, 1200], ['L', -30, 1200], ['Z']], 6))
    // clefts part a thick bed into great blocks, few and never in line
    for (const t of ['96,372 112,430 88,474 100,508', '330,382 318,430 340,470 326,512', '1176,408 1160,462 1184,506 1172,548', '236,532 252,570 232,600 240,632', '1290,524 1270,590 1296,640 1284,680', '110,704 92,760 118,800 104,840', '300,694 316,750 296,800 312,850', '1240,740 1262,790 1240,820 1252,850', '200,838 184,910 206,940 196,974', '1330,856 1316,900 1340,940 1330,980', '90,992 108,1040 96,1100', '316,986 300,1030 312,1100', '1236,990 1252,1040 1240,1100']) ink(L(t), 5)
    // the inner side of the arch, turned to us: in shadow, so it is hatched along its far edge
    const far = [[1110, 448], [1142, 560], [1156, 640], [1166, 730], [1138, 820], [1146, 960], [1206, 1120]], face = P([[850, 410], [930, 470], [962, 560], [1010, 630], [1026, 740], [1010, 830], [1048, 930], [1060, 1120], ...[...far].reverse(), [1030, 436], [940, 440]]); r('E', face)
    within(face, () => { for (const t of ['940,500 1040,508 1140,500', '1000,634 1080,650 1170,640', '1010,716 1090,730 1180,722', '1000,846 1080,862 1160,850', '1040,972 1100,988 1180,976']) ink(SO(t), 6)
      for (let y = 452; y < 1100; y += 27) { const x = along(far, Math.max(0, Math.min(1, (y - 448) / 672))).p[0]; if ([506, 645, 726, 856, 982].some(q => Math.abs(q - y) < 15)) continue; ink(L([[x + 30, y - 8], [x - 34 - 22 * ((y / 27 | 0) % 3), y + 6]]), 4) } }); ink(face, 7)
    // short strokes along the beds: worn ledges
    for (const t of ['96,350 130,344 170,350', '408,330 440,322 476,328', '560,312 590,300 620,302', '830,310 870,318 910,320', '170,440 210,434 260,440', '400,446 430,440 456,446', '1210,452 1240,446 1272,450', '20,584 60,578 110,586', '300,574 340,568 380,574', '1180,606 1220,602 1254,608', '180,762 220,756 260,762', '340,790 366,784 392,788', '1290,792 1330,786 1370,790', '40,910 84,904 130,910', '260,914 310,906 360,912', '1180,924 1220,918 1270,924', '180,1040 220,1032 260,1038']) ink(O(t), 4) }); ink(rock, 13)
  // the turf: a thick mat with a ragged lip; clumps of long grass, each its own, bend over the edge
  { const top = '-30,150 110,140 260,130 400,118 540,108 680,106 820,118 950,142 1070,178 1150,214 1214,266 1240,326', ly = x => 222 - 26 * sin((x + 30) * .13) + Math.max(0, x - 760) ** 2 * .00046 + 7 * sin(x * 1.7) + 5 * sin(x * 3.1 + 50)
    // long grass hangs over the lip in clumps, each its own: where it starts, then its blades [width, how far the tip swings, how long]
    const clumps = [[12, [[34, -26, 62], [36, -6, 118], [30, 24, 74]]], [168, [[30, -18, 50], [34, 20, 96]]], [300, [[32, -30, 70], [36, 4, 132], [32, 14, 92], [28, 34, 52]]], [500, [[30, -14, 44], [34, 8, 86]]], [628, [[30, -28, 58], [34, -10, 104], [36, 18, 108], [28, 32, 60]]], [812, [[34, -16, 88], [30, 16, 54]]], [926, [[32, -26, 72], [36, 2, 126], [32, 26, 80]]], [1080, [[30, -16, 60], [32, 10, 96], [26, 26, 50]]]]
    const lipP = [], mid = []; let x = -30; const run = to => { for (; x < to; x += 9) lipP.push([x, ly(x)]) }, bow = (a, c, z, n) => each2(n, i => { const t = i / n, q = 1 - t; return [q * q * a[0] + 2 * q * t * c[0] + t * t * z[0], q * q * a[1] + 2 * q * t * c[1] + t * t * z[1]] })
    for (const [x0, bl] of clumps) { run(x0); x = x0; for (const [w, dx, l] of bl) { const p = [x, ly(x)], z = [x + w, ly(x + w)], tip = [x + w / 2 + dx, p[1] + l]; lipP.push(...bow(p, [x + dx * .1 - 2, p[1] + l * .5], tip, 10), ...bow(tip, [x + w + dx * .1 + 4, p[1] + l * .5], z, 10)); if (l > 65) mid.push([[x + w / 2 - dx * .1, p[1] - 14], [x + w / 2 + dx * .05, p[1] + l * .3], [x + w / 2 + dx * .5, p[1] + l * .66]]); x += w } } run(1206); lipP.push([1240, 326])
    bold(() => r('G', SO(top).concat(lipP.reverse().map(q => ['L', ...q]), [['Z']])), 2); for (const t of mid) ink(O(t), 4) }
  at('grassA', 0, 0, 1, 0, () => { for (const [x, y, k] of [[120, 172, 1], [420, 150, 1], [580, 136, .8], [724, 138, 1], [870, 158, .8], [1020, 196, .9]]) { ink(L([[x - 18 * k, y - 16 * k], [x - 5 * k, y + 6]]), 4); ink(L([[x, y - 24 * k], [x, y + 6]]), 4); ink(L([[x + 19 * k, y - 14 * k], [x + 5 * k, y + 6]]), 4) } })
  // one gull looks out over the sea, another comes in to land

  wash('-20,1084 100,1094 220,1100 330,1084 400,1060', 44, 'S', 66, 26); wash('1056,1066 1150,1088 1250,1098 1360,1086 1466,1064', 44, 'S', 60, 26)
  chop('U', 1270, crests(6, 30), 1510, 26); chop('K', 1370, crests(5, 44, .4), 1510, 34); pen(4, () => rips('470,1190,40 960,1190,40 1130,1220,60'))
  // two boulders in front, worn, each with a lit top and a dark side
  const boulder = (body, top, lines) => { bold(() => { r('B', P(body)); within(P(body), () => r('S', P(top))); ink(P(body)) }, 4); for (const l of lines) ink(O(l), 4) }
  boulder('1040,1530 1076,1420 1150,1372 1200,1290 1300,1236 1400,1246 1530,1200 1530,1530', '1000,1450 1076,1420 1150,1372 1200,1290 1300,1236 1400,1246 1530,1180 1530,1296 1420,1330 1330,1340 1270,1400 1180,1450 1100,1500', ['1420,1330 1440,1400 1420,1460', '1270,1400 1286,1450 1270,1500', '1240,1310 1290,1286 1340,1290'])
  boulder('-30,1320 60,1290 140,1326 186,1400 270,1440 310,1530 -30,1530', '-30,1280 60,1270 160,1300 210,1390 150,1420 90,1390 40,1396 -30,1420', ['150,1420 160,1466 150,1510', '40,1396 50,1440 36,1480', '20,1346 60,1334 94,1348'])
  at('sit', 1322, 1242, 1, 0, () => bold(() => gullA(0, 0, .8, 1, 'E', 'L', 'Y'), 3)); gull(1020, 86, .7, 10); gull(310, 78, .62, -6)
}),
scene('shellwindow', 'Shells on the Sill', () => {
  // the window with the bay in it
  bg('Y'); r('S', Q(110, -20, 1280, 1160)); const view = Q(180, -20, 1140, 1120); r('K', view)
  within(view, () => pen(4, () => { r('O', E(1110, 190, 92)); r('U', Q(170, 470, 1160, 660)); r('L', B('170,472! 170,360 300,318 420,372 560,404 680,472!')); rips('360,560,60 1150,540,60 1190,690,60 620,560,50') })); farSail(940, 618, .78, 'R', 'S', 'B')
  r('S', Q(722, -20, 56, 1120)); r('S', Q(180, 300, 1140, 50)); at('lowbar', 0, 0, 1, 0, () => r('S', Q(180, 1018, 1140, 70)))
  // the curtains, tied back
  bold(() => { for (const s of [1, -1]) at('drape', s > 0 ? 0 : 1500, 0, [s, 1], 0, () => { const x = [-20, 70, 160, 250, 340]; each(4, i => { const a = x[i], b = x[i + 1], k = u => 20 + u * .34, n = u => 24 + u * .56; r(i % 2 ? 'M' : 'R', B([cr([a, -20]), cr([b, -20]), [b, 240], [n(b), 470], cr([k(b), 640]), cr([k(a), 650]), [n(a), 470], [a, 240]])) }); each(3, i => { const a = -20 + i * 70, b = a + 70; r(i % 2 ? 'M' : 'R', B([cr([20 + i * 38, 690]), cr([58 + i * 38, 686]), [b * .9 + 24, 850], cr([b + 6, 1062 - i * 14]), [(a + b) / 2, 1080 - i * 14], cr([a, 1066 - i * 14]), [a * .8 + 20, 860]])) }); r('Y', B('0,636! 70,650 142,630! 146,686! 70,706 0,694!')) }) }, 3)
  // the sill
  bold(() => { r('L', P('60,1080 1440,1080 1540,1290 -40,1290')); r('B', Q(-20, 1290, 1540, 66)) }, 3); each(9, i => ink(L([[70 + i * 170, 1356], [70 + i * 170, 1520]]), 5))
  // a jar full of small finds
  bold(() => at('jar', 222, 1180, 1.06, 0, () => { const j = B('-96,-300! -132,-262 -136,-200 -134,-40 -118,-4! 0,14 118,-4! 134,-40 136,-200 132,-262 96,-300! 0,-288'); r('K', j); r('B', B('-84,-372! 0,-386 84,-372! 88,-306! 0,-292 -88,-306!')); ink(O('-60,-352 0,-342 60,-352'), 4)
    within(j, () => r('Y', B('-160,-80! -60,-96 20,-78 90,-94 160,-82! 160,40! -160,40!'))); ink(j); at('turret', -4, -154, 1, -17, () => { const t = B('118,-22! 84,-34! 74,-44 44,-44! 30,-58 -2,-56! -18,-68 -60,-64! -88,-40 -92,4 -74,36! -40,40 -12,26! 20,24 38,8! 60,8 78,-8! 96,-8'); r('M', t); within(t, () => { for (const [a, b] of [[-16, 30]]) r('O', B([cr([a + 8, -70]), [a - 4, 0], cr([a + 8, 70]), cr([b + 8, 70]), [b - 4, 0], cr([b + 8, -70])])) }); ink(t) })
    r('R', SB('6,-58! -2,-96 18,-130 58,-142 98,-126 114,-92 104,-62! 56,-46')); ink(SO('20,-76 24,-106 54,-122 84,-108 90,-82 70,-68 48,-78 52,-96 66,-96'), 5); scallop(-58, -70, .66, -6, 'Y', 'U', 4); ink(O('-112,-250 -118,-180 -114,-140'), 4) }), 4)
  // the empty house of a sea urchin
  bold(() => at('urchin', 1348, 1146, 1.2, 0, () => { const s = B('-112,-28 -92,-78 -48,-106 0,-114 48,-106 92,-78 112,-28 92,20 46,42 0,46 -46,42 -92,20'); r('U', s); within(s, () => { for (const m of [-1, 1]) r('M', B([cr([m * 8, -96]), [m * 26, -50], cr([m * 33, 60]), cr([m * 84, 60]), [m * 76, -40], cr([m * 20, -96])])) }); ink(s)
    each(5, i => dot(0, -52 + i * 20, 5.5)); for (const m of [-1, 1]) { each(m > 0 ? 4 : 3, i => dot(...[[41, -58], [50, -34], [55, -10], [56, 14]][i].map((q, k) => k ? q : q * m), 5.5)); each(3, i => dot(...[[78, -52], [92, -30], [95, -8]][i].map((q, k) => k ? q : q * m), 4.5)) } at('urchinstar', 0, -86, 1, 0, () => r('Y', E(0, 0, 28, 17))) }), 4)
  // the conch: whorls with knobs wind up to the point at the left, the last one opens in a wide rolled lip
  bold(() => at('conch', 776, 980, 1.0, 0, () => { const xs = [-90, -170, -234, -284, -322], hs = [160, 112, 74, 44, 22], cy = 26
    r('Y', B([cr([xs[4], cy - hs[4]]), [xs[4] - 26, cy - 10], [xs[4] - 34, cy + 2], [xs[4] - 26, cy + 12], cr([xs[4], cy + hs[4]]), [xs[4] - 10, cy]]))
    for (let k = 3; k >= 0; k--) { const x = xs[k], q = xs[k + 1], h = hs[k], g = hs[k + 1]; r(k % 2 ? 'Y' : 'O', B([cr([x, cy - h]), [mix(x, q, .3), cy - h - 6], [mix(x, q, .52), cy - (h + g) / 2 - 22 - h * .1], [mix(x, q, .76), cy - g - 10], cr([q, cy - g]), [q - 14 - g * .12, cy], cr([q, cy + g]), [(x + q) / 2, cy + (h + g) / 2 + 10], cr([x, cy + h]), [x - 14 - h * .1, cy]])) }
    const body = B('-90,-134! -52,-182 -14,-214! 20,-184 62,-196 100,-210! 124,-170 166,-160 206,-158! 236,-112 300,-64 372,-34 440,-30! 380,120 240,210 60,224 -90,186! -122,26'); r('O', body)
    within(body, () => { at('whorl', 0, 0, 1, 0, () => { r('Y', B('-180,-240! 46,-240! 14,-160 -20,-60 -32,50 -10,250! -180,250!')); r('Y', B('120,-240! 100,-180 50,-90 28,30 50,250! 120,250! 96,110 110,0 150,-90 214,-170! 214,-240!')) }); for (const [q, z] of [['-46,-130 -72,-50 -76,20', 0], ['32,-130 8,-50 0,20', 0], ['128,-116 86,-34 72,36', 0]]) ink(O(q), 4) })
    // the lip rolls outward round a deep opening
    r('R', B('440,-30! 470,20 462,96 420,166 350,222 262,256 170,262 90,246 40,214! 76,170 100,120 150,56 226,2 320,-28'))
    r('B', B('404,14! 420,60 396,116 340,164 262,198 176,212 116,204! 142,150 190,96 256,46 330,16')); ink(O('150,196 196,136 262,84 344,46'), 4); ink(O('200,204 252,152 320,106 388,76'), 4); ink(O('452,60 424,140 352,200 262,234 168,240 100,228'), 5) }), 5)
  bold(() => starfish(1198, 1184, 82, -12, 'O'), 3); bold(() => scallop(500, 1232, .88, -8, 'R', 'M', 7), 3)
}),
scene('buoybells', 'Channel Buoys', () => {
  bg('K'); pen(4, () => { puff('S', 1240, 330, 400, [.1, .24, .34, .2]); puff('S', 190, 250, 330, [.14, .3, .24]); land('G', '540,750 700,690 860,636 1010,616 1160,644 1290,680 1400,668 1520,636', 760) }); r('U', Q(-10, 740, 1520, 770))
  // two more marks lead up the channel
  const mark = (x, y, k, rot, c) => at('mark', x, y, k, rot, () => { r(c, P('-66,0 -30,-190 30,-190 66,0')); r('S', P('-52,-74 -41,-132 41,-132 52,-74')); ink(L('0,-190 0,-222'), 9); r('Y', E(0, -246, 28)); r(c, SB('-136,0! 0,42 136,0! 128,64! 0,100 -128,64!')); r('S', E(0, 0, 136, 42)); r(c, P('-66,0 -30,-190 30,-190 66,0')); r('S', P('-52,-74 -41,-132 41,-132 52,-74')) })
  pen(4, () => { mark(1240, 734, .76, 6, 'R'); chop('U', 812, crests(8, 18), 1510, 24, 4) })
  pen(5, () => mark(168, 956, .86, -7, 'G'))
  chop('U', 1030, [[-60, 16], [28, 38], [316, 34], [620, 40], [900, 30], [1250, 14], [1420, 30], [1600, 40]], 1510, 34, 5)
  // the float: a round steel drum. Every ring on it is the same ellipse, let down
  const X = 540, Y = 128, A = (y, n = 24, a = 180, b = 0) => each2(n + 1, i => [X * cos(mix(a, b, i / n)), y + Y * sin(mix(a, b, i / n))]), belt3 = (y0, y1) => { const u = A(y0), l = A(y1).reverse(); return SO([cr(u[0]), ...u.slice(1, -1), cr(u[24]), cr(l[0]), ...l.slice(1, -1), cr(l[24])]).concat([['Z']]) }
  at('bell', 742, 1050, .98, 0, () => {
    bold(() => { r('R', belt3(0, 420)); r('Y', belt3(112, 340)); r('S', belt3(0, 44)); r('O', E(0, 0, X, Y)) }, 5)
    ink(SO(A(78)), 5); for (const a of [150, 122, 58, 30]) ink(L([[X * cos(a), 112 + Y * sin(a)], [X * cos(a), 330 + Y * sin(a)]]), 4); each(15, i => { const a = 168 - i * 156 / 14; dot(X * cos(a), 61 + Y * sin(a), 6) })
    { const f = sh => sh.map(([o, ...q]) => { const l = [o]; for (let i = 0; i < q.length; i += 2) { const a = 90 - q[i] / X * 57.3; l.push(X * cos(a), q[i + 1] + Y * sin(a)) } return l }); words('N4', -80, 128, 80, 11, f, .98) }
    // the tower: four legs on foot plates, braced, and a beam ring that carries bell and lamp
    const C = -176, top = -640, ft = [[-210, 56], [210, 56], [-70, -82], [70, -82]], hd = [[-122, top + 12], [122, top + 12], [-22, top - 14], [22, top - 14]], q = [24, 24, 20, 20]
    const plate = i => { const [a, b] = ft[i], w = q[i] * 2.7; at('plate', 0, 0, 1, 0, () => r('E', E(C + a, b + 4, w, 27))) }
    const leg = i => { const [a, b] = ft[i], [c, e] = hd[i], w = q[i]; r('R', SB([cr([C + a - w, b]), [C + a, b + w * .24], cr([C + a + w, b]), cr([C + c + w * .72, e]), cr([C + c - w * .72, e])])) }, pt = (i, u) => [C + mix(ft[i][0], hd[i][0], u), mix(ft[i][1], hd[i][1], u)]
    const bar = (i, j, u, h) => { const a = pt(i, u), b = pt(j, u); r('S', P([[a[0], a[1] - h], [b[0], b[1] - h], [b[0], b[1] + h], [a[0], a[1] + h]])) }
    bold(() => { bar(2, 3, .25, 19); leg(2); leg(3) }, 4)
    // the bell on its shackle, the clapper below its mouth; its bands and its lip run right across
    const cup = SB([cr([C - 40, top + 96]), [C, top + 80], cr([C + 40, top + 96]), [C + 64, top + 142], [C + 78, top + 260], cr([C + 124, -276]), [C + 88, -250], [C, -236], [C - 88, -250], cr([C - 124, -276]), [C - 78, top + 260], [C - 64, top + 142]])
    at('hanger', 0, 0, 1, 0, () => bold(() => r('E', P([[C - 52, top], [C + 52, top], [C + 50, top + 112], [C - 50, top + 112]])), 4)); dot(C, top + 64, 9)
    bold(() => { r('O', SB([cr([C - 13, -262]), cr([C + 13, -262]), [C + 13, -212], [C + 30, -184], [C, -160], [C - 30, -184], [C - 13, -212]])); r('Y', cup) }, 4)
    within(cup, () => { for (const y of [-314, -390, -496]) ink(O([[C - 140, y - 14], [C - 70, y + 2], [C, y + 8], [C + 70, y + 2], [C + 140, y - 14]]), 6) }); ink(cup)
    bold(() => { bar(0, 1, .165, 20); plate(0); plate(1); leg(0); leg(1)
      r('S', SB([cr([C - 166, top - 22]), [C, top - 6], cr([C + 166, top - 22]), cr([C + 166, top + 22]), [C, top + 40], cr([C - 166, top + 22])])); r('E', E(C, top - 22, 166, 30))
      r('Y', SB([cr([C - 58, top - 30]), cr([C - 58, top - 140]), [C, top - 152], cr([C + 58, top - 140]), cr([C + 58, top - 30]), [C, top - 18]])); r('R', SB([cr([C - 80, top - 136]), [C - 50, top - 194], [C, top - 216], [C + 50, top - 194], cr([C + 80, top - 136]), [C, top - 120]])) }, 4)
    ink(L([[C, top - 216], [C, top - 262]]), 9); for (const x of [-20, 20]) ink(L([[C + x, top - 122], [C + x, top - 22]]), 5)
    // a seal hauled out: head up, chest on her fore flippers, the tail lifted clear of the rim
    at('seal', 276, 66, 1.04, 0, () => { bold(() => {
        r('S', SB('150,-30! 190,-70 214,-120 246,-140! 256,-104 246,-84! 276,-96 304,-86! 282,-46 236,-22 176,-4!'))
        r('E', SB('-140,-250 -128,-276 -102,-298 -66,-300 -34,-280 -14,-234 16,-176 70,-128 130,-90 178,-56 196,-20! 170,4 90,14 -40,14! -76,-8 -92,-66 -90,-130 -98,-190 -110,-212 -134,-218 -146,-232'))
        r('S', SB('-24,-92 8,-104 36,-84 38,-44 14,-8 -34,18 -92,30 -138,28 -148,14 -128,0 -86,-14 -54,-46')) }, 4)
      ink(SO('-122,14 -100,10 -84,2'), 4); ink(SO('-96,22 -76,17 -60,8'), 4); ink(SO('86,-84 124,-60 150,-34'), 4); ink(SO('214,-34 236,-66 248,-104'), 4); dot(-82, -258, 9); ink(E(-137, -243, 13, 10, -20), 2, true); ink(SO('-134,-222 -112,-216 -96,-222 -88,-234'), 5); for (const t of ['-150,-248 -170,-256 -192,-258', '-150,-236 -172,-237 -196,-232', '-142,-224 -162,-219 -184,-208']) ink(SO(t), 4) }) })
  // the sea closes round the drum along the same ellipse
  lap('U', A(0, 12).map(([x, y]) => [742 + x * .98, 1366 + y * .5]), 140, 26, 16, 0); chop('K', 1498, [[-60, 30], [260, 40], [620, 14], [930, 20], [1260, 30], [1600, 60]], 1510, 30)
  pen(4, () => rips('70,1190,50 1430,1170,50 1420,1290,40 70,1300,40')); gull(1010, 170, .95, -6); at('fartip', 1010, 170, .95, -6, () => r('E', SB('-96,-82! -130,-84! -210,-40! -140,-46 -104,-28!')))
}),
scene('netmender', 'Boathouse Wall', () => { at('v2', 0, 0, 1, 0, () => {
  // the boathouse wall in painted boards, the floor before it
  each(5, i => r(i % 2 ? 'S' : 'M', Q(-10, i * 258 - 10, 1520, 258), 5)); for (const t of ['930,40 1000,48', '930,300 990,310', '1420,820 1470,828', '1024,1150 1074,1144']) ink(O(t), 4)
  r('B', Q(-10, 1270, 1520, 250)); ink(L('-10,1392 1510,1392'), 5)
  pen(5, () => { r('O', Q(36, 56, 262, 350)); const w = Q(74, 94, 186, 274); r('K', w); within(w, () => r('U', Q(60, 262, 320, 140))); r('O', Q(150, 94, 34, 274)); r('O', Q(18, 398, 298, 40)) })
  // the peg rail; two oars stand crossed behind the net, the life ring hangs over them
  r('B', RR(1086, 36, 380, 94, 12)); for (const x of [1144, 1276, 1408]) r('Y', E(x, 85, 21))
  const oar = (rot, c) => at('oarshaft', 620, 384, 1, rot, () => bold(() => { r('B', P('-19,-300 19,-300 21,330 -21,330')); r(c, RR(-26, -380, 52, 104, 18)); ink(SO('-4,-258 3,-226 -3,-196'), 4) }, 4))
  oar(28, 'R'); oar(-28, 'U')
  bold(() => at('lifering', 620, 384, .9, 12, () => { const c = [...E(0, 0, 184), ...F(E(0, 0, 104))]; each(4, i => { r('R', SEC(0, 0, 104, 184, i * 90 + 24, i * 90 + 66)); r('Y', SEC(0, 0, 104, 184, i * 90 + 66, i * 90 + 114)) }); void c }), 4)
  // the oilskin on its peg, an empty coat: a loop at the neck, a broad collar laid open, sleeves that hang bent, with turned cuffs
  ink(SO('1258,186 1248,116 1254,78 1276,63 1298,78 1304,116 1294,186'), 8); at('peg', 0, 0, 1, 0, () => bold(() => r('Y', E(1276, 88, 20)), 2))
  at('oilskin', 1276, 150, .8, 0, () => { bold(() => {
      const sleeve = SB('74,76! 128,96 164,170 186,270 194,350 222,470! 168,506 118,500! 102,400 88,300 70,200!'), cuff = SB('214,428! 170,462 108,456! 116,516! 178,524 236,488!')
      for (const f of [q => q, F]) { r('Y', f(sleeve)); r('O', f(cuff)) }
      r('B', SB('-84,44! -54,18 0,8 54,18 84,44! 40,120 0,150 -40,120'))
      r('Y', SB('-92,54! -122,160 -118,300 -132,440 -156,606! -110,630 -60,616 0,634 60,616 110,630 156,606! 132,440 118,300 122,160 92,54! 50,84 0,132! -50,84'))
      const half = SB('-3,176! -36,104 -82,34! -120,48 -146,120! -92,196 -3,212!'); r('O', half); r('O', F(half)) }, 4)
    for (const s of [-1, 1]) { ink(SO([[s * 92, 214], [s * 82, 270], [s * 90, 330]]), 5); ink(SO([[s * 164, 254], [s * 152, 266], [s * 140, 265]]), 4); ink(SO([[s * 170, 300], [s * 158, 316], [s * 144, 315]]), 4); ink(SO([[s * 84, 602], [s * 76, 560], [s * 84, 520]]), 5); r('O', SB([cr([s * 42, 384]), cr([s * 114, 376]), cr([s * 120, 432]), [s * 80, 450], cr([s * 44, 440])])) }
    ink(L('0,212 0,618'), 5); for (const y of [262, 340, 418, 496, 574]) r('U', E(0, y, 21)) })
  // the net hangs over a cord with its corks and falls in folds down to the floor. In its middle a hole is being mended
  { const top = pp('-60,440 70,408 220,506 400,586 600,616 800,590 950,524 1040,446'), foot = pp('-70,1350 70,1396 200,1344 340,1402 500,1350 660,1404 820,1352 970,1396 1130,1340'), at1 = (l, u) => along(l, Math.max(0, Math.min(1, u))).p
    const M = (u, w) => { const a = at1(top, u), e = at1(foot, u), q = Math.min(0, u) * 900 + Math.max(0, u - 1) * 900; return [q + mix(a[0], e[0], w) - 16 * sin(w * 180) * cos(u * 900), mix(a[1], e[1], w)] }, U = 7, W = 5, s = P([...each2(33, i => M(i / 32, 0)), ...each2(9, i => M(1, i / 8)), ...each2(33, i => M(1 - i / 32, 1)), ...each2(9, i => M(0, 1 - i / 8))])
    at('meshes', 0, 0, 1, 0, () => { bold(() => r('G', s), 4); within(s, () => { for (let i = -W; i <= U; i++) for (const q of [0, 1]) ink(O(each2(13, k => { const w = k / 12; return M((i + (q ? w : 1 - w) * W) / U, w) })), 6) }); ink(s, 8) })
    for (const x of [.04, .96]) { const [a, y] = M(x, 0); r('Y', E(a, y - 4, 24)) }
    each(6, i => { const u = .16 + i * .136, { p, t } = along(top, u); at('corks', p[0], p[1], 1, Math.atan2(t[1], t[0]) * 57.3, () => bold(() => r('RYO'[i % 3], RR(-38, -24, 76, 48, 22)), 2)) })
    const h = P([[3, 2], [3.5, 1.5], [4, 2], [4.5, 1.5], [5, 2], [4.5, 2.5], [5, 3], [4.5, 3.5], [4, 3], [3.5, 3.5], [3, 3], [3.5, 2.5]].map(([u, w]) => M(u / U, w / W)))
    at('tear', 0, 0, 1, 0, () => { r('S', h, 8); at('tearboard', 0, 0, 1, 0, () => within(h, () => r('M', Q(200, 1022, 800, 400), 5))); ink(h, 8); 
      // short frayed ends stand out from the corners of the hole
      for (const [u, w, n] of [[4.5, 2.5, 212], [3.5, 2.5, -20]]) { const p = M(u / U, w / W); for (const q of [-22, 22]) ink(SO([p, pol(...p, 15, n + q * .6), pol(...p, 30, n + q)]), 6) } })
    // the netting needle, full of twine, rests in the meshes; its twine is tied to the edge of the hole
    const [nx, ny] = M(4 / U, 3 / W); { const [kx, ky] = M(4 / U, 2 / W), ex = nx - 42, ey = ny - 32; ink(SO([[kx, ky], [kx + 26, ky + 34], [kx + 8, mix(ky, ey, .55)], [ex, ey]]), 9); dot(kx, ky, 15) }
    at('needle', nx + 96, ny + 76, 1.25, 128, () => { bold(() => { r('Y', SB('0,-216! 28,-172 44,-108 50,-40! 50,162! 22,162! 0,140 -22,162! -50,162! -50,-40! -44,-108 -28,-172')); r('S', SB('0,-180! 22,-136 28,-90 28,0! -28,0! -28,-90 -22,-136')) }, 4); ink(L('0,-8 0,-112'), 10)
      // the twine is wound lengthwise, round the tongue and through the notch in the heel
      bold(() => r('R', SB('-15,-40! 0,-48 15,-40! 27,-6 28,50 26,110 20,160! 0,138 -20,160! -26,110 -28,50 -27,-6')), 3); for (const l of ['-10,-10 -11,50 -9,112', '10,-10 11,50 9,112']) ink(SO(l), 4) }) }
  bold(() => at('twine', 520, 1400, 1, 0, () => { const c = E(0, 0, 80); r('R', c); const turns = (name, a, y0, n, h, cs) => at(name, 0, 0, 1, a, () => within(c, () => each(n, i => { const y = y0 + i * h, f = q => [cr([-110, q + 18]), [0, q - 8], cr([110, q + 18])]; r(cs[i % 2], SB([...f(y), ...f(y + h).reverse()]), 5) })))
    turns('strands', -30, -70, 1, 40, 'O'); turns('strands', -30, 8, 1, 38, 'O'); turns('strands', 52, -36, 2, 36, 'SY'); ink(c) }), 4)
  // a glass float has rolled out of the net
  bold(() => at('glassfloat', 846, 1424, 1, 0, () => { r('U', E(0, 0, 70)); ink(ARC(0, 0, 46, 190, 262), 6) }), 4)
  // sea boots
  bold(() => { for (const [x, y] of [[214, 1424], [124, 1470]]) at('seaboot', x, y, .82, 0, () => { r('U', SB('-72,-330! -66,-160 -72,-30! -72,0! 60,4 150,2! 158,-40 120,-78 50,-100! 48,-200 58,-330!')); r('M', SB('-76,-338! -8,-322 62,-338! 58,-274! -8,-258 -72,-274!')); r('Y', P('-80,-20 160,-18 156,28 -80,26')) }) }, 4)
  // barrel and lantern
  bold(() => at('cask', 1270, 1440, 1, 0, () => { const s = SB('-140,-380! -176,-190 -140,0! 0,40 140,0! 176,-190 140,-380! 0,-344'); r('O', s); within(s, () => { for (const x of [-48, 48]) ink(O([[x * .94, -390], [x * 1.22, -190], [x * .94, 50]]), 5); r('K', B('-190,-310! 0,-268 190,-310! 190,-262! 0,-220 -190,-262!')); r('K', B('-190,-90! 0,-48 190,-90! 190,-42! 0,0 -190,-42!')) }); ink(s); r('B', E(0, -380, 140, 36)) }), 4)
  bold(() => at('lantern', 1270, 1072, 1.02, 0, () => { at('bail', 0, 0, 1, 0, () => r('B', T('-44,-204 -100,-226 -112,-268 -74,-298 0,-304 74,-298 112,-268 100,-226 44,-204', [15, 15], 0, 1, false))); r('B', SB('-24,-220! -22,-242 0,-256 22,-242 24,-220!')); r('R', SB('-88,4! -88,-40! 0,-26 88,-40! 88,4! 0,20')); r('Y', SB('-84,-40! -60,-66 -40,-82! 40,-82! 60,-66 84,-40! 0,-24')); r('K', SB('-44,-80! -66,-130 -44,-184! 44,-184! 66,-130 44,-80! 0,-72')); r('O', SB('0,-172! 27,-124 15,-90 0,-84 -15,-90 -27,-124')); r('R', P('-52,-184 52,-184 34,-228 -34,-228')) }), 3)
}) }),
scene('beachkites', 'Kites over the Beach', () => {
  bg('K'); pen(4, () => puff('S', 1275, 236, 340, [.12, .28, .34, .18]))
  r('U', Q(-10, 974, 1520, 240)); farSail(1280, 1040, .74, 'R', 'Y', 'L'); pen(4, () => rips('1060,1060,40'))
  r('M', B('-20,1096! 300,1084 700,1108 1100,1080 1520,1096! 1520,1300! -20,1300!'), 5); r('Y', B('-20,1126! 300,1114 700,1140 1100,1110 1520,1130! 1520,1520! -20,1520!'))
  // two kites, each whole and clear against the sky, and the child who flies them, seen from behind
  const kid = [742, 1424], hand = KIDB.map(([x, y]) => [kid[0] + x, kid[1] + y - 44])
  // the diamond: a border of four colors, a sun on the cross of its spars, a tail of bows
  const K = [350, 404], tail = [[264, 706], [306, 768], [300, 850], [226, 896], [136, 880], [78, 806], [72, 704], [98, 606], [84, 530]]
  ink(SO(tail), 7); for (const [u, a, k, c, c2] of [[.2, 0, .74, 'R', 'Y'], [.47, 0, .74, 'U', 'O'], [.8, 0, .74, 'Y', 'R']]) { const { p, t } = along(tail, u); at('bow', p[0], p[1], k, Math.atan2(t[1], t[0]) * 57.3 + a, () => { r(c, SB('0,0! -40,-46 -86,-44! -72,0 -86,44! -40,46')); r(c2, SB('0,0! 40,-46 86,-44! 72,0 86,44! 40,46')); r('S', E(0, 0, 26, 28)) }) }
  // its string comes from behind
  const turnP = (o, k, a, x, y) => [o[0] + k * (x * cos(a) - y * sin(a)), o[1] + k * (x * sin(a) + y * cos(a))], T1 = turnP(K, .96, 16, 0, 72)
  ink(SO([T1, [mix(T1[0], hand[0][0], .5) - 10, mix(T1[1], hand[0][1], .5) + 10], hand[0]]), 6);
  at('diamond', K[0], K[1], .96, 16, () => { const V = [[0, -340], [262, -70], [0, 326], [-262, -70]], q = k => V.map(([x, y]) => [x * k, -70 + (y + 70) * k]), o = q(1), n = q(.74)
    bold(() => { each(4, i => r('RYUO'[i], P([o[i], o[(i + 1) % 4], n[(i + 1) % 4], n[i]]))); each(4, i => r('YSYS'[i], P([n[i], n[(i + 1) % 4], [0, -70]]))) }, 5)
    each(8, i => r(i % 2 ? 'O' : 'R', PET(0, -70, i * 45 + 22, 44, 122, 62, .5))); r('Y', E(0, -70, 58)) })
  // the delta: both wings alike about the spine, the keel hangs below it
  const D = [1078, 318]
  at('delta', D[0], D[1], .98, 12, () => {
    for (const s of [-1, 1]) { const x = s * 192, y = 92, l = [236, 0, 270][s + 1]; r('R', SB([cr([x - 28, y - 20]), [x - 28 + s * 26, y + l * .28], [x - 28 - s * 18, y + l * .58], cr([x - 28 + s * 14, y + l]), [x + s * 14, y + l - 28], cr([x + 28 + s * 14, y + l]), [x + 28 - s * 18, y + l * .58], [x + 28 + s * 26, y + l * .28], cr([x + 28, y - 20])])) }
    const w = SB('0,-240! -356,96! -270,82 -190,112! -96,96 0,136!')
    bold(() => { for (const f of [q => q, F]) { r('Y', f(w)); within(f(w), () => { r('L', f(P('0,-240 -400,138 -330,190 0,-124'))); r('U', f(P('0,-124 -104,96 -104,180 0,180'))) }); ink(f(w)) } }, 5)
    r('R', SB('0,-44! 38,24 48,66! 26,100 0,136! -26,100 -48,66! -38,24')); ink(L('0,-124 0,136'), 5) })
  const T2 = turnP(D, .98, 12, 0, 128)
  ink(SO([T2, [mix(T2[0], hand[1][0], .5) + 22, mix(T2[1], hand[1][1], .5)], hand[1]]), 6)
  bold(() => kidB(...kid, 1), 5)
  bold(() => ball(404, 1252, 84, -24, 'RYUMO'), 3)
  // the dune with its grass hides the feet
  bold(() => r('O', SB('-20,1520! -20,1330! 160,1296 400,1322 620,1346 820,1336 1040,1300 1280,1286 1520,1330! 1520,1520!')), 2)
  // what the flyers left at the foot of the dune
  bold(() => { pail(1130, 1455, .9, 6, 'R', 'M', false, 'U', true) }, 3); bold(() => { dune(130, 1525, .9, '-150,220 -80,290 0,346 84,296,.2 140,190', 'G', 'M', 42); dune(1430, 1525, .84, '-150,200 -70,300 10,340 80,250', 'M', 'G', 42) }, 2)
  starfish(560, 1424, 73, 8, 'R'); pen(4, () => { for (const t of ['700,1456 780,1442 860,1454', '760,1398 830,1386 900,1392', '890,1212 950,1202 1010,1207', '1290,1196 1350,1190 1410,1196']) ink(SO(t), 4) })
}),
scene('lobsterboat', 'Foggy Lobster Boat', () => {
  // almost broadside, eye 2.6 m above the water: the waterline lies level, a little lower at the near bow
  const v = cam(0, 2.6, 0, 0, 0, 2130, 750, 520), b = put3(v, .24, 0, 13.4, 198, 0, 0), h = hull(b, { L: 7.3, B: 1.4, tb: .84, H: 1.1, up: .85, back: .06, rake: .75, tr: .05, lift: 0, w: -.2, full: 2.4, vee: .9 })
  const N = 1, near = (x, y, z = .85) => on(b, [x, y, z], [-1, 0, 0])

  bg('K'); pen(4, () => { r('Y', E(604, 156, 96))
    // two wooded points: the firs stand on the ridge, its ground covers their feet; the fog lies before them in long flat layers, boulders line the shore
    for (const [x, y, q] of [[300, 420, 200], [60, 356, 300], [190, 372, 250]]) fir(x, y, q, 'G', 'G'); for (const [x, y, q] of [[1020, 404, 150], [1300, 330, 290], [1130, 372, 240], [1450, 336, 240]]) fir(x, y, q, 'G', 'G')
    r('E', SO('-40,322! 60,318 130,332 210,340 300,384 380,420 440,480 470,560!').concat([['L', -40, 560], ['Z']]), 5); r('E', SO('1540,300! 1440,304 1340,296 1220,322 1130,330 1050,346 984,378 942,424 918,476 900,560!').concat([['L', 1540, 560], ['Z']]), 5)
    r('U', Q(-10, 520, 1520, 1000)); for (const t of ['-900,0! -890,0! -890,10!', '-900,0! -890,0! -890,10!' /* two out of sight keep the count */, '418,186 446,168 530,166 566,146 700,140 806,146 842,164 946,166 976,182 940,198 760,196 600,202 450,204']) r('M', SB(t), 5)
    // ledges in the rock
    for (const t of ['40,366 96,360! 116,378 190,384', '60,446 130,436! 150,456 236,462', '262,424 320,430! 334,448 372,456', '1210,376 1290,364! 1306,384 1370,386', '1070,440 1130,426! 1146,446 1220,446', '1310,452 1390,438! 1406,458 1462,456']) ink(SO(t), 5); ink(SO('620,172 700,168 780,174'), 4)
    at('shore', 0, 0, 1, 0, () => { for (const [x, y, k, t] of [[-10, 536, 1, 0], [214, 534, .8, 1], [110, 546, 1, 2], [390, 538, .9, 0], [1330, 534, .9, 1], [1500, 536, 1, 0], [1420, 548, .9, 2]]) { const f = q => q.map(([a, b]) => [x + a * k, y + b * k]), s = [[[-74, 0], [-62, -40], [-20, -62], [34, -52], [66, -24], [78, 0]], [[-66, 0], [-60, -34], [-14, -50], [38, -46], [62, 0]], [[-70, 0], [-48, -32], [4, -42], [50, -30], [72, 0]]][t]
      r('S', P(f(s))); ink(L(f([[[-20, -62], [-8, -36], [-20, -14]], [[-14, -50], [2, -30], [-4, -12]], [[4, -42], [-6, -22], [2, -10]]][t])), 4) } }) })
  pen(4, () => rips('70,600,40 1430,640,50'))
  // far rail, deck, then what stands on the deck from the back to the front
  bold(() => { r('R', h.strip(0, 1, -1)); r('S', h.deck())
    at('foredeck', 0, 0, 1, 0, () => { const l = each2(9, i => .86 + i * .0175).map(u => [u, b(h.S(u, 1, 1))]); r('Y', P([...l.map(([, p]) => p), ...l.reverse().map(([u, [x, y]]) => [x, y - 44 * ((1 - u) / .14) ** .6])])) }) }, 5)
  const pot = (x, y, z, q, H, d, c = 'O') => { const n = 16, sec = each2(n + 1, i => { const a = 180 - i * 180 / n; return [x - q / 2 * cos(a) * -1, y + H * (.62 + .38 * sin(a) ** .7)] }), A = [[x - q / 2, y], ...sec, [x + q / 2, y]], F = A.map(([m, k]) => b([m, k, z])), G = A.map(([m, k]) => b([m, k, z - d])); void G; const f = P(F)
    const side = wrap([...F, ...G]); r('Y', side); within(side, () => { for (const k of [14, 17]) ink(L([.22, .72].map(q => [mix(F[k][0], G[k][0], q), mix(F[k][1], G[k][1], q)])), 4) }); r('S', f); const g = near(x + q / 2, y, z); within(f, () => knots(sh => g(sh.map(([o, ...a]) => [o, ...a.map((q2, i) => i % 2 ? -q2 - .06 : q2 + .06)])), q - .12, H - .14, 5, 4, (s, u) => Math.hypot(s + .06 - q / 2, u + .06 - H * .46) < .22 || u + .06 > H * .7 || u + .06 < H * .3 || Math.hypot((s + .06 - q / 2) / q * 2, (u + .06) / H) > .92)); r('O', g(E(q / 2, -H * .46, .15, .15))); ink(f, 9) }
  bold(() => { pot(-3.08, .95, .75, .94, .76, .8); pot(-2.22, .95, .75, .94, .76, .8); pot(-2.65, 1.66, .75, .94, .76, .8) }, 3)
  // the wheelhouse and the low cabin before it
  bold(() => { const z = .85
    r('S', P3(b, [2.0, .9, -z], [2.0, 1.94, -z], [2.0, 1.94, z], [2.0, .9, z])); r('O', P3(b, [1.4, 1.94, -z], [2.9, 1.88, -z * .7], [2.9, 1.88, z * .7], [1.4, 1.94, z])); r('S', P3(b, [2.9, .9, -z * .7], [2.9, 1.88, -z * .7], [2.9, 1.88, z * .7], [2.9, .9, z * .7])); r('S', P3(b, [1.4, .9, z], [1.4, 1.94, z], [2.9, 1.88, z * .7], [2.9, .9, z * .7]))
    r('S', P3(b, [1.75, 1.92, -z], [1.52, 2.5, -z], [1.52, 2.5, z], [1.75, 1.92, z])); r('K', P3(b, [1.66, 2.0, -.72], [1.54, 2.4, -.72], [1.54, 2.4, -.06], [1.66, 2.0, -.06])); r('K', P3(b, [1.66, 2.0, .08], [1.54, 2.4, .08], [1.54, 2.4, .74], [1.66, 2.0, .74]))
    r('S', P3(b, [-.3, .9, z], [-.3, 2.5, z], [1.52, 2.5, z], [1.75, 1.92, z], [1.75, .9, z]))
    r('K', P3(b, [.92, 1.72, z], [.92, 2.34, z], [1.4, 2.34, z], [1.6, 1.72, z])); r('K', P3(b, [.4, 1.72, z], [.4, 2.34, z], [.78, 2.34, z], [.78, 1.72, z])); r('M', P3(b, [-.1, .9, z], [-.1, 2.34, z], [.29, 2.34, z], [.29, .9, z]))
    const e = [[-.36, 2.5, 1.05], [-.36, 2.5, -1.05], [1.78, 2.5, 1.05], [1.78, 2.5, -1.05], [-.36, 2.7, 1.05], [-.36, 2.7, -1.05], [1.78, 2.7, 1.05], [1.78, 2.7, -1.05]].map(b); const q = b([.7, 2.6, 1.05]); r('R', E(q[0], q[1], 10)); /* hidden under the roof: it keeps the ids of the areas after it */ r('R', wrap(e)) }, 5)
  { const [x, y] = b([2.2, 1.62, .78]); at('port', 0, 0, 1, 0, () => r('Y', E(x - 6, y - 14, 23, 25), 7)); const [p, q] = b([.04, 1.8, .85]); dot(p, q, 6) }
  // mast with radar, and a gull that rides along
  { const [x, y] = b([.3, 2.7, 0]); ink(L([[x, y - 8], [x, y - 210]]), 10); ink(L([[x - 40, y - 168], [x + 40, y - 168]]), 7); r('Y', E(x, y - 226, 20)); const [p, q] = b([-.26, 2.7, 0]); // a searchlight on its bracket
    { const X = p - 14, Y = q - 52; bold(() => { ink(P([[X - 20, q - 2], [X - 9, Y + 20], [X + 13, Y + 20], [X + 24, q - 2]]), 6, true); r('S', SB([cr([X - 26, Y - 36]), [X + 20, Y - 28], [X + 46, Y - 12], [X + 46, Y + 12], [X + 20, Y + 28], cr([X - 26, Y + 36])])); at('lens', 0, 0, 1, 0, () => r('Y', E(X - 26, Y, 19, 36))) }, 2) } const [m, n] = b([1.45, 2.7, 0]); void m
    // he stands on two webbed feet at the edge of the roof
    at('seagull', 552, n - 7, .92, 0, () => bold(() => {
      for (const a of [40, -26]) { ink(SO([[a + 8, -84], [a + 12, -44], cr([a + 10, -38]), [a + 2, -12]]), 9); ink(SB([cr([a + 18, -3]), cr([a + 6, -13]), cr([a - 2, -15]), [a - 18, -9], cr([a - 42, -4]), cr([a - 42, -1]), cr([a + 18, -1])]), 2, true) }
      at('hull', 0, -12, 1, 0, () => { r('S', SB('-112,-228! -96,-246 -72,-250 -50,-236 -40,-206 -18,-180 30,-160 84,-134 130,-114! 118,-92! 84,-84 50,-62 0,-50 -42,-58 -78,-90 -96,-132 -97,-164 -112,-186!'), 6)
        r('Y', SB('-112,-231! -146,-227 -176,-216 -188,-190! -172,-195 -146,-195 -112,-190!'), 6)
        const wing = SB('-62,-140! -50,-166 -18,-174 30,-162 90,-136 158,-106! 110,-86 50,-78 0,-84 -42,-106'); r('E', wing, 6)
        within(wing, () => { r('U', SB('60,-180! 56,-146 66,-118 58,-60! 200,-60! 200,-180!'), 5) }); ink(wing, 6)
        for (const t of ['-30,-142 -4,-138 30,-130', '-24,-116 2,-110 34,-106']) ink(SO(t), 4) }) }, 3)); at('gulleye', 552, n - 7, .92, 0, () => dot(-80, -232, 7)) }
  // the near side of the hull
  bold(() => { for (const [a, e, c] of [[0, .42, 'U'], [.42, .84, 'R'], [.84, 1, 'M']]) r(c, h.strip(a, e, N)) }, 5)
  { const p = h.S(.83, .765, N), q = h.S(.62, .765, N), l = Math.hypot(q[0] - p[0], q[2] - p[2]); words('ROSIE', 0, 0, .25, 9, on(b, [p[0], p[1], p[2] + .04], [(q[0] - p[0]) / l, -.1, (q[2] - p[2]) / l], [0, -1, 0]), 1) }
  // the sea along the hull: one level line
  lap('U', h.edge(.48, N), 140, 16, 9, 2); pen(4, () => rips('1420,1150,56 330,1080,60 520,1160,46'))
  // the davit stands on the gunwale; the pot comes up on its line, streaming
  const XD = -.22, ft = b([XD, 1.1, 1.24]), up = b([XD, 2.95, 1.24]), hk = b([XD - .26, 2.98, 1.7])
  bold(() => { r('B', SB([cr([ft[0] - 17, ft[1] + 6]), cr([up[0] - 17, up[1] + 40]), [up[0] - 8, up[1] + 6], [up[0] + 26, up[1] - 12], cr([hk[0] + 6, hk[1] - 14]), cr([hk[0] + 6, hk[1] + 22]), [up[0] + 34, up[1] + 26], cr([up[0] + 18, up[1] + 50]), cr([ft[0] + 17, ft[1] + 6])])); r('Y', P([[ft[0] - 40, ft[1] - 8], [ft[0] + 40, ft[1] - 8], [ft[0] + 40, ft[1] + 28], [ft[0] - 40, ft[1] + 28]])) }, 4)
  { const x = hk[0], y = hk[1] + 48, ty = 832; bold(() => r('Y', E(x, y, 32, 36)), 3); dot(x, y, 8); ink(L([[x, y + 38], [x, ty - 128]]), 9)
    // it has depth like those on deck: laths run back from its round front; a ring on its top holds it on the line
    { const arch = [[x - 130, ty + 150], [x - 130, ty + 60], [x - 92, ty + 2], [x - 48, ty - 14], [x, ty - 18], [x + 48, ty - 14], [x + 92, ty + 2], [x + 130, ty + 60], [x + 130, ty + 150]], back = arch.map(([p, q]) => [p - 62, q - 40])
      at('potside', 0, 0, 1, 0, () => bold(() => r('Y', wrap([...arch, ...back])), 4)); for (const [p, q] of [[x - 130, ty + 100], [x - 130, ty + 56], [x - 92, ty + 2]]) ink(L([[p, q], [p - 62, q - 40]]), 5)
    }
    const s = SB([cr([x - 130, ty + 150]), cr([x - 130, ty + 60]), [x - 92, ty + 2], [x, ty - 18], [x + 92, ty + 2], cr([x + 130, ty + 60]), cr([x + 130, ty + 150])]); bold(() => { r('S', s); within(s, () => { for (const [dx, dy] of [[-88, 46], [-88, 108], [88, 46], [88, 108]]) for (const m of [-1, 1]) ink(L([[x + dx - 17 * m, ty + dy - 19], [x + dx + 17 * m, ty + dy + 19]]), 4) }); r('O', E(x, ty + 76, 40, 40)); }, 4); ink(s, 8)
    // the bridle: two ropes from a ring to the ends of the front hoop
    ink(L([[x - 84, ty + 2], [x, ty - 104], [x + 84, ty + 2]]), 8); dot(x - 86, ty + 3, 9); dot(x + 86, ty + 3, 9); at('ring', 0, 0, 1, 0, () => bold(() => r('O', E(x, ty - 108, 20)), 2))
    at('drips', 0, 0, 1, 0, () => { for (const [dx, dy, q] of [[-74, 218, 1], [6, 246, 1.15], [80, 214, 1]]) r('K', SB([cr([x + dx, ty + dy - 38 * q]), [x + dx + 18 * q, ty + dy], [x + dx, ty + dy + 20 * q], [x + dx - 18 * q, ty + dy]]), 5) })
    ink(ARC(x, ty + 230, 150, 35, 145).map(([o, ...a]) => [o, ...a.map((v, i) => i % 2 ? ty + 300 + (v - ty - 230) * .3 : v)]), 5); ink(ARC(x, ty + 230, 90, 30, 150).map(([o, ...a]) => [o, ...a.map((v, i) => i % 2 ? ty + 290 + (v - ty - 230) * .3 : v)]), 5) }
  chop('K', 1330, [[-60, 40], [260, 60], [560, 30], [860, 50], [1180, 26], [1580, 50]], 1510, 40); chop('U', 1469, crests(5, 24), 1510, 24)
  // three marks of the traps below, the two at the left on one line
  const float = (x, y, k, a, c, c2, ball) => at('bob', x, y, k, 0, () => at('tilt', 0, 0, 1, a, () => bold(() => { at('spindle', 0, 0, 1, 0, () => r('B', RR(-17, -240, 34, 100, 8))); const s = ball ? E(0, -66, 86, 92) : B('0,-160! 40,-146 62,-84 62,-20 40,30 0,44 -40,30 -62,-20 -62,-84 -40,-146'); r(c, s); within(s, () => r(c2, ball ? B('-90,-104! 0,-84 90,-104! 90,-46! 0,-26 -90,-46!') : B('-90,-92! 0,-72 90,-92! 90,-26! 0,-4 -90,-26!'))); ink(s) }, 3)))
  const line = (t, n) => { const p = even(t, 14); r('S', T(p, [22, 22], 0, 1, false)); each(n, i => { const { p: [x, y], t: [u, w] } = along(p, (i + .5) / n); if (x < 306 || x > 620 && x < 700 || x > 1200 && x < 1362) return; ink(L([[x - w * 9 - u * 6, y + u * 9 - w * 6], [x + w * 9 + u * 6, y - u * 9 + w * 6]]), 5) }) } // its strokes end well inside it
  bold(() => at('potline', 0, 0, 1, 0, () => line([[690, 1356], [630, 1384], [560, 1404], [490, 1390], [420, 1392], [340, 1400], [236, 1360]], 13)), 2)
  bold(() => at('outline', 0, 0, 1, 0, () => line([[1316, 1346], [1352, 1390], [1410, 1386], [1470, 1374], [1590, 1400]], 9)), 2)
  float(690, 1346, 1.15, 76, 'M', 'R'); float(236, 1350, 1.5, -12, 'R', 'Y'); float(1262, 1356, 1.1, 13, 'G', 'S', true)
  // the water rings round them, open where the line runs
  for (const l of ['700,1432 770,1440 850,1430', '900,1400 950,1396 1000,1380', '120,1376 84,1366 50,1344', '150,1422 110,1420 70,1408', '1158,1366 1130,1358 1106,1340', '1190,1410 1150,1410 1112,1396']) ink(SO(l), 5)
}),
]
