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


def verify():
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
    controls = read('control-answers.json')
    require(set(controls) == set(read('controls.json')) == {f'L{i}' for i in range(1, 9)}, 'Controls')
    for item in controls.values():
        require(item['answer'] and set(item['guides']) <= roles, 'Incomplete control record')
    # The canonical per-file manifest is stable across ZIP writers and zlib versions.
    manifest = json.loads((DATA / 'skill-files.json').read_text(encoding='utf-8'))
    observed = {p.relative_to(SKILL).as_posix(): sha256(p.read_bytes()).hexdigest()
                for p in SKILL.rglob('*') if p.is_file() and p.name != '.DS_Store'}
    require(observed == manifest, 'Skill changed since evaluation. Recheck the affected cases.')
    with tempfile.TemporaryDirectory() as tmp:
        digest = sha256(build(Path(tmp)).read_bytes()).hexdigest()
    print('Local archive matches recorded ZIP' if digest == results['final_sha256']
          else 'ZIP encoding differs. Verified all individual skill files instead.')


if __name__ == '__main__':
    verify()
