import { APP_NAME } from '../../constants'
import { Logo } from './Logo'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Logo size="sm" showWordmark />
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-text-secondary">
          Fresh products, great value — shop online with Sri Raja Supermart.
        </p>
      </div>
      <div className="border-t border-slate-200/80 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-text-secondary sm:text-sm">
            &copy; {year} {APP_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
