import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShippingProgress } from '../components/shipping/ShippingProgress'
import { CardContainer, PageBanner, PageSeo, TextLink } from '../components/common'
import { ROUTES } from '../constants'
import { useCart } from '../features/cart/CartContext'
import { clearOrderSession, loadOrderSession } from '../features/order/orderStorage'
import { useShippingProgress } from '../features/shipping/useShippingProgress'

export function ShippingPage() {
  const navigate = useNavigate()
  const { clearCart } = useCart()
  const orderSession = loadOrderSession()
  const { steps, currentStep, progressPercent, isComplete } = useShippingProgress(
    Boolean(orderSession),
  )

  useEffect(() => {
    if (!orderSession) {
      navigate(ROUTES.CART, { replace: true })
    }
  }, [orderSession, navigate])

  useEffect(() => {
    if (isComplete) {
      clearCart()
      clearOrderSession()
    }
  }, [isComplete, clearCart])

  if (!orderSession) return null

  return (
    <>
      <PageSeo page="shipping" />
      <PageBanner title="Shipping Progress" subtitle="Track your order delivery status" />
      <CardContainer className="mx-auto mt-8 max-w-4xl">
        <ShippingProgress
          steps={steps}
          currentStep={currentStep}
          progressPercent={progressPercent}
        />
        {isComplete && (
          <div className="mt-8 text-center">
            <h2 className="text-xl font-semibold text-primary">Delivered Successfully!</h2>
            <p className="mt-2 text-sm text-text-secondary">
              Thank you for shopping with Sri Raja Super Mart.
            </p>
            <div className="mt-6">
              <TextLink to={ROUTES.HOME} label="Shop Again" />
            </div>
          </div>
        )}
      </CardContainer>
    </>
  )
}
