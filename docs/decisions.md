# Vue 3 decision exercises

## Who owns the decision?

Two screens use the same save helper. Checkout shows a draft total. Billing shows the last accepted invoice. Decide whether sharing still makes sense.

### Trace one action both ways

Start at the field and follow its model, validation, store action, cache key and rendered result. Then work backwards from the shared helper. Look for route names, storage keys or branches that know both features. Trace a healthy sibling before generalizing.

### Compare like with like

Use the same actor, record, revision and clock. Change a quantity from 2 to 3. A draft can show 3 while the invoice still shows 2. Reject the save and press Cancel. Only a confirmed update should change the invoice. Record what the service actually guarantees.

### Compare two designs

Keep one helper if both features use one rounding rule. If checkout alone changes, try separate pure calculations while keeping the revision guard in one place. Compare behavior, effort and the number of callers touched. A second layout alone may only need a slot.

### Try to disprove the recommendation

Apply a checkout-only change. The invoice fixture should stay the same. Submit an old revision through each path. Both should preserve the newer record. An import cycle alone cannot establish recursion. Show the repeated call or reactive write.

### Record the boundary

List which routes you traced and which you only inventoried. Give the strongest reason to keep the current design, the smallest reversible improvement and the observation that would change your mind. Separate maintenance costs from demonstrated defects.

**Review prompt** Which behavior would break if we removed this layer? Check its public callers, guards, error mapping and cache updates before recommending deletion.

## Can this save be retried?

A Vuex client sends an order. The server commits it but the reply disappears. A Pinia client takes over. Decide what would make a retry safe.

### Identify the same intent

Compare the effective actor, workspace, target, command ID, normalized payload and retention window. A gateway using a different account may see no prior receipt even with the same ID. A disabled button only guards one client.

### Locate the interruption

Distinguish a rejection before commit, a lost reply after commit and a notice accepted without an acknowledgement. Preserve the draft. Reconcile an unknown outcome with the service before sending more work. Recover only the missing effect.

### Test both directions

Use a fresh isolated fixture in each direction. Submit through the old writer and recover through the new one. Repeat for rollback. Replay twice. Require the original order ID, one persisted order, one accepted notice and no pending work.

### Check the controls

A changed payload under the original ID should follow the conflict policy. Send identical contents as a genuinely new action with a fresh ID. It should succeed independently. Repeat with an older tab and verify that stale edits preserve the newer record.

### Decide whether to proceed

Before switching writers and again before rollback, pause intake and account for old tabs and queues. Require zero unresolved writes and check old readers against the new format. If the evidence is missing, keep the current writer and identify the recovery owner.

**Review prompt** What did the test prove about the UI, storage and delivery? A fake checks the modeled contract. Record which service or deployment evidence is still missing.

## Which draft owns this reply?

A customer edits an address, starts a save, visits a second address and returns to the first. The original save fails. Decide where the failure belongs.

### Capture an editing session

Record the draft owner and increment a generation on reset, replacement or cancellation. Capture that pair with a copy of the edited fields when submitting. A matching record ID can belong to a newer session.

### Switch and submit before the next tick

Change from A to B and call submit immediately. A default watcher can still hold A's draft. Either prevent the mismatched submission or initialize the draft in the same turn. Check the actual ID and address sent together.

### Leave, return and reject

Visit B and reopen A on separate updates. Change the draft and reject the first save. Preserve the fresh value. Report the failure to its original owner. Reject a current save separately to prove that feedback still works.

### Try a different input method

Compose a word, select a candidate with Enter and commit the text. Interim keystrokes must not trigger the final save. Check the committed text, a normal Enter and a paste. Exercise a real input method where available.

### Keep the write accountable

An invisible error does not settle a write. If the reply was lost after acceptance, retain the operation identity and check its outcome. Release the correct lock without clearing a newer operation or repeating a confirmed save.

**Review prompt** Which field values, pending indicator and error should a user see after returning to A? Record one test for a late reply and another for a same-turn submit.

## Can these Nuxt reads share a key?

A sidebar and a detail view both load a book. One needs just the title. Another viewer opens the same route. Decide what can be shared and for how long.

### Write down the real inputs

List the book ID, locale and public scope for each result. A reused key shares reactive data and error state. Use different keys for different answers. Avoid personal data in serialized keys.

### Compare options before deduplicating

Compare the handler, deep setting, transform, selected fields, cache lookup and default. Check the installed version for other shared options. Use one full result with local projections when both consumers can share its lifetime.

### Test a valid empty result

Return a defined envelope with an empty list for an empty success. A null or undefined loader result may trigger an extra browser request. A rejected request needs separate feedback and a bounded retry.

### Count requests and check values

Compare server HTML, serialized data and the first hydrated view. Keep the original input node. Record exact titles, ordering and request counts on a cold visit, a client transition and a return visit.

### Change viewer while a read is pending

Load A, switch to B, resolve B first and then settle A. Inspect the active view, cached component and persisted state. Repeat with an old rejection. Data and feedback must remain associated with the right viewer.

**Review prompt** Should the sidebar share a full result, derive a local projection or request a separate resource? Give the observation that would change your choice.
