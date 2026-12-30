# Vue 3 best practices

Use [typed components, injection, DOM lifetimes and Nuxt routing](patterns.md) for a composable, directive, template type or async boundary.

For named models, slots and existing Options API parents, use [the typed field contract](contracts.md).

The requested mode governs. In particular a review or audit stays source-only, even if general guidance below suggests running checks. Advice and planning end with proposed verification. For a specialist request, follow the workflow selected in the Vue Quality entry point. Use [the review IDs](ids.md) when helpful. M means required when applicable, R means recommended with trade-offs and V means optional on a supported version.

For composition input, returning to an editor or sharing Nuxt reads, use the [interaction cases](fieldwork.md). Trace the lifetime of the draft or response as well as the record ID.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Use the relevant practices below for the current task. Preserve the project's conventions and limit edits to what the user requested. For a summary, give practical guidance and examples without changing files.

## Quick guide

1. **Give each component a clear job.** Split out a child when it owns a distinct interaction. Put reusable stateful logic in a `use…` composable and pure transformations in plain functions.
2. **Make ownership explicit.** Pass values down through props and emit changes up. Use `v-model` for two-way values. For Save and Cancel, edit a separate draft so typing cannot change the saved record.
3. **Keep state local until it needs sharing.** Lift it to a common parent first. Use the existing store for state shared across distant views. With Pinia, use `storeToRefs()` when destructuring state or getters.
4. **Derive values with `computed`.** Keep getters pure. For example, sort a copy with `computed(() => [...props.rows].sort(compareRows))`. Use `watch` for effects such as fetching data when an ID changes.
5. **Keep inputs reactive.** Use `ref` for replaceable values. Pass a getter such as `() => props.id` to a watcher so a parent update reaches it. Check the Vue version before relying on compiler features.
6. **Preserve list identity.** Key editable or reorderable rows by stable IDs. Put the key on `<template v-for>` for a group. Filter in a computed value or move a whole-list condition to a wrapper. A same-node `v-if` runs before `v-for` in Vue 3.
7. **Clean up side effects.** Dispose of timers and listeners on teardown. For searches, invalidate obsolete requests so an older response cannot overwrite newer data, errors, or loading state.
8. **Design for every UI state.** Cover loading, empty, error, and success. Use native controls, accessible labels, and predictable keyboard focus. Preserve forwarded attributes when wrapping a control.
9. **Measure performance before optimizing.** Profile a representative interaction. Keep child props stable, lazy-load heavy routes where useful, and consider virtualization for very long lists.
10. **Test what users can observe.** Assert rendered output and emitted events. Try changing props without remounting, reordering rows, cancelling edits, and resolving requests out of order where relevant.

## Design decisions

Use KISS to keep the state transition easy to follow. Apply DRY to rules that must change together. Use YAGNI to defer an extension that has no current caller. Preserve known requirements, including error handling and accessibility.

For a proposed abstraction, use SOLID to test the boundary. Give a component one reason to change, support recurring variations through slots, check interchangeable implementations against the same behavioral contract, keep consumer interfaces small and isolate volatile dependencies behind functions. Prefer the smallest design that solves the current case.

## Apply the guide

- Identify the target package, runtime and SFC compiler versions from its manifest and lockfile. For libraries, check the supported peer range. In a monorepo, apply these conventions to the Vue 3 package and its integrations.
- Follow project instructions, nearby code, and existing tooling. Without a local precedent, prefer Composition API with `<script setup>`, TypeScript where supported, multiword PascalCase SFC names, camelCase prop declarations, and kebab-case template attributes and listeners. Keep existing Options API components in their idiom unless migration is requested.
- Distinguish raw input, draft, submitted value and confirmed state. Check whether a model coerces numbers before trimming. Trace the requested behavior from user input to the state owner and visible result. Preserve caller contracts, including model names, event payloads, and slots. For a regression, reproduce the interaction and capture a failing test where practical.
- For changing inputs, model macros, shared state, or async work, see [reactivity and version details](reactivity.md). For SSR, isolate request-specific state and keep browser-only work out of server rendering.
- For code review, use [the review workflow](review.md). Lead with actionable findings and leave files unchanged unless fixes are requested.

## Verify authorized edits

When execution is in scope, run focused tests and relevant lint, type, or build checks using the repository's scripts. Use the project's `vue-tsc` check when configured. Transpilation alone does not check template types.

Await Vue updates after changing props or triggering interactions. Resolve outstanding promises separately from Vue's render tick. Check layout, focus, hydration, or navigation in a browser when relevant. Report what changed, what passed, and anything unverified.

Use the [Vue style guide](https://vuejs.org/style-guide/rules-strongly-recommended.html) for readability choices. Resolve behavior questions against the [Vue guide](https://vuejs.org/guide/introduction.html) for the supported version. Treat [Vue 2 examples](https://v2.vuejs.org/v2/style-guide/) as historical context.

For a worked case and decision criteria, see [Lifecycle, navigation and rendering decisions](fieldwork.md).
