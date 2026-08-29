import { useId } from 'react'
import { useAppearance } from '../appearance/AppearanceProvider'
import type { ThemeId } from '../appearance/types'
import { classNames } from '../../utils/classNames'

type ThemeSwitcherProps = {
  className?: string
  compact?: boolean
  variant?: 'inline' | 'menu'
}

export function ThemeSwitcher({ className, compact = false, variant = 'inline' }: ThemeSwitcherProps) {
  const { themeId, setTheme, themes } = useAppearance()
  const selectId = useId()

  if (variant === 'menu') {
    return (
      <div className={classNames('min-w-0', className)}>
        <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Theme color
        </label>
        <select
          id={selectId}
          value={themeId}
          onChange={(event) => setTheme(event.target.value as ThemeId)}
          aria-label="Select theme color"
          className="w-full rounded-lg border border-line bg-background px-2 py-2 text-sm font-medium text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          onClick={(event) => event.stopPropagation()}
        >
          {themes.map((theme) => (
            <option key={theme.id} value={theme.id}>
              {theme.label}
            </option>
          ))}
        </select>
      </div>
    )
  }

  return (
    <div className={classNames('inline-flex min-w-0 items-center gap-2', className)}>
      {!compact && (
        <label htmlFor={selectId} className="sr-only">
          Theme
        </label>
      )}
      <select
        id={selectId}
        value={themeId}
        onChange={(event) => setTheme(event.target.value as ThemeId)}
        aria-label="Select theme"
        title="Select theme"
        className={classNames(
          'max-w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-medium text-text-primary',
          'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm',
          compact ? 'min-w-[7rem]' : 'min-w-[9rem]',
        )}
      >
        {themes.map((theme) => (
          <option key={theme.id} value={theme.id}>
            {theme.label}
          </option>
        ))}
      </select>
    </div>
  )
}
