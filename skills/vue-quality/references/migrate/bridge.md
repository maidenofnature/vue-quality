# Rehearse a Vue 2 to Vue 3 field migration

## Freeze the old caller

A Vue 2 parent uses the default component model. The old field accepts text, including an empty string. First check whether the actual component overrides model.prop or model.event. In that case adapt those names instead.

```vue
<template>
  <input :value="value" @input="$emit('input', $event.target.value)">
</template>
<script>
export default { props: { value: { type: String, required: true } } }
</script>
```

## Upgrade the runtime on a disposable branch

Use the [migration guide](https://v3-migration.vuejs.org/breaking-changes/v-model.html) and the supported compiler for each build. Rebuild legacy call sites on the new runtime or keep the two applications in separate builds. The following Vue 3 bridge supports explicit legacy bindings while callers migrate.

```vue
<template>
  <input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)">
</template>
<script>
export default {
  props: { modelValue: { type: String, required: true } },
  emits: ['update:modelValue']
}
</script>
```

```vue
<template>
  <NewField :model-value="value" @update:model-value="$emit('input', $event)" />
</template>
<script>
import NewField from './NewField.vue'
export default {
  components: { NewField },
  props: { value: { type: String, required: true } },
  emits: ['input']
}
</script>
```

Call the adapter with `:value="name" @input="name = $event"` in Vue 3. New callers use `<NewField v-model="name" />`. Avoid binding both contracts to one instance. Preserve focus, fallthrough listeners, modifiers and composition behavior of the original field. An adapter for props and events alone cannot restore removed plugins.

## Decide on release and reversal

Run the old build, legacy adapter and direct new caller with the same input sequence. Start at A, type B, clear, reset to C in the parent and change record. Expect exactly two string events B and empty, then a silent reset. Test a rejected save under both application versions if the editor persists. Stop if event count, payload type, listener behavior or record ownership changes. Revert one caller to the adapter first. Keep the prior app artifact and compatible state schema for runtime rollback. Retire the bridge only after registrations, generated templates and external consumers have migrated.

## Other changes that compile successfully

| Boundary | Before switching | Acceptance and reversal |
| --- | --- | --- |
| [Attribute order](https://v3-migration.vuejs.org/breaking-changes/v-bind) | Vue 2 favors an explicit ordinary attribute over a spread. Vue 3 uses declaration order. | Bind conflicting button types and verify the actual form action. Put the intended winner last or filter the spread. Restore the old wrapper if submission changes. |
| [Array watchers](https://v3-migration.vuejs.org/breaking-changes/watch) | A watcher of an array-valued property in Vue 3 no longer observes in-place mutations by default. | Test replacement, push and a nested edit separately. On 3.5+ use deep 1 for structural changes. On older targets watch a copy or deliberate nested dependencies. Restore the previous notification contract on rollback. |
| [Transition classes](https://v3-migration.vuejs.org/breaking-changes/transition) | Rename the old enter and leave starting classes to enter-from and leave-from, including custom class props. | Check first appearance, interruption and exit with real CSS. Keep old selectors in the old bundle. |
| Plugins | Inventory Vue.use, global components, directives, mixins, prototype extensions and plugin peer ranges. | Install on each intended app with app.use. Verify two app instances, request isolation, injection types, initial render and unmount. Preserve the old dependency lock and plugin registration as a unit. |

For a keyed group verify the intended layout after the Vue 3 TransitionGroup default wrapper change. Use an explicit tag if a grid, selector or accessibility relationship depended on that element. Compare the rendered parent before and after the move.
