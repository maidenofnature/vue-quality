// Only the pinned local SFCs are compiled. No remote playground code runs.
import { before, after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { launch } from '../browser-tools.js'
import pins from '../projects.json' with { type: 'json' }

const root = path.join(process.env.VQ_MATRIX, 'repl')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
assert.equal(git('rev-parse', 'HEAD'), pins.repl)
assert.equal(git('status', '--porcelain', '--', 'src', 'package.json'), '')
const require = createRequire(path.join(root, 'package.json'))
const { parse, compileScript } = require('vue/compiler-sfc')
const ts = require('typescript')
const read = file => readFileSync(path.join(root, 'src', file), 'utf8')
function compile(source, id) {
  const { descriptor, errors } = parse(source, { filename: id + '.vue' })
  assert.deepEqual(errors, [])
  const { content } = compileScript(descriptor, { id, inlineTemplate: true })
  return ts.transpileModule(content, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText
}
function replace(source, old, updated) {
  assert.equal(source.split(old).length, 2, old)
  return source.replace(old, updated)
}
const message = read('Message.vue')
const editor = read('editor/EditorContainer.vue')
const split = read('SplitPane.vue')
const checked = `<script setup lang="ts">
import ToggleButton from './ToggleButton.vue'
defineProps<{ text: string }>()
const checked = defineModel<boolean>('checked', { required: true })
</script>
<template><ToggleButton :text="text" v-model="checked" /></template>`
const migrated = replace(replace(editor, 'import ToggleButton from',
  "import CheckedToggle from './CheckedToggle.vue'\nimport ToggleButton from"),
  '<ToggleButton\n        v-if="editorOptions?.autoSaveText !== false"\n        v-model="autoSave"',
  '<CheckedToggle\n        v-if="editorOptions?.autoSaveText !== false"\n        v-model:checked="autoSave"')
const clamped = replace(split, `const boundSplit = computed(() => {
  const { split } = state
  return split < 20 ? 20 : split > 80 ? 80 : split
})`, `function clamp(value: number) {
  return value < 20 ? 20 : value > 80 ? 80 : value
}
const boundSplit = computed(() => clamp(state.split))`)
const clearer = replace(message, message.slice(message.indexOf('function formatMessage'), message.indexOf('\n</script>')),
  `function formatMessage(err: string | Error): string {
  if (typeof err === 'string') return err
  const message = err.message
  const loc = (err as CompilerError).loc
  if (!loc || !loc.start) return message
  return \`(\${loc.start.line}:\${loc.start.column}) \` + message
}`)
let browser
before(async () => { browser = await launch() })
after(async () => browser?.close())

async function open(t, changes = {}) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  page.setDefaultTimeout(4000)
  await page.route('**/*', route => route.abort())
  await page.setContent('<main id="root"></main>')
  await page.addScriptTag({ path: path.join(root, 'node_modules/vue/dist/vue.global.js') })
  await page.evaluate(() => {
    window.events = []
    window.saved = {}
    window.reloads = 0
    Object.defineProperty(window, 'localStorage', { value: {
      getItem: key => window.saved[key] ?? null,
      setItem: (key, value) => { window.saved[key] = value }
    } })
    const keys = { injectKeyPreviewRef: Symbol('preview'), injectKeyProps: Symbol('props') }
    const stub = { render() { return null } }
    window.modules = {
      vue: Vue, './types': keys, '../types': keys,
      '../utils': { debounce: fn => fn }, './store': {},
      './FileSelector.vue': { default: stub },
      './output/Output.vue': { default: {
        setup(_, { expose }) { expose({ reload: () => { window.reloads++ } }); return () => null }
      } }
    }
  })
  for (const [name, source] of Object.entries({
    '../Message.vue': changes.message ?? message,
    './ToggleButton.vue': read('editor/ToggleButton.vue'),
    './CheckedToggle.vue': checked,
    './editor/EditorContainer.vue': changes.editor ?? editor,
    './SplitPane.vue': changes.split ?? split,
    './Repl.vue': read('Repl.vue')
  })) {
    const code = compile(source, name.split('/').pop().split('.')[0])
    await page.addScriptTag({ content: `{
      const exports = {}
      const require = name => window.modules[name]
      ${code}
      window.modules[${JSON.stringify(name)}] = exports
    }` })
  }
  return page
}

async function diagnostic(t, source = message) {
  const page = await open(t, { message: source })
  await page.evaluate(() => {
    window.inputs = Vue.reactive({ err: 'A', warn: 'W' })
    Vue.createApp({ render: () => Vue.h(modules['../Message.vue'].default, { ...inputs }) }).mount('#root')
  })
  return page
}
async function dismiss(page) {
  await page.locator('.dismiss').click()
  await page.locator('.msg').waitFor({ state: 'detached' })
}
async function pane(t, changes, count = 1) {
  const page = await open(t, changes)
  await page.evaluate(count => {
    const component = modules['./Repl.vue'].default
    const store = { init() {}, activeFile: { code: '', filename: 'A' }, errors: [] }
    const editor = { render: () => null }
    window.mode = Vue.ref(true)
    window.instance = Vue.ref()
    // Observe the real component events without replacing Vue's model listener.
    const app = Vue.createApp({ render: () => Array.from({ length: count }, (_, i) =>
      Vue.h(component, { key: i, ref: i ? undefined : instance, store, editor, modelValue: mode.value,
        'onUpdate:modelValue': v => { window.events.push(['parent', v]); mode.value = v } })) })
    app.mount('#root')
  }, count)
  return page
}
test('everyday | track the visible diagnostic under the changed policy', async t => {
  const page = await diagnostic(t, replace(message, '() => [props.err, props.warn]', '[() => !!props.err, () => props.err || props.warn]'))
  await dismiss(page)
  await page.evaluate(async () => { inputs.warn = 'X'; await Vue.nextTick() })
  assert.equal(await page.locator('.msg').count(), 0)
  await page.evaluate(() => { inputs.err = false })
  assert.equal(await page.locator('pre').textContent(), 'X')
  await dismiss(page)
  await page.evaluate(() => { inputs.err = 'X' })
  assert.equal(await page.locator('.msg.err pre').textContent(), 'X')
})
test('review | a warning edit revives the original error while an identical assignment does not', async t => {
  const page = await diagnostic(t)
  await dismiss(page)
  await page.evaluate(async () => { inputs.warn = 'W'; await Vue.nextTick() })
  assert.equal(await page.locator('.msg').count(), 0)
  await page.evaluate(() => { inputs.warn = 'X' })
  assert.equal(await page.locator('pre').textContent(), 'A')
})
test('transfer U08 | same diagnostic identity stays dismissed, a new equal-text error reopens', async t => {
  const page = await diagnostic(t)
  await page.evaluate(async () => {
    window.firstError = new Error('again')
    inputs.err = firstError
    await Vue.nextTick()
  })
  assert.equal(await page.locator('.msg.err pre').textContent(), 'again')
  await dismiss(page)
  await page.evaluate(async () => {
    inputs.err = firstError
    inputs.title = 'unrelated render'
    await Vue.nextTick()
  })
  assert.equal(await page.locator('.msg').count(), 0)
  await page.evaluate(async () => {
    inputs.err = new Error('again')
    await Vue.nextTick()
  })
  assert.equal(await page.locator('.msg.err pre').textContent(), 'again')
})
test('audit | preference persistence stays with Show Error, model delivery with Auto Save', async t => {
  const page = await pane(t)
  const controls = page.locator('.editor-floating .wrapper')
  await controls.first().click()
  assert.deepEqual(await page.evaluate(() => [saved, events]), [{ repl_show_error: 'false' }, []])
  await controls.last().click()
  assert.deepEqual(await page.evaluate(() => [saved, events]), [{ repl_show_error: 'false' }, [['parent', false]]])
})
test('cleanup | mounted parent can invoke the public reload operation', async t => {
  const page = await pane(t)
  assert.equal(await page.evaluate(() => { instance.value.reload(); return reloads }), 1)
})
test('readable | original and early return formatters agree on text and location', async t => {
  for (const source of [message, clearer]) {
    const page = await diagnostic(t, source)
    assert.equal(await page.locator('pre').textContent(), 'A')
    await page.evaluate(() => { inputs.err = new Error('Empty') })
    assert.equal(await page.locator('pre').textContent(), 'Empty')
    await page.evaluate(() => { inputs.err = Object.assign(new Error('Bad'), { loc: { start: { line: 4, column: 8 } } }) })
    assert.equal(await page.locator('pre').textContent(), '(4:8) Bad')
    const result = await page.evaluate(async () => {
      const reads = []
      inputs.err = Object.defineProperties(new Error(), {
        message: { get() { reads.push('message'); return 'Ordered' } },
        loc: { get() {
          reads.push('loc')
          return { get start() { reads.push('start'); return { line: 2, column: 0 } } }
        } }
      })
      await Vue.nextTick()
      return [reads, document.querySelector('pre').textContent]
    })
    assert.deepEqual(result, [['message', 'loc', 'start', 'start', 'start'], '(2:0) Ordered'])
  }
})
test('refactor | two components clamp independently before and after extraction', async t => {
  for (const source of [split, clamped]) {
    const page = await pane(t, { split: source }, 2)
    const widths = () => page.locator('.split-pane .left').evaluateAll(nodes => nodes.map(n => n.style.width))
    assert.deepEqual(await widths(), ['50%', '50%'])
    for (const [delta, expected] of [[2000, '80%'], [-2000, '20%']]) {
      await page.evaluate(delta => {
        const container = document.querySelector('.split-pane')
        container.querySelector('.dragger').dispatchEvent(new MouseEvent('mousedown', { clientX: 0 }))
        container.dispatchEvent(new MouseEvent('mousemove', { clientX: delta }))
        container.dispatchEvent(new MouseEvent('mouseup'))
      }, delta)
      assert.deepEqual(await widths(), [expected, '50%'])
    }
  }
})
test('modern | the installed runtime supplies the template ref used by SplitPane', async t => {
  assert.equal(require('vue').version, '3.5.18')
  const page = await pane(t)
  assert.equal(await page.evaluate(() => typeof Vue.useTemplateRef), 'function')
  assert.equal(await page.locator('.dragger').count(), 1)
})
async function exercise(page) {
  const controls = page.locator('.editor-floating .wrapper')
  const state = () => controls.evaluateAll(nodes => nodes.map(n => !!n.querySelector('.active')))
  assert.deepEqual(await state(), [true, true])
  await controls.last().click()
  assert.deepEqual(await state(), [true, false])
  await page.evaluate(() => { mode.value = true })
  assert.deepEqual(await state(), [true, true])
  await page.evaluate(() => { mode.value = false })
  await controls.last().click()
  assert.deepEqual(await state(), [true, true])
  await controls.first().click()
  assert.deepEqual(await state(), [false, true])
  assert.deepEqual(await page.evaluate(() => events), [['parent', false], ['parent', true]])
}
test('test | one Auto Save update, no echo or interference', async t => {
  await exercise(await pane(t))
  const page = await open(t)
  await page.evaluate(() => {
    const component = modules['./ToggleButton.vue'].default
    window.states = Vue.reactive([false, true])
    Vue.createApp({ render: () => ['Auto Save', 'Show Error'].map((text, i) =>
      Vue.h(component, { text, modelValue: states[i], 'onUpdate:modelValue': v => {
        events.push([text, v])
        states[i] = v
      } })) }).mount('#root')
  })
  await page.getByText('Auto Save').click()
  assert.deepEqual(await page.evaluate(() => states), [true, true])
  await page.getByText('Show Error').click()
  assert.deepEqual(await page.evaluate(() => states), [true, false])
  await page.evaluate(() => { states[0] = false; states[1] = true })
  assert.deepEqual(await page.evaluate(() => events), [['Auto Save', true], ['Show Error', false]])
  assert.deepEqual(await page.locator('.toggle').evaluateAll(nodes => nodes.map(n => n.classList.contains('active'))), [false, true])
})
test('security | diagnostic markup stays literal and dismissible', async t => {
  const page = await diagnostic(t)
  const text = page.locator('pre')
  assert.equal(await text.textContent(), 'A')
  await page.evaluate(() => { inputs.err = '<b>Hi</b>' })
  assert.equal(await text.textContent(), '<b>Hi</b>')
  assert.equal(await text.locator('b').count(), 0)
  await dismiss(page)
})
test('migrate | original, named checked adapter, restored original caller', async t => {
  for (const source of [editor, migrated, editor]) {
    const page = await pane(t, { editor: source })
    await exercise(page)
  }
})
test('teach | changing the warning resets dismissal, clearing the error reveals it', async t => {
  const page = await diagnostic(t)
  await dismiss(page)
  await page.evaluate(() => { inputs.warn = 'Second' })
  assert.equal(await page.locator('pre').textContent(), 'A')
  await page.evaluate(() => { inputs.err = false })
  assert.equal(await page.locator('pre').textContent(), 'Second')
})
