// Basic shapes. A shape is a list of drawing commands with absolute coordinates, as in an SVG path:
//   ['M', x, y]  start here        ['C', x1, y1, x2, y2, x, y]  a Bezier curve to x, y
//   ['L', x, y]  a line to x, y    ['Z']                        close the outline
// Every function here returns a shape, if nothing else is said. Points are [x, y], angles are in
// degrees.
const toRadians = (degrees) => (degrees * Math.PI) / 180

// The point at a distance and angle from a center.
export const polar = (cx, cy, radius, angle) => [
  cx + radius * Math.cos(toRadians(angle)),
  cy + radius * Math.sin(toRadians(angle))
]

export const poly = (...points) => [
  ['M', ...points[0]],
  ...points.slice(1).map((point) => ['L', ...point]),
  ['Z']
]

export const line = (...points) => poly(...points).slice(0, -1)

export const rect = (x, y, w, h) => poly([x, y], [x + w, y], [x + w, y + h], [x, y + h])

export const join = (...shapes) => shapes.flat()

// A soft curve through the points (Catmull-Rom).
export function curve(points, closed = false) {
  const count = points.length
  const pointAt = (i) =>
    closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))]
  const shape = [['M', ...points[0]]]
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const before = pointAt(i - 1)
    const start = pointAt(i)
    const end = pointAt(i + 1)
    const after = pointAt(i + 2)
    shape.push([
      'C',
      start[0] + (end[0] - before[0]) / 6,
      start[1] + (end[1] - before[1]) / 6,
      end[0] - (after[0] - start[0]) / 6,
      end[1] - (after[1] - start[1]) / 6,
      ...end
    ])
  }
  if (closed) shape.push(['Z'])
  return shape
}

export const blob = (...points) => curve(points, true)
export const soft = (...points) => curve(points)

// A soft top edge from the first to the last point, closed along the bottom at y.
export const ground = (y, ...points) => [
  ...curve(points),
  ['L', points.at(-1)[0], y],
  ['L', points[0][0], y],
  ['Z']
]

export function ellipse(cx, cy, rx, ry = rx, rot = 0) {
  const k = 0.5523 // places the control points so that four curves make a circle
  const circle = [
    ['M', 1, 0],
    ['C', 1, k, k, 1, 0, 1],
    ['C', -k, 1, -1, k, -1, 0],
    ['C', -1, -k, -k, -1, 0, -1],
    ['C', k, -1, 1, -k, 1, 0],
    ['Z']
  ]
  return move(circle, { sx: rx, sy: ry, rot, x: cx, y: cy })
}

// Scales a shape, then turns it, then shifts it.
export function move(shape, { x = 0, y = 0, rot = 0, sx = 1, sy = sx } = {}) {
  const cos = Math.cos(toRadians(rot))
  const sin = Math.sin(toRadians(rot))
  return shape.map(([letter, ...numbers]) => {
    const moved = [letter]
    for (let i = 0; i < numbers.length; i += 2) {
      const scaledX = numbers[i] * sx
      const scaledY = numbers[i + 1] * sy
      moved.push(x + scaledX * cos - scaledY * sin, y + scaledX * sin + scaledY * cos)
    }
    return moved
  })
}

// A petal that points away from a center, from radius r0 to r1. It is `width` wide at `belly` of
// its length.
export function petal(cx, cy, angle, r0, r1, width, belly = 0.55) {
  const length = r1 - r0
  const middle = r0 + length * belly
  const half = width / 2
  const pointingRight = [
    ['M', r0, 0],
    ['C', r0 + length * 0.12, -half * 0.75, middle - length * 0.25, -half, middle, -half],
    ['C', middle + length * 0.25, -half, r1 - length * 0.16, -half * 0.2, r1, 0],
    ['C', r1 - length * 0.16, half * 0.2, middle + length * 0.25, half, middle, half],
    ['C', middle - length * 0.25, half, r0 + length * 0.12, half * 0.75, r0, 0],
    ['Z']
  ]
  return move(pointingRight, { x: cx, y: cy, rot: angle })
}

// The arc of a circle as curves without a start: to be added where the pen is already at angle
// `from`.
export function arc(cx, cy, radius, from, to) {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / 45))
  const step = (to - from) / count
  const handle = (4 / 3) * Math.tan(toRadians(step) / 4) * radius
  const curves = []
  for (let i = 0; i < count; i++) {
    const a = from + i * step
    const b = a + step
    const [x0, y0] = polar(cx, cy, radius, a)
    const [x1, y1] = polar(cx, cy, radius, b)
    curves.push([
      'C',
      x0 - handle * Math.sin(toRadians(a)),
      y0 + handle * Math.cos(toRadians(a)),
      x1 + handle * Math.sin(toRadians(b)),
      y1 - handle * Math.cos(toRadians(b)),
      x1,
      y1
    ])
  }
  return curves
}

// A piece of a ring between two radii and two angles. With r0 = 0 it is a wedge.
export const sector = (cx, cy, r0, r1, from, to) => [
  ['M', ...polar(cx, cy, r1, from)],
  ...arc(cx, cy, r1, from, to),
  ['L', ...polar(cx, cy, r0, to)],
  ...(r0 ? arc(cx, cy, r0, to, from) : []),
  ['Z']
]

export function star(cx, cy, radius, n = 5, inner = 0.5, turn = -90) {
  const corners = Array.from({ length: n * 2 }, (_, i) =>
    polar(cx, cy, i % 2 ? radius * inner : radius, turn + (i * 180) / n)
  )
  return poly(...corners)
}

export const flip = (shape, axis = 750) => move(shape, { x: axis * 2, sx: -1, sy: 1 })

// The place `p` and the direction `t` (of length 1) on the soft curve through the points, where
// `at` runs from 0 to 1.
export function along(points, at) {
  const last = points.length - 1
  const position = Math.min(last - 1e-6, Math.max(0, at * last))
  const index = Math.floor(position)
  const u = position - index
  const pointAt = (i) => points[Math.max(0, Math.min(last, i))]
  const [a, b, c, d] = [index - 1, index, index + 1, index + 2].map(pointAt)
  // The Catmull-Rom polynomial between b and c, and its derivative, for one axis (0 is x, 1 is y).
  const place = (axis) =>
    0.5 *
    (2 * b[axis] +
      (c[axis] - a[axis]) * u +
      (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * u * u +
      (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * u ** 3)
  const slope = (axis) =>
    0.5 *
    (c[axis] -
      a[axis] +
      2 * (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * u +
      3 * (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * u * u)
  const length = Math.hypot(slope(0), slope(1)) || 1
  return { p: [place(0), place(1)], t: [slope(0) / length, slope(1) / length] }
}

// A limb, stem or trunk along a soft curve. `halfWidths` go from its start to its end; from and to
// cut out a stretch.
export function tube(points, halfWidths, from = 0, to = 1, round = true) {
  const widthAt = (at) => {
    const last = halfWidths.length - 1
    const position = Math.min(last - 1e-6, at * last)
    const index = Math.floor(position)
    return halfWidths[index] + (halfWidths[index + 1] - halfWidths[index]) * (position - index)
  }

  const leftSide = []
  const rightSide = [] // from the end back to the start
  const steps = Math.max(4, Math.round(14 * (to - from)))
  for (let k = 0; k <= steps; k++) {
    const at = from + ((to - from) * k) / steps
    const { p, t } = along(points, at)
    const half = widthAt(at)
    leftSide.push([p[0] - t[1] * half, p[1] + t[0] * half])
    rightSide.unshift([p[0] + t[1] * half, p[1] - t[0] * half])
  }
  if (!round)
    return [...curve(leftSide), ['L', ...rightSide[0]], ...curve(rightSide).slice(1), ['Z']]

  // The round end at the start (side -1) or at the end (side 1).
  const cap = (at, side) => {
    const { p, t } = along(points, at)
    const half = widthAt(at)
    return [45, 90, 135].map((angle) => {
      const forward = half * Math.sin(toRadians(angle)) * side
      const sideways = half * Math.cos(toRadians(angle)) * side
      return [p[0] + t[0] * forward - t[1] * sideways, p[1] + t[1] * forward + t[0] * sideways]
    })
  }
  return curve([...cap(from, -1), ...leftSide, ...cap(to, 1), ...rightSide], true)
}

export function cloud(x, y, scale = 1, scaleY = scale) {
  const outline = [
    [-170, 40],
    [-195, -15],
    [-140, -60],
    [-80, -62],
    [-30, -120],
    [50, -112],
    [90, -62],
    [150, -62],
    [195, -10],
    [165, 42],
    [0, 50]
  ]
  return move(blob(...outline), { x, y, sx: scale, sy: scaleY })
}

// Collects one drawing without the helpers of kit.mjs. region() adds an area to color, ink() a
// black line of width w or, with `fill`, a black mark; later is in front. `skip` names the areas of
// a repeated pattern that would lie wholly behind something else.
export function drawing(id, title, key, skip = '') {
  const all = []
  const skipped = new Set(skip.split(' '))
  let items = all // where new items go
  return {
    id,
    title,
    key,
    items: all,
    region(name, color, shape, w = 6) {
      if (!skipped.has(name)) items.push({ id: name, n: key.indexOf(color) + 1, shape, w })
    },
    ink(shape, w = 6, fill = false) {
      items.push({ shape, w, fill })
    },
    // Draws one heavy contour around everything drawn in it, w units outside the shapes.
    bold(draw, w = 6) {
      const outer = items
      const own = []
      items = own
      try {
        draw()
      } finally {
        items = outer
        const areas = own.filter((item) => item.id)
        for (const width of new Set(areas.map((area) => area.w))) {
          const sameWidth = areas.filter((area) => area.w === width)
          const shape = sameWidth.flatMap((area) => area.shape)
          items.push({ shape, w: width + 2 * w, fill: false })
        }
        items.push(...own)
      }
    }
  }
}
