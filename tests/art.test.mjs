import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
import { all, areasOf, C } from './art.mjs'
const DRAWINGS = all(), G = load('Geo.js'), L = load('Logic.js'), A = { DRAWINGS }
const hits = (art, x, y) => { const h = G.hit(art, x, y); return h && h.id }
const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)))

test('more than 520 drawings in 20 categories, each with its own id and title', () => {
  assert.ok(C.DRAWINGS.length >= 520, String(C.DRAWINGS.length)); assert.equal(C.CATEGORIES.length, 20)
  for (const k of ['id', 'title']) assert.equal(new Set(C.DRAWINGS.map(d => d[k].toLowerCase())).size, C.DRAWINGS.length)
  for (const d of C.DRAWINGS) { assert.match(d.id, /^[a-z0-9]+$/); assert.ok(d.title.length <= 25, d.title) }
  C.CATEGORIES.forEach((c, i) => {
    const mine = C.DRAWINGS.filter(d => d.category === i); assert.ok(mine.length >= 24 && mine.length <= 32, `${c.title}: ${mine.length}`)
    assert.ok(mine.some(d => d.id === c.cover[0]), 'the cover of ' + c.title)
    assert.ok(new Set(mine.map(d => d.level)).size >= 2, c.title + ' has one level only')
  })
})
test('the catalog tells the areas and the level of every drawing', () => {
  C.DRAWINGS.forEach((d, i) => { assert.equal(d.areas, DRAWINGS[i].regions.length, d.id); assert.equal(d.level, d.areas < 55 ? 0 : d.areas < 95 ? 1 : 2) })
  for (const l of [0, 1, 2]) assert.ok(C.DRAWINGS.filter(d => d.level === l).length >= 60, C.LEVELS[l])
})
test('the picks: eight sets of different drawings that exist', () => {
  assert.equal(C.COLLECTIONS.length, 8)
  for (const c of C.COLLECTIONS) { assert.ok(c.ids.length >= 10); assert.equal(new Set(c.ids).size, c.ids.length); for (const i of c.ids) assert.ok(C.byId[i], i) }
})
test('no drawing is another one again: at most a third of its shapes occur in any other one', () => {
  // A shape is its outline whatever its place and size: the control points about their middle, by their spread.
  // Mirrored counts as the same. Circles, boxes and other plain shapes are everywhere and do not count.
  const sign = d => {
    const v = d.split(' ').filter(t => /[0-9]/.test(t)).map(Number), n = v.length / 2; if (n < 9) return null
    let x = 0, y = 0; for (let i = 0; i < n; i++) { x += v[2 * i] / n; y += v[2 * i + 1] / n }
    const r = Math.sqrt(v.reduce((s, q, i) => s + (q - (i % 2 ? y : x)) ** 2, 0) / n); if (r < 12) return null
    const out = f => Array.from({ length: n }, (_, i) => `${Math.round(f * (v[2 * i] - x) / r * 12)},${Math.round((v[2 * i + 1] - y) / r * 12)}`).join(' ')
    const round = Array.from({ length: n }, (_, i) => Math.hypot(v[2 * i] - x, v[2 * i + 1] - y) / r); if (Math.max(...round) - Math.min(...round) < .5 && n <= 13) return null
    return [out(1), out(-1)].sort()[0]
  }
  const sets = DRAWINGS.map(a => new Set(a.regions.filter(r => !r.of).map(r => sign(r.d)).filter(Boolean)))
  const where = new Map(); sets.forEach((s, i) => { for (const k of s) where.has(k) ? where.get(k).push(i) : where.set(k, [i]) })
  let worst = [0]; sets.forEach((s, i) => {
    const with_ = new Map(); for (const k of s) for (const j of where.get(k)) if (j !== i) with_.set(j, (with_.get(j) || 0) + 1)
    for (const [j, n] of with_) { const part = n / DRAWINGS[i].regions.length; if (part > worst[0]) worst = [part, DRAWINGS[i].id, DRAWINGS[j].id] }
  })
  assert.ok(worst[0] <= 1 / 3, worst.join(' ')); console.log('# most shapes shared: ' + worst.map(w => typeof w === 'number' ? (100 * w).toFixed(0) + '%' : w).join(' '))
})
test('no black patches: filled ink is only what a drawing draws in black itself, and small', () => {
  for (const a of DRAWINGS) for (const i of a.inks) if (i.fill && !i.w) assert.fail(`${a.id}: a patch at ${i.box}`)
})
test('the 24 drawings of 1.2.3 keep every area, its color and the spot of its number', () => {
  const was = read('regions-1.2.3.json'); assert.equal(Object.keys(was).length, 24)
  for (const [id, areas] of Object.entries(was)) {
    const a = DRAWINGS.find(d => d.id === id); assert.ok(a, id)
    assert.deepEqual(Object.fromEntries(a.regions.map(r => [r.id, [a.key[r.n - 1], ...r.labels[0]]])), areas, id)
  }
})
test('released drawings never change their areas: saves refer to them', () => {
  const was = read('areas-1.3.0.json')
  for (const [id, sum] of Object.entries(was)) { const a = DRAWINGS.find(d => d.id === id); assert.ok(a, id + ' is gone'); assert.equal(areasOf(a), sum, id + ': its areas or colors changed') }
})
test('1.0.1 progress: every old area keeps its id and number, and a finished picture stays finished', () => {
  const old = read('regions-1.0.1.json')
  for (const [id, was] of Object.entries(old)) {
    const art = A.DRAWINGS.find(d => d.id === id)
    for (const [rid, color] of Object.entries(was)) assert.equal(art.key[L.region(art, rid).n - 1], color, id + '/' + rid)
    for (const mode of ['numbers', 'free']) {
      const ids = Object.keys(was), step = r => [[r, '', was[r]]]
      const s = L.parse(art, mode, JSON.stringify({ v: 2, fills: was, undo: ids.map(step), redo: [] }))
      assert.ok(L.done(art, s), id)
      let u = s; for (const _ of ids) u = L.undo(u)
      assert.equal(L.count(art, u), 0); assert.equal(u.undo.length, 0)
      const now = L.parse(art, mode, L.text(L.tap(art, mode, s, ids[0], '').state))   // a new save is not migrated again
      assert.equal(L.count(art, now), art.regions.length - 1)
    }
  }
})
test('Harbor Light panes: separate taps and legacy save migration', () => {
  const d = A.DRAWINGS.find(x => x.id === 'lighthouse')
  const ids = [450,515,580].map(x => hits(d,x,260))
  assert.deepEqual(ids,['lamp-left','lamp','lamp-right'])
  for (const mode of ['numbers','free']) {
    let s = L.fresh()
    for (const id of ids) s = L.tap(d,mode,s,id,'yellow').state
    assert.equal(Object.keys(s.fills).length,3)
    const partial = L.parse(d,mode,L.text(L.undo(s)))
    assert.equal(Object.keys(partial.fills).length,2)
    const old = L.parse(d,mode,JSON.stringify({v:1,fills:{lamp:'yellow'},undo:[[['lamp','','yellow']]]}))
    assert.equal(Object.keys(old.fills).length,3)
    assert.equal(Object.keys(L.undo(old).fills).length,0)
  }
})
