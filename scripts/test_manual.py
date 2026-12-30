"""Exercise the actual macOS/Linux instructions in clean, disposable projects."""
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest

from independent import manifest, read
from package import ROOT, build


class ManualInstallCases:
    shell = ['sh']
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name)
        self.archive = build(base / 'my bundles')
        self.project = base / 'some project'
        self.project.mkdir()
        self.dest = self.project / '.agents/skills/vue-quality'
        docs = (ROOT / 'README.md').read_text(encoding='utf-8')
        block, = re.findall(r'```sh\n(.*?\n)```', docs.split('<summary>Manual ZIP')[1].split('</details>')[0], re.S)
        self.script = block.replace('/absolute/path/to/dist', str(self.archive.parent))

    def install(self):
        return subprocess.run([*self.shell, '-c', self.script], cwd=self.project, capture_output=True, text=True)

    def test_exact_package_and_no_overwrite(self):
        result = self.install()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(manifest(self.dest), read(ROOT / 'scripts/current-files.json'))
        (self.dest / 'SKILL.md').write_text('custom')
        before = manifest(self.project)
        self.assertNotEqual(self.install().returncode, 0)
        self.assertEqual(before, manifest(self.project))

    def test_checksum_failure_is_fatal(self):
        with self.archive.open('ab') as archive:
            archive.write(b'changed')
        self.assertNotEqual(self.install().returncode, 0)
        self.assertFalse((self.project / '.agents').exists())

    def test_avoid_linked_installation(self):
        (self.project / '.agents').symlink_to(self.archive.parent, target_is_directory=True)
        self.assertNotEqual(self.install().returncode, 0)
        self.assertFalse((self.archive.parent / 'skills').exists())

    def test_existing_cursor_copy(self):
        (self.project / '.cursor/skills/vue-quality').mkdir(parents=True)
        self.assertNotEqual(self.install().returncode, 0)
        self.assertFalse(self.dest.exists())


class ShInstallTest(ManualInstallCases, unittest.TestCase):
    pass


@unittest.skipUnless(shutil.which('zsh'), 'Requires zsh')
class ZshInstallTest(ManualInstallCases, unittest.TestCase):
    shell = ['zsh', '-f']


if __name__ == '__main__':
    unittest.main()
