import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'

const profiler = fileURLToPath(new URL('../../skills/vue-quality/scripts/profile.mjs', import.meta.url))
function workspace(t) {
  const root = mkdtempSync(join(tmpdir(), 'vq-workspace-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  function put(file, content) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), typeof content === 'string' ? content : JSON.stringify(content))
  }
  put('package.json', { workspaces: ['apps/*'] })
  put('apps/a/package.json', { dependencies: { vue: '^3.3.0' } })
  put('apps/b/package.json', { dependencies: { vue: '^3.5.0' } })
  put('node_modules/vue/package.json', { version: '3.3.13' })
  put('apps/b/node_modules/vue/package.json', { version: '3.5.26' })
  return { put, profile: id => JSON.parse(execFileSync(process.execPath, [profiler, join(root, 'apps', id)])) }
}
for (const [file, lock] of [
  ['package-lock.json', { packages: {
    'node_modules/vue': { version: '3.3.13' },
    'apps/b/node_modules/vue': { version: '3.5.26' }
  } }],
  ['pnpm-lock.yaml', `lockfileVersion: '9.0'
importers:
  apps/a:
    dependencies:
      vue:
        specifier: ^3.3.0
        version: 3.3.13(typescript@5.4.0)
  'apps/b':
    dependencies:
      vue: 3.5.26
packages:
  vue@3.6.1:
    version: 3.6.1`],
  ['yarn.lock', 'vue@^3.3.0, vue@~3.3.0:\n  version "3.3.13"\n"vue@^3.5.0":\n  version "3.5.26"'],
  ['yarn.lock', '"vue@npm:^3.3.0":\n  version: 3.3.13\n"vue@npm:^3.5.0":\n  version: 3.5.26']
]) {
  test('workspace resolution | ' + file + (String(lock).includes('npm:') ? ' modern' : ''), t => {
    const { put, profile } = workspace(t)
    put(file, lock)
    const a = profile('a'), b = profile('b')
    assert.equal(a.importer, 'apps/a')
    assert.equal(a.packages.vue.locked, '3.3.13')
    assert.equal(a.packages.vue.status, 'match')
    assert.equal(b.packages.vue.locked, '3.5.26')
    assert.equal(b.packages.vue.status, 'match')
    put('node_modules/vue/package.json', { version: '3.3.12' })
    assert.deepEqual(profile('a').mismatches, ['vue'])
    assert.deepEqual(profile('b').mismatches, [])
  })
}
test('conflicting locks, absent installs and ambiguous Yarn entries are unknown', t => {
  const { put, profile } = workspace(t)
  put('apps/c/package.json', { dependencies: { pinia: '^3.0.0' } })
  put('yarn.lock', 'vue@^3.3.0:\n  version "3.3.12"\nvue@^3.3.0:\n  version "3.3.13"')
  assert.deepEqual(profile('a').unknown, ['vue'])
  assert.ok(profile('c').unknown.includes('pinia'))
  put('package-lock.json', { packages: { 'node_modules/vue': { version: '3.3.13' } } })
  assert.equal(profile('a').packages.vue.status, 'unknown')
})

test('a lock match is independent of the declared range and compiler resolution', t => {
  const { put, profile } = workspace(t)
  put('apps/a/package.json', { dependencies: { vue: '^3.5.0' } })
  put('package-lock.json', { packages: { 'node_modules/vue': { version: '3.3.13' } } })
  put('node_modules/@vue/compiler-sfc/package.json', { version: '3.2.47' })
  put('node_modules/vue/node_modules/@vue/compiler-sfc/package.json', { version: '3.3.13' })
  const { packages, compilerFromVue } = profile('a')
  assert.equal(packages.vue.status, 'match')
  assert.equal(packages.vue.declared.dependencies, '^3.5.0')
  assert.equal(packages.vue.installed, '3.3.13')
  assert.equal(packages['@vue/compiler-sfc'].installed, '3.2.47')
  assert.equal(compilerFromVue, '3.3.13')
})

test('identity | an npm alias is unresolved even when both versions agree', t => {
  const { put, profile } = workspace(t)
  put('apps/a/package.json', { dependencies: { vue: 'npm:@vue/compat@3.3.13' } })
  put('node_modules/vue/package.json', { name: '@vue/compat', version: '3.3.13' })
  put('package-lock.json', { packages: { 'node_modules/vue': { name: '@vue/compat', version: '3.3.13' } } })
  const vue = profile('a').packages.vue
  assert.equal(vue.installedName, '@vue/compat')
  assert.equal(vue.lockedName, '@vue/compat')
  assert.equal(vue.alias, true)
  assert.equal(vue.status, 'unknown')
})

test('identity | hoisted package with unexpected manifest cannot be a match', t => {
  const { put, profile } = workspace(t)
  put('package-lock.json', { packages: { 'node_modules/vue': { version: '3.3.13' } } })
  put('node_modules/vue/package.json', { name: '@vue/compat', version: '3.3.13' })
  assert.equal(profile('a').packages.vue.status, 'unknown')
  put('node_modules/vue/package.json', { name: 'vue', version: '3.3.13' })
  assert.equal(profile('a').packages.vue.status, 'match')
})
