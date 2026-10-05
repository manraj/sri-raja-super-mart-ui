import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CategoryTable } from '../../../components/admin/catalog/CategoryTable'
import { AdminPageHeader } from '../../../components/admin/organization/AdminPageHeader'
import { CardContainer, EmptyState, PageSeo, PrimaryButton, StatusMessage } from '../../../components/common'
import { ADMIN_ROUTES } from '../../../constants/admin'
import { useAuth } from '../../../features/auth/AuthContext'
import { canManageCategories } from '../../../features/catalog/categoryAccess'
import { buildSiblingReorder, toCategoryActionError } from '../../../features/catalog/categoryActions'
import {
  collectParentCategoryIds,
  flattenCategoryTree,
  toFlatCategoryRows,
} from '../../../features/catalog/categoryTree'
import { BackendApiError } from '../../../integrations/backend'
import {
  activateCategory,
  deactivateCategory,
  deleteCategory,
  getCategoryTree,
  listCategories,
  reorderCategories,
} from '../../../integrations/backend/ecommerce/categoryApi'
import type {
  AdminCategory,
  CategoryStatus,
  CategoryTreeNode,
} from '../../../integrations/backend/ecommerce/category.types'
import type { PageResult } from '../../../integrations/backend/http/pagination'
import { friendlyApiError } from '../../../utils/organizationLabels'

const SEARCH_DEBOUNCE_MS = 300
const FILTERED_PAGE_SIZE = 200

const toolbarButtonClass =
  'rounded-lg border border-line px-3 py-2 text-sm font-medium text-text-secondary hover:bg-soft-green/60 hover:text-primary disabled:opacity-50'

export function CategoriesListPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const canManage = canManageCategories(user)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CategoryStatus | ''>('')
  const [tree, setTree] = useState<CategoryTreeNode[]>([])
  const [filtered, setFiltered] = useState<PageResult<AdminCategory> | null>(null)
  const [collapsedIds, setCollapsedIds] = useState<ReadonlySet<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null)

  const hasFilters = Boolean(search || status)

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const load = useCallback(async (isCancelled: () => boolean, silent = false) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      if (search || status) {
        const page = await listCategories({ search, status, sort: 'name', size: FILTERED_PAGE_SIZE })
        if (!isCancelled()) setFiltered(page)
      } else {
        const nodes = await getCategoryTree()
        if (!isCancelled()) setTree(nodes)
      }
    } catch (err) {
      if (isCancelled()) return
      setError(
        err instanceof BackendApiError
          ? friendlyApiError(err.message, err.status)
          : 'Unable to load categories.',
      )
    } finally {
      if (!isCancelled()) setLoading(false)
    }
  }, [search, status])

  useEffect(() => {
    let cancelled = false
    void load(() => cancelled)
    return () => {
      cancelled = true
    }
  }, [load])

  const parentIds = useMemo(() => collectParentCategoryIds(tree), [tree])

  const rows = useMemo(
    () =>
      hasFilters
        ? toFlatCategoryRows(filtered?.items ?? [])
        : flattenCategoryTree(tree, collapsedIds),
    [collapsedIds, filtered, hasFilters, tree],
  )

  const toggleCategory = useCallback((categoryId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) next.delete(categoryId)
      else next.add(categoryId)
      return next
    })
  }, [])

  const runAction = useCallback(
    async (categoryId: string, action: () => Promise<unknown>, successMessage: string, failureMessage: string) => {
      setBusyCategoryId(categoryId)
      setActionMessage('')
      setActionError('')
      try {
        await action()
        setActionMessage(successMessage)
      } catch (err) {
        setActionError(toCategoryActionError(err, failureMessage))
      } finally {
        setBusyCategoryId(null)
      }
      // Refresh on failure too: a 409 usually means the counts on screen are stale.
      await load(() => false, true)
    },
    [load],
  )

  const handleToggleStatus = useCallback(
    (category: AdminCategory) => {
      const deactivating = category.status === 'ACTIVE'
      if (
        deactivating &&
        !window.confirm(
          `Deactivate "${category.name}"? It and its subcategories will be hidden from the storefront. Subcategories keep their own status.`,
        )
      ) {
        return
      }
      void runAction(
        category.id,
        () => (deactivating ? deactivateCategory(category.id) : activateCategory(category.id)),
        `"${category.name}" ${deactivating ? 'deactivated' : 'activated'}.`,
        'Unable to update the category status.',
      )
    },
    [runAction],
  )

  const handleDelete = useCallback(
    (category: AdminCategory) => {
      if (!window.confirm(`Delete "${category.name}"? This cannot be undone.`)) return
      void runAction(
        category.id,
        () => deleteCategory(category.id),
        `"${category.name}" deleted.`,
        'Unable to delete the category.',
      )
    },
    [runAction],
  )

  const handleMove = useCallback(
    (category: AdminCategory, siblingIds: string[], direction: -1 | 1) => {
      const items = buildSiblingReorder(siblingIds, category.id, direction)
      if (!items) return
      void runAction(
        category.id,
        () => reorderCategories(items),
        `"${category.name}" moved ${direction < 0 ? 'up' : 'down'}.`,
        'Unable to reorder categories.',
      )
    },
    [runAction],
  )

  const isTruncated = hasFilters && filtered !== null && filtered.totalElements > filtered.items.length

  return (
    <>
      <PageSeo page="adminCategories" />
      <AdminPageHeader
        title="Categories"
        description="The shared category tree for every store in your organization."
        breadcrumbs={[
          { label: 'Admin', to: ADMIN_ROUTES.ROOT },
          { label: 'Catalog' },
          { label: 'Categories' },
        ]}
        actions={
          canManage ? (
            <PrimaryButton label="Add category" onClick={() => navigate(ADMIN_ROUTES.CATEGORY_NEW)} />
          ) : undefined
        }
      />

      <CardContainer className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            placeholder="Search name or slug"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm sm:max-w-xs"
            aria-label="Search categories"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as CategoryStatus | '')}
            className="rounded-lg border border-line px-3 py-2 text-sm"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          {!hasFilters && (
            <div className="flex gap-2 sm:ml-auto">
              <button
                type="button"
                className={toolbarButtonClass}
                onClick={() => setCollapsedIds(new Set())}
                disabled={parentIds.length === 0}
              >
                Expand all
              </button>
              <button
                type="button"
                className={toolbarButtonClass}
                onClick={() => setCollapsedIds(new Set(parentIds))}
                disabled={parentIds.length === 0}
              >
                Collapse all
              </button>
            </div>
          )}
        </div>
      </CardContainer>

      {actionMessage && <StatusMessage message={actionMessage} type="success" />}
      {actionError && <StatusMessage message={actionError} type="error" />}
      {error && <StatusMessage message={error} type="error" />}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading categories…</p>}

        {!loading && !error && rows.length === 0 && (
          hasFilters ? (
            <EmptyState title="No categories match the selected filters." />
          ) : (
            <div>
              <EmptyState
                title="No categories yet"
                description="Create your first category to start adding products."
              />
              {canManage && (
                <div className="flex justify-center">
                  <PrimaryButton label="Add category" onClick={() => navigate(ADMIN_ROUTES.CATEGORY_NEW)} />
                </div>
              )}
            </div>
          )
        )}

        {!loading && rows.length > 0 && (
          <>
            <CategoryTable
              rows={rows}
              showPath={hasFilters}
              canManage={canManage}
              busyCategoryId={busyCategoryId}
              onToggle={toggleCategory}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
              onMove={handleMove}
            />
            {isTruncated && (
              <p className="mt-3 text-xs text-text-secondary">
                Showing the first {filtered.items.length} of {filtered.totalElements} matches. Refine the search to
                narrow the results.
              </p>
            )}
          </>
        )}
      </CardContainer>
    </>
  )
}
