// Read static metadata only. Never load workspace code or package manager plugins.
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const root = path.resolve(process.argv[2] || '.')
const exists = fs.existsSync
const read = file => exists(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null
const pkg = read(path.join(root, 'package.json'))
if (!pkg) {
  console.error('Choose a directory with a package.json.')
  process.exit(1)
}
const candidates = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb']
const locksAt = dir => candidates.filter(name => exists(path.join(dir, name)))
let base = root
for (let dir = root; ; dir = path.dirname(dir)) {
  const manifest = read(path.join(dir, 'package.json'))
  if (locksAt(dir).length || manifest?.workspaces || exists(path.join(dir, 'pnpm-workspace.yaml'))) {
    base = dir
    break
  }
  if (exists(path.join(dir, '.git')) || dir === path.dirname(dir)) break
}
const lockfiles = locksAt(base)
const importer = path.relative(base, root).split(path.sep).join('/') || '.'
const lock = lockfiles.length === 1 ? lockfiles[0] : null
const source = name => lock === name ? fs.readFileSync(path.join(base, name), 'utf8') : ''
const npm = lock === 'package-lock.json' ? read(path.join(base, lock)) : null
const unquote = text => text.trim().replace(/^(['"])(.*)\1$/, '$2')
const exact = text => /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(text) ? text : null
const pnpm = new Map(), yarn = new Map()
function add(map, key, version) {
  if (!map.has(key)) map.set(key, new Set())
  map.get(key).add(version)
}
// Recognize scalar direct entries and specifier/version mappings for one importer.
// Unsupported YAML, links, aliases and ambiguous resolutions stay unknown.
let section = '', workspace = '', group = '', dependency = ''
for (const line of source('pnpm-lock.yaml').split(/\r?\n/)) {
  if (!line.trim() || line.trimStart().startsWith('#')) continue
  const match = /^( *)(.+?):(?: +(.*))?$/.exec(line)
  if (!match) continue
  const indent = match[1].length
  const key = unquote(match[2]), value = unquote(match[3] || '')
  if (indent === 0) { section = key; workspace = ''; group = '' }
  if (section !== 'importers') continue
  if (indent === 2) { workspace = key; group = '' }
  if (workspace !== importer) continue
  if (indent === 4) { group = key; dependency = '' }
  if (!['dependencies', 'devDependencies', 'optionalDependencies'].includes(group)) continue
  if (indent === 6) dependency = key
  if ((indent === 6 && value) || (indent === 8 && key === 'version' && dependency)) {
    add(pnpm, dependency, exact(value.split('(')[0]))
  }
}
let descriptors = []
for (const line of source('yarn.lock').split(/\r?\n/)) {
  if (/^\S/.test(line)) {
    // Berry quotes the entire descriptor list. Classic can quote each entry separately.
    const raw = line.slice(0, -1)
    const group = /^(?:"[^"]*"|'[^']*')$/.test(raw) ? unquote(raw) : raw
    descriptors = line.endsWith(':') ? group.split(/, +/).map(unquote) : []
  }
  const version = /^  version:? +(.+)$/.exec(line)
  if (version) for (const key of descriptors) add(yarn, key, exact(unquote(version[1])))
}
const dirs = []
for (let dir = root; ; dir = path.dirname(dir)) {
  dirs.push(dir)
  if (dir === base) break
}
function lockedVersion(name, declared) {
  if (npm) {
    for (const dir of dirs) {
      const key = path.relative(base, path.join(dir, 'node_modules', name)).split(path.sep).join('/')
      const entry = npm.packages?.[key]
      if (entry) return exact(entry.version)
    }
    return base === root ? exact(npm.dependencies?.[name]?.version) : null
  }
  const versions = new Set(pnpm.get(name))
  for (const range of Object.values(declared)) {
    for (const key of [name + '@' + range, name + '@npm:' + range]) {
      for (const version of yarn.get(key) || []) versions.add(version)
    }
  }
  return versions.size === 1 ? [...versions][0] : null
}
const packages = {}
let vueManifest
for (const name of ['vue', '@vue/compiler-sfc', '@vitejs/plugin-vue', 'nuxt',
  'vue-router', 'pinia', 'vite', 'vue-tsc', 'typescript', '@vue/test-utils', 'vitest', 'playwright', '@playwright/test']) {
  const declared = {}
  for (const section of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    const range = pkg[section]?.[name]
    if (range) declared[section] = range
  }
  const locked = lockedVersion(name, declared)
  const manifest = dirs.map(dir => path.join(dir, 'node_modules', name, 'package.json')).find(exists)
  if (name === 'vue') vueManifest = manifest
  const metadata = manifest && read(manifest)
  const installed = metadata?.version ?? null
  const installedName = metadata?.name ?? null
  const lockedName = npm && dirs.map(dir => {
    const key = path.relative(base, path.join(dir, 'node_modules', name)).split(path.sep).join('/')
    return npm.packages?.[key]
  }).find(Boolean)?.name || null
  const alias = Object.values(declared).some(range => range.startsWith('npm:') && !range.startsWith('npm:' + name + '@'))
    || [installedName, lockedName].some(identity => identity && identity !== name)
  if (Object.keys(declared).length || locked || installed || name === 'vue') {
    const status = alias || !locked || !installed ? 'unknown' : locked === installed ? 'match' : 'mismatch'
    packages[name] = { declared, locked, installed, installedName, lockedName, alias, status,
      location: manifest ? path.relative(base, manifest) : null }
  }
}
let compilerFromVue = null
if (vueManifest) {
  try {
    const fromVue = createRequire(fs.realpathSync(vueManifest))
    compilerFromVue = read(fromVue.resolve('@vue/compiler-sfc/package.json')).version
  } catch (error) {
    if (!['MODULE_NOT_FOUND', 'ERR_PACKAGE_PATH_NOT_EXPORTED'].includes(error.code)) throw error
  }
}
const byStatus = status => Object.keys(packages).filter(name => packages[name].status === status)
console.log(JSON.stringify({ importer, lockfiles, packages, compilerFromVue, nodeEngine: pkg.engines?.node ?? null,
  mismatches: byStatus('mismatch'), unknown: byStatus('unknown') }, null, 2))
