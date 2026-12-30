# Consumer compatibility decisions

The profiler exposes installedName, lockedName and alias. An npm alias such as vue pointing to @vue/compat must remain unresolved even if both version strings match. An unusual identity is a question for the actual resolver. Inspect the build alias, package exports and compatibility flags. Do not silently substitute the host application's compiler for the library consumer.

| Evidence | Decision | Check |
| --- | --- | --- |
| App compiler 3.5, source package supports 3.3 | Preserve getter or props object for tracked reads | Compile the same source under both defaults, change props without remounting and compare the second render |
| Precompiled library built on 3.5 | Inspect imports of runtime helpers | Load the packed entry in the minimum supported runtime. Exercise setup, output and update |
| Workspace hoists TypeScript but an app pins older Vue tooling | Resolve commands relative to the application | Run its template check against valid and intentionally wrong slot and event payloads |
| Same npm version under two package names | Defer | Compare package identity and actual bundle resolution |
| Multiple locks or missing installation | Report unknown | Ask for the authoritative build and installed versions, or run the approved clean build |

For a published package, try a clean consumer without workspace aliases or local hoisting. Compare both ESM and server entry points where supported. Record the last confirmed working version, first unsupported API, fallback and migration cost. Use [Vue releases](https://github.com/vuejs/core/releases), [TypeScript integration](https://vuejs.org/guide/typescript/overview.html) and the [Nuxt upgrade guide](https://nuxt.com/docs/4.x/getting-started/upgrade) for the actual target versions. A new release does not itself deprecate the old approach.

## Check a behavior the compiler can silently change

For a wrapper on 3.3+, `defineOptions({ inheritAttrs: false })` plus an explicit `v-bind="$attrs"` can move a label from a wrapper to its input. On a 3.2 source baseline keep the option in a normal script block. Compile and mount both consumers. Change the label twice, then check only the input has it and each activation reaches the parent once. Macro arguments are hoisted and cannot depend on arbitrary setup locals. [SFC options](https://vuejs.org/api/sfc-script-setup.html#defineoptions)

Vue 3.4+ can avoid notifying consumers when a computed value stays equal. A fresh object defeats that shortcut. For a derived object reused on a hot path, compute all fields first, then return the previous object only when every observable field is unchanged. Check a change inside one category and another crossing categories. Count downstream runs alongside the rendered value. Keep simple primitives when possible. [Computed stability](https://vuejs.org/guide/best-practices/performance.html#computed-stability)

For a getter reading an array, distinguish replacement, push and a nested edit. On Vue 3.5+ `deep: 1` observes the first two. Earlier versions can watch a shallow copy for structural changes or use a broader deep watcher when nested changes matter. If nested edits must trigger work, track the specific fields. Avoid passing a reactive array directly when the owner can replace it.

Check refs inside a loop after reordering and disposal. Use a function ref keyed by record when order matters. For multiple hydrated Vue apps, assign distinct `app.config.idPrefix` values per app on 3.5+ and keep each prefix identical on server and client. [Application configuration](https://vuejs.org/api/application.html#app-config-idprefix)

## Keep the full effect contract when modernizing DOM access

Start with items a and b. Insert c ahead of b and select c in the same tick. After rendering, assert on the actual node for c and compare the complete scroll argument list, including any alignment or behavior options. Clear selection, remove c, then select its missing ID. No node should receive another call. Replace c and verify a new selection targets its new element. As a sensitivity check, change one option while keeping the receiver correct. This check must fail. A spy proves call arguments. Use a real viewport for layout and visibility.
