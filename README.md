![Vue Quality](assets/vue-quality.svg)

# Vue Quality

One Codex skill for building, reviewing and testing Vue 3 applications and libraries, including Nuxt 3 and 4. Choose a task in plain language. The skill selects one of **11 workflows** and uses the checks relevant to your code.

[Install](#install) · [Browse 78 checks](skills/vue-quality/references/handbook.md) · [Fillable PDF](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) · [Skill instructions](skills/vue-quality/SKILL.md) · [فارسی](README.fa.md)

## Try a review

A search for **A** starts first. A search for **B** finishes first. When A finally arrives, does the page still show B? Check the rows, the error message and the loading indicator separately. A stale `finally` block can hide B’s spinner even if the rows are correct.

```text
$vue-quality Review the search in src/components/ProductSearch.vue.
Trace what happens if two requests finish out of order.
Cite the relevant lines and propose a test for each finding.
```

Reviews and audits inspect source without changing files or executing the application. Ask for implementation and verification explicitly when you want them.

```text
$vue-quality Fix the stale search results. Keep the existing component API.
Add a regression test that resolves B before A, run the focused tests
with mocked requests, and tell me what remains unverified.
```

## Install

**Download** the [v1.2.0 skill ZIP](https://github.com/maidenofnature/vue-quality/releases/download/v1.2.0/vue-quality-skill-1.2.0.zip) and extract it. Copy the complete `vue-quality` folder into your project’s `.agents/skills/` directory. For a personal installation across projects, use `~/.agents/skills/` instead. Keep the references, assets and scripts together.

**From Git** you can run these commands from your Vue project with Python 3. The installer skips an existing skill and leaves your project instructions unchanged.

```sh
git clone --depth 1 --branch v1.2.0 https://github.com/maidenofnature/vue-quality.git ../vue-quality-skill
python3 ../vue-quality-skill/scripts/install.py .
```

Start a fresh Codex session and type `$vue-quality`. To request automatic use, add this paragraph to your existing `AGENTS.md`.

> Use $vue-quality for Vue 3 applications and libraries, including Nuxt 3 and 4, even when the prompt omits the framework. In mixed repositories, check the target package first. Select the workflow matching the task and respect the project’s supported versions and conventions.

## Choose a workflow

| If you want to… | Start here |
| --- | --- |
| Build a feature or debug a component | [Development](skills/vue-quality/references/everyday/guide.md) |
| Check a diff for observable regressions | [Review](skills/vue-quality/references/review/guide.md) |
| Trace behavior across pages and stores | [Audit](skills/vue-quality/references/audit/guide.md) |
| Remove code after checking indirect callers | [Cleanup](skills/vue-quality/references/cleanup/guide.md) |
| Simplify names and control flow | [Readability](skills/vue-quality/references/readable/guide.md) |
| Move responsibilities while preserving behavior | [Refactoring](skills/vue-quality/references/refactor/guide.md) |
| Reproduce failures and verify fixes | [Testing](skills/vue-quality/references/test/guide.md) |
| Check an API against your Vue and compiler versions | [Modern Vue](skills/vue-quality/references/modern/guide.md) |
| Review safe rendering and data isolation | [Defensive controls](skills/vue-quality/references/security/guide.md) |
| Plan incremental upgrades and rollback | [Migration](skills/vue-quality/references/migrate/guide.md) |
| Learn through examples and exercises | [Teaching](skills/vue-quality/references/teach/guide.md) |

## How to use the checklist

| Level | Count | Review decision |
| --- | ---: | --- |
| Mandatory | 30 | Flag a concrete failure when the rule applies. |
| Recommended | 36 | Explain the benefit and trade-off. This includes KISS, DRY, YAGNI and all five SOLID principles. |
| Modern | 12 | Confirm version support and a benefit before adopting a newer API. |

The [handbook](skills/vue-quality/references/handbook.md) pairs every check with a verification case and an expected result. Save a copy of the [19-page English workbook](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) for each review. Use the project’s own tools to verify behavior before merging.

## License and credit

[MIT](LICENSE) · The workflow format was inspired by [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality). The guidance and examples here focus on Vue.
