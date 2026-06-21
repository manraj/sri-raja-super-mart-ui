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
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const error = register(username, password, confirmPassword)
    if (error) {
      setMessage(error)
      setMessageType('error')
      return
    }
    setMessage('Account created! Please log in below.')
    setMessageType('success')
    onRegistered()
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
      <PrimaryButton label="Create Account" type="submit" fullWidth />
      <StatusMessage message={message} type={messageType} />
    </form>
  )
}
