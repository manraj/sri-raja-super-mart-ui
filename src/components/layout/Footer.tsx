import { APP_NAME } from '../../constants'
import { ThemeSwitcher } from '../../platform/theme/ThemeSwitcher'
import { Logo } from './Logo'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="app-footer mt-auto">
      <div className="app-footer-inner mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo size="sm" showWordmark />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-text-secondary">
              Fresh products, great value — shop online with Sri Raja Supermart.
            </p>
          </div>
          <ThemeSwitcher />
        </div>
      </div>
      <div className="border-t border-line bg-background">
        <div className="app-footer-inner mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-text-secondary sm:text-sm">
            &copy; {year} {APP_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
