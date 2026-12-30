// Compile the examples in the actual distributed guides. No external project input.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('.', import.meta.url))
const work = mkdtempSync(join(root, 'guide-trial-'))
function example(doc, language, names) {
  const text = readFileSync(join(root, '../../skills/vue-quality/references', doc + '.md'), 'utf8')
  const blocks = [...text.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)].filter(m => m[1] === language)
  assert.equal(blocks.length, names.length, doc)
  names.forEach((name, i) => writeFileSync(join(work, name), blocks[i][2]))
}
function run(command, args, expected) {
  const exec = join(root, 'node_modules/.bin', command)
  const result = spawnSync(exec, args, { cwd: work, encoding: 'utf8', timeout: 90000 })
  const log = result.stdout + result.stderr
  if (result.error) throw result.error
  if (expected) {
    assert.notEqual(result.status, 0, 'Expected negative control to fail')
    assert.match(log, expected)
    console.log('Expected failure detected', expected)
  } else {
    assert.equal(result.status, 0, log)
    console.log(command, 'passed', log.match(/Tests\s+(\d+ passed)/)?.[1] ?? '')
  }
}
try {
  example('everyday/contracts', 'vue', ['AmountField.vue', 'Parent.vue'])
  example('everyday/patterns', 'ts', ['lookup.ts', 'directive.ts', 'currency.ts'])
  example('everyday/patterns', 'vue', ['Boundary.vue'])
  example('readable/sfc', 'vue', ['Before.vue', 'After.vue'])
  example('refactor/extract', 'ts', ['quote.ts', 'useQuote.ts', 'legacy.ts'])
  example('migrate/bridge', 'vue', ['OldField.vue', 'NewField.vue', 'Adapter.vue'])
  example('test/mounted', 'ts', ['field.spec.ts'])
  copyFileSync(join(root, 'guide-cases.ts'), join(work, 'contracts.spec.ts'))
  copyFileSync(join(root, 'advanced-cases.ts'), join(work, 'advanced.spec.ts'))
  writeFileSync(join(work, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { strict: true, noEmit: true, module: 'ESNext', moduleResolution: 'Bundler',
      target: 'ES2022', skipLibCheck: true },
    include: ['*.ts', '*.vue'], exclude: ['OldField.vue', 'NewField.vue', 'Adapter.vue', 'contracts.spec.ts']
  }))
  const check = () => run('vue-tsc', ['--noEmit'])
  check()
  const wrong = join(work, 'Wrong.vue')
  writeFileSync(wrong, '<script setup lang="ts">import AmountField from "./AmountField.vue"</script>\n<template><AmountField amount="wrong" /></template>')
  run('vue-tsc', ['--noEmit'], /Wrong.vue.*error TS2322/)
  rmSync(wrong)
  writeFileSync(join(work, 'vite.config.mjs'), "import vue from '@vitejs/plugin-vue'\nexport default { plugins: [vue()] }")
  const args = ['run', '--environment', 'jsdom', '--maxWorkers=1', '--minWorkers=1']
  run('vitest', args)
  const file = join(work, 'AmountField.vue')
  const code = readFileSync(file, 'utf8')
  const emit = "emit('update:amount', value)"
  writeFileSync(file, code.replace(emit, '{ ' + emit + '; ' + emit + ' }'))
  run('vitest', [...args, 'field.spec.ts'], /AssertionError: expected/)
  writeFileSync(file, code)
  run('vitest', [...args, 'field.spec.ts'])
} finally {
  rmSync(work, { recursive: true, force: true })
}
