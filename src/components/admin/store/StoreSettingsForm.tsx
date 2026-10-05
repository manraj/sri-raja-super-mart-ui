import { useMemo, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import { updateOnlineStore } from '../../../integrations/backend/ecommerce/storeApi'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'
import {
  storeApiErrorMessage,
  toStoreProfilePayload,
  toStoreProfileValues,
  validateStoreProfile,
  type StoreProfileErrors,
  type StoreProfileValues,
} from '../../../features/store/storeProfileForm'
import { StoreProfileFields } from './StoreProfileFields'

type StoreSettingsFormProps = {
  store: OnlineStore
  canManage: boolean
  onSaved: (store: OnlineStore) => void
}

export function StoreSettingsForm({ store, canManage, onSaved }: StoreSettingsFormProps) {
  const [values, setValues] = useState<StoreProfileValues>(() => toStoreProfileValues(store))
  const [initial, setInitial] = useState<StoreProfileValues>(() => toStoreProfileValues(store))
  const [fieldErrors, setFieldErrors] = useState<StoreProfileErrors>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [syncedStore, setSyncedStore] = useState(store)

  if (syncedStore !== store) {
    const next = toStoreProfileValues(store)
    setSyncedStore(store)
    setValues(next)
    setInitial(next)
    setFieldErrors({})
    setError('')
    if (syncedStore.storeId !== store.storeId) setSuccess('')
  }

  const isDirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initial), [values, initial])
  useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  const onChange = (next: StoreProfileValues) => {
    setValues(next)
    setSuccess('')
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canManage || saving) return
    const errors = validateStoreProfile(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setError('')
    try {
      const saved = await updateOnlineStore(store.storeId, {
        ...toStoreProfilePayload(values),
        version: store.version,
      })
      onSaved(saved)
      setSuccess('Store settings saved.')
    } catch (err) {
      setError(storeApiErrorMessage(err, 'Unable to save store settings.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <CardContainer className="mb-6">
      <h2 className="mb-4 text-lg font-semibold">Store Profile</h2>
      {!canManage && (
        <p className="mb-4 text-sm text-text-secondary">You can view these settings. Ask a store admin to change them.</p>
      )}
      <form onSubmit={(e) => void onSubmit(e)}>
        <StoreProfileFields
          key={store.storeId}
          values={values}
          errors={fieldErrors}
          onChange={onChange}
          disabled={!canManage}
        />
        {canManage && (
          <div className="mt-4 flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Saving…' : 'Save Settings'} type="submit" disabled={saving || !isDirty} />
            <PrimaryButton
              label="Reset"
              variant="secondary"
              onClick={() => onChange(initial)}
              disabled={saving || !isDirty}
            />
          </div>
        )}
      </form>
      <StatusMessage message={error} type="error" />
      <StatusMessage message={success} />
    </CardContainer>
  )
}
