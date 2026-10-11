import type { AdminUser } from '../../../integrations/backend/users/adminUser.types'
import { formatDateTime } from '../../../utils/formatDate'
import { EntityStatusBadge } from '../organization/EntityStatusBadge'
import { UserAccessChips } from './UserAccessChips'

type UsersTableProps = {
  users: AdminUser[]
  onSelect: (user: AdminUser) => void
}

export function UsersTable({ users, onSelect }: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-text-secondary">
            <th className="px-2 py-3 font-semibold">Name</th>
            <th className="px-2 py-3 font-semibold">Email</th>
            <th className="px-2 py-3 font-semibold">Access</th>
            <th className="px-2 py-3 font-semibold">Status</th>
            <th className="px-2 py-3 font-semibold">Last login</th>
            <th className="px-2 py-3 font-semibold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-line/70 align-top">
              <td className="px-2 py-3">
                <span className="block font-medium text-text-primary">{user.displayName || user.username}</span>
                <span className="block text-xs text-text-secondary">@{user.username}</span>
              </td>
              <td className="px-2 py-3 break-all">{user.email}</td>
              <td className="min-w-48 px-2 py-3">
                <UserAccessChips assignments={user.assignments} />
              </td>
              <td className="px-2 py-3">
                <EntityStatusBadge status={user.status} />
              </td>
              <td className="whitespace-nowrap px-2 py-3">{formatDateTime(user.lastLoginAt)}</td>
              <td className="px-2 py-3 text-right">
                <button
                  type="button"
                  onClick={() => onSelect(user)}
                  className="rounded-lg px-2 py-1 font-semibold text-primary hover:bg-soft-green/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
