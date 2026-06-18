export const PAGE_SEO = {
  home: {
    title: 'Sri Raja Super Mart — Coming Soon',
    description: 'Sri Raja Super Mart — fresh products and great value. Our website is under construction.',
    keywords: 'Sri Raja Super Mart, supermarket, grocery, offers, retail',
  },
  notFound: {
    title: 'Page Not Found',
    description: 'The page you requested could not be found.',
    keywords: 'Sri Raja Super Mart, supermarket, grocery, offers, retail',
  },
} as const

export type PageSeoKey = keyof typeof PAGE_SEO
