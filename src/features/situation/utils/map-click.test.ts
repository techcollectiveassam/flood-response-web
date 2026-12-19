import { describe, expect, it } from 'vitest'
import { resolveMapClick } from './map-click'
import { toAreaFeatureCollection } from './to-geojson'

const lngLat = { lng: 91.8, lat: 26.15 }

describe('resolveMapClick', () => {
  it('resolves a cluster click to a zoom action', () => {
    expect(
      resolveMapClick({ featureType: 'cluster', count: 42 }, lngLat),
    ).toEqual({ type: 'cluster', longitude: 91.8, latitude: 26.15 })
  })

  it('resolves a SOS point click to a sos popup action', () => {
    expect(
      resolveMapClick(
        {
          featureType: 'point',
          status: 'active',
          reportCount: 3,
          longitude: 91.79,
          latitude: 26.14,
          createdAt: '2026-09-14T12:00:00Z',
        },
        lngLat,
      ),
    ).toEqual({
      type: 'sos',
      longitude: 91.8,
      latitude: 26.15,
      sourceLongitude: 91.79,
      sourceLatitude: 26.14,
      createdAt: '2026-09-14T12:00:00Z',
      status: 'active',
      reportCount: 3,
    })
  })

  it('resolves an affected-area click to an area popup action', () => {
    expect(
      resolveMapClick(
        {
          severity: 'high',
          verificationStatus: 'verified',
          reportCount: 7,
        },
        lngLat,
      ),
    ).toEqual({
      type: 'area',
      longitude: 91.8,
      latitude: 26.15,
      severity: 'high',
      verificationStatus: 'verified',
      reportCount: 7,
    })
  })

  it('resolves real area feature properties from toAreaFeatureCollection', () => {
    const features = toAreaFeatureCollection([
      {
        id: '0dfedadf-789f-4fcc-ba63-10b5d37a1be6',
        severity: 'high',
        verificationStatus: 'verified',
        reportCount: 7,
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [91.7, 26.1],
              [91.8, 26.1],
              [91.8, 26.2],
              [91.7, 26.2],
              [91.7, 26.1],
            ],
          ],
        },
      },
    ])

    expect(resolveMapClick(features.features[0]?.properties ?? {}, lngLat)).toEqual(
      {
        type: 'area',
        id: '0dfedadf-789f-4fcc-ba63-10b5d37a1be6',
        longitude: 91.8,
        latitude: 26.15,
        severity: 'high',
        verificationStatus: 'verified',
        reportCount: 7,
      },
    )
  })

  it('returns null for unrecognized or incomplete feature properties', () => {
    expect(resolveMapClick({}, lngLat)).toBeNull()
    expect(
      resolveMapClick({ featureType: 'point', status: 'bogus' }, lngLat),
    ).toBeNull()
    expect(resolveMapClick({ severity: 'high' }, lngLat)).toBeNull()
  })
})
