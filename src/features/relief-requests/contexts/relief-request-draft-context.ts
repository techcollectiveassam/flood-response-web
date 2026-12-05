import { createContext, useContext } from 'react'
import type {
  ReliefNeedCategory,
  ReliefRequestDraft,
} from '../types/relief-request-draft'

export type ReliefRequestDraftContextValue = {
  draft: ReliefRequestDraft
  selectCategory: (category: ReliefNeedCategory) => void
  updateDraft: (patch: Partial<ReliefRequestDraft>) => void
  resetDraft: () => void
}

export const ReliefRequestDraftContext =
  createContext<ReliefRequestDraftContextValue | null>(null)

export function useReliefRequestDraft(): ReliefRequestDraftContextValue {
  const context = useContext(ReliefRequestDraftContext)

  if (!context) {
    throw new Error(
      'useReliefRequestDraft must be used within a ReliefRequestDraftProvider',
    )
  }

  return context
}
