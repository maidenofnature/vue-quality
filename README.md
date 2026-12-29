![Vue Quality — a Codex skill for Vue 3 and Nuxt](assets/vue-quality.svg)

[![Skill checks](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml)
[**Install**](#install) · [Local test results](docs/evaluation.md) · [78 checks](skills/vue-quality/references/handbook.md) · [Fillable PDF](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) · [فارسی](README.fa.md)

# Vue Quality

One Codex skill for building, reviewing and testing **Vue 3, Nuxt 3 and Nuxt 4**. Describe the outcome you want. Vue Quality selects one of [11 workflows](#workflows), traces the behavior through the code and suggests a way to verify it.

**New in the v1.3.0 candidate** · [File and directory inventory](skills/vue-quality/references/inventory.md), a [Nuxt 3 to 4 rehearsal](skills/vue-quality/references/migrate/nuxt.md) and [44 source tasks on four projects](examples/workflows/evaluation/). See [what was tested](docs/evaluation.md) and [what remains unverified](#compatibility-and-limits).

## Install

**Choose one scope.** A personal install covers all your projects. A project install can travel with a repository. If you have an older copy, check it before installing another one. Codex CLI 0.166.0 listed both copies as enabled when we combined the two scopes. Use `python3 scripts/install.py --personal --dry-run` from the source checkout to check your personal folders.

**From GitHub** · Run this in the target Vue project to install the public version. The public repository still serves v1.2.0 while v1.3.0 is a local candidate.

```sh
npx skills@1.7.4 add maidenofnature/vue-quality --skill vue-quality --agent codex --copy
```

**From a local checkout** · Choose one of the following scopes to install this candidate. Run the command from the root of the Vue Quality source checkout. The installer skips an existing copy and leaves project instructions unchanged. No npm dependencies are required for this method.

**All your Codex projects**

```sh
python3 scripts/install.py --personal
```

**One Codex project**

```sh
python3 scripts/install.py /path/to/your-project --dry-run
python3 scripts/install.py /path/to/your-project
```

The installer checks `.agents/skills/` and older `.codex/skills/` directories in the chosen scope. It also checks your configured Codex home for personal installs. **Skipped existing** means the installed version is unchanged. A project dry run warns about a personal copy. The project command will still copy the skill if you proceed after that warning.

**Upgrading from v1.2.0** · Move the existing `vue-quality` folder to a backup location outside every skills directory. Run the installer once for your chosen scope. Check the version in the new `SKILL.md` and open a fresh session. To roll back, move the new directory aside and restore the old one at its original path.

In a new Codex session, try a read-only review first.

```text
$vue-quality Review my current Vue diff.
Rank regressions by impact. Give the file, line, trigger and one proposed test.
```

<details>
<summary>Install from a ZIP, with the Skills CLI or in Cursor</summary>

For the last published version, see [GitHub Releases](https://github.com/maidenofnature/vue-quality/releases/latest). For this checkout, `python3 scripts/package.py` builds `dist/vue-quality-skill-1.3.0.zip`. Extract the complete `vue-quality` directory. Keep its references, scripts, license and assets together.

| Scope | Expected entry file |
| --- | --- |
| Codex project | `.agents/skills/vue-quality/SKILL.md` |
| Codex personal | `~/.agents/skills/vue-quality/SKILL.md` |
| Cursor project | `.cursor/skills/vue-quality/SKILL.md` |

When using a ZIP, create the destination first. From a new Vue project on macOS or Linux, for example, use the following commands. Stop if the destination already exists to avoid combining two versions.

```sh
mkdir -p .agents/skills
test ! -e .agents/skills/vue-quality && unzip -n /path/to/vue-quality-skill-1.3.0.zip -d .agents/skills
test -f .agents/skills/vue-quality/SKILL.md
```

Alternatively, from the destination project, point the [Skills CLI](https://github.com/vercel-labs/skills) at the local source checkout.

```sh
npx skills@1.7.4 add "/path/to/vue-quality" --skill vue-quality --agent codex --copy
```

The local CLI also writes a `skills-lock.json`. Check its local source path before sharing it. In this trial, CLI 1.7.4 used the shared `.agents/skills/` path even with the Cursor agent selected.

For the dedicated Cursor folder use `python3 scripts/install.py /path/to/your-project --agent cursor` from the source checkout. The installer skips a detected shared copy. Cursor sign-in and live selection were outside these checks.

</details>

<details>
<summary>Request automatic use in Vue projects</summary>

Add this paragraph to an existing project or personal `AGENTS.md` if you want to make the selection explicit in project policy.

```md
Use $vue-quality for Vue 3 and Nuxt 3 or 4, even if a prompt omits the framework.
In a mixed repository, check the target package first. Respect the project's
supported versions, local conventions and requested scope.
```

Implicit invocation is enabled. Editor discovery and the agent's decision to load a skill are separate behaviors. If the skill does not appear, verify the entry file above and restart the session.

</details>

## Example review

A user types **A**, then **B**. A finishes first. The list still needs B, yet the loading indicator disappears.

> **Medium · [search.js, line 20](examples/search/search.js#L20) · Source trace · [M13](skills/vue-quality/references/review/checks.md?plain=1#L79)**
>
> The first watcher's `finally` block clears the shared loading flag while the second search is still pending. Invalidate the previous callback when the query changes and guard every update. To reproduce it, start A and B with a loader that ignores cancellation, resolve A and check that B still owns the spinner.

```diff
- state.pending.value = false
+ if (!signal.aborted) state.pending.value = false
```

The [complete change](examples/search/search.js#L26) registers cleanup before awaiting and also guards results and errors.

| Sequence | Original | Guarded |
| --- | --- | --- |
| Search A, receive A | A | A |
| Search A then B, receive B then A | **A** | **B** |
| A finishes while B is pending | Spinner disappears | Spinner stays visible |

Run the [demo and ten tests](examples/search/) from **the repository checkout** with Node 22 or 24. The smaller installation ZIP contains only the skill. For a fresh demo checkout, clone the branch containing this README. The older v1.2.0 tag predates the demo.

```sh
cd examples/search
npm ci --ignore-scripts
npm run demo
npm test
```

Review and audit inspect source only. If you also want a change, ask for a separate implementation and verification step.

```text
$vue-quality Fix the stale search results. Keep the public API.
Test both response orders and a late error using controlled requests.
Run the focused checks and report what remains unverified.
```

## Workflows

Use one prompt from the table after `$vue-quality`. All 11 guides share [one entry point](skills/vue-quality/SKILL.md).

| Workflow | Example request | Expected result |
| --- | --- | --- |
| [Development](skills/vue-quality/references/everyday/guide.md) | Add Cancel to the address editor. Preserve the saved address. | A scoped change and observable behavior check |
| [Review](skills/vue-quality/references/review/guide.md) | Check this diff for duplicate events. Leave files unchanged. | Evidence, impact and a proposed regression case |
| [Audit](skills/vue-quality/references/audit/guide.md) | Should the clipboard helper own formatting? Trace both callers. | A design decision, alternative and coverage limits |
| [Cleanup](skills/vue-quality/references/cleanup/guide.md) | Can I remove this auto-imported component? Report only. | Consumers, uncertain paths and removal criteria |
| [Readability](skills/vue-quality/references/readable/guide.md) | Clarify this computed filter without changing its order. | A local before-and-after example |
| [Refactoring](skills/vue-quality/references/refactor/guide.md) | Extract period selection rules. Keep each widget independent. | A small boundary change and parity checks |
| [Testing](skills/vue-quality/references/test/guide.md) | Plan a test for a silent parent reset after one edit. | A fixture, action, assertion and evidence limits |
| [Modern Vue](skills/vue-quality/references/modern/guide.md) | Can a library supporting Vue 3.3 adopt defineModel? | Version evidence, decision and fallback |
| [Defensive controls](skills/vue-quality/references/security/guide.md) | Verify that two synthetic viewers see their own SSR state. | Allowed and excluded outcomes at the requested boundary |
| [Migration](skills/vue-quality/references/migrate/guide.md) | Plan a reversible Vuex to Pinia move for the basket. | Parity table, rollback and unresolved dependencies |
| [Teaching](skills/vue-quality/references/teach/guide.md) | Teach me why reversing rows can move my draft. | Prediction, explanation and a transfer exercise |

## Local test results

[Four real projects](docs/evaluation.md) · 11 workflows per project. The first 44 independent sessions selected 42 intended guides. After clarifying the difference between design assessment and refactoring, the grouped replay selected 44 of 44 and met 86 of 88 answer criteria. The [two missed criteria](docs/evaluation.md#what-the-graders-caught) concern a link destination and a teaching exercise.

The same 126 runtime cases passed on Node 22 and 24. These include selected upstream components, two Nuxt builds and synthetic fixtures. See the [reproduction guide](examples/workflows/evaluation/) for evidence limits.

## Review criteria

The [handbook](skills/vue-quality/references/handbook.md) pairs every check with a verification case and expected result. The [19-page English workbook](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) includes examples, decision exercises and a fillable review log.

| Level | Count | Decision |
| --- | ---: | --- |
| [Mandatory](skills/vue-quality/references/handbook.md#mandatory-checks) | 30 | Flag a concrete failure when applicable. |
| [Recommended](skills/vue-quality/references/handbook.md#recommended-practices) | 36 | Explain the trade-off, including KISS, DRY, YAGNI and all five SOLID principles. |
| [Modern](skills/vue-quality/references/handbook.md#modern-patterns) | 12 | Confirm compiler, runtime and consumer support and a practical benefit. |

## Compatibility and limits

- [Local results](docs/evaluation.md) separate workflow decisions, application behavior, package checks and editor discovery. The badge above follows GitHub's main branch.
- Source-only findings cannot establish browser behavior, backend enforcement or production performance. Confirm the affected behavior in an isolated test environment.
- The [profiler](skills/vue-quality/scripts/profile.mjs) compares locked and installed versions. A match does not establish peer compatibility. The [inventory](skills/vue-quality/scripts/inventory.py) reports paths and empty folders. Determine actual consumers before removing anything.
- Codex project discovery and Cursor file installation have local checks. Cursor's signed-in picker and automatic selection on every assistant request remain unverified.

```sh
node skills/vue-quality/scripts/profile.mjs /path/to/vue-app
# From the project root, choose existing first-party directories.
python3 .agents/skills/vue-quality/scripts/inventory.py app public
```

[Contributing and verification](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

The workflow format was inspired by [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality). The guidance and examples here focus on Vue.
