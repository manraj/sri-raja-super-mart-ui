import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  BackendApiError,
  getSession,
  signIn,
  signOut,
  signUp,
  type AuthUserSummary,
} from '../../integrations/backend'
import type { AuthUser } from '../../types/user'
import { clearAuthSession, loadAuthSession, saveAuthSession } from './authStorage'

type AuthContextValue = {
  user: AuthUser | null
  isLoading: boolean
  register: (
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
    displayName?: string,
  ) => Promise<string | null>
  login: (usernameOrEmail: string, password: string) => Promise<string | null>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toAuthUser(summary: AuthUserSummary): AuthUser {
  return {
    userId: summary.userId,
    username: summary.username,
    email: summary.email,
    displayName: summary.displayName || summary.username,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthSession())
  const [isLoading, setIsLoading] = useState(true)

  const applySessionUser = useCallback((summary: AuthUserSummary | undefined) => {
    if (!summary) {
      clearAuthSession()
      setUser(null)
      return
    }
    const next = toAuthUser(summary)
    saveAuthSession(next)
    setUser(next)
  }, [])

  const refreshSession = useCallback(async () => {
    try {
      const session = await getSession()
      if (session.authenticated && session.user) {
        applySessionUser(session.user)
      } else {
        applySessionUser(undefined)
      }
    } catch {
      applySessionUser(undefined)
    }
  }, [applySessionUser])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      setIsLoading(true)
      try {
        await refreshSession()
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [refreshSession])

  const register = useCallback(
    async (
      username: string,
      email: string,
      password: string,
      confirmPassword: string,
      displayName?: string,
    ) => {
      const trimmedUsername = username.trim()
      const trimmedEmail = email.trim()
      const trimmedDisplay = (displayName ?? trimmedUsername).trim()

      if (!trimmedUsername || !trimmedEmail || !password || !confirmPassword) {
        return 'Please fill all fields.'
      }
      if (password.length < 8) {
        return 'Password must be at least 8 characters.'
      }
      if (password !== confirmPassword) {
        return 'Passwords do not match.'
      }

      try {
        await signUp({
          username: trimmedUsername,
          email: trimmedEmail,
          password,
          displayName: trimmedDisplay,
        })
        await refreshSession()
        return null
      } catch (error) {
        if (error instanceof BackendApiError) {
          return error.message
        }
        return 'Unable to create account. Please try again.'
      }
    },
    [refreshSession],
  )

  const login = useCallback(
    async (usernameOrEmail: string, password: string) => {
      const trimmed = usernameOrEmail.trim()
      if (!trimmed || !password) {
        return 'Please fill all fields.'
      }

      try {
        await signIn({ usernameOrEmail: trimmed, password })
        await refreshSession()
        return null
      } catch (error) {
        if (error instanceof BackendApiError) {
          return error.message
        }
        return 'Unable to sign in. Please try again.'
      }
    },
    [refreshSession],
  )

  const logout = useCallback(async () => {
    try {
      await signOut()
    } catch {
      // Always clear local UI state.
    } finally {
      clearAuthSession()
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, register, login, logout, refreshSession }),
    [user, isLoading, register, login, logout, refreshSession],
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
