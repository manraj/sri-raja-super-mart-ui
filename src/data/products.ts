import type { Product } from '../types/product'

export const products: Product[] = [
  {
    id: 'tomato',
    name: 'Tomato',
    category: 'vegetables',
    image: '/products/tomato.webp',
    price: 30,
  },
  {
    id: 'onion',
    name: 'Onion',
    category: 'vegetables',
    image: '/products/onion.webp',
    price: 25,
  },
  {
    id: 'carrot',
    name: 'Carrot',
    category: 'vegetables',
    image: '/products/carrot.webp',
    price: 40,
  },
  {
    id: 'ladies-finger',
    name: 'Ladies Finger',
    category: 'vegetables',
    image: '/products/ladiesfinger.webp',
    price: 45,
  },
  {
    id: 'potato',
    name: 'Potato',
    category: 'vegetables',
    image: '/products/potato.webp',
    price: 35,
  },
  {
    id: 'jamun',
    name: 'Jamun',
    category: 'fruits',
    image: '/products/jamun.webp',
    price: 70,
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    category: 'fruits',
    image: '/products/kiwi.webp',
    price: 60,
  },
  {
    id: 'wheat-flour',
    name: 'Wheat Flour',
    category: 'grocery',
    image: '/products/wheat.webp',
    price: 50,
  },
  {
    id: 'sugar',
    name: 'Sugar',
    category: 'grocery',
    image: '/products/sugar.webp',
    price: 38,
  },
  {
    id: 'salt',
    name: 'Salt',
    category: 'grocery',
    image: '/products/salt.webp',
    price: 20,
  },
  {
    id: 'rice',
    name: 'Rice',
    category: 'grocery',
    image: '/products/rice.webp',
    price: 60,
  },
  {
    id: 'ghee',
    name: 'Ghee',
    category: 'grocery',
    image: '/products/ghee.webp',
    price: 120,
  },
  {
    id: 'lays-chips',
    name: "Lay's Chips",
    category: 'snacks',
    image: '/products/lays.webp',
    price: 20,
  },
  {
    id: 'chocolate',
    name: 'Chocolate',
    category: 'snacks',
    image: '/products/chocolate.webp',
    price: 40,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    category: 'snacks',
    image: '/products/biscut.webp',
    price: 10,
  },
  {
    id: 'maggi',
    name: 'Maggi',
    category: 'snacks',
    image: '/products/maggi.webp',
    price: 20,
  },
  {
    id: 'milk',
    name: 'Milk',
    category: 'dairy',
    image: '/products/milk.webp',
    price: 55,
  },
  {
    id: 'butter',
    name: 'Butter',
    category: 'dairy',
    image: '/products/butter.webp',
    price: 45,
  },
  {
    id: 'curd',
    name: 'Curd',
    category: 'dairy',
    image: '/products/curd.webp',
    price: 50,
  },
]

export function getProductById(
  id: string,
  catalog: Product[] = products,
): Product | undefined {
  return catalog.find((product) => product.id === id)
}
