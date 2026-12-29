# Paired acceptance checks

For a changed text binding, check the text and what the surrounding control does. A readable label on a broken control still fails. Use public synthetic fixtures only.

| Boundary | Required outcome | Unchanged behavior to assert |
| --- | --- | --- |
| Text inside a link | A title containing angle brackets renders literally without creating a formatting child | With a plain title, compare the actual external href and internal resolved destination separately. Verify navigation, link name and expected new-window attributes |
| Filtered member list | Text is literal, names remain associated with the correct row | A normal query matching only a secondary field selects the intended member. Clearing the filter restores the original order |
| Field projection | Only the permitted display fields reach the page data | A permitted update changes its one intended field. A denied fixture preserves the prior record, visible feedback and intended audit event |
| SSR and hydration | Each fixture viewer sees exactly their own document, payload and interactive screen | A late response cannot restore the first user's content. A subsequent permitted read still succeeds |
| Recoverable error | The page provides a meaningful retry without internal values | Normal empty results remain distinct from failure. After retry, one list and no stale error are visible |
| Approved maintenance | The agreed package and supported peers resolve in a clean install | The old consumer contract still renders and the documented rollback reinstates the prior lock |

Trace each representation separately. For a Nuxt link verify the resolved URL after the router applies its base. Where a parent overrides navigation, inspect the actual destination through the parent. Until the responsible server or transport is in scope, label its behavior a required contract rather than a verified guarantee.
