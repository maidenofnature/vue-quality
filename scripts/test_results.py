"""Regression checks for the release gate. Only in-memory records are changed."""
import unittest
from unittest.mock import patch

import verify_results as gate


class GateTest(unittest.TestCase):
    def test_boundary(self):
        gate.check_thresholds(42, 84, 0)
        for args in [(41, 88, 0), (44, 83, 0), (44, 88, 1)]:
            with self.assertRaises(ValueError):
                gate.check_thresholds(*args)

    def test_bad_records(self):
        original = gate.read
        for failure in ('zero', 'flags', 'session', 'transfer', 'missing', 'duplicate', 'flagged'):
            def altered(name):
                result = original(name)
                if name == 'independent.json':
                    for pair in result.values():
                        row = pair['final']
                        if failure == 'zero':
                            row['points'] = [0, 0]
                        if failure == 'flags':
                            row['flags'] = ['simulated unsupported claim']
                        if failure == 'session':
                            row['session'] = 'f01'
                if name == 'comparisons.json' and failure == 'transfer':
                    del result['U01']['n1']
                if name == 'readability.json':
                    if failure == 'missing':
                        del result['05-dashboard']
                    if failure == 'duplicate':
                        result['05-dashboard']['session'] = result['05-repl']['session']
                    if failure == 'flagged':
                        result['05-dashboard']['flags'] = ['simulated unsupported claim']
                return result
            with self.subTest(failure=failure), patch.object(gate, 'read', altered):
                with self.assertRaises(ValueError):
                    gate.release_results(original('tasks.json'))


if __name__ == '__main__':
    unittest.main()
