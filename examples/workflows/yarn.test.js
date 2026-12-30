import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'

const profiler = fileURLToPath(new URL('../../skills/vue-quality/scripts/profile.mjs', import.meta.url))
for (const [format, header, entry] of [
  ['Classic', '"vue@~3.5.0", "vue@^3.5.0"', 'version "3.5.26"'],
  ['Berry', '"vue@npm:~3.5.0, vue@npm:^3.5.0"', 'version: 3.5.26']
]) {
  test(format + ' honors a second quoted descriptor', t => {
    const dir = mkdtempSync(join(tmpdir(), 'vq-yarn-'))
    t.after(() => rmSync(dir, { recursive: true, force: true }))
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '^3.5.0' } }))
    writeFileSync(join(dir, 'yarn.lock'), header + ':\n  ' + entry + '\n')
    const result = JSON.parse(execFileSync(process.execPath, [profiler, dir]))
    assert.equal(result.packages.vue.locked, '3.5.26')
  })
}
