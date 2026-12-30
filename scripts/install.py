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
MANIFEST = ROOT / 'scripts/current-files.json'
BASELINE = ROOT / 'examples/workflows/evaluation/skill-files.json'
PRIOR = ROOT / 'examples/workflows/evaluation/previous/skill-files.json'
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
    for status, path in [('current', MANIFEST), ('previous', OLD), ('previous', BASELINE),
                         ('previous', PRIOR)]:
        expected = json.loads(path.read_text(encoding='utf-8'))
        if observed == expected:
            return status, version
    if not all(name in observed for name in ('agents/openai.yaml', 'LICENSE', 'references/handbook.md')):
        return 'incomplete', version
    return 'modified or unrecognized', version


def personal_paths(agent):
    home = Path.home().resolve()
    shared = home / '.agents/skills' / SOURCE.name
    if agent == 'cursor':
        return [home / '.cursor/skills' / SOURCE.name, shared]
    default = home / '.codex'
    configured = Path(os.environ.get('CODEX_HOME') or default).expanduser()
    if not configured.is_absolute() or configured.is_symlink():
        raise ValueError('Use an absolute, unlinked CODEX_HOME.')
    configured = configured.resolve()
    codex = configured / 'skills' / SOURCE.name
    if configured == default:
        return [shared, codex]
    legacy = default / 'skills' / SOURCE.name
    if legacy.exists():
        print('Inactive in this CODEX_HOME, leaving untouched:', legacy, file=sys.stderr)
    return [codex, shared]


def project_paths(root, agent):
    """Report each directory at the requested root before its Git ancestors."""
    if not root.is_dir() or root == Path.home().resolve():
        raise ValueError('Choose an existing project directory distinct from your home.')
    folders = ('.agents', '.codex') if agent == 'codex' else ('.cursor', '.agents')
    for base in (root, *root.parents):
        if base == Path.home().resolve():
            break
        for folder in folders:
            yield base / folder / 'skills' / SOURCE.name
        if (base / '.git').exists():
            break


def locations(args):
    personal = personal_paths(args.agent)
    if args.personal:
        context = args.for_project
        if context is None and Path.cwd() != Path.home().resolve():
            context = Path.cwd()
        other = list(project_paths(context.resolve(), args.agent)) if context else []
        if not args.for_project:
            print('Only the current context can be checked. Use --for-project PATH for another project.',
                  file=sys.stderr)
        return personal, other, 'project'
    paths = list(project_paths(args.project.resolve(), args.agent))
    if any(path in personal for path in paths[:2]):
        raise ValueError('Choose --personal for a personal skill directory.')
    return paths[:2], paths[2:] + personal, 'inherited or personal'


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
    requested, inherited, label = locations(args)
    target = requested[0]
    local = existing(requested)
    others = existing(p for p in inherited if p not in requested)
    found = local + others
    states = {}
    for path in found:
        state, version = inspect(path)
        states[path] = state
        scope = 'requested' if path in local else label
        print(f'{scope} {state} {version}  {path}')
        if path in others:
            print(f'Warning: {label} copy detected at', path, file=sys.stderr)
    # A reversible uninstall can resolve a duplicate but must have one clear target.
    if len(found) > 1 and not (args.uninstall and len(local) == 1):
        raise ValueError('Multiple visible copies. Keep one scope before continuing.')
    if args.check or args.doctor:
        selected = found if args.doctor else local
        if not selected:
            print('Missing in requested scope:', target)
            return 1
        return 0 if states[selected[0]] == 'current' else 1
    if args.restore and found:
        raise ValueError('Restore needs an empty scope with no visible copy. Use --rollback to replace.')
    if found and not args.backup:
        print('Skipped existing:', found[0])
        if not local and args.personal:
            raise ValueError('Project copy visible. Resolve the scope before installing a personal copy.')
        return 0 if local and states[local[0]] == 'current' else 1
    if args.backup:
        if len(local) != 1:
            raise ValueError('Select the existing installation scope directly.')
        target = local[0]
        if args.agent == 'cursor' and target.parent.parent.name != '.cursor':
            raise ValueError('Use the Codex installer to manage the shared directory.')
        backup = external(args.backup, target)
        if backup.exists() or not backup.parent.is_dir():
            raise ValueError('Choose a new backup name under an existing directory.')
        if (args.upgrade or args.rollback or args.uninstall) and (
                target.stat().st_dev != backup.parent.stat().st_dev):
            raise ValueError('Choose a backup on the installation filesystem.')
        if args.uninstall:
            if states[target] not in ('current', 'previous'):
                raise ValueError('Inspect and move modified or unrecognized installations manually.')
            if not args.dry_run:
                target.rename(backup)
            print('Would move to' if args.dry_run else 'Uninstalled. Original retained at', backup)
            return 0
        if not (args.upgrade or args.rollback):
            if not args.dry_run:
                shutil.copytree(target, backup)
                if hashes(backup) != hashes(target):
                    raise ValueError('Backup verification failed.')
            print('Would back up to' if args.dry_run else 'Backup:', backup)
            return 0
    else:
        backup = None
    # The shared destination also affects Cursor, even when Codex is the requested host.
    if not local and args.agent == 'codex' and target.parent.parent.name == '.agents':
        dedicated = [Path.home().resolve() / '.cursor/skills' / SOURCE.name]
        for location in requested + inherited:
            if location.parent.parent.name == '.agents':
                dedicated.append(location.parents[2] / '.cursor/skills' / SOURCE.name)
        conflicts = existing(dedicated)
        if conflicts:
            raise ValueError(f'Shared copy would duplicate a Cursor installation at {conflicts[0]}. '
                             'Choose one location before installing.')
    saved = args.rollback or args.restore
    source = external(saved, target) if saved else SOURCE
    if backup is not None and (source == backup or source in backup.parents):
        raise ValueError('Keep the outgoing backup outside the installation source.')
    state, version = inspect(source)
    if state not in (('previous', 'current') if saved else ('current',)):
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
    parser.add_argument('--for-project', type=Path, help='Also check a project for personal conflicts')
    parser.add_argument('--agent', choices=['codex', 'cursor'], default='codex')
    parser.add_argument('--skill', choices=['vue-quality'], help=argparse.SUPPRESS)
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--backup', type=Path, help='New backup path outside skill directories')
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--check', action='store_true', help='Verify the requested scope only')
    modes.add_argument('--doctor', action='store_true', help='Diagnose one visible installation')
    modes.add_argument('--uninstall', action='store_true', help='Move the selected copy to --backup')
    modes.add_argument('--upgrade', action='store_true', help='Replace installed folder, preserving a backup')
    modes.add_argument('--restore', type=Path, help='Copy a verified backup into an empty scope')
    modes.add_argument('--rollback', type=Path, help='Restore a verified original backup')
    parser.add_argument('--version', action='version', version=inspect(SOURCE)[1])
    args = parser.parse_args()
    if args.personal == (args.project is not None):
        parser.error('Choose an existing project directory or --personal, exclusively.')
    if args.restore and args.backup:
        parser.error('Use --restore alone for an empty scope, or --rollback with --backup to replace.')
    if args.for_project and not args.personal:
        parser.error('Use --for-project with --personal only.')
    if (args.check or args.doctor) and (args.backup or args.dry_run):
        parser.error('Use verification separately from --backup and --dry-run.')
    if (args.upgrade or args.rollback or args.uninstall) and not args.backup:
        parser.error('Supply --backup with a new path for the current installation.')
    try:
        return run(args)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == '__main__':
    sys.exit(main())
