import type { AuthUser, StoredUser } from '../../types/user'
import { readStorage, removeStorage, writeStorage } from '../../utils/storage'

const USER_KEY = 'user'
const SESSION_KEY = 'authSession'

export function loadStoredUser(): StoredUser | null {
  return readStorage<StoredUser | null>(USER_KEY, null)
}

export function saveStoredUser(user: StoredUser): void {
  writeStorage(USER_KEY, user)
}

export function loadAuthSession(): AuthUser | null {
  return readStorage<AuthUser | null>(SESSION_KEY, null)
}

export function saveAuthSession(user: AuthUser): void {
  writeStorage(SESSION_KEY, user)
}

export function clearAuthSession(): void {
  removeStorage(SESSION_KEY)
}
