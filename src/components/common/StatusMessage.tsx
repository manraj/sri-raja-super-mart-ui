import { classNames } from '../../utils/classNames'

type StatusMessageProps = {
  message: string
  type?: 'success' | 'error'
}

export function StatusMessage({ message, type = 'success' }: StatusMessageProps) {
  if (!message) return null

  return (
    <p
      role="status"
      className={classNames(
        'mt-3 text-center text-sm',
        type === 'success' ? 'text-primary' : 'text-red-600',
      )}
    >
      {message}
    </p>
  )
}
