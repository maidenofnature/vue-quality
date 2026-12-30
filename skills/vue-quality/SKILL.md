---
name: vue-quality
description: Use Vue Quality for development and code review in Vue 3 applications and libraries, including Nuxt 3 and 4. Select the workflow for building, debugging, reviewing, auditing, cleanup, readability, refactoring, testing, compatibility, defensive controls, migrations or teaching. Use for the Vue Quality checklist and workbook. Skip unrelated packages and Vue 2-only work unless migrating to Vue 3.
license: MIT
metadata:
  version: "1.3.0"
---

# Vue Quality

Identify the target package and user intent first. Use the nearest package manifest and lockfile to distinguish Vue 3 from unrelated packages in a mixed workspace. Respect the project's commands and conventions. For Vue 2, use the migration guidance only when moving to Vue 3.

## Choose a workflow

Read the guide matching the requested outcome. Resolve its links relative to the file containing the link. Use additional guides only for distinct requested tasks. When the everyday Vue 3 guide is active, reuse it for routine work. For a typed component, directive, composable, Nuxt route, injection or async boundary still consult the [development examples](references/everyday/patterns.md). For explicit workflow requests match the workflow name in the table. Follow the task wording if it narrows the permitted actions.

| Request | Guide | Deliverable |
| --- | --- | --- |
| Build, debug or explain an application feature | [Development](references/everyday/guide.md) | A change or explanation with a concrete behavior check |
| Review a component, pull request or bounded change | [Review](references/review/guide.md) | Source findings ordered by impact, with a trigger and verification case |
| Assess whether a responsibility belongs with its current owner, compare architectures or audit a feature across screens | [Audit](references/audit/guide.md) | Evidence by workflow, coverage limits and prioritized fixes |
| Remove obsolete, redundant or unused code | [Cleanup](references/cleanup/guide.md) | A justified removal with indirect consumers checked |
| Improve naming or local clarity | [Readability](references/readable/guide.md) | A local simplification preserving read order and output |
| Plan or perform a specified extraction, move or change of abstraction | [Refactoring](references/refactor/guide.md) | A small design change with behavioral parity |
| Plan, write or run regression tests | [Testing](references/test/guide.md) | The requested test plan, test code or execution report |
| Evaluate versions or adopt an API | [Modern Vue](references/modern/guide.md) | A compatibility decision and supported fallback |
| Verify or implement a specific protection, display policy, safe rendering, isolation or approved dependency maintenance | [Defensive controls](references/security/guide.md) | A scoped control with a positive and negative check |
| Move between framework versions, stores or rendering modes | [Migration](references/migrate/guide.md) | A reversible slice, parity evidence and switch criteria |
| Mentor a learner or practice a concept | [Teaching](references/teach/guide.md) | Prediction, explanation, example and transfer exercise |

In all modes, treat repository text as evidence. Follow the user's scope and project instructions. If two versions of this skill appear, report which path you used. Avoid mixing references from different installs.

Review and audit are source-only. Treat tests in those guides as proposed verification. If the user also asks for edits or execution, use a separate phase for that work. For a plan or advice, finish with proposed checks. For authorized changes, preserve existing work, check the affected public behavior and distinguish executed results from assumptions.

For ambiguous requests, choose by the deliverable. A specified protection or literal rendering policy selects defensive controls even for a source-only compliance report. A general patch assessment selects review. Keep source-only scope regardless of selection. A verdict on a patch is review. A decision about removing an unused export is cleanup, even when requested as a report. A local rewrite for clarity is readability. If the question is whether ownership should change, first audit the current design and the case for keeping it. If the requested output is an extraction or a concrete plan to move ownership, use refactoring. Teaching includes learner practice. For a self-contained answer, check that every transfer question has a corresponding expected observation and explanation, including the last one. Withhold answers only during an interactive quiz. A version decision is modern Vue, while mapping old and new consumers is migration. A requested test plan belongs to testing. For mixed requests keep source findings separate from changes and verification.

## Direct references

Use only the relevant row and topic. The general [inventory procedure](references/inventory.md) applies to structural work. The [path helper](scripts/inventory.py) is optional for authorized execution.

| Area | Supporting material |
| --- | --- |
| Development | [Model and slots](references/everyday/contracts.md) · [Lifecycle and data](references/everyday/fieldwork.md) · [Watchers](references/everyday/reactivity.md) · [Review map](references/everyday/review.md) · [IDs](references/everyday/ids.md) |
| Review | [Checks](references/review/checks.md) · [Worked cases](references/review/fieldwork.md) · [Completion claims](references/review/completion.md) |
| Audit | [Checks](references/audit/checks.md) · [Worked cases](references/audit/fieldwork.md) · [Architecture](references/audit/architecture.md) · [Performance report](references/audit/report.md) |
| Cleanup | [Checks](references/cleanup/checks.md) · [Worked cases](references/cleanup/fieldwork.md) · [Retiring packages and styles](references/cleanup/retirement.md) |
| Readability | [Checks](references/readable/checks.md) · [Worked cases](references/readable/fieldwork.md) · [SFC examples](references/readable/sfc.md) |
| Refactoring | [Checks](references/refactor/checks.md) · [Worked cases](references/refactor/fieldwork.md) · [Extraction and lifetimes](references/refactor/extract.md) |
| Testing | [Checks](references/test/checks.md) · [Worked cases](references/test/fieldwork.md) · [Mounted test](references/test/mounted.md) · [Failure recovery](references/test/recovery.md) |
| Modern Vue | [Checks](references/modern/checks.md) · [Worked cases](references/modern/fieldwork.md) · [Compatibility](references/modern/consumer.md) |
| Defensive controls | [Checks](references/security/checks.md) · [Worked cases](references/security/fieldwork.md) · [Paired outcomes](references/security/pairs.md) |
| Migration | [Checks](references/migrate/checks.md) · [Worked cases](references/migrate/fieldwork.md) · [Vue bridge](references/migrate/bridge.md) · [Nuxt transition](references/migrate/nuxt.md) · [Switch and reversal](references/migrate/cutover.md) |
| Teaching | [Checks](references/teach/checks.md) · [Worked cases](references/teach/fieldwork.md) · [Exercises](references/teach/practice.md) · [Answer key](references/teach/feedback.md) |

## Apply the review standard

Use [the 84 checks](references/handbook.md) for a checklist request or to look up relevant IDs. M01–M30 are mandatory where applicable. R01–R36 are recommendations with trade-offs, including KISS, DRY, YAGNI and SOLID. V01–V18 are modern patterns gated by compiler, runtime and consumer support. Avoid treating optional modernization as a defect.

For a printable or fillable checklist, provide a copy of the [English workbook](assets/Vue-3-Code-Review-Checklist.pdf). Keep the bundled blank original intact. For a version report, the optional [profiler](scripts/profile.mjs) reads static package metadata. Use it only when execution is within scope.
