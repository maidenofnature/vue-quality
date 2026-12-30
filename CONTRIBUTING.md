# Contributing to Vue Quality

Start with a behavior that someone can reproduce. A small example with a failing assertion is especially useful for a change to a review rule.

## Report a problem

[Open an issue](https://github.com/maidenofnature/vue-quality/issues/new) with the workflow or checklist ID, the relevant Vue and compiler versions, and a short sequence of actions. Describe what you expected and what you observed. Use a minimal example with synthetic data. Leave out credentials, private code and customer details.

For a documentation issue, link to the page and describe where the instructions became unclear.

## Change a rule

1. Edit the relevant guide under [skills/vue-quality/references](skills/vue-quality/references/). Keep the [entry point](skills/vue-quality/SKILL.md) short.
2. Give the rule a trigger, an observable consequence and a verification case. For a recommendation, explain when a simpler choice is better. For a modern API, state the compatibility boundary and fallback.
3. Keep the [handbook](skills/vue-quality/references/handbook.md), affected workflow guides and workbook consistent. Preserve existing check IDs so saved reviews remain useful.
4. Update both README files if installation or user-facing behavior changes.

## Run the checks

Use Python 3.12 and Node 22 or 24. From the repository root on macOS or Linux, run the following in a fresh checkout.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/check.py
python scripts/test_install.py
python scripts/test_manual.py
python scripts/test_inventory.py
python scripts/test_results.py
python scripts/verify_results.py
python scripts/test_validation.py
python scripts/verify_validation.py
python scripts/verify_current.py
python scripts/handbook.py
npm ci --prefix examples/search --ignore-scripts
npm test --prefix examples/search
npm run demo --prefix examples/search
```

Run the [behavior lab](examples/workflows/README.md) for the other Node, browser and Nuxt checks. The [four-project trial](examples/workflows/evaluation/README.md) uses opt-in disposable upstream clones. To check editor discovery on macOS or Linux with Codex CLI installed, run `python scripts/discovery.py`. It uses temporary homes and projects to check the default and custom Codex locations, removal, recovery and duplicate visibility.

The Python checks inspect the skill metadata, referenced documents, workbook fields and packaged files. They exercise dry-run, first install and repeat install in a temporary project. A synthetic version mismatch checks the profiler. The Vue tests cover request ordering, late errors, clearing the query and disposal.

After installing the behavior lab and Chromium, run `node examples/workflows/handbook-check.mjs` to check the offline handbook at two viewport sizes. This includes a link to the matching PDF and an automated accessibility check.

The handbook supplies the workbook rules. The examples and layout come from `scripts/topics.json` and `docs/decisions.md`. After changing those inputs, run `python scripts/workbook.py`, inspect the form and rerun the checks. Source-only review and audit have separate wording for M29 and M30.

Use the [independent evaluation protocol](examples/workflows/evaluation/current/) to regenerate the source packets, anonymous assignments, blinded reviews and executable controls. Offline verification checks record consistency. Keep model trials and full upstream application builds opt-in. The [CI component tests](examples/workflows/evaluation/current/#run-the-component-tests) use pinned IT-Tools, Hacker News and Dashboard sources with local test doubles. Review changes to these source pins before running them.

The results verifier pairs evidence with the current files in `scripts/current-files.json` and the [new trial](examples/workflows/evaluation/current/). The earlier manifest in `examples/workflows/evaluation/skill-files.json` stays frozen for the prior build. When changing a skill, record the changed cases and the new artifact digests alongside a new evaluation. Keep earlier results available with their scope and limitations. Avoid updating a hash alone to claim an old result for a new build.

Build both ZIPs with `python scripts/package.py`. The plain one contains only the installed skill. The Cursor plugin adds its manifest and license. The walkthrough is separate. To reproduce it after installing both example dependencies, use `node examples/workflows/walkthrough.mjs` with local Chromium and an FFmpeg build supporting libx264. Override the encoder path with FFMPEG. Inspect all four scenes before replacing the video in assets.

## Submit a pull request

Describe the behavior before and after the change, list the checks you ran, and call out any remaining uncertainty. Preserve the existing failure case when fixing a defect. Use an isolated fixture for any test that could otherwise write to an external system.

## Maintainer release checks

Update the version in the skill, README files and changelog. After the checks pass on the target commit, create a matching version tag and a draft GitHub release. The manual **Attach skill to draft release** workflow on `main` reruns validation, requires the tag to resolve to the exact checked commit and uploads both ZIPs, their checksums, the walkthrough and blank PDF to the draft. It leaves publication to a maintainer. Inspect the assets before publishing.
