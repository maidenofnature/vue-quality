# Vue behavior lab

Run from the repository root using Node 22 or 24, npm and an isolated browser installation. The lab uses synthetic data. No upstream repository is needed for these commands.

```sh
npm ci --prefix examples/workflows --ignore-scripts
npm test --prefix examples/workflows
npm run test:guides --prefix examples/workflows
(cd examples/workflows && ./node_modules/.bin/playwright install chromium firefox webkit)
npm run test:browser --prefix examples/workflows
```

| Example | Check |
| --- | --- |
| [Distributed examples](guide-check.mjs) | vue-tsc, Vitest, real Vue Test Utils mounts, typed consumers, intentional errors and recovery |
| [Editor and Pinia](state.test.js) | Nested Cancel, same-turn selection, duplicate submission, returning to an older record and store reset |
| [Vue Router](routing.test.js) | Param reuse, query changes, blocked navigation and redirects |
| [SSR](ssr.test.js) | Distinct concurrent stores, literal text and stable IDs |
| [Compilers](compiler.test.js) | Getter and destructuring behavior on 3.3.13, 3.4.38 and 3.5.26 |
| [Resolution](profile.test.js) | Synthetic npm, pnpm and Yarn workspaces, ambiguous locks and differing compiler paths |
| [Recovery](recovery.test.js) | Lost replies, pending effects and repeated operation identity in a service double |
| [Browser](browser.spec.js) | Draft identity, keyboard behavior, typed slots with an Options API parent, composition, delayed viewer state and two real browser tabs |

## Compare Nuxt 3 and 4

Build the [Nuxt 4 app](../nuxt/) and its [Nuxt 3 counterpart](../nuxt3/). The latter copies the same source into a classic pages tree. Its generated pages, server and configuration are disposable. Edit the Nuxt 4 source. No remote API is required at runtime.

```sh
export NUXT_TELEMETRY_DISABLED=1
for app in examples/nuxt3 examples/nuxt
do
  npm ci --prefix "$app" --ignore-scripts
  npm run build --prefix "$app"
done
npm run test:nuxt3 --prefix examples/workflows
npm run test:nuxt --prefix examples/workflows
```

The [shared Playwright suite](nuxt.spec.js) boots a built Nitro server on a temporary loopback port. It checks server markup, serialized viewer state, hydration, keyboard disclosure, failure and retry, client navigation, Back, a shared projection and a delayed response after changing reader. The delayed response is manually settled. A local UI guard cannot prove service isolation. These two builds exercise the same contract with separate locks. Consult the [Nuxt migration notes](../../skills/vue-quality/references/migrate/nuxt.md) for what still needs project-specific testing.

[Real-project trials](evaluation/) · [Recorded results](../../docs/evaluation.md)
