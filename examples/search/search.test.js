import test from 'node:test'
import assert from 'node:assert/strict'
import { nextTick } from 'vue'
import { naiveSearch, useSearch } from './search.js'
import { scenario, replay, spinner } from './scenario.js'

test('one search hides the defect', async () => {
  for (const search of [naiveSearch, useSearch]) assert.equal(await replay(search, false), 'A')
})

test('the older response wins only in the naive implementation', async () => {
  assert.equal(await replay(naiveSearch, true), 'A')
  assert.equal(await replay(useSearch, true), 'B')
})

for (const order of ['older first', 'older last']) {
  for (const outcome of ['resolve', 'reject']) {
    test(`${order}, stale ${outcome} leaves the active request alone`, async t => {
      const view = scenario(useSearch)
      t.after(view.stop)
      await view.type('B')
      const [a, b] = view.requests
      assert.equal(a.signal.aborted, true)
      if (order === 'older last') {
        b.resolve(['B'])
        await nextTick()
      }
      a[outcome](['A'])
      await nextTick()
      if (order === 'older first') {
        assert.deepEqual(view.snapshot(), [[], null, true])
        b.resolve(['B'])
        await nextTick()
      }
      assert.deepEqual(view.snapshot(), [['B'], null, false])
    })
  }
}

test('clearing a query invalidates its outstanding work', async t => {
  const view = scenario(useSearch)
  t.after(view.stop)
  await view.type('')
  view.requests[0].resolve(['A'])
  await nextTick()
  assert.equal(view.requests.length, 1)
  assert.deepEqual(view.snapshot(), [[], null, false])
})

test('a current failure is visible and a subsequent query recovers', async t => {
  const view = scenario(useSearch)
  t.after(view.stop)
  const failure = new Error('offline')
  view.requests[0].reject(failure)
  await nextTick()
  assert.deepEqual(view.snapshot(), [[], failure, false])
  await view.type('B')
  assert.deepEqual(view.snapshot(), [[], null, true])
  view.requests[1].resolve(['B'])
  await nextTick()
  assert.deepEqual(view.snapshot(), [['B'], null, false])
})

test('disposing the owner aborts the request and stops the watcher', async () => {
  const view = scenario(useSearch)
  view.stop()
  const stopped = view.snapshot()
  assert.equal(view.requests[0].signal.aborted, true)
  view.requests[0].resolve(['A'])
  await view.type('B')
  assert.equal(view.requests.length, 1)
  assert.deepEqual(view.snapshot(), stopped)
})

test('B owns pending even if A finishes first', async () => {
  assert.equal(await spinner(naiveSearch), 'hidden')
  assert.equal(await spinner(useSearch), 'visible')
})
