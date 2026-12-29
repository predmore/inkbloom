// Shapes from points written as text, and short names for the basic shapes. Drawings use these all
// the time.
//
// Points are pairs of numbers: '0,0 40,-20! 90,10'. A "!" makes the point a corner where the
// outline would be soft. Points can also be given as a list of [x, y].
import * as s from './shapes.mjs'
import { flatten, signedArea } from './clip.mjs'

export function parsePoints(points) {
  if (typeof points !== 'string') return points
  return points.trim().split(/\s+/).map(parsePoint)
}

function parsePoint(text) {
  const [x, y] = text.replace('!', '').split(',').map(Number)
  if (Number.isNaN(x) || Number.isNaN(y)) throw Error('point ' + text)
  const point = [x, y]
  if (text.endsWith('!')) point.corner = true
  return point
}

// A curve that is soft between corners.
export function softOutline(text, closed) {
  let points = parsePoints(text)
  if (closed) {
    const firstCorner = points.findIndex((point) => point.corner)
    if (firstCorner < 0) return s.curve(points, true)
    points = startingFrom(points, firstCorner)
    points.push(points[0])
  }
  const shape = [['M', ...points[0]]]
  for (const { stretch } of stretchesBetweenCorners(points)) shape.push(...softLine(stretch))
  if (closed) shape.push(['Z'])
  return shape
}

const startingFrom = (list, index) => [...list.slice(index), ...list.slice(0, index)]

// Cuts a list of points at its corners. A corner ends one stretch and starts the next; `from` is
// where a stretch starts.
function stretchesBetweenCorners(points) {
  const stretches = []
  let from = 0
  for (let i = 1; i < points.length; i++) {
    if (!points[i].corner && i < points.length - 1) continue
    stretches.push({ from, stretch: points.slice(from, i + 1) })
    from = i
  }
  return stretches
}

// The commands from the first of the points, where the pen is already, to the last.
const softLine = (points) =>
  points.length === 2 ? [['L', ...points[1]]] : s.curve(points).slice(1)

export const B = (points) => softOutline(points, true) // a closed soft outline ("blob")
export const O = (points) => softOutline(points, false) // an open soft line
export const P = (points) => s.poly(...parsePoints(points)) // a closed outline with straight sides
export const L = (points) => s.line(...parsePoints(points)) // an open line with straight pieces

export const E = (x, y, rx, ry = rx, rot = 0) => s.ellipse(x, y, rx, ry, rot)
export const Q = (x, y, w, h) => s.rect(x, y, w, h)

// A rectangle with round corners.
export function RR(x, y, w, h, radius = 20) {
  const k = radius * 0.45
  return [
    ['M', x + radius, y],
    ['L', x + w - radius, y],
    ['C', x + w - k, y, x + w, y + k, x + w, y + radius],
    ['L', x + w, y + h - radius],
    ['C', x + w, y + h - k, x + w - k, y + h, x + w - radius, y + h],
    ['L', x + radius, y + h],
    ['C', x + k, y + h, x, y + h - k, x, y + h - radius],
    ['L', x, y + radius],
    ['C', x, y + k, x + k, y, x + radius, y],
    ['Z']
  ]
}

// A door or window with a round head. `k` makes the head higher or flatter.
export const ARCH = (x, y, w, h, k = 1) => [
  ['M', x, y + h],
  ['L', x, y + (w / 2) * k],
  ['C', x, y - w * 0.17 * k, x + w, y - w * 0.17 * k, x + w, y + (w / 2) * k],
  ['L', x + w, y + h],
  ['Z']
]

// A tube along the points, a petal, a sector of a ring, an arc and a star: see shapes.mjs.
export const T = (points, halfWidths, from = 0, to = 1, round = true) =>
  s.tube(parsePoints(points), halfWidths, from, to, round)
export const PET = (x, y, angle, r0, r1, w, belly) => s.petal(x, y, angle, r0, r1, w, belly)
export const SEC = (x, y, r0, r1, from, to) => s.sector(x, y, r0, r1, from, to)
export const ARC = (x, y, radius, from, to) => [
  ['M', ...s.polar(x, y, radius, from)],
  ...s.arc(x, y, radius, from, to)
]
export const STAR = (x, y, radius, n = 5, inner = 0.5, turn = -90) =>
  s.star(x, y, radius, n, inner, turn)

// A polygon with n equal sides.
export function NG(x, y, radius, n = 6, turn = -90) {
  const corners = Array.from({ length: n }, (_, i) => s.polar(x, y, radius, turn + (i * 360) / n))
  return s.poly(...corners)
}

export const pol = s.polar
export const along = (points, at) => s.along(parsePoints(points), at)

// The mirrored twin of a shape about x = axis.
export const F = (shape, axis = 0) =>
  shape.map(([letter, ...numbers]) => [
    letter,
    ...numbers.map((value, i) => (i % 2 ? value : 2 * axis - value))
  ])

// Fur: a closed outline whose edge is pointed tufts, one every `step` units and `length` long,
// leaning along the way (lean 0 to 1.5). Fur lies from the head to the tail, so order the points
// that way. The stretch that starts at a corner marked "_" stays smooth up to the next corner:
// '0,0! 90,10 200,0_! 260,80 200,160!' is smooth from 200,0 to 200,160.
export function FUR(text, step = 60, length = 34, lean = 0.8) {
  const words = typeof text === 'string' ? text.trim().split(/\s+/) : text
  const smooth = words.map((word) => typeof word === 'string' && word.includes('_'))
  const points = parsePoints(typeof text === 'string' ? text.replace(/_/g, '') : text)
  if (!points.some((point) => point.corner)) points[0].corner = true

  const firstCorner = points.findIndex((point) => point.corner)
  const outline = startingFrom(points, firstCorner)
  const isSmooth = startingFrom(smooth, firstCorner)
  outline.push(outline[0])
  const [flat] = flatten([...s.curve(outline), ['Z']])
  const outwards = signedArea(flat.points) < 0 ? -1 : 1

  const shape = [['M', ...outline[0]]]
  for (const { from, stretch } of stretchesBetweenCorners(outline)) {
    shape.push(
      ...(isSmooth[from] ? softLine(stretch) : tufts(stretch, step, length, lean, outwards))
    )
  }
  shape.push(['Z'])
  return shape
}

// The edge of fur along some points: two curves for each tuft, one up to its tip and one down.
function tufts(points, step, length, lean, outwards) {
  const line = points.length === 2 ? s.line(...points) : s.curve(points)
  const { total, placeAt } = measureWay(flatten(line)[0].points)
  const count = Math.max(1, Math.round(total / step))
  const width = total / count
  const curves = []
  for (let k = 0; k < count; k++) {
    // (dx, dy) is the direction of the way, so (dy, -dx) points away from it.
    const start = placeAt((total * k) / count)
    const peak = placeAt((total * (k + 0.62)) / count)
    const end = placeAt((total * (k + 1)) / count)
    const height = length * [1, 0.72, 0.9, 0.64][k % 4]
    const out = height * outwards
    const tipX = peak.x + peak.dy * out + peak.dx * lean * height
    const tipY = peak.y - peak.dx * out + peak.dy * lean * height
    curves.push([
      'C',
      start.x + start.dx * width * 0.35 + start.dy * out * 0.3,
      start.y + start.dy * width * 0.35 - start.dx * out * 0.3,
      tipX - peak.dx * height * 0.7 - peak.dy * out * 0.12,
      tipY - peak.dy * height * 0.7 + peak.dx * out * 0.12,
      tipX,
      tipY
    ])
    curves.push([
      'C',
      tipX - peak.dx * height * 0.35 - peak.dy * out * 0.4,
      tipY - peak.dy * height * 0.35 + peak.dx * out * 0.4,
      end.x - end.dx * width * 0.1 + end.dy * out * 0.12,
      end.y - end.dy * width * 0.1 - end.dx * out * 0.12,
      end.x,
      end.y
    ])
  }
  return curves
}

// The length of a way along points, and a function that gives the place and direction after a
// certain distance.
function measureWay(way) {
  const distances = [0]
  for (let k = 1; k < way.length; k++) {
    const step = Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1])
    distances.push(distances[k - 1] + step)
  }
  const placeAt = (distance) => {
    let k = 1
    while (k < distances.length - 1 && distances[k] < distance) k++
    const [x0, y0] = way[k - 1]
    const [x1, y1] = way[k]
    const share = (distance - distances[k - 1]) / (distances[k] - distances[k - 1] || 1)
    const length = Math.hypot(x1 - x0, y1 - y0) || 1
    return {
      x: x0 + (x1 - x0) * share,
      y: y0 + (y1 - y0) * share,
      dx: (x1 - x0) / length,
      dy: (y1 - y0) / length
    }
  }
  return { total: distances.at(-1), placeAt }
}
