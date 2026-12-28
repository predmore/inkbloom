// Turns art/*.mjs into build/art/<id>.ini (one drawing each: path strings, painted boxes, the spot of every number)
// and ui/Catalog.js, the light index the app keeps in memory.
//   node tools/build-art.mjs [id or category ...]     with names: only those drawings, for a quick look
//   DRAFT=wildlife node tools/build-art.mjs [id ...]  only that file of art/scenes, into build/draft/wildlife (tools/draft.sh)
// Every shape that black lines enclose becomes a region of its own. When later shapes or ink lines cut an area
// into several parts, the largest keeps the area's id and each other part becomes "id~2", "id~3" (`of` names the
// area): the same path, painted and hit only within `clip`. A sliver too narrow for a finger is colored together
// with the nearest part of its area; it is never a black patch.
// Drawings run in parallel, and one that has not changed is taken from build/art again.
import fs from 'node:fs'
import os from 'node:os'
import crypto from 'node:crypto'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { load } from '../tests/load.mjs'
const DRAFT = process.env.DRAFT || '', OUT = DRAFT ? `build/draft/${DRAFT}` : 'build'
const { CATEGORIES, COLLECTIONS } = DRAFT ? { CATEGORIES: [{ id: DRAFT, title: DRAFT, drawings: (await import(DRAFT === 'classics' ? '../art/classics.mjs' : `../art/scenes/${DRAFT}.mjs`)).default }], COLLECTIONS: [] } : await import('../art/index.mjs')
const G = load('Geo.js'), S = 1500, STEP = 2.5, N = S / STEP, SMALL = 11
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
function strokeCells(rings, w, closed, f, more = .3) {
  const h = w / 2 + more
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

// The same shape in fewer words: straight runs lose the points that lie within `SLACK` of their line, and pieces that lie
// wholly outside the page or occur twice go. (Cutting shapes with within() leaves many short straight pieces.)
const SLACK = .7
function lean(shape, m) {
  const parts = []; for (const c of shape) { if (c[0] === 'M' || !parts.length) parts.push([]); parts.at(-1).push(c) }
  const far = (p, a, b) => { let q = 0, at = -1; const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = dx * dx + dy * dy
    for (let k = a + 1; k < b; k++) { const u = l ? Math.max(0, Math.min(1, ((p[k][0] - x) * dx + (p[k][1] - y) * dy) / l)) : 0, d = Math.hypot(p[k][0] - x - u * dx, p[k][1] - y - u * dy); if (d > q) { q = d; at = k } }
    return q > SLACK ? [...far(p, a, at), ...far(p, at, b)] : [b] }
  const said = new Set(), out = []
  for (const part of parts) {
    const v = part.flatMap(c => c.slice(1)); let [x0, y0, x1, y1] = [S, S, 0, 0]
    for (let i = 0; i < v.length; i += 2) { x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]) }
    if (parts.length > 1 && (x1 < -m || y1 < -m || x0 > S + m || y0 > S + m)) continue
    const now = []; let run = null
    const end = () => { if (run && run.length > 2) { now.length -= run.length - 1; for (const k of far(run, 0, run.length - 1)) now.push(['L', ...run[k]]) } run = null }
    for (const c of part) { if (c[0] === 'L') { run ??= [now.at(-1).slice(-2)]; run.push(c.slice(1)); now.push(c) } else { end(); now.push(c) } }
    end()
    const word = now.map(c => c.map(q => typeof q === 'number' ? Math.round(q) : q).join(' ')).join(' ')
    if (!said.has(word)) { said.add(word); out.push(...now) }
  }
  return out.length ? out : shape
}
const boxed = (d, it, z) => {
  if (it.id && !(it.n >= 1)) throw Error(`${d.id}/${it.id}: color not in the key`)
  const text = lean(it.shape, it.w / 2 + 2).map(([o, ...v]) => [o, ...v.map(n => Math.round(n))].join(' ')).join(' ')
  if (/NaN|undefined|Infinity/.test(text)) throw Error(`${d.id}/${it.id ?? 'ink ' + z}: broken shape`)
  if (it.id && !text.endsWith('Z')) throw Error(`${d.id}/${it.id}: an open area`)
  const rings = G.rings(text), m = it.w / 2 + 2
  let [x0, y0, x1, y1] = [S, S, 0, 0]
  for (const [x, y] of rings.flat()) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  x0 = Math.floor(clamp(x0 - m)); y0 = Math.floor(clamp(y0 - m))
  return { ...it, d: text, rings, box: [x0, y0, Math.ceil(clamp(x1 + m)) - x0, Math.ceil(clamp(y1 + m)) - y0] }
}
// A new drawing (`modern`) may lose an area that lies behind others or is too small or too crowded to tap: it is left
// out, and what is below shows. The 24 drawings of 1.x must keep every area, so there it is an error.
function build(d) {
  let items = d.items.map((it, z) => boxed(d, it, z)); const seen = new Set(), follow = new Set(), dropped = []
  for (const it of items) if (it.id) { if (seen.has(it.id)) throw Error(`${d.id}: two areas ${it.id}`); seen.add(it.id) }
  if (d.modern) items = items.filter(it => it.box[2] > 0 && it.box[3] > 0)
  for (let round = 0; ; round++) {
    const out = raster(d, items.map((it, z) => ({ ...it, z })), follow)
    if (out.hole) { // a seam no shape covers, or where the only shape was left out: it joins the area it touches most
      const next = items[out.next]
      if (!next || round > 40) throw Error(`${d.id}: a hole at ${out.hole}`)
      items = items.map(it => it !== next ? it : boxed(d, { ...it, shape: [...it.shape, ...out.patch] }, it.z)); continue
    }
    if (!out.drop.length && !out.again) {
      // Lines that nearly meet leave a hairline between two areas: a dot as wide as the line closes it.
      const dots = d.modern && round < 40 ? necks(items, out) : []
      if (dots.length) { items = [...items, ...dots.map(([x, y, w]) => boxed(d, { shape: [['M', x, y], ['L', x + 1, y]], w, fill: false }, items.length))]; continue }
      // Colors that no area uses any more leave the key.
      const used = d.key.filter((c, i) => out.regions.some(r => r.n === i + 1))
      for (const r of out.regions) r.n = used.indexOf(d.key[r.n - 1]) + 1
      return { art: { id: d.id, key: used, regions: out.regions, inks: out.inks }, dropped, slivers: out.slivers }
    }
    if (!d.modern) throw Error(`${d.id}: hidden or too small: ${out.drop}`)
    if (round > 40) throw Error(`${d.id}: does not settle`)
    dropped.push(...out.drop); items = items.filter(it => !out.drop.includes(it.id || it.around))
  }
}
// Where two areas run into each other in the picture as it is painted, on a grid of one unit: [x, y, width of a dot].
const F = 1500, own = new Int16Array(F * F), line = new Uint8Array(F * F), seen = new Int32Array(F * F), from = new Int32Array(F * F), queue = new Int32Array(F * F), room = new Int16Array(F * F)
function fine(items) {
  own.fill(-1); line.fill(0)
  const spans = (rings, f) => {
    const xs = new Map()
    for (const r of rings) for (let k = 0; k < r.length; k++) {
      const a = r[k], b = r[(k + 1) % r.length]; if (a[1] === b[1]) continue
      const [p, q, w] = a[1] < b[1] ? [a, b, 1] : [b, a, -1]
      for (let j = Math.max(0, Math.ceil(p[1] - .5)); j < F && j + .5 < q[1]; j++) { if (!xs.has(j)) xs.set(j, []); xs.get(j).push([p[0] + (j + .5 - p[1]) * (q[0] - p[0]) / (q[1] - p[1]), w]) }
    }
    for (const [j, row] of xs) { row.sort((a, b) => a[0] - b[0]); let w = 0; for (let k = 0; k + 1 < row.length; k++) if (w += row[k][1]) f(j * F + Math.max(0, Math.ceil(row[k][0] - .5)), j * F + Math.min(F, Math.ceil(row[k + 1][0] - .5))) }
  }
  items.forEach((it, z) => {
    if (it.id) spans(it.rings, (a, b) => { if (b > a) { own.fill(z, a, b); line.fill(0, a, b) } })
    else if (it.fill) spans(it.rings, (a, b) => { if (b > a) line.fill(1, a, b) })
    if (!it.w) return
    const h = it.w / 2 - .35, closed = it.d.endsWith('Z')      // a little thinner: what is barely closed counts as open
    for (const r of it.rings) for (let k = closed ? 0 : 1; k < r.length; k++) {
      const a = r[(k || r.length) - 1], b = r[k], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - h)), y1 = Math.min(F - 1, Math.ceil(Math.max(a[1], b[1]) + h)), x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - h)), x1 = Math.min(F - 1, Math.ceil(Math.max(a[0], b[0]) + h))
      for (let j = y0; j <= y1; j++) {
        // Only the stretch of this row near the segment.
        let u = x0, v = x1
        if (Math.abs(dy) > 1) { const m = a[0] + (j + .5 - a[1]) * dx / dy, w = h * Math.sqrt(l) / Math.abs(dy) + 2 * h + 2; u = Math.max(u, Math.floor(m - w)); v = Math.min(v, Math.ceil(m + w)) }
        for (let i = u; i <= v; i++) { const x = i + .5 - a[0], y = j + .5 - a[1], t = Math.max(0, Math.min(1, (x * dx + y * dy) / l)); if ((x - t * dx) ** 2 + (y - t * dy) ** 2 < h * h) line[j * F + i] = 1 }
      }
    }
  })
}
function necks(items, { regions }) {
  const split = regions.filter(r => r.of || regions.some(q => q.of === r.id)); if (!split.length) return []
  fine(items); seen.fill(-1); const dots = [], at = r => Math.floor(r.labels[0][1]) * F + Math.floor(r.labels[0][0]), spot = new Map(split.map((r, k) => [at(r), k]))
  split.forEach((r, k) => {
    const s = at(r); if (seen[s] >= 0) return
    let head = 0, tail = 1, met = 1, x0 = F, y0 = F, x1 = 0, y1 = 0; queue[0] = s; seen[s] = k; const o = own[s]
    while (head < tail) {
      const c = queue[head++], i = c % F, j = (c - i) / F
      if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j
      for (let side = 0; side < 4; side++) {
        const n = side === 0 ? (i > 0 ? c - 1 : -1) : side === 1 ? (i < F - 1 ? c + 1 : -1) : side === 2 ? c - F : c + F
        if (n < 0 || n >= F * F || seen[n] >= 0 || line[n] || own[n] !== o) continue
        seen[n] = k; queue[tail++] = n; if (spot.has(n)) met++
      }
    }
    if (met === 1) return
    // Several areas in one shape. The neck between two of them is the narrowest place on the widest way: join the
    // cells from the middle of the wide parts outwards; where two parts with an area each meet, there it is.
    const wide = (i, j) => i < 0 || j < 0 || i >= F || j >= F || seen[j * F + i] !== k ? 0 : room[j * F + i]
    for (let q = 0; q < tail; q++) room[queue[q]] = 30000
    for (const back of [0, 1]) for (let v = 0; v <= y1 - y0; v++) for (let u = 0; u <= x1 - x0; u++) {
      const i = back ? x1 - u : x0 + u, j = back ? y1 - v : y0 + v, c = j * F + i, d = back ? 1 : -1; if (seen[c] !== k) continue
      room[c] = Math.min(room[c], wide(i + d, j) + 3, wide(i, j + d) + 3, wide(i + d, j + d) + 4, wide(i - d, j + d) + 4)
    }
    const cells = queue.slice(0, tail).sort((a, b) => room[b] - room[a]), root = c => { while (from[c] !== c) c = from[c] = from[from[c]]; return c }
    const holds = new Set(); for (let q = 0; q < tail; q++) from[cells[q]] = -1
    for (let q = 0; q < tail; q++) {
      const c = cells[q], i = c % F; from[c] = c; if (spot.has(c)) holds.add(c)
      for (const n of [i > 0 ? c - 1 : -1, i < F - 1 ? c + 1 : -1, c - F, c + F]) {
        if (n < 0 || n >= F * F || seen[n] !== k || from[n] < 0) continue
        const a = root(c), b = root(n); if (a === b) continue
        from[b] = a; if (!holds.delete(b)) continue
        if (holds.has(a)) dots.push([i, (c - i) / F, Math.max(6, Math.ceil(room[c] / 3) * 2 + 3)]); else holds.add(a)
      }
    }
  })
  return dots
}
// The hole around cell q: its outline up to the middle of the lines around it, and the area next to it.
function seam(q, owner, ink) {
  const hole = new Set([q]), todo = [q], votes = new Map(); let b = [N, N, 0, 0]
  while (todo.length) { const c = todo.pop(), i = c % N; for (const n of [i > 0 ? c - 1 : -1, i < N - 1 ? c + 1 : -1, c - N, c + N]) if (n >= 0 && n < N * N && owner[n] < 0 && !ink[n] && !hole.has(n)) { hole.add(n); todo.push(n) } }
  const wide = new Set(hole)
  for (const c of hole) for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
    const i = c % N + x, j = Math.floor(c / N) + y; if (i < 0 || j < 0 || i >= N || j >= N) continue
    const n = j * N + i, o = owner[n]; if (Math.abs(x) < 2 && Math.abs(y) < 2) wide.add(n); if (o >= 0) votes.set(o, (votes.get(o) || 0) + 1)
  }
  for (const c of wide) { const i = c % N, j = Math.floor(c / N); b = [Math.min(b[0], i), Math.min(b[1], j), Math.max(b[2], i), Math.max(b[3], j)] }
  const t = outline((i, j) => wide.has(j * N + i), b).split(' '), patch = []
  for (let i = 0; i < t.length;) patch.push(t[i] === 'Z' ? [t[i++]] : [t[i++], Number(t[i++]), Number(t[i++])])
  return { hole: [mid(q % N), mid(Math.floor(q / N))], next: [...votes].sort((x, y) => y[1] - x[1])[0]?.[0], patch }
}
function raster(d, items, follow) {
  const owner = new Int16Array(N * N).fill(-1), ink = new Uint8Array(N * N)
  for (const it of items) {
    if (it.id) fillCells(it.rings, c => { owner[c] = it.z; ink[c] = 0 })
    else if (it.fill) fillCells(it.rings, c => { ink[c] = 1 })
    if (it.w) strokeCells(it.rings, it.w, it.d.endsWith('Z'), c => { ink[c] = 1 }, d.modern ? 1 : .3)
  }
  for (let q = 0; q < N * N; q++) if (owner[q] < 0 && !ink[q]) { if (d.modern) return seam(q, owner, ink); throw Error(`${d.id}: a hole at ${mid(q % N)}, ${mid(Math.floor(q / N))}`) }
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
  // Grows the parts over lines and slivers, so each border runs in the middle of a line.
  const clips = (real, thin) => {
    const near = new Int32Array(N * N).fill(-1); let edge = []
    for (const p of real) for (const c of p.cells) { near[c] = p.no; edge.push(c) }
    const inThin = new Set(thin.flatMap(p => p.cells))
    for (let ring = 0; edge.length && ring < 6; ring++) {
      const grown = []
      for (const q of edge) { const i = q % N; for (const n of [i > 0 ? q - 1 : -1, i < N - 1 ? q + 1 : -1, q - N, q + N]) if (n >= 0 && n < N * N && near[n] < 0) { near[n] = near[q]; grown.push(n) } }
      edge = grown
    }
    // A sliver belongs to one part as a whole: the one that reached most of it, else the area's largest.
    for (const p of thin) {
      const votes = new Map(); for (const c of p.cells) if (near[c] >= 0) votes.set(near[c], (votes.get(near[c]) || 0) + 1)
      const to = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? real[0].no
      for (const c of p.cells) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = c + dy * N + dx; if (n >= 0 && n < N * N && (n === c || ink[n] || inThin.has(n))) near[n] = to }
      const r = real.find(r => r.no === to); (r.extra ??= []).push(...p.cells)
    }
    return p => {
      let b = [N, N, 0, 0]; for (const c of [...p.cells, ...(p.extra || [])]) { const i = c % N, j = Math.floor(c / N); b = [Math.min(b[0], i), Math.min(b[1], j), Math.max(b[2], i), Math.max(b[3], j)] }
      b = [Math.max(0, b[0] - 6), Math.max(0, b[1] - 6), Math.min(N - 1, b[2] + 6), Math.min(N - 1, b[3] + 6)]
      return { clip: outline((i, j) => near[j * N + i] === p.no, b), box: [Math.floor(b[0] * STEP), Math.floor(b[1] * STEP), Math.ceil((b[2] - b[0] + 1) * STEP), Math.ceil((b[3] - b[1] + 1) * STEP)] }
    }
  }
  const regions = [], inks = [], drop = [];  let slivers = 0, again = false
  const plans = []
  for (const it of items) if (it.id) {
    const list = (parts.get(it.z) || []).sort((a, b) => b.cells.length - a.cells.length)
    const real = list.filter((p, i) => p.r >= (d.modern && i ? 13 : SMALL) && !follow.has(it.id + ':' + p.best))
    if (!real.length) drop.push(it.id); else plans.push({ it, list, real })
  }
  if (drop.length) return { drop }
  if (d.modern) { // small spots need elbow room: of two that crowd each other the smaller one goes
    const spots = plans.flatMap(({ it, real }) => real.map((p, i) => ({ it, p, i })))
    for (const s of spots) if (s.p.r < 30) {
      const o = spots.find(t => t !== s && Math.hypot(t.p.x - s.p.x, t.p.y - s.p.y) < 24.5 && (t.p.r > s.p.r || t.p.r === s.p.r && t.p.no < s.p.no))
      if (o) { if (s.i) { follow.add(s.it.id + ':' + s.p.best); again = true } else drop.push(s.it.id) }
    }
    if (drop.length || again) return { drop: [...new Set(drop)], again }
  }
  for (const it of items) {
    if (!it.id) { inks.push({ d: it.d, w: it.w, fill: it.fill, z: it.z, box: it.box }); continue }
    const { list, real } = plans.find(p => p.it === it), base = real[0], thin = list.filter(p => !real.includes(p))
    regions.push({ id: it.id, n: it.n, d: it.d, w: it.w, z: it.z, box: it.box, labels: [[base.x, base.y, base.r]] })
    slivers += thin.length
    if (real.length === 1) continue
    const clip = clips(real, thin)
    real.slice(1).sort((a, b) => a.y - b.y || a.x - b.x).forEach((p, k) => regions.push({ id: `${it.id}~${k + 2}`, of: it.id, n: it.n, d: it.d, w: it.w, z: it.z + .5, ...clip(p), labels: [[p.x, p.y, p.r]], seed: p.best }))
  }
  if (d.modern) { // the rule the app is tested by: seven of eight taps around a small number find it
    for (const r of regions) {
      const [x, y, rad] = r.labels[0], reach = Math.max(rad * .6, 22) * .5
      const near = [...Array(8).keys()].filter(i => G.hit({ regions }, x + reach * Math.cos(i * Math.PI / 4), y + reach * Math.sin(i * Math.PI / 4)) === r)
      if (G.hit({ regions }, x, y) !== r || near.length < 7) { if (r.of) { follow.add(r.of + ':' + r.seed); again = true } else drop.push(r.id) }
    }
    if (drop.length || again) return { drop, again }
  }
  for (const r of regions) delete r.seed
  if (d.modern) for (let i = 1; i < inks.length;) { // lines drawn one after the other share a bitmap where that is smaller
    const a = inks[i - 1], b = inks[i], [x, y] = [Math.min(a.box[0], b.box[0]), Math.min(a.box[1], b.box[1])]
    const box = [x, y, Math.max(a.box[0] + a.box[2], b.box[0] + b.box[2]) - x, Math.max(a.box[1] + a.box[3], b.box[1] + b.box[3]) - y]
    if (a.w === b.w && a.fill === b.fill && !regions.some(r => r.z > a.z && r.z < b.z) && box[2] * box[3] <= a.box[2] * a.box[3] + b.box[2] * b.box[3] + 9000) { a.d += ' ' + b.d; a.box = box; a.z = b.z; inks.splice(i, 1) } else i++
  }
  return { regions, inks, drop, slivers }
}

// Outlines that occur again are said once: the parts of an area share its outline, and a contour is made of the outlines it
// goes around. In the file such a path is a list of texts and of numbers, the places of other areas (unpack in ui/Geo.js).
function pack(art) {
  const first = new Map(); art.regions.forEach((r, i) => { if (!first.has(r.d)) first.set(r.d, i) })
  const byStart = new Map(); for (const [d, i] of first) { const k = d.slice(0, 24); byStart.has(k) ? byStart.get(k).push([d, i]) : byStart.set(k, [[d, i]]) }
  const refer = d => {
    const out = []; let at = 0
    while (at < d.length) {
      const hit = (byStart.get(d.slice(at, at + 24)) || []).filter(([q]) => d.startsWith(q, at) && (at + q.length === d.length || d[at + q.length] === ' ')).sort((x, y) => y[0].length - x[0].length)[0]
      if (hit) { out.push(hit[1]); at += hit[0].length + 1; continue }
      const next = d.indexOf(' M ', at), end = next < 0 ? d.length : next; if (typeof out.at(-1) === 'string') out[out.length - 1] += ' ' + d.slice(at, end); else out.push(d.slice(at, end)); at = end + 1
    }
    return out.length === 1 && typeof out[0] === 'string' ? d : out
  }
  return { ...art, regions: art.regions.map((r, i) => first.get(r.d) === i ? r : { ...r, d: [first.get(r.d)] }), inks: art.inks.map(k => ({ ...k, d: refer(k.d) })) }
}
// A curve that ends where it began, left over from joining outlines, is a speck a pixel wide. It never was on the screen,
// because a canvas told to draw it does nothing; one that reads the path as a text (Geo.trace) would show it.
const still = d => d.replace(/(?<!\S)(\S+ \S+)(?: C \S+ \S+ \S+ \S+ \1(?= |$))+/g, '$1')
const root = new URL('..', import.meta.url), here = p => new URL(p, root)
const source = ['tools/build-art.mjs', 'ui/Geo.js'].map(f => fs.readFileSync(here(f), 'utf8')).join('')
const stamp = d => crypto.createHash('sha1').update(source).update(JSON.stringify([d.id, d.key, !!d.modern, d.items])).digest('hex')
const LEVELS = ['Easy', 'Medium', 'Intricate'], level = n => n < 80 ? 0 : n < 120 ? 1 : 2

if (!isMainThread) {
  const all = new Map(CATEGORIES.flatMap(c => c.drawings).map(d => [d.id, d]))
  parentPort.on('message', id => {
    const d = all.get(id)
    try {
      const { art, dropped, slivers } = build(d)
      for (const r of art.regions.concat(art.inks)) { r.d = still(r.d); if (r.clip) r.clip = still(r.clip) }
      const packed = JSON.stringify(pack(art)); if (JSON.stringify(G.unpack(JSON.parse(packed))) !== JSON.stringify(art)) throw Error(id + ': does not come back from its file')
      fs.writeFileSync(here(`${OUT}/art/${id}.ini`), '[a]\nt=' + JSON.stringify(packed) + '\n')
      parentPort.postMessage({ id, meta: { stamp: stamp(d), n: art.regions.length, dropped, slivers, px: art.regions.concat(art.inks).reduce((s, r) => s + r.box[2] * r.box[3], 0) / S / S, least: Math.min(...art.regions.map(r => r.labels[0][2])) } })
    } catch (e) { parentPort.postMessage({ id, error: e.message.includes(id) ? e.message : id + ': ' + e.stack.split('\n').slice(0, 3).join(' ') }) }
  })
} else {
  const t0 = Date.now(), only = process.argv.slice(2)
  fs.mkdirSync(here(OUT + '/art'), { recursive: true })
  const cacheFile = here(OUT + '/art.json'); let cache = {}
  try { cache = JSON.parse(fs.readFileSync(cacheFile)) } catch { }
  const all = CATEGORIES.flatMap(c => c.drawings.map(d => ({ d, c })))
  const ids = all.map(({ d }) => d.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i)
  if (twice.length) throw Error('two drawings: ' + twice)
  const todo = all.filter(({ d, c }) => (!only.length || only.includes(d.id) || only.includes(c.id)) && !(cache[d.id]?.stamp === stamp(d) && fs.existsSync(here(`${OUT}/art/${d.id}.ini`)))).map(({ d }) => d.id)
  if (DRAFT) fs.writeFileSync(here(OUT + '/titles.json'), JSON.stringify(Object.fromEntries(all.map(({ d }) => [d.id, d.title]))))
  const errors = [], total = todo.length, jobs = Math.min(total, Number(process.env.ART_JOBS) || Math.min(24, os.availableParallelism()))
  await Promise.all(Array.from({ length: jobs }, () => new Promise((ok, bad) => {
    const w = new Worker(new URL(import.meta.url)), next = () => todo.length ? w.postMessage(todo.shift()) : ok(w.terminate())
    w.on('message', m => { if (m.error) errors.push(m.error); else cache[m.id] = m.meta; next() }); w.on('error', bad); next()
  })))
  fs.writeFileSync(cacheFile, JSON.stringify(cache))
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1 }
  if (process.env.ART_LOG || only.length) for (const { d } of all) { const m = cache[d.id]; if (m && (only.includes(d.id) || !only.length || only.includes(all.find(a => a.d === d).c.id))) console.log(`${d.id}: ${m.n}` + (m.dropped.length ? ` left out ${m.dropped.join(' ')}` : '') + (m.n < 20 || m.n > 220 ? '  !! 20 to 220 areas are allowed' : '') + (m.px > 9 ? `  !! ${m.px.toFixed(1)} pictures of bitmaps, at most 9` : '')) }
  if (!DRAFT && !errors.length && all.every(({ d }) => cache[d.id])) {
    const known = new Set(ids); for (const f of fs.readdirSync(here('build/art'))) if (!known.has(f.replace(/\.ini$/, ''))) fs.unlinkSync(here('build/art/' + f))
    const cats = CATEGORIES.map(c => { if (!c.drawings.some(d => d.id === c.cover[0])) throw Error('cover of ' + c.id); return { id: c.id, title: c.title, cover: c.cover } })
    for (const c of COLLECTIONS) for (const i of c.ids) if (!known.has(i)) throw Error(`collection ${c.id}: no drawing ${i}`)
    // [id, title, category, areas, level]
    const rows = CATEGORIES.flatMap((c, k) => c.drawings.map(d => [d.id, d.title, k, cache[d.id].n, level(cache[d.id].n)]))
    fs.writeFileSync(here('ui/Catalog.js'), '.pragma library\n// Made by tools/build-art.mjs from art/. Do not edit. A drawing: [id, title, category, areas, level]\n' +
      `var LEVELS = ${JSON.stringify(LEVELS)}\nvar CATEGORIES = [\n${cats.map(c => JSON.stringify(c)).join(',\n')}\n]\nvar COLLECTIONS = [\n${COLLECTIONS.map(c => JSON.stringify(c)).join(',\n')}\n]\nvar ROWS = [\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]\n` +
      'var DRAWINGS = ROWS.map(function (r) { return { id: r[0], title: r[1], category: r[2], areas: r[3], level: r[4] } })\nvar byId = {}\nDRAWINGS.forEach(function (d) { byId[d.id] = d })\n')
  }
  console.log(`art: ${total} of ${all.length} drawings built in ${((Date.now() - t0) / 1000).toFixed(1)} s with ${jobs} workers`)
}
