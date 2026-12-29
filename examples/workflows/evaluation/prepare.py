"""Prepare disposable trees for pinned behavior checks. Never edit upstream checkouts."""
import json
import os
from pathlib import Path
import shutil
import subprocess

here = Path(__file__).resolve().parent
pins = json.loads((here.parent / 'projects.json').read_text())
source = Path(os.environ['VQ_PROJECTS']).resolve()
out = Path(os.environ['VQ_MATRIX']).resolve()
if out.is_relative_to(source):
    raise SystemExit('Choose a separate new VQ_MATRIX destination.')
out.mkdir()
for name in ['it-tools', 'repl']:
    src = source / name
    target = out / name
    revision = pins[name]
    if subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=src, text=True).strip() != revision:
        raise SystemExit('Unexpected revision in ' + name)
    subprocess.run(['git', 'clone', '--quiet', '--no-local', '--no-checkout', src, target], check=True)
    subprocess.run(['git', 'checkout', '--quiet', '--detach', revision], cwd=target, check=True)
    shutil.copytree(src / 'node_modules', target / 'node_modules', symlinks=True,
                    ignore=shutil.ignore_patterns('.vite', '.cache', '.vite-temp'))

it = out / 'it-tools/src'
stats = it / 'tools/text-statistics/text-statistics.vue'


def variant(origin, target, changes):
    text = origin.read_text()
    for before, after in changes:
        if text.count(before) != 1:
            raise ValueError(f'Unexpected source in {origin}: {before}')
        text = text.replace(before, after)
    origin.with_name(target).write_text(text)


variant(stats, 'WordPolicy.vue', [
    ("const text = ref('');", r"""const text = ref('');
const words = computed(() => text.value.match(/\S+/g)?.length ?? 0);"""),
    (r"text === '' ? 0 : text.split(/\s+/).length", 'words')])
variant(stats, 'MigratedStats.vue', [
    ("import { formatBytes }", "import FieldAdapter from './FieldAdapter.vue';\nimport { formatBytes }"),
    ('<c-input-text v-model:value=', '<FieldAdapter v-model=')])
shutil.copyfile(here / 'FieldAdapter.vue', stats.with_name('FieldAdapter.vue'))
model = it / 'tools/list-converter/list-converter.models.ts'
variant(model, 'Readable.ts', [('p => options.itemPrefix + p + options.itemSuffix',
                               'item => options.itemPrefix + item + options.itemSuffix')])
variant(model, 'Extracted.ts', [('function convert(', """function decorate(item: string, prefix: string, suffix: string) {
  return prefix + item + suffix;
}

function convert("""), ('options.itemPrefix + p + options.itemSuffix',
                         'decorate(p, options.itemPrefix, options.itemSuffix)')])
roman = it / 'tools/roman-numeral-converter/roman-numeral-converter.vue'
variant(roman, 'CallerFix.vue', [('String(outputNumeral)', 'String(outputNumeral.value)')])
shutil.copyfile(here / 'it.spec.ts', it / 'vq-matrix.test.ts')
print('Prepared', out)
