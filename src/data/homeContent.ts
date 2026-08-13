import type { HomeCategoryItem, HomeSectionIntro, HomeServiceBenefit } from '../types/home'

export const homeCategoriesIntro: HomeSectionIntro = {
  title: 'Shop by category',
  subtitle: 'Browse fresh produce, pantry staples, snacks, and dairy essentials',
}

export const homeCategories: HomeCategoryItem[] = [
  {
    id: 'vegetables',
    label: 'Vegetables',
    description: 'Farm-fresh vegetables for everyday cooking',
    image: '/products/tomato.webp',
  },
  {
    id: 'fruits',
    label: 'Fruits',
    description: 'Seasonal fruits picked for freshness',
    image: '/products/kiwi.webp',
  },
  {
    id: 'grocery',
    label: 'Grocery',
    description: 'Rice, flour, oil, and kitchen staples',
    image: '/products/rice.webp',
  },
  {
    id: 'snacks',
    label: 'Snacks',
    description: 'Chips, biscuits, and quick bites',
    image: '/products/lays.webp',
  },
  {
    id: 'dairy',
    label: 'Dairy',
    description: 'Milk, curd, butter, and more',
    image: '/products/milk.webp',
  },
]

export const homeFeaturedIntro: HomeSectionIntro = {
  title: 'Featured products',
  subtitle: 'Popular picks from our aisles — add to cart and check out online',
}

/** Product IDs from `src/data/products.ts` shown in the home featured grid */
export const homeFeaturedProductIds = [
  'tomato',
  'kiwi',
  'rice',
  'milk',
  'lays-chips',
  'ghee',
  'butter',
  'maggi',
] as const

export const homeStoreVisitIntro: HomeSectionIntro = {
  title: 'Visit our store',
  subtitle: 'Come see us in New Perungalathur — or shop online anytime',
}

export const homeStoreVisit = {
  description:
    'Walk into Sri Raja Super Mart for fresh groceries, friendly help, and everyday essentials at fair prices. Prefer to shop from home? Browse online and check out in minutes.',
  ctaLabel: 'Get directions',
  secondaryCtaLabel: 'Contact us',
} as const

export const homeServiceBenefitsIntro: HomeSectionIntro = {
  title: 'Why shop with us',
  subtitle: 'The everyday advantages of your neighbourhood supermarket',
}

export const homeServiceBenefits: HomeServiceBenefit[] = [
  {
    id: 'fresh',
    title: 'Fresh every day',
    description:
      'Vegetables, fruits, and dairy restocked regularly so your kitchen stays stocked with quality.',
  },
  {
    id: 'value',
    title: 'Fair prices',
    description:
      'Honest pricing on groceries and household essentials — great value for local families.',
  },
  {
    id: 'convenient',
    title: 'Shop online or in-store',
    description:
      'Browse and order from home, or visit our New Perungalathur store when you prefer to shop in person.',
  },
  {
    id: 'local',
    title: 'Neighbourhood convenience',
    description:
      'Located opposite GST Road for easy access, parking-friendly visits, and quick daily runs.',
  },
  {
    id: 'service',
    title: 'Friendly service',
    description:
      'Helpful staff, clear communication, and support via call or WhatsApp when you need us.',
  },
  {
    id: 'essentials',
    title: 'All daily essentials',
    description:
      'From pantry staples and snacks to dairy and household needs — one trusted place for it all.',
  },
]
