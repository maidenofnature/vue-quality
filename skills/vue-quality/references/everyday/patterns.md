# Typed components and DOM lifetimes

## Keep one owner for editable values

Pair the [typed child and Options parent](contracts.md) with a consumer that passes a number, narrows a slot value and records the numeric event. Changing the parent to a string must produce a template diagnostic. In a source library check the oldest supported consumer as well as today's project. A transpiler can accept an invalid binding. Use the project's [Vue type checker](https://vuejs.org/guide/typescript/overview.html) on both sides.

For a deliberately cleared field, decide between an empty draft, a null payload and a rejected edit. In the example the stored value stays put on clear. Assert the visible draft and the saved value separately. If a form needs to restore the prior number even when the parent value is unchanged, explicitly reset the DOM or own a local draft.

## Turn reactive input into a reusable read

Vue 3.3+ accepts getters, values and refs with toValue. Reading inside the watcher source tracks later input changes. Create the watcher synchronously inside setup or an active effect scope.

```ts
import { shallowRef, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export function useLookup<T>(key: MaybeRefOrGetter<string>,
  read: (id: string, signal: AbortSignal) => Promise<T>) {
  const item = shallowRef<T>()
  const pending = ref(false)
  const error = shallowRef<unknown>()
  const stop = watch(() => toValue(key), async (id, _, invalidate) => {
    const job = new AbortController()
    invalidate(() => { job.abort(); pending.value = false })
    item.value = undefined
    error.value = undefined
    pending.value = !!id
    if (!id) return
    try {
      const result = await read(id, job.signal)
      if (!job.signal.aborted) item.value = result
    } catch (reason) {
      if (!job.signal.aborted) error.value = reason
    } finally {
      if (!job.signal.aborted) pending.value = false
    }
  }, { immediate: true })
  return { item, pending, error, stop }
}
```

Pass a getter reading props.id. Start A then B, reject A, keep B pending, resolve B, then stop during C. A transport ignoring abort must still leave the stopped state unchanged. This client example does not transfer an SSR payload. Use the project's server-aware loader for universal routes.

## Prefer a ref until a DOM behavior repeats

For a repeated focus request, bind a [directive](https://vuejs.org/guide/reusability/custom-directives.html) to the native element. Repeated renders while enabled should leave the user's current focus alone.

```ts
import type { ObjectDirective } from 'vue'
export const vFocusOn: ObjectDirective<HTMLInputElement, boolean> = {
  mounted(el, binding) { if (binding.value) el.focus() },
  updated(el, binding) { if (binding.value && !binding.oldValue) el.focus() }
}
```

Verify false, true, user tabs away, unrelated render, then another false-to-true edge. Avoid taking focus on initial load unless requested. For a listener or observer preserve its exact handle per element, detach on unmount and define deactivation behavior for cached pages. Only render deterministic attributes on the server.

## Async failure belongs to the surrounding component

[Vue Suspense](https://vuejs.org/guide/built-ins/suspense.html) is experimental. Keep an existing loading strategy unless coordinated async children justify the dependency. Pending, rejected and retrying are separate states. Capture descendant failures at a parent, replace the failing subtree and clear the error on a deliberate retry. Return false from onErrorCaptured only if the boundary owns reporting. Avoid a fallback that mounts the failing child again.

```vue
<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
const failed = ref(false)
onErrorCaptured(() => { failed.value = true })
</script>
<template>
  <button v-if="failed" @click="failed = false">Retry panel</button>
  <Suspense v-else>
    <slot />
    <template #fallback><p role="status">Loading panel</p></template>
  </Suspense>
</template>
```

Supply one root async child. Resolve once, reject on a fresh instance, retry successfully and check that siblings retain their drafts. A watcher that stores its own error must expose an explicit error state. Test initial SSR failures separately from client updates.

## Provide a typed service without sharing the whole store

Export one key from a neutral module. A second Symbol with the same description has a different identity. Keep the actual service and any viewer state inside the app or request. In a component tree, the nearest matching ancestor provides the value.

```ts
import { inject, type InjectionKey, type Ref } from 'vue'

export type Currency = {
  code: Readonly<Ref<string>>
  choose: (next: string) => void
}
export const currencyKey: InjectionKey<Currency> = Symbol('currency')

export function useCurrency() {
  const service = inject(currencyKey)
  if (!service) throw new Error('Provide currency at the editor boundary')
  return service
}
```

Provide the service during setup. Have the provider validate changes and expose a readonly ref. Render one nested EUR provider under a USD root and an outside sibling. Choose GBP inside. Expect GBP inside and USD outside. Also mount without the required provider and check the explicit configuration error. Optional services can accept a documented fallback instead. [Typed injection](https://vuejs.org/guide/typescript/composition-api.html#typing-provide-inject)

## Dispose of effects even without a component

For a reusable subscription created in setup or a caller-owned effect scope, register `onScopeDispose(unsubscribe)` synchronously in that active scope. Stop the scope when its owner ends. A callback added later by a timer needs its own stop handle. If an asynchronous connection finishes after disposal, immediately close the returned handle. Exercise two subscribers, stop one, publish again, then stop the other and expect zero subscribers. A KeepAlive deactivation may need an earlier pause. [Scope disposal](https://vuejs.org/api/reactivity-advanced.html#onscopedispose)

## Find a rendered row by identity

A template ref array inside a loop has no guaranteed alignment with the source array. For focus by ID use a per-instance map, update it from a function ref and remove entries when the callback receives null. Wait for the DOM update before focusing. Reverse records 7 and 9, focus 7, remove it and repeat. Neither action may focus 9 by position. For virtual lists, scroll the requested record into the rendered window before looking it up. [Template refs](https://vuejs.org/guide/essentials/template-refs.html#refs-inside-v-for)

## Keep the right route in Nuxt

Use Nuxt's `useRoute()` in page setup. A direct import from vue-router can expose the next location before the page finishes changing. In route middleware use the supplied `to` and `from`, including inside helpers. Test a slow A to B transition, a redirect and Back. The rendered heading and active link must describe the same destination. A URL fragment never reaches the server. Derive initial HTML from a server-visible value, then handle client-only fragment state after hydration. [Nuxt route timing](https://nuxt.com/docs/4.x/api/composables/use-route)
