// Not part of the build: a help for writing drawings. Rewrites the line that imports from art/kit.mjs
// in every file of art/scenes, so that it has just the names the file uses.
//
//   node tools/art-imports.mjs
import fs from 'node:fs'
import * as kit from '../art/kit.mjs'

const SCENES = new URL('../art/scenes/', import.meta.url)

// Whether the code calls the function: not as a method (but "...name(" is a call), nor in a string.
function calls(code, name) {
  return new RegExp(`(?<![\\w'])(?<!(?<!\\.)\\.)${name}\\(`).test(code)
}

for (const name of fs.readdirSync(SCENES)) {
  const file = new URL(name, SCENES)
  const before = fs.readFileSync(file, 'utf8')
  const code = before.replace(/^import .*kit\.mjs'\n/m, '')
  const used = Object.keys(kit)
    .filter((kitName) => calls(code, kitName))
    .sort()
  const importLine = used.length ? `import { ${used.join(', ')} } from '../kit.mjs'\n` : ''
  const after = importLine + code
  if (after !== before) fs.writeFileSync(file, after)
}
