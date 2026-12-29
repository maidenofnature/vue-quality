# Safe rendering field guide

Use only checks relevant to the task. M marks a required outcome when applicable. R marks a recommendation. V marks an optional version-dependent pattern. These are review conventions.

In advice, teaching or plan mode these are proposed cases only. Run checks only within the requested task and an isolated environment.

### M19 · Keep user content out of templates

Render plain text with interpolation. Never compile user-provided templates. Allow v-html only for content covered by a trusted sanitization policy.

**Try** Render the text `<hello>` in a comment. **Expect** The user sees the brackets. There is no new element named hello.

### M20 · Constrain user-controlled destinations

Check links and redirects against allowed schemes and destinations. Validate stored URLs on the server. Avoid binding untrusted style objects.

**Try** Supply one approved destination and one outside the product's allowlist. **Expect** The approved link is usable and the other receives the product's safe fallback.

### M21 · Keep secrets out of the browser

Inspect public configuration, built files, SSR payloads and logs. Only expose values the viewer is permitted to see.

**Try** Give the server a synthetic private marker and a separate public title. **Expect** Only the public title appears in the built client and serialized page state.

### M22 · Enforce access on the server

Verify that the API checks permissions for each protected operation. A hidden button or client route guard only changes the interface.

**Try** Exercise a denied operation with a controlled service fixture. **Expect** The service rejects the operation. The UI shows denial without retaining previous private content.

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
