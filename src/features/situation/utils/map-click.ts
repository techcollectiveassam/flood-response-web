import type { SituationArea } from '../api/situation-areas'

export type MapClickAction =
  | {
      type: 'area'
      id?: string
      longitude: number
      latitude: number
      severity: SituationArea['severity']
      verificationStatus: SituationArea['verificationStatus']
      reportCount: number
    }
  | {
      type: 'sos'
      longitude: number
      latitude: number
      sourceLongitude?: number
      sourceLatitude?: number
      createdAt?: string
      status: 'reported' | 'active' | 'resolved'
      reportCount: number
    }
  | { type: 'cluster'; longitude: number; latitude: number }

const severities: SituationArea['severity'][] = [
  'low',
  'medium',
  'high',
  'critical',
  'unknown',
]

const verificationStatuses: SituationArea['verificationStatus'][] = [
  'reported',
  'investigating',
  'verified',
  'disputed',
  'resolved',
]

const sosStatuses: Array<'reported' | 'active' | 'resolved'> = [
  'reported',
  'active',
  'resolved',
]

function toFiniteNumber(value: unknown): number | null {
  const number = typeof value === 'string' ? Number(value) : value
  return typeof number === 'number' && Number.isFinite(number) ? number : null
}

/**
 * Resolves a clicked map feature's properties (produced by
 * to-geojson.ts from validated API data) into a popup/zoom action.
 * Returns null for empty clicks or unrecognized feature shapes.
 */
export function resolveMapClick(
  properties: Record<string, unknown>,
  lngLat: { lng: number; lat: number },
): MapClickAction | null {
  const { lng, lat } = lngLat

  if (properties.featureType === 'cluster') {
    return { type: 'cluster', longitude: lng, latitude: lat }
  }

  if (properties.featureType === 'point') {
    const status = sosStatuses.find((value) => value === properties.status)
    const reportCount = toFiniteNumber(properties.reportCount)
    if (!status || reportCount === null) {
      return null
    }
    const sourceLongitude = toFiniteNumber(properties.longitude)
    const sourceLatitude = toFiniteNumber(properties.latitude)
    const createdAt =
      typeof properties.createdAt === 'string'
        ? properties.createdAt
        : undefined
    return {
      type: 'sos',
      longitude: lng,
      latitude: lat,
      ...(sourceLongitude !== null ? { sourceLongitude } : {}),
      ...(sourceLatitude !== null ? { sourceLatitude } : {}),
      ...(createdAt !== undefined ? { createdAt } : {}),
      status,
      reportCount,
    }
  }

  // Affected-area features carry severity/verificationStatus and have
  // no featureType property.
  const severity = severities.find((value) => value === properties.severity)
  const verificationStatus = verificationStatuses.find(
    (value) => value === properties.verificationStatus,
  )
  const reportCount = toFiniteNumber(properties.reportCount)
  if (!severity || !verificationStatus || reportCount === null) {
    return null
  }

  return {
    type: 'area',
    ...(typeof properties.id === 'string' ? { id: properties.id } : {}),
    longitude: lng,
    latitude: lat,
    severity,
    verificationStatus,
    reportCount,
  }
}
