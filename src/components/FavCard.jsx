import './FavCard.css'
import heartIcon from '../assets/icons/heart.svg'
import downArrowIcon from '../assets/icons/down-arrow.svg'

export default function FavCard({ f, onNavigate }) {
  return (
    <article
      className="fav-card"
      style={{ cursor: 'pointer' }}
      onClick={() => onNavigate?.('search', { origin: f.origin, dest: f.dest })}
    >
      <div className="card-header">
        <div className="distance-badge">
          <i className="fa-solid fa-location-dot" />
          <span>{f.distance} • {f.duration}</span>
        </div>
        <button
          className="heart-btn"
          aria-label="Quitar de favoritos"
          onClick={(e) => e.stopPropagation()}
        >
          <img src={heartIcon} alt="Favorito" className="heart-icon" />
        </button>
      </div>

      <div className="name">{f.dest}</div>

      <img src={downArrowIcon} alt="Flecha" className="route-arrow" />
      <span className="name">{f.origin}</span>
    </article>
  )
}