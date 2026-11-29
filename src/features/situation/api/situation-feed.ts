import { z } from 'zod'

const positionSchema = z.tuple([z.number(), z.number()])

const pointGeometrySchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([
    z.number().min(-180).max(180),
    z.number().min(-90).max(90),
  ]),
})

const polygonGeometrySchema = z.object({
  type: z.literal('Polygon'),
  coordinates: z.array(z.array(positionSchema).min(4)).min(1),
})

const areaGeometrySchema = z.discriminatedUnion('type', [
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
    geometry: areaGeometrySchema.optional(),
    createdAt: z.iso.datetime(),
  })
  .refine(
    (area) => area.geometry !== undefined || area.location !== undefined,
    {
      message: 'Either geometry or location is required',
      path: ['geometry'],
    },
  )

export const sosRequestSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['reported', 'active', 'resolved', 'cancelled']),
  reportCount: z.number().int().nonnegative(),
  location: pointSchema,
  createdAt: z.iso.datetime(),
})

export const situationFeedSchema = z.object({
  generatedAt: z.iso.datetime(),
  areas: z.array(situationAreaSchema),
  sosRequests: z.array(sosRequestSchema),
})

export type SituationArea = z.infer<typeof situationAreaSchema>
export type SosRequest = z.infer<typeof sosRequestSchema>
export type SituationFeed = z.infer<typeof situationFeedSchema>
