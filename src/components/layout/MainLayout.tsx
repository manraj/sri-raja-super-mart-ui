import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'

type MainLayoutProps = {
  children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="app-shell flex min-h-screen min-w-0 flex-col overflow-x-hidden">
      <Header />
      <div className="app-content mx-auto flex w-full min-w-0 flex-1 flex-col">{children}</div>
      <Footer />
    </div>
  )
}
