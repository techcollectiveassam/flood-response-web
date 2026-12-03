export type ReliefNeedCategory =
  | 'food'
  | 'water'
  | 'medical'
  | 'shelter'
  | 'boat'
  | 'other'

export type ReliefRequestDraft = {
  category: ReliefNeedCategory | null
}
