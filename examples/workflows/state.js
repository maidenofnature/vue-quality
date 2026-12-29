import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

// Only the address fields are editable. A selection change discards this editor's draft.
export function useAddressEditor(selected, save) {
  const draft = ref()
  const pending = ref(false)
  const error = ref(null)
  let owner
  let generation = 0
  function reset() {
    generation++
    owner = selected.value.id
    draft.value = { ...selected.value.address }
    error.value = null
  }
  // A scalar selection can be followed by a programmatic submit in the same turn.
  watch(() => selected.value.id, reset, { immediate: true, flush: 'sync' })
  async function submit() {
    if (pending.value || owner !== selected.value.id) return
    const id = owner
    const session = generation
    const payload = { ...draft.value }
    pending.value = true
    error.value = null
    try {
      await save(id, payload)
    } catch (reason) {
      if (session === generation && id === selected.value.id) error.value = reason
      return { id, session, reason } // The submitting caller can reconcile a retired session.
    } finally {
      pending.value = false
    }
  }
  return { draft, pending, error, reset, submit }
}

export const useBasket = defineStore('basket', () => {
  const items = ref([])
  const owner = ref(null)
  function $reset() {
    items.value = []
    owner.value = null
  }
  return { items, owner, $reset }
})
