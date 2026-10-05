import { useMemo, useRef, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { CardContainer, FormField, PrimaryButton, StatusMessage } from '../../common'
import {
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_SLUG_MAX_LENGTH,
  emptyCategoryValues,
  toCategoryPayload,
  toCategorySaveError,
  toCategoryValues,
  validateCategory,
  type CategoryFormErrors,
  type CategoryFormValues,
} from '../../../features/catalog/categoryForm'
import type { ParentCategoryOption } from '../../../features/catalog/categoryTree'
import { createCategory, updateCategory } from '../../../integrations/backend/ecommerce/categoryApi'
import type { AdminCategory } from '../../../integrations/backend/ecommerce/category.types'
import { slugify } from '../../../utils/slugify'

type CategoryFormProps = {
  /** Present in edit mode. */
  category?: AdminCategory
  initialParentId?: string
  parentOptions: ParentCategoryOption[]
  readOnly: boolean
  readOnlyReason?: string
  onSaved: (saved: AdminCategory, addAnother: boolean) => void
  onCancel: () => void
  onReload?: () => void
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'

export function CategoryForm({
  category,
  initialParentId = '',
  parentOptions,
  readOnly,
  readOnlyReason,
  onSaved,
  onCancel,
  onReload,
}: CategoryFormProps) {
  const isEdit = Boolean(category)
  const [initial, setInitial] = useState<CategoryFormValues>(() =>
    category ? toCategoryValues(category) : emptyCategoryValues(initialParentId),
  )
  const [values, setValues] = useState<CategoryFormValues>(initial)
  const [slugEdited, setSlugEdited] = useState(isEdit)
  const [fieldErrors, setFieldErrors] = useState<CategoryFormErrors>({})
  const [error, setError] = useState('')
  const [isStale, setIsStale] = useState(false)
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const leavingAfterSaveRef = useRef(false)

  const isDirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initial), [values, initial])
  useBlocker(({ currentLocation, nextLocation }) => {
    if (leavingAfterSaveRef.current || !isDirty || currentLocation.pathname === nextLocation.pathname) return false
    return !window.confirm('You have unsaved changes. Leave this page?')
  })

  const update = (patch: Partial<CategoryFormValues>) => {
    setValues((prev) => ({ ...prev, ...patch }))
    setSuccess('')
  }

  const onNameChange = (name: string) => update(slugEdited ? { name } : { name, slug: slugify(name) })

  const onSlugChange = (slug: string) => {
    setSlugEdited(true)
    update({ slug })
  }

  const save = async (addAnother: boolean) => {
    if (readOnly || saving) return
    const errors = validateCategory(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setError('')
    setIsStale(false)
    try {
      const payload = toCategoryPayload(values)
      const saved = category
        ? await updateCategory(category.id, { ...payload, version: category.version })
        : await createCategory(payload)
      if (addAnother) {
        const next = emptyCategoryValues(values.parentId)
        setInitial(next)
        setValues(next)
        setSlugEdited(false)
        setFieldErrors({})
        setSuccess(`"${saved.name}" created. Add another category.`)
      } else {
        leavingAfterSaveRef.current = true
      }
      onSaved(saved, addAnother)
    } catch (err) {
      const result = toCategorySaveError(err)
      setFieldErrors(result.fieldErrors)
      setError(result.message)
      setIsStale(result.isStale)
    } finally {
      setSaving(false)
    }
  }

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    void save(false)
  }

  const imageUrl = values.imageUrl.trim()

  return (
    <form onSubmit={onSubmit} noValidate>
      {readOnly && readOnlyReason && (
        <p className="mb-4 rounded-lg bg-soft-green/40 px-4 py-3 text-sm text-text-secondary">{readOnlyReason}</p>
      )}
      <fieldset disabled={readOnly} className="min-w-0 space-y-6">
        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold">Basic</h2>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <FormField
              id="categoryName"
              label="Name *"
              value={values.name}
              onChange={(e) => onNameChange(e.target.value)}
              error={fieldErrors.name}
              maxLength={CATEGORY_NAME_MAX_LENGTH}
              placeholder="Rice"
              required
            />
            <FormField
              id="categorySlug"
              label="Slug"
              value={values.slug}
              onChange={(e) => onSlugChange(e.target.value)}
              error={fieldErrors.slug}
              maxLength={CATEGORY_SLUG_MAX_LENGTH}
              placeholder="Generated from the name"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="categoryParent" className="mb-1.5 block text-sm font-medium text-text-primary">
              Parent category
            </label>
            <select
              id="categoryParent"
              value={values.parentId}
              onChange={(e) => update({ parentId: e.target.value })}
              className={inputClass}
            >
              <option value="">None (top level)</option>
              {parentOptions.map((option) => (
                <option key={option.id} value={option.id} disabled={option.disabled}>
                  {option.label}
                </option>
              ))}
            </select>
            {fieldErrors.parentId ? (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.parentId}</p>
            ) : (
              <p className="mt-1 text-xs text-text-secondary">
                Categories can be up to 3 levels deep. Unavailable parents are greyed out.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="categoryDescription" className="mb-1.5 block text-sm font-medium text-text-primary">
              Description
            </label>
            <textarea
              id="categoryDescription"
              rows={3}
              value={values.description}
              onChange={(e) => update({ description: e.target.value })}
              maxLength={500}
              className={inputClass}
            />
          </div>
        </CardContainer>

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold">Display</h2>
          <div className="grid gap-x-4 sm:grid-cols-[1fr_auto]">
            <FormField
              id="categoryImageUrl"
              label="Image URL"
              value={values.imageUrl}
              onChange={(e) => update({ imageUrl: e.target.value })}
              maxLength={500}
              placeholder="/categories/rice.webp"
            />
            <div className="mb-4 flex items-end">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Category preview"
                  className="h-16 w-16 rounded-lg border border-line object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-line text-xs text-text-secondary">
                  No image
                </span>
              )}
            </div>
          </div>
          <FormField
            id="categorySortOrder"
            label="Sort order"
            type="number"
            min={0}
            step={1}
            value={values.sortOrder}
            onChange={(e) => update({ sortOrder: e.target.value })}
            error={fieldErrors.sortOrder}
            className="sm:max-w-40"
          />
        </CardContainer>

        <CardContainer>
          <h2 className="mb-4 text-lg font-semibold">Status</h2>
          <label className="flex items-center gap-2 text-sm font-medium text-text-primary">
            <input
              type="checkbox"
              checked={values.active}
              onChange={(e) => update({ active: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/20"
            />
            Active
          </label>
          <p className="mt-1 text-xs text-text-secondary">
            Inactive categories stay in the admin but cannot receive new subcategories.
          </p>
        </CardContainer>
      </fieldset>

      <StatusMessage message={error} type="error" />
      <StatusMessage message={success} />

      <div className="mt-6 flex flex-wrap gap-3">
        {!readOnly && (
          <>
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save'}
              type="submit"
              disabled={saving || (isEdit && !isDirty)}
            />
            {!isEdit && (
              <PrimaryButton
                label="Save & add another"
                variant="secondary"
                onClick={() => void save(true)}
                disabled={saving}
              />
            )}
          </>
        )}
        {isStale && onReload && (
          <button
            type="button"
            onClick={onReload}
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-soft-green/60"
          >
            Reload latest
          </button>
        )}
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-text-secondary hover:bg-soft-green/60 hover:text-primary"
        >
          {readOnly ? 'Back to categories' : 'Cancel'}
        </button>
      </div>
    </form>
  )
}
