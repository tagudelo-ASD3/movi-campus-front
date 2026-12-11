import './RecentCard.css'
import { useTripSummary } from '../hooks/useTripSummary.js'
import { formatKm, formatMinutes } from '../services/transit.js'

export default function RecentCard({ trip, onNavigate }) {
  const summary = useTripSummary(trip.origin, trip.dest)

  return (
    <button type="button" className="recent-card" onClick={() => onNavigate?.(trip.origin, trip.dest)}>
      <span className="recent-icon" aria-hidden="true">
        <i className="fa-solid fa-route" />
      </span>
      <span className="recent-body">
        <span className="recent-route">
          <span className="recent-origin">{trip.origin}</span>
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
          <span className="recent-dest">{trip.dest}</span>
        </span>
        <span className="recent-meta">
          {summary
            ? `${summary.stopsCount} paradas • ${formatKm(summary.distanceKm)} • ${formatMinutes(summary.durationMinutes)}`
            : 'Calculando…'}
        </span>
      </span>
    </button>
  )
}
