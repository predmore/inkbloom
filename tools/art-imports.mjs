// Writes the import line of every file in art/scenes from the kit names it uses: node tools/art-imports.mjs
import fs from 'node:fs'
import * as kit from '../art/kit.mjs'
const dir = new URL('../art/scenes/', import.meta.url)
for (const f of fs.readdirSync(dir)) {
  const old = fs.readFileSync(new URL(f, dir), 'utf8'), body = old.replace(/^import .*kit\.mjs'\n/m, '')
  const names = Object.keys(kit).filter(n => new RegExp(`(?<![\\w'])(?<!(?<!\\.)\\.)${n}\\(`).test(body)).sort()
  const now = (names.length ? `import { ${names.join(', ')} } from '../kit.mjs'\n` : '') + body
  if (now !== old) fs.writeFileSync(new URL(f, dir), now)
}
