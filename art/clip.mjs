// Cutting shapes with other shapes, for within() of scene.mjs. A polygon is a list of points [x,
// y].
import * as s from './shapes.mjs'

// The parts of a shape that lie inside any of the polygons, as a list of shapes. Pieces smaller
// than `minArea` are left out.
export function clipShape(shape, polygons, minArea) {
  const pieces = []
  for (const { points, closed } of flatten(shape)) {
    for (const polygon of polygons) {
      if (closed) {
        for (const piece of intersect(points, polygon)) {
          if (Math.abs(signedArea(piece)) <= minArea) continue
          const outline = withoutNeedlessPoints([...piece, piece[0]]).slice(0, -1)
          pieces.push(s.poly(...outline))
        }
      } else {
        for (const piece of cutLine(points, polygon)) {
          pieces.push(s.line(...withoutNeedlessPoints(piece)))
        }
      }
    }
  }
  return pieces
}

// The stretches of a line that lie inside any of the polygons and at least `gap` units away from
// all their edges, as a list of shapes. Stretches shorter than `gap` are left out.
export function shortenLine(shape, polygons, gap) {
  const STEP = 3
  const isFree = (point) =>
    polygons.some((polygon) => isInside(polygon, point)) &&
    polygons.every((polygon) => distanceToOutline(polygon, point) >= gap)
  const stretches = []
  for (const { points, closed } of flatten(shape)) {
    const way = closed ? [...points, points[0]] : points
    let current = null
    for (let i = 0; i + 1 < way.length; i++) {
      const [start, end] = [way[i], way[i + 1]]
      const count = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]) / STEP)
      for (let k = i ? 1 : 0; k <= count; k++) {
        const point = pointBetween(start, end, k / count)
        if (!isFree(point)) {
          current = null
          continue
        }
        if (!current) stretches.push((current = []))
        current.push(point)
      }
    }
  }
  return stretches
    .filter((stretch) => stretch.length * STEP > gap)
    .map((stretch) => s.line(...withoutNeedlessPoints(stretch)))
}

function distanceToOutline(polygon, [x, y]) {
  let nearest = Infinity
  for (let i = 0; i < polygon.length; i++) {
    const [x0, y0] = polygon[i]
    const [x1, y1] = polygon[(i + 1) % polygon.length]
    const [dx, dy] = [x1 - x0, y1 - y0]
    const share = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)
    const at = Math.min(1, Math.max(0, share))
    nearest = Math.min(nearest, Math.hypot(x - x0 - at * dx, y - y0 - at * dy))
  }
  return nearest
}

// The outlines of a shape as { points, closed }, with 14 straight pieces in place of each curve.
export function flatten(shape) {
  const outlines = []
  let current = null
  for (const [letter, ...numbers] of shape) {
    if (letter === 'M') {
      current = { points: [numbers], closed: false }
      outlines.push(current)
    } else if (letter === 'L') {
      current.points.push(numbers)
    } else if (letter === 'Z') {
      current.closed = true
    } else {
      current.points.push(...pointsOfCurve(current.points.at(-1), numbers))
    }
  }
  for (const outline of outlines) removeRepeatedPoints(outline)
  return outlines.filter(({ points, closed }) => points.length > (closed ? 2 : 1))
}

function pointsOfCurve([x0, y0], [x1, y1, x2, y2, x3, y3]) {
  const points = []
  for (let k = 1; k <= 14; k++) {
    const t = k / 14
    const u = 1 - t
    const a = u * u * u
    const b = 3 * u * u * t
    const c = 3 * u * t * t
    const d = t * t * t
    points.push([a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3])
  }
  return points
}

function removeRepeatedPoints(outline) {
  const { points, closed } = outline
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  outline.points = points.filter((point, i) => i === 0 || distance(point, points[i - 1]) > 0.05)
  if (closed && distance(outline.points[0], outline.points.at(-1)) < 0.05) outline.points.pop()
}

// The area of a polygon; its sign tells which way round the points go.
export function signedArea(polygon) {
  return polygon.reduce((sum, [x0, y0], i) => {
    const [x1, y1] = polygon[(i + 1) % polygon.length]
    return sum + (x0 * y1 - x1 * y0) / 2
  }, 0)
}

// Leaves out points less than a third of a unit from the line that stays (Ramer-Douglas-Peucker).
function withoutNeedlessPoints(points) {
  if (points.length < 3) return points
  const first = points[0]
  const last = points.at(-1)
  const dx = last[0] - first[0]
  const dy = last[1] - first[1]
  const length = Math.hypot(dx, dy)
  let greatest = 0
  let farthest = 0
  for (let i = 1; i < points.length - 1; i++) {
    const x = points[i][0] - first[0]
    const y = points[i][1] - first[1]
    const distance = length > 0.01 ? Math.abs(x * dy - y * dx) / length : Math.hypot(x, y)
    if (distance > greatest) {
      greatest = distance
      farthest = i
    }
  }
  if (greatest <= 0.35) return [first, last]
  return [
    ...withoutNeedlessPoints(points.slice(0, farthest + 1)).slice(0, -1),
    ...withoutNeedlessPoints(points.slice(farthest))
  ]
}

// Whether a point is inside a polygon, by the non-zero winding rule.
function isInside(polygon, [x, y]) {
  let winding = 0
  for (let i = 0; i < polygon.length; i++) {
    const start = polygon[(i || polygon.length) - 1]
    const end = polygon[i]
    const side = (end[0] - start[0]) * (y - start[1]) - (x - start[0]) * (end[1] - start[1])
    if (start[1] <= y && end[1] > y && side > 0) winding++
    if (start[1] > y && end[1] <= y && side < 0) winding--
  }
  return winding !== 0
}

// Where the lines a-b and c-d cross: how far along each of them, from 0 to 1. null if they do not.
function crossing(a, b, c, d) {
  const abX = b[0] - a[0]
  const abY = b[1] - a[1]
  const cdX = d[0] - c[0]
  const cdY = d[1] - c[1]
  const cross = abX * cdY - abY * cdX
  if (Math.abs(cross) < 1e-12) return null
  const alongAB = ((c[0] - a[0]) * cdY - (c[1] - a[1]) * cdX) / cross
  const alongCD = ((c[0] - a[0]) * abY - (c[1] - a[1]) * abX) / cross
  const isCrossing = alongAB > 0 && alongAB < 1 && alongCD > 0 && alongCD < 1
  return isCrossing ? [alongAB, alongCD] : null
}

const pointBetween = (a, b, at) => [a[0] + at * (b[0] - a[0]), a[1] + at * (b[1] - a[1])]

// What two polygons have in common, as a list of polygons, by the algorithm of Greiner and Hormann:
// both outlines become rings of nodes that are linked where they cross. Following them, and
// changing to the other ring at each crossing, gives the outlines of the common parts.
function intersect(subject, clip) {
  // A hair's shift, different from point to point, keeps corners off each other's lines.
  subject = subject.map(([x, y], i) => [
    x + 0.0137 + (i % 7) * 0.0011,
    y + 0.0171 + (i % 5) * 0.0013
  ])
  const crossings = findCrossings(subject, clip)
  if (!crossings) {
    if (isInside(clip, subject[0])) return [subject]
    if (isInside(subject, clip[0])) return [clip]
    return []
  }
  const subjectRing = linkRing(subject, crossings.onSubject)
  const clipRing = linkRing(clip, crossings.onClip)
  markEntries(subjectRing, clip)
  markEntries(clipRing, subject)

  const pieces = []
  for (const node of subjectRing) {
    if (!node.isCrossing || node.used) continue
    const piece = followPiece(node)
    if (piece.length > 2) pieces.push(piece)
  }
  return pieces
}

// Two nodes for each crossing, one for each ring, in a list for each side of the polygons. null if
// there is none.
function findCrossings(subject, clip) {
  const onSubject = subject.map(() => [])
  const onClip = clip.map(() => [])
  let any = false
  for (let i = 0; i < subject.length; i++) {
    const a = subject[i]
    const b = subject[(i + 1) % subject.length]
    for (let j = 0; j < clip.length; j++) {
      const found = crossing(a, b, clip[j], clip[(j + 1) % clip.length])
      if (!found) continue
      const point = pointBetween(a, b, found[0])
      const subjectNode = { point, along: found[0], isCrossing: true }
      const clipNode = { point, along: found[1], isCrossing: true }
      subjectNode.twin = clipNode
      clipNode.twin = subjectNode
      onSubject[i].push(subjectNode)
      onClip[j].push(clipNode)
      any = true
    }
  }
  return any ? { onSubject, onClip } : null
}

// The corners of a polygon and its crossings as one ring of nodes, each linked to the next and the
// previous.
function linkRing(polygon, crossingsOnSides) {
  const ring = polygon.flatMap((point, i) => [
    { point },
    ...crossingsOnSides[i].sort((a, b) => a.along - b.along)
  ])
  ring.forEach((node, i) => {
    node.next = ring[(i + 1) % ring.length]
    node.previous = ring[(i + ring.length - 1) % ring.length]
  })
  return ring
}

// Marks at each crossing whether the ring goes into the other polygon there, or out of it.
function markEntries(ring, other) {
  for (const node of ring) {
    if (!node.isCrossing) continue
    const [x0, y0] = node.point
    const [x1, y1] = node.next.point
    node.isEntry = isInside(other, [(x0 + x1) / 2, (y0 + y1) / 2])
  }
}

function followPiece(start) {
  const piece = []
  let node = start
  let steps = 0 // ends the loops should the crossings ever contradict each other
  do {
    node.used = true
    node.twin.used = true
    const forward = node.isEntry
    do {
      node = forward ? node.next : node.previous
      piece.push(node.point)
    } while (!node.isCrossing && ++steps < 20000)
    node.used = true
    node = node.twin
    node.used = true
  } while (node !== start && node !== start.twin && ++steps < 20000)
  return piece
}

// The stretches of an open line that lie inside a polygon.
function cutLine(points, polygon) {
  const stretches = []
  let current = null
  for (let i = 0; i + 1 < points.length; i++) {
    const [start, end] = [points[i], points[i + 1]]
    const cuts = []
    for (let j = 0; j < polygon.length; j++) {
      const found = crossing(start, end, polygon[j], polygon[(j + 1) % polygon.length])
      if (found) cuts.push(found[0])
    }
    const stops = [0, ...cuts.sort((a, b) => a - b), 1]
    for (let k = 0; k + 1 < stops.length; k++) {
      const [from, to] = [stops[k], stops[k + 1]]
      if (to - from < 1e-9) continue
      if (!isInside(polygon, pointBetween(start, end, (from + to) / 2))) {
        current = null
        continue
      }
      if (!current) {
        current = [pointBetween(start, end, from)]
        stretches.push(current)
      }
      current.push(pointBetween(start, end, to))
    }
  }
  return stretches.filter((stretch) => stretch.length > 1)
}
