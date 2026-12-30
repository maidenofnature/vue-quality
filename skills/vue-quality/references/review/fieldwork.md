# Evidence for a Vue review

## Establish which behavior changed

For a patch, record the base, changed action and earliest observable difference. If a method is unchanged but the caller now passes a different value, cite the caller. If only a snippet is available, label it a snapshot. A source comparison cannot establish browser focus, server policy or measured speed on its own.

| Evidence | What to write |
| --- | --- |
| Observed | Name the fixture, exact command or supplied recording, and result. |
| Source trace | Connect a reachable input, the affected code and a concrete effect. State assumptions such as instance reuse. |
| Unresolved | Name the missing caller, environmental detail or contract. State the smallest check that would resolve it. |

Apply the project's severity labels. Give priority to persistent data loss, wrong-account output and broken core flows. A less frequent but reproducible interruption still belongs in findings. Keep a cosmetic improvement separate. Group multiple symptoms caused by the same obsolete callback under a single finding.

## Trace the second interaction

A list renders editors holding private drafts. A diff changes `:key="row.id"` to `:key="index"`. On first render both versions look identical. Edit A, then reverse [A, B]. With a positional key the first instance now receives B but retains A's draft. Saving can apply an edit to the wrong record. Check whether the implementation actually holds local state and whether sorting is reachable. A static list of read-only labels does not prove this failure.

**Sample finding.** M10, OrderRows.vue line 32, source trace. Reversing the editable list reassigns the first component to B while its unsaved text belongs to A. Restore the stable record key. Type a distinctive draft, reverse and assert the text remains under A.

## Distinguish stale data from stale UI flags

Map each state write to its request. For A followed by B, finish A while B is pending. A must not clear the spinner. Then finish B before A and allow A to reject. The view must retain B and show no obsolete error. Reject B separately to prove real failures remain visible. Cancellation is an optimization when the loader ignores signals. Guard every commit or use a loader with equivalent invalidation.

## Close the report

List what was inspected, what was excluded and the evidence still needed. If a proposed fix changes ownership or compatibility, name that trade-off. Do not equate an omitted test with a proven defect.

[Vue list identity](https://vuejs.org/guide/essentials/list.html) · [Watchers](https://vuejs.org/guide/essentials/watchers.html)

## Four interactions that expose hidden assumptions

- **Resize once and stop.** Move a splitter in one event. Compare its size label with the rendered width before moving again. A DOM read immediately after a reactive write may see the previous layout. For Vue-driven changes, measure after `nextTick()` or in a post-flush watcher. Consider a resize observer for independent layout changes.
- **Switch panes and go backwards.** At a narrow width, show the preview, return to the editor and press Shift+Tab. Check the actual focus target, including iframes. Opacity and `pointer-events: none` can leave descendants in the tab order. Move focus out before hiding the pane. If using `inert`, remove it when both panes become visible.
- **Reload with a saved preference.** Can a user return to the original order after sorting? Compare exact duplicates with whitespace variants before and after trimming. Ask whether spaces affect identity before classifying a result as wrong.
- **Fail the detail request after loading a summary.** Keep the cached title and return an error for comments. Check that the view distinguishes failure from a successful empty response. Retry and confirm recovery without reloading the application.

[Vue DOM updates](https://vuejs.org/api/general.html#nexttick) · [Watcher timing](https://vuejs.org/guide/essentials/watchers.html#callback-flush-timing)

## Inspect a mixed diff

Separate changed decisions, renamed or removed symbols, formatting and test expectations. Compare the original assertion with the acceptance criterion. If a button test now checks for an event instead of exactly one event, the proof weakened. Only call it double delivery if the listener path supports that claim. For refreshed snapshots, compare names, state, order and missing elements. Follow dynamic registration before treating deletion as safe. Label an existing issue inherited and include it only when material to the change.

Use the team's scale first. Otherwise assign high to lost drafts, misdirected writes or a blocked everyday task, medium to a reproducible narrower interruption, and low to a concrete local cost such as two drifting validators. Keep optional preferences out of defect-only reviews. Report likelihood and evidence separately. A rare but irreversible error can still warrant urgent attention. Give a minimal remedy and one observable assertion.

## Proposed cases for workflow claims

| Change | Evidence needed before deciding | Smallest useful check to propose |
| --- | --- | --- |
| New page links | Follow normalized filters through URL, request, paging and export | Select May in July. Move to page two, go Back, export and compare record IDs against May. |
| Row details fetched on mount | Trace request keys, cache sharing and deduplication | Compare one and twenty visible rows under matching cache conditions. Separate unique records from repeated identical requests. Report counts only with a trace. |
| Save retries after a timeout | Identify which operation was acknowledged and whether the service accepts a replay | Compare a retry of the original edit with a distinct edit from another tab. The newer saved version must survive according to the conflict policy. |
| Removed module | Check route generation, side effects, package exports and old consumers | Propose a production build plus a direct load of the old route and an import by a downstream consumer. |

For a completion claim, match revision, selection, runtime and fixture. A successful component run cannot establish browser behavior. Identify exclusions, overlapping suites and retries. State which supplied result supports each claim. Missing proof does not imply a failed run.

## Challenge the explanation before filing a finding

For a local patch use literal paths, including brackets in Nuxt routes. For example, `git --literal-pathspecs diff --no-ext-diff --no-textconv -- 'app/pages/[id].vue'` reads unstaged changes. Use `--cached` for the index or specify the agreed base and head for a branch. If only a hosted patch is supplied, use that patch and identify missing context. Never run repository-defined diff helpers.

Write the proposed failure as input, decision, visible effect. Try to make it impossible. Check actual parent defaults and modifiers, generated macro behavior for the installed compiler, stable keys, unmount or cancellation, shared caching, and recovery after a rejected write. If a null value cannot reach that branch, drop the finding. If a key or caller is unavailable, state the condition that remains unknown. Distinguish the origin of a defect from confidence in the evidence.

For example, a list that maps 20 visible rows to 20 lookups may use a loader that coalesces identical IDs. One request for each distinct missing ID disproves a duplicate-request claim. A demonstrated redundant request still deserves reporting even without an exact handbook ID. Avoid repurposing M13 for an unrelated performance issue.

For a save path, trace failure before commit separately from a lost reply. Does a retry after switching adapters use the same operation identity and result? Propose one accepted write, one intended effect and no outstanding work after a second replay. Confirm a different edit still succeeds. Missing server evidence is a verification gap. A changed caller that demonstrably creates a second intent merits a finding.

## Review the value before the request count

Trace display → selector → cached record → writer → governing rule. Compare scope, units, rounding, status and effective time. For a list with one confirmed amount of 8 and a pending edit of 9, which should the total include? An optimistic total may correctly differ from a receipt. If authority is unknown, name the product decision and make the optimization conditional. Propose the same fixtures at one and twenty rows. Check exact ordered IDs, displayed values, totals and request counts together, including a partial error. A lower count alone cannot justify reusing an incomplete cache.

## Decide whether another attempt is safe

| Evidence | Reviewer decision | Proposed observation |
| --- | --- | --- |
| Route superseded or user cancelled a read | Stop its retry timer and ignore obsolete commits | Return A → B → A. Reject the first A last. Error, rows and pending belong to the new generation. |
| Temporary read failure | Use the agreed retry budget and server delay where applicable. Bound attempts and elapsed time, including implicit client retries. | With a two-attempt policy, advance a fake clock through two failures. No third request. Manual retry starts one fresh budget. |
| Terminal validation failure | Leave the draft editable and await a correction | Advancing the clock sends nothing. Confirm field feedback. |
| Mutation timed out after possible acceptance | Resolve the operation status first. Replay only under the same identity and an explicit retained replay contract. | Separate a repeated intent from a new edit. One effect for the former. Pending remains visible while status is unknown. |

For a changed watcher check selection and submit within one turn. Propose evidence for both payload owner and shown error. An aborted transport alone cannot establish that a server did no work.

## Trace a wrapper through its compiled bindings

A patch moves `v-bind="attrs"` from before `type="button"` to after it. Trace whether the caller actually supplies `type="submit"` and whether automatic fallthrough also writes to the button. With inheritance disabled and only that spread, the final ordinary binding now wins. Propose a parent form with a submit counter, one secondary click and a separate real submit. If no caller supplies a conflicting attribute, do not claim a changed value. Class, style and event listeners have merge behavior of their own. [Binding order](https://v3-migration.vuejs.org/breaking-changes/v-bind)

`useAttrs()` reflects the latest forwarded attributes but is not a reactive watch source. If an effect needs to follow a changing value, look for a declared prop or an update hook and compare two parent updates without remounting. For a wrapper with multiple roots trace the selected destination, disabled state, keyboard activation and listener count. [Fallthrough](https://vuejs.org/guide/components/attrs.html)

For dynamic slots trace the runtime name and slot-prop shape. Compare the supplied, missing and conditionally empty branches, including the fallback's accessible name. For a transition compare rapid open, close and reopen. A late leave callback must not remove focus or content from the reopened panel. Propose a real browser check if the claim depends on CSS timing.

## Classify a router result before announcing success

A fulfilled push can return a navigation failure. Distinguish a guard returning false (aborted), an intervening navigation (cancelled), and a repeated target (duplicated) with `isNavigationFailure`. A redirect can succeed at another destination. Inspect the final route and `redirectedFrom`. A thrown guard error takes the rejection path. For a saved editor specify separately whether the save committed, whether the page actually changed, and whether a second click should retry the save or just navigation. [Router outcomes](https://router.vuejs.org/guide/advanced/navigation-failures.html)
