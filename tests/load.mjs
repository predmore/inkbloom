// Loads one of the app's own JavaScript files (ui/*.js) in Node, so that the build and the tests use
// exactly the code of the app. Such a file is a QML library: it starts with ".pragma library" and has
// no exports. Returns an object with everything it defines at the top level.
import fs from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

export function load(name) {
  const file = fileURLToPath(new URL('../ui/' + name, import.meta.url))
  const source = fs.readFileSync(file, 'utf8').replace(/^\.pragma library/, '')
  const context = vm.createContext({})
  vm.runInContext(source, context, { filename: file })
  return context
}
