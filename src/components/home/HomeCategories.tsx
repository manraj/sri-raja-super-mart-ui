import { Link } from 'react-router-dom'
import { SectionTitle } from '../common'
import { ROUTES } from '../../constants'
import {
  homeCategories,
  homeCategoriesIntro,
} from '../../data/homeContent'

export function HomeCategories() {
  const { title, subtitle } = homeCategoriesIntro

  return (
    <section
      className="mt-10 w-full min-w-0 sm:mt-12"
      aria-labelledby="home-categories-heading"
    >
      <SectionTitle id="home-categories-heading" title={title} subtitle={subtitle} centered />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
        {homeCategories.map((category) => (
          <li key={category.id}>
            <Link
              to={`${ROUTES.PRODUCTS}?category=${category.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl bg-white text-center shadow-sm ring-1 ring-slate-200/80 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:rounded-2xl"
            >
              <img
                src={category.image}
                alt=""
                width={320}
                height={240}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] h-auto w-full object-cover transition-transform group-hover:scale-[1.02]"
              />
              <div className="flex flex-1 flex-col gap-1 px-3 py-3 sm:px-4 sm:py-4">
                <span className="text-sm font-semibold text-primary sm:text-base">
                  {category.label}
                </span>
                <span className="hidden text-xs leading-relaxed text-text-secondary sm:block">
                  {category.description}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
