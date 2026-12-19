import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { getDisasterRefId } from '@/config/api'
import { API_ERROR_CODES, ApiError, normalizeApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { SITUATION_SOS_MAP_QUERY_KEY } from '@/lib/query-keys'

const latitudeSchema = z.number().min(-90).max(90)
const longitudeSchema = z.number().min(-180).max(180)

const sosMapPointSchema = z
  .object({
    type: z.literal('point'),
    latitude: latitudeSchema,
    longitude: longitudeSchema,
    status: z.enum(['reported', 'active', 'resolved']),
    report_count: z.number().int().nonnegative(),
    created_at: z.iso.datetime(),
  })
  .transform((point) => ({
    type: point.type,
    latitude: point.latitude,
    longitude: point.longitude,
    status: point.status,
    reportCount: point.report_count,
    createdAt: point.created_at,
  }))

const sosMapClusterSchema = z.object({
  type: z.literal('cluster'),
  count: z.number().int().nonnegative(),
  latitude: latitudeSchema,
  longitude: longitudeSchema,
})

export const sosMapFeatureSchema = z.discriminatedUnion('type', [
  sosMapPointSchema,
  sosMapClusterSchema,
])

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

export const mapSosResponseSchema = z.object({
  data: z.array(sosMapFeatureSchema),
  meta: mapMetaSchema,
})

export type SosMapFeature = z.infer<typeof sosMapFeatureSchema>
export type MapMeta = z.infer<typeof mapMetaSchema>
export type MapSosResponse = z.infer<typeof mapSosResponseSchema>
export type SosMapStatus = 'reported' | 'active' | 'resolved'

export type SosMapBbox = {
  west: number
  south: number
  east: number
  north: number
}

export type GetSosRequestsParams = {
  bbox: SosMapBbox
  zoom: number
  status?: SosMapStatus[]
}

const getSosRequestsParamsSchema = z.object({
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
  status: z.array(z.enum(['reported', 'active', 'resolved'])).optional(),
})

export const sosMapKeys = {
  list: (params: GetSosRequestsParams | null) =>
    [...SITUATION_SOS_MAP_QUERY_KEY, params] as const,
}

export async function getSosRequests(
  params: GetSosRequestsParams,
  signal?: AbortSignal,
): Promise<MapSosResponse> {
  const disasterRefId = getDisasterRefId()

  if (disasterRefId === null) {
    throw new ApiError({
      code: API_ERROR_CODES.CONFIGURATION,
      message: 'VITE_DISASTER_REF_ID is not configured',
    })
  }

  try {
    const { bbox, zoom, status } = getSosRequestsParamsSchema.parse(params)

    const response = await apiClient
      .get('api/v1/map/sos', {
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

    return mapSosResponseSchema.parse(response)
  } catch (error) {
    throw normalizeApiError(error)
  }
}

// Null params mean the map has not reported its viewport yet: skip the
// request instead of fetching a guessed bbox and refetching on load.
export function useGetSosRequests(params: GetSosRequestsParams | null) {
  return useQuery({
    queryKey: sosMapKeys.list(params),
    queryFn: params
      ? ({ signal }) => getSosRequests(params, signal)
      : skipToken,
    // Keep showing the previous viewport's features while the new
    // viewport loads, instead of flashing an empty layer.
    placeholderData: keepPreviousData,
    // SOS data changes quickly during a flood. Poll every 60s while
    // this hook is mounted (TanStack pauses interval refetches while
    // the window is unfocused, and clears the timer on unmount).
    // Matches the backend's Cache-Control: max-age=60.
    refetchInterval: 60_000,
  })
}
