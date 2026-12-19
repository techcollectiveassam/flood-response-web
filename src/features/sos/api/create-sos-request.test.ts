import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { createElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  API_ERROR_CODES,
  LOCATION_UNAVAILABLE_ERROR_CODE,
  PERMISSION_DENIED_ERROR_CODE,
} from '@/lib/api-error'
import { SITUATION_SOS_MAP_QUERY_KEY } from '@/lib/query-keys'
import { server } from '@/testing/mocks/server'
import { act, renderHook, waitFor } from '@/testing/test-utils'
import {
  buildCreateSosRequest,
  isLocationError,
  sosResponseSchema,
  useCreateSosRequest,
} from './create-sos-request'

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

const originalGeolocation = Object.getOwnPropertyDescriptor(
  navigator,
  'geolocation',
)

function stubGeolocation(
  implementation: (
    success: PositionCallback,
    error?: PositionErrorCallback | null,
  ) => void,
) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: vi.fn(implementation),
    },
  })
}

function stubSuccessfulLocation() {
  stubGeolocation((success) => {
    success({
      coords: {
        latitude: 26.29,
        longitude: 91.8,
      },
    } as GeolocationPosition)
  })
}

describe('buildCreateSosRequest', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
    stubSuccessfulLocation()
  })

  afterEach(() => {
    vi.unstubAllEnvs()

    if (originalGeolocation) {
      Object.defineProperty(navigator, 'geolocation', originalGeolocation)
    } else {
      Reflect.deleteProperty(navigator, 'geolocation')
    }
  })

  it('builds the payload with the configured disaster and GPS coordinates', async () => {
    await expect(buildCreateSosRequest()).resolves.toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      location: {
        latitude: 26.29,
        longitude: 91.8,
      },
    })
  })

  it('builds a mobile fallback payload without GPS', async () => {
    stubGeolocation((_success, error) => {
      error?.({
        code: 1,
        message: 'Permission denied',
      } as GeolocationPositionError)
    })

    await expect(buildCreateSosRequest('9876543210')).resolves.toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      reporter_mobile: '9876543210',
    })
  })

  it('normalizes localized digits in the mobile fallback', async () => {
    await expect(buildCreateSosRequest('৯৮৭৬৫৪৩২১০')).resolves.toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      reporter_mobile: '9876543210',
    })
  })

  it('rejects an invalid mobile number with a validation error', async () => {
    await expect(buildCreateSosRequest('123')).rejects.toMatchObject({
      code: API_ERROR_CODES.VALIDATION,
    })
  })

  it('rejects when the disaster ref id is missing', async () => {
    vi.stubEnv('VITE_DISASTER_REF_ID', '')

    await expect(buildCreateSosRequest()).rejects.toMatchObject({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  })

  it('rejects when the disaster ref id is invalid', async () => {
    vi.stubEnv('VITE_DISASTER_REF_ID', 'abc')

    await expect(buildCreateSosRequest()).rejects.toMatchObject({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  })

  it('rejects when geolocation fails', async () => {
    stubGeolocation((_success, error) => {
      error?.({
        code: 1,
        message: 'Permission denied',
      } as GeolocationPositionError)
    })

    await expect(buildCreateSosRequest()).rejects.toMatchObject({
      code: PERMISSION_DENIED_ERROR_CODE,
    })
  })

  it('maps other geolocation failures to the unavailable code', async () => {
    stubGeolocation((_success, error) => {
      error?.({
        code: 2,
        message: 'Position unavailable',
      } as GeolocationPositionError)
    })

    await expect(buildCreateSosRequest()).rejects.toMatchObject({
      code: LOCATION_UNAVAILABLE_ERROR_CODE,
    })
  })
})

describe('isLocationError', () => {
  it('recognizes permission and unavailable location errors', () => {
    expect(isLocationError({ code: PERMISSION_DENIED_ERROR_CODE })).toBe(true)
    expect(isLocationError({ code: LOCATION_UNAVAILABLE_ERROR_CODE })).toBe(
      true,
    )
    expect(isLocationError({ code: 'NETWORK_ERROR' })).toBe(false)
    expect(isLocationError(null)).toBe(false)
  })
})

describe('sosResponseSchema', () => {
  it('parses a created SOS response', () => {
    const response = sosResponseSchema.parse({
      data: {
        tracking_id: '123e4567-e89b-12d3-a456-426614174000',
        status: 'reported',
        report_count: 1,
        created_at: '2026-11-13T00:00:00Z',
        location: {
          latitude: 26.29,
          longitude: 91.8,
        },
      },
    })

    expect(response.data.tracking_id).toBe(
      '123e4567-e89b-12d3-a456-426614174000',
    )
    expect(response.data.location).toEqual({
      latitude: 26.29,
      longitude: 91.8,
    })
  })
})

describe('useCreateSosRequest', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('invalidates the public map SOS queries on success', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children)

    server.use(
      http.post('*/api/v1/sos', () =>
        HttpResponse.json(
          {
            data: {
              tracking_id: '123e4567-e89b-12d3-a456-426614174000',
              status: 'reported',
              report_count: 1,
              created_at: '2026-11-13T00:00:00Z',
              location: { latitude: 26.29, longitude: 91.8 },
            },
          },
          { status: 201 },
        ),
      ),
    )

    const { result } = renderHook(() => useCreateSosRequest(), { wrapper })

    act(() => {
      result.current.mutate({ reporterMobile: '9876543210' })
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: SITUATION_SOS_MAP_QUERY_KEY,
    })
  })
})
