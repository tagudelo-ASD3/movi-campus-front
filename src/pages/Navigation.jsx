import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './Navigation.css'
import { findStop, formatKm, formatMinutes, planTrip } from '../services/transit.js'
import { formatMeters, trackProgress } from '../services/navigation.js'
import RouteMap from '../components/RouteMap.jsx'

const GEO_OPTIONS = { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }

export default function Navigation() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const origin = params.get('origin') || ''
  const dest = params.get('dest') || ''
  const routeId = Number(params.get('route'))

  const [journey, setJourney] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [position, setPosition] = useState(null)
  const [geoError, setGeoError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    planTrip(origin, dest, { signal: controller.signal })
      .then((journeys) => {
        const chosen = journeys.find((j) => j.route.id === routeId) || journeys[0] || null
        setJourney(chosen)
        if (!chosen) setError('No encontramos una ruta para este viaje.')
      })
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setError(e?.message || 'No se pudo cargar el viaje')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [origin, dest, routeId])

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGeoError('Tu navegador no permite usar la ubicación.')
      return undefined
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoError(null)
        setPosition({ lat: pos.coords.latitude, lon: pos.coords.longitude })
      },
      () => setGeoError('Activa tu ubicación para seguir el viaje en tiempo real.'),
      GEO_OPTIONS
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  const backToSearch = () => {
    navigate(`/search?${new URLSearchParams({ origin, dest }).toString()}`)
  }

  if (loading || error || !journey) {
    return (
      <div className="nav-screen">
        <NavHeader origin={origin} dest={dest} onBack={backToSearch} />
        <p className={`nav-message ${error ? 'nav-error' : ''}`} role={error ? 'alert' : undefined}>
          {error || 'Cargando tu viaje…'}
        </p>
      </div>
    )
  }

  const { steps } = journey
  const state = trackProgress(steps, position)
  const percent = Math.round(state.progress * 100)

  return (
    <div className="nav-screen">
      <NavHeader origin={origin} dest={dest} onBack={backToSearch} />

      <div className="nav-map">
        <RouteMap
          originStop={findStop(origin)}
          destStop={findStop(dest)}
          routeStops={steps}
          selectedRoute={journey.route}
          userPos={position}
          routeColor={journey.route.color}
        />
      </div>

      <section className="nav-panel" aria-live="polite">
        <div className="nav-stats">
          <span className="nav-chip">
            <i className="fa-regular fa-clock" aria-hidden="true" /> {formatMinutes(journey.durationMinutes)}
          </span>
          <span className="nav-route-name">{journey.route.name}</span>
          <span className="nav-distance">
            <i className="fa-solid fa-ruler" aria-hidden="true" /> {formatKm(journey.distanceKm)}
          </span>
        </div>

        <div
          className="nav-progress"
          role="progressbar"
          aria-label="Avance del viaje"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span className="nav-progress-fill" style={{ width: `${percent}%` }} />
        </div>

        {state.arrived ? (
          <div className="nav-next nav-arrived">
            <i className="fa-solid fa-flag-checkered" aria-hidden="true" />
            <div>
              <p className="nav-next-title">¡Llegaste a {dest}!</p>
              <p className="nav-next-text">Buen viaje. Puedes terminar la navegación.</p>
            </div>
          </div>
        ) : (
          <div className="nav-next">
            <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            <div>
              <p className="nav-next-title">
                Próxima parada: {state.next.name}
                {state.metersToNext != null && ` a ${formatMeters(state.metersToNext)}`}
              </p>
              <p className="nav-next-text">
                {state.reachedIndex === 0 && !position
                  ? `Sube al bus en ${origin}.`
                  : `Sigue en la ruta hasta ${dest}. Van ${state.reachedIndex} de ${steps.length - 1} tramos.`}
              </p>
            </div>
          </div>
        )}

        {geoError && <p className="nav-geo" role="status">{geoError}</p>}

        <ol className="nav-steps">
          {steps.map((step, idx) => (
            <li
              key={step.id}
              className={`nav-step ${idx <= state.reachedIndex ? 'done' : ''} ${state.next?.id === step.id ? 'next' : ''}`}
            >
              <span className="nav-step-dot" aria-hidden="true" />
              <span className="nav-step-name">{step.name}</span>
            </li>
          ))}
        </ol>

        <button type="button" className="nav-end" onClick={backToSearch}>
          Terminar viaje
        </button>
      </section>
    </div>
  )
}

function NavHeader({ origin, dest, onBack }) {
  return (
    <header className="nav-header">
      <button type="button" className="nav-back" onClick={onBack} aria-label="Volver a la búsqueda">
        <i className="fa-solid fa-chevron-left" aria-hidden="true" />
      </button>
      <div className="nav-title">
        <span className="nav-kicker">Navegación activa</span>
        <span className="nav-trip">
          <span>{origin}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          <span>{dest}</span>
        </span>
      </div>
    </header>
  )
}
