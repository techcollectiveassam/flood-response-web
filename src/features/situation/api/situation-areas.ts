import { z } from 'zod'

const longitudeSchema = z.number().min(-180).max(180)
const latitudeSchema = z.number().min(-90).max(90)

const positionSchema = z.tuple([longitudeSchema, latitudeSchema])

type Position = z.infer<typeof positionSchema>

function isClosedRing(ring: Position[]): boolean {
  if (ring.length === 0) {
    return false
  }

  const first = ring[0]
  const last = ring[ring.length - 1]

  return first[0] === last[0] && first[1] === last[1]
}

const linearRingSchema = z
  .array(positionSchema)
  .min(4)
  .refine(isClosedRing, {
    message: 'Polygon rings must be closed (first and last positions must match)',
  })

const pointGeometrySchema = z.object({
  type: z.literal('Point'),
  coordinates: positionSchema,
})

const polygonGeometrySchema = z.object({
  type: z.literal('Polygon'),
  coordinates: z.array(linearRingSchema).min(1),
})

export const situationAreaGeometrySchema = z.discriminatedUnion('type', [
  pointGeometrySchema,
  polygonGeometrySchema,
])

const pointSchema = z.object({
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
})

export const situationAreaSchema = z
  .object({
    id: z.string().uuid(),
    severity: z.enum(['low', 'medium', 'high', 'critical', 'unknown']),
    verificationStatus: z.enum([
      'reported',
      'investigating',
      'verified',
      'disputed',
      'resolved',
    ]),
    reportCount: z.number().int().nonnegative(),
    location: pointSchema.optional(),
    geometry: situationAreaGeometrySchema.optional(),
    // Optional because the public map API does not return created_at;
    // the map only needs geometry/location for rendering.
    createdAt: z.iso.datetime().optional(),
  })
  .refine(
    (area) => area.geometry !== undefined || area.location !== undefined,
    {
      message: 'Either geometry or location is required',
      path: ['geometry'],
    },
  )

export type SituationArea = z.infer<typeof situationAreaSchema>
