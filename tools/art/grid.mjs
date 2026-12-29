// Painting shapes onto a square grid of cells, and reading cells back into an outline.
//
// A drawing is 1500 x 1500 units. To find out what a finger can reach, the build paints it onto a
// grid and looks at the cells. A cell is known by one number, row * grid.count + column, so a grid
// fits a flat typed array.
import { keptBetween, distanceToLine } from './simplify.mjs'

export const PAGE = 1500

// size: the width of a cell in units. count: cells in a row, and rows.
export const COARSE = { size: 2.5, count: PAGE / 2.5 }
export const FINE = { size: 1, count: PAGE }

// The middle of a column or row, in units.
export const middle = (grid, index) => (index + 0.5) * grid.size

// The cells left, right, above and below, without those outside the grid. Results depend on this
// order.
export function neighbors(grid, cell) {
  const column = cell % grid.count
  const found = []
  if (column > 0) found.push(cell - 1)
  if (column < grid.count - 1) found.push(cell + 1)
  if (cell >= grid.count) found.push(cell - grid.count)
  if (cell < grid.count * (grid.count - 1)) found.push(cell + grid.count)
  return found
}

// The smallest rectangle around some cells, as columns and rows, both ends included.
export function cellBounds(grid, cells) {
  const bounds = { left: grid.count, top: grid.count, right: 0, bottom: 0 }
  for (const cell of cells) {
    const column = cell % grid.count
    const row = Math.floor(cell / grid.count)
    bounds.left = Math.min(bounds.left, column)
    bounds.top = Math.min(bounds.top, row)
    bounds.right = Math.max(bounds.right, column)
    bounds.bottom = Math.max(bounds.bottom, row)
  }
  return bounds
}

// Calls visit(first, end) for each run of cells inside the rings: the cells from `first` up to, not
// including, `end`. A cell is inside when its middle is, by the non-zero winding rule, the rule the
// app's canvas fills with.
export function fillCells(grid, rings, visit) {
  for (const [row, crossings] of rowCrossings(grid, rings)) {
    crossings.sort((a, b) => a.x - b.x)
    let winding = 0
    for (let k = 0; k + 1 < crossings.length; k++) {
      winding += crossings[k].direction
      if (winding === 0) continue
      const first = firstMiddleFrom(grid, crossings[k].x)
      let end = first
      while (end < grid.count && middle(grid, end) < crossings[k + 1].x) end++
      if (end > first) visit(row * grid.count + first, row * grid.count + end)
    }
  }
}

// The first column or row whose middle is not before the coordinate.
const firstMiddleFrom = (grid, coordinate) => Math.max(0, Math.ceil(coordinate / grid.size - 0.5))

// For each row, where the edges of the rings cross the line through its middle, and whether they go
// down (1) or up (-1).
function rowCrossings(grid, rings) {
  const rows = new Map()
  for (const ring of rings) {
    for (let k = 0; k < ring.length; k++) {
      const start = ring[k]
      const end = ring[(k + 1) % ring.length]
      if (start[1] === end[1]) continue
      const direction = start[1] < end[1] ? 1 : -1
      const [upper, lower] = direction === 1 ? [start, end] : [end, start]
      let row = firstMiddleFrom(grid, upper[1])
      for (; row < grid.count && middle(grid, row) < lower[1]; row++) {
        const down = middle(grid, row) - upper[1]
        const x = upper[0] + (down * (lower[0] - upper[0])) / (lower[1] - upper[1])
        if (!rows.has(row)) rows.set(row, [])
        rows.get(row).push({ x, direction })
      }
    }
  }
  return rows
}

// Calls visit(cell) for each cell whose middle is less than `reach` units from a line along the
// rings.
export function strokeCells(grid, rings, reach, closed, visit) {
  for (const ring of rings) {
    if (closed) strokeSegment(grid, ring.at(-1), ring[0], reach, visit)
    for (let k = 1; k < ring.length; k++) strokeSegment(grid, ring[k - 1], ring[k], reach, visit)
  }
}

function strokeSegment(grid, [x0, y0], [x1, y1], reach, visit) {
  const dx = x1 - x0
  const dy = y1 - y0
  const squaredLength = dx * dx + dy * dy || 1
  const toCell = (coordinate) => Math.floor(coordinate / grid.size)
  const left = Math.max(0, toCell(Math.min(x0, x1) - reach))
  const right = Math.min(grid.count - 1, toCell(Math.max(x0, x1) + reach))
  const top = Math.max(0, toCell(Math.min(y0, y1) - reach))
  const bottom = Math.min(grid.count - 1, toCell(Math.max(y0, y1) + reach))

  for (let row = top; row <= bottom; row++) {
    const y = middle(grid, row) - y0
    let from = left
    let to = right
    if (Math.abs(dy) > 1) {
      // Only for speed: leave out the part of the row that is surely too far from a slanted line.
      const crossing = x0 + (y * dx) / dy
      const margin = (reach * Math.sqrt(squaredLength)) / Math.abs(dy) + 2 * reach + 2 * grid.size
      from = Math.max(from, toCell(crossing - margin))
      to = Math.min(to, toCell(crossing + margin))
    }
    for (let column = from; column <= to; column++) {
      const x = middle(grid, column) - x0
      const along = Math.max(0, Math.min(1, (x * dx + y * dy) / squaredLength))
      const squaredDistance = (x - along * dx) ** 2 + (y - along * dy) ** 2
      if (squaredDistance < reach * reach) visit(row * grid.count + column)
    }
  }
}

// The outline of a set of cells as path text. Holes run the other way round, and the steps of the
// grid are smoothed out. contains(column, row) tells whether a cell belongs to the set; only cells
// within `bounds` are asked for.
export function outlineOfCells(grid, contains, bounds) {
  const nextCorners = borderEdges(grid, contains, bounds)
  const loops = []
  while (nextCorners.size) loops.push(takeLoop(nextCorners))
  return loops.map((loop) => loopToPath(grid, loop)).join(' ')
}

const cornersPerRow = (grid) => grid.count + 1

// The borders between cells inside and outside, clockwise: from the number of each corner to the
// corners that follow it.
function borderEdges(grid, contains, { left, top, right, bottom }) {
  const nextCorners = new Map()
  const width = cornersPerRow(grid)
  const addEdge = (x0, y0, x1, y1) => {
    const corner = y0 * width + x0
    if (!nextCorners.has(corner)) nextCorners.set(corner, [])
    nextCorners.get(corner).push(y1 * width + x1)
  }
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (!contains(x, y)) continue
      if (y === top || !contains(x, y - 1)) addEdge(x, y, x + 1, y)
      if (x === right || !contains(x + 1, y)) addEdge(x + 1, y, x + 1, y + 1)
      if (y === bottom || !contains(x, y + 1)) addEdge(x + 1, y + 1, x, y + 1)
      if (x === left || !contains(x - 1, y)) addEdge(x, y + 1, x, y)
    }
  }
  return nextCorners
}

// Follows edges from any corner back to it, removes them, and returns the corners passed.
function takeLoop(nextCorners) {
  const [start] = nextCorners.keys()
  const loop = []
  let corner = start
  do {
    loop.push(corner)
    const choices = nextCorners.get(corner)
    const next = choices.pop()
    if (!choices.length) nextCorners.delete(corner)
    corner = next
  } while (corner !== start)
  return loop
}

function loopToPath(grid, loop) {
  const width = cornersPerRow(grid)
  const points = loop.map((corner) => [corner % width, Math.floor(corner / width)])
  points.push(points[0])
  const kept = [0, ...keptBetween(points, 0, points.length - 1, 0.8, distanceToLine)]
  const commands = kept.map((index, position) => {
    const [x, y] = points[index]
    const command = position === 0 ? 'M' : 'L'
    return `${command} ${Math.round(x * grid.size)} ${Math.round(y * grid.size)}`
  })
  return commands.join(' ') + ' Z'
}
