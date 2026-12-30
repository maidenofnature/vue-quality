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

## Match the representation to its delivery policy

In a Nuxt review, identify whether a page is generated at build time, rendered per request or reused by a route rule. A public catalog may use a shared response only for public fields. A personalized price or viewer label needs a separate private read or a request-specific document with an appropriate delivery policy. Never derive a static artifact from a particular viewer. Trace the HTML, extracted payload, client query state and HTTP cache independently.

For approved fixtures warm the public route, switch between two synthetic viewers at the same URL, then sign out. Require the common public title on each visit, only the current viewer's permitted projection and a cleared personalized area after sign-out. Repeat a permitted request after the switch. Distinguish application evidence from the behavior of any external cache.

Use synthetic markers for configuration checks. Keep server-only settings outside `runtimeConfig.public` and avoid returning full configuration objects in loaders or errors. A public API base should be available on both sides while a server-only fixture value stays out of client output. Check production overrides using the project's documented deployment process. [Nuxt runtime configuration](https://nuxt.com/docs/4.x/guide/going-further/runtime-config)
