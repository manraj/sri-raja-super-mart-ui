import type { ProductCategory } from '../../types/product'
import type { Product } from '../../types/product'
import { ProductGrid } from './ProductGrid'

type CategorySectionProps = {
  label: string
  category: ProductCategory
  products: Product[]
  onAddToCart: (product: Product) => void
}

export function CategorySection({
  label,
  category,
  products,
  onAddToCart,
}: CategorySectionProps) {
  const categoryProducts = products.filter((p) => p.category === category)
  if (categoryProducts.length === 0) return null

  return (
    <section aria-labelledby={`category-${category}`} className="min-w-0 flex-1">
      <h3 id={`category-${category}`} className="mb-4 text-center text-lg font-semibold text-text-primary">
        {label}
      </h3>
      <ProductGrid products={categoryProducts} onAddToCart={onAddToCart} />
    </section>
  )
}
