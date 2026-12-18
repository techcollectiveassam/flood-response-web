import { useTranslation } from 'react-i18next'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { getApiErrorKey } from '@/lib/api-error'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { useGetSosRequests } from '../api/get-sos-requests'
import { SituationDemoNotice } from '../components/situation-demo-notice'
import { SituationMap } from '../components/situation-map'
import { SituationSosAlert } from '../components/situation-sos-alert'
import { initialMapView } from '../config/map'
import { situationFeedFixture } from '../mocks/fixtures/situation-feed'

const INITIAL_SOS_BBOX = {
  west: 89.5,
  south: 24.5,
  east: 96.5,
  north: 29.5,
} as const

export function SituationPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const sosQuery = useGetSosRequests({
    bbox: INITIAL_SOS_BBOX,
    zoom: Math.floor(initialMapView.zoom),
  })

  const sosErrorMessage = sosQuery.error
    ? t(getApiErrorKey(sosQuery.error))
    : undefined

  return (
    <div className="space-y-3">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'home.situation.title' },
        ]}
      />

      <SituationDemoNotice />

      <SituationSosAlert
        errorMessage={sosErrorMessage}
        isPending={sosQuery.isPending}
        onRetry={() => void sosQuery.refetch()}
      />

      <SituationMap
        areas={situationFeedFixture.areas}
        sosRequests={sosQuery.data?.data ?? []}
      />
    </div>
  )
}
