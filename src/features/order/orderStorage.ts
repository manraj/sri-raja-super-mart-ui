import type { OrderSession } from '../../types/order'
import {
  readSessionStorage,
  removeSessionStorage,
  writeSessionStorage,
} from '../../utils/storage'

const ORDER_KEY = 'orderSession'

export function loadOrderSession(): OrderSession | null {
  return readSessionStorage<OrderSession | null>(ORDER_KEY, null)
}

export function saveOrderSession(session: OrderSession): void {
  writeSessionStorage(ORDER_KEY, session)
}

export function clearOrderSession(): void {
  removeSessionStorage(ORDER_KEY)
}
