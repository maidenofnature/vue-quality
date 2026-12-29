import test from 'node:test'
import assert from 'node:assert/strict'
import { ref, effectScope, nextTick } from 'vue'
import { createPinia, storeToRefs } from 'pinia'
import { useBasket, useAddressEditor } from './state.js'

function editor(t, save = async () => {}) {
  const selected = ref({ id: 1, address: { city: 'Bern' } })
  const scope = effectScope()
  t.after(() => scope.stop())
  return { selected, ...scope.run(() => useAddressEditor(selected, save)) }
}

test('M03 cancel discards the edited city and leaves the parent intact', t => {
  const e = editor(t)
  e.draft.value.city = 'Rome'
  assert.equal(e.selected.value.address.city, 'Bern')
  e.reset()
  assert.equal(e.draft.value.city, 'Bern')
})
test('M07 replacing the selected ID starts a fresh draft', async t => {
  const e = editor(t)
  e.draft.value.city = 'Rome'
  e.selected.value = { id: 2, address: { city: 'Oslo' } }
  await nextTick()
  assert.equal(e.draft.value.city, 'Oslo')
})
test('M15 two submissions during one write send one detached payload', async t => {
  const calls = []
  const e = editor(t, async (...args) => calls.push(args))
  const first = e.submit()
  e.draft.value.city = 'Rome'
  await e.submit()
  await first
  assert.deepEqual(calls, [[1, { city: 'Bern' }]])
  assert.equal(e.pending.value, false)
})
test('M14 rejected save releases the lock and keeps a retryable draft', async t => {
  let n = 0
  const e = editor(t, async () => { if (!n++) throw Error('offline') })
  e.draft.value.city = 'Rome'
  await e.submit()
  assert.equal(e.error.value.message, 'offline')
  assert.equal(e.draft.value.city, 'Rome')
  await e.submit()
  assert.equal(n, 2)
  assert.equal(e.error.value, null)
})
test('M09 a plain destructured array stays stale after store replacement', () => {
  const basket = useBasket(createPinia())
  const { items: snapshot } = basket
  const { items } = storeToRefs(basket)
  basket.items = ['book']
  assert.deepEqual(snapshot, [])
  assert.deepEqual(items.value, ['book'])
})
test('R23 logout resets the setup store without changing another app', () => {
  const a = useBasket(createPinia())
  const b = useBasket(createPinia())
  a.owner = 'A'
  b.owner = 'B'
  a.items.push('one')
  a.$reset()
  assert.equal(a.owner, null)
  assert.deepEqual(a.items, [])
  assert.equal(b.owner, 'B')
})

test('M14 A to B to A cannot attach the first session failure to a fresh draft', async t => {
  const request = Promise.withResolvers()
  const e = editor(t, () => request.promise)
  const first = e.selected.value
  const saving = e.submit()
  e.selected.value = { id: 2, address: { city: 'Oslo' } }
  await nextTick()
  e.selected.value = first
  await nextTick()
  e.draft.value.city = 'Riga'
  request.reject(Error('old save'))
  const late = await saving
  assert.equal(late.id, 1)
  assert.equal(late.reason.message, 'old save')
  assert.equal(e.error.value, null)
  assert.equal(e.draft.value.city, 'Riga')
  assert.equal(e.pending.value, false)
})

test('M03 same-turn selection and submit can only send a matching draft', async t => {
  const calls = []
  const e = editor(t, async (...args) => calls.push(args))
  e.selected.value = { id: 2, address: { city: 'Oslo' } }
  await e.submit()
  assert.deepEqual(calls, [[2, { city: 'Oslo' }]])
})

test('M14 cancelling a draft invalidates its eventual failure even on the same ID', async t => {
  const request = Promise.withResolvers()
  const e = editor(t, () => request.promise)
  const saving = e.submit()
  e.reset()
  request.reject(Error('old save'))
  await saving
  assert.equal(e.error.value, null)
})
