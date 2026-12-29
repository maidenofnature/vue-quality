# Architecture decisions from source

Use this for a design question or a systemic claim. Report what the supplied revision establishes. All experiments here are proposals.

## Trace in both directions

1. Choose one ordinary user action and one failure. Follow route parameters, prop and event names, store action, cache key, transport and rendered feedback. Record who decides, who writes, who may invalidate, and who cleans up.
2. Start again at the shared component or composable. Read its other branches. Find registrations, injection tokens, route names, dynamic imports, slot contracts, payload keys, storage prefixes and configuration flags that refer back to a feature. Trace a second consumer and a known healthy use.
3. Draw imports separately from calls. A imports B and B imports A is a module cycle. To claim recursion show a reachable call back into the original path without a stopping condition. To claim a reactive loop show which write changes a tracked value and schedules the next write. A type-only import alone establishes neither.
4. Distinguish inventory only, partially traced, fully traced within the declared boundary, observed in supplied evidence, and unavailable. Count each capability once. Report 2 of 8 sampled if six are only names in a menu. An unavailable service leaves persistence undecided even if all UI branches were traced.

## Compare the current design with a credible alternative

Suppose `useRecordSave(kind, data)` checks `kind === 'checkout'` to round prices, branches again for invoice terms and maps both to one API. An invoice screen and checkout share a loading indicator. Is the helper doing too much?

| Criterion | Keep the current helper | Move payload construction to callers |
| --- | --- | --- |
| Rule changes | One edit for a genuinely uniform currency policy | A checkout-only rounding change no longer touches invoice code |
| Correctness | One location already enforces revision and retry checks | Both mappers must still pass through that operation |
| Cost | No public import moves or transition adapters | Two small pure functions and two focused contracts |
| Counterevidence | Unrelated branches routinely change together by accident | Both features actually share one published schema and rule |

If only the layout differs, keep one operation and vary the slot. If rules demonstrably diverge, let the feature map its draft and retain the shared writer. A second speculative client alone does not justify a strategy registry. Identify the smallest new fact that would reverse the recommendation.

## Check for a misleading shortcut

A mobile client calls a store directly while the desktop goes through a route adapter. Before merging, locate validation, revision checks, optimistic rollback, authorization response mapping, cache invalidation and cancellation. If only one path rejects a stale draft, routing both through the shorter path changes behavior. Preserve the guard first. A private draft is allowed to differ from a cached saved record. Compare the same revision, actor, locale, selected rows and clock before calling that discrepancy stale.

Return the affected paths, strongest reason to retain the design, cost of changing it, disconfirming evidence, proposed control, reversible first step and stopping criterion. A design cost without reachable harm belongs in maintenance recommendations.
