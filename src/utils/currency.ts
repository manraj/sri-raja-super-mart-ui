const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export function formatInr(amount: number): string {
  return INR_FORMATTER.format(amount)
}

export function parseInr(value: string | number): number {
  if (typeof value === 'number') return value
  const parsed = parseFloat(value.replace(/[^\d.]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}
