# A typed child with an Options API parent

Use this pattern when a legacy screen consumes a new SFC. Keep the parent's instance methods and its ownership of saved state. Do not mix a snapshot in data() with a second writable copy unless the form explicitly has Save and Cancel. Verify template types with the repository's vue-tsc command.

For a Vue 3.3+ source component, keep the named model pair explicit when consumers still compile on 3.3. The slot receives a number. This field deliberately ignores a cleared input and accepts zero.

```vue
<script setup lang="ts">
const props = defineProps<{ amount: number }>()
const emit = defineEmits<{ 'update:amount': [value: number] }>()
defineSlots<{ preview(props: { cents: number }): unknown }>()
function update(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber
  if (Number.isSafeInteger(value)) emit('update:amount', value)
}
</script>
<template>
  <label>Amount in cents <input type="number" :value="props.amount" @change="update"></label>
  <slot name="preview" :cents="props.amount" />
</template>
```

```vue
<script lang="ts">
import { defineComponent } from 'vue'
import AmountField from './AmountField.vue'
export default defineComponent({
  components: { AmountField },
  data() { return { cents: 18 } },
  methods: { reset() { this.cents = 18 } }
})
</script>
<template>
  <AmountField v-model:amount="cents">
    <template #preview="{ cents }"><output>{{ cents }}</output></template>
  </AmountField>
  <button type="button" @click="reset">Reset</button>
</template>
```

Change 18 to 0. Expect one numeric update, the input and preview both showing 0, and a silent parent reset to 18 on the same instance. Supply another record and check that its value replaces the old one. If an existing component uses mixins, trace each merged hook and public instance method before moving logic. Use ordinary methods when they depend on instance binding. Check the [Options API typing guide](https://vuejs.org/guide/typescript/options-api.html).
