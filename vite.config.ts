import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const port = process.env.FLUX_API_PORT || '43101'
const proxy = { '/api': 'http://127.0.0.1:' + port }
export default defineConfig({ plugins: [react()], server: { proxy }, preview: { proxy } })
