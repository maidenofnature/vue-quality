import { ref, shallowRef, watch } from 'vue'

// Both implementations share the same public interface and start with no results.
function createState() {
  return { rows: shallowRef([]), error: shallowRef(null), pending: ref(false) }
}

export function naiveSearch(query, load) {
  const state = createState()
  watch(query, async term => {
    state.rows.value = []
    state.error.value = null
    state.pending.value = Boolean(term)
    if (!term) return
    try {
      state.rows.value = await load(term)
    } catch (error) {
      state.error.value = error
    } finally {
      state.pending.value = false
    }
  }, { immediate: true })
  return state
}

export function useSearch(query, load) {
  const state = createState()
  watch(query, async (term, _, onCleanup) => {
    const controller = new AbortController()
    const { signal } = controller
    onCleanup(() => controller.abort())
    state.rows.value = []
    state.error.value = null
    state.pending.value = Boolean(term)
    if (!term) return
    try {
      const rows = await load(term, signal)
      if (!signal.aborted) state.rows.value = rows
    } catch (error) {
      if (!signal.aborted) state.error.value = error
    } finally {
      if (!signal.aborted) state.pending.value = false
    }
  }, { immediate: true })
  return state
}
