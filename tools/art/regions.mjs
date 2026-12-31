// Finds the areas a finger can color in a drawing.
//
// A drawing is a pile of items, painted from the first to the last: shapes with a color and an id,
// and black ink. What remains visible of a shape may be cut into several enclosed parts by later
// shapes and lines. The largest part keeps the id of the shape; each other part becomes an area
// "id~2", "id~3", ... with the same path, and a `clip` path that limits where it is painted and
// tapped. A part too small for a finger (a "sliver") is colored together with the nearest part of
// its shape, so it is never a black patch.
//
// All of this is found by painting the drawing onto the coarse grid of grid.mjs.
import {
  COARSE,
  middle,
  neighbors,
  cellBounds,
  fillCells,
  strokeCells,
  outlineOfCells
} from './grid.mjs'
import { Geo, parsePath } from './paths.mjs'

const { size: CELL_SIZE, count: COLUMNS } = COARSE
const CELLS = COLUMNS * COLUMNS

// The smallest radius, in units, of the free spot in an area: for the largest part of a shape, and
// for further parts.
const MIN_RADIUS = 11
const MIN_RADIUS_EXTRA_PART = 13

// What is narrower than this is not missed when it is left out.
const VISIBLE_RADIUS = 4

const xOf = (cell) => middle(COARSE, cell % COLUMNS)
const yOf = (cell) => middle(COARSE, Math.floor(cell / COLUMNS))

// Which part of which shape is meant, also when the drawing is examined again after a change.
const partKey = (id, part) => `${id}:${part.center}`

// One attempt to divide a drawing. `items` have their place in the pile as `z`; `merged` holds the
// keys of parts to treat as slivers, and this function adds to it. The result is one of:
//   { hole, next, patch }       a place no shape covers; `patch` is its outline, `next` the item that
//                               should take it
//   { hidden, again, covered }  the ids of items without a usable area; `again` is true if `merged`
//                               has grown. In both cases it must be tried once more. `covered` are
//                               those of them that nobody would see anyway
//   { regions, inks, slivers }  success
export function findRegions(drawing, items, merged) {
  const painted = paint(items, drawing.modern)
  const holeCell = painted.owner.findIndex((owner, cell) => owner < 0 && !painted.ink[cell])
  if (holeCell >= 0) {
    if (drawing.modern) return describeHole(holeCell, painted)
    throw Error(`${drawing.id}: a hole at ${xOf(holeCell)}, ${yOf(holeCell)}`)
  }

  const partsByItem = findParts(painted)
  const plans = []
  const hidden = []
  const covered = []
  for (const item of items.filter((item) => item.id)) {
    const parts = partsByItem.get(item.z) || []
    parts.sort((a, b) => b.cells.length - a.cells.length)
    const isUsable = (part, index) => {
      const minimum = drawing.modern && index > 0 ? MIN_RADIUS_EXTRA_PART : MIN_RADIUS
      return part.radius >= minimum && !merged.has(partKey(item.id, part))
    }
    const usable = parts.filter(isUsable)
    const slivers = parts.filter((part) => !usable.includes(part))
    if (usable.length) plans.push({ item, usable, slivers })
    else hidden.push(item.id)
    if (!parts.some((part) => part.radius >= VISIBLE_RADIUS)) covered.push(item.id)
  }
  if (hidden.length) return { hidden, again: false, covered }

  if (drawing.modern) {
    const crowded = resolveCrowding(plans, merged)
    if (crowded.hidden.length || crowded.again) return crowded
  }

  const regions = plans.flatMap((plan) => regionsOfShape(plan, painted.ink))
  if (drawing.modern) {
    const missed = resolveMisses(regions, merged)
    if (missed.hidden.length || missed.again) return missed
  }
  for (const region of regions) delete region.key

  let inks = items.filter((item) => !item.id)
  inks = inks.map(({ d, w, fill, z, box }) => ({ d, w, fill, z, box }))
  if (drawing.modern) joinInks(inks, regions)
  const slivers = plans.reduce((sum, plan) => sum + plan.slivers.length, 0)
  return { regions, inks, slivers }
}

// Paints all items onto the grid. owner: the `z` of the shape on top of each cell, or -1. ink: 1
// where it is black.
function paint(items, modern) {
  const owner = new Int16Array(CELLS).fill(-1)
  const ink = new Uint8Array(CELLS)
  for (const item of items) {
    if (item.id) {
      fillCells(COARSE, item.rings, (first, end) => {
        owner.fill(item.z, first, end)
        ink.fill(0, first, end)
      })
    } else if (item.fill) {
      fillCells(COARSE, item.rings, (first, end) => ink.fill(1, first, end))
    }
    if (item.w) {
      const reach = item.w / 2 + (modern ? 1 : 0.3)
      strokeCells(COARSE, item.rings, reach, item.d.endsWith('Z'), (cell) => {
        ink[cell] = 1
      })
    }
  }
  return { owner, ink }
}

// The whole hole around a cell that no shape covers, and the item that touches it most.
function describeHole(start, { owner, ink }) {
  const hole = new Set([start])
  const waiting = [start]
  while (waiting.length) {
    for (const cell of neighbors(COARSE, waiting.pop())) {
      if (owner[cell] >= 0 || ink[cell] || hole.has(cell)) continue
      hole.add(cell)
      waiting.push(cell)
    }
  }

  // The hole and one cell more on each side, up to the middle of the lines around it.
  const patch = new Set(hole)
  const votes = new Map() // for each item, how often it occurs within five cells of the hole
  for (const cell of hole) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const column = (cell % COLUMNS) + dx
        const row = Math.floor(cell / COLUMNS) + dy
        if (column < 0 || row < 0 || column >= COLUMNS || row >= COLUMNS) continue
        const near = row * COLUMNS + column
        if (Math.abs(dx) < 2 && Math.abs(dy) < 2) patch.add(near)
        if (owner[near] >= 0) vote(votes, owner[near])
      }
    }
  }
  const contains = (column, row) => patch.has(row * COLUMNS + column)
  const outline = outlineOfCells(COARSE, contains, cellBounds(COARSE, patch))
  return { hole: [xOf(start), yOf(start)], next: winner(votes), patch: parsePath(outline) }
}

const vote = (votes, choice) => votes.set(choice, (votes.get(choice) || 0) + 1)
const winner = (votes) => [...votes].sort((a, b) => b[1] - a[1])[0]?.[0]

// The enclosed parts of each shape, by the shape's `z`. A part has:
//   number     its own, counted through the drawing
//   cells      the cells it covers
//   center     the cell farthest from any edge: the place for its number, at x, y
//   radius     how far that place is from the edge, in units
function findParts({ owner, ink }) {
  const distance = distanceToEdge(owner, ink)
  const partsByItem = new Map()
  const visited = new Uint8Array(CELLS)
  let count = 0
  for (let start = 0; start < CELLS; start++) {
    if (visited[start] || ink[start]) continue
    const cells = []
    const waiting = [start]
    let center = start
    visited[start] = 1
    while (waiting.length) {
      const cell = waiting.pop()
      cells.push(cell)
      if (distance[cell] > distance[center]) center = cell
      for (const next of neighbors(COARSE, cell)) {
        if (visited[next] || ink[next] || owner[next] !== owner[start]) continue
        visited[next] = 1
        waiting.push(next)
      }
    }
    const radius = Math.round((distance[center] - 0.5) * CELL_SIZE)
    const part = { number: count++, cells, center, x: xOf(center), y: yOf(center), radius }
    if (!partsByItem.has(owner[start])) partsByItem.set(owner[start], [])
    partsByItem.get(owner[start]).push(part)
  }
  return partsByItem
}

// How many cells each cell is away from the next line, other shape or edge of the page, found in
// two sweeps.
function distanceToEdge(owner, ink) {
  const distance = new Float32Array(CELLS).fill(1e6)
  const at = (column, row, shape) => {
    if (column < 0 || row < 0 || column >= COLUMNS || row >= COLUMNS) return 0
    const cell = row * COLUMNS + column
    return ink[cell] || owner[cell] !== shape ? 0 : distance[cell]
  }
  // `back` points to the row and column already visited in this sweep.
  const update = (cell, back) => {
    if (ink[cell]) {
      distance[cell] = 0
      return
    }
    const column = cell % COLUMNS
    const row = Math.floor(cell / COLUMNS)
    const shape = owner[cell]
    distance[cell] = Math.min(
      distance[cell],
      at(column + back, row, shape) + 1,
      at(column, row + back, shape) + 1,
      at(column + back, row + back, shape) + 1.41,
      at(column - back, row + back, shape) + 1.41
    )
  }
  for (let cell = 0; cell < CELLS; cell++) update(cell, -1)
  for (let cell = CELLS - 1; cell >= 0; cell--) update(cell, 1)
  return distance
}

// Small spots need elbow room: of two that crowd each other the smaller one goes. A further part of
// a shape is merged into the shape; the only or largest part of a shape is hidden.
function resolveCrowding(plans, merged) {
  const spots = plans.flatMap(({ item, usable }) =>
    usable.map((part, index) => ({ id: item.id, part, isExtraPart: index > 0 }))
  )
  const isLarger = (a, b) => a.radius > b.radius || (a.radius === b.radius && a.number < b.number)
  const hidden = new Set()
  let again = false
  for (const spot of spots) {
    if (spot.part.radius >= 30) continue
    const isCrowded = spots.some(
      (other) =>
        other !== spot &&
        Math.hypot(other.part.x - spot.part.x, other.part.y - spot.part.y) < 24.5 &&
        isLarger(other.part, spot.part)
    )
    if (!isCrowded) continue
    if (spot.isExtraPart) {
      merged.add(partKey(spot.id, spot.part))
      again = true
    } else {
      hidden.add(spot.id)
    }
  }
  return { hidden: [...hidden], again }
}

// The rule the app is tested by: a tap on a number finds its area, and so do seven of eight taps
// around it.
function resolveMisses(regions, merged) {
  const hidden = []
  let again = false
  for (const region of regions) {
    const [x, y, radius] = region.labels[0]
    const reach = Math.max(radius * 0.6, 22) * 0.5
    let hits = 0
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4
      const tapX = x + reach * Math.cos(angle)
      const tapY = y + reach * Math.sin(angle)
      if (Geo.hit({ regions }, tapX, tapY) === region) hits++
    }
    if (hits >= 7 && Geo.hit({ regions }, x, y) === region) continue
    if (region.of) {
      merged.add(region.key)
      again = true
    } else {
      hidden.push(region.id)
    }
  }
  return { hidden, again }
}

// The areas made from one shape: one for its largest part, then the others from top to bottom.
// labels holds the place and radius of the number, `n` the color as a place in the key, `w` the
// width of the outline.
function regionsOfShape({ item, usable, slivers }, ink) {
  const { id, n, d, w, z, box } = item
  const [largest, ...others] = usable
  const label = (part) => [[part.x, part.y, part.radius]]
  const regions = [{ id, n, d, w, z, box, labels: label(largest) }]
  if (!others.length) return regions

  const clipOf = makeClips(usable, slivers, ink)
  others.sort((a, b) => a.y - b.y || a.x - b.x)
  others.forEach((part, index) => {
    regions.push({
      id: `${id}~${index + 2}`,
      of: id,
      n,
      d,
      w,
      z: z + 0.5,
      ...clipOf(part),
      labels: label(part),
      key: partKey(id, part)
    })
  })
  return regions
}

// Divides the page between the usable parts of one shape: they grow over lines and slivers, so that
// each border runs in the middle of a line. Returns a function that gives the `clip` path and `box`
// of a part.
function makeClips(usable, slivers, ink) {
  const nearest = new Int32Array(CELLS).fill(-1) // the number of the part each cell goes to
  let edge = []
  for (const part of usable) {
    for (const cell of part.cells) {
      nearest[cell] = part.number
      edge.push(cell)
    }
  }
  for (let step = 0; edge.length && step < 6; step++) {
    const grown = []
    for (const cell of edge) {
      for (const next of neighbors(COARSE, cell)) {
        if (nearest[next] >= 0) continue
        nearest[next] = nearest[cell]
        grown.push(next)
      }
    }
    edge = grown
  }

  const cellsOfPart = new Map(usable.map((part) => [part.number, [...part.cells]]))
  const sliverCells = new Set(slivers.flatMap((sliver) => sliver.cells))
  for (const sliver of slivers) {
    // A sliver goes to one part as a whole: the one that has grown over most of it, else the
    // largest.
    const votes = new Map()
    for (const cell of sliver.cells) {
      if (nearest[cell] >= 0) vote(votes, nearest[cell])
    }
    const number = winner(votes) ?? usable[0].number
    for (const cell of sliver.cells) {
      cellsOfPart.get(number).push(cell)
      for (const near of [cell, ...cellsAround(cell)]) {
        if (near === cell || ink[near] || sliverCells.has(near)) nearest[near] = number
      }
    }
  }

  return (part) => {
    const bounds = cellBounds(COARSE, cellsOfPart.get(part.number))
    const left = Math.max(0, bounds.left - 6)
    const top = Math.max(0, bounds.top - 6)
    const right = Math.min(COLUMNS - 1, bounds.right + 6)
    const bottom = Math.min(COLUMNS - 1, bounds.bottom + 6)
    const contains = (column, row) => nearest[row * COLUMNS + column] === part.number
    return {
      clip: outlineOfCells(COARSE, contains, { left, top, right, bottom }),
      box: [
        Math.floor(left * CELL_SIZE),
        Math.floor(top * CELL_SIZE),
        Math.ceil((right - left + 1) * CELL_SIZE),
        Math.ceil((bottom - top + 1) * CELL_SIZE)
      ]
    }
  }
}

// The eight cells around one. At the left and right edge of the page some of them are in the next
// row.
function cellsAround(cell) {
  const around = []
  for (const dy of [-COLUMNS, 0, COLUMNS]) {
    for (const dx of [-1, 0, 1]) {
      const near = cell + dy + dx
      if (near !== cell && near >= 0 && near < CELLS) around.push(near)
    }
  }
  return around
}

// Ink lines drawn one after the other are painted as one where that takes a smaller bitmap: same
// line, no area between.
function joinInks(inks, regions) {
  const area = ([, , width, height]) => width * height
  let i = 1
  while (i < inks.length) {
    const first = inks[i - 1]
    const second = inks[i]
    const box = unionOfBoxes(first.box, second.box)
    const canJoin =
      first.w === second.w &&
      first.fill === second.fill &&
      !regions.some((region) => region.z > first.z && region.z < second.z) &&
      area(box) <= area(first.box) + area(second.box) + 9000
    if (canJoin) {
      first.d += ' ' + second.d
      first.box = box
      first.z = second.z
      inks.splice(i, 1)
    } else {
      i++
    }
  }
}

function unionOfBoxes(a, b) {
  const left = Math.min(a[0], b[0])
  const top = Math.min(a[1], b[1])
  const right = Math.max(a[0] + a[2], b[0] + b[2])
  const bottom = Math.max(a[1] + a[3], b[1] + b[3])
  return [left, top, right - left, bottom - top]
}
