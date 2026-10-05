import { useCallback, useEffect, useState } from 'react'
import { CardContainer, PrimaryButton, StatusMessage } from '../../common'
import {
  activateItem,
  createItem,
  deactivateItem,
  listProductItems,
  updateItem,
} from '../../../integrations/backend/ecommerce/itemApi'
import type { AdminItem } from '../../../integrations/backend/ecommerce/item.types'
import {
  emptyItemValues,
  toItemPayload,
  toItemSaveError,
  toItemValues,
  validateItem,
  type ItemFormErrors,
  type ItemFormValues,
} from '../../../features/catalog/itemForm'
import { ProductItemEditor } from './ProductItemEditor'
import { ProductItemsTable } from './ProductItemsTable'

interface ProductItemsSectionProps {
  productId: string
  canEditProduct: boolean
  onItemsChange: (items: AdminItem[]) => void
}

type EditorState = { mode: 'new' } | { mode: 'edit'; item: AdminItem }

function itemName(item: AdminItem): string {
  return item.variantLabel ? `${item.sku} (${item.variantLabel})` : item.sku
}

export function ProductItemsSection({ productId, canEditProduct, onItemsChange }: ProductItemsSectionProps) {
  const [items, setItems] = useState<AdminItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [values, setValues] = useState<ItemFormValues>(emptyItemValues)
  const [fieldErrors, setFieldErrors] = useState<ItemFormErrors>({})
  const [saving, setSaving] = useState(false)
  const [busyItemId, setBusyItemId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const applyItems = useCallback(
    (next: AdminItem[]) => {
      setItems(next)
      onItemsChange(next)
    },
    [onItemsChange],
  )

  const reload = useCallback(async () => {
    try {
      applyItems(await listProductItems(productId))
    } catch {
      setError('Unable to load items.')
    }
  }, [applyItems, productId])

  useEffect(() => {
    setLoading(true)
    void reload().finally(() => setLoading(false))
  }, [reload])

  const requiresVariantLabel = editor?.mode === 'edit' ? items.length > 1 : items.length > 0

  const openEditor = (next: EditorState) => {
    setEditor(next)
    setValues(next.mode === 'edit' ? toItemValues(next.item) : emptyItemValues())
    setFieldErrors({})
    setError('')
    setSuccess('')
  }

  const closeEditor = () => {
    setEditor(null)
    setFieldErrors({})
  }

  const saveItem = async () => {
    if (!editor) return
    const errors = validateItem(values, requiresVariantLabel)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setError('')
    try {
      const payload = toItemPayload(values)
      const saved =
        editor.mode === 'edit' ? await updateItem(editor.item.id, payload) : await createItem(productId, payload)
      setSuccess(editor.mode === 'edit' ? `${itemName(saved)} updated.` : `${itemName(saved)} added.`)
      closeEditor()
      await reload()
    } catch (err) {
      const saveError = toItemSaveError(err)
      setFieldErrors(saveError.fieldErrors)
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (item: AdminItem) => {
    const deactivating = item.status === 'ACTIVE'
    if (deactivating && !window.confirm(`Deactivate ${itemName(item)}? Stores will no longer be able to sell it.`)) {
      return
    }
    setBusyItemId(item.id)
    setError('')
    setSuccess('')
    try {
      if (deactivating) {
        await deactivateItem(item.id)
      } else {
        await activateItem(item.id)
      }
      setSuccess(`${itemName(item)} ${deactivating ? 'deactivated' : 'activated'}.`)
    } catch (err) {
      setError(toItemSaveError(err).message)
    } finally {
      await reload()
      setBusyItemId(null)
    }
  }

  return (
    <CardContainer>
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Items (SKUs)</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Each item is a sellable unit with its own SKU. Prices are set per store.
          </p>
        </div>
        {canEditProduct && (
          <PrimaryButton label="Add item" disabled={editor !== null} onClick={() => openEditor({ mode: 'new' })} />
        )}
      </div>

      <StatusMessage message={error} type="error" />
      <StatusMessage message={success} type="success" />

      {loading && <p className="text-sm text-text-secondary">Loading items…</p>}
      {!loading && items.length === 0 && (
        <p className="py-4 text-sm text-text-secondary">
          No items yet. Add at least one active item before activating the product.
        </p>
      )}
      {!loading && items.length > 0 && (
        <ProductItemsTable
          items={items}
          actions={{
            onEdit: (item) => openEditor({ mode: 'edit', item }),
            onToggleStatus: (item) => void toggleStatus(item),
            busyItemId,
            disabled: editor !== null,
          }}
        />
      )}

      {editor && (
        <ProductItemEditor
          title={editor.mode === 'edit' ? `Edit ${itemName(editor.item)}` : 'New item'}
          values={values}
          fieldErrors={fieldErrors}
          requiresVariantLabel={requiresVariantLabel}
          saving={saving}
          onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
          onSave={() => void saveItem()}
          onCancel={closeEditor}
        />
      )}
    </CardContainer>
  )
}
