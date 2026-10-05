import { BackendApiError } from '../../integrations/backend'
import type { ReorderCategoryItem } from '../../integrations/backend/ecommerce/category.types'
import { friendlyApiError } from '../../utils/organizationLabels'

const SORT_ORDER_STEP = 10

/** Moves one category among its siblings and renumbers the level so ties (all sortOrder 0) still reorder. */
export function buildSiblingReorder(
  siblingIds: string[],
  categoryId: string,
  direction: -1 | 1,
): ReorderCategoryItem[] | null {
  const index = siblingIds.indexOf(categoryId)
  const target = index + direction
  if (index < 0 || target < 0 || target >= siblingIds.length) return null
  const ordered = [...siblingIds]
  ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
  return ordered.map((id, position) => ({ id, sortOrder: (position + 1) * SORT_ORDER_STEP }))
}

export function toCategoryActionError(err: unknown, fallback: string): string {
  if (!(err instanceof BackendApiError)) return fallback
  switch (err.code) {
    case 'CATEGORY_IN_USE':
      return 'Move or delete its products and subcategories first.'
    case 'CATEGORY_EDIT_NOT_ALLOWED':
      return 'This category was created by another store and cannot be changed here.'
    default:
      return err.status === 400 || err.status === 409
        ? err.message || fallback
        : friendlyApiError(err.message, err.status)
  }
}
