# Reproduce the four-project evaluation

The [results](../../../docs/evaluation.md) separate source decisions and executable behavior. Agent responses are evidence to assess, never executable input.

## Prepare the pinned projects

Use disposable clones on a machine with Git, Python 3.12 and Node 22 or 24. Acquire these public projects at the exact commits in [projects.json](../projects.json). Use names as shown under an empty directory selected by `VQ_PROJECTS`. Do not copy private code, user settings or credentials.

| Folder | Public source | Local requirements |
| --- | --- | --- |
| it-tools | [IT-Tools](https://github.com/CorentinTh/it-tools/tree/d505845f918e946ec300af7b36efc107e2f66e9e) | Vue 3.3.4, installed upstream dependencies |
| repl | [Vue REPL](https://github.com/vuejs/repl/tree/59212b929691b453173ecece2fe250d5bfa35622) | Vue 3.5.18, installed upstream dependencies |
| hackernews | [Nuxt Hacker News](https://github.com/nuxt/hackernews/tree/c2454270057f71fe93c6a12b8a7139d5d29f676d) | Git source. Trial metadata recorded Vue 3.5.46. |
| dashboard | [Nuxt UI Dashboard](https://github.com/nuxt-ui-templates/dashboard/tree/94021e427dacfcc0e7650e0f56a93962c996dd59) | Git source. No upstream installation needed. |

Check out each pin with `git checkout --detach <commit>` in its disposable clone. The optional `VQ_DASHBOARD` can point at a separate local dashboard checkout. Inspect the upstream configuration and use trusted, isolated dependency installs for IT-Tools and REPL with their pinned package managers and frozen locks. The project tests execute selected upstream source. Keep them outside default CI. The normal [behavior lab](../README.md) runs without these checkouts.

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

## Run the skill trials

1. Build the candidate with `python3 scripts/package.py`. Unzip it outside the source checkout. Record its checksum. Generate case folders under a new path with `python3 examples/workflows/evaluation/packets.py /path/to/new/cases`. See [prompts](tasks.json) and [grading criteria](rubric.json) separately. Each folder contains one request, selected source, package declarations and any locally observed direct versions.
2. Start a fresh session per case. Provide only that case and the combined skill. Ask for the selected guide folder and a source-based answer in about 100 words, naming a symbol or file and one concrete proposed check. No edits to projects, commands executing project code or network. Withhold the expected route, prior outputs, tests and answer key. A checked installation and these directed trials do not measure automatic editor activation.
3. For the grouped replay, number projects from zero in table order. For session index `s` from 0 to 10, choose case `1 + ((s + 3 × projectIndex) modulo 11)` in each project and rotate the four requests left by `s modulo 4`. Resolve each against its own source. Each workflow receives four independent sessions, one per project. Within one session, four different tasks share context.
4. Save the selected guide separately from the answer. Randomize the two answers for each pair independently. Supply graders only the source, prompt and two criteria. Award one point per fully met criterion. Allow equivalent reasoning. Record false findings and unsupported execution claims separately. A grader can award credit for sound reasoning even when the guide selection differs.
5. For [scope and false-positive controls](controls.json) include inherited behavior, healthy changes, mixed tasks, Vue 2 and unrelated code. The [recorded control answers](control-answers.json) belong outside the model's evaluation context. Repeat unseen cases before inferring general performance.

The [archived answers and judgments](results.json) are local evidence. The [verification script](../../../scripts/verify_results.py) checks their completeness and totals offline. It cannot replace independent assessment of new answers.
