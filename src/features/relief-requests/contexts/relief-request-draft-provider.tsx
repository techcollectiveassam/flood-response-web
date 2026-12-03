import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  ReliefNeedCategory,
  ReliefRequestDraft,
} from '../types/relief-request-draft'
import { ReliefRequestDraftContext } from './relief-request-draft-context'

type ReliefRequestDraftProviderProps = {
  children: ReactNode
}

export function ReliefRequestDraftProvider({
  children,
}: ReliefRequestDraftProviderProps) {
  const [draft, setDraft] = useState<ReliefRequestDraft>({ category: null })

  const selectCategory = useCallback((category: ReliefNeedCategory) => {
    setDraft((current) => ({ ...current, category }))
  }, [])

  return (
    <ReliefRequestDraftContext.Provider value={{ draft, selectCategory }}>
      {children}
    </ReliefRequestDraftContext.Provider>
  )
}
