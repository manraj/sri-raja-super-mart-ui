import { SectionTitle, TextLink } from '../common'
import { ProductGrid } from '../products/ProductGrid'
import { ROUTES } from '../../constants'
import { getFeaturedProducts } from '../../data/featuredProducts'
import { homeFeaturedIntro } from '../../data/homeContent'
import { useCart } from '../../features/cart/CartContext'

export function HomeFeaturedProducts() {
  const { addItem } = useCart()
  const featured = getFeaturedProducts()
  const { title, subtitle } = homeFeaturedIntro

  return (
    <section
      className="mt-10 w-full min-w-0 sm:mt-12"
      aria-labelledby="home-featured-heading"
    >
      <SectionTitle id="home-featured-heading" title={title} subtitle={subtitle} centered />
      <ProductGrid products={featured} onAddToCart={addItem} />
      <div className="mt-8 flex justify-center">
        <TextLink to={ROUTES.PRODUCTS} label="View all products" />
      </div>
    </section>
  )
}
