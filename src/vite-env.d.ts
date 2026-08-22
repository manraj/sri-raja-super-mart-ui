/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string
  readonly VITE_APP_ENV: string
  readonly VITE_APP_API_BASE_URL?: string
  readonly VITE_APP_DEFAULT_THEME?: string
  readonly VITE_APP_DEFAULT_LAYOUT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare const __APP_API_BASE_URL__: string
