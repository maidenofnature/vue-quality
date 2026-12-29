---
name: vue-quality
description: Use Vue Quality for development and code review in Vue 3 applications and libraries, including Nuxt 3 and 4. Select the workflow for building, debugging, reviewing, auditing, cleanup, readability, refactoring, testing, compatibility, defensive controls, migrations or teaching. Also use for the Vue Quality checklist and review workbook.
license: MIT
metadata:
  version: "1.2.0"
---

# Vue Quality

Identify the target package and user intent first. Use the nearest package manifest and lockfile to distinguish Vue 3 from unrelated packages in a mixed workspace. Respect the project's commands and conventions. For Vue 2, use the migration guidance only when moving to Vue 3.

## Choose a workflow

Read the guide matching the requested outcome. Resolve its links relative to the file containing the link. Use additional guides only for distinct requested tasks. If the everyday Vue 3 guide is already active, its guidance also covers the development row.

| Request | Guide | Deliverable |
| --- | --- | --- |
| Build, debug or explain an application feature | [Development](references/everyday/guide.md) | A change or explanation with a concrete behavior check |
| Review a component, pull request or bounded change | [Review](references/review/guide.md) | Source findings ordered by impact, with a trigger and verification case |
| Assess a feature across screens or an entire application | [Audit](references/audit/guide.md) | Evidence by workflow, coverage limits and prioritized fixes |
| Remove obsolete, redundant or unused code | [Cleanup](references/cleanup/guide.md) | A justified removal with indirect consumers checked |
| Improve naming or local clarity | [Readability](references/readable/guide.md) | A local simplification preserving read order and output |
| Move responsibilities or change an abstraction | [Refactoring](references/refactor/guide.md) | A small design change with behavioral parity |
| Plan, write or run regression tests | [Testing](references/test/guide.md) | The requested test plan, test code or execution report |
| Evaluate versions or adopt an API | [Modern Vue](references/modern/guide.md) | A compatibility decision and supported fallback |
| Implement safe rendering, isolation or approved dependency maintenance | [Defensive controls](references/security/guide.md) | A scoped control with a positive and negative check |
| Move between framework versions, stores or rendering modes | [Migration](references/migrate/guide.md) | A reversible slice, parity evidence and switch criteria |
| Mentor a learner or practice a concept | [Teaching](references/teach/guide.md) | Prediction, explanation, example and transfer exercise |

Review and audit are source-only. Treat tests in those guides as proposed verification. If the user also asks for edits or execution, use a separate phase for that work. For a plan or advice, finish with proposed checks. For authorized changes, preserve existing work, check the affected public behavior and distinguish executed results from assumptions.

## Apply the review standard

Use [the 78 checks](references/handbook.md) for a checklist request or to look up relevant IDs. M01–M30 are mandatory where applicable. R01–R36 are recommendations with trade-offs, including KISS, DRY, YAGNI and SOLID. V01–V12 are modern patterns gated by compiler, runtime and consumer support. Avoid treating optional modernization as a defect.

For a printable or fillable checklist, provide a copy of the [English workbook](assets/Vue-3-Code-Review-Checklist.pdf). Keep the bundled blank original intact. For a version report, the optional [profiler](scripts/profile.mjs) reads static package metadata. Use it only when execution is within scope.
