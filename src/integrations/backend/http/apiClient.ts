import { ENV } from '../../../constants/env'
import type { ApiResponse } from '../auth/auth.types'

export class BackendApiError extends Error {
  readonly status: number
  /** Business error code from the backend `ErrorResponse.code` (e.g. `CATEGORY_NAME_EXISTS`). */
  readonly code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'BackendApiError'
    this.status = status
    this.code = code
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new BackendApiError('Unexpected server response.', response.status)
  }

  const payload = (await response.json()) as ApiResponse<T> & { message?: string; code?: string }

  if (response.status === 401) {
    throw new BackendApiError(payload.message ?? 'Authentication required.', 401, payload.code)
  }

  if (!response.ok || payload.success === false) {
    throw new BackendApiError(payload.message ?? 'Request failed.', response.status, payload.code)
  }

  return payload.data
}

/**
 * Low-level HTTP transport for orchestration (`credentials: include` for `__session`).
 */
export async function backendRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const base = ENV.appApiBaseUrl.replace(/\/$/, '')
  const response = await fetch(`${base}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  return parseResponse<T>(response)
}
