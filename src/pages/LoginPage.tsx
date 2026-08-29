import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LoginForm } from '../components/auth/LoginForm'
import { RegisterForm } from '../components/auth/RegisterForm'
import { CardContainer, PageBanner, PageSeo } from '../components/common'
import { ROUTES } from '../constants'
import { useAuth } from '../features/auth/AuthContext'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo =
    (location.state as { from?: string } | null)?.from ?? ROUTES.PRODUCTS
  const { user } = useAuth()
  const [mode, setMode] = useState<'register' | 'login'>('register')

  const goAfterLogin = () => {
    window.setTimeout(() => navigate(returnTo), 1000)
  }

  if (user) {
    return (
      <>
        <PageSeo page="login" />
        <PageBanner title="Account" subtitle={`Signed in as ${user.username}`} />
        <CardContainer className="mx-auto mt-8 max-w-md text-center">
          <p className="text-text-secondary">You are already logged in.</p>
        </CardContainer>
      </>
    )
  }

  return (
    <>
      <PageSeo page="login" />
      <PageBanner
        title={mode === 'register' ? 'Create Account' : 'Login'}
        subtitle="Guest checkout is available — login is optional"
      />
      <CardContainer className="mx-auto mt-8 max-w-md">
        {mode === 'register' ? (
          <RegisterForm
            onRegistered={goAfterLogin}
          />
        ) : (
          <LoginForm onSuccess={goAfterLogin} />
        )}
        <p className="mt-6 text-center text-sm text-text-secondary">
          {mode === 'register' ? (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                Log in
              </button>
            </>
          ) : (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                Create account
              </button>
            </>
          )}
        </p>
      </CardContainer>
    </>
  )
}
