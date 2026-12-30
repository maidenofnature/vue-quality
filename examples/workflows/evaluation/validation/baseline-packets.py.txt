"""Make independent source packets. Withhold the rubric and test harness from participants."""
import json
import os
from pathlib import Path
import subprocess
import sys

here = Path(__file__).resolve().parent
tasks = json.loads((here / 'tasks.json').read_text())
pins = json.loads((here.parent / 'projects.json').read_text())
files = {
    'nav': ['components/ItemListNav.vue'],
    'feed': ['pages/[feed]/[page].vue','components/ItemListNav.vue','composables/store.ts'],
    'comment': ['pages/item/[id].vue','components/PostComment.vue','utils/index.ts'],
    'title': ['components/PostItem.vue','utils/index.ts'],
    'members': ['pages/settings/members.vue','components/settings/MembersList.vue','types/index.d.ts'],
    'period': ['pages/index.vue','components/home/HomePeriodSelect.vue','types/index.d.ts'],
    'text': ['tools/text-statistics/text-statistics.vue', 'tools/text-statistics/text-statistics.service.ts'],
    'roman': ['tools/roman-numeral-converter/roman-numeral-converter.vue', 'composable/copy.ts'],
    'input': ['ui/c-input-text/c-input-text.vue', 'tools/text-statistics/text-statistics.vue'],
    'label': ['ui/c-label/c-label.vue'],
    'list': ['tools/list-converter/list-converter.models.ts', 'tools/list-converter/list-converter.types.ts'],
    'message': ['Message.vue'],
    'split': ['SplitPane.vue'],
    'toggle': ['editor/ToggleButton.vue', 'editor/EditorContainer.vue', 'Repl.vue'],
    'repl': ['Repl.vue', 'index.ts']
}


def prepare(destination):
    destination.mkdir()
    for project, roles in tasks.items():
        cwd = Path(os.environ['VQ_PROJECTS']) / project
        if project == 'dashboard' and 'VQ_DASHBOARD' in os.environ:
            cwd = Path(os.environ['VQ_DASHBOARD'])
        prefix = 'app/' if project in ('hackernews','dashboard') else 'src/'
        pin = pins[project]
        for role, (group, question) in roles.items():
            index = list(tasks[project]).index(role)
            position = list(tasks).index(project)
            root = destination / f'{index + 1:02}' / project
            root.mkdir(parents=True)
            prompt = ('$vue-quality ' if (index + position) % 2 == 0 else '') + question
            (root / 'task.txt').write_text(prompt + '\n')
            for name in ['package.json', *[prefix + f for f in files[group]]]:
                (root / name).parent.mkdir(exist_ok=True, parents=True)
                (root / name).write_bytes(subprocess.check_output(['git', 'show', pin + ':' + name], cwd=cwd))
            for key in ['vue', '@vue/compiler-sfc']:
                path = cwd / 'node_modules' / key / 'package.json'
                if path.exists():
                    (root / (key.split('/')[-1] + '.json')).write_text(json.dumps({
                        'directInstalled': json.loads(path.read_text())['version']
                    }))


if __name__ == '__main__':
    prepare(Path(sys.argv[1]))
