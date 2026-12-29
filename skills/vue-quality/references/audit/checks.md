# Audit field guide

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

### R01 · KISS  /  Keep it simple

**Criterion for the proposed test** Compare the current path with the simplest viable alternative. Trace one click to its result. Derive pure values directly and preserve independent drafts.

**Proposed case only** Compare a local computed total with a shared store for the same draft and Cancel action. **Expected evidence** Keep one derivation unless another owner genuinely needs it. Cancel leaves the confirmed total intact.

### R02 · KISS  /  Make exceptions visible

**Criterion for the proposed test** Use clear names and early returns for loading, failure and empty results. Keep necessary edge cases. A dense one-liner can make them harder to verify.

**Proposed case only** Walk through retry with cached results already visible. **Expected evidence** Reviewers can tell whether previous content stays visible without decoding nested expressions.

### R03 · DRY  /  Don’t repeat yourself

**Criterion for the proposed test** Find business rules that must always change together, such as a discount formula used in two views. Give the rule one owner and test it there.

**Proposed case only** Change a rounding rule in a fixture with two small lines. **Expected evidence** All consumers of that same policy produce the agreed value.

### R04 · DRY  /  Check why code looks similar

**Criterion for the proposed test** Two fields can look identical but follow different rules. Share markup or a function only when the callers share the same meaning and reason to change.

**Proposed case only** Change a shipping requirement independently of billing. **Expected evidence** Sharing display code does not force both forms to adopt one business policy.

### R05 · YAGNI  /  You aren’t gonna need it

**Criterion for the proposed test** Name the current caller for each option or layer. Defer a speculative extension and name the real change that would justify adding it.

**Proposed case only** Find a real caller for every new option. **Expected evidence** Defer a speculative mode if no supported workflow exercises it.

### R06 · YAGNI  /  Keep proven requirements

**Criterion for the proposed test** Keep error handling, accessibility and tests for known behavior. Remove an unused extension point only after checking consumers and public contracts.

**Proposed case only** Trace an apparently unused extension from exports to callers before proposing removal. **Expected evidence** Confirm no public consumers, accessibility behavior or error paths rely on it.

### R07 · S  /  Single responsibility

**Criterion for the proposed test** Identify what would make this code change. If a formatting change and an API retry policy both require editing a row component, separate the policy from rendering.

**Proposed case only** Change the date display, then the retry policy. **Expected evidence** Each change has a clear owner without disturbing the other concern.

### R08 · O  /  Open-closed

**Criterion for the proposed test** For a recurring variation, let callers supply a named slot or a small strategy function. A new cell format should not require another branch in a shared table.

**Proposed case only** Add a second real table-cell presentation. **Expected evidence** An existing slot accommodates the variation without unrelated conditional branches.

### R09 · L  /  Liskov substitution

**Criterion for the proposed test** Swap two implementations under the same contract. Both must accept the promised inputs and preserve outputs, events, error behavior and reset semantics.

**Proposed case only** Run the same success, cancellation and error cases against two loaders. **Expected evidence** Both preserve the documented payload and failure contract.

### R10 · I  /  Interface segregation

**Criterion for the proposed test** Give each consumer only the contract it needs. A price label that reads amount and currency should not require an entire cart store or unrelated callbacks.

**Proposed case only** Render a price label outside the checkout page. **Expected evidence** The label needs only its relevant inputs and formatting context.

### R11 · D  /  Dependency inversion

**Criterion for the proposed test** Keep domain decisions independent of a particular HTTP client or storage library. Pass a narrow function into a composable when that boundary is useful.

**Proposed case only** Replace the persistence operation with a controlled fake. **Expected evidence** The domain decision runs without constructing an HTTP client or a router.

### R12 · Test the boundary

**Criterion for the proposed test** Compare success and failure across implementations. Change one feature rule and verify its sibling still works. Account for guards and cache updates before removing a layer.

**Proposed case only** Force a delayed error in the fake and the real adapter's contract test. **Expected evidence** Differences in error shape or cancellation are visible before shipping.

### R15 · Keep one coherent responsibility

**Criterion for the proposed test** Split an independently testable interaction or reusable view. Avoid extracting a component solely to satisfy a line count.

**Proposed case only** Describe the proposed child in one sentence and list its inputs. **Expected evidence** The split owns a coherent interaction and does not create an oversized prop surface.

### R19 · Choose the right state owner

**Criterion for the proposed test** Keep form edits local. Lift shared state to a common parent. Use a store for coordinated state across distant views and a URL for shareable filters.

**Proposed case only** Open the same feature twice and edit one draft. **Expected evidence** Only intentionally shared state propagates across instances.

### R20 · Choose ref or reactive by identity

**Criterion for the proposed test** Use ref for a value you replace as a unit. Use reactive for an object whose proxy stays in place. Avoid storing a second copy of derived data.

**Proposed case only** Replace a reactive collection after exposing it to a consumer. **Expected evidence** Consumers observe the replacement through the intended reference.

### R21 · Separate pure logic from effects

**Criterion for the proposed test** Use a plain function for deterministic calculations. Extract a use-prefixed composable when a behavior depends on reactive state or lifecycle.

**Proposed case only** Run the calculation without Vue or a mounted component. **Expected evidence** Pure business logic has deterministic inputs and no lifecycle dependency.

### R22 · Make composable inputs explicit

**Criterion for the proposed test** Document whether an input is a snapshot, ref or getter. Return a plain object of refs for callers that destructure the result. Test two instances.

**Proposed case only** Pass a getter to a composable, change the ID and stop the scope. **Expected evidence** It observes the update once and stops observing on disposal.

### R23 · Keep store transitions understandable

**Criterion for the proposed test** Name actions after domain operations. Keep getters pure. Check who resets user-specific state on logout and what should survive navigation.

**Proposed case only** Sign out while a previous user's read is still pending. **Expected evidence** Store and persistence clear. A late response cannot restore the first user's data.

### R24 · Choose communication by distance

**Criterion for the proposed test** Use props and events for direct relationships, slots for caller-owned markup and provide/inject for a subtree. Keep mutations near the provider.

**Proposed case only** Mount two providers with different values in sibling subtrees. **Expected evidence** Each consumer reads its intended provider and mutations follow the chosen owner.

### R25 · Profile a realistic workload

**Criterion for the proposed test** Record a slow route or keystroke using browser tools or Vue Devtools. Separate network, JavaScript and rendering time before choosing a fix.

**Proposed case only** Record the same interaction on the same dataset before and after a change. **Expected evidence** Report a comparable trace and identify the measured bottleneck.

### R26 · Split heavy features on demand

**Criterion for the proposed test** Use dynamic imports for optional routes or components. Inspect the built chunks and test first navigation on a slow connection.

**Proposed case only** Load the home page and then open a rarely used route. **Expected evidence** Its chunk loads when intended. The first navigation has an acceptable fallback.

### R27 · Keep child props stable

**Criterion for the proposed test** Pass each row its selected flag when it only needs a boolean. Avoid recreating equivalent objects on every parent render in a measured hot path.

**Proposed case only** Move selection between two records and inspect child updates. **Expected evidence** Explain which row props changed and whether fewer updates improved the interaction.

### R28 · Watch the smallest useful source

**Criterion for the proposed test** Watch a specific field instead of traversing a large object. Debounce expensive lookups where appropriate and clear scheduled work on disposal.

**Proposed case only** Edit an unrelated field while observing a search request counter. **Expected evidence** Only relevant changes trigger work and disposal cancels scheduled callbacks.

### R29 · Limit unnecessary DOM work

**Criterion for the proposed test** Paginate or virtualize very large lists when profiling justifies it. Recheck keyboard access, focus, scroll restoration and item identity.

**Proposed case only** Scroll a large list, change filters and navigate by keyboard. **Expected evidence** Record identity and usable focus survive recycling or pagination.

### R30 · Choose visibility by lifetime

**Criterion for the proposed test** Use v-if to avoid mounting rarely used content. Consider v-show for frequent toggles when preserving local state is useful. Hidden effects still run.

**Proposed case only** Hide and show a form with unsaved edits. **Expected evidence** Draft retention and background effects match the chosen lifetime.
