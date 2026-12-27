// The finished drawings, read as the app reads them.
import fs from 'node:fs'
import crypto from 'node:crypto'
import { load } from './load.mjs'
export const C = load('Catalog.js')
const G = load('Geo.js')
export const art = id => G.unpack(JSON.parse(JSON.parse(fs.readFileSync(new URL(`../build/art/${id}.ini`, import.meta.url), 'utf8').split('\nt=')[1])))
export const all = () => C.DRAWINGS.map(d => ({ ...art(d.id), title: d.title }))
// What a save depends on: the ids of the areas and their colors.
export const areasOf = a => crypto.createHash('sha1').update(a.regions.map(r => r.id + '=' + a.key[r.n - 1]).sort().join()).digest('hex').slice(0, 12)
// node tests/art.mjs lock    writes tests/areas.json; only for drawings that were never released
if (process.argv[2] === 'lock') fs.writeFileSync(new URL('areas.json', import.meta.url), JSON.stringify(Object.fromEntries(all().map(a => [a.id, areasOf(a)])), null, 0).replace(/,/g, ',\n') + '\n')
