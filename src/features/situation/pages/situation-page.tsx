import { useTranslation } from 'react-i18next'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { getApiErrorKey } from '@/lib/api-error'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { useGetAffectedAreas } from '../api/get-affected-areas'
import { useGetSosRequests } from '../api/get-sos-requests'
import { SituationLayerAlert } from '../components/situation-layer-alert'
import { SituationMap } from '../components/situation-map'
import { initialMapView } from '../config/map'

const INITIAL_MAP_BBOX = {
  west: 89.5,
  south: 24.5,
  east: 96.5,
  north: 29.5,
} as const

export function SituationPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const zoom = Math.floor(initialMapView.zoom)

  const sosQuery = useGetSosRequests({
    bbox: INITIAL_MAP_BBOX,
    zoom,
  })

  const areasQuery = useGetAffectedAreas({
    bbox: INITIAL_MAP_BBOX,
    zoom,
  })

  const sosErrorMessage = sosQuery.error
    ? t(getApiErrorKey(sosQuery.error))
    : undefined

  const areasErrorMessage = areasQuery.error
    ? t(getApiErrorKey(areasQuery.error))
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

      <SituationLayerAlert
        errorMessage={areasErrorMessage}
        isPending={areasQuery.isPending}
        loadingText={`${t('situation.legend.affectedArea')}: ${t('common.loading')}`}
        onRetry={() => void areasQuery.refetch()}
      />

      <SituationLayerAlert
        errorMessage={sosErrorMessage}
        isPending={sosQuery.isPending}
        loadingText={`${t('situation.legend.sos')}: ${t('common.loading')}`}
        onRetry={() => void sosQuery.refetch()}
      />

      <SituationMap
        areas={areasQuery.data?.data ?? []}
        sosRequests={sosQuery.data?.data ?? []}
      />
    </div>
  )
}
