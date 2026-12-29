# Engineering guide

Start with one user-visible outcome. Locate the state owner, trace a successful and a failed interaction, then decide whether the job is explanation, assessment, change or verification. The [entry point](../skills/vue-quality/SKILL.md) loads the relevant guide. The [review boundaries](review-scope.md) explain which actions each request permits.

## Eleven worked decisions

| Workflow | Before | After or recommended decision | Proof |
| --- | --- | --- | --- |
| [Development](../skills/vue-quality/references/everyday/patterns.md) | A lookup captures the first ID | Watch a getter and invalidate each job | Reject A after B starts and dispose during C |
| [Review](../skills/vue-quality/references/review/completion.md) | A test only counts at least one click | Trace native and emitted listeners | Ask for exactly one parent invocation |
| [Audit](../skills/vue-quality/references/audit/report.md) | Every route is described as checked | Map five capabilities, mark two traced | Identify uninspected boundaries and the next observation |
| [Cleanup](../skills/vue-quality/references/cleanup/retirement.md) | An asset has no direct import | Retain it when a persisted theme still selects it | Open the older theme in a built app |
| [Readability](../skills/vue-quality/references/readable/sfc.md) | A dense translated button | Split attributes, keep the same text nodes and CSS priority | Compare RTL output, zero and disabled state |
| [Refactoring](../skills/vue-quality/references/refactor/extract.md) | A store imports its editor's defaults | Share a pure rule and keep independent drafts | Reset one of two editors after a price change |
| [Testing](../skills/vue-quality/references/test/mounted.md) | A stub reports an event | Mount the parent and real field | Duplicate an event deliberately, then restore and rerun |
| [Modern Vue](../skills/vue-quality/references/modern/consumer.md) | A matching version implies compatibility | Resolve compiler, runtime, peer and package identity | Mount a consumer on the supported minimum |
| [Defensive controls](../skills/vue-quality/references/security/pairs.md) | Only displayed text is asserted | Check literal text and ordinary navigation | Resolve both external and internal destinations |
| [Migration](../skills/vue-quality/references/migrate/bridge.md) | A legacy field uses value/input | Bridge one caller to the new model | Edit, clear, reset and reverse the change |
| [Teaching](../skills/vue-quality/references/teach/practice.md) | A learner guesses correctly | Ask for a reason and a new prediction | Compare the [answer key](../skills/vue-quality/references/teach/feedback.md) after the attempt |

## Apply the principles

KISS favors a clear state transition. DRY applies when the same business decision must evolve together. YAGNI keeps speculative extension points out of a one-caller change. For SOLID, name the responsibility, identify a real variation, compare substitutable implementations, keep consumer contracts narrow and pass volatile dependencies through a small interface.

Example — A checkout draft and a posted invoice show similar totals. Trace the revision, effective date and rounding rule first. Share a cents calculation only when policy matches. Keep rejected drafts and pending flags in their owning screen. With a single rule, a function can be enough. With different policies, force a checkout-only change and compare the invoice against its original contract.

## Try it in a project

Use one prompt per conversation. Add a path, interaction and expected result, then specify the desired mode.

- `$vue-quality Audit our list and detail pages. Show where the shared cache is invalidated and what remains unverified.`
- `$vue-quality Review this diff for a lost draft. Cite the changed line, a reachable trigger and a proposed regression case.`
- `$vue-quality Extract the shared calculation only. Preserve both editors and run the existing isolated tests.`
- `$vue-quality Teach me why this key matters. Include a transfer example and answer key.`

The [decision exercises](decisions.md) cover ownership, write retries, draft identity and Nuxt data reuse. The [78 checks](../skills/vue-quality/references/handbook.md) and [workbook](../skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) are the detailed review references.
