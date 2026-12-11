import { useEffect, useRef } from 'react'
import { useLeafletMap } from '../hooks/useLeafletMap.js'
import searchData from '../Data/search.json'

const stops = searchData.stops

const USER_ICON_OPTS = {
  className: 'mc-map-marker',
  html: '<i class="fa-solid fa-location-dot" style="color:var(--color-error-500);font-size:22px;text-shadow:0 1px 2px rgba(0,0,0,.4);"></i>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
}

const ORIGIN_ICON_OPTS = (color) => ({
  className: 'mc-map-marker',
  html: `<i class="fa-solid fa-location-dot" style="color:${color};font-size:26px;text-shadow:0 1px 2px rgba(0,0,0,.4);"></i>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
})

const DEST_ICON_OPTS = (color) => ({
  className: 'mc-map-marker',
  html: `<i class="fa-solid fa-flag-checkered" style="color:${color};font-size:26px;text-shadow:0 1px 2px rgba(0,0,0,.4);"></i>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
})

const STOP_ICON_OPTS = (color, idx, total) => ({
  className: 'mc-map-marker',
  html: `<i class="fa-solid ${idx === 0 ? 'fa-location-dot' : idx === total - 1 ? 'fa-flag-checkered' : 'fa-circle'}" style="color:${color};font-size:20px;text-shadow:0 1px 2px rgba(0,0,0,.4);"></i>`,
  iconSize: [20, 20],
  iconAnchor: [10, 20],
})

export default function RouteMap({
  originStop,
  destStop,
  routeStops,
  selectedRoute,
  userPos,
  routeColor = 'var(--color-primary-700)',
  onRouteLoad,
  onRouteError,
}) {
  const mapRef = useRef(null)
  const prevRouteStopsRef = useRef([])
  const prevSelectedRouteRef = useRef(null)
  const prevOriginRef = useRef(null)
  const prevDestRef = useRef(null)

  const {
    mapReady,
    mapError,
    mapInstance,
    addMarker,
    fitBounds,
    drawRouteFromStops,
    clearMarkers,
    cancelled,
  } = useLeafletMap(mapRef)

  useEffect(() => {
    if (!mapReady || cancelled.current) return

    clearMarkers()

    const points = []
    const color = selectedRoute?.color || routeColor

    if (userPos) {
      addMarker(userPos.lat, userPos.lon, USER_ICON_OPTS, 'Estás aquí')
      points.push([userPos.lat, userPos.lon])
    }

    if (originStop) {
      addMarker(originStop.lat, originStop.lon, ORIGIN_ICON_OPTS(color), `Origen: ${originStop.name}`)
      points.push([originStop.lat, originStop.lon])
    }

    if (destStop) {
      addMarker(destStop.lat, destStop.lon, DEST_ICON_OPTS(color), `Destino: ${destStop.name}`)
      points.push([destStop.lat, destStop.lon])
    }

    const hasRouteStops = routeStops && routeStops.length > 0
    const hasSelectedRoute = selectedRoute && selectedRoute.stops && selectedRoute.stops.length > 0

    const stopsToShow = hasRouteStops ? routeStops : (hasSelectedRoute ? selectedRoute.stops.map((name) => stops.find((s) => s.name === name)).filter(Boolean) : [])

    stopsToShow.forEach((stop, idx) => {
      if (stop.name === originStop?.name || stop.name === destStop?.name) return
      addMarker(stop.lat, stop.lon, STOP_ICON_OPTS(color, idx, stopsToShow.length), `${idx + 1}. ${stop.name}`)
      points.push([stop.lat, stop.lon])
    })

    if (points.length === 1) {
      if (mapInstance) mapInstance.setView(points[0], 16)
    } else if (points.length > 1) {
      fitBounds(points)
    }
  }, [mapReady, userPos, originStop, destStop, routeStops, selectedRoute, routeColor, addMarker, fitBounds, clearMarkers, cancelled, mapInstance])

  useEffect(() => {
    if (!mapReady || cancelled.current) return

    const hasRouteStops = routeStops && routeStops.length >= 2
    const hasSelectedRouteStops = selectedRoute && selectedRoute.stops && selectedRoute.stops.length >= 2

    const stopsForRouting = hasRouteStops ? routeStops : (hasSelectedRouteStops ? selectedRoute.stops.map((name) => stops.find((s) => s.name === name)).filter(Boolean) : [])
    const shouldDrawRoute = stopsForRouting.length >= 2

    const routeChanged = JSON.stringify(prevRouteStopsRef.current) !== JSON.stringify(stopsForRouting)
    const selectedRouteChanged = prevSelectedRouteRef.current !== (selectedRoute?.name || null)
    const originDestChanged = prevOriginRef.current !== (originStop?.name || null) || prevDestRef.current !== (destStop?.name || null)

    if (shouldDrawRoute && (routeChanged || selectedRouteChanged || originDestChanged)) {
      prevRouteStopsRef.current = stopsForRouting
      prevSelectedRouteRef.current = selectedRoute?.name || null
      prevOriginRef.current = originStop?.name || null
      prevDestRef.current = destStop?.name || null

      const color = selectedRoute?.color || routeColor
      drawRouteFromStops(stopsForRouting, color).then((result) => {
        if (cancelled.current) return
        if (result?.error) {
          onRouteError?.(result.error)
        } else if (result?.distance != null) {
          onRouteLoad?.({ distance: result.distance, duration: result.duration })
        }
      })
    } else if (!shouldDrawRoute && (originDestChanged || selectedRouteChanged)) {
      prevRouteStopsRef.current = []
      prevSelectedRouteRef.current = selectedRoute?.name || null
      prevOriginRef.current = originStop?.name || null
      prevDestRef.current = destStop?.name || null

      const points = []
      if (userPos) points.push([userPos.lat, userPos.lon])
      if (originStop) points.push([originStop.lat, originStop.lon])
      if (destStop) points.push([destStop.lat, destStop.lon])
      fitBounds(points)
      onRouteLoad?.(null)
    }
  }, [mapReady, routeStops, selectedRoute, originStop, destStop, userPos, routeColor, drawRouteFromStops, fitBounds, onRouteLoad, onRouteError, cancelled])

  const hasData = originStop || destStop || (routeStops && routeStops.length > 0) || (selectedRoute && selectedRoute.stops && selectedRoute.stops.length > 0) || userPos

  if (mapError) {
    return (
      <div className="map-error" role="alert">
        <i className="fa-solid fa-triangle-exclamation" />
        <p>Error cargando el mapa</p>
      </div>
    )
  }

  if (!hasData) {
    return (
      <div className="leaflet-map map-placeholder" style={{ width: '100%', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-surface-100)', borderRadius: 'var(--radius-lg)' }}>
        <p style={{ color: 'var(--color-text-400)', fontSize: 14 }}>Selecciona origen y destino para ver la ruta</p>
      </div>
    )
  }

  return <div ref={mapRef} className="leaflet-map" style={{ width: '100%', aspectRatio: '16/9' }} />
}
