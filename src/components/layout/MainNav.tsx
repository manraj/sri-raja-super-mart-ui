import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useCart } from '../../features/cart/CartContext'
import { useAuth } from '../../features/auth/AuthContext'
import { classNames } from '../../utils/classNames'

const navItems = [
  { to: ROUTES.HOME, label: 'Home' },
  { to: ROUTES.ABOUT, label: 'About Us' },
  { to: ROUTES.LOGIN, label: 'Login' },
  { to: ROUTES.PRODUCTS, label: 'Products' },
  { to: ROUTES.CART, label: 'Cart' },
  { to: ROUTES.PAYMENT, label: 'Payment' },
  { to: ROUTES.SHIPPING, label: 'Shipping' },
] as const

export function MainNav() {
  const { itemCount } = useCart()
  const { user, logout } = useAuth()

  return (
    <nav className="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="Main navigation">
      {navItems.map(({ to, label }) => {
        const displayLabel =
          to === ROUTES.CART && itemCount > 0 ? `${label} (${itemCount})` : label
        const isLoginLink = to === ROUTES.LOGIN

        if (isLoginLink && user) {
          return (
            <div key="auth" className="flex items-center gap-2">
              <span className="hidden text-xs text-text-secondary sm:inline">
                Hi, {user.username}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg px-2 py-1.5 text-xs font-semibold text-primary hover:bg-soft-green sm:px-3 sm:text-sm"
              >
                Logout
              </button>
            </div>
          )
        }

        return (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              classNames(
                'rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm',
                isActive
                  ? 'bg-soft-green text-primary'
                  : 'text-text-secondary hover:bg-soft-green/60 hover:text-primary',
              )
            }
          >
            {displayLabel}
          </NavLink>
        )
      })}
    </nav>
  )
}
