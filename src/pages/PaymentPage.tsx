import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PaymentForm } from '../components/payment/PaymentForm'
import { CardContainer, PageBanner, PageSeo } from '../components/common'
import { ROUTES } from '../constants'
import type { PaymentMethodId } from '../constants/paymentMethods'
import { useCart } from '../features/cart/CartContext'
import {
  createOrderId,
  saveOrder,
  saveOrderSession,
} from '../features/order/orderStorage'
import { buildUpiLink, getPaymentSuccessMessage } from '../features/payment/upi'

export function PaymentPage() {
  const navigate = useNavigate()
  const { items, total } = useCart()
  const [selected, setSelected] = useState<PaymentMethodId>('cod')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (items.length === 0) {
      navigate(ROUTES.CART, { replace: true })
    }
  }, [items.length, navigate])

  const handleConfirm = () => {
    const orderId = createOrderId()

    saveOrder({
      id: orderId,
      createdAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item })),
      paymentMethod: selected,
      total,
      status: 'in_transit',
    })

    saveOrderSession({ orderId, paymentMethod: selected, total })
    setMessage(getPaymentSuccessMessage(selected))

    if (selected !== 'cod') {
      window.alert(`Payment initiated via ${selected}`)
      window.open(buildUpiLink(total), '_blank', 'noopener,noreferrer')
    }

    window.setTimeout(() => {
      navigate(ROUTES.SHIPPING)
    }, selected === 'cod' ? 800 : 400)
  }

  if (items.length === 0) return null

  return (
    <>
      <PageSeo page="payment" />
      <PageBanner title="Select Payment Mode" subtitle="Choose how you would like to pay" />
      <CardContainer className="mx-auto mt-8 max-w-lg">
        <PaymentForm
          selected={selected}
          onSelect={setSelected}
          onConfirm={handleConfirm}
          message={message}
        />
      </CardContainer>
    </>
  )
}
