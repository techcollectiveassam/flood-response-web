import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { createElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ERROR_CODES } from '@/lib/api-error'
import { server } from '@/testing/mocks/server'
import { act, renderHook } from '@/testing/test-utils'
import {
  getAffectedAreas,
  useGetAffectedAreas,
  type GetAffectedAreasParams,
} from './get-affected-areas'

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'
const AREA_REF_ID = '0dfedadf-789f-4fcc-ba63-10b5d37a1be6'

const params: GetAffectedAreasParams = {
  bbox: { west: 89.5, south: 24.5, east: 96.5, north: 29.5 },
  zoom: 6,
}

const polygonFixture = {
  ref_id: AREA_REF_ID,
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
} as const

const metaFixture = {
  returned: 1,
  matching: 1,
  truncated: false,
  generated_at: '2026-09-14T12:05:00Z',
} as const

describe('getAffectedAreas', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('requests the map affected-areas endpoint and transforms wire items', async () => {
    let requestUrl: URL | undefined

    server.use(
      http.get('*/api/v1/map/affected-areas', ({ request }) => {
        requestUrl = new URL(request.url)
        return HttpResponse.json({ data: [polygonFixture], meta: metaFixture })
      }),
    )

    const result = await getAffectedAreas(params)

    expect(requestUrl?.searchParams.get('disaster_ref_id')).toBe(
      DISASTER_REF_ID,
    )
    expect(requestUrl?.searchParams.get('bbox')).toBe('89.5,24.5,96.5,29.5')
    expect(requestUrl?.searchParams.get('zoom')).toBe('6')
    expect(requestUrl?.searchParams.has('status')).toBe(false)
    expect(result).toEqual({
      data: [
        {
          id: AREA_REF_ID,
          severity: 'high',
          verificationStatus: 'reported',
          reportCount: 7,
          geometry: polygonFixture.geometry,
        },
      ],
      meta: {
        returned: 1,
        matching: 1,
        truncated: false,
        generatedAt: '2026-09-14T12:05:00Z',
      },
    })
  })

  it('accepts point geometry for centroid-only areas', async () => {
    server.use(
      http.get('*/api/v1/map/affected-areas', () =>
        HttpResponse.json({
          data: [
            {
              ...polygonFixture,
              geometry: { type: 'Point', coordinates: [91.75, 26.15] },
            },
          ],
          meta: metaFixture,
        }),
      ),
    )

    const result = await getAffectedAreas(params)

    expect(result.data[0]?.geometry).toEqual({
      type: 'Point',
      coordinates: [91.75, 26.15],
    })
  })

  it('rejects when the disaster ref id is not configured', async () => {
    vi.stubEnv('VITE_DISASTER_REF_ID', '')

    await expect(getAffectedAreas(params)).rejects.toMatchObject({
      code: API_ERROR_CODES.CONFIGURATION,
    })
  })

  it('normalizes backend errors', async () => {
    server.use(
      http.get('*/api/v1/map/affected-areas', () =>
        HttpResponse.json(
          {
            error: {
              code: 'disaster_not_found',
              message: 'disaster not found',
            },
          },
          { status: 404 },
        ),
      ),
    )

    await expect(getAffectedAreas(params)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'disaster_not_found',
    })
  })

  it('rejects a response with invalid geometry coordinates', async () => {
    server.use(
      http.get('*/api/v1/map/affected-areas', () =>
        HttpResponse.json({
          data: [
            {
              ...polygonFixture,
              geometry: {
                type: 'Polygon',
                coordinates: [
                  [
                    [91.7, 26.1],
                    [91.8, 26.1],
                    [91.8, 96],
                    [91.7, 26.2],
                    [91.7, 26.1],
                  ],
                ],
              },
            },
          ],
          meta: metaFixture,
        }),
      ),
    )

    await expect(getAffectedAreas(params)).rejects.toMatchObject({
      code: API_ERROR_CODES.VALIDATION,
    })
  })
})

function createQueryWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return createElement(
      QueryClientProvider,
      { client: queryClient },
      children,
    )
  }
}

describe('useGetAffectedAreas freshness', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('does not poll on an interval', async () => {
    let hits = 0
    server.use(
      http.get('*/api/v1/map/affected-areas', () => {
        hits += 1
        return HttpResponse.json({
          data: [polygonFixture],
          meta: metaFixture,
        })
      }),
    )

    renderHook(() => useGetAffectedAreas(params), {
      wrapper: createQueryWrapper(),
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(hits).toBe(1)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(180_000)
    })
    expect(hits).toBe(1)
  })
})
