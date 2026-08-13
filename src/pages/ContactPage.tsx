import { CardContainer, PageBanner, PageSeo, SectionTitle } from '../components/common'
import { APP_NAME } from '../constants'
import { siteContent } from '../data/siteContent'
import { classNames } from '../utils/classNames'

const actionLinkClass = classNames(
  'inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-5 py-2.5',
  'text-sm font-medium text-white transition-opacity hover:opacity-90 sm:text-base',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
)

export function ContactPage() {
  const { contact } = siteContent

  return (
    <>
      <PageSeo page="contact" />
      <PageBanner
        title="Contact"
        subtitle={`Visit us or get in touch — ${APP_NAME} is here to help.`}
      />

      <div className="mt-8 space-y-10 sm:mt-10 sm:space-y-12">
        <section aria-labelledby="contact-shop-photo">
          <h2 id="contact-shop-photo" className="sr-only">
            Store photo
          </h2>
          <div className="overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200/80 sm:rounded-2xl">
            <img
              src={contact.shopImage.src}
              alt={contact.shopImage.alt}
              width={1200}
              height={675}
              decoding="async"
              className="aspect-[16/9] h-auto w-full object-cover"
            />
          </div>
        </section>

        <section aria-labelledby="contact-details">
          <SectionTitle
            id="contact-details"
            title="Store details"
            subtitle="Verified contact information for Sri Raja Super Mart"
          />
          <CardContainer className="max-w-3xl">
            <dl className="space-y-5 text-sm text-text-secondary sm:text-base">
              <div>
                <dt className="font-medium text-text-primary">Email</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${contact.email}`}
                    className="break-all text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-text-primary">Phone</dt>
                <dd className="mt-1">
                  <a
                    href={`tel:${contact.phoneE164}`}
                    className="text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    {contact.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-text-primary">Address</dt>
                <dd className="mt-1 space-y-2 leading-relaxed">
                  <p lang="ta">{contact.addressTamil}</p>
                  <p>{contact.addressEnglish}</p>
                </dd>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-text-primary">Coordinates</dt>
                  <dd className="mt-1">
                    {contact.latitude}° N, {contact.longitude}° E
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-text-primary">Plus Code</dt>
                  <dd className="mt-1">{contact.plusCode}</dd>
                </div>
              </div>
            </dl>
          </CardContainer>
        </section>

        <section aria-labelledby="contact-hours">
          <SectionTitle
            id="contact-hours"
            title="Business hours"
            subtitle="Standard neighbourhood supermarket timings"
          />
          <CardContainer className="max-w-3xl">
            <ul className="divide-y divide-slate-200">
              {contact.businessHours.map((slot) => (
                <li
                  key={slot.days}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium text-text-primary">{slot.days}</span>
                  <span className="text-text-secondary">{slot.hours}</span>
                </li>
              ))}
            </ul>
          </CardContainer>
        </section>

        <section aria-labelledby="contact-actions">
          <SectionTitle
            id="contact-actions"
            title="Reach us quickly"
            subtitle="Call, WhatsApp, or open directions in Google Maps"
          />
          <div className="flex max-w-3xl flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={`tel:${contact.phoneE164}`}
              className={classNames(
                actionLinkClass,
                'bg-primary focus-visible:ring-primary',
              )}
            >
              Call now
            </a>
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={classNames(
                actionLinkClass,
                'bg-[#25D366] focus-visible:ring-[#25D366]',
              )}
            >
              WhatsApp
            </a>
            <a
              href={contact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={classNames(
                actionLinkClass,
                'bg-secondary focus-visible:ring-secondary',
              )}
            >
              Get directions
            </a>
          </div>
        </section>

        <section aria-labelledby="contact-map">
          <SectionTitle
            id="contact-map"
            title="Find us on the map"
            subtitle="New Perungalathur, Chennai"
          />
          <div className="overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200/80 sm:rounded-2xl">
            <iframe
              title="Sri Raja Super Mart location on Google Maps"
              src={contact.mapsEmbedUrl}
              className="aspect-[16/10] h-auto w-full min-h-64 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      </div>
    </>
  )
}
