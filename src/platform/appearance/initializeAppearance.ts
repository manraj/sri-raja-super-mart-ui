import { loadStoredLayout, loadStoredTheme } from './appearanceStorage'
import { applyAppearance } from './applyAppearance'

/** Apply persisted theme/layout before React mounts to reduce flash. */
export function initializeAppearance(): void {
  applyAppearance(loadStoredTheme(), loadStoredLayout())
}
