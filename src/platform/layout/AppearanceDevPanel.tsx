import { useId } from 'react'
import { useAppearance } from '../appearance/AppearanceProvider'
import { CAN_CHANGE_LAYOUT } from '../appearance/constants'
import type { LayoutId } from '../appearance/types'
import { classNames } from '../../utils/classNames'

export function AppearanceDevPanel() {
  const selectId = useId()
  const { layoutId, setLayout, layouts, themeId } = useAppearance()

  if (!CAN_CHANGE_LAYOUT) return null

  return (
    <aside
      aria-label="Developer appearance controls"
      className={classNames(
        'fixed bottom-4 right-4 z-[100] w-[min(100vw-2rem,18rem)] rounded-xl border border-line',
        'bg-surface/95 p-4 shadow-lg backdrop-blur',
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
        Dev appearance
      </p>
      <p className="mt-1 text-xs text-text-secondary">
        Layout templates are only switchable on localhost.
      </p>

      <div className="mt-3">
        <label htmlFor={selectId} className="mb-1 block text-xs font-medium text-text-primary">
          Layout template
        </label>
        <select
          id={selectId}
          value={layoutId}
          onChange={(event) => setLayout(event.target.value as LayoutId)}
          className={classNames(
            'w-full rounded-lg border border-line bg-surface px-2 py-2 text-sm text-text-primary',
            'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20',
          )}
        >
          {layouts.map((layout) => (
            <option key={layout.id} value={layout.id}>
              {layout.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Active theme: <span className="font-medium text-text-primary">{themeId}</span>
        </p>
      </div>
    </aside>
  )
}
