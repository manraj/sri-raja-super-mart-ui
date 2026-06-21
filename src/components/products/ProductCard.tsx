import type { Product } from '../../types/product'
import { formatInr } from '../../utils/currency'
import { PrimaryButton } from '../common/PrimaryButton'

type ProductCardProps = {
  product: Product
  onAddToCart: (product: Product) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <article className="rounded-xl bg-white p-3 text-center shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md">
      <img
        src={product.image}
        alt={product.name}
        className="mx-auto h-36 w-full rounded-lg object-cover"
        loading="lazy"
      />
      <h3 className="mt-2 text-base font-semibold text-primary">{product.name}</h3>
      <p className="mt-1 text-sm font-medium text-text-primary">{formatInr(product.price)}</p>
      <PrimaryButton
        label="Add to Cart"
        onClick={() => onAddToCart(product)}
        className="mt-3 w-full text-sm"
      />
    </article>
  )
}
