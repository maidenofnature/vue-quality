# Vue 3 · Modern Vue

For an imperative effect, verify both the target and the exact options of the original call. A visible result alone can hide a changed alignment or extra call. For example, when a list uses scrollIntoView with nearest alignment, assert one call on the selected element with exactly `{ block: 'nearest' }` after the DOM patch. A check of the row ID alone misses a change to the default alignment. For a changing list, replace and select in one tick, clear selection, remove the row and verify an absent ID cannot scroll another element. Use stable keys and per-instance identity lookup. Never rely on loop ref order.

For aliases, hoisting or a library distribution use [Consumer compatibility decisions](consumer.md).

For a workspace record compiler, client, server and consumer versions per target. A matching lock and installed copy can still fall outside the declared range. Check all three before approving a feature.

Distinguish a compatibility report from a source change or package upgrade. Reserve dependency changes for an explicit upgrade request. Treat package metadata as evidence only. Use trusted versioned sources and separate release support from symbol deprecation. Use the evidence categories in the worked guide before calling anything deprecated.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Identify the target package, runtime, SFC compiler, peer range and distribution format. If metadata inspection with Node is in scope, optionally run `node scripts/profile.mjs /path/to/package` from this skill directory if Node is available. It compares static package metadata, including common npm, pnpm and Yarn workspace layouts. Read the [resolution limits](fieldwork.md) before interpreting unknowns. An empty mismatch list alone cannot establish compatibility.

- Record declared ranges and resolved versions separately. For published source components, consider downstream compiler versions. For precompiled libraries, check emitted runtime helpers.
- Use [the feature matrix](fieldwork.md#upgrade-decisions) and [the modern checks](checks.md) to pair each proposal with its minimum version, a concrete benefit and a compatible fallback. Treat unknown ranges as unresolved.
- Preserve Options API code that already works unless migration is requested. Avoid changing dependencies to justify syntax preferences.
- For a model conversion test initial undefined values, parent resets, modifiers and exact update payloads. For reactive destructuring test a second parent update and any getter passed to another function.

Return a per-feature decision of use, defer or keep the current approach. On implementation tasks, verify build, template types and behavior for the supported targets.

For a worked case and decision criteria, see [Decide what the supported version permits](fieldwork.md).
