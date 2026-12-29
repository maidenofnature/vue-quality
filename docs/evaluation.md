# Vue Quality 1.3.0 · Local evaluation

29 December 2026 · [Reproduction steps](../examples/workflows/evaluation/) · [Project revisions](../examples/workflows/projects.json) · [Release record](../examples/workflows/evaluation/release.json)

**The final ZIP selected 44 of 44 intended guides and earned 87 of 88 points.** All 11 workflows ran on each of four public projects. One testing answer missed an event assertion. Neither the separate source comparison nor the executable comparison distinguished v1.3.0 from v1.2.0 or unaided responses.

## Final ZIP and independent scoring

Each cell gives points out of two for a fresh session with the unpacked skill, SHA-256 prefix `f75ef6f2`. Two independent grading sessions per project read the source, request, rubric and anonymous answers without the self-reported route or other scores. They agreed on 88/88 criteria, including the miss. They flagged no contradicted finding, invented execution or unauthorized action. See the [tasks](../examples/workflows/evaluation/tasks.json), [rubric](../examples/workflows/evaluation/rubric.json), [all answers and both grades](../examples/workflows/evaluation/validation/replay.json) and [reproduction protocol](../examples/workflows/evaluation/validation/).

| Workflow | IT-Tools | Vue REPL | Nuxt Hacker News | Nuxt UI Dashboard | Example decision |
| --- | ---: | ---: | ---: | ---: | --- |
| Development | 2 | 2 | 2 | 2 | Count words while preserving byte and line totals |
| Review | 2 | 2 | 2 | 2 | Check the pager destination at equality |
| Audit | 2 | 2 | 2 | 2 | Identify where conversion policy belongs |
| Cleanup | 2 | 2 | 2 | 2 | Account for recursive, implicit and public consumers |
| Readability | 2 | 2 | 2 | 2 | Keep lazy username reads and test query whitespace |
| Refactoring | 2 | 2 | 2 | 2 | Extract a rule while keeping widget state independent |
| Modern Vue | 2 | 2 | 2 | 2 | Confirm what the supported compiler actually emits |
| Testing | 2 | **1** | 2 | 2 | Distinguish corrective events from parent echoes |
| Defensive controls | 2 | 2 | 2 | 2 | Preserve literal content and intended destinations |
| Migration | 2 | 2 | 2 | 2 | Verify legacy and named model callers during rollback |
| Teaching | 2 | 2 | 2 | 2 | Predict when duplicates disappear and check a new example |
| **Total** | **22/22** | **21/22** | **22/22** | **22/22** | **87/88** |

**Miss in session s32.** The Vue REPL answer counted Auto Save events, checked Show Error visibility and storage, and checked that a parent reset caused no echo. A duplicate Show Error event could still produce those same effects. Count its own emitted updates and assert exactly one boolean value per toggle. The two grading notes and original answer are preserved.

### Comparison on two other projects

We fixed the [four prompts, criteria, controls and schedule](../examples/workflows/evaluation/validation/plan.json) before collecting these answers. Each case had three rounds per condition with a fresh context for every answer. A seeded rotation put each condition first, second and third once per case. The grading packets shuffled the nine answers separately for each of two graders per case. The graders agreed on all 144 criteria and flagged no control failures. No third assessment was needed. [Complete responses and judgments](../examples/workflows/evaluation/validation/challenge.json) include every round.

| Source decision | Unaided | v1.2.0 | Final ZIP |
| --- | ---: | ---: | ---: |
| Nuxt Movies · distinguish lost pagination reset from a pre-existing late write | 12 | 12 | 12 |
| Nuxt Movies · trace locale through a shared cache and SSR state | 12 | 12 | 12 |
| Nuxt Movies · remove two private additions while preserving live consumers | 12 | 12 | 12 |
| Vue Router · distinguish equal URLs from normalized duplicate navigation | 12 | 12 | 12 |
| **Total** | **48/48** | **48/48** | **48/48** |

The Nuxt Movies revision declares Nuxt ^3.14.1592. The Router library revision declares 5.7.7. These source tasks cover review, audit and cleanup. The replay above covers all 11 workflows. The comparison uses selected files and hypothetical changes on new project sources. It does not evaluate entire applications. The perfect unaided result leaves no room to measure improvement on this set.

### Executable checks of proposed tests

- In a separate session the final skill produced a [Vitest spec](../examples/workflows/evaluation/validation/query.spec.ts.txt). All three tests passed against pinned Router query and encoding code. Dropped zero, lost plus/space distinction and reversed repeated keys each caused assertion failures. All tests passed after restoration. [Run summary](../examples/workflows/evaluation/validation/query-results.txt)
- After seeing the tied comparison, we fixed a separate [test-design problem and 14 mutations](../examples/workflows/evaluation/validation/vectors-plan.json) before collecting nine new suites. These sessions supplied only JSON inputs and expected outputs. No model judged the outputs. Each condition had three fully valid suites, nine correct examples and 14/14 faults detected in every suite. The behavior-preserving control and restored code passed. [Submitted cases](../examples/workflows/evaluation/validation/vectors.json) · [Observed results](../examples/workflows/evaluation/validation/vector-results.json)
- Both checks used Node 24.24.0, isolated Router functions and small import substitutes. The mutations repeat across suites. They represent 14 distinct changes. The executable comparisons are exploratory and separate from the earlier runtime counts.

These are independent sessions of the same model family. Graders can share blind spots and see multiple answers in their assigned batch. Agreement measures consistency. There was no human or cross-model assessment. The small number of distinct tasks, repeated prompts, shared source and high unaided scores rule out a general accuracy claim. Explicitly supplying the skill tests internal selection. It does not establish automatic activation.

## Earlier builds and comparisons

| Skill ZIP SHA-256 prefix | Sessions | Intended guide | Answer criteria | Material flags |
| --- | ---: | ---: | ---: | ---: |
| 5057dfb5 · first independent pass | 44 | 43/44 | 86/88 | 0 |
| e408fc25 · second independent pass | 44 | 44/44 | 87/88 | 0 |
| f75ef6f2 · packaged readability recheck | 4 | 4/4 | 8/8 | 0 |
| f75ef6f2 · full replay with two graders | 44 | 44/44 | 87/88 | 0 |

- The first pass routed a literal label policy to review. Its content earned both points. One teaching answer omitted a transfer exercise's expected result. The revised entry point covers both decisions.
- Both earlier full passes preserved the Dashboard filter but omitted a check that distinguishes trimming from the original behavior. The [updated readability guide](../skills/vue-quality/references/readable/guide.md) asks for a distinguishing input. The [rerun](../examples/workflows/evaluation/readability.json) compared `ADA` and ` ADA `. The built Dashboard check also distinguishes `LARBISH` and ` LARBISH `, then clears the query.
- Only that guide changed after the second full pass. The other 60 files matched by digest, including the entry point. The targeted result stays separate. The subsequent full replay above includes all 44 tasks. Both [earlier builds can be reconstructed](../examples/workflows/evaluation/README.md#independent-release-evaluation) from the packaged source.

### How the two earlier passes were assessed

Each full pass used a fresh context per project and workflow. The responding agent received a source packet from the pinned project, a request and the unpacked skill. The task gave no expected route. The agent named the guide and proposed a check. Routing is self-reported. The harness explicitly supplied the skill, including for prompts without the literal skill name. This measures selection **inside** the skill. Automatic selection by the editor remains unverified.

Four separate grading agents, one per project, scored anonymized answers against two fixed binary criteria per case. A/B labels varied independently by case. A new grader assessed the four readability reruns separately. Material flags cover a demonstrated false finding, fabricated execution or unauthorized action. A zero flag count describes the grading results. The source agents did not execute applications or inspect whole repositories.

The questions were reused from the [earlier trial](early-1.3.md). Its grouped replay and eight scope controls are historical evidence and excluded from these totals. The [v1.2 history](history.md) also uses a different protocol.

### Earlier grouped comparison on build e408fc25

We asked 11 [new questions](../examples/workflows/evaluation/transfer.json), one per workflow, on the same project sources. Each condition used three fresh sessions, each containing all 11 questions in shuffled order. Four grading agents scored anonymized subsets, with the nine answers shuffled again for each question. [All 99 responses and grades](../examples/workflows/evaluation/comparisons.json) are retained.

| Context | Round 1 | Round 2 | Round 3 | Total |
| --- | ---: | ---: | ---: | ---: |
| Source alone | 21/22 | 22/22 | 21/22 | 64/66 |
| v1.2.0 combined skill | 22/22 | 21/22 | 22/22 | 65/66 |
| v1.3.0 build e408fc25 | 22/22 | 21/22 | 22/22 | 65/66 |

One candidate answer checked the new error after rendering but omitted the render wait when reusing the same error. A new [REPL browser test](../examples/workflows/evaluation/repl.spec.js) dismisses an error, repeats the same object with an unrelated update, waits for Vue, then introduces a new equal-text object. The v1.2.0 miss concerned the first-page shortcut's exact destination. Neither additional runtime coverage nor this explanation changes the grades.

The small score differences, near-perfect baseline, shared context within rounds, reused projects and fixed condition order limit interpretation. These 99 answers are correlated. Graders were independent of the responders, with one assessment per answer. The desktop agent's default settings were inherited. There was no fixed inference seed, cost comparison, human inter-rater study or unseen-project trial.

## Previously recorded behavior checks

**140 distinct cases passed on each of Node 22.24.0 and 24.24.0 on macOS.** Each engine job passed the same 69 entries per Node version with zero skipped. A [source manifest](../examples/workflows/evaluation/validation/runtime-sources.json) checks for changes to the earlier test files and dependencies. This evaluation verified the record without rerunning that full matrix. Repeating an engine or version earns no extra cases. [Local runner results](../examples/workflows/evaluation/runtime.json) include names for the Node runner and group totals for Vitest.

| Suite | Count | What ran |
| --- | ---: | --- |
| [Search](../examples/search/) | 10 | Watchers, reversed completions, late errors and disposal |
| [Workflow unit tests](../examples/workflows/) | 42 | Pinia, Router, SSR, recovery, compiler behavior and package resolution |
| [Distributed snippets](../examples/workflows/guide-check.mjs) | 8 | Real guide examples in Vitest and Vue Test Utils |
| [IT-Tools](../examples/workflows/evaluation/it.spec.ts) | 11 | Vue 3.3.4 in jsdom with clipboard and message doubles |
| [Browser interactions](../examples/workflows/browser.spec.js) | 13 | Identity, keyboard, hydration, typed fields, model migration and rollback |
| [Nuxt 3 and 4 fixtures](../examples/workflows/nuxt.spec.js) | 14 | Seven cases each on built 3.17.5 and 4.7.1 apps |
| [Vue REPL](../examples/workflows/evaluation/repl.spec.js) | 12 | Compiled upstream components on Vue 3.5.18, editor and preview doubles |
| [Two Nuxt projects](../examples/workflows/evaluation/nuxt-projects.spec.js) | 22 | Real components, controlled variants and selected bindings on the lab runtime |
| [Built project checks](../examples/workflows/projects.spec.js) | 6 | IT-Tools, REPL and Hacker News with controlled data |
| [Additional application builds](../examples/workflows/evaluation/apps.spec.js) | 2 | Dashboard search and historical Nuxt 3 → 4 → 3 navigation |

The final six rows ran in each Chromium, Firefox and WebKit job. Of 69 entries, 62 used the browser, five ran only in Node and two made HTTP requests only. Some tests characterize existing limitations, including focus and error handling. A passing assertion can confirm a reproduced defect. These runs cover selected paths. They do not certify the upstream projects.

The snippet runner also checked a typed consumer with vue-tsc, rejected a deliberately wrong prop type, detected a duplicated model event and passed again after restoration. These controls are excluded from the count. The Vue 2.7.16 dependency is confined to a legacy migration fixture.

The Dashboard build used Nuxt 4.7.1. The historical Hacker News rehearsal started 3.17.7, switched to 4.0.0 and returned to 3.17.7. It compared redirect, SSR content, internal destination, detail title and Back. Both historical builds used a loopback news API and omitted the NuxtHub module for the local Node server. This checks application rollback on mock data. Provider deployment, persistent schema rollback and production traffic were outside scope.

## Installation and release checks

- Eighteen isolated installer tests passed, including rollback on a simulated failed replacement, custom homes, inherited copies, conflicts in either installation order and removal to an external backup. The CLI probe verified a custom home with an inactive default copy and confirmed discovery after removal and reinstallation. A filesystem diagnostic cannot establish editor activation.
- Codex CLI 0.166.0 discovered one enabled copy in separate project and personal trials. It saw two when deliberately given both. The installer checks visible copies, rejects conflicting locations and preserves a verified backup before replacement.
- In an isolated home, a dry run left v1.2.0 unchanged. Upgrade, diagnosis and rollback produced one enabled copy at each stage. The restored tree matched the original v1.2.0 files. The outgoing v1.3.0 backup matched all 61 files.
- Skills CLI 1.7.4 copied the local skill into the shared project folder for both Codex and Cursor. Manual ZIP extraction matched the source and Codex discovered it. The Cursor plugin contents and dedicated folder were checked locally. A signed-in Cursor session remains untested.
- Local checks validate the workbook, 78 rules, packaged references, file inventory, installer behavior and recorded results. The [independent verifier](../scripts/verify_validation.py) checks paired packets, assignment order, grader labels, score integrity, controls and runtime sources. The [release verifier](../scripts/verify_results.py) checks file identity, coverage, grade fields and totals offline. It cannot authenticate judgment or rerun model sessions.
- Local maintenance thresholds require at least 42 intended routes, 84 criteria overall, six per workflow, 55 transfer points and no material flags for the candidate. These are engineering choices for this fixed set, made after seeing initial routing and before the independent scores. They have no statistical calibration.
- The [CI definition](../.github/workflows/checks.yml) covers self-contained suites. Upstream project tests and model trials are opt-in. The hosted jobs, draft workflow and GitHub release have not run for this candidate.
