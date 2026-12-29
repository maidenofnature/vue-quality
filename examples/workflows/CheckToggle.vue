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
