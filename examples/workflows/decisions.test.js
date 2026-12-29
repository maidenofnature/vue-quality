import test from 'node:test'
import assert from 'node:assert/strict'
import { ref, computed, effectScope, nextTick } from 'vue'
import { quantityChange } from './quantity.js'
import { useAddressEditor } from './state.js'

test('M04 omission, clear and zero have different wire meanings', () => {
  assert.deepEqual(quantityChange('', false), {})
  assert.deepEqual(quantityChange(' ', true), { quantity: null })
  assert.deepEqual(quantityChange('0', true), { quantity: 0 })
  assert.deepEqual(quantityChange(' 07 ', true), { quantity: 7 })
  for (const token of ['1e2', '1.0', '0x10', '9007199254740992', '-1']) {
    assert.throws(() => quantityChange(token, true), RangeError)
  }
  assert.throws(() => quantityChange(0, true), TypeError)
})

test('R01 same-record refresh preserves a dirty draft until Cancel', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const confirmed = ref({ id: 8, address: { city: 'Bern' } })
  const summary = computed(() => confirmed.value.address.city)
  const editor = scope.run(() => useAddressEditor(confirmed, async () => { throw Error('rejected') }))
  editor.draft.value.city = 'Lisbon'
  confirmed.value = { id: 8, address: { city: 'Oslo' } }
  await nextTick()
  await editor.submit()
  assert.equal(editor.error.value.message, 'rejected')
  assert.equal(editor.draft.value.city, 'Lisbon')
  assert.equal(summary.value, 'Oslo')
  editor.reset()
  assert.equal(editor.draft.value.city, 'Oslo')
  assert.equal(editor.error.value, null)
})

test('R12 a checkout policy change preserves invoice policy and a common revision guard', () => {
  const amounts = [5, 5]
  const byLine = rows => rows.reduce((total, cents) => total + Math.round(cents / 10), 0)
  const byOrder = rows => Math.round(rows.reduce((a, b) => a + b, 0) / 10)
  const makeSubmit = policy => (revision, rows) => {
    if (revision !== 2) throw Error('stale')
    return policy(rows)
  }
  const invoice = makeSubmit(byLine)
  for (const [policy, result] of [[byLine, 2], [byOrder, 1]]) {
    const checkout = makeSubmit(policy)
    assert.equal(checkout(2, amounts), result)
    assert.equal(invoice(2, amounts), 2)
    for (const save of [invoice, checkout]) assert.throws(() => save(1, amounts), /stale/)
  }
})
