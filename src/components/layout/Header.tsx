import { Logo } from './Logo'
import { HeaderCartLink } from './HeaderCartLink'
import { MainNav } from './MainNav'
import { UserProfileMenu } from './UserProfileMenu'

export function Header() {
  return (
    <header className="app-header sticky top-0 z-50 backdrop-blur">
      <div className="app-header-inner mx-auto flex w-full items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Logo />
        <MainNav />
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <HeaderCartLink className="app-header-icon-button relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-primary transition-colors hover:bg-soft-green/60 hover:text-primary" />
          <UserProfileMenu />
        </div>
      </div>
    </header>
  )
}
