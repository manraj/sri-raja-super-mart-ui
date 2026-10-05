import { useCallback, useState } from 'react'
import { getSession, type AuthSession } from '../../integrations/backend'
import { useAuth } from '../../features/auth/AuthContext'
import { ENV } from '../../constants/env'
import { cn } from '../../utils'

/**
 * Dev-only inspector for the cookie session claims returned by GET /auth/session.
 * Does not expose the raw JWT (HttpOnly); shows roles/permissions/scope from the API.
 */
export function SessionDebugPanel() {
  const { user, isLoading, refreshSession } = useAuth()
  const [open, setOpen] = useState(false)
  const [raw, setRaw] = useState<AuthSession | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const reload = useCallback(async () => {
    setBusy(true)
    setError(null)
    setCopied(false)
    try {
      await refreshSession()
      const session = await getSession()
      setRaw(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load /auth/session')
    } finally {
      setBusy(false)
    }
  }, [refreshSession])

  const copyJson = useCallback(async () => {
    const payload = raw ?? {
      authenticated: Boolean(user),
      user: user ?? undefined,
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
      setCopied(true)
    } catch {
      setError('Clipboard copy failed')
    }
  }, [raw, user])

  if (!ENV.isDevelopment) {
    return null
  }

  const displayUser = raw?.user ?? user
  const roles = displayUser?.roles ?? []
  const permissions = [...(displayUser?.permissions ?? [])].sort()

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-[100] flex max-w-[min(100vw-1.5rem,24rem)] flex-col items-start gap-2">
      {open && (
        <div
          className={cn(
            'pointer-events-auto max-h-[70vh] w-[min(100vw-1.5rem,24rem)] overflow-auto rounded-lg border border-slate-700',
            'bg-slate-950/95 p-3 text-left text-xs text-slate-100 shadow-xl backdrop-blur',
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-semibold tracking-wide text-emerald-300">Session claims (dev)</p>
            <button
              type="button"
              className="rounded px-1.5 py-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <p className="mb-2 text-[11px] text-slate-400">
            Source: <code className="text-slate-300">GET /auth/session</code> (not the raw JWT).
          </p>

          {isLoading && !displayUser ? (
            <p className="text-slate-400">Loading session…</p>
          ) : !displayUser ? (
            <p className="text-amber-300">Not authenticated — sign in, then Refresh.</p>
          ) : (
            <dl className="space-y-1.5">
              <Row label="userId" value={displayUser.userId} />
              <Row label="username" value={displayUser.username} />
              <Row label="email" value={displayUser.email} />
              <Row label="tenantId" value={displayUser.tenantId ?? '—'} />
              <Row label="organizationId" value={displayUser.organizationId ?? '—'} />
              <Row
                label="organizationIds"
                value={(displayUser.organizationIds ?? []).join(', ') || '—'}
              />
              <Row label="organizationUnitId" value={displayUser.organizationUnitId ?? '—'} />
              <Row
                label="organizationUnitIds"
                value={(displayUser.organizationUnitIds ?? []).join(', ') || '—'}
              />
              <div>
                <dt className="text-slate-500">roles ({roles.length})</dt>
                <dd className="mt-0.5 break-all font-mono text-[11px] text-emerald-200">
                  {roles.length ? roles.join(', ') : '∅ empty — token has no roles'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">permissions ({permissions.length})</dt>
                <dd className="mt-0.5 max-h-40 overflow-auto break-all font-mono text-[11px] text-sky-200">
                  {permissions.length ? permissions.join('\n') : '∅ empty — no permissions in session'}
                </dd>
              </div>
            </dl>
          )}

          {error && <p className="mt-2 text-red-300">{error}</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void reload()}
              className="rounded bg-emerald-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              {busy ? 'Refreshing…' : 'Refresh /auth/session'}
            </button>
            <button
              type="button"
              onClick={() => void copyJson()}
              className="rounded bg-slate-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-slate-600"
            >
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </div>

          {raw && (
            <pre className="mt-3 max-h-36 overflow-auto rounded bg-black/40 p-2 font-mono text-[10px] text-slate-300">
              {JSON.stringify(raw, null, 2)}
            </pre>
          )}
        </div>
      )}

      <button
        type="button"
        className={cn(
          'pointer-events-auto rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5',
          'text-[11px] font-semibold text-emerald-300 shadow-lg hover:bg-slate-800',
        )}
        onClick={() => {
          setOpen((prev) => !prev)
          if (!open && !raw) {
            void reload()
          }
        }}
      >
        {open ? 'Hide session' : 'Session claims'}
      </button>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="break-all font-mono text-[11px] text-slate-100">{value}</dd>
    </div>
  )
}
