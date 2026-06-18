import { APP_NAME } from '../../constants'

export function Logo() {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white"
        aria-hidden
      >
        S
      </span>
      <span className="truncate text-base font-semibold text-text-primary sm:text-lg">
        {APP_NAME}
      </span>
    </div>
  )
}
