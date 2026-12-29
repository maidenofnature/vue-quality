![Vue Quality — a Codex skill for Vue 3 and Nuxt](assets/vue-quality.svg)

[![Skill checks](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml)
[**Download v1.2.0**](https://github.com/maidenofnature/vue-quality/releases/download/v1.2.0/vue-quality-skill-1.2.0.zip) · [78 checks](skills/vue-quality/references/handbook.md) · [Fillable PDF](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) · [فارسی](README.fa.md)

# Vue Quality

A single Codex skill for building, reviewing and testing **Vue 3** applications and libraries, including **Nuxt 3 and 4**. Ask for a review to trace a bug to a specific interaction. Ask for a fix to turn that interaction into a regression test.

[Install](#install) · [Example review](#example-review) · [11 workflows](#workflows) · [Review criteria](#review-criteria) · [Contributing](CONTRIBUTING.md)

## Install

Download the [skill ZIP](https://github.com/maidenofnature/vue-quality/releases/download/v1.2.0/vue-quality-skill-1.2.0.zip) from [Releases](https://github.com/maidenofnature/vue-quality/releases/latest). Extract the complete `vue-quality` folder, keeping its references, scripts and assets together.

| Scope | The entry file should be here |
| --- | --- |
| One project | `.agents/skills/vue-quality/SKILL.md` in the project root |
| All your projects | `~/.agents/skills/vue-quality/SKILL.md` |

Start a fresh Codex session in a Vue project. Try this prompt with a file you have changed.

```text
$vue-quality Review my current Vue diff. Rank findings by impact,
cite the file and line, and propose a regression test for each one.
```

<details>
<summary>Install from Git with Python 3</summary>

Run these commands from your Vue project. The installer skips an existing skill and leaves your project instructions unchanged.

```sh
git clone --depth 1 --branch v1.2.0 https://github.com/maidenofnature/vue-quality.git ../vue-quality-skill
python3 ../vue-quality-skill/scripts/install.py .
```

To preview the destination, add `--dry-run` to the second command. To update an existing copy, preserve any local changes before replacing the folder.

</details>

<details>
<summary>Use automatically in Vue projects</summary>

Add the following paragraph to your existing `AGENTS.md`. This is optional. The skill also works when invoked directly.

```md
Use $vue-quality for Vue 3 applications and libraries, including Nuxt 3
and 4, even when the prompt omits the framework. In mixed repositories,
check the target package first. Choose the workflow matching the request
and respect the project's supported versions and conventions.
```

</details>

## Example review

A user types **A**, then **B**. Request B finishes first. A moment later the list changes back to A, even though the search box still says B.

| Sequence | [Original watcher](examples/search/search.js#L8) | [Guarded watcher](examples/search/search.js#L26) |
| --- | --- | --- |
| Search A, receive A | A | A |
| Search A then B, receive B then A | **A** | **B** |
| A finishes while B is pending | Spinner disappears | Spinner stays visible |

**Finding · [M13](skills/vue-quality/references/review/checks.md)**
The old watcher can still write rows, errors and loading state. Invalidate the previous request when the query changes and guard all three updates. Test with a loader that ignores cancellation so a late callback can still run.

Run the [example](examples/search/) from this repository with Node 22 or 24. Its [nine tests](examples/search/search.test.js) use real Vue watchers and controlled promises.

```sh
cd examples/search
npm ci --ignore-scripts
npm run demo
npm test
```

For a source review, the skill reports findings and proposed checks without editing files or running your application. To implement and verify a change, ask explicitly.

```text
$vue-quality Fix the stale search results without changing the component API.
Test both response orders and a late error. Run the focused tests with
mocked requests and report any behavior that remains unverified.
```

## Workflows

The [skill entry point](skills/vue-quality/SKILL.md) selects the relevant guide. All eleven ship in one installation.

| Task | Use this workflow |
| --- | --- |
| Build a feature or debug a component | [Development](skills/vue-quality/references/everyday/guide.md) |
| Identify a regression in a component or pull request | [Review](skills/vue-quality/references/review/guide.md) |
| Follow a behavior across routes, stores and services | [Audit](skills/vue-quality/references/audit/guide.md) |
| Check indirect callers before deleting code | [Cleanup](skills/vue-quality/references/cleanup/guide.md) |
| Simplify names and control flow | [Readability](skills/vue-quality/references/readable/guide.md) |
| Move responsibilities while preserving behavior | [Refactoring](skills/vue-quality/references/refactor/guide.md) |
| Reproduce failures and verify fixes | [Testing](skills/vue-quality/references/test/guide.md) |
| Check an API against Vue and compiler versions | [Modern Vue](skills/vue-quality/references/modern/guide.md) |
| Improve safe rendering and isolate user data | [Defensive controls](skills/vue-quality/references/security/guide.md) |
| Plan incremental upgrades and rollback | [Migration](skills/vue-quality/references/migrate/guide.md) |
| Learn through examples and exercises | [Teaching](skills/vue-quality/references/teach/guide.md) |

## Review criteria

The [handbook](skills/vue-quality/references/handbook.md) pairs every check with a verification case and an expected result.

| Level | Count | Review decision |
| --- | ---: | --- |
| [Mandatory](skills/vue-quality/references/handbook.md#mandatory-checks) | 30 | Flag a concrete failure when the rule applies. |
| [Recommended](skills/vue-quality/references/handbook.md#recommended-practices) | 36 | Explain the benefit and trade-off. Includes KISS, DRY, YAGNI and all five SOLID principles. |
| [Modern](skills/vue-quality/references/handbook.md#modern-patterns) | 12 | Confirm version support and a practical benefit before adopting a newer API. |

**Reviewing by hand?** Save a copy of the [19-page English workbook](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) for each review. Record evidence, follow-up actions and checks that do not apply.

**Unsure which Vue features you can use?** The optional [profiler](skills/vue-quality/scripts/profile.mjs) compares declared, locked and installed versions from local metadata. Run it from this repository with Node.js. An unknown version needs a separate check.

```sh
node skills/vue-quality/scripts/profile.mjs /path/to/your/vue-project
```

## Project

[Contributing and verification](CONTRIBUTING.md) · [Release history](CHANGELOG.md) · [MIT license](LICENSE)

The workflow format was inspired by [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality). The guidance, examples and tests here focus on Vue.
