# Review a completion claim

## Check the evidence against the final revision

Build a short ledger of claim, controlling file and caller, original acceptance condition, evidence revision, environment, exclusions and verdict. Distinguish a missing run from a failing run. Test output predating the last edit cannot verify that edit. Check the original comparison range, generated code policy, staged changes and untracked files if available. Count distinct cases separately from browser repetitions.

## Example with a parent, wrapper and changed test

A PR changes SaveButton.vue to emit click manually. The root is a native button. OrderPage.vue already listens for click to submit. The test now asserts that at least one request occurred. The author reports a passing suite.

1. Trace whether click is declared in emits, whether attributes fall through, whether a second listener is forwarded and whether the caller suppresses duplicate submissions. Inspect conditional roots and actual usage.
2. With an undeclared listener, implicit fallthrough and manual emission, a single native click can invoke the parent twice. The weakened assertion still passes. Report duplicate callback delivery when established. A server-side double charge requires separate evidence.
3. Propose a mounted parent with one click, one submit argument and one invocation, plus a disabled control with none. Preserve keyboard activation. A DOM trigger on a stub alone cannot establish fallthrough.
4. If the event was already declared and the root does not forward another handler, withdraw the double-delivery claim. If the change only alters a label, separate any inherited issue. A static text diff with no handler evidence leaves delivery unresolved.

## Close the report

Example finding — High if the action is irreversible. SaveButton.vue, root click binding. The same listener is reached through the native root and the explicit emission. Declare the forwarded event or remove the redundant emission according to the public contract. Verify one parent invocation with the actual wrapper.

Example of insufficient evidence — The change preserves the current selector and the fixture is green. No introduced regression is established. The report covers the supplied component and caller. The full form, native Enter path and deployed build remain unobserved.
