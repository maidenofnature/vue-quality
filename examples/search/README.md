# Can yesterday’s search replace today’s result?

Both functions in [search.js](search.js) watch a Vue ref. The test fixture deliberately ignores the abort signal so a stale callback can still run. The guarded version registers invalidation on the watcher and checks the signal before committing data, errors or loading state.

Run with Node 22 or 24 and npm inside this directory.

```sh
npm ci --ignore-scripts
npm run demo
npm test
```

| Sequence | Naive result | Guarded result |
| --- | --- | --- |
| Start A and finish A | A | A |
| Start A and B, finish B then A | A | B |
| Finish A while B is pending | Spinner hidden | Spinner visible |

[The tests](search.test.js) use real Vue watchers, an effect scope, manually settled promises and Vue's tick queue. There are no timers, external requests or application credentials. The first request starts during setup. The helper awaits the watcher for B before resolving either promise.

**Try a mutation.** On a scratch copy, remove the signal check in the guarded `finally` block. The older-first cases should now catch an early spinner reset. Restore the guard and rerun the tests.

Use this pattern for replaceable reads. Independent writes such as saving two edits require a separate ordering or deduplication policy. This example does not exercise a DOM or measure network speed.

[Review rule M13](../../skills/vue-quality/references/review/checks.md?plain=1#L79) · [How to test overlapping requests](../../skills/vue-quality/references/everyday/reactivity.md#prevent-stale-async-writes)
