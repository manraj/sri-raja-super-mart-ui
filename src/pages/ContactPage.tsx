import { CardContainer, PageBanner, PageSeo, SectionTitle } from '../components/common'
import { APP_NAME } from '../constants'
import { siteContent } from '../data/siteContent'

export function ContactPage() {
  const { contact } = siteContent

  return (
    <>
      <PageSeo page="contact" />
      <PageBanner
        title="Contact"
        subtitle={`We would love to hear from you — reach ${APP_NAME} anytime.`}
      />
      <section className="mt-8" aria-labelledby="contact-details">
        <SectionTitle id="contact-details" title="Get in touch" subtitle="Email, phone, and location" />
        <CardContainer className="mx-auto max-w-xl">
          <dl className="space-y-4 text-sm text-text-secondary sm:text-base">
            <div>
              <dt className="font-medium text-text-primary">Email</dt>
              <dd>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-primary hover:underline"
                >
                  {contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary">Phone</dt>
              <dd>{contact.phone}</dd>
            </div>
            <div>
              <dt className="font-medium text-text-primary">Location</dt>
              <dd>{contact.location}</dd>
            </div>
          </dl>
        </CardContainer>
      </section>
    </>
  )
}
