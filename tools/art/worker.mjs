// A worker thread of tools/build-art.mjs. Receives the id of a drawing, builds it, writes
// build/art/<id>.ini and answers { id, report } or { id, error }.
import fs from 'node:fs'
import { parentPort } from 'node:worker_threads'
import { CATEGORIES, OUT, repoFile } from './library.mjs'
import { PAGE } from './grid.mjs'
import { buildDrawing, toFile } from './drawing.mjs'

const drawings = new Map()
for (const category of CATEGORIES) {
  for (const drawing of category.drawings) drawings.set(drawing.id, drawing)
}

function buildAndWrite(id) {
  const { art, dropped, missed, slivers } = buildDrawing(drawings.get(id))
  fs.writeFileSync(repoFile(`${OUT}/art/${id}.ini`), toFile(art))
  const boxes = [...art.regions, ...art.inks].map((item) => item.box)
  const pixels = boxes.reduce((sum, [, , width, height]) => sum + width * height, 0)
  return {
    areas: art.regions.length,
    dropped,
    missed,
    slivers,
    bitmapPages: pixels / PAGE / PAGE, // how many times the page all bitmaps together would cover
    smallestRadius: Math.min(...art.regions.map((region) => region.labels[0][2]))
  }
}

function describeError(id, error) {
  if (error.message.includes(id)) return error.message
  return `${id}: ${error.stack.split('\n').slice(0, 3).join(' ')}`
}

parentPort.on('message', (id) => {
  try {
    parentPort.postMessage({ id, report: buildAndWrite(id) })
  } catch (error) {
    parentPort.postMessage({ id, error: describeError(id, error) })
  }
})
