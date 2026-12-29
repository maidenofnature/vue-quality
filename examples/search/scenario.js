import { effectScope, nextTick, ref } from 'vue'

// Ignore abort on purpose. The UI must stay correct even when transport cannot stop.
export function scenario(search) {
  const scope = effectScope()
  const query = ref('A')
  const requests = []
  function load(term, signal) {
    return new Promise((resolve, reject) => {
      requests.push({ term, signal, resolve, reject })
    })
  }
  const state = scope.run(() => search(query, load))
  return {
    requests,
    async type(term) {
      query.value = term
      await nextTick()
    },
    snapshot() {
      return [state.rows.value, state.error.value, state.pending.value]
    },
    stop() { scope.stop() }
  }
}

export async function replay(search, overlap) {
  const view = scenario(search)
  try {
    if (overlap) {
      await view.type('B')
      view.requests[1].resolve(['B'])
      await nextTick()
    }
    view.requests[0].resolve(['A'])
    await nextTick()
    return view.snapshot()[0][0]
  } finally {
    view.stop()
  }
}

export async function spinner(search) {
  const view = scenario(search)
  try {
    await view.type('B')
    view.requests[0].resolve(['A'])
    await nextTick()
    return view.snapshot()[2] ? 'visible' : 'hidden'
  } finally {
    view.stop()
  }
}
