// Run only pinned upstream code and the single-line variants specified in vectors-plan.json.
// Participant responses are JSON data and never interpreted as program text.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import ts from 'typescript'

const here = dirname(fileURLToPath(import.meta.url))
const read = name => JSON.parse(readFileSync(join(here, name), 'utf8'))
const { mutations, control, witness } = read('vectors-plan.json')
const pin = read('plan.json').projects.router.commit
assert.ok(process.env.ROUTER_SOURCE, 'Set ROUTER_SOURCE to a local Vue Router clone')
const get = id => execFileSync('git', ['show', pin + ':packages/router/src/' + id + '.ts'],
  { cwd: process.env.ROUTER_SOURCE, encoding: 'utf8' })
const source = { query: get('query'), encoding: get('encoding') }
const work = mkdtempSync(join(tmpdir(), 'vq-router-'))
let run = 0

async function load(change) {
  const files = { ...source }
  if (change) {
    const [file, before, after] = change
    assert.equal(files[file].split(before).length, 2, before)
    files[file] = files[file].replace(before, after)
  }
  const suffix = ++run + '.mjs'
  for (const [file, code] of Object.entries(files)) {
    const result = ts.transpileModule(code, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 }
    }).outputText
    writeFileSync(join(work, file + suffix), result.replace("'./encoding'", "'./encoding" + suffix + "'")
      .replace("'./utils'", "'./utils.mjs'").replace("'./diagnostics'", "'./diagnostics.mjs'"))
  }
  return import(pathToFileURL(join(work, 'query' + suffix)))
}

function passes({ stringifyQuery, normalizeQuery }, sample) {
  assert.deepEqual(Object.keys(sample).sort(), ['normalized', 'raw', 'serialized'])
  const { raw, serialized, normalized } = sample
  assert.ok(raw && typeof raw === 'object' && !Array.isArray(raw) && Object.keys(raw).length <= 5)
  function decode(value) {
    assert.ok(typeof value === 'string' || value === null || Number.isSafeInteger(value))
    return value === '<undefined>' ? undefined : value
  }
  const input = Object.fromEntries(Object.entries(raw).map(([key, value]) => {
    assert.ok(key && !(key in Object.prototype))
    if (Array.isArray(value)) assert.ok(value.length <= 6)
    return [key, Array.isArray(value) ? value.map(decode) : decode(value)]
  }))
  return stringifyQuery(input) === serialized && isDeepStrictEqual(normalizeQuery(input), normalized)
}

try {
  writeFileSync(join(work, 'utils.mjs'), 'export const isArray = Array.isArray')
  writeFileSync(join(work, 'diagnostics.mjs'), 'export const diagnostics = {}')
  const baseline = await load()
  const healthy = await load(control)
  const variants = new Map()
  assert.ok(passes(baseline, witness) && passes(healthy, witness))
  for (const [name, ...edit] of mutations) {
    const variant = await load(edit)
    assert.ok(!passes(variant, witness), name)
    variants.set(name, variant)
  }
  assert.equal(variants.size, mutations.length)
  const restored = await load()
  assert.ok(passes(restored, witness))
  if (process.argv.includes('--preflight')) {
    console.log(variants.size, 'distinct mutations detected by reference input')
  } else {
    const results = {}
    for (const [id, { samples }] of Object.entries(read('vectors.json'))) {
      assert.ok(Array.isArray(samples) && samples.length >= 1 && samples.length <= 3)
      const valid = samples.map(sample => passes(baseline, sample))
      assert.deepEqual(samples.map(s => passes(healthy, s)), valid)
      assert.deepEqual(samples.map(s => passes(restored, s)), valid)
      const detected = []
      for (const [name, variant] of variants) {
        if (samples.some((s, i) => valid[i] && !passes(variant, s))) detected.push(name)
      }
      results[id] = { valid, detected }
    }
    console.log(JSON.stringify(results, null, 2))
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
