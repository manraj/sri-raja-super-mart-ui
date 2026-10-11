import { useEffect, useRef } from 'react'
import { scopeTrail } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import type {
  AdminUser,
  AdminUserAssignment,
  SettableUserStatus,
} from '../../../integrations/backend/users/adminUser.types'
import { StatusMessage } from '../../common'
import { formatDateTime } from '../../../utils/formatDate'
import { EntityStatusBadge } from '../organization/EntityStatusBadge'

type UserDetailDialogProps = {
  user: AdminUser | null
  levelName: string
  /** Roles the signed-in admin may grant or revoke here; empty hides the access actions. */
  manageableRoleCodes: ReadonlySet<string>
  currentUserId: string | undefined
  busyAssignmentId: number | null
  /** Shows activate / deactivate; the backend decides whether this admin has authority over the user. */
  canChangeStatus: boolean
  statusBusy: boolean
  message: { text: string; type: 'success' | 'error' } | null
  onClose: () => void
  onAddAccess: () => void
  onRevoke: (assignment: AdminUserAssignment) => void
  onChangeStatus: (status: SettableUserStatus) => void
}

export function UserDetailDialog({
  user,
  levelName,
  manageableRoleCodes,
  currentUserId,
  busyAssignmentId,
  canChangeStatus,
  statusBusy,
  message,
  onClose,
  onAddAccess,
  onRevoke,
  onChangeStatus,
}: UserDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { levelLabel, roleLabel } = useNodeLabels()
  const open = user !== null
  const isSelf = user?.id === currentUserId
  const canManage = manageableRoleCodes.size > 0 && !isSelf

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="userDetailTitle"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-text-primary shadow-xl backdrop:bg-black/40"
    >
      {user && (
        <div className="max-h-[85vh] overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="userDetailTitle" className="truncate text-lg font-semibold">
                {user.displayName || user.username}
              </h2>
              <p className="mt-0.5 truncate text-sm text-text-secondary">
                @{user.username} · {user.email}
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

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-soft-green/30 px-3 py-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Status</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-2">
                <EntityStatusBadge status={user.status} />
                {canChangeStatus && !isSelf && user.status !== 'LOCKED' && (
                  <button
                    type="button"
                    disabled={statusBusy}
                    onClick={() => onChangeStatus(user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                    className={
                      user.status === 'ACTIVE'
                        ? 'rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-50'
                        : 'rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50'
                    }
                  >
                    {statusBusy ? 'Saving…' : user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                  </button>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-text-secondary">User ID</dt>
              <dd className="mt-1 font-mono text-xs break-all">{user.id}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Last login</dt>
              <dd className="mt-1">{formatDateTime(user.lastLoginAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Joined</dt>
              <dd className="mt-1">{formatDateTime(user.createdAt)}</dd>
            </div>
          </dl>

          <section aria-labelledby="userAccessTitle" className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <h3 id="userAccessTitle" className="text-sm font-semibold">
                Access in {levelName}
              </h3>
              {canManage && (
                <button
                  type="button"
                  onClick={onAddAccess}
                  className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-primary hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  Add access
                </button>
              )}
            </div>
            {isSelf && manageableRoleCodes.size > 0 && (
              <p className="mt-1 text-xs text-text-secondary">This is you. Another admin must change your access.</p>
            )}
            {user.assignments.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">No roles at this level.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                {user.assignments.map((assignment) => (
                  <li key={assignment.assignmentId} className="flex items-start justify-between gap-3 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{roleLabel(assignment.roleCode)}</span>
                      <span className="block truncate text-xs text-text-secondary">
                        {scopeTrail(assignment.scope)
                          .map((crumb) => crumb.label)
                          .join(' › ')}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {levelLabel(assignment.scope.level)}
                      </span>
                      {canManage && manageableRoleCodes.has(assignment.roleCode) && (
                        <button
                          type="button"
                          disabled={busyAssignmentId !== null}
                          onClick={() => onRevoke(assignment)}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-50"
                        >
                          {busyAssignmentId === assignment.assignmentId ? 'Removing…' : 'Remove'}
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {message && <StatusMessage message={message.text} type={message.type} />}
          </section>
        </div>
      )}
    </dialog>
  )
}
