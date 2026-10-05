import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { ScopeSwitcherDialog } from '../../components/admin/scope/ScopeSwitcherDialog'

type AccessScopeSwitcherValue = {
  openSwitcher: () => void
  /** Pages with unsaved edits register a message so switching level asks before discarding them. */
  setUnsavedChanges: (message: string | null) => void
}

const AccessScopeSwitcherContext = createContext<AccessScopeSwitcherValue | null>(null)

export function AccessScopeSwitcherProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [unsavedChanges, setUnsavedChanges] = useState<string | null>(null)

  const openSwitcher = useCallback(() => setOpen(true), [])
  const closeSwitcher = useCallback(() => setOpen(false), [])

  const value = useMemo(() => ({ openSwitcher, setUnsavedChanges }), [openSwitcher])

  return (
    <AccessScopeSwitcherContext.Provider value={value}>
      {children}
      <ScopeSwitcherDialog open={open} onClose={closeSwitcher} unsavedChanges={unsavedChanges} />
    </AccessScopeSwitcherContext.Provider>
  )
}

/** For components shared with the storefront, where the switcher is not mounted. */
export function useOptionalAccessScopeSwitcher(): AccessScopeSwitcherValue | null {
  return useContext(AccessScopeSwitcherContext)
}

export function useAccessScopeSwitcher(): AccessScopeSwitcherValue {
  const context = useContext(AccessScopeSwitcherContext)
  if (!context) {
    throw new Error('useAccessScopeSwitcher must be used within AccessScopeSwitcherProvider')
  }
  return context
}
