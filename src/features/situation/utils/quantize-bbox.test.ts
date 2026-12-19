import { describe, expect, it } from 'vitest'
import { quantizeBbox } from './quantize-bbox'

describe('quantizeBbox', () => {
  it('expands bounds outward to the nearest 0.5 degree grid', () => {
    expect(
      quantizeBbox({ west: 91.3, south: 26.1, east: 92.8, north: 27.2 }),
    ).toEqual({ west: 91, south: 26, east: 93, north: 27.5 })
  })

  it('leaves already-aligned bounds unchanged', () => {
    const bbox = { west: 89.5, south: 24.5, east: 96.5, north: 29.5 }

    expect(quantizeBbox(bbox)).toEqual(bbox)
  })

  it('gives the same result for small movements inside one grid cell', () => {
    const first = quantizeBbox({
      west: 91.3,
      south: 26.1,
      east: 92.8,
      north: 27.2,
    })
    const second = quantizeBbox({
      west: 91.4,
      south: 26.2,
      east: 92.9,
      north: 27.4,
    })

    expect(second).toEqual(first)
  })

  it('uses a finer grid at high zoom instead of the 0.5 degree cell', () => {
    expect(
      quantizeBbox(
        { west: 91.32, south: 26.11, east: 92.83, north: 27.19 },
        13,
      ),
    ).toEqual({ west: 91.3, south: 26.1, east: 92.85, north: 27.2 })
  })

  it('clamps bounds to valid longitude and latitude ranges', () => {
    expect(
      quantizeBbox({ west: -179.8, south: -89.8, east: 179.8, north: 89.8 }),
    ).toEqual({ west: -180, south: -90, east: 180, north: 90 })
  })
})
