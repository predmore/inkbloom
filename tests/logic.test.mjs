import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
const L = load('Logic.js')
const eq = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b)

const art = { id: 'toy', key: ['red', 'sky'], regions: [{ id: 'a', n: 1 }, { id: 'b', n: 2 }, { id: 'c', n: 1 }] }

test('free mode fills, recolours and erases any region', () => {
  let s = L.fresh()
  let r = L.tap(art, 'free', s, 'a', 'sky'); assert.equal(r.kind, 'filled'); s = r.state
  eq(s.fills, { a: 'sky' })
  s = L.tap(art, 'free', s, 'a', 'red').state; eq(s.fills, { a: 'red' })
  r = L.tap(art, 'free', s, 'a', ''); assert.equal(r.kind, 'erased'); eq(r.state.fills, {})
})
test('a tap that changes nothing adds no undo step', () => {
  const s = L.tap(art, 'free', L.fresh(), 'a', 'red').state
  const r = L.tap(art, 'free', s, 'a', 'red')
  assert.equal(r.kind, 'same'); assert.equal(r.state, s)
  assert.equal(L.tap(art, 'free', L.fresh(), 'a', '').kind, 'same')
})
test('number mode accepts only the matching colour', () => {
  const s = L.fresh()
  const bad = L.tap(art, 'numbers', s, 'a', 'sky')
  assert.equal(bad.kind, 'mismatch'); assert.equal(bad.n, 1); assert.equal(bad.state, s)
  const good = L.tap(art, 'numbers', s, 'a', 'red')
  assert.equal(good.kind, 'filled'); eq(good.state.fills, { a: 'red' })
  assert.equal(L.tap(art, 'numbers', good.state, 'a', 'sky').kind, 'mismatch')
  assert.equal(L.tap(art, 'numbers', good.state, 'a', '').kind, 'erased')
})
test('number mode counts what is left per colour and knows when it is done', () => {
  let s = L.fresh()
  assert.equal(L.left(art, s, 1), 2); assert.equal(L.left(art, s, 2), 1)
  for (const [r, c] of [['a', 'red'], ['b', 'sky']]) s = L.tap(art, 'numbers', s, r, c).state
  assert.equal(L.left(art, s, 1), 1); assert.equal(L.count(art, s), 2); assert.equal(L.done(art, s), false)
  assert.equal(L.done(art, L.tap(art, 'numbers', s, 'c', 'red').state), true)
})
test('undo and redo walk the history; a new fill drops redo', () => {
  let s = L.fresh()
  s = L.tap(art, 'free', s, 'a', 'red').state
  s = L.tap(art, 'free', s, 'a', 'sky').state
  s = L.undo(s); eq(s.fills, { a: 'red' })
  s = L.undo(s); eq(s.fills, {})
  assert.equal(L.undo(s), s)
  s = L.redo(s); eq(s.fills, { a: 'red' })
  s = L.tap(art, 'free', s, 'b', 'red').state
  assert.equal(L.redo(s), s)
})
test('start over is one undoable step', () => {
  let s = L.tap(art, 'free', L.fresh(), 'a', 'red').state
  s = L.tap(art, 'free', s, 'b', 'sky').state
  const c = L.clear(s); eq(c.fills, {})
  eq(L.undo(c).fills, { a: 'red', b: 'sky' })
  const e = L.fresh(); assert.equal(L.clear(e), e)
})
test('states are never mutated and history is bounded', () => {
  let s = L.fresh(); const first = s
  for (let i = 0; i < L.MAX_STEPS + 50; i++) s = L.tap(art, 'free', s, 'a', i % 2 ? 'red' : 'sky').state
  eq(first, { fills: {}, undo: [], redo: [] })
  assert.equal(s.undo.length, L.MAX_STEPS)
})
test('save text round-trips fills and history', () => {
  let s = L.tap(art, 'free', L.fresh(), 'a', 'red').state
  s = L.undo(L.tap(art, 'free', s, 'b', 'sky').state)
  const back = L.parse(art, 'free', L.text(s))
  eq(back, JSON.parse(JSON.stringify(s)))
  eq(L.redo(back).fills, { a: 'red', b: 'sky' })
})
test('damaged or outdated saves never crash and never show wrong numbers', () => {
  for (const t of ['', undefined, null, '{', '[]', 'null', '7', '{"v":9}', '{"v":1,"fills":7,"undo":{},"redo":"x"}'])
    eq(L.parse(art, 'free', t), { fills: {}, undo: [], redo: [] })
  const t = JSON.stringify({ v: 1, fills: { a: 'red', b: 'nocolour', zz: 'red' }, undo: [], redo: [] })
  eq(L.parse(art, 'free', t).fills, { a: 'red' })
  const wrong = JSON.stringify({ v: 1, fills: { a: 'sky' }, undo: [], redo: [] })
  eq(L.parse(art, 'numbers', wrong).fills, {})
  const badStep = JSON.stringify({ v: 1, fills: { a: 'red' }, undo: [[['a', '', 'red']], [['zz', '', 'red']], 5], redo: [] })
  const p = L.parse(art, 'free', badStep); eq(p.fills, { a: 'red' }); eq(p.undo, [])
})
test('prototype names in a save are not regions or colours', () => {
  const t = '{"v":1,"fills":{"a":"constructor","toString":"red"},"undo":[],"redo":[]}'
  eq(L.parse(art, 'free', t).fills, {})
})
test('save keys are separate for each drawing and mode', () => {
  const keys = new Set(['x', 'y'].flatMap(d => ['free', 'numbers'].map(m => L.saveKey(d, m))))
  assert.equal(keys.size, 4)
})
test('the palette has fourteen distinct colours; non-black fills contrast with ink', () => {
  assert.equal(L.PALETTE.length, 14)
  assert.equal(new Set(L.PALETTE.map(c => c.hex)).size, 14)
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0)
  for (const c of L.PALETTE) { assert.ok(c.name); if (c.id === "black") assert.equal(c.hex, "#000000"); else assert.ok((lum(c.hex) + .05) / .05 >= 3.5, c.name) }
})
test('a save from before an area was split colors the new parts as well, as one undo step', () => {
  const now = { ...art, regions: [...art.regions, { id: 'a~2', n: 1, of: 'a' }] }
  for (const v of [1, 2]) {
    const s = L.parse(now, 'numbers', JSON.stringify({ v, fills: { a: 'red' }, undo: [[['a', '', 'red']]], redo: [[['b', '', 'sky']]] }))
    eq(s.fills, { a: 'red', 'a~2': 'red' }); eq(L.undo(s).fills, {}); eq(L.redo(s).fills, { a: 'red', 'a~2': 'red', b: 'sky' })
  }
  eq(L.parse(now, 'free', L.text(L.tap(now, 'free', L.fresh(), 'a', 'red').state)).fills, { a: 'red' })
})
test('the palette follows the check on a real Paper Pro: the values, and colors that looked alike now lie apart', () => {
  const hex = Object.fromEntries(L.PALETTE.map(c => [c.id, c.hex]))
  eq(L.PALETTE.map(c => c.id), ['red', 'orange', 'yellow', 'sand', 'brown', 'rose', 'green', 'mint', 'sky', 'blue', 'lilac', 'grey', 'black', 'white'])   // saves hold these ids
  eq([hex.red, hex.rose, hex.green, hex.mint, hex.sky, hex.grey], ['#ff0000', '#ff8dd6', '#65ae00', '#a1ffcb', '#009aff', '#667489'])
  const old = { red: '#ff0000', rose: '#ff369c', green: '#00be00', mint: '#65ffc0', sky: '#00cfff', grey: '#969696', sand: '#ffd473' }
  const lab = h => { // OKLab, times 100
    const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    const [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt)
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s].map(v => v * 100)
  }
  const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]))
  for (const [a, b] of [['red', 'rose'], ['green', 'mint'], ['green', 'sky'], ['mint', 'sky'], ['grey', 'sand']])
    assert.ok(apart(hex[a], hex[b]) > apart(old[a], old[b]) * 1.1, `${a}/${b}: ${apart(hex[a], hex[b]).toFixed(1)}, was ${apart(old[a], old[b]).toFixed(1)}`)
  const ids = Object.keys(hex), pairs = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [apart(hex[a], hex[b]), a + '/' + b])).sort((p, q) => p[0] - q[0])
  assert.ok(pairs[0][0] >= 10, 'closest: ' + pairs.slice(0, 4).map(p => p[1] + ' ' + p[0].toFixed(1)).join(', '))
})
test('counting a save without its history gives the same number as opening it', () => {
  const now = { ...art, regions: [...art.regions, { id: 'a~2', n: 1, of: 'a' }] }
  for (const t of ['', '{', '{"v":1,"fills":{"a":"red","b":"red"}}', '{"v":3,"fills":{"a":"red","zz":"red"},"undo":[[["a","","red"]]]}'])
    for (const mode of ['free', 'numbers']) assert.equal(L.filled(now, mode, t), L.count(now, L.parse(now, mode, t)), t + mode)
})

test('intentional white survives saves and erasing it restores unfinished state', () => {
  assert.equal(L.colour('white').hex, '#ffffff')
  const d = {id:'snow', key:['white'], regions:[{id:'snow',n:1}]}
  for (const m of ['free','numbers']) {
    const s = L.parse(d,m,L.text(L.tap(d,m,L.fresh(),'snow','white').state))
    assert.ok(L.done(d,s))
    const t = L.tap(d,m,s,'snow','').state
    assert.equal(L.left(d,t,1),1)
    assert.ok(L.done(d,L.undo(t)))
  }
})
