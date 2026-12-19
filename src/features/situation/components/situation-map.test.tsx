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

  it('keeps English counts ungrouped, refreshes the SOS popup in place, and closes when removed or ambiguous', () => {
    const sos: SosMapFeature = {
      type: 'point',
      longitude: 92.7,
      latitude: 26.3,
      status: 'reported',
      reportCount: 1234,
      createdAt: '2026-12-14T10:00:00Z',
    }
    const otherSos: SosMapFeature = {
      type: 'point',
      longitude: 93.1,
      latitude: 26.8,
      status: 'active',
      reportCount: 2,
      createdAt: '2026-12-14T11:00:00Z',
    }
    const { rerender } = renderWithProviders(
      <SituationMap areas={[]} sosRequests={[sos]} />,
    )
    clickFeature({ featureType: 'point', ...sos })
    expect(screen.getByText('Reported')).toBeInTheDocument()
    expect(screen.getByText('Reports: 1234')).toBeInTheDocument()

    // Unrelated SOS pin added in a new array keeps this popup open.
    rerender(<SituationMap areas={[]} sosRequests={[sos, otherSos]} />)
    expect(screen.getByText('Reported')).toBeInTheDocument()
    expect(screen.getByText('Reports: 1234')).toBeInTheDocument()

    // Updates to the selected SOS pin refresh the open popup live.
    rerender(
      <SituationMap
        areas={[]}
        sosRequests={[{ ...sos, status: 'active', reportCount: 1235 }]}
      />,
    )
    expect(screen.queryByText('Reported')).not.toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.getByText('Reports: 1235')).toBeInTheDocument()

    // Duplicate identity closes the popup rather than guessing.
    rerender(
      <SituationMap
        areas={[]}
        sosRequests={[
          { ...sos, status: 'active', reportCount: 1235 },
          { ...sos, status: 'resolved', reportCount: 1236 },
        ]}
      />,
    )
    expect(screen.queryByText('Active')).not.toBeInTheDocument()
    expect(screen.queryByText('Reports: 1235')).not.toBeInTheDocument()

    // Reopen and remove the SOS pin to verify removal closes it.
    rerender(<SituationMap areas={[]} sosRequests={[sos]} />)
    clickFeature({ featureType: 'point', ...sos })
    expect(screen.getByText('Reports: 1234')).toBeInTheDocument()

    rerender(<SituationMap areas={[]} sosRequests={[otherSos]} />)
    expect(screen.queryByText('Reports: 1234')).not.toBeInTheDocument()
  })

  it('localizes report digits, refreshes the area popup in place, and closes when removed', async () => {
    await i18n.changeLanguage('as')
    const area: SituationArea = {
      id: '7cfcaf56-fef1-4727-a1ae-2285bc6f904c',
      location: { longitude: 92.7, latitude: 26.3 },
      severity: 'low',
      verificationStatus: 'reported',
      reportCount: 1234,
    }
    const otherArea: SituationArea = {
      id: 'b2b7b6a1-0e18-4f86-9f66-21a2d9d4d2c1',
      location: { longitude: 93.2, latitude: 26.9 },
      severity: 'medium',
      verificationStatus: 'investigating',
      reportCount: 5,
    }
    const { rerender } = renderWithProviders(
      <SituationMap areas={[area]} sosRequests={[]} />,
    )
    clickFeature(area)
    expect(screen.getByText('ৰিপৰ্ট: ১২৩৪')).toBeInTheDocument()

    // Unrelated area added in a new array keeps this popup open.
    rerender(<SituationMap areas={[area, otherArea]} sosRequests={[]} />)
    expect(screen.getByText('ৰিপৰ্ট: ১২৩৪')).toBeInTheDocument()

    // Updates to the selected area refresh the open popup live.
    rerender(
      <SituationMap
        areas={[
          {
            ...area,
            severity: 'high',
            verificationStatus: 'verified',
            reportCount: 1235,
          },
        ]}
        sosRequests={[]}
      />,
    )
    expect(screen.getByText('ৰিপৰ্ট: ১২৩৫')).toBeInTheDocument()

    // Removing the selected area closes the popup.
    rerender(<SituationMap areas={[otherArea]} sosRequests={[]} />)
    expect(screen.queryByText('ৰিপৰ্ট: ১২৩৫')).not.toBeInTheDocument()
  })
})
