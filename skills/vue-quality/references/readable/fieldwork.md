# Readability without contract changes

## Give a local value a useful name

An existing template uses `p` for an integer number of cents. Renaming a public prop breaks callers. On a Vue 3.3 baseline a local ref can clarify the unit without losing updates.

```vue
<script setup lang="ts">
import { toRef } from 'vue'
const props = defineProps<{ p: number }>()
const priceCents = toRef(props, 'p')
</script>
<template><span>{{ priceCents }} cents</span></template>
```

The source is a prop. Treat the ref as read-only. Retain the application's existing formatter, locale and currency spacing. When transforming the value, use a computed getter. Verify an initial amount, zero and a parent-driven change on the same instance.

## Preserve conditions and timing

An inline expression such as `enabled && hasPermission(row)` short-circuits. Extracting `hasPermission(row)` into earlier code can call it when disabled. Keep the guard inside the named predicate. Use a function for per-row input, a computed value for stable reactive dependencies and an event handler for side effects.

Keep loading, failure, empty and success branches mutually consistent. If the current behavior intentionally displays cached results during refresh, a new top-level loading branch can unmount the list and erase local state. Verify branch order before rewriting the template.

## Review naming at boundaries

| Area | Useful distinction |
| --- | --- |
| Boolean | `canSubmit` describes permission or validity. `isSubmitting` describes an active operation. |
| Identifiers | Separate row identity, current position and request identity. |
| Dates | Distinguish an ISO timestamp from a localized display string. |
| Inputs | Separate raw user text from parsed quantities and validated values. |
| Events | Preserve the existing payload and casing when renaming a local handler. |

## Keep the review narrow

Compare before and after text including whitespace, the rendered control's accessible name, event count and payload. Reformatting inline nodes may remove meaningful spaces. When extracting a wrapper, check CSS selectors, focus order and inherited attributes. Prefer editing the expression in place when a wrapper adds no structure.

[Vue reactivity utilities](https://vuejs.org/api/reactivity-utilities.html#toref) · [Vue component events](https://vuejs.org/guide/components/events.html)

## Before, after and when to stop

A binding such as `:disabled="!ready || busy || !canEdit(row)"` may obscure when a per-row check runs. If the names are in scope as refs, keep the same left-to-right short circuit in a named predicate.

```js
function editDisabled(row) {
  return !ready.value || busy.value || !canEdit(row)
}
```

Keep the call in the same render path. Hoisting `canEdit(row)` outside the condition changes evaluation count and can throw for a missing selection. If the expression is already `:disabled="busy"`, another helper obscures it. Preserve truthiness, exceptions and whether work occurs once per list or once per row.

For `rows.filter(isVisible).map(toLabel).join(', ')`, split at existing stages when it improves scanning. Keep the same evaluation order. A rewrite into one loop interleaves predicates and conversions and may change which error surfaces first.

```js
const display = rows
  .filter(isVisible)
  .map(toLabel)
  .join(', ')
```

If a local `p` was returned as `{ p }`, renaming it to `priceCents` requires `{ p: priceCents }` to preserve the external key. Check scoped slot properties, defineExpose, named models, object spread and serialized field names. Keep an obvious literal like `{ saved: true }` inline.

## Compare the rendered result and the test

For translated copy such as a Persian phrase containing the Latin identifier `INV-42`, preserve interpolation order, direction attributes, surrounding spaces and inline emphasis. Compare narrow and wide layouts in RTL and LTR, mixed digits, copied text, accessible name and focus order. Do not translate UI copy as part of formatting.

A dense test might combine `await input.setValue('0')` and its assertion on one line. Keep the same setup, action and expected payload in visible groups.

```js
const input = wrapper.get('input')

await input.setValue('0')

expect(wrapper.emitted('update:value')).toEqual([['0']])
```

Keep dataset keys, assertion order, expected types, failure messages and snapshots. A changed snapshot requires explanation. For a broad pass, compare one representative SFC, test and style block first. Inspect the diff and rendered result before repeating the transformation. Stop when the reader can follow the decision without introducing a new abstraction.

## Local clarity or structural change

Renaming `p` to `item` in `items.map(item => prefix + item + suffix)` keeps the same evaluation order. Moving item formatting ahead of trimming, filtering or deduplication changes output. With a blank line and a nonempty prefix the moved formatter can create a visible empty item. Compare exact output, including spaces, on a blank value and two differently padded values.

A local name is appropriate when it preserves reads and timing. A new component changes attribute fallthrough, slots and lifecycle. A new composable changes ownership. Record either extraction separately if useful. If all the user needs is a clearer binding, stop after the local change.

## Preserve the evaluation trace

A formatter that reads message before location should continue to read them in that order. Returning early for a string must skip both reads. Do not lift an optional getter outside its guard. A destructure can eagerly evaluate a fallback or disconnect a reactive read. Replacing two property reads with one requires a stable-value contract.

```ts
// Before
const message = error.message
const loc = error.loc
let output = message
if (loc) output = loc.line + ' ' + message
return output
```

```ts
// After, in the same function
const message = error.message
const loc = error.loc
return loc ? loc.line + ' ' + message : message
```

Compare plain, absent, zero and located output. Use getters appending field names to a list. Compare order and count, including a throwing getter behind an untaken branch. For computed output, change each dependency on a mounted instance and check the next render. If equivalent behavior is unclear, keep the current expression.
