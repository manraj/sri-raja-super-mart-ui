import type { CartItem } from '../../types/cart'
import { readStorage, removeStorage, writeStorage } from '../../utils/storage'

const CART_KEY = 'cart'

export function loadCartItems(): CartItem[] {
  return readStorage<CartItem[]>(CART_KEY, [])
}

export function saveCartItems(items: CartItem[]): void {
  writeStorage(CART_KEY, items)
}

export function clearCartStorage(): void {
  removeStorage(CART_KEY)
}
