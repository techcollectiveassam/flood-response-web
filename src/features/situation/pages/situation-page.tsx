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
import { quantizeBbox } from '../utils/quantize-bbox'

export function SituationPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  // The viewport the queries are scoped to, taken from the map's actual
  // camera bounds once the map reports them (null disables the queries
  // until then). The map reports raw bounds on load and move-end; we
  // quantize them here so small pans reuse the same cache keys.
  const [viewport, setViewport] = useState<SituationViewport | null>(null)

  const handleViewportChange = (next: SituationViewport) => {
    const zoom = Math.min(22, Math.max(0, Math.floor(next.zoom)))
    setViewport({
      bbox: quantizeBbox(next.bbox, zoom),
      zoom,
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
        layerLabel={t('situation.legend.affectedArea')}
        onRetry={() => void areasQuery.refetch()}
      />

      <SituationLayerAlert
        errorMessage={sosErrorMessage}
        isPending={sosQuery.isPending}
        isTruncated={sosQuery.data?.meta.truncated ?? false}
        layerLabel={t('situation.legend.sos')}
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
