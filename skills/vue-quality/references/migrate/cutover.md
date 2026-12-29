# Cutover and rollback for stateful operations

First separate a local event rename from an operation that persists state. A toggle with no service needs event parity, parent reset and rollback checks. A toggle that schedules an autosave also needs evidence for the write. Never issue real orders, notifications or duplicate requests to conduct an experiment.

## Decide whether recovery is possible

Inventory the actual writer on each route, including background retries, persisted queues, client versions and tabs that may remain open. Record who can stop intake, drain pending work, inspect durable outcomes and restore the old reader. Before switching the first writer, pause or fence old intake, inventory work in every queue and older client, and reconcile each unconfirmed outcome. Require an observed zero unresolved count or hold the switch. Define how late legacy requests will reach the one writer. Repeat the check before rollback. A clean fixture run cannot establish the live count. If the deployment cannot account for outstanding work or preserve recovery identity for late retries, keep the current writer.

For a single logical edit compare actor, workspace, target, operation, command ID, expected revision, normalized payload and retention window. Check whether both entry points map to the same durable recovery record. Reusing the same key with a different effective account, endpoint namespace or payload comparison can be treated as new work. A browser flag or Pinia state alone cannot establish service deduplication.

| Interruption | Decision before retry or rollback |
| --- | --- |
| Validation failed before dispatch | Correct the draft. Confirm zero stored changes. |
| Confirmed rejection before commit | Preserve the draft. Use the documented retry or conflict flow. |
| Connection lost after dispatch | Mark uncertain. Look up the original operation through the approved recovery path. Never infer failure from a timeout. |
| Commit confirmed, reply lost | Recover the original result or use the service's guaranteed replay contract. Do not generate a fresh intent. |
| Record persisted, notification pending | Reconcile only the missing effect with its owner. If delivery is uncertain, check the recipient's durable receipt before resending. |
| Retry window expired or identity changed | Stop automatic replay and escalate reconciliation to the operation owner. |

## Worked transition from Vuex to Pinia

Use an isolated fake that records writes and accepted effects separately. Start a fresh fixture for each direction. Start with an empty ledger and draft A. Submit once through Vuex, commit order 7, then drop the reply. Switch the client to Pinia while retaining the same operation identity. Recover through the new path and replay again. Require the original order ID, one persisted order, one logical dispatch accepted, no pending work and matching list and detail views. Submit B as a separate legitimate intent, even with identical contents, and expect a second ID. Repeat from Pinia back to Vuex as a rollback rehearsal. Also try a changed payload under A's identity and require a conflict without mutation.

Compare a stale tab against a newer revision separately. Rejecting that edit must preserve the newer result. Resume an old client with stored data written by the new client and with an old-format pending record. If either is unreadable, stop and restore compatibility before switching writers.

## Decision record

Report the operation, supported direction, starting revision, evidence source, identity agreement, pending count, stored result, external receipts and unresolved cases. A mock proves only the client agreement. Name needed service evidence. Choose hold, trial or proceed within the authorized stage. A live switch needs its own request and a named rollback point. On unexplained divergence pause intake, reconcile in-flight work, confirm old-reader compatibility and then restore routing. Keep the compatibility reader until older clients and pending work are accounted for.
