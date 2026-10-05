import { BackendApiError } from '../../integrations/backend'
import type {
  AdminCategory,
  SaveCategoryPayload,
} from '../../integrations/backend/ecommerce/category.types'
import { friendlyApiError } from '../../utils/organizationLabels'

export type CategoryFormValues = {
  name: string
  slug: string
  parentId: string
  description: string
  imageUrl: string
  sortOrder: string
  active: boolean
}

export type CategoryFormErrors = Partial<Record<keyof CategoryFormValues, string>>

export const CATEGORY_NAME_MAX_LENGTH = 120
export const CATEGORY_SLUG_MAX_LENGTH = 120
const NAME_MIN_LENGTH = 2
const SORT_ORDER_MAX = 100000
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function emptyCategoryValues(parentId = ''): CategoryFormValues {
  return { name: '', slug: '', parentId, description: '', imageUrl: '', sortOrder: '0', active: true }
}

export function toCategoryValues(category: AdminCategory): CategoryFormValues {
  return {
    name: category.name,
    slug: category.slug,
    parentId: category.parentId ?? '',
    description: category.description ?? '',
    imageUrl: category.imageUrl ?? '',
    sortOrder: String(category.sortOrder),
    active: category.status === 'ACTIVE',
  }
}

export function validateCategory(values: CategoryFormValues): CategoryFormErrors {
  const errors: CategoryFormErrors = {}
  const name = values.name.trim()
  if (name.length < NAME_MIN_LENGTH || name.length > CATEGORY_NAME_MAX_LENGTH) {
    errors.name = `Name must be ${NAME_MIN_LENGTH}–${CATEGORY_NAME_MAX_LENGTH} characters.`
  }

  const slug = values.slug.trim()
  if (slug && (slug.length > CATEGORY_SLUG_MAX_LENGTH || !SLUG_PATTERN.test(slug))) {
    errors.slug = 'Use lowercase letters, numbers and single hyphens.'
  }

  const sortOrder = Number(values.sortOrder.trim())
  if (!values.sortOrder.trim() || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > SORT_ORDER_MAX) {
    errors.sortOrder = `Enter a whole number from 0 to ${SORT_ORDER_MAX}.`
  }
  return errors
}

export function toCategoryPayload(values: CategoryFormValues): SaveCategoryPayload {
  return {
    name: values.name.trim(),
    slug: values.slug.trim() || undefined,
    parentId: values.parentId || null,
    description: values.description.trim() || undefined,
    imageUrl: values.imageUrl.trim() || undefined,
    sortOrder: Number(values.sortOrder.trim()),
    status: values.active ? 'ACTIVE' : 'INACTIVE',
  }
}

export type CategorySaveError = {
  fieldErrors: CategoryFormErrors
  message: string
  isStale: boolean
}

const FIELD_ERRORS_BY_CODE: Record<string, CategoryFormErrors> = {
  CATEGORY_NAME_EXISTS: { name: 'A category with this name already exists under the same parent.' },
  CATEGORY_SLUG_EXISTS: { slug: 'This slug is already used by another category.' },
  CATEGORY_SLUG_INVALID: { slug: 'Use lowercase letters, numbers and single hyphens.' },
  CATEGORY_PARENT_INVALID: { parentId: 'Choose an active parent category.' },
  CATEGORY_DEPTH_EXCEEDED: { parentId: 'Categories can be at most 3 levels deep.' },
  CATEGORY_CYCLE: { parentId: 'A category cannot be moved under itself or its subcategories.' },
}

export function toCategorySaveError(err: unknown): CategorySaveError {
  if (!(err instanceof BackendApiError)) {
    return { fieldErrors: {}, message: 'Unable to save the category.', isStale: false }
  }
  const fieldErrors = (err.code && FIELD_ERRORS_BY_CODE[err.code]) || {}
  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, message: '', isStale: false }
  }
  if (err.code === 'OPTIMISTIC_LOCK') {
    return {
      fieldErrors: {},
      message: 'Someone else changed this category. Reload to get the latest version, then reapply your changes.',
      isStale: true,
    }
  }
  if (err.code === 'CATEGORY_EDIT_NOT_ALLOWED') {
    return { fieldErrors: {}, message: 'This category was created by another store and cannot be edited here.', isStale: false }
  }
  const message = err.status === 400 || err.status === 409 ? err.message : friendlyApiError(err.message, err.status)
  return { fieldErrors: {}, message: message || 'Unable to save the category.', isStale: false }
}
