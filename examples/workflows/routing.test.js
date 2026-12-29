import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRouter, createMemoryHistory, isNavigationFailure, NavigationFailureType } from 'vue-router'
import { watch, nextTick } from 'vue'

async function setup() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/orders/:id', component: { render: () => null } },
      { path: '/latest', redirect: '/orders/2' }
    ]
  })
  await router.push('/orders/1')
  return router
}

test('M17 one observer sees new IDs and ignores unrelated query updates', async t => {
  const router = await setup()
  const ids = []
  const stop = watch(() => router.currentRoute.value.params.id, id => ids.push(id), { immediate: true })
  t.after(stop)
  await router.push('/orders/1?page=3')
  await router.push('/orders/2')
  await nextTick()
  assert.deepEqual(ids, ['1', '2'])
})
test('M18 an aborted navigation keeps the previous route', async () => {
  const router = await setup()
  router.beforeEach(() => false)
  const result = await router.push('/orders/2')
  assert.ok(isNavigationFailure(result, NavigationFailureType.aborted))
  assert.equal(router.currentRoute.value.path, '/orders/1')
})
test('M18 redirect succeeds but the final path differs from the request', async () => {
  const router = await setup()
  const result = await router.push('/latest')
  assert.equal(result, undefined)
  assert.equal(router.currentRoute.value.path, '/orders/2')
  assert.equal(router.currentRoute.value.redirectedFrom.path, '/latest')
})
test('M18 repeated navigation is a duplicate, distinct from an aborted guard', async () => {
  const router = await setup()
  const result = await router.push('/orders/1')
  assert.ok(isNavigationFailure(result, NavigationFailureType.duplicated))
})
