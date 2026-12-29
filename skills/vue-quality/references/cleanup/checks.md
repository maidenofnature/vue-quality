# Cleanup field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### R01 · KISS  /  Keep it simple

Compare the current path with the simplest viable alternative. Trace one click to its result. Derive pure values directly and preserve independent drafts.

**Try** Compare a local computed total with a shared store for the same draft and Cancel action. **Expect** Keep one derivation unless another owner genuinely needs it. Cancel leaves the confirmed total intact.

### R02 · KISS  /  Make exceptions visible

Use clear names and early returns for loading, failure and empty results. Keep necessary edge cases. A dense one-liner can make them harder to verify.

**Try** Walk through retry with cached results already visible. **Expect** Reviewers can tell whether previous content stays visible without decoding nested expressions.

### R05 · YAGNI  /  You aren’t gonna need it

Name the current caller for each option or layer. Defer a speculative extension and name the real change that would justify adding it.

**Try** Find a real caller for every new option. **Expect** Defer a speculative mode if no supported workflow exercises it.

### R06 · YAGNI  /  Keep proven requirements

Keep error handling, accessibility and tests for known behavior. Remove an unused extension point only after checking consumers and public contracts.

**Try** Trace an apparently unused extension from exports to callers before proposing removal. **Expect** Confirm no public consumers, accessibility behavior or error paths rely on it.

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
