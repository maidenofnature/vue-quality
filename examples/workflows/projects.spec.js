// These characterize specific upstream snapshots. Passing reproduces a behavior,
// including known limitations. See docs/evaluation.md for the intended outcomes.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { accessibility, launch, startNitro } from './browser-tools.js'
import pins from './projects.json' with { type: 'json' }

const root = path.resolve(process.env.VQ_PROJECTS || '.')
let browser, api, nuxt
before(async () => {
  for (const [folder, pin] of Object.entries(pins)) {
    if (folder === "dashboard") continue
    const cwd = path.join(root, folder)
    assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim(), pin)
  }
  browser = await launch()
  console.log('Engine', browser.browserType().name(), browser.version())
  const app = path.join(root, 'hackernews')
  const mock = await import(pathToFileURL(path.join(app, 'test/e2e/mock-hn.ts')))
  api = await mock.startMockHackerNews()
  nuxt = await startNitro(app, { HN_API_BASE: api.url })
})
after(async () => {
  await browser?.close()
  await nuxt?.stop()
  await api?.close()
})

async function open(t, project, route = '/', width = 1000, failComments = false) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, serviceWorkers: 'block' })
  t.after(() => page.close())
  page.setDefaultTimeout(10000)
  const isNuxt = project === 'hackernews'
  const origin = isNuxt ? nuxt.origin : 'http://localhost:5173'
  const dist = path.join(root, project, 'dist')
  const warnings = []
  page.on('console', m => { if (/hydration.*mismatch/i.test(m.text())) warnings.push(m.text()) })
  await page.route('**/*', request => {
    const url = new URL(request.request().url())
    if (url.origin !== origin) return request.abort()
    if (isNuxt) {
      if (failComments && url.pathname === '/api/hn/item') {
        return request.fulfill({ status: 500, json: { message: 'Fixture failure' } })
      }
      return request.continue()
    }
    const pathname = url.pathname === '/' || url.pathname === '/list-converter' ? '/index.html' : url.pathname
    const file = path.resolve(dist, '.' + pathname)
    if (!file.startsWith(dist + path.sep)) return request.abort()
    return request.fulfill({ path: file }).catch(() => request.abort())
  })
  const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded' })
  assert.equal(response.status(), 200)
  if (isNuxt) {
    t.after(() => assert.deepEqual(warnings, []))
    await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__ != null)
  }
  return page
}

test('IT-Tools | compare whitespace and exact duplicates', async t => {
  const page = await open(t, 'it-tools', '/list-converter')
  const input = page.locator('[data-test-id=input]')
  const result = page.locator('[data-test-id=area-content]')
  await input.fill('apple\napple')
  await page.waitForFunction(() => document.querySelector('[data-test-id=area-content]')?.innerText.trim() === 'apple')
  await input.fill('apple\n apple\napple')
  await page.waitForFunction(() => document.querySelector('[data-test-id=area-content]')?.innerText.trim() === 'apple, apple')
  assert.equal((await result.innerText()).trim(), 'apple, apple')
  await page.locator('[data-test-id=removeDuplicates]').click()
  await page.waitForFunction(() => document.querySelector('[data-test-id=area-content]')?.innerText.trim() === 'apple, apple, apple')
  console.log('List converter axe:', await accessibility(page))
})

test('IT-Tools | available sort choices and selection after reload', async t => {
  const page = await open(t, 'it-tools', '/list-converter')
  const input = page.locator('[data-test-id=input]')
  await input.fill('b\na\nc')
  const select = page.locator('[data-test-id=sortList] .c-select-input')
  await select.click()
  const options = page.locator('[data-test-id=sortList] .c-select-dropdown-option')
  assert.deepEqual(await options.allTextContents(), ['Sort ascending', 'Sort descending'])
  await options.first().click()
  await page.reload()
  await input.fill('b\na\nc')
  await page.waitForFunction(() => document.querySelector('[data-test-id=area-content]')?.innerText.trim() === 'a, b, c')
  assert.match(await select.innerText(), /ascending/)
})

test('Vue REPL | compare one isolated drag with rendered dimensions', async t => {
  const page = await open(t, 'repl')
  const drag = page.locator('.dragger')
  await drag.waitFor()
  const width = () => page.locator('.iframe-container').evaluate(el => el.offsetWidth)
  const initial = await width()
  const box = await drag.boundingBox()
  await page.mouse.move(box.x + 5, box.y + 100)
  await page.mouse.down()
  await page.mouse.move(box.x + 105, box.y + 100, { steps: 1 })
  const actual = await width()
  const shown = await page.locator('.view-size').innerText()
  console.log({ initial, actual, shown })
  assert.ok(actual < initial - 90)
  assert.equal(parseInt(shown, 10), initial)
  await page.mouse.up()
  console.log('REPL axe:', await accessibility(page))
})

test('Vue REPL | keyboard focus when output is visually hidden', async t => {
  const page = await open(t, 'repl', '/', 600)
  const toggle = page.locator('button.toggler')
  await toggle.click()
  await toggle.click()
  await toggle.focus()
  await page.keyboard.press('Shift+Tab')
  const focus = await page.evaluate(() => {
    const target = document.activeElement
    const pane = target.closest('.right')
    return { target: target.tagName, pointerEvents: pane && getComputedStyle(pane).pointerEvents }
  })
  console.log(focus)
  assert.equal(focus.target, 'IFRAME')
  assert.equal(focus.pointerEvents, 'none')
})

test('Nuxt Hacker News | a pointer can collapse the reply but Tab skips its toggle', async t => {
  const page = await open(t, 'hackernews', '/item/100')
  const reply = page.getByText('A nested reply', { exact: true })
  const toggle = page.locator('.comment .toggle a').first()
  await reply.waitFor()
  await page.getByRole('link', { name: 'commenter', exact: true }).focus()
  // macOS WebKit uses Option+Tab to include links in sequential navigation.
  const includeLinks = process.platform === 'darwin' && browser.browserType().name() === 'webkit'
  await page.keyboard.press(includeLinks ? 'Alt+Tab' : 'Tab')
  assert.equal(await toggle.evaluate(el => el === document.activeElement), false)
  const focused = await page.evaluate(() => document.activeElement.getAttribute('href'))
  console.log('After commenter → Tab:', focused)
  assert.equal(focused, '/user/nested')
  assert.equal(await toggle.getAttribute('href'), null)
  assert.equal(await toggle.getAttribute('aria-expanded'), null)
  await toggle.click()
  await reply.waitFor({ state: 'hidden' })
  await toggle.click()
  await reply.waitFor()
  console.log('Story axe:', await accessibility(page))
})

test('Nuxt Hacker News | cached story and failed comments request', async t => {
  const page = await open(t, 'hackernews', '/', 1000, true)
  const failed = page.waitForResponse(r => r.url().includes('/api/hn/item') && r.status() === 500)
  await page.locator('.comments-link a[href="/item/100"]').click()
  await failed
  await page.getByText('No comments yet.', { exact: true }).waitFor()
  assert.equal(await page.locator('h1').innerText(), 'A top story')
  assert.equal(await page.getByRole('button', { name: /retry/i }).count(), 0)
})
