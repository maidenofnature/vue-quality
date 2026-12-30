# Vue 3 · Testing

For sibling controls, trace each child’s emitted argument lists separately after every action and parent reset. A parent call, storage write or class cannot prove another child emitted exactly once. See [sibling controls and Nuxt fixtures](fieldwork.md#give-each-sibling-its-own-event-trace).

For a realistic component test or a failure control, use [Mounted regression and recovery](mounted.md).

After moves, pair [local folder checks](../inventory.md) with a durable test for a retired registration or stale import. Demonstrate that the test rejects a known leftover and accepts an intentional bridge.

In run-only mode, leave application and test source unchanged. Author tests only when requested. A production fix is a separate task. Before running any project code consult the isolation decision in [the test guide](fieldwork.md).

Include [session, reload and cutover checks](fieldwork.md) for selections, competing tabs and store migrations. Match the lifetime of the fixture to the claim.

End a test plan with the observable assertion and the limit of its evidence. For an in-memory service, state which real persistence, delivery or deployment guarantee still needs integration evidence, even in a short answer.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for requested checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Match the request to planning, authoring or execution. Inspect existing scripts and fixtures. Follow the repository's runner and package manager. In plan-only mode, describe cases and assertions without edits or execution.

1. Choose the smallest faithful boundary. Use an effect scope for a standalone watcher, a mounted component for emitted payloads, and a real browser for focus, layout or hydration.
2. Establish that the old implementation fails for the intended reason where feasible. For overlapping reads, control both completion orders, stale rejection, clearing and disposal. For writes with uncertain outcomes, exercise interruption and recovery using [the replay cases](recovery.md). For synchronous transformations, vary inputs directly. See [the test cases](checks.md).
3. Await Vue updates after changing reactive state. Settle external promises separately. Restore timers, unmount wrappers and stop effect scopes even on failure.
4. Before integration runs with external effects, verify the target is appropriate for the test. Prefer local fakes for unrelated APIs. Avoid real payments, messages or production writes.
5. Give the exact command, cases run, outcome and remaining coverage gaps. A mocked transport proves only the behavior at that boundary.

For a worked case and decision criteria, see [Select a test that can fail for the right reason](fieldwork.md).
