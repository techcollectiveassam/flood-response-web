import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Map, NavigationControl } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import { initialMapView, mapStyleUrl } from '../config/map'

// MapLibre 6 needs an explicit worker URL under Vite.
setWorkerUrl(workerUrl)

export function SituationMap() {
  return (
    <div className="h-[70svh] min-h-[420px] w-full overflow-hidden rounded-2xl border border-border">
      <Map
        initialViewState={initialMapView}
        mapStyle={mapStyleUrl}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl position="top-right" />
      </Map>
    </div>
  )
}
