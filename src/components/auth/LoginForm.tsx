import { useState } from 'react'
import { FormField } from '../common/FormField'
import { PrimaryButton } from '../common/PrimaryButton'
import { StatusMessage } from '../common/StatusMessage'
import { TemporaryPasswordForm } from './TemporaryPasswordForm'
import { useAuth } from '../../features/auth/AuthContext'

type LoginFormProps = {
  onSuccess?: () => void
}

const SIGNED_IN_MESSAGE = 'Thanks for logging in to Sri Raja Super Mart!'

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { login } = useAuth()
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [submitting, setSubmitting] = useState(false)
  const [passwordChangeRequired, setPasswordChangeRequired] = useState(false)

  const handleSignedIn = () => {
    setPasswordChangeRequired(false)
    setMessage(SIGNED_IN_MESSAGE)
    setMessageType('success')
    onSuccess?.()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const result = await login(usernameOrEmail, password)
      if (result.status === 'password-change-required') {
        setPasswordChangeRequired(true)
        return
      }
      if (result.status === 'error') {
        setMessage(result.message)
        setMessageType('error')
        return
      }
      handleSignedIn()
    } finally {
      setSubmitting(false)
    }
  }

  if (passwordChangeRequired) {
    return (
      <TemporaryPasswordForm
        usernameOrEmail={usernameOrEmail}
        temporaryPassword={password}
        onSuccess={handleSignedIn}
        onCancel={() => {
          setPasswordChangeRequired(false)
          setPassword('')
        }}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <FormField
        id="login-username"
        label="Username or email"
        value={usernameOrEmail}
        onChange={(e) => setUsernameOrEmail(e.target.value)}
        required
        autoComplete="username"
      />
      <FormField
        id="login-password"
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />
      <PrimaryButton
        label={submitting ? 'Signing in…' : 'Login'}
        type="submit"
        fullWidth
        disabled={submitting}
      />
      <StatusMessage message={message} type={messageType} />
    </form>
  )
}
