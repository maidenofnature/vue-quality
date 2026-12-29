import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { launch } from './browser-tools.js'
import { createSSRApp, h, useId } from 'vue'
import { renderToString } from 'vue/server-renderer'

let browser
before(async () => { browser = await launch() })
after(async () => { await browser?.close() })

async function mount(t, html = '') {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()) })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.setContent('<main id="root">' + html + '</main>')
  await page.addScriptTag({ path: fileURLToPath(new URL('./node_modules/vue/dist/vue.global.js', import.meta.url)) })
  return page
}

for (const stable of [false, true]) {
  test('M10 reversing local drafts using ' + (stable ? 'record IDs' : 'positions'), async t => {
    const page = await mount(t)
    await page.evaluate(stable => {
      const Row = {
        props: ['record'],
        setup() { return { draft: Vue.ref('') } },
        template: '<label>{{ record }}<input v-model="draft"></label>'
      }
      Vue.createApp({
        components: { Row },
        setup() { return { records: Vue.ref(['A','B']), stable } },
        template: `<button @click="records.reverse()">Reverse</button>
          <Row v-for="(r, i) in records" :key="stable ? r : i" :record="r" />`
      }).mount('#root')
    }, stable)
    await page.getByLabel('A', { exact: true }).fill('draft')
    await page.getByRole('button').click()
    assert.equal(await page.getByLabel('A', { exact: true }).inputValue(), stable ? 'draft' : '')
    assert.equal(await page.getByLabel('B', { exact: true }).inputValue(), stable ? '' : 'draft')
  })
}

test('M05 a declared click event fires exactly once with the keyboard', async t => {
  const page = await mount(t)
  await page.evaluate(() => {
    Vue.createApp({
      components: { SaveButton: {
        emits: ['click'], template: `<button @click="$emit('click')">Save</button>`
      } },
      setup() { return { count: Vue.ref(0) } },
      template: '<SaveButton @click="count++" /><output>{{ count }}</output>'
    }).mount('#root')
  })
  const includeControls = process.platform === 'darwin' && browser.browserType().name() === 'webkit'
  await page.keyboard.press(includeControls ? 'Alt+Tab' : 'Tab')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('output').innerText(), '1')
})

test('M16 cached view stops and restarts its subscription exactly once', async t => {
  const page = await mount(t)
  const trace = await page.evaluate(async () => {
    const events = []
    const visible = Vue.ref(true)
    const Panel = {
      setup() {
        Vue.onActivated(() => events.push('start'))
        Vue.onDeactivated(() => events.push('stop'))
        return () => Vue.h('p', 'Active')
      }
    }
    const app = Vue.createApp({ components: { Panel }, setup: () => ({ visible }),
      template: '<KeepAlive><Panel v-if="visible" /></KeepAlive>' })
    app.mount('#root')
    visible.value = false
    await Vue.nextTick()
    visible.value = true
    await Vue.nextTick()
    app.unmount()
    return events
  })
  assert.deepEqual(trace, ['start', 'stop', 'start', 'stop'])
})

test('M24 + V10 hydration preserves label identity and a usable input', async t => {
  const html = await renderToString(createSSRApp({
    setup() {
      const id = useId()
      return () => h('div', [h('label', { for: id }, 'City'), h('input', { id })])
    }
  }))
  const page = await mount(t, html)
  const unchanged = await page.evaluate(() => {
    const before = document.querySelector('input')
    Vue.createSSRApp({
      setup() { return { id: Vue.useId() } },
      template: '<div><label :for="id">City</label><input :id="id"></div>'
    }).mount('#root')
    return document.querySelector('input') === before
  })
  assert.equal(unchanged, true)
  await page.getByText('City').click()
  assert.equal(await page.getByLabel('City').evaluate(el => el === document.activeElement), true)
})

test('M04 migrated model updates once, then accepts a parent reset without echo', async t => {
  const { readFileSync } = await import('node:fs')
  const { compileScript, parse } = await import('vue/compiler-sfc')
  const src = readFileSync(new URL('./CheckToggle.vue', import.meta.url), 'utf8')
  const js = compileScript(parse(src).descriptor, { id: 'toggle', inlineTemplate: true }).content
  const page = await browser.newPage()
  t.after(() => page.close())
  const files = {
    '/': '<div id="app"></div><script type="importmap">{"imports":{"vue":"/vue.js"}}</script>',
    '/vue.js': readFileSync(new URL('./node_modules/vue/dist/vue.esm-browser.js', import.meta.url), 'utf8'),
    '/toggle.js': js
  }
  await page.route('**/*', route => {
    const key = new URL(route.request().url()).pathname
    return route.fulfill({ contentType: key === '/' ? 'text/html' : 'text/javascript', body: files[key] || '' })
  })
  await page.goto('http://example.test/')
  await page.evaluate(async () => {
    const { createApp, ref } = await import('vue')
    const { default: CheckToggle } = await import('/toggle.js')
    createApp({
      components: { CheckToggle },
      setup: () => ({ enabled: ref(false), changes: ref([]) }),
      template: `<CheckToggle v-model:checked="enabled" @change="changes.push($event)">Receive updates</CheckToggle>
        <button @click="enabled = false">Reset</button><output>{{ enabled }} / {{ changes.join(',') }}</output>`
    }).mount('#app')
  })
  const box = page.getByRole('checkbox', { name: 'Receive updates' })
  await box.press('Space')
  assert.equal(await page.locator('output').innerText(), 'true / true')
  await page.getByRole('button').click()
  assert.equal(await box.isChecked(), false)
  assert.equal(await page.locator('output').innerText(), 'false / true')
})

test('M04 text preserves numeric spelling and the number control coerces zero', async t => {
  const page = await mount(t)
  await page.evaluate(() => {
    window.draft = Vue.reactive({ raw: '', dirty: false, number: '' })
    Vue.createApp({
      setup: () => Vue.toRefs(draft),
      template: '<label>Count<input type="text" inputmode="numeric" v-model="raw" @input="dirty = true"></label>' +
        '<label>Numeric<input type="number" v-model="number"></label>'
    }).mount('#root')
  })
  await page.getByLabel('Numeric').fill('0')
  await page.getByLabel('Count').fill('0')
  assert.deepEqual(await page.evaluate(() => draft), { raw: '0', dirty: true, number: 0 })
  await page.getByLabel('Count').fill('1e2')
  assert.equal(await page.evaluate(() => draft.raw), '1e2')
  await page.getByLabel('Numeric').fill('')
  assert.equal(await page.evaluate(() => draft.number), '')
})

test('M04 composition does not submit an interim candidate', async t => {
  const page = await mount(t)
  const values = await page.evaluate(async () => {
    const model = Vue.ref('')
    const saved = []
    Vue.createApp({
      setup: () => ({ model, commit: event => { if (!event.isComposing) saved.push(model.value) } }),
      template: '<input v-model="model" @keydown.enter="commit">'
    }).mount('#root')
    const field = document.querySelector('input')
    field.dispatchEvent(new CompositionEvent('compositionstart'))
    field.value = 'ni'
    field.dispatchEvent(new InputEvent('input', { isComposing: true }))
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }))
    await Vue.nextTick()
    const before = [model.value, ...saved]
    field.value = '你'
    field.dispatchEvent(new CompositionEvent('compositionend'))
    await Vue.nextTick()
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    return [before, model.value, saved]
  })
  assert.deepEqual(values, [[''], '你', ['你']])
})

test('M23 old viewer completions cannot refill visible or persisted state', async t => {
  const page = await mount(t)
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><div id="root"></div>' }))
  await page.goto('http://viewer.test/')
  await page.addScriptTag({ path: fileURLToPath(new URL('./node_modules/vue/dist/vue.global.prod.js', import.meta.url)) })
  await page.evaluate(async () => {
    const title = Vue.ref('A')
    const error = Vue.ref('')
    const loading = Vue.ref(false)
    let session = 0
    Vue.createApp({ render: () => Vue.h('p', title.value + error.value) }).mount('#root')
    async function read(promise) {
      const current = session
      loading.value = true
      try {
        const value = await promise
        if (session === current) localStorage.setItem('title', title.value = value)
      } catch {
        if (session === current) error.value = 'failed'
      } finally {
        if (session === current) loading.value = false
      }
    }
    await read(Promise.resolve('A'))
    const one = Promise.withResolvers(), two = Promise.withResolvers()
    const old = Promise.all([read(one.promise), read(two.promise)])
    session++
    title.value = ''
    localStorage.removeItem('title')
    await Vue.nextTick()
    window.cleared = [document.querySelector('p').textContent, localStorage.getItem('title')]
    await read(Promise.resolve('B'))
    one.resolve('A')
    two.reject(Error('late'))
    await old
  })
  assert.deepEqual(await page.evaluate(() => [cleared, localStorage.getItem('title')]), [['', null], 'B'])
  assert.equal(await page.locator('p').textContent(), 'B')
})

// Each page runs real Vuex and Pinia. A single fake service serializes writer decisions.
test('M15 two tabs, reload, reconciliation, Vuex to Pinia switch and rollback', async t => {
  const context = await browser.newContext()
  t.after(() => context.close())
  const files = {
    '/vue.js': 'vue/dist/vue.global.prod.js',
    '/vuex.js': 'vuex/dist/vuex.global.prod.js',
    '/pinia.js': 'pinia/dist/pinia.iife.prod.js'
  }
  let writer = 'vuex'
  const accepted = new Map(), pending = new Set()
  await context.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    assert.equal(url.origin, 'http://migration.test')
    if (files[url.pathname]) return route.fulfill({
      path: fileURLToPath(new URL('./node_modules/' + files[url.pathname], import.meta.url)),
      contentType: 'text/javascript'
    })
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html',
      body: '<div id="app"></div><script src="/vue.js"></script><script src="/vuex.js"></script><script src="/pinia.js"></script>' })
    const { mode, id, value } = request.postDataJSON()
    if (url.pathname === '/switch') {
      if (!pending.size) writer = mode
      return route.fulfill({ json: { writer, unresolved: pending.size } })
    }
    if (url.pathname === '/receipt') {
      if (accepted.has(id)) pending.delete(id)
      return route.fulfill({ json: { value: accepted.get(id) } })
    }
    assert.equal(url.pathname, '/save')
    if (writer !== mode) return route.fulfill({ status: 409, json: { error: 'retired' } })
    if (value === 'invalid') return route.fulfill({ status: 422, json: { error: 'invalid' } })
    assert.ok(!accepted.has(id))
    accepted.set(id, value)
    pending.add(id)
    return route.fulfill({ status: 504, json: { error: 'uncertain' } })
  })
  const a = await context.newPage(), b = await context.newPage()
  const origin = 'http://migration.test'
  await Promise.all([a.goto(origin), b.goto(origin)])
  async function connect(page, mode) {
    await page.evaluate(mode => {
      async function post(url, body) {
        const reply = await fetch(url, { method: 'POST', body: JSON.stringify(body) })
        const result = await reply.json()
        if (!reply.ok) throw Error(result.error)
        return result
      }
      window.change = target => post('/switch', { mode: target })
      async function persist(id, value) {
        try {
          await post('/save', { id, value, mode })
        } catch (error) {
          if (error.message === 'uncertain') localStorage.setItem('pending', id)
          throw error
        }
      }
      const old = Vuex.createStore({
        state: () => ({ value: '' }),
        mutations: { accept(state, text) { state.value = text } },
        actions: {
          save(_, args) { return persist(...args) },
          async restore({ commit }, id) {
            const receipt = await post('/receipt', { id })
            if (receipt.value !== undefined) commit('accept', receipt.value)
            return receipt.value
          }
        }
      })
      const modern = Pinia.defineStore('editor', {
        state: () => ({ value: '' }),
        actions: {
          save(id, value) { return persist(id, value) },
          async restore(id) {
            const receipt = await post('/receipt', { id })
            if (receipt.value !== undefined) this.value = receipt.value
            return receipt.value
          }
        }
      })(Pinia.createPinia())
      const original = mode === 'vuex'
      window.save = async (id, value) => {
        try { return await (original ? old.dispatch('save', [id, value]) : modern.save(id, value)) }
        catch (error) { return error.message }
      }
      window.restore = async () => {
        const id = localStorage.getItem('pending')
        const value = await (original ? old.dispatch('restore', id) : modern.restore(id))
        if (value !== undefined) localStorage.removeItem('pending')
        return value
      }
      Vue.createApp({ render: () => Vue.h('output', original ? old.state.value : modern.value) }).mount('#app')
    }, mode)
  }
  for (const [from, to, id] of [['vuex', 'pinia', 'first'], ['pinia', 'vuex', 'second']]) {
    await connect(a, from)
    await connect(b, from)
    assert.equal(await a.evaluate(() => save('invalid', 'invalid')), 'invalid')
    assert.equal(await a.evaluate(id => save(id, id + ' saved'), id), 'uncertain')
    await a.reload()
    await connect(a, from)
    assert.deepEqual(await b.evaluate(to => change(to), to), { writer: from, unresolved: 1 })
    assert.equal(await a.evaluate(() => restore()), id + ' saved')
    assert.equal(await a.locator('output').textContent(), id + ' saved')
    assert.deepEqual(await b.evaluate(to => change(to), to), { writer: to, unresolved: 0 })
    assert.equal(await b.evaluate(() => save('other', 'stale')), 'retired')
    await Promise.all([a.reload(), b.reload()])
  }
  assert.deepEqual([...accepted], [['first', 'first saved'], ['second', 'second saved']])
  assert.equal(writer, 'vuex')
})

test('R15 removing a forwarding layer preserves isolated drafts and shared confirmation', async t => {
  for (const forward of [true, false]) {
    const page = await mount(t)
    await page.addScriptTag({ path: fileURLToPath(new URL('./node_modules/pinia/dist/pinia.iife.prod.js', import.meta.url)) })
    await page.evaluate(forward => {
      window.calls = []
      const useNotes = Pinia.defineStore('notes', {
        state: () => ({ confirmed: 'old' }),
        actions: {
          async save(value) {
            calls.push(value)
            if (value === 'reject') throw Error('offline')
            this.confirmed = value
          }
        }
      })
      function useDraft(store) {
        const text = Vue.ref(store.confirmed)
        const error = Vue.ref('')
        const gateway = { save: value => store.save(value) }
        async function submit() {
          error.value = ''
          try {
            if (forward) await gateway.save(text.value)
            else await store.save(text.value)
          } catch (reason) { error.value = reason.message }
        }
        return { text, error, submit }
      }
      const Editor = {
        setup() {
          const store = useNotes()
          return { store, ...useDraft(store) }
        },
        template: '<section><input v-model="text"><button @click="text=store.confirmed">Cancel</button>' +
          '<button @click="submit">Save</button><output>{{store.confirmed}}</output><p>{{error}}</p></section>'
      }
      Vue.createApp({ render: () => [Vue.h(Editor), Vue.h(Editor)] }).use(Pinia.createPinia()).mount('#root')
    }, forward)
    const inputs = page.locator('input')
    await inputs.first().fill('cancel')
    await page.getByText('Cancel', { exact: true }).first().click()
    assert.deepEqual(await inputs.evaluateAll(nodes => nodes.map(n => n.value)), ['old', 'old'])
    for (const text of ['new', 'reject']) {
      await inputs.first().fill(text)
      await page.getByText('Save', { exact: true }).first().click()
      assert.deepEqual(await page.locator('output').allTextContents(), ['new', 'new'])
      assert.equal(await inputs.last().inputValue(), 'old')
    }
    assert.equal(await inputs.first().inputValue(), 'reject')
    assert.deepEqual(await page.locator('p').allTextContents(), ['offline', ''])
    assert.deepEqual(await page.evaluate(() => calls), ['new', 'reject'])
  }
})

test('typed field guide | Options parent accepts zero once and resets silently', async t => {
  const { readFileSync } = await import('node:fs')
  const { parse, compileScript } = await import('vue/compiler-sfc')
  const { default: ts } = await import('typescript')
  const guide = readFileSync(new URL('../../skills/vue-quality/references/everyday/contracts.md', import.meta.url), 'utf8')
  const sources = [...guide.matchAll(/```vue\n([\s\S]*?)\n```/g)]
  assert.equal(sources.length, 2)
  const page = await mount(t)
  for (const [i, [, source]] of sources.entries()) {
    const { descriptor, errors } = parse(source)
    assert.deepEqual(errors, [])
    const compiled = compileScript(descriptor, { id: 'field' + i, inlineTemplate: true })
    const code = ts.transpileModule(compiled.content, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
    }).outputText
    await page.addScriptTag({ content: `{
      const exports = {}
      const require = id => id === 'vue' ? Vue : { default: window.AmountField }
      ${code}
      window.${i ? 'Parent' : 'AmountField'} = exports.default
    }` })
  }
  await page.evaluate(template => {
    window.updates = []
    Parent.template = template.replace('v-model:amount="cents"', 'v-model:amount="cents" @update:amount="record"')
    Parent.methods.record = n => window.updates.push(n)
    window.instance = Vue.createApp(Parent).mount('#root')
  }, parse(sources[1][1]).descriptor.template.content)
  const field = page.getByLabel('Amount in cents')
  await field.fill('0')
  await field.blur()
  assert.equal(await page.locator('output').innerText(), '0')
  await page.getByText('Reset').click()
  assert.equal(await field.inputValue(), '18')
  await page.evaluate(() => { instance.cents = 45 })
  assert.equal(await page.locator('output').innerText(), '45')
  assert.deepEqual(await page.evaluate(() => window.updates), [0])
})

test('Vue 2 legacy model | edit, clear, parent reset and edit after rollback', async t => {
  const { readFileSync } = await import('node:fs')
  const md = readFileSync(new URL('../../skills/vue-quality/references/migrate/bridge.md', import.meta.url), 'utf8')
  const old = md.match(/```vue\n([\s\S]*?)\n```/)[1]
  const template = old.match(/<template>([\s\S]*?)<\/template>/)[1]
  const page = await browser.newPage()
  t.after(() => page.close())
  await page.setContent('<main id="mount"></main>')
  await page.addScriptTag({ path: fileURLToPath(new URL('./node_modules/vue2/dist/vue.min.js', import.meta.url)) })
  await page.evaluate(template => {
    window.updates = []
    const app = new Vue({
      data: { name: 'A' },
      components: { OldField: { template, props: { value: { type: String, required: true } } } },
      template: '<OldField v-model="name" @input="record" />',
      methods: { record(value) { window.updates.push(value) } }
    })
    window.legacy = app.$mount('#mount')
  }, template)
  const field = page.locator('input')
  assert.equal(await field.inputValue(), 'A')
  await field.fill('B')
  await field.fill('')
  await page.evaluate(async () => { window.legacy.name = 'C'; await window.legacy.$nextTick() })
  assert.equal(await field.inputValue(), 'C')
  assert.deepEqual(await page.evaluate(() => window.updates), ['B', ''])
  await field.fill('D')
  assert.equal(await page.evaluate(() => window.legacy.name), 'D')
})
