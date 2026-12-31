// Collecting one drawing. scene() starts it; everything called inside its `draw` function adds to
// it.
import { clipShape, flatten, shortenLine } from './clip.mjs'
import { ellipse } from './shapes.mjs'

// Drawings name colors by one letter.
const COLORS = {
  R: 'red',
  O: 'orange',
  Y: 'yellow',
  S: 'sand',
  B: 'brown',
  P: 'rose',
  G: 'green',
  M: 'mint',
  K: 'sky',
  U: 'blue',
  L: 'lilac',
  E: 'grey'
}

// A drawing has at most nine colors. A tenth becomes the first of its nearest neighbors that is in
// use, or else any.
const MAX_COLORS = 9
const NEAREST = {
  E: 'LUB',
  B: 'ORE',
  M: 'KGS',
  K: 'UM',
  S: 'YOM',
  P: 'LRO',
  L: 'UP',
  Y: 'SO',
  G: 'MU',
  R: 'OP',
  O: 'RYS',
  U: 'KL'
}
const ANY_COLOR = 'EBMKSPLYGROU'

const RANDOM_MODULUS = 2147483647
const UNCHANGED = [1, 0, 0, 1, 0, 0]

// The drawing being collected, and what applies to the next item in it.
let drawing = null
let matrix = UNCHANGED // turns the coordinates of the current at() into those of the page
let group = '' //         the name of the current at(), the first part of the ids of its areas
let counters = null //    the areas in each group, and under '/name' the uses of at(name)
let seed = 1
let lineWidth = 6

export function scene(id, title, draw) {
  drawing = { id, title, key: [], items: [], modern: true }
  matrix = UNCHANGED
  group = 'a'
  counters = new Map()
  lineWidth = 6
  seed = 1
  for (const character of id) seed = (seed * 31 + character.charCodeAt(0)) % RANDOM_MODULUS
  try {
    draw()
  } catch (error) {
    error.message = id + ': ' + error.message
    throw error
  }
  return drawing
}

// A random number between a and b. The numbers follow from the drawing's id, so a drawing is the
// same in every build.
export function rnd(a = 0, b = 1) {
  seed = (seed * 48271) % RANDOM_MODULUS
  return a + ((b - a) * seed) / RANDOM_MODULUS
}

// Calls draw(i, at) n times, where `at` runs from 0 to 1.
export function each(n, draw) {
  for (let i = 0; i < n; i++) draw(i, n > 1 ? i / (n - 1) : 0)
}

function toPage(shape) {
  const [a, b, c, d, e, f] = matrix
  return shape.map(([letter, ...numbers]) => {
    const moved = [letter]
    for (let i = 0; i < numbers.length; i += 2) {
      const x = numbers[i]
      const y = numbers[i + 1]
      moved.push(a * x + c * y + e, b * x + d * y + f)
    }
    return moved
  })
}

function countUp(name) {
  const count = (counters.get(name) || 0) + 1
  counters.set(name, count)
  return count
}

// Adds an area to color ("region"), given the letter of its color.
export function r(letter, shape, w = lineWidth) {
  if (!COLORS[letter]) throw Error('color ' + letter)
  const { key, items } = drawing
  let color = COLORS[letter]
  if (key.length >= MAX_COLORS && !key.includes(color)) {
    const substitutes = [...NEAREST[letter], ...ANY_COLOR].map((other) => COLORS[other])
    color = substitutes.find((substitute) => key.includes(substitute))
  }
  if (!key.includes(color)) key.push(color)
  const id = `${group}-${countUp(group)}`
  items.push({ id, n: key.indexOf(color) + 1, shape: toPage(shape), w })
}

// Adds a black line of width w or, with `fill`, a black shape.
export function ink(shape, w = 6, fill = false) {
  drawing.items.push({ shape: toPage(shape), w, fill })
}

// Adds a black dot.
export const dot = (x, y, rx = 7, ry = rx, rot = 0) => ink(ellipse(x, y, rx, ry, rot), 2, true)

// Moves everything that `draw` adds to x, y, after scaling it (by a number, or by [horizontally,
// vertically]) and turning it by an angle in degrees. The name becomes part of the ids of its
// areas.
export function at(name, x, y, scale, angle, draw) {
  const [scaleX, scaleY] = Array.isArray(scale) ? scale : [scale, scale]
  const cos = Math.cos((angle * Math.PI) / 180)
  const sin = Math.sin((angle * Math.PI) / 180)
  const [a, b, c, d] = [cos * scaleX, sin * scaleX, -sin * scaleY, cos * scaleY]
  const outer = matrix
  const outerGroup = group
  matrix = [
    outer[0] * a + outer[2] * b,
    outer[1] * a + outer[3] * b,
    outer[0] * c + outer[2] * d,
    outer[1] * c + outer[3] * d,
    outer[0] * x + outer[2] * y + outer[4],
    outer[1] * x + outer[3] * y + outer[5]
  ]
  const times = countUp('/' + name)
  group = times > 1 ? name + times : name
  try {
    draw()
  } finally {
    matrix = outer
    group = outerGroup
  }
}

// The areas in it have lines of width w. Far things have 4 to 5, near ones 7 to 8.
export function pen(w, draw) {
  const outer = lineWidth
  lineWidth = w
  try {
    draw()
  } finally {
    lineWidth = outer
  }
}

// Runs `draw` and takes the items it added out of the drawing again.
function collect(draw) {
  const start = drawing.items.length
  draw()
  return drawing.items.splice(start)
}

// One heavy contour around everything in it, w units outside the shapes; the lines within stay as
// they are.
export function bold(draw, w = 7) {
  const own = collect(draw)
  for (const { id, shape, w: width } of own) {
    if (id) drawing.items.push({ shape, w: width + 2 * w, fill: false, around: id })
  }
  drawing.items.push(...own)
}

// What it draws is cut off at the outline of `shape` (which is not drawn itself): stripes on a
// tiger, tiles on a roof, a pattern on a vase, a view in a window. Then draw `ink(shape)` for a
// clean edge.
export function within(shape, draw) {
  const polygons = flatten(toPage(shape)).map(({ points }) => points)
  for (const item of collect(draw)) {
    const pieces = clipShape(item.shape, polygons, item.id ? 260 : 12)
    if (pieces.length) drawing.items.push({ ...item, shape: pieces.flat() })
  }
}

// The black lines it draws end `gap` units before the outline of `shape`, so that they are texture
// and never cut the shape into areas: veins in a leaf, folds in cloth, grain in wood. Areas stay as
// they are.
export function short(shape, draw, gap = 18) {
  const polygons = flatten(toPage(shape)).map(({ points }) => points)
  for (const item of collect(draw)) {
    if (item.id || item.around || item.fill) {
      drawing.items.push(item)
      continue
    }
    const pieces = shortenLine(item.shape, polygons, gap)
    if (pieces.length) drawing.items.push({ ...item, shape: pieces.flat() })
  }
}
