import { UPI_PLACEHOLDER } from '../../constants/paymentMethods'
import type { PaymentMethodId } from '../../constants/paymentMethods'

export function buildUpiLink(amount: number): string {
  const params = new URLSearchParams({
    pa: UPI_PLACEHOLDER.payeeAddress,
    pn: UPI_PLACEHOLDER.payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
  })
  return `upi://pay?${params.toString()}`
}

export function getPaymentSuccessMessage(method: PaymentMethodId): string {
  if (method === 'cod') {
    return 'Cash on Delivery selected.'
  }
  const labels: Record<Exclude<PaymentMethodId, 'cod'>, string> = {
    gpay: 'Google Pay',
    phonepe: 'PhonePe',
    paytm: 'Paytm',
  }
  return `Payment initiated via ${labels[method]}.`
}
