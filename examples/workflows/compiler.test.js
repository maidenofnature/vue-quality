import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as current from 'vue/compiler-sfc'
import legacy from 'compiler-33'
import middle from 'compiler-34'

async function readAfterChange(compiler, source) {
  // Compile only the fixed local examples below. These setup functions have no imports.
  const component = compiler.parse('<script setup>' + source + '</script>')
  const js = compiler.compileScript(component.descriptor, { id: 'editor' }).content
  const mod = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(js))
  const props = { id: 'A' }
  const { get } = mod.default.setup(props, { expose() {} })
  props.id = 'B'
  return get()
}

test('V07 direct props destructure changes semantics between default compiler versions', async () => {
  const component = 'const { id } = defineProps(["id"]); const get = () => id'
  assert.equal(await readAfterChange(legacy, component), 'A')
  assert.equal(await readAfterChange(middle, component), 'A')
  assert.equal(await readAfterChange(current, component), 'B')
})
test('M07 access through the props object works under all three defaults', async () => {
  const component = 'const props = defineProps(["id"]); const get = () => props.id'
  for (const compiler of [legacy, middle, current]) assert.equal(await readAfterChange(compiler, component), 'B')
})
test('M04 the named-model migration example compiles on 3.3, 3.4 and 3.5', () => {
  const source = readFileSync(new URL('./CheckToggle.vue', import.meta.url), 'utf8')
  for (const compiler of [legacy, middle, current]) {
    const { descriptor, errors } = compiler.parse(source)
    assert.deepEqual(errors, [])
    const output = compiler.compileScript(descriptor, { id: 'toggle', inlineTemplate: true })
    assert.ok(output.content.includes('update:checked'))
  }
})
