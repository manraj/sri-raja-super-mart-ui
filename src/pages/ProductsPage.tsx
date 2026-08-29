import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CategorySection } from '../components/products/CategorySection'
import { ProductSearchBar } from '../components/products/ProductSearchBar'
import { PageBanner, PageSeo } from '../components/common'
import { PRODUCT_CATEGORIES } from '../constants/productCategories'
import { products as staticProducts } from '../data/products'
import { useCart } from '../features/cart/CartContext'
import { useProductSearch } from '../features/products/useProductSearch'
import { listStorefrontProducts } from '../integrations/backend/ecommerce/productApi'
import type { AdminProduct } from '../integrations/backend/ecommerce/product.types'
import type { Product, ProductCategory } from '../types/product'

function isProductCategory(value: string | null): value is ProductCategory {
  return PRODUCT_CATEGORIES.some((category) => category.id === value)
}

function mapStorefrontProduct(item: AdminProduct): Product | null {
  if (!item.category?.slug) return null
  const category = item.category.slug as ProductCategory
  if (!PRODUCT_CATEGORIES.some((entry) => entry.id === category)) return null
  const price = item.salePrice ?? item.regularPrice
  if (price == null) return null
  return {
    id: item.id,
    name: item.name,
    category,
    image: item.primaryImageUrl ?? '/products/tomato.webp',
    price,
  }
}

export function ProductsPage() {
  const { addItem } = useCart()
  const [searchParams] = useSearchParams()
  const [catalog, setCatalog] = useState<Product[]>(staticProducts)
  const { query, setQuery, filtered } = useProductSearch(catalog)

  const categoryFilter = searchParams.get('category')
  const visibleCategories = useMemo(() => {
    if (!isProductCategory(categoryFilter)) return PRODUCT_CATEGORIES
    return PRODUCT_CATEGORIES.filter((category) => category.id === categoryFilter)
  }, [categoryFilter])

  useEffect(() => {
    void listStorefrontProducts()
      .then((items) => {
        const mapped = items.map(mapStorefrontProduct).filter((item): item is Product => item != null)
        if (mapped.length > 0) setCatalog(mapped)
      })
      .catch(() => {
        setCatalog(staticProducts)
      })
  }, [])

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
