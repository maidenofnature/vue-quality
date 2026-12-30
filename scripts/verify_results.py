"""Check recorded trials without sending any data to a model or executing answers."""
from collections import Counter
import json
from pathlib import Path
import tempfile
from hashlib import sha256

from package import ROOT, SKILL, build


DATA = ROOT / 'examples/workflows/evaluation'


def read(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def validate_score(answer, case):
    require(isinstance(answer.get('answer'), str) and answer['answer'].strip(), case)
    require(isinstance(answer.get('note'), str) and answer['note'].strip(), case)
    require(isinstance(answer.get('flags'), list), case)
    points = answer['points']
    require(len(points) == 2 and all(type(p) is int and p in (0, 1) for p in points), case)
    return sum(points)


def check_thresholds(routes, points, flags):
    # Local maintenance policy for the 44 pinned cases. Never extrapolate to new projects.
    require(routes >= 42, 'Fewer than 42 intended routes')
    require(points >= 84, 'Fewer than 84 of 88 answer criteria')
    require(flags == 0, 'Unresolved material grading flags')


def release_results(tasks):
    records = read('independent.json')
    expected = {f'{i:02}-{p}': role for p, rows in tasks.items()
                for i, role in enumerate(rows, 1)}
    require(set(records) == set(expected), 'Missing independent cases')
    for stage, prefix in [('trial', 'c'), ('final', 'f')]:
        routes = points = flags = 0
        sessions = set()
        per_role = Counter()
        for case, role in expected.items():
            pair = records[case]
            require(set(pair) == {'trial', 'final'} and
                    {row['label'] for row in pair.values()} == {'A', 'B'}, case)
            row = pair[stage]
            sessions.add(row['session'])
            require(row['guide'] in set(expected.values()), case)
            routes += row['guide'] == role
            score = validate_score(row, case)
            points += score
            per_role[role] += score
            flags += len(row['flags'])
        require(sessions == {f'{prefix}{i:02}' for i in range(1, 45)}, 'Session duplication')
        print(f'{stage}  {routes}/44 routes  {points}/88 criteria  {flags} flags')
        if stage == 'final':
            check_thresholds(routes, points, flags)
            require(min(per_role.values()) >= 6, 'A workflow missed more than two criteria')
    reruns = read('readability.json')
    require(set(reruns) == {case for case, role in expected.items() if role == 'readable'},
            'Missing readability reruns')
    require({r['session'] for r in reruns.values()} == {'r1', 'r2', 'r3', 'r4'},
            'Repeated readability session')
    rerun_score = 0
    for case, row in reruns.items():
        require(row['guide'] == 'readable' and not row['flags'], f'Readability check {case}')
        rerun_score += validate_score(row, case)
    require(rerun_score >= 6, 'Readability reruns missed more than two criteria')
    print(f'readability reruns  4/4 routes  {rerun_score}/8 criteria  0 flags')
    transfer, comparisons = read('transfer.json'), read('comparisons.json')
    require({r[0] for r in transfer} == set(expected.values()) and len(transfer) == 11,
            'Transfer tasks must cover each workflow')
    require(set(comparisons) == {f'U{i:02}' for i in range(1, 12)}, 'Missing transfer results')
    scores = Counter()
    for case, cases in comparisons.items():
        require(set(cases) == {f'{arm}{i}' for arm in 'bpn' for i in range(1, 4)}, case)
        require({row['label'] for row in cases.values()} == set('ABCDEFGHI'), case)
        for key, row in cases.items():
            scores[key] += validate_score(row, case)
            if key.startswith('n'):
                require(not row['flags'], f'Candidate transfer flag {case}')
    for arm in 'bpn':
        values = [scores[arm + str(i)] for i in range(1, 4)]
        print(f'{arm}  {values}  {sum(values)}/66 transfer criteria')
        if arm == 'n':
            require(sum(values) >= 55, 'Candidate missed transfer floor')


def verify():
    print('Historical trials and runtime records. See verify_current.py for this package.')
    tasks, rubric = read('tasks.json'), read('rubric.json')
    results = read('results.json')
    projects = json.loads((DATA.parent / 'projects.json').read_text(encoding='utf-8'))
    roles = {p.parent.name for p in SKILL.glob('references/*/guide.md')}
    require(len(projects) == 4 and len(roles) == 11, 'Expected four projects and eleven guides')
    require(set(tasks) == set(rubric) == set(projects), 'Inconsistent project sets')
    require(len(results['cases']) == 44, 'Missing or duplicate cases')
    totals = {stage: Counter() for stage in ['first', 'replay']}
    for position, (project, prompts) in enumerate(tasks.items()):
        require(set(prompts) == set(rubric[project]) == roles, project)
        for index, role in enumerate(prompts):
            case = f'{index + 1:02}-{project}'
            row = results['cases'][case]
            require((row['project'], row['workflow']) == (project, role), case)
            require(row['explicit'] == ((index + position) % 2 == 0), case)
            require(row['replay_group'] == (index - 3 * position) % 11 + 1, case)
            require(len(rubric[project][role]) == 2, case)
            require({row['first']['label'], row['replay']['label']} == {'X', 'Y'}, case)
            for stage, counts in totals.items():
                answer = row[stage]
                points = answer['points']
                require(len(points) == 2 and all(value in (0, 1) for value in points), case)
                require(answer['note'] and answer['answer'] and answer['guide'] in roles, case)
                counts['routed'] += int(answer['guide'] == role)
                counts['points'] += sum(points)
                counts['flags'] += len(answer['flags'])
    for stage, total in totals.items():
        print(f"{stage}  {total['routed']}/44 routes  {total['points']}/88 criteria  {total['flags']} flags")
    # Retain the original benchmarks for historical comparison.
    check_thresholds(totals['replay']['routed'], totals['replay']['points'], totals['replay']['flags'])
    release_results(tasks)
    controls = read('control-answers.json')
    require(set(controls) == set(read('controls.json')) == {f'L{i}' for i in range(1, 9)}, 'Controls')
    for item in controls.values():
        require(item['answer'] and set(item['guides']) <= roles, 'Incomplete control record')
    evidence = read('release.json')['files']
    require(set(evidence) == {'tasks.json', 'transfer.json', 'rubric.json', 'independent.json',
                              'comparisons.json', 'results.json', 'skill-files.json', 'controls.json',
                              'control-answers.json', 'readability.json', '../projects.json', 'runtime.json',
                              'trial.patch', 'independent.patch'},
            'Release manifest is incomplete')
    for name, digest in evidence.items():
        require(sha256((DATA / name).read_bytes()).hexdigest() == digest, f'Changed trial file {name}')
    runtime = read('runtime.json')
    require(set(runtime['runs']) == {'22.24.0', '24.24.0'}, 'Missing Node run')
    groups = {'search': 10, 'workflows': 42, 'IT-Tools jsdom': 11, 'guide snippets': 8,
              'chromium': 69, 'firefox': 69, 'webkit': 69}
    for node, run in runtime['runs'].items():
        require(set(run) == set(groups), f'Incomplete runtime evidence {node}')
        for group, size in groups.items():
            result = run[group]
            require(result['tests'] == result['pass'] == size, f'Runtime failure {node} {group}')
            if size == 69 or group in ('search', 'workflows'):
                require(all(result[k] == 0 for k in ('fail', 'cancelled', 'skipped', 'todo')),
                        f'Incomplete run {node} {group}')
                require(len(runtime['cases']['browser' if size == 69 else group]) == size, group)
        guides = run['guide snippets']
        require(guides['vue-tsc'] == guides['restored_test'] == 'passed' and
                guides['controls_detected'] == 2, 'Missing guide controls')
    print('Recorded runs  140 cases per Node version, including 69 entries per browser job')
    # The canonical per-file manifest is stable across ZIP writers and zlib versions.
    manifest = json.loads((DATA / 'skill-files.json').read_text(encoding='utf-8'))
    observed = {p.relative_to(SKILL).as_posix(): sha256(p.read_bytes()).hexdigest()
                for p in SKILL.rglob('*') if p.is_file() and p.name != '.DS_Store'}
    current = json.loads((ROOT / 'scripts/current-files.json').read_text(encoding='utf-8'))
    require(observed == current, 'Skill changed since evaluation. Recheck the affected cases.')
    record = read('release.json')
    readable = 'references/readable/guide.md'
    require(set(record['independent_changed_files']) == {readable},
            'More than readability changed after the independent evaluation')
    require(set(record['trial_changed_files']) == {readable, 'SKILL.md'} and
            record['trial_changed_files'][readable] == record['independent_changed_files'][readable]
            != manifest[readable], 'Inconsistent revision log')
    with tempfile.TemporaryDirectory() as tmp:
        digest = sha256(build(Path(tmp)).read_bytes()).hexdigest()
    print('Current local archive matches the recorded ZIP' if digest == read('current/record.json')['archive']
          else 'ZIP encoding differs. Verified all individual skill files instead.')


if __name__ == '__main__':
    verify()
