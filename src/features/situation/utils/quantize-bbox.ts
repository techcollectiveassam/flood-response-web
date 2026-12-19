import type { SosMapBbox } from '../api/get-sos-requests'

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number): number {
  return Number(value.toFixed(6))
}

// Epsilon guards against binary floating-point landing a hair below
// an exact grid line (e.g. 91.3 / 0.05 = 1825.9999...), which would
// otherwise floor/ceil into the neighbouring cell.
function floorToCell(value: number, cellSize: number): number {
  return Math.floor(value / cellSize + 1e-9) * cellSize
}

function ceilToCell(value: number, cellSize: number): number {
  return Math.ceil(value / cellSize - 1e-9) * cellSize
}

function cellSizeForZoom(zoom: number): number {
  if (zoom >= 16) return 0.01
  if (zoom >= 14) return 0.02
  if (zoom >= 12) return 0.05
  if (zoom >= 10) return 0.1
  if (zoom >= 8) return 0.25
  return 0.5
}

/**
 * Expands bounds outward to a regular grid whose cell size shrinks as
 * zoom increases (0.5 degrees at low zoom down to 0.01 at zoom 16+), so
 * high-zoom requests are not padded to a huge fixed box.
 *
 * The page uses this before putting the map viewport into query keys:
 * small pans that stay inside the same grid cell produce the same
 * quantized bbox, so TanStack Query reuses its cache instead of
 * refetching for every camera movement.
 */
export function quantizeBbox(
  bbox: SosMapBbox,
  zoom = 6,
): SosMapBbox {
  const cellSize = cellSizeForZoom(zoom)
  return {
    west: round(clamp(floorToCell(bbox.west, cellSize), -180, 180)),
    south: round(clamp(floorToCell(bbox.south, cellSize), -90, 90)),
    east: round(clamp(ceilToCell(bbox.east, cellSize), -180, 180)),
    north: round(clamp(ceilToCell(bbox.north, cellSize), -90, 90)),
  }
}
