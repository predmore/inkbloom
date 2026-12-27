import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
const G = load('Geo.js'), A = load('Art.js'), L = load('Logic.js')
const hits = (art, x, y) => { const h = G.hit(art, x, y); return h && h.id }

test('24 drawings with unique ids and titles on six named pages, the first four where they were', () => {
  assert.equal(A.DRAWINGS.length, 24)
  assert.equal(new Set(A.DRAWINGS.map(d => d.id)).size, 24)
  assert.equal(new Set(A.DRAWINGS.map(d => d.title)).size, 24)
  assert.equal(A.PAGES.length, 6); assert.equal(new Set(A.PAGES).size, 6)
  assert.equal(A.DRAWINGS.slice(0, 4).map(d => d.id).join(), 'lighthouse,fox,koi,mandala')
})
test('easy and intricate drawings are mixed', () => {
  const n = A.DRAWINGS.map(d => d.regions.length)
  assert.ok(n.filter(x => x <= 70).length >= 6, n.join()); assert.ok(n.filter(x => x >= 100).length >= 6, n.join())
})
test('no drawing is another one again: no shape is shared between drawings', () => {
  const seen = new Map()
  for (const a of A.DRAWINGS) for (const r of a.regions) if (!r.of && r.box[2] < 1400) {
    assert.ok(!seen.has(r.d) || seen.get(r.d) === a.id, `${a.id}/${r.id} is also in ${seen.get(r.d)}`); seen.set(r.d, a.id)
  }
})
test('1.0.1 progress: every old area keeps its id and number, and a finished picture stays finished', () => {
  const old = JSON.parse(fs.readFileSync(new URL('regions-1.0.1.json', import.meta.url)))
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
for (const art of A.DRAWINGS) {
  test(`${art.id}: regions are well formed and the number key is fully used`, () => {
    assert.ok(art.title)
    const regions = art.regions
    assert.ok(regions.length >= 20, 'regions: ' + regions.length)
    assert.equal(new Set(regions.map(r => r.id)).size, regions.length)
    assert.ok(art.key.length <= 9)
    for (const c of art.key) assert.ok(L.colour(c), c)
    const used = new Set(regions.map(r => r.n))
    for (let n = 1; n <= art.key.length; n++) assert.ok(used.has(n), 'unused number ' + n)
    for (const n of used) assert.ok(n >= 1 && n <= art.key.length)
  })
  test(`${art.id}: every region has a finger-sized visible spot, and a tap there hits it`, () => {
    for (const r of art.regions) {
      assert.equal(r.labels.length, 1, r.id)
      const [x, y, rad] = r.labels[0], reach = Math.max(rad * .6, 22)   // small areas also catch taps close by
      assert.ok(rad >= 11, `${r.id}: inner radius ${rad}`)
      assert.equal(hits(art, x, y), r.id)
      if (rad < 30) assert.ok(!art.regions.some(q => q !== r && Math.hypot(q.labels[0][0] - x, q.labels[0][1] - y) < 24), r.id + ' is crowded')
      const near = [...Array(8).keys()].filter(i => hits(art, x + reach * .5 * Math.cos(i * Math.PI / 4), y + reach * .5 * Math.sin(i * Math.PI / 4)) === r.id)
      assert.ok(near.length >= 7, `${r.id}: only ${near.length} of 8 taps near its number`)
    }
  })
  test(`${art.id}: no dead spots, nothing outside the picture`, () => {
    for (let x = 5; x < 1500; x += 30) for (let y = 5; y < 1500; y += 30) assert.ok(hits(art, x, y), `${x},${y}`)
    assert.equal(G.hit(art, -5, 10), null); assert.equal(G.hit(art, 10, 1505), null)
  })
  test(`${art.id}: the per-region bitmaps stay small`, () => {
    const px = [...art.regions, ...art.inks].reduce((s, r) => s + r.box[2] * r.box[3], 0)
    assert.ok(px <= 9 * 1500 * 1500, (px / 2250000).toFixed(1) + ' pictures')
  })
}
