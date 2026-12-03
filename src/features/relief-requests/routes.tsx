import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router'
import { DelayedFallback } from '@/components/feedback/delayed-fallback'
import { ReliefRequestLayout } from './layouts/relief-request-layout'

const RequestReliefPage = lazy(() =>
  import('./pages/request-relief-page').then((module) => ({
    default: module.RequestReliefPage,
  })),
)

export const reliefRequestRoutes: RouteObject[] = [
  {
    path: 'relief-requests',
    element: <ReliefRequestLayout />,
    children: [
      {
        path: 'new',
        element: (
          <Suspense fallback={<DelayedFallback />}>
            <RequestReliefPage />
          </Suspense>
        ),
      },
    ],
  },
]
