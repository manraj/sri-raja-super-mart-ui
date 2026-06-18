import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'

type MainLayoutProps = {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-hidden bg-background text-text-primary">
      <Header />
      <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10 lg:px-10">
        {children}
      </div>
      <Footer />
    </div>
  )
}
