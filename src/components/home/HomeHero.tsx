import { TextLink } from '../common'
import { ROUTES } from '../../constants'
import { siteContent } from '../../data/siteContent'
import { classNames } from '../../utils/classNames'

const secondaryCtaClass = classNames(
  'inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5',
  'bg-secondary text-sm font-medium text-white transition-opacity sm:text-base',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2',
)

export function HomeHero() {
  const { hero, contact } = siteContent
  const mapsUrl = contact.mapsUrl.trim()
  const hasMapsUrl = mapsUrl.length > 0

  return (
    <section
      className="relative w-full min-w-0 overflow-x-hidden rounded-xl bg-gradient-to-br from-soft-green/40 via-background to-background px-4 py-8 sm:rounded-2xl sm:px-6 sm:py-10 md:px-8 md:py-12 lg:px-10"
      aria-labelledby="home-hero-heading"
    >
      <div className="mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 order-1">
          <h1
            id="home-hero-heading"
            lang="ta"
            className="text-balance break-words text-2xl font-bold leading-snug tracking-tight text-text-primary sm:text-3xl md:text-4xl lg:text-[2.5rem] lg:leading-tight"
          >
            {hero.tamilHeading}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
            {hero.englishLead}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
            {hero.englishSupport}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <TextLink
              to={ROUTES.PRODUCTS}
              label="Shop Now"
              className="w-full sm:w-auto sm:text-base"
            />
            {hasMapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={classNames(secondaryCtaClass, 'w-full hover:opacity-90 sm:w-auto')}
              >
                Get Directions
              </a>
            ) : (
              <button
                type="button"
                disabled
                className={classNames(
                  secondaryCtaClass,
                  'w-full cursor-not-allowed opacity-50 sm:w-auto',
                )}
                title="Add contact.mapsUrl in site content to enable directions"
              >
                Get Directions
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0 order-2">
          <div className="overflow-hidden rounded-2xl bg-soft-green/30 shadow-md ring-1 ring-primary/10">
            <img
              src={hero.imageSrc}
              alt={hero.imageAlt}
              width={800}
              height={600}
              decoding="async"
              fetchPriority="high"
              className="aspect-[4/3] h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
