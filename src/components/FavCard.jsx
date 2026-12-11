import './FavCard.css'
import heartIcon from '../assets/icons/heart.svg'
import downArrowIcon from '../assets/icons/down-arrow.svg'
import { useTripSummary } from '../hooks/useTripSummary.js'
import { formatKm, formatMinutes } from '../services/transit.js'

export default function FavCard({ f, onNavigate, onRemove }) {
  const summary = useTripSummary(f.origin, f.dest)

  const handleRemove = (e) => {
    e.stopPropagation()
    onRemove?.(f.id)
  }

  return (
    <article className="fav-card" onClick={() => onNavigate?.(f.origin, f.dest)}>
      <div className="card-header">
        <div className="distance-badge">
          <i className="fa-solid fa-person-walking" />
          <span>
            {summary ? `${formatKm(summary.distanceKm)} • ${formatMinutes(summary.durationMinutes)}` : 'Calculando…'}
          </span>
        </div>
        {onRemove ? (
          <button type="button" className="heart-btn" aria-label="Quitar de favoritos" onClick={handleRemove}>
            <img src={heartIcon} alt="" className="heart-icon" />
          </button>
        ) : (
          <span className="heart-btn" aria-hidden="true">
            <img src={heartIcon} alt="" className="heart-icon" />
          </span>
        )}
      </div>

      <span className="fav-stop">{f.origin}</span>
      <img src={downArrowIcon} alt="" className="route-arrow" />
      <span className="fav-stop fav-dest">{f.dest}</span>
    </article>
  )
}
