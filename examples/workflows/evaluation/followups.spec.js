// Offline mounts of reviewed public revisions. No package installation or agent answers as code.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { parse, compileScript } from 'vue/compiler-sfc'
import { launch } from '../browser-tools.js'
import pins from '../projects.json' with { type: 'json' }

function source(project, file) {
  const cwd = join(process.env.VQ_PROJECTS, project)
  return execFileSync('git', ['show', pins[project] + ':' + file], { cwd, encoding: 'utf8' })
}
function change(text, from, to) {
  assert.equal(text.split(from).length, 2, from)
  return text.replace(from, to)
}
function moduleCode(input) {
  const { outputText } = ts.transpileModule(input, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  })
  return `(() => { const exports = {}; ${outputText}\nreturn exports })()`
}
function component(id, text) {
  const { descriptor, errors } = parse(text, { filename: id + '.vue' })
  assert.deepEqual(errors, [])
  return moduleCode(compileScript(descriptor, { id, inlineTemplate: true }).content) + '.default'
}
const copy = source('it-tools', 'src/composable/copy.ts')
const input = source('it-tools', 'src/components/InputCopyable.vue')
const inbox = source('dashboard', 'app/components/inbox/InboxList.vue')
let browser
before(async () => { browser = await launch() })
after(async () => browser?.close())

async function open(t) {
  const page = await browser.newPage({ offline: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  await page.setContent('<main id="root"></main>')
  for (const file of ['vue/dist/vue.global.js', 'date-fns/cdn.min.js']) {
    await page.addScriptTag({ path: fileURLToPath(new URL('../node_modules/' + file, import.meta.url)) })
  }
  return page
}

test('B06 controlled parent resets to empty without sibling or notification effects', async t => {
  const page = await open(t)
  const snapshot = change(input, 'source: value,', 'source: value.value,')
  await page.addScriptTag({ content: `
    const { computed, h, ref, unref } = Vue
    const writes = [], toasts = [], updates = []
    const core = {
      useVModel: (props, key, emit) => computed({
        get: () => props[key], set: text => emit('update:' + key, text)
      }),
      useClipboard({ source }) {
        const copied = ref(false)
        return { copied, async copy() { writes.push(unref(source)); copied.value = true } }
      }
    }
    const deps = { vue: Vue, '@vueuse/core': core,
      'naive-ui': { useMessage: () => ({ success: msg => toasts.push(msg) }) } }
    const require = id => deps[id]
    deps['@/composable/copy'] = ${moduleCode(copy)}
    const inputs = [${component('InputCopyable', input)}, ${component('Snapshot', snapshot)}]
    const values = Vue.reactive(['initial', 'bee'])
    let app
    window.renderInputs = index => {
      app?.unmount()
      values[0] = 'initial'
      writes.length = toasts.length = updates.length = 0
      app = Vue.createApp(() => values.map((value, i) => h(inputs[index], {
        key: i, value, 'onUpdate:value': text => { updates.push([i, text]); values[i] = text }
      })))
      app.component('c-input-text', { props: ['value'], emits: ['update:value'],
        setup(props, { slots, emit }) {
          return () => h('section', [h('input', { value: props.value,
            onInput: event => emit('update:value', event.target.value) }), slots.suffix()])
        } })
      app.component('c-tooltip', { props: ['tooltip'],
        setup(props, { slots }) { return () => h('span', { title: props.tooltip }, slots.default()) } })
      app.component('c-button', { render() { return h('button', this.$slots.default()) } })
      app.component('icon-mdi-content-copy', () => 'copy')
      app.mount('#root')
    }
    window.resetValue = () => { values[0] = '' }
    window.trace = () => ({ writes, updates, toasts })
  ` })
  for (const index of [0, 1]) {
    await page.evaluate(i => window.renderInputs(i), index)
    await page.locator('input').first().fill('edited')
    await page.evaluate(() => window.resetValue())
    assert.equal(await page.locator('input').first().inputValue(), '')
    await page.getByRole('button').first().click()
    assert.deepEqual(await page.locator('span').evaluateAll(nodes => nodes.map(n => n.title)),
      ['Copied!', 'Copy to clipboard'])
    await page.getByRole('button').last().click()
    const result = await page.evaluate(() => window.trace())
    assert.deepEqual(result, { writes: [index ? 'initial' : '', 'bee'],
      updates: [[0, 'edited']], toasts: [] })
  }
})

test('B07 select an inserted row after patch, verify the target and scroll options', async t => {
  const page = await open(t)
  const keyed = change(inbox, ':key="index"', ':key="mail.id"')
  const fixed = change(keyed, '\n})\n\ndefineShortcuts', "\n}, { flush: 'post' })\n\ndefineShortcuts")
  const wrong = change(fixed, "block: 'nearest'", "block: 'start'")
  await page.addScriptTag({ content: `
    const { h, ref, watch, nextTick } = Vue
    const require = id => ({ vue: Vue, 'date-fns': window.dateFns })[id]
    const defineShortcuts = () => {}
    const variants = [${component('Original', inbox)}, ${component('Keyed', fixed)}, ${component('Wrong', wrong)}]
    const mail = id => ({ id, from: { name: 'row-' + id }, date: '2026-03-01', subject: String(id) })
    window.scrollTrace = async index => {
      const calls = []
      const original = Element.prototype.scrollIntoView
      Element.prototype.scrollIntoView = function(options) {
        calls.push([this.querySelector('p').textContent, options])
      }
      const state = Vue.reactive({ mails: [mail(7), mail(9)], modelValue: null })
      const app = Vue.createApp(() => h(variants[index], { ...state }))
      app.component('UChip', () => null)
      try {
        app.mount('#root')
        state.mails = [mail(9), mail(12), mail(7)]
        state.modelValue = state.mails[1]
        await nextTick()
        const inserted = calls.splice(0)
        state.modelValue = null
        state.mails = [mail(7), mail(9)]
        await nextTick()
        state.modelValue = mail(12)
        await nextTick()
        return { inserted, absent: calls.slice() }
      } finally {
        app.unmount()
        Element.prototype.scrollIntoView = original
      }
    }
  ` })
  for (const [index, inserted] of [[], [['12', { block: 'nearest' }]], [['12', { block: 'start' }]]].entries()) {
    const trace = await page.evaluate(i => window.scrollTrace(i), index)
    // With index keys, the original entry for 12 can still point at the node now displaying 9.
    const absent = index === 0 ? [['9', { block: 'nearest' }]] : []
    assert.deepEqual(trace, { inserted, absent })
  }
})

test('B10 hidden slots keep working despite identical visible branches', async t => {
  const page = await open(t)
  const wrapper = source('hackernews', 'app/components/LoadingWrapper.vue')
  const shown = change(change(wrapper, 'v-if="loading"', 'v-show="loading"'),
    '<slot v-else />', '<div v-show="!loading"><slot /></div>')
  await page.addScriptTag({ content: `
    const { h, ref, onMounted, onUnmounted, nextTick } = Vue
    const require = id => ({ vue: Vue })[id]
    const variants = [${component('LoadingWrapper', wrapper)}, ${component('AlwaysMounted', shown)}]
    window.loadingTrace = async index => {
      const loading = ref(true)
      const counts = { spinner: [0, 0], child: [0, 0] }
      const probe = name => ({
        setup() {
          onMounted(() => counts[name][0]++)
          onUnmounted(() => counts[name][1]++)
          return () => h('span', name)
        }
      })
      const Child = probe('child')
      const app = Vue.createApp(() => h(variants[index], { loading: loading.value },
        { default: () => h(Child) }))
      app.component('LoadSpinner', probe('spinner'))
      const trace = []
      const record = () => {
        const visible = [...document.querySelectorAll('#root span')]
          .filter(node => node.getClientRects().length).map(node => node.textContent)
        trace.push([visible, ...counts.spinner, ...counts.child])
      }
      app.mount('#root')
      try {
        record()
        for (const value of [false, true, false]) {
          loading.value = value
          await nextTick()
          record()
        }
      } finally {
        app.unmount()
      }
      record()
      return trace
    }
  ` })
  // Visible branch, cumulative spinner mounts/unmounts, cumulative slot mounts/unmounts.
  assert.deepEqual(await page.evaluate(() => window.loadingTrace(0)), [
    [['spinner'], 1, 0, 0, 0], [['child'], 1, 1, 1, 0],
    [['spinner'], 2, 1, 1, 1], [['child'], 2, 2, 2, 1], [[], 2, 2, 2, 2]
  ])
  assert.deepEqual(await page.evaluate(() => window.loadingTrace(1)), [
    [['spinner'], 1, 0, 1, 0], [['child'], 1, 0, 1, 0],
    [['spinner'], 1, 0, 1, 0], [['child'], 1, 0, 1, 0], [[], 1, 1, 1, 1]
  ])
})
