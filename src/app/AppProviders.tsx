import { SessionDebugPanel } from '../components/auth/SessionDebugPanel'
import { AuthProvider } from '../features/auth/AuthContext'
import { CartProvider } from '../features/cart/CartContext'
import { AppearanceProvider } from '../platform/appearance/AppearanceProvider'

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppearanceProvider>
      <AuthProvider>
        <CartProvider>
          {children}
          <SessionDebugPanel />
        </CartProvider>
      </AuthProvider>
    </AppearanceProvider>
  )
}
