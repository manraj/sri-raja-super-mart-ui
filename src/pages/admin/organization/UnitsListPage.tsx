import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { EntityStatusBadge } from '../../../components/admin/organization/EntityStatusBadge'
import {
  CardContainer,
  EmptyState,
  PageSeo,
  PrimaryButton,
  StatusMessage,
} from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useNodeLabels } from '../../../features/organization/NodeLabelsContext'
import { useOrganizationDefaults } from '../../../features/organization/useOrganizationDefaults'
import {
  typeName,
  typesAtLevel,
  useTenantConfiguration,
} from '../../../features/organization/useTenantConfiguration'
import {
  getOrganizationUnitTree,
  listOrganizationUnits,
} from '../../../integrations/backend/organization/organizationApi'
import type {
  OrganizationUnit,
  OrganizationUnitTreeNode,
  PageResult,
} from '../../../integrations/backend/organization/organization.types'
import { BackendApiError } from '../../../integrations/backend'
import { formatDate } from '../../../utils/formatDate'
import { friendlyApiError } from '../../../utils/organizationLabels'

function UnitTreeNodeView({
  node,
  depth,
  typeLabel,
}: {
  node: OrganizationUnitTreeNode
  depth: number
  typeLabel: (typeCode: string) => string
}) {
  const [open, setOpen] = useState(true)
  const hasChildren = node.children.length > 0

  return (
    <div className="border-b border-line/60 last:border-0">
      <div
        className="flex flex-wrap items-center gap-3 py-3"
        style={{ paddingLeft: `${depth * 1.25}rem` }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="rounded border border-line px-1.5 text-xs"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            {open ? '−' : '+'}
          </button>
        ) : (
          <span className="w-6" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-text-primary">{node.name}</p>
          <p className="text-xs text-text-secondary">
            {node.unitCode} · {typeLabel(node.type)}
          </p>
        </div>
        <EntityStatusBadge status={node.status} />
        <div className="flex flex-wrap gap-2 text-sm">
          <Link className="font-semibold text-primary" to={ADMIN_ROUTES.unitDetail(node.id)}>
            View
          </Link>
          <Link className="font-semibold text-primary" to={ADMIN_ROUTES.unitEdit(node.id)}>
            Edit
          </Link>
          <Link
            className="font-semibold text-primary"
            to={`${ADMIN_ROUTES.UNIT_NEW}?organizationId=${node.organizationId}&parentUnitId=${node.id}`}
          >
            Add Child
          </Link>
        </div>
      </div>
      {open &&
        node.children.map((child) => (
          <UnitTreeNodeView key={child.id} node={child} depth={depth + 1} typeLabel={typeLabel} />
        ))}
    </div>
  )
}

export function UnitsListPage() {
  const navigate = useNavigate()
  const ctx = useOrganizationDefaults()
  const labels = useNodeLabels()
  const { configuration } = useTenantConfiguration(ctx.tenant?.id)
  const unitTypes = typesAtLevel(configuration, 'ORGANIZATION_UNIT')
  const typeLabel = (typeCode: string) => typeName(configuration, typeCode)
  const addUnitLabel = `Add ${labels.unit}`
  const [view, setView] = useState<'tree' | 'list'>('tree')
  const [organizationId, setOrganizationId] = useState('')
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [tree, setTree] = useState<OrganizationUnitTreeNode[]>([])
  const [list, setList] = useState<PageResult<OrganizationUnit> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (ctx.organization && !organizationId) {
      setOrganizationId(ctx.organization.id)
    }
  }, [ctx.organization, organizationId])

  const load = useCallback(async () => {
    if (!organizationId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      if (view === 'tree') {
        const nodes = await getOrganizationUnitTree(organizationId)
        setTree(nodes)
      } else {
        const page = await listOrganizationUnits({
          organizationId,
          page: 0,
          size: 100,
        })
        setList(page)
      }
    } catch (err) {
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : `Unable to load ${labels.units.toLowerCase()}.`,
      )
    } finally {
      setLoading(false)
    }
  }, [organizationId, view, labels.units])

  useEffect(() => {
    void load()
  }, [load])

  const listItems = useMemo(() => {
    if (!list) return []
    return list.items.filter((item) => {
      if (type && item.type !== type) return false
      if (status && item.status !== status) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        if (!`${item.name} ${item.unitCode}`.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [list, search, status, type])

  const orgName = (id: string) =>
    ctx.organizations.find((o) => o.id === id)?.displayName ||
    ctx.organizations.find((o) => o.id === id)?.name ||
    '—'

  const parentName = (id: string | null) => {
    if (!id || !list) return '—'
    return list.items.find((u) => u.id === id)?.name ?? '—'
  }

  const isEmpty =
    !loading &&
    ((view === 'tree' && tree.length === 0) || (view === 'list' && list && list.totalElements === 0))

  return (
    <>
      <PageSeo page="adminUnits" />
      <AdminPageHeader
        title={labels.units}
        description={`The ${labels.units.toLowerCase()} inside each ${labels.organization.toLowerCase()}, shown as a hierarchy.`}
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: labels.area, to: ADMIN_ROUTES.ORGANIZATION },
          { label: labels.units },
        ]}
        actions={
          <PrimaryButton
            label={addUnitLabel}
            onClick={() =>
              navigate(
                organizationId
                  ? `${ADMIN_ROUTES.UNIT_NEW}?organizationId=${organizationId}`
                  : ADMIN_ROUTES.UNIT_NEW,
              )
            }
          />
        }
      />

      <CardContainer className="mb-6">
        <div className="flex flex-wrap gap-3">
          <select
            value={organizationId}
            onChange={(e) => setOrganizationId(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          >
            <option value="">Select {labels.organization.toLowerCase()}</option>
            {ctx.organizations.map((o) => (
              <option key={o.id} value={o.id}>
                {o.displayName || o.name}
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-lg border border-line p-0.5">
            <button
              type="button"
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${view === 'tree' ? 'bg-soft-green text-primary' : ''}`}
              onClick={() => setView('tree')}
            >
              Tree View
            </button>
            <button
              type="button"
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${view === 'list' ? 'bg-soft-green text-primary' : ''}`}
              onClick={() => setView('list')}
            >
              List View
            </button>
          </div>
          {view === 'list' && (
            <>
              <input
                type="search"
                placeholder="Search name or code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg border border-line px-3 py-2 text-sm"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="rounded-lg border border-line px-3 py-2 text-sm"
              >
                <option value="">All types</option>
                {unitTypes.map((t) => (
                  <option key={t.typeCode} value={t.typeCode}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-lg border border-line px-3 py-2 text-sm"
              >
                <option value="">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </>
          )}
        </div>
      </CardContainer>

      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && (
          <p className="text-sm text-text-secondary">Loading {labels.units.toLowerCase()}…</p>
        )}
        {!organizationId && !loading && (
          <EmptyState
            title={`Select a ${labels.organization.toLowerCase()}`}
            description={`Choose a ${labels.organization.toLowerCase()} to view its ${labels.units.toLowerCase()}.`}
          />
        )}
        {isEmpty && (
          <div>
            <EmptyState
              title={`No ${labels.units.toLowerCase()} yet`}
              description={`Add the ${labels.units.toLowerCase()} you want to manage separately.`}
            />
            <div className="mt-4 flex justify-center">
              <PrimaryButton
                label={addUnitLabel}
                onClick={() =>
                  navigate(
                    organizationId
                      ? `${ADMIN_ROUTES.UNIT_NEW}?organizationId=${organizationId}`
                      : ADMIN_ROUTES.UNIT_NEW,
                  )
                }
              />
            </div>
          </div>
        )}

        {!loading && view === 'tree' && tree.length > 0 && (
          <div>
            {tree.map((node) => (
              <UnitTreeNodeView key={node.id} node={node} depth={0} typeLabel={typeLabel} />
            ))}
          </div>
        )}

        {!loading && view === 'list' && listItems.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-text-secondary">
                  <th className="px-2 py-3 font-semibold">Name</th>
                  <th className="px-2 py-3 font-semibold">Code</th>
                  <th className="px-2 py-3 font-semibold">Type</th>
                  <th className="px-2 py-3 font-semibold">{labels.organization}</th>
                  <th className="px-2 py-3 font-semibold">Parent</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-2 py-3 font-semibold">Updated</th>
                  <th className="px-2 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listItems.map((unit) => (
                  <tr key={unit.id} className="border-b border-line/70">
                    <td className="px-2 py-3 font-medium">{unit.name}</td>
                    <td className="px-2 py-3">{unit.unitCode}</td>
                    <td className="px-2 py-3">{typeLabel(unit.type)}</td>
                    <td className="px-2 py-3">{orgName(unit.organizationId)}</td>
                    <td className="px-2 py-3">{parentName(unit.parentUnitId)}</td>
                    <td className="px-2 py-3">
                      <EntityStatusBadge status={unit.status} />
                    </td>
                    <td className="px-2 py-3">{formatDate(unit.updatedDate)}</td>
                    <td className="px-2 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.unitDetail(unit.id)}>
                          View
                        </Link>
                        <Link className="font-semibold text-primary" to={ADMIN_ROUTES.unitEdit(unit.id)}>
                          Edit
                        </Link>
                        <Link
                          className="font-semibold text-primary"
                          to={`${ADMIN_ROUTES.UNIT_NEW}?organizationId=${unit.organizationId}&parentUnitId=${unit.id}`}
                        >
                          Add Child
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContainer>
    </>
  )
}
