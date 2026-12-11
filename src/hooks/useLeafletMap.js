import { useEffect, useRef, useState, useCallback } from 'react'

const DEFAULT_ZOOM = 14
const FIT_BOUNDS_OPTIONS = { padding: [40, 40], maxZoom: 16 }
const OSRM_TIMEOUT = 8000

export function useLeafletMap(mapRef) {
  const mapInstance = useRef(null)
  const markersRef = useRef([])
  const routeLayerRef = useRef(null)
  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState(null)
  const cancelledRef = useRef(false)

  useEffect(() => {
    cancelledRef.current = false
    let initTimer
    let resizeTimer

    const init = () => {
      if (cancelledRef.current || !window.L || !mapRef.current || mapInstance.current) return false
      const L = window.L
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })
      const map = L.map(mapRef.current)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map)
      mapInstance.current = map
      setMapReady(true)
      setMapError(null)
      resizeTimer = setTimeout(() => map.invalidateSize(), 100)
      return true
    }

    if (!init()) {
      initTimer = setInterval(() => {
        if (init()) clearInterval(initTimer)
      }, 100)
    }

    return () => {
      cancelledRef.current = true
      clearInterval(initTimer)
      clearTimeout(resizeTimer)
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
      setMapReady(false)
    }
  }, [])

  const clearMap = useCallback(() => {
    if (routeLayerRef.current) {
      routeLayerRef.current.remove()
      routeLayerRef.current = null
    }
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []
  }, [])

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []
  }, [])

  const addMarker = useCallback((lat, lon, iconOptions, popupContent) => {
    if (!mapInstance.current || !window.L) return null
    const L = window.L
    const icon = L.divIcon(iconOptions)
    const marker = L.marker([lat, lon], { icon }).addTo(mapInstance.current)
    if (popupContent) marker.bindPopup(popupContent)
    markersRef.current.push(marker)
    return marker
  }, [])

  const fitBounds = useCallback((points) => {
    if (!mapInstance.current || !window.L || points.length === 0) return
    const L = window.L
    if (points.length === 1) {
      mapInstance.current.setView(points[0], 16)
    } else {
      mapInstance.current.fitBounds(L.latLngBounds(points), FIT_BOUNDS_OPTIONS)
    }
  }, [])

  const drawRoute = useCallback(async (coordinates, color = 'var(--color-primary-700)', dashed = false) => {
    if (!mapInstance.current || !window.L || coordinates.length < 2) return false
    const L = window.L

    if (routeLayerRef.current) {
      routeLayerRef.current.remove()
      routeLayerRef.current = null
    }

    const pts = coordinates.map(([lon, lat]) => [lat, lon])

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), OSRM_TIMEOUT)

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${coordinates.map(([lon, lat]) => `${lon},${lat}`).join(';')}?overview=full&geometries=geojson`
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) throw new Error('No se pudo obtener la ruta')
      const data = await res.json()
      if (cancelledRef.current) return false
      if (!data.routes || !data.routes.length) throw new Error('Sin ruta disponible')

      const routeCoords = data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon])
      const layer = L.polyline(routeCoords, { color, weight: 5, opacity: 0.85, dashArray: dashed ? '6 6' : undefined }).addTo(mapInstance.current)
      routeLayerRef.current = layer
      mapInstance.current.fitBounds(layer.getBounds(), FIT_BOUNDS_OPTIONS)
      clearTimeout(timeoutId)
      return { distance: data.routes[0].distance, duration: data.routes[0].duration }
    } catch (e) {
      clearTimeout(timeoutId)
      if (cancelledRef.current) return false
      if (pts.length >= 2) {
        const layer = L.polyline(pts, { color, weight: 5, opacity: 0.85, dashArray: '6 6' }).addTo(mapInstance.current)
        routeLayerRef.current = layer
        mapInstance.current.fitBounds(layer.getBounds(), FIT_BOUNDS_OPTIONS)
      } else if (pts.length === 1) {
        mapInstance.current.setView(pts[0], 16)
      }
      return { error: e.message }
    }
  }, [])

  const drawRouteFromStops = useCallback(async (stops, color = 'var(--color-primary-700)') => {
    if (!mapInstance.current || !window.L || stops.length < 2) return false
    const coordinates = stops.map((s) => [s.lon, s.lat])
    return drawRoute(coordinates, color)
  }, [drawRoute])

  return {
    mapReady,
    mapError,
    mapInstance: mapInstance.current,
    clearMap,
    clearMarkers,
    addMarker,
    fitBounds,
    drawRoute,
    drawRouteFromStops,
    cancelled: cancelledRef,
  }
}
