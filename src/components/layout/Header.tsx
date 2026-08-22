import { Logo } from './Logo'
import { MainNav } from './MainNav'
import { ThemeSwitcher } from '../../platform/theme/ThemeSwitcher'

export function Header() {
  return (
    <header className="app-header sticky top-0 z-50 backdrop-blur">
      <div className="app-header-inner mx-auto flex w-full items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Logo />
        <MainNav />
        <ThemeSwitcher compact className="hidden shrink-0 sm:inline-flex" />
      </div>
    </header>
  )
}
