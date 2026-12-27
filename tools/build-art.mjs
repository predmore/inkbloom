// Turns art/*.mjs into ui/Art.js: path strings, painted boxes, and the spot where a region's number sits.
//   node tools/build-art.mjs [id ...]     with ids: only those drawings, into build/Art.js, for a quick look
// Every shape that black lines enclose becomes a region of its own. When later shapes or ink lines cut an area
// into several parts, the largest keeps the area's id and each other part becomes "id~2", "id~3" (`of` names the
// area): the same path, painted and hit only within `clip`. Gaps too narrow for a finger become solid ink.
import fs from 'node:fs'
import { load } from '../tests/load.mjs'
import { PAGES } from '../art/index.mjs'
const G = load('Geo.js'), S = 1500, STEP = 2.5, N = S / STEP, SMALL = 11
const only = process.argv.slice(2)
const clamp = v => Math.max(0, Math.min(S, v)), mid = i => (i + .5) * STEP
const cell = v => Math.max(0, Math.min(N - 1, Math.floor(v / STEP)))

function fillCells(rings, f) {
  const xs = Array.from({ length: N }, () => [])
  for (const r of rings) for (let k = 0; k < r.length; k++) {
    const a = r[k], b = r[(k + 1) % r.length]; if (a[1] === b[1]) continue
    const [p, q, w] = a[1] < b[1] ? [a, b, 1] : [b, a, -1]
    for (let j = Math.max(0, Math.ceil(p[1] / STEP - .5)); j < N && mid(j) < q[1]; j++) xs[j].push([p[0] + (mid(j) - p[1]) * (q[0] - p[0]) / (q[1] - p[1]), w])
  }
  xs.forEach((row, j) => {
    row.sort((a, b) => a[0] - b[0]); let w = 0
    for (let k = 0; k + 1 < row.length; k++) if (w += row[k][1])
      for (let i = Math.max(0, Math.ceil(row[k][0] / STEP - .5)); i < N && mid(i) < row[k + 1][0]; i++) f(j * N + i)
  })
}
function strokeCells(rings, w, closed, f) {
  const h = w / 2 + .3
  for (const r of rings) for (let k = closed ? 0 : 1; k < r.length; k++) {
    const a = r[(k || r.length) - 1], b = r[k], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1
    if (Math.max(a[0], b[0]) < -h || Math.min(a[0], b[0]) > S + h || Math.max(a[1], b[1]) < -h || Math.min(a[1], b[1]) > S + h) continue
    for (let j = cell(Math.min(a[1], b[1]) - h); j <= cell(Math.max(a[1], b[1]) + h); j++) for (let i = cell(Math.min(a[0], b[0]) - h); i <= cell(Math.max(a[0], b[0]) + h); i++) {
      const x = mid(i) - a[0], y = mid(j) - a[1], t = Math.max(0, Math.min(1, (x * dx + y * dy) / l))
      if ((x - t * dx) ** 2 + (y - t * dy) ** 2 < h * h) f(j * N + i)
    }
  }
}
// The outline of a set of cells, holes the other way round, with the grid's steps smoothed out.
function outline(has, [i0, j0, i1, j1]) {
  const next = new Map(), M = N + 1, add = (x, y, u, v) => { const k = y * M + x; next.has(k) ? next.get(k).push(v * M + u) : next.set(k, [v * M + u]) }
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (has(i, j)) {
    if (j === j0 || !has(i, j - 1)) add(i, j, i + 1, j)
    if (i === i1 || !has(i + 1, j)) add(i + 1, j, i + 1, j + 1)
    if (j === j1 || !has(i, j + 1)) add(i + 1, j + 1, i, j + 1)
    if (i === i0 || !has(i - 1, j)) add(i, j + 1, i, j)
  }
  const thin = (p, a, b) => {
    let far = 0, at = -1; const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = Math.hypot(dx, dy)
    for (let k = a + 1; k < b; k++) { const d = l ? Math.abs((p[k][0] - x) * dy - (p[k][1] - y) * dx) / l : Math.hypot(p[k][0] - x, p[k][1] - y); if (d > far) { far = d; at = k } }
    return far > .8 ? [...thin(p, a, at), ...thin(p, at, b)] : [p[a]]
  }
  const out = []
  while (next.size) {
    const [start] = next.keys(), loop = []; let k = start
    do { loop.push([k % M, Math.floor(k / M)]); const l = next.get(k), n = l.pop(); if (!l.length) next.delete(k); k = n } while (k !== start)
    out.push(thin([...loop, loop[0]], 0, loop.length).map(([x, y], q) => `${q ? 'L' : 'M'} ${Math.round(x * STEP)} ${Math.round(y * STEP)}`).join(' ') + ' Z')
  }
  return out.join(' ')
}

function build(d) {
  const items = d.items.map((it, z) => {
    if (it.id && it.n < 1) throw Error(`${d.id}/${it.id}: color not in the key`)
    const text = it.shape.map(([o, ...v]) => [o, ...v.map(n => Math.round(n))].join(' ')).join(' ')
    if (/NaN/.test(text)) throw Error(`${d.id}/${it.id ?? 'ink ' + z}: broken shape`)
    const rings = G.rings(text), m = it.w / 2 + 2
    let [x0, y0, x1, y1] = [S, S, 0, 0]
    for (const [x, y] of rings.flat()) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
    x0 = Math.floor(clamp(x0 - m)); y0 = Math.floor(clamp(y0 - m))
    return { ...it, z, d: text, rings, box: [x0, y0, Math.ceil(clamp(x1 + m)) - x0, Math.ceil(clamp(y1 + m)) - y0] }
  })
  const seenIds = new Set(); for (const it of items) if (it.id) { if (seenIds.has(it.id)) throw Error(`${d.id}: two areas ${it.id}`); seenIds.add(it.id) }
  const owner = new Int16Array(N * N).fill(-1), ink = new Uint8Array(N * N)
  for (const it of items) {
    if (it.id) fillCells(it.rings, c => { owner[c] = it.z; ink[c] = 0 })
    else if (it.fill) fillCells(it.rings, c => { ink[c] = 1 })
    if (it.w) strokeCells(it.rings, it.w, it.d.endsWith('Z'), c => { ink[c] = 1 })
  }
  for (let q = 0; q < N * N; q++) if (owner[q] < 0) throw Error(`${d.id}: a hole at ${mid(q % N)}, ${mid(Math.floor(q / N))}`)
  // Distance of each cell to the next line, other region or picture edge (chamfer).
  const dist = new Float32Array(N * N).fill(1e6)
  const get = (i, j, o) => i < 0 || j < 0 || i >= N || j >= N || ink[j * N + i] || owner[j * N + i] !== o ? 0 : dist[j * N + i]
  for (const back of [0, 1]) for (let q = 0; q < N * N; q++) {
    const c = back ? N * N - 1 - q : q, i = c % N, j = (c - i) / N, o = owner[c], s = back ? 1 : -1
    dist[c] = ink[c] ? 0 : Math.min(dist[c], get(i + s, j, o) + 1, get(i, j + s, o) + 1, get(i + s, j + s, o) + 1.41, get(i - s, j + s, o) + 1.41)
  }
  // The enclosed parts.
  const part = new Int32Array(N * N).fill(-1), parts = new Map()
  let count = 0
  for (let c = 0; c < N * N; c++) {
    if (part[c] >= 0 || ink[c]) continue
    const o = owner[c], todo = [c], p = { no: count, best: c, cells: [] }; part[c] = count++
    while (todo.length) {
      const q = todo.pop(), i = q % N; p.cells.push(q)
      if (dist[q] > dist[p.best]) p.best = q
      for (const n of [i > 0 ? q - 1 : -1, i < N - 1 ? q + 1 : -1, q - N, q + N])
        if (n >= 0 && n < N * N && part[n] < 0 && !ink[n] && owner[n] === o) { part[n] = p.no; todo.push(n) }
    }
    p.r = Math.round((dist[p.best] - .5) * STEP)
    p.x = mid(p.best % N); p.y = mid(Math.floor(p.best / N))
    if (!parts.has(o)) parts.set(o, []); parts.get(o).push(p)
  }
  const regions = [], inks = [], gaps = [], small = [], hidden = []
  // Splits the cells around the parts of one area by the nearest part, so each border runs in the middle of a line.
  const clips = list => {
    const near = new Int32Array(N * N).fill(-1); let edge = []
    for (const p of list) for (const c of p.cells) { near[c] = p.no; edge.push(c) }
    for (let ring = 0; edge.length && ring < 6; ring++) {
      const grown = []
      for (const q of edge) { const i = q % N; for (const n of [i > 0 ? q - 1 : -1, i < N - 1 ? q + 1 : -1, q - N, q + N]) if (n >= 0 && n < N * N && near[n] < 0) { near[n] = near[q]; grown.push(n) } }
      edge = grown
    }
    return p => {
      let b = [N, N, 0, 0]; for (const c of p.cells) { const i = c % N, j = Math.floor(c / N); b = [Math.min(b[0], i), Math.min(b[1], j), Math.max(b[2], i), Math.max(b[3], j)] }
      b = [Math.max(0, b[0] - 6), Math.max(0, b[1] - 6), Math.min(N - 1, b[2] + 6), Math.min(N - 1, b[3] + 6)]
      return { clip: outline((i, j) => near[j * N + i] === p.no, b), box: [Math.floor(b[0] * STEP), Math.floor(b[1] * STEP), Math.ceil((b[2] - b[0] + 1) * STEP), Math.ceil((b[3] - b[1] + 1) * STEP)] }
    }
  }
  for (const it of items) {
    if (!it.id) { inks.push({ d: it.d, w: it.w, fill: it.fill, z: it.z, box: it.box }); continue }
    const list = (parts.get(it.z) || []).sort((a, b) => b.cells.length - a.cells.length)
    const real = list.filter(p => p.r >= SMALL), base = real[0]
    if (!base) { hidden.push(it.id); continue }
    regions.push({ id: it.id, n: it.n, d: it.d, w: it.w, z: it.z, box: it.box, labels: [[base.x, base.y, base.r]] })
    if (list.length === 1) continue
    const clip = clips(list)
    real.slice(1).sort((a, b) => a.y - b.y || a.x - b.x).forEach((p, k) => regions.push({ id: `${it.id}~${k + 2}`, of: it.id, n: it.n, d: it.d, w: it.w, z: it.z + .5, ...clip(p), labels: [[p.x, p.y, p.r]] }))
    for (const p of list) if (p.r < SMALL && p.cells.length > 2) {
      gaps.push([p.x, p.y, p.r, p.cells.length]); const { clip: c, box } = clip(p)
      inks.push({ d: c, w: 0, fill: true, z: it.z + .5, box })
    }
  }
  if (hidden.length) { if (!only.length) throw Error(`${d.id}: hidden: ${hidden}`); console.log(`${d.id}: HIDDEN ${hidden}`) }
  for (const r of regions) if (r.labels[0][2] < 16) small.push(`${r.id}(${r.labels[0].map(Math.round)})`)
  const blots = gaps.filter(g => g[3] > 60).map(g => `${Math.round(g[0])},${Math.round(g[1])}`)
  console.log(`${d.id}: ${regions.length} areas` + (small.length ? `; small: ${small.join(' ')}` : '') + (blots.length ? `; inked gaps at ${blots.join(' ')}` : ''))
  return { id: d.id, title: d.title, key: d.key, regions, inks }
}
const pages = PAGES.map(p => ({ title: p.title, drawings: p.drawings.filter(d => !only.length || only.includes(d.id)) }))
const all = pages.flatMap(p => p.drawings).map(build)
fs.writeFileSync(new URL(only.length ? '../build/Art.js' : '../ui/Art.js', import.meta.url), '.pragma library\n// Made by tools/build-art.mjs from art/. Do not edit.\n' +
  `var PAGES = ${JSON.stringify(PAGES.map(p => p.title))}\nvar DRAWINGS = ` + JSON.stringify(all).replace(/\{"id":/g, '\n{"id":').replace(/\{"d":/g, '\n{"d":') + '\n')
