import { Link } from 'react-router-dom'
import { EntityStatusBadge } from '../organization/EntityStatusBadge'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { MAX_CATEGORY_DEPTH, type CategoryRow } from '../../../features/catalog/categoryTree'
import type { AdminCategory } from '../../../integrations/backend/ecommerce/category.types'
import { formatDateTime } from '../../../utils/formatDate'

export type CategoryRowCallbacks = {
  onToggleStatus: (category: AdminCategory) => void
  onDelete: (category: AdminCategory) => void
  onMove: (category: AdminCategory, siblingIds: string[], direction: -1 | 1) => void
}

type CategoryTableProps = CategoryRowCallbacks & {
  rows: CategoryRow[]
  showPath: boolean
  canManage: boolean
  busyCategoryId: string | null
  onToggle: (categoryId: string) => void
}

const OTHER_STORE_TOOLTIP = 'Created by another store'
const actionButtonClass =
  'font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-text-secondary disabled:no-underline'

type CategoryRowActionsProps = CategoryRowCallbacks & {
  row: CategoryRow
  canManage: boolean
  busy: boolean
}

function deleteBlockedReason(category: AdminCategory): string | undefined {
  if (!category.canEdit) return OTHER_STORE_TOOLTIP
  if (category.childCount > 0 || category.productCount > 0) {
    return 'Move or delete its products and subcategories first.'
  }
  return undefined
}

function CategoryRowActions({ row, canManage, busy, onToggleStatus, onDelete, onMove }: CategoryRowActionsProps) {
  const { category, siblingIds, siblingsEditable } = row
  const editable = canManage && category.canEdit
  const canAddChild = canManage && category.depth < MAX_CATEGORY_DEPTH && category.status === 'ACTIVE'
  const lockedTooltip = canManage && !category.canEdit ? OTHER_STORE_TOOLTIP : undefined
  const deleteReason = deleteBlockedReason(category)
  const siblingIndex = siblingIds?.indexOf(category.id) ?? -1
  const showMove = canManage && siblingIds !== null && siblingIds.length > 1
  const moveTooltip = siblingsEditable ? undefined : 'Some categories at this level were created by another store'

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 whitespace-nowrap">
      <Link className="font-semibold text-primary hover:underline" to={ADMIN_ROUTES.categoryEdit(category.id)} title={lockedTooltip}>
        {editable ? 'Edit' : 'View'}
      </Link>
      {canAddChild && (
        <Link className="font-semibold text-primary hover:underline" to={ADMIN_ROUTES.categoryNew(category.id)}>
          Add subcategory
        </Link>
      )}
      {canManage && (
        <>
          <button
            type="button"
            className={actionButtonClass}
            disabled={busy || !category.canEdit}
            title={lockedTooltip}
            onClick={() => onToggleStatus(category)}
          >
            {category.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
          <button
            type="button"
            className={`${actionButtonClass} text-red-600`}
            disabled={busy || deleteReason !== undefined}
            title={deleteReason}
            onClick={() => onDelete(category)}
          >
            Delete
          </button>
        </>
      )}
      {showMove && siblingIds && (
        <span className="inline-flex gap-1">
          <button
            type="button"
            className={actionButtonClass}
            disabled={busy || !siblingsEditable || siblingIndex <= 0}
            title={moveTooltip}
            aria-label={`Move ${category.name} up`}
            onClick={() => onMove(category, siblingIds, -1)}
          >
            ↑
          </button>
          <button
            type="button"
            className={actionButtonClass}
            disabled={busy || !siblingsEditable || siblingIndex >= siblingIds.length - 1}
            title={moveTooltip}
            aria-label={`Move ${category.name} down`}
            onClick={() => onMove(category, siblingIds, 1)}
          >
            ↓
          </button>
        </span>
      )}
    </div>
  )
}

function CategoryThumbnail({ name, imageUrl }: { name: string; imageUrl?: string | null }) {
  if (imageUrl) {
    return <img src={imageUrl} alt="" className="h-8 w-8 shrink-0 rounded-md border border-line object-cover" />
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-soft-green text-xs font-semibold text-primary"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export function CategoryTable({
  rows,
  showPath,
  canManage,
  busyCategoryId,
  onToggle,
  ...callbacks
}: CategoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-text-secondary">
            <th className="px-2 py-3 font-semibold">Name</th>
            <th className="px-2 py-3 font-semibold">Slug</th>
            <th className="px-2 py-3 text-right font-semibold">Products</th>
            <th className="px-2 py-3 text-right font-semibold">Subcategories</th>
            <th className="px-2 py-3 font-semibold">Status</th>
            <th className="px-2 py-3 font-semibold">Updated</th>
            <th className="px-2 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const { category, indent, hasChildren, expanded } = row
            return (
              <tr key={category.id} className="border-b border-line/70">
                <td className="px-2 py-3">
                  <div className="flex min-w-0 items-center gap-2" style={{ paddingLeft: `${indent * 1.5}rem` }}>
                    {hasChildren ? (
                      <button
                        type="button"
                        className="h-6 w-6 shrink-0 rounded border border-line text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        onClick={() => onToggle(category.id)}
                        aria-expanded={expanded}
                        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${category.name}`}
                      >
                        {expanded ? '−' : '+'}
                      </button>
                    ) : (
                      <span className="w-6 shrink-0" />
                    )}
                    <CategoryThumbnail name={category.name} imageUrl={category.imageUrl} />
                    <div className="min-w-0">
                      <p className="font-medium text-text-primary">{category.name}</p>
                      {showPath && category.depth > 1 && (
                        <p className="truncate text-xs text-text-secondary">{category.path}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-2 py-3 text-text-secondary">{category.slug}</td>
                <td className="px-2 py-3 text-right tabular-nums">{category.productCount}</td>
                <td className="px-2 py-3 text-right tabular-nums">{category.childCount}</td>
                <td className="px-2 py-3">
                  <EntityStatusBadge status={category.status} />
                </td>
                <td className="whitespace-nowrap px-2 py-3 text-text-secondary">
                  {formatDateTime(category.updatedDate ?? category.createdDate)}
                </td>
                <td className="px-2 py-3">
                  <CategoryRowActions
                    row={row}
                    canManage={canManage}
                    busy={busyCategoryId !== null}
                    {...callbacks}
                  />
                </td>
              </tr>
              )
          })}
        </tbody>
      </table>
    </div>
  )
}
