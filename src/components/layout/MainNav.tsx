import { useState, type FormEvent } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { classNames } from '../../utils/classNames'

const navItems = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: ROUTES.PRODUCTS, label: 'Products' },
  { to: ROUTES.ABOUT, label: 'About' },
  { to: ROUTES.CONTACT, label: 'Contact' },
] as const

export function MainNav() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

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
        className="inline-flex items-center justify-center self-end rounded-lg border border-line px-3 py-2 text-sm font-semibold text-text-primary lg:hidden"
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
            className="app-header-search-input min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Search
          </button>
        </form>
      </div>
    </div>
  )
}
