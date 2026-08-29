/** Injected at build time by vite.config.ts */
declare const __APP_API_BASE_URL__: string

/** Vite environment variables — available at build time */
export const ENV = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Sri Raja Super Mart',
  appEnv: import.meta.env.VITE_APP_ENV ?? 'development',
  /**
   * Orchestration public API base (cookie session).
   * Development: http://localhost:8500/app-api (see .env.development).
   * Production: /app-api on the current host (see .env.production).
   */
  appApiBaseUrl: typeof __APP_API_BASE_URL__ !== 'undefined' ? __APP_API_BASE_URL__ : '/app-api',
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
} as const
