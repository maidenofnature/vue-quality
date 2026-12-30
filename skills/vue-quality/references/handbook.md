# Vue Quality 1.3.0 review checklist

Use the IDs to find the relevant checks. For a source review, propose each case without running it.

## Mandatory checks

### M01 · Respect the supported Vue version

Check the runtime, SFC compiler and library peer range. Build against the lowest supported version when adding a newer API.

**Check** Compile the published entry in a consumer on the lowest supported peer version. **Expected** No unsupported macro survives compilation. The consumer renders and updates correctly.

### M02 · Keep parent data under parent control

Trace writes to props and nested objects. Emit an update when the parent owns the value. Confirm that shared mutations are intentional.

**Check** Freeze a parent-owned record in a fixture and edit the child. **Expected** A change request reaches the owner. No write targets the frozen record.

### M03 · Make Cancel discard edits

Copy edited branches. Cancel must leave saved data intact. Switch records and submit in one turn. Check the draft belongs to the submitted ID.

**Check** Edit the city inside a nested address, cancel, then reopen. **Expected** The original city is still displayed and no save was sent.

### M04 · Match the model on both sides

Match modelValue and update:modelValue or their named equivalents. Check the actual input type, an empty string, zero and a parent reset without an echoed event.

**Check** Send false, toggle once and reset through the parent. For quantity fields compare untouched, cleared and zero. **Expected** One update per toggle and no echo on reset. Omission, null and zero follow the agreed field contract.

### M05 · Deliver each event exactly once

Check event names, payloads and native listener fallthrough. Click the wrapped button once and count the parent calls.

**Check** Activate a wrapped button with Enter and then click it. **Expected** The parent receives one notification per activation, including the agreed payload.

### M06 · Preserve the component interface

Check slot names and slot props, forwarded attributes and exposed methods at real call sites. With multiple roots, route $attrs explicitly.

**Check** Move a wrapper to two roots with a parent supplying a label, named slot and ref. **Expected** The intended control retains the label and the slot and exposed methods still work.

### M07 · Track changes to inputs

Switch the ID from A to B without remounting. Watch a scalar prop with a getter such as () => props.id. A scalar read during setup is a snapshot.

**Check** Reuse a mounted view with ID A then B. **Expected** The label and dependent details both update to B.

### M08 · Keep computed getters pure

Read the same value twice. Rendering must not send requests, write to other state or sort an input array in place.

**Check** Provide an immutable, deliberately unsorted list and read the sorted output twice. **Expected** The input order is unchanged and no external effect runs.

### M09 · Preserve reactive connections

Check references after replacing a collection or destructuring a store. Consumers must observe the next update. Use storeToRefs for Pinia state.

**Check** Replace a store array after the view has subscribed. **Expected** The rendered count changes without replacing the component.

### M10 · Give stateful rows stable keys

Edit a row and reorder the list. Focus and drafts must follow the record. Use a unique primitive ID and put the key on a repeated template group.

**Check** Type in the first editor and reverse the records. **Expected** The draft follows its record ID after reordering.

### M11 · Keep loop variables in scope

A same-element v-if runs before v-for in Vue 3. Filter the list first when the condition needs the item. Put list-wide conditions on a wrapper.

**Check** Mix active and inactive rows, then toggle the last active one. **Expected** No undefined loop variable. The expected empty state appears.

### M12 · Prevent update loops

Follow each watcher or lifecycle write back to its source. Verify that normalization settles and a parent echo never triggers another edit.

**Check** Echo a normalized value back from the parent. **Expected** Event counts settle after the intended edit with no repeated emissions.

### M13 · Let the right response win

Start searches A and B. Resolve B first, then A. Repeat with A failing. Only B may change the result, error or loading flag once B is active.

**Check** Start A and B, settle A first, then repeat with A rejecting last. **Expected** B owns the spinner, final result and error in both sequences.

### M14 · Handle failure and empty results

Distinguish empty results from HTTP failures. Leave A, return to A, then reject the old save. Keep its failure off the new draft and allow recovery.

**Check** Reject the current request, retry successfully and return an empty array. **Expected** The old error clears and the UI shows an empty state without an active spinner.

### M15 · Prevent duplicate writes

Guard overlapping saves. After a lost reply, reconcile the original operation before retrying. Verify one stored change and one of each intended effect across rollback.

**Check** Double-click Save. Simulate a commit with a lost reply. Recover through each supported adapter, retry twice, then issue a new intent. **Expected** One durable change and one intended effect for the original. The distinct action succeeds independently. Unknown results block automatic retries.

### M16 · Release work when its owner stops

Leave the view and return. Check timers, subscriptions and listeners. Stop watchers created outside the component scope and clear obsolete work.

**Check** Leave and return to a cached route, then remove the cache. **Expected** One active subscription while visible, none after disposal when pause-on-hide is intended.

### M17 · Refresh reused route views

Navigate between two IDs using the same view. Watch the relevant parameter or use a route update guard. Verify back and forward navigation.

**Check** Navigate from record 1 to 2 with a query-only change in between. **Expected** Record 2 loads promptly and unrelated query changes do not refetch the record.

### M18 · Respect navigation outcomes

Cancel a dirty-form navigation and test a redirect. Keep unsaved data on cancellation and show success only when the intended action completes.

**Check** Cancel a dirty navigation, then follow a redirect. **Expected** Cancellation keeps the draft. The success message matches the actual destination.

### M19 · Keep user content out of templates

Render plain text with interpolation. Never compile user-provided templates. Allow v-html only for content covered by a trusted sanitization policy.

**Check** Render the text `<hello>` in a comment. **Expected** The user sees the brackets. There is no new element named hello.

### M20 · Constrain user-controlled destinations

Check links and redirects against allowed schemes and destinations. Validate stored URLs on the server. Avoid binding untrusted style objects.

**Check** Supply one approved destination and one outside the product's allowlist. **Expected** The approved link is usable and the other receives the product's safe fallback.

### M21 · Keep secrets out of the browser

Inspect public configuration, built files, SSR payloads and logs. Only expose values the viewer is permitted to see.

**Check** Give the server a synthetic private marker and a separate public title. **Expected** Only the public title appears in the built client and serialized page state.

### M22 · Enforce access on the server

Verify that the API checks permissions for each protected operation. A hidden button or client route guard only changes the interface.

**Check** Exercise a denied operation with a controlled service fixture. **Expected** The service rejects the operation. The UI shows denial without retaining previous private content.

### M23 · Isolate each SSR request

Create app and stores per request. Render two viewers concurrently. Compare HTML, payload and cache keys. A late reply must stay with its viewer.

**Check** Render A and B concurrently with separate synthetic viewers. **Expected** HTML and serialized state for each contain only the intended viewer.

### M24 · Match the first render

Check valid HTML, locale, dates and IDs. Defer browser work until mount. Match initial data and check for a duplicate Nuxt read during hydration.

**Check** Hydrate a field and observe its original node, focus and console. **Expected** The node is retained, the label focuses the input and no hydration warning appears.

### M25 · Give controls a name and a role

Use native buttons and links for their intended actions. Give icon buttons accessible names and associate every form field with a label.

**Check** Locate each field by visible label and each action by role and name. **Expected** The same names identify their intended targets in the accessibility tree.

### M26 · Keep keyboard focus usable

Tab through the flow, activate controls, close dialogs and verify focus returns. Visible focus must remain clear when a list or route changes.

**Check** Open a dialog by keyboard, tab through it, dismiss and continue. **Expected** Focus is visible, stays in the modal while open and returns to a sensible control.

### M27 · Make errors actionable

Identify the invalid field in text and associate the message with the input. Verify the error is announced and the user can correct it without losing data.

**Check** Submit an invalid field, correct it and resubmit. **Expected** The field is associated with its error and the stale message disappears on recovery.

### M28 · Respect form behavior

Press Enter and activate secondary buttons. Use `type="button"` for non-submit actions. Check required fields, disabled state and the submitted values.

**Check** Press Enter in the form and activate the secondary Cancel button separately. **Expected** Enter follows the intended submit policy. Cancel never submits accidentally.

### M29 · Verify the changed behavior

Reproduce the original issue and repeat the same interaction after the fix. Check adjacent callers and report any untested steps.

**Check** Run the exact failing interaction before and after the patch. **Expected** The original failure and corrected outcome are documented, or the missing baseline is explicit.

### M30 · Pass required project checks

Run applicable lint, type, test and build scripts. Record failures or blocked checks. A successful transpilation cannot establish template type safety.

**Check** Run the repository's required scripts from a clean checkout. **Expected** Report actual exit status, environment and skipped gates. A build alone is insufficient evidence of type safety.

## Recommended practices

### R01 · KISS  /  Keep it simple

Compare the current path with the simplest viable alternative. Trace one click to its result. Derive pure values directly and preserve independent drafts.

**Check** Compare a local computed total with a shared store for the same draft and Cancel action. **Expected** Keep one derivation unless another owner genuinely needs it. Cancel leaves the confirmed total intact.

### R02 · KISS  /  Make exceptions visible

Use clear names and early returns for loading, failure and empty results. Keep necessary edge cases. A dense one-liner can make them harder to verify.

**Check** Walk through retry with cached results already visible. **Expected** Reviewers can tell whether previous content stays visible without decoding nested expressions.

### R03 · DRY  /  Don’t repeat yourself

Find business rules that must always change together, such as a discount formula used in two views. Give the rule one owner and test it there.

**Check** Change a rounding rule in a fixture with two small lines. **Expected** All consumers of that same policy produce the agreed value.

### R04 · DRY  /  Check why code looks similar

Two fields can look identical but follow different rules. Share markup or a function only when the callers share the same meaning and reason to change.

**Check** Change a shipping requirement independently of billing. **Expected** Sharing display code does not force both forms to adopt one business policy.

### R05 · YAGNI  /  You aren’t gonna need it

Name the current caller for each option or layer. Defer a speculative extension and name the real change that would justify adding it.

**Check** Find a real caller for every new option. **Expected** Defer a speculative mode if no supported workflow exercises it.

### R06 · YAGNI  /  Keep proven requirements

Keep error handling, accessibility and tests for known behavior. Remove an unused extension point only after checking consumers and public contracts.

**Check** Trace an apparently unused extension from exports to callers before proposing removal. **Expected** Confirm no public consumers, accessibility behavior or error paths rely on it.

### R07 · S  /  Single responsibility

Identify what would make this code change. If a formatting change and an API retry policy both require editing a row component, separate the policy from rendering.

**Check** Change the date display, then the retry policy. **Expected** Each change has a clear owner without disturbing the other concern.

### R08 · O  /  Open-closed

For a recurring variation, let callers supply a named slot or a small strategy function. A new cell format should not require another branch in a shared table.

**Check** Add a second real table-cell presentation. **Expected** An existing slot accommodates the variation without unrelated conditional branches.

### R09 · L  /  Liskov substitution

Swap two implementations under the same contract. Both must accept the promised inputs and preserve outputs, events, error behavior and reset semantics.

**Check** Run the same success, cancellation and error cases against two loaders. **Expected** Both preserve the documented payload and failure contract.

### R10 · I  /  Interface segregation

Give each consumer only the contract it needs. A price label that reads amount and currency should not require an entire cart store or unrelated callbacks.

**Check** Render a price label outside the checkout page. **Expected** The label needs only its relevant inputs and formatting context.

### R11 · D  /  Dependency inversion

Keep domain decisions independent of a particular HTTP client or storage library. Pass a narrow function into a composable when that boundary is useful.

**Check** Replace the persistence operation with a controlled fake. **Expected** The domain decision runs without constructing an HTTP client or a router.

### R12 · Test the boundary

Compare success and failure across implementations. Change one feature rule and verify its sibling still works. Account for guards and cache updates before removing a layer.

**Check** Force a delayed error in the fake and the real adapter's contract test. **Expected** Differences in error shape or cancellation are visible before shipping.

### R13 · Name components by purpose

Prefer descriptive multiword names and consistent filename casing. In compiled templates, PascalCase helps readers recognize component tags.

**Check** Search for two similarly named cards from their imports. **Expected** Names identify intent and follow the local component naming rule.

### R14 · Group related components

Keep a tightly coupled child near its parent. A shared prefix can make a family such as OrderList and OrderListItem easy to find.

**Check** Locate a parent and its private toolbar from the file tree. **Expected** Ownership is discoverable without renaming public imports unnecessarily.

### R15 · Keep one coherent responsibility

Split an independently testable interaction or reusable view. Avoid extracting a component solely to satisfy a line count.

**Check** Describe the proposed child in one sentence and list its inputs. **Expected** The split owns a coherent interaction and does not create an oversized prop surface.

### R16 · Make public inputs readable

Use camelCase prop declarations and kebab-case attributes and listeners in templates. Document units, optional values and payload shapes.

**Check** Call a money input with zero and a cleared value. **Expected** Names, units, optionality and payload semantics distinguish both states.

### R17 · Keep templates easy to scan

Move long expressions into named computed values or functions. Wrap long attribute lists consistently and follow the repository formatter.

**Check** Explain a conditional with two guards and a per-row predicate. **Expected** The named predicate preserves the original short-circuit behavior.

### R18 · Contain styles deliberately

Use scoped styles, modules or the existing naming convention. Prefer a documented class or CSS variable over a selector tied to child internals.

**Check** Change an internal wrapper class in a child. **Expected** Published styling hooks still work. Unexpected parent dependencies are documented.

### R19 · Choose the right state owner

Keep form edits local. Lift shared state to a common parent. Use a store for coordinated state across distant views and a URL for shareable filters.

**Check** Open the same feature twice and edit one draft. **Expected** Only intentionally shared state propagates across instances.

### R20 · Choose ref or reactive by identity

Use ref for a value you replace as a unit. Use reactive for an object whose proxy stays in place. Avoid storing a second copy of derived data.

**Check** Replace a reactive collection after exposing it to a consumer. **Expected** Consumers observe the replacement through the intended reference.

### R21 · Separate pure logic from effects

Use a plain function for deterministic calculations. Extract a use-prefixed composable when a behavior depends on reactive state or lifecycle.

**Check** Run the calculation without Vue or a mounted component. **Expected** Pure business logic has deterministic inputs and no lifecycle dependency.

### R22 · Make composable inputs explicit

Document whether an input is a snapshot, ref or getter. Return a plain object of refs for callers that destructure the result. Test two instances.

**Check** Pass a getter to a composable, change the ID and stop the scope. **Expected** It observes the update once and stops observing on disposal.

### R23 · Keep store transitions understandable

Name actions after domain operations. Keep getters pure. Check who resets user-specific state on logout and what should survive navigation.

**Check** Sign out while a previous user's read is still pending. **Expected** Store and persistence clear. A late response cannot restore the first user's data.

### R24 · Choose communication by distance

Use props and events for direct relationships, slots for caller-owned markup and provide/inject for a subtree. Keep mutations near the provider.

**Check** Mount two providers with different values in sibling subtrees. **Expected** Each consumer reads its intended provider and mutations follow the chosen owner.

### R25 · Profile a realistic workload

Record a slow route or keystroke using browser tools or Vue Devtools. Separate network, JavaScript and rendering time before choosing a fix.

**Check** Record the same interaction on the same dataset before and after a change. **Expected** Report a comparable trace and identify the measured bottleneck.

### R26 · Split heavy features on demand

Use dynamic imports for optional routes or components. Inspect the built chunks and test first navigation on a slow connection.

**Check** Load the home page and then open a rarely used route. **Expected** Its chunk loads when intended. The first navigation has an acceptable fallback.

### R27 · Keep child props stable

Pass each row its selected flag when it only needs a boolean. Avoid recreating equivalent objects on every parent render in a measured hot path.

**Check** Move selection between two records and inspect child updates. **Expected** Explain which row props changed and whether fewer updates improved the interaction.

### R28 · Watch the smallest useful source

Watch a specific field instead of traversing a large object. Debounce expensive lookups where appropriate and clear scheduled work on disposal.

**Check** Edit an unrelated field while observing a search request counter. **Expected** Only relevant changes trigger work and disposal cancels scheduled callbacks.

### R29 · Limit unnecessary DOM work

Paginate or virtualize very large lists when profiling justifies it. Recheck keyboard access, focus, scroll restoration and item identity.

**Check** Scroll a large list, change filters and navigate by keyboard. **Expected** Record identity and usable focus survive recycling or pagination.

### R30 · Choose visibility by lifetime

Use v-if to avoid mounting rarely used content. Consider v-show for frequent toggles when preserving local state is useful. Hidden effects still run.

**Check** Hide and show a form with unsaved edits. **Expected** Draft retention and background effects match the chosen lifetime.

### R31 · Test the public contract

Change props, fill a field or activate a button. Assert rendered output and emitted payloads. Avoid coupling tests to private refs or method names.

**Check** Rename an internal ref without changing the public interface. **Expected** Behavior tests still pass. A broken emitted payload makes them fail.

### R32 · Cover transitions and failures

Include loading, empty, success, failure and retry where relevant. Test a new input while an earlier operation is still pending.

**Check** Resolve an old error after a new successful request. **Expected** The success UI remains intact and a genuine current failure is still visible.

### R33 · Wait for the right update

Await Vue Test Utils actions and prop updates. Settle external promises separately. Use controlled timers for debounced behavior instead of sleeps.

**Check** Replace a delay with a controlled promise and precise render waits. **Expected** Assertions fail for the intended defect without relying on elapsed wall time.

### R34 · Use the right test environment

Test pure functions directly, mount components for interaction and use a browser for layout, focus, navigation and hydration.

**Check** Compare a component test and a browser test for a focus-sensitive dialog. **Expected** The browser verifies the actual active element and keyboard traversal.

### R35 · Keep types useful at boundaries

Model nullable data and event payloads precisely. Validate external data where it enters the app. Avoid suppressions that erase a real mismatch.

**Check** Supply a nullable field and an invalid external record. **Expected** The type checker handles the nullable case and runtime validation handles malformed data.

### R36 · Leave a reproducible review trail

For each concern, give a file and line, a triggering action, the consequence and a focused test. Separate measured regressions from preferences.

**Check** Ask a second reviewer to reproduce the issue from the report alone. **Expected** They can identify the file, trigger, consequence and unverified assumptions.

## Modern patterns

### V01 · Vue 3.2+  /  script setup

For new single-file components, consider `<script setup>`. Bindings are directly available in the template. Use TypeScript where the project supports it.

**Check** Compile a small single-file component using the project's real tooling. **Expected** Template bindings resolve and the chosen style matches the maintenance context.

### V02 · Vue 3.2+  /  defineProps and defineEmits

Declare the public interface in setup. Choose runtime declarations or type declarations for each macro. Keep runtime checks for external data.

**Check** Change a declared event payload type in a test consumer. **Expected** Type checking flags the mismatch and runtime input validation stays explicit.

### V03 · Vue 3.3+  /  typed event tuples

Use named tuple syntax in defineEmits when it makes event payloads easier to read. Older TypeScript setups can use call signatures.

**Check** Compare an event tuple and a call signature at the lowest supported compiler. **Expected** Consumers see the same payload types or retain the compatible fallback.

### V04 · Vue 3.3+  /  defineSlots

Describe named slots and their props for reusable components. This gives template tooling a way to check how each slot is consumed.

**Check** Supply the wrong field name to a scoped slot in a typed consumer. **Expected** Configured template tooling reports the mismatch where supported.

### V05 · Vue 3.3+  /  toValue

Support values, refs and getters in a composable when callers need that flexibility. Call toValue inside a tracked getter to capture dependencies.

**Check** Pass a constant, ref and getter to the same composable. **Expected** Only reactive inputs change later and the getter is read inside a tracked context.

### V06 · Vue 3.4+  /  defineModel

Use a model ref for a two-way contract. Initialize shared defaults in the parent to avoid drift. Earlier versions can keep explicit props and update events.

**Check** Initialize the parent model as undefined and then set it to zero. **Expected** Parent and child agree on initial and reset semantics.

### V07 · Vue 3.5+  /  Reactive props destructuring

A value destructured directly from defineProps stays reactive in the same script setup block. Pass a getter to watch. Older builds can use props.id.

**Check** Compile the same destructured getter with Vue 3.3 and 3.5 defaults. **Expected** The compiler difference is visible. Reading through the props object works in both.

### V08 · Vue 3.5+  /  Watcher cleanup

Register onWatcherCleanup before the first await. Use the callback’s onCleanup argument for earlier Vue 3 versions. Guard late writes even after aborting.

**Check** Invalidate a request while its first await is pending. **Expected** Cleanup was registered in time and no obsolete write reaches the UI.

### V09 · Vue 3.5+  /  Template refs with useTemplateRef

Match the template ref name and account for null before mount or after v-if removes the node. Older code can keep a matching ref(null).

**Check** Toggle a template-ref target out of the DOM. **Expected** Code handles null and focuses only after the new node is mounted.

### V10 · Vue 3.5+  /  Stable form IDs with useId

Create the ID once in setup. Use it for a label and input, including in SSR. It identifies a component instance, so keep record IDs as list keys.

**Check** Mount two labeled inputs and hydrate the same server markup. **Expected** Each label points to its own unique field and the IDs survive hydration.

### V11 · Vue 3.5+  /  Bounded deep watchers

A numeric deep option limits traversal depth. Verify that updates below the cutoff can safely be ignored. Prefer a narrower getter when possible.

**Check** Change data at the configured traversal boundary and one level deeper. **Expected** Only intended mutations trigger the watcher. No required update is silently lost.

### V12 · Vue 3.5+  /  Lazy hydration for SSR

For an async component below the fold, consider hydrateOnVisible. Confirm first interaction, accessibility and performance on a slow device.

**Check** Scroll an async section into view and interact immediately. **Expected** Verify the requested hydration strategy and first usable interaction in a real browser.

### V13 · Vue 3.3+  /  Explicit attribute routing

Use defineOptions to disable automatic inheritance when the inner control owns the attributes. Forward them once. For older SFCs use a normal script option.

**Check** Change an outer label twice and click once. **Expected** The inner control has the latest label. No duplicate listener fires.

### V14 · Vue 3.4+  /  Stable computed results

Prefer a primitive. For a costly object result read every dependency before comparing fields and reusing a previous result. Measure downstream work.

**Check** Change 2 to 4, then 5 in an even-number indicator. **Expected** The boolean stays true on the first update and changes once on the second.

### V15 · Vue 3.4+  /  One-shot watchers

Use once only for a first notification. An immediate callback also consumes the one run. For ongoing updates keep a normal watcher.

**Check** Watch without immediate. Change a value twice in separate ticks. **Expected** Only the first change runs the callback. A new component gets its own watcher.

### V16 · Vue 3.5+  /  Structural array changes

With a getter for an array prop, use deep 1 to detect replacement and array edits. Watch item fields explicitly when their changes matter too.

**Check** Replace the array, push one item, then edit its label in three ticks. **Expected** The structural callback runs twice. A computed label still updates on the third change.

### V17 · Vue 3.5+  /  Deferred Teleport targets

Use defer when a target mounts later in the same render tick. For an async destination, wait for the real target or provide a permanent host.

**Check** Mount the target after Teleport in the same render and compare a delayed target. **Expected** The first target receives the panel. The delayed case uses an explicit readiness gate.

### V18 · Vue 3.5+  /  IDs across multiple apps

Use a distinct app.config.idPrefix for each Vue root sharing a document. Match the prefix on server and client. Keep useId calls deterministic.

**Check** Hydrate two roots with identical forms and activate each label. **Expected** IDs are unique across the document and each label focuses only its own input.
