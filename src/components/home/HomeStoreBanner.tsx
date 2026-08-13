import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { siteContent } from '../../data/siteContent'

export function HomeStoreBanner() {
  const { storeBanner } = siteContent

  return (
    <section
      className="mt-8 w-full min-w-0 overflow-x-hidden sm:mt-10"
      aria-labelledby="home-store-banner-heading"
    >
      <h2 id="home-store-banner-heading" className="sr-only">
        Store contact banner
      </h2>

      <Link
        to={ROUTES.CONTACT}
        aria-label="View store contact information"
        className="block min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:rounded-2xl"
      >
        <img
          src={storeBanner.imageSrc}
          alt={storeBanner.imageAlt}
          width={1200}
          height={600}
          decoding="async"
          className="aspect-[2/1] h-auto w-full rounded-xl object-contain shadow-sm ring-1 ring-slate-200/80 sm:rounded-2xl"
        />
      </Link>
    </section>
  )
}
