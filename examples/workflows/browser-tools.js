import { chromium, firefox, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export async function launch() {
  const name = process.env.BROWSER || 'chromium'
  const engine = { chromium, firefox, webkit }[name]
  if (!engine) throw new Error('Expected chromium, firefox or webkit')
  const executablePath = { chromium: process.env.CHROME_PATH, firefox: process.env.FIREFOX_PATH,
    webkit: process.env.WEBKIT_PATH }[name]
  return engine.launch({ executablePath })
}

export async function startNitro(root, overrides = {}) {
  const socket = createServer()
  socket.listen(0, '127.0.0.1')
  await once(socket, 'listening')
  const port = String(socket.address().port)
  socket.close()
  await once(socket, 'close')
  const origin = 'http://127.0.0.1:' + port
  const child = spawn(process.execPath, [path.join(root, '.output/server/index.mjs')], {
    cwd: root,
    env: { PATH: process.env.PATH, NODE_ENV: 'production', NITRO_PORT: port,
      NITRO_HOST: '127.0.0.1', NUXT_TELEMETRY_DISABLED: '1', ...overrides },
    stdio: ['ignore', 'ignore', 'inherit']
  })
  const exit = once(child, 'exit')
  async function stop() {
    if (child.exitCode === null && !child.signalCode) child.kill()
    const timer = setTimeout(() => child.kill('SIGKILL'), 4000)
    try { await exit } finally { clearTimeout(timer) }
  }
  for (let i = 0; i < 100 && child.exitCode === null; i++) {
    try {
      const response = await fetch(origin + '/favicon.ico', { signal: AbortSignal.timeout(1000) })
      await response.arrayBuffer()
      return { origin, stop }
    } catch { await pause(80) }
  }
  await stop()
  throw new Error('Nitro did not start')
}

export async function accessibility(page) {
  await page.addScriptTag({ path: fileURLToPath(import.meta.resolve('axe-core')) })
  return page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    })
    return result.violations.map(rule => [rule.id, rule.nodes.length]).sort()
  })
}
