import { MemoryRouter } from 'react-router'
import { delay, http, HttpResponse } from 'msw'
import { useEffect, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { server } from '@/testing/mocks/server'
import {
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
  within,
} from '@/testing/test-utils'
import { SituationPage } from './situation-page'

// Bounds the mock map reports once on load, mirroring MapLibre's onLoad.
// Quantizes at zoom 6 (0.5 degree cells) to 89.5,23,95.5,30.5.
const reportedViewport = {
  bbox: { west: 89.9, south: 23.1, east: 95.4, north: 30.2 },
  zoom: 6.6,
}

vi.mock('../components/situation-map', () => ({
  SituationMap: ({
    areas,
    sosRequests,
    onViewportChange,
  }: {
    areas?: Array<{ id: string }>
    sosRequests?: Array<{ type: string }>
    onViewportChange?: (viewport: {
      bbox: { west: number; south: number; east: number; north: number }
      zoom: number
    }) => void
  }) => {
    const reported = useRef(false)
    useEffect(() => {
      if (reported.current) {
        return
      }
      reported.current = true
      onViewportChange?.(reportedViewport)
    }, [onViewportChange])

    return (
      <div>
        <div
          data-testid="situation-map"
          data-areas-count={areas?.length ?? 0}
          data-sos-count={sosRequests?.length ?? 0}
          data-sos-first-type={sosRequests?.[0]?.type ?? ''}
        />
        <button
          type="button"
          data-testid="emit-viewport"
          onClick={() =>
            onViewportChange?.({
              bbox: { west: 91.3, south: 26.1, east: 92.8, north: 27.2 },
              zoom: 12.7,
            })
          }
        >
          Emit viewport
        </button>
      </div>
    )
  },
}))

let areasRequests: URL[] = []
let sosRequestsLog: URL[] = []

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

function useSuccessfulAreasHandler(delayMs = 0, truncated = false) {
  server.use(
    http.get('*/api/v1/map/affected-areas', async ({ request }) => {
      areasRequests.push(new URL(request.url))
      if (delayMs > 0) {
        await delay(delayMs)
      }
      return HttpResponse.json({
        data: [
          {
            ref_id: '0dfedadf-789f-4fcc-ba63-10b5d37a1be6',
            disaster_ref_id: DISASTER_REF_ID,
            location: 'Beltola, Guwahati',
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
            severity: 'high',
            verification_status: 'reported',
            report_count: 7,
          },
        ],
        meta: {
          returned: 1,
          matching: 1,
          truncated,
          generated_at: '2026-12-18T10:00:00Z',
        },
      })
    }),
  )
}

function useSuccessfulSosHandler(truncated = false) {
  server.use(
    http.get('*/api/v1/map/sos', ({ request }) => {
      sosRequestsLog.push(new URL(request.url))
      return HttpResponse.json({
        data: [
          {
            type: 'cluster',
            count: 42,
            latitude: 26.2,
            longitude: 91.9,
          },
          {
            type: 'point',
            latitude: 26.144,
            longitude: 91.737,
            status: 'reported',
            report_count: 3,
            created_at: '2026-09-14T12:00:00Z',
          },
        ],
        meta: {
          returned: 2,
          matching: 43,
          truncated,
          generated_at: '2026-12-18T10:00:00Z',
        },
      })
    }),
  )
}

describe('SituationPage', () => {
  beforeEach(() => {
    areasRequests = []
    sosRequestsLog = []
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
    useSuccessfulAreasHandler()
    useSuccessfulSosHandler()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('passes live affected areas and SOS requests to the map', async () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-areas-count',
        '1',
      ),
    )
    expect(screen.getByTestId('situation-map')).toHaveAttribute(
      'data-sos-count',
      '2',
    )
    expect(screen.getByTestId('situation-map')).toHaveAttribute(
      'data-sos-first-type',
      'cluster',
    )
  })

  it('shows breadcrumbs above the map', async () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    await screen.findByTestId('situation-map')

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(breadcrumb).toHaveTextContent('Home')
    expect(
      within(breadcrumb).getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/en')
    expect(
      within(breadcrumb).getByText('Regional Flood Situation'),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      within(breadcrumb).queryByText('Citizen Services'),
    ).not.toBeInTheDocument()
  })

  it('keeps the map visible with a localized retry when SOS loading fails', async () => {
    server.use(
      http.get('*/api/v1/map/sos', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server encountered an error. Please try again later.',
    )
    expect(
      screen.getByRole('button', { name: 'SOS request: Reload' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('situation-map')).toBeInTheDocument()
  })

  it('shows a loading status for affected areas while they load', async () => {
    useSuccessfulAreasHandler(250)

    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('Affected area: Loading')).toBeInTheDocument()

    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-areas-count',
        '1',
      ),
    )
    expect(screen.queryByText('Affected area: Loading')).toBeNull()
  })

  it('keeps live SOS data visible when affected areas loading fails', async () => {
    server.use(
      http.get('*/api/v1/map/affected-areas', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server encountered an error. Please try again later.',
    )
    expect(
      screen.getByRole('button', { name: 'Affected area: Reload' }),
    ).toBeInTheDocument()

    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-sos-count',
        '2',
      ),
    )
    expect(screen.getByTestId('situation-map')).toHaveAttribute(
      'data-areas-count',
      '0',
    )
  })

  it('refetches both layers with the quantized viewport on map move', async () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-areas-count',
        '1',
      ),
    )
    expect(areasRequests).toHaveLength(1)
    expect(sosRequestsLog).toHaveLength(1)
    expect(areasRequests[0]?.searchParams.get('bbox')).toBe(
      '89.5,23,95.5,30.5',
    )
    expect(areasRequests[0]?.searchParams.get('zoom')).toBe('6')
    expect(sosRequestsLog[0]?.searchParams.get('bbox')).toBe(
      '89.5,23,95.5,30.5',
    )
    expect(sosRequestsLog[0]?.searchParams.get('zoom')).toBe('6')

    fireEvent.click(screen.getByTestId('emit-viewport'))

    await waitFor(() =>
      expect(areasRequests.at(-1)?.searchParams.get('bbox')).toBe(
        '91.3,26.1,92.8,27.2',
      ),
    )
    expect(areasRequests.at(-1)?.searchParams.get('zoom')).toBe('12')
    expect(sosRequestsLog.at(-1)?.searchParams.get('bbox')).toBe(
      '91.3,26.1,92.8,27.2',
    )
    expect(sosRequestsLog.at(-1)?.searchParams.get('zoom')).toBe('12')
  })

  it('shows a zoom-in notice for layers the backend truncated', async () => {
    useSuccessfulAreasHandler(0, true)
    useSuccessfulSosHandler(true)

    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-areas-count',
        '1',
      ),
    )
    expect(screen.getByTestId('situation-map')).toHaveAttribute(
      'data-sos-count',
      '2',
    )
    expect(
      screen.getByText(
        'Affected area: Some results are not shown. Zoom in to see more.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'SOS request: Some results are not shown. Zoom in to see more.',
      ),
    ).toBeInTheDocument()
  })
})
