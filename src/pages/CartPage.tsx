import { useNavigate } from 'react-router-dom'
import { CartItemRow } from '../components/cart/CartItemRow'
import { CardContainer, EmptyState, PageBanner, PageSeo, PrimaryButton } from '../components/common'
import { ROUTES } from '../constants'
import { useCart } from '../features/cart/CartContext'
import { formatInr } from '../utils/currency'

export function CartPage() {
  const navigate = useNavigate()
  const { items, total, updateQuantity, removeItem } = useCart()

  const handleCheckout = () => {
    if (items.length === 0) return
    navigate(ROUTES.PAYMENT)
  }

  return (
    <>
      <PageSeo page="cart" />
      <PageBanner title="Cart" subtitle="Review your items before checkout" />
      <CardContainer className="mx-auto mt-8 max-w-3xl">
        {items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Browse products and add items to get started."
          />
        ) : (
          <>
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
            <p className="mt-6 text-right text-lg font-semibold text-text-primary">
              Total: {formatInr(total)}
            </p>
            <PrimaryButton
              label="Checkout"
              onClick={handleCheckout}
              fullWidth
              className="mt-6"
            />
          </>
        )}
      </CardContainer>
    </>
  )
}
