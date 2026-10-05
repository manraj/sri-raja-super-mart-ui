import { useEffect, useMemo, useState } from 'react'
import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import { enableOnlineStore } from '../../../integrations/backend/ecommerce/storeApi'
import type { OnlineStore } from '../../../integrations/backend/ecommerce/store.types'
import { listOrganizationUnits } from '../../../integrations/backend/organization/organizationApi'
import type { OrganizationUnit } from '../../../integrations/backend/organization/organization.types'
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

const UNIT_LIST_SIZE = 100

type EnableOnlineStoreFormProps = {
  enabledStoreIds: string[]
  onEnabled: (store: OnlineStore) => void
  onCancel?: () => void
  /** Store to preselect, e.g. the store the session works in. Must not already sell online. */
  initialUnitId?: string
}

function profileForUnit(unit: OrganizationUnit): StoreProfileValues {
  return { ...EMPTY_STORE_PROFILE, displayName: unit.name, slug: slugify(unit.name) }
}

export function EnableOnlineStoreForm({
  enabledStoreIds,
  onEnabled,
  onCancel,
  initialUnitId,
}: EnableOnlineStoreFormProps) {
  const [units, setUnits] = useState<OrganizationUnit[]>([])
  const [loadingUnits, setLoadingUnits] = useState(true)
  const [unitId, setUnitId] = useState('')
  const [values, setValues] = useState<StoreProfileValues>(EMPTY_STORE_PROFILE)
  const [fieldErrors, setFieldErrors] = useState<StoreProfileErrors>({})
  const [unitError, setUnitError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void listOrganizationUnits({ status: 'ACTIVE', size: UNIT_LIST_SIZE })
      .then((page) => {
        setUnits(page.items)
        const initialUnit = page.items.find((unit) => unit.id === initialUnitId && unit.status === 'ACTIVE')
        if (initialUnit) {
          setUnitId(initialUnit.id)
          setValues(profileForUnit(initialUnit))
        }
      })
      .catch((err) => setError(storeApiErrorMessage(err, 'Unable to load stores.')))
      .finally(() => setLoadingUnits(false))
  }, [initialUnitId])

  const availableUnits = useMemo(
    () => units.filter((unit) => unit.status === 'ACTIVE' && !enabledStoreIds.includes(unit.id)),
    [units, enabledStoreIds],
  )

  const onSelectUnit = (nextUnitId: string) => {
    setUnitId(nextUnitId)
    setUnitError('')
    const unit = availableUnits.find((candidate) => candidate.id === nextUnitId)
    if (unit) {
      setValues((prev) => ({ ...prev, displayName: unit.name, slug: slugify(unit.name) }))
    }
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return
    const errors = validateStoreProfile(values)
    setFieldErrors(errors)
    setUnitError(unitId ? '' : 'Select a store.')
    if (!unitId || Object.keys(errors).length > 0) return

    setSaving(true)
    setError('')
    try {
      const store = await enableOnlineStore({ organizationUnitId: unitId, ...toStoreProfilePayload(values) })
      onEnabled(store)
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
        Pick an active store from your organization. It starts closed so you can finish setup before customers see it.
      </p>
      {loadingUnits ? (
        <p className="text-sm text-text-secondary">Loading stores…</p>
      ) : availableUnits.length === 0 ? (
        <p className="text-sm text-text-secondary">
          Every active store already has an online store. Add a store under Organization → Stores first.
        </p>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)}>
          <div className="mb-4">
            <label htmlFor="enableStoreUnit" className="mb-1.5 block text-sm font-medium text-text-primary">
              Store
            </label>
            <select
              id="enableStoreUnit"
              value={unitId}
              onChange={(e) => onSelectUnit(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Select a store…</option>
              {availableUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.unitCode})
                </option>
              ))}
            </select>
            {unitError && <p className="mt-1 text-xs text-red-600">{unitError}</p>}
          </div>
          <StoreProfileFields values={values} errors={fieldErrors} onChange={setValues} autoSlug />
          <div className="mt-4 flex flex-wrap gap-3">
            <PrimaryButton label={saving ? 'Enabling…' : 'Enable Online Store'} type="submit" disabled={saving} />
            {onCancel && <PrimaryButton label="Cancel" variant="secondary" onClick={onCancel} />}
          </div>
        </form>
      )}
      <StatusMessage message={error} type="error" />
    </CardContainer>
  )
}
