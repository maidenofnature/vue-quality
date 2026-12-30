# Nuxt 3 to 4 by user action

Pin the actual source and target including Nuxt, Vue, Nitro and Node in two isolated installs. A worked rehearsal can use Nuxt 3.17.5 and 4.7.1 with the same application contract. Verify available versions and module support before adopting this pair. Read the [Nuxt upgrade guide](https://nuxt.com/docs/4.x/getting-started/upgrade) against the target. Where supported, trial v4 compatibility on the old branch first. Keep a working old build and lock.

Use a bookmarked book detail as the first slice. Record the page path, middleware outcome, selected ID, heading, serialized data, fetch count and hydrated focus. Keep the previous entry reachable for rollback.

| Boundary | Change to inspect | Hold the change if |
| --- | --- | --- |
| Discovery | With default v4 layout put client pages, components, middleware and composables under app/. Keep public, server and shared roots at the project level. Inspect custom srcDir, layers, aliases, ignore rules and module hooks first. | A layer wins unexpectedly, duplicate route or import appears, or the middleware no longer runs. |
| Data | Trace the async-data key, options and invalidation. Test immutable replacement and nested edits separately when moving to shallow data defaults. Treat absent, empty and failed reads explicitly. | A second consumer stops refreshing, uses a partial projection, or sees another viewer's payload. |
| Tooling | Regenerate framework types. Check client, server and shared TypeScript boundaries and production build. | The target needs an undeclared transitive dependency or reaches server-only code from a client chunk. |

For both builds load A cold, follow the link to B, use Back, then fail and retry B. Compare the raw document, hydrated screen, navigation destination and observed API calls separately. Load a second viewer and check the same contract with independent state. Check a denied route as well as a permitted one if the project uses guards. Preserve intentional differences in a parity table.

If discovery changes, restore the previous layout, aliases, manifest and lock as one unit and rerun the same checks. Before retiring a path compare [physical paths and registrations](../inventory.md). Use [writer recovery](cutover.md) only for operations with durable effects. A client-only rehearsal cannot authorize a live switch.

## Rehearse a module and middleware upgrade

Inventory plugin order, module options and layers supplying custom aliases or pages. For each old and new build record the resolved route name, entry URL, layout, named middleware and hydration requests. A valid reader can open a protected screen by URL and client navigation. A denied fixture must land at the documented fallback without a protected fetch. A public sibling remains reachable. On a server redirect observe the status and destination before following it.

Compile a small consumer of an auto-import supplied by a module. Remove that registration only in a disposable negative fixture and expect a missing symbol, then restore and rebuild. If module support or middleware order changes, return traffic in the rehearsal to the old artifact, load the same bookmark, check the old registration and compare the prior payload. Record SSR and browser results separately. An app using no custom middleware cannot prove that a guarded deployment migrated correctly.

## Preserve middleware timing and rendering policy

List pages affected by route rules, including cached pages and static payloads. Compare a cold URL, warm revisit, client transition and reload with synthetic data. Preserve which sections are public, viewer-specific and client-only. For any change in rendering mode, define how earlier documents and payloads expire on rollback. A successful local render does not establish a deployed cache policy.

Use `to` and `from` in middleware. A helper using `useRoute()` there can describe a different page. In the page use Nuxt's route composable and check navigation while the new data is delayed. Compare redirect targets and browser history, including Back after a denied navigation.
