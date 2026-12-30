import assert from 'node:assert/strict'
import { accessSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { launch } from './browser-tools.js'

const url = new URL('../../dist/handbook/index.html', import.meta.url)
const browser = await launch()
try {
  const page = await browser.newPage({ offline: true })
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => { if (!req.url().startsWith('file:')) errors.push(req.url()) })
  await page.goto(url.href)
  const checks = page.locator('article:visible')
  assert.equal(await checks.count(), 84)
  const pdf = await page.getByText('Download fillable PDF').getAttribute('href')
  accessSync(new URL(pdf, url))
  await page.getByLabel('Level').selectOption('R')
  await page.getByRole('searchbox').fill('SOLID')
  assert.equal(await checks.count(), 5)
  await page.getByRole('searchbox').fill('V18')
  assert.equal(await checks.count(), 0)
  await page.goto(url.href + '#V18')
  await page.locator('#V18').waitFor({ state: 'visible' })
  await page.getByLabel('Level').selectOption('V')
  assert.equal(await checks.count(), 18)
  await page.getByRole('button', { name: 'Reset' }).click()
  await page.locator('#M01').waitFor({ state: 'visible' })
  for (const width of [320, 1024]) {
    await page.setViewportSize({ width, height: 768 })
    await page.goto(url.href + '#top')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + width + '.png' })
  }
  await page.addScriptTag({ path: fileURLToPath(new URL('node_modules/axe-core/axe.min.js', import.meta.url)) })
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(v => v.id))
  assert.deepEqual(issues, [])
  assert.deepEqual(errors, [])
  console.log('Offline navigation, filters, mobile layout and automated accessibility checks passed')
} finally {
  await browser.close()
}
