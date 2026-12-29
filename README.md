![Vue Quality — a Codex skill for Vue 3 and Nuxt](assets/vue-quality.svg)

[![Skill checks](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/maidenofnature/vue-quality/actions/workflows/checks.yml)
[**Install**](#install) · [Local test results](docs/evaluation.md) · [78 checks](skills/vue-quality/references/handbook.md) · [Fillable PDF](skills/vue-quality/assets/Vue-3-Code-Review-Checklist.pdf) · [فارسی](README.fa.md)

# Vue Quality

One Codex skill for building, reviewing and testing **Vue 3, Nuxt 3 and Nuxt 4**. Describe the outcome you want. Vue Quality selects one of [11 workflows](#workflows), traces the behavior through the code and suggests a way to verify it.

[22-second walkthrough](assets/vue-quality-walkthrough.mp4) · [Engineering guide](docs/guide.md) · [Review scope](docs/review-scope.md) · [Project policy](AGENTS.vue.md) · [Decision exercises](docs/decisions.md)

## Quick start

**Local v1.3.0 candidate.** From the extracted **source** folder with Python 3.10+ and a fresh Codex project, replace the example path with your project directory.

```sh
python3 scripts/install.py "/path/to/your-project"
python3 scripts/install.py "/path/to/your-project" --check
```

Open a fresh Codex session in that project. Try a read-only request.

```text
$vue-quality Review my current Vue diff. Cite the line and trigger for each
regression, then propose one focused test. Leave the files unchanged.
```

**Example** · A user starts search B while A is still pending. Can A's completion hide B's spinner? [Trace the watcher](#example-review) and run the ten-test demo.

## Install

Choose one scope. A personal installation covers all projects. A project installation can be shared in the repository. The Python installer checks older paths, ancestor directories through the repository root and visible personal copies. It skips existing folders. Run `--check` to verify the exact version and file contents.

| Method | Requires | Destination or result |
| --- | --- | --- |
| Python installer | Source archive or checkout, Python 3.10+ | Codex project or personal, Cursor folder, diagnosis and backup |
| Skills CLI | Node.js, npm and Git | Shared project directory and a skills lockfile |
| Manual skill ZIP | Archive utility | One complete vue-quality directory |
| Cursor plugin ZIP | Compatible plugin loader | Manifest, icon, license and skill in one archive |

### Personal Codex installation

Run from the Vue Quality source checkout. No npm or additional Python packages are needed.

```sh
python3 scripts/install.py --version
python3 scripts/install.py --personal --dry-run
python3 scripts/install.py --personal
python3 scripts/install.py --personal --doctor
```

### From GitHub

Run from your target project. The command follows the public default branch. The local v1.3.0 candidate has not been published. For a fixed version, use a tagged source checkout or its release archive and verify the checksum.

```sh
npx skills@1.7.4 add maidenofnature/vue-quality --skill vue-quality --agent codex --copy
```

<details>
<summary>Pin a published version or use a local checkout</summary>

This example pins the existing v1.2.0 release. To use the candidate locally, substitute the absolute path of the extracted v1.3.0 source folder in the second command and omit the clone. The CLI writes a local source path in `skills-lock.json`. Inspect it before sharing.

```sh
git clone --branch v1.2.0 --depth 1 https://github.com/maidenofnature/vue-quality.git ../vue-quality-v1.2.0
npx skills@1.7.4 add ../vue-quality-v1.2.0 --skill vue-quality --agent codex --copy
```

</details>

<details>
<summary>Manual ZIP and Cursor</summary>

For the local candidate use the supplied skill ZIP and checksum or run `python3 scripts/package.py` in the extracted source. The command writes both bundles to `dist/`. The [release page](https://github.com/maidenofnature/vue-quality/releases/latest) contains published versions only. For a new project with no visible copy, run from its root on macOS or Linux.

```sh
(cd /path/to/dist && shasum -a 256 -c vue-quality-skill-1.3.0.zip.sha256)
mkdir -p .agents/skills
test ! -e .agents/skills/vue-quality && unzip -n /path/to/dist/vue-quality-skill-1.3.0.zip -d .agents/skills
test -f .agents/skills/vue-quality/SKILL.md
```

Keep the entire folder including references, scripts, assets and license together. For manual personal use choose `~/.agents/skills/`. For Cursor use `python3 scripts/install.py "/path/to/your-project" --agent cursor` from the checkout. The dedicated entry is `.cursor/skills/vue-quality/SKILL.md`. Alternatively, the packaged `vue-quality-cursor-1.3.0.zip` contains the [plugin manifest](.cursor-plugin/plugin.json) at its root. Use a single installation method. Skills CLI 1.7.4 selected the shared directory even for Cursor.

</details>

<details>
<summary>Upgrade, repair and rollback</summary>

Use a new backup name each time, outside skill directories on the same filesystem. Review any local modifications first. Replace `--personal` with a project path for a project install.

```sh
python3 scripts/install.py --personal --check
python3 scripts/install.py --personal --upgrade --backup "$HOME/vue-quality-before-upgrade" --dry-run
python3 scripts/install.py --personal --upgrade --backup "$HOME/vue-quality-before-upgrade"
python3 scripts/install.py --personal --check
```

For backup alone, use `--backup` without `--upgrade`. To reverse an upgrade from a verified v1.2.0 backup, use the same candidate installer. It retains the outgoing version as well.

```sh
python3 scripts/install.py --personal --rollback "$HOME/vue-quality-before-upgrade" --backup "$HOME/vue-quality-before-rollback"
```

A locally modified backup requires manual inspection and restoration. Restart Codex after any replacement. The installer leaves project policy and CLI lockfiles untouched.

</details>

### Troubleshooting

| Observation | Action |
| --- | --- |
| Skipped existing | Inspect the printed version. Use `--check` before assuming an upgrade. |
| Incomplete or damaged | Back up the folder and use the explicit upgrade command. An empty directory is never a successful check. |
| Two visible copies | Keep one scope. Move extras outside skill directories. Check the workspace root, nested package, personal directory and configured Codex home. |
| Missing in a new chat | Check the entry file, restart and try the explicit skill name. See [discovery checks](CONTRIBUTING.md). |
| Unexpected lockfile | Local CLI installs can refer to a machine-specific source. Use the Python installer when no CLI lock is desired. |

Check mode exits 0 for an exact match, 1 for an absent, older or modified copy and 2 for invalid or conflicting locations. For automatic use, merge the relevant parts of [AGENTS.vue.md](AGENTS.vue.md) into your existing `AGENTS.md`. Implicit selection is enabled. Discovery alone cannot guarantee invocation on every request.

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

Each of the 11 workflows ran through the combined skill on **IT-Tools, Vue REPL, Nuxt Hacker News and Nuxt UI Dashboard**. In the second full pass, 44 fresh sessions selected the intended guide **44/44** times and earned **87/88** points. A separate four-project rerun after improving the readability guide earned **8/8**. We explicitly supplied the skill in these sessions.

**140 distinct runtime checks** passed on both Node 22 and 24. The 69 browser cases ran in Chromium, Firefox and WebKit. On 11 additional questions repeated three times, the candidate and v1.2.0 each earned 65/66. These examples show no score advantage over the earlier version.

[Results by workflow and limitations](docs/evaluation.md) · [Reproduce the trials](examples/workflows/evaluation/) · [Recorded answers](examples/workflows/evaluation/independent.json)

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
- The optional [project policy](AGENTS.vue.md) tells Codex when to apply Vue Quality. The installer leaves existing project instructions intact.

| Host | Verified locally | Still unverified |
| --- | --- | --- |
| Codex | Project and personal discovery in separate homes, v1.2.0 upgrade and rollback, ZIP extraction | Implicit selection for every request |
| Cursor | Dedicated skill folder, shared CLI copy and plugin contents | Signed-in skill picker and live plugin loading |
| GitHub | Local source checks and release packaging | Hosted workflow and publication of this candidate |

```sh
node skills/vue-quality/scripts/profile.mjs /path/to/vue-app
# From the project root, choose existing first-party directories.
python3 .agents/skills/vue-quality/scripts/inventory.py app public
```

[Contributing and verification](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

The workflow format was inspired by [Laravel Quality](https://github.com/ardavanshamroshan/laravel-quality). The guidance and examples here focus on Vue.
