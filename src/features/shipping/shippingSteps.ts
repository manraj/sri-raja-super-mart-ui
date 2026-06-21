export const SHIPPING_STEPS = [
  'Placed',
  'In Process',
  'Packed',
  'On the Way',
  'Delivered',
] as const

export type ShippingStep = (typeof SHIPPING_STEPS)[number]
