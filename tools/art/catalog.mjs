// The text of ui/Catalog.js: the light index of all drawings that the app keeps in memory.

const LEVELS = ['Easy', 'Medium', 'Intricate']

function levelOf(areas) {
  if (areas < 80) return 0
  if (areas < 120) return 1
  return 2
}

// areasOf(id) gives the number of areas of a drawing.
export function catalogText(categories, collections, areasOf) {
  checkReferences(categories, collections)
  const cards = categories.map(({ id, title, cover }) => ({ id, title, cover }))
  const rows = categories.flatMap((category, index) =>
    category.drawings.map(({ id, title }) => {
      const areas = areasOf(id)
      return [id, title, index, areas, levelOf(areas)]
    })
  )
  return `.pragma library
// Made by tools/build-art.mjs from art/. Do not edit. A drawing: [id, title, category, areas, level]
var LEVELS = ${JSON.stringify(LEVELS)}
var CATEGORIES = ${listText(cards)}
var COLLECTIONS = ${listText(collections)}
var ROWS = ${listText(rows)}
var DRAWINGS = ROWS.map(function (r) { return { id: r[0], title: r[1], category: r[2], areas: r[3], level: r[4] } })
var byId = {}
DRAWINGS.forEach(function (d) { byId[d.id] = d })
`
}

// A list as JSON with one entry on each line.
const listText = (list) => `[\n${list.map((entry) => JSON.stringify(entry)).join(',\n')}\n]`

function checkReferences(categories, collections) {
  const known = new Set()
  for (const category of categories) {
    for (const { id } of category.drawings) known.add(id)
    const [cover] = category.cover
    if (!category.drawings.some(({ id }) => id === cover)) throw Error(`cover of ${category.id}`)
  }
  for (const collection of collections) {
    for (const id of collection.ids) {
      if (!known.has(id)) throw Error(`collection ${collection.id}: no drawing ${id}`)
    }
  }
}
