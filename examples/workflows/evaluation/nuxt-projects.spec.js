// Opt-in local mounts. Only compile the named public Git objects at the reviewed revisions.
import { before, after, test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { parse, compileScript } from 'vue/compiler-sfc'
import { launch } from '../browser-tools.js'
import pins from '../projects.json' with { type: 'json' }

function source(project, file) {
  const cwd = project === 'dashboard' && process.env.VQ_DASHBOARD || join(process.env.VQ_PROJECTS, project)
  return execFileSync('git', ['show', pins[project] + ':app/' + file], { cwd, encoding: 'utf8' })
}
const nav = source('hackernews', 'components/ItemListNav.vue')
const comment = source('hackernews', 'components/PostComment.vue')
const story = source('hackernews', 'components/PostItem.vue')
const utils = source('hackernews', 'utils/index.ts')
const feed = source('hackernews', 'pages/[feed]/[page].vue')
const store = source('hackernews', 'composables/store.ts')
const members = source('dashboard', 'components/settings/MembersList.vue')
const settings = source('dashboard', 'pages/settings/members.vue')
const period = source('dashboard', 'components/home/HomePeriodSelect.vue')

const js = input => ts.transpileModule(input, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText
function compiled(name, text) {
  const { descriptor, errors } = parse(text, { filename: name + '.vue' })
  assert.deepEqual(errors, [])
  return js(compileScript(descriptor, { id: name, inlineTemplate: true }).content)
}
function change(text, from, to) {
  assert.equal(text.split(from).length, 2, from)
  return text.replace(from, to)
}

let browser
before(async () => { browser = await launch() })
after(async () => browser?.close())

async function open(t, components) {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  t.after(async () => { await page.close(); assert.deepEqual(errors, []) })
  page.setDefaultTimeout(4500)
  await page.route('**/*', route => route.abort())
  await page.setContent('<main id="root"></main>')
  for (const file of ['vue/dist/vue.global.js', 'date-fns/cdn.min.js']) {
    await page.addScriptTag({ path: fileURLToPath(new URL('../node_modules/' + file, import.meta.url)) })
  }
  await page.addScriptTag({ content: `
    const { ref, computed, watch, nextTick, h, createApp } = Vue
    const components = {}
    const events = []
    const require = id => ({ vue: Vue, 'date-fns': window.dateFns })[id]
    const utils = (() => { const exports = {}; ${js(utils)}; return exports })()
    const { isAbsolute, host, timeAgo } = utils
    function render(name, data) {
      const props = Vue.reactive(data)
      const app = createApp(() => h(components[name], props))
      for (const [key, c] of Object.entries(components)) app.component(key, c)
      app.component('NuxtLink', { props: ['to'], setup: (p, ctx) => () => h('a', { href: p.to }, ctx.slots.default()) })
      app.component('USelect', { props: ['items', 'modelValue'], setup: p => () => h('output', p.items.join(',')) })
      for (const tag of ['UAvatar', 'UDropdownMenu', 'UButton']) app.component(tag, { render: () => null })
      Object.assign(app.config.globalProperties, utils)
      app.mount('#root')
      return props
    }
  ` })
  for (const [name, text] of Object.entries(components)) {
    await page.addScriptTag({ content: `{const exports = {}; ${compiled(name, text)}; components.${name} = exports.default }` })
  }
  return page
}

async function pager(t, sfc, name = 'Pager') {
  const page = await open(t, { [name]: sfc })
  return page.evaluate(async name => {
    const props = render(name, { feed: 'news', page: 1, maxPage: 3 })
    const visits = []
    for (const [page, maxPage] of [[1, 3], [2, 3], [3, 3], [3, 4]]) {
      Object.assign(props, { page, maxPage })
      await nextTick()
      visits.push([Array.from(document.links, a => a.getAttribute('href')), !!document.querySelector('strong')])
    }
    return visits
  }, name)
}
const links = [['/news/2'], ['/news/1', '/news/3'], ['/news/2'], ['/news/2', '/news/4']]
test('HN development | reactive end of feed marker', async t => {
  const result = await pager(t, change(nav, '<span class="page">', '<strong v-if="page === maxPage">End</strong><span class="page">'))
  assert.deepEqual(result.map(r => r[1]), [false, false, true, false])
  assert.deepEqual(result.map(r => r[0]), links)
})
test('HN review | equality introduces one extra link only at the last page', async t => {
  const result = await pager(t, change(nav, 'props.page <', 'props.page <='))
  assert.deepEqual(result.map(r => r[0]), [links[0], links[1], ['/news/2', '/news/4'], links[3]])
})
test('HN audit | getFeed and page loading conflate empty and absent', async () => {
  const selector = store.slice(store.indexOf('export function getFeed'), store.indexOf('export function fetchFeed'))
  const { getFeed } = await import('data:text/javascript,' + encodeURIComponent(ts.transpile(selector, { module: ts.ModuleKind.ESNext })))
  assert.ok(feed.includes('getFeed(state.value, { page: pageNo.value, feed: feed.value }) || []'))
  assert.ok(feed.includes('computed(() => items.value.length === 0)'))
  for (const [ids, expected] of [[[], true], [undefined, true], [[5], false]]) {
    const rows = getFeed({ feeds: { news: { 1: ids } }, items: { 5: { id: 5 } } }, { feed: 'news', page: 1 }) || []
    assert.equal(rows.length === 0, expected)
  }
})
async function thread(t, source = comment) {
  const page = await open(t, { PostComment: source })
  await page.evaluate(() => {
    const item = (id, comments = []) => ({ id, comments, content: 'Test', user: 'user' + id, time: 0 })
    render('PostComment', { comment: item(1, [item(2, [item(3)]), item(4)]) })
  })
  return page
}
test('HN cleanup | page registration and recursive descendant', async t => {
  assert.match(source('hackernews', 'pages/item/[id].vue'), /<PostComment/)
  const page = await thread(t)
  assert.equal(await page.locator('.comment').count(), 4)
})
test('HN readability | preserve singular and plural with renamed argument', async t => {
  const updated = comment.replace(/\bn\b/g, 'count')
  assert.notEqual(updated, comment)
  for (const src of [comment, updated]) {
    const toggles = (await thread(t, src)).locator('.toggle a')
    await toggles.nth(1).click()
    await toggles.first().click()
    assert.deepEqual((await toggles.allTextContents()).map(s => s.trim()), ['[+] 2 replies collapsed', '[+] 1 reply collapsed'])
  }
})
test('HN refactor | extracted pluralizer leaves two open flags independent', async t => {
  const helper = comment.match(/function pluralize[^}]+}/)[0]
  const moved = '<script lang="ts">\n' + helper + '\n</script>\n' + change(comment, helper, '')
  const toggles = (await thread(t, moved)).locator('.toggle a')
  await toggles.nth(1).click()
  assert.deepEqual((await toggles.allTextContents()).map(s => s.trim()), ['[-]', '[+] 1 reply collapsed'])
})
test('HN modern | 3.5 destructured computed sees parent updates', async t => {
  const next = nav.replace('const props =', 'const { page, feed, maxPage } =').replaceAll('props.', '')
  assert.deepEqual((await pager(t, next)).map(r => r[0]), links)
})
test('HN test | real pager links change on one mounted instance', async t => {
  assert.deepEqual((await pager(t, nav)).map(r => r[0]), links)
})
test('HN presentation | both title branches keep literal text', async t => {
  const page = await open(t, { PostItem: story })
  const results = await page.evaluate(async () => {
    const props = render('PostItem', { item: { title: '<b>News</b>', url: '', id: 8, type: 'job', time: 0 } })
    const seen = []
    for (const [url, title] of [['', 'News'], ['https://example.test/', 'News'],
      ['', '<b>News</b>'], ['https://example.test/', '<b>News</b>']]) {
      props.item.title = title
      props.item.url = url
      await nextTick()
      const a = document.querySelector('.title a')
      seen.push([a.textContent, a.getAttribute('href'), !!a.querySelector('b')])
    }
    return seen
  })
  assert.deepEqual(results, [
    ['News', '/item/8', false], ['News', 'https://example.test/', false],
    ['<b>News</b>', '/item/8', false], ['<b>News</b>', 'https://example.test/', false]
  ])
})
test('HN migration | both prop names give the original links', async t => {
  const updated = nav.replace('maxPage: number', 'maxPage?: number\n  lastPage?: number')
    .replace('props.maxPage', '(props.lastPage ?? props.maxPage)')
    .replace('{{ maxPage }}', '{{ lastPage ?? maxPage }}')
  for (const key of ['maxPage', 'lastPage']) {
    const page = await open(t, { Pager: updated })
    const actual = await page.evaluate(key => {
      render('Pager', { feed: 'news', page: 3, [key]: 3 })
      return [document.links.length, document.querySelector('.page').textContent]
    }, key)
    assert.deepEqual(actual, [1, '3 / 3'])
  }
})
test('HN teaching | child state survives parent v-show', async t => {
  const toggles = (await thread(t)).locator('.toggle a')
  await toggles.nth(1).click()
  await toggles.first().click()
  assert.equal(await toggles.nth(1).isVisible(), false)
  await toggles.first().click()
  assert.equal((await toggles.nth(1).textContent()).trim(), '[+] 1 reply collapsed')
})

// Run the page's actual computed declaration with supplied refs. No network or app plugins.
import { computed, ref } from 'vue'
const expression = settings.slice(settings.indexOf('const filteredMembers'), settings.indexOf('</script>'))
const roster = [{ name: 'Ada', username: 'alpha' }, { name: 'Pat', username: 'beta' }]
function filtered(text) {
  const q = ref('')
  const result = Function('computed', 'q', 'members', text + '\nreturn filteredMembers')(computed, q, ref(roster))
  return query => { q.value = query; return result.value.map(m => m.username) }
}
test('Dashboard development | trim the query and preserve both fields', () => {
  const read = filtered(change(expression, 'q.value.toLowerCase()', 'q.value.trim().toLowerCase()'))
  assert.deepEqual(read(' ADA '), ['alpha'])
  assert.deepEqual(read('  BeTA'), ['beta'])
  assert.deepEqual(read(' '), ['alpha', 'beta'])
})
test('Dashboard audit | filtering retains roles and the template has one-way binding', () => {
  assert.deepEqual(filtered(expression)('pAt'), ['beta'])
  assert.match(members, /:model-value="member.role"/)
  assert.doesNotMatch(members, /update:model-value|v-model=|member\.role\s*=/)
})
test('Dashboard cleanup | caller uses the component and the original template renders', async t => {
  assert.match(settings, /<SettingsMembersList :members="filteredMembers"/)
  const page = await open(t, { SettingsMembersList: members })
  await page.evaluate(members => render('SettingsMembersList', { members }), roster)
  assert.equal(await page.locator('li').count(), 2)
})
test('Dashboard readability | named predicate preserves case folding and spaces', () => {
  const original = filtered(expression)
  const next = filtered(change(expression, 'return members.value.filter(member =>', 'const matches = member =>')
    .replace('includes(search))\n', 'includes(search)\n  return members.value.filter(matches)\n'))
  for (const q of ['', ' adA ', 'ADA', 'bet', 'zzz']) assert.deepEqual(next(q), original(q))
})
test('Dashboard presentation | name and username stay literal', async t => {
  const page = await open(t, { MembersList: members })
  await page.evaluate(() => {
    render('MembersList', { members: [
      { name: '<b>Pat</b>', username: '<b>Sam</b>' }, { name: 'Ada', username: 'alpha' }
    ] })
  })
  assert.deepEqual(await page.locator('p').allTextContents(), ['<b>Pat</b>', '<b>Sam</b>', 'Ada', 'alpha'])
  assert.equal(await page.locator('li b').count(), 0)
})

async function ranges(t, days, selected = 'weekly', sfc = period, key = 'modelValue') {
  const page = await open(t, { HomePeriodSelect: sfc })
  return page.evaluate(async ({ days, selected, key }) => {
    const range = n => ({ start: new Date(2025, 0, 1), end: new Date(2025, 0, n) })
    const props = render('HomePeriodSelect', { range: range(days[0]), [key]: selected,
      ['onUpdate:' + key]: value => { events.push(value); props[key] = value } })
    const results = []
    for (const [i, n] of days.entries()) {
      if (i) props.range = range(n)
      await nextTick()
      results.push([document.querySelector('output').textContent, props[key], ...events])
    }
    return results
  }, { days, selected, key })
}
test('Dashboard review | eight inclusive dates gain an extra choice', async t => {
  const next = change(period, 'length <= 8', 'length < 8')
  const options = results => results.map(row => row[0])
  assert.deepEqual(options(await ranges(t, [7, 8, 9], 'daily')), ['daily', 'daily', 'daily,weekly'])
  assert.deepEqual(options(await ranges(t, [7, 8, 9], 'daily', next)), ['daily', 'daily,weekly', 'daily,weekly'])
})
test('Dashboard refactor | pure period function preserves both cutoffs', async t => {
  const start = period.indexOf('const periods =')
  const end = period.indexOf('// Ensure')
  const pure = period.slice(start, end).replace('const periods = computed<Period[]>(() => {',
    'function choices(n: number) {').replaceAll('days.value.length', 'n').replace('})',
    '}\nconst periods = computed(() => choices(days.value.length))')
  const days = [8, 9, 31, 32, 7]
  assert.deepEqual(await ranges(t, days, 'daily', change(period, period.slice(start, end), pure)),
    await ranges(t, days, 'daily'))
})
test('Dashboard testing | one corrective event, no echo', async t => {
  assert.deepEqual(await ranges(t, [12, 9, 8, 7]), [
    ['daily,weekly', 'weekly'], ['daily,weekly', 'weekly'], ['daily', 'daily', 'daily'], ['daily', 'daily', 'daily']
  ])
})
test('Dashboard modern | 3.3 defaults leave a raw macro, 3.5 emits a model helper', async () => {
  const { default: legacy } = await import('compiler-33')
  const descriptor = legacy.parse(period, { filename: 'Period.vue' }).descriptor
  assert.match(legacy.compileScript(descriptor, { id: 'legacy' }).content, /defineModel</)
  assert.match(compiled('Period', period), /update:modelValue/)
})
test('Dashboard migration | default and named update payloads agree', async t => {
  const named = change(period, 'defineModel<Period>(', "defineModel<Period>('period', ")
  const original = await ranges(t, [12, 7])
  assert.deepEqual(await ranges(t, [12, 7], 'weekly', named, 'period'), original)
  assert.deepEqual(await ranges(t, [12, 7]), original)
})
test('Dashboard teaching | initial invalid value stays until range update', async t => {
  assert.deepEqual(await ranges(t, [5, 6]), [['daily', 'weekly'], ['daily', 'daily', 'daily']])
})
