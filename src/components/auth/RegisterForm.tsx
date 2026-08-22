import { useState } from 'react'
import { FormField } from '../common/FormField'
import { PrimaryButton } from '../common/PrimaryButton'
import { StatusMessage } from '../common/StatusMessage'
import { useAuth } from '../../features/auth/AuthContext'

type RegisterFormProps = {
  onRegistered: () => void
}

export function RegisterForm({ onRegistered }: RegisterFormProps) {
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const error = await register(
        username,
        email,
        password,
        confirmPassword,
        displayName || username,
      )
      if (error) {
        setMessage(error)
        setMessageType('error')
        return
      }
      setMessage('Account created — you are signed in.')
      setMessageType('success')
      onRegistered()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FormField
        id="register-name"
        label="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        autoComplete="username"
      />
      <FormField
        id="register-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      <FormField
        id="register-display-name"
        label="Display name"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        autoComplete="name"
      />
      <FormField
        id="register-password"
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="new-password"
      />
      <FormField
        id="confirm-password"
        label="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        autoComplete="new-password"
      />
      <PrimaryButton
        label={submitting ? 'Creating…' : 'Create Account'}
        type="submit"
        fullWidth
        disabled={submitting}
      />
      <StatusMessage message={message} type={messageType} />
    </form>
  )
}
