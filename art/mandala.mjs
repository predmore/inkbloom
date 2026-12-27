import * as s from './shapes.mjs'
const d = s.drawing('mandala', 'Garden Mandala', ['red', 'yellow', 'rose', 'lilac', 'blue', 'sky', 'green', 'mint'])
const { region: r, ink } = d, C = 750
const around = (n, f, off = 0) => { for (let i = 0; i < n; i++) f(i + 1, off + i * 360 / n) }
r('ground', 'sky', s.rect(0, 0, 1500, 1500))
around(4, (i, a) => {
  r('corner-leaf-' + i, 'mint', s.petal(C, C, a, 700, 1035, 300, .5))
  r('corner-bud-' + i, 'rose', s.petal(C, C, a, 775, 975, 130, .5))
}, 45)
around(16, (i, a) => r('scallop-' + i, i % 2 ? 'lilac' : 'blue', s.ellipse(...s.polar(C, C, 610, a), 122)))
around(16, (i, a) => ink(s.ellipse(...s.polar(C, C, 703, a), 9), 4, true))
r('wheel', 'mint', s.ellipse(C, C, 610))
around(8, (i, a) => r('leaf-' + i, 'green', s.petal(C, C, a, 250, 600, 200, .62)), 22.5)
around(8, (i, a) => {
  r('petal-' + i, 'red', s.petal(C, C, a, 190, 590, 250, .6))
  r('heart-' + i, 'yellow', s.petal(C, C, a, 300, 535, 135, .6))
  ink(s.ellipse(...s.polar(C, C, 562, a), 6), 3, true)
})
around(8, (i, a) => ink(s.line(s.polar(C, C, 400, a), s.polar(C, C, 555, a)), 5), 22.5)
r('ring', 'blue', s.ellipse(C, C, 285))
around(8, (i, a) => r('small-petal-' + i, i % 2 ? 'rose' : 'lilac', s.petal(C, C, a, 60, 268, 145, .62)), 22.5)
r('centre', 'yellow', s.ellipse(C, C, 128))
r('eye', 'red', s.ellipse(C, C, 50))
export default d
