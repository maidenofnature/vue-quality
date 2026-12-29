# Lifecycle, navigation and rendering decisions

## When does work stop?

| UI action | Lifetime | Review check |
| --- | --- | --- |
| Hide with v-show | Instance stays mounted | Keep the effect active only if hidden work is intended. |
| Remove with v-if | Normal subtree unmounts | Clear subscriptions and release external handles. |
| Cache a view with KeepAlive | Instance deactivates | Pause view-only work and resume it once on activation. |
| Change a route parameter | The instance can survive | Observe the relevant input and invalidate old reads. |
| Change a key | A different instance can be created | Confirm that resetting drafts, focus and scroll is intentional. |

For a component inside KeepAlive, activation also runs on the initial mount. Deactivation also runs when the cached instance is unmounted. Make release safe to repeat and avoid starting the same work in both mounted and activated hooks.

```js
let unsubscribe
function pause() {
  unsubscribe?.()
  unsubscribe = undefined
}
onActivated(() => {
  if (!unsubscribe) unsubscribe = subscribeToUpdates()
})
onDeactivated(pause)
onUnmounted(pause)
```

The example assumes a synchronous subscription returning a disposer. A delayed connection needs an additional invalidation check so a handle arriving after deactivation is released immediately.

## Route intent versus navigation result

Observe the specific parameter, normalized query value or hash that affects the view. Parse external values before using them as store keys. Treat a missing selection differently from a valid zero. If a form updates the URL and the route restores the form, compare canonical values before writing back to avoid loops. Use replacement history for transient changes only when Back should skip them.

Await the router push. A prevented navigation can resolve with a navigation failure. A successful redirect can still arrive at a different route. Inspect the final route before claiming that the user reached the requested page. Preserve dirty state until navigation has actually succeeded.

## DOM boundaries and failures

A teleported dialog keeps its component relationships while moving its physical DOM. Ensure the target exists, label the dialog, move focus into it, support keyboard dismissal where applicable and restore focus to the opener. Test from the document root because a wrapper query can miss teleported content. Remove test targets after each case.

When a descendant fails, an error boundary should display fallback content that excludes the failing subtree. Verify that retry resets the relevant state and that diagnostics contain no private viewer data. Loading placeholders handle waiting. A failed component load needs its own recovery policy.

[KeepAlive](https://vuejs.org/guide/built-ins/keep-alive.html) · [Teleport](https://vuejs.org/guide/built-ins/teleport.html) · [Router failures](https://router.vuejs.org/guide/advanced/navigation-failures.html) · [Error capture](https://vuejs.org/api/composition-api-lifecycle.html#onerrorcaptured)

## Nuxt data across a hard load and a client navigation

Render book A for one reader and book B for another in concurrent requests. Keep request-specific reactive state inside the Nuxt app context. For a value shared across views, initialize `useState` with a stable key and serializable public data. A module-level mutable ref can carry one reader into another request. Inspect the document and serialized payload for unexpected data.

For a page read, use the project's `useFetch` or `useAsyncData` pattern. Include the inputs that distinguish records in the key when caching by record. With a reactive route ID, navigate from A to B without a reload. Confirm the heading changes once and the reader stays the same. Avoid adding a second watcher that repeats an automatic fetch. On a cold load with a populated payload, check for an unnecessary browser read during hydration.

[Nuxt state](https://nuxt.com/docs/4.x/getting-started/state-management) · [Nuxt data fetching](https://nuxt.com/docs/4.x/getting-started/data-fetching)

## Follow an edit across a boundary

A quantity editor accepts a count including zero. The product defines an empty field as an explicit clear and an untouched field as omitted. Preserve the raw string while the user types. Only at submission normalize according to that contract. A truthiness fallback would mix up zero and clear. For an agreed nonnegative, base-ten safe integer policy use a small parser.

Initialize the draft with `String(saved.quantity ?? '')`. Use a visible label and `<input type="text" inputmode="numeric" v-model="raw" @input="dirty = true">`. Vue [converts number inputs](https://vuejs.org/guide/essentials/forms.html#number) automatically. A numeric model can discard the spelling of an invalid token before validation. Keep text for this lexical policy. In a numeric API, validate finite safe integers separately and handle the empty string first.

```js
function quantityChange(raw, dirty) {
  if (!dirty) return {}
  if (typeof raw !== 'string') throw new TypeError('Expected text')
  const text = raw.trim()
  if (!text) return { quantity: null }
  const n = Number(text)
  if (!/^[0-9]+$/.test(text) || !Number.isSafeInteger(n)) {
    throw new RangeError('Invalid quantity')
  }
  return { quantity: n }
}
```

Check an untouched empty draft (omit), a cleared edit (null), '0' (zero), ' 07 ' (seven), '1e2' and an unsafe integer (both invalid). On Cancel or a confirmed parent reset, restore the string draft and clear dirty without sending a change. Decide how background refresh interacts with a dirty draft before synchronizing.

Keep the input controlled by its parent (M04). Map invalid input to an associated, localized field error (M27) before calling the service. Prevent overlapping saves (M15). On rejection keep the draft, clear busy state and associate the service message with the field. Reconcile an unknown save outcome before retrying. On confirmation update the saved row and summary. Check Cancel after a failed edit (M03), retry after correction (M14) and parent reset without a second event. Keep raw text and normalized values distinct (R16). If considering defineModel (V06), check the actual compiler and consumer range.

## Mixed workspaces and stopping points

Suppose a Nuxt app imports a published field from a Vue 3 library and a sibling admin package still uses Vue 2. Start at the requested caller. Inspect the nearest manifest, workspace resolution, project instructions, supported library peers and build output. Apply Vue 3 guidance to the affected path only. Respect a library's older consumer floor even if the app builds with a newer compiler. Keep its explicit event pair if that preserves the supported range. Do not edit the sibling merely to standardize syntax.

If only presentation is in scope, report the service agreement the UI relies on and verify what a permitted fixture actually shows. An app mock cannot prove the server decision. When a specialist is installed, let its narrower task determine the output. For example, a review ends with a reachable finding and proposed assertion, an audit compares workflows, and a requested fix can include local checks. A newer API alone warrants no intervention.

## Separate an editing session from a record

Open A, edit, save, switch to B, reopen A and start a different draft. Reject the first save. Matching IDs do not identify matching drafts. Give the draft an owner and a generation advanced on reset, replacement or cancellation. Capture both with a detached payload. Keep late feedback associated with the submitted operation. Reconcile a possible write even when its editor is gone. Decide separately whether the lock is per operation, per record or global.

A component may call submit immediately after changing selection, before a default watcher runs. Refuse a mismatched owner or prepare the new draft synchronously. A sync watch can suit a single scalar ID, but runs on every mutation. Avoid that strategy for a list. For KeepAlive, decide whether leaving pauses an operation or ends the session. Exercise deactivation, late completion and reactivation without another subscription.

## Respect composition and commit boundaries

Native text v-model defers updates while an input method is composing. Start composition, enter interim text, press the candidate selection key and end composition. Verify the committed text once and no early search, save or form submission. Check event.isComposing on custom key handlers and the project's target browsers. If previews must show interim input, keep preview text separate from the committed model. Exercise paste and a normal Enter as controls. [Vue form bindings](https://vuejs.org/guide/essentials/forms.html) · [Watcher timing](https://vuejs.org/guide/essentials/watchers.html#callback-flush-timing)

## Decide which Nuxt reads can share data

Write the effective key next to every useAsyncData or useFetch consumer. A title and a sidebar may intentionally share the same book. Use one composable with a stable key including the inputs that change the answer, for example book ID, locale and a public scope identifier. Avoid private values in serialized keys. Change locale or viewer, retire old state and settle the old request last. Compare SSR HTML, payload, hydrated UI and request counts.

Same-key calls share reactive state. Keep handler, deep, transform, pick, getCachedData and default consistent. Check middleware consistency where the installed Nuxt version supports it. A title-only projection and a complete book need a common full result with local computed projections or different keys. Refreshing one shared caller must intentionally refresh the other. Return a defined data envelope such as `{ items: [] }` on empty success. A null or undefined handler result can trigger another client read. Keep effects out of the loader. Verify the key and options against the installed [Nuxt async data contract](https://nuxt.com/docs/4.x/api/composables/use-async-data) and [useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch).
