# Recovery tests for writes

Pick the boundary that owns the promise. Test local computations with values, UI events through a mounted parent, and a durable write with a controlled adapter. A click count is insufficient evidence of storage or delivery.

## Build a deterministic interruption

Use synthetic actors and a service double with a record ledger, pending effects and recipient receipts. Let it throw at a named step. Keep its state when replacing the Vue app or switching adapters. Record attempted sends separately from accepted outcomes. Advance timers explicitly and stop the app, watchers and clock in teardown.

| Point of failure | Before recovery | After recovery of the original intent |
| --- | --- | --- |
| Before commit | No record or accepted effect, draft retained | One record and one intended receipt |
| Commit, reply lost | Record exists, client is unsure | Recover the same ID, no extra write |
| Dispatch refused | One record, one pending effect, no receipt | Only the pending effect completes |
| Receipt accepted, acknowledgement lost | One receipt, local work may still be pending | Resolve by the same delivery identity, then clear pending |
| Unknown status without a replay guarantee | Outcome unresolved | No automated resubmission. Surface a reconciliation step. |

For every supported recovery path, repeat the same intent twice after recovery. Assert exact record IDs, accepted effects, pending count, visible success and disabled state. Then send a fresh intent with the same values. It must succeed independently. Reject reuse with a changed payload. Repeat in both migration directions with fresh fixtures. Use a negative control that loses the recovery identity to establish that the test can detect duplicates.

## Distinguish an edit from an old response

Start with confirmed quantity 2, edit to 3, then let a cached read of 2 finish. Assert which value belongs in the draft and summary. After saving 3, a previous response must not restore 2. Repeat a rejection and Cancel. A server that rejects stale versions must also preserve the other tab's newer record. Record the service evidence still needed when the fixture only models that behavior.

To diagnose a failure, keep the same clock, user, fixture, package version and selection. Change only the handler under test. Report the first failing assertion and the final run at the reviewed revision. A retry that happens to pass leaves the original failure unexplained.
