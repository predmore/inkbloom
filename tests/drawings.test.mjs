// The same checks for every single drawing. ART_SHARD=2/8 takes every eighth one, to run in parts side by side.
import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
import { C, art as read } from './art.mjs'
const G = load('Geo.js'), L = load('Logic.js')
const hits = (art, x, y) => { const h = G.hit(art, x, y); return h && h.id }
const [part, parts] = (process.env.ART_SHARD || '1/1').split('/').map(Number)
for (const { id, title } of C.DRAWINGS.filter((_, i) => i % parts === part - 1)) {
  const art = { ...read(id), title }
  test(`${art.id}: regions are well formed and the number key is fully used`, () => {
    assert.ok(art.title)
    const regions = art.regions
    assert.ok(regions.length >= 20 && regions.length <= 220, 'regions: ' + regions.length)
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
