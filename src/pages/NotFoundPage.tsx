import { useNavigate } from 'react-router-dom'
import { PageBanner, PageSeo, PrimaryButton } from '../components/common'
import { ROUTES } from '../constants'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <>
      <PageSeo page="notFound" />
      <div className="space-y-8 py-4 sm:py-8">
        <PageBanner
          title="Page Not Found"
          subtitle="The page you are looking for may have moved or does not exist."
        />
        <div className="text-center">
          <p className="text-6xl font-bold text-slate-300 sm:text-8xl" aria-hidden>
            404
          </p>
          <PrimaryButton
            label="Go Back Home"
            onClick={() => navigate(ROUTES.HOME)}
            className="mt-6"
          />
        </div>
      </div>
    </>
  )
}
