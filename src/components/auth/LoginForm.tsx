import { useState } from 'react'
import { FormField } from '../common/FormField'
import { PrimaryButton } from '../common/PrimaryButton'
import { StatusMessage } from '../common/StatusMessage'
import { useAuth } from '../../features/auth/AuthContext'

type LoginFormProps = {
  onSuccess?: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { login } = useAuth()
  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const error = await login(usernameOrEmail, password)
      if (error) {
        setMessage(error)
        setMessageType('error')
        return
      }
      setMessage('Thanks for logging in to Sri Raja Super Mart!')
      setMessageType('success')
      onSuccess?.()
    } finally {
      setSubmitting(false)
    }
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
