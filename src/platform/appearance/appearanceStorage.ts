import { isLayoutId } from '../layout/layouts'
import { isThemeId } from '../theme/themes'
import { APPEARANCE_DEFAULTS, APPEARANCE_STORAGE_KEYS, CAN_CHANGE_LAYOUT } from './constants'
import type { LayoutId, ThemeId } from './types'
import { readStorage, writeStorage } from '../../utils/storage'

export function loadStoredTheme(): ThemeId {
  const stored = readStorage<string | null>(APPEARANCE_STORAGE_KEYS.theme, null)
  if (stored && isThemeId(stored)) return stored
  return APPEARANCE_DEFAULTS.themeId
}

export function saveStoredTheme(themeId: ThemeId): void {
  writeStorage(APPEARANCE_STORAGE_KEYS.theme, themeId)
}

export function loadStoredLayout(): LayoutId {
  if (!CAN_CHANGE_LAYOUT) return APPEARANCE_DEFAULTS.layoutId

  const stored = readStorage<string | null>(APPEARANCE_STORAGE_KEYS.layout, null)
  if (stored && isLayoutId(stored)) return stored
  return APPEARANCE_DEFAULTS.layoutId
}

export function saveStoredLayout(layoutId: LayoutId): void {
  if (!CAN_CHANGE_LAYOUT) return
  writeStorage(APPEARANCE_STORAGE_KEYS.layout, layoutId)
}
