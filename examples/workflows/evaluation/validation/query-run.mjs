// Opt-in check against pinned source only. Inspect the spec and source before running.
import { readFileSync, writeFileSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

const here = dirname(fileURLToPath(import.meta.url))
const plan = JSON.parse(readFileSync(join(here, 'plan.json'), 'utf8'))
const root = resolve(here, '../..')
const git = (file) => execFileSync('git', ['show',
  plan.projects.router.commit + ':packages/router/src/' + file], {
  cwd: process.env.ROUTER_SOURCE, encoding: 'utf8'
})
assert.ok(process.env.ROUTER_SOURCE, 'Point ROUTER_SOURCE at the Vue Router checkout.')
const src = git('query.ts')
const encoder = git('encoding.ts')
const work = mkdtempSync(join(root, 'query-trial-'))
function run(name, text, failure = false) {
  writeFileSync(join(work, 'query.ts'), text)
  const result = spawnSync(join(root, 'node_modules/.bin/vitest'),
    ['run', 'query.spec.ts', '--maxWorkers=1', '--minWorkers=1'], {
      cwd: work, timeout: 60000, encoding: 'utf8', env: { PATH: process.env.PATH, NO_COLOR: '1' }
    })
  if (result.error) throw result.error
  const log = result.stdout + result.stderr
  assert.equal(result.status, failure ? 1 : 0, log.slice(-900))
  if (failure) assert.match(log, /AssertionError: expected/)
  else assert.match(log, /Tests\s+\d+ passed/)
  console.log(name, failure ? 'detected' : 'passed', log.match(/Tests\s+([^\n]+)/)?.[1])
}
try {
  copyFileSync(join(here, 'query.spec.ts.txt'), join(work, 'query.spec.ts'))
  writeFileSync(join(work, 'encoding.ts'), encoder)
  writeFileSync(join(work, 'utils.ts'), 'export const isArray = Array.isArray')
  writeFileSync(join(work, 'diagnostics.ts'), 'export const diagnostics = {}')
  run('Upstream', src)
  for (const [label, before, after] of [
    ['Drop zero', "if (value != null) search", "if (value != null && value !== 0) search"],
    ['Lose plus distinction', "searchParams[i].replace(PLUS_RE, ' ')", 'searchParams[i]'],
    ['Reverse duplicate keys', 'LocationQueryValue[]).push(value)', 'LocationQueryValue[]).unshift(value)']
  ]) {
    assert.equal(src.split(before).length, 2)
    run(label, src.replace(before, after), true)
  }
  run('Restored', src)
} finally {
  rmSync(work, { recursive: true, force: true })
}
