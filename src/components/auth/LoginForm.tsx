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
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const error = login(username, password)
    if (error) {
      setMessage(error)
      setMessageType('error')
      return
    }
    setMessage('Thanks for logging in to Sri Raja Super Mart!')
    setMessageType('success')
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit}>
      <FormField
        id="login-username"
        label="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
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
      <PrimaryButton label="Login" type="submit" fullWidth />
      <StatusMessage message={message} type={messageType} />
    </form>
  )
}
