import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tasks } from './demo.mjs'

function json(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(JSON.stringify(payload))
}
export function createApi() {
  return createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://localhost')
    if (url.pathname === '/api/health' && req.method === 'GET') return json(res, 200, { ok: true })
    if (url.pathname !== '/api/tasks') return json(res, 404, { error: 'notFound' })
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      return json(res, 405, { error: 'methodNotAllowed' })
    }
    // Real educational HTTP endpoint; query parameters make loading/errors reproducible.
    const supplied = Number(url.searchParams.get('delay') ?? 300)
    const delay = Number.isFinite(supplied) ? Math.min(2500, Math.max(0, supplied)) : 300
    const timer = setTimeout(() => {
      if (url.searchParams.get('fail') === '1') return json(res, 503, { error: 'temporarilyUnavailable' })
      json(res, 200, tasks)
    }, delay)
    res.once('close', () => clearTimeout(timer))
  })
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const port = Number(process.env.FLUX_API_PORT || 43101)
  createApi().listen(port, '127.0.0.1', () => console.log('Flux API: http://127.0.0.1:' + port + '/api/tasks'))
}
