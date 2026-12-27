import * as s from './shapes.mjs'
const d = s.drawing('koi', 'Koi Pond', ['red', 'orange', 'sand', 'sky', 'blue', 'green', 'mint', 'rose', 'yellow'])
const { region: r, ink } = d
r('water', 'sky', s.rect(0, 0, 1500, 1500))
r('ripple-1', 'blue', s.ellipse(560, 560, 470, 440)); r('ripple-2', 'sky', s.ellipse(560, 560, 370, 340))
r('ripple-3', 'blue', s.ellipse(1010, 1080, 440, 400)); r('ripple-4', 'sky', s.ellipse(1010, 1080, 340, 300))
// A koi along a bent spine: bands across the body, so each patch ends exactly at its side.
function koi(name, spine, colours, k) {
  const n = spine.length - 1
  const at = t => { // Catmull-Rom point and direction
    const f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i, p = j => spine[Math.max(0, Math.min(n, j))]
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    const v = q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u ** 3)
    const w = q => .5 * ((c[q] - a[q]) + 2 * (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * u + 3 * (3 * b[q] - a[q] - 3 * c[q] + e[q]) * u * u)
    const l = Math.hypot(w(0), w(1)); return { p: [v(0), v(1)], t: [w(0) / l, w(1) / l] }
  }
  const width = t => k * 105 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .86 * Math.pow(t, .72))), .8)
  const side = (t, m) => { const { p, t: q } = at(t), w = width(t) * m; return [p[0] - q[1] * w, p[1] + q[0] * w] }
  const local = (t, along, across) => { const { p, t: q } = at(t); return [p[0] + q[0] * along * k - q[1] * across * k, p[1] + q[1] * along * k + q[0] * across * k] }
  for (const m of [1, -1]) r(`${name}-fin-${m > 0 ? 'a' : 'b'}`, colours[3], s.blob(local(.24, 0, 60 * m), local(.24, 60, 175 * m), local(.24, 165, 235 * m), local(.24, 185, 165 * m), local(.24, 130, 70 * m)))
  r(name + '-tail', colours[3], s.blob(local(1, -30, 0), local(1, 60, -60), local(1, 190, -150), local(1, 235, -100), local(1, 165, 0), local(1, 240, 95), local(1, 195, 150), local(1, 60, 60)))
  for (const o of [-1, 1]) ink(s.soft(local(1, 45, 18 * o), local(1, 110, 55 * o), local(1, 170, 100 * o)), 5)
  const cuts = [0, .2, .42, .62, .82, 1]
  for (let i = 0; i < 5; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], L = [], R = []
    for (let j = 0; j <= 5; j++) { const t = a + (b - a) * j / 5; L.push(side(t, 1)); R.unshift(side(t, -1)) }
    const bulge = t => local(t, 34, 0), end = i < 4 ? [bulge(b)] : [local(1, 14, 0)], start = i ? [bulge(a)] : [local(0, -16, 0)]
    const seg = p => s.curve(p).slice(1)
    r(`${name}-${['head', 'neck', 'back', 'loin', 'root'][i]}`, colours[[0, 1, 2, 1, 2][i]],
      [['M', ...L[0]], ...seg(L), ...seg([L.at(-1), ...end, R[0]]), ...seg(R), ...seg([R.at(-1), ...start, L[0]]), ['Z']])
  }
  for (const m of [1, -1]) { ink(s.ellipse(...local(.07, 0, 45 * m), 9 * k), 3, true); ink(s.soft(local(0, 6, 28 * m), local(0, -30, 52 * m), local(0, -42, 88 * m)), 6) }
  for (const t of [.33, .72]) for (const o of [-34, 34]) ink(s.soft(local(t, 0, o - 22), local(t, 18, o), local(t, 0, o + 22)), 5)
}
koi('koi-a', [[265, 760], [380, 560], [560, 440], [770, 430], [930, 520]], ['orange', 'sand', 'red', 'yellow'], 1.12)
koi('koi-b', [[1290, 900], [1190, 1090], [1010, 1190], [800, 1160], [660, 1040]], ['sand', 'red', 'orange', 'rose'], 1.12)
// Lily pads: a disc with a notch, and veins
const pad = (name, x, y, R, notch, c) => {
  const a = Array.from({ length: 21 }, (_, i) => s.polar(x, y, R, notch + 16 + i * (328 / 20)))
  r(name, c, [['M', x, y], ['L', ...a[0]], ...s.curve(a).slice(1), ['Z']])
  for (let i = 1; i < 7; i++) ink(s.line(s.polar(x, y, R * .3, notch + i * 51.4), s.polar(x, y, R * .82, notch + i * 51.4)), 5)
}
pad('pad-1', 1210, 250, 235, 150, 'green'); pad('pad-2', 960, 120, 140, 60, 'mint'); pad('pad-3', 245, 1230, 245, -40, 'green')
pad('pad-4', 520, 1390, 150, -100, 'mint'); pad('pad-5', 130, 190, 170, 20, 'mint'); pad('pad-6', 1390, 1400, 165, -140, 'green'); pad('pad-7', 1420, 590, 135, 170, 'mint')
// Lotus flowers
const lotus = (name, x, y, k, c) => {
  for (const [i, a] of [-168, -12, -140, -40, -112, -68].entries()) r(`${name}-petal-${i + 1}`, i % 2 === (i >> 1) % 2 ? c[0] : c[1], s.petal(x, y, a, 0, k * [205, 205, 215, 215, 205, 205][i], k * 118, .6))
  r(name + '-front', c[0], s.petal(x, y + 30 * k, -90, -10 * k, 150 * k, 125 * k, .5))
  r(name + '-base', 'yellow', s.blob([x - 105 * k, y - 8 * k], [x, y + 6 * k], [x + 105 * k, y - 8 * k], [x + 62 * k, y + 62 * k], [x, y + 80 * k], [x - 62 * k, y + 62 * k]))
}
lotus('lotus-a', 1220, 290, 1.12, ['rose', 'red']); lotus('lotus-b', 250, 1280, 1.12, ['rose', 'orange'])
for (const [x, y] of [[640, 75], [640, 760], [1200, 640], [720, 1440]]) ink(s.soft([x - 45, y], [x - 15, y - 12], [x + 15, y + 6], [x + 45, y - 6]), 5)
export default d
