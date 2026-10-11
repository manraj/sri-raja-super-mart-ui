import { useState } from 'react'
import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import { enableOnlineStore } from '../../../integrations/backend/ecommerce/storeApi'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'
import {
  EMPTY_STORE_PROFILE,
  storeApiErrorMessage,
  toStoreProfilePayload,
  validateStoreProfile,
  type StoreProfileErrors,
  type StoreProfileValues,
} from '../../../features/store/storeProfileForm'
import { slugify } from '../../../utils/slugify'
import { StoreProfileFields } from './StoreProfileFields'

type EnableOnlineStoreFormProps = {
  /** The store (organization) the session works in. */
  organizationId: string
  /** Prefills the customer-facing name and slug. */
  defaultName?: string
  onEnabled: (store: OnlineStore) => void
}

function initialProfile(name: string): StoreProfileValues {
  return name ? { ...EMPTY_STORE_PROFILE, displayName: name, slug: slugify(name) } : EMPTY_STORE_PROFILE
}

export function EnableOnlineStoreForm({ organizationId, defaultName = '', onEnabled }: EnableOnlineStoreFormProps) {
  const [values, setValues] = useState<StoreProfileValues>(() => initialProfile(defaultName))
  const [fieldErrors, setFieldErrors] = useState<StoreProfileErrors>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return
    const errors = validateStoreProfile(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setError('')
    try {
      onEnabled(await enableOnlineStore({ organizationId, ...toStoreProfilePayload(values) }))
    } catch (err) {
      setError(storeApiErrorMessage(err, 'Unable to enable online store.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <CardContainer className="mb-6">
      <h2 className="text-lg font-semibold">Enable Online Store</h2>
      <p className="mb-4 text-sm text-text-secondary">
        This store is not selling online yet. It starts closed so you can finish setup before customers see it.
      </p>
      <form onSubmit={(e) => void onSubmit(e)}>
        <StoreProfileFields values={values} errors={fieldErrors} onChange={setValues} autoSlug />
        <div className="mt-4">
          <PrimaryButton label={saving ? 'Enabling…' : 'Enable Online Store'} type="submit" disabled={saving} />
        </div>
      </form>
      <StatusMessage message={error} type="error" />
    </CardContainer>
  )
}
