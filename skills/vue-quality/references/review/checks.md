# Review field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

Source only. Each scenario below describes evidence to propose or interpret. Never execute a scenario, load private data or change files in this role.

### M01 · Respect the supported Vue version

**Criterion for the proposed test** Check the runtime, SFC compiler and library peer range. Build against the lowest supported version when adding a newer API.

**Proposed case only** Compile the published entry in a consumer on the lowest supported peer version. **Expected evidence** No unsupported macro survives compilation. The consumer renders and updates correctly.

### M02 · Keep parent data under parent control

**Criterion for the proposed test** Trace writes to props and nested objects. Emit an update when the parent owns the value. Confirm that shared mutations are intentional.

**Proposed case only** Freeze a parent-owned record in a fixture and edit the child. **Expected evidence** A change request reaches the owner. No write targets the frozen record.

### M03 · Make Cancel discard edits

**Criterion for the proposed test** Copy edited branches. Cancel must leave saved data intact. Switch records and submit in one turn. Check the draft belongs to the submitted ID.

**Proposed case only** Edit the city inside a nested address, cancel, then reopen. **Expected evidence** The original city is still displayed and no save was sent.

### M04 · Match the model on both sides

**Criterion for the proposed test** Match modelValue and update:modelValue or their named equivalents. Check the actual input type, an empty string, zero and a parent reset without an echoed event.

**Proposed case only** Send false, toggle once and reset through the parent. For quantity fields compare untouched, cleared and zero. **Expected evidence** One update per toggle and no echo on reset. Omission, null and zero follow the agreed field contract.

### M05 · Deliver each event exactly once

**Criterion for the proposed test** Check event names, payloads and native listener fallthrough. Click the wrapped button once and count the parent calls.

**Proposed case only** Activate a wrapped button with Enter and then click it. **Expected evidence** The parent receives one notification per activation, including the agreed payload.

### M06 · Preserve the component interface

**Criterion for the proposed test** Check slot names and slot props, forwarded attributes and exposed methods at real call sites. With multiple roots, route $attrs explicitly.

**Proposed case only** Move a wrapper to two roots with a parent supplying a label, named slot and ref. **Expected evidence** The intended control retains the label and the slot and exposed methods still work.

### M07 · Track changes to inputs

**Criterion for the proposed test** Switch the ID from A to B without remounting. Watch a scalar prop with a getter such as () => props.id. A scalar read during setup is a snapshot.

**Proposed case only** Reuse a mounted view with ID A then B. **Expected evidence** The label and dependent details both update to B.

### M08 · Keep computed getters pure

**Criterion for the proposed test** Read the same value twice. Rendering must not send requests, write to other state or sort an input array in place.

**Proposed case only** Provide an immutable, deliberately unsorted list and read the sorted output twice. **Expected evidence** The input order is unchanged and no external effect runs.

### M09 · Preserve reactive connections

**Criterion for the proposed test** Check references after replacing a collection or destructuring a store. Consumers must observe the next update. Use storeToRefs for Pinia state.

**Proposed case only** Replace a store array after the view has subscribed. **Expected evidence** The rendered count changes without replacing the component.

### M10 · Give stateful rows stable keys

**Criterion for the proposed test** Edit a row and reorder the list. Focus and drafts must follow the record. Use a unique primitive ID and put the key on a repeated template group.

**Proposed case only** Type in the first editor and reverse the records. **Expected evidence** The draft follows its record ID after reordering.

### M11 · Keep loop variables in scope

**Criterion for the proposed test** A same-element v-if runs before v-for in Vue 3. Filter the list first when the condition needs the item. Put list-wide conditions on a wrapper.

**Proposed case only** Mix active and inactive rows, then toggle the last active one. **Expected evidence** No undefined loop variable. The expected empty state appears.

### M12 · Prevent update loops

**Criterion for the proposed test** Follow each watcher or lifecycle write back to its source. Verify that normalization settles and a parent echo never triggers another edit.

**Proposed case only** Echo a normalized value back from the parent. **Expected evidence** Event counts settle after the intended edit with no repeated emissions.

### M13 · Let the right response win

**Criterion for the proposed test** Start searches A and B. Resolve B first, then A. Repeat with A failing. Only B may change the result, error or loading flag once B is active.

**Proposed case only** Start A and B, settle A first, then repeat with A rejecting last. **Expected evidence** B owns the spinner, final result and error in both sequences.

### M14 · Handle failure and empty results

**Criterion for the proposed test** Distinguish empty results from HTTP failures. Leave A, return to A, then reject the old save. Keep its failure off the new draft and allow recovery.

**Proposed case only** Reject the current request, retry successfully and return an empty array. **Expected evidence** The old error clears and the UI shows an empty state without an active spinner.

### M15 · Prevent duplicate writes

**Criterion for the proposed test** Guard overlapping saves. After a lost reply, reconcile the original operation before retrying. Verify one stored change and one of each intended effect across rollback.

**Proposed case only** Double-click Save. Simulate a commit with a lost reply. Recover through each supported adapter, retry twice, then issue a new intent. **Expected evidence** One durable change and one intended effect for the original. The distinct action succeeds independently. Unknown results block automatic retries.

### M16 · Release work when its owner stops

**Criterion for the proposed test** Leave the view and return. Check timers, subscriptions and listeners. Stop watchers created outside the component scope and clear obsolete work.

**Proposed case only** Leave and return to a cached route, then remove the cache. **Expected evidence** One active subscription while visible, none after disposal when pause-on-hide is intended.

### M17 · Refresh reused route views

**Criterion for the proposed test** Navigate between two IDs using the same view. Watch the relevant parameter or use a route update guard. Verify back and forward navigation.

**Proposed case only** Navigate from record 1 to 2 with a query-only change in between. **Expected evidence** Record 2 loads promptly and unrelated query changes do not refetch the record.

### M18 · Respect navigation outcomes

**Criterion for the proposed test** Cancel a dirty-form navigation and test a redirect. Keep unsaved data on cancellation and show success only when the intended action completes.

**Proposed case only** Cancel a dirty navigation, then follow a redirect. **Expected evidence** Cancellation keeps the draft. The success message matches the actual destination.

### M19 · Keep user content out of templates

**Criterion for the proposed test** Render plain text with interpolation. Never compile user-provided templates. Allow v-html only for content covered by a trusted sanitization policy.

**Proposed case only** Render the text `<hello>` in a comment. **Expected evidence** The user sees the brackets. There is no new element named hello.

### M20 · Constrain user-controlled destinations

**Criterion for the proposed test** Check links and redirects against allowed schemes and destinations. Validate stored URLs on the server. Avoid binding untrusted style objects.

**Proposed case only** Supply one approved destination and one outside the product's allowlist. **Expected evidence** The approved link is usable and the other receives the product's safe fallback.

### M21 · Keep secrets out of the browser

**Criterion for the proposed test** Inspect public configuration, built files, SSR payloads and logs. Only expose values the viewer is permitted to see.

**Proposed case only** Give the server a synthetic private marker and a separate public title. **Expected evidence** Only the public title appears in the built client and serialized page state.

### M22 · Enforce access on the server

**Criterion for the proposed test** Verify that the API checks permissions for each protected operation. A hidden button or client route guard only changes the interface.

**Proposed case only** Exercise a denied operation with a controlled service fixture. **Expected evidence** The service rejects the operation. The UI shows denial without retaining previous private content.

### M23 · Isolate each SSR request

**Criterion for the proposed test** Create app and stores per request. Render two viewers concurrently. Compare HTML, payload and cache keys. A late reply must stay with its viewer.

**Proposed case only** Render A and B concurrently with separate synthetic viewers. **Expected evidence** HTML and serialized state for each contain only the intended viewer.

### M24 · Match the first render

**Criterion for the proposed test** Check valid HTML, locale, dates and IDs. Defer browser work until mount. Match initial data and check for a duplicate Nuxt read during hydration.

**Proposed case only** Hydrate a field and observe its original node, focus and console. **Expected evidence** The node is retained, the label focuses the input and no hydration warning appears.

### M25 · Give controls a name and a role

**Criterion for the proposed test** Use native buttons and links for their intended actions. Give icon buttons accessible names and associate every form field with a label.

**Proposed case only** Locate each field by visible label and each action by role and name. **Expected evidence** The same names identify their intended targets in the accessibility tree.

### M26 · Keep keyboard focus usable

**Criterion for the proposed test** Tab through the flow, activate controls, close dialogs and verify focus returns. Visible focus must remain clear when a list or route changes.

**Proposed case only** Open a dialog by keyboard, tab through it, dismiss and continue. **Expected evidence** Focus is visible, stays in the modal while open and returns to a sensible control.

### M27 · Make errors actionable

**Criterion for the proposed test** Identify the invalid field in text and associate the message with the input. Verify the error is announced and the user can correct it without losing data.

**Proposed case only** Submit an invalid field, correct it and resubmit. **Expected evidence** The field is associated with its error and the stale message disappears on recovery.

### M28 · Respect form behavior

**Criterion for the proposed test** Press Enter and activate secondary buttons. Use `type="button"` for non-submit actions. Check required fields, disabled state and the submitted values.

**Proposed case only** Press Enter in the form and activate the secondary Cancel button separately. **Expected evidence** Enter follows the intended submit policy. Cancel never submits accidentally.

### M29 · Evidence for changed behavior

**Criterion for the proposed test** Does the supplied evidence show the original failure and corrected outcome?

**Proposed case only** Compare the same failing interaction before and after the patch. **Expected evidence** The original failure and corrected outcome are documented, or the missing baseline is explicit.

### M30 · Evidence for required project checks

**Criterion for the proposed test** Which lint, type, test and build gates apply, and which supplied results cover this revision?

**Proposed case only** Request the relevant CI results, including exclusions and any blocked gates. **Expected evidence** Report actual exit status, environment and skipped gates. A build alone is insufficient evidence of type safety.
