# Reproduce the four-project evaluation

For the revised v1.3.0 ZIP, start with the [current evaluation](current/). The project pins below are shared. The earlier trials and reconstruction patches refer to the prior candidate at commit `ce903ac`.

The [archived ca81ac2b run](previous/) has its own source revision. The [f75ef6f2 evaluation](validation/) covers 44 sessions, a separate 36-session comparison and machine-checked test design. The earlier trials below have different build identities and scoring protocols.

The [results](../../../docs/evaluation.md) separate source decisions and executable behavior. Agent responses are evidence to assess, never executable input.

## Prepare the pinned projects

Use disposable clones on a machine with Git, Python 3.12 and Node 22 or 24. Acquire these public projects at the exact commits in [projects.json](../projects.json). Use names as shown under an empty directory selected by `VQ_PROJECTS`. Do not copy private code, user settings or credentials.

| Folder | Public source | Local requirements |
| --- | --- | --- |
| it-tools | [IT-Tools](https://github.com/CorentinTh/it-tools/tree/d505845f918e946ec300af7b36efc107e2f66e9e) | Vue 3.3.4, installed upstream dependencies |
| repl | [Vue REPL](https://github.com/vuejs/repl/tree/59212b929691b453173ecece2fe250d5bfa35622) | Vue 3.5.18, installed upstream dependencies |
| hackernews | [Nuxt Hacker News](https://github.com/nuxt/hackernews/tree/c2454270057f71fe93c6a12b8a7139d5d29f676d) | Git source. Trial metadata recorded Vue 3.5.46. |
| dashboard | [Nuxt UI Dashboard](https://github.com/nuxt-ui-templates/dashboard/tree/94021e427dacfcc0e7650e0f56a93962c996dd59) | Git source for selected components. The optional application test also requires a production build. |

Check out each pin with `git checkout --detach <commit>` in its disposable clone. The optional `VQ_DASHBOARD` can point at a separate local dashboard checkout. Inspect the upstream configuration and use trusted, isolated dependency installs for IT-Tools and REPL with their pinned package managers and frozen locks. The full project builds below remain opt-in. The [behavior lab](../README.md) uses local fixtures. CI also fetches the three pinned repositories needed for the [component checks](current/#run-the-component-tests) and mounts the selected components in isolated browser contexts.

## Run the application checks

After installing the lab and Chromium, set `VQ_PROJECTS` to the parent of the four clones and run the following from the Vue Quality source checkout.

```sh
export VQ_MATRIX="$(mktemp -d)/matrix"
python3 examples/workflows/evaluation/prepare.py
(
  cd "$VQ_MATRIX/it-tools"
  node_modules/.bin/vitest run --environment jsdom --threads=false src/vq-matrix.test.ts
)
npm run test:projects --prefix examples/workflows
```

[IT-Tools](it.spec.ts) mounts the original and selected variants in jsdom with clipboard and message doubles. [REPL](repl.spec.js) compiles tracked SFCs and mounts them with editor and preview doubles. [Nuxt project checks](nuxt-projects.spec.js) read pinned Git objects, mount selected components, compare controlled variants and inspect selected bindings. They use lab Vue, real date-fns and stubs for framework UI. Separate synthetic applications exercise the Nuxt server and browser. None of these commands builds all four upstream applications.

For the six additional [application checks](../projects.spec.js), build the pinned IT-Tools and REPL examples into their respective `dist` directories and build Hacker News into `.output` using the respective projects’ documented scripts in an isolated environment. Verify that the server reads `HN_API_BASE` and the test harness uses the loopback mock. Run `node --test examples/workflows/projects.spec.js`. The assertions characterize those builds. Some deliberately reproduce a limitation, such as a failure displayed as an empty result.

## Historical trial and grouped replay

1. Build the candidate with `python3 scripts/package.py`. Unzip it outside the source checkout. Record its checksum. Generate case folders under a new path with `python3 examples/workflows/evaluation/packets.py /path/to/new/cases`. See [prompts](tasks.json) and [grading criteria](rubric.json) separately. Each folder contains one request, selected source, package declarations and any locally observed direct versions.
2. Start a fresh session per case. Provide only that case and the combined skill. Ask for the selected guide folder and a source-based answer in about 100 words, naming a symbol or file and one concrete proposed check. No edits to projects, commands executing project code or network. Withhold the expected route, prior outputs, tests and answer key. A checked installation and these directed trials do not measure automatic editor activation.
3. For the grouped replay, number projects from zero in table order. For session index `s` from 0 to 10, choose case `1 + ((s + 3 × projectIndex) modulo 11)` in each project and rotate the four requests left by `s modulo 4`. Resolve each against its own source. Each workflow receives four independent sessions, one per project. Within one session, four different tasks share context.
4. Save the selected guide separately from the answer. Randomize the two answers for each pair independently. Supply graders only the source, prompt and two criteria. Award one point per fully met criterion. Allow equivalent reasoning. Record false findings and unsupported execution claims separately. A grader can award credit for sound reasoning even when the guide selection differs.
5. For [scope and false-positive controls](controls.json) include inherited behavior, healthy changes, mixed tasks, Vue 2 and unrelated code. The [recorded control answers](control-answers.json) belong outside the model's evaluation context. Repeat unseen cases before inferring general performance.

The [archived answers and judgments](results.json) are local evidence. The [verification script](../../../scripts/verify_results.py) checks their completeness and totals offline. It cannot replace independent assessment of new answers.

## Full application checks

Use a separate empty VQ_APPS directory with disposable subfolders. The [application suite](apps.spec.js) starts only loopback servers. The browser blocks other destinations and the two historical builds must point to the local news fixture. No cloud account is used.

1. Export Dashboard at the pin above into `$VQ_APPS/dash`. With its pnpm 12.30.1 run `pnpm install --frozen-lockfile --ignore-scripts` and `npm run build` with telemetry disabled. The upstream font module fetches Public Sans during this build.
2. Export Nuxt Hacker News at [a3e96fb](https://github.com/nuxt/hackernews/tree/a3e96fb6d1292c09c52afc01b49c88662dbc3cbf) into `$VQ_APPS/hn3` and [49b3ef0](https://github.com/nuxt/hackernews/tree/49b3ef0727cc9c0f7383f80944298a27c9f433bc) into `$VQ_APPS/hn4`. Install each with pnpm 10.13.1 and the same frozen, scripts-disabled flags.
3. In both historical disposable exports only, set server/utils/constants.ts to `export const BASE_URL = process.env.HN_API_BASE || 'http://127.0.0.1:1'`. Remove the @nuxthub/core entry from the modules array in nuxt.config.ts for local Node serving. Leave middleware, UI and application handlers intact. Build each with `NUXT_TELEMETRY_DISABLED=1 NITRO_PRESET=node-server npm run build`. The unmodified module targets Cloudflare. This rehearsal excludes provider behavior and production traffic.
4. From Vue Quality run `npm run test:apps --prefix examples/workflows`. Expect one Dashboard test plus one Nuxt 3 → 4 → 3 test. Observe the invalid-feed redirect, server content, internal destination, detail title and Back in each build. A process restart exercises artifact rollback with mock data, without persistent schema changes.

## Earlier independent evaluation

Use steps 1–2 of the historical trial for **both** builds, with a new session per case. Randomize case order separately. The [independent records](independent.json) contain 44 pairs. Each arm uses a different set of 44 session identifiers. Both arms use the same project pins and questions. Route names are recorded by the responding agent. Randomize the anonymous A/B labels independently for each case. Give graders only the source packet, request, two rubric items and anonymous responses. Score each item separately, preserve the reason and flag unsupported claims. Normalize local paths before sharing.

The earlier ZIP (SHA-256 prefix `f75ef6f2`) differs from the second full build in the readability guide alone. Repeat each project's case 05 in a new session. Have a separate grader score them with the same rubric and no build label. Save the [four responses](readability.json) separately. Keep the two full passes unchanged.

### Select the historical source

Both patches require **commit `ce903aca52708e32cd47f8781e5f48ce06dae292`** (skill ZIP prefix `f75ef6f2`). In a Git clone containing that commit, extract its exact files into a fresh directory. This leaves your current checkout untouched.

```sh
base=ce903aca52708e32cd47f8781e5f48ce06dae292
history_dir="$(mktemp -d)" || exit 1
git archive --format=tar --output="$history_dir/base.tar" "$base" || exit 1
mkdir "$history_dir/source" && tar -xf "$history_dir/base.tar" -C "$history_dir/source" || exit 1
cd "$history_dir/source" || exit 1
```

If Git cannot find that commit, use the retained source archive from that commit or obtain a checkout with the full history. A source ZIP alone has no Git history. For the latest package follow the [current procedure](current/) instead.

Run the next block from that historical source root only. The [first pass](trial.patch) and [second pass](independent.patch) deltas both start from this same historical base. Apply each separately in an empty scratch copy. These restore earlier wording for evaluation only. The [release record](release.json) includes the old hashes and the changed paths.

```sh
set -e
for stage in trial independent
do
  copy="$(mktemp -d)"
  cp -R skills scripts .cursor-plugin LICENSE "$copy/"
  patchfile="$PWD/examples/workflows/evaluation/$stage.patch"
  (
    cd "$copy"
    git apply --check --unidiff-zero "$patchfile"
    git apply --unidiff-zero "$patchfile"
    python3 scripts/package.py
    cat dist/vue-quality-skill-1.3.0.zip.sha256
  )
done
```

ZIP compression may differ between platforms. Verify every extracted file against [skill-files.json](skill-files.json) with the appropriate changed-file entries from the release record.

### Additional comparison

The eleven rows in [transfer.json](transfer.json) specify the workflow, project, two-digit packet number, new request and two criteria. Reuse the indicated source packet with its original request **replaced**. Hide the workflow and criteria. Give each condition three fresh sessions with all eleven questions shuffled in each. Ask for about 80 words per answer with a symbol and a proposed check. No code execution. Condition b receives only source, p receives the v1.2.0 tag's combined skill and n receives the candidate. Keep old responses, grades and this repository outside their context.

Shuffle all nine responses separately for each question. Assign labels A–I and retain the key outside the grading context. An independent grader scores the two predefined criteria for each answer. The [comparisons](comparisons.json) retain the labels and per-round scores. Cases inside each of these sessions share context. Report each round and avoid treating the 99 answers as independent samples. The subsequent [comparison](validation/plan.json) rotated condition order and used a fresh context for every question.

### Runtime record

Of the 69 entries per browser job, 62 used the browser, five used Node alone and two used HTTP alone. See the [classification](validation/runtime-sources.json). The [local runtime record](runtime.json) lists Node and browser test names in execution order, suite counts and elapsed times from the Node test runner. The two Nuxt fixtures deliberately share seven test names. Vitest group totals come from its summary. The intentional failures and repeated recovery test have separate fields. They add no new cases to the total.

For a matching run, prepare both Nuxt fixtures, all four projects and the historical builds first. Run the search, workflow, guide and IT-Tools suites once on each Node version. Use the same Node version for all three browser engines in the loop. From the repository root run the following.

```sh
for engine in chromium firefox webkit
do
  BROWSER="$engine" node --test --test-concurrency=1 \
    examples/workflows/browser.spec.js examples/workflows/nuxt.spec.js \
    examples/workflows/nuxt3.spec.js examples/workflows/evaluation/repl.spec.js \
    examples/workflows/evaluation/nuxt-projects.spec.js \
    examples/workflows/evaluation/apps.spec.js examples/workflows/projects.spec.js || exit 1
done
```

### Verification

Run `python3 scripts/verify_results.py` from the checkout. The [release record](release.json) binds the prompts, rubrics, per-file hashes and graded evidence. A valid checksum establishes artifact identity only. A maintainer changing the skill must repeat affected evaluations and inspect any regressions before approving new records. Use `python3 scripts/test_results.py` to confirm that fabricated flags, repeated session IDs, missing conditions and a zero score are rejected.
