import { CategorySection } from '../components/products/CategorySection'
import { ProductSearchBar } from '../components/products/ProductSearchBar'
import { PageBanner, PageSeo } from '../components/common'
import { PRODUCT_CATEGORIES } from '../constants/productCategories'
import { products } from '../data/products'
import { useCart } from '../features/cart/CartContext'
import { useProductSearch } from '../features/products/useProductSearch'

export function ProductsPage() {
  const { addItem } = useCart()
  const { query, setQuery, filtered } = useProductSearch(products)

  return (
    <>
      <PageSeo page="products" />
      <PageBanner title="Our Products" subtitle="Browse fresh groceries by category" />
      <ProductSearchBar value={query} onChange={setQuery} />
      <div className="flex flex-col gap-10">
        {PRODUCT_CATEGORIES.map(({ id, label }) => (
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
