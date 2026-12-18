import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { getDisasterRefId } from '@/config/api'
import { API_ERROR_CODES, ApiError, normalizeApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { situationAreaGeometrySchema } from './situation-feed'
import type { SituationArea } from './situation-feed'

const latitudeSchema = z.number().min(-90).max(90)
const longitudeSchema = z.number().min(-180).max(180)

const verificationStatusSchema = z.enum([
  'reported',
  'investigating',
  'verified',
  'disputed',
  'resolved',
])

// Wire shape from GET /api/v1/map/affected-areas. The transform at the
// end converts it to the frontend's SituationArea shape (id, camelCase),
// dropping backend-only fields such as disaster_ref_id and the
// human-readable location label, which the map does not render.
const affectedAreaMapItemSchema = z
  .object({
    ref_id: z.string().uuid(),
    disaster_ref_id: z.string().uuid(),
    location: z.string().optional(),
    geometry: situationAreaGeometrySchema,
    severity: z.enum(['low', 'medium', 'high', 'critical', 'unknown']),
    verification_status: verificationStatusSchema,
    report_count: z.number().int().nonnegative(),
  })
  .transform((item): SituationArea => ({
    id: item.ref_id,
    severity: item.severity,
    verificationStatus: item.verification_status,
    reportCount: item.report_count,
    geometry: item.geometry,
  }))

const mapMetaSchema = z
  .object({
    returned: z.number().int().nonnegative(),
    matching: z.number().int().nonnegative(),
    truncated: z.boolean(),
    generated_at: z.iso.datetime(),
  })
  .transform((meta) => ({
    returned: meta.returned,
    matching: meta.matching,
    truncated: meta.truncated,
    generatedAt: meta.generated_at,
  }))

export const mapAffectedAreasResponseSchema = z.object({
  data: z.array(affectedAreaMapItemSchema),
  meta: mapMetaSchema,
})

export type MapAffectedAreasResponse = z.infer<
  typeof mapAffectedAreasResponseSchema
>
export type AffectedAreaVerificationStatus = z.infer<
  typeof verificationStatusSchema
>

export type GetAffectedAreasParams = {
  bbox: {
    west: number
    south: number
    east: number
    north: number
  }
  zoom: number
  status?: AffectedAreaVerificationStatus[]
}

const getAffectedAreasParamsSchema = z.object({
  bbox: z
    .object({
      west: longitudeSchema,
      south: latitudeSchema,
      east: longitudeSchema,
      north: latitudeSchema,
    })
    .refine((bbox) => bbox.west <= bbox.east && bbox.south <= bbox.north, {
      message: 'bbox west/south must be less than or equal to east/north',
    }),
  zoom: z.number().int().min(0).max(22),
  status: z.array(verificationStatusSchema).optional(),
})

export const affectedAreaMapKeys = {
  list: (params: GetAffectedAreasParams) =>
    ['situation', 'affected-areas-map', params] as const,
}

export async function getAffectedAreas(
  params: GetAffectedAreasParams,
  signal?: AbortSignal,
): Promise<MapAffectedAreasResponse> {
  const disasterRefId = getDisasterRefId()

  if (disasterRefId === null) {
    throw new ApiError({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  }

  try {
    const { bbox, zoom, status } =
      getAffectedAreasParamsSchema.parse(params)

    const response = await apiClient
      .get('api/v1/map/affected-areas', {
        signal,
        searchParams: {
          disaster_ref_id: disasterRefId,
          bbox: `${bbox.west},${bbox.south},${bbox.east},${bbox.north}`,
          zoom: String(zoom),
          ...(status && status.length > 0
            ? { status: status.join(',') }
            : {}),
        },
      })
      .json<unknown>()

    return mapAffectedAreasResponseSchema.parse(response)
  } catch (error) {
    throw normalizeApiError(error)
  }
}

export function useGetAffectedAreas(params: GetAffectedAreasParams) {
  return useQuery({
    queryKey: affectedAreaMapKeys.list(params),
    queryFn: ({ signal }) => getAffectedAreas(params, signal),
  })
}
