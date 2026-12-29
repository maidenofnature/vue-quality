<script setup lang="ts">
import CInputText from '@/ui/c-input-text/c-input-text.vue';

defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <CInputText :value="modelValue" @update:value="emit('update:modelValue', $event)" />
</template>
