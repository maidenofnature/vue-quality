"""Optional Codex CLI discovery probe. Uses temporary home and project directories."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import signal
import shutil

from package import ROOT


def discover(project, home, codex_home=None):
    with subprocess.Popen(
        ['codex', 'app-server'], cwd=project, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL, text=True, env={'PATH': os.environ['PATH'],
        'HOME': str(home), 'CODEX_HOME': str(codex_home or home / '.codex')},
    ) as server:
        def send(message):
            print(json.dumps({'jsonrpc': '2.0', **message}), file=server.stdin, flush=True)

        def reply(seq):
            for line in server.stdout:
                msg = json.loads(line)
                if msg.get('id') == seq:
                    if 'error' in msg:
                        raise RuntimeError(f'Codex rejected request {seq}')
                    return msg['result']
            raise RuntimeError('Codex stopped before responding')

        try:
            send({'id': 1, 'method': 'initialize', 'params': {
                'clientInfo': {'name': 'vue_quality_local_test', 'version': '1.0.0'}}})
            reply(1)
            send({'method': 'initialized'})
            send({'id': 2, 'method': 'skills/list', 'params': {
                'cwds': [str(project)], 'forceReload': True}})
            data = reply(2)['data']
            return [skill for row in data for skill in row['skills']
                    if skill['name'] == 'vue-quality']
        finally:
            server.terminate()
            try:
                server.wait(timeout=5)
            except subprocess.TimeoutExpired:
                server.kill()


def timeout(*_):
    raise TimeoutError('No discovery response in 30 seconds')


if __name__ == '__main__':
    signal.signal(signal.SIGALRM, timeout)
    signal.alarm(30)
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp).resolve()
        project, home = base / 'project', base / 'home'
        project.mkdir()
        (home / '.codex').mkdir(parents=True)
        env = {**os.environ, 'HOME': str(home), 'CODEX_HOME': str(home / '.codex')}
        subprocess.run(['git', 'init', '--quiet', str(project)], check=True)
        subprocess.run([sys.executable, ROOT / 'scripts/install.py', project], check=True, env=env)
        matched = discover(project, home)
        expected = project / '.agents/skills/vue-quality/SKILL.md'
        if len(matched) != 1 or Path(matched[0]['path']) != expected or not matched[0]['enabled']:
            raise RuntimeError(f'Expected one enabled project install, got {len(matched)} matches')
        # Reuse the isolated home with a different project that has no local install.
        other = base / 'other'
        subprocess.run(['git', 'init', '--quiet', str(other)], check=True)
        subprocess.run([sys.executable, ROOT / 'scripts/install.py', '--personal'], check=True, env=env, cwd=other)
        personal = discover(other, home)
        expected = home / '.agents/skills/vue-quality/SKILL.md'
        if len(personal) != 1 or Path(personal[0]['path']) != expected or not personal[0]['enabled']:
            raise RuntimeError(f'Expected one enabled personal install, got {len(personal)} matches')
        print('Codex found the project and personal copies in separate checks.')
        both = discover(project, home)
        if sum(skill['enabled'] for skill in both) != 2:
            raise RuntimeError('Expected Codex to list both deliberately installed copies')
        print('Two enabled copies when deliberately mixing scopes')

        # Use another home so the default .agents directory cannot satisfy this probe.
        home = base / 'isolated'
        custom = base / 'other-codex'
        legacy = home / '.codex/skills/vue-quality'
        custom.mkdir()
        shutil.copytree(ROOT / 'skills/vue-quality', legacy)
        env.update(HOME=str(home), CODEX_HOME=str(custom))

        def install(*flags, expected=0):
            result = subprocess.run([sys.executable, ROOT / 'scripts/install.py', *flags],
                                    env=env, cwd=other, capture_output=True, text=True)
            if result.returncode != expected:
                raise RuntimeError(result.stdout + result.stderr)

        def expect(paths):
            actual = sorted(Path(row['path']).resolve() for row in discover(other, home, custom)
                            if row['enabled'])
            if actual != sorted(folder / 'SKILL.md' for folder in paths):
                raise RuntimeError(f'Codex discovery mismatch: {actual}')

        active = custom / 'skills/vue-quality'
        expect([])
        install('--personal', '--check', expected=1)
        install('--personal', '--for-project', other)
        expect([active])
        install('--personal', '--check')
        install(other, '--doctor')
        install(other, '--check', expected=1)
        install('--personal', '--uninstall', '--backup', base / 'uninstalled')
        expect([])
        install('--personal', '--restore', base / 'uninstalled')
        expect([active])
        install('--personal', '--uninstall', '--backup', base / 'retired')
        expect([])
        install(other)
        install('--personal', '--for-project', other, expected=2)
        expect([other / '.agents/skills/vue-quality'])
        print('Custom home, inactive legacy copy, scope checks, uninstall, restore and conflicts verified')

        # Existing project .codex entries remain visible in nested packages.
        nested = other / 'packages/web'
        nested.mkdir(parents=True)
        local = other / '.codex/skills/vue-quality'
        local.parent.mkdir(parents=True)
        (other / '.agents/skills/vue-quality').rename(local)
        install(nested, '--doctor')
        install(nested, '--check', expected=1)
        shared = home / '.agents/skills/vue-quality'
        shutil.copytree(ROOT / 'skills/vue-quality', shared)
        install(nested, '--doctor', expected=2)
        paths = {Path(row['path']).resolve() for row in discover(nested, home, custom)
                 if row['enabled']}
        if paths != {local / 'SKILL.md', shared / 'SKILL.md'}:
            raise RuntimeError(f'Unexpected nested project discovery: {paths}')
        print('Nested project and shared personal copy visible under custom CODEX_HOME')
