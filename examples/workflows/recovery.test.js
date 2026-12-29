// Teaching double. All durable state is simulated in memory across component lifetimes.
import assert from 'node:assert/strict'
import test from 'node:test'
import { createPinia, defineStore } from 'pinia'
import { ref } from 'vue'

function fixture() {
  const orders = new Map()
  const pending = new Set()
  const receipts = new Set()
  let attempts = 0

  function submit({ actor, space, id, quantity }, fault) {
    const key = JSON.stringify([space, actor, id])
    if (fault === 'before commit') throw Error('rejected')
    if (!orders.has(key)) {
      orders.set(key, { number: orders.size + 1, quantity })
      pending.add(key)
    }
    const order = orders.get(key)
    if (order.quantity !== quantity) throw Error('intent conflict')
    if (fault === 'after commit') throw Error('uncertain')
    if (pending.has(key)) {
      attempts++
      if (fault === 'before acceptance') throw Error('pending')
      // The recipient recognizes the same delivery after an acknowledgement is lost.
      receipts.add(key)
      if (fault === 'after acceptance') throw Error('uncertain')
      pending.delete(key)
    }
    if (fault === 'after response') throw Error('uncertain')
    return order.number
  }
  return { submit, counts: () => [orders.size, receipts.size, pending.size], attempts: () => attempts }
}

// One compatibility entry and one new Pinia entry, both backed by the same service.
function client(service, mode) {
  function editor() {
    const saved = ref(null)
    const status = ref('idle')
    function save(action, fault) {
      try {
        saved.value = service.submit(action, fault)
        status.value = 'confirmed'
        return saved.value
      } catch (error) {
        status.value = error.message
        throw error
      }
    }
    return { saved, status, save }
  }
  if (mode === 'legacy') {
    const old = editor()
    return { save: (op, fault) => old.save({ ...op }, fault), get status() { return old.status.value } }
  }
  return defineStore('orders', editor)(createPinia())
}

const command = { space: 'A', actor: 'buyer', id: 'first', quantity: 0 }
const faults = [
  ['before commit', [0, 0, 0], 'rejected'],
  ['after commit', [1, 0, 1], 'uncertain'],
  ['before acceptance', [1, 0, 1], 'pending'],
  ['after acceptance', [1, 1, 1], 'uncertain'],
  ['after response', [1, 1, 0], 'uncertain']
]
for (const [from, to] of [['legacy', 'pinia'], ['pinia', 'legacy']]) {
  for (const [fault, before, state] of faults) {
    test(from + ' to ' + to + ' | ' + fault, () => {
      const service = fixture()
      const initial = client(service, from)
      assert.throws(() => initial.save(command, fault), { message: state })
      assert.equal(initial.status, state)
      assert.deepEqual(service.counts(), before)
      // Only a service that explicitly guarantees replay permits this recovery.
      const replacement = client(service, to)
      for (let i = 0; i < 3; i++) {
        assert.equal(replacement.save(command), 1)
        assert.equal(replacement.status, 'confirmed')
        assert.deepEqual(service.counts(), [1, 1, 0])
      }
      assert.equal(service.attempts(), ['before acceptance', 'after acceptance'].includes(fault) ? 2 : 1)
      assert.throws(() => replacement.save({ ...command, quantity: 3 }), /intent conflict/)
      assert.deepEqual(service.counts(), [1, 1, 0])
      assert.equal(replacement.save({ ...command, id: 'second' }), 2)
      assert.deepEqual(service.counts(), [2, 2, 0])
    })
  }
}
test('negative control | a different actor defeats command identity even with the same ID', () => {
  const service = fixture()
  assert.throws(() => client(service, 'legacy').save(command, 'after response'), /uncertain/)
  const inconsistent = { ...command, actor: 'gateway' }
  assert.equal(client(service, 'pinia').save(inconsistent), 2)
  assert.deepEqual(service.counts(), [2, 2, 0])
})
test('unresolved write | hold until recovery scope and retention are confirmed', () => {
  const service = fixture()
  assert.throws(() => service.submit(command, 'after commit'), /uncertain/)
  function recover(op, policy) {
    if (!policy.retained || !policy.replay || policy.actor !== op.actor || policy.space !== op.space) {
      return 'hold'
    }
    return service.submit(op)
  }
  const policy = { actor: 'buyer', space: 'A', replay: true, retained: true }
  for (const change of [{ actor: 'gateway' }, { space: 'B' }, { retained: false }, { replay: false }]) {
    assert.equal(recover(command, { ...policy, ...change }), 'hold')
    assert.deepEqual(service.counts(), [1, 0, 1])
  }
  assert.equal(recover(command, policy), 1)
  assert.deepEqual(service.counts(), [1, 1, 0])
})
