import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => {
  const { HANA_PREVIEW_HOST: host } = loadEnv(mode, process.cwd(), 'HANA_')
  return {
    base: './',
    server: host ? { allowedHosts: [host] } : {},
    plugins: [react()],
    build: { chunkSizeWarningLimit: 950 },
  }
})
