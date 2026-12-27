import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './load.mjs'
const L = load('Library.js'), G = load('Logic.js')
const eq = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b)
const D = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, title: id, category: 0, areas: 10, level: i % 3 })), byId = Object.fromEntries(D.map(d => [d.id, d]))

test('people: ids are safe, stable and never used again', () => {
  let p = L.firstPeople(); eq(p.list, [{ id: 'p1', name: 'Artist 1' }])
  p = L.addPerson(p, ' ../../Eve\n'); assert.equal(p.active, 'p2'); assert.equal(p.list[1].name, '../../Eve')
  p = L.addPerson(p, 'Ben'); assert.equal(p.active, 'p3')
  for (const x of p.list) assert.match(x.id, /^p[1-9][0-9]*$/)
  const cut = L.parsePeople(JSON.stringify(p.list.slice(0, 1)), p.next, 'p3')       // two entries lost
  assert.equal(cut.active, 'p1'); assert.equal(L.addPerson(cut, 'New').active, 'p4')
  const lost = L.parsePeople(JSON.stringify(p.list.slice(0, 1)), '', 'p1')          // and the counter too
  assert.equal(L.addPerson(lost, 'New', id => id === 'p2' || id === 'p3').active, 'p4')
  p = L.renamePerson(p, 'p2', 'Eva'); assert.equal(L.person(p, 'p2').name, 'Eva'); assert.equal(p.next, 4)
})
test('people: names are trimmed, bounded and unique whatever the case', () => {
  const p = L.addPerson(L.firstPeople(), 'Zoë')
  assert.equal(L.cleanName('  a \u0000 b\t c  '), 'a b c'); assert.ok(L.cleanName('x'.repeat(99)).length <= 16); assert.equal(L.cleanName(undefined), '')
  assert.match(L.nameProblem(p, 'ZOË', ''), /already a Zoë/); assert.equal(L.nameProblem(p, 'ZOË', 'p2'), ''); assert.notEqual(L.nameProblem(p, '  ', ''), ''); assert.equal(L.nameProblem(p, 'Kim', ''), '')
})
test('people: a damaged list is repaired or refused, never trusted', () => {
  for (const t of ['', undefined, '{', 'null', '{}', '7', '[]', '[{"id":"../x","name":"n"}]', '[null,5]']) assert.equal(L.parsePeople(t, 2, 'p1'), null, String(t))
  const p = L.parsePeople('[{"id":"p2","name":""},{"id":"p2","name":"twice"},{"id":"P3"},{"id":"p07"},{"id":"p5","name":"Kim"}]', 'x', '__proto__')
  eq(p.list, [{ id: 'p2', name: 'Artist 2' }, { id: 'p5', name: 'Kim' }]); assert.equal(p.next, 6); assert.equal(p.active, 'p2')
})
test('index: round trip, and what is unknown or impossible is left out', () => {
  let x = L.freshIndex()
  x = L.withCount(L.withOpened(x, 'a', 'numbers'), 'a', 'numbers', 4); x = L.withFavorite(x, 'b', true)
  eq(L.parseIndex(L.indexText(x), byId), JSON.parse(JSON.stringify(x)))
  assert.equal(L.parseIndex('', byId), null); assert.equal(L.parseIndex('{"v":2}', byId), null); assert.equal(L.parseIndex('[]', byId), null)
  const y = L.parseIndex('{"v":1,"counts":{"a":[99,-3],"zz":[1,1],"b":"x","toString":[1,1]},"numbers":{"a":1,"q":1},"favorites":["b","b","zz",3],"recent":"no"}', byId)
  eq(y, { counts: { a: [10, 0] }, numbers: { a: 1 }, favorites: ['b'], recent: [] })
})
test('index: changes give copies; counts, modes, favorites and recent stay apart', () => {
  const x = L.freshIndex(), y = L.withCount(x, 'a', 'free', 3), z = L.withCount(y, 'a', 'numbers', 7)
  eq(x.counts, {}); eq(L.counts(y, 'a'), [3, 0]); eq(L.counts(z, 'a'), [3, 7]); assert.equal(L.best(z, 'a'), 7)
  eq(L.withCount(L.withCount(z, 'a', 'free', 0), 'a', 'numbers', 0).counts, {})
  let r = x; for (const id of ['a', 'b', 'a', 'c']) r = L.withOpened(r, id, 'free'); eq(r.recent, ['c', 'a', 'b'])
  assert.equal(L.mode(L.withOpened(r, 'a', 'numbers'), 'a'), 'numbers'); assert.equal(L.mode(r, 'constructor'), 'free')
  eq(L.withFavorite(L.withFavorite(x, 'a', true), 'a', false).favorites, [])
})
test('finding: status, filters, continue and surprise', () => {
  let x = L.freshIndex(); x = L.withCount(x, 'a', 'free', 10); x = L.withCount(x, 'b', 'numbers', 2); x = L.withCount(x, 'c', 'free', 9)
  for (const id of ['c', 'b', 'a']) x = L.withOpened(x, id, 'free')
  const ids = (l, s) => L.find(D, x, l, s).map(d => d.id).join('')
  assert.equal(ids(-1, -1), 'abcde'); assert.equal(ids(-1, L.FINISHED), 'a'); assert.equal(ids(-1, L.STARTED), 'bc'); assert.equal(ids(-1, L.NEW), 'de'); assert.equal(ids(0, L.NEW), 'd')
  assert.equal(L.unfinished(x, byId).id, 'b'); assert.equal(L.unfinished(L.freshIndex(), byId), null)
  const seen = new Set(); for (let i = 0; i < 50; i++) seen.add(L.surprise(D, x, i / 50).id)
  assert.equal([...seen].sort().join(''), 'de')                                  // not the finished one, not the last three
  assert.equal(L.surprise([byId.b], x, .99).id, 'b'); assert.equal(L.surprise([byId.a], x, 0), null); assert.equal(L.surprise(D, x, 1).id, 'e')
})
test('progress of a set: the better mode counts once; 100 only when all are complete', () => {
  const four = ['p', 'q', 'r', 's'].map(id => ({ id, areas: 300 })), pr = c => { const r = G.progress(four, d => Math.max(...(c[d.id] || [0]))); return [r.percent, Math.round(r.part * 1e4) / 1e4] }
  assert.deepEqual(pr({}), [0, 0]); assert.deepEqual(pr({ p: [150, 60] }), [12, .125]); assert.deepEqual(pr({ p: [300, 300] }), [25, .25])
  const all = { p: [300], q: [0, 300], r: [300, 1], s: [299, 299] }; assert.equal(pr(all)[0], 99); all.s = [300]; assert.deepEqual(pr(all), [100, 1])
  assert.equal(G.progress([], () => 0).percent, 0)
  const many = Array.from({ length: 26 }, () => ({ areas: 3 })); assert.equal(G.progress(many, () => 1).percent, 33); assert.equal(G.progress(many, () => 3).percent, 100)
})
