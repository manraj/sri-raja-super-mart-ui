import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Same-origin path; Firebase Hosting (prod) forwards to orchestration. */
const DEFAULT_APP_API_BASE_URL = '/app-api'
const LOCAL_ORCHESTRATION_ORIGIN = 'http://localhost:8500'
const LOCAL_APP_API_BASE_URL = `${LOCAL_ORCHESTRATION_ORIGIN}${DEFAULT_APP_API_BASE_URL}`

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appApiBaseUrl =
    env.VITE_APP_API_BASE_URL?.trim() ||
    (mode === 'development' ? LOCAL_APP_API_BASE_URL : DEFAULT_APP_API_BASE_URL)

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/app-api': {
          target: LOCAL_ORCHESTRATION_ORIGIN,
          changeOrigin: true,
        },
      },
    },
    define: {
      __APP_API_BASE_URL__: JSON.stringify(appApiBaseUrl),
    },
  }
})
