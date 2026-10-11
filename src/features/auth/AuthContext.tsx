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
  changePassword,
  getSession,
  PASSWORD_CHANGE_REQUIRED,
  signIn,
  signOut,
  signUp,
  switchAccessScope,
  type AuthUserSummary,
  type SwitchScopePayload,
} from '../../integrations/backend'
import type { AccessScope, AuthUser, LoginResult } from '../../types/user'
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
  login: (usernameOrEmail: string, password: string) => Promise<LoginResult>
  /** Replaces a temporary password and signs in; returns an error message or null. */
  changeTemporaryPassword: (
    usernameOrEmail: string,
    temporaryPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<string | null>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  /** Moves the session to another access level; returns an error message or null. */
  switchScope: (target: SwitchScopePayload) => Promise<string | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toAuthUser(
  summary: AuthUserSummary,
  scope: AccessScope | null | undefined,
  enabledApplications: string[] | null | undefined,
): AuthUser {
  return {
    userId: summary.userId,
    username: summary.username,
    email: summary.email,
    displayName: summary.displayName || summary.username,
    roles: summary.roles ?? [],
    permissions: summary.permissions ?? [],
    tenantId: summary.tenantId ?? null,
    organizationId: summary.organizationId ?? null,
    organizationIds: summary.organizationIds ?? [],
    organizationUnitId: summary.organizationUnitId ?? null,
    organizationUnitIds: summary.organizationUnitIds ?? [],
    scope: scope ?? null,
    enabledApplications: enabledApplications ?? null,
  }
}

function switchScopeErrorMessage(error: unknown): string {
  if (!(error instanceof BackendApiError)) return 'Unable to switch level. Please try again.'
  if (error.status === 403) return 'You have no role at that level.'
  if (error.status === 401) return 'Your session has expired. Sign in again.'
  return error.message
}

function signInErrorMessage(error: unknown): string {
  if (!(error instanceof BackendApiError)) return 'Unable to sign in. Please try again.'
  const lower = error.message.toLowerCase()
  if (lower.includes('inactive')) return 'This account has been deactivated. Contact your administrator.'
  if (lower.includes('locked')) return 'This account is locked. Contact your administrator.'
  return error.message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthSession())
  const [isLoading, setIsLoading] = useState(true)

  const applySessionUser = useCallback(
    (
      summary: AuthUserSummary | undefined,
      scope?: AccessScope | null,
      enabledApplications?: string[] | null,
    ) => {
      if (!summary) {
        clearAuthSession()
        setUser(null)
        return
      }
      const next = toAuthUser(summary, scope, enabledApplications)
      saveAuthSession(next)
      setUser(next)
    },
    [],
  )

  const refreshSession = useCallback(async () => {
    try {
      const session = await getSession()
      if (session.authenticated && session.user) {
        applySessionUser(session.user, session.scope, session.enabledApplications)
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
    async (usernameOrEmail: string, password: string): Promise<LoginResult> => {
      const trimmed = usernameOrEmail.trim()
      if (!trimmed || !password) {
        return { status: 'error', message: 'Please fill all fields.' }
      }

      try {
        await signIn({ usernameOrEmail: trimmed, password })
        await refreshSession()
        return { status: 'signed-in' }
      } catch (error) {
        if (error instanceof BackendApiError && error.code === PASSWORD_CHANGE_REQUIRED) {
          return { status: 'password-change-required' }
        }
        return { status: 'error', message: signInErrorMessage(error) }
      }
    },
    [refreshSession],
  )

  const changeTemporaryPassword = useCallback(
    async (usernameOrEmail: string, temporaryPassword: string, newPassword: string, confirmPassword: string) => {
      if (!newPassword || !confirmPassword) {
        return 'Please fill all fields.'
      }
      if (newPassword.length < 8) {
        return 'Password must be at least 8 characters.'
      }
      if (newPassword !== confirmPassword) {
        return 'Passwords do not match.'
      }
      if (newPassword === temporaryPassword) {
        return 'Choose a password different from the temporary one.'
      }

      try {
        await changePassword({
          usernameOrEmail: usernameOrEmail.trim(),
          currentPassword: temporaryPassword,
          newPassword,
        })
        await refreshSession()
        return null
      } catch (error) {
        return error instanceof BackendApiError
          ? signInErrorMessage(error)
          : 'Unable to change your password. Please try again.'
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

  const switchScope = useCallback(
    async (target: SwitchScopePayload) => {
      try {
        const session = await switchAccessScope(target)
        if (!session.user) return 'Unable to switch level. Please try again.'
        applySessionUser(session.user, session.scope, session.enabledApplications)
        return null
      } catch (error) {
        return switchScopeErrorMessage(error)
      }
    },
    [applySessionUser],
  )

  const value = useMemo(
    () => ({ user, isLoading, register, login, changeTemporaryPassword, logout, refreshSession, switchScope }),
    [user, isLoading, register, login, changeTemporaryPassword, logout, refreshSession, switchScope],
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
