# Reviewing a Vue 3 change

Establish the scope from the requested diff, files, or behavior. For a diff, compare the affected path before and after the change. Read callers, the relevant child or composable, and nearby tests to check each suspected regression. For a standalone snippet, label assumptions about missing callers.

Choose probes affected by the change. For prop tracking, model macros, or async effects, check [reactivity and version details](reactivity.md) first.

| Changed area | Interaction to trace | Evidence of a defect |
| --- | --- | --- |
| Props or route parameters | Switch from A to B while the same instance stays mounted. | The label updates while details still show A because setup copied an input once. Confirm whether the value is intentionally initial-only. |
| Editing and models | Change a field, cancel, then reopen. Check an empty value and a parent-driven reset. | Cancel mutates the saved record, a valid zero disappears, or a named update event misses its listener. |
| Wrapper components | Follow a click, keyboard activation, disabled state, and accessible name through the wrapper. | A click fires twice through manual emission and native fallthrough, or a new second root prevents automatic attribute forwarding. Check declared emits and `$attrs` placement. |
| Lists | Edit the second row, then filter, insert, or sort above it. | Focus or draft text moves to another record. An index key matters when identity can change. |
| Effects | Change the source twice, settle requests out of order, then leave the view. | An obsolete response overwrites the result, failure, or loading flag. Check separately for retained listeners, timers, or watchers created asynchronously. |
| Shared state | Mount two instances or switch users. For SSR, compare two isolated requests. | A store snapshot stops updating, independent forms share drafts, or request data lives in a shared module singleton. |
| SSR and hydration | Render the same initial input on server and client. | Browser-only APIs run on the server, or random values, time zones, or invalid HTML nesting change the initial DOM. Check the framework's data transfer mechanism. |
| Rendering cost | Profile a representative interaction before and after the change. | Many unchanged rows re-render from unstable props or an expensive deep traversal runs per keystroke. Recommend a measured fix, such as a stable per-row boolean, before adding memoization. |

## Decide what to report

Prioritize data loss, incorrect results, broken interactions, and demonstrated performance regressions. Confirm a reachable trigger. Avoid treating a stylistic preference, an arbitrary component length, or an available newer API as a defect. Respect the project's explicit lint or compatibility requirements.

Lead with findings ordered by impact. For each, cite the most relevant file and line, describe the triggering action and observed or logically demonstrated consequence, then give a focused fix or regression test. Distinguish reproduced behavior from static reasoning. Report missing context or checks separately. If no actionable issues remain, say so and state the coverage limits.

Example of a concrete finding for a hypothetical diff

> **Medium · `SearchResults.vue:42`** Searching again while the first request is pending can hide the spinner too soon. The first request clears `pending` in its unconditional `finally` while the second request is still in flight. Guard that write with the same invalidation check as the result. In a test, start both requests, finish the first, and assert the spinner stays visible until the second settles.

For edge cases, consult Vue's guides on [list identity](https://vuejs.org/guide/essentials/list.html), [fallthrough attributes](https://vuejs.org/guide/components/attrs.html), [SSR](https://vuejs.org/guide/scaling-up/ssr.html), [performance](https://vuejs.org/guide/best-practices/performance.html), and [testing](https://vuejs.org/guide/scaling-up/testing.html).
