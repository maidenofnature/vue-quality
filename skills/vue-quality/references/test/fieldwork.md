# Select a test that can fail for the right reason

## Boundary and observable result

| Contract | Smallest useful fixture | Failure signal |
| --- | --- | --- |
| Pure pricing rule | Table of inputs in minor units | Wrong sum, tie handling or precision |
| Watcher or composable | Fresh effect scope, two controlled promises | Stale rows, obsolete error or early idle |
| Model and event | Parent harness and actual child | Wrong payload, twice-delivered event or missed reset |
| Route guard | Fresh memory history and real route definitions | Wrong final location or lost draft |
| SSR | Independent app factories and a server renderer | Other viewer's content or unstable markup |
| Focus and hydration | Browser with the real rendered markup | Unexpected focus, replaced input or hydration warning |

## Force a race without sleeps

Start A and confirm its loader was called. Change the source to B and wait for Vue to start B. Resolve A while B remains pending, then assert busy state. On a fresh instance, finish B first and reject A. Verify B remains visible and the old error is absent. Test a new query after a current error, clearing while pending and disposal. A mock that always honours abort can hide a missing guard.

```js
function deferred() {
  let resolve, reject
  const promise = new Promise((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}
```

Await wrapper actions or `nextTick` for scheduled Vue changes. For external promises use a controlled resolution and the test runner's promise flush helper. For debounces, advance fake timers to the threshold, then flush the promise and Vue work. Restore timers even when assertions fail.

## Prove the fixture detects the defect

In a disposable copy remove only the guard around the stale loading write. The older-first case should fail even if the late-result test passes. Restore the code. A test that still passes may assert too early, never start the second request or inspect only the final result.

## Isolation and reporting

Use a fresh store and router for each test. Stop effect scopes and remove teleported nodes. Keep local fakes independent of production accounts. For a live integration verify its configured environment and expected mutations before running. Report the exact runner, tests executed, failures, skipped browser engines and whether the baseline actually failed.

[Vue testing](https://vuejs.org/guide/scaling-up/testing.html) · [Vue Test Utils async behavior](https://test-utils.vuejs.org/guide/advanced/async-suspense.html)

## Verify hydration and keyboard reachability separately

Capture the server response, retain a reference to an input before hydration, then wait for the UI to become interactive. Confirm that clicking its label focuses the original node. Count browser requests for the exact resource. Zero repeated browser reads with a populated payload says nothing about duplicate server reads. Instrument the server separately if that matters.

For a disclosure, start on the preceding link and use sequential keyboard navigation. Directly focusing the button can hide a missing tab stop. On macOS WebKit, check the system navigation preference and try Option+Tab to include links. Exercise Enter and Space, check visible content and expanded state after each, then check where focus remains. A clean automated scan can miss a click-only control.

Record manual assistive-technology results separately. For a screen-reader pass, record the browser, reader and versions, the name and role announced, both expanded states and where focus returns. Mark this step untested when only automation ran.

## Decide which cases can run

Inspect non-sensitive harness source, scripts, setup, worker configuration and teardown before starting the runner. A testing label alone does not establish isolation. A pure test with local inputs and no app boot can run independently. For integration work, require evidence that the actual harness confines effects to disposable resources. Use a sanitized status from the harness if configuration is selected dynamically. Do not inspect credentials or private settings.

| Resource | Evidence to look for | If absent |
| --- | --- | --- |
| Browser | Fresh context per case, synthetic account, storage and cookies cleared, service worker blocked or explicitly isolated | Keep the browser case planned. A DOM mock can cover logic but cannot establish focus. |
| HTTP and SSR | Local fixture destinations and protection from unintended outbound calls before bootstrap, including the server process | A page route intercept does not cover server fetches. Skip affected requests until the server transport is also controlled. |
| Workers | Per-worker stores, test files, ports, caches and disposable persistence | Avoid sharing writable state across workers. An unknown target remains blocked even with one worker. |
| Cleanup | Teardown runs on failure, restores timers, handlers and mocks, closes contexts and local servers | Restrict execution to self-contained cases. Report missing assurance without exposing configuration. |

## Preserve a meaningful comparison

Capture the revision and relevant pending changes. A clean HEAD omits those edits. Use isolated equivalent copies when needed. For a defect, write the expected public behavior first. Establish why the prior case fails, then rerun the same selection after the last edit. For a refactor, start from a passing characterization. Never reset unrelated work. If the baseline cannot run, identify the missing comparison explicitly.

Check the selected test names and count even when exit status is zero. Compare failed expectations with the product rule before touching assertions. Keep warnings visible. Regenerate a snapshot only for an intentional, inspected output change. Repeat adjacent consumers after focused checks.

- **Clock and locale.** Freeze an expiry instant. Compare one tick before, equality and one tick after in two time zones, including a date rollover. Distinguish the saved instant from translated output, mixed digits and RTL interaction.
- **Two writers.** Load the same record version in two independent clients. Save A, then submit B's stale draft. Compare the visible decision, surviving data and repeated effects with the documented policy. A rapid double click in one component exercises a different case.
- **Validation.** Use valid input for a denied operation and an allowed user for an invalid value. Check the original draft and absence of unintended effects.
- **Request cost.** Compare one and many rows with an equal cache state and the same user task. Count calls by request key and confirm identical visible results.

## Example verification record

| Outcome | Baseline | Final evidence | Limits |
| --- | --- | --- | --- |
| Busy while B is pending | A finished and hid the spinner | Controlled promises held B pending and the spinner stayed visible | No real network timing measured |
| Keyboard focus | No browser available | Browser group excluded by selection | No focus claim |
| Retry fixture | Setup error before assertion | Filter matched zero tests | Unverified until the intended test runs |

Include revision, runner, selection, runtime, isolation outcome and any changed expectations. Report failed assertions separately from runner errors. A skipped case was selected, an excluded suite never ran. Identify flaky retries and preserve the original failure. If 12 focused tests also appear in a 95-test suite, report 95 including 12. Keep mock, local browser, CI and deployment evidence separate.

## A component remount cannot prove reload recovery

1. Switch A → B and call submit in the same synchronous turn. Check both record ID and draft fields. Separately let A start saving, visit B and return to A across two ticks. Reject the old promise. A new draft stays editable without the old error. Reject a current save as the positive control.
2. Open two pages in one isolated browser context with a shared origin. Keep a pending operation across an actual reload. Hold the service reply while another tab requests cutover. Assert the writer does not change until every known operation is reconciled. Retry rollback with fresh unresolved work. A separate context checks viewer isolation.
3. Exercise the installed legacy and replacement stores through the same mounted parent. Compare returned promises, error shape, effect counts, computed display and reset behavior. Test restored callers against existing data. Label a synthetic server and shared storage explicitly. A local guard cannot prove distributed exclusion.
4. For SSR compare independent concurrent requests, serialized payloads and initial DOM reuse. For a model verify input type, exactly one named update and a silent parent-driven reset on the same instance. Separate the render tick, request settlement and browser navigation.

## Give each sibling its own event trace

For two instances of a toggle, listen to each instance at its actual component boundary. Keep a separate array of argument lists per instance, even when only one update is forwarded to the outer parent. A class, storage write or final boolean cannot distinguish duplicate identical events.

| Action | First control's accumulated calls | Second control's accumulated calls |
| --- | --- | --- |
| Mount false and true | [] | [] |
| Activate first once | [[true]] | [] |
| Activate second once | [[true]] | [[false]] |
| Reset both from the parent and await Vue | [[true]] | [[false]] |

Assert the displayed values and unchanged sibling after each interaction. Introduce a duplicate emission in the second control in a disposable copy. The event check must fail even if the visible result is identical. Restore and repeat. If the harness can observe only the outer parent, say which child's event count remains unknown.

## Choose a Nuxt test environment

Keep pure transformations in a fast unit suite. For a component that needs an auto-import, an injected plugin or async setup, use the project's Nuxt runtime test project and `mountSuspended` from `@nuxt/test-utils/runtime` when available. Start with a concrete route and a controlled service. Resolve once with data, reject on a fresh instance, retry and confirm the current item and absence of an old error. Reset mock state and unmount between cases. A mock returning immediate data cannot check the pending branch. To observe pending UI, mount the surrounding boundary before resolving the dependency.

For a real SSR claim, use a separate end-to-end file with the built app. Compare the raw first response, payload, hydrated DOM and requests on a second navigation. Keep runtime and end-to-end helpers in separate environments. [Nuxt testing](https://nuxt.com/docs/4.x/getting-started/testing)
