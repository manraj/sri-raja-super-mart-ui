import type { Order, OrderSession } from '../../types/order'
import {
  readSessionStorage,
  readStorage,
  removeSessionStorage,
  writeSessionStorage,
  writeStorage,
} from '../../utils/storage'

const ORDER_SESSION_KEY = 'orderSession'
const ORDERS_KEY = 'orders'

export function loadOrderSession(): OrderSession | null {
  return readSessionStorage<OrderSession | null>(ORDER_SESSION_KEY, null)
}

export function saveOrderSession(session: OrderSession): void {
  writeSessionStorage(ORDER_SESSION_KEY, session)
}

export function clearOrderSession(): void {
  removeSessionStorage(ORDER_SESSION_KEY)
}

export function loadOrders(): Order[] {
  return readStorage<Order[]>(ORDERS_KEY, [])
}

export function saveOrder(order: Order): void {
  const existing = loadOrders()
  writeStorage(ORDERS_KEY, [order, ...existing])
}

export function updateOrderStatus(orderId: string, status: Order['status']): void {
  const orders = loadOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order,
  )
  writeStorage(ORDERS_KEY, orders)
}

export function createOrderId(): string {
  return `ORD-${Date.now().toString(36).toUpperCase()}`
}
