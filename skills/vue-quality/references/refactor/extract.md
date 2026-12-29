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
