// Builds one drawing: from the shapes its author wrote to the areas, lines and numbers the app
// shows.
import { Geo, measure, dropStillCurves } from './paths.mjs'
import { findRegions } from './regions.mjs'
import { findGaps } from './gaps.mjs'

const MAX_ROUNDS = 40

// Returns what the app needs, and what the report of the build says about it:
//   art      { id, key, regions, inks }: the colors in use, the areas, the lines (see regions.mjs)
//   dropped  the ids of the shapes that were left out
//   missed   those of them that could be seen, as [id, x, y] with the middle of the shape
//   slivers  how many parts were too small to be an area of their own
//
// Dividing a drawing can show that something must change first: a hole to close, a hidden shape to
// leave out, a gap between two lines to close. Each round makes one such change and starts again,
// until a round finds nothing to do.
//
// A drawing made with scene() of art/kit.mjs is `modern` and may be changed like this. Any other
// must be right as it is.
export function buildDrawing(drawing) {
  requireUniqueIds(drawing)
  let items = drawing.items.map((item, index) => measure(drawing.id, item, index))
  if (drawing.modern) items = items.filter(({ box }) => box[2] > 0 && box[3] > 0)
  const merged = new Set()
  const dropped = []
  const missed = []

  for (let round = 0; ; round++) {
    const stacked = items.map((item, z) => ({ ...item, z }))
    const found = findRegions(drawing, stacked, merged)

    if (found.hole) {
      const next = items[found.next]
      if (!next || round > MAX_ROUNDS) throw Error(`${drawing.id}: a hole at ${found.hole}`)
      const patched = { ...next, shape: [...next.shape, ...found.patch] }
      const remeasured = measure(drawing.id, patched, found.next)
      items = items.map((item) => (item === next ? remeasured : item))
      continue
    }

    if (found.again || found.hidden?.length) {
      if (!drawing.modern) throw Error(`${drawing.id}: hidden or too small: ${found.hidden}`)
      if (round > MAX_ROUNDS) throw Error(`${drawing.id}: does not settle`)
      dropped.push(...found.hidden)
      for (const { id, box } of items) {
        if (!found.hidden.includes(id) || found.covered?.includes(id)) continue
        missed.push([id, Math.round(box[0] + box[2] / 2), Math.round(box[1] + box[3] / 2)])
      }
      // `around` names the shape that a heavy contour belongs to; the contour goes with it.
      items = items.filter((item) => !found.hidden.includes(item.id || item.around))
      continue
    }

    const gaps = drawing.modern && round < MAX_ROUNDS ? findGaps(items, found.regions) : []
    if (gaps.length) {
      const dots = gaps.map((gap) => measure(drawing.id, dotShape(gap), items.length))
      items = [...items, ...dots]
      continue
    }

    const { regions, inks, slivers } = found
    const key = removeUnusedColors(drawing.key, regions)
    return { art: { id: drawing.id, key, regions, inks }, dropped, missed, slivers }
  }
}

function requireUniqueIds(drawing) {
  const seen = new Set()
  for (const { id } of drawing.items) {
    if (id && seen.has(id)) throw Error(`${drawing.id}: two areas ${id}`)
    seen.add(id)
  }
}

// A line one unit long with round ends: a dot as wide as the line.
const dotShape = ([x, y, width]) => ({
  shape: [
    ['M', x, y],
    ['L', x + 1, y]
  ],
  w: width,
  fill: false
})

// Returns the colors that some area still uses, and corrects the areas' numbers, which count from
// 1.
function removeUnusedColors(key, regions) {
  const used = key.filter((color, index) => regions.some((region) => region.n === index + 1))
  for (const region of regions) region.n = used.indexOf(key[region.n - 1]) + 1
  return used
}

// The text of a drawing's file. It is an .ini file because the app reads it with Qt's Settings: the
// one value `t` is a string that holds JSON.
export function toFile(art) {
  for (const item of [...art.regions, ...art.inks]) {
    item.d = dropStillCurves(item.d)
    if (item.clip) item.clip = dropStillCurves(item.clip)
  }
  const packed = JSON.stringify(shareOutlines(art))
  const unpacked = Geo.unpack(JSON.parse(packed))
  if (JSON.stringify(unpacked) !== JSON.stringify(art)) {
    throw Error(`${art.id}: does not come back from its file`)
  }
  return `[a]\nt=${JSON.stringify(packed)}\n`
}

// Writes each outline only once, to keep the files small: the parts of a shape share its outline,
// and a heavy contour is made of the outlines it goes around. A path that repeats others becomes a
// list of texts and of numbers, where a number is the place of the region with that outline.
// unpack() in ui/Geo.js puts the path together again.
function shareOutlines(art) {
  const firstUse = new Map() // from an outline to the first region that has it
  art.regions.forEach((region, index) => {
    if (!firstUse.has(region.d)) firstUse.set(region.d, index)
  })
  const findOutline = outlineFinder([...firstUse.keys()])

  const regions = art.regions.map((region, index) => {
    const first = firstUse.get(region.d)
    return first === index ? region : { ...region, d: [first] }
  })
  const inks = art.inks.map((ink) => ({ ...ink, d: withReferences(ink.d, findOutline, firstUse) }))
  return { ...art, regions, inks }
}

// Returns a function that finds the longest of the outlines that a path has at a certain position,
// if any.
function outlineFinder(outlines) {
  const PREFIX = 24 // only outlines with the same first characters are compared in full
  const byPrefix = new Map()
  for (const outline of outlines) {
    const prefix = outline.slice(0, PREFIX)
    if (!byPrefix.has(prefix)) byPrefix.set(prefix, [])
    byPrefix.get(prefix).push(outline)
  }
  return (path, at) => {
    const candidates = byPrefix.get(path.slice(at, at + PREFIX)) || []
    const matches = candidates.filter((outline) => {
      const end = at + outline.length
      return path.startsWith(outline, at) && (end === path.length || path[end] === ' ')
    })
    return matches.sort((a, b) => b.length - a.length)[0]
  }
}

function withReferences(path, findOutline, firstUse) {
  const pieces = []
  let at = 0
  while (at < path.length) {
    const outline = findOutline(path, at)
    if (outline) {
      pieces.push(firstUse.get(outline))
      at += outline.length + 1
      continue
    }
    // No known outline starts here: keep the text up to the next part of the path.
    const nextPart = path.indexOf(' M ', at)
    const end = nextPart < 0 ? path.length : nextPart
    const text = path.slice(at, end)
    if (typeof pieces.at(-1) === 'string') pieces[pieces.length - 1] += ' ' + text
    else pieces.push(text)
    at = end + 1
  }
  const isPlainText = pieces.length === 1 && typeof pieces[0] === 'string'
  return isPlainText ? path : pieces
}
