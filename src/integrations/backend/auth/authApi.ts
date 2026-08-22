import { backendRequest } from '../http/apiClient'
import type {
  AuthActionResponse,
  AuthSession,
  SignInPayload,
  SignUpPayload,
} from './auth.types'

/**
 * Auth API facade — single entry for login/session against orchestration.
 * Tokens stay in HttpOnly `__session` cookies; JSON never returns JWTs.
 */
export async function getSession(): Promise<AuthSession> {
  return backendRequest<AuthSession>('/auth/session')
}

export async function signIn(payload: SignInPayload): Promise<AuthActionResponse> {
  return backendRequest<AuthActionResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function signUp(payload: SignUpPayload): Promise<AuthActionResponse> {
  return backendRequest<AuthActionResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function signOut(): Promise<void> {
  await backendRequest<null>('/auth/logout', {
    method: 'POST',
    body: '{}',
  })
}
