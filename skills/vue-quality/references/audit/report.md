# Worked application audit

## Map capabilities before proposing work

This example is synthetic. An order app exposes list, detail, bulk update, CSV export and invoice preview. Inspecting two routes covers two of five capabilities. A complete directory inventory can coexist with partial behavior coverage.

| Path | Decision owner | State and lifetime | Status |
| --- | --- | --- | --- |
| pages/orders.vue → useList → results store | Page owns query. Loader owns read generation. | Per screen query, per account data | Traced through rendered rows |
| pages/order.vue → useOrder → editor | Editor owns draft, service owns accepted revision | Per visit draft, durable server write | Traced through client response only |
| actions/bulk.ts | Queue adapter | Unknown worker lifetime | Registration only |
| export link | External exporter | Unknown | URL observed, service unavailable |
| invoice route | Lazy page | Unknown | Inventory only |

Trace backwards from the store to subscribers and plugins. Include a dependency edge for an import, a call edge for a reachable action and a write edge for each mutation. Compare first render, reuse, deactivation and account switch.

## Example final report

- High · Source trace. A list request started for account A commits after a switch to B because the store compares only the page number. Account selection clears the rows but leaves the pending callback valid. Guard commits by account and request generation. Propose A → B → A with delayed results and one healthy same-account refresh. Persistence beyond the client is unobserved.
- Maintenance · The list and editor duplicate fee labels. They use distinct rounding policies for pending and confirmed values. Keep both until an authoritative policy changes.
- Strength · The editor retains a rejected draft, checks its starting revision and shows a retry. Preserve these behaviors.
- Coverage · Two of five client flows traced, three unresolved, no runtime observed. Inspect the bulk action first because of its write scope. Request the export contract separately.

## Proposed performance experiment

Hold build, viewport, account, fixture and cache state constant. Compare 1, 20 and 200 rows with both distinct and repeated IDs. For each size record request count, bytes, updated rows, interaction-to-render duration and exact output order. Separate cold and warm runs. With a target budget agreed beforehand, compare medians and tail observations over repeated samples and retain the original trace. Fewer renders without a user-visible gain are insufficient reason for a complex cache. A proposed experiment supplies no measured speedup.

## Separate transfer cost from rendering work

For an initial-load complaint, compare the entry manifest, route chunk edges and eagerly imported plugins. A lazy route can still import the same editor eagerly from a global registration. Propose a production trace with a cold list visit, first editor visit and return. Record compressed transfer bytes by unique URL, parse and execution time, largest contentful paint and the first usable control. A smaller entry chunk with the same initial requests is weak evidence. Verify that a direct editor URL still works.

For a slow selection record the input event, state commit and next painted result. A synthetic trace is a local latency sample, not field INP. Use Vue DevTools or a separate development build with `app.config.performance` to explain component updates. Confirm gains on equivalent production builds. If 200 rows each receive activeId, compare passing a per-row selected boolean. Expect only the old and new selected rows to change when other inputs stay stable. Check row identity, keyboard position and selection after reorder. [Vue performance](https://vuejs.org/guide/best-practices/performance.html)

For Nuxt map each sampled URL to its effective route rules, including overrides in layers. List client-only, server-rendered, prerendered and cached variants separately. Compare the document, payload, hydrated UI and delivery-cache owner on cold and warm visits. An app-local cache key alone cannot determine who receives a cached document. A local fixture cannot establish a provider's deployed cache settings. [Hybrid rendering](https://nuxt.com/docs/4.x/guide/concepts/rendering#hybrid-rendering)
