import { scopeName } from '../../../features/accessScope/accessScopeUtils'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import type { AdminUserAssignment } from '../../../integrations/backend/users/adminUser.types'

type UserAccessChipsProps = {
  assignments: AdminUserAssignment[]
  maxVisible?: number
}

/** "Role · Place" chips, e.g. "Staff · Anna Nagar"; platform-wide roles show the role alone. */
export function UserAccessChips({ assignments, maxVisible = 3 }: UserAccessChipsProps) {
  const { roleLabel } = useNodeLabels()
  if (assignments.length === 0) return <span className="text-text-secondary">—</span>

  const visible = assignments.slice(0, maxVisible)
  const hiddenCount = assignments.length - visible.length

  return (
    <ul className="flex flex-wrap gap-1.5">
      {visible.map(({ assignmentId, roleCode, scope }) => (
        <li
          key={assignmentId}
          className="inline-flex max-w-full items-center gap-1 rounded-full bg-soft-green px-2.5 py-0.5 text-xs font-medium text-primary"
        >
          <span className="whitespace-nowrap">{roleLabel(roleCode)}</span>
          {scope.level !== 'PLATFORM' && (
            <span className="truncate text-text-secondary">· {scopeName(scope)}</span>
          )}
        </li>
      ))}
      {hiddenCount > 0 && (
        <li className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          +{hiddenCount} more
        </li>
      )}
    </ul>
  )
}
