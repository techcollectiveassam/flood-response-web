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

const initialDraft: ReliefRequestDraft = {
  category: null,
  itemDescription: '',
  beneficiaries: '',
  urgency: null,
  mobileNumber: '',
  deliveryPoint: null,
}

export function ReliefRequestDraftProvider({
  children,
}: ReliefRequestDraftProviderProps) {
  const [draft, setDraft] = useState<ReliefRequestDraft>(initialDraft)

  const selectCategory = useCallback((category: ReliefNeedCategory) => {
    setDraft((current) => ({ ...current, category }))
  }, [])

  const updateDraft = useCallback((patch: Partial<ReliefRequestDraft>) => {
    setDraft((current) => ({ ...current, ...patch }))
  }, [])

  const resetDraft = useCallback(() => {
    setDraft({ ...initialDraft })
  }, [])

  return (
    <ReliefRequestDraftContext.Provider
      value={{ draft, selectCategory, updateDraft, resetDraft }}
    >
      {children}
    </ReliefRequestDraftContext.Provider>
  )
}
