export const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery' },
  { id: 'gpay', label: 'Google Pay (GPay)' },
  { id: 'phonepe', label: 'PhonePe' },
  { id: 'paytm', label: 'Paytm' },
] as const

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id']

export const UPI_PLACEHOLDER = {
  payeeAddress: 'dailymarket@okaxis',
  payeeName: 'Sri Raja Super Mart',
} as const
