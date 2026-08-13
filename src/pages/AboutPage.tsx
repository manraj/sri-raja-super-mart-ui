import { CardContainer, PageBanner, PageSeo, SectionTitle } from '../components/common'
import { APP_NAME } from '../constants'
import { siteContent } from '../data/siteContent'

export function AboutPage() {
  const { about } = siteContent

  return (
    <>
      <PageSeo page="about" />
      <PageBanner title="About Us" subtitle={`Learn more about ${APP_NAME}`} />

      <div className="mt-8 space-y-10 sm:mt-10 sm:space-y-12">
        <section aria-labelledby="about-story">
          <SectionTitle
            id="about-story"
            title="Our story"
            subtitle="A trusted neighbourhood supermarket for everyday needs"
          />
          <CardContainer className="max-w-3xl">
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              {about.story}
            </p>
          </CardContainer>
        </section>

        <section aria-labelledby="about-logo" className="text-center">
          <h2 id="about-logo" className="sr-only">
            Our logo
          </h2>
          <div className="mx-auto flex max-w-md items-center justify-center rounded-xl bg-white px-6 py-8 shadow-sm ring-1 ring-slate-200/80 sm:rounded-2xl sm:px-10 sm:py-10">
            <img
              src={about.logo.src}
              alt={about.logo.alt}
              width={480}
              height={240}
              decoding="async"
              className="h-auto w-full max-w-sm object-contain"
            />
          </div>
        </section>

        <section aria-labelledby="about-interior">
          <SectionTitle
            id="about-interior"
            title="Inside our store"
            subtitle="A glimpse of the aisles where we serve our community"
          />
          <ul
            className={
              about.interiorPhotos.length > 1
                ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6'
                : 'mx-auto max-w-3xl'
            }
          >
            {about.interiorPhotos.map((photo) => (
              <li key={photo.src}>
                <div className="overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200/80 sm:rounded-2xl">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={1200}
                    height={800}
                    decoding="async"
                    loading="lazy"
                    className="aspect-[3/2] h-auto w-full object-cover"
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="about-values">
          <SectionTitle
            id="about-values"
            title="Quality, Trust and Service"
            subtitle="The promise behind every visit to Sri Raja Super Mart"
            centered
          />
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {about.values.map((value) => (
              <li key={value.title}>
                <CardContainer className="h-full text-center">
                  <h3 className="text-lg font-semibold text-primary sm:text-xl">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                    {value.description}
                  </p>
                </CardContainer>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
