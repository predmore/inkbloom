// The illustration kit: the small drawing language that the drawings in art/scenes are written with.
//
//   scene('wolf', 'Lone Wolf', () => {               a drawing of 1500 x 1500 units
//     bg('K')                                        one area over the whole page, in color K (sky)
//     r('G', B('0,900 700,800 1500,950 750,1600'))   an area: a color and a shape
//     ink(O('100,100 200,150 300,100'), 6)           a black line
//     at('fox', 300, 900, 1.2, 0, () => { ... })     moves, scales and turns everything inside
//   })
//
// What is added later is in front. The names are short because the drawings use them thousands of
// times; each is explained where it is defined.

// Collecting a drawing.
export { scene, r, ink, dot, at, each, rnd, pen, bold, within, short } from './scene.mjs'

// Shapes, and points on a curve or circle.
export {
  B,
  O,
  P,
  L,
  E,
  Q,
  RR,
  ARCH,
  T,
  PET,
  SEC,
  ARC,
  STAR,
  NG,
  FUR,
  F,
  along,
  pol
} from './outlines.mjs'

// Ready-made things: trees, flowers, houses, cats, ...
export * from './motifs.mjs'
