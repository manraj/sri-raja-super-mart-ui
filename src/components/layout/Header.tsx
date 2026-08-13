import { Logo } from './Logo'
import { MainNav } from './MainNav'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-start gap-4 px-4 py-3 sm:items-center sm:px-6 lg:px-8">
        <Logo />
        <MainNav />
      </div>
    </header>
  )
}
