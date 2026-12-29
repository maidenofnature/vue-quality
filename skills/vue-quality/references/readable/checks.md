# Readability field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### R01 · KISS  /  Keep it simple

Compare the current path with the simplest viable alternative. Trace one click to its result. Derive pure values directly and preserve independent drafts.

**Try** Compare a local computed total with a shared store for the same draft and Cancel action. **Expect** Keep one derivation unless another owner genuinely needs it. Cancel leaves the confirmed total intact.

### R02 · KISS  /  Make exceptions visible

Use clear names and early returns for loading, failure and empty results. Keep necessary edge cases. A dense one-liner can make them harder to verify.

**Try** Walk through retry with cached results already visible. **Expect** Reviewers can tell whether previous content stays visible without decoding nested expressions.

### R13 · Name components by purpose

Prefer descriptive multiword names and consistent filename casing. In compiled templates, PascalCase helps readers recognize component tags.

**Try** Search for two similarly named cards from their imports. **Expect** Names identify intent and follow the local component naming rule.

### R14 · Group related components

Keep a tightly coupled child near its parent. A shared prefix can make a family such as OrderList and OrderListItem easy to find.

**Try** Locate a parent and its private toolbar from the file tree. **Expect** Ownership is discoverable without renaming public imports unnecessarily.

### R16 · Make public inputs readable

Use camelCase prop declarations and kebab-case attributes and listeners in templates. Document units, optional values and payload shapes.

**Try** Call a money input with zero and a cleared value. **Expect** Names, units, optionality and payload semantics distinguish both states.

### R17 · Keep templates easy to scan

Move long expressions into named computed values or functions. Wrap long attribute lists consistently and follow the repository formatter.

**Try** Explain a conditional with two guards and a per-row predicate. **Expect** The named predicate preserves the original short-circuit behavior.

### R18 · Contain styles deliberately

Use scoped styles, modules or the existing naming convention. Prefer a documented class or CSS variable over a selector tied to child internals.

**Try** Change an internal wrapper class in a child. **Expect** Published styling hooks still work. Unexpected parent dependencies are documented.

### R31 · Test the public contract

Change props, fill a field or activate a button. Assert rendered output and emitted payloads. Avoid coupling tests to private refs or method names.

**Try** Rename an internal ref without changing the public interface. **Expect** Behavior tests still pass. A broken emitted payload makes them fail.

### R32 · Cover transitions and failures

Include loading, empty, success, failure and retry where relevant. Test a new input while an earlier operation is still pending.

**Try** Resolve an old error after a new successful request. **Expect** The success UI remains intact and a genuine current failure is still visible.

### R33 · Wait for the right update

Await Vue Test Utils actions and prop updates. Settle external promises separately. Use controlled timers for debounced behavior instead of sleeps.

**Try** Replace a delay with a controlled promise and precise render waits. **Expect** Assertions fail for the intended defect without relying on elapsed wall time.

### R34 · Use the right test environment

Test pure functions directly, mount components for interaction and use a browser for layout, focus, navigation and hydration.

**Try** Compare a component test and a browser test for a focus-sensitive dialog. **Expect** The browser verifies the actual active element and keyboard traversal.

### R35 · Keep types useful at boundaries

Model nullable data and event payloads precisely. Validate external data where it enters the app. Avoid suppressions that erase a real mismatch.

**Try** Supply a nullable field and an invalid external record. **Expect** The type checker handles the nullable case and runtime validation handles malformed data.

### R36 · Leave a reproducible review trail

For each concern, give a file and line, a triggering action, the consequence and a focused test. Separate measured regressions from preferences.

**Try** Ask a second reviewer to reproduce the issue from the report alone. **Expect** They can identify the file, trigger, consequence and unverified assumptions.
