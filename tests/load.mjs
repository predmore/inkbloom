// Loads a QML JavaScript library (".pragma library", no module syntax) in Node, unchanged.
import fs from 'node:fs'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
export function load(name) {
  const file = fileURLToPath(new URL('../ui/' + name, import.meta.url))
  const ctx = vm.createContext({})
  vm.runInContext(fs.readFileSync(file, 'utf8').replace(/^\.pragma library/, ''), ctx, { filename: file })
  return ctx
}
