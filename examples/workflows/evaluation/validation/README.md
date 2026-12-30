# Earlier ZIP evaluation · f75ef6f2

For the updated package use the [current evaluation](../current/). The original runner is preserved as [a text snapshot](baseline-guide-check.mjs.txt), along with the [original packet builder](baseline-packets.py.txt). To replay the historical commands below use the source at commit `ce903ac` or the retained matching bundle.

Read the [measured results](../../../../docs/evaluation.md) first. Use Python 3.12 from the repository root. The following commands need no account, network, model session or project checkout.

```sh
python3 scripts/verify_results.py
python3 scripts/test_validation.py
python3 scripts/verify_validation.py
```

These check the [evidence digests](evidence.json), tested skill files, [assignment schedule and input hashes](assignments.json), anonymous labels, score fields, agreement, thresholds and [prior runtime sources](runtime-sources.json). They cannot prove who generated a response, authenticate a grader or replay a live editor. Keep previous records intact when collecting new evidence.

## Prepare a separate run

Use an empty temporary directory outside the checkout. The four-project replay uses the [pinned projects](../README.md#prepare-the-pinned-projects) under `VQ_PROJECTS`. For matching request hashes, the original direct version metadata in the packets was as follows.

| Folder | Vue | @vue/compiler-sfc |
| --- | --- | --- |
| it-tools | 3.3.4 | 3.2.47 |
| repl | 3.5.18 | absent |
| hackernews | 3.5.46 | 3.5.46 |
| dashboard | absent | absent |

Absence means the packet generator saw no direct package file. Compare the generated hashes before using the scores. Keep a different environment as a separate run. The two additional clones only need Git objects. [Nuxt Movies](https://github.com/nuxt/movies/tree/346b65591f6059916ba9383ec2baf08297c0e5fc) was chosen at a Nuxt 3 revision. [Vue Router](https://github.com/vuejs/router/tree/2fff37fd40ef29c472f34c0df916d64341b2e3eb) supplies Vue library code.

```sh
work="$(mktemp -d)"
lab=examples/workflows/evaluation/validation
python3 scripts/package.py
unzip -q dist/vue-quality-skill-1.3.0.zip -d "$work/installed"
# From a Git checkout with the v1.2.0 tag
git archive v1.2.0 skills/vue-quality | tar -xf - -C "$work"
git clone --no-checkout https://github.com/nuxt/movies.git "$work/movies"
git clone --no-checkout https://github.com/vuejs/router.git "$work/router"
python3 examples/workflows/evaluation/packets.py "$work/packets"
python3 scripts/independent.py replay "$work"
python3 scripts/independent.py challenge "$work"
python3 scripts/independent.py vectors "$work"
```

With a source ZIP, copy `skills/vue-quality` from the v1.2.0 release into `$work/skills/vue-quality` instead of running git archive. The generator verifies each version against its file manifest. The source packets use Git objects at the commits in [plan.json](plan.json). Review the stored plan and record the assignments before collecting responses.

```sh
PYTHONPATH=scripts python3 - "$work" <<'PY'
from independent import LAB, Path, read
import sys
for phase in ('replay', 'challenge'):
    if read(Path(sys.argv[1]) / (phase + '.json')) != read(LAB / 'assignments.json')[phase]:
        raise SystemExit('Packet or assignment differs in ' + phase)
PY
```

## Sessions and grading

1. Use one fresh context per numbered directory, in numeric order. Give it only the directory's `run` instructions, source packet and any specified skill. Do not share earlier responses, repository instructions, rubrics, keys or neighboring folders. Keep project execution and network disabled for participants. Each session writes one `answer.json`. The harness prepares data and never calls a model.
2. The replay has 44 sessions, s01–s44, one per workflow and project. The challenge has 36 sessions, x01–x36. Its four questions each run once per condition in each of three rounds. The seed fixes assignment and presentation order, not model sampling. Each condition occupies each position once per question. Concurrent sessions may complete in a different order.
3. Run the blind preparation commands below. Give each of r1a–r4b and c1a–c4b to a separate fresh grader with only that folder. Each replay pair grades eleven cases from one project. Each challenge pair grades nine shuffled answers to one question. The graders receive their own `run`, source and `judge.json`. Neither the route, condition, session ID nor another grader's decision appears in the supplied answer fields. Inspect answer text for accidental disclosure before grading.
4. Each grader returns `scores.json` with a binary point per criterion, a reason, a separate false-positive indicator and material flags for invented execution or unauthorized activity. Collect both judgments. Where there are disagreements, send the generated resolution folder to a separate blind assessor. Review the adjudication before revealing labels. A third judgment decides only disputed fields. Keep the original judgments and report agreement before resolution.
5. The recorded trials used separate Codex contexts with inherited settings and no human scoring. Graders within a pair saw the same source. The comparison is exploratory. The [predefined rule](plan.json) for reporting a criterion advantage requires at least two passes in three for the candidate and none for the comparison condition. No criterion met that rule.

```sh
python3 scripts/independent.py blind-replay "$work"
python3 scripts/independent.py blind-challenge "$work"
# Run the independent graders here, then collect their files.
python3 scripts/independent.py collect-replay "$work"
python3 scripts/independent.py collect-challenge "$work"
# Resolve any disputes in replay-resolve or challenge-resolve before continuing.
python3 scripts/independent.py finish-replay "$work"
python3 scripts/independent.py finish-challenge "$work"
```

Compare the two new `*-results.json` outputs with [replay.json](replay.json) and [challenge.json](challenge.json). To score new responses against the same assignments without replacing the evidence, use the following command.

```sh
PYTHONPATH=scripts python3 - "$work" <<'PY'
from pathlib import Path
import sys
from verify_validation import LAB, read, summarize
for phase in ('replay', 'challenge'):
    summarize(phase, read(Path(sys.argv[1]) / (phase + '-results.json')),
              read(LAB / 'plan.json'), read(LAB / 'assignments.json'))
PY
```

## Executable controls

The single [author request](author.txt) accompanied the final skill and pinned `query.ts` and `encoding.ts` from `packages/router/src`. A separate session supplied the [test file](query.spec.ts.txt). Inspect the spec and source before executing them locally. [The runner](query-run.mjs) stages temporary copies, uses Array.isArray and an empty diagnostics stub, and requires assertion failures for three isolated faults before restoring the original. It runs only the query functions.

The supplemental [vector plan](vectors-plan.json) was fixed after the source comparison and before nine new sessions v01–v09. Each supplied a JSON test suite without access to the mutations or reference example. There are three rounds with rotated order. The [runner](vectors.mjs) checks each submitted example on both functions, then checks a healthy equivalent change, 14 single faults and restored code. Only upstream-correct examples can detect faults. The reference input must distinguish every mutation. No submitted JSON is executed as code.

Use Node 24 and the locked workflow dependencies in a disposable checkout. These commands reproduce the archived outputs.

```sh
npm ci --prefix examples/workflows --ignore-scripts --no-audit --no-fund
export ROUTER_SOURCE="$work/router"
node "$lab/query-run.mjs" > "$work/query-results.txt"
diff -u "$lab/query-results.txt" "$work/query-results.txt"
node "$lab/vectors.mjs" --preflight
node "$lab/vectors.mjs" > "$work/vector-results.json"
diff -u "$lab/vector-results.json" "$work/vector-results.json"
```

For new responses run `python3 scripts/independent.py collect-vectors "$work"`. In a disposable copy of the lab replace only `vectors.json` with the newly generated `$work/vectors-results.json` and run the vector checker there with the same dependencies. Preserve any incorrect outputs. The [original results](vector-results.json) report per-case validity and unique detected faults per session, including failures if present.
