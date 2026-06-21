import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../../types/product'
import type { CartItem } from '../../types/cart'
import { clearCartStorage, loadCartItems, saveCartItems } from './cartStorage'
import { getCartItemCount, getCartTotal } from './cartUtils'

type CartContextValue = {
  items: CartItem[]
  itemCount: number
  total: number
  addItem: (product: Product) => void
  updateQuantity: (productId: string, change: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => loadCartItems())

  const persist = useCallback((next: CartItem[]) => {
    setItems(next)
    saveCartItems(next)
  }, [])

  const addItem = useCallback(
    (product: Product) => {
      const existing = items.find((item) => item.id === product.id)
      if (existing) {
        persist(
          items.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        )
      } else {
        persist([...items, { ...product, quantity: 1 }])
      }
    },
    [items, persist],
  )

  const updateQuantity = useCallback(
    (productId: string, change: number) => {
      const next = items
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item) => item.quantity > 0)
      persist(next)
    },
    [items, persist],
  )

  const removeItem = useCallback(
    (productId: string) => {
      persist(items.filter((item) => item.id !== productId))
    },
    [items, persist],
  )

  const clearCart = useCallback(() => {
    setItems([])
    clearCartStorage()
  }, [])

  const value = useMemo(
    () => ({
      items,
      itemCount: getCartItemCount(items),
      total: getCartTotal(items),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, addItem, updateQuantity, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
