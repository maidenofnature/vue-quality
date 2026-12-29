# Vue 3 · Readability

For complex template, CSS or localized changes consult [Compare rendered SFCs](sfc.md).

For example, rename a scoped slot local from `{ amount: a }` to `{ amount: cents }` only when units are verified. Preserve the slot key and its binding. Check zero, spacing beside inline text, forwarded class order, accessible name and a single click before repeating the change.

For a filter, parser or formatter preserve the exact input normalization, including where it is absent. Include one concrete input and expected output that distinguish the original from a plausible unintended trim, coercion or case change. Also show the skipped read when a branch short-circuits.

Limit this pass to presentation. Local names and equivalent expressions are in scope. Keep component or module extraction, changed behavior and deletion separate. Show a small before-and-after example in advice mode. Explain when the original is already clear.

Flag structural DRY opportunities separately. For equivalent expressions compare [read order and frequency](fieldwork.md), including short circuits and getters.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Read the closest component and the configured formatter. Identify the specific expression or name that hides a decision. Respect the user's requested scope.

- Name units and intent. Prefer a local name like subtotalCents when the stored value is integer cents. Preserve prop keys, slot names, CSS hooks, emitted strings and route parameters.
- Simplify a dense binding with a named predicate or computed when dependencies are reactive. Keep per-item expressions parameterized. Moving a method into computed changes evaluation frequency.
- Preserve whitespace around inline elements, class precedence, ARIA labels, test selectors and keyboard order. Do not add a wrapper solely to make indentation convenient.
- Use [the readability guide](checks.md) to explain any project-specific choice. Verify the same rendered text and emitted events. Keep large formatting sweeps separate from a targeted rename.

For example, rename a local alias of an imported formatter while keeping the public export stable. For Options API, check instance access from the template before renaming a method.

For a worked case and decision criteria, see [Readability without contract changes](fieldwork.md).
