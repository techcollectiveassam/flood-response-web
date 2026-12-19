import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  FillLayerSpecification,
  FilterSpecification,
  LineLayerSpecification,
  LngLatBounds,
  SymbolLayerSpecification,
} from 'maplibre-gl'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Layer,
  Map,
  NavigationControl,
  Popup,
  Source,
} from 'react-map-gl/maplibre'
import type { MapLayerMouseEvent, MapRef } from 'react-map-gl/maplibre'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { resolveLanguage } from '@/lib/i18n/config'
import { formatNumber } from '@/lib/i18n/formatters'
import type { SosMapBbox, SosMapFeature } from '../api/get-sos-requests'
import type { SituationArea } from '../api/situation-areas'
import { SituationLayerControl } from './situation-layer-control'
import { SituationLegend } from './situation-legend'
import { initialMapView, mapStyleUrl } from '../config/map'
import { statusColors } from '../config/colors'
import { resolveMapClick } from '../utils/map-click'
import type { MapClickAction } from '../utils/map-click'
import {
  toAreaFeatureCollection,
  toSosRequestFeatureCollection,
} from '../utils/to-geojson'

// MapLibre 6 needs an explicit worker URL under Vite.
setWorkerUrl(workerUrl)

const severityColor: ExpressionSpecification = [
  'match',
  ['get', 'severity'],
  'critical',
  statusColors.critical,
  'high',
  statusColors.high,
  'medium',
  statusColors.medium,
  'low',
  statusColors.low,
  statusColors.unknown,
]

const areaFillPaint: FillLayerSpecification['paint'] = {
  'fill-color': severityColor,
  'fill-opacity': 0.25,
}

const areaOutlinePaint: LineLayerSpecification['paint'] = {
  'line-color': severityColor,
  'line-width': 1.5,
  'line-opacity': 0.8,
}

const areaPointPaint: CircleLayerSpecification['paint'] = {
  'circle-radius': 10,
  'circle-color': severityColor,
  'circle-opacity': 0.35,
  'circle-stroke-color': severityColor,
  'circle-stroke-width': 1.5,
  'circle-stroke-opacity': 0.8,
}

const areaPolygonFilter: FilterSpecification = [
  '==',
  ['geometry-type'],
  'Polygon',
]

const areaPointFilter: FilterSpecification = [
  '==',
  ['geometry-type'],
  'Point',
]

const sosRequestCirclePaint: CircleLayerSpecification['paint'] = {
  'circle-radius': 7,
  'circle-color': statusColors.sos,
  'circle-stroke-color': '#ffffff',
  'circle-stroke-width': 2,
}

const sosPointFilter: FilterSpecification = [
  '==',
  ['get', 'featureType'],
  'point',
]

const sosClusterFilter: FilterSpecification = [
  '==',
  ['get', 'featureType'],
  'cluster',
]

const sosClusterCircleRadius: ExpressionSpecification = [
  'step',
  ['get', 'count'],
  16,
  10,
  22,
  100,
  30,
]

const sosClusterCirclePaint: CircleLayerSpecification['paint'] = {
  'circle-radius': sosClusterCircleRadius,
  'circle-color': statusColors.sos,
  'circle-opacity': 0.85,
  'circle-stroke-color': '#ffffff',
  'circle-stroke-width': 2,
}

const sosClusterLabelLayout: SymbolLayerSpecification['layout'] = {
  'text-field': ['to-string', ['get', 'count']],
  'text-font': ['Noto Sans Bold'],
  'text-size': 12,
  'text-allow-overlap': true,
  'text-ignore-placement': true,
}

const sosClusterLabelPaint: SymbolLayerSpecification['paint'] = {
  'text-color': '#ffffff',
}

const severityLabelKeys: Record<SituationArea['severity'], TranslationKey> = {
  critical: 'affectedArea.situation.severity.critical.title',
  high: 'situation.legend.high',
  medium: 'situation.legend.medium',
  low: 'situation.legend.low',
  unknown: 'situation.legend.unknown',
}

const verificationLabelKeys: Record<
  SituationArea['verificationStatus'],
  TranslationKey
> = {
  reported: 'situation.verification.reported',
  investigating: 'situation.verification.investigating',
  verified: 'situation.verification.verified',
  disputed: 'situation.verification.disputed',
  resolved: 'situation.verification.resolved',
}

const sosStatusLabelKeys: Record<
  'reported' | 'active' | 'resolved',
  TranslationKey
> = {
  reported: 'situation.status.reported',
  active: 'situation.status.active',
  resolved: 'situation.status.resolved',
}

const interactiveLayerIds = [
  'situation-areas-fill',
  'situation-areas-points',
  'situation-sos-requests-clusters',
  'situation-sos-requests-cluster-labels',
  'situation-sos-requests-points',
]

export type SituationViewport = {
  bbox: SosMapBbox
  zoom: number
}

type SituationMapProps = {
  areas: SituationArea[]
  sosRequests: SosMapFeature[]
  /** Called with the raw camera bounds/zoom when map movement ends. */
  onViewportChange?: (viewport: SituationViewport) => void
}

type MapCamera = {
  longitude: number
  latitude: number
  zoom: number
  bearing: number
  pitch: number
}

type PopupSelection = {
  feature: Exclude<MapClickAction, { type: 'cluster' }>
  source: SituationArea[] | SosMapFeature[]
}

function resolveSelectedFeature(
  selection: PopupSelection | null,
  areas: SituationArea[],
  sosRequests: SosMapFeature[],
): Exclude<MapClickAction, { type: 'cluster' }> | null {
  if (!selection) {
    return null
  }

  const { feature } = selection

  if (feature.type === 'area') {
    if (feature.id) {
      const liveArea = areas.find((area) => area.id === feature.id)
      if (!liveArea) {
        return null
      }
      return {
        ...feature,
        severity: liveArea.severity,
        verificationStatus: liveArea.verificationStatus,
        reportCount: liveArea.reportCount,
      }
    }

    return selection.source === areas ? feature : null
  }

  if (
    feature.createdAt !== undefined &&
    feature.sourceLongitude !== undefined &&
    feature.sourceLatitude !== undefined
  ) {
    const matches = sosRequests.filter(
      (item): item is Extract<SosMapFeature, { type: 'point' }> =>
        item.type === 'point' &&
        item.createdAt === feature.createdAt &&
        item.longitude === feature.sourceLongitude &&
        item.latitude === feature.sourceLatitude,
    )
    if (matches.length !== 1) {
      return null
    }
    const livePoint = matches[0]
    return {
      ...feature,
      status: livePoint.status,
      reportCount: livePoint.reportCount,
    }
  }

  return selection.source === sosRequests ? feature : null
}

export function SituationMap({
  areas,
  sosRequests,
  onViewportChange,
}: SituationMapProps) {
  const { t, i18n } = useTranslation()
  const language = resolveLanguage(i18n.resolvedLanguage ?? i18n.language)
  const [showAreas, setShowAreas] = useState(true)
  const [showSosRequests, setShowSosRequests] = useState(true)
  const [initialViewState, setInitialViewState] = useState<MapCamera>({
    ...initialMapView,
    bearing: 0,
    pitch: 0,
  })
  const mapRef = useRef<MapRef>(null)
  const [selection, setSelection] = useState<PopupSelection | null>(null)
  const selectedFeature = resolveSelectedFeature(selection, areas, sosRequests)

  if (selection && !selectedFeature) {
    setSelection(null)
  }

  // MapLibre reads control labels from its own locale table, not react-i18next.
  const mapLocale = useMemo(
    () => ({
      'NavigationControl.ZoomIn': t('situation.map.zoomIn'),
      'NavigationControl.ZoomOut': t('situation.map.zoomOut'),
      'NavigationControl.ResetBearing': t('situation.map.resetBearing'),
    }),
    [t],
  )

  const areaFeatures = useMemo(
    () => toAreaFeatureCollection(areas),
    [areas],
  )
  const sosRequestFeatures = useMemo(
    () => toSosRequestFeatureCollection(sosRequests),
    [sosRequests],
  )

  const reportViewport = (bounds: LngLatBounds, zoom: number) => {
    onViewportChange?.({
      bbox: {
        west: bounds.getWest(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        north: bounds.getNorth(),
      },
      zoom,
    })
  }

  const handleMapClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0]

    if (!feature) {
      setSelection(null)
      return
    }

    const action = resolveMapClick(feature.properties, event.lngLat)

    if (!action) {
      setSelection(null)
      return
    }

    if (action.type === 'cluster') {
      // Zoom toward the cluster; the resulting move-end refetches the
      // new viewport, eventually switching clusters to points.
      setSelection(null)
      mapRef.current?.easeTo({
        center: [action.longitude, action.latitude],
        zoom: Math.min(22, (mapRef.current?.getZoom() ?? 0) + 2),
      })
      return
    }

    setSelection({
      feature: action,
      source: action.type === 'area' ? areas : sosRequests,
    })
  }

  const handleAreasChange = (visible: boolean) => {
    setShowAreas(visible)
    setSelection(null)
  }

  const handleSosRequestsChange = (visible: boolean) => {
    setShowSosRequests(visible)
    setSelection(null)
  }

  return (
    <div className="relative h-[70svh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-border">
      <Map
        ref={mapRef}
        key={i18n.language}
        locale={mapLocale}
        initialViewState={initialViewState}
        interactiveLayerIds={interactiveLayerIds}
        onClick={handleMapClick}
        onLoad={(event) => {
          // Report the actual rendered bounds once on mount so the
          // queries correct themselves to the configured/container
          // viewport instead of staying on the seeded initial bbox.
          reportViewport(event.target.getBounds(), event.target.getZoom())
        }}
        onMoveEnd={(event) => {
          const { longitude, latitude, zoom, bearing, pitch } = event.viewState
          setInitialViewState({ longitude, latitude, zoom, bearing, pitch })

          reportViewport(event.target.getBounds(), zoom)
        }}
        mapStyle={mapStyleUrl}
        style={{ width: '100%', height: '100%' }}
      >
        <Source id="situation-areas" type="geojson" data={areaFeatures}>
          <Layer
            id="situation-areas-fill"
            type="fill"
            filter={areaPolygonFilter}
            layout={{ visibility: showAreas ? 'visible' : 'none' }}
            paint={areaFillPaint}
          />
          <Layer
            id="situation-areas-outline"
            type="line"
            filter={areaPolygonFilter}
            layout={{ visibility: showAreas ? 'visible' : 'none' }}
            paint={areaOutlinePaint}
          />
          <Layer
            id="situation-areas-points"
            type="circle"
            filter={areaPointFilter}
            layout={{ visibility: showAreas ? 'visible' : 'none' }}
            paint={areaPointPaint}
          />
        </Source>

        <Source
          id="situation-sos-requests"
          type="geojson"
          data={sosRequestFeatures}
        >
          <Layer
            id="situation-sos-requests-clusters"
            type="circle"
            filter={sosClusterFilter}
            layout={{ visibility: showSosRequests ? 'visible' : 'none' }}
            paint={sosClusterCirclePaint}
          />
          <Layer
            id="situation-sos-requests-cluster-labels"
            type="symbol"
            filter={sosClusterFilter}
            layout={{
              ...sosClusterLabelLayout,
              visibility: showSosRequests ? 'visible' : 'none',
            }}
            paint={sosClusterLabelPaint}
          />
          <Layer
            id="situation-sos-requests-points"
            type="circle"
            filter={sosPointFilter}
            layout={{ visibility: showSosRequests ? 'visible' : 'none' }}
            paint={sosRequestCirclePaint}
          />
        </Source>

        {selectedFeature && (
          <Popup
            longitude={selectedFeature.longitude}
            latitude={selectedFeature.latitude}
            offset={12}
            closeOnClick={false}
            onClose={() => setSelection(null)}
          >
            <div className="min-w-36 space-y-1 text-sm text-foreground">
              {selectedFeature.type === 'area' ? (
                <>
                  <p className="font-semibold">
                    {t('situation.legend.affectedArea')}
                  </p>
                  <p>
                    {t('affectedArea.situation.severity.label')}:{' '}
                    {t(severityLabelKeys[selectedFeature.severity])}
                  </p>
                  <p>
                    {t(verificationLabelKeys[selectedFeature.verificationStatus])}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold">{t('situation.legend.sos')}</p>
                  <p>{t(sosStatusLabelKeys[selectedFeature.status])}</p>
                </>
              )}
              <p>
                {t('situation.popup.reports', {
                  count: formatNumber(selectedFeature.reportCount, language, {
                    useGrouping: false,
                  }),
                })}
              </p>
            </div>
          </Popup>
        )}

        <NavigationControl position="top-right" />
      </Map>

      <SituationLayerControl
        showAreas={showAreas}
        showSosRequests={showSosRequests}
        onAreasChange={handleAreasChange}
        onSosRequestsChange={handleSosRequestsChange}
      />

      <SituationLegend />
    </div>
  )
}
