"""Test when the automatic deployment acts, retries, stops and cleans up, without Docker or production."""
import importlib.util
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('homepage_auto_deploy', ROOT / 'auto_deploy.py')
auto = importlib.util.module_from_spec(spec)
spec.loader.exec_module(auto)

NEW = 'sha256:' + 'b' * 64
IMAGE = {'Id': NEW, 'Config': {'Labels': {'org.opencontainers.image.revision': 'c' * 40}}}


class AutoDeployTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix='homepage-auto-deploy-')
        self.addCleanup(temporary.cleanup)
        self.mark = Path(temporary.name) / 'failed-image'
        self.current = {'Image': 'sha256:' + 'a' * 64, 'Name': '/homepage'}
        self.modes = []
        self.results = {'--check': True, '--apply': True}

        def deploy(image_id, release, mode):
            self.assertEqual((image_id, release), (NEW, 'main-' + 'c' * 12))
            self.modes.append(mode)
            return self.results[mode]

        for name, value in {'STATE': self.mark.parent, 'pull': lambda: None, 'log': lambda message: None,
                            'inspect_one': lambda kind, name: IMAGE, 'running_frontend': lambda: self.current,
                            'run_deploy': deploy, 'clean_up': lambda current: self.modes.append('clean')}.items():
            patcher = patch.object(auto, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)

    def test_new_image_is_deployed_once_then_cleaned(self):
        """새 이미지는 사전 검사, 교체, 정리 순서로 처리한다."""
        auto.run()
        self.assertEqual(self.modes, ['--check', '--apply', 'clean'])
        self.assertFalse(self.mark.exists())

    def test_running_image_is_left_alone(self):
        """이미 실행 중인 이미지면 아무것도 하지 않는다."""
        self.current['Image'] = NEW
        auto.run()
        self.assertEqual(self.modes, [])

    def test_failed_image_is_not_retried(self):
        """교체에 실패한 이미지는 다음 실행에서 건너뛴다."""
        self.results['--apply'] = False
        with self.assertRaises(RuntimeError):
            auto.run()
        auto.run()
        self.assertEqual(self.modes, ['--check', '--apply'])

    def test_refused_check_is_retried(self):
        """사전 검사 거부는 사이트를 바꾸지 않았으므로 다음에 다시 시도한다."""
        self.results['--check'] = False
        for _ in range(2):
            with self.assertRaises(RuntimeError):
                auto.run()
        self.assertEqual(self.modes, ['--check', '--check'])
        self.assertFalse(self.mark.exists())


class CleanUpTests(unittest.TestCase):
    def test_only_older_automatic_backups_are_removed(self):
        """가장 최근 백업은 남기고, 이름이 다른 컨테이너는 건드리지 않는다."""
        containers = {
            'new': {'Id': 'new', 'Name': '/homepage-backup-2', 'Image': 'i2', 'State': {'FinishedAt': '2026-12-02'}},
            'old': {'Id': 'old', 'Name': '/homepage-backup-1', 'Image': 'i1', 'State': {'FinishedAt': '2026-12-01'}},
            'other': {'Id': 'other', 'Name': '/something-else', 'Image': 'i0', 'State': {'FinishedAt': '2026-11-01'}},
        }
        removed = []

        def docker(*args, timeout=60):
            if args[0] == 'ps':
                self.assertIn('label=' + auto.BUILD_LABEL, args)
                return '\n'.join(containers)
            if args[0] == 'images':
                self.assertIn('label=' + auto.BUILD_LABEL, args)
                return 'i3\ni2\ni1'
            removed.append(args[-1])
            return ''

        with patch.object(auto, 'docker', docker), patch.object(auto, 'inspect_one', lambda kind, name: containers[name]):
            auto.clean_up({'Name': '/homepage', 'Image': 'i3'})
        self.assertEqual(removed, ['old', 'i1'])


if __name__ == '__main__':
    unittest.main()
