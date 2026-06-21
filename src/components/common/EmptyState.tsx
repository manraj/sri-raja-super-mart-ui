type EmptyStateProps = {
  title: string
  description?: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="py-10 text-center">
      <p className="text-lg font-medium text-text-primary">{title}</p>
      {description && <p className="mt-2 text-sm text-text-secondary">{description}</p>}
    </div>
  )
}
