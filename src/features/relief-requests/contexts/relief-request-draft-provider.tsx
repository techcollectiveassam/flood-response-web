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
  const [draft, setDraft] = useState<ReliefRequestDraft>({
    category: null,
    itemDescription: '',
    beneficiaries: '',
    urgency: null,
    mobileNumber: '',
    deliveryPoint: null,
  })

  const selectCategory = useCallback((category: ReliefNeedCategory) => {
    setDraft((current) => ({ ...current, category }))
  }, [])

  const updateDraft = useCallback((patch: Partial<ReliefRequestDraft>) => {
    setDraft((current) => ({ ...current, ...patch }))
  }, [])

  return (
    <ReliefRequestDraftContext.Provider
      value={{ draft, selectCategory, updateDraft }}
    >
      {children}
    </ReliefRequestDraftContext.Provider>
  )
}
