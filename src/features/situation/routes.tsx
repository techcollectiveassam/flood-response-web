import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router'
import { DelayedFallback } from '@/components/feedback/delayed-fallback'

const SituationPage = lazy(() =>
  import('./pages/situation-page').then((module) => ({
    default: module.SituationPage,
  })),
)

export const situationRoutes: RouteObject[] = [
  {
    path: 'situation',
    element: (
      <Suspense fallback={<DelayedFallback />}>
        <SituationPage />
      </Suspense>
    ),
  },
]
