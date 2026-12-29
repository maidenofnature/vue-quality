# Vue 3 · Cleanup

For build inputs, generated files, static assets and dependency removal use [Retire an asset or package](retirement.md).

For structural cleanup, inspect [physical paths and consumers](../inventory.md) before and after each authorized batch. Give retained, removable, misplaced and unverified counts separately.

Leave structural extraction to a separate change. Classify comments, packages and runtime flags separately using the worked guide. Removing a local import does not authorize uninstalling a dependency.

Treat duplicated policies as follow-up observations only. Apply the [indirect-use and removal checks](fieldwork.md) before deleting a symbol or package.

For advice or a plan, return the recommendation without editing, installing, booting the app or executing project code. For edits, inspect local instructions, relevant versions, callers and tests. Record existing staged, unstaged and untracked work before touching files. Preserve user edits and staging. Compare each reversible batch with that starting state, separating movement, formatting and behavior changes. For broad work, identify the recovery step first.

Use isolated fixtures and the existing runner for relevant checks. Avoid live effects. Retain the original acceptance criteria when assertions or snapshots change. After the last edit, report baseline and final evidence, exclusions and uncertainties. Separate proposed from executed checks and local from deployed results. Count overlapping suites once.

Establish the behavior to preserve. Keep the work local to the requested area. If the user asks for an assessment, return a removal plan only.

- Check template references, string-based lookup, dynamic imports, auto-imported components, route metadata, public exports, slots and test fixtures before deleting an apparently unused symbol. Search for dynamic component names and external consumers.
- Preserve side-effect imports, bundler hints, lint and type directives, license notices and comments explaining a constraint. Remove comments that merely repeat obvious code.
- Prefer one pure computed value over synchronized copies only when the old watcher has no external effect, scheduling requirement or independent draft state. Consult [the simplification checks](checks.md).
- Change one cluster at a time. Compare emitted payloads, slot output and reset behavior. Run relevant lint and tests when appropriate. Keep uncertain removals as explicit follow-ups.

Example: a ref read only by a parent through defineExpose is part of the interface. Look for its callers before considering removal.

For a worked case and decision criteria, see [Prove a removal is safe](fieldwork.md).
