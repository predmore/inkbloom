// Finds the gaps where two areas run into each other because the black lines between them nearly
// meet, but do not.
//
// This looks at the picture as it is painted, on the fine grid of one cell per unit. Areas that
// should be separate but are joined there are connected through some narrow neck. The neck is the
// narrowest place on the widest way between them; a black dot as wide as the neck closes it.
import { FINE, fillCells, strokeCells, neighbors, cellBounds } from './grid.mjs'

const CELLS = FINE.count * FINE.count

// Work space, kept between calls because it is large. One entry for each cell:
const topItem = new Int16Array(CELLS) //  the index of the area painted there last
const isLine = new Uint8Array(CELLS) //   1 where a black line covers it
const pool = new Int32Array(CELLS) //     the connected white pool it belongs to, or -1
const clearance = new Int16Array(CELLS) // the distance to the edge of its pool, three for each cell
const parent = new Int32Array(CELLS) //   the links of the union-find in gapsInPool, or -1
const queue = new Int32Array(CELLS)

// The dots that close the gaps: [x, y, width]. `items` is everything in the drawing, `regions` the
// areas found in it.
export function findGaps(items, regions) {
  // Only an area that was cut into parts can leak from one part into another.
  const cutIds = new Set(regions.filter((region) => region.of).map((region) => region.of))
  const suspects = regions.filter((region) => region.of || cutIds.has(region.id))
  if (!suspects.length) return []

  paintFine(items)
  pool.fill(-1)
  const labelCells = new Set(suspects.map(labelCell))
  const gaps = []
  suspects.forEach((region, index) => {
    const start = labelCell(region)
    if (pool[start] >= 0) return
    const cells = floodPool(start, index)
    const areasInPool = cells.reduce((sum, cell) => sum + (labelCells.has(cell) ? 1 : 0), 0)
    if (areasInPool > 1) gaps.push(...gapsInPool(cells, index, labelCells))
  })
  return gaps
}

// The cell under the number of an area.
function labelCell(region) {
  const [x, y] = region.labels[0]
  return Math.floor(y) * FINE.count + Math.floor(x)
}

function paintFine(items) {
  topItem.fill(-1)
  isLine.fill(0)
  items.forEach((item, index) => {
    if (item.id) {
      fillCells(FINE, item.rings, (first, end) => {
        topItem.fill(index, first, end)
        isLine.fill(0, first, end)
      })
    } else if (item.fill) {
      fillCells(FINE, item.rings, (first, end) => isLine.fill(1, first, end))
    }
    if (item.w) {
      // A little thinner than drawn: what is barely closed counts as open.
      const reach = item.w / 2 - 0.35
      strokeCells(FINE, item.rings, reach, item.d.endsWith('Z'), (cell) => {
        isLine[cell] = 1
      })
    }
  })
}

// Marks every cell that can be reached from `start` without crossing a line or leaving the area,
// and returns them.
function floodPool(start, number) {
  let head = 0
  let tail = 0
  queue[tail++] = start
  pool[start] = number
  while (head < tail) {
    for (const cell of neighbors(FINE, queue[head++])) {
      if (pool[cell] >= 0 || isLine[cell] || topItem[cell] !== topItem[start]) continue
      pool[cell] = number
      queue[tail++] = cell
    }
  }
  return queue.slice(0, tail)
}

// Adds the cells of a pool from the middle of its wide places outwards, and keeps track of what is
// connected so far. Where two connected parts meet that each hold the number of an area, there is
// the neck between these two.
function gapsInPool(cells, number, labelCells) {
  measureClearance(cells, number)
  const widestFirst = cells.slice().sort((a, b) => clearance[b] - clearance[a])
  for (const cell of cells) parent[cell] = -1

  const gaps = []
  const partsWithLabel = new Set() // each part is known by its root cell
  for (const cell of widestFirst) {
    parent[cell] = cell
    if (labelCells.has(cell)) partsWithLabel.add(cell)
    for (const neighbor of neighbors(FINE, cell)) {
      if (pool[neighbor] !== number || parent[neighbor] < 0) continue
      const root = findRoot(cell)
      const otherRoot = findRoot(neighbor)
      if (root === otherRoot) continue
      parent[otherRoot] = root
      if (!partsWithLabel.delete(otherRoot)) continue
      if (partsWithLabel.has(root)) {
        const x = cell % FINE.count
        const y = Math.floor(cell / FINE.count)
        gaps.push([x, y, Math.max(6, Math.ceil(clearance[cell] / 3) * 2 + 3)])
      } else {
        partsWithLabel.add(root)
      }
    }
  }
  return gaps
}

function findRoot(cell) {
  while (parent[cell] !== cell) {
    parent[cell] = parent[parent[cell]] // shortens the way for the next time
    cell = parent[cell]
  }
  return cell
}

// The distance of each cell of a pool to the pool's edge, found in two sweeps: a step to the side
// counts 3, a diagonal 4.
function measureClearance(cells, number) {
  const { left, top, right, bottom } = cellBounds(FINE, cells)
  const at = (x, y) => {
    if (x < 0 || y < 0 || x >= FINE.count || y >= FINE.count) return 0
    const cell = y * FINE.count + x
    return pool[cell] === number ? clearance[cell] : 0
  }
  // `back` points to the row and column already visited in this sweep.
  const update = (x, y, back) => {
    const cell = y * FINE.count + x
    if (pool[cell] !== number) return
    clearance[cell] = Math.min(
      clearance[cell],
      at(x + back, y) + 3,
      at(x, y + back) + 3,
      at(x + back, y + back) + 4,
      at(x - back, y + back) + 4
    )
  }
  for (const cell of cells) clearance[cell] = 30000
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) update(x, y, -1)
  }
  for (let y = bottom; y >= top; y--) {
    for (let x = right; x >= left; x--) update(x, y, 1)
  }
}
