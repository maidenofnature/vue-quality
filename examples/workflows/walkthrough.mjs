// Render a silent, deterministic screencast with local Playwright and FFmpeg.
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { launch } from './browser-tools.js'
import assert from 'node:assert/strict'
import { replay, spinner } from '../search/scenario.js'
import { naiveSearch, useSearch } from '../search/search.js'

const demo = []
for (const search of [naiveSearch, useSearch]) {
  demo.push([await replay(search, true), await spinner(search)])
}
const dest = fileURLToPath(new URL('../../dist/', import.meta.url))
mkdirSync(dest, { recursive: true })
const browser = await launch()
const fps = 15
const seconds = 22
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  await page.setContent(readFileSync(new URL('./walkthrough.html', import.meta.url), 'utf8'))
  const video = spawn(process.env.FFMPEG || 'ffmpeg', ['-loglevel','error','-y','-f','image2pipe',
    '-framerate', String(fps), '-vcodec','png','-i','-', '-an','-vcodec','libx264','-preset','fast',
    '-crf','17','-pix_fmt','yuv420p','-movflags','+faststart', dest+'vue-quality-walkthrough.mp4'],
  { stdio: ['pipe','ignore','inherit'] })
  const finished = once(video, 'exit')
  try {
    for (let frame=0; frame<fps*seconds; frame++) {
      const t = frame / fps
      const fits = await page.evaluate(({ t, demo }) => window.draw(t, demo), { t, demo })
      assert.ok(fits, 'Walkthrough overflow at '+t)
      const png = await page.screenshot()
      if (!video.stdin.write(png)) await once(video.stdin, 'drain')
    }
  } finally { video.stdin.end() }
  assert.equal((await finished)[0], 0)
} finally { await browser.close() }
