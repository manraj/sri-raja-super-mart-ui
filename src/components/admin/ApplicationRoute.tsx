import { Outlet } from 'react-router-dom'
import { CardContainer, EmptyState } from '../common'
import { useAuth } from '../../features/auth/AuthContext'
import { hasApplication } from '../../features/organization/applicationAccess'
import type { ApplicationCode } from '../../integrations/backend/organization/organization.types'
import { APPLICATION_META } from '../../utils/organizationLabels'

interface ApplicationRouteProps {
  code: ApplicationCode
}

/** Renders the module's pages only when the session's tenant has the application enabled. */
export function ApplicationRoute({ code }: ApplicationRouteProps) {
  const { user } = useAuth()

  if (!hasApplication(user, code)) {
    const name = APPLICATION_META[code].name
    return (
      <CardContainer>
        <EmptyState
          title={`${name} is not enabled`}
          description={`Your tenant does not have ${name}. Contact the platform owner to enable it.`}
        />
      </CardContainer>
    )
  }

  return <Outlet />
}
