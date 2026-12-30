# Coaching field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### M07 · Track changes to inputs

Switch the ID from A to B without remounting. Watch a scalar prop with a getter such as () => props.id. A scalar read during setup is a snapshot.

**Try** Reuse a mounted view with ID A then B. **Expect** The label and dependent details both update to B.

### M08 · Keep computed getters pure

Read the same value twice. Rendering must not send requests, write to other state or sort an input array in place.

**Try** Provide an immutable, deliberately unsorted list and read the sorted output twice. **Expect** The input order is unchanged and no external effect runs.

### M09 · Preserve reactive connections

Check references after replacing a collection or destructuring a store. Consumers must observe the next update. Use storeToRefs for Pinia state.

**Try** Replace a store array after the view has subscribed. **Expect** The rendered count changes without replacing the component.

### M10 · Give stateful rows stable keys

Edit a row and reorder the list. Focus and drafts must follow the record. Use a unique primitive ID and put the key on a repeated template group.

**Try** Type in the first editor and reverse the records. **Expect** The draft follows its record ID after reordering.

### M11 · Keep loop variables in scope

A same-element v-if runs before v-for in Vue 3. Filter the list first when the condition needs the item. Put list-wide conditions on a wrapper.

**Try** Mix active and inactive rows, then toggle the last active one. **Expect** No undefined loop variable. The expected empty state appears.

### M12 · Prevent update loops

Follow each watcher or lifecycle write back to its source. Verify that normalization settles and a parent echo never triggers another edit.

**Try** Echo a normalized value back from the parent. **Expect** Event counts settle after the intended edit with no repeated emissions.

### M13 · Let the right response win

Start searches A and B. Resolve B first, then A. Repeat with A failing. Only B may change the result, error or loading flag once B is active.

**Try** Start A and B, settle A first, then repeat with A rejecting last. **Expect** B owns the spinner, final result and error in both sequences.

### M14 · Handle failure and empty results

Distinguish empty results from HTTP failures. Leave A, return to A, then reject the old save. Keep its failure off the new draft and allow recovery.

**Try** Reject the current request, retry successfully and return an empty array. **Expect** The old error clears and the UI shows an empty state without an active spinner.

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

### V01 · Vue 3.2+  /  script setup

For new single-file components, consider `<script setup>`. Bindings are directly available in the template. Use TypeScript where the project supports it.

**Try** Compile a small single-file component using the project's real tooling. **Expect** Template bindings resolve and the chosen style matches the maintenance context.

### V02 · Vue 3.2+  /  defineProps and defineEmits

Declare the public interface in setup. Choose runtime declarations or type declarations for each macro. Keep runtime checks for external data.

**Try** Change a declared event payload type in a test consumer. **Expect** Type checking flags the mismatch and runtime input validation stays explicit.

### V03 · Vue 3.3+  /  typed event tuples

Use named tuple syntax in defineEmits when it makes event payloads easier to read. Older TypeScript setups can use call signatures.

**Try** Compare an event tuple and a call signature at the lowest supported compiler. **Expect** Consumers see the same payload types or retain the compatible fallback.

### V04 · Vue 3.3+  /  defineSlots

Describe named slots and their props for reusable components. This gives template tooling a way to check how each slot is consumed.

**Try** Supply the wrong field name to a scoped slot in a typed consumer. **Expect** Configured template tooling reports the mismatch where supported.

### V05 · Vue 3.3+  /  toValue

Support values, refs and getters in a composable when callers need that flexibility. Call toValue inside a tracked getter to capture dependencies.

**Try** Pass a constant, ref and getter to the same composable. **Expect** Only reactive inputs change later and the getter is read inside a tracked context.

### V06 · Vue 3.4+  /  defineModel

Use a model ref for a two-way contract. Initialize shared defaults in the parent to avoid drift. Earlier versions can keep explicit props and update events.

**Try** Initialize the parent model as undefined and then set it to zero. **Expect** Parent and child agree on initial and reset semantics.

### V07 · Vue 3.5+  /  Reactive props destructuring

A value destructured directly from defineProps stays reactive in the same script setup block. Pass a getter to watch. Older builds can use props.id.

**Try** Compile the same destructured getter with Vue 3.3 and 3.5 defaults. **Expect** The compiler difference is visible. Reading through the props object works in both.

### V08 · Vue 3.5+  /  Watcher cleanup

Register onWatcherCleanup before the first await. Use the callback’s onCleanup argument for earlier Vue 3 versions. Guard late writes even after aborting.

**Try** Invalidate a request while its first await is pending. **Expect** Cleanup was registered in time and no obsolete write reaches the UI.

### V09 · Vue 3.5+  /  Template refs with useTemplateRef

Match the template ref name and account for null before mount or after v-if removes the node. Older code can keep a matching ref(null).

**Try** Toggle a template-ref target out of the DOM. **Expect** Code handles null and focuses only after the new node is mounted.

### V10 · Vue 3.5+  /  Stable form IDs with useId

Create the ID once in setup. Use it for a label and input, including in SSR. It identifies a component instance, so keep record IDs as list keys.

**Try** Mount two labeled inputs and hydrate the same server markup. **Expect** Each label points to its own unique field and the IDs survive hydration.

### V11 · Vue 3.5+  /  Bounded deep watchers

A numeric deep option limits traversal depth. Verify that updates below the cutoff can safely be ignored. Prefer a narrower getter when possible.

**Try** Change data at the configured traversal boundary and one level deeper. **Expect** Only intended mutations trigger the watcher. No required update is silently lost.

### V12 · Vue 3.5+  /  Lazy hydration for SSR

For an async component below the fold, consider hydrateOnVisible. Confirm first interaction, accessibility and performance on a slow device.

**Try** Scroll an async section into view and interact immediately. **Expect** Verify the requested hydration strategy and first usable interaction in a real browser.

### V13 · Vue 3.3+  /  Explicit attribute routing

Use defineOptions to disable automatic inheritance when the inner control owns the attributes. Forward them once. For older SFCs use a normal script option.

**Try** Change an outer label twice and click once. **Expect** The inner control has the latest label. No duplicate listener fires.

### V14 · Vue 3.4+  /  Stable computed results

Prefer a primitive. For a costly object result read every dependency before comparing fields and reusing a previous result. Measure downstream work.

**Try** Change 2 to 4, then 5 in an even-number indicator. **Expect** The boolean stays true on the first update and changes once on the second.

### V15 · Vue 3.4+  /  One-shot watchers

Use once only for a first notification. An immediate callback also consumes the one run. For ongoing updates keep a normal watcher.

**Try** Watch without immediate. Change a value twice in separate ticks. **Expect** Only the first change runs the callback. A new component gets its own watcher.

### V16 · Vue 3.5+  /  Structural array changes

With a getter for an array prop, use deep 1 to detect replacement and array edits. Watch item fields explicitly when their changes matter too.

**Try** Replace the array, push one item, then edit its label in three ticks. **Expect** The structural callback runs twice. A computed label still updates on the third change.

### V17 · Vue 3.5+  /  Deferred Teleport targets

Use defer when a target mounts later in the same render tick. For an async destination, wait for the real target or provide a permanent host.

**Try** Mount the target after Teleport in the same render and compare a delayed target. **Expect** The first target receives the panel. The delayed case uses an explicit readiness gate.

### V18 · Vue 3.5+  /  IDs across multiple apps

Use a distinct app.config.idPrefix for each Vue root sharing a document. Match the prefix on server and client. Keep useId calls deterministic.

**Try** Hydrate two roots with identical forms and activate each label. **Expect** IDs are unique across the document and each label focuses only its own input.
