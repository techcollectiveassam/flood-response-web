export type ReliefNeedCategory =
  | 'food'
  | 'water'
  | 'medical'
  | 'shelter'
  | 'boat'
  | 'other'

export type ReliefUrgency = 'critical' | 'urgent' | 'moderate'

export type ReliefRequestDraft = {
  category: ReliefNeedCategory | null
  itemDescription: string
  beneficiaries: string
  urgency: ReliefUrgency | null
}
