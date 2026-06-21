type ProductSearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export function ProductSearchBar({ value, onChange }: ProductSearchBarProps) {
  return (
    <div className="mb-8 text-center">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search for products..."
        className="w-full max-w-xl rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-label="Search products"
      />
    </div>
  )
}
