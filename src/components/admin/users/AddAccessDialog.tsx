import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PrimaryButton, StatusMessage } from '../../common'
import { scopeName, scopeTrail } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { EMPTY_PLACE_SELECTION, placeFor, type PlaceSelection } from '../../../features/users/accessGrant'
import { BackendApiError } from '../../../integrations/backend'
import { assignUserRole, lookupAdminUser } from '../../../integrations/backend/users/adminUserApi'
import type { AdminUser, GrantableRole } from '../../../integrations/backend/users/adminUser.types'
import type { AccessScope } from '../../../types/user'
import { friendlyApiError } from '../../../utils/organizationLabels'
import { RoleAndPlaceFields } from './RoleAndPlaceFields'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60'

type AddAccessDialogProps = {
  open: boolean
  /** The user to grant access to; when null the admin first finds someone by exact username or email. */
  user: AdminUser | null
  active: AccessScope
  roles: GrantableRole[]
  currentUserId: string | undefined
  onClose: () => void
  onGranted: (user: AdminUser, message: string) => void
}

function errorText(err: unknown, fallback: string): string {
  return err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : fallback
}

export function AddAccessDialog({ open, user, active, roles, currentUserId, onClose, onGranted }: AddAccessDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { roleLabel } = useNodeLabels()
  const [identifier, setIdentifier] = useState('')
  const [found, setFound] = useState<AdminUser | null>(null)
  const [roleCode, setRoleCode] = useState('')
  const [selection, setSelection] = useState<PlaceSelection>(EMPTY_PLACE_SELECTION)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    setIdentifier('')
    setFound(null)
    setRoleCode('')
    setSelection(EMPTY_PLACE_SELECTION)
    setError('')
  }, [open])

  const target = user ?? found
  const role = roles.find((candidate) => candidate.roleCode === roleCode)
  const place = role ? placeFor(active, role.level, selection) : null
  const isSelf = Boolean(target && target.id === currentUserId)

  const onFind = async (event: FormEvent) => {
    event.preventDefault()
    if (!identifier.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      setFound(await lookupAdminUser(identifier))
    } catch (err) {
      setError(
        err instanceof BackendApiError && err.status === 404
          ? 'No user has that exact username or email.'
          : errorText(err, 'Could not find the user.'),
      )
    } finally {
      setBusy(false)
    }
  }

  const onGrant = async (event: FormEvent) => {
    event.preventDefault()
    if (!target || !role || !place || busy || isSelf) return
    setBusy(true)
    setError('')
    try {
      const granted = await assignUserRole(target.id, {
        roleCode: role.roleCode,
        tenantId: place.tenantId ?? null,
        organizationId: place.organizationId ?? null,
        organizationUnitId: place.organizationUnitId ?? null,
      })
      onGranted(
        target,
        `${target.displayName || target.username} is now ${roleLabel(granted.roleCode)} in ${scopeName(granted.scope)}.`,
      )
      onClose()
    } catch (err) {
      setError(
        err instanceof BackendApiError && err.status === 409
          ? 'They already have this role there.'
          : errorText(err, 'Could not grant access.'),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="addAccessTitle"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-text-primary shadow-xl backdrop:bg-black/40"
    >
      {open && (
        <div className="max-h-[85vh] overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="addAccessTitle" className="text-lg font-semibold">
                Add access
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Give someone a role inside{' '}
                {scopeTrail(active)
                  .map((crumb) => crumb.label)
                  .join(' › ')}
                .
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

          {!target ? (
            <form onSubmit={(event) => void onFind(event)} className="mt-4 grid gap-3">
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-text-secondary">Username or email</span>
                <input
                  type="text"
                  autoFocus
                  autoComplete="off"
                  value={identifier}
                  disabled={busy}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="e.g. priya@example.com"
                  className={inputClass}
                />
              </label>
              <p className="text-xs text-text-secondary">
                The person needs an account already. Enter their exact username or email.
              </p>
              <PrimaryButton type="submit" label={busy ? 'Finding…' : 'Find user'} disabled={busy || !identifier.trim()} />
            </form>
          ) : (
            <form onSubmit={(event) => void onGrant(event)} className="mt-4 grid gap-4">
              <div className="flex items-start justify-between gap-3 rounded-lg bg-soft-green/30 px-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{target.displayName || target.username}</span>
                  <span className="block truncate text-xs text-text-secondary">
                    @{target.username} · {target.email}
                  </span>
                </span>
                {!user && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setFound(null)}
                    className="shrink-0 text-xs font-semibold text-primary hover:underline"
                  >
                    Change
                  </button>
                )}
              </div>

              {isSelf ? (
                <p className="text-sm text-text-secondary">You cannot change your own access. Ask another admin.</p>
              ) : (
                <>
                  <RoleAndPlaceFields
                    active={active}
                    roles={roles}
                    roleCode={roleCode}
                    selection={selection}
                    disabled={busy}
                    onRoleChange={setRoleCode}
                    onSelectionChange={setSelection}
                  />

                  <PrimaryButton
                    type="submit"
                    label={busy ? 'Granting…' : 'Grant access'}
                    disabled={busy || !role || !place}
                  />
                </>
              )}
            </form>
          )}

          <StatusMessage message={error} type="error" />
        </div>
      )}
    </dialog>
  )
}
