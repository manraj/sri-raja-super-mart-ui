import { useEffect, useMemo, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { CardContainer, EmptyState, PrimaryButton, StatusMessage } from '../../common'
import { getCategoryTree } from '../../../integrations/backend/ecommerce/categoryApi'
import { listStoreItems, saveStoreItems } from '../../../integrations/backend/ecommerce/storeItemApi'
import type { StoreItem } from '../../../integrations/backend/ecommerce/storeItem.types'
import type { PageResult } from '../../../integrations/backend/http/pagination'
import { buildProductCategoryOptions, type CategoryOption } from '../../../features/catalog/categoryTree'
import {
  MAX_PRICES_PER_SAVE,
  isPriceDraftDirty,
  toSaveStoreItemRow,
  validatePriceDraft,
  type PriceDraft,
} from '../../../features/store/pricingDraft'
import { useAccessScopeSwitcher } from '../../../features/accessScope/AccessScopeSwitcherContext'
import { storeApiErrorMessage } from '../../../features/store/storeProfileForm'
import { PricingTable } from './PricingTable'

type ListedFilter = '' | 'true' | 'false'

/** The item is kept with its draft so edits survive filter/page changes and save with the version they started from. */
type PriceEdit = { item: StoreItem; draft: PriceDraft }

type StorePricingPanelProps = {
  storeId: string
  canEdit: boolean
}

const PAGE_SIZE = 50
const SEARCH_DEBOUNCE_MS = 300
const filterClass = 'rounded-lg border border-line px-3 py-2 text-sm'

export function StorePricingPanel({ storeId, canEdit }: StorePricingPanelProps) {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [listed, setListed] = useState<ListedFilter>('')
  const [page, setPage] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)
  const [data, setData] = useState<PageResult<StoreItem> | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([])
  const [edits, setEdits] = useState<Record<string, PriceEdit>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')
  const { setUnsavedChanges } = useAccessScopeSwitcher()

  useEffect(() => {
    void getCategoryTree()
      .then((tree) => setCategoryOptions(buildProductCategoryOptions(tree, '')))
      .catch(() => setCategoryOptions([]))
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(0)
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError('')
    listStoreItems(storeId, {
      search,
      categoryId: categoryId || undefined,
      listed: listed === '' ? undefined : listed === 'true',
      page,
      size: PAGE_SIZE,
    })
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(storeApiErrorMessage(err, 'Unable to load store items.'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [storeId, search, categoryId, listed, page, reloadKey])

  const editList = useMemo(() => Object.values(edits), [edits])
  const drafts = useMemo(
    () => Object.fromEntries(editList.map(({ item, draft }) => [item.itemId, draft])),
    [editList],
  )
  const invalidCount = useMemo(
    () => editList.filter(({ draft }) => validatePriceDraft(draft) !== null).length,
    [editList],
  )
  const changeCount = editList.length
  const isDirty = changeCount > 0

  useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved price changes. Leave this page?')
  })

  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    if (!isDirty) return
    setUnsavedChanges('You have unsaved price changes.')
    return () => setUnsavedChanges(null)
  }, [isDirty, setUnsavedChanges])

  const onRowChange = (item: StoreItem, draft: PriceDraft) => {
    setNotice('')
    setEdits((prev) => {
      const base = prev[item.itemId]?.item ?? item
      const next = { ...prev }
      if (isPriceDraftDirty(base, draft)) next[item.itemId] = { item: base, draft }
      else delete next[item.itemId]
      return next
    })
  }

  const onDiscard = () => {
    setEdits({})
    setSaveError('')
    setReloadKey((key) => key + 1)
  }

  const onSave = async () => {
    if (!isDirty || invalidCount > 0 || changeCount > MAX_PRICES_PER_SAVE || saving) return
    setSaving(true)
    setSaveError('')
    setNotice('')
    try {
      const saved = await saveStoreItems(
        storeId,
        editList.map(({ item, draft }) => toSaveStoreItemRow(item, draft)),
      )
      setEdits({})
      setNotice(`Saved ${saved.length} price ${saved.length === 1 ? 'change' : 'changes'}.`)
      setReloadKey((key) => key + 1)
    } catch (err) {
      setSaveError(storeApiErrorMessage(err, 'Unable to save prices.'))
    } finally {
      setSaving(false)
    }
  }

  const saveBlockedReason =
    invalidCount > 0
      ? `Fix ${invalidCount} ${invalidCount === 1 ? 'row' : 'rows'} with errors before saving.`
      : changeCount > MAX_PRICES_PER_SAVE
        ? `Save at most ${MAX_PRICES_PER_SAVE} changes at a time.`
        : ''
  const hasFilters = Boolean(search || categoryId || listed)
  const rows = data?.items ?? []

  return (
    <>
      <CardContainer className="mb-6">
        <div className="grid gap-4 md:grid-cols-4">
          <input
            type="search"
            placeholder="Search name, brand, SKU or barcode"
            aria-label="Search items"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className={`${filterClass} md:col-span-2`}
          />
          <select
            aria-label="Category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value)
              setPage(0)
            }}
            className={filterClass}
          >
            <option value="">All categories</option>
            {categoryOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Listed"
            value={listed}
            onChange={(e) => {
              setListed(e.target.value as ListedFilter)
              setPage(0)
            }}
            className={filterClass}
          >
            <option value="">Listed and not listed</option>
            <option value="true">Listed</option>
            <option value="false">Not listed</option>
          </select>
        </div>
      </CardContainer>

      {!canEdit && (
        <p className="mb-4 text-sm text-text-secondary">You can view prices. Ask a store admin to change them.</p>
      )}
      <StatusMessage message={notice} type="success" />
      {saveError && <StatusMessage message={saveError} type="error" />}

      {canEdit && isDirty && (
        <div className="sticky top-0 z-10 mb-4 flex flex-col gap-3 rounded-xl border border-primary/30 bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-text-primary">
              {changeCount} unsaved {changeCount === 1 ? 'change' : 'changes'}
            </p>
            {saveBlockedReason && <p className="text-xs text-red-600">{saveBlockedReason}</p>}
          </div>
          <div className="flex gap-2">
            <PrimaryButton label="Discard" variant="secondary" disabled={saving} onClick={onDiscard} />
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save changes'}
              disabled={saving || Boolean(saveBlockedReason)}
              onClick={() => void onSave()}
            />
          </div>
        </div>
      )}

      <CardContainer>
        {loading && <p className="text-sm text-text-secondary">Loading items…</p>}
        {!loading && loadError && <StatusMessage message={loadError} type="error" />}
        {!loading && !loadError && rows.length === 0 && (
          <EmptyState
            title={hasFilters ? 'No items match the selected filters.' : 'No items in the catalog yet.'}
            description={hasFilters ? undefined : 'Add products and items to the catalog, then set prices here.'}
          />
        )}
        {!loading && !loadError && rows.length > 0 && (
          <PricingTable
            rows={rows}
            drafts={drafts}
            readOnly={!canEdit}
            disabled={saving}
            onChange={onRowChange}
          />
        )}

        {!loading && data && data.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-text-secondary">
              Page {data.page + 1} of {data.totalPages} ({data.totalElements} items)
            </p>
            <div className="flex gap-2">
              <PrimaryButton label="Previous" disabled={data.page <= 0} onClick={() => setPage((p) => Math.max(0, p - 1))} />
              <PrimaryButton
                label="Next"
                disabled={data.page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              />
            </div>
          </div>
        )}
      </CardContainer>
    </>
  )
}
