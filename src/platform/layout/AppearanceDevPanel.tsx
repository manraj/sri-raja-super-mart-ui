import { useId, useState } from 'react'
import { useAppearance } from '../appearance/AppearanceProvider'
import { CAN_CHANGE_LAYOUT } from '../appearance/constants'
import type { LayoutId } from '../appearance/types'
import { classNames } from '../../utils/classNames'
import { readStorage, writeStorage } from '../../utils/storage'

const PANEL_MINIMIZED_KEY = 'platform:appearanceDevPanelMinimized'

function loadMinimized(): boolean {
  return readStorage<boolean>(PANEL_MINIMIZED_KEY, false)
}

export function AppearanceDevPanel() {
  const selectId = useId()
  const { layoutId, setLayout, layouts, themeId } = useAppearance()
  const [minimized, setMinimized] = useState(loadMinimized)

  if (!CAN_CHANGE_LAYOUT) return null

  const toggleMinimized = () => {
    setMinimized((prev) => {
      const next = !prev
      writeStorage(PANEL_MINIMIZED_KEY, next)
      return next
    })
  }

  if (minimized) {
    return (
      <aside
        aria-label="Developer appearance controls (minimized)"
        className="fixed bottom-4 right-4 z-[100]"
      >
        <button
          type="button"
          onClick={toggleMinimized}
          className={classNames(
            'inline-flex items-center gap-2 rounded-full border border-line bg-surface/95 px-3 py-2',
            'text-xs font-semibold text-text-primary shadow-lg backdrop-blur',
            'hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          )}
          title="Maximize appearance panel"
          aria-expanded={false}
        >
          <span aria-hidden className="text-sm leading-none">
            ▢
          </span>
          <span>Layout: {layoutId}</span>
        </button>
      </aside>
    )
  }

  return (
    <aside
      aria-label="Developer appearance controls"
      className={classNames(
        'fixed bottom-4 right-4 z-[100] w-[min(100vw-2rem,18rem)] rounded-xl border border-line',
        'bg-surface/95 p-4 shadow-lg backdrop-blur',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Dev appearance
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Layout templates are only switchable on localhost.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMinimized}
          className={classNames(
            'shrink-0 rounded-lg border border-line px-2 py-1 text-xs font-semibold text-text-secondary',
            'hover:bg-soft-green/60 hover:text-primary',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          )}
          title="Minimize appearance panel"
          aria-expanded={true}
          aria-label="Minimize appearance panel"
        >
          −
        </button>
      </div>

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
