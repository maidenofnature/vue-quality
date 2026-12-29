// Full built applications, using disposable directories prepared as in README.md.
import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { launch, startNitro } from '../browser-tools.js'

const root = process.env.VQ_APPS
let browser
before(async () => { browser = await launch() })
after(async () => { await browser?.close() })

async function open(server, path) {
  const page = await browser.newPage({ serviceWorkers: 'block' })
  page.setDefaultTimeout(9000)
  await page.route('**/*', route => new URL(route.request().url()).origin === server.origin
    ? route.continue() : route.abort())
  const response = await page.goto(server.origin + path)
  assert.equal(response.status(), 200)
  await page.waitForFunction(() => !!document.querySelector('#__nuxt')?.__vue_app__)
  return { page, html: await response.text() }
}

test('Nuxt Dashboard | rendered list filters by username and restores the roster', async t => {
  const server = await startNitro(join(root, 'dash'))
  t.after(() => server.stop())
  const { page, html } = await open(server, '/settings/members')
  t.after(() => page.close())
  assert.match(html, /Baptiste Leproux/)
  const search = page.getByPlaceholder('Search members')
  const rows = page.locator('li').filter({ hasText: 'Baptiste Leproux' })
  await rows.first().waitFor()
  const other = page.getByText('Anthony Fu', { exact: true })
  await other.first().waitFor()
  await search.fill('LARBISH')
  await other.first().waitFor({ state: 'hidden' })
  assert.equal(await rows.count(), 1)
  await search.fill(' LARBISH ')
  await rows.first().waitFor({ state: 'hidden' })
  assert.equal(await rows.count(), 0)
  await search.fill('')
  await other.first().waitFor()
  assert.equal(await rows.count(), 1)
})

test('Nuxt Hacker News | SSR, middleware and client navigation survive 3 → 4 → 3', async t => {
  const requests = []
  const api = createServer((req, res) => {
    requests.push(req.url)
    res.setHeader('content-type', 'application/json')
    const data = req.url.includes('stories') ? [7] : {
      id: 7, title: 'Pine Orchard', type: 'story', score: 9, time: 1600000000,
      by: 'Reader', url: 'item?id=7', kids: []
    }
    res.end(JSON.stringify(data))
  })
  api.listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => api.close())
  const outcomes = []
  for (const dir of ['hn3','hn4','hn3']) {
    const server = await startNitro(join(root, dir), { HN_API_BASE: 'http://127.0.0.1:' + api.address().port })
    try {
      const redirect = await fetch(server.origin + '/badfeed/1', { redirect: 'manual' })
      assert.ok([301,302,307,308].includes(redirect.status))
      assert.equal(new URL(redirect.headers.get('location'),server.origin).pathname, '/news/1')
      const { page, html } = await open(server, '/news/1')
      try {
        assert.match(html, /Pine Orchard/)
        const link = page.locator('.title a').first()
        assert.equal(await link.getAttribute('href'), '/item/7')
        await link.click()
        await page.waitForURL('**/item/7')
        await page.locator('h1').first().waitFor()
        const title = await page.locator('h1').first().textContent()
        assert.equal(title, 'Pine Orchard')
        await page.goBack()
        await link.waitFor()
        outcomes.push([redirect.status, title, new URL(page.url()).pathname, await link.textContent()])
      } finally { await page.close() }
    } finally { await server.stop() }
  }
  assert.ok(requests.some(p => p === '/item/7.json'))
  assert.deepEqual(outcomes[0], outcomes[1])
  assert.deepEqual(outcomes[1], outcomes[2])
})
