import { useState } from 'react'
import { FormField } from '../../common'
import type { StoreProfileErrors, StoreProfileValues } from '../../../features/store/storeProfileForm'
import { slugify } from '../../../utils/slugify'

type StoreProfileFieldsProps = {
  values: StoreProfileValues
  errors: StoreProfileErrors
  onChange: (values: StoreProfileValues) => void
  disabled?: boolean
  /** When true, the slug follows the display name until the user edits the slug directly. */
  autoSlug?: boolean
}

export function StoreProfileFields({
  values,
  errors,
  onChange,
  disabled = false,
  autoSlug = false,
}: StoreProfileFieldsProps) {
  const [slugEdited, setSlugEdited] = useState(!autoSlug)

  const setText = (key: Exclude<keyof StoreProfileValues, 'codEnabled'>) => (value: string) => {
    if (key === 'displayName' && !slugEdited) {
      onChange({ ...values, displayName: value, slug: slugify(value) })
      return
    }
    if (key === 'slug') setSlugEdited(true)
    onChange({ ...values, [key]: value })
  }

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <div className="grid gap-x-4 sm:grid-cols-2">
        <FormField
          id="storeDisplayName"
          label="Display Name"
          value={values.displayName}
          onChange={(e) => setText('displayName')(e.target.value)}
          error={errors.displayName}
          maxLength={150}
          required
        />
        <FormField
          id="storeSlug"
          label="Slug"
          value={values.slug}
          onChange={(e) => setText('slug')(e.target.value)}
          error={errors.slug}
          maxLength={80}
          placeholder="sri-raja-anna-nagar"
          required
        />
        <FormField
          id="storePhone"
          label="Phone"
          type="tel"
          value={values.phone}
          onChange={(e) => setText('phone')(e.target.value)}
          error={errors.phone}
        />
        <FormField
          id="storeEmail"
          label="Email"
          type="email"
          value={values.email}
          onChange={(e) => setText('email')(e.target.value)}
          error={errors.email}
        />
        <FormField
          id="storeMinOrder"
          label="Minimum Order (INR)"
          type="number"
          min={0}
          step="0.01"
          value={values.minOrderAmount}
          onChange={(e) => setText('minOrderAmount')(e.target.value)}
          error={errors.minOrderAmount}
          required
        />
        <FormField
          id="storeDeliveryFee"
          label="Delivery Fee (INR)"
          type="number"
          min={0}
          step="0.01"
          value={values.deliveryFee}
          onChange={(e) => setText('deliveryFee')(e.target.value)}
          error={errors.deliveryFee}
          required
        />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium text-text-primary">
        <input
          type="checkbox"
          checked={values.codEnabled}
          onChange={(e) => onChange({ ...values, codEnabled: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/20"
        />
        Cash on delivery available
      </label>
    </fieldset>
  )
}
