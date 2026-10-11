import { backendRequest } from '../http/apiClient'
import type {
  AccessScopeOptions,
  AuthActionResponse,
  AuthSession,
  ChangePasswordPayload,
  SignInPayload,
  SignUpPayload,
  SwitchScopePayload,
} from './auth.types'

/**
 * Auth API facade — single entry for login/session against orchestration.
 * Tokens stay in HttpOnly `__session` cookies; JSON never returns JWTs.
 */
export async function getSession(): Promise<AuthSession> {
  return backendRequest<AuthSession>('/auth/session')
}

export async function getAccessScopes(): Promise<AccessScopeOptions> {
  return backendRequest<AccessScopeOptions>('/auth/scopes')
}

/** Reissues the session cookie for the new level and returns the refreshed session. */
export async function switchAccessScope(payload: SwitchScopePayload): Promise<AuthSession> {
  return backendRequest<AuthSession>('/auth/scope', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function signIn(payload: SignInPayload): Promise<AuthActionResponse> {
  return backendRequest<AuthActionResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

/** Error code returned by sign-in when the account still has its temporary password. */
export const PASSWORD_CHANGE_REQUIRED = 'PASSWORD_CHANGE_REQUIRED'

/** Sets a new password and signs in (establishes the session cookie). */
export async function changePassword(payload: ChangePasswordPayload): Promise<AuthActionResponse> {
  return backendRequest<AuthActionResponse>('/auth/password/change', {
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
