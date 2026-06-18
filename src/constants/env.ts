/** Vite environment variables — available at build time */
export const ENV = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Sri Raja Super Mart',
  appEnv: import.meta.env.VITE_APP_ENV ?? 'development',
  isProduction: import.meta.env.PROD,
} as const
