import { describe, expect, it } from 'vitest'
import { toSosRequestFeatureCollection } from './to-geojson'

describe('toSosRequestFeatureCollection', () => {
  it('converts individual SOS points with status and report count', () => {
    const result = toSosRequestFeatureCollection([
      {
        type: 'point',
        latitude: 26.144,
        longitude: 91.737,
        status: 'active',
        reportCount: 3,
        createdAt: '2026-09-14T12:00:00Z',
      },
    ])

    expect(result.features).toEqual([
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [91.737, 26.144] },
        properties: {
          featureType: 'point',
          count: 1,
          status: 'active',
          reportCount: 3,
          longitude: 91.737,
          latitude: 26.144,
          createdAt: '2026-09-14T12:00:00Z',
        },
      },
    ])
  })

  it('converts SOS clusters with their underlying count', () => {
    const result = toSosRequestFeatureCollection([
      {
        type: 'cluster',
        count: 42,
        latitude: 26.2,
        longitude: 91.9,
      },
    ])

    expect(result.features).toEqual([
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [91.9, 26.2] },
        properties: {
          featureType: 'cluster',
          count: 42,
          status: null,
          reportCount: 0,
          longitude: null,
          latitude: null,
          createdAt: null,
        },
      },
    ])
  })
})
