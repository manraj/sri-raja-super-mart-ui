import { PageSeo } from '../components/common'
import { HomeHero } from '../components/home/HomeHero'

export function HomePage() {
  return (
    <>
      <PageSeo page="home" />
      <HomeHero />
    </>
  )
}
