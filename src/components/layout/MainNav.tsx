import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useAuth } from '../../features/auth/AuthContext'
import { useCart } from '../../features/cart/CartContext'
import { classNames } from '../../utils/classNames'

const navItems = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: ROUTES.PRODUCTS, label: 'Products' },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.CONTACT, label: 'Contact' },
] as const

function CartIcon({ className }: { className?: string }) {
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
      <circle cx="9" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.5L20 8H7" />
    </svg>
  )
}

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

export function MainNav() {
  const navigate = useNavigate()
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const profileMenuId = useId()

  useEffect(() => {
    if (!profileOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [profileOpen])

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    const q = searchQuery.trim()
    navigate(q ? `${ROUTES.PRODUCTS}?q=${encodeURIComponent(q)}` : ROUTES.PRODUCTS)
    setMenuOpen(false)
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    classNames(
      'app-nav-link rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
      isActive
        ? 'bg-soft-green text-primary data-[active=true]:bg-soft-green'
        : 'text-text-secondary hover:bg-soft-green/60 hover:text-primary',
    )

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-end lg:gap-4">
      <button
        type="button"
        className="inline-flex items-center justify-center self-end rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-text-primary lg:hidden"
        aria-expanded={menuOpen}
        aria-controls="main-nav-panel"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      <div
        id="main-nav-panel"
        className={classNames(
          'flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-end lg:gap-4',
          menuOpen ? 'flex' : 'hidden lg:flex',
        )}
      >
        <nav className="flex flex-wrap items-center gap-1" aria-label="Main navigation">
          {navItems.map(({ to, label, ...rest }) => (
            <NavLink
              key={to}
              to={to}
              end={'end' in rest ? rest.end : false}
              className={({ isActive }) =>
                classNames(linkClass({ isActive }), isActive && 'is-active')
              }
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <form
          onSubmit={handleSearch}
          className="flex min-w-0 flex-1 items-center gap-2 lg:max-w-xs"
          role="search"
        >
          <label htmlFor="header-search" className="sr-only">
            Search products
          </label>
          <input
            id="header-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="app-header-search-input min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <Link
            to={ROUTES.CART}
            className="app-header-icon-button relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-primary transition-colors hover:bg-soft-green/60 hover:text-primary"
            aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart'}
            onClick={() => setMenuOpen(false)}
          >
            <CartIcon className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-text-primary transition-colors hover:bg-soft-green/60 hover:text-primary"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-controls={profileMenuId}
                onClick={() => setProfileOpen((open) => !open)}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-soft-green text-primary">
                  <UserIcon className="h-4 w-4" />
                </span>
                <span className="max-w-[8rem] truncate">{user.username}</span>
              </button>

              {profileOpen && (
                <div
                  id={profileMenuId}
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
                >
                  <Link
                    to={ROUTES.ORDERS}
                    role="menuitem"
                    className="block px-4 py-2.5 text-sm font-medium text-text-primary hover:bg-soft-green/60"
                    onClick={() => {
                      setProfileOpen(false)
                      setMenuOpen(false)
                    }}
                  >
                    Orders
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    className="block w-full px-4 py-2.5 text-left text-sm font-medium text-text-primary hover:bg-soft-green/60"
                    onClick={() => {
                      void logout()
                      setProfileOpen(false)
                      setMenuOpen(false)
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink
              to={ROUTES.LOGIN}
              className={({ isActive }) =>
                classNames(linkClass({ isActive }), isActive && 'is-active')
              }
              onClick={() => setMenuOpen(false)}
            >
              Login
            </NavLink>
          )}
        </div>
      </div>
    </div>
  )
}
