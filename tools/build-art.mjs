// Builds the drawings. Reads art/index.mjs and the files it imports. Writes
//   build/art/<id>.ini   one file for each drawing: its areas, lines and numbers as path texts
//   build/art.json       a report on each drawing, and a stamp that shows whether it has changed
//   ui/Catalog.js        the index of all drawings for the app
//
// Usage:
//   node tools/build-art.mjs              all drawings that changed since the last time
//   node tools/build-art.mjs wolf birds   only these drawings or categories, for a quick look
//
// Environment:
//   ART_JOBS=8       the number of worker threads
//   ART_LOG=1        prints a line about each drawing
//   DRAFT=wildlife   only that file of art/scenes, into build/draft/wildlife (see tools/draft.sh)
//
// The work is done by the modules in tools/art, from the outside in:
//   library.mjs    which drawings there are, and where results go
//   worker.mjs     the thread that builds one drawing after the other
//   drawing.mjs    builds one drawing and makes the text of its file
//   regions.mjs    divides a drawing into the areas a finger can color
//   gaps.mjs       finds small gaps between lines, to be closed
//   paths.mjs      turns a shape into a short path text
//   grid.mjs       paints shapes onto a grid of cells, and turns cells into an outline
//   simplify.mjs   leaves out points that a line does not need
//   catalog.mjs    makes the text of ui/Catalog.js
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import { Worker } from 'node:worker_threads'
import { CATEGORIES, COLLECTIONS, DRAFT, OUT, repoFile } from './art/library.mjs'
import { catalogText } from './art/catalog.mjs'

const REPORT_FILE = repoFile(`${OUT}/art.json`)
const artFile = (id) => repoFile(`${OUT}/art/${id}.ini`)

const startTime = Date.now()
const drawings = CATEGORIES.flatMap((category) => category.drawings)
requireUniqueIds()

const selected = selectDrawings(process.argv.slice(2))
const stamps = makeStamps()
const reports = readReports()
const changed = selected.filter(
  ({ id }) => reports[id]?.stamp !== stamps.get(id) || !fs.existsSync(artFile(id))
)

fs.mkdirSync(repoFile(`${OUT}/art`), { recursive: true })
if (DRAFT) writeDraftTitles()

const jobs = Math.min(changed.length, Number(process.env.ART_JOBS) || defaultJobs())
const errors = await buildInParallel(changed, jobs)
fs.writeFileSync(REPORT_FILE, JSON.stringify(reports))
if (process.env.ART_LOG || process.argv.length > 2) selected.forEach(printReport)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else if (!DRAFT && drawings.every(({ id }) => Number.isInteger(reports[id]?.areas))) {
  removeOldFiles()
  const areasOf = (id) => reports[id].areas
  fs.writeFileSync(repoFile('ui/Catalog.js'), catalogText(CATEGORIES, COLLECTIONS, areasOf))
}

const seconds = ((Date.now() - startTime) / 1000).toFixed(1)
const count = `${changed.length} of ${drawings.length} drawings`
console.log(`art: ${count} built in ${seconds} s with ${jobs} workers`)

function requireUniqueIds() {
  const ids = drawings.map(({ id }) => id)
  const repeated = ids.filter((id, index) => ids.indexOf(id) !== index)
  if (repeated.length) throw Error(`two drawings: ${repeated}`)
}

// The drawings with one of these names, or in a category with one of them. Without names: all.
function selectDrawings(names) {
  if (!names.length) return drawings
  return CATEGORIES.flatMap((category) =>
    category.drawings.filter(({ id }) => names.includes(id) || names.includes(category.id))
  )
}

// A stamp for each drawing. It changes with the drawing and with the code that builds it.
function makeStamps() {
  const modules = fs.readdirSync(repoFile('tools/art')).sort()
  const files = ['tools/build-art.mjs', ...modules.map((name) => `tools/art/${name}`), 'ui/Geo.js']
  const code = files.map((file) => fs.readFileSync(repoFile(file), 'utf8')).join('')
  const stampOf = ({ id, key, modern, items }) => {
    const content = JSON.stringify([id, key, !!modern, items])
    return crypto.createHash('sha1').update(code).update(content).digest('hex')
  }
  return new Map(drawings.map((drawing) => [drawing.id, stampOf(drawing)]))
}

function readReports() {
  try {
    return JSON.parse(fs.readFileSync(REPORT_FILE))
  } catch {
    return {} // the first build
  }
}

function writeDraftTitles() {
  const titles = Object.fromEntries(drawings.map(({ id, title }) => [id, title]))
  fs.writeFileSync(repoFile(`${OUT}/titles.json`), JSON.stringify(titles))
}

function defaultJobs() {
  return Math.min(24, os.availableParallelism())
}

// Gives the drawings to worker threads, one at a time to each, and collects their reports. Returns
// the errors.
async function buildInParallel(list, jobs) {
  const waiting = list.map(({ id }) => id)
  const errors = []
  const runWorker = () =>
    new Promise((resolve, reject) => {
      const worker = new Worker(new URL('art/worker.mjs', import.meta.url))
      const buildNext = () => {
        if (waiting.length) worker.postMessage(waiting.shift())
        else resolve(worker.terminate())
      }
      worker.on('message', ({ id, report, error }) => {
        if (error) errors.push(error)
        else reports[id] = { stamp: stamps.get(id), ...report }
        buildNext()
      })
      worker.on('error', reject)
      buildNext()
    })
  await Promise.all(Array.from({ length: jobs }, runWorker))
  return errors
}

function printReport({ id }) {
  const report = reports[id]
  if (!report) return
  const { areas, dropped, bitmapPages } = report
  let text = `${id}: ${areas}`
  if (dropped.length) text += ` left out ${dropped.join(' ')}`
  if (areas < 20 || areas > 220) text += '  !! 20 to 220 areas are allowed'
  if (bitmapPages > 9) text += `  !! ${bitmapPages.toFixed(1)} pictures of bitmaps, at most 9`
  console.log(text)
}

// Removes the files of drawings that are no longer in the library.
function removeOldFiles() {
  const current = new Set(drawings.map(({ id }) => `${id}.ini`))
  for (const name of fs.readdirSync(repoFile('build/art'))) {
    if (!current.has(name)) fs.unlinkSync(repoFile(`build/art/${name}`))
  }
}
