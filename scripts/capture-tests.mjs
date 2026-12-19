import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium, expect } from '@playwright/test'

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const command = spawnSync(npm, ['test'], {
  encoding: 'utf8', env: { ...process.env, CI: '1', NO_COLOR: '1', FORCE_COLOR: '0' },
  shell: process.platform === 'win32',
})
const log = (command.stdout || '') + (command.stderr || '')
process.stdout.write(log)
if (command.status !== 0) throw new Error('Vitest failed; screenshot will not be saved.')
const clean = log.replaceAll(process.cwd(), 'FluxTaskManager').replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '')
const html = clean.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const server = createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(`<!doctype html><html lang="uk"><meta charset="utf-8"><title>FluxTaskManager · Vitest</title>
  <style>body{background:#121826;color:#e9edf5;margin:3rem;font:18px system-ui}main{max-width:1000px;margin:auto}p{color:#a8bacf}
  pre{background:#1d2736;border:1px solid #324052;border-radius:16px;padding:2rem;font:16px/1.65 monospace;white-space:pre-wrap}</style>
  <main><h1>FluxTaskManager · Vitest</h1><p>Фактичний вивід команди <code>npm test</code></p><pre>${html}</pre></main></html>`)
})
let browser
try {
  mkdirSync('Screenshots', { recursive: true })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  browser = await chromium.launch({ executablePath: process.env.FLUX_BROWSER || undefined })
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
  await page.goto('http://127.0.0.1:' + server.address().port)
  await expect(page.locator('pre')).toContainText('passed')
  await page.screenshot({ path: 'Screenshots/Flux_Tests.png', fullPage: true })
} finally {
  await browser?.close()
  server.close()
}
