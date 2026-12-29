"""Install the complete local Vue Quality skill. Preserve existing copies."""
import argparse
import os
from pathlib import Path
import shutil
import sys

SOURCE = Path(__file__).resolve().parents[1] / 'skills/vue-quality'


def personal_codex_paths():
    home = Path.home()
    codex_home = Path(os.environ.get('CODEX_HOME') or home / '.codex')
    for base in dict.fromkeys((home / '.agents', home / '.codex', codex_home)):
        yield base / 'skills' / SOURCE.name


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', type=Path, nargs='?', help='Existing project directory')
    parser.add_argument('--personal', action='store_true', help='Install for the current user')
    parser.add_argument('--agent', choices=['codex', 'cursor'], default='codex')
    parser.add_argument('--skill', choices=['vue-quality'], help=argparse.SUPPRESS)
    parser.add_argument('--dry-run', action='store_true', help='Check existing copies and preview the destination without writing files')
    args = parser.parse_args()
    if args.personal == (args.project is not None):
        parser.error('Choose an existing project directory or --personal, exclusively.')
    root = Path.home() if args.personal else args.project.resolve()
    if not root.is_dir():
        parser.error('Choose an existing directory.')
    target = root / ('.agents' if args.agent == 'codex' else '.cursor') / 'skills'
    if target.is_symlink() or target.parent.is_symlink():
        parser.error('The skills path is linked. Inspect the destination before a manual copy.')
    destination = target / SOURCE.name
    candidates = [destination]
    if args.agent == 'cursor':
        candidates.append(root / '.agents/skills' / SOURCE.name)
    elif args.personal:
        candidates = list(personal_codex_paths())
    else:
        candidates.append(root / '.codex/skills' / SOURCE.name)
    for path in candidates:
        if path.exists() or path.is_symlink():
            print('Skipped existing:', path)
            return
    if args.agent == 'codex' and not args.personal:
        for path in personal_codex_paths():
            if path.exists() or path.is_symlink():
                print('Warning: personal copy detected at', path, file=sys.stderr)
                print('Codex may enable both versions. Use one scope per project.', file=sys.stderr)
    if args.dry_run:
        print('Would copy:', destination)
        return
    shutil.copytree(SOURCE, destination, ignore=shutil.ignore_patterns('__pycache__', '.DS_Store'))
    print('Installed:', destination)


if __name__ == '__main__':
    main()
