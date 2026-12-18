import { describe, expect, it } from 'vitest'
import { resolveMapClick } from './map-click'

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
        { featureType: 'point', status: 'active', reportCount: 3 },
        lngLat,
      ),
    ).toEqual({
      type: 'sos',
      longitude: 91.8,
      latitude: 26.15,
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

  it('returns null for unrecognized or incomplete feature properties', () => {
    expect(resolveMapClick({}, lngLat)).toBeNull()
    expect(
      resolveMapClick({ featureType: 'point', status: 'bogus' }, lngLat),
    ).toBeNull()
    expect(resolveMapClick({ severity: 'high' }, lngLat)).toBeNull()
  })
})
