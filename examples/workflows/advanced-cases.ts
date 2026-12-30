import { computed, defineComponent, effectScope, h, nextTick, onScopeDispose,
  provide, readonly, ref, watch, watchEffect, Teleport } from 'vue'
import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { currencyKey, useCurrency } from './currency'

function provideCurrency(initial: string) {
  const code = ref(initial)
  provide(currencyKey, {
    code: readonly(code),
    choose(next) { if (next === 'GBP') code.value = next }
  })
}
const Consumer = defineComponent(() => {
  const money = useCurrency()
  return () => h('button', { onClick: () => money.choose('GBP') }, money.code.value)
})

test('injection finds the nearest owner without modifying outside siblings', async () => {
  const Group = defineComponent(() => {
    provideCurrency('EUR')
    return () => h(Consumer)
  })
  const wrapper = mount(defineComponent(() => {
    provideCurrency('USD')
    return () => [h(Group), h(Consumer)]
  }))
  const values = () => wrapper.findAll('button').map(el => el.text())
  expect(values()).toEqual(['EUR', 'USD'])
  await wrapper.get('button').trigger('click')
  expect(values()).toEqual(['GBP', 'USD'])
  wrapper.unmount()
})

test('a missing owner produces an actionable error', () => {
  expect(() => mount(Consumer, { global: { config: { warnHandler() {} } } }))
    .toThrow('Provide currency at the editor boundary')
})

test('scopes release only their own listeners', () => {
  const subscribers = new Set<() => void>()
  const messages: string[] = []
  function connect(name: string) {
    const scope = effectScope()
    scope.run(() => {
      const notify = () => { messages.push(name) }
      subscribers.add(notify)
      onScopeDispose(() => subscribers.delete(notify))
    })
    return scope
  }
  const a = connect('a'), b = connect('b')
  subscribers.forEach(fn => fn())
  a.stop()
  subscribers.forEach(fn => fn())
  b.stop()
  expect(messages).toEqual(['a', 'b', 'b'])
  expect(subscribers.size).toBe(0)
})

test('depth one covers array mutations without item edits and once stops', async () => {
  const rows = ref([{ id: 1 }])
  const counts: number[] = []
  const stop = watch(rows, value => { counts.push(value.length) }, { deep: 1, once: true })
  rows.value[0].id++
  await nextTick()
  expect(counts).toEqual([])
  rows.value.push({ id: 3 })
  await nextTick()
  rows.value.reverse()
  await nextTick()
  expect(counts).toEqual([2])
  stop()
})

test('reuse a computed object after reading its full dependency', async () => {
  const amount = ref(2)
  type Status = { even: boolean }
  const status = computed<Status>(previous => {
    const even = amount.value % 2 === 0
    return previous?.even === even ? previous : { even }
  })
  const updates: boolean[] = []
  const stop = watchEffect(() => { updates.push(status.value.even) })
  amount.value = 4
  await nextTick()
  amount.value = 5
  await nextTick()
  stop()
  expect(updates).toEqual([true, false])
})

test('deferred Teleport can target a later sibling in the same tick', async () => {
  const wrapper = mount(defineComponent(() => () => [
    h(Teleport, { to: '#late-panel', defer: true }, [h('p', 'done')]),
    h('aside', { id: 'late-panel' })
  ]), { attachTo: document.body })
  try {
    await nextTick()
    expect(wrapper.get('#late-panel p').text()).toBe('done')
  } finally { wrapper.unmount() }
})
