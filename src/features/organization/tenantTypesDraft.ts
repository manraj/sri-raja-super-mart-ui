import type {
  BusinessDomain,
  TenantConfiguration,
  UpdateTenantConfigurationPayload,
} from '../../integrations/backend/organization/organization.types'

/** Label overrides of one allowed type; blank keeps the catalog name. */
export type TypeLabelDraft = { label: string; pluralLabel: string }

export type TenantTypesDraft = {
  businessDomainCode: string
  /** Allowed types by type code. */
  selected: Record<string, TypeLabelDraft>
}

const NO_OVERRIDE: TypeLabelDraft = { label: '', pluralLabel: '' }

export function draftFromConfiguration(configuration: TenantConfiguration): TenantTypesDraft {
  return {
    businessDomainCode: configuration.businessDomainCode,
    selected: Object.fromEntries(
      configuration.types.map((type) => [
        type.typeCode,
        { label: type.label ?? '', pluralLabel: type.pluralLabel ?? '' },
      ]),
    ),
  }
}

/** Switching domain starts again from its template, without label overrides. */
export function draftFromDomain(domain: BusinessDomain): TenantTypesDraft {
  return {
    businessDomainCode: domain.code,
    selected: Object.fromEntries(domain.typeCodes.map((code) => [code, NO_OVERRIDE])),
  }
}

export function toggleType(draft: TenantTypesDraft, typeCode: string, allowed: boolean): TenantTypesDraft {
  const selected = { ...draft.selected }
  if (allowed) selected[typeCode] = NO_OVERRIDE
  else delete selected[typeCode]
  return { ...draft, selected }
}

export function setTypeLabel(
  draft: TenantTypesDraft,
  typeCode: string,
  field: keyof TypeLabelDraft,
  value: string,
): TenantTypesDraft {
  const current = draft.selected[typeCode] ?? NO_OVERRIDE
  return { ...draft, selected: { ...draft.selected, [typeCode]: { ...current, [field]: value } } }
}

export function draftToPayload(draft: TenantTypesDraft): UpdateTenantConfigurationPayload {
  return {
    businessDomainCode: draft.businessDomainCode,
    types: Object.entries(draft.selected).map(([typeCode, labels]) => ({
      typeCode,
      label: labels.label.trim() || undefined,
      pluralLabel: labels.pluralLabel.trim() || undefined,
    })),
  }
}
