# Vue 3 reactivity decisions

## Check the compiler and runtime

| Decision | Supported behavior | Portable choice |
| --- | --- | --- |
| Component `v-model` | `defineModel()` is stable from 3.4. A child default can diverge from an undefined parent ref. | Declare `modelValue` and emit `update:modelValue`. For `v-model:title` the pair is `title` and `update:title`. Initialize shared defaults in the parent when possible. |
| Destructured props | From 3.5, the compiler tracks direct destructuring of `defineProps()` in the same `<script setup>` block. Earlier builds may require an opt-in transform. | Keep `props` and read `props.id` inside a getter. For typed defaults in older builds use `withDefaults` with factories for mutable arrays and objects. |
| Watcher invalidation | Vue 3.5+ provides `onWatcherCleanup`, which must be registered synchronously before an `await`. | Use the callback's `onCleanup` argument. Register early so changes during the first await are covered. |

Check [SFC macros](https://vuejs.org/api/sfc-script-setup.html), [component models](https://vuejs.org/guide/components/v-model.html), and [watcher cleanup](https://vuejs.org/guide/essentials/watchers.html#side-effect-cleanup) for exact semantics.

## Keep the reactive connection

- Use `ref` for replaceable values. Use `reactive` when consumers keep the same proxy. Reassigning a local proxy variable leaves previous consumers connected to the old object.
- A plain value passed into a function is a snapshot. Use `watch(() => props.id, load)` for a changing scalar. Even with reactive props destructure, pass `() => id` to a composable that expects a getter. Use `toRef(props, 'id')` when it expects a ref and keep the prop read-only.
- Return a plain object of refs from a composable when consumers destructure it. For Pinia, read properties on the store or use `storeToRefs(store)` for state and getters. Bound actions can be destructured directly.
- Avoid mutating source arrays during derivation. For example, use `computed(() => [...props.rows].sort(compareRows))`. For editable nested data, copy the branches the editor will mutate. A shallow spread still shares nested objects.
- Prefer a narrow `watch` source when the trigger matters. `watchEffect` tracks reads only until the first async suspension. Use `flush: 'post'` for a watcher that must inspect the updated DOM. Deep watchers can receive the same object for both old and new values after a nested mutation.

See [composable inputs and outputs](https://vuejs.org/guide/reusability/composables.html) and [Pinia store extraction](https://pinia.vuejs.org/core-concepts/#destructuring-from-a-store).

## Prevent stale async writes

Use the project's existing data loader when it handles cancellation, caching, or SSR. For client-side reads where the latest selection wins, the following composable takes a ref or getter and a function `load(id, signal)`. It clears the previous result on a new selection. Adapt that UX to the task. Avoid cancelling independent writes with this pattern.

```js
import { ref, shallowRef, watch } from 'vue'

export function useSelection(source, load) {
  const result = shallowRef(null)
  const error = shallowRef(null)
  const pending = ref(false)

  watch(source, async (id, _previous, onCleanup) => {
    const controller = new AbortController()
    const { signal } = controller
    onCleanup(() => controller.abort())

    result.value = null
    error.value = null
    pending.value = id != null
    if (id == null) return

    try {
      const value = await load(id, signal)
      if (!signal.aborted) result.value = value
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally {
      if (!signal.aborted) pending.value = false
    }
  }, { immediate: true })

  return { result, error, pending }
}
```

Call synchronously during setup so Vue stops the watcher on unmount. Treat the shallow result as a replaceable snapshot. Passing the signal can save work, and checking it also protects against a loader that ignores cancellation. A stale `finally` can hide the current spinner even if success and failure are guarded.

Test with two controlled promises. Resolve the older one while the newer one is pending, then reverse the order in a separate case. Also reject an obsolete request, clear the selection, and unmount during a request. Check data, error, and pending state separately.
