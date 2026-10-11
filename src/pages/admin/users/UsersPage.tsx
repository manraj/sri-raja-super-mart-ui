import { useEffect, useMemo, useState } from 'react'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { AddAccessDialog } from '../../../components/admin/users/AddAccessDialog'
import { CreateUserDialog } from '../../../components/admin/users/CreateUserDialog'
import { UserDetailDialog } from '../../../components/admin/users/UserDetailDialog'
import { UsersTable } from '../../../components/admin/users/UsersTable'
import { CardContainer, EmptyState, PageSeo, PrimaryButton, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { activeScopeOf, scopeKey, scopeName } from '../../../features/accessScope/accessScopeUtils'
import { PLATFORM_ROLES } from '../../../features/auth/accessControl'
import { useAuth } from '../../../features/auth/AuthContext'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { ROLE_CODES } from '../../../features/organization/nodeLabels'
import { useAdminUsers } from '../../../features/users/useAdminUsers'
import { useGrantableRoles } from '../../../features/users/useGrantableRoles'
import {
  canAssignRoles,
  canChangeUserStatus,
  canCreateUsers,
  canViewUsers,
} from '../../../features/users/userAccess'
import { BackendApiError } from '../../../integrations/backend'
import {
  listUserAssignments,
  revokeUserRole,
  updateAdminUserStatus,
} from '../../../integrations/backend/users/adminUserApi'
import type {
  AdminUser,
  AdminUserAssignment,
  AdminUserStatus,
  SettableUserStatus,
} from '../../../integrations/backend/users/adminUser.types'
import type { AccessScope } from '../../../types/user'
import { friendlyApiError } from '../../../utils/organizationLabels'

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 300
const STATUS_OPTIONS: { value: AdminUserStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'LOCKED', label: 'Locked' },
]

const filterClass =
  'rounded-lg border border-line bg-surface px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40'

type DetailMessage = { text: string; type: 'success' | 'error' }

export function UsersPage() {
  const { user } = useAuth()
  const active = activeScopeOf(user)

  return (
    <>
      <PageSeo page="adminUsers" />
      {canViewUsers(user) ? (
        <UsersDirectory key={scopeKey(active)} active={active} />
      ) : (
        <>
          <UsersHeader active={active} />
          <CardContainer>
            <EmptyState title="No access" description="You do not have permission to view users." />
          </CardContainer>
        </>
      )}
    </>
  )
}

type UsersHeaderProps = {
  active: AccessScope
  onCreateUser?: () => void
  onAddAccess?: () => void
}

function UsersHeader({ active, onCreateUser, onAddAccess }: UsersHeaderProps) {
  const hasActions = Boolean(onCreateUser || onAddAccess)
  return (
    <AdminPageHeader
      title="Users"
      description={
        active.level === 'PLATFORM'
          ? 'Every user on the platform, including customers.'
          : `People with a role in ${scopeName(active)} and the levels below it.`
      }
      breadcrumbs={[{ label: 'Admin', to: ADMIN_ROUTES.ROOT }, { label: 'Users' }]}
      actions={
        hasActions && (
          <div className="flex flex-wrap gap-2">
            {onCreateUser && <PrimaryButton label="Create user" onClick={onCreateUser} />}
            {onAddAccess && <PrimaryButton label="Add access" variant="secondary" onClick={onAddAccess} />}
          </div>
        )
      }
    />
  )
}

/** Keyed by the active level so filters, paging, roles and open dialogs reset when the level changes. */
function UsersDirectory({ active }: { active: AccessScope }) {
  const { user: currentUser } = useAuth()
  const { roleLabel } = useNodeLabels()
  const levelName = scopeName(active)
  const grantableRoles = useGrantableRoles(canAssignRoles(currentUser))
  const manageableRoleCodes = useMemo(
    () => new Set(grantableRoles.map((role) => role.roleCode)),
    [grantableRoles],
  )

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [roleCode, setRoleCode] = useState('')
  const [status, setStatus] = useState<AdminUserStatus | ''>('')
  const [page, setPage] = useState(0)
  const { data, loading, error, reload } = useAdminUsers({ search, roleCode, status, page, size: PAGE_SIZE })

  const [selected, setSelected] = useState<AdminUser | null>(null)
  const [detailMessage, setDetailMessage] = useState<DetailMessage | null>(null)
  const [busyAssignmentId, setBusyAssignmentId] = useState<number | null>(null)
  const [addAccessOpen, setAddAccessOpen] = useState(false)
  const [addAccessFor, setAddAccessFor] = useState<AdminUser | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [statusBusy, setStatusBusy] = useState(false)
  const [pageMessage, setPageMessage] = useState('')
  const canCreate = canCreateUsers(currentUser) && grantableRoles.length > 0

  useEffect(() => {
    const next = searchInput.trim()
    if (next === search) return
    const timer = window.setTimeout(() => {
      setSearch(next)
      setPage(0)
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [searchInput, search])

  const hasFilters = Boolean(search || roleCode || status)
  const users = data?.items ?? []

  const openUser = (user: AdminUser) => {
    setDetailMessage(null)
    setSelected(user)
  }

  const openAddAccess = (user: AdminUser | null) => {
    setPageMessage('')
    setAddAccessFor(user)
    setAddAccessOpen(true)
  }

  const refreshSelected = async (userId: string) => {
    const assignments = await listUserAssignments(userId)
    setSelected((current) => (current?.id === userId ? { ...current, assignments } : current))
  }

  const onGranted = (user: AdminUser, message: string) => {
    reload()
    if (selected?.id === user.id) {
      setDetailMessage({ text: message, type: 'success' })
      void refreshSelected(user.id).catch(() => undefined)
    } else {
      setPageMessage(message)
    }
  }

  const onCreated = (created: AdminUser) => {
    reload()
    const name = created.displayName || created.username
    const firstRole = created.assignments.find((assignment) => assignment.roleCode !== PLATFORM_ROLES.USER)
    const where = firstRole ? ` as ${roleLabel(firstRole.roleCode)} in ${scopeName(firstRole.scope)}` : ''
    setPageMessage(
      `${name} was created${where}. Share the temporary password; they choose their own at first sign-in.`,
    )
  }

  const onChangeStatus = async (nextStatus: SettableUserStatus) => {
    if (!selected) return
    const name = selected.displayName || selected.username
    const confirmed = window.confirm(
      nextStatus === 'INACTIVE'
        ? `Deactivate ${name}?\n\nThey cannot sign in until reactivated; an open session ends within minutes.`
        : `Activate ${name}? They can sign in again.`,
    )
    if (!confirmed) return
    setStatusBusy(true)
    setDetailMessage(null)
    try {
      const updated = await updateAdminUserStatus(selected.id, nextStatus)
      setSelected((current) => (current?.id === updated.id ? updated : current))
      setDetailMessage({
        text: nextStatus === 'INACTIVE' ? `${name} was deactivated.` : `${name} was activated.`,
        type: 'success',
      })
      reload()
    } catch (err) {
      setDetailMessage({
        text:
          err instanceof BackendApiError && (err.status === 403 || err.status === 404)
            ? `You cannot change ${name}'s account: they hold a role outside what you manage.`
            : err instanceof BackendApiError
              ? friendlyApiError(err.message, err.status)
              : 'Could not change the account status.',
        type: 'error',
      })
    } finally {
      setStatusBusy(false)
    }
  }

  const onRevoke = async (assignment: AdminUserAssignment) => {
    if (!selected) return
    const name = selected.displayName || selected.username
    const confirmed = window.confirm(
      `Remove ${roleLabel(assignment.roleCode)} in ${scopeName(assignment.scope)} from ${name}?\n\n` +
        'They lose this access at their next sign-in or session refresh.',
    )
    if (!confirmed) return
    setBusyAssignmentId(assignment.assignmentId)
    setDetailMessage(null)
    try {
      await revokeUserRole(selected.id, assignment.assignmentId)
      setDetailMessage({ text: `${roleLabel(assignment.roleCode)} access removed.`, type: 'success' })
      reload()
      await refreshSelected(selected.id)
    } catch (err) {
      setDetailMessage({
        text: err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Could not remove access.',
        type: 'error',
      })
    } finally {
      setBusyAssignmentId(null)
    }
  }

  return (
    <>
      <UsersHeader
        active={active}
        onCreateUser={
          canCreate
            ? () => {
                setPageMessage('')
                setCreateOpen(true)
              }
            : undefined
        }
        onAddAccess={grantableRoles.length > 0 ? () => openAddAccess(null) : undefined}
      />

      <CardContainer className="mb-6">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="search"
            aria-label="Search users"
            placeholder="Search by name, username or email"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className={filterClass}
          />
          <select
            aria-label="Filter by role"
            value={roleCode}
            onChange={(event) => {
              setRoleCode(event.target.value)
              setPage(0)
            }}
            className={filterClass}
          >
            <option value="">All roles</option>
            {ROLE_CODES.map((code) => (
              <option key={code} value={code}>
                {roleLabel(code)}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as AdminUserStatus | '')
              setPage(0)
            }}
            className={filterClass}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </CardContainer>

      {pageMessage && <StatusMessage message={pageMessage} type="success" />}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer className="mt-3">
        {loading && !data && <p className="text-sm text-text-secondary">Loading users…</p>}
        {!loading && !error && users.length === 0 && (
          <EmptyState
            title={hasFilters ? 'No matching users' : 'No users yet'}
            description={
              hasFilters ? 'Try a different search, role or status.' : `Nobody has a role in ${levelName} yet.`
            }
          />
        )}
        {users.length > 0 && (
          <div className={loading ? 'opacity-60 transition-opacity' : undefined} aria-busy={loading}>
            <p className="mb-2 text-xs text-text-secondary">
              {data?.totalElements} {data?.totalElements === 1 ? 'user' : 'users'}
            </p>
            <UsersTable users={users} onSelect={openUser} />
          </div>
        )}
        {data && data.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              type="button"
              disabled={page <= 0 || loading}
              className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              Previous
            </button>
            <span>
              Page {page + 1} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= data.totalPages || loading}
              className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50"
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </CardContainer>

      <UserDetailDialog
        user={selected}
        levelName={levelName}
        manageableRoleCodes={manageableRoleCodes}
        currentUserId={currentUser?.userId}
        busyAssignmentId={busyAssignmentId}
        canChangeStatus={canChangeUserStatus(currentUser)}
        statusBusy={statusBusy}
        message={detailMessage}
        onClose={() => setSelected(null)}
        onAddAccess={() => openAddAccess(selected)}
        onRevoke={(assignment) => void onRevoke(assignment)}
        onChangeStatus={(nextStatus) => void onChangeStatus(nextStatus)}
      />
      <CreateUserDialog
        open={createOpen}
        active={active}
        roles={grantableRoles}
        onClose={() => setCreateOpen(false)}
        onCreated={onCreated}
      />
      <AddAccessDialog
        open={addAccessOpen}
        user={addAccessFor}
        active={active}
        roles={grantableRoles}
        currentUserId={currentUser?.userId}
        onClose={() => setAddAccessOpen(false)}
        onGranted={onGranted}
      />
    </>
  )
}
