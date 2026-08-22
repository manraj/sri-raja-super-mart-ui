import type { LayoutDefinition, LayoutId } from '../appearance/types'

export const LAYOUTS: LayoutDefinition[] = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Balanced spacing with a familiar ecommerce shell.',
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Wider content area with a bold header treatment.',
  },
  {
    id: 'compact',
    label: 'Compact',
    description: 'Dense layout for smaller screens and quick browsing.',
  },
]

export const DEFAULT_LAYOUT_ID: LayoutId = 'classic'

export function isLayoutId(value: string): value is LayoutId {
  return LAYOUTS.some((layout) => layout.id === value)
}
