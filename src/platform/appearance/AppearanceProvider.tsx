import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { LAYOUTS } from '../layout/layouts'
import { THEMES } from '../theme/themes'
import {
  loadStoredLayout,
  loadStoredTheme,
  saveStoredLayout,
  saveStoredTheme,
} from './appearanceStorage'
import { applyAppearance } from './applyAppearance'
import { CAN_CHANGE_LAYOUT } from './constants'
import type { AppearanceContextValue, LayoutId, ThemeId } from './types'

const AppearanceContext = createContext<AppearanceContextValue | null>(null)

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => loadStoredTheme())
  const [layoutId, setLayoutIdState] = useState<LayoutId>(() => loadStoredLayout())

  useEffect(() => {
    applyAppearance(themeId, layoutId)
  }, [themeId, layoutId])

  const setTheme = useCallback((nextThemeId: ThemeId) => {
    setThemeIdState(nextThemeId)
    saveStoredTheme(nextThemeId)
  }, [])

  const setLayout = useCallback((nextLayoutId: LayoutId) => {
    if (!CAN_CHANGE_LAYOUT) return
    setLayoutIdState(nextLayoutId)
    saveStoredLayout(nextLayoutId)
  }, [])

  const value = useMemo<AppearanceContextValue>(
    () => ({
      themeId,
      layoutId,
      canChangeLayout: CAN_CHANGE_LAYOUT,
      setTheme,
      setLayout,
      themes: THEMES,
      layouts: LAYOUTS,
    }),
    [themeId, layoutId, setTheme, setLayout],
  )

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>
}

export function useAppearance(): AppearanceContextValue {
  const context = useContext(AppearanceContext)
  if (!context) {
    throw new Error('useAppearance must be used within AppearanceProvider')
  }
  return context
}
