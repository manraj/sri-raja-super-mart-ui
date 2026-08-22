import { HelmetProvider } from 'react-helmet-async'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './app/AppProviders'
import { AppearanceDevPanel } from './platform/layout/AppearanceDevPanel'
import { router } from './routes'

export function App() {
  return (
    <HelmetProvider>
      <AppProviders>
        <RouterProvider router={router} />
        <AppearanceDevPanel />
      </AppProviders>
    </HelmetProvider>
  )
}
