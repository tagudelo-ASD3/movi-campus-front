import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import './Search.css'
import { getStops, planTrip } from '../services/transit.js'
import { getSession } from '../services/auth.js'
import RouteMap from '../components/RouteMap.jsx'

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  getSession()
  const stops = getStops()

  const stateOrigin = location.state?.origin || ''
  const stateDest = location.state?.dest || ''

  const initialOrigin = searchParams.get('origin') || stateOrigin || ''
  const initialDest = searchParams.get('dest') || stateDest || ''

  const [origin, setOrigin] = useState(initialOrigin)
  const [dest, setDest] = useState(initialDest)

  useEffect(() => {
    const originParam = searchParams.get('origin')
    const destParam = searchParams.get('dest')
    if (originParam !== null) setOrigin(originParam)
    if (destParam !== null) setDest(destParam)
  }, [searchParams])

  useEffect(() => {
    if (origin || dest) {
      sessionStorage.setItem('searchOrigin', origin)
      sessionStorage.setItem('searchDest', dest)
    } else {
      sessionStorage.removeItem('searchOrigin')
      sessionStorage.removeItem('searchDest')
    }
  }, [origin, dest])
  const [activeField, setActiveField] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState(null)
  const [userPos, setUserPos] = useState(null)
  const [selectedRouteName, setSelectedRouteName] = useState(null)
  const [matchingRoutes, setMatchingRoutes] = useState([])
  const [planning, setPlanning] = useState(false)
  const [planError, setPlanError] = useState(null)
  const [showFallback, setShowFallback] = useState(false)
  const fieldsRef = useRef(null)

  useEffect(() => {
    if (!('geolocation' in navigator)) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (fieldsRef.current && !fieldsRef.current.contains(e.target)) {
        setActiveField(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setShowFallback(!window.L), 2000)
    return () => clearTimeout(t)
  }, [])

  const swap = () => {
    setOrigin(dest || origin)
    setDest(origin)
  }

  const fieldQuery = activeField === 'origin' ? origin : activeField === 'dest' ? dest : ''
  const otherField = activeField === 'origin' ? dest : activeField === 'dest' ? origin : ''
  const suggestions = fieldQuery.trim()
    ? stops.filter((s) => `${s.name} ${(s.routes || [s.route]).join(' ')}`.toLowerCase().includes(fieldQuery.toLowerCase()) && s.name !== otherField)
    : stops.filter((s) => s.name !== otherField)

  const selectStop = (s) => {
    const other = activeField === 'origin' ? dest : origin
    if (s.name === other) {
      setActiveField(null)
      return
    }
    if (activeField === 'origin') setOrigin(s.name)
    else if (activeField === 'dest') setDest(s.name)
    setActiveField(null)
  }

  useEffect(() => {
    const controller = new AbortController()
    setPlanError(null)
    if (!origin || !dest || origin === dest) {
      setMatchingRoutes([])
      setPlanning(false)
      return () => controller.abort()
    }
    setPlanning(true)
    planTrip(origin, dest, { signal: controller.signal })
      .then((journeys) => {
        setMatchingRoutes(journeys)
        setPlanning(false)
      })
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setMatchingRoutes([])
        setPlanError(e?.message || 'No se pudo consultar el planificador')
        setPlanning(false)
      })
    return () => controller.abort()
  }, [origin, dest])

  const sameStop = origin.trim() !== '' && dest.trim() !== '' && origin === dest

  const selectedJourney = (origin && dest && selectedRouteName)
    ? matchingRoutes.find((j) => j.route.name === selectedRouteName) || null
    : (origin && dest ? matchingRoutes[0] || null : null)

  const segmentStops = selectedJourney && origin && dest
    ? (() => {
        const arr = selectedJourney.route.stops
        const i = arr.indexOf(origin)
        const j = arr.indexOf(dest)
        if (i !== -1 && j !== -1 && i < j) return arr.slice(i, j + 1)
        return arr
      })()
    : []

  const routeStopsForMap = selectedJourney
    ? segmentStops.map((name) => stops.find((s) => s.name === name)).filter(Boolean)
    : []

  const originStop = stops.find((s) => s.name === origin && s.lat && s.lon)
  const destStop = stops.find((s) => s.name === dest && s.lat && s.lon)

  useEffect(() => {
    if (matchingRoutes.length === 0) {
      setSelectedRouteName(null)
      return
    }
    if (!matchingRoutes.some((j) => j.route.name === selectedRouteName)) {
      setSelectedRouteName(matchingRoutes[0].route.name)
    }
  }, [matchingRoutes, selectedRouteName])

  const handleRouteLoad = (info) => {
    setRouteLoading(false)
    setRouteError(null)
    setRouteInfo(info)
  }

  const handleRouteError = (error) => {
    setRouteLoading(false)
    setRouteError(error)
    setRouteInfo(null)
  }

  const updateSearchParams = () => {
    const params = new URLSearchParams()
    if (origin) params.set('origin', origin)
    if (dest) params.set('dest', dest)
    setSearchParams(params, { replace: true })
  }

  useEffect(() => {
    updateSearchParams()
  }, [origin, dest, setSearchParams])

  return (
    <div className="search-screen">
      <div className="search-content">
        <div className="search-left">
          <div className="route-fields" ref={fieldsRef}>
            <div className={`field origin ${activeField === 'origin' ? 'active' : ''}`}>
              <div className="field-body">
                <span className="field-label">Origen</span>
                <input
                  type="text"
                  className="field-input"
                  value={origin}
                  placeholder="Parada de origen"
                  onFocus={() => setActiveField('origin')}
                  onChange={(e) => { setOrigin(e.target.value); setActiveField('origin') }}
                />
              </div>
              {activeField === 'origin' && (
                <ul className="field-suggest" role="listbox">
                  {suggestions.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        className="suggest-item"
                        onClick={() => selectStop(s)}
                      >
                        <i className="fa-solid fa-location-dot" />
                        <div className="suggest-body">
                          <p className="suggest-name">{s.name}</p>
                          <p className="suggest-route">{(s.routes || [s.route]).join(", ")}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                  {suggestions.length === 0 && (
                    <li className="search-empty">Sin resultados</li>
                  )}
                </ul>
              )}
            </div>
            <div className={`field dest ${activeField === 'dest' ? 'active' : ''}`}>
              <div className="field-body">
                <span className="field-label">Destino</span>
                <input
                  type="text"
                  className="field-input"
                  value={dest}
                  placeholder="Parada de destino"
                  onFocus={() => setActiveField('dest')}
                  onChange={(e) => { setDest(e.target.value); setActiveField('dest') }}
                />
              </div>
              {activeField === 'dest' && (
                <ul className="field-suggest" role="listbox">
                  {suggestions.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        className="suggest-item"
                        onClick={() => selectStop(s)}
                      >
                        <i className="fa-solid fa-location-dot" />
                        <div className="suggest-body">
                          <p className="suggest-name">{s.name}</p>
                          <p className="suggest-route">{(s.routes || [s.route]).join(", ")}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                  {suggestions.length === 0 && (
                    <li className="search-empty">Sin resultados</li>
                  )}
                </ul>
              )}
            </div>
            <button className="swap-btn" onClick={swap} aria-label="Intercambiar origen y destino">
              <i className="fa-solid fa-arrows-up-down" />
            </button>
          </div>
        </div>

        {origin && dest && (
          <>
            <section className="section">
              <h2 className="section-title">Rutas disponibles para tu viaje</h2>
              {sameStop ? (
                <p className="search-empty">El origen y el destino no pueden ser la misma parada.</p>
              ) : planning ? (
                <p className="search-empty">Buscando rutas…</p>
              ) : planError ? (
                <p className="search-empty">{planError}</p>
              ) : matchingRoutes.length === 0 ? (
                <p className="search-empty">No tenemos una ruta definida para este origen y destino.</p>
              ) : (
                <div className="stops-list">
                  {matchingRoutes.map(({ route }) => (
                    <button
                      type="button"
                      key={route.id || route.name}
                      className={`stop-card ${selectedRouteName === route.name ? 'active' : ''}`}
                      onClick={() => setSelectedRouteName(route.name)}
                      style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                    >
                      <div className="stop-icon active">
                        <i className="fa-solid fa-route" />
                      </div>
                      <div className="stop-body">
                        <p className="stop-name">{route.name}</p>
                        <p className="stop-route">Seleccionar esta ruta</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {selectedJourney && (
              <section className="section">
                <h2 className="section-title">Camino de {selectedJourney.route.name}</h2>
                <div className="stops-list">
                  {segmentStops.map((stopName, idx) => (
                    <div className="stop-card" key={`${stopName}-${idx}`}>
                      <div className={`stop-icon ${idx === 0 || idx === segmentStops.length - 1 ? 'active' : ''}`}>
                        <i className={`fa-solid ${idx === 0 ? 'fa-location-dot' : idx === segmentStops.length - 1 ? 'fa-flag-checkered' : 'fa-circle'}`} />
                      </div>
                      <div className="stop-body">
                        <p className="stop-name">{stopName}</p>
                        <p className="stop-route">
                          {idx === 0 ? 'Origen' : idx === segmentStops.length - 1 ? 'Destino' : 'Parada intermedia'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="stop-route" style={{ marginTop: 8 }}>
                  Tenemos esta ruta definida con {selectedJourney.stopsCount} paradas. Te sirven estos buses:{' '}
                  {selectedJourney.buses.length
                    ? selectedJourney.buses.map((b) => `${b.code} (en ${b.eta})`).join(', ')
                    : 'sin buses disponibles'}
                </p>
              </section>
            )}
          </>
        )}

        <section className="section map-section">
          <h2 className="section-title">Ubicación en el campus</h2>
          <div className="map-wrap">
            {showFallback ? (
              <iframe
                title="Mapa del campus - OpenStreetMap"
                className="campus-map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-74.08,4.59,-74.05,4.61&layer=mapnik"
                loading="lazy"
              />
            ) : (
              <RouteMap
                key={`${origin}-${dest}`}
                originStop={originStop}
                destStop={destStop}
                routeStops={routeStopsForMap}
                selectedRoute={selectedJourney?.route}
                userPos={userPos}
                routeColor={selectedJourney?.route?.color}
                onRouteLoad={handleRouteLoad}
                onRouteError={handleRouteError}
              />
            )}
          </div>
          {(routeLoading || routeInfo || routeError) && (
            <div className="route-info" style={{ marginTop: 8, fontSize: 13, color: 'var(--color-primary-700)' }}>
              {routeLoading && <span>Calculando ruta…</span>}
              {routeError && <span style={{ color: 'var(--color-error-700)' }}>{routeError}</span>}
              {routeInfo && !routeLoading && (
                <span>
                  Ruta: {(routeInfo.distance / 1000).toFixed(2)} km · {Math.round(routeInfo.duration / 60)} min
                </span>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
