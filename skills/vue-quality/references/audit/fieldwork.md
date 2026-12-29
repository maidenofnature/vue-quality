# Investigate a vertical slice

## Sampling plan

List the entry points that expose the same outcome. For an order total, include the detail page, compact cart, confirmation and any downloadable receipt in scope. For each, locate the owner of the source values, the calculation, the formatter and the persistence boundary. Record unknowns where a service or package is unavailable.

| Surface | Owned state | Comparison | Evidence to collect |
| --- | --- | --- | --- |
| Route | Selection and query | Direct load versus internal navigation | Same selected ID and canonical filters |
| Composable | Request and pending state | Success, retry and rapid switch | Which callback changes the screen |
| Pinia | Shared basket | Logout and account switch | No retained items or late repopulation |
| SSR | Initial payload | Two concurrent users | Each receives a request-local snapshot |
| Editor | Draft and save | Parent refresh, save, cancel | Draft and persisted values follow the chosen policy |

## Diagnose one repeated rule

Suppose desktop rounds a fee on the line sum while mobile rounds each line first. Two 4-cent lines at 10 percent produce 1 cent and 0 cents respectively with nearest-cent rounding. One large line would hide this. The counterexample proves disagreement. The authoritative contract determines which result is correct. Do not infer receipt behavior from a missing backend.

Collect the same input at each surface. Separate a rounding disagreement from display formatting or a different discount base. Record currency scale and tie policy. If the owner confirms shared semantics, put the formula in one pure function and retain presentation-specific formatting. Where the policies differ intentionally, name them explicitly and add one characterization case per policy.

## Scope a performance concern

Inspect how many children receive changed props when selection moves. Passing an active ID may update every row, while an active flag may change only two. Before suggesting a rewrite, request a profile with representative row counts, a production-like build and the same interaction. Keep render count separate from latency. A repeated computed read can be cached, so repetition alone does not establish a cost.

## Deliver the audit

Report inspected paths and the denominator when known. Distinguish independent instances of one defect from unrelated patterns. Give each root cause one owner, one concrete case and one next check. Include working safeguards worth preserving. Exclude unsampled surfaces from any coverage claim.

[Pinia state](https://pinia.vuejs.org/core-concepts/state.html) · [Vue performance](https://vuejs.org/guide/best-practices/performance.html)

## Measure coverage before ranking problems

Inventory user capabilities from actual routes, menus, API clients, component entry points and tests. Include background refresh, file transfers, destructive actions and alternate clients. Mark each inspected, sampled, unavailable or outside the request. Count capabilities separately from files. Start with one known-good path under the same conditions. If a sibling disagrees, compare another independent implementation and the shared owner before calling it systemic. A single shared defect can have many symptoms.

| Sample | Evidence to compare | Proposed acceptance check |
| --- | --- | --- |
| Read and export | Active filters, stable ordering, page cursor and export query | Select a subset spanning two pages. Page through, return and compare exported IDs with the intended subset. |
| Update and delete | Raw form, normalized payload, omitted field, zero, explicit clear, validation and resulting view | Rejected save keeps the draft. A confirmed deletion updates both list and detail and corrects an empty last page. |
| Concurrent edits | Prior version, ownership, optimistic state, retries and final result | Compare a repeated submission after a timeout with a separate stale edit. Observe acknowledgment and stored outcome separately. |
| Cached display | Key, viewer, locale, write invalidation and expiry clock | Compare cold and warm reads across locales before, at and after expiry. After a successful write, both list and detail agree. |
| Background work | Request key, cancellation, visibility, refresh and cache owner | Compare one row with twenty rows. Count repeated requests independently of render time. On route exit, stale work cannot overwrite the next view. |
| Large file or list | Page limits, ordering and progress on interruption | Compare IDs before and after a resume. Identify skipped or duplicate work and unverified service behavior. |

## Sequence the response

Example inventory for four capabilities. Desktop checkout and compact cart inspected, confirmation sampled, receipt unavailable. Desktop and compact cart disagree for the rounding example. Label that discrepancy confirmed. Until the owner confirms the policy, which path to change remains open. A local naming violation belongs under team rules, a duplicated change under maintenance cost, and a suspected slow render under unresolved evidence.

Rank irreversible effects and blocked common workflows first. Resolve the product decision, characterize each caller, then change the shared owner and recheck consumers. Give each step a dependency and an observable acceptance case. Preserve healthy behavior as a control. Score only on request. For example, weight core capabilities twice and secondary ones once, report verified passing weight over assessed weight, and list unassessed weight separately. Never turn a score into an assessment of an author.

## Interruption matrix for a standalone audit

Start with a successful operation. Identify the authoritative record, durable effects, intended count, recovery owner, operation key, retention and scope. Trace a stop immediately before and after **each** durable effect. Trace recovery twice, then a different edit. Count attempted deliveries, accepted effects and pending work independently. These are proposed checks against a disposable service double.

| Last known boundary | First recovery | Second replay and control |
| --- | --- | --- |
| Browser persisted intent only | Reconcile existing status before resubmission | One stored edit after acceptance. A different edit still works. |
| Record stored, notification pending | Resume delivery under the original identity | One record and one accepted delivery. No outstanding item. |
| Recipient accepted, acknowledgement lost | Establish recipient deduplication and receipt retention | Extra attempts may be valid. A second accepted delivery violates a once-only promise. |
| Browser died after confirmation | Reload receipt or reconcile before draining the queue | A stale background worker must not submit a new intent. |

Trace tab A queuing revision 3 offline, tab B confirming revision 4 and the old worker waking after sign-out. Identify which owner blocks the stale write, confines local data to the original viewer and handles an expired receipt. Inspect conflict rules, queue leases and recovery worker behavior in supplied source. Record unsupported guarantees as unknown. Compare a healthy online path before extending a finding to other screens.
