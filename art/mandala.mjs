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
const bead = (x, y, a, q = 11) => ink(turn(E(x, y, q), a), 5)
r('ground', 'sky', Q(0, 0, 1500, 1500))
for (const a of [0, 90, 180, 270]) { ink(turn(two('708,196 716,150 712,112'), a), 5); ink(turn(two('728,250 700,300 706,356 730,380'), a), 5); bead(722, 88, a, 9); bead(722, -88, a, 9) }
around(4, (i, a) => {
  bold(() => r('corner-leaf-' + i, 'mint', turn(half('680,0! 716,-84 760,-128 812,-124 840,-84! 872,-104 910,-84 936,-44 1004,0!'), a)), 4); ink(turn(L('1004,0 1070,0'), a), 6)
  r('corner-bud-' + i, 'rose', turn(half('748,0! 772,-44 808,-58 850,-40 936,0!'), a))
  ink(turn(L('780,0 880,0'), a), 4); ink(turn(two('784,-16 806,-26 834,-20'), a), 4); ink(turn(two('748,-78 776,-98 806,-96'), a), 5); ink(turn(two('868,-66 894,-62 918,-36'), a), 4)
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
