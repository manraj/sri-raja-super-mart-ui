import type { PaymentMethodId } from '../../constants/paymentMethods'
import { PAYMENT_METHODS } from '../../constants/paymentMethods'
import { PrimaryButton } from '../common/PrimaryButton'
import { StatusMessage } from '../common/StatusMessage'

type PaymentFormProps = {
  selected: PaymentMethodId
  onSelect: (method: PaymentMethodId) => void
  onConfirm: () => void
  message: string
}

export function PaymentForm({ selected, onSelect, onConfirm, message }: PaymentFormProps) {
  return (
    <form
      className="mx-auto max-w-md"
      onSubmit={(e) => {
        e.preventDefault()
        onConfirm()
      }}
    >
      <fieldset className="space-y-3">
        <legend className="sr-only">Select payment mode</legend>
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 text-sm hover:border-primary/40"
          >
            <input
              type="radio"
              name="payment"
              value={method.id}
              checked={selected === method.id}
              onChange={() => onSelect(method.id)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-text-primary">{method.label}</span>
          </label>
        ))}
      </fieldset>
      <PrimaryButton label="Confirm Payment" type="submit" fullWidth className="mt-6" />
      <StatusMessage message={message} type="success" />
    </form>
  )
}
