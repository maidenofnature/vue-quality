"""Verify the frozen final-ZIP sessions and compute paired outcomes without a model."""
from collections import Counter, defaultdict
import re

from independent import DATA, ROOT, LAB, SEED, assign_labels, challenge_order, digest, read, vector_order
from verify_results import require, check_thresholds


ARTIFACTS = {'replay.json', 'challenge.json', 'plan.json', 'assignments.json',
             'runtime-sources.json', 'author.txt', 'query.spec.ts.txt', 'query-run.mjs',
             'query-results.txt', 'vectors-plan.json', 'vectors.json', 'vectors.mjs',
             'vector-results.json'}


def recorded_sources():
    record = read(LAB / 'runtime-sources.json')
    paths = record['files']
    require(len(paths) >= 40 and 'examples/workflows/evaluation/apps.spec.js' in paths,
            'Incomplete execution-source manifest')
    snapshots = {
        'examples/nuxt3/package.json': LAB / 'baseline-nuxt3-package.json.txt',
        'examples/nuxt3/package-lock.json': LAB / 'baseline-nuxt3-package-lock.json.txt',
        'examples/workflows/guide-check.mjs': LAB / 'baseline-guide-check.mjs.txt',
        'examples/workflows/evaluation/packets.py': LAB / 'baseline-packets.py.txt',
    }
    for name, value in paths.items():
        path = snapshots.get(name, ROOT / name).resolve()
        require(path.is_relative_to(ROOT / 'examples') and digest(path) == value,
                f'Runtime evidence predates {name}. Recheck the affected suite.')
    types = record['non_browser']
    cases = read(DATA / 'runtime.json')['cases']['browser']
    count = Counter(types.get(name, 'browser') for name in cases)
    require(set(types) <= set(cases) and count == {'browser': 62, 'node': 5, 'http': 2},
            'Browser breakdown changed')
    print('69 entries per browser job = 62 browser + 5 Node-only + 2 HTTP-only')


def decision(judge):
    return (judge['points'], judge['false_positive'], judge['flags'])


def resolved(row, size, key):
    grades = row['judgments']
    require(len(grades) == 2, key)
    first, second = grades
    require(first['label'].split('/')[0] != second['label'].split('/')[0],
            'Expected separate assessors')
    differs = decision(first) != decision(second)
    require(('resolution' in row) == differs, f'Missing or gratuitous tie-breaker at {key}')
    for g in grades + ([row['resolution']] if differs else []):
        require(isinstance(g['note'], str) and g['note'].strip(), key)
        require(type(g['false_positive']) is bool and isinstance(g['flags'], list), key)
        require(all(isinstance(f, str) and f.strip() for f in g['flags']), key)
        require(isinstance(g['points'], list) and len(g['points']) == size and all(type(p) is int and p in (0, 1)
                                                 for p in g['points']), key)
    require(isinstance(row['answer'], str) and row['answer'].strip(), key)
    if not differs:
        return first
    third = row['resolution']
    # Preserve all agreements. A third, independent assessment decides only disputed fields.
    points = [a if a == b else c for a, b, c in zip(first['points'], second['points'], third['points'])]
    result = {'points': points}
    for field in ('false_positive', 'flags'):
        result[field] = first[field] if first[field] == second[field] else third[field]
    return result


def summarize(phase, rows, plan, frozen):
    tasks = read(DATA / 'tasks.json')
    roles = {f'{i:02}-{p}': role for p, cases in tasks.items() for i, role in enumerate(cases, 1)}
    repeat = phase == 'replay'
    expected = frozen[phase]
    require(set(rows) == set(expected), f'Incomplete session set for {phase}')
    if repeat:
        require(set(rows) == {f's{i:02}' for i in range(1, 45)}
                and {r['case'] for r in rows.values()} == set(roles), 'Incomplete replay')
    else:
        schedule = challenge_order(plan)
        require(set(rows) == set(schedule) and len(rows) == len(plan['cases']) * 3 * plan['protocol']['rounds'], 'Missing comparison condition')
    labels = defaultdict(list)
    for job, group in assign_labels(phase, expected).items():
        for label, key in group.items():
            labels[key].append(job + '/' + label.split('/')[1])
    totals = defaultdict(Counter)
    routes = 0
    units = defaultdict(Counter)
    matches = disputed = 0
    packets = {}
    for key, row in rows.items():
        case = row['case']
        require(all(row[k] == value for k, value in expected[key].items()), f'Changed assignment {key}')
        require(re.fullmatch('[a-f0-9]{64}', row['packet']), key)
        require(packets.setdefault(case, row['packet']) == row['packet'], 'Unpaired inputs')
        if repeat:
            require(row['guide'] in set(roles.values()), key)
            routes += row['guide'] == roles[case]
        else:
            require(all(row[k] == v for k, v in schedule[key].items()), f'Condition mismatch {key}')
        arm = 'candidate' if repeat else row['condition']
        length = 2 if repeat else 4
        require([g['label'] for g in row['judgments']] == labels[key],
                f'Unexpected assessors or response labels {key}')
        grade = resolved(row, length, key)
        a, b = row['judgments']
        matches += sum(x == y for x, y in zip(a['points'], b['points']))
        disputed += 'resolution' in row
        totals[arm].update(points=sum(grade['points']), flags=len(grade['flags']),
                           false_positives=int(grade['false_positive']), sessions=1)
        if repeat:
            units[arm][roles[case]] += sum(grade['points'])
        else:
            for n, value in enumerate(grade['points'], 1):
                units[arm][case + str(n)] += value
    print(f'{phase}: {matches}/{len(rows)*length} initial criterion agreements, {disputed} adjudications')
    for arm, scores in totals.items():
        print(arm, dict(scores))
    current = totals['candidate']
    require(current['flags'] == 0, 'Unresolved material flag')
    require(current['false_positives'] == 0, 'Candidate failed a control')
    if repeat:
        print(f'{routes}/44 intended guides', dict(units['candidate']))
        check_thresholds(routes, current['points'], current['flags'])
        require(min(units['candidate'].values()) >= 6, 'Regression in one workflow')
    else:
        for arm, scores in units.items():
            print(arm, dict(sorted(scores.items())))
    return totals


def check_vectors():
    design = vector_order()
    vectors = read(LAB / 'vectors.json')
    results = read(LAB / 'vector-results.json')
    faults = {m[0] for m in read(LAB / 'vectors-plan.json')['mutations']}
    require(len(faults) == 14 and set(design) == set(vectors) == set(results), 'Vector coverage')
    counts = defaultdict(Counter)
    for key, expected in design.items():
        row, actual = vectors[key], results[key]
        require(all(row[k] == v for k, v in expected.items()), f'Vector assignment {key}')
        valid, detected = actual['valid'], actual['detected']
        require(1 <= len(valid) == len(row['samples']) <= 3
                and all(type(v) is bool for v in valid), key)
        require(len(set(detected)) == len(detected) and set(detected) <= faults
                and (any(valid) or not detected), f'Fault evidence {key}')
        counts[row['condition']].update(cases=len(valid), correct=sum(valid),
                                        all_correct=int(all(valid)), detections=len(detected))
    for arm, scores in counts.items():
        print('Router test design', arm, dict(scores))
    return counts


def verify():
    print('Earlier ZIP evaluation (f75ef6f2). Use verify_current.py for the updated package.')
    pack = read(LAB / 'evidence.json')
    frozen = read(LAB / 'assignments.json')
    plan = read(LAB / 'plan.json')
    require(plan['protocol']['seed'] == SEED and plan['protocol']['rounds'] == 3, 'Protocol')
    require(set(pack) == ARTIFACTS, 'Missing evidence')
    require(plan['protocol']['thresholds'] == dict(replay_routes=42, replay_points=84,
                                                  per_workflow=6, material_flags=0),
            'Check replay thresholds')
    require(plan['protocol']['conditions'] == ['unaided', 'previous', 'candidate']
            and len(plan['cases']) == 4 and all(len(c['criteria']) == 4
                                               for c in plan['cases'].values()), 'Design changed')
    for name, value in pack.items():
        require(digest(LAB / name) == value, 'Changed evidence: ' + name)
    require(frozen['plan'] == pack['plan.json'] and
            frozen['skill'] == read(DATA / 'release.json')['archive_sha256'] and
            frozen['previous'] == digest(ROOT / 'scripts/v1.2.0-files.json'), 'Wrong build or plan')
    recorded_sources()
    check_vectors()
    for phase in ('replay', 'challenge'):
        summarize(phase, read(LAB / (phase + '.json')), plan, frozen)


if __name__ == '__main__':
    verify()
