# Vue 3 · Migration

For the old value/input contract and a staged cutover read [Rehearse a Vue 2 to Vue 3 field migration](bridge.md).

For Nuxt 3 to 4, rehearse [one cold load and client transition](nuxt.md). When retiring a path compare [source and destination inventories](../inventory.md) and retain required bridges.

Keep replacement design, trial, cutover and retirement separate. A parity report is read-only. For overlapping writers, use [the cutover decision](cutover.md). A trial or implementation does not authorize a live switch. Before the first writer switch and again before rollback, pause new submissions, account for pending operations across old tabs and queues, reconcile uncertain outcomes and require zero unresolved writes. Report this gate separately from the results of a trial.

Before selecting an adapter, compare keeping the current path with the [smallest migration boundary](fieldwork.md). Account for behavior owned by the entry point itself.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Name the old and new boundaries, minimum versions and reason for migration. Inventory the public contract and downstream consumers. For planning requests leave files untouched.

1. Capture input, action, rendered state, event sequence and teardown for representative interactions. Include a failed request and a repeated visit.
2. Map each old behavior explicitly. For Vue 2 models check custom model options, value/input and sync listeners. Check emits and native fallthrough, filter replacements, v-if precedence and lifecycle cleanup. Use the [migration guide](https://v3-migration.vuejs.org/) for version-specific details.
3. For store migrations map getters, action return values, state reset, plugins, persistence and SSR hydration. Give each value a single owner during transition.
4. Migrate one end-to-end slice, then run the same cases against both versions. Use [the parity checks](checks.md). Preserve compatibility adapters until all known consumers move.

Deliver a parity table with evidence, approved differences, unverified paths and a rollback boundary. Keep optional modernization separate from required migration changes.

For a worked case and decision criteria, see [Plan a migration by user action](fieldwork.md).
