import { DEFAULT_LAYOUT_ID } from '../layout/layouts'
import { DEFAULT_THEME_ID } from '../theme/themes'
import type { LayoutId, ThemeId } from './types'

export const APPEARANCE_STORAGE_KEYS = {
  theme: 'platform:theme',
  layout: 'platform:layout',
} as const

export const APPEARANCE_DATA_ATTRIBUTES = {
  theme: 'data-theme',
  layout: 'data-layout',
} as const

function readEnvTheme(): ThemeId {
  const value = import.meta.env.VITE_APP_DEFAULT_THEME?.trim()
  if (value === 'fresh' || value === 'ocean' || value === 'sunset') return value
  return DEFAULT_THEME_ID
}

function readEnvLayout(): LayoutId {
  const value = import.meta.env.VITE_APP_DEFAULT_LAYOUT?.trim()
  if (value === 'classic' || value === 'modern' || value === 'compact') return value
  return DEFAULT_LAYOUT_ID
}

export const APPEARANCE_DEFAULTS = {
  themeId: readEnvTheme(),
  layoutId: readEnvLayout(),
} as const

/** Layout selection is a developer-only control on local machines. */
export const CAN_CHANGE_LAYOUT = import.meta.env.DEV
