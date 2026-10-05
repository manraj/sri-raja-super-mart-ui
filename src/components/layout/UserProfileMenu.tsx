import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useOptionalAccessScopeSwitcher } from '../../features/accessScope/AccessScopeSwitcherContext'
import { hasAdminRole } from '../../features/accessScope/accessScopeUtils'
import { useAuth } from '../../features/auth/AuthContext'
import { ThemeSwitcher } from '../../platform/theme/ThemeSwitcher'
import { classNames } from '../../utils/classNames'

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </svg>
  )
}

function ChevronIcon({ className, open }: { className?: string; open: boolean }) {
  return (
    <svg
      className={classNames(className, 'transition-transform', open && 'rotate-180')}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

type UserProfileMenuProps = {
  className?: string
}

export function UserProfileMenu({ className }: UserProfileMenuProps) {
  const { user, logout } = useAuth()
  const scopeSwitcher = useOptionalAccessScopeSwitcher()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const displayLabel = user?.displayName?.trim() || user?.username || 'Account'

  return (
    <div className={classNames('relative', className)} ref={menuRef}>
      <button
        type="button"
        className="inline-flex max-w-[12rem] items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-text-primary transition-colors hover:bg-soft-green/60 hover:text-primary"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={user ? `Account menu for ${displayLabel}` : 'Account menu'}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft-green text-primary">
          <UserIcon className="h-4 w-4" />
        </span>
        <span className="hidden max-w-[8rem] truncate sm:inline">{displayLabel}</span>
        <ChevronIcon className="hidden h-4 w-4 shrink-0 text-text-secondary sm:block" open={open} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg"
        >
          {user && (
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-sm font-semibold text-text-primary">{displayLabel}</p>
              {user.email && (
                <p className="mt-0.5 truncate text-xs text-text-secondary">{user.email}</p>
              )}
            </div>
          )}

          {scopeSwitcher && hasAdminRole(user) && (
            <button
              type="button"
              role="menuitem"
              className="block w-full px-4 py-2.5 text-left text-sm font-medium text-text-primary transition-colors hover:bg-soft-green/60"
              onClick={() => {
                setOpen(false)
                scopeSwitcher.openSwitcher()
              }}
            >
              Switch access level
            </button>
          )}

          {user && (
            <Link
              to={ROUTES.ORDERS}
              role="menuitem"
              className="block px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-soft-green/60"
              onClick={() => setOpen(false)}
            >
              Orders
            </Link>
          )}

          <div className="border-t border-line px-4 py-3" role="none">
            <ThemeSwitcher variant="menu" />
          </div>

          {user ? (
            <button
              type="button"
              role="menuitem"
              className="block w-full border-t border-line px-4 py-2.5 text-left text-sm font-medium text-text-primary transition-colors hover:bg-soft-green/60"
              onClick={() => {
                void logout()
                setOpen(false)
              }}
            >
              Logout
            </button>
          ) : (
            <NavLink
              to={ROUTES.LOGIN}
              role="menuitem"
              className="block border-t border-line px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-soft-green/60"
              onClick={() => setOpen(false)}
            >
              Login
            </NavLink>
          )}
        </div>
      )}
    </div>
  )
}
