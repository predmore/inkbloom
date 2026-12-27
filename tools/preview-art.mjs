// Contact sheet of the finished drawings as SVG, to judge the art while drawing: node tools/preview-art.mjs > file.svg
import { load } from '../tests/load.mjs'
const A = load('Art.js'), L = load('Logic.js')
let out = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" viewBox="0 0 3200 3200"><rect width="3200" height="3200" fill="white"/>'
A.DRAWINGS.forEach((a, i) => {
  out += `<g transform="translate(${50 + i % 2 * 1600} ${50 + (i >> 1) * 1600})">`
  for (const it of [...a.regions, ...a.inks].sort((p, q) => p.z - q.z))
    out += `<path d="${it.d}" fill="${it.id ? L.colour(a.key[it.n - 1]).hex : it.fill ? '#000' : 'none'}" stroke="#000" stroke-width="${it.w}" stroke-linejoin="round" stroke-linecap="round"/>`
  out += "</g>"
})
console.log(out + '</svg>')
