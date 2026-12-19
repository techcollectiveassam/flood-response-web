import { describe, expect, it, vi } from 'vitest'
import { act, renderWithProviders } from '@/testing/test-utils'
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
    return <div data-testid="map" />
  },
  Layer: () => null,
  NavigationControl: () => null,
  Popup: () => null,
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
