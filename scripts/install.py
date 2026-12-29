"""Check, install or replace one local Vue Quality bundle. Never merge skill directories."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'skills/vue-quality'
MANIFEST = ROOT / 'examples/workflows/evaluation/skill-files.json'
OLD = ROOT / 'scripts/v1.2.0-files.json'
NAMES = ('.agents', '.codex', '.cursor')


def hashes(root):
    result = {}
    if root.is_symlink() or not root.is_dir():
        raise ValueError(f'Expected an unlinked skill directory at {root}')
    for file in sorted(root.rglob('*')):
        if file.is_symlink():
            raise ValueError(f'Inspect linked content manually at {file}')
        if file.is_file() and file.name != '.DS_Store' and '__pycache__' not in file.parts:
            result[file.relative_to(root).as_posix()] = sha256(file.read_bytes()).hexdigest()
    return result


def inspect(root):
    observed = hashes(root)
    if 'SKILL.md' not in observed:
        return 'incomplete', 'unknown'
    entry = (root / 'SKILL.md').read_text(encoding='utf-8')
    match = re.search(r'^  version: "(\d+\.\d+\.\d+)"$', entry, re.M)
    version = match[1] if match else 'unknown'
    if not re.search(r'^name: vue-quality$', entry, re.M):
        return 'damaged', version
    for status, path in [('current', MANIFEST), ('previous', OLD)]:
        expected = json.loads(path.read_text(encoding='utf-8'))
        if observed == expected:
            return status, version
    if not all(name in observed for name in ('agents/openai.yaml', 'LICENSE', 'references/handbook.md')):
        return 'incomplete', version
    return 'modified or unrecognized', version


def candidates(root, agent, personal):
    folders = ('.agents', '.codex') if agent == 'codex' else ('.cursor', '.agents')
    for base in [root, *([] if personal else root.parents)]:
        for folder in folders:
            yield base / folder / 'skills' / SOURCE.name
        if personal or (base / '.git').exists() or base == Path.home():
            break
    if personal and agent == 'codex' and os.environ.get('CODEX_HOME'):
        yield Path(os.environ['CODEX_HOME']).expanduser().absolute() / 'skills' / SOURCE.name


def existing(paths):
    found = []
    for path in dict.fromkeys(paths):
        if path.is_symlink() or path.parent.is_symlink() or path.parent.parent.is_symlink():
            raise ValueError(f'Inspect linked skill path manually at {path}')
        if path.exists():
            found.append(path)
    return found


def external(path, destination):
    if path.is_symlink():
        raise ValueError('Choose an unlinked backup directory.')
    path = path.resolve()
    if any(part in NAMES for part in path.parts) or 'skills' in path.parts:
        raise ValueError('Choose a backup outside all skill directories.')
    if destination == path or destination in path.parents or path in destination.parents:
        raise ValueError('Backup and installation paths must be separate.')
    return path


def deploy(source, target, backup):
    # Stage and verify before moving the old tree. Renames require a common filesystem.
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent, prefix='.vq-') as tmp:
        staged = Path(tmp) / 'payload'
        shutil.copytree(source, staged, ignore=shutil.ignore_patterns('__pycache__', '.DS_Store'))
        if hashes(staged) != hashes(source):
            raise ValueError('Staged files differ from source.')
        if backup:
            target.rename(backup)
        try:
            if target.exists() or target.is_symlink():
                raise ValueError('Destination changed during installation.')
            staged.rename(target)
        except BaseException:
            if backup and not target.exists() and not target.is_symlink():
                backup.rename(target)
            raise


def run(args):
    root = Path.home() if args.personal else args.project.resolve()
    if not root.is_dir():
        raise ValueError('Choose an existing project directory.')
    paths = list(candidates(root, args.agent, args.personal))
    target = paths[0]
    local = existing(paths)
    others = [] if args.personal else existing(candidates(Path.home(), args.agent, True))
    others = [p for p in others if p not in local]
    for path in others:
        print('Warning: personal copy detected at', path, file=sys.stderr)
    found = local + others
    for path in found:
        state, version = inspect(path)
        print(f'{state} {version}  {path}')
    if len(found) > 1:
        raise ValueError('Multiple visible copies. Keep one scope before continuing.')
    if args.check:
        if not found:
            print('Missing:', target)
        return 0 if found and inspect(found[0])[0] == 'current' else 1
    if found and not (args.upgrade or args.rollback or args.backup):
        state = inspect(found[0])[0]
        print('Skipped existing:', found[0])
        return 0 if state in ('current', 'previous') else 1
    if args.backup:
        if not local or (not args.personal and local[0].parents[2] != root):
            raise ValueError('Select the existing installation scope directly.')
        target = local[0]
        if args.agent == 'cursor' and target.parent.parent.name != '.cursor':
            raise ValueError('Use the Codex installer to manage the shared directory.')
        backup = external(args.backup, target)
        if backup.exists() or not backup.parent.is_dir():
            raise ValueError('Choose a new backup name under an existing directory.')
        if not (args.upgrade or args.rollback):
            if not args.dry_run:
                shutil.copytree(target, backup)
                if hashes(backup) != hashes(target):
                    raise ValueError('Backup verification failed.')
            print('Would back up to' if args.dry_run else 'Backup:', backup)
            return 0
    else:
        backup = None
    source = external(args.rollback, target) if args.rollback else SOURCE
    state, version = inspect(source)
    if state not in (('previous', 'current') if args.rollback else ('current',)):
        raise ValueError('Unverified source. Restore custom backups manually after review.')
    if args.dry_run:
        print('Would copy:', version, 'to', target)
        if backup:
            print('Would retain original at', backup)
        return 0
    deploy(source, target, backup)
    print('Installed:', version, target)
    if backup:
        print('Original retained at', backup)
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', type=Path, nargs='?', help='Existing project directory')
    parser.add_argument('--personal', action='store_true')
    parser.add_argument('--agent', choices=['codex', 'cursor'], default='codex')
    parser.add_argument('--skill', choices=['vue-quality'], help=argparse.SUPPRESS)
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--backup', type=Path, help='New backup path outside skill directories')
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--check', '--doctor', action='store_true', help='Verify installed files and version')
    modes.add_argument('--upgrade', action='store_true', help='Replace installed folder, preserving a backup')
    modes.add_argument('--rollback', type=Path, help='Restore a verified original backup')
    parser.add_argument('--version', action='version', version=inspect(SOURCE)[1])
    args = parser.parse_args()
    if args.personal == (args.project is not None):
        parser.error('Choose an existing project directory or --personal, exclusively.')
    if args.check and args.backup:
        parser.error('Use --check separately from --backup.')
    if (args.upgrade or args.rollback) and not args.backup:
        parser.error('Supply --backup with a new path for the current installation.')
    try:
        return run(args)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == '__main__':
    sys.exit(main())
