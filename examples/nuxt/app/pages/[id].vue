<script setup lang="ts">
const route = useRoute()
const id = computed(() => String(route.params.id))
// Public, synthetic text only. Each SSR request must have its own state.
const reader = useState('reader', () => String(route.query.reader || 'Guest'))
const fieldId = useId()
const expanded = ref(false)
const { data, status, refresh } = await useFetch('/api/books', {
  query: { id },
  key: computed(() => 'book:' + id.value),
  retry: 0,
})
// The secondary projection reads the same keyed result without issuing its own fetch.
const cover = computed(() => data.value?.title.toUpperCase())
</script>

<template>
  <main>
    <p>Reader: {{ reader }}</p>
    <label :for="fieldId">Reading note</label>
    <input :id="fieldId">
    <h1 v-if="status === 'success'">{{ data?.title }}</h1>
    <div v-else-if="status === 'error'" role="alert">
      Book unavailable.
      <button type="button" @click="refresh()">Retry</button>
    </div>
    <p v-else role="status">Loading</p>
    <aside v-if="status === 'success'" aria-label="Cover">{{ cover }}</aside>
    <button type="button" :aria-expanded="expanded" aria-controls="details"
            @click="expanded = !expanded">Details</button>
    <p id="details" v-show="expanded">Notes stay in this browser.</p>
    <NuxtLink :to="id === 'a' ? '/b' : '/a'">Next book</NuxtLink>
  </main>
</template>
<style>
body { color: #152d3d; background: white; font: 1.15rem/1.6 system-ui; }
main { max-width: 46rem; margin: 3rem auto; }
input, button, a { font: inherit; margin: .5rem; }
</style>
