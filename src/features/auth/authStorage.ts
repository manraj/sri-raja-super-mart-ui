import type { AuthUser } from '../../types/user'
import { readStorage, removeStorage, writeStorage } from '../../utils/storage'

const SESSION_KEY = 'authSession'

/** Cached UI summary only — authoritative session is the `__session` cookie. */
export function loadAuthSession(): AuthUser | null {
  return readStorage<AuthUser | null>(SESSION_KEY, null)
}

export function saveAuthSession(user: AuthUser): void {
  writeStorage(SESSION_KEY, user)
}

export function clearAuthSession(): void {
  removeStorage(SESSION_KEY)
  removeStorage('user')
}
