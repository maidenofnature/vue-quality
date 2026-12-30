# Vue 3 · Refactoring

For controlled inputs, build parity cases by writer and value. Exercise a child edit and a parent-driven reset to the empty string on the same mounted instance. Include a nonempty replacement and an untouched sibling. Clearing the child by typing does not exercise the parent path. After each render assert the exact argument sent to the next consumer, the emitted argument lists and which instance shows feedback. A parent reset must not echo an edit unless the public contract explicitly requires it.

For a file move, cycle or public package extraction, use [Extract a calculation without sharing a draft](extract.md).

When a responsibility changes location, compare [both trees and the old public entry](../inventory.md) before and after. Keep a bridge for supported consumers and state the exit criterion.

When several consumers exist, compare two. For a single caller, trace its input and result without inventing a second use. Identify what must change together and what must remain independent before adding or removing a layer. Use the architecture table and move checklist in the worked guide. Record an existing defect separately so a refactor cannot silently change its contract.

When moving code across a component, composable and store, apply the [ownership and removal example](fieldwork.md). Preserve single-caller simplicity.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Start with a behavior inventory covering events, slot content, focus, pending state, error handling and resets. Characterize the smallest important interaction before moving code. Use [the design checks](checks.md) to choose a boundary.

- KISS and YAGNI. Start with a function that solves the current case. Introduce a new layer only for a demonstrated reason.
- DRY. Share the same business rule when it must change everywhere together. Leave coincidental similarities independent.
- SOLID. Separate reasons to change, use slots for real variations, test interchangeable implementations against the same contract, pass only needed values and isolate volatile dependencies behind small functions.
- Keep per-instance state inside setup or a composable invocation. Preserve dependency tracking, watcher timing, lifecycle ownership and SSR request isolation. Moving a ref to module scope can change who shares it.

Make one reversible change at a time. Compare the same interactions before and after and report any intentional difference. For instance, extract a shared subtotal calculation without moving the editor’s private draft into a global store.

For a worked case and decision criteria, see [Design a boundary around a real change](fieldwork.md).
