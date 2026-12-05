import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ERROR_CODES, getApiErrorKey } from '@/lib/api-error'
import { server } from '@/testing/mocks/server'
import type { ReliefRequestDraft } from '../types/relief-request-draft'
import {
  buildCreateReliefRequestPayload,
  createReliefRequest,
  reliefRequestResponseSchema,
} from './create-relief-request'

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

function createDraft(
  overrides: Partial<ReliefRequestDraft> = {},
): ReliefRequestDraft {
  return {
    category: 'food',
    itemDescription: 'Rice and lentils',
    beneficiaries: '4',
    urgency: 'critical',
    mobileNumber: '9876543210',
    deliveryPoint: {
      latitude: 26.29,
      longitude: 91.8,
      accuracy: 8,
    },
    ...overrides,
  }
}

const createdReliefRequestFixture = {
  ref_id: '4f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d',
  disaster_ref_id: DISASTER_REF_ID,
  category: {
    code: 'food',
    name: 'Food',
  },
  urgency: 'high',
  status: 'pending',
  description: 'Rice and lentils',
  people_count: 4,
  location: {
    latitude: 26.29,
    longitude: 91.8,
  },
  contact_mobile: '9876543210',
  created_at: '2026-12-05T00:00:00Z',
  updated_at: '2026-12-05T00:00:00Z',
} as const

describe('buildCreateReliefRequestPayload', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('maps the draft to the API payload', () => {
    expect(buildCreateReliefRequestPayload(createDraft())).toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      category_code: 'food',
      urgency: 'high',
      description: 'Rice and lentils',
      people_count: 4,
      location: {
        latitude: 26.29,
        longitude: 91.8,
      },
      contact_mobile: '9876543210',
    })
  })

  it.each([
    ['critical', 'high'],
    ['urgent', 'medium'],
    ['moderate', 'low'],
  ] as const)('maps urgency %s to %s', (urgency, expected) => {
    expect(
      buildCreateReliefRequestPayload(createDraft({ urgency })),
    ).toMatchObject({ urgency: expected })
  })

  it('normalizes localized digits and separators in the mobile number and people count', () => {
    expect(
      buildCreateReliefRequestPayload(
        createDraft({ mobileNumber: '৯৮৭৬৫ ৪৩২১০', beneficiaries: '৪' }),
      ),
    ).toMatchObject({ contact_mobile: '9876543210', people_count: 4 })
  })

  it('rejects a mobile number with a country code prefix', () => {
    expect(() =>
      buildCreateReliefRequestPayload(
        createDraft({ mobileNumber: '+919876543210' }),
      ),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'contact_mobile' }),
        ]),
      }),
    )
  })

  it('allows a location without a mobile number', () => {
    const payload = buildCreateReliefRequestPayload(
      createDraft({ mobileNumber: '' }),
    )

    expect(payload.location).toEqual({ latitude: 26.29, longitude: 91.8 })
    expect(payload.contact_mobile).toBeUndefined()
  })

  it('allows a mobile number without a location', () => {
    const payload = buildCreateReliefRequestPayload(
      createDraft({ deliveryPoint: null }),
    )

    expect(payload.contact_mobile).toBe('9876543210')
    expect(payload.location).toBeUndefined()
  })

  it('trims the item description', () => {
    expect(
      buildCreateReliefRequestPayload(
        createDraft({ itemDescription: '  Drinking water  ' }),
      ),
    ).toMatchObject({ description: 'Drinking water' })
  })

  it('rejects a missing disaster ref id', () => {
    vi.stubEnv('VITE_DISASTER_REF_ID', '')

    expect(() => buildCreateReliefRequestPayload(createDraft())).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.CONFIGURATION,
        message: 'VITE_DISASTER_REF_ID is not configured',
      }),
    )
  })

  it('rejects a missing category', () => {
    expect(() =>
      buildCreateReliefRequestPayload(createDraft({ category: null })),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'category_code' }),
        ]),
      }),
    )
  })

  it('rejects a missing urgency', () => {
    expect(() =>
      buildCreateReliefRequestPayload(createDraft({ urgency: null })),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'urgency' }),
        ]),
      }),
    )
  })

  it('rejects a request without a mobile number or location', () => {
    expect(() =>
      buildCreateReliefRequestPayload(
        createDraft({ mobileNumber: '', deliveryPoint: null }),
      ),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'contact_mobile' }),
        ]),
      }),
    )
  })

  it('rejects a non-positive people count', () => {
    expect(() =>
      buildCreateReliefRequestPayload(createDraft({ beneficiaries: '0' })),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'people_count' }),
        ]),
      }),
    )
  })

  it('rejects a non-numeric people count', () => {
    expect(() =>
      buildCreateReliefRequestPayload(createDraft({ beneficiaries: 'many' })),
    ).toThrow(
      expect.objectContaining({
        code: API_ERROR_CODES.VALIDATION,
        fieldErrors: expect.arrayContaining([
          expect.objectContaining({ field: 'people_count' }),
        ]),
      }),
    )
  })
})

describe('reliefRequestResponseSchema', () => {
  it('parses a created relief request with optional fields omitted', () => {
    const parsed = reliefRequestResponseSchema.parse({
      data: {
        ref_id: createdReliefRequestFixture.ref_id,
        disaster_ref_id: DISASTER_REF_ID,
        category: {
          code: 'food',
          name: 'Food',
        },
        urgency: 'high',
        status: 'pending',
        created_at: '2026-12-05T00:00:00Z',
        updated_at: '2026-12-05T00:00:00Z',
      },
    })

    expect(parsed.data.category).toEqual({ code: 'food', name: 'Food' })
    expect(parsed.data.location).toBeUndefined()
  })
})

describe('createReliefRequest', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('posts the payload and parses the created request', async () => {
    let requestBody: unknown

    server.use(
      http.post('*/api/v1/relief-requests', async ({ request }) => {
        requestBody = await request.json()
        return HttpResponse.json(
          { data: createdReliefRequestFixture },
          { status: 201 },
        )
      }),
    )

    const result = await createReliefRequest(createDraft())

    expect(requestBody).toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      category_code: 'food',
      urgency: 'high',
      description: 'Rice and lentils',
      people_count: 4,
      location: {
        latitude: 26.29,
        longitude: 91.8,
      },
      contact_mobile: '9876543210',
    })
    expect(result.ref_id).toBe(createdReliefRequestFixture.ref_id)
    expect(result.status).toBe('pending')
  })

  it('maps a missing category to the category-specific error key', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'relief_request_category_not_found',
              message: 'relief request category not found',
            },
          },
          { status: 404 },
        ),
      ),
    )

    let error: unknown

    try {
      await createReliefRequest(createDraft())
    } catch (caughtError) {
      error = caughtError
    }

    expect(error).toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'relief_request_category_not_found',
    })
    expect(getApiErrorKey(error)).toBe(
      'reliefRequest.error.categoryUnavailable',
    )
  })

  it('maps server failures to the localized server error key', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal server error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    let error: unknown

    try {
      await createReliefRequest(createDraft())
    } catch (caughtError) {
      error = caughtError
    }

    expect(error).toMatchObject({
      name: 'ApiError',
      status: 500,
      code: 'internal_error',
    })
    expect(getApiErrorKey(error)).toBe('apiError.server')
  })

  it('rejects a response that does not match the contract', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json({ data: {} }, { status: 201 }),
      ),
    )

    await expect(createReliefRequest(createDraft())).rejects.toMatchObject({
      name: 'ApiError',
      code: API_ERROR_CODES.VALIDATION,
    })
  })
})
