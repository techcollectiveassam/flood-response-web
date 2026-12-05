import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { getDisasterRefId } from '@/config/api'
import { apiClient } from '@/lib/api-client'
import { API_ERROR_CODES, ApiError, normalizeApiError } from '@/lib/api-error'
import { normalizeDigits } from '@/lib/normalize-digits'
import type {
  ReliefRequestDraft,
  ReliefUrgency,
} from '../types/relief-request-draft'

const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

const reliefCategoryCodeSchema = z.enum([
  'food',
  'water',
  'medical',
  'shelter',
  'boat',
  'other',
])

const reliefRequestUrgencySchema = z.enum(['low', 'medium', 'high'])

type ReliefRequestUrgency = z.infer<typeof reliefRequestUrgencySchema>

const reliefUrgencyMap = {
  critical: 'high',
  urgent: 'medium',
  moderate: 'low',
} as const satisfies Record<ReliefUrgency, ReliefRequestUrgency>

// The UI accepts 10-digit numbers without a country code prefix.
const mobileSchema = z.string().regex(/^\d{10}$/)

export const createReliefRequestPayloadSchema = z
  .object({
    disaster_ref_id: z.string().uuid(),
    category_code: reliefCategoryCodeSchema,
    urgency: reliefRequestUrgencySchema,
    description: z.string().trim().min(1).max(200),
    people_count: z.number().int().positive(),
    location: coordinatesSchema.optional(),
    contact_mobile: mobileSchema.optional(),
  })
  .refine(
    (payload) =>
      payload.contact_mobile !== undefined || payload.location !== undefined,
    {
      message: 'Either contact_mobile or location is required',
      path: ['contact_mobile'],
    },
  )

export const reliefRequestSchema = z.object({
  ref_id: z.string().uuid(),
  disaster_ref_id: z.string().uuid(),
  category: z.object({
    code: z.string(),
    name: z.string(),
  }),
  urgency: reliefRequestUrgencySchema,
  status: z.enum([
    'pending',
    'acknowledged',
    'in_progress',
    'resolved',
    'rejected',
    'closed',
  ]),
  description: z.string().optional(),
  people_count: z.number().int().optional(),
  location: coordinatesSchema.nullish(),
  address: z.string().optional(),
  contact_mobile: z.string().optional(),
  requester_name: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
})

export const reliefRequestResponseSchema = z.object({
  data: reliefRequestSchema,
})

export type CreateReliefRequestPayload = z.infer<
  typeof createReliefRequestPayloadSchema
>
export type ReliefRequest = z.infer<typeof reliefRequestSchema>

export function buildCreateReliefRequestPayload(
  draft: ReliefRequestDraft,
): CreateReliefRequestPayload {
  const disasterRefId = getDisasterRefId()

  if (disasterRefId === null) {
    throw new ApiError({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  }

  const mobileNumber = normalizeDigits(draft.mobileNumber).replace(/\D/g, '')
  const beneficiaries = normalizeDigits(draft.beneficiaries).trim()
  const peopleCount = beneficiaries ? Number(beneficiaries) : Number.NaN

  try {
    return createReliefRequestPayloadSchema.parse({
      disaster_ref_id: disasterRefId,
      category_code: draft.category,
      urgency: draft.urgency ? reliefUrgencyMap[draft.urgency] : undefined,
      description: draft.itemDescription,
      people_count: Number.isNaN(peopleCount) ? undefined : peopleCount,
      ...(draft.deliveryPoint
        ? {
            location: {
              latitude: draft.deliveryPoint.latitude,
              longitude: draft.deliveryPoint.longitude,
            },
          }
        : {}),
      ...(mobileNumber ? { contact_mobile: mobileNumber } : {}),
    })
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export async function createReliefRequest(
  draft: ReliefRequestDraft,
): Promise<ReliefRequest> {
  try {
    const payload = buildCreateReliefRequestPayload(draft)
    const response = await apiClient
      .post('api/v1/relief-requests', { json: payload })
      .json<unknown>()

    return reliefRequestResponseSchema.parse(response).data
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export function useCreateReliefRequest() {
  return useMutation({ mutationFn: createReliefRequest })
}
