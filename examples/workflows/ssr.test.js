import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h, useId } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createPinia } from 'pinia'
import { useBasket } from './state.js'

function renderCard(owner, message) {
  const pinia = createPinia()
  const basket = useBasket(pinia)
  basket.owner = owner
  const app = createSSRApp({
    async setup() {
      const id = useId()
      await Promise.resolve()
      return () => h('article', [
        h('label', { for: id }, basket.owner),
        h('input', { id }), h('p', message)
      ])
    }
  })
  app.use(pinia)
  return renderToString(app)
}

test('M19 server markup keeps comment text literal', async () => {
  const html = await renderCard('Ada', '<hello>')
  assert.match(html, /<p>&lt;hello&gt;<\/p>/)
})
test('M23 concurrent SSR apps render only their own viewer', async () => {
  const [a, b] = await Promise.all([renderCard('Ada', 'first'), renderCard('Lin', 'second')])
  assert.match(a, /Ada/)
  assert.match(b, /Lin/)
  assert.doesNotMatch(a, /Lin/)
  assert.doesNotMatch(b, /Ada/)
})
test('V10 identical initial renders link the same label and input', async () => {
  const a = await renderCard('Ada', 'hello')
  assert.equal(a, await renderCard('Ada', 'hello'))
  assert.match(a, /for="([^"]+)".*id="\1"/)
})
