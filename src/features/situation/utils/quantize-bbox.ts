import type { SosMapBbox } from '../api/get-sos-requests'

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number): number {
  return Number(value.toFixed(6))
}

/**
 * Expands bounds outward to a regular grid (default 0.5 degrees).
 *
 * The page uses this before putting the map viewport into query keys:
 * small pans that stay inside the same grid cell produce the same
 * quantized bbox, so TanStack Query reuses its cache instead of
 * refetching for every camera movement.
 */
export function quantizeBbox(
  bbox: SosMapBbox,
  cellSize = 0.5,
): SosMapBbox {
  return {
    west: round(clamp(Math.floor(bbox.west / cellSize) * cellSize, -180, 180)),
    south: round(clamp(Math.floor(bbox.south / cellSize) * cellSize, -90, 90)),
    east: round(clamp(Math.ceil(bbox.east / cellSize) * cellSize, -180, 180)),
    north: round(clamp(Math.ceil(bbox.north / cellSize) * cellSize, -90, 90)),
  }
}
