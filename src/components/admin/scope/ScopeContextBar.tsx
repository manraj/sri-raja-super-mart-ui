import { useAuth } from '../../../features/auth/AuthContext'
import { useAccessScopeSwitcher } from '../../../features/accessScope/AccessScopeSwitcherContext'
import { activeScopeOf, hasAdminRole, scopeTrail } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { classNames } from '../../../utils/classNames'

/** "Working in: Platform › Tenant › Store › Section" with a button that opens the level switcher. */
export function ScopeContextBar() {
  const { user } = useAuth()
  const { openSwitcher } = useAccessScopeSwitcher()
  const { levelLabel } = useNodeLabels()

  if (!hasAdminRole(user)) return null

  const trail = scopeTrail(activeScopeOf(user))

  return (
    <div className="border-t border-line bg-soft-green/10">
      <div className="mx-auto flex w-full min-w-0 items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <span className="hidden shrink-0 text-xs font-semibold uppercase tracking-wide text-text-secondary sm:inline">
          Working in
        </span>
        <nav aria-label="Current access level" className="min-w-0 flex-1">
          <ol className="flex min-w-0 items-center gap-1 text-sm">
            {trail.map((crumb, index) => {
              const isCurrent = index === trail.length - 1
              return (
                <li key={crumb.level} className="flex min-w-0 items-center gap-1">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-text-secondary">
                      ›
                    </span>
                  )}
                  <span
                    title={`${levelLabel(crumb.level)}: ${crumb.label}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    className={classNames(
                      'truncate',
                      isCurrent ? 'font-semibold text-text-primary' : 'text-text-secondary',
                    )}
                  >
                    {crumb.label}
                  </span>
                </li>
              )
            })}
          </ol>
        </nav>
        <button
          type="button"
          onClick={openSwitcher}
          className="shrink-0 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          Switch level
        </button>
      </div>
    </div>
  )
}
