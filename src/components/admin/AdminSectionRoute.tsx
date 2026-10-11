import { Outlet } from 'react-router-dom'
import { CardContainer, EmptyState } from '../common'
import { ChooseScopePrompt } from './scope/ChooseScopePrompt'
import { activeScopeOf, hasAdminRole } from '../../features/accessScope/accessScopeUtils'
import { canOpenAdminSection, type AdminSection } from '../../features/accessScope/adminSections'
import { useAuth } from '../../features/auth/AuthContext'
import { useNodeLabels } from '../../features/organization/NodeLabelsContext'

interface AdminSectionRouteProps {
  section: AdminSection
}

/** Renders the section's pages only when the session's roles and active level open it. */
export function AdminSectionRoute({ section }: AdminSectionRouteProps) {
  const { user } = useAuth()
  const { levelLabel } = useNodeLabels()

  if (canOpenAdminSection(user, section)) {
    return <Outlet />
  }

  if (hasAdminRole(user)) {
    const level = levelLabel(activeScopeOf(user).level).toLowerCase()
    return (
      <ChooseScopePrompt
        title="No access"
        description={`This page is not available at the ${level} level you are working in. Switch to another level, or ask an administrator for access.`}
      />
    )
  }

  return (
    <CardContainer>
      <EmptyState title="No access" description="Your account does not have access to this page." />
    </CardContainer>
  )
}
