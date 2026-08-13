import type { CartItem } from './cart'
import type { PaymentMethodId } from '../constants/paymentMethods'

export type OrderStatus = 'in_transit' | 'delivered'

export interface OrderSession {
  orderId: string
  paymentMethod: PaymentMethodId
  total: number
}

export interface Order {
  id: string
  createdAt: string
  items: CartItem[]
  paymentMethod: PaymentMethodId
  total: number
  status: OrderStatus
}
