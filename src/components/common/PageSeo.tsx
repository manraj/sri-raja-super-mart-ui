import { PAGE_SEO, type PageSeoKey } from '../../constants/seo'
import { Seo } from './Seo'

export function PageSeo({ page }: { page: PageSeoKey }) {
  const meta = PAGE_SEO[page]
  return <Seo title={meta.title} description={meta.description} keywords={meta.keywords} />
}
