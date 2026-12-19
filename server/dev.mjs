import { once } from 'node:events'
import process from 'node:process'
import { createApi } from './api.mjs'

const previewMode = process.argv.includes('--preview')
const api = createApi()
api.listen(Number(process.env.FLUX_API_PORT || 43101), '127.0.0.1')
await once(api, 'listening')
process.env.FLUX_API_PORT = String(api.address().port)
const { createServer, preview } = await import('vite')
const host = '127.0.0.1'
const port = Number(process.env.FLUX_WEB_PORT || (previewMode ? 4173 : 5173))
try {
  const web = previewMode
    ? await preview({ preview: { host, port, strictPort: true } })
    : await createServer({ server: { host, port, strictPort: true } })
  if (!previewMode) await web.listen()
  web.printUrls()
  const close = async () => {
    if (previewMode) await new Promise(resolve => web.httpServer.close(resolve))
    else await web.close()
    api.close()
  }
  process.once('SIGINT', () => { void close() })
  process.once('SIGTERM', () => { void close() })
} catch (error) {
  api.close()
  throw error
}
