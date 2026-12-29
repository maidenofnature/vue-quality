// Copied beside the extracted examples by guide-check.mjs.
import { it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { effectScope, ref, nextTick } from 'vue'
import { useQuote as old } from './legacy'
import { useQuote } from './useQuote'
import { useLookup } from './lookup'
import Before from './Before.vue'
import After from './After.vue'
import NewField from './NewField.vue'
import Adapter from './Adapter.vue'
import { vFocusOn } from './directive'

it('moving a public import preserves two independent drafts', () => {
  const price = ref(25)
  const one = effectScope()
  const two = effectScope()
  const a = one.run(() => old(() => price.value))!
  const b = two.run(() => useQuote(() => price.value))!
  try {
    a.count.value = 3
    expect([a.total.value,b.total.value]).toEqual([75,25])
    price.value = 30
    expect([a.total.value,b.total.value]).toEqual([90,30])
    a.reset()
    expect([a.total.value,b.total.value]).toEqual([30,30])
    one.stop()
    price.value = 35
    expect(b.total.value).toBe(35)
  } finally { one.stop(); two.stop() }
})

it('getter change and disposal invalidate all writes without transport cooperation', async () => {
  const jobs = new Map()
  const id = ref('A')
  const lookup = useLookup(() => id.value, (key, signal) =>
    new Promise((resolve, reject) => jobs.set(key, { resolve, reject, signal })))
  try {
    id.value = 'B'
    await nextTick()
    jobs.get('A').reject(Error('obsolete'))
    await flushPromises()
    expect(lookup.pending.value).toBe(true)
    expect(lookup.error.value).toBeUndefined()
    jobs.get('B').resolve('result')
    await flushPromises()
    expect(lookup.item.value).toBe('result')
    id.value = 'C'
    await nextTick()
    lookup.stop()
    jobs.get('C').resolve('too late')
    await flushPromises()
    expect(jobs.get('C').signal.aborted).toBe(true)
    expect(lookup.item.value).toBeUndefined()
    expect(lookup.pending.value).toBe(false)
  } finally { lookup.stop() }
})

it.each([Before, After])('rendered label, zero and event survive formatting', async Component => {
  const w = mount(Component, { props: { busy: true, row: { cents: 0, locked: false }, t: () => 'پرداخت' } })
  try {
    expect(w.element.textContent).toBe('پرداخت 0')
    expect(w.get('bdi').text()).toBe('0')
    expect(w.attributes('disabled')).toBeDefined()
    await w.setProps({ busy: false, t: () => 'Pay' })
    expect(w.element.textContent).toBe('Pay 0')
    await w.trigger('click')
    expect(w.emitted('pay')).toEqual([[0]])
  } finally { w.unmount() }
})

it.each([[Adapter, 'value', 'input'], [NewField, 'modelValue', 'update:modelValue']] as const)(
  'legacy bridge and direct caller emit edits once', async (Component, key, event) => {
    const w = mount(Component, { props: { [key]: 'A' } })
    try {
      await w.get('input').setValue('B')
      await w.get('input').setValue('')
      await w.setProps({ [key]: 'C' })
      expect(w.get('input').element.value).toBe('C')
      expect(w.emitted(event)).toEqual([['B'],['']])
    } finally { w.unmount() }
  })

it('a render unrelated to the focus request leaves the active control alone', async () => {
  const w = mount({
    template: '<div><input v-focus-on="enabled"><button>{{ label }}</button></div>',
    directives: { focusOn: vFocusOn }, props: ['enabled','label']
  }, { attachTo: document.body, props: { enabled: false, label: 'Go' } })
  try {
    await w.setProps({ enabled: true })
    expect(document.activeElement).toBe(w.get('input').element)
    w.get('button').element.focus()
    await w.setProps({ label: 'Next' })
    expect(document.activeElement).toBe(w.get('button').element)
  } finally { w.unmount() }
})
