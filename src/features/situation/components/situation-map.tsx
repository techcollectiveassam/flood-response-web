import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  FillLayerSpecification,
  FilterSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Layer, Map, NavigationControl, Source } from 'react-map-gl/maplibre'
import type { SosMapFeature } from '../api/get-sos-requests'
import type { SituationArea } from '../api/situation-feed'
import { SituationLayerControl } from './situation-layer-control'
import { SituationLegend } from './situation-legend'
import { initialMapView, mapStyleUrl } from '../config/map'
import { statusColors } from '../config/colors'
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

type SituationMapProps = {
  areas: SituationArea[]
  sosRequests: SosMapFeature[]
}

type MapCamera = {
  longitude: number
  latitude: number
  zoom: number
  bearing: number
  pitch: number
}

export function SituationMap({ areas, sosRequests }: SituationMapProps) {
  const { t, i18n } = useTranslation()
  const [showAreas, setShowAreas] = useState(true)
  const [showSosRequests, setShowSosRequests] = useState(true)
  const [initialViewState, setInitialViewState] = useState<MapCamera>({
    ...initialMapView,
    bearing: 0,
    pitch: 0,
  })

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

  return (
    <div className="relative h-[70svh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-border">
      <Map
        key={i18n.language}
        locale={mapLocale}
        initialViewState={initialViewState}
        onMoveEnd={(event) => {
          const { longitude, latitude, zoom, bearing, pitch } = event.viewState
          setInitialViewState({ longitude, latitude, zoom, bearing, pitch })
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

        <NavigationControl position="top-right" />
      </Map>

      <SituationLayerControl
        showAreas={showAreas}
        showSosRequests={showSosRequests}
        onAreasChange={setShowAreas}
        onSosRequestsChange={setShowSosRequests}
      />

      <SituationLegend />
    </div>
  )
}
