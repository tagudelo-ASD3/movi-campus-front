import './JourneyCard.css'
import { formatKm, formatMinutes } from '../services/transit.js'

export default function JourneyCard({ journey, recommended, selected, onSelect }) {
  const { route, stopsCount, distanceKm, durationMinutes, nextBusMinutes } = journey

  return (
    <button
      type="button"
      className={`journey-card ${selected ? 'selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(route.name)}
    >
      <span className="journey-top">
        {recommended ? (
          <span className="journey-badge">
            <i className="fa-solid fa-star" aria-hidden="true" /> Recomendada
          </span>
        ) : (
          <span className="journey-kicker">Otra opción</span>
        )}
        <span className="journey-color" style={{ '--route-color': route.color }} aria-hidden="true" />
      </span>
      <span className="journey-name">{route.name}</span>
      <span className="journey-stats">
        <span><i className="fa-regular fa-clock" aria-hidden="true" /> {formatMinutes(durationMinutes)}</span>
        <span><i className="fa-solid fa-ruler" aria-hidden="true" /> {formatKm(distanceKm)}</span>
        <span><i className="fa-solid fa-location-dot" aria-hidden="true" /> {stopsCount} paradas</span>
      </span>
      <span className="journey-bus">
        <i className="fa-solid fa-bus" aria-hidden="true" />
        {nextBusMinutes == null ? 'Sin bus en ruta por ahora' : `Próximo bus en ${nextBusMinutes} min`}
      </span>
    </button>
  )
}
