import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useCart } from '../../features/cart/CartContext'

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

type HeaderCartLinkProps = {
  className?: string
  onNavigate?: () => void
}

export function HeaderCartLink({ className, onNavigate }: HeaderCartLinkProps) {
  const { itemCount } = useCart()

  return (
    <Link
      to={ROUTES.CART}
      className={className}
      aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart'}
      onClick={onNavigate}
    >
      <CartIcon className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </Link>
  )
}
