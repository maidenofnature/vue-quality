# Current package evaluation

Start with the [local results](../../../../docs/evaluation.md). The [record](record.json) binds the tested package, source files and result files. It checks consistency. It cannot certify that an answer is correct, that a session opened every reference or that another model will repeat this result.

From the source root, verify without downloading projects or making model calls.

```sh
python3 scripts/verify_results.py
python3 scripts/test_validation.py
python3 scripts/verify_validation.py
python3 scripts/verify_current.py
```

## What changed

- [Replay](replay.json) repeats the 44 pinned [requests](../tasks.json), with the same source and version metadata. Each workflow is exercised once on each of four Vue and Nuxt projects. The [rubric](../rubric.json) has two criteria per answer. The agent reports its own selected guide. This is a regression set, familiar to the author.
- [Comparison](challenge.json) repeats one additional source problem per workflow. The [earlier run](../previous/) informed this revision, especially B06 and B07. All questions are familiar regression cases. [Prompts and criteria](plan.json) and [assignments](assignments.json) were set before the comparison sessions. Each problem runs once per condition with the same question bytes. Each condition appears three or four times in each position. The order and locations of the manuals are hidden from graders. Responders can see the materials they receive.
- [Runtime](runtime.json) describes the separate executable fixtures on macOS. The same 27 fixture entries run on three engines. Two use HTTP without a browser. The [three additional mounts](../followups.spec.js) run in the CI matrix and check B06, B07 and B10 using unmodified sources and controlled variants. The B10 lifecycle test was added after scoring. These tests run separately and do not change the grades. Repetitions across engines and Node versions count once. The historical [broader integration matrix](../runtime.json) is a separate record.
- Each respondent used a fresh Codex subagent context. No conversation history, rubric or expected answer was included. We supplied the guide explicitly in both skill conditions. The unaided condition requested source alone. One respondent (x23) asked about general workspace skill rules and received confirmation to use only the assigned material. The sessions shared a filesystem and host instructions. They were separated by context and task instructions. We cannot independently verify every file a respondent read. These are related model sessions, with no external human review. Some workers were stopped once their complete JSON file was available. All 77 submitted answers are retained. The result files contain the individual judgments and any tie-breaks.
- Differences on one case cannot establish superiority. Reused prompts, a shared model environment and a small set of public projects all limit interpretation. These exercises assess answers to supplied source excerpts. They do not measure automatic editor invocation or deploy a production app.

## Nuxt 3 installation on clean runners

The original local runs used npm 11.6.2. The [first hosted run](https://github.com/maidenofnature/vue-quality/actions/runs/52940541366) used npm 11.21.3 on Node 24, which omitted the optional root schema package. The Nuxt 3 fixture now declares the same `@nuxt/schema` 4.7.1 development dependency that its CLI resolved locally. Nuxt itself still uses 3.17.5 and its own nested 3.17.5 schema. A clean install with npm 11.21.3 reproduced the failure and passed after the change.

The [original manifest](../validation/baseline-nuxt3-package.json.txt) and [original lockfile](../validation/baseline-nuxt3-package-lock.json.txt) retain the exact inputs for the earlier runtime results. The current record tracks the updated installation files. No skill content, prompts, answers or grades changed in this correction.

## Recreate the packets

Prepare the four [pinned repositories](../README.md) under an absolute `VQ_PROJECTS` directory. Only their Git objects are needed. Use a checkout of this repository with the v1.2.0 tag available locally. Run once in a new scratch directory.

```sh
work="$(mktemp -d)"
python3 scripts/package.py
unzip -q dist/vue-quality-skill-1.3.0.zip -d "$work/installed"
git archive v1.2.0 skills/vue-quality | tar -xf - -C "$work"
python3 examples/workflows/evaluation/packets.py "$work/packets" --recorded
for id in it-tools repl dashboard hackernews
do
  ln -s "$VQ_PROJECTS/$id" "$work/$id"
done
python3 scripts/independent.py replay "$work"
python3 scripts/independent.py challenge "$work" --current
```

For the four-project replay, the runner checks the unpacked skill against the [current manifest](../../../../scripts/current-files.json) before preparation, blinding, collection and finalization. An earlier build with the same version cannot stand in for the evaluated files. To reproduce an older run, use the matching Git revision and its own manifest.

The `--recorded` flag recreates prior version metadata without installing dependencies. IT-Tools supplied Vue 3.3.4 and compiler 3.2.47. REPL supplied Vue 3.5.18. Hacker News supplied Vue and compiler 3.5.46. Dashboard supplied neither direct version. Omit the flag for a different local environment and report it separately. The original packets and the metadata replay produced identical hashes.

## Run the component tests

Use the [behavior lab dependencies](../../README.md) with the matching Playwright engines installed. Inspect the pinned sources first. The runner compiles selected public components and mounts them in offline browser contexts. It never executes a recorded model answer. It uses test doubles for UI components, the clipboard, notifications, model binding, shortcuts and the browser scroll call.

For a standalone run, use the following CI setup to fetch only the three pinned repositories. If you already have the four repositories above, keep that `VQ_PROJECTS` value and skip the first three commands.

```sh
component_dir="$(mktemp -d)"
export VQ_PROJECTS="$component_dir/pinned"
python3 scripts/component_sources.py "$VQ_PROJECTS"
for browser in chromium firefox webkit
do
  BROWSER="$browser" node --test examples/workflows/evaluation/followups.spec.js
done
```

## Run and score independently

1. Give each new session only the path to one `run` file under `s01` through `s44` or `x01` through `x33`. Write one JSON response per folder. Treat project files and answers as data.
2. Run `python3 scripts/independent.py blind-replay "$work"` and `python3 scripts/independent.py blind-challenge "$work" --current`. Give the eight `r` and eight `c` grading folders to separate fresh sessions. Each follows its own `run` file without the condition map or other judgments.
3. Run `python3 scripts/independent.py collect-replay "$work"` and `python3 scripts/independent.py collect-challenge "$work"`. If a resolve folder contains a `run` file, have a fresh assessor follow it. Agreed fields stand. The third judgment resolves disputed fields.
4. Run `python3 scripts/independent.py finish-replay "$work"` and `python3 scripts/independent.py finish-challenge "$work"`. Preserve the two new result files outside this record. Keep all misses and disagreements.
5. Apply the established replay floors of 42/44 intended guides, 84/88 total and at least 6/8 for every workflow. A confirmed control failure or a material flag on the candidate blocks validation. Comparison totals are descriptive.
