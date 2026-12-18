import { MemoryRouter } from 'react-router'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { server } from '@/testing/mocks/server'
import {
  renderWithProviders,
  screen,
  waitFor,
  within,
} from '@/testing/test-utils'
import { SituationPage } from './situation-page'

vi.mock('../components/situation-map', () => ({
  SituationMap: ({
    sosRequests,
  }: {
    sosRequests?: Array<{ type: string }>
  }) => (
    <div
      data-testid="situation-map"
      data-sos-count={sosRequests?.length ?? 0}
      data-sos-first-type={sosRequests?.[0]?.type ?? ''}
    />
  ),
}))

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

function useSuccessfulSosHandler() {
  server.use(
    http.get('*/api/v1/map/sos', () =>
      HttpResponse.json({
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
          truncated: false,
          generated_at: '2026-12-18T10:00:00Z',
        },
      }),
    ),
  )
}

describe('SituationPage', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
    useSuccessfulSosHandler()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('labels the fixture areas as demonstration data while loading live SOS requests', async () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('note')).toHaveTextContent('Demonstration data')
    await waitFor(() =>
      expect(screen.getByTestId('situation-map')).toHaveAttribute(
        'data-sos-count',
        '2',
      ),
    )
    expect(screen.getByTestId('situation-map')).toHaveAttribute(
      'data-sos-first-type',
      'cluster',
    )
  })

  it('shows breadcrumbs above the demo notice', async () => {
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
      screen.getByRole('button', { name: 'Reload' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('situation-map')).toBeInTheDocument()
  })
})
