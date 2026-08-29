export const PAGE_SEO = {
  home: {
    title: 'Sri Raja Super Mart — Fresh Groceries Online',
    description:
      'Shop fresh vegetables, fruits, grocery, snacks, and dairy at Sri Raja Super Mart.',
    keywords: 'Sri Raja Super Mart, supermarket, grocery, online shopping, retail',
  },
  about: {
    title: 'About Us — Sri Raja Super Mart',
    description: 'Learn about Sri Raja Super Mart — your trusted local supermarket.',
    keywords: 'Sri Raja Super Mart, about, supermarket, grocery',
  },
  contact: {
    title: 'Contact — Sri Raja Super Mart',
    description: 'Get in touch with Sri Raja Super Mart — email, phone, and location.',
    keywords: 'Sri Raja Super Mart, contact, support, supermarket',
  },
  login: {
    title: 'Login — Sri Raja Super Mart',
    description: 'Create an account or log in to Sri Raja Super Mart.',
    keywords: 'Sri Raja Super Mart, login, register, account',
  },
  products: {
    title: 'Products — Sri Raja Super Mart',
    description: 'Browse vegetables, fruits, grocery, snacks, and dairy products.',
    keywords: 'Sri Raja Super Mart, products, vegetables, fruits, grocery',
  },
  cart: {
    title: 'Cart — Sri Raja Super Mart',
    description: 'Review items in your shopping cart.',
    keywords: 'Sri Raja Super Mart, cart, shopping',
  },
  payment: {
    title: 'Payment — Sri Raja Super Mart',
    description: 'Select your payment mode — COD, GPay, PhonePe, or Paytm.',
    keywords: 'Sri Raja Super Mart, payment, checkout',
  },
  shipping: {
    title: 'Shipping — Sri Raja Super Mart',
    description: 'Track your order delivery progress.',
    keywords: 'Sri Raja Super Mart, shipping, delivery, tracking',
  },
  orders: {
    title: 'Orders — Sri Raja Super Mart',
    description: 'View your past and in-progress orders.',
    keywords: 'Sri Raja Super Mart, orders, order history, delivery',
  },
  notFound: {
    title: 'Page Not Found',
    description: 'The page you requested could not be found.',
    keywords: 'Sri Raja Super Mart, supermarket, grocery, offers, retail',
  },
  adminProducts: {
    title: 'Admin Products — Sri Raja Super Mart',
    description: 'Manage ecommerce products in the admin catalog.',
    keywords: 'Sri Raja Super Mart, admin, products, ecommerce',
  },
  adminProductNew: {
    title: 'Add Product — Sri Raja Super Mart Admin',
    description: 'Create a new product in the admin catalog.',
    keywords: 'Sri Raja Super Mart, admin, add product',
  },
  adminProductEdit: {
    title: 'Edit Product — Sri Raja Super Mart Admin',
    description: 'Update product details in the admin catalog.',
    keywords: 'Sri Raja Super Mart, admin, edit product',
  },
  adminProductPreview: {
    title: 'Product Preview — Sri Raja Super Mart Admin',
    description: 'Preview how a product appears to customers.',
    keywords: 'Sri Raja Super Mart, admin, product preview',
  },
} as const

export type PageSeoKey = keyof typeof PAGE_SEO
