import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom'
import { ENV } from '../../constants/env'
import { ROUTES } from '../../constants'
import { PrimaryButton } from './PrimaryButton'
import { CardContainer } from './CardContainer'

type ErrorDetails = {
  title: string
  message: string
  status?: number
  name?: string
  stack?: string
}

function resolveError(error: unknown): ErrorDetails {
  if (isRouteErrorResponse(error)) {
    return {
      title: `Route error ${error.status}`,
      message: typeof error.data === 'string' ? error.data : error.statusText || 'Request failed',
      status: error.status,
    }
  }
  if (error instanceof Error) {
    return {
      title: error.name || 'Application error',
      message: error.message || 'Unexpected error',
      name: error.name,
      stack: error.stack,
    }
  }
  return {
    title: 'Unexpected error',
    message: typeof error === 'string' ? error : 'Something went wrong while rendering this page.',
  }
}

/**
 * React Router `errorElement` — catches render/loader failures with actionable diagnostics.
 */
export function RouteErrorFallback() {
  const error = useRouteError()
  const navigate = useNavigate()
  const details = resolveError(error)
  const locationHref = typeof window !== 'undefined' ? window.location.href : ''
  const report = [
    `url: ${locationHref}`,
    `title: ${details.title}`,
    details.status != null ? `status: ${details.status}` : null,
    details.name ? `name: ${details.name}` : null,
    `message: ${details.message}`,
    details.stack ? `stack:\n${details.stack}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col justify-center px-4 py-10">
      <CardContainer>
        <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
          Unexpected application error
        </p>
        <h1 className="mt-2 text-2xl font-bold text-text-primary">{details.title}</h1>
        <p className="mt-2 text-sm text-text-secondary">{details.message}</p>

        {locationHref && (
          <p className="mt-3 break-all font-mono text-xs text-text-secondary">
            URL: {locationHref}
          </p>
        )}

        {ENV.isDevelopment && details.stack && (
          <pre className="mt-4 max-h-72 overflow-auto rounded-lg bg-slate-950 p-3 text-[11px] leading-relaxed text-emerald-100">
            {details.stack}
          </pre>
        )}

        {!ENV.isDevelopment && (
          <p className="mt-3 text-xs text-text-secondary">
            Try again, or go back home. If this keeps happening, share the error title with the team.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <PrimaryButton label="Try again" onClick={() => navigate(0)} />
          <PrimaryButton label="Go home" onClick={() => navigate(ROUTES.HOME)} />
          {ENV.isDevelopment && (
            <PrimaryButton
              label="Copy error details"
              onClick={() => {
                void navigator.clipboard.writeText(report)
              }}
            />
          )}
        </div>
      </CardContainer>
    </div>
  )
}
