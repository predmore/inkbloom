// The outline of one shape, on its way from a drawing to a path text such as "M 0 0 L 10 0 L 10 10
// Z".
//
// In a drawing a shape is a list of commands: ['M', x, y], ['L', x, y], ['C', x1, y1, x2, y2, x,
// y], ['Z']. A "part" of it is what lies between one 'M' and the next.
import { load } from '../../tests/load.mjs'
import { PAGE } from './grid.mjs'
import { keptBetween, distanceToSegment } from './simplify.mjs'

// The geometry functions of the app itself, so that the build measures a path exactly as the app
// will.
export const Geo = load('Geo.js')

const clampToPage = (value) => Math.max(0, Math.min(PAGE, value))

function boundsOf(points) {
  const bounds = { left: PAGE, top: PAGE, right: 0, bottom: 0 }
  for (const [x, y] of points) {
    bounds.left = Math.min(bounds.left, x)
    bounds.top = Math.min(bounds.top, y)
    bounds.right = Math.max(bounds.right, x)
    bounds.bottom = Math.max(bounds.bottom, y)
  }
  return bounds
}

// Checks an item of a drawing and adds what the following steps need:
//   d      its path text, in whole units
//   rings  the same outline as polygons
//   box    [x, y, width, height] of what it paints, line included, cut off at the page
export function measure(drawingId, item, index) {
  const name = `${drawingId}/${item.id ?? 'ink ' + index}`
  if (item.id && !(item.n >= 1)) throw Error(`${name}: color not in the key`)
  const margin = item.w / 2 + 2
  const d = toText(simplifyShape(item.shape, margin))
  if (/NaN|undefined|Infinity/.test(d)) throw Error(`${name}: broken shape`)
  if (item.id && !d.endsWith('Z')) throw Error(`${name}: an open area`)

  const rings = Geo.rings(d)
  const bounds = boundsOf(rings.flat())
  const left = Math.floor(clampToPage(bounds.left - margin))
  const top = Math.floor(clampToPage(bounds.top - margin))
  const right = Math.ceil(clampToPage(bounds.right + margin))
  const bottom = Math.ceil(clampToPage(bounds.bottom + margin))
  return { ...item, d, rings, box: [left, top, right - left, bottom - top] }
}

const roundNumber = (value) => (typeof value === 'number' ? Math.round(value) : value)
const toText = (commands) => commands.map((c) => c.map(roundNumber).join(' ')).join(' ')

// The commands of a path text again, the reverse of toText.
export function parsePath(text) {
  const words = text.split(' ')
  const commands = []
  let at = 0
  while (at < words.length) {
    const letter = words[at]
    const numbers = { M: 2, L: 2, C: 6, Z: 0 }[letter]
    commands.push([letter, ...words.slice(at + 1, at + 1 + numbers).map(Number)])
    at += 1 + numbers
  }
  return commands
}

// The same shape in fewer commands: parts that lie wholly outside the page or occur twice are left
// out, and straight runs lose the points they do not need. (Shapes cut with within() of art/kit.mjs
// have many short straight pieces.)
function simplifyShape(shape, margin) {
  const parts = splitParts(shape)
  const seen = new Set()
  const result = []
  for (const part of parts) {
    if (parts.length > 1 && isOffPage(part, margin)) continue
    const commands = simplifyLines(part)
    const text = toText(commands)
    if (seen.has(text)) continue
    seen.add(text)
    result.push(...commands)
  }
  return result.length ? result : shape
}

function splitParts(shape) {
  const parts = []
  for (const command of shape) {
    if (command[0] === 'M' || !parts.length) parts.push([])
    parts.at(-1).push(command)
  }
  return parts
}

function isOffPage(part, margin) {
  const points = []
  for (const [, ...numbers] of part) {
    for (let i = 0; i < numbers.length; i += 2) points.push([numbers[i], numbers[i + 1]])
  }
  const { left, top, right, bottom } = boundsOf(points)
  return right < -margin || bottom < -margin || left > PAGE + margin || top > PAGE + margin
}

function simplifyLines(part) {
  const result = []
  let run = [] // the points of the straight pieces being collected, with the point they start from

  const finishRun = () => {
    if (run.length > 1) {
      const last = run.length - 1
      const kept = [...keptBetween(run, 0, last, 0.7, distanceToSegment), last]
      for (const index of kept) result.push(['L', ...run[index]])
    }
    run = []
  }

  for (const command of part) {
    if (command[0] === 'L') {
      if (!run.length) run.push(result.at(-1).slice(-2))
      run.push(command.slice(1))
    } else {
      finishRun()
      result.push(command)
    }
  }
  finishRun()
  return result
}

// Leaves out curves that end where they began, which come from joining outlines: "x y C a b c d x
// y" becomes "x y". The app's canvas draws nothing for them when told command by command, but a
// speck when it reads the path as text.
export function dropStillCurves(d) {
  const point = String.raw`(?<!\S)(\S+ \S+)`
  const curvesBackToIt = String.raw`(?: C \S+ \S+ \S+ \S+ \1(?= |$))+`
  return d.replace(new RegExp(point + curvesBackToIt, 'g'), '$1')
}
