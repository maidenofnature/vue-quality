import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { launch, startNitro, accessibility } from './browser-tools.js'

let server, browser
before(async () => {
  server = await startNitro(fileURLToPath(new URL(process.env.VQ_NUXT3 === '1' ? '../nuxt3' : '../nuxt', import.meta.url)))
  browser = await launch()
})
after(async () => {
  await browser?.close()
  await server?.stop()
})

async function visit(t) {
  const page = await browser.newPage()
  const problems = []
  page.on('pageerror', err => problems.push(err.message))
  page.on('console', msg => {
    if (/hydration.*mismatch/i.test(msg.text())) problems.push(msg.text())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(problems, [])
  })
  const requests = []
  page.on('request', r => {
    if (new URL(r.url()).pathname === '/api/books') requests.push(r.url())
  })
  await page.addInitScript(() => {
    // Capture the server-rendered input before the client attaches behavior.
    new MutationObserver((_, observer) => {
      const field = document.querySelector('input')
      if (field) {
        window.originalInput = field
        observer.disconnect()
      }
    }).observe(document, { childList: true, subtree: true })
  })
  const response = await page.goto(server.origin + '/a?reader=Ada')
  assert.match(await response.text(), /<h1[^>]*>Map of the Moon<\/h1>/)
  await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__ != null)
  return { page, requests }
}

test('M23 simultaneous SSR requests use independent state and payloads', async () => {
  const [a, b] = await Promise.all(['a?reader=Ada', 'b?reader=Lin'].map(async path => {
    const response = await fetch(server.origin + '/' + path)
    assert.equal(response.status, 200)
    return response.text()
  }))
  assert.match(a, /Reader: Ada/)
  assert.match(a, /Map of the Moon/)
  assert.match(b, /Atlas of Mars/)
  assert.match(b, /Reader: Lin/)
  assert.doesNotMatch(a, /Reader: Lin|"Lin"|Atlas of Mars/)
  assert.doesNotMatch(b, /Reader: Ada|"Ada"|Map of the Moon/)
})

test('M24 + V10 hydration keeps the server node and avoids a duplicate browser read', async t => {
  const { page, requests } = await visit(t)
  const field = page.getByLabel('Reading note')
  await page.getByText('Reading note', { exact: true }).click()
  assert.equal(await field.evaluate(e => e === window.originalInput && e === document.activeElement), true)
  assert.deepEqual(requests, [])
})

test('M17 client navigation changes the book and keeps reader state', async t => {
  const { page, requests } = await visit(t)
  await page.getByRole('link', { name: 'Next book' }).click()
  await page.getByRole('heading', { name: 'Atlas of Mars' }).waitFor()
  assert.equal(await page.getByText('Reader: Ada').count(), 1)
  assert.equal(requests.filter(url => new URL(url).searchParams.get('id') === 'b').length, 1)
})

test('M23 projections share one book and follow the route together', async t => {
  const { page, requests } = await visit(t)
  const cover = page.getByRole('complementary', { name: 'Cover' })
  assert.equal(await cover.textContent(), 'MAP OF THE MOON')
  assert.deepEqual(requests, [])
  await page.getByRole('link', { name: 'Next book' }).click()
  await page.getByRole('heading', { name: 'Atlas of Mars' }).waitFor()
  assert.equal(await cover.textContent(), 'ATLAS OF MARS')
  assert.deepEqual(requests.map(url => new URL(url).searchParams.get('id')), ['b'])
  await page.goBack()
  await page.getByRole('heading', { name: 'Map of the Moon' }).waitFor()
  assert.equal(await cover.textContent(), 'MAP OF THE MOON')
  assert.ok(requests.length <= 2)
})

test('M14 a failed read gives an explicit retry and recovers', async t => {
  const { page } = await visit(t)
  await page.route('**/api/books?*', route => route.fulfill({ status: 500, json: { message: 'Offline' } }), { times: 1 })
  await page.getByRole('link', { name: 'Next book' }).click()
  await page.getByRole('alert').waitFor()
  await page.getByRole('button', { name: 'Retry' }).click()
  await page.getByRole('heading', { name: 'Atlas of Mars' }).waitFor()
  assert.equal(await page.getByRole('alert').count(), 0)
})

test('M25 + M26 semantic disclosure works with Enter and Space', async t => {
  const { page } = await visit(t)
  const button = page.getByRole('button', { name: 'Details' })
  await page.getByLabel('Reading note').focus()
  const includeControls = process.platform === 'darwin' && browser.browserType().name() === 'webkit'
  await page.keyboard.press(includeControls ? 'Alt+Tab' : 'Tab')
  assert.ok(await button.evaluate(e => document.activeElement === e))
  await page.keyboard.press('Enter')
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  assert.ok(await page.locator('#details').isVisible())
  await page.keyboard.press('Space')
  assert.equal(await button.getAttribute('aria-expanded'), 'false')
  assert.ok(await page.locator('#details').isHidden())
  assert.ok(await button.evaluate(e => document.activeElement === e))
  const results = await accessibility(page)
  assert.deepEqual(results, [])
})

test('M23 request state, hydration and a late completion after changing viewer', async t => {
  const pages = await Promise.all(['Ada', 'Lin'].map(async name => {
    const page = await browser.newPage()
    t.after(() => page.close())
    const response = await page.goto(server.origin + '/viewers?reader=' + name)
    const html = await response.text()
    assert.ok(html.includes(name + ' shelf'))
    assert.ok(!html.includes(name === 'Ada' ? 'Lin' : 'Ada'))
    await page.waitForFunction(() => !!document.querySelector('#__nuxt')?.__vue_app__)
    assert.equal(await page.locator('h1').innerText(), name + ' shelf')
    return page
  }))
  const [a, b] = pages
  await a.getByText('Start read').click()
  assert.equal(await a.getByRole('main').getByRole('status').count(), 1)
  await a.getByText('Change reader').click()
  await a.getByText('Finish read').click()
  assert.equal(await a.locator('h1').innerText(), 'Lin shelf')
  assert.equal(await a.getByRole('main').getByRole('status').count(), 0)
  await a.getByText('Start read').click()
  await a.getByText('Finish read').click()
  assert.equal(await a.locator('h1').innerText(), 'Lin late result')
  assert.equal(await b.locator('h1').innerText(), 'Lin shelf')
})
