import { Logo } from './Logo'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Logo />
        <span className="rounded-full bg-soft-green px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          Coming soon
        </span>
      </div>
    </header>
  )
}
