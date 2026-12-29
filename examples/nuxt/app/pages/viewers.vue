<script setup lang="ts">
// Synthetic readers and a local, manually settled transport. No accounts or external services.
const reader = useState('viewer', () => String(useRoute().query.reader || 'Ada'))
const title = ref(reader.value + ' shelf')
const pending = ref(false)
let generation = 0
let finish: (() => void) | undefined
function delayedRead() {
  const request = ++generation
  const owner = reader.value
  pending.value = true
  finish = () => {
    if (request === generation) {
      title.value = owner + ' late result'
      pending.value = false
    }
    finish = undefined
  }
}
function switchReader() {
  generation++
  pending.value = false
  title.value = ''
  reader.value = reader.value === 'Ada' ? 'Lin' : 'Ada'
  title.value = reader.value + ' shelf'
}
</script>

<template>
  <main>
    <h1>{{ title }}</h1>
    <span v-if="pending" role="status">Waiting</span>
    <button @click="delayedRead">Start read</button>
    <button @click="switchReader">Change reader</button>
    <button @click="finish?.()">Finish read</button>
  </main>
</template>
