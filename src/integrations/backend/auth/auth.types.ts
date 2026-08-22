/**
 * Shared DTO contracts for the Arivoli orchestration public auth API
 * (`/app-api/auth/*`). Keep aligned with academic-ui / AuthPublicController.
 */

export interface AuthUserSummary {
  userId: string
  username: string
  email: string
  displayName: string
}

export interface AuthSession {
  authenticated: boolean
  user?: AuthUserSummary
  onboardingRequired?: boolean
}

export interface SignInPayload {
  usernameOrEmail: string
  password: string
}

export interface SignUpPayload {
  username: string
  email: string
  password: string
  displayName: string
}

export interface AuthActionResponse {
  authenticated: boolean
  onboardingRequired?: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
  timestamp?: string
}
