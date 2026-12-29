# Plan a migration by user action

## Capture the contract before choosing syntax

For each call site, record the old prop and default, event name and payload, listener side effects, slots, inherited attributes and any public methods. Include both mouse and keyboard paths. Inventory consumers outside the immediate package if it exports components.

A Vue 2 toggle used `model: { prop: 'checked', event: 'change' }`. The parent also observes change for analytics. To migrate the parent deliberately, bind `v-model:checked` and keep the explicit listener. A Vue 3 child can support both paths during transition.

```vue
<script setup>
defineProps({ checked: Boolean })
const emit = defineEmits(['update:checked', 'change'])
function toggle(event) {
  const next = event.target.checked
  emit('update:checked', next)
  emit('change', next)
}
</script>
<template>
  <label>
    <input type="checkbox" :checked="checked" @change="toggle">
    <slot />
  </label>
</template>
```

This example assumes the legacy event carried a boolean. If callers expect the DOM event or a record, preserve that payload. Declaring the event prevents an inherited native listener from delivering it again. A parent-driven update should change the view without firing a user action.

## Acceptance matrix

| Action | Observe before and after |
| --- | --- |
| Mount with false and true | Native checked state and accessible name |
| Press Space once | Parent update, listener count and payload |
| Reset externally | New value without an echoed event |
| Switch route with edits | Agreed confirm or discard policy |
| Reject a store action | Promise contract, error feedback and retry |

## Move Vuex state deliberately

Map each namespace to its consumers. Record action return values, mutations, plugins and persisted keys. When migrating a slice to Pinia, keep one authoritative writer. A compatibility function can forward old callers temporarily. Avoid synchronizing mutable copies through two deep watchers. Check destructured state, explicit reset for setup stores, a fresh store per SSR app and existing persisted snapshots.

When rollout is authorized, release one reversible workflow before retiring compatibility code. State what restores the old entry point and how existing stored data survives rollback.

[Vue migration guide](https://v3-migration.vuejs.org/breaking-changes/v-model.html) · [Pinia migration](https://pinia.vuejs.org/cookbook/migration-vuex.html)

## Track each capability during overlap

Record read, edit, clear, cancel, retry and any bulk action independently. Name both entry points, their actors and scope, initial state, effect count, proof and recovery. Use uninspected, missing, implemented but unverified, verified, intentionally different or blocked. Require an agreed difference and an owner before treating a mismatch as intentional.

| Capability and caller | Legacy → target | Contract and effects | Example evidence and fallback |
| --- | --- | --- | --- |
| Owner opens draft 7 in workspace A | Vuex selector → Pinia getter | Load the same stored address and revision. No write on mount. | Example verified only if both views show revision 4 on equivalent fixtures. Old reader remains available. |
| Owner clears a note | Legacy form → new form | Empty string clears. An omitted value preserves. One confirmed mutation and one list invalidation. | Implemented, unverified until request and refreshed list agree. Resume through the old adapter only after reconciling outstanding writes and checking compatibility. |
| Second tab submits revision 4 after revision 5 | Old action → new API adapter | Preserve the newer note and surface the agreed conflict. Keep the stale draft available. | Blocked until service version handling is confirmed. Suspend new writes during uncertainty. |
| Viewer without editing rights | Both forms | Valid input is denied with no mutation. | Check the actual service separately from a mock. Keep write controls unavailable per policy. |

These rows illustrate how to record status. Do not copy their outcomes into a real report. Capture fixtures, clock, caller, actual configuration category, exclusions and baseline and target results for each operation. Compare independent copies first. For conflict testing deliberately share one record in two clients. Replay the same acknowledged operation, then submit a different edit. Count mutations, analytics and notifications separately.

## Release and recover one slice

1. Preserve an old-format fixture, including omitted, null, empty and zero values. Demonstrate that the previous client can still read newly saved state. Prefer a versioned reader or compatible shape before changing writers. A feature flag alone cannot reverse lost data.
2. Trial reads and compare normalized values. Choose one writer for each operation. Forward legacy calls through it. Never replay a mutation just to compare responses.
3. When rollout is requested, verify the outstanding-write gate before the first switch and before rollback. Move one capability. Watch agreed error, conflict, duplicate-effect and hydration signals. Define the stop condition before proceeding. On unexplained divergence pause new writes, reconcile pending outcomes and restore the old route only after checking old-reader compatibility.
4. Retire adapters as a separate step after known consumers, persisted clients and recovery have been checked. After an interruption inspect the current diff, matrix and last verified revision before resuming.

## Example of client rendering moving to SSR

Open a bookmarked filtered list on a cold load. Record route, first heading, row IDs, language, pending state and initial reads. In SSR compare the raw document, serialized public state and hydrated view. Check stable IDs, keyboard activation before and after hydration, and absence of an unnecessary second browser fetch. Then navigate to a second page, use Back and retry a failed request. Repeat with a second synthetic viewer. Compare hard loads with client transitions separately. Keep the previous client entry viable until both paths agree.

## Choose the minimum migration boundary first

Write the requested behavior, callers, deployment units and reason the current path cannot satisfy it. Compare retaining it, changing one binding and introducing a compatibility adapter. If one owned form is the only consumer, a direct binding change can suffice. A separately released library with older clients may need both interfaces until those clients retire. Avoid two writable copies and avoid changing transport to move a component.

| Obligation | Existing owner | Candidate owner and distinguishing trial |
| --- | --- | --- |
| Navigation and scope | Router guard or Nuxt route middleware | Keep it on both entry points. Compare a cold link, client transition and redirect before any load. |
| Draft and validation | Form and store action | Preserve error order, clear versus omission, pending and rejected promise. Compare both parents. |
| Confirmed write | Legacy action | Pinia action or retained action behind one adapter. Ensure one intent across retries. |
| Cache invalidation | Success callback | One owner refreshes detail and list after confirmation. A rejected action must preserve the draft. |
| Persisted client | Existing reader and old tab | Check old snapshots and queued edits with the new reader and again after restoration. |

For each row record who owns it before and after, what stays unchanged, proof and rollback. A removed entry point needs a surviving owner for every required behavior. Use the cutover gate independently in both directions.
