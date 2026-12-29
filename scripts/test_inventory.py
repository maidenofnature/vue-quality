"""Check the inventory CLI from outside its source tree."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from package import SKILL


class InventoryTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        (self.root / 'app/old/child/leaf').mkdir(parents=True)
        (self.root / 'app/live').mkdir()
        (self.root / 'app/live/.keep').touch()

    def scan(self, *roots, fail=False):
        result = subprocess.run(
            [sys.executable, SKILL / 'scripts/inventory.py', *roots],
            cwd=self.root, capture_output=True, text=True, timeout=10)
        if fail:
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, '')
            self.assertIn('error:', result.stderr)
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_nested_and_hidden(self):
        before = sorted(self.root.rglob('*'))
        result = self.scan('app/old', 'app', 'app')
        self.assertEqual(result['roots'], ['app'])
        self.assertEqual(result['empty_leaves'], ['app/old/child/leaf'])
        self.assertEqual(result['empty_parents'], ['app/old/child', 'app/old'])
        self.assertEqual(result['files'], ['app/live/.keep'])
        self.assertEqual(before, sorted(self.root.rglob('*')))

    def test_skip_links_and_exclusions(self):
        (self.root / 'app/old/child/leaf/.nuxt').mkdir()
        (self.root / 'app/linked').symlink_to(self.root / 'app/live', target_is_directory=True)
        result = self.scan('app')
        self.assertEqual(result['skipped'], ['app/linked', 'app/old/child/leaf/.nuxt'])
        self.assertEqual(result['empty_parents'] + result['empty_leaves'], [])
        self.scan('app/linked', fail=True)

    def test_invalid_roots(self):
        for name in ['../', str(self.root), 'absent', 'app/live/.keep']:
            self.scan(name, fail=True)

    def test_retired_registration_and_bridge(self):
        # A file move alone does not remove a registered path.
        old = 'app/old/child/leaf/Quote.vue'
        current = 'app/live/Quote.vue'
        (self.root / old).write_text('<template>Quote</template>')
        (self.root / old).rename(self.root / current)
        files = self.scan('app')['files']
        def registrations_resolve(mapping):
            return all(path in files for path in mapping.values())
        self.assertFalse(registrations_resolve({'old': old, 'new': current}))
        self.assertTrue(registrations_resolve({'old': current, 'new': current}))
        self.assertEqual(self.scan('app')['empty_parents'], ['app/old/child', 'app/old'])


if __name__ == '__main__':
    unittest.main()
