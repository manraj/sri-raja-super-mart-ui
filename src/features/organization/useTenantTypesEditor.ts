import { useState } from 'react'
import { BackendApiError } from '../../integrations/backend'
import { updateTenantConfiguration } from '../../integrations/backend/organization/organizationApi'
import type { BusinessDomain } from '../../integrations/backend/organization/organization.types'
import { friendlyApiError } from '../../utils/organizationLabels'
import {
  draftFromConfiguration,
  draftFromDomain,
  draftToPayload,
  setTypeLabel,
  toggleType,
  type TenantTypesDraft,
  type TypeLabelDraft,
} from './tenantTypesDraft'
import { storeTenantConfiguration, useTenantConfiguration } from './useTenantConfiguration'

/** View and edit a tenant's business domain and allowed types; a save updates every label at once. */
export function useTenantTypesEditor(tenantId: string) {
  const { configuration, loading, error: loadError } = useTenantConfiguration(tenantId)
  const [draft, setDraft] = useState<TenantTypesDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const startEditing = () => {
    if (!configuration) return
    setDraft(draftFromConfiguration(configuration))
    setError('')
    setMessage('')
  }

  const cancel = () => {
    setDraft(null)
    setError('')
  }

  const chooseDomain = (domain: BusinessDomain) => setDraft(draftFromDomain(domain))

  const allowType = (typeCode: string, allowed: boolean) =>
    setDraft((current) => (current ? toggleType(current, typeCode, allowed) : current))

  const editLabel = (typeCode: string, field: keyof TypeLabelDraft, value: string) =>
    setDraft((current) => (current ? setTypeLabel(current, typeCode, field, value) : current))

  const save = async () => {
    if (!draft || saving) return
    if (Object.keys(draft.selected).length === 0) {
      setError('Allow at least one type.')
      return
    }
    setSaving(true)
    setError('')
    try {
      storeTenantConfiguration(await updateTenantConfiguration(tenantId, draftToPayload(draft)))
      setDraft(null)
      setMessage('Types saved.')
    } catch (err) {
      setError(
        err instanceof BackendApiError ? friendlyApiError(err.message, err.status) : 'Unable to save types.',
      )
    } finally {
      setSaving(false)
    }
  }

  return {
    configuration,
    loading,
    loadError,
    draft,
    saving,
    error,
    message,
    startEditing,
    cancel,
    chooseDomain,
    allowType,
    editLabel,
    save,
  }
}
