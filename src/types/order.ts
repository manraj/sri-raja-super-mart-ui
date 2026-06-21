import type { PaymentMethodId } from '../constants/paymentMethods'

export interface OrderSession {
  paymentMethod: PaymentMethodId
  total: number
}
