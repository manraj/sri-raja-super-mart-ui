import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CategorySection } from '../components/products/CategorySection'
import { ProductSearchBar } from '../components/products/ProductSearchBar'
import { PageBanner, PageSeo } from '../components/common'
import { PRODUCT_CATEGORIES } from '../constants/productCategories'
import { products as staticProducts } from '../data/products'
import { useCart } from '../features/cart/CartContext'
import { useProductSearch } from '../features/products/useProductSearch'
import type { ProductCategory } from '../types/product'

function isProductCategory(value: string | null): value is ProductCategory {
  return PRODUCT_CATEGORIES.some((category) => category.id === value)
}

/** Static catalog until the store-scoped storefront API (roadmap Phase 6) provides prices per store. */
export function ProductsPage() {
  const { addItem } = useCart()
  const [searchParams] = useSearchParams()
  const { query, setQuery, filtered } = useProductSearch(staticProducts)

  const categoryFilter = searchParams.get('category')
  const visibleCategories = useMemo(() => {
    if (!isProductCategory(categoryFilter)) return PRODUCT_CATEGORIES
    return PRODUCT_CATEGORIES.filter((category) => category.id === categoryFilter)
  }, [categoryFilter])

  useEffect(() => {
    const q = searchParams.get('q') ?? ''
    setQuery(q)
  }, [searchParams, setQuery])

  return (
    <>
      <PageSeo page="products" />
      <PageBanner title="Our Products" subtitle="Browse fresh groceries by category" />
      <ProductSearchBar value={query} onChange={setQuery} />
      <div className="flex flex-col gap-10">
        {visibleCategories.map(({ id, label }) => (
          <CategorySection
            key={id}
            category={id}
            label={label}
            products={filtered}
            onAddToCart={addItem}
          />
        ))}
      </div>
    </>
  )
}
