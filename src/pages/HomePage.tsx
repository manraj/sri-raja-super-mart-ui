import { PageSeo } from '../components/common'
import { HomeCategories } from '../components/home/HomeCategories'
import { HomeFeaturedProducts } from '../components/home/HomeFeaturedProducts'
import { HomeHero } from '../components/home/HomeHero'
import { HomeServiceBenefits } from '../components/home/HomeServiceBenefits'
import { HomeStoreBanner } from '../components/home/HomeStoreBanner'
import { HomeStoreVisit } from '../components/home/HomeStoreVisit'

export function HomePage() {
  return (
    <>
      <PageSeo page="home" />
      <HomeHero />
      <HomeStoreBanner />
      <HomeCategories />
      <HomeFeaturedProducts />
      <HomeStoreVisit />
      <HomeServiceBenefits />
    </>
  )
}
