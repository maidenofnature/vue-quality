# Refactoring field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### M02 · Keep parent data under parent control

Trace writes to props and nested objects. Emit an update when the parent owns the value. Confirm that shared mutations are intentional.

**Try** Freeze a parent-owned record in a fixture and edit the child. **Expect** A change request reaches the owner. No write targets the frozen record.

### M03 · Make Cancel discard edits

Copy edited branches. Cancel must leave saved data intact. Switch records and submit in one turn. Check the draft belongs to the submitted ID.

**Try** Edit the city inside a nested address, cancel, then reopen. **Expect** The original city is still displayed and no save was sent.

### M04 · Match the model on both sides

Match modelValue and update:modelValue or their named equivalents. Check the actual input type, an empty string, zero and a parent reset without an echoed event.

**Try** Send false, toggle once and reset through the parent. For quantity fields compare untouched, cleared and zero. **Expect** One update per toggle and no echo on reset. Omission, null and zero follow the agreed field contract.

### M05 · Deliver each event exactly once

Check event names, payloads and native listener fallthrough. Click the wrapped button once and count the parent calls.

**Try** Activate a wrapped button with Enter and then click it. **Expect** The parent receives one notification per activation, including the agreed payload.

### M06 · Preserve the component interface

Check slot names and slot props, forwarded attributes and exposed methods at real call sites. With multiple roots, route $attrs explicitly.

**Try** Move a wrapper to two roots with a parent supplying a label, named slot and ref. **Expect** The intended control retains the label and the slot and exposed methods still work.

### R01 · KISS  /  Keep it simple

Compare the current path with the simplest viable alternative. Trace one click to its result. Derive pure values directly and preserve independent drafts.

**Try** Compare a local computed total with a shared store for the same draft and Cancel action. **Expect** Keep one derivation unless another owner genuinely needs it. Cancel leaves the confirmed total intact.

### R02 · KISS  /  Make exceptions visible

Use clear names and early returns for loading, failure and empty results. Keep necessary edge cases. A dense one-liner can make them harder to verify.

**Try** Walk through retry with cached results already visible. **Expect** Reviewers can tell whether previous content stays visible without decoding nested expressions.

### R03 · DRY  /  Don’t repeat yourself

Find business rules that must always change together, such as a discount formula used in two views. Give the rule one owner and test it there.

**Try** Change a rounding rule in a fixture with two small lines. **Expect** All consumers of that same policy produce the agreed value.

### R04 · DRY  /  Check why code looks similar

Two fields can look identical but follow different rules. Share markup or a function only when the callers share the same meaning and reason to change.

**Try** Change a shipping requirement independently of billing. **Expect** Sharing display code does not force both forms to adopt one business policy.

### R05 · YAGNI  /  You aren’t gonna need it

Name the current caller for each option or layer. Defer a speculative extension and name the real change that would justify adding it.

**Try** Find a real caller for every new option. **Expect** Defer a speculative mode if no supported workflow exercises it.

### R06 · YAGNI  /  Keep proven requirements

Keep error handling, accessibility and tests for known behavior. Remove an unused extension point only after checking consumers and public contracts.

**Try** Trace an apparently unused extension from exports to callers before proposing removal. **Expect** Confirm no public consumers, accessibility behavior or error paths rely on it.

### R07 · S  /  Single responsibility

Identify what would make this code change. If a formatting change and an API retry policy both require editing a row component, separate the policy from rendering.

**Try** Change the date display, then the retry policy. **Expect** Each change has a clear owner without disturbing the other concern.

### R08 · O  /  Open-closed

For a recurring variation, let callers supply a named slot or a small strategy function. A new cell format should not require another branch in a shared table.

**Try** Add a second real table-cell presentation. **Expect** An existing slot accommodates the variation without unrelated conditional branches.

### R09 · L  /  Liskov substitution

Swap two implementations under the same contract. Both must accept the promised inputs and preserve outputs, events, error behavior and reset semantics.

**Try** Run the same success, cancellation and error cases against two loaders. **Expect** Both preserve the documented payload and failure contract.

### R10 · I  /  Interface segregation

Give each consumer only the contract it needs. A price label that reads amount and currency should not require an entire cart store or unrelated callbacks.

**Try** Render a price label outside the checkout page. **Expect** The label needs only its relevant inputs and formatting context.

### R11 · D  /  Dependency inversion

Keep domain decisions independent of a particular HTTP client or storage library. Pass a narrow function into a composable when that boundary is useful.

**Try** Replace the persistence operation with a controlled fake. **Expect** The domain decision runs without constructing an HTTP client or a router.

### R12 · Test the boundary

Compare success and failure across implementations. Change one feature rule and verify its sibling still works. Account for guards and cache updates before removing a layer.

**Try** Force a delayed error in the fake and the real adapter's contract test. **Expect** Differences in error shape or cancellation are visible before shipping.

### R15 · Keep one coherent responsibility

Split an independently testable interaction or reusable view. Avoid extracting a component solely to satisfy a line count.

**Try** Describe the proposed child in one sentence and list its inputs. **Expect** The split owns a coherent interaction and does not create an oversized prop surface.

### R19 · Choose the right state owner

Keep form edits local. Lift shared state to a common parent. Use a store for coordinated state across distant views and a URL for shareable filters.

**Try** Open the same feature twice and edit one draft. **Expect** Only intentionally shared state propagates across instances.

### R20 · Choose ref or reactive by identity

Use ref for a value you replace as a unit. Use reactive for an object whose proxy stays in place. Avoid storing a second copy of derived data.

**Try** Replace a reactive collection after exposing it to a consumer. **Expect** Consumers observe the replacement through the intended reference.

### R21 · Separate pure logic from effects

Use a plain function for deterministic calculations. Extract a use-prefixed composable when a behavior depends on reactive state or lifecycle.

**Try** Run the calculation without Vue or a mounted component. **Expect** Pure business logic has deterministic inputs and no lifecycle dependency.

### R22 · Make composable inputs explicit

Document whether an input is a snapshot, ref or getter. Return a plain object of refs for callers that destructure the result. Test two instances.

**Try** Pass a getter to a composable, change the ID and stop the scope. **Expect** It observes the update once and stops observing on disposal.

### R23 · Keep store transitions understandable

Name actions after domain operations. Keep getters pure. Check who resets user-specific state on logout and what should survive navigation.

**Try** Sign out while a previous user's read is still pending. **Expect** Store and persistence clear. A late response cannot restore the first user's data.

### R24 · Choose communication by distance

Use props and events for direct relationships, slots for caller-owned markup and provide/inject for a subtree. Keep mutations near the provider.

**Try** Mount two providers with different values in sibling subtrees. **Expect** Each consumer reads its intended provider and mutations follow the chosen owner.
