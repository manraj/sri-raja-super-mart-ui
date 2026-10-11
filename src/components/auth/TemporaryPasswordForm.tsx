import { useState } from 'react'
import { FormField } from '../common/FormField'
import { PrimaryButton } from '../common/PrimaryButton'
import { StatusMessage } from '../common/StatusMessage'
import { useAuth } from '../../features/auth/AuthContext'

type TemporaryPasswordFormProps = {
  usernameOrEmail: string
  temporaryPassword: string
  onSuccess: () => void
  onCancel: () => void
}

export function TemporaryPasswordForm({
  usernameOrEmail,
  temporaryPassword,
  onSuccess,
  onCancel,
}: TemporaryPasswordFormProps) {
  const { changeTemporaryPassword } = useAuth()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const failure = await changeTemporaryPassword(usernameOrEmail, temporaryPassword, newPassword, confirmPassword)
      if (failure) {
        setError(failure)
        return
      }
      onSuccess()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <p className="mb-4 rounded-lg bg-soft-green px-3 py-2.5 text-sm text-text-primary">
        Your account was set up with a temporary password. Choose a new password to finish signing in.
      </p>
      <FormField
        id="new-password"
        label="New password"
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        required
        minLength={8}
        autoComplete="new-password"
      />
      <FormField
        id="confirm-new-password"
        label="Confirm new password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        minLength={8}
        autoComplete="new-password"
      />
      <PrimaryButton
        label={submitting ? 'Saving…' : 'Set password and sign in'}
        type="submit"
        fullWidth
        disabled={submitting}
      />
      <StatusMessage message={error} type="error" />
      <button
        type="button"
        onClick={onCancel}
        className="mt-3 w-full text-sm text-text-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        Use a different account
      </button>
    </form>
  )
}
