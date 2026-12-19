/**
 * Shared query-key prefixes for the public situation map.
 *
 * These live in the shared layer (not in the situation feature) because
 * mutation hooks in other features (SOS create, affected-area create)
 * must invalidate the map queries after a successful submit, and
 * features may not import from each other. Invalidation with a prefix
 * key matches every parametrized map query under it (all viewports).
 */
export const SITUATION_SOS_MAP_QUERY_KEY = ['situation', 'sos-map'] as const

export const SITUATION_AFFECTED_AREAS_MAP_QUERY_KEY = [
  'situation',
  'affected-areas-map',
] as const
