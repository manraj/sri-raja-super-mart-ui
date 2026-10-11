import { scopeName } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { EMPTY_PLACE_SELECTION, placePickersFor, type PlaceSelection } from '../../../features/users/accessGrant'
import type { GrantableRole } from '../../../integrations/backend/users/adminUser.types'
import type { AccessScope } from '../../../types/user'
import { AccessPlacePicker } from './AccessPlacePicker'

const selectClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60'

type RoleAndPlaceFieldsProps = {
  active: AccessScope
  roles: GrantableRole[]
  roleCode: string
  selection: PlaceSelection
  disabled: boolean
  onRoleChange: (roleCode: string) => void
  onSelectionChange: (selection: PlaceSelection) => void
}

function isFixedPlace(active: AccessScope, role: GrantableRole): boolean {
  const pickers = placePickersFor(active, role.level)
  return !pickers.tenant && !pickers.organization && !pickers.unit
}

/** Role select plus the tenant / organization / unit pickers the role's level still needs. */
export function RoleAndPlaceFields({
  active,
  roles,
  roleCode,
  selection,
  disabled,
  onRoleChange,
  onSelectionChange,
}: RoleAndPlaceFieldsProps) {
  const role = roles.find((candidate) => candidate.roleCode === roleCode)
  const { levelLabel, roleLabel } = useNodeLabels()

  return (
    <>
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-text-secondary">Role</span>
        <select
          className={selectClass}
          value={roleCode}
          disabled={disabled}
          onChange={(event) => {
            onRoleChange(event.target.value)
            onSelectionChange(EMPTY_PLACE_SELECTION)
          }}
        >
          <option value="">Select a role…</option>
          {roles.map((candidate) => (
            <option key={candidate.roleCode} value={candidate.roleCode}>
              {roleLabel(candidate.roleCode)} ({levelLabel(candidate.level)} level)
            </option>
          ))}
        </select>
      </label>

      {role && (
        <AccessPlacePicker
          active={active}
          level={role.level}
          selection={selection}
          disabled={disabled}
          onChange={onSelectionChange}
        />
      )}

      {role && isFixedPlace(active, role) && (
        <p className="text-sm text-text-secondary">
          Granted in <span className="font-semibold text-text-primary">{scopeName(active)}</span>
        </p>
      )}
    </>
  )
}
