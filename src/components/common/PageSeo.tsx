import { PAGE_SEO, type PageSeoKey } from '../../constants/seo'
import { useNodeLabels } from '../../features/organization/NodeLabelsContext'
import { fillNodeLabels } from '../../features/organization/nodeLabels'
import { Seo } from './Seo'

export function PageSeo({ page }: { page: PageSeoKey }) {
  const labels = useNodeLabels()
  const meta = PAGE_SEO[page]
  return (
    <Seo
      title={fillNodeLabels(meta.title, labels)}
      description={meta.description}
      keywords={meta.keywords}
    />
  )
}
