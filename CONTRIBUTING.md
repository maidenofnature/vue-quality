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
npm ci --prefix examples/search --ignore-scripts
npm test --prefix examples/search
npm run demo --prefix examples/search
```

The Python checks inspect the skill metadata, referenced documents, workbook fields and packaged files. They exercise dry-run, first install and repeat install in a temporary project. A synthetic version mismatch checks the profiler. The Vue tests cover request ordering, late errors, clearing the query and disposal.

To build a local ZIP and its checksum, run `python scripts/package.py`. Only the contents of `skills/vue-quality/` belong in the installable ZIP.

## Submit a pull request

Describe the behavior before and after the change, list the checks you ran, and call out any remaining uncertainty. Preserve the existing failure case when fixing a defect. Use an isolated fixture for any test that could otherwise write to an external system.

## Maintainer release checks

Update the version in the skill, README files and changelog. After the checks pass on the target commit, create a matching version tag and a draft GitHub release. The manual **Attach skill to draft release** workflow on `main` reruns validation, compares the skill directory against the tag and uploads the ZIP, checksum and blank PDF to the draft. It leaves publication to a maintainer. Inspect the assets before publishing.
