import { PageBanner, PageSeo, TextLink } from '../components/common'
import { APP_NAME, ROUTES } from '../constants'
import { siteContent } from '../data/siteContent'

export function HomePage() {
  const { tagline } = siteContent

  return (
    <>
      <PageSeo page="home" />
      <div className="mx-auto max-w-3xl">
        <PageBanner
          title={`Welcome to ${APP_NAME}`}
          subtitle="Fresh finds and great deals — that's what a supermarket adventure feels like!"
        />
        <div className="mt-8 text-center">
          <p className="text-base text-text-secondary sm:text-lg">{tagline}</p>
          <div className="mt-8">
            <TextLink to={ROUTES.PRODUCTS} label="Shop Now" />
          </div>
        </div>
      </div>
    </>
  )
}
