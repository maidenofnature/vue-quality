# Design a boundary around a real change

## Worked example: two editors, one pricing rule

The order editor saves immediately. The invoice editor keeps a cancellable draft. Both compute the same tax on integer cents. A composable that owns saving and cancellation would need mode flags and different failure policies. First ask which change must affect both editors.

```js
// Example contract: nonnegative amounts in cents, rate in basis points.
// The total is rounded once. Inputs and products must fit safe integers.
export function taxCents(lines, rateBps) {
  const net = lines.reduce((sum, line) => sum + line.cents, 0)
  return Math.round(net * rateBps / 10_000)
}
```

Use this only for the stated example policy. Real applications should preserve the project's approved precision, discount order, refund policy and rounding rules. Verify two 4-cent lines at 1000 basis points. The combined amount rounds to one cent. Rounding each line first yields zero. A change to this calculation is a behavior change.

## Apply one principle at a time

| Principle | Decision in this example | Counterexample |
| --- | --- | --- |
| KISS | A pure function and two callers | A registry with one strategy |
| DRY | Share the authoritative calculation | Combining similar forms that change for different reasons |
| YAGNI | Wait for a second supported policy | Adding speculative currencies and plugins |
| Single responsibility | Keep calculation independent of request state | A utility that calculates and persists |
| Open-closed | Accept an actual alternate rule as a function | A branch for every caller name |
| Liskov substitution | Preserve units, rounding and failures for every implementation | A replacement returning display text |
| Interface segregation | Pass the amount and rate the rule needs | Requiring a router, entire store and UI flags |
| Dependency inversion | Pass a persistence operation into a reusable save workflow | Importing an application-specific API into pure domain code |

## Move ownership safely

Characterize each editor's save, error and cancellation sequence before extraction. Move the pure calculation first. Compare displayed totals and submitted payloads. Test two editor instances at once. If extracting stateful behavior, choose whether the caller or the composable owns cleanup. Establish when state resets and who handles a route switch.

A useful stopping point is one shared calculation with independent drafts. A second extraction is warranted only if the lifetimes and error contracts align.

[Vue composables](https://vuejs.org/guide/reusability/composables.html) · [SOLID](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html)

## Choose the boundary that earns its cost

| Starting point | First move | Evidence for going further |
| --- | --- | --- |
| Legacy view with no tests | Capture a success and rejection through the public UI. Name the calculation in place. | Extract once the input, result and reason to change can be described independently. |
| Small working component | Keep one edit and its draft local. | Lift state to the nearest common owner when two children must coordinate. |
| Modular SPA | Locate the feature's public entry and who writes the data. Import through that entry. | If feature A imports B and B imports A, pass a narrow operation down or move the shared rule to its actual owner. Avoid a global utilities folder as a default. |
| Published library | Inspect exports, declarations, CSS and consuming code. | An internal split is useful when callers and generated types can stay stable. Preserve both old and new import paths during a planned transition. |
| Nuxt application | Separate initial data, server-only policy and browser interactions. | A page owns route inputs, a loader owns payload reuse, and request-local state can share data across sibling pages. A server handler still owns the trusted decision. |

Use a pure function for deterministic values. Choose a child component for an independent interaction or visual contract. A composable owns reactive work with a defined lifetime. Provide a narrow capability to a subtree when intermediate components only relay it. A store is appropriate when separate views coordinate mutations and resets. An API adapter translates a real transport, timeout and error contract. A wrapper with no decision, test boundary or compatibility duty adds a maintenance step. Leave a coherent owner intact.

## Preserve order when moving a save

Record the initial draft, validation, field errors, disabled state, mutation, confirmation and navigation. If invalid input previously prevented a request, a new composable must preserve that order. On rejection keep the draft. On success update the agreed detail and list caches before showing a stale summary. If a timeout leaves the outcome unknown, follow the service's reconciliation policy before retrying. Record the distinct behavior of an existing defect separately from structural work.

For a table with a lookup in each row, compare one and twenty rows including repeated customer IDs. Inspect existing caching first. Where supported, fetch missing distinct IDs at the list owner and preserve ordering, missing-value placeholders and per-row errors. Compare requests and visible rows under the same cache conditions. If the existing loader already coalesces them, stop.

## Move a file with two consumers

Suppose a Nuxt application auto-imports `useQuote` and an external app imports it from a library entry. Record both consumers before moving it. Keep an explicit re-export at the old public entry. Ensure the Nuxt scanner discovers exactly one intended name. Recheck case-sensitive paths on Linux, aliases, lazy import globs, generated route names, public type declarations, CSS and persisted keys. Avoid moving a mutable ref outside the factory. A pending watcher must still belong to the same owner.

Build the library and type-check an actual consumer. Verify deep links against the production build and exercise two instances, route exit, cancellation and reset. Roll back by restoring the old entry and implementation together. Retire the bridge only after consumer adoption is established. An unchanged public contract and a simpler owner are sufficient reasons to finish.

## Apply independent change tests

Trace backwards from every consumer of a proposed shared function. Include string registrations, inject keys, store action names, redirects and payload fields. Changing a checkout-only rounding rule should leave the invoice fixture unchanged. Conversely, changing one shared tax policy should update every view that promises the same result. Keep two helpers for coincidentally similar formulas if their owners can change policy independently.

Compare keeping the current implementation with the smallest viable alternative on behavior, change cost and verification. A computed subtotal in one view is simpler than a new store. A second confirmed consumer with the same rule justifies a pure function. Introduce a slot for a second cell layout when it is needed. A guessed future theme or transport does not justify an option registry.

| Boundary | Discriminating check |
| --- | --- |
| Responsibility | Change formatting without moving retry state or editing service code. |
| Extension | Supply a second slot using the same row contract. A new conditional in every caller suggests the wrong owner. |
| Substitution | Run each adapter with zero, explicit clear, a stale revision and cancellation. Compare promise rejection, payload and cleanup as well as success. |
| Consumer contract | Mount the amount label with amount and currency alone. It should need no checkout plugin. |
| Dependency direction | Pass a save operation to the editor. Its implementation can import the API client without importing the editor or branching on route strings. |

Before deleting a forwarding wrapper, trace defaults, guards, order, errors, focus restoration, invalidation and public paths. If it alone invalidates the list, move that responsibility explicitly and recheck both callers. Compare confirmed 2 with draft 3 before saving, after rejection, on Cancel and after success. No optimization should substitute the draft for the confirmed value. Measure one and many rows with matching cold and warm caches before claiming a speedup.

## When deleting an abstraction helps

A component owns text, focus and Cancel. A composable owns a draft and validation timing. A store owns confirmed items shared by two panes. A repository class that only forwards save(text) to that store adds an extra place to trace failures. If no adapter, instrumentation, injection contract or independent consumer relies on it, inline the forwarding call. Keep the existing return value, rejection and timing. For a single synchronous conversion, a local function can suffice.

Characterize the old path first. Mount two editors with one store. Type in the first, cancel and confirm the second is untouched. Submit once, assert the exact payload and one shared update. Reject the next save, keep the local draft and show no shared update. Repeat against the shorter path. Do not move drafts to shared state for the convenience of deleting the layer. Retain the seam if a caller actually substitutes an offline writer.
