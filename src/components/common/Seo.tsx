import { Helmet } from 'react-helmet-async'
import { APP_NAME } from '../../constants'

export interface SeoProps {
  title: string
  description: string
  keywords?: string
}

export function Seo({ title, description, keywords }: SeoProps) {
  const fullTitle = title.includes(APP_NAME) ? title : `${title} | ${APP_NAME}`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta name="twitter:card" content="summary" />
    </Helmet>
  )
}
