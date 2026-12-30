"""Exercise the CLI in new projects and homes. All writes stay in temporary directories."""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from unittest.mock import patch

from install import SOURCE, deploy, hashes


class InstallerTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.project = self.root / 'Vue project'
        self.home = self.root / 'home'
        self.home.mkdir()
        (self.project / '.git').mkdir(parents=True)
        self.target = self.project / '.agents/skills/vue-quality'
        self.codex = self.home / '.codex'

    def cli(self, *args, status=0, cwd=None):
        result = subprocess.run([sys.executable, Path(__file__).with_name('install.py'), *args],
                                text=True, capture_output=True, timeout=15, cwd=cwd or self.root,
                                env={**os.environ, 'HOME': str(self.home),
                                     'CODEX_HOME': str(self.codex), 'USERPROFILE': str(self.home)})
        self.assertEqual(result.returncode, status, result.stdout + result.stderr)
        return result.stdout + result.stderr

    def test_incomplete(self):
        self.target.mkdir(parents=True)
        self.assertIn('incomplete', self.cli(self.project, status=1))
        self.assertIn('incomplete', self.cli(self.project, '--check', status=1))
        self.assertFalse(any(self.target.iterdir()))
        self.cli(self.project, '--upgrade', '--backup', self.root / 'empty')
        self.cli(self.project, '--doctor')

    def test_monorepo(self):
        child = self.project / 'packages/web'
        child.mkdir(parents=True)
        self.cli(self.project)
        self.assertIn('Skipped existing', self.cli(child, status=1))
        self.cli(child, '--check', status=1)
        self.cli(child, '--doctor')
        self.cli(child, '--backup', self.root / 'outside', '--upgrade', status=2)
        self.assertFalse((child / '.agents').exists())

    def test_upgrade_and_rollback(self):
        self.cli(self.project)
        backup = self.root / 'original'
        self.cli(self.project, '--backup', backup)
        (self.target / 'SKILL.md').write_text('My notes')
        saved = self.root / 'custom'
        self.cli(self.project, '--upgrade', '--backup', saved, '--dry-run')
        self.assertFalse(saved.exists())
        self.cli(self.project, '--upgrade', '--backup', saved)
        self.assertEqual((saved / 'SKILL.md').read_text(), 'My notes')
        self.assertEqual(hashes(self.target), hashes(SOURCE))
        self.cli(self.project, '--rollback', saved, '--backup', self.root / 'next', status=2)
        self.cli(self.project, '--rollback', backup, '--backup', self.root / 'next')
        self.assertEqual(hashes(self.target), hashes(backup))
        self.assertEqual(hashes(self.root / 'next'), hashes(SOURCE))

    def test_rollback_does_not_change_its_source(self):
        self.cli(self.project)
        old = self.root / 'before'
        self.cli(self.project, '--backup', old)
        self.cli(self.project, '--rollback', old, '--backup', old / 'after', status=2)
        self.assertEqual(hashes(old), hashes(SOURCE))
        self.assertEqual(hashes(self.target), hashes(SOURCE))

    def test_failed_swap_restores_original(self):
        self.target.mkdir(parents=True)
        (self.target / 'custom').write_text('preserve me')
        backup = self.root / 'saved'
        rename = Path.rename

        def fail_stage(path, dest):
            if path.name == 'payload':
                raise OSError('Simulate failure after backup')
            return rename(path, dest)

        with patch.object(Path, 'rename', fail_stage):
            with self.assertRaisesRegex(OSError, 'after backup'):
                deploy(SOURCE, self.target, backup)
        self.assertEqual((self.target / 'custom').read_text(), 'preserve me')
        self.assertFalse(backup.exists())
        self.assertEqual(list(self.target.parent.iterdir()), [self.target])

    def test_uninstall_one_duplicate_only(self):
        self.cli('--personal')
        shutil.copytree(SOURCE, self.target)
        self.cli(self.project, '--doctor', status=2)
        self.cli(self.project, '--uninstall', '--backup', self.root / 'saved')
        self.cli(self.project, '--doctor')
        self.cli(self.project, '--check', status=1)
        self.cli('--personal', '--for-project', self.project, '--check')

    def test_unrecognized_uninstall(self):
        self.cli(self.project)
        (self.target / 'notes').write_text('preserve me')
        dest = self.root / 'saved'
        self.cli(self.project, '--check', status=1)
        self.cli(self.project, '--uninstall', '--backup', dest, status=2)
        self.assertEqual((self.target / 'notes').read_text(), 'preserve me')
        self.assertFalse(dest.exists())

    def test_relative_codex_home(self):
        self.codex = Path('relative')
        self.cli('--personal', status=2)
        self.assertFalse((self.root / self.codex).exists())

    def test_refuse_collisions(self):
        self.cli(self.project)
        self.cli(self.project, '--upgrade', status=2)
        self.cli(self.project, '--upgrade', '--backup', self.home, status=2)
        self.cli(self.project, '--backup', self.target.parent / 'other', status=2)
        self.assertEqual(hashes(self.target), hashes(SOURCE))

    def test_personal_conflict(self):
        self.cli('--personal')
        self.assertIn('personal copy', self.cli(self.project, status=1))
        self.cli(self.project, '--check', status=1)
        self.cli(self.project, '--doctor')
        self.assertFalse(self.target.exists())
        shutil.copytree(SOURCE, self.target)
        self.assertIn('Multiple visible copies', self.cli(self.project, '--check', status=2))

    def test_inactive_codex_home(self):
        inactive = self.home / '.codex/skills/vue-quality'
        shutil.copytree(SOURCE, inactive)
        self.codex = self.root / 'custom'
        self.assertIn('Inactive', self.cli('--personal', '--doctor', status=1))
        self.cli('--personal', '--check', status=1)
        self.cli('--personal', '--dry-run')
        self.assertFalse(self.codex.exists())
        self.cli('--personal')
        self.cli('--personal', '--check')
        self.assertEqual(hashes(self.codex / 'skills/vue-quality'), hashes(SOURCE))
        self.assertEqual(hashes(inactive), hashes(SOURCE))
        self.cli(self.project, '--doctor')
        self.cli(self.project, '--check', status=1)

    def test_shared_home_remains_active(self):
        self.cli('--personal')
        self.codex = self.root / 'custom'
        self.cli('--personal', '--doctor')
        self.cli('--personal')
        self.assertFalse(self.codex.exists())
        self.cli(self.project, '--agent', 'cursor', '--check', status=1)
        self.cli(self.project, '--agent', 'cursor', '--doctor')

    def test_project_first(self):
        self.cli(self.project)
        self.cli('--personal', '--for-project', self.project, status=2)
        self.cli('--personal', '--for-project', self.project, '--check', status=1)
        self.assertFalse((self.home / '.agents').exists())
        self.assertIn('project copy', self.cli('--personal', cwd=self.project, status=2))
        self.assertFalse((self.home / '.agents').exists())

    def test_home_ancestor_does_not_count_as_project(self):
        child = self.home / 'scratch'
        child.mkdir()
        self.cli('--personal')
        self.cli(child, '--check', status=1)
        self.cli(child, '--doctor')
        self.cli(child, '--uninstall', '--backup', self.root / 'wrong', status=2)
        self.cli('--personal', '--check')

    def test_uninstall_is_reversible_and_selects_exact_target(self):
        self.cli(self.project)
        self.cli(self.project, '--uninstall', status=2)
        self.cli(self.project, '--uninstall', '--backup', self.home, status=2)
        path = self.root / 'retired'
        args = (self.project, '--uninstall', '--backup', path)
        self.cli(*args, '--dry-run')
        self.assertFalse(path.exists())
        self.cli(*args)
        self.assertEqual(hashes(path), hashes(SOURCE))
        self.assertFalse(self.target.exists())
        self.cli(self.project, '--doctor', status=1)
        self.cli(*args, status=2)

    def test_cursor_shared_and_dedicated(self):
        self.cli(self.project, '--agent', 'cursor')
        self.cli(self.project, '--agent', 'cursor', '--check')
        self.cli(self.project, '--check', status=1)
        self.cli(self.project, '--agent', 'cursor', '--uninstall', '--backup', self.root / 'saved')
        self.cli(self.project)
        self.cli(self.project, '--agent', 'cursor', '--check')
        self.cli(self.project, '--agent', 'cursor', '--uninstall', '--backup', self.root / 'other', status=2)

    def test_cursor_first_does_not_create_shared_copy(self):
        self.cli(self.project, '--agent', 'cursor')
        self.cli(self.project, '--dry-run', status=2)
        self.cli(self.project, status=2)
        self.assertFalse(self.target.exists())
        self.cli(self.project, '--agent', 'cursor', '--doctor')

    def test_personal_conflict_between_hosts(self):
        self.cli('--personal', '--agent', 'cursor')
        self.cli('--personal', status=2)
        self.cli(self.project, status=2)
        self.assertFalse((self.home / '.agents').exists())
        self.cli('--personal', '--agent', 'cursor', '--check')

    def test_project_cursor_conflicts_with_personal_shared(self):
        self.cli(self.project, '--agent', 'cursor')
        self.cli('--personal', '--for-project', self.project, status=2)
        self.cli(self.project, '--agent', 'cursor', '--check')

    def test_restore_keeps_backup_and_refuses_existing_install(self):
        saved = self.root / 'removed'
        self.cli(self.project)
        self.cli(self.project, '--uninstall', '--backup', saved)
        self.cli(self.project, '--restore', saved, '--dry-run')
        self.assertFalse(self.target.exists())
        self.cli(self.project, '--restore', saved)
        self.cli(self.project, '--check')
        self.assertEqual(hashes(saved), hashes(SOURCE))
        self.cli(self.project, '--restore', saved, status=2)
        self.cli(self.project, '--restore', saved, '--backup', self.root / 'unused', status=2)

    def test_restore_rejects_modified_backup(self):
        saved = self.root / 'removed'
        self.cli('--personal')
        self.cli('--personal', '--uninstall', '--backup', saved)
        (saved / 'extra').write_text('custom')
        self.cli('--personal', '--restore', saved, status=2)
        self.assertFalse((self.home / '.agents/skills/vue-quality').exists())

    def test_unknown_inventory_and_bad_flags(self):
        self.cli(self.project, '--for-project', self.project, status=2)
        self.cli('--personal', '--for-project', self.root / 'missing', status=2)
        self.cli(self.project, '--doctor', '--backup', self.root / 'output', status=2)
        self.cli(self.project, '--check', '--doctor', status=2)
        self.cli(self.project, '--check', '--dry-run', status=2)

    def test_linked_path(self):
        (self.project / '.agents').symlink_to(self.home, target_is_directory=True)
        self.cli(self.project, status=2)
        self.assertFalse((self.home / 'skills').exists())


if __name__ == '__main__':
    unittest.main()
