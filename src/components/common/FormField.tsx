import type { InputHTMLAttributes } from 'react'
import { classNames } from '../../utils/classNames'

type FormFieldProps = {
  label: string
  id: string
  error?: string
} & InputHTMLAttributes<HTMLInputElement>

export function FormField({ label, id, error, className, ...inputProps }: FormFieldProps) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text-primary">
        {label}
      </label>
      <input
        id={id}
        className={classNames(
          'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm',
          'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20',
          className,
        )}
        {...inputProps}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
