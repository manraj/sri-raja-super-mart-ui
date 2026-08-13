import { Link } from 'react-router-dom'
import { SectionTitle } from '../common'
import { ROUTES } from '../../constants'
import { homeStoreVisit, homeStoreVisitIntro } from '../../data/homeContent'
import { siteContent } from '../../data/siteContent'
import { classNames } from '../../utils/classNames'

const ctaClass = classNames(
  'inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5',
  'text-sm font-medium text-white transition-opacity hover:opacity-90 sm:text-base',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
)

export function HomeStoreVisit() {
  const { title, subtitle } = homeStoreVisitIntro
  const { contact } = siteContent

  return (
    <section
      className="mt-10 w-full min-w-0 sm:mt-12"
      aria-labelledby="home-store-visit-heading"
    >
      <SectionTitle id="home-store-visit-heading" title={title} subtitle={subtitle} centered />

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm sm:rounded-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="min-w-0">
            <img
              src={contact.shopImage.src}
              alt={contact.shopImage.alt}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto lg:min-h-[22rem]"
            />
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-4 p-5 sm:p-6 md:p-8">
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              {homeStoreVisit.description}
            </p>

            <address className="not-italic text-sm leading-relaxed text-text-primary sm:text-base">
              <p lang="ta">{contact.addressTamil}</p>
              <p className="mt-2 text-text-secondary">{contact.addressEnglish}</p>
            </address>

            <ul className="space-y-1 text-sm text-text-secondary">
              {contact.businessHours.map((slot) => (
                <li key={slot.days} className="flex flex-wrap gap-x-2">
                  <span className="font-medium text-text-primary">{slot.days}:</span>
                  <span>{slot.hours}</span>
                </li>
              ))}
            </ul>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={classNames(ctaClass, 'bg-secondary focus-visible:ring-secondary')}
              >
                {homeStoreVisit.ctaLabel}
              </a>
              <Link
                to={ROUTES.CONTACT}
                className={classNames(ctaClass, 'bg-primary focus-visible:ring-primary')}
              >
                {homeStoreVisit.secondaryCtaLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
