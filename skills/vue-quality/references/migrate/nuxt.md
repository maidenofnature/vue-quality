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
