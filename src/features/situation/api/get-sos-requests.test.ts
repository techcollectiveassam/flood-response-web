import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { delay, http, HttpResponse } from 'msw'
import { createElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ERROR_CODES } from '@/lib/api-error'
import { server } from '@/testing/mocks/server'
import { act, renderHook } from '@/testing/test-utils'
import {
  getSosRequests,
  useGetSosRequests,
  type GetSosRequestsParams,
} from './get-sos-requests'

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

const params: GetSosRequestsParams = {
  bbox: { west: 89.5, south: 24.5, east: 96.5, north: 29.5 },
  zoom: 12,
}

const pointFixture = {
  type: 'point',
  latitude: 26.144,
  longitude: 91.737,
  status: 'reported',
  report_count: 3,
  created_at: '2026-09-14T12:00:00Z',
} as const

const clusterFixture = {
  type: 'cluster',
  count: 42,
  latitude: 26.2,
  longitude: 91.9,
} as const

const metaFixture = {
  returned: 2,
  matching: 44,
  truncated: false,
  generated_at: '2026-09-14T12:05:00Z',
} as const

describe('getSosRequests', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('requests the map SOS endpoint with disaster, bbox, and zoom', async () => {
    let requestUrl: URL | undefined

    server.use(
      http.get('*/api/v1/map/sos', ({ request }) => {
        requestUrl = new URL(request.url)
        return HttpResponse.json({
          data: [pointFixture, clusterFixture],
          meta: metaFixture,
        })
      }),
    )

    const result = await getSosRequests(params)

    expect(requestUrl?.searchParams.get('disaster_ref_id')).toBe(
      DISASTER_REF_ID,
    )
    expect(requestUrl?.searchParams.get('bbox')).toBe('89.5,24.5,96.5,29.5')
    expect(requestUrl?.searchParams.get('zoom')).toBe('12')
    expect(requestUrl?.searchParams.has('status')).toBe(false)
    expect(result).toEqual({
      data: [
        {
          type: 'point',
          latitude: 26.144,
          longitude: 91.737,
          status: 'reported',
          reportCount: 3,
          createdAt: '2026-09-14T12:00:00Z',
        },
        clusterFixture,
      ],
      meta: {
        returned: 2,
        matching: 44,
        truncated: false,
        generatedAt: '2026-09-14T12:05:00Z',
      },
    })
  })

  it('sends an explicit status filter when provided', async () => {
    let requestUrl: URL | undefined

    server.use(
      http.get('*/api/v1/map/sos', ({ request }) => {
        requestUrl = new URL(request.url)
        return HttpResponse.json({ data: [], meta: metaFixture })
      }),
    )

    await getSosRequests({ ...params, status: ['reported', 'active'] })

    expect(requestUrl?.searchParams.get('status')).toBe('reported,active')
  })

  it('rejects when the disaster ref id is not configured', async () => {
    vi.stubEnv('VITE_DISASTER_REF_ID', '')

    await expect(getSosRequests(params)).rejects.toMatchObject({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  })

  it('normalizes backend errors', async () => {
    server.use(
      http.get('*/api/v1/map/sos', () =>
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

    await expect(getSosRequests(params)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'disaster_not_found',
    })
  })

  it('aborts the request when the caller signal is aborted', async () => {
    server.use(
      http.get('*/api/v1/map/sos', async () => {
        await delay(200)
        return HttpResponse.json({ data: [], meta: metaFixture })
      }),
    )

    const controller = new AbortController()
    const request = getSosRequests(params, controller.signal)
    controller.abort()

    await expect(request).rejects.toMatchObject({
      code: API_ERROR_CODES.ABORTED,
    })
  })

  it('rejects a response that does not match the contract', async () => {
    server.use(
      http.get('*/api/v1/map/sos', () =>
        HttpResponse.json({
          data: [{ type: 'point', latitude: 999, longitude: 91.7 }],
          meta: metaFixture,
        }),
      ),
    )

    await expect(getSosRequests(params)).rejects.toMatchObject({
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

describe('useGetSosRequests polling', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('refetches every 60 seconds while mounted', async () => {
    let hits = 0
    server.use(
      http.get('*/api/v1/map/sos', () => {
        hits += 1
        return HttpResponse.json({
          data: [pointFixture],
          meta: metaFixture,
        })
      }),
    )

    renderHook(() => useGetSosRequests(params), {
      wrapper: createQueryWrapper(),
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(hits).toBe(1)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(hits).toBe(2)
  })

  it('stops polling after unmount', async () => {
    let hits = 0
    server.use(
      http.get('*/api/v1/map/sos', () => {
        hits += 1
        return HttpResponse.json({
          data: [pointFixture],
          meta: metaFixture,
        })
      }),
    )

    const { unmount } = renderHook(() => useGetSosRequests(params), {
      wrapper: createQueryWrapper(),
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(hits).toBe(1)

    unmount()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(120_000)
    })
    expect(hits).toBe(1)
  })
})
