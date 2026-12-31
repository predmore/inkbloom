import * as s from './shapes.mjs'
import { B, O, E, L, Q, ARC } from './kit.mjs'
const d = s.drawing('mandala', 'Garden Mandala', ['red', 'yellow', 'rose', 'lilac', 'blue', 'sky', 'green', 'mint'])
d.modern = true
const { region: r, ink, bold } = d, C = 750
const around = (n, f, off = 0) => { for (let i = 0; i < n; i++) f(i + 1, off + i * 360 / n) }
// Everything is drawn once, pointing right from the middle, and turned: so all petals of a ring are the same.
const turn = (sh, a) => s.move(sh, { x: C, y: C, rot: a })
const half = t => { const p = t.split(' '), low = p.slice(1, -1).reverse().map(q => { const [x, y] = q.split(','); return `${x},${-parseFloat(y)}${y.endsWith('!') ? '!' : ''}` }); return B([...p, ...low].join(' ')) }
const two = t => s.join(O(t), O(t.split(' ').map(q => { const [x, y] = q.split(','); return `${x},${-parseFloat(y)}` }).join(' ')))
const bead = (x, y, a, q = 11) => ink(turn(E(x, y, q * .8), a), 2, true)
r('ground', 'sky', Q(0, 0, 1500, 1500))
// In each corner a lotus that opens towards it: petals in pairs, the longest in the middle
const PAIRS = [[62, 192, 104, 'green'], [31, 208, 108, 'rose'], [0, 256, 116, 'yellow']]
around(4, (i, a) => {
  const petal = (tilt, l, w) => sh => turn(s.move(sh, { x: 738, y: 0, rot: tilt }), a)
  bold(() => {
    for (const [tilt, l, w, c] of PAIRS) for (const m of tilt ? [1, -1] : [1]) {
      const f = petal(tilt * m, l, w); r(`lotus-${i}-${tilt * m}`, c, f(half(`0,0! ${l * .22},${-w * .4} ${l * .52},${-w * .5} ${l * .8},${-w * .26} ${l},0!`)))
      ink(f(L([[l * .4, 0], [l * .8, 0]])), 4); ink(f(two(`${l * .42},${-w * .2} ${l * .56},${-w * .25} ${l * .68},${-w * .16}`)), 4)
    }
    r('lotus-heart-' + i, 'red', turn(E(744, 0, 40), a))
  }, 4)
  for (const v of [-50, 0, 50]) ink(turn(L([s.polar(742, 0, 14, v), s.polar(742, 0, 25, v)]), a), 4)
}, 45)
// Outer ring: sixteen scallops with a fan and beads
bold(() => around(16, (i, a) => r('scallop-' + i, i % 2 ? 'lilac' : 'blue', turn(E(576, 0, 121), a))), 5)
around(16, (i, a) => { ink(turn(two('580,-88 634,-70 660,-28'), a), 5); ink(turn(two('594,-24 622,-32'), a), 5); ink(turn(L('592,0 626,0'), a), 5); bead(652, 0, a, 9) })
bold(() => r('wheel', 'mint', E(C, C, 562)), 4)
around(32, (i, a) => bead(538, 0, a, 9), 5.625)
// Eight leaves behind eight petals
around(8, (i, a) => {
  r('leaf-' + i, 'green', turn(half('240,0! 300,-64 370,-104 430,-88 470,-40 530,0!'), a))
  ink(turn(L('330,0 490,0'), a), 5); for (const [x, y] of [[388, 56], [420, 42]]) ink(turn(two(`${x},0 ${x + 12},-${y * .4} ${x + 24},-${y}`), a), 4)
}, 22.5)
bold(() => around(8, (i, a) => r('petal-' + i, 'red', turn(half('190,0! 230,-66 290,-108 350,-112 408,-80 450,-30 530,0!'), a))), 3)
around(8, (i, a) => {
  r('heart-' + i, 'yellow', turn(half('284,0! 304,-46 340,-64 384,-40 458,0!'), a))
  ink(turn(two('308,-14 336,-32 372,-20 402,0'), a), 4); bead(338, 0, a, 9)
  for (const x of [320, 350, 380, 410]) ink(turn(two(`${x},-${[76, 88, 82, 62][(x - 320) / 30]} ${x + 3},-${[88, 100, 94, 76][(x - 320) / 30]}`), a), 4)
})
// The inner flower
bold(() => r('ring', 'blue', E(C, C, 286)), 4)
around(16, (i, a) => bead(264, 0, a, 9), 11.25)
around(8, (i, a) => {
  r('small-petal-' + i, i % 2 ? 'rose' : 'lilac', turn(half('90,0! 116,-46 156,-70 196,-46 254,0!'), a))
  ink(turn(two('136,-14 160,-34 188,-20 212,0'), a), 4); ink(turn(L('140,0 184,0'), a), 4)
}, 22.5)
bold(() => r('centre', 'yellow', E(C, C, 118)), 3)
around(16, (i, a) => ink(turn(L([[74, 0], [i % 2 ? 100 : 92, 0]]), a), 5))
r('eye', 'red', E(C, C, 56)); around(8, (i, a) => ink(turn(L('24,0 40,0'), a), 5)); ink(E(C, C, 9), 3, true)
export default d
