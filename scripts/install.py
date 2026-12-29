"""Copy self-contained skills into a project without overwriting existing skills."""
import argparse
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
available = {f.parent.name: f.parent for f in sorted((root / 'skills').glob('*/SKILL.md'))}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('project', type=Path, help='Existing project directory')
parser.add_argument('--agent', choices=['codex', 'cursor'], default='codex')
parser.add_argument('--skill', choices=sorted(available), action='append', help='Repeat for a subset. Defaults to all.')
parser.add_argument('--dry-run', action='store_true')
args = parser.parse_args()
if not args.project.is_dir():
    parser.error('Choose an existing project directory.')
target = args.project.resolve() / ('.agents' if args.agent == 'codex' else '.cursor') / 'skills'
if target.is_symlink() or target.parent.is_symlink():
    parser.error('Choose a project with an ordinary skills directory or copy the skills manually.')
for name in dict.fromkeys(args.skill or available):
    dest = target / name
    if dest.exists() or dest.is_symlink():
        print('Skipped existing:', dest)
    elif args.dry_run:
        print('Would copy:', dest)
    else:
        shutil.copytree(available[name], dest, ignore=shutil.ignore_patterns('__pycache__', '.DS_Store'))
        print('Installed:', dest)
