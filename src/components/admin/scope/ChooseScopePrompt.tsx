import { CardContainer, EmptyState, PrimaryButton } from '../../common'
import { useAccessScopeSwitcher } from '../../../features/accessScope/AccessScopeSwitcherContext'

type ChooseScopePromptProps = {
  title: string
  description: string
  className?: string
}

/** Shown when a page needs a deeper level (e.g. a store) than the one the session works in. */
export function ChooseScopePrompt({ title, description, className }: ChooseScopePromptProps) {
  const { openSwitcher } = useAccessScopeSwitcher()
  return (
    <CardContainer className={className}>
      <EmptyState title={title} description={description} />
      <div className="mt-4 flex justify-center">
        <PrimaryButton label="Choose a level" onClick={openSwitcher} />
      </div>
    </CardContainer>
  )
}
