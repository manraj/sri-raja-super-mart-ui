import {
  CardContainer,
  PageBanner,
  PageSeo,
  SectionTitle,
} from '../components/common'
import { APP_NAME } from '../constants'
import { siteContent } from '../data/siteContent'

export function HomePage() {
  const { tagline, intro, note, plannedFeatures, contact } = siteContent

  return (
    <>
      <PageSeo page="home" />
      <div className="space-y-10 sm:space-y-12">
        <PageBanner title={`Welcome to ${APP_NAME}`} subtitle={tagline} />

        <CardContainer>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-soft-green px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              Under construction
            </span>
            <span className="text-sm text-text-secondary">Our website is being prepared.</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary sm:text-base">{intro}</p>
          {note && (
            <p className="mt-3 text-sm leading-relaxed text-text-secondary italic">{note}</p>
          )}
        </CardContainer>

        <section aria-labelledby="planned-features">
          <SectionTitle
            id="planned-features"
            title="What to expect"
            subtitle="Planned sections for this website"
          />
          <ul className="grid gap-3 sm:grid-cols-2" role="list">
            {plannedFeatures.map((feature) => (
              <li key={feature}>
                <CardContainer className="h-full">
                  <p className="text-sm leading-relaxed text-text-secondary">{feature}</p>
                </CardContainer>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="contact-info">
          <SectionTitle
            id="contact-info"
            title="Contact"
            subtitle="Reach us while the site is under construction"
          />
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
      </div>
    </>
  )
}
