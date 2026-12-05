import type { SituationArea, SituationFeed } from '../../api/situation-feed'

function rectangle(
  west: number,
  south: number,
  east: number,
  north: number,
): SituationArea['geometry'] {
  return {
    type: 'Polygon',
    coordinates: [
      [
        [west, south],
        [east, south],
        [east, north],
        [west, north],
        [west, south],
      ],
    ],
  }
}

export const situationFeedFixture = {
  generatedAt: '2026-11-29T10:00:00Z',
  areas: [
    {
      id: 'e4b9ea58-d9c8-4739-9e12-a32273c14884',
      severity: 'critical',
      verificationStatus: 'verified',
      reportCount: 12,
      geometry: rectangle(94.05, 26.85, 94.28, 27.02),
      createdAt: '2026-11-29T09:40:00Z',
    },
    {
      id: '51fac2a6-3c06-4c87-8747-f1ef256da9a0',
      severity: 'high',
      verificationStatus: 'reported',
      reportCount: 3,
      location: { longitude: 94.2, latitude: 27.05 },
      createdAt: '2026-11-29T09:20:00Z',
    },
    {
      id: '85aeef3c-4cdd-471b-bccd-91180f268ca5',
      severity: 'high',
      verificationStatus: 'investigating',
      reportCount: 7,
      location: { longitude: 91.0, latitude: 26.32 },
      geometry: rectangle(90.9, 26.24, 91.12, 26.4),
      createdAt: '2026-11-29T09:30:00Z',
    },
    {
      id: '6916c6a4-b295-4c6b-aefe-c867ea9e5a58',
      severity: 'critical',
      verificationStatus: 'verified',
      reportCount: 9,
      geometry: rectangle(89.78, 25.86, 90.02, 26.03),
      createdAt: '2026-11-29T09:10:00Z',
    },
    {
      id: 'fd4519ce-c5da-4b15-8e3a-9a962d981924',
      severity: 'medium',
      verificationStatus: 'resolved',
      reportCount: 4,
      location: { longitude: 92.68, latitude: 26.35 },
      createdAt: '2026-11-29T08:50:00Z',
    },
    {
      id: '3685151e-7042-4fcf-bac1-3209c4893b8d',
      severity: 'low',
      verificationStatus: 'reported',
      reportCount: 2,
      location: { longitude: 94.575, latitude: 27.48 },
      createdAt: '2026-11-29T08:30:00Z',
    },
  ],
  sosRequests: [
    {
      id: '3e11a7ef-2fb1-4140-9477-efe39518077b',
      status: 'reported',
      reportCount: 2,
      location: { longitude: 94.2, latitude: 27.05 },
      createdAt: '2026-11-29T07:30:00Z',
    },
    {
      id: 'b1bd0c39-7073-40f8-b875-b533cb29dd9b',
      status: 'active',
      reportCount: 1,
      location: { longitude: 94.16, latitude: 26.94 },
      createdAt: '2026-11-29T05:00:00Z',
    },
    {
      id: '6773fd6e-c824-4e7b-a5ee-10f11ad1077f',
      status: 'reported',
      reportCount: 3,
      location: { longitude: 89.9, latitude: 25.95 },
      createdAt: '2026-11-29T06:10:00Z',
    },
    {
      id: 'ecbe933e-cbe5-4b40-a1d1-7fa1f7dcc2b9',
      status: 'reported',
      reportCount: 1,
      location: { longitude: 91.0, latitude: 26.32 },
      createdAt: '2026-11-29T08:00:00Z',
    },
    {
      id: '0633b6e4-46c0-401b-9fed-a143ab0faa60',
      status: 'active',
      reportCount: 2,
      location: { longitude: 90.98, latitude: 26.3 },
      createdAt: '2026-11-29T04:20:00Z',
    },
    {
      id: '3c172da6-111c-498d-a0d9-aa6023f34775',
      status: 'reported',
      reportCount: 4,
      location: { longitude: 94.58, latitude: 27.48 },
      createdAt: '2026-11-29T06:45:00Z',
    },
    {
      id: '48dbc168-cfc3-4c1f-8bcd-db481e31ffb9',
      status: 'resolved',
      reportCount: 1,
      location: { longitude: 92.68, latitude: 26.35 },
      createdAt: '2026-11-28T18:30:00Z',
    },
    {
      id: '3e180fd8-0419-4c97-a25e-42e97a8d5ea7',
      status: 'reported',
      reportCount: 2,
      location: { longitude: 94.2, latitude: 26.9 },
      createdAt: '2026-11-29T07:55:00Z',
    },
    {
      id: 'd5f9065c-0579-4153-bc1f-857df3e9ee89',
      status: 'cancelled',
      reportCount: 1,
      location: { longitude: 94.6, latitude: 27.5 },
      createdAt: '2026-11-29T03:40:00Z',
    },
    {
      id: '68384e02-acf2-433c-854c-9f3999e896ab',
      status: 'reported',
      reportCount: 2,
      location: { longitude: 89.87, latitude: 25.9 },
      createdAt: '2026-11-29T09:05:00Z',
    },
  ],
} satisfies SituationFeed
