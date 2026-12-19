import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { i18n } from '@/lib/i18n/i18n'
import { act, renderWithProviders, screen } from '@/testing/test-utils'
import type { SosMapFeature } from '../api/get-sos-requests'
import type { SituationArea } from '../api/situation-areas'
import { SituationMap } from './situation-map'

type FakeBounds = {
  getWest: () => number
  getSouth: () => number
  getEast: () => number
  getNorth: () => number
}

type FakeMapInstance = {
  getBounds: () => FakeBounds
  getZoom: () => number
}

type CapturedMapProps = {
  children?: ReactNode
  onClick?: (event: {
    features: { properties: Record<string, unknown> }[]
    lngLat: { lng: number; lat: number }
  }) => void
  onLoad?: (event: { target: FakeMapInstance }) => void
  onMoveEnd?: (event: {
    target: FakeMapInstance
    viewState: {
      longitude: number
      latitude: number
      zoom: number
      bearing: number
      pitch: number
    }
  }) => void
}

let capturedMapProps: CapturedMapProps = {}

vi.mock('react-map-gl/maplibre', () => ({
  Map: (props: CapturedMapProps) => {
    capturedMapProps = props
    return <div data-testid="map">{props.children}</div>
  },
  Layer: () => null,
  NavigationControl: () => null,
  Popup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Source: () => null,
}))

vi.mock('maplibre-gl', () => ({
  setWorkerUrl: vi.fn(),
}))

const fakeBounds: FakeBounds = {
  getWest: () => 88.4,
  getSouth: () => 24.9,
  getEast: () => 97.6,
  getNorth: () => 28.9,
}

const fakeMap: FakeMapInstance = {
  getBounds: () => fakeBounds,
  getZoom: () => 6.6,
}

describe('SituationMap viewport reporting', () => {
  it('reports the rendered bounds and zoom on load', () => {
    const onViewportChange = vi.fn()
    capturedMapProps = {}

    renderWithProviders(
      <SituationMap
        areas={[]}
        sosRequests={[]}
        onViewportChange={onViewportChange}
      />,
    )

    act(() => {
      capturedMapProps.onLoad?.({ target: fakeMap })
    })

    expect(onViewportChange).toHaveBeenCalledWith({
      bbox: { west: 88.4, south: 24.9, east: 97.6, north: 28.9 },
      zoom: 6.6,
    })
  })

  it('reports bounds and zoom on move end', () => {
    const onViewportChange = vi.fn()
    capturedMapProps = {}

    renderWithProviders(
      <SituationMap
        areas={[]}
        sosRequests={[]}
        onViewportChange={onViewportChange}
      />,
    )

    act(() => {
      capturedMapProps.onMoveEnd?.({
        target: fakeMap,
        viewState: {
          longitude: 92.7,
          latitude: 26.3,
          zoom: 9.4,
          bearing: 0,
          pitch: 0,
        },
      })
    })

    expect(onViewportChange).toHaveBeenCalledWith({
      bbox: { west: 88.4, south: 24.9, east: 97.6, north: 28.9 },
      zoom: 9.4,
    })
  })
})

describe('SituationMap popups', () => {
  function clickFeature(properties: Record<string, unknown>) {
    act(() => {
      capturedMapProps.onClick?.({
        features: [{ properties }],
        lngLat: { lng: 92.7, lat: 26.3 },
      })
    })
  }

  it('keeps English counts ungrouped and closes the SOS popup when SOS data changes', () => {
    const sos: SosMapFeature = {
      type: 'point',
      longitude: 92.7,
      latitude: 26.3,
      status: 'reported',
      reportCount: 1234,
      createdAt: '2026-12-14T10:00:00Z',
    }
    const sosRequests = [sos]
    const { rerender } = renderWithProviders(
      <SituationMap areas={[]} sosRequests={sosRequests} />,
    )
    clickFeature({ featureType: 'point', ...sos })
    expect(screen.getByText('Reported')).toBeInTheDocument()
    expect(screen.getByText('Reports: 1234')).toBeInTheDocument()

    rerender(<SituationMap areas={[]} sosRequests={sosRequests} />)
    expect(screen.getByText('Reports: 1234')).toBeInTheDocument()

    rerender(
      <SituationMap
        areas={[]}
        sosRequests={[{ ...sos, status: 'active', reportCount: 1235 }]}
      />,
    )
    expect(screen.queryByText('Reported')).not.toBeInTheDocument()
    expect(screen.queryByText('Reports: 1234')).not.toBeInTheDocument()
  })

  it('localizes report digits and closes the area popup when area data changes', async () => {
    await i18n.changeLanguage('as')
    const area: SituationArea = {
      id: '7cfcaf56-fef1-4727-a1ae-2285bc6f904c',
      location: { longitude: 92.7, latitude: 26.3 },
      severity: 'low',
      verificationStatus: 'reported',
      reportCount: 1234,
    }
    const { rerender } = renderWithProviders(
      <SituationMap areas={[area]} sosRequests={[]} />,
    )
    clickFeature(area)
    expect(screen.getByText('ৰিপৰ্ট: ১২৩৪')).toBeInTheDocument()

    rerender(
      <SituationMap
        areas={[{ ...area, severity: 'high', verificationStatus: 'verified' }]}
        sosRequests={[]}
      />,
    )
    expect(screen.queryByText('ৰিপৰ্ট: ১২৩৪')).not.toBeInTheDocument()
  })
})
