import { useId } from 'react'
import { useAppearance } from '../appearance/AppearanceProvider'
import type { ThemeId } from '../appearance/types'
import { classNames } from '../../utils/classNames'

type ThemeSwitcherProps = {
  className?: string
  compact?: boolean
}

export function ThemeSwitcher({ className, compact = false }: ThemeSwitcherProps) {
  const { themeId, setTheme, themes } = useAppearance()
  const selectId = useId()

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
