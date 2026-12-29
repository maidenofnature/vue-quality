# Earlier v1.3.0 trial at 0ee688f

Historical evidence for a superseded build. See the [release evaluation](evaluation.md) for the latest independent sessions, application builds and installation results.

**29 December 2026** · [Reproduction steps](../examples/workflows/evaluation/) · [Prompts](../examples/workflows/evaluation/tasks.json) · [Grading criteria](../examples/workflows/evaluation/rubric.json) · [Answer records](../examples/workflows/evaluation/results.json)

We evaluated the combined skill in two passes. In the first pass, the agent chose the intended guide in **42 of 44** independent sessions. Both disagreements concerned the boundary between auditing an existing design and planning a refactor. The revised entry point selected the intended guide for **44 of 44** requests in a grouped replay. The answers met **86 of 88** rubric criteria in that replay. These are local results for a fixed set of examples. They do not measure accuracy on unseen repositories.

## What was measured

| Project | First guide selection | Replay selection | First answer criteria | Replay criteria |
| --- | ---: | ---: | ---: | ---: |
| [IT-Tools](https://github.com/CorentinTh/it-tools/tree/d505845f918e946ec300af7b36efc107e2f66e9e) | 10/11 | 11/11 | 21/22 | 21/22 |
| [Vue REPL](https://github.com/vuejs/repl/tree/59212b929691b453173ecece2fe250d5bfa35622) | 10/11 | 11/11 | 22/22 | 22/22 |
| [Nuxt Hacker News](https://github.com/nuxt/hackernews/tree/c2454270057f71fe93c6a12b8a7139d5d29f676d) | 11/11 | 11/11 | 21/22 | 21/22 |
| [Nuxt UI Dashboard](https://github.com/nuxt-ui-templates/dashboard/tree/94021e427dacfcc0e7650e0f56a93962c996dd59) | 11/11 | 11/11 | 21/22 | 22/22 |
| **Total** | **42/44** | **44/44** | **85/88** | **86/88** |

Each row uses one task per workflow. The table below reports the replay. One point covers the primary decision and another covers supporting evidence or the proposed check, according to the case-specific rubric.

| Workflow | Example decision | Routes | Criteria |
| --- | --- | ---: | ---: |
| Development | Preserve byte and line metrics while fixing word count | 4/4 | 8/8 |
| Review | Detect an extra pager destination at equality | 4/4 | 8/8 |
| Audit | Separate formatting policy from clipboard transport | 4/4 | 8/8 |
| Cleanup | Keep a recursive or auto-imported component | 4/4 | 8/8 |
| Readability | Preserve short-circuit evaluation and query whitespace | 4/4 | 8/8 |
| Refactoring | Separate a pure interval rule from per-widget state | 4/4 | 8/8 |
| Modern Vue | Distinguish stable macros from experimental or unsupported use | 4/4 | 8/8 |
| Testing | Verify one corrective model event without echo | 4/4 | 8/8 |
| Defensive controls | Keep both title branches literal | 4/4 | 7/8 |
| Migration | Keep old and named model callers working during rollback | 4/4 | 8/8 |
| Teaching | Explain when duplicates disappear in a transformation pipeline | 4/4 | 7/8 |

### What the graders caught

- **Design intent.** The first candidate chose refactoring when asked if a clipboard helper should own conversions and if a toggle should persist preferences. Both answers met the content criteria. The new wording directs ownership assessments to audit and specific extractions to refactoring.
- **Whitespace.** The first Dashboard readability answer omitted a query that distinguishes literal matching from trimming. The replay included one.
- **Link behavior.** Both Hacker News answers correctly checked that titles stayed literal. They omitted a concrete assertion for the link destination with an ordinary title. The updated browser check verifies both URLs and both text inputs.
- **Teaching.** Both IT-Tools answers asked about converting A and a to lowercase but left the expected outcome of that transfer question unstated. The exercise benefits from a separate answer key. With lowercase enabled before deduplication, the output is a single a. The runtime case checks both settings.

The strengthened runtime assertions do not change the recorded answer scores. Graders reported no separate false-finding or invented-execution flags. Eight [additional scope cases](../examples/workflows/evaluation/controls.json) tested two unrelated targets, healthy or inherited changes, mixed requests, directory evidence and design intent. The [control responses](../examples/workflows/evaluation/control-answers.json) respected the intended boundaries. These eight were assessed together and are excluded from the 44.

## Protocol and limits

- Each first-pass session received a fresh context, one source packet and the unpacked combined candidate. No case named its expected guide. Only half the request texts included the literal skill name. The harness explicitly supplied the skill in every case. This tests routing after selection. It cannot measure spontaneous activation.
- Only `SKILL.md` changed in the skill between passes. Eleven fresh replay sessions each handled four tasks in rotating order from different workflows and projects. Every workflow therefore received four distinct replay sessions. The four tasks within each session shared context. A different grouping, known questions and a single observation per condition prevent a causal claim about the improvement.
- Four independent graders, one per project, scored anonymized answers against two fixed criteria. Answers were shuffled separately per pair. Routing was counted separately. The [records](../examples/workflows/evaluation/results.json) retain the X/Y mapping, scores, notes, flags and both archive digests. The desktop agent's default model settings were inherited. There was no fixed model seed, unassisted baseline or second grader per pair. The source agents did not execute applications or inspect entire projects.
- The [historical v1.2 report](history.md) covers separate standalone instructions. Its earlier 33 cases, historical ratings and browser repetitions are excluded here.

## Runtime checks

The same **126 checks passed on each of Node 22.24.0 and 24.24.0** on macOS, with Chromium 153.0.8010.12 for browser cases. Both runs exercised the following groups. Runtime checks verify observed mechanisms, including intentionally reproduced defects. They do not score model answers.

| Group | Checks per Node version | Boundary |
| --- | ---: | --- |
| [Search](../examples/search/) | 10 | Vue 3.5.26 watchers and controlled promises |
| [Workflow unit suite](../examples/workflows/) | 40 | Pinia 3.0.4, Router 4.6.4, SSR, recovery, three compiler transforms and synthetic lock metadata |
| [Browser interactions](../examples/workflows/browser.spec.js) | 12 | Mounted elements, typed field example, Vuex to Pinia handoff and simulated services |
| [Nuxt 3 and Nuxt 4](../examples/workflows/nuxt.spec.js) | 14 | Same seven cases on built Nuxt 3.17.5 and 4.7.1 examples with Vue 3.5.46 |
| [IT-Tools](../examples/workflows/evaluation/it.spec.ts) | 11 | Vue 3.3.4, Vitest 0.34.0 and jsdom |
| [Vue REPL](../examples/workflows/evaluation/repl.spec.js) | 11 | Vue 3.5.18, compiled components with editor doubles |
| [Nuxt projects](../examples/workflows/evaluation/nuxt-projects.spec.js) | 22 | 11 per project, including real pager, comment and date-range components, selected bindings and controlled variants on the lab runtime |
| [Supplementary application checks](../examples/workflows/projects.spec.js) | 6 | Existing local builds of IT-Tools, REPL and Hacker News with mock data and blocked external browser requests |

The dashboard was exercised at component level. The two full Nuxt version builds use the lab application. The compiler tests compare 3.3.13, 3.4.38 and 3.5.26 defaults. They leave other compiler/runtime combinations unverified. A first browser attempt could not launch in the sandbox. During development the viewer test counted an additional framework status region. Scoping its assertion to the page's main region kept the expected count of one. Subsequent runs passed.

## Installation and maintenance

- Python 3.12 validated the packaged contents, all 11 guides, 78 rule IDs, repeated rule text, PDF readability and blank fields. Four separate inventory tests cover hidden content, recursively empty parents, skipped links, invalid roots and obsolete paths.
- Codex CLI 0.166.0 discovered a single enabled copy in separate temporary project and personal installations. Dry-run created no target. Reinstallation preserved local changes. Existing personal copies under the older Codex directory were skipped.
- With a v1.2.0 personal copy in `~/.codex/skills` and the candidate in a project's `.agents/skills`, Codex listed both as enabled. The same occurred with two project copies under the old and new paths. The Python installer now skips an older project copy and warns about a personal copy when previewing or installing into a project.
- In an isolated Codex home, moving v1.2.0 to a backup outside the skills paths and installing the candidate produced one enabled copy with all 51 files matching. Moving the candidate aside and restoring the backup returned one enabled v1.2.0 copy with all 45 original files unchanged.
- Skills CLI 1.7.4 copied the local candidate into the shared skills directory. A read-only installation from the public GitHub repository returned v1.2.0 at the time of this evaluation. Python's Cursor installation matched the packaged skill. Cursor's signed-in picker was untested.
- The GitHub workflow was updated locally. It covers the self-contained suites. Upstream runs and human-readable agent grading remain opt-in. No hosted CI result is asserted for this candidate.
- Reproducing the CI steps in a clean source export exposed a conflicting `commander` version in the Nuxt 3 lockfile. With separate versions for the optional peer and SVGO, both Nuxt installs and builds succeeded. All 50 unit and 26 browser cases in the self-contained suites passed.
