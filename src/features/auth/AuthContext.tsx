import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthUser } from '../../types/user'
import {
  clearAuthSession,
  loadAuthSession,
  loadStoredUser,
  saveAuthSession,
  saveStoredUser,
} from './authStorage'

type AuthContextValue = {
  user: AuthUser | null
  register: (username: string, password: string, confirmPassword: string) => string | null
  login: (username: string, password: string) => string | null
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthSession())

  const register = useCallback(
    (username: string, password: string, confirmPassword: string) => {
      const trimmed = username.trim()
      if (!trimmed || !password || !confirmPassword) {
        return 'Please fill all fields.'
      }
      if (password !== confirmPassword) {
        return 'Passwords do not match.'
      }
      saveStoredUser({ username: trimmed, password })
      return null
    },
    [],
  )

  const login = useCallback((username: string, password: string) => {
    const trimmed = username.trim()
    const stored = loadStoredUser()
    if (!stored || stored.username !== trimmed || stored.password !== password) {
      return 'Invalid username or password.'
    }
    const sessionUser = { username: trimmed }
    saveAuthSession(sessionUser)
    setUser(sessionUser)
    return null
  }, [])

  const logout = useCallback(() => {
    clearAuthSession()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, register, login, logout }),
    [user, register, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
