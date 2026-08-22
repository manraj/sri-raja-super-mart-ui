import type { ThemeDefinition, ThemeId } from '../appearance/types'

export const THEMES: ThemeDefinition[] = [
  {
    id: 'fresh',
    label: 'Fresh Green',
    description: 'Natural greens suited for grocery and fresh produce.',
  },
  {
    id: 'ocean',
    label: 'Ocean Blue',
    description: 'Cool blues for a calm, trustworthy storefront.',
  },
  {
    id: 'sunset',
    label: 'Warm Sunset',
    description: 'Warm tones for promotions and lifestyle retail.',
  },
]

export const DEFAULT_THEME_ID: ThemeId = 'fresh'

export function isThemeId(value: string): value is ThemeId {
  return THEMES.some((theme) => theme.id === value)
}
