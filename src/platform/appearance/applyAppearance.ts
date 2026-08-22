import { APPEARANCE_DATA_ATTRIBUTES } from './constants'
import type { LayoutId, ThemeId } from './types'

export function applyAppearance(themeId: ThemeId, layoutId: LayoutId): void {
  const root = document.documentElement
  root.setAttribute(APPEARANCE_DATA_ATTRIBUTES.theme, themeId)
  root.setAttribute(APPEARANCE_DATA_ATTRIBUTES.layout, layoutId)
}
