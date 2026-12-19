import { describe, expect, it } from 'vitest'
import { situationAreaSchema } from './situation-areas'

const baseArea = {
  id: 'e4b9ea58-d9c8-4739-9e12-a32273c14884',
  severity: 'critical',
  verificationStatus: 'verified',
  reportCount: 1,
  createdAt: '2026-11-29T09:40:00Z',
}

function polygonArea(coordinates: unknown) {
  return {
    ...baseArea,
    geometry: { type: 'Polygon', coordinates },
  }
}

describe('situationAreaSchema', () => {
  it('rejects polygon positions outside valid longitude and latitude bounds', () => {
    const result = situationAreaSchema.safeParse(
      polygonArea([
        [
          [94, 26],
          [95, 26],
          [95, 96],
          [94, 96],
          [94, 26],
        ],
      ]),
    )

    expect(result.success).toBe(false)
  })

  it('rejects polygon rings whose first and last positions differ', () => {
    const result = situationAreaSchema.safeParse(
      polygonArea([
        [
          [94, 26],
          [95, 26],
          [95, 27],
          [94, 27],
        ],
      ]),
    )

    expect(result.success).toBe(false)
  })

  it('accepts a closed polygon ring with a hole', () => {
    const result = situationAreaSchema.safeParse(
      polygonArea([
        [
          [94, 26],
          [96, 26],
          [96, 28],
          [94, 28],
          [94, 26],
        ],
        [
          [94.5, 26.5],
          [95.5, 26.5],
          [95.5, 27.5],
          [94.5, 27.5],
          [94.5, 26.5],
        ],
      ]),
    )

    expect(result.success).toBe(true)
  })

  it('rejects an empty polygon ring without throwing', () => {
    const input = polygonArea([[]])

    expect(() => situationAreaSchema.safeParse(input)).not.toThrow()
    expect(situationAreaSchema.safeParse(input).success).toBe(false)
  })

  it('rejects an area with neither geometry nor location', () => {
    const result = situationAreaSchema.safeParse(baseArea)

    expect(result.success).toBe(false)
  })
})
