import { CardContainer, PageBanner, PageSeo, SectionTitle } from '../components/common'
import { APP_NAME } from '../constants'
import { siteContent } from '../data/siteContent'

export function AboutPage() {
  const { about, contact } = siteContent

  return (
    <>
      <PageSeo page="about" />
      <PageBanner title="About Us" subtitle={`Learn more about ${APP_NAME}`} />
      <CardContainer className="mt-8">
        <p className="text-sm leading-relaxed text-text-secondary sm:text-base">{about}</p>
      </CardContainer>
      <section className="mt-10" aria-labelledby="about-contact">
        <SectionTitle id="about-contact" title="Contact" subtitle="Reach us anytime" />
        <CardContainer>
          <dl className="space-y-3 text-sm text-text-secondary sm:text-base">
            <div>
              <dt className="font-medium text-text-primary">Email</dt>
              <dd>{contact.email}</dd>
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
