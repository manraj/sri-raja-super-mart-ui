import { CardContainer, SectionTitle } from '../common'
import {
  homeServiceBenefits,
  homeServiceBenefitsIntro,
} from '../../data/homeContent'

export function HomeServiceBenefits() {
  const { title, subtitle } = homeServiceBenefitsIntro

  return (
    <section
      className="mt-10 w-full min-w-0 sm:mt-12"
      aria-labelledby="home-benefits-heading"
    >
      <SectionTitle id="home-benefits-heading" title={title} subtitle={subtitle} centered />

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {homeServiceBenefits.map((benefit) => (
          <li key={benefit.id}>
            <CardContainer className="h-full">
              <h3 className="text-base font-semibold text-primary sm:text-lg">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                {benefit.description}
              </p>
            </CardContainer>
          </li>
        ))}
      </ul>
    </section>
  )
}
