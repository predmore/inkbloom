// Leaving out points that a line does not need (the Ramer-Douglas-Peucker algorithm).

// The indexes strictly between `first` and `last` of the points to keep, so that the shorter line
// passes every point left out within `tolerance`. distance(point, start, end) is one of the two
// functions below.
export function keptBetween(points, first, last, tolerance, distance) {
  let farthest = -1
  let greatest = 0
  for (let k = first + 1; k < last; k++) {
    const away = distance(points[k], points[first], points[last])
    if (away > greatest) {
      greatest = away
      farthest = k
    }
  }
  if (greatest <= tolerance) return []
  return [
    ...keptBetween(points, first, farthest, tolerance, distance),
    farthest,
    ...keptBetween(points, farthest, last, tolerance, distance)
  ]
}

// How far a point is from the endless line through start and end.
export function distanceToLine([x, y], [x0, y0], [x1, y1]) {
  const dx = x1 - x0
  const dy = y1 - y0
  const length = Math.hypot(dx, dy)
  if (length === 0) return Math.hypot(x - x0, y - y0)
  return Math.abs((x - x0) * dy - (y - y0) * dx) / length
}

// How far a point is from the piece of line between start and end.
export function distanceToSegment([x, y], [x0, y0], [x1, y1]) {
  const dx = x1 - x0
  const dy = y1 - y0
  const squaredLength = dx * dx + dy * dy
  const projected = squaredLength ? ((x - x0) * dx + (y - y0) * dy) / squaredLength : 0
  const along = Math.max(0, Math.min(1, projected))
  return Math.hypot(x - x0 - along * dx, y - y0 - along * dy)
}
