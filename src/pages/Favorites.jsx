import './Favorites.css'
import favoritesData from '../Data/favorites.json'
import { getSession } from '../services/auth.js'
import FavCard from '../components/FavCard.jsx'

const favorites = favoritesData

export default function Favorites({ screen, onNavigate }) {
  const sessionUser = getSession()
  const user = sessionUser || { name: 'Usuario', photo: null }
  return (
    <div className="fav-screen">
        <header className="fav-header">
        <h1 className="fav-title">Mis Favoritos</h1>
        <span className="count-badge">{favorites.length} RUTAS</span>
      </header>

       <div className="fav-list">
        {favorites.map((f) => (
          <FavCard key={f.id} f={f} onNavigate={onNavigate} />
        ))}
      </div>

      <div className="home-indicator" aria-hidden="true" />
    </div>
  )
}
