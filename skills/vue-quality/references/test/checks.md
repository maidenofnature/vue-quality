# Testing field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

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

### M25 · Give controls a name and a role

Use native buttons and links for their intended actions. Give icon buttons accessible names and associate every form field with a label.

**Try** Locate each field by visible label and each action by role and name. **Expect** The same names identify their intended targets in the accessibility tree.

### M26 · Keep keyboard focus usable

Tab through the flow, activate controls, close dialogs and verify focus returns. Visible focus must remain clear when a list or route changes.

**Try** Open a dialog by keyboard, tab through it, dismiss and continue. **Expect** Focus is visible, stays in the modal while open and returns to a sensible control.

### M27 · Make errors actionable

Identify the invalid field in text and associate the message with the input. Verify the error is announced and the user can correct it without losing data.

**Try** Submit an invalid field, correct it and resubmit. **Expect** The field is associated with its error and the stale message disappears on recovery.

### M28 · Respect form behavior

Press Enter and activate secondary buttons. Use `type="button"` for non-submit actions. Check required fields, disabled state and the submitted values.

**Try** Press Enter in the form and activate the secondary Cancel button separately. **Expect** Enter follows the intended submit policy. Cancel never submits accidentally.

### M29 · Verify the changed behavior

Reproduce the original issue and repeat the same interaction after the fix. Check adjacent callers and report any untested steps.

**Try** Run the exact failing interaction before and after the patch. **Expect** The original failure and corrected outcome are documented, or the missing baseline is explicit.

### M30 · Pass required project checks

Run applicable lint, type, test and build scripts. Record failures or blocked checks. A successful transpilation cannot establish template type safety.

**Try** Run the repository's required scripts from a clean checkout. **Expect** Report actual exit status, environment and skipped gates. A build alone is insufficient evidence of type safety.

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
