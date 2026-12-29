"""Optional Codex CLI discovery probe. Uses temporary home and project directories."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import signal

from package import ROOT


def discover(project, home):
    with subprocess.Popen(
        ['codex', 'app-server'], cwd=project, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL, text=True, env={'PATH': os.environ['PATH'],
        'HOME': str(home), 'CODEX_HOME': str(home / '.codex')},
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
        subprocess.run([sys.executable, ROOT / 'scripts/install.py', '--personal'], check=True, env=env)
        personal = discover(other, home)
        expected = home / '.agents/skills/vue-quality/SKILL.md'
        if len(personal) != 1 or Path(personal[0]['path']) != expected or not personal[0]['enabled']:
            raise RuntimeError(f'Expected one enabled personal install, got {len(personal)} matches')
        print('Codex found the project and personal copies in separate checks.')
        both = discover(project, home)
        print('Enabled copies when both scopes are installed:', sum(skill['enabled'] for skill in both))
