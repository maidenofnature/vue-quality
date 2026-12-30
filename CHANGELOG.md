# Changelog

## 1.3.0 · Local release candidate

- **Installation** — Added version reporting, file checks, duplicate detection, strict scope checks, inherited-copy diagnosis, custom Codex homes, project conflict checks, explicit upgrade, verified rollback, removal with a backup and restoration into an empty scope. Prevented a second shared install alongside a dedicated Cursor copy. Added tests for the README commands and same-version replacements. Added a separate Cursor plugin archive.
- **Documentation** — Revised English and Persian instructions. Added a project policy, review boundaries, a ten-test search example and a short walkthrough. Expanded the English workbook to 84 checks on 20 pages and added a searchable offline edition.
- **All 11 workflows** — Added [worked decisions](docs/guide.md) for development, review, audit, cleanup, readability, refactoring, testing, modernization, defensive controls, migration and teaching. Clarified routing and evidence for each. Added cases on typed injection, Nuxt navigation, component lifetime, transition classes, array watchers, model events and independent app IDs.
- **Executable examples** — Added type and behavior checks against distributed snippets, deliberate failure cases, version resolution checks and a legacy model migration exercise. Covered multi-selector Yarn Classic and Berry entries.
- **Independent evaluation** — Recorded two separate 44-session trials, a four-case readability recheck and an additional blinded comparison with v1.2.0 and unaided answers. Replayed all 44 sessions on the revised ZIP. Added a new three-condition comparison across all eleven workflows, double grading and executable regression controls. See the [full results](docs/evaluation.md).
- **Regression coverage** — Fixed manual installation under macOS zsh and tested the README commands in both sh and zsh. Bound replay to the current file manifest. Added guidance for parent-driven resets and exact DOM assertions, with pinned component tests in CI. Added a third regression test for slot lifecycle after grading. Checked local documentation links and reproduced earlier builds from their original revisions. Preserved the [previous run](examples/workflows/evaluation/previous/) separately from the fresh evaluation.
- **Release verification** — Added three-engine checks, full Dashboard and historical Nuxt 3 → 4 → 3 application exercises, evidence checksums and regression gates. Prepared the manual draft workflow for both ZIPs, the PDF and the video.

## [1.2.0](https://github.com/maidenofnature/vue-quality/releases/tag/v1.2.0)

First public release of Vue Quality as a single Codex skill.

- Bundled 11 workflows for Vue 3 and Nuxt 3 and 4, with guidance for review, development, migration and testing.
- Included 78 checks with verification cases, a 19-page English workbook and a static dependency profiler.
- Provided English and Persian installation instructions and an installer that preserves existing copies.
