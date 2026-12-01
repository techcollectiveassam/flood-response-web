import { z } from 'zod'

const mapViewSchema = z.object({
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
  zoom: z.number().min(0).max(22),
})

export type SituationMapView = z.infer<typeof mapViewSchema>

// Assam default view used when the environment provides no override.
const defaultMapView: SituationMapView = {
  longitude: 92.7,
  latitude: 26.3,
  zoom: 6.6,
}

function readNumber(value: string | undefined): number | undefined {
  const trimmed = value?.trim()

  if (!trimmed) {
    return undefined
  }

  const parsed = Number(trimmed)

  return Number.isFinite(parsed) ? parsed : undefined
}

const configuredMapView: SituationMapView = {
  longitude:
    readNumber(import.meta.env.VITE_MAP_CENTER_LONGITUDE) ??
    defaultMapView.longitude,
  latitude:
    readNumber(import.meta.env.VITE_MAP_CENTER_LATITUDE) ??
    defaultMapView.latitude,
  zoom: readNumber(import.meta.env.VITE_MAP_ZOOM) ?? defaultMapView.zoom,
}

const parsedMapView = mapViewSchema.safeParse(configuredMapView)

if (!parsedMapView.success && import.meta.env.DEV) {
  console.warn(
    'Invalid map view environment configuration; using the default view.',
    parsedMapView.error.issues,
  )
}

export const situationMapView: SituationMapView = parsedMapView.success
  ? parsedMapView.data
  : defaultMapView
