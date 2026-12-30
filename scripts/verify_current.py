"""Verify the current packaged skill and all independent evaluation inputs offline."""
from collections import Counter
import re

from independent import DATA, LAB, ROOT, challenge_order, digest, manifest, read
from package import SKILL
from verify_results import require
from verify_validation import summarize


CURRENT = DATA / 'current'
EVIDENCE = ('plan', 'assignments', 'replay', 'challenge', 'runtime')
SOURCES = ('scripts/independent.py', 'scripts/current-files.json', 'scripts/v1.2.0-files.json',
           '.github/workflows/checks.yml', 'scripts/component_sources.py', 'scripts/test_manual.py',
           'scripts/test_install.py', 'scripts/test_validation.py', 'scripts/check.py',
           'scripts/install.py', 'scripts/package.py', 'scripts/verify_validation.py',
           'scripts/handbook.py', 'scripts/handbook.html', 'examples/workflows/handbook-check.mjs',
           'examples/workflows/evaluation/followups.spec.js',
           'examples/workflows/guide-check.mjs', 'examples/workflows/advanced-cases.ts',
           'examples/workflows/yarn.test.js', 'examples/workflows/evaluation/packets.py',
           'examples/workflows/evaluation/tasks.json', 'examples/workflows/evaluation/rubric.json',
           'examples/workflows/evaluation/validation/assignments.json',
           'examples/workflows/evaluation/validation/runtime-sources.json')


def evidence_hashes():
    paths = [CURRENT / (name + '.json') for name in EVIDENCE]
    paths.extend(DATA / 'previous' / (name + '.json') for name in (*EVIDENCE, 'skill-files', 'record'))
    paths.extend(ROOT / name for name in SOURCES)
    paths.extend(ROOT / name for name in read(LAB / 'runtime-sources.json')['files'])
    return {path.relative_to(ROOT).as_posix(): digest(path) for path in sorted(set(paths))}


def check_design(plan):
    protocol = plan['protocol']
    conditions = ['unaided', 'previous', 'candidate']
    require(protocol['rounds'] == 1 and protocol['seed'] == 1306629
            and protocol['balance'] == 'rotate' and protocol['conditions'] == conditions,
            'Incorrect current comparison protocol')
    roles = list(read(DATA / 'tasks.json')['repl'])
    pins = read(DATA.parent / 'projects.json')
    require({k: p['commit'] for k, p in plan['projects'].items()} == pins, 'Unexpected revision')
    cases = plan['cases']
    require(list(cases) == [f'B{i:02}' for i in range(1, 12)]
            and [spec['workflow'] for spec in cases.values()] == roles, 'Missing workflow')
    require({spec['project'] for spec in cases.values()} == set(pins), 'Missing project')
    for key, spec in cases.items():
        require(len(spec['criteria']) == 4 and all(spec['criteria']) and spec['control']
                and spec['sources'] and spec['prompt'], f'Incomplete trial {key}')
    schedule = list(challenge_order(plan).values())
    for case in cases:
        require(sorted(r['condition'] for r in schedule if r['case'] == case)
                == sorted(conditions), f'Missing or repeated condition for {case}')
    for arm in conditions:
        positions = Counter(r['position'] for r in schedule if r['condition'] == arm)
        require(sorted(positions.values()) == [3, 4, 4], f'Unbalanced positions for {arm}')


def check_runtime(runtime):
    install = runtime['installation']
    require(install['installer'] == 23 and install['manual'] == 8
            and install['shells'] == ['sh', 'zsh 5.9']
            and install['system'].startswith('macOS ')
            and install['python'] == ['3.10.20', '3.12.10', '3.14.0'],
            'Incomplete installation evidence')
    expected = {'search': 10, 'workflows': 44, 'chromium': 27, 'firefox': 27, 'webkit': 27}
    expected.update({'extra-' + engine: 3 for engine in ('chromium', 'firefox', 'webkit')})
    require(set(runtime['runs']) == {'22.24.0', '24.24.0'}, 'Incorrect Node matrix')
    for node, groups in runtime['runs'].items():
        require(set(groups) == set(expected) | {'guides'}, f'Missing runtime group on {node}')
        for name, count in expected.items():
            case = name if name in ('search', 'workflows') else 'fixtures'
            if name.startswith('extra-'):
                case = 'followups'
            require(len(runtime['cases'][case]) == count, f'Incorrect test count in {case}')
            require(groups[name] == {'tests': count, 'pass': count, 'fail': 0, 'skipped': 0,
                                     'cancelled': 0, 'todo': 0}, f'Incomplete {name} on {node}')
        require(groups['guides'] == dict(vitest=14, typecheck='pass', negative_controls_detected=2,
                                         restored=1), f'Incomplete snippet checks on {node}')
    require(runtime['cases']['fixtures'].count('M23 simultaneous SSR requests use independent state and payloads')
            == runtime['http_only_per_engine'] == 2, 'Unexpected HTTP count')


def verify():
    record = read(CURRENT / 'record.json')
    print('Current ZIP', record['archive'][:8])
    require(record['files'] == evidence_hashes(), 'Changed current evaluation inputs or results')
    require(re.fullmatch('[a-f0-9]{64}', record['archive']), 'Missing evaluated ZIP hash')
    require(manifest(SKILL) == read(ROOT / 'scripts/current-files.json'), 'Skill differs from trial')
    archived = DATA / 'previous'
    prior = read(archived / 'record.json')
    require(prior['files']['scripts/current-files.json'] == digest(archived / 'skill-files.json'),
            'Previous installation manifest differs from the original')
    for name in EVIDENCE:
        key = (CURRENT / (name + '.json')).relative_to(ROOT).as_posix()
        require(prior['files'][key] == digest(archived / (name + '.json')), f'Changed archived {name}')
        if name in ('replay', 'challenge'):
            require(record['files'][key] != prior['files'][key], f'Reused previous {name} results')
    plan = read(CURRENT / 'plan.json')
    check_design(plan)
    check_runtime(read(CURRENT / 'runtime.json'))
    frozen = {'replay': read(LAB / 'assignments.json')['replay'],
              'challenge': read(CURRENT / 'assignments.json')}
    for phase in ('replay', 'challenge'):
        rows = read(CURRENT / (phase + '.json'))
        summarize(phase, rows, plan, frozen)
    print('Verified current package contents, 44 replays and 33 comparison responses.')


if __name__ == '__main__':
    verify()
