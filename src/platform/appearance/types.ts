export type ThemeId = 'fresh' | 'ocean' | 'sunset'

export type LayoutId = 'classic' | 'modern' | 'compact'

export type ThemeDefinition = {
  id: ThemeId
  label: string
  description: string
}

export type LayoutDefinition = {
  id: LayoutId
  label: string
  description: string
}

export type AppearanceState = {
  themeId: ThemeId
  layoutId: LayoutId
  canChangeLayout: boolean
}

export type AppearanceContextValue = AppearanceState & {
  setTheme: (themeId: ThemeId) => void
  setLayout: (layoutId: LayoutId) => void
  themes: ThemeDefinition[]
  layouts: LayoutDefinition[]
}
