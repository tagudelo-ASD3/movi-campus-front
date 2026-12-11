import './FavCard.css'
import heartIcon from '../assets/icons/heart.svg'
import downArrowIcon from '../assets/icons/down-arrow.svg'

export default function FavCard({ f, onNavigate, onRemove }) {
  const handleClick = () => {
    onNavigate?.(f.origin, f.dest)
  }

  const handleRemove = (e) => {
    e.stopPropagation()
    onRemove?.(f.id)
  }

  return (
    <article
      className="fav-card"
      style={{ cursor: 'pointer' }}
      onClick={handleClick}
    >
      <div className="card-header">
        <div className="distance-badge">
          <i className="fa-solid fa-location-dot" />
          <span>{f.distance} • {f.duration}</span>
        </div>
        <button
          className="heart-btn"
          aria-label="Quitar de favoritos"
          onClick={handleRemove}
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
