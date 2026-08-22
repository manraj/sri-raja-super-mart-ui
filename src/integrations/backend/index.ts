/**
 * Backend integration facade (shared across apps in this monorepo style).
 *
 * Design: Facade over the Arivoli orchestration public API, with a thin HTTP
 * Adapter for Maan `ApiResponse` envelopes. Session cookies are owned by the
 * browser (`__session`); this module never stores JWTs.
 *
 * Folder is copy-friendly for other frontends until a shared package exists.
 */

export { BackendApiError } from './http/apiClient'
export { getSession, signIn, signOut, signUp } from './auth/authApi'
export type {
  ApiResponse,
  AuthActionResponse,
  AuthSession,
  AuthUserSummary,
  SignInPayload,
  SignUpPayload,
} from './auth/auth.types'
