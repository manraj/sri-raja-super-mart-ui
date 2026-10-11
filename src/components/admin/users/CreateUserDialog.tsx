import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { FormField, PrimaryButton, StatusMessage } from '../../common'
import { scopeTrail } from '../../../features/accessScope/accessScopeUtils'
import { EMPTY_PLACE_SELECTION, placeFor, type PlaceSelection } from '../../../features/users/accessGrant'
import { BackendApiError } from '../../../integrations/backend'
import { createAdminUser } from '../../../integrations/backend/users/adminUserApi'
import type { AdminUser, GrantableRole } from '../../../integrations/backend/users/adminUser.types'
import type { AccessScope } from '../../../types/user'
import { friendlyApiError } from '../../../utils/organizationLabels'
import { RoleAndPlaceFields } from './RoleAndPlaceFields'

const MIN_PASSWORD_LENGTH = 8

type AccountFields = {
  username: string
  email: string
  displayName: string
  temporaryPassword: string
}

const EMPTY_ACCOUNT: AccountFields = { username: '', email: '', displayName: '', temporaryPassword: '' }

type CreateUserDialogProps = {
  open: boolean
  active: AccessScope
  roles: GrantableRole[]
  onClose: () => void
  onCreated: (user: AdminUser) => void
}

function createErrorText(err: unknown): string {
  if (!(err instanceof BackendApiError)) return 'Could not create the user.'
  const lower = err.message.toLowerCase()
  if (err.status === 409 && lower.includes('username')) return 'That username is already taken.'
  if (err.status === 409 && lower.includes('email')) return 'That email is already registered.'
  return friendlyApiError(err.message, err.status)
}

export function CreateUserDialog({ open, active, roles, onClose, onCreated }: CreateUserDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [account, setAccount] = useState<AccountFields>(EMPTY_ACCOUNT)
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
    setAccount(EMPTY_ACCOUNT)
    setRoleCode('')
    setSelection(EMPTY_PLACE_SELECTION)
    setError('')
  }, [open])

  const role = roles.find((candidate) => candidate.roleCode === roleCode)
  const place = role ? placeFor(active, role.level, selection) : null
  const accountComplete =
    Boolean(account.username.trim() && account.email.trim() && account.displayName.trim()) &&
    account.temporaryPassword.length >= MIN_PASSWORD_LENGTH

  const setField = (field: keyof AccountFields) => (event: ChangeEvent<HTMLInputElement>) =>
    setAccount((current) => ({ ...current, [field]: event.target.value }))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!role || !place || !accountComplete || busy) return
    setBusy(true)
    setError('')
    try {
      const created = await createAdminUser({
        username: account.username.trim(),
        email: account.email.trim(),
        displayName: account.displayName.trim(),
        temporaryPassword: account.temporaryPassword,
        roleCode: role.roleCode,
        tenantId: place.tenantId ?? null,
        organizationId: place.organizationId ?? null,
        organizationUnitId: place.organizationUnitId ?? null,
      })
      onCreated(created)
      onClose()
    } catch (err) {
      setError(createErrorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="createUserTitle"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-text-primary shadow-xl backdrop:bg-black/40"
    >
      {open && (
        <div className="max-h-[85vh] overflow-y-auto p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="createUserTitle" className="text-lg font-semibold">
                Create user
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                New account with a role inside{' '}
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

          <form onSubmit={(event) => void onSubmit(event)} className="mt-4">
            <FormField
              id="create-user-display-name"
              label="Full name"
              value={account.displayName}
              onChange={setField('displayName')}
              disabled={busy}
              required
              maxLength={150}
              autoComplete="off"
            />
            <FormField
              id="create-user-username"
              label="Username"
              value={account.username}
              onChange={setField('username')}
              disabled={busy}
              required
              maxLength={100}
              autoComplete="off"
            />
            <FormField
              id="create-user-email"
              label="Email"
              type="email"
              value={account.email}
              onChange={setField('email')}
              disabled={busy}
              required
              maxLength={255}
              autoComplete="off"
            />
            <FormField
              id="create-user-password"
              label="Temporary password"
              type="text"
              value={account.temporaryPassword}
              onChange={setField('temporaryPassword')}
              disabled={busy}
              required
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={100}
              autoComplete="off"
            />
            <p className="-mt-2 mb-4 text-xs text-text-secondary">
              At least {MIN_PASSWORD_LENGTH} characters. Share it with the person; they must choose a new password at
              first sign-in.
            </p>

            <div className="grid gap-4">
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
                label={busy ? 'Creating…' : 'Create user'}
                disabled={busy || !role || !place || !accountComplete}
              />
            </div>
          </form>

          <StatusMessage message={error} type="error" />
        </div>
      )}
    </dialog>
  )
}
