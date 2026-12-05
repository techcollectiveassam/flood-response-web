export type ReliefNeedCategory =
  | 'food'
  | 'water'
  | 'medical'
  | 'shelter'
  | 'boat'
  | 'other'

export type ReliefUrgency = 'critical' | 'urgent' | 'moderate'

export type ReliefDeliveryPoint = {
  latitude: number
  longitude: number
  accuracy: number | null
}

export type ReliefRequestDraft = {
  category: ReliefNeedCategory | null
  itemDescription: string
  beneficiaries: string
  urgency: ReliefUrgency | null
  mobileNumber: string
  deliveryPoint: ReliefDeliveryPoint | null
}
