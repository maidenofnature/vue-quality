# Migration field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### M01 · Respect the supported Vue version

Check the runtime, SFC compiler and library peer range. Build against the lowest supported version when adding a newer API.

**Try** Compile the published entry in a consumer on the lowest supported peer version. **Expect** No unsupported macro survives compilation. The consumer renders and updates correctly.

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

### M15 · Prevent duplicate writes

Guard overlapping saves. After a lost reply, reconcile the original operation before retrying. Verify one stored change and one of each intended effect across rollback.

**Try** Double-click Save. Simulate a commit with a lost reply. Recover through each supported adapter, retry twice, then issue a new intent. **Expect** One durable change and one intended effect for the original. The distinct action succeeds independently. Unknown results block automatic retries.

### M16 · Release work when its owner stops

Leave the view and return. Check timers, subscriptions and listeners. Stop watchers created outside the component scope and clear obsolete work.

**Try** Leave and return to a cached route, then remove the cache. **Expect** One active subscription while visible, none after disposal when pause-on-hide is intended.

### M17 · Refresh reused route views

Navigate between two IDs using the same view. Watch the relevant parameter or use a route update guard. Verify back and forward navigation.

**Try** Navigate from record 1 to 2 with a query-only change in between. **Expect** Record 2 loads promptly and unrelated query changes do not refetch the record.

### M18 · Respect navigation outcomes

Cancel a dirty-form navigation and test a redirect. Keep unsaved data on cancellation and show success only when the intended action completes.

**Try** Cancel a dirty navigation, then follow a redirect. **Expect** Cancellation keeps the draft. The success message matches the actual destination.

### M23 · Isolate each SSR request

Create app and stores per request. Render two viewers concurrently. Compare HTML, payload and cache keys. A late reply must stay with its viewer.

**Try** Render A and B concurrently with separate synthetic viewers. **Expect** HTML and serialized state for each contain only the intended viewer.

### M24 · Match the first render

Check valid HTML, locale, dates and IDs. Defer browser work until mount. Match initial data and check for a duplicate Nuxt read during hydration.

**Try** Hydrate a field and observe its original node, focus and console. **Expect** The node is retained, the label focuses the input and no hydration warning appears.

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
