"""Exercise the CLI in new projects and homes. All writes stay in temporary directories."""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from install import SOURCE, hashes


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

    def cli(self, *args, status=0):
        result = subprocess.run([sys.executable, Path(__file__).with_name('install.py'), *args],
                                text=True, capture_output=True, timeout=15, cwd=self.root,
                                env={**os.environ, 'HOME': str(self.home),
                                     'CODEX_HOME': str(self.home / '.codex')})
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
        self.assertIn('Skipped existing', self.cli(child))
        self.cli(child, '--check')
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

    def test_refuse_collisions(self):
        self.cli(self.project)
        self.cli(self.project, '--upgrade', status=2)
        self.cli(self.project, '--upgrade', '--backup', self.home, status=2)
        self.cli(self.project, '--backup', self.target.parent / 'other', status=2)
        self.assertEqual(hashes(self.target), hashes(SOURCE))

    def test_personal_conflict(self):
        self.cli('--personal')
        self.assertIn('personal copy', self.cli(self.project))
        self.assertFalse(self.target.exists())
        shutil.copytree(SOURCE, self.target)
        self.assertIn('Multiple visible copies', self.cli(self.project, '--check', status=2))

    def test_linked_path(self):
        (self.project / '.agents').symlink_to(self.home, target_is_directory=True)
        self.cli(self.project, status=2)
        self.assertFalse((self.home / 'skills').exists())


if __name__ == '__main__':
    unittest.main()
