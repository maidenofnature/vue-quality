"""Fetch pinned revisions for the public component tests without checking out files."""
import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = {
    'it-tools': ('CorentinTh/it-tools', ('src/components/InputCopyable.vue', 'src/composable/copy.ts')),
    'hackernews': ('nuxt/hackernews', ('app/components/LoadingWrapper.vue',)),
    'dashboard': ('nuxt-ui-templates/dashboard', ('app/components/inbox/InboxList.vue',)),
}


def prepare(destination):
    pins = json.loads((ROOT / 'examples/workflows/projects.json').read_text(encoding='utf-8'))
    destination.mkdir(parents=True, exist_ok=False)
    for project, (repo, files) in PROJECTS.items():
        revision = pins[project]
        if not re.fullmatch('[a-f0-9]{40}', revision):
            raise ValueError(f'Expected an exact commit for {project}')
        folder = destination / project
        subprocess.run(['git', 'init', '--quiet', '--bare', str(folder)], check=True)
        git = ['git', '-C', str(folder)]
        subprocess.run([*git, 'fetch', '--no-tags', '--depth=1',
                        f'https://github.com/{repo}.git', revision], check=True)
        if subprocess.check_output([*git, 'rev-parse', 'FETCH_HEAD'], text=True).strip() != revision:
            raise ValueError(f'Unexpected revision for {project}')
        for filename in files:
            subprocess.run([*git, 'cat-file', '-e', f'{revision}:{filename}'], check=True)
        print(f'{project} {revision} ready')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path, help='New directory for the bare repositories')
    prepare(parser.parse_args().destination)
