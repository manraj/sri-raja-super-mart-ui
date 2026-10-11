import { useEffect, useMemo, useRef, useState } from 'react'
import { StatusMessage } from '../../common'
import { getAccessScopes, type AccessScopeOptions } from '../../../integrations/backend'
import { useAuth } from '../../../features/auth/AuthContext'
import {
  activeScopeOf,
  scopeName,
  scopeTrail,
  switchableScopes,
} from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import type { AccessScope } from '../../../types/user'
import { ScopeDrilldown } from './ScopeDrilldown'

type ScopeSwitcherDialogProps = {
  open: boolean
  onClose: () => void
  unsavedChanges: string | null
}

function parentPath(scope: AccessScope): string {
  return scopeTrail(scope)
    .slice(1, -1)
    .map((crumb) => crumb.label)
    .join(' › ')
}

export function ScopeSwitcherDialog({ open, onClose, unsavedChanges }: ScopeSwitcherDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { user, switchScope } = useAuth()
  const { levelLabel, roleLabel } = useNodeLabels()
  const active = activeScopeOf(user)
  const [options, setOptions] = useState<AccessScopeOptions | null>(null)
  const [loading, setLoading] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setLoading(true)
    setError('')
    getAccessScopes()
      .then((result) => !cancelled && setOptions(result))
      .catch(() => !cancelled && setError('Could not load your access levels.'))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [open])

  const choices = useMemo(() => (options ? switchableScopes(active, options.entries) : []), [options, active])

  const onSwitch = async (target: AccessScope) => {
    if (switching) return
    if (unsavedChanges && !window.confirm(`${unsavedChanges} Switch level and discard them?`)) return
    setSwitching(true)
    setError('')
    const message = await switchScope({
      tenantId: target.tenantId ?? null,
      organizationId: target.organizationId ?? null,
      organizationUnitId: target.organizationUnitId ?? null,
    })
    setSwitching(false)
    if (message) {
      setError(message)
      return
    }
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="scopeSwitcherTitle"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-text-primary shadow-xl backdrop:bg-black/40"
    >
      {open && (
        <div className="max-h-[85vh] overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="scopeSwitcherTitle" className="text-lg font-semibold">
                Switch access level
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Pages show data for the level you work in. Your roles there decide what you can do.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg px-2 py-1 text-lg leading-none text-text-secondary hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              ×
            </button>
          </div>

          <div className="mt-4 rounded-lg bg-soft-green/30 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Current level</p>
            <p className="mt-0.5 truncate text-sm font-semibold">
              {scopeTrail(active)
                .map((crumb) => crumb.label)
                .join(' › ')}
            </p>
          </div>

          <section aria-labelledby="scopeChoicesTitle" className="mt-5">
            <h3 id="scopeChoicesTitle" className="text-sm font-semibold">
              Switch to
            </h3>
            {loading ? (
              <p className="mt-2 text-sm text-text-secondary">Loading your access levels…</p>
            ) : choices.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">You have no other levels assigned.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                {choices.map(({ scope, roles }) => (
                  <li key={`${scope.tenantId}/${scope.organizationId}/${scope.organizationUnitId}`}>
                    <button
                      type="button"
                      disabled={switching}
                      onClick={() => void onSwitch(scope)}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-soft-green/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 disabled:opacity-60"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{scopeName(scope)}</span>
                        <span className="block truncate text-xs text-text-secondary">
                          {levelLabel(scope.level)}
                          {parentPath(scope) && ` in ${parentPath(scope)}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs font-medium text-primary">
                        {roles.map(roleLabel).join(', ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {active.level !== 'ORGANIZATION_UNIT' && (
            <div className="mt-5 border-t border-line pt-5">
              <ScopeDrilldown key={`${active.tenantId}/${active.organizationId}`} active={active} disabled={switching} onPick={(scope) => void onSwitch(scope)} />
            </div>
          )}

          <StatusMessage message={error} type="error" />
          {switching && <p className="mt-2 text-sm text-text-secondary">Switching…</p>}
        </div>
      )}
    </dialog>
  )
}
