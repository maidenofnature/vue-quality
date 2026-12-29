# Mounted regression and recovery

## Use Vue Test Utils with the project's Vitest environment

Use a real v-model parent to distinguish update delivery from the parent rendering a new value. The following test consumes the [typed child](../everyday/contracts.md) as AmountField.vue in a Vue-enabled runner with a DOM. Keep executable examples consistent with the installed compiler.

```ts
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import AmountField from './AmountField.vue'

it('accepts zero once and resets silently', async () => {
  const receive = vi.fn()
  const amount = ref(18)
  const Parent = defineComponent(() => () => h(AmountField, {
    amount: amount.value,
    'onUpdate:amount': (n: number) => { receive(n); amount.value = n }
  }))
  const wrapper = mount(Parent)
  try {
    await wrapper.get('input').setValue('0')
    expect(receive.mock.calls).toEqual([[0]])
    expect(amount.value).toBe(0)
    amount.value = 18
    await wrapper.vm.$nextTick()
    expect(wrapper.get('input').element.value).toBe('18')
    expect(receive).toHaveBeenCalledTimes(1)
  } finally {
    wrapper.unmount()
  }
})
```

A fixture replacing the child with a stub cannot prove its listener wiring. In a disposable variant emit twice and expect the first assertion to fail. Replace a number with a string in a consumer and expect a template diagnostic independently of this runtime test.

## Extend only as far as the claim

| Risk | Fault to inject | Control |
| --- | --- | --- |
| Late navigation | Reject a controlled old loader while a new one is pending | Reject the current loader and assert its own retry screen |
| Keyboard focus | Exclude the trigger from sequential focus | Start on the previous control and reach it by Tab on Chromium, Firefox and WebKit |
| Server hydration | Replace the initial server node deliberately | Verify the original node, focus behavior and request count after hydration |
| Store persistence | Fail the saved-state adapter after a successful response | Reopen a new context and compare durable state with the original operation |

Record the engine and operating system. Headless WebKit alone cannot establish behavior on a physical phone. Report blocked runs as blocked. Include the failing observation before restoring a fixture and state what a passing control actually proves.
