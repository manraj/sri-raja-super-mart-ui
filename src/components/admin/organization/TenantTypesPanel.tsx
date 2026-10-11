import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import { useNodeTypeCatalog } from '../../../features/organization/useNodeTypeCatalog'
import { useTenantTypesEditor } from '../../../features/organization/useTenantTypesEditor'
import {
  ONLINE_STORE_CAPABILITY,
  type NodeLevel,
  type NodeType,
} from '../../../integrations/backend/organization/organization.types'

interface TenantTypesPanelProps {
  tenantId: string
  /** Only the platform owner changes a tenant's domain and types; everyone else sees them read-only. */
  canEdit: boolean
}

const LEVELS: { level: NodeLevel; title: string }[] = [
  { level: 'ORGANIZATION', title: 'Organization level' },
  { level: 'ORGANIZATION_UNIT', title: 'Unit level' },
]

const inputClass = 'w-full min-w-0 rounded-lg border border-slate-300 px-2 py-1.5 text-sm'

function capabilityText(capabilities: string[]): string {
  return capabilities.includes(ONLINE_STORE_CAPABILITY) ? 'Online store' : '—'
}

export function TenantTypesPanel({ tenantId, canEdit }: TenantTypesPanelProps) {
  const catalog = useNodeTypeCatalog()
  const editor = useTenantTypesEditor(tenantId)
  const { configuration, draft } = editor

  const domainName = (code: string | undefined) =>
    catalog.domains.find((domain) => domain.code === code)?.name ?? code ?? '—'

  const catalogAt = (level: NodeLevel): NodeType[] => catalog.nodeTypes.filter((type) => type.level === level)

  if (editor.loading) {
    return (
      <CardContainer>
        <p className="text-sm text-text-secondary">Loading types…</p>
      </CardContainer>
    )
  }

  return (
    <CardContainer>
      {editor.loadError && <StatusMessage message={editor.loadError} type="error" />}
      {editor.error && <StatusMessage message={editor.error} type="error" />}
      {editor.message && <StatusMessage message={editor.message} type="success" />}

      {!draft && configuration && (
        <>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-text-secondary">Business domain</p>
              <p className="font-semibold text-text-primary">{domainName(configuration.businessDomainCode)}</p>
            </div>
            {canEdit && <PrimaryButton label="Edit Types" variant="secondary" onClick={editor.startEditing} />}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Level</th>
                  <th className="px-2 py-3 font-semibold">Name</th>
                  <th className="px-2 py-3 font-semibold">Plural</th>
                  <th className="px-2 py-3 font-semibold">Capability</th>
                </tr>
              </thead>
              <tbody>
                {configuration.types.map((type) => (
                  <tr key={type.typeCode} className="border-b border-line/70">
                    <td className="px-2 py-3">{type.level === 'ORGANIZATION' ? 'Organization' : 'Unit'}</td>
                    <td className="px-2 py-3 font-medium">{type.name}</td>
                    <td className="px-2 py-3">{type.pluralName}</td>
                    <td className="px-2 py-3">{capabilityText(type.capabilities)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!canEdit && (
            <p className="mt-4 text-sm text-text-secondary">
              Types are set by the platform owner. They decide what the admin screens call each level.
            </p>
          )}
        </>
      )}

      {draft && (
        <div>
          {catalog.error && <StatusMessage message={catalog.error} type="error" />}
          <div className="mb-4">
            <label htmlFor="businessDomain" className="mb-1.5 block text-sm font-medium">
              Business domain
            </label>
            <select
              id="businessDomain"
              value={draft.businessDomainCode}
              onChange={(e) => {
                const domain = catalog.domains.find((d) => d.code === e.target.value)
                if (domain) editor.chooseDomain(domain)
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              {catalog.domains.map((domain) => (
                <option key={domain.code} value={domain.code}>
                  {domain.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-text-secondary">
              Choosing a domain resets the types to its template.
            </p>
          </div>

          {LEVELS.map(({ level, title }) => (
            <fieldset key={level} className="mb-4">
              <legend className="mb-2 text-sm font-semibold text-text-primary">{title}</legend>
              <div className="space-y-2">
                {catalogAt(level).map((type) => {
                  const labels = draft.selected[type.code]
                  return (
                    <div
                      key={type.code}
                      className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[12rem_1fr_1fr]"
                    >
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={Boolean(labels)}
                          onChange={(e) => editor.allowType(type.code, e.target.checked)}
                        />
                        <span className="font-medium">{type.name}</span>
                        {type.capabilities.includes(ONLINE_STORE_CAPABILITY) && (
                          <span className="text-xs text-text-secondary">(online store)</span>
                        )}
                      </label>
                      <input
                        aria-label={`${type.name} label`}
                        placeholder={type.name}
                        value={labels?.label ?? ''}
                        disabled={!labels}
                        onChange={(e) => editor.editLabel(type.code, 'label', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        aria-label={`${type.name} plural label`}
                        placeholder={type.pluralName}
                        value={labels?.pluralLabel ?? ''}
                        disabled={!labels}
                        onChange={(e) => editor.editLabel(type.code, 'pluralLabel', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <p className="mb-4 text-xs text-text-secondary">
            Leave a label blank to keep the catalog name. A type that is already used cannot be removed.
          </p>
          <div className="flex flex-wrap gap-3">
            <PrimaryButton
              label={editor.saving ? 'Saving…' : 'Save Types'}
              disabled={editor.saving}
              onClick={() => void editor.save()}
            />
            <PrimaryButton label="Cancel" variant="secondary" onClick={editor.cancel} />
          </div>
        </div>
      )}
    </CardContainer>
  )
}
