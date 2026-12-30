"""Exercise the failure paths in the independent session and grading checks."""
from contextlib import redirect_stdout
import io
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from independent import DATA, LAB, blind, collect, finish, read, replay, response, save
from verify_validation import check_vectors, recorded_sources, resolved, summarize
from verify_current import CURRENT, check_design, check_runtime


def judgment(label, points):
    return dict(label=label, points=points, note='reason', false_positive=False, flags=[])


class ValidationTest(unittest.TestCase):
    def setUp(self):
        self.plan = read(LAB / 'plan.json')
        self.frozen = read(LAB / 'assignments.json')
        self.row = dict(answer='example', judgments=[judgment('r1a/A', [0, 1]),
                                                     judgment('r1b/A', [0, 1])])

    def rejected(self, phase, rows, message):
        with redirect_stdout(io.StringIO()), self.assertRaisesRegex(ValueError, message):
            summarize(phase, rows, self.plan, self.frozen)

    def test_reject_duplicate_keys(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'data.json'
            path.write_text('{"s01": 1, "s01": 2}')
            with self.assertRaisesRegex(ValueError, 'Duplicate JSON field'):
                read(path)

    def test_duplicate_detection_cannot_earn_points(self):
        values = read(LAB / 'vector-results.json')
        values['v01']['detected'] = ['empty value', 'empty value']
        with patch('verify_validation.read', side_effect=lambda p: values
                   if p.name == 'vector-results.json' else read(p)):
            with self.assertRaisesRegex(ValueError, 'Fault evidence'):
                check_vectors()

    def test_replay_rejects_an_earlier_package_before_creating_sessions(self):
        for old in (DATA / 'skill-files.json', DATA / 'previous/skill-files.json'):
            with self.subTest(package=old.parent.name), tempfile.TemporaryDirectory() as tmp:
                work = Path(tmp)
                with patch('independent.manifest', return_value=read(old)):
                    with self.assertRaisesRegex(ValueError, 'current skill'):
                        replay(work)
                    for stage in (blind, collect, finish):
                        with self.subTest(stage=stage.__name__), self.assertRaisesRegex(ValueError, 'current skill'):
                            stage(work, 'replay')
                self.assertEqual(list(work.iterdir()), [])

    def test_bad_session_set(self):
        rows = read(LAB / 'replay.json')
        rows.pop('s04')
        self.rejected('replay', rows, 'Incomplete session set')
        rows['s04'] = rows['s05']
        self.rejected('replay', rows, 'Incomplete replay')

    def test_changed_order(self):
        rows = read(LAB / 'challenge.json')
        rows['x01']['position'] = 3
        self.frozen['challenge']['x01']['position'] = 3
        self.rejected('challenge', rows, 'Condition mismatch')

    def test_mismatched_prompts(self):
        rows = read(LAB / 'challenge.json')
        rows['x01']['packet'] = '0' * 64
        self.frozen['challenge']['x01']['packet'] = '0' * 64
        self.rejected('challenge', rows, 'Unpaired inputs')

    def test_same_grader(self):
        self.row['judgments'][1]['label'] = 'r1a/B'
        with self.assertRaisesRegex(ValueError, 'separate assessors'):
            resolved(self.row, 2, 'case')

    def test_swapped_label(self):
        rows = read(LAB / 'challenge.json')
        rows['x01']['judgments'][0]['label'] = rows['x02']['judgments'][0]['label']
        self.rejected('challenge', rows, 'Unexpected assessors')

    def test_bad_grades(self):
        for bad in ([True, 1], [1, 2], [1], [0.0, 1], '01'):
            for grade in self.row['judgments']:
                grade['points'] = bad
            with self.assertRaises(ValueError):
                resolved(self.row, 2, 'case')

    def test_gratuitous_resolution(self):
        self.row['resolution'] = judgment('extra', [1, 1])
        with self.assertRaisesRegex(ValueError, 'tie-breaker'):
            resolved(self.row, 2, 'case')

    def test_resolve_only_disputed_fields(self):
        second = self.row['judgments'][1]
        second.update(points=[1, 1], false_positive=True)
        with self.assertRaisesRegex(ValueError, 'tie-breaker'):
            resolved(self.row, 2, 'case')
        self.row['resolution'] = dict(judgment('third', [1, 0]), false_positive=True)
        result = resolved(self.row, 2, 'case')
        self.assertEqual(result['points'], [1, 1])
        self.assertTrue(result['false_positive'])

    def test_flags(self):
        rows = read(LAB / 'replay.json')
        row = rows['s01']
        for grade in row['judgments']:
            grade['flags'] = ['invented execution']
        self.rejected('replay', rows, 'material flag')

    def test_extra_answer_fields_cannot_replace_assignment(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            (work / 'x01').mkdir()
            save(work / 'x01/answer.json', dict(answer='text', condition='candidate'))
            with self.assertRaisesRegex(ValueError, 'Invalid response fields'):
                response(work, 'x01', 'challenge')

    def test_reject_duplicate_workflow(self):
        plan = read(CURRENT / 'plan.json')
        plan['cases']['B05']['workflow'] = plan['cases']['B06']['workflow']
        with self.assertRaisesRegex(ValueError, 'Missing workflow'):
            check_design(plan)

    def test_reject_version_drift(self):
        plan = read(CURRENT / 'plan.json')
        plan['projects']['repl']['commit'] = '0' * 40
        with self.assertRaisesRegex(ValueError, 'revision'):
            check_design(plan)

    def test_reject_partial_matrix(self):
        data = read(CURRENT / 'runtime.json')
        data['runs']['22.24.0']['firefox']['skipped'] = 1
        with self.assertRaisesRegex(ValueError, 'Incomplete firefox'):
            check_runtime(data)

    def test_reject_incomplete_manual_installation_record(self):
        for key, value in (('shells', ['sh']), ('manual', 4)):
            with self.subTest(key=key):
                data = read(CURRENT / 'runtime.json')
                data['installation'][key] = value
                with self.assertRaisesRegex(ValueError, 'Incomplete installation'):
                    check_runtime(data)

    def test_control_failure_rejects_high_score(self):
        rows = read(LAB / 'replay.json')
        for grade in rows['s01']['judgments']:
            grade['false_positive'] = True
        self.rejected('replay', rows, 'failed a control')

    def test_reject_stale_runtime(self):
        with patch('verify_validation.digest', return_value='0' * 64):
            with self.assertRaisesRegex(ValueError, 'predates'):
                recorded_sources()


if __name__ == '__main__':
    unittest.main()
