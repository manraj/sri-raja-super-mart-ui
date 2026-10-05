import { BackendApiError } from '../../integrations/backend'
import type { OnlineStore } from '../../integrations/backend/ecommerce/store.types'
import { friendlyApiError } from '../../utils/organizationLabels'

export type StoreProfileValues = {
  displayName: string
  slug: string
  phone: string
  email: string
  minOrderAmount: string
  deliveryFee: string
  codEnabled: boolean
}

export type StoreProfileErrors = Partial<Record<keyof StoreProfileValues, string>>

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_MAX_LENGTH = 80
const DISPLAY_NAME_MAX_LENGTH = 150

export const EMPTY_STORE_PROFILE: StoreProfileValues = {
  displayName: '',
  slug: '',
  phone: '',
  email: '',
  minOrderAmount: '0',
  deliveryFee: '0',
  codEnabled: true,
}

export function toStoreProfileValues(store: OnlineStore): StoreProfileValues {
  return {
    displayName: store.displayName,
    slug: store.slug,
    phone: store.phone ?? '',
    email: store.email ?? '',
    minOrderAmount: String(store.minOrderAmount ?? 0),
    deliveryFee: String(store.deliveryFee ?? 0),
    codEnabled: store.codEnabled,
  }
}

function amountError(value: string, label: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return `${label} is required.`
  const amount = Number(trimmed)
  if (!Number.isFinite(amount) || amount < 0) return `${label} must be zero or more.`
  return undefined
}

export function validateStoreProfile(values: StoreProfileValues): StoreProfileErrors {
  const errors: StoreProfileErrors = {}
  const displayName = values.displayName.trim()
  if (displayName.length < 2) errors.displayName = 'Display name must be at least 2 characters.'
  else if (displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Display name must be at most ${DISPLAY_NAME_MAX_LENGTH} characters.`
  }

  const slug = values.slug.trim()
  if (!slug) errors.slug = 'Slug is required.'
  else if (slug.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(slug)) {
    errors.slug = 'Use lowercase letters, numbers and single hyphens (max 80).'
  }

  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  const minOrderError = amountError(values.minOrderAmount, 'Minimum order')
  if (minOrderError) errors.minOrderAmount = minOrderError
  const deliveryFeeError = amountError(values.deliveryFee, 'Delivery fee')
  if (deliveryFeeError) errors.deliveryFee = deliveryFeeError
  return errors
}

export function toStoreProfilePayload(values: StoreProfileValues) {
  return {
    displayName: values.displayName.trim(),
    slug: values.slug.trim(),
    phone: values.phone.trim() || undefined,
    email: values.email.trim() || undefined,
    minOrderAmount: Number(values.minOrderAmount),
    deliveryFee: Number(values.deliveryFee),
    codEnabled: values.codEnabled,
  }
}

/** Store endpoints return actionable 400/409 messages (slug taken, stale version), so show them as-is. */
export function storeApiErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof BackendApiError)) return fallback
  if (err.status === 400 || err.status === 409) return err.message || fallback
  return friendlyApiError(err.message, err.status)
}
