import type { FeatureCollection, Point, Polygon } from 'geojson'
import type { SosMapFeature } from '../api/get-sos-requests'
import type { SituationArea } from '../api/situation-areas'

type AreaProperties = {
  id: string
  severity: SituationArea['severity']
  verificationStatus: SituationArea['verificationStatus']
  reportCount: number
}

type SosRequestProperties = {
  featureType: SosMapFeature['type']
  count: number
  status: 'reported' | 'active' | 'resolved' | null
  reportCount: number
  longitude: number | null
  latitude: number | null
  createdAt: string | null
}

export function toAreaFeatureCollection(
  areas: SituationArea[],
): FeatureCollection<Polygon | Point, AreaProperties> {
  return {
    type: 'FeatureCollection',
    features: areas.flatMap((area) => {
      const geometry =
        area.geometry ??
        (area.location
          ? {
              type: 'Point' as const,
              coordinates: [
                area.location.longitude,
                area.location.latitude,
              ] as [number, number],
            }
          : undefined)

      if (!geometry) {
        return []
      }

      return [
        {
          type: 'Feature' as const,
          id: area.id,
          geometry,
          properties: {
            id: area.id,
            severity: area.severity,
            verificationStatus: area.verificationStatus,
            reportCount: area.reportCount,
          },
        },
      ]
    }),
  }
}

export function toSosRequestFeatureCollection(
  sosRequests: SosMapFeature[],
): FeatureCollection<Point, SosRequestProperties> {
  return {
    type: 'FeatureCollection',
    features: sosRequests.map((sosRequest) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [sosRequest.longitude, sosRequest.latitude],
      },
      properties:
        sosRequest.type === 'cluster'
          ? {
              featureType: sosRequest.type,
              count: sosRequest.count,
              status: null,
              reportCount: 0,
              longitude: null,
              latitude: null,
              createdAt: null,
            }
          : {
              featureType: sosRequest.type,
              count: 1,
              status: sosRequest.status,
              reportCount: sosRequest.reportCount,
              longitude: sosRequest.longitude,
              latitude: sosRequest.latitude,
              createdAt: sosRequest.createdAt,
            },
    })),
  }
}
