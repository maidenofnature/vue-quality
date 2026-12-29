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
