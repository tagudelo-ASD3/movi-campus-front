import { useState, useEffect } from 'react'
import { getRoutes, getBuses, formatBusCount } from '../services/transit.js'
import { getSession } from '../services/auth.js'
import searchData from '../Data/search.json'
import RouteMap from '../components/RouteMap.jsx'

const routes = getRoutes()
const buses = getBuses()
const stops = searchData.stops

export default function Routes() {
  getSession()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState(null)

  const selectedRoute = routes[selectedIndex] || null
  const selectedBuses = buses.filter((b) => b.route === selectedRoute?.name)
  const selectedStops = selectedRoute ? selectedRoute.stops : []
  const routeStopsForMap = selectedStops.map((name) => stops.find((s) => s.name === name)).filter(Boolean)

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

  useEffect(() => {
    if (selectedRoute) {
      setRouteLoading(true)
      setRouteError(null)
      setRouteInfo(null)
    }
  }, [selectedIndex])

  return (
    <div className="dashboard-screen">
      <header className="dash-header">
        <div className="greeting">
          <span className="greeting-sub">MoviCampus</span>
          <h1 className="greeting-title">Rutas disponibles</h1>
        </div>
      </header>

      <section className="section">
        <h2 className="section-title">Selecciona una ruta</h2>
        <div className="stops-list">
          {routes.map((r, i) => {
            const busCount = buses.filter((b) => b.route === r.name).length
            return (
              <button
                type="button"
                key={r.id || r.name}
                className={`stop-card ${selectedIndex === i ? 'active' : ''}`}
                onClick={() => setSelectedIndex(i)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  cursor: 'pointer',
                  background: selectedIndex === i ? 'var(--primary-soft)' : undefined,
                }}
              >
                <div className="stop-icon active">
                  <i className="fa-solid fa-route" />
                </div>
                <div className="stop-body">
                  <p className="stop-name">{r.name}</p>
                  <p className="stop-route">{r.stops.length} paradas · {formatBusCount(busCount)}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="section map-section">
        <h2 className="section-title">Mapa de la ruta</h2>
        <div className="map-wrap">
          <RouteMap
            key={selectedRoute?.name}
            routeStops={routeStopsForMap}
            selectedRoute={selectedRoute}
            routeColor={selectedRoute?.color}
            onRouteLoad={handleRouteLoad}
            onRouteError={handleRouteError}
          />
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

      {selectedRoute && (
        <section className="section">
          <h2 className="section-title">Camino de {selectedRoute.name}</h2>
          <div className="stops-list">
            {selectedStops.map((stopName, idx) => (
              <div className="stop-card" key={`${stopName}-${idx}`}>
                <div className={`stop-icon ${idx === 0 || idx === selectedStops.length - 1 ? 'active' : ''}`}>
                  <i className={`fa-solid ${idx === 0 ? 'fa-location-dot' : idx === selectedStops.length - 1 ? 'fa-flag-checkered' : 'fa-circle'}`} />
                </div>
                <div className="stop-body">
                  <p className="stop-name">{stopName}</p>
                  <p className="stop-route">
                    {idx === 0 ? 'Inicio' : idx === selectedStops.length - 1 ? 'Fin' : 'Parada intermedia'}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="stop-route" style={{ marginTop: 8 }}>
            Te sirven estos buses:{' '}
            {selectedBuses.length
              ? selectedBuses.map((b) => `${b.code} (en ${b.eta})`).join(', ')
              : 'sin buses disponibles'}
          </p>
        </section>
      )}

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
