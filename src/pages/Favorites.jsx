import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Favorites.css'
import { getSession } from '../services/auth.js'
import { getFavorites, removeFavorite } from '../services/favorites.js'
import FavCard from '../components/FavCard.jsx'

export default function Favorites() {
  const navigate = useNavigate()
  getSession()
  const [favorites, setFavorites] = useState(() => getFavorites())

  useEffect(() => {
    const handleStorageChange = () => {
      setFavorites(getFavorites())
    }
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('favorites-updated', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('favorites-updated', handleStorageChange)
    }
  }, [])

  const handleRemove = (id) => {
    removeFavorite(id)
    setFavorites(getFavorites())
    window.dispatchEvent(new Event('favorites-updated'))
  }

  const handleNavigate = (origin, dest) => {
    navigate('/search', { state: { origin, dest }, replace: true })
  }

  return (
    <div className="fav-screen">
      <header className="fav-header">
        <h1 className="fav-title">Mis Favoritos</h1>
        <span className="count-badge">{favorites.length} RUTAS</span>
      </header>

      <div className="fav-list">
        {favorites.length === 0 ? (
          <p className="search-empty" style={{ textAlign: 'center', padding: '24px' }}>
            No tienes rutas favoritas aún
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
