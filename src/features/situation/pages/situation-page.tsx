import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { getApiErrorKey } from '@/lib/api-error'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { useGetAffectedAreas } from '../api/get-affected-areas'
import { useGetSosRequests } from '../api/get-sos-requests'
import { SituationLayerAlert } from '../components/situation-layer-alert'
import { SituationMap } from '../components/situation-map'
import type { SituationViewport } from '../components/situation-map'
import { initialMapView } from '../config/map'
import { quantizeBbox } from '../utils/quantize-bbox'

const INITIAL_MAP_BBOX = {
  west: 89.5,
  south: 24.5,
  east: 96.5,
  north: 29.5,
} as const

export function SituationPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  // The viewport the queries are scoped to. Starts at the configured
  // initial map view; the map reports raw camera bounds on move-end
  // and we quantize them here so small pans reuse the same cache keys.
  const [viewport, setViewport] = useState<SituationViewport>(() => ({
    bbox: INITIAL_MAP_BBOX,
    zoom: Math.floor(initialMapView.zoom),
  }))

  const handleViewportChange = (next: SituationViewport) => {
    setViewport({
      bbox: quantizeBbox(next.bbox),
      zoom: Math.min(22, Math.max(0, Math.floor(next.zoom))),
    })
  }

  const sosQuery = useGetSosRequests(viewport)

  const areasQuery = useGetAffectedAreas(viewport)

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
        isTruncated={areasQuery.data?.meta.truncated ?? false}
        loadingText={`${t('situation.legend.affectedArea')}: ${t('common.loading')}`}
        onRetry={() => void areasQuery.refetch()}
      />

      <SituationLayerAlert
        errorMessage={sosErrorMessage}
        isPending={sosQuery.isPending}
        isTruncated={sosQuery.data?.meta.truncated ?? false}
        loadingText={`${t('situation.legend.sos')}: ${t('common.loading')}`}
        onRetry={() => void sosQuery.refetch()}
      />

      <SituationMap
        areas={areasQuery.data?.data ?? []}
        sosRequests={sosQuery.data?.data ?? []}
        onViewportChange={handleViewportChange}
      />
    </div>
  )
}
