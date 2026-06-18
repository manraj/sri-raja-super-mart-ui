export function PageLoader() {
  return (
    <div
      className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div
        className="h-10 w-10 rounded-full border-2 border-soft-green border-t-primary"
        aria-hidden
      />
      <p className="text-sm text-text-secondary">Loading…</p>
    </div>
  )
}
