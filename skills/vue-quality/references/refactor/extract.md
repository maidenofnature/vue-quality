# Extract a calculation without sharing a draft

## Remove the return edge in a dependency cycle

Suppose OrderEditor imports useQuote, which imports the checkout store for its rate. The store imports OrderEditor defaults. This is a dependency cycle. Show an initialization failure or repeated call before claiming a runtime bug. Move the default and calculation into a module that imports neither consumer. Pass the rate as an explicit reactive input. Keep persistence, cancellation and reset with the editor.

```ts
// quote.ts
export function subtotal(cents: number, count: number) {
  return cents * count
}
```

```ts
// useQuote.ts
import { computed, ref } from 'vue'
import { subtotal } from './quote'

export function useQuote(price: () => number) {
  const count = ref(1)
  const total = computed(() => subtotal(price(), count.value))
  return { count, total, reset: () => { count.value = 1 } }
}
```

```ts
// legacy.ts
export { useQuote } from './useQuote'
```

Call useQuote once per editor in setup, with a getter such as `() => props.price`. Mount old and new consumers at price 25. Change only the first quantity to three. Totals must be 75 and 25. Change price to 30. Expect 90 and 30. Reset the first and expect both to show 30. Destroy one instance and prove the other still updates. If the original used a shared quantity, this is a behavior change and needs a different owner.

## Package compatibility

Compare public imports, casing, default versus named exports, declaration paths, exported CSS and runtime peer constraints. Pack in a disposable build. In a separate consumer import the old and new supported paths through package exports, build, type-check and mount. A source alias can hide a missing distribution file. Resolve Vue once per application and verify injected symbols remain identical across the bridge. Retain the old path until supported downstream consumers move. Revert the new import first if either consumer fails.

## Keep variation local and make lifetime changes explicit

When two cards differ only in actions, offer a named actions slot that receives the same row, disabled state and action callback. Keep the original fallback for callers that omit it. Verify the default button, a caller-supplied link and an empty conditional branch. Count one action and confirm that keyboard order and focus survive a row refresh. Avoid a store or an expanding list of boolean props for caller-owned markup.

For an injected service reuse the [typed key](../everyday/patterns.md) at the old import path. Move a provider above two editors only if both should observe the same changes. A nearer nested provider must continue to override the root. Verify an outside sibling stays unchanged after an inner edit.

Before moving a Pinia subscription, identify who stops it. A subscription created in component setup normally ends with that instance. A detached subscription needs an explicit owner and disposal handle. Keep application-wide persistence registered once per app. Mount, unmount and remount a consumer, change state once and expect one write. Dispose the owner, change it again and expect none. If the callback is asynchronous, guard any already-started completion separately. [Pinia subscriptions](https://pinia.vuejs.org/core-concepts/state.html#detaching-subscriptions)

## Preserve input ownership when extracting a control

Mount two field instances bound to different parent refs. Type a replacement into the first field, wait for the update and invoke its action. Reset that field to an empty string **from the parent** and invoke the action again. A captured setup value or a truthy fallback would send the old text. Assert the exact empty argument, unchanged event history after the reset, and unchanged sibling value and feedback. Invoke the sibling and verify its own payload. Check the original and the extracted paths against the same expectations.
