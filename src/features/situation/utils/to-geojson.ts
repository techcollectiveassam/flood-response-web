import type { FeatureCollection, Point, Polygon } from 'geojson'
import type { SituationArea, SosRequest } from '../api/situation-feed'

type AreaProperties = {
  id: string
  severity: SituationArea['severity']
  verificationStatus: SituationArea['verificationStatus']
}

type SosRequestProperties = {
  id: string
  status: SosRequest['status']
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
          },
        },
      ]
    }),
  }
}

export function toSosRequestFeatureCollection(
  sosRequests: SosRequest[],
): FeatureCollection<Point, SosRequestProperties> {
  return {
    type: 'FeatureCollection',
    features: sosRequests.map((sosRequest) => ({
      type: 'Feature',
      id: sosRequest.id,
      geometry: {
        type: 'Point',
        coordinates: [
          sosRequest.location.longitude,
          sosRequest.location.latitude,
        ],
      },
      properties: {
        id: sosRequest.id,
        status: sosRequest.status,
      },
    })),
  }
}
