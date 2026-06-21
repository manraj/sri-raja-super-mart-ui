import { HelmetProvider } from 'react-helmet-async'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './app/AppProviders'
import { router } from './routes'

export function App() {
  return (
    <HelmetProvider>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </HelmetProvider>
  )
}
