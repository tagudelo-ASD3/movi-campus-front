import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Favorites.css'
import { useFavorites } from '../hooks/useFavorites.js'
import FavCard from '../components/FavCard.jsx'

export default function Favorites() {
  const navigate = useNavigate()
  const { favorites, loading, error, remove } = useFavorites()
  const [removeError, setRemoveError] = useState(null)

  const handleRemove = (id) => {
    setRemoveError(null)
    remove(id).catch((e) => setRemoveError(e?.message || 'No se pudo quitar el favorito'))
  }

  const handleNavigate = (origin, dest) => {
    navigate('/search', { state: { origin, dest }, replace: true })
  }

  const count = favorites.length

  return (
    <div className="fav-screen">
      <header className="fav-header">
        <h1 className="fav-title">Mis favoritos</h1>
        {!loading && !error && (
          <span className="count-badge">{count} {count === 1 ? 'RUTA' : 'RUTAS'}</span>
        )}
      </header>

      {removeError && <p className="fav-message fav-error" role="alert">{removeError}</p>}

      <div className="fav-list">
        {loading ? (
          <p className="fav-message">Cargando tus favoritos…</p>
        ) : error ? (
          <p className="fav-message fav-error" role="alert">{error}</p>
        ) : count === 0 ? (
          <p className="fav-message">
            Aún no tienes rutas favoritas. Busca una ruta y toca el corazón para guardarla aquí.
          </p>
        ) : (
          favorites.map((f) => (
            <FavCard key={f.id} f={f} onNavigate={handleNavigate} onRemove={handleRemove} />
          ))
        )}
      </div>

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
